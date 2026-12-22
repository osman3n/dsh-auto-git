export type Platform = 'github' | 'gitlab' | 'gitea' | 'generic'
export type RepoVisibility = 'private' | 'public'

export interface ModelRef {
  provider: string
  model: string
  /** Optional per-call reasoning effort supported by the selected model. */
  reasoningEffort?: string
}

export interface ErrorInfo {
  code: string
  message: string
}

export interface Account {
  id: string
  platform: Platform
  label: string
  serverUrl: string
  username: string
  credentialId: string
  /** Accounts imported from a local CLI can refresh their own credential. */
  origin?: 'local'
}

export interface CreateState {
  enabled: true
  name: string
  status: 'pending' | 'created' | 'ready'
  /** Visibility requested when this repo was created. Older state defaults to private. */
  visibility?: RepoVisibility
  fullName?: string
  repoUrl?: string
  webUrl?: string
  repoId?: string | number
  pushedCommit?: string
  error?: ErrorInfo
}

export interface Target {
  id: string
  accountId: string
  label: string
  fullName?: string
  repoUrl: string
  webUrl?: string
  autoPush: boolean
  create?: CreateState
  lastPushedCommit?: string
  lastError?: ErrorInfo
}

export interface Project {
  id: string
  root: string
  enabled: boolean
  autoCommit: boolean
  autoPush: boolean
  activeBranch: string | null
  targets: Target[]
  /**
   * Accounts the user chose to use for this project. Undefined means every
   * account (the pre-selection default); an empty list means none.
   */
  accountIds?: string[]
}

export interface PluginState {
  version: 1
  masterEnabled: boolean
  model: ModelRef | null
  accounts: Account[]
  projects: Project[]
  /** Workspace roots the user explicitly forgot; they stay un-adopted until asked again. */
  dismissedRoots: string[]
}

export interface PushResult {
  targetId: string
  label: string
  status: 'synced' | 'failed' | 'cancelled' | 'not_ready'
  error?: ErrorInfo
  commit?: string
}

export type SkipCode =
  | 'not_valuable'
  | 'files_limit'
  | 'bytes_limit'
  | 'dirty_overlap'
  | 'sensitive'
  | 'binary'
  | 'large'
  | 'submodule'
  | 'changed'
  | 'branch'
  | 'git_state'
  | 'model_unavailable'
  | 'model_error'
  | 'aborted'
  | 'no_summary'
  | 'no_changes'
  | 'missing_identity'
  | 'head_moved'
  | 'auto_disabled'
  | 'fatal'

export interface HistoryRecord {
  id: string
  repoId: string
  branch: string
  sessionId?: string
  startedAt: string
  completedAt: string
  status: 'committed' | 'skipped' | 'commit_failed' | 'error' | 'manual_push'
  skip?: SkipCode
  reason?: string
  model?: ModelRef
  message?: string
  commit?: string
  files?: string[]
  pushes?: PushResult[]
}

export interface RepoInfo {
  fullName: string
  repoUrl: string
  webUrl?: string
  defaultBranch?: string
  repoId?: string | number
  private?: boolean
}

export interface AccountForm {
  platform?: Platform
  label?: string
  serverUrl?: string
  username?: string
  token?: string
}

export interface SetupRepositoryForm {
  sessionId?: string
  name?: string
  accountId?: string
  visibility?: RepoVisibility
  /** Initial branch for a newly created repository. Defaults to dev when omitted. */
  branch?: string
  autoCommit?: boolean
  autoPush?: boolean
}

export function errorInfo(code: string, message: string): ErrorInfo {
  return { code, message }
}

export function normalizeError(error: unknown, secrets: readonly string[] = []): ErrorInfo {
  let code = 'error'
  let message = error instanceof Error ? error.message : String(error)
  if (error && typeof error === 'object' && 'code' in error) {
    const candidate = String((error as { code?: unknown }).code ?? '')
    if (/^[a-z0-9_]+$/i.test(candidate)) code = candidate
  }
  message = message.replace(/^\[([a-z0-9_]+)\]\s*/i, (_, value: string) => {
    code = value
    return ''
  })
  for (const secret of secrets) {
    if (secret) message = message.split(secret).join('***')
  }
  return { code, message: message.slice(0, 1200) }
}

export function errorText(error: ErrorInfo): string {
  return `[${error.code}] ${error.message}`
}
