import { useEffect, useLayoutEffect, useRef } from 'react'
import { scheduleMotion } from '../../shared/motion'
import type { CompanionFrame } from './controller'
import { Live2DRig, clamp, paintRig, type RigRefs } from './rig'

export const clickMoods = ['wink', 'blush', 'surprise', 'happy'] as const
export type ClickMood = (typeof clickMoods)[number]
export interface PortraitPointer { nx: number; ny: number; active: boolean; lastMove: number }

type RigMode = 'idle' | 'thinking' | 'speaking' | 'done' | 'attention' | 'sleeping' | ClickMood
interface RigPreset {
  eyeOpenL: number; eyeOpenR: number; eyeSmileL: number; eyeSmileR: number; pupilScale: number
  browYL: number; browYR: number; browTiltL: number; browTiltR: number
  blush: number; sparkle: number
  mouthOpen: number; mouthSmile: number; mouthWidth: number; mouthCat: number; mouthRound: number
  headRot: number; headY: number; turnBiasX: number; turnBiasY: number
  fx: 'heart' | 'star' | 'bang' | 'sleep' | null
}

const IDLE: RigPreset = {
  eyeOpenL: 1, eyeOpenR: 1, eyeSmileL: 0, eyeSmileR: 0, pupilScale: 1,
  browYL: 0, browYR: 0, browTiltL: 0, browTiltR: 0, blush: 0, sparkle: 0,
  mouthOpen: 0, mouthSmile: 0.22, mouthWidth: 1, mouthCat: 0, mouthRound: 0,
  headRot: 0, headY: 0, turnBiasX: 0, turnBiasY: 0, fx: null,
}
const p = (d: Partial<RigPreset>): RigPreset => ({ ...IDLE, ...d })
const sym = (o: Partial<RigPreset> & { eyeOpen?: number; eyeSmile?: number; browY?: number; browTilt?: number }): RigPreset => {
  const { eyeOpen, eyeSmile, browY, browTilt, ...rest } = o
  return p({
    ...(eyeOpen !== undefined ? { eyeOpenL: eyeOpen, eyeOpenR: eyeOpen } : {}),
    ...(eyeSmile !== undefined ? { eyeSmileL: eyeSmile, eyeSmileR: eyeSmile } : {}),
    ...(browY !== undefined ? { browYL: browY, browYR: browY } : {}),
    ...(browTilt !== undefined ? { browTiltL: browTilt, browTiltR: browTilt } : {}),
    ...rest,
  })
}

const PRESETS: Record<RigMode, RigPreset> = {
  idle: IDLE,
  wink: p({ eyeOpenL: 0, eyeOpenR: 1.05, eyeSmileL: 0.95, eyeSmileR: 0.1, pupilScale: 1.04, browYL: 2.2, browYR: -3, browTiltL: -0.15, browTiltR: 0.18, blush: 0.48, sparkle: 0.85, mouthOpen: 0.05, mouthSmile: 0.82, mouthWidth: 1.08, mouthCat: 0.25, headRot: 5.5, headY: -2.2, turnBiasX: 0.2, turnBiasY: -0.05, fx: 'star' }),
  blush: sym({ eyeOpen: 0, eyeSmile: 1, browY: -1.8, browTilt: 0.35, blush: 0.92, mouthSmile: 0.65, mouthWidth: 0.88, mouthCat: 1, headRot: -5, headY: 3.4, turnBiasX: -0.16, turnBiasY: 0.14, fx: 'heart' }),
  surprise: sym({ eyeOpen: 1.15, pupilScale: 0.92, browY: -7.2, browTilt: 0.2, blush: 0.22, sparkle: 0.95, mouthOpen: 0.66, mouthSmile: -0.05, mouthWidth: 0.56, mouthRound: 1, headRot: 2.2, headY: -5.5, turnBiasY: -0.16, fx: 'bang' }),
  happy: sym({ eyeOpen: 0, eyeSmile: 1, pupilScale: 1.06, browY: -4, browTilt: 0.12, blush: 0.62, sparkle: 0.9, mouthOpen: 0.76, mouthSmile: 1, mouthWidth: 1.16, headRot: -2.6, headY: -4.2, turnBiasX: 0.06, turnBiasY: -0.08, fx: 'star' }),
  done: sym({ eyeOpen: 0, eyeSmile: 1, pupilScale: 1.06, browY: -4, browTilt: 0.12, blush: 0.58, sparkle: 0.9, mouthOpen: 0.72, mouthSmile: 1, mouthWidth: 1.14, headRot: -2.4, headY: -4, turnBiasX: 0.05, turnBiasY: -0.08, fx: 'star' }),
  attention: sym({ eyeOpen: 1.14, pupilScale: 0.93, browY: -6.8, browTilt: 0.22, blush: 0.18, sparkle: 0.9, mouthOpen: 0.58, mouthSmile: -0.06, mouthWidth: 0.58, mouthRound: 1, headRot: 2, headY: -4.8, turnBiasY: -0.14, fx: 'bang' }),
  thinking: p({ eyeOpenL: 0.78, eyeOpenR: 0.9, pupilScale: 0.98, browYL: 2.4, browYR: -2.6, browTiltL: -0.32, browTiltR: 0.22, mouthSmile: -0.14, mouthWidth: 0.78, headRot: -5.6, headY: 1.4, turnBiasX: 0.4, turnBiasY: -0.34 }),
  speaking: sym({ eyeSmile: 0.05, pupilScale: 1.02, browY: -1, browTilt: 0.06, blush: 0.16, sparkle: 0.32, mouthOpen: 0.34, mouthSmile: 0.45, mouthWidth: 0.98, mouthRound: 0.25 }),
  sleeping: sym({ eyeOpen: 0, browY: 3, browTilt: 0.22, blush: 0.24, mouthOpen: 0.12, mouthSmile: 0.06, mouthWidth: 0.58, mouthRound: 0.9, headRot: -6.6, headY: 8.2, turnBiasX: -0.14, turnBiasY: 0.34, fx: 'sleep' }),
}

