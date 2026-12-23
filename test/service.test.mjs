import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { git, service, store } from './.build/testing.mjs'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const stdoutText = (result) => result.stdout.toString('utf8')
const gitText = async (cwd, args) => stdoutText(await git.runGit(cwd, args))

// These tests drive real Git subprocesses in temp repos; under load a single
// judge-and-commit pass can take 10-15s, so leave a generous polling budget.
async function waitFor(check, label, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs
  let lastError
  while (Date.now() < deadline) {
    try {
      const value = await check()
      if (value) return value
    } catch (error) {
      lastError = error
    }
    await sleep(40)
  }
  throw new Error(`Timed out waiting for ${label}${lastError ? `: ${lastError.message}` : ''}`)
}

async function write(root, relative, content) {
  const target = path.join(root, relative)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, content, 'utf8')
}

async function setup(t) {
  const dir = await mkdtemp(path.join(tmpdir(), 'auto-git-service-'))
  t.after(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 80 }).catch(() => undefined)
  })
  const repo = path.join(dir, 'repo')
  const bare = path.join(dir, 'target.git')
  await mkdir(repo)
  await git.runGit(repo, ['init', '-q', '-b', 'dev'])
  await git.runGit(repo, ['config', 'user.name', 'Test User'])
  await git.runGit(repo, ['config', 'user.email', 'test@example.invalid'])
  await git.runGit(repo, ['config', 'commit.gpgsign', 'false'])
  await write(repo, 'README.md', '# initial\n')
  await git.runGit(repo, ['add', 'README.md'])
  await git.runGit(repo, ['commit', '-q', '-m', 'initial'])

  await git.runGit(dir, ['init', '--bare', '-q', bare])
  const fakeTarget = 'http://localhost/auto-git-target.git'
  await git.runGit(repo, ['config', `url.${pathToFileURL(bare).href}.insteadOf`, fakeTarget])
  const rewrite = await git.runGit(repo, ['ls-remote', fakeTarget])
  assert.equal(rewrite.code, 0)

  const sessions = new Map([
    ['s1', { id: 's1', header: { id: 's1', cwd: repo, origin: 'main', delegationDepth: 0 } }],
  ])
  const records = new Map()
  const summaries = new Map()
  const diffs = new Map()
  const handlers = []
  const warnings = []
  const reasoningMetadata = {
    efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }],
    defaultEffort: 'high',
  }
  let judgeDecision = { valuable: true, message: 'feat: add release notes', reason: 'Adds a documented feature' }
  let providerAvailable = true
  const ctx = {
    on(name, handler) {
      if (name === 'session/event') handlers.push(handler)
    },
    get(name) {
      if (name === 'logger') return { warn: (message) => warnings.push(String(message)) }
      if (name === 'sessions') {
        return {
          get: (id) => sessions.get(id),
          list: () => [...sessions.values()],
        }
      }
      if (name === 'credentials') {
        return {
          modifyRecord: async (key, updater) => {
            records.set(key, await updater())
            return true
          },
          readRecord: async (key) => records.get(key),
          deleteRecord: async (key) => records.delete(key),
        }
      }
      if (name === 'workspaceChanges') {
        return {
          summary: (sessionId, seq) => summaries.get(`${sessionId}:${seq}`),
          diff: (sessionId, seq, index) => diffs.get(`${sessionId}:${seq}`)?.[index],
        }
      }
      if (name === 'llm') {
        return {
          listProviders: async () => (providerAvailable ? [{ id: 'fake', name: 'Fake Judge' }] : []),
          listModels: async () => [{ id: 'judge', provider: 'fake', name: 'Fake Judge' }],
          resolveModelInfo: async (provider, model) => (
            provider === 'fake' && model === 'judge' ? { reasoning: reasoningMetadata } : undefined
          ),
          stream: () => (async function* () {
            yield { type: 'text-delta', text: JSON.stringify(judgeDecision) }
            yield { type: 'finish', reason: { kind: 'stop' } }
          })(),
        }
      }
      return undefined
    },
  }

  const svc = new service.AutoGitService(ctx, { dataDir: path.join(dir, 'data') })
  await svc.start()
  t.after(() => svc.dispose())

  let state = await svc.getState({ sessionId: 's1' })
  const projectId = state.selected.projectId
  state = await svc.setModel({ provider: 'fake', model: 'judge', sessionId: 's1' })
  state = await svc.addAccount({
    platform: 'generic',
    label: 'Local bare target',
    serverUrl: 'https://example.test',
    username: 'tester',
    token: 'secret-token',
    projectId,
    sessionId: 's1',
  })
  const accountId = state.accounts[0].id
  state = await svc.addTargets({ projectId, accountId, genericUrls: [fakeTarget], sessionId: 's1' })
  const projectOf = (value) => value.projects.find((project) => project.id === projectId)
  const targetId = projectOf(state).targets[0].id
  await svc.setTargetAutoPush({ projectId, targetId, enabled: true, sessionId: 's1' })
  state = await svc.toggleProject({ projectId, enabled: true, sessionId: 's1' })
  assert.equal(state.masterEnabled, true)
  assert.equal(projectOf(state).enabled, true)
  assert.equal(projectOf(state).autoCommit, true)
  assert.equal(projectOf(state).autoPush, true)
  assert.equal(projectOf(state).activeBranch, 'dev')

  const emit = (session, event) => {
    for (const handler of handlers) handler(session, event)
  }
  const addTurnChanges = (sessionId, turn, seq, files) => {
    summaries.set(`${sessionId}:${seq}`, {
      turn,
      cwd: repo,
      files: files.map((file) => ({
        path: file.path,
        display: file.path,
        added: file.added ?? 1,
        deleted: 0,
      })),
      total: files.length,
      added: files.reduce((sum, file) => sum + (file.added ?? 1), 0),
      deleted: 0,
    })
    diffs.set(
      `${sessionId}:${seq}`,
      files.map((file) => ({
        kind: 'text',
        path: file.path,
        display: file.path,
        before: false,
        after: true,
        coarse: false,
        hunks: [{
          oldStart: 0,
          oldLines: 0,
          newStart: 1,
          newLines: file.lines.length,
          lines: file.lines.map((line) => `+${line}`),
        }],
      })),
    )
    emit(sessions.get(sessionId), { type: 'workspace/changes', seq, data: { turn } })
  }

  return {
    dir,
    repo,
    bare,
    svc,
    state: () => svc.store.state,
    projectId,
    targetId,
    accountId,
    warnings,
    session: sessions.get('s1'),
    emit,
    addTurnChanges,
    setDecision: (decision) => {
      judgeDecision = decision
    },
    setProviderAvailable: (value) => {
      providerAvailable = value
    },
  }
}

