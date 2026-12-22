import type { WorkspaceDiffHunk } from './workspace-types'

const SENSITIVE_NAMES = new Set(['.npmrc', '.netrc', '.git-credentials'])

function baseName(filePath: string): string {
  const normalized = filePath.replaceAll('\\', '/')
  return normalized.slice(normalized.lastIndexOf('/') + 1).toLowerCase()
}

function isExampleOrTemplate(name: string): boolean {
  return (
    /\.(example|sample|template|dist)$/.test(name) ||
    /\.(example|sample|template)\./.test(name) ||
    /^(example|sample|template)[._-]/.test(name)
  )
}

/**
 * Fixed, conservative sensitive-path policy. Example/template copies are
 * allowed so repositories can document required configuration safely.
 */
export function isSensitivePath(filePath: string): boolean {
  const name = baseName(filePath)
  if (isExampleOrTemplate(name)) return false
  if (name.startsWith('.env') || SENSITIVE_NAMES.has(name)) return true
  if (/\.(pem|key|p12|pfx)$/.test(name)) return true
  if (/^id_(rsa|ed25519|ecdsa|dsa)(\.|$)/.test(name)) return true
  return false
}

export function diffHunkText(filePath: string, hunks: WorkspaceDiffHunk[], before: boolean, after: boolean): string {
  const header = [
    `diff --git a/${filePath} b/${filePath}`,
    before ? `--- a/${filePath}` : '--- /dev/null',
    after ? `+++ b/${filePath}` : '+++ /dev/null',
  ]
  const body: string[] = []
  for (const hunk of hunks) {
    body.push(`@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`)
    body.push(...hunk.lines)
  }
  return `${header.join('\n')}\n${body.join('\n')}\n`
}

/**
 * Normalize a user-entered generic HTTPS Git URL. Credentials, fragments,
 * query strings and insecure non-local HTTP are rejected.
 */
export function normalizeGenericRepoUrl(raw: string): { repoUrl: string; webUrl: string } {
  let url: URL
  try {
    url = new URL((raw || '').trim())
  } catch {
    throw Object.assign(new Error('Repository URL is not a valid URL'), { code: 'invalid_repo_url' })
  }
  if (url.username || url.password) {
    throw Object.assign(new Error('Repository URL must not contain credentials'), { code: 'invalid_repo_url' })
  }
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '::1'].includes(url.hostname))) {
    throw Object.assign(new Error('Repository URL must use HTTPS (HTTP is allowed for localhost only)'), { code: 'invalid_repo_url' })
  }
  url.hash = ''
  url.search = ''
  const pathname = url.pathname.replace(/\/+$/, '')
  if (!pathname || pathname === '/' || pathname.split('/').some((part) => part === '.' || part === '..')) {
    throw Object.assign(new Error('Repository URL must include a repository path'), { code: 'invalid_repo_url' })
  }
  const webUrl = `${url.origin}${pathname}`
  const repoUrl = webUrl.endsWith('.git') ? webUrl : `${webUrl}.git`
  return { repoUrl, webUrl: webUrl.endsWith('.git') ? webUrl.slice(0, -4) : webUrl }
}
