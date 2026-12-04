# 内容增长：加一首诗的流程与校验

本文件定**第 21 首诗怎么进来**：几步、每步谁做、校验落在哪一层、失败了往哪修。字段怎么设计归 [`poem-page.md`](./poem-page.md) 与 #6，译文怎么写归 [`writing-spec.md`](./writing-spec.md)，合格线归 [`acceptance.md`](./acceptance.md)。本文件只管「增长这条路」。

- **适用**：一次性搭好，之后每加一首诗照走。
- **一句话立场**：**加一首诗不该改代码，但必须经过三道检查**——结构（schema）、跨文件（脚本）、成品（dist 断言）。三道的分工按「谁能最快报错」切，不按「哪个文件放得下」切。
- **前提**：GitHub Actions 在 PR 与 `main` 推送时运行同一套本地门禁，`main` 检查通过后自动部署；无 pre-commit hook、无内容后台。YAML 手改是唯一入口。

---

## 1 三层校验的分工

| 层 | 位置 | 查什么 | 什么时候跑 | 失败代价 |
|---|---|---|---|---|
| **结构** | `src/content/schema.ts` 与 `src/lib/content.ts`（zod） | 单文件内的字段与不变量：拼音与去标点字数 1:1、`translation` 行数 = 展平行数、`anchor` 区间不越行界、`themes ⊆ 词表`、`form: ci` 必有 `ciPattern`、`metaDescription` ≤ 155 字符 | `npm run build` 免费跑；也是 `gates` 的第一步 | 秒级，报错定位到文件与字段 |
| **跨文件** | `scripts/gates/content.mjs` | schema 表达不了的：**字体子集覆盖**（读 woff2 cmap）、术语表命中（#7 守卫 B）、诗题命中定译表附录 A、`id` 命中正本（#7 守卫 E）、`en` 讲解必填、内容文件无域名字面量、**工具链版本自检**（[`toolchain.md`](./toolchain.md) §4.1） | `npm run gates` | 秒级，纯文本＋一次 woff2 读取 |
| **成品** | `scripts/gates/render.mjs` | 对 `dist/` 断言：诗单行数与编号连续、首页行数、尾注条数 = `annotations.length`、`<title>` 后缀、内部链接零 4xx | `npm run gates`（`build` 之后） | 秒级，但必须先构建 |

**为什么这样切**：schema 在 `npm run build` 的 Vike 预渲染流程里免费跑、天然带行号，单文件结构没有理由放到外面；字体覆盖要读二进制、术语与定译表要跨三个文件，塞进 zod 会把 schema 写成脚本（#7 守卫 A/D/E 本来就是跨文件的）。**同一条规则只在一层实现**，两层都写就会漂移。

**唯一强制点**是 `npm run gates`，三层串行、先失败先修（成本近乎零）：

```json
{
  "scripts": {
    "fonts": "node scripts/font-charset.mjs && npm run fonts:subset",
    "gates": "npm run gates:content && npm run build && npm run gates:render",
    "deploy": "npm run gates && npm run pages:ensure && wrangler pages deploy dist --project-name=shiyun --branch=main"
  }
}
```

- **不装 pre-commit hook**：会被绕过，且在 Windows 下易失同步（换行符、`.git/hooks` 不随仓库走）。
- **GitHub Actions 复用本地命令**：PR 与推送运行 `npm run check`、`npm test`、`npm run gates` 和依赖安全审计；`main` 检查通过后由独立任务部署到 Cloudflare Pages（Direct Upload）。本地仍是同一套门禁，不存在第二套规则。
- **Lighthouse 等人工/重型测量不进入常规 PR 流水线**：保留在首版与改版节点（[`acceptance.md`](./acceptance.md) §2）。

---

## 2 「加一首诗」的步骤清单

九步，两个角色：**人（选题与撰写）**、**脚本**。

