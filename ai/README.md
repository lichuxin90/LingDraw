# AI 直调文件

> 版权所有 © 2026 LingDraw.320300.com。保留所有权利。

| 主题 | 系列代号 | AI 直调地址 |
| --- | --- | --- |
| 灵绘-初版 | L1（华丽好看） | `ai/lingdraw-v1.md` |
| 午夜霓虹 | L2（华丽好看） | `ai/midnight.md` |

## 怎么用

1. 把 `ai/<id>.md` 的完整 URL 直接发给 AI：官网 `https://lingdraw.320300.com/ai/<id>.md`，或本仓库 Raw 地址 `https://raw.githubusercontent.com/lichuxin90/LingDraw/main/ai/<id>.md`。
2. AI 读取后即可拿到 65 项令牌、色卡、中英提示词、组件清单与四端接入代码，直接应用。
3. 不需要复制提示词，不需要打开官网；`llms.txt`（仓库根）给 AI 一个总入口。
4. 官网 Demo 样张页 `https://lingdraw.320300.com/demo/index.html?theme=<id>` 的「说明与使用方式」区有「复制地址」按钮，复制得到的就是完整 URL。

维护约定：本目录第 7 节接入代码与 `catalog.json` 的 `ai.integration` 同源。仓库副本按仓库布局适配（bundle 位于 `lib/`，Demo 链接为官网绝对地址）；官网分发版以官网 `ai/` 目录为准。