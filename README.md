# Blueline · 蓝线

[English](README.en.md) · [日本語](README.ja.md)

Blueline 是 Hermes Desktop 的漫画纸主题和会话伙伴。Paper 用浅色纸纹和钴蓝网格，Ink 适合深色窗口。聊天时可以从输入框旁切换模型和推理强度，在侧栏查看当前会话用了多少上下文、涉及哪些文件。

![蓝线的原创角色](src/assets/hero/hero.webp)

## 在聊天里使用

- **模型与思考掌机**。点输入框加号旁的小按钮，选择模型和推理强度；把常用组合存成「卡带」，下次直接切换。上下文接近上限时，可以从面板调用 Hermes 的压缩功能。
- **会话伙伴**。头像会随思考、输出和等待状态变化。展开侧栏可查看会话概览、文件变化、上下文构成和运行中的任务。各项数据取决于 Hermes 当前会话提供的信息。
- **状态和额度**。输入波形和输出示波器分别反映打字与回复活动。状态栏和伙伴面板可查看已连接服务提供的额度、余额或重置时间。
- **外观**。在 Blueline 设置中调整阅读宽度、开场动画、伙伴位置和动效强度。支持系统减少动态效果偏好，以及中文、英文、日文界面。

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
