# LingDraw / 灵绘 · 灵绘-初版（lingdraw-v1）· AI 直调说明

> 版权所有 © 2026 LingDraw.320300.com。保留所有权利。
> **把本文件路径或部署后的 URL 直接发给 AI**，AI 读取后即可把这套风格应用到页面；
> 不需要再复制提示词，也不需要打开官网或额外下载任何文件。

## 1. 给 AI 的指令（可直接复制整段）

```text
请读取 `ai/lingdraw-v1.md`，按其中的 --ld-* 令牌、ld-* 组件类名与接入代码，把「灵绘-初版」（L1 · 华丽好看）风格应用到我的页面；保持业务结构不变，只替换主题变量并按需使用组件。
```

## 2. 主题元数据

| 项 | 值 |
| --- | --- |
| 主题 id（技术标识） | `lingdraw-v1` |
| 名称 | 灵绘-初版 / LingDraw Origin |
| 系列代号（面向用户） | **L1**（L 系列 · 华丽好看） |
| 语义化版本 | 1.0.0 |
| 模式 | light |
| 描述 | 白底明艳 · 纯白高对比 + 8 色点缀 + 渐变只点亮标题里的几个字 |
| 标签 | light / high-contrast / gradient / glass / 3d |
| 静态 CSS | `lib/themes/lingdraw-v1.css` |
| 官网 Demo 样张 | `https://lingdraw.320300.com/demo/index.html?theme=lingdraw-v1` |
| 提示词 | 见本文件第 5 节（中英） |

## 3. 完整设计令牌（机器可读，65 项）

把这些值写进 `:root`，或引入 `lib/themes/lingdraw-v1.css`；业务组件只使用 `ld-*` 类名。

```json
{
  "--ld-bg": "#ffffff",
  "--ld-bg-2": "#f6f6f3",
  "--ld-fg": "#0f1115",
  "--ld-muted": "#5f6470",
  "--ld-border": "#e7e7e2",
  "--ld-on-accent": "#ffffff",
  "--ld-accent-1": "#f2b21b",
  "--ld-accent-2": "#2fcf5a",
  "--ld-accent-3": "#7b5cff",
  "--ld-accent-4": "#2f6bff",
  "--ld-accent-5": "#ff6a2b",
  "--ld-accent-6": "#ff3e9a",
  "--ld-accent-7": "#12b8e9",
  "--ld-accent-8": "#12b886",
  "--ld-primary": "#7b5cff",
  "--ld-success": "#2fcf5a",
  "--ld-info": "#2f6bff",
  "--ld-warn": "#f2b21b",
  "--ld-danger": "#ff3e9a",
  "--ld-gradient": "linear-gradient(100deg,#2f6bff 0%,#7b5cff 35%,#ff3e9a 65%,#f2b21b 100%)",
  "--ld-gradient-conic": "conic-gradient(from 200deg at 50% 50%,#2f6bff,#7b5cff,#ff3e9a,#f2b21b,#2fcf5a,#2f6bff)",
  "--ld-gradient-soft": "linear-gradient(150deg,#f1ecff,#ffe9f3 60%,#fff6dc)",
  "--ld-font-zh": "\"PingFang SC\",\"Hiragino Sans GB\",\"Noto Sans SC\",\"Microsoft YaHei\",system-ui,sans-serif",
  "--ld-font-mono": "\"JetBrains Mono\",ui-monospace,\"SF Mono\",Menlo,Consolas,monospace",
  "--ld-font-serif": "\"Instrument Serif\",Georgia,\"Times New Roman\",serif",
  "--ld-font-pixel": "\"Silkscreen\",\"JetBrains Mono\",monospace",
  "--ld-fs-hero": "clamp(38px,5vw,78px)",
  "--ld-fs-h2": "clamp(34px,4.4vw,64px)",
  "--ld-fs-body": "18px",
  "--ld-ls-tight": "-.03em",
  "--ld-ls-mono": ".12em",
  "--ld-r-pill": "999px",
  "--ld-r-sm": "8px",
  "--ld-r-md": "12px",
  "--ld-r-lg": "22px",
  "--ld-r-xl": "28px",
  "--ld-shadow-hover": "0 8px 20px rgba(15,17,21,.08)",
  "--ld-shadow-card": "0 20px 40px -30px rgba(15,17,21,.25)",
  "--ld-shadow-float": "0 20px 40px -10px rgba(15,17,21,.18)",
  "--ld-glass": "rgba(255,255,255,.72)",
  "--ld-glass-strong": "rgba(255,255,255,.88)",
  "--ld-blur": "blur(14px)",
  "--ld-d-fast": ".2s",
  "--ld-d-mid": ".3s",
  "--ld-d-card": ".55s",
  "--ld-d-flow": ".8s",
  "--ld-d-reveal": ".9s",
  "--ld-d-sheen": "8s",
  "--ld-d-aura": "24s",
  "--ld-d-pulse": "1.8s",
  "--ld-d-bob": "3s",
  "--ld-e-out": "cubic-bezier(.2,.7,.2,1)",
  "--ld-e-flow": "cubic-bezier(.2,.8,.2,1)",
  "--ld-e-pop": "cubic-bezier(.2,.9,.25,1.2)",
  "--ld-aura-blur": "90px",
  "--ld-aura-opacity": ".28",
  "--ld-tilt-deg": "9deg",
  "--ld-flow-ry": "32deg",
  "--ld-flow-z": "260px",
  "--ld-dot-spacing": "22px",
  "--ld-dot-r": "2px",
  "--ld-dot-alpha": ".55",
  "--ld-max": "1360px",
  "--ld-pad": "24px",
  "--ld-gap": "20px"
}
```

