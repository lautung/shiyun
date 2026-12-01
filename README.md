# 诗韵 · Shiyun

中国古诗词静态网页项目。

以纯静态方式呈现古诗词内容，追求简洁、雅致、可长期维护的阅读体验。本项目同时作为一个规范的 GitHub 仓库样板：具备统一的换行符与编码约定，并以**项目级**方式内置一套工程技能（agent skills）。

## 当前状态

工具链骨架已落地：Astro 7 + Node 版本在 `npm i` 时硬失败，`npm run gates:content` 在部署前再验一次；页面只有一张占位页，真实内容与页面形态尚未开始建设。

## 目录结构

```
.
├── .workbuddy/
│   └── skills/                 # 项目级技能（仅对本项目生效，见下文）
├── docs/
│   └── spec/                   # 站点规格：写作规范、定译表等
├── scripts/
│   └── gates/
│       ├── content.mjs         # 工具链版本自检（纯函数 + 薄 CLI）
│       └── content*.test.mjs   # 自检的测试（node --test）
├── src/
│   └── pages/
│       └── index.astro         # 占位页，只为让 build 有东西可构建
├── skills-lock.json            # 技能来源与版本锁定，便于复现与更新
├── package.json                # engines / packageManager / caret 依赖
├── package-lock.json           # 提交进仓库，确定性只由它提供
├── .npmrc                      # engine-strict=true（engines 从警告变硬失败）
├── .node-version               # 提示用：Volta / nvm 自动切换
├── astro.config.mjs            # 显式 compressHTML: true
├── .gitattributes              # 统一 LF 换行、二进制标记
├── .editorconfig               # 编码 / 缩进约定
├── .gitignore
├── AGENTS.md                   # 面向 AI 协作的项目约定
└── README.md
```

## 本地开发

```bash
npm ci                 # 按 lockfile 装依赖（复现用；npm i 只用于重建 lockfile）
npm run dev            # 开发服务器
npm run build          # 构建到 dist/（纯静态，可直接托管）
npm run preview        # 预览构建产物
npm run gates          # 版本自检 + 构建（部署前必过）
npm test               # node --test，跑版本自检的断言
```

版本不对时**装不上依赖**（`.npmrc` 的 `engine-strict=true`），装上了也有 `npm run gates` 兜底。地板值与推导见 [`docs/spec/toolchain.md`](docs/spec/toolchain.md)。

## 项目级技能

技能来源于 [mattpocock/skills](https://github.com/mattpocock/skills)，通过官方 `skills` CLI 以**项目级**（`--copy`，非 `--global`）方式安装，安装位置为本项目的 `.workbuddy/skills/`，不会写入用户级目录，因此不影响其他项目。

- 技能数量：27 个（对应仓库 `.claude-plugin/plugin.json` 中的稳定技能集，不含 `in-progress` / `misc` 实验性技能）
- 版本锁定：`skills-lock.json`（记录来源仓库 commit 与内容哈希）

### 本项目只用项目级版本

用户级目录 `~/.workbuddy/skills/` 中存在同源的 27 个同名技能，但**无需在全局禁用**：技能加载顺序为「项目级 → 用户级 → 连接器 → 内置」，合并时按 `name` 去重，项目级条目先入列并胜出，用户级同名条目会被丢弃。

因此本项目实际生效的始终是 `.workbuddy/skills/` 下的副本；全局那份只在其他项目中生效。

### 更新技能

在项目根目录执行：

```bash
npx skills@latest update
```

如需重新安装或补齐（仍为项目级）：

```bash
npx skills@latest add mattpocock/skills --copy -a codebuddy
```

### 安装后的一次性初始化

技能集内包含 `setup-matt-pocock-skills`，用于配置 issue 跟踪方式、triage 标签与领域文档位置。首次在新仓库使用时执行：

```
/setup-matt-pocock-skills
```

## 许可

四类内容分别授权，**不共用一份许可**：

| 对象 | 许可 | 文件 |
|---|---|---|
| 代码（Astro 站点、页面模板、构建脚本） | MIT | `LICENSE` |
| 内容（自建英译、四类注释、拼音数据、方法页长文、站点文案） | CC BY-SA 4.0 | `LICENSE-CONTENT` |
| 原诗文本与诗题汉字（20 首，唐五代宋） | 公有领域 | — |
| 字体 Noto Serif SC、Source Serif 4 | SIL OFL 1.1 | `public/fonts/OFL.txt` |

裁判依据、页脚固定文案与音频授权前置条件见 [`docs/spec/licensing.md`](docs/spec/licensing.md)——它是许可的唯一真源。

> 三份许可文件随站点实现一并落地：规格已定，文件尚未创建。
