import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { live2dLayers, type Live2DLayer } from '../../assets'
import { scheduleMotion } from '../../shared/motion'
import type { CompanionFrame } from './controller'

export const clickMoods = ['wink', 'blush', 'surprise', 'happy'] as const
export type ClickMood = (typeof clickMoods)[number]

export interface PortraitPointer {
  nx: number
  ny: number
  active: boolean
  lastMove: number
}

type RigMode = 'idle' | 'thinking' | 'speaking' | 'done' | 'attention' | 'sleeping' | ClickMood

interface RigPreset {
  eyeOpenL: number
  eyeOpenR: number
  eyeSmileL: number
  eyeSmileR: number
  pupilScale: number
  browYL: number
  browYR: number
  browTiltL: number
  browTiltR: number
  blush: number
  sparkle: number
  mouthOpen: number
  mouthSmile: number
  mouthWidth: number
  mouthCat: number
  mouthRound: number
  headRot: number
  headY: number
  turnBiasX: number
  turnBiasY: number
  fx: 'heart' | 'star' | 'bang' | 'sleep' | null
}

const PRESETS: Record<RigMode, RigPreset> = {
  idle: {
    eyeOpenL: 1.0, eyeOpenR: 1.0, eyeSmileL: 0, eyeSmileR: 0, pupilScale: 1.0,
    browYL: 0, browYR: 0, browTiltL: 0, browTiltR: 0,
    blush: 0.0, sparkle: 0.0,
    mouthOpen: 0.0, mouthSmile: 0.22, mouthWidth: 1.0, mouthCat: 0.0, mouthRound: 0.0,
    headRot: 0, headY: 0, turnBiasX: 0, turnBiasY: 0, fx: null,
  },
  wink: {
    eyeOpenL: 0.0, eyeOpenR: 1.05, eyeSmileL: 0.95, eyeSmileR: 0.1, pupilScale: 1.04,
    browYL: 2.2, browYR: -3.0, browTiltL: -0.15, browTiltR: 0.18,
    blush: 0.48, sparkle: 0.85,
    mouthOpen: 0.05, mouthSmile: 0.82, mouthWidth: 1.08, mouthCat: 0.25, mouthRound: 0.0,
    headRot: 5.5, headY: -2.2, turnBiasX: 0.2, turnBiasY: -0.05, fx: 'star',
  },
  blush: {
    eyeOpenL: 0.0, eyeOpenR: 0.0, eyeSmileL: 1.0, eyeSmileR: 1.0, pupilScale: 1.0,
    browYL: -1.8, browYR: -1.8, browTiltL: 0.35, browTiltR: 0.35,
    blush: 0.92, sparkle: 0.0,
    mouthOpen: 0.0, mouthSmile: 0.65, mouthWidth: 0.88, mouthCat: 1.0, mouthRound: 0.0,
    headRot: -5.0, headY: 3.4, turnBiasX: -0.16, turnBiasY: 0.14, fx: 'heart',
  },
  surprise: {
    eyeOpenL: 1.15, eyeOpenR: 1.15, eyeSmileL: 0.0, eyeSmileR: 0.0, pupilScale: 0.92,
    browYL: -7.2, browYR: -7.2, browTiltL: 0.2, browTiltR: 0.2,
    blush: 0.22, sparkle: 0.95,
    mouthOpen: 0.66, mouthSmile: -0.05, mouthWidth: 0.56, mouthCat: 0.0, mouthRound: 1.0,
    headRot: 2.2, headY: -5.5, turnBiasX: 0.0, turnBiasY: -0.16, fx: 'bang',
  },
  happy: {
    eyeOpenL: 0.0, eyeOpenR: 0.0, eyeSmileL: 1.0, eyeSmileR: 1.0, pupilScale: 1.06,
    browYL: -4.0, browYR: -4.0, browTiltL: 0.12, browTiltR: 0.12,
    blush: 0.62, sparkle: 0.9,
    mouthOpen: 0.76, mouthSmile: 1.0, mouthWidth: 1.16, mouthCat: 0.0, mouthRound: 0.0,
    headRot: -2.6, headY: -4.2, turnBiasX: 0.06, turnBiasY: -0.08, fx: 'star',
  },
  done: {
    eyeOpenL: 0.0, eyeOpenR: 0.0, eyeSmileL: 1.0, eyeSmileR: 1.0, pupilScale: 1.06,
    browYL: -4.0, browYR: -4.0, browTiltL: 0.12, browTiltR: 0.12,
    blush: 0.58, sparkle: 0.9,
    mouthOpen: 0.72, mouthSmile: 1.0, mouthWidth: 1.14, mouthCat: 0.0, mouthRound: 0.0,
    headRot: -2.4, headY: -4.0, turnBiasX: 0.05, turnBiasY: -0.08, fx: 'star',
  },
  attention: {
    eyeOpenL: 1.14, eyeOpenR: 1.14, eyeSmileL: 0.0, eyeSmileR: 0.0, pupilScale: 0.93,
    browYL: -6.8, browYR: -6.8, browTiltL: 0.22, browTiltR: 0.22,
    blush: 0.18, sparkle: 0.9,
    mouthOpen: 0.58, mouthSmile: -0.06, mouthWidth: 0.58, mouthCat: 0.0, mouthRound: 1.0,
    headRot: 2.0, headY: -4.8, turnBiasX: 0.0, turnBiasY: -0.14, fx: 'bang',
  },
  thinking: {
    eyeOpenL: 0.78, eyeOpenR: 0.90, eyeSmileL: 0.0, eyeSmileR: 0.0, pupilScale: 0.98,
    browYL: 2.4, browYR: -2.6, browTiltL: -0.32, browTiltR: 0.22,
    blush: 0.0, sparkle: 0.0,
    mouthOpen: 0.0, mouthSmile: -0.14, mouthWidth: 0.78, mouthCat: 0.0, mouthRound: 0.0,
    headRot: -5.6, headY: 1.4, turnBiasX: 0.40, turnBiasY: -0.34, fx: null,
  },
  speaking: {
    eyeOpenL: 1.0, eyeOpenR: 1.0, eyeSmileL: 0.05, eyeSmileR: 0.05, pupilScale: 1.02,
    browYL: -1.0, browYR: -1.0, browTiltL: 0.06, browTiltR: 0.06,
    blush: 0.16, sparkle: 0.32,
    mouthOpen: 0.34, mouthSmile: 0.45, mouthWidth: 0.98, mouthCat: 0.0, mouthRound: 0.25,
    headRot: 0, headY: 0, turnBiasX: 0, turnBiasY: 0, fx: null,
  },
  sleeping: {
    eyeOpenL: 0.0, eyeOpenR: 0.0, eyeSmileL: 0.0, eyeSmileR: 0.0, pupilScale: 1.0,
    browYL: 3.0, browYR: 3.0, browTiltL: 0.22, browTiltR: 0.22,
    blush: 0.24, sparkle: 0.0,
    mouthOpen: 0.12, mouthSmile: 0.06, mouthWidth: 0.58, mouthCat: 0.0, mouthRound: 0.9,
    headRot: -6.6, headY: 8.2, turnBiasX: -0.14, turnBiasY: 0.34, fx: 'sleep',
  },
}

