# 站点对外身份：站名、域名与文案骨架

本文件定站点的**对外身份**：站名与锁形、hero 文案、域名与 base URL、`<title>` / meta description 模板、品牌与汉字和声调的关系。

- **适用**：`src/lib/site.ts` 的 `site`、`src/i18n/ui/en.yaml`、`pages/+Layout.tsx` 与 `pages/+Head.tsx` 的 `<head>`、全部页面模板。
- **一句话立场**：**品牌名不承担获客**（读者搜的是诗人和诗题，不是站名），所以站名永远带着一句可读的描述出现，描述是身份的一部分，不是装饰。

---

## 1. 站名与锁形

品牌名 **`Shiyun`**（拼音，无调号），中文名 **`诗韵`**。

名字的两处已知缺陷，不回避：

- 英语读者读不出来，会念成「希云」；
- 搜 `Shiyun` 撞到的是一位同名的双语主播／中医师，不是诗词；中文圈还有读音相近的老站「搜韵」。

结论：**站名永不单独出现**。完整锁形固定为

```
Shiyun · Chinese Poems, Line by Line
```

`Chinese Poems, Line by Line` 是**身份的一部分**：不可改写、不可截半（不是 `Poems, Line by Line`，也不是 `Chinese Poetry, Explained`）。

### 锁形分级

| 场景 | 形态 |
|---|---|
| 页头 header | `Shiyun` ＋ 旁置小号 `诗韵` |
| 页脚 | 完整锁形 ＋ 一行许可与署名（见 #15） |
| OG 图 | 完整锁形 |
| 首页 `<title>` | 完整锁形 |
| 单诗页 / 其他页 `<title>` | 仅 `Shiyun`（长尾不复述，见 §4） |

- `Shiyun` 的写法固定：首字母大写，永不 `SHIYUN`、永不 `shiyun`（域名除外）、永不缩写。
- 页头**不挂**长标语。完整锁形只出现在页脚与 OG，避免每页顶部重复 36 字符。

### 汉字 `诗韵` 的地位

- 它是**图形符号**，不是可读名：小号、贴 `Shiyun` 旁置，视觉 token（字号、字重、是否朱红）归视觉定稿，本文件只定它存在。
- 标记为 `lang="zh-Hans"` 且 `aria-hidden="true"`：读屏跳过，因为可读品牌名是 `Shiyun`，重复朗读 `shī yùn` 只会拖慢导航。
- 这不是「双语站名」。**任何可读标题里都不写 `诗韵 Shiyun` 混排**（见 §7）。

---

## 2. hero 与首页分工

首页首屏两句，一字不改：

- **H1**：`Read a Chinese poem the way a Chinese reader does: one line, then the next.`
- **副句**：`Twenty classical Chinese poems, with pinyin and plain English — line by line.`

理由：H1 给**读法**（差异化在「逐行」，不在「有翻译」），副句立刻兑现具体承诺（20 首 / 拼音 / 英文），避免首屏只有漂亮话。

- 首页 H1 **不含品牌名**；品牌只出现在页头锁形与页脚。
- 与 [`method-page.md`](./method-page.md) §1 的分工表一致：首页答「这是什么站」、方法页答「我该怎么读」、单诗页答「这一行在说什么」。首页不写读法教学，方法页不写定位口号。
- 副句同时是**首页 meta description**：同一字符串只在配置里存一次（`ui/en.yaml` → `meta.home` 与 hero 副句共用）。
- 用词禁区：不用 `welcome` / `discover` / `journey` / `unlock` / `dive into`。与 [`writing-spec.md`](./writing-spec.md) 的「不许可的润色」同一条脾气。

> 首页主 CTA 与首屏排布**不在本文件**，归 #13（首页与诗单原型）。

---

## 3. 域名与 base URL

**当前：`https://shiyun.lautung.com`**（二级域名，暂时）。

选它的理由：与品牌同名，将来换独立域名时路径一对一对得上（`shiyun.com` ↔ `shiyun.lautung.com`），301 映射不需要重新设计。`poems.lautung.com` 之类把用途写进主机名，换域名时反而制造错位。

### 单一真源

- `src/lib/site.ts` 的 `site` 是**唯一** base URL 来源；`siteUrl` 是唯一读取口。canonical / hreflang / OG `og:url` / sitemap / `_redirects` 的全部绝对地址由它派生。
- 内容 YAML 里**不写绝对 URL**，不写死域名（校验规则 13）。`furtherReading` 是**站内引用**，写 `{ poem: <slug>, note? }`（#6），由路由拼路径；确需站外链接时写完整外链 URL，绝不写本站绝对地址。
- 页面模板不得手写 `'https://shiyun.lautung.com'` 字面量。

### 迁移预案（换独立域名时）

1. 改 `site`；
2. `_redirects` 追加旧域 → 新域的 301 通配；
3. 提交 Search Console 变更地址。

**内容文件零改动**——这是选二级域名时就把 base URL 收成单一真源的唯一目的。

- 不带 `www`；`http → https` 由 Cloudflare 处理；`lautung.com` 根域与博客保持独立，不重定向到本站。
- 暂不买 `.com`：`shiyun.com` 已被注册，`shiyun.org` / `.io` 已被占用；`shiyun.app` / `readshiyun.com` / `shiyunpoems.com` 目前无解析（大概率可注册），等有真实读者再议（见 §7）。

