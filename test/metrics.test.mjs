import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { chooseRate, contextTicks, resetCountdown, selectQuota } =
  await loadSource(new URL('../src/features/metrics/model.ts', import.meta.url))
const { trackReading } = await loadSource(new URL('../src/features/metrics/tracker.ts', import.meta.url))
const {
  PRESET_STORAGE_KEY, addPreset, loadPresets, matchesPreset, normalizeCatalog, removePreset, savePresets,
} = await loadSource(new URL('../src/features/metrics/presets.ts', import.meta.url))

test('stream rate takes priority over the idle average, including a valid zero', () => {
  assert.equal(chooseRate(17.375, 9.5), 17.375)
  assert.equal(chooseRate(0, 9.5), 0)
  assert.equal(chooseRate(null, 9.5), 9.5)
  assert.equal(chooseRate(null, undefined), null)
  assert.equal(chooseRate(null, Number.NaN), null)
})

test('context ticks use quarters', () => {
  assert.deepEqual(contextTicks(512_000).map(tick => tick.tokens), [384_000, 256_000, 128_000])
  assert.deepEqual(contextTicks(8).map(tick => tick.tokens), [6, 4, 2])
  assert.deepEqual(contextTicks(0), [])
  assert.deepEqual(contextTicks(undefined), [])
})

test('TTFT starts on a real turn, survives completion and is cleared on focus change', () => {
  const events = new Map()
  let focus = { sessionId: 'current', connectionId: 'local' }
  let focusChanged
  let clock = 0
  let expire
  let reading
  const stop = trackReading({
    focus: () => focus,
    watchFocus(listener) {
      focusChanged = listener
      return () => { focusChanged = undefined }
    },
    onEvent(type, fn) {
      events.set(type, fn)
      return () => events.delete(type)
    },
    timeout(fn) {
      expire = fn
      return () => { expire = undefined }
    },
    now: () => clock,
    publish: next => { reading = next },
  })
  const receive = (type, payload, session_id = 'current', connectionId = 'local') =>
    events.get(type)({ type, payload, session_id, connectionId })

  receive('message.start', { turn_id: 'one' })
  clock = 350
  receive('message.delta', { text: 'ignored' }, 'other')
  receive('message.delta', { text: 'ignored' }, 'current', 'another-connection')
  receive('message.delta', { text: '' })
  assert.deepEqual(reading, { rate: null, ttftMs: null })
  clock = 540
  receive('message.delta', { text: 'abcd', turn_id: 'one', offset: 0 })
  assert.deepEqual(reading, { rate: 1, ttftMs: 540 })
  clock = 1_540
  expire()
  assert.deepEqual(reading, { rate: 0, ttftMs: 540 })
  receive('message.complete', { turn_id: 'one' })
  assert.deepEqual(reading, { rate: null, ttftMs: 540 })
  receive('message.start', { turn_id: 'two' })
  receive('message.complete', { turn_id: 'two' })
  assert.deepEqual(reading, { rate: null, ttftMs: null })

  receive('message.start', { turn_id: 'three' })
  clock = 1_810
  receive('message.delta', { text: 'abcd', turn_id: 'three', offset: 0 })
  assert.deepEqual(reading, { rate: 1, ttftMs: 270 })
  focus = { sessionId: 'other', connectionId: 'local' }
  focusChanged()
  receive('message.delta', { text: 'old session' })
  assert.deepEqual(reading, { rate: null, ttftMs: null })
  stop()
  assert.equal(events.size, 0)
  assert.equal(expire, undefined)
})

test('records countdowns and chooses a real quota gauge before account lines', () => {
  assert.deepEqual(resetCountdown(16_680_000, 0), { hours: 4, minutes: 38 })
  assert.deepEqual(resetCountdown(61_000, 1_001), { hours: 0, minutes: 1 })
  assert.equal(resetCountdown(120_000, 120_000), null)
  assert.equal(resetCountdown(null, 0), null)
  assert.deepEqual(selectQuota({ id: 'day', label: 'Today', used_bp: 4_210, resets_at_ms: 15_000 }, ['fallback']),
    { kind: 'gauge', label: 'Today', used: 42.1, resets: 15_000 })
  assert.deepEqual(selectQuota(undefined, ['one', '', 'two', null, 'three', 'four']),
    { kind: 'lines', lines: ['one', 'two', 'three'] })
  assert.deepEqual(selectQuota(undefined, []), { kind: 'none' })
})

