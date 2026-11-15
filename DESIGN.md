---
name: Whisper工作台
description: 本地日语转写工作台。冷调纸面与墨色，玻璃只承担导航与浮层，实底正文让眼睛长时间停留在文稿上。
colors:
  paper: "#f4f6fb"
  surface: "#f9fafd"
  control: "#f3f5fb"
  quiet: "#e9edf6"
  hover: "#edf0f8"
  active: "#e3e8f4"
  ink: "#171b28"
  muted: "#3a4358"
  faint: "#5a6478"
  line: "#d5dbe8"
  line-soft: "#e4e8f2"
  accent: "#4d42b8"
  accent-strong: "#3d3396"
  accent-ink: "#3c328f"
  accent-soft: "#e4e0fb"
  accent-softer: "#efedfc"
  on-accent: "#ffffff"
  status: "#0e5340"
  status-soft: "#dcefe6"
  error: "#7c2038"
  error-soft: "#f7e3e9"
  warn: "#6b4a00"
  warn-soft: "#f5ead0"
  mark: "#f1dd95"
  mark-ink: "#3d2c02"
  rail-solid: "#e7ebf4"
  paper-dark: "#191c26"
  surface-dark: "#1f2330"
  control-dark: "#262b3b"
  quiet-dark: "#232838"
  hover-dark: "#262c3d"
  active-dark: "#2c3347"
  ink-dark: "#f3f5ff"
  muted-dark: "#c5cbe0"
  faint-dark: "#9aa2bc"
  line-dark: "#3a4158"
  line-soft-dark: "#2d3348"
  accent-dark: "#b1a6ff"
  accent-strong-dark: "#c8bfff"
  accent-ink-dark: "#e4e0ff"
  accent-soft-dark: "#34305c"
  accent-softer-dark: "#2a2747"
  on-accent-dark: "#1b1733"
  status-dark: "#9ee4cb"
  status-soft-dark: "#1d3a31"
  error-dark: "#ffb7c6"
  error-soft-dark: "#43222d"
  warn-dark: "#eec877"
  warn-soft-dark: "#3d331c"
  mark-dark: "#efce73"
  mark-ink-dark: "#352602"
  rail-solid-dark: "#222633"
typography:
  body:
    fontFamily: "Segoe UI Variable Text, Segoe UI, Microsoft YaHei UI, Yu Gothic UI, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  title:
    fontFamily: "Segoe UI Variable Text, Segoe UI, Microsoft YaHei UI, Yu Gothic UI, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 680
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  heading:
    fontFamily: "Segoe UI Variable Text, Segoe UI, Microsoft YaHei UI, Yu Gothic UI, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 680
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  subtitle:
    fontFamily: "Segoe UI Variable Text, Segoe UI, Microsoft YaHei UI, Yu Gothic UI, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 660
    lineHeight: 1.4
  label:
    fontFamily: "Segoe UI Variable Text, Segoe UI, Microsoft YaHei UI, Yu Gothic UI, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 640
    lineHeight: 1.4
  caption:
    fontFamily: "Segoe UI Variable Text, Segoe UI, Microsoft YaHei UI, Yu Gothic UI, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 540
    lineHeight: 1.4
  transcript:
    fontFamily: "Segoe UI Variable Text, Segoe UI, Microsoft YaHei UI, Yu Gothic UI, system-ui, sans-serif"
    fontSize: "14.5px"
    fontWeight: 400
    lineHeight: 1.65
  mono:
    fontFamily: "ui-monospace, Cascadia Code, Consolas, Microsoft YaHei UI, monospace"
    fontSize: "11px"
    fontWeight: 640
    lineHeight: 1.4
    letterSpacing: "0.01em"
rounded:
  sm: "8px"
  md: "10px"
  lg: "14px"
  pill: "100px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "20px"
  s-6: "24px"
components:
  button-default:
    backgroundColor: "{colors.control}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "5px 12px"
    height: "32px"
  button-default-hover:
    backgroundColor: "{colors.hover}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.sm}"
    padding: "5px 12px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "{colors.accent-strong}"
  button-danger-solid:
    backgroundColor: "{colors.error}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "5px 12px"
    height: "32px"
  button-icon:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    width: "30px"
    height: "30px"
  button-nav-current:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
    height: "34px"
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "5px 10px"
    height: "32px"
  select-trigger:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "5px 10px"
    height: "32px"
  select-list:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "4px"
  select-option-selected:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
    rounded: "6px"
    padding: "6px 10px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  pill-status:
    backgroundColor: "{colors.status-soft}"
    textColor: "{colors.status}"
    rounded: "{rounded.pill}"
    padding: "2px 9px"
  segment-reference:
    backgroundColor: "{colors.quiet}"
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    padding: "8px 10px"
  segment-current:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 10px"
