const COMPRESS_TIMEOUT_MS = 180_000

export type CompressResponse = {
  status?: string
  compressed?: boolean
  message?: string
  before_messages?: number
  after_messages?: number
  summary?: {
    headline?: string
    token_line?: string
    note?: string
    noop?: boolean
    aborted?: boolean
  }
}

export type CompressOutcome =
  | { kind: 'done'; detail?: string }
  | { kind: 'noop'; detail?: string }
  | { kind: 'pending'; detail?: string }
  | { kind: 'error'; detail?: string }

export type CompressHost = {
  profileRoutes?: () => Promise<Array<{ connectionId: string; profile: string }>>
  requestProfile?: <T>(route: { connectionId: string; profile: string }, method: string, params: Record<string, unknown>, timeoutMs?: number) => Promise<T>
}

export function interpretCompressResult(result: CompressResponse | null | undefined): CompressOutcome {
  if (!result) return { kind: 'error' }
  if (result.status === 'pending') return { kind: 'pending', detail: result.message }
  if (result.summary?.noop || result.status === 'aborted' || result.summary?.aborted || result.compressed === false) {
    return { kind: 'noop', detail: result.summary?.note || result.summary?.headline || result.message }
  }
  const detail = result.summary?.token_line
    || result.summary?.headline
    || (typeof result.before_messages === 'number' && typeof result.after_messages === 'number'
      ? `${result.before_messages} → ${result.after_messages}` : undefined)
  return { kind: 'done', detail }
}

export function compressOutcomeKey(outcome: CompressOutcome | null): string | null {
  if (!outcome) return null
  return outcome.kind === 'done' ? 'metrics.compressed'
    : outcome.kind === 'noop' ? 'metrics.compressNoop'
    : outcome.kind === 'pending' ? 'metrics.compressPending'
    : 'metrics.compressFailed'
}

export async function runNativeCompress(hostApi: CompressHost, options: {
  runtimeId: string | null
  storedId: string | null
  connectionId?: string | null
  profile?: string | null
}): Promise<CompressOutcome> {
  const { runtimeId, storedId, connectionId, profile } = options
  if ((!runtimeId && !storedId) || typeof hostApi.profileRoutes !== 'function' || typeof hostApi.requestProfile !== 'function') {
    return { kind: 'error' }
  }
  const routes = await hostApi.profileRoutes().catch(() => [])
  const route = (connectionId && profile
    ? routes.find(r => r.connectionId === connectionId && r.profile === profile)
    : undefined) ?? routes[0]
  if (!route) return { kind: 'error' }

  let targetId = runtimeId
  if (!targetId && storedId) {
    try {
      const resumed = await hostApi.requestProfile<{ session_id?: string }>(route, 'session.resume', {
        session_id: storedId, omit_messages: true,
      }, 15_000)
      targetId = resumed?.session_id || storedId
    } catch {
      targetId = storedId
    }
  }
  if (!targetId) return { kind: 'error' }

  try {
    const res = await hostApi.requestProfile<CompressResponse>(route, 'session.compress', { session_id: targetId }, COMPRESS_TIMEOUT_MS)
    return interpretCompressResult(res)
  } catch (err) {
    return { kind: 'error', detail: err instanceof Error ? err.message : undefined }
  }
}
