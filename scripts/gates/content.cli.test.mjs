import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptPath = resolve(dirname(fileURLToPath(import.meta.url)), 'content.mjs');
const repoRoot = resolve(dirname(scriptPath), '../..');

function makeFixtureRoot({ nodeFloor }) {
  const root = mkdtempSync(join(tmpdir(), 'shiyun-gates-'));
  const manifest = {
    name: 'toolchain-fixture',
    private: true,
    engines: { node: nodeFloor, npm: '>=10.8.2' },
    dependencies: { vike: '^0.4.271' },
  };
  const lockfile = {
    lockfileVersion: 3,
    packages: {
      '': { dependencies: { vike: '^0.4.271' } },
      'node_modules/vike': { version: '0.4.271' },
    },
  };

  writeFileSync(join(root, 'package.json'), JSON.stringify(manifest, null, 2));
  writeFileSync(join(root, 'package-lock.json'), JSON.stringify(lockfile, null, 2));
  mkdirSync(join(root, 'node_modules/vike'), { recursive: true });
  writeFileSync(
    join(root, 'node_modules/vike/package.json'),
    JSON.stringify({ name: 'vike', version: '0.4.271' }),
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
