import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptPath = resolve(dirname(fileURLToPath(import.meta.url)), 'content.mjs');
const repoRoot = resolve(dirname(scriptPath), '../..');

const STACK = {
  vike: { range: '^0.4.271', version: '0.4.271' },
  'vike-react': { range: '^0.6.33', version: '0.6.33' },
  react: { range: '^19.3.1', version: '19.3.1' },
  'react-dom': { range: '^19.3.1', version: '19.3.1' },
  vite: { range: '^8.4.1', version: '8.4.1' },
  tailwindcss: { range: '^4.3.5', version: '4.3.5' },
  '@tailwindcss/vite': { range: '^4.3.5', version: '4.3.5' },
};
const RUNTIME = ['vike', 'vike-react', 'react', 'react-dom'];
const BUILD_TIME = ['vite', 'tailwindcss', '@tailwindcss/vite'];

function makeFixtureRoot({ nodeFloor, uninstalled = [], installedOverrides = {} }) {
  const root = mkdtempSync(join(tmpdir(), 'shiyun-gates-'));
  const manifest = {
    name: 'toolchain-fixture',
    private: true,
    engines: { node: nodeFloor, npm: '>=10.8.2' },
    dependencies: Object.fromEntries(RUNTIME.map((name) => [name, STACK[name].range])),
    devDependencies: Object.fromEntries(BUILD_TIME.map((name) => [name, STACK[name].range])),
  };
  const lockfile = {
    lockfileVersion: 3,
    packages: {
      '': {
        dependencies: manifest.dependencies,
        devDependencies: manifest.devDependencies,
      },
      ...Object.fromEntries(
        Object.entries(STACK).map(([name, { version }]) => [`node_modules/${name}`, { version }]),
      ),
    },
  };

  writeFileSync(join(root, 'package.json'), JSON.stringify(manifest, null, 2));
  writeFileSync(join(root, 'package-lock.json'), JSON.stringify(lockfile, null, 2));
  for (const [name, { version }] of Object.entries(STACK)) {
    if (uninstalled.includes(name)) continue;
    mkdirSync(join(root, 'node_modules', name), { recursive: true });
    writeFileSync(
      join(root, 'node_modules', name, 'package.json'),
      JSON.stringify({ name, version: installedOverrides[name] ?? version }),
    );
  }
  return root;
}

function runGate(cwd) {
  return spawnSync(process.execPath, [scriptPath], { cwd, encoding: 'utf8' });
}

test('npm run gates:content 在真实仓库退 0', () => {
  const result = spawnSync('npm', ['run', 'gates:content'], {
    cwd: repoRoot,
    encoding: 'utf8',
    shell: true,
  });

  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('地板的数字高过本机 Node 时，自检退 1', () => {
  const root = makeFixtureRoot({ nodeFloor: '>=99.0.0' });
  try {
    const result = runGate(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('同一份 fixture 换成当前 Node 能满足的地板时退 0', () => {
  const root = makeFixtureRoot({ nodeFloor: `>=${process.versions.node}` });
  try {
    const result = runGate(root);
    assert.equal(result.status, 0, result.stdout + result.stderr);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('node_modules 里少装一个栈依赖时退 1，不静默通过', () => {
  const root = makeFixtureRoot({
    nodeFloor: `>=${process.versions.node}`,
    uninstalled: ['vike-react'],
  });
  try {
    const result = runGate(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /vike-react/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('装上了但版本落在声明范围外时退 1，不静默通过', () => {
  const root = makeFixtureRoot({
    nodeFloor: `>=${process.versions.node}`,
    installedOverrides: { react: '18.2.0' },
  });
  try {
    const result = runGate(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /react/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
