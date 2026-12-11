import { radius } from '../shared/radius'
import { defaultCompanionName, type SettingsValues } from '../shared/settings'

export const readingWidths = { compact: 576, comfortable: 656, roomy: 734 } as const

// Decision 002: the native bubble reads these variables, so it becomes the
// ink-outlined speech balloon itself. The tail is two clipped triangles drawn
// by the row's own pseudo-elements: ink outline below, balloon fill above it.
// The row keeps the host's 1rem side padding and turn gap below the bubble.

const userAttach = '.group\\/user-message + .mb-2.flex.flex-wrap.gap-1'

const hostChatRules = `
[data-slot='aui_user-message-root'] {
display: flex;
width: fit-content;
max-width: 78%;
margin-inline-start: auto;
--dt-user-bubble: var(--bl-balloon-fill);
--ui-stroke-tertiary: var(--bl-balloon-ink);
--ui-stroke-secondary: var(--theme-primary);
}
[data-slot='aui_user-message-root']::before {
content: "";
position: absolute;
right: calc(1rem + 12px);
bottom: calc(var(--portal-conversation-prompt-clearance, var(--conversation-turn-gap, 0.75rem)) - 12px);
width: 18px;
height: 13px;
background: var(--bl-balloon-ink);
clip-path: polygon(0 0, 100% 100%, 55% 0);
pointer-events: none;
z-index: 1;
}
[data-slot='aui_user-message-root']::after {
content: "";
position: absolute;
right: calc(1rem + 12px);
bottom: calc(var(--portal-conversation-prompt-clearance, var(--conversation-turn-gap, 0.75rem)) - 12px);
width: 18px;
height: 15px;
background: var(--bl-balloon-fill);
clip-path: polygon(2.6px 0, 9px 0, 15.4px 12.8px);
pointer-events: none;
z-index: 2;
}
.composer-human-message {
min-width: 3.25rem;
}
[data-slot='aui_assistant-message-content']::before {
content: "\\2624  " var(--bl-companion-label, var(--bl-default-companion-name));
display: block;
font-family: "Blueline Serif", Georgia, "Times New Roman", serif;
font-style: italic;
font-size: 19px;
line-height: 1.3;
color: var(--theme-foreground);
margin-bottom: 8px;
}
[data-slot='aui_user-bubble-actions'] {
border-radius: inherit;
}
[data-slot='composer-surface'] {
border-radius: var(--bl-radius-composer) !important;
border: 1px solid var(--bl-composer-border) !important;
box-shadow: 0 1px 2px light-dark(rgba(0,0,0,.04), rgba(0,0,0,.3)),
0 8px 24px light-dark(rgba(0,0,0,.06), rgba(0,0,0,.35));
background: var(--bl-composer-fill);
min-height: 7.5rem;
grid-template-rows: auto;
grid-auto-rows: 1fr;
}
.group\\/composer-surface {
--portal-composer-gap: 0.5rem;
}
.group\\/composer-surface:focus-within {
--bl-composer-border: var(--dt-composer-ring);
}
.portal-composer-edge {
background: transparent;
}
${userAttach}{justify-content:flex-end;align-self:flex-end;max-width:78%;margin-inline-start:auto}
${userAttach} .mt-2.flex.flex-wrap{justify-content:flex-end;margin-top:2px}
${userAttach} .group\\/image img{max-height:5.5rem;max-width:12rem;border-radius:calc(var(--bl-radius-inline) + 2px);border:1.25px solid var(--bl-balloon-ink);box-shadow:2px 2px 0 light-dark(#1E1D1B,rgba(236,233,226,.24));object-fit:contain}
.media-lightbox-overlay+[role='dialog']>.fixed.bottom-4.left-1\\/2{top:calc(100% + 2px);bottom:auto}
`

const svgMask = (svg: string) => 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'

// Stage 1 (thinking / waiting): retro manga thought cloud + 3 cobalt dots popping sequentially.
const cloudOutlineMask = svgMask(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 20" fill="none">' +
  '<circle cx="3" cy="17.2" r="1.35" stroke="#000" stroke-width="1.25"/>' +
  '<circle cx="6.2" cy="14.6" r="1.9" stroke="#000" stroke-width="1.25"/>' +
  '<path d="M9.6 13.8H22.2C24.5 13.8 26.2 12.2 26.2 10C26.2 8.1 24.9 6.6 23.1 6.2C22.7 3.5 20.4 1.6 17.6 1.6C15.5 1.6 13.7 2.7 12.8 4.4C12.2 4.1 11.5 4 10.8 4C8.4 4 6.6 5.8 6.6 8.1C6.6 8.4 6.6 8.7 6.7 9C5.9 9.6 5.5 10.5 5.5 11.4C5.5 12.8 7 13.8 9.6 13.8Z" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>' +
  '</svg>'
)

