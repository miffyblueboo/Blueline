# Blueline 角色素材

2026-11-28 用 AI 生成的原创角色。原图为 `art/source/expressions-v3.png` 和 `art/source/hero-pointing-v3.png`，右侧栏大立绘从 `expressions-v3.png` 第一格无损拆分为 15 个重叠透明图层放于 `src/assets/live2d/` 驱动 60fps 骨骼动效，未使用 Nous Research 官方素材。

安装项目开发依赖后执行 `npm run assets`。脚本从只读主视觉原图生成透明 WebP 和蓝稿。原表情原图仍供 CLI 横幅生成脚本取材。蓝稿移除白色填充，墨线换成起稿蓝 `#9DBBE8`。运行时代码从 `src/assets/index.ts` 导入，构建时内联为 data URI。

开场在纸片上显示黑白角色，浅色用 `#FBFAF7`，深色用 `#E9E5DB`，保留黑发和线条的可读性。

Blue 的宠物图片由同一命令生成。目前使用表情原图第一格，导出面板底图和 96 × 96 头像，没有眼睛或嘴巴补丁。使用新素材时，将同尺寸的底图和差分图放入 `art/source/` 并重新运行命令。补丁位置由 `src/assets/pet/manifest.json` 记录。
