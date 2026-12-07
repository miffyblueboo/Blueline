import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { loadSource } from './load-source.mjs'

const {
  clampPercent, formatResetLabel, mergeQuotaSources, ringTone,
} = await loadSource(new URL('../src/features/quota/types.ts', import.meta.url))
const { quotaMessages } = await loadSource(new URL('../src/features/quota/messages.ts', import.meta.url))
const { quotaCSS } = await loadSource(new URL('../src/features/quota/style.ts', import.meta.url))

function makeT(locale) {
  return (key, ...args) => {
    const val = key.split('.').reduce((obj, part) => obj?.[part], quotaMessages[locale])
    return typeof val === 'function' ? val(...args) : String(val ?? key)
  }
}
const zhT = makeT('zh')
const enT = makeT('en')

test('mergeQuotaSources combines Hermes OAuth, local Magpie Grok/Codex, Nous billing, and API keys without duplicates', () => {
  const now = Date.UTC(2026, 10, 29, 13, 0, 0)
  const snap = mergeQuotaSources(
    {
      ok: true,
      fetchedAt: now,
      activeId: 'magpie:grok:mif***',
      accounts: [
        {
          id: 'magpie:grok:mif***',
          provider: 'grok',
          name: 'xAI Grok',
          shortLabel: 'Grok',
          source: 'magpie',
          active: true,
          plan: 'SuperGrok',
          usedPercent: 17,
          remainingPercent: 83,
          resetsAt: '2026-12-03T15:15:18Z',
          status: 'ok',
          detail: '7 days · mif***',
        },
        {
          id: 'magpie:codex:mis***',
          provider: 'codex',
          name: 'ChatGPT · prolite',
          shortLabel: 'Prolite',
          source: 'magpie',
          active: false,
          plan: 'prolite',
          usedPercent: 23,
          remainingPercent: 77,
          status: 'ok',
          detail: '7 days · mis***',
        },
        {
          id: 'magpie:deepseek:1',
          provider: 'deepseek',
          name: 'DeepSeek',
          shortLabel: 'DeepSeek',
          source: 'magpie',
          active: false,
          plan: '余额',
          balance: '¥37.39',
          status: 'balance',
          detail: 'Magpie 余额',
        },
      ],
    },
    {
      provider: 'xai-oauth',
      providers: [
        { slug: 'xai-oauth', name: 'xAI Grok OAuth (SuperGrok)', is_current: true, source: 'hermes', authenticated: true },
        { slug: 'nous', name: 'Nous Portal', is_current: false, source: 'hermes', authenticated: true, free_tier: false },
        { slug: 'openai-api', name: 'OpenAI API', is_current: false, source: 'built-in', authenticated: true },
        { slug: 'deepseek', name: 'DeepSeek', is_current: false, source: 'built-in', authenticated: true },
      ],
    },
    {
      ok: true,
      logged_in: true,
      balance_display: '$12.00',
    },
    {
      ok: true,
      logged_in: true,
      current: {
        tier_name: 'Plus',
        monthly_credits: '1000',
        credits_remaining: '420',
        cycle_ends_at: '2026-12-15T00:00:00Z',
      },
    },
    now,
  )

  assert.equal(snap.activeId, 'magpie:grok:mif***')
  // Active Magpie Grok wins over unmeasured hermes:xai-oauth stub and stays first.
  assert.equal(snap.accounts[0].id, 'magpie:grok:mif***')
  assert.equal(snap.accounts[0].active, true)
  assert.equal(snap.accounts.some(a => a.id === 'hermes:xai-oauth'), false)

  // Magpie Codex accounts are normalized to Codex Pro / Codex Plus even from legacy ChatGPT/prolite labels.
  const codexPro = snap.accounts.find(a => a.id === 'magpie:codex:mis***')
  assert.ok(codexPro)
  assert.equal(codexPro.name, 'Codex Pro')
  assert.equal(codexPro.shortLabel, 'Codex Pro')

  // Nous Portal got enriched with subscription credits (58% used / 42% remaining) + $12.00 balance.
  const nous = snap.accounts.find(a => a.id === 'hermes:nous')
  assert.ok(nous)
  assert.equal(nous.plan, 'Plus')
  assert.equal(nous.usedPercent, 58)
  assert.equal(nous.remainingPercent, 42)
  assert.equal(nous.balance, '$12.00')
  assert.equal(nous.status, 'ok')

  // OpenAI API key appears as a configured API key channel.
  const openai = snap.accounts.find(a => a.provider === 'openai-api')
  assert.ok(openai)
  assert.equal(openai.source, 'apikey')
  assert.equal(openai.status, 'configured')

  // Unmeasured DeepSeek API-key stub was deduplicated in favor of Magpie's live balance.
  const deepseeks = snap.accounts.filter(a => a.provider === 'deepseek')
  assert.equal(deepseeks.length, 1)
  assert.equal(deepseeks[0].balance, '¥37.39')
})

test('mergeQuotaSources gracefully falls back to Hermes native RPCs when plugin RPC is unavailable', () => {
  const snap = mergeQuotaSources(
    null,
    {
      provider: 'nous',
      providers: [
        { slug: 'nous', name: 'Nous Portal', is_current: true, source: 'hermes', authenticated: true, free_tier: true },
        { slug: 'openai-api', name: 'OpenAI API', is_current: false, source: 'built-in', authenticated: true },
      ],
    },
    { ok: true, logged_in: true, balance_usd: 0, free_tier: true },
    null,
    1700000000000,
  )

  assert.equal(snap.activeId, 'hermes:nous')
  assert.equal(snap.accounts.length, 2)
  assert.equal(snap.accounts[0].provider, 'nous')
  assert.equal(snap.accounts[0].active, true)
  assert.equal(snap.accounts[0].plan, 'Free')
  assert.equal(snap.accounts[0].balance, null)
  assert.equal(snap.accounts[0].status, 'configured')
  assert.equal(snap.accounts[1].provider, 'openai-api')
})