// 4-frame horizontal sprite (4 x 28px = 112px) for cel-animated thinking dots.
// Frame 3 (rightmost, mask-position: 100% 0) doubles as the crisp static pose.
const cloudDotsSpriteMask = svgMask(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 20" fill="none">' +
  '<circle cx="12.2" cy="7.6" r="1.45" fill="#000"/>' +
  '<circle cx="16.4" cy="9" r="1.05" fill="#000" fill-opacity="0.32"/>' +
  '<circle cx="20.6" cy="9" r="1.05" fill="#000" fill-opacity="0.32"/>' +
  '<circle cx="40.2" cy="8.8" r="1.15" fill="#000" fill-opacity="0.55"/>' +
  '<circle cx="44.4" cy="7.6" r="1.45" fill="#000"/>' +
  '<circle cx="48.6" cy="9" r="1.05" fill="#000" fill-opacity="0.32"/>' +
  '<circle cx="68.2" cy="9" r="1.05" fill="#000" fill-opacity="0.32"/>' +
  '<circle cx="72.4" cy="8.8" r="1.15" fill="#000" fill-opacity="0.55"/>' +
  '<circle cx="76.6" cy="7.6" r="1.45" fill="#000"/>' +
  '<circle cx="96.2" cy="8.7" r="1.25" fill="#000" fill-opacity="0.85"/>' +
  '<circle cx="100.4" cy="8.7" r="1.25" fill="#000" fill-opacity="0.85"/>' +
  '<circle cx="104.6" cy="8.7" r="1.25" fill="#000" fill-opacity="0.85"/>' +
  '</svg>'
)

// Live reasoning / thinking header inside the transcript: Hermes adds `.shimmer`
// only while a thinking block is actively streaming (`pending === true`). Attach
// the cloud to the parent flex span so tw-shimmer's `background-clip: text` never clips it.
const liveThinkingLabel = '.composer-human-ai-pair-container button > span:has(> span.shimmer)'

const thinkingCloudBaseRules = `
${liveThinkingLabel} {
position: relative;
display: inline-flex;
align-items: center;
padding-left: 28px;
}
${liveThinkingLabel}::before,
${liveThinkingLabel}::after {
content: "";
position: absolute;
left: 0;
top: 50%;
width: 24px;
height: 17px;
transform: translateY(-52%);
pointer-events: none;
-webkit-mask-repeat: no-repeat;
mask-repeat: no-repeat;
}
[role='status'] > span.dither {
position: relative;
width: 28px;
height: 20px;
flex-shrink: 0;
background: none;
overflow: visible;
}
[role='status'] > span.dither::before,
[role='status'] > span.dither::after {
content: "";
position: absolute;
inset: 0;
pointer-events: none;
-webkit-mask-repeat: no-repeat;
mask-repeat: no-repeat;
}
${liveThinkingLabel}::before,
[role='status'] > span.dither::before {
background: var(--bl-balloon-ink);
-webkit-mask-image: ${cloudOutlineMask};
mask-image: ${cloudOutlineMask};
-webkit-mask-position: center;
mask-position: center;
-webkit-mask-size: contain;
mask-size: contain;
}
${liveThinkingLabel}::after,
[role='status'] > span.dither::after {
background: var(--theme-primary);
-webkit-mask-image: ${cloudDotsSpriteMask};
mask-image: ${cloudDotsSpriteMask};
-webkit-mask-size: 400% 100%;
mask-size: 400% 100%;
-webkit-mask-position: 100% 0;
mask-position: 100% 0;
}
.composer-human-ai-pair-container :is(.group, .self-start) > div.wrap-anywhere > .aui-md {
transition: padding-bottom 240ms ease;
}
`

