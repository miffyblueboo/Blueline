export type QuotaSource = 'hermes' | 'magpie' | 'apikey'
export type QuotaStatus = 'ok' | 'balance' | 'configured' | 'limited' | 'error'
export type RingTone = 'normal' | 'warn' | 'danger'

export type QuotaWindow = {
  label: string
  usedPercent: number
  resetsAt?: string | null
}

export type QuotaSegment = {
  label: string
  percent: number
}

export type QuotaAccount = {
  id: string
  provider: string
  name: string
  shortLabel: string
  source: QuotaSource
  active: boolean
  plan?: string | null
  accountLabel?: string | null
  usedPercent?: number | null
  remainingPercent?: number | null
  windows?: QuotaWindow[]
  segments?: QuotaSegment[]
  resetsAt?: string | null
  balance?: string | null
  status: QuotaStatus
  detail?: string | null
}

export type QuotaSnapshot = {
  fetchedAt: number
  activeId: string | null
  accounts: QuotaAccount[]
}

export type PluginQuotaResponse = {
  ok?: boolean
  fetchedAt?: number
  activeId?: string | null
  accounts?: QuotaAccount[]
}

export type ModelOptionProvider = {
  slug?: string
  name?: string
  is_current?: boolean
  is_user_defined?: boolean
  source?: string
  authenticated?: boolean
  free_tier?: boolean
  plan?: string | null
  plan_usage?: Record<string, unknown> | null
  usage?: Record<string, unknown> | null
}

export type ModelOptionsResponse = {
  provider?: string | null
  model?: string | null
  providers?: ModelOptionProvider[]
}

export type BillingStateResponse = {
  ok?: boolean
  logged_in?: boolean
  balance_display?: string | null
  balance_usd?: number | string | null
  credit_balance_usd?: number | string | null
  balance_cents?: number | null
  credits_cents?: number | null
  credits?: number | string | null
  free_tier?: boolean
  plan?: string | null
  plan_usage?: {
    plan_name?: string | null
    windows?: Array<{ label?: string; used_percent?: number; resets_at?: string | null; reset_at?: string | null }>
  } | null
}

export type SubscriptionStateResponse = {
  ok?: boolean
  logged_in?: boolean
  org_name?: string | null
  current?: {
    tier_id?: string | null
    tier_name?: string | null
    plan_name?: string | null
    plan?: string | null
    status?: string | null
    monthly_credits?: number | string | null
    credits_remaining?: number | string | null
    cycle_ends_at?: string | null
    used_percent?: number | null
    resets_at?: string | null
    windows?: Array<{ label?: string; used_percent?: number; reset_at?: string | null; resets_at?: string | null }>
  } | null
}

export function clampPercent(value: unknown): number | null {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  const num = Number(value)
  if (!Number.isFinite(num)) return null
  return Math.round(Math.max(0, Math.min(100, num)) * 10) / 10
}

export function ringTone(usedPercent: number | null | undefined, status?: QuotaStatus): RingTone {
  if (status === 'limited') return 'danger'
  if (typeof usedPercent !== 'number' || !Number.isFinite(usedPercent)) return 'normal'
  if (usedPercent >= 88) return 'danger'
  if (usedPercent >= 70) return 'warn'
  return 'normal'
}

export function parseResetTime(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value > 1e12 ? value : value * 1000
  }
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
    const totalMinutes = Math.floor(diff / 60_000)
    const days = Math.floor(totalMinutes / 1440)
    const hours = Math.floor((totalMinutes % 1440) / 60)
    const minutes = totalMinutes % 60
    const span = days > 0
      ? (hours > 0 ? `${days}${t('quota.dayUnit')}${hours}${t('quota.hourUnit')}` : `${days}${t('quota.dayUnit')}`)
      : hours > 0
        ? (minutes > 0 ? `${hours}${t('quota.hourUnit')}${minutes}${t('quota.minUnit')}` : `${hours}${t('quota.hourUnit')}`)
        : `${Math.max(1, minutes)}${t('quota.minUnit')}`
    return t('quota.resetIn', span)
  }
  const date = new Date(target)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return t('quota.reset', `${month}/${day}`)
}

