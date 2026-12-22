import test from 'node:test'
import assert from 'node:assert/strict'
import { providers } from './.build/testing.mjs'

const { ProviderError } = providers

function respond(status, body) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

function withFetch(t, handler) {
  const original = globalThis.fetch
  const calls = []
  globalThis.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url
    const headers = new Headers(init.headers ?? {})
    const call = { url, method: init.method ?? 'GET', headers, body: init.body ? JSON.parse(init.body) : undefined }
    calls.push(call)
    return handler(call, calls.length)
  }
  t.after(() => { globalThis.fetch = original })
  return calls
}

const github = { id: 'a1', platform: 'github', label: 'Work', serverUrl: 'https://github.com', username: 'osman3n', credentialId: 'k1' }
const gitlab = { id: 'a2', platform: 'gitlab', label: 'Lab', serverUrl: 'https://gitlab.example.com', username: 'alice', credentialId: 'k2' }
const gitea = { id: 'a3', platform: 'gitea', label: 'Code', serverUrl: 'https://gitea.example.com', username: 'bob', credentialId: 'k3' }

test('normalizeServer validates protocols, credentials, and default servers', () => {
  assert.equal(providers.normalizeServer('github', ''), 'https://github.com')
  assert.equal(providers.normalizeServer('github', 'https://github.com/'), 'https://github.com')
  assert.equal(providers.normalizeServer('gitlab', 'https://gitlab.example.com///?x=1#frag'), 'https://gitlab.example.com')
  assert.equal(providers.normalizeServer('gitea', 'http://127.0.0.1:3000/'), 'http://127.0.0.1:3000')
  for (const [platform, url] of [
    ['gitlab', 'http://gitlab.example.com'],
    ['gitlab', 'ftp://gitlab.example.com'],
    ['gitlab', 'https://user:pass@gitlab.example.com'],
    ['gitlab', 'not a url'],
    ['gitea', ''],
  ]) {
    assert.throws(() => providers.normalizeServer(platform, url), (error) => error instanceof ProviderError)
  }
})

test('canonicalRepo builds clone and web URLs from the configured base, not API-supplied hosts', () => {
  const gh = providers.canonicalRepo('github', 'https://api.github.com', 'owner/repo')
  assert.deepEqual(gh, { repoUrl: 'https://github.com/owner/repo.git', webUrl: 'https://github.com/owner/repo' })
  const gl = providers.canonicalRepo('gitlab', 'https://gitlab.example.com/api/v4', 'group/sub/repo')
  assert.deepEqual(gl, { repoUrl: 'https://gitlab.example.com/group/sub/repo.git', webUrl: 'https://gitlab.example.com/group/sub/repo' })
  const gt = providers.canonicalRepo('gitea', 'https://gitea.example.com/api/v1', 'bob/x')
  assert.equal(gt.webUrl, 'https://gitea.example.com/bob/x')
  assert.throws(() => providers.canonicalRepo('github', 'https://github.com', '../evil'), (error) => error instanceof ProviderError)
})

test('validateAccount calls the right endpoint with the right auth header', async (t) => {
  const calls = withFetch(t, async (call) => {
    if (call.url.endsWith('/api/v4/user')) return respond(200, { username: 'alice', name: 'Alice A' })
    if (call.url.endsWith('/api/v1/user')) return respond(200, { login: 'bob', full_name: 'Bob Builder' })
    return respond(200, { login: 'osman3n', name: 'Osman', full_name: 'Bob Builder' })
  })
  assert.deepEqual(await providers.validateAccount({ platform: 'github', serverUrl: '', username: '', token: 'gh-token' }), {
    login: 'osman3n', displayName: 'Osman',
  })
  assert.equal(calls[0].url, 'https://api.github.com/user')
  assert.equal(calls[0].headers.get('authorization'), 'Bearer gh-token')
  assert.equal(calls[0].headers.get('user-agent'), 'dsh-auto-git/0.1.0')

  assert.deepEqual(await providers.validateAccount({ platform: 'gitlab', serverUrl: 'https://gitlab.example.com', username: '', token: 'gl-token' }), {
    login: 'alice', displayName: 'Alice A',
  })
  assert.equal(calls[1].url, 'https://gitlab.example.com/api/v4/user')
  assert.equal(calls[1].headers.get('private-token'), 'gl-token')

  assert.deepEqual(await providers.validateAccount({ platform: 'gitea', serverUrl: 'https://gitea.example.com', username: '', token: 'gt-token' }), {
    login: 'bob', displayName: 'Bob Builder',
  })
  assert.equal(calls[2].url, 'https://gitea.example.com/api/v1/user')
  assert.equal(calls[2].headers.get('authorization'), 'token gt-token')
})

