import { radius } from '../shared/radius'
import type { SettingsValues } from '../shared/settings'

export const shellTokens = {
  rail: {
    bg: '#161A22',
    ink: '#E9E6DF',
    inkAlpha: 0.74,
    inkStrong: '#FFFFFF',
    brand: '#F4F1EA',
    cobalt: '#8DA8FF',
    selectedFill: [115, 147, 255, 0.17] as const,
    hoverFill: [255, 255, 255, 0.07] as const,
    countBg: '#2B54D6',
    countInk: '#FFFFFF',
  },
  sidebar: {
    paper: {
      paper: '#F1ECE1',
      paperHi: '#FBF9F4',
      ink: '#1B1D23',
      ink2: '#5A564E',
      edge: '#1B1D23',
      shadow: '#1B1D23',
      cobalt: '#2B54D6',
      cobaltTint: '#DFE6FA',
    },
    ink: {
      paper: '#18191E',
      paperHi: '#222429',
      ink: '#ECE8DF',
      ink2: '#A8A398',
      edge: '#CFCAC0',
      shadow: '#000000',
      cobalt: '#6E8FF0',
      cobaltTint: '#20295A',
    },
  },
} as const

const { rail, sidebar: { paper: sp, ink: si } } = shellTokens
const nav = '.portal-global-nav'
const sb = '.portal-sidebar'
const mono = 'ui-monospace,"SF Mono",Menlo,monospace'
const v = (name: string) => `var(--bl-sb-${name})`
const vr = (name: string) => `var(--bl-rail-${name})`

const activeRow = `${nav} .portal-nav-row[aria-current='page']`
const openRow = `${nav} .portal-nav-row[aria-haspopup][aria-expanded='true']`

const railCSS =
  `${nav}{color-scheme:dark;background-color:${vr('bg')};box-shadow:inset -1px 0 0 rgba(255,255,255,.05),15px 0 0 ${vr('bg')};` +
  `--portal-surface-canvas:${vr('bg')};--portal-nav-brand-ink:${vr('brand')};` +
  `--portal-nav-ink:color-mix(in srgb,${vr('ink')} 74%,transparent);--portal-nav-ink-active:${vr('ink-strong')};` +
  `--portal-nav-count-ink:color-mix(in srgb,${vr('ink')} 70%,transparent);` +
  `--portal-nav-fill-hover:rgba(255,255,255,.07);--portal-nav-fill-selected:rgba(115,147,255,.17);` +
  `--portal-nav-handle-hover:color-mix(in srgb,${vr('cobalt')} 60%,transparent);` +
  `--portal-stroke-divider:rgba(255,255,255,.12);--portal-focus-ring-color:${vr('cobalt')};` +
  `--ui-text-secondary:color-mix(in srgb,${vr('ink')} 80%,transparent)}` +
  `:root:root:root ${nav} .portal-nav-brand{font-family:"Blueline Serif",Georgia,serif}` +
  `${activeRow} .portal-nav-row-icon,${openRow} .portal-nav-row-icon{color:${vr('cobalt')}}` +
  `${activeRow}::before,${openRow}::before{content:"";position:absolute;inset-inline-start:2px;inset-block:7px;inline-size:3px;border-radius:${radius.tubeMouth}px;background:${vr('cobalt')}}` +
  `${nav} .portal-nav-row-count{background:${rail.countBg};color:${rail.countInk};border-radius:${radius.pill}px;padding:1px 6px;font-weight:600}` +
  `${nav} .portal-nav-header::after{content:"";position:absolute;inset-inline:4px;inset-block-end:-10px;block-size:3px;border-top:1px solid rgba(115,147,255,.45);border-bottom:1px solid rgba(115,147,255,.22);pointer-events:none}` +
  `:root:root:root:root ${nav} .portal-nav-header{margin-bottom:1.25rem}` +
  `${nav} .portal-rail-foot::before{content:"";display:block;block-size:3px;margin:0 4px 8px;border-top:1px solid rgba(115,147,255,.22);border-bottom:1px solid rgba(115,147,255,.45)}` +
  `${nav} .portal-rail-plugins::-webkit-scrollbar-thumb{background:rgba(233,230,223,.24)}`

