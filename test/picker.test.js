const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../picker.js');

test('clean entries', () => {
  const e = P.parseEntries('@Ali  @a @b\n\nali\n@sara @x\n@shop\nmona');
  const c = P.clean(e, { exclude: ['@shop'] });
  assert.deepEqual(c.entries, ['@Ali', '@sara', 'mona']);
  assert.deepEqual(c.removed, { duplicate: 1, excluded: 1, mentions: 0, keyword: 0 });
  assert.deepEqual(P.clean(e, { minMentions: 2 }).entries, ['@Ali']);
});

test('draw is repeatable and unique', () => {
  const list = Array.from({ length: 50 }, (_, i) => 'u' + i);
  const a = P.draw(list, 3, 2, 'abc'), b = P.draw(list, 3, 2, 'abc');
  assert.deepEqual(a, b);
  assert.equal(new Set([...a.winners, ...a.alternates]).size, 5);
  assert.notDeepEqual(P.draw(list, 3, 0, 'abd').winners, a.winners);
  assert.deepEqual(P.draw(['x', 'y'], 5, 2, 's').winners.sort(), ['x', 'y']);
});

test('fair enough', () => {
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 8000; i++) counts[['a', 'b', 'c', 'd'].indexOf(P.draw(['a', 'b', 'c', 'd'], 1, 0, 's' + i).winners[0])]++;
  for (const c of counts) assert.ok(c > 1800 && c < 2200, String(counts));
});

test('seed from crypto', () => {
  assert.match(P.newSeed(require('node:crypto').webcrypto), /^[0-9a-z]+$/);
});

test('keyword rule and bonus chances', () => {
  const e = P.parseEntries('@a done @x @y\n@b @x\n@c DONE');
  const c = P.clean(e, { mustInclude: 'done', bonusPerTag: true, maxBonus: 5 });
  assert.deepEqual(c.entries, ['@a', '@c']);
  assert.equal(c.removed.keyword, 1);
  assert.deepEqual(c.chances, { '@a': 3, '@c': 1 });
});

test('weighted draw is repeatable, unique and favours more chances', () => {
  const entries = ['a', 'b'], ch = { a: 3, b: 1 };
  assert.deepEqual(P.drawWeighted(entries, ch, 1, 1, 'z'), P.drawWeighted(entries, ch, 1, 1, 'z'));
  const two = P.drawWeighted(entries, ch, 2, 0, 'q');
  assert.equal(new Set(two.winners).size, 2);
  let a = 0; for (let i = 0; i < 4000; i++) if (P.drawWeighted(entries, ch, 1, 0, 's' + i).winners[0] === 'a') a++;
  assert.ok(a > 2800 && a < 3200, String(a));
});

test('fingerprint changes with the list', () => {
  assert.equal(P.fingerprint(['a', 'b']).length, 16);
  assert.equal(P.fingerprint(['a', 'b']), P.fingerprint(['a', 'b']));
  assert.notEqual(P.fingerprint(['a', 'b']), P.fingerprint(['b', 'a']));
});
