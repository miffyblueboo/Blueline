import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { idleScope, scopeEvent, scopeFrame, scopeAmplitude } =
  await loadSource(new URL('../src/features/scope/model.ts', import.meta.url))
const { sampleRate } = await loadSource(new URL('../src/shared/rate.ts', import.meta.url))
const { createScopeDriver } =
  await loadSource(new URL('../src/features/scope/driver.ts', import.meta.url))
const { drawScope } =
  await loadSource(new URL('../src/features/scope/paint.ts', import.meta.url))

const event = (type, payload, session_id = 'focus') => ({ type, payload, session_id })

test('counts every distinct text chunk in a one-second window and caps gain input', () => {
  let state = idleScope('focus')
  state = scopeEvent(state, event('message.delta', { text: '字🌟ab', turn_id: 'a', offset: 0 }), 0, 0)
  const duplicate = scopeEvent(state, event('message.delta', { text: '字🌟ab', turn_id: 'a', offset: 0 }), 100, 10)
  assert.equal(duplicate, state)
  state = scopeEvent(state, event('message.delta', { text: '01234567', turn_id: 'a', offset: 5 }), 750, 50)
  assert.equal(sampleRate(state.samples, 999), 3)
  assert.equal(sampleRate(state.samples, 1_000), 2)
  assert.equal(sampleRate(state.samples, 1_750), 0)
  assert.equal(scopeAmplitude(40, 2), 1)
  assert.equal(scopeAmplitude(200, 1.7), 1.7)
})

test('does not borrow another session or let an old stream restart a sealed turn', () => {
  const idle = idleScope('focus')
  assert.equal(scopeEvent(idle, event('message.start', {}, 'other'), 0, 0), idle)
  assert.equal(scopeEvent(idle, { ...event('message.start', {}), replayed: true }, 1, 1), idle)
  let state = scopeEvent(idle, event('thinking.delta', { text: 'x' }), 10, 10)
  assert.equal(scopeFrame(state, 10, 10, 1).amplitude, 0.2)
  state = scopeEvent(state, event('message.delta', { text: 'delta' }), 15, 15)
  assert.equal(scopeEvent(state, event('message.start', {}), 16, 16), state)
  assert.equal(scopeEvent(state, event('message.delta', { text: null }), 20, 20), state)
  state = scopeEvent(state, event('error', { message: 'fixture' }), 50, 50)
  assert.equal(scopeEvent(state, event('message.delta', { text: 'late' }), 51, 51), state)
  assert.equal(scopeFrame(state, 51, 51, 1).marks.at(-1).error, true)
  assert.equal(scopeEvent(state, event('message.start', {}), 60, 60).phase, 'thinking')
  assert.deepEqual(idleScope('other').samples, [])
})

test('pairs concurrent tool marks and handles completion arriving before a start', () => {
  let state = idleScope('focus')
  state = scopeEvent(state, event('tool.start', { tool_id: 'a' }), 0, 0)
  state = scopeEvent(state, event('tool.start', { tool_id: 'b' }), 20, 20)
  state = scopeEvent(state, event('tool.complete', { tool_id: 'a' }), 40, 40)
  state = scopeEvent(state, event('tool.complete', { tool_id: 'c' }), 50, 50)
  state = scopeEvent(state, event('tool.start', { tool_id: 'c' }), 60, 60)
  assert.deepEqual(state.marks.map(({ id, active }) => [id, active]), [['a', false], ['b', true], ['c', false]])
  assert.equal(scopeFrame(state, 100, 100, 1).marks[2].position > scopeFrame(state, 100, 100, 1).marks[0].position, true)
})

test('simulated animation clock stops requesting frames after a 1.2-second tail', () => {
  let now = 0
  let callback
  let requests = 0
  const frames = []
  const scope = createScopeDriver({
    sessionId: 'focus',
    now: () => now,
    schedule(next) {
      callback = next
      requests += 1
      return () => { callback = undefined }
    },
    timeout: () => assert.fail('full motion should use its active frame loop'),
    paint: view => frames.push(view),
  })
  scope.configure({ motion: 'full', gain: 1, osReduced: false })
  assert.equal(requests, 0)
  scope.handle(event('message.start', {}))
  assert.equal(requests, 1)
  assert.equal(callback(0), true)
  now = 100
  assert.equal(callback(100), true)
  scope.handle(event('message.complete', {}))
  assert.equal(callback(1_299), true)
  now = 1_300
  assert.equal(callback(1_300), false)
  callback = undefined // driving scheduler discards a callback on false
  assert.equal(frames.at(-1).amplitude, 0)
  assert.equal(frames.at(-1).active, false)
  scope.handle(event('message.delta', { text: 'late' }))
  assert.equal(requests, 1)
})

test('disabled motion stays flat, expires the displayed rate, and never schedules a frame', () => {
  let now = 0
  let timer
  let last
  const scope = createScopeDriver({
    sessionId: 'focus', now: () => now,
    schedule: () => assert.fail('off must never schedule animation'),
    timeout(next) { timer = next; return () => { timer = undefined } },
    paint: (frame, time, flat) => { last = { frame, time, flat } },
  })
  scope.configure({ motion: 'off', gain: 1, osReduced: false })
  scope.handle(event('message.delta', { text: '1234' }))
  assert.equal(last.frame.rate, 1)
  assert.equal(last.flat, true)
  now = 1_000
  timer()
  assert.equal(last.frame.rate, 0)
  scope.dispose()
})

test('uses a 2× backing store for a Retina canvas without changing its geometry', () => {
  const transforms = []
  const context = {
    setTransform: (...args) => transforms.push(args),
    clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
  }
  const canvas = { width: 0, height: 0, getContext: () => context }
  drawScope(canvas, scopeFrame(idleScope('focus'), 0, 0, 1), 0, false,
    { primary: '#2B54D6', mutedForeground: '#6B6861' }, 2)
  assert.equal(canvas.width, 192)
  assert.equal(canvas.height, 36)
  assert.deepEqual(transforms, [[2, 0, 0, 2, 0, 0]])
})
