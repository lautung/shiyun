import test from 'node:test';
import assert from 'node:assert/strict';

import { checkToolchain } from './content.mjs';

// 一组「全绿」的输入：本机的实际形态（package.json + lockfile 根条目 + 已安装的 astro）。
// 每条用例只改一处，让违例清单的差异只来自那处改动。
function greenInput(overrides = {}) {
  return {
    nodeVersion: '22.23.4',
    astroVersion: '7.4.13',
    manifest: {
      engines: { node: '>=22.23.4', npm: '>=10.8.2' },
      dependencies: { astro: '^7.4.13' },
    },
    lockfile: {
      lockfileVersion: 3,
      packages: {
        '': { dependencies: { astro: '^7.4.13' } },
        'node_modules/astro': { version: '7.4.13' },
      },
    },
    ...overrides,
  };
}

const codes = (violations) => violations.map((violation) => violation.code);

test('Node 低于 engines 地板时，报出一条 node 违例', () => {
  const violations = checkToolchain(greenInput({ nodeVersion: '22.12.0' }));

  assert.deepEqual(codes(violations), ['node-below-engines']);
});

test('Node 差一个 patch 到地板（22.23.3）也算违例', () => {
  const violations = checkToolchain(greenInput({ nodeVersion: '22.23.3' }));

  assert.deepEqual(codes(violations), ['node-below-engines']);
});

test('Node 正好等于地板（22.23.4）时通过', () => {
  const violations = checkToolchain(greenInput({ nodeVersion: '22.23.4' }));

  assert.deepEqual(codes(violations), []);
});

test('engines 写成自检读不懂的形态时违例，不当作合格', () => {
  const manifest = {
    engines: { node: '>=22' },
    dependencies: { astro: '^7.4.13' },
  };
  const violations = checkToolchain(greenInput({ manifest }));

  assert.deepEqual(codes(violations), ['node-range-unreadable']);
});

test('实际安装的 astro 主版本不是 7（装成 8）时违例', () => {
  const violations = checkToolchain(greenInput({ astroVersion: '8.0.0' }));

  assert.deepEqual(codes(violations), ['astro-major-mismatch']);
});

test('实际安装的 astro 主版本不是 7（装成 6）时违例', () => {
  const violations = checkToolchain(greenInput({ astroVersion: '6.4.8' }));

  assert.deepEqual(codes(violations), ['astro-major-mismatch']);
});

test('实际安装的 astro 是 7.4.13 时通过', () => {
  const violations = checkToolchain(greenInput({ astroVersion: '7.4.13' }));

  assert.deepEqual(codes(violations), []);
});

test('astro 根本没装上时违例', () => {
  const violations = checkToolchain(greenInput({ astroVersion: null }));

  assert.deepEqual(codes(violations), ['astro-not-installed']);
});

test('lockfile 不存在时违例', () => {
  const violations = checkToolchain(greenInput({ lockfile: null }));

  assert.deepEqual(codes(violations), ['lockfile-missing']);
});

test('lockfile 里缺一个直接依赖时违例', () => {
  const lockfile = { lockfileVersion: 3, packages: { '': { dependencies: {} } } };
  const violations = checkToolchain(greenInput({ lockfile }));

  assert.deepEqual(codes(violations), ['lockfile-out-of-sync']);
});

test('直接依赖只在 node_modules 条目里、不在根条目里声明时违例', () => {
  const lockfile = {
    lockfileVersion: 3,
    packages: {
      '': { dependencies: {} },
      'node_modules/astro': { version: '7.4.13' },
    },
  };
  const violations = checkToolchain(greenInput({ lockfile }));

  assert.deepEqual(codes(violations), ['lockfile-out-of-sync']);
});

test('lockfile 里的解析版本不满足声明范围时违例', () => {
  const lockfile = {
    lockfileVersion: 3,
    packages: {
      '': { dependencies: { astro: '^7.4.13' } },
      'node_modules/astro': { version: '6.4.8' },
    },
  };
  const violations = checkToolchain(greenInput({ lockfile }));

  assert.deepEqual(codes(violations), ['lockfile-out-of-sync']);
});

test('全绿时违例清单为空', () => {
  const violations = checkToolchain(greenInput());

  assert.deepEqual(codes(violations), []);
});