test('restores the measured TTFT on plugin reload for only the owning stored session', () => {
  const history = new Map()
  const events = new Map()
  let now = 0
  let reading
  let focus = { sessionId: 'live-1', storedSessionId: 'saved', connectionId: 'local', profile: 'test' }
  const mount = () => trackReading({
    focus: () => focus,
    watchFocus: () => () => {},
    onEvent(type, receive) {
      events.set(type, receive)
      return () => events.delete(type)
    },
    timeout: () => () => {},
    now: () => now,
    publish: value => { reading = value },
    history: {
      get: key => history.get(key) ?? null,
      set: (key, value) => value === null ? history.delete(key) : history.set(key, value),
    },
  })
  const send = (type, payload) => events.get(type)({
    type, payload, session_id: focus.sessionId, connectionId: focus.connectionId, profile: focus.profile,
  })
  let stop = mount()
  send('message.start', {})
  now = 250
  send('message.delta', { text: 'abcd', turn_id: 'turn-1' })
  send('message.complete', {})
  assert.equal(reading.ttftMs, 250)
  stop()

  reading = undefined
  focus = { ...focus, sessionId: 'live-2' }
  stop = mount()
  assert.deepEqual(reading, { rate: null, ttftMs: 250 })
  stop()

  const owner = focus
  for (const outsider of [{ ...owner, connectionId: 'other' }, { ...owner, profile: 'other' }, { ...owner, storedSessionId: 'different' }]) {
    focus = outsider
    reading = undefined
    stop = mount()
    assert.deepEqual(reading, { rate: null, ttftMs: null })
    stop()
  }

  focus = owner
  stop = mount()
  send('message.start', {})
  assert.deepEqual(reading, { rate: null, ttftMs: null })
  stop()
  stop = mount()
  assert.deepEqual(reading, { rate: null, ttftMs: null })
  stop()
})

test('model console presets start empty for user creation, normalize providers, persist in storage and match active combinations', () => {
  const catalog = normalizeCatalog({
    provider: 'openai-api',
    model: 'gpt-6.2-sol',
    providers: [
      { slug: 'openai-api', name: 'OpenAI API', authenticated: true, models: ['gpt-6.2-sol', 'gpt-6-luna'] },
      { slug: 'xai-oauth', name: 'xAI Grok', authenticated: true, models: ['grok-4.6'] },
      { slug: 'unauthed', name: 'Unauthed', authenticated: false, models: ['hidden-model'] },
    ],
  })
  assert.equal(catalog.providers.length, 2)
  assert.deepEqual(catalog.providers.map(p => p.label), ['OpenAI', 'Grok'])
  assert.equal(catalog.choices.some(c => c.model === 'hidden-model'), false)

  const bag = new Map()
  const storage = {
    get: (k, fallback) => (bag.has(k) ? bag.get(k) : fallback),
    set: (k, v) => bag.set(k, v),
  }

  // Starts empty instead of pre-seeding unsolicited cartridges.
  const initial = loadPresets(storage)
  assert.deepEqual(initial, [])

  const withDev = addPreset(initial, { name: '开发', provider: 'openai-api', model: 'gpt-6.2-sol', effort: 'high' })
  const withResearch = addPreset(withDev, { name: '调研', provider: 'xai-oauth', model: 'grok-4.6', effort: 'max' })
  assert.equal(withResearch.length, 2)
  assert.equal(matchesPreset(withResearch[0], 'gpt-6.2-sol', 'openai-api', 'high'), true)
  assert.equal(matchesPreset(withResearch[0], 'gpt-6.2-sol', 'openai-api', 'medium'), false)
  assert.equal(matchesPreset(withResearch[1], 'grok-4.6', 'xai-oauth', 'max'), true)

  savePresets(storage, withResearch)
  assert.ok(bag.has(PRESET_STORAGE_KEY))

  const reloaded = loadPresets(storage)
  assert.deepEqual(reloaded.map(p => [p.name, p.model, p.effort]), [
    ['开发', 'gpt-6.2-sol', 'high'],
    ['调研', 'grok-4.6', 'xhigh'],
  ])

  const trimmed = removePreset(reloaded, reloaded[0].id)
  savePresets(storage, trimmed)
  assert.equal(loadPresets(storage).length, 1)
})

