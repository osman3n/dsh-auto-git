import {
  Card,
  PLATFORMS,
  Toggle,
  basename,
  blockText,
  codeText,
  errorText,
  h,
  useEffect,
  useState,
} from './ui'

const SERVER_PLACEHOLDERS: Record<string, string> = {
  github: 'serverUrlPlaceholderGitHub',
  gitlab: 'serverUrlPlaceholderGitLab',
  gitea: 'serverUrlPlaceholderGitea',
}

const CREATE_HINTS: Record<string, string> = {
  github: 'createHintGitHub',
  gitlab: 'createHintGitLab',
  gitea: 'createHintGitea',
}

function VisibilityPicker(props: any) {
  const { id, value, onChange, t, disabled } = props
  return h(
    'fieldset',
    { className: 'ag-fieldset' },
    h('legend', { className: 'ag-field-label' }, t('repoVisibility')),
    h(
      'div',
      { className: 'ag-visibility-grid', role: 'radiogroup', 'aria-label': t('repoVisibility') },
      ...(['private', 'public'] as const).map((option) =>
        h(
          'label',
          { key: option, className: `ag-visibility-option${value === option ? ' ag-visibility-selected' : ''}` },
          h('input', {
            type: 'radio',
            name: `ag-${id}-visibility`,
            value: option,
            checked: value === option,
            disabled,
            onChange: () => onChange(option),
          }),
          h('span', null, h('strong', null, t(option === 'private' ? 'repoPrivate' : 'repoPublic'))),
        ),
      ),
    ),
  )
}

function PushResultRow(props: any) {
  const { result, t } = props
  const tone = result.status === 'synced' ? 'success' : result.status === 'failed' || result.status === 'not_ready' ? 'error' : 'warn'
  return h(
    'div',
    { className: 'ag-push-result' },
    h(
      'div',
      { className: 'ag-push-result-main' },
      h('strong', null, result.label || result.targetId || ''),
      result.error ? h('div', { className: 'ag-inline-error' }, errorText(t, result.error)) : null,
    ),
    h('span', { className: 'ag-pill', 'data-tone': tone }, codeText(t, 'pushResult_', result.status, String(result.status || ''))),
  )
}

