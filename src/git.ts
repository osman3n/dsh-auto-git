import { spawn } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { chmod, lstat, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { isSensitivePath } from './policy'

export interface GitResult {
  stdout: Buffer
  stderr: string
  code: number
}

export class GitError extends Error {
  code = 'git_failed'

  constructor(message: string) {
    super(message)
    this.name = 'GitError'
  }
}

interface GitOptions {
  env?: Record<string, string | undefined>
  input?: Buffer | string
  timeoutMs?: number
  allowFail?: boolean
  maxBytes?: number
}

const BASE_ENV: Record<string, string> = {
  GIT_TERMINAL_PROMPT: '0',
  GCM_INTERACTIVE: 'Never',
  GIT_LITERAL_PATHSPECS: '1',
  LC_ALL: 'C',
  LANG: 'C',
}

export function runGit(cwd: string, args: string[], options: GitOptions = {}): Promise<GitResult> {
  return new Promise((resolve, reject) => {
    const child = spawn('git', args, {
      cwd,
      env: { ...process.env, ...BASE_ENV, ...options.env },
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    const maxBytes = options.maxBytes ?? 16 * 1024 * 1024
    const out: Buffer[] = []
    const err: Buffer[] = []
    let outBytes = 0
    let errBytes = 0
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      child.kill()
      const error = new GitError(`git ${args[0]} timed out after ${options.timeoutMs}ms`)
      if (options.allowFail) {
        settled = true
        resolve({ stdout: Buffer.alloc(0), stderr: error.message, code: -1 })
      } else {
        settled = true
        reject(error)
      }
    }, options.timeoutMs ?? 30_000)
    const finish = (): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      const stdout = Buffer.concat(out)
      const stderr = Buffer.concat(err).toString('utf8').trim()
      if (child.exitCode === 0) {
        resolve({ stdout, stderr, code: 0 })
      } else {
        const code = child.exitCode ?? -1
        if (options.allowFail) {
          resolve({ stdout, stderr, code })
        } else {
          reject(new GitError(stderr || `git ${args[0]} failed with exit code ${code}`))
        }
      }
    }
    child.on('error', (error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(new GitError(error.message))
    })
    child.on('close', finish)
    child.stdout.on('data', (chunk: Buffer) => {
      outBytes += chunk.length
      if (outBytes > maxBytes) {
        child.kill()
        child.emit('error', new Error(`git ${args[0]} output exceeded ${maxBytes} bytes`))
        return
      }
      out.push(chunk)
    })
    child.stderr.on('data', (chunk: Buffer) => {
      if (errBytes < 128 * 1024) {
        err.push(chunk)
        errBytes += chunk.length
      }
    })
    child.stdin.on('error', () => undefined)
    if (options.input !== undefined) child.stdin.end(options.input)
    else child.stdin.end()
  })
}

async function gitText(cwd: string, args: string[], options: GitOptions = {}): Promise<string> {
  return (await runGit(cwd, args, options)).stdout.toString('utf8').trim()
}

function sha256(value: string | Buffer): string {
  return createHash('sha256').update(value).digest('hex')
}

export function isInside(parent: string, child: string): boolean {
  const rel = path.relative(parent, child)
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))
}

export function normalizeBranch(branch: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(branch) && !branch.includes('..') && !branch.includes('//') && !branch.endsWith('/') && !branch.endsWith('.lock') && !branch.endsWith('.')
}

export async function findGitRoot(cwd: string): Promise<string | null> {
  const r = await runGit(cwd, ['rev-parse', '--show-toplevel'], { allowFail: true, timeoutMs: 10_000 })
  if (r.code !== 0) return null
  return r.stdout.toString('utf8').trim()
}

export async function resolveSessionRoot(sessionCwd: string, fallbackRoot: string): Promise<string> {
  const found = await findGitRoot(sessionCwd)
  if (found) return path.resolve(found)
  return path.resolve(fallbackRoot)
}

export interface HeadInfo {
  head: string
  branch: string | null
}

