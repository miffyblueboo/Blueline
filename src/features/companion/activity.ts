import type { RpcEvent } from '@hermes/plugin-sdk'

export const activities = ['idle', 'thinking', 'speaking', 'done', 'attention', 'sleeping'] as const
export type Activity = (typeof activities)[number]
export const sleepDelay = 600_000
export const doneDelay = 1_500

export interface ActivityState {
  phase: Activity
  busy: boolean
  sealed: boolean
  settledByBusy: boolean
  activity: number
  turn: string | null
  tools: string[]
  completedTools: string[]
  attention: 'prompt' | 'error' | null
}

export const initialActivity: ActivityState = {
  phase: 'idle', busy: false, sealed: false, settledByBusy: false, activity: 0, turn: null, tools: [], completedTools: [], attention: null,
}

type Signal = { type: 'activity' | 'done-timeout' | 'idle-timeout' } |
  { type: 'busy'; busy: boolean } | { type: 'event'; event: RpcEvent }

const prompts = new Set([
  'approval.request', 'clarify.request', 'sudo.request', 'secret.request', 'connection.request',
  'vault.unlock.request', 'vault.save_login.request', 'vault.code.request',
])
const settlements = new Set(['approval.settled', 'approval.cancelled', 'clarify.settled'])

function wake(state: ActivityState): ActivityState {
  if (state.phase !== 'idle' && state.phase !== 'sleeping') return state
  return { ...state, phase: 'idle', activity: state.activity + 1 }
}

function begin(state: ActivityState, turn: string | null): ActivityState {
  return { ...initialActivity, phase: 'thinking', busy: true, activity: state.activity, turn }
}

export function activityState(state: ActivityState, signal: Signal): ActivityState {
  if (signal.type === 'activity') return wake(state)
  if (signal.type === 'idle-timeout') return state.phase === 'idle' ? { ...state, phase: 'sleeping' } : state
  if (signal.type === 'done-timeout') {
    return state.phase === 'done' ? { ...state, phase: 'idle', activity: state.activity + 1 } : state
  }
  if (signal.type === 'busy') {
    if (signal.busy === state.busy) return state
    if (signal.busy) {
      return state.phase === 'thinking' || state.phase === 'speaking' ? { ...state, busy: true } : begin(state, null)
    }
    if (state.phase === 'thinking' || state.phase === 'speaking') {
      return { ...state, busy: false, phase: 'idle', sealed: true, settledByBusy: true, activity: state.activity + 1, tools: [] }
    }
    return { ...state, busy: false }
  }

  if (signal.type !== 'event' || signal.event.replayed) return state
  const { type, payload } = signal.event
  const data = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {}
  const turn = typeof data.turn_id === 'string' ? data.turn_id : null
  const foreignTurn = turn !== null && state.turn !== null && turn !== state.turn
  if (type === 'message.start') {
    if (state.turn !== null && state.turn === turn) return state
    if (!foreignTurn && (state.phase === 'thinking' || state.phase === 'speaking')) {
      return turn !== null && state.turn === null ? { ...state, turn } : state
    }
    return begin(state, turn)
  }
  if (foreignTurn) return state
  if (type === 'message.complete' && state.attention !== 'error') {
    // Hermes can clear its busy atom before delivering the terminal event.
    if (state.sealed && !state.settledByBusy) return wake(state)
    return {
      ...state, phase: data.status === 'error' ? 'attention' : 'done', sealed: true, busy: false,
      settledByBusy: false, tools: [], attention: data.status === 'error' ? 'error' : null,
    }
  }
  if (type === 'error') {
    return { ...state, phase: 'attention', sealed: true, busy: false, settledByBusy: false, tools: [], attention: 'error' }
  }
  if (state.sealed) return wake(state)
  if (prompts.has(type)) return { ...state, phase: 'attention', attention: 'prompt' }
  if ((settlements.has(type) || (type === 'connection.update' && data.settled === true)) && state.attention === 'prompt') {
    return { ...state, phase: 'thinking', attention: null }
  }
  if (state.phase === 'attention') return state

  const tool = typeof data.tool_id === 'string' ? data.tool_id : data.tool_call_id
  if (type === 'tool.start' && typeof tool === 'string') {
    if (state.tools.includes(tool) || state.completedTools.includes(tool)) return state
    return { ...state, phase: 'thinking', tools: [...state.tools, tool] }
  }
  if (type === 'tool.complete' && typeof tool === 'string') {
    if (state.completedTools.includes(tool)) return wake(state)
    return wake({ ...state, tools: state.tools.filter(id => id !== tool), completedTools: [...state.completedTools, tool].slice(-64) })
  }
  if (type === 'reasoning.delta' || type === 'thinking.delta') {
    return typeof data.text === 'string' && data.text === ''
      ? wake(state)
      : { ...state, phase: 'thinking', turn: state.turn ?? turn }
  }
  if (type === 'message.delta' && typeof data.text === 'string' && data.text.length) {
    return { ...state, phase: 'speaking', tools: [], turn: state.turn ?? turn }
  }
  return wake(state)
}
