import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const {
  PRESET_STORAGE_KEY, addPreset, loadPresets, matchesPreset, normalizeCatalog, removePreset, savePresets,
} = await loadSource(new URL('../src/features/metrics/presets.ts', import.meta.url))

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

const { metricsCSS } = await loadSource(new URL('../src/features/metrics/style.ts', import.meta.url))
const { formatCartModel, formatCartEffort } = await loadSource(new URL('../src/features/metrics/presets.ts', import.meta.url))

test('metrics leading slot matches the 36px composer row height and centers its trigger without overriding parent alignment', () => {
  const slotRule = metricsCSS.match(/\.bl-metrics-slot\{([^}]*)\}/)?.[1]
  assert.ok(slotRule, 'expected .bl-metrics-slot rule in metricsCSS')
  assert.match(slotRule, /display:\s*(?:inline-)?flex\b/, '.bl-metrics-slot must use flex layout so the icon button never shifts on inline baselines')
  assert.match(slotRule, /align-items:\s*center\b/, '.bl-metrics-slot must vertically center its button')
  assert.match(slotRule, /height:\s*(?:2\.25rem|36px)\b/, '.bl-metrics-slot must match the 36px composer control row so it aligns with the native + button')
  assert.doesNotMatch(slotRule, /align-self:\s*center\b/, '.bl-metrics-slot must follow the host row alignment in multi-line composers instead of forcing align-self:center')
})

test('formatCartModel and formatCartEffort format compact cartridge pill labels', () => {
  assert.equal(formatCartModel('openai-codex/gpt-6.2-sol'), 'GPT-6.2-sol')
  assert.equal(formatCartModel('xai/grok-4'), 'Grok-4')
  assert.equal(formatCartModel('  '), '')
  assert.equal(formatCartEffort('medium'), 'Med')
  assert.equal(formatCartEffort('high'), 'High')
  assert.equal(formatCartEffort('xhigh'), 'Max')
  assert.equal(formatCartEffort('none'), 'Off')
  assert.equal(formatCartEffort(''), '')
})
