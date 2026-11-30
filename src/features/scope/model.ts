import type { RpcEvent } from '@hermes/plugin-sdk'
import { appendRateSample, sampleRate, type RateSample } from '../../shared/rate'

export type Phase = 'idle' | 'thinking' | 'output' | 'decay'
type Mark = { id: string; at: number; active: boolean; error?: boolean }

export interface ScopeState {
  session: string | null
  phase: Phase
  samples: RateSample[]
  marks: Mark[]
  sealed: boolean
  decayAt: number
  decayFrom: number
}

export const decayDuration = 1_200
export const idleScope = (session: string | null): ScopeState => ({
  session, phase: 'idle', samples: [], marks: [], sealed: false, decayAt: 0, decayFrom: 0,
})

export function scopeAmplitude(rate: number, gain: number) {
  return Math.min(1, Math.max(0, rate) / 80) * gain
}

function liveAmplitude(phase: Phase, rate: number, gain: number) {
  if (phase === 'thinking') return 0.2 * gain
  if (phase === 'output') return scopeAmplitude(rate, gain)
  return 0
}

const record = (payload: unknown) =>
  payload && typeof payload === 'object' ? payload as Record<string, unknown> : {}

export function scopeEvent(state: ScopeState, event: RpcEvent, now: number, visualTime: number): ScopeState {
  if (!state.session || event.session_id !== state.session || event.replayed) return state
  const payload = record(event.payload)

  if (event.type === 'message.start') {
    if (state.phase === 'thinking' || state.phase === 'output') return state
    return { ...idleScope(state.session), phase: 'thinking' }
  }
  if (state.sealed) return state

  switch (event.type) {
    case 'reasoning.delta':
    case 'thinking.delta':
      return state.phase === 'thinking' || payload.text === '' ? state : { ...state, phase: 'thinking' }
    case 'message.delta': {
      const samples = appendRateSample(state.samples, payload, now)
      return samples === state.samples ? state : { ...state, phase: 'output', samples }
    }
    case 'tool.start': {
      const id = typeof payload.tool_id === 'string' ? payload.tool_id : payload.tool_call_id
      if (typeof id !== 'string' || state.marks.some(mark => mark.id === id)) return state
      const marks = [...state.marks.filter(mark => visualTime - mark.at < 1_800), { id, at: visualTime, active: true }]
      return { ...state, phase: state.phase === 'idle' ? 'thinking' : state.phase, marks: marks.slice(-32) }
    }
    case 'tool.complete': {
      const id = typeof payload.tool_id === 'string' ? payload.tool_id : payload.tool_call_id
      if (typeof id !== 'string') return state
      const marks = state.marks.some(mark => mark.id === id)
        ? state.marks.map(mark => mark.id === id ? { ...mark, active: false } : mark)
        : [...state.marks, { id, at: visualTime, active: false }].slice(-32)
      return { ...state, marks }
    }
    case 'message.complete':
    case 'error': {
      const failed = event.type === 'error' || payload.status === 'error'
      const marks = failed
        ? [...state.marks, { id: 'error', at: visualTime, active: false, error: true }]
        : state.marks
      return {
        ...state, phase: 'decay', sealed: true, marks, decayAt: visualTime,
        decayFrom: liveAmplitude(state.phase, sampleRate(state.samples, now), 1),
      }
    }
    default:
      return state
  }
}

export function scopeFrame(state: ScopeState, now: number, visualTime: number, gain: number) {
  const rate = sampleRate(state.samples, now)
  const decay = state.phase === 'decay' ? Math.max(0, 1 - (visualTime - state.decayAt) / decayDuration) : 1
  return {
    rate,
    amplitude: state.phase === 'decay'
      ? state.decayFrom * gain * decay ** 2 : liveAmplitude(state.phase, rate, gain),
    frequency: state.phase === 'thinking' ? 1.55 : 2 + Math.min(rate, 100) / 38,
    marks: state.marks.filter(mark => visualTime - mark.at < 1_800).map(mark => ({
      ...mark, position: Math.max(0, 1 - (visualTime - mark.at) / 1_800),
    })),
    active: state.phase !== 'idle' && decay > 0,
  }
}
