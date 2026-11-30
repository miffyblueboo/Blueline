export const levels = ['none', 'minimal', 'low', 'medium', 'high', 'xhigh'] as const
export type Level = (typeof levels)[number]
export type ReportedLevel = Level | 'max' | 'ultra'

export function selectionIndex(value: ReportedLevel | null) {
  return value === 'max' || value === 'ultra' ? levels.length - 1 : value === null ? 0 : levels.indexOf(value)
}

export function levelAt(fraction: number) {
  return levels[Math.round(Math.max(0, Math.min(1, fraction)) * (levels.length - 1))]
}

export function stepLevel(value: ReportedLevel, direction: -1 | 1): ReportedLevel {
  if (value === 'max' || value === 'ultra') return direction < 0 ? 'xhigh' : value
  return levels[Math.max(0, Math.min(levels.length - 1, selectionIndex(value) + direction))]
}

function asLevel(value: unknown): ReportedLevel | null {
  if (typeof value !== 'string') return null
  const normalized = value.trim().toLowerCase()
  return normalized === 'max' || normalized === 'ultra' || levels.some(level => normalized === level)
    ? normalized as ReportedLevel : null
}

export interface EffortState {
  value: ReportedLevel | null
  wire: string
  saving: boolean
  deferred: boolean
}

export const emptyEffort: EffortState = { value: null, wire: '', saving: false, deferred: false }

export type Request = <Result>(method: string, params: Record<string, unknown>) => Promise<Result>

interface EffortOptions {
  sessionId: string
  profile: string
  request: Request
  publish: (state: EffortState) => void
  reportError: (error: unknown) => void
}

export function createEffortSession({ sessionId, profile, request, publish, reportError }: EffortOptions) {
  if (!sessionId) throw new Error('A live session is required for reasoning controls')
  const params = { key: 'reasoning', session_id: sessionId, profile }
  let state = emptyEffort
  let sequence = 0
  let stopped = false
  let completedTurns = 0
  let mostRecentStartBoundary = -1
  let pendingAtBoundary = -1
  let lastInfo: { value: ReportedLevel | null; wire: string } | undefined

  function show(next: EffortState) {
    if (stopped) return
    state = next
    publish(state)
  }

  function wireFor(value: ReportedLevel | null) {
    return lastInfo?.value === value ? lastInfo?.wire ?? '' : ''
  }

  async function refresh() {
    if (state.saving || stopped) return
    const revision = ++sequence
    try {
      const data = await request<{ value?: unknown }>('config.get', params)
      if (stopped || sequence !== revision || state.deferred) return
      const value = asLevel(data?.value)
      show({ ...state, value, wire: wireFor(value) })
    } catch {
      // Keep the last confirmed value during a transient read failure.
    }
  }

  async function commit(value: Level) {
    if (stopped || state.saving || state.value === null || value === state.value) return
    const previous = state
    const boundaryAtCommit = completedTurns
    const previousPendingAt = pendingAtBoundary
    sequence += 1
    show({ value, wire: '', saving: true, deferred: false })
    try {
      const result = await request<{ ok?: boolean; value?: unknown; status?: unknown }>('config.set', {
        ...params, value, scope: 'session',
      })
      if (result?.ok === false) throw new Error('Reasoning update refused')
      const deferred = result?.status === 'deferred' && mostRecentStartBoundary <= boundaryAtCommit
      // An acknowledgement alone doesn't prove the selected session has the new level.
      const data = deferred ? result : await request<{ value?: unknown }>('config.get', params)
      const confirmed = asLevel(data?.value)
      if (!confirmed || confirmed !== value) throw new Error('Session did not confirm the selected reasoning effort')
      pendingAtBoundary = deferred ? boundaryAtCommit : -1
      show({ value: confirmed, wire: deferred ? '' : wireFor(confirmed), saving: false, deferred })
    } catch (error) {
      if (!stopped) {
        const deferred = previous.deferred && mostRecentStartBoundary <= previousPendingAt
        pendingAtBoundary = deferred ? previousPendingAt : -1
        show({ ...previous, deferred })
        reportError(error)
      }
      await refresh()
    }
  }

  return {
    refresh,
    commit,
    observe(payload: unknown) {
      if (payload && typeof payload === 'object') {
        const info = payload as { reasoning_effort?: unknown; reasoning_effort_wire?: unknown }
        lastInfo = {
          value: asLevel(info.reasoning_effort),
          wire: typeof info.reasoning_effort_wire === 'string' ? info.reasoning_effort_wire : '',
        }
      }
      void refresh()
    },
    startTurn() {
      mostRecentStartBoundary = completedTurns
      // The current turn's start can reach the renderer after a deferred receipt.
      if (state.deferred && completedTurns > pendingAtBoundary) {
        pendingAtBoundary = -1
        show({ ...state, deferred: false })
      }
      void refresh()
    },
    endTurn() {
      completedTurns += 1
    },
    dispose() {
      stopped = true
      sequence += 1
    },
  }
}
