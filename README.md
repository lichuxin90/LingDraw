# LingDraw / 灵绘

> 零依赖的多主题 CSS 契约库：业务代码只依赖 `--ld-*` 变量与 `ld-*` 组件类名，
> 一套风格就是一组 JSON 令牌。换肤不改一行业务代码，同一页面可并存多套风格。

- **官网（在线展示与下载）**：<https://lingdraw.320300.com>
- **风格库画廊**：<https://lingdraw.320300.com/demo/index.html>
- **使用指南**：<https://lingdraw.320300.com/guide.html>
- **开箱即用包**：<https://lingdraw.320300.com/download/lingdraw-starter.zip>（仓库内同款：[download/lingdraw-starter.zip](download/lingdraw-starter.zip)）
- **AI 直调入口**：[llms.txt](llms.txt) · [ai/lingdraw-v1.md](ai/lingdraw-v1.md) · [ai/midnight.md](ai/midnight.md)

版权所有 © 2026 LingDraw.320300.com。许可为 **MIT + 附加署名条款**（见下文与 [LICENSE](LICENSE)）。

## 界面展示

以下截图全部来自官网实际运行页面，视觉由 CSS / Canvas 实时渲染，不依赖任何图片素材。

### 官网首页 · 灵绘-初版（L1）

纯白高对比，渐变只点亮标题里的几个字，8 个强调色只占约 8% 的画面。

![官网首页 · 灵绘-初版](docs/home.jpg)

### 风格详情页 · 午夜霓虹（L2）

近黑蓝底 + 冷色高饱和强调，玻璃面板与霓虹描边，组件契约与 L1 完全一致。

![风格详情页 · 午夜霓虹](docs/style-dark.jpg)

### 风格库画廊 · 午夜霓虹（L2）

同页多风格并存：每个预览容器用 `LingDraw.scoped()` 局部注入令牌，互不污染。

![风格库画廊 · 午夜霓虹](docs/demo-dark.jpg)

### 移动端 · 390px 视口

契约层自带响应式栅格与减弱动效适配，移动端无横向溢出。

![移动端展示](docs/mobile.jpg)

## 特性

- **零依赖、零构建**：不 import 任何框架，原生 HTML、Vue、React、Web Component 直接调用。
- **契约与主题分离**：65 个 `--ld-*` 设计令牌 + `ld-*` 组件类名构成契约层；主题只是令牌取值。
- **三种接入方式**：静态单主题 CSS、单文件全主题 CSS（`data-ld-theme` 切换）、JS 运行时（`use()` / `scoped()`）。
- **同页多主题**：`LingDraw.scoped(el, id)` 只给指定容器换肤，返回 `restore()` 一键还原。
- **内置动效引擎**：`data-ld-*` 属性驱动入场揭示、3D 倾斜、封面流、点阵背景；尊重 `prefers-reduced-motion`。
- **安全嵌入**：不做全局 reset，只有 `.ld-root` 后代受影响；类名全部带 `ld-` 前缀，不占用通用名。
- **AI 友好**：每套主题附带中英提示词与单个 md 直调文档，把地址发给 AI 即可整站套用。
- **SSR 兼容**：无 `document` 环境下 `tokens()` / `list()` / `css()` / `prompt()` 照常可用。

## 快速开始

### 方式一 · 构建期静态引入（最简单）

```html
<link rel="stylesheet" href="lingdraw.css">
<link rel="stylesheet" href="lib/themes/lingdraw-v1.css">
<body class="ld-root">
  <h1 class="ld-display">你好，<span class="ld-grad">灵绘</span></h1>
  <button class="ld-btn ld-btn--primary">主按钮</button>
</body>
```

### 方式二 · 单文件全主题，属性切换

```html
<link rel="stylesheet" href="lib/lingdraw.all.css">
<html data-ld-theme="midnight">
```

改 `data-ld-theme` 的值即换肤，可挂在任意容器上实现局部主题。

### 方式三 · JS 运行时（全局 / 局部 / 取令牌）

```html
<script src="lib/lingdraw.bundle.js"></script>
<script>
  LingDraw.init({ theme: 'lingdraw-v1' });   // 初始化并启动动效
  LingDraw.use('midnight');                  // 全局切换
  const restore = LingDraw.scoped(el, 'midnight'); // 只给 el 换肤
  LingDraw.tokens('midnight');               // 取令牌对象
  LingDraw.css('midnight');                  // 生成可粘贴的静态 CSS
</script>
```

最小可运行示例：[examples/demo-minimal.html](examples/demo-minimal.html)（双击即可打开）。

## 主题

| 代号 | id | 名称 | 英文名 | 模式 | 说明 |
| --- | --- | --- | --- | --- | --- |
| L1 | `lingdraw-v1` | 灵绘-初版 | LingDraw Origin | light | 白底明艳 · 纯白高对比 + 8 色点缀 + 渐变只点亮标题里的几个字 |
| L2 | `midnight` | 午夜霓虹 | Midnight Neon | dark | 深底霓虹 · 近黑蓝底 + 冷色高饱和强调 + 玻璃面板与霓虹描边 |

系列规则：L 系列 = 华丽好看（视觉表现型）；D 系列 = 简洁主题版（简约实用型）。
代号按系列内递增（L1 / L2 / L3…、D1 / D2 / D3…），主题 id 是技术标识，不用代号命名。
机器可读目录见 [catalog.json](catalog.json)。

## 目录结构

```
LingDraw/
├── lingdraw.css              契约层源码（--ld-* 默认值 + ld-* 组件 + keyframes）
├── lingdraw.js               主题运行时源码（UMD，含事件与 SSR 兼容）
├── lingdraw.motion.js        动效引擎源码（data-ld-* 属性驱动）
├── lib/
│   ├── lingdraw.bundle.js    编译产物：运行时 + 动效 + 全部主题数据
│   ├── lingdraw.all.css      编译产物：契约 + 全部主题（data-ld-theme 切换）
│   └── themes/               编译产物：各主题静态 CSS
├── themes/<id>/theme.json    主题源数据（令牌、字体、动效参数、提示词）
├── ai/                       AI 直调文档（每主题一个 md）
├── catalog.json              机器可读风格目录
├── llms.txt                  AI 入口索引
├── examples/demo-minimal.html 最小示例
├── download/lingdraw-starter.zip 开箱即用包（与官网下载同款）
└── docs/                     官网实拍截图
```

编译产物与源码同仓提交：克隆后无需任何构建步骤即可直接使用 `lib/` 与根目录契约层。

## 许可 · MIT + 附加署名条款

本项目按 [LICENSE](LICENSE)（MIT 全文 + 附加署名条款）授权，可自由用于商业与开源项目，
但必须遵守三条强制条件：

1. **版权头保留**：任何副本、修改版、衍生作品必须完整保留源码与编译产物顶部的版权头
   （名称「LingDraw / 灵绘」+ 域名「LingDraw.320300.com」），不得删除、遮蔽、截断或改写。
2. **衍生署名**：衍生作品须在 README、关于页或文档中显著注明
   「基于 LingDraw / 灵绘（LingDraw.320300.com）」。
3. **自动终止**：违反任一条件，许可授予的权利自动终止，须立即停止使用与分发；
   恢复使用须重新取得版权人书面许可。

注意：附加条款使本许可不再是 OSI 认证的标准 MIT（仍可免费商用与修改）。
完整声明见 [NOTICE.md](NOTICE.md)。