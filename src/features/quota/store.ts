import { atom, host, type WritableAtom } from '@hermes/plugin-sdk'
import {
  mergeQuotaSources,
  type BillingStateResponse,
  type ModelOptionsResponse,
  type PluginQuotaResponse,
  type QuotaSnapshot,
  type SubscriptionStateResponse,
} from './types'

export type QuotaStoreState = {
  snapshot: QuotaSnapshot | null
  loading: boolean
  selectedId: string | null
}

export type QuotaEnsureOptions = {
  force?: boolean
  connectionId?: string | null
  profile?: string | null
}

export type QuotaStore = {
  state: WritableAtom<QuotaStoreState>
  select: (id: string) => void
  ensure: (options?: QuotaEnsureOptions) => Promise<void>
}

const REFRESH_TTL_MS = 20_000
const PLUGIN_RPC_TIMEOUT_MS = 3_500
const MODEL_OPTIONS_TIMEOUT_MS = 3_000
const BILLING_TIMEOUT_MS = 3_000

export function createQuotaStore(): QuotaStore {
  const state = atom<QuotaStoreState>({ snapshot: null, loading: false, selectedId: null })
  let inflight: Promise<void> | null = null
  let lastFetchMs = 0
  let generation = 0
  let ownerKey = ''

  async function resolveRoute(connectionId?: string | null, profile?: string | null) {
    if (typeof host.profileRoutes !== 'function' || typeof host.requestProfile !== 'function') return null
    const routes = await host.profileRoutes().catch(() => [])
    if (!Array.isArray(routes) || routes.length === 0) return null
    return routes.find(r => r.connectionId === connectionId && r.profile === profile) ?? null
  }

  function requestWithTimeout<T>(route: Parameters<typeof host.requestProfile>[0], method: string, params: Record<string, unknown>, timeoutMs: number): Promise<T | null> {
    const req = host.requestProfile as (r: typeof route, m: string, p: Record<string, unknown>, t?: number) => Promise<T>
    return req(route, method, params, timeoutMs).catch(() => null)
  }

  function applySnapshot(snapshot: QuotaSnapshot) {
    const latest = state.get()
    const keepSelected = latest.selectedId && snapshot.accounts.some(a => a.id === latest.selectedId)
      ? latest.selectedId : snapshot.activeId
    state.set({ snapshot, loading: false, selectedId: keepSelected })
  }

  function select(id: string) {
    const current = state.get()
    if (current.selectedId === id) return
    state.set({ ...current, selectedId: id })
  }

  async function ensure(options: QuotaEnsureOptions = {}) {
    const force = Boolean(options.force)
    const connectionId = options.connectionId ?? host.state.connectionId?.get?.()
    const profile = options.profile ?? host.state.profile?.get?.()
    const key = JSON.stringify([connectionId, profile])
    if (key !== ownerKey) {
      ownerKey = key
      generation++
      inflight = null
      lastFetchMs = 0
      state.set({ snapshot: null, loading: false, selectedId: null })
    }
    const now = Date.now()
    if (!force && lastFetchMs > 0 && now - lastFetchMs < REFRESH_TTL_MS && state.get().snapshot) return
    if (inflight) return inflight

    const gen = ++generation
    const run = (async () => {
      const prev = state.get()
      state.set({ ...prev, loading: true })
      try {
        const route = await resolveRoute(connectionId, profile)
        if (gen !== generation) return
        if (!route) {
          state.set({ ...state.get(), loading: false })
          return
        }
        const [pluginSnap, modelOptions] = await Promise.all([
          requestWithTimeout<PluginQuotaResponse>(route, 'plugin.blueline.quota', { refresh: force }, PLUGIN_RPC_TIMEOUT_MS),
          requestWithTimeout<ModelOptionsResponse>(route, 'model.options', { include_unconfigured: false }, MODEL_OPTIONS_TIMEOUT_MS),
        ])
        if (gen !== generation) return
        const snapshot = mergeQuotaSources(pluginSnap, modelOptions, null, null, Date.now())
        lastFetchMs = Date.now()
        applySnapshot(snapshot)

        // Enrich paid Nous Portal accounts asynchronously without blocking the main refresh.
        const nous = modelOptions?.providers?.find(p => p?.authenticated && p.slug?.toLowerCase() === 'nous')
        if (nous && !nous.free_tier) {
          void Promise.all([
            requestWithTimeout<BillingStateResponse>(route, 'billing.state', {}, BILLING_TIMEOUT_MS),
            requestWithTimeout<SubscriptionStateResponse>(route, 'subscription.state', {}, BILLING_TIMEOUT_MS),
          ]).then(([billingState, subscriptionState]) => {
            if (gen !== generation || (!billingState && !subscriptionState)) return
            applySnapshot(mergeQuotaSources(pluginSnap, modelOptions, billingState, subscriptionState, Date.now()))
          })
        }
      } catch {
        if (gen !== generation) return
        state.set({ ...state.get(), loading: false })
      }
    })().finally(() => {
      if (inflight === run) inflight = null
    })

    inflight = run
    return run
  }

  return { state, select, ensure }
}
