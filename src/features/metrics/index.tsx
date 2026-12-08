import { COMPOSER_AREAS, Popover, PopoverContent, PopoverTrigger, atom, host, usePluginI18n, useValue, type PluginContext, type ReadableAtom, type RpcEvent } from '@hermes/plugin-sdk'
import { useEffect, useId, useState } from 'react'
import { PLUGIN_ID } from '../../shared/i18n'
import { prefersReducedMotion } from '../../shared/motion'
import { radius } from '../../shared/radius'
import type { Settings, SettingsValues } from '../../shared/settings'
import { ContextCard } from './card'
import { formatCartEffort, formatCartModel, type NormalizedCatalog } from './presets'
import { metricsCSS } from './style'
import { applyPick, modelArgs, sameModel, type Pick } from './switch'

export { metricsMessages } from './messages'

type DraftState = { connectionId: string; profile: string; sessionId: string | null; status: string }

function createDraftSwitch(ctx: PluginContext) {
  const state = atom<DraftState | null>(null)
  let cancel: (() => void) | undefined
  ctx.onDispose(() => cancel?.())

  function submit(connectionId: string, profile: string, pick: Pick) {
    if (cancel) throw new Error(ctx.i18n.t('metrics.switching'))
    const command = '/model ' + modelArgs(pick)
    const pending: DraftState = { connectionId, profile, sessionId: null, status: 'switching' }
    let active = true, finishing = false, claimed: string | null = null, committed: string | null = null
    const stops: (() => void)[] = []
    const ownerMatches = () => host.state.connectionId.get() === connectionId && (host.state.profile.get() || 'default') === profile
    function finish(status: string) {
      if (!active) return
      active = false; stops.forEach(s => s()); cancel = undefined; state.set({ ...pending, status })
    }
    function sync() {
      if (!active) return
      const id = host.state.activeSessionId.get()
      if (!ownerMatches() || (claimed && id !== claimed)) { finish('unconfirmed'); return }
      if (!id) return
      claimed = id
      if (pending.sessionId !== id) { pending.sessionId = id; state.set({ ...pending }) }
      if (finishing || committed !== id || host.state.focusedSessionId.get() !== id) return
      finishing = true
      const current = () => active && ownerMatches() && host.state.activeSessionId.get() === id && host.state.focusedSessionId.get() === id
      if (!pick.effort) { finish('switched'); return }
      void Promise.resolve()
        .then(() => applyPick(host.request, { session_id: id, profile }, pick, true, current, undefined, true))
        .then(r => finish(r.status), () => finish('effortPending'))
    }
    function onCommit(event: RpcEvent) {
      const id = event.session_id
      const info = event.payload as { operation?: string; status?: string; model?: string; provider?: string }
      if (!id || !info || event.replayed || (claimed && claimed !== id) ||
        (event.connectionId && event.connectionId !== connectionId) || (event.profile && event.profile !== profile)) return
      if (info.operation !== 'model' || (info.status && !['committed', 'applied'].includes(info.status))) return
      if (!sameModel(pick, info)) return
      committed = id
      sync()
    }
    cancel = () => finish('unconfirmed')
    stops.push(
      ctx.onEvent('session.updated', onCommit),
      host.state.activeSessionId.listen(sync), host.state.focusedSessionId.listen(sync),
      host.state.connectionId.listen(sync), host.state.profile.listen(sync),
      ctx.setTimeout(() => finish('unconfirmed'), 60_000),
    )
    state.set({ ...pending })
    try {
      if (!host.composer.submit('new', command)) throw new Error(ctx.i18n.t('metrics.switchError'))
    } catch (error) { finish('switchError'); throw error }
    sync()
  }

  return { state, submit, clear() { if (!cancel) state.set(null) } }
}

export type DraftSwitch = ReturnType<typeof createDraftSwitch>

type PillMirror = { model: string; effort: string }