---

## 4. `<title>` 与 meta description 模板

### `<title>`

| 页面 | 模板 | 示例 |
|---|---|---|
| 首页 | `Shiyun · Chinese Poems, Line by Line` | — |
| 诗单 | `All 20 Poems · Shiyun` | — |
| 方法页 | `How to Read a Chinese Poem · Shiyun` | — |
| 单诗页 | `{英文诗题} · Shiyun` | `Quiet Night Thoughts · Shiyun` |
| 诗人页 | `{诗人} · Shiyun` | `Li Bai · Shiyun` |
| 404 | `Not Found · Shiyun` | — |

- **分隔符固定** ` · `（U+00B7，前后各一空格），不混用 `—` / `|` / `:`。
- **诗人名不进 `<title>`**：#9 锁定的词题已经很长（`Yu Mei Ren: Spring Flowers, Autumn Moon — When Will They End?` 已 60 字符），再挂诗人名必然溢出，而 20 页里只有 4 页会触发例外——一条规则配一个例外，就会漂。诗人名放 H1 上行、meta description 与 JSON-LD，搜索照样命中。
- **不截断、不改短诗题**：词题长度是 #9 锁定的编辑决定，不迁就 `<title>` 排版让步。浏览器与 Google 本来会截断和重写。
- 首页用完整锁形，其余页只带 `Shiyun`：36 字符的长尾重复 20 遍没有收益。

### meta description

- **单诗页兜底模板**（自动拼，20 页统一）：

  ```
  {English title} by {Poet}. Read the original with pinyin, a plain English translation, and notes on what the poem is doing.
  ```

  约 130 字符，含诗题、诗人、三层对照与注释。
- **覆盖字段**：`metaDescription`（并入 #6 的讲解文件 schema，**可选**），≤ 155 字符。只给入口诗手写——首批仅《静夜思》一条，其余走兜底。手写 20 条是纯编辑劳动，收益在第 1 页之后趋零。
- **其他页面显式写**，不自动拼：`ui/en.yaml` 的 `meta.home` / `meta.poems` / `meta.howToRead` / `meta.notFound`，缺 key 构建失败（并入 #7 守卫 A 的 key 集合）。首页那条与 hero 副句同一字符串。

---

## 5. 品牌与拼音：声调的位置

- **品牌名、域名、slug、诗人名、诗题：永不带调号。**
- 声调只属于**诗文的字级拼音层**（#6 的 `lines[].pinyin`）。
- 站内任何品牌化的拼音呈现——logo、OG、页脚、`<title>`——一律无调。
- 理由：品牌带调（`Shīyùn`）会让人以为全站拼音都带调，而 #9 定的是「诗文带调、正文不带」。声调是教具，不是装饰。
- 全站汉字只出现在三处：锁形的 `诗韵`、诗文原文、术语首次出现的三元组（见 method-page §4）。除此之外不加装饰性汉字。

---

## 6. 校验（并入 #6 / #7 的守卫）

13. 内容文件出现自域名字面量（`shiyun.lautung.com` 或 `siteUrl` 的原值）→ **失败**。
14. 单诗页 `metaDescription` 存在但 > 155 字符 → **失败**。
15. `ui/en.yaml` 缺 `meta.*` 任一 key → **失败**（并入守卫 A 的 key 集合相等）。
16. 构建产物中任一页面 `<title>` 不以 ` · Shiyun` 结尾 → **失败**（首页例外，匹配完整锁形）。

---

## 7. 不做什么

- **不做双语站名混排**：不写 `诗韵 Shiyun` 作为可读标题，`诗韵` 只是图形符号。
- **不给品牌名加调号**，不写 `Shīyùn`。
- **不为 SEO 在 `<title>` 里堆诗人名与朝代**。
- **不做标语轮换、不做 hero A/B**：一个站点一个说法。
- **不在首页 H1 放品牌名**。
- **暂不买独立域名**，也不为 `shiyun.com` 出溢价——它已被注册、与本站无关。
- **不做多语言站名**：语种增加到第二个时，锁形仍是 `Shiyun · Chinese Poems, Line by Line`，描述句不翻译（它是品牌的一部分，不是 UI 文案）。

---

## 8. 移交

实现会话照此落地即可：

- `src/lib/site.ts`：`siteUrl = 'https://shiyun.lautung.com'`。
- `src/config/site.ts`：导出 `SITE_LOCKUP`、`SITE_NAME`（`Shiyun`）、`SITE_TAGLINE`（`Chinese Poems, Line by Line`）三个常量；模板只引用常量，不写字面量。
- `pages/+Layout.tsx` 与 `pages/+Head.tsx`：`<title>` 按 §4 表格拼装；`og:site_name` 用 `SITE_NAME`；`og:url` / canonical 用 `siteUrl`。
- `src/i18n/ui/en.yaml`：`hero.title` / `hero.subtitle` / `meta.*`。
- `#6` 的讲解 schema：新增可选 `metaDescription`。

未定、归别处：

- 首页主 CTA 与首屏排布 → #13；
- 结构化数据、OG 图、sitemap 细节 → [`site-delivery.md`](./site-delivery.md)；
- 暗色模式、打印、PWA → 地图 fog；
- 页脚那行许可与署名的具体文字 → #15。