test('completed turn commits valued changes only, then auto-pushes to an existing target', async (t) => {
  const env = await setup(t)
  const { repo, bare, svc, session } = env

  await write(repo, 'unrelated-preexisting.txt', 'user work\n')
  await git.runGit(repo, ['add', 'unrelated-preexisting.txt'])

  // Start and end arrive back-to-back: endTurn must await baseline capture.
  const beforeHead = (await gitText(repo, ['rev-parse', 'HEAD'])).trim()
  env.emit(session, { type: 'turn/start', seq: 20, data: { turn: 1 } })
  env.emit(session, { type: 'turn/end', seq: 21, data: { turn: 1, reason: { kind: 'completed' } } })
  await waitFor(() => svc.attempts.size === 1, 'turn baseline')
  await write(repo, 'feature.txt', 'first line\nsecond line\nthird line\n')
  env.addTurnChanges('s1', 1, 30, [
    { path: 'feature.txt', lines: ['first line', 'second line', 'third line'], added: 3 },
  ])

  const record = await waitFor(
    () => env.svc.store.history.find((item) => item.status === 'committed'),
    'auto commit history record',
  )
  const head = (await gitText(repo, ['rev-parse', 'HEAD'])).trim()
  assert.notEqual(head, beforeHead)
  assert.equal((await gitText(repo, ['log', '-1', '--format=%s'])).trim(), 'feat: add release notes')
  assert.equal((await gitText(repo, ['show', 'HEAD:feature.txt'])).replaceAll('\r\n', '\n'), 'first line\nsecond line\nthird line\n')

  // Two commits: initial + the judge-generated change. The pre-existing staged
  // change must remain staged and untouched.
  assert.equal((await gitText(repo, ['rev-list', '--count', 'HEAD'])).trim(), '2')
  assert.equal((await gitText(repo, ['status', '--porcelain=v1', '--', 'unrelated-preexisting.txt'])).trim(), 'A  unrelated-preexisting.txt')
  assert.equal(record.commit, head)
  assert.equal(record.pushes?.length, 1)
  assert.equal(record.pushes[0].status, 'synced')

  const pushed = (await gitText(bare, ['rev-parse', '--verify', 'refs/heads/dev'])).trim()
  assert.equal(pushed, head)
  const pushedFile = await git.runGit(bare, ['show', 'refs/heads/dev:feature.txt'])
  assert.equal(stdoutText(pushedFile).replaceAll('\r\n', '\n'), 'first line\nsecond line\nthird line\n')
  const target = env.state().projects.find((project) => project.id === env.projectId).targets.find((item) => item.id === env.targetId)
  assert.equal(target.lastPushedCommit, head)
})

test('a completed turn judged not valuable leaves HEAD, index, worktree, and targets untouched', async (t) => {
  const env = await setup(t)
  const { repo, bare, svc, session } = env
  env.setDecision({ valuable: false, reason: 'Whitespace-only edit' })
  const beforeHead = (await gitText(repo, ['rev-parse', 'HEAD'])).trim()
  env.emit(session, { type: 'turn/start', seq: 40, data: { turn: 1 } })
  await waitFor(() => svc.attempts.size === 1, 'turn baseline')
  await write(repo, 'notes.txt', 'just a note\n')
  env.addTurnChanges('s1', 1, 41, [{ path: 'notes.txt', lines: ['just a note'] }])
  env.emit(session, { type: 'turn/end', seq: 42, data: { turn: 1, reason: { kind: 'completed' } } })

  const record = await waitFor(
    () => env.svc.store.history.find((item) => item.skip === 'not_valuable'),
    'not-valuable history record',
  )
  assert.equal(record.status, 'skipped')
  assert.equal((await gitText(repo, ['rev-parse', 'HEAD'])).trim(), beforeHead)
  assert.equal((await gitText(repo, ['status', '--porcelain=v1', '--', 'notes.txt'])).trim(), '?? notes.txt')
  const pushed = await git.runGit(bare, ['rev-parse', '--verify', 'refs/heads/dev'], { allowFail: true })
  assert.notEqual(pushed.code, 0)
})

test('auto push honours individual target switches and master switch', async (t) => {
  const env = await setup(t)
  const { repo, svc, session, projectId, targetId } = env
  await svc.setTargetAutoPush({ projectId, targetId, enabled: false, sessionId: 's1' })
  env.emit(session, { type: 'turn/start', seq: 50, data: { turn: 1 } })
  await waitFor(() => svc.attempts.size === 1, 'turn baseline')
  await write(repo, 'change.txt', 'valuable\n')
  env.addTurnChanges('s1', 1, 51, [{ path: 'change.txt', lines: ['valuable'] }])
  env.emit(session, { type: 'turn/end', seq: 52, data: { turn: 1, reason: { kind: 'completed' } } })
  const record = await waitFor(
    () => env.svc.store.history.find((item) => item.status === 'committed'),
    'auto commit with push disabled',
  )
  assert.equal(record.pushes?.length ?? 0, 0)
  const target = env.state().projects.find((project) => project.id === projectId).targets.find((item) => item.id === targetId)
  assert.equal(target.lastPushedCommit, undefined)
})

