import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadSource } from './load-source.mjs'

const { palettes } = await loadSource(new URL('../src/theme/palette.ts', import.meta.url))
const { chatStyle } = await loadSource(new URL('../src/theme/chat-style.ts', import.meta.url))
const { phaseCSS } = await loadSource(new URL('../src/features/companion/phase.ts', import.meta.url))

function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map(component => {
    const value = Number.parseInt(component, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

for (const [mode, colors] of Object.entries(palettes)) {
  test(mode + ' meets WCAG AA for the intended text and surfaces', () => {
    const pairs = [
      ['foreground', 'background'], ['foreground', 'sidebarBackground'],
      ['foreground', 'userBubble'],
      ['mutedForeground', 'muted'], ['mutedForeground', 'background'],
      ['primary', 'background'], ['primary', 'sidebarBackground'],
      ['primaryForeground', 'primary'], ['cardForeground', 'card'],
      ['popoverForeground', 'popover'],
    ]
    for (const [foreground, background] of pairs) {
      const first = luminance(colors[foreground])
      const second = luminance(colors[background])
      const contrast = (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
      assert.ok(contrast >= 4.5, foreground + '/' + background + ' contrast ' + contrast.toFixed(2))
    }
  })
}

test('inline diff cards and chat transcript render retro-manga cards, cobalt rail and straight blockquotes', () => {
  const css = chatStyle('comfortable', 'full')
  assert.match(css, /\.composer-human-ai-pair-container \.group > \.wrap-anywhere > div:has\(\.group\\\/disclosure-row\)/)
  assert.match(css, /> div\.grid > \.group\\\/tool-block::after/)
  assert.doesNotMatch(css, /\.composer-human-ai-pair-container > \.group > div > div:has/)
  assert.match(css, /\.composer-human-ai-pair-container \.group\\\/tool-block\.border,/)
  assert.match(css, /\.composer-human-ai-pair-container \.group\\\/tool-block:not\(\.border\):has\(\.text-emerald-600, \.text-rose-600\)/)
  assert.match(css, /\.group\\\/tool-block\.border > div:last-child\s*\{\s*background:\s*light-dark\(#FCFBF8, #1A1B20\)/)
  assert.ok(css.includes('.group\\/tool-block:not(.tool-ticker *) .group\\/disclosure-row button:not([aria-expanded="false"])'),
    'only open or non-expandable tool rows can wrap outside the live ticker')
  assert.match(css, /\.tool-ticker .*?\.whitespace-nowrap \{\s*text-overflow: ellipsis;/,
    'the fixed-height ticker shows an ellipsis')
  assert.match(css, /span\.size-3\\\.5:first-child\s*\{/)
  assert.match(css, /--bl-rail-x:\s*-14\.8px/)
  assert.match(css, /border-inline-start:\s*3\.5px solid var\(--theme-primary\)/)
  assert.match(css, /border-left-width:\s*3px/)
  assert.match(css, /--message-text-indent:\s*0px;/)
  assert.match(css, /--ui-diff-add-background:\s*light-dark\(/)
  assert.match(css, /--ui-diff-remove-background:\s*light-dark\(/)
  // Guard against CSS Selectors Level 4 invalid nested :has(... :has(...)),
  // which causes browsers to drop the entire selector list and hide the rail or nib.
  for (const [label, sheet] of [['chatStyle', css], ['phaseCSS(speaking)', phaseCSS('speaking', 'full')]]) {
    let hasDepth = 0
    let parenDepth = 0
    const hasStack = []
    for (let i = 0; i < sheet.length; i += 1) {
      if (sheet.startsWith(':has(', i)) {
        assert.equal(hasDepth, 0, label + ' must not emit nested :has() selectors')
        hasDepth += 1
        parenDepth += 1
        hasStack.push(parenDepth)
        i += 4
      } else if (sheet[i] === '(') {
        parenDepth += 1
      } else if (sheet[i] === ')') {
        if (hasStack.length > 0 && hasStack[hasStack.length - 1] === parenDepth) {
          hasStack.pop()
          hasDepth -= 1
        }
        parenDepth = Math.max(0, parenDepth - 1)
      }
    }
  }
})
