import { spawn } from 'node:child_process'
import { normalizeServer } from './providers'
import type { Platform } from './types'

const MAX_COMMAND_OUTPUT = 512 * 1024
const DEFAULT_TIMEOUT_MS = 5000
const DEFAULT_ACCOUNT_LIMIT = 10

export interface LocalCommandResult {
  code: number
  stdout: string
}

export type LocalCommandRunner = (args: string[]) => Promise<LocalCommandResult>

export interface DetectedLocalAccount {
  platform: Platform
  serverUrl: string
  username: string
  label: string
  token: string
  active?: boolean
}

export interface DetectLocalAccountsOptions {
  run?: LocalCommandRunner
  timeoutMs?: number
  limit?: number
}

/**
 * Read-only view of a GitHub CLI account. Tokens stay in the service and are
 * only ever written to DSH's credential store, never to plugin state or logs.
 */
export function runGh(args: string[], timeoutMs = DEFAULT_TIMEOUT_MS): Promise<LocalCommandResult> {
  return new Promise((resolve) => {
    let settled = false
    let stdout = ''
    let stderr = ''
    let timer: ReturnType<typeof setTimeout> | undefined
    const finish = (code: number) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      resolve({ code, stdout })
    }
    let child: ReturnType<typeof spawn>
    try {
      child = spawn('gh', args, {
        env: process.env,
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      })
    } catch {
      resolve({ code: -1, stdout: '' })
      return
    }
    timer = setTimeout(() => {
      try {
        child.kill()
      } catch {
        // The process may have exited between the timeout and kill.
      }
      finish(-1)
    }, timeoutMs)
    child.stdout?.on('data', (chunk: any) => {
      if (stdout.length < MAX_COMMAND_OUTPUT) {
        stdout += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk)
        if (stdout.length > MAX_COMMAND_OUTPUT) stdout = stdout.slice(0, MAX_COMMAND_OUTPUT)
      }
    })
    // Drain stderr so a chatty CLI can never block on a full pipe. Its content
    // is deliberately discarded: it is not needed for account discovery.
    child.stderr?.on('data', (chunk: any) => {
      if (stderr.length < 4096) stderr += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk)
    })
    child.on('error', () => finish(-1))
    child.on('close', (code: number | null) => finish(typeof code === 'number' ? code : -1))
  })
}

function hostNameOf(serverUrl: string): string {
  try {
    return new URL(serverUrl).hostname.toLowerCase()
  } catch {
    return ''
  }
}

/**
 * Discover GitHub accounts already connected locally through the GitHub CLI.
 * Returns [] when gh is missing, signed out, or answers with an unexpected
 * shape. It never throws, so opening a dialog can never fail because of a
 * local CLI problem.
 */
export async function detectLocalGitAccounts(options: DetectLocalAccountsOptions = {}): Promise<DetectedLocalAccount[]> {
  const run = options.run || runGh
  let status: LocalCommandResult
  try {
    status = await run(['auth', 'status', '--json', 'hosts', '--no-refresh'])
  } catch {
    return []
  }
  if (!status || status.code !== 0 || typeof status.stdout !== 'string') return []
  let parsed: any
  try {
    parsed = JSON.parse(status.stdout)
  } catch {
    return []
  }
  const hosts = parsed?.hosts
  if (!hosts || typeof hosts !== 'object' || Array.isArray(hosts)) return []

  const entries: Array<{ host: string; serverUrl: string; username: string; active: boolean }> = []
  const seen = new Set<string>()
  for (const [hostKey, list] of Object.entries(hosts) as Array<[string, any]>) {
    if (!Array.isArray(list)) continue
    for (const item of list) {
      if (!item || item.state !== 'success' || typeof item.login !== 'string') continue
      const username = item.login.trim()
      if (!username || username.length > 160) continue
      const rawHost = typeof item.host === 'string' && item.host.trim() ? item.host.trim() : String(hostKey)
      const host = rawHost.replace(/^https?:\/\//i, '').replace(/\/+$/, '')
      if (!host || /[\s/\\@]/.test(host)) continue
      let serverUrl: string
      try {
        serverUrl = normalizeServer('github', `https://${host}`)
      } catch {
        continue
      }
      const key = `${serverUrl.toLowerCase()}\u0000${username.toLowerCase()}`
      if (seen.has(key)) continue
      seen.add(key)
      entries.push({ host, serverUrl, username, active: item.active === true })
    }
  }
  // Active first, otherwise keep the CLI's own order.
  entries.sort((left, right) => Number(right.active) - Number(left.active))

  const limit = Math.max(1, Math.min(50, Number.isInteger(options.limit) ? options.limit! : DEFAULT_ACCOUNT_LIMIT))
  const timeoutMs = Math.max(500, Math.min(30_000, Number.isInteger(options.timeoutMs) ? options.timeoutMs! : DEFAULT_TIMEOUT_MS))
  const tokens = await Promise.all(
    entries.slice(0, limit).map(async (entry) => {
      try {
        const result = await run(['auth', 'token', '--hostname', entry.host, '--user', entry.username])
        if (!result || result.code !== 0 || typeof result.stdout !== 'string') return ''
        const token = result.stdout.trim()
        return token && token.length <= 4096 ? token : ''
      } catch {
        return ''
      }
    }),
  )

  const accounts: DetectedLocalAccount[] = []
  for (let index = 0; index < entries.length && index < limit; index++) {
    const entry = entries[index]
    const token = tokens[index]
    if (!token) continue
    const domain = hostNameOf(entry.serverUrl)
    const label = domain === 'github.com' ? entry.username : `${entry.username} (${domain})`
    accounts.push({
      platform: 'github',
      serverUrl: entry.serverUrl,
      username: entry.username,
      label: label.slice(0, 80),
      token,
      ...(entry.active ? { active: true } : {}),
    })
  }
  return accounts
}
