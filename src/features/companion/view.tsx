import { Tip, compactNumber, host, usePluginI18n, useValue } from '@hermes/plugin-sdk'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { hero, petArt, type PetArtLayer } from '../../assets'
import { PLUGIN_ID } from '../../shared/i18n'
import { Tube } from '../vial'
import { formatPercent } from '../vial/metrics'
import { compressOutcomeKey, runNativeCompress, type CompressHost, type CompressOutcome } from '../vial/compress'
import { useSessionContext } from '../vial/use-context'
import { QuotaCard, type QuotaStore } from '../quota'
import type { CompanionFrame } from './controller'
import { type Gaze, type Patch } from './engine'
import type { AvatarMode } from './placement'
import type { CompanionRuntime } from './runtime'
import { Portrait, type PortraitPointer } from './portrait'
import {
  summarizeContextBreakdown,
  summarizeRuntimeActivity,
} from './sidebar-data'
import { companionCSS } from './style'

const patchOrder: readonly Patch[] = [
  'look-left', 'look-right', 'look-up', 'eyes-half', 'eyes-closed', 'mouth-small', 'mouth-open', 'smile',
]

function modeClass(frame: CompanionFrame) {
  return 'bl-companion-' + frame.motion + (frame.running ? '' : ' bl-companion-paused')
}

function statusLabel(t: ReturnType<typeof usePluginI18n>, frame: CompanionFrame, connected: boolean) {
  const label = t('companion.' + (connected ? frame.activity : 'disconnected'))
  return connected && frame.activity === 'speaking' ? label + ' · ' + frame.rate + ' ' + t('companion.rate') : label
}

function StatusDot({ frame, connected }: { frame: CompanionFrame; connected: boolean }) {
  const tone = !connected || frame.activity === 'sleeping' ? 'dim'
    : frame.activity === 'attention' ? 'attention'
    : frame.activity === 'thinking' || frame.activity === 'speaking' ? 'active' : ''
  return <span aria-hidden="true" className={'bl-companion-dot' + (tone && ' bl-companion-dot-' + tone)} />
}

const clickAnimations = [
  'bl-companion-click-wink',
  'bl-companion-click-blush',
  'bl-companion-click-surprise',
  'bl-companion-click-happy',
] as const