const sa = `:root:root ${sb} .portal-section-header>.portal-section-action`
const mh = `${sb} [role='group']:has(>.portal-machine-row)`

const sidebarStaticCSS =
  `${sb} .portal-sidebar-wordmark{font-family:"Blueline Serif",Georgia,serif}` +
  `:root:root ${sb} .portal-sidebar-search-toggle{border:1.5px solid ${v('edge')};border-radius:calc(var(--bl-radius-inline) - 2px)}` +
  `${sb} .portal-new-session{border:1.5px solid ${v('edge')};border-radius:calc(var(--bl-radius-inline) - 2px);box-shadow:3px 3px 0 ${v('shadow')}}` +
  `:root:root ${sb} .portal-kbd kbd,:root:root ${sb} .portal-kbd>*{border:1px solid ${v('edge')};box-shadow:1px 1px 0 ${v('shadow')};border-radius:calc(var(--bl-radius-inline) - 3px)}` +
  `:root:root ${sb} .portal-new-session-picker{border-inline-start-width:1.5px}` +
  `${sb} .portal-section-count{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;margin-inline-start:.125rem;order:1;min-width:1.125rem;height:1.125rem;padding:0 4px;border:1.5px solid ${v('cobalt')};color:${v('cobalt')};background:transparent;font:700 10px/1 ${mono}}` +
  `${sb} .portal-section-title .portal-section-chevron{order:2}` +
  `${sa}{width:1.25rem;height:1.25rem;color:${v('ink-2')}}` +
  `${sa} svg{width:1.125rem;height:1.125rem}` +
  `${sa}:hover{color:${v('cobalt')}}` +
  `${sb} .portal-section-scroll>:has(>[role='group']>.portal-machine-row){outline:1.5px dashed ${v('edge')};outline-offset:-1.5px}` +
  `${mh}{--portal-machine-head-state:light-dark(rgba(27,29,35,.075),rgba(236,232,223,.07));background-color:light-dark(rgba(27,29,35,.075),rgba(236,232,223,.07));box-shadow:inset 0 0 0 1.5px ${v('edge')}}` +
  `:root:root:root:root ${mh}:hover{--portal-machine-head-state:light-dark(rgba(43,84,214,.11),rgba(110,143,240,.14));background-color:light-dark(rgba(43,84,214,.11),rgba(110,143,240,.14))}` +
  `${sb} .portal-machine-status,${sb} .portal-session-meta{font-family:${mono}}` +
  `${sb} [role='group'][aria-current='true']{--portal-sidebar-agent-shadow:inset 0 0 0 1.5px ${v('edge')},3px 3px 0 ${v('cobalt')}}` +
  `${sb} :has(>.portal-agent-outline) .portal-agent-avatar{box-shadow:0 0 0 1.5px ${v('edge')}}` +
  `${sb} .portal-session-row::before{background:transparent;border:1.5px dashed ${v('edge')};box-sizing:border-box}` +
  `${sb} .portal-session-row::after{border:1.5px solid ${v('edge')};box-shadow:2px 2px 0 ${v('shadow')};box-sizing:border-box}` +
  `${sb} .portal-session-row[aria-current='page']>.portal-row-mark{--portal-sidebar-row-selected-ink:${v('cobalt')}}`