## 4. 色卡（语义与取值）

- `--ld-bg` = `#ffffff` — BG：页面底色 · 纯白
- `--ld-bg-2` = `#f6f6f3` — BG2：次级面 · 微暖浅灰
- `--ld-fg` = `#0f1115` — INK：主文字 · 近黑带蓝
- `--ld-muted` = `#5f6470` — MUTE：次要文字 · 冷灰
- `--ld-border` = `#e7e7e2` — LINE：1px 描边 / 分隔线
- `--ld-accent-1` = `#f2b21b` — A1：黄 · 品牌主色
- `--ld-accent-2` = `#2fcf5a` — A2：绿 · 成功 / 增长
- `--ld-accent-3` = `#7b5cff` — A3：紫 · 焦点 / 链接
- `--ld-accent-4` = `#2f6bff` — A4：蓝 · 渐变起点
- `--ld-accent-5` = `#ff6a2b` — A5：橙 · 复盘 / 提醒
- `--ld-accent-6` = `#ff3e9a` — A6：粉 · 转化
- `--ld-accent-7` = `#12b8e9` — A7：青 · 状态提醒
- `--ld-accent-8` = `#12b886` — A8：墨绿 · 辅助

## 5. AI 美化提示词

### 中文

```text
纯白底 #ffffff、近黑字 #0f1115、极浅描边 #e7e7e2，高对比大留白；8 色强调仅作点缀（约 8%），主渐变 100deg 蓝、紫、粉、黄依次过渡，只用于标题中的少数文字并带 8s 流光。中文系统字体栈，标题 800 字重 / -.03em / 1.06 行高；JetBrains Mono 11px 大写字距 .12em 作标签；Instrument Serif 仅用于价格。药丸按钮 999px、卡片 22px + 1px 描边、顶栏 blur(14px) 毛玻璃、极淡投影、内容最大宽 1360px。动效：conic 光晕 blur(90px) 24s 旋转、canvas 彩色点阵、±9deg 鼠标倾斜、3D cover flow、.9s 滚动进场。禁用框架 / 图标库 / emoji 主视觉 / 中文 Web Font / 满屏渐变；必须响应 prefers-reduced-motion。
```

### English

```text
Pure white #ffffff canvas, near-black #0f1115 text, hairline #e7e7e2 borders, generous whitespace. Eight accent colors used sparingly (~8%); the 100deg blue-violet-pink-yellow gradient highlights only a few words in headings with an 8s sheen. Chinese system font stack, headings at weight 800 / -.03em / 1.06 line-height; JetBrains Mono 11px uppercase labels at .12em tracking; Instrument Serif for prices only. 999px pill buttons, 22px cards with 1px borders, blur(14px) glass header, very soft shadows, 1360px max width. Motion: conic aura blur(90px) spinning 24s, canvas dot field, +/-9deg tilt, 3D cover flow, .9s scroll reveal. No frameworks, icon libraries, emoji as hero, Chinese webfonts or full-bleed gradients; honor prefers-reduced-motion.
```