const { applyPick } = await loadSource(new URL('../src/features/metrics/switch.ts', import.meta.url))
const pick = { model: 'chosen', provider: 'account', effort: 'high' }
const scope = { session_id: 'same-chat', profile: 'default' }
const applied = { model: 'chosen', provider: 'account', reasoning_effort: 'high' }
const conflict = Object.assign(new Error('revision_conflict'), { data: { reason: 'revision_conflict' } })

test('a stale reply after both settings landed is success without another write', async () => {
  const calls = []
  const result = await applyPick(async (method, params) => {
    calls.push(method)
    if (method === 'session.info') return applied
    assert.deepEqual(params.payload, { model: 'chosen', provider: 'account', reasoning: 'high' })
    throw conflict
  }, scope, pick, true, () => true)
  assert.equal(result.status, 'switched')
  assert.deepEqual(calls, ['session.model', 'session.info'])
})

test('a stale reply with the wrong effort retries the whole cartridge once', async () => {
  let writes = 0
  const result = await applyPick(async method => {
    if (method === 'session.info') return { ...applied, reasoning_effort: 'low' }
    if (++writes === 1) throw conflict
    return { ...applied, effort: 'high' }
  }, scope, pick, true, () => true)
  assert.equal(writes, 2)
  assert.equal(result.status, 'switched')
})

test('a busy session and a confirmation request never paint a completed cartridge', async () => {
  for (const [receipt, expected] of [[{ status: 'deferred' }, 'deferred'],
    [{ confirm_required: true, confirm: 'new-token' }, 'confirm']]) {
    assert.equal((await applyPick(async () => receipt, scope, pick, true, () => true)).status, expected)
  }
})

test('a draft verifies its own model before changing effort and reads both values back', async () => {
  const methods = []
  let level = 'low'
  const result = await applyPick(async (method, params) => {
    methods.push(method)
    if (method === 'session.info') return { ...applied, reasoning_effort: level }
    assert.equal(params.key, 'reasoning')
    level = params.value
    throw conflict
  }, scope, pick, true, () => true, undefined, true)
  assert.equal(result.status, 'switched')
  assert.deepEqual(methods, ['session.info', 'config.set', 'session.info'])
})

test('legacy selection sends one scoped model and effort request and verifies both', async () => {
  const result = await applyPick(async (method, params) => {
    if (method === 'config.set') {
      assert.equal(params.value, 'chosen --provider account --reasoning high --session')
      return { value: 'chosen' }
    }
    return method === 'model.options' ? applied : { value: 'low' }
  }, scope, pick, false, () => true)
  assert.equal(result.status, 'effortPending')
})

const { metricsCSS } = await loadSource(new URL('../src/features/metrics/style.ts', import.meta.url))

test('metrics leading slot matches the 36px composer row height and centers its trigger without overriding parent alignment', () => {
  const slotRule = metricsCSS.match(/\.bl-metrics-slot\{([^}]*)\}/)?.[1]
  assert.ok(slotRule, 'expected .bl-metrics-slot rule in metricsCSS')
  assert.match(slotRule, /display:\s*(?:inline-)?flex\b/, '.bl-metrics-slot must use flex layout so the icon button never shifts on inline baselines')
  assert.match(slotRule, /align-items:\s*center\b/, '.bl-metrics-slot must vertically center its button')
  assert.match(slotRule, /height:\s*(?:2\.25rem|36px)\b/, '.bl-metrics-slot must match the 36px composer control row so it aligns with the native + button')
  assert.doesNotMatch(slotRule, /align-self:\s*center\b/, '.bl-metrics-slot must follow the host row alignment in multi-line composers instead of forcing align-self:center')
})
