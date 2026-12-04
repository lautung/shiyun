import assert from 'node:assert/strict';
import { test } from 'node:test';
import { previewPoems, previewUi } from './ui-preview';

test('preview data contains the complete twenty-poem learning sequence', () => {
  assert.equal(previewPoems.length, 20);
  assert.deepEqual(previewPoems.map((poem) => poem.number), Array.from({ length: 20 }, (_, index) => index + 1));
  assert.equal(new Set(previewPoems.map((poem) => poem.slug)).size, 20);
  assert.equal(previewPoems[0]?.slug, 'jing-ye-si');
});

test('preview data preserves the four-level distribution', () => {
  const counts = [1, 2, 3, 4].map((level) => previewPoems.filter((poem) => poem.level === level).length);
  assert.deepEqual(counts, [5, 7, 7, 1]);
});

test('method preview keeps the five fixed sections in order', () => {
  assert.deepEqual(previewUi.method.sections.map((section) => section.id), ['line', 'image', 'parallelism', 'sound', 'allusion']);
});
