import {
  TITLEBAR_AREAS, host, usePluginI18n, useTheme, useValue,
  type PluginContext,
} from '@hermes/plugin-sdk'
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { live2dLayers, type Live2DLayer } from '../../assets'
import { PLUGIN_ID } from '../../shared/i18n'
import { scheduleMotion } from '../../shared/motion'
import { radius } from '../../shared/radius'
import type { Settings } from '../../shared/settings'
import { shouldShowBootSplash } from './timeline'

const MIN_SHOW_FULL_MS = 1_100
const MIN_SHOW_SHORT_MS = 500
const CONNECTED_HOLD_MS = 450
const EXIT_FADE_MS = 580
const SAFETY_TIMEOUT_MS = 8_500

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

function BootImg({ layer }: { layer: Live2DLayer }) {
  return <image href={layer.src} x={layer.x} y={layer.y} width={layer.w} height={layer.h} preserveAspectRatio="none" />
}

interface BootRigRefs {
  body: SVGGElement | null
  head: SVGGElement | null
  hairL: SVGGElement | null
  hairR: SVGGElement | null
  bangs: SVGGElement | null
  pathL: SVGPathElement | null
  pathR: SVGPathElement | null
  upperL: SVGGElement | null
  upperR: SVGGElement | null
  lowerL: SVGGElement | null
  lowerR: SVGGElement | null
  smileL: SVGPathElement | null
  smileR: SVGPathElement | null
  blushL: SVGEllipseElement | null
  blushR: SVGEllipseElement | null
  mouth: SVGPathElement | null
  star: SVGGElement | null
}

