import test from 'node:test';
import assert from 'node:assert/strict';

import { checkToolchain } from './content.mjs';

function greenInput(overrides = {}) {
  return {
    nodeVersion: '22.23.4',
    vikeVersion: '0.4.271',
    manifest: {
      engines: { node: '>=22.23.4', npm: '>=10.8.2' },
      dependencies: { vike: '^0.4.271' },
    },
    lockfile: {
      lockfileVersion: 3,
      packages: {
        '': { dependencies: { vike: '^0.4.271' } },
        'node_modules/vike': { version: '0.4.271' },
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
    dependencies: { vike: '^0.4.271' },
  };
  const violations = checkToolchain(greenInput({ manifest }));
  assert.deepEqual(codes(violations), ['node-range-unreadable']);
});

test('实际安装的 vike 不是 0.4.x（装成 0.5.0）时违例', () => {
  const violations = checkToolchain(greenInput({ vikeVersion: '0.5.0' }));
  assert.deepEqual(codes(violations), ['vike-version-mismatch']);
});

test('实际安装的 vike 不是 0.4.x（装成 1.0.0）时违例', () => {
  const violations = checkToolchain(greenInput({ vikeVersion: '1.0.0' }));
  assert.deepEqual(codes(violations), ['vike-version-mismatch']);
});

test('实际安装的 vike 是 0.4.271 时通过', () => {
  const violations = checkToolchain(greenInput({ vikeVersion: '0.4.271' }));
  assert.deepEqual(codes(violations), []);
});

test('vike 根本没装上时违例', () => {
  const violations = checkToolchain(greenInput({ vikeVersion: null }));
  assert.deepEqual(codes(violations), ['vike-not-installed']);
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
      'node_modules/vike': { version: '0.4.271' },
    },
  };
  const violations = checkToolchain(greenInput({ lockfile }));
  assert.deepEqual(codes(violations), ['lockfile-out-of-sync']);
});

test('lockfile 里的解析版本不满足声明范围时违例', () => {
  const lockfile = {
    lockfileVersion: 3,
    packages: {
      '': { dependencies: { vike: '^0.4.271' } },
      'node_modules/vike': { version: '0.3.0' },
    },
  };
  const violations = checkToolchain(greenInput({ lockfile }));
  assert.deepEqual(codes(violations), ['lockfile-out-of-sync']);
});

test('caret 范围 ^0.4.271 不接受跨 minor 的 0.5.0', () => {
  const lockfile = {
    lockfileVersion: 3,
    packages: {
      '': {
        dependencies: { vike: '^0.4.271' },
        devDependencies: { example: '^0.4.1' },
      },
      'node_modules/vike': { version: '0.4.271' },
      'node_modules/example': { version: '0.5.0' },
    },
  };
  const manifest = {
    engines: { node: '>=22.23.4', npm: '>=10.8.2' },
    dependencies: { vike: '^0.4.271' },
    devDependencies: { example: '^0.4.1' },
  };
  const violations = checkToolchain(greenInput({ manifest, lockfile }));
  assert.deepEqual(codes(violations), ['lockfile-out-of-sync']);
});

test('caret 范围 ^0.0.3 只允许精确版本', () => {
  const manifest = {
    engines: { node: '>=22.23.4', npm: '>=10.8.2' },
    dependencies: { vike: '^0.4.271' },
    devDependencies: { example: '^0.0.3' },
  };
  const lockfileFor = (version) => ({
    lockfileVersion: 3,
    packages: {
      '': {
        dependencies: { vike: '^0.4.271' },
        devDependencies: { example: '^0.0.3' },
      },
      'node_modules/vike': { version: '0.4.271' },
      'node_modules/example': { version },
    },
  });

  assert.deepEqual(codes(checkToolchain(greenInput({ manifest, lockfile: lockfileFor('0.0.3') }))), []);
  assert.deepEqual(
    codes(checkToolchain(greenInput({ manifest, lockfile: lockfileFor('0.0.4') }))),
    ['lockfile-out-of-sync'],
  );
});

test('engines.node 被删掉时违例，不跳过 Node 检查', () => {
  const manifest = { dependencies: { vike: '^0.4.271' } };
  const violations = checkToolchain(greenInput({ manifest }));
  assert.deepEqual(codes(violations), ['node-range-unreadable']);
});

test('vike 直接依赖声明被删掉时违例，不跳过 Vike 检查', () => {
  const manifest = {
    engines: { node: '>=22.23.4', npm: '>=10.8.2' },
    dependencies: {},
  };
  const lockfile = { lockfileVersion: 3, packages: { '': {} } };
  const violations = checkToolchain(greenInput({ manifest, lockfile }));
  assert.deepEqual(codes(violations), ['vike-not-declared']);
});

test('全绿时违例清单为空', () => {
  const violations = checkToolchain(greenInput());
  assert.deepEqual(codes(violations), []);
});
