const test = require('node:test');
const assert = require('node:assert');
const { LETTERS, letterForms, GAMES } = require('../js/data.js');

test('les 28 lettres sont présentes, uniques et complètes', () => {
  assert.equal(LETTERS.length, 28);
  assert.equal(new Set(LETTERS.map(l => l.letter)).size, 28);
  assert.equal(new Set(LETTERS.map(l => l.id)).size, 28);
  for (const l of LETTERS) {
    for (const k of ['name', 'def', 'word', 'emoji']) assert.ok(l[k], l.id + ' sans ' + k);
  }
});

test('le mot d\'exemple commence par sa lettre (hamza comprise pour alif)', () => {
  for (const l of LETTERS) {
    const first = l.word[0] === 'أ' ? 'ا' : l.word[0];
    assert.equal(first, l.letter, l.id);
  }
});

test('les formes respectent les lettres qui ne s\'attachent pas', () => {
  const dal = letterForms(LETTERS.find(l => l.id === 'dal')).map(f => f.form);
  assert.deepEqual(dal, ['د', 'د', 'ـد', 'ـد']);
  const ba = letterForms(LETTERS.find(l => l.id === 'ba')).map(f => f.form);
  assert.deepEqual(ba, ['ب', 'بـ', 'ـبـ', 'ـب']);
});

test('les jeux ont des identifiants uniques', () => {
  assert.equal(new Set(GAMES.map(g => g.id)).size, GAMES.length);
});
