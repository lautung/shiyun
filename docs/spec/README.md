# 规格索引

本文件是**导航索引**，不承载规格——规格以 `docs/spec/` 下各文件为准。
一行一份：文件名、它管什么、什么时候读它。

| 文件 | 管什么 | 什么时候读 |
|---|---|---|
| [`acceptance.md`](./acceptance.md) | 三档制（构建硬门 / 人工门 / 记录项）与六组硬门阈值 | 加断言、改阈值，或不确定「这条规则该进哪一档」时 |
| [`color-dark-print.md`](./color-dark-print.md) | 暗色 token 取值、打印排版、「打印必须全文」不变式 | 动配色、动 `@media print`、或改 `.endnotes` 可见性时 |
| [`content-growth.md`](./content-growth.md) | 加第 21 首诗的九步流程与校验分层（zod / gates:content / gates:render） | 新增或修改诗、诗人、字体子集时 |
| [`home-list.md`](./home-list.md) | 首页与诗单页的发现路径、level 分带与行组件两个变体 | 改首页、诗单、level 分带或行内字段时 |
| [`licensing.md`](./licensing.md) | 代码 / 自建内容 / 字体 / 音频四套许可口径与页脚署名文案 | 改页脚、署名、字体许可或音频授权时 |
| [`method-page.md`](./method-page.md) | 方法页《怎么读中国诗》的五节结构与术语封顶 | 改方法页内容或结构时 |
| [`no-script-policy.md`](./no-script-policy.md) | 零客户端脚本政策、`:target` 往返契约、脚本准入三问与记账义务 | 要引入任何 `<script>`，或改深读跳转 / 尾注可见性时 |
| [`poem-page.md`](./poem-page.md) | 单诗页三层对照结构、字格宽与朱红只两处 | 改诗页结构、字格宽或朱红用法时 |
| [`roadmap.md`](./roadmap.md) | 第二语种的进入条件（数据门 + 供给门）、预算与顺序 | 要开新语种，或问「什么时候做繁体 / 西语」时 |
| [`site-delivery.md`](./site-delivery.md) | 结构化数据、OG 卡片 39 张与 sitemap | 改 meta、JSON-LD、OG 图或 sitemap 时 |
| [`site-identity.md`](./site-identity.md) | 站名锁形、域名、`<title>` / description 模板与 base URL 唯一真源 | 改站名、域名、title 模板或 OG 锁形时 |
| [`terminology.md`](./terminology.md) | 30 条定译与 20 首诗题固定译名 | 写译文，或拿不准术语 / 诗题译法时 |
| [`toolchain.md`](./toolchain.md) | 工具链版本地板与四层门禁（engine-strict / engines / lockfile / gates:content） | 升级依赖，或改 Node / npm / Vike 版本时 |
| [`writing-spec.md`](./writing-spec.md) | 译文与注释写作规范：忠实素体、零音译、四级阶梯、字数上限 | 写或审 `en` 讲解时 |

架构决策记录在 [`../adr/`](../adr/)（当前一份：[`0001-vike-html-only.md`](../adr/0001-vike-html-only.md)）。

`docs/` 下的相对链接由 `npm run gates:docs` 守着——移动、重命名、删除规格文件后跑一次，死链会被指出来。
