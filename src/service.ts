import path from 'node:path'
import { realpath } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { Store } from './store'
import {
  commitPathsWithGuard,
  findGitRoot,
  gitOperationInProgress,
  headInfo,
  initializeRepository,
  listLocalBranches,
  normalizeBranch,
  pushBranchToUrl,
  randomId,
  readUserIdentity,
  runGit,
  treeForPaths,
  workspaceSnapshot,
  type WorkspaceSnapshot,
} from './git'
import {
  ProviderError,
  createEmptyPrivateRepo,
  defaultServer,
  finalizeCreatedRepo,
  getRepo,
  listRepos,
  normalizeServer,
  providerLabel,
  validateAccount,
  validateRepoName,
  type AccountInput,
} from './providers'
import { judgeChange, isModelAvailable, type JudgeFile } from './judge'
import { detectLocalGitAccounts, type DetectedLocalAccount } from './local-accounts'
import { diffHunkText, isSensitivePath, normalizeGenericRepoUrl } from './policy'
import type {
  Account,
  ErrorInfo,
  HistoryRecord,
  ModelRef,
  Platform,
  PluginState,
  Project,
  PushResult,
  SkipCode,
  Target,
} from './types'
import { errorInfo, normalizeError } from './types'
import type { WorkspaceChangesSummary, WorkspaceFileDiff } from './workspace-types'
import type {
  AccountView,
  AutoGitState,
  EffectiveStatus,
  ModelChoice,
  PushNowResult,
  SetupRepositoryResult,
  SelectedView,
} from './api'

const MAX_JUDGE_FILES = 100
const MAX_JUDGE_BYTES = 400 * 1024
const HISTORY_PAGE = 20
const MAX_TARGETS_PER_ADD = 50

type BusyPhase = 'judging' | 'committing' | 'pushing'
type PushMode = 'auto' | 'manual'

interface Attempt {
  key: string
  sessionId: string
  turn: number
  repoId: string
  branch: string
  startHead: string
  baseline: WorkspaceSnapshot
  startedAt: string
  model: ModelRef
}

interface CachedSummary {
  seq: number
  turn: number
}

interface CandidateFile extends JudgeFile {
  relative: string
  index: number
}

function fail(code: string, message: string): Error & { code: string } {
  return Object.assign(new Error(message), { code })
}

function samePath(a: string, b: string): boolean {
  const left = path.resolve(a)
  const right = path.resolve(b)
  return process.platform === 'win32' ? left.toLowerCase() === right.toLowerCase() : left === right
}

function requiredText(value: unknown, field: string, max = 240): string {
  if (typeof value !== 'string') throw fail('invalid_input', `${field} is required`)
  const text = value.trim()
  if (!text) throw fail('invalid_input', `${field} is required`)
  if (text.length > max) throw fail('invalid_input', `${field} is too long`)
  return text
}

