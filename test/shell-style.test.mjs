import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { assertNoNestedHas } from './css-guards.mjs'
import { loadSource } from './load-source.mjs'

const { shellStyle, shellTokens } = await loadSource(new URL('../src/theme/shell-style.ts', import.meta.url))

const decors = ['standard', 'faint', 'off']
const motions = ['full', 'reduced', 'off']

function parseHex(hex) {
  return hex.slice(1).match(/../g).map(c => Number.parseInt(c, 16))
}

function blend(fgRgb, alpha, bgRgb) {
  return fgRgb.map((c, i) => c * alpha + bgRgb[i] * (1 - alpha))
}

function luminance(rgb) {
  const [r, g, b] = rgb.map(v => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(rgbA, rgbB) {
  const a = luminance(rgbA)
  const b = luminance(rgbB)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

test('shellStyle emits zero [data- selectors, zero nested :has(), and never touches --portal-skin-window', () => {
  for (const decor of decors) {
    for (const motion of motions) {
      const css = shellStyle(decor, motion)
      assert.doesNotMatch(css, /\[\s*data-/i, `shellStyle(${decor}, ${motion}) must not emit [data- selectors`)
      assert.equal(css.includes('--portal-skin-window'), false, `shellStyle(${decor}, ${motion}) must not touch --portal-skin-window`)
      assertNoNestedHas(`shellStyle(${decor}, ${motion})`, css)
    }
  }
})

test('shellStyle emits required Rail and Sidebar rules and honors decor/motion settings', () => {
  const standardFull = shellStyle('standard', 'full')
  const railBlock = standardFull.match(/\.portal-global-nav\{([^}]*)\}/)?.[1]
  assert.ok(railBlock, 'expected .portal-global-nav block')
  assert.match(railBlock, /background-color:\s*var\(--bl-rail-bg\)/)
  assert.match(railBlock, /--portal-nav-ink:/)
  assert.match(standardFull, /\.portal-nav-row\[aria-current='page'\]::before/)
  assert.match(standardFull, /\.portal-sidebar\{[^}]*--artwork-panel-noise:/)
  assert.match(standardFull, /\.portal-session-row::after\{[^}]*box-shadow:/)
  assert.match(standardFull, /\.portal-sidebar \[role='group'\]:has\(>\.portal-machine-row\)\{[^}]*--portal-machine-head-state:[^}]*box-shadow:inset 0 0 0 1\.5px var\(--bl-sb-edge\)/)
  assert.match(standardFull, /\.portal-sidebar \.portal-section-count\{[^}]*margin-inline-start:\.125rem;order:1[^}]*height:1\.125rem/)
  assert.match(standardFull, /\.portal-sidebar \.portal-section-title \.portal-section-chevron\{order:2\}/)
  assert.match(standardFull, /\.portal-sidebar \.portal-section-header>\.portal-section-action svg\{width:1\.125rem;height:1\.125rem\}/)
  assert.doesNotMatch(standardFull, /\.portal-sidebar \.portal-section-header>\.portal-section-action\{[^}]*border:/)
  assert.match(standardFull, /PANEL 01 · SESSIONS/)
  assert.match(standardFull, /rotate\(-1\.2deg\)/)
  assert.match(standardFull, /prefers-reduced-motion:\s*no-preference/)

  const faint = shellStyle('faint', 'reduced')
  assert.match(faint, /\.portal-sidebar\{[^}]*--artwork-panel-noise:/)
  assert.doesNotMatch(faint, /PANEL 01 · SESSIONS/)
  assert.doesNotMatch(faint, /rotate\(-1\.2deg\)/)
  assert.doesNotMatch(faint, /transition:/)
  assert.match(faint, /translate\(/)

  const off = shellStyle('off', 'off')
  assert.doesNotMatch(off, /--artwork-panel-noise:/)
  assert.doesNotMatch(off, /PANEL 01 · SESSIONS/)
  assert.doesNotMatch(off, /rotate\(-1\.2deg\)/)
  assert.doesNotMatch(off, /transition:/)
  assert.doesNotMatch(off, /translate\(/)
  assert.match(off, /\.portal-session-row::after\{[^}]*box-shadow:/)
})

test('Rail and Sidebar color tokens meet WCAG AA (>= 4.5)', () => {
  const { rail, sidebar } = shellTokens
  const railBg = parseHex(rail.bg)
  const railInk = blend(parseHex(rail.ink), rail.inkAlpha, railBg)
  const hoverBg = blend(rail.hoverFill.slice(0, 3), rail.hoverFill[3], railBg)
  const selectedBg = blend(rail.selectedFill.slice(0, 3), rail.selectedFill[3], railBg)

  const railPairs = [
    ['rail default ink / bg', railInk, railBg],
    ['rail default ink / hover bg', blend(parseHex(rail.ink), rail.inkAlpha, hoverBg), hoverBg],
    ['rail strong white / selected bg', parseHex(rail.inkStrong), selectedBg],
    ['rail cobalt / selected bg', parseHex(rail.cobalt), selectedBg],
    ['rail brand / bg', parseHex(rail.brand), railBg],
    ['rail count ink / count bg', parseHex(rail.countInk), parseHex(rail.countBg)],
  ]
  for (const [label, fg, bg] of railPairs) {
    const ratio = contrast(fg, bg)
    assert.ok(ratio >= 4.5, `${label} contrast ${ratio.toFixed(2)} < 4.5`)
  }

  for (const [mode, palette] of Object.entries(sidebar)) {
    const pairs = [
      ['ink2 / paper', palette.ink2, palette.paper],
      ['ink2 / paperHi', palette.ink2, palette.paperHi],
      ['cobalt / paperHi', palette.cobalt, palette.paperHi],
      ['ink2 / cobaltTint', palette.ink2, palette.cobaltTint],
      ['ink / paper', palette.ink, palette.paper],
      ['ink / paperHi', palette.ink, palette.paperHi],
    ]
    for (const [label, fg, bg] of pairs) {
      const ratio = contrast(parseHex(fg), parseHex(bg))
      assert.ok(ratio >= 4.5, `${mode} ${label} contrast ${ratio.toFixed(2)} < 4.5`)
    }
  }
})

test('theme/index.ts composes shellStyle outside style(decor) and declares --portal-skin-window once', async () => {
  const indexSource = await readFile(new URL('../src/theme/index.ts', import.meta.url), 'utf8')
  assert.match(indexSource, /style\(values\.decor\)\s*\+\s*shellStyle\(values\.decor,\s*values\.motion\)\s*\+\s*chatStyle\(/)
  assert.equal(indexSource.match(/--portal-skin-window:/g)?.length, 1)
  assert.match(shellStyle('off', 'full'), /\.portal-global-nav\{[^}]*background-color:var\(--bl-rail-bg\)/)
})