export async function headInfo(cwd: string): Promise<HeadInfo> {
  const headResult = await runGit(cwd, ['rev-parse', '--verify', 'HEAD'], { allowFail: true, timeoutMs: 10_000 })
  const head = headResult.code === 0 ? headResult.stdout.toString('utf8').trim() : ''
  const branchResult = await runGit(cwd, ['symbolic-ref', '--quiet', '--short', 'HEAD'], { allowFail: true, timeoutMs: 10_000 })
  const branch = branchResult.code === 0 ? branchResult.stdout.toString('utf8').trim() : null
  return { head, branch }
}

export async function listLocalBranches(cwd: string): Promise<string[]> {
  const result = await runGit(cwd, ['for-each-ref', '--format=%(refname:short)', 'refs/heads'], { allowFail: true, timeoutMs: 10_000 })
  if (result.code !== 0) return []
  const names = result.stdout
    .toString('utf8')
    .split(/\r?\n/)
    .map((name) => name.trim())
    .filter((name) => Boolean(name) && normalizeBranch(name))
  return [...new Set(names)].sort((left, right) => left.localeCompare(right))
}

export async function currentHead(cwd: string): Promise<string> {
  return gitText(cwd, ['rev-parse', '--verify', 'HEAD'], { timeoutMs: 10_000 })
}

export async function isAncestor(cwd: string, ancestor: string, descendant: string): Promise<boolean> {
  const r = await runGit(cwd, ['merge-base', '--is-ancestor', ancestor, descendant], { allowFail: true, timeoutMs: 15_000 })
  return r.code === 0
}

export async function gitOperationInProgress(cwd: string): Promise<string | null> {
  const flags: Array<[string, string]> = [
    ['MERGE_HEAD', 'merge'],
    ['CHERRY_PICK_HEAD', 'cherry-pick'],
    ['REVERT_HEAD', 'revert'],
    ['BISECT_LOG', 'bisect'],
    ['REBASE_HEAD', 'rebase'],
    ['rebase-merge', 'rebase'],
    ['rebase-apply', 'rebase'],
  ]
  const checks = await Promise.all(
    flags.map(async ([marker, name]): Promise<string | null> => {
      const r = await runGit(cwd, ['rev-parse', '--git-path', marker], { allowFail: true, timeoutMs: 5_000 })
      if (r.code !== 0) return null
      const found = r.stdout.toString('utf8').trim()
      if (!found) return null
      return existsSync(path.resolve(cwd, found)) ? name : null
    }),
  )
  const found = checks.find(Boolean)
  if (found) return found ?? null
  const unmerged = await runGit(cwd, ['ls-files', '--unmerged'], { allowFail: true, timeoutMs: 15_000 })
  if (unmerged.code === 0 && unmerged.stdout.length > 0) return 'unmerged-index'
  return null
}

export interface WorkspaceSnapshot {
  head: string
  branch: string | null
  indexDigest: string
  statusDigest: string
  files: Array<[string, string | null]>
  digest: string
}

function parsePorcelainPaths(raw: Buffer): string[] {
  const parts = raw.toString('utf8').split('\0')
  const paths: string[] = []
  for (let i = 0; i < parts.length; i++) {
    const item = parts[i]
    if (!item) continue
    paths.push(item.slice(3))
    if (/[RC]/.test(item.slice(0, 2))) {
      // In `--porcelain=v1 -z`, rename/copy records are `XY NEW\0OLD\0`.
      // Record both sides so a pre-existing rename cannot look like clean
      // baseline for the old path.
      const original = parts[i + 1]
      if (original) paths.push(original)
      i++
    }
  }
  return [...new Set(paths)]
}

