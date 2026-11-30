export type OpeningPlan = 'full' | 'short' | 'still'
type Mode = 'full' | 'short' | 'off'
type Motion = 'full' | 'reduced' | 'off'

export function createOpeningSelector() {
  const seen = new Set<string>()
  return (session: string, mode: Mode, motion: Motion, systemReduced: boolean): OpeningPlan => {
    if (seen.has(session)) return 'still'
    const first = seen.size === 0
    seen.add(session)
    if (mode === 'off' || motion === 'off' || systemReduced) return 'still'
    return mode === 'full' && first ? 'full' : 'short'
  }
}

const ease = 'cubic-bezier(.2,.7,.2,1)'
const fade = [{ opacity: 0 }, { opacity: 1 }]
const wipe = [{ maskPosition: '0 100%' }, { maskPosition: '0 0%' }]

export interface OpeningCue {
  target: 'grid' | 'sketch' | 'ink' | 'trace' | 'wordmark' | 'underline' | 'star'
  start: number
  duration: number
  keyframes: Keyframe[]
}

export function openingCues(plan: OpeningPlan, motion: Motion): OpeningCue[] {
  if (plan === 'still' || motion === 'off') return []
  const scale = motion === 'reduced' ? 0.5 : 1
  const cue = (target: OpeningCue['target'], start: number, duration: number, keyframes: Keyframe[]): OpeningCue => ({
    target, start: start * scale, duration: duration * scale, keyframes,
  })
  if (plan === 'short') return [
    cue('grid', 0, 240, fade),
    cue('trace', 0, 400, fade),
    cue('wordmark', 80, 320, fade),
    cue('underline', 125, 275, fade),
  ]
  return [
    cue('grid', 0, 300, fade),
    cue('sketch', 200, 1_100, [
      { maskPosition: '0 100%', opacity: 1, offset: 0 },
      { maskPosition: '0 0%', opacity: 1, offset: 7 / 11 },
      { maskPosition: '0 0%', opacity: 0.2, offset: 1 },
    ]),
    cue('ink', 700, 600, wipe),
    cue('trace', 900, 600, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }]),
    cue('wordmark', 1_200, 600, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }]),
    cue('underline', 1_420, 380, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }]),
    cue('star', 1_470, 330, [{ opacity: 0.2 }, { opacity: 1, offset: 0.45 }, { opacity: 0.68 }]),
  ]
}

export function playOpening(
  cues: OpeningCue[],
  target: (name: OpeningCue['target']) => Element | null,
) {
  return cues.flatMap(cue => {
    const element = target(cue.target)
    if (!element || typeof element.animate !== 'function') return []
    return [element.animate(cue.keyframes, { delay: cue.start, duration: cue.duration, easing: ease, fill: 'both' })]
  })
}

export function shouldShowBootSplash(
  completed: boolean,
  mode: Mode,
  motion: Motion,
  systemReduced: boolean,
): boolean {
  if (completed || mode === 'off' || motion === 'off' || systemReduced) return false
  return true
}

export function wavePath() {
  const points = []
  for (let x = 0; x <= 500; x += 2) {
    const t = x / 500
    const bloom = Math.exp(-((t - 0.47) ** 2) / 0.022)
    const edge = Math.min(1, t * 9, (1 - t) * 9)
    const y = 62 + 51 * bloom * edge * Math.sin(Math.PI * (7 * t + 27 * t * t))
    points.push((x === 0 ? 'M' : 'L') + x + ' ' + y.toFixed(2))
  }
  return points.join(' ')
}
