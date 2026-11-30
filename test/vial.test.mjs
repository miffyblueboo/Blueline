import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { vialMetrics, tubePalette, formatMetric, formatCost, formatPercent, visibleForComposer } =
  await loadSource(new URL('../src/features/vial/metrics.ts', import.meta.url))

test('tubePalette maps capacity into four chemistry stages and adapts to dark mode', () => {
  assert.equal(tubePalette(null, false).stage, 'calm')
  assert.equal(tubePalette(2, false).stage, 'calm')
  assert.equal(tubePalette(54, false).stage, 'calm')
  assert.equal(tubePalette(64, false).stage, 'warm')
  assert.equal(tubePalette(79, false).stage, 'warn')
  assert.equal(tubePalette(85, false).stage, 'react')
  assert.equal(tubePalette(97, true).stage, 'react')
  assert.notEqual(tubePalette(20, false).top, tubePalette(90, false).top)
  assert.notEqual(tubePalette(20, false).top, tubePalette(20, true).top)
})

test('maps valid percentages to the tube and checks strict thresholds', () => {
  assert.deepEqual(vialMetrics({ context_percent: 25 }, 80), { percent: 25, height: 6, warning: false, critical: false })
  assert.equal(vialMetrics({ context_percent: 80 }, 80).warning, false)
  assert.equal(vialMetrics({ context_percent: 81 }, 80).warning, true)
  assert.equal(vialMetrics({ context_percent: 95 }, 80).critical, false)
  assert.deepEqual(vialMetrics({ context_percent: 110 }, 90), { percent: 100, height: 24, warning: true, critical: true })
})

test('keeps missing usage separate from a measured zero', () => {
  const missing = { percent: null, height: 0, warning: false, critical: false }
  assert.deepEqual(vialMetrics(null, 80), missing)
  assert.deepEqual(vialMetrics({ input: 125 }, 80), missing)
  assert.deepEqual(vialMetrics({ context_percent: Number.NaN }, 80), missing)
  assert.deepEqual(vialMetrics({ context_percent: 0 }, 80), { ...missing, percent: 0 })
})

test('uses K/M labels from the SDK and renders missing fields as dashes', () => {
  const compact = n => ({ 0: '0', 68200: '68.2k', 1400000: '1.4M' })[n]
  assert.equal(formatMetric(68200, compact), '68.2K')
  assert.equal(formatMetric(1400000, compact), '1.4M')
  assert.equal(formatMetric(0, compact), '0')
  assert.equal(formatMetric(undefined, compact), '—')
  assert.equal(formatPercent(null), '—')
  assert.equal(formatPercent(81.4), '81%')
  assert.equal(formatCost(0.00126), '$0.0013')
  assert.equal(formatCost(undefined), '—')
})

test('only offers focused usage in the matching composer', () => {
  assert.equal(visibleForComposer('session-a', 'session-a'), true)
  assert.equal(visibleForComposer('session-a', 'session-b'), false)
  assert.equal(visibleForComposer(null, 'session-a'), false)
  assert.equal(visibleForComposer(null, null), true)
})

const { contextReading, estimateChatText } =
  await loadSource(new URL('../src/features/vial/context.ts', import.meta.url))

test('restored context ignores lifetime totals and empty gateway header fields', () => {
  assert.deepEqual(contextReading({ total: 436 }, {
    context_used: 0, context_max: 0, context_percent: 0, estimated_total: 39900,
  }), { used: 39900, limit: undefined, percent: null, estimated: true, textOnly: false })
  assert.equal(contextReading({ total: 436 }, { estimated_total: 0 }).used, undefined)
})

test('measured usage replaces an estimate, and a real zero with a known capacity remains zero', () => {
  const saved = { estimated_total: 18000, context_max: 1000000 }
  assert.equal(contextReading(null, saved).percent, 1.8)
  assert.deepEqual(contextReading({ context_used: 15000 }, saved), {
    used: 15000, limit: 1000000, percent: 1.5, estimated: false, textOnly: false,
  })
  assert.equal(contextReading({ context_used: 0, context_max: 1000 }).percent, 0)
})

test('text-only estimates count Chinese and simple text once and exclude binary parts', () => {
  const size = estimateChatText([
    { role: 'user', text: '重复字段', content: [{ type: 'text', text: '你好' }, { type: 'image_url', image_url: 'base64' }] },
    { role: 'assistant', content: 'test' },
  ])
  assert.equal(size, 3)
  assert.deepEqual(contextReading(null, { context_max: 1000 }, size), {
    used: 3, limit: 1000, percent: null, estimated: true, textOnly: true,
  })
  assert.equal(estimateChatText([]), undefined)
})

test('model references resolve cold chats and yield to a session override', async () => {
  const { referenceLimit } = await loadSource(new URL('../src/features/vial/model-limit.ts', import.meta.url))
  const limit = referenceLimit('openai/gpt-6-luna')
  assert.equal(limit, 1050000)
  assert.equal(referenceLimit('gpt-6-luna-custom'), undefined)
  assert.equal(referenceLimit('gpt-6-luna', 'openai-codex'), undefined)
  assert.equal(contextReading(null, { estimated_total: 18200 }, undefined, limit).limit, limit)
  assert.equal(contextReading({ context_max: 65536 }, undefined, undefined, limit).limit, 65536)
})

test('the overview lists delivered files once and leaves text-only replies empty', async () => {
  const { summarizeRows } = await loadSource(new URL('../src/features/companion/overview.ts', import.meta.url))
  const rows = [
    { role: 'user', text: '请读 [输入](/tmp/input.md)' },
    { role: 'tool', name: 'write_file', args: { path: '/tmp/failed.md' }, content: '{"error":"denied"}' },
    { role: 'tool', name: 'write_file', content: { files_modified: ['/tmp/output.md'], bytes_written: 0 } },
    { role: 'assistant', text: '参阅 [来源](/tmp/source.md)，下载 [交付](sandbox:/tmp/output.md)' },
  ]
  assert.deepEqual(summarizeRows(rows), { files: ['/tmp/output.md'], changes: [['/tmp/output.md', 'edited']], mcp: [] })
  assert.deepEqual(summarizeRows([{ role: 'assistant', text: '测试完成。' }]).files, [])
})

test('only actual MCP calls and successful changes enter the sidebar', async () => {
  const { summarizeRows } = await loadSource(new URL('../src/features/companion/overview.ts', import.meta.url))
  const result = summarizeRows([
    { role: 'user', text: 'mcp__unused__read' },
    { role: 'tool', name: 'mcp__my_server__search' },
    { role: 'tool', name: 'tool_call', labels: [{ kind: 'mcp', app: 'Drive' }] },
    { role: 'tool', name: 'patch', content: { success: true, files_modified: ['old.md'], files_created: ['new.md'] } },
    { role: 'tool', name: 'patch', content: { success: true, files_deleted: ['old.md'] } },
    { role: 'tool', name: 'patch', content: { no_change: true, files_modified: ['other.md'] } },
  ])
  assert.deepEqual(result.files, ['new.md'])
  assert.deepEqual(result.changes, [['old.md', 'deleted'], ['new.md', 'created']])
  assert.deepEqual(result.mcp, ['my_server', 'Drive'])
})
