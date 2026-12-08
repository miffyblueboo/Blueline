import { registerTheme, themeMessages } from './theme'
import { atom, type HermesPlugin } from '@hermes/plugin-sdk'
import { companionMessages, registerCompanion } from './features/companion'
import { registerModelMenu } from './features/model-menu'
import { registerToolIcons } from './features/tool-icons'
import { metricsMessages, registerMetrics } from './features/metrics'
import { openingMessages, registerOpening } from './features/opening'
import { bandMessages, registerBand } from './features/band'
import { notesMessages, registerNotes } from './features/notes'
import { createQuotaStore, quotaMessages, registerQuotaStatusbar } from './features/quota'
import { registerScope, scopeMessages } from './features/scope'
import { vialMessages } from './features/vial'
import { registerSettings, settingsMessages } from './settings'
import { PLUGIN_ID, PLUGIN_NAME, registerI18n } from './shared/i18n'
import { bindMotionSettings } from './shared/motion'
import { createSettings } from './shared/settings'

const plugin: HermesPlugin = {
  id: PLUGIN_ID,
  name: PLUGIN_NAME,
  register(ctx) {
    registerI18n(ctx, themeMessages, metricsMessages, vialMessages, scopeMessages, bandMessages, notesMessages, openingMessages, companionMessages, quotaMessages, settingsMessages)
    const settings = createSettings(ctx.storage, atom)
    const quotaStore = createQuotaStore()
    ctx.onDispose(bindMotionSettings(settings))
    registerTheme(ctx, { settings })
    registerModelMenu(ctx)
    registerToolIcons(ctx, settings)
    registerMetrics(ctx, { settings })
    registerQuotaStatusbar(ctx, quotaStore)
    registerScope(ctx, { settings })
    registerBand(ctx, { settings })
    registerNotes(ctx, { settings })
    registerOpening(ctx, { settings })
    registerCompanion(ctx, settings, quotaStore)
    registerSettings(ctx, settings)
  },
}

export default plugin
