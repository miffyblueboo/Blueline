import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { createEngine } = await loadSource(new URL('../src/features/companion/engine.ts', import.meta.url))
const { createCompanionClock } = await loadSource(new URL('../src/features/companion/controller.ts', import.meta.url))
const { avatarPlacement, seatedDiameter } = await loadSource(new URL('../src/features/companion/placement.ts', import.meta.url))
const { labelCSS } = await loadSource(new URL('../src/features/companion/label.ts', import.meta.url))
const { phaseCSS } = await loadSource(new URL('../src/features/companion/phase.ts', import.meta.url))

test('a top avatar is centered above the chat area below the tab strip', () => {
  const box = { left: 455, right: 1333, top: 1005, width: 878 }
  const origin = { left: 248, top: 0 }
  const point = avatarPlacement('top', box, origin)
  assert.equal(point.mode, 'top')
  assert.equal(point.x, 455 + 878 / 2 - 248)
  assert.equal(point.y, 48)
})

test('a top avatar clears the Portal workspace inset and chat bar', () => {
  const box = { left: 455, right: 1333, top: 1005, width: 878 }
  const origin = { left: 248, top: 0 }
  const point = avatarPlacement('top', box, origin, Infinity, 54)
  assert.equal(point.y, 54)
})

test('a seated avatar is positioned against the composer border in the owned coordinate space', () => {
  const box = { left: 455, right: 1333, top: 1005, width: 878 }
  const origin = { left: 449, top: 990 }
  const point = avatarPlacement('composer', box, origin)
  assert.equal(seatedDiameter, 40)
  assert.equal(point.x + origin.left, 1334 - 24)
  assert.equal(point.y + origin.top + seatedDiameter, 1004 + 6)
})

test('the standing figure points into the waveform band when the right margin has room', () => {
  const box = { left: 300, right: 1180, top: 900, width: 880 }
  const wide = avatarPlacement('figure', box, { left: 0, top: 0 }, 1440)
  assert.equal(wide.mode, 'figure')
  // 58 px of the figure overlaps the composer (clear of the send menu); the finger (84 px down) meets the band centre.
  assert.equal(wide.x, 1180 - 58)
  assert.equal(wide.y + 84, 900 + 17)
  const narrow = avatarPlacement('figure', box, { left: 0, top: 0 }, 1300)
  assert.equal(narrow.mode, 'composer')
})

test('the seated idle swing runs for 600 ms at randomized six-to-twelve-second intervals', () => {
  for (const random of [0, 0.5, 0.999]) {
    const engine = createEngine(() => random)
    engine.reset('idle', 'full', 0, true)
    const first = engine.frame().next
    assert.ok(first >= 6000 && first <= 12000)
    assert.equal(engine.frame().swing, undefined)
    engine.advance(first)
    assert.equal(engine.frame().swing, true)
    assert.equal(engine.frame().next, first + 600)
    engine.advance(first + 600)
    assert.equal(engine.frame().swing, undefined)
    assert.ok(engine.frame().next - first >= 6000 && engine.frame().next - first <= 12000)
  }
  const engine = createEngine(() => 0.5)
  for (const [activity, motion, seated] of [
    ['idle', 'off', true], ['idle', 'reduced', true], ['thinking', 'full', true], ['idle', 'full', false],
  ]) {
    engine.reset(activity, motion, 0, seated)
    assert.equal(engine.frame().next, Infinity)
    assert.equal(engine.frame().swing, undefined)
  }
})

test('engine emits breath, sway and ornament in full mode and stops in reduced or off', () => {
  const engine = createEngine(() => 0.5)
  engine.reset('thinking', 'full', 0)
  assert.equal(engine.frame().breath, 5000)
  assert.equal(engine.frame().ornament, 'thinking')
  engine.reset('sleeping', 'full', 0)
  assert.equal(engine.frame().breath, 6000)
  assert.equal(engine.frame().sway, 0.3)
  assert.equal(engine.frame().ornament, 'sleeping')
  for (const mode of ['reduced', 'off']) {
    engine.reset('thinking', mode, 0)
    assert.deepEqual(engine.frame(), { breath: 0, sway: 0, ornament: null, next: Infinity })
  }
})

function timerHarness() {
  let time = 0
  let value
  let ticks = 0
  const timers = new Map()
  const clock = createCompanionClock({
    now: () => time,
    random: () => 0.5,
    timeout(callback, delay) {
      timers.set(callback, time + delay)
      return () => timers.delete(callback)
    },
    publish: frame => { value = frame },
  })
  const focus = { sessionId: 'chat', connectionId: 'one', profile: 'test' }
  clock.updateFocus(focus, false)
  return {
    clock, focus,
    send: (type, payload, extra) => clock.event({ type, payload, session_id: 'chat', connectionId: 'one', ...extra }),
    advance(delta) {
      const end = time + delta
      while (timers.size) {
        const [next, at] = timers.entries().next().value
        if (at > end) break
        time = at
        ticks++
        timers.delete(next)
        next()
      }
      time = end
    },
    get pending() { return timers.size },
    get ticks() { return ticks },
    get frame() { return value },
  }
}

