import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { git } from './.build/testing.mjs'

async function createRepo(t) {
  const dir = await mkdtemp(path.join(tmpdir(), 'auto-git-test-'))
  t.after(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 8, retryDelay: 50 }).catch(() => undefined)
  })
  await git.runGit(dir, ['init', '-q', '-b', 'main'])
  await git.runGit(dir, ['config', 'user.name', 'Test User'])
  await git.runGit(dir, ['config', 'user.email', 'test@example.invalid'])
  await git.runGit(dir, ['config', 'commit.gpgsign', 'false'])
  return dir
}

async function write(repo, relative, content) {
  const target = path.join(repo, relative)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, content, 'utf8')
}

async function addAndCommit(repo, message = 'baseline') {
  await git.runGit(repo, ['add', '-A'])
  await git.runGit(repo, ['commit', '-q', '-m', message])
}

async function text(repo, args) {
  return (await git.runGit(repo, args)).stdout.toString('utf8').trim()
}

test('workspaceSnapshot is stable on a clean repository', async (t) => {
  const repo = await createRepo(t)
  await write(repo, 'a.txt', 'one\n')
  await addAndCommit(repo)
  const before = await git.workspaceSnapshot(repo)
  assert.equal(before.files.length, 0)
  assert.equal(before.branch, 'main')
  assert.match(before.head, /^[0-9a-f]{40}$/)
  const after = await git.workspaceSnapshot(repo)
  assert.equal(before.digest, after.digest)
  assert.equal(before.indexDigest, after.indexDigest)
})

test('workspaceSnapshot records both sides of a pre-existing rename', async (t) => {
  const repo = await createRepo(t)
  await write(repo, 'a.txt', 'one\n')
  await addAndCommit(repo)
  await rename(path.join(repo, 'a.txt'), path.join(repo, 'b.txt'))
  await git.runGit(repo, ['add', '-A'])
  const snap = await git.workspaceSnapshot(repo)
  assert.deepEqual(snap.files.map(([file]) => file).sort(), ['a.txt', 'b.txt'])
  const byPath = new Map(snap.files)
  assert.equal(byPath.get('a.txt'), null)
  assert.match(byPath.get('b.txt'), /^[0-9a-f]{40}$/)
})

test('commitPathsWithGuard commits only selected worktree changes and keeps unrelated staged work', async (t) => {
  const repo = await createRepo(t)
  await write(repo, 'a.txt', 'base a\n')
  await write(repo, 'staged.txt', 'base staged\n')
  await write(repo, 'deleted.txt', 'delete me\n')
  await addAndCommit(repo)

  const baseline = await text(repo, ['rev-parse', 'HEAD'])
  // A pre-existing staged change must survive both the commit and the snapshot.
  await write(repo, 'staged.txt', 'pre-existing staged content\n')
  await git.runGit(repo, ['add', 'staged.txt'])
  await write(repo, 'a.txt', 'changed a\n')
  await write(repo, 'notes/with space.txt', 'new notes\n')
  await rm(path.join(repo, 'deleted.txt'))
  const chosen = ['a.txt', 'notes/with space.txt', 'deleted.txt']

  const guardTrees = []
  const result = await git.commitPathsWithGuard(repo, {
    branch: 'main',
    expectedHead: baseline,
    paths: chosen,
    message: 'feat: selected changes\n\nOnly the selected work.',
    identity: { name: 'Auto Git Test', email: 'auto-git@example.invalid' },
    guard: async (tree) => {
      guardTrees.push(tree)
      return true
    },
  })
  assert.equal(result.committed, true)
  assert.match(result.commit, /^[0-9a-f]{40}$/)
  assert.deepEqual(guardTrees, [result.tree])
  assert.equal(await text(repo, ['rev-parse', 'HEAD']), result.commit)
  assert.equal(await text(repo, ['rev-parse', 'HEAD^']), baseline)

  const names = (await text(repo, ['show', '--name-only', '--format=', result.commit])).split(/\r?\n/).filter(Boolean).sort()
  assert.deepEqual(names, ['a.txt', 'deleted.txt', 'notes/with space.txt'])
  assert.equal(await text(repo, ['show', `${result.commit}:staged.txt`]), 'base staged')
  assert.equal(await text(repo, ['show', `${result.commit}:a.txt`]), 'changed a')
  const author = await text(repo, ['show', '-s', '--format=%an%x00%ae', result.commit])
  assert.equal(author, 'Auto Git Test\u0000auto-git@example.invalid')

  // Unrelated staged change remains in the real index and worktree, unchanged.
  assert.equal(await text(repo, ['diff', '--cached', '--name-only']), 'staged.txt')
  const status = await text(repo, ['status', '--porcelain=v1'])
  assert.deepEqual(status.split(/\r?\n/).filter(Boolean), ['M  staged.txt'])
  assert.equal(await readFile(path.join(repo, 'staged.txt'), 'utf8'), 'pre-existing staged content\n')

  const second = await git.commitPathsWithGuard(repo, {
    branch: 'main',
    expectedHead: result.commit,
    paths: chosen,
    message: 'no-op',
    guard: async () => true,
  })
  assert.deepEqual(second, { committed: false, reason: 'no_changes' })
  assert.equal(await text(repo, ['rev-parse', 'HEAD']), result.commit)
})

