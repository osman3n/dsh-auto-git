import { ModalShell } from './setup'
import { ModelSection } from './overview'
import { TargetsSection } from './targets'
import { Banner, Card, errorText, h, useEffect, useRef, useState } from './ui'

/**
 * In-place settings for the conversation-header control. It deliberately
 * reuses the plugin's account and push-target editor instead of navigating to
 * the Plugins page, so the conversation never leaves the current view.
 */
export function QuickSettingsModal(props: any) {
  const { t, data, selected, project, busy, run, refresh, error, dismissError, onClose } = props
  const projectId = project?.id || ''
  const [branches, setBranches] = useState<string[]>([])
  const [loadingBranches, setLoadingBranches] = useState(true)
  const [fetchingBranches, setFetchingBranches] = useState(false)
  const [notice, setNotice] = useState<any>(null)
  const branchRequest = useRef(0)

  useEffect(() => {
    let active = true
    branchRequest.current += 1
    setFetchingBranches(false)
    if (!projectId || typeof run !== 'function') {
      setLoadingBranches(false)
      return () => {
        active = false
      }
    }
    setLoadingBranches(true)
    setBranches([])
    const load = async () => {
      // Pick up accounts already connected through git/gh, then read branches
      // from disk every time the settings dialog is opened.
      await run('refreshLocalAccounts', {})
      if (!active) return
      const result = await run('listBranches', { projectId })
      if (!active) return
      if (result && Array.isArray(result.branches)) setBranches(result.branches)
      setLoadingBranches(false)
    }
    void load()
    return () => {
      active = false
    }
  }, [projectId, run])

  if (!project) return null

  const currentBranch = selected?.currentBranch || null
  const activeBranch = project.activeBranch || ''
  const working = Boolean(busy)
  const options = activeBranch && !branches.includes(activeBranch) ? [activeBranch, ...branches] : branches
  const fetching = loadingBranches || fetchingBranches

  // Read the branch list again on demand, e.g. after a branch was created in
  // the chat or from another terminal while this dialog stayed open.
  const fetchBranches = async () => {
    if (!projectId || typeof run !== 'function' || fetching || working) return
    const id = ++branchRequest.current
    setFetchingBranches(true)
    const result = await run('listBranches', { projectId })
    if (id !== branchRequest.current) return
    setFetchingBranches(false)
    if (result && Array.isArray(result.branches)) setBranches(result.branches)
  }

  const changeBranch = async (nextBranch: string) => {
    if (!nextBranch || nextBranch === activeBranch || working) return
    setNotice(null)
    await run('switchBranch', { projectId, branch: nextBranch })
  }

  return h(
    ModalShell,
    {
      t,
      title: t('quickSettingsTitle'),
      onClose,
      wide: true,
    },
    error
      ? h(Banner, {
          kind: 'error',
          text: errorText(t, error),
          onDismiss: typeof dismissError === 'function' ? dismissError : undefined,
          dismissLabel: t('dismiss'),
        })
      : null,
    notice
      ? h(Banner, {
          kind: notice.kind === 'error' ? 'error' : 'ok',
          text: notice.text,
          onDismiss: () => setNotice(null),
          dismissLabel: t('dismiss'),
        })
      : null,
    h(
      Card,
      {
        title: t('quickBranch'),
        className: 'ag-quick-card',
        actions: h(
          'button',
          {
            type: 'button',
            className: 'ag-btn ag-btn-sm',
            disabled: working || fetching,
            title: t('branchFetchHint'),
            'aria-label': t('branchFetchAria'),
            onClick: () => void fetchBranches(),
          },
          fetching ? t('fetching') : t('fetch'),
        ),
      },
      h(
        'div',
        { className: 'ag-stack' },
        h(
          'select',
          {
            id: 'ag-quick-branch',
            className: 'ag-select',
            'aria-label': t('quickBranch'),
            value: activeBranch,
            disabled: working || loadingBranches,
            onChange: (event: any) => void changeBranch(String(event?.target?.value || '')),
          },
          !activeBranch ? h('option', { value: '' }, t('notOnBranch')) : null,
          options.length > 0
            ? options.map((branch) => h('option', { key: branch, value: branch }, branch))
            : h('option', { value: activeBranch || '' }, loadingBranches ? t('quickLoadingBranches') : t('quickNoBranches')),
        ),
        !loadingBranches && branches.length > 0 ? h('p', { className: 'ag-hint' }, t('quickBranchHint')) : null,
        currentBranch && currentBranch !== activeBranch
          ? h('p', { className: 'ag-hint' }, `${t('currentBranch')}: ${currentBranch}`)
          : null,
      ),
    ),
    data
      ? h(ModelSection, {
          data,
          selected,
          project,
          t,
          busy,
          run,
          refresh,
          setNotice,
          compact: true,
        })
      : null,
    data
      ? h(TargetsSection, {
          data,
          selected,
          project,
          t,
          busy,
          run,
          refresh,
          setNotice,
          compact: true,
        })
      : null,
  )
}