---

# Design System: Whisper工作台

## Overview

**Creative North Star: "The Quiet Local Machine"（安静的本地字幕机器）**

这是一台放在窗边的本地字幕机器。界面退到任务后面：左栏承担导航，顶栏承担状态，右边整块实底纸面留给文稿。玻璃只出现在盖住照片的栏、顶栏、弹窗和浮层上——它是外壳的材质，不是内容的材质。正文、文件表、任务列表和设置全部实底，因为眼睛要在这上面停留很久，而折射会疲劳。

密度是紧的：13px 正文、32px 控件、4/8/12/16 的间距节奏。一个窗口里同时看得见录音、文件表、模型与提交，不需要滚动去找主操作。颜色克制到近乎单色——冷调纸面与墨色承担全部层级，紫色只在主操作、当前选中、进度和焦点上出现。它的稀有就是它的意思。

动效只回应状态变化：120–180ms 指数缓出，没有编排过的入场序列。唯一的例外是录音电平表——那是签名交互，十六条对数频段随真实声音起伏，证明麦克风真的在听。

**Key Characteristics:**

- 左栏 168px 玻璃导航 + 42px 玻璃顶栏，右边整块实底工作区
- 单一紫色 accent，只给主操作、当前选中、进度与焦点
- 正文实底，玻璃只在栏、顶栏、弹窗与浮层
- 13px 系统无衬线正文，等宽只给时间码与数值
- 复核层级：原始输出是参考（小、弱），当前字幕是工作区（大、强）
- 录音电平表是唯一的连续动效，由 Web Audio 驱动

## Colors

冷调纸面与墨色，一支紫，三组语义状态色，一块术语琥珀。

### Primary

- **主操作紫** (`{colors.accent}`)：主按钮底、进度条、焦点环、录音键悬停。深色主题换成 `{colors.accent-dark}`，因为深紫在深底上读不出来。
- **紫墨** (`{colors.accent-ink}`)：浅紫底上的文字——当前导航项、选中的任务行、术语建议条。它比 `{colors.accent}` 深，专门为软底配对。
- **紫软底** (`{colors.accent-soft}` / `{colors.accent-softer}`)：当前导航、选中行、拖放悬停。两档深浅区分「选中」与「悬停」。

### Neutral

- **纸底** (`{colors.paper}`)：工作区底色，整块铺开，不做卡片。
- **卡面** (`{colors.surface}`)：文件表、分段、设置卡、输入框——比纸底略亮，靠明度差分层，不靠阴影。
- **控件底** (`{colors.control}`)：次按钮底。
- **静底** (`{colors.quiet}`)：表头、参考译文列、词条表单——比卡面略暗，表示「这是背景信息」。
- **墨色** (`{colors.ink}`)：正文。
- **次墨** (`{colors.muted}`)：说明文字、时间码、栏底隐私提示。
- **弱墨** (`{colors.faint}`)：装饰图标、占位符、空状态图标。
- **界线** (`{colors.line}` / `{colors.line-soft}`)：控件描边与表格行线。两档：外框用前者，行分隔用后者。

### 语义状态

- **就绪绿** (`{colors.status}` + `{colors.status-soft}`)：本地服务在线、转录完成、隐私承诺。深字软底，不铺满。
- **错误红** (`{colors.error}` + `{colors.error-soft}`)：失败任务、删除确认、录音中的麦克风键。
- **警示琥珀** (`{colors.warn}` + `{colors.warn-soft}`)：缺模型提示、翻译模式的隐私警告。
- **术语高亮** (`{colors.mark}` + `{colors.mark-ink}`)：词表匹配预览里的 `<mark>`。琥珀，不是紫——术语命中是信息，不是操作。

### Named Rules

**The One Voice Rule.** 紫色只出现在主操作、当前选中、进度和焦点上。装饰图标用 `{colors.faint}`，次要文字用 `{colors.muted}`。一支颜色被用在所有地方，就等于没有颜色。

**The Solid Floor Rule.** 每一组文字配对都在实底上验证过 ≥ 4.5:1。玻璃上的文字用实色令牌（`{colors.muted}`），不用透明度估算——玻璃背后的照片会变，对比度不能跟着变。

## Typography

