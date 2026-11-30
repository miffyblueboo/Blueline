import { useTheme } from '@hermes/plugin-sdk'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { prefersReducedMotion, scheduleMotion } from '../../shared/motion'
import { radius } from '../../shared/radius'
import type { SettingsValues } from '../../shared/settings'
import { tubePalette, vialMetrics } from './metrics'

const majorFractions = [0.75, 0.5, 0.25]
const minorFractions = [0.875, 0.625, 0.375, 0.125]

export const tubeCSS = [
  `.bl-tb-svg{overflow:visible;display:block}`,
  `.bl-tb-anim .bl-tb-b{transform-box:fill-box;transform-origin:center}`,
  `.bl-tb-anim .bl-tb-s1{animation:bl-tb-up 2.6s ease-in infinite}`,
  `.bl-tb-anim .bl-tb-s2{animation:bl-tb-up 3.1s ease-in 1.1s infinite}`,
  `.bl-tb-anim .bl-tb-f1{animation:bl-tb-rise 1.15s ease-in infinite}`,
  `.bl-tb-anim .bl-tb-f2{animation:bl-tb-rise 1.45s ease-in .32s infinite}`,
  `.bl-tb-anim .bl-tb-f3{animation:bl-tb-rise 1.05s ease-in .68s infinite}`,
  `.bl-tb-anim .bl-tb-f4{animation:bl-tb-rise 1.35s ease-in .95s infinite}`,
  `.bl-tb-anim .bl-tb-f5{animation:bl-tb-rise .95s ease-in .18s infinite}`,
  `.bl-tb-anim .bl-tb-sway{animation:bl-tb-sway 2.4s ease-in-out infinite}`,
  `.bl-tb-anim .bl-tb-boil{animation:bl-tb-boil .72s ease-in-out infinite}`,
  `.bl-tb-anim .bl-tb-foam{animation:bl-tb-foam .65s ease-in-out infinite}`,
  `.bl-tb-anim .bl-tb-pop1{animation:bl-tb-pop 1.1s ease-out infinite}`,
  `.bl-tb-anim .bl-tb-pop2{animation:bl-tb-pop 1.1s ease-out .42s infinite}`,
  `.bl-tb-anim .bl-tb-pop3{animation:bl-tb-pop 1.1s ease-out .78s infinite}`,
  `@keyframes bl-tb-up{0%{transform:translate(0,0) scale(.6);opacity:0}18%{opacity:.75}85%{opacity:.65}100%{transform:translate(1.2px,-32px) scale(1.05);opacity:0}}`,
  `@keyframes bl-tb-rise{0%{transform:translate(0,0) scale(.55);opacity:0}14%{opacity:.9}50%{transform:translate(-1.6px,-40px) scale(.95);opacity:.85}88%{opacity:.75}100%{transform:translate(1.4px,-92px) scale(1.18);opacity:0}}`,
  `@keyframes bl-tb-sway{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.2px)}}`,
  `@keyframes bl-tb-boil{0%,100%{transform:translateY(0) scaleX(1)}33%{transform:translateY(-1.7px) scaleX(1.03)}66%{transform:translateY(.8px) scaleX(.98)}}`,
  `@keyframes bl-tb-foam{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}`,
  `@keyframes bl-tb-pop{0%{transform:translate(0,2px) scale(.4);opacity:0}25%{opacity:1}100%{transform:translate(var(--bl-dx,3px),-14px) scale(1.05);opacity:0}}`,
  `@media (prefers-reduced-motion:reduce){.bl-tb-anim *{animation:none!important}}`,
].join('')

function useLiquid(height: number, critical: boolean, missing: boolean, motion: SettingsValues['motion']) {
  const [liquid, setLiquid] = useState({ height, flash: false })
  const displayed = useRef(height)
  const wasCritical = useRef(critical)
  useEffect(() => {
    const from = displayed.current
    const crossed = critical && !wasCritical.current
    wasCritical.current = critical
    const paint = (value: number, flash = false) => {
      displayed.current = value
      setLiquid(current => current.height === value && current.flash === flash ? current : { height: value, flash })
    }
    if (missing || motion === 'off' || prefersReducedMotion() || (from === height && !crossed)) {
      paint(height)
      return
    }
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const cancel = scheduleMotion(elapsed => {
      const progress = Math.min(1, elapsed / 280)
      const settle = 1 - (1 - progress) ** 3
      const wave = Math.sin(Math.PI * progress * 2) * (1 - progress) * 1.4
      const value = Math.min(24, Math.max(0, from + (height - from) * settle + wave))
      paint(progress === 1 ? height : value, crossed && progress <= 0.5)
      return progress < 1
    })
    const preferStatic = () => {
      if (!media.matches) return
      cancel()
      paint(height)
    }
    media.addEventListener('change', preferStatic)
    return () => {
      cancel()
      media.removeEventListener('change', preferStatic)
    }
  }, [height, critical, missing, motion])
  return liquid
}

