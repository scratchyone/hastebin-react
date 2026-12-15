import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeNext } from './auth.ts';

test('sign-in only returns to paths on this site', () => {
  assert.equal(safeNext('/abc.js'), '/abc.js');
  assert.equal(safeNext('//evil.example'), '/');
  assert.equal(safeNext('/\\evil.example'), '/');
  assert.equal(safeNext('https://evil.example'), '/');
  assert.equal(safeNext(undefined), '/');
});

import { createKey } from './keys.ts';

test('keys alternate consonants and vowels', () => {
  for (let i = 0; i < 200; i++) {
    const k = createKey();
    assert.match(k, /^([bcdfghjklmnpqrstvwxyz][aeiou]){5}$|^([aeiou][bcdfghjklmnpqrstvwxyz]){5}$/);
  }
});