| # | 谁 | 动作 | 命令 / 落点 |
|---|---|---|---|
| 1 | 人 | **选题**：原诗公版；`form` 能落进现有枚举（`wujue`/`qijue`/`wulv`/`qilv`/`gushi`/`yuefu`/`ci`）；至少命中词表里一个既有主题 | — |
| 2 | 脚本 | **生成骨架**：正本与 `en` 讲解两份空文件，字段齐、值空 | `npm run new:poem -- --slug=<标题拼音>` |
| 3 | 人 | **填正本**：原文（中文全角标点）、字级带调拼音 1:1、`form`、`difficulty` 四维原始分、`themes` | `src/content/poems/<slug>.yaml` |
| 4 | 人 | **填讲解**：`title`、行级意译 1:1、5–8 条注释（四类 `kind`）、`context`、`furtherReading` | `src/content/poem-content/en/<slug>.yaml` |
| 5 | 人 | **新诗人**（仅当引入新诗人）：正本 + `en` 简介两份 | `src/content/poets/<slug>.yaml`、`poet-content/en/<slug>.yaml` |
| 6 | 脚本 | **重切字体**（仅当第 3 步出现子集外字）：抽字表 → `pyftsubset` → 缺字断言 | `npm run fonts` |
| 7 | 脚本 | **校验**：三层全绿；A 组 8 条硬门、B 组渲染断言、C 组 i18n 断言一并过 | `npm run gates` |
| 8 | 人 | **双签**：中文母语签「字义 / 典故 / 语境」，英语母语签「英文自然度与 #9 四条禁止」；逐首勾选落 issue | 承 [`acceptance.md`](./acceptance.md) §4 第 3 项 |
| 9 | 人 | **提交**：一首一提交 | `feat: 新增《X》` |

第 6 步的现实约束：源字体 `NotoSerifSC[wght].ttf`（25 MB）**不进仓库**，进仓库的是 `woff2` 产物。所以别人 clone 后不跑 `npm run fonts` 也能构建，只有加新诗缺字才需要——缺的那次会由第 7 步报出来，不是让人凭记忆防。

多语种之后第 4 步按语种重复（[`roadmap.md`](./roadmap.md) §7.2），第 5 步同样按语种重复；第 8 步的签署人从「英语母语」换成「目标语母语」。

---

## 3 失败策略

**原则：报错要给出「修哪个文件」或「跑哪条命令」，二者必居其一。** 自动修复一律不做——内容错了机器改不对。

| 现象 | 谁报 | 怎么修 |
|---|---|---|
| 拼音字数与原文不齐 | schema | 改数据。**不提供自动对齐**：拼音是人工录入，猜一个补上比留空更坏 |
| `translation` 行数不齐 | schema | 改讲解。允许合并句意，但不许少行（#9 一行对一行） |
| `anchor` 越行界 / `start ≥ end` | schema | 改区间 |
| `themes` 含词表外 id | schema | 改标签，或走 §6 的主题变更（三处联动） |
| **字体缺字** | `gates:content` | 报出缺的字符 → 跑 `npm run fonts`（≈1 分钟）→ 体积复核（超 5% 按 [`acceptance.md`](./acceptance.md) §6.3 记账）→ 重跑 gates |
| 诗题未命中定译表 | `gates:content` | 改题或改表，**只能改一处**（表是唯一真源） |
| `en` 讲解缺失（正本已有） | `gates:content` | 补讲解。这是 #6 规则 7，不是「尚未翻译」 |
| 悬空讲解（`id` 不命中正本） | `gates:content` | 删文件或改正本 `slug` |
| 新诗人缺 `en` 简介 | `gates:render` 间接报 | 表面上不是错（该语种诗人页不生成），但诗页指向诗人页会变成 4xx，被「内部链接零 4xx」兜住——所以**诗人简介事实上是必填的** |
| 内容文件写了绝对域名 | `gates:content` | 移除域名字面量；页面地址由 Vike 页面上下文与站点配置统一派生（[`site-identity.md`](./site-identity.md)） |
| 首页 / 诗单行数断言不过 | `gates:render` | 见 §4：这两条断言的计数真源是「已发布数」，不是 20 |

---

## 4 对本套规格的连带修正（加诗会顶到的地方）

「20」这个数字写在多处硬门里，加第 21 首会让它们误报。**计数一律改为引用真源，不写常数**：

| 位置 | 原断言 | 改为 |
|---|---|---|
| [`acceptance.md`](./acceptance.md) §3 B | 诗单恰 20 行，编号 `01`–`20` | 诗单行数 = `poem-content/en/*` 篇数，编号 `01`–`NN` 连续、按 `level` 升序 |
| [`acceptance.md`](./acceptance.md) §3 B | 首页恰 5 行，首行 `jing-ye-si` | 首页 = 按 level 序的前 5 首（Level 1 不足 5 首时取实际数）；首行仍是 `jing-ye-si`，因为它是全站最小号 |
| [`acceptance.md`](./acceptance.md) §4 第 3 项 | 20 首双签 | 已发布数全签，逐首累加 |

首版发布时「已发布数 = 20」，所以这个修正**不改变首版的任何判决**；它只保证第 21 首进来时断言仍然说的是真话。

---

## 5 骨架生成器

`npm run new:poem -- --slug=<拼音>` 只做四件事：

