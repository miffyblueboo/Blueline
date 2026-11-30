import type { DesktopThemeColors } from '@hermes/plugin-sdk'
import type { ScopeFrame } from './driver'

export const graphWidth = 96
export const graphHeight = 18

export function drawScope(
  canvas: HTMLCanvasElement, frame: ScopeFrame, time: number, flat: boolean,
  colors: DesktopThemeColors, ratio: number,
) {
  const width = Math.round(graphWidth * ratio)
  const height = Math.round(graphHeight * ratio)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  const context = canvas.getContext('2d')
  if (!context) return
  context.setTransform(width / graphWidth, 0, 0, height / graphHeight, 0, 0)
  context.clearRect(0, 0, graphWidth, graphHeight)
  const center = graphHeight / 2
  context.strokeStyle = colors.mutedForeground
  context.globalAlpha = 0.43
  context.lineWidth = 0.5
  context.beginPath()
  context.moveTo(0, center)
  context.lineTo(graphWidth, center)
  context.stroke()

  context.strokeStyle = colors.primary
  context.lineWidth = 1.25
  context.globalAlpha = frame.active ? 1 : 0.62
  const amplitude = flat ? 0 : Math.min(1, frame.amplitude) * 7
  const angle = time / 450
  context.beginPath()
  for (let x = 0; x <= graphWidth; x++) {
    const t = x / graphWidth
    const envelope = 0.45 + 0.55 * Math.sin(t * Math.PI)
    const y = center + Math.sin(t * Math.PI * 2 * frame.frequency - angle) * envelope * amplitude
    if (x === 0) context.moveTo(x, y)
    else context.lineTo(x, y)
  }
  context.stroke()

  if (flat) return
  for (const mark of frame.marks) {
    const x = 1 + mark.position * (graphWidth - 2)
    context.strokeStyle = mark.error ? colors.destructive : colors.primary
    context.globalAlpha = mark.active || mark.error ? 0.95 : 0.55
    context.lineWidth = 1.0
    context.beginPath()
    context.moveTo(x, 2)
    context.lineTo(x, graphHeight - 2)
    context.stroke()
  }
}
