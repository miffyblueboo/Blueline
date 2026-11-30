import type { atom } from '@hermes/plugin-sdk'
import { createSettings, type Settings, type SettingsValues } from '../shared/settings'

export function restoreDefaults(settings: Settings, makeAtom: typeof atom) {
  const defaults = createSettings({
    get: (_key, fallback) => fallback,
    set: () => {},
    remove: () => {},
  }, makeAtom).state.get()
  for (const key of Object.keys(defaults) as (keyof SettingsValues)[]) settings.set(key, defaults[key])
}