test('per-project account selection: defaults to all accounts, supports multi-select, validates, and cleans up on delete', async (t) => {
  const env = await setup(t)
  const { svc, projectId, accountId } = env
  const projectOf = (value) => value.projects.find((project) => project.id === projectId)

  // Existing projects keep using every account until the user chooses.
  let state = await svc.getState({ projectId, sessionId: 's1' })
  assert.deepEqual(projectOf(state).accountIds, [accountId])

  state = await svc.addAccount({
    platform: 'generic',
    label: 'Second account',
    serverUrl: 'https://example.test',
    username: 'second',
    token: 'second-token',
    projectId,
    sessionId: 's1',
  })
  const secondId = state.accounts.find((account) => account.label === 'Second account').id
  assert.deepEqual(projectOf(state).accountIds, [accountId, secondId])

  // Multi-select, normalised to the account list order regardless of payload order.
  state = await svc.setProjectAccounts({ projectId, accountIds: [secondId, accountId], sessionId: 's1' })
  assert.deepEqual(projectOf(state).accountIds, [accountId, secondId])
  assert.deepEqual(env.state().projects.find((project) => project.id === projectId).accountIds, [accountId, secondId])

  // Subset, and duplicate ids collapse.
  state = await svc.setProjectAccounts({ projectId, accountIds: [secondId, secondId], sessionId: 's1' })
  assert.deepEqual(projectOf(state).accountIds, [secondId])

  await assert.rejects(
    () => svc.setProjectAccounts({ projectId, accountIds: ['missing-account'], sessionId: 's1' }),
    (error) => error.code === 'account_not_found',
  )
  await assert.rejects(
    () => svc.setProjectAccounts({ projectId, accountIds: secondId, sessionId: 's1' }),
    (error) => error.code === 'invalid_input',
  )
  await assert.rejects(
    () => svc.setProjectAccounts({ projectId: 'missing-project', accountIds: [] }),
    (error) => error.code === 'project_not_found',
  )
  assert.deepEqual(projectOf(await svc.getState({ projectId, sessionId: 's1' })).accountIds, [secondId])

  // Deleting an account drops it from an explicit selection.
  state = await svc.setProjectAccounts({ projectId, accountIds: [accountId, secondId], sessionId: 's1' })
  state = await svc.deleteAccount({ accountId: secondId, projectId, sessionId: 's1' })
  assert.deepEqual(projectOf(state).accountIds, [accountId])
})

test('auto push skips accounts not selected for the project while the valuable commit still happens', async (t) => {
  const env = await setup(t)
  const { repo, bare, svc, session, projectId, targetId } = env
  let state = await svc.setProjectAccounts({ projectId, accountIds: [], sessionId: 's1' })
  state = await svc.getState({ projectId, sessionId: 's1' })
  assert.ok(state.selected.warnings.includes('no_accounts_selected'))

  env.emit(session, { type: 'turn/start', seq: 70, data: { turn: 1 } })
  await waitFor(() => svc.attempts.size === 1, 'turn baseline')
  await write(repo, 'unselected.txt', 'valuable but not pushed\n')
  env.addTurnChanges('s1', 1, 71, [{ path: 'unselected.txt', lines: ['valuable but not pushed'] }])
  env.emit(session, { type: 'turn/end', seq: 72, data: { turn: 1, reason: { kind: 'completed' } } })
  const record = await waitFor(
    () => env.svc.store.history.find((item) => item.status === 'committed'),
    'auto commit with account unselected',
  )
  assert.equal(record.pushes?.length ?? 0, 0)
  const pushed = await git.runGit(bare, ['rev-parse', '--verify', 'refs/heads/dev'], { allowFail: true })
  assert.notEqual(pushed.code, 0)
  const target = env.state().projects.find((project) => project.id === projectId).targets.find((item) => item.id === targetId)
  assert.equal(target.lastPushedCommit, undefined)
  assert.equal(target.autoPush, true)
  // Selected accounts are the project's push destinations: an explicit push
  // to a repository whose account is not selected is refused too.
  await assert.rejects(
    () => svc.pushNow({ projectId, targetIds: [targetId] }),
    (error) => error.code === 'account_not_selected',
  )
  const after = env.state().projects.find((project) => project.id === projectId).targets.find((item) => item.id === targetId)
  assert.equal(after.lastPushedCommit, undefined)
  const manualBare = await git.runGit(bare, ['rev-parse', '--verify', 'refs/heads/dev'], { allowFail: true })
  assert.notEqual(manualBare.code, 0)
})