function BootSplashInner({
  mode,
  motion,
  name,
  onDone,
}: {
  mode: 'full' | 'short'
  motion: 'full' | 'reduced'
  name: string
  onDone: () => void
}) {
  const id = useId()
  const t = usePluginI18n(PLUGIN_ID)
  const { renderedMode } = useTheme()
  const gateway = useValue(host.state.gateway)
  const [stage, setStage] = useState<BootStage>('live')
  const [mountedAt] = useState(() => Date.now())
  const overlayRef = useRef<HTMLDivElement>(null)
  const connectedRef = useRef(false)
  connectedRef.current = stage === 'connected' || stage === 'exiting'

  // Promote our own overlay into the browser Top Layer (popover="manual") so it
  // escapes titlebar's z-70 stacking context and cleanly covers CONNECTING (z-1200)
  // without touching host DOM or stealing focus/pointer events.
  useLayoutEffect(() => {
    const el = overlayRef.current as (HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void }) | null
    if (!el || typeof el.showPopover !== 'function') return
    el.setAttribute('popover', 'manual')
    try { el.showPopover() } catch { /* already open */ }
    return () => {
      try { el.hidePopover?.() } catch { /* already closed */ }
    }
  }, [])

  const rig = useRef<BootRigRefs>({
    body: null, head: null, hairL: null, hairR: null, bangs: null,
    pathL: null, pathR: null, upperL: null, upperR: null, lowerL: null, lowerR: null,
    smileL: null, smileR: null, blushL: null, blushR: null, mouth: null, star: null,
  })

  // Safety cap: never block Hermes error or slow-setup recovery UI
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStage(prev => (prev === 'live' ? 'exiting' : prev))
    }, SAFETY_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [])

  // Advance from live -> connected (or straight to exiting on error)
  useEffect(() => {
    if (stage !== 'live') return
    if (gateway === 'error') {
      setStage('exiting')
      return
    }
    if (gateway !== 'open') return
    const minShow = mode === 'short' || motion === 'reduced' ? MIN_SHOW_SHORT_MS : MIN_SHOW_FULL_MS
    const wait = Math.max(0, mountedAt + minShow - Date.now())
    const timer = window.setTimeout(() => setStage('connected'), wait)
    return () => window.clearTimeout(timer)
  }, [gateway, mode, motion, mountedAt, stage])

  // connected -> exiting -> done
  useEffect(() => {
    if (stage === 'connected') {
      const timer = window.setTimeout(() => setStage('exiting'), CONNECTED_HOLD_MS)
      return () => window.clearTimeout(timer)
    }
    if (stage === 'exiting') {
      const timer = window.setTimeout(() => {
        setStage('done')
        onDone()
      }, EXIT_FADE_MS)
      return () => window.clearTimeout(timer)
    }
  }, [stage, onDone])

  // 60fps Live2D Miffy wake-up -> gentle blink -> happy greeting smile on connect!
  useEffect(() => {
    if (motion !== 'full') return
    let connectedAt: number | null = null
    return scheduleMotion((elapsedMs) => {
      const r = rig.current
      if (!r.head) return true
      const tSec = elapsedMs / 1000
      const isConn = connectedRef.current
      if (isConn && connectedAt === null) connectedAt = tSec
      const connSec = connectedAt !== null ? tSec - connectedAt : 0

      const wake = Math.min(1, tSec / 0.72)
      const easeWake = 1 - Math.pow(1 - wake, 3)
      const breath = Math.sin(tSec * 1.8)
      const smile = isConn ? Math.min(1, connSec / 0.24) : 0

      // Gentle blink while connecting
      let blink = 1
      if (!isConn) {
        const cycle = (tSec + 1.8) % 3.1
        if (cycle > 2.88) {
          const bp = (cycle - 2.88) / 0.22
          blink = Math.abs(bp * 2 - 1)
        }
      }
      const open = (1 - smile) * (0.15 + 0.85 * easeWake) * blink

      const headRot = (1 - easeWake) * -5.4 + Math.sin(tSec * 1.4) * 1.7 - smile * 3.5
      const headY = (1 - easeWake) * 8.8 - breath * 1.5 - smile * 4.4
      const hairSwing = -headRot * 0.55

      r.body?.setAttribute(
        'transform',
        `translate(0, ${(-breath * 1.5).toFixed(2)}) translate(282, 480) rotate(${(headRot * 0.25).toFixed(2)}) translate(-282, -480)`,
      )
      r.head.setAttribute(
        'transform',
        `translate(0, ${headY.toFixed(2)}) translate(282, 336) rotate(${headRot.toFixed(2)}) translate(-282, -336)`,
      )
      r.hairL?.setAttribute('transform', `translate(166, 194) rotate(${hairSwing.toFixed(2)}) translate(-166, -194)`)
      r.hairR?.setAttribute('transform', `translate(398, 194) rotate(${hairSwing.toFixed(2)}) translate(-398, -194)`)
      r.bangs?.setAttribute('transform', `translate(282, 126) rotate(${(hairSwing * 0.25).toFixed(2)}) translate(-282, -126)`)

      const topCtrl = 224 - 30 * open
      const botCtrl = 226 + 24 * open
      r.pathL?.setAttribute('d', open < 0.08 ? 'M232 224 L232 224 Z' : `M196 219 Q232 ${topCtrl.toFixed(1)} 255 219 Q232 ${botCtrl.toFixed(1)} 196 219 Z`)
      r.pathR?.setAttribute('d', open < 0.08 ? 'M332 224 L332 224 Z' : `M309 219 Q332 ${topCtrl.toFixed(1)} 368 219 Q332 ${botCtrl.toFixed(1)} 309 219 Z`)

      const upperOp = Math.max(0, Math.min(1, (open - 0.12) / 0.28)).toFixed(2)
      r.upperL?.setAttribute('opacity', upperOp)
      r.upperR?.setAttribute('opacity', upperOp)
      r.lowerL?.setAttribute('opacity', upperOp)
      r.lowerR?.setAttribute('opacity', upperOp)

      const smileOp = Math.max(0, Math.min(1, (0.35 - open) / 0.25)).toFixed(2)
      r.smileL?.setAttribute('opacity', smileOp)
      r.smileR?.setAttribute('opacity', smileOp)

      const blushOp = (0.16 + smile * 0.66).toFixed(2)
      r.blushL?.setAttribute('opacity', blushOp)
      r.blushR?.setAttribute('opacity', blushOp)
      r.mouth?.setAttribute('d', smile > 0.3 ? 'M265 289 Q283 301 301 289' : 'M268 290 Q283 292.5 298 290')
      r.star?.setAttribute('transform', `translate(454, 92) scale(${smile.toFixed(3)}) rotate(${(smile * 20).toFixed(1)})`)
      r.star?.setAttribute('opacity', smile.toFixed(2))
      return true
    }, { loop: true })
  }, [motion])

  if (stage === 'done') return null

  const ink = renderedMode === 'dark'
  const vars = {
    '--bl-boot-bg': ink ? '#111318' : '#F6F5F0',
    '--bl-boot-ink': ink ? '#ECE9E2' : '#151515',
    '--bl-boot-muted': ink ? '#95A0B6' : '#6A6760',
    '--bl-boot-paper': ink ? '#BCC3D2' : '#FBFAF7',
    '--bl-boot-accent': ink ? '#6B8FFF' : '#2347C6',
    '--bl-boot-accent-mid': ink ? 'rgba(107,143,255,.46)' : 'rgba(35,71,198,.38)',
    '--bl-boot-accent-soft': ink ? 'rgba(107,143,255,.30)' : 'rgba(35,71,198,.26)',
    '--bl-boot-grid': ink ? 'rgba(107,143,255,.12)' : 'rgba(43,84,214,.10)',
    '--bl-boot-shadow': ink ? 'rgba(0,0,0,.44)' : 'rgba(35,71,198,.12)',
    '--bl-boot-rig-filter': ink ? 'brightness(.95) contrast(1.03)' : 'none',
  } as CSSProperties

  const connected = stage === 'connected' || stage === 'exiting'
  const className =
    'bl-boot' +
    (connected ? ' bl-boot-connected' : '') +
    (stage === 'exiting' ? ' bl-boot-exiting' : '') +
    (motion === 'reduced' ? ' bl-boot-reduced' : '')

  const clipL = id + '-bl'
  const clipR = id + '-br'
  const blushId = id + '-blush'
  const wakingLabel = t('opening.bootWaking').replace('{name}', name)

  return (
    <div ref={overlayRef} className={className} style={vars} aria-hidden="true">
      <style>{bootCSS}</style>
      <div className="bl-boot-grid" />
      <span className="bl-boot-stamp">FIG. 00 · BOOT</span>
      <span className="bl-boot-corner bl-boot-c-tl" />
      <span className="bl-boot-corner bl-boot-c-tr" />
      <span className="bl-boot-corner bl-boot-c-bl" />
      <span className="bl-boot-corner bl-boot-c-br" />

      <div className="bl-boot-center">
        <div className="bl-boot-frame">
          <svg viewBox="48 4 468 454" preserveAspectRatio="xMidYMax slice">
            <defs>
              <clipPath id={clipL}>
                <path ref={n => { rig.current.pathL = n }} d="M196 218 Q232 194 256 218 Q232 248 196 218 Z" />
              </clipPath>
              <clipPath id={clipR}>
                <path ref={n => { rig.current.pathR = n }} d="M308 218 Q332 194 368 218 Q332 248 308 218 Z" />
              </clipPath>
              <radialGradient id={blushId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FF6F88" stopOpacity="0.62" />
                <stop offset="62%" stopColor="#FF8CA0" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#FF8CA0" stopOpacity="0" />
              </radialGradient>
            </defs>

            <g ref={n => { rig.current.body = n }}>
              <BootImg layer={live2dLayers.body} />
            </g>
            <g ref={n => { rig.current.head = n }}>
              <BootImg layer={live2dLayers.backCore} />
              <g ref={n => { rig.current.hairL = n }}><BootImg layer={live2dLayers.hairL} /></g>
              <g ref={n => { rig.current.hairR = n }}><BootImg layer={live2dLayers.hairR} /></g>
              <BootImg layer={live2dLayers.earL} />
              <BootImg layer={live2dLayers.earR} />
              <BootImg layer={live2dLayers.faceClean} />
              <ellipse ref={n => { rig.current.blushL = n }} cx="226" cy="256" rx="23" ry="13" fill={`url(#${blushId})`} opacity="0.16" />
              <ellipse ref={n => { rig.current.blushR = n }} cx="339" cy="256" rx="23" ry="13" fill={`url(#${blushId})`} opacity="0.16" />

              <g clipPath={`url(#${clipL})`}>
                <rect x="190" y="192" width="76" height="60" fill="#FFFFFF" />
                <BootImg layer={live2dLayers.irisL} />
              </g>
              <g ref={n => { rig.current.lowerL = n }}><BootImg layer={live2dLayers.lashLowerL} /></g>
              <g ref={n => { rig.current.upperL = n }}><BootImg layer={live2dLayers.lashUpperL} /></g>
              <path ref={n => { rig.current.smileL = n }} fill="none" stroke="#121215" strokeWidth="3.8" strokeLinecap="round" d="M205 224.5 Q232 206.5 253 225" opacity="0" />

              <g clipPath={`url(#${clipR})`}>
                <rect x="298" y="192" width="76" height="60" fill="#FFFFFF" />
                <BootImg layer={live2dLayers.irisR} />
              </g>
              <g ref={n => { rig.current.lowerR = n }}><BootImg layer={live2dLayers.lashLowerR} /></g>
              <g ref={n => { rig.current.upperR = n }}><BootImg layer={live2dLayers.lashUpperR} /></g>
              <path ref={n => { rig.current.smileR = n }} fill="none" stroke="#121215" strokeWidth="3.8" strokeLinecap="round" d="M359 224.5 Q332 206.5 311 225" opacity="0" />

              <path ref={n => { rig.current.mouth = n }} fill="none" stroke="#151518" strokeWidth="2.3" strokeLinecap="round" d="M268 290 Q283 292.5 298 290" />
              <path fill="none" stroke="#151518" strokeWidth="4" strokeLinecap="round" d="M204 186 Q228 182.8 250 186" />
              <path fill="none" stroke="#151518" strokeWidth="4" strokeLinecap="round" d="M313 186 Q337 182.8 359 186" />

              <BootImg layer={live2dLayers.crownHair} />
              <g ref={n => { rig.current.bangs = n }}><BootImg layer={live2dLayers.frontBangs} /></g>
            </g>

            <g ref={n => { rig.current.star = n }} transform="translate(454, 92) scale(0)" opacity="0">
              <path d="M0 -18 L4.2 -4.2 L18 0 L4.2 4.2 L0 18 L-4.2 4.2 L-18 0 L-4.2 -4.2 Z"
                fill="#2347C6" stroke="#151518" strokeWidth="1.8" strokeLinejoin="round" />
            </g>
          </svg>
        </div>

        <div className="bl-boot-bar"><div className="bl-boot-bar-fill" /></div>

        <div className="bl-boot-wordmark">
          <p className="bl-boot-title">{t('opening.wordmark')}</p>
        </div>

        <div className="bl-boot-status">
          <span className="bl-boot-dot" />
          <span>{connected ? t('opening.bootWelcome') : wakingLabel}</span>
        </div>
      </div>
    </div>
  )
}

function BootSplashSlot({ settings, state }: { settings: Settings; state: { completed: boolean } }) {
  const values = useValue(settings.state)
  const [done, setDone] = useState(() => state.completed)
  const systemReduced = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
  const mode = values['opening.mode']
  const motion = values.motion
  if (!shouldShowBootSplash(done || state.completed, mode, motion, systemReduced)) {
    return null
  }
  const name = values['companion.name'] || 'Miffy'
  return (
    <BootSplashInner
      mode={mode === 'short' ? 'short' : 'full'}
      motion={motion === 'reduced' ? 'reduced' : 'full'}
      name={name}
      onDone={() => {
        state.completed = true
        setDone(true)
      }}
    />
  )
}

export function registerBootSplash(ctx: PluginContext, { settings }: { settings: Settings }) {
  const state = { completed: false }
  ctx.register({
    id: 'boot-splash',
    area: TITLEBAR_AREAS.center,
    order: 99,
    render: () => <BootSplashSlot settings={settings} state={state} />,
  })
}
