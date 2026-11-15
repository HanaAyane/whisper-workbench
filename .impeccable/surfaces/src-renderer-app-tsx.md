---
version: 1
slug: "src-renderer-app-tsx"
primary_target: "src/renderer/App.tsx"
related_targets: []
---

# 桌面工作台整体界面

范围：Electron 渲染器四个页面（新建 / 工作台 / 术语表 / 设置）与外壳（左栏、顶栏、浮层）。访客模式 Operate：用户在自己的电脑上把日语音频做成可编辑、可导出的字幕。受众是做日语字幕的单人本地桌面用户，任务页比宣传页重要。约束由 PRODUCT.md 钉死：Glasswork 液态玻璃只用于左栏、顶栏、弹窗和浮层；正文实底；保留低调窗边背景图；中文文案；对比度 ≥4.5:1；prefers-reduced-transparency 退回实色；无装饰性大标题与波浪壁纸。控件沿用用户已认识的按钮、列表、选择器。

## Direction contract

THESIS: 这是一台安静的本地字幕机器——界面退到任务后面，玻璃只承担导航与浮层，实底正文让眼睛长时间停留在文稿上。拒绝把工作台做成漂浮卡片堆或聊天 Agent 的装饰外壳。
OWN-WORLD: 冷调纸面与墨色，单一紫色 accent 只出现在主操作、当前选中与状态；成功绿、错误红、术语琥珀各司其职。玻璃边缘折射（Glasswork lens）是唯一签名材质，正文无玻璃无投影卡片。
STORY: 用户打开即见本地服务状态与就绪的录音/拖放区；提交后任务在左列推进，右列文稿可编辑、复核术语、导出四种格式；术语表与设置在同一壳内完成。
FIRST VIEWPORT: 左栏产品名 + 新建/工作台/术语表 + 底部设置；顶栏连接状态与主题切换；新建页上排录音与拖放、中部文件表、底部模型/模式/词表与提交。主操作「开始处理」位于底排右端。
FORM: 在既定世界内整体重构（Operate，code-led）。seed: none (pinned) —— PRODUCT.md Brand Commitments 钉死世界与首屏结构："材质是 Glasswork 液态玻璃，只用在左栏、顶部工具条、弹窗和浮层。正文编辑区保持实底。保留一张低调背景图。"
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