test('chooseDestination: ticking an account picks its repository as an auto-push destination', async (t) => {
  const env = await setup(t)
  const { svc, projectId, accountId } = env
  const projectOf = (value) => value.projects.find((project) => project.id === projectId)
  await svc.setProjectAccounts({ projectId, accountIds: [accountId], sessionId: 's1' })

  // A GitHub account added without a project stays unselected until chosen.
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (input) => {
    const url = typeof input === 'string' ? input : input.url
    if (url === 'https://api.github.com/user') return jsonResponse(200, { login: 'osman3n', name: 'Osman' })
    if (url === 'https://api.github.com/repos/osman3n/existing-repo') {
      return jsonResponse(200, { id: 41, full_name: 'osman3n/existing-repo', private: true, default_branch: 'main' })
    }
    throw new Error(`Unexpected request ${url}`)
  }
  t.after(() => {
    globalThis.fetch = originalFetch
  })

  let state = await svc.addAccount({ platform: 'github', label: 'GitHub work', username: '', token: 'gh-token', sessionId: 's1' })
  const githubId = state.accounts.find((account) => account.label === 'GitHub work').id
  assert.deepEqual(projectOf(state).accountIds, [accountId])

  // Validation: missing choice, both choices, or an invalid name leave the project untouched.
  await assert.rejects(() => svc.chooseDestination({ projectId, accountId: githubId }), (error) => error.code === 'invalid_input')
  await assert.rejects(
    () => svc.chooseDestination({ projectId, accountId: githubId, fullName: 'osman3n/existing-repo', createName: 'other' }),
    (error) => error.code === 'invalid_input',
  )
  await assert.rejects(
    () => svc.chooseDestination({ projectId, accountId: githubId, createName: '.hidden' }),
    (error) => error.code === 'invalid_name',
  )
  assert.equal(projectOf(await svc.getState({ projectId, sessionId: 's1' })).targets.length, 1)

  // 1. Existing repository: looked up on the provider, saved as an auto-push target, account selected.
  state = await svc.chooseDestination({ projectId, accountId: githubId, fullName: 'osman3n/existing-repo', sessionId: 's1' })
  let project = projectOf(state)
  assert.deepEqual(project.accountIds, [accountId, githubId])
  const existing = project.targets.find((target) => target.fullName === 'osman3n/existing-repo')
  assert.ok(existing)
  assert.equal(existing.autoPush, true)
  assert.equal(existing.repoUrl, 'https://github.com/osman3n/existing-repo.git')
  assert.equal(existing.create, undefined)

  // Picking the same repository again reuses the target and re-enables auto-push.
  await svc.setTargetAutoPush({ projectId, targetId: existing.id, enabled: false, sessionId: 's1' })
  state = await svc.chooseDestination({ projectId, accountId: githubId, fullName: 'osman3n/existing-repo', sessionId: 's1' })
  project = projectOf(state)
  assert.equal(project.targets.filter((target) => target.fullName === 'osman3n/existing-repo').length, 1)
  assert.equal(project.targets.find((target) => target.id === existing.id).autoPush, true)

  // 2. New repository: nothing is created yet; it is created on first push. Private by default.
  state = await svc.chooseDestination({ projectId, accountId: githubId, createName: 'fresh-project', sessionId: 's1' })
  project = projectOf(state)
  const created = project.targets.find((target) => target.fullName === 'osman3n/fresh-project')
  assert.ok(created)
  assert.equal(created.autoPush, true)
  assert.deepEqual(created.create, { enabled: true, name: 'fresh-project', status: 'pending', visibility: 'private' })
  assert.equal(project.targets.filter((target) => target.accountId === githubId).length, 2)

  // 2b. Public is allowed, and re-picking the same pending name flips its visibility.
  await assert.rejects(
    () => svc.chooseDestination({ projectId, accountId: githubId, createName: 'public-project', visibility: 'secret' }),
    (error) => error.code === 'invalid_visibility',
  )
  state = await svc.chooseDestination({ projectId, accountId: githubId, createName: 'public-project', visibility: 'public', sessionId: 's1' })
  project = projectOf(state)
  const publicCreated = project.targets.find((target) => target.fullName === 'osman3n/public-project')
  assert.ok(publicCreated)
  assert.equal(publicCreated.create.visibility, 'public')
  state = await svc.chooseDestination({ projectId, accountId: githubId, createName: 'fresh-project', visibility: 'public', sessionId: 's1' })
  project = projectOf(state)
  assert.equal(project.targets.filter((target) => target.fullName === 'osman3n/fresh-project').length, 1)
  assert.equal(project.targets.find((target) => target.fullName === 'osman3n/fresh-project').create.visibility, 'public')

  // 3. A generic account: explicit HTTPS remotes are added and the account joins the selection.
  state = await svc.addAccount({
    platform: 'generic',
    label: 'Second generic',
    serverUrl: 'https://example.test',
    username: 'second',
    token: 'second-token',
    sessionId: 's1',
  })
  const genericId = state.accounts.find((account) => account.label === 'Second generic').id
  assert.deepEqual(projectOf(state).accountIds, [accountId, githubId])
  await assert.rejects(
    () => svc.chooseDestination({ projectId, accountId: genericId, genericUrls: [] }),
    (error) => error.code === 'invalid_input',
  )
  state = await svc.chooseDestination({
    projectId,
    accountId: genericId,
    genericUrls: ['https://example.test/second/one.git'],
    sessionId: 's1',
  })
  project = projectOf(state)
  assert.deepEqual(project.accountIds, [accountId, githubId, genericId])
  const genericTarget = project.targets.find((target) => target.accountId === genericId)
  assert.equal(genericTarget.autoPush, true)
  assert.equal(genericTarget.repoUrl, 'https://example.test/second/one.git')

  // Unticking the account keeps its repositories but excludes them from the project's pushes.
  await svc.setProjectAccounts({ projectId, accountIds: [accountId], sessionId: 's1' })
  await assert.rejects(
    () => svc.pushNow({ projectId, targetIds: [existing.id] }),
    (error) => error.code === 'account_not_selected',
  )
})

test('addCreateTarget: wizard targets keep the chosen visibility', async (t) => {
  const env = await setup(t)
  const { svc, projectId } = env
  const projectOf = (value) => value.projects.find((project) => project.id === projectId)
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (input) => {
    const url = typeof input === 'string' ? input : input.url
    if (url === 'https://api.github.com/user') return jsonResponse(200, { login: 'osman3n', name: 'Osman' })
    throw new Error(`Unexpected request ${url}`)
  }
  t.after(() => {
    globalThis.fetch = originalFetch
  })
  let state = await svc.addAccount({ platform: 'github', label: 'GitHub work', username: '', token: 'gh-token', sessionId: 's1' })
  const githubId = state.accounts.find((account) => account.label === 'GitHub work').id

  await assert.rejects(
    () => svc.addCreateTarget({ projectId, accountId: githubId, name: 'bad-visibility', visibility: 'secret' }),
    (error) => error.code === 'invalid_visibility',
  )
  state = await svc.addCreateTarget({ projectId, accountId: githubId, name: 'wizard-default' })
  let project = projectOf(state)
  assert.equal(project.targets.find((target) => target.create?.name === 'wizard-default').create.visibility, 'private')
  state = await svc.addCreateTarget({ projectId, accountId: githubId, name: 'wizard-public', visibility: 'public' })
  project = projectOf(state)
  assert.equal(project.targets.find((target) => target.create?.name === 'wizard-public').create.visibility, 'public')
  assert.equal(project.targets.find((target) => target.create?.name === 'wizard-public').autoPush, false)
})

test('stored account selection is sanitised against existing accounts', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'auto-git-store-'))
  t.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 80 }))
  const accounts = [
    { id: 'a1', platform: 'github', label: 'One', serverUrl: '', username: 'one', credentialId: 'c1' },
    { id: 'a2', platform: 'gitlab', label: 'Two', serverUrl: '', username: 'two', credentialId: 'c2' },
  ]
  await writeFile(
    path.join(dir, 'state.json'),
    JSON.stringify({
      version: 1,
      masterEnabled: false,
      model: null,
      accounts,
      projects: [
        { id: 'p1', root: dir, enabled: false, activeBranch: null, targets: [], accountIds: ['a2', 'a2', 'ghost', 7] },
        { id: 'p2', root: path.join(dir, 'second'), enabled: false, activeBranch: null, targets: [] },
      ],
      dismissedRoots: [],
    }),
  )
  const loaded = new store.Store(dir)
  await loaded.load()
  assert.deepEqual(loaded.state.projects.find((project) => project.id === 'p1').accountIds, ['a2'])
  assert.equal('accountIds' in loaded.state.projects.find((project) => project.id === 'p2'), false)
})

