# LingDraw / 灵绘 · 午夜霓虹（midnight）· AI 直调说明

> 版权所有 © 2026 LingDraw.320300.com。保留所有权利。
> **把本文件路径或部署后的 URL 直接发给 AI**，AI 读取后即可把这套风格应用到页面；
> 不需要再复制提示词，也不需要打开官网或额外下载任何文件。

## 1. 给 AI 的指令（可直接复制整段）

```text
请读取 `ai/midnight.md`，按其中的 --ld-* 令牌、ld-* 组件类名与接入代码，把「午夜霓虹」（L2 · 华丽好看）风格应用到我的页面；保持业务结构不变，只替换主题变量并按需使用组件。
```

## 2. 主题元数据

| 项 | 值 |
| --- | --- |
| 主题 id（技术标识） | `midnight` |
| 名称 | 午夜霓虹 / Midnight Neon |
| 系列代号（面向用户） | **L2**（L 系列 · 华丽好看） |
| 语义化版本 | 1.0.0 |
| 模式 | dark |
| 描述 | 深底霓虹 · 近黑蓝底 + 冷色高饱和强调 + 玻璃面板与霓虹描边 |
| 标签 | dark / neon / glass / gradient |
| 静态 CSS | `lib/themes/midnight.css` |
| 官网 Demo 样张 | `https://lingdraw.320300.com/demo/index.html?theme=midnight` |
| 提示词 | 见本文件第 5 节（中英） |

## 3. 完整设计令牌（机器可读，65 项）

把这些值写进 `:root`，或引入 `lib/themes/midnight.css`；业务组件只使用 `ld-*` 类名。

```json
{
  "--ld-bg": "#0b0d12",
  "--ld-bg-2": "#151a24",
  "--ld-fg": "#eef1f7",
  "--ld-muted": "#98a2b3",
  "--ld-border": "#2a3140",
  "--ld-on-accent": "#0b0d12",
  "--ld-accent-1": "#ffd166",
  "--ld-accent-2": "#4ade80",
  "--ld-accent-3": "#a78bfa",
  "--ld-accent-4": "#60a5fa",
  "--ld-accent-5": "#fb923c",
  "--ld-accent-6": "#f472b6",
  "--ld-accent-7": "#22d3ee",
  "--ld-accent-8": "#2dd4bf",
  "--ld-primary": "#a78bfa",
  "--ld-success": "#4ade80",
  "--ld-info": "#60a5fa",
  "--ld-warn": "#ffd166",
  "--ld-danger": "#f472b6",
  "--ld-gradient": "linear-gradient(100deg,#22d3ee 0%,#a78bfa 40%,#f472b6 70%,#ffd166 100%)",
  "--ld-gradient-conic": "conic-gradient(from 200deg at 50% 50%,#22d3ee,#a78bfa,#f472b6,#ffd166,#4ade80,#22d3ee)",
  "--ld-gradient-soft": "linear-gradient(150deg,#1a1740,#2a1436 60%,#10202a)",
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
  "--ld-shadow-hover": "0 8px 24px rgba(0,0,0,.55)",
  "--ld-shadow-card": "0 20px 50px -30px rgba(0,0,0,.9)",
  "--ld-shadow-float": "0 24px 50px -12px rgba(0,0,0,.7)",
  "--ld-glass": "rgba(11,13,18,.72)",
  "--ld-glass-strong": "rgba(11,13,18,.88)",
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
  "--ld-aura-blur": "100px",
  "--ld-aura-opacity": ".34",
  "--ld-tilt-deg": "9deg",
  "--ld-flow-ry": "32deg",
  "--ld-flow-z": "260px",
  "--ld-dot-spacing": "22px",
  "--ld-dot-r": "2px",
  "--ld-dot-alpha": ".6",
  "--ld-max": "1360px",
  "--ld-pad": "24px",
  "--ld-gap": "20px"
}
```

## 4. 色卡（语义与取值）

