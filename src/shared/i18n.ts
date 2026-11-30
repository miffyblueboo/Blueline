import type { PluginContext, PluginMessages } from '@hermes/plugin-sdk'

export const PLUGIN_ID = 'blueline'

// Hermes uses the locale id `zh` for Simplified Chinese (zh-CN).
export type BluelineMessages = Record<'en' | 'zh' | 'ja', PluginMessages>

const base = {
  en: { name: 'Blueline' },
  zh: { name: '蓝线' },
  ja: { name: 'ブルーライン' },
} satisfies BluelineMessages

export const PLUGIN_NAME = base.en.name

/** Feature bundles own distinct top-level namespaces. Hermes supplies the English fallback. */
export function registerI18n(ctx: Pick<PluginContext, 'i18n'>, ...features: BluelineMessages[]) {
  ctx.i18n.register({
    en: Object.assign({}, base.en, ...features.map(bundle => bundle.en)),
    zh: Object.assign({}, base.zh, ...features.map(bundle => bundle.zh)),
    ja: Object.assign({}, base.ja, ...features.map(bundle => bundle.ja)),
  })
}
