import {
  COMPOSER_AREAS, Popover, PopoverContent, PopoverTrigger, atom, host, useComposerSession, usePluginI18n, useValue,
  type PluginContext, type PluginTranslate, type RpcEvent, type WritableAtom,
} from '@hermes/plugin-sdk'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PLUGIN_ID } from '../../shared/i18n'
import type { Settings } from '../../shared/settings'
import { isCommand, noteBlock, sameSend } from './format'
import { belongsToComposer, isLive, isVisible, pickSelection, sameRange, scrollerOf, type Picked } from './selection'
import { MAX_ATTACHED, createNoteStore, readSaved, saved, type Note, type NoteStore } from './store'
import { NOTE_HIGHLIGHT, notesCSS } from './style'

export { notesMessages } from './messages'

/** How long a selection must hold still before the comment bar appears. */
export const SETTLE_MS = 180
/** How often the focused composer with notes is read, to recognise its own send. */
export const SEEN_MS = 200
/** How often a sent message's composer is checked for Hermes putting the text back after a rejection. */
export const FLIGHT_POLL_MS = 500
/** After this long without a rejection the send counts as delivered. */
export const FLIGHT_MS = 30_000
/** How far a passage badge sits above the top of its last line. */
const BADGE_RISE = 7

interface Pending extends Picked {
  id: number
  address: string
  scroller: Element | null
}

/** Notes riding on a send until Hermes starts the turn or puts the text back. */
interface Flight {
  address: string
  runtimeId: string
  body: string
  notes: Note[]
  stops: (() => void)[]
}

interface NotesRuntime {
  store: NoteStore
  pending: WritableAtom<Pending | null>
  /** Plain fields read by event handlers between renders. */
  ui: { inputFocused: boolean; comment: string }
  open(picked: Picked, address: string): void
  commit(comment: string): Promise<void>
  /** Keeps reading a composer while it has notes; returns the stop. */
  watch(address: string): () => void
  attach<Draft extends { text: string }>(draft: Draft): Promise<Draft>
  cancel(): void
  dispose(): void
}

const NOTES_KEY = 'blueline.notes.pending'

function notify(message: string, kind: 'full') {
  host.notifyError?.(new Error(message), message, { id: 'blueline-notes-' + kind })
}

async function readDraft(address: string) {
  try {
    return (await host.composer?.getDraft?.(address)) ?? ''
  } catch {
    return null
  }
}

// CSS Custom Highlights colour host text without touching host markup.
function createHighlight() {
  const registry = typeof CSS !== 'undefined' ? CSS.highlights : undefined
  if (!registry || typeof Highlight !== 'function') return { paint() {}, dispose() {} }
  const highlight = new Highlight()
  registry.set(NOTE_HIGHLIGHT, highlight)
  return {
    paint(ranges: readonly Range[]) {
      highlight.clear()
      for (const range of ranges) highlight.add(range)
    },
    dispose() {
      highlight.clear()
      if (registry.get(NOTE_HIGHLIGHT) === highlight) registry.delete(NOTE_HIGHLIGHT)
    },
  }
}

/**
 * Hermes runs composer middleware without saying which session sends, whether the send went through,
 * and not at all for a steer. So notes only ride on a send they can prove is the focused composer's own:
 * that composer was just emptied and its last sighting matches the text. Anything else (a queued or
 * background send, a steer) goes without notes, and they wait for the next message. A rejected send
 * puts its notes back; a restart reloads them from plugin storage.
 */
