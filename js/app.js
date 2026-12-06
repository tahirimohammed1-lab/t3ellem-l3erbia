/* Interface de l'appli : profils, niveaux et un petit jeu d'exemple (lettres). */
(function () {
  'use strict';

  var Data = window.T3allamData;
  var store = window.T3allamStore.createStore(window.localStorage);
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
    app.replaceChildren.apply(app, [].concat(nodes));
    updateWho();
    window.scrollTo(0, 0);
  }

  function updateWho() {
    var p = store.current();
    who.hidden = !p;
    if (p) {
      who.replaceChildren(h('span', { class: 'avatar' }, p.avatar), h('span', null, p.name));
    }
  }

  function starsText(n) {
    return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
  }

  /* Prononciation avec la synthèse vocale du navigateur, si une voix arabe existe. */
  function say(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-SA';
      u.rate = 0.8;
      var voice = window.speechSynthesis.getVoices().filter(function (v) { return /^ar/i.test(v.lang); })[0];
      if (voice) u.voice = voice;
      window.speechSynthesis.speak(u);
    } catch (e) { /* pas de son, on continue */ }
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

  /* ---------- Écran 1 : choisir un profil ---------- */
  function profilesScreen() {
    var profiles = store.profiles();
    if (!profiles.length) return newProfileScreen(true);

    var cards = profiles.map(function (p) {
      return h('div', { class: 'card', style: 'padding:0' }, [
        h('button', {
          class: 'card', style: 'box-shadow:none;width:100%',
          'aria-label': p.name,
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

  /* ---------- Écran 2 : créer un profil ---------- */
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
    ].filter(Boolean));
    input.focus();
  }

  /* ---------- Écran 3 : choisir un niveau ---------- */
  function isUnlocked(profile, index) {
    if (index === 0) return true;
    return store.starsFor(profile, Data.LEVELS[index - 1].id) > 0;
  }

  function levelsScreen() {
    var p = store.current();
    if (!p) return profilesScreen();

    var cards = Data.LEVELS.map(function (lvl, i) {
      var open = isUnlocked(p, i) && lvl.ready;
      var badge = !lvl.ready ? 'قَرِيبًا' : (!isUnlocked(p, i) ? '🔒' : null);
      return h('button', {
        class: 'card level' + (open ? '' : ' locked'),
        style: 'background:' + lvl.color,
        'aria-disabled': String(!open),
        onclick: function () {
          if (open && lvl.id === 'letters') lettersGame();
          else say(lvl.title);
        }
      }, [
        badge ? h('span', { class: 'badge' }, badge) : null,
        h('span', { class: 'icon' }, lvl.icon),
        h('span', { class: 'title' }, lvl.title),
        h('span', { class: 'subtitle' }, lvl.subtitle),
        h('span', { class: 'stars', 'aria-label': store.starsFor(p, lvl.id) + ' / 3' }, starsText(store.starsFor(p, lvl.id)))
      ]);
    });

    show([
      h('h2', null, 'مَرْحَبًا ' + p.name + ' ' + p.avatar),
      h('p', { class: 'hint' }, 'اِخْتَرْ مُسْتَوًى'),
      h('div', { class: 'grid' }, cards)
    ]);
  }

  /* ---------- Exemple de jeu : trouver la lettre ---------- */
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function lettersGame() {
    var rounds = shuffle(Data.LETTERS_SAMPLE);
    var round = 0;
    var mistakes = 0;

    function next() {
      if (round >= rounds.length) return finish();
      var target = rounds[round];
      var others = shuffle(Data.LETTERS_SAMPLE.filter(function (l) { return l !== target; })).slice(0, 2);
      var options = shuffle([target].concat(others));
      var locked = false;
      var reveal = h('div', { class: 'reveal' });

      var dots = rounds.map(function (_, i) {
        return h('span', { class: i < round ? 'done' : (i === round ? 'now' : '') });
      });

      var buttons = options.map(function (opt) {
        return h('button', {
          class: 'choice', 'aria-label': opt.name,
          onclick: function (e) {
            if (locked) return;
            var btn = e.currentTarget;
            if (opt === target) {
              locked = true;
              btn.classList.add('right');
              reveal.replaceChildren(
                h('span', { class: 'emoji' }, target.emoji), ' ',
                target.letter + ' … ' + target.word + ' 👏'
              );
              say(target.word);
              round++;
              setTimeout(next, 1600);
            } else {
              mistakes++;
              btn.classList.remove('wrong');
              void btn.offsetWidth;
              btn.classList.add('wrong');
              say(opt.name);
            }
          }
        }, opt.letter);
      });

      show(h('div', { class: 'game' }, [
        h('div', { class: 'progress' }, dots),
        h('div', { class: 'question' }, [
          h('span', null, 'أَيْنَ حَرْفُ ' + target.def + '؟'),
          h('button', { class: 'speak', 'aria-label': 'اِسْتَمِعْ', onclick: function () { say(target.name); } }, '🔊')
        ]),
        h('div', { class: 'choices' }, buttons),
        reveal,
        h('div', { class: 'row' }, [h('button', { class: 'btn secondary', onclick: levelsScreen }, 'خُرُوج')])
      ]));
      say(target.name);
    }

    function finish() {
      var stars = mistakes === 0 ? 3 : (mistakes <= 2 ? 2 : 1);
      store.recordLevel('letters', stars);
      say('أَحْسَنْت');
      show(h('div', { class: 'game result' }, [
        h('div', { class: 'big' }, '🎉'),
        h('h2', null, 'أَحْسَنْتَ!'),
        h('div', { class: 'stars', 'aria-label': stars + ' / 3' }, starsText(stars)),
        h('div', { class: 'row' }, [
          h('button', { class: 'btn', onclick: lettersGame }, 'مَرَّةً أُخْرَى'),
          h('button', { class: 'btn secondary', onclick: levelsScreen }, 'الْمُسْتَوَيَات')
        ])
      ]));
    }

    next();
  }

  who.addEventListener('click', function () { store.logout(); profilesScreen(); });

  if (store.current()) levelsScreen();
  else profilesScreen();
})();
