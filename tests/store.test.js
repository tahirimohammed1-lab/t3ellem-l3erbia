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
