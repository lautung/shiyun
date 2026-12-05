# 色板定稿：暗色模式与打印样式

本文件定**同一套 token 在暗色与打印下各取什么值**、**打印怎么排**、**哪些进硬门**。结构归 [`poem-page.md`](./poem-page.md)，零脚本契约归 [`no-script-policy.md`](./no-script-policy.md)，阈值归 [`acceptance.md`](./acceptance.md)——本文件只管颜色与纸面。

- **适用**：`styles/site.css` 的 `@theme` 与新增的 `prefers-color-scheme: dark` / `@media print` 两块；`PoemLines`、`Endnotes`、`SiteHeader`、`SiteFooter` 的模式相关样式。
- **一句话立场**：**暗色是同一张纸的背面，不是另一套皮肤**——暖调纸色翻成暖调墨色，朱红提亮到能在深底上读；**打印是浅色的强制回归**——不管系统是什么模式，纸面一律浅色 token，朱红回落到浅色值。
- **来源**：A/B/C 三套暗色候选 × 12 组配对的浏览器 computed style 实测；A4 真实 PDF 分页实测；Stitch 视觉稿确认（`.stitch/designs/` 五张，见 §7）。**实测以现有骨架页为准**，内容层（20 首正文 / `en` 讲解 / 字体子集 / OG）尚未落地，落地后须复核对比度（§6）。

---

## 1. 暗色 token（候选 A · 暖墨，取用）

`@theme` 现有六个 token 在 `prefers-color-scheme: dark` 下逐项取以下值。**朱红与 `rule` 必须换值**，不能照抄浅色（§1.2）。

| token | 浅色 | 暗色 | 对 paper 实测 | 门 |
|---|---|---|---|---|
| `--color-paper` | `#f7f3ea` | `#15130f` | — | — |
| `--color-paper-surface` | `#fffcf6` | `#1e1b17` | — | — |
| `--color-ink` | `#1b1917` | `#ebe5d8` | **14.78:1** | 正文 ≥ 4.5:1 ✓ |
| `--color-muted-ink` | `#5f5951` | `#a39b8c` | **6.74:1** | 正文 ≥ 4.5:1 ✓ |
| `--color-cinnabar` | `#a3352a` | `#e0685a` | **5.56:1**（对 surface 5.14:1） | 正文 ≥ 4.5:1 ✓ |
| `--color-rule` | `rgba(27,25,23,0.14)` | `rgba(235,229,216,0.16)` | 1.51:1 | **装饰线，不设 3:1 门** |
| `:target` 高亮竖线 | `rgba(27,25,23,0.55)` | `rgba(235,229,216,0.55)` | **5.15:1** | UI 边界 ≥ 3:1 ✓ |

### 1.1 为什么取 A 暖墨

三套候选都过了对比度，A 胜在**调性连续**：paper `#15130f` 保留了浅色 `#f7f3ea` 的暖偏，读者从浅色切到暗色看到的是「同一张纸调暗了」，不是「换了个中性灰主题」。

| 候选 | paper / ink / 朱红 | 正文 | 朱红 | 取舍 |
|---|---|---|---|---|
| **A 暖墨** | `#15130f` / `#ebe5d8` / `#e0685a` | 14.78:1 | 5.56:1 | **取**——与浅色同一种纸的明暗两面 |
| B 中性炭 | `#141414` / `#e9e9e7` / `#e0685a` | 15.15:1 | 5.56:1 | 否——对比度略高，但与暖纸调性断裂 |
| C 夜读纸（双朱红） | 同 A，朱红分 `#c9534a`（大字）/ `#e57263`（小字） | 14.78:1 | 4.10:1 / 5.86:1 | 否——`#c9534a` 不过 4.5:1，需额外论证「竖排诗题算大字只需 3:1」，且多一个 token 要维护 |

### 1.2 两条不能照抄的

1. **朱红必须提亮。** `#a3352a` 在任何深底上只有 **2.7:1**，远低于 4.5:1。最低可行值约 `#d65f52`（4.96:1），取 `#e0685a`（5.56:1）留余量。
2. **`rule` 的 alpha 不能照抄。** 浅底 `rgba(27,25,23,0.14)` 实测 1.33:1；深底若照抄同样的「黑色 14%」几乎不可见。改成**浅墨色** `rgba(235,229,216,0.16)`（1.51:1）。它是装饰分隔线，浅底本来也不达 3:1，因此**不设 3:1 门**——但实现时不得把它当信息通道用（信息通道靠竖线，§3）。

### 1.3 实现方式

