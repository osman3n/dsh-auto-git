import type {
  Account,
  ErrorInfo,
  HistoryRecord,
  ModelRef,
  Platform,
  Project,
  PushResult,
  RepoVisibility,
  Target,
} from './types'

export interface AccountView {
  id: string
  platform: Platform
  label: string
  serverUrl: string
  username: string
  origin?: 'local'
}

export interface SetupRepositoryResult extends AutoGitState {
  setup: {
    targetId: string
    repoUrl: string
    webUrl?: string
    branch: string
    commit: string
    status: 'synced' | 'not_ready'
    initialFiles: number
    autoCommitReady: boolean
    error?: ErrorInfo
  }
}

export interface ProjectView extends Project {}

export interface ModelChoice {
  provider: string
  providerName: string
  model: string
  name: string
  reasoningEfforts: {
    id: string
    name: string
    description?: string
  }[]
  defaultReasoningEffort?: string
}

export type EffectiveStatus =
  | 'off'
  | 'paused'
  | 'observing'
  | 'judging'
  | 'committing'
  | 'pushing'
  | 'action_required'
  | 'not_git'

export interface SelectedView {
  sessionId?: string
  projectId?: string
  root: string
  inGit: boolean
  forgotten?: boolean
  currentBranch: string | null
  head: string | null
  detached: boolean
  operation: string | null
  status: EffectiveStatus
  reasons: string[]
  warnings: string[]
  busyPhase?: 'judging' | 'committing' | 'pushing'
  modelConfigured: boolean
  modelAvailable: boolean
  canEnable: boolean
  enableBlock?: string
  canBind: boolean
  bindBlock?: string
  manualReady: boolean
  manualBlock?: string
}

export interface AutoGitState {
  masterEnabled: boolean
  model: ModelRef | null
  modelConfigured: boolean
  modelAvailable: boolean
  models: ModelChoice[]
  accounts: AccountView[]
  projects: ProjectView[]
  selected: SelectedView | null
  history: HistoryRecord[]
  historyTotal: number
}

export interface PushNowResult {
  results: PushResult[]
  commit: string
}

export interface AccountInputPayload {
  platform?: Platform
  label?: string
  serverUrl?: string
  username?: string
  token?: string
}

export interface TargetAddPayload {
  projectId?: string
  accountId?: string
  fullNames?: string[]
  genericUrls?: string[]
}

export interface CreateTargetPayload {
  projectId?: string
  accountId?: string
  name?: string
  autoPush?: boolean
  /** Visibility of the repository created on first push. Defaults to private. */
  visibility?: RepoVisibility
}

/** Pick where a project pushes through one of its selected accounts. */
export interface ChooseDestinationPayload {
  projectId?: string
  accountId?: string
  /** Existing repository, owner/name. */
  fullName?: string
  /** New repository created on first push. */
  createName?: string
  /** Visibility of the new repository. Defaults to private. */
  visibility?: RepoVisibility
  /** Explicit HTTPS remotes for a generic Git host. */
  genericUrls?: string[]
}

export interface PushNowPayload {
  projectId?: string
  targetIds?: string[]
}

export interface HistoryPayload {
  projectId?: string
  limit?: number
  offset?: number
}

export type { Target, HistoryRecord, PushResult }
