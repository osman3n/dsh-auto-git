import {
  Banner,
  Card,
  StatusPill,
  Toggle,
  blockText,
  codeText,
  errorText,
  formatTime,
  h,
  shortHash,
  statusLabel,
  statusTone,
  useEffect,
  useMemo,
  useState,
} from './ui'
import { RepositorySetupModal } from './setup'

const HIDDEN_WHEN_DISABLED = new Set(['auto_commit_off', 'model_missing', 'model_unavailable'])

function visibleReasons(selected: any, project: any): string[] {
  const reasons: string[] = Array.isArray(selected?.reasons) ? selected.reasons : []
  if (project?.enabled) return reasons
  return reasons.filter((code) => !HIDDEN_WHEN_DISABLED.has(code))
}

export function OverviewSection(props: any) {
  const { data, selected, project, t, busy, run, refresh, error, dismissError, setNotice, setProjectId } = props
  const [confirmForget, setConfirmForget] = useState(false)
  const [setupOpen, setSetupOpen] = useState(false)
  const projectId = project?.id || ''
  const working = Boolean(busy)

  useEffect(() => {
    setConfirmForget(false)
  }, [projectId])

  const setupDialog = setupOpen && selected
    ? h(RepositorySetupModal, {
        t,
        data,
        sessionId: selected.sessionId,
        root: selected.root || '',
        run,
        refresh,
        error,
        dismissError,
        busy,
        onClose: () => setSetupOpen(false),
        onProgress: (res: any) => {
          setSetupOpen(true)
          if (res?.selected?.projectId) setProjectId(res.selected.projectId)
        },
        onDone: (res: any) => {
          setSetupOpen(false)
          if (res?.selected?.projectId) setProjectId(res.selected.projectId)
          setNotice({
            kind: 'ok',
            text: t(res?.setup?.autoCommitReady === false ? 'repoSetupDoneNoModel' : 'repoSetupDone'),
          })
        },
      })
    : null

  if (!data.projects?.length && !selected) {
    return h(
      Card,
      { title: t('noProjectsTitle') },
      h('p', { className: 'ag-hint' }, t('noProjectsBody')),
      h('p', { className: 'ag-hint' }, t('openProjectHint')),
    )
  }

  if (!selected) {
    return h(
      Card,
      { title: t('chooseProjectTitle') },
      h('p', { className: 'ag-hint' }, t('chooseProjectBody')),
    )
  }

  if (selected.forgotten) {
    const adopt = async () => {
      const res = await run('adoptProject', { sessionId: selected.sessionId })
      if (res) {
        setProjectId(res.selected?.projectId || null)
        setNotice({ kind: 'ok', text: t('projectAdopted') })
      }
    }
    return h(
      Card,
      { title: t('forgottenTitle') },
      h('p', { className: 'ag-hint' }, t('forgottenBody')),
      h('p', { className: 'ag-hint ag-mono' }, selected.root || ''),
      h(
        'div',
        { className: 'ag-row' },
        h('button', { type: 'button', className: 'ag-btn ag-btn-primary', disabled: working, onClick: adopt }, t('adoptProject')),
      ),
    )
  }

  if (!selected.inGit) {
    return h(
      'div',
      null,
      h(
        Card,
        { title: t('notGitTitle') },
        h('p', { className: 'ag-hint' }, t('notGitBody')),
        h('p', { className: 'ag-hint ag-mono' }, selected.root || ''),
        h(
          'div',
          { className: 'ag-row', style: { marginTop: '12px' } },
          h(
            'button',
            {
              type: 'button',
              className: 'ag-btn ag-btn-primary',
              disabled: Boolean(busy),
              onClick: () => {
                if (typeof dismissError === 'function') dismissError()
                setSetupOpen(true)
              },
            },
            t('repoSetupOpen'),
          ),
        ),
      ),
      setupDialog,
    )
  }

  if (!project) {
    return h(
      Card,
      { title: t('chooseProjectTitle') },
      h('p', { className: 'ag-hint' }, t('chooseProjectBody')),
    )
  }

  const reasons = visibleReasons(selected, project)
  const warnings: string[] = Array.isArray(selected.warnings) ? selected.warnings : []
  const bindingNeeded = Boolean(project.activeBranch && selected.currentBranch !== project.activeBranch)
  const modelReady = Boolean(data.modelConfigured && data.modelAvailable)
  const canTurnCommitOn = project.enabled && modelReady && !working

  const toggleProject = async (next: boolean) => {
    const res = await run('toggleProject', { projectId: project.id, enabled: next })
    if (res && next && res.selected?.projectId === project.id) {
      setNotice(null)
    }
  }

  const bindCurrent = async () => {
    const res = await run('bindCurrentBranch', { projectId: project.id })
    if (res) setNotice(null)
  }

  const setOption = async (patch: any) => {
    const res = await run('setProjectOptions', { projectId: project.id, ...patch })
    if (res) setNotice(null)
  }

  const forget = async () => {
    const res = await run('removeProject', { projectId: project.id })
    if (res) {
      setConfirmForget(false)
      setProjectId(null)
      setNotice({ kind: 'ok', text: t('projectRemoved') })
    }
  }

  const masterRow = h(
    Card,
    null,
    h(
      'div',
      { className: 'ag-toggle-row' },
      h(
        'div',
        { className: 'ag-toggle-copy' },
        h('div', { className: 'ag-label' }, t('master')),
        h('p', { className: 'ag-hint' }, t('masterHint')),
        !data.masterEnabled ? h('p', { className: 'ag-hint' }, t('masterOff')) : null,
      ),
      h(Toggle, {
        checked: Boolean(data.masterEnabled),
        disabled: working,
        label: t('master'),
        onChange: async (next: boolean) => {
          const res = await run('setMaster', { enabled: next })
          if (res) setNotice(null)
        },
      }),
    ),
  )

  const projectCard = h(
    Card,
    {
      title: t('projectControl'),
      actions: h(StatusPill, { status: selected.status, t }),
    },
    h(
      'div',
      { className: 'ag-grid-3' },
      h(
        'div',
        { className: 'ag-stat' },
        h('div', { className: 'ag-stat-label' }, t('trackedBranch')),
        h('div', { className: 'ag-stat-value' }, h('code', { className: 'ag-mono' }, project.activeBranch || t('notOnBranch'))),
      ),
      h(
        'div',
        { className: 'ag-stat' },
        h('div', { className: 'ag-stat-label' }, t('currentBranch')),
        h('div', { className: 'ag-stat-value' }, selected.currentBranch || (selected.detached ? t('detachedLabel') : '—')),
      ),
      h(
        'div',
        { className: 'ag-stat' },
        h('div', { className: 'ag-stat-label' }, t('headCommit')),
        h('div', { className: 'ag-stat-value' }, selected.head ? h('code', { className: 'ag-mono' }, shortHash(selected.head)) : t('noHeadYet')),
      ),
    ),
    h(
      'div',
      { className: 'ag-callout ag-callout-info' },
      h('div', { className: 'ag-callout-main' }, t('oneBranchHint')),
    ),
    bindingNeeded
      ? h(
          'div',
          { className: 'ag-callout ag-callout-warn' },
          h(
            'div',
            { className: 'ag-callout-main' },
            selected.bindBlock
              ? `${t('bindBlocked')}${blockText(t, selected.bindBlock)}`
              : codeText(t, 'reason_', 'branch_mismatch', t('oneBranchHint')),
          ),
          selected.canBind && !working
            ? h('button', { type: 'button', className: 'ag-btn ag-btn-sm ag-btn-primary', onClick: bindCurrent }, t('bindBranch'))
            : null,
        )
      : null,
    h(
      'div',
      { className: 'ag-toggle-row', style: { marginTop: '12px' } },
      h(
        'div',
        { className: 'ag-toggle-copy' },
        h('div', { className: 'ag-label' }, project.enabled ? t('disableProject') : t('enableProject')),
        !project.enabled && selected.enableBlock && !selected.canEnable
          ? h('p', { className: 'ag-hint' }, `${t('enableBlocked')}${blockText(t, selected.enableBlock)}`)
          : h('p', { className: 'ag-hint' }, t('oneBranchHint')),
      ),
      h(Toggle, {
        checked: Boolean(project.enabled),
        disabled: working || (!project.enabled && !selected.canEnable),
        label: project.enabled ? t('disableProject') : t('enableProject'),
        onChange: toggleProject,
      }),
    ),
    reasons.length > 0
      ? h(
          'div',
          { className: 'ag-callout ag-callout-warn' },
          h(
            'div',
            { className: 'ag-callout-main' },
            h('div', { className: 'ag-callout-title' }, t('needsAttention')),
            h(
              'ul',
              { className: 'ag-reason-list' },
              reasons.map((code) => h('li', { key: code }, codeText(t, 'reason_', code, code))),
            ),
          ),
        )
      : null,
    warnings.length > 0
      ? h(
          'div',
          { className: 'ag-callout' },
          h(
            'div',
            { className: 'ag-callout-main' },
            h('div', { className: 'ag-callout-title' }, t('warnings')),
            h(
              'ul',
              { className: 'ag-reason-list' },
              warnings.map((code) => h('li', { key: code }, codeText(t, 'warning_', code, code))),
            ),
          ),
        )
      : null,
  )

  const optionsCard = h(
    Card,
    { title: project.label || t('projectControl') },
    !project.enabled ? h('p', { className: 'ag-hint ag-hint-block' }, t('projectDisabled')) : null,
    h(
      'div',
      { className: 'ag-toggle-row' },
      h(
        'div',
        { className: 'ag-toggle-copy' },
        h('div', { className: 'ag-label' }, t('autoCommit')),
        h(
          'p',
          { className: 'ag-hint' },
          project.enabled && !modelReady ? t('autoCommitNeedsModel') : t('autoCommitHint'),
        ),
      ),
      h(Toggle, {
        checked: Boolean(project.autoCommit),
        disabled: !project.enabled || working || (!project.autoCommit && !canTurnCommitOn),
        label: t('autoCommit'),
        onChange: (next: boolean) => setOption({ autoCommit: next }),
      }),
    ),
    h(
      'div',
      { className: 'ag-toggle-row' },
      h(
        'div',
        { className: 'ag-toggle-copy' },
        h('div', { className: 'ag-label' }, t('autoPush')),
        h('p', { className: 'ag-hint' }, t('autoPushHint')),
      ),
      h(Toggle, {
        checked: Boolean(project.autoPush),
        disabled: !project.enabled || working,
        label: t('autoPush'),
        onChange: (next: boolean) => setOption({ autoPush: next }),
      }),
    ),
  )

  const dangerCard = h(
    Card,
    null,
    confirmForget
      ? h(
          'div',
          { className: 'ag-inline-row', style: { justifyContent: 'space-between' } },
          h('span', { className: 'ag-hint' }, t('removeProjectConfirm')),
          h(
            'div',
            { className: 'ag-inline-row' },
            h('button', { type: 'button', className: 'ag-btn ag-btn-sm', disabled: working, onClick: () => setConfirmForget(false) }, t('cancel')),
            h('button', { type: 'button', className: 'ag-btn ag-btn-sm ag-btn-danger', disabled: working, onClick: forget }, t('confirm')),
          ),
        )
      : h(
          'div',
          { className: 'ag-inline-row', style: { justifyContent: 'flex-end' } },
          h('button', { type: 'button', className: 'ag-link ag-danger-link', disabled: working, onClick: () => setConfirmForget(true) }, t('removeProject')),
        ),
  )

  return h('div', { className: 'ag-stack' }, masterRow, projectCard, optionsCard, dangerCard, setupDialog)
}

