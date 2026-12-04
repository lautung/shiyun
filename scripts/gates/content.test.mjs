import test from 'node:test';
import assert from 'node:assert/strict';

import { checkToolchain } from './content.mjs';

function greenInput(overrides = {}) {
  return {
    nodeVersion: '22.23.4',
    installedVersions: {
      vike: '0.4.271',
      'vike-react': '0.6.33',
      react: '19.3.1',
      'react-dom': '19.3.1',
      vite: '8.4.1',
      tailwindcss: '4.3.5',
      '@tailwindcss/vite': '4.3.5',
    },
    manifest: {
      engines: { node: '>=22.23.4', npm: '>=10.8.2' },
      dependencies: {
        vike: '^0.4.271',
        'vike-react': '^0.6.33',
        react: '^19.3.1',
        'react-dom': '^19.3.1',
      },
      devDependencies: {
        vite: '^8.4.1',
        tailwindcss: '^4.3.5',
        '@tailwindcss/vite': '^4.3.5',
      },
    },
    lockfile: {
      lockfileVersion: 3,
      packages: {
        '': {
          dependencies: {
            vike: '^0.4.271',
            'vike-react': '^0.6.33',
            react: '^19.3.1',
            'react-dom': '^19.3.1',
          },
          devDependencies: {
            vite: '^8.4.1',
            tailwindcss: '^4.3.5',
            '@tailwindcss/vite': '^4.3.5',
          },
        },
        'node_modules/vike': { version: '0.4.271' },
        'node_modules/vike-react': { version: '0.6.33' },
        'node_modules/react': { version: '19.3.1' },
        'node_modules/react-dom': { version: '19.3.1' },
        'node_modules/vite': { version: '8.4.1' },
        'node_modules/tailwindcss': { version: '4.3.5' },
        'node_modules/@tailwindcss/vite': { version: '4.3.5' },
      },
    },
    ...overrides,
  };
}

const codes = (violations) => violations.map((violation) => violation.code);

/** 只改「实际安装版本」这一项，其余输入保持全绿。 */
function withInstalled(overrides) {
  return greenInput({ installedVersions: { ...greenInput().installedVersions, ...overrides } });
}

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
  const manifest = { ...greenInput().manifest, engines: { node: '>=22' } };
  const violations = checkToolchain(greenInput({ manifest }));
  assert.deepEqual(codes(violations), ['node-range-unreadable']);
});

test('实际安装的 vike 不是 0.4.x（装成 0.5.0）时违例', () => {
  const violations = checkToolchain(withInstalled({ vike: '0.5.0' }));
  assert.deepEqual(codes(violations), ['vike-version-mismatch']);
});

test('实际安装的 vike 不是 0.4.x（装成 1.0.0）时违例', () => {
  const violations = checkToolchain(withInstalled({ vike: '1.0.0' }));
  assert.deepEqual(codes(violations), ['vike-version-mismatch']);
});

test('实际安装的 vike 是 0.4.271 时通过', () => {
  const violations = checkToolchain(withInstalled({ vike: '0.4.271' }));
  assert.deepEqual(codes(violations), []);
});

test('实际安装的 vike 同为 0.4.x 但低于地板（0.4.100）时违例', () => {
  const violations = checkToolchain(withInstalled({ vike: '0.4.100' }));
  assert.deepEqual(codes(violations), ['vike-version-mismatch']);
});

test('实际安装的 vike 版本读不懂时违例，不当作合格', () => {
  const violations = checkToolchain(withInstalled({ vike: '0.4' }));
  assert.deepEqual(codes(violations), ['vike-not-installed']);
});

test('vike 根本没装上时违例', () => {
  const violations = checkToolchain(withInstalled({ vike: null }));
  assert.deepEqual(codes(violations), ['vike-not-installed']);
});

test('栈里其它依赖没装上时违例，不因为 vike 装好了就跳过', () => {
  const violations = checkToolchain(withInstalled({ 'vike-react': null }));
  assert.deepEqual(codes(violations), ['dependency-not-installed']);
});

test('装上了但不满足声明范围的版本算违例（react 装成 18.2.0）', () => {
  const violations = checkToolchain(withInstalled({ react: '18.2.0' }));
  assert.deepEqual(codes(violations), ['dependency-version-mismatch']);
});

test('装上了但不满足声明范围的版本算违例（vite 装成 7.0.0）', () => {
  const violations = checkToolchain(withInstalled({ vite: '7.0.0' }));
  assert.deepEqual(codes(violations), ['dependency-version-mismatch']);
});

