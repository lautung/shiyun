# 工具链版本：Astro 与 Node 的下限锁定

本文件定**这个仓库用哪个 Astro、哪个 Node，以及版本错了谁负责报错**。它不是「建议装什么版本」，而是**四条会失败的红线**。页面形态归各页规格，校验怎么分层归 [`content-growth.md`](./content-growth.md)，本文件只管「工具链」。

- **适用**：`package.json`、`.npmrc`、`.node-version`、`package-lock.json`、`astro.config.mjs` 的 `compressHTML`、`scripts/gates/content.mjs` 的版本断言。
- **来源**：决策票 [#21](https://github.com/lautung/shiyun/issues/21)，两轮 grilling 逐条采纳。版本事实核于 2026-12-01（`npm view` 实测，非记忆）。
- **一句话立场**：**版本不是文档里的建议，是 `npm i` 会失败的四道门**——本地安装先拦一次，CI 再用相同命令复验，部署前还有最后一道断言。

---

## 1 三个数，一个来源

| 项 | 值 | 谁定的 | 依据 |
|---|---|---|---|
| Astro | **7.4.13**（caret，锁在 7） | 本文件 | 见 §2 |
| Node | **≥ 22.23.4** | `astro@7.4.13` 的 `engines` | 本机 v22.23.4，**压线通过** |
| npm | **≥ 10.8.2** | `sitemap@10`（`@astrojs/sitemap@3.7.6` 的依赖） | 高于 Astro 自己的 ≥ 9.6.5，取两者较大者 |

- **地板取 max，不取交集里的最小值。** `engines` 只能写一个数，所以写**所有依赖里最高的那个**：Astro 要 22.23.4，`sitemap@10` 要 22.22.1，取 22.23.4；npm 同理，Astro 要 9.6.5、`sitemap@10` 要 10.8.2，取 10.8.2。
- **npm 的地板不用单独操心。** Node 22.23.4 自带的 npm 是 10.9.x，已过 10.8.2；写进 `engines` 只是为了让「用旧 Node 但自己升过 npm」这种组合也被拦。
- **本机压线是事实，不是隐患。** v22.23.4 正好等于 Astro 7 的下限，任何降级（Volta 切到旧版本、同事用 22.12）都会当场失败——这正是 `engines` 要干的事。

---

## 2 为什么是 7，不是 6 也不是 5

### 2.1 Astro 6 是不可行组合，先出局

| 版本 | Node 地板 | 与 `@astrojs/sitemap@3.7.6`（要 22.22.1）合起来 |
|---|---|---|
| 5.18.2 | 18.20.8 ‖ ^20.3 ‖ ≥22.0.0 | 要写 max = 22.22.1 |
| 6.4.8 | 22.12.0 | 要写 max = **22.22.1** |
| **7.4.13** | **22.23.4** | 22.23.4 已覆盖，**只有一个数要说** |

选 6 不会换来更低的地板（仍被 sitemap 顶到 22.22.1），只会换来一个更旧的框架——**白拿的负担**。

### 2.2 「#7 是照着 Astro 5 写的」这个理由已证伪

`docs/spec/` 里的 i18n 与内容集合方案，落到 API 上是：`src/content.config.ts` ＋ `defineCollection` ＋ `glob()` loader ＋ 用 `id` 当 slug ＋ `[locale]` 动态路由 ＋ `getStaticPaths` ＋ `trailingSlash: "always"`。

这套写法**正是 v6/v7 的写法**。v6 移除的是**旧版** collections（`src/content/config.ts`、无 loader、`type: 'content'`、`entry.slug`、`entry.render()`）——我们一条都没用。而 `@astrojs/sitemap@3.7.6` 的 `devDependencies.astro` 就是 `7.4.13`，它就是拿 7.4 测的。

**结论：升到 7 nearly free，留下来才是要付利息的那个选择。**

### 2.3 v7 的破坏性变更里，只有一条碰得到我们

v7 的变更多在渲染管线（Rust 编译器成为唯一编译器、Sätteri 取代 remark/rehype、Vite 8、advanced routing 新增 `src/fetch.ts`）。对我们的影响逐条判：

| v7 变更 | 碰得到吗 | 处理 |
|---|---|---|
| **`compressHTML` 默认 `true` → `'jsx'`** | **碰得到** | 见 §2.4 |
| Rust 编译器对无效 HTML 不再宽容 | 碰得到（但要写好 HTML 本就该闭合） | 无动作；构建报错即修 |
| Sätteri 取代 remark/rehype | **碰不到**——内容全是 YAML，仓库没有 `.md` 内容 | 无动作 |
| Vite 8 | 碰不到（无 Vite 插件、无自定义 `vite` 配置） | 无动作 |
| `src/fetch.ts` 变保留文件名 | 碰不到（我们没有这个文件） | 无动作 |
| `@astrojs/db` 移除 | 碰不到（纯静态无数据库） | 无动作 |
| 旧 collections API 移除 | 碰不到（见 §2.2） | 无动作 |

### 2.4 `compressHTML: true` 是显式写下的，不靠默认值

v7 默认按 JSX 规则剥掉行内元素之间的空格：`<span>hello</span><em>world</em>` 渲染成 `helloworld`。

三层对照的每一行是 `汉字 span` ＋ `拼音 span` ＋ `英文`，英文若被包成行内元素，空格就是**排版语义**，不是可有可无的空白。因此 `astro.config.mjs` **显式写 `compressHTML: true`**（回到 v6 行为：保留行内元素之间的单个空格），并在注释里写明理由。

**这不是为了兼容旧代码，是为了不把排版正确性押在别人下一版的默认值上。**

---

## 3 构建在哪跑：本地与 GitHub Actions，不使用 Cloudflare 构建

成品里的「构建容器」一词必须落实，否则它会默默改写整张票的结论。

- **事实**：手动部署是 `npm run deploy` → `gates` → `wrangler pages deploy dist`；自动部署由 GitHub Actions 在 `main` 上重跑 `npm run gates` 后再执行同一 Pages 部署命令。两者上传的都是**先构建好的 `dist/`**。Cloudflare Pages Direct Upload 在 Cloudflare 侧不执行 Node 构建，只分发静态文件。
- **所以**：Node 版本约束本地与 CI 两处构建。CI 通过 `actions/setup-node` 读取 `.node-version`，仍受 `engines`、`.npmrc` 与部署前断言约束。
- **不使用 Cloudflare Pages Git 集成或 Workers Builds**：构建与部署统一由 GitHub Actions 编排，避免两套流水线产生不同的版本、凭据和门禁行为。
- **连带修正**：[`site-delivery.md`](./site-delivery.md) §4.4 拒掉 `@resvg/resvg-js` 的理由原写着「在 Linux 构建容器里 `npm ci` 缺包」——那是同一份规格里另一处假想出来的容器。理由收窄为「原生 `.node` 让构建绑死平台（lockfile 写死平台包，换一台机器 clone 后 `npm ci` 缺包），且 Rollup 打包 `.node` 直接报错」，**结论不变**。

---

## 4 四层约束，各管一件事

| 层 | 位置 | 管什么 | 少了它会怎样 |
|---|---|---|---|
| **1. 让引擎真的生效** | 仓库根 `.npmrc` → `engine-strict=true` | 把 `engines` 从警告变成**硬失败** | `package.json` 的 `engines` 默认**只警告不拦**，`npm i` 照装，一路装到 `astro build` 才炸 |
| **2. 声明地板** | `package.json` → `engines`（node ＋ npm）＋ `packageManager` | 说清「什么环境算合格」 | 没有可执行的合格定义；`packageManager` 顺带让 corepack 能复现 npm 大版本 |
| **3. 锁住解析结果** | `package-lock.json`（提交进仓库） | 让同一份 lockfile 装出同一棵依赖树 | caret 范围下 `npm i` 每次可能装到不同 minor；**确定性只由 lockfile 提供** |
| **4. 部署前断言** | `scripts/gates/content.mjs` → 一条版本自检 | 在本地 `npm run deploy` 与 CI 部署任务中各验一次 | 前三层都能被绕过（`--force`、删 `.npmrc`、手改 lockfile）；这是最后一道 |
| （提示，非约束） | `.node-version`（＋ 可选的 `volta` 字段） | 让 Volta/nvm 自动切到正确版本 | 只影响手感，不影响正确性 |

### 4.1 第 4 层具体断言什么

一条函数、四个判断，全部秒级：

1. **Node 满足 `engines`**：`process.version` 对比 `engines.node` 的语义（不引 semver 库就手写 `>=` 前缀的解析，只支持我们写的这一种形态）。
2. **实际安装的 Astro 大版本 = 7**：读 `node_modules/astro/package.json` 的 `version`，取主版本号。**读安装版本，不读 `package.json` 里的范围**——范围写 `^7` 而实际装成 8 才是要抓的错。
3. **lockfile 存在**。
4. **lockfile 与 `package.json` 同步**：`package.json` 里每个直接依赖都出现在 lockfile 的根 `packages[""]` 条目里，且版本满足声明范围。**不重算整棵树的哈希**（那是 `npm ci` 的活，且太慢）。

失败信息必须给修法：`npm ci`（重装到 lockfile）／`npm i`（重建 lockfile 并提交）／升 Node。

检查必须**失败闭合**：`engines.node` 或 `astro` 声明缺失、版本字符串或范围无法解析，都算违例，不跳过对应检查。caret 范围遵循通常语义：`^7.4.13` 允许同一主版本，`^0.9.12` 只允许 `0.9.x`，`^0.0.3` 只允许 `0.0.3`。

### 4.2 `engine-strict` 的代价，先记账

`engine-strict=true` 是对**整棵依赖树**生效的，包括 devDependencies。若将来某个间接依赖声明了比我们更高的 `engines.node`，`npm i` 会**因为别人**而失败。

- **正确修法**：升 Node（或降到该依赖的旧版本），**不是**删掉这行。
- 真到了必须临时绕过的那次，属于 [`acceptance.md`](./acceptance.md) §6 的降级记账：写清哪个包、卡在哪、为什么不能升，并在下一次构建复核。

---

## 5 版本范围的写法

- **直接依赖一律 caret**（`"astro": "^7.4.13"`），**确定性交给 lockfile**。精确钉住（`"7.4.13"`）会挡住 7.5 的安全补丁——而「补丁跟着走」正是选 7 的主要理由。
- **新增依赖必须同一个 commit 带上 lockfile**。这是 [`content-growth.md`](./content-growth.md) §5「一次提交即可构建」的前提：clone 后 `npm ci` 必须成功。
- **`@astrojs/*` 与 `astro` 同 commit 升级**（`npx @astrojs/upgrade`）。官方集成不声明 `peerDependencies`，**npm 不会拦版本不匹配**，装错了只会到构建时炸——所以升级动作必须成对出现，不能只升一边。
- **版本更新由 Dependabot 提 PR，人工审核后合并**。CI 会重跑版本断言、测试与构建；不接受无人验证的直接升级，升级跟着 §4 第 4 层走。

---

## 6 失败时怎么修

| 现象 | 谁报的 | 修法 |
|---|---|---|
| `npm i` / `npm ci` 报 `EBADENGINE` | `.npmrc` ＋ `engines` | 升 Node 到 ≥ 22.23.4（或降 npm 到 ≥10.8.2 的组合） |
| `npm ci` 报 lockfile 不同步 | npm 自己 | 跑 `npm i` 重建并**提交** lockfile |
| 版本自检报「astro 大版本 ≠ 7」 | `gates:content` | 查 `npm ls astro`；不是 7 就 `npm i astro@^7`，并把 `@astrojs/*` 一起升 |
| 版本自检报「Node 不满足 engines」 | `gates:content` | 升 Node（同第一行） |
| 构建报未闭合标签 | Rust 编译器 | 补闭合标签——不降 Astro |
| 渲染出的英文少了空格 | 肉眼 | 检查 `astro.config.mjs` 是否还有 `compressHTML: true`；行内元素之间补 `{" "}` |

---

## 7 什么时候重估

三个触发器，先到者为准：

1. **Astro 8 发布**：重开一次本文件（§2 的表格重算）。**不自动跟随**——升级是一次显式动作。
2. **Node 22 进入 EOL（2027-04）**：地板抬到当时的 Active LTS（Node 24 或更高），同时重算 §1。
3. **任一依赖的 `engines.node` 超过 22.23.4**：本机天花板被顶到，必须先升 Node 再谈升级依赖。`sitemap@11` 之类最容易先撞。

---

## 8 移交

- **实现会话**：**执行单见 [#22](https://github.com/lautung/shiyun/issues/22)**——本文件说「为什么」，票说「做什么、怎么验」。要落地的是 `package.json`（`engines` / `packageManager` / caret 依赖）、`.npmrc`（`engine-strict=true`）、`.node-version`、`astro.config.mjs`（`compressHTML: true` ＋ 注释）、`scripts/gates/content.mjs` 的版本自检（§4.1 的四个判断）。`package-lock.json` 首次 `npm i` 后提交。
- **→ [`acceptance.md`](./acceptance.md)**：§3 A 新增一行「工具链版本自检」，§8 移交段补一条指向本文件；其余门槛不受影响。
- **→ [`content-growth.md`](./content-growth.md)**：§1「跨文件」层的职责清单加上版本自检（它和第 4 层是同一条规则，只在一层实现）。
- **→ [`site-delivery.md`](./site-delivery.md)**：§4.4「Linux 构建容器」改写为「换一台机器 clone」；§8「留给后面的 / Astro 与 Node 版本锁定」由本文件销账。
- **→ [#19 页面交付物](https://github.com/lautung/shiyun/issues/19)**：`sitemap({ filter })`、不传 `i18n` 的结论**不变**，只是现在有了版本前提——`@astrojs/sitemap@3.7.6` 跟着 Astro 7.4 走。
