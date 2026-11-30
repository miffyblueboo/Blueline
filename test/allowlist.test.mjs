import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'

let fixture

before(() => {
  fixture = mkdtempSync(join(tmpdir(), 'blueline-host-styles-'))
  for (const dir of ['desktop', 'scripts', 'src', 'bin']) mkdirSync(join(fixture, dir))
  for (const name of ['check-compliance.mjs', 'compliance-allowlist.json', 'gate.mjs', 'validate-expected-warnings.json']) {
    copyFileSync(new URL('../scripts/' + name, import.meta.url), join(fixture, 'scripts', name))
  }
  symlinkSync(fileURLToPath(new URL('../node_modules', import.meta.url)), join(fixture, 'node_modules'), 'junction')
})

after(() => {
  if (fixture) rmSync(fixture, { recursive: true, force: true })
})

function check(source) {
  writeFileSync(join(fixture, 'desktop/plugin.js'), source)
  return spawnSync(process.execPath, ['scripts/check-compliance.mjs'], { cwd: fixture, encoding: 'utf8' })
}

const themeCss = css => 'export default { customCSS: ' + JSON.stringify(css) + '}'

test('allows the three exact host rules with only their approved properties', () => {
  const result = check(themeCss(`
    [data-slot='aui_user-message-root'] { display: flex; width: fit-content; border-radius: 18px; }
    [data-slot='aui_user-bubble-actions'] { border-radius: inherit; }
    [data-slot='composer-surface'] { background: #fff; box-shadow: 0 1px 2px #0002; }
  `))
  assert.equal(result.status, 0, result.stdout + result.stderr)
})

test('rejects even approved selectors if they can hide, move or cover native controls', () => {
  for (const css of [
    "[data-slot='aui_user-message-root'] { display: none; }",
    "[data-slot='aui_user-message-root'] { width: 0px; }",
    "[data-slot='composer-surface'] { position: absolute; }",
    "[data-slot='composer-surface'] { max-height: 0px; }",
    "[data-slot='composer-surface'] { grid-template-rows: 0px; }",
    "[data-slot='aui_user-bubble-actions'] { width: 25px; }",
  ]) {
    const result = check(themeCss(css))
    assert.equal(result.status, 1, result.stdout + result.stderr)
    assert.match(result.stderr, /Forbidden host style declaration/)
  }
})

test('rejects unapproved data attributes and selector combinations', () => {
  for (const css of [
    "[data-slot='composer-dock'] { border-radius: 18px; }",
    '[data-anything] { color: red; }',
    ".wrapper [data-slot='composer-surface'] { background: #fff; }",
  ]) {
    const result = check(themeCss(css))
    assert.equal(result.status, 1, result.stdout + result.stderr)
    assert.match(result.stderr, /Host markup selector is outside the SDK/)
  }
  const javascript = check("owned.closest(\"[data-slot='composer-surface']\")")
  assert.equal(javascript.status, 1, javascript.stdout + javascript.stderr)
})

test('decision 002 allows the speech-balloon tail and the Hermes label pseudo-elements', () => {
  const result = check(themeCss(`
    [data-slot='aui_user-message-root'] { --dt-user-bubble: #fff; --ui-stroke-tertiary: #151515; }
    [data-slot='aui_user-message-root']::before { content: ""; position: absolute; right: 38px; bottom: 6px; width: 18px; height: 13px; background: #151515; clip-path: polygon(0 0, 100% 100%, 58% 0); pointer-events: none; }
    [data-slot='aui_user-message-root']::after { content: ''; position: absolute; right: 39px; bottom: 8px; width: 15px; height: 12px; background: #fff; pointer-events: none; }
    [data-slot='aui_assistant-message-content']::before { content: "☤ Hermes"; display: block; font-style: italic; margin-bottom: 8px; }
  `))
  assert.equal(result.status, 0, result.stdout + result.stderr)
})

test('decision 002 pseudo-elements still cannot hide, cover or carry text on the user row', () => {
  for (const css of [
    "[data-slot='aui_user-message-root']::after { content: 'injected'; }",
    "[data-slot='aui_user-message-root']::after { position: fixed; }",
    "[data-slot='aui_user-message-root']::before { pointer-events: auto; }",
    "[data-slot='aui_user-message-root']::before { inset: 0; }",
    "[data-slot='aui_assistant-message-content']::before { display: none; }",
    "[data-slot='aui_assistant-message-content']::before { position: absolute; }",
    "[data-slot='aui_user-message-root'] { position: absolute; }",
  ]) {
    const result = check(themeCss(css))
    assert.equal(result.status, 1, css + '\n' + result.stdout + result.stderr)
    assert.match(result.stderr, /Forbidden host style declaration/)
  }
  for (const css of [
    "[data-slot='aui_assistant-message-root']::before { content: 'x'; }",
    "[data-slot='composer-surface']::after { content: ''; }",
  ]) {
    const result = check(themeCss(css))
    assert.equal(result.status, 1, css + '\n' + result.stdout + result.stderr)
  }
})