test('both views use the focused activity, source and rate, with timely completion and sleep', () => {
  const h = timerHarness()
  h.clock.setEnvironment(true, 'full', true)
  h.send('message.start', { turn_id: 'one' }, { connectionId: 'other' })
  h.send('message.start', { turn_id: 'one' }, { replayed: true })
  assert.equal(h.frame.activity, 'idle')
  h.clock.updateFocus(h.focus, true)
  h.send('message.start', { turn_id: 'one' })
  assert.equal(h.frame.activity, 'thinking')
  h.send('message.delta', { turn_id: 'one', text: 'this is eight tokens of synthetic' })
  assert.equal(h.frame.activity, 'speaking')
  assert.ok(h.frame.rate > 0)
  const rate = h.frame.rate
  h.send('message.delta', { turn_id: 'other', text: 'dddddddddddddddddddddd' })
  assert.equal(h.frame.rate, rate)
  h.advance(1_000)
  assert.equal(h.frame.rate, 0)
  // Multi-step turn: reasoning after speaking flips back to thinking, and message.delta resumes speaking even if a tool_complete lagged.
  h.send('reasoning.delta', { turn_id: 'one', text: 'checking next step' })
  assert.equal(h.frame.activity, 'thinking')
  h.send('tool.start', { tool_id: 'probe' })
  assert.equal(h.frame.activity, 'thinking')
  h.send('message.delta', { turn_id: 'one', text: 'streaming answer' })
  assert.equal(h.frame.activity, 'speaking')
  h.send('tool.start', { tool_id: 'probe-2' })
  assert.equal(h.frame.activity, 'thinking')
  h.send('approval.request', {})
  assert.equal(h.frame.activity, 'attention')
  assert.ok(h.frame.reaction > 0)
  h.send('approval.settled', {})
  h.send('tool.complete', { tool_id: 'probe' })
  h.clock.updateFocus(h.focus, false)
  assert.equal(h.frame.activity, 'idle')
  h.send('message.delta', { turn_id: 'one', text: 'late delta' })
  assert.equal(h.frame.activity, 'idle')
  h.send('message.complete', {})
  assert.equal(h.frame.activity, 'done')
  assert.ok(h.frame.reaction > 0)
  h.advance(1_499)
  assert.equal(h.frame.activity, 'done')
  h.advance(1)
  assert.equal(h.frame.activity, 'idle')
  h.advance(600_000)
  assert.equal(h.frame.activity, 'sleeping')
  h.clock.press()
  assert.equal(h.frame.activity, 'idle')
  assert.equal(h.frame.click, 1)
  h.clock.updateFocus({ ...h.focus, sessionId: 'next' }, false)
  h.send('message.start', { turn_id: 'old' })
  assert.equal(h.frame.activity, 'idle')
})

test('with the window hidden or blurred all scheduled callbacks stop and restart afresh', () => {
  const h = timerHarness()
  h.clock.setEnvironment(true, 'full', false, true)
  h.advance(100)
  assert.equal(h.pending, 1)
  h.clock.setEnvironment(false, 'full', false, true)
  assert.equal(h.frame.running, false)
  assert.equal(h.pending, 0)
  h.advance(10_000)
  assert.equal(h.ticks, 0)
  h.clock.setEnvironment(true, 'full', false, true)
  h.advance(8_999)
  assert.equal(h.ticks, 0)
  assert.equal(h.frame.swing, undefined)
  h.advance(1)
  assert.equal(h.ticks, 1)
  assert.equal(h.frame.swing, true)
})

test('an unchanged busy level during host settlement does not swallow the completion animation', () => {
  const h = timerHarness()
  h.clock.setEnvironment(true, 'full', false)
  h.clock.updateFocus(h.focus, true)
  h.send('message.start', { turn_id: 'one' })
  h.send('message.delta', { turn_id: 'one', text: 'Done shortly.' })
  h.send('message.complete', {})
  h.clock.updateFocus(h.focus, true)
  h.clock.updateFocus(h.focus, false)
  assert.equal(h.frame.activity, 'done')
  h.advance(1500)
  assert.equal(h.frame.activity, 'idle')
  h.clock.updateFocus(h.focus, true)
  assert.equal(h.frame.activity, 'thinking')
})

test('the reply label carries the companion name as one escaped CSS string', () => {
  assert.equal(labelCSS('Blue'), ':root { --bl-companion-label: "Blue"; }')
  assert.equal(labelCSS('蓝线'), ':root { --bl-companion-label: "蓝线"; }')
  assert.equal(labelCSS('a"}b\\c\nd'), ':root { --bl-companion-label: "a\\"}b\\\\cd"; }')
})