function createNotesRuntime(ctx: PluginContext): NotesRuntime {
  let seq = 0
  const makeId = () => Date.now().toString(36) + '-' + (seq++).toString(36)
  const store = createNoteStore(atom, readSaved(ctx.storage.get<unknown>(NOTES_KEY, []), makeId))
  const pending = atom<Pending | null>(null)
  const ui = { inputFocused: false, comment: '' }
  const highlight = createHighlight()
  const seen = new Map<string, string>()
  const flights = new Set<Flight>()
  let nextId = 1
  let committing = false
  const paint = () => {
    const draft = pending.get()?.range
    highlight.paint(draft ? [...store.ranges(), draft] : store.ranges())
  }
  // Notes in flight are saved too: a restart mid-send brings them back rather than losing them.
  const persist = () => {
    ctx.storage.set(NOTES_KEY, [...store.state.get(), ...[...flights].flatMap(flight => flight.notes)].map(saved))
  }
  const stops = [store.state.listen(paint), pending.listen(paint), store.state.listen(persist)]

  function cancel() {
    ui.inputFocused = false
    ui.comment = ''
    if (pending.get()) pending.set(null)
  }

  function land(flight: Flight, rejected: boolean) {
    if (!flights.delete(flight)) return
    flight.stops.forEach(stop => stop())
    if (rejected) store.restore(flight.notes)
    persist()
  }

  function launch(flight: Flight) {
    flights.add(flight)
    persist()
    flight.stops.push(ctx.onEvent('message.start', (event: RpcEvent) => {
      if (event.session_id === flight.runtimeId && !event.replayed) land(flight, false)
    }))
    flight.stops.push(ctx.setTimeout(() => land(flight, false), FLIGHT_MS))
    let stopPoll: (() => void) | undefined
    flight.stops.push(() => stopPoll?.())
    const poll = () => {
      stopPoll = ctx.setTimeout(() => {
        void readDraft(flight.address).then(text => {
          if (!flights.has(flight)) return
          // Hermes restores exactly the text it was given when the gateway rejects the send.
          if (text !== null && text.trim() === flight.body) land(flight, true)
          else poll()
        })
      }, FLIGHT_POLL_MS)
    }
    poll()
  }

  return {
    store, pending, ui, cancel,
    open(picked, address) {
      ui.comment = ''
      pending.set({ ...picked, id: nextId++, address, scroller: scrollerOf(picked.range.commonAncestorContainer) })
    },
    async commit(comment) {
      const current = pending.get()
      if (!current || committing) return
      const { address } = current
      if (!isLive(current.range)) {
        cancel()
        return
      }
      committing = true
      try {
        const existing = store.attached(address)
        const again = existing.some(note => note.text === current.text)
        if (!again && existing.length >= MAX_ATTACHED) {
          notify(ctx.i18n.t('notes.full', MAX_ATTACHED), 'full')
          return
        }
        store.add({ id: makeId(), address, text: current.text, comment: comment.trim(), range: current.range, scroller: current.scroller })
        cancel()
        window.getSelection?.()?.removeAllRanges?.()
        host.composer?.focus?.(address)
      } finally {
        committing = false
      }
    },
    watch(address) {
      let stopped = false
      let stopTimer: (() => void) | undefined
      const tick = () => {
        stopTimer = ctx.setTimeout(() => {
          void readDraft(address).then(text => {
            if (stopped) return
            if (text !== null) seen.set(address, text)
            tick()
          })
        }, SEEN_MS)
      }
      tick()
      return () => {
        stopped = true
        stopTimer?.()
        seen.delete(address)
      }
    },
    async attach(draft) {
      if (isCommand(draft.text)) return draft
      const address = host.state.focusedStoredSessionId.get()
      const runtimeId = host.state.focusedSessionId.get()
      if (!address || !runtimeId) return draft
      const notes = store.attached(address)
      if (!notes.length || !sameSend(draft.text, seen.get(address))) return draft
      // A send from the composer empties it first. Text still there means this send came from elsewhere.
      const now = await readDraft(address)
      if (now === null || now.trim()) return draft
      // Re-read after the wait: a note removed meanwhile must not be sent.
      const riding = store.attached(address)
      if (!riding.length) return draft
      seen.delete(address)
      store.remove(address, riding.map(note => note.id))
      launch({ address, runtimeId, body: draft.text.trim(), notes: riding, stops: [] })
      const payload = riding.map((note, index) => noteBlock(
        { label: index + 1, text: note.text, comment: note.comment },
        label => ctx.i18n.t('notes.commentLabel', label),
        label => ctx.i18n.t('notes.quoteLabel', label),
      )).join('\n\n')
      return { ...draft, text: draft.text.trimEnd() + '\n\n' + payload }
    },
    dispose() {
      // Stop saving first: tearing down must not wipe the notes a restart should bring back.
      stops.forEach(stop => stop())
      for (const flight of flights) flight.stops.forEach(stop => stop())
      flights.clear()
      cancel()
      store.reset()
      highlight.dispose()
    },
  }
}

const QuoteIcon = () => <svg className="bl-note-lead" aria-hidden="true" width="14" height="14" viewBox="0 0 7 7" shapeRendering="crispEdges" fill="currentColor">
  <path d="M0 1h3v2H0zM2 3h1v1H2zM1 4h1v1H1zM4 1h3v2H4zM6 3h1v1H6zM5 4h1v1H5z" />
</svg>
const PlusIcon = () => <svg aria-hidden="true" width="12" height="12" viewBox="0 0 7 7" shapeRendering="crispEdges" fill="currentColor">
  <path d="M3 0h1v3h3v1H4v3H3V4H0V3h3z" />