// Option C retro-manga chat transcript + Option B left cobalt timeline rail
// + Option A straight-edged cobalt blockquote bar. All pure class selectors.
// Note: Hermes wraps assistant messages in aui_response-group > aui_assistant-message-root
// (.group on older Hermes, .self-start on newer Hermes) > aui_assistant-message-content (div.wrap-anywhere).
const msgContent = '.composer-human-ai-pair-container :is(.group, .self-start) > div.wrap-anywhere'
// CSS Selectors Level 4 forbids nested `:has()` inside `:has()`, so sibling
// lookahead matches the direct step classes without an inner `:has()`.
const nextStep = '+ .group\\/tool-block, + div.grid:not([aria-hidden="true"]), + div.text-\\(--ui-text-tertiary\\)'
const topStep = `${msgContent} > div:has(.group\\/disclosure-row):not([aria-hidden="true"])`
const toolRun = `${msgContent} > div.grid:has(> div > .group\\/disclosure-row):not([aria-hidden="true"])`
const runHeader = `${toolRun} > div:has(> .group\\/disclosure-row)`
const runChild = `${toolRun} > div.grid > .group\\/tool-block`
const directStep = `${topStep}:not(.grid)`
const anyStepNode = `${directStep}, ${runHeader}, ${runChild}`
const toolCard = '.composer-human-ai-pair-container .group\\/tool-block.border'
const collapsedDiff = '.composer-human-ai-pair-container .group\\/tool-block:not(.border):has(.text-emerald-600, .text-rose-600)'
const toolGroup = '.composer-human-ai-pair-container div:has(> div > .tool-summary-btn)'
const railColor = 'color-mix(in srgb, var(--theme-primary) 42%, var(--bl-page))'
const halftoneBg =
  'background-color: light-dark(#F2EFE7, #23252C);' +
  'background-image: radial-gradient(light-dark(rgba(21, 21, 21, 0.10), rgba(236, 233, 226, 0.11)) 0.75px, transparent 0.75px);' +
  'background-size: 6px 6px;'