export function ModelSection(props: any) {
  const { data, selected, project, t, busy, run, refresh, setNotice, compact } = props
  const [fetchingModels, setFetchingModels] = useState(false)
  const working = Boolean(busy)
  const selectedIndex = data.models.findIndex(
    (choice: any) => data.model && choice.provider === data.model.provider && choice.model === data.model.model,
  )
  const value = selectedIndex >= 0 ? String(selectedIndex) : ''
  const selectedChoice = selectedIndex >= 0 ? data.models[selectedIndex] : null
  const efforts: any[] = Array.isArray(selectedChoice?.reasoningEfforts)
    ? selectedChoice.reasoningEfforts.filter((item: any) => item && typeof item.id === 'string' && item.id)
    : []
  const currentEffort = typeof data.model?.reasoningEffort === 'string' ? data.model.reasoningEffort : ''
  const effortValue = efforts.some((item: any) => item.id === currentEffort) ? currentEffort : ''

  const saveModel = async (choice: any, reasoningEffort: string, autoEnable: boolean): Promise<boolean> => {
    const res = await run('setModel', {
      provider: choice.provider,
      model: choice.model,
      ...(reasoningEffort ? { reasoningEffort } : {}),
    })
    if (!res) return false
    if (autoEnable) {
      const targetProject = res.selected?.projectId
        ? res.projects.find((item: any) => item.id === res.selected.projectId)
        : null
      if (targetProject && targetProject.enabled && !targetProject.autoCommit && res.modelAvailable) {
        const enabled = await run('setProjectOptions', { projectId: targetProject.id, autoCommit: true })
        if (enabled) {
          setNotice({ kind: 'ok', text: t('modelAutoCommitOn') })
          return true
        }
      }
    }
    setNotice({ kind: 'ok', text: t('modelSaved') })
    return true
  }

  const pick = async (event: any) => {
    const index = Number(event.target.value)
    if (!Number.isInteger(index) || !data.models[index]) return
    const choice = data.models[index]
    const preferred = typeof choice.defaultReasoningEffort === 'string' ? choice.defaultReasoningEffort : ''
    const modelEfforts: any[] = Array.isArray(choice.reasoningEfforts) ? choice.reasoningEfforts : []
    const nextEffort = modelEfforts.some((item: any) => item.id === preferred) ? preferred : ''
    await saveModel(choice, nextEffort, true)
  }

  const pickEffort = async (event: any) => {
    if (!selectedChoice || !data.model) return
    const next = typeof event.target.value === 'string' ? event.target.value : ''
    if (next && !efforts.some((item: any) => item.id === next)) return
    await saveModel(data.model, next, false)
  }

  // getState re-lists the providers and models, so refreshing the state is a
  // real fetch of the current model list rather than a cached view.
  const fetchModels = async () => {
    if (working || fetchingModels || typeof refresh !== 'function') return
    setFetchingModels(true)
    try {
      await refresh()
    } finally {
      setFetchingModels(false)
    }
  }

  return h(
    Card,
    {
      title: t('modelTitle'),
      desc: t('modelDescription'),
      className: compact ? 'ag-quick-card' : undefined,
      actions: h(
        'button',
        {
          type: 'button',
          className: 'ag-btn ag-btn-sm',
          disabled: working || fetchingModels,
          title: t('modelFetchHint'),
          'aria-label': t('modelFetchAria'),
          onClick: () => void fetchModels(),
        },
        fetchingModels ? t('fetching') : t('fetch'),
      ),
    },
    data.modelConfigured && data.modelAvailable
      ? null
      : h(Banner, {
          kind: 'info',
          text: !data.modelConfigured ? t('modelMissingNotice') : t('modelUnavailableNotice'),
        }),
    h('div', { className: 'ag-divider' }),
    h(
      'div',
      { className: 'ag-field' },
      h('label', { className: 'ag-field-label', htmlFor: 'ag-model-select' }, t('modelSelectLabel')),
      h(
        'select',
        {
          id: 'ag-model-select',
          className: 'ag-select',
          value,
          disabled: working || data.models.length === 0,
          onChange: pick,
        },
        h('option', { value: '' }, data.models.length === 0 ? t('modelNoModelsTitle') : t('modelPlaceholder')),
        data.models.map((choice: any, index: number) =>
          h(
            'option',
            { key: `${choice.provider}\u0000${choice.model}`, value: String(index) },
            `${choice.providerName} — ${choice.name}${choice.name !== choice.model ? ` (${choice.model})` : ''}`,
          ),
        ),
      ),
      h(
        'p',
        { className: 'ag-hint' },
        data.model
          ? `${t('modelCurrent')}${data.model.provider} / ${data.model.model}${currentEffort ? ` · ${currentEffort}` : ''}${data.modelConfigured && !data.modelAvailable ? ' — ' + t('modelUnavailableNotice') : ''}`
          : t('modelCurrentNone'),
      ),
      selectedChoice && efforts.length > 0
        ? h(
            'div',
            { className: 'ag-field', style: { marginTop: '10px' } },
            h('label', { className: 'ag-field-label', htmlFor: 'ag-model-effort-select' }, t('modelEffortLabel')),
            h(
              'select',
              {
                id: 'ag-model-effort-select',
                className: 'ag-select',
                value: effortValue,
                disabled: working,
                onChange: pickEffort,
              },
              h('option', { value: '' }, t('modelEffortDefault')),
              efforts.map((item: any) => h('option', { key: item.id, value: item.id }, item.name || item.id)),
            ),
            h('p', { className: 'ag-hint' }, t('modelEffortHint')),
          )
        : null,
    ),
    data.models.length === 0
      ? h(
          'div',
          { className: 'ag-empty', style: { marginTop: '12px', textAlign: 'left' } },
          h('div', { style: { fontWeight: 600, marginBottom: '3px' } }, t('modelNoModelsTitle')),
          h('div', {}, t('modelNoModelsBody')),
        )
      : null,
    h('div', { className: 'ag-callout ag-callout-info' }, h('div', { className: 'ag-callout-main' }, t('modelPrivNote'))),
  )
}

