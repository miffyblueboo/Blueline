import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { createSettings } = await loadSource(new URL('../src/shared/settings.ts', import.meta.url))

function store(initial = {}) {
  const values = new Map(Object.entries(initial))
  const storage = {
    get: (key, fallback) => values.has(key) ? values.get(key) : fallback,
    set: (key, value) => values.set(key, value),
    remove: key => values.delete(key),
  }
  return { settings: createSettings(storage, testAtom), values }
}

function testAtom(current) {
  const listeners = new Set()
  return {
    get: () => current,
    listen(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    set(value) {
      const previous = current
      current = value
      for (const listener of listeners) listener(current, previous)
    },
  }
}

test('settings start with the WP-B defaults', () => {
  assert.deepEqual(store().settings.state.get(), {
    decor: 'standard', motion: 'full', 'layout.width': 'comfortable', 'metrics.enabled': true,
    'vial.enabled': true, 'vial.warnAt': 80,
    'scope.enabled': true, 'scope.gain': 1, 'band.enabled': true, 'notes.enabled': true,
    'opening.mode': 'full',
    'companion.avatar': true, 'companion.pane': true, 'companion.name': '蓝线', 'companion.placement': 'top',
  })
})

test('reads validate persisted values, including boundaries and false', () => {
  const { settings } = store({
    'blueline.decor': 'loud', 'blueline.motion': 'reduced', 'blueline.layout.width': 'max',
    'blueline.vial.enabled': false, 'blueline.vial.warnAt': 95.5,
    'blueline.effort.enabled': 1, 'blueline.scope.enabled': false, 'blueline.scope.gain': 2,
    'blueline.opening.mode': 'mini', 'blueline.companion.name': '  ', 'blueline.companion.placement': 'side',
  })
  assert.deepEqual(settings.state.get(), {
    decor: 'standard', motion: 'reduced', 'layout.width': 'comfortable', 'metrics.enabled': true,
    'vial.enabled': false, 'vial.warnAt': 80,
    'scope.enabled': false, 'scope.gain': 2, 'band.enabled': true, 'notes.enabled': true,
    'opening.mode': 'full',
    'companion.avatar': true, 'companion.pane': true, 'companion.name': '蓝线', 'companion.placement': 'top',
  })
})

test('settings persist under blueline keys and notify subscribers immediately', () => {
  const { settings, values } = store()
  const observed = []
  const stop = settings.state.listen(value => observed.push([value['vial.warnAt'], values.get('blueline.vial.warnAt')]))
  settings.set('vial.warnAt', 50)
  settings.set('vial.warnAt', 50)
  settings.set('vial.warnAt', NaN)
  stop()
  settings.set('vial.warnAt', 95)
  assert.deepEqual(observed, [[50, 50], [80, 80]])
  assert.equal(values.get('blueline.vial.warnAt'), 95)
})

test('restoring defaults resets every setting, persisted values and live subscribers', async () => {
  const { restoreDefaults } = await loadSource(new URL('../src/settings/reset.ts', import.meta.url))
  const { settings, values } = store({
    'blueline.decor': 'off', 'blueline.motion': 'off', 'blueline.layout.width': 'roomy', 'blueline.metrics.enabled': false,
    'blueline.vial.enabled': false, 'blueline.vial.warnAt': 95,
    'blueline.effort.enabled': false, 'blueline.scope.enabled': false, 'blueline.scope.gain': 2,
    'blueline.opening.mode': 'off', 'blueline.companion.avatar': false, 'blueline.companion.pane': false,
    'blueline.companion.name': 'Test', 'blueline.companion.placement': 'top',
  })
  const observed = []
  settings.state.listen(value => observed.push(value))
  restoreDefaults(settings, testAtom)
  const defaults = store().settings.state.get()
  assert.deepEqual(observed.at(-1), defaults)
  assert.deepEqual(settings.state.get(), defaults)
  assert.deepEqual(store(Object.fromEntries(values)).settings.state.get(), defaults)
})

test('legacy filmstrip and effort keys stay in storage but are ignored by v2 settings', () => {
  const legacy = { 'blueline.filmstrip.mode': 'mini', 'blueline.filmstrip.petLines': true, 'blueline.effort.enabled': false }
  const { settings, values } = store(legacy)
  assert.deepEqual(settings.state.get(), store().settings.state.get())
  assert.deepEqual(Object.fromEntries(values), legacy)
})

test('companion name is trimmed and avatar position accepts only the three placements', () => {
  const { settings, values } = store({
    'blueline.companion.avatar': false, 'blueline.companion.pane': false,
    'blueline.companion.name': '  miffy  ', 'blueline.companion.top': 40,
  })
  assert.equal(settings.state.get()['companion.name'], 'miffy')
  assert.equal(settings.state.get()['companion.placement'], 'top')
  assert.equal(Object.hasOwn(settings.state.get(), 'companion.top'), false)
  assert.equal(settings.state.get()['companion.avatar'], false)
  assert.equal(settings.state.get()['companion.pane'], false)
  settings.set('companion.name', '  ' + '蓝'.repeat(16) + '  ')
  assert.equal(values.get('blueline.companion.name'), '蓝'.repeat(16))
  settings.set('companion.name', '蓝'.repeat(17))
  assert.equal(values.get('blueline.companion.name'), '蓝线')
  settings.set('companion.placement', 'figure')
  assert.equal(values.get('blueline.companion.placement'), 'figure')
  settings.set('companion.placement', 'composer')
  assert.equal(values.get('blueline.companion.placement'), 'composer')
  settings.set('companion.placement', 'middle')
  assert.equal(values.get('blueline.companion.placement'), 'top')
  assert.equal(values.get('blueline.companion.top'), 40)
  const invalid = store({ 'blueline.companion.avatar': 'off', 'blueline.companion.pane': 1 })
  assert.equal(invalid.settings.state.get()['companion.avatar'], true)
  assert.equal(invalid.settings.state.get()['companion.pane'], true)
})

test('a v2 companion.position value does not override the top-centre default', () => {
  const { settings } = store({ 'blueline.companion.position': 'composer' })
  assert.equal(settings.state.get()['companion.placement'], 'top')
})