test('subagent sessions and non-completed turns are not auto-committed', async (t) => {
  const env = await setup(t)
  const { repo, svc } = env
  const beforeHead = (await gitText(repo, ['rev-parse', 'HEAD'])).trim()
  env.setProviderAvailable(true)
  env.emit(
    { id: 'child', header: { id: 'child', cwd: repo, origin: 'subagent', delegationDepth: 1 } },
    { type: 'turn/start', seq: 60, data: { turn: 1 } },
  )
  env.emit(env.session, { type: 'turn/abort-test', seq: 61, data: {} })
  await sleep(150)
  assert.equal(svc.attempts.size, 0)
  env.emit(env.session, { type: 'turn/start', seq: 62, data: { turn: 2 } })
  await waitFor(() => svc.attempts.size === 1, 'main turn baseline')
  await write(repo, 'aborted.txt', 'not committed\n')
  env.emit(env.session, { type: 'turn/end', seq: 63, data: { turn: 2, reason: { kind: 'aborted' } } })
  const record = await waitFor(
    () => env.svc.store.history.find((item) => item.skip === 'aborted'),
    'aborted turn history record',
  )
  assert.equal(record.status, 'skipped')
  assert.equal((await gitText(repo, ['rev-parse', 'HEAD'])).trim(), beforeHead)
})

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

async function setupFreshWorkspace(t, options = {}) {
  const dir = await mkdtemp(path.join(tmpdir(), 'auto-git-setup-'))
  const root = path.join(dir, 'fresh-project')
  await mkdir(root)
  await write(root, 'README.md', '# fresh project\n')
  await write(root, 'src/app.js', 'console.log("hello")\n')
  await write(root, '.env', 'TOP_SECRET=do-not-commit\n')
  const bare = path.join(dir, 'remote.git')
  await git.runGit(dir, ['init', '--bare', '-q', bare])

  // Git rewrites the canonical GitHub URL to a local bare repository. The
  // GitHub API itself is faked below, so no network or real token is touched.
  const gitconfig = path.join(dir, 'gitconfig')
  await writeFile(
    gitconfig,
    `[url "${pathToFileURL(bare).href}"]\n\tinsteadOf = https://github.com/osman3n/fresh-project.git\n`,
    'utf8',
  )
  const previous = {
    fetch: globalThis.fetch,
    GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL,
    GIT_CONFIG_NOSYSTEM: process.env.GIT_CONFIG_NOSYSTEM,
  }
  process.env.GIT_CONFIG_GLOBAL = gitconfig
  process.env.GIT_CONFIG_NOSYSTEM = '1'
  const calls = []
  let created = false
  let repoPrivate = true
  let repoDefaultBranch = 'main'
  let failedCreates = 0
  globalThis.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url
    const headers = new Headers(init.headers ?? {})
    const call = {
      url,
      method: init.method ?? 'GET',
      headers,
      body: init.body ? JSON.parse(String(init.body)) : undefined,
    }
    calls.push(call)
    if (url === 'https://api.github.com/user') return jsonResponse(200, { login: 'osman3n', name: 'Osman' })
    if (call.method === 'POST' && url === 'https://api.github.com/user/repos') {
      if (options.createFailures && failedCreates < options.createFailures) {
        failedCreates += 1
        return jsonResponse(500, { message: 'temporary provider failure' })
      }
      created = true
      repoPrivate = Boolean(call.body.private)
      return jsonResponse(201, {
        id: 9,
        full_name: 'osman3n/fresh-project',
        private: repoPrivate,
        default_branch: 'main',
      })
    }
    if (url === 'https://api.github.com/repos/osman3n/fresh-project') {
      if (call.method === 'PATCH' && created) {
        repoDefaultBranch = typeof call.body?.default_branch === 'string' ? call.body.default_branch : repoDefaultBranch
        return jsonResponse(200, call.body)
      }
      if (created || options.existingRemote) {
        return jsonResponse(200, {
          id: 9,
          full_name: 'osman3n/fresh-project',
          private: repoPrivate,
          default_branch: created && call.method === 'GET' && options.finalized !== false ? repoDefaultBranch : 'main',
        })
      }
      return jsonResponse(404, { message: 'Not Found' })
    }
    throw new Error(`Unexpected request ${call.method} ${url}`)
  }
  t.after(async () => {
    globalThis.fetch = previous.fetch
    if (previous.GIT_CONFIG_GLOBAL === undefined) delete process.env.GIT_CONFIG_GLOBAL
    else process.env.GIT_CONFIG_GLOBAL = previous.GIT_CONFIG_GLOBAL
    if (previous.GIT_CONFIG_NOSYSTEM === undefined) delete process.env.GIT_CONFIG_NOSYSTEM
    else process.env.GIT_CONFIG_NOSYSTEM = previous.GIT_CONFIG_NOSYSTEM
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 80 }).catch(() => undefined)
  })

  const sessions = new Map([
    ['s1', { id: 's1', header: { id: 's1', cwd: root, origin: 'main', delegationDepth: 0 } }],
  ])
  const records = new Map()
  const ctx = {
    on() {},
    get(name) {
      if (name === 'logger') return { warn() {} }
      if (name === 'sessions') return { get: (id) => sessions.get(id), list: () => [...sessions.values()] }
      if (name === 'credentials') {
        return {
          modifyRecord: async (key, updater) => {
            records.set(key, await updater())
            return true
          },
          readRecord: async (key) => records.get(key),
          deleteRecord: async (key) => records.delete(key),
        }
      }
      if (name === 'llm') {
        return {
          listProviders: async () => (options.noModel ? [] : [{ id: 'fake', name: 'Fake Judge' }]),
          listModels: async () => (options.noModel ? [] : [{ id: 'judge', provider: 'fake', name: 'Fake Judge' }]),
          stream: async function* () {
            yield { type: 'text-delta', text: JSON.stringify({ valuable: false, reason: 'no change' }) }
            yield { type: 'finish', reason: { kind: 'stop' } }
          },
        }
      }
      return undefined
    },
  }
  const svc = new service.AutoGitService(ctx, {
    dataDir: path.join(dir, 'data'),
    localAccounts: options.localAccounts || { detect: async () => [] },
  })
  await svc.start()
  t.after(() => svc.dispose())
  if (!options.noModel) {
    await svc.setModel({ provider: 'fake', model: 'judge', sessionId: 's1' })
  }
  const state = await svc.addAccount({
    platform: 'github',
    label: 'Work',
    serverUrl: '',
    username: '',
    token: 'secret-token',
    sessionId: 's1',
  })
  assert.equal(state.accounts.length, 1)
  return { dir, root, bare, svc, calls, records, accountId: state.accounts[0].id, session: sessions.get('s1') }
}

