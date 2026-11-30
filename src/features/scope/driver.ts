import type { RpcEvent } from '@hermes/plugin-sdk'
import type { scheduleMotion } from '../../shared/motion'
import { rateWindow, recentSamples } from '../../shared/rate'
import { decayDuration, idleScope, scopeEvent, scopeFrame } from './model'

type Options = { motion: 'full' | 'reduced' | 'off'; osReduced: boolean; gain: number }
export type ScopeFrame = ReturnType<typeof scopeFrame>

interface DriverOptions {
  sessionId: string | null
  now: () => number
  schedule: typeof scheduleMotion
  timeout: (callback: () => void, delayMs: number) => () => void
  paint: (frame: ScopeFrame, visualTime: number, flat: boolean) => void
}

export function createScopeDriver({ sessionId, now, schedule, timeout, paint }: DriverOptions) {
  let state = idleScope(sessionId)
  let options: Options = { motion: 'full', osReduced: false, gain: 1 }
  let visualTime = 0
  let cancelFrame: (() => void) | undefined
  let cancelExpiry: (() => void) | undefined
  let stopped = false

  const flat = () => options.motion === 'off' || options.osReduced

  function show() {
    if (stopped) return false
    let view = scopeFrame(state, now(), visualTime, options.gain)
    if (state.phase === 'decay' && !view.active) {
      state = { ...idleScope(sessionId), sealed: true }
      view = scopeFrame(state, now(), visualTime, options.gain)
    }
    paint(view, visualTime, flat())
    return view.active
  }

  function stopFrame() {
    cancelFrame?.()
    cancelFrame = undefined
  }

  function syncFrame() {
    const animate = !flat() && (options.motion === 'full' || state.phase === 'decay')
    if (!animate || state.phase === 'idle') {
      stopFrame()
      return
    }
    if (cancelFrame) return
    let previous = 0
    cancelFrame = schedule(elapsed => {
      visualTime += elapsed - previous
      previous = elapsed
      if (show()) return true
      cancelFrame = undefined
      return false
    }, { loop: state.phase !== 'decay' })
  }

  function syncExpiry() {
    cancelExpiry?.()
    cancelExpiry = undefined
    if (cancelFrame || state.phase === 'idle') return
    const time = now()
    const recent = recentSamples(state.samples, time)
    const sampleExpiry = recent.length ? recent[0].at + rateWindow : Infinity
    const sealExpiry = state.phase === 'decay' ? state.decayAt + decayDuration - visualTime + time : Infinity
    const delay = Math.min(sampleExpiry, sealExpiry) - time
    if (!Number.isFinite(delay)) return
    cancelExpiry = timeout(() => {
      cancelExpiry = undefined
      if (flat() && state.phase === 'decay') visualTime += delay
      show()
      syncExpiry()
    }, Math.max(delay, 1))
  }

  function sync() {
    show()
    syncFrame()
    syncExpiry()
  }

  return {
    configure(next: Options) {
      if (options.motion !== next.motion || options.osReduced !== next.osReduced) stopFrame()
      options = next
      sync()
    },
    handle(event: RpcEvent) {
      const next = scopeEvent(state, event, now(), visualTime)
      if (next === state) return
      state = next
      if (!cancelFrame) sync()
    },
    repaint: show,
    dispose() {
      stopped = true
      stopFrame()
      cancelExpiry?.()
    },
  }
}
