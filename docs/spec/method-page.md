# 方法页《怎么读中国诗》教学框架

本文件定方法页 `/en/how-to-read/` 的**教学框架与大纲**：讲哪五个概念、每节配哪首诗、每节要说的那一句话、页面结构、术语形制与校验门槛。英文正文文案的写作规则仍归 [`writing-spec.md`](./writing-spec.md)，本文件只定「讲什么、按什么顺序讲、怎么收口」。

- **适用**：`content/<lang>/pages/how-to-read.yaml` 与 `src/pages/[locale]/how-to-read.astro`。
- **一句话立场**：**外国人读不懂中国诗，缺的不是词汇，是「这首诗在做什么」的默会知识。方法页只补这一层，五节，一节一件。**

---

## 1. 定位

### 读者基线

读者**刚进站、还没读过本站任何一首诗**，也不预设任何中文知识：不认识拼音、没读过中国诗、可能以为诗都押韵且都在抒情。他们到这一页的动机是一句「我怕我读不懂」，不是「我想系统学习中国诗」。

由此三条硬约束：

1. **不插样诗**。没有「先读一首暖场」的位置；示例一律是节内的双层行块（1–3 行），不整首搬运。
2. **不预设术语**。任何中文概念首次出现必须给英文 + 汉字 + 拼音三元组（见 §4），之后只用英文。
3. **不做课程**。没有第 N 课、没有进度条、没有「已完成」；方法页读完就是读完，状态不落 localStorage。

### 与首页的分工

| 页面 | 回答的问题 |
|---|---|
| 首页 | 这是什么站、为谁做的 |
| **方法页** | **我该怎么读** |
| 诗单 | 从哪首开始 |
| 单诗页 | 这一行在说什么 |

首页说「这是什么」，方法页说「你该怎么读」，两页不重复定位文案。

---

## 2. 页面结构

单页滚动长文，零 JS。

```
H1  How to Read a Chinese Poem
导语  60–80 词
TOC   5 条锚点（≥600px 常驻；窄屏折叠为 “On this page ▾”，原生 <details>）
§1    A Line Is Not a Sentence
§2    Two Pictures, No Explanation
§3    The World Folded in Half
§4    The Sound Does the Crying
§5    Poets Writing to Other Poets
出口  主 CTA + 一行弱链接
```

- **篇幅**：每节 180–260 英文词，全页 **1,200–1,600 词**，6–8 分钟。**软目标，不进构建门**（见 §6）。
- **每节固定三段式**：
  1. `misreading` — 一句直接否定式的误读（“You may look for a subject at the start of each line. There usually isn’t one.”），不铺垫、不用 `we`；
  2. `body` — 现象 → 在诗里看（内联双层行块）→ 为什么这样读；
  3. `takeaway` — 「你下次读会注意到什么」，一句可执行的观察动作。
- **语气**：允许第二人称 `you`；不用 `we`；不替读者总结情绪（与 writing-spec §「不许可的润色」一致）。
- **出口**：页末**一个**主 CTA（从《静夜思》开始）＋ 一行弱化文字链接（“Or browse all 20 poems”），两者都指向诗单，不做第三个出口。

---

## 3. 五节大纲

