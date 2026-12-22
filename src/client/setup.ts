import {
  Banner,
  PLATFORMS,
  basename,
  codeText,
  errorText,
  h,
  useEffect,
  useRef,
  useState,
} from './ui'

const ReactDOM: any = require('react-dom')

const SERVER_PLACEHOLDERS: Record<string, string> = {
  github: 'serverUrlPlaceholderGitHub',
  gitlab: 'serverUrlPlaceholderGitLab',
  gitea: 'serverUrlPlaceholderGitea',
}

function validRepoName(value: string): boolean {
  return /^[A-Za-z0-9._-]{1,80}$/.test(value) && !/\.git$/i.test(value) && !/^\.+$/.test(value)
}

function modelKeyFor(choice: any): string {
  return choice ? `${String(choice.provider)}\u0000${String(choice.model)}` : ''
}

const BRANCH_SUGGESTIONS = ['dev', 'main', 'master']

function validBranchName(value: string): boolean {
  if (!value || value.length > 200) return false
  if (!/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(value)) return false
  if (value.includes('..') || value.includes('//') || value.endsWith('/') || value.endsWith('.') || value.endsWith('.lock')) return false
  return value.split('/').every((part) => Boolean(part) && !part.startsWith('.') && !part.endsWith('.lock'))
}

function reasoningEffortsFor(choice: any): any[] {
  return Array.isArray(choice?.reasoningEfforts)
    ? choice.reasoningEfforts.filter((effort: any) => effort && typeof effort.id === 'string' && effort.id)
    : []
}

function defaultEffortFor(choice: any): string {
  const efforts = reasoningEffortsFor(choice)
  const preferred = typeof choice?.defaultReasoningEffort === 'string' ? choice.defaultReasoningEffort : ''
  return efforts.some((effort: any) => effort.id === preferred) ? preferred : ''
}

function accountOptionLabel(account: any): string {
  const label = String(account?.label || '').trim()
  const username = String(account?.username || '').trim()
  if (label && username && label.toLowerCase() !== username.toLowerCase()) return `${label} · ${username}`
  return label || username || String(account?.platform || 'Git')
}

export function suggestRepoName(root: any): string {
  let name = basename(root)
  try {
    name = name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  } catch {
    // Keep the original folder name on older runtimes.
  }
  const cleaned = name
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, 80)
  return cleaned || 'dsh-project'
}

