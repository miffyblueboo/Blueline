import type { Level, Request } from '../effort/model'

export type Pick = { model: string; provider: string; effort?: Level }
type Scope = { session_id: string; profile: string }
type SessionInfo = { model?: string; provider?: string; reasoning_effort?: string }
type Receipt = {
  ok?: boolean; status?: string; model?: string; provider?: string; effort?: string
  deferred?: boolean; confirm_required?: boolean; confirm?: string; confirm_message?: string
}
export type SwitchResult =
  | { status: 'switched' | 'deferred' | 'unconfirmed' | 'effortPending' }
  | { status: 'confirm'; token?: string; message?: string }

export function modelArgs(pick: Pick) {
  if (!pick.model || [pick.model, pick.provider].some(v => /\s/.test(v) || v.startsWith('-'))) throw new Error('Invalid model or provider')
  return pick.provider ? `${pick.model} --provider ${pick.provider} --session` : pick.model
}

export const sameModel = (pick: Pick, info: SessionInfo) => pick.model === info.model && (!pick.provider || pick.provider === info.provider)
const isConflict = (error: unknown) => {
  const e = error as { data?: { reason?: string }; message?: string } | null
  return ['revision_conflict', 'stale_generation'].includes(e?.data?.reason ?? e?.message ?? '')
}

export async function applyPick(
  request: Request, scope: Scope, pick: Pick, _canonical = true,
  current: () => boolean = () => true, confirmation?: { token?: string }, effortOnly = false,
): Promise<SwitchResult> {
  const read = () => request<SessionInfo>('session.info', scope).catch(() => undefined)
  for (let attempt = 0; ; attempt++) {
    if (!current()) return { status: 'unconfirmed' }
    if (effortOnly) {
      const before = await read()
      if (!before || !sameModel(pick, before) || !current()) return { status: 'unconfirmed' }
      if (before.reasoning_effort === pick.effort) return { status: 'switched' }
    }
    let failure: unknown
    try {
      const res = effortOnly
        ? await request<Receipt>('config.set', { ...scope, key: 'reasoning', scope: 'session', value: pick.effort })
        : await request<Receipt>('session.model', {
            ...scope,
            payload: { model: pick.model, ...(pick.provider && { provider: pick.provider }), ...(pick.effort && { reasoning: pick.effort }) },
            ...(confirmation?.token && { confirm: confirmation.token }),
          })
      if (res?.confirm_required) return { status: 'confirm', token: res.confirm, message: res.confirm_message }
      if (res?.ok === false || res?.status === 'refused') throw new Error(res.status ?? 'refused')
      if (res?.deferred || res?.status === 'deferred') return { status: 'deferred' }
      if (!effortOnly && res && sameModel(pick, res) && (!pick.effort || pick.effort === res.effort)) return { status: 'switched' }
    } catch (error) { failure = error }

    const actual = await read()
    const modelMatches = actual && sameModel(pick, actual)
    if (modelMatches && (!pick.effort || actual.reasoning_effort === pick.effort)) return { status: 'switched' }
    if (!attempt && actual && isConflict(failure) && current() && !confirmation && (!effortOnly || modelMatches)) continue
    if (modelMatches && pick.effort && actual.reasoning_effort) return { status: 'effortPending' }
    if (failure && actual && current()) throw failure
    return { status: 'unconfirmed' }
  }
}