export async function workspaceSnapshot(cwd: string): Promise<WorkspaceSnapshot> {
  const [info, index, status] = await Promise.all([
    headInfo(cwd),
    runGit(cwd, ['ls-files', '--stage', '-z'], { allowFail: true, timeoutMs: 20_000 }),
    runGit(cwd, ['status', '--porcelain=v1', '-z', '--untracked-files=all'], { allowFail: true, timeoutMs: 30_000 }),
  ])
  const indexDigest = sha256(index.stdout)
  const statusDigest = sha256(status.stdout)
  const files: Array<[string, string | null]> = []
  for (const file of parsePorcelainPaths(status.stdout).sort()) {
    const hashed = await runGit(cwd, ['hash-object', '--no-filters', '--', file], { allowFail: true, timeoutMs: 10_000 })
    files.push([file, hashed.code === 0 ? hashed.stdout.toString('utf8').trim() : null])
  }
  const fingerprint = JSON.stringify({
    head: info.head,
    branch: info.branch,
    indexDigest,
    statusDigest,
    files,
  })
  return { ...info, indexDigest, statusDigest, files, digest: sha256(fingerprint) }
}

export interface CommitResult {
  committed: boolean
  commit?: string
  tree?: string
  reason?: string
}

/**
 * git add rejects a literal pathspec that is absent from both the seeded
 * index and the worktree (for example a deletion that was already committed).
 * Keep only paths that still have a tracked entry or a worktree entry.
 */
async function selectablePaths(cwd: string, expectedHead: string, paths: string[]): Promise<string[]> {
  const unique = [...new Set(paths.map((p) => p.replaceAll('\\', '/')))].filter(Boolean)
  if (unique.length === 0) return []
  const tracked = await runGit(cwd, ['ls-tree', '-r', '-z', '--name-only', expectedHead, '--', ...unique], {
    allowFail: true,
    timeoutMs: 15_000,
  })
  const present = new Set(tracked.stdout.toString('utf8').split('\0').filter(Boolean))
  for (const relative of unique) {
    if (existsSync(path.join(cwd, relative))) present.add(relative)
  }
  return unique.filter((relative) => present.has(relative))
}

/**
 * Build a tree from a throwaway index seeded from `expectedHead`, adding only
 * the current worktree state of `paths`. The real index is never touched.
 */
export async function treeForPaths(
  cwd: string,
  expectedHead: string,
  paths: string[],
): Promise<{ tree: string; changed: boolean }> {
  const dir = await mkdtemp(path.join(tmpdir(), 'dsh-auto-git-tree-'))
  try {
    const env = { GIT_INDEX_FILE: path.join(dir, 'index') }
    await runGit(cwd, ['read-tree', expectedHead], { env, timeoutMs: 15_000 })
    const selectable = await selectablePaths(cwd, expectedHead, paths)
    if (selectable.length > 0) {
      await runGit(cwd, ['add', '-A', '--', ...selectable], { env, timeoutMs: 20_000 })
    }
    const tree = (await runGit(cwd, ['write-tree'], { env, timeoutMs: 15_000 })).stdout.toString('utf8').trim()
    const expectedTree = (await runGit(cwd, ['rev-parse', '--verify', `${expectedHead}^{tree}`], { timeoutMs: 15_000 }))
      .stdout.toString('utf8').trim()
    return { tree, changed: tree !== expectedTree }
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined)
  }
}

function messageInput(message: string): string {
  return message.endsWith('\n') ? message : `${message}\n`
}

/**
 * Builds a tree in a throwaway index seeded from HEAD, creates one commit with
 * `commit-tree`, and advances only the tracked branch with a lease. The real
 * index is updated for the committed paths afterwards, so unrelated staged
 * work is untouched.
 */
