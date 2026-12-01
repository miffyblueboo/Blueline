import type { PluginStorage } from '@hermes/plugin-sdk'
import { levels, type Level, type ReportedLevel } from '../effort/model'

export interface ModelPreset {
  id: string
  name: string
  provider: string
  model: string
  effort: Level
}

export interface ProviderEntry {
  slug: string
  label: string
  models: string[]
}

export interface ModelChoice {
  provider: string
  provLabel: string
  model: string
}

export interface NormalizedCatalog {
  currentProvider: string
  currentModel: string
  providers: ProviderEntry[]
  choices: ModelChoice[]
}

export interface RawModelOptions {
  provider?: unknown
  model?: unknown
  providers?: unknown
}

export const PRESET_STORAGE_KEY = 'blueline.modelPresets.v1'

const validLevels = new Set<string>(levels)

export function clampPresetEffort(value: unknown): Level {
  if (typeof value !== 'string') return 'medium'
  const norm = value.trim().toLowerCase()
  if (norm === 'max' || norm === 'ultra') return 'xhigh'
  return validLevels.has(norm) ? norm as Level : 'medium'
}

export function shortProviderLabel(slug: string, name?: string): string {
  const key = slug.trim().toLowerCase()
  if (!key) return 'Model'
  if (key.includes('openai') || key === 'codex') return 'OpenAI'
  if (key.includes('xai') || key.includes('grok')) return 'Grok'
  if (key === 'nous') return 'Nous'
  if (key.includes('deepseek')) return 'DS'
  if (key.includes('anthropic') || key.includes('claude')) return 'Claude'
  if (key.includes('openrouter')) return 'OR'
  if (key.includes('gemini') || key.includes('google')) return 'Gemini'
  if (key.includes('moonshot') || key.includes('kimi')) return 'Kimi'
  const clean = (name || slug).trim().split(/[\s(·]/)[0]
  return clean.slice(0, 8) || slug.slice(0, 8)
}

export function normalizeCatalog(raw: RawModelOptions | null | undefined): NormalizedCatalog {
  const currentProvider = typeof raw?.provider === 'string' ? raw.provider.trim() : ''
  const currentModel = typeof raw?.model === 'string' ? raw.model.trim() : ''
  const providers: ProviderEntry[] = []
  const choices: ModelChoice[] = []
  const seenChoice = new Set<string>()

  const list = Array.isArray(raw?.providers) ? raw.providers : []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const rec = item as { slug?: unknown; name?: unknown; authenticated?: unknown; models?: unknown; is_current?: unknown }
    const slug = typeof rec.slug === 'string' ? rec.slug.trim() : ''
    if (!slug) continue
    const authenticated = rec.authenticated === true || rec.is_current === true || slug === currentProvider
    if (!authenticated) continue
    const rawModels = Array.isArray(rec.models)
      ? rec.models.filter((m): m is string => typeof m === 'string' && m.trim().length > 0).map(m => m.trim())
      : []
    const models = [...new Set(rawModels)]
    if (slug === currentProvider && currentModel && !models.includes(currentModel)) {
      models.unshift(currentModel)
    }
    if (models.length === 0) continue
    const label = shortProviderLabel(slug, typeof rec.name === 'string' ? rec.name : undefined)
    providers.push({ slug, label, models })
    for (const model of models) {
      const key = `${slug}::${model}`
      if (seenChoice.has(key)) continue
      seenChoice.add(key)
      choices.push({ provider: slug, provLabel: label, model })
    }
  }

  if (currentModel && currentProvider && !seenChoice.has(`${currentProvider}::${currentModel}`)) {
    const label = shortProviderLabel(currentProvider)
    providers.unshift({ slug: currentProvider, label, models: [currentModel] })
    choices.unshift({ provider: currentProvider, provLabel: label, model: currentModel })
  }

  return { currentProvider, currentModel, providers, choices }
}

// A model name can belong to several accounts. Only bind a cartridge to a
// provider that the session reported, or to a unique catalog match.
export function providerForModel(catalog: NormalizedCatalog, model: string): string {
  if (model && model === catalog.currentModel && catalog.currentProvider) return catalog.currentProvider
  const matches = catalog.choices.filter(choice => choice.model === model)
  return matches.length === 1 ? matches[0].provider : ''
}

function sanitizeStored(raw: unknown): ModelPreset[] | null {
  if (!Array.isArray(raw)) return null
  const out: ModelPreset[] = []
  const ids = new Set<string>()
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue
    const rec = entry as Record<string, unknown>
    const id = typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim() : ''
    const name = typeof rec.name === 'string' && rec.name.trim() ? rec.name.trim().slice(0, 20) : ''
    const provider = typeof rec.provider === 'string' ? rec.provider.trim() : ''
    const model = typeof rec.model === 'string' ? rec.model.trim() : ''
    if (!id || !name || !model || ids.has(id)) continue
    ids.add(id)
    out.push({ id, name, provider, model, effort: clampPresetEffort(rec.effort) })
  }
  return out
}

export function loadPresets(storage: Pick<PluginStorage, 'get'>): ModelPreset[] {
  return sanitizeStored(storage.get<unknown>(PRESET_STORAGE_KEY, null)) ?? []
}

export function savePresets(storage: Pick<PluginStorage, 'set'>, presets: readonly ModelPreset[]): void {
  storage.set(PRESET_STORAGE_KEY, presets)
}

export function addPreset(
  list: readonly ModelPreset[],
  input: { name: string; provider: string; model: string; effort: ReportedLevel | null },
): ModelPreset[] {
  const name = input.name.trim().slice(0, 20)
  const model = input.model.trim()
  if (!name || !model) return [...list]
  const next: ModelPreset = {
    id: 'cart-' + Date.now().toString(36) + '-' + list.length,
    name,
    provider: input.provider.trim(),
    model,
    effort: clampPresetEffort(input.effort ?? 'medium'),
  }
  return [...list, next]
}

export function removePreset(list: readonly ModelPreset[], id: string): ModelPreset[] {
  return list.filter(item => item.id !== id)
}

export function matchesPreset(
  preset: ModelPreset,
  model: string,
  provider: string,
  effort: ReportedLevel | null,
): boolean {
  const normModel = model.trim().replace(/-fast$/, '')
  if (!normModel || preset.model.trim().replace(/-fast$/, '') !== normModel) return false
  if (preset.provider && preset.provider !== provider) return false
  return effort !== null && clampPresetEffort(effort) === preset.effort
}
