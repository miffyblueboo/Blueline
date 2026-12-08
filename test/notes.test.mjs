import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { assertNoNestedHas } from './css-guards.mjs'
import { loadSource } from './load-source.mjs'
import { atom, host, mountSlot } from './mock-feature-runtime.mjs'

const { cleanQuote, draftNotes, fenceFor, isCommand, noteBlock, withoutNotes } = await loadSource(new URL('../src/features/notes/format.ts', import.meta.url))
const { inTranscript, isLive, isVisible, pickSelection, sameRange, scrollerOf } = await loadSource(new URL('../src/features/notes/selection.ts', import.meta.url))
const { MAX_ATTACHED, createNoteStore } = await loadSource(new URL('../src/features/notes/store.ts', import.meta.url))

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

test('an annotation carries its own quote and comment, including after draft restoration', () => {
  const text = '  code\n````js\nexample()\n````'
  const block = noteBlock({ label: 3, text, comment: '看这里' }, n => '评论 ' + n + '：')
  assert.equal(fenceFor(text), '`````')
  assert.equal(block, '`````quote blueline-note 3\n评论 3：看这里\n' + text + '\n`````')
  const draft = 'Compare [Note 3]\n\n' + block
  const reopened = createNoteStore(atom)
  reopened.sync('a', draftNotes(draft))
  reopened.sync('b', draftNotes('请解释 [Note 3]'))
  assert.deepEqual(reopened.attached('a').map(note => [note.text, note.comment]), [[text, '看这里']])
  assert.deepEqual(reopened.attached('b'), [])
  assert.equal(withoutNotes(draft, [block]).trimEnd(), 'Compare [Note 3]')
  const refs = noteBlock({ label: 4, text: '@terminal:`tab` or @diff', comment: '@file:report.txt' }, n => 'Comment ' + n + ': ')
  assert.match(refs, /＠file:report\.txt\n＠terminal:`tab` or ＠diff/)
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

test('only the owner gets the full note and a refused insert keeps the comment', async t => {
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
  let draft = 'My follow-up'
  let accepts = true
  const notices = []
  host.composer = {
    getDraft: async () => draft,
    insertText: async (target, text, options) => {
      assert.equal(target, address)
      assert.equal(options.mode, 'block')
      if (accepts) draft += '\n\n' + text
      return accepts
    },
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
    storage: { get: (key, fallback) => storage.get(key) ?? fallback, set: (key, value) => storage.set(key, value) },
    i18n: { t: (key, label) => key === 'notes.commentLabel' ? '评论 ' + label + '：' : key },
  }
  const runtime = notes.registerNotes(ctx, { settings })
  assert.deepEqual([...slots.keys()], ['notes'], 'no middleware can expand a typed marker at send time')
  const view = mountSlot(slots.get('notes').render)
  const origin = view.elements.find(node => node.props.className === 'bl-note-origin').props.ref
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
  assert.equal(draft, 'My follow-up\n\n```quote blueline-note 1\n评论 1：看这里\nselected words\n```')
  assert.equal(runtime.store.attached(address)[0].comment, '看这里')
  assert.equal(storage.get('blueline.notes.next'), 2)

  selection = selectionOver(replyText, 'refused', rangeOver(replyText, 1))
  settle()
  accepts = false
  await runtime.commit('keep this')
  assert.equal(runtime.pending.get().text, 'refused')
  assert.equal(runtime.store.attached(address).length, 1)
  assert.equal(notices.at(-1), 'notes.insertFailed')
  draft = Array.from({ length: MAX_ATTACHED }, (_, i) => noteBlock({ label: i + 1, text: 'filled', comment: '' }, String)).join('\n\n')
  await runtime.commit('keep this')
  assert.equal(runtime.pending.get().text, 'refused')
  assert.equal(notices.at(-1), 'notes.full')

  view.unmount()
  disposers.forEach(dispose => dispose())
  assert.equal(listeners.size, 0)
  assert.equal(timers.size, 0)
  assert.equal(settings.state.count(), 0)
})

test('note styles use shared radii, no host data selectors and no nested :has()', async () => {
  const source = await readFile(new URL('../src/features/notes/style.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /\[data-/)
  const { notesCSS } = await loadSource(new URL('../src/features/notes/style.ts', import.meta.url))
  assertNoNestedHas('notes', notesCSS)
  assert.match(notesCSS, /::highlight\(blueline-note\)/)
})
