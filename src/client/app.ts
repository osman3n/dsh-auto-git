import { CLIENT_CONTRIBUTION, PACKAGE_NAME } from '../manifest'
import { DICTS } from './locales'
import { ActivitySection, ModelSection, OverviewSection } from './overview'
import { TargetsSection } from './targets'
import { RepositorySetupModal } from './setup'
import {
  Banner,
  Card,
  Mark,
  STYLES,
  StatusPill,
  Toggle,
  basename,
  codeText,
  errorText,
  h,
  statusLabel,
  statusTone,
  useAutoGit,
  useEffect,
  useRef,
  useState,
} from './ui'

const TABS = [
  { id: 'overview', key: 'tabOverview' },
  { id: 'model', key: 'tabModel' },
  { id: 'targets', key: 'tabTargets' },
  { id: 'activity', key: 'tabActivity' },
]

function StyleTag() {
  return h('style', { key: 'auto-git-styles' }, STYLES)
}

// ---------------------------------------------------------------------------
// Conversation-header quick control
// ---------------------------------------------------------------------------

function QuickSwitch(props: any) {
  const { t, callRemote, sessionId, openSettings } = props
  const [open, setOpen] = useState(false)
  const [setupOpen, setSetupOpen] = useState(false)
  const [position, setPosition] = useState({ left: 12, top: 12 })
  const triggerRef = useRef<any>(null)
  const popoverRef = useRef<any>(null)
  const ag = useAutoGit(callRemote, sessionId)
  const data = ag.data
  const selected = data?.selected || null
  const project = selected?.projectId
    ? (data.projects || []).find((entry: any) => entry.id === selected.projectId)
    : null

  useEffect(() => {
    if (!open) return undefined
    const place = () => {
      const rect = triggerRef.current?.getBoundingClientRect?.()
      if (!rect || typeof window === 'undefined') return
      const width = Math.min(340, window.innerWidth - 24)
      const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12))
      const top = Math.max(12, Math.min(rect.bottom + 8, Math.max(12, window.innerHeight - 420)))
      setPosition({ left, top })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    const onPointerDown = (event: any) => {
      const target = event?.target
      if (triggerRef.current?.contains?.(target) || popoverRef.current?.contains?.(target)) return
      setOpen(false)
    }
    const onKeyDown = (event: any) => {
      if (event?.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const close = () => setOpen(false)
  const manage = () => {
    close()
    if (typeof openSettings === 'function') openSettings()
  }
  // A non-Git chat workspace is not an error state: clicking the button opens
  // the repository-creation flow, and the header stays quiet until then.
  const needsSetup = Boolean(selected && !selected.inGit && !selected.forgotten)
  const status = needsSetup ? undefined : selected?.status
  const label = needsSetup
    ? t('quickConnectAria')
    : status
      ? `${t('quickAria')} — ${statusLabel(t, status)}`
      : t('quickAria')
  const busy = Boolean(ag.busy)

  const toggle = (method: string, payload: any) => {
    void ag.run(method, { projectId: project?.id, ...payload })
  }

  let content: any
  if (!data) {
    content = ag.error
      ? h(Banner, {
          kind: 'error',
          text: errorText(t, ag.error),
          action: t('retry'),
          onAction: () => {
            ag.dismissError()
            void ag.load()
          },
        })
      : h('div', { className: 'ag-hint' }, t('loading'))
  } else if (!selected) {
    content = h('div', { className: 'ag-hint' }, t('quickNoProject'))
  } else if (!selected.inGit) {
    content = h('div', { className: 'ag-hint' }, t('quickNotGit'))
  } else if (selected.forgotten) {
    content = h('div', { className: 'ag-hint' }, t('quickForgotten'))
  } else if (!project) {
    content = h('div', { className: 'ag-hint' }, t('quickNoProject'))
  } else {
    const modelReady = Boolean(data.modelConfigured && data.modelAvailable)
    const warnings: string[] = Array.isArray(selected.warnings) ? selected.warnings : []
    const reasons: string[] = Array.isArray(selected.reasons) ? selected.reasons : []
    const reasonLines = [
      ...reasons.map((code) => ({ code, prefix: 'reason_', kind: undefined as string | undefined })),
      ...warnings.map((code) => ({ code, prefix: 'warning_', kind: 'warning' as string | undefined })),
    ]
    content = h(
      'div',
      { className: 'ag-pop-section' },
      reasonLines.length > 0
        ? h(
            'div',
            { className: 'ag-pop-reasons', style: { marginTop: 0, marginBottom: '6px' } },
            reasonLines.map((line, index) =>
              h(
                'div',
                { key: `${line.prefix}${line.code}-${index}`, className: 'ag-pop-reason', 'data-kind': line.kind },
                h('span', { 'aria-hidden': 'true' }, '•'),
                h('span', null, codeText(t, line.prefix, line.code, line.code)),
              ),
            ),
          )
        : null,
      h(
        'div',
        { className: 'ag-pop-row' },
        h('span', { className: 'ag-label' }, t('projectControl')),
        h(Toggle, {
          checked: Boolean(project.enabled),
          disabled: busy,
          label: t('projectControl'),
          onChange: (next: boolean) => toggle('toggleProject', { enabled: next }),
        }),
      ),
      h(
        'div',
        { className: 'ag-pop-row' },
        h('span', { className: 'ag-label' }, t('autoCommit')),
        h(Toggle, {
          checked: Boolean(project.autoCommit),
          disabled: busy || !project.enabled || !modelReady,
          label: t('autoCommit'),
          onChange: (next: boolean) => toggle('setProjectOptions', { autoCommit: next }),
        }),
      ),
      h(
        'div',
        { className: 'ag-pop-row' },
        h('span', { className: 'ag-label' }, t('autoPush')),
        h(Toggle, {
          checked: Boolean(project.autoPush),
          disabled: busy || !project.enabled,
          label: t('autoPush'),
          onChange: (next: boolean) => toggle('setProjectOptions', { autoPush: next }),
        }),
      ),
    )
  }

  return h(
    'div',
    { className: 'ag-quick' },
    h(StyleTag, null),
    h(
      'button',
      {
        ref: triggerRef,
        type: 'button',
        className: 'ag-quick-btn',
        'aria-label': label,
        'aria-haspopup': 'dialog',
        'aria-expanded': open ? 'true' : 'false',
        title: t('quickAria'),
        onClick: () => {
          if (needsSetup) {
            if (typeof ag.dismissError === 'function') ag.dismissError()
            setOpen(false)
            setSetupOpen(true)
          } else {
            setOpen((value: boolean) => !value)
          }
        },
      },
      h('span', { className: 'ag-dot', 'data-tone': status ? statusTone(status) : undefined }),
      h('span', { className: 'ag-quick-name' }, t('brand')),
      status ? h('span', { className: 'ag-quick-status' }, statusLabel(t, status)) : null,
    ),
    open
      ? h(
          'div',
          {
            ref: popoverRef,
            className: 'ag-popover',
            role: 'dialog',
            'aria-label': t('quickTitle'),
            style: { left: `${position.left}px`, top: `${position.top}px` },
          },
          h(
            'div',
            { className: 'ag-pop-head' },
            h(
              'div',
              { style: { display: 'flex', alignItems: 'flex-start', gap: '9px', minWidth: 0 } },
              h(Mark, { size: 24 }),
              h(
                'div',
                { style: { minWidth: 0 } },
                h('p', { className: 'ag-pop-title' }, t('quickTitle')),
                h('p', { className: 'ag-pop-sub' }, project ? basename(project.root) : t('quickHint')),
              ),
            ),
            selected ? h(StatusPill, { status: selected.status, t }) : null,
          ),
          ag.error && data
            ? h(Banner, {
                kind: 'error',
                text: errorText(t, ag.error),
                action: t('retry'),
                onAction: () => {
                  ag.dismissError()
                  void ag.load()
                },
                onDismiss: ag.dismissError,
                dismissLabel: t('dismiss'),
              })
            : null,
          content,
          h('div', { className: 'ag-pop-footer' }, h('button', { type: 'button', className: 'ag-btn ag-btn-sm', onClick: manage }, t('quickManage'))),
        )
      : null,
    setupOpen
      ? h(RepositorySetupModal, {
          t,
          data,
          sessionId,
          root: selected?.root || '',
          run: ag.run,
          refresh: ag.refresh,
          error: ag.error,
          dismissError: ag.dismissError,
          busy: Boolean(ag.busy),
          onClose: () => {
            setSetupOpen(false)
            if (typeof ag.dismissError === 'function') ag.dismissError()
          },
          onDone: () => {
            setSetupOpen(false)
            setOpen(true)
          },
        })
      : null,
  )
}

// ---------------------------------------------------------------------------
// Plugins -> Auto Git management panel
// ---------------------------------------------------------------------------

function Panel(props: any) {
  const { t, callRemote, openSettings } = props
  const [projectId, setProjectId] = useState<string | null>(null)
  const [section, setSection] = useState('overview')
  const [notice, setNotice] = useState<any>(null)
  const ag = useAutoGit(callRemote, undefined, projectId)
  const { data, error, busy, run, refresh, dismissError } = ag
  const localRequested = useRef(false)

  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(null), 6000)
    return () => clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    if (!data || localRequested.current) return
    localRequested.current = true
    void run('refreshLocalAccounts', {}).catch(() => undefined)
  }, [data, run])

  const selected = data?.selected || null
  const projects: any[] = Array.isArray(data?.projects) ? data.projects : []
  const project = selected?.projectId ? projects.find((entry: any) => entry.id === selected.projectId) : null
  const manualChoice = projectId || (selected?.projectId ? '__live__' : '__none__')
  const hasChoice = projects.length > 0 || Boolean(selected?.projectId)

  const changeProject = (event: any) => {
    const value = String(event?.target?.value || '')
    setNotice(null)
    setSection('overview')
    dismissError()
    if (value === '__live__' || value === '__none__' || !value) setProjectId(null)
    else setProjectId(value)
  }

  const options: any[] = []
  if (!projectId && selected?.projectId) {
    options.push(
      h('option', { key: '__live__', value: '__live__' }, `${t('currentChatProject')} — ${basename(selected.root)}`),
    )
  }
  for (const entry of projects) {
    options.push(h('option', { key: entry.id, value: entry.id }, `${basename(entry.root)} — ${entry.root}`))
  }
  if (!projectId && !selected?.projectId) {
    options.push(h('option', { key: '__none__', value: '__none__', disabled: true }, t('projectPlaceholder')))
  }

  const header = h(
    'div',
    { className: 'ag-head' },
    h(
      'div',
      { className: 'ag-title-wrap' },
      h(Mark, { size: 32 }),
      h(
        'div',
        { style: { minWidth: 0 } },
        h('h2', { className: 'ag-title' }, t('brand')),
        h('p', { className: 'ag-subtitle' }, t('subtitle')),
      ),
    ),
    h(
      'div',
      { className: 'ag-head-actions' },
      selected ? h(StatusPill, { status: selected.status, t }) : null,
      h(
        'button',
        {
          type: 'button',
          className: 'ag-btn ag-btn-sm',
          disabled: Boolean(busy),
          onClick: () => {
            dismissError()
            void refresh()
          },
        },
        t('refresh'),
      ),
    ),
  )

  const style = h(StyleTag, null)

  if (!data) {
    return h(
      'div',
      { className: 'ag-root' },
      style,
      header,
      error
        ? h(
            Card,
            null,
            h(Banner, {
              kind: 'error',
              text: errorText(t, error),
              action: t('retry'),
              onAction: () => {
                dismissError()
                void refresh()
              },
            }),
          )
        : h('div', { className: 'ag-empty', style: { marginTop: '10px' } }, t('loading')),
    )
  }

  const shared = {
    data,
    selected,
    project,
    t,
    busy,
    run,
    refresh,
    error,
    dismissError,
    setNotice,
    setProjectId,
  }

  let content: any
  if (section === 'model') content = h(ModelSection, shared)
  else if (section === 'targets') content = h(TargetsSection, shared)
  else if (section === 'activity') content = h(ActivitySection, shared)
  else content = h(OverviewSection, shared)

  return h(
    'div',
    { className: 'ag-root' },
    style,
    header,
    h(
      'div',
      { className: 'ag-toolbar' },
      h('label', { htmlFor: 'ag-auto-git-project', className: 'ag-label' }, t('project')),
      h(
        'select',
        {
          id: 'ag-auto-git-project',
          className: 'ag-select ag-project-select',
          value: manualChoice,
          disabled: !hasChoice,
          'aria-label': t('chooseProjectAria'),
          onChange: changeProject,
        },
        options,
      ),
    ),
    error
      ? h(Banner, {
          kind: 'error',
          text: errorText(t, error),
          action: t('retry'),
          onAction: () => {
            dismissError()
            void refresh()
          },
          onDismiss: dismissError,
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
      'div',
      { className: 'ag-tabs', role: 'tablist', 'aria-label': t('brand') },
      TABS.map((tab) =>
        h(
          'button',
          {
            key: tab.id,
            type: 'button',
            role: 'tab',
            className: 'ag-tab',
            'aria-selected': section === tab.id ? 'true' : 'false',
            onClick: () => {
              setNotice(null)
              setSection(tab.id)
            },
          },
          t(tab.key),
        ),
      ),
    ),
    h('div', { role: 'tabpanel' }, content),
  )
}

// ---------------------------------------------------------------------------
// Client entry
// ---------------------------------------------------------------------------

export const inject = ['slots', 'locale', 'remote', 'pluginNavigation']

export function apply(ctx: any): void {
  ctx.effect(() => ctx.locale.register('autoGit', DICTS), 'auto-git: panel strings')
  const t: any = ctx.locale.bind('autoGit')

  let mounting: any = null
  const ensureMounted = () => {
    if (!mounting) {
      mounting = Promise.resolve(ctx.remote.$mount(CLIENT_CONTRIBUTION)).catch((mountError: any) => {
        mounting = null
        throw mountError
      })
    }
    return mounting
  }

  const callRemote = async (method: string, payload: any = {}) => {
    await ensureMounted()
    const remote = ctx.get('remote.autoGit')
    if (!remote || typeof remote[method] !== 'function') {
      const unavailable: any = new Error(`Auto Git remote method ${method} is unavailable`)
      unavailable.code = 'remote_unavailable'
      throw unavailable
    }
    const result = await remote[method](payload ?? {})
    if (result && result.ok === false) {
      const failure = result.error || {}
      const callError: any = new Error(String(failure.message ?? failure.code ?? 'Auto Git request failed'))
      callError.code = String(failure.code ?? 'unknown')
      throw callError
    }
    return result && result.ok === true ? result.value : result
  }

  const openSettings = () => {
    try {
      const navigation = ctx.get('pluginNavigation')
      if (navigation && typeof navigation.openBundle === 'function') navigation.openBundle(PACKAGE_NAME)
    } catch (navigationError: any) {
      console.warn('[auto-git] Could not open the plugin settings page:', navigationError)
    }
  }

  const PanelPage = () => h(Panel, { t, callRemote, openSettings })
  const QuickSlot = (props: any) => h(QuickSwitch, { ...props, t, callRemote, openSettings })

  ctx.slots.inject('plugins.tab', () =>
    ctx.slots.register(
      {
        name: 'plugins.tab',
        id: 'auto-git',
        order: 65,
        label: () => t('brand'),
        locale: 'autoGit',
      },
      PanelPage,
    ),
  )

  ctx.slots.inject('conversation.session.header.utilities', () =>
    ctx.slots.register(
      {
        name: 'conversation.session.header.utilities',
        id: 'auto-git-quick',
        order: -4,
        locale: 'autoGit',
        inject: (sessionId: any) => ({ sessionId }),
      },
      QuickSlot,
    ),
  )
}
