import {
  COMPOSER_AREAS, Popover, PopoverContent, PopoverTrigger, atom, host,
  usePluginI18n, useValue, type PluginContext, type WritableAtom,
} from '@hermes/plugin-sdk'
import { useEffect, useId, useState } from 'react'
import { PLUGIN_ID } from '../../shared/i18n'
import { prefersReducedMotion } from '../../shared/motion'
import { radius } from '../../shared/radius'
import type { Settings, SettingsValues } from '../../shared/settings'
import { ContextCard } from './card'
import { createDraftSwitch, type DraftSwitch } from './draft-switch'
import { emptyReading, type Reading } from './model'
import { type NormalizedCatalog } from './presets'
import { metricsCSS } from './style'
import { trackReading } from './tracker'
import { createTtftHistory } from './ttft-history'

export { metricsMessages } from './messages'

type Telemetry = { reading: WritableAtom<Reading>; rates: WritableAtom<number[]>; retain: () => () => void }

function createTelemetry(ctx: PluginContext): Telemetry {
  const reading = atom<Reading>(emptyReading)
  const rates = atom<number[]>([])
  const history = createTtftHistory(ctx.storage)
  let consumers = 0
  let stop: (() => void) | undefined
  let lastLiveRate: number | null = null
  function retain() {
    if (consumers++ === 0) {
      stop = trackReading({
        focus: () => {
          const owner = host.state.focusedSessionOwner.get()
          return {
            sessionId: host.state.focusedSessionId.get(),
            storedSessionId: host.state.focusedStoredSessionId.get(),
            connectionId: owner?.connectionId ?? null,
            profile: owner?.profile ?? null,
          }
        },
        watchFocus(listener) {
          const focus = host.state.focusedSessionId.listen(listener)
          const stored = host.state.focusedStoredSessionId.listen(listener)
          const owner = host.state.focusedSessionOwner.listen(listener)
          return () => { focus(); stored(); owner() }
        },
        history,
        onEvent: ctx.onEvent,
        timeout: ctx.setTimeout,
        now: () => performance.now(),
        publish(value) {
          const previous = reading.get()
          if (value.rate !== null && value.rate > 0) {
            lastLiveRate = value.rate
          } else if (previous.rate !== null && value.rate === null && lastLiveRate !== null) {
            const next = [...rates.get(), lastLiveRate].slice(-8)
            rates.set(next)
            lastLiveRate = null
          }
          if (value.rate !== previous.rate || value.ttftMs !== previous.ttftMs) reading.set(value)
        },
      })
    }
    return () => {
      if (--consumers === 0) {
        stop?.()
        stop = undefined
        lastLiveRate = null
        reading.set(emptyReading)
      }
    }
  }
  ctx.onDispose(() => {
    stop?.()
    stop = undefined
  })
  return { reading, rates, retain }
}

function Metrics({ ctx, values, telemetry, drafts }: { ctx: PluginContext; values: SettingsValues; telemetry: Telemetry; drafts: DraftSwitch }) {
  const t = usePluginI18n(PLUGIN_ID)
  const titleId = useId()
  const focusedId = useValue(host.state.focusedSessionId)
  const owner = useValue(host.state.focusedSessionOwner)
  const connection = useValue(host.state.connectionId)
  const profile = useValue(host.state.profile)
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed')
  const scope = JSON.stringify([owner?.connectionId ?? connection, owner?.profile ?? profile, focusedId])
  const [cache, setCache] = useState<{ scope: string; catalog: NormalizedCatalog } | null>(null)
  const duration = prefersReducedMotion() ? 0 : values.motion === 'reduced' ? 80 : 160

  useEffect(telemetry.retain, [telemetry])

  useEffect(() => {
    if (phase !== 'closing') return
    if (duration === 0) {
      setPhase('closed')
      return
    }
    return ctx.setTimeout(() => setPhase('closed'), duration)
  }, [ctx, duration, phase])

  const onOpenChange = (next: boolean) => {
    setPhase(next ? 'open' : duration ? 'closing' : 'closed')
  }

  return <div className="bl-metrics-slot">
    <style>{metricsCSS}</style>
    <Popover open={phase !== 'closed'} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button className="bl-metrics-button" type="button"
          aria-label={t('metrics.title')} title={t('metrics.contextTip')}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="1.75" width="10" height="12.5" rx="2.2" />
            <rect x="4.8" y="3.5" width="6.4" height="4.4" rx="0.8" />
            <path d="M5.4 10.7h2.2M6.5 9.6v2.2" />
            <circle cx="10.4" cy="10.2" r="0.65" fill="currentColor" stroke="none" />
            <circle cx="9.2" cy="11.4" r="0.65" fill="currentColor" stroke="none" />
          </svg>
        </button>
      </PopoverTrigger>
      {phase !== 'closed' && <PopoverContent className="bl-metrics-context-card" variant="menu"
        side="top" align="start" sideOffset={8} collisionPadding={8} aria-labelledby={titleId}
        style={{
          width: 'min(464px, calc(100vw - 16px))', boxSizing: 'border-box', padding: 0,
          borderRadius: radius.card, border: 'none',
          background: 'transparent', backdropFilter: 'none',
          boxShadow: 'none', overflow: 'visible',
          maxHeight: 'min(calc(100vh - 16px), var(--radix-popover-content-available-height, 100vh))',
          animation: duration ? (phase === 'closing' ? 'bl-metrics-close' : 'bl-metrics-open') + ' ' + duration + 'ms ease both' : 'none',
        }}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            onOpenChange(false)
          }
        }}>
        <ContextCard
          key={scope}
          ctx={ctx}
          settings={values}
          titleId={titleId}
          initialCatalog={cache?.scope === scope ? cache.catalog : undefined}
          onCatalogLoaded={catalog => setCache({ scope, catalog })}
          drafts={drafts}
        />
      </PopoverContent>}
    </Popover>
  </div>
}

function MetricsSlot({ ctx, settings, telemetry, drafts }: { ctx: PluginContext; settings: Settings; telemetry: Telemetry; drafts: DraftSwitch }) {
  const values = useValue(settings.state)
  return values['metrics.enabled'] ? <Metrics ctx={ctx} values={values} telemetry={telemetry} drafts={drafts} /> : null
}

export function registerMetrics(ctx: PluginContext, { settings }: { settings: Settings }) {
  const telemetry = createTelemetry(ctx)
  const drafts = createDraftSwitch(ctx)
  ctx.register({
    id: 'metrics', area: COMPOSER_AREAS.leading,
    render: () => <MetricsSlot ctx={ctx} settings={settings} telemetry={telemetry} drafts={drafts} />,
  })
}
