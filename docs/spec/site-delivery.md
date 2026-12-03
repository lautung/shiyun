# 页面交付物：结构化数据、OG 图与 sitemap

本文件定每页**面向机器与分享**交付什么：`<head>` 里放什么、JSON-LD 说什么、分享出去长什么样、爬虫拿到什么。文案怎么写归 [`site-identity.md`](./site-identity.md) 与 [`writing-spec.md`](./writing-spec.md)，页面怎么摆归各页规格，本文件只管「机器的入口」。

- **适用**：`src/layouts/Base.astro` 的 `<head>`、结构化数据组件、`astro.config.mjs`（sitemap）、`public/robots.txt`、`scripts/og.mjs`、`scripts/gates/seo.mjs`。
- **一句话立场**：这三件事服务三个不同的读者，**只有一处有回报**——分享卡片决定有没有人点；结构化数据与 sitemap 只要求「不撒谎、够用即止」。
- **来源**：决策票 [#19](https://github.com/lautung/shiyun/issues/19)，两轮 grilling 逐条采纳。技术事实核于 2026-11-30：`@astrojs/sitemap` 源码、schema.org 类型页、Google Search Central 文档、`satori` / `@resvg/resvg-wasm` / `astro-og-canvas` 版本与依赖、Ahrefs 与 Limy.AI 的 `llms.txt` 访问日志口径。

---

## 1 优先级：三件事不是同一件事

| 交付物 | 服务的读者 | 有没有回报 | 本文件的投入上限 |
|---|---|---|---|
| **OG 卡片** | 社交平台的预览抓取器（X / Slack / 微信） | **有**：读者分享一次就是一次曝光，卡片是唯一门面 | 不设上限，只受 200 KB 与零人工约束 |
| **结构化数据** | Google 的富媒体解析器、语言模型 | 无：20 页新站拿不到富媒体曝光 | 语义正确即停，不为富媒体改说法 |
| **sitemap / robots** | 搜索引擎的索引器 | 间接：不漏页、不送 404 | 覆盖 100% 即停，不做优先级、不做 lastmod 调优 |

三条由此推出的取舍，后面各节都按它判：

1. **不为让工具开心而写不准确的话。** 卡片上的每个字都要能站住；JSON-LD 里每个值都要真。
2. **加一首诗的第九步（[`content-growth.md`](./content-growth.md)）不能多出人工动作。** 凡是要手绘、手排、手填的东西，都会在第 21 首破功。
3. **卡片是设计物，不是数据物。** 它允许和页面版式不一样（页面竖排诗题在右，卡片竖排汉字在右，同一符号）；但**不允许出现页面上没有的事实**。

---

## 2 每页 `<head>` 的交付清单

全站共用一套，由 `Base.astro` 拼装，页面只传参数。`<title>` 与 description 的模板已在 [`site-identity.md`](./site-identity.md) §4 定死，此处只列其余项。

| 项 | 值 | 说明 |
|---|---|---|
| `canonical` | 每页恰 1 条，绝对地址 | `new URL(Astro.url.pathname, Astro.site)`，带尾斜杠 |
| `og:type` | `website`（首页）/ `article`（诗页、诗人页、方法页）| OG 协议只有这两类够用 |
| `og:url` | 等于 canonical | 每页恰 1 条 |
| `og:title` | 等于 `<title>` | 不另写一套 |
| `og:description` | 等于 meta description | 单诗页走兜底模板（§4 同 #11） |
| `og:image` | 该页卡片，绝对地址 | 见 §4 |
| `og:image:width` / `:height` | `1200` / `630` | 预声明尺寸，避免抓取器回源量图 |
| `og:image:alt` | 卡片上的可见文字转述 | 与 `alt` 同一份真源，不写「分享图」这类空话 |
| `og:site_name` | `Shiyun`（`SITE_NAME`） | 不是完整锁形——锁形已在卡片上 |
| `og:locale` | `en_US` | OG 用下划线格式；`inLanguage` 用 `en`，两者不混 |
| `twitter:card` | `summary_large_image` | 无 `twitter:site`（本站无账号） |
| `twitter:image` | 等于 `og:image` | — |
| `hreflang` | **语种 = 1 时 0 条** | 承 [`acceptance.md`](./acceptance.md) §3 C 第 4 条 |
| `<meta name="robots">` | **不写** | 全站默认可索引；404 靠状态码（§5） |

- **不写 `og:image:type`**：只有一款 PNG，声明它只增加一处会漂的重复。
- **不写 `twitter:title` / `twitter:description`**：X 会回落到 OG，写了就有两个真源。
- 卡片地址一律由 `Astro.site` 派生（承 [`site-identity.md`](./site-identity.md) §3 的单一真源），模板里不出现域名字面量。

---

## 3 结构化数据

### 3.1 一块 `@graph`，实体之间用 `@id` 串

每页**一个** `<script type="application/ld+json">`，形状固定：

```json
{ "@context": "https://schema.org", "@graph": [ /* 1 个主实体，0–1 个被引用实体 */ ] }
```

- `@id` 一律是**绝对 URL**，由 canonical 派生；不写片段 id 之外的私有命名。
- 三个固定 `@id`：站点 `https://shiyun.lautung.com/#website`、诗单页 `/en/poems/`、诗人页 `/en/poets/<slug>/`。其他实体用内联对象，不给 `@id`（它不需要被别处引用）。
- **每页只发自己那一个实体**，不发全站公共块。39 页重复同一块 `Organization` 是 39 倍的噪声，换不到任何展示；品牌名不承担获客（#11），机器侧同样。

### 3.2 五个页面对应的实体

| 页面 | `@type` | 字段 |
|---|---|---|
| 首页 | `WebSite` | `@id` = `#website`；`name` = 完整锁形；`url` = `/en/`；`inLanguage` = `en`；`description` = hero 副句 |
| 诗单 | `CollectionPage` | `@id` = `/en/poems/`；`name` = `All 20 Poems`（随已发布数改写）；`url`；`inLanguage` = `en`；`isPartOf` → `#website` |
| 单诗页 | `CreativeWork` | `name` = 英文诗题；`alternateName` = 汉字诗题；`url`；`inLanguage` = `en`；`author` = 诗人；`contributor` = `Shiyun contributors`；`translationOfWork` = 内联原作（见 §3.3）；`isPartOf` → `/en/poems/`；`image` = 该页 OG 图 |
| 诗人页 | `Person` | `@id` = 该页 canonical；`name`；`description` = 该诗人简介首段（≤ 60 词）；`url` |
| 方法页 | `Article` | `headline`；`image` = 该页 OG 图；`datePublished`；`author` = `Organization: Shiyun contributors`；`inLanguage` = `en`；`mainEntityOfPage` = canonical |

### 3.3 三处不许撒谎

**（一）`inLanguage` 说的是这张页交付什么，不是原作用什么语言。**

诗页主体是英文译文与英文注释，所以顶层 `inLanguage: "en"`；原作在 `translationOfWork` 里，用 **`lzh`**（ISO 639-3 *Literary Chinese*，是合法 BCP 47 子标签）。不写 `zh-Hant`——那是**繁体字形**，不是文言；不写 `zh`——那是宏语言，指现代汉语。

```json
"translationOfWork": {
  "@type": "CreativeWork",
  "name": "静夜思",
  "inLanguage": "lzh",
  "author": { "@type": "Person", "name": "Li Bai" }
}
```

原诗没有独立页面，所以这里**内联**而不是给 `@id`——内联是诚实的，编一个不存在的 URL 才是撒谎。（`translationOfWork` 的取值类型是 `CreativeWork`，不是语言码；这是本文件最容易写错的一处。）

**（二）`author` 只给诗人，译者走 `contributor`。**

`author` 只有一格，塞两个主体就等于说「这首诗是 Shiyun contributors 写的」。译文与注释确实是我们写的，用 `contributor: { "@type": "Organization", "name": "Shiyun contributors" }` 表达，与 [`licensing.md`](./licensing.md) §3.1 的署名口径同一字符串。

**（三）日期只有一个常量，且不写 `dateModified`。**

`datePublished` 取 `src/config/site.ts` 的 `SITE_PUBLISHED`（首版发布日，形如 `2026-12-01`），**全站同一个值**，与技术栈无关、与构建时间无关。**不写 `dateModified`**：唯一能填的是构建时间，那等于每天对 Google 说「这个站天天在变」，是纯粹的谎。与页脚年份冻结（[`licensing.md`](./licensing.md) §4）同一条脾气。

### 3.4 为什么不用 `Article`、不用 `ProfilePage`

- **schema.org 没有 `Poem`**（`schema.org/Poem` 是 404）。最贴切的容器是 `CreativeWork`（「一首诗是一个作品」）。
- Google 的 Rich Results 支持列表共 25 项，`Article` 在列，**`CreativeWork` 与 `LearningResource` 都不在**。所以诗页选 `CreativeWork` 的代价是「Rich Results Test 会说未检测到富媒体」——一条**可预期、且被 [`acceptance.md`](./acceptance.md) §4 明文豁免**的 warning，换语义正确，值。
- 诗人页同理不套 `ProfilePage`：那是「某人的资料主页」（要求 `mainEntity` 为一人），诗人页是**介绍一位古人的页面**，套上去是为了拿富媒体而改说法。
- 方法页用 `Article` 是**真的文章**（一篇 1,200–1,600 词的教学长文），不是将就；它也是全站唯一有资格谈富媒体的一页，所以 `headline` / `image` / `datePublished` 三个推荐项填满——**推荐项缺失产生的 warning 性质不同**，那是「你自己没填」，不能再记进豁免。

---

## 4 OG 卡片

### 4.1 覆盖与两种卡

| 卡型 | 覆盖 | 张数（首版） | 内容 |
|---|---|---|---|
| **内容卡** | 单诗页 | 20 | 英文诗题（大字）＋ 诗人 ＋ 竖列汉字题（朱红）＋ 底部锁形 |
| **身份卡** | 首页、诗单、方法页、诗人页 | 3 ＋ 16 | 锁形 ＋ 页面名 ＋ 一行说明；**无汉字、无朱红** |

- **只有诗值得一张自己的卡**：诗人页 16 张若都做成内容卡，只会得到 16 张「只有名字不同」的图，套模板比套模板更明显。身份卡把「站」与「诗」在分享层就分开。
- 张数随已发布数走（加一首诗自动多一张），**不写常数**（承 [`content-growth.md`](./content-growth.md)）。

### 4.2 路径与命名

图**镜像页面路径**，只把 `/en/` 换成 `/og/`，页面的尾斜杠变成 `.png`：

| 页面 | 卡片 |
|---|---|
| `/en/poems/jing-ye-si/` | `/og/en/poems/jing-ye-si.png` |
| `/en/poets/li-bai/` | `/og/en/poets/li-bai.png` |
| `/en/` | `/og/en/index.png` |
| `/en/poems/` | `/og/en/poems.png` |
| `/en/how-to-read/` | `/og/en/how-to-read.png` |

- 镜像而非另立命名，是为了「看 URL 就知道哪张图」，且第二语种上线时自动扩一列（[`roadmap.md`](./roadmap.md) §7.3）。
- 文件名只用 slug，**不带调号、不带汉字**（承 #11 §5）。

### 4.3 版式（数值可微调，不得越过硬规则）

画布 **1200×630**，纸色底（与站点背景同色系），无边框、无阴影、无水印。

**内容卡**

```
┌──────────────────────────────────────────────┐
│                                              │
│  Quiet Night Thoughts            静           │
│                                  夜           │
│  Li Bai                          思           │
│                                              │
│  ─────────────────────────────────────       │
│  Shiyun · Chinese Poems, Line by Line        │
└──────────────────────────────────────────────┘
```

| 元素 | 规格 | 硬规则 |
|---|---|---|
| 英文诗题 | 衬线，64–76px，最多 2 行，超长降字号不截断 | **不改短诗题**（#11 §4 同一决定） |
| 诗人 | 28px，次级灰 | 只有名字，不带朝代与生卒年 |
| 竖列汉字题 | 72px，朱红 `#a3352a`，居右，逐字纵向排列 | **逐字堆叠实现，不用 `writing-mode`**——渲染器对竖排支持不保证 |
| 锁形 | 20px，底部一行，与上元素用一条细线分隔 | 完整锁形，不截半（#11 §1） |

**身份卡**：锁形居中（36px）＋ 页面名（56px）＋ 一行说明（22px，次级灰）。首页的页面名用锁形本身，不重复。

- **卡片上不放首行译文**：译文长度不定（≤14 词 × 20 首差异大），且把诗的第一句提前交给分享者，反而降低点击。
- **不放诗的全部汉字**：只放诗题。全诗上卡会把字体子集从 60 字推到 700 字，且信息密度与手机缩略图不匹配。

### 4.4 生成方式

在 `astro:build:done` 钩子里跑 `scripts/og.mjs`，**构建期生成、产物只进 `dist/`、不提交仓库**：

1. `satori` 把一段 JSX/HTML 模板渲染成 SVG（纯 JS + WASM，无原生二进制；当前版支持 woff2，也支持 ttf/otf）。
2. `@resvg/resvg-wasm` 把 SVG 光栅化为 PNG。
3. 写出 `dist/og/**`，并断言尺寸与字节（§6）。

**三条否掉的路线，理由都是「会在这个仓库的环境里出事」**：

| 否掉 | 为什么 |
|---|---|
| `@resvg/resvg-js` | 原生 `.node` 把构建绑死在一个平台：lockfile 写死该平台包，换一台机器 clone 后 `npm ci` 缺包；且 Rollup 打包 `.node` 会直接报错（构建在本机跑，见 [`toolchain.md`](./toolchain.md) §3，没有构建容器） |
| `sharp` | 同为原生预编译；本站使用 Cloudflare Pages Direct Upload，构建期原生依赖还会增加跨平台安装风险 |
| `astro-og-canvas` | 版式固定（标题 / 描述 / 底图），做不了竖列汉字题与朱红，本文件的卡片它一张也出不来 |

- **字体只嵌出图需要的子集**：`assets/og/serif-cn-subset.ttf`（汉字按已发布诗题收集，首版 ≤ 80 字）与英文 `Source Serif 4` 的 ttf。**进仓库**——它是构建的输入，不是产物（#16 的口径：源字体不进仓库、构建输入同理要进，否则 clone 后不能构建）。
- 出图**不联网**：不拉 Google Fonts，不调外部服务。
- 幂等：同一份数据两次构建得到同一张图（不嵌时间戳、不嵌随机数）。

### 4.5 与字节预算的关系

OG 图**不被浏览器加载**，只被抓取器取，因此**不进 [`acceptance.md`](./acceptance.md) §3 D 的 320 KB 首访预算**。它自己的门是 §6 的 1200×630 与 ≤ 200 KB。

---

## 5 sitemap 与 robots

### 5.1 sitemap

用官方 `@astrojs/sitemap`，配置**只有三行**：

```js
sitemap({ filter: (page) => !/\/404\/?$/.test(page) })
```

- **不传 `i18n` 选项**。三条理由叠在一起：① 集成**只认自己这个选项**，从不读 `astro.config` 的 `i18n`；② 单语种时源码里 `if (links.length <= 1) return undefined`——它本来就不生成 alternates；③ `i18n: false` **不是合法值**，会抛错后被 catch 成一条 warn，结果是**整个 sitemap 静默不生成**，比配错更难发现。
- **第二语种上线也不传**：alternates 的可选实现有两处（sitemap 的 `<xhtml:link>` 与 HTML 的 `hreflang`），只留 HTML 那一处，保持单一真源（承 #14 §3 F 的断言）。
- `filter` **只排除 `/404`**：39 个 200 页全收（首页 1 ＋ 诗单 1 ＋ 诗页 20 ＋ 诗人页 16 ＋ 方法页 1）。`/` 是 `_redirects` 的 301 源，本就不在页面清单里，不需要排除。
- 产物是 `sitemap-index.xml` ＋ `sitemap-0.xml`；**robots 指向 index**，不指向分片。
- **不写 `lastmod`**：唯一的真值是文件修改时间，它随每次构建变化，等于「全站天天更新」的假信号。

### 5.2 robots.txt

`public/robots.txt`，全文只有三行：

```
User-agent: *
Allow: /

Sitemap: https://shiyun.lautung.com/sitemap-index.xml
```

三处刻意的省略：

- **不写任何 AI 抓取 token**（`Google-Extended` / `GPTBot` / `ClaudeBot` 等）。`llms.txt` 的第三方日志口径显示其采用率极低（被访问到的 3.8 万份里仅 3% 收到过请求，具名 AI 检索机器人占 1.1%），禁抓 token 同样拦不住真正的抓取者——而 [`licensing.md`](./licensing.md) §2 的立场是「让想用的人不必来问」，写了反而把「欢迎引用」的信号改成了「请别来」。
- **不写注释**。robots 的注释没人读，却最容易被解读成许可限制，与 §2 的红线（表达偏好可以、暗示限制不行）撞车，也与页脚那行 CC 声明重复。
- **不加 `llms.txt`**。它对 AI 客户端没有强制力、采用率极低，而每加一份站点级文件就要在「加一首诗」的流程里多维护一次。做一个没人读的摘要，只是给 [#16](https://github.com/lautung/shiyun/issues/16) 的九步加第十步。

### 5.3 404

`not_found_handling: 404-page` 已返回**真 404 状态码**（承 #3），Google 不会索引它，因此：

- **不加 `<meta name="robots" content="noindex">`**——重复保险会让人以为状态码不可靠；
- **不进 sitemap**（§5.1 的 `filter`）。

---

## 6 校验（并入 `scripts/gates/seo.mjs`）

承 [`acceptance.md`](./acceptance.md) §3 F 的六条，本文件只补它没说到位的四类断言：

| # | 断言 | 阈值 | 失败修法 |
|---|---|---|---|
| S1 | 每页 JSON-LD 可解析，`@type` 在 `{WebSite, CollectionPage, CreativeWork, Person, Article}` 内 | 0 例外 | 修生成器 |
| S2 | 诗页 `translationOfWork.inLanguage === "lzh"`，顶层 `inLanguage === "en"` | 全通过 | 修生成器 |
| S3 | 每页恰一张卡片，路径符合 §4.2 镜像规则，1200×630，≤ 200 KB | 0 例外 | 重出图；超字节先降 PNG 位数再降字号 |
| S4 | sitemap 的 URL 集合 = dist 中 200 页集合，且不含 `/404` | 完全相等 | 修 `filter` |
| S5 | 全站 `hreflang` 条数 = 0（语种 = 1） | 精确 0 | 删模板条件渲染 |
| S6 | `robots.txt` 含 `Sitemap:` 且指向 `sitemap-index.xml`；不含任何 `Disallow` | 精确 | 改文件 |

- 断言读的是**构建产物**（`dist/`），不是模板源码——模板对、产物错，是最常见的失败形态。
- S1 的白名单是**收口**，不是建议：`LearningResource` 这类「看起来更贴切」的类型不在表里，因为 Google 不支持它（§3.4），加进去只会让「我们用了什么」失去讨论锚点。

---

## 7 不做什么

- **不为富媒体结果改语义**：诗不写成 `Article`，诗人不套 `ProfilePage`。
- **不做 `lastmod`、不做 sitemap 优先级、不做 HTML 里的 `<meta name="robots">`**：三者都是「调优」，而本站的索引问题是「有没有人搜到」，不是「爬得多勤」。
- **不做 `llms.txt`**，理由见 §5.2。
- **不做逐首手绘卡片**，也不做卡片 A/B。
- **不在卡片上放首行译文、全诗汉字、二维码、站点 URL 文字**。
- **不引原生二进制依赖**（`sharp` / `resvg-js`）：理由见 §4.4。
- **不给 404 加 `noindex`**，不做「友好 404 推荐位」。

---

## 8 移交

**实现会话要写的**

- `src/layouts/Base.astro`：§2 的 12 项 `<head>`，参数从页面传入，域名只经 `Astro.site`。
- 结构化数据：一个组件，按页面类型取 §3.2 的实体；`@id` 由 canonical 拼。
- `src/config/site.ts`：新增 `SITE_PUBLISHED`（首版发布日）、`OG_IMAGE_WIDTH` / `OG_IMAGE_HEIGHT` 两个常量。
- `astro.config.mjs`：`sitemap({ filter })`，不传 `i18n`。
- `public/robots.txt`：§5.2 三行。
- `scripts/og.mjs`：satori → `@resvg/resvg-wasm`，两条模板（内容卡 / 身份卡），字体从 `assets/og/` 读。
- `scripts/gates/seo.mjs`：§6 的 S1–S6 ＋ `acceptance.md` §3 F 的六条。
- `assets/og/`：两款字体的 ttf 子集（汉字按首批 20 个诗题收集）。

**改了别处的话**

- [`acceptance.md`](./acceptance.md) §3 F 的 `@type` 白名单与 §4 第 4 项的口径（本票已改）。
- [`site-identity.md`](./site-identity.md) §8 的「结构化数据、OG 图、sitemap 细节 → #19」已指向本文件。
- [`licensing.md`](./licensing.md) §2 / §8 的「`robots.txt` 措辞归 #19」已指向 §5.2。

**留给后面的**

- **Astro 与 Node 版本锁定**：**已由 [`toolchain.md`](./toolchain.md) 销账**（Astro 7.4.13、Node ≥22.23.4、四层硬约束）。本文件的 `sitemap({ filter })` 与「不传 `i18n`」结论不变，只是现在有了版本前提：`@astrojs/sitemap@3.7.6` 跟着 Astro 7.4 走。
- **第二语种上线**：§5.1 的「也不传 `i18n`」与 §4.2 的路径镜像会自动扩列，无需改本文件；`hreflang` 归 [`roadmap.md`](./roadmap.md) §7.3。