test('commitPathsWithGuard cancels when guard rejects or branch head moved', async (t) => {
  const repo = await createRepo(t)
  await write(repo, 'a.txt', 'one\n')
  await addAndCommit(repo)
  const baseline = await text(repo, ['rev-parse', 'HEAD'])

  await write(repo, 'a.txt', 'two\n')
  const cancelled = await git.commitPathsWithGuard(repo, {
    branch: 'main',
    expectedHead: baseline,
    paths: ['a.txt'],
    message: 'should not land',
    guard: async () => false,
  })
  assert.deepEqual(cancelled, { committed: false, reason: 'changed' })
  assert.equal(await text(repo, ['rev-parse', 'HEAD']), baseline)
  assert.equal(await readFile(path.join(repo, 'a.txt'), 'utf8'), 'two\n')
  assert.equal(await text(repo, ['diff', '--name-only']), 'a.txt')

  await write(repo, 'a.txt', 'three\n')
  await addAndCommit(repo, 'someone else moved head')
  const movedHead = await text(repo, ['rev-parse', 'HEAD'])
  const moved = await git.commitPathsWithGuard(repo, {
    branch: 'main',
    expectedHead: baseline,
    paths: ['a.txt'],
    message: 'stale lease after another commit',
    guard: async () => true,
  })
  assert.deepEqual(moved, { committed: false, reason: 'head_moved' })
  assert.equal(await text(repo, ['rev-parse', 'HEAD']), movedHead)
  assert.equal(await readFile(path.join(repo, 'a.txt'), 'utf8'), 'three\n')
})

test('commitPathsWithGuard refuses a stale expected head before creating a ref', async (t) => {
  const repo = await createRepo(t)
  await write(repo, 'a.txt', 'one\n')
  await addAndCommit(repo)
  const before = await text(repo, ['rev-parse', 'HEAD'])
  await write(repo, 'b.txt', 'b\n')
  await addAndCommit(repo, 'newer')
  const current = await text(repo, ['rev-parse', 'HEAD'])

  await write(repo, 'a.txt', 'three\n')
  const result = await git.commitPathsWithGuard(repo, {
    branch: 'main',
    expectedHead: before,
    paths: ['a.txt'],
    message: 'stale lease',
    guard: async () => true,
  })
  assert.deepEqual(result, { committed: false, reason: 'head_moved' })
  assert.equal(await text(repo, ['rev-parse', 'HEAD']), current)
})

test('pushBranchToUrl pushes to a bare repository and refuses a moved local branch', async (t) => {
  const repo = await createRepo(t)
  await write(repo, 'a.txt', 'one\n')
  await addAndCommit(repo)
  const first = await text(repo, ['rev-parse', 'HEAD'])

  const bare = await mkdtemp(path.join(tmpdir(), 'auto-git-bare-'))
  t.after(async () => {
    await rm(bare, { recursive: true, force: true, maxRetries: 8, retryDelay: 50 }).catch(() => undefined)
  })
  await git.runGit(bare, ['init', '-q', '--bare'])
  const url = pathToFileURL(bare).href

  const ok = await git.pushBranchToUrl(repo, {
    url,
    branch: 'main',
    expectedCommit: first,
    token: 'unused-token-for-local-bare',
    username: 'tester',
  })
  assert.deepEqual(ok, { ok: true })
  assert.equal(await text(bare, ['rev-parse', 'refs/heads/main']), first)

  await write(repo, 'a.txt', 'two\n')
  await addAndCommit(repo, 'second')
  const second = await text(repo, ['rev-parse', 'HEAD'])
  assert.notEqual(first, second)
  const stale = await git.pushBranchToUrl(repo, {
    url,
    branch: 'main',
    expectedCommit: first,
    token: 'unused-token-for-local-bare',
    username: 'tester',
  })
  assert.equal(stale.ok, false)
  assert.match(stale.error.message, /Local branch moved before push/)
  assert.equal(await text(bare, ['rev-parse', 'refs/heads/main']), first)
})