export function TargetsSection(props: any) {
  const { data, selected, project, t, busy, run, refresh, setNotice } = props
  const compact = Boolean(props.compact)
  const working: any = busy
  const accounts: any[] = Array.isArray(data.accounts) ? data.accounts : []
  const projectId: string = project?.id || ''
  // Projects saved before this selection existed carry no accountIds and use every account.
  const selectedAccountIds: string[] = Array.isArray(project?.accountIds)
    ? project.accountIds
    : accounts.map((account) => account.id)
  const selectedAccountKey = selectedAccountIds.join('\u0000')
  const selectedAccounts = accounts.filter((account) => selectedAccountIds.includes(account.id))
  // The in-header settings dialog starts with just the essentials and reveals
  // the account/repository forms only when the user asks for them.
  const [showAccountForm, setShowAccountForm] = useState(!compact)
  const [showTargetForm, setShowTargetForm] = useState(!compact)

  // Account form
  const [platform, setPlatform] = useState('github')
  const [label, setLabel] = useState('')
  const [serverUrl, setServerUrl] = useState('')
  const [username, setUsername] = useState('')
  const [token, setToken] = useState('')
  const [tokenEditId, setTokenEditId] = useState<string | null>(null)
  const [newToken, setNewToken] = useState('')
  const [deleteAccountId, setDeleteAccountId] = useState<string | null>(null)

  // Target wizard
  const [targetAccountId, setTargetAccountId] = useState('')
  const [repos, setRepos] = useState<any[]>([])
  const [reposLoaded, setReposLoaded] = useState(false)
  const [repoFilter, setRepoFilter] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [genericText, setGenericText] = useState('')
  const [createName, setCreateName] = useState('')
  const [createVisibility, setCreateVisibility] = useState<'private' | 'public'>('private')

  // Account destination picker (opened when an account is ticked)
  const [connectAccountId, setConnectAccountId] = useState<string | null>(null)
  const [connectRepos, setConnectRepos] = useState<any[]>([])
  const [connectReposLoaded, setConnectReposLoaded] = useState(false)
  const [connectFilter, setConnectFilter] = useState('')
  const [connectGenericText, setConnectGenericText] = useState('')
  const [connectCreateName, setConnectCreateName] = useState('')
  const [connectVisibility, setConnectVisibility] = useState<'private' | 'public'>('private')

  // Targets / manual push
  const [confirmTargetId, setConfirmTargetId] = useState<string | null>(null)
  const [selectedTargets, setSelectedTargets] = useState<string[]>([])
  const [pushResults, setPushResults] = useState<any[]>([])

  // Only accounts ticked for this project can be used by the add-repository wizard.
  const targetAccount = selectedAccounts.find((account) => account.id === targetAccountId)
  const generic = targetAccount?.platform === 'generic'
  const connectAccount = accounts.find((account) => account.id === connectAccountId)

  useEffect(() => {
    if (!selectedAccounts.some((account) => account.id === targetAccountId)) {
      setTargetAccountId(selectedAccounts[0]?.id || '')
    }
  }, [accounts, selectedAccountKey, targetAccountId])

  useEffect(() => {
    setRepos([])
    setReposLoaded(false)
    setRepoFilter('')
    setPicked([])
    setGenericText('')
  }, [targetAccountId])

  useEffect(() => {
    if (tokenEditId && !accounts.some((account) => account.id === tokenEditId)) {
      setTokenEditId(null)
      setNewToken('')
    }
    if (deleteAccountId && !accounts.some((account) => account.id === deleteAccountId)) {
      setDeleteAccountId(null)
    }
  }, [accounts, tokenEditId, deleteAccountId])

  useEffect(() => {
    setCreateName(basename(selected?.root))
  }, [selected?.projectId, selected?.root])

  useEffect(() => {
    setSelectedTargets([])
    setPushResults([])
    setConfirmTargetId(null)
    setConnectAccountId(null)
  }, [projectId])

  useEffect(() => {
    if (connectAccountId && !accounts.some((account) => account.id === connectAccountId)) {
      setConnectAccountId(null)
    }
  }, [accounts, connectAccountId])

  useEffect(() => {
    setConnectRepos([])
    setConnectReposLoaded(false)
    setConnectFilter('')
    setConnectGenericText('')
    setConnectCreateName(basename(selected?.root))
    setConnectVisibility('private')
  }, [connectAccountId])

  if (!project) {
    return h(
      'div',
      { className: 'ag-stack' },
      h(
        Card,
        { title: t('chooseProjectTitle') },
        h('p', { className: 'ag-hint' }, t('chooseProjectBody')),
      ),
    )
  }

  const addAccount = async (event: any) => {
    event.preventDefault()
    if (working) return
    const res = await run('addAccount', {
      platform,
      label: label.trim(),
      serverUrl: serverUrl.trim(),
      username: username.trim(),
      token,
    })
    if (res) {
      setToken('')
      setLabel('')
      setUsername('')
      setServerUrl('')
      if (compact) setShowAccountForm(false)
      setNotice({ kind: 'ok', text: t('accountAdded') })
    }
  }

  const saveToken = async (event: any, accountId: string) => {
    event.preventDefault()
    if (working || !newToken.trim()) return
    const res = await run('updateAccountToken', { accountId, token: newToken })
    if (res) {
      setTokenEditId(null)
      setNewToken('')
      setNotice({ kind: 'ok', text: t('tokenUpdated') })
    }
  }

  const removeAccount = async (accountId: string) => {
    if (working) return
    const res = await run('deleteAccount', { accountId })
    if (res) {
      setDeleteAccountId(null)
      setNotice({ kind: 'ok', text: t('accountDeleted') })
    }
  }

  const toggleAccountSelected = async (accountId: string, next: boolean) => {
    if (working) return
    if (next) {
      // Ticking an account starts by choosing the repository it pushes to.
      // The account only becomes part of the project once a destination is picked.
      setTokenEditId(null)
      setDeleteAccountId(null)
      setConnectAccountId(accountId)
      return
    }
    if (connectAccountId === accountId) setConnectAccountId(null)
    const chosen = new Set(selectedAccountIds)
    chosen.delete(accountId)
    const accountIds = accounts.map((account) => account.id).filter((id) => chosen.has(id))
    await run('setProjectAccounts', { projectId, accountIds })
  }

  const loadConnectRepos = async () => {
    if (working || !connectAccount || connectAccount.platform === 'generic' || !projectId) return
    const res = await run('reposForAccount', { accountId: connectAccount.id })
    if (res) {
      setConnectRepos(Array.isArray(res.repos) ? res.repos : [])
      setConnectReposLoaded(true)
    }
  }

  const destinationChosen = (res: any) => {
    if (!res) return
    setConnectAccountId(null)
    setNotice({ kind: 'ok', text: t('destinationChosen') })
  }

  const pickExistingRepo = async (fullName: string) => {
    if (working || !connectAccount || !projectId || !fullName) return
    const res = await run('chooseDestination', { projectId, accountId: connectAccount.id, fullName })
    destinationChosen(res)
  }

  const pickGenericRepos = async () => {
    if (working || !connectAccount || !projectId) return
    const urls = connectGenericText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    if (urls.length === 0) return
    const res = await run('chooseDestination', { projectId, accountId: connectAccount.id, genericUrls: urls })
    if (res) {
      setConnectGenericText('')
      destinationChosen(res)
    }
  }

  const connectTrimmedName = connectCreateName.trim()
  const connectNameValid = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(connectTrimmedName) && !/\.git$/i.test(connectTrimmedName)
  const connectCreateAvailable = Boolean(connectAccount && connectAccount.platform !== 'generic' && project.activeBranch)

  const pickNewRepo = async () => {
    if (working || !connectAccount || !projectId || !connectCreateAvailable || !connectNameValid) return
    const res = await run('chooseDestination', {
      projectId,
      accountId: connectAccount.id,
      createName: connectTrimmedName,
      visibility: connectVisibility,
    })
    destinationChosen(res)
  }

  const loadRepos = async () => {
    if (working || !targetAccount || generic) return
    const res = await run('reposForAccount', { accountId: targetAccount.id })
    if (res) {
      setRepos(Array.isArray(res.repos) ? res.repos : [])
      setReposLoaded(true)
      setPicked([])
    }
  }

  const togglePicked = (fullName: string) => {
    setPicked((previous) => (previous.includes(fullName) ? previous.filter((name) => name !== fullName) : [...previous, fullName]))
  }

  const addExisting = async () => {
    if (working || !targetAccount || !projectId) return
    if (generic) {
      const urls = genericText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
      if (urls.length === 0) return
      const res = await run('addTargets', { projectId, accountId: targetAccount.id, genericUrls: urls })
      if (res) {
        setGenericText('')
        if (compact) setShowTargetForm(false)
        setNotice({ kind: 'ok', text: t('targetAdded') })
      }
      return
    }
    if (picked.length === 0) return
    const res = await run('addTargets', { projectId, accountId: targetAccount.id, fullNames: picked })
    if (res) {
      setPicked([])
      if (compact) setShowTargetForm(false)
      setNotice({ kind: 'ok', text: t('targetAdded') })
    }
  }

  const trimmedCreateName = createName.trim()
  const createNameValid = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(trimmedCreateName) && !/\.git$/i.test(trimmedCreateName)
  const createAvailable = Boolean(targetAccount && !generic && project.activeBranch)

  const addCreate = async () => {
    if (working || !targetAccount || generic || !createAvailable || !createNameValid) return
    const res = await run('addCreateTarget', {
      projectId,
      accountId: targetAccount.id,
      name: trimmedCreateName,
      visibility: createVisibility,
    })
    if (res) {
      if (compact) setShowTargetForm(false)
      setNotice({ kind: 'ok', text: t(createVisibility === 'public' ? 'createPublicTargetAdded' : 'createTargetAdded') })
    }
  }

  const targetIds = (project.targets || []).map((target: any) => target.id)
  const validSelected = selectedTargets.filter((id) =>
    (project.targets || []).some((target: any) => target.id === id && selectedAccountIds.includes(target.accountId)),
  )
  const manualBlockReason = selected.manualBlock
    ? blockText(t, selected.manualBlock)
    : !selected.manualReady
      ? t('manualBusy')
      : ''

  const pushNow = async () => {
    if (working || !selected.manualReady || validSelected.length === 0) return
    const res = await run('pushNow', { projectId, targetIds: validSelected })
    if (!res) return
    const results: any[] = Array.isArray(res.results) ? res.results : []
    setPushResults(results)
    const allSynced = results.length > 0 && results.every((result) => result.status === 'synced')
    setSelectedTargets(results.filter((result) => result.status !== 'synced').map((result) => result.targetId))
    setNotice({ kind: allSynced ? 'ok' : 'error', text: allSynced ? t('pushDone') : t('pushPartial') })
    await refresh()
  }

  const query = repoFilter.trim().toLowerCase()
  const filteredRepos = repos.filter((repo) => !query || String(repo.fullName || '').toLowerCase().includes(query))
  const visibleRepos = filteredRepos.slice(0, 200)
  const connectQuery = connectFilter.trim().toLowerCase()
  const connectFiltered = connectRepos.filter(
    (repo) => !connectQuery || String(repo.fullName || '').toLowerCase().includes(connectQuery),
  )
  const connectVisible = connectFiltered.slice(0, 200)

  const connectPicker = !connectAccount
    ? null
    : h(
        'div',
        {
          className: 'ag-form ag-connect-picker',
          role: 'group',
          'aria-label': `${t('destinationPick')}: ${connectAccount.label || connectAccount.username || ''}`,
        },
        h(
          'div',
          { className: 'ag-inline-row', style: { justifyContent: 'space-between' } },
          h('strong', null, `${t('destinationPick')} ${connectAccount.label || connectAccount.username || ''}`),
          h(
            'button',
            { type: 'button', className: 'ag-btn ag-btn-sm', disabled: working, onClick: () => setConnectAccountId(null) },
            t('cancel'),
          ),
        ),
        h('p', { className: 'ag-hint' }, t('destinationHint')),
        connectAccount.platform === 'generic'
          ? h(
              'div',
              { className: 'ag-form' },
              h(
                'div',
                { className: 'ag-field' },
                h('label', { className: 'ag-field-label', htmlFor: 'ag-connect-generic' }, t('genericUrls')),
                h('textarea', {
                  id: 'ag-connect-generic',
                  className: 'ag-textarea',
                  placeholder: t('genericUrlsPlaceholder'),
                  value: connectGenericText,
                  disabled: working,
                  onChange: (event: any) => setConnectGenericText(event.target.value),
                }),
              ),
              h(
                'div',
                { className: 'ag-inline-row' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'ag-btn ag-btn-primary',
                    disabled: working || !connectGenericText.trim(),
                    onClick: () => void pickGenericRepos(),
                  },
                  t('destinationUseUrls'),
                ),
              ),
            )
          : h(
              'div',
              { className: 'ag-form' },
              !connectReposLoaded
                ? h(
                    'div',
                    { className: 'ag-inline-row' },
                    h(
                      'button',
                      { type: 'button', className: 'ag-btn', disabled: working, onClick: () => void loadConnectRepos() },
                      working === 'reposForAccount' ? t('loadingRepos') : t('loadRepos'),
                    ),
                  )
                : h(
                    'div',
                    { className: 'ag-form' },
                    h(
                      'div',
                      { className: 'ag-field' },
                      h('label', { className: 'ag-field-label', htmlFor: 'ag-connect-search' }, t('repoSearch')),
                      h('input', {
                        id: 'ag-connect-search',
                        className: 'ag-input',
                        type: 'search',
                        placeholder: t('repoSearchPlaceholder'),
                        value: connectFilter,
                        disabled: working,
                        onChange: (event: any) => setConnectFilter(event.target.value),
                      }),
                    ),
                    connectRepos.length === 0
                      ? h('div', { className: 'ag-empty' }, t('reposEmpty'))
                      : connectFiltered.length === 0
                        ? h('div', { className: 'ag-empty' }, t('quickReposNone'))
                        : h(
                            'div',
                            { className: 'ag-check-list', role: 'group', 'aria-label': t('destinationExisting') },
                            connectVisible.map((repo: any) =>
                              h(
                                'div',
                                { key: repo.fullName, className: 'ag-inline-row ag-connect-repo' },
                                h(
                                  'span',
                                  { className: 'ag-check-main' },
                                  repo.fullName,
                                  repo.webUrl ? h('span', { className: 'ag-check-sub' }, repo.webUrl) : null,
                                ),
                                typeof repo.private === 'boolean'
                                  ? h('span', { className: 'ag-tag' }, repo.private ? t('repoPrivate') : t('repoPublic'))
                                  : null,
                                h(
                                  'button',
                                  {
                                    type: 'button',
                                    className: 'ag-btn ag-btn-sm',
                                    disabled: working,
                                    'aria-label': `${t('destinationUseRepo')}: ${repo.fullName}`,
                                    onClick: () => void pickExistingRepo(repo.fullName),
                                  },
                                  t('destinationUseRepo'),
                                ),
                              ),
                            ),
                          ),
                    h(
                      'div',
                      { className: 'ag-inline-row' },
                      h(
                        'button',
                        { type: 'button', className: 'ag-btn ag-btn-sm', disabled: working, onClick: () => void loadConnectRepos() },
                        t('destinationRefreshRepos'),
                      ),
                    ),
                  ),
              h('div', { className: 'ag-divider' }),
              h('div', { className: 'ag-label' }, t('quickCreateNew')),
              h(
                'div',
                { className: 'ag-field' },
                h('label', { className: 'ag-field-label', htmlFor: 'ag-connect-create' }, t('createRepoName')),
                h('input', {
                  id: 'ag-connect-create',
                  className: 'ag-input',
                  type: 'text',
                  autoComplete: 'off',
                  spellCheck: false,
                  placeholder: basename(selected?.root) || 'my-project',
                  value: connectCreateName,
                  disabled: working,
                  onChange: (event: any) => setConnectCreateName(event.target.value),
                }),
              ),
              connectTrimmedName && !connectNameValid
                ? h('div', { className: 'ag-inline-error' }, t('err_invalid_name'))
                : null,
              h(VisibilityPicker, {
                id: 'connect',
                value: connectVisibility,
                onChange: setConnectVisibility,
                t,
                disabled: working,
              }),
              !project.activeBranch ? h('p', { className: 'ag-hint' }, t('destinationNeedBranch')) : null,
              h(
                'div',
                { className: 'ag-inline-row' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'ag-btn ag-btn-primary',
                    disabled: working || !connectCreateAvailable || !connectNameValid,
                    onClick: () => void pickNewRepo(),
                  },
                  working === 'chooseDestination' ? t('creatingTarget') : t('quickCreateButton'),
                ),
              ),
            ),
      )

  const accountsCard = h(
    Card,
    {
      title: t(compact ? 'quickAccountsTitle' : 'accounts'),
      desc: compact ? undefined : t('targetsDesc'),
    },
    accounts.length === 0
      ? h('div', { className: 'ag-empty' }, t(compact ? 'quickAccountsEmpty' : 'accountsEmpty'))
      : h(
          'div',
          { className: 'ag-list' },
          accounts.map((account) => {
            const isEditing = tokenEditId === account.id
            const isDeleting = deleteAccountId === account.id
            const isSelected = selectedAccountIds.includes(account.id)
            const accountName = account.label || account.username || ''
            return h(
              'div',
              { key: account.id, className: `ag-target ag-account-row${isSelected ? '' : ' ag-account-off'}` },
              h(
                'div',
                { className: 'ag-target-head' },
                h(
                  'div',
                  { className: 'ag-item-main' },
                  h(
                    'div',
                    { className: 'ag-target-title' },
                    h(
                      'label',
                      { className: 'ag-account-pick', htmlFor: `ag-account-select-${account.id}` },
                      h('input', {
                        id: `ag-account-select-${account.id}`,
                        type: 'checkbox',
                        checked: isSelected,
                        disabled: Boolean(working),
                        'aria-label': `${t('accountSelect')}: ${accountName}`,
                        onChange: (event: any) => void toggleAccountSelected(account.id, Boolean(event.target.checked)),
                      }),
                      h('strong', null, accountName),
                    ),
                    h('span', { className: 'ag-tag' }, codeText(t, 'platform_', account.platform, String(account.platform || ''))),
                    !isSelected ? h('span', { className: 'ag-tag ag-tag-off' }, t('accountNotSelectedTag')) : null,
                  ),
                  h(
                    'div',
                    { className: 'ag-target-meta' },
                    `@${account.username || ''}${account.serverUrl ? ` · ${account.serverUrl}` : ''}`,
                  ),
                ),
                !isDeleting
                  ? h(
                      'div',
                      { className: 'ag-item-actions' },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'ag-btn ag-btn-sm',
                          disabled: working,
                          onClick: () => {
                            setDeleteAccountId(null)
                            setTokenEditId(isEditing ? null : account.id)
                            setNewToken('')
                          },
                        },
                        t('replaceToken'),
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'ag-btn ag-btn-sm ag-btn-danger',
                          disabled: working,
                          onClick: () => {
                            setTokenEditId(null)
                            setDeleteAccountId(account.id)
                          },
                        },
                        t('accountDelete'),
                      ),
                    )
                  : null,
              ),
              isDeleting
                ? h(
                    'div',
                    { className: 'ag-inline-row', style: { justifyContent: 'space-between' } },
                    h(
                      'span',
                      { className: 'ag-inline-error', style: { flex: 1, minWidth: '180px' } },
                      t(compact ? 'quickAccountDeleteConfirm' : 'accountDeleteConfirm'),
                    ),
                    h(
                      'div',
                      { className: 'ag-inline-row' },
                      h(
                        'button',
                        { type: 'button', className: 'ag-btn ag-btn-sm', disabled: working, onClick: () => setDeleteAccountId(null) },
                        t('cancel'),
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'ag-btn ag-btn-sm ag-btn-danger',
                          disabled: working,
                          onClick: () => removeAccount(account.id),
                        },
                        t('confirm'),
                      ),
                    ),
                  )
                : null,
              isEditing
                ? h(
                    'form',
                    { className: 'ag-inline-row', onSubmit: (event: any) => saveToken(event, account.id) },
                    h('input', {
                      className: 'ag-input',
                      style: { flex: '1 1 190px' },
                      type: 'password',
                      autoComplete: 'off',
                      spellCheck: false,
                      placeholder: t('newToken'),
                      'aria-label': t('newToken'),
                      value: newToken,
                      onChange: (event: any) => setNewToken(event.target.value),
                    }),
                    h(
                      'button',
                      { type: 'submit', className: 'ag-btn ag-btn-sm ag-btn-primary', disabled: working || !newToken.trim() },
                      t('saveToken'),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'ag-btn ag-btn-sm',
                        onClick: () => {
                          setTokenEditId(null)
                          setNewToken('')
                        },
                      },
                      t('cancel'),
                    ),
                  )
                : null,
            )
          }),
        ),
    connectPicker,
    accounts.length > 0 ? h('p', { className: 'ag-hint' }, t('accountSelectHint')) : null,
    compact
      ? h(
          'div',
          { className: 'ag-inline-row' },
          h(
            'button',
            {
              type: 'button',
              className: 'ag-btn ag-btn-sm',
              disabled: working,
              'aria-expanded': showAccountForm,
              onClick: () => setShowAccountForm((visible: boolean) => !visible),
            },
            showAccountForm ? t('cancel') : `+ ${t('quickAddAccount')}`,
          ),
        )
      : h('div', { className: 'ag-divider' }),
    !compact || showAccountForm
      ? h(
      'form',
      { className: 'ag-form', onSubmit: (event: any) => void addAccount(event) },
      compact ? null : h('div', { className: 'ag-label' }, t('addAccount')),
      h(
        'div',
        { className: 'ag-form-grid' },
        h(
          'div',
          { className: 'ag-field' },
          h('label', { className: 'ag-field-label', htmlFor: 'ag-account-platform' }, t('platform')),
          h(
            'select',
            {
              id: 'ag-account-platform',
              className: 'ag-select',
              value: platform,
              disabled: working,
              onChange: (event: any) => {
                setPlatform(event.target.value)
                setServerUrl('')
                setUsername('')
              },
            },
            PLATFORMS.map((item) => h('option', { key: item.id, value: item.id }, t(item.labelKey))),
          ),
        ),
        h(
          'div',
          { className: 'ag-field' },
          h('label', { className: 'ag-field-label', htmlFor: 'ag-account-label' }, t(compact ? 'quickAccountLabel' : 'accountLabel')),
          h('input', {
            id: 'ag-account-label',
            className: 'ag-input',
            type: 'text',
            placeholder: t(compact ? 'quickAccountLabel' : 'accountLabel'),
            value: label,
            disabled: working,
            onChange: (event: any) => setLabel(event.target.value),
          }),
        ),
        platform !== 'generic'
          ? h(
              'div',
              { className: 'ag-field' },
              h('label', { className: 'ag-field-label', htmlFor: 'ag-account-url' }, t('serverUrl')),
              h('input', {
                id: 'ag-account-url',
                className: 'ag-input',
                type: 'url',
                autoComplete: 'off',
                spellCheck: false,
                placeholder: codeText(t, '', SERVER_PLACEHOLDERS[platform] || '', 'https://'),
                value: serverUrl,
                disabled: working,
                onChange: (event: any) => setServerUrl(event.target.value),
              }),
              compact ? null : h('p', { className: 'ag-hint' }, t('serverUrlHint')),
            )
          : null,
        h(
          'div',
          { className: 'ag-field' },
          h(
            'label',
            { className: 'ag-field-label', htmlFor: 'ag-account-username' },
            platform === 'generic' || compact ? t('username') : t('usernameOptional'),
          ),
          h('input', {
            id: 'ag-account-username',
            className: 'ag-input',
            type: 'text',
            autoComplete: 'off',
            spellCheck: false,
            placeholder: platform === 'generic' || compact ? t('username') : t('usernameOptional'),
            value: username,
            disabled: working,
            onChange: (event: any) => setUsername(event.target.value),
          }),
        ),
        h(
          'div',
          { className: 'ag-field', style: { gridColumn: '1 / -1' } },
          h('label', { className: 'ag-field-label', htmlFor: 'ag-account-token' }, t(compact ? 'quickToken' : 'token')),
          h('input', {
            id: 'ag-account-token',
            className: 'ag-input',
            type: 'password',
            autoComplete: 'off',
            spellCheck: false,
            placeholder: t(compact ? 'quickTokenPlaceholder' : 'tokenPlaceholder'),
            value: token,
            disabled: working,
            onChange: (event: any) => setToken(event.target.value),
          }),
        ),
      ),
      compact ? null : h('p', { className: 'ag-hint' }, codeText(t, '', `accountTokenHelp_${platform}`, '')),
      !compact && platform === 'generic' ? h('p', { className: 'ag-hint' }, t('usernameHintGeneric')) : null,
      compact ? null : h('p', { className: 'ag-hint' }, t('accountTokenHint')),
      h(
        'div',
        { className: 'ag-inline-row' },
        h(
          'button',
          {
            type: 'submit',
            className: 'ag-btn ag-btn-primary',
            disabled: working || !token.trim() || (platform === 'generic' && !username.trim()),
          },
          working === 'addAccount' ? t('addingAccount') : t(compact ? 'quickAddAccount' : 'addAccountButton'),
        ),
      ),
        )
      : null,
  )

  const projectTargets = Array.isArray(project.targets) ? project.targets : []
  const targetsCard = h(
    Card,
    {
      title: t(compact ? 'quickReposTitle' : 'targetsProject'),
      desc: compact
        ? undefined
        : project.activeBranch
          ? `${t('trackedBranch')}: ${project.activeBranch}`
          : t('notOnBranch'),
    },
    projectTargets.length === 0
      ? h('div', { className: 'ag-empty' }, t(compact ? 'quickReposEmpty' : 'targetsEmpty'))
      : h(
          'div',
          { className: 'ag-list' },
          projectTargets.map((target: any) => {
            const account = accounts.find((item) => item.id === target.accountId)
            const create = target.create
            const createStatus = create?.status
            const pendingCreation = createStatus === 'pending'
            const note = pendingCreation
              ? t('targetPendingRepo')
              : createStatus === 'created'
                ? create?.pushedCommit
                  ? t('targetCreatedPushPending')
                  : t('targetCreatedRepo')
                : ''
            const err = target.lastError || create?.error
            const repoUrl = create?.webUrl || target.webUrl
            const confirming = confirmTargetId === target.id
            return h(
              'div',
              { key: target.id, className: 'ag-target' },
              h(
                'div',
                { className: 'ag-target-head' },
                h(
                  'div',
                  { className: 'ag-item-main' },
                  h(
                    'div',
                    { className: 'ag-target-title' },
                    h('strong', null, target.label || target.fullName || target.repoUrl || ''),
                    repoUrl && !pendingCreation
                      ? h('a', { className: 'ag-link', href: repoUrl, target: '_blank', rel: 'noopener noreferrer' }, t('targetLink'))
                      : null,
                  ),
                  h(
                    'div',
                    { className: 'ag-target-meta' },
                    `${account?.label || account?.username || '—'}${account ? ` · @${account.username}` : ''}`,
                  ),
                ),
                  h(
                    'div',
                    { className: 'ag-item-actions' },
                    compact ? null : h('span', { className: 'ag-tag' }, target.autoPush ? t('autoPushTarget') : t('manualPushTag')),
                  !confirming
                    ? h(
                        'button',
                        {
                          type: 'button',
                          className: 'ag-btn ag-btn-sm',
                          disabled: working,
                          onClick: () => setConfirmTargetId(target.id),
                        },
                        t('targetRemove'),
                      )
                    : null,
                ),
              ),
              note ? h('div', { className: 'ag-target-note' }, note) : null,
              !selectedAccountIds.includes(target.accountId)
                ? h('div', { className: 'ag-target-note ag-target-note-warn' }, t('targetAccountNotSelected'))
                : null,
              err ? h('div', { className: 'ag-inline-error' }, errorText(t, err)) : null,
              target.lastPushedCommit
                ? h('div', { className: 'ag-target-note ag-mono' }, `${t('targetLastPushed')}${String(target.lastPushedCommit).slice(0, 8)}`)
                : null,
              confirming
                ? h(
                    'div',
                    { className: 'ag-inline-row', style: { justifyContent: 'space-between' } },
                    h(
                      'span',
                      { className: 'ag-inline-error', style: { flex: 1, minWidth: '160px' } },
                      t(compact ? 'quickTargetDeleteConfirm' : 'targetRemoveConfirm'),
                    ),
                    h(
                      'div',
                      { className: 'ag-inline-row' },
                      h('button', { type: 'button', className: 'ag-btn ag-btn-sm', disabled: working, onClick: () => setConfirmTargetId(null) }, t('cancel')),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'ag-btn ag-btn-sm ag-btn-danger',
                          disabled: working,
                          onClick: async () => {
                            const res = await run('removeTarget', { projectId, targetId: target.id })
                            if (res) {
                              setConfirmTargetId(null)
                              setNotice({ kind: 'ok', text: t('targetRemoved') })
                            }
                          },
                        },
                        t('confirm'),
                      ),
                    ),
                  )
                : h(
                    'div',
                    { className: 'ag-target-actions' },
                    h(
                      'div',
                      { className: 'ag-inline-toggle' },
                      h('span', null, t('autoPushTarget')),
                      h(Toggle, {
                        checked: Boolean(target.autoPush),
                        disabled: working,
                        label: `${t('autoPushTarget')}: ${target.label || target.fullName || ''}`,
                        onChange: async (next: boolean) => {
                          const res = await run('setTargetAutoPush', {
                            projectId,
                            targetId: target.id,
                            enabled: next,
                          })
                          if (res) setNotice({ kind: 'ok', text: next ? t('targetAutoPushOn') : t('targetAutoPushOff') })
                        },
                      }),
                    ),
                    compact ? null : h('span', { className: 'ag-hint' }, target.autoPush ? t('autoPushTarget') : t('manualPushTag')),
                  ),
            )
          }),
        ),
    compact
      ? h(
          'div',
          { className: 'ag-inline-row' },
          accounts.length > 0
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'ag-btn ag-btn-sm',
                  disabled: working,
                  'aria-expanded': showTargetForm,
                  onClick: () => setShowTargetForm((visible: boolean) => !visible),
                },
                showTargetForm ? t('cancel') : `+ ${t('quickAddRepository')}`,
              )
            : null,
        )
      : null,
  )

  // Only repositories on the project's selected accounts can be pushed manually.
  const manualTargets = projectTargets.filter((target: any) => selectedAccountIds.includes(target.accountId))
  const manualCard = h(
    Card,
    { title: t('manualTitle'), desc: t('manualHint') },
    manualTargets.length === 0
      ? h('div', { className: 'ag-empty' }, t('noTargetsManual'))
      : h(
          'div',
          { className: 'ag-manual-targets', role: 'group', 'aria-label': t('selectTargets') },
          manualTargets.map((target: any) =>
            h(
              'label',
              { key: target.id, className: 'ag-check' },
              h('input', {
                type: 'checkbox',
                checked: validSelected.includes(target.id),
                'aria-label': `${t('pushTargetsAria')}${target.label || target.fullName || ''}`,
                onChange: () => {
                  setSelectedTargets((previous) =>
                    previous.includes(target.id) ? previous.filter((id) => id !== target.id) : [...previous, target.id],
                  )
                },
              }),
              h(
                'span',
                { className: 'ag-check-main' },
                target.label || target.fullName || target.repoUrl,
                h('span', { className: 'ag-check-sub' }, accountLabel(accounts, target.accountId)),
              ),
              h(
                'span',
                { className: 'ag-check-tags' },
                h('span', { className: 'ag-tag' }, target.autoPush ? t('autoPushTarget') : t('manualPushTag')),
              ),
            ),
          ),
        ),
    !selected.manualReady
      ? h(
          'div',
          { className: 'ag-callout ag-callout-warn' },
          h('div', { className: 'ag-callout-main' }, `${t('manualReadyBlocked')}${manualBlockReason}`),
        )
      : null,
    pushResults.length > 0
      ? h(
          'div',
          { className: 'ag-push-results' },
          h('div', { className: 'ag-hint', style: { fontWeight: 600 } }, t('pushOutcomes')),
          pushResults.map((result: any, index: number) =>
            h(PushResultRow, { key: `${result.targetId || 'result'}-${index}`, result, t }),
          ),
        )
      : null,
    h(
      'div',
      { className: 'ag-actions-row' },
      h(
        'button',
        {
          type: 'button',
          className: 'ag-btn ag-btn-primary',
          disabled: working || !selected.manualReady || validSelected.length === 0,
          onClick: pushNow,
        },
        working === 'pushNow'
          ? t('pushSending')
          : validSelected.length > 1
            ? `${t('pushSelectedCount')} (${validSelected.length})`
            : t('pushNow'),
      ),
    ),
  )

  let wizard: any = null
  if (compact && (!showTargetForm || accounts.length === 0)) {
    // Hidden until "+ Add repository" is clicked.
  } else if (accounts.length === 0) {
      wizard = h(
        Card,
        { title: t('wizardTitle') },
      h('div', { className: 'ag-empty' }, t('wizardNoAccount')),
    )
  } else if (selectedAccounts.length === 0) {
    wizard = h(
      Card,
      { title: compact ? undefined : t('wizardTitle') },
      h('div', { className: 'ag-empty' }, t('wizardNoSelectedAccount')),
    )
  } else {
    const targetAccountChoices = h(
      'div',
      { className: 'ag-field' },
      h('label', { className: 'ag-field-label', htmlFor: 'ag-target-account' }, t('wizardAccount')),
      h(
        'select',
        {
          id: 'ag-target-account',
          className: 'ag-select',
          value: targetAccountId,
          disabled: working,
          onChange: (event: any) => setTargetAccountId(event.target.value),
        },
        selectedAccounts.map((account) =>
          h(
            'option',
            { key: account.id, value: account.id },
            `${account.label || account.username} — ${codeText(t, 'platform_', account.platform, String(account.platform || ''))} @${account.username}`,
          ),
        ),
      ),
    )

    const existing = generic
      ? h(
          'div',
          { className: 'ag-form' },
          compact ? null : h('p', { className: 'ag-hint' }, t('wizardGenericHint')),
          h(
            'div',
            { className: 'ag-field' },
            h('label', { className: 'ag-field-label', htmlFor: 'ag-generic-urls' }, t('genericUrls')),
            h('textarea', {
              id: 'ag-generic-urls',
              className: 'ag-textarea',
              placeholder: t('genericUrlsPlaceholder'),
              value: genericText,
              disabled: working,
              onChange: (event: any) => setGenericText(event.target.value),
            }),
          ),
          h(
            'div',
            { className: 'ag-inline-row' },
            h(
              'button',
              {
                type: 'button',
                className: 'ag-btn ag-btn-primary',
                disabled: working || !genericText.trim(),
                onClick: addExisting,
              },
              t(compact ? 'quickAddSelected' : 'addSelected'),
            ),
          ),
        )
      : h(
          'div',
          { className: 'ag-form' },
          !reposLoaded
            ? h(
                'div',
                { className: 'ag-inline-row' },
                h(
                  'button',
                  { type: 'button', className: 'ag-btn', disabled: working, onClick: loadRepos },
                  working === 'reposForAccount' ? t('loadingRepos') : t('loadRepos'),
                ),
              )
            : repos.length === 0
              ? h('div', { className: 'ag-empty' }, t(compact ? 'quickReposNone' : 'reposEmpty'))
              : h(
                  'div',
                  { className: 'ag-form' },
                  h(
                    'div',
                    { className: 'ag-field' },
                    h('label', { className: 'ag-field-label', htmlFor: 'ag-repo-search' }, t('repoSearch')),
                    h('input', {
                      id: 'ag-repo-search',
                      className: 'ag-input',
                      type: 'search',
                      placeholder: t('repoSearchPlaceholder'),
                      value: repoFilter,
                      onChange: (event: any) => setRepoFilter(event.target.value),
                    }),
                  ),
                  filteredRepos.length > 200
                    ? h('p', { className: 'ag-hint' }, t('reposShowing'))
                    : null,
                  h(
                    'div',
                    { className: 'ag-check-list', role: 'group', 'aria-label': t('loadRepos') },
                    visibleRepos.map((repo: any) =>
                      h(
                        'label',
                        { key: repo.fullName, className: 'ag-check' },
                        h('input', {
                          type: 'checkbox',
                          checked: picked.includes(repo.fullName),
                          'aria-label': `${t('loadRepos')}: ${repo.fullName}`,
                          onChange: () => togglePicked(repo.fullName),
                        }),
                        h(
                          'span',
                          { className: 'ag-check-main' },
                          repo.fullName,
                          repo.webUrl ? h('span', { className: 'ag-check-sub' }, repo.webUrl) : null,
                        ),
                        h(
                          'span',
                          { className: 'ag-check-tags' },
                          typeof repo.private === 'boolean'
                            ? h('span', { className: 'ag-tag' }, repo.private ? t('repoPrivate') : t('repoPublic'))
                            : null,
                        ),
                      ),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'ag-inline-row' },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'ag-btn ag-btn-primary',
                        disabled: working || picked.length === 0,
                        onClick: addExisting,
                      },
                      t(compact ? 'quickAddSelected' : 'addSelected'),
                    ),
                  ),
                ),
        )

    const createBox =
      targetAccount && !generic
        ? h(
            'div',
            { className: 'ag-form', style: { marginTop: '4px' } },
            h('div', { className: 'ag-divider' }),
            h('div', { className: 'ag-label' }, t(compact ? 'quickCreateNew' : 'createTitle')),
            compact ? null : h('p', { className: 'ag-hint' }, codeText(t, '', CREATE_HINTS[targetAccount.platform] || '', '')),
            h(
              'div',
              { className: 'ag-field' },
              h('label', { className: 'ag-field-label', htmlFor: 'ag-create-name' }, t('createRepoName')),
              h('input', {
                id: 'ag-create-name',
                className: 'ag-input',
                type: 'text',
                autoComplete: 'off',
                spellCheck: false,
                placeholder: trimmedCreateName || 'my-project',
                value: createName,
                disabled: working,
                onChange: (event: any) => setCreateName(event.target.value),
              }),
              compact ? null : h('p', { className: 'ag-hint' }, t('createRepoNameHint')),
            ),
            createName.trim() && !createNameValid
              ? h('div', { className: 'ag-inline-error' }, t('err_invalid_name'))
              : null,
            h(VisibilityPicker, {
              id: 'create',
              value: createVisibility,
              onChange: setCreateVisibility,
              t,
              disabled: working,
            }),
            h(
              'div',
              { className: 'ag-inline-row' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'ag-btn ag-btn-primary',
                  disabled: working || !createAvailable || !createNameValid,
                  onClick: addCreate,
                },
                working === 'addCreateTarget' ? t('creatingTarget') : t(compact ? 'quickCreateButton' : 'createButton'),
              ),
            ),
          )
        : null

    wizard = h(
      Card,
      { title: compact ? undefined : t('wizardTitle') },
      h(
        'div',
        { className: 'ag-form' },
        targetAccountChoices,
        existing,
        createBox,
      ),
    )
  }

  return compact
    ? h('div', { className: 'ag-stack ag-compact-settings' }, accountsCard, targetsCard, wizard)
    : h('div', { className: 'ag-stack' }, accountsCard, targetsCard, manualCard, wizard)
}

function accountLabel(accounts: any[], accountId: string): string {
  const account = accounts.find((item) => item.id === accountId)
  if (!account) return '—'
  return `${account.label || account.username || ''} (@${account.username || ''})`
}
