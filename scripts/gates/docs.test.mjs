import test from 'node:test';
import assert from 'node:assert/strict';

import { checkDocLinks, extractLinks } from './docs.mjs';

/** 把若干仓库路径当成「存在的」，其余一律不存在。 */
function existsIn(paths) {
  const known = new Set(paths);
  return (repoPath) => known.has(repoPath);
}

test('extractLinks 取相对链接并给 1 基行号', () => {
  const markdown = ['# 标题', '', '见 [`poem-page.md`](./poem-page.md)。'].join('\n');

  assert.deepEqual(extractLinks(markdown), [
    { target: './poem-page.md', path: './poem-page.md', line: 3 },
  ]);
});

test('extractLinks 跳过外链、协议相对与纯锚点', () => {
  const markdown = [
    '[远端](https://github.com/lautung/shiyun/blob/main/docs/adr/0001.md)',
    '[协议相对](//example.com/a.md)',
    '[邮](mailto:a@example.com)',
    '[锚点](#note-3)',
    '[同文件锚点](./poem-page.md#5)',
  ].join('\n');

  assert.deepEqual(
    extractLinks(markdown).map((link) => link.target),
    ['./poem-page.md#5'],
  );
});

test('extractLinks 跳过围栏代码块与行内代码', () => {
  const markdown = [
    '正文 [`a.md`](./a.md)',
    '',
    '```css',
    '.x { background: url(./missing.png); }',
    '[b.md](./b.md)',
    '```',
    '',
    '行内 `](`./c.md)` 不算',
  ].join('\n');

  assert.deepEqual(
    extractLinks(markdown).map((link) => link.target),
    ['./a.md'],
  );
});

test('extractLinks 认得带 title 的链接与图片', () => {
  const markdown = '[a](./a.md "标题") ![图](./b.png)';

  assert.deepEqual(
    extractLinks(markdown).map((link) => link.path),
    ['./a.md', './b.png'],
  );
});

test('checkDocLinks 全绿时返回空数组', () => {
  const files = [
    { path: 'docs/spec/a.md', text: '[b](./b.md) [adr](../adr/0001.md)' },
    { path: 'docs/spec/b.md', text: '[a](./a.md)' },
  ];

  const violations = checkDocLinks({
    files,
    exists: existsIn(['docs/spec/a.md', 'docs/spec/b.md', 'docs/adr/0001.md']),
  });

  assert.deepEqual(violations, []);
});

test('checkDocLinks 报死链，带出处与解析路径', () => {
  const files = [{ path: 'docs/spec/a.md', text: '# 标题\n\n[没了](./gone.md)' }];

  const violations = checkDocLinks({
    files,
    exists: existsIn(['docs/spec/a.md']),
  });

  assert.equal(violations.length, 1);
  assert.equal(violations[0].code, 'dead-link');
  assert.match(violations[0].actual, /docs\/spec\/a\.md:3/);
  assert.match(violations[0].actual, /docs\/spec\/gone\.md/);
});

test('checkDocLinks 剥掉锚点后再判存在', () => {
  const files = [{ path: 'docs/spec/a.md', text: '[§5](./b.md#5)' }];

  const violations = checkDocLinks({
    files,
    exists: existsIn(['docs/spec/b.md']),
  });

  assert.deepEqual(violations, []);
});

test('checkDocLinks 解码百分号转义', () => {
  const files = [{ path: 'docs/spec/a.md', text: '[带空格](./my%20spec.md)' }];

  assert.deepEqual(
    checkDocLinks({ files, exists: existsIn(['docs/spec/my spec.md']) }),
    [],
  );
  assert.equal(
    checkDocLinks({ files, exists: existsIn([]) }).length,
    1,
    '未解码的路径不该蒙混过关',
  );
});

test('checkDocLinks 判越出仓库根的相对链接为违例', () => {
  const files = [{ path: 'docs/spec/a.md', text: '[外溢](../../../../etc/passwd)' }];

  const violations = checkDocLinks({ files, exists: () => true });

  assert.equal(violations.length, 1);
  assert.equal(violations[0].code, 'link-escapes-repo');
});

test('checkDocLinks 逐条收集，不因首个死链停下', () => {
  const files = [
    { path: 'docs/spec/a.md', text: '[x](./x.md) [y](./y.md)' },
    { path: 'docs/spec/b.md', text: '[z](./z.md)' },
  ];

  const violations = checkDocLinks({ files, exists: existsIn([]) });

  assert.equal(violations.length, 3);
});

test('checkDocLinks 容忍空文件与无链接文件', () => {
  const files = [
    { path: 'docs/spec/empty.md', text: '' },
    { path: 'docs/spec/plain.md', text: '只有文字，没有链接。' },
  ];

  assert.deepEqual(checkDocLinks({ files, exists: () => false }), []);
});
