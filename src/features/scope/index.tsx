import { STATUSBAR_AREAS, host, usePluginI18n, useTheme, useValue, type PluginContext } from '@hermes/plugin-sdk'
import { useEffect, useRef } from 'react'
import { subscribeGatewayEvent } from '../../shared/events'
import { PLUGIN_ID, type BluelineMessages } from '../../shared/i18n'
import { scheduleMotion } from '../../shared/motion'
import type { Settings, SettingsValues } from '../../shared/settings'
import { createScopeDriver } from './driver'
import { drawScope, graphHeight, graphWidth } from './paint'

export const scopeMessages = {
  en: { scope: { trace: 'Output oscilloscope' } },
  zh: { scope: { trace: '输出示波器' } },
  ja: { scope: { trace: '出力オシロスコープ' } },
} satisfies BluelineMessages

const eventTypes = [
  'message.start', 'message.delta', 'message.complete', 'reasoning.delta',
  'thinking.delta', 'tool.start', 'tool.complete', 'error',
] as const

function Scope({ ctx, sessionId, connection, motion, gain }: {
  ctx: PluginContext
  sessionId: string | null
  connection: string | null
  motion: SettingsValues['motion']
  gain: number
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const { theme } = useTheme()
  const viewport = useValue(host.state.viewport)
  const canvas = useRef<HTMLCanvasElement>(null)
  const driver = useRef<ReturnType<typeof createScopeDriver> | null>(null)
  const colors = useRef(theme.colors)
  const config = useRef({ motion, gain })
  colors.current = theme.colors
  config.current = { motion, gain }

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const engine = createScopeDriver({
      sessionId, now: () => performance.now(), schedule: scheduleMotion, timeout: ctx.setTimeout,
      paint(frame, time, flat) {
        if (!canvas.current || document.hidden || !document.hasFocus()) return
        drawScope(canvas.current, frame, time, flat, colors.current, window.devicePixelRatio || 1)
      },
    })
    driver.current = engine
    const configure = () => engine.configure({ ...config.current, osReduced: reduced.matches })
    const repaint = () => { engine.repaint() }
    reduced.addEventListener('change', configure)
    window.addEventListener('focus', repaint)
    document.addEventListener('visibilitychange', repaint)
    const disposers = sessionId ? eventTypes.map(type => subscribeGatewayEvent(ctx, type, event => {
      if (host.state.focusedSessionId.get() === sessionId && (!event.connectionId || event.connectionId === connection)) {
        engine.handle(event)
      }
    }, type === 'thinking.delta' || type === 'reasoning.delta' ? 100 : 0)) : []
    return () => {
      reduced.removeEventListener('change', configure)
      window.removeEventListener('focus', repaint)
      document.removeEventListener('visibilitychange', repaint)
      for (const dispose of disposers) dispose()
      engine.dispose()
      driver.current = null
    }
  }, [ctx, sessionId, connection])

  useEffect(() => {
    driver.current?.configure({ motion, gain, osReduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches })
  }, [theme, viewport, motion, gain])

  return (
    <span className="bl-scope" title={t('scope.trace')} role="img" aria-label={t('scope.trace')}
      style={{ display: 'inline-flex', alignItems: 'center', width: graphWidth, height: graphHeight, flexShrink: 0 }}>
      <canvas ref={canvas} aria-hidden="true" style={{ width: graphWidth, height: graphHeight, flexShrink: 0 }} />
    </span>
  )
}

function FocusedScope({ ctx, values }: { ctx: PluginContext; values: SettingsValues }) {
  const sessionId = useValue(host.state.focusedSessionId)
  const owner = useValue(host.state.focusedSessionOwner)
  const connection = owner?.connectionId ?? null
  return <Scope key={JSON.stringify([sessionId, connection])} ctx={ctx} sessionId={sessionId}
    connection={connection} motion={values.motion} gain={values['scope.gain']} />
}

function ScopeSlot({ ctx, settings }: { ctx: PluginContext; settings: Settings }) {
  const values = useValue(settings.state)
  return values['scope.enabled'] ? <FocusedScope ctx={ctx} values={values} /> : null
}

export function registerScope(ctx: PluginContext, { settings }: { settings: Settings }) {
  ctx.register({ id: 'scope', area: STATUSBAR_AREAS.right, order: 90, render: () => <ScopeSlot ctx={ctx} settings={settings} /> })
}
