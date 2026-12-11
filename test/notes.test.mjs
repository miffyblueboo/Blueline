import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { assertNoNestedHas } from './css-guards.mjs'
import { loadSource } from './load-source.mjs'
import { atom, host, mountSlot } from './mock-feature-runtime.mjs'

const { cleanQuote, isCommand, noteBlock, sameSend } = await loadSource(new URL('../src/features/notes/format.ts', import.meta.url))
const { inTranscript, isLive, isVisible, pickSelection, sameRange, scrollerOf } = await loadSource(new URL('../src/features/notes/selection.ts', import.meta.url))
const { MAX_ATTACHED, createNoteStore, readSaved } = await loadSource(new URL('../src/features/notes/store.ts', import.meta.url))

const stubs = new URL('./mock-feature-runtime.mjs', import.meta.url)
const { outputFiles: [bundle] } = await build({
  entryPoints: [fileURLToPath(new URL('../src/features/notes/index.tsx', import.meta.url))],
  bundle: true,
  write: false,
  format: 'esm',
  jsx: 'automatic',
  plugins: [{
    name: 'mock-feature-runtime',
    setup(build) {
      build.onResolve({ filter: /^(react(\/jsx-runtime)?|@hermes\/plugin-sdk)$/ }, () => ({ path: stubs.href, external: true }))
    },
  }],
})
const notes = await import('data:text/javascript;base64,' + Buffer.from(bundle.text).toString('base64'))

// Minimal DOM doubles: elements know their classes and parent, text nodes their parent.
function element(className, { parent = null, editable = false, overflowY = 'visible', dataset = {} } = {}) {
  return {
    nodeType: 1, className, parentElement: parent, isContentEditable: editable, overflowY, dataset,
    closest(selector) {
      for (let node = this; node; node = node.parentElement) if (node.className.split(' ').includes(selector.slice(1))) return node
      return null
    },
  }
}
const textIn = parent => ({ nodeType: 3, parentElement: parent, isConnected: true })
function rangeOver(node, start = 0, end = 5) {
  const range = { startContainer: node, endContainer: node, startOffset: start, endOffset: end, collapsed: false, commonAncestorContainer: node }
  range.cloneRange = () => ({ ...range })
  return range
}
function selectionOver(node, text, range = rangeOver(node)) {
  return { isCollapsed: false, rangeCount: 1, anchorNode: node, focusNode: node, toString: () => text, getRangeAt: () => range }
}

const scroller = element('thread', { overflowY: 'auto', dataset: { composerSurfaceId: 'surface-a' } })
const reply = element('aui-md prose', { parent: scroller })
const paragraph = element('p', { parent: reply })
const replyText = textIn(paragraph)

test('selected text keeps its indentation and one blank line between paragraphs', () => {
  assert.equal(cleanQuote('\n\n  first line  \r\n\r\n\r\n second line\t\n\n'), '  first line\n\n second line')
  assert.equal(cleanQuote('def f():\n    return 1\n'), 'def f():\n    return 1')
  assert.equal(cleanQuote(' \n \n'), '')
})