const sidebarOverrides: readonly (readonly [string, string])[] = [
  ['agent-fill', v('paper-hi')],
  ['agent-fill-open', v('cobalt-tint')],
  ['agent-rule', 'transparent'],
  ['agent-rule-open', 'transparent'],
  ['agent-shadow', `inset 0 0 0 1.5px ${v('edge')},3px 3px 0 ${v('shadow')}`],
  ['agent-hover', `color-mix(in srgb,${v('cobalt')} 6%,transparent)`],
  ['agent-texture-opacity', '0'],
  ['agent-radius', '7px'],
  ['agent-subtitle', v('ink-2')],
  ['agent-subtitle-open', v('ink-2')],
  ['machine-fill', 'transparent'],
  ['action', v('paper-hi')],
  ['action-key', 'transparent'],
  ['key-ink', v('ink')],
  ['action-rim', v('edge')],
  ['hover', `color-mix(in srgb,${v('ink')} 6%,transparent)`],
  ['press', `color-mix(in srgb,${v('ink')} 10%,transparent)`],
  ['row-ink', v('ink')],
  ['chat-ink', v('ink-2')],
  ['row-selected-ink', v('ink')],
  ['row-selected', v('paper-hi')],
  ['meta', v('ink-2')],
  ['label', v('ink-2')],
  ['count-fill', 'transparent'],
]

const sidebarRootVars =
  `--bl-rail-bg:${rail.bg};--bl-rail-ink:${rail.ink};--bl-rail-ink-strong:${rail.inkStrong};--bl-rail-brand:${rail.brand};--bl-rail-cobalt:${rail.cobalt};` +
  `--bl-sb-paper:light-dark(${sp.paper},${si.paper});--bl-sb-paper-hi:light-dark(${sp.paperHi},${si.paperHi});` +
  `--bl-sb-ink:light-dark(${sp.ink},${si.ink});--bl-sb-ink-2:light-dark(${sp.ink2},${si.ink2});` +
  `--bl-sb-edge:light-dark(${sp.edge},${si.edge});--bl-sb-shadow:light-dark(${sp.shadow},${si.shadow});` +
  `--bl-sb-cobalt:var(--theme-primary);--bl-sb-cobalt-tint:light-dark(${sp.cobaltTint},${si.cobaltTint});` +
  sidebarOverrides.map(([k, val]) => `--portal-sidebar-${k}:${val} !important;`).join('')

export function shellStyle(
  decor: SettingsValues['decor'] = 'standard',
  motion: SettingsValues['motion'] = 'full',
): string {
  const dot = decor === 'faint'
    ? 'light-dark(rgba(27,29,35,.065),rgba(236,232,223,.04))'
    : 'light-dark(rgba(27,29,35,.13),rgba(236,232,223,.075))'
  const noise = decor === 'off' ? '' : '--artwork-panel-noise:radial-gradient(var(--bl-sb-dot) .9px,transparent 1.3px) 0 0/6px 6px;'
  const panelTag = decor === 'standard'
    ? `${sb} .portal-sidebar-brand::after{content:"PANEL 01 · SESSIONS";display:block;font:600 9px/1.2 ${mono};letter-spacing:.08em;color:${v('ink-2')};margin-top:2px}`
    : ''
  const labelRotate = decor === 'standard' ? ';transform:rotate(-1.2deg)' : ''
  const pressRules = motion === 'off'
    ? `${sb} .portal-new-session:hover{box-shadow:4px 4px 0 ${v('shadow')}}${sb} .portal-new-session:active{box-shadow:1px 1px 0 ${v('shadow')}}`
    : `${sb} .portal-new-session:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 ${v('shadow')}}${sb} .portal-new-session:active{transform:translate(2px,2px);box-shadow:1px 1px 0 ${v('shadow')}}`
  const motionRules = motion === 'full'
    ? `@media (prefers-reduced-motion:no-preference){${sb} .portal-new-session,${sb} :has(>.portal-agent-outline),${sb} .portal-session-row{transition:transform .12s,box-shadow .12s,background-color .12s}}`
    : ''
  return `:root{${sidebarRootVars}--bl-sb-dot:${dot}}` +
    railCSS +
    `${sb}{${noise}--portal-sidebar-wordmark-size:2.375rem;--portal-sidebar-chat-radius:5px;box-shadow:inset -2px 0 0 ${v('edge')};color:${v('ink')}}` +
    sidebarStaticCSS +
    `${sb} .portal-section-label{padding:2px 8px;background:${v('ink')};color:${v('paper')};font-family:${mono};letter-spacing:.06em${labelRotate}}` +
    panelTag +
    pressRules +
    motionRules
}
