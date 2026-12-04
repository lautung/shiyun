/**
 * 工具链版本自检。
 *
 * 纯函数 checkToolchain 吃全部输入（不读 process.version、不读磁盘），由薄 CLI 负责
 * 读文件、打印、退出。为什么断言这四件事、失败该怎么修，见 docs/spec/toolchain.md §4.1。
 *
 * npm 的版本地板不在这里断言：它由 .npmrc 的 engine-strict 在安装时拦（engines.npm），
 * 一条规则只在一层实现。这个门管的是「装完之后仍然可能错了」的那几件事。
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

/** Vike 的 0.x caret 锁定 minor；唯一真源是 docs/spec/toolchain.md §1。 */
const VIKE_MAJOR = 0;
const VIKE_MINOR = 4;

/** 把 "22.23.4" 解析成 [22, 23, 4]；解析不了返回 null。 */
function parseVersion(raw) {
  if (typeof raw !== 'string') return null;
  const match = /^\d+\.\d+\.\d+$/.exec(raw.trim());
  if (!match) return null;
  return match[0].split('.').map(Number);
}

/** a < b 返回负数，相等返回 0，a > b 返回正数。 */
function compareVersions(a, b) {
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) return a[index] - b[index];
  }
  return 0;
}

/**
 * 只支持我们自己会写的两种形态，不为两条断言引 semver 库：
 *   ">=x.y.z" —— engines 的地板
 *   "^x.y.z"  —— 直接依赖的 caret 范围（>= x.y.z 且同一主版本）
 * 读不懂返回 null，调用方必须把它当成违例——「读不懂」不是「合格」。
 */
function satisfiesRange(version, range) {
  const actual = parseVersion(version);
  if (!actual || typeof range !== 'string') return null;

  const caret = /^\^\s*(\d+\.\d+\.\d+)$/.exec(range.trim());
  if (caret) {
    const floor = parseVersion(caret[1]);
    if (compareVersions(actual, floor) < 0) return false;
    // caret 保留最左侧非零位：^7.4.13 → <8，^0.9.12 → <0.10，^0.0.3 → <0.0.4。
    if (floor[0] > 0) return actual[0] === floor[0];
    if (floor[1] > 0) return actual[0] === 0 && actual[1] === floor[1];
    return actual[0] === 0 && actual[1] === 0 && actual[2] === floor[2];
  }

  const gte = /^>=\s*(\d+\.\d+\.\d+)$/.exec(range.trim());
  if (gte) {
    return compareVersions(actual, parseVersion(gte[1])) >= 0;
  }

  return null;
}

function checkNode(nodeVersion, range) {
  const verdict = satisfiesRange(nodeVersion, range);
  if (verdict === true) return [];

  if (verdict === null) {
    return [
      {
        code: 'node-range-unreadable',
        requirement: 'engines.node 写成 >=x.y.z',
        actual: `engines.node = "${range}"`,
        fix: '把 engines.node 改成 >=x.y.z 形态（自检只认这一种，不为它引 semver 库）',
      },
    ];
  }

  return [
    {
      code: 'node-below-engines',
      requirement: `Node ${range}`,
      actual: `Node ${nodeVersion}`,
      fix: '升 Node 到 .node-version 里的版本（Volta / nvm 可自动切换）',
    },
  ];
}

function checkVike(vikeVersion, manifest) {
  const declared = manifest?.dependencies?.vike ?? manifest?.devDependencies?.vike;
  if (!declared) {
    return [
      {
        code: 'vike-not-declared',
        requirement: 'package.json 的 dependencies 或 devDependencies 声明 vike',
        actual: '读不到 vike 直接依赖声明',
        fix: '把 vike 加回直接依赖，并与 lockfile 同步',
      },
    ];
  }

  const installed = parseVersion(vikeVersion);
  if (!installed) {
    return [
      {
        code: 'vike-not-installed',
        requirement: `vike ${declared}（实际安装）`,
        actual: 'node_modules/vike 读不到版本',
        fix: '跑 npm ci 装到 lockfile；范围不对就改 package.json 并重跑 npm i',
      },
    ];
  }

  if (installed[0] !== VIKE_MAJOR || installed[1] !== VIKE_MINOR) {
    return [
      {
        code: 'vike-version-mismatch',
        requirement: `vike ${VIKE_MAJOR}.${VIKE_MINOR}.x（实际安装，见 docs/spec/toolchain.md §1）`,
        actual: `vike ${vikeVersion}`,
        fix: '查 npm ls vike vike-react；升级 Vike 时同步升级 vike-react',
      },
    ];
  }

  return [];
}

