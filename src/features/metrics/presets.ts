import type { PluginStorage } from '@hermes/plugin-sdk'
import { levels, type Level, type ReportedLevel } from '../effort/model'

export interface ModelPreset { id: string; name: string; provider: string; model: string; effort: Level }
export interface ProviderEntry { slug: string; label: string; models: string[] }
export interface ModelChoice { provider: string; provLabel: string; model: string }
export interface NormalizedCatalog { currentProvider: string; currentModel: string; providers: ProviderEntry[]; choices: ModelChoice[] }
export interface RawModelOptions { provider?: unknown; model?: unknown; providers?: unknown }

export const PRESET_STORAGE_KEY = 'blueline.modelPresets.v1'
const validLevels = new Set<string>(levels)
const LABEL_RULES: [RegExp, string][] = [
  [/openai|^codex$/, 'OpenAI'], [/xai|grok/, 'Grok'], [/^nous$/, 'Nous'], [/deepseek/, 'DS'],
  [/anthropic|claude/, 'Claude'], [/openrouter/, 'OR'], [/gemini|google/, 'Gemini'], [/moonshot|kimi/, 'Kimi'],
]

export function clampPresetEffort(value: unknown): Level {
  if (typeof value !== 'string') return 'medium'
  const norm = value.trim().toLowerCase()
  return norm === 'max' || norm === 'ultra' ? 'xhigh' : validLevels.has(norm) ? norm as Level : 'medium'
}

export function shortProviderLabel(slug: string, name?: string): string {
  const key = slug.trim().toLowerCase()
  if (!key) return 'Model'
  const hit = LABEL_RULES.find(([re]) => re.test(key))
  return hit ? hit[1] : ((name || slug).trim().split(/[\s(·]/)[0].slice(0, 8) || slug.slice(0, 8))
}

export function normalizeCatalog(raw: RawModelOptions | null | undefined): NormalizedCatalog {
  const currentProvider = typeof raw?.provider === 'string' ? raw.provider.trim() : ''
  const currentModel = typeof raw?.model === 'string' ? raw.model.trim() : ''
  const providers: ProviderEntry[] = [], choices: ModelChoice[] = [], seen = new Set<string>()
  for (const item of Array.isArray(raw?.providers) ? raw.providers : []) {
    if (!item || typeof item !== 'object') continue
    const rec = item as { slug?: unknown; name?: unknown; authenticated?: unknown; models?: unknown; is_current?: unknown }
    const slug = typeof rec.slug === 'string' ? rec.slug.trim() : ''
    if (!slug || (rec.authenticated !== true && rec.is_current !== true && slug !== currentProvider)) continue
    const models = [...new Set(Array.isArray(rec.models) ? rec.models.filter((m): m is string => typeof m === 'string' && !!m.trim()).map(m => m.trim()) : [])]
    if (slug === currentProvider && currentModel && !models.includes(currentModel)) models.unshift(currentModel)
    if (!models.length) continue
    const label = shortProviderLabel(slug, typeof rec.name === 'string' ? rec.name : undefined)
    providers.push({ slug, label, models })
    for (const model of models) {
      const key = `${slug}::${model}`
      if (!seen.has(key)) { seen.add(key); choices.push({ provider: slug, provLabel: label, model }) }
    }
  }
  if (currentModel && currentProvider && !seen.has(`${currentProvider}::${currentModel}`)) {
    const label = shortProviderLabel(currentProvider)
    providers.unshift({ slug: currentProvider, label, models: [currentModel] })
    choices.unshift({ provider: currentProvider, provLabel: label, model: currentModel })
  }
  return { currentProvider, currentModel, providers, choices }
}

export function providerForModel(catalog: NormalizedCatalog, model: string): string {
  if (model && model === catalog.currentModel && catalog.currentProvider) return catalog.currentProvider
  const matches = catalog.choices.filter(c => c.model === model)
  return matches.length === 1 ? matches[0].provider : ''
}

export function loadPresets(storage: Pick<PluginStorage, 'get'>): ModelPreset[] {
  const raw = storage.get<unknown>(PRESET_STORAGE_KEY, null)
  if (!Array.isArray(raw)) return []
  const out: ModelPreset[] = [], ids = new Set<string>()
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue
    const r = entry as Record<string, unknown>
    const id = typeof r.id === 'string' ? r.id.trim() : ''
    const name = typeof r.name === 'string' ? r.name.trim().slice(0, 20) : ''
    const model = typeof r.model === 'string' ? r.model.trim() : ''
    if (!id || !name || !model || ids.has(id)) continue
    ids.add(id)
    out.push({ id, name, provider: typeof r.provider === 'string' ? r.provider.trim() : '', model, effort: clampPresetEffort(r.effort) })
  }
  return out
}

export const savePresets = (storage: Pick<PluginStorage, 'set'>, presets: readonly ModelPreset[]) => storage.set(PRESET_STORAGE_KEY, presets)

export function addPreset(list: readonly ModelPreset[], input: { name: string; provider: string; model: string; effort: ReportedLevel | null }): ModelPreset[] {
  const name = input.name.trim().slice(0, 20), model = input.model.trim()
  return !name || !model ? [...list] : [...list, { id: 'cart-' + Date.now().toString(36) + '-' + list.length, name, provider: input.provider.trim(), model, effort: clampPresetEffort(input.effort ?? 'medium') }]
}

export const removePreset = (list: readonly ModelPreset[], id: string): ModelPreset[] => list.filter(i => i.id !== id)

export function matchesPreset(preset: ModelPreset, model: string, provider: string, effort: ReportedLevel | null): boolean {
  const norm = model.trim().replace(/-fast$/, '')
  return Boolean(norm && preset.model.trim().replace(/-fast$/, '') === norm && (!preset.provider || preset.provider === provider) && effort !== null && clampPresetEffort(effort) === preset.effort)
}

const BRAND_PREFIXES: [RegExp, string][] = [
  [/^gpt-/i, 'GPT-'], [/^glm-/i, 'GLM-'], [/^deepseek/i, 'DeepSeek'], [/^claude/i, 'Claude'],
  [/^gemini/i, 'Gemini'], [/^grok/i, 'Grok'], [/^qwen/i, 'Qwen'], [/^o(\d)/i, 'o$1'],
]

export function formatCartModel(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  const slash = trimmed.lastIndexOf('/')
  const base = slash >= 0 ? trimmed.slice(slash + 1).trim() : trimmed
  for (const [re, replacement] of BRAND_PREFIXES) {
    if (re.test(base)) return base.replace(re, replacement)
  }
  return base
}

const EFFORT_SHORT: Record<string, string> = {
  none: 'Off', minimal: 'Min', low: 'Low', medium: 'Med', high: 'High', xhigh: 'Max', max: 'Max', ultra: 'Max',
}

export function formatCartEffort(raw: string): string {
  return EFFORT_SHORT[raw.trim().toLowerCase()] ?? ''
}
