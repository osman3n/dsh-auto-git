import { en } from './locales'

const React: any = require('react')

export const h: any = React.createElement
export const useState: <S>(
  initial: S | (() => S),
) => [S, (value: S | ((previous: S) => S)) => void] = React.useState
export const useEffect: (effect: () => void | (() => void), dependencies?: readonly any[]) => void = React.useEffect
export const useMemo: <T>(factory: () => T, dependencies?: readonly any[]) => T = React.useMemo
export const useRef: <T>(initial: T) => { current: T } = React.useRef
export const useCallback: <T extends (...args: any[]) => any>(callback: T, dependencies?: readonly any[]) => T =
  React.useCallback

export function cx(...parts: any[]): string {
  return parts.filter(Boolean).join(' ')
}

export function hasKey(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(en, key)
}

export function codeText(t: (key: any) => string, prefix: string, code: any, fallback = ''): string {
  if (code === undefined || code === null || code === '') return fallback
  const key = `${prefix}${String(code)}`
  return hasKey(key) ? t(key) : fallback || String(code)
}

export function blockText(t: (key: any) => string, code: any): string {
  if (!code) return ''
  const blockKey = `block_${String(code)}`
  if (hasKey(blockKey)) return t(blockKey)
  const errKey = `err_${String(code)}`
  if (hasKey(errKey)) return t(errKey)
  return String(code)
}

export function errorText(t: (key: any) => string, error: any): string {
  if (!error) return t('err_unknown')
  const code = error.code ? String(error.code) : 'unknown'
  const key = `err_${code}`
  const friendly = hasKey(key) ? t(key) : ''
  const detail = error.message ? String(error.message) : ''
  if (friendly && detail && detail !== friendly) return `${friendly} (${code}: ${detail})`
  return friendly || detail || String(code)
}

export function normalizeError(error: any): { code: string; message: string } {
  if (error && typeof error === 'object') {
    return {
      code: typeof error.code === 'string' && error.code ? error.code : 'unknown',
      message: typeof error.message === 'string' ? error.message : String(error),
    }
  }
  return { code: 'unknown', message: String(error ?? '') }
}

export function basename(path: any): string {
  if (typeof path !== 'string') return ''
  return path.replace(/[\\/]+$/, '').split(/[\\/]/).pop() || path
}

export function shortHash(hash: any): string {
  return typeof hash === 'string' ? hash.slice(0, 8) : ''
}

export function formatTime(iso: any): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return String(iso)
  return date.toLocaleString()
}

export const STATUS_TONES: Record<string, string> = {
  off: 'muted',
  paused: 'warn',
  observing: 'success',
  judging: 'info',
  committing: 'info',
  pushing: 'info',
  action_required: 'error',
  not_git: 'muted',
}

export function statusLabel(t: (key: any) => string, status: any): string {
  return codeText(t, 'status_', status, String(status ?? ''))
}

export function statusTone(status: any): string {
  return STATUS_TONES[String(status)] || 'muted'
}

export const PLATFORMS = [
  { id: 'github', labelKey: 'platform_github' },
  { id: 'gitlab', labelKey: 'platform_gitlab' },
  { id: 'gitea', labelKey: 'platform_gitea' },
  { id: 'generic', labelKey: 'platform_generic' },
]