test('setupRepository creates a public empty repo from a non-Git folder and pushes the initial commit', async (t) => {
  const env = await setupFreshWorkspace(t)
  const { root, bare, svc, calls, accountId } = env
  const before = await svc.getState({ sessionId: 's1' })
  assert.equal(before.selected.inGit, false)

  const res = await svc.setupRepository({
    sessionId: 's1',
    name: 'fresh-project',
    visibility: 'public',
    accountId,
  })

  assert.equal(res.setup.status, 'synced')
  assert.equal(res.setup.initialFiles >= 2, true)
  assert.equal(res.setup.autoCommitReady, true)
  assert.equal(res.setup.error, undefined)
  const project = res.projects.find((item) => item.id === res.selected.projectId)
  assert.equal(project.enabled, true)
  assert.equal(project.autoCommit, true)
  assert.equal(project.activeBranch, 'dev')
  assert.equal(project.targets.length, 1)
  assert.equal(project.targets[0].create.visibility, 'public')
  assert.equal(project.targets[0].create.status, 'ready')
  assert.equal(res.masterEnabled, true)

  const post = calls.find((call) => call.method === 'POST' && call.url.endsWith('/user/repos'))
  assert.equal(post.body.private, false)
  assert.equal(post.body.auto_init, false)
  assert.equal(post.headers.get('authorization'), 'Bearer secret-token')
  const patch = calls.find((call) => call.method === 'PATCH')
  assert.deepEqual(patch.body, { default_branch: 'dev' })

  assert.equal((await gitText(root, ['log', '-1', '--format=%s'])).trim(), 'chore: initialize project')
  assert.equal((await gitText(root, ['symbolic-ref', '--short', 'HEAD'])).trim(), 'dev')
  const tree = await gitText(root, ['ls-tree', '-r', '--name-only', 'HEAD'])
  assert.match(tree, /README\.md/)
  assert.match(tree, /src\/app\.js/)
  assert.doesNotMatch(tree, /\.env/)
  assert.notEqual((await git.runGit(root, ['cat-file', '-e', 'HEAD:.env'], { allowFail: true })).code, 0)
  const head = (await gitText(root, ['rev-parse', 'HEAD'])).trim()
  assert.equal((await gitText(bare, ['rev-parse', '--verify', 'refs/heads/dev'])).trim(), head)
})

test('setupRepository can initialize, push and keep working on a chosen non-dev branch', async (t) => {
  const env = await setupFreshWorkspace(t)
  const { root, bare, svc, calls, accountId } = env
  const res = await svc.setupRepository({
    sessionId: 's1',
    name: 'fresh-project',
    visibility: 'private',
    accountId,
    branch: 'trunk',
  })
  assert.equal(res.setup.status, 'synced')
  assert.equal(res.setup.branch, 'trunk')
  const project = res.projects.find((item) => item.id === res.selected.projectId)
  assert.equal(project.activeBranch, 'trunk')
  assert.equal(project.targets[0].create.status, 'ready')
  assert.deepEqual(calls.find((call) => call.method === 'PATCH').body, { default_branch: 'trunk' })
  assert.equal((await gitText(root, ['symbolic-ref', '--short', 'HEAD'])).trim(), 'trunk')
  const initialHead = (await gitText(root, ['rev-parse', 'HEAD'])).trim()
  assert.equal((await gitText(bare, ['rev-parse', '--verify', 'refs/heads/trunk'])).trim(), initialHead)
  assert.notEqual((await git.runGit(bare, ['rev-parse', '--verify', 'refs/heads/dev'], { allowFail: true })).code, 0)

  await write(root, 'src/next.js', 'console.log("next")\n')
  await git.runGit(root, ['add', 'src/next.js'])
  await git.runGit(root, ['commit', '-q', '-m', 'feat: follow-up on trunk'])
  const nextHead = (await gitText(root, ['rev-parse', 'HEAD'])).trim()
  const pushed = await svc.pushNow({ projectId: project.id, targetIds: [project.targets[0].id] })
  assert.equal(pushed.results[0].status, 'synced')
  assert.equal(pushed.results[0].commit, nextHead)
  assert.equal((await gitText(bare, ['rev-parse', '--verify', 'refs/heads/trunk'])).trim(), nextHead)
})

test('setupRepository rejects an occupied name without local writes and validates visibility', async (t) => {
  const env = await setupFreshWorkspace(t, { existingRemote: true })
  const { root, svc, calls, accountId } = env
  const before = calls.length
  await assert.rejects(
    svc.setupRepository({ sessionId: 's1', name: 'fresh-project', visibility: 'secret', accountId }),
    (error) => error.code === 'invalid_visibility',
  )
  await assert.rejects(
    svc.setupRepository({ sessionId: 's1', name: 'fresh-project', visibility: 'private', accountId, branch: 'bad branch' }),
    (error) => error.code === 'invalid_branch',
  )
  await assert.rejects(
    svc.setupRepository({ sessionId: 's1', name: 'fresh-project', visibility: 'private', accountId, branch: 'dev..next' }),
    (error) => error.code === 'invalid_branch',
  )
  assert.equal(calls.length, before)
  await assert.rejects(
    svc.setupRepository({ sessionId: 's1', name: 'fresh-project', visibility: 'private', accountId }),
    (error) => error.code === 'repo_exists',
  )
  assert.equal(calls.some((call) => call.method === 'POST' || call.method === 'PATCH'), false)
  assert.equal(svc.store.state.projects.length, 0)
  const probe = await git.runGit(root, ['rev-parse', '--is-inside-work-tree'], { allowFail: true })
  assert.notEqual(probe.code, 0)
})

test('setupRepository without an available judge model keeps auto-commit off but still pushes', async (t) => {
  const env = await setupFreshWorkspace(t, { noModel: true })
  const { root, bare, svc, accountId } = env
  const res = await svc.setupRepository({ sessionId: 's1', name: 'fresh-project', visibility: 'private', accountId })
  assert.equal(res.setup.status, 'synced')
  assert.equal(res.setup.autoCommitReady, false)
  const project = res.projects.find((item) => item.id === res.selected.projectId)
  assert.equal(project.enabled, false)
  assert.equal(project.autoCommit, false)
  assert.equal(project.targets[0].create.visibility, 'private')
  assert.equal(res.masterEnabled, false)
  const head = (await gitText(root, ['rev-parse', 'HEAD'])).trim()
  assert.equal((await gitText(bare, ['rev-parse', '--verify', 'refs/heads/dev'])).trim(), head)
})

