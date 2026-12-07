import { useId, type MutableRefObject } from 'react'
import { live2dLayers, type Live2DLayer } from '../../assets'

export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export type RigRefs = Record<string, SVGElement | null>

export interface RigPose {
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
}

const f1 = (n: number) => n.toFixed(1)
const f2 = (n: number) => n.toFixed(2)
const f3 = (n: number) => n.toFixed(3)
const set = (r: RigRefs, k: string, attr: string, val: string) => r[k]?.setAttribute(attr, val)

function renderEye(r: RigRefs, s: 'L' | 'R', openRaw: number, smileAmt: number, gx: number, gy: number, pScale: number, spark: number) {
  const L = s === 'L', cx = L ? 232 : 332, outerX = L ? 196 : 368, innerX = L ? 255 : 309, dir = L ? -1 : 1
  const open = clamp(openRaw, 0, 1.2), smile = clamp(smileAmt, 0, 1), o1 = clamp(open, 0, 1)
  const closedMidY = lerp(229.5, 217.5, smile)
  const topY = lerp(closedMidY, lerp(205, 198.5, clamp((open - 1) / 0.2, 0, 1)), o1)
  const botY = lerp(closedMidY + 1, 243.5, o1)
  if (open < 0.06) {
    set(r, 'clipPath' + s, 'd', `M${cx} ${closedMidY} L${cx} ${closedMidY} Z`)
  } else {
    const oy = f1(lerp(closedMidY, 219.5, o1))
    set(r, 'clipPath' + s, 'd', `M${outerX} ${oy} Q${cx} ${f1(topY - 12 * clamp(open, 0, 1.15))} ${innerX} ${oy} Q${cx} ${f1(botY + 8 * clamp(open, 0, 1.1))} ${outerX} ${oy} Z`)
  }
  set(r, 'iris' + s, 'transform', `translate(${f2(gx)},${f2(gy)}) translate(${cx},224.5) scale(${f3(pScale)}) translate(${-cx},-224.5)`)
  set(r, 'sparkle' + s, 'opacity', f2(spark * o1))
  const drop = (1 - o1) * (smile > 0.3 ? 12 : 19.5) - Math.max(0, open - 1) * 14
  const scaleY = lerp(0.58, 1, o1) + Math.max(0, open - 1) * 0.28
  set(r, 'realUpper' + s, 'transform', `translate(0,${f2(drop)}) translate(${cx},212) scale(1,${f3(scaleY)}) translate(${-cx},-212)`)
  set(r, 'realUpper' + s, 'opacity', f3(clamp((open - 0.1) / 0.26, 0, 1)))
  set(r, 'realLower' + s, 'opacity', f3(clamp((open - 0.2) / 0.35, 0, 1)))
  const closedOp = clamp((0.32 - open) / 0.24, 0, 1)
  set(r, 'closedEye' + s, 'opacity', f3(closedOp))
  if (closedOp > 0.01) {
    const cOut = cx + dir * 27, cIn = cx - dir * 21, cy = lerp(227.5, 224.5, smile), ctrlY = lerp(236, 206.5, smile)
    set(r, 'closedArc' + s, 'd', `M${cOut} ${f1(cy)} Q${cx} ${f1(ctrlY)} ${cIn} ${f1(cy + 0.5)}`)
    const w1 = lerp(3.5, -5.5, smile), w2 = lerp(1.2, -9, smile)
    set(r, 'closedWings' + s, 'd',
      `M${f1(cOut - dir)} ${f1(cy - 0.5)} L${f1(cOut + dir * 7.5)} ${f1(cy + w1)} ` +
      `M${f1(cOut - dir * 6)} ${f1(cy - 2.5)} L${f1(cOut + dir * 2.5)} ${f1(cy + w2)}`)
  }
}