const diffCardRules = `
${msgContent}::before {
padding-bottom: 6px;
margin-bottom: 10px;
background: linear-gradient(var(--theme-primary), var(--theme-primary)) left bottom / 24px 2px no-repeat, linear-gradient(to right, color-mix(in srgb, var(--theme-primary) 45%, transparent), transparent 90%) left bottom / 100% 1px no-repeat;
}
${toolRun},
${toolRun} > div.grid {
grid-template-columns: minmax(0, 1fr);
min-width: 0;
max-width: 100%;
overflow: visible;
}
${runHeader} .group\\/disclosure-row button .whitespace-nowrap,
.composer-human-ai-pair-container .group\\/tool-block:not(.tool-ticker *) .group\\/disclosure-row button:not([aria-expanded="false"]) .whitespace-nowrap {
white-space: normal;
overflow-wrap: anywhere;
}
.composer-human-ai-pair-container .group\\/tool-block .group\\/disclosure-row button[aria-expanded="false"] .whitespace-nowrap,
.composer-human-ai-pair-container .tool-ticker .group\\/tool-block .group\\/disclosure-row button .whitespace-nowrap {
text-overflow: ellipsis;
mask-image: none !important;
}
${anyStepNode} {
box-sizing: border-box;
min-width: 0;
max-width: 100%;
position: relative;
padding-left: var(--bl-step-indent, 18px);
overflow: visible;
opacity: 0.94;
--bl-rail-x: 4.5px;
--bl-dot-y: 13px;
}
${directStep}:hover,
${directStep}:focus-within,
${runHeader}:hover,
${runHeader}:focus-within,
${runChild}:hover,
${runChild}:focus-within {
opacity: 1;
}
${directStep}.group\\/tool-block,
${runChild} {
padding-left: 0;
margin-left: var(--bl-step-indent, 18px);
width: calc(100% - var(--bl-step-indent, 18px) - 3px);
--bl-rail-x: -13.5px;
}
${directStep}.group\\/tool-block.border,
${directStep}.group\\/tool-block:not(.border):has(.text-emerald-600, .text-rose-600),
${runChild}.border,
${runChild}:not(.border):has(.text-emerald-600, .text-rose-600) {
--bl-rail-x: -14.8px;
--bl-dot-y: 15px;
}
${directStep}::after,
${runHeader}::after,
${runChild}::after {
content: var(--bl-rail-mark, "");
position: absolute;
left: calc(var(--bl-rail-x) - 2.75px);
top: var(--bl-dot-y);
width: 7px;
height: 7px;
transform: translateY(-50%);
border-radius: ${radius.round};
background: var(--bl-page);
border: 1.5px solid var(--theme-primary);
box-sizing: border-box;
pointer-events: none;
z-index: 2;
}
${directStep}.group\\/tool-block.border::after,
${directStep}.group\\/tool-block:not(.border):has(.text-emerald-600, .text-rose-600)::after,
${runChild}.border::after,
${runChild}:not(.border):has(.text-emerald-600, .text-rose-600)::after {
background: var(--theme-primary);
}
${directStep}:has(${nextStep})::before,
${topStep} + ${directStep}::before,
${runHeader}:has(+ div.grid)::before,
${topStep} + ${toolRun} > div:has(> .group\\/disclosure-row)::before,
${toolRun}:not(:has(> div.grid)):has(${nextStep}) > div:has(> .group\\/disclosure-row)::before,
${runChild}::before {
content: var(--bl-rail-mark, "");
position: absolute;
left: var(--bl-rail-x);
width: 1.5px;
background: ${railColor};
pointer-events: none;
z-index: 1;
}
${directStep}:has(${nextStep})::before,
${toolRun}:not(:has(> div.grid)):has(${nextStep}) > div:has(> .group\\/disclosure-row)::before {
top: var(--bl-dot-y);
bottom: -24px;
}
${runHeader}:has(+ div.grid)::before {
top: var(--bl-dot-y);
bottom: -16px;
}
${topStep} + ${directStep}::before,
${topStep} + ${toolRun} > div:has(> .group\\/disclosure-row)::before {
top: -24px;
height: calc(var(--bl-dot-y) + 24px);
}
${topStep} + ${directStep}:has(${nextStep})::before,
${topStep} + ${toolRun}:not(:has(> div.grid)):has(${nextStep}) > div:has(> .group\\/disclosure-row)::before {
height: auto;
bottom: -24px;
}
${topStep} + ${toolRun} > div:has(> .group\\/disclosure-row):has(+ div.grid)::before {
height: auto;
bottom: -16px;
}
${runChild}:not(:last-child)::before {
top: -16px;
bottom: -16px;
}
${runChild}:last-child::before {
top: -16px;
height: calc(var(--bl-dot-y) + 16px);
}
${toolRun}:has(${nextStep}) > div.grid > .group\\/tool-block:last-child::before {
height: auto;
bottom: -24px;
}

${directStep}:not(.group\\/tool-block) .group\\/disclosure-row > button,
${runHeader} .group\\/disclosure-row > button,
.composer-human-ai-pair-container .group\\/tool-block:not(.border):not(:has(.text-emerald-600, .text-rose-600)) .group\\/disclosure-row > button {
background: light-dark(#F6F3EB, #20222A);
border: 1px dashed light-dark(#6E6A62, #6B6F7D);
border-radius: var(--bl-radius-inline);
padding: 2px 9px;
max-width: 100%;
overflow: hidden;
font-weight: 600;
color: light-dark(#151515, #ECE9E2);
--conversation-scaffold-text: light-dark(#151515, #ECE9E2);
--conversation-scaffold-meta: light-dark(#545047, #ACA89F);
}
${directStep}:not(.group\\/tool-block) .group\\/disclosure-row > button:hover,
${runHeader} .group\\/disclosure-row > button:hover,
.composer-human-ai-pair-container .group\\/tool-block:not(.border):not(:has(.text-emerald-600, .text-rose-600)) .group\\/disclosure-row > button:hover {
background: light-dark(#FCFBF8, #272A34);
border-color: light-dark(#1E1D1B, #9A9FA8);
}
${directStep}:has(> .group\\/disclosure-row) > div:not(.group\\/disclosure-row) {
margin-top: 6px;
padding: 8px 11px;
background: light-dark(#FAF8F2, #1B1D23);
border: 1px dashed light-dark(#8F8A80, #4D5160);
border-radius: var(--bl-radius-inline);
}

${toolCard},
${collapsedDiff} {
border: 1.3px solid light-dark(#1E1D1B, #CFCBC1);
border-radius: calc(var(--bl-radius-inline) + 2px);
box-shadow: 2.5px 2.5px 0 light-dark(#1E1D1B, rgba(236, 233, 226, 0.24));
opacity: 1;
--ui-text-secondary: light-dark(#262522, #DBD8D0);
--ui-diff-add-border: light-dark(#1F8A56, #4CC38A);
--ui-diff-add-background: light-dark(rgba(31, 138, 86, 0.15), rgba(76, 195, 138, 0.17));
--ui-diff-add-foreground: light-dark(#145A36, #8AE8BC);
--ui-diff-remove-border: light-dark(#C93545, #E8657A);
--ui-diff-remove-background: light-dark(rgba(201, 53, 69, 0.14), rgba(232, 101, 122, 0.17));
--ui-diff-remove-foreground: light-dark(#9E1F2E, #FBA5B4);
}
${collapsedDiff} {
box-shadow: 2px 2px 0 light-dark(#1E1D1B, rgba(236, 233, 226, 0.24));
}
${toolCard} > div:first-child {
${halftoneBg}
border-bottom: 1.2px solid light-dark(#1E1D1B, rgba(236, 233, 226, 0.34));
border-top-left-radius: calc(var(--bl-radius-inline) + 1px);
border-top-right-radius: calc(var(--bl-radius-inline) + 1px);
padding: 6px 10px;
color: light-dark(#151515, #ECE9E2);
}
${collapsedDiff} > div:first-child {
${halftoneBg}
border-radius: calc(var(--bl-radius-inline) + 1px);
padding: 5.5px 10px;
color: light-dark(#151515, #ECE9E2);
}
${toolCard} > div:last-child {
background: light-dark(#FCFBF8, #1A1B20);
border-bottom-left-radius: calc(var(--bl-radius-inline) + 1px);
border-bottom-right-radius: calc(var(--bl-radius-inline) + 1px);
}
${toolCard} > div:first-child .group\\/disclosure-row,
${collapsedDiff} > div:first-child .group\\/disclosure-row {
color: light-dark(#151515, #ECE9E2);
--conversation-scaffold-text: light-dark(#151515, #ECE9E2);
--ui-text-tertiary: light-dark(#383631, #C5C1B8);
font-weight: 600;
}
${toolCard} > div:first-child button > span > span > span.size-3\\.5:first-child,
${collapsedDiff} > div:first-child button > span > span > span.size-3\\.5:first-child {
width: auto;
min-width: 22px;
height: 19px;
padding: 0 4px;
border-radius: calc(var(--bl-radius-inline) - 2px);
background: light-dark(#FFFFFF, #141519);
border: 1px solid light-dark(#1E1D1B, rgba(236, 233, 226, 0.42));
color: var(--theme-primary);
}
${toolCard} > div:first-child .text-emerald-600,
${collapsedDiff} > div:first-child .text-emerald-600,
${toolCard} > div:first-child .text-rose-600,
${collapsedDiff} > div:first-child .text-rose-600 {
border-radius: calc(var(--bl-radius-inline) - 3px);
padding: 0 5px;
line-height: 1.5;
font-weight: 700;
}
${toolCard} > div:first-child .text-emerald-600,
${collapsedDiff} > div:first-child .text-emerald-600 {
background: #1B3B2B;
color: #8CF0B8;
border: 1px solid light-dark(#142D20, rgba(140, 240, 184, 0.30));
}
${toolCard} > div:first-child .text-rose-600,
${collapsedDiff} > div:first-child .text-rose-600 {
background: #471D26;
color: #FF9CAE;
border: 1px solid light-dark(#33131A, rgba(255, 156, 174, 0.30));
}
${toolCard} > div:last-child > div:has(.border-l-2) {
padding-block: 4px;
}
${toolCard} .border-l-2 {
border-left-width: 3px;
}

.composer-human-ai-pair-container .aui-md :not(pre) > code {
background: light-dark(#FFFFFF, #141519);
color: light-dark(#151515, #ECE9E2);
border: 1px solid light-dark(#1E1D1B, #888B96);
border-radius: calc(var(--bl-radius-inline) - 2px);
padding: 0 5px;
font-weight: 600;
}
.composer-human-ai-pair-container .aui-md blockquote {
margin-block: 8px;
padding: 7px 12px;
background: light-dark(rgba(252, 251, 248, 0.94), rgba(26, 28, 34, 0.94));
border: 1px solid light-dark(#DCD6CA, #2F323C);
border-inline-start: 3.5px solid var(--theme-primary);
font-style: normal;
color: var(--theme-foreground);
}
.composer-human-ai-pair-container .aui-md .group\\/code,
.composer-human-ai-pair-container .aui-md .aui-md-table {
width: calc(100% - 3px);
background: light-dark(#FCFBF8, #1A1B20);
border: 1.25px solid light-dark(#1E1D1B, #CFCBC1);
border-radius: calc(var(--bl-radius-inline) + 2px);
box-shadow: 2px 2px 0 light-dark(#1E1D1B, rgba(236, 233, 226, 0.22));
}
.composer-human-ai-pair-container .aui-md .aui-md-table {
overflow: hidden;
}
.composer-human-ai-pair-container .aui-md .aui-md-table thead {
${halftoneBg}
}
.composer-human-ai-pair-container .aui-md .aui-md-table th {
border-bottom: 1.2px solid light-dark(#1E1D1B, #6B6F7D);
color: light-dark(#151515, #ECE9E2);
font-weight: 700;
}
.composer-human-ai-pair-container .aui-md .aui-md-table tbody td {
border-top: 1px solid light-dark(#DFDAD0, #2E303A);
}
${toolGroup} {
--portal-stroke-hairline: light-dark(#1E1D1B, #CFCBC1);
--portal-surface-card: light-dark(#FCFBF8, #1A1B20);
--portal-raw-ink-2: light-dark(#F2EFE7, #23252C);
--portal-text-primary: light-dark(#151515, #ECE9E2);
--portal-text-secondary: light-dark(#45423C, #ACA89F);
border: 1.3px solid var(--portal-stroke-hairline) !important;
border-radius: calc(var(--bl-radius-inline) + 2px) !important;
background: var(--portal-surface-card) !important;
box-shadow: 2.5px 2.5px 0 light-dark(#1E1D1B, rgba(236, 233, 226, 0.24));
width: calc(100% - 3px);
}
.tool-summary-btn {
background-image: radial-gradient(light-dark(rgba(21,21,21,.10), rgba(236,233,226,.11)) .75px, transparent .75px) !important;
background-size: 6px 6px !important;
font-weight: 600;
}
.tool-summary-icon {
width: auto !important;
min-width: 22px;
height: 19px !important;
padding: 0 4px;
border: 1px solid light-dark(#1E1D1B, rgba(236,233,226,.42));
border-radius: calc(var(--bl-radius-inline) - 2px);
background: light-dark(#FFFFFF, #141519);
color: var(--theme-primary) !important;
}
`

