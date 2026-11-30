import {
  COMPOSER_AREAS, PANES_AREA, atom, host, useComposerSession, useValue,
  type PluginContext,
} from '@hermes/plugin-sdk'
import { useLayoutEffect, useRef, useState } from 'react'
import type { Settings } from '../../shared/settings'
import type { QuotaStore } from '../quota'
import { labelCSS } from './label'
import { phaseCSS } from './phase'
import { avatarPlacement } from './placement'
import { createCompanionRuntime, paneId, type CompanionRuntime } from './runtime'
import { Avatar, CompanionPane, Figure } from './view'

export { companionMessages } from './messages'

function ComposerAnchor({ ctx, settings, runtime }: { ctx: PluginContext; settings: Settings; runtime: CompanionRuntime }) {
  const values = useValue(settings.state)
  const focused = useValue(host.state.focusedSessionId)
  const stored = useValue(host.state.focusedStoredSessionId)
  const open = useValue(runtime.visible)
  const paneEnabled = useValue(runtime.paneEnabled)
  const frame = useValue(runtime.frame)
  const { sessionId, storedSessionId } = useComposerSession()
  const position = values['companion.placement']
  const name = values['companion.name']
  const ownSession = sessionId === focused && (sessionId === null || stored === storedSessionId)
  // Clicking her moves her into the right panel; the small one steps away
  // while the panel shows the large portrait.
  const own = values['companion.avatar'] && ownSession && !(paneEnabled && open)
  const anchor = useRef<HTMLDivElement>(null)
  const origin = useRef<HTMLSpanElement>(null)
  const ruler = useRef<HTMLSpanElement>(null)
  const [placement, setPlacement] = useState<ReturnType<typeof avatarPlacement> | null>(null)
  useLayoutEffect(() => {
    const node = anchor.current
    const probe = origin.current
    const workspace = ruler.current
    if (!own || !node || !probe || !workspace) {
      setPlacement(null)
      return
    }
    let cancel: (() => void) | undefined
    function measure() {
      if (!node || !probe || !workspace) return
      const box = node.getBoundingClientRect()
      // The dock has a transform. Measure our own fixed containing block so
      // the avatar can sit above the conversation, below the host menus.
      // The ruler is as wide as the host's --workspace-right (the right-hand
      // panes), so the standing figure never stands behind them.
      const right = window.innerWidth - workspace.getBoundingClientRect().width
      const next = avatarPlacement(position, box, probe.getBoundingClientRect(), right)
      setPlacement(previous => box.width === 0 ? null
        : previous?.x === next.x && previous.y === next.y && previous.mode === next.mode ? previous : next)
    }
    function afterLayout() {
      cancel?.()
      cancel = ctx.setTimeout(measure, 0)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    observer.observe(probe)
    observer.observe(workspace)
    window.addEventListener('resize', measure)
    const paneVisibility = host.paneVisibility
    const stops = typeof paneVisibility === 'function'
      ? ['sessions', 'files', paneId].map(id => paneVisibility(id).listen(afterLayout)) : []
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      cancel?.()
      stops.forEach(stop => stop())
    }
  }, [ctx, own, position, sessionId, storedSessionId, values['layout.width']])
  return <>
    <style>{labelCSS(name) + (ownSession ? phaseCSS(frame.activity, values.motion) : '')}</style>
    {own && <>
      <div ref={anchor} aria-hidden="true" style={{
        position: 'absolute', insetInline: 0, insetBlockStart: 0, height: 0, pointerEvents: 'none',
      }}>
        <span ref={ruler} style={{ position: 'absolute', insetInlineStart: 0, width: 'var(--workspace-right, 0px)', height: 0 }} />
      </div>
      <span ref={origin} aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }} />
      {placement && (placement.mode === 'figure'
        ? <Figure runtime={runtime} name={name} x={placement.x} y={placement.y} />
        : <Avatar runtime={runtime} name={name} position={placement.mode} x={placement.x} y={placement.y} />)}
    </>}
  </>
}

function Pane({ settings, runtime, onReturn, quotaStore }: {
  settings: Settings; runtime: CompanionRuntime; onReturn: () => void; quotaStore?: QuotaStore
}) {
  const values = useValue(settings.state)
  return <CompanionPane runtime={runtime} name={values['companion.name']} onReturn={values['companion.avatar'] ? onReturn : undefined}
    onRename={name => settings.set('companion.name', name)} quotaStore={quotaStore} />
}

export function registerCompanion(ctx: PluginContext, settings: Settings, quotaStore?: QuotaStore) {
  const registered = atom(false)
  const runtime = createCompanionRuntime(ctx, settings, registered, () => {
    if (!removePane) registerPane()
  })
  ctx.register({ id: 'companion-anchor', area: COMPOSER_AREAS.top, render: () => <ComposerAnchor ctx={ctx} settings={settings} runtime={runtime} /> })
  let removePane: (() => void) | undefined
  const renderPane = () => <Pane settings={settings} runtime={runtime} onReturn={() => runtime.expanded.set(false)} quotaStore={quotaStore} />
  function registerPane() {
    removePane = ctx.register({
      id: 'companion', area: PANES_AREA, title: settings.state.get()['companion.name'],
      data: { placement: 'right', collapsible: true, defaultCollapsed: false, width: '320px' },
      render: renderPane,
    })
    registered.set(true)
  }
  // Withdraw only our own contribution. Other tabs in the same dock stay available.
  function withdrawPane() {
    removePane?.()
    removePane = undefined
    registered.set(false)
  }
  if (runtime.paneEnabled.get()) registerPane()
  ctx.onDispose(settings.state.listen((values, previous) => {
    const enabled = values['companion.pane']
    runtime.paneEnabled.set(enabled)
    if (!values['companion.avatar']) runtime.expanded.set(true)
    if (!enabled) {
      withdrawPane()
    } else if (!previous['companion.pane'] || (registered.get() && values['companion.name'] !== previous['companion.name']) ||
      (!values['companion.avatar'] && previous['companion.avatar'] && !registered.get())) registerPane()
  }))
}
