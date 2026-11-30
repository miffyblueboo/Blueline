import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { levels, levelAt, stepLevel, selectionIndex, createEffortSession } =
  await loadSource(new URL('../src/features/effort/model.ts', import.meta.url))

test('fallback exposes six levels and drag or arrow steps cannot select expensive tiers', () => {
  assert.deepEqual(levels, ['none', 'minimal', 'low', 'medium', 'high', 'xhigh'])
  assert.equal(levelAt(-1), 'none')
  assert.equal(levelAt(0.63), 'medium')
  assert.equal(levelAt(1.2), 'xhigh')
  assert.equal(stepLevel('none', -1), 'none')
  assert.equal(stepLevel('low', 1), 'medium')
  assert.equal(stepLevel('xhigh', 1), 'xhigh')
  assert.equal(stepLevel('ultra', -1), 'xhigh')
  assert.equal(selectionIndex('ultra'), 5)
})

function fixture(response) {
  const states = []
  const errors = []
  const requests = []
  let current = 'medium'
  const controller = createEffortSession({
    sessionId: 'runtime-1', profile: 'default',
    publish: state => states.push(state),
    reportError: error => errors.push(error),
    async request(method, params) {
      requests.push([method, params])
      if (method === 'config.get') return { value: current }
      if (response instanceof Error) throw response
      if (response.status !== 'deferred') current = response.value
      return response
    },
  })
  return { states, errors, requests, controller, selectNative: value => { current = value } }
}

test('optimistically displays a choice, scopes the write and then reads confirmed state', async () => {
  const { states, requests, controller } = fixture({ value: 'high' })
  await controller.refresh()
  const pending = controller.commit('high')
  assert.equal(states.at(-1).saving, true)
  assert.equal(states.at(-1).value, 'high')
  await pending
  assert.deepEqual(states.at(-1), { value: 'high', wire: '', saving: false, deferred: false })
  assert.deepEqual(requests.map(r => r[0]), ['config.get', 'config.set', 'config.get'])
  assert.deepEqual(requests[1][1], { key: 'reasoning', session_id: 'runtime-1', profile: 'default', value: 'high', scope: 'session' })
})

test('deferred pick keeps its next-turn mark past a refresh until the next turn', async () => {
  const { states, controller, selectNative } = fixture({ status: 'deferred', value: 'xhigh' })
  await controller.refresh()
  await controller.commit('xhigh')
  assert.equal(states.at(-1).value, 'xhigh')
  assert.equal(states.at(-1).deferred, true)
  controller.startTurn() // delayed start notification for the still-running turn
  assert.equal(states.at(-1).deferred, true)
  controller.endTurn()
  assert.equal(states.at(-1).deferred, true)
  selectNative('xhigh')
  controller.startTurn()
  assert.equal(states.at(-1).deferred, false)
})

test('an accepted request with no change in the session restores the actual level', async () => {
  const { states, errors, controller } = fixture({ value: 'medium' })
  await controller.refresh()
  await controller.commit('low')
  assert.equal(errors.length, 1)
  assert.deepEqual(states.at(-1), { value: 'medium', wire: '', saving: false, deferred: false })
})

test('a failed write restores the last confirmed choice and reports the failure', async () => {
  const error = new Error('refused')
  const { states, errors, controller } = fixture(error)
  await controller.refresh()
  await controller.commit('high')
  assert.equal(states.at(-1).value, 'medium')
  assert.deepEqual(errors, [error])
})

test('native session updates refresh the label and preserve the reported wire clamp', async () => {
  const { states, controller, selectNative } = fixture({ value: 'high' })
  await controller.refresh()
  selectNative('ultra')
  controller.observe({ reasoning_effort: 'ultra', reasoning_effort_wire: 'max' })
  await Promise.resolve()
  assert.deepEqual(states.at(-1), { value: 'ultra', wire: 'max', saving: false, deferred: false })
})

test('ignores pending replies after the session is disposed', async () => {
  let finish
  const states = []
  const controller = createEffortSession({
    sessionId: 'changed', profile: 'default',
    request: () => new Promise(resolve => { finish = resolve }),
    publish: state => states.push(state),
    reportError() {},
  })
  const pending = controller.refresh()
  controller.dispose()
  finish({ value: 'low' })
  await pending
  assert.deepEqual(states, [])
})
