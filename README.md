# 诗韵 · Shiyun

中国古诗词静态网页项目。

以纯静态方式呈现古诗词内容，追求简洁、雅致、可长期维护的阅读体验。本项目同时作为一个规范的 GitHub 仓库样板：具备统一的换行符与编码约定，并以**项目级**方式内置一套工程技能（agent skills）。

## 当前状态

仓库基础设施已就绪（Git、忽略规则、换行符/编码约定、项目级技能）。规格文档在 `docs/spec/` 逐步积累，页面与内容尚未开始建设。

## 目录结构

```
.
├── .workbuddy/
│   └── skills/            # 项目级技能（仅对本项目生效，见下文）
├── docs/
│   └── spec/              # 站点规格：写作规范、定译表等
├── skills-lock.json       # 技能来源与版本锁定，便于复现与更新
├── .gitattributes         # 统一 LF 换行、二进制标记
├── .editorconfig          # 编码 / 缩进约定
├── .gitignore
├── AGENTS.md              # 面向 AI 协作的项目约定
└── README.md
```

## 本地预览

纯静态页面可直接打开 `index.html`，或启动任意静态服务器：

```bash
npx serve .
```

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

代码与内容许可待定。
