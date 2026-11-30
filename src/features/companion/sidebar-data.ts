export interface BreakdownCategory {
  id: string
  label?: string
  color?: string
  tokens: number
}

export interface ContextFileEntry {
  label?: string
  path?: string
  est_tokens?: number
  loaded?: boolean
  status?: string
}

export interface SubagentEntry {
  subagent_id?: string
  goal?: string
  model?: string
  status?: string
  tool_count?: number
  last_tool?: string
}

export interface ProcessEntry {
  session_id?: string
  command?: string
  status?: string
  exit_code?: number | null
}

export interface DiffStatSummary {
  added: number
  deleted: number
}

export interface ContextCategoryItem {
  id: string
  label: string
  tokens: number
  percent: number | null
  color: string
}

export interface ContextDetailSummary {
  categories: ContextCategoryItem[]
  freeTokens: number | null
  freePercent: number | null
  files: Array<{ name: string; path: string; tokens: number | null }>
}

export interface RuntimeSummary {
  activeCount: number
  subagents: Array<{ id: string; label: string; active: boolean; meta: string | null }>
  processes: Array<{ id: string; command: string; active: boolean; exitCode: number | null }>
}

const categoryPalette: Record<string, string> = {
  conversation: 'var(--bl-companion-blue)',
  mcp: '#E06D2B',
  tool_definitions: '#1F9D7A',
  system_prompt: '#D69E2E',
  rules: '#8A63D2',
  skills: '#7C8798',
  subagent_definitions: '#C25B88',
  memory: '#6E7F91',
}

export function parseDiffStat(stat?: string | null, diff?: string | null): DiffStatSummary | null {
  if (typeof stat === 'string' && stat.trim()) {
    const ins = /(\d+)\s+insertion/.exec(stat)
    const del = /(\d+)\s+deletion/.exec(stat)
    if (ins || del) {
      const added = ins ? Number(ins[1]) : 0
      const deleted = del ? Number(del[1]) : 0
      if (added > 0 || deleted > 0) return { added, deleted }
    }
  }
  if (typeof diff === 'string' && diff.trim()) {
    let added = 0
    let deleted = 0
    for (const line of diff.split('\n')) {
      if (line.startsWith('+++') || line.startsWith('---')) continue
      if (line.startsWith('+')) added++
      else if (line.startsWith('-')) deleted++
    }
    if (added > 0 || deleted > 0) return { added, deleted }
  }
  return null
}

export function summarizeContextBreakdown(
  rawCategories?: BreakdownCategory[] | null,
  rawFiles?: ContextFileEntry[] | null,
  usedTokens?: number,
  limitTokens?: number,
): ContextDetailSummary | null {
  const categories: ContextCategoryItem[] = []
  const denom = typeof limitTokens === 'number' && limitTokens > 0 ? limitTokens : null
  if (Array.isArray(rawCategories)) {
    for (const cat of rawCategories) {
      if (!cat || typeof cat.id !== 'string') continue
      const tokens = typeof cat.tokens === 'number' && Number.isFinite(cat.tokens) ? Math.max(0, Math.round(cat.tokens)) : 0
      if (tokens <= 0 && cat.id !== 'conversation') continue
      const pct = denom ? Math.round((tokens / denom) * 1000) / 10 : null
      categories.push({
        id: cat.id,
        label: (typeof cat.label === 'string' && cat.label.trim()) || cat.id,
        tokens,
        percent: pct,
        color: categoryPalette[cat.id] || 'var(--bl-companion-blue)',
      })
    }
  }

  const files: Array<{ name: string; path: string; tokens: number | null }> = []
  if (Array.isArray(rawFiles)) {
    for (const file of rawFiles) {
      if (!file || !file.loaded) continue
      const path = typeof file.path === 'string' ? file.path.trim() : ''
      const label = (typeof file.label === 'string' && file.label.trim()) || path.split(/[\\/]/).pop() || ''
      if (!label) continue
      const tokens = typeof file.est_tokens === 'number' && Number.isFinite(file.est_tokens)
        ? Math.max(0, Math.round(file.est_tokens)) : null
      files.push({ name: label, path: path || label, tokens })
    }
  }

  if (!categories.length && !files.length) return null
  categories.sort((a, b) => b.tokens - a.tokens)

  const measuredUsed = typeof usedTokens === 'number' && Number.isFinite(usedTokens)
    ? Math.max(0, Math.round(usedTokens))
    : categories.reduce((sum, item) => sum + item.tokens, 0)
  const freeTokens = denom ? Math.max(0, denom - measuredUsed) : null
  const freePercent = denom && freeTokens !== null ? Math.round((freeTokens / denom) * 1000) / 10 : null
  return { categories, freeTokens, freePercent, files }
}

export function summarizeRuntimeActivity(
  rawSubagents?: SubagentEntry[] | null,
  rawProcesses?: ProcessEntry[] | null,
): RuntimeSummary | null {
  const subagents: RuntimeSummary['subagents'] = []
  if (Array.isArray(rawSubagents)) {
    for (let i = 0; i < rawSubagents.length; i++) {
      const row = rawSubagents[i]
      if (!row) continue
      const id = String(row.subagent_id || `sub-${i}`)
      const status = String(row.status || '').toLowerCase()
      const active = status === 'running' || status === 'working' || status === 'pending' || status === 'active'
      const goal = typeof row.goal === 'string' && row.goal.trim() ? row.goal.trim() : id
      const metaParts: string[] = []
      if (row.last_tool) metaParts.push(row.last_tool)
      else if (row.model) metaParts.push(row.model)
      if (typeof row.tool_count === 'number' && row.tool_count > 0) metaParts.push(`${row.tool_count}t`)
      subagents.push({ id, label: goal, active, meta: metaParts.length ? metaParts.join(' · ') : null })
    }
  }

  const processes: RuntimeSummary['processes'] = []
  if (Array.isArray(rawProcesses)) {
    for (let i = 0; i < rawProcesses.length; i++) {
      const row = rawProcesses[i]
      if (!row) continue
      const id = String(row.session_id || `proc-${i}`)
      const active = String(row.status || '').toLowerCase() === 'running'
      const command = typeof row.command === 'string' && row.command.trim() ? row.command.trim() : id
      processes.push({ id, command, active, exitCode: typeof row.exit_code === 'number' ? row.exit_code : null })
    }
  }

  subagents.sort((a, b) => Number(b.active) - Number(a.active))
  processes.sort((a, b) => Number(b.active) - Number(a.active))

  const visibleSubagents = subagents.slice(0, 4)
  const visibleProcesses = processes.slice(0, 4)
  if (!visibleSubagents.length && !visibleProcesses.length) return null
  const activeCount = subagents.filter(s => s.active).length + processes.filter(p => p.active).length
  return { activeCount, subagents: visibleSubagents, processes: visibleProcesses }
}
