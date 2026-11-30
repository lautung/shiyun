# AGENTS.md

本文件是本仓库面向 AI 协作的唯一配置源。

## 项目

诗韵（Shiyun）——中国古诗词静态网页。纯静态，无构建步骤时不引入打包器；如后续需要构建，优先保持产物可直接托管于任意静态服务。

## 约定

- 文本文件一律 UTF-8 + LF（由 `.gitattributes`、`.editorconfig` 保证）。
- 中文文案使用中文全角标点；代码、配置、路径中使用 ASCII 直引号。
- 提交信息使用中文，格式：`<类型>: <简述>`，类型取 `feat` / `fix` / `docs` / `chore` / `refactor`。
- 不提交 `node_modules/`、构建产物、`.env` 及本地缓存。

## 技能

工程技能位于 `.workbuddy/skills/`，为**项目级**安装，不影响其他项目。来源与版本见 `skills-lock.json`；更新方式见 `README.md`。

涉及计划评审、需求拆解、TDD、代码评审等任务时，优先使用对应技能（如 `grilling`、`tdd`、`code-review`、`to-tickets`）。