function normalizeProvider(slug: string): string {
  const clean = slug.trim().toLowerCase()
  if (clean === 'openai') return 'openai-api'
  return clean
}

function shortProviderLabel(slug: string, name: string): string {
  const lower = slug.toLowerCase()
  if (lower === 'xai-oauth' || lower === 'xai' || lower === 'grok') return 'Grok'
  if (lower === 'nous') return 'Nous'
  if (lower === 'openai-api' || lower === 'openai') return 'OpenAI'
  if (lower === 'openai-codex' || lower === 'codex') return 'Codex'
  if (lower === 'anthropic' || lower === 'claude') return 'Claude'
  if (lower === 'openrouter') return 'Router'
  if (lower === 'deepseek') return 'DeepSeek'
  if (lower === 'moonshot') return 'Kimi'
  if (lower === 'gemini' || lower === 'google') return 'Gemini'
  const first = name.trim().split(/[\s(·]/)[0]
  return (first || slug).slice(0, 10)
}

function extractBillingUsd(billing: BillingStateResponse | null | undefined): string | null {
  if (!billing || billing.ok === false || billing.logged_in === false) return null
  if (typeof billing.balance_display === 'string' && billing.balance_display.trim()) {
    return billing.balance_display.trim()
  }
  const direct = billing.balance_usd ?? billing.credit_balance_usd ?? billing.credits
  if (direct !== null && direct !== undefined && direct !== '') {
    const num = Number(direct)
    if (Number.isFinite(num)) return `$${num.toFixed(2)}`
  }
  const cents = billing.balance_cents ?? billing.credits_cents
  if (typeof cents === 'number' && Number.isFinite(cents)) {
    return `$${(cents / 100).toFixed(2)}`
  }
  return null
}

function buildNousAccount(
  provider: ModelOptionProvider,
  billing: BillingStateResponse | null | undefined,
  subscription: SubscriptionStateResponse | null | undefined,
  active: boolean,
): QuotaAccount {
  const rawBalance = extractBillingUsd(billing)
  const isFree = Boolean(provider.free_tier || billing?.free_tier)
  const isZeroUsd = rawBalance !== null && /^\$0(?:\.00?)?$/.test(rawBalance)
  const balance = isFree && isZeroUsd ? null : rawBalance
  const current = subscription && subscription.ok !== false && subscription.logged_in !== false
    ? subscription.current : null
  const windows: QuotaWindow[] = []
  const rawWindows = [
    ...(Array.isArray(billing?.plan_usage?.windows) ? billing.plan_usage.windows : []),
    ...(Array.isArray(current?.windows) ? current.windows : []),
  ]
  for (const w of rawWindows) {
    const pct = clampPercent(w?.used_percent)
    if (pct !== null) {
      windows.push({ label: String(w.label || ''), usedPercent: pct, resetsAt: w.resets_at ?? w.reset_at ?? null })
    }
  }
  let used: number | null = windows[0]?.usedPercent ?? clampPercent(current?.used_percent)
  if (used === null && current?.monthly_credits && current?.credits_remaining !== undefined && current?.credits_remaining !== null) {
    const total = Number(current.monthly_credits)
    const rem = Number(current.credits_remaining)
    if (Number.isFinite(total) && total > 0 && Number.isFinite(rem)) {
      used = clampPercent(((total - rem) / total) * 100)
    }
  }
  const remaining = used !== null ? Math.round(Math.max(0, 100 - used) * 10) / 10 : null
  const plan = current?.tier_name || current?.plan_name || current?.plan || billing?.plan_usage?.plan_name || billing?.plan || (provider.free_tier || billing?.free_tier ? 'Free' : 'Portal')
  const resetsAt = windows[0]?.resetsAt ?? current?.cycle_ends_at ?? current?.resets_at ?? null
  const status: QuotaStatus = used !== null
    ? (used >= 100 ? 'limited' : 'ok')
    : balance ? 'balance' : 'configured'
  const detail = windows.length > 1
    ? windows.slice(0, 2).map(w => `${w.label} ${Math.round(w.usedPercent)}%`).join(' · ')
    : (current?.monthly_credits && current?.credits_remaining !== undefined && current?.credits_remaining !== null)
      ? `${current.credits_remaining} / ${current.monthly_credits} credits`
      : (provider.free_tier || billing?.free_tier)
        ? (balance ? `Nous Portal · ${balance}` : 'Nous Portal · Free')
        : (balance ? 'Nous Portal 余额' : 'Nous Portal')
  return {
    id: 'hermes:nous',
    provider: 'nous',
    name: provider.name || 'Nous Portal',
    shortLabel: 'Nous',
    source: 'hermes',
    active,
    plan,
    usedPercent: used,
    remainingPercent: remaining,
    windows,
    resetsAt,
    balance,
    status,
    detail,
  }
}

function formatCodexLabel(plan: string | null | undefined, existingShort?: string | null): string {
  const key = String(plan || '').trim().toLowerCase()
  const base = key === 'pro' || key === 'prolite'
    ? 'Codex Pro'
    : key === 'plus'
      ? 'Codex Plus'
      : key
        ? `Codex ${key[0].toUpperCase()}${key.slice(1)}`
        : 'Codex'
  const suffix = existingShort?.match(/\s*#\d+$/)?.[0] ?? ''
  return suffix ? `${base}${suffix}` : base
}

export function mergeQuotaSources(
  pluginSnap: PluginQuotaResponse | null | undefined,
  modelOptions: ModelOptionsResponse | null | undefined,
  billingState: BillingStateResponse | null | undefined,
  subscriptionState: SubscriptionStateResponse | null | undefined,
  nowMs = Date.now(),
): QuotaSnapshot {
  const combined: QuotaAccount[] = []
  const rawAccounts = Array.isArray(pluginSnap?.accounts) ? pluginSnap.accounts : []
  for (const raw of rawAccounts) {
    if (!raw || typeof raw.id !== 'string' || typeof raw.name !== 'string') continue
    const provider = normalizeProvider(raw.provider || raw.id)
    const used = clampPercent(raw.usedPercent)
    const remaining = raw.remainingPercent !== undefined && raw.remainingPercent !== null
      ? clampPercent(raw.remainingPercent)
      : (used !== null ? Math.round(Math.max(0, 100 - used) * 10) / 10 : null)
    const codexName = provider === 'codex' ? formatCodexLabel(raw.plan, raw.shortLabel) : null
    combined.push({
      ...raw,
      provider,
      name: codexName ?? raw.name,
      shortLabel: codexName ?? raw.shortLabel,
      usedPercent: used,
      remainingPercent: remaining,
      windows: Array.isArray(raw.windows) ? raw.windows : [],
      segments: Array.isArray(raw.segments) ? raw.segments : [],
    })
  }

  const activeSlug = modelOptions?.provider ? normalizeProvider(modelOptions.provider) : null
  const optionProviders = Array.isArray(modelOptions?.providers) ? modelOptions.providers : []
  const existingByProvider = new Map<string, QuotaAccount>()
  for (const item of combined) {
    if (item.source === 'hermes' || item.source === 'apikey') {
      existingByProvider.set(item.provider, item)
    }
  }

  for (const p of optionProviders) {
    if (!p || !p.authenticated || !p.slug) continue
    const slug = normalizeProvider(p.slug)
    const isCurrent = Boolean(p.is_current || (activeSlug && slug === activeSlug))
    const existing = existingByProvider.get(slug)
    if (existing) {
      if (isCurrent) existing.active = true
      continue
    }
    if (slug === 'nous') {
      const nous = buildNousAccount(p, billingState, subscriptionState, isCurrent)
      combined.push(nous)
      existingByProvider.set(slug, nous)
      continue
    }
    const cleanName = (p.name || slug).replace(/\s*\([^)]*\)\s*$/, '').trim() || slug
    const isHermesOAuth = p.source === 'hermes' || slug.endsWith('-oauth') || slug === 'openai-codex'
    const entry: QuotaAccount = {
      id: `hermes:${slug}`,
      provider: slug,
      name: cleanName,
      shortLabel: shortProviderLabel(slug, cleanName),
      source: isHermesOAuth ? 'hermes' : 'apikey',
      active: isCurrent,
      plan: p.plan || (isHermesOAuth ? 'OAuth' : 'API Key'),
      usedPercent: null,
      remainingPercent: null,
      windows: [],
      segments: [],
      resetsAt: null,
      balance: null,
      status: 'configured',
      detail: isHermesOAuth ? '已登录' : '已配置密钥 · 按量计费',
    }
    combined.push(entry)
    existingByProvider.set(slug, entry)
  }

  // If Hermes model.options tells us the active provider, ensure active flag matches it.
  if (activeSlug && combined.some(item => item.provider === activeSlug && (item.source === 'hermes' || item.source === 'apikey'))) {
    for (const item of combined) {
      item.active = item.provider === activeSlug && (item.source === 'hermes' || item.source === 'apikey')
    }
  }

  // Deduplicate by id and avoid redundant unmeasured stubs when live quota exists for the same provider.
  const liveProviders = new Set(
    combined.filter(a => a.status === 'ok' || a.status === 'limited' || a.status === 'balance').map(a => a.provider),
  )
  const hasLiveMagpieGrok = combined.some(
    a => a.source === 'magpie' && a.provider === 'grok' && (a.status === 'ok' || a.status === 'limited'),
  )
  const seenIds = new Set<string>()
  const deduped: QuotaAccount[] = []
  for (const acc of combined) {
    if (seenIds.has(acc.id)) continue
    if (acc.source === 'apikey' && acc.status === 'configured' && liveProviders.has(acc.provider)) continue
    if (acc.source === 'hermes' && acc.provider === 'xai-oauth' && acc.status === 'configured' && hasLiveMagpieGrok) {
      continue
    }
    seenIds.add(acc.id)
    deduped.push(acc)
  }

  // If Hermes's active provider is xai-oauth and live Grok quota comes from local Magpie, highlight it as active.
  if (activeSlug === 'xai-oauth' && hasLiveMagpieGrok && !deduped.some(a => a.provider === 'xai-oauth' && a.active)) {
    let activated = false
    for (const acc of deduped) {
      if (!activated && acc.source === 'magpie' && acc.provider === 'grok') {
        acc.active = true
        activated = true
      } else {
        acc.active = false
      }
    }
  }

  const rank: Record<QuotaStatus, number> = { ok: 1, limited: 1, balance: 2, configured: 3, error: 4 }
  deduped.sort((a, b) => {
    const activeDiff = (a.active ? 0 : 1) - (b.active ? 0 : 1)
    if (activeDiff !== 0) return activeDiff
    const rankDiff = (rank[a.status] ?? 5) - (rank[b.status] ?? 5)
    if (rankDiff !== 0) return rankDiff
    return a.name.localeCompare(b.name)
  })

  const activeId = deduped.find(a => a.active)?.id ?? pluginSnap?.activeId ?? deduped[0]?.id ?? null
  return {
    fetchedAt: typeof pluginSnap?.fetchedAt === 'number' && pluginSnap.fetchedAt > 0 ? pluginSnap.fetchedAt : nowMs,
    activeId,
    accounts: deduped,
  }
}
