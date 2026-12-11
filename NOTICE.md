# NOTICE · 原创与许可声明

LingDraw / 灵绘 是独立的原创多主题样式库。
版权所有 © 2026 LingDraw.320300.com。保留所有权利。

## 1. 本仓库内容（MIT + 附加署名条款）

- `lingdraw.css`（契约层：变量、组件、keyframes）
- `lingdraw.js` / `lingdraw.motion.js`（运行时与动效引擎源码）
- `lib/lingdraw.all.css` / `lib/lingdraw.bundle.js` / `lib/themes/*.css`（编译产物）
- `themes/<id>/theme.json`（主题源数据）
- `ai/*.md`、`llms.txt`、`catalog.json`、`examples/*`、`download/lingdraw-starter.zip`

以上均为 LingDraw 原创实现，按 [LICENSE](LICENSE)（**MIT + 附加署名条款**）授权，
可自由用于商业与开源项目，但必须遵守三条强制署名条件：

1. **版权头保留**：任何副本、修改版、衍生作品必须完整保留源码与编译产物顶部的版权头
   （名称「LingDraw / 灵绘」+ 域名「LingDraw.320300.com」），不得删除、遮蔽、截断或改写。
2. **衍生署名**：衍生作品须在 README、关于页或文档中显著注明
   「基于 LingDraw / 灵绘（LingDraw.320300.com）」。
3. **自动终止**：违反任一条件，许可授予的权利自动终止，须立即停止使用与分发；
   恢复使用须重新取得版权人书面许可。

注意：附加条款使本许可不再是 OSI 认证的标准 MIT（仍可免费商用与修改）。
官网：<https://lingdraw.320300.com>。

## 2. 原创自制主题样式

全部主题（含 `lingdraw-v1`「灵绘-初版」、`midnight`「午夜霓虹」）均为
**LingDraw 原创自制主题样式**：配色、字体选择、动效参数、设计令牌、组件类名、
组织结构、中英提示词与展示内容全部自主设计，
不参考、不依赖、不分发任何第三方站点的样式代码或视觉资源。

- 每套主题只是一组 `--ld-*` 变量取值，加由它生成的 `lib/themes/<id>.css`；
- 组件统一 `ld-` 前缀，与任何外部样式表的类名体系相互独立；
- LingDraw 本身零运行时依赖，不 `import` 任何框架。

## 3. 字体

- 西文字体经 Google Fonts 加载（Instrument Serif / JetBrains Mono / Silkscreen），
  按各自字体许可使用；中文完全走系统字体栈，不请求中文 Web Font。
  离线或加载失败时自动回退系统字体。
- 本仓库不携带任何第三方图片素材，全部视觉由 CSS / Canvas 实时渲染；
  `docs/` 内截图均为官网实际运行页面的实拍。

## 4. 命名与品牌

灵绘风格样式正式问世，首个主题定名 **「灵绘-初版」**（id `lingdraw-v1`，英文名
LingDraw Origin），第二套为「午夜霓虹」（id `midnight`，英文名 Midnight Neon）。
全部主题均为自制主题样式，不依赖任何外部样式来源。