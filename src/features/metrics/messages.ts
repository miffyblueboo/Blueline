import type { BluelineMessages } from '../../shared/i18n'

const hw = {
  cartridges: 'CARTRIDGES',
  modelSelect: 'DOT MATRIX · MODEL SELECT',
  thinkPower: 'THINK POWER',
  consoleHint: 'SELECT CART · SLIDE POWER',
}

export const metricsMessages = {
  en: { metrics: {
    ...hw,
    title: 'Model & Thinking Deck',
    contextTip: 'Open Model & Thinking Deck to switch presets, models, and reasoning effort.',
    emptyCartridges: 'No cartridges yet', saveCartridge: '+ Save cartridge', cartridgePlaceholder: 'Name, e.g. Coding',
    saveOk: 'OK', deleteCartridge: 'Delete cartridge', loadingModels: 'Loading models…', noModels: 'No models available',
    switching: 'Switching…', switched: 'Switched', deferred: 'Next turn', unconfirmed: 'Awaiting session confirmation',
    effortPending: 'Model set · effort not confirmed', switchError: 'Could not switch model',
    effortError: 'Could not update reasoning effort',
    confirmExpensive: 'Confirm switch to this model?', confirmYes: 'Confirm', confirmNo: 'Cancel',
    compress: '/compact', compressing: 'Compressing…', compressed: 'Compressed',
    compressNoop: 'Nothing to compress', compressPending: 'Running in background', compressFailed: 'Compress failed',
  } },
  zh: { metrics: {
    ...hw,
    title: '模型与思考掌机',
    contextTip: '打开模型与思考掌机，一键切换常用搭配、多订阅模型和思考强度。',
    emptyCartridges: '暂无卡带', saveCartridge: '+ 烧录新卡带', cartridgePlaceholder: '卡带名，如 写作',
    saveOk: '存', deleteCartridge: '删除卡带', loadingModels: '正在读取模型…', noModels: '暂无可用模型',
    switching: '正在切换…', switched: '已切换', deferred: '下轮生效', unconfirmed: '尚未确认切换结果',
    effortPending: '模型已切换，推理强度未确认', switchError: '切换模型失败',
    effortError: '无法更新思考强度',
    confirmExpensive: '确认切换到该高成本模型？', confirmYes: '确认', confirmNo: '取消',
    compress: '/compact', compressing: '正在压缩…', compressed: '已压缩',
    compressNoop: '暂无需压缩', compressPending: '后台压缩中…', compressFailed: '压缩失败',
  } },
  ja: { metrics: {
    ...hw,
    title: 'モデル＆推論コンソール',
    contextTip: 'プリセット・モデル・推論強度を切り替えます。',
    emptyCartridges: 'カートリッジなし', saveCartridge: '+ カートリッジ保存', cartridgePlaceholder: '名前（例：開発）',
    saveOk: '保存', deleteCartridge: '削除', loadingModels: 'モデル読込中…', noModels: '利用可能なモデルがありません',
    switching: '切替中…', switched: '切替完了', deferred: '次のターン', unconfirmed: '切替結果を確認できません',
    effortPending: 'モデル切替済み・推論強度未確認', switchError: 'モデルの切替に失敗しました',
    effortError: '推論強度を更新できませんでした',
    confirmExpensive: 'このモデルへ切り替えますか？', confirmYes: '確認', confirmNo: 'キャンセル',
    compress: '/compact', compressing: '圧縮中…', compressed: '圧縮完了',
    compressNoop: '圧縮不要', compressPending: 'バックグラウンド実行中', compressFailed: '圧縮失敗',
  } },
} satisfies BluelineMessages
