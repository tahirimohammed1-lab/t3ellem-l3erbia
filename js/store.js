/* Sauvegarde locale des profils et de la progression (localStorage). */
(function (root) {
  'use strict';

  var KEY = 't3allam.v1';
  var MAX_NAME = 20;

  function emptyState() {
    return { version: 1, profiles: [], currentId: null };
  }

  function makeId() {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function createStore(storage) {
    var state = load();

    function load() {
      try {
        var raw = storage && storage.getItem(KEY);
        if (!raw) return emptyState();
        var data = JSON.parse(raw);
        if (!data || !Array.isArray(data.profiles)) return emptyState();
        return { version: 1, profiles: data.profiles, currentId: data.currentId || null };
      } catch (e) {
        return emptyState();
      }
    }

    function save() {
      try {
        if (storage) storage.setItem(KEY, JSON.stringify(state));
      } catch (e) { /* stockage plein ou désactivé : on continue en mémoire */ }
    }

    function find(id) {
      for (var i = 0; i < state.profiles.length; i++) {
        if (state.profiles[i].id === id) return state.profiles[i];
      }
      return null;
    }

    return {
      profiles: function () { return state.profiles.slice(); },

      current: function () { return find(state.currentId); },

      createProfile: function (name, avatar) {
        var clean = String(name || '').trim().slice(0, MAX_NAME);
        if (!clean) throw new Error('empty-name');
        var profile = {
          id: makeId(),
          name: clean,
          avatar: avatar || '🐱',
          createdAt: new Date().toISOString(),
          progress: {}
        };
        state.profiles.push(profile);
        state.currentId = profile.id;
        save();
        return profile;
      },

      selectProfile: function (id) {
        if (!find(id)) return null;
        state.currentId = id;
        save();
        return find(id);
      },

      logout: function () {
        state.currentId = null;
        save();
      },

      deleteProfile: function (id) {
        state.profiles = state.profiles.filter(function (p) { return p.id !== id; });
        if (state.currentId === id) state.currentId = null;
        save();
      },

      /* Enregistre un résultat : on garde le meilleur nombre d'étoiles (0 à 3). */
      recordLevel: function (levelId, stars) {
        var p = find(state.currentId);
        if (!p) return null;
        var s = Math.max(0, Math.min(3, stars | 0));
        var prev = p.progress[levelId] || { stars: 0, plays: 0 };
        p.progress[levelId] = { stars: Math.max(prev.stars, s), plays: prev.plays + 1 };
        if (prev.best != null) p.progress[levelId].best = prev.best;
        save();
        return p.progress[levelId];
      },

      /* Meilleur score d'un jeu à points (le défi chronométré). Renvoie { best, record }. */
      recordScore: function (levelId, score) {
        var p = find(state.currentId);
        if (!p) return null;
        var n = Math.max(0, score | 0);
        var entry = p.progress[levelId] || (p.progress[levelId] = { stars: 0, plays: 0 });
        var record = n > (entry.best || 0);
        if (record || entry.best == null) entry.best = Math.max(entry.best || 0, n);
        save();
        return { best: entry.best, record: record };
      },

      bestFor: function (profile, levelId) {
        var entry = profile && profile.progress[levelId];
        return entry && entry.best ? entry.best : 0;
      },

      /* Éléments déjà ouverts par l'enfant : lettres, couleurs, choses, phrases (ids distincts). */
      markLearned: function (letterId) {
        var p = find(state.currentId);
        if (!p) return;
        p.learned = p.learned || [];
        if (p.learned.indexOf(letterId) === -1) {
          p.learned.push(letterId);
          save();
        }
      },

      isLearned: function (profile, letterId) {
        return !!(profile && profile.learned && profile.learned.indexOf(letterId) !== -1);
      },

      learnedCount: function (profile) {
        return profile && profile.learned ? profile.learned.length : 0;
      },

      /* Combien d'éléments d'une liste d'ids l'enfant a déjà ouverts (couleurs, choses, phrases…). */
      learnedIn: function (profile, ids) {
        if (!profile || !profile.learned) return 0;
        return ids.filter(function (id) { return profile.learned.indexOf(id) !== -1; }).length;
      },

      starsFor: function (profile, levelId) {
        var entry = profile && profile.progress[levelId];
        return entry ? entry.stars : 0;
      },

      totalStars: function (profile) {
        if (!profile) return 0;
        var total = 0;
        for (var k in profile.progress) total += profile.progress[k].stars;
        return total;
      }
    };
  }

  var api = { createStore: createStore, KEY: KEY, MAX_NAME: MAX_NAME };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.T3allamStore = api;
})(this);
