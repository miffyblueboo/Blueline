import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { subscribeGatewayEvent } = await loadSource(new URL('../src/shared/events.ts', import.meta.url))

function gateway() {
  const listeners = new Map()
  const timers = new Set()
  const disposers = []
  const delays = []
  const type = 'message.delta'
  const ctx = {
    onEvent(eventType, listener) {
      listeners.set(eventType, listener)
      return () => listeners.delete(eventType)
    },
    onDispose(dispose) {
      disposers.push(dispose)
    },
    setTimeout(callback, delay) {
      delays.push(delay)
      timers.add(callback)
      return () => timers.delete(callback)
    },
  }
  const received = []
  return {
    delays,
    received,
    listeners,
    timers,
    subscribe: interval => subscribeGatewayEvent(ctx, type, event => received.push(event), interval),
    emit: event => listeners.get(type)?.(event),
    expire() {
      const [callback] = timers
      assert.ok(callback, 'expected a pending throttle timer')
      timers.delete(callback)
      callback()
    },
    unload: () => disposers.forEach(dispose => dispose()),
  }
}

test('delivers the first event immediately and the latest event in each throttle window', () => {
  const g = gateway()
  const unsubscribe = g.subscribe()
  g.emit('first')
  g.emit('discarded')
  g.emit('latest')
  assert.deepEqual(g.received, ['first'])
  g.expire()
  assert.deepEqual(g.received, ['first', 'latest'])
  g.expire()
  assert.equal(g.timers.size, 0)
  g.emit('next')
  assert.deepEqual(g.received, ['first', 'latest', 'next'])
  assert.deepEqual(g.delays, [100, 100, 100])
  unsubscribe()
})

test('delivers every event without a timer at zero interval', () => {
  const g = gateway()
  const unsubscribe = g.subscribe(0)
  g.emit('one')
  g.emit('two')
  unsubscribe()
  g.emit('three')
  assert.deepEqual(g.received, ['one', 'two'])
  assert.equal(g.timers.size, 0)
})

test('unsubscribing retires the listener, timer and pending event', () => {
  const g = gateway()
  const unsubscribe = g.subscribe(25)
  g.emit('visible')
  g.emit('pending')
  unsubscribe()
  unsubscribe()
  g.emit('ignored')
  assert.deepEqual(g.received, ['visible'])
  assert.deepEqual(g.delays, [25])
  assert.equal(g.listeners.size, 0)
  assert.equal(g.timers.size, 0)
})

test('plugin unload runs the throttle cleanup', () => {
  const g = gateway()
  g.subscribe()
  g.emit('leading')
  g.emit('pending')
  g.unload()
  assert.deepEqual(g.received, ['leading'])
  assert.equal(g.listeners.size, 0)
  assert.equal(g.timers.size, 0)
})
