import type { BluelineMessages } from '../../shared/i18n'

export const vialMessages = {
  en: { vial: { modelLimit: (n: string) => 'Model reference limit ' + n, limit: (n: string) => 'Limit ' + n, chatEstimate: 'Chat text estimate' } },
  zh: { vial: { modelLimit: (n: string) => '模型参考上限 ' + n, limit: (n: string) => '上限 ' + n, chatEstimate: '聊天文字估算' } },
  ja: { vial: { modelLimit: (n: string) => 'モデル参考上限 ' + n, limit: (n: string) => '上限 ' + n, chatEstimate: '会話テキストの推定' } },
} satisfies BluelineMessages

export { Tube } from './tube'
