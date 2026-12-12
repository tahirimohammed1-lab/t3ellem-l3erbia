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

const { LEVELS, COLORS, OBJECTS, OBJECT_GROUPS, SENTENCES, sentenceWords } = require('../js/data.js');

test('les quatre niveaux sont ouverts', () => {
  assert.deepEqual(LEVELS.filter(l => l.ready).map(l => l.id), ['letters', 'colors', 'objects', 'sentences']);
});

test('couleurs, choses et phrases ont des ids uniques entre elles et avec les lettres', () => {
  const all = [...LETTERS, ...COLORS, ...OBJECTS, ...SENTENCES].map(x => x.id);
  assert.equal(new Set(all).size, all.length);
});

test('chaque couleur est complète et sa forme définie commence par l\'article', () => {
  assert.ok(COLORS.length >= 8);
  for (const c of COLORS) {
    for (const k of ['name', 'def', 'hex', 'example', 'emoji']) assert.ok(c[k], c.id + ' sans ' + k);
    assert.match(c.hex, /^#[0-9a-f]{6}$/i);
    assert.ok(c.def.startsWith('ال'), c.id);
  }
});

test('chaque chose appartient à un thème et a son mot avec l\'article', () => {
  const groups = new Set(OBJECT_GROUPS.map(g => g.id));
  for (const o of OBJECTS) {
    assert.ok(groups.has(o.group), o.id);
    for (const k of ['word', 'def', 'emoji']) assert.ok(o[k], o.id + ' sans ' + k);
    assert.ok(o.def.startsWith('ال'), o.id);
  }
  for (const g of groups) assert.ok(OBJECTS.filter(o => o.group === g).length >= 4, g);
});

test('chaque phrase a de 2 à 4 mots, sans mot répété (pour le jeu de remise en ordre)', () => {
  for (const s of SENTENCES) {
    const w = sentenceWords(s);
    assert.ok(w.length >= 2 && w.length <= 4, s.id);
    assert.equal(new Set(w).size, w.length, s.id);
    assert.ok(w.every(Boolean), s.id);
  }
});

test('chaque texte prononcé a son enregistrement, et le fichier existe', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const VOICE = require('../js/voice.js');
  const d = require('../js/data.js');
  const texts = d.spokenTexts();
  for (const t of texts) {
    assert.ok(VOICE[t], 'pas d\'enregistrement pour ' + t + ' (lancer tools/make-voice.py)');
    assert.ok(fs.existsSync(path.join(__dirname, '..', VOICE[t])), VOICE[t]);
  }
});

test('les histoires sont complètes et leurs questions ont des réponses distinctes', () => {
  const { STORIES, CHALLENGE } = require('../js/data.js');
  assert.ok(STORIES.length >= 3);
  const ids = [...LETTERS, ...COLORS, ...OBJECTS, ...SENTENCES, ...GAMES, ...LEVELS, ...STORIES].map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const st of STORIES) {
    for (const k of ['title', 'emoji', 'color', 'fr']) assert.ok(st[k], st.id + ' sans ' + k);
    assert.ok(st.pages.length >= 3, st.id);
    for (const p of st.pages) for (const k of ['emoji', 'text', 'fr']) assert.ok(p[k], st.id + ' : page sans ' + k);
    assert.ok(st.questions.length >= 1, st.id);
    for (const q of st.questions) {
      assert.ok(q.text && q.fr, st.id);
      assert.ok(q.options.length >= 2, st.id);
      assert.equal(new Set(q.options.map(o => o.word)).size, q.options.length, q.text);
      for (const o of q.options) assert.ok(o.word && (o.emoji || o.hex), q.text);
    }
  }
  assert.ok(CHALLENGE.seconds > 0);
  assert.deepEqual([...CHALLENGE.stars].sort((a, b) => a - b), CHALLENGE.stars);
});
