export type QuotaSource = 'hermes' | 'magpie' | 'apikey'
export type QuotaStatus = 'ok' | 'balance' | 'configured' | 'limited' | 'error'
export type RingTone = 'normal' | 'warn' | 'danger'

export type QuotaWindow = { label: string; usedPercent: number; resetsAt?: string | null }
export type QuotaAccount = {
  id: string; provider: string; name: string; shortLabel: string; source: QuotaSource; active: boolean
  plan?: string | null; accountLabel?: string | null; usedPercent?: number | null; remainingPercent?: number | null
  windows?: QuotaWindow[]; resetsAt?: string | null; balance?: string | null; status: QuotaStatus; detail?: string | null
}
export type QuotaSnapshot = { fetchedAt: number; activeId: string | null; accounts: QuotaAccount[] }
export type PluginQuotaResponse = Partial<QuotaSnapshot> & { ok?: boolean }
type RawUsageWindow = { label?: string; used_percent?: number; resets_at?: string | null; reset_at?: string | null }

export type ModelOptionProvider = {
  slug?: string; name?: string; is_current?: boolean; source?: string
  authenticated?: boolean; free_tier?: boolean; plan?: string | null
}
export type ModelOptionsResponse = { provider?: string | null; providers?: ModelOptionProvider[] }
export type BillingStateResponse = {
  ok?: boolean; logged_in?: boolean; balance_display?: string | null
  balance_usd?: number | string | null; credit_balance_usd?: number | string | null
  balance_cents?: number | null; credits_cents?: number | null; credits?: number | string | null
  free_tier?: boolean; plan?: string | null
  plan_usage?: { plan_name?: string | null; windows?: RawUsageWindow[] } | null
}
export type SubscriptionStateResponse = {
  ok?: boolean; logged_in?: boolean
  current?: {
    tier_name?: string | null; plan_name?: string | null; plan?: string | null
    monthly_credits?: number | string | null; credits_remaining?: number | string | null
    cycle_ends_at?: string | null; used_percent?: number | null; resets_at?: string | null
    windows?: RawUsageWindow[]
  } | null
}

const SHORT_LABELS: Record<string, string> = {
  'xai-oauth': 'Grok', xai: 'Grok', grok: 'Grok', nous: 'Nous', 'openai-api': 'OpenAI', openai: 'OpenAI',
  'openai-codex': 'Codex', codex: 'Codex', anthropic: 'Claude', claude: 'Claude', openrouter: 'Router',
  deepseek: 'DeepSeek', moonshot: 'Kimi', gemini: 'Gemini', google: 'Gemini',
}
const STATUS_RANK: Record<QuotaStatus, number> = { ok: 1, limited: 1, balance: 2, configured: 3, error: 4 }

export function clampPercent(value: unknown): number | null {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  const num = Number(value)
  return Number.isFinite(num) ? Math.round(Math.max(0, Math.min(100, num)) * 10) / 10 : null
}

const remainingOf = (used: number | null) => used !== null ? Math.round(Math.max(0, 100 - used) * 10) / 10 : null

export function ringTone(usedPercent: number | null | undefined, status?: QuotaStatus): RingTone {
  if (status === 'limited') return 'danger'
  if (typeof usedPercent !== 'number' || !Number.isFinite(usedPercent)) return 'normal'
  return usedPercent >= 88 ? 'danger' : usedPercent >= 70 ? 'warn' : 'normal'
}

function parseResetTime(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number' && Number.isFinite(value)) return value > 1e12 ? value : value * 1000
  const ms = Date.parse(String(value))
  return Number.isFinite(ms) ? ms : null
}

export function formatResetLabel(
  resetsAt: string | number | null | undefined,
  nowMs: number,
  t: (key: string, ...args: string[]) => string,
): string | null {
  const target = parseResetTime(resetsAt)
  if (target === null) return null
  const diff = target - nowMs
  if (diff > 60_000 && diff < 7 * 86_400_000) {
    const mins = Math.floor(diff / 60_000), d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60
    const span = d > 0 ? `${d}${t('quota.dayUnit')}${h > 0 ? `${h}${t('quota.hourUnit')}` : ''}`
      : h > 0 ? `${h}${t('quota.hourUnit')}${m > 0 ? `${m}${t('quota.minUnit')}` : ''}`
      : `${Math.max(1, m)}${t('quota.minUnit')}`
    return t('quota.resetIn', span)
  }
  const dt = new Date(target)
  return t('quota.reset', `${String(dt.getMonth() + 1).padStart(2, '0')}/${String(dt.getDate()).padStart(2, '0')}`)
}