export async function commitPathsWithGuard(
  cwd: string,
  input: {
    branch: string
    expectedHead: string
    paths: string[]
    message: string
    guard: (tree: string) => Promise<boolean>
    identity?: { name: string; email: string }
  },
): Promise<CommitResult> {
  if (!normalizeBranch(input.branch)) throw new GitError('Invalid branch name')
  const dir = await mkdtemp(path.join(tmpdir(), 'dsh-auto-git-'))
  const indexFile = path.join(dir, 'index')
  const env = { GIT_INDEX_FILE: indexFile }
  try {
    const selected = await selectablePaths(cwd, input.expectedHead, input.paths)
    if (selected.length === 0) return { committed: false, reason: 'no_changes' }
    await runGit(cwd, ['read-tree', input.expectedHead], { env, timeoutMs: 15_000 })
    // Attempt to notice an index lock before staging; hooks are deliberately bypassed.
    await runGit(cwd, ['add', '-A', '--', ...selected], { env, timeoutMs: 20_000 })
    // Compare against the leased base, never the moving HEAD. If another commit
    // landed meanwhile, diffing against HEAD would misreport its paths here.
    const changed = (await runGit(cwd, ['diff', '--cached', input.expectedHead, '--name-only', '-z', '--', ...selected], { env, timeoutMs: 15_000 })).stdout
      .toString('utf8')
      .split('\0')
      .filter(Boolean)
    if (changed.length === 0) return { committed: false, reason: 'no_changes' }
    const allowed = new Set(selected)
    const unexpected = changed.filter((p) => !allowed.has(p) && !allowed.has(p.replaceAll('\\', '/')))
    if (unexpected.length > 0) {
      throw new GitError(`Refusing to commit unexpected paths: ${unexpected.slice(0, 5).join(', ')}`)
    }
    const tree = (await runGit(cwd, ['write-tree'], { env, timeoutMs: 15_000 })).stdout.toString('utf8').trim()
    const commitEnv: Record<string, string> = {}
    if (input.identity?.name) commitEnv.GIT_AUTHOR_NAME = input.identity.name
    if (input.identity?.email) commitEnv.GIT_AUTHOR_EMAIL = input.identity.email
    if (input.identity?.name) commitEnv.GIT_COMMITTER_NAME = input.identity.name
    if (input.identity?.email) commitEnv.GIT_COMMITTER_EMAIL = input.identity.email
    const commit = (
      await runGit(cwd, ['commit-tree', tree, '-p', input.expectedHead, '-F', '-'], {
        env: commitEnv,
        input: messageInput(input.message),
        timeoutMs: 20_000,
      })
    ).stdout.toString('utf8').trim()
    // Last check immediately before the only ref write.
    if (!(await input.guard(tree))) return { committed: false, reason: 'changed' }
    const update = await runGit(
      cwd,
      ['update-ref', 'refs/heads/' + input.branch, commit, input.expectedHead],
      { allowFail: true, timeoutMs: 10_000 },
    )
    if (update.code !== 0) return { committed: false, reason: 'head_moved' }
    // Sync only our paths to the new HEAD in the real index. This could fail if
    // the user is holding index.lock; the commit remains valid and is reported.
    const reset = await runGit(cwd, ['reset', '-q', 'HEAD', '--', ...changed], { allowFail: true, timeoutMs: 20_000 })
    if (reset.code !== 0) {
      // A retry after the lock clears is harmless, but not required for the ref update.
      // Surface the lock only if the index actually diverges from HEAD for our paths.
      const still = await runGit(cwd, ['diff', '--cached', '--name-only', '--', ...changed], { allowFail: true })
      if (still.code === 0 && still.stdout.length > 0) {
        throw new GitError(`Commit ${commit.slice(0, 8)} was created, but updating the index failed: ${reset.stderr || 'index busy'}. Run \`git reset -- <files>\` later.`)
      }
    }
    return { committed: true, commit, tree }
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined)
  }
}

async function makeAskPass(dir: string): Promise<string> {
  const file = path.join(dir, 'askpass.sh')
  const body = [
    '#!/bin/sh',
    'case "$1" in',
    '  Username*|USERNAME*) printf "%s\\n" "$AUTO_GIT_USERNAME" ;;',
    '  Password*|PASSWORD*) printf "%s\\n" "$AUTO_GIT_PASSWORD" ;;',
    '  *) exit 1 ;;',
    'esac',
    '',
  ].join('\n')
  await writeFile(file, body, { encoding: 'utf8', mode: 0o700 })
  await chmod(file, 0o700).catch(() => undefined)
  return file.replaceAll('\\', '/')
}