const LOCAL_NAP_MS = 120_000
const DROWSY_MS = 3_000
const CLICK_HOLD_MS = 2_300

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

class Spring {
  v: number
  vel = 0
  t: number
  k: number
  d: number

  constructor(val = 0, stiffness = 120, damping = 16) {
    this.v = val
    this.t = val
    this.k = stiffness
    this.d = damping
  }

  step(dt: number) {
    const f = (this.t - this.v) * this.k - this.vel * this.d
    this.vel += f * dt
    this.v += this.vel * dt
    return this.v
  }

  snap(val: number) {
    this.v = val
    this.t = val
    this.vel = 0
  }

  impulse(dv: number) {
    this.vel += dv
  }
}

interface RigRefs {
  bodyGroup: SVGGElement | null
  neckCastShadow: SVGEllipseElement | null
  headGroup: SVGGElement | null
  backCoreGroup: SVGGElement | null
  hairLGroup: SVGGElement | null
  hairRGroup: SVGGElement | null
  earsGroup: SVGGElement | null
  faceBaseGroup: SVGGElement | null
  featuresGroup: SVGGElement | null
  crownGroup: SVGGElement | null
  bangsGroup: SVGGElement | null
  blushL: SVGEllipseElement | null
  blushR: SVGEllipseElement | null
  cheekHatchesL: SVGGElement | null
  cheekHatchesR: SVGGElement | null
  clipPathL: SVGPathElement | null
  clipPathR: SVGPathElement | null
  irisLWrap: SVGGElement | null
  irisRWrap: SVGGElement | null
  sparkleL: SVGCircleElement | null
  sparkleR: SVGCircleElement | null
  realUpperL: SVGGElement | null
  realUpperR: SVGGElement | null
  realLowerL: SVGGElement | null
  realLowerR: SVGGElement | null
  closedEyeL: SVGGElement | null
  closedEyeR: SVGGElement | null
  closedArcL: SVGPathElement | null
  closedArcR: SVGPathElement | null
  closedWingsL: SVGPathElement | null
  closedWingsR: SVGPathElement | null
  browL: SVGPathElement | null
  browR: SVGPathElement | null
  mouthFill: SVGPathElement | null
  mouthTongue: SVGPathElement | null
  mouthTeeth: SVGPathElement | null
  mouthStroke: SVGPathElement | null
  mouthLowerTick: SVGPathElement | null
  fxHeart: SVGGElement | null
  fxStar: SVGGElement | null
  fxBang: SVGGElement | null
  fxSleep: SVGGElement | null
  sleepZ1: SVGTextElement | null
  sleepZ2: SVGTextElement | null
  sleepZ3: SVGTextElement | null
}

function createSprings() {
  return {
    headRot: new Spring(0, 88, 13.5),
    headX: new Spring(0, 92, 14),
    headY: new Spring(0, 100, 14.5),
    turnX: new Spring(0, 84, 13.5),
    turnY: new Spring(0, 84, 13.5),
    bodyRot: new Spring(0, 56, 12.5),
    bodyX: new Spring(0, 60, 13),
    bodyY: new Spring(0, 70, 13.5),
    hairL: new Spring(0, 48, 6.4),
    hairR: new Spring(0, 48, 6.4),
    bangsSwing: new Spring(0, 78, 8.8),
    bangsY: new Spring(0, 95, 10.5),
    gazeX: new Spring(0, 230, 21),
    gazeY: new Spring(0, 230, 21),
    pupilScale: new Spring(1, 150, 16),
    eyeOpenL: new Spring(1, 190, 20),
    eyeOpenR: new Spring(1, 190, 20),
    eyeSmileL: new Spring(0, 145, 16),
    eyeSmileR: new Spring(0, 145, 16),
    browYL: new Spring(0, 125, 15),
    browYR: new Spring(0, 125, 15),
    browTiltL: new Spring(0, 125, 15),
    browTiltR: new Spring(0, 125, 15),
    blush: new Spring(0, 65, 12),
    sparkle: new Spring(0, 95, 13),
    mouthOpen: new Spring(0, 210, 19),
    mouthSmile: new Spring(0.22, 140, 15),
    mouthWidth: new Spring(1.0, 155, 17),
    mouthCat: new Spring(0, 140, 16),
    mouthRound: new Spring(0, 175, 18),
    fxHeart: new Spring(0, 170, 12),
    fxStar: new Spring(0, 170, 12),
    fxBang: new Spring(0, 220, 12),
    fxSleep: new Spring(0, 55, 11),
  }
}

