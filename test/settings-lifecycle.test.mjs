import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { atom, host, mountSlot } from './mock-feature-runtime.mjs'

const stubs = new URL('./mock-feature-runtime.mjs', import.meta.url)
const { outputFiles: [bundle] } = await build({
  entryPoints: [fileURLToPath(new URL('../desktop/plugin.js', import.meta.url))],
  bundle: true,
  write: false,
  format: 'esm',
  plugins: [{
    name: 'mock-feature-runtime',
    setup(build) {
      build.onResolve({ filter: /^(react(\/jsx-runtime)?|@hermes\/plugin-sdk)$/ }, () => ({
        path: stubs.href, external: true,
      }))
    },
  }],
})
const { default: plugin } = await import('data:text/javascript;base64,' + Buffer.from(bundle.text).toString('base64'))

function pageRows(page) {
  const view = page.render()
  let rows
  const panel = mountSlot(() => {
    const root = view.type(view.props)
    rows = root.props.children
    return root
  })
  panel.unmount()
  return rows
}

test('turning off components disposes their gateway, atom and timer subscriptions and blocks new RPCs', async t => {
  globalThis.window = Object.assign(new EventTarget(), {
    matchMedia: () => Object.assign(new EventTarget(), { matches: true }),
  })
  globalThis.document = Object.assign(new EventTarget(), { hasFocus: () => true })
  const paneVisible = atom(true)
  const nativeIntro = atom(true)
  host.paneVisibility = () => paneVisible
  host.settings = { get: () => nativeIntro.get(), subscribe: (_, update) => nativeIntro.subscribe(update) }
  t.after(() => {
    delete globalThis.window
    delete globalThis.document
    delete host.paneVisibility
    delete host.settings
  })
  const request = t.mock.method(host, 'request')
  const slots = new Map()
  const gateway = new Set()
  const timers = new Set()
  const storage = new Map()
  const disposers = []
  let pages
  let locale = 'en'
  const localeListeners = []
  let messages
  const ctx = {
    storage: { get: (key, fallback) => storage.get(key) ?? fallback, set: (key, value) => storage.set(key, value) },
    register(slot) {
      slots.set(slot.id, slot)
      return () => slots.delete(slot.id)
    },
    onDispose: dispose => disposers.push(dispose),
    registerSettingsPage(page) {
      pages = page
      return () => { pages = undefined }
    },
    i18n: {
      register: bundles => { messages = bundles },
      t: key => key.split('.').reduce((value, part) => value[part], messages[locale]),
      onLocaleChange: callback => localeListeners.push(callback),
    },
    onEvent(type, callback) {
      const registration = { type, callback }
      gateway.add(registration)
      return () => gateway.delete(registration)
    },
    setTimeout(callback) {
      timers.add(callback)
      return () => timers.delete(callback)
    },
  }
  plugin.register(ctx)
  assert.deepEqual([...slots.values()].filter(slot => slot.area === 'top').map(slot => slot.id),
    ['band', 'notes', 'draft-opening', 'companion-anchor'])
  const draftOpening = mountSlot(slots.get('draft-opening').render)
  assert.deepEqual(draftOpening.classes, [], 'the draft opening stays hidden in an existing chat')
  draftOpening.unmount()
  await t.test('the draft waveform takes over only when the native intro is off', () => {
    const render = slots.get('draft-opening').render
    const check = visible => {
      const view = mountSlot(render)
      const classes = view.classes.flatMap(value => value.split(' '))
      view.unmount()
      assert.equal(classes.includes('bl-opening-draft'), visible)
      assert.ok(!classes.includes('bl-opening-portrait'))
    }
    const focused = host.state.focusedSessionId.get()
    const stored = host.state.focusedStoredSessionId.get()
    host.state.focusedSessionId.set(null)
    host.state.focusedStoredSessionId.set(null)
    try {
      check(false)
      nativeIntro.set(false)
      check(true)
      host.state.focusedStoredSessionId.set(stored)
      check(false)
    } finally {
      nativeIntro.set(true)
      host.state.focusedSessionId.set(focused)
      host.state.focusedStoredSessionId.set(stored)
    }
  })
  assert.equal(slots.has('vial') || slots.has('effort') || slots.has('filmstrip'), false)
  const metrics = slots.get('metrics')
  assert.equal(metrics.area, 'actions')
  const metricView = mountSlot(metrics.render)
  host.state.focusedUsage.set({ context_percent: 80, avg_tps: 20, cache_hit_pct: 60 })
  const secondMetricView = mountSlot(metrics.render)
  const trigger = view => view.elements.find(element => element.props.className === 'bl-metrics-button')
  assert.deepEqual(trigger(secondMetricView).props.children, trigger(metricView).props.children)
  assert.ok(Array.isArray(trigger(secondMetricView).props.children))
  assert.equal(trigger(secondMetricView).props.children[0].type, 'svg')
  host.state.focusedUsage.set(null)
  assert.ok(metricView.classes.includes('bl-metrics-button'))
  assert.equal(gateway.size, 0)
  metricView.unmount()
  secondMetricView.unmount()
  assert.equal(gateway.size, 0)
  assert.equal(request.mock.callCount(), 0)

  await t.test('plugin manifest, npm package and rendered About page show the same version', async () => {
    const [manifest, pkg, lock] = await Promise.all(['../plugin.yaml', '../package.json', '../package-lock.json']
      .map(path => readFile(new URL(path, import.meta.url), 'utf8')))
    const version = manifest.match(/^version:\s*(\S+)$/m)?.[1]
    assert.ok(version)
    assert.equal(JSON.parse(pkg).version, version)
    assert.equal(JSON.parse(lock).packages[''].version, version)
    const about = pageRows(pages.children.find(page => page.id === 'about'))
    assert.equal(about.find(row => row.props.title === 'settings.version').props.action, version)
  })

  const enPages = pages.children.map(page => page.title)
  assert.deepEqual(enPages, ['Components', 'About'])
  for (const [language, labels] of [['zh', ['组件', '关于']], ['ja', ['コンポーネント', '情報']]]) {
    locale = language
    localeListeners.forEach(listener => listener())
    assert.deepEqual(pages.children.map(page => page.title), labels)
  }

  const controls = pageRows(pages.children.find(page => page.id === 'components'))
  const scope = controls.find(control => control.props.label === 'settings.scope')
  const opening = controls.find(control => control.props.title === 'settings.opening')
  const band = controls.find(control => control.props.label === 'settings.band')
  const features = [
    ['scope', scope, false, 8], ['band', band, false, 0], ['opening', opening, 'off', 0],
  ]
  for (const [id, control, off, listeners] of features) {
    const slot = slots.get(id)
    const render = slot.render ?? (() => slot.data.render({ sessionId: 'test-session' }))
    const visible = mountSlot(render)
    assert.ok(visible.classes.includes('bl-' + id), id)
    assert.equal(gateway.size, listeners, id)
    control.props.onChange(off)
    visible.unmount()
    const disabled = mountSlot(render)
    assert.deepEqual(disabled.classes, [], id)
    assert.equal(gateway.size, 0, id)
    assert.equal(timers.size, 0, id)
    assert.equal(Object.values(host.state).some(atom => atom.count()), false, id + ' ' + Object.entries(host.state).filter(([, atom]) => atom.count()).map(([name, atom]) => name + ':' + atom.count()).join(','))
    disabled.unmount()
  }
  const componentPage = pages.children.find(page => page.id === 'components')
  const metricsControl = controls.find(control => control.props.label === 'settings.metrics')
  metricsControl.props.onChange(false)
  const disabledMetrics = mountSlot(metrics.render)
  assert.deepEqual(disabledMetrics.classes, [])
  assert.equal(gateway.size, 0)
  assert.equal(timers.size, 0)
  disabledMetrics.unmount()

  const pane = slots.get('companion')
  const runtime = pane.render().props.runtime
  const overviewPane = mountSlot(pane.render)
  assert.ok(overviewPane.classes.includes('bl-companion-info'))
  assert.ok(!overviewPane.classes.includes('bl-companion-stage'))
  overviewPane.unmount()
  host.revealPane = t.mock.fn(() => paneVisible.set(true))
  t.after(() => { delete host.revealPane })
  runtime.toggle()
  const livePane = mountSlot(pane.render)
  assert.ok(!livePane.classes.includes('bl-companion-progress'))
  host.state.focusedUsage.set({ context_percent: 0 })
  const zeroContextPane = mountSlot(pane.render)
  assert.ok(zeroContextPane.classes.includes('bl-companion-progress'))
  zeroContextPane.unmount()
  host.state.focusedUsage.set(null)
  assert.equal(gateway.size, 1)
  assert.equal(timers.size, 1)
  assert.equal(pane.title, '蓝线')
  const face = livePane.elements.find(element => element.props.className === 'bl-companion-stage')
  face.props.onClick()
  assert.equal(slots.get('companion'), pane)
  const shrink = livePane.elements.find(element => element.props.className === 'bl-companion-shrink')
  shrink.props.onClick()
  assert.equal(storage.get('blueline.companion.expanded'), false)
  assert.equal(slots.get('companion'), pane)
  const overviewAgain = mountSlot(pane.render)
  assert.ok(overviewAgain.classes.includes('bl-companion-info'))
  assert.ok(!overviewAgain.classes.includes('bl-companion-stage'))
  overviewAgain.unmount()
  assert.equal(paneVisible.get(), true)
  assert.equal(runtime.visible.get(), false)
  runtime.toggle()
  assert.equal(slots.get('companion').render, pane.render)
  assert.equal(host.revealPane.mock.calls[0].arguments[0], 'blueline:companion')
  assert.equal(runtime.visible.get(), true)
  const settingsView = mountSlot(componentPage.render)
  const nameInput = settingsView.elements.find(element => element.type === 'input' && element.props.type === 'text')
  nameInput.props.onBlur({ currentTarget: { value: '  miffy  ' } })
  assert.equal(slots.get('companion').title, 'miffy')
  assert.equal(slots.get('companion').render, pane.render)
  assert.equal(storage.get('blueline.companion.name'), 'miffy')
  settingsView.unmount()
  const avatarControl = controls.find(control => control.props.label === 'settings.avatar')
  const paneControl = controls.find(control => control.props.label === 'settings.pane')
  avatarControl.props.onChange(false)
  paneControl.props.onChange(false)
  assert.equal(slots.has('companion'), false)
  livePane.unmount()
  const disabledAvatar = mountSlot(slots.get('companion-anchor').render)
  assert.deepEqual(disabledAvatar.classes, [])
  disabledAvatar.unmount()
  assert.equal(gateway.size, 0)
  assert.equal(timers.size, 0)
  paneControl.props.onChange(true)
  assert.equal(slots.get('companion').title, 'miffy')
  assert.equal(request.mock.callCount(), 0)

  await t.test('the portrait follows the saved size across drafts, chats and plugin reloads', () => {
    const initial = host.state.focusedSessionId.get()
    const initialStored = host.state.focusedStoredSessionId.get()
    const flushRestore = () => {
      assert.equal(timers.size, 1)
      const callback = timers.values().next().value
      timers.delete(callback)
      callback()
    }
    const focus = id => {
      host.state.focusedSessionId.set(id)
      host.state.focusedStoredSessionId.set(id)
      paneVisible.set(false)
    }

    avatarControl.props.onChange(true)
    assert.equal(storage.get('blueline.companion.expanded'), true)
    focus(null)
    flushRestore()
    assert.equal(runtime.visible.get(), true)
    focus('another-session')
    flushRestore()
    assert.equal(runtime.visible.get(), true)

    disposers.splice(0).forEach(dispose => dispose())
    paneVisible.set(false)
    plugin.register(ctx)
    flushRestore()
    const reloadedPane = slots.get('companion')
    const portrait = mountSlot(reloadedPane.render)
    assert.ok(portrait.classes.includes('bl-companion-stage'))
    portrait.elements.find(element => element.props.className === 'bl-companion-shrink').props.onClick()
    portrait.unmount()
    focus(null)
    assert.equal(timers.size, 0)
    assert.equal(storage.get('blueline.companion.expanded'), false)
    host.state.focusedSessionId.set(initial)
    host.state.focusedStoredSessionId.set(initialStored)
  })
  disposers.forEach(dispose => dispose())
})