const menuSurface = ":root:root:root:root [role='menu']"
const menuRow = `${menuSurface} :is([role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio'])`

const menuPopupRules = `
${menuSurface} {
background: light-dark(#FCFBF8, #1A1B20) !important;
border: 1.5px solid light-dark(#1E1D1B, #CFCBC1) !important;
border-radius: ${radius.control}px !important;
box-shadow: 3px 3px 0 light-dark(#1E1D1B, rgba(236, 233, 226, .24)) !important;
backdrop-filter: none !important;
}
${menuSurface}:not(.p-0) { padding: 6px !important; }
${menuSurface} > .uppercase.tracking-wider {
color: var(--theme-primary) !important;
font-family: var(--dt-font-mono, ui-monospace, monospace);
font-size: 11px !important;
font-weight: 700 !important;
letter-spacing: .08em;
padding: 3px 8px 6px !important;
margin: 0 0 4px !important;
border-bottom: 1px dashed light-dark(rgba(30, 29, 27, .18), rgba(236, 233, 226, .18));
}
${menuRow} {
border-radius: ${radius.inline}px !important;
gap: 9px;
transition: background-color 100ms ease, box-shadow 100ms ease, color 100ms ease;
}
${menuRow} :is(svg, .codicon) {
color: light-dark(#45423C, #ACA89F);
transition: color 100ms ease;
}
${menuRow}:is(:hover, :focus, [aria-expanded='true']):not([aria-disabled='true']) {
background: color-mix(in srgb, var(--theme-primary) 11%, transparent) !important;
box-shadow: inset 2.5px 0 0 var(--theme-primary) !important;
outline: none !important;
}
${menuRow}:is(:hover, :focus, [aria-expanded='true']):not([aria-disabled='true']) :is(svg, .codicon) {
color: var(--theme-primary);
}
${menuSurface} [role='separator'] {
height: 0 !important;
margin: 5px 2px !important;
background: transparent !important;
border-top: 1px dashed light-dark(rgba(30, 29, 27, .22), rgba(236, 233, 226, .22)) !important;
}
${menuSurface} > .text-ds-caption:last-child:not([role]) {
${halftoneBg}
margin: 4px 0 0 !important;
padding: 6px 9px !important;
border-radius: ${radius.inline}px !important;
border: 1px solid light-dark(rgba(30, 29, 27, .12), rgba(236, 233, 226, .14));
font-family: var(--dt-font-mono, ui-monospace, monospace);
font-size: 11px !important;
color: light-dark(#524F48, #ACA89F) !important;
}
`

