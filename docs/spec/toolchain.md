# 工具链版本：Vike HTML-only 与 Node 的下限锁定

本文件定**这个仓库用哪些版本、在哪里构建、版本错了谁负责报错**。它不是安装建议，而是安装、检查与部署必须共同满足的契约。页面形态归各页规格，内容校验分层归 [`content-growth.md`](./content-growth.md)，架构取舍归 [`ADR 0001`](../adr/0001-vike-html-only.md)。

- **适用**：`package.json`、`.npmrc`、`.node-version`、`package-lock.json`、`pages/+config.ts`、Tailwind CSS 的 Vite 接入、`scripts/gates/content.mjs` 与构建产物门禁。
- **来源**：决策票 [#21](https://github.com/lautung/shiyun/issues/21) 及 Vike HTML-only 迁移决策。版本下限由依赖声明与运行时要求共同确定，不凭记忆放宽。
- **一句话立场**：**版本、渲染模式和 lockfile 都是可执行约束**；本地安装先拦，CI 用同一套命令复验，部署前再验。

## 1 唯一版本基线

| 项 | 地板 | 约束位置 |
|---|---|---|
| Node | **≥ 22.23.4** | `package.json.engines.node`、`.node-version` |
| npm | **≥ 10.8.2** | `package.json.engines.npm`、`packageManager` |
| Vike | **^0.4.271** | `dependencies.vike` |
| vike-react | **^0.6.33** | `dependencies.vike-react` |
| React ／ react-dom | **^19.3.1** | `dependencies` |
| Vite | **^8.4.1** | `devDependencies.vite` |
| Tailwind CSS ／ `@tailwindcss/vite` | **^4.3.5** | `devDependencies` |
| TypeScript | **^7.0.2** | `devDependencies.typescript` |

- 取**所有直接依赖与已安装依赖引擎要求中的最高地板**。若新增依赖抬高 Node 或 npm 下限，同一次变更必须更新本表、`engines`、`.node-version` 与门禁预期，不能只在文档里写「建议升级」。
- 直接依赖使用 caret；精确解析结果只由已提交的 `package-lock.json` 提供。Vike 仍是 `0.x`，`^0.4.271` 只允许 `0.4.x`，不得把主版本为 0 误当成可跨 minor 升级。
- TypeScript 7 默认开启 `noUncheckedSideEffectImports`，副作用导入（如 `import '../styles/site.css'`）必须能解析到模块声明，否则报 `TS2882`。样式由 Vite 处理，因此 `tsconfig.json` 的 `types` 必须包含 `vite/client`（它提供 `declare module '*.css'`）。新增其他由打包器处理的资源类型时，同样要补对应声明，**不要**用关闭该选项来换绿。
- YAML 仍是内容源；Stitch 只提供设计与 token，不是内容存储或运行时依赖。

## 2 渲染与构建模式

- 页面采用 Vike ＋ vike-react 的 **HTML-only**：`meta.Page.env = { server: true, client: false }`，并显式设置 `isClientRuntimeLoaded: false`，不启用水合，预渲染全部页面。
- 首版**零客户端 JavaScript**。JSON-LD 不算客户端脚本；其他 `<script>`、事件处理器与运行时依赖都违反硬门，先改 [`no-script-policy.md`](./no-script-policy.md) 再改实现。
- 样式使用 **Tailwind CSS 4**，通过 `@tailwindcss/vite` 接入 Vite；不得另立一套与 Stitch token 脱节的样式系统。
- Vike 的原始输出在 `dist/client/`。`npm run build` 必须运行 `scripts/normalize-dist.mjs`，把产物规范化并复制到 **`dist/`**；`npm run preview`、门禁和 Cloudflare Pages Direct Upload 都以规范化后的 `dist/` 为唯一输入。
- 最终产物必须自包含，不依赖 Node 服务、Astro 运行时或 Cloudflare Workers。

## 3 构建环境

构建在本地或 GitHub Actions 执行，不使用 Cloudflare Pages Git 集成或 Workers Builds。

- 本地部署：`npm run deploy` → 完整门禁 → `wrangler pages deploy dist`。
- 自动部署：GitHub Actions 在 `main` 上用相同命令构建与验证，再上传同一个 `dist/`。
- Cloudflare Pages Direct Upload 只分发静态文件，不在 Cloudflare 侧执行 Node 构建；因此 Node、npm 与依赖约束必须落在本地和 CI。
- CI 通过 `actions/setup-node` 读取 `.node-version`；`.node-version` 是提示，`engine-strict` 与门禁才是硬约束。

## 4 四层门禁

| 层 | 位置 | 管什么 |
|---|---|---|
| 安装硬失败 | `.npmrc` → `engine-strict=true` | 让 `engines` 对 Node、npm 及整棵依赖树生效，不满足就停止安装 |
| 版本声明 | `package.json` → `engines`、`packageManager`、依赖范围 | 声明合格环境与直接依赖地板 |
| 确定性解析 | 已提交的 `package-lock.json` | 让 `npm ci` 装出同一棵依赖树 |
| 部署前复验 | `npm run gates:content`、`npm run gates:render`、类型检查与测试 | 检查实际安装版本、声明／lockfile 同步、HTML-only 与零 JS 产物 |

### 4.1 `gates:content` 必须失败闭合

1. `process.version` 满足 `engines.node`；`engines.node` 缺失或无法解析即失败。
2. `node_modules/vike/package.json` 的实际版本满足 `^0.4.271`；缺失、不可解析或低于地板即失败。
3. `vike-react`、`react`、`react-dom`、`vite`、`tailwindcss` 与 `@tailwindcss/vite` 都在 `package.json` 中声明，并由 `npm ci` 按 lockfile 安装。
4. `package-lock.json` 存在；所有直接依赖都出现在 lockfile 根条目并有满足声明范围的解析版本。
5. 声明缺失、版本无法解析或依赖未安装都算违例，**不得跳过检查**。失败信息必须给出 `npm ci`、升级 Node／npm 或 `npm i` 重建并提交 lockfile 的修法。

npm 地板由安装时的 `engine-strict` 负责；版本门禁不重复实现同一规则。

### 4.2 产物门禁

`npm run gates:render` 必须确认：`dist/` 包含规范化后的静态页面；没有非 JSON-LD 的客户端脚本；内部链接与页面数量满足 [`acceptance.md`](./acceptance.md)。开发服务器通过不代表产物合格。

## 5 开发与升级命令

```bash
npm ci                 # 唯一复现安装方式
npm run dev            # Vike 开发服务器
npm run check          # TypeScript 类型检查
npm test               # Node 内置测试
npm run build          # 内容门禁 + Vike 预渲染 + dist 规范化
npm run preview        # 预览规范化后的 dist/
npm run gates          # 完整构建与产物门禁，部署前必过
npm run deploy         # 完整门禁后 Direct Upload
```

- 新增或升级依赖时，同一次变更更新 `package.json` 与 `package-lock.json`；不要用无人验证的 `npm update` 批量替换。
- Vike、vike-react、React 与 Vite 的兼容版本一起评估，不单独追到最新大版本。
- 版本更新由 Dependabot 提 PR，人工审核后合并；CI 必须重跑安装、类型检查、测试与完整门禁。
- `engine-strict=true` 也作用于间接依赖。若被依赖抬高引擎要求，正确修法是升级 Node 或调整依赖版本，**不是删除 `.npmrc` 这行**。

## 6 失败时怎么修

| 现象 | 谁报的 | 修法 |
|---|---|---|
| `npm i` / `npm ci` 报 `EBADENGINE` | `.npmrc` ＋ `engines` | 升 Node 到 ≥ 22.23.4、npm 到 ≥ 10.8.2；不要绕过 engine-strict |
| `npm ci` 报 lockfile 不同步 | npm | 跑 `npm i` 重建并提交 `package-lock.json` |
| 版本门禁报 Vike 或 React 栈版本不符 | `gates:content` | 查 `npm ls vike vike-react react react-dom vite`；按本表修正声明后 `npm i` |
| 产物出现客户端脚本 | 产物门禁 | 删除脚本与水合；确需交互时先改零 JS 政策与 ADR |
| `dist/` 只有 `client/` 子目录 | 构建／规范化步骤 | 修复 `normalize-dist.mjs`，确保最终输入是规范化后的 `dist/` |
| 类型检查失败 | `npm run check` | 修 TypeScript／React 类型，不降低 `strict` 来换绿 |
| 类型检查报 `TS2882` 副作用导入找不到声明 | `npm run check` | 在 `tsconfig.json` 的 `types` 补 `vite/client`，或为该资源类型补 `declare module`；不要关掉 `noUncheckedSideEffectImports` |

## 7 什么时候重估

- Vike 或 vike-react 出现不兼容的下一 minor：先验证 HTML-only 与 React 19 组合，再更新本文件与 lockfile。
- Node 22 进入 EOL（2027-04）：抬到当时的 Active LTS，并重算全部依赖引擎要求。
- 任一依赖要求高于本表地板：先升工具链，再升级依赖。
- 首版之后提出客户端交互：先写新 ADR，重新评审零 JS 硬门；不得以「性能预算还有余量」为由直接启用水合。
