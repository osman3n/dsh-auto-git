import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'

function emptyState(): PluginState {
  return { version: 1, masterEnabled: false, model: null, accounts: [], projects: [], dismissedRoots: [] }
}

// Imported as a value-only type at runtime; kept here to avoid a cycle.
import type { PluginState, HistoryRecord, Project } from './types'

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : []
}

function rootKey(root: string): string {
  const resolved = path.resolve(root)
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

/**
 * Collapse entries saved for the same folder. A reload during startup could
 * leave two project rows for one root; the first id stays canonical because
 * history refers to it, while targets and settings from the copies are kept.
 */
function mergeProjects(projects: Project[]): Project[] {
  const merged: Project[] = []
  const index = new Map<string, number>()
  for (const project of projects) {
    const key = rootKey(project.root)
    const at = index.get(key)
    if (at === undefined) {
      index.set(key, merged.length)
      merged.push(project)
      continue
    }
    const kept = merged[at]
    kept.enabled = kept.enabled || project.enabled
    kept.autoCommit = kept.autoCommit || project.autoCommit
    kept.autoPush = kept.autoPush || project.autoPush
    kept.activeBranch = kept.activeBranch ?? project.activeBranch
    if (kept.accountIds || project.accountIds) {
      kept.accountIds = [...new Set([...(kept.accountIds ?? []), ...(project.accountIds ?? [])])]
    }
    for (const target of project.targets) {
      if (!kept.targets.some((item) => item.id === target.id)) kept.targets.push(target)
    }
  }
  return merged
}

function sanitizeState(input: any): PluginState {
  const state = emptyState()
  if (!input || typeof input !== 'object') return state
  state.masterEnabled = input.masterEnabled === true
  if (input.model && typeof input.model.provider === 'string' && typeof input.model.model === 'string') {
    state.model = {
      provider: input.model.provider,
      model: input.model.model,
      ...(typeof input.model.reasoningEffort === 'string' && input.model.reasoningEffort
        ? { reasoningEffort: input.model.reasoningEffort }
        : {}),
    }
  }
  state.accounts = asArray<any>(input.accounts)
    .filter((a) => a && typeof a.id === 'string' && typeof a.credentialId === 'string')
    .map((a) => ({
      id: a.id,
      platform: ['github', 'gitlab', 'gitea', 'generic'].includes(a.platform) ? a.platform : 'generic',
      label: typeof a.label === 'string' ? a.label : String(a.platform ?? 'Git'),
      serverUrl: typeof a.serverUrl === 'string' ? a.serverUrl : '',
      username: typeof a.username === 'string' ? a.username : '',
      credentialId: a.credentialId,
      ...(a.origin === 'local' ? { origin: 'local' as const } : {}),
    }))
  state.projects = mergeProjects(asArray<any>(input.projects)
    .filter((p) => p && typeof p.id === 'string' && typeof p.root === 'string')
    .map((p) => ({
      id: p.id,
      root: p.root,
      enabled: p.enabled === true,
      autoCommit: p.autoCommit !== false,
      autoPush: p.autoPush !== false,
      activeBranch: typeof p.activeBranch === 'string' ? p.activeBranch : null,
      ...(Array.isArray(p.accountIds)
        ? {
            accountIds: [...new Set<string>(p.accountIds.filter((id: unknown): id is string => typeof id === 'string' && id.length > 0))].filter(
              (id) => state.accounts.some((account) => account.id === id),
            ),
          }
        : {}),
      targets: asArray<any>(p.targets)
        .filter((t) => t && typeof t.id === 'string' && typeof t.accountId === 'string')
        .map((t) => ({
          id: t.id,
          accountId: t.accountId,
          label: typeof t.label === 'string' ? t.label : '',
          fullName: typeof t.fullName === 'string' ? t.fullName : undefined,
          repoUrl: typeof t.repoUrl === 'string' ? t.repoUrl : '',
          webUrl: typeof t.webUrl === 'string' ? t.webUrl : undefined,
          autoPush: t.autoPush === true,
          create: t.create && typeof t.create === 'object' && t.create.enabled === true
            ? {
                enabled: true,
                name: String(t.create.name ?? ''),
                status: ['pending', 'created', 'ready'].includes(t.create.status) ? t.create.status : 'pending',
                visibility: t.create.visibility === 'public' ? 'public' : 'private',
                fullName: t.create.fullName,
                repoUrl: t.create.repoUrl,
                webUrl: t.create.webUrl,
                repoId: t.create.repoId,
                pushedCommit: t.create.pushedCommit,
                ...(t.create.error ? { error: t.create.error } : {}),
              }
            : undefined,
          ...(t.lastPushedCommit ? { lastPushedCommit: t.lastPushedCommit } : {}),
          ...(t.lastError ? { lastError: t.lastError } : {}),
        })),
    })))
  const seenRoots = new Set<string>()
  state.dismissedRoots = asArray<any>(input.dismissedRoots)
    .filter((root): root is string => typeof root === 'string' && Boolean(root))
    .filter((root) => {
      const key = rootKey(root)
      if (seenRoots.has(key)) return false
      seenRoots.add(key)
      return true
    })
  return state
}

async function atomicWrite(file: string, text: string): Promise<void> {
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`
  await writeFile(temp, text, { encoding: 'utf8', mode: 0o600 })
  let lastError: unknown
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      await rename(temp, file)
      return
    } catch (error) {
      lastError = error
      await new Promise((resolve) => setTimeout(resolve, 25 * (attempt + 1)))
    }
  }
  // Leave the temp file rather than claiming a successful save.
  throw lastError
}

export class Store {
  readonly dir: string
  readonly stateFile: string
  readonly historyFile: string
  state: PluginState = emptyState()
  history: HistoryRecord[] = []
  recoveredCorrupt: string[] = []
  private stateQueue: Promise<void> = Promise.resolve()
  private historyQueue: Promise<void> = Promise.resolve()
  private stateRevision = 0
  private historyRevision = 0
  private savedStateRevision = 0
  private savedHistoryRevision = 0

  constructor(dir: string) {
    this.dir = dir
    this.stateFile = path.join(dir, 'state.json')
    this.historyFile = path.join(dir, 'history.json')
  }

  async load(): Promise<void> {
    await mkdir(this.dir, { recursive: true })
    let savedProjects = -1
    this.state = await this.readJson(this.stateFile, (raw) => {
      if (raw && Array.isArray(raw.projects)) savedProjects = raw.projects.length
      return sanitizeState(raw)
    })
    this.history = await this.readJson(this.historyFile, (raw) =>
      Array.isArray(raw)
        ? (raw as HistoryRecord[]).filter((r) => r && typeof r.id === 'string').slice(0, 500)
        : [],
    )
    if (savedProjects > this.state.projects.length) {
      // Persist the merge so the duplicate rows cannot come back on next load.
      this.markDirty()
      await this.save()
    }
  }

  private async readJson<T>(file: string, map: (raw: any) => T): Promise<T> {
    if (!existsSync(file)) return map(file === this.stateFile ? emptyState() : [])
    try {
      const text = await readFile(file, 'utf8')
      return map(JSON.parse(text))
    } catch {
      const backup = `${file}.corrupt-${Date.now()}`
      try {
        await rename(file, backup)
        this.recoveredCorrupt.push(backup)
      } catch {
        // Leave the original in place if it cannot be renamed.
      }
      return map(file === this.stateFile ? emptyState() : [])
    }
  }

  mutate(mutator: (state: PluginState) => void): void {
    mutator(this.state)
    this.stateRevision++
  }

  markDirty(): void {
    this.stateRevision++
  }

  async save(): Promise<void> {
    const target = this.stateRevision
    if (target === this.savedStateRevision) return
    const snapshot = JSON.stringify(this.state, null, 2)
    this.stateQueue = this.stateQueue.catch(() => undefined).then(async () => {
      if (target <= this.savedStateRevision) return
      await atomicWrite(this.stateFile, snapshot)
      this.savedStateRevision = target
    })
    await this.stateQueue
  }

  async appendHistory(record: HistoryRecord): Promise<void> {
    this.history.unshift(record)
    if (this.history.length > 500) this.history.length = 500
    this.historyRevision++
    const snapshot = JSON.stringify(this.history, null, 2)
    this.historyQueue = this.historyQueue.catch(() => undefined).then(async () => {
      await atomicWrite(this.historyFile, snapshot)
      this.savedHistoryRevision = this.historyRevision
    })
    await this.historyQueue
  }
}