const composerBody = ':root .portal-composer-shell .group\\/composer-surface .portal-composer-body'
const stackedComposerBody = `${composerBody}:has(> .portal-composer-add)`
const cartridgeComposerTools =
  ':root .portal-composer-shell .group\\/composer-surface .portal-composer-tools:has(.bl-metrics-slot)'

const portalRules = `
@container chat-stage (min-width: 0px) {
.composer-human-ai-pair-container { --bl-step-indent: 0px; --bl-rail-mark: none; }
.composer-human-message {
border: 1.5px solid var(--bl-balloon-ink) !important;
border-radius: ${radius.bubble}px !important;
background-color: var(--bl-balloon-fill) !important;
padding-block: .5rem !important;
padding-inline: .9375rem !important;
min-width: 3.25rem !important;
}
.composer-human-message:hover { border-color: var(--theme-primary) !important; }
.group\\/composer-surface {
min-height: 0;
grid-auto-rows: auto;
--portal-stroke-control: var(--bl-composer-border);
--portal-stroke-hairline: var(--bl-composer-border);
--portal-stroke-field: var(--dt-composer-ring);
--bl-ink-bg: light-dark(#FFFFFF, #1C1D21);
--bl-ink-stroke: light-dark(#1E1D1B, #CFCBC1);
--bl-ink-shadow: 1.5px 1.5px 0 light-dark(#1E1D1B, rgba(236, 233, 226, .26));
--bl-ink-shadow-on: 1.5px 1.5px 0 var(--theme-primary);
--bl-ink-hover: color-mix(in srgb, var(--theme-primary) 11%, transparent);
}
.group\\/composer-surface button[aria-haspopup],.group\\/composer-surface button[aria-haspopup] span{font-size:.75rem !important;line-height:1.2 !important}
${stackedComposerBody} {
grid-template-columns: auto minmax(0, 1fr) auto;
grid-template-areas: 'q q q' 'chips chips chips' 'field field field' 'add . tools';
row-gap: 2px;
--composer-input-min-height: 1.375rem;
}
${stackedComposerBody} .portal-composer-field { padding: 4px 6px 2px; }
${stackedComposerBody} .portal-composer-field [role='textbox'] { padding: 4px 2px; }
${stackedComposerBody} .portal-composer-placeholder { left: 8px; right: 8px; }
${cartridgeComposerTools} > .portal-composer-model { display: none; }
${cartridgeComposerTools} .portal-composer-actions { flex: 0 1 auto; min-width: 0; max-width: 100%; min-height: 2.25rem; gap: 8px; }
${cartridgeComposerTools} .portal-composer-trail { display: contents; }
${cartridgeComposerTools} .portal-composer-trail > * { order: 3; }
${cartridgeComposerTools} .portal-composer-trail > .bl-metrics-slot { order: 0; }
${cartridgeComposerTools} .portal-composer-voice { order: 1; }
${cartridgeComposerTools} .portal-composer-more-slot { order: 2; }
${composerBody} .portal-composer-add { min-height: 2.25rem; padding-inline-start: 4px; }
${composerBody} :is(.portal-composer-attach, .portal-composer-more, .portal-composer-queue) {
width: 1.875rem;
height: 1.875rem;
border-radius: ${radius.control}px !important;
border: 1.25px solid var(--bl-ink-stroke) !important;
background: var(--bl-ink-bg) !important;
box-shadow: var(--bl-ink-shadow) !important;
color: var(--theme-foreground) !important;
transition: border-color 120ms ease, box-shadow 120ms ease, color 120ms ease, transform 80ms ease;
}
${composerBody} .portal-composer-attach .codicon-add { scale: 1.12; }
${composerBody} :is(.portal-composer-attach, .portal-composer-more, .portal-composer-queue):is(:hover, :focus-visible, [aria-expanded='true']):not(:disabled) {
border-color: var(--theme-primary) !important;
box-shadow: var(--bl-ink-shadow-on) !important;
color: var(--theme-primary) !important;
}
${composerBody} :is(.portal-composer-attach, .portal-composer-more, .portal-composer-queue):active:not(:disabled) {
transform: translate(1px, 1px);
box-shadow: none !important;
}
${composerBody} .portal-composer-voice {
height: 1.875rem;
border-radius: ${radius.control}px !important;
border: 1.25px solid var(--bl-ink-stroke);
background: var(--bl-ink-bg);
box-shadow: var(--bl-ink-shadow);
overflow: hidden;
transition: border-color 120ms ease, box-shadow 120ms ease;
}
${composerBody} .portal-composer-voice:is(:hover, :focus-within) {
border-color: var(--theme-primary);
box-shadow: var(--bl-ink-shadow-on);
}
${composerBody} .portal-composer-mic {
width: 1.875rem;
height: 100%;
border-start-start-radius: inherit !important;
border-end-start-radius: inherit !important;
border-start-end-radius: 0 !important;
border-end-end-radius: 0 !important;
background: transparent !important;
color: var(--theme-foreground) !important;
}
${composerBody} .portal-composer-mic:hover:not(:disabled) {
background: var(--bl-ink-hover) !important;
color: var(--theme-primary) !important;
}
${composerBody} .portal-composer-mic[aria-pressed='true'] {
background: light-dark(#C83E4D, #E8657A) !important;
color: #FFFFFF !important;
}
${composerBody} .portal-composer-voice-toggle {
width: 1.25rem;
height: 100%;
margin-inline-start: 0;
border-inline-start: 1px solid light-dark(rgba(30,29,27,.18), rgba(236,233,226,.22)) !important;
border-start-start-radius: 0 !important;
border-end-start-radius: 0 !important;
border-start-end-radius: inherit !important;
border-end-end-radius: inherit !important;
background: transparent !important;
color: var(--theme-muted-foreground) !important;
}
${composerBody} .portal-composer-voice-toggle:is(:hover, [aria-expanded='true']):not(:disabled) {
background: var(--bl-ink-hover) !important;
color: var(--theme-primary) !important;
}
${composerBody} :is(.portal-composer-talk, .portal-composer-send, .portal-composer-stop) {
width: 1.875rem !important;
height: 1.875rem !important;
min-width: 1.875rem;
min-height: 1.875rem;
aspect-ratio: 1;
padding: 0 !important;
border-radius: ${radius.round} !important;
border: 1.25px solid var(--bl-ink-stroke) !important;
box-shadow: none !important;
transition: filter 120ms ease, box-shadow 120ms ease, transform 80ms ease;
}
${composerBody} :is(.portal-composer-talk, .portal-composer-send) {
background: var(--theme-primary) !important;
color: var(--theme-primary-foreground, light-dark(#FFFFFF, #101219)) !important;
}
${composerBody} :is(.portal-composer-talk, .portal-composer-send):is(:hover, :focus-visible):not(:disabled) {
filter: brightness(1.07);
box-shadow: 0 0 0 2px var(--bl-ink-hover) !important;
}
${composerBody} .portal-composer-stop {
background: light-dark(#C83E4D, #E8657A) !important;
color: #FFFFFF !important;
}
${composerBody} :is(.portal-composer-talk, .portal-composer-send, .portal-composer-stop):active:not(:disabled) {
transform: scale(0.95);
}
}
`

