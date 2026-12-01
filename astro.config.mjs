import { defineConfig } from 'astro/config';

export default defineConfig({
  // Astro 7 把 compressHTML 的默认值从 true 改成 'jsx'，会按 JSX 规则剥掉行内元素
  // 之间的空格（<span>hello</span><em>world</em> → helloworld）。三层对照的每一行
  // 是「汉字 + 拼音 + 英文」，空格是排版语义而非可省的空白，所以显式写回 true：
  // 不把排版正确性押在别人下一版的默认值上。见 docs/spec/toolchain.md §2.4。
  compressHTML: true,
});
