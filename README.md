# 诗韵 · Shiyun

中国古诗词静态网页项目。

以纯静态方式呈现古诗词内容，追求简洁、雅致、可长期维护的阅读体验。本项目同时作为一个规范的 GitHub 仓库样板：具备统一的换行符与编码约定，并以**项目级**方式内置一套工程技能（agent skills）。

## 当前状态

工程脚手架已落地：Vike ＋ vike-react ＋ React ＋ TypeScript，采用 HTML-only（`meta.Page.env = { server: true, client: false }` ＋ `isClientRuntimeLoaded: false`）预渲染，首版零客户端 JavaScript；样式使用 Tailwind CSS 4。Node 与 npm 版本在 `npm i` 时硬失败，类型检查、测试、内容门禁与静态构建由 GitHub Actions 统一验证，`main` 合并后自动部署到 Cloudflare Pages（Direct Upload）。Vike 原始产物 `dist/client/` 会由构建脚本规范化并复制为最终 `dist/`。当前已有首页、诗单、诗人、方法页和 404 的工程骨架，真实诗词内容与最终视觉尚未接入。YAML 是内容唯一真源；Stitch 只提供设计与 token。

## 目录结构

```
.
├── .workbuddy/
│   └── skills/                 # 项目级技能（仅对本项目生效，见下文）
├── docs/
│   ├── adr/                    # 架构决策记录
│   └── spec/                   # 站点规格：写作规范、定译表等
├── scripts/
│   ├── normalize-dist.mjs      # dist/client/ → 最终 dist/，移除未引用脚本
│   ├── generate-sitemap.mjs    # 从最终 HTML 清单生成 sitemap
│   └── gates/
│       ├── content.mjs         # 工具链版本自检（纯函数 + 薄 CLI）
│       ├── render.mjs          # 零 JS、canonical、链接与 sitemap 门禁
│       └── content*.test.mjs   # 自检的测试（tsx --test）
├── pages/                      # Vike 路由页面、+Head / +Layout 与 + 配置
├── src/
│   ├── components/             # React 服务端渲染组件
│   ├── content/                # 诗词、诗人、讲解的 Zod schema 与测试
│   ├── data/                   # 主题词表
│   └── lib/                    # 构建期内容加载与站点配置
├── styles/
│   └── site.css                # Tailwind CSS 4 入口与 token
├── public/                     # 静态资源与无脚本根路径跳转页
├── .github/                    # Actions、Issue / PR 模板、Dependabot
├── skills-lock.json            # 技能来源与版本锁定，便于复现与更新
├── package.json                # engines / packageManager / caret 依赖
├── package-lock.json           # 提交进仓库，确定性只由它提供
├── tsconfig.json               # React / Vike strict 类型配置
├── .npmrc                      # engine-strict=true（engines 从警告变硬失败）
├── .node-version               # 提示用：Volta / nvm 自动切换
├── vite.config.ts              # Tailwind CSS 4 的 Vite 插件
├── .gitattributes              # 统一 LF 换行、二进制标记
├── .editorconfig               # 编码 / 缩进约定
├── .gitignore
├── CONTRIBUTING.md             # 贡献流程与验证要求
├── CODE_OF_CONDUCT.md          # Contributor Covenant 2.1
├── SECURITY.md                 # 私密漏洞报告政策
├── LICENSE                     # 代码 MIT
├── LICENSE-CONTENT             # 自建内容 CC BY-SA 4.0
├── AGENTS.md                   # 面向 AI 协作的项目约定
└── README.md
```

## 本地开发

```bash
npm ci                 # 按 lockfile 装依赖（复现用；npm i 只用于重建 lockfile）
npm run dev            # 开发服务器
npm run build          # 内容门禁 + Vike 预渲染 + dist/client/ 规范化到 dist/
npm run preview        # 预览最终 dist/ 静态产物
npm run check          # TypeScript / React 类型检查
npm run gates          # 版本、内容、构建与产物门禁（部署前必过）
npm test               # tsx --test，跑工具链、内容 schema 与加载器断言
npm run deploy         # 完整门禁后部署到 Cloudflare（需本机登录）
```

版本不对时**装不上依赖**（`.npmrc` 的 `engine-strict=true`），装上了也有 `npm run gates` 兜底。地板值与推导见 [`docs/spec/toolchain.md`](docs/spec/toolchain.md)。

## CI/CD 与分支保护

- Pull Request 运行类型检查、测试与完整构建门禁；必需状态检查名为 `check`。
- `main` 推送在检查通过后自动部署到 Cloudflare Pages（Direct Upload），Pages 项目名为 `shiyun`，生产分支为 `main`，部署任务使用 `production` 环境。
- `main` 要求通过 PR 合并、状态检查通过、分支保持最新、至少 1 个审批；禁止强推与删除。管理员豁免审批，避免单人仓库无法合并自己的 PR。
- 本地 `npm run deploy` 保留为手动部署通道。

首次配置自动部署时，在 GitHub 仓库的 Settings → Secrets and variables → Actions 中新增：

| Secret | 用途 |
|---|---|
| `CLOUDFLARE_API_TOKEN` | 具备目标账户 **Cloudflare Pages → Edit** 权限的 API Token |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare 账户 ID |

部署前会幂等检查并创建 Pages 项目 `shiyun`。若 `<项目名>.pages.dev` 已被占用，Cloudflare 会自动追加后缀；准确地址以初始化脚本与部署日志输出为准，本项目当前为 `shiyun-4eq.pages.dev`。自定义域名可在 Cloudflare Pages 项目中按需绑定。

## 项目级技能

技能通过官方 `skills` CLI 以**项目级**（`--copy`，非 `--global`）方式安装，统一存放于本项目的 `.workbuddy/skills/`，不会写入用户级目录，因此不影响其他项目。

- 工程技能：27 个，来源于 [mattpocock/skills](https://github.com/mattpocock/skills)（稳定技能集，不含 `in-progress` / `misc` 实验性技能）
- Stitch 设计技能：16 个，来源于 [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills)（`stitch-design`、`stitch-build`、`stitch-utilities` 三个插件包）
- 技能总数：43 个
- 版本锁定：`skills-lock.json`（记录来源仓库 commit 与内容哈希）

> `skills` CLI 的 `codebuddy` 目标默认写入 `.codebuddy/skills/`；本仓库按约定将安装结果统一迁移到 `.workbuddy/skills/`，不保留第二套项目级副本。Stitch 技能依赖 Stitch MCP 服务，安装技能本身不会配置该服务或 API 密钥。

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
| 代码（Vike / React 站点、页面模板、构建脚本） | MIT | `LICENSE` |
| 内容（自建英译、四类注释、拼音数据、方法页长文、站点文案） | CC BY-SA 4.0 | `LICENSE-CONTENT` |
| 原诗文本与诗题汉字（20 首，唐五代宋） | 公有领域 | — |
| 字体 Noto Serif SC、Source Serif 4 | SIL OFL 1.1 | `public/fonts/OFL.txt` |

裁判依据、页脚固定文案与音频授权前置条件见 [`docs/spec/licensing.md`](docs/spec/licensing.md)——它是许可的唯一真源。

代码与自建内容的两份仓库许可已创建；字体许可 `public/fonts/OFL.txt` 随字体资源落地时发布。