test('setupRepository keeps a partial repository creation retryable when creation fails', async (t) => {
  const env = await setupFreshWorkspace(t, { createFailures: 1 })
  const { root, svc, accountId } = env
  const res = await svc.setupRepository({ sessionId: 's1', name: 'fresh-project', visibility: 'private', accountId })
  assert.equal(res.setup.status, 'not_ready')
  assert.equal(res.setup.error.code, 'provider_http')
  assert.equal(res.setup.autoCommitReady, true)
  const project = res.projects.find((item) => item.id === res.selected.projectId)
  assert.equal(project.enabled, false)
  assert.equal(project.targets[0].create.status, 'pending')
  assert.equal(project.targets[0].create.visibility, 'private')
  // The initial commit is safe locally and dev is still checked out.
  assert.equal((await gitText(root, ['rev-parse', '--verify', 'HEAD^{commit}'])).trim().length >= 7, true)
  assert.equal((await gitText(root, ['symbolic-ref', '--short', 'HEAD'])).trim(), 'dev')
  const retry = await svc.pushNow({ projectId: project.id, targetIds: [project.targets[0].id] })
  assert.equal(retry.results[0].status, 'synced')
  const after = await svc.getState({ sessionId: 's1' })
  const retried = after.projects.find((item) => item.id === project.id)
  assert.equal(retried.targets[0].create.status, 'ready')
  assert.equal(retried.targets[0].create.visibility, 'private')
  assert.equal(retried.targets[0].lastPushedCommit, retry.commit)
})

test('listBranches and switchBranch switch a clean checkout and refuse dirty worktrees', async (t) => {
  const env = await setup(t)
  const { svc, repo, projectId } = env
  const projectOf = (value) => value.projects.find((project) => project.id === projectId)
  await git.runGit(repo, ['branch', 'main'])

  const listed = await svc.listBranches({ projectId })
  assert.equal(listed.current, 'dev')
  assert.deepEqual([...listed.branches].sort(), ['dev', 'main'])

  let state = await svc.switchBranch({ projectId, branch: 'main', sessionId: 's1' })
  assert.equal(projectOf(state).activeBranch, 'main')
  assert.equal(state.selected.currentBranch, 'main')
  assert.equal((await gitText(repo, ['symbolic-ref', '--short', 'HEAD'])).trim(), 'main')

  // Uncommitted tracked or untracked files must not be carried onto another branch.
  await write(repo, 'README.md', 'dirty local work\n')
  await assert.rejects(
    svc.switchBranch({ projectId, branch: 'dev', sessionId: 's1' }),
    (error) => error.code === 'dirty_worktree',
  )
  state = await svc.getState({ sessionId: 's1' })
  assert.equal(projectOf(state).activeBranch, 'main')
  assert.equal(state.selected.currentBranch, 'main')
  assert.equal(await readFile(path.join(repo, 'README.md'), 'utf8'), 'dirty local work\n')
  await git.runGit(repo, ['restore', 'README.md'])

  await assert.rejects(
    svc.switchBranch({ projectId, branch: 'missing-branch', sessionId: 's1' }),
    (error) => error.code === 'branch_not_found',
  )
  await assert.rejects(
    svc.switchBranch({ projectId, branch: '../main', sessionId: 's1' }),
    (error) => error.code === 'invalid_branch',
  )

  state = await svc.switchBranch({ projectId, branch: 'dev', sessionId: 's1' })
  assert.equal(projectOf(state).activeBranch, 'dev')
  assert.equal(state.selected.currentBranch, 'dev')
  assert.equal((await gitText(repo, ['symbolic-ref', '--short', 'HEAD'])).trim(), 'dev')
})

test('createBranch creates and tracks a new local branch from the current commit', async (t) => {
  const { svc, repo, projectId } = await setup(t)
  const projectOf = (value) => value.projects.find((project) => project.id === projectId)
  const headBefore = (await gitText(repo, ['rev-parse', 'HEAD'])).trim()

  await assert.rejects(
    svc.createBranch({ projectId, branch: '../escape', sessionId: 's1' }),
    (error) => error.code === 'invalid_branch',
  )
  await assert.rejects(
    svc.createBranch({ projectId, branch: 'bad name', sessionId: 's1' }),
    (error) => error.code === 'invalid_branch',
  )
  await assert.rejects(
    svc.createBranch({ projectId, branch: 'dev', sessionId: 's1' }),
    (error) => error.code === 'branch_exists',
  )

  let state = await svc.createBranch({ projectId, branch: 'feature/login', sessionId: 's1' })
  assert.equal(projectOf(state).activeBranch, 'feature/login')
  assert.equal(state.selected.currentBranch, 'feature/login')
  assert.equal((await gitText(repo, ['symbolic-ref', '--short', 'HEAD'])).trim(), 'feature/login')
  assert.equal((await gitText(repo, ['rev-parse', 'HEAD'])).trim(), headBefore)
  let listed = await svc.listBranches({ projectId })
  assert.equal(listed.current, 'feature/login')
  assert.deepEqual([...listed.branches].sort(), ['dev', 'feature/login'])

  // Uncommitted work is never moved onto the new branch; nothing is created.
  await write(repo, 'notes.txt', 'work in progress\n')
  await assert.rejects(
    svc.createBranch({ projectId, branch: 'feature/other', sessionId: 's1' }),
    (error) => error.code === 'dirty_worktree',
  )
  state = await svc.getState({ sessionId: 's1' })
  assert.equal(projectOf(state).activeBranch, 'feature/login')
  assert.equal((await gitText(repo, ['symbolic-ref', '--short', 'HEAD'])).trim(), 'feature/login')
  listed = await svc.listBranches({ projectId })
  assert.deepEqual([...listed.branches].sort(), ['dev', 'feature/login'])
})