序列沿用 [#8](https://github.com/lautung/shiyun/issues/8) 的难度暗线：先读二十字（L1）→ 再看八句（L2–L3）→ 最后读用典（L4）。**一诗一用**，五节五首，不重复引用，读者点进去能与单诗页逐字对照。

### §1 `line` — A Line Is Not a Sentence

> **一行是一拍，不是一个从句**：主语、时态、连接词全在句外，读中国诗的第一件事是学会不替它补。

- **主诗**：《静夜思》`jing-ye-si`（L1）｜取样 `lines: [2, 3]`（举头望明月，低头思故乡）
- **误读**：以为每行开头该有个主语。四行里一个人都没出现，两个动作（举头 / 低头）自己构成了句子。
- **要点**：`疑` 不是 suspect 而是 mistake for——一行只有一次「看错」，不是两句陈述。中文诗可以整首不说「我」。
- **takeaway**：读的时候问「谁在做这个动作」，答案常常在上一行，而且中文允许你永远不说出口。

### §2 `image` — Two Pictures, No Explanation

> **中国诗把画面并排放着，让关系被感到而不是被说出**：情绪不在形容词里，在物象的排列里。

- **主诗**：《送元二使安西》`song-yuan-er-shi-an-xi`（L2）｜取样 `lines: [0, 1]`（渭城朝雨浥轻尘，客舍青青柳色新）
- **误读**：等一句告诉你该有什么感觉的话。它不会来——前两句只是把柳色洗干净。
- **要点**：两句之间没有 `because`、没有 `and then`；「柳」是离别符号，符号在场，意思就已经在，不必注解（注解归单诗页，这里只点出并置）。
- **takeaway**：把相邻两行当成两张并排的画，先不问因果，只问「这两张画放在一起，多了什么」。

### §3 `parallelism` — The World Folded in Half

> **对仗是把世界摆成两半**：同一副骨架、两个方向，读者感到的「整齐」其实是意义在互相称量。

- **主诗**：《登高》`deng-gao`（L3，七律 `lǜshī`）｜取样 `lines: [4, 5]`（无边落木萧萧下，不尽长江滚滚来）
- **误读**：把一联读成一句长句、中间停顿。它是两句在互相回答。
- **要点**：上下句同一位置上的词属于同一类（无边 / 不尽、落木 / 长江、萧萧 / 滚滚、下 / 来）；英文用平行句法暗示，不靠韵脚（writing-spec §2）。八句全对仗是极限操作，不是常态。
- **takeaway**：遇到一联，先对齐位置，再看两个方向——位置对上了，诗就透明了。

### §4 `sound` — The Sound Does the Crying

> **韵脚、叠字和每行的拍子是中文诗的音乐**，有些句子的意思就是它的声音。

- **主诗**：《声声慢·寻寻觅觅》`sheng-sheng-man-xun-xun-mi-mi`（L3，词 `cí`）｜取样 `lines: [0, 1, 2]`（寻寻觅觅，冷冷清清，凄凄惨惨戚戚）
- **误读**：把开头当成一个词为了强调重复了几遍。它是七个叠字，诗的悲痛就在叠里。
- **要点（三条可感事实，不教体系）**：
  1. **韵脚**落在哪——行尾那个字在跟谁押；
  2. **叠字**在做什么——声音本身在替人发抖；
  3. **拍子**——五言 2-2-1、七言 2-2-3，一句之内有呼吸。
- **词的交代（≤80 词，不单列一节）**：词（`cí`）是按曲调填的长短句，行数由曲调定、不由意思定；这就是它为什么长短不齐。
- **平仄的口径（一句话，明说不教）**：声调的起伏是中文诗的音乐，这一页不教平仄（`píngzè`），你在拼音层的调号里会看到它。
- **takeaway**：把叠字出声念一遍；数一数每行的拍子，再读，句子会长出节奏。

### §5 `allusion` — Poets Writing to Other Poets

> **典故是把前人的故事当作自己的词汇**：不懂典故仍能读到情绪，懂了才知道情绪来自哪里。

- **主诗**：《锦瑟》`jin-se`（L4，天花板）｜取样 `lines: [2, 3]`（庄生晓梦迷蝴蝶，望帝春心托杜鹃）
- **误读**：以为诗在写一只蝴蝶和一只杜鹃。它写的是一个分不清梦与醒的人、一个丢了国的人。
- **要点**：一句一个典故，两个都指向「失去了留不住的东西」；不懂也能读到怅惘，懂了才知道怅惘的来历。解释分歧本身是这首诗的一部分——首批的天花板，读者到这首会知道自己还差多远。
- **takeaway**：遇到不懂的专名不要跳过，那是诗人在告诉你他在跟谁说话。

---

## 4. 术语表（6 条，全页上限）

首次出现给**英文 + 汉字 + 拼音**三元组，之后正文只用英文。**不超过 6 条**，否则页面退化成术语表。

| 中文 | 拼音 | 英文形 | 首次出现在 |
|---|---|---|---|
| 意象 | yìxiàng | image | §2 |
| 对仗 | duìzhàng | parallelism | §3 |
| 律诗 | lǜshī | regulated verse | §3 |
| 词 | cí | ci (song-form poem) | §4 |
| 平仄 | píngzè | level and oblique tones | §4（只点名，不教） |
| 典故 | diǎngù | allusion | §5 |

**治理口径**：本表是这 6 条的**真源**；[`terminology.md`](./terminology.md) 首批 30 条锁定表**不动**（那是诗中实词的定译，不是诗学概念）。第二语种落地时，这 6 条随 `src/i18n/terms/<lang>.yaml` 一并进术语体系。

---

## 5. 内容文件与组件契约

### 文件形态

```yaml
# content/en/pages/how-to-read.yaml
title: How to Read a Chinese Poem
intro: |
  You may know every word on the page and still not know what the poem is doing.
  That is not a vocabulary problem. …（60–80 词）
sections:
  - id: line                      # 固定五值：line / image / parallelism / sound / allusion
    heading: A Line Is Not a Sentence
    thesis: One line is one beat, not a clause — the subject stays outside the sentence.
    misreading: You may look for a subject at the start of each line. There usually isn’t one.
    body:
      - …                         # 2–3 段
    sample:
      poem: jing-ye-si            # 必须命中 poems 集合
      lines: [2, 3]               # 行下标，1–3 个，必须落在该诗行数内
    takeaway: …
next:
  primary: { poem: jing-ye-si, label: Read the first poem — Quiet Night Thoughts }
  secondary: { href: /en/poems/, label: Or browse all 20 poems }
```

### 双层行块契约（`compact` 变体）

方法页的示例行块**只给两层**：原文行 + 英文译文。**不带拼音、不带注释**——拼音属于单诗页的经验，塞进来会让每节从 200 词膨胀到 400 词。

与 [单诗页原型：三层对照的真实密度](https://github.com/lautung/shiyun/issues/12) 的关系：**同一组件 + `compact` 变体，但两张票不互锁**。契约固定为「输入一行原文 + 一行译文 → 输出双行对齐、无拼音无注释」；#12 只决定样式密度（字号、行距、对齐线），不改这个契约。

### 路由与导航

- 路由 `src/pages/[locale]/how-to-read.astro`，`getStaticPaths` 只对**存在该页文案的 locale** 出页（与 #7「缺译不生成」一致）。
- 导航顺序：**Home / Poems / Poets / How to read**。
- 页内锚点：`#line` `#image` `#parallelism` `#sound` `#allusion`（与 `id` 同值，`<section id>` + `<h2>`）。

---

## 6. 校验门槛

**结构硬校验**（进 schema，违反即构建失败）：

1. `sections.length === 5`，`id` 齐全且顺序固定为 `line, image, parallelism, sound, allusion`。
2. 每个 `sample.poem` 命中 `poems` collection；`sample.lines` 每个下标 < 该诗行数。
3. `next.primary.poem` 命中 `poems` collection（且必须是 `jing-ye-si`）。
4. 术语三元组 ≤ 6 条；每个概念首次出现处带汉字与拼音。
5. `intro` 与每节 `misreading` / `takeaway` 非空。

**软目标**（不进构建门）：

- 全页 1,200–1,600 词、每节 180–260 词。词数是编辑判断，卡死只会逼着删掉有用的一句。

---

## 7. 不做什么

- **不教平仄体系**：不出现四声表、平仄谱、粘对规则；`平仄` 只作为「你知道有这回事」被点名一次。
- **不单列词牌**：词体只在 §4 用 ≤80 词交代，词牌名不展开。
- **不做课程化**：无第 N 课、无进度、无「已完成」，不写 localStorage。
- **不收诗书画同源、不做书法 / 绘画延伸**：不可操作，读者读完没有行为变化。
- **不复述译文**：示例行的译文只作对照，节内说明不许重复译文内容（writing-spec §注释规则同理）。

---

## 8. 移交

- → **#12**：双层行块与三层对照共用组件，`compact` 变体由它定样式密度；契约已在上文固定，不互锁。
- → **#13**：首页方法页入口放在「这是什么站」段落之后，文案不复述方法页大纲。
- → **#18**：**结论是不建主题索引页**；即便如此，五个节 id 与主题词表仍是两套命名，不要混用（`image` 是诗学概念，`moon` 是写作期的覆盖标签，都不对读者渲染）。
- → **规格装配**：本文件与 `writing-spec.md`、`terminology.md` 同属 `docs/spec/`，页面清单写「方法页」时引用本文件。
