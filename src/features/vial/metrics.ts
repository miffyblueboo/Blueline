import type { UsageStats } from '@hermes/plugin-sdk'

export type Usage = Partial<UsageStats>

const unavailable = '—'

function available(value: number | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

export function vialMetrics(usage: Usage | null, warnAt: number) {
  const value = usage?.context_percent
  const percent = available(value) ? Math.min(100, value) : null
  return {
    percent,
    height: ((percent ?? 0) / 100) * 24,
    warning: percent !== null && percent > warnAt,
    critical: percent !== null && percent > 95,
  }
}

export function formatMetric(value: number | undefined, compact: (value: number) => string) {
  return available(value) ? compact(value).toUpperCase() : unavailable
}

export function formatPercent(value: number | null | undefined) {
  return typeof value === 'number' && available(value) ? Math.round(value) + '%' : unavailable
}

export function formatCost(value: number | undefined) {
  return available(value) ? '$' + value.toFixed(4) : unavailable
}

export function visibleForComposer(sessionId: string | null, focusedId: string | null) {
  return sessionId === focusedId
}

export type TubeStage = 'calm' | 'warm' | 'warn' | 'react'

const lightStops: ReadonlyArray<[number, readonly [number, number, number], readonly [number, number, number]]> = [
  [0, [43, 84, 214], [27, 63, 181]],
  [54, [36, 82, 214], [24, 60, 176]],
  [66, [29, 150, 137], [19, 110, 100]],
  [79, [223, 131, 34], [181, 92, 14]],
  [85, [219, 59, 88], [168, 29, 61]],
  [100, [224, 45, 72], [143, 19, 54]],
]

const darkStops: ReadonlyArray<[number, readonly [number, number, number], readonly [number, number, number]]> = [
  [0, [94, 136, 255], [58, 99, 224]],
  [54, [79, 139, 255], [47, 95, 224]],
  [66, [43, 181, 164], [26, 133, 120]],
  [79, [240, 157, 66], [201, 109, 24]],
  [85, [240, 78, 106], [185, 36, 69]],
  [100, [255, 71, 94], [168, 23, 63]],
]

function mixRgb(a: readonly [number, number, number], b: readonly [number, number, number], t: number) {
  const ch = (i: number) => Math.round(a[i] + (b[i] - a[i]) * t)
  return `rgb(${ch(0)},${ch(1)},${ch(2)})`
}

export function tubePalette(percent: number | null, dark: boolean): { top: string; bot: string; stage: TubeStage } {
  const pct = percent === null ? 0 : Math.max(0, Math.min(100, percent))
  const stops = dark ? darkStops : lightStops
  let i = 0
  while (i < stops.length - 2 && pct > stops[i + 1][0]) i++
  const [p0, hi0, lo0] = stops[i]
  const [p1, hi1, lo1] = stops[i + 1]
  const t = p1 === p0 ? 0 : Math.max(0, Math.min(1, (pct - p0) / (p1 - p0)))
  const stage: TubeStage = pct >= 85 ? 'react' : pct >= 75 ? 'warn' : pct >= 55 ? 'warm' : 'calm'
  return { top: mixRgb(hi0, hi1, t), bot: mixRgb(lo0, lo1, t), stage }
}