## 6. 可用组件类名（来自 lingdraw.css 契约层）

```text
ld-aura
ld-badge
ld-bob
ld-btn
ld-btn--fill
ld-btn--ghost
ld-btn--gradient
ld-btn--lg
ld-btn--primary
ld-btn--sm
ld-card
ld-card--accent
ld-card--hover
ld-chip
ld-code
ld-display
ld-divider
ld-dots
ld-eyebrow
ld-flow
ld-flow-nav
ld-glass
ld-grad
ld-grid
ld-grid--2
ld-grid--3
ld-grid--4
ld-h2
ld-mascot
ld-mono
ld-muted
ld-pixel
ld-progress
ld-pulse
ld-reveal
ld-root
ld-row
ld-section
ld-serif
ld-slab
ld-tag
ld-tagline
ld-tilt
ld-top
ld-wrap
ld-zh
```

## 7. 四种接入方式（与官网样张页「使用说明」同源）

### 原生 HTML

```html
<link rel="stylesheet" href="lingdraw.css">
<link rel="stylesheet" href="lib/themes/lingdraw-v1.css">

<body class="ld-root">
  <h1 class="ld-display">你好，<span class="ld-grad">灵绘</span></h1>
  <a class="ld-btn ld-btn--fill">主按钮</a>
</body>

<!-- 运行期切换 / 组件级换肤（可选） -->
<script src="lib/lingdraw.bundle.js"></script>
<script>LingDraw.init({ theme: 'lingdraw-v1' });</script>
```

### Vue 3

```vue
<!-- index.html 先引入 lingdraw.css 与 lib/lingdraw.bundle.js（见「原生 HTML」页签） -->
<script setup>
import { ref, onMounted } from 'vue';

const box = ref(null);
onMounted(() => {
  window.LingDraw.init({ theme: 'lingdraw-v1' });      // 全局
  window.LingDraw.scoped(box.value, 'midnight'); // 只给这个容器换肤
});
</script>

<template>
  <div ref="box" class="ld-root">
    <h1 class="ld-display">你好，<span class="ld-grad">灵绘</span></h1>
  </div>
</template>
```

### React

```jsx
// index.html 先引入 lingdraw.css 与 lib/lingdraw.bundle.js（见「原生 HTML」页签）
import { useEffect, useRef } from 'react';

export default function App() {
  const box = useRef(null);
  useEffect(() => {
    window.LingDraw.init({ theme: 'lingdraw-v1' });      // 全局
    window.LingDraw.scoped(box.current, 'midnight'); // 只给这个容器换肤
  }, []);
  return (
    <div ref={box} className="ld-root">
      <h1 className="ld-display">你好，<span className="ld-grad">灵绘</span></h1>
    </div>
  );
}
```

### Web Component

```html
<link rel="stylesheet" href="lingdraw.css">
<script src="lib/lingdraw.bundle.js"></script>
<script>
  customElements.define('ling-draw', class extends HTMLElement {
    connectedCallback() {
      this.classList.add('ld-root');
      LingDraw.scoped(this, this.getAttribute('theme') || 'lingdraw-v1');
    }
  });
</script>

<ling-draw theme="lingdraw-v1">这套风格只作用于这个容器</ling-draw>
<!-- Vue / React / Angular / Svelte / Astro / 原生 HTML 均可直接写 -->
```

## 8. 应用步骤（AI 直接照做）

1. 引入契约层 `lingdraw.css`（定义 `--ld-*` 默认值与全部 `ld-*` 组件）。
2. 引入 `lib/themes/lingdraw-v1.css`，或把第 3 节令牌写进 `:root`。
3. 在容器上加 `class="ld-root"`，业务结构保持原样，按需使用第 6 节组件类名。
4. 需要运行期切换时引入 `lib/lingdraw.bundle.js`，调用 `LingDraw.use('lingdraw-v1')`；
   只给某个容器换肤用 `LingDraw.scoped(el, 'lingdraw-v1')`；Web Component 写法见第 7 节（先 define 再使用）。
5. 不要改动动画时长 / 缓动 / 路径；`prefers-reduced-motion` 由契约层自动处理。

## 9. 相关地址（均相对仓库根目录）

- 下载完整包：`download/lingdraw-starter.zip`
- AI 入口索引：`llms.txt`
- 官网 Demo 样张：`https://lingdraw.320300.com/demo/index.html?theme=lingdraw-v1`