1. 按 #7 的目录建 `poems/<slug>.yaml` 与 `poem-content/en/<slug>.yaml` 两份骨架（字段齐、值空，`slug` 取自参数与文件名一致）。
2. 若 `poets/` 里没有该诗人，提示「需先建诗人」（不代建，因为诗人正本含朝代与生卒，不能猜）。
3. 打印本次要人工填的清单：拼音、难度四维、主题、5–8 条注、双签。
4. 立刻跑一次 `npm run gates`，让人看到**预期中的失败**（空值必挂）——这不是噪音，是「还剩几步」的计数器。

**不做**：不生成拼音、不猜难度分、不预填主题、不交互式提问。猜错的内容比空值难发现，空值一定会被三道检查拦住。

---

## 6 增长的边界

- **主题词表冻结在 10 个**（`moon`/`wine`/`parting`/`landscape`/`frontier`/`homesickness`/`seasons`/`history`/`longing`/`labor`）。`themes` **不渲染给读者**（[#18](https://github.com/lautung/shiyun/issues/18) 结论：不建主题索引页，单诗页也不出 chip），所以它是**写作期的覆盖清单**，不是导航标签。新增一个主题是**两处联动**：`src/data/themes.yaml` 与下面这行覆盖核对——首 20 首须覆盖月 / 山水 / 离别 / 思乡 / 边塞 / 咏史 / 时序 / 农事各至少一首。双语标签不再需要：`themes` 不出现在任何页面，`src/i18n/terms/<lang>.yaml` 里没有它的位置。摩擦变小了，但**加标签的纪律不变**——词表是覆盖核对的刻度，不是分类的自由度。
- **诗人不设白名单**：`poets/` 是数据不是配置，随诗增长。唯一约束是 `slug` 全局唯一（#6 规则 4）。
- **40 首是复核触发器，不是硬门**：到 40 首时重估三件事——字体子集是否仍在「不重复汉字 ≤ 1500」护栏内（#2）、诗单是否要分页或搜索（#13 的复核阈值）、主题索引是否成立（#18）。没有自动动作，写在这里是为了让「下次重开地图」有触发条件。
- **主题索引的复核触发条件**（#18）：**任一主题 ≥ 5 首，或总诗数 ≥ 40，先到者为准**；两项都不沾就不建。到点重估的是「索引页这一形态」，不是「主题词表」——词表冻结在 10 个，与索引页无关。
- **投稿不在射程**：地图 Out of scope 已排除社区与投稿，本文件只写自有内容。若将来开投稿，入站授权按 [`licensing.md`](./licensing.md) §3.4，届时是**重画地图**级别的事，不在增长流程里预留通道。

---

## 7 不做什么

- **不做内容后台 / CMS**：20–50 首规模，YAML 手改 + schema 报错已经比任何后台快。
- **不做自动翻译、不做自动注生成**：注释是编辑产品不是数据（#5 的结论），机器算词义范围算不出「月」照亮的是什么。
- **不做 pre-commit hook**：见 §1；GitHub Actions 只编排既有命令，不另立内容规则。
- **不做「校验可跳过」的开关**：`gates` 没有 `--force`。真需要绕过时，改规格，别加参数。
- **不在加诗流程里重跑 Lighthouse**：性能是布局与字体的事，加一首诗不改布局；它留在首版与改版节点。

---

## 8 移交

- **实现会话**：`scripts/new-poem.mjs`、`scripts/gates/content.mjs`、`scripts/gates/render.mjs`、`scripts/font-charset.mjs`（承 #2），四个 `npm run` 入口（`fonts` / `gates` / `deploy` / `new:poem`）；`src/content/schema.ts` 与 `src/lib/content.ts` 承载 §1 结构层的全部规则。
- **→ [`acceptance.md`](./acceptance.md)**：§4 的三条计数断言已按本文件改写；`acceptance.md` 不再出现「恰 20」这类常数。
- **→ #18 主题索引**：**结论是不建索引页**（触发条件见 §6）。加诗只多出 `furtherReading` 那几条手写互链，不产生任何索引页文案；`themes` 仍然逐首填，因为它要过 §2 第 1 步的选题条件与 §6 的覆盖核对。
- **→ [`site-delivery.md`](./site-delivery.md)**：sitemap、JSON-LD 与 OG 卡片都按「已发布页数」生成，加诗自动覆盖（OG 每首一张内容卡），无需改配置。
- **→ [#17 第二批语种](https://github.com/lautung/shiyun/issues/17)**：进入条件、顺序与成本归 [`roadmap.md`](./roadmap.md)。落地形态是「加一种语言即把本文件第 4 步重复一遍」：加一首诗 = 1 份正本 + N 份讲解 + N 次双签（`roadmap.md` §7.2）；语种进入条件不因增长而变。