test('an annotation formats its quote and comment cleanly without code fences and can be removed from the store', () => {
  const text = '  code\n\nsecond line'
  const block = noteBlock({ label: 3, text, comment: '看这里' }, n => '评论 ' + n + '：', n => '引用 ' + n + '：')
  assert.equal(block, '评论 3：看这里\n>   code\n>\n> second line')
  assert.doesNotMatch(noteBlock({ label: 1, text: '```js\nx\n```', comment: '````' }, String), /```/)
  const noComment = noteBlock({ label: 2, text: 'quoted', comment: '' }, n => '评论 ' + n + '：', n => '引用 ' + n + '：')
  assert.equal(noComment, '引用 2：\n> quoted')
  const store = createNoteStore(atom)
  const note = (id, address, text, comment = '') => ({ id, address, text, comment, range: null, scroller: null })
  store.add(note('1', 'a', text, '看这里'))
  assert.deepEqual(store.attached('a').map(item => [item.text, item.comment]), [[text, '看这里']])
  assert.deepEqual(store.attached('b'), [])
  // The same passage again updates its note in place.
  store.add(note('2', 'a', 'other'))
  store.add(note('3', 'a', text, 'changed'))
  assert.deepEqual(store.attached('a').map(item => [item.id, item.comment]), [['1', 'changed'], ['2', '']])
  // A failed send puts its notes back ahead of newer ones.
  store.remove('a', ['1'])
  store.restore([note('1', 'a', text, 'changed')])
  assert.deepEqual(store.attached('a').map(item => item.id), ['1', '2'])
  store.remove('a', ['1', '2'])
  assert.deepEqual(store.attached('a'), [])
  const refs = noteBlock({ label: 4, text: '@terminal:`tab` or @diff', comment: '@file:report.txt' }, n => 'Comment ' + n + ': ')
  assert.match(refs, /＠file:report\.txt\n> ＠terminal:`tab` or ＠diff/)
})

test('saved notes survive a restart only when well formed', () => {
  const good = { id: 'k', address: 'a', text: 'x', comment: '' }
  const makeId = () => 'new'
  assert.deepEqual(readSaved([good, { ...good, text: '' }, { ...good, address: '' }, null, 'junk'], makeId),
    [{ ...good, range: null, scroller: null }])
  // Notes saved by the previous version had labels and no ids.
  assert.deepEqual(readSaved([{ address: 'a', label: 6, text: 'x', comment: '', block: '引用 6：\n> x' }], makeId),
    [{ id: 'new', address: 'a', text: 'x', comment: '', range: null, scroller: null }])
  assert.deepEqual(readSaved('junk', makeId), [])
})

test('a send matches the composer it was last seen in', () => {
  assert.equal(sameSend('my question', 'my question'), true)
  // The poll lags the last keystrokes either way.
  assert.equal(sameSend('my question?', 'my question'), true)
  assert.equal(sameSend('my question', 'my question?'), true)
  assert.equal(sameSend('other session text', 'my question'), false)
  // An empty sighting proves nothing.
  assert.equal(sameSend('anything', ''), false)
  assert.equal(sameSend('anything', undefined), false)
  assert.equal(sameSend('  ', '  '), false)
})

test('slash commands stay distinct from absolute paths', () => {
  assert.equal(isCommand('/reasoning high'), true)
  assert.equal(isCommand('  /model'), true)
  assert.equal(isCommand('what about /tmp?'), false)
  // Same rule as Hermes: a path is not a command, and reference lines before it are skipped.
  assert.equal(isCommand('/Users/blue/notes.md [注释 1] 这里为什么报错？'), false)
  assert.equal(isCommand('/tmp/a.log'), false)
  assert.equal(isCommand('@file:src/a.ts\n/model'), true)
  assert.equal(isCommand('@file:src/a.ts\n/Users/x'), false)
  assert.equal(isCommand('/'), true)
})

test('only selections inside a reply open the bar', () => {
  assert.equal(inTranscript(replyText), true)
  assert.equal(inTranscript(textIn(element('composer', { editable: true }))), false)
  // isContentEditable is inherited in the real DOM.
  assert.equal(inTranscript(textIn(element('p', { editable: true, parent: element('aui-md', { editable: true }) }))), false)
  assert.equal(inTranscript(textIn(element('bl-note-bar', { parent: reply }))), false)
  assert.equal(inTranscript(textIn(element('sidebar'))), false)

  const picked = pickSelection(selectionOver(replyText, '  hello world \n\n\n next '))
  assert.equal(picked.text, '  hello world\n\n next')
  assert.equal(pickSelection(selectionOver(replyText, ' \n\t ')), null)
  assert.equal(pickSelection({ ...selectionOver(replyText, 'x'), isCollapsed: true }), null)
  assert.equal(pickSelection({ ...selectionOver(replyText, 'x'), focusNode: textIn(element('sidebar')) }), null)
  assert.equal(pickSelection(null), null)

  // Two replies with the user's message between them: the drag covers that message too.
  const nextReply = element('aui-md prose', { parent: scroller })
  const across = { ...selectionOver(replyText, 'end of one\n\nmy question\n\nstart of two'), focusNode: textIn(element('p', { parent: nextReply })) }
  assert.equal(pickSelection(across), null)
  const sameReply = { ...selectionOver(replyText, 'one\n\ntwo'), focusNode: textIn(element('li', { parent: reply })) }
  assert.equal(pickSelection(sameReply).text, 'one\n\ntwo')
})

test('notes find their scroller and hide once clipped or detached', () => {
  assert.equal(scrollerOf(replyText, node => node), scroller)
  assert.equal(scrollerOf(textIn(element('loose')), node => node), null)
  const bounds = { top: 100, bottom: 500, width: 600, height: 400 }
  assert.equal(isVisible({ top: 120, bottom: 140, width: 50, height: 20 }, bounds, 800), true)
  assert.equal(isVisible({ top: 60, bottom: 90, width: 50, height: 20 }, bounds, 800), false)
  assert.equal(isVisible({ top: 520, bottom: 540, width: 50, height: 20 }, bounds, 800), false)
  assert.equal(isVisible({ top: 0, bottom: 0, width: 0, height: 0 }, null, 800), false)
  assert.equal(isVisible(undefined, null, 800), false)
  const range = rangeOver(replyText)
  assert.equal(isLive(range), true)
  assert.equal(isLive({ ...range, collapsed: true }), false)
  assert.equal(isLive({ ...range, startContainer: { isConnected: false } }), false)
  assert.equal(isLive(null), false)
  assert.equal(sameRange(range, range.cloneRange()), true)
  assert.equal(sameRange(range, rangeOver(replyText, 1)), false)
})

test('notes stay out of the composer and ride only on the focused composer own send', async t => {
  const listeners = new Map()
  const track = target => Object.assign(target, {
    addEventListener(type, fn) { listeners.set(type, fn) },
    removeEventListener(type, fn) { if (listeners.get(type) === fn) listeners.delete(type) },
  })
  let selection = selectionOver(replyText, 'selected words')
  globalThis.window = track({ getSelection: () => selection })
  globalThis.document = track({})
  globalThis.getComputedStyle = node => node
  const address = host.state.focusedStoredSessionId.get()
  const runtimeId = host.state.focusedSessionId.get()
  const notices = []
  const drafts = new Map()
  let focused = null
  host.composer = {
    getDraft: async id => drafts.get(id) ?? null,
    setDraft: async () => { throw new Error('notes must not write the composer') },
    insertText: async () => { throw new Error('notes must not write the composer') },
    focus: target => { focused = target },
    submit: () => true,
  }
  host.notifyError = (_error, message) => notices.push(message)
  t.after(() => {
    delete globalThis.window
    delete globalThis.document
    delete globalThis.getComputedStyle
    delete host.composer
    delete host.notifyError
  })
  const slots = new Map()
  const timers = new Map()
  const events = new Map()
  const disposers = []
  const storage = new Map()
  const settings = { state: atom({ 'notes.enabled': true, motion: 'full' }) }
  const ctx = {
    register(slot) { slots.set(slot.id, slot) },
    onDispose: dispose => disposers.push(dispose),
    setTimeout(callback, ms) {
      timers.set(callback, ms)
      return () => timers.delete(callback)
    },
    onEvent(type, listener) {
      events.set(listener, type)
      return () => events.delete(listener)
    },
    storage: { get: (key, fallback) => storage.get(key) ?? fallback, set: (key, value) => storage.set(key, value) },
    i18n: { t: (key, label) => key === 'notes.commentLabel' ? '评论 ' + label + '：' : key === 'notes.quoteLabel' ? '引用 ' + label + '：' : key },
  }
  const flush = () => new Promise(resolve => setImmediate(resolve))
  async function fire(ms) {
    const due = [...timers].filter(([, delay]) => delay === ms)
    for (const [callback] of due) {
      timers.delete(callback)
      callback()
    }
    await flush()
    return due.length
  }
  const emit = (type, event) => [...events].filter(([, kind]) => kind === type).forEach(([listener]) => listener(event))

  const runtime = notes.registerNotes(ctx, { settings })
  assert.deepEqual([...slots.keys()], ['notes', 'notes-middleware'])
  const middleware = slots.get('notes-middleware').data.handler
  let view = mountSlot(slots.get('notes').render)
  const origin = view.elements.find(node => node.props.className === 'bl-note-origin').props.ref
  const bindOrigins = mounted => mounted.elements
    .filter(node => node.props.className === 'bl-note-origin')
    .forEach(node => { node.props.ref.current = origin.current })
  function settle() {
    listeners.get('selectionchange')()
    listeners.get('selectionchange')()
    const callbacks = [...timers].filter(([, ms]) => ms === notes.SETTLE_MS)
    assert.equal(callbacks.length, 1)
    const [callback] = callbacks[0]
    timers.delete(callback)
    callback()
  }

  origin.current = element('origin', { dataset: { composerOwner: 'surface-b' } })
  settle()
  assert.equal(runtime.pending.get(), null)
  origin.current.dataset.composerOwner = 'surface-a'
  settle()
  assert.equal(runtime.pending.get().address, address)
  await runtime.commit('  看这里 ')
  assert.equal(runtime.pending.get(), null)
  assert.equal(focused, address)
  assert.equal(runtime.store.attached(address)[0].comment, '看这里')
  assert.equal(storage.has('blueline.notes.next'), false, 'numbers restart with every message')
  assert.deepEqual(storage.get('blueline.notes.pending').map(note => [note.text, note.comment]), [['selected words', '看这里']])

  // The chip and the composer watcher appear once the session has notes.
  view.unmount()
  view = mountSlot(slots.get('notes').render)
  bindOrigins(view)
  assert.ok(view.classes.some(name => name.startsWith('bl-note-chip')))
  drafts.set(address, 'My follow-up')
  assert.equal(await fire(notes.SEEN_MS), 1)

  // The chip shows the count once, not a second number next to the passage badges.
  assert.equal(view.elements.some(node => node.props.className === 'bl-note-num'), false)

  // Slash commands pass through and keep the notes.
  assert.deepEqual(await middleware({ text: '/model' }), { text: '/model' })
  // A send whose text the composer never showed (a background or queued send) goes without notes.
  assert.deepEqual(await middleware({ text: 'queued elsewhere' }), { text: 'queued elsewhere' })
  // The composer still holds its text: this send did not come from it.
  assert.deepEqual(await middleware({ text: 'My follow-up' }), { text: 'My follow-up' })
  assert.equal(runtime.store.attached(address).length, 1)

  // The composer's own send: Hermes empties it, then runs the middleware.
  drafts.set(address, '')
  const sent = await middleware({ text: 'My follow-up', attachments: [] })
  assert.deepEqual(sent, { text: 'My follow-up\n\n评论 1：看这里\n> selected words', attachments: [] })
  assert.equal(runtime.store.attached(address).length, 0)
  assert.equal(storage.get('blueline.notes.pending').length, 1, 'in-flight notes stay saved until the send lands')

  // Rejected: Hermes puts the text back in the composer, and the notes come back with it.
  drafts.set(address, 'My follow-up')
  await fire(notes.FLIGHT_POLL_MS)
  assert.equal(runtime.store.attached(address).length, 1)
  assert.equal(events.size, 0)

  // Accepted: the turn starts in that session, and the notes are gone for good.
  // A second note is numbered within this message: 1, 2, never a running total.
  selection = selectionOver(replyText, 'second passage', rangeOver(replyText, 2))
  settle()
  await runtime.commit('')
  await fire(notes.SEEN_MS)
  drafts.set(address, '')
  assert.equal((await middleware({ text: 'My follow-up' })).text,
    'My follow-up\n\n评论 1：看这里\n> selected words\n\n引用 2：\n> second passage')
  assert.equal(runtime.store.attached(address).length, 0)
  emit('message.start', { session_id: 'another-runtime' })
  assert.equal(events.size, 1)
  emit('message.start', { session_id: runtimeId, replayed: true })
  assert.equal(events.size, 1)
  emit('message.start', { session_id: runtimeId })
  assert.equal(events.size, 0)
  assert.deepEqual(storage.get('blueline.notes.pending'), [])
  await fire(notes.FLIGHT_POLL_MS)
  assert.equal(runtime.store.attached(address).length, 0)
  view.unmount()

  // Reaching MAX_ATTACHED notifies notes.full and keeps pending open.
  view = mountSlot(slots.get('notes').render)
  bindOrigins(view)
  for (let i = 0; i < MAX_ATTACHED; i++) {
    runtime.store.add({ id: 'f' + i, address, text: 'filled ' + i, comment: '', range: null, scroller: null })
  }
  selection = selectionOver(replyText, 'overflow', rangeOver(replyText, 1))
  settle()
  await runtime.commit('keep this')
  assert.equal(runtime.pending.get().text, 'overflow')
  assert.equal(notices.at(-1), 'notes.full')

  // Tearing down keeps the saved notes for the next start.
  view.unmount()
  disposers.forEach(dispose => dispose())
  assert.equal(storage.get('blueline.notes.pending').length, MAX_ATTACHED)
  assert.equal(listeners.size, 0)
  assert.equal(timers.size, 0)
  assert.equal(events.size, 0)
  assert.equal(settings.state.count(), 0)

  const restarted = notes.registerNotes({ ...ctx, register() {}, onDispose() {} }, { settings: { state: atom({ 'notes.enabled': true }) } })
  assert.equal(restarted.store.attached(address).length, MAX_ATTACHED)
  restarted.dispose()
})

test('note styles use shared radii, no host data selectors and no nested :has()', async () => {
  const source = await readFile(new URL('../src/features/notes/style.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /\[data-/)
  const { notesCSS } = await loadSource(new URL('../src/features/notes/style.ts', import.meta.url))
  assertNoNestedHas('notes', notesCSS)
  assert.match(notesCSS, /::highlight\(blueline-note\)/)
})