export function ModalShell(props: any) {
  const { t, title, desc, onClose, children, wide, top, escapeEnabled = true } = props
  useEffect(() => {
    if (!escapeEnabled) return undefined
    const onKeyDown = (event: any) => {
      if (event?.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [escapeEnabled, onClose])

  const dialog = h(
    'div',
    {
      className: top ? 'ag-modal-backdrop ag-modal-backdrop-top' : 'ag-modal-backdrop',
      onMouseDown: (event: any) => {
        if (event.target === event.currentTarget) onClose()
      },
    },
    h(
      'section',
      {
        className: `ag-modal${wide ? ' ag-modal-wide' : ''}`,
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': title,
      },
      h(
        'div',
        { className: 'ag-modal-head' },
        h(
          'div',
          { style: { minWidth: 0 } },
          h('h3', { className: 'ag-modal-title' }, title),
          desc ? h('p', { className: 'ag-modal-desc' }, desc) : null,
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'ag-modal-close',
            onClick: onClose,
            'aria-label': t('closeDialog'),
          },
          '×',
        ),
      ),
      h('div', { className: 'ag-modal-body' }, children),
    ),
  )
  return typeof document !== 'undefined' && ReactDOM?.createPortal
    ? ReactDOM.createPortal(dialog, document.body)
    : dialog
}

function AddAccountDialog(props: any) {
  const { t, busy, run, error, dismissError, onClose, onAdded } = props
  const [platform, setPlatform] = useState('github')
  const [label, setLabel] = useState('')
  const [serverUrl, setServerUrl] = useState('')
  const [username, setUsername] = useState('')
  const [token, setToken] = useState('')
  const generic = platform === 'generic'
  const canSubmit = !busy && Boolean(token.trim()) && (!generic || Boolean(username.trim()))
  const close = () => {
    if (!busy) onClose()
  }

  const submit = async (event: any) => {
    event.preventDefault()
    if (!canSubmit) return
    if (typeof dismissError === 'function') dismissError()
    const res = await run('addAccount', {
      platform,
      label: label.trim(),
      serverUrl: serverUrl.trim(),
      username: username.trim(),
      token,
    })
    if (!res) return
    const accounts: any[] = Array.isArray(res.accounts) ? res.accounts : []
    const added = accounts[accounts.length - 1]
    if (added?.id) onAdded(added.id)
  }

  return h(
    ModalShell,
    {
      t,
      title: t('addAccount'),
      desc: t('repoSetupAccountDesc'),
      onClose: close,
      top: true,
      escapeEnabled: !busy,
    },
    error
      ? h(Banner, {
          kind: 'error',
          text: errorText(t, error),
          onDismiss: dismissError,
          dismissLabel: t('dismiss'),
        })
      : null,
    h(
      'form',
      { className: 'ag-form', onSubmit: submit },
      h(
        'div',
        { className: 'ag-form-grid' },
        h(
          'div',
          { className: 'ag-field' },
          h('label', { className: 'ag-field-label', htmlFor: 'ag-onboard-account-platform' }, t('platform')),
          h(
            'select',
            {
              id: 'ag-onboard-account-platform',
              className: 'ag-select',
              value: platform,
              disabled: Boolean(busy),
              autoFocus: true,
              onChange: (event: any) => {
                const next = event.target.value
                setPlatform(next)
                setServerUrl('')
                setUsername('')
                if (typeof dismissError === 'function') dismissError()
              },
            },
            PLATFORMS.map((item) => h('option', { key: item.id, value: item.id }, t(item.labelKey))),
          ),
        ),
        h(
          'div',
          { className: 'ag-field' },
          h('label', { className: 'ag-field-label', htmlFor: 'ag-onboard-account-label' }, t('accountLabel')),
          h('input', {
            id: 'ag-onboard-account-label',
            className: 'ag-input',
            type: 'text',
            autoComplete: 'off',
            placeholder: t('accountLabel'),
            value: label,
            disabled: Boolean(busy),
            onChange: (event: any) => setLabel(event.target.value),
          }),
        ),
        !generic
          ? h(
              'div',
              { className: 'ag-field', style: { gridColumn: '1 / -1' } },
              h('label', { className: 'ag-field-label', htmlFor: 'ag-onboard-account-url' }, t('serverUrl')),
              h('input', {
                id: 'ag-onboard-account-url',
                className: 'ag-input',
                type: 'url',
                autoComplete: 'off',
                spellCheck: false,
                placeholder: codeText(t, '', SERVER_PLACEHOLDERS[platform] || '', 'https://'),
                value: serverUrl,
                disabled: Boolean(busy),
                onChange: (event: any) => setServerUrl(event.target.value),
              }),
              h('p', { className: 'ag-hint' }, t('serverUrlHint')),
            )
          : null,
        h(
          'div',
          { className: 'ag-field' },
          h(
            'label',
            { className: 'ag-field-label', htmlFor: 'ag-onboard-account-username' },
            generic ? t('username') : t('usernameOptional'),
          ),
          h('input', {
            id: 'ag-onboard-account-username',
            className: 'ag-input',
            type: 'text',
            autoComplete: 'off',
            spellCheck: false,
            placeholder: generic ? t('username') : t('usernameOptional'),
            value: username,
            disabled: Boolean(busy),
            onChange: (event: any) => setUsername(event.target.value),
          }),
        ),
        h(
          'div',
          { className: 'ag-field' },
          h('label', { className: 'ag-field-label', htmlFor: 'ag-onboard-account-token' }, t('token')),
          h('input', {
            id: 'ag-onboard-account-token',
            className: 'ag-input',
            type: 'password',
            autoComplete: 'off',
            spellCheck: false,
            placeholder: t('tokenPlaceholder'),
            value: token,
            disabled: Boolean(busy),
            onChange: (event: any) => {
              setToken(event.target.value)
              if (typeof dismissError === 'function') dismissError()
            },
          }),
        ),
      ),
      h('p', { className: 'ag-hint' }, codeText(t, '', `accountTokenHelp_${platform}`, '')),
      generic ? h('p', { className: 'ag-hint' }, t('usernameHintGeneric')) : null,
      h('p', { className: 'ag-hint' }, t('accountTokenHint')),
      h(
        'div',
        { className: 'ag-modal-actions' },
        h('button', { type: 'button', className: 'ag-btn', disabled: Boolean(busy), onClick: close }, t('cancel')),
        h(
          'button',
          { type: 'submit', className: 'ag-btn ag-btn-primary', disabled: !canSubmit },
          busy ? t('addingAccount') : t('addAccountButton'),
        ),
      ),
    ),
  )
}

export function RepositorySetupModal(props: any) {
  const {
    t,
    data,
    sessionId,
    root,
    run,
    refresh,
    error,
    dismissError,
    onClose,
    onProgress,
    onDone,
    busy: remoteBusy,
  } = props
  const accounts: any[] = Array.isArray(data?.accounts) ? data.accounts : []
  const models: any[] = Array.isArray(data?.models) ? data.models : []
  const [name, setName] = useState(() => suggestRepoName(root))
  const [visibility, setVisibility] = useState<'private' | 'public'>('private')
  const [accountId, setAccountId] = useState('')
  const [branch, setBranch] = useState('dev')
  const initialModelForEffort = models.find((choice: any) => choice && data?.model && choice.provider === data.model.provider && choice.model === data.model.model) || null
  const [effort, setEffort] = useState(() => {
    const stored = typeof data?.model?.reasoningEffort === 'string' ? data.model.reasoningEffort : ''
    const efforts = reasoningEffortsFor(initialModelForEffort)
    return stored && efforts.some((item: any) => item.id === stored) ? stored : defaultEffortFor(initialModelForEffort)
  })
  const [modelChoice, setModelChoice] = useState(() => {
    const current = data?.model
    const match = models.find((choice: any) => choice && current && choice.provider === current.provider && choice.model === current.model)
    return modelKeyFor(match)
  })
  const [addOpen, setAddOpen] = useState(false)
  const [working, setWorking] = useState(false)
  const [localSyncing, setLocalSyncing] = useState(true)
  const [localError, setLocalError] = useState<any>(null)
  const [pending, setPending] = useState<any>(null)
  const localRequested = useRef(false)
  const trimmedName = name.trim()
  const nameValid = validRepoName(trimmedName)
  const trimmedBranch = branch.trim()
  const branchValid = validBranchName(trimmedBranch)
  const busy = Boolean(working)
  const chosenModel = models.find((choice: any) => modelKeyFor(choice) === modelChoice) || null
  const efforts = reasoningEffortsFor(chosenModel)
  const effortSupported = efforts.some((item: any) => item.id === effort)
  const selectedModelIndex = chosenModel
    ? models.findIndex((choice: any) => modelKeyFor(choice) === modelChoice)
    : -1

  useEffect(() => {
    if (localRequested.current) return undefined
    localRequested.current = true
    let alive = true
    void (async () => {
      try {
        if (typeof run === 'function') await run('refreshLocalAccounts', { sessionId })
      } catch {
        // Local discovery is best-effort; the manual Add account path remains.
      } finally {
        if (alive) setLocalSyncing(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [run, sessionId])

  useEffect(() => {
    if (accounts.length === 0) {
      if (accountId) setAccountId('')
    } else if (!accountId || !accounts.some((account: any) => account.id === accountId)) {
      setAccountId(accounts[0].id)
    }
  }, [accounts, accountId])

  const clearError = () => {
    setLocalError(null)
    if (typeof dismissError === 'function') dismissError()
  }

  const close = () => {
    if (busy) return
    if (typeof dismissError === 'function') dismissError()
    onClose()
  }

  const submit = async (event: any) => {
    event.preventDefault()
    if (busy) return
    clearError()
    if (!sessionId) {
      setLocalError({ code: 'no_session', message: 'This chat does not have a live workspace to set up' })
      return
    }
    if (!nameValid || !branchValid || !accountId) return
    setWorking(true)
    const currentModel = data?.model
    const desiredEffort = effortSupported ? effort : ''
    const currentEffort = typeof currentModel?.reasoningEffort === 'string' ? currentModel.reasoningEffort : ''
    if (
      chosenModel &&
      (!currentModel ||
        currentModel.provider !== chosenModel.provider ||
        currentModel.model !== chosenModel.model ||
        currentEffort !== desiredEffort)
    ) {
      const modeled = await run('setModel', {
        provider: chosenModel.provider,
        model: chosenModel.model,
        ...(desiredEffort ? { reasoningEffort: desiredEffort } : {}),
      })
      if (!modeled) {
        setWorking(false)
        return
      }
    }
    const res = await run('setupRepository', {
      sessionId,
      name: trimmedName,
      visibility,
      accountId,
      branch: trimmedBranch,
    })
    setWorking(false)
    if (!res) return
    if (res.setup?.status === 'synced') {
      if (typeof refresh === 'function') await refresh()
      if (typeof onDone === 'function') onDone(res)
      return
    }
    const next = {
      projectId: res.selected?.projectId || res.setup?.projectId,
      targetId: res.setup?.targetId,
      error: res.setup?.error || {
        code: 'setup_push_failed',
        message: 'The repository is ready locally, but its first push did not finish',
      },
    }
    setPending(next)
    if (typeof onProgress === 'function') onProgress(res)
  }

  const retryPush = async () => {
    if (busy || !pending?.projectId || !pending?.targetId) return
    if (typeof dismissError === 'function') dismissError()
    setLocalError(null)
    setWorking(true)
    const res = await run('pushNow', { projectId: pending.projectId, targetIds: [pending.targetId] })
    setWorking(false)
    if (!res) return
    const result: any = Array.isArray(res.results) ? res.results[0] : null
    if (result?.status === 'synced') {
      if (typeof refresh === 'function') await refresh()
      if (typeof onDone === 'function') onDone(res)
      return
    }
    setPending({
      ...pending,
      error: result?.error || { code: result?.status || 'push_failed', message: 'The first push is still not complete' },
    })
    if (typeof refresh === 'function') await refresh()
  }

  const shownError = localError || error

  if (pending) {
    return h(
      ModalShell,
      { t, title: t('repoSetupPartialTitle'), desc: t('repoSetupPartialDesc'), onClose: close, wide: true, escapeEnabled: !busy },
      shownError ? h(Banner, { kind: 'error', text: errorText(t, shownError) }) : null,
      pending.error ? h(Banner, { kind: 'error', text: errorText(t, pending.error) }) : null,
      h('p', { className: 'ag-hint' }, t('repoSetupPartialHint')),
      h('p', { className: 'ag-hint ag-mono' }, root || ''),
      h(
        'div',
        { className: 'ag-modal-actions' },
        h('button', { type: 'button', className: 'ag-btn', disabled: busy, onClick: close }, t('close')),
        h(
          'button',
          { type: 'button', className: 'ag-btn ag-btn-primary', disabled: busy, onClick: retryPush },
          busy ? t('pushSending') : t('repoSetupRetryPush'),
        ),
      ),
    )
  }

  return h(
    ModalShell,
    {
      t,
      title: t('repoSetupTitle'),
      desc: t('repoSetupDesc'),
      onClose: close,
      wide: true,
      escapeEnabled: !busy && !addOpen,
    },
    shownError
      ? h(Banner, {
          kind: 'error',
          text: errorText(t, shownError),
          onDismiss: clearError,
          dismissLabel: t('dismiss'),
        })
      : null,
    h(
      'form',
      { className: 'ag-form ag-setup-form', onSubmit: submit },
      h(
        'div',
        { className: 'ag-field' },
        h('label', { className: 'ag-field-label', htmlFor: 'ag-onboard-repo-name' }, t('repoName')),
        h('input', {
          id: 'ag-onboard-repo-name',
          className: 'ag-input',
          type: 'text',
          autoComplete: 'off',
          spellCheck: false,
          autoFocus: true,
          maxLength: 80,
          value: name,
          disabled: busy,
          placeholder: t('repoName'),
          onChange: (event: any) => {
            setName(event.target.value)
            clearError()
          },
        }),
        h('p', { className: 'ag-hint ag-mono' }, t('repoNamePreview').replace('{name}', trimmedName || t('repoName'))),
      ),
      h(
        'div',
        { className: 'ag-field' },
        h('label', { className: 'ag-field-label', htmlFor: 'ag-onboard-repo-branch' }, t('repoBranch')),
        h('input', {
          id: 'ag-onboard-repo-branch',
          className: 'ag-input',
          type: 'text',
          list: 'ag-onboard-branch-suggestions',
          autoComplete: 'off',
          spellCheck: false,
          maxLength: 200,
          value: branch,
          disabled: busy,
          placeholder: t('repoBranchPlaceholder'),
          onChange: (event: any) => {
            setBranch(event.target.value)
            clearError()
          },
        }),
        h(
          'datalist',
          { id: 'ag-onboard-branch-suggestions' },
          BRANCH_SUGGESTIONS.map((value) => h('option', { key: value, value })),
        ),
        h(
          'p',
          { className: branchValid ? 'ag-hint' : 'ag-inline-error' },
          branchValid ? t('repoBranchHint') : t('repoBranchInvalid'),
        ),
      ),
      h(
        'fieldset',
        { className: 'ag-fieldset' },
        h('legend', { className: 'ag-field-label' }, t('repoVisibility')),
        h(
          'div',
          { className: 'ag-visibility-grid', role: 'radiogroup', 'aria-label': t('repoVisibility') },
          h(
            'label',
            { className: `ag-visibility-option${visibility === 'private' ? ' ag-visibility-selected' : ''}` },
            h('input', {
              type: 'radio',
              name: 'ag-onboard-visibility',
              value: 'private',
              checked: visibility === 'private',
              disabled: busy,
              onChange: () => {
                setVisibility('private')
                clearError()
              },
            }),
            h(
              'span',
              null,
              h('strong', null, t('repoPrivate')),
            ),
          ),
          h(
            'label',
            { className: `ag-visibility-option${visibility === 'public' ? ' ag-visibility-selected' : ''}` },
            h('input', {
              type: 'radio',
              name: 'ag-onboard-visibility',
              value: 'public',
              checked: visibility === 'public',
              disabled: busy,
              onChange: () => {
                setVisibility('public')
                clearError()
              },
            }),
            h(
              'span',
              null,
              h('strong', null, t('repoPublic')),
            ),
          ),
        ),
      ),
      h(
        'div',
        { className: 'ag-field' },
        h('label', { className: 'ag-field-label', htmlFor: 'ag-onboard-repo-account' }, t('repoAccount')),
        h(
          'div',
          { className: 'ag-inline-row ag-account-pick-row' },
          h(
            'select',
            {
              id: 'ag-onboard-repo-account',
              className: 'ag-select',
              value: accountId,
              disabled: busy || accounts.length === 0,
              'aria-label': t('repoAccount'),
              onChange: (event: any) => {
                setAccountId(event.target.value)
                clearError()
              },
            },
            accounts.length === 0
              ? h('option', { value: '' }, localSyncing ? t('repoAccountsChecking') : t('repoNoAccounts'))
              : accounts.map((account: any) =>
                  h(
                    'option',
                    { key: account.id, value: account.id },
                    accountOptionLabel(account),
                  ),
                ),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'ag-btn',
              disabled: busy,
              onClick: () => {
                if (typeof dismissError === 'function') dismissError()
                setLocalError(null)
                setAddOpen(true)
              },
            },
            t('repoAddAccount'),
          ),
        ),
      ),
      h(
        'div',
        { className: 'ag-field' },
        h('label', { className: 'ag-field-label', htmlFor: 'ag-onboard-repo-model' }, t('repoModel')),
        h(
          'select',
          {
            id: 'ag-onboard-repo-model',
            className: 'ag-select',
            value: selectedModelIndex >= 0 ? String(selectedModelIndex) : '',
            disabled: busy || models.length === 0,
            onChange: (event: any) => {
              const index = Number(event.target.value)
              const next = Number.isInteger(index) ? models[index] : null
              setModelChoice(modelKeyFor(next))
              setEffort(defaultEffortFor(next))
              clearError()
            },
          },
          selectedModelIndex < 0
            ? h(
                'option',
                { value: '' },
                models.length === 0 ? t('repoNoModels') : t('repoModelPlaceholder'),
              )
            : null,
          models.map((choice: any, index: number) =>
            h(
              'option',
              { key: `${choice.provider}\u0000${choice.model}`, value: String(index) },
              `${choice.providerName || choice.provider} — ${choice.name || choice.model}${choice.name && choice.name !== choice.model ? ` (${choice.model})` : ''}`,
            ),
          ),
        ),
        !chosenModel
          ? h('p', { className: 'ag-hint' }, t('repoModelOffHint'))
          : null,
      ),
      chosenModel && efforts.length > 0
        ? h(
            'div',
            { className: 'ag-field' },
            h('label', { className: 'ag-field-label', htmlFor: 'ag-onboard-repo-effort' }, t('repoEffort')),
            h(
              'select',
              {
                id: 'ag-onboard-repo-effort',
                className: 'ag-select',
                value: effortSupported ? effort : '',
                disabled: busy,
                onChange: (event: any) => {
                  setEffort(event.target.value)
                  clearError()
                },
              },
              !effortSupported ? h('option', { value: '' }, t('modelEffortDefault')) : null,
              efforts.map((item: any) =>
                h('option', { key: item.id, value: item.id }, item.name || item.id),
              ),
            ),
            h('p', { className: 'ag-hint' }, t('repoEffortHint')),
          )
        : null,
      h(
        'div',
        { className: 'ag-modal-actions' },
        h('button', { type: 'button', className: 'ag-btn', disabled: busy, onClick: close }, t('cancel')),
        h(
          'button',
          {
            type: 'submit',
            className: 'ag-btn ag-btn-primary',
            disabled: busy || !nameValid || !branchValid || !accountId || !sessionId,
          },
          busy ? t('repoSettingUp') : t('repoSetupSubmit'),
        ),
      ),
    ),
    addOpen
      ? h(AddAccountDialog, {
          t,
          busy: Boolean(remoteBusy) || busy,
          run,
          error,
          dismissError,
          onClose: () => setAddOpen(false),
          onAdded: (id: string) => {
            setAccountId(id)
            setAddOpen(false)
            setLocalError(null)
          },
        })
      : null,
  )
}