test('decision 003 clears only the two shell painters and nothing else about them', () => {
  assert.equal(check(themeCss("[data-contrib-shell] {\n background-color: transparent !important;\n}\n[data-slot='sidebar-wrapper'] {\n background-color: transparent;\n}")).status, 0)
  for (const css of ["[data-contrib-shell] { background-color: #000; }", "[data-contrib-shell] { display: none; }", "[data-slot='sidebar-wrapper'] { width: 0; }"]) {
    assert.equal(check(themeCss(css)).status, 1, css)
  }
})

test('decision 003 lets raised cards restore only their surface variables', () => {
  assert.equal(check(themeCss("[data-glass-raised] {\n --ui-chat-surface-background: #fff;\n}")).status, 0)
  for (const css of ["[data-glass-raised] { background: #fff; }", "[data-glass-raised] { display: none; }", "[data-glass-raised]::after { content: ''; }"]) {
    const result = check(themeCss(css))
    assert.equal(result.status, 1, css + '\n' + result.stdout + result.stderr)
  }
})

function mockGate(expected) {
  writeFileSync(join(fixture, 'scripts/validate-expected-warnings.json'), JSON.stringify(expected))
  for (const exe of ['git', 'npm']) writeFileSync(join(fixture, 'bin', exe), '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  writeFileSync(join(fixture, 'bin/hermes'), '#!/usr/bin/env node\nprocess.stdout.write(process.env.BLUELINE_TEST_VALIDATE_RESULT)\n', { mode: 0o755 })
  writeFileSync(join(fixture, 'desktop/plugin.js'), 'export default {}\n')
  return warnings => spawnSync(process.execPath, ['scripts/gate.mjs'], {
    cwd: fixture, encoding: 'utf8',
    env: {
      ...process.env, PATH: join(fixture, 'bin') + delimiter + process.env.PATH,
      BLUELINE_TEST_VALIDATE_RESULT: JSON.stringify({ ok: true, warnings }),
    },
  })
}

test('the real gate refuses a Hermes warning not matched exactly by its JSON allowlist', () => {
  const expected = 'desktop surface review (catalog rule 8: SDK surface only): app markup selector (desktop/plugin.js:16). Use ctx.files / ctx.os / host.request and SDK slots, or open an issue for the hook you need.'
  const runGate = mockGate([expected])
  const approved = runGate([expected])
  assert.equal(approved.status, 0, approved.stdout + approved.stderr)
  const unexpected = runGate([expected, expected.replace(':16)', ':17)')])
  assert.equal(unexpected.status, 1, unexpected.stdout + unexpected.stderr)
  assert.match(unexpected.stderr, /only exact approved selector warnings/)
})

const warning = positions => 'desktop surface review (catalog rule 8: SDK surface only): ' +
  positions.map(line => 'app markup selector (desktop/plugin.js:' + line + ')').join('; ') +
  '. Use ctx.files / ctx.os / host.request and SDK slots, or open an issue for the hook you need.'

test('the real gate accepts only line-number changes in the combined selector warning', () => {
  const result = mockGate([warning(['N', 'N', 'N'])])([warning([31, 48, 109])])
  assert.equal(result.status, 0, result.stdout + result.stderr)
})

test('the real gate rejects one selector more than the allowlist even when the warning text matches', () => {
  // The allowlist grew from 3 to 6 rules with decision 002; the limit is read from the file.
  const approved = JSON.parse(readFileSync(new URL('../scripts/compliance-allowlist.json', import.meta.url), 'utf8')).length
  const lines = Array.from({ length: approved + 1 }, (_, index) => 15 + index * 7)
  const result = mockGate([warning(lines.map(() => 'N'))])([warning(lines)])
  assert.equal(result.status, 1, result.stdout + result.stderr)
  assert.match(result.stderr, /app markup selector warnings exceed the selector allowlist/)
})

test('the real gate rejects unrelated warnings alongside the approved text', () => {
  const result = mockGate([warning(['N', 'N', 'N'])])([warning([18, 25, 28]), 'Unexpected permission warning.'])
  assert.equal(result.status, 1, result.stdout + result.stderr)
  assert.match(result.stderr, /only exact approved selector warnings/)
})