test('validateAccount reports bad credentials and requires a token', async (t) => {
  withFetch(t, async () => respond(401, { message: 'Bad credentials' }))
  await assert.rejects(
    providers.validateAccount({ platform: 'github', serverUrl: '', username: '', token: 'bad' }),
    (error) => error instanceof ProviderError && error.code === 'auth',
  )
  await assert.rejects(
    providers.validateAccount({ platform: 'github', serverUrl: '', username: '', token: '  ' }),
    (error) => error.code === 'token_required',
  )
})

test('listRepos maps provider data and uses provider-specific pagination', async (t) => {
  const calls = withFetch(t, async (call) => {
    if (call.url.includes('api.github.com')) {
      return respond(200, [{ full_name: 'osman3n/zeta', private: true }, { full_name: 'osman3n/alpha', private: false, default_branch: 'dev' }])
    }
    if (call.url.includes('gitlab.example.com')) {
      return respond(200, [{ id: 7, path_with_namespace: 'alice/demo', visibility: 'private', default_branch: 'dev' }])
    }
    return respond(200, { ok: true, data: [{ id: 9, full_name: 'bob/code', private: true }] })
  })
  const gh = await providers.listRepos(github, 't')
  assert.deepEqual(gh.map((repo) => repo.fullName), ['osman3n/alpha', 'osman3n/zeta'])
  assert.equal(gh[0].repoUrl, 'https://github.com/osman3n/alpha.git')
  assert.equal(gh[0].private, false)
  assert.match(calls[0].url, /\/user\/repos\?affiliation=owner,collaborator,organization_member&sort=updated&per_page=100&page=1/)

  const gl = await providers.listRepos(gitlab, 't')
  assert.equal(gl[0].fullName, 'alice/demo')
  assert.equal(gl[0].repoUrl, 'https://gitlab.example.com/alice/demo.git')
  assert.equal(gl[0].private, true)
  assert.match(calls[1].url, /\/projects\?membership=true&simple=true&order_by=last_activity_at&per_page=100&page=1/)

  const gt = await providers.listRepos(gitea, 't')
  assert.equal(gt[0].fullName, 'bob/code')
  assert.equal(gt[0].private, true)
  assert.match(calls[2].url, /\/repos\/search\?limit=50&page=1/)
})

test('GitHub private repo creation is guarded, empty, then finalized and verified', async (t) => {
  const calls = withFetch(t, async (call) => {
    if (call.method === 'GET' && call.url.endsWith('/repos/osman3n/auto-git-demo') && calls.length === 1) {
      return respond(404, { message: 'Not Found' })
    }
    if (call.method === 'POST' && call.url === 'https://api.github.com/user/repos') {
      return respond(201, { id: 501, full_name: 'osman3n/auto-git-demo', private: true, default_branch: 'main' })
    }
    if (call.method === 'PATCH' && call.url.endsWith('/repos/osman3n/auto-git-demo')) {
      return respond(200, { id: 501, full_name: 'osman3n/auto-git-demo', private: true, default_branch: 'dev' })
    }
    if (call.method === 'GET' && call.url.endsWith('/repos/osman3n/auto-git-demo')) {
      return respond(200, { id: 501, full_name: 'osman3n/auto-git-demo', private: true, default_branch: 'dev' })
    }
    throw new Error(`Unexpected request ${call.method} ${call.url}`)
  })
  assert.equal(providers.validateRepoName('auto-git-demo'), true)
  assert.equal(providers.validateRepoName('../evil'), false)
  assert.equal(providers.validateRepoName('ends.git'), false)
  assert.equal(providers.validateRepoName('a'.repeat(81)), false)

  const created = await providers.createEmptyPrivateRepo(github, 'secret-token', { name: 'auto-git-demo' })
  assert.equal(created.fullName, 'osman3n/auto-git-demo')
  assert.equal(created.private, true)
  assert.equal(created.defaultBranch, 'main')
  assert.equal(created.repoId, 501)
  assert.equal(created.repoUrl, 'https://github.com/osman3n/auto-git-demo.git')
  const post = calls[1]
  assert.equal(post.headers.get('authorization'), 'Bearer secret-token')
  assert.deepEqual(post.body, { name: 'auto-git-demo', private: true, auto_init: false, description: 'Managed by DSH Auto Git' })

  const ready = await providers.finalizeCreatedRepo(github, 'secret-token', created, 'dev')
  assert.equal(ready.private, true)
  assert.equal(ready.defaultBranch, 'dev')
  assert.deepEqual(calls[2].body, { default_branch: 'dev' })
  assert.equal(calls.length, 4)
  assert.equal(calls[3].method, 'GET')
})

