# 决策 003：让对话区露出蓝图纸

- 日期：2026-11-29
- 决策人：主审（设计稿 `docs/design/Main.html` 已确认）
- 状态：已批准

## 背景
设计稿要求对话区铺满蓝图网格。Blueline 把网格画在 `body` 上，但在不透明窗口模式下，宿主会用 `--ui-chat-surface-background` 给对话区面板涂上不透明底色，网格被整个盖住。

宿主自己的玻璃模式是这样处理的（`apps/desktop/src/styles.css`，`:root[data-hermes-glass]` 规则）：
1. 把 `--ui-chat-surface-background` 设成透明；
2. 让带 `data-glass-raised` 标记的浮起元素（菜单、对话框、浮层卡片）恢复不透明；
3. 终端单独钉回不透明的 chrome 色。

## 决定
Blueline 主题照搬这个模式：
- `:root`：`--ui-chat-surface-background` 和 `--ui-editor-surface-background` 设为 `transparent`，`--ui-terminal-surface-background: var(--ui-bg-chrome)`；
- `body`：`background-color: var(--ui-bg-chrome)`，网格叠在上面；
- 新增白名单规则 `[data-glass-raised]` 和 `[data-glass-opaque]`：**只允许**设置 `--ui-chat-surface-background`、`--ui-sidebar-surface-background`、`--ui-editor-surface-background` 三个自定义属性，把浮起元素和遮罩层恢复成不透明；
- 新增白名单规则 `[data-contrib-shell]` 和 `[data-slot='sidebar-wrapper']`（宿主外壳里两层铺满整个窗口的不透明背景）：**只允许** `background-color: transparent`（可以加 `!important`）。这和宿主玻璃模式清掉的正是同样两层。

`scripts/compliance-allowlist.json` 扩到 10 条；合规检查器匹配白名单的正则放宽到 `[data-属性名]` 这种不带值的写法，但仍然要求整条规则的选择器完全等于白名单里的某一项。

## 风险与验证
- 所有读这个变量的地方都会变透明。主审实机检查：设置浮层、模型菜单、对话框、终端面板、吸顶的用户消息。
- 只在选用 Blueline 主题时生效；切换到其他主题后，宿主行为完全不变。
