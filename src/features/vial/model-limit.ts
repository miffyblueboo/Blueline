// Exact model IDs from Hermes v0.23.5 agent/model_metadata.py. A model reference
// is shown only when the owning session doesn't report its configured window.
const catalog = new Map<string, number>()
function add(window: number, ids: string) {
  for (const id of ids.split(' ')) catalog.set(id, window)
}
add(1_050_000, 'gpt-6.2-astra gpt-6.2-sol gpt-6-astra gpt-6.1-sol gpt-6.1-terra gpt-6-sol gpt-6-luna gpt-5.6 gpt-5.6-luna gpt-5.6-terra gpt-5.6-sol gpt-5.5 gpt-5.4')
add(400_000, 'gpt-5.4-mini gpt-5.4-nano')
add(1_047_576, 'gpt-4.1')
add(500_000, 'grok-4.7 grok-4.6 grok-4.5 grok-build-latest')
add(1_000_000, 'deepseek-v4-pro deepseek-v4.1-flash deepseek-v4-flash deepseek-chat deepseek-reasoner deepseek-flash grok-4.3 grok-4.20 claude-opus-4-8 claude-opus-4-7 claude-opus-4-6 claude-sonnet-4-6 claude-opus-5 claude-sonnet-5')
add(1_048_576, 'glm-5.3 glm-5.2 kimi-k3')

export function referenceLimit(model?: string, provider?: string) {
  if (provider === 'openai-codex' || !model) return undefined
  return catalog.get(model.trim().toLowerCase().replace(/^(openai|x-ai|anthropic|deepseek)\//, ''))
}
