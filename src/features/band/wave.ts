export interface BandWaveState {
  phase: number
  breath: number
  drive: number
  energy: number
  speed: number
  amp: number
  freq: number
  opacity: number
}

export interface BandWaveColors {
  primary: string
  border: string
}

export const BAND_HEIGHT = 14
const ENVELOPE_CENTER = 0.44
const ENVELOPE_SPREAD = 0.22
const MAX_DT = 0.05

// Two-stage cascade (drive -> energy) gives a C1-smooth S-curve so starting to
// type accelerates organically and pausing glides back to calm idle flow.
const ATTACK_DRIVE_TAU = 0.16
const ATTACK_ENERGY_TAU = 0.22
const RELEASE_DRIVE_TAU = 0.34
const RELEASE_ENERGY_TAU = 0.46
const AMP_SETTLE_TAU = 0.14

const IDLE_SPEED = 0.52
const TYPING_SPEED = 2.35
const IDLE_AMP = 1.85
const TYPING_AMP_BASE = 4.35
const MAX_AMP = 5.3
const IDLE_FREQ = 5.4
const TYPING_FREQ = 6.9
const IDLE_OPACITY = 0.72
const TYPING_OPACITY = 1
const BREATH_RATE = 0.22
const BREATH_DEPTH = 0.22

function damp(current: number, target: number, dt: number, tau: number): number {
  return current + (target - current) * (1 - Math.exp(-dt / tau))
}

function clampGain(gain: number): number {
  return Math.max(0.5, Math.min(1.25, Number.isFinite(gain) ? gain : 1))
}

function typingAmp(gain: number): number {
  return Math.min(MAX_AMP, TYPING_AMP_BASE * clampGain(gain))
}

export function createBandWave(typing = false, gain = 1): BandWaveState {
  const energy = typing ? 1 : 0
  return {
    phase: 0,
    breath: 0,
    drive: energy,
    energy,
    speed: IDLE_SPEED + (TYPING_SPEED - IDLE_SPEED) * energy,
    amp: IDLE_AMP + (typingAmp(gain) - IDLE_AMP) * energy,
    freq: IDLE_FREQ + (TYPING_FREQ - IDLE_FREQ) * energy,
    opacity: IDLE_OPACITY + (TYPING_OPACITY - IDLE_OPACITY) * energy,
  }
}

export function staticBandWave(typing: boolean, gain: number, motion: 'full' | 'reduced' | 'off'): BandWaveState {
  return createBandWave(motion === 'reduced' && typing, gain)
}

export function stepBandWave(state: BandWaveState, dtSeconds: number, typing: boolean, gain: number): BandWaveState {
  const dt = Math.min(MAX_DT, Math.max(0, Number.isFinite(dtSeconds) ? dtSeconds : 0))
  const target = typing ? 1 : 0
  const driveTau = target >= state.drive ? ATTACK_DRIVE_TAU : RELEASE_DRIVE_TAU
  const energyTau = state.drive >= state.energy ? ATTACK_ENERGY_TAU : RELEASE_ENERGY_TAU

  if (dt > 0) {
    state.drive = damp(state.drive, target, dt, driveTau)
    state.energy = damp(state.energy, state.drive, dt, energyTau)
    if (!typing && state.drive < 0.0005 && state.energy < 0.0005) {
      state.drive = 0
      state.energy = 0
    } else if (typing && state.drive > 0.9995 && state.energy > 0.9995) {
      state.drive = 1
      state.energy = 1
    }
  }

  const e = state.energy
  const targetSpeed = IDLE_SPEED + (TYPING_SPEED - IDLE_SPEED) * e
  const breath = (1 - e) * Math.sin(state.breath * Math.PI * 2) * BREATH_DEPTH
  const targetAmp = Math.min(MAX_AMP, IDLE_AMP + (typingAmp(gain) - IDLE_AMP) * e + breath)
  const targetFreq = IDLE_FREQ + (TYPING_FREQ - IDLE_FREQ) * e
  const targetOpacity = IDLE_OPACITY + (TYPING_OPACITY - IDLE_OPACITY) * e

  state.speed = targetSpeed
  state.freq = targetFreq
  state.opacity = targetOpacity

  if (dt > 0) {
    state.amp = damp(state.amp, targetAmp, dt, AMP_SETTLE_TAU)
    // Integrate phase incrementally so speed transitions never cause a phase jump.
    state.phase = (state.phase + dt * state.speed) % 1
    state.breath = (state.breath + dt * BREATH_RATE) % 1
  } else {
    state.amp = targetAmp
  }

  return state
}

export function bandWaveY(
  u: number,
  mid: number,
  state: Pick<BandWaveState, 'amp' | 'freq' | 'phase'>,
): number {
  const centered = u - ENVELOPE_CENTER
  const env = Math.exp(-((centered / ENVELOPE_SPREAD) ** 2))
  // Anchor frequency at the envelope peak so frequency easing breathes symmetrically without sliding.
  return mid + state.amp * env * Math.sin((centered * state.freq - state.phase) * Math.PI * 2)
}

export function drawBandWave(
  canvas: HTMLCanvasElement,
  state: Pick<BandWaveState, 'amp' | 'freq' | 'phase' | 'opacity'>,
  colors: BandWaveColors,
  cssWidth: number,
  ratio: number,
) {
  const logicalWidth = Math.max(120, Math.round(cssWidth))
  const dpr = Math.max(1, Math.min(3, Number.isFinite(ratio) ? ratio : 1))
  const width = Math.round(logicalWidth * dpr)
  const height = Math.round(BAND_HEIGHT * dpr)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  const context = canvas.getContext('2d')
  if (!context) return
  context.setTransform(width / logicalWidth, 0, 0, height / BAND_HEIGHT, 0, 0)
  context.clearRect(0, 0, logicalWidth, BAND_HEIGHT)

  const mid = BAND_HEIGHT / 2

  context.beginPath()
  context.moveTo(0, mid)
  context.lineTo(logicalWidth, mid)
  context.strokeStyle = colors.border
  context.globalAlpha = 0.85
  context.lineWidth = 1
  context.stroke()

  const steps = Math.max(96, Math.min(240, Math.round(logicalWidth / 3)))
  context.beginPath()
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const x = u * logicalWidth
    const y = bandWaveY(u, mid, state)
    if (i === 0) context.moveTo(x, y)
    else context.lineTo(x, y)
  }
  context.strokeStyle = colors.primary
  context.globalAlpha = state.opacity
  context.lineWidth = 1.4
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.stroke()
  context.globalAlpha = 1
}
