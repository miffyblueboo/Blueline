import type { Activity } from './activity'

export type Motion = 'full' | 'reduced' | 'off'
export type Patch = 'eyes-half' | 'eyes-closed' | 'look-left' | 'look-right' | 'look-up' | 'mouth-small' | 'mouth-open' | 'smile'
export type Gaze = 'look-left' | 'look-right'
type PanelAction = 'stretch' | 'tilt-left' | 'tilt-right'

export const breathPeriods: Record<Activity, number> = {
  idle: 4000, thinking: 5000, speaking: 3200, done: 4000, attention: 4000, sleeping: 6000,
}

export function mouthDelay(rate: number) {
  return 1000 / (6 + Math.min(6, Math.max(0, rate) / 10))
}

const blinkFrames = ['eyes-half', 'eyes-closed', 'eyes-half'] as const
const blinkTimes = [50, 80, 50] as const
const mouthFrames = ['mouth-small', 'mouth-open', 'mouth-small', null] as const

export function createEngine(has: (patch: Patch) => boolean, random: () => number) {
  const between = (min: number, max: number) => min + (max - min) * random()
  const eyes = has('eyes-half') || has('eyes-closed')
  const mouths = has('mouth-small') || has('mouth-open')
  const gazes = (['look-left', 'look-right'] as const).filter(has)
  const never = Infinity
  let activity: Activity = 'idle'
  let motion: Motion = 'off'
  let drawnFace = false
  let blinkIndex = -1
  let blinkAgain = false
  let blinkAt = never
  let gaze: Gaze | undefined
  let gazeAt = never
  let mouthIndex = -1
  let mouthAt = never
  let cheek: PanelAction | undefined
  let cheekAt = never
  let swing = false
  let swingAt = never

  const blinkInterval = () => activity === 'speaking' ? between(2000, 4000) : between(2500, 6000)

  function reset(next: Activity, mode: Motion, now: number, pane: boolean, rate: number, seated = false) {
    drawnFace = pane && mode === 'full' && (next === 'idle' || next === 'speaking' || next === 'done')
    activity = next
    motion = mode
    blinkIndex = mouthIndex = -1
    blinkAgain = false
    gaze = cheek = undefined
    swing = false
    blinkAt = mode !== 'off' && (drawnFace || eyes) && next !== 'sleeping' ? now + blinkInterval() : never
    gazeAt = mode !== 'off' && next === 'idle' && gazes.length ? now + between(8000, 20000) : never
    mouthAt = mode !== 'off' && next === 'speaking' && (drawnFace || mouths) ? now + mouthDelay(rate) : never
    cheekAt = mode === 'full' && next === 'idle' && pane ? now + between(15000, 30000) : never
    swingAt = mode === 'full' && next === 'idle' && seated ? now + between(6000, 12000) : never
  }

  function advance(now: number, rate: number) {
    if (now >= blinkAt) {
      if (blinkIndex < 0) {
        blinkAgain = blinkIndex === -1 && random() < 0.10
        blinkIndex = 0
      } else {
        blinkIndex++
      }
      if (blinkIndex === blinkFrames.length) {
        blinkIndex = blinkAgain ? -2 : -1
        blinkAt = now + (blinkAgain ? 110 : blinkInterval())
      } else {
        blinkAt = now + blinkTimes[blinkIndex]
      }
    }
    if (now >= gazeAt) {
      gaze = gaze ? undefined : gazes[Math.floor(random() * gazes.length)]
      gazeAt = now + (gaze ? between(800, 1500) : between(8000, 20000))
    }
    if (now >= mouthAt) {
      if (random() >= 0.20) mouthIndex = (mouthIndex + 1) % mouthFrames.length
      mouthAt = now + mouthDelay(rate)
    }
    if (now >= cheekAt) {
      if (cheek) {
        cheek = undefined
        cheekAt = now + between(15000, 30000)
      } else {
        const pick = random()
        cheek = pick < 0.5 ? 'stretch' : pick < 0.75 ? 'tilt-left' : 'tilt-right'
        cheekAt = now + (cheek === 'stretch' ? 900 : 1700)
      }
    }
    if (now >= swingAt) {
      swing = !swing
      swingAt = now + (swing ? 600 : between(5400, 11400))
    }
  }

  function frame(hover?: Gaze) {
    const full = motion === 'full'
    const patches: Patch[] = []
    if (motion !== 'off') {
      const direction = activity === 'thinking' ? 'look-up' : activity === 'idle' ? gaze : undefined
      const eyelid = activity === 'sleeping' ? 'eyes-closed' : blinkIndex >= 0 ? blinkFrames[blinkIndex] : undefined
      const layers: (Patch | undefined | null)[] = [
        activity !== 'sleeping' && hover && has(hover) ? hover : direction,
        eyelid,
        mouthFrames[mouthIndex],
        activity === 'done' ? 'smile' : undefined,
      ]
      for (const patch of layers) {
        if (patch && (has(patch) || (drawnFace && (patch === eyelid || patch === mouthFrames[mouthIndex])))) patches.push(patch)
      }
    }
    return {
      patches,
      breath: full ? breathPeriods[activity] : 0,
      sway: full ? activity === 'sleeping' ? 0.3 : 0.6 : 0,
      ornament: full && (activity === 'thinking' || activity === 'speaking' || activity === 'attention' ||
        activity === 'sleeping' || activity === 'done') ? activity : null,
      cheek: full ? cheek : undefined,
      ...(swing ? { swing } : {}),
      next: Math.min(blinkAt, gazeAt, mouthAt, cheekAt, swingAt),
    }
  }

  return { reset, advance, frame }
}

export type Frame = ReturnType<ReturnType<typeof createEngine>['frame']>