export function useAutoGit(callRemote: any, sessionId?: string, projectId?: string | null) {
  const [data, setData] = useState<any>(null)
  const [loadError, setLoadError] = useState<any>(null)
  const [actionError, setActionError] = useState<any>(null)
  const [busy, setBusy] = useState<any>(null)
  const seq = useRef(0)
  const alive = useRef(true)

  const context = useMemo(() => {
    const value: any = {}
    if (sessionId) value.sessionId = sessionId
    else if (projectId) value.projectId = projectId
    return value
  }, [sessionId, projectId])

  const load = useCallback(async () => {
    const id = ++seq.current
    try {
      const res = await callRemote('getState', { ...context })
      if (alive.current && id === seq.current) {
        setData(res)
        setLoadError(null)
      }
      return res
    } catch (error) {
      if (alive.current && id === seq.current) setLoadError(normalizeError(error))
      return undefined
    }
  }, [callRemote, context])

  useEffect(() => {
    alive.current = true
    void load()
    const timer = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState !== 'hidden') void load()
    }, 3500)
    return () => {
      alive.current = false
      clearInterval(timer)
    }
  }, [load])

  const run = useCallback(async (method: string, payload: any = {}) => {
    const id = ++seq.current
    setBusy(method)
    setActionError(null)
    try {
      const res = await callRemote(method, { ...context, ...payload })
      if (alive.current && res && typeof res === 'object' && Array.isArray(res.projects) && 'selected' in res) {
        setData(res)
      }
      return res
    } catch (error) {
      if (alive.current) setActionError(normalizeError(error))
      return undefined
    } finally {
      if (alive.current) setBusy(null)
    }
  }, [callRemote, context])

  const dismissError = useCallback(() => {
    setActionError(null)
    setLoadError(null)
  }, [])

  return {
    data,
    error: actionError || loadError,
    busy,
    load,
    refresh: load,
    run,
    dismissError,
  }
}

export function Toggle(props: any) {
  const { checked, onChange, disabled, label } = props
  return h(
    'button',
    {
      type: 'button',
      role: 'switch',
      'aria-checked': checked ? 'true' : 'false',
      'aria-label': label,
      disabled: Boolean(disabled),
      className: 'ag-switch',
      onClick: () => {
        if (!disabled) onChange(!checked)
      },
    },
    h('span', { className: 'ag-switch-knob' }),
  )
}

export function OnOffSwitch(props: any) {
  const { checked, onChange, disabled, label, onLabel, offLabel } = props
  return h(
    'button',
    {
      type: 'button',
      role: 'switch',
      'aria-checked': checked ? 'true' : 'false',
      'aria-label': label,
      disabled: Boolean(disabled),
      className: 'ag-onoff',
      onClick: () => {
        if (!disabled) onChange(!checked)
      },
    },
    h('span', { className: 'ag-onoff-opt ag-onoff-off', 'aria-hidden': 'true' }, offLabel),
    h('span', { className: 'ag-onoff-opt ag-onoff-on', 'aria-hidden': 'true' }, onLabel),
  )
}

export function StatusPill(props: any) {
  const { status, t } = props
  return h(
    'span',
    { className: 'ag-pill', 'data-tone': statusTone(status) },
    h('span', { className: 'ag-pill-dot' }),
    statusLabel(t, status),
  )
}

export function Card(props: any) {
  const { title, desc, actions, children, className } = props
  return h(
    'section',
    { className: cx('ag-card', className) },
    (title || desc || actions)
      ? h(
          'div',
          { className: 'ag-card-head' },
          h(
            'div',
            { className: 'ag-card-copy' },
            title ? h('h3', { className: 'ag-card-title' }, title) : null,
            desc ? h('p', { className: 'ag-card-desc' }, desc) : null,
          ),
          actions ? h('div', { className: 'ag-card-actions' }, actions) : null,
        )
      : null,
    children,
  )
}

export function Banner(props: any) {
  const { kind, text, action, onAction, onDismiss, dismissLabel } = props
  return h(
    'div',
    { className: 'ag-banner', 'data-kind': kind || 'info', role: kind === 'error' ? 'alert' : 'status' },
    h('div', { className: 'ag-banner-main' }, text),
    action && onAction ? h('button', { type: 'button', className: 'ag-btn ag-btn-sm', onClick: onAction }, action) : null,
    onDismiss ? h('button', { type: 'button', className: 'ag-btn ag-btn-sm ag-btn-ghost', onClick: onDismiss, 'aria-label': dismissLabel }, '×') : null,
  )
}

