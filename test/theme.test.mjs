import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assertNoNestedHas } from './css-guards.mjs'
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

test('Portal chat styles restore the bubble, compact composer and proof cards without adding slot selectors', () => {
  const css = chatStyle('comfortable')
  assert.match(css, /@container chat-stage \(min-width: 0px\)\s*\{\s*\.composer-human-ai-pair-container \{ --bl-step-indent: 0px; --bl-rail-mark: none; \}/)
  assert.match(css, /\.composer-human-message \{\s*border: 1\.5px solid var\(--bl-balloon-ink\) !important/)
  assert.match(css, /\.group\\\/composer-surface \{\s*min-height: 0;\s*grid-auto-rows: auto;/)
  assert.match(css, /\.group\\\/composer-surface button\[aria-haspopup\],\.group\\\/composer-surface button\[aria-haspopup\] span\{font-size:\.75rem !important;/)
  assert.match(css, /div:has\(> div > \.tool-summary-btn\) \{[^}]*border: 1\.3px solid[^}]*box-shadow: 2\.5px 2\.5px 0/)
  assert.equal(css.match(/content: var\(--bl-rail-mark, ""\)/g)?.length, 2)
  assert.equal(css.match(/bottom: calc\(var\(--portal-conversation-prompt-clearance,/g)?.length, 2)
  assert.equal(css.match(/\[data-/g)?.length, 6)
})

test('inline diff cards and chat transcript render retro-manga cards, cobalt rail and straight blockquotes', () => {
  const css = chatStyle('comfortable', 'full')
  assert.match(css, /\.composer-human-ai-pair-container :is\(\.group, \.self-start\) > div\.wrap-anywhere > div:has\(\.group\\\/disclosure-row\)/)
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
    assertNoNestedHas(label, sheet)
  }
})

test('user speech-balloon tail stays inside the flat bottom edge even on single-character messages', () => {
  const css = chatStyle('comfortable')
  const beforeBlock = css.match(/\[data-slot='aui_user-message-root'\]::before\s*\{([^}]*)\}/)?.[1]
  const afterBlock = css.match(/\[data-slot='aui_user-message-root'\]::after\s*\{([^}]*)\}/)?.[1]
  const bubbleBlock = css.match(/@container chat-stage[\s\S]*?\.composer-human-message\s*\{([^}]*)\}/)?.[1]
  assert.ok(beforeBlock && afterBlock && bubbleBlock, 'expected user bubble and tail rules in chatStyle')

  const beforeRight = Number(beforeBlock.match(/right:\s*calc\(1rem \+ (\d+(?:\.\d+)?)px\)/)?.[1])
  const afterRight = Number(afterBlock.match(/right:\s*calc\(1rem \+ (\d+(?:\.\d+)?)px\)/)?.[1])
  const tailWidth = Number(beforeBlock.match(/width:\s*(\d+(?:\.\d+)?)px/)?.[1])
  const topEdgePercent = Number(beforeBlock.match(/clip-path:\s*polygon\(0 0,\s*100% 100%,\s*(\d+(?:\.\d+)?)% 0\)/)?.[1])
  const bubbleRadius = Number(bubbleBlock.match(/border-radius:\s*(\d+(?:\.\d+)?)px/)?.[1])
  const minWidthMatch = bubbleBlock.match(/min-width:\s*(\d+(?:\.\d+)?)(rem|px)/)
  assert.ok(minWidthMatch, 'expected min-width on .composer-human-message to anchor short bubbles')
  const minWidthPx = Number(minWidthMatch[1]) * (minWidthMatch[2] === 'rem' ? 16 : 1)

  assert.equal(beforeRight, afterRight, 'tail outline (::before) and fill (::after) must share the same right offset')
  const tailRightBase = beforeRight + tailWidth * (1 - topEdgePercent / 100)
  assert.ok(
    tailRightBase > bubbleRadius,
    `tail right base (${tailRightBase}px) must stay left of the bottom-right corner radius (${bubbleRadius}px); increase right offset or reduce border-radius`,
  )
  const requiredMinWidth = beforeRight + tailWidth + bubbleRadius
  assert.ok(
    minWidthPx >= requiredMinWidth,
    `user bubble min-width (${minWidthPx}px) must be >= right offset (${beforeRight}px) + tail width (${tailWidth}px) + border-radius (${bubbleRadius}px) = ${requiredMinWidth}px so short/single-character bubbles never detach from the tail`,
  )
})

test('composer corner radius stays <= 18px so inherited inner clipping never shaves the 36px circular action button', () => {
  const css = chatStyle('comfortable')
  const composerRadius = Number(css.match(/--bl-radius-composer:\s*(\d+(?:\.\d+)?)px;/)?.[1])
  assert.ok(Number.isFinite(composerRadius), 'expected --bl-radius-composer in chatStyle')
  assert.ok(
    composerRadius <= 18,
    `--bl-radius-composer (${composerRadius}px) must be <= 18px so an inner border-radius:inherit overflow-hidden container never clips the 36px (18px-radius) circular voice/send button`,
  )
})

test('user message attachments stay right-aligned below the bubble with compact image thumbnails', () => {
  const css = chatStyle('comfortable')
  assert.match(css, /\.group\\\/user-message \+ \.mb-2\.flex\.flex-wrap\.gap-1\{justify-content:flex-end;align-self:flex-end;max-width:78%;margin-inline-start:auto\}/)
  assert.match(css, /\.group\\\/user-message \+ \.mb-2\.flex\.flex-wrap\.gap-1 \.mt-2\.flex\.flex-wrap\{justify-content:flex-end;margin-top:2px\}/)
  assert.match(css, /\.group\\\/user-message \+ \.mb-2\.flex\.flex-wrap\.gap-1 \.group\\\/image img\{[^}]*max-height:5\.5rem;max-width:12rem;[^}]*object-fit:contain\}/)
})

