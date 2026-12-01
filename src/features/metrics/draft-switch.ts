import { atom, host, type PluginContext, type RpcEvent } from '@hermes/plugin-sdk'
import { applyPick, modelArgs, sameModel, type Pick, type SwitchResult } from './switch'

type State = { connectionId: string; profile: string; sessionId: string | null; status: string }

export function createDraftSwitch(ctx: PluginContext) {
  const state = atom<State | null>(null)
  let cancel: (() => void) | undefined
  ctx.onDispose(() => cancel?.())

  function submit(connectionId: string, profile: string, pick: Pick) {
    if (cancel) throw new Error(ctx.i18n.t('metrics.switching'))
    const canonical = host.getGateway?.()?.sessionWire === 'canonical'
    // Legacy /model accepts --reasoning inline. The canonical desktop slash
    // parser accepts only model/provider/session, so finish on its committed session.
    const args = modelArgs(pick, !canonical)
    const command = '/model ' + (canonical && !pick.provider ? pick.model : args)
    const pending: State = { connectionId, profile, sessionId: null, status: 'switching' }
    let active = true
    let finishing = false
    let claimed: string | null = null
    let committed: string | null = null
    const stops: (() => void)[] = []
    const ownerMatches = () => host.state.connectionId.get() === connectionId &&
      (host.state.profile.get() || 'default') === profile
    function finish(status: string) {
      if (!active) return
      active = false
      stops.forEach(stop => stop())
      cancel = undefined
      state.set({ ...pending, status })
    }
    function sync() {
      if (!active) return
      const id = host.state.activeSessionId.get()
      if (!ownerMatches() || (claimed && id !== claimed)) { finish('unconfirmed'); return }
      if (!id) return
      claimed = id
      if (pending.sessionId !== id) { pending.sessionId = id; state.set({ ...pending }) }
      if (finishing || committed !== id || host.state.focusedSessionId.get() !== id) return
      finishing = true
      const current = () => active && ownerMatches() && host.state.activeSessionId.get() === id &&
        host.state.focusedSessionId.get() === id
      if (!canonical || !pick.effort) { finish('switched'); return }
      // Let Hermes finish processing the /model receipt before writing the level.
      void Promise.resolve().then(() => applyPick(host.request, { session_id: id, profile }, pick, true, current,
        undefined, true)).then((result: SwitchResult) => finish(result.status), () => finish('effortPending'))
    }
    function onCommit(event: RpcEvent) {
      const id = event.session_id
      const info = event.payload as { operation?: string; status?: string; model?: string; provider?: string; reasoning_effort?: string }
      if (!id || !info || event.replayed || (claimed && claimed !== id) ||
        (event.connectionId && event.connectionId !== connectionId) || (event.profile && event.profile !== profile)) return
      if (canonical && (info.operation !== 'model' || (info.status && !['committed', 'applied'].includes(info.status)))) return
      if (!sameModel(pick, info) || (!canonical && pick.effort && info.reasoning_effort !== pick.effort)) return
      committed = id
      sync()
    }
    cancel = () => finish('unconfirmed')
    stops.push(ctx.onEvent(canonical ? 'session.updated' : 'session.info', onCommit),
      host.state.activeSessionId.listen(sync), host.state.focusedSessionId.listen(sync),
      host.state.connectionId.listen(sync), host.state.profile.listen(sync),
      ctx.setTimeout(() => finish('unconfirmed'), 60_000))
    state.set({ ...pending })
    try {
      if (!host.composer.submit('new', command)) throw new Error(ctx.i18n.t('metrics.switchError'))
    } catch (error) { finish('switchError'); throw error }
    sync()
  }

  return { state, submit, clear() { if (!cancel) state.set(null) } }
}

export type DraftSwitch = ReturnType<typeof createDraftSwitch>