function optionalText(value: unknown, max = 240): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function normalizeRelativePath(value: string): string {
  return value.replaceAll('\\', '/').replace(/^\.\//, '')
}

function isPlatform(value: unknown): value is Platform {
  return value === 'github' || value === 'gitlab' || value === 'gitea' || value === 'generic'
}

function pushErrorCode(message: string): string {
  if (/non-fast-forward|fetch first|\[rejected\]|stale info|updates were rejected/i.test(message)) return 'non_fast_forward'
  if (/authentication|401|403|permission denied|invalid username|bad credentials|write access/i.test(message)) return 'auth'
  if (/could not resolve|failed to connect|timed out|network|unable to access|connection/i.test(message)) return 'network'
  return 'git_failed'
}

function defaultDataDir(): string {
  const profileDir = process.env.DSH_PROFILE_DIR
  if (profileDir) return path.join(profileDir, 'auto-git-data')
  const home = process.env.DSH_HOME || path.join(process.env.USERPROFILE || process.env.HOME || '.', '.dsh')
  return path.join(home, 'profiles', process.env.DSH_PROFILE || 'desktop', 'auto-git-data')
}

export class AutoGitService {
  readonly store: Store
  readonly dataDir: string
  readonly typertRemote: Readonly<{ service: AutoGitService; serviceKey: 'autoGit'; namespace: 'autoGit' }>
  private readonly ctx: any
  private readonly attempts = new Map<string, Attempt>()
  private readonly begins = new Map<string, Promise<void>>()
  private readonly summaries = new Map<string, CachedSummary>()
  private readonly busy = new Map<string, BusyPhase>()
  private readonly chains = new Map<string, Promise<void>>()
  private readonly localAccounts: { detect: () => Promise<DetectedLocalAccount[]> }
  private localSync: Promise<void> | null = null
  private started = false
  private disposed = false

  constructor(ctx: any, options: { dataDir?: string; localAccounts?: { detect: () => Promise<DetectedLocalAccount[]> } } = {}) {
    this.ctx = ctx
    this.dataDir = options.dataDir || defaultDataDir()
    this.store = new Store(this.dataDir)
    this.localAccounts = options.localAccounts || { detect: () => detectLocalGitAccounts() }
    this.typertRemote = Object.freeze({ service: this, serviceKey: 'autoGit', namespace: 'autoGit' })
  }

  async start(): Promise<void> {
    if (this.started) return
    this.started = true
    await this.store.load()
    this.ctx.on('session/event', (session: any, event: any) => {
      try {
        this.onSessionEvent(session, event)
      } catch (error) {
        this.logWarning(`Auto Git session observer failed: ${normalizeError(error).message}`)
      }
    })
  }

  dispose(): void {
    this.disposed = true
    this.attempts.clear()
    this.begins.clear()
    this.summaries.clear()
  }

  private serviceOf(name: string): any {
    if (this.ctx && typeof this.ctx.get === 'function') {
      const value = this.ctx.get(name)
      if (value !== undefined) return value
    }
    return this.ctx ? this.ctx[name] : undefined
  }

  private logWarning(message: string): void {
    try {
      const logger = this.serviceOf('logger')
      if (logger && typeof logger.warn === 'function') logger.warn(message)
      else console.warn(message)
    } catch {
      // Logging is best-effort.
    }
  }

  private findProject(projectId: string): Project {
    const project = this.store.state.projects.find((item) => item.id === projectId)
    if (!project) throw fail('project_not_found', 'The Auto Git project no longer exists')
    return project
  }

  private findAccount(accountId: string): Account {
    const account = this.store.state.accounts.find((item) => item.id === accountId)
    if (!account) throw fail('account_not_found', 'The Git account no longer exists')
    return account
  }

  /** Accounts this project may use; an unset selection means every account. */
  private selectedAccountIds(project: Project): string[] {
    const accounts = this.store.state.accounts
    if (!project.accountIds) return accounts.map((account) => account.id)
    return accounts.filter((account) => project.accountIds!.includes(account.id)).map((account) => account.id)
  }

  private isAccountSelected(project: Project, accountId: string): boolean {
    return !project.accountIds || project.accountIds.includes(accountId)
  }

  private async ensureProject(root: string): Promise<{ project: Project | null; created: boolean }> {
    const existing = this.store.state.projects.find((item) => samePath(item.root, root))
    if (existing) return { project: existing, created: false }
    if (this.store.state.dismissedRoots.some((item) => samePath(item, root))) return { project: null, created: false }
    const project: Project = {
      id: randomId('p'),
      root: path.resolve(root),
      enabled: false,
      autoCommit: false,
      autoPush: false,
      activeBranch: null,
      targets: [],
    }
    this.store.mutate((state) => state.projects.push(project))
    return { project, created: true }
  }

  private credentialKey(accountId: string): string {
    return `dsh-auto-git/account-${accountId}`
  }

  private credentials(): any {
    const credentials = this.serviceOf('credentials')
    if (!credentials) throw fail('credentials_unavailable', 'DSH credentials are not available')
    return credentials
  }

  private async storeToken(key: string, token: string): Promise<void> {
    const credentials = this.credentials()
    const record = { kind: 'api-key', key: token }
    if (typeof credentials.modifyRecord === 'function') {
      const written = await credentials.modifyRecord(key, async () => record)
      if (!written) throw fail('credential_write_failed', 'DSH did not save the credential')
    } else if (typeof credentials.writeRecord === 'function') {
      await credentials.writeRecord(key, record)
    } else {
      throw fail('credential_write_failed', 'This DSH credentials provider is read-only')
    }
  }

  private async readToken(account: Account): Promise<string> {
    const credentials = this.credentials()
    let record: any
    try {
      record = await credentials.readRecord(account.credentialId)
    } catch (error) {
      throw fail('credential_read_failed', `Could not read the saved credential: ${normalizeError(error).message}`)
    }
    if (!record || record.kind !== 'api-key' || typeof record.key !== 'string' || !record.key) {
      throw fail('token_missing', 'The saved token is missing. Replace it in the account settings.')
    }
    return record.key
  }

  private accountView(account: Account): AccountView {
    return {
      id: account.id,
      platform: account.platform,
      label: account.label,
      serverUrl: account.serverUrl,
      username: account.username,
      ...(account.origin === 'local' ? { origin: 'local' as const } : {}),
    }
  }

  private historyHasFailure(repoId: string): boolean {
    for (const record of this.store.history) {
      if (record.repoId !== repoId || record.status === 'manual_push' || record.status === 'skipped') continue
      if (record.status === 'error' || record.status === 'commit_failed') return true
      return Boolean(record.pushes && record.pushes.some((push) => push.status === 'failed'))
    }
    return false
  }

  private notGitSelection(sessionId: string | undefined, root: string): SelectedView {
    return {
      ...(sessionId ? { sessionId } : {}),
      root,
      inGit: false,
      currentBranch: null,
      head: null,
      detached: false,
      operation: null,
      status: 'not_git',
      reasons: ['not_git'],
      warnings: [],
      modelConfigured: Boolean(this.store.state.model),
      modelAvailable: false,
      canEnable: false,
      enableBlock: 'not_git',
      canBind: false,
      bindBlock: 'not_git',
      manualReady: false,
      manualBlock: 'not_git',
    }
  }

  private forgottenSelection(sessionId: string | undefined, root: string): SelectedView {
    return {
      ...(sessionId ? { sessionId } : {}),
      root,
      inGit: true,
      forgotten: true,
      currentBranch: null,
      head: null,
      detached: false,
      operation: null,
      status: 'off',
      reasons: [],
      warnings: [],
      modelConfigured: Boolean(this.store.state.model),
      modelAvailable: false,
      canEnable: false,
      canBind: false,
      manualReady: false,
    }
  }

  private async resolveLiveSession(explicitSessionId?: string): Promise<{ id?: string; cwd?: string }> {
    const sessions = this.serviceOf('sessions')
    if (!sessions) return {}
    if (explicitSessionId) {
      const session = typeof sessions.get === 'function' ? sessions.get(explicitSessionId) : undefined
      return { id: explicitSessionId, cwd: session?.header?.cwd }
    }
    if (typeof sessions.list === 'function') {
      try {
        const live: any[] = sessions.list()
        if (Array.isArray(live)) {
          for (let index = live.length - 1; index >= 0; index--) {
            const cwd = live[index]?.header?.cwd
            if (typeof cwd === 'string' && cwd) return { id: live[index]?.header?.id, cwd }
          }
        }
      } catch {
        // No live session is available yet.
      }
    }
    return {}
  }

  private async inspectSelection(payload: any): Promise<SelectedView | null> {
    const requestedProject = payload && typeof payload.projectId === 'string' && payload.projectId ? payload.projectId : undefined
    const requestedSession = payload && typeof payload.sessionId === 'string' && payload.sessionId ? payload.sessionId : undefined
    let project: Project | undefined
    let sessionId: string | undefined = requestedSession
    let root = ''
    if (requestedProject) {
      project = this.findProject(requestedProject)
      root = project.root
    } else {
      const session = await this.resolveLiveSession(requestedSession)
      sessionId = requestedSession || session.id
      if (!session.cwd) return null
      root = session.cwd
      const gitRoot = await findGitRoot(session.cwd).catch(() => null)
      if (gitRoot) {
        if (this.store.state.dismissedRoots.some((item) => samePath(item, gitRoot))) {
          return this.forgottenSelection(sessionId, gitRoot)
        }
        const ensured = await this.ensureProject(gitRoot)
        if (!ensured.project) return this.forgottenSelection(sessionId, gitRoot)
        project = ensured.project
        root = project.root
        if (ensured.created) await this.store.save()
      }
    }
    if (!project) return this.notGitSelection(sessionId, root)
    return this.inspectProject(project, sessionId)
  }

  private async inspectProject(project: Project, sessionId?: string): Promise<SelectedView> {
    const state = this.store.state
    const [info, operation, identity] = await Promise.all([
      headInfo(project.root).catch(() => ({ head: '', branch: null })),
      gitOperationInProgress(project.root).catch(() => 'unknown'),
      readUserIdentity(project.root).catch(() => null),
    ])
    const modelConfigured = Boolean(state.model)
    const modelAvailable = modelConfigured && state.model ? await isModelAvailable(this.ctx, state.model) : false
    const reasons: string[] = []
    const warnings: string[] = []
    if (!state.masterEnabled) reasons.push('master_off')
    if (!project.enabled) reasons.push('project_off')

    const active = Boolean(state.masterEnabled && project.enabled)
    if (active) {
      if (!info.head || !info.branch) {
        if (!info.branch) reasons.push('detached')
        if (!info.head) reasons.push('no_head')
      }
      if (!project.activeBranch) reasons.push('no_active_branch')
      else if (info.branch && info.branch !== project.activeBranch) reasons.push('branch_mismatch')
      if (operation) reasons.push('git_operation')
      if (!project.autoCommit) reasons.push('auto_commit_off')
      else {
        if (!modelConfigured) reasons.push('model_missing')
        else if (!modelAvailable) reasons.push('model_unavailable')
        if (!identity) reasons.push('missing_identity')
      }
      if (!project.autoPush) warnings.push('auto_push_off')
      else if (this.selectedAccountIds(project).length === 0) warnings.push('no_accounts_selected')
      else if (!project.targets.some((target) => target.autoPush && this.isAccountSelected(project, target.accountId))) warnings.push('no_auto_targets')
      if (project.targets.length === 0) warnings.push('no_targets')
    }

    const blocking = reasons.filter((reason) => reason !== 'auto_commit_off')
    let status: EffectiveStatus
    if (!state.masterEnabled || !project.enabled) status = 'off'
    else if (blocking.length > 0) status = 'paused'
    else if (!project.autoCommit) status = 'paused'
    else {
      const phase = this.busy.get(project.id)
      if (phase === 'judging' || phase === 'committing' || phase === 'pushing') status = phase
      else if (this.historyHasFailure(project.id)) status = 'action_required'
      else status = 'observing'
    }

    let localBlock: string | undefined
    if (!info.branch) localBlock = 'detached'
    else if (!info.head) localBlock = 'no_head'
    else if (operation) localBlock = 'git_operation'
    const canEnable = !project.enabled && !localBlock
    const canBind = Boolean(localBlock === undefined && project.activeBranch !== info.branch)
    let manualBlock: string | undefined
    if (!project.activeBranch) manualBlock = 'no_active_branch'
    else if (!info.head) manualBlock = 'no_head'
    else if (!info.branch) manualBlock = 'detached'
    else if (info.branch !== project.activeBranch) manualBlock = 'branch_mismatch'
    else if (operation) manualBlock = 'git_operation'
    else if (this.busy.has(project.id)) manualBlock = 'busy'

    return {
      ...(sessionId ? { sessionId } : {}),
      projectId: project.id,
      root: project.root,
      inGit: true,
      currentBranch: info.branch,
      head: info.head || null,
      detached: !info.branch,
      operation,
      status,
      reasons,
      warnings,
      ...(this.busy.has(project.id) ? { busyPhase: this.busy.get(project.id) } : {}),
      modelConfigured,
      modelAvailable,
      canEnable,
      ...(localBlock ? { enableBlock: localBlock } : {}),
      canBind,
      ...(localBlock ? { bindBlock: localBlock } : {}),
      manualReady: manualBlock === undefined,
      ...(manualBlock ? { manualBlock } : {}),
    }
  }

  async listModels(): Promise<ModelChoice[]> {
    const llm = this.serviceOf('llm')
    if (!llm) throw fail('llm_unavailable', 'The DSH LLM service is not available')
    try {
      const providers = await llm.listProviders()
      const choices: ModelChoice[] = []
      if (!Array.isArray(providers)) return []
      for (const provider of providers) {
        if (!provider || typeof provider.id !== 'string') continue
        const models = await llm.listModels(provider.id)
        if (!Array.isArray(models)) continue
        for (const model of models) {
          const id = typeof model?.id === 'string' ? model.id : typeof model?.model === 'string' ? model.model : ''
          if (!id) continue
          let reasoningEfforts: ModelChoice['reasoningEfforts'] = []
          let defaultReasoningEffort: string | undefined
          if (typeof llm.resolveModelInfo === 'function') {
            try {
              const resolved = await llm.resolveModelInfo(provider.id, id)
              const reasoning = resolved?.reasoning
              if (reasoning && Array.isArray(reasoning.efforts)) {
                reasoningEfforts = reasoning.efforts
                  .filter((effort: any) => typeof effort?.id === 'string' && effort.id)
                  .map((effort: any) => ({
                    id: effort.id,
                    name: typeof effort.name === 'string' && effort.name ? effort.name : effort.id,
                    ...(typeof effort.description === 'string' && effort.description ? { description: effort.description } : {}),
                  }))
              }
              if (typeof reasoning?.defaultEffort === 'string' && reasoningEfforts.some((effort) => effort.id === reasoning.defaultEffort)) {
                defaultReasoningEffort = reasoning.defaultEffort
              }
            } catch {
              // Some providers cannot describe reasoning metadata; the model still works without it.
            }
          }
          choices.push({
            provider: provider.id,
            providerName: provider.name || provider.id,
            model: id,
            name: model.name || id,
            reasoningEfforts,
            ...(defaultReasoningEffort ? { defaultReasoningEffort } : {}),
          })
        }
      }
      return choices
    } catch (error) {
      throw fail('model_list_failed', normalizeError(error).message)
    }
  }

  async getState(payload: any = {}): Promise<AutoGitState> {
    const selected = await this.inspectSelection(payload)
    let models: ModelChoice[] = []
    try {
      models = await this.listModels()
    } catch {
      models = []
    }
    const state = this.store.state
    let modelAvailable = false
    if (state.model) modelAvailable = await isModelAvailable(this.ctx, state.model)
    const historyScope = selected
      ? selected.projectId
        ? this.store.history.filter((record) => record.repoId === selected.projectId)
        : []
      : this.store.history
    return {
      masterEnabled: state.masterEnabled,
      model: state.model ? { ...state.model } : null,
      modelConfigured: Boolean(state.model),
      modelAvailable,
      models,
      accounts: state.accounts.map((account) => this.accountView(account)),
      projects: (JSON.parse(JSON.stringify(state.projects)) as Project[]).map((project) => ({
        ...project,
        accountIds: this.selectedAccountIds(project),
      })),
      selected,
      history: JSON.parse(JSON.stringify(historyScope.slice(0, 100))) as HistoryRecord[],
      historyTotal: historyScope.length,
    }
  }

  async history(payload: any = {}): Promise<{ items: HistoryRecord[]; total: number }> {
    const projectId = typeof payload?.projectId === 'string' && payload.projectId ? payload.projectId : undefined
    const limit = Math.max(1, Math.min(100, Number.isInteger(payload?.limit) ? payload.limit : HISTORY_PAGE))
    const offset = Math.max(0, Number.isInteger(payload?.offset) ? payload.offset : 0)
    const all = projectId ? this.store.history.filter((record) => record.repoId === projectId) : this.store.history
    return {
      items: JSON.parse(JSON.stringify(all.slice(offset, offset + limit))) as HistoryRecord[],
      total: all.length,
    }
  }

  async setMaster(payload: any): Promise<AutoGitState> {
    const enabled = payload?.enabled
    if (typeof enabled !== 'boolean') throw fail('invalid_input', 'enabled must be a boolean')
    this.store.mutate((state) => {
      state.masterEnabled = enabled
    })
    await this.store.save()
    return this.getState({ projectId: payload?.projectId, sessionId: payload?.sessionId })
  }

  async setModel(payload: any): Promise<AutoGitState> {
    const provider = requiredText(payload?.provider, 'provider', 120)
    const model = requiredText(payload?.model, 'model', 200)
    const rawEffort = payload?.reasoningEffort
    if (rawEffort !== undefined && rawEffort !== null && typeof rawEffort !== 'string') {
      throw fail('invalid_input', 'reasoningEffort must be a string')
    }
    const reasoningEffort = typeof rawEffort === 'string' ? rawEffort.trim() : ''
    const choices = await this.listModels()
    const choice = choices.find((item) => item.provider === provider && item.model === model)
    if (!choice) {
      throw fail('model_not_found', 'That model is not configured in DSH right now')
    }
    if (reasoningEffort && !choice.reasoningEfforts.some((effort) => effort.id === reasoningEffort)) {
      throw fail('reasoning_effort_not_supported', 'That reasoning effort is not supported by the selected model')
    }
    this.store.mutate((state) => {
      state.model = { provider, model, ...(reasoningEffort ? { reasoningEffort } : {}) }
    })
    await this.store.save()
    return this.getState({ projectId: payload?.projectId, sessionId: payload?.sessionId })
  }

  private validateAccountFields(payload: any): {
    platform: Platform
    label: string
    serverUrl: string
    username: string
    token: string
  } {
    if (!isPlatform(payload?.platform)) throw fail('invalid_platform', 'Choose GitHub, GitLab, Gitea or Generic Git')
    const platform = payload.platform as Platform
    const token = typeof payload.token === 'string' ? payload.token.trim() : ''
    if (!token) throw fail('token_required', 'A token is required')
    if (token.length > 4096) throw fail('invalid_token', 'The token is too long')
    const username = optionalText(payload.username, 160)
    if (platform === 'generic' && !username) throw fail('username_required', 'An HTTPS username is required for a generic Git host')
    let serverUrl = ''
    if (platform !== 'generic') {
      let raw = typeof payload.serverUrl === 'string' ? payload.serverUrl.trim() : ''
      if (!raw) raw = defaultServer(platform)
      serverUrl = normalizeServer(platform, raw)
    }
    const label = optionalText(payload.label, 80) || providerLabel(platform)
    return { platform, label, serverUrl, username, token }
  }

  async addAccount(payload: any): Promise<AutoGitState> {
    let input: ReturnType<AutoGitService['validateAccountFields']>
    try {
      input = this.validateAccountFields(payload)
    } catch (error) {
      throw fail((error as any).code || 'invalid_input', normalizeError(error, [payload?.token]).message)
    }
    let identity: { login: string; displayName?: string }
    try {
      const accountInput: AccountInput = {
        platform: input.platform,
        serverUrl: input.serverUrl,
        username: input.username,
        token: input.token,
      }
      identity = await validateAccount(accountInput)
    } catch (error) {
      throw fail(error instanceof ProviderError ? error.code : 'account_validation_failed', normalizeError(error, [input.token]).message)
    }
    const id = randomUUID()
    const credentialId = this.credentialKey(id)
    const account: Account = {
      id,
      platform: input.platform,
      label: input.label,
      serverUrl: input.serverUrl,
      username: identity.login,
      credentialId,
    }
    try {
      await this.storeToken(credentialId, input.token)
    } catch (error) {
      throw fail((error as any).code || 'credential_write_failed', normalizeError(error, [input.token]).message)
    }
    try {
      this.store.mutate((state) => state.accounts.push(account))
      await this.store.save()
    } catch (error) {
      try {
        await this.credentials().deleteRecord(credentialId)
      } catch {
        // The failed save is the actionable error.
      }
      throw error
    }
    return this.getState({ projectId: payload?.projectId, sessionId: payload?.sessionId })
  }

  /**
   * Import accounts already connected in local Git tooling. Known accounts
   * are matched by platform/host/username, so re-opening a dialog never
   * creates duplicates. Tokens only go to DSH's credential store.
   */
  async refreshLocalAccounts(payload: any = {}): Promise<AutoGitState> {
    try {
      await this.syncLocalAccounts()
    } catch {
      // A missing/broken local CLI must never break account listing.
      this.logWarning('Auto Git could not read local Git accounts')
    }
    return this.getState({ projectId: payload?.projectId, sessionId: payload?.sessionId })
  }

  private syncLocalAccounts(): Promise<void> {
    if (!this.localSync) {
      this.localSync = this.doSyncLocalAccounts().finally(() => {
        this.localSync = null
      })
    }
    return this.localSync
  }

  private async doSyncLocalAccounts(): Promise<void> {
    const detected = await this.localAccounts.detect()
    if (!Array.isArray(detected) || detected.length === 0) return
    const seen = new Set<string>()
    let changed = false
    let credentialFailureLogged = false
    for (const item of detected.slice(0, 50)) {
      if (!item || (item.platform !== 'github' && item.platform !== 'gitlab' && item.platform !== 'gitea')) continue
      const username = typeof item.username === 'string' ? item.username.trim() : ''
      const token = typeof item.token === 'string' ? item.token.trim() : ''
      if (!username || username.length > 160 || !token || token.length > 4096) continue
      let serverUrl: string
      try {
        serverUrl = normalizeServer(item.platform, item.serverUrl || defaultServer(item.platform))
      } catch {
        continue
      }
      const key = `${item.platform}\u0000${serverUrl}\u0000${username.toLowerCase()}`
      if (seen.has(key)) continue
      seen.add(key)
      const existing = this.store.state.accounts.find((account) => {
        if (account.platform !== item.platform || account.username.toLowerCase() !== username.toLowerCase()) return false
        try {
          return normalizeServer(account.platform, account.serverUrl || defaultServer(account.platform)) === serverUrl
        } catch {
          return false
        }
      })
      if (existing) {
        if (existing.origin !== 'local') continue
        let tokenChanged = true
        try {
          tokenChanged = (await this.readToken(existing)) !== token
        } catch {
          // A missing or unreadable record can be repaired from the local CLI.
        }
        if (tokenChanged) {
          try {
            await this.storeToken(existing.credentialId, token)
          } catch {
            if (!credentialFailureLogged) this.logWarning('Auto Git could not save a local Git account credential')
            credentialFailureLogged = true
          }
        }
        continue
      }
      const label = optionalText(item.label, 80) || username
      const id = randomUUID()
      const credentialId = this.credentialKey(id)
      try {
        await this.storeToken(credentialId, token)
      } catch {
        if (!credentialFailureLogged) this.logWarning('Auto Git could not save a local Git account credential')
        credentialFailureLogged = true
        continue
      }
      const account: Account = {
        id,
        platform: item.platform,
        label,
        serverUrl,
        username,
        credentialId,
        origin: 'local',
      }
      this.store.mutate((state) => state.accounts.push(account))
      changed = true
    }
    if (changed) await this.store.save()
  }

  async updateAccountToken(payload: any): Promise<AutoGitState> {
    const account = this.findAccount(requiredText(payload?.accountId, 'accountId'))
    const token = typeof payload?.token === 'string' ? payload.token.trim() : ''
    if (!token) throw fail('token_required', 'A token is required')
    if (token.length > 4096) throw fail('invalid_token', 'The token is too long')
    let identity: { login: string; displayName?: string }
    try {
      identity = await validateAccount({
        platform: account.platform,
        serverUrl: account.serverUrl,
        username: account.username,
        token,
      })
    } catch (error) {
      throw fail(error instanceof ProviderError ? error.code : 'account_validation_failed', normalizeError(error, [token]).message)
    }
    if (identity.login !== account.username) {
      throw fail('account_mismatch', `That token belongs to ${identity.login}, not ${account.username}; add a separate account instead`)
    }
    await this.storeToken(account.credentialId, token)
    return this.getState({ projectId: payload?.projectId, sessionId: payload?.sessionId })
  }

  async deleteAccount(payload: any): Promise<AutoGitState> {
    const account = this.findAccount(requiredText(payload?.accountId, 'accountId'))
    for (const project of this.store.state.projects) {
      if (this.busy.has(project.id) && project.targets.some((target) => target.accountId === account.id)) {
        throw fail('busy', 'This account is being used by a running Auto Git task; wait for it to finish')
      }
    }
    try {
      await this.credentials().deleteRecord(account.credentialId)
    } catch (error) {
      throw fail('credential_delete_failed', `Could not remove the saved credential: ${normalizeError(error).message}`)
    }
    this.store.mutate((state) => {
      state.accounts = state.accounts.filter((item) => item.id !== account.id)
      for (const project of state.projects) {
        project.targets = project.targets.filter((target) => target.accountId !== account.id)
        if (project.accountIds) project.accountIds = project.accountIds.filter((id) => id !== account.id)
      }
    })
    await this.store.save()
    return this.getState({ projectId: payload?.projectId, sessionId: payload?.sessionId })
  }

  async reposForAccount(payload: any): Promise<{ repos: Array<{ fullName: string; repoUrl: string; webUrl?: string; defaultBranch?: string; private?: boolean }> }> {
    const account = this.findAccount(requiredText(payload?.accountId, 'accountId'))
    if (account.platform === 'generic') throw fail('unsupported', 'Generic Git accounts do not support repository listing')
    try {
      const token = await this.readToken(account)
      const repos = await listRepos(account, token)
      return {
        repos: repos.map((repo) => ({
          fullName: repo.fullName,
          repoUrl: repo.repoUrl,
          ...(repo.webUrl ? { webUrl: repo.webUrl } : {}),
          ...(repo.defaultBranch ? { defaultBranch: repo.defaultBranch } : {}),
          ...(typeof repo.private === 'boolean' ? { private: repo.private } : {}),
        })),
      }
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && !(error instanceof ProviderError)) throw error
      throw fail(error instanceof ProviderError ? error.code : 'repo_list_failed', normalizeError(error).message)
    }
  }

  private targetKey(accountId: string, target: Pick<Target, 'fullName' | 'repoUrl' | 'create'>): string {
    const identity = target.fullName || target.repoUrl || target.create?.name || ''
    return `${accountId}\u0000${identity.trim().toLowerCase().replace(/\.git$/, '').replace(/\/+$/, '')}`
  }

  async addTargets(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    const account = this.findAccount(requiredText(payload?.accountId, 'accountId'))
    const additions: Target[] = []
    if (account.platform === 'generic') {
      const urls = Array.isArray(payload?.genericUrls) ? payload.genericUrls : []
      if (urls.length === 0) throw fail('invalid_input', 'Enter at least one repository URL')
      if (urls.length > MAX_TARGETS_PER_ADD) throw fail('too_many_targets', `Add at most ${MAX_TARGETS_PER_ADD} targets at once`)
      for (const raw of urls) {
        if (typeof raw !== 'string') throw fail('invalid_input', 'Each repository URL must be text')
        const normalized = normalizeGenericRepoUrl(raw)
        additions.push({
          id: randomId('t'),
          accountId: account.id,
          label: normalized.webUrl,
          repoUrl: normalized.repoUrl,
          webUrl: normalized.webUrl,
          autoPush: false,
        })
      }
    } else {
      const names = Array.isArray(payload?.fullNames) ? payload.fullNames : []
      if (names.length === 0) throw fail('invalid_input', 'Select at least one repository')
      if (names.length > MAX_TARGETS_PER_ADD) throw fail('too_many_targets', `Add at most ${MAX_TARGETS_PER_ADD} targets at once`)
      const token = await this.readToken(account)
      for (const raw of names) {
        if (typeof raw !== 'string' || !raw.trim()) throw fail('invalid_input', 'Invalid repository name')
        let repo
        try {
          repo = await getRepo(account, token, raw.trim())
        } catch (error) {
          throw fail(error instanceof ProviderError ? error.code : 'repo_lookup_failed', normalizeError(error, [token]).message)
        }
        additions.push({
          id: randomId('t'),
          accountId: account.id,
          label: repo.fullName,
          fullName: repo.fullName,
          repoUrl: repo.repoUrl,
          ...(repo.webUrl ? { webUrl: repo.webUrl } : {}),
          autoPush: false,
        })
      }
    }
    const existingKeys = new Set(
      project.targets
        .filter((target) => target.accountId === account.id)
        .map((target) => this.targetKey(account.id, target)),
    )
    const unique: Target[] = []
    for (const addition of additions) {
      const key = this.targetKey(account.id, addition)
      if (existingKeys.has(key) || unique.some((target) => this.targetKey(account.id, target) === key)) continue
      unique.push(addition)
    }
    if (unique.length === 0) throw fail('target_exists', 'Those repositories are already targets of this project')
    this.store.mutate((state) => {
      const targetProject = state.projects.find((item) => item.id === project.id)!
      targetProject.targets.push(...unique)
    })
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  async addCreateTarget(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    const account = this.findAccount(requiredText(payload?.accountId, 'accountId'))
    if (account.platform === 'generic') throw fail('create_unsupported', 'Generic Git targets must be existing repositories')
    if (!project.activeBranch) {
      throw fail('no_active_branch', 'Track a local branch before adding a create-on-push target')
    }
    const name = requiredText(payload?.name, 'name', 80)
    if (!validateRepoName(name)) {
      throw fail(
        'invalid_name',
        'Repository name may contain letters, digits, dot, underscore and hyphen only (max 80 characters, no .git suffix)',
      )
    }
    if (
      project.targets.some(
        (target) =>
          target.accountId === account.id &&
          ((target.create?.name && target.create.name.toLowerCase() === name.toLowerCase()) ||
            (target.fullName && target.fullName.toLowerCase() === `${account.username}/${name}`.toLowerCase())),
      )
    ) {
      throw fail('target_exists', 'That repository is already a target of this project')
    }
    const visibility = payload?.visibility ?? 'private'
    if (visibility !== 'private' && visibility !== 'public') {
      throw fail('invalid_visibility', 'Visibility must be private or public')
    }
    const target: Target = {
      id: randomId('t'),
      accountId: account.id,
      label: `${account.username}/${name}`,
      fullName: `${account.username}/${name}`,
      repoUrl: '',
      autoPush: payload?.autoPush === true,
      create: { enabled: true, name, status: 'pending', visibility },
    }
    this.store.mutate((state) => {
      const targetProject = state.projects.find((item) => item.id === project.id)!
      targetProject.targets.push(target)
    })
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  private findTarget(project: Project, targetId: string): Target {
    const target = project.targets.find((item) => item.id === targetId)
    if (!target) throw fail('target_not_found', 'That push target no longer exists')
    return target
  }

  async setTargetAutoPush(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    const target = this.findTarget(project, requiredText(payload?.targetId, 'targetId'))
    if (typeof payload?.enabled !== 'boolean') throw fail('invalid_input', 'enabled must be a boolean')
    this.store.mutate((state) => {
      const current = state.projects.find((item) => item.id === project.id)!
      const item = current.targets.find((entry) => entry.id === target.id)!
      item.autoPush = payload.enabled
    })
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  async removeTarget(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    const target = this.findTarget(project, requiredText(payload?.targetId, 'targetId'))
    if (this.busy.has(project.id)) throw fail('busy', 'Wait for the running Auto Git task to finish')
    this.store.mutate((state) => {
      const current = state.projects.find((item) => item.id === project.id)!
      current.targets = current.targets.filter((entry) => entry.id !== target.id)
    })
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  async toggleProject(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    if (typeof payload?.enabled !== 'boolean') throw fail('invalid_input', 'enabled must be a boolean')
    if (payload.enabled) {
      if (this.busy.has(project.id)) throw fail('busy', 'Wait for the running Auto Git task to finish')
      if (!this.store.state.model) throw fail('model_missing', 'Choose a judgment model before enabling Auto Git')
      if (!(await isModelAvailable(this.ctx, this.store.state.model))) {
        throw fail('model_unavailable', 'The selected judgment model is unavailable; choose another one first')
      }
      const info = await headInfo(project.root)
      const operation = await gitOperationInProgress(project.root)
      if (!info.branch) throw fail('detached', 'Detached HEAD cannot be tracked; check out a local branch first')
      if (!info.head) throw fail('no_head', 'This repository has no commit yet; create the first commit with normal Git first')
      if (operation) throw fail('git_operation', `Finish the in-progress ${operation} operation first`)
      this.store.mutate((state) => {
        state.masterEnabled = true
        const current = state.projects.find((item) => item.id === project.id)!
        current.enabled = true
        current.activeBranch = info.branch
        current.autoCommit = Boolean(state.model)
        current.autoPush = true
      })
    } else {
      this.store.mutate((state) => {
        const current = state.projects.find((item) => item.id === project.id)!
        current.enabled = false
      })
    }
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  async setProjectOptions(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    const autoCommit = payload?.autoCommit
    const autoPush = payload?.autoPush
    if (autoCommit !== undefined && typeof autoCommit !== 'boolean') throw fail('invalid_input', 'autoCommit must be a boolean')
    if (autoPush !== undefined && typeof autoPush !== 'boolean') throw fail('invalid_input', 'autoPush must be a boolean')
    if (autoCommit === true) {
      if (!this.store.state.model) throw fail('model_missing', 'Choose a judgment model before turning on automatic commits')
      if (!(await isModelAvailable(this.ctx, this.store.state.model))) {
        throw fail('model_unavailable', 'The selected judgment model is unavailable; choose another one first')
      }
    }
    this.store.mutate((state) => {
      const current = state.projects.find((item) => item.id === project.id)!
      if (autoCommit !== undefined) current.autoCommit = autoCommit
      if (autoPush !== undefined) current.autoPush = autoPush
    })
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  /**
   * Choose which Git accounts this project may use. Multi-select; the order is
   * normalised to the account list order so state stays stable.
   */
  async setProjectAccounts(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    if (!Array.isArray(payload?.accountIds)) throw fail('invalid_input', 'accountIds must be an array')
    const chosen: string[] = []
    for (const raw of payload.accountIds) {
      if (typeof raw !== 'string' || !raw) throw fail('invalid_input', 'Each account id must be text')
      if (chosen.includes(raw)) continue
      this.findAccount(raw)
      chosen.push(raw)
    }
    this.store.mutate((state) => {
      const current = state.projects.find((item) => item.id === project.id)!
      current.accountIds = state.accounts.map((account) => account.id).filter((id) => chosen.includes(id))
    })
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  /**
   * Tick an account for a project and pick where it pushes: an existing
   * repository, a new private repository created on first push, or explicit
   * HTTPS URLs for a generic host. The chosen repositories become auto-push
   * targets and the account joins the project's selected accounts.
   */
  async chooseDestination(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    const account = this.findAccount(requiredText(payload?.accountId, 'accountId'))
    if (this.busy.has(project.id)) throw fail('busy', 'Wait for the running Auto Git task to finish')
    const fullName = typeof payload?.fullName === 'string' ? payload.fullName.trim() : ''
    const createName = typeof payload?.createName === 'string' ? payload.createName.trim() : ''
    const rawUrls: unknown[] = Array.isArray(payload?.genericUrls) ? payload.genericUrls : []
    const additions: Target[] = []

    if (account.platform === 'generic') {
      const urls = rawUrls
        .map((raw) => (typeof raw === 'string' ? raw.trim() : null))
        .filter((raw): raw is string => Boolean(raw))
      if (rawUrls.some((raw) => typeof raw !== 'string' || !raw.trim())) {
        throw fail('invalid_input', 'Each repository URL must be text')
      }
      if (urls.length === 0) throw fail('invalid_input', 'Enter at least one repository URL')
      if (urls.length > MAX_TARGETS_PER_ADD) throw fail('too_many_targets', `Add at most ${MAX_TARGETS_PER_ADD} targets at once`)
      for (const raw of urls) {
        const normalized = normalizeGenericRepoUrl(raw)
        additions.push({
          id: randomId('t'),
          accountId: account.id,
          label: normalized.webUrl,
          repoUrl: normalized.repoUrl,
          webUrl: normalized.webUrl,
          autoPush: true,
        })
      }
    } else if (fullName && createName) {
      throw fail('invalid_input', 'Choose an existing repository or a new one, not both')
    } else if (createName) {
      if (!project.activeBranch) {
        throw fail('no_active_branch', 'Track a local branch before adding a create-on-push target')
      }
      if (!validateRepoName(createName)) {
        throw fail(
          'invalid_name',
          'Repository name may contain letters, digits, dot, underscore and hyphen only (max 80 characters, no .git suffix)',
        )
      }
      const visibility = payload?.visibility ?? 'private'
      if (visibility !== 'private' && visibility !== 'public') {
        throw fail('invalid_visibility', 'Visibility must be private or public')
      }
      additions.push({
        id: randomId('t'),
        accountId: account.id,
        label: `${account.username}/${createName}`,
        fullName: `${account.username}/${createName}`,
        repoUrl: '',
        autoPush: true,
        create: { enabled: true, name: createName, status: 'pending', visibility },
      })
    } else if (fullName) {
      const token = await this.readToken(account)
      let repo
      try {
        repo = await getRepo(account, token, fullName)
      } catch (error) {
        throw fail(error instanceof ProviderError ? error.code : 'repo_lookup_failed', normalizeError(error, [token]).message)
      }
      additions.push({
        id: randomId('t'),
        accountId: account.id,
        label: repo.fullName,
        fullName: repo.fullName,
        repoUrl: repo.repoUrl,
        ...(repo.webUrl ? { webUrl: repo.webUrl } : {}),
        autoPush: true,
      })
    } else {
      throw fail('invalid_input', 'Choose a repository for this account')
    }

    // A repository that is already a target of this project is reused: picking
    // it again simply turns auto-push back on for it.
    const existingIds = new Map(
      project.targets
        .filter((target) => target.accountId === account.id)
        .map((target) => [this.targetKey(account.id, target), target.id]),
    )
    const fresh: Target[] = []
    const enableIds: string[] = []
    const pendingVisibility = new Map<string, 'private' | 'public'>()
    for (const addition of additions) {
      const key = this.targetKey(account.id, addition)
      if (fresh.some((target) => this.targetKey(account.id, target) === key)) continue
      const existingId = existingIds.get(key)
      if (existingId) {
        if (!enableIds.includes(existingId)) enableIds.push(existingId)
        if (addition.create?.visibility) pendingVisibility.set(existingId, addition.create.visibility)
        continue
      }
      fresh.push(addition)
    }
    this.store.mutate((state) => {
      const current = state.projects.find((item) => item.id === project.id)!
      for (const target of current.targets) {
        if (enableIds.includes(target.id)) {
          target.autoPush = true
          const wanted = pendingVisibility.get(target.id)
          if (wanted && target.create?.status === 'pending') target.create.visibility = wanted
        }
      }
      current.targets.push(...fresh)
      if (current.accountIds) {
        const chosen = new Set([...current.accountIds, account.id])
        current.accountIds = state.accounts.map((item) => item.id).filter((id) => chosen.has(id))
      }
      current.autoPush = true
    })
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  async bindCurrentBranch(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    if (this.busy.has(project.id)) throw fail('busy', 'Wait for the running Auto Git task to finish')
    const info = await headInfo(project.root)
    const operation = await gitOperationInProgress(project.root)
    if (!info.branch) throw fail('detached', 'Detached HEAD cannot be tracked; check out a local branch first')
    if (!info.head) throw fail('no_head', 'This repository has no commit yet')
    if (operation) throw fail('git_operation', `Finish the in-progress ${operation} operation first`)
    this.store.mutate((state) => {
      const current = state.projects.find((item) => item.id === project.id)!
      current.activeBranch = info.branch
    })
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  async listBranches(payload: any): Promise<{ current: string | null; branches: string[] }> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    const [branches, info] = await Promise.all([listLocalBranches(project.root), headInfo(project.root)])
    return { current: info.branch, branches }
  }

  async switchBranch(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    const branch = requiredText(payload?.branch, 'branch', 200)
    if (!normalizeBranch(branch)) throw fail('invalid_branch', 'Invalid branch name')
    if (this.busy.has(project.id)) throw fail('busy', 'Wait for the running Auto Git task to finish')
    const [branches, info] = await Promise.all([listLocalBranches(project.root), headInfo(project.root)])
    if (!branches.includes(branch)) throw fail('branch_not_found', 'That local branch does not exist')
    const operation = await gitOperationInProgress(project.root)
    if (operation) throw fail('git_operation', `Finish the in-progress ${operation} operation first`)
    if (info.branch !== branch) {
      // Never drag unrelated uncommitted work across a branch switch. The user
      // can commit/stash and then retry; selecting the checked-out branch only
      // rebinds tracking and needs no checkout.
      const status = await runGit(project.root, ['status', '--porcelain=v1', '-z', '--untracked-files=all'], {
        allowFail: true,
        timeoutMs: 30_000,
      })
      if (status.code !== 0) throw fail('branch_switch_failed', 'Could not inspect the working tree')
      if (status.stdout.length > 0) {
        throw fail('dirty_worktree', 'Commit or stash local changes before switching branches')
      }
      const switched = await runGit(project.root, ['switch', '--no-guess', branch], { allowFail: true, timeoutMs: 30_000 })
      if (switched.code !== 0) {
        const detail = switched.stderr.trim().slice(0, 500)
        throw fail('branch_switch_failed', detail || 'Could not switch branches')
      }
    }
    this.store.mutate((state) => {
      const current = state.projects.find((item) => item.id === project.id)!
      current.activeBranch = branch
    })
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  async createBranch(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    const branch = requiredText(payload?.branch, 'branch', 200)
    if (!normalizeBranch(branch)) throw fail('invalid_branch', 'Invalid branch name')
    if (this.busy.has(project.id)) throw fail('busy', 'Wait for the running Auto Git task to finish')
    const [branches, info] = await Promise.all([listLocalBranches(project.root), headInfo(project.root)])
    if (branches.includes(branch)) throw fail('branch_exists', 'A local branch with that name already exists')
    if (!info.head) throw fail('no_head', 'Create the first commit before creating a branch')
    const operation = await gitOperationInProgress(project.root)
    if (operation) throw fail('git_operation', `Finish the in-progress ${operation} operation first`)
    // Creating a branch here is an explicit user action, so it starts from the
    // current commit. Uncommitted work stays with the user and is never moved.
    const status = await runGit(project.root, ['status', '--porcelain=v1', '-z', '--untracked-files=all'], {
      allowFail: true,
      timeoutMs: 30_000,
    })
    if (status.code !== 0) throw fail('branch_create_failed', 'Could not inspect the working tree')
    if (status.stdout.length > 0) {
      throw fail('dirty_worktree', 'Commit or stash local changes before creating a branch')
    }
    const created = await runGit(project.root, ['switch', '-c', branch], { allowFail: true, timeoutMs: 30_000 })
    if (created.code !== 0) {
      const detail = created.stderr.trim().slice(0, 500)
      throw fail('branch_create_failed', detail || 'Could not create the branch')
    }
    this.store.mutate((state) => {
      const current = state.projects.find((item) => item.id === project.id)!
      current.activeBranch = branch
    })
    await this.store.save()
    return this.getState({ projectId: project.id, sessionId: payload?.sessionId })
  }

  async removeProject(payload: any): Promise<AutoGitState> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    if (this.busy.has(project.id)) throw fail('busy', 'Wait for the running Auto Git task to finish')
    this.store.mutate((state) => {
      state.projects = state.projects.filter((item) => item.id !== project.id)
      if (!state.dismissedRoots.some((root) => samePath(root, project.root))) state.dismissedRoots.push(project.root)
    })
    await this.store.save()
    return this.getState({ sessionId: payload?.sessionId })
  }

  async adoptProject(payload: any): Promise<AutoGitState> {
    const session = await this.resolveLiveSession(typeof payload?.sessionId === 'string' ? payload.sessionId : undefined)
    if (!session.cwd) throw fail('no_session', 'No live chat workspace could be found for this session')
    const gitRoot = await findGitRoot(session.cwd).catch(() => null)
    if (!gitRoot) throw fail('not_git', 'This chat workspace is not inside a Git repository')
    this.store.mutate((state) => {
      state.dismissedRoots = state.dismissedRoots.filter((root) => !samePath(root, gitRoot))
    })
    const ensured = await this.ensureProject(gitRoot)
    if (!ensured.project) throw fail('adopt_failed', 'Could not adopt this Git repository')
    await this.store.save()
    return this.getState({ projectId: ensured.project.id, sessionId: session.id })
  }

  /**
   * Turn a non-Git chat workspace into a tracked Auto Git project, including a
   * brand-new empty remote repository and the initial push. Nothing is written
   * locally until the session, name, account token and free remote path have
   * been checked.
   */
  async setupRepository(payload: any): Promise<SetupRepositoryResult> {
    const sessionId = typeof payload?.sessionId === 'string' && payload.sessionId ? payload.sessionId : undefined
    if (!sessionId) throw fail('no_session', 'Open an Auto Git chat before creating a repository')
    const session = await this.resolveLiveSession(sessionId)
    if (!session.cwd) throw fail('no_session', 'No live chat workspace could be found for this session')
    const root = path.resolve(session.cwd)
    const existingRoot = await findGitRoot(root).catch(() => null)
    if (existingRoot) throw fail('already_git', 'This workspace is already inside a Git repository')
    if (this.store.state.projects.some((item) => samePath(item.root, root))) {
      throw fail('project_exists', 'This workspace already has an Auto Git project')
    }
    const name = requiredText(payload?.name, 'name', 80)
    if (!validateRepoName(name)) {
      throw fail(
        'invalid_name',
        'Repository name may contain letters, digits, dot, underscore and hyphen only (max 80 characters, no .git suffix)',
      )
    }
    const visibility = payload?.visibility ?? 'private'
    if (visibility !== 'private' && visibility !== 'public') {
      throw fail('invalid_visibility', 'Visibility must be private or public')
    }
    const branch = payload?.branch === undefined || payload?.branch === null ? 'dev' : typeof payload.branch === 'string' ? payload.branch.trim() : ''
    if (!branch || branch.length > 200 || !normalizeBranch(branch)) {
      throw fail('invalid_branch', 'Branch names may contain letters, digits, dot, slash, underscore and hyphen, without spaces or ..')
    }
    const account = this.findAccount(requiredText(payload?.accountId, 'accountId'))
    if (account.platform === 'generic') {
      throw fail('create_unsupported', 'Generic Git accounts cannot create repositories automatically')
    }
    const token = await this.readToken(account)
    const fullName = `${account.username}/${name}`
    // Check availability before initializing the local repository so a taken
    // name or an authentication problem leaves the workspace untouched.
    try {
      const found = await getRepo(account, token, fullName)
      throw fail('repo_exists', `A repository already exists at ${found.fullName}; nothing was changed`)
    } catch (error) {
      if (error instanceof ProviderError && error.code === 'repo_exists') throw error
      if (error instanceof Error && (error as { code?: string }).code === 'repo_exists') throw error
      if (!(error instanceof ProviderError) || error.code !== 'not_found') {
        const info = normalizeError(error, [token])
        throw fail(error instanceof ProviderError ? error.code : info.code, info.message)
      }
    }
    let initialized: { branch: string; commit: string; initialFiles: number }
    try {
      initialized = await initializeRepository(root, { branch })
    } catch (error) {
      const info = normalizeError(error)
      throw fail(info.code === 'error' ? 'init_failed' : info.code, info.message)
    }
    const model = this.store.state.model
    let autoCommitReady = false
    if (model) autoCommitReady = await isModelAvailable(this.ctx, model).catch(() => false)
    const wasEmpty = this.store.state.projects.length === 0
    const projectId = randomId('p')
    const target: Target = {
      id: randomId('t'),
      accountId: account.id,
      label: fullName,
      fullName,
      repoUrl: '',
      autoPush: true,
      create: { enabled: true, name, status: 'pending', visibility },
    }
    const project: Project = {
      id: projectId,
      root,
      enabled: autoCommitReady,
      autoCommit: autoCommitReady,
      autoPush: true,
      activeBranch: branch,
      targets: [target],
    }
    this.store.mutate((state) => {
      state.projects.push(project)
      if (wasEmpty && autoCommitReady) state.masterEnabled = true
    })
    await this.store.save()
    const startedAt = new Date().toISOString()
    this.busy.set(projectId, 'pushing')
    let results: PushResult[]
    try {
      results = await this.pushTargets(projectId, branch, [target.id], initialized.commit, 'manual')
    } finally {
      this.busy.delete(projectId)
    }
    const result = results[0]
    const saved = this.store.state.projects.find((item) => item.id === projectId)!
    const synced = result?.status === 'synced'
    if (!synced && saved.enabled) {
      this.store.mutate((state) => {
        const current = state.projects.find((item) => item.id === projectId)
        if (current) current.enabled = false
      })
    }
    await this.store.save()
    await this.appendHistory({
      id: randomId('h'),
      repoId: projectId,
      branch,
      sessionId,
      startedAt,
      completedAt: new Date().toISOString(),
      status: 'manual_push',
      reason: synced ? 'Repository setup and initial push completed' : 'Repository created locally; initial push is not synced',
      commit: initialized.commit,
      files: initialized.initialFiles > 0 ? [`${initialized.initialFiles} initial file(s)`] : [],
      pushes: results,
    })
    const state = await this.getState({ projectId, sessionId })
    const error = result?.error
    return {
      ...state,
      setup: {
        targetId: target.id,
        repoUrl: result?.status === 'synced' ? saved.targets.find((item) => item.id === target.id)?.repoUrl || '' : '',
        webUrl: saved.targets.find((item) => item.id === target.id)?.webUrl,
        branch,
        commit: initialized.commit,
        status: synced ? 'synced' : 'not_ready',
        initialFiles: initialized.initialFiles,
        autoCommitReady,
        ...(error ? { error } : {}),
      },
    }
  }

  // ---------------------------------------------------------------- turn capture

  private attemptKey(sessionId: string, turn: number): string {
    return `${sessionId}\u0000${turn}`
  }

  private summaryKey(sessionId: string, turn: number): string {
    return `${sessionId}\u0000${turn}`
  }

  private isTopLevel(session: any): boolean {
    const header = session?.header || {}
    if (header.origin && header.origin !== 'main') return false
    if (typeof header.delegationDepth === 'number' && header.delegationDepth > 0) return false
    return true
  }

  private onSessionEvent(session: any, event: any): void {
    if (this.disposed || !event || typeof event.type !== 'string') return
    const sessionId = session?.id ?? event?.sessionId
    if (!sessionId) return
    if (event.type === 'workspace/changes') {
      const turn = Number(event.data?.turn)
      if (Number.isInteger(turn) && typeof event.seq === 'number') {
        this.summaries.set(this.summaryKey(sessionId, turn), { seq: event.seq, turn })
      }
      return
    }
    if (!this.isTopLevel(session)) return
    if (event.type === 'turn/start') {
      const turn = Number(event.data?.turn)
      const key = this.attemptKey(sessionId, turn)
      const started = this.beginTurn(session, turn)
      this.begins.set(key, started)
      void started.finally(() => {
        if (this.begins.get(key) === started) this.begins.delete(key)
      })
    } else if (event.type === 'turn/end') {
      void this.endTurn(session, Number(event.data?.turn), event.data?.reason, event.seq)
    }
  }

  private async beginTurn(session: any, turn: number): Promise<void> {
    try {
      if (!Number.isInteger(turn)) return
      const state = this.store.state
      if (!state.masterEnabled) return
      const cwd = session?.header?.cwd
      if (typeof cwd !== 'string' || !cwd) return
      const root = await findGitRoot(cwd).catch(() => null)
      if (!root) return
      const project = state.projects.find((item) => samePath(item.root, root))
      if (!project || !project.enabled || !project.autoCommit || !project.activeBranch) return
      const info = await headInfo(root).catch(() => ({ head: '', branch: null }))
      if (!info.head || info.branch !== project.activeBranch) return
      if (await gitOperationInProgress(root).catch(() => 'unknown')) return
      if (!state.model) return
      if (!(await isModelAvailable(this.ctx, state.model))) return
      const baseline = await workspaceSnapshot(root)
      if (!baseline.head || baseline.branch !== project.activeBranch) return
      const key = this.attemptKey(session.id, turn)
      if (this.attempts.has(key)) return
      this.attempts.set(key, {
        key,
        sessionId: session.id,
        turn,
        repoId: project.id,
        branch: project.activeBranch,
        startHead: baseline.head,
        baseline,
        startedAt: new Date().toISOString(),
        model: { ...state.model },
      })
    } catch (error) {
      this.logWarning(`Auto Git could not record a turn baseline: ${normalizeError(error).message}`)
    }
  }

  private async endTurn(session: any, turn: number, reason: any, seq: number): Promise<void> {
    const key = this.attemptKey(session.id, turn)
    const starting = this.begins.get(key)
    if (starting) await starting
    const attempt = this.attempts.get(key)
    if (!attempt) return
    const kind = typeof reason === 'string' ? reason : reason?.kind
    if (kind !== 'completed') {
      this.attempts.delete(key)
      try {
        await this.appendHistory({
          id: randomId('h'),
          repoId: attempt.repoId,
          branch: attempt.branch,
          sessionId: attempt.sessionId,
          startedAt: attempt.startedAt,
          completedAt: new Date().toISOString(),
          status: 'skipped',
          skip: 'aborted',
          reason: `Turn ended with ${kind || 'a non-completed result'}; nothing was committed`,
          model: attempt.model,
        })
      } catch (error) {
        this.logWarning(`Auto Git could not record an aborted turn: ${normalizeError(error).message}`)
      }
      return
    }
    const project = this.store.state.projects.find((item) => item.id === attempt.repoId)
    if (!project) {
      this.attempts.delete(key)
      return
    }
    const previous = this.chains.get(project.id) || Promise.resolve()
    const run = previous
      .catch(() => undefined)
      .then(() => this.processAttempt(attempt))
      .catch((error) => this.logWarning(`Auto Git background task failed: ${normalizeError(error).message}`))
    this.chains.set(project.id, run)
    await run
    if (this.attempts.get(key) === attempt) this.attempts.delete(key)
  }

  private async waitForSummary(sessionId: string, turn: number): Promise<{ seq: number; summary: WorkspaceChangesSummary } | null> {
    const workspaceChanges = this.serviceOf('workspaceChanges')
    if (!workspaceChanges) return null
    for (let attempt = 0; attempt < 30; attempt++) {
      const cached = this.summaries.get(this.summaryKey(sessionId, turn))
      if (cached) {
        try {
          const summary = workspaceChanges.summary(sessionId, cached.seq) as WorkspaceChangesSummary | undefined
          if (summary) return { seq: cached.seq, summary }
        } catch {
          // Wait for workspace-changes to publish.
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    return null
  }

  private async appendHistory(record: HistoryRecord): Promise<void> {
    await this.store.appendHistory(record)
  }

  private async recordSkip(
    attempt: Attempt,
    code: SkipCode,
    reason: string,
    extras: { files?: string[]; model?: ModelRef } = {},
  ): Promise<void> {
    await this.appendHistory({
      id: randomId('h'),
      repoId: attempt.repoId,
      branch: attempt.branch,
      sessionId: attempt.sessionId,
      startedAt: attempt.startedAt,
      completedAt: new Date().toISOString(),
      status: 'skipped',
      skip: code,
      reason,
      model: extras.model || attempt.model,
      ...(extras.files && extras.files.length > 0 ? { files: extras.files } : {}),
    })
  }

  private async processAttempt(attempt: Attempt): Promise<void> {
    if (this.disposed) return
    this.busy.set(attempt.repoId, 'judging')
    try {
      await this.processAttemptInner(attempt)
    } catch (error) {
      try {
        await this.appendHistory({
          id: randomId('h'),
          repoId: attempt.repoId,
          branch: attempt.branch,
          sessionId: attempt.sessionId,
          startedAt: attempt.startedAt,
          completedAt: new Date().toISOString(),
          status: 'error',
          skip: 'fatal',
          reason: normalizeError(error).message,
          model: attempt.model,
        })
      } catch (recordError) {
        this.logWarning(`Auto Git could not record a failure: ${normalizeError(recordError).message}`)
      }
    } finally {
      this.busy.delete(attempt.repoId)
    }
  }

  private settingsReason(attempt: Attempt): string | null {
    const state = this.store.state
    const project = state.projects.find((item) => item.id === attempt.repoId)
    if (!state.masterEnabled) return 'master_off'
    if (!project || !project.enabled) return 'project_off'
    if (!project.autoCommit) return 'auto_commit_off'
    if (project.activeBranch !== attempt.branch) return 'branch_mismatch'
    if (
      !state.model ||
      state.model.provider !== attempt.model.provider ||
      state.model.model !== attempt.model.model ||
      (state.model.reasoningEffort ?? '') !== (attempt.model.reasoningEffort ?? '')
    ) {
      return 'model_changed'
    }
    return null
  }

  private async processAttemptInner(attempt: Attempt): Promise<void> {
    const root = this.store.state.projects.find((item) => item.id === attempt.repoId)?.root
    if (!root) return
    const initialSettings = this.settingsReason(attempt)
    if (initialSettings) {
      await this.recordSkip(attempt, 'auto_disabled', `Automatic processing was disabled or reconfigured (${initialSettings})`)
      return
    }
    if (this.disposed) return
    const acquired = await this.waitForSummary(attempt.sessionId, attempt.turn)
    if (!acquired) {
      await this.recordSkip(attempt, 'no_summary', 'DSH did not provide a workspace change summary for this turn')
      return
    }
    const { seq, summary } = acquired
    if (summary.turn !== attempt.turn) {
      await this.recordSkip(attempt, 'no_summary', 'Workspace change summary did not match this turn')
      return
    }
    const [finalInfo, operation] = await Promise.all([headInfo(root), gitOperationInProgress(root)])
    if (finalInfo.branch !== attempt.branch) {
      await this.recordSkip(attempt, 'branch', `Current branch is ${finalInfo.branch || 'detached'}, not ${attempt.branch}`)
      return
    }
    if (operation) {
      await this.recordSkip(attempt, 'git_state', `A Git operation is in progress (${operation})`)
      return
    }
    if (finalInfo.head !== attempt.startHead) {
      await this.recordSkip(attempt, 'head_moved', 'HEAD moved during the turn (for example, another commit was created)')
      return
    }
    const preSettings = this.settingsReason(attempt)
    if (preSettings) {
      await this.recordSkip(attempt, 'auto_disabled', `Automatic processing was disabled or reconfigured (${preSettings})`)
      return
    }
    const workspaceChanges = this.serviceOf('workspaceChanges')
    if (summary.total > summary.files.length) {
      await this.recordSkip(attempt, 'files_limit', `DSH reported ${summary.total} changed files but supplied only ${summary.files.length}; not judging a partial list`)
      return
    }
    const baselineDirty = new Set(attempt.baseline.files.map(([file]) => normalizeRelativePath(file)))
    // Windows may hand us short (8.3) and long spellings of the same path.
    // Canonicalize both roots plus the summary base before comparing paths.
    const canonicalRoot = await realpath(root).catch(() => path.resolve(root))
    const summaryBase = await realpath(summary.cwd).catch(() => path.resolve(summary.cwd))
    const candidates: CandidateFile[] = []
    const candidatesForLimit: string[] = []
    const blockers: Array<{ code: SkipCode; reason: string; path: string }> = []
    for (let index = 0; index < summary.files.length; index++) {
      const file = summary.files[index]
      const resolvedFile = path.isAbsolute(file.path) ? path.resolve(file.path) : path.resolve(summaryBase, file.path)
      const absolute = path.isAbsolute(file.path) ? await realpath(resolvedFile).catch(() => resolvedFile) : resolvedFile
      if (!this.isInsidePath(canonicalRoot, absolute)) continue
      const relative = normalizeRelativePath(path.relative(canonicalRoot, absolute))
      if (!relative || relative === '.') continue
      const entry: CandidateFile = { path: relative, relative, index, added: file.added, deleted: file.deleted, diff: '' }
      if (file.oversized) {
        blockers.push({ code: 'large', reason: `Changed file is oversized: ${relative}`, path: relative })
        continue
      }
      if (file.binary) {
        blockers.push({ code: 'binary', reason: `Changed file is binary: ${relative}`, path: relative })
        continue
      }
      if (baselineDirty.has(relative)) {
        blockers.push({ code: 'dirty_overlap', reason: `The turn modified a path that was already uncommitted at turn start: ${relative}`, path: relative })
        continue
      }
      if (isSensitivePath(relative)) {
        blockers.push({ code: 'sensitive', reason: `Changed path matches the sensitive-file policy: ${relative}`, path: relative })
        continue
      }
      if (await this.isGitIgnored(root, relative)) continue
      if (await this.isGitlink(root, relative)) {
        blockers.push({ code: 'submodule', reason: `Changed path is a submodule/gitlink: ${relative}`, path: relative })
        continue
      }
      candidatesForLimit.push(relative)
      candidates.push(entry)
    }
    if (blockers.length > 100) {
      // Keep error text and history compact.
    }
    if (blockers.length > 0) {
      // Show the blocking categories, with the first paths; never a giant dump.
      const shown = blockers.slice(0, 12)
      const more = blockers.length > shown.length ? ` (and ${blockers.length - shown.length} more)` : ''
      await this.recordSkip(attempt, shown[0].code, shown.map((item) => item.reason).join('; ') + more, { files: shown.map((item) => item.path) })
      return
    }
    if (candidatesForLimit.length > MAX_JUDGE_FILES) {
      await this.recordSkip(attempt, 'files_limit', `The turn changed ${candidatesForLimit.length} eligible files (limit ${MAX_JUDGE_FILES}); nothing was committed`)
      return
    }
    if (candidates.length === 0) {
      await this.recordSkip(attempt, 'no_changes', 'No eligible repository changes remained after filtering')
      return
    }

    let totalBytes = 0
    const controller = new AbortController()
    for (const candidate of candidates) {
      let diff: WorkspaceFileDiff | undefined
      try {
        diff = await workspaceChanges.diff(attempt.sessionId, seq, candidate.index, controller.signal)
      } catch (error) {
        await this.recordSkip(attempt, 'no_summary', `Could not read the turn diff: ${normalizeError(error).message}`, { files: [candidate.relative] })
        return
      }
      if (!diff) {
        await this.recordSkip(attempt, 'no_summary', `DSH no longer has the diff for ${candidate.relative}`, { files: [candidate.relative] })
        return
      }
      if (diff.kind === 'binary') {
        await this.recordSkip(attempt, 'binary', `Changed file is binary: ${candidate.relative}`, { files: [candidate.relative] })
        return
      }
      if (diff.kind === 'oversized') {
        await this.recordSkip(attempt, 'large', `Changed file is oversized: ${candidate.relative}`, { files: [candidate.relative] })
        return
      }
      candidate.diff = diffHunkText(candidate.relative, diff.hunks, diff.before, diff.after)
      totalBytes += Buffer.byteLength(candidate.diff, 'utf8')
      if (totalBytes > MAX_JUDGE_BYTES) {
        await this.recordSkip(attempt, 'bytes_limit', `Candidate diffs exceed ${MAX_JUDGE_BYTES / 1024} KiB of text; nothing was committed`, {
          files: candidates.map((entry) => entry.relative),
        })
        return
      }
    }

    const paths = candidates.map((entry) => entry.relative)
    const before = await treeForPaths(root, attempt.startHead, paths)
    if (!before.changed) {
      await this.recordSkip(attempt, 'no_changes', 'The selected files do not differ from HEAD', { files: paths })
      return
    }
    if (this.settingsReason(attempt)) {
      await this.recordSkip(attempt, 'auto_disabled', 'Automatic processing was disabled or reconfigured before judging', { files: paths })
      return
    }
    if (!(await isModelAvailable(this.ctx, attempt.model))) {
      await this.recordSkip(attempt, 'model_unavailable', 'The selected judgment model is not available right now', { files: paths })
      return
    }
    if (this.disposed) return

    const inputFiles: JudgeFile[] = candidates.map((entry) => ({
      path: entry.relative,
      added: entry.added,
      deleted: entry.deleted,
      diff: entry.diff,
    }))
    let decision
    try {
      decision = await judgeChange(this.ctx, attempt.model, { repoName: path.basename(root), branch: attempt.branch, files: inputFiles })
    } catch (error) {
      await this.recordSkip(attempt, 'model_error', `The value judge failed: ${normalizeError(error).message}`, { files: paths })
      return
    }
    const afterJudgeSettings = this.settingsReason(attempt)
    if (afterJudgeSettings) {
      await this.recordSkip(attempt, 'auto_disabled', `The verdict was discarded because automatic processing was disabled or reconfigured (${afterJudgeSettings})`, {
        files: paths,
      })
      return
    }
    if (this.disposed) return
    if (!decision.valuable) {
      await this.recordSkip(attempt, 'not_valuable', decision.reason, { files: paths, model: decision.model })
      return
    }

    const current = await headInfo(root)
    const currentOp = await gitOperationInProgress(root)
    if (current.branch !== attempt.branch) {
      await this.recordSkip(attempt, 'branch', `Current branch changed to ${current.branch || 'detached'} while judging`, { files: paths })
      return
    }
    if (currentOp) {
      await this.recordSkip(attempt, 'git_state', `A Git operation started while judging (${currentOp})`, { files: paths })
      return
    }
    if (current.head !== attempt.startHead) {
      await this.recordSkip(attempt, 'head_moved', 'HEAD moved while the value judge was running', { files: paths })
      return
    }
    const identity = await readUserIdentity(root)
    if (!identity) {
      await this.recordSkip(attempt, 'missing_identity', 'Git user.name/user.email is not configured in this repository; nothing was committed', {
        files: paths,
        model: decision.model,
      })
      return
    }
    const afterJudge = await treeForPaths(root, attempt.startHead, paths)
    if (!afterJudge.changed || afterJudge.tree !== before.tree) {
      await this.recordSkip(attempt, 'changed', 'Candidate files changed while the value judge was running; nothing was committed', {
        files: paths,
        model: decision.model,
      })
      return
    }

    this.busy.set(attempt.repoId, 'committing')
    const guardState: { reason: string | null } = { reason: null }
    const guard = async (tree: string): Promise<boolean> => {
      if (tree !== afterJudge.tree) {
        guardState.reason = 'Candidate files changed immediately before commit'
        return false
      }
      const latestSettings = this.settingsReason(attempt)
      if (latestSettings) {
        guardState.reason = `Automatic processing was disabled or reconfigured before commit (${latestSettings})`
        return false
      }
      const info = await headInfo(root)
      if (info.branch !== attempt.branch) {
        guardState.reason = `Current branch changed to ${info.branch || 'detached'} before commit`
        return false
      }
      if (info.head !== attempt.startHead) {
        guardState.reason = 'HEAD moved before commit'
        return false
      }
      const activeOp = await gitOperationInProgress(root)
      if (activeOp) {
        guardState.reason = `A Git operation started before commit (${activeOp})`
        return false
      }
      return true
    }
    let commitResult
    try {
      commitResult = await commitPathsWithGuard(root, {
        branch: attempt.branch,
        expectedHead: attempt.startHead,
        paths,
        message: decision.message!,
        guard,
        identity,
      })
    } catch (error) {
      await this.appendHistory({
        id: randomId('h'),
        repoId: attempt.repoId,
        branch: attempt.branch,
        sessionId: attempt.sessionId,
        startedAt: attempt.startedAt,
        completedAt: new Date().toISOString(),
        status: 'commit_failed',
        skip: 'fatal',
        reason: normalizeError(error).message,
        model: decision.model,
        message: decision.message,
        files: paths,
      })
      return
    }
    if (!commitResult.committed) {
      const reason = guardState.reason || (commitResult.reason === 'head_moved'
        ? 'The branch moved before the commit could be written'
        : commitResult.reason === 'no_changes'
          ? 'The candidate files no longer differ from HEAD'
          : 'The guarded commit check did not pass')
      const code: SkipCode = commitResult.reason === 'head_moved'
        ? 'head_moved'
        : guardState.reason?.includes('disabled')
          ? 'auto_disabled'
          : 'changed'
      await this.appendHistory({
        id: randomId('h'),
        repoId: attempt.repoId,
        branch: attempt.branch,
        sessionId: attempt.sessionId,
        startedAt: attempt.startedAt,
        completedAt: new Date().toISOString(),
        status: 'skipped',
        skip: code,
        reason,
        model: decision.model,
        message: decision.message,
        files: paths,
      })
      return
    }

    const commit = commitResult.commit!
    let pushes: PushResult[] | undefined
    const stateNow = this.store.state
    const projectNow = stateNow.projects.find((item) => item.id === attempt.repoId)
    if (stateNow.masterEnabled && projectNow?.enabled && projectNow.autoPush) {
      const autoIds = projectNow.targets
        .filter((target) => target.autoPush && this.isAccountSelected(projectNow, target.accountId))
        .map((target) => target.id)
      if (autoIds.length > 0) {
        this.busy.set(attempt.repoId, 'pushing')
        pushes = await this.pushTargets(attempt.repoId, attempt.branch, autoIds, commit, 'auto')
        if (pushes.length === 0) pushes = undefined
      }
    }
    this.busy.set(attempt.repoId, 'committing')
    await this.appendHistory({
      id: randomId('h'),
      repoId: attempt.repoId,
      branch: attempt.branch,
      sessionId: attempt.sessionId,
      startedAt: attempt.startedAt,
      completedAt: new Date().toISOString(),
      status: 'committed',
      reason: decision.reason,
      model: decision.model,
      message: decision.message,
      commit,
      files: paths,
      ...(pushes ? { pushes } : {}),
    })
  }

  private isInsidePath(root: string, absolute: string): boolean {
    const relative = path.relative(root, absolute)
    return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative))
  }

  private async isGitIgnored(root: string, relative: string): Promise<boolean> {
    // Do not pass --no-index: tracked files that also match an ignore pattern
    // are still real, versioned changes and must not be silently skipped.
    const r = await runGit(root, ['check-ignore', '-q', '--', relative], { allowFail: true, timeoutMs: 5_000 })
    return r.code === 0
  }

  private async isGitlink(root: string, relative: string): Promise<boolean> {
    const r = await runGit(root, ['ls-files', '--stage', '-z', '--', relative], { allowFail: true, timeoutMs: 5_000 })
    if (r.code !== 0) return false
    const records = r.stdout.toString('utf8').split('\0').filter(Boolean)
    return records.some((record) => record.startsWith('160000 '))
  }

  // ---------------------------------------------------------------- push engine

  private async pushTargets(repoId: string, branch: string, targetIds: string[], commit: string, mode: PushMode): Promise<PushResult[]> {
    const results: PushResult[] = []
    for (const targetId of targetIds) {
      const state = this.store.state
      const project = state.projects.find((item) => item.id === repoId)
      if (!project) break
      const target = project.targets.find((item) => item.id === targetId)
      if (!target) continue
      if (mode === 'auto') {
        if (!state.masterEnabled || !project.enabled || !project.autoPush) break
        if (!target.autoPush) continue
        // The account selection may have changed after the push ids were queued.
        if (!this.isAccountSelected(project, target.accountId)) continue
      }
      // The selected accounts are the project's push destinations, for manual
      // pushes too. Re-check in case the selection changed while queued.
      if (mode === 'manual' && !this.isAccountSelected(project, target.accountId)) continue
      const ready = !target.create || target.create.status === 'ready'
      if (ready && target.lastPushedCommit === commit && !target.lastError) {
        results.push({ targetId, label: target.label, status: 'synced', commit })
        continue
      }
      const account = state.accounts.find((item) => item.id === target.accountId)
      if (!account) {
        const error = errorInfo('account_missing', 'The target account no longer exists')
        target.lastError = error
        await this.store.save()
        results.push({ targetId, label: target.label, status: 'failed', error, commit })
        continue
      }
      let token: string
      try {
        token = await this.readToken(account)
      } catch (error) {
        const info = normalizeError(error)
        target.lastError = info
        await this.store.save()
        results.push({ targetId, label: target.label, status: 'failed', error: info, commit })
        continue
      }
      const result = target.create && target.create.status !== 'ready'
        ? await this.pushCreateTarget(account, token, project, target, branch, commit)
        : await this.pushExistingTarget(account, token, project, target, branch, commit)
      results.push(result)
    }
    return results
  }

  private async pushExistingTarget(account: Account, token: string, project: Project, target: Target, branch: string, commit: string): Promise<PushResult> {
    if (!target.repoUrl) {
      const error = errorInfo('repo_url_missing', 'This target has no repository URL')
      target.lastError = error
      await this.store.save()
      return { targetId: target.id, label: target.label, status: 'failed', error, commit }
    }
    let outcome: { ok: true } | { ok: false; error: Error }
    try {
      outcome = await pushBranchToUrl(project.root, {
        url: target.repoUrl,
        branch,
        expectedCommit: commit,
        token,
        username: account.username,
      })
    } catch (error) {
      outcome = { ok: false, error: error instanceof Error ? error : new Error(String(error)) }
    }
    if (outcome.ok) {
      target.lastPushedCommit = commit
      delete target.lastError
      await this.store.save()
      return { targetId: target.id, label: target.label, status: 'synced', commit }
    }
    const message = normalizeError(outcome.error, [token]).message
    const error = errorInfo(pushErrorCode(message), message)
    target.lastError = error
    await this.store.save()
    return { targetId: target.id, label: target.label, status: 'failed', error, commit }
  }

  private async pushCreateTarget(account: Account, token: string, project: Project, target: Target, branch: string, commit: string): Promise<PushResult> {
    const create = target.create!
    try {
      if (create.status === 'pending') {
        const created = await createEmptyPrivateRepo(account, token, {
          name: create.name,
          visibility: create.visibility ?? 'private',
        })
        create.status = 'created'
        create.fullName = created.fullName
        create.repoUrl = created.repoUrl
        create.webUrl = created.webUrl
        create.repoId = created.repoId
        target.fullName = created.fullName
        target.repoUrl = created.repoUrl
        if (created.webUrl) target.webUrl = created.webUrl
        delete create.error
        delete target.lastError
        await this.store.save()
      }
      const repo: any = {
        fullName: create.fullName || target.fullName || `${account.username}/${create.name}`,
        repoUrl: create.repoUrl || target.repoUrl,
        webUrl: create.webUrl || target.webUrl,
        repoId: create.repoId,
        defaultBranch: undefined,
        private: (create.visibility ?? 'private') === 'private',
      }
      if (create.pushedCommit !== commit) {
        if (!repo.repoUrl) {
          const inspected = await getRepo(account, token, repo.fullName)
          repo.repoUrl = inspected.repoUrl
          repo.webUrl = inspected.webUrl
          repo.repoId = inspected.repoId ?? repo.repoId
          create.repoUrl = repo.repoUrl
          create.webUrl = repo.webUrl
          create.repoId = repo.repoId
          target.repoUrl = repo.repoUrl
          if (repo.webUrl) target.webUrl = repo.webUrl
          await this.store.save()
        }
        const outcome = await pushBranchToUrl(project.root, {
          url: repo.repoUrl,
          branch,
          expectedCommit: commit,
          token,
          username: account.username,
        })
        if (!outcome.ok) {
          const message = normalizeError(outcome.error, [token]).message
          const error = errorInfo(pushErrorCode(message), message)
          create.error = error
          target.lastError = error
          await this.store.save()
          return { targetId: target.id, label: target.label, status: 'not_ready', error, commit }
        }
        create.pushedCommit = commit
        delete create.error
        delete target.lastError
        await this.store.save()
      }
      const verified = await finalizeCreatedRepo(account, token, repo, branch, create.visibility ?? 'private')
      create.status = 'ready'
      create.fullName = verified.fullName
      create.repoUrl = verified.repoUrl
      create.webUrl = verified.webUrl
      create.repoId = verified.repoId
      target.fullName = verified.fullName
      target.repoUrl = verified.repoUrl
      if (verified.webUrl) target.webUrl = verified.webUrl
      target.label = verified.fullName
      target.lastPushedCommit = commit
      delete create.error
      delete target.lastError
      await this.store.save()
      return { targetId: target.id, label: target.label, status: 'synced', commit }
    } catch (error) {
      const info = normalizeError(error, [token])
      const code = error instanceof ProviderError ? error.code : info.code
      const wrapped = errorInfo(code, info.message)
      create.error = wrapped
      target.lastError = wrapped
      await this.store.save()
      return { targetId: target.id, label: target.label, status: 'not_ready', error: wrapped, commit }
    }
  }

  async pushNow(payload: any): Promise<PushNowResult> {
    const project = this.findProject(requiredText(payload?.projectId, 'projectId'))
    const rawTargetIds: unknown[] = Array.isArray(payload?.targetIds) ? payload.targetIds : []
    const targetIds: string[] = [
      ...new Set(rawTargetIds.filter((id): id is string => typeof id === 'string' && id.length > 0)),
    ]
    if (targetIds.length === 0) throw fail('no_targets', 'Select at least one target to push')
    for (const id of targetIds) {
      const target = this.findTarget(project, id)
      if (!this.isAccountSelected(project, target.accountId)) {
        throw fail('account_not_selected', 'That repository’s Git account is not selected for this project')
      }
    }
    if (!project.activeBranch) throw fail('no_active_branch', 'Track a local branch before pushing')
    if (this.busy.has(project.id)) throw fail('busy', 'Auto Git is busy with this project; wait for it to finish')
    const info = await headInfo(project.root)
    if (!info.branch) throw fail('detached', 'HEAD is detached; check out the tracked branch first')
    if (info.branch !== project.activeBranch) throw fail('branch_mismatch', `Current branch is ${info.branch}, not the tracked branch ${project.activeBranch}`)
    if (!info.head) throw fail('no_head', 'This repository has no commit to push')
    const operation = await gitOperationInProgress(project.root)
    if (operation) throw fail('git_state', `Finish the in-progress ${operation} operation first`)
    const startedAt = new Date().toISOString()
    this.busy.set(project.id, 'pushing')
    let results: PushResult[]
    try {
      results = await this.pushTargets(project.id, project.activeBranch, targetIds, info.head, 'manual')
    } finally {
      this.busy.delete(project.id)
    }
    await this.appendHistory({
      id: randomId('h'),
      repoId: project.id,
      branch: project.activeBranch,
      startedAt,
      completedAt: new Date().toISOString(),
      status: 'manual_push',
      reason: results.every((item) => item.status === 'synced')
        ? 'Manual push completed'
        : 'Manual push finished with at least one target not synced',
      commit: info.head,
      pushes: results,
    })
    return { results, commit: info.head }
  }
}

export function createAutoGitService(ctx: any, options: { dataDir?: string } = {}): AutoGitService {
  return new AutoGitService(ctx, options)
}
