import { existsSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { generateSitemap } from './generate-sitemap.mjs';
import { findScripts } from './lib/html-scripts.mjs';

const root = process.cwd();
const dist = resolve(root, 'dist');
const client = resolve(dist, 'client');
const temporary = resolve(root, '.dist-client-tmp');
const siteUrl = process.env.SITE_URL ?? 'https://shiyun.lautung.com';

if (!existsSync(client)) {
  throw new Error('找不到 dist/client；Vike 构建可能未完成预渲染。');
}

rmSync(temporary, { recursive: true, force: true });
renameSync(client, temporary);
rmSync(dist, { recursive: true, force: true });
renameSync(temporary, dist);

const vikeNotFound = resolve(dist, '404/index.html');
if (existsSync(vikeNotFound)) {
  renameSync(vikeNotFound, resolve(dist, '404.html'));
  rmSync(resolve(dist, '404'), { recursive: true, force: true });
}

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

const htmlFiles = walk(dist).filter((path) => path.endsWith('.html'));

for (const htmlPath of htmlFiles) {
  const html = readFileSync(htmlPath, 'utf8');
  const scripts = findScripts(html);
  for (const script of scripts) {
    if (!/\btype=["']application\/ld\+json["']/i.test(script[1])) {
      throw new Error(`HTML-only 页面不允许客户端脚本：${relative(root, htmlPath)}`);
    }
  }
  if (/\brel=["']modulepreload["']/i.test(html)) {
    throw new Error(`HTML-only 页面不允许 modulepreload：${relative(root, htmlPath)}`);
  }
}

const scriptFiles = walk(dist).filter((path) => /\.(?:m?js)$/.test(path));
for (const path of scriptFiles) rmSync(path);
rmSync(resolve(dist, '.vite'), { recursive: true, force: true });

const urls = generateSitemap(dist, siteUrl);

console.log(
  `静态产物已规范化到 dist/：${htmlFiles.length} 个 HTML，${urls.length} 个 sitemap URL，移除 ${scriptFiles.length} 个未引用脚本。`,
);
