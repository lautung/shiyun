import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptPath = resolve(dirname(fileURLToPath(import.meta.url)), 'content.mjs');
const repoRoot = resolve(dirname(scriptPath), '../..');

// 临时目录里搭一个「除版本地板外都合格」的假仓库：不看本机 node_modules，
// 于是可以只改一个数字就让自检失败，而不必真的把本机 Node 降级。
function makeFixtureRoot({ nodeFloor }) {
  const root = mkdtempSync(join(tmpdir(), 'shiyun-gates-'));
  const manifest = {
    name: 'toolchain-fixture',
    private: true,
    engines: { node: nodeFloor, npm: '>=10.8.2' },
    dependencies: { astro: '^7.4.13' },
  };
  const lockfile = {
    lockfileVersion: 3,
    packages: {
      '': { dependencies: { astro: '^7.4.13' } },
      'node_modules/astro': { version: '7.4.13' },
    },
  };

  writeFileSync(join(root, 'package.json'), JSON.stringify(manifest, null, 2));
  writeFileSync(join(root, 'package-lock.json'), JSON.stringify(lockfile, null, 2));
  mkdirSync(join(root, 'node_modules/astro'), { recursive: true });
  writeFileSync(
    join(root, 'node_modules/astro/package.json'),
    JSON.stringify({ name: 'astro', version: '7.4.13' }),
  );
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