const thinkingCloudMotionRules = `
@media (prefers-reduced-motion: no-preference) {
[role='status'] > span.dither {
animation: bl-cloud-bob 2.2s ease-in-out infinite;
}
${liveThinkingLabel}::before {
animation: bl-cloud-label-bob 2.2s ease-in-out infinite;
}
[role='status'] > span.dither::after,
${liveThinkingLabel}::after {
animation: bl-cloud-dots 1.2s steps(1) infinite;
}
}
@keyframes bl-cloud-bob {
0%, 100% { transform: translateY(0px); }
50% { transform: translateY(-1.4px); }
}
@keyframes bl-cloud-label-bob {
0%, 100% { transform: translateY(-52%); }
50% { transform: translateY(calc(-52% - 1.4px)); }
}
@keyframes bl-cloud-dots {
0% { -webkit-mask-position: 0% 0; mask-position: 0% 0; }
25% { -webkit-mask-position: 33.333% 0; mask-position: 33.333% 0; }
50% { -webkit-mask-position: 66.667% 0; mask-position: 66.667% 0; }
75% { -webkit-mask-position: 100% 0; mask-position: 100% 0; }
}
`

export function chatStyle(width: SettingsValues['layout.width'], motion: SettingsValues['motion'] = 'full') {
  return `
:root {
--bl-default-companion-name: "${defaultCompanionName}";
--composer-width: ${readingWidths[width]}px;
--message-text-indent: 0px;
--radius-scalar: 1;
--conversation-text-base-size: 0.9375rem;
--conversation-base-line-height: 1.5rem;
--paragraph-gap: 0.75rem;
--turn-block-gap: 1.25rem;
--composer-surface-pad-x: 0.875rem;
--composer-surface-pad-y: 0.625rem 0.1875rem;
--composer-input-min-height: 2rem;
--bl-composer-fill: light-dark(#FBFAF7, #1E1F23);
--bl-composer-border: color-mix(in srgb, var(--dt-composer-ring) 65%, var(--bl-composer-fill));
--composer-fill: var(--bl-composer-fill);
--portal-composer-fill: var(--bl-composer-fill) !important;
--bl-radius-inline: ${radius.inline}px;
--bl-radius-composer: ${radius.bubble}px;
--bl-balloon-fill: light-dark(#FFFFFF, #1C1D21);
--bl-balloon-ink: light-dark(#151515, #ECE9E2);
--conversation-scaffold-text: light-dark(#2B2925, #D4D0C7);
--conversation-scaffold-meta: light-dark(#45423C, #ACA89F);
--ui-text-tertiary: light-dark(#3A3832, #BDB9B0);
--ui-widget-surface-background: light-dark(#FCFBF8, #1A1B20);
--ui-diff-add-border: light-dark(#1F8A56, #4CC38A);
--ui-diff-add-background: light-dark(rgba(31, 138, 86, 0.15), rgba(76, 195, 138, 0.17));
--ui-diff-add-foreground: light-dark(#145A36, #8AE8BC);
--ui-diff-remove-border: light-dark(#C93545, #E8657A);
--ui-diff-remove-background: light-dark(rgba(201, 53, 69, 0.14), rgba(232, 101, 122, 0.17));
--ui-diff-remove-foreground: light-dark(#9E1F2E, #FBA5B4);
}
` + hostChatRules + diffCardRules + menuPopupRules + portalRules + thinkingCloudBaseRules + (motion === 'full' ? thinkingCloudMotionRules : '')
}