export function Tube({ percent, warnAt, height, motion, width }: {
  percent: number | null
  warnAt: number
  height: number
  motion: SettingsValues['motion']
  width?: number
}) {
  const clipId = useId()
  const gradId = useId()
  const { renderedMode } = useTheme()
  const reading = vialMetrics(percent === null ? null : { context_percent: percent }, warnAt)
  const liquid = useLiquid(reading.height, reading.critical, reading.percent === null, motion)
  const pal = tubePalette(reading.percent, renderedMode === 'dark')
  const pct = reading.percent ?? 0
  const reacting = pct >= 85
  const warming = pct >= 60 && pct < 85
  const animate = motion === 'full'

  const w = width ?? Math.min(28, Math.max(20, Math.round(height / 7)))
  const left = 2.5
  const right = w - 2.5
  const r = (right - left) / 2
  const top = reacting ? 10 : 2
  const bottom = height - 2
  const rTop = Math.min(3.5, Math.max(2.5, radius.tubeMouth * 2))
  const joinY = bottom - r
  const interior = bottom - (top + rTop)
  const rawFillPx = (liquid.height / 24) * interior
  // Keep any non-zero reading visibly pooled above the rounded glass base and 1.45px stroke.
  const minVisible = Math.min(interior * 0.22, Math.max(7.5, r * 0.9))
  const fillPx = rawFillPx > 0 ? Math.max(rawFillPx, minVisible) : 0
  const surfaceY = bottom - fillPx
  const dip = Math.min(4.2, Math.max(1.4, fillPx * 0.35))
  const casing = `M${left + rTop} ${top}H${right - rTop}Q${right} ${top} ${right} ${top + rTop}V${joinY}A${r} ${r} 0 0 1 ${left} ${joinY}V${top + rTop}Q${left} ${top} ${left + rTop} ${top}Z`

  return (
    <svg aria-hidden="true" className={'bl-tb-svg' + (animate ? ' bl-tb-anim' : '')}
      width={w} height={height} viewBox={`0 0 ${w} ${height}`} fill="none">
      <defs>
        <clipPath id={clipId}><path d={casing} /></clipPath>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.top} />
          <stop offset="100%" stopColor={pal.bot} />
        </linearGradient>
      </defs>
      {reacting && animate && (
        <g>
          <circle className="bl-tb-pop1" style={{ '--bl-dx': '-3.8px' } as CSSProperties} cx={w * 0.36} cy={top - 1} r="1.8" fill={pal.top} />
          <circle className="bl-tb-pop2" style={{ '--bl-dx': '4.2px' } as CSSProperties} cx={w * 0.66} cy={top - 1} r="1.5" fill={pal.top} />
          <path className="bl-tb-pop3" style={{ '--bl-dx': '0.4px' } as CSSProperties}
            d={`M${w / 2} ${top - 6.5}L${w / 2 + 1} ${top - 4}L${w / 2 + 3.5} ${top - 3}L${w / 2 + 1} ${top - 2}L${w / 2} ${top + 0.5}L${w / 2 - 1} ${top - 2}L${w / 2 - 3.5} ${top - 3}L${w / 2 - 1} ${top - 4}Z`}
            fill={pal.top} />
        </g>
      )}
      {fillPx > 0 && (
        <g clipPath={'url(#' + clipId + ')'}>
          <g className={reacting ? 'bl-tb-boil' : warming ? 'bl-tb-sway' : undefined}>
            <g transform={`translate(0 ${surfaceY.toFixed(2)})`}>
              <path d={`M${left - 1} 0Q${w / 2} ${dip.toFixed(2)} ${right + 1} 0V${height}H${left - 1}Z`} fill={`url(#${gradId})`} />
              <path d={`M${left} 0Q${w / 2} ${dip.toFixed(2)} ${right} 0`} stroke="white" strokeOpacity=".7" strokeWidth="1.15" />
            </g>
          </g>
          {warming && animate && <>
            <circle className="bl-tb-b bl-tb-s1" cx={left + 4.8} cy={bottom - 7} r="1.35" fill="white" fillOpacity=".65" />
            <circle className="bl-tb-b bl-tb-s2" cx={right - 4.8} cy={bottom - 10} r="1.1" fill="white" fillOpacity=".55" />
          </>}
          {reacting && <>
            {animate && <>
              <circle className="bl-tb-b bl-tb-f1" cx={left + 4} cy={bottom - 7} r="2" fill="white" fillOpacity=".88" />
              <circle className="bl-tb-b bl-tb-f2" cx={w / 2 + 0.4} cy={bottom - 12} r="2.3" fill="white" fillOpacity=".82" />
              <circle className="bl-tb-b bl-tb-f3" cx={right - 4.2} cy={bottom - 9} r="1.7" fill="white" fillOpacity=".88" />
              <circle className="bl-tb-b bl-tb-f4" cx={left + 6} cy={bottom - 22} r="1.5" fill="white" fillOpacity=".78" />
              <circle className="bl-tb-b bl-tb-f5" cx={right - 5.6} cy={bottom - 17} r="1.9" fill="white" fillOpacity=".8" />
            </>}
            <g className="bl-tb-foam">
              <circle cx={left + 3.8} cy={surfaceY + 1.5} r="2.8" fill="white" fillOpacity=".88" />
              <circle cx={w / 2} cy={surfaceY + 0.6} r="3.3" fill="white" fillOpacity=".92" />
              <circle cx={right - 3.8} cy={surfaceY + 1.8} r="2.6" fill="white" fillOpacity=".85" />
            </g>
          </>}
        </g>
      )}
      <path d={`M${left + 3.6} ${top + rTop + 5}V${joinY - 2}`} stroke="currentColor" strokeOpacity=".12" strokeWidth="1.2" strokeLinecap="round" />
      <path d={casing} stroke="currentColor" strokeWidth="1.45" />
      {majorFractions.map(f => {
        const y = (bottom - f * interior).toFixed(2)
        return <path key={f} d={`M${right - 5.5} ${y}h5`} stroke={liquid.flash || (reacting && f >= 0.75) ? pal.top : 'currentColor'}
          strokeOpacity=".72" strokeWidth={liquid.flash ? 1.8 : 1.05} />
      })}
      {minorFractions.map(f => {
        const y = (bottom - f * interior).toFixed(2)
        return <path key={f} d={`M${right - 3.2} ${y}h2.8`} stroke="currentColor" strokeOpacity=".38" strokeWidth="0.9" />
      })}
    </svg>
  )
}
