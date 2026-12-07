import { TITLEBAR_AREAS, host, usePluginI18n, useTheme, useValue, type PluginContext } from '@hermes/plugin-sdk'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { PLUGIN_ID } from '../../shared/i18n'
import { scheduleMotion } from '../../shared/motion'
import { radius } from '../../shared/radius'
import type { Settings } from '../../shared/settings'
import { Live2DRig, paintRig, type RigRefs } from '../companion/rig'
import { shouldShowBootSplash } from './timeline'

const MIN_SHOW_FULL_MS = 1_100, MIN_SHOW_SHORT_MS = 500, CONNECTED_HOLD_MS = 450, EXIT_FADE_MS = 580, SAFETY_TIMEOUT_MS = 8_500
type BootStage = 'live' | 'connected' | 'exiting' | 'done'

const bootCSS = `
.bl-boot,.bl-boot:popover-open{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;z-index:1250;pointer-events:none;display:grid;place-items:center;overflow:hidden;background:var(--bl-boot-bg);color:var(--bl-boot-ink);opacity:1;transition:opacity ${EXIT_FADE_MS}ms cubic-bezier(.22,1,.36,1);user-select:none}
.bl-boot::backdrop{background:transparent;pointer-events:none}
.bl-boot-exiting,.bl-boot-exiting:popover-open{opacity:0}
.bl-boot-grid{position:absolute;inset:0;background-image:linear-gradient(to right,var(--bl-boot-grid) 1px,transparent 1px),linear-gradient(to bottom,var(--bl-boot-grid) 1px,transparent 1px);background-size:20px 20px;mask-image:radial-gradient(ellipse 68% 68% at 50% 50%,#000 32%,transparent 100%);opacity:0;animation:bl-boot-fade 460ms cubic-bezier(.22,1,.36,1) 40ms both}
.bl-boot-stamp{position:absolute;left:22px;top:44px;font:500 10px/1 var(--dt-font-mono,ui-monospace,monospace);letter-spacing:.14em;color:var(--bl-boot-muted);opacity:0;animation:bl-boot-fade 420ms ease 120ms both}
.bl-boot-corner{position:absolute;width:14px;height:14px;border-color:var(--bl-boot-accent-soft);border-style:solid;opacity:0;animation:bl-boot-fade 420ms ease 120ms both}
.bl-boot-c-tl{left:18px;top:38px;border-width:1.5px 0 0 1.5px;border-top-left-radius:${radius.control}px}
.bl-boot-c-tr{right:18px;top:38px;border-width:1.5px 1.5px 0 0;border-top-right-radius:${radius.control}px}
.bl-boot-c-bl{left:18px;bottom:18px;border-width:0 0 1.5px 1.5px;border-bottom-left-radius:${radius.control}px}
.bl-boot-c-br{right:18px;bottom:18px;border-width:0 1.5px 1.5px 0;border-bottom-right-radius:${radius.control}px}
.bl-boot-center{position:relative;display:grid;justify-items:center;gap:14px;transform:translateY(0) scale(1);opacity:1;transition:transform 480ms cubic-bezier(.22,1,.36,1),opacity 380ms cubic-bezier(.22,1,.36,1)}
.bl-boot-exiting .bl-boot-center{transform:translateY(-12px) scale(1.032);opacity:0}
.bl-boot-frame{position:relative;width:196px;height:196px;border-radius:${radius.card}px;border:1.5px solid var(--bl-boot-accent-mid);background:linear-gradient(to right,var(--bl-boot-grid) 1px,transparent 1px),linear-gradient(to bottom,var(--bl-boot-grid) 1px,transparent 1px),var(--bl-boot-paper);background-size:16px 16px;overflow:hidden;box-shadow:0 14px 36px var(--bl-boot-shadow);animation:bl-boot-pop 560ms cubic-bezier(.22,1,.36,1) both}
.bl-boot-frame svg{position:absolute;inset:0;width:100%;height:100%;display:block;filter:var(--bl-boot-rig-filter)}
.bl-boot-bar{position:relative;width:196px;height:3px;border-radius:${radius.pill}px;background:var(--bl-boot-accent-soft);overflow:hidden;opacity:0;animation:bl-boot-fade 400ms ease 140ms both}
.bl-boot-bar-fill{position:absolute;inset:0 auto 0 0;width:42%;border-radius:${radius.pill}px;background:var(--bl-boot-accent);animation:bl-boot-slide 1.35s cubic-bezier(.45,.05,.55,.95) infinite;transition:width 320ms ease,background 240ms ease}
.bl-boot-connected .bl-boot-bar-fill{animation:none;left:0;width:100%;background:#4CAF50}
.bl-boot-wordmark{display:grid;justify-items:center;opacity:0;animation:bl-boot-rise 520ms cubic-bezier(.22,1,.36,1) 140ms both}
.bl-boot-title{margin:0;font:italic 27px/1.08 "Blueline Serif",Georgia,serif;letter-spacing:.012em;color:var(--bl-boot-ink)}
.bl-boot-status{display:inline-flex;align-items:center;gap:8px;font:500 11px/1 var(--dt-font-mono,ui-monospace,monospace);letter-spacing:.1em;color:var(--bl-boot-muted);opacity:0;animation:bl-boot-fade 420ms ease 240ms both}
.bl-boot-dot{width:6.5px;height:6.5px;border-radius:${radius.round};background:var(--bl-boot-accent);animation:bl-boot-pulse 1.3s ease-in-out infinite;transition:background 220ms ease,transform 220ms ease}
.bl-boot-connected .bl-boot-dot{background:#4CAF50;animation:none;transform:scale(1.18)}
.bl-boot-reduced .bl-boot-bar-fill,.bl-boot-reduced .bl-boot-dot{animation:none}
@keyframes bl-boot-fade{from{opacity:0}to{opacity:1}}
@keyframes bl-boot-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes bl-boot-pop{from{opacity:0;transform:scale(.92) translateY(6px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes bl-boot-pulse{0%,100%{opacity:.4;transform:scale(.88)}50%{opacity:1;transform:scale(1.14)}}
@keyframes bl-boot-slide{0%{left:-45%;width:42%}50%{left:32%;width:52%}100%{left:105%;width:38%}}
`