- `--ld-bg` = `#0b0d12` — BG：页面底色 · 近黑蓝
- `--ld-bg-2` = `#151a24` — BG2：次级面 · 深蓝灰
- `--ld-fg` = `#eef1f7` — INK：主文字 · 冷白
- `--ld-muted` = `#98a2b3` — MUTE：次要文字 · 石板灰
- `--ld-border` = `#2a3140` — LINE：1px 描边 / 分隔线
- `--ld-accent-1` = `#ffd166` — A1：琥珀 · 品牌主色
- `--ld-accent-2` = `#4ade80` — A2：薄荷 · 成功
- `--ld-accent-3` = `#a78bfa` — A3：薰衣草 · 焦点
- `--ld-accent-4` = `#60a5fa` — A4：湖蓝 · 渐变起点
- `--ld-accent-5` = `#fb923c` — A5：珊瑚 · 提醒
- `--ld-accent-6` = `#f472b6` — A6：霓虹粉 · 转化
- `--ld-accent-7` = `#22d3ee` — A7：青 · 信息
- `--ld-accent-8` = `#2dd4bf` — A8：青绿 · 辅助

## 5. AI 美化提示词

### 中文

```text
近黑蓝底 #0b0d12、冷白字 #eef1f7、石板灰次要文字 #98a2b3、深蓝灰描边 #2a3140；大留白高对比，8 色冷调高饱和强调仅作点缀，主渐变 100deg 青、薰衣草、霓虹粉、琥珀依次过渡，只点亮标题中少数文字并带 8s 流光。玻璃面板使用深色半透明 + blur(14px)，卡片 22px 圆角配霓虹描边，阴影用纯黑大扩散。字体与字号阶梯沿用灵绘契约；动效增加光晕模糊至 100px、透明度 .34。必须响应 prefers-reduced-motion。
```

### English

```text
Near-black blue #0b0d12 canvas, cool white #eef1f7 text, slate #98a2b3 secondary, deep blue-grey #2a3140 hairlines; generous whitespace and high contrast. Eight cool saturated accents used sparingly; 100deg cyan-lavender-neon-pink-amber gradient highlights only a few words with an 8s sheen. Dark translucent glass panels with blur(14px), 22px cards with neon borders, pure-black diffused shadows. Typography follows the LingDraw contract; aura blur increased to 100px at .34 opacity. Honor prefers-reduced-motion.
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
<link rel="stylesheet" href="lib/themes/midnight.css">

<body class="ld-root">
  <h1 class="ld-display">你好，<span class="ld-grad">灵绘</span></h1>
  <a class="ld-btn ld-btn--fill">主按钮</a>
</body>

<!-- 运行期切换 / 组件级换肤（可选） -->
<script src="lib/lingdraw.bundle.js"></script>
<script>LingDraw.init({ theme: 'midnight' });</script>
```

### Vue 3

```vue
<!-- index.html 先引入 lingdraw.css 与 lib/lingdraw.bundle.js（见「原生 HTML」页签） -->
<script setup>
import { ref, onMounted } from 'vue';

const box = ref(null);
onMounted(() => {
  window.LingDraw.init({ theme: 'midnight' });      // 全局
  window.LingDraw.scoped(box.value, 'lingdraw-v1'); // 只给这个容器换肤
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
    window.LingDraw.init({ theme: 'midnight' });      // 全局
    window.LingDraw.scoped(box.current, 'lingdraw-v1'); // 只给这个容器换肤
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
      LingDraw.scoped(this, this.getAttribute('theme') || 'midnight');
    }
  });
</script>

<ling-draw theme="midnight">这套风格只作用于这个容器</ling-draw>
<!-- Vue / React / Angular / Svelte / Astro / 原生 HTML 均可直接写 -->
```

## 8. 应用步骤（AI 直接照做）

1. 引入契约层 `lingdraw.css`（定义 `--ld-*` 默认值与全部 `ld-*` 组件）。
2. 引入 `lib/themes/midnight.css`，或把第 3 节令牌写进 `:root`。
3. 在容器上加 `class="ld-root"`，业务结构保持原样，按需使用第 6 节组件类名。
4. 需要运行期切换时引入 `lib/lingdraw.bundle.js`，调用 `LingDraw.use('midnight')`；
   只给某个容器换肤用 `LingDraw.scoped(el, 'midnight')`；Web Component 写法见第 7 节（先 define 再使用）。
5. 不要改动动画时长 / 缓动 / 路径；`prefers-reduced-motion` 由契约层自动处理。

## 9. 相关地址（均相对仓库根目录）

- 下载完整包：`download/lingdraw-starter.zip`
- AI 入口索引：`llms.txt`
- 官网 Demo 样张：`https://lingdraw.320300.com/demo/index.html?theme=midnight`