export async function pushBranchToUrl(
  cwd: string,
  input: { url: string; branch: string; expectedCommit: string; token: string; username: string; timeoutMs?: number },
): Promise<{ ok: true } | { ok: false; error: GitError }> {
  if (!normalizeBranch(input.branch)) return { ok: false, error: new GitError('Invalid branch name') }
  const head = await runGit(cwd, ['rev-parse', '--verify', 'HEAD'], { allowFail: true, timeoutMs: 10_000 })
  if (head.code !== 0 || head.stdout.toString('utf8').trim() !== input.expectedCommit) {
    return { ok: false, error: new GitError('Local branch moved before push; push cancelled') }
  }
  const check = await runGit(cwd, ['cat-file', '-e', `${input.expectedCommit}^{commit}`], { allowFail: true, timeoutMs: 10_000 })
  if (check.code !== 0) return { ok: false, error: new GitError('Expected commit is missing') }
  const dir = await mkdtemp(path.join(tmpdir(), 'dsh-auto-git-auth-'))
  try {
    const askpass = await makeAskPass(dir)
    const r = await runGit(
      cwd,
      [
        '-c', 'credential.helper=',
        '-c', `core.askPass=${askpass}`,
        'push',
        '--porcelain',
        '--no-verify',
        input.url,
        `refs/heads/${input.branch}:refs/heads/${input.branch}`,
      ],
      {
        env: {
          GIT_ASKPASS: askpass,
          AUTO_GIT_USERNAME: input.username,
          AUTO_GIT_PASSWORD: input.token,
          GIT_TERMINAL_PROMPT: '0',
        },
        timeoutMs: input.timeoutMs ?? 180_000,
        allowFail: true,
        maxBytes: 4 * 1024 * 1024,
      },
    )
    if (r.code === 0) return { ok: true }
    const lines = r.stderr.split(/\r?\n/).filter((line) => line.trim() && !line.startsWith('To ') && !line.startsWith('Everything '))
    const message = lines.slice(-4).join(' ').slice(0, 700) || `git push failed with exit code ${r.code}`
    return { ok: false, error: new GitError(message) }
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined)
  }
}

export async function readUserIdentity(cwd: string): Promise<{ name: string; email: string } | null> {
  const name = await runGit(cwd, ['config', '--get', 'user.name'], { allowFail: true, timeoutMs: 5_000 })
  const email = await runGit(cwd, ['config', '--get', 'user.email'], { allowFail: true, timeoutMs: 5_000 })
  if (name.code !== 0 || email.code !== 0) return null
  const n = name.stdout.toString('utf8').trim()
  const e = email.stdout.toString('utf8').trim()
  return n && e ? { name: n, email: e } : null
}

export async function parseCommits(cwd: string, range: string, limit = 100): Promise<Array<{ sha: string; subject: string }>> {
  const r = await runGit(cwd, ['log', '--format=%H%x00%s', '-n', String(limit), range], { allowFail: true, timeoutMs: 15_000 })
  if (r.code !== 0) return []
  return r.stdout
    .toString('utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const [sha, subject] = line.split('\0')
      return { sha, subject: subject ?? '' }
    })
}

export async function configGet(cwd: string, key: string): Promise<string | null> {
  const r = await runGit(cwd, ['config', '--get', key], { allowFail: true, timeoutMs: 5_000 })
  return r.code === 0 ? r.stdout.toString('utf8').trim() : null
}

export async function configSet(cwd: string, key: string, value: string): Promise<void> {
  await runGit(cwd, ['config', key, value], { timeoutMs: 10_000 })
}

export interface InitializeRepositoryResult {
  branch: string
  commit: string
  initialFiles: number
}

const INITIAL_FILES_LIMIT = 100
const INITIAL_BYTES_LIMIT = 400 * 1024
const INITIAL_SKIP_DIRS = new Set([
  'node_modules', 'bower_components', '.dsh', '.git', '.cache', '.venv', 'venv', '__pycache__',
  '.next', '.nuxt', '.turbo', '.gradle', 'target',
])

