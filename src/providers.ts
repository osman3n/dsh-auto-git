import type { Account, Platform, RepoInfo } from './types'

export class ProviderError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'ProviderError'
    this.code = code
  }
}

const APP_USER_AGENT = 'dsh-auto-git/0.1.0'
const MAX_RESPONSE = 4 * 1024 * 1024

export function normalizeServer(platform: Platform, serverUrl: string): string {
  let value = (serverUrl || '').trim().replace(/\/+$/, '')
  if (!value) {
    if (platform === 'github') return 'https://github.com'
    throw new ProviderError('server_required', 'A server URL is required for GitLab, Gitea or a generic Git host')
  }
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new ProviderError('invalid_server', 'Server URL is not a valid URL')
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ProviderError('invalid_server', 'Server URL must use http:// or https://')
  }
  if (url.username || url.password) throw new ProviderError('invalid_server', 'Server URL must not contain credentials')
  if (url.protocol === 'http:' && !['localhost', '127.0.0.1', '::1', '[::1]'].includes(url.hostname)) {
    throw new ProviderError('invalid_server', 'Only HTTPS servers are allowed (HTTP is accepted for localhost only)')
  }
  url.hash = ''
  url.search = ''
  return `${url.origin}${url.pathname.replace(/\/+$/, '')}`
}

function webBase(platform: Platform, serverUrl: string): string {
  let server = normalizeServer(platform, serverUrl)
  if (platform === 'github') {
    if (server === 'https://api.github.com') return 'https://github.com'
    if (server.endsWith('/api/v3')) server = server.slice(0, -'/api/v3'.length)
  } else if (platform === 'gitlab' && server.endsWith('/api/v4')) {
    server = server.slice(0, -'/api/v4'.length)
  } else if (platform === 'gitea' && server.endsWith('/api/v1')) {
    server = server.slice(0, -'/api/v1'.length)
  }
  return server
}

function apiBase(platform: Platform, serverUrl: string): string {
  const server = normalizeServer(platform, serverUrl)
  if (platform === 'github') {
    if (server === 'https://github.com' || server === 'https://api.github.com') return 'https://api.github.com'
    return server.endsWith('/api/v3') ? server : `${server}/api/v3`
  }
  if (platform === 'gitlab') return server.endsWith('/api/v4') ? server : `${server}/api/v4`
  if (platform === 'gitea') return server.endsWith('/api/v1') ? server : `${server}/api/v1`
  throw new ProviderError('unsupported', 'Generic Git accounts do not have a repository API')
}

