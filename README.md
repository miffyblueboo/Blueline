# Blueline · 蓝线

[English](README.en.md) · [下载安装包](https://github.com/miffyblueboo/Blueline/releases/tag/v1.0.0-beta.1)

![Blueline 的 Paper 主题，模型掌机与漫画会话伙伴实拍](https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/blueline-cover.jpg)

Blueline 给 Hermes Desktop 换上一张漫画原稿纸。浅色的 **Paper** 有细方格和钴蓝线条，深色的 **Ink** 适合夜间使用。输入框旁可以切换模型，右侧的伙伴会随着思考和回复改变表情。

## 开机动画

冷启动 Hermes Desktop 时，漫画伙伴会在窗口中央醒来。连接就绪时，她会微笑着说「欢迎回来！」，随后画面淡入聊天窗口。在 Blueline 设置的「开场」里可以选择完整版、短版或关闭。

在 Hermes 的「设置 → 外观」关闭「开场标识」，新会话中央会显示蓝线的钴蓝波形。

![Hermes 全窗口实录，从漫画伙伴醒来到进入聊天界面](https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/startup.gif)

## 一段对话里的蓝线

![Paper 主题实机截图：询问相机散步的取景建议，右侧伙伴陪伴回复](https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/paper-chat.jpg)

这张图来自一段真实的摄影演示对话。提问放在描边气泡里，回答沿网格排列。阅读栏宽度、伙伴位置和动效强度都可以在设置里调整。

| 模型与思考掌机 | 会话伙伴 |
| --- | --- |
| ![从输入框打开模型掌机，再收起面板的实机动图](https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/model-deck.gif) | ![伙伴在回复时睁眼、眨眼和变换表情的实机动图](https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/companion.gif) |
| 点输入框加号旁的按钮，选择模型和推理强度。把常用组合存成「卡带」，下次点一下就能调用。 | 展开头像可以看到伙伴的状态。当前会话有数据时，侧栏还会列出文件变化、上下文用量和运行中的任务。 |

### 执行记录里的动作图标

查找文件时放大镜轻扫，读文件时稿纸上的标记逐行下移，看图时相片闪出四芒星，改文件时铅笔轻划，跑命令时小终端闪动光标。完成后图标停在记录旁边。此功能需要带有 [工具行图标扩展点](integrations/hermes-desktop/tool-row-icons.patch) 的 Hermes Desktop；官方 v0.23.5 使用原生图标。

### 上下文花在哪里？

<img src="https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/context.png" width="304" alt="上下文卡片，按工具定义、系统提示、子智能体、对话消息和记忆展示用量">

工具定义和系统提示也会占用上下文。展开卡片就能看清各项用量和剩余空间，需要时可以点 `/compact` 压缩当前会话。输入波形反映打字活动，输出示波器跟随回复。

### 订阅还剩多少？

展开右侧伙伴面板，在「订阅额度」卡片底部点选已连接的账户，就能查看它的剩余额度和下次重置时间。支持余额查询的服务还会显示余额。点卡片右上角的刷新按钮，可以重新查询。

<img src="https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/subscription-quota.png" width="304" alt="订阅额度卡片实拍，Grok 周额度剩余 72%，下方可切换到 Codex 等账户；余额已遮盖">

## 安装

需要 Hermes Agent **v0.23.5 或以上**，开发基线为 v0.23.5。发行版已包含构建好的桌面插件，无需安装 Node.js。

```sh
hermes plugins install miffyblueboo/Blueline --no-enable
```

打开 Hermes Desktop，在 **Capabilities → Plugins** 重新扫描并启用 Blueline 的桌面组件，然后在外观设置中选择 Blueline。需要配额后端时，运行 `hermes plugins enable blueline` 并重启对应的 Hermes 后端。

### 配额数据与隐私

启用 Python 后端后，Blueline 通过 Hermes 读取账户用量。在本机装有 Magpie 时，它也读取本机配额缓存和回环服务。若已在 Hermes 中配置 DeepSeek、Moonshot 或 SiliconFlow 的 API Key，查询余额时会将对应密钥作为授权头发送至该厂商的官方 HTTPS 余额接口。桌面组件本身不需要单独填写密钥。主题和组件偏好由 Hermes 的插件存储保存。

### 可选的 CLI 皮肤

在下载并解压的发行包或源码目录中执行：

```sh
skin_dir="${HERMES_HOME:-$HOME/.hermes}/skins"
mkdir -p "$skin_dir"
cp -n skins/blueline-paper.yaml skins/blueline-ink.yaml "$skin_dir/"
```

在 Hermes CLI 输入 `/skin blueline-paper` 或 `/skin blueline-ink`。卸载时先切回其他桌面主题和 `/skin default`，运行 `hermes plugins remove blueline`，再移除手动复制的两个皮肤文件。

## 从源码开发

运行 `npm ci`、`npm run build` 和 `npm test`。完整提交检查为 `npm run gate`，会额外核对构建产物与 Git 暂存版本，并调用本机 Hermes 验证器。

Blueline 是独立社区项目。角色由 AI 生成，字体 Instrument Serif 使用 SIL Open Font License。[素材说明](src/assets/ASSETS.md) · [字体许可](src/assets/fonts/OFL.txt)
