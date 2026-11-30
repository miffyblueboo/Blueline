import type { Usage } from './metrics'

export interface Breakdown extends Usage {
  model?: string
  estimated_total?: number
}

const valid = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0

export function contextReading(live: Usage | null, breakdown?: Breakdown, textEstimate?: number, fallbackLimit?: number) {
  const limit = [live?.context_max, breakdown?.context_max, fallbackLimit].find(n => valid(n) && n > 0)
  // An agentless breakdown sends zero header fields even when its categories contain an estimate.
  const source = [live, breakdown].find(s => s && valid(s.context_used) &&
    (s.context_used > 0 || (valid(s.context_max) && s.context_max > 0 && !breakdown?.estimated_total)))
  const estimate = breakdown?.estimated_total
  const used = source?.context_used ?? (valid(estimate) && estimate > 0 ? estimate : textEstimate)
  const textOnly = used !== undefined && !source && !(valid(estimate) && estimate > 0)
  const estimated = source ? !!source.context_estimated : used !== undefined
  const percent = used !== undefined && limit && !textOnly ? Math.min(100, 100 * used / limit)
    : valid(live?.context_percent) && (limit || live?.context_max === undefined) ? Math.min(100, live.context_percent) : null
  return { used, limit, estimated, textOnly, percent }
}

// A last resort for older sessions that have no saved system prompt or tool breakdown.
// Count only displayed text. Never count encoded images or use lifetime token totals as occupancy.
export function estimateChatText(messages: { text?: string; content?: unknown; role?: string }[]) {
  let dense = 0
  let bytes = 0
  const encoder = new TextEncoder()
  function count(text: string) {
    const rest = text.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu, () => { dense++; return '' })
    bytes += encoder.encode(rest).length
  }
  for (const row of messages) {
    if (!row || !['user', 'assistant', 'tool', 'system'].includes(row.role ?? '')) continue
    if (typeof row.content === 'string') count(row.content)
    else if (Array.isArray(row.content)) {
      for (const part of row.content) if (part?.type === 'text' && typeof part.text === 'string') count(part.text)
    } else if (typeof row.text === 'string') count(row.text)
  }
  return dense + Math.ceil(bytes / 4) || undefined
}