</svg>
function BarBody({ t, runtime }: { t: PluginTranslate; runtime: NotesRuntime }) {
  const [comment, setComment] = useState('')
  const commit = () => void runtime.commit(comment)
  return <div className="bl-note-bar-row">
    <QuoteIcon />
    <input className="bl-note-input" type="text" value={comment} placeholder={t('notes.placeholder')} aria-label={t('notes.placeholder')}
      onFocus={() => { runtime.ui.inputFocused = true }}
      onBlur={() => { runtime.ui.inputFocused = false }}
      onChange={event => {
        const value = event.currentTarget.value
        runtime.ui.comment = value
        setComment(value)
      }}
      onKeyDown={event => {
        // Enter while an IME is composing picks a candidate. It must not add the note.
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
          event.preventDefault()
          commit()
        }
      }} />
    <button type="button" className="bl-note-key" aria-label={t('notes.add')} title={t('notes.add')}
      onMouseDown={event => event.preventDefault()} onClick={commit}><PlusIcon /></button>
  </div>
}

/** Mounted only by the composer of the focused session, so one bar exists at a time. */
function NoteBar({ ctx, runtime, address }: { ctx: PluginContext; runtime: NotesRuntime; address: string }) {
  const t = usePluginI18n(PLUGIN_ID)
  const current = useValue(runtime.pending)
  const origin = useRef<HTMLSpanElement>(null)
  const anchor = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let cancelSettle: (() => void) | undefined
    function settle() {
      cancelSettle = undefined
      const picked = pickSelection(window.getSelection())
      const open = runtime.pending.get()
      if (!picked || !belongsToComposer(picked.range, origin.current)) runtime.cancel()
      else if (!open || !sameRange(open.range, picked.range)) runtime.open(picked, address)
    }
    function onSelectionChange() {
      // Typing a comment moves the selection into the input. Keep the note being written.
      if (runtime.ui.inputFocused) return
      cancelSettle?.()
      cancelSettle = ctx.setTimeout(settle, SETTLE_MS)
    }
    function onBlur() {
      if (!runtime.ui.comment.trim()) runtime.cancel()
    }
    document.addEventListener('selectionchange', onSelectionChange)
    window.addEventListener('blur', onBlur)
    return () => {
      cancelSettle?.()
      document.removeEventListener('selectionchange', onSelectionChange)
      window.removeEventListener('blur', onBlur)
      runtime.cancel()
    }
  }, [ctx, runtime, address])

  // Pin the invisible anchor to the selection. Close once the text scrolls out of view.
  useLayoutEffect(() => {
    if (!current) return
    function place() {
      const node = anchor.current
      const base = origin.current
      if (!node || !base || !current) return
      const rect = current.range.getBoundingClientRect()
      if (!isLive(current.range) || !isVisible(rect, current.scroller?.getBoundingClientRect() ?? null, window.innerHeight)) {
        runtime.cancel()
        return
      }
      const offset = base.getBoundingClientRect()
      node.style.left = rect.left - offset.left + 'px'
      node.style.top = rect.top - offset.top + 'px'
      node.style.width = rect.width + 'px'
      node.style.height = rect.height + 'px'
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [current, runtime])

  return <>
    <span ref={origin} className="bl-note-origin" aria-hidden="true" />
    <Popover open={Boolean(current)} onOpenChange={open => { if (!open) runtime.cancel() }}>
      <PopoverTrigger asChild><span ref={anchor} className="bl-note-anchor" aria-hidden="true" /></PopoverTrigger>
      {current && <PopoverContent className="bl-note-bar" side="top" align="center" sideOffset={10} collisionPadding={12}
        updatePositionStrategy="always" onOpenAutoFocus={event => event.preventDefault()}
        onCloseAutoFocus={event => event.preventDefault()}>
        <BarBody key={current.id} t={t} runtime={runtime} />
      </PopoverContent>}
    </Popover>
  </>
}

const CrossIcon = () => <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
  <path d="M2 2l6 6M8 2 2 8" />
</svg>

/** Numbered marks at the end of each highlighted passage. They follow scrolling and hide when clipped. */
function NoteBadges({ ctx, notes, motion }: { ctx: PluginContext; notes: readonly Note[]; motion: boolean }) {
  const origin = useRef<HTMLSpanElement>(null)
  const badges = useRef(new Map<string, HTMLSpanElement>())
  // Numbered by place among all the session's notes, so a note restored without its passage keeps the count right.
  const shown = notes.flatMap((note, index) => note.range ? [{ note, label: index + 1 }] : [])

  useEffect(() => {
    if (!shown.length) return
    let stopTimer: (() => void) | undefined
    function place() {
      const offset = origin.current?.getBoundingClientRect()
      for (const { note } of shown) {
        const badge = badges.current.get(note.id)
        if (!badge) continue
        const rects = isLive(note.range) ? note.range.getClientRects() : undefined
        const last = rects?.length ? rects[rects.length - 1] : undefined
        if (!offset || !isVisible(last, note.scroller?.getBoundingClientRect() ?? null, window.innerHeight)) {
          badge.style.visibility = 'hidden'
          continue
        }
        // A superscript past the passage's last character, above the line, clear of the text itself.
        badge.style.left = last!.right - offset.left + 1 + 'px'
        badge.style.top = last!.top - offset.top - BADGE_RISE + 'px'
        badge.style.visibility = 'visible'
      }
    }
    // Streaming and pane changes move text without a scroll event.
    function tick() {
      place()
      stopTimer = ctx.setTimeout(tick, 400)
    }
    tick()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      stopTimer?.()
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [ctx, notes])

  if (!shown.length) return null
  return <>
    <span ref={origin} className="bl-note-origin" aria-hidden="true" />
    {shown.map(({ note, label }) => <span key={note.id} aria-hidden="true" className={'bl-note-badge' + (motion ? ' bl-note-pop' : '')}
      ref={node => { if (node) badges.current.set(note.id, node); else badges.current.delete(note.id) }}>{label}</span>)}
  </>
}

function NoteChip({ t, store, address, notes, motion, waiting }: {
  t: PluginTranslate; store: NoteStore; address: string; notes: readonly Note[]; motion: boolean; waiting: boolean
}) {
  const [open, setOpen] = useState(false)
  const title = waiting ? t('notes.waitingHint') : t('notes.list')
  return <div className={'bl-note-chip' + (motion ? ' bl-note-pop' : '')}>
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="bl-note-chip-main" aria-label={title} title={title}>
          <QuoteIcon />
          <span>{t('notes.count', notes.length)}</span>
          {waiting && <span className="bl-note-wait">· {t('notes.waiting')}</span>}
        </button>
      </PopoverTrigger>
      {open && <PopoverContent className="bl-note-list" variant="menu" side="top" align="start" sideOffset={8} aria-label={t('notes.list')}>
        {notes.map((note, index) => <div key={note.id} className="bl-note-row">
          <span className="bl-note-num">{index + 1}</span>
          <div><q>{note.text}</q>{note.comment && <small>{note.comment}</small>}</div>
          <button type="button" className="bl-note-x" aria-label={t('notes.remove')} title={t('notes.remove')}
            onClick={() => store.remove(address, [note.id])}><CrossIcon /></button>
        </div>)}
      </PopoverContent>}
    </Popover>
    <button type="button" className="bl-note-x" aria-label={t('notes.clear')} title={t('notes.clear')}
      onClick={() => { setOpen(false); store.remove(address, notes.map(note => note.id)) }}><CrossIcon /></button>
  </div>
}

function Notes({ ctx, runtime, motion }: { ctx: PluginContext; runtime: NotesRuntime; motion: boolean }) {
  const t = usePluginI18n(PLUGIN_ID)
  const { sessionId, storedSessionId } = useComposerSession()
  const address = storedSessionId ?? sessionId ?? 'new'
  const focusedId = useValue(host.state.focusedSessionId)
  const focusedStored = useValue(host.state.focusedStoredSessionId)
  const focused = sessionId === focusedId && storedSessionId === focusedStored
  const busy = useValue(host.state.busyBySession)
  const all = useValue(runtime.store.state)
  const notes = all.filter(note => note.address === address)
  const watching = focused && notes.length > 0

  useEffect(() => watching ? runtime.watch(address) : undefined, [runtime, address, watching])

  return <>
    <style>{notesCSS}</style>
    {notes.length > 0 && <NoteChip t={t} store={runtime.store} address={address} notes={notes} motion={motion}
      waiting={Boolean(sessionId && busy[sessionId])} />}
    <NoteBadges ctx={ctx} notes={notes} motion={motion} />
    {focused && address !== 'new' && <NoteBar ctx={ctx} runtime={runtime} address={address} />}
  </>
}

function NotesSlot({ ctx, settings, runtime }: { ctx: PluginContext; settings: Settings; runtime: NotesRuntime }) {
  const values = useValue(settings.state)
  return values['notes.enabled'] ? <Notes ctx={ctx} runtime={runtime} motion={values.motion === 'full'} /> : null
}

export function registerNotes(ctx: PluginContext, { settings }: { settings: Settings }) {
  const runtime = createNotesRuntime(ctx)
  ctx.onDispose(runtime.dispose)
  ctx.onDispose(settings.state.listen(values => {
    if (!values['notes.enabled']) {
      runtime.cancel()
      runtime.store.reset()
    }
  }))
  ctx.register({ id: 'notes', area: COMPOSER_AREAS.top, order: 20,
    render: () => <NotesSlot ctx={ctx} settings={settings} runtime={runtime} /> })
  ctx.register({
    id: 'notes-middleware',
    area: COMPOSER_AREAS.middleware,
    data: {
      handler(draft: { text: string; attachments?: unknown[] }) {
        return settings.state.get()['notes.enabled'] ? runtime.attach(draft) : draft
      },
    },
  })
  return runtime
}
