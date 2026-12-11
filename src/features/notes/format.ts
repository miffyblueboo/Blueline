export interface DraftNote {
  label: number
  text: string
  comment: string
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

const escapeRefs = (text: string) => text.replace(/@(?=[a-z][a-z0-9_-]*:|(?:diff|staged)\b)/gi, '＠')
// Three backticks open a fenced block in the user's message bubble.
const tameFences = (text: string) => text.replace(/`{3,}/g, '``')

export function noteBlock(
  note: DraftNote,
  commentLabel: (label: number) => string,
  quoteLabel?: (label: number) => string,
) {
  const comment = tameFences(escapeRefs(note.comment.trim().replace(/[\r\n]+/g, ' ')))
  const quoted = tameFences(escapeRefs(note.text))
    .split('\n')
    .map(line => (line ? '> ' + line : '>'))
    .join('\n')
  const header = comment
    ? commentLabel(note.label) + comment
    : (quoteLabel ? quoteLabel(note.label) : commentLabel(note.label).trimEnd())
  return `${header}\n${quoted}`
}

/**
 * Whether `sent` is the text last seen in the composer. The poll can lag the last keystrokes,
 * so one may extend the other. An empty sighting proves nothing.
 */
export function sameSend(sent: string, seen: string | undefined) {
  const a = sent.trim()
  const b = seen?.trim() ?? ''
  return Boolean(a && b) && (a.startsWith(b) || b.startsWith(a))
}
