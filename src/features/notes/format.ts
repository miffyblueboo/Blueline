export interface DraftNote {
  label: number
  text: string
  comment: string
  block: string
}

/** Normalise selected transcript text without touching indentation inside lines. */
export function cleanQuote(raw: string): string {
  const lines = raw.replace(/\r\n?/g, '\n').replace(/ /g, ' ').split('\n').map(line => line.replace(/\s+$/, ''))
  const kept: string[] = []
  for (const line of lines) {
    // Keep one blank line between paragraphs. Drop leading and repeated blanks.
    if (!line && (kept.length === 0 || kept[kept.length - 1] === '')) continue
    kept.push(line)
  }
  while (kept.length && kept[kept.length - 1] === '') kept.pop()
  return kept.join('\n')
}

const NOTE_BLOCK = /^(`{3,})quote blueline-note ([1-9]\d*)\n([^\n]*)\n([\s\S]*?)\n\1(?=\n|$)/gm

/** These blocks are the payload itself. Decoding them only rebuilds the UI for this draft. */
export function draftNotes(draft: string): DraftNote[] {
  const notes = new Map<string, DraftNote>()
  for (const [block, , label, comment, text] of draft.matchAll(NOTE_BLOCK)) {
    notes.set(block, { block, label: Number(label), text, comment: comment.replace(/^(?:Comment|评论|コメント) \d+[:：]\s*/, '') })
  }
  return [...notes.values()]
}

export function withoutNotes(draft: string, blocks: readonly string[]) {
  return draft.replace(NOTE_BLOCK, block => blocks.includes(block) ? '' : block)
}

/** A fence longer than any backtick run in the quote, so quoted code cannot close it. */
export function fenceFor(text: string) {
  let longest = 2
  for (const run of text.matchAll(/`{3,}/g)) longest = Math.max(longest, run[0].length)
  return '`'.repeat(longest + 1)
}

/**
 * Slash commands go to Hermes, not the model. Same test as Hermes
 * (`isSlashCommandText`): leading `@kind:` reference lines are skipped, and `/Users/me/a.txt`
 * is a path, not a command.
 */
export function isCommand(text: string) {
  let rest = text
  for (let next = rest.replace(/^@[a-z][a-z0-9-]*:[^\n]*\n?/i, ''); next !== rest; next = rest.replace(/^@[a-z][a-z0-9-]*:[^\n]*\n?/i, '')) rest = next
  return /^\/[^\s/]*(?:\s|$)/.test(rest.trimStart())
}

export function noteBlock(note: Omit<DraftNote, 'block'>, commentLabel: (label: number) => string) {
  const comment = note.comment.trim().replace(/[\r\n]+/g, ' ')
  // Hermes expands references even inside fences. Keep quoted references as literal text.
  const body = ((comment ? commentLabel(note.label) + comment : '') + '\n' + note.text)
    .replace(/@(?=[a-z][a-z0-9_-]*:|(?:diff|staged)\b)/gi, '＠')
  const fence = fenceFor(body)
  return `${fence}quote blueline-note ${note.label}\n${body}\n${fence}`
}
