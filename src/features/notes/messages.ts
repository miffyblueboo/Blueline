import type { BluelineMessages } from '../../shared/i18n'

export const notesMessages = {
  en: { notes: {
    placeholder: 'Add an optional comment…', add: 'Add note', list: 'Notes sent with your next message',
    count: (count: number) => count === 1 ? '1 note' : count + ' notes',
    clear: 'Clear all notes', remove: 'Remove note',
    full: (max: number) => 'A message can carry up to ' + max + ' notes. Send it or remove some first.',
    insertFailed: "Couldn't add the note to the composer. Try again.",
    removeFailed: "Couldn't remove the note from the draft. Try again.",
    command: 'Send or clear the slash command before adding a note.',
    commentLabel: (label: number) => 'Comment ' + label + ': ',
  } },
  zh: { notes: {
    placeholder: '添加可选评论…', add: '添加注释', list: '随下一条消息发送的注释',
    count: (count: number) => count + ' 条注释',
    clear: '清除全部注释', remove: '删除这条注释',
    full: (max: number) => '一条消息最多带 ' + max + ' 条注释，先发送或删掉几条。',
    insertFailed: '注释没能放进输入框，请再试一次。',
    removeFailed: '没能从草稿删除注释，请再试一次。',
    command: '请先发送或清除斜杠命令，再添加注释。',
    commentLabel: (label: number) => '评论 ' + label + '：',
  } },
  ja: { notes: {
    placeholder: 'コメントを追加（任意）…', add: '注釈を追加', list: '次のメッセージと一緒に送る注釈',
    count: (count: number) => '注釈 ' + count + ' 件',
    clear: '注釈をすべて削除', remove: 'この注釈を削除',
    full: (max: number) => 'ひとつのメッセージに付けられる注釈は ' + max + ' 件までです。送信するか、いくつか削除してください。',
    insertFailed: '注釈を入力欄に追加できませんでした。もう一度お試しください。',
    removeFailed: '下書きから注釈を削除できませんでした。もう一度お試しください。',
    command: 'スラッシュコマンドを送信または消去してから、注釈を追加してください。',
    commentLabel: (label: number) => 'コメント ' + label + '：',
  } },
} satisfies BluelineMessages