function Ornament({ frame }: { frame: CompanionFrame }) {
  if (!frame.ornament) return null
  if (frame.ornament === 'attention') return <svg aria-hidden="true" className="bl-companion-ornament bl-companion-sweat" viewBox="0 0 44 44">
    <path fill="currentColor" d="M24 8c-2 5-7 9-7 13a6 6 0 0 0 12 0c0-4-3-8-5-13Z" />
  </svg>
  if (frame.ornament === 'sleeping') return <svg aria-hidden="true" className="bl-companion-ornament" viewBox="0 0 44 44" fill="currentColor">
    <text x="13" y="29" className="bl-companion-z">z</text>
    <text x="17" y="27" className="bl-companion-z bl-companion-z-small">z</text>
  </svg>
  if (frame.ornament === 'thinking') return <svg aria-hidden="true" className="bl-companion-ornament bl-companion-orn-cloud" viewBox="0 0 32 24" fill="none">
    <circle cx="4.5" cy="20.4" r="1.6" fill="var(--bl-companion-paper)" stroke="var(--bl-companion-ink)" strokeWidth="1.3" />
    <circle cx="8.2" cy="17.2" r="2.2" fill="var(--bl-companion-paper)" stroke="var(--bl-companion-ink)" strokeWidth="1.3" />
    <path d="M11.6 16H25.2C27.8 16 29.6 14.2 29.6 11.7C29.6 9.5 28.1 7.8 26.1 7.4C25.6 4.4 23.1 2.2 20 2.2C17.7 2.2 15.7 3.5 14.7 5.4C14 5 13.2 4.9 12.4 4.9C9.8 4.9 7.8 6.9 7.8 9.5C7.8 9.9 7.9 10.2 8 10.6C7 11.3 6.5 12.2 6.5 13.3C6.5 14.9 8.4 16 11.6 16Z"
      fill="var(--bl-companion-paper)" stroke="var(--bl-companion-ink)" strokeWidth="1.45" strokeLinejoin="round" />
    <circle className="bl-companion-cdot bl-companion-cdot-1" cx="14.2" cy="10.2" r="1.45" fill="currentColor" />
    <circle className="bl-companion-cdot bl-companion-cdot-2" cx="18.8" cy="10.2" r="1.45" fill="currentColor" />
    <circle className="bl-companion-cdot bl-companion-cdot-3" cx="23.4" cy="10.2" r="1.45" fill="currentColor" />
  </svg>
  if (frame.ornament === 'speaking') return <svg aria-hidden="true" className="bl-companion-ornament bl-companion-orn-pen" viewBox="0 0 30 24" fill="none">
    <path className="bl-companion-pen-trail" d="M3.5 19.6 Q8.8 16.8 13.6 19.2 T24.5 18.2"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <g className="bl-companion-pen-nib">
      <path d="M6.4 18.2 L12.4 6.6 L18 3.2 L20.8 6 L17.4 11.6 L6.4 18.2 Z"
        fill="var(--bl-companion-paper)" stroke="var(--bl-companion-ink)" strokeWidth="1.45" strokeLinejoin="round" />
      <path d="M6.7 17.9 L12.8 11.8" stroke="var(--bl-companion-ink)" strokeWidth="1.25" strokeLinecap="round" />
      <circle cx="13.8" cy="10.8" r="1.5" fill="currentColor" />
    </g>
  </svg>
  if (frame.ornament === 'done' && !frame.reaction) return null
  return <svg aria-hidden="true" key={frame.reaction}
    className="bl-companion-ornament bl-companion-orn-done" viewBox="0 0 28 24" fill="none">
    <path className="bl-companion-star-main" d="M11.6 2.2 L13.8 9 L20.6 11.2 L13.8 13.4 L11.6 20.2 L9.4 13.4 L2.6 11.2 L9.4 9 Z"
      fill="currentColor" stroke="var(--bl-companion-ink)" strokeWidth="1.2" strokeLinejoin="round" />
    <path className="bl-companion-star-sub" d="M22.2 2.4 L23.2 5.3 L26.1 6.3 L23.2 7.3 L22.2 10.2 L21.2 7.3 L18.3 6.3 L21.2 5.3 Z"
      fill="var(--bl-companion-paper)" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    <circle className="bl-companion-star-dot" cx="22" cy="17.2" r="1.55" fill="currentColor" />
  </svg>
}

function Art({ art, frame, pointerRef }: { art?: PetArtLayer; frame: CompanionFrame; pointerRef?: { current: PortraitPointer } }) {
  const breath = useRef<HTMLSpanElement>(null)
  const previousPeriod = useRef(frame.breath)
  useLayoutEffect(() => {
    const element = breath.current
    if (!element || !frame.breath) return
    const animation = element.getAnimations()[0]
    const time = animation?.currentTime
    const before = previousPeriod.current
    element.style.setProperty('--bl-companion-breath', frame.breath + 'ms')
    if (before && before !== frame.breath && typeof time === 'number' && animation) {
      animation.currentTime = time * frame.breath / before
    }
    previousPeriod.current = frame.breath
  }, [frame.breath])

  if (!art) {
    // Live2D multi-layer rig owns its own 60fps breathing, head/shoulder coupling,
    // hair spring physics, click reactions, and sleeping/done/attention accents.
    const showOrnament = frame.ornament === 'thinking' || frame.ornament === 'speaking'
    return <>
      <span className="bl-companion-art" aria-hidden="true">
        <Portrait frame={frame} pointerRef={pointerRef} />
      </span>
      {showOrnament && <Ornament frame={frame} />}
    </>
  }

  const panelAction = frame.cheek
  const actionClass = panelAction?.startsWith('tilt') ? ' bl-companion-tilt' : panelAction ? ' bl-companion-stretch' : ''
  const reaction = frame.reaction && (frame.activity === 'done' || frame.activity === 'attention')
    ? ' bl-companion-' + frame.activity + '-action' : ''
  const clickAnim = frame.click ? clickAnimations[(frame.click - 1) % clickAnimations.length] : undefined
  return <>
    <span className="bl-companion-art" aria-hidden="true" style={{
      '--bl-companion-sway': frame.sway + 'deg',
      '--bl-companion-tilt': panelAction === 'tilt-left' ? '-2.5deg' : '2.5deg',
    } as CSSProperties}>
      <span ref={breath} className="bl-companion-breath">
        <span className="bl-companion-sway">
          <span className={'bl-companion-panel-action' + actionClass}>
            <span className={reaction.trim() || undefined}>
              <span className={clickAnim ? 'bl-companion-click-action' : undefined}
                style={clickAnim ? { '--bl-companion-click': clickAnim } as CSSProperties : undefined}>
                <img className="bl-companion-base" src={art.base} alt="" draggable={false} />
                {patchOrder.map(name => {
                  const rect = art.patches[name]
                  const src = art.images[name]
                  if (!rect || !src) return null
                  const active = frame.patches.includes(name)
                  return <img key={name} src={src} alt="" draggable={false}
                    className={'bl-companion-patch' + (active ? ' bl-companion-active-patch' : '')}
                    style={{
                      left: rect.x / art.width * 100 + '%', top: rect.y / art.height * 100 + '%',
                      width: rect.w / art.width * 100 + '%', height: rect.h / art.height * 100 + '%',
                    }} />
                })}
              </span>
            </span>
          </span>
        </span>
      </span>
    </span>
    <Ornament frame={frame} />
  </>
}