function BootSplashInner({ mode, motion, name, onDone }: {
  mode: 'full' | 'short'; motion: 'full' | 'reduced'; name: string; onDone: () => void
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const { renderedMode } = useTheme()
  const gateway = useValue(host.state.gateway)
  const [stage, setStage] = useState<BootStage>('live')
  const [mountedAt] = useState(() => Date.now())
  const overlayRef = useRef<HTMLDivElement>(null)
  const connectedRef = useRef(false)
  connectedRef.current = stage === 'connected' || stage === 'exiting'
  const rig = useRef<RigRefs>({})

  useLayoutEffect(() => {
    const el = overlayRef.current as (HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void }) | null
    if (!el || typeof el.showPopover !== 'function') return
    el.setAttribute('popover', 'manual')
    try { el.showPopover() } catch { /* already open */ }
    return () => { try { el.hidePopover?.() } catch { /* already closed */ } }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => setStage(prev => (prev === 'live' ? 'exiting' : prev)), SAFETY_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (stage !== 'live') return
    if (gateway === 'error') { setStage('exiting'); return }
    if (gateway !== 'open') return
    const minShow = mode === 'short' || motion === 'reduced' ? MIN_SHOW_SHORT_MS : MIN_SHOW_FULL_MS
    const timer = window.setTimeout(() => setStage('connected'), Math.max(0, mountedAt + minShow - Date.now()))
    return () => window.clearTimeout(timer)
  }, [gateway, mode, motion, mountedAt, stage])

  useEffect(() => {
    if (stage === 'connected') {
      const timer = window.setTimeout(() => setStage('exiting'), CONNECTED_HOLD_MS)
      return () => window.clearTimeout(timer)
    }
    if (stage === 'exiting') {
      const timer = window.setTimeout(() => { setStage('done'); onDone() }, EXIT_FADE_MS)
      return () => window.clearTimeout(timer)
    }
  }, [stage, onDone])

  useEffect(() => {
    if (motion !== 'full') return
    let connectedAt: number | null = null
    return scheduleMotion((elapsedMs) => {
      if (!rig.current.headGroup) return true
      const tSec = elapsedMs / 1000, isConn = connectedRef.current
      if (isConn && connectedAt === null) connectedAt = tSec
      const smile = isConn ? Math.min(1, (tSec - (connectedAt ?? tSec)) / 0.24) : 0
      const wake = Math.min(1, tSec / 0.72), easeWake = 1 - Math.pow(1 - wake, 3), breath = Math.sin(tSec * 1.8)
      let blink = 1
      if (!isConn) {
        const cycle = (tSec + 1.8) % 3.1
        if (cycle > 2.88) blink = Math.abs(((cycle - 2.88) / 0.22) * 2 - 1)
      }
      const open = (1 - smile) * (0.15 + 0.85 * easeWake) * blink
      const headRot = (1 - easeWake) * -5.4 + Math.sin(tSec * 1.4) * 1.7 - smile * 3.5
      const hairSwing = -headRot * 0.55
      paintRig(rig.current, {
        bodyX: 0, bodyY: -breath * 1.5, bodyRot: headRot * 0.25, breathScaleY: 1,
        headX: 0, headY: (1 - easeWake) * 8.8 - breath * 1.5 - smile * 4.4, headRot,
        turnX: 0, turnY: 0, hairL: hairSwing, hairR: hairSwing, bangsSwing: hairSwing * 0.25, bangsY: 0,
        gazeX: 0, gazeY: 0, pupilScale: 1,
        eyeOpenL: open, eyeOpenR: open, eyeSmileL: smile, eyeSmileR: smile,
        browYL: 0, browYR: 0, browTiltL: 0, browTiltR: 0,
        blush: 0.16 + smile * 0.66, sparkle: smile * 0.8,
        mouthOpen: 0, mouthSmile: 0.22 + smile * 0.78, mouthWidth: 1 + smile * 0.08, mouthCat: 0, mouthRound: 0,
        fxHeart: 0, fxStar: smile, fxBang: 0, fxSleep: 0, elapsed: tSec,
      })
      return true
    }, { loop: true })
  }, [motion])

  if (stage === 'done') return null
  const ink = renderedMode === 'dark'
  const vars = {
    '--bl-boot-bg': ink ? '#111318' : '#F6F5F0', '--bl-boot-ink': ink ? '#ECE9E2' : '#151515',
    '--bl-boot-muted': ink ? '#95A0B6' : '#6A6760', '--bl-boot-paper': ink ? '#BCC3D2' : '#FBFAF7',
    '--bl-boot-accent': ink ? '#6B8FFF' : '#2347C6',
    '--bl-boot-accent-mid': ink ? 'rgba(107,143,255,.46)' : 'rgba(35,71,198,.38)',
    '--bl-boot-accent-soft': ink ? 'rgba(107,143,255,.30)' : 'rgba(35,71,198,.26)',
    '--bl-boot-grid': ink ? 'rgba(107,143,255,.12)' : 'rgba(43,84,214,.10)',
    '--bl-boot-shadow': ink ? 'rgba(0,0,0,.44)' : 'rgba(35,71,198,.12)',
    '--bl-boot-rig-filter': ink ? 'brightness(.95) contrast(1.03)' : 'none',
  } as CSSProperties
  const connected = stage === 'connected' || stage === 'exiting'
  const className = 'bl-boot' + (connected ? ' bl-boot-connected' : '') + (stage === 'exiting' ? ' bl-boot-exiting' : '') + (motion === 'reduced' ? ' bl-boot-reduced' : '')

  return (
    <div ref={overlayRef} className={className} style={vars} aria-hidden="true">
      <style>{bootCSS}</style>
      <div className="bl-boot-grid" />
      <span className="bl-boot-stamp">FIG. 00 · BOOT</span>
      {(['tl', 'tr', 'bl', 'br'] as const).map(c => <span key={c} className={'bl-boot-corner bl-boot-c-' + c} />)}
      <div className="bl-boot-center">
        <div className="bl-boot-frame"><Live2DRig refs={rig} /></div>
        <div className="bl-boot-bar"><div className="bl-boot-bar-fill" /></div>
        <div className="bl-boot-wordmark"><p className="bl-boot-title">{t('opening.wordmark')}</p></div>
        <div className="bl-boot-status">
          <span className="bl-boot-dot" />
          <span>{connected ? t('opening.bootWelcome') : t('opening.bootWaking').replace('{name}', name)}</span>
        </div>
      </div>
    </div>
  )
}

function BootSplashSlot({ settings, state }: { settings: Settings; state: { completed: boolean } }) {
  const values = useValue(settings.state)
  const [done, setDone] = useState(() => state.completed)
  const systemReduced = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  if (!shouldShowBootSplash(done || state.completed, values['opening.mode'], values.motion, systemReduced)) return null
  return (
    <BootSplashInner
      mode={values['opening.mode'] === 'short' ? 'short' : 'full'}
      motion={values.motion === 'reduced' ? 'reduced' : 'full'}
      name={values['companion.name'] || 'Miffy'}
      onDone={() => { state.completed = true; setDone(true) }}
    />
  )
}

export function registerBootSplash(ctx: PluginContext, { settings }: { settings: Settings }) {
  const state = { completed: false }
  ctx.register({ id: 'boot-splash', area: TITLEBAR_AREAS.center, order: 99, render: () => <BootSplashSlot settings={settings} state={state} /> })
}
