import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

async function browser(t, { reduced = false } = {}) {
  let nextFrame = 0
  let focused = true
  const frames = new Map()
  const preference = Object.assign(new EventTarget(), { matches: reduced })
  const document = Object.assign(new EventTarget(), { hidden: false, hasFocus: () => focused })
  const window = Object.assign(new EventTarget(), {
    matchMedia: () => preference,
    requestAnimationFrame(callback) {
      frames.set(++nextFrame, callback)
      return nextFrame
    },
    cancelAnimationFrame: id => frames.delete(id),
  })
  for (const [key, value] of Object.entries({ window, document })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else delete globalThis[key]
    })
  }
  const motion = await loadSource(new URL('../src/shared/motion.ts', import.meta.url))
  return {
    ...motion,
    frames,
    tick(time) {
      assert.equal(frames.size, 1)
      const [[id, callback]] = frames
      frames.delete(id)
      callback(time)
    },
    setHidden(hidden) {
      document.hidden = hidden
      document.dispatchEvent(new Event('visibilitychange'))
    },
    setFocused(value) {
      focused = value
      window.dispatchEvent(new Event(value ? 'focus' : 'blur'))
    },
    setReduced(value) {
      preference.matches = value
      preference.dispatchEvent(new Event('change'))
    },
  }
}

test('shares a single frame between jobs and stops when both finish', async t => {
  const b = await browser(t)
  const calls = []
  assert.equal(b.frames.size, 0)
  b.scheduleMotion(elapsed => { calls.push(['first', elapsed]); return elapsed < 20 })
  b.scheduleMotion(elapsed => { calls.push(['second', elapsed]); return false })
  b.tick(100)
  b.tick(120)
  assert.deepEqual(calls, [['first', 0], ['second', 0], ['first', 20]])
  assert.equal(b.frames.size, 0)
})

test('disposing the last running job cancels its next frame', async t => {
  const b = await browser(t)
  const dispose = b.scheduleMotion(() => true)
  b.tick(30)
  assert.equal(b.frames.size, 1)
  dispose()
  assert.equal(b.frames.size, 0)
})

test('pauses when hidden or unfocused and excludes the paused time', async t => {
  const b = await browser(t)
  const times = []
  const dispose = b.scheduleMotion(elapsed => { times.push(elapsed); return true })
  b.tick(100)
  b.tick(116)
  b.setHidden(true)
  assert.equal(b.frames.size, 0)
  b.setFocused(false)
  b.setHidden(false)
  assert.equal(b.frames.size, 0)
  b.setFocused(true)
  b.tick(1_000)
  b.setFocused(false)
  assert.equal(b.frames.size, 0)
  b.setFocused(true)
  b.tick(2_000)
  b.tick(2_016)
  assert.deepEqual(times, [0, 16, 16, 16, 32])
  dispose()
})

test('does not schedule a frame with reduced motion enabled', async t => {
  const b = await browser(t, { reduced: true })
  b.scheduleMotion(() => assert.fail('reduced motion callback should not run'))
  assert.equal(b.prefersReducedMotion(), true)
  assert.equal(b.frames.size, 0)
})

test('enabling reduced motion cancels running jobs', async t => {
  const b = await browser(t)
  b.scheduleMotion(() => true)
  b.tick(100)
  b.setReduced(true)
  assert.equal(b.prefersReducedMotion(), true)
  assert.equal(b.frames.size, 0)
  b.setReduced(false)
  assert.equal(b.frames.size, 0)
})

test('plugin settings shorten one-shot tasks, stop loops, and cancel on off', async t => {
  const b = await browser(t)
  let current = { motion: 'full' }
  let listener
  const unbind = b.bindMotionSettings({
    state: {
      get: () => current,
      listen(update) {
        listener = update
        return () => { listener = undefined }
      },
    },
  })
  function setMode(motion) {
    current = { motion }
    listener(current)
  }
  const elapsed = []
  let loops = 0
  b.scheduleMotion(time => { elapsed.push(time); return true })
  b.scheduleMotion(() => { loops += 1; return true }, { loop: true })
  b.tick(0)
  setMode('reduced')
  b.tick(25)
  assert.deepEqual(elapsed, [0, 50])
  assert.equal(loops, 1)
  b.scheduleMotion(() => assert.fail('reduced mode should not start a loop'), { loop: true })
  setMode('off')
  assert.equal(b.frames.size, 0)
  b.scheduleMotion(() => assert.fail('off should not schedule a frame'))
  assert.equal(b.frames.size, 0)
  unbind()
  assert.equal(listener, undefined)
})