function pointerHalf(event: PointerEvent<HTMLElement>, point: (gaze: Gaze) => void) {
  const { left, width } = event.currentTarget.getBoundingClientRect()
  point(event.clientX < left + width / 2 ? 'look-left' : 'look-right')
}

export function Avatar({ runtime, name, position, x, y }: {
  runtime: CompanionRuntime; name: string; position: Exclude<AvatarMode, 'figure'>; x: number; y: number
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const connected = useValue(host.state.gateway) === 'open'
  const frame = useValue(runtime.frame)
  const open = useValue(runtime.visible)
  const paneEnabled = useValue(runtime.paneEnabled)
  useEffect(() => runtime.retain(), [runtime])
  const label = statusLabel(t, frame, connected)
  const portrait = <span className="bl-companion-portrait">
    <Art art={petArt.avatar} frame={frame} />
  </span>
  return <>
    <style>{companionCSS}</style>
    <Tip label={label} side={position === 'composer' ? 'top' : 'bottom'}>
      <button type="button" className={'bl-companion-avatar bl-companion-avatar-' + position + ' bl-companion-is-' + frame.activity + ' ' + modeClass(frame) +
        (frame.swing ? ' bl-companion-swing' : '')}
        style={{
          '--bl-companion-top': y + 'px',
          '--bl-companion-horizontal': x + 'px',
        } as CSSProperties}
        aria-label={name + ' · ' + label} aria-expanded={paneEnabled ? open : undefined}
        onPointerMove={event => pointerHalf(event, runtime.clock.point)}
        onPointerLeave={() => runtime.clock.point(undefined)}
        onClick={runtime.toggle}>
        {position === 'top' ? <span className="bl-companion-ring-wrap">
          <svg className="bl-companion-ring" viewBox="0 0 52 52" aria-hidden="true">
            <circle cx="26" cy="26" r="24" />
          </svg>
          {portrait}
        </span> : portrait}
        <span className="bl-companion-avatar-caption"><span>{name}</span><StatusDot frame={frame} connected={connected} /></span>
      </button>
    </Tip>
  </>
}

// The pointing half-body from the opening page, drawn without face patches.
const figureArt: PetArtLayer = { width: 840, height: 840, base: hero, patches: {}, images: {} }

export function Figure({ runtime, name, x, y }: { runtime: CompanionRuntime; name: string; x: number; y: number }) {
  const t = usePluginI18n(PLUGIN_ID)
  const connected = useValue(host.state.gateway) === 'open'
  const frame = useValue(runtime.frame)
  const open = useValue(runtime.visible)
  const paneEnabled = useValue(runtime.paneEnabled)
  useEffect(() => runtime.retain(), [runtime])
  const label = statusLabel(t, frame, connected)
  return <>
    <style>{companionCSS}</style>
    <Tip label={label} side="left">
      <button type="button" className={'bl-companion-figure ' + modeClass(frame)}
        style={{ '--bl-companion-top': y + 'px', '--bl-companion-horizontal': x + 'px' } as CSSProperties}
        aria-label={name + ' · ' + label} aria-expanded={paneEnabled ? open : undefined}
        onPointerMove={event => pointerHalf(event, runtime.clock.point)}
        onPointerLeave={() => runtime.clock.point(undefined)}
        onClick={runtime.toggle}>
        <span className="bl-companion-figure-card" aria-hidden="true"><span>FIG. 02</span></span>
        <span className="bl-companion-figure-art">
          <Art art={figureArt} frame={frame} />
        </span>
        <span className="bl-companion-avatar-caption bl-companion-figure-caption">
          <span>{name}</span><StatusDot frame={frame} connected={connected} />
        </span>
      </button>
    </Tip>
  </>
}

function CompanionNameEditor({ name, onRename }: { name: string; onRename: (name: string) => void }) {
  const t = usePluginI18n(PLUGIN_ID)
  const [draft, setDraft] = useState<string | null>(null)
  if (draft === null) return <h2 className="bl-companion-name">
    <button type="button" className="bl-companion-rename" title={t('companion.rename')}
      aria-label={t('companion.rename') + ' · ' + name} onClick={() => setDraft(name)}>{name}</button>
  </h2>
  const commit = () => {
    onRename(draft)
    setDraft(null)
  }
  return <h2 className="bl-companion-name">
    <input className="bl-companion-name-input" aria-label={t('companion.rename')} value={draft} maxLength={16} autoFocus
      onChange={event => setDraft(event.currentTarget.value)} onBlur={commit}
      onKeyDown={event => {
        if (event.key === 'Enter') commit()
        if (event.key === 'Escape') setDraft(null)
      }} />
  </h2>
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      className={'bl-companion-chevron' + (open ? ' bl-companion-chevron-open' : '')}>
      <path d="M3 4.5 6 7.5 9 4.5" />
    </svg>
  )
}