function PushResultView(props: any) {
  const { result, t } = props
  const tone = result.status === 'synced' ? 'success' : result.status === 'failed' || result.status === 'not_ready' ? 'error' : 'warn'
  const label = codeText(t, 'pushResult_', result.status, result.status)
  return h(
    'div',
    { className: 'ag-push-result' },
    h(
      'div',
      { className: 'ag-push-result-main' },
      h('strong', null, result.label || result.targetId || ''),
      result.error ? h('div', { className: 'ag-inline-error' }, errorText(t, result.error)) : null,
    ),
    h('span', { className: 'ag-pill', 'data-tone': tone }, label),
  )
}

function ActivityItem(props: any) {
  const { record, t } = props
  const files: string[] = Array.isArray(record.files) ? record.files : []
  const pushes: any[] = Array.isArray(record.pushes) ? record.pushes : []
  return h(
    'div',
    { className: 'ag-activity-item' },
    h(
      'div',
      { className: 'ag-activity-head' },
      h('span', { className: 'ag-pill', 'data-tone': statusTone(record.status) }, codeText(t, 'activityStatus_', record.status, record.status)),
      record.branch ? h('span', { className: 'ag-history-branch' }, record.branch) : null,
      record.model
        ? h('span', { className: 'ag-tag' }, `${record.model.provider}/${record.model.model}${record.model.reasoningEffort ? ` · ${record.model.reasoningEffort}` : ''}`)
        : null,
      h('span', { className: 'ag-activity-time' }, formatTime(record.completedAt || record.startedAt)),
    ),
    record.skip
      ? h('div', { className: 'ag-activity-reason' }, h('strong', null, codeText(t, 'skip_', record.skip, record.skip)), record.reason ? ` — ${record.reason}` : '')
      : record.reason
        ? h('div', { className: 'ag-activity-reason' }, record.reason)
        : null,
    record.commit
      ? h(
          'div',
          { className: 'ag-commit-line' },
          h('code', null, shortHash(record.commit)),
          record.message ? h('span', null, record.message) : null,
        )
      : record.message && record.status === 'commit_failed'
        ? h('div', { className: 'ag-commit-line' }, h('span', null, record.message))
        : null,
    files.length > 0
      ? h(
          'details',
          { className: 'ag-details' },
          h('summary', null, `${t('filesChanged')} (${files.length})`),
          h('ul', null, files.map((file, index) => h('li', { key: `${file}-${index}` }, file))),
        )
      : null,
    pushes.length > 0
      ? h(
          'div',
          { className: 'ag-push-results' },
          h('div', { className: 'ag-hint', style: { fontWeight: 600 } }, t('pushOutcomes')),
          pushes.map((result, index) => h(PushResultView, { key: `${result.targetId || 'push'}-${index}`, result, t })),
        )
      : null,
  )
}

