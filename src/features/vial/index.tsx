import type { BluelineMessages } from '../../shared/i18n'

export const vialMessages = {
  en: { vial: { title: 'Context', metric: 'Context usage', used: 'Used / limit', unavailable: 'Usage unavailable', unknownLimit: 'Limit unknown', modelLimit: (n: string) => 'Model reference limit ' + n, limit: (n: string) => 'Limit ' + n, chatEstimate: 'Chat text estimate', waiting: 'Waiting for context usage', input: 'Input', output: 'Output', cache: 'Cache hit rate', cost: 'Cost' } },
  zh: { vial: { title: 'Context · 上下文', metric: '上下文用量', used: '已用 / 上限', unavailable: '暂无用量数据', unknownLimit: '上限未知', modelLimit: (n: string) => '模型参考上限 ' + n, limit: (n: string) => '上限 ' + n, chatEstimate: '聊天文字估算', waiting: '等待用量数据', input: '输入', output: '输出', cache: '缓存命中率', cost: '费用' } },
  ja: { vial: { title: 'Context · コンテキスト', metric: 'コンテキスト使用量', used: '使用済み / 上限', unavailable: '使用量不明', unknownLimit: '上限不明', modelLimit: (n: string) => 'モデル参考上限 ' + n, limit: (n: string) => '上限 ' + n, chatEstimate: '会話テキストの推定', waiting: '使用量データを待機中', input: '入力', output: '出力', cache: 'キャッシュヒット率', cost: '費用' } },
} satisfies BluelineMessages

export { Tube } from './tube'
