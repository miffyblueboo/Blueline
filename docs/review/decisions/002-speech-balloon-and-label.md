# 决策 002：漫画对话框与 ☤ Hermes 标签

- 日期：2026-11-29
- 决策人：主审（产品负责人已确认设计稿 `docs/design/Main.html`、`Ink.html`）
- 状态：已批准
- 关联：设计偏离记录 `docs/review/design-drift.md`

## 背景
设计稿要求两处只能靠宿主选择器实现的外观：
1. 用户消息是墨线描边的漫画对话框，右下角带一个小尾巴；
2. 每条助手回复前面有衬线斜体的 `☤ Hermes` 标签。

## 决定
在决策 001 的基础上，放行以下规则，而且只限这些属性：

| 规则 | 允许的属性 | 说明 |
|---|---|---|
| `[data-slot='aui_user-message-root']` | 决策 001 的属性，加上自定义属性 `--dt-user-bubble`、`--ui-stroke-tertiary`、`--ui-stroke-secondary` | 只改写原生气泡读取的颜色变量，让原生气泡本身变成白底墨线，不额外画一层 |
| `[data-slot='aui_user-message-root']::before` / `::after` | `content`（只能是空字符串）、`position`（只能是 `absolute`）、`right`、`bottom`、`width`、`height`、`background`、`clip-path`、`pointer-events`（只能是 `none`）、`z-index` | 用两层裁剪三角形画对话框的小尾巴；伪元素是我们生成的内容，不碰宿主元素本身 |
| `[data-slot='aui_assistant-message-content']::before` | `content`、`display`（只能是 `block`）、字体相关属性、`color`、`margin-bottom`、`letter-spacing` | 在回复正文前面插入 `☤ Hermes` 标签 |

`scripts/compliance-allowlist.json` 从 3 条扩到 6 条（每个规则一条，包括伪元素）。门禁里"选择器警告次数 ≤ 白名单条目数"的检查自动适用新的条目数。

## 仍然禁止
- 隐藏、移动、遮挡任何宿主元素；
- 在宿主元素本身上使用 `position`、`transform`、`opacity`、`order`；
- 白名单以外的任何选择器，包括宿主的 class 名（比如 `.composer-human-message`）。

## 已知代价
上架时，审核会多看到几条"app markup selector"警告，需要在提交说明里主动披露。