test('createEmptyPrivateRepo refuses existing repos and auth failures without writing', async (t) => {
  const calls = withFetch(t, async () => respond(200, { id: 1, full_name: 'osman3n/taken', private: true }))
  await assert.rejects(
    providers.createEmptyPrivateRepo(github, 't', { name: 'taken' }),
    (error) => error instanceof ProviderError && error.code === 'repo_exists' && /already exists/.test(error.message),
  )
  assert.equal(calls.length, 1)

  calls.length = 0
  globalThis.fetch = async (input, init = {}) => {
    calls.push({ url: String(input), method: init.method ?? 'GET' })
    return respond(401, { message: 'Bad credentials' })
  }
  await assert.rejects(
    providers.createEmptyPrivateRepo(github, 'bad', { name: 'fresh' }),
    (error) => error.code === 'auth',
  )
  assert.equal(calls.length, 1)
})

test('GitLab creation uses the encoded project path, id-based finalization, and read-back', async (t) => {
  const calls = withFetch(t, async (call) => {
    if (call.method === 'GET' && call.url.endsWith('/projects/alice%2Fauto-git-demo') && calls.length === 1) {
      return respond(404, { message: '404 Project Not Found' })
    }
    if (call.method === 'POST' && call.url === 'https://gitlab.example.com/api/v4/projects') {
      return respond(201, { id: 77, path_with_namespace: 'alice/auto-git-demo', visibility: 'private', default_branch: 'main' })
    }
    if (call.method === 'PUT' && call.url.endsWith('/projects/77')) {
      return respond(200, { id: 77, path_with_namespace: 'alice/auto-git-demo', visibility: 'private', default_branch: 'dev' })
    }
    if (call.method === 'GET' && call.url.endsWith('/projects/alice%2Fauto-git-demo')) {
      return respond(200, { id: 77, path_with_namespace: 'alice/auto-git-demo', visibility: 'private', default_branch: 'dev' })
    }
    throw new Error(`Unexpected request ${call.method} ${call.url}`)
  })
  const created = await providers.createEmptyPrivateRepo(gitlab, 'gl-token', { name: 'auto-git-demo' })
  assert.equal(created.repoId, 77)
  assert.equal(created.repoUrl, 'https://gitlab.example.com/alice/auto-git-demo.git')
  assert.deepEqual(calls[1].body, {
    name: 'auto-git-demo', path: 'auto-git-demo', visibility: 'private', initialize_with_readme: false, description: 'Managed by DSH Auto Git',
  })
  assert.equal(calls[1].headers.get('private-token'), 'gl-token')
  const ready = await providers.finalizeCreatedRepo(gitlab, 'gl-token', created)
  assert.equal(ready.defaultBranch, 'dev')
  assert.equal(ready.private, true)
  assert.equal(calls[2].method, 'PUT')
  assert.equal(calls[3].method, 'GET')
})

test('Gitea creation and finalization use its API prefix and token header', async (t) => {
  const calls = withFetch(t, async (call) => {
    if (call.method === 'GET' && call.url.endsWith('/repos/bob/auto-git-demo') && calls.length === 1) {
      return respond(404, { message: 'not found' })
    }
    if (call.method === 'POST' && call.url === 'https://gitea.example.com/api/v1/user/repos') {
      return respond(201, { id: 12, full_name: 'bob/auto-git-demo', private: true, default_branch: 'main' })
    }
    if (call.method === 'PATCH' && call.url.endsWith('/repos/bob/auto-git-demo')) {
      return respond(200, { id: 12, full_name: 'bob/auto-git-demo', private: true, default_branch: 'dev' })
    }
    if (call.method === 'GET' && call.url.endsWith('/repos/bob/auto-git-demo')) {
      return respond(200, { id: 12, full_name: 'bob/auto-git-demo', private: true, default_branch: 'dev' })
    }
    throw new Error(`Unexpected request ${call.method} ${call.url}`)
  })
  const created = await providers.createEmptyPrivateRepo(gitea, 'gt-token', { name: 'auto-git-demo' })
  assert.equal(created.repoUrl, 'https://gitea.example.com/bob/auto-git-demo.git')
  assert.equal(calls[1].headers.get('authorization'), 'token gt-token')
  const ready = await providers.finalizeCreatedRepo(gitea, 'gt-token', created)
  assert.equal(ready.defaultBranch, 'dev')
  assert.equal(calls[2].method, 'PATCH')
})

test('finalizeCreatedRepo rejects a public or wrong-default final state', async (t) => {
  withFetch(t, async (call) => {
    if (call.method === 'PATCH') return respond(200, { id: 1, full_name: 'osman3n/x', private: true, default_branch: 'dev' })
    return respond(200, { id: 1, full_name: 'osman3n/x', private: false, default_branch: 'main' })
  })
  await assert.rejects(
    providers.finalizeCreatedRepo(github, 't', { fullName: 'osman3n/x', repoUrl: 'https://github.com/osman3n/x.git', private: true }, 'dev'),
    (error) => error instanceof ProviderError && error.code === 'create_verify_failed',
  )
})
