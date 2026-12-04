import assert from 'node:assert/strict';
import test from 'node:test';
import { findScripts } from './html-scripts.mjs';

test('finds a standard script element', () => {
  const scripts = findScripts('<script src="/app.js"></script>');
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0][1], ' src="/app.js"');
});

test('finds script elements with whitespace before the closing angle bracket', () => {
  const scripts = findScripts('<script>window.unsafe = true;</script >');
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0][1], '');
});

test('finds script elements with whitespace or attributes in the end tag', () => {
  const scripts = findScripts('<script>window.unsafe = true;</script\t\n bar>');
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0][1], '');
});

test('keeps structured data script attributes available to callers', () => {
  const scripts = findScripts('<script type="application/ld+json">{"@context":"https://schema.org"}</script>');
  assert.equal(scripts.length, 1);
  assert.match(scripts[0][1], /application\/ld\+json/);
});
