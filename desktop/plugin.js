// src/shared/radius.ts
var C = {
  inline: 6,
  control: 10,
  card: 14,
  bubble: 18,
  composer: 22,
  pill: 999,
  round: "50%",
  tubeMouth: 2
};

// src/shared/settings.ts
function gn(e, t) {
  return { fallback: e, read: (n) => t(n) ? n : e };
}
function Ut(e, ...t) {
  return gn(e, (n) => t.some((r) => r === n));
}
var It = () => gn(!0, (e) => typeof e == "boolean"), hn = "\u84DD\u7EBF", Ka = {
  fallback: hn,
  read(e) {
    let t = typeof e == "string" ? e.trim() : "";
    return t && Array.from(t).length <= 16 ? t : hn;
  }
}, no = {
  decor: Ut("standard", "off", "faint", "standard"),
  motion: Ut("full", "full", "reduced", "off"),
  "layout.width": Ut("comfortable", "compact", "comfortable", "roomy"),
  "metrics.enabled": It(),
  "vial.enabled": It(),
  "vial.warnAt": gn(80, (e) => typeof e == "number" && Number.isInteger(e) && e >= 50 && e <= 95),
  "scope.enabled": It(),
  "band.enabled": It(),
  "scope.gain": gn(1, (e) => typeof e == "number" && e >= 0.5 && e <= 2),
  "opening.mode": Ut("full", "full", "short", "off"),
  "companion.avatar": It(),
  "companion.pane": It(),
  "companion.name": Ka,
  "companion.placement": Ut("top", "top", "figure", "composer")
}, Ua = Object.keys(no), ir = (e) => "blueline." + e;
function xn(e, t) {
  let n = t(Object.fromEntries(Ua.map((i) => {
    let s = no[i];
    return [i, s.read(e.get(ir(i), s.fallback))];
  })));
  function r(i, s) {
    let l = no[i].read(s), p = n.get();
    p[i] !== l && (e.set(ir(i), l), n.set({ ...p, [i]: l }));
  }
  return { state: n, set: r };
}

// src/theme/chat-style.ts
var io = { compact: 576, comfortable: 656, roomy: 734 }, oo = ".group\\/user-message + .mb-2.flex.flex-wrap.gap-1", ja = `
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
${oo}{justify-content:flex-end;align-self:flex-end;max-width:78%;margin-inline-start:auto}
${oo} .mt-2.flex.flex-wrap{justify-content:flex-end;margin-top:2px}
${oo} .group\\/image img{max-height:5.5rem;max-width:12rem;border-radius:calc(var(--bl-radius-inline) + 2px);border:1.25px solid var(--bl-balloon-ink);box-shadow:2px 2px 0 light-dark(#1E1D1B,rgba(236,233,226,.24));object-fit:contain}
.media-lightbox-overlay+[role='dialog']>.fixed.bottom-4.left-1\\/2{top:calc(100% + 2px);bottom:auto}
`, ar = (e) => 'url("data:image/svg+xml,' + encodeURIComponent(e) + '")', yn = ar(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 20" fill="none"><circle cx="3" cy="17.2" r="1.35" stroke="#000" stroke-width="1.25"/><circle cx="6.2" cy="14.6" r="1.9" stroke="#000" stroke-width="1.25"/><path d="M9.6 13.8H22.2C24.5 13.8 26.2 12.2 26.2 10C26.2 8.1 24.9 6.6 23.1 6.2C22.7 3.5 20.4 1.6 17.6 1.6C15.5 1.6 13.7 2.7 12.8 4.4C12.2 4.1 11.5 4 10.8 4C8.4 4 6.6 5.8 6.6 8.1C6.6 8.4 6.6 8.7 6.7 9C5.9 9.6 5.5 10.5 5.5 11.4C5.5 12.8 7 13.8 9.6 13.8Z" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>'
), vn = ar(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 20" fill="none"><circle cx="12.2" cy="7.6" r="1.45" fill="#000"/><circle cx="16.4" cy="9" r="1.05" fill="#000" fill-opacity="0.32"/><circle cx="20.6" cy="9" r="1.05" fill="#000" fill-opacity="0.32"/><circle cx="40.2" cy="8.8" r="1.15" fill="#000" fill-opacity="0.55"/><circle cx="44.4" cy="7.6" r="1.45" fill="#000"/><circle cx="48.6" cy="9" r="1.05" fill="#000" fill-opacity="0.32"/><circle cx="68.2" cy="9" r="1.05" fill="#000" fill-opacity="0.32"/><circle cx="72.4" cy="8.8" r="1.15" fill="#000" fill-opacity="0.55"/><circle cx="76.6" cy="7.6" r="1.45" fill="#000"/><circle cx="96.2" cy="8.7" r="1.25" fill="#000" fill-opacity="0.85"/><circle cx="100.4" cy="8.7" r="1.25" fill="#000" fill-opacity="0.85"/><circle cx="104.6" cy="8.7" r="1.25" fill="#000" fill-opacity="0.85"/></svg>'
), Rt = ".composer-human-ai-pair-container button > span:has(> span.shimmer)", Za = `
${Rt} {
position: relative;
display: inline-flex;
align-items: center;
padding-left: 28px;
}
${Rt}::before,
${Rt}::after {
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
${Rt}::before {
background: var(--bl-balloon-ink);
-webkit-mask-image: ${yn};
mask-image: ${yn};
-webkit-mask-position: center;
mask-position: center;
-webkit-mask-size: contain;
mask-size: contain;
}
${Rt}::after {
background: var(--theme-primary);
-webkit-mask-image: ${vn};
mask-image: ${vn};
-webkit-mask-size: 400% 100%;
mask-size: 400% 100%;
-webkit-mask-position: 100% 0;
mask-position: 100% 0;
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
[role='status'] > span.dither::before {
background: var(--bl-balloon-ink);
-webkit-mask-image: ${yn};
mask-image: ${yn};
-webkit-mask-position: center;
mask-position: center;
-webkit-mask-size: contain;
mask-size: contain;
}
[role='status'] > span.dither::after {
background: var(--theme-primary);
-webkit-mask-image: ${vn};
mask-image: ${vn};
-webkit-mask-size: 400% 100%;
mask-size: 400% 100%;
-webkit-mask-position: 100% 0;
mask-position: 100% 0;
}
.composer-human-ai-pair-container .group > .wrap-anywhere > .aui-md {
transition: padding-bottom 240ms ease;
}
`, sr = ".composer-human-ai-pair-container .group > .wrap-anywhere", wt = '+ .group\\/tool-block, + div.grid:not([aria-hidden="true"]), + div.text-\\(--ui-text-tertiary\\)', dt = `${sr} > div:has(.group\\/disclosure-row):not([aria-hidden="true"])`, Ye = `${sr} > div.grid:has(> div > .group\\/disclosure-row):not([aria-hidden="true"])`, Je = `${Ye} > div:has(> .group\\/disclosure-row)`, De = `${Ye} > div.grid > .group\\/tool-block`, ve = `${dt}:not(.grid)`, Ja = `${ve}, ${Je}, ${De}`, Ze = ".composer-human-ai-pair-container .group\\/tool-block.border", St = ".composer-human-ai-pair-container .group\\/tool-block:not(.border):has(.text-emerald-600, .text-rose-600)", es = ".composer-human-ai-pair-container div:has(> div > .tool-summary-btn)", ts = "color-mix(in srgb, var(--theme-primary) 42%, var(--bl-page))", ro = "background-color: light-dark(#F2EFE7, #23252C);background-image: radial-gradient(light-dark(rgba(21, 21, 21, 0.10), rgba(236, 233, 226, 0.11)) 0.75px, transparent 0.75px);background-size: 6px 6px;", ns = `
${Ye},
${Ye} > div.grid {
grid-template-columns: minmax(0, 1fr);
min-width: 0;
max-width: 100%;
overflow: visible;
}
${Je} .group\\/disclosure-row button .whitespace-nowrap,
.composer-human-ai-pair-container .group\\/tool-block:not(.tool-ticker *) .group\\/disclosure-row button:not([aria-expanded="false"]) .whitespace-nowrap {
white-space: normal;
overflow-wrap: anywhere;
}
.composer-human-ai-pair-container .group\\/tool-block .group\\/disclosure-row button[aria-expanded="false"] .whitespace-nowrap,
.composer-human-ai-pair-container .tool-ticker .group\\/tool-block .group\\/disclosure-row button .whitespace-nowrap {
text-overflow: ellipsis;
mask-image: none !important;
}
${Ja} {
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
${ve}:hover,
${ve}:focus-within,
${Je}:hover,
${Je}:focus-within,
${De}:hover,
${De}:focus-within {
opacity: 1;
}
${ve}.group\\/tool-block,
${De} {
padding-left: 0;
margin-left: var(--bl-step-indent, 18px);
width: calc(100% - var(--bl-step-indent, 18px) - 3px);
--bl-rail-x: -13.5px;
}
${ve}.group\\/tool-block.border,
${ve}.group\\/tool-block:not(.border):has(.text-emerald-600, .text-rose-600),
${De}.border,
${De}:not(.border):has(.text-emerald-600, .text-rose-600) {
--bl-rail-x: -14.8px;
--bl-dot-y: 15px;
}
${ve}::after,
${Je}::after,
${De}::after {
content: var(--bl-rail-mark, "");
position: absolute;
left: calc(var(--bl-rail-x) - 2.75px);
top: var(--bl-dot-y);
width: 7px;
height: 7px;
transform: translateY(-50%);
border-radius: ${C.round};
background: var(--bl-page);
border: 1.5px solid var(--theme-primary);
box-sizing: border-box;
pointer-events: none;
z-index: 2;
}
${ve}.group\\/tool-block.border::after,
${ve}.group\\/tool-block:not(.border):has(.text-emerald-600, .text-rose-600)::after,
${De}.border::after,
${De}:not(.border):has(.text-emerald-600, .text-rose-600)::after {
background: var(--theme-primary);
}
${ve}:has(${wt})::before,
${dt} + ${ve}::before,
${Je}:has(+ div.grid)::before,
${dt} + ${Ye} > div:has(> .group\\/disclosure-row)::before,
${Ye}:not(:has(> div.grid)):has(${wt}) > div:has(> .group\\/disclosure-row)::before,
${De}::before {
content: var(--bl-rail-mark, "");
position: absolute;
left: var(--bl-rail-x);
width: 1.5px;
background: ${ts};
pointer-events: none;
z-index: 1;
}
${ve}:has(${wt})::before,
${Ye}:not(:has(> div.grid)):has(${wt}) > div:has(> .group\\/disclosure-row)::before {
top: var(--bl-dot-y);
bottom: -24px;
}
${Je}:has(+ div.grid)::before {
top: var(--bl-dot-y);
bottom: -16px;
}
${dt} + ${ve}::before,
${dt} + ${Ye} > div:has(> .group\\/disclosure-row)::before {
top: -24px;
height: calc(var(--bl-dot-y) + 24px);
}
${dt} + ${ve}:has(${wt})::before,
${dt} + ${Ye}:not(:has(> div.grid)):has(${wt}) > div:has(> .group\\/disclosure-row)::before {
height: auto;
bottom: -24px;
}
${dt} + ${Ye} > div:has(> .group\\/disclosure-row):has(+ div.grid)::before {
height: auto;
bottom: -16px;
}
${De}:not(:last-child)::before {
top: -16px;
bottom: -16px;
}
${De}:last-child::before {
top: -16px;
height: calc(var(--bl-dot-y) + 16px);
}
${Ye}:has(${wt}) > div.grid > .group\\/tool-block:last-child::before {
height: auto;
bottom: -24px;
}

${ve}:not(.group\\/tool-block) .group\\/disclosure-row > button,
${Je} .group\\/disclosure-row > button,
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
${ve}:not(.group\\/tool-block) .group\\/disclosure-row > button:hover,
${Je} .group\\/disclosure-row > button:hover,
.composer-human-ai-pair-container .group\\/tool-block:not(.border):not(:has(.text-emerald-600, .text-rose-600)) .group\\/disclosure-row > button:hover {
background: light-dark(#FCFBF8, #272A34);
border-color: light-dark(#1E1D1B, #9A9FA8);
}
${ve}:has(> .group\\/disclosure-row) > div:not(.group\\/disclosure-row) {
margin-top: 6px;
padding: 8px 11px;
background: light-dark(#FAF8F2, #1B1D23);
border: 1px dashed light-dark(#8F8A80, #4D5160);
border-radius: var(--bl-radius-inline);
}

${Ze},
${St} {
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
${St} {
box-shadow: 2px 2px 0 light-dark(#1E1D1B, rgba(236, 233, 226, 0.24));
}
${Ze} > div:first-child {
${ro}
border-bottom: 1.2px solid light-dark(#1E1D1B, rgba(236, 233, 226, 0.34));
border-top-left-radius: calc(var(--bl-radius-inline) + 1px);
border-top-right-radius: calc(var(--bl-radius-inline) + 1px);
padding: 6px 10px;
color: light-dark(#151515, #ECE9E2);
}
${St} > div:first-child {
${ro}
border-radius: calc(var(--bl-radius-inline) + 1px);
padding: 5.5px 10px;
color: light-dark(#151515, #ECE9E2);
}
${Ze} > div:last-child {
background: light-dark(#FCFBF8, #1A1B20);
border-bottom-left-radius: calc(var(--bl-radius-inline) + 1px);
border-bottom-right-radius: calc(var(--bl-radius-inline) + 1px);
}
${Ze} > div:first-child .group\\/disclosure-row,
${St} > div:first-child .group\\/disclosure-row {
color: light-dark(#151515, #ECE9E2);
--conversation-scaffold-text: light-dark(#151515, #ECE9E2);
--ui-text-tertiary: light-dark(#383631, #C5C1B8);
font-weight: 600;
}
${Ze} > div:first-child button > span > span > span.size-3\\.5:first-child,
${St} > div:first-child button > span > span > span.size-3\\.5:first-child {
width: auto;
min-width: 22px;
height: 19px;
padding: 0 4px;
border-radius: calc(var(--bl-radius-inline) - 2px);
background: light-dark(#FFFFFF, #141519);
border: 1px solid light-dark(#1E1D1B, rgba(236, 233, 226, 0.42));
color: var(--theme-primary);
}
${Ze} > div:first-child .text-emerald-600,
${St} > div:first-child .text-emerald-600 {
background: #1B3B2B;
color: #8CF0B8;
border: 1px solid light-dark(#142D20, rgba(140, 240, 184, 0.30));
border-radius: calc(var(--bl-radius-inline) - 3px);
padding: 0 5px;
line-height: 1.5;
font-weight: 700;
}
${Ze} > div:first-child .text-rose-600,
${St} > div:first-child .text-rose-600 {
background: #471D26;
color: #FF9CAE;
border: 1px solid light-dark(#33131A, rgba(255, 156, 174, 0.30));
border-radius: calc(var(--bl-radius-inline) - 3px);
padding: 0 5px;
line-height: 1.5;
font-weight: 700;
}
${Ze} > div:last-child > div:has(.border-l-2) {
padding-block: 4px;
}
${Ze} .border-l-2 {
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
.composer-human-ai-pair-container .aui-md .group\\/code {
width: calc(100% - 3px);
background: light-dark(#FCFBF8, #1A1B20);
border: 1.25px solid light-dark(#1E1D1B, #CFCBC1);
border-radius: calc(var(--bl-radius-inline) + 2px);
box-shadow: 2px 2px 0 light-dark(#1E1D1B, rgba(236, 233, 226, 0.22));
}
.composer-human-ai-pair-container .aui-md .aui-md-table {
width: calc(100% - 3px);
background: light-dark(#FCFBF8, #1A1B20);
border: 1.25px solid light-dark(#1E1D1B, #CFCBC1);
border-radius: calc(var(--bl-radius-inline) + 2px);
box-shadow: 2px 2px 0 light-dark(#1E1D1B, rgba(236, 233, 226, 0.22));
overflow: hidden;
}
.composer-human-ai-pair-container .aui-md .aui-md-table thead {
${ro}
}
.composer-human-ai-pair-container .aui-md .aui-md-table th {
border-bottom: 1.2px solid light-dark(#1E1D1B, #6B6F7D);
color: light-dark(#151515, #ECE9E2);
font-weight: 700;
}
.composer-human-ai-pair-container .aui-md .aui-md-table tbody td {
border-top: 1px solid light-dark(#DFDAD0, #2E303A);
}
${es} {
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
`, os = `
@container chat-stage (min-width: 0px) {
.composer-human-ai-pair-container { --bl-step-indent: 0px; --bl-rail-mark: none; }
.composer-human-message {
border: 1.5px solid var(--bl-balloon-ink) !important;
border-radius: ${C.bubble}px !important;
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
}
.group\\/composer-surface button[aria-haspopup],.group\\/composer-surface button[aria-haspopup] span{font-size:.75rem !important;line-height:1.2 !important}
}
`, rs = `
@media (prefers-reduced-motion: no-preference) {
[role='status'] > span.dither {
animation: bl-cloud-bob 2.2s ease-in-out infinite;
}
${Rt}::before {
animation: bl-cloud-label-bob 2.2s ease-in-out infinite;
}
[role='status'] > span.dither::after,
${Rt}::after {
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
`;
function lr(e, t = "full") {
  return `
:root {
--bl-default-companion-name: "${hn}";
--composer-width: ${io[e]}px;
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
--bl-radius-inline: ${C.inline}px;
--bl-radius-composer: ${C.bubble}px;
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
` + ja + ns + os + Za + (t === "full" ? rs : "");
}

// src/theme/shell-style.ts
var is = {
  rail: {
    bg: "#161A22",
    ink: "#E9E6DF",
    inkAlpha: 0.74,
    inkStrong: "#FFFFFF",
    brand: "#F4F1EA",
    cobalt: "#8DA8FF",
    selectedFill: [115, 147, 255, 0.17],
    hoverFill: [255, 255, 255, 0.07],
    countBg: "#2B54D6",
    countInk: "#FFFFFF"
  },
  sidebar: {
    paper: {
      paper: "#F1ECE1",
      paperHi: "#FBF9F4",
      ink: "#1B1D23",
      ink2: "#5A564E",
      edge: "#1B1D23",
      shadow: "#1B1D23",
      cobalt: "#2B54D6",
      cobaltTint: "#DFE6FA"
    },
    ink: {
      paper: "#18191E",
      paperHi: "#222429",
      ink: "#ECE8DF",
      ink2: "#A8A398",
      edge: "#CFCAC0",
      shadow: "#000000",
      cobalt: "#6E8FF0",
      cobaltTint: "#20295A"
    }
  }
}, { rail: Lt, sidebar: { paper: Ct, ink: Et } } = is, et = ".portal-global-nav", J = ".portal-sidebar", kn = 'ui-monospace,"SF Mono",Menlo,monospace', q = (e) => `var(--bl-sb-${e})`, Oe = (e) => `var(--bl-rail-${e})`, cr = `${et} .portal-nav-row[aria-current='page']`, pr = `${et} .portal-nav-row[aria-haspopup][aria-expanded='true']`, as = `${et}{color-scheme:dark;background-color:${Oe("bg")};box-shadow:inset -1px 0 0 rgba(255,255,255,.05),15px 0 0 ${Oe("bg")};--portal-surface-canvas:${Oe("bg")};--portal-nav-brand-ink:${Oe("brand")};--portal-nav-ink:color-mix(in srgb,${Oe("ink")} 74%,transparent);--portal-nav-ink-active:${Oe("ink-strong")};--portal-nav-count-ink:color-mix(in srgb,${Oe("ink")} 70%,transparent);--portal-nav-fill-hover:rgba(255,255,255,.07);--portal-nav-fill-selected:rgba(115,147,255,.17);--portal-nav-handle-hover:color-mix(in srgb,${Oe("cobalt")} 60%,transparent);--portal-stroke-divider:rgba(255,255,255,.12);--portal-focus-ring-color:${Oe("cobalt")};--ui-text-secondary:color-mix(in srgb,${Oe("ink")} 80%,transparent)}:root:root:root ${et} .portal-nav-brand{font-family:"Blueline Serif",Georgia,serif}${cr} .portal-nav-row-icon,${pr} .portal-nav-row-icon{color:${Oe("cobalt")}}${cr}::before,${pr}::before{content:"";position:absolute;inset-inline-start:2px;inset-block:7px;inline-size:3px;border-radius:${C.tubeMouth}px;background:${Oe("cobalt")}}${et} .portal-nav-row-count{background:${Lt.countBg};color:${Lt.countInk};border-radius:${C.pill}px;padding:1px 6px;font-weight:600}${et} .portal-nav-header::after{content:"";position:absolute;inset-inline:4px;inset-block-end:-10px;block-size:3px;border-top:1px solid rgba(115,147,255,.45);border-bottom:1px solid rgba(115,147,255,.22);pointer-events:none}:root:root:root:root ${et} .portal-nav-header{margin-bottom:1.25rem}${et} .portal-rail-foot::before{content:"";display:block;block-size:3px;margin:0 4px 8px;border-top:1px solid rgba(115,147,255,.22);border-bottom:1px solid rgba(115,147,255,.45)}${et} .portal-rail-plugins::-webkit-scrollbar-thumb{background:rgba(233,230,223,.24)}`, ao = `:root:root ${J} .portal-section-header>.portal-section-action`, dr = `${J} [role='group']:has(>.portal-machine-row)`, ss = `${J} .portal-sidebar-wordmark{font-family:"Blueline Serif",Georgia,serif}:root:root ${J} .portal-sidebar-search-toggle{border:1.5px solid ${q("edge")};border-radius:calc(var(--bl-radius-inline) - 2px)}${J} .portal-new-session{border:1.5px solid ${q("edge")};border-radius:calc(var(--bl-radius-inline) - 2px);box-shadow:3px 3px 0 ${q("shadow")}}:root:root ${J} .portal-kbd kbd,:root:root ${J} .portal-kbd>*{border:1px solid ${q("edge")};box-shadow:1px 1px 0 ${q("shadow")};border-radius:calc(var(--bl-radius-inline) - 3px)}:root:root ${J} .portal-new-session-picker{border-inline-start-width:1.5px}${J} .portal-section-count{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;margin-inline-start:.125rem;order:1;min-width:1.125rem;height:1.125rem;padding:0 4px;border:1.5px solid ${q("cobalt")};color:${q("cobalt")};background:transparent;font:700 10px/1 ${kn}}${J} .portal-section-title .portal-section-chevron{order:2}${ao}{width:1.25rem;height:1.25rem;color:${q("ink-2")}}${ao} svg{width:1.125rem;height:1.125rem}${ao}:hover{color:${q("cobalt")}}${J} .portal-section-scroll>:has(>[role='group']>.portal-machine-row){outline:1.5px dashed ${q("edge")};outline-offset:-1.5px}${dr}{--portal-machine-head-state:light-dark(rgba(27,29,35,.075),rgba(236,232,223,.07));background-color:light-dark(rgba(27,29,35,.075),rgba(236,232,223,.07));box-shadow:inset 0 0 0 1.5px ${q("edge")}}:root:root:root:root ${dr}:hover{--portal-machine-head-state:light-dark(rgba(43,84,214,.11),rgba(110,143,240,.14));background-color:light-dark(rgba(43,84,214,.11),rgba(110,143,240,.14))}${J} .portal-machine-status,${J} .portal-session-meta{font-family:${kn}}${J} [role='group'][aria-current='true']{--portal-sidebar-agent-shadow:inset 0 0 0 1.5px ${q("edge")},3px 3px 0 ${q("cobalt")}}${J} :has(>.portal-agent-outline) .portal-agent-avatar{box-shadow:0 0 0 1.5px ${q("edge")}}${J} .portal-session-row::before{background:transparent;border:1.5px dashed ${q("edge")};box-sizing:border-box}${J} .portal-session-row::after{border:1.5px solid ${q("edge")};box-shadow:2px 2px 0 ${q("shadow")};box-sizing:border-box}${J} .portal-session-row[aria-current='page']>.portal-row-mark{--portal-sidebar-row-selected-ink:${q("cobalt")}}`, ls = [
  ["agent-fill", q("paper-hi")],
  ["agent-fill-open", q("cobalt-tint")],
  ["agent-rule", "transparent"],
  ["agent-rule-open", "transparent"],
  ["agent-shadow", `inset 0 0 0 1.5px ${q("edge")},3px 3px 0 ${q("shadow")}`],
  ["agent-hover", `color-mix(in srgb,${q("cobalt")} 6%,transparent)`],
  ["agent-texture-opacity", "0"],
  ["agent-radius", "7px"],
  ["agent-subtitle", q("ink-2")],
  ["agent-subtitle-open", q("ink-2")],
  ["machine-fill", "transparent"],
  ["action", q("paper-hi")],
  ["action-key", "transparent"],
  ["key-ink", q("ink")],
  ["action-rim", q("edge")],
  ["hover", `color-mix(in srgb,${q("ink")} 6%,transparent)`],
  ["press", `color-mix(in srgb,${q("ink")} 10%,transparent)`],
  ["row-ink", q("ink")],
  ["chat-ink", q("ink-2")],
  ["row-selected-ink", q("ink")],
  ["row-selected", q("paper-hi")],
  ["meta", q("ink-2")],
  ["label", q("ink-2")],
  ["count-fill", "transparent"]
], cs = `--bl-rail-bg:${Lt.bg};--bl-rail-ink:${Lt.ink};--bl-rail-ink-strong:${Lt.inkStrong};--bl-rail-brand:${Lt.brand};--bl-rail-cobalt:${Lt.cobalt};--bl-sb-paper:light-dark(${Ct.paper},${Et.paper});--bl-sb-paper-hi:light-dark(${Ct.paperHi},${Et.paperHi});--bl-sb-ink:light-dark(${Ct.ink},${Et.ink});--bl-sb-ink-2:light-dark(${Ct.ink2},${Et.ink2});--bl-sb-edge:light-dark(${Ct.edge},${Et.edge});--bl-sb-shadow:light-dark(${Ct.shadow},${Et.shadow});--bl-sb-cobalt:var(--theme-primary);--bl-sb-cobalt-tint:light-dark(${Ct.cobaltTint},${Et.cobaltTint});` + ls.map(([e, t]) => `--portal-sidebar-${e}:${t} !important;`).join("");
function ur(e = "standard", t = "full") {
  let n = e === "faint" ? "light-dark(rgba(27,29,35,.065),rgba(236,232,223,.04))" : "light-dark(rgba(27,29,35,.13),rgba(236,232,223,.075))", r = e === "off" ? "" : "--artwork-panel-noise:radial-gradient(var(--bl-sb-dot) .9px,transparent 1.3px) 0 0/6px 6px;", i = e === "standard" ? `${J} .portal-sidebar-brand::after{content:"PANEL 01 \xB7 SESSIONS";display:block;font:600 9px/1.2 ${kn};letter-spacing:.08em;color:${q("ink-2")};margin-top:2px}` : "", s = e === "standard" ? ";transform:rotate(-1.2deg)" : "", l = t === "off" ? `${J} .portal-new-session:hover{box-shadow:4px 4px 0 ${q("shadow")}}${J} .portal-new-session:active{box-shadow:1px 1px 0 ${q("shadow")}}` : `${J} .portal-new-session:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 ${q("shadow")}}${J} .portal-new-session:active{transform:translate(2px,2px);box-shadow:1px 1px 0 ${q("shadow")}}`, p = t === "full" ? `@media (prefers-reduced-motion:no-preference){${J} .portal-new-session,${J} :has(>.portal-agent-outline),${J} .portal-session-row{transition:transform .12s,box-shadow .12s,background-color .12s}}` : "";
  return `:root{${cs}--bl-sb-dot:${n}}` + as + `${J}{${r}--portal-sidebar-wordmark-size:2.375rem;--portal-sidebar-chat-radius:5px;box-shadow:inset -2px 0 0 ${q("edge")};color:${q("ink")}}` + ss + `${J} .portal-section-label{padding:2px 8px;background:${q("ink")};color:${q("paper")};font-family:${kn};letter-spacing:.06em${s}}` + i + l + p;
}

// src/theme/index.ts
import { THEMES_AREA as bs } from "@hermes/plugin-sdk";

// src/assets/fonts/InstrumentSerif-Regular.woff2
var mr = "data:font/woff2;base64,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";

// src/assets/fonts/InstrumentSerif-Italic.woff2
var br = "data:font/woff2;base64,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";

// src/shared/tokens.ts
var re = {
  paper: {
    background: "#F3F1EC",
    foreground: "#151515",
    card: "#F7F5F0",
    cardForeground: "#151515",
    muted: "#EAE7E0",
    mutedForeground: "#6B6861",
    popover: "#FBFAF7",
    popoverForeground: "#151515",
    border: "#CFCAC0",
    primary: "#2B54D6",
    primaryForeground: "#FFFFFF",
    secondary: "#EAE7E0",
    secondaryForeground: "#252721",
    accent: "#E1E9FA",
    accentForeground: "#222F63",
    input: "#AAA397",
    ring: "#2B54D6",
    midground: "#2B54D6",
    midgroundForeground: "#FFFFFF",
    composerRing: "#2B54D6",
    pencil: "#9DBBE8",
    destructive: "#C2362F",
    destructiveForeground: "#FFFFFF",
    sidebarBackground: "#EAE7E0",
    sidebarBorder: "#CBC5B9",
    userBubble: "#FFFFFF",
    userBubbleBorder: "#151515"
  },
  ink: {
    background: "#111214",
    foreground: "#ECE9E2",
    card: "#17181B",
    cardForeground: "#ECE9E2",
    muted: "#1D1E22",
    mutedForeground: "#8E8B84",
    popover: "#202127",
    popoverForeground: "#ECE9E2",
    border: "#2C2D31",
    primary: "#6E8FF0",
    primaryForeground: "#111214",
    secondary: "#202127",
    secondaryForeground: "#ECE9E2",
    accent: "#212C47",
    accentForeground: "#D7E1FF",
    input: "#545765",
    ring: "#6E8FF0",
    midground: "#6E8FF0",
    midgroundForeground: "#111214",
    composerRing: "#6E8FF0",
    pencil: "#2E4A7A",
    destructive: "#F0716A",
    destructiveForeground: "#111214",
    sidebarBackground: "#0C0D0F",
    sidebarBorder: "#2C2D31",
    userBubble: "#1C1D21",
    userBubbleBorder: "#ECE9E2"
  }
};

// src/theme/palette.ts
var { pencil: us, ...wn } = re.paper, { pencil: ms, ...Sn } = re.ink, so = { paper: wn, ink: Sn }, lo = { paper: us, ink: ms }, fr = {
  foreground: wn.foreground,
  cursor: wn.primary,
  selectionBackground: "#2B54D644",
  black: "#292724",
  red: "#A33837",
  green: "#326849",
  yellow: "#775211",
  blue: wn.primary,
  magenta: "#7F467A",
  cyan: "#276471",
  white: "#69665F",
  brightBlack: "#595650",
  brightRed: "#AD393B",
  brightGreen: "#367551",
  brightYellow: "#725719",
  brightBlue: "#1945B5",
  brightMagenta: "#854282",
  brightCyan: "#2E6370",
  brightWhite: "#45413B"
}, gr = {
  foreground: Sn.foreground,
  cursor: Sn.primary,
  selectionBackground: "#6E8FF04D",
  black: "#383940",
  red: "#DB7773",
  green: "#8BB99B",
  yellow: "#D0AC72",
  blue: Sn.primary,
  magenta: "#CAA0C8",
  cyan: "#8EB7C4",
  white: "#DAD7CF",
  brightBlack: "#84848A",
  brightRed: "#F0716A",
  brightGreen: "#A6C9A9",
  brightYellow: "#E4C994",
  brightBlue: "#9CB3FF",
  brightMagenta: "#DAB6E0",
  brightCyan: "#A6CDDC",
  brightWhite: "#F3F1EC"
};

// src/theme/index.ts
var kr = {
  en: { theme: { description: "A cobalt-blue blueprint on comic paper and dark ink." } },
  zh: { theme: { description: "\u6F2B\u753B\u7EB8\u4E0E\u6DF1\u58A8\u4E0A\u7684\u94B4\u84DD\u84DD\u56FE\u3002" } },
  ja: { theme: { description: "\u6F2B\u753B\u7528\u7D19\u3068\u6FC3\u3044\u30A4\u30F3\u30AF\u306B\u63CF\u304F\u30B3\u30D0\u30EB\u30C8\u30D6\u30EB\u30FC\u306E\u9752\u5199\u771F\u3002" } }
};
function hr(e, t) {
  return `@font-face{font-family:"Blueline Serif";src:url("${"data:font/woff2" + e.slice(e.indexOf(";"))}") format("woff2");font-style:${t};font-weight:400;font-display:swap;}`;
}
var xr = hr(mr, "normal") + hr(br, "italic"), yr = `
:root {
--bl-page: light-dark(#F6F4EF, #141519);
--bl-shell-canvas: light-dark(#E5E1D8, #0B0C0E);
--bl-shell-sidebar: light-dark(#F1ECE1, #18191E);
--portal-skin-window: var(--bl-shell-canvas);
--portal-sidebar-background: var(--bl-shell-sidebar) !important;
--portal-surface-stage-veil: var(--bl-page) !important;
--portal-surface-stage-veil-conversation: var(--bl-page) !important;
}
`, wr = (e) => 'url("data:image/svg+xml,' + encodeURIComponent(e) + '")', vr = "var(--sidebar-width, 248px)";
function fs(e, t, n) {
  return wr(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 190" fill="none">
<circle cx="28" cy="28" r="58" stroke="${e}" stroke-opacity="${n}" stroke-dasharray="3 6"/>
<circle cx="28" cy="28" r="94" stroke="${e}" stroke-opacity="${n * 0.65}" stroke-dasharray="3 6"/>
<path d="M28 18 30.5 25.5 38 28 30.5 30.5 28 38 25.5 30.5 18 28 25.5 25.5Z" fill="${t}" fill-opacity="${Math.min(1, n * 1.6)}"/>
<text x="36" y="142" fill="#8E8B84" fill-opacity="${n * 1.4}" font-size="10" font-family="ui-monospace, Menlo, monospace" letter-spacing="1.2">FIG. 03</text>
<text x="36" y="156" fill="#8E8B84" fill-opacity="${n * 1.4}" font-size="10" font-family="ui-monospace, Menlo, monospace" letter-spacing="1.2">SESSION</text>
</svg>`);
}
function gs(e) {
  return wr(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 60" fill="#8E8B84" fill-opacity="${e}"
font-size="11" font-family="ui-monospace, Menlo, monospace">
<text x="0" y="12">\u2207 \xB7 u = 0</text><text x="0" y="32">D\u209Cu = \u2212\u2207p</text><text x="0" y="52">u(x, t)</text>
</svg>`);
}
function hs(e) {
  if (e === "off") return xr + yr;
  let t = e === "faint", n = t ? 0.5 : 1, r = (i) => `light-dark(color-mix(in srgb, ${lo.paper} ${Math.round(i * 100 * n)}%, transparent), color-mix(in srgb, #3F64A8 ${Math.round(i * 110 * n)}%, transparent))`;
  return xr + yr + `
:root {
--bl-grid-minor: ${r(0.16)};
--bl-grid-major: ${r(0.28)};
--ui-chat-surface-background: transparent !important;
--ui-editor-surface-background: transparent !important;
--ui-terminal-surface-background: var(--ui-bg-chrome);
}
[data-glass-raised] {
--ui-chat-surface-background: var(--ui-bg-chrome);
--ui-editor-surface-background: var(--ui-bg-chrome);
}
[data-glass-opaque] {
--ui-chat-surface-background: var(--ui-bg-chrome);
--ui-editor-surface-background: var(--ui-bg-chrome);
}
[data-contrib-shell] {
background-color: transparent !important;
}
[data-slot='sidebar-wrapper'] {
background-color: transparent !important;
}
body {
--bl-paper-arcs: ${fs(lo.paper, "#2B54D6", t ? 0.35 : 0.7)};
--bl-paper-equations: ${gs(t ? 0.5 : 0.9)};
--bl-paper-grid:
radial-gradient(ellipse 70% 72% at 58% 44%, transparent 38%, var(--bl-page) 94%) center / 100% 100% no-repeat fixed,
linear-gradient(to right, var(--bl-grid-major) 1px, transparent 1px) left top / 120px 120px repeat fixed,
linear-gradient(to bottom, var(--bl-grid-major) 1px, transparent 1px) left top / 120px 120px repeat fixed,
linear-gradient(to right, var(--bl-grid-minor) 1px, transparent 1px) left top / 24px 24px repeat fixed,
linear-gradient(to bottom, var(--bl-grid-minor) 1px, transparent 1px) left top / 24px 24px repeat fixed;
background:
var(--bl-paper-arcs) calc(${vr} + 8px) 48px / 170px 190px no-repeat,
var(--bl-paper-equations) calc(${vr} + 32px) calc(100% - 230px) / 110px 60px no-repeat,
var(--bl-paper-grid), var(--ui-bg-chrome);
--artwork-stage-noise: var(--bl-paper-grid), linear-gradient(var(--bl-page), var(--bl-page));
}
@container chat-stage (min-width: 900px) {
.contain-\\[layout_paint\\].bg-\\(--ui-chat-surface-background\\) {
background-image: var(--bl-paper-arcs), var(--bl-paper-equations);
background-position: -16px 14px, left 8px bottom max(14rem, calc(var(--composer-measured-height) + 1rem));
background-size: 170px 190px, 110px 60px;
background-repeat: no-repeat;
}
}
`;
}
function xs(e) {
  return hs(e.decor) + ur(e.decor, e.motion) + lr(e["layout.width"], e.motion);
}
function Sr(e, { settings: t }) {
  function n() {
    let r = {
      name: "blueline",
      label: "Blueline",
      description: e.i18n.t("theme.description"),
      colors: so.paper,
      darkColors: so.ink,
      terminal: fr,
      darkTerminal: gr,
      customCSS: xs(t.state.get())
    };
    e.register({ id: "theme", area: bs, data: r });
  }
  n(), e.onDispose(t.state.listen((r, i) => {
    (r.decor !== i.decor || r["layout.width"] !== i["layout.width"] || r.motion !== i.motion) && n();
  })), e.i18n.onLocaleChange(n);
}

// src/index.ts
import { atom as qp } from "@hermes/plugin-sdk";

// src/features/companion/index.tsx
import {
  COMPOSER_AREAS as jl,
  PANES_AREA as Zl,
  atom as Jl,
  host as No,
  useComposerSession as ec,
  useValue as Mt
} from "@hermes/plugin-sdk";
import { useLayoutEffect as tc, useRef as On, useState as nc } from "react";

// src/features/companion/label.ts
function Rr(e) {
  return ':root { --bl-companion-label: "' + Array.from(e).filter((n) => n >= " " && n !== "\x7F").join("").replace(/["\\]/g, "\\$&") + '"; }';
}

// src/features/companion/phase.ts
var Rn = (e) => 'url("data:image/svg+xml,' + encodeURIComponent(e) + '")', Cr = Rn(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 20" fill="none"><path d="M4.6 15.8 9.9 5.6 14.8 2.6 17.3 5.1 14.3 10 4.6 15.8Z" stroke="#000" stroke-width="1.55" stroke-linejoin="round"/><path d="M4.8 15.6 10.1 10.3" stroke="#000" stroke-width="1.25" stroke-linecap="round"/><circle cx="11" cy="9.4" r="1.4" fill="#000"/></svg>'
), Er = Rn(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 20" fill="none"><path d="M3.8 16.7 Q8.5 14.2 12.8 16.3 T22 15.4" stroke="#000" stroke-width="1.7" stroke-linecap="round"/></svg>'
), Lr = Rn(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 20" fill="none"><path d="M10.2 1.8 12 7.7 17.9 9.5 12 11.3 10.2 17.2 8.4 11.3 2.5 9.5 8.4 7.7Z" fill="#000"/></svg>'
), Fr = Rn(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 20" fill="none"><path d="M19.3 1.8 20.1 4.3 22.6 5.1 20.1 5.9 19.3 8.4 18.5 5.9 16 5.1 18.5 4.3Z" fill="#000"/><circle cx="19.1" cy="14.6" r="1.45" fill="#000"/></svg>'
), Le = "div:has(> .composer-human-ai-pair-container):not(:has(~ div > .composer-human-ai-pair-container)) .composer-human-ai-pair-container > .group:has(.aui-md):not(:has(~ .group .aui-md)) .group:has(> .wrap-anywhere > .aui-md):not(:has(~ .group > .wrap-anywhere > .aui-md)) > .wrap-anywhere > .aui-md:not(:has(~ .aui-md))", $r = `
  ${Le} {
    position: relative;
    padding-bottom: 24px;
  }
  ${Le}::before,
  ${Le}::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: 2px;
    pointer-events: none;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center;
    mask-position: center;
    -webkit-mask-size: contain;
    mask-size: contain;
  }
`, ys = $r + `
  ${Le}::before,
  ${Le}::after {
    width: 26px;
    height: 20px;
  }
  ${Le}::after {
    background: var(--theme-primary);
    -webkit-mask-image: ${Er};
    mask-image: ${Er};
  }
  ${Le}::before {
    background: var(--bl-balloon-ink);
    -webkit-mask-image: ${Cr};
    mask-image: ${Cr};
    transform-origin: 5px 16px;
  }
`, vs = `
  @media (prefers-reduced-motion: no-preference) {
    ${Le}::before {
      animation: bl-nib-sketch 1.2s ease-in-out infinite;
    }
    ${Le}::after {
      animation: bl-ink-draw 1.2s ease-in-out infinite;
    }
  }
  @keyframes bl-nib-sketch {
    0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
    28% { transform: translate(4.5px, -1.2px) rotate(-7deg); }
    60% { transform: translate(9.5px, -0.3px) rotate(2deg); }
    80% { transform: translate(4.5px, -2.2px) rotate(-8deg); }
  }
  @keyframes bl-ink-draw {
    0% { clip-path: inset(0 86% 0 0); opacity: 0.35; }
    60% { clip-path: inset(0 6% 0 0); opacity: 1; }
    82% { clip-path: inset(0 0 0 0); opacity: 0.85; }
    100% { clip-path: inset(0 0 0 92%); opacity: 0.2; }
  }
`, ks = $r + `
  ${Le}::before,
  ${Le}::after {
    width: 24px;
    height: 20px;
  }
  ${Le}::before {
    background: var(--theme-primary);
    -webkit-mask-image: ${Lr};
    mask-image: ${Lr};
    transform-origin: 10px 10px;
  }
  ${Le}::after {
    background: var(--bl-balloon-ink);
    -webkit-mask-image: ${Fr};
    mask-image: ${Fr};
    transform-origin: 19px 9px;
  }
`, ws = `
  @media (prefers-reduced-motion: no-preference) {
    ${Le}::before {
      animation: bl-star-main 1.5s ease-out forwards;
    }
    ${Le}::after {
      animation: bl-star-sub 1.5s ease-out forwards;
    }
  }
  @keyframes bl-star-main {
    0% { transform: scale(0.35) rotate(-18deg); opacity: 0; }
    22% { transform: scale(1.16) rotate(10deg); opacity: 1; }
    48% { transform: scale(0.86) rotate(2deg); opacity: 0.78; }
    72% { transform: scale(1.08) rotate(14deg); opacity: 1; }
    100% { transform: scale(0.55) rotate(24deg); opacity: 0; }
  }
  @keyframes bl-star-sub {
    0% { transform: scale(0.3) rotate(15deg); opacity: 0; }
    32% { transform: scale(0.75) rotate(-6deg); opacity: 0.6; }
    56% { transform: scale(1.15) rotate(-16deg); opacity: 1; }
    80% { transform: scale(0.82) rotate(-4deg); opacity: 0.7; }
    100% { transform: scale(0.4) rotate(8deg); opacity: 0; }
  }
`;
function Mr(e, t) {
  return e === "speaking" ? ys + (t === "full" ? vs : "") : e === "done" ? ks + (t === "full" ? ws : "") : "";
}

// src/features/companion/placement.ts
function Pr(e, t, n, r = 1 / 0, i = 48) {
  return e === "top" ? {
    mode: "top",
    x: t.left + t.width / 2 - n.left,
    y: i - n.top
  } : e === "figure" && r - t.right >= 150 ? {
    mode: "figure",
    x: t.right - 58 - n.left,
    y: t.top + 17 - 84 - n.top
  } : {
    mode: "composer",
    x: t.right + 1 - 24 - n.left,
    y: t.top - 1 + 6 - 40 - n.top
  };
}

// src/features/companion/runtime.ts
import { atom as Fn, computed as mo, host as xe } from "@hermes/plugin-sdk";

// src/assets/hero/hero.webp
var jt = "data:image/webp;base64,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";

// src/assets/hero/hero-sketch.webp
var co = "data:image/webp;base64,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";

// src/assets/live2d/body.webp
var Ar = "data:image/webp;base64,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";

// src/assets/live2d/back_core.webp
var _r = "data:image/webp;base64,UklGRtICAABXRUJQVlA4WAoAAAAQAAAAJgEAxQAAQUxQSHgBAAABcOS2jST5/5/WrWeJnUpX1SEiJkATTq8IwufN+qIN/rB7n/8NFTtFyZOIgcAHfeJmxHqxNpQ9vXiV2JYYCozwInHwsVQsDbWPL14iBo7BYODY6diXqL807AXsbGwFrAwWNyb2ODYmTK4MpwUvDrsAA8Lq8OpwCcALI4IXrgC8PtyT6Ay3JHrDHYnusC4aER0S9If7ER3iCkcDuEARj7sB4dj2iMbGRzC2PmKx+RGK94pIWNOA6BUgEEcAcTgECMMxQBQOAoJwFBCD/UreCIF3TYuGQ0+tEQHrmhgNhj51RgCca2rkDHs41zdHQpMjY5jDuL49Dpoe+cIavvXLUdAEyRbGsK1fj4GmSK6whWv94wgol3wHkyU5t6R/NSTvhhRL7nPJjfy70T9bUUYrCqWUqeRDOX3o310oqQtlUtZQsqC0FlTRgPIaUCQlzqRqylxNVWspdS0lUu5IqqPsdVS5itJXUR7lD6QS6mAJmf6FevgLNRF1EQ09VlA4IDQBAAAwGACdASonAcYAPjEYikQiIaEQFLQgAwS0t3C1dwB/APXT8B/APsA0wD7ALP/ygL8A+wC+N0fABQL4fs2rjqAK+MgV8V4hYOSuJp8wkJ2HSTsOkpp8r68XzyhvnTU2rHpgnjIFgXs1V1GNPlQHNvP35CkOkpp4ixTT5XDsOkpp9tfiafK2vY958QnbF7R1ajTq0oINj0wXuHeabrAqRwrh0FgSV/oEkscuNrxT/IT26/EJ3Tp7zuPdnhxPi0ZOgk1UAq+0ONNqUXFwAP69/3o03adfz6WgGEO3WpWnM9GJuiiofOUAlAO4v4fJ68jNY+ACgBcy7RmcKttBLsl0/sNqldCSBSkRVeYUbxzf/i3KHBmS2zs/fQvC3p+3/27+gCXTDoRNt3veieJW6+cwuL0MmuwAAA==";

// src/assets/live2d/hair_l.webp
var Ir = "data:image/webp;base64,UklGRsYYAABXRUJQVlA4WAoAAAAQAAAAlwAA3AAAQUxQSCkCAAABX6GgbRs5uFN9/5G5iIj6a1qTCVlc4gWymIglGiA5kqRIimVmZkb//w+7Byozo2v3FNH/CdCEZdwK5jeBxRrA4itiFpZbDcMDLLsUGq+D9msgZgGEzY7IqRE8L+JProt4ZKUJw9TaTYCk1F+UAFNL/WUlHlnJF/nyZot8kS/rtujKFr3Yop6m/y5KfsWWbVvO4yj7D1sIq96i3iJXVOBKDFV4HEIlElGuyBW5oio3W1Odr22pUlpWrQ2p2nZU7Y0tdCtV+24L9qnaJ1uwT9XSW/ZsoV11gjNbaLkPMAmo5NUWWq/jwBYmA1XQWwg56T5tIWgBz7YQNr0nW3DlJRDJ4cprKFIjel5v4UiLBJO6zwBSIsmESNMXsiFVX8iEbH2BLMjYF8iAtH2BYKTuCwQif18gBjVOCar0heZ+6qA1XLmohLao1Rca+rWFcpu5qIdWqNi725JogqJ9YXnrtlC3L/jCctZLg2U8FccSKN8XfMEX8IVFbJjAAk5dYL4XG5gLJ33BF3zBF3wBX/CFgXtbtmxRT6HTrNiivyN1FIYebFF/UX+RLye2yA1mkC+HtsgX+SJfdGeLVm3QAn2RL/Jl3xb5Il9Unxa+Zou2bNGeLTq3RYe2SL6oLi3/zBbJF/3aoqN61G4xavqwErX+XIUiflWgqJfZKfRHYop/MvaYi3JNROnuJaGUt8Ip8f1ASn83hKq8bkvF7ny3obLXjx7n2Z5FZr4PaEICAFZQOCB2FgAAMFQAnQEqmADdAD4xGIlDoiGhEbxGHCADBLSEOVjNeGqvb3/bPyP9E/wn6B+ofjp/Tv/F6pvTBfxf5Yepn6v/Tv7v+wn9x/8//K4Zv1Avw/+Q/3n83P7b72/wnfeav/h/QC9m/rP/C/OLy7P3D8jvd76lf4b8mf6r9gH8X/kP9i/uH7If3L/6fNf9O/vfib/Vf7j/fPyZ+gD+Hfzn+7f3L/B/7f/B///7Tf3//Xf4b94v9T7Tfyr+3/6T/If5T/yf3j////P9Bf5B/Nv8d/bf8v/yf8B///+7933sd/dP2OP1I++MxOF9j+EemSFWbvYe68xuuamGHHwswjTSzM+n3G6gLY7lrnfWhn1cbIIfROAXcBYsQsDvB62hXwFCtcAmsgB5TE4ms4Fm2OoxKcmnleRU6NYXzbODIdW1Xs3PQCOnEcTRxJvkPLbgPFs4/JLvaI4MTJR0AgUCx+6wbzj7bXw5jhMI+5yAg8PvKxQaCfTblTd/Zqwq1+5N1S9BMmxKqQhBgngYC21qVBsyPAN+rUhSwXVoHeIK7/K20t3NIphmC+IMBSyl2aaU+jyvNrTVbkNWKt5qsZhv75o8ZFue9DKYtshyoFksoQ4GZZgDNjHCGqlz9gK0m98Cby8GBse9hpc3+Qta4WBUQvHMJoEpqo3JKq7JDP24/QU0HqBWIhNqztzrb0CtAVtFILCxj5F9OKTP2cZawj93426RXWLPQt+DczCMW9yOJofauelErGNuf06ZmpL9+/+mhOuMDG/KzJEyzLvquI1H0VAyJvzbsCeQo6suXy21QlELh89532bt6a+YC0+XFaJ+w8XFFh6OYqwoEEst8m9ViunPpizvPS/7niy2d7vvH4Um6mYEWliLo5zM32Xsk5HqQeht3U/ZpjODBwCHLeR7AAD+8j1oXxuv1i5XQH/YiK0JbtMrzFMdcCJXa4UG/P/n0p8Q3xU5vz4QBgoeKFwKQU7cVTdqa1QtEbbckg2PfbexyJl1mE/fWxxy7r5B/NLyQY4VY5NpgSRHWX+L216sIaiSpWcU2B1be9NrdCljQ9b7nlfRvsjs80eEYxlx+zfQ9SOgWZmIeeHf98fSlwSyYOHdikzYgP1kPwQo7N4I/erKyHCi4cyQnhPrPnwuwI4GKUpQkCc2gc9t/WPdUbEFfSvcK2dn3FdCxyod4xdXRu39C7eHV16PhI61qSlRr8t3jj8DPpgFjG39tELMTdei73q+LeV1bdbYkAubXjj8/gQegcALR9SAWGi/OP6s3sTHQyWnnZL//R8a+Viht+TET7iDngGPnsneQRs8jWGc4zv6vk2u+DoE8Eo6xAZy3n+7CV+zrBi2YdEWKpjBYyc2tbQ1fp3TMxwkDieiznoCFlHlAIxqwEzFaRY8cVAqejzEYaP75PtOxBusKYF22cJyRcV6KLqgmZz6iNAkDUq8IJ56kKSDRjvO/oy+PfjrcKbguZ3MP5iBKHiNiXb5cCExxUdj5Xk9cFlq4VCzuWfVCC+9sc60O0b9eDrAdjBFF5OuAe47S8/KZwdu2c3WIL/Jl0k4FftD2RGJN7TCNp117/TvENA1I7VwNNx9UrOgLzMA2Gfx3NFLnyRa1QDp9o1y2IhlEcHsioDYhRj5XgkIQwrXr7Lkq8cUdMhhLOrHj99pvjzLUr6K4fDedNEo2LyFqx/jNYShFf2PKUpFNDPACaol+xaR8VrbYfxZzuGCldmTNv5uESboJ2raBfoNPgdBme7Q3m1Y1pYDJ+vdfCeYqvDvYjQyYm0AhJjlqHIDFbq2sYLZO9wpYQsRWcLLszQpCnUZ7Ox3LVpErInBzDaCnBjC5tct8SJ58J/A/VyM9BMDR6XATO4+tJtJ1Rl5IduHwkZFK3nxuNSY2WWmVvE61l7M+0jNy1YMMTUbnG19s/94OMdHTKOGOFQjr770x5CT+u93uWn1DT7bwYsNtKaUH8dIA/evqO9bK+Wo5eQTHF8O+qI1186jP+ZMRsU81U64iGFSrTkziOGvglKgVOVlfLyhXYWPTyx0ItdtA6NUXoDX3dDHNr+xMUVA5l2qP1XzgA8/drjihwx1HPnk6Xht2MXa/PLUCD1hvmdrSO/bsQZWOmWPVXfw+nxdiwS2bW2TFXNk6C+xKs7wghtl26Rokg7CFrxwHwN+fuqjoef1FcAj29/4tcfV3xMof5ONvL2Bpw4a12XDzDqn6rZIouw+/e3JrVNYa0zkxtzQcdKBRClxusYE46p5/qb3a/OcZbP8FN4vhLM9qvRZU0pOVdM+hCvSoWWL6yJ6FfQ0e5H69NDVzU1K/LCERfgCk8jqfqn2zIdzJffM/5yDIhm2XZNUxF327601AQEDA/6cz/kt/m31ifBUIrF62mygC+EPFEinzDhXN4hz0GIg9gUcKhI5Q1M5whWOhw6akCQTBiBiR4U14mU6GXVLalNayrbhBVMRGQA+7ZOn+0bD502Uqxw7SEpmPP1E1m7G1kcx7VAwsCZtCPCpOSXH4FupDeq21sXHjnigpyc+EQZdg/cVSMQLJyjy07+1zZTdCJUVvldLo/PEbzIYGqbOUbzdHV9kaGLcGMbfZv+z+CWYNTad110AS5S1NttbICu/tmH1k7FMjipyci2CkZrWh94BJQv4q7diKF7U3FuHllwIUn9b8whnDaJHrC/F1rsdXBJ005E9NmxVUg5bjpT6raY0wq+AGVmm5fVJ9gKe5hBXfTPSlb/HVq4yIGMWcXdHv/6Kpp9s478Kf7oAlj3MsFEc0w5LUAZvTfYH1fuObtjPFh+BxtF90sURwk5GWm1DY0VSKeX74+usbmgzInMl6dBBq71wh/+MvJAr/yivhTtteaaIr659I/oVZXiuojmcOq1eUEGAYNDSg/hxUdRPlM3AIM6HUQchzN/EIGWkdNTlWKNzUATt1TAU8ec39xtRwtFYzK9+hU4tNPyYXrRpCkPcY/iFFI/GQEq8BS5fZAv/7Txd33/xZqjTrIu9sTyQnSCR9yXL2eobKb4k8LtSRk1+TIEXguQvcLHMcUn58Hw8zhR7taPyFKPY87uXl0mB9JNYFnAV9JhuVgpX8zKzB9RbkPsHPQicz8LZvq+eJbWU5OnPoPypSo07kQ1nPfcMKIpXCqvEZCvnzqa0ry/L7Ji6evfIgE/Z+QnwKEHozMRqBKzpqldqu1cB7MP7sMNEP/MRDi/oiG2IjiytZeF8O+KqOjVxmttdobrqIQwLkDSKK100uY/cSVJNEiSvrp7DijWLv7/ZG0kKyd8/S6rxPt6XrFt4dgEP423Qy0I9LYAWXEzj7zQWFSkwdEy8wcnoxoXTWjwYpuaI4OwKRxCUwbGiwU8lUQjW+7knxvWqgNSZGoPw4cQLa2ycaTGwHiJWOq+91Biu5csaaVawawR2aZjUE3+f4W3e28yNLl8oF5tqy1Syn5SgH9Xa9tpYFOyc1VJOWxma0iUSUNIdGe/SWQU4eMYwNG7L+bTMFC7Gs9fs9YfRIvOE6glqk+A4DY4LJTNci43JtPoPi1T2fvDdLgOclfIMxz4kZO71f/9X8GJttnFzXP3JA354faRP+MrypGe1DoaKe58zoYRkbU6xWM8q3E/ugJCgrHIlzgvQWreASsl0RsSQbz4WSgk8ifpqrg25CJUPGrA/X5UgZKC83tapREmDxCyHyTRj6cgQTGafgjpGPkjwGJH/BB6s2QgJ8MFWm8kXUQNTbxjQFdJocViB1V/fLbqHWPZwsDPmqe9+DWgXtVYqzYfrgx6S1LocDrvALxxVPxiwLNOZd+iKqDkflgYvPRltTz13O5Sra74FziGx8+DmeG1jKs1HunU1iiV3Rxqtr1tp0FUMLFNdA7TfY6t054KBqfQmz6njOvEg2amjirhweWod5QOypR66yEzWizDn317hG3jxol2FjRnIxLCtTw2T5az5m1MLbfHmeLeJ4b4lQnZ/4m4tdLOiB3e+jnxcvqxBFzuy+MFMyOoDnXjy2B4Z8IF6r3TTvLi1t9ST2teLuUMxVzNfZfme3f/FBJvmba8w5EfGsD9LZhvU/pSiUCrcjSvQjnO0u2Ae+qXC2QptmbUQHXPNNZ+rS+DUlV2855q541Ze+LQXjlhyTSXNBuoaaUctcjh/cG4rr35JHICvG9quSUfjxBczvwuHE63CQ2/SSbsncksDPFRpcJv05RGZuFKr9PAeNMt+6TuZU2wXgQzQMxkOeSTZLApsvzUDNcOFbozqbrScAhAGzphtliHusL/mqBfMHnBmXP4tl9m28GgUQoVvtNoUBKkOl9iPKhTyl3S7A4kHakbd/n1JASjEZfpeisglG0Q4f2mWS4764zCu9Dz/CvIkrVww13PkfV5TgsliqLli5eQSYPmLY0MYIOEjQJuuA/y08vnfxM9PTRX0gdoloX+ee+XuR2bwf+x0qeO6pfjSNAIP1nHJlFww7I1BujHkTOmkjNwM1AYstOY25m0zUgKM5S4InkBACl2jZti4K1ltil5oEk5QShL6G47tse64KFZH3P+22x+plwZc9mH9OzCFGRKWygaPzf/noqVm1yGYzBFn5m4baNZVy3fpM+/jNZWSfddgrO0Ann66wqytF3RUD1hXxJZZ7ZvO9PFiNRPGVLk5uvhvi2BjP9VI3PmtTZ/uI4LYz7OKXT11GbaCUaSaCwkwwakgM2xC9Rv4+zKtWLcV8NKARnfo4gactp3KiubvftloPeF8wgaY62GhMnZMwGrUCHHgJ/jqczNp6zJmNBiR0XbebcJI89sXrcte30poGGNNQ+coccnqgyZaBrEPx0OQtquKyuEo2QczBKhUp8FmyrjBul+6Hm4RNl/rmQQ6/JtzhvhB8O++PiqpwtoqIba7vHgUs2EjcmLlkHvN+K3w+fnEGVMeX5Isyh2OIZ6VYZ27wNZTz47jjYbUGYt4hHk6pZQMi4DNK4/7HTxEodMWHBkva82YTxVmnedKCD+FAhJYacKxV1clc58vPqkKLKDjwo0pZp5G0t1fucgKe9GqdUdz1Pn1ZWb6puN8SBNB4unFxKwwBhW+4oGpTvHvbTnAdr2Avd5S8Mrrg483iHA0gKOyV/TE6xBLVy90eND2GSa2Zmue8dNLGvvImQhQMSwRu7wZtXKpBR1jZ/7qTSya+Cnp5AiWSLyCHsIQGVdN6lNMuyVgIaJpL3jj4HNgQ3dwPYBh8Et/PyWgg8h51se7MLFGXCv1yb09NJ9TvCX1scYvxj6jMak80jvu/TmlbGJtr/+6r0X5oC/0gazbYD89Rh+qYiNgSCDNoJJzqy6uvvTZrXo7CDTfOhw4UDJXfXOClm0MQRv53apC9o4v6vRZ/1ZIz3aavu2sLATs7u6Pvk0VSEFTkt+qc2BjROvcZ/pltib0Y2iQ887AytlT36lKjTjsUVxL29k6pUfSGIDfDH2glhjFmPuHNYimvQB26W5yM8YIxDVjmOOyaRKQAG29zwHQcHDrwYXZzDHpAPkyN6N/fLr2Syvq3BBWN5x6Xq1V+cwL5FgWBoa11ENbxLAvAj14w1E9DhFiq8dZs0IxjFCeje/P4lNgCP1eNln342e00BMtB8X8cJ92W5w/DoBcW7xCd6D0JdktSuE25u5hjUJHpP31BxnZLsMAcnJPjHH0JSLViWaJCy3DtTtnr8qtIM5FXHl7u2VlCjJKW9C4ufjgji25bUdu0hmqvuIXOVECcUkMxz0WLdHvLRgi9KsMKTWnPKGuL4lL+nZ95KLwEDDP8aSunSdwA01FrS56NO14b2xRF4S3LScjKqhMBA4HLLsOJDDHPvBkDK38wD7d7oP7d8EoCiKZYU9gnXgSYnpcXUeYxYgCQK4XZgv0IjR5Jq++PdI1H52MVFZ636M1SQg/+fnyCR4nShBgmdIfApepUr86RIGFHpWTKlTyJwuUycUvElSQ1LT26sL9HoalRDXvLk1j6fYeWqDdSTQ5Hxqd8zNFbom1CtKQqY0Al9KI7hn8MDPh53saCeQ8gF06IpdXLBp2ETtEipRx+SNXagi8fYhAOcpkiBTrwrurtfTnsxuAqyROpZmlRfH0bYin/eRqJbx0IY5vSLED99WkyuesZ9lK7s0OXX2OVXojIyz/HO2YnYp6g/NDe2HPj6SjJDBZtJJFltXTDf2m15GJghsW1iLqLsQDDbs3ke/9Bc7zfRs1+VBty+Y61QlLS1wvENJzkUwTupO76quSQG46W+FYkrJfcas37PT+3FBfsxG0ZKybLY7xNxWZIlUllAsGALtXVKdEg0v6Q2seQBo2K0L0mD9qtPxax1bOLOyzzGEvh2qf3qgXM2xXuwcZ25X7e3dmFUoFtoK0vE3Ltq6Or+Tt94bd9znX/fhg/kAw3Cz8lKv0o0XcS6b9C86z/MZsjapd37cHOdWc3Wc9fflMz1FL/fYEUxhyCYQCdqbRAq2ZcHlYVv9nkMAqyNEc4X7iKMPhduzq6JftMvtX/iuOtk+6+Pm1K3kBrE1RtRfBlUArhMQtRNw5g1pxxUmgGsm6JCQazBw1DrnXhZMFBY+SZalr586fj3QwRoZczmmdwmMYZnrgr16vYNUFOZIHlSe6zeixf6uOp2NSaITnW3C6mO3K+QlmqW1GaxY76iZNnB1iPlPqiKcvaFFDXrd/3EKaKq9ZHJEw2y87+opka8IxLnqAFBZQax6Tm/jWoejE/AYz50Gv3Y/TcojiqEzEbsFx/s8jaO2u7hXbopV7jz2a9zkubmB7uKmNddspWsgWlM/7XTVp48cqv9eVV4orjWFCch+XHI3ZmEI0kDcx5QXEElV+E07xv5O39TEkVRtL69HoVJ13Ic4XVQCuWXpCmEXhi764BoCT3KArll0whejcSDIjJqJ8eSysqQHs7RAfa1lTmIEWkSt5qBi/3Rm3hFzNsdU/wPN5nJyb4Hev1b0ZeO0xoavjcpzLBt7IgT4XerfbghoP817TrU3zGfmiWpHpwVACyyXfJgvoMK4O0o55/+EhUv4aUMmRlL/2mx4wl9nLGgWYNjaJYMOa8KY28SMLZpoT41FfFCYmlzbh5a1y8tNcwj79Bvs6v5oZZ6G9QWjjrZutpzOh0lOg+iafDWei9m4rfJ9zFW4dWa+v8URMd7mrD2ktQ7CE9sxFocc9g/THPFaCSl2aBASn1s5ePQREb8Hv/K67kf3LYtuRn2qfelIvQXQkno/Q4Tx7Jrrs0QkAIiJarv+gksVOuVWpQaplPMCUe88H2b9hP9qLAoxzpyuvalNvC5u3CgMSeh7HHjwLcjmJmDkj45ZGS33JFLSHt4+6SuZAs++DXd1JCEfjvyLNCYf+XZWM73lxksdIpepeqdW0GrOpE/0aD7SPRyBtvmEjbEs+CdTyWroWaqvWGPaWr4AYjPQhBhudsw2+AAkxMkto5kL+Us3ystCl6AS8g1SiyUlD0pHOeLpt6YzzDvjGDQGZrshPVYP/fvpuJ3H0uAER6k5ghPaFIYzhS8sVKgneKZ4B+g2c8I1LUDHPqsR+qAgW+BZp/IUGFNheRMFZxA5w2cRym4SfXpNLfOou5pSeIy7/xt/HaZtuejfIaggx03roLoROlpGx9uKbaP1Xr7xpnBQ8+RhySO0ZwmLGWV584VHiR+N05lgTj0Iyf3lIkG+jfymWc0M5wUxmlj5ajX9Wf1zZI/5XIAgQbhGdGvI1v9pKZgA6yh/SK//fsIBAAAA=";

// src/assets/live2d/hair_r.webp
var Nr = "data:image/webp;base64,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";

// src/assets/live2d/ear_l.webp
var Br = "data:image/webp;base64,UklGRnIFAABXRUJQVlA4WAoAAAAQAAAAMQAARQAAQUxQSFQAAAABUNu2kaP9l1b16fypjIgJYJPWU61lu47dNRxf59Q1zp/n0jnWbVnO0gfxp/hu/hSfgTNwK5yBM3ArnIFb4QycgQRIIAESSCABEkhgEqsTSIAEZJdWUDgg+AQAANAaAJ0BKjIARgA+MRaIQyIhIRQLNqggAwS0gArgDtG/mf5Aftv2b/bD1kzhf0++3/kH+ZGsI/xn/Ab1llT/HfmBzAfTv0H/yb+3fmBzA3x7+q/SB9gH8c/qH+M/L3+l/ST+of6f7svZl+Rf17/Zf5D9x/oC/i/83/zH90/dL/Bf///zfdJ7KP2A9j/9Wj98F/K/dW0OYva6WKAtiuAvi4gL8VfezLwhDseP9tzK2o9OqAF9mEYumYRdH1hrg49Ctc+liryTyiyBtpaH9s290jq/Vl9UIBroAUxHd3HGNAAA/v/oOvkH0DFGdc05SIl0ryYf/4McgTJ2Jm5//1mDVbRKt2syvGVBV0/QA00UGKvlu9Yo0/muwAM/RXBOcuVADrk6/VuSvWtlgMb5vvVOnOZBMy4ZSKQHsqkPYTrNgcRo8liqbpZtMy30Y7vpjEprV6zlnhgptz/guq+LtatWVBsO+Fxr0PiyjVccBlZ3+B743pYPo3TxWyPXDn9KXUK1pEuGUlObNwSOlz1/m74d5Pb+wCNG/AIv/SrTad/+1bmfb4OSxpMqc61b4Ccu7UxwUVoHfbr9Kczv0q/GlE59lwsVdeH7f63iC4CEo5Ys3JyHwdg8K4Ydr2nQacaG7///wKgI7yoRLX1MTQBKoH3I+wh1OqLAOmIZOsMdF5CjW4xx3SWt/9HRFEW8oFmOHmEbaysQjYzKJcYOnDmM/rog5leb9H7wzrrSkJa2lyYMQ18k3ovOvvFE1TvyyR4ZUB6aoUQvwplY7xdlu5BRhNuTrskTDDuY/9+x6UupRQGv5znsKothByEdiOr4bYEq9bWiu2qD09QaQyMcLVfb9MJkJw+xiM3ku9fkNPBK9qd7kjyLnYmvD4X5/WG57J9R224zph+K6X9+OxDydYmnClup/6BsnxgHrbExOcnYOmvS8puo229riX/gTpBeVZnrxt7l8sgkKPb1EseUFFt+ZvvVLzfGYf6vXT8y/mNMOLwsdhOYTFi+1nPELNf70wzMOak9/yI6wsbB03yyIvlrjsb3CSuQ40hlMwMQGOoe7btzG1+ak5Mj+GMP5uyHyrk44F8S6BWoTk3L4i6i93jL6GTSRSUNxX/Vt020paN7iMACg+EH/QHnegHFfQe08iWOmJJExTSMtZF2jE82R5sc2h5dXHOWLz1OkU/oooCPA1K4CkiFeuyLl1AJNlAP+rEVwB/piT/6PYWcEDWCnWYEJYxmO3xNSktkA4SuDH6xXfU7KtFC8PaL8FX32uH/BXpIZmFUKkgW+of4EYJu0fTIWbVKfYetFkI13JZG7APJUMrKmZdVVBmKLiMmI1NmWuxi5AqmNfpSQvrONyE1Av6jWcOyw7seBy2RqaFpIEcBUtXUWvN7S4129o0L4N6eJbieaX0Sc3/WiKOMRtqUu2igCpv4AFTnNPKcmJlliBfqplPQtIBke1RbgPZ4xeofNz+cv/khAnB4adKs86tSwSzKoD1zJ2ZZ0DSIztJfU+StH+GbjO4vT3EpvKUJPTGWJvPVhq2v8t91MDwSKjAnJZ8CKSI1AdbH7PoTN1DDR/7o47Y/+/8AUfanhvQom/Nn6OmTmUklDGN/SnoFGepGKZr/0oOmBm+fUF8jIfJ/gF/QJ8WJTThEADGY0y1W/dJL+EOpLcE+KBQ8ReD8Qz9iRZglP2xUD4WPH/7xOAAAAA==";

// src/assets/live2d/ear_r.webp
var Tr = "data:image/webp;base64,UklGRigFAABXRUJQVlA4WAoAAAAQAAAAMQAARQAAQUxQSFcAAAABYNy2kSP137Qv39ib7n4RMQH0VnE6J+k+Rs8T9N6mWoeMVfI+UXALakFaB/0P+rq0cIyAOWEEjIA5YQTMCSNgBMTxMoI43vvII45aD9Yi4nBXEEe86CwAVlA4IKoEAABQGACdASoyAEYAPjEWiEMiIQpuAm4QAYJaQATzR8y/D3qyu2frtnGPrd9P/HL9xdUO/i39Z/Kz8t/Ur2H35j/sfy01ST+1/lB76d4NQA/kH9I/yH2ufSD+1/5n7mfZl+S/2L/b/bl9g38b/nH+I/t/7jf4H/8/+TvbvYs/WlYK/EPwVag7OAnfEFAd4egFytsJVx64XRn5yyhgNEQfQuCOAtvpQ4dM/cClH+giPHjENG23oeHHuy8deXsgdTtb39DFQV/wVnczY0GwAAD+//610P//0XbJ//+bia9vz7CLVU5ZfqWCv9vd//+sEQd2qYlW5do6WvBmSENB0/5m04Z60llPEwqVojWyE+DVWtQ94+KuAkcVTfIqjlqGyZH4P8HR1qD7gCUB55X1c+5U/p1j7mpsUZErEAt47/r/sw4mMa6bvAgQU51CWOcIh+nn57MVp6DkER9825HTBXNj524Mix9/Fq3SItH8szsmuBFd0wtnA+OSdRbkr2YOVBWvZieUfYa6p/qB1NygvxZP/rQs1MQ9MNpgp7yCl4P/GIWPyFjmK2i+/ZgUhv/z1Q7IahDgIifh+OB4hcvZ/hrHP7g8/+S/ZFgGNNxqHD/WKBDbm8FjwXJ6pMlMgAd/Afpd6R8VfjgKP1Eq6okviCMkwjfRGOx5xK4LU7QRCokVIj//3vbz5n97hLU7Ax8fc6M+1mwuP6Uz/+M4uCuj6sQJeElsflCEBQDH8JXtcDY8GANzuG5mihy//gQ5Bm9yVrAO/uY6vnNINMeWuP+p5osh3Fdd6UxbdX9C/meOUPZ89wf1iuS1UmWFxpj9+xoRG+0c52JqT/BUwvyh/G/o3egDjAYABR6mJPnKws3Z/m9Ny4Zeha5f8Ca2S3bDibVr25CZ/+aIbm6+GaHcVsxNJuyB5W6NT2bHsfIy/sBHcFtpNNls50Ql72pr+2iMloT+tfzc5i+9PtLX3/EznxZMzYhcvV9hEnl+DXuqjBcnUk+qrTDRua+eSAD/5cymg+lk07riHs/piqfU1CR8L4+yKq6Q3RtlfA0YLgBf7XQ8z5frfTkjDGQREZZHcmg9jbiNUamgRrnYS5cQt135JoYSWQri4AY/XkCrlbCCNBgU26NsYg3e+zJbOeQ+xZySTfabC8Ob9UupZlyB5R+7klXPnETrfwyfJ8lzyuHzOk0svwa5huIOVcvsiFsZPuQn0QJ2DOYh+0eXIFdlOW5Hz3oINl5edd8o1ve+NfbQZkhepOQNDuwF4hNYQixE2jYinQQNkhDwDJdZ/+7qBh/+26Nip/Hv7rRUNZfCqKvEQtgBR92u1zCjjoIU/yQmwNmK0gRmipFA3eM/7Ieo1yPz+byCj/HRp35T9+UflJ//7q6m/KYxu2Av73Hn3Y2p3fjh9fmJWru71/bus3QFj5ZkYAYCYpLYXj1AE2RLZfRitwu8qNURhILfWcYZYqkOrJslrk6y9z7F1fa3DsHdoDKp6JJh8jc456DiBFbRuRKfG+n4wnchPSZ/OlQKPGy94u2xhoo+Odyuhaq4uUpc30/RDQZfdKgcCqfdA51/MrecZudKd8VidP1QhEbvH8yJ9aAAAAA=";

// src/assets/live2d/face_clean.webp
var Dr = "data:image/webp;base64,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";

// src/assets/live2d/iris_l.webp
var Or = "data:image/webp;base64,UklGRiwEAABXRUJQVlA4WAoAAAAQAAAAMwAAMwAAQUxQSNcAAAABBqjZtq+rcM0kd9iDBM1XYAanMYBHbzAAG3hiBSLZmnPO9/3fo+3/RQQjt5EUeWjx1vAH9Z82fMlCsa4Wkj7lWPO97en6HLLt5a3KSE8v14+GTNMKcDQO18/GoeHgik2ulDGJ8YRmV9qYCYe9f6WOvp2hcqUPoYvvGSRONrxyhlAljizHBFHzyhtC49wx7YQkdeUOIamyVUkGbEIyZxMK/YJN9ASWLZtYMBvkMeY3TFxg4g8T55B8wuQtpD5g6hCk3mHqKqR+Q/oEpB8h+h6kvyL6+J9/qABWUDggLgMAAJATAJ0BKjQANAA+MRaIQyIhCgYDVBABglpABXAH0Ad8b8AP1A9WfE5409csm49I/Gv8udQj/SMcx/dvyq1gH8g/vP5ecwNF1/hPuK+jL90/y35Ser76A/23uB/xr+V/3D+0/ut/iP//4lvQz/aY/m4/OpVH8vFm+VeLIrGF4IGAZnsAaOkpGx/QbDkH4cRnyoJLCyupoLhz3du81l6SyCQzvFijAAD+/oN2WMkY//YQ8ekeOR/w6SuC+xJjqQEixT5g8ELW2BSB/0Di/oFGlycTHMDmfBzHn0fVN+CoEXTv2wwOXYFvXJd2bhExWSTOQ3yvuIsgXWurkOcwHhoFWH/lDUUFNiQ+O39Ac/Sk8IkYKY4aF/3T7e9rIIUts8qrxzVSTyUmbc8T6n/5WFhmONb+GWPXz7JLbOiUG+TBqH2pJIR+vfU2q9g9764wMd/4Lgri4vt9KeNKLwRv1CETIB41qYzJxV3/krf/tNV0ZisZUbMw1e4navNoGk3ihZnQ5/lXoC0v3jhz6SJrOnoiUQuLn6E/+vmECOkIceM/q2BJo5jp38s5t/hhhHxAjQhwfM7Fs7MfHLNVgW5ghVbpsLS34rzqN7GDHK7n9bv3dCvQ9PkPUWfqTWRqpUCvdqrpEjrhgoLjhacc5kmoPvHxTwi73eR6QGYV9r1z2lub54jNt3bx0KoZLB0wmD2dWRk6HP/mL/ZfUEa4p+Db/JPcVh3u3qlrCpsKO0TAeRQRbsiUcN6mAm6zDhR1h1KaIrJXoq9PK+rTb+WMNxL7B8iMJ8+v5nRYpzZpckK1mn3szSs1D1jPwhW30qljlGcNE2xDxHKySuQLZ05Re+hO34dXADY5vZ7ZZv02Zh6yMVFU0HgeXjlkgbD6GNdHtZZMHQVtqyFSumb5Xan//vL3atii1xM8X97r2PaQcC5CK2a6cYlzoqaA44SmAfs5XrhtX1NN1ASEP/+VaL+85ZUnfSDCqSI/XkTFORiTC9MYyrBFtjzq6oUhYZyM53cMh6DB7TBNP90+f41Kz9pRGrjlhO4I9VoUUaTxGADzl62ZNdRUlfpbTVeNyr2QTGV/mhQAAAA=";

// src/assets/live2d/iris_r.webp
var Gr = "data:image/webp;base64,UklGRhwEAABXRUJQVlA4WAoAAAAQAAAAMwAAMwAAQUxQSNcAAAABBqjZtq+rcM0kd9iDBM1XYAanMYBHbzAAG3hiBSLZmnPO9/3fo+3/RQQjt5EUeWjx1vAH9Z82fMlCsa4Wkj7lWPO97en6HLLt5a3KSE8v14+GTNMKcDQO18/GoeHgik2ulDGJ8YRmV9qYCYe9f6WOvp2hcqUPoYvvGSRONrxyhlAljizHBFHzyhtC49wx7YQkdeUOIamyVUkGbEIyZxMK/YJN9ASWLZtYMBvkMeY3TFxg4g8T55B8wuQtpD5g6hCk3mHqKqR+Q/oEpB8h+h6kvyL6+J9/qABWUDggHgMAANASAJ0BKjQANAA+MRiJQ6IhoRIE3CADBLSACcUfhf+qvbAeQPYvJ5fPfx8/JnUM/1r8a8tH+V/0n8wtUf/wesM/yr/S/1r9o/e1/nPKh82f6X3A/4r/Kv79/bv7X/2P7r//+4z9jr9PFxYwSASLae3kES8NoOwMSLlc+ybOswMpNf91YLcp0IZclajutfXW5KXrkotBZe4oUzcnYALwAAD+/1Yf0PuZ//q/I+/48Xwv9cmI2PUh+7ZHtDHsJ8/6N4K+jlTuzoe6vHNJptiko0CnpL42YfO9Ga9xg4DLoyxX2Sezh0YaZ4swZWtKUn493c/LDv8+SSn2fBvzQ1LT+oM9MAFFf7D/7+MBelEplk+vdQ+P+CfAT1AbPqlSqGh+190L/v+XjG+8A66vMGzOvjMuE09CMAPcV9UNvx8/6u45cf/+fj91y5G2ZbAu6oKGRgM3KH4Lc+4B192K5L5GWFsLr/oatErZLSAcUILo9HrmJl7S2vi/8gaLrMxHrfLTjctsRdG9Ua+La0vr3+LUuxl7uT+/kPOcOKOj/MfFdhG6f+tncnZVjlYsVUGobBg6wu1xvcubywGuuOipAuKLg3Pfa2nTBgMdJszg7ji2JMc/256GBP+Y5XFQtAguFZ8HFQVwyC3OT4sEEl0k5EbX/1H2cTqzuGgD4kLxEy0ZYI1aYcy7S8zSSjx633wNKYqX+VWRXct8/yhNRn8lj6GOcoJdsZ0CKSf5CFMs2vDAFlOFUv0eh8vODIPGRCKWfdz7AyYR0TfxsK1Rl/xLH5MEU6Xmqsvx2TOMVRunrCI3JBwk4oVVcdv+kG3rheMlnf/fHnQzV068+BR3iOHvE9FDQAofzMUPvltRwvSIeV0nX3a5U7/d0sNc6WG740lQOLtr/IR18GER3/dfB4I1nBlOGW067cd6cVmPPN7f6uxE1v5vQnRIONsXc84bI2nPkeUJU8oz5b3XtrjMkFY+kf/ElEUThmZUqEtye21g348EOspq1Z8QFCzeIyiH/x/qvtoMSNBuZgsEWygnzpk0SGErTEa89P5U7D3Xs2wQAAAAAA==";

// src/assets/live2d/lash_upper_l.webp
var qr = "data:image/webp;base64,UklGRsQCAABXRUJQVlA4WAoAAAAQAAAAPQAAIwAAQUxQSGsBAAABkCvbtmlb/R+un23btm3btl9k24xsI7LtF9m2R7DW1tr18oiYAP6ju2Q6ciIMoNW6h3Jj6MBwopdkYU+CUbDb4gOX7zy4d37H/J4VHJCkm5Y2GnhdIU6KRtajQFNZZ1RJwTNlgqzLI0hvsW+qQJj1ZYYG1J9m/G2HtWCblfckfT3QKcUCfJUUQRVJwiz5SkFvNjYoKd0J7bu0T9Ke5e8U7inM1VKALB7Sb2ChovwNkCAV9XO1JIzIAVItYIwiPgQg+TFP6bLWAenlIEDfIPvkcl+C7yuXbb47+hssCUhyR/LRzUgB6so34dvkkUs63rxbNXJ8km+iNL7WPZ9kgesKPoJoJelBQjUPyL80AFEbaod/P7uI/qskFfZTQz774uJ8SQdgTs8UoIb8dsPNLhJwR4FX4+p8DQao8SIA7m7uawAVpi7f5JHDId/lnnkQzxey940JYCkanzdGnviApPpx4rvOxwopXnSLmesAVlA4IDIBAAAwCACdASo+ACQAPjEUiEKiISEWqzbYIAMEtIAFgCPHCI6ukbANh7Y/qVdlVyFHDgL35pwl8zHjOIj+Oy7qjdO1O2hsD0+WzhMMAAD+/fE/4n/BP//Lo0DJ+4FwXtpoUrammGjMBFjYwY3bH9w2uLaTfiZWNNai6vNNY050cj1hdhZx7tEsqt4LuCl0lvdGHp1xO3pzu93J/l9VmtHfKX/ZzEmruBAskt/4XoMjzTPa3ll0AoQ+AGgwEQrY8ZjNnMpSwzTolaELsBCHEmyedDSe7PKDhiLXEvnMTCrI4Pn1sMD6ZJGV35EsJMovGOI+hqt/vhDKGeuh4OC/kjFGCHBoULkGRGXu7V7InClBgVZ8NiIWNwfNNdefDjRTM0b3//syOdp1Xy71c//8P75DX+AAAAA=";

// src/assets/live2d/lash_upper_r.webp
var Yr = "data:image/webp;base64,UklGRsoCAABXRUJQVlA4WAoAAAAQAAAAPQAAIwAAQUxQSGABAAABZ8KobSRJK1d17/Va/nCXRETk8fnjz1YooaIYK8WsQUXfda6xWR00WkCMZNu0tZ79vm3btj35J7QP3j3nBxDR/wnQ/05WFzizkXoX2IWUSt2RiamJoZqxIyd8JzL3SvTlmBLtP2L/ThdH27V6Z2Ru9xr3ipmkXMD+C3ZN8d1D7NIEpxp44wNgS4H9mfmZkaaxS/cAcjee40aAaTmHr4g8akqS4c3UOIrqAbeS1HlksB8gTQKnOudWsZMgNaQTipQFWFdsi3tJuqHo1+Mjo+jKlCStkuYVbMY4SfNMEozG9Uj1V9LBs1lm1rdAwsNSh9cXuJT3iBzlX2fWo8FH3c4q8E7bjjEVGfSl2H2sCn4IgNGwPlaFD4Xw1AwBuFOKIcD97vrGO1L7Dk6UZphzWlKZW6Ua9rZTlZ39VLo+ZTrqYTYP+fjNY98cq7E4nkfTKGNgMq8fZTwFyhkaWd3t6V8FVlA4IEQBAAAwCACdASo+ACQAPjEUiEMiISEWqZ7YIAMEtIbekCXA7Z22FfDGFifG/Ze7EO/uMv2tZ7or2ODjYUXJOfN/eASAs5unRCs59vqQAAD+/d1ftrXZWzd5IzCCmMxcv4VEoneDBugCoMTQ7dx5UWom5+zdMEHBg9/tl1/dd0ZQrxb9h0jdgs06WXNFHKHsHsRwEW+BRfERyd8B1ziLpl3vjwNYa6lAMhOZlYbM4Xc+H/cz2AYgFV9EpynYl8nV/95xSPVhfmd30zEQxsK7h2/yKwdz+sodSHHEIu+VVRIZyXFF7C+hwgMVjNdGzmdUDrOX6aR6/Y1LOPCBNF6gx/TNOS2sYX0L85dJrUDZAOlP4IoIxnkCWK1ZSw60iP3qdkzntL9Fj+/c+fjSfYI+Ck40QE4pL+vCvEcQF3ZYKER/uv/+9NAAAAA=";

// src/assets/live2d/lash_lower_l.webp
var Vr = "data:image/webp;base64,UklGRv4AAABXRUJQVlA4WAoAAAAQAAAAHgAABwAAQUxQSGsAAAABcFNt27I8HX7F3WFic9koQAPdtYJbBScEh+mPwSEFI+cZfv8TRMQEwKslkm9leMJ60W/5niRpROoQpmGls+SfJF/oTBTgruttk8BYZ7MLRLMAqP98bZxLMNd0Vn/bBqxrQwBKtpxOBgR4GgBWUDggbAAAAHADAJ0BKh8ACAA+MRSIQqIhIRgEACADBLSw8yM0AJ2tLuZRYAD+/dZcTM9hBgVk2tXIhit5Oic3NAc7arnmw5RfnGRnQOLT+XASw2LTiUBoR7/I52pN+OHKXB2N0rzpduMYH4bUFhPrcgAAAA==";

// src/assets/live2d/lash_lower_r.webp
var zr = "data:image/webp;base64,UklGRsgAAABXRUJQVlA4WAoAAAAQAAAAHQAABgAAQUxQSE8AAAABYFJr25O3A3sjl0L9OX7PwVFhWhSHMlTAIslBh3+xE0TEBODrEGDqXk2s2Zh6xpgFsOcUAJ2hMTYCxfrovMRNMizHI3LnMs4Tz8FpjV8CAFZQOCBSAAAA0AMAnQEqHgAHAD4xFIhCoiEhGAQAIAMEtIAALfY7p+9YT6sNKAzgAP7/fhoJm56farZUl7E7jznWP/Ex1HDPQdIGzGtf/E5mFMerULYi449gAA==";

// src/assets/live2d/crown_hair.webp
var Wr = "data:image/webp;base64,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";

// src/assets/live2d/front_bangs.webp
var Hr = "data:image/webp;base64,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";

// src/assets/live2d/index.ts
var K = {
  body: { src: Ar, x: 63, y: 281, w: 440, h: 231 },
  backCore: { src: _r, x: 135, y: 174, w: 295, h: 198 },
  hairL: { src: Ir, x: 99, y: 167, w: 152, h: 221 },
  hairR: { src: Nr, x: 317, y: 167, w: 154, h: 222 },
  earL: { src: Br, x: 166, y: 213, w: 50, h: 70 },
  earR: { src: Tr, x: 351, y: 213, w: 50, h: 70 },
  faceClean: { src: Dr, x: 183, y: 124, w: 199, h: 224 },
  irisL: { src: Or, x: 206, y: 198.5, w: 52, h: 52 },
  irisR: { src: Gr, x: 306, y: 198.5, w: 52, h: 52 },
  lashUpperL: { src: qr, x: 193, y: 194, w: 62, h: 36 },
  lashUpperR: { src: Yr, x: 308, y: 193, w: 62, h: 36 },
  lashLowerL: { src: Vr, x: 216, y: 238, w: 31, h: 8 },
  lashLowerR: { src: zr, x: 319, y: 238, w: 30, h: 7 },
  crownHair: { src: Wr, x: 125, y: 12, w: 314, h: 216 },
  frontBangs: { src: Hr, x: 183, y: 95, w: 199, h: 109 }
};

// src/assets/pet/avatar.webp
var po = "data:image/webp;base64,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";

// src/assets/pet/frames.ts
var Qr = {};

// src/assets/pet/manifest.json
var Cn = {
  placeholder: !0,
  panel: {
    width: 640,
    height: 705,
    patches: {}
  },
  avatar: {
    width: 96,
    height: 96,
    crop: {
      left: 9,
      top: 0,
      width: 438,
      height: 438
    },
    patches: {}
  }
};

// src/assets/index.ts
var Ys = { ...Cn.avatar, base: po, images: Qr }, En = {
  placeholder: Cn.placeholder,
  avatar: Ys,
  manifest: Cn
};

// src/shared/rate.ts
function ut(e, t) {
  return e.filter((n) => n.at > t - 1e3);
}
function Ft(e, t) {
  return ut(e, t).reduce((n, r) => n + r.chars, 0) / 4;
}
function Nt(e, t, n) {
  if (typeof t.text != "string" || !t.text.length) return e;
  let r = ut(e, n), i = typeof t.turn_id == "string" && typeof t.offset == "number" ? JSON.stringify([t.turn_id, t.segment, t.offset]) : void 0;
  return i && r.some((s) => s.key === i) ? e : [...r, { at: n, chars: Array.from(t.text).length, key: i }];
}

// src/features/companion/activity.ts
var Ln = {
  phase: "idle",
  busy: !1,
  sealed: !1,
  settledByBusy: !1,
  activity: 0,
  turn: null,
  tools: [],
  completedTools: [],
  attention: null
}, Vs = /* @__PURE__ */ new Set([
  "approval.request",
  "clarify.request",
  "sudo.request",
  "secret.request",
  "connection.request",
  "vault.unlock.request",
  "vault.save_login.request",
  "vault.code.request"
]), zs = /* @__PURE__ */ new Set(["approval.settled", "approval.cancelled", "clarify.settled"]);
function $t(e) {
  return e.phase !== "idle" && e.phase !== "sleeping" ? e : { ...e, phase: "idle", activity: e.activity + 1 };
}
function Xr(e, t) {
  return { ...Ln, phase: "thinking", busy: !0, activity: e.activity, turn: t };
}
function Bt(e, t) {
  if (t.type === "activity") return $t(e);
  if (t.type === "idle-timeout") return e.phase === "idle" ? { ...e, phase: "sleeping" } : e;
  if (t.type === "done-timeout")
    return e.phase === "done" ? { ...e, phase: "idle", activity: e.activity + 1 } : e;
  if (t.type === "busy")
    return t.busy === e.busy ? e : t.busy ? e.phase === "thinking" || e.phase === "speaking" ? { ...e, busy: !0 } : Xr(e, null) : e.phase === "thinking" || e.phase === "speaking" ? { ...e, busy: !1, phase: "idle", sealed: !0, settledByBusy: !0, activity: e.activity + 1, tools: [] } : { ...e, busy: !1 };
  if (t.type !== "event" || t.event.replayed) return e;
  let { type: n, payload: r } = t.event, i = r && typeof r == "object" ? r : {}, s = typeof i.turn_id == "string" ? i.turn_id : null, l = s !== null && e.turn !== null && s !== e.turn;
  if (n === "message.start")
    return e.turn !== null && e.turn === s ? e : !l && (e.phase === "thinking" || e.phase === "speaking") ? s !== null && e.turn === null ? { ...e, turn: s } : e : Xr(e, s);
  if (l) return e;
  if (n === "message.complete" && e.attention !== "error")
    return e.sealed && !e.settledByBusy ? $t(e) : {
      ...e,
      phase: i.status === "error" ? "attention" : "done",
      sealed: !0,
      busy: !1,
      settledByBusy: !1,
      tools: [],
      attention: i.status === "error" ? "error" : null
    };
  if (n === "error")
    return { ...e, phase: "attention", sealed: !0, busy: !1, settledByBusy: !1, tools: [], attention: "error" };
  if (e.sealed) return $t(e);
  if (Vs.has(n)) return { ...e, phase: "attention", attention: "prompt" };
  if ((zs.has(n) || n === "connection.update" && i.settled === !0) && e.attention === "prompt")
    return { ...e, phase: "thinking", attention: null };
  if (e.phase === "attention") return e;
  let p = typeof i.tool_id == "string" ? i.tool_id : i.tool_call_id;
  return n === "tool.start" && typeof p == "string" ? e.tools.includes(p) || e.completedTools.includes(p) ? e : { ...e, phase: "thinking", tools: [...e.tools, p] } : n === "tool.complete" && typeof p == "string" ? e.completedTools.includes(p) ? $t(e) : $t({ ...e, tools: e.tools.filter((a) => a !== p), completedTools: [...e.completedTools, p].slice(-64) }) : n === "reasoning.delta" || n === "thinking.delta" ? typeof i.text == "string" && i.text === "" ? $t(e) : { ...e, phase: "thinking", turn: e.turn ?? s } : n === "message.delta" && typeof i.text == "string" && i.text.length ? { ...e, phase: "speaking", tools: [], turn: e.turn ?? s } : $t(e);
}

// src/features/companion/engine.ts
var Ws = {
  idle: 4e3,
  thinking: 5e3,
  speaking: 3200,
  done: 4e3,
  attention: 4e3,
  sleeping: 6e3
};
function Kr(e) {
  return 1e3 / (6 + Math.min(6, Math.max(0, e) / 10));
}
var Ur = ["eyes-half", "eyes-closed", "eyes-half"], Hs = [50, 80, 50], uo = ["mouth-small", "mouth-open", "mouth-small", null];
function jr(e, t) {
  let n = (E, A) => E + (A - E) * t(), r = e("eyes-half") || e("eyes-closed"), i = e("mouth-small") || e("mouth-open"), s = ["look-left", "look-right"].filter(e), l = 1 / 0, p = "idle", a = "off", c = !1, o = -1, u = !1, d = l, m, h = l, v = -1, f = l, b, y = l, w = !1, g = l, S = () => p === "speaking" ? n(2e3, 4e3) : n(2500, 6e3);
  function x(E, A, I, P, N, B = !1) {
    c = P && A === "full" && (E === "idle" || E === "speaking" || E === "done"), p = E, a = A, o = v = -1, u = !1, m = b = void 0, w = !1, d = A !== "off" && (c || r) && E !== "sleeping" ? I + S() : l, h = A !== "off" && E === "idle" && s.length ? I + n(8e3, 2e4) : l, f = A !== "off" && E === "speaking" && (c || i) ? I + Kr(N) : l, y = A === "full" && E === "idle" && P ? I + n(15e3, 3e4) : l, g = A === "full" && E === "idle" && B ? I + n(6e3, 12e3) : l;
  }
  function $(E, A) {
    if (E >= d && (o < 0 ? (u = o === -1 && t() < 0.1, o = 0) : o++, o === Ur.length ? (o = u ? -2 : -1, d = E + (u ? 110 : S())) : d = E + Hs[o]), E >= h && (m = m ? void 0 : s[Math.floor(t() * s.length)], h = E + (m ? n(800, 1500) : n(8e3, 2e4))), E >= f && (t() >= 0.2 && (v = (v + 1) % uo.length), f = E + Kr(A)), E >= y)
      if (b)
        b = void 0, y = E + n(15e3, 3e4);
      else {
        let I = t();
        b = I < 0.5 ? "stretch" : I < 0.75 ? "tilt-left" : "tilt-right", y = E + (b === "stretch" ? 900 : 1700);
      }
    E >= g && (w = !w, g = E + (w ? 600 : n(5400, 11400)));
  }
  function L(E) {
    let A = a === "full", I = [];
    if (a !== "off") {
      let P = p === "thinking" ? "look-up" : p === "idle" ? m : void 0, N = p === "sleeping" ? "eyes-closed" : o >= 0 ? Ur[o] : void 0, B = [
        p !== "sleeping" && E && e(E) ? E : P,
        N,
        uo[v],
        p === "done" ? "smile" : void 0
      ];
      for (let R of B)
        R && (e(R) || c && (R === N || R === uo[v])) && I.push(R);
    }
    return {
      patches: I,
      breath: A ? Ws[p] : 0,
      sway: A ? p === "sleeping" ? 0.3 : 0.6 : 0,
      ornament: A && (p === "thinking" || p === "speaking" || p === "attention" || p === "sleeping" || p === "done") ? p : null,
      cheek: A ? b : void 0,
      ...w ? { swing: w } : {},
      next: Math.min(d, h, f, y, g)
    };
  }
  return { reset: x, advance: $, frame: L };
}

// src/features/companion/controller.ts
function Zr({ hasPatch: e, now: t, random: n, timeout: r, publish: i }) {
  let s = jr(e, n), l, p, a = Ln, c = !1, o = "off", u = !1, d = !1, m, h = [], v = 1 / 0, f, b = 1 / 0, y = 0, w = 0, g = "";
  function S() {
    f?.(), f = void 0, b = 1 / 0;
  }
  function x(R) {
    return Ft(h, R);
  }
  function $(R) {
    let O = s.frame(c ? m : void 0), { next: z, ...V } = O, H = Math.round(x(R)), ce = { ...V, activity: a.phase, running: c, motion: o, reaction: y, click: w, rate: H }, ge = JSON.stringify(ce);
    ge !== g && (g = ge, i(ce));
    let ne = h[0] ? h[0].at + 1e3 : 1 / 0, be = c ? Math.min(v, z, ne) : 1 / 0;
    be !== b && (S(), be !== 1 / 0 && (b = be, f = r(() => {
      if (f = void 0, b = 1 / 0, !c) return;
      let de = t();
      h = ut(h, de), de >= v ? E(Bt(a, { type: a.phase === "done" ? "done-timeout" : "idle-timeout" }), de) : (s.advance(de, x(de)), $(de));
    }, Math.max(1, be - R))));
  }
  function L(R) {
    v = a.phase === "idle" ? R + 6e5 : a.phase === "done" ? R + 1500 : 1 / 0;
  }
  function E(R, O) {
    R.phase !== a.phase && (y = c && o === "full" && (R.phase === "done" || R.phase === "attention") ? y + 1 : 0, s.reset(R.phase, o, c ? O : 1 / 0, u, x(O), d)), R.phase !== a.phase || R.activity !== a.activity ? (a = R, L(O)) : a = R, $(O);
  }
  function A(R, O, z, V = !1) {
    if (c === R && o === O && u === z && d === V) return;
    let H = t();
    c !== R && (m = void 0, h = []);
    let ce = c !== R || o !== O;
    c = R, o = O, u = z, d = V, ce && (y = w = 0, L(H)), (R || o === "off") && s.reset(a.phase, o, R ? H : 1 / 0, u, x(H), d), $(H);
  }
  function I(R, O) {
    let z = t();
    (l?.sessionId !== R.sessionId || l?.connectionId !== R.connectionId || l?.profile !== R.profile) && (l = R, a = Ln, p = void 0, h = [], y = w = 0, L(z), s.reset(a.phase, o, c ? z : 1 / 0, u, 0, d)), p !== O && (p = O, E(Bt(a, { type: "busy", busy: O }), z));
  }
  function P(R) {
    if (!l?.sessionId || R.session_id !== l.sessionId || R.replayed || R.connectionId && R.connectionId !== l.connectionId || R.profile && R.profile !== l.profile) return;
    let O = t(), z = Bt(a, { type: "event", event: R }), V = R.payload && typeof R.payload == "object" ? R.payload : {};
    z.phase !== "speaking" && (h = []), c && z.phase === "speaking" && R.type === "message.delta" && (!z.turn || typeof V.turn_id != "string" || V.turn_id === z.turn) && (h = Nt(h, V, O)), E(z, O);
  }
  function N(R) {
    !c || R === m || (m = R, E(R ? Bt(a, { type: "activity" }) : a, t()));
  }
  function B() {
    c && (o === "full" && w++, E(Bt(a, { type: "activity" }), t()));
  }
  return { setEnvironment: A, updateFocus: I, event: P, point: N, press: B };
}

// src/features/companion/runtime.ts
var $n = "blueline:companion", Jr = "blueline.companion.expanded";
function ei(e, t, n, r) {
  let i = Fn({
    activity: "idle",
    running: !1,
    motion: "off",
    patches: [],
    breath: 0,
    sway: 0,
    ornament: null,
    cheek: void 0,
    reaction: 0,
    click: 0,
    rate: 0
  }), s = typeof xe.paneVisibility == "function" ? xe.paneVisibility($n) : Fn(!1), l = Fn(e.storage.get(Jr, !1) === !0), p = mo([t.state, l], (I, P) => !I["companion.avatar"] || P), a = mo([n, s], (I, P) => I && P), c = mo([a, p], (I, P) => I && P), o = Fn(t.state.get()["companion.pane"]), u = Zr({
    hasPatch: (I) => !!En.avatar.images[I],
    now: () => performance.now(),
    random: Math.random,
    timeout: e.setTimeout,
    publish: i.set
  }), d = 0, m;
  function h() {
    let I = window.matchMedia("(prefers-reduced-motion: reduce)");
    function P() {
      let R = t.state.get(), { motion: O } = R;
      u.setEnvironment(
        !document.hidden && document.hasFocus(),
        I.matches && O === "full" ? "reduced" : O,
        c.get(),
        R["companion.avatar"] && R["companion.placement"] === "composer"
      );
    }
    function N() {
      let R = xe.state.focusedSessionId.get(), O = xe.state.focusedSessionOwner.get();
      u.updateFocus({
        sessionId: R,
        connectionId: O?.connectionId ?? xe.state.connectionId.get(),
        profile: O?.profile ?? xe.state.profile.get()
      }, xe.state.awaitingResponse.get() || R !== null && !!xe.state.busyBySession.get()[R]);
    }
    document.addEventListener("visibilitychange", P), window.addEventListener("blur", P), window.addEventListener("focus", P), I.addEventListener("change", P);
    let B = [
      t.state.listen(P),
      c.listen(P),
      xe.state.focusedSessionId.listen(N),
      xe.state.focusedSessionOwner.listen(N),
      xe.state.awaitingResponse.listen(N),
      xe.state.busyBySession.listen(N),
      e.onEvent("*", u.event)
    ];
    return N(), P(), () => {
      u.setEnvironment(!1, "off", !1);
      for (let R of B) R();
      document.removeEventListener("visibilitychange", P), window.removeEventListener("blur", P), window.removeEventListener("focus", P), I.removeEventListener("change", P);
    };
  }
  let v = !1;
  e.onDispose(() => {
    v = !0, m?.(), m = void 0;
  });
  function f() {
    return v ? () => {
    } : (d++ === 0 && (m = h()), () => {
      --d === 0 && (m?.(), m = void 0);
    });
  }
  function b(I) {
    l.get() !== I && (e.storage.set(Jr, I), l.set(I));
  }
  function y(I) {
    !o.get() || typeof xe.paneVisibility != "function" || typeof xe.revealPane != "function" || (I && b(!0), r(), xe.revealPane($n));
  }
  function w() {
    u.press(), c.get() || y(!0);
  }
  let g;
  function S() {
    !l.get() || !o.get() || typeof xe.revealPane != "function" || (g?.(), g = e.setTimeout(() => {
      g = void 0, l.get() && !a.get() && y(!1);
    }, 0));
  }
  let x;
  function $() {
    x?.(), x = void 0, g?.(), g = void 0;
  }
  function L() {
    if (!l.get() || !o.get())
      $();
    else if (!x) {
      let I = xe.state.focusedSessionId.listen(S), P = xe.state.focusedStoredSessionId.listen(S);
      x = () => {
        I(), P();
      };
    }
  }
  let E = l.listen(L), A = o.listen(L);
  return L(), e.onDispose(() => {
    E(), A(), $();
  }), { clock: u, frame: i, visible: c, setExpanded: b, scheduleRestore: S, paneVisible: a, paneEnabled: o, retain: f, toggle: w };
}

// src/features/companion/view.tsx
import { Tip as Di, compactNumber as tn, host as nt, usePluginI18n as Dn, useValue as ke } from "@hermes/plugin-sdk";
import { useEffect as Wt, useLayoutEffect as Ql, useRef as nn, useState as bt } from "react";

// src/shared/i18n.ts
var U = "blueline", Mn = {
  en: { name: "Blueline" },
  zh: { name: "\u84DD\u7EBF" },
  ja: { name: "\u30D6\u30EB\u30FC\u30E9\u30A4\u30F3" }
}, Pn = Mn.en.name;
function ti(e, ...t) {
  e.i18n.register({
    en: Object.assign({}, Mn.en, ...t.map((n) => n.en)),
    zh: Object.assign({}, Mn.zh, ...t.map((n) => n.zh)),
    ja: Object.assign({}, Mn.ja, ...t.map((n) => n.ja))
  });
}

// src/features/vial/tube.tsx
import { useTheme as Zs } from "@hermes/plugin-sdk";
import { useEffect as Js, useId as li, useRef as ci, useState as el } from "react";

// src/shared/motion.ts
var Ie = /* @__PURE__ */ new Set(), Jt, mt, ni = "(prefers-reduced-motion: reduce)", Tt = "full";
function oi(e) {
  function t(r) {
    Tt = r.motion, Pe();
  }
  t(e.state.get());
  let n = e.state.listen(t);
  return () => {
    n(), Ie.clear(), Pe(), Tt = "full";
  };
}
function Ge() {
  return Tt === "off" || (mt ?? window.matchMedia(ni)).matches;
}
function We(e, { loop: t = !1 } = {}) {
  if (Ge() || t && Tt === "reduced") return () => {
  };
  mt || (mt = window.matchMedia(ni), mt.addEventListener("change", Pe), document.addEventListener("visibilitychange", Pe), window.addEventListener("blur", Pe), window.addEventListener("focus", Pe));
  let n = { frame: e, elapsed: 0, loop: t };
  return Ie.add(n), Pe(), () => {
    Ie.delete(n), Pe();
  };
}
function Pe() {
  if (mt) {
    if (Ge() && Ie.clear(), Tt === "reduced")
      for (let e of Ie) e.loop && Ie.delete(e);
    if (Ie.size && !document.hidden && document.hasFocus()) {
      Jt ??= window.requestAnimationFrame(Ks);
      return;
    }
    Jt !== void 0 && window.cancelAnimationFrame(Jt), Jt = void 0;
    for (let e of Ie) e.lastTime = void 0;
    Ie.size || (mt.removeEventListener("change", Pe), document.removeEventListener("visibilitychange", Pe), window.removeEventListener("blur", Pe), window.removeEventListener("focus", Pe), mt = void 0);
  }
}
function Ks(e) {
  if (Jt = void 0, !mt || Ge() || document.hidden || !document.hasFocus()) {
    Pe();
    return;
  }
  for (let t of [...Ie])
    if (Ie.has(t)) {
      t.lastTime !== void 0 && (t.elapsed += (e - t.lastTime) * (Tt === "reduced" ? 2 : 1)), t.lastTime = e;
      try {
        t.frame(t.elapsed) || Ie.delete(t);
      } catch (n) {
        Ie.delete(t), console.error("[Blueline] Motion callback failed", n);
      }
    }
  Pe();
}

// src/features/vial/metrics.ts
function ii(e) {
  return typeof e == "number" && Number.isFinite(e) && e >= 0;
}
function ai(e, t) {
  let n = e?.context_percent, r = ii(n) ? Math.min(100, n) : null;
  return {
    percent: r,
    height: (r ?? 0) / 100 * 24,
    warning: r !== null && r > t,
    critical: r !== null && r > 95
  };
}
function bo(e) {
  return typeof e == "number" && ii(e) ? Math.round(e) + "%" : "\u2014";
}
var Us = [
  [0, [43, 84, 214], [27, 63, 181]],
  [54, [36, 82, 214], [24, 60, 176]],
  [66, [29, 150, 137], [19, 110, 100]],
  [79, [223, 131, 34], [181, 92, 14]],
  [85, [219, 59, 88], [168, 29, 61]],
  [100, [224, 45, 72], [143, 19, 54]]
], js = [
  [0, [94, 136, 255], [58, 99, 224]],
  [54, [79, 139, 255], [47, 95, 224]],
  [66, [43, 181, 164], [26, 133, 120]],
  [79, [240, 157, 66], [201, 109, 24]],
  [85, [240, 78, 106], [185, 36, 69]],
  [100, [255, 71, 94], [168, 23, 63]]
];
function ri(e, t, n) {
  let r = (i) => Math.round(e[i] + (t[i] - e[i]) * n);
  return `rgb(${r(0)},${r(1)},${r(2)})`;
}
function si(e, t) {
  let n = e === null ? 0 : Math.max(0, Math.min(100, e)), r = t ? js : Us, i = 0;
  for (; i < r.length - 2 && n > r[i + 1][0]; ) i++;
  let [s, l, p] = r[i], [a, c, o] = r[i + 1], u = a === s ? 0 : Math.max(0, Math.min(1, (n - s) / (a - s))), d = n >= 85 ? "react" : n >= 75 ? "warn" : n >= 55 ? "warm" : "calm";
  return { top: ri(l, c, u), bot: ri(p, o, u), stage: d };
}

// src/features/vial/tube.tsx
import { Fragment as fo, jsx as ie, jsxs as He } from "react/jsx-runtime";
var tl = [0.75, 0.5, 0.25], nl = [0.875, 0.625, 0.375, 0.125], pi = [
  ".bl-tb-svg{overflow:visible;display:block}",
  ".bl-tb-anim .bl-tb-b{transform-box:fill-box;transform-origin:center}",
  ".bl-tb-anim .bl-tb-s1{animation:bl-tb-up 2.6s ease-in infinite}",
  ".bl-tb-anim .bl-tb-s2{animation:bl-tb-up 3.1s ease-in 1.1s infinite}",
  ".bl-tb-anim .bl-tb-f1{animation:bl-tb-rise 1.15s ease-in infinite}",
  ".bl-tb-anim .bl-tb-f2{animation:bl-tb-rise 1.45s ease-in .32s infinite}",
  ".bl-tb-anim .bl-tb-f3{animation:bl-tb-rise 1.05s ease-in .68s infinite}",
  ".bl-tb-anim .bl-tb-f4{animation:bl-tb-rise 1.35s ease-in .95s infinite}",
  ".bl-tb-anim .bl-tb-f5{animation:bl-tb-rise .95s ease-in .18s infinite}",
  ".bl-tb-anim .bl-tb-sway{animation:bl-tb-sway 2.4s ease-in-out infinite}",
  ".bl-tb-anim .bl-tb-boil{animation:bl-tb-boil .72s ease-in-out infinite}",
  ".bl-tb-anim .bl-tb-foam{animation:bl-tb-foam .65s ease-in-out infinite}",
  ".bl-tb-anim .bl-tb-pop1{animation:bl-tb-pop 1.1s ease-out infinite}",
  ".bl-tb-anim .bl-tb-pop2{animation:bl-tb-pop 1.1s ease-out .42s infinite}",
  ".bl-tb-anim .bl-tb-pop3{animation:bl-tb-pop 1.1s ease-out .78s infinite}",
  "@keyframes bl-tb-up{0%{transform:translate(0,0) scale(.6);opacity:0}18%{opacity:.75}85%{opacity:.65}100%{transform:translate(1.2px,-32px) scale(1.05);opacity:0}}",
  "@keyframes bl-tb-rise{0%{transform:translate(0,0) scale(.55);opacity:0}14%{opacity:.9}50%{transform:translate(-1.6px,-40px) scale(.95);opacity:.85}88%{opacity:.75}100%{transform:translate(1.4px,-92px) scale(1.18);opacity:0}}",
  "@keyframes bl-tb-sway{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.2px)}}",
  "@keyframes bl-tb-boil{0%,100%{transform:translateY(0) scaleX(1)}33%{transform:translateY(-1.7px) scaleX(1.03)}66%{transform:translateY(.8px) scaleX(.98)}}",
  "@keyframes bl-tb-foam{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}",
  "@keyframes bl-tb-pop{0%{transform:translate(0,2px) scale(.4);opacity:0}25%{opacity:1}100%{transform:translate(var(--bl-dx,3px),-14px) scale(1.05);opacity:0}}",
  "@media (prefers-reduced-motion:reduce){.bl-tb-anim *{animation:none!important}}"
].join("");
function ol(e, t, n, r) {
  let [i, s] = el({ height: e, flash: !1 }), l = ci(e), p = ci(t);
  return Js(() => {
    let a = l.current, c = t && !p.current;
    p.current = t;
    let o = (h, v = !1) => {
      l.current = h, s((f) => f.height === h && f.flash === v ? f : { height: h, flash: v });
    };
    if (n || r === "off" || Ge() || a === e && !c) {
      o(e);
      return;
    }
    let u = window.matchMedia("(prefers-reduced-motion: reduce)"), d = We((h) => {
      let v = Math.min(1, h / 280), f = 1 - (1 - v) ** 3, b = Math.sin(Math.PI * v * 2) * (1 - v) * 1.4, y = Math.min(24, Math.max(0, a + (e - a) * f + b));
      return o(v === 1 ? e : y, c && v <= 0.5), v < 1;
    }), m = () => {
      u.matches && (d(), o(e));
    };
    return u.addEventListener("change", m), () => {
      d(), u.removeEventListener("change", m);
    };
  }, [e, t, n, r]), i;
}
function go({ percent: e, warnAt: t, height: n, motion: r, width: i }) {
  let s = li(), l = li(), { renderedMode: p } = Zs(), a = ai(e === null ? null : { context_percent: e }, t), c = ol(a.height, a.critical, a.percent === null, r), o = si(a.percent, p === "dark"), u = a.percent ?? 0, d = u >= 85, m = u >= 60 && u < 85, h = r === "full", v = i ?? Math.min(28, Math.max(20, Math.round(n / 7))), f = 2.5, b = v - 2.5, y = (b - f) / 2, w = d ? 10 : 2, g = n - 2, S = Math.min(3.5, Math.max(2.5, C.tubeMouth * 2)), x = g - y, $ = g - (w + S), L = c.height / 24 * $, E = Math.min($ * 0.22, Math.max(7.5, y * 0.9)), A = L > 0 ? Math.max(L, E) : 0, I = g - A, P = Math.min(4.2, Math.max(1.4, A * 0.35)), N = `M${f + S} ${w}H${b - S}Q${b} ${w} ${b} ${w + S}V${x}A${y} ${y} 0 0 1 ${f} ${x}V${w + S}Q${f} ${w} ${f + S} ${w}Z`;
  return /* @__PURE__ */ He(
    "svg",
    {
      "aria-hidden": "true",
      className: "bl-tb-svg" + (h ? " bl-tb-anim" : ""),
      width: v,
      height: n,
      viewBox: `0 0 ${v} ${n}`,
      fill: "none",
      children: [
        /* @__PURE__ */ He("defs", { children: [
          /* @__PURE__ */ ie("clipPath", { id: s, children: /* @__PURE__ */ ie("path", { d: N }) }),
          /* @__PURE__ */ He("linearGradient", { id: l, x1: "0", y1: "0", x2: "0", y2: "1", children: [
            /* @__PURE__ */ ie("stop", { offset: "0%", stopColor: o.top }),
            /* @__PURE__ */ ie("stop", { offset: "100%", stopColor: o.bot })
          ] })
        ] }),
        d && h && /* @__PURE__ */ He("g", { children: [
          /* @__PURE__ */ ie("circle", { className: "bl-tb-pop1", style: { "--bl-dx": "-3.8px" }, cx: v * 0.36, cy: w - 1, r: "1.8", fill: o.top }),
          /* @__PURE__ */ ie("circle", { className: "bl-tb-pop2", style: { "--bl-dx": "4.2px" }, cx: v * 0.66, cy: w - 1, r: "1.5", fill: o.top }),
          /* @__PURE__ */ ie(
            "path",
            {
              className: "bl-tb-pop3",
              style: { "--bl-dx": "0.4px" },
              d: `M${v / 2} ${w - 6.5}L${v / 2 + 1} ${w - 4}L${v / 2 + 3.5} ${w - 3}L${v / 2 + 1} ${w - 2}L${v / 2} ${w + 0.5}L${v / 2 - 1} ${w - 2}L${v / 2 - 3.5} ${w - 3}L${v / 2 - 1} ${w - 4}Z`,
              fill: o.top
            }
          )
        ] }),
        A > 0 && /* @__PURE__ */ He("g", { clipPath: "url(#" + s + ")", children: [
          /* @__PURE__ */ ie("g", { className: d ? "bl-tb-boil" : m ? "bl-tb-sway" : void 0, children: /* @__PURE__ */ He("g", { transform: `translate(0 ${I.toFixed(2)})`, children: [
            /* @__PURE__ */ ie("path", { d: `M${f - 1} 0Q${v / 2} ${P.toFixed(2)} ${b + 1} 0V${n}H${f - 1}Z`, fill: `url(#${l})` }),
            /* @__PURE__ */ ie("path", { d: `M${f} 0Q${v / 2} ${P.toFixed(2)} ${b} 0`, stroke: "white", strokeOpacity: ".7", strokeWidth: "1.15" })
          ] }) }),
          m && h && /* @__PURE__ */ He(fo, { children: [
            /* @__PURE__ */ ie("circle", { className: "bl-tb-b bl-tb-s1", cx: f + 4.8, cy: g - 7, r: "1.35", fill: "white", fillOpacity: ".65" }),
            /* @__PURE__ */ ie("circle", { className: "bl-tb-b bl-tb-s2", cx: b - 4.8, cy: g - 10, r: "1.1", fill: "white", fillOpacity: ".55" })
          ] }),
          d && /* @__PURE__ */ He(fo, { children: [
            h && /* @__PURE__ */ He(fo, { children: [
              /* @__PURE__ */ ie("circle", { className: "bl-tb-b bl-tb-f1", cx: f + 4, cy: g - 7, r: "2", fill: "white", fillOpacity: ".88" }),
              /* @__PURE__ */ ie("circle", { className: "bl-tb-b bl-tb-f2", cx: v / 2 + 0.4, cy: g - 12, r: "2.3", fill: "white", fillOpacity: ".82" }),
              /* @__PURE__ */ ie("circle", { className: "bl-tb-b bl-tb-f3", cx: b - 4.2, cy: g - 9, r: "1.7", fill: "white", fillOpacity: ".88" }),
              /* @__PURE__ */ ie("circle", { className: "bl-tb-b bl-tb-f4", cx: f + 6, cy: g - 22, r: "1.5", fill: "white", fillOpacity: ".78" }),
              /* @__PURE__ */ ie("circle", { className: "bl-tb-b bl-tb-f5", cx: b - 5.6, cy: g - 17, r: "1.9", fill: "white", fillOpacity: ".8" })
            ] }),
            /* @__PURE__ */ He("g", { className: "bl-tb-foam", children: [
              /* @__PURE__ */ ie("circle", { cx: f + 3.8, cy: I + 1.5, r: "2.8", fill: "white", fillOpacity: ".88" }),
              /* @__PURE__ */ ie("circle", { cx: v / 2, cy: I + 0.6, r: "3.3", fill: "white", fillOpacity: ".92" }),
              /* @__PURE__ */ ie("circle", { cx: b - 3.8, cy: I + 1.8, r: "2.6", fill: "white", fillOpacity: ".85" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ ie("path", { d: `M${f + 3.6} ${w + S + 5}V${x - 2}`, stroke: "currentColor", strokeOpacity: ".12", strokeWidth: "1.2", strokeLinecap: "round" }),
        /* @__PURE__ */ ie("path", { d: N, stroke: "currentColor", strokeWidth: "1.45" }),
        tl.map((B) => {
          let R = (g - B * $).toFixed(2);
          return /* @__PURE__ */ ie(
            "path",
            {
              d: `M${b - 5.5} ${R}h5`,
              stroke: c.flash || d && B >= 0.75 ? o.top : "currentColor",
              strokeOpacity: ".72",
              strokeWidth: c.flash ? 1.8 : 1.05
            },
            B
          );
        }),
        nl.map((B) => {
          let R = (g - B * $).toFixed(2);
          return /* @__PURE__ */ ie("path", { d: `M${b - 3.2} ${R}h2.8`, stroke: "currentColor", strokeOpacity: ".38", strokeWidth: "0.9" }, B);
        })
      ]
    }
  );
}

// src/features/vial/index.tsx
var di = {
  en: { vial: { title: "Context", metric: "Context usage", used: "Used / limit", unavailable: "Usage unavailable", unknownLimit: "Limit unknown", modelLimit: (e) => "Model reference limit " + e, limit: (e) => "Limit " + e, chatEstimate: "Chat text estimate", waiting: "Waiting for context usage", input: "Input", output: "Output", cache: "Cache hit rate", cost: "Cost" } },
  zh: { vial: { title: "Context \xB7 \u4E0A\u4E0B\u6587", metric: "\u4E0A\u4E0B\u6587\u7528\u91CF", used: "\u5DF2\u7528 / \u4E0A\u9650", unavailable: "\u6682\u65E0\u7528\u91CF\u6570\u636E", unknownLimit: "\u4E0A\u9650\u672A\u77E5", modelLimit: (e) => "\u6A21\u578B\u53C2\u8003\u4E0A\u9650 " + e, limit: (e) => "\u4E0A\u9650 " + e, chatEstimate: "\u804A\u5929\u6587\u5B57\u4F30\u7B97", waiting: "\u7B49\u5F85\u7528\u91CF\u6570\u636E", input: "\u8F93\u5165", output: "\u8F93\u51FA", cache: "\u7F13\u5B58\u547D\u4E2D\u7387", cost: "\u8D39\u7528" } },
  ja: { vial: { title: "Context \xB7 \u30B3\u30F3\u30C6\u30AD\u30B9\u30C8", metric: "\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8\u4F7F\u7528\u91CF", used: "\u4F7F\u7528\u6E08\u307F / \u4E0A\u9650", unavailable: "\u4F7F\u7528\u91CF\u4E0D\u660E", unknownLimit: "\u4E0A\u9650\u4E0D\u660E", modelLimit: (e) => "\u30E2\u30C7\u30EB\u53C2\u8003\u4E0A\u9650 " + e, limit: (e) => "\u4E0A\u9650 " + e, chatEstimate: "\u4F1A\u8A71\u30C6\u30AD\u30B9\u30C8\u306E\u63A8\u5B9A", waiting: "\u4F7F\u7528\u91CF\u30C7\u30FC\u30BF\u3092\u5F85\u6A5F\u4E2D", input: "\u5165\u529B", output: "\u51FA\u529B", cache: "\u30AD\u30E3\u30C3\u30B7\u30E5\u30D2\u30C3\u30C8\u7387", cost: "\u8CBB\u7528" } }
};

// src/features/vial/compress.ts
function rl(e) {
  return e ? e.status === "pending" ? { kind: "pending", detail: e.message } : e.summary?.noop || e.status === "aborted" || e.summary?.aborted || e.compressed === !1 ? { kind: "noop", detail: e.summary?.note || e.summary?.headline || e.message } : { kind: "done", detail: e.summary?.token_line || e.summary?.headline || (typeof e.before_messages == "number" && typeof e.after_messages == "number" ? `${e.before_messages} \u2192 ${e.after_messages}` : void 0) } : { kind: "error" };
}
function ui(e) {
  return e ? e.kind === "done" ? "metrics.compressed" : e.kind === "noop" ? "metrics.compressNoop" : e.kind === "pending" ? "metrics.compressPending" : "metrics.compressFailed" : null;
}
async function mi(e, t) {
  let { runtimeId: n, storedId: r, connectionId: i, profile: s } = t;
  if (!n && !r || typeof e.profileRoutes != "function" || typeof e.requestProfile != "function")
    return { kind: "error" };
  let l = await e.profileRoutes().catch(() => []), p = (i && s ? l.find((c) => c.connectionId === i && c.profile === s) : void 0) ?? l[0];
  if (!p) return { kind: "error" };
  let a = n;
  if (!a && r)
    try {
      a = (await e.requestProfile(p, "session.resume", {
        session_id: r,
        omit_messages: !0
      }, 15e3))?.session_id || r;
    } catch {
      a = r;
    }
  if (!a) return { kind: "error" };
  try {
    let c = await e.requestProfile(p, "session.compress", { session_id: a }, 18e4);
    return rl(c);
  } catch (c) {
    return { kind: "error", detail: c instanceof Error ? c.message : void 0 };
  }
}

// src/features/vial/use-context.ts
import { compactNumber as ki, host as Ne, usePluginI18n as ll, useValue as qt } from "@hermes/plugin-sdk";
import { useEffect as cl, useState as pl } from "react";

// src/features/vial/context.ts
var Dt = (e) => typeof e == "number" && Number.isFinite(e) && e >= 0;
function Ot(e, t, n, r) {
  let i = [e?.context_max, t?.context_max, r].find((u) => Dt(u) && u > 0), s = [e, t].find((u) => u && Dt(u.context_used) && (u.context_used > 0 || Dt(u.context_max) && u.context_max > 0 && !t?.estimated_total)), l = t?.estimated_total, p = s?.context_used ?? (Dt(l) && l > 0 ? l : n), a = p !== void 0 && !s && !(Dt(l) && l > 0), c = s ? !!s.context_estimated : p !== void 0, o = p !== void 0 && i && !a ? Math.min(100, 100 * p / i) : Dt(e?.context_percent) && (i || e?.context_max === void 0) ? Math.min(100, e.context_percent) : null;
  return { used: p, limit: i, estimated: c, textOnly: a, percent: o };
}
function bi(e) {
  let t = 0, n = 0, r = new TextEncoder();
  function i(s) {
    let l = s.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu, () => (t++, ""));
    n += r.encode(l).length;
  }
  for (let s of e)
    if (!(!s || !["user", "assistant", "tool", "system"].includes(s.role ?? "")))
      if (typeof s.content == "string") i(s.content);
      else if (Array.isArray(s.content))
        for (let l of s.content) l?.type === "text" && typeof l.text == "string" && i(l.text);
      else typeof s.text == "string" && i(s.text);
  return t + Math.ceil(n / 4) || void 0;
}

// src/features/companion/overview.ts
var il = /* @__PURE__ */ new Set([
  "files_written",
  "generated_file",
  "generated_path",
  "output_file",
  "output_path",
  "result_file",
  "saved_to",
  "screenshot_path",
  "media_tag"
]);
function al(e, t, n) {
  let r = e.content ?? e.text;
  if (typeof r == "string")
    try {
      r = JSON.parse(r);
    } catch {
      return;
    }
  if (!r || typeof r != "object" || Array.isArray(r)) return;
  let i = r;
  if (i.error || i.success === !1 || i.no_change === !0 || i.verified === !1) return;
  let s = new Set(Array.isArray(i.files_deleted) ? i.files_deleted : []);
  for (let [l, p] of [["files_modified", "edited"], ["files_created", "created"], ["files_deleted", "deleted"]]) {
    let a = i[l];
    if (Array.isArray(a))
      for (let c of a)
        typeof c == "string" && (n(c, p), (p === "created" || e.name === "write_file" && p === "edited") && t(c));
  }
  for (let [l, p] of Object.entries(i))
    if (il.has(l))
      for (let a of Array.isArray(p) ? p : [p])
        typeof a == "string" && !s.has(a) && t(a);
  if (e.name === "write_file" && typeof i.bytes_written == "number" && i.bytes_written >= 0) {
    let l = i.resolved_path ?? e.args?.path;
    typeof l == "string" && !i.files_modified && (t(l), n(l, "edited"));
  }
}
function fi(e) {
  let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
  function i(l, p) {
    (p !== "edited" || n.get(l) !== "created") && n.set(l, p), p === "deleted" && t.delete(l);
  }
  function s(l) {
    let p = l.trim().replace(/^MEDIA:\s*/i, "").replace(/^["']|["']$/g, "").replace(/^(?:sandbox:|file:\/\/)(?=\/)/, "");
    p && !p.endsWith("/") && !/^(?:data|javascript):/i.test(p) && t.add(p);
  }
  for (let l of e) {
    if (!l) continue;
    let p = typeof l.text == "string" ? l.text : typeof l.content == "string" ? l.content : "";
    if (l.role === "tool") {
      let a = l.labels?.filter((o) => o.kind === "mcp" && o.app) ?? [];
      for (let o of a) r.add(o.app);
      let c = /^mcp__(.+?)__.+/.exec(l.name ?? "");
      !a.length && c && r.add(c[1]), al(l, s, i);
    }
    if (l.role === "assistant") {
      let a = p.replace(/```[\s\S]*?(?:```|$)|`[^`\n]*`/g, "");
      for (let c of a.matchAll(/(?:^|\s)MEDIA:\s*(?:"([^"\n]+)"|([^\s]+))|\[[^\]]*\]\(<?(sandbox:\/[^)>\n]+)>?\)/gm))
        s(c[1] ?? c[2] ?? c[3]);
    }
  }
  return { files: [...t], changes: [...n], mcp: [...r] };
}

// src/features/companion/sidebar-data.ts
var sl = {
  conversation: "var(--bl-companion-blue)",
  mcp: "#E06D2B",
  tool_definitions: "#1F9D7A",
  system_prompt: "#D69E2E",
  rules: "#8A63D2",
  skills: "#7C8798",
  subagent_definitions: "#C25B88",
  memory: "#6E7F91"
};
function gi(e, t) {
  if (typeof e == "string" && e.trim()) {
    let n = /(\d+)\s+insertion/.exec(e), r = /(\d+)\s+deletion/.exec(e);
    if (n || r) {
      let i = n ? Number(n[1]) : 0, s = r ? Number(r[1]) : 0;
      if (i > 0 || s > 0) return { added: i, deleted: s };
    }
  }
  if (typeof t == "string" && t.trim()) {
    let n = 0, r = 0;
    for (let i of t.split(`
`))
      i.startsWith("+++") || i.startsWith("---") || (i.startsWith("+") ? n++ : i.startsWith("-") && r++);
    if (n > 0 || r > 0) return { added: n, deleted: r };
  }
  return null;
}
function hi(e, t, n, r) {
  let i = [], s = typeof r == "number" && r > 0 ? r : null;
  if (Array.isArray(e))
    for (let o of e) {
      if (!o || typeof o.id != "string") continue;
      let u = typeof o.tokens == "number" && Number.isFinite(o.tokens) ? Math.max(0, Math.round(o.tokens)) : 0;
      if (u <= 0 && o.id !== "conversation") continue;
      let d = s ? Math.round(u / s * 1e3) / 10 : null;
      i.push({
        id: o.id,
        label: typeof o.label == "string" && o.label.trim() || o.id,
        tokens: u,
        percent: d,
        color: sl[o.id] || "var(--bl-companion-blue)"
      });
    }
  let l = [];
  if (Array.isArray(t))
    for (let o of t) {
      if (!o || !o.loaded) continue;
      let u = typeof o.path == "string" ? o.path.trim() : "", d = typeof o.label == "string" && o.label.trim() || u.split(/[\\/]/).pop() || "";
      if (!d) continue;
      let m = typeof o.est_tokens == "number" && Number.isFinite(o.est_tokens) ? Math.max(0, Math.round(o.est_tokens)) : null;
      l.push({ name: d, path: u || d, tokens: m });
    }
  if (!i.length && !l.length) return null;
  i.sort((o, u) => u.tokens - o.tokens);
  let p = typeof n == "number" && Number.isFinite(n) ? Math.max(0, Math.round(n)) : i.reduce((o, u) => o + u.tokens, 0), a = s ? Math.max(0, s - p) : null, c = s && a !== null ? Math.round(a / s * 1e3) / 10 : null;
  return { categories: i, freeTokens: a, freePercent: c, files: l };
}
function xi(e, t) {
  let n = [];
  if (Array.isArray(e))
    for (let p = 0; p < e.length; p++) {
      let a = e[p];
      if (!a) continue;
      let c = String(a.subagent_id || `sub-${p}`), o = String(a.status || "").toLowerCase(), u = o === "running" || o === "working" || o === "pending" || o === "active", d = typeof a.goal == "string" && a.goal.trim() ? a.goal.trim() : c, m = [];
      a.last_tool ? m.push(a.last_tool) : a.model && m.push(a.model), typeof a.tool_count == "number" && a.tool_count > 0 && m.push(`${a.tool_count}t`), n.push({ id: c, label: d, active: u, meta: m.length ? m.join(" \xB7 ") : null });
    }
  let r = [];
  if (Array.isArray(t))
    for (let p = 0; p < t.length; p++) {
      let a = t[p];
      if (!a) continue;
      let c = String(a.session_id || `proc-${p}`), o = String(a.status || "").toLowerCase() === "running", u = typeof a.command == "string" && a.command.trim() ? a.command.trim() : c;
      r.push({ id: c, command: u, active: o, exitCode: typeof a.exit_code == "number" ? a.exit_code : null });
    }
  n.sort((p, a) => Number(a.active) - Number(p.active)), r.sort((p, a) => Number(a.active) - Number(p.active));
  let i = n.slice(0, 4), s = r.slice(0, 4);
  return !i.length && !s.length ? null : { activeCount: n.filter((p) => p.active).length + r.filter((p) => p.active).length, subagents: i, processes: s };
}

// src/features/vial/model-limit.ts
var yi = /* @__PURE__ */ new Map();
function Gt(e, t) {
  for (let n of t.split(" ")) yi.set(n, e);
}
Gt(105e4, "gpt-6.2-astra gpt-6.2-sol gpt-6-astra gpt-6.1-sol gpt-6.1-terra gpt-6-sol gpt-6-luna gpt-5.6 gpt-5.6-luna gpt-5.6-terra gpt-5.6-sol gpt-5.5 gpt-5.4");
Gt(4e5, "gpt-5.4-mini gpt-5.4-nano");
Gt(1047576, "gpt-4.1");
Gt(5e5, "grok-4.7 grok-4.6 grok-4.5 grok-build-latest");
Gt(1e6, "deepseek-v4-pro deepseek-v4.1-flash deepseek-v4-flash deepseek-chat deepseek-reasoner deepseek-flash grok-4.3 grok-4.20 claude-opus-4-8 claude-opus-4-7 claude-opus-4-6 claude-sonnet-4-6 claude-opus-5 claude-sonnet-5");
Gt(1048576, "glm-5.3 glm-5.2 kimi-k3");
function vi(e, t) {
  if (!(t === "openai-codex" || !e))
    return yi.get(e.trim().toLowerCase().replace(/^(openai|x-ai|anthropic|deepseek)\//, ""));
}

// src/features/vial/use-context.ts
var ho = /* @__PURE__ */ new Map();
function dl(e, t, n, r, i) {
  let s = ho.get(e);
  if (s) return s;
  let l = (async () => {
    let p = (await Ne.profileRoutes()).find((g) => g.connectionId === t && g.profile === n);
    if (!p) return {};
    let a = { session_id: r }, [c, o, u, d, m] = await Promise.all([
      Ne.requestProfile(p, "session.context_breakdown", a).catch(() => {
      }),
      Ne.requestProfile(p, "session.info", a).catch(() => {
      }),
      i ? Ne.requestProfile(p, "rollback.session_diff", a).catch(() => {
      }) : Promise.resolve(void 0),
      i ? Ne.requestProfile(p, "subagent.list", a).catch(() => {
      }) : Promise.resolve(void 0),
      i ? Ne.requestProfile(p, "process.list", a).catch(() => {
      }) : Promise.resolve(void 0)
    ]), h = o && {
      branch: o.branch,
      model: o.model,
      provider: o.provider,
      context_length: o.context_length,
      usage: o.usage
    }, v = u?.success && !u.empty ? gi(u.stat, u.diff) : null, f = Array.isArray(d?.subagents) ? d.subagents : void 0, b = Array.isArray(m?.processes) ? m.processes : void 0;
    if (!i && Ot(h?.usage ?? null, c).used !== void 0) return { info: h, breakdown: c };
    let y = await Ne.requestProfile(p, "session.history", a).catch(() => {
    }), w = Array.isArray(y?.messages) ? y.messages : void 0;
    return {
      info: h,
      breakdown: c,
      diffStat: v,
      subagents: f,
      processes: b,
      textEstimate: w && Ot(h?.usage ?? null, c).used === void 0 ? bi(w) : void 0,
      overview: i && w ? fi(w) : void 0
    };
  })().finally(() => ho.delete(e));
  return ho.set(e, l), l;
}
function wi(e, t, n = !1, r = 0) {
  let i = ll(U), s = qt(Ne.state.focusedSessionId), l = qt(Ne.state.focusedStoredSessionId), p = qt(Ne.state.focusedSessionOwner), a = qt(Ne.state.gateway), c = qt(Ne.state.busyBySession), o = !!(s && c[s]), u = s ?? l, d = p?.connectionId, m = p?.profile, h = qt(Ne.state.model), v = JSON.stringify([d, m, s, l, n]), f = JSON.stringify([v, h, e?.compressions, r]), [b, y] = pl(null), w = Ot(e), g = w.used === void 0 || w.limit === void 0 || n, S = !!(t && u && d && m && !o && a === "open" && g);
  cl(() => {
    let V = !0;
    return S && u && d && m && dl(f, d, m, u, n).then((H) => {
      V && y({ ...H, key: f, sessionKey: v });
    }, () => {
      V && y((H) => H?.sessionKey === v ? H : { key: f, sessionKey: v });
    }), () => {
      V = !1;
    };
  }, [S, f, v, u, d, m, n]);
  let x = b?.sessionKey === v ? b : null, $ = S && !x && w.percent === null && w.used === void 0, L = x?.info, E = { ...L?.usage, ...e }, A = Ot(E, x?.breakdown, x?.textEstimate, L?.context_length), I = L?.model || x?.breakdown?.model || E.model, P = A.limit ? void 0 : vi(I, L?.provider), N = P ? Ot(E, x?.breakdown, x?.textEstimate, P) : A, B = N.used === void 0 ? null : ki(N.used) + " tokens", R = N.textOnly ? i("vial.chatEstimate") : N.estimated ? i("metrics.estimated") : "", O = N.limit ? i(P ? "vial.modelLimit" : "vial.limit", ki(N.limit)) : null, z = B ? [[R, B].filter(Boolean).join(" "), O].filter(Boolean).join(" \xB7 ") : null;
  return {
    ...N,
    loading: $,
    branch: L?.branch,
    diffStat: x?.diffStat ?? null,
    breakdownCategories: x?.breakdown?.categories,
    contextFiles: x?.breakdown?.context_files,
    subagents: x?.subagents,
    processes: x?.processes,
    overview: x?.overview,
    description: u ? z : null
  };
}

// src/features/quota/card.tsx
import { usePluginI18n as ko, useValue as gl } from "@hermes/plugin-sdk";

// src/features/quota/style.ts
var An = [
  `.bl-quota,.bl-quota-statusbar,.bl-quota-popover{--bl-quota-blue:light-dark(${re.paper.primary},${re.ink.primary});--bl-quota-warn:light-dark(#C9781A,#F0A94E);--bl-quota-danger:var(--dt-destructive);--bl-quota-track:color-mix(in srgb,var(--dt-border) 82%,transparent);--bl-quota-surface:light-dark(rgba(255,255,255,.68),rgba(255,255,255,.03));color:var(--theme-foreground)}`,
  ".bl-quota{display:grid;gap:8px}",
  `.bl-quota-card{padding:11px 12px;border-radius:${C.card}px;border:1px solid var(--dt-border);background:var(--bl-quota-surface)}`,
  ".bl-quota-head{display:flex;align-items:center;justify-content:space-between;gap:8px}",
  ".bl-quota-title{font-size:11.5px;font-weight:600;color:var(--ui-text-secondary)}",
  ".bl-quota-head-right{display:inline-flex;align-items:center;gap:6px}",
  ".bl-quota-idx{font:500 9.5px/1 var(--dt-font-mono,monospace);letter-spacing:.06em;color:color-mix(in srgb,var(--bl-quota-blue) 78%,transparent)}",
  `.bl-quota-refresh{display:inline-grid;place-items:center;width:20px;height:20px;padding:0;border:1px solid transparent;border-radius:${C.control}px;background:transparent;color:var(--ui-text-secondary);cursor:pointer;transition:color 140ms ease,border-color 140ms ease,background 140ms ease}`,
  ".bl-quota-refresh:hover{color:var(--bl-quota-blue);border-color:color-mix(in srgb,var(--bl-quota-blue) 35%,var(--dt-border));background:color-mix(in srgb,var(--bl-quota-blue) 7%,transparent)}",
  ".bl-quota-refresh:focus-visible{outline:2px solid var(--dt-ring);outline-offset:1px}",
  ".bl-quota-refresh-spin svg{animation:bl-quota-spin .8s linear infinite}",
  ".bl-quota-main{display:flex;align-items:center;gap:11px;min-width:0;min-height:56px}",
  ".bl-quota-ledger{display:grid;gap:6px;min-height:56px;align-content:center;padding:2px 0 2px 10px;border-left:2.5px solid var(--bl-quota-blue)}",
  ".bl-quota-ledger-top{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0}",
  ".bl-quota-ledger-amount-row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0}",
  ".bl-quota-ledger-amount{display:inline-flex;align-items:baseline;font-family:var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums;letter-spacing:-0.02em;color:var(--bl-quota-blue);line-height:1}",
  ".bl-quota-ledger-sym{font-size:13px;font-weight:600;margin-right:1px;opacity:.82}",
  ".bl-quota-ledger-int{font-size:24px;font-weight:700}",
  ".bl-quota-ledger-frac{font-size:14px;font-weight:600;opacity:.86}",
  ".bl-quota-ledger-sub{font:10.5px/1.3 var(--dt-font-mono,monospace);color:var(--ui-text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  `.bl-quota-plate-icon{flex:0 0 38px;width:38px;height:38px;display:grid;place-items:center;border-radius:${C.control}px;border:1px dashed color-mix(in srgb,var(--bl-quota-blue) 42%,var(--dt-border));background:color-mix(in srgb,var(--bl-quota-blue) 6%,transparent);color:var(--bl-quota-blue)}`,
  ".bl-quota-ring-wrap{position:relative;flex:0 0 56px;width:56px;height:56px;display:grid;place-items:center}",
  ".bl-quota-ring{position:absolute;inset:0;width:56px;height:56px;transform:rotate(-90deg)}",
  ".bl-quota-ring-track{fill:none;stroke:var(--bl-quota-track);stroke-width:4.5}",
  ".bl-quota-ring-arc{fill:none;stroke:var(--bl-quota-tone,var(--bl-quota-blue));stroke-width:4.5;stroke-linecap:round;transition:stroke-dashoffset 280ms ease,stroke 180ms ease}",
  ".bl-quota-ring-center{position:relative;display:grid;justify-items:center;line-height:1;gap:2px;text-align:center}",
  ".bl-quota-ring-val{font:700 12.5px/1 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums;color:var(--theme-foreground)}",
  ".bl-quota-ring-cap{font:500 8.5px/1 var(--dt-font-sans,sans-serif);color:var(--ui-text-secondary)}",
  ".bl-quota-body{flex:1 1 auto;min-width:0;display:grid;gap:3px}",
  ".bl-quota-name-row{display:flex;align-items:center;gap:5px;min-width:0}",
  ".bl-quota-name{font-size:12.5px;font-weight:600;line-height:1.25;color:var(--theme-foreground);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  `.bl-quota-badge{flex:0 0 auto;padding:1px 6px;border-radius:${C.pill}px;border:1px solid color-mix(in srgb,var(--bl-quota-blue) 36%,var(--dt-border));background:color-mix(in srgb,var(--bl-quota-blue) 8%,transparent);color:var(--bl-quota-blue);font:500 9.5px/1.35 var(--dt-font-mono,monospace)}`,
  ".bl-quota-badge-muted{border-color:var(--dt-border);background:light-dark(rgba(234,231,224,.55),rgba(255,255,255,.04));color:var(--ui-text-secondary)}",
  ".bl-quota-detail{font:11px/1.35 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums;color:var(--ui-text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".bl-quota-meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px 7px;font:10.5px/1.35 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums;color:var(--ui-text-secondary)}",
  ".bl-quota-balance{color:var(--bl-quota-blue);font-weight:600}",
  ".bl-quota-tabs{display:flex;flex-wrap:wrap;gap:4px;padding-top:6px;border-top:1px dashed color-mix(in srgb,var(--dt-border) 80%,transparent)}",
  `.bl-quota-tab{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:2px 7px;border-radius:${C.pill}px;border:1px solid var(--dt-border);background:light-dark(rgba(234,231,224,.42),rgba(255,255,255,.03));color:var(--ui-text-secondary);font:500 10.5px/1.45 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums;cursor:pointer;transition:border-color 140ms ease,color 140ms ease,background 140ms ease}`,
  ".bl-quota-tab:hover{color:var(--theme-foreground);border-color:color-mix(in srgb,var(--bl-quota-blue) 45%,var(--dt-border))}",
  ".bl-quota-tab-selected{border-color:var(--bl-quota-blue);background:color-mix(in srgb,var(--bl-quota-blue) 10%,transparent);color:var(--bl-quota-blue)}",
  ".bl-quota-tab:focus-visible{outline:2px solid var(--dt-ring);outline-offset:1px}",
  ".bl-quota-tab-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:116px}",
  ".bl-quota-tab-metric{opacity:.84}",
  `.bl-quota-dot{flex:0 0 5px;width:5px;height:5px;border-radius:${C.round};background:var(--bl-quota-blue)}`,
  ".bl-quota-dot-warn{background:var(--bl-quota-warn)}",
  ".bl-quota-dot-danger{background:var(--bl-quota-danger)}",
  ".bl-quota-dot-muted{background:var(--ui-text-secondary);opacity:.55}",
  ".bl-quota-empty{font:11px/1.45 var(--dt-font-mono,monospace);color:var(--ui-text-secondary)}",
  ".bl-quota-skeleton{display:flex;align-items:center;gap:11px;padding:2px 0}",
  `.bl-quota-skel-ring{flex:0 0 56px;width:56px;height:56px;border-radius:${C.round};border:4px solid color-mix(in srgb,var(--dt-border) 70%,transparent)}`,
  ".bl-quota-skel-lines{flex:1 1 auto;display:grid;gap:6px}",
  `.bl-quota-skel-bar{height:9px;border-radius:${C.pill}px;background:linear-gradient(90deg,color-mix(in srgb,var(--dt-border) 55%,transparent) 0%,color-mix(in srgb,var(--bl-quota-blue) 22%,transparent) 50%,color-mix(in srgb,var(--dt-border) 55%,transparent) 100%);background-size:220% 100%;animation:bl-quota-shimmer 1.3s ease-in-out infinite}`,
  `.bl-quota-statusbar{display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:${C.pill}px;background:light-dark(rgba(255,255,255,.72),rgba(255,255,255,.04));font:500 10.5px/1 var(--dt-font-mono,monospace)}`,
  ".bl-quota-pill{display:inline-flex;align-items:center;gap:5px;height:100%;padding:0;border:0;background:transparent;color:inherit;font:inherit;font-variant-numeric:tabular-nums;cursor:pointer;white-space:nowrap}",
  ".bl-quota-pill:hover{color:var(--bl-quota-blue)}",
  ".bl-quota-pill:focus-visible{outline:2px solid var(--dt-ring);outline-offset:2px}",
  ".bl-quota-pill-sep{opacity:.45}",
  "@keyframes bl-quota-spin{to{transform:rotate(360deg)}}",
  "@keyframes bl-quota-shimmer{from{background-position:100% 0}to{background-position:-100% 0}}",
  "@media (prefers-reduced-motion:reduce){.bl-quota-refresh-spin svg,.bl-quota-skel-bar{animation:none}}"
].join("");

// src/features/quota/types.ts
function Yt(e) {
  if (typeof e != "number" && typeof e != "string") return null;
  let t = Number(e);
  return Number.isFinite(t) ? Math.round(Math.max(0, Math.min(100, t)) * 10) / 10 : null;
}
function Vt(e, t) {
  return t === "limited" ? "danger" : typeof e != "number" || !Number.isFinite(e) ? "normal" : e >= 88 ? "danger" : e >= 70 ? "warn" : "normal";
}
function Si(e) {
  if (e == null || e === "") return null;
  if (typeof e == "number" && Number.isFinite(e))
    return e > 1e12 ? e : e * 1e3;
  let t = Date.parse(String(e));
  return Number.isFinite(t) ? t : null;
}
function yo(e, t, n) {
  let r = Si(e);
  if (r === null) return null;
  let i = r - t;
  if (i > 6e4 && i < 7 * 864e5) {
    let a = Math.floor(i / 6e4), c = Math.floor(a / 1440), o = Math.floor(a % 1440 / 60), u = a % 60, d = c > 0 ? o > 0 ? `${c}${n("quota.dayUnit")}${o}${n("quota.hourUnit")}` : `${c}${n("quota.dayUnit")}` : o > 0 ? u > 0 ? `${o}${n("quota.hourUnit")}${u}${n("quota.minUnit")}` : `${o}${n("quota.hourUnit")}` : `${Math.max(1, u)}${n("quota.minUnit")}`;
    return n("quota.resetIn", d);
  }
  let s = new Date(r), l = String(s.getMonth() + 1).padStart(2, "0"), p = String(s.getDate()).padStart(2, "0");
  return n("quota.reset", `${l}/${p}`);
}
function xo(e) {
  let t = e.trim().toLowerCase();
  return t === "openai" ? "openai-api" : t;
}
function ul(e, t) {
  let n = e.toLowerCase();
  return n === "xai-oauth" || n === "xai" || n === "grok" ? "Grok" : n === "nous" ? "Nous" : n === "openai-api" || n === "openai" ? "OpenAI" : n === "openai-codex" || n === "codex" ? "Codex" : n === "anthropic" || n === "claude" ? "Claude" : n === "openrouter" ? "Router" : n === "deepseek" ? "DeepSeek" : n === "moonshot" ? "Kimi" : n === "gemini" || n === "google" ? "Gemini" : (t.trim().split(/[\s(·]/)[0] || e).slice(0, 10);
}
function ml(e) {
  if (!e || e.ok === !1 || e.logged_in === !1) return null;
  if (typeof e.balance_display == "string" && e.balance_display.trim())
    return e.balance_display.trim();
  let t = e.balance_usd ?? e.credit_balance_usd ?? e.credits;
  if (t != null && t !== "") {
    let r = Number(t);
    if (Number.isFinite(r)) return `$${r.toFixed(2)}`;
  }
  let n = e.balance_cents ?? e.credits_cents;
  return typeof n == "number" && Number.isFinite(n) ? `$${(n / 100).toFixed(2)}` : null;
}
function bl(e, t, n, r) {
  let i = ml(t), s = !!(e.free_tier || t?.free_tier), l = i !== null && /^\$0(?:\.00?)?$/.test(i), p = s && l ? null : i, a = n && n.ok !== !1 && n.logged_in !== !1 ? n.current : null, c = [], o = [
    ...Array.isArray(t?.plan_usage?.windows) ? t.plan_usage.windows : [],
    ...Array.isArray(a?.windows) ? a.windows : []
  ];
  for (let b of o) {
    let y = Yt(b?.used_percent);
    y !== null && c.push({ label: String(b.label || ""), usedPercent: y, resetsAt: b.resets_at ?? b.reset_at ?? null });
  }
  let u = c[0]?.usedPercent ?? Yt(a?.used_percent);
  if (u === null && a?.monthly_credits && a?.credits_remaining !== void 0 && a?.credits_remaining !== null) {
    let b = Number(a.monthly_credits), y = Number(a.credits_remaining);
    Number.isFinite(b) && b > 0 && Number.isFinite(y) && (u = Yt((b - y) / b * 100));
  }
  let d = u !== null ? Math.round(Math.max(0, 100 - u) * 10) / 10 : null, m = a?.tier_name || a?.plan_name || a?.plan || t?.plan_usage?.plan_name || t?.plan || (e.free_tier || t?.free_tier ? "Free" : "Portal"), h = c[0]?.resetsAt ?? a?.cycle_ends_at ?? a?.resets_at ?? null, v = u !== null ? u >= 100 ? "limited" : "ok" : p ? "balance" : "configured", f = c.length > 1 ? c.slice(0, 2).map((b) => `${b.label} ${Math.round(b.usedPercent)}%`).join(" \xB7 ") : a?.monthly_credits && a?.credits_remaining !== void 0 && a?.credits_remaining !== null ? `${a.credits_remaining} / ${a.monthly_credits} credits` : e.free_tier || t?.free_tier ? p ? `Nous Portal \xB7 ${p}` : "Nous Portal \xB7 Free" : p ? "Nous Portal \u4F59\u989D" : "Nous Portal";
  return {
    id: "hermes:nous",
    provider: "nous",
    name: e.name || "Nous Portal",
    shortLabel: "Nous",
    source: "hermes",
    active: r,
    plan: m,
    usedPercent: u,
    remainingPercent: d,
    windows: c,
    resetsAt: h,
    balance: p,
    status: v,
    detail: f
  };
}
function fl(e, t) {
  let n = String(e || "").trim().toLowerCase(), r = n === "pro" || n === "prolite" ? "Codex Pro" : n === "plus" ? "Codex Plus" : n ? `Codex ${n[0].toUpperCase()}${n.slice(1)}` : "Codex", i = t?.match(/\s*#\d+$/)?.[0] ?? "";
  return i ? `${r}${i}` : r;
}
function _n(e, t, n, r, i = Date.now()) {
  let s = [], l = Array.isArray(e?.accounts) ? e.accounts : [];
  for (let f of l) {
    if (!f || typeof f.id != "string" || typeof f.name != "string") continue;
    let b = xo(f.provider || f.id), y = Yt(f.usedPercent), w = f.remainingPercent !== void 0 && f.remainingPercent !== null ? Yt(f.remainingPercent) : y !== null ? Math.round(Math.max(0, 100 - y) * 10) / 10 : null, g = b === "codex" ? fl(f.plan, f.shortLabel) : null;
    s.push({
      ...f,
      provider: b,
      name: g ?? f.name,
      shortLabel: g ?? f.shortLabel,
      usedPercent: y,
      remainingPercent: w,
      windows: Array.isArray(f.windows) ? f.windows : [],
      segments: Array.isArray(f.segments) ? f.segments : []
    });
  }
  let p = t?.provider ? xo(t.provider) : null, a = Array.isArray(t?.providers) ? t.providers : [], c = /* @__PURE__ */ new Map();
  for (let f of s)
    (f.source === "hermes" || f.source === "apikey") && c.set(f.provider, f);
  for (let f of a) {
    if (!f || !f.authenticated || !f.slug) continue;
    let b = xo(f.slug), y = !!(f.is_current || p && b === p), w = c.get(b);
    if (w) {
      y && (w.active = !0);
      continue;
    }
    if (b === "nous") {
      let $ = bl(f, n, r, y);
      s.push($), c.set(b, $);
      continue;
    }
    let g = (f.name || b).replace(/\s*\([^)]*\)\s*$/, "").trim() || b, S = f.source === "hermes" || b.endsWith("-oauth") || b === "openai-codex", x = {
      id: `hermes:${b}`,
      provider: b,
      name: g,
      shortLabel: ul(b, g),
      source: S ? "hermes" : "apikey",
      active: y,
      plan: f.plan || (S ? "OAuth" : "API Key"),
      usedPercent: null,
      remainingPercent: null,
      windows: [],
      segments: [],
      resetsAt: null,
      balance: null,
      status: "configured",
      detail: S ? "\u5DF2\u767B\u5F55" : "\u5DF2\u914D\u7F6E\u5BC6\u94A5 \xB7 \u6309\u91CF\u8BA1\u8D39"
    };
    s.push(x), c.set(b, x);
  }
  if (p && s.some((f) => f.provider === p && (f.source === "hermes" || f.source === "apikey")))
    for (let f of s)
      f.active = f.provider === p && (f.source === "hermes" || f.source === "apikey");
  let o = new Set(
    s.filter((f) => f.status === "ok" || f.status === "limited" || f.status === "balance").map((f) => f.provider)
  ), u = s.some(
    (f) => f.source === "magpie" && f.provider === "grok" && (f.status === "ok" || f.status === "limited")
  ), d = /* @__PURE__ */ new Set(), m = [];
  for (let f of s)
    d.has(f.id) || f.source === "apikey" && f.status === "configured" && o.has(f.provider) || f.source === "hermes" && f.provider === "xai-oauth" && f.status === "configured" && u || (d.add(f.id), m.push(f));
  if (p === "xai-oauth" && u && !m.some((f) => f.provider === "xai-oauth" && f.active)) {
    let f = !1;
    for (let b of m)
      !f && b.source === "magpie" && b.provider === "grok" ? (b.active = !0, f = !0) : b.active = !1;
  }
  let h = { ok: 1, limited: 1, balance: 2, configured: 3, error: 4 };
  m.sort((f, b) => {
    let y = (f.active ? 0 : 1) - (b.active ? 0 : 1);
    if (y !== 0) return y;
    let w = (h[f.status] ?? 5) - (h[b.status] ?? 5);
    return w !== 0 ? w : f.name.localeCompare(b.name);
  });
  let v = m.find((f) => f.active)?.id ?? e?.activeId ?? m[0]?.id ?? null;
  return {
    fetchedAt: typeof e?.fetchedAt == "number" && e.fetchedAt > 0 ? e.fetchedAt : i,
    activeId: v,
    accounts: m
  };
}

// src/features/quota/card.tsx
import { Fragment as El, jsx as Y, jsxs as ae } from "react/jsx-runtime";
var vo = 22, Ri = 2 * Math.PI * vo;
function hl(e) {
  return e === "danger" ? "var(--bl-quota-danger)" : e === "warn" ? "var(--bl-quota-warn)" : "var(--bl-quota-blue)";
}
function xl(e) {
  let t = e.match(/^([¥$€£]?)(\d+(?:\.\d+)?)$/);
  if (!t) return e.slice(0, 7);
  let [, n, r] = t, i = Number(r);
  return Number.isFinite(i) ? i >= 100 ? `${n}${Math.round(i)}` : Number.isInteger(i) ? `${n}${i}` : `${n}${i.toFixed(2)}` : e.slice(0, 7);
}
function yl(e) {
  return typeof e.remainingPercent == "number" ? `${Math.round(e.remainingPercent)}%` : e.balance ? xl(e.balance) : e.plan && e.plan.toLowerCase() === "free" ? "Free" : null;
}
function vl(e) {
  if (e.status === "configured") return "bl-quota-dot bl-quota-dot-muted";
  let t = Vt(e.usedPercent, e.status);
  return t === "danger" ? "bl-quota-dot bl-quota-dot-danger" : t === "warn" ? "bl-quota-dot bl-quota-dot-warn" : "bl-quota-dot";
}
function kl(e, t) {
  return e.source === "magpie" ? { text: "Magpie", muted: !1 } : e.plan ? { text: e.plan, muted: e.status === "configured" } : { text: e.source === "apikey" ? t("quota.apiKey") : "Hermes", muted: e.status === "configured" };
}
function wl(e) {
  let t = e.trim().match(/^([¥$€£]?)(\d+)(\.\d+)?$/);
  return t ? { sym: t[1] || "", whole: t[2] || "", frac: t[3] || "" } : { sym: "", whole: e.trim(), frac: "" };
}
function Sl({ account: e, badge: t, detail: n, resetLabel: r }) {
  let i = ko(U), s = wl(e.balance || ""), l = r || n || i("quota.balance");
  return /* @__PURE__ */ ae("div", { className: "bl-quota-ledger", children: [
    /* @__PURE__ */ ae("div", { className: "bl-quota-ledger-top", children: [
      /* @__PURE__ */ Y("span", { className: "bl-quota-name", title: e.name, children: e.name }),
      t && /* @__PURE__ */ Y("span", { className: "bl-quota-badge" + (t.muted ? " bl-quota-badge-muted" : ""), children: t.text })
    ] }),
    /* @__PURE__ */ ae("div", { className: "bl-quota-ledger-amount-row", children: [
      /* @__PURE__ */ ae("span", { className: "bl-quota-ledger-amount", "aria-label": e.balance || void 0, children: [
        s.sym && /* @__PURE__ */ Y("span", { className: "bl-quota-ledger-sym", children: s.sym }),
        /* @__PURE__ */ Y("span", { className: "bl-quota-ledger-int", children: s.whole }),
        s.frac && /* @__PURE__ */ Y("span", { className: "bl-quota-ledger-frac", children: s.frac })
      ] }),
      /* @__PURE__ */ Y("span", { className: "bl-quota-ledger-sub", title: l, children: l })
    ] })
  ] });
}
function Rl({ account: e }) {
  return e.plan && e.plan.toLowerCase() === "free" ? /* @__PURE__ */ Y("svg", { width: "17", height: "17", viewBox: "0 0 18 18", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ Y("path", { d: "M9 2.2 10.6 6.8 15.2 8.4 10.6 10 9 14.6 7.4 10 2.8 8.4 7.4 6.8Z" }) }) : /* @__PURE__ */ ae("svg", { width: "17", height: "17", viewBox: "0 0 18 18", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ Y("circle", { cx: "6.5", cy: "9", r: "3" }),
    /* @__PURE__ */ Y("path", { d: "M9.5 9H15.5M13 9v2.4M15.2 9v1.8" })
  ] });
}
function Cl({ account: e }) {
  let t = ko(U), n = Math.max(0, Math.min(100, e.remainingPercent ?? 0)), r = Vt(e.usedPercent, e.status), i = Ri * (1 - n / 100), s = `${Math.round(n)}%`, l = e.status === "limited" ? t("quota.limited") : t("quota.remaining");
  return /* @__PURE__ */ ae("div", { className: "bl-quota-ring-wrap", style: { "--bl-quota-tone": hl(r) }, children: [
    /* @__PURE__ */ ae("svg", { className: "bl-quota-ring", viewBox: "0 0 56 56", "aria-hidden": "true", children: [
      /* @__PURE__ */ Y("circle", { className: "bl-quota-ring-track", cx: "28", cy: "28", r: vo }),
      /* @__PURE__ */ Y(
        "circle",
        {
          className: "bl-quota-ring-arc",
          cx: "28",
          cy: "28",
          r: vo,
          strokeDasharray: Ri.toFixed(2),
          strokeDashoffset: i.toFixed(2)
        }
      )
    ] }),
    /* @__PURE__ */ ae("div", { className: "bl-quota-ring-center", children: [
      /* @__PURE__ */ Y("span", { className: "bl-quota-ring-val", children: s }),
      /* @__PURE__ */ Y("span", { className: "bl-quota-ring-cap", children: l })
    ] })
  ] });
}
function en({ store: e, idx: t, compact: n, onRefresh: r }) {
  let i = ko(U), { snapshot: s, loading: l, selectedId: p } = gl(e.state), a = s?.accounts ?? [], c = a.find((h) => h.id === p) ?? a[0] ?? null, o = () => {
    r ? r() : e.ensure({ force: !0 });
  }, u = c ? yo(c.resetsAt, Date.now(), i) : null, d = c ? kl(c, i) : null, m = c?.detail || (c?.status === "configured" ? i("quota.configured") : null);
  return /* @__PURE__ */ ae("div", { className: "bl-quota" + (n ? "" : " bl-quota-card"), children: [
    /* @__PURE__ */ Y("style", { children: An }),
    /* @__PURE__ */ ae("div", { className: "bl-quota-head", children: [
      /* @__PURE__ */ Y("span", { className: "bl-quota-title", children: i("quota.title") }),
      /* @__PURE__ */ ae("div", { className: "bl-quota-head-right", children: [
        t && /* @__PURE__ */ Y("span", { className: "bl-quota-idx", children: t }),
        !t && a.length > 1 && /* @__PURE__ */ Y("span", { className: "bl-quota-idx", children: i("quota.accounts", String(a.length)) }),
        /* @__PURE__ */ Y(
          "button",
          {
            type: "button",
            className: "bl-quota-refresh" + (l ? " bl-quota-refresh-spin" : ""),
            onClick: o,
            "aria-label": i("quota.refresh"),
            title: i("quota.refresh"),
            children: /* @__PURE__ */ ae("svg", { width: "12", height: "12", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
              /* @__PURE__ */ Y("path", { d: "M13.5 8a5.5 5.5 0 1 1-1.4-3.7" }),
              /* @__PURE__ */ Y("path", { d: "M13.5 2.5v2.8h-2.8" })
            ] })
          }
        )
      ] })
    ] }),
    l && !c ? /* @__PURE__ */ ae("div", { className: "bl-quota-skeleton", "aria-busy": "true", children: [
      /* @__PURE__ */ Y("span", { className: "bl-quota-skel-ring", "aria-hidden": "true" }),
      /* @__PURE__ */ ae("div", { className: "bl-quota-skel-lines", children: [
        /* @__PURE__ */ Y("span", { className: "bl-quota-skel-bar", style: { width: "74%" } }),
        /* @__PURE__ */ Y("span", { className: "bl-quota-skel-bar", style: { width: "56%" } }),
        /* @__PURE__ */ Y("span", { className: "bl-quota-skel-bar", style: { width: "64%" } })
      ] })
    ] }) : c ? /* @__PURE__ */ ae(El, { children: [
      typeof c.remainingPercent == "number" ? /* @__PURE__ */ ae("div", { className: "bl-quota-main", children: [
        /* @__PURE__ */ Y(Cl, { account: c }),
        /* @__PURE__ */ ae("div", { className: "bl-quota-body", children: [
          /* @__PURE__ */ ae("div", { className: "bl-quota-name-row", children: [
            /* @__PURE__ */ Y("span", { className: "bl-quota-name", title: c.name, children: c.name }),
            d && /* @__PURE__ */ Y("span", { className: "bl-quota-badge" + (d.muted ? " bl-quota-badge-muted" : ""), children: d.text })
          ] }),
          m && /* @__PURE__ */ Y("div", { className: "bl-quota-detail", title: m, children: m }),
          /* @__PURE__ */ ae("div", { className: "bl-quota-meta", children: [
            u && /* @__PURE__ */ Y("span", { children: u }),
            u && c.balance && /* @__PURE__ */ Y("span", { "aria-hidden": "true", children: "\xB7" }),
            c.balance && /* @__PURE__ */ Y("span", { className: "bl-quota-balance", children: c.balance }),
            !u && !c.balance && c.accountLabel && /* @__PURE__ */ Y("span", { children: c.accountLabel })
          ] })
        ] })
      ] }) : c.balance ? /* @__PURE__ */ Y(Sl, { account: c, badge: d, detail: m, resetLabel: u }) : /* @__PURE__ */ ae("div", { className: "bl-quota-main", children: [
        /* @__PURE__ */ Y("div", { className: "bl-quota-plate-icon", "aria-hidden": "true", children: /* @__PURE__ */ Y(Rl, { account: c }) }),
        /* @__PURE__ */ ae("div", { className: "bl-quota-body", children: [
          /* @__PURE__ */ ae("div", { className: "bl-quota-name-row", children: [
            /* @__PURE__ */ Y("span", { className: "bl-quota-name", title: c.name, children: c.name }),
            d && /* @__PURE__ */ Y("span", { className: "bl-quota-badge" + (d.muted ? " bl-quota-badge-muted" : ""), children: d.text })
          ] }),
          m && /* @__PURE__ */ Y("div", { className: "bl-quota-detail", title: m, children: m })
        ] })
      ] }),
      a.length > 1 && /* @__PURE__ */ Y("div", { className: "bl-quota-tabs", role: "tablist", "aria-label": i("quota.title"), children: a.map((h) => {
        let v = h.id === c.id, f = yl(h);
        return /* @__PURE__ */ ae(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": v,
            className: "bl-quota-tab" + (v ? " bl-quota-tab-selected" : ""),
            title: h.name + (h.detail ? " \xB7 " + h.detail : ""),
            onClick: () => e.select(h.id),
            children: [
              /* @__PURE__ */ Y("span", { className: vl(h), "aria-hidden": "true" }),
              /* @__PURE__ */ Y("span", { className: "bl-quota-tab-label", children: h.shortLabel }),
              f && /* @__PURE__ */ Y("span", { className: "bl-quota-tab-metric", children: f })
            ]
          },
          h.id
        );
      }) })
    ] }) : /* @__PURE__ */ Y("div", { className: "bl-quota-empty", children: i("quota.empty") })
  ] });
}

// src/features/quota/messages.ts
var wo = {
  en: {
    quota: {
      title: "Subscription & Quota",
      remaining: "Left",
      used: "Used",
      refresh: "Refresh quotas",
      reset: (e) => e + " reset",
      resetIn: (e) => "Resets in " + e,
      dayUnit: "d",
      hourUnit: "h",
      minUnit: "m",
      balance: "Balance",
      apiKey: "API Key",
      freeTier: "Free",
      limited: "Limit reached",
      configured: "Configured \xB7 pay-as-you-go",
      empty: "No active subscriptions detected",
      statusbarTip: "Subscription & API quotas",
      accounts: (e) => e + " accounts"
    }
  },
  zh: {
    quota: {
      title: "\u8BA2\u9605\u989D\u5EA6",
      remaining: "\u5269\u4F59",
      used: "\u5DF2\u7528",
      refresh: "\u5237\u65B0\u989D\u5EA6",
      reset: (e) => e + " \u91CD\u7F6E",
      resetIn: (e) => e + " \u540E\u91CD\u7F6E",
      dayUnit: "\u5929",
      hourUnit: "\u65F6",
      minUnit: "\u5206",
      balance: "\u4F59\u989D",
      apiKey: "\u5BC6\u94A5",
      freeTier: "\u514D\u8D39\u7248",
      limited: "\u5DF2\u8FBE\u4E0A\u9650",
      configured: "\u5DF2\u914D\u7F6E \xB7 \u6309\u91CF\u8BA1\u8D39",
      empty: "\u6682\u672A\u68C0\u6D4B\u5230\u5DF2\u767B\u5F55\u989D\u5EA6",
      statusbarTip: "\u8BA2\u9605\u4E0E\u5BC6\u94A5\u989D\u5EA6",
      accounts: (e) => e + " \u4E2A\u6E20\u9053"
    }
  },
  ja: {
    quota: {
      title: "\u30B5\u30D6\u30B9\u30AF\u6B8B\u91CF",
      remaining: "\u6B8B\u308A",
      used: "\u4F7F\u7528",
      refresh: "\u6B8B\u91CF\u3092\u66F4\u65B0",
      reset: (e) => e + " \u30EA\u30BB\u30C3\u30C8",
      resetIn: (e) => e + " \u5F8C\u306B\u30EA\u30BB\u30C3\u30C8",
      dayUnit: "\u65E5",
      hourUnit: "\u6642\u9593",
      minUnit: "\u5206",
      balance: "\u6B8B\u9AD8",
      apiKey: "API\u30AD\u30FC",
      freeTier: "\u7121\u6599",
      limited: "\u4E0A\u9650\u5230\u9054",
      configured: "\u8A2D\u5B9A\u6E08\u307F \xB7 \u5F93\u91CF\u8AB2\u91D1",
      empty: "\u5229\u7528\u53EF\u80FD\u306A\u6B8B\u91CF\u306F\u3042\u308A\u307E\u305B\u3093",
      statusbarTip: "\u30B5\u30D6\u30B9\u30AF\u30FBAPI\u6B8B\u91CF",
      accounts: (e) => e + " \u4EF6"
    }
  }
};

// src/features/quota/statusbar.tsx
import {
  Popover as Ll,
  PopoverContent as Fl,
  PopoverTrigger as $l,
  STATUSBAR_AREAS as Ml,
  host as Ci,
  usePluginI18n as Pl,
  useTheme as Al,
  useValue as So
} from "@hermes/plugin-sdk";
import { useEffect as _l, useState as Il } from "react";
import { Fragment as Tl, jsx as tt, jsxs as In } from "react/jsx-runtime";
function Ei(e, t) {
  return typeof e.remainingPercent == "number" ? `${t("quota.remaining")} ${Math.round(e.remainingPercent)}%` : e.balance ? e.balance : e.plan && e.plan.toLowerCase() === "free" ? t("quota.freeTier") : t("quota.apiKey");
}
function Nl(e) {
  if (e.status === "configured") return "bl-quota-dot bl-quota-dot-muted";
  let t = Vt(e.usedPercent, e.status);
  return t === "danger" ? "bl-quota-dot bl-quota-dot-danger" : t === "warn" ? "bl-quota-dot bl-quota-dot-warn" : "bl-quota-dot";
}
function Bl({ store: e }) {
  let t = Pl(U), { renderedMode: n } = Al(), r = So(Ci.state.gateway), i = So(Ci.state.focusedSessionOwner), { snapshot: s, loading: l, selectedId: p } = So(e.state), [a, c] = Il(!1);
  _l(() => {
    r === "open" && e.ensure({ connectionId: i?.connectionId, profile: i?.profile });
  }, [e, r, i?.connectionId, i?.profile]);
  let o = s?.accounts ?? [], u = o.find((h) => h.id === p) ?? o[0] ?? null;
  if (!u && !l) return null;
  let d = (h) => {
    c(h), h && r === "open" && e.ensure({ connectionId: i?.connectionId, profile: i?.profile });
  }, m = () => {
    e.ensure({ force: !0, connectionId: i?.connectionId, profile: i?.profile });
  };
  return /* @__PURE__ */ In("span", { className: "bl-quota-statusbar", children: [
    /* @__PURE__ */ tt("style", { children: An }),
    /* @__PURE__ */ In(Ll, { open: a, onOpenChange: d, children: [
      /* @__PURE__ */ tt($l, { asChild: !0, children: /* @__PURE__ */ In(
        "button",
        {
          type: "button",
          className: "bl-quota-pill",
          title: t("quota.statusbarTip"),
          "aria-label": u ? `${u.shortLabel} \xB7 ${Ei(u, t)}` : t("quota.title"),
          children: [
            /* @__PURE__ */ tt("span", { className: u ? Nl(u) : "bl-quota-dot bl-quota-dot-muted", "aria-hidden": "true" }),
            /* @__PURE__ */ tt("span", { children: u ? u.shortLabel : t("quota.title") }),
            u && /* @__PURE__ */ In(Tl, { children: [
              /* @__PURE__ */ tt("span", { className: "bl-quota-pill-sep", "aria-hidden": "true", children: "\xB7" }),
              /* @__PURE__ */ tt("span", { children: Ei(u, t) })
            ] })
          ]
        }
      ) }),
      a && /* @__PURE__ */ tt(
        Fl,
        {
          className: "bl-quota-popover",
          variant: "menu",
          side: "top",
          align: "end",
          sideOffset: 8,
          collisionPadding: 8,
          style: {
            width: "min(308px, calc(100vw - 16px))",
            boxSizing: "border-box",
            padding: 12,
            borderRadius: C.card,
            border: "1px solid var(--dt-border)",
            background: n === "dark" ? "#1A1B1F" : "#FBFAF7",
            backdropFilter: "none",
            boxShadow: "0 10px 28px rgba(0,0,0,.14)"
          },
          onKeyDown: (h) => {
            h.key === "Escape" && (h.stopPropagation(), c(!1));
          },
          children: /* @__PURE__ */ tt(en, { store: e, compact: !0, onRefresh: m })
        }
      )
    ] })
  ] });
}
function Ro(e, t) {
  e.register({
    id: "quota",
    area: Ml.right,
    order: 85,
    render: () => /* @__PURE__ */ tt(Bl, { store: t })
  });
}

// src/features/quota/store.ts
import { atom as Dl, host as zt } from "@hermes/plugin-sdk";
var Ol = 2e4, Gl = 3500, ql = 3e3, Li = 3e3;
function Co() {
  let e = Dl({ snapshot: null, loading: !1, selectedId: null }), t = null, n = 0, r = 0, i = "";
  async function s(o, u) {
    if (typeof zt.profileRoutes != "function" || typeof zt.requestProfile != "function") return null;
    let d = await zt.profileRoutes().catch(() => []);
    return !Array.isArray(d) || d.length === 0 ? null : d.find((m) => m.connectionId === o && m.profile === u) ?? null;
  }
  function l(o, u, d, m) {
    let h = zt.requestProfile;
    return h(o, u, d, m).catch(() => null);
  }
  function p(o) {
    let u = e.get(), d = u.selectedId && o.accounts.some((m) => m.id === u.selectedId) ? u.selectedId : o.activeId;
    e.set({ snapshot: o, loading: !1, selectedId: d });
  }
  function a(o) {
    let u = e.get();
    u.selectedId !== o && e.set({ ...u, selectedId: o });
  }
  async function c(o = {}) {
    let u = !!o.force, d = o.connectionId ?? zt.state.connectionId?.get?.(), m = o.profile ?? zt.state.profile?.get?.(), h = JSON.stringify([d, m]);
    h !== i && (i = h, r++, t = null, n = 0, e.set({ snapshot: null, loading: !1, selectedId: null }));
    let v = Date.now();
    if (!u && n > 0 && v - n < Ol && e.get().snapshot) return;
    if (t) return t;
    let f = ++r, b = (async () => {
      let y = e.get();
      e.set({ ...y, loading: !0 });
      try {
        let w = await s(d, m);
        if (f !== r) return;
        if (!w) {
          e.set({ ...e.get(), loading: !1 });
          return;
        }
        let [g, S] = await Promise.all([
          l(w, "plugin.blueline.quota", { refresh: u }, Gl),
          l(w, "model.options", { include_unconfigured: !1 }, ql)
        ]);
        if (f !== r) return;
        let x = _n(g, S, null, null, Date.now());
        n = Date.now(), p(x);
        let $ = S?.providers?.find((L) => L?.authenticated && L.slug?.toLowerCase() === "nous");
        $ && !$.free_tier && Promise.all([
          l(w, "billing.state", {}, Li),
          l(w, "subscription.state", {}, Li)
        ]).then(([L, E]) => {
          f !== r || !L && !E || p(_n(g, S, L, E, Date.now()));
        });
      } catch {
        if (f !== r) return;
        e.set({ ...e.get(), loading: !1 });
      }
    })().finally(() => {
      t === b && (t = null);
    });
    return t = b, b;
  }
  return { state: e, select: a, ensure: c };
}

// src/features/companion/portrait.tsx
import { useEffect as Fi, useId as Yl, useLayoutEffect as Vl, useRef as Eo } from "react";
import { jsx as M, jsxs as se } from "react/jsx-runtime";
var $i = ["wink", "blush", "surprise", "happy"], Nn = {
  idle: {
    eyeOpenL: 1,
    eyeOpenR: 1,
    eyeSmileL: 0,
    eyeSmileR: 0,
    pupilScale: 1,
    browYL: 0,
    browYR: 0,
    browTiltL: 0,
    browTiltR: 0,
    blush: 0,
    sparkle: 0,
    mouthOpen: 0,
    mouthSmile: 0.22,
    mouthWidth: 1,
    mouthCat: 0,
    mouthRound: 0,
    headRot: 0,
    headY: 0,
    turnBiasX: 0,
    turnBiasY: 0,
    fx: null
  },
  wink: {
    eyeOpenL: 0,
    eyeOpenR: 1.05,
    eyeSmileL: 0.95,
    eyeSmileR: 0.1,
    pupilScale: 1.04,
    browYL: 2.2,
    browYR: -3,
    browTiltL: -0.15,
    browTiltR: 0.18,
    blush: 0.48,
    sparkle: 0.85,
    mouthOpen: 0.05,
    mouthSmile: 0.82,
    mouthWidth: 1.08,
    mouthCat: 0.25,
    mouthRound: 0,
    headRot: 5.5,
    headY: -2.2,
    turnBiasX: 0.2,
    turnBiasY: -0.05,
    fx: "star"
  },
  blush: {
    eyeOpenL: 0,
    eyeOpenR: 0,
    eyeSmileL: 1,
    eyeSmileR: 1,
    pupilScale: 1,
    browYL: -1.8,
    browYR: -1.8,
    browTiltL: 0.35,
    browTiltR: 0.35,
    blush: 0.92,
    sparkle: 0,
    mouthOpen: 0,
    mouthSmile: 0.65,
    mouthWidth: 0.88,
    mouthCat: 1,
    mouthRound: 0,
    headRot: -5,
    headY: 3.4,
    turnBiasX: -0.16,
    turnBiasY: 0.14,
    fx: "heart"
  },
  surprise: {
    eyeOpenL: 1.15,
    eyeOpenR: 1.15,
    eyeSmileL: 0,
    eyeSmileR: 0,
    pupilScale: 0.92,
    browYL: -7.2,
    browYR: -7.2,
    browTiltL: 0.2,
    browTiltR: 0.2,
    blush: 0.22,
    sparkle: 0.95,
    mouthOpen: 0.66,
    mouthSmile: -0.05,
    mouthWidth: 0.56,
    mouthCat: 0,
    mouthRound: 1,
    headRot: 2.2,
    headY: -5.5,
    turnBiasX: 0,
    turnBiasY: -0.16,
    fx: "bang"
  },
  happy: {
    eyeOpenL: 0,
    eyeOpenR: 0,
    eyeSmileL: 1,
    eyeSmileR: 1,
    pupilScale: 1.06,
    browYL: -4,
    browYR: -4,
    browTiltL: 0.12,
    browTiltR: 0.12,
    blush: 0.62,
    sparkle: 0.9,
    mouthOpen: 0.76,
    mouthSmile: 1,
    mouthWidth: 1.16,
    mouthCat: 0,
    mouthRound: 0,
    headRot: -2.6,
    headY: -4.2,
    turnBiasX: 0.06,
    turnBiasY: -0.08,
    fx: "star"
  },
  done: {
    eyeOpenL: 0,
    eyeOpenR: 0,
    eyeSmileL: 1,
    eyeSmileR: 1,
    pupilScale: 1.06,
    browYL: -4,
    browYR: -4,
    browTiltL: 0.12,
    browTiltR: 0.12,
    blush: 0.58,
    sparkle: 0.9,
    mouthOpen: 0.72,
    mouthSmile: 1,
    mouthWidth: 1.14,
    mouthCat: 0,
    mouthRound: 0,
    headRot: -2.4,
    headY: -4,
    turnBiasX: 0.05,
    turnBiasY: -0.08,
    fx: "star"
  },
  attention: {
    eyeOpenL: 1.14,
    eyeOpenR: 1.14,
    eyeSmileL: 0,
    eyeSmileR: 0,
    pupilScale: 0.93,
    browYL: -6.8,
    browYR: -6.8,
    browTiltL: 0.22,
    browTiltR: 0.22,
    blush: 0.18,
    sparkle: 0.9,
    mouthOpen: 0.58,
    mouthSmile: -0.06,
    mouthWidth: 0.58,
    mouthCat: 0,
    mouthRound: 1,
    headRot: 2,
    headY: -4.8,
    turnBiasX: 0,
    turnBiasY: -0.14,
    fx: "bang"
  },
  thinking: {
    eyeOpenL: 0.78,
    eyeOpenR: 0.9,
    eyeSmileL: 0,
    eyeSmileR: 0,
    pupilScale: 0.98,
    browYL: 2.4,
    browYR: -2.6,
    browTiltL: -0.32,
    browTiltR: 0.22,
    blush: 0,
    sparkle: 0,
    mouthOpen: 0,
    mouthSmile: -0.14,
    mouthWidth: 0.78,
    mouthCat: 0,
    mouthRound: 0,
    headRot: -5.6,
    headY: 1.4,
    turnBiasX: 0.4,
    turnBiasY: -0.34,
    fx: null
  },
  speaking: {
    eyeOpenL: 1,
    eyeOpenR: 1,
    eyeSmileL: 0.05,
    eyeSmileR: 0.05,
    pupilScale: 1.02,
    browYL: -1,
    browYR: -1,
    browTiltL: 0.06,
    browTiltR: 0.06,
    blush: 0.16,
    sparkle: 0.32,
    mouthOpen: 0.34,
    mouthSmile: 0.45,
    mouthWidth: 0.98,
    mouthCat: 0,
    mouthRound: 0.25,
    headRot: 0,
    headY: 0,
    turnBiasX: 0,
    turnBiasY: 0,
    fx: null
  },
  sleeping: {
    eyeOpenL: 0,
    eyeOpenR: 0,
    eyeSmileL: 0,
    eyeSmileR: 0,
    pupilScale: 1,
    browYL: 3,
    browYR: 3,
    browTiltL: 0.22,
    browTiltR: 0.22,
    blush: 0.24,
    sparkle: 0,
    mouthOpen: 0.12,
    mouthSmile: 0.06,
    mouthWidth: 0.58,
    mouthCat: 0,
    mouthRound: 0.9,
    headRot: -6.6,
    headY: 8.2,
    turnBiasX: -0.14,
    turnBiasY: 0.34,
    fx: "sleep"
  }
}, Lo = 12e4, Fo = 3e3, zl = 2300, W = (e, t, n) => Math.max(t, Math.min(n, e)), me = (e, t, n) => e + (t - e) * n, Q = class {
  v;
  vel = 0;
  t;
  k;
  d;
  constructor(t = 0, n = 120, r = 16) {
    this.v = t, this.t = t, this.k = n, this.d = r;
  }
  step(t) {
    let n = (this.t - this.v) * this.k - this.vel * this.d;
    return this.vel += n * t, this.v += this.vel * t, this.v;
  }
  snap(t) {
    this.v = t, this.t = t, this.vel = 0;
  }
  impulse(t) {
    this.vel += t;
  }
};
function Wl() {
  return {
    headRot: new Q(0, 88, 13.5),
    headX: new Q(0, 92, 14),
    headY: new Q(0, 100, 14.5),
    turnX: new Q(0, 84, 13.5),
    turnY: new Q(0, 84, 13.5),
    bodyRot: new Q(0, 56, 12.5),
    bodyX: new Q(0, 60, 13),
    bodyY: new Q(0, 70, 13.5),
    hairL: new Q(0, 48, 6.4),
    hairR: new Q(0, 48, 6.4),
    bangsSwing: new Q(0, 78, 8.8),
    bangsY: new Q(0, 95, 10.5),
    gazeX: new Q(0, 230, 21),
    gazeY: new Q(0, 230, 21),
    pupilScale: new Q(1, 150, 16),
    eyeOpenL: new Q(1, 190, 20),
    eyeOpenR: new Q(1, 190, 20),
    eyeSmileL: new Q(0, 145, 16),
    eyeSmileR: new Q(0, 145, 16),
    browYL: new Q(0, 125, 15),
    browYR: new Q(0, 125, 15),
    browTiltL: new Q(0, 125, 15),
    browTiltR: new Q(0, 125, 15),
    blush: new Q(0, 65, 12),
    sparkle: new Q(0, 95, 13),
    mouthOpen: new Q(0, 210, 19),
    mouthSmile: new Q(0.22, 140, 15),
    mouthWidth: new Q(1, 155, 17),
    mouthCat: new Q(0, 140, 16),
    mouthRound: new Q(0, 175, 18),
    fxHeart: new Q(0, 170, 12),
    fxStar: new Q(0, 170, 12),
    fxBang: new Q(0, 220, 12),
    fxSleep: new Q(0, 55, 11)
  };
}
function Mi(e, t, n, r, i, s, l, p) {
  let a = t === "L", c = a ? 232 : 332, o = a ? 196 : 368, u = a ? 255 : 309, d = a ? -1 : 1, m = W(n, 0, 1.2), h = W(r, 0, 1), v = me(229.5, 217.5, h), f = me(v, me(205, 198.5, W((m - 1) / 0.2, 0, 1)), W(m, 0, 1)), b = me(v + 1, 243.5, W(m, 0, 1)), y = a ? e.clipPathL : e.clipPathR;
  if (y)
    if (m < 0.06)
      y.setAttribute("d", `M${c} ${v} L${c} ${v} Z`);
    else {
      let P = me(v, 219.5, W(m, 0, 1)), N = me(v, 219.5, W(m, 0, 1)), B = f - 12 * W(m, 0, 1.15), R = b + 8 * W(m, 0, 1.1);
      y.setAttribute(
        "d",
        `M${o} ${P.toFixed(1)} Q${c} ${B.toFixed(1)} ${u} ${N.toFixed(1)} Q${c} ${R.toFixed(1)} ${o} ${P.toFixed(1)} Z`
      );
    }
  (a ? e.irisLWrap : e.irisRWrap)?.setAttribute(
    "transform",
    `translate(${i.toFixed(2)}, ${s.toFixed(2)}) translate(${c}, 224.5) scale(${l.toFixed(3)}) translate(${-c}, -224.5)`
  ), (a ? e.sparkleL : e.sparkleR)?.setAttribute("opacity", (p * W(m, 0, 1)).toFixed(2));
  let g = a ? e.realUpperL : e.realUpperR, S = a ? e.realLowerL : e.realLowerR, x = (1 - W(m, 0, 1)) * (h > 0.3 ? 12 : 19.5) - Math.max(0, m - 1) * 14, $ = me(0.58, 1, W(m, 0, 1)) + Math.max(0, m - 1) * 0.28, L = W((m - 0.1) / 0.26, 0, 1), E = W((m - 0.2) / 0.35, 0, 1);
  g?.setAttribute(
    "transform",
    `translate(0, ${x.toFixed(2)}) translate(${c}, 212) scale(1, ${$.toFixed(3)}) translate(${-c}, -212)`
  ), g?.setAttribute("opacity", L.toFixed(3)), S?.setAttribute("opacity", E.toFixed(3));
  let A = W((0.32 - m) / 0.24, 0, 1);
  if ((a ? e.closedEyeL : e.closedEyeR)?.setAttribute("opacity", A.toFixed(3)), A > 0.01) {
    let P = c + d * 27, N = c - d * 21, B = me(227.5, 224.5, h), R = me(236, 206.5, h);
    (a ? e.closedArcL : e.closedArcR)?.setAttribute(
      "d",
      `M${P} ${B.toFixed(1)} Q${c} ${R.toFixed(1)} ${N} ${(B + 0.5).toFixed(1)}`
    );
    let O = me(3.5, -5.5, h), z = me(1.2, -9, h);
    (a ? e.closedWingsL : e.closedWingsR)?.setAttribute(
      "d",
      `M${(P - d * 1).toFixed(1)} ${(B - 0.5).toFixed(1)} L${(P + d * 7.5).toFixed(1)} ${(B + O).toFixed(1)} M${(P - d * 6).toFixed(1)} ${(B - 2.5).toFixed(1)} L${(P + d * 2.5).toFixed(1)} ${(B + z).toFixed(1)}`
    );
  }
}
function Pi(e, t, n, r) {
  let i = t === "L", s = i ? 204 : 313, l = i ? 228 : 337, p = i ? 250 : 359, a = 186 + n, c = -r * 6.5, o = r * 3.5, u = a + (i ? o : c), d = a + (i ? c : o), m = (u + d) * 0.5 - 3.2;
  (i ? e.browL : e.browR)?.setAttribute(
    "d",
    `M${s} ${u.toFixed(1)} Q${l} ${m.toFixed(1)} ${p} ${d.toFixed(1)}`
  );
}
function Hl(e, t, n, r, i, s) {
  let a = W(t, 0, 1), c = 15.5 * W(r, 0.45, 1.35);
  if (a < 0.05) {
    e.mouthFill?.setAttribute("opacity", "0"), e.mouthTongue?.setAttribute("opacity", "0"), e.mouthTeeth?.setAttribute("opacity", "0");
    let x = 283 - c, $ = 283 + c, L = 291 - n * 4.4, E = 291 + n * 3.2;
    if (i > 0.08) {
      let I = me(E, 296.6, i), P = me(E, 291 - 1.8, i);
      e.mouthStroke?.setAttribute(
        "d",
        `M${x.toFixed(1)} ${L.toFixed(1)} Q${(283 - c * 0.5).toFixed(1)} ${I.toFixed(1)} 283 ${P.toFixed(1)} Q${(283 + c * 0.5).toFixed(1)} ${I.toFixed(1)} ${$.toFixed(1)} ${L.toFixed(1)}`
      );
    } else
      e.mouthStroke?.setAttribute(
        "d",
        `M${x.toFixed(1)} ${L.toFixed(1)} Q283 ${E.toFixed(1)} ${$.toFixed(1)} ${L.toFixed(1)}`
      );
    let A = W(1 - i * 0.9 - Math.max(0, n - 0.5) * 1.1, 0, 1);
    e.mouthLowerTick?.setAttribute("d", `M${283 - 3.5} ${291 + 11.2} Q283 ${291 + 12.1} ${283 + 3.5} ${291 + 11.2}`), e.mouthLowerTick?.setAttribute("opacity", A.toFixed(2));
    return;
  }
  let o = me(c * 1.05, 7.6, s), u = 291 - me(2.5, 3.8, s) - n * 1.8, d = 293 + a * me(15.5, 13.5, s), m = me(u + 1.8, (u + d) * 0.5, s * 0.85), h = 283 - o, v = 283 + o, f = me(u + n * 2, u - 3, s), b = d + me(4, 2.4, s), y = `M${h.toFixed(1)} ${m.toFixed(1)} Q283 ${f.toFixed(1)} ${v.toFixed(1)} ${m.toFixed(1)} Q283 ${b.toFixed(1)} ${h.toFixed(1)} ${m.toFixed(1)} Z`;
  e.mouthFill?.setAttribute("d", y), e.mouthFill?.setAttribute("opacity", W(a * 2.4, 0, 1).toFixed(2)), e.mouthStroke?.setAttribute("d", y);
  let w = W((a - 0.25) * 2, 0, 0.9), g = me(d, (u + d) * 0.54, 0.55);
  e.mouthTongue?.setAttribute(
    "d",
    `M${(283 - o * 0.58).toFixed(1)} ${(d - 1.2).toFixed(1)} Q283 ${(g - 3.5).toFixed(1)} ${(283 + o * 0.58).toFixed(1)} ${(d - 1.2).toFixed(1)} Q283 ${(b - 1.5).toFixed(1)} ${(283 - o * 0.58).toFixed(1)} ${(d - 1.2).toFixed(1)} Z`
  ), e.mouthTongue?.setAttribute("opacity", w.toFixed(2));
  let S = W((n - 0.45) * 1.8 * a * (1 - s), 0, 0.92);
  e.mouthTeeth?.setAttribute(
    "d",
    `M${(h + 3).toFixed(1)} ${(m + 0.5).toFixed(1)} Q283 ${(f + 0.5).toFixed(1)} ${(v - 3).toFixed(1)} ${(m + 0.5).toFixed(1)} L${(v - 4.5).toFixed(1)} ${(m + 3.8).toFixed(1)} Q283 ${(f + 4.4).toFixed(1)} ${(h + 4.5).toFixed(1)} ${(m + 3.8).toFixed(1)} Z`
  ), e.mouthTeeth?.setAttribute("opacity", S.toFixed(2)), e.mouthLowerTick?.setAttribute("opacity", "0");
}
function Ai(e, t) {
  e.bodyGroup?.setAttribute(
    "transform",
    `translate(${t.bodyX.toFixed(2)}, ${t.bodyY.toFixed(2)}) translate(282, 480) rotate(${t.bodyRot.toFixed(2)}) scale(1, ${t.breathScaleY.toFixed(4)}) translate(-282, -480)`
  ), e.neckCastShadow?.setAttribute("cx", (283 + t.headX * 0.72).toFixed(1)), e.neckCastShadow?.setAttribute("cy", (340 + t.headY * 0.65).toFixed(1)), e.headGroup?.setAttribute(
    "transform",
    `translate(${t.headX.toFixed(2)}, ${t.headY.toFixed(2)}) translate(282, 336) rotate(${t.headRot.toFixed(2)}) translate(-282, -336)`
  ), e.backCoreGroup?.setAttribute("transform", `translate(${(-t.turnX * 1.4).toFixed(2)}, ${(-t.turnY * 0.8).toFixed(2)})`), e.hairLGroup?.setAttribute(
    "transform",
    `translate(${(-t.turnX * 1.5).toFixed(2)}, ${(-t.turnY * 0.6).toFixed(2)}) translate(166, 194) rotate(${t.hairL.toFixed(2)}) translate(-166, -194)`
  ), e.hairRGroup?.setAttribute(
    "transform",
    `translate(${(-t.turnX * 1.5).toFixed(2)}, ${(-t.turnY * 0.6).toFixed(2)}) translate(398, 194) rotate(${t.hairR.toFixed(2)}) translate(-398, -194)`
  ), e.earsGroup?.setAttribute("transform", `translate(${(-t.turnX * 2.6).toFixed(2)}, ${(-t.turnY * 1).toFixed(2)})`), e.faceBaseGroup?.setAttribute("transform", `translate(${(t.turnX * 0.8).toFixed(2)}, ${(t.turnY * 0.6).toFixed(2)})`), e.featuresGroup?.setAttribute("transform", `translate(${(t.turnX * 3.5).toFixed(2)}, ${(t.turnY * 2.4).toFixed(2)})`), e.crownGroup?.setAttribute("transform", `translate(${(t.turnX * 1.1).toFixed(2)}, ${(t.turnY * 0.5).toFixed(2)})`), e.bangsGroup?.setAttribute(
    "transform",
    `translate(${(t.turnX * 4.4).toFixed(2)}, ${(t.turnY * 2.5 + t.bangsY).toFixed(2)}) translate(282, 126) rotate(${t.bangsSwing.toFixed(2)}) translate(-282, -126)`
  ), e.blushL?.setAttribute("opacity", t.blush.toFixed(2)), e.blushR?.setAttribute("opacity", t.blush.toFixed(2));
  let n = t.blush > 0.25 ? "#DC5C72" : "#7A7A80", r = me(0.44, 0.92, t.blush).toFixed(2);
  e.cheekHatchesL?.setAttribute("stroke", n), e.cheekHatchesR?.setAttribute("stroke", n), e.cheekHatchesL?.setAttribute("opacity", r), e.cheekHatchesR?.setAttribute("opacity", r), Mi(e, "L", t.eyeOpenL, t.eyeSmileL, t.gazeX, t.gazeY, t.pupilScale, t.sparkle), Mi(e, "R", t.eyeOpenR, t.eyeSmileR, t.gazeX, t.gazeY, t.pupilScale, t.sparkle), Pi(e, "L", t.browYL, t.browTiltL), Pi(e, "R", t.browYR, t.browTiltR), Hl(e, t.mouthOpen, t.mouthSmile, t.mouthWidth, t.mouthCat, t.mouthRound);
  let i = Math.sin(t.elapsed * 4.2) * 3.2;
  if (e.fxHeart?.setAttribute("transform", `translate(114, ${(116 + i).toFixed(1)}) scale(${t.fxHeart.toFixed(3)}) rotate(${(-8 + i * 1.2).toFixed(1)})`), e.fxHeart?.setAttribute("opacity", W(t.fxHeart, 0, 1).toFixed(2)), e.fxStar?.setAttribute("transform", `translate(456, ${(94 - i).toFixed(1)}) scale(${t.fxStar.toFixed(3)}) rotate(${(t.elapsed * 22).toFixed(1)})`), e.fxStar?.setAttribute("opacity", W(t.fxStar, 0, 1).toFixed(2)), e.fxBang?.setAttribute("transform", `translate(116, ${(108 + i * 0.7).toFixed(1)}) scale(${t.fxBang.toFixed(3)}) rotate(-12)`), e.fxBang?.setAttribute("opacity", W(t.fxBang, 0, 1).toFixed(2)), e.fxSleep?.setAttribute("opacity", W(t.fxSleep, 0, 1).toFixed(2)), t.fxSleep > 0.01) {
    let s = (l, p) => {
      if (!l) return;
      let a = Math.sin(p * Math.PI), c = Math.sin(p * Math.PI * 2) * 5 + p * 14, o = -p * 36;
      l.setAttribute("transform", `translate(${c.toFixed(1)}, ${o.toFixed(1)})`), l.setAttribute("opacity", a.toFixed(2));
    };
    s(e.sleepZ1, t.elapsed * 0.34 % 1), s(e.sleepZ2, (t.elapsed * 0.34 + 0.33) % 1), s(e.sleepZ3, (t.elapsed * 0.34 + 0.66) % 1);
  }
}
function Fe({ layer: e }) {
  return /* @__PURE__ */ M("image", { href: e.src, x: e.x, y: e.y, width: e.w, height: e.h, preserveAspectRatio: "none" });
}
function _i({ frame: e, pointerRef: t }) {
  let n = Yl(), r = Eo({
    bodyGroup: null,
    neckCastShadow: null,
    headGroup: null,
    backCoreGroup: null,
    hairLGroup: null,
    hairRGroup: null,
    earsGroup: null,
    faceBaseGroup: null,
    featuresGroup: null,
    crownGroup: null,
    bangsGroup: null,
    blushL: null,
    blushR: null,
    cheekHatchesL: null,
    cheekHatchesR: null,
    clipPathL: null,
    clipPathR: null,
    irisLWrap: null,
    irisRWrap: null,
    sparkleL: null,
    sparkleR: null,
    realUpperL: null,
    realUpperR: null,
    realLowerL: null,
    realLowerR: null,
    closedEyeL: null,
    closedEyeR: null,
    closedArcL: null,
    closedArcR: null,
    closedWingsL: null,
    closedWingsR: null,
    browL: null,
    browR: null,
    mouthFill: null,
    mouthTongue: null,
    mouthTeeth: null,
    mouthStroke: null,
    mouthLowerTick: null,
    fxHeart: null,
    fxStar: null,
    fxBang: null,
    fxSleep: null,
    sleepZ1: null,
    sleepZ2: null,
    sleepZ3: null
  }), i = Eo({
    springs: Wl(),
    lastElapsedMs: 0,
    elapsed: 0,
    prevClick: e.click,
    prevActivity: e.activity,
    clickMood: null,
    clickUntil: 0,
    lastActiveMs: Date.now(),
    localNap: !1,
    blinkTimer: 2.6,
    blinkPhase: 0,
    blinkVal: 1,
    doubleBlink: !1,
    microTimer: 2,
    microX: 0,
    microY: 0
  }), s = Eo(e);
  s.current = e, Fi(() => {
    let o = i.current, u = Date.now();
    if (e.activity !== o.prevActivity) {
      let d = o.prevActivity === "sleeping" || o.localNap;
      o.prevActivity = e.activity, e.activity !== "sleeping" && (o.lastActiveMs = u, o.localNap = !1), d && e.activity !== "sleeping" ? (o.springs.headY.impulse(-60), o.springs.headRot.impulse(26), o.springs.hairL.impulse(-18), o.springs.hairR.impulse(18)) : e.activity === "done" ? (o.springs.headY.impulse(-75), o.springs.bodyY.impulse(-22), o.springs.headRot.impulse(-24), o.springs.hairL.impulse(24), o.springs.hairR.impulse(-24)) : e.activity === "attention" ? (o.springs.headY.impulse(-82), o.springs.bodyY.impulse(-20), o.springs.hairL.impulse(-32), o.springs.hairR.impulse(32)) : e.activity === "thinking" && o.springs.headRot.impulse(-28);
    }
    if (e.click !== o.prevClick && (o.prevClick = e.click, o.lastActiveMs = u, e.click > 0 && e.motion === "full"))
      if (o.localNap)
        o.localNap = !1, o.clickMood = null, o.springs.headY.impulse(-62), o.springs.headRot.impulse(24), o.blinkPhase = 1;
      else {
        let d = $i[(e.click - 1) % $i.length];
        o.clickMood = d, o.clickUntil = u + zl, d === "wink" ? (o.springs.headRot.impulse(40), o.springs.headY.impulse(-32), o.springs.hairL.impulse(-22), o.springs.hairR.impulse(-16)) : d === "blush" ? (o.springs.headRot.impulse(-32), o.springs.headY.impulse(28), o.springs.hairL.impulse(20), o.springs.hairR.impulse(16)) : d === "surprise" ? (o.springs.headY.impulse(-88), o.springs.bodyY.impulse(-22), o.springs.hairL.impulse(-36), o.springs.hairR.impulse(36), o.springs.bangsY.impulse(-38)) : (o.springs.headY.impulse(-75), o.springs.bodyY.impulse(-24), o.springs.headRot.impulse(-26), o.springs.hairL.impulse(26), o.springs.hairR.impulse(-26));
      }
  }, [e.activity, e.click, e.motion]), Vl(() => {
    if (e.running && e.motion === "full") return;
    let o = Nn[e.activity] ?? Nn.idle;
    Ai(r.current, {
      bodyX: 0,
      bodyY: 0,
      bodyRot: o.headRot * 0.25,
      breathScaleY: 1,
      headX: 0,
      headY: o.headY,
      headRot: o.headRot,
      turnX: o.turnBiasX,
      turnY: o.turnBiasY,
      hairL: -o.headRot * 0.45,
      hairR: -o.headRot * 0.45,
      bangsSwing: 0,
      bangsY: 0,
      gazeX: o.turnBiasX * 5.5,
      gazeY: o.turnBiasY * 4,
      pupilScale: o.pupilScale,
      eyeOpenL: o.eyeOpenL,
      eyeOpenR: o.eyeOpenR,
      eyeSmileL: o.eyeSmileL,
      eyeSmileR: o.eyeSmileR,
      browYL: o.browYL,
      browYR: o.browYR,
      browTiltL: o.browTiltL,
      browTiltR: o.browTiltR,
      blush: o.blush,
      sparkle: o.sparkle,
      mouthOpen: o.mouthOpen,
      mouthSmile: o.mouthSmile,
      mouthWidth: o.mouthWidth,
      mouthCat: o.mouthCat,
      mouthRound: o.mouthRound,
      fxHeart: o.fx === "heart" ? 1 : 0,
      fxStar: o.fx === "star" ? 1 : 0,
      fxBang: o.fx === "bang" ? 1 : 0,
      fxSleep: o.fx === "sleep" ? 1 : 0,
      elapsed: 0.4
    });
  }, [e.activity, e.motion, e.running]), Fi(() => {
    if (!e.running || e.motion !== "full") return;
    let o = i.current;
    return o.lastElapsedMs = 0, We((u) => {
      let d = o.lastElapsedMs === 0 ? 0.016666666666666666 : W((u - o.lastElapsedMs) / 1e3, 1e-3, 0.033);
      o.lastElapsedMs = u, o.elapsed += d;
      let m = s.current, h = Date.now(), v = t?.current;
      v && v.lastMove > o.lastActiveMs && (o.lastActiveMs = v.lastMove, o.localNap && (o.localNap = !1, o.springs.headY.impulse(-58), o.springs.headRot.impulse(22))), o.clickMood && h >= o.clickUntil && (o.clickMood = null);
      let f = 0;
      if (m.activity === "idle" && !o.clickMood) {
        let pe = h - o.lastActiveMs;
        pe >= Lo ? o.localNap = !0 : pe > Lo - Fo && (f = W((pe - (Lo - Fo)) / Fo, 0, 1));
      } else
        o.localNap = !1;
      let b = o.clickMood ?? (o.localNap ? "sleeping" : m.activity), y = Nn[b] ?? Nn.idle, w = b === "sleeping", g = o.springs, S = o.elapsed, x = Math.sin(w ? S * 1.12 : S * 1.52), $ = Math.sin(S * 0.72);
      o.microTimer -= d, o.microTimer <= 0 && (o.microTimer = 1.8 + Math.random() * 2.8, Math.random() < 0.44 ? (o.microX = 0, o.microY = 0) : (o.microX = (Math.random() - 0.5) * 0.48, o.microY = (Math.random() - 0.5) * 0.3)), o.blinkTimer -= d, o.blinkTimer <= 0 && o.blinkPhase === 0 && !w && (o.blinkTimer = 2.8 + Math.random() * 3.4, o.blinkPhase = 1, o.doubleBlink = Math.random() < 0.22), o.blinkPhase === 1 ? (o.blinkVal -= d * 16, o.blinkVal <= 0 && (o.blinkVal = 0, o.blinkPhase = 2)) : o.blinkPhase === 2 && (o.blinkVal += d * 9.2, o.blinkVal >= 1 && (o.blinkVal = 1, o.blinkPhase = 0, o.doubleBlink && (o.doubleBlink = !1, o.blinkTimer = 0.11)));
      let L = !w && !!(v && v.active && h - v.lastMove < 4500), E = w ? y.turnBiasX : W((L && v ? v.nx * 0.88 : o.microX * 0.55) + y.turnBiasX, -1, 1), A = w ? y.turnBiasY : W((L && v ? v.ny * 0.82 : o.microY * 0.45) + y.turnBiasY, -1, 1), I = 0, P = 0, N = 0, B = 0, R = 0;
      if (b === "speaking") {
        let pe = m.rate > 0 ? W(0.85 + m.rate / 55, 0.85, 1.45) : 1, pt = Math.max(
          0,
          Math.sin(S * 12 * pe) * 0.55 + Math.sin(S * 19.4 * pe) * 0.32 + Math.sin(S * 6.6 * pe) * 0.25 + 0.18
        );
        I = W(pt * 0.72, 0.04, 0.78), P = Math.sin(S * 8.2 * pe) * 0.16, N = W(0.25 + Math.sin(S * 5.8 * pe) * 0.35, 0, 0.75), B = Math.sin(S * 2.4) * 2.2, R = Math.sin(S * 4.8) * 1.8;
      }
      let O = w ? x * 2.5 : 0, z = w ? Math.sin(S * 0.56) * 1.4 : 0, V = w ? 0 : Math.sin(S * 0.92) * 1.05;
      g.headRot.t = y.headRot + (w ? z : E * 5.2) + V + B - f * 3.4, g.headX.t = (w ? -1.8 : E * 5.2) + $ * 0.8, g.headY.t = y.headY + (w ? O : A * 4.2 - x * 1.5) + R + f * 4.4, g.turnX.t = E, g.turnY.t = A + f * 0.22, g.bodyRot.t = g.headRot.t * 0.26 + V * 0.22, g.bodyX.t = g.headX.t * 0.24, g.bodyY.t = g.headY.t * 0.18 - x * (w ? 2.3 : 1.6), g.gazeX.t = E * 6.4, g.gazeY.t = A * 4.2, g.pupilScale.t = y.pupilScale;
      let H = g.headRot.step(d), ce = g.headX.step(d), ge = g.headY.step(d), ne = g.turnX.step(d), be = g.turnY.step(d), de = g.bodyRot.step(d), ue = g.bodyX.step(d), Re = g.bodyY.step(d), Ce = g.gazeX.step(d), Xe = g.gazeY.step(d), Ke = g.pupilScale.step(d), st = -H * 0.5, xt = -g.headRot.vel * 0.082 - g.headX.vel * 0.055, Se = w ? Math.sin(S * 1.12) * 0.35 : Math.sin(S * 1.9) * 0.52;
      g.hairL.t = W(st + xt + Se, -8, 8), g.hairR.t = W(st + xt - Se * 0.7, -8, 8);
      let ye = g.hairL.step(d), _e = g.hairR.step(d);
      g.bangsSwing.t = W(-H * 0.2 - g.headRot.vel * 0.032, -3.2, 3.2), g.bangsY.t = W(-g.headY.vel * 0.022, -3.2, 3.2);
      let Me = g.bangsSwing.step(d), yt = g.bangsY.step(d);
      g.eyeOpenL.t = y.eyeOpenL * (1 - f * 0.65), g.eyeOpenR.t = y.eyeOpenR * (1 - f * 0.65), g.eyeSmileL.t = y.eyeSmileL, g.eyeSmileR.t = y.eyeSmileR, g.browYL.t = y.browYL - A * 2 + f * 2.2, g.browYR.t = y.browYR - A * 2 + f * 2.2, g.browTiltL.t = y.browTiltL + f * 0.16, g.browTiltR.t = y.browTiltR + f * 0.16, g.blush.t = y.blush, g.sparkle.t = y.sparkle;
      let vt = w ? 0.08 + (x * 0.5 + 0.5) * 0.12 : y.mouthOpen;
      g.mouthOpen.t = b === "speaking" ? I : vt, g.mouthSmile.t = y.mouthSmile, g.mouthWidth.t = y.mouthWidth + P, g.mouthCat.t = y.mouthCat, g.mouthRound.t = b === "speaking" ? N : y.mouthRound;
      let Ue = g.eyeOpenL.step(d) * (y.eyeOpenL > 0.2 ? o.blinkVal : 1), At = g.eyeOpenR.step(d) * (y.eyeOpenR > 0.2 ? o.blinkVal : 1), lt = g.eyeSmileL.step(d), je = g.eyeSmileR.step(d), Te = g.browYL.step(d), Qt = g.browYR.step(d), _t = g.browTiltL.step(d), _ = g.browTiltR.step(d), oe = W(g.blush.step(d), 0, 1), Ve = W(g.sparkle.step(d), 0, 1), ct = g.mouthOpen.step(d), Xt = g.mouthSmile.step(d), F = g.mouthWidth.step(d), j = g.mouthCat.step(d), he = g.mouthRound.step(d);
      g.fxHeart.t = y.fx === "heart" ? 1 : 0, g.fxStar.t = y.fx === "star" ? 1 : 0, g.fxBang.t = y.fx === "bang" ? 1 : 0, g.fxSleep.t = y.fx === "sleep" ? 1 : 0;
      let ze = Math.max(0, g.fxHeart.step(d)), Ee = Math.max(0, g.fxStar.step(d)), Z = Math.max(0, g.fxBang.step(d)), fe = W(g.fxSleep.step(d), 0, 1);
      return Ai(r.current, {
        bodyX: ue,
        bodyY: Re,
        bodyRot: de,
        breathScaleY: 1 + x * (w ? 0.011 : 7e-3),
        headX: ce,
        headY: ge,
        headRot: H,
        turnX: ne,
        turnY: be,
        hairL: ye,
        hairR: _e,
        bangsSwing: Me,
        bangsY: yt,
        gazeX: Ce,
        gazeY: Xe,
        pupilScale: Ke,
        eyeOpenL: Ue,
        eyeOpenR: At,
        eyeSmileL: lt,
        eyeSmileR: je,
        browYL: Te,
        browYR: Qt,
        browTiltL: _t,
        browTiltR: _,
        blush: oe,
        sparkle: Ve,
        mouthOpen: ct,
        mouthSmile: Xt,
        mouthWidth: F,
        mouthCat: j,
        mouthRound: he,
        fxHeart: ze,
        fxStar: Ee,
        fxBang: Z,
        fxSleep: fe,
        elapsed: S
      }), !0;
    }, { loop: !0 });
  }, [e.motion, e.running, t]);
  let l = n + "-clip-l", p = n + "-clip-r", a = n + "-blush", c = n + "-neck";
  return /* @__PURE__ */ se("svg", { className: "bl-companion-live2d", viewBox: "48 4 468 454", preserveAspectRatio: "xMidYMax slice", "aria-hidden": "true", children: [
    /* @__PURE__ */ se("defs", { children: [
      /* @__PURE__ */ M("clipPath", { id: l, children: /* @__PURE__ */ M("path", { ref: (o) => {
        r.current.clipPathL = o;
      }, d: "M196 218 Q232 194 256 218 Q232 248 196 218 Z" }) }),
      /* @__PURE__ */ M("clipPath", { id: p, children: /* @__PURE__ */ M("path", { ref: (o) => {
        r.current.clipPathR = o;
      }, d: "M308 218 Q332 194 368 218 Q332 248 308 218 Z" }) }),
      /* @__PURE__ */ se("radialGradient", { id: a, cx: "50%", cy: "50%", r: "50%", children: [
        /* @__PURE__ */ M("stop", { offset: "0%", stopColor: "#FF6F88", stopOpacity: "0.62" }),
        /* @__PURE__ */ M("stop", { offset: "62%", stopColor: "#FF8CA0", stopOpacity: "0.28" }),
        /* @__PURE__ */ M("stop", { offset: "100%", stopColor: "#FF8CA0", stopOpacity: "0" })
      ] }),
      /* @__PURE__ */ se("radialGradient", { id: c, cx: "50%", cy: "15%", r: "65%", children: [
        /* @__PURE__ */ M("stop", { offset: "0%", stopColor: "#151518", stopOpacity: "0.20" }),
        /* @__PURE__ */ M("stop", { offset: "100%", stopColor: "#151518", stopOpacity: "0" })
      ] })
    ] }),
    /* @__PURE__ */ se("g", { ref: (o) => {
      r.current.bodyGroup = o;
    }, children: [
      /* @__PURE__ */ M(Fe, { layer: K.body }),
      /* @__PURE__ */ M("ellipse", { ref: (o) => {
        r.current.neckCastShadow = o;
      }, cx: "283", cy: "340", rx: "34", ry: "18", fill: `url(#${c})`, opacity: "0.52" })
    ] }),
    /* @__PURE__ */ se("g", { ref: (o) => {
      r.current.headGroup = o;
    }, children: [
      /* @__PURE__ */ M("g", { ref: (o) => {
        r.current.backCoreGroup = o;
      }, children: /* @__PURE__ */ M(Fe, { layer: K.backCore }) }),
      /* @__PURE__ */ M("g", { ref: (o) => {
        r.current.hairLGroup = o;
      }, children: /* @__PURE__ */ M(Fe, { layer: K.hairL }) }),
      /* @__PURE__ */ M("g", { ref: (o) => {
        r.current.hairRGroup = o;
      }, children: /* @__PURE__ */ M(Fe, { layer: K.hairR }) }),
      /* @__PURE__ */ se("g", { ref: (o) => {
        r.current.earsGroup = o;
      }, children: [
        /* @__PURE__ */ M(Fe, { layer: K.earL }),
        /* @__PURE__ */ M(Fe, { layer: K.earR })
      ] }),
      /* @__PURE__ */ M("g", { ref: (o) => {
        r.current.faceBaseGroup = o;
      }, children: /* @__PURE__ */ M(Fe, { layer: K.faceClean }) }),
      /* @__PURE__ */ se("g", { ref: (o) => {
        r.current.featuresGroup = o;
      }, children: [
        /* @__PURE__ */ se("g", { children: [
          /* @__PURE__ */ M("ellipse", { ref: (o) => {
            r.current.blushL = o;
          }, cx: "226", cy: "256", rx: "23", ry: "13", fill: `url(#${a})`, opacity: "0" }),
          /* @__PURE__ */ M("ellipse", { ref: (o) => {
            r.current.blushR = o;
          }, cx: "339", cy: "256", rx: "23", ry: "13", fill: `url(#${a})`, opacity: "0" }),
          /* @__PURE__ */ se("g", { ref: (o) => {
            r.current.cheekHatchesL = o;
          }, stroke: "#7A7A80", strokeWidth: "1.65", strokeLinecap: "round", opacity: "0.46", children: [
            /* @__PURE__ */ M("line", { x1: "217", y1: "261", x2: "223", y2: "253" }),
            /* @__PURE__ */ M("line", { x1: "224", y1: "261", x2: "230", y2: "253" }),
            /* @__PURE__ */ M("line", { x1: "231", y1: "261", x2: "237", y2: "253" }),
            /* @__PURE__ */ M("line", { x1: "238", y1: "260", x2: "243", y2: "254" })
          ] }),
          /* @__PURE__ */ se("g", { ref: (o) => {
            r.current.cheekHatchesR = o;
          }, stroke: "#7A7A80", strokeWidth: "1.65", strokeLinecap: "round", opacity: "0.46", children: [
            /* @__PURE__ */ M("line", { x1: "326", y1: "260", x2: "332", y2: "252" }),
            /* @__PURE__ */ M("line", { x1: "333", y1: "260", x2: "339", y2: "252" }),
            /* @__PURE__ */ M("line", { x1: "340", y1: "260", x2: "346", y2: "252" }),
            /* @__PURE__ */ M("line", { x1: "347", y1: "259", x2: "352", y2: "253" })
          ] })
        ] }),
        /* @__PURE__ */ se("g", { children: [
          /* @__PURE__ */ se("g", { clipPath: `url(#${l})`, children: [
            /* @__PURE__ */ M("rect", { x: "190", y: "192", width: "76", height: "60", fill: "#FFFFFF" }),
            /* @__PURE__ */ se("g", { ref: (o) => {
              r.current.irisLWrap = o;
            }, children: [
              /* @__PURE__ */ M(Fe, { layer: K.irisL }),
              /* @__PURE__ */ M("circle", { ref: (o) => {
                r.current.sparkleL = o;
              }, cx: "241", cy: "216", r: "2.1", fill: "#FFFFFF", opacity: "0" })
            ] })
          ] }),
          /* @__PURE__ */ M("g", { ref: (o) => {
            r.current.realLowerL = o;
          }, children: /* @__PURE__ */ M(Fe, { layer: K.lashLowerL }) }),
          /* @__PURE__ */ M("g", { ref: (o) => {
            r.current.realUpperL = o;
          }, children: /* @__PURE__ */ M(Fe, { layer: K.lashUpperL }) }),
          /* @__PURE__ */ se("g", { ref: (o) => {
            r.current.closedEyeL = o;
          }, opacity: "0", children: [
            /* @__PURE__ */ M("path", { ref: (o) => {
              r.current.closedArcL = o;
            }, fill: "none", stroke: "#121215", strokeWidth: "3.6", strokeLinecap: "round" }),
            /* @__PURE__ */ M("path", { ref: (o) => {
              r.current.closedWingsL = o;
            }, fill: "none", stroke: "#121215", strokeWidth: "2.0", strokeLinecap: "round" })
          ] })
        ] }),
        /* @__PURE__ */ se("g", { children: [
          /* @__PURE__ */ se("g", { clipPath: `url(#${p})`, children: [
            /* @__PURE__ */ M("rect", { x: "298", y: "192", width: "76", height: "60", fill: "#FFFFFF" }),
            /* @__PURE__ */ se("g", { ref: (o) => {
              r.current.irisRWrap = o;
            }, children: [
              /* @__PURE__ */ M(Fe, { layer: K.irisR }),
              /* @__PURE__ */ M("circle", { ref: (o) => {
                r.current.sparkleR = o;
              }, cx: "341", cy: "216", r: "2.1", fill: "#FFFFFF", opacity: "0" })
            ] })
          ] }),
          /* @__PURE__ */ M("g", { ref: (o) => {
            r.current.realLowerR = o;
          }, children: /* @__PURE__ */ M(Fe, { layer: K.lashLowerR }) }),
          /* @__PURE__ */ M("g", { ref: (o) => {
            r.current.realUpperR = o;
          }, children: /* @__PURE__ */ M(Fe, { layer: K.lashUpperR }) }),
          /* @__PURE__ */ se("g", { ref: (o) => {
            r.current.closedEyeR = o;
          }, opacity: "0", children: [
            /* @__PURE__ */ M("path", { ref: (o) => {
              r.current.closedArcR = o;
            }, fill: "none", stroke: "#121215", strokeWidth: "3.6", strokeLinecap: "round" }),
            /* @__PURE__ */ M("path", { ref: (o) => {
              r.current.closedWingsR = o;
            }, fill: "none", stroke: "#121215", strokeWidth: "2.0", strokeLinecap: "round" })
          ] })
        ] }),
        /* @__PURE__ */ se("g", { children: [
          /* @__PURE__ */ M("path", { ref: (o) => {
            r.current.mouthFill = o;
          }, fill: "#E37B8B", opacity: "0" }),
          /* @__PURE__ */ M("path", { ref: (o) => {
            r.current.mouthTongue = o;
          }, fill: "#F4A5B0", opacity: "0" }),
          /* @__PURE__ */ M("path", { ref: (o) => {
            r.current.mouthTeeth = o;
          }, fill: "#FFFFFF", opacity: "0" }),
          /* @__PURE__ */ M("path", { ref: (o) => {
            r.current.mouthStroke = o;
          }, fill: "none", stroke: "#151518", strokeWidth: "2.3", strokeLinecap: "round", strokeLinejoin: "round", d: "M267.5 290.0 Q283 291.7 298.5 290.0" }),
          /* @__PURE__ */ M("path", { ref: (o) => {
            r.current.mouthLowerTick = o;
          }, fill: "none", stroke: "#151518", strokeWidth: "1.8", strokeLinecap: "round", d: "M279.5 302.2 Q283 303.1 286.5 302.2" })
        ] }),
        /* @__PURE__ */ M("path", { ref: (o) => {
          r.current.browL = o;
        }, fill: "none", stroke: "#151518", strokeWidth: "4.0", strokeLinecap: "round", d: "M204 186 Q228 182.8 250 186" }),
        /* @__PURE__ */ M("path", { ref: (o) => {
          r.current.browR = o;
        }, fill: "none", stroke: "#151518", strokeWidth: "4.0", strokeLinecap: "round", d: "M313 186 Q337 182.8 359 186" })
      ] }),
      /* @__PURE__ */ M("g", { ref: (o) => {
        r.current.crownGroup = o;
      }, children: /* @__PURE__ */ M(Fe, { layer: K.crownHair }) }),
      /* @__PURE__ */ M("g", { ref: (o) => {
        r.current.bangsGroup = o;
      }, children: /* @__PURE__ */ M(Fe, { layer: K.frontBangs }) })
    ] }),
    /* @__PURE__ */ se("g", { pointerEvents: "none", children: [
      /* @__PURE__ */ M("g", { ref: (o) => {
        r.current.fxHeart = o;
      }, transform: "translate(114, 116) scale(0)", opacity: "0", children: /* @__PURE__ */ M(
        "path",
        {
          d: "M0 7 C-12 -2 -16 -14 -7 -19 C-2 -21 0 -15 0 -13 C0 -15 2 -21 7 -19 C16 -14 12 -2 0 7 Z",
          fill: "#FF6F88",
          stroke: "#151518",
          strokeWidth: "2.2",
          strokeLinejoin: "round"
        }
      ) }),
      /* @__PURE__ */ M("g", { ref: (o) => {
        r.current.fxStar = o;
      }, transform: "translate(456, 94) scale(0)", opacity: "0", children: /* @__PURE__ */ M(
        "path",
        {
          d: "M0 -17 L4 -4 L17 0 L4 4 L0 17 L-4 4 L-17 0 L-4 -4 Z",
          fill: "#3B63EB",
          stroke: "#151518",
          strokeWidth: "1.8",
          strokeLinejoin: "round"
        }
      ) }),
      /* @__PURE__ */ se("g", { ref: (o) => {
        r.current.fxBang = o;
      }, transform: "translate(116, 108) scale(0)", opacity: "0", children: [
        /* @__PURE__ */ M("path", { d: "M-2 -18 L4 -18 L2 1 L-1 1 Z", fill: "#2347C6", stroke: "#151518", strokeWidth: "1.6", strokeLinejoin: "round" }),
        /* @__PURE__ */ M("circle", { cx: "0.6", cy: "8.5", r: "3", fill: "#2347C6", stroke: "#151518", strokeWidth: "1.5" })
      ] }),
      /* @__PURE__ */ se("g", { ref: (o) => {
        r.current.fxSleep = o;
      }, opacity: "0", children: [
        /* @__PURE__ */ M("text", { ref: (o) => {
          r.current.sleepZ1 = o;
        }, x: "434", y: "140", fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: "600", fontSize: "22", fill: "#2347C6", children: "z" }),
        /* @__PURE__ */ M("text", { ref: (o) => {
          r.current.sleepZ2 = o;
        }, x: "454", y: "106", fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: "600", fontSize: "30", fill: "#2347C6", children: "Z" }),
        /* @__PURE__ */ M("text", { ref: (o) => {
          r.current.sleepZ3 = o;
        }, x: "476", y: "76", fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: "600", fontSize: "18", fill: "#2347C6", children: "z" })
      ] })
    ] })
  ] });
}

// src/features/companion/style.ts
var Bn = pi + `
.bl-companion-avatar,.bl-companion-pane{--bl-companion-paper:light-dark(#FBFAF7,#E9E5DB);--bl-companion-ink:#151515;--bl-companion-blue:light-dark(${re.paper.primary},${re.ink.primary});--bl-companion-accent:light-dark(${re.paper.primary},#2448C4);color:var(--theme-foreground)}
.bl-companion-avatar{position:fixed;z-index:20;top:var(--bl-companion-top);left:var(--bl-companion-horizontal);-webkit-app-region:no-drag;width:max-content;padding:0;background:none;border:0;border-radius:${C.card}px;cursor:pointer}
.bl-companion-avatar-top{display:grid;justify-items:center;min-width:52px;transform:translateX(-50%)}
.bl-companion-ring-wrap{position:relative;width:52px;height:52px;display:grid;place-items:center}
.bl-companion-ring{position:absolute;inset:0;width:52px;height:52px;pointer-events:none}
.bl-companion-ring circle{fill:none;stroke:var(--bl-companion-blue);stroke-width:1.5;stroke-dasharray:18 8 4 8;transform-origin:center;opacity:.45}
.bl-companion-avatar-top.bl-companion-is-thinking .bl-companion-ring circle{opacity:.9}
.bl-companion-avatar-top.bl-companion-full.bl-companion-is-thinking .bl-companion-ring circle{animation:bl-companion-ring-spin 4.5s linear infinite}
.bl-companion-avatar-top.bl-companion-is-speaking .bl-companion-ring circle{opacity:.95;stroke-dasharray:none}
.bl-companion-avatar-top.bl-companion-full.bl-companion-is-speaking .bl-companion-ring circle{animation:bl-companion-ring-pulse 1.4s ease-in-out infinite}
.bl-companion-avatar-top.bl-companion-is-done .bl-companion-ring circle{opacity:.9;stroke:#4caf50;stroke-dasharray:none}
.bl-companion-avatar-top.bl-companion-is-sleeping .bl-companion-ring circle{opacity:.2}
.bl-companion-avatar-top:hover .bl-companion-portrait{box-shadow:0 3px 10px color-mix(in srgb,var(--bl-companion-blue) 22%,transparent)}
.bl-companion-avatar-composer{display:flex;flex-direction:row-reverse;align-items:center;gap:6px;transform:translateX(-100%)}
.bl-companion-avatar-composer>.bl-companion-portrait{width:${40}px;height:${40}px}
.bl-companion-avatar-composer>.bl-companion-avatar-caption{margin-top:0}
.bl-companion-avatar-composer.bl-companion-full.bl-companion-swing{animation:bl-companion-swing 600ms ease-in-out}
.bl-companion-avatar:focus-visible{outline:2px solid var(--dt-ring);outline-offset:4px}
.bl-companion-portrait{position:relative;width:44px;height:44px;border:1px solid var(--theme-foreground);border-radius:${C.round};background:var(--bl-companion-paper)}
.bl-companion-avatar-caption{position:relative;margin-top:-4px;height:18px;max-width:min(180px,50vw);padding-inline:8px;border-radius:${C.pill}px;background:light-dark(rgba(21,21,21,.72),rgba(236,233,226,.86));color:light-dark(white,#151515);font-size:11px;line-height:18px}
.bl-companion-avatar-caption>span:first-child{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bl-companion-avatar-caption>.bl-companion-dot{position:absolute;right:0;bottom:0}
.bl-companion-dot{display:inline-block;flex:0 0 6px;width:6px;height:6px;border-radius:${C.round};background:#4caf50}
.bl-companion-dot-active{background:var(--bl-companion-blue)}
.bl-companion-full .bl-companion-dot-active{animation:bl-companion-pulse 1.8s ease-in-out infinite}
.bl-companion-dot-attention{background:var(--dt-destructive)}
.bl-companion-dot-dim{background:#8a8883}
.bl-companion-pane{height:100%;min-height:0;overflow:auto;display:grid;align-content:start;justify-items:center;gap:9px;padding:14px;background:light-dark(#F1EFE9,#101114)}
.bl-companion-hero{width:100%;max-width:360px;display:grid;justify-items:center;gap:4px}
.bl-companion-stage{position:relative;width:100%;max-width:360px;overflow:hidden;isolation:isolate;border-radius:${C.card}px;border:1px solid light-dark(var(--dt-border),#3D4F7A);--bl-companion-grid:light-dark(color-mix(in srgb,${re.paper.pencil} 14%,transparent),rgba(43,84,214,.14));background:linear-gradient(to right,var(--bl-companion-grid) 1px,transparent 1px),linear-gradient(to bottom,var(--bl-companion-grid) 1px,transparent 1px),light-dark(#FBFAF7,#BCC3D2);background-size:16px 16px;box-shadow:light-dark(none,inset 0 0 24px rgba(17,18,20,.32))}
.bl-companion-fig{position:absolute;z-index:2;inset:9px auto auto 10px;color:light-dark(${re.paper.mutedForeground},#2C3D6B);font:500 9.5px/1 var(--dt-font-mono,monospace);letter-spacing:.08em;pointer-events:none}
.bl-companion-vc{position:absolute;z-index:2;width:10px;height:10px;border-color:color-mix(in srgb,var(--bl-companion-blue) 45%,transparent);border-style:solid;pointer-events:none}
.bl-companion-vc-bl{left:8px;bottom:8px;border-width:0 0 1.5px 1.5px;border-bottom-left-radius:${C.control}px}
.bl-companion-vc-br{right:8px;bottom:8px;border-width:0 1.5px 1.5px 0;border-bottom-right-radius:${C.control}px}
.bl-companion-live2d{position:absolute;inset:0;width:100%;height:100%;display:block;filter:light-dark(none,brightness(.95) contrast(1.03))}
.bl-companion-name{margin:2px 0 0;max-width:100%;overflow-wrap:anywhere;font:italic 24px/1.1 "Blueline Serif",Georgia,serif}
.bl-companion-status{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--ui-text-secondary)}
.bl-companion-info{width:100%;max-width:360px;display:grid;gap:8px;font-size:12px}
.bl-companion-card{display:grid;gap:6px;padding:10px 11px;border-radius:${C.card}px;border:1px solid var(--dt-border);background:light-dark(rgba(255,255,255,.68),rgba(255,255,255,.03))}
.bl-companion-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.bl-companion-card-title{font-size:11.5px;font-weight:600;color:var(--ui-text-secondary)}
.bl-companion-card-idx{font:500 9.5px/1 var(--dt-font-mono,monospace);letter-spacing:.06em;color:color-mix(in srgb,var(--bl-companion-blue) 78%,transparent)}
.bl-companion-card-pct{font:600 13px/1 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums;color:var(--bl-companion-blue)}
.bl-companion-card-sub{font:11.5px/1.45 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums;color:var(--ui-text-secondary);overflow-wrap:anywhere}
.bl-companion-ctx-grid{display:grid;grid-template-columns:30px minmax(0,1fr);gap:10px;align-items:stretch}
.bl-companion-progress{display:flex;align-items:stretch;justify-content:center;padding-right:6px;border-right:1px dashed color-mix(in srgb,var(--dt-border) 82%,transparent)}
.bl-companion-progress>svg{height:100%;width:22px}
.bl-companion-ctx-col{min-width:0;display:grid;gap:5px}
.bl-companion-ov-list{display:grid;gap:2px}
.bl-companion-ov-row{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:4px 5px;margin:0 -5px;border:0;border-radius:${C.control}px;background:transparent;color:var(--theme-foreground);font-size:12px;text-align:left;cursor:pointer;transition:background 140ms ease}
.bl-companion-ov-row:hover:not(:disabled){background:color-mix(in srgb,var(--bl-companion-blue) 7%,transparent)}
.bl-companion-ov-row:disabled{cursor:default;opacity:.76}
.bl-companion-ov-row:focus-visible{outline:2px solid var(--dt-ring);outline-offset:1px}
.bl-companion-ov-left{display:inline-flex;align-items:center;gap:7px;min-width:0}
.bl-companion-ov-icon{flex:0 0 auto;color:var(--ui-text-secondary)}
.bl-companion-ov-stat{display:inline-flex;align-items:center;gap:5px;font:600 11px/1 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums}
.bl-companion-diff-add{color:light-dark(#2c7a42,#73d18d)}
.bl-companion-diff-del{color:light-dark(#c73e3a,#f27470)}
.bl-companion-ov-count{color:var(--ui-text-secondary);font-weight:500}
.bl-companion-ov-drawer{padding:4px 0 2px 2px;border-top:1px dashed color-mix(in srgb,var(--dt-border) 75%,transparent)}
.bl-companion-head-btn{display:inline-flex;align-items:center;gap:4px;padding:1px 4px;margin:-1px -4px;border:0;border-radius:${C.control}px;background:transparent;color:inherit;font:inherit;cursor:pointer}
.bl-companion-head-btn:hover{background:color-mix(in srgb,var(--bl-companion-blue) 8%,transparent)}
.bl-companion-head-btn:focus-visible{outline:2px solid var(--dt-ring);outline-offset:1px}
.bl-companion-chevron{flex:0 0 auto;color:var(--ui-text-secondary);transition:transform 160ms ease}
.bl-companion-chevron-open{transform:rotate(180deg)}
.bl-companion-ctx-summary{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font:11.5px/1.3 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums}
.bl-companion-ctx-used{font-weight:600;color:var(--theme-foreground)}
.bl-companion-ctx-cap{font-size:11px;color:var(--ui-text-secondary)}
.bl-companion-breakdown{display:grid;gap:3.5px;padding-top:3px;font:11px/1.35 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums}
.bl-companion-bd-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:7px}
.bl-companion-bd-row-sep{margin-top:3px;padding-top:6px;border-top:1px dashed color-mix(in srgb,var(--dt-border) 82%,transparent)}
.bl-companion-bd-dot{width:8px;height:8px;border-radius:${C.tubeMouth}px}
.bl-companion-bd-dot-free{background:color-mix(in srgb,var(--dt-border) 95%,transparent)}
.bl-companion-bd-label{color:var(--theme-foreground);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-companion-bd-muted{color:var(--ui-text-secondary)}
.bl-companion-bd-pct{min-width:38px;text-align:right;color:var(--theme-foreground)}
.bl-companion-bd-pct-muted{color:var(--ui-text-secondary)}
.bl-companion-bd-files{display:grid;gap:5px;margin-top:2px;padding-top:5px;border-top:1px dashed color-mix(in srgb,var(--dt-border) 72%,transparent)}
.bl-companion-bd-file-toggle{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;padding:0;border:0;background:transparent;color:var(--ui-text-secondary);font:11px/1.4 var(--dt-font-mono,monospace);cursor:pointer}
.bl-companion-bd-file-toggle:hover{color:var(--bl-companion-blue)}
.bl-companion-bd-file-toggle-left{display:inline-flex;align-items:center;gap:4px}
.bl-companion-bd-subhead{font-size:10px;color:var(--ui-text-secondary)}
.bl-companion-ctx-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding-top:6px;border-top:1px dashed color-mix(in srgb,var(--dt-border) 82%,transparent)}
.bl-companion-compress{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:${C.pill}px;border:1px solid color-mix(in srgb,var(--bl-companion-blue) 40%,var(--dt-border));background:color-mix(in srgb,var(--bl-companion-blue) 7%,transparent);color:var(--bl-companion-blue);font:600 10.5px/1.35 var(--dt-font-mono,monospace);cursor:pointer;transition:background 140ms ease,border-color 140ms ease,opacity 140ms ease}
.bl-companion-compress:hover:not(:disabled){border-color:var(--bl-companion-blue);background:color-mix(in srgb,var(--bl-companion-blue) 13%,transparent)}
.bl-companion-compress:disabled{opacity:.48;cursor:default}
.bl-companion-compress-urgent{border-color:var(--dt-destructive);color:var(--dt-destructive);background:color-mix(in srgb,var(--dt-destructive) 10%,transparent)}
.bl-companion-compress:focus-visible{outline:2px solid var(--dt-ring);outline-offset:2px}
.bl-companion-compress-note{margin-right:auto;font:10.5px/1.3 var(--dt-font-mono,monospace);color:var(--ui-text-secondary)}
.bl-companion-run-list{display:grid;gap:5px;margin:0;padding:0;list-style:none}
.bl-companion-run-item{display:flex;align-items:center;gap:6px;min-width:0;font:11px/1.4 var(--dt-font-mono,monospace)}
.bl-companion-run-text{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--theme-foreground)}
.bl-companion-run-meta{flex:0 0 auto;font-size:10px;color:var(--ui-text-secondary)}
.bl-companion-kind-output{background:color-mix(in srgb,var(--bl-companion-blue) 12%,transparent);color:var(--bl-companion-blue)}
.bl-companion-spinner{width:12px;height:12px;border-radius:${C.round};border:1.5px solid color-mix(in srgb,var(--bl-companion-blue) 22%,transparent);border-top-color:var(--bl-companion-blue);animation:bl-companion-ring-spin .75s linear infinite}
.bl-companion-skeleton{display:grid;gap:7px;padding:2px 0}
.bl-companion-shimmer{display:block;border-radius:${C.pill}px;background:linear-gradient(90deg,color-mix(in srgb,var(--dt-border) 55%,transparent) 0%,color-mix(in srgb,var(--bl-companion-blue) 26%,transparent) 50%,color-mix(in srgb,var(--dt-border) 55%,transparent) 100%);background-size:220% 100%;animation:bl-companion-shimmer 1.3s ease-in-out infinite}
.bl-companion-shimmer-bar{width:100%;height:5px}
.bl-companion-shimmer-line{width:68%;height:11px}
.bl-companion-reduced .bl-companion-spinner,.bl-companion-off .bl-companion-spinner,.bl-companion-reduced .bl-companion-shimmer,.bl-companion-off .bl-companion-shimmer{animation:none}
.bl-companion-chips{display:flex;flex-wrap:wrap;gap:5px}
.bl-companion-chip{display:inline-flex;align-items:center;max-width:100%;padding:2px 8px;border-radius:${C.pill}px;border:1px solid var(--dt-border);background:light-dark(rgba(234,231,224,.55),rgba(255,255,255,.04));font:11px/1.45 var(--dt-font-mono,monospace);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-companion-chip-accent{border-color:color-mix(in srgb,var(--bl-companion-blue) 42%,var(--dt-border));color:var(--bl-companion-blue)}
.bl-companion-files{display:grid;gap:5px;margin:0;padding:0;list-style:none}
.bl-companion-files li{display:flex;align-items:center;gap:6px;min-width:0;font:11px/1.4 var(--dt-font-mono,monospace)}
.bl-companion-kind{flex:0 0 auto;padding:1px 6px;border-radius:${C.pill}px;font-size:9.5px;font-weight:600}
.bl-companion-kind-created{background:color-mix(in srgb,#3e8e4f 16%,transparent);color:light-dark(#2c6e3b,#7fd493)}
.bl-companion-kind-edited{background:color-mix(in srgb,var(--bl-companion-blue) 14%,transparent);color:var(--bl-companion-blue)}
.bl-companion-kind-deleted{background:color-mix(in srgb,var(--dt-destructive) 16%,transparent);color:var(--dt-destructive)}
.bl-companion-filename{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-companion-camera{position:relative;width:100%;max-width:360px}
.bl-companion-shrink{position:absolute;inset:8px 8px auto auto;z-index:4;display:grid;place-items:center;width:26px;height:26px;padding:0;border:1px solid light-dark(var(--dt-border),#485E96);border-radius:${C.round};background:light-dark(#FBFAF7,#1C2233);color:light-dark(#151515,#ECE9E2);cursor:pointer;transition:border-color 140ms ease,color 140ms ease,transform 140ms ease}
.bl-companion-shrink:hover{color:var(--theme-primary);border-color:currentColor;transform:scale(1.05)}
@keyframes bl-companion-shimmer{from{background-position:100% 0}to{background-position:-100% 0}}
.bl-companion-shrink:focus-visible{outline:2px solid var(--dt-ring);outline-offset:2px}
.bl-companion-art,.bl-companion-art span{position:absolute;inset:0}
.bl-companion-art{pointer-events:none}
.bl-companion-art img{position:absolute;user-select:none}
.bl-companion-base{inset:0;width:100%;height:100%}
.bl-companion-patch{opacity:0;transition:opacity 80ms linear}
.bl-companion-active-patch{opacity:1}
.bl-companion-portrait .bl-companion-art{overflow:hidden;border-radius:inherit}
.bl-companion-breath,.bl-companion-sway,.bl-companion-panel-action{transform-origin:center bottom}
.bl-companion-click-action{transform-origin:50% 82%}
.bl-companion-full .bl-companion-breath{animation:bl-companion-breathe var(--bl-companion-breath,4s) ease-in-out infinite}
.bl-companion-full .bl-companion-sway{animation:bl-companion-sway 7s ease-in-out infinite}
.bl-companion-full .bl-companion-click-action{animation:var(--bl-companion-click) 1250ms cubic-bezier(.25,.9,.3,1)}
.bl-companion-full .bl-companion-done-action{animation:bl-companion-hop 300ms ease-out}
.bl-companion-full .bl-companion-attention-action{animation:bl-companion-shake 200ms ease-in-out}
.bl-companion-full .bl-companion-stretch{animation:bl-companion-stretch 900ms ease-in-out}
.bl-companion-full .bl-companion-tilt{animation:bl-companion-tilt 1.7s ease-in-out}
.bl-companion-ornament{position:absolute;right:4%;top:4%;width:26%;height:26%;pointer-events:none;color:var(--bl-companion-accent);overflow:visible;z-index:3}
.bl-companion-stage .bl-companion-ornament{right:5%;top:15%;width:20%;height:17%}
.bl-companion-orn-cloud{animation:bl-companion-cloud-bob 2.2s ease-in-out infinite}
.bl-companion-cdot{transform-box:fill-box;transform-origin:center;animation:bl-companion-cdot 1.35s ease-in-out infinite}
.bl-companion-cdot-2{animation-delay:220ms}
.bl-companion-cdot-3{animation-delay:440ms}
.bl-companion-pen-nib{transform-origin:6px 18px;animation:bl-companion-pen-nib 1.2s ease-in-out infinite}
.bl-companion-pen-trail{stroke-dasharray:24;stroke-dashoffset:24;animation:bl-companion-pen-trail 1.2s ease-in-out infinite}
.bl-companion-star-main{transform-box:fill-box;transform-origin:center;animation:bl-companion-star-main 1.45s ease-out both}
.bl-companion-star-sub{transform-box:fill-box;transform-origin:center;animation:bl-companion-star-sub 1.45s ease-out both}
.bl-companion-star-dot{transform-box:fill-box;transform-origin:center;animation:bl-companion-star-sub 1.45s ease-out 180ms both}
.bl-companion-click-fx{position:absolute;left:7%;top:16%;width:16%;height:16%;pointer-events:none;overflow:visible;z-index:3}
.bl-companion-note-a{transform-box:fill-box;transform-origin:center;animation:bl-companion-fx-float 1200ms ease-out both}
.bl-companion-heart-a{transform-box:fill-box;transform-origin:center;animation:bl-companion-fx-heart 1200ms ease-out both}
.bl-companion-fx-curious{transform-origin:center bottom;animation:bl-companion-fx-curious 1200ms cubic-bezier(.22,1.1,.36,1) both}
.bl-companion-fx-cheer{transform-origin:center bottom;animation:bl-companion-fx-burst 1150ms ease-out both}
.bl-companion-sweat{top:24%;animation:bl-companion-sweat 1.5s ease-in infinite}
.bl-companion-z{font:italic 15px Georgia,serif;animation:bl-companion-z 4.8s linear infinite}
.bl-companion-z-small{font-size:10px;animation-delay:-2.4s}
.bl-companion-paused,.bl-companion-paused *{animation-play-state:paused !important;transition:none !important}
.bl-companion-off,.bl-companion-off *{transition:none !important}
@keyframes bl-companion-breathe{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-1px) scaleY(1.006)}}
@keyframes bl-companion-swing{0%,100%{rotate:0deg}12.5%,62.5%{rotate:-1.2deg}37.5%,87.5%{rotate:1.2deg}}
@keyframes bl-companion-sway{0%,100%{transform:rotate(calc(-1 * var(--bl-companion-sway)))}50%{transform:rotate(var(--bl-companion-sway))}}
@keyframes bl-companion-face-click{0%{opacity:0}12%,76%{opacity:1}100%{opacity:0}}
@keyframes bl-companion-eye-gleam{0%,100%{transform:scale(.7)}24%,64%{transform:scale(1.14)}44%{transform:scale(.92)}}
@keyframes bl-companion-click-wink{0%,100%{transform:rotate(0deg) translateY(0)}22%,68%{transform:rotate(2.1deg) translateY(-1.5px)}}
@keyframes bl-companion-click-blush{0%,100%{transform:rotate(0deg) translateY(0)}24%,70%{transform:rotate(-1.6deg) translateY(2px)}}
@keyframes bl-companion-click-surprise{0%,100%{transform:rotate(0deg) translateY(0)}18%{transform:rotate(1.7deg) translateY(-2.4px)}64%{transform:rotate(1.4deg) translateY(-1.6px)}}
@keyframes bl-companion-click-happy{0%,100%{transform:translateY(0)}22%{transform:translateY(-2.6px)}48%{transform:translateY(1.2px)}72%{transform:translateY(-1px)}}
@keyframes bl-companion-cloud-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
@keyframes bl-companion-cdot{0%,70%,100%{opacity:.28;transform:translateY(0) scale(.84)}30%{opacity:1;transform:translateY(-1.6px) scale(1.14)}}
@keyframes bl-companion-pen-nib{0%,100%{transform:translate(0,0) rotate(0deg)}28%{transform:translate(3.5px,-1.2px) rotate(-7deg)}58%{transform:translate(7px,.3px) rotate(3deg)}80%{transform:translate(3px,-1.8px) rotate(-6deg)}}
@keyframes bl-companion-pen-trail{0%{stroke-dashoffset:24;opacity:.35}58%{stroke-dashoffset:2;opacity:1}100%{stroke-dashoffset:-22;opacity:.2}}
@keyframes bl-companion-star-main{0%{transform:scale(.35) rotate(-18deg);opacity:0}24%{transform:scale(1.16) rotate(10deg);opacity:1}52%{transform:scale(.86) rotate(2deg);opacity:.78}76%{transform:scale(1.08) rotate(14deg);opacity:1}100%{transform:scale(.55) rotate(24deg);opacity:0}}
@keyframes bl-companion-star-sub{0%{transform:scale(.3) rotate(15deg);opacity:0}34%{transform:scale(.75) rotate(-6deg);opacity:.65}60%{transform:scale(1.14) rotate(-16deg);opacity:1}82%{transform:scale(.82) rotate(-4deg);opacity:.7}100%{transform:scale(.4) rotate(8deg);opacity:0}}
@keyframes bl-companion-fx-float{0%{opacity:0;transform:translate(3px,6px) scale(.6) rotate(-8deg)}20%{opacity:1;transform:translate(0,0) scale(1.04) rotate(3deg)}76%{opacity:.92;transform:translate(-2px,-7px) scale(1) rotate(-4deg)}100%{opacity:0;transform:translate(-4px,-12px) scale(.86) rotate(-8deg)}}
@keyframes bl-companion-fx-heart{0%{opacity:0;transform:translateY(7px) scale(.55) rotate(-6deg)}22%{opacity:1;transform:translateY(-1px) scale(1.1) rotate(4deg)}74%{opacity:.92;transform:translateY(-8px) scale(.98) rotate(-3deg)}100%{opacity:0;transform:translateY(-14px) scale(.82) rotate(2deg)}}
@keyframes bl-companion-fx-curious{0%{opacity:0;transform:translateY(6px) scale(.5) rotate(-12deg)}22%{opacity:1;transform:translateY(-2px) scale(1.06) rotate(5deg)}74%{opacity:.95;transform:translateY(-4px) scale(1) rotate(2deg)}100%{opacity:0;transform:translateY(-8px) scale(.88) rotate(6deg)}}
@keyframes bl-companion-fx-burst{0%{opacity:0;transform:scale(.45)}20%{opacity:1;transform:scale(1.06)}72%{opacity:.9;transform:scale(1.02)}100%{opacity:0;transform:scale(1.14)}}
@keyframes bl-companion-hop{38%{transform:translateY(-4px)}}
@keyframes bl-companion-shake{20%,60%{transform:rotate(-1.5deg)}40%,80%{transform:rotate(1.5deg)}}
@keyframes bl-companion-stretch{50%{transform:translateY(-3px) scaleY(1.02)}}
@keyframes bl-companion-tilt{15%,85%{transform:rotate(var(--bl-companion-tilt))}}
@keyframes bl-companion-pulse{50%{opacity:.45}}
@keyframes bl-companion-ring-spin{to{transform:rotate(360deg)}}
@keyframes bl-companion-ring-pulse{0%,100%{transform:scale(1);opacity:.95}50%{transform:scale(1.05);opacity:.45}}
@keyframes bl-companion-sweat{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(12%);opacity:0}}
@keyframes bl-companion-z{0%,50%,100%{opacity:0}12%{opacity:1}49%{transform:translate(14%,-32%);opacity:0}50%,100%{transform:translate(14%,-32%)}}
.bl-companion-figure{position:fixed;z-index:20;top:var(--bl-companion-top);left:var(--bl-companion-horizontal);width:${220}px;height:${220}px;padding:0;border:0;background:none;border-radius:${C.card}px;cursor:pointer;-webkit-app-region:no-drag;--bl-companion-blue:light-dark(${re.paper.primary},${re.ink.primary});color:var(--theme-foreground)}
.bl-companion-figure:focus-visible{outline:2px solid var(--dt-ring);outline-offset:4px}
.bl-companion-figure-card{position:absolute;left:84px;top:18px;width:134px;height:200px;border-radius:${C.card}px;background:light-dark(transparent,#E9E5DB);box-shadow:0 0 0 1px light-dark(transparent,rgba(236,233,226,.25));font:500 9.5px var(--dt-font-mono,ui-monospace,monospace);letter-spacing:.1em;color:light-dark(transparent,#6B6861)}
.bl-companion-figure-card>span{position:absolute;left:12px;top:10px}
.bl-companion-figure-art{position:absolute;inset:0}
.bl-companion-figure .bl-companion-figure-caption{position:absolute;left:-38px;top:30px;margin-top:0;display:flex;align-items:center;gap:6px;padding-inline:10px;height:22px;line-height:22px}
.bl-companion-figure .bl-companion-figure-caption>.bl-companion-dot{position:static}
.bl-companion-figure.bl-companion-full .bl-companion-sway{animation-duration:9s}
@media (prefers-reduced-motion:no-preference){.bl-companion-avatar,.bl-companion-figure{animation:bl-companion-enter 260ms cubic-bezier(.2,.7,.2,1) both}}
@keyframes bl-companion-enter{from{opacity:0;scale:.7}}
button.bl-companion-stage{display:block;aspect-ratio:1;padding:0;font:inherit;color:inherit;cursor:pointer}
button.bl-companion-stage:focus-visible{outline:2px solid var(--dt-ring);outline-offset:3px}
.bl-companion-pane .bl-companion-sweat{display:none}
.bl-companion-rename{padding:0 4px;border:0;border-radius:${C.control}px;background:none;font:inherit;color:inherit;cursor:text}
.bl-companion-rename:hover,.bl-companion-rename:focus-visible{background:var(--theme-accent,var(--ui-bg-tertiary));outline:none}
.bl-companion-name-input{width:9em;padding:0 4px;border:0;border-bottom:1px dashed var(--bl-companion-blue);border-radius:${C.control}px ${C.control}px 0 0;background:transparent;font:inherit;color:inherit;text-align:center;outline:none}
`;

// src/features/companion/view.tsx
import { Fragment as Ht, jsx as k, jsxs as T } from "react/jsx-runtime";
var Xl = [
  "look-left",
  "look-right",
  "look-up",
  "eyes-half",
  "eyes-closed",
  "mouth-small",
  "mouth-open",
  "smile"
];
function $o(e) {
  return "bl-companion-" + e.motion + (e.running ? "" : " bl-companion-paused");
}
function Mo(e, t, n) {
  let r = e("companion." + (n ? t.activity : "disconnected"));
  return n && t.activity === "speaking" ? r + " \xB7 " + t.rate + " " + e("companion.rate") : r;
}
function Po({ frame: e, connected: t }) {
  let n = !t || e.activity === "sleeping" ? "dim" : e.activity === "attention" ? "attention" : e.activity === "thinking" || e.activity === "speaking" ? "active" : "";
  return /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "bl-companion-dot" + (n && " bl-companion-dot-" + n) });
}
var Bi = [
  "bl-companion-click-wink",
  "bl-companion-click-blush",
  "bl-companion-click-surprise",
  "bl-companion-click-happy"
];
function Ti({ frame: e }) {
  return e.ornament ? e.ornament === "attention" ? /* @__PURE__ */ k("svg", { "aria-hidden": "true", className: "bl-companion-ornament bl-companion-sweat", viewBox: "0 0 44 44", children: /* @__PURE__ */ k("path", { fill: "currentColor", d: "M24 8c-2 5-7 9-7 13a6 6 0 0 0 12 0c0-4-3-8-5-13Z" }) }) : e.ornament === "sleeping" ? /* @__PURE__ */ T("svg", { "aria-hidden": "true", className: "bl-companion-ornament", viewBox: "0 0 44 44", fill: "currentColor", children: [
    /* @__PURE__ */ k("text", { x: "13", y: "29", className: "bl-companion-z", children: "z" }),
    /* @__PURE__ */ k("text", { x: "17", y: "27", className: "bl-companion-z bl-companion-z-small", children: "z" })
  ] }) : e.ornament === "thinking" ? /* @__PURE__ */ T("svg", { "aria-hidden": "true", className: "bl-companion-ornament bl-companion-orn-cloud", viewBox: "0 0 32 24", fill: "none", children: [
    /* @__PURE__ */ k("circle", { cx: "4.5", cy: "20.4", r: "1.6", fill: "var(--bl-companion-paper)", stroke: "var(--bl-companion-ink)", strokeWidth: "1.3" }),
    /* @__PURE__ */ k("circle", { cx: "8.2", cy: "17.2", r: "2.2", fill: "var(--bl-companion-paper)", stroke: "var(--bl-companion-ink)", strokeWidth: "1.3" }),
    /* @__PURE__ */ k(
      "path",
      {
        d: "M11.6 16H25.2C27.8 16 29.6 14.2 29.6 11.7C29.6 9.5 28.1 7.8 26.1 7.4C25.6 4.4 23.1 2.2 20 2.2C17.7 2.2 15.7 3.5 14.7 5.4C14 5 13.2 4.9 12.4 4.9C9.8 4.9 7.8 6.9 7.8 9.5C7.8 9.9 7.9 10.2 8 10.6C7 11.3 6.5 12.2 6.5 13.3C6.5 14.9 8.4 16 11.6 16Z",
        fill: "var(--bl-companion-paper)",
        stroke: "var(--bl-companion-ink)",
        strokeWidth: "1.45",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ k("circle", { className: "bl-companion-cdot bl-companion-cdot-1", cx: "14.2", cy: "10.2", r: "1.45", fill: "currentColor" }),
    /* @__PURE__ */ k("circle", { className: "bl-companion-cdot bl-companion-cdot-2", cx: "18.8", cy: "10.2", r: "1.45", fill: "currentColor" }),
    /* @__PURE__ */ k("circle", { className: "bl-companion-cdot bl-companion-cdot-3", cx: "23.4", cy: "10.2", r: "1.45", fill: "currentColor" })
  ] }) : e.ornament === "speaking" ? /* @__PURE__ */ T("svg", { "aria-hidden": "true", className: "bl-companion-ornament bl-companion-orn-pen", viewBox: "0 0 30 24", fill: "none", children: [
    /* @__PURE__ */ k(
      "path",
      {
        className: "bl-companion-pen-trail",
        d: "M3.5 19.6 Q8.8 16.8 13.6 19.2 T24.5 18.2",
        stroke: "currentColor",
        strokeWidth: "1.7",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ T("g", { className: "bl-companion-pen-nib", children: [
      /* @__PURE__ */ k(
        "path",
        {
          d: "M6.4 18.2 L12.4 6.6 L18 3.2 L20.8 6 L17.4 11.6 L6.4 18.2 Z",
          fill: "var(--bl-companion-paper)",
          stroke: "var(--bl-companion-ink)",
          strokeWidth: "1.45",
          strokeLinejoin: "round"
        }
      ),
      /* @__PURE__ */ k("path", { d: "M6.7 17.9 L12.8 11.8", stroke: "var(--bl-companion-ink)", strokeWidth: "1.25", strokeLinecap: "round" }),
      /* @__PURE__ */ k("circle", { cx: "13.8", cy: "10.8", r: "1.5", fill: "currentColor" })
    ] })
  ] }) : e.ornament === "done" && !e.reaction ? null : /* @__PURE__ */ T(
    "svg",
    {
      "aria-hidden": "true",
      className: "bl-companion-ornament bl-companion-orn-done",
      viewBox: "0 0 28 24",
      fill: "none",
      children: [
        /* @__PURE__ */ k(
          "path",
          {
            className: "bl-companion-star-main",
            d: "M11.6 2.2 L13.8 9 L20.6 11.2 L13.8 13.4 L11.6 20.2 L9.4 13.4 L2.6 11.2 L9.4 9 Z",
            fill: "currentColor",
            stroke: "var(--bl-companion-ink)",
            strokeWidth: "1.2",
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ k(
          "path",
          {
            className: "bl-companion-star-sub",
            d: "M22.2 2.4 L23.2 5.3 L26.1 6.3 L23.2 7.3 L22.2 10.2 L21.2 7.3 L18.3 6.3 L21.2 5.3 Z",
            fill: "var(--bl-companion-paper)",
            stroke: "currentColor",
            strokeWidth: "1.2",
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ k("circle", { className: "bl-companion-star-dot", cx: "22", cy: "17.2", r: "1.55", fill: "currentColor" })
      ]
    },
    e.reaction
  ) : null;
}
function Ao({ art: e, frame: t, pointerRef: n }) {
  let r = nn(null), i = nn(t.breath);
  if (Ql(() => {
    let c = r.current;
    if (!c || !t.breath) return;
    let o = c.getAnimations()[0], u = o?.currentTime, d = i.current;
    c.style.setProperty("--bl-companion-breath", t.breath + "ms"), d && d !== t.breath && typeof u == "number" && o && (o.currentTime = u * t.breath / d), i.current = t.breath;
  }, [t.breath]), !e) {
    let c = t.ornament === "thinking" || t.ornament === "speaking";
    return /* @__PURE__ */ T(Ht, { children: [
      /* @__PURE__ */ k("span", { className: "bl-companion-art", "aria-hidden": "true", children: /* @__PURE__ */ k(_i, { frame: t, pointerRef: n }) }),
      c && /* @__PURE__ */ k(Ti, { frame: t })
    ] });
  }
  let s = t.cheek, l = s?.startsWith("tilt") ? " bl-companion-tilt" : s ? " bl-companion-stretch" : "", p = t.reaction && (t.activity === "done" || t.activity === "attention") ? " bl-companion-" + t.activity + "-action" : "", a = t.click ? Bi[(t.click - 1) % Bi.length] : void 0;
  return /* @__PURE__ */ T(Ht, { children: [
    /* @__PURE__ */ k("span", { className: "bl-companion-art", "aria-hidden": "true", style: {
      "--bl-companion-sway": t.sway + "deg",
      "--bl-companion-tilt": s === "tilt-left" ? "-2.5deg" : "2.5deg"
    }, children: /* @__PURE__ */ k("span", { ref: r, className: "bl-companion-breath", children: /* @__PURE__ */ k("span", { className: "bl-companion-sway", children: /* @__PURE__ */ k("span", { className: "bl-companion-panel-action" + l, children: /* @__PURE__ */ k("span", { className: p.trim() || void 0, children: /* @__PURE__ */ T(
      "span",
      {
        className: a ? "bl-companion-click-action" : void 0,
        style: a ? { "--bl-companion-click": a } : void 0,
        children: [
          /* @__PURE__ */ k("img", { className: "bl-companion-base", src: e.base, alt: "", draggable: !1 }),
          Xl.map((c) => {
            let o = e.patches[c], u = e.images[c];
            if (!o || !u) return null;
            let d = t.patches.includes(c);
            return /* @__PURE__ */ k(
              "img",
              {
                src: u,
                alt: "",
                draggable: !1,
                className: "bl-companion-patch" + (d ? " bl-companion-active-patch" : ""),
                style: {
                  left: o.x / e.width * 100 + "%",
                  top: o.y / e.height * 100 + "%",
                  width: o.w / e.width * 100 + "%",
                  height: o.h / e.height * 100 + "%"
                }
              },
              c
            );
          })
        ]
      }
    ) }) }) }) }) }),
    /* @__PURE__ */ k(Ti, { frame: t })
  ] });
}
function _o(e, t) {
  let { left: n, width: r } = e.currentTarget.getBoundingClientRect();
  t(e.clientX < n + r / 2 ? "look-left" : "look-right");
}
function Oi({ runtime: e, name: t, position: n, x: r, y: i }) {
  let s = Dn(U), l = ke(nt.state.gateway) === "open", p = ke(e.frame), a = ke(e.visible), c = ke(e.paneEnabled);
  Wt(() => e.retain(), [e]);
  let o = Mo(s, p, l), u = /* @__PURE__ */ k("span", { className: "bl-companion-portrait", children: /* @__PURE__ */ k(Ao, { art: En.avatar, frame: p }) });
  return /* @__PURE__ */ T(Ht, { children: [
    /* @__PURE__ */ k("style", { children: Bn }),
    /* @__PURE__ */ k(Di, { label: o, side: n === "composer" ? "top" : "bottom", children: /* @__PURE__ */ T(
      "button",
      {
        type: "button",
        className: "bl-companion-avatar bl-companion-avatar-" + n + " bl-companion-is-" + p.activity + " " + $o(p) + (p.swing ? " bl-companion-swing" : ""),
        style: {
          "--bl-companion-top": i + "px",
          "--bl-companion-horizontal": r + "px"
        },
        "aria-label": t + " \xB7 " + o,
        "aria-expanded": c ? a : void 0,
        onPointerMove: (d) => _o(d, e.clock.point),
        onPointerLeave: () => e.clock.point(void 0),
        onClick: e.toggle,
        children: [
          n === "top" ? /* @__PURE__ */ T("span", { className: "bl-companion-ring-wrap", children: [
            /* @__PURE__ */ k("svg", { className: "bl-companion-ring", viewBox: "0 0 52 52", "aria-hidden": "true", children: /* @__PURE__ */ k("circle", { cx: "26", cy: "26", r: "24" }) }),
            u
          ] }) : u,
          /* @__PURE__ */ T("span", { className: "bl-companion-avatar-caption", children: [
            /* @__PURE__ */ k("span", { children: t }),
            /* @__PURE__ */ k(Po, { frame: p, connected: l })
          ] })
        ]
      }
    ) })
  ] });
}
var Kl = { width: 840, height: 840, base: jt, patches: {}, images: {} };
function Gi({ runtime: e, name: t, x: n, y: r }) {
  let i = Dn(U), s = ke(nt.state.gateway) === "open", l = ke(e.frame), p = ke(e.visible), a = ke(e.paneEnabled);
  Wt(() => e.retain(), [e]);
  let c = Mo(i, l, s);
  return /* @__PURE__ */ T(Ht, { children: [
    /* @__PURE__ */ k("style", { children: Bn }),
    /* @__PURE__ */ k(Di, { label: c, side: "left", children: /* @__PURE__ */ T(
      "button",
      {
        type: "button",
        className: "bl-companion-figure " + $o(l),
        style: { "--bl-companion-top": r + "px", "--bl-companion-horizontal": n + "px" },
        "aria-label": t + " \xB7 " + c,
        "aria-expanded": a ? p : void 0,
        onPointerMove: (o) => _o(o, e.clock.point),
        onPointerLeave: () => e.clock.point(void 0),
        onClick: e.toggle,
        children: [
          /* @__PURE__ */ k("span", { className: "bl-companion-figure-card", "aria-hidden": "true", children: /* @__PURE__ */ k("span", { children: "FIG. 02" }) }),
          /* @__PURE__ */ k("span", { className: "bl-companion-figure-art", children: /* @__PURE__ */ k(Ao, { art: Kl, frame: l }) }),
          /* @__PURE__ */ T("span", { className: "bl-companion-avatar-caption bl-companion-figure-caption", children: [
            /* @__PURE__ */ k("span", { children: t }),
            /* @__PURE__ */ k(Po, { frame: l, connected: s })
          ] })
        ]
      }
    ) })
  ] });
}
function Ul({ name: e, onRename: t }) {
  let n = Dn(U), [r, i] = bt(null);
  if (r === null) return /* @__PURE__ */ k("h2", { className: "bl-companion-name", children: /* @__PURE__ */ k(
    "button",
    {
      type: "button",
      className: "bl-companion-rename",
      title: n("companion.rename"),
      "aria-label": n("companion.rename") + " \xB7 " + e,
      onClick: () => i(e),
      children: e
    }
  ) });
  let s = () => {
    t(r), i(null);
  };
  return /* @__PURE__ */ k("h2", { className: "bl-companion-name", children: /* @__PURE__ */ k(
    "input",
    {
      className: "bl-companion-name-input",
      "aria-label": n("companion.rename"),
      value: r,
      maxLength: 16,
      autoFocus: !0,
      onChange: (l) => i(l.currentTarget.value),
      onBlur: s,
      onKeyDown: (l) => {
        l.key === "Enter" && s(), l.key === "Escape" && i(null);
      }
    }
  ) });
}
function Tn({ open: e }) {
  return /* @__PURE__ */ k(
    "svg",
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      className: "bl-companion-chevron" + (e ? " bl-companion-chevron-open" : ""),
      children: /* @__PURE__ */ k("path", { d: "M3 4.5 6 7.5 9 4.5" })
    }
  );
}
function qi({ runtime: e, name: t, onRename: n, onReturn: r, quotaStore: i }) {
  let s = Dn(U), l = ke(e.frame), p = ke(e.visible), a = ke(nt.state.gateway) === "open", c = ke(nt.state.focusedSessionId), o = ke(nt.state.focusedStoredSessionId), u = ke(nt.state.busyBySession), d = !!(c && u[c]), m = ke(nt.state.focusedSessionOwner), h = ke(e.paneVisible), v = ke(nt.state.focusedUsage), [f, b] = bt(0), [y, w] = bt(!1), [g, S] = bt(!1), [x, $] = bt(!0), [L, E] = bt(!1), [A, I] = bt(!1), [P, N] = bt(null);
  Wt(() => {
    N(null);
  }, [c, o]);
  let B = !!((c || o) && a && !d && !A), R = async () => {
    if (!B) return;
    I(!0), N(null);
    let _ = await mi(nt, {
      runtimeId: c,
      storedId: o,
      connectionId: m?.connectionId,
      profile: m?.profile
    });
    I(!1), N(_), _.kind === "done" && b((oe) => oe + 1);
  }, O = ui(P), z = O ? s(O) : null, {
    percent: V,
    used: H,
    limit: ce,
    loading: ge,
    description: ne,
    branch: be,
    diffStat: de,
    breakdownCategories: ue,
    contextFiles: Re,
    subagents: Ce,
    processes: Xe,
    overview: Ke
  } = wi(v, h, !0, f), st = nn(l.activity);
  Wt(() => p ? e.retain() : void 0, [e, p]), Wt(() => {
    !i || !h || !a || i.ensure({ connectionId: m?.connectionId, profile: m?.profile });
  }, [i, h, a, m?.connectionId, m?.profile]), Wt(() => {
    let _ = st.current;
    st.current = l.activity, h && a && _ !== "done" && l.activity === "done" && (b((oe) => oe + 1), i && i.ensure({ connectionId: m?.connectionId, profile: m?.profile }));
  }, [i, h, a, l.activity, m?.connectionId, m?.profile]);
  let xt = Mo(s, l, a), Se = hi(ue, Re, H, ce), ye = xi(Ce, Xe), _e = Ke?.changes ?? [], Me = Ke?.files ?? [], yt = (_, oe) => {
    let Ve = "companion.cat_" + _, ct = s(Ve);
    return ct === Ve ? oe : ct;
  }, vt = 0, Ue = (_) => String(++vt).padStart(2, "0") + " \xB7 " + _, At = Ue("OVERVIEW"), lt = Ue("CTX"), je = nn(null), Te = nn({ nx: 0, ny: 0, active: !1, lastMove: 0 }), Qt = (_) => {
    let oe = je.current?.getBoundingClientRect();
    if (!oe || !oe.width || !oe.height) return;
    let Ve = oe.left + oe.width * 0.5, ct = oe.top + oe.height * 0.44, Xt = Math.max(-1, Math.min(1, (_.clientX - Ve) / Math.max(180, oe.width * 1.1))), F = Math.max(-1, Math.min(1, (_.clientY - ct) / Math.max(180, oe.height * 1.1)));
    Te.current.nx = Xt, Te.current.ny = F, Te.current.active = !0, Te.current.lastMove = Date.now();
  }, _t = () => {
    Te.current.active = !1;
  };
  return /* @__PURE__ */ T(
    "section",
    {
      className: "bl-companion-pane bl-companion-is-" + l.activity + " " + $o(l) + (h ? "" : " bl-companion-paused"),
      "aria-label": s("companion.pane"),
      onPointerMove: Qt,
      onPointerLeave: _t,
      children: [
        /* @__PURE__ */ k("style", { children: Bn }),
        p && /* @__PURE__ */ T("div", { className: "bl-companion-hero", children: [
          /* @__PURE__ */ T("div", { className: "bl-companion-camera", children: [
            /* @__PURE__ */ T(
              "button",
              {
                ref: je,
                type: "button",
                className: "bl-companion-stage",
                "aria-label": t + " \xB7 " + xt,
                onClick: e.clock.press,
                onPointerMove: (_) => _o(_, e.clock.point),
                onPointerLeave: () => e.clock.point(void 0),
                children: [
                  /* @__PURE__ */ k("span", { className: "bl-companion-fig", "aria-hidden": "true", children: "FIG. 02" }),
                  /* @__PURE__ */ k("span", { className: "bl-companion-vc bl-companion-vc-bl", "aria-hidden": "true" }),
                  /* @__PURE__ */ k("span", { className: "bl-companion-vc bl-companion-vc-br", "aria-hidden": "true" }),
                  /* @__PURE__ */ k(Ao, { frame: h ? l : { ...l, running: !1 }, pointerRef: Te })
                ]
              }
            ),
            r && /* @__PURE__ */ k(
              "button",
              {
                type: "button",
                className: "bl-companion-shrink",
                onClick: r,
                "aria-label": s("companion.collapse"),
                title: s("companion.collapse"),
                children: /* @__PURE__ */ k(
                  "svg",
                  {
                    width: "13",
                    height: "13",
                    viewBox: "0 0 16 16",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: "1.6",
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    "aria-hidden": "true",
                    children: /* @__PURE__ */ k("path", { d: "m14 2-4.5 4.5m0-4v4h4M2 14l4.5-4.5m-4 0h4v4" })
                  }
                )
              }
            )
          ] }),
          /* @__PURE__ */ k(Ul, { name: t, onRename: n }),
          /* @__PURE__ */ T("div", { className: "bl-companion-status", role: "status", children: [
            /* @__PURE__ */ k(Po, { frame: l, connected: a }),
            /* @__PURE__ */ k("span", { children: xt })
          ] })
        ] }),
        /* @__PURE__ */ T("div", { className: "bl-companion-info", children: [
          /* @__PURE__ */ T("div", { className: "bl-companion-card", children: [
            /* @__PURE__ */ T("div", { className: "bl-companion-card-head", children: [
              /* @__PURE__ */ k("span", { className: "bl-companion-card-title", children: s("companion.overview") }),
              /* @__PURE__ */ k("span", { className: "bl-companion-card-idx", children: be || At })
            ] }),
            /* @__PURE__ */ T("div", { className: "bl-companion-ov-list", children: [
              /* @__PURE__ */ T(
                "button",
                {
                  type: "button",
                  className: "bl-companion-ov-row",
                  disabled: !_e.length,
                  "aria-expanded": _e.length ? y : void 0,
                  onClick: () => w((_) => !_),
                  children: [
                    /* @__PURE__ */ T("span", { className: "bl-companion-ov-left", children: [
                      /* @__PURE__ */ T("svg", { className: "bl-companion-ov-icon", width: "13", height: "13", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
                        /* @__PURE__ */ k("path", { d: "M9.5 2H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5.5L9.5 2Z" }),
                        /* @__PURE__ */ k("path", { d: "M9.5 2v3.5H13M6 9h4M8 7v4" })
                      ] }),
                      /* @__PURE__ */ k("span", { children: s("companion.review") })
                    ] }),
                    /* @__PURE__ */ T("span", { className: "bl-companion-ov-stat", children: [
                      de ? /* @__PURE__ */ T(Ht, { children: [
                        /* @__PURE__ */ T("span", { className: "bl-companion-diff-add", children: [
                          "+",
                          de.added
                        ] }),
                        /* @__PURE__ */ T("span", { className: "bl-companion-diff-del", children: [
                          "-",
                          de.deleted
                        ] })
                      ] }) : _e.length > 0 ? /* @__PURE__ */ k("span", { className: "bl-companion-ov-count", children: _e.length }) : /* @__PURE__ */ k("span", { className: "bl-companion-ov-count", children: "\u2014" }),
                      _e.length > 0 && /* @__PURE__ */ k(Tn, { open: y })
                    ] })
                  ]
                }
              ),
              y && _e.length > 0 && /* @__PURE__ */ k("div", { className: "bl-companion-ov-drawer", children: /* @__PURE__ */ k("ul", { className: "bl-companion-files", children: _e.map(([_, oe]) => /* @__PURE__ */ T("li", { title: _, children: [
                /* @__PURE__ */ k("span", { className: "bl-companion-kind bl-companion-kind-" + oe, children: s("companion." + oe) }),
                /* @__PURE__ */ k("span", { className: "bl-companion-filename", children: _.split("/").pop() || _ })
              ] }, _)) }) }),
              /* @__PURE__ */ T(
                "button",
                {
                  type: "button",
                  className: "bl-companion-ov-row",
                  disabled: !Me.length,
                  "aria-expanded": Me.length ? g : void 0,
                  onClick: () => S((_) => !_),
                  children: [
                    /* @__PURE__ */ T("span", { className: "bl-companion-ov-left", children: [
                      /* @__PURE__ */ T("svg", { className: "bl-companion-ov-icon", width: "13", height: "13", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
                        /* @__PURE__ */ k("path", { d: "M9.5 2H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5.5L9.5 2Z" }),
                        /* @__PURE__ */ k("path", { d: "M9.5 2v3.5H13" })
                      ] }),
                      /* @__PURE__ */ k("span", { children: s("companion.fileList") })
                    ] }),
                    /* @__PURE__ */ T("span", { className: "bl-companion-ov-stat", children: [
                      /* @__PURE__ */ k("span", { className: "bl-companion-ov-count", children: Me.length || "\u2014" }),
                      Me.length > 0 && /* @__PURE__ */ k(Tn, { open: g })
                    ] })
                  ]
                }
              ),
              g && Me.length > 0 && /* @__PURE__ */ k("div", { className: "bl-companion-ov-drawer", children: /* @__PURE__ */ k("ul", { className: "bl-companion-files", children: Me.map((_) => /* @__PURE__ */ T("li", { title: _, children: [
                /* @__PURE__ */ k("span", { className: "bl-companion-kind bl-companion-kind-output", children: s("companion.outputs") }),
                /* @__PURE__ */ k("span", { className: "bl-companion-filename", children: _.split("/").filter(Boolean).pop() || _ })
              ] }, _)) }) })
            ] })
          ] }),
          /* @__PURE__ */ T("div", { className: "bl-companion-card", children: [
            /* @__PURE__ */ T("div", { className: "bl-companion-card-head", children: [
              /* @__PURE__ */ k("span", { className: "bl-companion-card-title", children: s("companion.context") }),
              ge ? /* @__PURE__ */ k("span", { className: "bl-companion-spinner", "aria-hidden": "true" }) : Se ? /* @__PURE__ */ T("button", { type: "button", className: "bl-companion-head-btn", "aria-expanded": x, "aria-label": s("companion.contextDetails"), onClick: () => $((_) => !_), children: [
                /* @__PURE__ */ k("span", { className: "bl-companion-card-idx", children: lt }),
                /* @__PURE__ */ k(Tn, { open: x })
              ] }) : /* @__PURE__ */ k("span", { className: "bl-companion-card-pct", children: V !== null ? bo(V) : lt })
            ] }),
            ge ? /* @__PURE__ */ T("div", { className: "bl-companion-skeleton", "aria-busy": "true", children: [
              /* @__PURE__ */ k("span", { className: "bl-companion-shimmer bl-companion-shimmer-bar" }),
              /* @__PURE__ */ k("span", { className: "bl-companion-shimmer bl-companion-shimmer-line" })
            ] }) : /* @__PURE__ */ k(Ht, { children: /* @__PURE__ */ T("div", { className: V !== null ? "bl-companion-ctx-grid" : void 0, children: [
              V !== null && /* @__PURE__ */ k("div", { className: "bl-companion-progress", "aria-hidden": "true", children: /* @__PURE__ */ k(go, { percent: V, warnAt: 80, height: x && Se ? 168 : 66, width: 22, motion: l.motion }) }),
              /* @__PURE__ */ T("div", { className: "bl-companion-ctx-col", children: [
                V !== null ? /* @__PURE__ */ T("div", { className: "bl-companion-ctx-summary", children: [
                  /* @__PURE__ */ T("span", { className: "bl-companion-ctx-used", children: [
                    s("companion.usedPrefix"),
                    " ",
                    bo(V)
                  ] }),
                  /* @__PURE__ */ k("span", { className: "bl-companion-ctx-cap", children: H !== void 0 && ce ? `${tn(H)} / ${tn(ce)}` : ne ?? "\u2014" })
                ] }) : /* @__PURE__ */ k("div", { className: "bl-companion-card-sub", children: ne ?? "\u2014" }),
                x && Se && /* @__PURE__ */ T("div", { className: "bl-companion-breakdown", children: [
                  Se.categories.map((_) => /* @__PURE__ */ T("div", { className: "bl-companion-bd-row", children: [
                    /* @__PURE__ */ k("span", { className: "bl-companion-bd-dot", style: { background: _.color }, "aria-hidden": "true" }),
                    /* @__PURE__ */ k("span", { className: "bl-companion-bd-label", children: yt(_.id, _.label) }),
                    /* @__PURE__ */ k("span", { className: "bl-companion-bd-muted", children: tn(_.tokens) }),
                    /* @__PURE__ */ k("span", { className: "bl-companion-bd-pct", children: _.percent !== null ? _.percent.toFixed(1) + "%" : "\u2014" })
                  ] }, _.id)),
                  Se.freeTokens !== null && /* @__PURE__ */ T("div", { className: "bl-companion-bd-row bl-companion-bd-row-sep", children: [
                    /* @__PURE__ */ k("span", { className: "bl-companion-bd-dot bl-companion-bd-dot-free", "aria-hidden": "true" }),
                    /* @__PURE__ */ k("span", { className: "bl-companion-bd-label bl-companion-bd-muted", children: s("companion.freeSpace") }),
                    /* @__PURE__ */ k("span", { className: "bl-companion-bd-muted", children: tn(Se.freeTokens) }),
                    /* @__PURE__ */ k("span", { className: "bl-companion-bd-pct bl-companion-bd-pct-muted", children: Se.freePercent !== null ? Se.freePercent.toFixed(1) + "%" : "\u2014" })
                  ] }),
                  !!Se.files.length && /* @__PURE__ */ T("div", { className: "bl-companion-bd-files", children: [
                    /* @__PURE__ */ T("button", { type: "button", className: "bl-companion-bd-file-toggle", "aria-expanded": L, onClick: () => E((_) => !_), children: [
                      /* @__PURE__ */ T("span", { className: "bl-companion-bd-file-toggle-left", children: [
                        /* @__PURE__ */ k(Tn, { open: L }),
                        /* @__PURE__ */ k("span", { children: s("companion.contextFiles") })
                      ] }),
                      /* @__PURE__ */ k("span", { children: Se.files.length })
                    ] }),
                    L && /* @__PURE__ */ k("div", { className: "bl-companion-chips", children: Se.files.map((_) => /* @__PURE__ */ T("span", { className: "bl-companion-chip", title: _.path, children: [
                      _.name,
                      _.tokens ? " \xB7 " + tn(_.tokens) : ""
                    ] }, _.path)) })
                  ] })
                ] }),
                /* @__PURE__ */ T("div", { className: "bl-companion-ctx-actions", children: [
                  z && /* @__PURE__ */ k("span", { className: "bl-companion-compress-note", role: "status", title: P?.detail, children: z }),
                  /* @__PURE__ */ T("button", { type: "button", className: "bl-companion-compress" + (V !== null && V >= 85 ? " bl-companion-compress-urgent" : ""), disabled: !B, onClick: () => {
                    R();
                  }, children: [
                    /* @__PURE__ */ k("svg", { width: "11", height: "11", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ k("path", { d: "M8 2v4m0 0-2-2m2 2 2-2M8 14v-4m0 0-2 2m2-2 2 2M2.5 8h11" }) }),
                    /* @__PURE__ */ k("span", { children: s(A ? "metrics.compressing" : "metrics.compress") })
                  ] })
                ] })
              ] })
            ] }) })
          ] }),
          ye && /* @__PURE__ */ T("div", { className: "bl-companion-card", children: [
            /* @__PURE__ */ T("div", { className: "bl-companion-card-head", children: [
              /* @__PURE__ */ k("span", { className: "bl-companion-card-title", children: s("companion.runtime") }),
              /* @__PURE__ */ k("span", { className: "bl-companion-card-idx", children: ye.activeCount > 0 ? s("companion.activeCount", String(ye.activeCount)) : Ue("RUN") })
            ] }),
            !!ye.subagents.length && /* @__PURE__ */ k("ul", { className: "bl-companion-run-list", children: ye.subagents.map((_) => /* @__PURE__ */ T("li", { className: "bl-companion-run-item", title: _.label, children: [
              /* @__PURE__ */ k("span", { className: "bl-companion-dot" + (_.active ? " bl-companion-dot-active" : " bl-companion-dot-dim"), "aria-hidden": "true" }),
              /* @__PURE__ */ k("span", { className: "bl-companion-run-text", children: _.label }),
              _.meta && /* @__PURE__ */ k("span", { className: "bl-companion-run-meta", children: _.meta })
            ] }, _.id)) }),
            !!ye.processes.length && /* @__PURE__ */ k("ul", { className: "bl-companion-run-list", children: ye.processes.map((_) => /* @__PURE__ */ T("li", { className: "bl-companion-run-item", title: _.command, children: [
              /* @__PURE__ */ k("span", { className: "bl-companion-dot" + (_.active ? " bl-companion-dot-active" : _.exitCode ? " bl-companion-dot-attention" : ""), "aria-hidden": "true" }),
              /* @__PURE__ */ k("span", { className: "bl-companion-run-text", children: _.command }),
              /* @__PURE__ */ k("span", { className: "bl-companion-run-meta", children: _.active ? s("companion.runtime") : _.exitCode === null ? "\u2014" : `#${_.exitCode}` })
            ] }, _.id)) })
          ] }),
          i && /* @__PURE__ */ k(
            en,
            {
              store: i,
              idx: Ue("QUOTA"),
              onRefresh: () => {
                i.ensure({ force: !0, connectionId: m?.connectionId, profile: m?.profile });
              }
            }
          )
        ] })
      ]
    }
  );
}

// src/features/companion/messages.ts
var Io = {
  en: { companion: {
    idle: "Connected",
    disconnected: "Disconnected",
    thinking: "Thinking\u2026",
    speaking: "Streaming",
    rate: "tok/s",
    done: "Done",
    attention: "Waiting on you",
    sleeping: "Asleep",
    overview: "Overview",
    review: "Review",
    fileList: "Files",
    branch: "Branch",
    created: "Added",
    edited: "Updated",
    deleted: "Deleted",
    outputs: "Output",
    context: "Context",
    contextDetails: "Toggle context breakdown",
    usedPrefix: "Used",
    freeSpace: "Available",
    contextFiles: "Loaded files",
    runtime: "Running",
    activeCount: (e) => e + " active",
    cat_conversation: "Messages",
    cat_system_prompt: "System",
    cat_tool_definitions: "Tools",
    cat_rules: "Rules",
    cat_skills: "Skills",
    cat_mcp: "MCP",
    cat_subagent_definitions: "Subagents",
    cat_memory: "Memory",
    collapse: "Return to small avatar",
    pane: "Companion panel",
    rename: "Rename"
  } },
  zh: { companion: {
    idle: "\u5DF2\u8FDE\u63A5",
    disconnected: "\u672A\u8FDE\u63A5",
    thinking: "\u6B63\u5728\u601D\u8003\u2026",
    speaking: "\u8F93\u51FA\u4E2D",
    rate: "tok/s",
    done: "\u5B8C\u6210",
    attention: "\u7B49\u4F60\u51B3\u5B9A",
    sleeping: "\u7761\u7740\u4E86",
    overview: "\u6982\u89C8",
    review: "\u5BA1\u67E5",
    fileList: "\u6587\u4EF6\u5217\u8868",
    branch: "\u5206\u652F",
    created: "\u65B0\u589E",
    edited: "\u4FEE\u6539",
    deleted: "\u5220\u9664",
    outputs: "\u4EA7\u51FA",
    context: "\u4E0A\u4E0B\u6587",
    contextDetails: "\u5C55\u5F00\u6216\u6536\u8D77\u4E0A\u4E0B\u6587\u6784\u6210",
    usedPrefix: "\u5DF2\u4F7F\u7528",
    freeSpace: "\u53EF\u7528\u7A7A\u95F4",
    contextFiles: "\u5DF2\u52A0\u8F7D\u89C4\u5219",
    runtime: "\u8FD0\u884C\u4E2D",
    activeCount: (e) => e + " \u8FD0\u884C\u4E2D",
    cat_conversation: "\u5BF9\u8BDD\u6D88\u606F",
    cat_system_prompt: "\u7CFB\u7EDF\u63D0\u793A",
    cat_tool_definitions: "\u5DE5\u5177\u5B9A\u4E49",
    cat_rules: "\u89C4\u5219\u6587\u4EF6",
    cat_skills: "Skills",
    cat_mcp: "MCP \u5DE5\u5177",
    cat_subagent_definitions: "\u5B50\u667A\u80FD\u4F53",
    cat_memory: "\u8BB0\u5FC6",
    collapse: "\u7F29\u56DE\u5C0F\u5934\u50CF",
    pane: "\u5BA0\u7269\u9762\u677F",
    rename: "\u6539\u540D"
  } },
  ja: { companion: {
    idle: "\u63A5\u7D9A\u6E08\u307F",
    disconnected: "\u672A\u63A5\u7D9A",
    thinking: "\u601D\u8003\u4E2D\u2026",
    speaking: "\u51FA\u529B\u4E2D",
    rate: "tok/s",
    done: "\u5B8C\u4E86",
    attention: "\u5FDC\u7B54\u5F85\u3061",
    sleeping: "\u7761\u7720\u4E2D",
    overview: "\u6982\u8981",
    review: "\u30EC\u30D3\u30E5\u30FC",
    fileList: "\u30D5\u30A1\u30A4\u30EB\u4E00\u89A7",
    branch: "\u30D6\u30E9\u30F3\u30C1",
    created: "\u8FFD\u52A0",
    edited: "\u66F4\u65B0",
    deleted: "\u524A\u9664",
    outputs: "\u6210\u679C\u7269",
    context: "\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8",
    contextDetails: "\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8\u5185\u8A33\u3092\u5207\u66FF",
    usedPrefix: "\u4F7F\u7528\u6E08\u307F",
    freeSpace: "\u7A7A\u304D\u5BB9\u91CF",
    contextFiles: "\u8AAD\u307F\u8FBC\u307F\u6E08\u307F",
    runtime: "\u5B9F\u884C\u4E2D",
    activeCount: (e) => e + " \u5B9F\u884C\u4E2D",
    cat_conversation: "\u30E1\u30C3\u30BB\u30FC\u30B8",
    cat_system_prompt: "\u30B7\u30B9\u30C6\u30E0",
    cat_tool_definitions: "\u30C4\u30FC\u30EB\u5B9A\u7FA9",
    cat_rules: "\u30EB\u30FC\u30EB",
    cat_skills: "Skills",
    cat_mcp: "MCP",
    cat_subagent_definitions: "\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8",
    cat_memory: "\u30E1\u30E2\u30EA",
    collapse: "\u5C0F\u3055\u3044\u30A2\u30D0\u30BF\u30FC\u306B\u623B\u3059",
    pane: "\u30B3\u30F3\u30D1\u30CB\u30AA\u30F3\u30D1\u30CD\u30EB",
    rename: "\u540D\u524D\u3092\u5909\u66F4"
  } }
};

// src/features/companion/index.tsx
import { Fragment as Yi, jsx as ot, jsxs as Bo } from "react/jsx-runtime";
function oc({ ctx: e, settings: t, runtime: n }) {
  let r = Mt(t.state), i = Mt(No.state.focusedSessionId), s = Mt(No.state.focusedStoredSessionId), l = Mt(n.visible), p = Mt(n.paneEnabled), a = Mt(n.frame), { sessionId: c, storedSessionId: o } = ec(), u = r["companion.placement"], d = r["companion.name"], m = c === i && (c === null || s === o), h = r["companion.avatar"] && m && !(p && l), v = On(null), f = On(null), b = On(null), y = On(null), [w, g] = nc(null);
  return tc(() => {
    let S = v.current, x = f.current, $ = b.current, L = y.current;
    if (!h || !S || !x || !$ || !L) {
      g(null);
      return;
    }
    let E;
    function A() {
      if (!S || !x || !$ || !L) return;
      let R = S.getBoundingClientRect(), O = window.innerWidth - $.getBoundingClientRect().width, z = L.getBoundingClientRect().height, V = Pr(u, R, x.getBoundingClientRect(), O, z);
      g((H) => R.width === 0 ? null : H?.x === V.x && H.y === V.y && H.mode === V.mode ? H : V);
    }
    function I() {
      E?.(), E = e.setTimeout(A, 0);
    }
    let P = new ResizeObserver(A);
    P.observe(S), P.observe(x), P.observe($), P.observe(L), window.addEventListener("resize", A);
    let N = No.paneVisibility, B = typeof N == "function" ? ["sessions", "files", $n].map((R) => N(R).listen(I)) : [];
    return A(), () => {
      P.disconnect(), window.removeEventListener("resize", A), E?.(), B.forEach((R) => R());
    };
  }, [e, h, u, c, o, r["layout.width"]]), /* @__PURE__ */ Bo(Yi, { children: [
    /* @__PURE__ */ ot("style", { children: Rr(d) + (m ? Mr(a.activity, r.motion) : "") }),
    h && /* @__PURE__ */ Bo(Yi, { children: [
      /* @__PURE__ */ Bo("div", { ref: v, "aria-hidden": "true", style: {
        position: "absolute",
        insetInline: 0,
        insetBlockStart: 0,
        height: 0,
        pointerEvents: "none"
      }, children: [
        /* @__PURE__ */ ot("span", { ref: b, style: {
          position: "absolute",
          insetInlineStart: 0,
          width: "calc(var(--workspace-right, 0px) + var(--portal-workspace-inset-end, 0px))",
          height: 0
        } }),
        /* @__PURE__ */ ot("span", { ref: y, style: {
          position: "absolute",
          insetInlineStart: 0,
          width: 0,
          height: "calc(var(--portal-workspace-inset-top, 0px) + var(--portal-chat-bar-height, 48px))"
        } })
      ] }),
      /* @__PURE__ */ ot("span", { ref: f, "aria-hidden": "true", style: { position: "fixed", inset: 0, pointerEvents: "none" } }),
      w && (w.mode === "figure" ? /* @__PURE__ */ ot(Gi, { runtime: n, name: d, x: w.x, y: w.y }) : /* @__PURE__ */ ot(Oi, { runtime: n, name: d, position: w.mode, x: w.x, y: w.y }))
    ] })
  ] });
}
function rc({ settings: e, runtime: t, onReturn: n, quotaStore: r }) {
  let i = Mt(e.state);
  return /* @__PURE__ */ ot(
    qi,
    {
      runtime: t,
      name: i["companion.name"],
      onReturn: i["companion.avatar"] ? n : void 0,
      onRename: (s) => e.set("companion.name", s),
      quotaStore: r
    }
  );
}
function Vi(e, t, n) {
  let r = Jl(!1), i = ei(e, t, r, () => {
    s || p();
  });
  e.register({ id: "companion-anchor", area: jl.top, render: () => /* @__PURE__ */ ot(oc, { ctx: e, settings: t, runtime: i }) });
  let s, l = () => /* @__PURE__ */ ot(rc, { settings: t, runtime: i, onReturn: () => i.setExpanded(!1), quotaStore: n });
  function p() {
    s = e.register({
      id: "companion",
      area: Zl,
      title: t.state.get()["companion.name"],
      data: { placement: "right", collapsible: !0, defaultCollapsed: !1, hideOnly: !0, width: "320px" },
      render: l
    }), r.set(!0);
  }
  function a() {
    s?.(), s = void 0, r.set(!1);
  }
  i.paneEnabled.get() && p(), i.scheduleRestore(), e.onDispose(t.state.listen((c, o) => {
    let u = c["companion.pane"];
    i.paneEnabled.set(u), u ? o["companion.pane"] ? r.get() && c["companion.name"] !== o["companion.name"] && p() : (p(), i.scheduleRestore()) : a();
  }));
}

// src/features/effort/index.tsx
var zi = {
  en: { effort: { label: "Reasoning effort", next: "next", nextHint: "Applies on the next turn", draft: "Start a session to set its reasoning effort", unavailable: "Reasoning effort is not available yet", error: "Could not change reasoning effort" } },
  zh: { effort: { label: "\u63A8\u7406\u5F3A\u5EA6", next: "\u4E0B\u8F6E", nextHint: "\u4E0B\u4E00\u8F6E\u751F\u6548", draft: "\u5F00\u59CB\u4F1A\u8BDD\u540E\u53EF\u8BBE\u7F6E\u63A8\u7406\u5F3A\u5EA6", unavailable: "\u6682\u672A\u53D6\u5F97\u63A8\u7406\u5F3A\u5EA6", error: "\u63A8\u7406\u5F3A\u5EA6\u4FEE\u6539\u5931\u8D25" } },
  ja: { effort: { label: "\u63A8\u8AD6\u5F37\u5EA6", next: "\u6B21\u56DE", nextHint: "\u6B21\u306E\u30BF\u30FC\u30F3\u3067\u9069\u7528", draft: "\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u958B\u59CB\u3059\u308B\u3068\u63A8\u8AD6\u5F37\u5EA6\u3092\u8A2D\u5B9A\u3067\u304D\u307E\u3059", unavailable: "\u63A8\u8AD6\u5F37\u5EA6\u3092\u53D6\u5F97\u3067\u304D\u307E\u305B\u3093", error: "\u63A8\u8AD6\u5F37\u5EA6\u3092\u5909\u66F4\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F" } }
};

// src/features/model-menu.tsx
import { MODEL_MENU_ROW_AREA as ic } from "@hermes/plugin-sdk";
import { jsx as Hi } from "react/jsx-runtime";
var Wi = {
  openai: "M1.5 8h3l2-5 3 10 2-5h3",
  xai: "M2 13 14 3M3 9a5 5 0 0 1 8-5M13 7a5 5 0 0 1-8 5",
  deepseek: "M1.5 6.5q3-4 6.5 0t6.5 0M1.5 10q3-4 6.5 0t6.5 0",
  anthropic: "m2 12 5-9 5 9M5 9h5m0-6 4.5 9",
  nous: "m8 1.5 1.8 4.7L14.5 8l-4.7 1.8L8 14.5l-1.8-4.7L1.5 8l4.7-1.8Z"
};
function Qi(e) {
  e.register({
    area: ic,
    id: "provider-marks",
    data: {
      decorate({ provider: t }) {
        let n = t.toLowerCase().split(/[-_]/)[0];
        return Object.hasOwn(Wi, n) ? { icon: /* @__PURE__ */ Hi(
          "svg",
          {
            "aria-hidden": "true",
            viewBox: "0 0 16 16",
            width: "16",
            height: "16",
            fill: "none",
            stroke: "var(--theme-primary)",
            strokeWidth: "1.35",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            children: /* @__PURE__ */ Hi("path", { d: Wi[n] })
          }
        ) } : null;
      }
    }
  });
}

// src/features/tool-icons/index.tsx
import { useEffect as ac, useRef as sc } from "react";
import { useValue as lc } from "@hermes/plugin-sdk";
import { jsx as Gn, jsxs as dc } from "react/jsx-runtime";
var qn = {
  search: {
    fixed: "M2 18h6m-5 3h3",
    moving: "M15 9a5.6 5.6 0 1 1-11.2 0A5.6 5.6 0 0 1 15 9Zm-1.6 4.2 5.8 5.8M6.6 8.5q.3-1.9 2.3-2.3",
    frames: [{ transform: "translateX(-1px)" }, { transform: "translateX(1.5px)" }, { transform: "translateX(-1px)" }]
  },
  read: {
    fixed: "M5 3h10l4 4v14H5zM15 3v4.5h4M9 11h6.5M9 14h6.5M9 17h4",
    moving: "M3 11h3",
    frames: [{ transform: "translateY(0)", easing: "steps(1, end)" }, { transform: "translateY(3px)", offset: 0.34, easing: "steps(1, end)" }, { transform: "translateY(6px)", offset: 0.67, easing: "steps(1, end)" }, { transform: "translateY(0)" }]
  },
  image: {
    fixed: "M6 4h14v13M3 7h14v13H3zM5.5 17l3-3.5 2.3 2 2.6-3 1.5 1.7",
    moving: "M10 9v3.5m-1.75-1.75h3.5",
    frames: [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }]
  },
  edit: {
    fixed: "M3 20h16M3 17h5",
    moving: "m8 15.5 1-4L17.5 3l3 3-8.5 8.5zM15.5 5l3 3",
    frames: [{ transform: "translate(-1px, .5px)" }, { transform: "translate(1.5px, -.7px)" }, { transform: "translate(-1px, .5px)" }]
  },
  command: {
    fixed: "M2.5 4.5h19v14h-19zM6 21h12M6.3 8.5l3 2.8-3 2.8",
    moving: "M12 14.4h4.8",
    frames: [{ opacity: 1, easing: "steps(1, end)" }, { opacity: 0, offset: 0.5, easing: "steps(1, end)" }, { opacity: 1 }]
  }
}, cc = {
  search_files: "search",
  list_files: "search",
  tool_search: "search",
  skills_list: "search",
  web_search: "search",
  session_search: "search",
  session_search_recall: "search",
  read_file: "read",
  skill_view: "read",
  web_extract: "read",
  vision_analyze: "image",
  browser_take_screenshot: "image",
  edit_file: "edit",
  write_file: "edit",
  patch: "edit",
  terminal: "command",
  execute_code: "command"
};
function pc({ kind: e, settings: t }) {
  let n = sc(null), { motion: r } = lc(t.state);
  return ac(() => {
    let i = n.current;
    if (!i || r !== "full") return;
    let s = window.matchMedia("(prefers-reduced-motion: reduce)"), l;
    function p() {
      if (l?.cancel(), l = void 0, document.hidden || !document.hasFocus() || s.matches) return;
      let a = e === "command" || e === "read" ? "linear" : "ease-in-out";
      l = i.animate(qn[e].frames, {
        duration: 1100,
        iterations: 1 / 0,
        easing: a
      });
    }
    return p(), s.addEventListener("change", p), document.addEventListener("visibilitychange", p), window.addEventListener("blur", p), window.addEventListener("focus", p), () => {
      l?.cancel(), s.removeEventListener("change", p), document.removeEventListener("visibilitychange", p), window.removeEventListener("blur", p), window.removeEventListener("focus", p);
    };
  }, [e, r]), /* @__PURE__ */ Gn("path", { ref: n, d: qn[e].moving, stroke: "var(--theme-primary, currentColor)" });
}
function Xi(e, t) {
  let n = {};
  for (let [r, i] of Object.entries(cc))
    n[r] = function({ running: l }) {
      return /* @__PURE__ */ dc(
        "svg",
        {
          "aria-hidden": "true",
          "data-blueline-action": i,
          width: "16",
          height: "16",
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: "2",
          strokeLinecap: "round",
          strokeLinejoin: "round",
          children: [
            /* @__PURE__ */ Gn("path", { d: qn[i].fixed }),
            l ? /* @__PURE__ */ Gn(pc, { kind: i, settings: t }) : /* @__PURE__ */ Gn("path", { d: qn[i].moving })
          ]
        }
      );
    };
  e.register({ area: "transcript.toolRowIcon", id: "manga-tool-icons", data: { icons: n } });
}

// src/features/metrics/index.tsx
import {
  COMPOSER_AREAS as xc,
  Popover as yc,
  PopoverContent as vc,
  PopoverTrigger as kc,
  atom as ma,
  host as Qe,
  usePluginI18n as wc,
  useValue as ln
} from "@hermes/plugin-sdk";
import { useEffect as ba, useId as Sc, useState as fa } from "react";

// src/features/metrics/card.tsx
import {
  host as ee,
  reasoningEffortLabel as na,
  usePluginI18n as oa,
  useValue as ft
} from "@hermes/plugin-sdk";
import { useEffect as rn, useRef as gt, useState as Ae } from "react";

// src/features/effort/model.ts
var we = ["none", "minimal", "low", "medium", "high", "xhigh"];
function Yn(e) {
  return e === "max" || e === "ultra" ? we.length - 1 : e === null ? 0 : we.indexOf(e);
}
function Ki(e) {
  return we[Math.round(Math.max(0, Math.min(1, e)) * (we.length - 1))];
}
function Ui(e, t) {
  return e === "max" || e === "ultra" ? t < 0 ? "xhigh" : e : we[Math.max(0, Math.min(we.length - 1, Yn(e) + t))];
}
function To(e) {
  if (typeof e != "string") return null;
  let t = e.trim().toLowerCase();
  return t === "max" || t === "ultra" || we.some((n) => t === n) ? t : null;
}
var Vn = { value: null, wire: "", saving: !1, deferred: !1 };
function ji({ sessionId: e, profile: t, request: n, publish: r, reportError: i }) {
  if (!e) throw new Error("A live session is required for reasoning controls");
  let s = { key: "reasoning", session_id: e, profile: t }, l = Vn, p = 0, a = !1, c = 0, o = -1, u = -1, d;
  function m(b) {
    a || (l = b, r(l));
  }
  function h(b) {
    return d?.value === b ? d?.wire ?? "" : "";
  }
  async function v() {
    if (l.saving || a) return;
    let b = ++p;
    try {
      let y = await n("config.get", s);
      if (a || p !== b || l.deferred) return;
      let w = To(y?.value);
      m({ ...l, value: w, wire: h(w) });
    } catch {
    }
  }
  async function f(b) {
    if (a || l.saving || l.value === null || b === l.value) return;
    let y = l, w = c, g = u;
    p += 1, m({ value: b, wire: "", saving: !0, deferred: !1 });
    try {
      let S = await n("config.set", {
        ...s,
        value: b,
        scope: "session"
      });
      if (S?.ok === !1) throw new Error("Reasoning update refused");
      let x = S?.status === "deferred" && o <= w, $ = x ? S : await n("config.get", s), L = To($?.value);
      if (!L || L !== b) throw new Error("Session did not confirm the selected reasoning effort");
      u = x ? w : -1, m({ value: L, wire: x ? "" : h(L), saving: !1, deferred: x });
    } catch (S) {
      if (!a) {
        let x = y.deferred && o <= g;
        u = x ? g : -1, m({ ...y, deferred: x }), i(S);
      }
      await v();
    }
  }
  return {
    refresh: v,
    commit: f,
    observe(b) {
      if (b && typeof b == "object") {
        let y = b;
        d = {
          value: To(y.reasoning_effort),
          wire: typeof y.reasoning_effort_wire == "string" ? y.reasoning_effort_wire : ""
        };
      }
      v();
    },
    startTurn() {
      o = c, l.deferred && c > u && (u = -1, m({ ...l, deferred: !1 })), v();
    },
    endTurn() {
      c += 1;
    },
    dispose() {
      a = !0, p += 1;
    }
  };
}

// src/features/metrics/presets.ts
var Zi = "blueline.modelPresets.v1", uc = new Set(we);
function Do(e) {
  if (typeof e != "string") return "medium";
  let t = e.trim().toLowerCase();
  return t === "max" || t === "ultra" ? "xhigh" : uc.has(t) ? t : "medium";
}
function zn(e, t) {
  let n = e.trim().toLowerCase();
  return n ? n.includes("openai") || n === "codex" ? "OpenAI" : n.includes("xai") || n.includes("grok") ? "Grok" : n === "nous" ? "Nous" : n.includes("deepseek") ? "DS" : n.includes("anthropic") || n.includes("claude") ? "Claude" : n.includes("openrouter") ? "OR" : n.includes("gemini") || n.includes("google") ? "Gemini" : n.includes("moonshot") || n.includes("kimi") ? "Kimi" : (t || e).trim().split(/[\s(·]/)[0].slice(0, 8) || e.slice(0, 8) : "Model";
}
function Oo(e) {
  let t = typeof e?.provider == "string" ? e.provider.trim() : "", n = typeof e?.model == "string" ? e.model.trim() : "", r = [], i = [], s = /* @__PURE__ */ new Set(), l = Array.isArray(e?.providers) ? e.providers : [];
  for (let p of l) {
    if (!p || typeof p != "object") continue;
    let a = p, c = typeof a.slug == "string" ? a.slug.trim() : "";
    if (!c || !(a.authenticated === !0 || a.is_current === !0 || c === t)) continue;
    let u = Array.isArray(a.models) ? a.models.filter((h) => typeof h == "string" && h.trim().length > 0).map((h) => h.trim()) : [], d = [...new Set(u)];
    if (c === t && n && !d.includes(n) && d.unshift(n), d.length === 0) continue;
    let m = zn(c, typeof a.name == "string" ? a.name : void 0);
    r.push({ slug: c, label: m, models: d });
    for (let h of d) {
      let v = `${c}::${h}`;
      s.has(v) || (s.add(v), i.push({ provider: c, provLabel: m, model: h }));
    }
  }
  if (n && t && !s.has(`${t}::${n}`)) {
    let p = zn(t);
    r.unshift({ slug: t, label: p, models: [n] }), i.unshift({ provider: t, provLabel: p, model: n });
  }
  return { currentProvider: t, currentModel: n, providers: r, choices: i };
}
function Wn(e, t) {
  if (t && t === e.currentModel && e.currentProvider) return e.currentProvider;
  let n = e.choices.filter((r) => r.model === t);
  return n.length === 1 ? n[0].provider : "";
}
function mc(e) {
  if (!Array.isArray(e)) return null;
  let t = [], n = /* @__PURE__ */ new Set();
  for (let r of e) {
    if (!r || typeof r != "object") continue;
    let i = r, s = typeof i.id == "string" && i.id.trim() ? i.id.trim() : "", l = typeof i.name == "string" && i.name.trim() ? i.name.trim().slice(0, 20) : "", p = typeof i.provider == "string" ? i.provider.trim() : "", a = typeof i.model == "string" ? i.model.trim() : "";
    !s || !l || !a || n.has(s) || (n.add(s), t.push({ id: s, name: l, provider: p, model: a, effort: Do(i.effort) }));
  }
  return t;
}
function Go(e) {
  return mc(e.get(Zi, null)) ?? [];
}
function qo(e, t) {
  e.set(Zi, t);
}
function Ji(e, t) {
  let n = t.name.trim().slice(0, 20), r = t.model.trim();
  if (!n || !r) return [...e];
  let i = {
    id: "cart-" + Date.now().toString(36) + "-" + e.length,
    name: n,
    provider: t.provider.trim(),
    model: r,
    effort: Do(t.effort ?? "medium")
  };
  return [...e, i];
}
function ea(e, t) {
  return e.filter((n) => n.id !== t);
}
function ta(e, t, n, r) {
  let i = t.trim().replace(/-fast$/, "");
  return !i || e.model.trim().replace(/-fast$/, "") !== i || e.provider && e.provider !== n ? !1 : r !== null && Do(r) === e.effort;
}

// src/features/metrics/switch.ts
function Yo(e, t) {
  if (!e.model || [e.model, e.provider].some((n) => /\s/.test(n) || n.startsWith("-")))
    throw new Error("Invalid model or provider");
  return e.model + (e.provider ? " --provider " + e.provider : "") + (t && e.effort ? " --reasoning " + e.effort : "") + " --session";
}
function on(e, t) {
  return e.model === t.model && (!e.provider || e.provider === t.provider);
}
function bc(e) {
  let t = e;
  return ["revision_conflict", "stale_generation"].includes(t?.data?.reason ?? t?.message ?? "");
}
async function Hn(e, t, n, r, i, s, l = !1) {
  async function p() {
    try {
      if (r) return await e("session.info", t);
      let a = await e("model.options", { ...t, explicit_only: !0 }), c = n.effort && await e("config.get", { ...t, key: "reasoning" });
      return { ...a, reasoning_effort: c ? c.value : void 0 };
    } catch {
      return;
    }
  }
  for (let a = 0; ; a++) {
    if (!i()) return { status: "unconfirmed" };
    if (l) {
      let d = await p();
      if (!d || !on(n, d) || !i()) return { status: "unconfirmed" };
      if (d.reasoning_effort === n.effort) return { status: "switched" };
    }
    let c;
    try {
      let d = l ? await e("config.set", { ...t, key: "reasoning", scope: "session", value: n.effort }) : r ? await e("session.model", { ...t, payload: {
        model: n.model,
        ...n.provider && { provider: n.provider },
        ...n.effort && { reasoning: n.effort }
      }, ...s?.token && { confirm: s.token } }) : await e("config.set", {
        ...t,
        key: "model",
        value: Yo(n, !0),
        ...s && { confirm_expensive_model: !0 }
      });
      if (d?.confirm_required) return { status: "confirm", token: d.confirm, message: d.confirm_message };
      if (d?.ok === !1 || d?.status === "refused") throw new Error(d.status ?? "refused");
      if (d?.deferred || d?.status === "deferred") return { status: "deferred" };
      if (!l && r && d && on(n, d) && (!n.effort || n.effort === d.effort))
        return { status: "switched" };
    } catch (d) {
      c = d;
    }
    let o = await p(), u = o && on(n, o);
    if (u && (!n.effort || o.reasoning_effort === n.effort)) return { status: "switched" };
    if (!(!a && o && bc(c) && i() && !s && (!l || u))) {
      if (u && n.effort && o.reasoning_effort) return { status: "effortPending" };
      if (c && o && i()) throw c;
      return { status: "unconfirmed" };
    }
  }
}

// src/features/metrics/card.tsx
import { jsx as G, jsxs as te } from "react/jsx-runtime";
var an = /* @__PURE__ */ new Map(), Vo = ["Off", "Min", "Low", "Med", "High", "Max"];
function fc(e) {
  return e === null ? 3 : Yn(e);
}
function gc({
  value: e,
  wire: t,
  saving: n,
  deferred: r,
  editable: i,
  onCommit: s,
  onRefresh: l
}) {
  let p = oa(U), [a, c] = Ae(null), o = gt(null), u = gt(null), d = i && !n, m = fc(e), h = a !== null ? Math.round(a * (we.length - 1)) : m, v = we[h] ?? "medium", f = a !== null ? a : m / (we.length - 1), b = (f * 100).toFixed(2), y = Vo[h] ?? "Med", w = a !== null ? na(v) : e ? na(e, t) : y;
  function g(S) {
    let x = o.current?.getBoundingClientRect();
    if (!x?.width) return f;
    let $ = 9;
    return Math.max(0, Math.min(1, (S.clientX - x.left - $) / Math.max(1, x.width - $ * 2)));
  }
  return /* @__PURE__ */ te("div", { className: "bl-gb-slider-deck", style: { opacity: i ? 1 : 0.72 }, children: [
    /* @__PURE__ */ te("div", { className: "bl-gb-slider-head", children: [
      /* @__PURE__ */ G("span", { children: p("metrics.thinkPower") }),
      /* @__PURE__ */ te("span", { className: "bl-gb-slider-readout", children: [
        r && /* @__PURE__ */ G("span", { className: "bl-gb-next", children: p("metrics.deferred") }),
        /* @__PURE__ */ G("strong", { role: "status", children: n ? "\u2026" : `LV.${h} ${y}` })
      ] })
    ] }),
    /* @__PURE__ */ te(
      "div",
      {
        ref: o,
        role: "slider",
        tabIndex: 0,
        "aria-label": p("metrics.thinkPower"),
        "aria-valuemin": 0,
        "aria-valuemax": we.length - 1,
        "aria-valuenow": h,
        "aria-valuetext": w,
        "aria-disabled": !d,
        className: "bl-gb-track-zone" + (a !== null ? " bl-gb-dragging" : "") + (d ? " bl-gb-interactive" : ""),
        onFocus: l,
        onKeyDown: (S) => {
          if (d && (S.key === "ArrowLeft" || S.key === "ArrowRight")) {
            S.preventDefault(), S.stopPropagation();
            let x = Ui(e ?? "medium", S.key === "ArrowLeft" ? -1 : 1);
            x !== "max" && x !== "ultra" && s(x);
          }
        },
        onPointerDown: (S) => {
          !d || S.button !== 0 || (S.currentTarget.focus(), S.currentTarget.setPointerCapture(S.pointerId), u.current = S.pointerId, c(g(S)));
        },
        onPointerMove: (S) => {
          u.current === S.pointerId && c(g(S));
        },
        onPointerUp: (S) => {
          if (u.current !== S.pointerId) return;
          let x = g(S);
          u.current = null, c(null), d && s(Ki(x));
        },
        onLostPointerCapture: () => {
          u.current = null, c(null);
        },
        children: [
          /* @__PURE__ */ te("div", { className: "bl-gb-rail", "aria-hidden": "true", children: [
            /* @__PURE__ */ G("div", { className: "bl-gb-rail-fill", style: { width: b + "%" } }),
            we.map((S, x) => /* @__PURE__ */ G(
              "span",
              {
                className: "bl-gb-stop" + (x <= h ? " bl-gb-stop-on" : ""),
                style: { left: x / (we.length - 1) * 100 + "%" }
              },
              S
            )),
            /* @__PURE__ */ G("span", { className: "bl-gb-thumb", style: { left: b + "%" }, children: /* @__PURE__ */ G("svg", { width: "9", height: "9", viewBox: "0 0 10 10", fill: "currentColor", "aria-hidden": "true", children: /* @__PURE__ */ G("path", { d: "M5 0.5 6.2 3.8 9.5 5 6.2 6.2 5 9.5 3.8 6.2 0.5 5 3.8 3.8Z" }) }) })
          ] }),
          /* @__PURE__ */ G("div", { className: "bl-gb-scale", children: Vo.map((S, x) => /* @__PURE__ */ G(
            "span",
            {
              className: x === h ? "bl-gb-scale-active" : void 0,
              onPointerDown: ($) => {
                d && ($.stopPropagation(), s(we[x]));
              },
              children: S
            },
            S
          )) })
        ]
      }
    )
  ] });
}
function ra({
  ctx: e,
  settings: t,
  titleId: n,
  initialCatalog: r,
  onCatalogLoaded: i,
  drafts: s
}) {
  let l = oa(U), p = ft(ee.state.model), a = ft(ee.state.activeSessionId), c = ft(ee.state.focusedSessionId), o = a === c ? p : "", u = ft(ee.state.focusedSessionOwner), d = ft(ee.state.connectionId), m = ft(ee.state.profile) || "default", h = ft(ee.state.gateway), v = u?.connectionId ?? d, f = u?.profile ?? m, b = !!(c && v && h === "open"), y = ft(s.state), w = y && y.connectionId === v && y.profile === f && y.sessionId === c ? y : null, g = r ?? Oo(null), S = o || g.currentModel, x = Wn(g, S), [$, L] = Ae(g), [E, A] = Ae(g.choices.length === 0), [I, P] = Ae(x), [N, B] = Ae(() => o || g.currentModel || ""), [R, O] = Ae(x), [z, V] = Ae(() => Go(e.storage)), [H, ce] = Ae(!1), [ge, ne] = Ae(""), [be, de] = Ae(!1), [ue, Re] = Ae(null), [Ce, Xe] = Ae(null), [Ke, st] = Ae(Vn), [xt, Se] = Ae("high"), ye = gt(null), _e = gt(!1), Me = be || w?.status === "switching" || Ke.saving, yt = gt(null), vt = gt(0), Ue = gt(""), At = gt(null);
  rn(() => {
    o && (B(o), O(Wn($, o)));
  }, [o]), rn(() => {
    H && At.current?.focus();
  }, [H]), rn(() => {
    yt.current = null, !(h !== "open" || v === d && f === m) && (yt.current = ee.profileRoutes().then(
      (F) => F.find((j) => j.connectionId === v && j.profile === f)
    ).catch(() => {
    }));
  }, [h, v, f, d, m]), rn(() => {
    if (h !== "open") return;
    let F = !1;
    return g.choices.length === 0 && A(!0), (async () => {
      try {
        let he = vt.current, ze = await je("model.options", {
          explicit_only: !0,
          ...c ? { session_id: c } : { profile: f }
        });
        if (F) return;
        let Ee = Oo(ze);
        if (L(Ee), i?.(Ee), vt.current !== he) return;
        let Z = c ? Ue.current || Ee.currentModel : ee.state.model.get() || Ee.currentModel, fe = Wn(Ee, Z);
        Z && B(Z), fe ? (O(fe), P((pe) => pe && Ee.providers.some((pt) => pt.slug === pe) ? pe : fe)) : Ee.providers[0] && P((pe) => pe && Ee.providers.some((pt) => pt.slug === pe) ? pe : Ee.providers[0].slug), V(Go(e.storage));
      } catch {
      } finally {
        F || A(!1);
      }
    })(), () => {
      F = !0;
    };
  }, [e.storage, h, v, f, d, m, c]), rn(() => {
    if (!b || !c || !v) {
      ye.current = null, st(Vn);
      return;
    }
    let F = ji({
      sessionId: c,
      profile: f,
      request: async (Z, fe) => {
        if (ee.state.focusedSessionId.get() !== c) throw new Error("Focused session changed");
        return je(Z, fe);
      },
      publish: st,
      reportError: (Z) => ee.notifyError(Z, e.i18n.t("effort.error"), { id: "blueline-effort" })
    });
    ye.current = F;
    let j = (Z) => Z.session_id === c && !Z.replayed && (!Z.connectionId || Z.connectionId === v) && (!Z.profile || Z.profile === f), he = e.onEvent("session.info", (Z) => {
      if (!j(Z)) return;
      let fe = Z.payload;
      fe?.model && (Ue.current = fe.model, B(fe.model), fe.provider && O(fe.provider)), F.observe(fe);
    }), ze = e.onEvent("message.start", (Z) => {
      j(Z) && F.startTurn();
    }), Ee = e.onEvent("message.complete", (Z) => {
      j(Z) && F.endTurn();
    });
    return F.refresh(), () => {
      ye.current = null, F.dispose(), he(), ze(), Ee();
    };
  }, [e, b, c, v, f]);
  let lt = b ? Ke.value : xt;
  async function je(F, j) {
    if (ee.state.gateway.get() !== "open") throw new Error(l("metrics.switchError"));
    if (v === ee.state.connectionId.get() && f === ee.state.profile.get())
      return ee.request(F, j);
    let he = await yt.current;
    if (!he || he.connectionId !== v || he.profile !== f) throw new Error(l("metrics.switchError"));
    return ee.requestProfile(he, F, j);
  }
  async function Te(F, j, he, ze = !1, Ee) {
    if (_e.current || Me) return;
    s.clear(), _e.current = !0, de(!0), vt.current++, Re(l("metrics.switching")), Xe(null);
    let Z = JSON.stringify([v, f, c]), fe = /* @__PURE__ */ Symbol();
    an.set(Z, fe);
    try {
      if (h !== "open" || ee.state.focusedSessionId.get() !== c) throw new Error(l("metrics.switchError"));
      if (!c) {
        if (ee.state.focusedStoredSessionId.get() || !v) throw new Error(l("metrics.switchError"));
        s.submit(v, f, { model: F, provider: j, effort: he });
        return;
      }
      let pe = () => {
        let Kt = ee.state.focusedSessionOwner.get();
        return an.get(Z) === fe && ee.state.focusedSessionId.get() === c && (Kt?.connectionId ?? ee.state.connectionId.get()) === v && (Kt?.profile ?? ee.state.profile.get() ?? "default") === f;
      }, pt = { session_id: c, profile: f }, Xa = v === d && f === m ? ee.getGateway?.()?.sessionWire === "canonical" : (await je("session.info", pt).catch((Kt) => {
        if (Kt?.code !== -32601) throw Kt;
        return { desktop_protocol: void 0 };
      })).desktop_protocol === "hermes-gateway-v1", kt = await Hn(
        je,
        pt,
        { model: F, provider: j, effort: he },
        Xa,
        pe,
        ze ? { token: Ee } : void 0
      );
      if (!pe()) return;
      if (kt.status === "confirm") {
        Xe({ model: F, provider: j, effort: he, token: kt.token, message: kt.message || l("metrics.confirmExpensive") }), Re(null);
        return;
      }
      (kt.status === "switched" || kt.status === "effortPending") && (B(F), j && (O(j), P(j))), Re(l("metrics." + kt.status)), he && kt.status !== "deferred" && ye.current?.refresh();
    } catch (pe) {
      if (an.get(Z) !== fe || ee.state.focusedSessionId.get() !== c) return;
      Re(l("metrics.switchError")), ee.notifyError(pe, l("metrics.switchError"), { id: "blueline-model-switch" });
    } finally {
      an.get(Z) === fe && an.delete(Z), _e.current = !1, de(!1);
    }
  }
  function Qt(F) {
    b && ye.current ? ye.current.commit(F) : !c && !ee.state.focusedStoredSessionId.get() && (ee.composer.submit("new", "/reasoning " + F) ? Se(F) : Re(l("effort.error")));
  }
  function _t() {
    let F = ge.trim();
    if (!F || !N || !R) {
      ce(!1), ne("");
      return;
    }
    let j = Ji(z, {
      name: F,
      provider: R,
      model: N,
      effort: lt
    });
    V(j), qo(e.storage, j), ce(!1), ne("");
  }
  function _(F) {
    let j = ea(z, F);
    V(j), qo(e.storage, j);
  }
  let oe = I && $.providers.some((F) => F.slug === I) ? I : R && $.providers.some((F) => F.slug === R) ? R : $.providers[0]?.slug ?? "", Ve = oe ? $.choices.filter((F) => F.provider === oe) : $.choices, ct = R ? zn(R).toUpperCase() : "MODEL", Xt = t.motion === "full";
  return /* @__PURE__ */ te("div", { className: "bl-gb-shell", "aria-labelledby": n, children: [
    /* @__PURE__ */ te("div", { className: "bl-gb-top-stripe", children: [
      /* @__PURE__ */ te("span", { className: "bl-gb-led-wrap", children: [
        /* @__PURE__ */ G("span", { className: "bl-gb-led", "aria-hidden": "true" }),
        "POWER"
      ] }),
      /* @__PURE__ */ G("span", { className: "bl-gb-lines", "aria-hidden": "true" }),
      /* @__PURE__ */ G("span", { id: n, children: "BLUELINE POCKET" })
    ] }),
    /* @__PURE__ */ te("div", { className: "bl-gb-grid", children: [
      /* @__PURE__ */ te("div", { className: "bl-gb-bay", children: [
        /* @__PURE__ */ te("div", { className: "bl-gb-bay-head", children: [
          /* @__PURE__ */ G("span", { children: l("metrics.cartridges") }),
          /* @__PURE__ */ G("span", { children: String(z.length).padStart(2, "0") })
        ] }),
        /* @__PURE__ */ G("div", { className: "bl-gb-carts", children: z.length === 0 ? /* @__PURE__ */ G("div", { className: "bl-gb-bay-empty", children: l("metrics.emptyCartridges") }) : z.map((F) => {
          let j = ta(F, N, R, lt), he = Yn(F.effort);
          return /* @__PURE__ */ te("div", { className: "bl-gb-cart" + (j ? " bl-gb-cart-active" : ""), children: [
            /* @__PURE__ */ G(
              "button",
              {
                type: "button",
                className: "bl-gb-cart-btn",
                disabled: Me || h !== "open",
                onClick: () => {
                  Te(F.model, F.provider, F.effort);
                },
                children: /* @__PURE__ */ te("div", { className: "bl-gb-cart-sticker", children: [
                  /* @__PURE__ */ G("div", { className: "bl-gb-cart-top", children: /* @__PURE__ */ te("span", { className: "bl-gb-cart-name", children: [
                    j ? "\u25B6 " : "",
                    F.name
                  ] }) }),
                  /* @__PURE__ */ G("div", { className: "bl-gb-cart-sub", title: F.model, children: F.model }),
                  /* @__PURE__ */ te("div", { className: "bl-gb-cart-lvl", children: [
                    /* @__PURE__ */ G("span", { className: "bl-gb-dots", "aria-hidden": "true", children: [0, 1, 2, 3, 4].map((ze) => /* @__PURE__ */ G("i", { className: ze < he ? "bl-gb-dot-on" : void 0 }, ze)) }),
                    /* @__PURE__ */ G("span", { className: "bl-gb-cart-badge", children: Vo[he] ?? "Med" })
                  ] })
                ] })
              }
            ),
            /* @__PURE__ */ G(
              "button",
              {
                type: "button",
                className: "bl-gb-cart-del",
                "aria-label": l("metrics.deleteCartridge"),
                title: l("metrics.deleteCartridge"),
                onClick: () => _(F.id),
                children: "\xD7"
              }
            )
          ] }, F.id);
        }) }),
        H ? /* @__PURE__ */ te("div", { className: "bl-gb-save-row", children: [
          /* @__PURE__ */ G(
            "input",
            {
              ref: At,
              type: "text",
              value: ge,
              maxLength: 20,
              placeholder: l("metrics.cartridgePlaceholder"),
              onChange: (F) => ne(F.target.value),
              onKeyDown: (F) => {
                F.key === "Enter" && _t(), F.key === "Escape" && (F.stopPropagation(), ce(!1), ne(""));
              }
            }
          ),
          /* @__PURE__ */ G("button", { type: "button", onClick: _t, children: l("metrics.saveOk") })
        ] }) : /* @__PURE__ */ G(
          "button",
          {
            type: "button",
            className: "bl-gb-add-btn",
            disabled: !N || !R,
            onClick: () => ce(!0),
            children: l("metrics.saveCartridge")
          }
        )
      ] }),
      /* @__PURE__ */ te("div", { className: "bl-gb-right", children: [
        /* @__PURE__ */ te("div", { className: "bl-gb-bezel", children: [
          /* @__PURE__ */ te("div", { className: "bl-gb-bezel-top", children: [
            /* @__PURE__ */ G("span", { children: l("metrics.modelSelect") }),
            /* @__PURE__ */ G("span", { children: w ? l("metrics." + w.status) : ue ?? ct })
          ] }),
          /* @__PURE__ */ te("div", { className: "bl-gb-lcd", children: [
            $.providers.length > 0 && /* @__PURE__ */ G("div", { className: "bl-gb-lcd-tabs", children: $.providers.map((F) => /* @__PURE__ */ G(
              "button",
              {
                type: "button",
                className: "bl-gb-lcd-tab" + (oe === F.slug ? " bl-gb-lcd-tab-on" : ""),
                onClick: () => P(F.slug),
                children: F.label
              },
              F.slug
            )) }),
            Ce ? /* @__PURE__ */ te("div", { className: "bl-gb-confirm", children: [
              /* @__PURE__ */ G("p", { children: Ce.message }),
              /* @__PURE__ */ te("div", { className: "bl-gb-confirm-actions", children: [
                /* @__PURE__ */ G(
                  "button",
                  {
                    type: "button",
                    className: "bl-gb-confirm-yes",
                    disabled: Me || h !== "open",
                    onClick: () => {
                      Te(Ce.model, Ce.provider, Ce.effort, !0, Ce.token);
                    },
                    children: l("metrics.confirmYes")
                  }
                ),
                /* @__PURE__ */ G(
                  "button",
                  {
                    type: "button",
                    className: "bl-gb-confirm-no",
                    onClick: () => Xe(null),
                    children: l("metrics.confirmNo")
                  }
                )
              ] })
            ] }) : /* @__PURE__ */ G("div", { className: "bl-gb-lcd-list", children: E && Ve.length === 0 ? /* @__PURE__ */ G("div", { className: "bl-gb-lcd-empty", children: l("metrics.loadingModels") }) : Ve.length === 0 ? /* @__PURE__ */ G("div", { className: "bl-gb-lcd-empty", children: N || l("metrics.noModels") }) : Ve.map((F) => {
              let j = F.model === N && (!R || F.provider === R);
              return /* @__PURE__ */ te(
                "button",
                {
                  type: "button",
                  className: "bl-gb-lcd-row" + (j ? " bl-gb-lcd-row-on" : ""),
                  disabled: Me || h !== "open",
                  onClick: () => {
                    Te(F.model, F.provider);
                  },
                  children: [
                    /* @__PURE__ */ te("span", { className: "bl-gb-lcd-name", title: F.model, children: [
                      /* @__PURE__ */ G("span", { className: j && Xt ? "bl-gb-blink" : void 0, children: j ? "\u25B6 " : "  " }),
                      F.model
                    ] }),
                    /* @__PURE__ */ G("small", { children: F.provLabel })
                  ]
                },
                F.provider + "::" + F.model
              );
            }) })
          ] })
        ] }),
        /* @__PURE__ */ G(
          gc,
          {
            value: lt,
            wire: b ? Ke.wire : "",
            saving: Me,
            deferred: b ? Ke.deferred : !1,
            editable: h === "open",
            onCommit: Qt,
            onRefresh: () => {
              ye.current?.refresh();
            }
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ te("div", { className: "bl-gb-footer", children: [
      /* @__PURE__ */ G("span", { children: l("metrics.consoleHint") }),
      /* @__PURE__ */ te("span", { className: "bl-gb-speaker", "aria-hidden": "true", children: [
        /* @__PURE__ */ G("i", {}),
        /* @__PURE__ */ G("i", {}),
        /* @__PURE__ */ G("i", {}),
        /* @__PURE__ */ G("i", {}),
        /* @__PURE__ */ G("i", {})
      ] })
    ] })
  ] });
}

// src/features/metrics/draft-switch.ts
import { atom as hc, host as Be } from "@hermes/plugin-sdk";
function ia(e) {
  let t = hc(null), n;
  e.onDispose(() => n?.());
  function r(i, s, l) {
    if (n) throw new Error(e.i18n.t("metrics.switching"));
    let p = Be.getGateway?.()?.sessionWire === "canonical", a = Yo(l, !p), c = "/model " + (p && !l.provider ? l.model : a), o = { connectionId: i, profile: s, sessionId: null, status: "switching" }, u = !0, d = !1, m = null, h = null, v = [], f = () => Be.state.connectionId.get() === i && (Be.state.profile.get() || "default") === s;
    function b(g) {
      u && (u = !1, v.forEach((S) => S()), n = void 0, t.set({ ...o, status: g }));
    }
    function y() {
      if (!u) return;
      let g = Be.state.activeSessionId.get();
      if (!f() || m && g !== m) {
        b("unconfirmed");
        return;
      }
      if (!g || (m = g, o.sessionId !== g && (o.sessionId = g, t.set({ ...o })), d || h !== g || Be.state.focusedSessionId.get() !== g)) return;
      d = !0;
      let S = () => u && f() && Be.state.activeSessionId.get() === g && Be.state.focusedSessionId.get() === g;
      if (!p || !l.effort) {
        b("switched");
        return;
      }
      Promise.resolve().then(() => Hn(
        Be.request,
        { session_id: g, profile: s },
        l,
        !0,
        S,
        void 0,
        !0
      )).then((x) => b(x.status), () => b("effortPending"));
    }
    function w(g) {
      let S = g.session_id, x = g.payload;
      !S || !x || g.replayed || m && m !== S || g.connectionId && g.connectionId !== i || g.profile && g.profile !== s || p && (x.operation !== "model" || x.status && !["committed", "applied"].includes(x.status)) || !on(l, x) || !p && l.effort && x.reasoning_effort !== l.effort || (h = S, y());
    }
    n = () => b("unconfirmed"), v.push(
      e.onEvent(p ? "session.updated" : "session.info", w),
      Be.state.activeSessionId.listen(y),
      Be.state.focusedSessionId.listen(y),
      Be.state.connectionId.listen(y),
      Be.state.profile.listen(y),
      e.setTimeout(() => b("unconfirmed"), 6e4)
    ), t.set({ ...o });
    try {
      if (!Be.composer.submit("new", c)) throw new Error(e.i18n.t("metrics.switchError"));
    } catch (g) {
      throw b("switchError"), g;
    }
    y();
  }
  return { state: t, submit: r, clear() {
    n || t.set(null);
  } };
}

// src/features/metrics/model.ts
var zo = { rate: null, ttftMs: null }, sn = { startedAt: null, turn: null, samples: [], sealed: !1, ttftMs: null };
function aa(e, t, n) {
  let r = t.payload && typeof t.payload == "object" ? t.payload : {}, i = typeof r.turn_id == "string" ? r.turn_id : null;
  if (t.replayed) return e;
  if (t.type === "message.start")
    return !e.sealed && (e.startedAt !== null && (!i || i === e.turn) || e.samples.length && (!i || !e.turn || i === e.turn)) ? e : { ...sn, turn: i, startedAt: n };
  if (e.sealed || i && e.turn && i !== e.turn) return e;
  if (t.type === "message.delta") {
    let s = Nt(e.samples, r, n);
    if (s === e.samples) return e;
    let l = e.ttftMs ?? (e.startedAt === null ? null : Math.max(0, n - e.startedAt));
    return { ...e, samples: s, ttftMs: l, turn: e.turn ?? i };
  }
  return t.type === "message.complete" || t.type === "error" ? { ...sn, sealed: !0, ttftMs: e.ttftMs } : e;
}
function sa(e, t) {
  return { rate: e.samples.length ? Ft(e.samples, t) : null, ttftMs: e.ttftMs };
}

// src/features/metrics/style.ts
var la = `
.bl-metrics-slot,.bl-metrics-context-card{--bl-gb-shell:light-dark(#EAE6DC,#202432);--bl-gb-hi:light-dark(#F8F5EE,#2B3042);--bl-gb-lo:light-dark(#CFC9BA,#131620);--bl-gb-bezel:light-dark(#565B69,#141721);--bl-gb-bezel-in:light-dark(#3C404C,#0B0D14);--bl-gb-lcd:light-dark(#DCE3D3,#14222B);--bl-gb-lcd-ink:light-dark(#1B2920,#B7F0D4);--bl-gb-lcd-muted:light-dark(#526356,#6AA38C);--bl-gb-primary:light-dark(${re.paper.primary},${re.ink.primary});--bl-gb-primary-soft:color-mix(in srgb,var(--bl-gb-primary) 13%,transparent);--bl-gb-red:light-dark(#C83E4D,#F06D7A);--bl-gb-muted:light-dark(${re.paper.mutedForeground},${re.ink.mutedForeground});--bl-gb-thumb:light-dark(#FFFFFF,#1C1E26)}
.bl-metrics-slot{display:inline-flex;align-items:center;width:max-content;height:2.25rem}
.bl-metrics-button{display:inline-flex;align-items:center;justify-content:center;width:22px;height:24px;padding:0;border:0;border-radius:${C.control}px;background:transparent;color:var(--theme-foreground);cursor:pointer;white-space:nowrap}
.bl-metrics-button:hover,.bl-metrics-button:focus-visible{background:var(--theme-accent,var(--ui-bg-tertiary));color:var(--theme-primary)}
.bl-metrics-context-card{font-size:12px;color:var(--theme-foreground)}
.bl-gb-shell{padding:12px 13px 11px;border-radius:${C.card}px ${C.card}px ${C.composer}px ${C.card}px;background:linear-gradient(180deg,var(--bl-gb-hi) 0%,var(--bl-gb-shell) 100%);border:1.5px solid var(--bl-gb-lo);box-shadow:0 12px 28px rgba(0,0,0,.16),inset 0 1.5px 0 rgba(255,255,255,.45),inset 0 -2px 0 rgba(0,0,0,.08)}
.bl-gb-top-stripe{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;font:700 9.5px/1 var(--dt-font-mono,monospace);letter-spacing:.09em;color:var(--bl-gb-muted)}
.bl-gb-lines{flex:1;height:5px;border-radius:${C.tubeMouth}px;background:linear-gradient(180deg,var(--bl-gb-red) 0 2px,transparent 2px 3px,var(--bl-gb-primary) 3px 5px);opacity:.82}
.bl-gb-led-wrap{display:inline-flex;align-items:center;gap:5px}
.bl-gb-led{width:6px;height:6px;border-radius:${C.round};background:var(--bl-gb-red);box-shadow:0 0 5px var(--bl-gb-red)}
.bl-gb-grid{display:grid;grid-template-columns:162px minmax(0,1fr);gap:11px;align-items:stretch}
.bl-gb-bay{display:flex;flex-direction:column;gap:6px;min-height:268px;padding:7px;border-radius:${C.control}px;background:light-dark(rgba(0,0,0,.05),rgba(0,0,0,.28));box-shadow:inset 0 2px 4px rgba(0,0,0,.14),0 1px 0 rgba(255,255,255,.28)}
.bl-gb-bay-head{display:flex;align-items:center;justify-content:space-between;font:700 9px/1 var(--dt-font-mono,monospace);letter-spacing:.06em;color:var(--bl-gb-muted)}
.bl-gb-carts{display:grid;gap:6px;flex:1;align-content:start;max-height:204px;overflow-y:auto}
.bl-gb-bay-empty{padding:22px 6px;text-align:center;font:10.5px/1.4 var(--dt-font-mono,monospace);color:var(--bl-gb-muted);opacity:.78}
.bl-gb-cart{position:relative;border-radius:${C.inline}px ${C.control}px ${C.inline}px ${C.inline}px;border:1.3px solid var(--bl-gb-lo);background:linear-gradient(180deg,var(--bl-gb-hi),var(--bl-gb-shell));box-shadow:0 2px 0 var(--bl-gb-lo),inset 0 1px 0 rgba(255,255,255,.45);transition:border-color 120ms ease,transform 90ms ease}
.bl-gb-cart::before{content:"";position:absolute;top:3px;left:7px;right:15px;height:3.5px;pointer-events:none;background:repeating-linear-gradient(180deg,var(--bl-gb-lo) 0 1px,transparent 1px 2.3px);opacity:.78}
.bl-gb-cart-active{border-color:var(--bl-gb-primary);box-shadow:0 2px 0 var(--bl-gb-primary),0 0 0 1.5px var(--bl-gb-primary-soft)}
.bl-gb-cart-btn{width:100%;padding:9px 6px 6px;border:0;background:transparent;color:var(--theme-foreground);text-align:left;cursor:pointer;display:block}
.bl-gb-cart-btn:disabled{opacity:.6;cursor:default}
.bl-gb-cart-btn:focus-visible{outline:2px solid var(--dt-ring);outline-offset:-1px;border-radius:inherit}
.bl-gb-cart-sticker{padding:6px 7px;border-radius:${C.inline}px;background:var(--bl-gb-hi);border:1px solid var(--bl-gb-lo);display:grid;gap:4px}
.bl-gb-cart-active .bl-gb-cart-sticker{background:var(--bl-gb-primary);color:light-dark(#FFFFFF,#101219);border-color:var(--bl-gb-primary)}
.bl-gb-cart-top{display:flex;align-items:center;justify-content:space-between;gap:4px;padding-right:14px}
.bl-gb-cart-name{font-size:12px;font-weight:700;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-gb-cart-sub{font:600 11px/1.25 var(--dt-font-mono,monospace);color:var(--theme-foreground);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-gb-cart-active .bl-gb-cart-sub{color:light-dark(#FFFFFF,#101219)}
.bl-gb-cart-lvl{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:1px}
.bl-gb-dots{display:inline-flex;gap:2.5px}
.bl-gb-dots i{display:block;width:4.5px;height:4.5px;border-radius:${C.tubeMouth}px;background:currentColor;opacity:.28}
.bl-gb-dots i.bl-gb-dot-on{opacity:1}
.bl-gb-cart-badge{padding:1.5px 6px;border-radius:${C.pill}px;font:700 10.5px/1.2 var(--dt-font-mono,monospace);letter-spacing:.02em;background:var(--bl-gb-primary-soft);color:var(--bl-gb-primary);border:1px solid color-mix(in srgb,var(--bl-gb-primary) 42%,transparent)}
.bl-gb-cart-active .bl-gb-cart-badge{background:light-dark(rgba(255,255,255,.94),rgba(16,18,25,.9));color:light-dark(${re.paper.primary},${re.ink.primary});border-color:transparent}
.bl-gb-cart-del{position:absolute;top:11px;right:9px;width:14px;height:14px;padding:0;border:0;border-radius:${C.round};background:transparent;color:var(--bl-gb-muted);font-size:11px;font-weight:700;line-height:1;cursor:pointer;opacity:0;transition:opacity 110ms ease,color 110ms ease}
.bl-gb-cart-active .bl-gb-cart-del{color:light-dark(rgba(255,255,255,.8),rgba(16,18,25,.8))}
.bl-gb-cart:hover .bl-gb-cart-del,.bl-gb-cart-del:focus-visible{opacity:.95}
.bl-gb-cart-del:hover{color:var(--bl-gb-red)}
.bl-gb-add-btn{width:100%;padding:5px 6px;border-radius:${C.inline}px;border:1.2px dashed var(--bl-gb-primary);background:transparent;color:var(--bl-gb-primary);font:700 10.5px/1.2 var(--dt-font-mono,monospace);cursor:pointer;transition:background 120ms ease}
.bl-gb-add-btn:hover:not(:disabled){background:var(--bl-gb-primary-soft)}
.bl-gb-add-btn:disabled{opacity:.45;cursor:default}
.bl-gb-save-row{display:flex;gap:4px}
.bl-gb-save-row input{flex:1;min-width:0;padding:4px 6px;border-radius:${C.inline}px;border:1.3px solid var(--bl-gb-primary);background:var(--bl-gb-hi);color:var(--theme-foreground);font:11px/1.2 var(--dt-font-mono,monospace);outline:none}
.bl-gb-save-row button{padding:4px 7px;border-radius:${C.inline}px;border:0;background:var(--bl-gb-primary);color:light-dark(#FFFFFF,#101219);font:700 10.5px/1 var(--dt-font-mono,monospace);cursor:pointer}
.bl-gb-right{display:grid;gap:10px;align-content:start;min-width:0}
.bl-gb-bezel{padding:7px 8px 8px;border-radius:${C.control}px ${C.control}px ${C.bubble}px ${C.control}px;background:var(--bl-gb-bezel);box-shadow:inset 0 2px 4px rgba(0,0,0,.35),0 1px 0 rgba(255,255,255,.32);display:grid;gap:5px}
.bl-gb-bezel-top{display:flex;align-items:center;justify-content:space-between;gap:6px;font:700 8.5px/1 var(--dt-font-mono,monospace);color:rgba(255,255,255,.76);letter-spacing:.07em}
.bl-gb-lcd{height:158px;padding:6px 7px;border-radius:${C.inline}px;background-color:var(--bl-gb-lcd);background-image:linear-gradient(rgba(0,0,0,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.04) 1px,transparent 1px);background-size:3px 3px;border:1.4px solid var(--bl-gb-bezel-in);box-shadow:inset 0 2px 5px rgba(0,0,0,.22);color:var(--bl-gb-lcd-ink);display:flex;flex-direction:column;gap:5px;overflow:hidden}
.bl-gb-lcd-tabs{display:flex;gap:4px;flex-wrap:wrap;flex:0 0 auto;min-height:20px}
.bl-gb-lcd-tab{padding:2px 6px;border-radius:${C.tubeMouth}px;border:1px solid var(--bl-gb-lcd-muted);background:transparent;color:var(--bl-gb-lcd-muted);font:700 9.5px/1.2 var(--dt-font-mono,monospace);cursor:pointer}
.bl-gb-lcd-tab-on{background:var(--bl-gb-lcd-ink);color:var(--bl-gb-lcd);border-color:var(--bl-gb-lcd-ink)}
.bl-gb-lcd-list{flex:1 1 auto;min-height:0;display:grid;align-content:start;gap:1px;overflow-y:auto}
.bl-gb-lcd-row{width:100%;display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3.5px 5px;border-radius:${C.tubeMouth}px;border:0;background:transparent;color:var(--bl-gb-lcd-ink);font:600 10.5px/1.3 var(--dt-font-mono,monospace);cursor:pointer;text-align:left}
.bl-gb-lcd-row:hover:not(:disabled){background:rgba(0,0,0,.08)}
.bl-gb-lcd-row-on{background:var(--bl-gb-lcd-ink);color:var(--bl-gb-lcd)}
.bl-gb-lcd-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-gb-lcd-row small{flex:0 0 auto;font-size:9px;opacity:.75}
.bl-gb-lcd-empty{padding:10px 4px;text-align:center;font:10.5px/1.4 var(--dt-font-mono,monospace);color:var(--bl-gb-lcd-muted)}
.bl-gb-blink{animation:bl-gb-blink 1.1s steps(1) infinite}
.bl-gb-confirm{display:grid;gap:6px;padding:4px 2px;font:10.5px/1.4 var(--dt-font-mono,monospace)}
.bl-gb-confirm p{margin:0}
.bl-gb-confirm-actions{display:flex;gap:6px;justify-content:flex-end}
.bl-gb-confirm-yes,.bl-gb-confirm-no{padding:3px 8px;border-radius:${C.tubeMouth}px;border:1px solid var(--bl-gb-lcd-ink);font:700 10px/1.2 var(--dt-font-mono,monospace);cursor:pointer}
.bl-gb-confirm-yes{background:var(--bl-gb-lcd-ink);color:var(--bl-gb-lcd)}
.bl-gb-confirm-no{background:transparent;color:var(--bl-gb-lcd-ink)}
.bl-gb-slider-deck{padding:9px 10px 8px;border-radius:${C.control}px;background:var(--bl-gb-hi);border:1.2px solid var(--bl-gb-lo);box-shadow:inset 0 1px 0 rgba(255,255,255,.45);display:grid;gap:6px;user-select:none}
.bl-gb-slider-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font:700 9.5px/1 var(--dt-font-mono,monospace);letter-spacing:.06em;color:var(--bl-gb-muted)}
.bl-gb-slider-readout{display:inline-flex;align-items:center;gap:5px}
.bl-gb-slider-readout strong{font:700 12px/1 var(--dt-font-mono,monospace);color:var(--bl-gb-primary)}
.bl-gb-next{padding:1px 5px;border-radius:${C.pill}px;background:var(--bl-gb-primary-soft);color:var(--bl-gb-primary);font:700 9px/1.3 var(--dt-font-mono,monospace)}
.bl-gb-track-zone{width:100%;padding:9px 9px 2px;touch-action:none;outline:none;cursor:default;border-radius:${C.inline}px}
.bl-gb-interactive{cursor:grab}
.bl-gb-dragging{cursor:grabbing}
.bl-gb-track-zone:focus-visible{box-shadow:0 0 0 2px var(--dt-ring)}
.bl-gb-rail{position:relative;height:6px;border-radius:${C.pill}px;background:light-dark(#DCD7CA,#141722);box-shadow:inset 0 1.5px 2.5px rgba(0,0,0,.18),0 1px 0 rgba(255,255,255,.35)}
.bl-gb-rail-fill{position:absolute;inset:0 auto 0 0;border-radius:inherit;background:linear-gradient(90deg,color-mix(in srgb,var(--bl-gb-primary) 78%,#ffffff),var(--bl-gb-primary));transition:width 100ms ease}
.bl-gb-dragging .bl-gb-rail-fill{transition:none}
.bl-gb-stop{position:absolute;top:50%;width:5px;height:5px;border-radius:${C.round};background:var(--bl-gb-thumb);border:1.2px solid color-mix(in srgb,var(--bl-gb-muted) 50%,transparent);transform:translate(-50%,-50%);pointer-events:none}
.bl-gb-stop-on{border-color:var(--bl-gb-primary);background:var(--bl-gb-primary)}
.bl-gb-thumb{position:absolute;top:50%;width:18px;height:18px;border-radius:${C.round};background:var(--bl-gb-thumb);color:var(--bl-gb-primary);border:1.7px solid var(--bl-gb-primary);box-shadow:0 2px 5px rgba(0,0,0,.18),0 0 0 2.5px var(--bl-gb-primary-soft);display:grid;place-items:center;transform:translate(-50%,-50%);pointer-events:none;transition:left 100ms ease,transform 90ms ease,box-shadow 120ms ease}
.bl-gb-dragging .bl-gb-thumb{transition:transform 80ms ease;transform:translate(-50%,-50%) scale(1.12);box-shadow:0 3px 8px color-mix(in srgb,var(--bl-gb-primary) 32%,transparent),0 0 0 4px var(--bl-gb-primary-soft)}
.bl-gb-interactive:hover .bl-gb-thumb{box-shadow:0 2px 6px color-mix(in srgb,var(--bl-gb-primary) 26%,transparent),0 0 0 3px var(--bl-gb-primary-soft)}
.bl-gb-scale{display:flex;justify-content:space-between;margin:9px -7px 0;font:600 9.5px/1 var(--dt-font-mono,monospace);color:var(--bl-gb-muted)}
.bl-gb-scale span{width:26px;text-align:center;cursor:pointer;padding:2px 0;transition:color 110ms ease}
.bl-gb-scale span:hover{color:var(--theme-foreground)}
.bl-gb-scale-active{color:var(--bl-gb-primary);font-weight:700}
.bl-gb-footer{display:flex;align-items:center;justify-content:space-between;margin-top:8px;font:700 8.5px/1 var(--dt-font-mono,monospace);letter-spacing:.07em;color:var(--bl-gb-muted)}
.bl-gb-speaker{display:inline-flex;gap:3.5px;transform:rotate(-24deg);margin-right:4px}
.bl-gb-speaker i{display:block;width:2.5px;height:12px;border-radius:${C.tubeMouth}px;background:var(--bl-gb-lo);box-shadow:inset 0 1px 1.5px rgba(0,0,0,.3)}
@media (prefers-reduced-motion:reduce){.bl-gb-blink{animation:none}}
@keyframes bl-gb-blink{0%,49%{opacity:1}50%,100%{opacity:.22}}
@keyframes bl-metrics-open{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes bl-metrics-close{from{opacity:1;transform:none}to{opacity:0;transform:translateY(6px)}}
`;

// src/features/metrics/tracker.ts
function ca(e) {
  return e.sessionId && e.connectionId && e.profile && e.storedSessionId ? JSON.stringify([e.connectionId, e.profile, e.storedSessionId]) : null;
}
function pa({ focus: e, watchFocus: t, onEvent: n, timeout: r, now: i, publish: s, history: l }) {
  let p = e(), a = ca(p), c = u(), o;
  function u() {
    let b = a ? l?.get(a) ?? null : null;
    return b === null ? sn : { ...sn, ttftMs: b };
  }
  function d() {
    o?.(), o = void 0;
    let b = i();
    s(sa(c, b));
    let y = ut(c.samples, b)[0];
    y && (o = r(d, Math.max(1, y.at + 1e3 - b)));
  }
  function m() {
    let b = e(), y = b.sessionId === p.sessionId && b.connectionId === p.connectionId && b.profile === p.profile;
    if (y && b.storedSessionId === p.storedSessionId) return;
    let w = y && !p.storedSessionId && !!b.storedSessionId;
    p = b, a = ca(p), w && a && (c.startedAt !== null || c.ttftMs !== null || c.sealed) ? l?.set(a, c.ttftMs) : c = u(), d();
  }
  function h(b) {
    if (m(), !p.sessionId || p.sessionId !== b.session_id || b.connectionId && b.connectionId !== p.connectionId || b.profile && p.profile && b.profile !== p.profile) return;
    let y = aa(c, b, i());
    y !== c && (a && y.ttftMs !== c.ttftMs && l?.set(a, y.ttftMs), c = y, d());
  }
  let v = t(m), f = ["message.start", "message.delta", "message.complete", "error"].map((b) => n(b, h));
  return d(), () => {
    v();
    for (let b of f) b();
    o?.();
  };
}

// src/features/metrics/ttft-history.ts
var da = "blueline.metrics.ttft";
function ua(e) {
  function t() {
    let n = e.get(da, []), r = Array.isArray(n) ? n.slice(-32) : [];
    return new Map(r.filter((i) => Array.isArray(i) && typeof i[0] == "string" && typeof i[1] == "number" && Number.isFinite(i[1]) && i[1] >= 0));
  }
  return {
    get: (n) => t().get(n) ?? null,
    set(n, r) {
      let i = t();
      r === null && !i.has(n) || (i.delete(n), r !== null && i.set(n, r), e.set(da, [...i].slice(-32)));
    }
  };
}

// src/features/metrics/messages.ts
var Wo = {
  en: { metrics: {
    title: "Model & Thinking Deck",
    contextTip: "Open Model & Thinking Deck to switch presets, models, and reasoning effort.",
    cartridges: "CARTRIDGES",
    emptyCartridges: "No cartridges yet",
    saveCartridge: "+ Save cartridge",
    cartridgePlaceholder: "Name, e.g. Coding",
    saveOk: "OK",
    deleteCartridge: "Delete cartridge",
    modelSelect: "DOT MATRIX \xB7 MODEL SELECT",
    thinkPower: "THINK POWER",
    loadingModels: "Loading models\u2026",
    noModels: "No models available",
    switching: "Switching\u2026",
    switched: "Switched",
    deferred: "Next turn",
    unconfirmed: "Awaiting session confirmation",
    effortPending: "Model set \xB7 effort not confirmed",
    switchError: "Could not switch model",
    confirmExpensive: "Confirm switch to this model?",
    confirmYes: "Confirm",
    confirmNo: "Cancel",
    consoleHint: "SELECT CART \xB7 SLIDE POWER",
    compress: "/compact",
    compressing: "Compressing\u2026",
    compressed: "Compressed",
    compressNoop: "Nothing to compress",
    compressPending: "Running in background",
    compressFailed: "Compress failed"
  } },
  zh: { metrics: {
    title: "\u6A21\u578B\u4E0E\u601D\u8003\u638C\u673A",
    contextTip: "\u6253\u5F00\u6A21\u578B\u4E0E\u601D\u8003\u638C\u673A\uFF0C\u4E00\u952E\u5207\u6362\u5E38\u7528\u642D\u914D\u3001\u591A\u8BA2\u9605\u6A21\u578B\u548C\u601D\u8003\u5F3A\u5EA6\u3002",
    cartridges: "CARTRIDGES",
    emptyCartridges: "\u6682\u65E0\u5361\u5E26",
    saveCartridge: "+ \u70E7\u5F55\u65B0\u5361\u5E26",
    cartridgePlaceholder: "\u5361\u5E26\u540D\uFF0C\u5982 \u5199\u4F5C",
    saveOk: "\u5B58",
    deleteCartridge: "\u5220\u9664\u5361\u5E26",
    modelSelect: "DOT MATRIX \xB7 MODEL SELECT",
    thinkPower: "THINK POWER",
    loadingModels: "\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u2026",
    noModels: "\u6682\u65E0\u53EF\u7528\u6A21\u578B",
    switching: "\u6B63\u5728\u5207\u6362\u2026",
    switched: "\u5DF2\u5207\u6362",
    deferred: "\u4E0B\u8F6E\u751F\u6548",
    unconfirmed: "\u5C1A\u672A\u786E\u8BA4\u5207\u6362\u7ED3\u679C",
    effortPending: "\u6A21\u578B\u5DF2\u5207\u6362\uFF0C\u63A8\u7406\u5F3A\u5EA6\u672A\u786E\u8BA4",
    switchError: "\u5207\u6362\u6A21\u578B\u5931\u8D25",
    confirmExpensive: "\u786E\u8BA4\u5207\u6362\u5230\u8BE5\u9AD8\u6210\u672C\u6A21\u578B\uFF1F",
    confirmYes: "\u786E\u8BA4",
    confirmNo: "\u53D6\u6D88",
    consoleHint: "SELECT CART \xB7 SLIDE POWER",
    compress: "/compact",
    compressing: "\u6B63\u5728\u538B\u7F29\u2026",
    compressed: "\u5DF2\u538B\u7F29",
    compressNoop: "\u6682\u65E0\u9700\u538B\u7F29",
    compressPending: "\u540E\u53F0\u538B\u7F29\u4E2D\u2026",
    compressFailed: "\u538B\u7F29\u5931\u8D25"
  } },
  ja: { metrics: {
    title: "\u30E2\u30C7\u30EB\uFF06\u63A8\u8AD6\u30B3\u30F3\u30BD\u30FC\u30EB",
    contextTip: "\u30D7\u30EA\u30BB\u30C3\u30C8\u30FB\u30E2\u30C7\u30EB\u30FB\u63A8\u8AD6\u5F37\u5EA6\u3092\u5207\u308A\u66FF\u3048\u307E\u3059\u3002",
    cartridges: "CARTRIDGES",
    emptyCartridges: "\u30AB\u30FC\u30C8\u30EA\u30C3\u30B8\u306A\u3057",
    saveCartridge: "+ \u30AB\u30FC\u30C8\u30EA\u30C3\u30B8\u4FDD\u5B58",
    cartridgePlaceholder: "\u540D\u524D\uFF08\u4F8B\uFF1A\u958B\u767A\uFF09",
    saveOk: "\u4FDD\u5B58",
    deleteCartridge: "\u524A\u9664",
    modelSelect: "DOT MATRIX \xB7 MODEL SELECT",
    thinkPower: "THINK POWER",
    loadingModels: "\u30E2\u30C7\u30EB\u8AAD\u8FBC\u4E2D\u2026",
    noModels: "\u5229\u7528\u53EF\u80FD\u306A\u30E2\u30C7\u30EB\u304C\u3042\u308A\u307E\u305B\u3093",
    switching: "\u5207\u66FF\u4E2D\u2026",
    switched: "\u5207\u66FF\u5B8C\u4E86",
    deferred: "\u6B21\u306E\u30BF\u30FC\u30F3",
    unconfirmed: "\u5207\u66FF\u7D50\u679C\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093",
    effortPending: "\u30E2\u30C7\u30EB\u5207\u66FF\u6E08\u307F\u30FB\u63A8\u8AD6\u5F37\u5EA6\u672A\u78BA\u8A8D",
    switchError: "\u30E2\u30C7\u30EB\u306E\u5207\u66FF\u306B\u5931\u6557\u3057\u307E\u3057\u305F",
    confirmExpensive: "\u3053\u306E\u30E2\u30C7\u30EB\u3078\u5207\u308A\u66FF\u3048\u307E\u3059\u304B\uFF1F",
    confirmYes: "\u78BA\u8A8D",
    confirmNo: "\u30AD\u30E3\u30F3\u30BB\u30EB",
    consoleHint: "SELECT CART \xB7 SLIDE POWER",
    compress: "/compact",
    compressing: "\u5727\u7E2E\u4E2D\u2026",
    compressed: "\u5727\u7E2E\u5B8C\u4E86",
    compressNoop: "\u5727\u7E2E\u4E0D\u8981",
    compressPending: "\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u5B9F\u884C\u4E2D",
    compressFailed: "\u5727\u7E2E\u5931\u6557"
  } }
};

// src/features/metrics/index.tsx
import { jsx as qe, jsxs as Ho } from "react/jsx-runtime";
function Rc(e) {
  let t = ma(zo), n = ma([]), r = ua(e.storage), i = 0, s, l = null;
  function p() {
    return i++ === 0 && (s = pa({
      focus: () => {
        let a = Qe.state.focusedSessionOwner.get();
        return {
          sessionId: Qe.state.focusedSessionId.get(),
          storedSessionId: Qe.state.focusedStoredSessionId.get(),
          connectionId: a?.connectionId ?? null,
          profile: a?.profile ?? null
        };
      },
      watchFocus(a) {
        let c = Qe.state.focusedSessionId.listen(a), o = Qe.state.focusedStoredSessionId.listen(a), u = Qe.state.focusedSessionOwner.listen(a);
        return () => {
          c(), o(), u();
        };
      },
      history: r,
      onEvent: e.onEvent,
      timeout: e.setTimeout,
      now: () => performance.now(),
      publish(a) {
        let c = t.get();
        if (a.rate !== null && a.rate > 0)
          l = a.rate;
        else if (c.rate !== null && a.rate === null && l !== null) {
          let o = [...n.get(), l].slice(-8);
          n.set(o), l = null;
        }
        (a.rate !== c.rate || a.ttftMs !== c.ttftMs) && t.set(a);
      }
    })), () => {
      --i === 0 && (s?.(), s = void 0, l = null, t.set(zo));
    };
  }
  return e.onDispose(() => {
    s?.(), s = void 0;
  }), { reading: t, rates: n, retain: p };
}
function Cc({ ctx: e, values: t, telemetry: n, drafts: r }) {
  let i = wc(U), s = Sc(), l = ln(Qe.state.focusedSessionId), p = ln(Qe.state.focusedSessionOwner), a = ln(Qe.state.connectionId), c = ln(Qe.state.profile), [o, u] = fa("closed"), d = JSON.stringify([p?.connectionId ?? a, p?.profile ?? c, l]), [m, h] = fa(null), v = Ge() ? 0 : t.motion === "reduced" ? 80 : 160;
  ba(n.retain, [n]), ba(() => {
    if (o === "closing") {
      if (v === 0) {
        u("closed");
        return;
      }
      return e.setTimeout(() => u("closed"), v);
    }
  }, [e, v, o]);
  let f = (b) => {
    u(b ? "open" : v ? "closing" : "closed");
  };
  return /* @__PURE__ */ Ho("div", { className: "bl-metrics-slot", children: [
    /* @__PURE__ */ qe("style", { children: la }),
    /* @__PURE__ */ Ho(yc, { open: o !== "closed", onOpenChange: f, children: [
      /* @__PURE__ */ qe(kc, { asChild: !0, children: /* @__PURE__ */ qe(
        "button",
        {
          className: "bl-metrics-button",
          type: "button",
          "aria-label": i("metrics.title"),
          title: i("metrics.contextTip"),
          children: /* @__PURE__ */ Ho("svg", { "aria-hidden": "true", width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.35", strokeLinecap: "round", strokeLinejoin: "round", children: [
            /* @__PURE__ */ qe("rect", { x: "3", y: "1.75", width: "10", height: "12.5", rx: "2.2" }),
            /* @__PURE__ */ qe("rect", { x: "4.8", y: "3.5", width: "6.4", height: "4.4", rx: "0.8" }),
            /* @__PURE__ */ qe("path", { d: "M5.4 10.7h2.2M6.5 9.6v2.2" }),
            /* @__PURE__ */ qe("circle", { cx: "10.4", cy: "10.2", r: "0.65", fill: "currentColor", stroke: "none" }),
            /* @__PURE__ */ qe("circle", { cx: "9.2", cy: "11.4", r: "0.65", fill: "currentColor", stroke: "none" })
          ] })
        }
      ) }),
      o !== "closed" && /* @__PURE__ */ qe(
        vc,
        {
          className: "bl-metrics-context-card",
          variant: "menu",
          side: "top",
          align: "start",
          sideOffset: 8,
          collisionPadding: 8,
          "aria-labelledby": s,
          style: {
            width: "min(464px, calc(100vw - 16px))",
            boxSizing: "border-box",
            padding: 0,
            borderRadius: C.card,
            border: "none",
            background: "transparent",
            backdropFilter: "none",
            boxShadow: "none",
            overflow: "visible",
            maxHeight: "min(calc(100vh - 16px), var(--radix-popover-content-available-height, 100vh))",
            animation: v ? (o === "closing" ? "bl-metrics-close" : "bl-metrics-open") + " " + v + "ms ease both" : "none"
          },
          onKeyDown: (b) => {
            b.key === "Escape" && (b.stopPropagation(), f(!1));
          },
          children: /* @__PURE__ */ qe(
            ra,
            {
              ctx: e,
              settings: t,
              titleId: s,
              initialCatalog: m?.scope === d ? m.catalog : void 0,
              onCatalogLoaded: (b) => h({ scope: d, catalog: b }),
              drafts: r
            },
            d
          )
        }
      )
    ] })
  ] });
}
function Ec({ ctx: e, settings: t, telemetry: n, drafts: r }) {
  let i = ln(t.state);
  return i["metrics.enabled"] ? /* @__PURE__ */ qe(Cc, { ctx: e, values: i, telemetry: n, drafts: r }) : null;
}
function ga(e, { settings: t }) {
  let n = Rc(e), r = ia(e);
  e.register({
    id: "metrics",
    area: xc.leading,
    render: () => /* @__PURE__ */ qe(Ec, { ctx: e, settings: t, telemetry: n, drafts: r })
  });
}

// src/features/opening/index.tsx
import {
  CHAT_EMPTY_AREA as Yc,
  COMPOSER_AREAS as Vc,
  atom as zc,
  host as Uo,
  useComposerSession as Wc,
  usePluginI18n as Hc,
  useTheme as Qc,
  useValue as Kn
} from "@hermes/plugin-sdk";
import { useId as Xc, useLayoutEffect as Kc, useRef as Xn, useState as Uc } from "react";

// src/features/opening/style.ts
var ha = `
  .bl-opening {
    position: relative;
    width: min(880px, 100%);
    container: bl-opening / inline-size;
    pointer-events: none;
    color: var(--theme-foreground);
  }
  .bl-opening-board {
    position: relative;
    isolation: isolate;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.58fr);
    align-items: center;
    gap: clamp(16px, 4cqi, 45px);
    overflow: hidden;
    padding: 20px 26px;
    height: clamp(154px, 38vh, 360px);
  }
  .bl-opening-grid {
    position: absolute;
    inset: 0;
    z-index: -1;
  }
  .bl-opening-grid::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(90deg, var(--bl-opening-grid-color) 1px, transparent 1px),
      linear-gradient(var(--bl-opening-grid-color) 1px, transparent 1px);
    background-size: 22px 22px;
    -webkit-mask-image: radial-gradient(ellipse at 45% 50%, #000 35%, transparent 57%);
    mask-image: radial-gradient(ellipse at 45% 50%, #000 35%, transparent 57%);
  }
  .bl-opening-notations {
    position: absolute;
    inset: 5px 16px auto 16px;
    display: flex;
    align-items: flex-start;
    gap: 16px;
  }
  .bl-opening-arcs {
    display: block;
    flex: 0 0 auto;
    width: min(136px, 32%);
    height: auto;
    overflow: visible;
    color: var(--bl-opening-pencil);
  }
  .bl-opening-equations {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    color: var(--bl-opening-notation);
    font: 10px var(--dt-font-mono, monospace);
  }
  .bl-opening-trace { width: 100%; max-height: 116px; overflow: visible; display: block; }
  .bl-opening-time {
    display: flex;
    justify-content: space-between;
    gap: 5px;
    color: var(--bl-opening-notation);
    font: 9px var(--dt-font-mono, monospace);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .bl-opening-wordmark { margin-top: clamp(12px, 3vh, 28px); }
  .bl-opening-underline {
    display: block;
    width: min(208px, 80%);
    height: 2px;
    background: var(--theme-primary);
    margin-top: 9px;
    transform-origin: left center;
  }
  .bl-opening-credit {
    margin-top: 7px;
    font: 10px var(--dt-font-mono, monospace);
    color: var(--bl-opening-notation);
  }
  .bl-opening-star {
    position: absolute;
    top: 16%;
    left: 49%;
    color: var(--theme-primary);
    opacity: .68;
    font-size: 17px;
  }
  .bl-opening-portrait {
    margin: 0;
    position: relative;
    align-self: center;
    overflow: hidden;
    height: clamp(154px, 31vh, 298px);
    border: 1px solid var(--dt-border);
    border-radius: ${C.card}px;
    background: var(--bl-opening-paper);
  }
  .bl-opening-portrait img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center bottom;
    mask-image: linear-gradient(#000 0 48%, transparent 52% 100%);
    mask-size: 100% 220%;
    mask-position: 0 0%;
  }
  .bl-opening-figure {
    position: absolute;
    z-index: 1;
    top: 6px;
    left: 8px;
    font: 9px var(--dt-font-mono, monospace);
    color: #151515;
  }
  .bl-opening-skip {
    position: absolute;
    z-index: 2;
    inset: 0;
    pointer-events: auto;
    cursor: pointer;
    border: 0;
    background: transparent;
  }
  @container bl-opening (max-width: 719px) {
    .bl-opening-board { grid-template-columns: minmax(0, 1fr); padding: 16px 22px; height: clamp(147px, 29vh, 240px); }
    .bl-opening-portrait { display: none; }
  }
  @media (max-height: 545px) {
    .bl-opening-board { grid-template-columns: minmax(0, 1fr); height: 144px; padding: 10px 16px; }
    .bl-opening-portrait, .bl-opening-equations { display: none; }
    .bl-opening-trace { max-height: 54px; }
    .bl-opening-wordmark { margin-top: 7px; }
  }
  @container bl-opening (max-width: 335px) {
    .bl-opening-time span:nth-child(even) { display: none; }
    .bl-opening-equations { display: none; }
  }
  .bl-opening-anchor { position: absolute; inset: 0 0 auto; height: 0; pointer-events: none; }
  .bl-opening-draft {
    --bl-draft-board-height: clamp(78px, 21vh - 44px, 184px);
    --bl-draft-chat-height: calc(100dvh - var(--composer-measured-height, 9rem) - var(--titlebar-height, 2rem));
    position: fixed;
    left: anchor(center);
    /* The dock is the fixed containing block. Measure up from its composer
       anchor using the viewport's chat height, rather than halving a dock offset. */
    bottom: calc(anchor(top) + max(8px, (var(--bl-draft-chat-height) - var(--bl-draft-board-height)) / 2));
    transform: translateX(-50%);
    width: min(680px, anchor-size(width));
    pointer-events: none;
  }
  @container chat-stage (min-height: 34rem) {
    .bl-opening-draft { bottom: calc(anchor(top) + 12px); }
  }
  .bl-opening-draft .bl-opening-board {
    grid-template-columns: minmax(0, 1fr);
    height: var(--bl-draft-board-height);
    padding: 8px 18px;
  }
  .bl-opening-draft .bl-opening-trace { max-height: clamp(38px, 13vh - 34px, 100px); }
  .bl-opening-draft .bl-opening-wordmark { margin-top: 4px; }
  @media (max-height: 600px) {
    .bl-opening-draft .bl-opening-equations { display: none; }
  }
`;

// src/features/opening/timeline.ts
function xa() {
  let e = /* @__PURE__ */ new Set();
  return (t, n, r, i) => {
    if (e.has(t)) return "still";
    let s = e.size === 0;
    return e.add(t), n === "off" || r === "off" || i ? "still" : n === "full" && s ? "full" : "short";
  };
}
var Lc = "cubic-bezier(.2,.7,.2,1)", cn = [{ opacity: 0 }, { opacity: 1 }], Fc = [{ maskPosition: "0 100%" }, { maskPosition: "0 0%" }];
function ya(e, t) {
  if (e === "still" || t === "off") return [];
  let n = t === "reduced" ? 0.5 : 1, r = (i, s, l, p) => ({
    target: i,
    start: s * n,
    duration: l * n,
    keyframes: p
  });
  return e === "short" ? [
    r("grid", 0, 240, cn),
    r("trace", 0, 400, cn),
    r("wordmark", 80, 320, cn),
    r("underline", 125, 275, cn)
  ] : [
    r("grid", 0, 300, cn),
    r("sketch", 200, 1100, [
      { maskPosition: "0 100%", opacity: 1, offset: 0 },
      { maskPosition: "0 0%", opacity: 1, offset: 7 / 11 },
      { maskPosition: "0 0%", opacity: 0.2, offset: 1 }
    ]),
    r("ink", 700, 600, Fc),
    r("trace", 900, 600, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }]),
    r("wordmark", 1200, 600, [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }]),
    r("underline", 1420, 380, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }]),
    r("star", 1470, 330, [{ opacity: 0.2 }, { opacity: 1, offset: 0.45 }, { opacity: 0.68 }])
  ];
}
function va(e, t) {
  return e.flatMap((n) => {
    let r = t(n.target);
    return !r || typeof r.animate != "function" ? [] : [r.animate(n.keyframes, { delay: n.start, duration: n.duration, easing: Lc, fill: "both" })];
  });
}
function ka(e, t, n, r) {
  return !(e || t === "off" || n === "off" || r);
}
function wa() {
  let e = [];
  for (let t = 0; t <= 500; t += 2) {
    let n = t / 500, r = Math.exp(-((n - 0.47) ** 2) / 0.022), i = Math.min(1, n * 9, (1 - n) * 9), s = 62 + 51 * r * i * Math.sin(Math.PI * (7 * n + 27 * n * n));
    e.push((t === 0 ? "M" : "L") + t + " " + s.toFixed(2));
  }
  return e.join(" ");
}

// src/features/opening/boot.tsx
import {
  TITLEBAR_AREAS as $c,
  host as Mc,
  usePluginI18n as Pc,
  useTheme as Ac,
  useValue as Sa
} from "@hermes/plugin-sdk";
import { useEffect as Qn, useId as _c, useLayoutEffect as Ic, useRef as Qo, useState as Xo } from "react";
import { jsx as D, jsxs as rt } from "react/jsx-runtime";
var Nc = 1100, Bc = 500, Tc = 450, Ra = 580, Dc = 8500, Oc = `
.bl-boot,.bl-boot:popover-open{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;z-index:1250;pointer-events:none;display:grid;place-items:center;overflow:hidden;background:var(--bl-boot-bg);color:var(--bl-boot-ink);opacity:1;transition:opacity ${Ra}ms cubic-bezier(.22,1,.36,1);user-select:none}
.bl-boot::backdrop{background:transparent;pointer-events:none}
.bl-boot-exiting,.bl-boot-exiting:popover-open{opacity:0}
.bl-boot-grid{position:absolute;inset:0;background-image:linear-gradient(to right,var(--bl-boot-grid) 1px,transparent 1px),linear-gradient(to bottom,var(--bl-boot-grid) 1px,transparent 1px);background-size:20px 20px;mask-image:radial-gradient(ellipse 68% 68% at 50% 50%,#000 32%,transparent 100%);opacity:0;animation:bl-boot-fade 460ms cubic-bezier(.22,1,.36,1) 40ms both}
.bl-boot-stamp{position:absolute;left:22px;top:44px;font:500 10px/1 var(--dt-font-mono,ui-monospace,monospace);letter-spacing:.14em;color:var(--bl-boot-muted);opacity:0;animation:bl-boot-fade 420ms ease 120ms both}
.bl-boot-corner{position:absolute;width:14px;height:14px;border-color:var(--bl-boot-accent-soft);border-style:solid;opacity:0;animation:bl-boot-fade 420ms ease 120ms both}
.bl-boot-c-tl{left:18px;top:38px;border-width:1.5px 0 0 1.5px;border-top-left-radius:${C.control}px}
.bl-boot-c-tr{right:18px;top:38px;border-width:1.5px 1.5px 0 0;border-top-right-radius:${C.control}px}
.bl-boot-c-bl{left:18px;bottom:18px;border-width:0 0 1.5px 1.5px;border-bottom-left-radius:${C.control}px}
.bl-boot-c-br{right:18px;bottom:18px;border-width:0 1.5px 1.5px 0;border-bottom-right-radius:${C.control}px}
.bl-boot-center{position:relative;display:grid;justify-items:center;gap:14px;transform:translateY(0) scale(1);opacity:1;transition:transform 480ms cubic-bezier(.22,1,.36,1),opacity 380ms cubic-bezier(.22,1,.36,1)}
.bl-boot-exiting .bl-boot-center{transform:translateY(-12px) scale(1.032);opacity:0}
.bl-boot-frame{position:relative;width:196px;height:196px;border-radius:${C.card}px;border:1.5px solid var(--bl-boot-accent-mid);background:linear-gradient(to right,var(--bl-boot-grid) 1px,transparent 1px),linear-gradient(to bottom,var(--bl-boot-grid) 1px,transparent 1px),var(--bl-boot-paper);background-size:16px 16px;overflow:hidden;box-shadow:0 14px 36px var(--bl-boot-shadow);animation:bl-boot-pop 560ms cubic-bezier(.22,1,.36,1) both}
.bl-boot-frame svg{position:absolute;inset:0;width:100%;height:100%;display:block;filter:var(--bl-boot-rig-filter)}
.bl-boot-bar{position:relative;width:196px;height:3px;border-radius:${C.pill}px;background:var(--bl-boot-accent-soft);overflow:hidden;opacity:0;animation:bl-boot-fade 400ms ease 140ms both}
.bl-boot-bar-fill{position:absolute;inset:0 auto 0 0;width:42%;border-radius:${C.pill}px;background:var(--bl-boot-accent);animation:bl-boot-slide 1.35s cubic-bezier(.45,.05,.55,.95) infinite;transition:width 320ms ease,background 240ms ease}
.bl-boot-connected .bl-boot-bar-fill{animation:none;left:0;width:100%;background:#4CAF50}
.bl-boot-wordmark{display:grid;justify-items:center;opacity:0;animation:bl-boot-rise 520ms cubic-bezier(.22,1,.36,1) 140ms both}
.bl-boot-title{margin:0;font:italic 27px/1.08 "Blueline Serif",Georgia,serif;letter-spacing:.012em;color:var(--bl-boot-ink)}
.bl-boot-status{display:inline-flex;align-items:center;gap:8px;font:500 11px/1 var(--dt-font-mono,ui-monospace,monospace);letter-spacing:.1em;color:var(--bl-boot-muted);opacity:0;animation:bl-boot-fade 420ms ease 240ms both}
.bl-boot-dot{width:6.5px;height:6.5px;border-radius:${C.round};background:var(--bl-boot-accent);animation:bl-boot-pulse 1.3s ease-in-out infinite;transition:background 220ms ease,transform 220ms ease}
.bl-boot-connected .bl-boot-dot{background:#4CAF50;animation:none;transform:scale(1.18)}
.bl-boot-reduced .bl-boot-bar-fill,.bl-boot-reduced .bl-boot-dot{animation:none}
@keyframes bl-boot-fade{from{opacity:0}to{opacity:1}}
@keyframes bl-boot-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes bl-boot-pop{from{opacity:0;transform:scale(.92) translateY(6px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes bl-boot-pulse{0%,100%{opacity:.4;transform:scale(.88)}50%{opacity:1;transform:scale(1.14)}}
@keyframes bl-boot-slide{0%{left:-45%;width:42%}50%{left:32%;width:52%}100%{left:105%;width:38%}}
`;
function $e({ layer: e }) {
  return /* @__PURE__ */ D("image", { href: e.src, x: e.x, y: e.y, width: e.w, height: e.h, preserveAspectRatio: "none" });
}
function Gc({
  mode: e,
  motion: t,
  name: n,
  onDone: r
}) {
  let i = _c(), s = Pc(U), { renderedMode: l } = Ac(), p = Sa(Mc.state.gateway), [a, c] = Xo("live"), [o] = Xo(() => Date.now()), u = Qo(null), d = Qo(!1);
  d.current = a === "connected" || a === "exiting", Ic(() => {
    let x = u.current;
    if (!(!x || typeof x.showPopover != "function")) {
      x.setAttribute("popover", "manual");
      try {
        x.showPopover();
      } catch {
      }
      return () => {
        try {
          x.hidePopover?.();
        } catch {
        }
      };
    }
  }, []);
  let m = Qo({
    body: null,
    head: null,
    hairL: null,
    hairR: null,
    bangs: null,
    pathL: null,
    pathR: null,
    upperL: null,
    upperR: null,
    lowerL: null,
    lowerR: null,
    smileL: null,
    smileR: null,
    blushL: null,
    blushR: null,
    mouth: null,
    star: null
  });
  if (Qn(() => {
    let x = window.setTimeout(() => {
      c(($) => $ === "live" ? "exiting" : $);
    }, Dc);
    return () => window.clearTimeout(x);
  }, []), Qn(() => {
    if (a !== "live") return;
    if (p === "error") {
      c("exiting");
      return;
    }
    if (p !== "open") return;
    let $ = Math.max(0, o + (e === "short" || t === "reduced" ? Bc : Nc) - Date.now()), L = window.setTimeout(() => c("connected"), $);
    return () => window.clearTimeout(L);
  }, [p, e, t, o, a]), Qn(() => {
    if (a === "connected") {
      let x = window.setTimeout(() => c("exiting"), Tc);
      return () => window.clearTimeout(x);
    }
    if (a === "exiting") {
      let x = window.setTimeout(() => {
        c("done"), r();
      }, Ra);
      return () => window.clearTimeout(x);
    }
  }, [a, r]), Qn(() => {
    if (t !== "full") return;
    let x = null;
    return We(($) => {
      let L = m.current;
      if (!L.head) return !0;
      let E = $ / 1e3, A = d.current;
      A && x === null && (x = E);
      let I = x !== null ? E - x : 0, P = Math.min(1, E / 0.72), N = 1 - Math.pow(1 - P, 3), B = Math.sin(E * 1.8), R = A ? Math.min(1, I / 0.24) : 0, O = 1;
      if (!A) {
        let Re = (E + 1.8) % 3.1;
        if (Re > 2.88) {
          let Ce = (Re - 2.88) / 0.22;
          O = Math.abs(Ce * 2 - 1);
        }
      }
      let z = (1 - R) * (0.15 + 0.85 * N) * O, V = (1 - N) * -5.4 + Math.sin(E * 1.4) * 1.7 - R * 3.5, H = (1 - N) * 8.8 - B * 1.5 - R * 4.4, ce = -V * 0.55;
      L.body?.setAttribute(
        "transform",
        `translate(0, ${(-B * 1.5).toFixed(2)}) translate(282, 480) rotate(${(V * 0.25).toFixed(2)}) translate(-282, -480)`
      ), L.head.setAttribute(
        "transform",
        `translate(0, ${H.toFixed(2)}) translate(282, 336) rotate(${V.toFixed(2)}) translate(-282, -336)`
      ), L.hairL?.setAttribute("transform", `translate(166, 194) rotate(${ce.toFixed(2)}) translate(-166, -194)`), L.hairR?.setAttribute("transform", `translate(398, 194) rotate(${ce.toFixed(2)}) translate(-398, -194)`), L.bangs?.setAttribute("transform", `translate(282, 126) rotate(${(ce * 0.25).toFixed(2)}) translate(-282, -126)`);
      let ge = 224 - 30 * z, ne = 226 + 24 * z;
      L.pathL?.setAttribute("d", z < 0.08 ? "M232 224 L232 224 Z" : `M196 219 Q232 ${ge.toFixed(1)} 255 219 Q232 ${ne.toFixed(1)} 196 219 Z`), L.pathR?.setAttribute("d", z < 0.08 ? "M332 224 L332 224 Z" : `M309 219 Q332 ${ge.toFixed(1)} 368 219 Q332 ${ne.toFixed(1)} 309 219 Z`);
      let be = Math.max(0, Math.min(1, (z - 0.12) / 0.28)).toFixed(2);
      L.upperL?.setAttribute("opacity", be), L.upperR?.setAttribute("opacity", be), L.lowerL?.setAttribute("opacity", be), L.lowerR?.setAttribute("opacity", be);
      let de = Math.max(0, Math.min(1, (0.35 - z) / 0.25)).toFixed(2);
      L.smileL?.setAttribute("opacity", de), L.smileR?.setAttribute("opacity", de);
      let ue = (0.16 + R * 0.66).toFixed(2);
      return L.blushL?.setAttribute("opacity", ue), L.blushR?.setAttribute("opacity", ue), L.mouth?.setAttribute("d", R > 0.3 ? "M265 289 Q283 301 301 289" : "M268 290 Q283 292.5 298 290"), L.star?.setAttribute("transform", `translate(454, 92) scale(${R.toFixed(3)}) rotate(${(R * 20).toFixed(1)})`), L.star?.setAttribute("opacity", R.toFixed(2)), !0;
    }, { loop: !0 });
  }, [t]), a === "done") return null;
  let h = l === "dark", v = {
    "--bl-boot-bg": h ? "#111318" : "#F6F5F0",
    "--bl-boot-ink": h ? "#ECE9E2" : "#151515",
    "--bl-boot-muted": h ? "#95A0B6" : "#6A6760",
    "--bl-boot-paper": h ? "#BCC3D2" : "#FBFAF7",
    "--bl-boot-accent": h ? "#6B8FFF" : "#2347C6",
    "--bl-boot-accent-mid": h ? "rgba(107,143,255,.46)" : "rgba(35,71,198,.38)",
    "--bl-boot-accent-soft": h ? "rgba(107,143,255,.30)" : "rgba(35,71,198,.26)",
    "--bl-boot-grid": h ? "rgba(107,143,255,.12)" : "rgba(43,84,214,.10)",
    "--bl-boot-shadow": h ? "rgba(0,0,0,.44)" : "rgba(35,71,198,.12)",
    "--bl-boot-rig-filter": h ? "brightness(.95) contrast(1.03)" : "none"
  }, f = a === "connected" || a === "exiting", b = "bl-boot" + (f ? " bl-boot-connected" : "") + (a === "exiting" ? " bl-boot-exiting" : "") + (t === "reduced" ? " bl-boot-reduced" : ""), y = i + "-bl", w = i + "-br", g = i + "-blush", S = s("opening.bootWaking").replace("{name}", n);
  return /* @__PURE__ */ rt("div", { ref: u, className: b, style: v, "aria-hidden": "true", children: [
    /* @__PURE__ */ D("style", { children: Oc }),
    /* @__PURE__ */ D("div", { className: "bl-boot-grid" }),
    /* @__PURE__ */ D("span", { className: "bl-boot-stamp", children: "FIG. 00 \xB7 BOOT" }),
    /* @__PURE__ */ D("span", { className: "bl-boot-corner bl-boot-c-tl" }),
    /* @__PURE__ */ D("span", { className: "bl-boot-corner bl-boot-c-tr" }),
    /* @__PURE__ */ D("span", { className: "bl-boot-corner bl-boot-c-bl" }),
    /* @__PURE__ */ D("span", { className: "bl-boot-corner bl-boot-c-br" }),
    /* @__PURE__ */ rt("div", { className: "bl-boot-center", children: [
      /* @__PURE__ */ D("div", { className: "bl-boot-frame", children: /* @__PURE__ */ rt("svg", { viewBox: "48 4 468 454", preserveAspectRatio: "xMidYMax slice", children: [
        /* @__PURE__ */ rt("defs", { children: [
          /* @__PURE__ */ D("clipPath", { id: y, children: /* @__PURE__ */ D("path", { ref: (x) => {
            m.current.pathL = x;
          }, d: "M196 218 Q232 194 256 218 Q232 248 196 218 Z" }) }),
          /* @__PURE__ */ D("clipPath", { id: w, children: /* @__PURE__ */ D("path", { ref: (x) => {
            m.current.pathR = x;
          }, d: "M308 218 Q332 194 368 218 Q332 248 308 218 Z" }) }),
          /* @__PURE__ */ rt("radialGradient", { id: g, cx: "50%", cy: "50%", r: "50%", children: [
            /* @__PURE__ */ D("stop", { offset: "0%", stopColor: "#FF6F88", stopOpacity: "0.62" }),
            /* @__PURE__ */ D("stop", { offset: "62%", stopColor: "#FF8CA0", stopOpacity: "0.28" }),
            /* @__PURE__ */ D("stop", { offset: "100%", stopColor: "#FF8CA0", stopOpacity: "0" })
          ] })
        ] }),
        /* @__PURE__ */ D("g", { ref: (x) => {
          m.current.body = x;
        }, children: /* @__PURE__ */ D($e, { layer: K.body }) }),
        /* @__PURE__ */ rt("g", { ref: (x) => {
          m.current.head = x;
        }, children: [
          /* @__PURE__ */ D($e, { layer: K.backCore }),
          /* @__PURE__ */ D("g", { ref: (x) => {
            m.current.hairL = x;
          }, children: /* @__PURE__ */ D($e, { layer: K.hairL }) }),
          /* @__PURE__ */ D("g", { ref: (x) => {
            m.current.hairR = x;
          }, children: /* @__PURE__ */ D($e, { layer: K.hairR }) }),
          /* @__PURE__ */ D($e, { layer: K.earL }),
          /* @__PURE__ */ D($e, { layer: K.earR }),
          /* @__PURE__ */ D($e, { layer: K.faceClean }),
          /* @__PURE__ */ D("ellipse", { ref: (x) => {
            m.current.blushL = x;
          }, cx: "226", cy: "256", rx: "23", ry: "13", fill: `url(#${g})`, opacity: "0.16" }),
          /* @__PURE__ */ D("ellipse", { ref: (x) => {
            m.current.blushR = x;
          }, cx: "339", cy: "256", rx: "23", ry: "13", fill: `url(#${g})`, opacity: "0.16" }),
          /* @__PURE__ */ rt("g", { clipPath: `url(#${y})`, children: [
            /* @__PURE__ */ D("rect", { x: "190", y: "192", width: "76", height: "60", fill: "#FFFFFF" }),
            /* @__PURE__ */ D($e, { layer: K.irisL })
          ] }),
          /* @__PURE__ */ D("g", { ref: (x) => {
            m.current.lowerL = x;
          }, children: /* @__PURE__ */ D($e, { layer: K.lashLowerL }) }),
          /* @__PURE__ */ D("g", { ref: (x) => {
            m.current.upperL = x;
          }, children: /* @__PURE__ */ D($e, { layer: K.lashUpperL }) }),
          /* @__PURE__ */ D("path", { ref: (x) => {
            m.current.smileL = x;
          }, fill: "none", stroke: "#121215", strokeWidth: "3.8", strokeLinecap: "round", d: "M205 224.5 Q232 206.5 253 225", opacity: "0" }),
          /* @__PURE__ */ rt("g", { clipPath: `url(#${w})`, children: [
            /* @__PURE__ */ D("rect", { x: "298", y: "192", width: "76", height: "60", fill: "#FFFFFF" }),
            /* @__PURE__ */ D($e, { layer: K.irisR })
          ] }),
          /* @__PURE__ */ D("g", { ref: (x) => {
            m.current.lowerR = x;
          }, children: /* @__PURE__ */ D($e, { layer: K.lashLowerR }) }),
          /* @__PURE__ */ D("g", { ref: (x) => {
            m.current.upperR = x;
          }, children: /* @__PURE__ */ D($e, { layer: K.lashUpperR }) }),
          /* @__PURE__ */ D("path", { ref: (x) => {
            m.current.smileR = x;
          }, fill: "none", stroke: "#121215", strokeWidth: "3.8", strokeLinecap: "round", d: "M359 224.5 Q332 206.5 311 225", opacity: "0" }),
          /* @__PURE__ */ D("path", { ref: (x) => {
            m.current.mouth = x;
          }, fill: "none", stroke: "#151518", strokeWidth: "2.3", strokeLinecap: "round", d: "M268 290 Q283 292.5 298 290" }),
          /* @__PURE__ */ D("path", { fill: "none", stroke: "#151518", strokeWidth: "4", strokeLinecap: "round", d: "M204 186 Q228 182.8 250 186" }),
          /* @__PURE__ */ D("path", { fill: "none", stroke: "#151518", strokeWidth: "4", strokeLinecap: "round", d: "M313 186 Q337 182.8 359 186" }),
          /* @__PURE__ */ D($e, { layer: K.crownHair }),
          /* @__PURE__ */ D("g", { ref: (x) => {
            m.current.bangs = x;
          }, children: /* @__PURE__ */ D($e, { layer: K.frontBangs }) })
        ] }),
        /* @__PURE__ */ D("g", { ref: (x) => {
          m.current.star = x;
        }, transform: "translate(454, 92) scale(0)", opacity: "0", children: /* @__PURE__ */ D(
          "path",
          {
            d: "M0 -18 L4.2 -4.2 L18 0 L4.2 4.2 L0 18 L-4.2 4.2 L-18 0 L-4.2 -4.2 Z",
            fill: "#2347C6",
            stroke: "#151518",
            strokeWidth: "1.8",
            strokeLinejoin: "round"
          }
        ) })
      ] }) }),
      /* @__PURE__ */ D("div", { className: "bl-boot-bar", children: /* @__PURE__ */ D("div", { className: "bl-boot-bar-fill" }) }),
      /* @__PURE__ */ D("div", { className: "bl-boot-wordmark", children: /* @__PURE__ */ D("p", { className: "bl-boot-title", children: s("opening.wordmark") }) }),
      /* @__PURE__ */ rt("div", { className: "bl-boot-status", children: [
        /* @__PURE__ */ D("span", { className: "bl-boot-dot" }),
        /* @__PURE__ */ D("span", { children: f ? s("opening.bootWelcome") : S })
      ] })
    ] })
  ] });
}
function qc({ settings: e, state: t }) {
  let n = Sa(e.state), [r, i] = Xo(() => t.completed), s = typeof window < "u" && typeof window.matchMedia == "function" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : !1, l = n["opening.mode"], p = n.motion;
  if (!ka(r || t.completed, l, p, s))
    return null;
  let a = n["companion.name"] || "Miffy";
  return /* @__PURE__ */ D(
    Gc,
    {
      mode: l === "short" ? "short" : "full",
      motion: p === "reduced" ? "reduced" : "full",
      name: a,
      onDone: () => {
        t.completed = !0, i(!0);
      }
    }
  );
}
function Ca(e, { settings: t }) {
  let n = { completed: !1 };
  e.register({
    id: "boot-splash",
    area: $c.center,
    order: 99,
    render: () => /* @__PURE__ */ D(qc, { settings: t, state: n })
  });
}

// src/features/opening/index.tsx
import { Fragment as tp, jsx as le, jsxs as it } from "react/jsx-runtime";
var Ko = { wordmark: "Hermes Agent", credit: "Nous Research", figure: "FIG. 01" }, Ea = {
  en: { opening: { ...Ko, skip: "Skip the Blueline opening", bootWaking: "Waking up {name}\u2026", bootWelcome: "Welcome back!" } },
  zh: { opening: { ...Ko, skip: "\u8DF3\u8FC7\u84DD\u7EBF\u5F00\u573A", bootWaking: "\u6B63\u5728\u5524\u9192 {name}\u2026", bootWelcome: "\u6B22\u8FCE\u56DE\u6765\uFF01" } },
  ja: { opening: { ...Ko, skip: "\u30D6\u30EB\u30FC\u30E9\u30A4\u30F3\u306E\u30AA\u30FC\u30D7\u30CB\u30F3\u30B0\u3092\u30B9\u30AD\u30C3\u30D7", bootWaking: "{name} \u3092\u8D77\u52D5\u4E2D\u2026", bootWelcome: "\u304A\u304B\u3048\u308A\u306A\u3055\u3044\uFF01" } }
}, jc = ["0.00", "0.32", "0.78", "1.26", "1.90", "2.51", "3.14 s"], Zc = wa();
function La({ sessionId: e, values: t, select: n, draft: r = !1 }) {
  let i = "--bl-opening-" + Xc().replace(/[^a-zA-Z0-9_-]/g, ""), s = Hc(U), { renderedMode: l } = Qc(), [p, a] = Uc(!1), c = Xn(!1), o = Xn(null), u = Xn(null), d = Xn({}), m = (x) => ($) => {
    d.current[x] = $ ?? void 0;
  }, h = t["opening.mode"], { motion: v, decor: f } = t;
  Kc(() => {
    let x = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (o.current ??= n(e, h, v, x.matches), c.current || o.current === "still" || h === "off" || v === "off" || x.matches) {
      c.current = !0, a(!1);
      return;
    }
    let $ = h === "short" ? "short" : o.current, L = va(ya($, v), (B) => d.current[B] ?? null);
    if (!L.length) {
      c.current = !0;
      return;
    }
    let E = !1;
    function A() {
      for (let B of L)
        B.playState !== "finished" && (document.hidden || !document.hasFocus() ? B.pause() : B.play());
    }
    function I() {
      if (!E) {
        E = !0;
        for (let B of L) B.cancel();
        x.removeEventListener("change", N), document.removeEventListener("visibilitychange", A), window.removeEventListener("blur", A), window.removeEventListener("focus", A), u.current = null;
      }
    }
    function P() {
      E || (c.current = !0, I(), a(!1));
    }
    function N() {
      x.matches && P();
    }
    return u.current = P, a(!0), x.addEventListener("change", N), document.addEventListener("visibilitychange", A), window.addEventListener("blur", A), window.addEventListener("focus", A), A(), Promise.all(L.map((B) => B.finished)).then(P, () => {
    }), I;
  }, [n, e, h, v]);
  let b = l === "dark", y = b ? "#2E4A7A" : "#9DBBE8", g = {
    "--bl-opening-pencil": y,
    "--bl-opening-grid-color": `color-mix(in srgb, ${y} ${f === "off" ? 0 : f === "faint" ? 12 : 24}%, transparent)`,
    "--bl-opening-notation": "color-mix(in srgb, var(--theme-foreground) 59%, var(--theme-background-seed))",
    "--bl-opening-paper": b ? "#E9E5DB" : "#FBFAF7"
  }, S = /* @__PURE__ */ it(
    "section",
    {
      className: r ? "bl-opening bl-opening-draft" : "bl-opening",
      style: r ? { ...g, positionAnchor: i } : g,
      children: [
        /* @__PURE__ */ le("style", { children: ha }),
        /* @__PURE__ */ it("div", { className: "bl-opening-board", children: [
          f !== "off" && /* @__PURE__ */ le("div", { ref: m("grid"), className: "bl-opening-grid", "aria-hidden": "true", children: /* @__PURE__ */ it("div", { className: "bl-opening-notations", children: [
            /* @__PURE__ */ le("svg", { className: "bl-opening-arcs", viewBox: "0 0 136 136", children: /* @__PURE__ */ le(
              "path",
              {
                d: "M8 128A120 120 0 0 1 128 8M8 98A90 90 0 0 1 98 8M8 68A60 60 0 0 1 68 8",
                fill: "none",
                stroke: "currentColor",
                strokeOpacity: ".68",
                strokeDasharray: "3 6"
              }
            ) }),
            /* @__PURE__ */ it("div", { className: "bl-opening-equations", children: [
              /* @__PURE__ */ le("span", { children: "\u2207 \xB7 u = 0" }),
              /* @__PURE__ */ le("span", { children: "D\u209Cu = \u2212\u2207p" }),
              /* @__PURE__ */ le("span", { children: "u(x, t)" })
            ] })
          ] }) }),
          /* @__PURE__ */ it("div", { children: [
            /* @__PURE__ */ it("svg", { className: "bl-opening-trace", viewBox: "0 0 500 124", "aria-hidden": "true", children: [
              /* @__PURE__ */ le("path", { d: "M0 62H500", fill: "none", stroke: "var(--theme-primary)", strokeOpacity: ".23", strokeWidth: "1" }),
              /* @__PURE__ */ le(
                "path",
                {
                  ref: m("trace"),
                  d: Zc,
                  pathLength: "1",
                  fill: "none",
                  stroke: "var(--theme-primary)",
                  strokeWidth: "1.65",
                  vectorEffect: "non-scaling-stroke",
                  strokeDasharray: "1",
                  strokeDashoffset: "0"
                }
              )
            ] }),
            /* @__PURE__ */ le("div", { className: "bl-opening-time", "aria-hidden": "true", children: jc.map((x) => /* @__PURE__ */ le("span", { children: x }, x)) }),
            /* @__PURE__ */ it("div", { ref: m("wordmark"), className: "bl-opening-wordmark", children: [
              /* @__PURE__ */ le("span", { ref: m("underline"), className: "bl-opening-underline", "aria-hidden": "true" }),
              /* @__PURE__ */ le("div", { className: "bl-opening-credit", children: s("opening.credit") })
            ] })
          ] }),
          /* @__PURE__ */ le("span", { ref: m("star"), className: "bl-opening-star", "aria-hidden": "true", children: "\u2726" }),
          !r && /* @__PURE__ */ it("figure", { className: "bl-opening-portrait", "aria-hidden": "true", children: [
            /* @__PURE__ */ le("img", { ref: m("sketch"), src: co, alt: "", draggable: !1, style: { opacity: 0.2 } }),
            /* @__PURE__ */ le("img", { ref: m("ink"), src: jt, alt: "", draggable: !1 }),
            /* @__PURE__ */ le("figcaption", { className: "bl-opening-figure", children: s("opening.figure") })
          ] }),
          p && !r && /* @__PURE__ */ le(
            "button",
            {
              className: "bl-opening-skip",
              type: "button",
              tabIndex: -1,
              "aria-label": s("opening.skip"),
              onClick: () => u.current?.()
            }
          )
        ] })
      ]
    }
  );
  return r ? /* @__PURE__ */ it(tp, { children: [
    /* @__PURE__ */ le("span", { className: "bl-opening-anchor", "aria-hidden": "true", style: { anchorName: i } }),
    S
  ] }) : S;
}
function Jc({ sessionId: e, settings: t, select: n }) {
  let r = Kn(t.state);
  return r["opening.mode"] === "off" ? null : /* @__PURE__ */ le(La, { sessionId: e, values: r, select: n }, e);
}
function ep({ settings: e, select: t, nativeIntro: n }) {
  let { sessionId: r, storedSessionId: i } = Wc(), s = Kn(Uo.state.focusedStoredSessionId), l = Kn(e.state), p = Kn(n);
  return r || i || s || p || l["opening.mode"] === "off" ? null : /* @__PURE__ */ le(La, { draft: !0, sessionId: "blueline:fresh-draft", values: l, select: t });
}
function Fa(e, { settings: t }) {
  let n = xa(), r = zc(Uo.settings?.get("intro-splash.v1") ?? !0), i = Uo.settings?.subscribe("intro-splash.v1", r.set);
  i && e.onDispose(i);
  let s = { render: ({ sessionId: l }) => /* @__PURE__ */ le(Jc, { sessionId: l, settings: t, select: n }) };
  e.register({ id: "opening", area: Yc, data: s }), e.register({
    id: "draft-opening",
    area: Vc.top,
    render: () => /* @__PURE__ */ le(ep, { settings: t, select: n, nativeIntro: r })
  }), Ca(e, { settings: t });
}

// src/features/band/index.tsx
import { COMPOSER_AREAS as rp, host as dn, useComposerSession as ip, usePluginI18n as ap, useTheme as sp, useValue as Un } from "@hermes/plugin-sdk";
import { useEffect as Aa, useRef as at, useState as lp } from "react";

// src/features/band/draft.ts
function $a(e, t, n) {
  let r, i = !1, s, l;
  async function p() {
    try {
      let a = await e() ?? "";
      if (i) return;
      r !== void 0 && a !== r && (l?.(), n(!!a), a && (l = t(() => n(!1), 440))), r = a;
    } catch {
      r = void 0;
    }
    i || (s = t(p, 140));
  }
  return p(), () => {
    i = !0, s?.(), l?.(), r = void 0;
  };
}

// src/features/band/wave.ts
function jo(e, t, n, r) {
  return e + (t - e) * (1 - Math.exp(-n / r));
}
function np(e) {
  return Math.max(0.5, Math.min(1.25, Number.isFinite(e) ? e : 1));
}
function Ma(e) {
  return Math.min(5.3, 4.35 * np(e));
}
function Zo(e = !1, t = 1) {
  let n = e ? 1 : 0;
  return {
    phase: 0,
    breath: 0,
    drive: n,
    energy: n,
    speed: 0.52 + (2.35 - 0.52) * n,
    amp: 1.85 + (Ma(t) - 1.85) * n,
    freq: 5.4 + (6.9 - 5.4) * n,
    opacity: 0.72 + (1 - 0.72) * n
  };
}
function pn(e, t, n) {
  return Zo(n === "reduced" && e, t);
}
function Pa(e, t, n, r) {
  let i = Math.min(0.05, Math.max(0, Number.isFinite(t) ? t : 0)), s = n ? 1 : 0, l = s >= e.drive ? 0.16 : 0.34, p = e.drive >= e.energy ? 0.22 : 0.46;
  i > 0 && (e.drive = jo(e.drive, s, i, l), e.energy = jo(e.energy, e.drive, i, p), !n && e.drive < 5e-4 && e.energy < 5e-4 ? (e.drive = 0, e.energy = 0) : n && e.drive > 0.9995 && e.energy > 0.9995 && (e.drive = 1, e.energy = 1));
  let a = e.energy, c = 0.52 + (2.35 - 0.52) * a, o = (1 - a) * Math.sin(e.breath * Math.PI * 2) * 0.22, u = Math.min(5.3, 1.85 + (Ma(r) - 1.85) * a + o), d = 5.4 + (6.9 - 5.4) * a, m = 0.72 + (1 - 0.72) * a;
  return e.speed = c, e.freq = d, e.opacity = m, i > 0 ? (e.amp = jo(e.amp, u, i, 0.14), e.phase = (e.phase + i * e.speed) % 1, e.breath = (e.breath + i * 0.22) % 1) : e.amp = u, e;
}
function op(e, t, n) {
  let r = e - 0.44, i = Math.exp(-((r / 0.22) ** 2));
  return t + n.amp * i * Math.sin((r * n.freq - n.phase) * Math.PI * 2);
}
function Jo(e, t, n, r, i) {
  let s = Math.max(120, Math.round(r)), l = Math.max(1, Math.min(3, Number.isFinite(i) ? i : 1)), p = Math.round(s * l), a = Math.round(14 * l);
  (e.width !== p || e.height !== a) && (e.width = p, e.height = a);
  let c = e.getContext("2d");
  if (!c) return;
  c.setTransform(p / s, 0, 0, a / 14, 0, 0), c.clearRect(0, 0, s, 14);
  let o = 14 / 2;
  c.beginPath(), c.moveTo(0, o), c.lineTo(s, o), c.strokeStyle = n.border, c.globalAlpha = 0.85, c.lineWidth = 1, c.stroke();
  let u = Math.max(96, Math.min(240, Math.round(s / 3)));
  c.beginPath();
  for (let d = 0; d <= u; d++) {
    let m = d / u, h = m * s, v = op(m, o, t);
    d === 0 ? c.moveTo(h, v) : c.lineTo(h, v);
  }
  c.strokeStyle = n.primary, c.globalAlpha = t.opacity, c.lineWidth = 1.4, c.lineCap = "round", c.lineJoin = "round", c.stroke(), c.globalAlpha = 1;
}

// src/features/band/index.tsx
import { jsx as Pt, jsxs as mp } from "react/jsx-runtime";
var _a = {
  en: { band: { label: "Input waveform", idle: "IDLE", typing: "TYPING" } },
  zh: { band: { label: "\u8F93\u5165\u6CE2\u5F62", idle: "IDLE", typing: "TYPING" } },
  ja: { band: { label: "\u5165\u529B\u6CE2\u5F62", idle: "IDLE", typing: "TYPING" } }
}, cp = ["0.00", "0.32", "0.78", "1.26", "1.90", "2.51", "3.14 s"], pp = `
  .bl-band { height: 23px; margin-bottom: auto; display: grid; grid-template-columns: minmax(0, 1fr) min(15%, 100px);
    grid-template-rows: 14px 9px; align-items: center; color: var(--ui-text-tertiary);
    font: 9px/1 var(--dt-font-mono, monospace); }
  .bl-band-canvas { display: block; width: 100%; height: 14px; }
  .bl-band-ticks { grid-row: 2; display: flex; justify-content: space-between; }
  .bl-band-status { grid-column: 2; grid-row: 1 / 3; text-align: center; letter-spacing: .06em;
    transition: color 320ms ease; }
  .bl-band-typing .bl-band-status { color: var(--theme-primary); }
  @container chat-stage (min-width: 0px) { .bl-band { margin-bottom: 4px; } }
`;
function dp({ ctx: e, values: t }) {
  let n = ap(U), { theme: r, renderedMode: i } = sp(), { sessionId: s, storedSessionId: l } = ip(), p = l ?? s ?? "new", a = Un(dn.state.profile), c = Un(dn.state.focusedSessionId), o = Un(dn.state.focusedStoredSessionId), u = s === c && l === o, d = at(null), m = at(null), [h, v] = lp(!1), f = i === "dark" ? re.ink : re.paper, b = r.colors.primary || f.primary, y = r.colors.border || f.border, w = Math.min(1.25, t["scope.gain"]), g = at(Zo()), S = at(h), x = at(w), $ = at(t.motion), L = at({ primary: b, border: y }), E = at(560), A = at(!1);
  S.current = h, x.current = w, $.current = t.motion, L.current = { primary: b, border: y }, Aa(() => {
    let N = d.current, B = m.current;
    if (!N || !B) return;
    let R, O, z = !1, V, H = window.matchMedia("(prefers-reduced-motion: reduce)");
    function ce() {
      let ue = B?.clientWidth;
      ue && ue > 0 && (E.current = ue);
    }
    function ge(ue) {
      ce(), Jo(B, ue, L.current, E.current, window.devicePixelRatio || 1);
    }
    function ne() {
      let ue = z && u && !document.hidden && document.hasFocus();
      ue && dn.composer?.getDraft ? R ??= $a(() => dn.composer.getDraft(p), e.setTimeout, v) : (R?.(), R = void 0, v(!1));
      let Re = $.current === "full" && !Ge() && !H.matches;
      ue && Re ? O || (V = void 0, A.current = !0, O = We((Ce) => {
        let Xe = V === void 0 ? 0 : (Ce - V) / 1e3;
        return V = Ce, Pa(g.current, Xe, S.current, x.current), ge(g.current), !0;
      }, { loop: !0 })) : (O?.(), O = void 0, A.current = !1, ge(Re ? g.current : pn(S.current, x.current, $.current)));
    }
    ge($.current === "full" && !Ge() && !H.matches ? g.current : pn(S.current, x.current, $.current));
    let be = typeof IntersectionObserver < "u" ? new IntersectionObserver(([ue]) => {
      z = !!ue?.isIntersecting, ne();
    }) : void 0;
    be?.observe(N);
    let de = typeof ResizeObserver < "u" ? new ResizeObserver(() => {
      if (ce(), !A.current) {
        let ue = $.current === "full" && !Ge() && !H.matches;
        ge(ue ? g.current : pn(S.current, x.current, $.current));
      }
    }) : void 0;
    return de?.observe(B), H.addEventListener("change", ne), window.addEventListener("focus", ne), window.addEventListener("blur", ne), document.addEventListener("visibilitychange", ne), () => {
      R?.(), O?.(), A.current = !1, be?.disconnect(), de?.disconnect(), H.removeEventListener("change", ne), window.removeEventListener("focus", ne), window.removeEventListener("blur", ne), document.removeEventListener("visibilitychange", ne), v(!1);
    };
  }, [e, p, a, u, t.motion]), Aa(() => {
    if (A.current || !m.current) return;
    let N = m.current.clientWidth || E.current;
    E.current = N;
    let R = t.motion === "full" && !Ge() ? g.current : pn(h, w, t.motion);
    Jo(m.current, R, { primary: b, border: y }, N, window.devicePixelRatio || 1);
  }, [h, w, b, y, t.motion]);
  let I = n(h ? "band.typing" : "band.idle"), P = "bl-band" + (h ? " bl-band-typing" : "") + (h && t.motion === "full" ? " bl-band-moving" : "");
  return /* @__PURE__ */ mp("div", { ref: d, className: P, role: "img", "aria-label": n("band.label") + " \xB7 " + I, children: [
    /* @__PURE__ */ Pt("style", { children: pp }),
    /* @__PURE__ */ Pt("canvas", { ref: m, className: "bl-band-canvas", "aria-hidden": "true" }),
    /* @__PURE__ */ Pt("span", { className: "bl-band-ticks", "aria-hidden": "true", children: cp.map((N) => /* @__PURE__ */ Pt("span", { children: N }, N)) }),
    /* @__PURE__ */ Pt("span", { className: "bl-band-status", "aria-hidden": "true", children: I })
  ] });
}
function up({ ctx: e, settings: t }) {
  let n = Un(t.state);
  return n["band.enabled"] ? /* @__PURE__ */ Pt(dp, { ctx: e, values: n }) : null;
}
function Ia(e, { settings: t }) {
  e.register({ id: "band", area: rp.top, order: 10, render: () => /* @__PURE__ */ Pt(up, { ctx: e, settings: t }) });
}

// src/features/scope/index.tsx
import { STATUSBAR_AREAS as xp, host as Jn, usePluginI18n as yp, useTheme as vp, useValue as eo } from "@hermes/plugin-sdk";
import { useEffect as Ga, useRef as Zn } from "react";

// src/shared/events.ts
function Na(e, t, n, r = 100) {
  if (!Number.isFinite(r) || r < 0)
    throw new RangeError("intervalMs must be finite and nonnegative");
  if (r === 0) return e.onEvent(t, n);
  let i, s, l = !1;
  function p(o) {
    i = e.setTimeout(() => {
      i = void 0;
      let u = s;
      s = void 0, !l && u && p(u.event);
    }, r);
    try {
      n(o);
    } catch (u) {
      console.error("[Blueline] Gateway event listener failed", u);
    }
  }
  let a = e.onEvent(t, (o) => {
    l || (i ? s = { event: o } : p(o));
  });
  function c() {
    l || (l = !0, a(), i?.(), i = void 0, s = void 0);
  }
  return e.onDispose(c), c;
}

// src/features/scope/model.ts
var er = 1200, jn = (e) => ({
  session: e,
  phase: "idle",
  samples: [],
  marks: [],
  sealed: !1,
  decayAt: 0,
  decayFrom: 0
});
function bp(e, t) {
  return Math.min(1, Math.max(0, e) / 80) * t;
}
function Ba(e, t, n) {
  return e === "thinking" ? 0.2 * n : e === "output" ? bp(t, n) : 0;
}
var fp = (e) => e && typeof e == "object" ? e : {};
function Ta(e, t, n, r) {
  if (!e.session || t.session_id !== e.session || t.replayed) return e;
  let i = fp(t.payload);
  if (t.type === "message.start")
    return e.phase === "thinking" || e.phase === "output" ? e : { ...jn(e.session), phase: "thinking" };
  if (e.sealed) return e;
  switch (t.type) {
    case "reasoning.delta":
    case "thinking.delta":
      return e.phase === "thinking" || i.text === "" ? e : { ...e, phase: "thinking" };
    case "message.delta": {
      let s = Nt(e.samples, i, n);
      return s === e.samples ? e : { ...e, phase: "output", samples: s };
    }
    case "tool.start": {
      let s = typeof i.tool_id == "string" ? i.tool_id : i.tool_call_id;
      if (typeof s != "string" || e.marks.some((p) => p.id === s)) return e;
      let l = [...e.marks.filter((p) => r - p.at < 1800), { id: s, at: r, active: !0 }];
      return { ...e, phase: e.phase === "idle" ? "thinking" : e.phase, marks: l.slice(-32) };
    }
    case "tool.complete": {
      let s = typeof i.tool_id == "string" ? i.tool_id : i.tool_call_id;
      if (typeof s != "string") return e;
      let l = e.marks.some((p) => p.id === s) ? e.marks.map((p) => p.id === s ? { ...p, active: !1 } : p) : [...e.marks, { id: s, at: r, active: !1 }].slice(-32);
      return { ...e, marks: l };
    }
    case "message.complete":
    case "error": {
      let l = t.type === "error" || i.status === "error" ? [...e.marks, { id: "error", at: r, active: !1, error: !0 }] : e.marks;
      return {
        ...e,
        phase: "decay",
        sealed: !0,
        marks: l,
        decayAt: r,
        decayFrom: Ba(e.phase, Ft(e.samples, n), 1)
      };
    }
    default:
      return e;
  }
}
function tr(e, t, n, r) {
  let i = Ft(e.samples, t), s = e.phase === "decay" ? Math.max(0, 1 - (n - e.decayAt) / er) : 1;
  return {
    rate: i,
    amplitude: e.phase === "decay" ? e.decayFrom * r * s ** 2 : Ba(e.phase, i, r),
    frequency: e.phase === "thinking" ? 1.55 : 2 + Math.min(i, 100) / 38,
    marks: e.marks.filter((l) => n - l.at < 1800).map((l) => ({
      ...l,
      position: Math.max(0, 1 - (n - l.at) / 1800)
    })),
    active: e.phase !== "idle" && s > 0
  };
}

// src/features/scope/driver.ts
function Da({ sessionId: e, now: t, schedule: n, timeout: r, paint: i }) {
  let s = jn(e), l = { motion: "full", osReduced: !1, gain: 1 }, p = 0, a, c, o = !1, u = () => l.motion === "off" || l.osReduced;
  function d() {
    if (o) return !1;
    let b = tr(s, t(), p, l.gain);
    return s.phase === "decay" && !b.active && (s = { ...jn(e), sealed: !0 }, b = tr(s, t(), p, l.gain)), i(b, p, u()), b.active;
  }
  function m() {
    a?.(), a = void 0;
  }
  function h() {
    if (!(!u() && (l.motion === "full" || s.phase === "decay")) || s.phase === "idle") {
      m();
      return;
    }
    if (a) return;
    let y = 0;
    a = n((w) => (p += w - y, y = w, d() ? !0 : (a = void 0, !1)), { loop: s.phase !== "decay" });
  }
  function v() {
    if (c?.(), c = void 0, a || s.phase === "idle") return;
    let b = t(), y = ut(s.samples, b), w = y.length ? y[0].at + 1e3 : 1 / 0, g = s.phase === "decay" ? s.decayAt + er - p + b : 1 / 0, S = Math.min(w, g) - b;
    Number.isFinite(S) && (c = r(() => {
      c = void 0, u() && s.phase === "decay" && (p += S), d(), v();
    }, Math.max(S, 1)));
  }
  function f() {
    d(), h(), v();
  }
  return {
    configure(b) {
      (l.motion !== b.motion || l.osReduced !== b.osReduced) && m(), l = b, f();
    },
    handle(b) {
      let y = Ta(s, b, t(), p);
      y !== s && (s = y, a || f());
    },
    repaint: d,
    dispose() {
      o = !0, m(), c?.();
    }
  };
}

// src/features/scope/paint.ts
function Oa(e, t, n, r, i, s) {
  let l = Math.round(96 * s), p = Math.round(18 * s);
  (e.width !== l || e.height !== p) && (e.width = l, e.height = p);
  let a = e.getContext("2d");
  if (!a) return;
  a.setTransform(l / 96, 0, 0, p / 18, 0, 0), a.clearRect(0, 0, 96, 18);
  let c = 18 / 2;
  a.strokeStyle = i.mutedForeground, a.globalAlpha = 0.43, a.lineWidth = 0.5, a.beginPath(), a.moveTo(0, c), a.lineTo(96, c), a.stroke(), a.strokeStyle = i.primary, a.lineWidth = 1.25, a.globalAlpha = t.active ? 1 : 0.62;
  let o = r ? 0 : Math.min(1, t.amplitude) * 7, u = n / 450;
  a.beginPath();
  for (let d = 0; d <= 96; d++) {
    let m = d / 96, h = 0.45 + 0.55 * Math.sin(m * Math.PI), v = c + Math.sin(m * Math.PI * 2 * t.frequency - u) * h * o;
    d === 0 ? a.moveTo(d, v) : a.lineTo(d, v);
  }
  if (a.stroke(), !r)
    for (let d of t.marks) {
      let m = 1 + d.position * 94;
      a.strokeStyle = d.error ? i.destructive : i.primary, a.globalAlpha = d.active || d.error ? 0.95 : 0.55, a.lineWidth = 1, a.beginPath(), a.moveTo(m, 2), a.lineTo(m, 16), a.stroke();
    }
}

// src/features/scope/index.tsx
import { jsx as un } from "react/jsx-runtime";
var qa = {
  en: { scope: { trace: "Output oscilloscope" } },
  zh: { scope: { trace: "\u8F93\u51FA\u793A\u6CE2\u5668" } },
  ja: { scope: { trace: "\u51FA\u529B\u30AA\u30B7\u30ED\u30B9\u30B3\u30FC\u30D7" } }
}, kp = [
  "message.start",
  "message.delta",
  "message.complete",
  "reasoning.delta",
  "thinking.delta",
  "tool.start",
  "tool.complete",
  "error"
];
function wp({ ctx: e, sessionId: t, connection: n, motion: r, gain: i }) {
  let s = yp(U), { theme: l } = vp(), p = eo(Jn.state.viewport), a = Zn(null), c = Zn(null), o = Zn(l.colors), u = Zn({ motion: r, gain: i });
  return o.current = l.colors, u.current = { motion: r, gain: i }, Ga(() => {
    let d = window.matchMedia("(prefers-reduced-motion: reduce)"), m = Da({
      sessionId: t,
      now: () => performance.now(),
      schedule: We,
      timeout: e.setTimeout,
      paint(b, y, w) {
        !a.current || document.hidden || !document.hasFocus() || Oa(a.current, b, y, w, o.current, window.devicePixelRatio || 1);
      }
    });
    c.current = m;
    let h = () => m.configure({ ...u.current, osReduced: d.matches }), v = () => {
      m.repaint();
    };
    d.addEventListener("change", h), window.addEventListener("focus", v), document.addEventListener("visibilitychange", v);
    let f = t ? kp.map((b) => Na(e, b, (y) => {
      Jn.state.focusedSessionId.get() === t && (!y.connectionId || y.connectionId === n) && m.handle(y);
    }, b === "thinking.delta" || b === "reasoning.delta" ? 100 : 0)) : [];
    return () => {
      d.removeEventListener("change", h), window.removeEventListener("focus", v), document.removeEventListener("visibilitychange", v);
      for (let b of f) b();
      m.dispose(), c.current = null;
    };
  }, [e, t, n]), Ga(() => {
    c.current?.configure({ motion: r, gain: i, osReduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
  }, [l, p, r, i]), /* @__PURE__ */ un(
    "span",
    {
      className: "bl-scope",
      title: s("scope.trace"),
      role: "img",
      "aria-label": s("scope.trace"),
      style: { display: "inline-flex", alignItems: "center", flexShrink: 0 },
      children: /* @__PURE__ */ un("canvas", { ref: a, "aria-hidden": "true", style: { width: 96, height: 18, flexShrink: 0 } })
    }
  );
}
function Sp({ ctx: e, values: t }) {
  let n = eo(Jn.state.focusedSessionId), i = eo(Jn.state.focusedSessionOwner)?.connectionId ?? null;
  return /* @__PURE__ */ un(
    wp,
    {
      ctx: e,
      sessionId: n,
      connection: i,
      motion: t.motion,
      gain: t["scope.gain"]
    },
    JSON.stringify([n, i])
  );
}
function Rp({ ctx: e, settings: t }) {
  let n = eo(t.state);
  return n["scope.enabled"] ? /* @__PURE__ */ un(Sp, { ctx: e, values: n }) : null;
}
function Ya(e, { settings: t }) {
  e.register({ id: "scope", area: xp.right, order: 90, render: () => /* @__PURE__ */ un(Rp, { ctx: e, settings: t }) });
}

// src/settings/index.tsx
import {
  Button as or,
  Input as Cp,
  ListRow as ht,
  SegmentedControl as Ep,
  Select as Lp,
  SelectContent as Fp,
  SelectItem as $p,
  SelectTrigger as Mp,
  SelectValue as Pp,
  ToggleRow as mn,
  atom as Ap,
  usePluginI18n as rr,
  useValue as Wa
} from "@hermes/plugin-sdk";
import { useEffect as _p, useState as Ha } from "react";

// src/settings/reset.ts
function Va(e, t) {
  let n = xn({
    get: (r, i) => i,
    set: () => {
    },
    remove: () => {
    }
  }, t).state.get();
  for (let r of Object.keys(n)) e.set(r, n[r]);
}

// src/settings/messages.ts
var nr = {
  en: { settings: {
    width: "Reading width",
    compact: "Compact",
    comfortable: "Comfortable",
    roomy: "Roomy",
    appearance: "Appearance",
    components: "Components",
    about: "About",
    decor: "Decoration",
    none: "None",
    faint: "Faint",
    standard: "Standard",
    motion: "Motion",
    full: "Full",
    reduced: "Reduced",
    off: "Off",
    short: "Short",
    systemMotion: "When Reduce Motion is on in your system settings, motion is always reduced.",
    theme: "Theme",
    themeHint: "Light and dark follow Hermes. Choose Blueline in Settings \u2192 Appearance.",
    metrics: "Composer metrics",
    threshold: "Warning threshold",
    companion: "Companion",
    avatar: "Top avatar",
    avatarFigure: "Standing beside the composer",
    band: "Composer waveform",
    pane: "Right panel",
    name: "Name",
    avatarPosition: "Avatar position",
    avatarComposer: "On composer",
    avatarTop: "Top",
    scope: "Oscilloscope",
    sensitivity: "Sensitivity",
    opening: "Opening",
    version: "Version",
    independent: "Blueline is an independent community project and is not affiliated with Nous Research.",
    artwork: "Artwork",
    artworkSource: "Original AI-generated character artwork. The expression sheet and opening illustrations use no official Nous Research artwork.",
    typeface: "Typeface",
    license: "Instrument Serif \xB7 SIL Open Font License 1.1",
    reset: "Restore defaults",
    resetHint: "Reset all Blueline settings.",
    confirm: "Confirm reset",
    cancel: "Cancel",
    restored: "Blueline defaults restored.",
    percent: (e) => e + "%",
    gain: (e) => e + "\xD7"
  } },
  zh: { settings: {
    width: "\u9605\u8BFB\u5BBD\u5EA6",
    compact: "\u7D27\u51D1",
    comfortable: "\u8212\u9002",
    roomy: "\u5BBD\u677E",
    appearance: "\u5916\u89C2",
    components: "\u7EC4\u4EF6",
    about: "\u5173\u4E8E",
    decor: "\u88C5\u9970\u6D53\u5EA6",
    none: "\u65E0",
    faint: "\u6DE1",
    standard: "\u6807\u51C6",
    motion: "\u52A8\u6548",
    full: "\u5B8C\u6574",
    reduced: "\u51CF\u5F31",
    off: "\u5173\u95ED",
    short: "\u77ED\u7248",
    systemMotion: "\u7CFB\u7EDF\u5F00\u542F\u300C\u51CF\u5F31\u52A8\u6001\u6548\u679C\u300D\u65F6\uFF0C\u59CB\u7EC8\u6309\u300C\u51CF\u5F31\u300D\u5904\u7406\u3002",
    theme: "\u4E3B\u9898",
    themeHint: "\u6D45\u8272\u548C\u6DF1\u8272\u8DDF\u968F Hermes\u3002\u8BF7\u5728\u300C\u8BBE\u7F6E \u2192 \u5916\u89C2\u300D\u4E2D\u9009\u62E9 Blueline\u3002",
    metrics: "\u5E95\u680F\u6307\u6807",
    threshold: "\u8B66\u793A\u9608\u503C",
    companion: "\u4F19\u4F34",
    avatar: "\u9876\u90E8\u5934\u50CF",
    avatarFigure: "\u7AD9\u5728\u8F93\u5165\u6846\u65C1",
    band: "\u8F93\u5165\u6846\u6CE2\u5F62\u5E26",
    pane: "\u53F3\u4FA7\u9762\u677F",
    name: "\u540D\u5B57",
    avatarPosition: "\u5934\u50CF\u4F4D\u7F6E",
    avatarComposer: "\u8F93\u5165\u6846\u4E0A",
    avatarTop: "\u9876\u90E8",
    scope: "\u793A\u6CE2\u5668",
    sensitivity: "\u7075\u654F\u5EA6",
    opening: "\u5F00\u573A",
    version: "\u7248\u672C",
    independent: "Blueline \u662F\u72EC\u7ACB\u7684\u793E\u533A\u9879\u76EE\uFF0C\u4E0E Nous Research \u6CA1\u6709\u96B6\u5C5E\u5173\u7CFB\u3002",
    artwork: "\u7D20\u6750",
    artworkSource: "\u89D2\u8272\u7531 AI \u539F\u521B\u751F\u6210\uFF0C\u8868\u60C5\u683C\u548C\u5F00\u573A\u4E3B\u89C6\u89C9\u5747\u672A\u4F7F\u7528 Nous Research \u7684\u5B98\u65B9\u7D20\u6750\u3002",
    typeface: "\u5B57\u4F53",
    license: "Instrument Serif \xB7 SIL \u5F00\u653E\u5B57\u4F53\u8BB8\u53EF 1.1",
    reset: "\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E",
    resetHint: "\u91CD\u7F6E Blueline \u7684\u5168\u90E8\u8BBE\u7F6E\u3002",
    confirm: "\u786E\u8BA4\u6062\u590D",
    cancel: "\u53D6\u6D88",
    restored: "\u5DF2\u6062\u590D Blueline \u9ED8\u8BA4\u8BBE\u7F6E\u3002",
    percent: (e) => e + "%",
    gain: (e) => e + "\xD7"
  } },
  ja: { settings: {
    width: "\u8AAD\u66F8\u5E45",
    compact: "\u30B3\u30F3\u30D1\u30AF\u30C8",
    comfortable: "\u6A19\u6E96",
    roomy: "\u30EF\u30A4\u30C9",
    appearance: "\u5916\u89B3",
    components: "\u30B3\u30F3\u30DD\u30FC\u30CD\u30F3\u30C8",
    about: "\u60C5\u5831",
    decor: "\u88C5\u98FE\u306E\u6FC3\u3055",
    none: "\u306A\u3057",
    faint: "\u8584\u3081",
    standard: "\u6A19\u6E96",
    motion: "\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3",
    full: "\u30D5\u30EB",
    reduced: "\u63A7\u3048\u3081",
    off: "\u30AA\u30D5",
    short: "\u77ED\u7E2E",
    systemMotion: "\u30B7\u30B9\u30C6\u30E0\u3067\u8996\u5DEE\u52B9\u679C\u3092\u6E1B\u3089\u3059\u8A2D\u5B9A\u304C\u6709\u52B9\u306A\u5834\u5408\u3001\u5E38\u306B\u52D5\u304D\u3092\u6291\u3048\u307E\u3059\u3002",
    theme: "\u30C6\u30FC\u30DE",
    themeHint: "\u30E9\u30A4\u30C8\u3068\u30C0\u30FC\u30AF\u306F Hermes \u306B\u5F93\u3044\u307E\u3059\u3002\u300C\u8A2D\u5B9A \u2192 \u5916\u89B3\u300D\u3067 Blueline \u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002",
    metrics: "\u5165\u529B\u6B04\u306E\u6307\u6A19",
    threshold: "\u8B66\u544A\u3057\u304D\u3044\u5024",
    companion: "\u30B3\u30F3\u30D1\u30CB\u30AA\u30F3",
    avatar: "\u4E0A\u90E8\u30A2\u30D0\u30BF\u30FC",
    avatarFigure: "\u5165\u529B\u6B04\u306E\u6A2A\u306B\u7ACB\u3064",
    band: "\u5165\u529B\u6B04\u306E\u6CE2\u5F62",
    pane: "\u53F3\u5074\u30D1\u30CD\u30EB",
    name: "\u540D\u524D",
    avatarPosition: "\u30A2\u30D0\u30BF\u30FC\u306E\u4F4D\u7F6E",
    avatarComposer: "\u5165\u529B\u6B04\u306E\u4E0A",
    avatarTop: "\u4E0A\u90E8",
    scope: "\u30AA\u30B7\u30ED\u30B9\u30B3\u30FC\u30D7",
    sensitivity: "\u611F\u5EA6",
    opening: "\u30AA\u30FC\u30D7\u30CB\u30F3\u30B0",
    version: "\u30D0\u30FC\u30B8\u30E7\u30F3",
    independent: "Blueline \u306F\u72EC\u7ACB\u3057\u305F\u30B3\u30DF\u30E5\u30CB\u30C6\u30A3\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3067\u3042\u308A\u3001Nous Research \u3068\u306F\u63D0\u643A\u3057\u3066\u3044\u307E\u305B\u3093\u3002",
    artwork: "\u7D20\u6750",
    artworkSource: "AI \u3067\u751F\u6210\u3057\u305F\u30AA\u30EA\u30B8\u30CA\u30EB\u306E\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u7D20\u6750\u3067\u3059\u3002\u8868\u60C5\u3068\u30AA\u30FC\u30D7\u30CB\u30F3\u30B0\u306B\u306F Nous Research \u306E\u516C\u5F0F\u7D20\u6750\u3092\u4F7F\u7528\u3057\u3066\u3044\u307E\u305B\u3093\u3002",
    typeface: "\u66F8\u4F53",
    license: "Instrument Serif \xB7 SIL Open Font License 1.1",
    reset: "\u65E2\u5B9A\u5024\u306B\u623B\u3059",
    resetHint: "Blueline \u306E\u8A2D\u5B9A\u3092\u3059\u3079\u3066\u30EA\u30BB\u30C3\u30C8\u3057\u307E\u3059\u3002",
    confirm: "\u30EA\u30BB\u30C3\u30C8\u3092\u78BA\u5B9A",
    cancel: "\u30AD\u30E3\u30F3\u30BB\u30EB",
    restored: "Blueline \u306E\u8A2D\u5B9A\u3092\u65E2\u5B9A\u5024\u306B\u623B\u3057\u307E\u3057\u305F\u3002",
    percent: (e) => e + "%",
    gain: (e) => e + "\xD7"
  } }
};

// src/settings/index.tsx
import { Fragment as Gp, jsx as X, jsxs as fn } from "react/jsx-runtime";
var Ip = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95], Np = [0.5, 1, 1.5, 2];
function bn({ title: e, description: t, options: n, value: r, onChange: i }) {
  return /* @__PURE__ */ X(ht, { title: e, description: t, action: /* @__PURE__ */ X("div", { role: "group", "aria-label": e, children: /* @__PURE__ */ X(Ep, { options: n, value: r, onChange: i }) }) });
}
function za({ label: e, value: t, options: n, disabled: r, format: i, onChange: s }) {
  let l = n.includes(t) ? n : [...n, t].sort((p, a) => p - a);
  return /* @__PURE__ */ X(ht, { title: e, action: /* @__PURE__ */ fn(Lp, { value: String(t), disabled: r, onValueChange: (p) => {
    let a = Number(p);
    l.includes(a) && s(a);
  }, children: [
    /* @__PURE__ */ X(Mp, { "aria-label": e, children: /* @__PURE__ */ X(Pp, {}) }),
    /* @__PURE__ */ X(Fp, { children: l.map((p) => /* @__PURE__ */ X($p, { value: String(p), children: i(p) }, p)) })
  ] }) });
}
function to(e, ...t) {
  return t.map((n) => ({ id: n, label: e("settings." + n) }));
}
function Bp({ settings: e }) {
  let t = rr(U), { decor: n, motion: r, "layout.width": i } = Wa(e.state);
  return /* @__PURE__ */ fn("section", { "aria-label": t("settings.appearance"), children: [
    /* @__PURE__ */ X(bn, { title: t("settings.decor"), value: n, options: [
      { id: "off", label: t("settings.none") },
      ...to(t, "faint", "standard")
    ], onChange: (s) => e.set("decor", s) }),
    /* @__PURE__ */ X(
      bn,
      {
        title: t("settings.motion"),
        description: t("settings.systemMotion"),
        value: r,
        options: to(t, "full", "reduced", "off"),
        onChange: (s) => e.set("motion", s)
      }
    ),
    /* @__PURE__ */ X(
      bn,
      {
        title: t("settings.width"),
        value: i,
        options: to(t, "compact", "comfortable", "roomy").map((s) => ({
          ...s,
          label: s.label + " \xB7 " + io[s.id] + " px"
        })),
        onChange: (s) => e.set("layout.width", s)
      }
    ),
    /* @__PURE__ */ X(ht, { title: t("settings.theme"), description: t("settings.themeHint") })
  ] });
}
function Tp({ settings: e, name: t, label: n }) {
  let [r, i] = Ha(t);
  return _p(() => i(t), [t]), /* @__PURE__ */ X(ht, { title: n, action: /* @__PURE__ */ X(
    Cp,
    {
      type: "text",
      "aria-label": n,
      value: r,
      style: { width: 160, borderRadius: C.control },
      onChange: (s) => i(s.currentTarget.value),
      onBlur: (s) => {
        e.set("companion.name", s.currentTarget.value), i(e.state.get()["companion.name"]);
      }
    }
  ) });
}
function Dp({ settings: e }) {
  let t = rr(U), n = Wa(e.state);
  return /* @__PURE__ */ fn("section", { "aria-label": t("settings.components"), children: [
    /* @__PURE__ */ X(mn, { label: t("settings.metrics"), checked: n["metrics.enabled"], onChange: (r) => e.set("metrics.enabled", r) }),
    /* @__PURE__ */ X(
      za,
      {
        label: t("settings.threshold"),
        value: n["vial.warnAt"],
        options: Ip,
        disabled: !n["metrics.enabled"],
        format: (r) => t("settings.percent", r),
        onChange: (r) => e.set("vial.warnAt", r)
      }
    ),
    /* @__PURE__ */ X("h2", { style: { margin: "16px 0 0", fontSize: 13, fontWeight: 600 }, children: t("settings.companion") }),
    /* @__PURE__ */ X(mn, { label: t("settings.avatar"), checked: n["companion.avatar"], onChange: (r) => e.set("companion.avatar", r) }),
    /* @__PURE__ */ X(mn, { label: t("settings.pane"), checked: n["companion.pane"], onChange: (r) => e.set("companion.pane", r) }),
    /* @__PURE__ */ X(Tp, { settings: e, name: n["companion.name"], label: t("settings.name") }),
    /* @__PURE__ */ X(bn, { title: t("settings.avatarPosition"), value: n["companion.placement"], options: [
      { id: "top", label: t("settings.avatarTop") },
      { id: "figure", label: t("settings.avatarFigure") },
      { id: "composer", label: t("settings.avatarComposer") }
    ], onChange: (r) => e.set("companion.placement", r) }),
    /* @__PURE__ */ X(mn, { label: t("settings.band"), checked: n["band.enabled"], onChange: (r) => e.set("band.enabled", r) }),
    /* @__PURE__ */ X(mn, { label: t("settings.scope"), checked: n["scope.enabled"], onChange: (r) => e.set("scope.enabled", r) }),
    /* @__PURE__ */ X(
      za,
      {
        label: t("settings.sensitivity"),
        value: n["scope.gain"],
        options: Np,
        disabled: !n["scope.enabled"],
        format: (r) => t("settings.gain", r),
        onChange: (r) => e.set("scope.gain", r)
      }
    ),
    /* @__PURE__ */ X(
      bn,
      {
        title: t("settings.opening"),
        value: n["opening.mode"],
        options: to(t, "full", "short", "off"),
        onChange: (r) => e.set("opening.mode", r)
      }
    )
  ] });
}
function Op({ settings: e }) {
  let t = rr(U), [n, r] = Ha("ready");
  return /* @__PURE__ */ fn("section", { "aria-label": t("settings.about"), children: [
    /* @__PURE__ */ X(ht, { title: t("settings.version"), description: t("settings.independent"), action: "1.0.0-beta.1" }),
    /* @__PURE__ */ X(ht, { title: t("settings.artwork"), description: t("settings.artworkSource") }),
    /* @__PURE__ */ X(ht, { title: t("settings.typeface"), description: t("settings.license") }),
    /* @__PURE__ */ X(
      ht,
      {
        title: t("settings.reset"),
        description: n === "done" ? /* @__PURE__ */ X("span", { role: "status", children: t("settings.restored") }) : t("settings.resetHint"),
        action: n === "confirm" ? /* @__PURE__ */ fn(Gp, { children: [
          /* @__PURE__ */ X(or, { type: "button", size: "sm", variant: "destructive", onClick: () => {
            Va(e, Ap), r("done");
          }, children: t("settings.confirm") }),
          /* @__PURE__ */ X(or, { type: "button", size: "sm", variant: "text", onClick: () => r("ready"), children: t("settings.cancel") })
        ] }) : /* @__PURE__ */ X(or, { type: "button", size: "sm", variant: "outline", onClick: () => r("confirm"), children: t("settings.reset") })
      }
    )
  ] });
}
function Qa(e, t) {
  let n = () => e.registerSettingsPage({
    id: U,
    icon: "paintcan",
    title: Pn,
    render: () => /* @__PURE__ */ X(Bp, { settings: t }),
    children: [
      { id: "components", title: e.i18n.t("settings.components"), render: () => /* @__PURE__ */ X(Dp, { settings: t }) },
      { id: "about", title: e.i18n.t("settings.about"), render: () => /* @__PURE__ */ X(Op, { settings: t }) }
    ]
  }), r = n();
  e.i18n.onLocaleChange(() => {
    r(), r = n();
  });
}

// src/index.ts
var Yp = {
  id: U,
  name: Pn,
  register(e) {
    ti(e, kr, Wo, di, zi, qa, _a, Ea, Io, wo, nr);
    let t = xn(e.storage, qp), n = Co();
    e.onDispose(oi(t)), Sr(e, { settings: t }), Qi(e), Xi(e, t), ga(e, { settings: t }), Ro(e, n), Ya(e, { settings: t }), Ia(e, { settings: t }), Fa(e, { settings: t }), Vi(e, t, n), Qa(e, t);
  }
}, cg = Yp;
export {
  cg as default
};
