// The SDK exposes the current draft, including unsaved edits, but no change
// event. Read one visible composer at a time. Keep the comparison local.
export function watchDraft(
  read: () => Promise<string | null>,
  timeout: (fn: () => void, ms: number) => () => void,
  showTyping: (active: boolean) => void,
) {
  let previous: string | undefined
  let stopped = false
  let cancelRead: (() => void) | undefined
  let cancelIdle: (() => void) | undefined
  async function sample() {
    try {
      const draft = (await read()) ?? ''
      if (stopped) return
      if (previous !== undefined && draft !== previous) {
        cancelIdle?.()
        // Submission clears the input. It must leave the wave at rest.
        showTyping(Boolean(draft))
        if (draft) cancelIdle = timeout(() => showTyping(false), 440)
      }
      previous = draft
    } catch {
      previous = undefined
    }
    if (!stopped) cancelRead = timeout(sample, 140)
  }
  void sample()
  return () => {
    stopped = true
    cancelRead?.()
    cancelIdle?.()
    previous = undefined
  }
}