const LOCAL_NAP_MS = 120_000, DROWSY_MS = 3_000, CLICK_HOLD_MS = 2_300

class Spring {
  v: number; vel = 0; t: number; k: number; d: number
  constructor(val = 0, k = 120, d = 16) { this.v = val; this.t = val; this.k = k; this.d = d }
  step(dt: number) { this.vel += ((this.t - this.v) * this.k - this.vel * this.d) * dt; this.v += this.vel * dt; return this.v }
  impulse(dv: number) { this.vel += dv }
}

const SPRING_SPEC = {
  headRot: [0, 88, 13.5], headX: [0, 92, 14], headY: [0, 100, 14.5], turnX: [0, 84, 13.5], turnY: [0, 84, 13.5],
  bodyRot: [0, 56, 12.5], bodyX: [0, 60, 13], bodyY: [0, 70, 13.5], hairL: [0, 48, 6.4], hairR: [0, 48, 6.4],
  bangsSwing: [0, 78, 8.8], bangsY: [0, 95, 10.5], gazeX: [0, 230, 21], gazeY: [0, 230, 21], pupilScale: [1, 150, 16],
  eyeOpenL: [1, 190, 20], eyeOpenR: [1, 190, 20], eyeSmileL: [0, 145, 16], eyeSmileR: [0, 145, 16],
  browYL: [0, 125, 15], browYR: [0, 125, 15], browTiltL: [0, 125, 15], browTiltR: [0, 125, 15],
  blush: [0, 65, 12], sparkle: [0, 95, 13], mouthOpen: [0, 210, 19], mouthSmile: [0.22, 140, 15],
  mouthWidth: [1, 155, 17], mouthCat: [0, 140, 16], mouthRound: [0, 175, 18],
  fxHeart: [0, 170, 12], fxStar: [0, 170, 12], fxBang: [0, 220, 12], fxSleep: [0, 55, 11],
} as const
type SpringKey = keyof typeof SPRING_SPEC
type Springs = Record<SpringKey, Spring>
const createSprings = (): Springs => Object.fromEntries(
  Object.entries(SPRING_SPEC).map(([k, [v, s, d]]) => [k, new Spring(v, s, d)]),
) as Springs