function renderBrow(r: RigRefs, s: 'L' | 'R', dy: number, tilt: number) {
  const L = s === 'L', x0 = L ? 204 : 313, xm = L ? 228 : 337, x1 = L ? 250 : 359
  const baseY = 186 + dy, y0 = baseY + (L ? tilt * 3.5 : -tilt * 6.5), y1 = baseY + (L ? -tilt * 6.5 : tilt * 3.5)
  set(r, 'brow' + s, 'd', `M${x0} ${f1(y0)} Q${xm} ${f1((y0 + y1) * 0.5 - 3.2)} ${x1} ${f1(y1)}`)
}

function renderMouth(r: RigRefs, open: number, smile: number, width: number, cat: number, round: number) {
  const cx = 283, cy = 291, o = clamp(open, 0, 1), w = 15.5 * clamp(width, 0.45, 1.35)
  if (o < 0.05) {
    set(r, 'mouthFill', 'opacity', '0')
    set(r, 'mouthTongue', 'opacity', '0')
    set(r, 'mouthTeeth', 'opacity', '0')
    const xL = f1(cx - w), xR = f1(cx + w), cY = f1(cy - smile * 4.4), midY = cy + smile * 3.2
    set(r, 'mouthStroke', 'd', cat > 0.08
      ? `M${xL} ${cY} Q${f1(cx - w * 0.5)} ${f1(lerp(midY, cy + 5.6, cat))} ${cx} ${f1(lerp(midY, cy - 1.8, cat))} Q${f1(cx + w * 0.5)} ${f1(lerp(midY, cy + 5.6, cat))} ${xR} ${cY}`
      : `M${xL} ${cY} Q${cx} ${f1(midY)} ${xR} ${cY}`)
    set(r, 'mouthLowerTick', 'd', `M${cx - 3.5} ${cy + 11.2} Q${cx} ${cy + 12.1} ${cx + 3.5} ${cy + 11.2}`)
    set(r, 'mouthLowerTick', 'opacity', f2(clamp(1 - cat * 0.9 - Math.max(0, smile - 0.5) * 1.1, 0, 1)))
    return
  }
  const rw = lerp(w * 1.05, 7.6, round), topY = cy - lerp(2.5, 3.8, round) - smile * 1.8, botY = cy + 2 + o * lerp(15.5, 13.5, round)
  const cornerY = lerp(topY + 1.8, (topY + botY) * 0.5, round * 0.85), xL = cx - rw, xR = cx + rw
  const topCtrlY = lerp(topY + smile * 2, topY - 3, round), botCtrlY = botY + lerp(4, 2.4, round)
  const d = `M${f1(xL)} ${f1(cornerY)} Q${cx} ${f1(topCtrlY)} ${f1(xR)} ${f1(cornerY)} Q${cx} ${f1(botCtrlY)} ${f1(xL)} ${f1(cornerY)} Z`
  set(r, 'mouthFill', 'd', d)
  set(r, 'mouthFill', 'opacity', f2(clamp(o * 2.4, 0, 1)))
  set(r, 'mouthStroke', 'd', d)
  const tY = lerp(botY, (topY + botY) * 0.54, 0.55)
  set(r, 'mouthTongue', 'd', `M${f1(cx - rw * 0.58)} ${f1(botY - 1.2)} Q${cx} ${f1(tY - 3.5)} ${f1(cx + rw * 0.58)} ${f1(botY - 1.2)} Q${cx} ${f1(botCtrlY - 1.5)} ${f1(cx - rw * 0.58)} ${f1(botY - 1.2)} Z`)
  set(r, 'mouthTongue', 'opacity', f2(clamp((o - 0.25) * 2, 0, 0.9)))
  set(r, 'mouthTeeth', 'd', `M${f1(xL + 3)} ${f1(cornerY + 0.5)} Q${cx} ${f1(topCtrlY + 0.5)} ${f1(xR - 3)} ${f1(cornerY + 0.5)} L${f1(xR - 4.5)} ${f1(cornerY + 3.8)} Q${cx} ${f1(topCtrlY + 4.4)} ${f1(xL + 4.5)} ${f1(cornerY + 3.8)} Z`)
  set(r, 'mouthTeeth', 'opacity', f2(clamp((smile - 0.45) * 1.8 * o * (1 - round), 0, 0.92)))
  set(r, 'mouthLowerTick', 'opacity', '0')
}

