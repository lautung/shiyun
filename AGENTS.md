# AGENTS.md

本文件是本仓库面向 AI 协作的唯一配置源。

## 项目

诗韵（Shiyun）——中国古诗词静态网页。构建用 Vike ＋ vike-react ＋ React ＋ TypeScript，采用 HTML-only（`meta.Page.env = { server: true, client: false }` ＋ `isClientRuntimeLoaded: false`）预渲染，首版零客户端 JavaScript。最终静态产物 `dist/` 必须能直接托管于任意静态服务，并由 Cloudflare Pages Direct Upload 发布（不引入运行时后端）；Stitch 只是设计与 token 源。

## 约定

- 工具链地板：Node ≥ 22.23.4、npm ≥ 10.8.2、Vike ^0.4.271、vike-react ^0.6.33、React ^19.3.1、Vite ^8.4.1、Tailwind CSS ^4.3.5、TypeScript ^7.0.2。由 `.npmrc` 的 `engine-strict`（装的时候就失败）与 `npm run gates:content`（部署前再验）双拦；完整约束见 [`docs/spec/toolchain.md`](docs/spec/toolchain.md)，改版本先改那份。
- 文本文件一律 UTF-8 + LF（由 `.gitattributes`、`.editorconfig` 保证）。
- 中文文案使用中文全角标点；代码、配置、路径中使用 ASCII 直引号。
- 提交信息使用中文，格式：`<类型>: <简述>`，类型取 `feat` / `fix` / `docs` / `chore` / `refactor`。
- 不提交 `node_modules/`、构建产物、`.env` 及本地缓存。
- CI/CD：GitHub Actions 复用 `npm run check`、`npm test`、`npm run gates`、`npm audit --audit-level=high`；`main` 必需检查名为 `check`，通过后自动部署到 Cloudflare Pages（Direct Upload）。不要另立一套只在 CI 里运行的内容规则。
- 分支保护：`main` 必须 PR、检查通过、分支最新、PR 对话全部解决；禁止强推与删除。**不要求审批**（`required_approving_review_count = 0`），单人仓库自审自合。不得直接推送 `main`。
- 许可：代码 MIT、自建内容 CC BY-SA 4.0、字体 SIL OFL 1.1。唯一真源是 [`docs/spec/licensing.md`](docs/spec/licensing.md)，改许可只改它，别在别处另立说法。

## 技能

工程技能位于 `.workbuddy/skills/`，为**项目级**安装，不影响其他项目。来源与版本见 `skills-lock.json`；更新方式见 `README.md`。

涉及计划评审、需求拆解、TDD、代码评审等任务时，优先使用对应技能（如 `grilling`、`tdd`、`code-review`、`to-tickets`）。

### 口径：本项目只用项目级版本

本项目**只认** `.workbuddy/skills/` 下的副本。用户级目录 `~/.workbuddy/skills/` 里存在同源的 27 个同名技能，但不需要（也不应该）在全局禁用它们：

- 加载顺序是「项目级 → 用户级 → 连接器 → 内置」，合并时按 frontmatter 的 `name` 去重，**先出现的项目级条目胜出**，用户级同名条目不会再进入技能列表。
- 因此全局副本只在其他项目里生效，本项目看到的行为全部来自项目级文件（含 `disable-model-invocation` 等 frontmatter 字段）。
- 反例提醒：不要去改/删 `~/.workbuddy/skills/` 里的同名技能来"治重复"，那会影响其它项目，且不会改变本项目结果。

改动技能请只改 `.workbuddy/skills/`，并同步更新 `skills-lock.json`（用 `npx skills@latest update` 或按需 `add`）。
