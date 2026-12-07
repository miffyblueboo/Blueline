import { COMPOSER_AREAS, host, useComposerSession, usePluginI18n, useTheme, useValue, type PluginContext } from '@hermes/plugin-sdk'
import { useEffect, useRef, useState } from 'react'
import { PLUGIN_ID, type BluelineMessages } from '../../shared/i18n'
import { prefersReducedMotion, scheduleMotion } from '../../shared/motion'
import type { Settings, SettingsValues } from '../../shared/settings'
import { tokens } from '../../shared/tokens'
import { watchDraft } from './draft'
import { createBandWave, drawBandWave, staticBandWave, stepBandWave, type BandWaveState } from './wave'

export const bandMessages = {
  en: { band: { label: 'Input waveform', idle: 'IDLE', typing: 'TYPING' } },
  zh: { band: { label: '输入波形', idle: 'IDLE', typing: 'TYPING' } },
  ja: { band: { label: '入力波形', idle: 'IDLE', typing: 'TYPING' } },
} satisfies BluelineMessages

const ticks = ['0.00', '0.32', '0.78', '1.26', '1.90', '2.51', '3.14 s']

const css = `
  .bl-band { height: 23px; margin-bottom: auto; display: grid; grid-template-columns: minmax(0, 1fr) min(15%, 100px);
    grid-template-rows: 14px 9px; align-items: center; color: var(--ui-text-tertiary);
    font: 9px/1 var(--dt-font-mono, monospace); }
  .bl-band-canvas { display: block; width: 100%; height: 14px; }
  .bl-band-ticks { grid-row: 2; display: flex; justify-content: space-between; }
  .bl-band-status { grid-column: 2; grid-row: 1 / 3; text-align: center; letter-spacing: .06em;
    transition: color 320ms ease; }
  .bl-band-typing .bl-band-status { color: var(--theme-primary); }
  @container chat-stage (min-width: 0px) { .bl-band { margin-bottom: 4px; } }
`