/** Build URLs from our own normalized server, never from API-supplied clone/html hosts. */
export function canonicalRepo(
  platform: Platform,
  serverUrl: string,
  fullName: string,
): { repoUrl: string; webUrl: string } {
  const parts = fullName.split('/')
  if (parts.length < 2 || parts.some((part) => !part || part === '.' || part === '..' || /[\0-\x1f\x7f\\?#]/.test(part))) {
    throw new ProviderError('invalid_response', 'Git provider returned an invalid repository path')
  }
  const base = webBase(platform, serverUrl)
  const encoded = parts.map(encodeURIComponent).join('/')
  return { repoUrl: `${base}/${encoded}.git`, webUrl: `${base}/${encoded}` }
}

function authHeaders(platform: Platform, token: string): Record<string, string> {
  if (platform === 'github') {
    return {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    }
  }
  if (platform === 'gitlab') return { 'PRIVATE-TOKEN': token, Accept: 'application/json' }
  if (platform === 'gitea') return { Authorization: `token ${token}`, Accept: 'application/json' }
  return {}
}

async function requestJson<T>(
  platform: Platform,
  token: string,
  url: string,
  options: { method?: string; body?: unknown; timeoutMs?: number } = {},
): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 30_000)
  try {
    let response: Response
    try {
      response = await fetch(url, {
        method: options.method ?? 'GET',
        headers: {
          'User-Agent': APP_USER_AGENT,
          ...authHeaders(platform, token),
          ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
        redirect: 'error',
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      throw new ProviderError('network', `Could not reach the Git provider: ${message}`)
    }
    const declared = Number(response.headers.get('content-length') ?? '0')
    if (Number.isFinite(declared) && declared > MAX_RESPONSE) {
      throw new ProviderError('too_large', 'Git provider response was too large')
    }
    const text = await response.text()
    if (Buffer.byteLength(text, 'utf8') > MAX_RESPONSE) {
      throw new ProviderError('too_large', 'Git provider response was too large')
    }
    let data: any = null
    if (text) {
      try {
        data = JSON.parse(text)
      } catch {
        if (response.ok) throw new ProviderError('invalid_response', 'Git provider returned invalid JSON')
      }
    }
    if (!response.ok) {
      const detail = extractApiError(data) || response.statusText || `HTTP ${response.status}`
      if (response.status === 401 || response.status === 403) {
        throw new ProviderError('auth', `Git provider rejected the token (HTTP ${response.status}): ${detail}`)
      }
      if (response.status === 404) throw new ProviderError('not_found', `Git provider resource was not found: ${detail}`)
      if ((response.status === 409 || response.status === 422) && /already exists|has already been taken|name already exists/i.test(detail)) {
        throw new ProviderError('repo_exists', `A repository with that name already exists: ${detail}`)
      }
      throw new ProviderError('provider_http', `Git provider request failed (HTTP ${response.status}): ${detail}`)
    }
    return data as T
  } finally {
    clearTimeout(timer)
  }
}

function extractApiError(data: any): string {
  if (!data) return ''
  if (typeof data === 'string') return data.slice(0, 300)
  const raw = data.message ?? data.error ?? data.errors
  if (typeof raw === 'string') return raw.slice(0, 300)
  if (Array.isArray(raw)) {
    return raw
      .map((item) => (typeof item === 'string' ? item : item?.message ?? item?.field ?? JSON.stringify(item)))
      .join('; ')
      .slice(0, 300)
  }
  if (raw && typeof raw === 'object') return JSON.stringify(raw).slice(0, 300)
  return ''
}

function repoIdOf(raw: any): string | number | undefined {
  if (typeof raw?.id === 'string' || typeof raw?.id === 'number') return raw.id
  return undefined
}

function mapGitHubRepo(raw: any, server: string): RepoInfo {
  const fullName = String(raw?.full_name ?? '')
  const urls = canonicalRepo('github', server, fullName)
  return {
    fullName,
    ...urls,
    defaultBranch: typeof raw.default_branch === 'string' ? raw.default_branch : undefined,
    repoId: repoIdOf(raw),
    private: typeof raw.private === 'boolean' ? raw.private : undefined,
  }
}

function mapGitLabRepo(raw: any, server: string): RepoInfo {
  const fullName = String(raw?.path_with_namespace ?? '')
  const urls = canonicalRepo('gitlab', server, fullName)
  return {
    fullName,
    ...urls,
    defaultBranch: typeof raw.default_branch === 'string' ? raw.default_branch : undefined,
    repoId: repoIdOf(raw),
    private: raw.visibility === 'private' ? true : raw.visibility ? false : undefined,
  }
}

function mapGiteaRepo(raw: any, server: string): RepoInfo {
  const fullName = String(raw?.full_name ?? '')
  const urls = canonicalRepo('gitea', server, fullName)
  return {
    fullName,
    ...urls,
    defaultBranch: typeof raw.default_branch === 'string' ? raw.default_branch : undefined,
    repoId: repoIdOf(raw),
    private: typeof raw.private === 'boolean' ? raw.private : undefined,
  }
}

export interface AccountInput {
  platform: Platform
  serverUrl: string
  username: string
  token: string
}

export async function validateAccount(input: AccountInput): Promise<{ login: string; displayName?: string }> {
  if (!input.token.trim()) throw new ProviderError('token_required', 'A token is required')
  const platform = input.platform
  if (platform === 'generic') {
    if (!input.username.trim()) throw new ProviderError('username_required', 'An HTTPS username is required for a generic Git host')
    return { login: input.username.trim() }
  }
  const server = normalizeServer(platform, input.serverUrl)
  const base = apiBase(platform, server)
  if (platform === 'github') {
    const user: any = await requestJson(platform, input.token, `${base}/user`)
    if (!user?.login) throw new ProviderError('invalid_response', 'GitHub did not return a user login')
    return { login: user.login, displayName: user.name ?? undefined }
  }
  if (platform === 'gitlab') {
    const user: any = await requestJson(platform, input.token, `${base}/user`)
    if (!user?.username) throw new ProviderError('invalid_response', 'GitLab did not return a username')
    return { login: user.username, displayName: user.name ?? undefined }
  }
  const user: any = await requestJson(platform, input.token, `${base}/user`)
  if (!user?.login) throw new ProviderError('invalid_response', 'Gitea did not return a username')
  return { login: user.login, displayName: user.full_name ?? undefined }
}

export async function listRepos(account: Account, token: string): Promise<RepoInfo[]> {
  const platform = account.platform
  const server = normalizeServer(platform, account.serverUrl)
  if (platform === 'generic') throw new ProviderError('unsupported', 'Generic Git accounts do not support repository listing')
  const base = apiBase(platform, server)
  const repos: RepoInfo[] = []
  for (let page = 1; page <= 4; page++) {
    let batch: RepoInfo[]
    if (platform === 'github') {
      const raw = await requestJson<any[]>(
        platform,
        token,
        `${base}/user/repos?affiliation=owner,collaborator,organization_member&sort=updated&per_page=100&page=${page}`,
      )
      if (!Array.isArray(raw)) throw new ProviderError('invalid_response', 'GitHub returned an unexpected repository list')
      batch = raw.map((item) => mapGitHubRepo(item, server))
      if (raw.length < 100) return repos.concat(batch).sort((a, b) => a.fullName.localeCompare(b.fullName))
    } else if (platform === 'gitlab') {
      const raw = await requestJson<any[]>(
        platform,
        token,
        `${base}/projects?membership=true&simple=true&order_by=last_activity_at&per_page=100&page=${page}`,
      )
      if (!Array.isArray(raw)) throw new ProviderError('invalid_response', 'GitLab returned an unexpected project list')
      batch = raw.map((item) => mapGitLabRepo(item, server))
      if (raw.length < 100) return repos.concat(batch).sort((a, b) => a.fullName.localeCompare(b.fullName))
    } else {
      const raw = await requestJson<any>(
        platform,
        token,
        `${base}/repos/search?limit=50&page=${page}`,
      )
      const items = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : []
      batch = items.map((item: any) => mapGiteaRepo(item, server))
      if (items.length < 50) return repos.concat(batch).sort((a, b) => a.fullName.localeCompare(b.fullName))
    }
    repos.push(...batch)
  }
  return repos.sort((a, b) => a.fullName.localeCompare(b.fullName))
}

export async function getRepo(account: Account, token: string, fullName: string): Promise<RepoInfo> {
  const server = normalizeServer(account.platform, account.serverUrl)
  const base = apiBase(account.platform, server)
  if (account.platform === 'github') {
    return mapGitHubRepo(
      await requestJson(account.platform, token, `${base}/repos/${fullName.split('/').map(encodeURIComponent).join('/')}`),
      server,
    )
  }
  if (account.platform === 'gitlab') {
    return mapGitLabRepo(
      await requestJson(account.platform, token, `${base}/projects/${encodeURIComponent(fullName)}`),
      server,
    )
  }
  if (account.platform === 'gitea') {
    return mapGiteaRepo(
      await requestJson(account.platform, token, `${base}/repos/${fullName.split('/').map(encodeURIComponent).join('/')}`),
      server,
    )
  }
  throw new ProviderError('unsupported', 'Generic Git accounts do not support repository inspection')
}

export function validateRepoName(name: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(name) && !name.endsWith('.git') && name !== '.' && name !== '..'
}

/**
 * Creates a truly EMPTY repository (private by default). No README, no initial commit and
 * no auto_init are requested. The caller must push the local commit first and
 * then call finalizeCreatedRepo() to set and verify the default branch.
 */
export async function createEmptyPrivateRepo(
  account: Account,
  token: string,
  input: { name: string; description?: string; visibility?: 'private' | 'public' },
): Promise<RepoInfo> {
  if (account.platform === 'generic') {
    throw new ProviderError('create_unsupported', 'Generic Git accounts do not support automatic repository creation')
  }
  if (!validateRepoName(input.name)) {
    throw new ProviderError(
      'invalid_name',
      'Repository name may contain letters, digits, dot, underscore and hyphen only (max 80 characters)',
    )
  }
  if (!account.username) throw new ProviderError('username_required', 'The account has no verified username')
  const visibility = input.visibility ?? 'private'
  if (visibility !== 'private' && visibility !== 'public') {
    throw new ProviderError('invalid_visibility', 'Visibility must be private or public')
  }
  const server = normalizeServer(account.platform, account.serverUrl)
  const base = apiBase(account.platform, server)
  const candidate = `${account.username}/${input.name}`
  // Fail safely when anything with this path already exists. A 404 proves the
  // checked path is free; network/auth errors abort instead of being ignored.
  try {
    const existing = await getRepo(account, token, candidate)
    throw new ProviderError('repo_exists', `A repository already exists at ${existing.fullName}; nothing was created or modified`)
  } catch (error) {
    if (error instanceof ProviderError && error.code === 'repo_exists') throw error
    if (!(error instanceof ProviderError) || error.code !== 'not_found') throw error
  }
  const description = input.description ?? 'Managed by DSH Auto Git'
  if (account.platform === 'github') {
    const created = await requestJson<any>(account.platform, token, `${base}/user/repos`, {
      method: 'POST',
      body: { name: input.name, private: visibility === 'private', auto_init: false, description },
    })
    return mapGitHubRepo(created, server)
  }
  if (account.platform === 'gitlab') {
    const created = await requestJson<any>(account.platform, token, `${base}/projects`, {
      method: 'POST',
      body: {
        name: input.name,
        path: input.name,
        visibility,
        initialize_with_readme: false,
        description,
      },
    })
    return mapGitLabRepo(created, server)
  }
  const created = await requestJson<any>(account.platform, token, `${base}/user/repos`, {
    method: 'POST',
    body: { name: input.name, private: visibility === 'private', auto_init: false, description },
  })
  return mapGiteaRepo(created, server)
}

/**
 * After the local commit has been pushed to `dev`, advertise that branch as the
 * repository default and verify both visibility and default branch by
 * reading the repository back from the provider.
 */
export async function finalizeCreatedRepo(
  account: Account,
  token: string,
  repo: RepoInfo,
  branch = 'dev',
  visibility: 'private' | 'public' = 'private',
): Promise<RepoInfo> {
  if (account.platform === 'generic') {
    throw new ProviderError('create_unsupported', 'Generic Git accounts do not support automatic repository creation')
  }
  const server = normalizeServer(account.platform, account.serverUrl)
  const base = apiBase(account.platform, server)
  if (account.platform === 'github' || account.platform === 'gitea') {
    const path = repo.fullName.split('/').map(encodeURIComponent).join('/')
    await requestJson(account.platform, token, `${base}/repos/${path}`, {
      method: 'PATCH',
      body: { default_branch: branch },
    })
  } else {
    const id = repo.repoId === undefined ? encodeURIComponent(repo.fullName) : encodeURIComponent(String(repo.repoId))
    await requestJson(account.platform, token, `${base}/projects/${id}`, {
      method: 'PUT',
      body: { default_branch: branch },
    })
  }
  const verified = await getRepo(account, token, repo.fullName)
  const expectedPrivate = visibility === 'private'
  if (verified.private !== expectedPrivate || verified.defaultBranch !== branch) {
    throw new ProviderError(
      'create_verify_failed',
      `Repository was created, but visibility=${visibility} and the default branch "${branch}" could not be verified`,
    )
  }
  return verified
}

export function providerLabel(platform: Platform): string {
  return platform === 'github' ? 'GitHub' : platform === 'gitlab' ? 'GitLab' : platform === 'gitea' ? 'Gitea' : 'Generic Git'
}

export function defaultServer(platform: Platform): string {
  if (platform === 'github') return 'https://github.com'
  if (platform === 'gitlab') return 'https://gitlab.com'
  if (platform === 'gitea') return 'https://codeberg.org'
  return ''
}
