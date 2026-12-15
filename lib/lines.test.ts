import { test } from 'node:test';
import assert from 'node:assert/strict';
import hljs from 'highlight.js';
import { splitHighlighted } from './lines.ts';

test('plain lines split on newlines', () => {
  assert.deepEqual(splitHighlighted('a\nb\n'), ['a', 'b', '']);
});

test('spans open across a line break are closed and reopened', () => {
  const html = '<span class="hljs-comment">/* one\ntwo */</span> x';
  assert.deepEqual(splitHighlighted(html), [
    '<span class="hljs-comment">/* one</span>',
    '<span class="hljs-comment">two */</span> x',
  ]);
});

test('nested spans', () => {
  const html = '<span class="a"><span class="b">1\n2</span>3\n4</span>';
  assert.deepEqual(splitHighlighted(html), [
    '<span class="a"><span class="b">1</span></span>',
    '<span class="a"><span class="b">2</span>3</span>',
    '<span class="a">4</span>',
  ]);
});

test('line count matches the source and escaping survives', () => {
  const src = 'const s = `<script>alert(1)</script>\n${x}`;\n/* a\nb */\n';
  const lines = splitHighlighted(hljs.highlight(src, { language: 'javascript' }).value);
  assert.equal(lines.length, src.split('\n').length);
  assert.ok(!lines.join('').includes('<script>'));
});