test('image lightbox zoom toolbar sits 2px below the image instead of overlapping it', () => {
  const css = chatStyle('comfortable')
  assert.match(css, /\.media-lightbox-overlay\+\[role='dialog'\]>\.fixed\.bottom-4\.left-1\\\/2\{top:calc\(100% \+ 2px\);bottom:auto\}/)
})

test('assistant reply header renders the cobalt underline via a pure class selector without adding [data- rules', () => {
  const css = chatStyle('comfortable', 'full')
  assert.match(css, /\.composer-human-ai-pair-container :is\(\.group, \.self-start\) > div\.wrap-anywhere::before\s*\{[^}]*linear-gradient\(var\(--theme-primary\),\s*var\(--theme-primary\)\)/)
  assert.equal((css.match(/\[data-/g) ?? []).length, 6)
})

test('Portal composer keeps the text field stacked above the + and tools row without affecting dictation or voice modes', () => {
  const css = chatStyle('comfortable')
  assert.match(
    css,
    /:root \.portal-composer-shell \.group\\\/composer-surface \.portal-composer-body:has\(> \.portal-composer-add\)\s*\{[^}]*grid-template-areas:\s*'q q q' 'chips chips chips' 'field field field' 'add \. tools';[^}]*--composer-input-min-height:\s*1\.375rem;/,
  )
  assert.match(css, /\.portal-composer-body:has\(> \.portal-composer-add\) \.portal-composer-field\s*\{\s*padding:\s*4px 6px 2px;\s*\}/)
  assert.match(css, /\.portal-composer-body:has\(> \.portal-composer-add\) \.portal-composer-field \[role='textbox'\]\s*\{\s*padding:\s*4px 2px;\s*\}/)
  assert.match(css, /\.portal-composer-body:has\(> \.portal-composer-add\) \.portal-composer-placeholder\s*\{\s*left:\s*8px;\s*right:\s*8px;\s*\}/)
  assert.equal((css.match(/\[data-/g) ?? []).length, 6)
  assertNoNestedHas('chatStyle', css)
})

test('Portal composer replaces native model slot with the cartridge button only when mounted', () => {
  const css = chatStyle('comfortable')
  assert.match(css, /\.portal-composer-tools:has\(\.bl-metrics-slot\) > \.portal-composer-model\s*\{\s*display:\s*none;\s*\}/)
  assert.match(css, /\.portal-composer-tools:has\(\.bl-metrics-slot\) \.portal-composer-trail > \.bl-metrics-slot\s*\{\s*order:\s*0;/)
  assert.match(css, /:is\(\.portal-composer-attach, \.portal-composer-more, \.portal-composer-queue\)\s*\{[^}]*height:\s*1\.875rem;/)
  assert.match(css, /\.portal-composer-body \.portal-composer-voice\s*\{[^}]*height:\s*1\.875rem;/)
  assert.match(css, /\.portal-composer-voice-toggle\s*\{[^}]*border-start-start-radius:\s*0 !important;/)
  const circleBlock = css.match(/:is\(\.portal-composer-talk, \.portal-composer-send, \.portal-composer-stop\)\s*\{([^}]*)\}/)?.[1]
  assert.ok(circleBlock, 'expected circular primary action rule in chatStyle')
  assert.match(circleBlock, /aspect-ratio:\s*1;/)
  assert.match(circleBlock, /padding:\s*0 !important;/)
  assert.match(circleBlock, /box-shadow:\s*none !important;/)
  assert.doesNotMatch(circleBlock, /--bl-ink-shadow/, 'offset shadows distort small circular buttons into lopsided shapes')
  assert.match(css, /:is\(\.portal-composer-talk, \.portal-composer-send\)\s*\{[^}]*var\(--theme-primary\)/)
  assert.match(css, /\.portal-composer-body \.portal-composer-stop\s*\{[^}]*#C83E4D/)
  assert.equal((css.match(/\[data-/g) ?? []).length, 6)
  assertNoNestedHas('chatStyle', css)
})

test('dropdown and context menu popups render in Blueline manga-ink style outside @container chat-stage', () => {
  const css = chatStyle('comfortable')
  const portalIdx = css.indexOf('@container chat-stage')
  const menuIdx = css.indexOf(":root:root:root:root [role='menu']")
  assert.ok(menuIdx >= 0 && menuIdx < portalIdx, 'body-portalled menu rules must sit outside @container chat-stage')
  assert.doesNotMatch(css, /\[role='menu'\]\.dt-portal-scrollbar/, 'context menus omit .dt-portal-scrollbar and must still match')
  assert.match(css, /:root:root:root:root \[role='menu'\]\s*\{[^}]*border:\s*1\.5px solid[^}]*box-shadow:\s*3px 3px 0/)
  assert.match(css, /\[role='menu'\] \[role='separator'\]\s*\{[^}]*border-top:\s*1px dashed/)
  assert.match(css, /:is\(:hover, :focus, \[aria-expanded='true'\]\):not\(\[aria-disabled='true'\]\)\s*\{[^}]*box-shadow:\s*inset 2\.5px 0 0 var\(--theme-primary\) !important;/)
  assert.match(css, /\[role='menu'\] > \.text-ds-caption:last-child:not\(\[role\]\)\s*\{[^}]*radial-gradient/)
  assert.equal((css.match(/\[data-/g) ?? []).length, 6)
  assertNoNestedHas('chatStyle', css)
})
