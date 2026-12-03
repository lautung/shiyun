import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { loadContent } from './content';

function write(root: string, path: string, content: string) {
  const target = join(root, path);
  mkdirSync(join(target, '..'), { recursive: true });
  writeFileSync(target, content, 'utf8');
}

const poemYaml = `slug: jing-ye-si
title: { zh: 静夜思, pinyin: Jìng Yè Sī }
poet: li-bai
form: wujue
sections:
  - lines:
      - { text: 床前明月光，, pinyin: [chuáng, qián, míng, yuè, guāng] }
      - { text: 疑是地上霜。, pinyin: [yí, shì, dì, shàng, shuāng] }
      - { text: 举头望明月，, pinyin: [jǔ, tóu, wàng, míng, yuè] }
      - { text: 低头思故乡。, pinyin: [dī, tóu, sī, gù, xiāng] }
difficulty: { allusions: 0, rareChars: 0, eraDistance: 1, background: 0 }
themes: [moon, homesickness]
`;

const contentYaml = `slug: jing-ye-si
title: Quiet Night Thoughts
translation:
  - Moonlight before my bed —
  - I took it for frost on the ground.
  - I lift my head to the bright moon,
  - and lower it, thinking of home.
annotations:
  - { anchor: { line: 0, chars: [0, 1] }, kind: gloss, text: A low platform by the window. }
`;

const poetYaml = `slug: li-bai
name: { zh: 李白, pinyin: Lǐ Bái }
dynasty: Tang
dates: { birth: '701', death: '762' }
`;

test('空内容目录返回空集合', () => {
  const root = mkdtempSync(join(tmpdir(), 'shiyun-content-'));
  try {
    const content = loadContent(root);
    assert.deepEqual(content.poems, []);
    assert.deepEqual(content.poets, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('加载正本、诗人和 en 讲解', () => {
  const root = mkdtempSync(join(tmpdir(), 'shiyun-content-'));
  try {
    write(root, 'src/content/poems/jing-ye-si.yaml', poemYaml);
    write(root, 'src/content/poem-content/en/jing-ye-si.yaml', contentYaml);
    write(root, 'src/content/poets/li-bai.yaml', poetYaml);
    write(root, 'src/data/themes.yaml', '- { id: moon, zh: 月, en: Moon }\n');

    const content = loadContent(root);
    assert.equal(content.poems.length, 1);
    assert.equal(content.poets.length, 1);
    assert.equal(content.poemContent.en['jing-ye-si'].title, 'Quiet Night Thoughts');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('正本存在但缺少 en 讲解时失败', () => {
  const root = mkdtempSync(join(tmpdir(), 'shiyun-content-'));
  try {
    write(root, 'src/content/poems/jing-ye-si.yaml', poemYaml);
    write(root, 'src/content/poets/li-bai.yaml', poetYaml);
    assert.throws(() => loadContent(root), /缺少必需的 en 讲解文件/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
