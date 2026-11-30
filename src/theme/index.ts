import { chatStyle } from './chat-style'
import { THEMES_AREA, type DesktopTheme, type PluginContext } from '@hermes/plugin-sdk'
import regular from '../assets/fonts/InstrumentSerif-Regular.woff2'
import italic from '../assets/fonts/InstrumentSerif-Italic.woff2'
import type { BluelineMessages } from '../shared/i18n'
import type { Settings, SettingsValues } from '../shared/settings'
import { inkTerminal, palettes, paperTerminal, pencil } from './palette'

export const themeMessages = {
  en: { theme: { description: 'A cobalt-blue blueprint on comic paper and dark ink.' } },
  zh: { theme: { description: '漫画纸与深墨上的钴蓝蓝图。' } },
  ja: { theme: { description: '漫画用紙と濃いインクに描くコバルトブルーの青写真。' } },
} satisfies BluelineMessages

function face(uri: string, style: 'normal' | 'italic') {
  const source = 'data:font/woff2' + uri.slice(uri.indexOf(';'))
  return `@font-face{font-family:"Blueline Serif";src:url("${source}") format("woff2");font-style:${style};font-weight:400;font-display:swap;}`
}

const fonts = face(regular, 'normal') + face(italic, 'italic')

const svgURL = (svg: string) => 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'

// The chat column starts right of the sessions sidebar; the corner marks sit
// just inside it (design: docs/design/Main.html, top-left arcs, FIG. 03 and the
// equations in the bottom-left margin).
const sidebarEdge = 'var(--sidebar-width, 248px)'

function arcs(color: string, cobalt: string, opacity: number) {
  return svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 190" fill="none">
    <circle cx="28" cy="28" r="58" stroke="${color}" stroke-opacity="${opacity}" stroke-dasharray="3 6"/>
    <circle cx="28" cy="28" r="94" stroke="${color}" stroke-opacity="${opacity * 0.65}" stroke-dasharray="3 6"/>
    <path d="M28 18 30.5 25.5 38 28 30.5 30.5 28 38 25.5 30.5 18 28 25.5 25.5Z" fill="${cobalt}" fill-opacity="${Math.min(1, opacity * 1.6)}"/>
    <text x="36" y="142" fill="#8E8B84" fill-opacity="${opacity * 1.4}" font-size="10" font-family="ui-monospace, Menlo, monospace" letter-spacing="1.2">FIG. 03</text>
    <text x="36" y="156" fill="#8E8B84" fill-opacity="${opacity * 1.4}" font-size="10" font-family="ui-monospace, Menlo, monospace" letter-spacing="1.2">SESSION</text>
  </svg>`)
}

function equations(opacity: number) {
  return svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 60" fill="#8E8B84" fill-opacity="${opacity}"
    font-size="11" font-family="ui-monospace, Menlo, monospace">
    <text x="0" y="12">∇ · u = 0</text><text x="0" y="32">Dₜu = −∇p</text><text x="0" y="52">u(x, t)</text>
  </svg>`)
}

function style(decor: SettingsValues['decor']) {
  if (decor === 'off') return fonts
  const faint = decor === 'faint'
  const scale = faint ? 0.5 : 1
  const line = (alpha: number) =>
    `light-dark(color-mix(in srgb, ${pencil.paper} ${Math.round(alpha * 100 * scale)}%, transparent), ` +
    `color-mix(in srgb, #3F64A8 ${Math.round(alpha * 110 * scale)}%, transparent))`
  return fonts + `
    :root {
      --bl-grid-minor: ${line(0.16)};
      --bl-grid-major: ${line(0.28)};
      --bl-page: light-dark(#F3F1EC, #111214);
      /* Decision 003: the chat surface lets the blueprint paper show through;
         raised cards and the terminal keep the opaque chrome fill. */
      --ui-chat-surface-background: transparent;
      --ui-editor-surface-background: transparent;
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
      background-color: var(--ui-bg-chrome);
      background-image:
        ${arcs(pencil.paper, '#2B54D6', faint ? 0.35 : 0.7)},
        ${equations(faint ? 0.5 : 0.9)},
        radial-gradient(ellipse 70% 72% at 58% 44%, transparent 38%, var(--bl-page) 94%),
        linear-gradient(to right, var(--bl-grid-major) 1px, transparent 1px),
        linear-gradient(to bottom, var(--bl-grid-major) 1px, transparent 1px),
        linear-gradient(to right, var(--bl-grid-minor) 1px, transparent 1px),
        linear-gradient(to bottom, var(--bl-grid-minor) 1px, transparent 1px);
      background-size: 170px 190px, 110px 60px, 100% 100%, 120px 120px, 120px 120px, 24px 24px, 24px 24px;
      background-position:
        calc(${sidebarEdge} + 8px) 48px,
        calc(${sidebarEdge} + 32px) calc(100% - 230px),
        center, left top, left top, left top, left top;
      background-repeat: no-repeat, no-repeat, no-repeat, repeat, repeat, repeat, repeat;
    }
  `
}

export function registerTheme(ctx: PluginContext, { settings }: { settings: Settings }) {
  function publish() {
    const theme: DesktopTheme = {
      name: 'blueline',
      label: 'Blueline',
      description: ctx.i18n.t('theme.description'),
      colors: palettes.paper,
      darkColors: palettes.ink,
      terminal: paperTerminal,
      darkTerminal: inkTerminal,
      customCSS: style(settings.state.get().decor) + chatStyle(settings.state.get()['layout.width'], settings.state.get().motion),
    }
    ctx.register({ id: 'theme', area: THEMES_AREA, data: theme })
  }

  publish()
  ctx.onDispose(settings.state.listen((value, previous) => {
    if (value.decor !== previous.decor || value['layout.width'] !== previous['layout.width'] || value.motion !== previous.motion) publish()
  }))
  ctx.i18n.onLocaleChange(publish)
}