export function CompanionPane({ runtime, name, onRename, onReturn, quotaStore }: {
  runtime: CompanionRuntime; name: string; onRename: (name: string) => void; onReturn?: () => void; quotaStore?: QuotaStore
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const frame = useValue(runtime.frame)
  const visible = useValue(runtime.visible)
  const connected = useValue(host.state.gateway) === 'open'
  const runtimeId = useValue(host.state.focusedSessionId)
  const storedId = useValue(host.state.focusedStoredSessionId)
  const busy = useValue(host.state.busyBySession)
  const working = !!(runtimeId && busy[runtimeId])
  const owner = useValue(host.state.focusedSessionOwner)
  const paneVisible = useValue(runtime.paneVisible)
  const usage = useValue(host.state.focusedUsage)
  const [refreshTick, setRefreshTick] = useState(0)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [outputOpen, setOutputOpen] = useState(false)
  const [ctxOpen, setCtxOpen] = useState(true)
  const [filesOpen, setFilesOpen] = useState(false)
  const [compressing, setCompressing] = useState(false)
  const [compressResult, setCompressResult] = useState<CompressOutcome | null>(null)
  useEffect(() => { setCompressResult(null) }, [runtimeId, storedId])
  const canCompress = Boolean((runtimeId || storedId) && connected && !working && !compressing)
  const onCompress = async () => {
    if (!canCompress) return
    setCompressing(true)
    setCompressResult(null)
    const outcome = await runNativeCompress(host as unknown as CompressHost, {
      runtimeId, storedId, connectionId: owner?.connectionId, profile: owner?.profile,
    })
    setCompressing(false)
    setCompressResult(outcome)
    if (outcome.kind === 'done') setRefreshTick(n => n + 1)
  }
  const compressKey = compressOutcomeKey(compressResult)
  const compressNote = compressKey ? t(compressKey) : null
  const {
    percent, used, limit, loading, description, branch, diffStat,
    breakdownCategories, contextFiles, subagents, processes, overview,
  } = useSessionContext(usage, paneVisible, true, refreshTick)
  const lastActivity = useRef(frame.activity)
  useEffect(() => visible ? runtime.retain() : undefined, [runtime, visible])
  useEffect(() => {
    if (!quotaStore || !paneVisible || !connected) return
    void quotaStore.ensure({ connectionId: owner?.connectionId, profile: owner?.profile })
  }, [quotaStore, paneVisible, connected, owner?.connectionId, owner?.profile])
  useEffect(() => {
    const prev = lastActivity.current
    lastActivity.current = frame.activity
    if (paneVisible && connected && prev !== 'done' && frame.activity === 'done') {
      setRefreshTick(n => n + 1)
      if (quotaStore) {
        void quotaStore.ensure({ connectionId: owner?.connectionId, profile: owner?.profile })
      }
    }
  }, [quotaStore, paneVisible, connected, frame.activity, owner?.connectionId, owner?.profile])
  const label = statusLabel(t, frame, connected)
  const contextDetail = summarizeContextBreakdown(breakdownCategories, contextFiles, used, limit)
  const runtimeActivity = summarizeRuntimeActivity(subagents, processes)
  const changes = overview?.changes ?? []
  const generatedFiles = overview?.files ?? []
  const catLabel = (id: string, fallback: string) => {
    const key = 'companion.cat_' + id
    const translated = t(key)
    return translated === key ? fallback : translated
  }
  let blockIndex = 0
  const idx = (tag: string) => String(++blockIndex).padStart(2, '0') + ' · ' + tag
  const ovIdx = idx('OVERVIEW')
  const ctxIdx = idx('CTX')
  const stageRef = useRef<HTMLButtonElement>(null)
  const pointerRef = useRef<PortraitPointer>({ nx: 0, ny: 0, active: false, lastMove: 0 })
  const onPanePointerMove = (event: PointerEvent<HTMLElement>) => {
    const box = stageRef.current?.getBoundingClientRect()
    if (!box || !box.width || !box.height) return
    const cx = box.left + box.width * 0.5
    const cy = box.top + box.height * 0.44
    const nx = Math.max(-1, Math.min(1, (event.clientX - cx) / Math.max(180, box.width * 1.1)))
    const ny = Math.max(-1, Math.min(1, (event.clientY - cy) / Math.max(180, box.height * 1.1)))
    pointerRef.current.nx = nx
    pointerRef.current.ny = ny
    pointerRef.current.active = true
    pointerRef.current.lastMove = Date.now()
  }
  const onPanePointerLeave = () => {
    pointerRef.current.active = false
  }
  return <section className={'bl-companion-pane bl-companion-is-' + frame.activity + ' ' + modeClass(frame) + (paneVisible ? '' : ' bl-companion-paused')}
    aria-label={t('companion.pane')} onPointerMove={onPanePointerMove} onPointerLeave={onPanePointerLeave}>
    <style>{companionCSS}</style>
    {visible && <div className="bl-companion-hero">
      <div className="bl-companion-camera">
        <button ref={stageRef} type="button" className="bl-companion-stage" aria-label={name + ' · ' + label}
          onClick={runtime.clock.press}
          onPointerMove={event => pointerHalf(event, runtime.clock.point)} onPointerLeave={() => runtime.clock.point(undefined)}>
          <span className="bl-companion-fig" aria-hidden="true">FIG. 02</span>
          <span className="bl-companion-vc bl-companion-vc-bl" aria-hidden="true" />
          <span className="bl-companion-vc bl-companion-vc-br" aria-hidden="true" />
          <Art frame={paneVisible ? frame : { ...frame, running: false }} pointerRef={pointerRef} />
        </button>
        {onReturn && <button type="button" className="bl-companion-shrink" onClick={onReturn}
          aria-label={t('companion.collapse')} title={t('companion.collapse')}>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor"
            strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m14 2-4.5 4.5m0-4v4h4M2 14l4.5-4.5m-4 0h4v4" />
          </svg>
        </button>}
      </div>
      <CompanionNameEditor name={name} onRename={onRename} />
      <div className="bl-companion-status" role="status"><StatusDot frame={frame} connected={connected} /><span>{label}</span></div>
    </div>}
    <div className="bl-companion-info">
      <div className="bl-companion-card">
        <div className="bl-companion-card-head">
          <span className="bl-companion-card-title">{t('companion.overview')}</span>
          <span className="bl-companion-card-idx">{branch ? branch : ovIdx}</span>
        </div>
        <div className="bl-companion-ov-list">
          <button type="button" className="bl-companion-ov-row" disabled={!changes.length}
            aria-expanded={changes.length ? reviewOpen : undefined} onClick={() => setReviewOpen(v => !v)}>
            <span className="bl-companion-ov-left">
              <svg className="bl-companion-ov-icon" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9.5 2H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5.5L9.5 2Z" />
                <path d="M9.5 2v3.5H13M6 9h4M8 7v4" />
              </svg>
              <span>{t('companion.review')}</span>
            </span>
            <span className="bl-companion-ov-stat">
              {diffStat ? <>
                <span className="bl-companion-diff-add">+{diffStat.added}</span>
                <span className="bl-companion-diff-del">-{diffStat.deleted}</span>
              </> : changes.length > 0 ? <span className="bl-companion-ov-count">{changes.length}</span>
                : <span className="bl-companion-ov-count">—</span>}
              {changes.length > 0 && <Chevron open={reviewOpen} />}
            </span>
          </button>
          {reviewOpen && changes.length > 0 && <div className="bl-companion-ov-drawer">
            <ul className="bl-companion-files">
              {changes.map(([path, kind]) => <li key={path} title={path}>
                <span className={'bl-companion-kind bl-companion-kind-' + kind}>{t('companion.' + kind)}</span>
                <span className="bl-companion-filename">{path.split('/').pop() || path}</span>
              </li>)}
            </ul>
          </div>}

          <button type="button" className="bl-companion-ov-row" disabled={!generatedFiles.length}
            aria-expanded={generatedFiles.length ? outputOpen : undefined} onClick={() => setOutputOpen(v => !v)}>
            <span className="bl-companion-ov-left">
              <svg className="bl-companion-ov-icon" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9.5 2H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5.5L9.5 2Z" />
                <path d="M9.5 2v3.5H13" />
              </svg>
              <span>{t('companion.fileList')}</span>
            </span>
            <span className="bl-companion-ov-stat">
              <span className="bl-companion-ov-count">{generatedFiles.length || '—'}</span>
              {generatedFiles.length > 0 && <Chevron open={outputOpen} />}
            </span>
          </button>
          {outputOpen && generatedFiles.length > 0 && <div className="bl-companion-ov-drawer">
            <ul className="bl-companion-files">
              {generatedFiles.map(path => <li key={path} title={path}>
                <span className="bl-companion-kind bl-companion-kind-output">{t('companion.outputs')}</span>
                <span className="bl-companion-filename">{path.split('/').filter(Boolean).pop() || path}</span>
              </li>)}
            </ul>
          </div>}
        </div>
      </div>

      <div className="bl-companion-card">
        <div className="bl-companion-card-head">
          <span className="bl-companion-card-title">{t('companion.context')}</span>
          {loading
            ? <span className="bl-companion-spinner" aria-hidden="true" />
            : contextDetail
              ? <button type="button" className="bl-companion-head-btn" aria-expanded={ctxOpen} aria-label={t('companion.contextDetails')} onClick={() => setCtxOpen(v => !v)}>
                <span className="bl-companion-card-idx">{ctxIdx}</span>
                <Chevron open={ctxOpen} />
              </button>
              : <span className="bl-companion-card-pct">{percent !== null ? formatPercent(percent) : ctxIdx}</span>}
        </div>
        {loading ? <div className="bl-companion-skeleton" aria-busy="true">
          <span className="bl-companion-shimmer bl-companion-shimmer-bar" />
          <span className="bl-companion-shimmer bl-companion-shimmer-line" />
        </div> : <>
          <div className={percent !== null ? 'bl-companion-ctx-grid' : undefined}>
            {percent !== null && <div className="bl-companion-progress" aria-hidden="true">
              <Tube percent={percent} warnAt={80} height={ctxOpen && contextDetail ? 168 : 66} width={22} motion={frame.motion} />
            </div>}
            <div className="bl-companion-ctx-col">
              {percent !== null ? (
                <div className="bl-companion-ctx-summary">
                  <span className="bl-companion-ctx-used">{t('companion.usedPrefix')} {formatPercent(percent)}</span>
                  <span className="bl-companion-ctx-cap">
                    {used !== undefined && limit ? `${compactNumber(used)} / ${compactNumber(limit)}` : (description ?? '—')}
                  </span>
                </div>
              ) : <div className="bl-companion-card-sub">{description ?? '—'}</div>}
              {ctxOpen && contextDetail && <div className="bl-companion-breakdown">
                {contextDetail.categories.map(cat => <div key={cat.id} className="bl-companion-bd-row">
                  <span className="bl-companion-bd-dot" style={{ background: cat.color }} aria-hidden="true" />
                  <span className="bl-companion-bd-label">{catLabel(cat.id, cat.label)}</span>
                  <span className="bl-companion-bd-muted">{compactNumber(cat.tokens)}</span>
                  <span className="bl-companion-bd-pct">{cat.percent !== null ? cat.percent.toFixed(1) + '%' : '—'}</span>
                </div>)}
                {contextDetail.freeTokens !== null && <div className="bl-companion-bd-row bl-companion-bd-row-sep">
                  <span className="bl-companion-bd-dot bl-companion-bd-dot-free" aria-hidden="true" />
                  <span className="bl-companion-bd-label bl-companion-bd-muted">{t('companion.freeSpace')}</span>
                  <span className="bl-companion-bd-muted">{compactNumber(contextDetail.freeTokens)}</span>
                  <span className="bl-companion-bd-pct bl-companion-bd-pct-muted">{contextDetail.freePercent !== null ? contextDetail.freePercent.toFixed(1) + '%' : '—'}</span>
                </div>}
                {!!contextDetail.files.length && <div className="bl-companion-bd-files">
                  <button type="button" className="bl-companion-bd-file-toggle" aria-expanded={filesOpen} onClick={() => setFilesOpen(v => !v)}>
                    <span className="bl-companion-bd-file-toggle-left">
                      <Chevron open={filesOpen} />
                      <span>{t('companion.contextFiles')}</span>
                    </span>
                    <span>{contextDetail.files.length}</span>
                  </button>
                  {filesOpen && <div className="bl-companion-chips">
                    {contextDetail.files.map(file => <span key={file.path} className="bl-companion-chip" title={file.path}>
                      {file.name}{file.tokens ? ' · ' + compactNumber(file.tokens) : ''}
                    </span>)}
                  </div>}
                </div>}
              </div>}
              <div className="bl-companion-ctx-actions">
                {compressNote && <span className="bl-companion-compress-note" role="status" title={compressResult?.detail}>{compressNote}</span>}
                <button type="button" className={'bl-companion-compress' + (percent !== null && percent >= 85 ? ' bl-companion-compress-urgent' : '')} disabled={!canCompress} onClick={() => void onCompress()}>
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M8 2v4m0 0-2-2m2 2 2-2M8 14v-4m0 0-2 2m2-2 2 2M2.5 8h11" />
                  </svg>
                  <span>{compressing ? t('metrics.compressing') : t('metrics.compress')}</span>
                </button>
              </div>
            </div>
          </div>
        </>}
      </div>

      {runtimeActivity && <div className="bl-companion-card">
        <div className="bl-companion-card-head">
          <span className="bl-companion-card-title">{t('companion.runtime')}</span>
          <span className="bl-companion-card-idx">
            {runtimeActivity.activeCount > 0 ? t('companion.activeCount', String(runtimeActivity.activeCount)) : idx('RUN')}
          </span>
        </div>
        {!!runtimeActivity.subagents.length && <ul className="bl-companion-run-list">
          {runtimeActivity.subagents.map(sub => <li key={sub.id} className="bl-companion-run-item" title={sub.label}>
            <span className={'bl-companion-dot' + (sub.active ? ' bl-companion-dot-active' : ' bl-companion-dot-dim')} aria-hidden="true" />
            <span className="bl-companion-run-text">{sub.label}</span>
            {sub.meta && <span className="bl-companion-run-meta">{sub.meta}</span>}
          </li>)}
        </ul>}
        {!!runtimeActivity.processes.length && <ul className="bl-companion-run-list">
          {runtimeActivity.processes.map(proc => <li key={proc.id} className="bl-companion-run-item" title={proc.command}>
            <span className={'bl-companion-dot' + (proc.active ? ' bl-companion-dot-active' : proc.exitCode ? ' bl-companion-dot-attention' : '')} aria-hidden="true" />
            <span className="bl-companion-run-text">{proc.command}</span>
            <span className="bl-companion-run-meta">{proc.active ? t('companion.runtime') : (proc.exitCode === null ? '—' : `#${proc.exitCode}`)}</span>
          </li>)}
        </ul>}
      </div>}

      {quotaStore && <QuotaCard
        store={quotaStore}
        idx={idx('QUOTA')}
        onRefresh={() => void quotaStore.ensure({ force: true, connectionId: owner?.connectionId, profile: owner?.profile })}
      />}
    </div>
  </section>
}
