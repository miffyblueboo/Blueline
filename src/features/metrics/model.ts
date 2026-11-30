import type { RpcEvent, UsageStats } from '@hermes/plugin-sdk'
import { appendRateSample, sampleRate, type RateSample } from '../../shared/rate'

export interface Reading {
  rate: number | null
  ttftMs: number | null
}

export interface StreamReading {
  startedAt: number | null
  turn: string | null
  samples: RateSample[]
  sealed: boolean
  ttftMs: number | null
}

export const emptyReading: Reading = { rate: null, ttftMs: null }
export const emptyStream: StreamReading = { startedAt: null, turn: null, samples: [], sealed: false, ttftMs: null }

export function captureStream(state: StreamReading, event: RpcEvent, now: number): StreamReading {
  const payload = event.payload && typeof event.payload === 'object' ? event.payload as Record<string, unknown> : {}
  const turn = typeof payload.turn_id === 'string' ? payload.turn_id : null
  if (event.replayed) return state
  if (event.type === 'message.start') {
    if (!state.sealed && ((state.startedAt !== null && (!turn || turn === state.turn)) ||
      (state.samples.length && (!turn || !state.turn || turn === state.turn)))) return state
    return { ...emptyStream, turn, startedAt: now }
  }
  if (state.sealed || (turn && state.turn && turn !== state.turn)) return state
  if (event.type === 'message.delta') {
    const samples = appendRateSample(state.samples, payload, now)
    if (samples === state.samples) return state
    const ttftMs = state.ttftMs ?? (state.startedAt === null ? null : Math.max(0, now - state.startedAt))
    return { ...state, samples, ttftMs, turn: state.turn ?? turn }
  }
  if (event.type === 'message.complete' || event.type === 'error') {
    return { ...emptyStream, sealed: true, ttftMs: state.ttftMs }
  }
  return state
}

export function readStream(state: StreamReading, now: number): Reading {
  return { rate: state.samples.length ? sampleRate(state.samples, now) : null, ttftMs: state.ttftMs }
}

function validNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

export function chooseRate(streamRate: number | null, average: number | undefined) {
  if (validNumber(streamRate)) return streamRate
  return validNumber(average) ? average : null
}

export function contextTicks(max: number | undefined) {
  return validNumber(max) && max > 0 ? [0.75, 0.5, 0.25].map(fraction => ({ fraction, tokens: max * fraction })) : []
}

export function resetCountdown(resetMs: number | null | undefined, now: number) {
  if (!validNumber(resetMs) || resetMs <= now) return null
  const minutes = Math.ceil((resetMs - now) / 60_000)
  return { hours: Math.floor(minutes / 60), minutes: minutes % 60 }
}

export function selectQuota(gauge: UsageStats['plan_gauge'], candidates: unknown) {
  if (gauge && typeof gauge.label === 'string' && gauge.label.trim() && validNumber(gauge.used_bp)) {
    return { kind: 'gauge' as const, label: gauge.label, used: Math.min(100, gauge.used_bp / 100), resets: gauge.resets_at_ms }
  }
  const lines = Array.isArray(candidates)
    ? candidates.filter((line): line is string => typeof line === 'string' && !!line.trim()).slice(0, 3)
    : []
  return lines.length ? { kind: 'lines' as const, lines } : { kind: 'none' as const }
}
