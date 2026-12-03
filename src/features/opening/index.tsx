import {
  CHAT_EMPTY_AREA, COMPOSER_AREAS, atom, host, useComposerSession, usePluginI18n, useTheme, useValue,
  type ChatEmptyContribution, type PluginContext, type ReadableAtom,
} from '@hermes/plugin-sdk'
import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { hero, heroSketch } from '../../assets'
import { PLUGIN_ID, type BluelineMessages } from '../../shared/i18n'
import type { Settings, SettingsValues } from '../../shared/settings'
import { openingCSS } from './style'
import { createOpeningSelector, openingCues, playOpening, wavePath, type OpeningCue, type OpeningPlan } from './timeline'
import { registerBootSplash } from './boot'

const fixed = { wordmark: 'Hermes Agent', credit: 'Nous Research', figure: 'FIG. 01' }
export const openingMessages = {
  en: { opening: { ...fixed, skip: 'Skip the Blueline opening', bootWaking: 'Waking up {name}…', bootWelcome: 'Welcome back!' } },
  zh: { opening: { ...fixed, skip: '跳过蓝线开场', bootWaking: '正在唤醒 {name}…', bootWelcome: '欢迎回来！' } },
  ja: { opening: { ...fixed, skip: 'ブルーラインのオープニングをスキップ', bootWaking: '{name} を起動中…', bootWelcome: 'おかえりなさい！' } },
} satisfies BluelineMessages

const stamps = ['0.00', '0.32', '0.78', '1.26', '1.90', '2.51', '3.14 s']
const wave = wavePath()
type Select = ReturnType<typeof createOpeningSelector>

function Opening({ sessionId, values, select, draft = false }: {
  draft?: boolean
  sessionId: string
  values: SettingsValues
  select: Select
}) {
  const anchorName = '--bl-opening-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const t = usePluginI18n(PLUGIN_ID)
  const { renderedMode } = useTheme()
  const [playing, setPlaying] = useState(false)
  const completed = useRef(false)
  const plan = useRef<OpeningPlan | null>(null)
  const skip = useRef<(() => void) | null>(null)
  const elements = useRef<Partial<Record<OpeningCue['target'], Element>>>({})
  const attach = (name: OpeningCue['target']) => (element: Element | null) => {
    elements.current[name] = element ?? undefined
  }

  const mode = values['opening.mode']
  const { motion, decor } = values
  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    plan.current ??= select(sessionId, mode, motion, reduced.matches)
    if (completed.current || plan.current === 'still' || mode === 'off' || motion === 'off' || reduced.matches) {
      completed.current = true
      setPlaying(false)
      return
    }
    const selected = mode === 'short' ? 'short' : plan.current
    const animations = playOpening(openingCues(selected, motion), name => elements.current[name] ?? null)
    if (!animations.length) {
      completed.current = true
      return
    }

    let disposed = false
    function syncFocus() {
      for (const animation of animations) {
        if (animation.playState === 'finished') continue
        if (document.hidden || !document.hasFocus()) animation.pause()
        else animation.play()
      }
    }
    function dispose() {
      if (disposed) return
      disposed = true
      for (const animation of animations) animation.cancel()
      reduced.removeEventListener('change', onReduced)
      document.removeEventListener('visibilitychange', syncFocus)
      window.removeEventListener('blur', syncFocus)
      window.removeEventListener('focus', syncFocus)
      skip.current = null
    }
    function finish() {
      if (disposed) return
      completed.current = true
      dispose()
      setPlaying(false)
    }
    function onReduced() {
      if (reduced.matches) finish()
    }

    skip.current = finish
    setPlaying(true)
    reduced.addEventListener('change', onReduced)
    document.addEventListener('visibilitychange', syncFocus)
    window.addEventListener('blur', syncFocus)
    window.addEventListener('focus', syncFocus)
    syncFocus()
    void Promise.all(animations.map(animation => animation.finished)).then(finish, () => {})
    return dispose
  }, [select, sessionId, mode, motion])

  const inkMode = renderedMode === 'dark'
  const pencil = inkMode ? '#2E4A7A' : '#9DBBE8'
  const density = decor === 'off' ? 0 : decor === 'faint' ? 12 : 24
  const colors = {
    '--bl-opening-pencil': pencil,
    '--bl-opening-grid-color': `color-mix(in srgb, ${pencil} ${density}%, transparent)`,
    '--bl-opening-notation': 'color-mix(in srgb, var(--theme-foreground) 59%, var(--theme-background-seed))',
    '--bl-opening-paper': inkMode ? '#E9E5DB' : '#FBFAF7',
  } as CSSProperties

  const board = (
    <section className={draft ? 'bl-opening bl-opening-draft' : 'bl-opening'}
      style={draft ? { ...colors, positionAnchor: anchorName } as CSSProperties : colors}>
      <style>{openingCSS}</style>
      <div className="bl-opening-board">
        {decor !== 'off' && <div ref={attach('grid')} className="bl-opening-grid" aria-hidden="true">
          <div className="bl-opening-notations">
            <svg className="bl-opening-arcs" viewBox="0 0 136 136">
              <path d="M8 128A120 120 0 0 1 128 8M8 98A90 90 0 0 1 98 8M8 68A60 60 0 0 1 68 8"
                fill="none" stroke="currentColor" strokeOpacity=".68" strokeDasharray="3 6" />
            </svg>
            <div className="bl-opening-equations">
              <span>∇ · u = 0</span><span>Dₜu = −∇p</span><span>u(x, t)</span>
            </div>
          </div>
        </div>}
        <div>
          <svg className="bl-opening-trace" viewBox="0 0 500 124" aria-hidden="true">
            <path d="M0 62H500" fill="none" stroke="var(--theme-primary)" strokeOpacity=".23" strokeWidth="1" />
            <path ref={attach('trace')} d={wave} pathLength="1" fill="none" stroke="var(--theme-primary)"
              strokeWidth="1.65" vectorEffect="non-scaling-stroke" strokeDasharray="1" strokeDashoffset="0" />
          </svg>
          <div className="bl-opening-time" aria-hidden="true">{stamps.map(stamp => <span key={stamp}>{stamp}</span>)}</div>
          <div ref={attach('wordmark')} className="bl-opening-wordmark">
            <span ref={attach('underline')} className="bl-opening-underline" aria-hidden="true" />
            <div className="bl-opening-credit">{t('opening.credit')}</div>
          </div>
        </div>
        <span ref={attach('star')} className="bl-opening-star" aria-hidden="true">✦</span>
        {!draft && <figure className="bl-opening-portrait" aria-hidden="true">
          <img ref={attach('sketch')} src={heroSketch} alt="" draggable={false} style={{ opacity: 0.2 }} />
          <img ref={attach('ink')} src={hero} alt="" draggable={false} />
          <figcaption className="bl-opening-figure">{t('opening.figure')}</figcaption>
        </figure>}
        {playing && !draft && <button className="bl-opening-skip" type="button" tabIndex={-1}
          aria-label={t('opening.skip')} onClick={() => skip.current?.()} />}
      </div>
    </section>
  )
  if (!draft) return board
  return <>
    <span className="bl-opening-anchor" aria-hidden="true" style={{ anchorName } as CSSProperties} />
    {board}
  </>
}