**Display Font:** 无。这个产品没有展示字体，也没有大标题。
**Body Font:** Segoe UI Variable Text（回退 Segoe UI → Microsoft YaHei UI → Yu Gothic UI → system-ui）
**Label/Mono Font:** ui-monospace（回退 Cascadia Code → Consolas）

**Character:** 系统无衬线，中日英三语同一套字面。字重跨度大（400–680）而字号跨度小（11–18px）——层级靠字重和颜色建立，不靠把字放大。等宽只给时间码、数值和提示词代码，让数字对齐。

### Hierarchy

- **Title** (680, 18px, 1.3, -0.02em)：页标题，只出现在术语表和设置。
- **Heading** (680, 14px, 1.35, -0.01em)：卡片与分区标题。
- **Subtitle** (660, 13px, 1.4)：小节标题。
- **Body** (400, 13px, 1.5)：界面正文、表格、按钮。
- **Label** (640, 12px)：表单标签、说明行。
- **Caption** (540, 11px)：表头、任务副标题、徽章。
- **Transcript** (400, 14.5px, 1.65)：当前字幕正文——全站最大的正文，因为它是工作对象。日语开启 `palt` 标点挤压。
- **Mono** (640, 11px, 等宽数字)：时间码。录音时钟是 680 17px 等宽。

### Named Rules

**The Weight-Not-Size Rule.** 层级优先用字重（400 → 540 → 640 → 680）和颜色（faint → muted → ink）建立。把字放大是最后手段，只有当前字幕正文配得上 14.5px。

## Layout

窗口是两列网格：`168px minmax(0, 1fr)`，中间没有照片缝。左栏宽度刚好包住产品名和「图标 + 文字」，设置钉在栏底。右列是 42px 顶栏 + 自适应工作区，工作区从栏边铺到窗口边缘——实底页面不是漂在照片上的卡片。

四个页面各有自己的空间语法：

- **新建**：`auto minmax(0,1fr) auto` 三行。上排 `220px minmax(0,1fr)`（录音区 + 拖放区），中部文件表占满剩余高度，底排提交栏。主操作在右下角。
- **工作台**：`minmax(240px,300px) minmax(0,1fr)`。左列任务，右列文稿，导出条贴在右列底部。
- **术语表 / 设置**：`minmax(0,1.35fr) minmax(280px,.85fr)` 双列卡片，20px 页边距，16px 卡间距。

间距节奏：紧组 4/8，段落 12/16，区块 20/24。控件统一 32px 高，导航行 34px，小按钮 28px，迷你按钮 22px。

**响应式**：980px 时设置/术语表/字幕双列/提交表单改单列，顶栏隐私说明隐藏；860px 时左栏收到 148px、任务列收到 200px、录音区收到 168px，导出条换行。窗口最小 780×660。

## Elevation & Depth

混合策略，但分工明确：**实底页面完全不用阴影**，靠 `{colors.paper}` → `{colors.surface}` → `{colors.quiet}` 的明度差和 1px 界线分层。阴影只出现在两个地方——主按钮的一层极薄投影，和 Glasswork 玻璃自带的边缘折射。

玻璃的深度来自 `backdrop-filter`，末尾接 `var(--glass-lens,)` 做边缘位移折射。每种玻璃表面用 `--floor` 声明它的文字所需的最低不透明度（栏 .8 / 深色 .88，弹窗 .9 / 深色 .94），引擎据此保证对比度。照片只从左栏和顶栏透出来，浅色提亮（brightness 1.55）、深色压暗（brightness .78）。

### Shadow Vocabulary

- **primary-lift** (`box-shadow: 0 1px 2px rgb(23 27 40 / .18)`)：只给主按钮，让它在实底控件里略微抬起。
- **recording-ring** (`box-shadow: 0 0 0 5px var(--error-soft)`)：录音中的麦克风键，一圈软红晕。
- **glass-edge**：由 Glasswork 引擎生成，不手写。

### Named Rules

**The Flat-By-Default Rule.** 实底表面静止时是平的。没有卡片阴影，没有悬浮托举。深度是明度差和界线，不是投影。

**The Glass Boundary Rule.** 玻璃只给左栏、顶栏、弹窗和浮层。文稿编辑区、文件表、任务列表、设置正文永远实底。`prefers-reduced-transparency: reduce` 时全部退回 `{colors.rail-solid}` 并关掉 backdrop-filter。

## Shapes

三档圆角，按「离手指多近」分配：控件 8px（`{rounded.sm}`），容器 10px（`{rounded.md}`），浮层与卡片 14px（`{rounded.lg}`）。徽章和进度条是全圆 `{rounded.pill}`。麦克风键是唯一的正圆（46px）。

