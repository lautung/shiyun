# 参与贡献

感谢你关注诗韵（Shiyun）。本仓库目前主要维护站点工程、内容数据与文档；外部投稿尚未开放。欢迎修复问题、改进文档和提出不会破坏现有内容规范的建议。

## 开始之前

1. 阅读 [README](README.md) 与 [AGENTS.md](AGENTS.md)。
2. 涉及内容或规格的改动，先阅读 [`docs/spec/`](docs/spec/) 中对应文档；规格是唯一真源。
3. 提交 Issue 前请搜索已有问题。安全漏洞请遵循 [SECURITY.md](SECURITY.md)，不要公开提交。
4. 所有交流遵守 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。

## 本地开发

需要 Node.js ≥ 22.23.4、npm ≥ 10.8.2。仓库锁定的 npm 版本见 `package.json`。

```bash
npm ci
npm run dev
npm run check
npm test
npm run gates
```

- `npm run check`：TypeScript / React / Vike 类型检查。
- `npm test`：通过 `tsx --test` 运行 Node 测试，覆盖工具链、内容 schema 与加载器。
- `npm run gates`：工具链与内容门禁、Vike HTML-only 预渲染、`dist/client/` 到 `dist/` 的规范化与产物门禁。
- 页面必须满足 `meta.Page.env = { server: true, client: false }` 与 `isClientRuntimeLoaded: false`，首版不引入客户端 JavaScript；确需交互时先修改零 JS 政策与 ADR。
- 最终交付目录是 `dist/`，不是 `dist/client/`；Cloudflare Pages Direct Upload 只上传规范化后的产物。
- 新增依赖时必须同时提交 `package-lock.json`，不要用 `npm update` 代替显式升级。

## 提交变更

1. 从 `main` 创建功能分支，例如 `fix/poem-link` 或 `docs/security-policy`。
2. 一个提交只做一件事；保持现有 UTF-8 + LF 换行。
3. 提交信息使用中文，格式为 `<类型>: <简述>`，类型限 `feat` / `fix` / `docs` / `chore` / `refactor`。
4. 推送分支并创建 Pull Request，不要直接推送 `main`。
5. PR 必须通过必需检查，且 PR 对话全部解决；仓库当前不要求审批（单人维护，自审自合）。
6. 内容改动还需通过对应的人工审校流程，自动检查不能替代母语审校。

## 内容与许可

- 原诗文本须为公有领域；译文、注释、拼音、方法页正文与站点文案按 CC BY-SA 4.0 贡献。
- Vike / React 代码与构建脚本按 MIT 贡献；字体按 SIL OFL 1.1 分发。
- 四类内容的边界见 [`docs/spec/licensing.md`](docs/spec/licensing.md)，不要在页面或文档中另立许可口径。
- 不接受与上述许可冲突的稿件，不另设 CLA。

## Pull Request 清单

- [ ] 已阅读相关规格，未引入运行时后端。
- [ ] `npm run check`、`npm test`、`npm run gates` 全部通过。
- [ ] 依赖变更已更新 lockfile，并通过 `npm audit`。
- [ ] 文档、配置与行为变更保持一致。
- [ ] 未提交 `node_modules/`、`dist/`、`.env` 或本地缓存。
- [ ] 不包含安全漏洞细节、凭据或个人隐私数据。

维护者可能要求修改后再合并。请保持讨论聚焦技术事实与项目目标。
