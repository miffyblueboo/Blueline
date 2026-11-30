import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { PLUGIN_ID, registerI18n } = await loadSource(new URL('../src/shared/i18n.ts', import.meta.url))

test('registers all locales in one Hermes bundle, including its English fallback', () => {
  const calls = []
  const feature = { en: { demo: { title: 'Example' } }, zh: { demo: { title: '示例' } }, ja: { demo: { title: '例' } } }
  registerI18n({ i18n: { register: bundle => calls.push(bundle) } }, feature)
  assert.equal(PLUGIN_ID, 'blueline')
  assert.deepEqual(calls, [{
    en: { name: 'Blueline', demo: { title: 'Example' } },
    zh: { name: '蓝线', demo: { title: '示例' } },
    ja: { name: 'ブルーライン', demo: { title: '例' } },
  }])
})
