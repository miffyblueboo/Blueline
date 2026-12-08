import { cleanQuote } from './format'

/** Rendered Markdown of assistant replies. A class, not a host data attribute. */
export const TRANSCRIPT_CLASS = 'aui-md'
export const BAR_CLASS = 'bl-note-bar'

export interface Picked {
  text: string
  range: Range
}

function elementOf(node: Node | null | undefined): Element | null {
  if (!node) return null
  return node.nodeType === 1 ? node as Element : node.parentElement
}

/** The reply body a node belongs to, or null outside replies, in editable text, or in the bar. */
export function replyOf(node: Node | null | undefined): Element | null {
  const element = elementOf(node)
  if (!element || (element as HTMLElement).isContentEditable || element.closest('.' + BAR_CLASS)) return null
  return element.closest('.' + TRANSCRIPT_CLASS)
}

export function inTranscript(node: Node | null | undefined) {
  return replyOf(node) !== null
}

/** The composer portal keeps its owner ID even when moved out of the chat pane. */
export function belongsToComposer(range: Range, origin: Element | null) {
  function owner(element: Element | null, key: 'composerSurfaceId' | 'composerOwner') {
    for (let node = element; node; node = node.parentElement) {
      const id = (node as HTMLElement).dataset?.[key]
      if (id) return id
    }
  }
  const surface = owner(elementOf(range.commonAncestorContainer), 'composerSurfaceId')
  return Boolean(surface && surface === owner(origin, 'composerOwner'))
}

/**
 * A copy of the current selection when both ends sit in the same reply body and it has visible text.
 * A drag across two replies also covers the user's message between them, so it opens nothing.
 */
export function pickSelection(selection: Selection | null | undefined): Picked | null {
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null
  const reply = replyOf(selection.anchorNode)
  if (!reply || replyOf(selection.focusNode) !== reply) return null
  const text = cleanQuote(selection.toString())
  if (!text.trim()) return null
  return { text, range: selection.getRangeAt(0).cloneRange() }
}

export function sameRange(a: Range, b: Range) {
  return a.startContainer === b.startContainer && a.startOffset === b.startOffset &&
    a.endContainer === b.endContainer && a.endOffset === b.endOffset
}

type ReadStyle = (element: Element) => Pick<CSSStyleDeclaration, 'overflowY'>

/** The nearest ancestor that scrolls vertically, so a note can tell when it leaves view. */
export function scrollerOf(node: Node | null | undefined, readStyle: ReadStyle = element => getComputedStyle(element)) {
  let element = elementOf(node)
  while (element) {
    const { overflowY } = readStyle(element)
    if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') return element
    element = element.parentElement
  }
  return null
}

type Box = Pick<DOMRect, 'top' | 'bottom' | 'width' | 'height'>

export function isVisible(rect: Box | undefined, bounds: Box | null, viewportHeight: number) {
  if (!rect || (rect.width === 0 && rect.height === 0)) return false
  const top = bounds ? Math.max(0, bounds.top) : 0
  const bottom = bounds ? Math.min(viewportHeight, bounds.bottom) : viewportHeight
  return rect.bottom > top && rect.top < bottom
}

/** A range whose message Hermes has re-rendered or removed no longer points at text. */
export function isLive(range: Range | null): range is Range {
  return Boolean(range && !range.collapsed && range.startContainer.isConnected && range.endContainer.isConnected)
}