test('reply phase CSS switches cleanly between speaking nib, done sparkles and empty idle', () => {
  for (const quiet of ['idle', 'thinking', 'sleeping', 'attention']) {
    assert.equal(phaseCSS(quiet, 'full'), '')
  }
  const speakingFull = phaseCSS('speaking', 'full')
  const speakingReduced = phaseCSS('speaking', 'reduced')
  assert.match(speakingFull, /bl-nib-sketch/)
  assert.match(speakingFull, /bl-ink-draw/)
  assert.match(speakingFull, /:not\(:has\(~ \.aui-md\)\)/)
  assert.doesNotMatch(speakingFull, /\[data-/)
  assert.doesNotMatch(speakingReduced, /@keyframes/)
  assert.match(speakingReduced, /mask-image/)

  const doneFull = phaseCSS('done', 'full')
  const doneOff = phaseCSS('done', 'off')
  assert.match(doneFull, /bl-star-main/)
  assert.match(doneFull, /bl-star-sub/)
  assert.doesNotMatch(doneFull, /\[data-/)
  assert.doesNotMatch(doneOff, /@keyframes/)
  assert.match(doneOff, /mask-image/)
})

test('sidebar data helpers format diff stats, context breakdown, runtime tasks and compress results', async () => {
  const {
    parseDiffStat,
    summarizeContextBreakdown,
    summarizeRuntimeActivity,
  } = await loadSource(new URL('../src/features/companion/sidebar-data.ts', import.meta.url))

  assert.deepEqual(parseDiffStat(' 3 files changed, 42 insertions(+), 11 deletions(-)'), { added: 42, deleted: 11 })
  assert.deepEqual(parseDiffStat('', '+++ b/a.ts\n+line1\n+line2\n--- a/a.ts\n-old\n'), { added: 2, deleted: 1 })
  assert.equal(parseDiffStat('', ''), null)

  const detail = summarizeContextBreakdown(
    [
      { id: 'conversation', label: 'Conversation', tokens: 12000 },
      { id: 'system_prompt', label: 'System', tokens: 4000 },
      { id: 'mcp', label: 'MCP', tokens: 0 },
    ],
    [
      { label: 'AGENTS.md', path: '/workspace/project/AGENTS.md', est_tokens: 900, loaded: true },
      { label: 'SOUL.md', path: '/workspace/profile/SOUL.md', est_tokens: 0, loaded: false },
    ],
    16000,
    100000,
  )
  assert.ok(detail)
  assert.deepEqual(detail.categories.map(c => c.id), ['conversation', 'system_prompt'])
  assert.equal(detail.categories[0].percent, 12)
  assert.equal(detail.freeTokens, 84000)
  assert.equal(detail.freePercent, 84)
  assert.deepEqual(detail.files.map(f => f.name), ['AGENTS.md'])

  const runtime = summarizeRuntimeActivity(
    [
      { subagent_id: 's1', goal: 'Audit CSS', status: 'completed', tool_count: 3 },
      { subagent_id: 's2', goal: 'Run tests', status: 'running', last_tool: 'terminal', tool_count: 2 },
    ],
    [
      { session_id: 'p1', command: 'npm test', status: 'running', exit_code: null },
      { session_id: 'p2', command: 'npm run build', status: 'exited', exit_code: 0 },
    ],
  )
  assert.ok(runtime)
  assert.equal(runtime.activeCount, 2)
  assert.equal(runtime.subagents[0].id, 's2')
  assert.equal(runtime.subagents[0].active, true)
  assert.equal(runtime.processes[0].id, 'p1')
  assert.equal(summarizeRuntimeActivity([], []), null)

  const { interpretCompressResult } = await loadSource(new URL('../src/features/vial/compress.ts', import.meta.url))
  assert.deepEqual(interpretCompressResult({ summary: { token_line: '48k → 12k' } }), { kind: 'done', detail: '48k → 12k' })
  assert.deepEqual(interpretCompressResult({ summary: { noop: true, note: 'Too short' } }), { kind: 'noop', detail: 'Too short' })
  assert.deepEqual(interpretCompressResult({ status: 'pending', message: 'Running' }), { kind: 'pending', detail: 'Running' })
  assert.deepEqual(interpretCompressResult(null), { kind: 'error' })
})

test('companion pane opts into hideOnly so tab close never disables the entire plugin', async () => {
  const { readFile } = await import('node:fs/promises')
  const source = await readFile(new URL('../src/features/companion/index.tsx', import.meta.url), 'utf8')
  const paneReg = source.match(/area:\s*PANES_AREA[\s\S]*?data:\s*\{([^}]*)\}/)?.[1]
  assert.ok(paneReg, 'expected PANES_AREA registration with data object')
  assert.match(paneReg, /\bhideOnly:\s*true\b/, 'companion pane must set hideOnly: true to remove the accidental-disable × tab button')
  assert.doesNotMatch(paneReg, /\buncloseable:\s*true\b/, 'companion pane must not set uncloseable: true, which blocks minimizing the right dock')
})
