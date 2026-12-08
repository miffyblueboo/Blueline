import {
  COMPOSER_AREAS, Popover, PopoverContent, PopoverTrigger, atom, host, useComposerSession, usePluginI18n, useValue,
  type PluginContext, type PluginTranslate, type WritableAtom,
} from '@hermes/plugin-sdk'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PLUGIN_ID } from '../../shared/i18n'
import type { Settings } from '../../shared/settings'
import { draftNotes, isCommand, noteBlock, withoutNotes } from './format'
import { belongsToComposer, isLive, isVisible, pickSelection, sameRange, scrollerOf, type Picked } from './selection'
import { MAX_ATTACHED, createNoteStore, type Note, type NoteStore } from './store'
import { NOTE_HIGHLIGHT, notesCSS } from './style'

export { notesMessages } from './messages'

/** How long a selection must hold still before the comment bar appears. */
export const SETTLE_MS = 180

interface Pending extends Picked {
  id: number
  address: string
  scroller: Element | null
}

interface NotesRuntime {
  store: NoteStore
  pending: WritableAtom<Pending | null>
  /** Plain fields read by event handlers between renders. */
  ui: { inputFocused: boolean; comment: string }
  open(picked: Picked, address: string): void
  commit(comment: string): Promise<void>
  cancel(): void
  dispose(): void
}

const COUNTER_KEY = 'blueline.notes.next'
const SYNC_MS = 600

function notify(message: string, kind: 'full' | 'insert' | 'command' | 'remove') {
  host.notifyError?.(new Error(message), message, { id: 'blueline-notes-' + kind })
}

/** New notes need the composer insert that hosts after a428f53 provide. */
function canInsert() {
  return typeof host.composer?.insertText === 'function'
}

