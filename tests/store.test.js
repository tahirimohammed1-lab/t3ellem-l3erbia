const test = require('node:test');
const assert = require('node:assert');
const { createStore, KEY } = require('../js/store.js');

function memoryStorage() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}

test('crée un profil, le sélectionne et le sauvegarde', () => {
  const s = memoryStorage();
  const store = createStore(s);
  const p = store.createProfile('  ياسين  ', '🦁');
  assert.equal(p.name, 'ياسين');
  assert.equal(store.current().id, p.id);
  const reloaded = createStore(s);
  assert.equal(reloaded.profiles().length, 1);
  assert.equal(reloaded.current().avatar, '🦁');
});

test('refuse un prénom vide', () => {
  const store = createStore(memoryStorage());
  assert.throws(() => store.createProfile('   '), /empty-name/);
});

test('garde la meilleure note par niveau, pour chaque enfant séparément', () => {
  const store = createStore(memoryStorage());
  const a = store.createProfile('أمين');
  store.recordLevel('letters', 3);
  store.recordLevel('letters', 1);
  assert.equal(store.starsFor(store.current(), 'letters'), 3);
  assert.equal(store.current().progress.letters.plays, 2);
  const b = store.createProfile('سارة');
  assert.equal(store.starsFor(store.current(), 'letters'), 0);
  store.selectProfile(a.id);
  assert.equal(store.totalStars(store.current()), 3);
  assert.notEqual(a.id, b.id);
});

test('supprime un profil et déconnecte si c\'était le profil actif', () => {
  const store = createStore(memoryStorage());
  const p = store.createProfile('ليلى');
  store.deleteProfile(p.id);
  assert.equal(store.profiles().length, 0);
  assert.equal(store.current(), null);
});

test('ignore des données corrompues', () => {
  const s = memoryStorage();
  s.setItem(KEY, '{pas du json');
  assert.deepEqual(createStore(s).profiles(), []);
});

test('retient les lettres apprises sans doublon', () => {
  const s = memoryStorage();
  const store = createStore(s);
  store.createProfile('يوسف');
  store.markLearned('ba');
  store.markLearned('ba');
  store.markLearned('ta');
  const p = createStore(s).current();
  assert.equal(store.learnedCount(p), 2);
  assert.ok(store.isLearned(p, 'ta'));
  assert.ok(!store.isLearned(p, 'jim'));
});

test('compte les éléments appris dans une liste donnée', () => {
  const store = createStore(memoryStorage());
  store.createProfile('مريم');
  store.markLearned('color-red');
  store.markLearned('obj-book');
  store.markLearned('ba');
  const p = store.current();
  assert.equal(store.learnedIn(p, ['color-red', 'color-blue']), 1);
  assert.equal(store.learnedIn(p, ['obj-book']), 1);
  assert.equal(store.learnedIn(null, ['ba']), 0);
});

test('garde le meilleur score du défi, sans toucher aux étoiles', () => {
  const s = memoryStorage();
  const store = createStore(s);
  store.createProfile('عمر');
  assert.deepEqual(store.recordScore('game-challenge', 7), { best: 7, record: true });
  store.recordLevel('game-challenge', 1);
  assert.deepEqual(store.recordScore('game-challenge', 4), { best: 7, record: false });
  const p = createStore(s).current();
  assert.equal(store.bestFor(p, 'game-challenge'), 7);
  assert.equal(store.starsFor(p, 'game-challenge'), 1);
  assert.equal(store.bestFor(p, 'letters'), 0);
});
