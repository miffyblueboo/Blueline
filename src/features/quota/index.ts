import { atom, host, type WritableAtom } from '@hermes/plugin-sdk'
import { mergeQuotaSources, type BillingStateResponse, type ModelOptionsResponse, type PluginQuotaResponse, type QuotaSnapshot, type SubscriptionStateResponse } from './types'

export { QuotaCard, registerQuotaStatusbar } from './card'
export { quotaMessages } from './messages'

export type QuotaStoreState = { snapshot: QuotaSnapshot | null; loading: boolean; selectedId: string | null }
export type QuotaEnsureOptions = { force?: boolean; connectionId?: string | null; profile?: string | null }
export type QuotaStore = { state: WritableAtom<QuotaStoreState>; select: (id: string) => void; ensure: (options?: QuotaEnsureOptions) => Promise<void> }

const REFRESH_TTL_MS = 20_000

export function createQuotaStore(): QuotaStore {
  const state = atom<QuotaStoreState>({ snapshot: null, loading: false, selectedId: null })
  let inflight: Promise<void> | null = null, lastFetchMs = 0, generation = 0, ownerKey = ''

  async function resolveRoute(connectionId?: string | null, profile?: string | null) {
    if (typeof host.profileRoutes !== 'function' || typeof host.requestProfile !== 'function') return null
    const routes = await host.profileRoutes().catch(() => [])
    return Array.isArray(routes) ? routes.find(r => r.connectionId === connectionId && r.profile === profile) ?? null : null
  }

  const req = <T,>(route: Parameters<typeof host.requestProfile>[0], method: string, params: Record<string, unknown>, ms: number): Promise<T | null> =>
    (host.requestProfile as (r: typeof route, m: string, p: Record<string, unknown>, t?: number) => Promise<T>)(route, method, params, ms).catch(() => null)

  function applySnapshot(snapshot: QuotaSnapshot) {
    const { selectedId } = state.get()
    state.set({ snapshot, loading: false, selectedId: selectedId && snapshot.accounts.some(a => a.id === selectedId) ? selectedId : snapshot.activeId })
  }

  function select(id: string) {
    const cur = state.get()
    if (cur.selectedId !== id) state.set({ ...cur, selectedId: id })
  }

  async function ensure(options: QuotaEnsureOptions = {}) {
    const force = Boolean(options.force)
    const connectionId = options.connectionId ?? host.state.connectionId?.get?.()
    const profile = options.profile ?? host.state.profile?.get?.()
    const key = JSON.stringify([connectionId, profile])
    if (key !== ownerKey) {
      ownerKey = key; generation++; inflight = null; lastFetchMs = 0
      state.set({ snapshot: null, loading: false, selectedId: null })
    }
    if (!force && lastFetchMs > 0 && Date.now() - lastFetchMs < REFRESH_TTL_MS && state.get().snapshot) return
    if (inflight) return inflight

    const gen = ++generation
    const run = (async () => {
      state.set({ ...state.get(), loading: true })
      try {
        const route = await resolveRoute(connectionId, profile)
        if (gen !== generation) return
        if (!route) { state.set({ ...state.get(), loading: false }); return }
        const [pluginSnap, modelOptions] = await Promise.all([
          req<PluginQuotaResponse>(route, 'plugin.blueline.quota', { refresh: force }, 3_500),
          req<ModelOptionsResponse>(route, 'model.options', { include_unconfigured: false }, 3_000),
        ])
        if (gen !== generation) return
        lastFetchMs = Date.now()
        applySnapshot(mergeQuotaSources(pluginSnap, modelOptions, null, null, lastFetchMs))

        const nous = modelOptions?.providers?.find(p => p?.authenticated && p.slug?.toLowerCase() === 'nous')
        if (nous && !nous.free_tier) {
          void Promise.all([
            req<BillingStateResponse>(route, 'billing.state', {}, 3_000),
            req<SubscriptionStateResponse>(route, 'subscription.state', {}, 3_000),
          ]).then(([billing, sub]) => {
            if (gen === generation && (billing || sub)) applySnapshot(mergeQuotaSources(pluginSnap, modelOptions, billing, sub, Date.now()))
          })
        }
      } catch {
        if (gen === generation) state.set({ ...state.get(), loading: false })
      }
    })().finally(() => { if (inflight === run) inflight = null })

    inflight = run
    return run
  }

  return { state, select, ensure }
}