/** Only remove the selected blocks from this draft. Keep the chip if the write fails. */
async function dropNotes(t: PluginTranslate, store: NoteStore, address: string, blocks: readonly string[]) {
  const composer = host.composer
  try {
    const draft = await composer.getDraft(address)
    if (draft !== null) {
      const next = withoutNotes(draft, blocks)
      if (next === draft || await composer.setDraft?.(address, next)) {
        store.sync(address, draftNotes(next))
        return
      }
    }
  } catch {
    // Nothing was confirmed by the composer.
  }
  notify(t('notes.removeFailed'), 'remove')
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

function createNotesRuntime(ctx: PluginContext): NotesRuntime {
  const store = createNoteStore(atom)
  const pending = atom<Pending | null>(null)
  const ui = { inputFocused: false, comment: '' }
  const highlight = createHighlight()
  let nextId = 1
  let committing = false
  const paint = () => {
    const draft = pending.get()?.range
    highlight.paint(draft ? [...store.ranges(), draft] : store.ranges())
  }
  const stops = [store.state.listen(paint), pending.listen(paint)]

  function cancel() {
    ui.inputFocused = false
    ui.comment = ''
    if (pending.get()) pending.set(null)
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
      committing = true
      try {
        const draft = await host.composer.getDraft(address)
        if (pending.get() !== current || !isLive(current.range)) return
        if (draft === null) throw new Error('Composer draft unavailable')
        if (isCommand(draft)) {
          notify(ctx.i18n.t('notes.command'), 'command')
          return
        }
        const existing = draftNotes(draft)
        if (existing.length >= MAX_ATTACHED) {
          notify(ctx.i18n.t('notes.full', MAX_ATTACHED), 'full')
          return
        }
        const saved = ctx.storage.get<unknown>(COUNTER_KEY, 1)
        const next = typeof saved === 'number' && Number.isSafeInteger(saved) && saved > 0 ? saved : 1
        const label = Math.max(next, ...existing.map(note => note.label + 1))
        ctx.storage.set(COUNTER_KEY, label + 1)
        const note = { label, text: current.text, comment: comment.trim() }
        const block = noteBlock(note, number => ctx.i18n.t('notes.commentLabel', number))
        // Put the payload in the actual draft, so all of Hermes's submission paths carry it.
        const inserted = await host.composer.insertText?.(address, block, { mode: 'block' })
        if (!inserted) throw new Error('Composer refused note')
        if (pending.get() === current) {
          store.add({ ...note, block, address, range: current.range, scroller: current.scroller })
          cancel()
        }
      } catch {
        notify(ctx.i18n.t('notes.insertFailed'), 'insert')
      } finally {
        committing = false
      }
    },
    dispose() {
      cancel()
      store.reset()
      stops.forEach(stop => stop())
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
const CrossIcon = () => <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
  <path d="M2 2l6 6M8 2 2 8" />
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

/** Numbered marks at the end of each highlighted passage. They follow scrolling and hide when clipped. */
function NoteBadges({ ctx, notes, motion }: { ctx: PluginContext; notes: readonly Note[]; motion: boolean }) {
  const origin = useRef<HTMLSpanElement>(null)
  const badges = useRef(new Map<string, HTMLSpanElement>())

  useEffect(() => {
    if (!notes.length) return
    let stopTimer: (() => void) | undefined
    function place() {
      const offset = origin.current?.getBoundingClientRect()
      for (const note of notes) {
        const badge = badges.current.get(note.block)
        if (!badge) continue
        const rects = isLive(note.range) ? note.range.getClientRects() : undefined
        const last = rects?.length ? rects[rects.length - 1] : undefined
        if (!offset || !isVisible(last, note.scroller?.getBoundingClientRect() ?? null, window.innerHeight)) {
          badge.style.visibility = 'hidden'
          continue
        }
        badge.style.left = last!.right - offset.left - 4 + 'px'
        badge.style.top = last!.top - offset.top - 14 + 'px'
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

  if (!notes.length) return null
  return <>
    <span ref={origin} className="bl-note-origin" aria-hidden="true" />
    {notes.map(note => <span key={note.block} aria-hidden="true" className={'bl-note-badge' + (motion ? ' bl-note-pop' : '')}
      ref={node => { if (node) badges.current.set(note.block, node); else badges.current.delete(note.block) }}>{note.label}</span>)}
  </>
}

function NoteChip({ t, store, address, notes, motion }: {
  t: PluginTranslate; store: NoteStore; address: string; notes: readonly Note[]; motion: boolean
}) {
  const [open, setOpen] = useState(false)
  return <div className={'bl-note-chip' + (motion ? ' bl-note-pop' : '')}>
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="bl-note-chip-main" aria-label={t('notes.list')} title={t('notes.list')}>
          <span className="bl-note-num">{notes.length}</span>
          <span>{t('notes.count', notes.length)}</span>
        </button>
      </PopoverTrigger>
      {open && <PopoverContent className="bl-note-list" variant="menu" side="top" align="start" sideOffset={8} aria-label={t('notes.list')}>
        {notes.map(note => <div key={note.block} className="bl-note-row">
          <span className="bl-note-num">{note.label}</span>
          <div><q>{note.text}</q>{note.comment && <small>{note.comment}</small>}</div>
          <button type="button" className="bl-note-x" aria-label={t('notes.remove')} title={t('notes.remove')}
            onClick={() => void dropNotes(t, store, address, [note.block])}><CrossIcon /></button>
        </div>)}
      </PopoverContent>}
    </Popover>
    <button type="button" className="bl-note-x" aria-label={t('notes.clear')} title={t('notes.clear')}
      onClick={() => { setOpen(false); void dropNotes(t, store, address, notes.map(note => note.block)) }}><CrossIcon /></button>
  </div>
}

function Notes({ ctx, runtime, motion }: { ctx: PluginContext; runtime: NotesRuntime; motion: boolean }) {
  const t = usePluginI18n(PLUGIN_ID)
  const { sessionId, storedSessionId } = useComposerSession()
  const address = storedSessionId ?? sessionId ?? 'new'
  const focusedId = useValue(host.state.focusedSessionId)
  const focusedStored = useValue(host.state.focusedStoredSessionId)
  const focused = sessionId === focusedId && storedSessionId === focusedStored
  const all = useValue(runtime.store.state)
  const notes = all.filter(note => note.address === address)
  const watching = focused || notes.length > 0

  // Rebuild this composer's chip from its own draft, including restored drafts.
  useEffect(() => {
    const getDraft = host.composer?.getDraft
    if (!watching || !getDraft) return
    let stopped = false
    let cancel: (() => void) | undefined
    async function sample() {
      try {
        const draft = await getDraft(address)
        if (!stopped && draft !== null) runtime.store.sync(address, draftNotes(draft))
      } catch {
        // No surface answered this time. Try again on the next tick.
      }
      if (!stopped) cancel = ctx.setTimeout(() => void sample(), SYNC_MS)
    }
    void sample()
    return () => {
      stopped = true
      cancel?.()
    }
  }, [ctx, runtime, address, watching])

  return <>
    <style>{notesCSS}</style>
    {notes.length > 0 && <NoteChip t={t} store={runtime.store} address={address} notes={notes} motion={motion} />}
    <NoteBadges ctx={ctx} notes={notes} motion={motion} />
    {focused && address !== 'new' && canInsert() && <NoteBar ctx={ctx} runtime={runtime} address={address} />}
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
  return runtime
}
