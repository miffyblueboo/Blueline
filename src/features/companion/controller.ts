import type { RpcEvent } from '@hermes/plugin-sdk'
import { appendRateSample, rateWindow, recentSamples, sampleRate, type RateSample } from '../../shared/rate'
import { activityState, doneDelay, initialActivity, sleepDelay } from './activity'
import { createEngine, type Gaze, type Motion, type Patch } from './engine'

type Focus = { sessionId: string | null; connectionId: string | null; profile: string | null }

type Options = {
  hasPatch: (patch: Patch) => boolean
  now: () => number
  random: () => number
  timeout: (callback: () => void, delay: number) => () => void
  publish: (state: CompanionFrame) => void
}

export function createCompanionClock({ hasPatch, now, random, timeout, publish }: Options) {
  const engine = createEngine(hasPatch, random)
  let focus: Focus | undefined
  let hostBusy: boolean | undefined
  let current = initialActivity
  let running = false
  let mode: Motion = 'off'
  let pane = false
  let seated = false
  let hover: Gaze | undefined
  let samples: RateSample[] = []
  let restingAt = Infinity
  let cancel: (() => void) | undefined
  let scheduledAt = Infinity
  let reaction = 0
  let click = 0
  let lastFrame = ''

  function clearTimer() {
    cancel?.()
    cancel = undefined
    scheduledAt = Infinity
  }

  function clockRate(at: number) {
    return sampleRate(samples, at)
  }

  function render(at: number) {
    const frame = engine.frame(running ? hover : undefined)
    const { next, ...layers } = frame
    const rate = Math.round(clockRate(at))
    const snapshot = { ...layers, activity: current.phase, running, motion: mode, reaction, click, rate }
    const key = JSON.stringify(snapshot)
    if (key !== lastFrame) {
      lastFrame = key
      publish(snapshot)
    }
    const sampleEnd = samples[0] ? samples[0].at + rateWindow : Infinity
    const due = running ? Math.min(restingAt, next, sampleEnd) : Infinity
    if (due === scheduledAt) return
    clearTimer()
    if (due === Infinity) return
    scheduledAt = due
    cancel = timeout(() => {
      cancel = undefined
      scheduledAt = Infinity
      if (!running) return
      const time = now()
      samples = recentSamples(samples, time)
      if (time >= restingAt) {
        apply(activityState(current, { type: current.phase === 'done' ? 'done-timeout' : 'idle-timeout' }), time)
      } else {
        engine.advance(time, clockRate(time))
        render(time)
      }
    }, Math.max(1, due - at))
  }

  function resetRest(at: number) {
    restingAt = current.phase === 'idle' ? at + sleepDelay : current.phase === 'done' ? at + doneDelay : Infinity
  }

  function apply(next: typeof current, at: number) {
    if (next.phase !== current.phase) {
      const entered = running && mode === 'full' && (next.phase === 'done' || next.phase === 'attention')
      reaction = entered ? reaction + 1 : 0
      engine.reset(next.phase, mode, running ? at : Infinity, pane, clockRate(at), seated)
    }
    if (next.phase !== current.phase || next.activity !== current.activity) {
      current = next
      resetRest(at)
    } else {
      current = next
    }
    render(at)
  }

  function setEnvironment(active: boolean, motion: Motion, panelVisible: boolean, seatedAvatar = false) {
    if (running === active && mode === motion && pane === panelVisible && seated === seatedAvatar) return
    const at = now()
    if (running !== active) {
      hover = undefined
      samples = []
    }
    const reset = running !== active || mode !== motion
    running = active
    mode = motion
    pane = panelVisible
    seated = seatedAvatar
    if (reset) {
      reaction = click = 0
      resetRest(at)
    }
    // Retain the animation frame while paused and restart the timers when returning.
    if (active || mode === 'off') engine.reset(current.phase, mode, active ? at : Infinity, pane, clockRate(at), seated)
    render(at)
  }

  function updateFocus(next: Focus, busy: boolean) {
    const at = now()
    if (focus?.sessionId !== next.sessionId || focus?.connectionId !== next.connectionId || focus?.profile !== next.profile) {
      focus = next
      current = initialActivity
      hostBusy = undefined
      samples = []
      reaction = click = 0
      resetRest(at)
      engine.reset(current.phase, mode, running ? at : Infinity, pane, 0, seated)
    }
    // The terminal event is delivered before the host's stores finish
    // updating. Do not interpret their unchanged busy level as a new turn.
    if (hostBusy === busy) return
    hostBusy = busy
    apply(activityState(current, { type: 'busy', busy }), at)
  }

  function event(value: RpcEvent) {
    if (!focus?.sessionId || value.session_id !== focus.sessionId || value.replayed ||
      (value.connectionId && value.connectionId !== focus.connectionId) ||
      (value.profile && value.profile !== focus.profile)) return
    const at = now()
    const next = activityState(current, { type: 'event', event: value })
    const payload = value.payload && typeof value.payload === 'object' ? value.payload as Record<string, unknown> : {}
    if (next.phase !== 'speaking') samples = []
    if (running && next.phase === 'speaking' && value.type === 'message.delta' &&
      (!next.turn || typeof payload.turn_id !== 'string' || payload.turn_id === next.turn)) {
      samples = appendRateSample(samples, payload, at)
    }
    apply(next, at)
  }

  function point(gaze: Gaze | undefined) {
    if (!running || gaze === hover) return
    hover = gaze
    apply(gaze ? activityState(current, { type: 'activity' }) : current, now())
  }

  function press() {
    if (!running) return
    if (mode === 'full') click++
    apply(activityState(current, { type: 'activity' }), now())
  }

  return { setEnvironment, updateFocus, event, point, press }
}

export type CompanionFrame = Omit<ReturnType<ReturnType<typeof createEngine>['frame']>, 'next'> & {
  activity: typeof initialActivity.phase
  running: boolean
  motion: Motion
  reaction: number
  click: number
  rate: number
}
