import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { findScripts } from '../lib/html-scripts.mjs';

const root = process.cwd();
const dist = resolve(root, 'dist');
const siteUrl = process.env.SITE_URL ?? 'https://shiyun.lautung.com';
const violations = [];

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

function existsAsFile(path) {
  return existsSync(path) && statSync(path).isFile();
}

function resolveLocalTarget(pathname) {
  const clean = pathname.split(/[?#]/, 1)[0];
  if (!clean || clean === '/') return resolve(dist, 'index.html');

  const relativePath = clean.replace(/^\/+/, '');
  const candidates = [
    resolve(dist, relativePath),
    resolve(dist, relativePath, 'index.html'),
    resolve(dist, `${relativePath}.html`),
    resolve(dist, relativePath.replace(/\/$/, ''), 'index.html'),
  ];
  return candidates.find((candidate) => existsAsFile(candidate) || existsSync(candidate));
}

function checkInternalReferences(htmlPath, html) {
  const references = [
    ...html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi),
  ].map((match) => match[1]);

  for (const reference of references) {
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(reference)) continue;
    const pathname = reference.startsWith('/') ? reference : `/${reference}`;
    if (!resolveLocalTarget(pathname)) {
      violations.push({
        file: htmlPath,
        message: `内部链接无对应产物：${reference}`,
      });
    }
  }
}

if (!existsSync(dist)) {
  console.error('找不到 dist/；请先运行 npm run build。');
  process.exit(1);
}

const files = walk(dist);
const htmlFiles = files.filter((path) => path.endsWith('.html')).sort((a, b) => a.localeCompare(b));
const scriptFiles = files.filter((path) => /\.(?:m?js)$/.test(path));

if (htmlFiles.length === 0) violations.push({ file: dist, message: '没有 HTML 产物' });
if (!existsSync(resolve(dist, '404.html'))) {
  violations.push({ file: dist, message: '缺少 404.html' });
}
if (scriptFiles.length > 0) {
  for (const path of scriptFiles) {
    violations.push({ file: path, message: '首版零 JS 门禁不允许 .js/.mjs 产物' });
  }
}

for (const htmlPath of htmlFiles) {
  const html = readFileSync(htmlPath, 'utf8');
  const relativePath = htmlPath.slice(dist.length + 1).replaceAll('\\', '/');

  const scripts = findScripts(html);
  for (const script of scripts) {
    if (!/\btype=["']application\/ld\+json["']/i.test(script[1])) {
      violations.push({ file: relativePath, message: '存在非 application/ld+json 的 script 标签' });
    }
  }

  const titles = [...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)];
  const titleText = titles.length === 1 ? titles[0][1].trim() : '';
  const isHome = relativePath === 'en/index.html';
  const validTitle = isHome
    ? titleText === 'Shiyun · Chinese Poems, Line by Line'
    : titleText.endsWith(' · Shiyun');
  if (titles.length !== 1 || !validTitle) {
    violations.push({ file: relativePath, message: isHome
      ? '<title> 必须唯一且命中首页完整锁形'
      : '<title> 必须唯一且以「 · Shiyun」结尾' });
  }

  const canonicals = [...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi)];
  if (canonicals.length !== 1) {
    violations.push({ file: relativePath, message: 'canonical 必须恰有 1 个' });
  } else {
    const href = canonicals[0][0].match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (!href || !href.startsWith(`${siteUrl}/`)) {
      violations.push({ file: relativePath, message: 'canonical 必须是本站绝对 URL' });
    }
  }

  const ogUrls = [...html.matchAll(/<meta\b[^>]*\bproperty=["']og:url["'][^>]*>/gi)];
  if (ogUrls.length !== 1) {
    violations.push({ file: relativePath, message: 'og:url 必须恰有 1 个' });
  } else {
    const content = ogUrls[0][0].match(/\bcontent=["']([^"']+)["']/i)?.[1];
    const canonicalHref = canonicals[0]?.[0].match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (content !== canonicalHref) {
      violations.push({ file: relativePath, message: 'og:url 必须等于 canonical' });
    }
  }

  checkInternalReferences(relativePath, html);
}

const sitemapPath = resolve(dist, 'sitemap-0.xml');
if (!existsSync(sitemapPath)) {
  violations.push({ file: 'sitemap-0.xml', message: '缺少 sitemap-0.xml' });
} else {
  const sitemap = readFileSync(sitemapPath, 'utf8');
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  for (const htmlPath of htmlFiles) {
    const relativePath = htmlPath.slice(dist.length + 1).replaceAll('\\', '/');
    if (relativePath === '404.html' || relativePath === 'index.html') continue;
    const pathname = `/${relativePath.replace(/\/index\.html$/, '').replace(/\.html$/, '')}/`;
    const expected = new URL(pathname, siteUrl).toString();
    if (!locations.includes(expected)) {
      violations.push({ file: relativePath, message: `sitemap 缺少 ${expected}` });
    }
  }
}

if (violations.length > 0) {
  for (const violation of violations) {
    console.error(`✗ ${violation.file}: ${violation.message}`);
  }
  console.error(`\n渲染门禁未通过（${violations.length} 项）。`);
  process.exit(1);
}

console.log(`渲染门禁通过：${htmlFiles.length} 个 HTML，0 个客户端脚本。`);
