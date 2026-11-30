import { compactNumber, host, usePluginI18n, useValue } from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { PLUGIN_ID } from '../../shared/i18n'
import { contextReading, estimateChatText, type Breakdown } from './context'
import { summarizeRows, type ChatRow } from '../companion/overview'
import type {
  BreakdownCategory,
  ContextFileEntry,
  DiffStatSummary,
  ProcessEntry,
  SubagentEntry,
} from '../companion/sidebar-data'
import { parseDiffStat } from '../companion/sidebar-data'
import { referenceLimit } from './model-limit'
import type { Usage } from './metrics'

type RichBreakdown = Breakdown & {
  categories?: BreakdownCategory[]
  context_files?: ContextFileEntry[]
}

type SessionInfo = {
  branch?: string
  model?: string
  provider?: string
  context_length?: number
  usage?: Breakdown
}

type SessionDiffResponse = {
  enabled?: boolean
  success?: boolean
  empty?: boolean
  stat?: string
  diff?: string
}

type SavedReading = {
  breakdown?: RichBreakdown
  textEstimate?: number
  info?: SessionInfo
  overview?: ReturnType<typeof summarizeRows>
  diffStat?: DiffStatSummary | null
  subagents?: SubagentEntry[]
  processes?: ProcessEntry[]
}
const pending = new Map<string, Promise<SavedReading>>()

function readSaved(key: string, connection: string, profile: string, sessionId: string, overview: boolean) {
  const existing = pending.get(key)
  if (existing) return existing
  const result = (async (): Promise<SavedReading> => {
    const route = (await host.profileRoutes()).find(r => r.connectionId === connection && r.profile === profile)
    if (!route) return {}
    const params = { session_id: sessionId }
    const [breakdown, snapshot, diffRes, subagentRes, processRes] = await Promise.all([
      host.requestProfile<RichBreakdown>(route, 'session.context_breakdown', params).catch(() => undefined),
      host.requestProfile<SessionInfo>(route, 'session.info', params).catch(() => undefined),
      overview ? host.requestProfile<SessionDiffResponse>(route, 'rollback.session_diff', params).catch(() => undefined) : Promise.resolve(undefined),
      overview ? host.requestProfile<{ subagents?: SubagentEntry[] }>(route, 'subagent.list', params).catch(() => undefined) : Promise.resolve(undefined),
      overview ? host.requestProfile<{ processes?: ProcessEntry[] }>(route, 'process.list', params).catch(() => undefined) : Promise.resolve(undefined),
    ])
    // The full snapshot can include the system prompt. Keep only displayed metadata.
    const info = snapshot && {
      branch: snapshot.branch,
      model: snapshot.model,
      provider: snapshot.provider,
      context_length: snapshot.context_length,
      usage: snapshot.usage,
    }
    const diffStat = diffRes?.success && !diffRes.empty ? parseDiffStat(diffRes.stat, diffRes.diff) : null
    const subagents = Array.isArray(subagentRes?.subagents) ? subagentRes.subagents : undefined
    const processes = Array.isArray(processRes?.processes) ? processRes.processes : undefined
    if (!overview && contextReading(info?.usage ?? null, breakdown).used !== undefined) return { info, breakdown }
    const history = await host.requestProfile<{ messages: ChatRow[] }>(route, 'session.history', params).catch(() => undefined)
    const rows = Array.isArray(history?.messages) ? history.messages : undefined
    return {
      info,
      breakdown,
      diffStat,
      subagents,
      processes,
      textEstimate: rows && contextReading(info?.usage ?? null, breakdown).used === undefined
        ? estimateChatText(rows) : undefined,
      overview: overview && rows ? summarizeRows(rows) : undefined,
    }
  })().finally(() => pending.delete(key))
  pending.set(key, result)
  return result
}

export function useSessionContext(live: Usage | null, visible: boolean, overview = false, refreshTick = 0) {
  const t = usePluginI18n(PLUGIN_ID)
  const runtimeId = useValue(host.state.focusedSessionId)
  const storedId = useValue(host.state.focusedStoredSessionId)
  const owner = useValue(host.state.focusedSessionOwner)
  const gateway = useValue(host.state.gateway)
  const busy = useValue(host.state.busyBySession)
  const working = !!(runtimeId && busy[runtimeId])
  const sessionId = runtimeId ?? storedId
  const connection = owner?.connectionId
  const profile = owner?.profile
  const model = useValue(host.state.model)
  const sessionKey = JSON.stringify([connection, profile, runtimeId, storedId, overview])
  const key = JSON.stringify([sessionKey, model, live?.compressions, refreshTick])
  const [saved, setSaved] = useState<(SavedReading & { key: string; sessionKey: string }) | null>(null)
  const measured = contextReading(live)
  const needsDetails = measured.used === undefined || measured.limit === undefined || overview
  const fetching = Boolean(visible && sessionId && connection && profile && !working && gateway === 'open' && needsDetails)
  useEffect(() => {
    let active = true
    if (fetching && sessionId && connection && profile) {
      void readSaved(key, connection, profile, sessionId, overview).then(value => {
        if (active) setSaved({ ...value, key, sessionKey })
      }, () => { if (active) setSaved(prev => prev?.sessionKey === sessionKey ? prev : { key, sessionKey }) })
    }
    return () => { active = false }
  }, [fetching, key, sessionKey, sessionId, connection, profile, overview])
  const current = saved?.sessionKey === sessionKey ? saved : null
  const loading = fetching && !current && measured.percent === null && measured.used === undefined
  const info = current?.info
  const usage = { ...info?.usage, ...live }
  const actual = contextReading(usage, current?.breakdown, current?.textEstimate, info?.context_length)
  const sessionModel = info?.model || current?.breakdown?.model || usage.model
  const catalogLimit = actual.limit ? undefined : referenceLimit(sessionModel, info?.provider)
  const reading = catalogLimit ? contextReading(usage, current?.breakdown, current?.textEstimate, catalogLimit) : actual
  const amount = reading.used === undefined ? null : compactNumber(reading.used) + ' tokens'
  const prefix = reading.textOnly ? t('vial.chatEstimate') : reading.estimated ? t('metrics.estimated') : ''
  const capacity = reading.limit ? t(catalogLimit ? 'vial.modelLimit' : 'vial.limit', compactNumber(reading.limit)) : null
  const description = amount
    ? [[prefix, amount].filter(Boolean).join(' '), capacity].filter(Boolean).join(' · ')
    : null
  return {
    ...reading,
    loading,
    branch: info?.branch,
    diffStat: current?.diffStat ?? null,
    breakdownCategories: current?.breakdown?.categories,
    contextFiles: current?.breakdown?.context_files,
    subagents: current?.subagents,
    processes: current?.processes,
    overview: current?.overview,
    description: sessionId ? description : null,
  }
}