function Band({ ctx, values }: { ctx: PluginContext; values: SettingsValues }) {
  const t = usePluginI18n(PLUGIN_ID)
  const { theme, renderedMode } = useTheme()
  const { sessionId, storedSessionId } = useComposerSession()
  const address = storedSessionId ?? sessionId ?? 'new'
  const profile = useValue(host.state.profile)
  const focusedId = useValue(host.state.focusedSessionId)
  const focusedStored = useValue(host.state.focusedStoredSessionId)
  const focused = sessionId === focusedId && storedSessionId === focusedStored
  const root = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [typing, setTyping] = useState(false)

  const palette = renderedMode === 'dark' ? tokens.ink : tokens.paper
  const primary = theme.colors.primary || palette.primary
  const border = theme.colors.border || palette.border
  const gain = Math.min(1.25, values['scope.gain'])

  const waveRef = useRef<BandWaveState>(createBandWave())
  const typingRef = useRef(typing)
  const gainRef = useRef(gain)
  const motionRef = useRef(values.motion)
  const colorsRef = useRef({ primary, border })
  const widthRef = useRef(560)
  const runningRef = useRef(false)
  typingRef.current = typing
  gainRef.current = gain
  motionRef.current = values.motion
  colorsRef.current = { primary, border }

  useEffect(() => {
    const node = root.current
    const canvas = canvasRef.current
    if (!node || !canvas) return
    let stopDraft: (() => void) | undefined
    let stopMotion: (() => void) | undefined
    let visible = false
    let lastElapsed: number | undefined
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    function measureWidth() {
      const measured = canvas?.clientWidth
      if (measured && measured > 0) widthRef.current = measured
    }

    function paint(state: BandWaveState) {
      measureWidth()
      drawBandWave(canvas!, state, colorsRef.current, widthRef.current, window.devicePixelRatio || 1)
    }

    function sync() {
      const activeWindow = visible && focused && !document.hidden && document.hasFocus()
      if (activeWindow && host.composer?.getDraft) {
        stopDraft ??= watchDraft(() => host.composer.getDraft(address), ctx.setTimeout, setTyping)
      } else {
        stopDraft?.()
        stopDraft = undefined
        setTyping(false)
      }

      const motionAllowed = motionRef.current === 'full' && !prefersReducedMotion() && !reducedQuery.matches
      if (activeWindow && motionAllowed) {
        if (!stopMotion) {
          lastElapsed = undefined
          runningRef.current = true
          stopMotion = scheduleMotion(elapsedMs => {
            const dt = lastElapsed === undefined ? 0 : (elapsedMs - lastElapsed) / 1000
            lastElapsed = elapsedMs
            stepBandWave(waveRef.current, dt, typingRef.current, gainRef.current)
            paint(waveRef.current)
            return true
          }, { loop: true })
        }
      } else {
        stopMotion?.()
        stopMotion = undefined
        runningRef.current = false
        paint(motionAllowed ? waveRef.current : staticBandWave(typingRef.current, gainRef.current, motionRef.current))
      }
    }

    paint(motionRef.current === 'full' && !prefersReducedMotion() && !reducedQuery.matches
      ? waveRef.current
      : staticBandWave(typingRef.current, gainRef.current, motionRef.current))

    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting)
        sync()
      })
      : undefined
    observer?.observe(node)

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
        measureWidth()
        if (!runningRef.current) {
          const motionAllowed = motionRef.current === 'full' && !prefersReducedMotion() && !reducedQuery.matches
          paint(motionAllowed ? waveRef.current : staticBandWave(typingRef.current, gainRef.current, motionRef.current))
        }
      })
      : undefined
    resizeObserver?.observe(canvas)

    reducedQuery.addEventListener('change', sync)
    window.addEventListener('focus', sync)
    window.addEventListener('blur', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      stopDraft?.()
      stopMotion?.()
      runningRef.current = false
      observer?.disconnect()
      resizeObserver?.disconnect()
      reducedQuery.removeEventListener('change', sync)
      window.removeEventListener('focus', sync)
      window.removeEventListener('blur', sync)
      document.removeEventListener('visibilitychange', sync)
      setTyping(false)
    }
  }, [ctx, address, profile, focused, values.motion])

  useEffect(() => {
    if (runningRef.current || !canvasRef.current) return
    const w = canvasRef.current.clientWidth || widthRef.current
    widthRef.current = w
    const motionAllowed = values.motion === 'full' && !prefersReducedMotion()
    const pose = motionAllowed ? waveRef.current : staticBandWave(typing, gain, values.motion)
    drawBandWave(canvasRef.current, pose, { primary, border }, w, window.devicePixelRatio || 1)
  }, [typing, gain, primary, border, values.motion])

  const status = t(typing ? 'band.typing' : 'band.idle')
  const classes = 'bl-band' + (typing ? ' bl-band-typing' : '') +
    (typing && values.motion === 'full' ? ' bl-band-moving' : '')
  return <div ref={root} className={classes} role="img" aria-label={t('band.label') + ' · ' + status}>
    <style>{css}</style>
    <canvas ref={canvasRef} className="bl-band-canvas" aria-hidden="true" />
    <span className="bl-band-ticks" aria-hidden="true">{ticks.map(tick => <span key={tick}>{tick}</span>)}</span>
    <span className="bl-band-status" aria-hidden="true">{status}</span>
  </div>
}

function BandSlot({ ctx, settings }: { ctx: PluginContext; settings: Settings }) {
  const values = useValue(settings.state)
  return values['band.enabled'] ? <Band ctx={ctx} values={values} /> : null
}

export function registerBand(ctx: PluginContext, { settings }: { settings: Settings }) {
  ctx.register({ id: 'band', area: COMPOSER_AREAS.top, order: 10, render: () => <BandSlot ctx={ctx} settings={settings} /> })
}