function initialFileAllowed(relative: string): boolean {
  const normalized = relative.replaceAll('\\', '/')
  if (!normalized || normalized.startsWith('/') || normalized.split('/').some((part) => part === '..' || part === '.')) return false
  if (normalized.split('/').some((part) => INITIAL_SKIP_DIRS.has(part))) return false
  return !isSensitivePath(normalized)
}

function containsNul(bytes: Buffer): boolean {
  return bytes.subarray(0, Math.min(bytes.length, 8192)).includes(0)
}

/**
 * Initialize a brand-new repository on `dev` and make one local commit. Safe,
 * lightweight, non-ignored files are included when present, subject to the same
 * conservative limits as automatic commits. If anything fails, the newly
 * created `.git` directory is removed so the workspace is left untouched.
 */
export async function initializeRepository(
  cwd: string,
  options: { branch?: string } = {},
): Promise<InitializeRepositoryResult> {
  const branch = options.branch ?? 'dev'
  if (!normalizeBranch(branch)) throw new GitError('Invalid branch name')
  const root = path.resolve(cwd)
  const existing = await findGitRoot(root).catch(() => null)
  if (existing) throw new GitError(`This workspace is already inside a Git repository at ${existing}`)
  if (existsSync(path.join(root, '.git'))) {
    throw new GitError('This workspace already contains a .git entry; refusing to initialize over it')
  }
  await runGit(root, ['init', '-q'], { timeoutMs: 20_000 })
  let created = true
  try {
    await runGit(root, ['symbolic-ref', 'HEAD', `refs/heads/${branch}`], { timeoutMs: 10_000 })
    if (!(await configGet(root, 'user.name'))) await configSet(root, 'user.name', 'Auto Git')
    if (!(await configGet(root, 'user.email'))) await configSet(root, 'user.email', 'auto-git@localhost')
    const listed = await runGit(root, ['ls-files', '--others', '--exclude-standard', '-z'], { timeoutMs: 30_000 })
    const candidates = listed.stdout.toString('utf8').split('\0').filter(Boolean).sort()
    const selected: string[] = []
    let bytes = 0
    for (const relative of candidates) {
      if (selected.length >= INITIAL_FILES_LIMIT) break
      if (!initialFileAllowed(relative)) continue
      try {
        const info = await lstat(path.join(root, relative))
        if (!info.isFile() || info.size > INITIAL_BYTES_LIMIT * 4) continue
        const content = await readFile(path.join(root, relative))
        if (content.length > INITIAL_BYTES_LIMIT || containsNul(content)) continue
        if (bytes + content.length > INITIAL_BYTES_LIMIT) continue
        selected.push(relative)
        bytes += content.length
      } catch {
        // The file may have disappeared or become unreadable while scanning.
      }
    }
    if (selected.length > 0) await runGit(root, ['add', '-A', '--', ...selected], { timeoutMs: 30_000 })
    const tree = (await runGit(root, ['write-tree'], { timeoutMs: 15_000 })).stdout.toString('utf8').trim()
    const commit = (
      await runGit(root, ['commit-tree', tree, '-F', '-'], {
        input: messageInput('chore: initialize project\n\nInitialized by DSH Auto Git.'),
        timeoutMs: 20_000,
      })
    ).stdout.toString('utf8').trim()
    await runGit(root, ['update-ref', `refs/heads/${branch}`, commit], { timeoutMs: 15_000 })
    const check = await runGit(root, ['rev-parse', '--verify', 'HEAD^{commit}'], { timeoutMs: 10_000 })
    if (check.stdout.toString('utf8').trim() !== commit) throw new GitError('Initial commit could not be verified')
    created = false
    return { branch, commit, initialFiles: selected.length }
  } finally {
    if (created) await rm(path.join(root, '.git'), { recursive: true, force: true }).catch(() => undefined)
  }
}

export function randomId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${randomUUID().slice(0, 8)}`
}
