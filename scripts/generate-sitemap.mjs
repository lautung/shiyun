import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function generateSitemap(dist, siteUrl) {
  if (!existsSync(dist)) throw new Error(`找不到静态产物目录：${dist}`);

  const walk = (directory) =>
    readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const path = resolve(directory, entry.name);
      return entry.isDirectory() ? walk(path) : [path];
    });

  const urlForHtml = (path) => {
    const relativePath = relative(dist, path).replaceAll('\\', '/');
    if (relativePath === 'index.html') return '/';
    return `/${relativePath.replace(/\/index\.html$/, '').replace(/\.html$/, '')}/`;
  };

  const htmlUrls = walk(dist)
    .filter((path) => path.endsWith('.html'))
    .sort((a, b) => a.localeCompare(b))
    .map(urlForHtml)
    .filter((url) => url !== '/404/');

  const urls = htmlUrls
    .filter((url) => url !== '/' || !htmlUrls.includes('/en/'))
    .map((url) => new URL(url, siteUrl).toString());

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((url) => `  <url><loc>${url}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${siteUrl}/sitemap-0.xml</loc></sitemap>\n</sitemapindex>\n`;

  writeFileSync(resolve(dist, 'sitemap-0.xml'), sitemap, 'utf8');
  writeFileSync(resolve(dist, 'sitemap.xml'), sitemap, 'utf8');
  writeFileSync(resolve(dist, 'sitemap-index.xml'), sitemapIndex, 'utf8');

  return urls;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = process.cwd();
  const siteUrl = process.env.SITE_URL ?? 'https://shiyun.lautung.com';
  const urls = generateSitemap(resolve(root, 'dist'), siteUrl);
  console.log(`已生成 sitemap：${urls.length} 个 URL。`);
}