export function Mark(props: any) {
  const size = props?.size || 26
  return h(
    'svg',
    { viewBox: '0 0 28 28', width: size, height: size, 'aria-hidden': 'true', fill: 'none' },
    h('rect', { x: 1.5, y: 1.5, width: 25, height: 25, rx: 8, fill: 'var(--dsw-alias-bg-layer-2)', stroke: 'var(--dsw-alias-border-l2)' }),
    h('path', { d: 'M11 6v11.2a4.3 4.3 0 1 0 2 3.6V10.3h4.2a3.2 3.2 0 1 0-2.1-2.9', stroke: 'var(--dsw-alias-brand-primary)', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' }),
  )
}

export function BranchIcon(props: any) {
  const size = props?.size || 14
  return h(
    'svg',
    { viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' },
    h('circle', { cx: 4, cy: 3.5, r: 1.6 }),
    h('circle', { cx: 4, cy: 12.5, r: 1.6 }),
    h('circle', { cx: 12, cy: 5.5, r: 1.6 }),
    h('path', { d: 'M4 5.1v5.8M12 7.1c0 2.4-3.5 2.4-6.5 3.2' }),
  )
}

export function GearIcon(props: any) {
  const size = props?.size || 14
  return h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: size,
      height: size,
      'aria-hidden': 'true',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.9,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    h('circle', { cx: 12, cy: 12, r: 3 }),
    h('path', {
      d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.78.34h.04A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.04a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z',
    }),
  )
}

export const STYLES = `
.ag-root{width:100%;max-width:1000px;margin:0 auto;padding:22px 24px 40px;box-sizing:border-box;display:flex;flex-direction:column;gap:16px;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.55;font-family:inherit}
.ag-root *,.ag-quick *,.ag-popover *{box-sizing:border-box}
.ag-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
.ag-title-wrap{display:flex;align-items:center;gap:12px;min-width:0}
.ag-title{margin:0;font-size:20px;line-height:1.3;font-weight:650;letter-spacing:-.01em}
.ag-subtitle{margin:2px 0 0;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:1.5}
.ag-head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ag-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);padding:6px 12px;font:inherit;font-size:12.5px;font-weight:550;line-height:1.4;cursor:pointer;white-space:nowrap;transition:border-color .12s,color .12s,background .12s}
.ag-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.ag-btn:focus-visible,.ag-switch:focus-visible,.ag-tab:focus-visible,.ag-input:focus-visible,.ag-select:focus-visible,.ag-textarea:focus-visible,.ag-quick-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.ag-btn:disabled{opacity:.48;cursor:not-allowed}
.ag-btn-primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:#fff}
.ag-btn-primary:hover:not(:disabled){filter:brightness(1.08);color:#fff}
.ag-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,var(--dsw-alias-border-l2))}
.ag-btn-danger:hover:not(:disabled){border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.ag-btn-ghost{border-color:transparent;background:transparent;color:var(--dsw-alias-label-secondary)}
.ag-btn-sm{padding:4px 9px;font-size:12px;border-radius:7px}
.ag-icon-btn{border:0;background:transparent;padding:2px 5px;color:var(--dsw-alias-label-secondary);font:inherit;font-size:16px;line-height:1;cursor:pointer;border-radius:5px}
.ag-icon-btn:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2)}
.ag-banner{display:flex;align-items:flex-start;gap:10px;padding:9px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12.5px;line-height:1.5}
.ag-banner[data-kind="error"]{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-layer-1));border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,var(--dsw-alias-border-l2))}
.ag-banner[data-kind="ok"]{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,var(--dsw-alias-bg-layer-1));border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 32%,var(--dsw-alias-border-l2))}
.ag-banner-main{flex:1;min-width:0;overflow-wrap:anywhere}
.ag-toolbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.ag-project-label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.ag-project-select{min-width:220px;max-width:100%}
.ag-pill{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:600;line-height:1.5;white-space:nowrap;border:1px solid transparent}
.ag-pill[data-tone="success"]{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 24%,transparent)}
.ag-pill[data-tone="warn"]{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 13%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 25%,transparent)}
.ag-pill[data-tone="error"]{color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 24%,transparent)}
.ag-pill[data-tone="info"]{color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,transparent)}
.ag-pill[data-tone="muted"]{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l1)}
.ag-pill-dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex:0 0 auto}
.ag-tabs{display:flex;align-items:center;gap:2px;overflow-x:auto;border-bottom:1px solid var(--dsw-alias-border-l2);padding:0 2px}
.ag-tab{appearance:none;background:transparent;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;padding:8px 12px;font:inherit;font-size:13px;font-weight:550;color:var(--dsw-alias-label-secondary);cursor:pointer;white-space:nowrap}
.ag-tab:hover{color:var(--dsw-alias-label-primary)}
.ag-tab[aria-selected="true"]{color:var(--dsw-alias-brand-primary);border-bottom-color:var(--dsw-alias-brand-primary)}
.ag-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:14px;padding:18px;min-width:0}
.ag-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}
.ag-card-copy{min-width:0;flex:1}
.ag-card-title{margin:0;font-size:14px;font-weight:650;line-height:1.4}
.ag-card-desc{margin:3px 0 0;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:1.55}
.ag-card-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:0 0 auto}
.ag-stack{display:flex;flex-direction:column;gap:14px;min-width:0}
.ag-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.ag-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.ag-stat{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:9px 11px;min-width:0}
.ag-stat-label{font-size:11px;font-weight:600;letter-spacing:.03em;color:var(--dsw-alias-label-secondary)}
.ag-stat-value{margin-top:2px;font-size:12.5px;font-weight:600;overflow-wrap:anywhere;display:flex;align-items:center;gap:5px;min-width:0}
.ag-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;overflow-wrap:anywhere}
.ag-toggle-row{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:11px 0;border-top:1px solid var(--dsw-alias-border-l1)}
.ag-toggle-row:first-child{border-top:0;padding-top:0}
.ag-toggle-row:last-child{padding-bottom:0}
.ag-toggle-copy{min-width:0;flex:1}
.ag-label{font-size:13px;font-weight:600;line-height:1.4}
.ag-hint{margin:2px 0 0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5}
.ag-hint-block{margin:0 0 10px}
.ag-switch{appearance:none;flex:0 0 auto;width:40px;height:23px;padding:2.5px;border:0;border-radius:999px;background:var(--dsw-alias-border-l2);cursor:pointer;transition:background .15s ease}
.ag-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary)}
.ag-switch:disabled{opacity:.42;cursor:not-allowed}
.ag-switch-knob{display:block;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s ease}
.ag-switch[aria-checked="true"] .ag-switch-knob{transform:translateX(17px)}
.ag-onoff{appearance:none;display:inline-flex;align-items:center;gap:2px;flex:0 0 auto;height:28px;padding:2px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer}
.ag-onoff:disabled{opacity:.42;cursor:not-allowed}
.ag-onoff-opt{display:inline-flex;align-items:center;justify-content:center;height:22px;min-width:34px;padding:0 9px;border-radius:999px;font-weight:600;transition:background .15s ease,color .15s ease}
.ag-onoff[aria-checked="false"] .ag-onoff-off{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base)}
.ag-onoff[aria-checked="true"] .ag-onoff-on{background:var(--dsw-alias-state-success-primary,#16a34a);color:var(--dsw-alias-bg-base)}
.ag-callout{display:flex;align-items:flex-start;gap:8px;justify-content:space-between;flex-wrap:wrap;border-left:3px solid var(--dsw-alias-brand-primary);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,transparent);padding:9px 12px;margin-top:10px;font-size:12px;line-height:1.5}
.ag-callout-warn{border-left-color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 9%,transparent)}
.ag-callout-danger{border-left-color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent)}
.ag-callout-main{min-width:0;flex:1}
.ag-callout-title{font-size:12px;font-weight:650;margin:0 0 2px}
.ag-reason-list{margin:4px 0 0;padding-left:18px}
.ag-reason-list li{margin:1px 0}
.ag-divider{height:1px;background:var(--dsw-alias-border-l1);margin:14px 0}
.ag-empty{padding:14px 12px;border:1px dashed var(--dsw-alias-border-l2);border-radius:10px;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:1.55;text-align:center}
.ag-list{display:flex;flex-direction:column;gap:8px;min-width:0}
.ag-item{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:11px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);min-width:0}
.ag-item-main{min-width:0;flex:1}
.ag-item-title{font-size:13px;font-weight:600;overflow-wrap:anywhere}
.ag-item-meta{margin-top:2px;color:var(--dsw-alias-label-secondary);font-size:12px;overflow-wrap:anywhere}
.ag-item-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;flex:0 0 auto}
.ag-form{display:flex;flex-direction:column;gap:12px}
.ag-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ag-field{display:flex;flex-direction:column;gap:5px;min-width:0}
.ag-field-label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.ag-input,.ag-select,.ag-textarea{width:100%;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:7px 10px;font:inherit;font-size:12.5px;line-height:1.5;min-width:0}
.ag-input::placeholder,.ag-textarea::placeholder{color:var(--dsw-alias-label-secondary);opacity:.7}
.ag-textarea{resize:vertical;min-height:74px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px}
.ag-inline-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ag-link{color:var(--dsw-alias-brand-primary);text-decoration:none;font-size:12px;font-weight:550}
.ag-link:hover{text-decoration:underline}
.ag-tag{display:inline-flex;align-items:center;padding:1px 7px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:600;white-space:nowrap}
.ag-target{display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);min-width:0}
.ag-target-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.ag-target-title{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}
.ag-target-title strong{font-size:13px;font-weight:600;overflow-wrap:anywhere}
.ag-target-meta{margin-top:2px;color:var(--dsw-alias-label-secondary);font-size:12px;overflow-wrap:anywhere}
.ag-target-actions{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.ag-inline-toggle{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.ag-target-note{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.5}
.ag-target-note-warn{color:var(--dsw-alias-state-warn-primary)}
.ag-account-pick{display:inline-flex;align-items:center;gap:7px;cursor:pointer;min-width:0}
.ag-account-pick input{accent-color:var(--dsw-alias-brand-primary);margin:0;flex:0 0 auto;cursor:pointer}
.ag-account-pick input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.ag-account-off .ag-account-pick strong{color:var(--dsw-alias-label-secondary)}
.ag-tag-off{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 12%,transparent)}
.ag-inline-error{font-size:12px;line-height:1.5;color:var(--dsw-alias-state-error-primary);overflow-wrap:anywhere}
.ag-inline-ok{font-size:12px;line-height:1.5;color:var(--dsw-alias-state-success-primary)}
.ag-check-list{display:flex;flex-direction:column;gap:2px;max-height:260px;overflow-y:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:5px;background:var(--dsw-alias-bg-base)}
.ag-check{display:flex;align-items:center;gap:9px;padding:6px 7px;border-radius:7px;cursor:pointer;font-size:12.5px}
.ag-check:hover{background:var(--dsw-alias-bg-layer-2)}
.ag-check input{accent-color:var(--dsw-alias-brand-primary);margin:0;flex:0 0 auto}
.ag-check-main{min-width:0;flex:1;overflow-wrap:anywhere}
.ag-check-sub{display:block;color:var(--dsw-alias-label-secondary);font-size:11.5px;overflow-wrap:anywhere}
.ag-check-tags{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin-left:auto}
.ag-manual-targets{display:flex;flex-direction:column;gap:2px}
.ag-push-results{display:flex;flex-direction:column;gap:6px;margin-top:10px}
.ag-push-result{display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);font-size:12px}
.ag-push-result-main{min-width:0;flex:1;overflow-wrap:anywhere}
.ag-activity-item{padding:11px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);min-width:0}
.ag-activity-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ag-activity-time{margin-left:auto;color:var(--dsw-alias-label-secondary);font-size:11.5px;white-space:nowrap}
.ag-history-branch{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.ag-activity-reason{margin-top:5px;font-size:12px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.ag-activity-reason strong{color:var(--dsw-alias-label-primary);font-weight:600}
.ag-commit-line{display:flex;align-items:baseline;gap:8px;margin-top:6px;font-size:12.5px;overflow-wrap:anywhere}
.ag-commit-line code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;color:var(--dsw-alias-brand-primary);flex:0 0 auto}
.ag-details{margin-top:6px;font-size:12px}
.ag-details summary{cursor:pointer;color:var(--dsw-alias-label-secondary);font-weight:550}
.ag-details ul{margin:5px 0 0;padding-left:18px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;overflow-wrap:anywhere}
.ag-actions-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:12px}
.ag-danger-link{appearance:none;border:0;background:transparent;padding:0;color:var(--dsw-alias-state-error-primary);font:inherit;font-size:12px;cursor:pointer;text-decoration:underline;text-underline-offset:2px}
.ag-center{display:flex;align-items:center;justify-content:center;gap:8px;padding:28px 12px;color:var(--dsw-alias-label-secondary);font-size:13px}
.ag-spinner{width:14px;height:14px;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;animation:ag-spin .8s linear infinite}
@keyframes ag-spin{to{transform:rotate(360deg)}}
@media (max-width:720px){.ag-root{padding:16px 13px 30px}.ag-grid-3,.ag-grid-2,.ag-form-grid{grid-template-columns:1fr}.ag-card{padding:14px}.ag-project-select{min-width:160px;flex:1}}

.ag-quick{display:inline-flex;align-items:center;gap:2px}
.ag-quick-btn{appearance:none;display:inline-flex;align-items:center;gap:6px;height:28px;max-width:190px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap}
.ag-quick-btn:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-brand-primary)}
.ag-quick-name{font-weight:600;color:var(--dsw-alias-label-primary)}
.ag-dot{width:8px;height:8px;border-radius:50%;flex:0 0 auto;background:transparent;border:1.5px solid var(--dsw-alias-label-tertiary)}
.ag-dot[data-tone="muted"]{background:transparent;border-color:var(--dsw-alias-label-tertiary)}
.ag-dot[data-tone="success"]{background:var(--dsw-alias-state-success-primary,#22c55e);border-color:var(--dsw-alias-state-success-primary,#22c55e);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-state-success-primary,#22c55e) 18%,transparent)}
.ag-dot[data-tone="warn"]{background:var(--dsw-alias-state-warn-primary)}
.ag-dot[data-tone="error"]{background:var(--dsw-alias-state-error-primary)}
.ag-dot[data-tone="info"]{background:var(--dsw-alias-brand-primary)}
.ag-popover{position:fixed;z-index:9999;width:340px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);overflow-y:auto;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 14px 40px rgba(0,0,0,.26);padding:14px;display:flex;flex-direction:column;gap:10px;font-size:13px;line-height:1.5;text-align:left}
.ag-pop-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.ag-pop-title{margin:0;font-size:14px;font-weight:650}
.ag-pop-sub{margin:2px 0 0;color:var(--dsw-alias-label-secondary);font-size:11.5px;overflow-wrap:anywhere}
.ag-pop-section{display:flex;flex-direction:column;gap:0;border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px}
.ag-pop-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:5px 0}
.ag-pop-reasons{margin:4px 0 0;padding-left:16px;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.ag-pop-reason{display:flex;align-items:flex-start;gap:6px;margin:2px 0;font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.45}
.ag-pop-reason[data-kind="warning"]{color:var(--dsw-alias-state-warn-primary)}
.ag-pop-settings{appearance:none;display:flex;align-items:center;gap:7px;width:100%;padding:8px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;font-weight:550;text-align:left;cursor:pointer}
.ag-pop-settings:hover{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}
.ag-pop-settings:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.ag-pop-settings svg{flex:0 0 auto;color:var(--dsw-alias-label-secondary)}
.ag-pop-settings-chevron{margin-left:auto;color:var(--dsw-alias-label-secondary);font-size:16px;line-height:1}
.ag-pop-branch{border-top:1px solid var(--dsw-alias-border-l1);margin-top:3px;padding-top:9px}
.ag-branch-btn{appearance:none;display:inline-flex;align-items:center;gap:6px;max-width:200px;height:26px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:550;line-height:1;cursor:pointer;white-space:nowrap}
.ag-branch-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.ag-branch-btn:focus-visible,.ag-branch-opt:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.ag-branch-btn:disabled{opacity:.5;cursor:not-allowed}
.ag-branch-btn svg{flex:0 0 auto;color:var(--dsw-alias-label-secondary)}
.ag-branch-btn-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ag-branch-caret{margin-left:1px;font-size:10px;line-height:1;color:var(--dsw-alias-label-secondary)}
.ag-branch-menu{display:flex;flex-direction:column;gap:1px;max-height:168px;overflow-y:auto;margin:0 0 4px;padding:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-base)}
.ag-branch-opt{appearance:none;display:flex;align-items:center;gap:8px;width:100%;padding:6px 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;line-height:1.4;text-align:left;cursor:pointer}
.ag-branch-opt:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}
.ag-branch-opt:disabled{opacity:.5;cursor:not-allowed}
.ag-branch-opt[aria-checked="true"]{color:var(--dsw-alias-brand-primary);font-weight:600}
.ag-branch-opt-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ag-branch-check{flex:0 0 auto;font-size:12px}
.ag-modal-backdrop{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.46);backdrop-filter:blur(4px);overflow-y:auto;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5;font-family:inherit;text-align:left}
.ag-modal-backdrop-top{z-index:10010}
.ag-modal-backdrop *{box-sizing:border-box}
.ag-modal{position:relative;display:flex;flex-direction:column;width:min(520px,100%);max-height:calc(100vh - 48px);overflow:hidden;border:1px solid var(--dsw-alias-border-l2);border-radius:16px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 22px 60px rgba(0,0,0,.35);font-size:13px;line-height:1.5;font-family:inherit;text-align:left}
.ag-modal-wide{width:min(620px,100%)}
.ag-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:18px 20px 12px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.ag-modal-title{margin:0;font-size:17px;line-height:1.3;font-weight:650;letter-spacing:-.01em}
.ag-modal-desc{margin:5px 0 0;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:1.55}
.ag-modal-close{appearance:none;flex:0 0 auto;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:20px;line-height:1;cursor:pointer}
.ag-modal-close:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.ag-modal-body{padding:16px 20px 20px;overflow-y:auto;display:flex;flex-direction:column;gap:12px}
.ag-modal-body .ag-hint{margin-top:0}
.ag-quick-card,.ag-compact-settings .ag-card{padding:13px 14px;border-radius:12px}
.ag-quick-card .ag-card-head,.ag-compact-settings .ag-card-head{margin-bottom:9px}
.ag-compact-settings{gap:10px}
.ag-compact-settings .ag-stack{gap:10px}
.ag-compact-settings .ag-target{padding:9px 10px;gap:6px}
.ag-modal-actions{display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px}
.ag-modal .ag-banner{margin:0}
.ag-fieldset{border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:6px;min-width:0}
.ag-fieldset legend{padding:0}
.ag-visibility-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ag-visibility-option{display:flex;align-items:flex-start;gap:9px;padding:10px 11px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-base);cursor:pointer;min-width:0;transition:border-color .12s,background .12s}
.ag-visibility-option:hover{border-color:var(--dsw-alias-brand-primary)}
.ag-visibility-option input{accent-color:var(--dsw-alias-brand-primary);margin:3px 0 0;flex:0 0 auto}
.ag-visibility-option strong{display:block;font-size:13px;font-weight:600}
.ag-visibility-hint{display:block;margin-top:1px;color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.45}
.ag-visibility-option.ag-visibility-selected{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,var(--dsw-alias-bg-base))}
.ag-account-pick-row{align-items:stretch;flex-wrap:nowrap}
.ag-account-pick-row .ag-select{flex:1;min-width:0}
.ag-setup-note{padding:8px 10px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1)}
@media (max-width:560px){.ag-modal-backdrop{padding:12px}.ag-modal{max-height:calc(100vh - 24px)}.ag-modal-head,.ag-modal-body{padding-left:14px;padding-right:14px}.ag-visibility-grid{grid-template-columns:1fr}.ag-account-pick-row{flex-wrap:wrap}.ag-account-pick-row .ag-select{flex-basis:100%}}
` 
