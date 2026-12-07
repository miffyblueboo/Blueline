import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { bundleSource } from './load-source.mjs'

let fixture

before(() => {
  fixture = mkdtempSync(join(tmpdir(), 'blueline-compliance-'))
  for (const directory of ['desktop', 'scripts', 'src']) mkdirSync(join(fixture, directory))
  copyFileSync(new URL('../scripts/check-compliance.mjs', import.meta.url), join(fixture, 'scripts/check-compliance.mjs'))
  symlinkSync(fileURLToPath(new URL('../node_modules', import.meta.url)), join(fixture, 'node_modules'), 'junction')
})

after(() => {
  if (fixture) rmSync(fixture, { recursive: true, force: true })
})

function check(bundle) {
  writeFileSync(join(fixture, 'desktop/plugin.js'), bundle)
  const result = spawnSync(process.execPath, ['scripts/check-compliance.mjs'], { cwd: fixture, encoding: 'utf8' })
  if (result.error) throw result.error
  return result
}

const rejected = [
  ['dynamic module loading', 'import("./extra.js")', /Dynamic import is forbidden/],
  ['raw Hermes desktop bridge access', 'window.hermesDesktop', /raw Hermes desktop bridge is forbidden/],
  ['prototype assignment', 'Widget.prototype.render = render', /Prototype modification is forbidden/],
  ['direct eval', 'eval("1")', /Dynamic code evaluation is forbidden/],
  ['direct network requests in the desktop bundle', 'fetch("/quota")', /Network calls are forbidden/],
  ['MutationObserver even without a host element', 'new MutationObserver(() => {})', /MutationObserver is forbidden/],
  ['the host document assigned to an alias', 'const d = document; d.querySelectorAll("main")', /host document as a value/],
  ['the host document passed to another function', 'consume((window["document"]))', /host document as a value/],
  ['a window keyboard capture listener', 'window.addEventListener("keydown", callback, true)', /Global input event listeners/],
  ['a document pointer listener', 'document["addEventListener"]("pointerdown", callback)', /Global input event listeners/],
  ['a global click listener through the SDK', 'ctx.addEventListener(window, "click", callback)', /Global input event listeners/],
  ['a global click handler property', 'window.onclick = callback', /Global input event handlers/],
  ['Function passed to Reflect.construct', 'Reflect.construct(Function, ["return 1"])', /Dynamic code evaluation/],
  ['a string timeout', 'setTimeout("code", 0)', /String timer callbacks/],
  ['a string interval using a template', 'window.setInterval(`code ${suffix}`, 0)', /String timer callbacks/],
  ['innerHTML assignment', 'el.innerHTML = markup', /Raw HTML APIs/],
  ['outerHTML assignment', 'el["outerHTML"] = markup', /Raw HTML APIs/],
  ['insertAdjacentHTML calls', 'el.insertAdjacentHTML("beforeend", markup)', /Raw HTML APIs/],
  ['a React raw HTML prop', 'jsx("div", { dangerouslySetInnerHTML: { __html: markup } })', /Raw HTML APIs/],
]

for (const [label, source, diagnostic] of rejected) {
  test(`rejects ${label}`, () => {
    const result = check(source)
    assert.equal(result.status, 1, result.stdout + result.stderr)
    assert.match(result.stderr, diagnostic)
  })
}

test('allows plugin-scoped storage, function timers and a click handler on an owned element', () => {
  const result = check(`
    import { STATUSBAR_AREAS } from '@hermes/plugin-sdk'
    export default { register(ctx) {
      const value = ctx.storage.get('enabled', true)
      if (!value) return
      ctx.setTimeout(() => {}, 0)
      setTimeout(() => {}, 0)
      ownedElement.addEventListener('click', () => {})
    } }
  `)
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /compliance passed/)
})

test('allows the real motion scheduler and its scoped lifecycle events', async () => {
  const result = check(await bundleSource(new URL('../src/shared/motion.ts', import.meta.url)))
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /compliance passed/)
})

test('still rejects a disallowed import, browser storage and a host selector', () => {
  const result = check(`
    import 'node:fs'
    localStorage.setItem('wp0', 'invalid')
    const hostRule = '[data-slot="composer"] { display: none; }'
  `)
  assert.equal(result.status, 1, result.stdout + result.stderr)
  assert.match(result.stderr, /Import is outside the allowlist/)
  assert.match(result.stderr, /Only ctx.storage may persist plugin settings/)
  assert.match(result.stderr, /Host markup selector is outside the SDK/)
})

test('source and scripts never touch app.asar, CDP, auto-update, or hermes profile switching', () => {
  const repoRoot = fileURLToPath(new URL('../', import.meta.url))
  const forbidden = [
    /\bapp\.asar\b/i,
    /--remote-debugging-port\b/i,
    /\bhermes\s+profile\s+use\b/i,
    /\b(?:autoUpdater|checkForUpdates)\b/,
  ]
  const walk = dir => {
    const files = []
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name)
      if (entry.isDirectory()) files.push(...walk(full))
      else if (/\.(?:[cm]?[jt]sx?|css)$/.test(entry.name)) files.push(full)
    }
    return files
  }
  for (const dir of ['src', 'scripts']) {
    for (const file of walk(join(repoRoot, dir))) {
      const text = readFileSync(file, 'utf8')
      for (const pattern of forbidden) {
        assert.equal(pattern.test(text), false, `Forbidden pattern ${pattern} found in ${file}`)
      }
    }
  }
})

test('compliance allowlist, check-compliance hostStyleProperties, and expected warnings stay in sync', () => {
  const repoRoot = fileURLToPath(new URL('../', import.meta.url))
  const allowlist = JSON.parse(readFileSync(join(repoRoot, 'scripts/compliance-allowlist.json'), 'utf8'))
  const expectedWarnings = JSON.parse(readFileSync(join(repoRoot, 'scripts/validate-expected-warnings.json'), 'utf8'))
  const checker = readFileSync(join(repoRoot, 'scripts/check-compliance.mjs'), 'utf8')
  for (const selector of allowlist) {
    assert.ok(checker.includes(selector), `Allowlisted selector ${selector} missing from check-compliance.mjs`)
  }
  const warningSelectorCount = expectedWarnings.reduce(
    (sum, w) => sum + (w.match(/app markup selector/g)?.length ?? 0),
    0,
  )
  assert.ok(
    warningSelectorCount <= allowlist.length,
    `Expected warning selector count (${warningSelectorCount}) must not exceed compliance-allowlist.json (${allowlist.length})`,
  )
})