function Metrics({ ctx, values, drafts, pillMirror }: {
  ctx: PluginContext
  values: SettingsValues
  drafts: DraftSwitch
  pillMirror: ReadableAtom<PillMirror>
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const titleId = useId()
  const focusedId = useValue(host.state.focusedSessionId)
  const owner = useValue(host.state.focusedSessionOwner)
  const connection = useValue(host.state.connectionId)
  const profile = useValue(host.state.profile)
  const mirrored = useValue(pillMirror)
  const hostModel = useValue(host.state.model)
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed')
  const scope = JSON.stringify([owner?.connectionId ?? connection, owner?.profile ?? profile, focusedId])
  const [cache, setCache] = useState<{ scope: string; catalog: NormalizedCatalog } | null>(null)
  const duration = prefersReducedMotion() ? 0 : values.motion === 'reduced' ? 80 : 160
  const modelLabel = formatCartModel(mirrored.model || hostModel) || t('metrics.title')
  const effortLabel = formatCartEffort(mirrored.effort)

  useEffect(() => {
    if (phase !== 'closing') return
    if (duration === 0) { setPhase('closed'); return }
    return ctx.setTimeout(() => setPhase('closed'), duration)
  }, [ctx, duration, phase])

  const onOpenChange = (next: boolean) => setPhase(next ? 'open' : duration ? 'closing' : 'closed')

  return <div className="bl-metrics-slot">
    <style>{metricsCSS}</style>
    <Popover open={phase !== 'closed'} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button className="bl-metrics-button" type="button" aria-label={t('metrics.title')} title={t('metrics.contextTip')}>
          <svg className="bl-metrics-cart-ico" aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M2.25 3.25c0-.83.67-1.5 1.5-1.5h7.15c.4 0 .78.16 1.06.44l1.35 1.35c.28.28.44.66.44 1.06v8.15c0 .83-.67 1.5-1.5 1.5h-8.5c-.83 0-1.5-.67-1.5-1.5v-9.5Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
            <path d="M4.5 4.1h5.2M4.5 5.8h5.2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity="0.65" />
            <rect x="4.5" y="7.8" width="7" height="4.4" rx="1" fill="var(--bl-gb-primary)" />
          </svg>
          <span className="bl-metrics-model">{modelLabel}</span>
          {effortLabel && <small className="bl-metrics-effort">{effortLabel}</small>}
          <svg className="bl-metrics-caret" aria-hidden="true" width="11" height="11" viewBox="0 0 12 12" fill="none">
            <path d="M3 4.5 6 7.5 9 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </PopoverTrigger>
      {phase !== 'closed' && <PopoverContent className="bl-metrics-context-card" variant="menu"
        side="top" align="end" sideOffset={8} collisionPadding={8} aria-labelledby={titleId}
        style={{
          width: 'min(464px, calc(100vw - 16px))', boxSizing: 'border-box', padding: 0,
          borderRadius: radius.card, border: 'none', background: 'transparent', backdropFilter: 'none',
          boxShadow: 'none', overflow: 'visible',
          maxHeight: 'min(calc(100vh - 16px), var(--radix-popover-content-available-height, 100vh))',
          animation: duration ? (phase === 'closing' ? 'bl-metrics-close' : 'bl-metrics-open') + ' ' + duration + 'ms ease both' : 'none',
        }}
        onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); onOpenChange(false) } }}>
        <ContextCard key={scope} ctx={ctx} settings={values} titleId={titleId}
          initialCatalog={cache?.scope === scope ? cache.catalog : undefined}
          onCatalogLoaded={catalog => setCache({ scope, catalog })} drafts={drafts} />
      </PopoverContent>}
    </Popover>
  </div>
}

function MetricsSlot({ ctx, settings, drafts, pillMirror }: {
  ctx: PluginContext
  settings: Settings
  drafts: DraftSwitch
  pillMirror: ReadableAtom<PillMirror>
}) {
  const values = useValue(settings.state)
  return values['metrics.enabled'] ? <Metrics ctx={ctx} values={values} drafts={drafts} pillMirror={pillMirror} /> : null
}

export function registerMetrics(ctx: PluginContext, { settings }: { settings: Settings }) {
  const drafts = createDraftSwitch(ctx)
  const pillMirror = atom<PillMirror>({ model: '', effort: '' })
  if (COMPOSER_AREAS.modelPill) {
    ctx.register({
      id: 'metrics-mirror',
      area: COMPOSER_AREAS.modelPill,
      data: {
        label({ model, reasoningEffort }: { model: string; reasoningEffort: string }) {
          const cur = pillMirror.get()
          if (cur.model !== model || cur.effort !== reasoningEffort) {
            queueMicrotask(() => pillMirror.set({ model, effort: reasoningEffort }))
          }
          return null
        },
      },
    })
  }
  ctx.register({
    id: 'metrics',
    area: COMPOSER_AREAS.actions,
    render: () => <MetricsSlot ctx={ctx} settings={settings} drafts={drafts} pillMirror={pillMirror} />,
  })
}