export function paintRig(r: RigRefs, v: RigPose) {
  set(r, 'bodyGroup', 'transform', `translate(${f2(v.bodyX)},${f2(v.bodyY)}) translate(282,480) rotate(${f2(v.bodyRot)}) scale(1,${v.breathScaleY.toFixed(4)}) translate(-282,-480)`)
  set(r, 'neckCastShadow', 'cx', f1(283 + v.headX * 0.72))
  set(r, 'neckCastShadow', 'cy', f1(340 + v.headY * 0.65))
  set(r, 'headGroup', 'transform', `translate(${f2(v.headX)},${f2(v.headY)}) translate(282,336) rotate(${f2(v.headRot)}) translate(-282,-336)`)
  set(r, 'backCoreGroup', 'transform', `translate(${f2(-v.turnX * 1.4)},${f2(-v.turnY * 0.8)})`)
  set(r, 'hairLGroup', 'transform', `translate(${f2(-v.turnX * 1.5)},${f2(-v.turnY * 0.6)}) translate(166,194) rotate(${f2(v.hairL)}) translate(-166,-194)`)
  set(r, 'hairRGroup', 'transform', `translate(${f2(-v.turnX * 1.5)},${f2(-v.turnY * 0.6)}) translate(398,194) rotate(${f2(v.hairR)}) translate(-398,-194)`)
  set(r, 'earsGroup', 'transform', `translate(${f2(-v.turnX * 2.6)},${f2(-v.turnY)})`)
  set(r, 'faceBaseGroup', 'transform', `translate(${f2(v.turnX * 0.8)},${f2(v.turnY * 0.6)})`)
  set(r, 'featuresGroup', 'transform', `translate(${f2(v.turnX * 3.5)},${f2(v.turnY * 2.4)})`)
  set(r, 'crownGroup', 'transform', `translate(${f2(v.turnX * 1.1)},${f2(v.turnY * 0.5)})`)
  set(r, 'bangsGroup', 'transform', `translate(${f2(v.turnX * 4.4)},${f2(v.turnY * 2.5 + v.bangsY)}) translate(282,126) rotate(${f2(v.bangsSwing)}) translate(-282,-126)`)

  const blush = f2(v.blush), hatchColor = v.blush > 0.25 ? '#DC5C72' : '#7A7A80', hatchOp = f2(lerp(0.44, 0.92, v.blush))
  for (const s of ['L', 'R'] as const) {
    set(r, 'blush' + s, 'opacity', blush)
    set(r, 'cheekHatches' + s, 'stroke', hatchColor)
    set(r, 'cheekHatches' + s, 'opacity', hatchOp)
  }
  renderEye(r, 'L', v.eyeOpenL, v.eyeSmileL, v.gazeX, v.gazeY, v.pupilScale, v.sparkle)
  renderEye(r, 'R', v.eyeOpenR, v.eyeSmileR, v.gazeX, v.gazeY, v.pupilScale, v.sparkle)
  renderBrow(r, 'L', v.browYL, v.browTiltL)
  renderBrow(r, 'R', v.browYR, v.browTiltR)
  renderMouth(r, v.mouthOpen, v.mouthSmile, v.mouthWidth, v.mouthCat, v.mouthRound)

  const bob = Math.sin(v.elapsed * 4.2) * 3.2
  set(r, 'fxHeart', 'transform', `translate(114,${f1(116 + bob)}) scale(${f3(v.fxHeart)}) rotate(${f1(-8 + bob * 1.2)})`)
  set(r, 'fxHeart', 'opacity', f2(clamp(v.fxHeart, 0, 1)))
  set(r, 'fxStar', 'transform', `translate(456,${f1(94 - bob)}) scale(${f3(v.fxStar)}) rotate(${f1(v.elapsed * 22)})`)
  set(r, 'fxStar', 'opacity', f2(clamp(v.fxStar, 0, 1)))
  set(r, 'fxBang', 'transform', `translate(116,${f1(108 + bob * 0.7)}) scale(${f3(v.fxBang)}) rotate(-12)`)
  set(r, 'fxBang', 'opacity', f2(clamp(v.fxBang, 0, 1)))
  set(r, 'fxSleep', 'opacity', f2(clamp(v.fxSleep, 0, 1)))
  if (v.fxSleep > 0.01) {
    for (let i = 0; i < 3; i++) {
      const ph = (v.elapsed * 0.34 + i * 0.33) % 1
      set(r, 'sleepZ' + (i + 1), 'transform', `translate(${f1(Math.sin(ph * Math.PI * 2) * 5 + ph * 14)},${f1(-ph * 36)})`)
      set(r, 'sleepZ' + (i + 1), 'opacity', f2(Math.sin(ph * Math.PI)))
    }
  }
}