function renderEye(
  refs: RigRefs,
  side: 'L' | 'R',
  openRaw: number,
  smileAmt: number,
  gazeX: number,
  gazeY: number,
  pupilScale: number,
  sparkleAmt: number,
) {
  const isLeft = side === 'L'
  const cx = isLeft ? 232 : 332
  const outerX = isLeft ? 196 : 368
  const innerX = isLeft ? 255 : 309
  const dir = isLeft ? -1 : 1

  const open = clamp(openRaw, 0, 1.2)
  const smile = clamp(smileAmt, 0, 1)

  const closedMidY = lerp(229.5, 217.5, smile)
  const topY = lerp(closedMidY, lerp(205.0, 198.5, clamp((open - 1.0) / 0.2, 0, 1)), clamp(open, 0, 1))
  const botY = lerp(closedMidY + 1, 243.5, clamp(open, 0, 1))

  const clipEl = isLeft ? refs.clipPathL : refs.clipPathR
  if (clipEl) {
    if (open < 0.06) {
      clipEl.setAttribute('d', `M${cx} ${closedMidY} L${cx} ${closedMidY} Z`)
    } else {
      const outerY = lerp(closedMidY, 219.5, clamp(open, 0, 1))
      const innerY = lerp(closedMidY, 219.5, clamp(open, 0, 1))
      const topCtrl = topY - 12.0 * clamp(open, 0, 1.15)
      const botCtrl = botY + 8.0 * clamp(open, 0, 1.1)
      clipEl.setAttribute(
        'd',
        `M${outerX} ${outerY.toFixed(1)} Q${cx} ${topCtrl.toFixed(1)} ${innerX} ${innerY.toFixed(1)} ` +
        `Q${cx} ${botCtrl.toFixed(1)} ${outerX} ${outerY.toFixed(1)} Z`,
      )
    }
  }

  const irisWrap = isLeft ? refs.irisLWrap : refs.irisRWrap
  irisWrap?.setAttribute(
    'transform',
    `translate(${gazeX.toFixed(2)}, ${gazeY.toFixed(2)}) ` +
    `translate(${cx}, 224.5) scale(${pupilScale.toFixed(3)}) translate(${-cx}, -224.5)`,
  )
  ;(isLeft ? refs.sparkleL : refs.sparkleR)?.setAttribute('opacity', (sparkleAmt * clamp(open, 0, 1)).toFixed(2))

  const upperEl = isLeft ? refs.realUpperL : refs.realUpperR
  const lowerEl = isLeft ? refs.realLowerL : refs.realLowerR
  const lashDrop = (1.0 - clamp(open, 0, 1)) * (smile > 0.3 ? 12.0 : 19.5) - Math.max(0, open - 1.0) * 14.0
  const lashScaleY = lerp(0.58, 1.0, clamp(open, 0, 1)) + Math.max(0, open - 1.0) * 0.28
  const realUpperOp = clamp((open - 0.10) / 0.26, 0, 1)
  const realLowerOp = clamp((open - 0.20) / 0.35, 0, 1)

  upperEl?.setAttribute(
    'transform',
    `translate(0, ${lashDrop.toFixed(2)}) translate(${cx}, 212) scale(1, ${lashScaleY.toFixed(3)}) translate(${-cx}, -212)`,
  )
  upperEl?.setAttribute('opacity', realUpperOp.toFixed(3))
  lowerEl?.setAttribute('opacity', realLowerOp.toFixed(3))

  const closedOp = clamp((0.32 - open) / 0.24, 0, 1)
  const closedGroup = isLeft ? refs.closedEyeL : refs.closedEyeR
  closedGroup?.setAttribute('opacity', closedOp.toFixed(3))

  if (closedOp > 0.01) {
    const cOuterX = cx + dir * 27
    const cInnerX = cx - dir * 21
    const cornerY = lerp(227.5, 224.5, smile)
    const ctrlY = lerp(236.0, 206.5, smile)
    ;(isLeft ? refs.closedArcL : refs.closedArcR)?.setAttribute(
      'd',
      `M${cOuterX} ${cornerY.toFixed(1)} Q${cx} ${ctrlY.toFixed(1)} ${cInnerX} ${(cornerY + 0.5).toFixed(1)}`,
    )
    const wLift = lerp(3.5, -5.5, smile)
    const w2Lift = lerp(1.2, -9.0, smile)
    ;(isLeft ? refs.closedWingsL : refs.closedWingsR)?.setAttribute(
      'd',
      `M${(cOuterX - dir * 1).toFixed(1)} ${(cornerY - 0.5).toFixed(1)} L${(cOuterX + dir * 7.5).toFixed(1)} ${(cornerY + wLift).toFixed(1)} ` +
      `M${(cOuterX - dir * 6).toFixed(1)} ${(cornerY - 2.5).toFixed(1)} L${(cOuterX + dir * 2.5).toFixed(1)} ${(cornerY + w2Lift).toFixed(1)}`,
    )
  }
}

function renderBrow(refs: RigRefs, side: 'L' | 'R', dy: number, tilt: number) {
  const isLeft = side === 'L'
  const x0 = isLeft ? 204 : 313
  const xm = isLeft ? 228 : 337
  const x1 = isLeft ? 250 : 359
  const baseY = 186 + dy
  const innerLift = -tilt * 6.5
  const outerLift = tilt * 3.5
  const y0 = baseY + (isLeft ? outerLift : innerLift)
  const y1 = baseY + (isLeft ? innerLift : outerLift)
  const ym = (y0 + y1) * 0.5 - 3.2
  ;(isLeft ? refs.browL : refs.browR)?.setAttribute(
    'd',
    `M${x0} ${y0.toFixed(1)} Q${xm} ${ym.toFixed(1)} ${x1} ${y1.toFixed(1)}`,
  )
}

function renderMouth(refs: RigRefs, open: number, smile: number, width: number, cat: number, round: number) {
  const cx = 283
  const cy = 291
  const o = clamp(open, 0, 1)
  const w = 15.5 * clamp(width, 0.45, 1.35)

  if (o < 0.05) {
    refs.mouthFill?.setAttribute('opacity', '0')
    refs.mouthTongue?.setAttribute('opacity', '0')
    refs.mouthTeeth?.setAttribute('opacity', '0')
    const xL = cx - w
    const xR = cx + w
    const cornerY = cy - smile * 4.4
    const midY = cy + smile * 3.2
    if (cat > 0.08) {
      const dip = lerp(midY, cy + 5.6, cat)
      const peak = lerp(midY, cy - 1.8, cat)
      refs.mouthStroke?.setAttribute(
        'd',
        `M${xL.toFixed(1)} ${cornerY.toFixed(1)} ` +
        `Q${(cx - w * 0.5).toFixed(1)} ${dip.toFixed(1)} ${cx} ${peak.toFixed(1)} ` +
        `Q${(cx + w * 0.5).toFixed(1)} ${dip.toFixed(1)} ${xR.toFixed(1)} ${cornerY.toFixed(1)}`,
      )
    } else {
      refs.mouthStroke?.setAttribute(
        'd',
        `M${xL.toFixed(1)} ${cornerY.toFixed(1)} Q${cx} ${midY.toFixed(1)} ${xR.toFixed(1)} ${cornerY.toFixed(1)}`,
      )
    }
    const tickOp = clamp(1 - cat * 0.9 - Math.max(0, smile - 0.5) * 1.1, 0, 1)
    refs.mouthLowerTick?.setAttribute('d', `M${cx - 3.5} ${cy + 11.2} Q${cx} ${cy + 12.1} ${cx + 3.5} ${cy + 11.2}`)
    refs.mouthLowerTick?.setAttribute('opacity', tickOp.toFixed(2))
    return
  }

  const rw = lerp(w * 1.05, 7.6, round)
  const topY = cy - lerp(2.5, 3.8, round) - smile * 1.8
  const botY = cy + 2.0 + o * lerp(15.5, 13.5, round)
  const cornerY = lerp(topY + 1.8, (topY + botY) * 0.5, round * 0.85)
  const xL = cx - rw
  const xR = cx + rw
  const topCtrlY = lerp(topY + smile * 2.0, topY - 3.0, round)
  const botCtrlY = botY + lerp(4.0, 2.4, round)

  const d =
    `M${xL.toFixed(1)} ${cornerY.toFixed(1)} ` +
    `Q${cx} ${topCtrlY.toFixed(1)} ${xR.toFixed(1)} ${cornerY.toFixed(1)} ` +
    `Q${cx} ${botCtrlY.toFixed(1)} ${xL.toFixed(1)} ${cornerY.toFixed(1)} Z`

  refs.mouthFill?.setAttribute('d', d)
  refs.mouthFill?.setAttribute('opacity', clamp(o * 2.4, 0, 1).toFixed(2))
  refs.mouthStroke?.setAttribute('d', d)

  const tOp = clamp((o - 0.25) * 2.0, 0, 0.9)
  const tY = lerp(botY, (topY + botY) * 0.54, 0.55)
  refs.mouthTongue?.setAttribute(
    'd',
    `M${(cx - rw * 0.58).toFixed(1)} ${(botY - 1.2).toFixed(1)} ` +
    `Q${cx} ${(tY - 3.5).toFixed(1)} ${(cx + rw * 0.58).toFixed(1)} ${(botY - 1.2).toFixed(1)} ` +
    `Q${cx} ${(botCtrlY - 1.5).toFixed(1)} ${(cx - rw * 0.58).toFixed(1)} ${(botY - 1.2).toFixed(1)} Z`,
  )
  refs.mouthTongue?.setAttribute('opacity', tOp.toFixed(2))

  const teethOp = clamp((smile - 0.45) * 1.8 * o * (1 - round), 0, 0.92)
  refs.mouthTeeth?.setAttribute(
    'd',
    `M${(xL + 3).toFixed(1)} ${(cornerY + 0.5).toFixed(1)} ` +
    `Q${cx} ${(topCtrlY + 0.5).toFixed(1)} ${(xR - 3).toFixed(1)} ${(cornerY + 0.5).toFixed(1)} ` +
    `L${(xR - 4.5).toFixed(1)} ${(cornerY + 3.8).toFixed(1)} ` +
    `Q${cx} ${(topCtrlY + 4.4).toFixed(1)} ${(xL + 4.5).toFixed(1)} ${(cornerY + 3.8).toFixed(1)} Z`,
  )
  refs.mouthTeeth?.setAttribute('opacity', teethOp.toFixed(2))
  refs.mouthLowerTick?.setAttribute('opacity', '0')
}

