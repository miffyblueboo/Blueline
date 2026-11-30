export type RateSample = { at: number; chars: number; key?: string }

export const rateWindow = 1_000

export function recentSamples(samples: RateSample[], now: number) {
  return samples.filter(sample => sample.at > now - rateWindow)
}

export function sampleRate(samples: RateSample[], now: number) {
  return recentSamples(samples, now).reduce((sum, sample) => sum + sample.chars, 0) / 4
}

export function appendRateSample(samples: RateSample[], payload: {
  text?: unknown; turn_id?: unknown; segment?: unknown; offset?: unknown
}, now: number) {
  if (typeof payload.text !== 'string' || !payload.text.length) return samples
  const recent = recentSamples(samples, now)
  const key = typeof payload.turn_id === 'string' && typeof payload.offset === 'number'
    ? JSON.stringify([payload.turn_id, payload.segment, payload.offset]) : undefined
  if (key && recent.some(sample => sample.key === key)) return samples
  return [...recent, { at: now, chars: Array.from(payload.text).length, key }]
}
