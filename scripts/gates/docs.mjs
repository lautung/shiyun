/**
 * 规格文档的相对链接死链检查。
 *
 * docs/spec/ 是本项目的唯一真源（见 CONTRIBUTING.md），而这十几份文件之间有上百条相对链接。
 * 改规格的人会移动、重命名、删除文件，链接随之失效——这类错误 build 不报、tsc 不报、
 * gates:content 与 gates:render 也都不看 docs/，只有下一次有人点开才知道。
 *
 * 纯函数 checkDocLinks 吃全部输入（不读磁盘），由薄 CLI 负责读文件、打印、退出。
 *
 * 只验相对链接，两类刻意不验：
 *   - 外链（https://github.com/.../blob/main/...）指向远端 main，本地无从判定；
 *   - 锚点（#section）要解析标题 slug，误报风险高于收益——文件在就算通过。
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { posix, resolve } from 'node:path';

/** 只扫 docs/：规格与 ADR 是真源；根目录 README 的链接多为徽章外链。 */
const DOC_ROOT = 'docs';

const FENCE = /^\s*(?:```|~~~)/;
const INLINE_CODE = /`[^`]*`/g;
const LINK = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g;

/** 协议开头（http: / mailto: / tel:）、协议相对（//host）、纯锚点（#note）都不是仓库内路径。 */
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;

/**
 * 取出 markdown 里的链接目标（不含外链与纯锚点），带 1 基行号。
 * 围栏代码块与行内代码里的 `](` 形态不算链接——规格里满是 CSS/HTML 示例，不剥会误报。
 */
export function extractLinks(markdown) {
  const links = [];
  const lines = String(markdown).split(/\r?\n/);
  let inFence = false;

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index];
    if (FENCE.test(raw)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const line = raw.replace(INLINE_CODE, '');
    for (const match of line.matchAll(LINK)) {
      const target = match[1];
      if (EXTERNAL.test(target)) continue;
      const [pathPart] = target.split('#');
      if (pathPart === '') continue;
      links.push({ target, path: pathPart, line: index + 1 });
    }
  }

  return links;
}

/**
 * @param {{ files: Array<{ path: string, text: string }>, exists: (repoPath: string) => boolean }} input
 *   files[].path 是相对仓库根的 posix 路径；exists 判仓库内路径是否存在。
 * @returns {Array<{ code: string, requirement: string, actual: string, fix: string }>}
 */
export function checkDocLinks({ files, exists }) {
  const violations = [];

  for (const file of files) {
    for (const { target, path: rawPath, line } of extractLinks(file.text)) {
      let decoded = rawPath;
      try {
        decoded = decodeURIComponent(rawPath);
      } catch {
        // 百分号不是合法转义时保留原样，交给 exists 判——「读不懂」不是「合格」。
      }

      const repoPath = posix.normalize(posix.join(posix.dirname(file.path), decoded));
      const where = `${file.path}:${line} → ${target}`;

      if (repoPath === '..' || repoPath.startsWith('../')) {
        violations.push({
          code: 'link-escapes-repo',
          requirement: '相对链接必须落在仓库内',
          actual: `${where}（解析为 ${repoPath}，越出仓库根）`,
          fix: '改成仓库内的相对路径；确实要指外站就写完整 https:// 链接',
        });
        continue;
      }

      if (!exists(repoPath)) {
        violations.push({
          code: 'dead-link',
          requirement: '相对链接必须指向存在的文件',
          actual: `${where}（解析为 ${repoPath}，不存在）`,
          fix: '改链接目标，或补上被指向的文件',
        });
      }
    }
  }

  return violations;
}

/** 递归收集 docs/ 下的 .md；path 一律用相对仓库根的 posix 形态。 */
function collectMarkdown(root, dir) {
  const files = [];
  for (const entry of readdirSync(resolve(root, dir), { withFileTypes: true })) {
    const child = posix.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectMarkdown(root, child));
    } else if (entry.name.endsWith('.md')) {
      files.push({ path: child, text: readFileSync(resolve(root, child), 'utf8') });
    }
  }
  return files;
}

function report(violations) {
  for (const violation of violations) {
    console.error(`✗ 需要：${violation.requirement}`);
    console.error(`  现在：${violation.actual}`);
    console.error(`  修：${violation.fix}`);
  }
  console.error(`\n规格链接检查未通过（${violations.length} 项）。`);
}

function main() {
  const root = process.cwd();
  const files = collectMarkdown(root, DOC_ROOT);
  const violations = checkDocLinks({
    files,
    exists: (repoPath) => existsSync(resolve(root, repoPath)),
  });

  if (violations.length > 0) {
    report(violations);
    process.exitCode = 1;
    return;
  }

  const checked = files.reduce(
    (total, file) => total + extractLinks(file.text).length,
    0,
  );
  console.log(`规格链接检查通过：${files.length} 份文档、${checked} 条相对链接。`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