function paintRig(
  refs: RigRefs,
  v: {
    bodyX: number; bodyY: number; bodyRot: number; breathScaleY: number
    headX: number; headY: number; headRot: number
    turnX: number; turnY: number
    hairL: number; hairR: number; bangsSwing: number; bangsY: number
    gazeX: number; gazeY: number; pupilScale: number
    eyeOpenL: number; eyeOpenR: number; eyeSmileL: number; eyeSmileR: number
    browYL: number; browYR: number; browTiltL: number; browTiltR: number
    blush: number; sparkle: number
    mouthOpen: number; mouthSmile: number; mouthWidth: number; mouthCat: number; mouthRound: number
    fxHeart: number; fxStar: number; fxBang: number; fxSleep: number
    elapsed: number
  },
) {
  refs.bodyGroup?.setAttribute(
    'transform',
    `translate(${v.bodyX.toFixed(2)}, ${v.bodyY.toFixed(2)}) ` +
    `translate(282, 480) rotate(${v.bodyRot.toFixed(2)}) scale(1, ${v.breathScaleY.toFixed(4)}) translate(-282, -480)`,
  )
  refs.neckCastShadow?.setAttribute('cx', (283 + v.headX * 0.72).toFixed(1))
  refs.neckCastShadow?.setAttribute('cy', (340 + v.headY * 0.65).toFixed(1))

  refs.headGroup?.setAttribute(
    'transform',
    `translate(${v.headX.toFixed(2)}, ${v.headY.toFixed(2)}) ` +
    `translate(282, 336) rotate(${v.headRot.toFixed(2)}) translate(-282, -336)`,
  )
  refs.backCoreGroup?.setAttribute('transform', `translate(${(-v.turnX * 1.4).toFixed(2)}, ${(-v.turnY * 0.8).toFixed(2)})`)
  refs.hairLGroup?.setAttribute(
    'transform',
    `translate(${(-v.turnX * 1.5).toFixed(2)}, ${(-v.turnY * 0.6).toFixed(2)}) ` +
    `translate(166, 194) rotate(${v.hairL.toFixed(2)}) translate(-166, -194)`,
  )
  refs.hairRGroup?.setAttribute(
    'transform',
    `translate(${(-v.turnX * 1.5).toFixed(2)}, ${(-v.turnY * 0.6).toFixed(2)}) ` +
    `translate(398, 194) rotate(${v.hairR.toFixed(2)}) translate(-398, -194)`,
  )
  refs.earsGroup?.setAttribute('transform', `translate(${(-v.turnX * 2.6).toFixed(2)}, ${(-v.turnY * 1.0).toFixed(2)})`)
  refs.faceBaseGroup?.setAttribute('transform', `translate(${(v.turnX * 0.8).toFixed(2)}, ${(v.turnY * 0.6).toFixed(2)})`)
  refs.featuresGroup?.setAttribute('transform', `translate(${(v.turnX * 3.5).toFixed(2)}, ${(v.turnY * 2.4).toFixed(2)})`)
  refs.crownGroup?.setAttribute('transform', `translate(${(v.turnX * 1.1).toFixed(2)}, ${(v.turnY * 0.5).toFixed(2)})`)
  refs.bangsGroup?.setAttribute(
    'transform',
    `translate(${(v.turnX * 4.4).toFixed(2)}, ${(v.turnY * 2.5 + v.bangsY).toFixed(2)}) ` +
    `translate(282, 126) rotate(${v.bangsSwing.toFixed(2)}) translate(-282, -126)`,
  )

  refs.blushL?.setAttribute('opacity', v.blush.toFixed(2))
  refs.blushR?.setAttribute('opacity', v.blush.toFixed(2))
  const hatchColor = v.blush > 0.25 ? '#DC5C72' : '#7A7A80'
  const hatchOp = lerp(0.44, 0.92, v.blush).toFixed(2)
  refs.cheekHatchesL?.setAttribute('stroke', hatchColor)
  refs.cheekHatchesR?.setAttribute('stroke', hatchColor)
  refs.cheekHatchesL?.setAttribute('opacity', hatchOp)
  refs.cheekHatchesR?.setAttribute('opacity', hatchOp)

  renderEye(refs, 'L', v.eyeOpenL, v.eyeSmileL, v.gazeX, v.gazeY, v.pupilScale, v.sparkle)
  renderEye(refs, 'R', v.eyeOpenR, v.eyeSmileR, v.gazeX, v.gazeY, v.pupilScale, v.sparkle)
  renderBrow(refs, 'L', v.browYL, v.browTiltL)
  renderBrow(refs, 'R', v.browYR, v.browTiltR)
  renderMouth(refs, v.mouthOpen, v.mouthSmile, v.mouthWidth, v.mouthCat, v.mouthRound)

  const bob = Math.sin(v.elapsed * 4.2) * 3.2
  refs.fxHeart?.setAttribute('transform', `translate(114, ${(116 + bob).toFixed(1)}) scale(${v.fxHeart.toFixed(3)}) rotate(${(-8 + bob * 1.2).toFixed(1)})`)
  refs.fxHeart?.setAttribute('opacity', clamp(v.fxHeart, 0, 1).toFixed(2))
  refs.fxStar?.setAttribute('transform', `translate(456, ${(94 - bob).toFixed(1)}) scale(${v.fxStar.toFixed(3)}) rotate(${(v.elapsed * 22).toFixed(1)})`)
  refs.fxStar?.setAttribute('opacity', clamp(v.fxStar, 0, 1).toFixed(2))
  refs.fxBang?.setAttribute('transform', `translate(116, ${(108 + bob * 0.7).toFixed(1)}) scale(${v.fxBang.toFixed(3)}) rotate(-12)`)
  refs.fxBang?.setAttribute('opacity', clamp(v.fxBang, 0, 1).toFixed(2))

  refs.fxSleep?.setAttribute('opacity', clamp(v.fxSleep, 0, 1).toFixed(2))
  if (v.fxSleep > 0.01) {
    const animZ = (node: SVGTextElement | null, ph: number) => {
      if (!node) return
      const op = Math.sin(ph * Math.PI)
      const dx = Math.sin(ph * Math.PI * 2) * 5 + ph * 14
      const dy = -ph * 36
      node.setAttribute('transform', `translate(${dx.toFixed(1)}, ${dy.toFixed(1)})`)
      node.setAttribute('opacity', op.toFixed(2))
    }
    animZ(refs.sleepZ1, (v.elapsed * 0.34) % 1)
    animZ(refs.sleepZ2, (v.elapsed * 0.34 + 0.33) % 1)
    animZ(refs.sleepZ3, (v.elapsed * 0.34 + 0.66) % 1)
  }
}

