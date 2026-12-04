# 采用 Vike HTML-only 渲染静态诗词站点

诗韵的首版是内容优先、零客户端 JavaScript 的静态站点，YAML 是唯一内容源，Stitch 只提供设计与 token 源，不承担运行时职责。我们选择 Vike ＋ vike-react ＋ React ＋ TypeScript，以 `meta.Page.env = { server: true, client: false }` 和 `isClientRuntimeLoaded: false` 关闭水合与客户端运行时，并预渲染全部页面，让 React 只作为服务端模板语言；构建与门禁通过后，最终静态产物规范化为 `dist/`，直接上传 Cloudflare Pages。

## 考虑过的替代方案

- **React Router SPA／SSG**：客户端路由或脚本水合会增加首版不需要的交互成本，也不能自然形成与「零 JS」一致的构建边界。
- **Next.js 静态导出**：框架能力远超一个静态站点，导出模式还会对路由与渲染施加额外约束；没有收益值得换取这层框架锁定。
- **自定义 Vite 预渲染**：把路由发现、页面数据、head 与静态输出都自己拼，会把本可复用的框架契约变成仓库内部基础设施；首版不值得承担长期维护成本。
- **Astro**：原方案可以生成静态 HTML，但与已选定的 React 组件、Stitch 到 React 的落地路径及工具链不一致；迁移到 Vike 后不再保留两套页面模型。

## 后果

零 JS 是首版硬门，不是性能优化建议：任何非 JSON-LD 的客户端脚本都必须先修改 [`no-script-policy.md`](../spec/no-script-policy.md) 并重新做架构决策。React 组件必须能在禁用水合时完整渲染内容、CSS 锚点交互与无障碍语义；开发预览与生产预渲染的差异由同一套构建门禁约束。未来若引入客户端交互，应先写新 ADR，而不是悄悄把 `client` 打开。
