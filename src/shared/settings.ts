import type { atom, PluginContext } from '@hermes/plugin-sdk'

function setting<Value>(fallback: Value, accepts: (value: unknown) => boolean) {
  return { fallback, read: (value: unknown): Value => accepts(value) ? value as Value : fallback }
}

function choice<const Values extends readonly string[]>(fallback: Values[number], ...values: Values) {
  return setting<Values[number]>(fallback, value => values.some(option => option === value))
}

const boolean = () => setting(true, value => typeof value === 'boolean')

export const defaultCompanionName = '蓝线'

const companionName = {
  fallback: defaultCompanionName,
  read(value: unknown) {
    const name = typeof value === 'string' ? value.trim() : ''
    return name && Array.from(name).length <= 16 ? name : defaultCompanionName
  },
}

const definitions = {
  decor: choice('standard', 'off', 'faint', 'standard'),
  motion: choice('full', 'full', 'reduced', 'off'),
  'layout.width': choice('comfortable', 'compact', 'comfortable', 'roomy'),
  'metrics.enabled': boolean(),
  'vial.enabled': boolean(),
  'vial.warnAt': setting(80, value => typeof value === 'number' && Number.isInteger(value) && value >= 50 && value <= 95),
  'scope.enabled': boolean(),
  'band.enabled': boolean(),
  'notes.enabled': boolean(),
  'scope.gain': setting(1, value => typeof value === 'number' && value >= 0.5 && value <= 2),
  'opening.mode': choice('full', 'full', 'short', 'off'),
  'companion.avatar': boolean(),
  'companion.pane': boolean(),
  'companion.name': companionName,
  'companion.placement': choice('top', 'top', 'figure', 'composer'),
}

type SettingKey = keyof typeof definitions
export type SettingsValues = { [Key in SettingKey]: ReturnType<(typeof definitions)[Key]['read']> }
const keys = Object.keys(definitions) as SettingKey[]
const storageKey = (key: SettingKey) => 'blueline.' + key

export function createSettings(storage: PluginContext['storage'], makeAtom: typeof atom) {
  const state = makeAtom(Object.fromEntries(keys.map(key => {
    const definition = definitions[key]
    return [key, definition.read(storage.get<unknown>(storageKey(key), definition.fallback))]
  })) as SettingsValues)

  function set<Key extends SettingKey>(key: Key, candidate: SettingsValues[Key]) {
    const value = definitions[key].read(candidate)
    const current = state.get()
    if (current[key] === value) return
    storage.set(storageKey(key), value)
    state.set({ ...current, [key]: value })
  }

  return { state, set }
}

export type Settings = ReturnType<typeof createSettings>
