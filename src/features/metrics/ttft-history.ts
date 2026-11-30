import type { PluginContext } from '@hermes/plugin-sdk'

const storageKey = 'blueline.metrics.ttft'
const maxEntries = 32

export function createTtftHistory(storage: PluginContext['storage']) {
  function read() {
    const saved = storage.get<unknown>(storageKey, [])
    const entries = Array.isArray(saved) ? saved.slice(-maxEntries) : []
    return new Map<string, number>(entries.filter((entry): entry is [string, number] =>
      Array.isArray(entry) && typeof entry[0] === 'string' &&
      typeof entry[1] === 'number' && Number.isFinite(entry[1]) && entry[1] >= 0))
  }

  return {
    get: (key: string) => read().get(key) ?? null,
    set(key: string, value: number | null) {
      const entries = read()
      if (value === null && !entries.has(key)) return
      entries.delete(key)
      if (value !== null) entries.set(key, value)
      storage.set(storageKey, [...entries].slice(-maxEntries))
    },
  }
}