test('formatResetLabel formats countdowns under 7 days and MM/DD otherwise using real i18n functions', () => {
  const now = Date.UTC(2026, 10, 29, 12, 0, 0)
  assert.equal(formatResetLabel(now + (3 * 24 + 5) * 3600_000, now, zhT), '3天5时 后重置')
  assert.equal(formatResetLabel(now + (4 * 60 + 20) * 60_000, now, zhT), '4时20分 后重置')
  assert.equal(formatResetLabel(now + 18 * 60_000, now, zhT), '18分 后重置')
  assert.equal(formatResetLabel(new Date(2026, 11, 20, 12).getTime(), now, zhT), '12/20 重置')
  assert.equal(formatResetLabel(now + 2 * 3600_000, now, enT), 'Resets in 2h')
  assert.equal(formatResetLabel(null, now, zhT), null)
})

test('quota status button shares its wrapper capsule instead of drawing a second one', () => {
  assert.match(quotaCSS, /\.bl-quota-statusbar\{[^}]*height:20px/)
  assert.match(quotaCSS, /\.bl-quota-pill\{[^}]*border:0;background:transparent/)
  assert.match(quotaCSS, /\.bl-quota-pill:focus-visible\{outline:/)
})

test('ringTone and clampPercent handle thresholds and edge values', () => {
  assert.equal(ringTone(17, 'ok'), 'normal')
  assert.equal(ringTone(69.9, 'ok'), 'normal')
  assert.equal(ringTone(70, 'ok'), 'warn')
  assert.equal(ringTone(87.9, 'ok'), 'warn')
  assert.equal(ringTone(88, 'ok'), 'danger')
  assert.equal(ringTone(10, 'limited'), 'danger')
  assert.equal(ringTone(null, 'balance'), 'normal')

  assert.equal(clampPercent(17.04), 17)
  assert.equal(clampPercent('83.26'), 83.3)
  assert.equal(clampPercent(-5), 0)
  assert.equal(clampPercent(142), 100)
  assert.equal(clampPercent(Number.NaN), null)
  assert.equal(clampPercent(null), null)
})

test('quota_backend obeys Rule 11 (public APIs only, no subscription token or third-party credential store reads) and parses offline Magpie cache', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const source = await readFile(new URL('../quota_backend.py', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /\bget_provider_auth_state\b/)
  assert.doesNotMatch(source, /\burllib_security\b/)
  assert.doesNotMatch(source, /xai-grok-cli|cli-chat-proxy\.grok\.com/)
  assert.doesNotMatch(source, /\.cc-switch|cc-switch\.db|\bsqlite3\b/)

  const py = [
    'import json, sys, types',
    'for name, attrs in [',
    '  ("agent", {}),',
    '  ("agent.account_usage", {"fetch_account_usage": lambda slug: None}),',
    '  ("agent.secret_scope", {"get_secret": lambda k: None}),',
    '  ("hermes_constants", {"hermes_home_key": lambda: "test"}),',
    '  ("hermes_cli", {}),',
    '  ("hermes_cli.config", {"load_config": lambda: {}}),',
    ']:',
    '  mod = types.ModuleType(name)',
    '  for k, v in attrs.items(): setattr(mod, k, v)',
    '  sys.modules[name] = mod',
    `sys.path.insert(0, ${JSON.stringify(root)})`,
    'import quota_backend as qb',
    'assert qb._host_of("https://reader:example@quota.example:8443/path?key=example") == "quota.example:8443"',
    'assert qb._host_of("http://[::1]:8080/") == "[::1]:8080"',
    'sample = {',
    '  "codex/a@example.com": {"at": "2026-11-30T08:10:14.459907123+08:00", "quota": {"provider": "codex", "plan": "plus", "user": "a@example.com", "windows": [{"name": "5 hours", "used": 0}]}},',
    '  "codex/b@example.com": {"at": "2026-11-30T08:10:14.635194+08:00", "quota": {"provider": "codex", "plan": "prolite", "user": "b@example.com", "windows": [{"name": "7 days", "used": 23}]}},',
    '  "deepseek/balance 1": {"at": "2026-11-30T08:10:13.873255+08:00", "quota": {"provider": "deepseek", "name": "DeepSeek", "balance": "¥35.43", "windows": []}},',
    '  "grok/old@example.com": {"at": "2026-11-25T13:49:38.625616+08:00", "quota": {"provider": "grok", "name": "Grok", "windows": [{"name": "7 days", "used": 55}]}},',
    '  "opencode-go/old": {"at": "2026-10-24T17:07:01.316146+08:00", "quota": {"provider": "opencode-go", "name": "OpenCode Go", "windows": [{"name": "Month", "used": 100}]}},',
    '}',
    'items = qb._extract_magpie_cache_items(sample)',
    'list_items = qb._extract_magpie_cache_items({"data": [{"provider": "codex", "plan": "plus"}]})',
    'print(json.dumps({"providers": [i["provider"] for i in items], "plans": [i.get("plan") for i in items], "list_len": len(list_items)}))',
  ].join('\n')

  const out = JSON.parse(execFileSync('python3', ['-c', py], { encoding: 'utf8' }))
  assert.deepEqual(out.providers, ['codex', 'codex', 'deepseek'])
  assert.deepEqual(out.plans, ['plus', 'prolite', null])
  assert.equal(out.list_len, 1)
})
