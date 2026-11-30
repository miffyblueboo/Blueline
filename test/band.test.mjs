import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { watchDraft } = await loadSource(new URL('../src/features/band/draft.ts', import.meta.url))
const {
  BAND_HEIGHT, bandWaveY, createBandWave, staticBandWave, stepBandWave,
} = await loadSource(new URL('../src/features/band/wave.ts', import.meta.url))

test('typing follows edits including same-length replacements, pauses and submission', async () => {
  let draft = 'restored'
  const updates = []
  const timers = new Map()
  const stop = watchDraft(async () => draft, (fn, ms) => {
    timers.set(fn, ms)
    return () => timers.delete(fn)
  }, active => updates.push(active))
  await Promise.resolve()
  async function tick(ms) {
    const [fn] = [...timers].find(([, delay]) => delay === ms)
    timers.delete(fn)
    await fn()
  }
  await tick(140)
  assert.deepEqual(updates, [])
  draft = 'replaced'
  await tick(140)
  await tick(440)
  assert.deepEqual(updates, [true, false])
  draft += '!'
  await tick(140)
  draft = ''
  await tick(140)
  assert.deepEqual(updates, [true, false, true, false])
  stop()
  assert.equal(timers.size, 0)
})

test('a draft result delivered after unmount starts neither polling nor animation', async () => {
  let resolve
  const stop = watchDraft(() => new Promise(done => { resolve = done }), assert.fail, assert.fail)
  stop()
  resolve('old session')
  await Promise.resolve()
})

test('waveform transitions smoothly between idle and typing with continuous phase', () => {
  const dt = 1 / 60
  const wave = createBandWave(false, 1)
  const idleSpeed = wave.speed
  const idleAmp = wave.amp

  // Drift in idle first so phase is non-zero before typing starts.
  for (let i = 0; i < 60; i++) stepBandWave(wave, dt, false, 1)
  const phaseBeforeTyping = wave.phase

  // First frame of typing must accelerate gently without any jump in speed or phase.
  stepBandWave(wave, dt, true, 1)
  const phaseStep = (wave.phase - phaseBeforeTyping + 1) % 1
  assert.ok(phaseStep > 0 && phaseStep < 0.02, `expected tiny smooth phase step, got ${phaseStep}`)
  assert.ok(wave.speed > idleSpeed && wave.speed < idleSpeed + 0.05, `expected gentle ramp-up speed, got ${wave.speed}`)

  // Over ~1s of typing, speed and amplitude climb monotonically toward typing flow.
  let prevSpeed = wave.speed
  for (let i = 0; i < 70; i++) {
    stepBandWave(wave, dt, true, 1)
    assert.ok(wave.speed >= prevSpeed - 1e-9)
    prevSpeed = wave.speed
  }
  const typingSpeed = wave.speed
  const typingAmp = wave.amp
  assert.ok(typingSpeed > idleSpeed * 3.5, `expected lively typing speed, got ${typingSpeed}`)
  assert.ok(typingAmp > idleAmp * 2, `expected taller typing amplitude, got ${typingAmp}`)

  // First frame after stopping typing must coast smoothly instead of snapping back.
  const phaseBeforeIdle = wave.phase
  stepBandWave(wave, dt, false, 1)
  const releasePhaseStep = (wave.phase - phaseBeforeIdle + 1) % 1
  assert.ok(releasePhaseStep > 0 && releasePhaseStep < 0.06)
  assert.ok(typingSpeed - wave.speed < 0.04, `expected gentle coast-down on first release frame, got drop ${typingSpeed - wave.speed}`)

  // Over ~3s of idle, wave smoothly settles back to calm idle speed and amplitude.
  for (let i = 0; i < 200; i++) stepBandWave(wave, dt, false, 1)
  assert.ok(Math.abs(wave.speed - idleSpeed) < 0.05, `expected return to idle speed, got ${wave.speed}`)
  assert.ok(wave.amp < idleAmp + 0.35, `expected calm idle amplitude, got ${wave.amp}`)
})

test('waveform center stays phase-locked across frequency changes and stays within canvas bounds', () => {
  const mid = BAND_HEIGHT / 2
  const a = bandWaveY(0.44, mid, { amp: 4, freq: 5.4, phase: 0.25 })
  const b = bandWaveY(0.44, mid, { amp: 4, freq: 6.9, phase: 0.25 })
  assert.ok(Math.abs(a - b) < 1e-9)

  const maxWave = createBandWave(true, 1.25)
  for (let i = 0; i <= 100; i++) {
    const y = bandWaveY(i / 100, mid, maxWave)
    assert.ok(y >= 1 && y <= BAND_HEIGHT - 1, `y=${y} clipped canvas bounds`)
  }

  const reducedTyping = staticBandWave(true, 1, 'reduced')
  const offTyping = staticBandWave(true, 1, 'off')
  assert.ok(reducedTyping.amp > offTyping.amp)
  assert.equal(offTyping.energy, 0)
})