const normalizeProvider = (slug: string) => { const c = slug.trim().toLowerCase(); return c === 'openai' ? 'openai-api' : c }
const shortProviderLabel = (slug: string, name: string) => SHORT_LABELS[slug.toLowerCase()] ?? (name.trim().split(/[\s(·]/)[0] || slug).slice(0, 10)

function extractBillingUsd(b: BillingStateResponse | null | undefined): string | null {
  if (!b || b.ok === false || b.logged_in === false) return null
  if (typeof b.balance_display === 'string' && b.balance_display.trim()) return b.balance_display.trim()
  const direct = b.balance_usd ?? b.credit_balance_usd ?? b.credits
  if (direct !== null && direct !== undefined && direct !== '') {
    const n = Number(direct)
    if (Number.isFinite(n)) return `$${n.toFixed(2)}`
  }
  const cents = b.balance_cents ?? b.credits_cents
  return typeof cents === 'number' && Number.isFinite(cents) ? `$${(cents / 100).toFixed(2)}` : null
}

function buildNousAccount(
  provider: ModelOptionProvider,
  billing: BillingStateResponse | null | undefined,
  subscription: SubscriptionStateResponse | null | undefined,
  active: boolean,
): QuotaAccount {
  const rawBalance = extractBillingUsd(billing)
  const isFree = Boolean(provider.free_tier || billing?.free_tier)
  const balance = isFree && rawBalance !== null && /^\$0(?:\.00?)?$/.test(rawBalance) ? null : rawBalance
  const cur = subscription && subscription.ok !== false && subscription.logged_in !== false ? subscription.current : null
  const windows: QuotaWindow[] = []
  for (const w of [...(billing?.plan_usage?.windows ?? []), ...(cur?.windows ?? [])]) {
    const pct = clampPercent(w?.used_percent)
    if (pct !== null) windows.push({ label: String(w.label || ''), usedPercent: pct, resetsAt: w.resets_at ?? w.reset_at ?? null })
  }
  const hasCredits = Boolean(cur?.monthly_credits && cur?.credits_remaining !== undefined && cur?.credits_remaining !== null)
  let used: number | null = windows[0]?.usedPercent ?? clampPercent(cur?.used_percent)
  if (used === null && hasCredits) {
    const total = Number(cur!.monthly_credits), rem = Number(cur!.credits_remaining)
    if (Number.isFinite(total) && total > 0 && Number.isFinite(rem)) used = clampPercent(((total - rem) / total) * 100)
  }
  const status: QuotaStatus = used !== null ? (used >= 100 ? 'limited' : 'ok') : balance ? 'balance' : 'configured'
  const detail = windows.length > 1
    ? windows.slice(0, 2).map(w => `${w.label} ${Math.round(w.usedPercent)}%`).join(' · ')
    : hasCredits ? `${cur!.credits_remaining} / ${cur!.monthly_credits} credits`
    : isFree ? (balance ? `Nous Portal · ${balance}` : 'Nous Portal · Free')
    : balance ? 'Nous Portal 余额' : 'Nous Portal'
  return {
    id: 'hermes:nous', provider: 'nous', name: provider.name || 'Nous Portal', shortLabel: 'Nous', source: 'hermes', active,
    plan: cur?.tier_name || cur?.plan_name || cur?.plan || billing?.plan_usage?.plan_name || billing?.plan || (isFree ? 'Free' : 'Portal'),
    usedPercent: used, remainingPercent: remainingOf(used), windows,
    resetsAt: windows[0]?.resetsAt ?? cur?.cycle_ends_at ?? cur?.resets_at ?? null, balance, status, detail,
  }
}

function formatCodexLabel(plan: string | null | undefined, existingShort?: string | null): string {
  const key = String(plan || '').trim().toLowerCase()
  const base = key === 'pro' || key === 'prolite' ? 'Codex Pro' : key === 'plus' ? 'Codex Plus' : key ? `Codex ${key[0].toUpperCase()}${key.slice(1)}` : 'Codex'
  return base + (existingShort?.match(/\s*#\d+$/)?.[0] ?? '')
}

export function mergeQuotaSources(
  pluginSnap: PluginQuotaResponse | null | undefined,
  modelOptions: ModelOptionsResponse | null | undefined,
  billingState: BillingStateResponse | null | undefined,
  subscriptionState: SubscriptionStateResponse | null | undefined,
  nowMs = Date.now(),
): QuotaSnapshot {
  const combined: QuotaAccount[] = []
  const existingByProvider = new Map<string, QuotaAccount>()
  for (const raw of pluginSnap?.accounts ?? []) {
    if (!raw || typeof raw.id !== 'string' || typeof raw.name !== 'string') continue
    const provider = normalizeProvider(raw.provider || raw.id)
    const used = clampPercent(raw.usedPercent)
    const remaining = raw.remainingPercent !== undefined && raw.remainingPercent !== null ? clampPercent(raw.remainingPercent) : remainingOf(used)
    const codexName = provider === 'codex' ? formatCodexLabel(raw.plan, raw.shortLabel) : null
    const item: QuotaAccount = {
      ...raw, provider, name: codexName ?? raw.name, shortLabel: codexName ?? raw.shortLabel,
      usedPercent: used, remainingPercent: remaining, windows: Array.isArray(raw.windows) ? raw.windows : [],
    }
    combined.push(item)
    if (item.source === 'hermes' || item.source === 'apikey') existingByProvider.set(provider, item)
  }

  const activeSlug = modelOptions?.provider ? normalizeProvider(modelOptions.provider) : null
  for (const p of modelOptions?.providers ?? []) {
    if (!p?.authenticated || !p.slug) continue
    const slug = normalizeProvider(p.slug)
    const isCurrent = Boolean(p.is_current || (activeSlug && slug === activeSlug))
    const existing = existingByProvider.get(slug)
    if (existing) { if (isCurrent) existing.active = true; continue }
    const entry = slug === 'nous'
      ? buildNousAccount(p, billingState, subscriptionState, isCurrent)
      : (() => {
          const cleanName = (p.name || slug).replace(/\s*\([^)]*\)\s*$/, '').trim() || slug
          const isOAuth = p.source === 'hermes' || slug.endsWith('-oauth') || slug === 'openai-codex'
          return {
            id: `hermes:${slug}`, provider: slug, name: cleanName, shortLabel: shortProviderLabel(slug, cleanName),
            source: isOAuth ? 'hermes' : 'apikey', active: isCurrent, plan: p.plan || (isOAuth ? 'OAuth' : 'API Key'),
            usedPercent: null, remainingPercent: null, windows: [], resetsAt: null, balance: null,
            status: 'configured', detail: isOAuth ? '已登录' : '已配置密钥 · 按量计费',
          } satisfies QuotaAccount
        })()
    combined.push(entry)
    existingByProvider.set(slug, entry)
  }

  if (activeSlug && combined.some(a => a.provider === activeSlug && (a.source === 'hermes' || a.source === 'apikey'))) {
    for (const a of combined) a.active = a.provider === activeSlug && (a.source === 'hermes' || a.source === 'apikey')
  }

  const liveProviders = new Set(combined.filter(a => a.status === 'ok' || a.status === 'limited' || a.status === 'balance').map(a => a.provider))
  const hasLiveMagpieGrok = combined.some(a => a.source === 'magpie' && a.provider === 'grok' && (a.status === 'ok' || a.status === 'limited'))
  const seenIds = new Set<string>()
  const deduped = combined.filter(acc => {
    if (seenIds.has(acc.id)) return false
    if (acc.source === 'apikey' && acc.status === 'configured' && liveProviders.has(acc.provider)) return false
    if (acc.source === 'hermes' && acc.provider === 'xai-oauth' && acc.status === 'configured' && hasLiveMagpieGrok) return false
    seenIds.add(acc.id)
    return true
  })

  if (activeSlug === 'xai-oauth' && hasLiveMagpieGrok && !deduped.some(a => a.provider === 'xai-oauth' && a.active)) {
    let activated = false
    for (const acc of deduped) {
      acc.active = !activated && acc.source === 'magpie' && acc.provider === 'grok'
      if (acc.active) activated = true
    }
  }

  deduped.sort((a, b) => (a.active ? 0 : 1) - (b.active ? 0 : 1) || (STATUS_RANK[a.status] ?? 5) - (STATUS_RANK[b.status] ?? 5) || a.name.localeCompare(b.name))
  return {
    fetchedAt: typeof pluginSnap?.fetchedAt === 'number' && pluginSnap.fetchedAt > 0 ? pluginSnap.fetchedAt : nowMs,
    activeId: deduped.find(a => a.active)?.id ?? pluginSnap?.activeId ?? deduped[0]?.id ?? null,
    accounts: deduped,
  }
}
