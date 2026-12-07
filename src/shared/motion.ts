import type { Settings, SettingsValues } from './settings'

type Frame = (elapsedMs: number) => boolean

interface Job {
  frame: Frame
  elapsed: number
  loop: boolean
  lastTime?: number
}

const jobs = new Set<Job>()
let frameId: number | undefined
let preference: MediaQueryList | undefined
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
let mode: SettingsValues['motion'] = 'full'

export function bindMotionSettings(settings: Settings) {
  function update(value: SettingsValues) {
    mode = value.motion
    synchronize()
  }
  update(settings.state.get())
  const unsubscribe = settings.state.listen(update)
  return () => {
    unsubscribe()
    jobs.clear()
    synchronize()
    mode = 'full'
  }
}

export function watchMotionEnv(onChange: () => void): () => void {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  document.addEventListener('visibilitychange', onChange)
  window.addEventListener('blur', onChange)
  window.addEventListener('focus', onChange)
  return () => {
    media.removeEventListener('change', onChange)
    document.removeEventListener('visibilitychange', onChange)
    window.removeEventListener('blur', onChange)
    window.removeEventListener('focus', onChange)
  }
}

export function prefersReducedMotion(): boolean {
  return mode === 'off' || (preference ?? window.matchMedia(reducedMotionQuery)).matches
}

/** Run while the callback returns true. Dispose from the component's effect cleanup. */
export function scheduleMotion(frame: Frame, { loop = false } = {}): () => void {
  if (prefersReducedMotion() || (loop && mode === 'reduced')) return () => {}

  if (!preference) {
    preference = window.matchMedia(reducedMotionQuery)
    preference.addEventListener('change', synchronize)
    document.addEventListener('visibilitychange', synchronize)
    window.addEventListener('blur', synchronize)
    window.addEventListener('focus', synchronize)
  }

  const job = { frame, elapsed: 0, loop }
  jobs.add(job)
  synchronize()
  return () => {
    jobs.delete(job)
    synchronize()
  }
}

function synchronize() {
  if (!preference) return
  if (prefersReducedMotion()) jobs.clear()
  if (mode === 'reduced') {
    for (const job of jobs) if (job.loop) jobs.delete(job)
  }

  if (jobs.size && !document.hidden && document.hasFocus()) {
    frameId ??= window.requestAnimationFrame(tick)
    return
  }

  if (frameId !== undefined) window.cancelAnimationFrame(frameId)
  frameId = undefined
  for (const job of jobs) job.lastTime = undefined

  if (!jobs.size) {
    preference.removeEventListener('change', synchronize)
    document.removeEventListener('visibilitychange', synchronize)
    window.removeEventListener('blur', synchronize)
    window.removeEventListener('focus', synchronize)
    preference = undefined
  }
}

function tick(time: number) {
  frameId = undefined
  if (!preference || prefersReducedMotion() || document.hidden || !document.hasFocus()) {
    synchronize()
    return
  }

  for (const job of [...jobs]) {
    if (!jobs.has(job)) continue
    if (job.lastTime !== undefined) job.elapsed += (time - job.lastTime) * (mode === 'reduced' ? 2 : 1)
    job.lastTime = time
    try {
      if (!job.frame(job.elapsed)) jobs.delete(job)
    } catch (error) {
      jobs.delete(job)
      console.error('[Blueline] Motion callback failed', error)
    }
  }

  synchronize()
}