/**
 * lockfile 存在；package.json 的每个直接依赖都在 lockfile 根条目里声明，
 * 且解析成满足声明范围的版本。不重算整棵树的哈希——那是 npm ci 的活，也慢。
 */
function checkLockfile(manifest, lockfile) {
  if (!lockfile?.packages) {
    return [
      {
        code: 'lockfile-missing',
        requirement: 'package-lock.json（提交进仓库）',
        actual: '读不到 package-lock.json',
        fix: '跑 npm i 生成 lockfile，并提交',
      },
    ];
  }

  const declared = { ...manifest?.dependencies, ...manifest?.devDependencies };
  const rootEntry = lockfile.packages[''] ?? {};
  const declaredInRoot = { ...rootEntry.dependencies, ...rootEntry.devDependencies };
  const names = Object.keys(declared);

  const notInRoot = names.filter((name) => !(name in declaredInRoot));
  if (notInRoot.length > 0) {
    return [
      {
        code: 'lockfile-out-of-sync',
        requirement: `lockfile 根条目声明 ${names.join('、')}`,
        actual: `根条目缺 ${notInRoot.join('、')}`,
        fix: '跑 npm i 重建 lockfile，并提交',
      },
    ];
  }

  const unresolved = names.filter((name) => !lockfile.packages[`node_modules/${name}`]?.version);
  if (unresolved.length > 0) {
    return [
      {
        code: 'lockfile-out-of-sync',
        requirement: `lockfile 解析出 ${names.join('、')}`,
        actual: `缺 ${unresolved.join('、')} 的解析条目`,
        fix: '跑 npm i 重建 lockfile，并提交',
      },
    ];
  }

  const drifted = names.filter(
    (name) =>
      satisfiesRange(lockfile.packages[`node_modules/${name}`].version, declared[name]) !== true,
  );
  if (drifted.length > 0) {
    return [
      {
        code: 'lockfile-out-of-sync',
        requirement: drifted.map((name) => `${name} ${declared[name]}`).join('、'),
        actual: drifted
          .map((name) => `${name} ${lockfile.packages[`node_modules/${name}`].version}`)
          .join('、'),
        fix: '跑 npm i 重建 lockfile，并提交',
      },
    ];
  }

  return [];
}

export function checkToolchain({ nodeVersion, vikeVersion, manifest, lockfile }) {
  return [
    ...checkNode(nodeVersion, manifest?.engines?.node),
    ...checkVike(vikeVersion, manifest),
    ...checkLockfile(manifest, lockfile),
  ];
}

// ---------------------------------------------------------------------------
// 薄 CLI：唯一的 I/O 收口——读文件、打印、退出。规则全在纯函数里。
// ---------------------------------------------------------------------------

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

function report(violations) {
  for (const violation of violations) {
    console.error(`✗ 需要：${violation.requirement}`);
    console.error(`  现在：${violation.actual}`);
    console.error(`  修：${violation.fix}`);
  }
  console.error(`\n工具链自检未通过（${violations.length} 项）。修法见 docs/spec/toolchain.md §6。`);
}

function main() {
  const root = process.cwd();
  const violations = checkToolchain({
    nodeVersion: process.versions.node,
    vikeVersion: readJson(resolve(root, 'node_modules/vike/package.json'))?.version,
    manifest: readJson(resolve(root, 'package.json')),
    lockfile: readJson(resolve(root, 'package-lock.json')),
  });

  if (violations.length > 0) {
    report(violations);
    process.exitCode = 1;
    return;
  }

  console.log(`工具链自检通过：Node ${process.versions.node}、vike ${VIKE_MAJOR}.${VIKE_MINOR}.x。`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
