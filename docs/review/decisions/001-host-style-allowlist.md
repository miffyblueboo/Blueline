# 决策 001：主题 CSS 的宿主选择器白名单

- 日期：2026-11-28
- 决策人：主审（经产品负责人确认需求）
- 状态：已批准

## 背景
产品负责人要求对话区做成"靠右、按内容收窄的圆角用户气泡"，并且整个皮肤全部圆角。宿主 Hermes v0.23.5 对用户气泡的形状和对齐**没有**开放 CSS 变量或设置项。只有通过 `[data-slot]` 选择器才能实现。

## 依据
- 插件目录规则 8：插件在 JS 里查询或修改宿主 DOM 会被**拒绝**；CSS 文本里出现 `[data-slot]` 选择器只会触发**警告**，由审核人员人工判断。
- 已上架的 `codex-theme`（MIT，hey-yx/hermes-codex-theme v1.2.0）用的就是同类选择器，包括 `aui_user-message-root`、`composer-surface` 等。

## 决定
1. 只放行三个选择器：`[data-slot='aui_user-message-root']`、`[data-slot='aui_user-bubble-actions']`、`[data-slot='composer-surface']`，而且只允许修改形状、颜色、间距（具体属性见 `docs/handoff/v2/V2-6-chat-style.md` §2）。
2. 严禁通过这些选择器隐藏、移动、遮挡原生元素。
3. 合规检查和门禁只做最小的修改：精确匹配白名单；限制允许的属性；`validate` 只放行与这三个选择器对应的确切警告文本。其他所有规则保持不变。
4. 上架时，在提交说明里主动披露这几条警告和理由。
5. 2026-11-30 按用户要求恢复原输入框布局。`[data-slot='composer-surface']` 沿用旧安装包中的三个固定声明：`min-height: 7.5rem`、`grid-template-rows: auto`、`grid-auto-rows: 1fr`。

## 不批准的事
- 移动原生的模型按钮、推理强度按钮（产品负责人已确认保留在右侧）。
- 白名单以外的任何选择器。如果确实需要新增，必须另写一份决策记录。
