import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { createOpeningSelector, openingCues, playOpening, shouldShowBootSplash, wavePath } =
  await loadSource(new URL('../src/features/opening/timeline.ts', import.meta.url))

test('plays full once per plugin load, short for new sessions and still on revisits', () => {
  const choose = createOpeningSelector()
  assert.equal(choose('a', 'full', 'full', false), 'full')
  assert.equal(choose('b', 'full', 'full', false), 'short')
  assert.equal(choose('a', 'full', 'full', false), 'still')
  assert.equal(createOpeningSelector()('a', 'full', 'full', false), 'full')
})

test('honors configured short, static, and system reduced preferences', () => {
  const choose = createOpeningSelector()
  assert.equal(choose('a', 'short', 'full', false), 'short')
  assert.equal(choose('b', 'full', 'full', true), 'still')
  assert.equal(choose('c', 'full', 'off', false), 'still')
  assert.equal(choose('d', 'off', 'full', false), 'still')
  assert.equal(choose('e', 'full', 'reduced', false), 'short')
})

test('uses the full timing beats and short mode shows the final art directly', () => {
  const full = openingCues('full', 'full')
  assert.equal(Math.max(...full.map(cue => cue.start + cue.duration)), 1_800)
  assert.deepEqual(full.map(cue => cue.target), ['grid', 'sketch', 'ink', 'trace', 'wordmark', 'underline', 'star'])
  assert.equal(full.find(cue => cue.target === 'sketch').start, 200)
  assert.equal(full.find(cue => cue.target === 'ink').start, 700)
  assert.equal(full.find(cue => cue.target === 'trace').start, 900)
  const short = openingCues('short', 'full')
  assert.equal(Math.max(...short.map(cue => cue.start + cue.duration)), 400)
  assert.ok(short.every(cue => !['sketch', 'ink'].includes(cue.target)))
  assert.equal(openingCues('full', 'reduced').at(-1).start + openingCues('full', 'reduced').at(-1).duration, 900)
  assert.deepEqual(openingCues('full', 'off'), [])
})

test('starts finite Web Animations only for owned elements with an animation API', () => {
  const calls = []
  const grid = { animate: (frames, options) => calls.push({ frames, options }) }
  const running = playOpening(openingCues('full', 'full'), target => target === 'grid' ? grid : null)
  assert.equal(running.length, 1)
  assert.equal(calls[0].options.duration, 300)
  assert.equal(calls[0].options.fill, 'both')
  assert.equal(calls[0].options.iterations, undefined)
  const trace = wavePath()
  assert.ok(trace.startsWith('M0 62.00'))
  assert.ok(trace.endsWith('L500 62.00'))
})

test('boot splash plays once per cold boot and respects opening, motion and reduced preferences', () => {
  assert.equal(shouldShowBootSplash(false, 'full', 'full', false), true)
  assert.equal(shouldShowBootSplash(false, 'short', 'full', false), true)
  assert.equal(shouldShowBootSplash(false, 'full', 'reduced', false), true)
  assert.equal(shouldShowBootSplash(true, 'full', 'full', false), false)
  assert.equal(shouldShowBootSplash(false, 'off', 'full', false), false)
  assert.equal(shouldShowBootSplash(false, 'full', 'off', false), false)
  assert.equal(shouldShowBootSplash(false, 'full', 'full', true), false)
})