function LayerImg({ layer }: { layer: Live2DLayer }) {
  return <image href={layer.src} x={layer.x} y={layer.y} width={layer.w} height={layer.h} preserveAspectRatio="none" />
}

export function Portrait({ frame, pointerRef }: {
  frame: CompanionFrame
  pointerRef?: { current: PortraitPointer }
}) {
  const id = useId()
  const refs = useRef<RigRefs>({
    bodyGroup: null, neckCastShadow: null, headGroup: null, backCoreGroup: null,
    hairLGroup: null, hairRGroup: null, earsGroup: null, faceBaseGroup: null,
    featuresGroup: null, crownGroup: null, bangsGroup: null,
    blushL: null, blushR: null, cheekHatchesL: null, cheekHatchesR: null,
    clipPathL: null, clipPathR: null, irisLWrap: null, irisRWrap: null,
    sparkleL: null, sparkleR: null, realUpperL: null, realUpperR: null,
    realLowerL: null, realLowerR: null, closedEyeL: null, closedEyeR: null,
    closedArcL: null, closedArcR: null, closedWingsL: null, closedWingsR: null,
    browL: null, browR: null,
    mouthFill: null, mouthTongue: null, mouthTeeth: null, mouthStroke: null, mouthLowerTick: null,
    fxHeart: null, fxStar: null, fxBang: null, fxSleep: null,
    sleepZ1: null, sleepZ2: null, sleepZ3: null,
  })

  const state = useRef({
    springs: createSprings(),
    lastElapsedMs: 0,
    elapsed: 0,
    prevClick: frame.click,
    prevActivity: frame.activity,
    clickMood: null as ClickMood | null,
    clickUntil: 0,
    lastActiveMs: Date.now(),
    localNap: false,
    blinkTimer: 2.6,
    blinkPhase: 0 as 0 | 1 | 2,
    blinkVal: 1.0,
    doubleBlink: false,
    microTimer: 2.0,
    microX: 0,
    microY: 0,
  })

  const latestFrame = useRef(frame)
  latestFrame.current = frame

  // Track click reactions & activity transitions with physical spring impulses
  useEffect(() => {
    const st = state.current
    const now = Date.now()
    if (frame.activity !== st.prevActivity) {
      const wasSleeping = st.prevActivity === 'sleeping' || st.localNap
      st.prevActivity = frame.activity
      if (frame.activity !== 'sleeping') {
        st.lastActiveMs = now
        st.localNap = false
      }
      if (wasSleeping && frame.activity !== 'sleeping') {
        st.springs.headY.impulse(-60)
        st.springs.headRot.impulse(26)
        st.springs.hairL.impulse(-18)
        st.springs.hairR.impulse(18)
      } else if (frame.activity === 'done') {
        st.springs.headY.impulse(-75)
        st.springs.bodyY.impulse(-22)
        st.springs.headRot.impulse(-24)
        st.springs.hairL.impulse(24)
        st.springs.hairR.impulse(-24)
      } else if (frame.activity === 'attention') {
        st.springs.headY.impulse(-82)
        st.springs.bodyY.impulse(-20)
        st.springs.hairL.impulse(-32)
        st.springs.hairR.impulse(32)
      } else if (frame.activity === 'thinking') {
        st.springs.headRot.impulse(-28)
      }
    }

    if (frame.click !== st.prevClick) {
      st.prevClick = frame.click
      st.lastActiveMs = now
      if (frame.click > 0 && frame.motion === 'full') {
        if (st.localNap) {
          // Clicking during a local nap wakes her up gently!
          st.localNap = false
          st.clickMood = null
          st.springs.headY.impulse(-62)
          st.springs.headRot.impulse(24)
          st.blinkPhase = 1
        } else {
          const mood = clickMoods[(frame.click - 1) % clickMoods.length]
          st.clickMood = mood
          st.clickUntil = now + CLICK_HOLD_MS
          if (mood === 'wink') {
            st.springs.headRot.impulse(40)
            st.springs.headY.impulse(-32)
            st.springs.hairL.impulse(-22)
            st.springs.hairR.impulse(-16)
          } else if (mood === 'blush') {
            st.springs.headRot.impulse(-32)
            st.springs.headY.impulse(28)
            st.springs.hairL.impulse(20)
            st.springs.hairR.impulse(16)
          } else if (mood === 'surprise') {
            st.springs.headY.impulse(-88)
            st.springs.bodyY.impulse(-22)
            st.springs.hairL.impulse(-36)
            st.springs.hairR.impulse(36)
            st.springs.bangsY.impulse(-38)
          } else {
            st.springs.headY.impulse(-75)
            st.springs.bodyY.impulse(-24)
            st.springs.headRot.impulse(-26)
            st.springs.hairL.impulse(26)
            st.springs.hairR.impulse(-26)
          }
        }
      }
    }
  }, [frame.activity, frame.click, frame.motion])

  // Static paint for initial render, paused state, reduced motion, or motion off
  useLayoutEffect(() => {
    if (frame.running && frame.motion === 'full') return
    const p = PRESETS[frame.activity] ?? PRESETS.idle
    paintRig(refs.current, {
      bodyX: 0, bodyY: 0, bodyRot: p.headRot * 0.25, breathScaleY: 1,
      headX: 0, headY: p.headY, headRot: p.headRot,
      turnX: p.turnBiasX, turnY: p.turnBiasY,
      hairL: -p.headRot * 0.45, hairR: -p.headRot * 0.45, bangsSwing: 0, bangsY: 0,
      gazeX: p.turnBiasX * 5.5, gazeY: p.turnBiasY * 4.0, pupilScale: p.pupilScale,
      eyeOpenL: p.eyeOpenL, eyeOpenR: p.eyeOpenR, eyeSmileL: p.eyeSmileL, eyeSmileR: p.eyeSmileR,
      browYL: p.browYL, browYR: p.browYR, browTiltL: p.browTiltL, browTiltR: p.browTiltR,
      blush: p.blush, sparkle: p.sparkle,
      mouthOpen: p.mouthOpen, mouthSmile: p.mouthSmile, mouthWidth: p.mouthWidth,
      mouthCat: p.mouthCat, mouthRound: p.mouthRound,
      fxHeart: p.fx === 'heart' ? 1 : 0, fxStar: p.fx === 'star' ? 1 : 0,
      fxBang: p.fx === 'bang' ? 1 : 0, fxSleep: p.fx === 'sleep' ? 1 : 0,
      elapsed: 0.4,
    })
  }, [frame.activity, frame.motion, frame.running])

  // 60fps spring-physics loop via shared Blueline motion scheduler (pauses on hide/blur/reduced/off!)
  useEffect(() => {
    if (!frame.running || frame.motion !== 'full') return
    const st = state.current
    st.lastElapsedMs = 0

    return scheduleMotion((elapsedMs) => {
      const dt = st.lastElapsedMs === 0 ? 1 / 60 : clamp((elapsedMs - st.lastElapsedMs) / 1000, 0.001, 0.033)
      st.lastElapsedMs = elapsedMs
      st.elapsed += dt

      const cur = latestFrame.current
      const now = Date.now()
      const ptr = pointerRef?.current

      if (ptr && ptr.lastMove > st.lastActiveMs) {
        st.lastActiveMs = ptr.lastMove
        if (st.localNap) {
          st.localNap = false
          st.springs.headY.impulse(-58)
          st.springs.headRot.impulse(22)
        }
      }

      if (st.clickMood && now >= st.clickUntil) st.clickMood = null

      // Gentle local auto-nap when completely quiet in idle for 2 minutes
      let drowsy = 0
      if (cur.activity === 'idle' && !st.clickMood) {
        const idleMs = now - st.lastActiveMs
        if (idleMs >= LOCAL_NAP_MS) {
          st.localNap = true
        } else if (idleMs > LOCAL_NAP_MS - DROWSY_MS) {
          drowsy = clamp((idleMs - (LOCAL_NAP_MS - DROWSY_MS)) / DROWSY_MS, 0, 1)
        }
      } else {
        st.localNap = false
      }

      const activeMode: RigMode = st.clickMood ?? (st.localNap ? 'sleeping' : cur.activity)
      const p = PRESETS[activeMode] ?? PRESETS.idle
      const isSleeping = activeMode === 'sleeping'
      const S = st.springs
      const t = st.elapsed

      const breath = isSleeping ? Math.sin(t * 1.12) : Math.sin(t * 1.52)
      const breathSlow = Math.sin(t * 0.72)

      st.microTimer -= dt
      if (st.microTimer <= 0) {
        st.microTimer = 1.8 + Math.random() * 2.8
        if (Math.random() < 0.44) {
          st.microX = 0
          st.microY = 0
        } else {
          st.microX = (Math.random() - 0.5) * 0.48
          st.microY = (Math.random() - 0.5) * 0.30
        }
      }

      st.blinkTimer -= dt
      if (st.blinkTimer <= 0 && st.blinkPhase === 0 && !isSleeping) {
        st.blinkTimer = 2.8 + Math.random() * 3.4
        st.blinkPhase = 1
        st.doubleBlink = Math.random() < 0.22
      }
      if (st.blinkPhase === 1) {
        st.blinkVal -= dt * 16.0
        if (st.blinkVal <= 0) {
          st.blinkVal = 0
          st.blinkPhase = 2
        }
      } else if (st.blinkPhase === 2) {
        st.blinkVal += dt * 9.2
        if (st.blinkVal >= 1) {
          st.blinkVal = 1
          st.blinkPhase = 0
          if (st.doubleBlink) {
            st.doubleBlink = false
            st.blinkTimer = 0.11
          }
        }
      }

      const mouseFresh = !isSleeping && Boolean(ptr && ptr.active && now - ptr.lastMove < 4500)
      const lookX = isSleeping
        ? p.turnBiasX
        : clamp((mouseFresh && ptr ? ptr.nx * 0.88 : st.microX * 0.55) + p.turnBiasX, -1, 1)
      const lookY = isSleeping
        ? p.turnBiasY
        : clamp((mouseFresh && ptr ? ptr.ny * 0.82 : st.microY * 0.45) + p.turnBiasY, -1, 1)

      let talkOpen = 0
      let talkWidth = 0
      let talkRound = 0
      let talkHeadRot = 0
      let talkHeadY = 0
      if (activeMode === 'speaking') {
        const pace = cur.rate > 0 ? clamp(0.85 + cur.rate / 55, 0.85, 1.45) : 1.0
        const syll = Math.max(
          0,
          Math.sin(t * 12.0 * pace) * 0.55 + Math.sin(t * 19.4 * pace) * 0.32 + Math.sin(t * 6.6 * pace) * 0.25 + 0.18,
        )
        talkOpen = clamp(syll * 0.72, 0.04, 0.78)
        talkWidth = Math.sin(t * 8.2 * pace) * 0.16
        talkRound = clamp(0.25 + Math.sin(t * 5.8 * pace) * 0.35, 0, 0.75)
        talkHeadRot = Math.sin(t * 2.4) * 2.2
        talkHeadY = Math.sin(t * 4.8) * 1.8
      }

      const sleepNodY = isSleeping ? breath * 2.5 : 0
      const sleepNodRot = isSleeping ? Math.sin(t * 0.56) * 1.4 : 0
      const idleSway = isSleeping ? 0 : Math.sin(t * 0.92) * 1.05

      S.headRot.t = p.headRot + (isSleeping ? sleepNodRot : lookX * 5.2) + idleSway + talkHeadRot - drowsy * 3.4
      S.headX.t = (isSleeping ? -1.8 : lookX * 5.2) + breathSlow * 0.8
      S.headY.t = p.headY + (isSleeping ? sleepNodY : lookY * 4.2 - breath * 1.5) + talkHeadY + drowsy * 4.4
      S.turnX.t = lookX
      S.turnY.t = lookY + drowsy * 0.22

      S.bodyRot.t = S.headRot.t * 0.26 + idleSway * 0.22
      S.bodyX.t = S.headX.t * 0.24
      S.bodyY.t = S.headY.t * 0.18 - breath * (isSleeping ? 2.3 : 1.6)

      S.gazeX.t = lookX * 6.4
      S.gazeY.t = lookY * 4.2
      S.pupilScale.t = p.pupilScale

      const headRot = S.headRot.step(dt)
      const headX = S.headX.step(dt)
      const headY = S.headY.step(dt)
      const turnX = S.turnX.step(dt)
      const turnY = S.turnY.step(dt)
      const bodyRot = S.bodyRot.step(dt)
      const bodyX = S.bodyX.step(dt)
      const bodyY = S.bodyY.step(dt)
      const gazeX = S.gazeX.step(dt)
      const gazeY = S.gazeY.step(dt)
      const pupilScale = S.pupilScale.step(dt)

      const hairGravity = -headRot * 0.50
      const hairInertia = -S.headRot.vel * 0.082 - S.headX.vel * 0.055
      const hairBreeze = isSleeping ? Math.sin(t * 1.12) * 0.35 : Math.sin(t * 1.9) * 0.52
      S.hairL.t = clamp(hairGravity + hairInertia + hairBreeze, -8.0, 8.0)
      S.hairR.t = clamp(hairGravity + hairInertia - hairBreeze * 0.7, -8.0, 8.0)
      const hairL = S.hairL.step(dt)
      const hairR = S.hairR.step(dt)

      S.bangsSwing.t = clamp(-headRot * 0.20 - S.headRot.vel * 0.032, -3.2, 3.2)
      S.bangsY.t = clamp(-S.headY.vel * 0.022, -3.2, 3.2)
      const bangsSwing = S.bangsSwing.step(dt)
      const bangsY = S.bangsY.step(dt)

      S.eyeOpenL.t = p.eyeOpenL * (1 - drowsy * 0.65)
      S.eyeOpenR.t = p.eyeOpenR * (1 - drowsy * 0.65)
      S.eyeSmileL.t = p.eyeSmileL
      S.eyeSmileR.t = p.eyeSmileR
      S.browYL.t = p.browYL - lookY * 2.0 + drowsy * 2.2
      S.browYR.t = p.browYR - lookY * 2.0 + drowsy * 2.2
      S.browTiltL.t = p.browTiltL + drowsy * 0.16
      S.browTiltR.t = p.browTiltR + drowsy * 0.16
      S.blush.t = p.blush
      S.sparkle.t = p.sparkle

      const sleepMouthOpen = isSleeping ? 0.08 + (breath * 0.5 + 0.5) * 0.12 : p.mouthOpen
      S.mouthOpen.t = activeMode === 'speaking' ? talkOpen : sleepMouthOpen
      S.mouthSmile.t = p.mouthSmile
      S.mouthWidth.t = p.mouthWidth + talkWidth
      S.mouthCat.t = p.mouthCat
      S.mouthRound.t = activeMode === 'speaking' ? talkRound : p.mouthRound

      const eyeOpenL = S.eyeOpenL.step(dt) * (p.eyeOpenL > 0.2 ? st.blinkVal : 1.0)
      const eyeOpenR = S.eyeOpenR.step(dt) * (p.eyeOpenR > 0.2 ? st.blinkVal : 1.0)
      const eyeSmileL = S.eyeSmileL.step(dt)
      const eyeSmileR = S.eyeSmileR.step(dt)
      const browYL = S.browYL.step(dt)
      const browYR = S.browYR.step(dt)
      const browTiltL = S.browTiltL.step(dt)
      const browTiltR = S.browTiltR.step(dt)
      const blush = clamp(S.blush.step(dt), 0, 1)
      const sparkle = clamp(S.sparkle.step(dt), 0, 1)
      const mouthOpen = S.mouthOpen.step(dt)
      const mouthSmile = S.mouthSmile.step(dt)
      const mouthWidth = S.mouthWidth.step(dt)
      const mouthCat = S.mouthCat.step(dt)
      const mouthRound = S.mouthRound.step(dt)

      S.fxHeart.t = p.fx === 'heart' ? 1 : 0
      S.fxStar.t = p.fx === 'star' ? 1 : 0
      S.fxBang.t = p.fx === 'bang' ? 1 : 0
      S.fxSleep.t = p.fx === 'sleep' ? 1 : 0
      const fxHeart = Math.max(0, S.fxHeart.step(dt))
      const fxStar = Math.max(0, S.fxStar.step(dt))
      const fxBang = Math.max(0, S.fxBang.step(dt))
      const fxSleep = clamp(S.fxSleep.step(dt), 0, 1)

      paintRig(refs.current, {
        bodyX, bodyY, bodyRot, breathScaleY: 1 + breath * (isSleeping ? 0.011 : 0.007),
        headX, headY, headRot, turnX, turnY,
        hairL, hairR, bangsSwing, bangsY,
        gazeX, gazeY, pupilScale,
        eyeOpenL, eyeOpenR, eyeSmileL, eyeSmileR,
        browYL, browYR, browTiltL, browTiltR,
        blush, sparkle,
        mouthOpen, mouthSmile, mouthWidth, mouthCat, mouthRound,
        fxHeart, fxStar, fxBang, fxSleep,
        elapsed: t,
      })

      return true
    }, { loop: true })
  }, [frame.motion, frame.running, pointerRef])

  const clipL = id + '-clip-l'
  const clipR = id + '-clip-r'
  const blushGrad = id + '-blush'
  const neckGrad = id + '-neck'

  return <svg className="bl-companion-live2d" viewBox="48 4 468 454" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <clipPath id={clipL}>
        <path ref={n => { refs.current.clipPathL = n }} d="M196 218 Q232 194 256 218 Q232 248 196 218 Z" />
      </clipPath>
      <clipPath id={clipR}>
        <path ref={n => { refs.current.clipPathR = n }} d="M308 218 Q332 194 368 218 Q332 248 308 218 Z" />
      </clipPath>
      <radialGradient id={blushGrad} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FF6F88" stopOpacity="0.62" />
        <stop offset="62%" stopColor="#FF8CA0" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#FF8CA0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={neckGrad} cx="50%" cy="15%" r="65%">
        <stop offset="0%" stopColor="#151518" stopOpacity="0.20" />
        <stop offset="100%" stopColor="#151518" stopOpacity="0" />
      </radialGradient>
    </defs>

    <g ref={n => { refs.current.bodyGroup = n }}>
      <LayerImg layer={live2dLayers.body} />
      <ellipse ref={n => { refs.current.neckCastShadow = n }} cx="283" cy="340" rx="34" ry="18" fill={`url(#${neckGrad})`} opacity="0.52" />
    </g>

    <g ref={n => { refs.current.headGroup = n }}>
      <g ref={n => { refs.current.backCoreGroup = n }}>
        <LayerImg layer={live2dLayers.backCore} />
      </g>
      <g ref={n => { refs.current.hairLGroup = n }}>
        <LayerImg layer={live2dLayers.hairL} />
      </g>
      <g ref={n => { refs.current.hairRGroup = n }}>
        <LayerImg layer={live2dLayers.hairR} />
      </g>
      <g ref={n => { refs.current.earsGroup = n }}>
        <LayerImg layer={live2dLayers.earL} />
        <LayerImg layer={live2dLayers.earR} />
      </g>
      <g ref={n => { refs.current.faceBaseGroup = n }}>
        <LayerImg layer={live2dLayers.faceClean} />
      </g>

      <g ref={n => { refs.current.featuresGroup = n }}>
        <g>
          <ellipse ref={n => { refs.current.blushL = n }} cx="226" cy="256" rx="23" ry="13" fill={`url(#${blushGrad})`} opacity="0" />
          <ellipse ref={n => { refs.current.blushR = n }} cx="339" cy="256" rx="23" ry="13" fill={`url(#${blushGrad})`} opacity="0" />
          <g ref={n => { refs.current.cheekHatchesL = n }} stroke="#7A7A80" strokeWidth="1.65" strokeLinecap="round" opacity="0.46">
            <line x1="217" y1="261" x2="223" y2="253" />
            <line x1="224" y1="261" x2="230" y2="253" />
            <line x1="231" y1="261" x2="237" y2="253" />
            <line x1="238" y1="260" x2="243" y2="254" />
          </g>
          <g ref={n => { refs.current.cheekHatchesR = n }} stroke="#7A7A80" strokeWidth="1.65" strokeLinecap="round" opacity="0.46">
            <line x1="326" y1="260" x2="332" y2="252" />
            <line x1="333" y1="260" x2="339" y2="252" />
            <line x1="340" y1="260" x2="346" y2="252" />
            <line x1="347" y1="259" x2="352" y2="253" />
          </g>
        </g>

        <g>
          <g clipPath={`url(#${clipL})`}>
            <rect x="190" y="192" width="76" height="60" fill="#FFFFFF" />
            <g ref={n => { refs.current.irisLWrap = n }}>
              <LayerImg layer={live2dLayers.irisL} />
              <circle ref={n => { refs.current.sparkleL = n }} cx="241" cy="216" r="2.1" fill="#FFFFFF" opacity="0" />
            </g>
          </g>
          <g ref={n => { refs.current.realLowerL = n }}><LayerImg layer={live2dLayers.lashLowerL} /></g>
          <g ref={n => { refs.current.realUpperL = n }}><LayerImg layer={live2dLayers.lashUpperL} /></g>
          <g ref={n => { refs.current.closedEyeL = n }} opacity="0">
            <path ref={n => { refs.current.closedArcL = n }} fill="none" stroke="#121215" strokeWidth="3.6" strokeLinecap="round" />
            <path ref={n => { refs.current.closedWingsL = n }} fill="none" stroke="#121215" strokeWidth="2.0" strokeLinecap="round" />
          </g>
        </g>

        <g>
          <g clipPath={`url(#${clipR})`}>
            <rect x="298" y="192" width="76" height="60" fill="#FFFFFF" />
            <g ref={n => { refs.current.irisRWrap = n }}>
              <LayerImg layer={live2dLayers.irisR} />
              <circle ref={n => { refs.current.sparkleR = n }} cx="341" cy="216" r="2.1" fill="#FFFFFF" opacity="0" />
            </g>
          </g>
          <g ref={n => { refs.current.realLowerR = n }}><LayerImg layer={live2dLayers.lashLowerR} /></g>
          <g ref={n => { refs.current.realUpperR = n }}><LayerImg layer={live2dLayers.lashUpperR} /></g>
          <g ref={n => { refs.current.closedEyeR = n }} opacity="0">
            <path ref={n => { refs.current.closedArcR = n }} fill="none" stroke="#121215" strokeWidth="3.6" strokeLinecap="round" />
            <path ref={n => { refs.current.closedWingsR = n }} fill="none" stroke="#121215" strokeWidth="2.0" strokeLinecap="round" />
          </g>
        </g>

        <g>
          <path ref={n => { refs.current.mouthFill = n }} fill="#E37B8B" opacity="0" />
          <path ref={n => { refs.current.mouthTongue = n }} fill="#F4A5B0" opacity="0" />
          <path ref={n => { refs.current.mouthTeeth = n }} fill="#FFFFFF" opacity="0" />
          <path ref={n => { refs.current.mouthStroke = n }} fill="none" stroke="#151518" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" d="M267.5 290.0 Q283 291.7 298.5 290.0" />
          <path ref={n => { refs.current.mouthLowerTick = n }} fill="none" stroke="#151518" strokeWidth="1.8" strokeLinecap="round" d="M279.5 302.2 Q283 303.1 286.5 302.2" />
        </g>

        <path ref={n => { refs.current.browL = n }} fill="none" stroke="#151518" strokeWidth="4.0" strokeLinecap="round" d="M204 186 Q228 182.8 250 186" />
        <path ref={n => { refs.current.browR = n }} fill="none" stroke="#151518" strokeWidth="4.0" strokeLinecap="round" d="M313 186 Q337 182.8 359 186" />
      </g>

      <g ref={n => { refs.current.crownGroup = n }}>
        <LayerImg layer={live2dLayers.crownHair} />
      </g>
      <g ref={n => { refs.current.bangsGroup = n }}>
        <LayerImg layer={live2dLayers.frontBangs} />
      </g>
    </g>

    <g pointerEvents="none">
      <g ref={n => { refs.current.fxHeart = n }} transform="translate(114, 116) scale(0)" opacity="0">
        <path d="M0 7 C-12 -2 -16 -14 -7 -19 C-2 -21 0 -15 0 -13 C0 -15 2 -21 7 -19 C16 -14 12 -2 0 7 Z"
          fill="#FF6F88" stroke="#151518" strokeWidth="2.2" strokeLinejoin="round" />
      </g>
      <g ref={n => { refs.current.fxStar = n }} transform="translate(456, 94) scale(0)" opacity="0">
        <path d="M0 -17 L4 -4 L17 0 L4 4 L0 17 L-4 4 L-17 0 L-4 -4 Z"
          fill="#3B63EB" stroke="#151518" strokeWidth="1.8" strokeLinejoin="round" />
      </g>
      <g ref={n => { refs.current.fxBang = n }} transform="translate(116, 108) scale(0)" opacity="0">
        <path d="M-2 -18 L4 -18 L2 1 L-1 1 Z" fill="#2347C6" stroke="#151518" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="0.6" cy="8.5" r="3" fill="#2347C6" stroke="#151518" strokeWidth="1.5" />
      </g>
      <g ref={n => { refs.current.fxSleep = n }} opacity="0">
        <text ref={n => { refs.current.sleepZ1 = n }} x="434" y="140" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="22" fill="#2347C6">z</text>
        <text ref={n => { refs.current.sleepZ2 = n }} x="454" y="106" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="30" fill="#2347C6">Z</text>
        <text ref={n => { refs.current.sleepZ3 = n }} x="476" y="76" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="18" fill="#2347C6">z</text>
      </g>
    </g>
  </svg>
}
