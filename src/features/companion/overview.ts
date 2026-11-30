export interface ChatRow {
  role?: string
  text?: string
  content?: unknown
  name?: string
  args?: Record<string, unknown>
  labels?: { kind?: string; app?: string }[]
}

type FileChange = 'created' | 'edited' | 'deleted'

const outputKeys = new Set(['files_written', 'generated_file', 'generated_path',
  'output_file', 'output_path', 'result_file', 'saved_to', 'screenshot_path', 'media_tag'])

function fileOutputs(row: ChatRow, add: (path: string) => void, change: (path: string, kind: FileChange) => void) {
  let payload = row.content ?? row.text
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload) } catch { return }
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return
  const result = payload as Record<string, unknown>
  if (result.error || result.success === false || result.no_change === true || result.verified === false) return
  const deleted = new Set(Array.isArray(result.files_deleted) ? result.files_deleted : [])
  for (const [key, kind] of [['files_modified', 'edited'], ['files_created', 'created'], ['files_deleted', 'deleted']] as const) {
    const paths = result[key]
    if (!Array.isArray(paths)) continue
    for (const path of paths) {
      if (typeof path !== 'string') continue
      change(path, kind)
      if (kind === 'created' || (row.name === 'write_file' && kind === 'edited')) add(path)
    }
  }
  for (const [key, value] of Object.entries(result)) {
    if (!outputKeys.has(key)) continue
    for (const path of Array.isArray(value) ? value : [value]) {
      if (typeof path === 'string' && !deleted.has(path)) add(path)
    }
  }
  if (row.name === 'write_file' && typeof result.bytes_written === 'number' && result.bytes_written >= 0) {
    const written = result.resolved_path ?? row.args?.path
    if (typeof written === 'string' && !result.files_modified) {
      add(written)
      change(written, 'edited')
    }
  }
}

export function summarizeRows(rows: ChatRow[]) {
  const files = new Set<string>()
  const changes = new Map<string, FileChange>()
  const mcp = new Set<string>()
  function change(path: string, kind: FileChange) {
    if (kind !== 'edited' || changes.get(path) !== 'created') changes.set(path, kind)
    if (kind === 'deleted') files.delete(path)
  }
  function add(raw: string) {
    const path = raw.trim().replace(/^MEDIA:\s*/i, '').replace(/^["']|["']$/g, '').replace(/^(?:sandbox:|file:\/\/)(?=\/)/, '')
    if (path && !path.endsWith('/') && !/^(?:data|javascript):/i.test(path)) files.add(path)
  }
  for (const row of rows) {
    if (!row) continue
    const text = typeof row.text === 'string' ? row.text : typeof row.content === 'string' ? row.content : ''
    if (row.role === 'tool') {
      const labels = row.labels?.filter(label => label.kind === 'mcp' && label.app) ?? []
      for (const label of labels) mcp.add(label.app!)
      const direct = /^mcp__(.+?)__.+/.exec(row.name ?? '')
      if (!labels.length && direct) mcp.add(direct[1])
      fileOutputs(row, add, change)
    }
    if (row.role === 'assistant') {
      // Hermes media deliveries and downloadable sandbox files are outputs.
      // Ordinary links, source citations and quoted examples are conversation.
      const prose = text.replace(/```[\s\S]*?(?:```|$)|`[^`\n]*`/g, '')
      for (const match of prose.matchAll(/(?:^|\s)MEDIA:\s*(?:"([^"\n]+)"|([^\s]+))|\[[^\]]*\]\(<?(sandbox:\/[^)>\n]+)>?\)/gm)) {
        add(match[1] ?? match[2] ?? match[3])
      }
    }
  }
  return { files: [...files], changes: [...changes], mcp: [...mcp] }
}