页面实底贴边，不用圆角；左栏和顶栏也贴边（`--radius: 0`）。拖放区用 1.5px 虚线框表示「这里可以放东西」，拖入时变实线。描边统一 1px，颜色取自 `{colors.line}`；玻璃表面的界线用 `color-mix` 降到 60% 透明度，让它融进材质。

## Components

### Buttons

- **Shape:** 轻圆角（8px），统一 32px 高，5px 12px 内边距，620 字重。
- **Default:** `{colors.control}` 底 + `{colors.line}` 描边 + `{colors.ink}` 字。悬停换 `{colors.hover}` 底、描边加深到 `{colors.faint}`；按下换 `{colors.active}`。
- **Primary:** `{colors.accent}` 底白字，带 primary-lift 投影。悬停加深到 `{colors.accent-strong}`，按下 brightness(.94)。
- **Danger solid:** `{colors.error}` 底白字（深色主题用深字 `{colors.on-accent}` 系的深红墨），只给不可撤销的确认。
- **Icon:** 30×30 透明底，`{colors.muted}` 图标；悬停才出现 `{colors.hover}` 底。危险图标悬停换 `{colors.error-soft}` 底。玻璃表面上继承玻璃墨色，82% 不透明度。
- **Focus:** 全站统一 2px `{colors.accent}` 外框，2px 偏移。

### Inputs / Fields

- **Style:** `{colors.surface}` 底、1px `{colors.line}` 描边、8px 圆角、32px 高。标签在上方，12px 640 字重。
- **Focus:** 描边换 `{colors.accent}`，不加光晕。光标是 `{colors.accent}`。
- **Disabled:** 55% 不透明度 + `{colors.quiet}` 底。

### Select（自绘下拉，`Select.tsx`）

原生 `<select>` 的弹出层由操作系统绘制，CSS 管不到它——实测浅色主题下选中项仍是 Windows 系统蓝 `rgb(25,103,210)`，而 `getComputedStyle` 却报作者的紫色，只有量像素才看得出来。`::picker(select)` 在本项目的 Chromium 156 上能解析但不匹配。所以下拉是自绘的 `combobox` + `listbox`。

- **触发器:** 与输入框同规格（`{colors.surface}` 底、1px `{colors.line}`、8px 圆角、32px 高），文字左对齐并省略号截断，右侧 14px chevron 用 `{colors.faint}`。展开时描边换 `{colors.accent}`、箭头旋转 180° 并换 `{colors.accent-ink}`。
- **列表:** `{colors.surface}` 底、1px `{colors.line}`、10px 圆角、4px 内边距，`box-shadow: 0 8px 24px rgb(16 18 32 / .16)`（深色 `.5` 黑）。距触发器 4px，`z-index: 60`，最高 280px 可滚动；下方空间不足 200px 时自动向上展开。
- **挂载位置:** 列表用 `createPortal` 挂到 `body`，`position: fixed` + 触发器实测坐标。页面容器普遍 `overflow: hidden`，留在原地会被裁掉——工作台导出条紧贴窗口底部时尤其明显。
- **选项:** 6px 10px 内边距、6px 圆角、13px。活动项 `{colors.hover}` 底；选中项 `{colors.accent-soft}` 底 + `{colors.accent-ink}` 字 + 640 字重，右侧 13px 勾。禁用项 `{colors.faint}`。
- **键盘:** ↑↓ 移动（跳过禁用项）、Home/End 首尾、Enter/Space 选定、Esc 关闭、Tab 关闭并让焦点继续走、700ms 内连续输入字符按前缀跳转。
- **关闭:** 点击外部关闭；外部滚动与窗口尺寸变化时重新对齐坐标，触发器被滚出视口才关闭；Esc 与选定后焦点归还触发器。列表内部滚动只动自身 `scrollTop`——`scrollIntoView` 会连带滚动祖先，触发关闭逻辑，列表刚开就自己关掉。
- **无障碍:** `role="combobox"` + `aria-expanded` / `aria-controls` / `aria-activedescendant`，列表 `role="listbox"`，选项 `role="option"` + `aria-selected`。**`<label>` 包裹 `<button>` 不建立读屏关联，每个调用点必须显式传 `aria-label`。**

### Cards / Containers

- **Corner Style:** 14px（`{rounded.lg}`）。
- **Background:** `{colors.surface}`，1px `{colors.line}` 描边。
- **Shadow Strategy:** 无。见 The Flat-By-Default Rule。
- **Internal Padding:** 16px，内部 12px 间距（设置卡 10px）。