```css
@media (prefers-color-scheme: dark) {
  :root {
    --color-paper: #15130f;
    --color-paper-surface: #1e1b17;
    --color-ink: #ebe5d8;
    --color-muted-ink: #a39b8c;
    --color-rule: rgba(235, 229, 216, 0.16);
    --color-cinnabar: #e0685a;
  }
}
```

- **只跟随系统，不做切换器。** 不引入 `:has()` + checkbox 切换器——它会让「系统偏好」变成两个真源，且「关掉脚本后切换器还工作吗」会成新的可访问性问题（票面已定，不重开）。
- **不改 `@theme` 里的浅色值。** 暗色是覆盖层，浅色是 `@theme` 默认值；两者共用同一批 token 名，组件代码不需要知道当前模式。
- **纯 CSS，不得引入任何 `<script>`**（[`no-script-policy.md`](./no-script-policy.md) §2）。

### 1.4 字体口径：暗色不新增字节

暗色**不新增字体字节**——同一份 241 KB 子集在两种模式下复用。理由：衬线字形不随明度改变，而暗色常见的「加粗补偿」会引入第二个字重文件，直接撞 [`acceptance.md`](./acceptance.md) §3 D 的 320 KB 首页预算与 241 KB 子集现值。**这条要写死在规格里并给理由，不留「按需」**。

---

## 2. 打印：强制浅色

`@media print` 内**无条件覆盖回浅色 token**，不继承系统的暗色偏好。

```css
@media print {
  :root {
    --color-paper: #ffffff;
    --color-paper-surface: #ffffff;
    --color-ink: #1b1917;
    --color-muted-ink: #5f5951;
    --color-rule: rgba(27, 25, 23, 0.3);
    --color-cinnabar: #a3352a;
  }
}
```

**为什么必须强制**：系统开着暗色时若暗色朱红 `#e0685a` 漏进打印，灰度化后只剩 **3.32:1**；强制浅色 `#a3352a` 后是 **6.77:1**。这是打印与暗色**不能共用一套值**的硬理由。

| 项 | 打印取值 | 说明 |
|---|---|---|
| 纸面 | `#ffffff`（非 `#f7f3ea`） | 打印要纯白，省墨且不靠底色区分 |
| 正文 | `#1b1917` | 17.53:1 |
| 朱红 | `#a3352a` | 灰度化 6.77:1 |
| `rule` | `rgba(27,25,23,0.3)` | 浅底 14% 在打印里太淡，加深到 30% |
| 高亮竖线 | `rgba(27,25,23,0.55)` | 3.80:1，黑白打印的冗余通道 |

---

## 3. 打印排版（P3 · 竖排保留 + 注区接续）

### 3.1 隐藏什么

页头、回链 `← All poems`、`Deep read` 入口、next poem 行、页脚、skip link —— **全部 `display: none`**。屏幕上的导航在纸面上没有落点。

### 3.2 分页

```css
@media print {
  .line, .note { break-inside: avoid; }
  .endnotes { display: grid; }   /* 强制可见，见下 */
  @page { margin: 16mm 14mm; }
}
```

- **注区不强制另起一页**（不写 `break-before: page`）。A4 真实 PDF 实测：

| 场景 | P3（接续） | P1（另起一页） |
|---|---|---|
| 诗页 ≤5 条注 | **1 页** | 2 页（白烧一页） |
| 诗页 7 条注 | 2 页 | 2 页 |
| 长注压力（19 条） | 2 页 | 3 页 |
| 诗单 20 行 | 3 页 | 3 页 |
| 首页 | 1 页 | 1 页 |

  P1 在短诗上恒定多印一页白纸，而长注下两者同页数——**P1 买不到任何东西**。

- **竖排诗题保留**（`writing-mode: vertical-rl`）。它是汉字题名的载体，[`poem-page.md`](./poem-page.md) §2 已定「标题区不重复汉字诗题」，打印改横排就得把汉字题搬回标题区，等于推翻那条。
- **字号**：`body 10.5pt / 1.5`，H1 `18pt`，汉字 `17pt`，拼音 `6.5pt`，英文 `9.5pt`，注文 `9pt / 1.45`，kind 标签 `6.5pt`。

### 3.3 打印必须全文（不变式）

[`no-script-policy.md`](./no-script-policy.md) §4.1 的 `.endnotes { display: none }` 在打印时没有 `:target` 可命中，不处理就会印出一首没注释的诗。**这是不变式，本票只定它在打印里怎么排，不重新讨论要不要展开**：

```css
@media print { .endnotes { display: grid; } }
```

Stitch 打印稿实测确认：4 条注全部在页面上，7 项屏幕 chrome 全部剥离，竖排 `vertical-rl` 保留（§7）。