export function ActivitySection(props: any) {
  const { data, selected, t, busy, run, refresh } = props
  const projectId = selected?.projectId || ''
  const [extra, setExtra] = useState<any[]>([])
  const [errorNote, setErrorNote] = useState('')
  const working = Boolean(busy)

  useEffect(() => {
    setExtra([])
    setErrorNote('')
  }, [projectId])

  const records = useMemo(() => {
    const base: any[] = Array.isArray(data.history) ? data.history : []
    const seen = new Set(base.map((record: any) => record.id))
    return [...base, ...extra.filter((record: any) => !seen.has(record.id))]
  }, [data.history, extra])

  if (!projectId) {
    return h(Card, { title: t('activityTitle'), desc: t('activityDesc') }, h('div', { className: 'ag-empty' }, t('chooseProjectTitle')))
  }

  const loadMore = async () => {
    setErrorNote('')
    const res = await run('history', { projectId, limit: 100, offset: records.length })
    if (res) {
      setExtra((previous) => {
        const seen = new Set(previous.map((record: any) => record.id))
        const add = (Array.isArray(res.items) ? res.items : []).filter((record: any) => !seen.has(record.id))
        return [...previous, ...add]
      })
    } else {
      setErrorNote(t('err_unknown'))
    }
  }

  return h(
    Card,
    {
      title: t('activityTitle'),
      desc: t('activityDesc'),
      actions: h('button', { type: 'button', className: 'ag-btn ag-btn-sm', disabled: working, onClick: () => { void refresh() } }, t('refresh')),
    },
    records.length === 0
      ? h('div', { className: 'ag-empty' }, t('activityEmpty'))
      : h(
          'div',
          { className: 'ag-list' },
          records.map((record: any, index: number) => h(ActivityItem, { key: record.id || index, record, t })),
        ),
    errorNote ? h('div', { className: 'ag-inline-error', style: { marginTop: '8px' } }, errorNote) : null,
    data.historyTotal > records.length
      ? h(
          'div',
          { className: 'ag-actions-row' },
          h('button', { type: 'button', className: 'ag-btn ag-btn-sm', disabled: working, onClick: loadMore }, working ? t('refreshing') : t('loadMore')),
        )
      : null,
  )
}
