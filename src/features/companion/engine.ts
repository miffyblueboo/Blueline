import type { Activity } from './activity'

export type Motion = 'full' | 'reduced' | 'off'

export const breathPeriods: Record<Activity, number> = {
  idle: 4000, thinking: 5000, speaking: 3200, done: 4000, attention: 4000, sleeping: 6000,
}

export function createEngine(random: () => number) {
  const between = (min: number, max: number) => min + (max - min) * random()
  let activity: Activity = 'idle'
  let motion: Motion = 'off'
  let swing = false
  let swingAt = Infinity

  function reset(next: Activity, mode: Motion, now: number, seated = false) {
    activity = next
    motion = mode
    swing = false
    swingAt = mode === 'full' && next === 'idle' && seated ? now + between(6000, 12000) : Infinity
  }

  function advance(now: number) {
    if (now >= swingAt) {
      swing = !swing
      swingAt = now + (swing ? 600 : between(5400, 11400))
    }
  }

  function frame() {
    const full = motion === 'full'
    return {
      breath: full ? breathPeriods[activity] : 0,
      sway: full ? activity === 'sleeping' ? 0.3 : 0.6 : 0,
      ornament: full && (activity === 'thinking' || activity === 'speaking' || activity === 'attention' ||
        activity === 'sleeping' || activity === 'done') ? activity : null,
      ...(swing ? { swing } : {}),
      next: swingAt,
    }
  }

  return { reset, advance, frame }
}

export type Frame = ReturnType<ReturnType<typeof createEngine>['frame']>
