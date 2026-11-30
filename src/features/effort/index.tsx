import type { BluelineMessages } from '../../shared/i18n'

export const effortMessages = {
  en: { effort: { label: 'Reasoning effort', next: 'next', nextHint: 'Applies on the next turn', draft: 'Start a session to set its reasoning effort', unavailable: 'Reasoning effort is not available yet', error: 'Could not change reasoning effort' } },
  zh: { effort: { label: '推理强度', next: '下轮', nextHint: '下一轮生效', draft: '开始会话后可设置推理强度', unavailable: '暂未取得推理强度', error: '推理强度修改失败' } },
  ja: { effort: { label: '推論強度', next: '次回', nextHint: '次のターンで適用', draft: 'セッションを開始すると推論強度を設定できます', unavailable: '推論強度を取得できません', error: '推論強度を変更できませんでした' } },
} satisfies BluelineMessages
