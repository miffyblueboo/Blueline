interface EventContext<Event> {
  onEvent(type: string, listener: (event: Event) => void): () => void
  onDispose(dispose: () => void): void
  setTimeout(callback: () => void, delayMs: number): () => void
}

/** Forward the first event immediately, then the latest per interval. Pass 0 for lossless delivery. */
export function subscribeGatewayEvent<Event>(
  ctx: EventContext<Event>,
  type: string,
  listener: (event: Event) => void,
  intervalMs = 100,
): () => void {
  if (!Number.isFinite(intervalMs) || intervalMs < 0) {
    throw new RangeError('intervalMs must be finite and nonnegative')
  }

  if (intervalMs === 0) return ctx.onEvent(type, listener)

  let cancelTimer: (() => void) | undefined
  let pending: { event: Event } | undefined
  let disposed = false

  function deliver(event: Event) {
    cancelTimer = ctx.setTimeout(() => {
      cancelTimer = undefined
      const next = pending
      pending = undefined
      if (!disposed && next) deliver(next.event)
    }, intervalMs)
    try {
      listener(event)
    } catch (error) {
      console.error('[Blueline] Gateway event listener failed', error)
    }
  }

  const unsubscribe = ctx.onEvent(type, event => {
    if (disposed) return
    if (cancelTimer) pending = { event }
    else deliver(event)
  })

  function dispose() {
    if (disposed) return
    disposed = true
    unsubscribe()
    cancelTimer?.()
    cancelTimer = undefined
    pending = undefined
  }

  ctx.onDispose(dispose)
  return dispose
}