function OpeningSlot({ sessionId, settings, select }: { sessionId: string; settings: Settings; select: Select }) {
  const values = useValue(settings.state)
  if (values['opening.mode'] === 'off') return null
  return <Opening key={sessionId} sessionId={sessionId} values={values} select={select} />
}

function DraftOpening({ settings, select, nativeIntro }: {
  settings: Settings; select: Select; nativeIntro: ReadableAtom<boolean>
}) {
  const { sessionId, storedSessionId } = useComposerSession()
  const focusedSession = useValue(host.state.focusedStoredSessionId)
  const values = useValue(settings.state)
  const showNativeIntro = useValue(nativeIntro)
  if (sessionId || storedSessionId || focusedSession || showNativeIntro || values['opening.mode'] === 'off') return null
  return <Opening draft sessionId="blueline:fresh-draft" values={values} select={select} />
}

export function registerOpening(ctx: PluginContext, { settings }: { settings: Settings }) {
  const select = createOpeningSelector()
  const nativeIntro = atom(host.settings?.get('intro-splash.v1') ?? true)
  const unsubscribe = host.settings?.subscribe('intro-splash.v1', nativeIntro.set)
  if (unsubscribe) ctx.onDispose(unsubscribe)
  const data: ChatEmptyContribution = { render: ({ sessionId }) => <OpeningSlot sessionId={sessionId} settings={settings} select={select} /> }
  ctx.register({ id: 'opening', area: CHAT_EMPTY_AREA, data })
  ctx.register({ id: 'draft-opening', area: COMPOSER_AREAS.top,
    render: () => <DraftOpening settings={settings} select={select} nativeIntro={nativeIntro} /> })
  registerBootSplash(ctx, { settings })
}
