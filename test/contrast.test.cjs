const assert = require('node:assert/strict');
const test = require('node:test');
const {contrast, uses, suggestion} = require('../js/contrast.js');

test('calcula los extremos y distingue el umbral AA para texto normal', () => {
  assert.equal(contrast('#DDDDDD', '#DDDDDD'), 1);
  assert.equal(contrast('#000000', '#FFFFFF'), 21);
  assert.ok(contrast('#777777', '#FFFFFF') < 4.5);
  assert.ok(contrast('#767676', '#FFFFFF') >= 4.5);
  assert.equal(suggestion('#767676', '#FFFFFF'), null);
});

test('sugiere un texto que cumple AA sobre el fondo original', () => {
  const text = '#874C42';
  const background = '#261627';
  assert.ok(contrast(text, background) < 4.5);
  const corrected = suggestion(text, background);
  assert.match(corrected, /^#[0-9A-F]{6}$/);
  assert.ok(contrast(corrected, background) >= 4.5);
});

test('decide en los umbrales exactos, incluso cuando redondear cambiaría el resultado', () => {
  for (const [threshold, keys] of [
    [3, ['aaLarge','nonText']],
    [4.5, ['aa','aaaLarge']],
    [7, ['aaa']]
  ]) {
    for (const key of keys) {
      assert.equal(uses(threshold - 0.0001)[key], false);
      assert.equal(uses(threshold)[key], true);
      assert.equal(uses(threshold + 0.0001)[key], true);
    }
  }
});