test('duplicate project rows for one folder are merged and rewritten on load', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'auto-git-store-'))
  t.after(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 80 }).catch(() => undefined)
  })
  const dataDir = path.join(dir, 'data')
  await mkdir(dataDir, { recursive: true })
  const root = path.join(dir, 'repo')
  await mkdir(root)
  const stateFile = path.join(dataDir, 'state.json')
  // The same folder saved twice: once with the tracked settings and once with
  // the push target. Windows also matches a differently-cased spelling.
  const copy = { id: 'p_new', root: root + path.sep + '.', enabled: false, autoCommit: false, autoPush: true, activeBranch: null }
  await writeFile(
    stateFile,
    JSON.stringify({
      version: 1,
      masterEnabled: true,
      model: null,
      accounts: [{ id: 'acc-1', platform: 'github', label: 'Account', serverUrl: 'https://github.com', username: 'tester', credentialId: 'cred-1' }],
      dismissedRoots: [root, root + path.sep + '.'],
      projects: [
        { id: 'p_old', root, enabled: true, autoCommit: true, autoPush: false, activeBranch: 'dev', accountIds: ['acc-1'], targets: [] },
        {
          ...copy,
          targets: [{ id: 't1', accountId: 'acc-1', label: 'origin', repoUrl: 'https://example.test/repo.git', autoPush: true }],
        },
        ...(process.platform === 'win32'
          ? [{ ...copy, id: 'p_case', root: root.toUpperCase(), autoPush: false }]
          : []),
        { id: 'p_other', root: path.join(dir, 'other'), enabled: false, autoCommit: false, autoPush: false, activeBranch: 'main', targets: [] },
      ],
    }),
  )

  const loaded = new store.Store(dataDir)
  await loaded.load()
  assert.deepEqual(loaded.state.projects.map((project) => project.id), ['p_old', 'p_other'])
  const merged = loaded.state.projects[0]
  assert.equal(merged.enabled, true)
  assert.equal(merged.autoCommit, true)
  assert.equal(merged.autoPush, true)
  assert.equal(merged.activeBranch, 'dev')
  assert.deepEqual(merged.accountIds, ['acc-1'])
  assert.deepEqual(merged.targets.map((target) => target.id), ['t1'])
  assert.equal(loaded.state.dismissedRoots.length, 1)

  const saved = JSON.parse(await readFile(stateFile, 'utf8'))
  assert.deepEqual(saved.projects.map((project) => project.id), ['p_old', 'p_other'])
  assert.equal(saved.dismissedRoots.length, 1)
})

test('listModels exposes reasoning efforts and setModel validates and stores the selection', async (t) => {
  const env = await setup(t)
  let state = await env.svc.getState({ sessionId: 's1' })
  const choice = state.models.find((item) => item.provider === 'fake' && item.model === 'judge')
  assert.deepEqual(choice.reasoningEfforts, [
    { id: 'low', name: 'Low' },
    { id: 'high', name: 'High' },
  ])
  assert.equal(choice.defaultReasoningEffort, 'high')

  state = await env.svc.setModel({ provider: 'fake', model: 'judge', reasoningEffort: 'low', sessionId: 's1' })
  assert.deepEqual(state.model, { provider: 'fake', model: 'judge', reasoningEffort: 'low' })
  assert.equal(state.modelConfigured, true)
  assert.equal(state.modelAvailable, true)
  await assert.rejects(
    env.svc.setModel({ provider: 'fake', model: 'judge', reasoningEffort: 'extreme', sessionId: 's1' }),
    (error) => error.code === 'reasoning_effort_not_supported',
  )
  assert.deepEqual(env.state().model, { provider: 'fake', model: 'judge', reasoningEffort: 'low' })

  state = await env.svc.setModel({ provider: 'fake', model: 'judge', sessionId: 's1' })
  assert.equal('reasoningEffort' in state.model, false)
})

test('refreshLocalAccounts imports existing CLI accounts, deduplicates, and never overwrites a manual account', async (t) => {
  let detected = [
    {
      platform: 'github',
      serverUrl: 'https://github.com',
      username: 'Osman3n',
      label: 'CLI account',
      token: 'should-not-overwrite-manual',
      active: true,
    },
    {
      platform: 'github',
      serverUrl: 'https://github.com',
      username: 'local-personal',
      label: 'local-personal',
      token: 'cli-token-1',
      active: true,
    },
    {
      platform: 'github',
      serverUrl: 'https://github.com',
      username: 'LOCAL-PERSONAL',
      label: 'duplicate',
      token: 'cli-token-duplicate',
    },
  ]
  const env = await setupFreshWorkspace(t, {
    localAccounts: { detect: async () => detected },
  })
  const { svc, records, accountId, dir } = env

  const first = await svc.refreshLocalAccounts({ sessionId: 's1' })
  assert.equal(first.accounts.length, 2)
  const manual = first.accounts.find((account) => account.id === accountId)
  assert.equal(manual.label, 'Work')
  assert.equal(manual.origin, undefined)
  assert.equal(records.get(`dsh-auto-git/account-${accountId}`).key, 'secret-token')
  const imported = first.accounts.find((account) => account.id !== accountId)
  assert.equal(imported.username, 'local-personal')
  assert.equal(imported.label, 'local-personal')
  assert.equal(imported.platform, 'github')
  assert.equal(imported.serverUrl, 'https://github.com')
  assert.equal(imported.origin, 'local')
  const stored = svc.store.state.accounts.find((account) => account.id === imported.id)
  assert.equal(records.get(stored.credentialId).key, 'cli-token-1')

  const stateText = await readFile(path.join(dir, 'data', 'state.json'), 'utf8')
  assert.doesNotMatch(stateText, /cli-token|should-not-overwrite|secret-token/)

  detected = [{ ...detected[1], token: 'cli-token-2', active: false }]
  const refreshed = await svc.refreshLocalAccounts({ sessionId: 's1' })
  assert.equal(refreshed.accounts.length, 2)
  assert.equal(records.get(stored.credentialId).key, 'cli-token-2')

  const concurrent = await Promise.all([
    svc.refreshLocalAccounts({ sessionId: 's1' }),
    svc.refreshLocalAccounts({ sessionId: 's1' }),
  ])
  assert.equal(new Set(concurrent.flatMap((state) => state.accounts.map((account) => account.id))).size, 2)
  assert.equal(records.get(stored.credentialId).key, 'cli-token-2')
})

test('refreshLocalAccounts is a quiet no-op when local discovery fails', async (t) => {
  const env = await setupFreshWorkspace(t, {
    localAccounts: { detect: async () => { throw new Error('gh not installed') } },
  })
  const state = await env.svc.refreshLocalAccounts({ sessionId: 's1' })
  assert.equal(state.accounts.length, 1)
  assert.equal(state.accounts[0].label, 'Work')
})