test('装成预发布版本时不满足 caret 范围，同样违例', () => {
  const violations = checkToolchain(withInstalled({ react: '19.3.1-rc.1' }));
  assert.deepEqual(codes(violations), ['dependency-version-mismatch']);
});

test('全部直接依赖都没装上时，每个都报出来而不是只报第一个', () => {
  const violations = checkToolchain(greenInput({ installedVersions: {} }));
  const declared = {
    ...greenInput().manifest.dependencies,
    ...greenInput().manifest.devDependencies,
  };

  assert.ok(codes(violations).includes('vike-not-installed'));
  for (const name of Object.keys(declared).filter((entry) => entry !== 'vike')) {
    assert.ok(
      violations.some(
        (violation) =>
          violation.code === 'dependency-not-installed' && violation.requirement.startsWith(name),
      ),
      `缺少 ${name} 的未安装违例`,
    );
  }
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
  const base = greenInput();
  const manifest = {
    ...base.manifest,
    devDependencies: { ...base.manifest.devDependencies, example: '^0.4.1' },
  };
  const lockfile = {
    lockfileVersion: 3,
    packages: {
      ...base.lockfile.packages,
      '': {
        ...base.lockfile.packages[''],
        devDependencies: { ...base.manifest.devDependencies, example: '^0.4.1' },
      },
      'node_modules/example': { version: '0.5.0' },
    },
  };
  const violations = checkToolchain(
    greenInput({ manifest, lockfile, installedVersions: { ...base.installedVersions, example: '0.4.1' } }),
  );
  assert.deepEqual(codes(violations), ['lockfile-out-of-sync']);
});
test('caret 范围 ^0.0.3 只允许精确版本', () => {
  const base = greenInput();
  const manifest = {
    ...base.manifest,
    devDependencies: { ...base.manifest.devDependencies, example: '^0.0.3' },
  };
  const lockfileFor = (version) => ({
    lockfileVersion: 3,
    packages: {
      ...base.lockfile.packages,
      '': {
        ...base.lockfile.packages[''],
        devDependencies: { ...base.manifest.devDependencies, example: '^0.0.3' },
      },
      'node_modules/example': { version },
    },
  });
  const installedFor = (version) => ({ ...base.installedVersions, example: version });

  assert.deepEqual(
    codes(checkToolchain(greenInput({ manifest, lockfile: lockfileFor('0.0.3'), installedVersions: installedFor('0.0.3') }))),
    [],
  );
  assert.deepEqual(
    codes(checkToolchain(greenInput({ manifest, lockfile: lockfileFor('0.0.4'), installedVersions: installedFor('0.0.3') }))),
    ['lockfile-out-of-sync'],
  );
});

test('engines.node 被删掉时违例，不跳过 Node 检查', () => {
  const { engines: _removed, ...manifest } = greenInput().manifest;
  const violations = checkToolchain(greenInput({ manifest }));
  assert.deepEqual(codes(violations), ['node-range-unreadable']);
});

test('vike 直接依赖声明被删掉时违例，不跳过 Vike 检查', () => {
  const base = greenInput();
  const { vike: _removed, ...dependencies } = base.manifest.dependencies;
  const manifest = { ...base.manifest, dependencies };
  const lockfile = {
    lockfileVersion: 3,
    packages: { ...base.lockfile.packages, '': { ...base.lockfile.packages[''], dependencies } },
  };
  const violations = checkToolchain(greenInput({ manifest, lockfile }));
  assert.deepEqual(codes(violations), ['vike-not-declared']);
});

test('React 栈里的依赖没在 package.json 声明时违例', () => {
  const { react: _removed, ...dependencies } = greenInput().manifest.dependencies;
  const manifest = { ...greenInput().manifest, dependencies };
  const violations = checkToolchain(greenInput({ manifest }));
  assert.deepEqual(codes(violations), ['stack-not-declared']);
});

test('Tailwind 接入没在 devDependencies 声明时违例', () => {
  const { '@tailwindcss/vite': _removed, ...devDependencies } = greenInput().manifest.devDependencies;
  const manifest = { ...greenInput().manifest, devDependencies };
  const violations = checkToolchain(greenInput({ manifest }));
  assert.deepEqual(codes(violations), ['stack-not-declared']);
});

test('全绿时违例清单为空', () => {
  const violations = checkToolchain(greenInput());
  assert.deepEqual(codes(violations), []);
});