const IMPULSES: Record<string, Partial<Record<SpringKey, number>>> = {
  wake: { headY: -60, headRot: 26, hairL: -18, hairR: 18 },
  done: { headY: -75, bodyY: -22, headRot: -24, hairL: 24, hairR: -24 },
  attention: { headY: -82, bodyY: -20, hairL: -32, hairR: 32 },
  thinking: { headRot: -28 },
  wink: { headRot: 40, headY: -32, hairL: -22, hairR: -16 },
  blush: { headRot: -32, headY: 28, hairL: 20, hairR: 16 },
  surprise: { headY: -88, bodyY: -22, hairL: -36, hairR: 36, bangsY: -38 },
  happy: { headY: -75, bodyY: -24, headRot: -26, hairL: 26, hairR: -26 },
}
const kick = (S: Springs, name: string) => {
  for (const [k, dv] of Object.entries(IMPULSES[name] ?? {})) S[k as SpringKey].impulse(dv!)
}

export function Portrait({ frame, pointerRef }: { frame: CompanionFrame; pointerRef?: { current: PortraitPointer } }) {
  const refs = useRef<RigRefs>({})
  const state = useRef({
    springs: createSprings(), lastElapsedMs: 0, elapsed: 0,
    prevClick: frame.click, prevActivity: frame.activity,
    clickMood: null as ClickMood | null, clickUntil: 0,
    lastActiveMs: Date.now(), localNap: false,
    blinkTimer: 2.6, blinkPhase: 0 as 0 | 1 | 2, blinkVal: 1, doubleBlink: false,
    microTimer: 2, microX: 0, microY: 0,
  })
  const latestFrame = useRef(frame)
  latestFrame.current = frame

  useEffect(() => {
    const st = state.current, now = Date.now()
    if (frame.activity !== st.prevActivity) {
      const wasSleeping = st.prevActivity === 'sleeping' || st.localNap
      st.prevActivity = frame.activity
      if (frame.activity !== 'sleeping') { st.lastActiveMs = now; st.localNap = false }
      if (wasSleeping && frame.activity !== 'sleeping') kick(st.springs, 'wake')
      else kick(st.springs, frame.activity)
    }
    if (frame.click !== st.prevClick) {
      st.prevClick = frame.click
      st.lastActiveMs = now
      if (frame.click > 0 && frame.motion === 'full') {
        if (st.localNap) {
          st.localNap = false; st.clickMood = null; kick(st.springs, 'wake'); st.blinkPhase = 1
        } else {
          const mood = clickMoods[(frame.click - 1) % clickMoods.length]
          st.clickMood = mood; st.clickUntil = now + CLICK_HOLD_MS; kick(st.springs, mood)
        }
      }
    }
  }, [frame.activity, frame.click, frame.motion])

  useLayoutEffect(() => {
    if (frame.running && frame.motion === 'full') return
    const pr = PRESETS[frame.activity] ?? IDLE
    paintRig(refs.current, {
      ...pr, bodyX: 0, bodyY: 0, bodyRot: pr.headRot * 0.25, breathScaleY: 1,
      headX: 0, turnX: pr.turnBiasX, turnY: pr.turnBiasY,
      hairL: -pr.headRot * 0.45, hairR: -pr.headRot * 0.45, bangsSwing: 0, bangsY: 0,
      gazeX: pr.turnBiasX * 5.5, gazeY: pr.turnBiasY * 4,
      fxHeart: pr.fx === 'heart' ? 1 : 0, fxStar: pr.fx === 'star' ? 1 : 0,
      fxBang: pr.fx === 'bang' ? 1 : 0, fxSleep: pr.fx === 'sleep' ? 1 : 0, elapsed: 0.4,
    })
  }, [frame.activity, frame.motion, frame.running])

  useEffect(() => {
    if (!frame.running || frame.motion !== 'full') return
    const st = state.current
    st.lastElapsedMs = 0
    return scheduleMotion((elapsedMs) => {
      const dt = st.lastElapsedMs === 0 ? 1 / 60 : clamp((elapsedMs - st.lastElapsedMs) / 1000, 0.001, 0.033)
      st.lastElapsedMs = elapsedMs; st.elapsed += dt
      const cur = latestFrame.current, now = Date.now(), ptr = pointerRef?.current
      if (ptr && ptr.lastMove > st.lastActiveMs) {
        st.lastActiveMs = ptr.lastMove
        if (st.localNap) { st.localNap = false; kick(st.springs, 'wake') }
      }
      if (st.clickMood && now >= st.clickUntil) st.clickMood = null
      let drowsy = 0
      if (cur.activity === 'idle' && !st.clickMood) {
        const idleMs = now - st.lastActiveMs
        if (idleMs >= LOCAL_NAP_MS) st.localNap = true
        else if (idleMs > LOCAL_NAP_MS - DROWSY_MS) drowsy = clamp((idleMs - (LOCAL_NAP_MS - DROWSY_MS)) / DROWSY_MS, 0, 1)
      } else st.localNap = false

      const activeMode: RigMode = st.clickMood ?? (st.localNap ? 'sleeping' : cur.activity)
      const pr = PRESETS[activeMode] ?? IDLE, isSleeping = activeMode === 'sleeping', S = st.springs, t = st.elapsed
      const breath = Math.sin(t * (isSleeping ? 1.12 : 1.52)), breathSlow = Math.sin(t * 0.72)

      if ((st.microTimer -= dt) <= 0) {
        st.microTimer = 1.8 + Math.random() * 2.8
        const reset = Math.random() < 0.44
        st.microX = reset ? 0 : (Math.random() - 0.5) * 0.48
        st.microY = reset ? 0 : (Math.random() - 0.5) * 0.30
      }
      if ((st.blinkTimer -= dt) <= 0 && st.blinkPhase === 0 && !isSleeping) {
        st.blinkTimer = 2.8 + Math.random() * 3.4; st.blinkPhase = 1; st.doubleBlink = Math.random() < 0.22
      }
      if (st.blinkPhase === 1 && (st.blinkVal -= dt * 16) <= 0) { st.blinkVal = 0; st.blinkPhase = 2 }
      else if (st.blinkPhase === 2 && (st.blinkVal += dt * 9.2) >= 1) {
        st.blinkVal = 1; st.blinkPhase = 0
        if (st.doubleBlink) { st.doubleBlink = false; st.blinkTimer = 0.11 }
      }

      const mouseFresh = !isSleeping && Boolean(ptr && ptr.active && now - ptr.lastMove < 4500)
      const lookX = isSleeping ? pr.turnBiasX : clamp((mouseFresh && ptr ? ptr.nx * 0.88 : st.microX * 0.55) + pr.turnBiasX, -1, 1)
      const lookY = isSleeping ? pr.turnBiasY : clamp((mouseFresh && ptr ? ptr.ny * 0.82 : st.microY * 0.45) + pr.turnBiasY, -1, 1)

      let talkOpen = 0, talkWidth = 0, talkRound = 0, talkHeadRot = 0, talkHeadY = 0
      if (activeMode === 'speaking') {
        const pace = cur.rate > 0 ? clamp(0.85 + cur.rate / 55, 0.85, 1.45) : 1
        const syll = Math.max(0, Math.sin(t * 12 * pace) * 0.55 + Math.sin(t * 19.4 * pace) * 0.32 + Math.sin(t * 6.6 * pace) * 0.25 + 0.18)
        talkOpen = clamp(syll * 0.72, 0.04, 0.78); talkWidth = Math.sin(t * 8.2 * pace) * 0.16
        talkRound = clamp(0.25 + Math.sin(t * 5.8 * pace) * 0.35, 0, 0.75)
        talkHeadRot = Math.sin(t * 2.4) * 2.2; talkHeadY = Math.sin(t * 4.8) * 1.8
      }

      const idleSway = isSleeping ? 0 : Math.sin(t * 0.92) * 1.05
      S.headRot.t = pr.headRot + (isSleeping ? Math.sin(t * 0.56) * 1.4 : lookX * 5.2) + idleSway + talkHeadRot - drowsy * 3.4
      S.headX.t = (isSleeping ? -1.8 : lookX * 5.2) + breathSlow * 0.8
      S.headY.t = pr.headY + (isSleeping ? breath * 2.5 : lookY * 4.2 - breath * 1.5) + talkHeadY + drowsy * 4.4
      S.turnX.t = lookX; S.turnY.t = lookY + drowsy * 0.22
      S.bodyRot.t = S.headRot.t * 0.26 + idleSway * 0.22; S.bodyX.t = S.headX.t * 0.24
      S.bodyY.t = S.headY.t * 0.18 - breath * (isSleeping ? 2.3 : 1.6)
      S.gazeX.t = lookX * 6.4; S.gazeY.t = lookY * 4.2; S.pupilScale.t = pr.pupilScale

      const headRot = S.headRot.step(dt), headX = S.headX.step(dt), headY = S.headY.step(dt)
      const hairBase = -headRot * 0.5 - S.headRot.vel * 0.082 - S.headX.vel * 0.055
      const breeze = isSleeping ? Math.sin(t * 1.12) * 0.35 : Math.sin(t * 1.9) * 0.52
      S.hairL.t = clamp(hairBase + breeze, -8, 8); S.hairR.t = clamp(hairBase - breeze * 0.7, -8, 8)
      S.bangsSwing.t = clamp(-headRot * 0.2 - S.headRot.vel * 0.032, -3.2, 3.2)
      S.bangsY.t = clamp(-S.headY.vel * 0.022, -3.2, 3.2)

      S.eyeOpenL.t = pr.eyeOpenL * (1 - drowsy * 0.65); S.eyeOpenR.t = pr.eyeOpenR * (1 - drowsy * 0.65)
      S.eyeSmileL.t = pr.eyeSmileL; S.eyeSmileR.t = pr.eyeSmileR
      S.browYL.t = pr.browYL - lookY * 2 + drowsy * 2.2; S.browYR.t = pr.browYR - lookY * 2 + drowsy * 2.2
      S.browTiltL.t = pr.browTiltL + drowsy * 0.16; S.browTiltR.t = pr.browTiltR + drowsy * 0.16
      S.blush.t = pr.blush; S.sparkle.t = pr.sparkle
      S.mouthOpen.t = activeMode === 'speaking' ? talkOpen : (isSleeping ? 0.08 + (breath * 0.5 + 0.5) * 0.12 : pr.mouthOpen)
      S.mouthSmile.t = pr.mouthSmile; S.mouthWidth.t = pr.mouthWidth + talkWidth
      S.mouthCat.t = pr.mouthCat; S.mouthRound.t = activeMode === 'speaking' ? talkRound : pr.mouthRound
      S.fxHeart.t = pr.fx === 'heart' ? 1 : 0; S.fxStar.t = pr.fx === 'star' ? 1 : 0
      S.fxBang.t = pr.fx === 'bang' ? 1 : 0; S.fxSleep.t = pr.fx === 'sleep' ? 1 : 0

      paintRig(refs.current, {
        bodyX: S.bodyX.step(dt), bodyY: S.bodyY.step(dt), bodyRot: S.bodyRot.step(dt),
        breathScaleY: 1 + breath * (isSleeping ? 0.011 : 0.007),
        headX, headY, headRot, turnX: S.turnX.step(dt), turnY: S.turnY.step(dt),
        hairL: S.hairL.step(dt), hairR: S.hairR.step(dt), bangsSwing: S.bangsSwing.step(dt), bangsY: S.bangsY.step(dt),
        gazeX: S.gazeX.step(dt), gazeY: S.gazeY.step(dt), pupilScale: S.pupilScale.step(dt),
        eyeOpenL: S.eyeOpenL.step(dt) * (pr.eyeOpenL > 0.2 ? st.blinkVal : 1),
        eyeOpenR: S.eyeOpenR.step(dt) * (pr.eyeOpenR > 0.2 ? st.blinkVal : 1),
        eyeSmileL: S.eyeSmileL.step(dt), eyeSmileR: S.eyeSmileR.step(dt),
        browYL: S.browYL.step(dt), browYR: S.browYR.step(dt),
        browTiltL: S.browTiltL.step(dt), browTiltR: S.browTiltR.step(dt),
        blush: clamp(S.blush.step(dt), 0, 1), sparkle: clamp(S.sparkle.step(dt), 0, 1),
        mouthOpen: S.mouthOpen.step(dt), mouthSmile: S.mouthSmile.step(dt),
        mouthWidth: S.mouthWidth.step(dt), mouthCat: S.mouthCat.step(dt), mouthRound: S.mouthRound.step(dt),
        fxHeart: Math.max(0, S.fxHeart.step(dt)), fxStar: Math.max(0, S.fxStar.step(dt)),
        fxBang: Math.max(0, S.fxBang.step(dt)), fxSleep: clamp(S.fxSleep.step(dt), 0, 1), elapsed: t,
      })
      return true
    }, { loop: true })
  }, [frame.motion, frame.running, pointerRef])

  return <Live2DRig refs={refs} className="bl-companion-live2d" />
}
