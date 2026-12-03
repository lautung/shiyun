import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getPoemLevel,
  poemContentSchema,
  poemSchema,
  validatePoemContent,
  type Poem,
} from './schema';

const poemInput = {
  slug: 'jing-ye-si',
  title: { zh: '静夜思', pinyin: 'Jìng Yè Sī' },
  poet: 'li-bai',
  form: 'wujue',
  sections: [
    {
      lines: [
        { text: '床前明月光，', pinyin: ['chuáng', 'qián', 'míng', 'yuè', 'guāng'] },
        { text: '疑是地上霜。', pinyin: ['yí', 'shì', 'dì', 'shàng', 'shuāng'] },
        { text: '举头望明月，', pinyin: ['jǔ', 'tóu', 'wàng', 'míng', 'yuè'] },
        { text: '低头思故乡。', pinyin: ['dī', 'tóu', 'sī', 'gù', 'xiāng'] },
      ],
    },
  ],
  difficulty: { allusions: 0, rareChars: 0, eraDistance: 1, background: 0 },
  themes: ['moon', 'homesickness'],
};

const contentInput = {
  slug: 'jing-ye-si',
  title: 'Quiet Night Thoughts',
  translation: [
    'Moonlight before my bed —',
    'I took it for frost on the ground.',
    'I lift my head to the bright moon,',
    'and lower it, thinking of home.',
  ],
  annotations: [
    { anchor: { line: 0, chars: [0, 1] }, kind: 'gloss', text: 'A low platform by the window.' },
  ],
};

test('有效诗词通过 schema，并派生 Level 1', () => {
  const poem = poemSchema.parse(poemInput);
  assert.equal(getPoemLevel(poem), 1);
});

test('拼音与去标点字数不一致时失败', () => {
  const invalid = structuredClone(poemInput);
  invalid.sections[0].lines[0].pinyin.pop();
  assert.equal(poemSchema.safeParse(invalid).success, false);
});

test('词牌缺少 ciPattern 时失败', () => {
  const invalid = { ...poemInput, form: 'ci' };
  assert.equal(poemSchema.safeParse(invalid).success, false);
});

test('讲解行数与原文不一致时报告错误', () => {
  const poem = poemSchema.parse(poemInput) as Poem;
  const content = poemContentSchema.parse({
    ...contentInput,
    translation: contentInput.translation.slice(0, -1),
  });
  assert.match(validatePoemContent(poem, content).join('\n'), /translation 行数/);
});

test('注释锚点越界时报告错误', () => {
  const poem = poemSchema.parse(poemInput) as Poem;
  const content = poemContentSchema.parse({
    ...contentInput,
    annotations: [{ anchor: { line: 0, chars: [0, 99] }, kind: 'gloss', text: 'Invalid anchor.' }],
  });
  assert.match(validatePoemContent(poem, content).join('\n'), /anchor.chars/);
});
