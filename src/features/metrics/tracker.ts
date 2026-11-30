import type { RpcEvent } from '@hermes/plugin-sdk'
import { recentSamples, rateWindow } from '../../shared/rate'
import { captureStream, emptyStream, readStream, type Reading } from './model'

type Focus = {
  sessionId: string | null
  connectionId: string | null
  storedSessionId?: string | null
  profile?: string | null
}

type ReadingHistory = { get: (key: string) => number | null; set: (key: string, value: number | null) => void }

function historyKey(focus: Focus) {
  return focus.sessionId && focus.connectionId && focus.profile && focus.storedSessionId
    ? JSON.stringify([focus.connectionId, focus.profile, focus.storedSessionId])
    : null
}

export interface TrackerOptions {
  focus: () => Focus
  watchFocus: (listener: () => void) => () => void
  onEvent: (type: string, listener: (event: RpcEvent) => void) => () => void
  timeout: (listener: () => void, delay: number) => () => void
  now: () => number
  publish: (reading: Reading) => void
  history?: ReadingHistory
}

export function trackReading({ focus, watchFocus, onEvent, timeout, now, publish, history }: TrackerOptions) {
  let current = focus()
  let key = historyKey(current)
  let state = restored()
  let cancel: (() => void) | undefined

  function restored() {
    const ttftMs = key ? history?.get(key) ?? null : null
    return ttftMs === null ? emptyStream : { ...emptyStream, ttftMs }
  }

  function update() {
    cancel?.()
    cancel = undefined
    const at = now()
    publish(readStream(state, at))
    const next = recentSamples(state.samples, at)[0]
    if (next) cancel = timeout(update, Math.max(1, next.at + rateWindow - at))
  }

  function syncFocus() {
    const next = focus()
    const sameRuntime = next.sessionId === current.sessionId && next.connectionId === current.connectionId &&
      next.profile === current.profile
    if (sameRuntime && next.storedSessionId === current.storedSessionId) return
    const resolved = sameRuntime && !current.storedSessionId && !!next.storedSessionId
    current = next
    key = historyKey(current)
    if (resolved && key && (state.startedAt !== null || state.ttftMs !== null || state.sealed)) {
      // The owner can publish the stored session ID after streaming begins.
      history?.set(key, state.ttftMs)
    } else {
      state = restored()
    }
    update()
  }

  function handle(event: RpcEvent) {
    syncFocus()
    if (!current.sessionId || current.sessionId !== event.session_id ||
      (event.connectionId && event.connectionId !== current.connectionId) ||
      (event.profile && current.profile && event.profile !== current.profile)) return
    const next = captureStream(state, event, now())
    if (next === state) return
    if (key && next.ttftMs !== state.ttftMs) history?.set(key, next.ttftMs)
    state = next
    update()
  }

  const stopFocus = watchFocus(syncFocus)
  const stops = ['message.start', 'message.delta', 'message.complete', 'error'].map(type => onEvent(type, handle))
  update()
  return () => {
    stopFocus()
    for (const stop of stops) stop()
    cancel?.()
  }
}