function LayerImg({ layer }: { layer: Live2DLayer }) {
  return <image href={layer.src} x={layer.x} y={layer.y} width={layer.w} height={layer.h} preserveAspectRatio="none" />
}

const HATCHES: Record<'L' | 'R', [number, number, number, number][]> = {
  L: [[217, 261, 223, 253], [224, 261, 230, 253], [231, 261, 237, 253], [238, 260, 243, 254]],
  R: [[326, 260, 332, 252], [333, 260, 339, 252], [340, 260, 346, 252], [347, 259, 352, 253]],
}

export function Live2DRig({ refs, className }: { refs: MutableRefObject<RigRefs>; className?: string }) {
  const id = useId()
  const bind = (k: string) => (n: SVGElement | null) => { refs.current[k] = n }
  const clipL = id + '-cl', clipR = id + '-cr', blushGrad = id + '-blush', neckGrad = id + '-neck'
  const renderEyeGroup = (s: 'L' | 'R', clip: string) => (
    <g key={s}>
      <g clipPath={`url(#${clip})`}>
        <rect x={s === 'L' ? 190 : 298} y="192" width="76" height="60" fill="#FFFFFF" />
        <g ref={bind('iris' + s)}>
          <LayerImg layer={live2dLayers[s === 'L' ? 'irisL' : 'irisR']} />
          <circle ref={bind('sparkle' + s)} cx={s === 'L' ? 241 : 341} cy="216" r="2.1" fill="#FFFFFF" opacity="0" />
        </g>
      </g>
      <g ref={bind('realLower' + s)}><LayerImg layer={live2dLayers[s === 'L' ? 'lashLowerL' : 'lashLowerR']} /></g>
      <g ref={bind('realUpper' + s)}><LayerImg layer={live2dLayers[s === 'L' ? 'lashUpperL' : 'lashUpperR']} /></g>
      <g ref={bind('closedEye' + s)} opacity="0">
        <path ref={bind('closedArc' + s)} fill="none" stroke="#121215" strokeWidth="3.6" strokeLinecap="round" />
        <path ref={bind('closedWings' + s)} fill="none" stroke="#121215" strokeWidth="2.0" strokeLinecap="round" />
      </g>
    </g>
  )
  return (
    <svg className={className} viewBox="48 4 468 454" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <clipPath id={clipL}><path ref={bind('clipPathL')} d="M196 218 Q232 194 256 218 Q232 248 196 218 Z" /></clipPath>
        <clipPath id={clipR}><path ref={bind('clipPathR')} d="M308 218 Q332 194 368 218 Q332 248 308 218 Z" /></clipPath>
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
      <g ref={bind('bodyGroup')}>
        <LayerImg layer={live2dLayers.body} />
        <ellipse ref={bind('neckCastShadow')} cx="283" cy="340" rx="34" ry="18" fill={`url(#${neckGrad})`} opacity="0.52" />
      </g>
      <g ref={bind('headGroup')}>
        <g ref={bind('backCoreGroup')}><LayerImg layer={live2dLayers.backCore} /></g>
        <g ref={bind('hairLGroup')}><LayerImg layer={live2dLayers.hairL} /></g>
        <g ref={bind('hairRGroup')}><LayerImg layer={live2dLayers.hairR} /></g>
        <g ref={bind('earsGroup')}><LayerImg layer={live2dLayers.earL} /><LayerImg layer={live2dLayers.earR} /></g>
        <g ref={bind('faceBaseGroup')}><LayerImg layer={live2dLayers.faceClean} /></g>
        <g ref={bind('featuresGroup')}>
          <g>
            <ellipse ref={bind('blushL')} cx="226" cy="256" rx="23" ry="13" fill={`url(#${blushGrad})`} opacity="0" />
            <ellipse ref={bind('blushR')} cx="339" cy="256" rx="23" ry="13" fill={`url(#${blushGrad})`} opacity="0" />
            {(['L', 'R'] as const).map(s => (
              <g key={s} ref={bind('cheekHatches' + s)} stroke="#7A7A80" strokeWidth="1.65" strokeLinecap="round" opacity="0.46">
                {HATCHES[s].map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />)}
              </g>
            ))}
          </g>
          {renderEyeGroup('L', clipL)}
          {renderEyeGroup('R', clipR)}
          <g>
            <path ref={bind('mouthFill')} fill="#E37B8B" opacity="0" />
            <path ref={bind('mouthTongue')} fill="#F4A5B0" opacity="0" />
            <path ref={bind('mouthTeeth')} fill="#FFFFFF" opacity="0" />
            <path ref={bind('mouthStroke')} fill="none" stroke="#151518" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" d="M267.5 290.0 Q283 291.7 298.5 290.0" />
            <path ref={bind('mouthLowerTick')} fill="none" stroke="#151518" strokeWidth="1.8" strokeLinecap="round" d="M279.5 302.2 Q283 303.1 286.5 302.2" />
          </g>
          <path ref={bind('browL')} fill="none" stroke="#151518" strokeWidth="4.0" strokeLinecap="round" d="M204 186 Q228 182.8 250 186" />
          <path ref={bind('browR')} fill="none" stroke="#151518" strokeWidth="4.0" strokeLinecap="round" d="M313 186 Q337 182.8 359 186" />
        </g>
        <g ref={bind('crownGroup')}><LayerImg layer={live2dLayers.crownHair} /></g>
        <g ref={bind('bangsGroup')}><LayerImg layer={live2dLayers.frontBangs} /></g>
      </g>
      <g pointerEvents="none">
        <g ref={bind('fxHeart')} transform="translate(114, 116) scale(0)" opacity="0">
          <path d="M0 7 C-12 -2 -16 -14 -7 -19 C-2 -21 0 -15 0 -13 C0 -15 2 -21 7 -19 C16 -14 12 -2 0 7 Z" fill="#FF6F88" stroke="#151518" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
        <g ref={bind('fxStar')} transform="translate(456, 94) scale(0)" opacity="0">
          <path d="M0 -17 L4 -4 L17 0 L4 4 L0 17 L-4 4 L-17 0 L-4 -4 Z" fill="#3B63EB" stroke="#151518" strokeWidth="1.8" strokeLinejoin="round" />
        </g>
        <g ref={bind('fxBang')} transform="translate(116, 108) scale(0)" opacity="0">
          <path d="M-2 -18 L4 -18 L2 1 L-1 1 Z" fill="#2347C6" stroke="#151518" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="0.6" cy="8.5" r="3" fill="#2347C6" stroke="#151518" strokeWidth="1.5" />
        </g>
        <g ref={bind('fxSleep')} opacity="0">
          <text ref={bind('sleepZ1')} x="434" y="140" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="22" fill="#2347C6">z</text>
          <text ref={bind('sleepZ2')} x="454" y="106" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="30" fill="#2347C6">Z</text>
          <text ref={bind('sleepZ3')} x="476" y="76" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="18" fill="#2347C6">z</text>
        </g>
      </g>
    </svg>
  )
}