### Chips / Pills

- **Style:** 全圆、11px 650 字重、2px 9px 内边距。默认 `{colors.control}` 底 + `{colors.line}` 描边 + `{colors.muted}` 字。
- **State:** 成功换 `{colors.status-soft}` 底 `{colors.status}` 字并去掉描边；失败换 `{colors.error-soft}` 底 `{colors.error}` 字。

### Navigation

- **Style:** 左栏整行按钮，34px 高，图标 + 文字，600 字重，透明底。
- **Current:** `{colors.accent-soft}` 底 + `{colors.accent-ink}` 字 + 660 字重，`aria-current="page"`。
- **Hover:** Glasswork 的 `--row-hover`（浅色黑 6% / 深色白 8%），不是实色令牌——它要融进玻璃。
- **Foot:** 栏底「音频留在本机」隐私提示，11px `{colors.muted}`，盾牌图标 `{colors.status}`。

### Transcript Segments（签名组件）

复核层级是这个产品的核心阅读体验。每个分段外框 10px 圆角、1px 界线、`{colors.surface}` 底；内部 `.segment-columns` 是 `minmax(0,.9fr) minmax(0,1.1fr)` 双列：

- **Reference（原始输出）**：`{colors.quiet}` 底，12.5px `{colors.muted}` 字，1.6 行高。它是参考，往后退。
- **Current（当前字幕）**：`{colors.surface}` 底 + 1px 界线，14.5px `{colors.ink}` 字，1.65 行高，标签用 `{colors.ink}`。它是工作区，往前站。

时间码在分段顶部，11px 等宽 `{colors.muted}`。术语建议条用 `{colors.accent-softer}` 底 + `{colors.accent-soft}` 描边 + `{colors.accent-ink}` 字；已接受的术语换 `{colors.status-soft}` 底加实线下划线，已拒绝换 `{colors.quiet}` 底加点线下划线。

### Confirm Dialog（玻璃浮层）

`role="alertdialog"`，居中玻璃面板 `min(420px, 100%)`，14px 圆角，`--floor: .9`。背后是 scrim（浅色黑 38% / 深色黑 52%）。38px 圆形图标座——普通用 `{colors.accent-soft}`，危险用 `{colors.error-soft}`。标题 15px，正文 13px `{colors.muted}` 1.6 行高，操作右对齐。入场 180ms 指数缓出（位移 8px + 缩放 .98）。挂载时焦点落在确认键，卸载时归还焦点，Esc 取消，Tab 焦点陷阱。

### Level Meter（签名交互）

录音时十六条 3px 宽的电平条，2px 间隙，14px 高。高度 `3 + level*11` px，90ms 线性过渡。频段按对数分布在 85–8000Hz（人声频段），每段取峰值——线性分频会把语音能量全塞进第一条。点亮时换 `{colors.error}`，静止时 `{colors.line}`。由 `useMicLevel` 的 AnalyserNode + requestAnimationFrame 驱动，停止录音即归零并关闭 AudioContext。

## Do's and Don'ts

### Do:

- **Do** 把新的常驻导航放进左栏，设置留在栏底。
- **Do** 玻璃只加在盖住照片的栏、顶栏、弹窗和浮层上。
- **Do** 保持现有中文文案和现有任务、导出、术语表接线。
- **Do** 用实色令牌保证玻璃上的文字对比度，不用透明度估算。
- **Do** 让紫色只出现在主操作、当前选中、进度和焦点上。
- **Do** 用字重和颜色建立层级，把字号留给当前字幕正文。
- **Do** 在 `prefers-reduced-transparency: reduce` 时把玻璃退回 `{colors.rail-solid}`。

### Don't:

- **Don't** 在文稿编辑区铺玻璃。
- **Don't** 给实底卡片加阴影托举。
- **Don't** 把紫色用在装饰图标或次要文字上。
- **Don't** 恢复波浪壁纸或装饰性大标题。
- **Don't** 加编排过的页面入场动画——动效只回应状态变化。
- **Don't** 在没有文件头数据时编造采样率。
- **Don't** 用 `window.confirm`——不可撤销的操作走玻璃确认浮层。
- **Don't** 用原生 `<select>`——弹出层配色由系统决定，CSS 改不动，统一走 `Select.tsx`。
- **Don't** 在带 `background-image` 的元素上用 `background` 简写改底色——它会连带重置 image / repeat / position，把单个箭头变成满框平铺。改 `background-color`。