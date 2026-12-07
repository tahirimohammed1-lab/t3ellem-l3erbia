/* Interface de l'appli : profils, niveaux et apprentissage des lettres.
   Les mini-jeux sont dans games.js ; couleurs, choses et phrases dans topics.js. */
(function () {
  'use strict';

  var Data = window.T3allamData;
  var Speech = window.T3allamSpeech;
  var store = window.T3allamStore.createStore((function () {
    try { var s = window.localStorage; s.getItem('t'); return s; } catch (e) { return null; }
  })());
  var app = document.getElementById('app');
  var who = document.getElementById('who');

  /* Petit utilitaire pour créer des éléments sans innerHTML (les prénoms restent du texte). */
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    for (var k in attrs || {}) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    [].concat(children == null ? [] : children).forEach(function (c) {
      if (c == null || c === false) return;
      el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return el;
  }

  function show(nodes) {
    app.replaceChildren.apply(app, [].concat(nodes).filter(Boolean));
    updateWho();
    window.scrollTo(0, 0);
  }

  function updateWho() {
    var p = store.current();
    who.hidden = !p;
    if (p) who.replaceChildren(h('span', { class: 'avatar' }, p.avatar), h('span', null, p.name));
  }

  function starsText(n) {
    return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
  }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function sayName(l) { Speech.say(l.name, l.id); }
  function sayWord(l) { Speech.say(l.word, 'word-' + l.id); }

  function speakButton(onclick, label) {
    return h('button', { class: 'speak', 'aria-label': label || 'اِسْتَمِعْ', onclick: onclick }, '🔊');
  }

  function backButton(onclick, label) {
    return h('div', { class: 'row' }, [h('button', { class: 'btn secondary', onclick: onclick }, label || 'رُجُوع')]);
  }

  /* Avertit le parent quand l'appareil n'a pas de voix arabe. */
  function voiceNotice() {
    var list = h('p', { class: 'voices', dir: 'ltr' });
    var box = h('div', { class: 'notice', hidden: true }, [
      h('strong', null, '🔇 لَا يُوجَدُ صَوْتٌ عَرَبِيٌّ فِي هٰذَا الْجِهَاز'),
      h('span', { lang: 'fr', dir: 'ltr' },
        'Pour entendre la prononciation, il faut une voix arabe de synthèse vocale. Le plus simple : ouvrir l’appli dans Microsoft Edge, qui en a déjà. Sous Windows, on peut aussi l’ajouter dans Paramètres › Heure et langue › Voix (synthèse vocale), puis redémarrer le navigateur.'),
      h('details', { lang: 'fr', dir: 'ltr' }, [
        h('summary', null, 'Voix vues par ce navigateur'),
        list,
        h('button', { class: 'btn secondary', type: 'button', onclick: Speech.test }, '🔊 Tester quand même')
      ])
    ]);
    function update() {
      box.hidden = Speech.hasArabicVoice() !== false;
      var v = Speech.voices();
      list.textContent = (v.length ? v.join(' · ') : 'Aucune voix.') + ' — ' + navigator.userAgent;
    }
    update();
    Speech.onReady(update);
    return box;
  }

  function confirmBox(message, okLabel, onOk) {
    var overlay = h('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' }, [
      h('div', { class: 'panel' }, [
        h('p', { style: 'font-size:24px;font-weight:700' }, message),
        h('div', { class: 'row' }, [
          h('button', { class: 'btn danger', onclick: function () { overlay.remove(); onOk(); } }, okLabel),
          h('button', { class: 'btn secondary', onclick: function () { overlay.remove(); } }, 'لَا')
        ])
      ])
    ]);
    document.body.appendChild(overlay);
  }

  /* Écran de fin commun aux jeux. */
  function resultScreen(recordId, stars, replay, back) {
    store.recordLevel(recordId, stars);
    Speech.say(stars === 3 ? 'مُمْتَاز' : 'أَحْسَنْت');
    show(h('div', { class: 'game result' }, [
      h('div', { class: 'big' }, stars === 3 ? '🏆' : '🎉'),
      h('h2', null, stars === 3 ? 'مُمْتَاز!' : 'أَحْسَنْتَ!'),
      h('div', { class: 'stars', 'aria-label': stars + ' / 3' }, starsText(stars)),
      h('div', { class: 'row' }, [
        h('button', { class: 'btn', onclick: replay }, 'مَرَّةً أُخْرَى'),
        h('button', { class: 'btn secondary', onclick: back || levelsScreen }, 'رُجُوع')
      ])
    ]));
  }

  /* ---------- Profils ---------- */
  function profilesScreen() {
    var profiles = store.profiles();
    if (!profiles.length) return newProfileScreen(true);

    var cards = profiles.map(function (p) {
      return h('div', { class: 'card profile' }, [
        h('button', {
          class: 'pick', 'aria-label': p.name,
          onclick: function () { store.selectProfile(p.id); levelsScreen(); }
        }, [
          h('span', { class: 'avatar' }, p.avatar),
          h('span', { class: 'name' }, p.name),
          h('span', { class: 'meta' }, '⭐ ' + store.totalStars(p))
        ]),
        h('button', {
          class: 'remove', title: 'حَذْف', 'aria-label': 'حَذْف ' + p.name,
          onclick: function () {
            confirmBox('هَلْ تُرِيدُ حَذْفَ ' + p.name + '؟', 'نَعَمْ، اِحْذِفْ', function () {
              store.deleteProfile(p.id);
              profilesScreen();
            });
          }
        }, '✕')
      ]);
    });

    cards.push(h('button', { class: 'card add', onclick: function () { newProfileScreen(false); } }, [
      h('span', { class: 'avatar' }, '➕'),
      h('span', { class: 'name' }, 'طِفْلٌ جَدِيد')
    ]));

    show([h('h2', null, 'مَنْ يَلْعَبُ الْيَوْم؟'), h('div', { class: 'grid' }, cards)]);
  }

  function newProfileScreen(first) {
    var chosen = Data.AVATARS[Math.floor(Math.random() * Data.AVATARS.length)];
    var input = h('input', {
      type: 'text', id: 'name', maxlength: window.T3allamStore.MAX_NAME,
      autocomplete: 'off', placeholder: 'مَثَلًا: يَاسِين'
    });
    var error = h('p', { class: 'error', role: 'alert' });

    var avatarButtons = Data.AVATARS.map(function (a) {
      return h('button', {
        type: 'button', 'aria-pressed': String(a === chosen), 'aria-label': a,
        onclick: function (e) {
          chosen = a;
          avatarButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === e.currentTarget)); });
        }
      }, a);
    });

    var form = h('form', {
      class: 'panel',
      onsubmit: function (e) {
        e.preventDefault();
        if (!input.value.trim()) { error.textContent = 'اُكْتُبِ اسْمَكَ أَوَّلًا 🙂'; input.focus(); return; }
        store.createProfile(input.value, chosen);
        levelsScreen();
      }
    }, [
      h('label', { for: 'name' }, 'مَا اسْمُكَ؟'),
      input,
      error,
      h('label', null, 'اِخْتَرْ صُورَتَكَ'),
      h('div', { class: 'avatars' }, avatarButtons),
      h('div', { class: 'row' }, [
        h('button', { type: 'submit', class: 'btn' }, 'هَيَّا نَبْدَأ!'),
        first ? null : h('button', { type: 'button', class: 'btn secondary', onclick: profilesScreen }, 'رُجُوع')
      ])
    ]);

    show([
      h('h2', null, first ? 'أَهْلًا وَسَهْلًا! 👋' : 'طِفْلٌ جَدِيد'),
      first ? h('p', { class: 'hint' }, 'لِنَصْنَعْ مَلَفَّكَ الشَّخْصِيّ') : null,
      form
    ]);
    input.focus();
  }

  /* ---------- Niveaux et jeux ---------- */
  function isUnlocked(profile, index) {
    if (index === 0) return true;
    return store.starsFor(profile, Data.LEVELS[index - 1].id) > 0;
  }

  function tile(item, open, badge, onclick, p) {
    var stars = store.starsFor(p, item.id);
    return h('button', {
      class: 'card level' + (open ? '' : ' locked'),
      style: 'background:' + item.color,
      'aria-disabled': String(!open),
      'data-level': item.id,
      onclick: onclick
    }, [
      badge && badge !== '🔒' ? h('span', { class: 'badge' }, badge) : null,
      h('span', { class: 'icon' }, badge === '🔒' ? '🔒' : item.icon),
      h('span', { class: 'title' }, item.title),
      h('span', { class: 'subtitle' }, item.subtitle),
      h('span', { class: 'stars', 'aria-label': stars + ' / 3' }, starsText(stars))
    ]);
  }

  function openLevel(id) {
    if (id === 'letters') lettersHome();
    else if (window.T3allamTopics && window.T3allamTopics.has(id)) window.T3allamTopics.home(id);
  }

  /* Niveau verrouillé : on explique qu'il faut une étoile au test du niveau précédent,
     puis on fait clignoter ce niveau. On n'ouvre aucun autre niveau à la place. */
  function lockedBox(prev) {
    function close() {
      overlay.remove();
      var t = document.querySelector('[data-level="' + prev.id + '"]');
      if (t) { t.classList.remove('hint-me'); void t.offsetWidth; t.classList.add('hint-me'); }
    }
    var overlay = h('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' }, [
      h('div', { class: 'panel locked-box' }, [
        h('div', { class: 'big' }, '🔒'),
        h('p', { class: 'say' }, 'هٰذَا الْمُسْتَوَى مُغْلَق'),
        h('p', { class: 'need' }, [h('span', { class: 'chip', style: 'background:' + prev.color }, prev.icon + ' ' + prev.title), ' ⭐']),
        h('p', { class: 'parent', lang: 'fr', dir: 'ltr' },
          'Pour le parent : ce niveau s’ouvre quand l’enfant gagne au moins une étoile au test (✏️) du niveau montré ci-dessus.'),
        h('div', { class: 'row' }, [h('button', { class: 'btn', onclick: close }, 'حَسَنًا 👍')])
      ])
    ]);
    document.body.appendChild(overlay);
    Speech.say(prev.title);
  }

  function levelsScreen() {
    var p = store.current();
    if (!p) return profilesScreen();

    var levels = Data.LEVELS.map(function (lvl, i) {
      var open = isUnlocked(p, i) && lvl.ready;
      var badge = !lvl.ready ? 'قَرِيبًا' : (!isUnlocked(p, i) ? '🔒' : null);
      return tile(lvl, open, badge, function () {
        if (open) openLevel(lvl.id);
        else if (lvl.ready) lockedBox(Data.LEVELS[i - 1]);
        else Speech.say(lvl.title);
      }, p);
    });

    var games = Data.GAMES.map(function (g) {
      return tile(g, true, null, function () { window.T3allamGames.start(g.id); }, p);
    });

    show([
      h('h2', null, 'مَرْحَبًا ' + p.name + ' ' + p.avatar),
      voiceNotice(),
      h('h3', { class: 'section' }, 'الْمُسْتَوَيَات'),
      h('div', { class: 'grid' }, levels),
      h('h3', { class: 'section' }, 'الْأَلْعَاب 🎮'),
      h('div', { class: 'grid' }, games)
    ]);
  }

  /* ---------- Niveau des lettres ---------- */
  var LETTER_IDS = Data.LETTERS.map(function (l) { return l.id; });
  function lettersLearned(p) { return store.learnedIn(p, LETTER_IDS); }

  function lettersHome() {
    var p = store.current();
    show([
      h('h2', null, 'الحُرُوف 🔤'),
      h('div', { class: 'grid two' }, [
        h('button', { class: 'card level', style: 'background:#ff8a5c', onclick: lettersList }, [
          h('span', { class: 'icon' }, '📚'),
          h('span', { class: 'title' }, 'تَعَلَّمِ الْحُرُوف'),
          h('span', { class: 'subtitle' }, lettersLearned(p) + ' / ' + Data.LETTERS.length)
        ]),
        h('button', {
          class: 'card level', style: 'background:#7c6cf2',
          onclick: function () { window.T3allamGames.start('letters'); }
        }, [
          h('span', { class: 'icon' }, '✏️'),
          h('span', { class: 'title' }, 'اِخْتَبِرْ نَفْسَك'),
          h('span', { class: 'stars' }, starsText(store.starsFor(p, 'letters')))
        ])
      ]),
      backButton(levelsScreen)
    ]);
  }

  function lettersList() {
    var p = store.current();
    var tiles = Data.LETTERS.map(function (l, i) {
      var learned = store.isLearned(p, l.id);
      return h('button', {
        class: 'letter-tile' + (learned ? ' learned' : ''),
        'aria-label': l.name,
        onclick: function () { letterCard(i); }
      }, [l.letter, learned ? h('span', { class: 'check' }, '✓') : null]);
    });
    show([
      h('h2', null, 'اِخْتَرْ حَرْفًا'),
      h('p', { class: 'hint' }, lettersLearned(p) + ' / ' + Data.LETTERS.length + ' ⭐'),
      h('div', { class: 'letters' }, tiles),
      backButton(lettersHome)
    ]);
  }

  function letterCard(i) {
    var l = Data.LETTERS[i];
    store.markLearned(l.id);
    var forms = Data.letterForms(l).map(function (f) {
      return h('div', { class: 'form' }, [h('span', { class: 'glyph' }, f.form), h('span', { class: 'label' }, f.label)]);
    });
    var prev = i > 0 ? Data.LETTERS[i - 1] : null;
    var next = i < Data.LETTERS.length - 1 ? Data.LETTERS[i + 1] : null;

    show(h('div', { class: 'learn' }, [
      h('div', { class: 'learn-main' }, [
        h('button', { class: 'big-letter', 'aria-label': l.name, onclick: function () { sayName(l); } }, l.letter),
        h('div', { class: 'question' }, [h('span', null, 'حَرْفُ ' + l.def), speakButton(function () { sayName(l); })])
      ]),
      h('div', { class: 'forms' }, forms),
      h('button', { class: 'example', onclick: function () { sayWord(l); } }, [
        h('span', { class: 'emoji' }, l.emoji),
        h('span', { class: 'word' }, l.word),
        h('span', { class: 'speak small' }, '🔊')
      ]),
      h('div', { class: 'row nav' }, [
        prev ? h('button', { class: 'btn secondary', onclick: function () { letterCard(i - 1); } }, '→ ' + prev.letter) : null,
        h('button', { class: 'btn secondary', onclick: lettersList }, 'كُلُّ الْحُرُوف'),
        next ? h('button', { class: 'btn', onclick: function () { letterCard(i + 1); } }, next.letter + ' ←') : null
      ])
    ]));
    sayName(l);
  }

  who.addEventListener('click', function () { store.logout(); profilesScreen(); });

  window.T3allam = {
    Data: Data, store: store, h: h, show: show, shuffle: shuffle, starsText: starsText,
    say: Speech.say, sayName: sayName, sayWord: sayWord, speakButton: speakButton,
    backButton: backButton, resultScreen: resultScreen,
    levelsScreen: levelsScreen, lettersHome: lettersHome
  };

  window.addEventListener('DOMContentLoaded', function () {
    if (store.current()) levelsScreen();
    else profilesScreen();
  });
})();