### 3.4 朱红在黑白打印里怎么不靠颜色区分

[`no-script-policy.md`](./no-script-policy.md) §4.3 已要求竖线作冗余通道；**打印是这条通道的主场**：黑白打印里朱红灰度化后与正文接近，注与诗行的区分完全靠**左侧 1px 竖线 + 编号**。因此打印下竖线不得省略。

---

## 4. 朱红仍只两处（不变）

[`poem-page.md`](./poem-page.md) §5 的「竖排诗题 + 尾注编号（含 kind 标签）」在暗色与打印下**都不新增位置**。`:target` 高亮继续用中性底色 + 竖线。

---

## 5. 验收口径回写

| 落点 | 改什么 |
|---|---|
| [`acceptance.md`](./acceptance.md) §3 D | 加一行：**暗色与打印不新增字体字节**——两种模式复用同一份 241 KB 子集，禁第二个字重文件 |
| [`acceptance.md`](./acceptance.md) §3 E | 对比度一条补「**暗色与打印各算一遍**」：`prefers-color-scheme: dark` 与 `@media print` 下分别跑 axe color-contrast，0 例外；打印断言含「注区可见」与「屏幕 chrome 已隐藏」 |
| [`acceptance.md`](./acceptance.md) §5 记录项 | 加「朱红出现位置」在暗色/打印下各扫一次（软检查）；加打印分页页数（诗页 ≤5 注时为 1 页）作回归对照 |
| [`acceptance.md`](./acceptance.md) §4 人工门 | 加一项：**打印预览走查**（A4，诗页 / 诗单 / 首页各一次）——注区在、chrome 不在、竖排诗题在、无孤立标题行 |
| [`poem-page.md`](./poem-page.md) §5 | 删「色板本身未锁死」；改为指向本文件，并写明朱红暗色取 `#e0685a`、打印取 `#a3352a` |
| [`poem-page.md`](./poem-page.md) §7 | 补「暗色/打印不改结构，只换 token 与字号」；§7 数值表下加一句打印字号见本文件 §3.2 |
| [`no-script-policy.md`](./no-script-policy.md) §4.1 | 补 `@media print { .endnotes { display: grid } }` 一行，并注明理由（打印无 `:target` 可命中） |
| [`no-script-policy.md`](./no-script-policy.md) §4.3 | 补「中性底色 + 竖线」在暗色与打印下各取哪组值（本文件 §1、§2） |

**不进硬门的**：分页页数（依赖内容层注数，落地后才有稳定值）、Stitch 视觉稿（设计源，非验收物）、实测脚本（临时工具，不入库）。

---

## 6. 复核义务（内容层落地后）

本票的对比度与字节实测**以现有骨架页为准**。以下落地后必须复核：

1. 20 首正文与 `en` 讲解落地后，复跑暗色/打印对比度（正文、拼音、kind 标签、metadata）。
2. 字体子集落地后，确认暗色未引入第二个字重文件，241 KB 仍是单一子集。
3. OG 图**不随暗色变化**（39 张 OG 是分享物，在别人的时间线上渲染，配色由对方面板决定）——本票不出深色版 OG。

---

## 7. 证据（不进仓库的实测数在此留档）

- **Stitch 视觉稿**（已入 `.stitch/designs/`，与既有 4 张同规）：`poem-desktop-light` / `poem-desktop-dark` / `poem-desktop-print` / `home-desktop-dark` / `home-mobile-dark`。Stitch 产出经浏览器 computed style 复验，`body` 背景 `rgb(21,19,15)`、H1 `rgb(235,229,216)` 14.78:1、注编号 `rgb(224,104,90)` 5.56:1、打印稿 `rgb(255,255,255)` / 朱红 `rgb(163,53,42)` 6.77:1——与 §1、§2 逐项吻合。
- **本地样张**（`prototype/dark-print/index.html`，已由 `.git/info/exclude` 排除，不入库）：A/B/C 三套候选可切换、真实 `@media print` 分页。
- **实测口径**：Playwright + 系统 Edge；PDF 页数取 `page.pdf({ format: 'A4' })` 的真实页数，不靠屏幕模拟。

---

## 8. 不做什么

- **不做手动暗色切换器**（票面已定，不重开）。
- **不追 WCAG AAA**（[`acceptance.md`](./acceptance.md) §7）。
- **不出深色版 OG**（§6.3）。
- **不碰 PWA / service worker / manifest**（地图 Out of scope）。
- **不新增朱红位置**（§4）。
- **不给暗色加「加粗补偿」**（§1.4）。
