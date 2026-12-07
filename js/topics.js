/* Niveaux des couleurs, des noms des choses et des phrases simples :
   pour chacun, un écran pour apprendre (fiches) et un test qui donne les étoiles. */
(function () {
  'use strict';

  var T = window.T3allam;
  var Data = T.Data;
  var h = T.h;
  var G = window.T3allamGames.helpers;

  function sayColor(c) { T.say(c.name, c.id); }
  function sayExample(c) { T.say(c.example, 'example-' + c.id); }
  function sayObject(o) { T.say(o.word, o.id); }
  function saySentence(s) { T.say(s.text, s.id); }

  function ids(list) { return list.map(function (x) { return x.id; }); }

  var TOPICS = {
    colors: {
      title: 'الأَلْوَان 🎨', color: '#7c6cf2', list: Data.COLORS,
      learn: 'تَعَلَّمِ الْأَلْوَان', icon: '🌈',
      open: function () { colorsList(); }, quiz: function () { colorsQuiz(); }
    },
    objects: {
      title: 'أَسْمَاءُ الأَشْيَاء 🧸', color: '#2bb673', list: Data.OBJECTS,
      learn: 'تَعَلَّمِ الْأَسْمَاء', icon: '📦',
      open: function () { objectsList(); }, quiz: function () { objectsQuiz(); }
    },
    sentences: {
      title: 'جُمَلٌ بَسِيطَة 💬', color: '#2f9be0', list: Data.SENTENCES,
      learn: 'اِقْرَأِ الْجُمَل', icon: '📖',
      open: function () { sentencesList(); }, quiz: function () { sentencesQuiz(); }
    }
  };

  /* Accueil d'un niveau : apprendre, ou se tester pour gagner des étoiles. */
  function home(levelId) {
    var t = TOPICS[levelId];
    var p = T.store.current();
    T.show([
      h('h2', null, t.title),
      h('div', { class: 'grid two' }, [
        h('button', { class: 'card level', style: 'background:' + t.color, onclick: t.open }, [
          h('span', { class: 'icon' }, t.icon),
          h('span', { class: 'title' }, t.learn),
          h('span', { class: 'subtitle' }, T.store.learnedIn(p, ids(t.list)) + ' / ' + t.list.length)
        ]),
        h('button', { class: 'card level', style: 'background:#ff8a5c', onclick: t.quiz }, [
          h('span', { class: 'icon' }, '✏️'),
          h('span', { class: 'title' }, 'اِخْتَبِرْ نَفْسَك'),
          h('span', { class: 'stars' }, T.starsText(T.store.starsFor(p, levelId)))
        ])
      ]),
      T.backButton(T.levelsScreen)
    ]);
  }

  function check(learned) { return learned ? h('span', { class: 'check' }, '✓') : null; }

  /* Boutons « précédent / tout / suivant » sous une fiche. */
  function navRow(list, i, card, all, label) {
    var prev = i > 0 ? list[i - 1] : null;
    var next = i < list.length - 1 ? list[i + 1] : null;
    return h('div', { class: 'row nav' }, [
      prev ? h('button', { class: 'btn secondary', onclick: function () { card(i - 1); } }, '→ ' + label(prev)) : null,
      h('button', { class: 'btn secondary', onclick: all }, 'الْقَائِمَة'),
      next ? h('button', { class: 'btn', onclick: function () { card(i + 1); } }, label(next) + ' ←') : null
    ]);
  }

  /* ---------- Couleurs ---------- */
  function colorsList() {
    var p = T.store.current();
    var tiles = Data.COLORS.map(function (c, i) {
      return h('button', {
        class: 'item-tile' + (T.store.isLearned(p, c.id) ? ' learned' : ''),
        'aria-label': c.name, onclick: function () { colorCard(i); }
      }, [
        h('span', { class: 'swatch', style: 'background:' + c.hex }),
        h('span', { class: 'word' }, c.name),
        check(T.store.isLearned(p, c.id))
      ]);
    });
    T.show([
      h('h2', null, 'اِخْتَرْ لَوْنًا'),
      h('p', { class: 'hint' }, T.store.learnedIn(p, ids(Data.COLORS)) + ' / ' + Data.COLORS.length + ' ⭐'),
      h('div', { class: 'items' }, tiles),
      T.backButton(function () { home('colors'); })
    ]);
  }

  function colorCard(i) {
    var c = Data.COLORS[i];
    T.store.markLearned(c.id);
    T.show(h('div', { class: 'learn' }, [
      h('div', { class: 'learn-main' }, [
        h('button', { class: 'big-swatch', style: 'background:' + c.hex, 'aria-label': c.name, onclick: function () { sayColor(c); } }),
        h('div', { class: 'question' }, [h('span', null, c.name), T.speakButton(function () { sayColor(c); })])
      ]),
      h('button', { class: 'example', onclick: function () { sayExample(c); } }, [
        h('span', { class: 'emoji' }, c.emoji),
        h('span', { class: 'word' }, c.example),
        h('span', { class: 'speak small' }, '🔊')
      ]),
      navRow(Data.COLORS, i, colorCard, colorsList, function (x) { return x.name; })
    ]));
    sayColor(c);
  }

  function colorsQuiz() {
    G.choiceGame({
      recordId: 'colors', back: function () { home('colors'); }, rounds: 6, choices: 4,
      pool: G.pool(6, Data.COLORS), distractors: Data.COLORS,
      restart: colorsQuiz,
      choiceClass: 'swatch-choice',
      btnStyle: function (c) { return 'background:' + c.hex; },
      render: function () { return ''; },
      speak: sayColor, sayOption: sayColor, sayRight: sayExample,
      reveal: function (c) { return [h('span', { class: 'emoji' }, c.emoji), ' ', c.example + ' 👏']; },
      prompt: function (c) {
        return h('div', { class: 'question' }, [h('span', null, 'أَيْنَ اللَّوْنُ ' + c.def + '؟'), T.speakButton(function () { sayColor(c); })]);
      }
    });
  }

  /* ---------- Noms des choses ---------- */
  function objectsList() {
    var p = T.store.current();
    var sections = [];
    Data.OBJECT_GROUPS.forEach(function (g) {
      var tiles = [];
      Data.OBJECTS.forEach(function (o, i) {
        if (o.group !== g.id) return;
        tiles.push(h('button', {
          class: 'item-tile' + (T.store.isLearned(p, o.id) ? ' learned' : ''),
          'aria-label': o.word, onclick: function () { objectCard(i); }
        }, [h('span', { class: 'emoji' }, o.emoji), h('span', { class: 'word' }, o.word), check(T.store.isLearned(p, o.id))]));
      });
      sections.push(h('h3', { class: 'section' }, g.icon + ' ' + g.title), h('div', { class: 'items' }, tiles));
    });
    T.show([
      h('h2', null, 'اِخْتَرْ شَيْئًا'),
      h('p', { class: 'hint' }, T.store.learnedIn(p, ids(Data.OBJECTS)) + ' / ' + Data.OBJECTS.length + ' ⭐')
    ].concat(sections, [T.backButton(function () { home('objects'); })]));
  }

  function groupOf(o) {
    return Data.OBJECT_GROUPS.filter(function (g) { return g.id === o.group; })[0];
  }

  function objectCard(i) {
    var o = Data.OBJECTS[i];
    var g = groupOf(o);
    T.store.markLearned(o.id);
    T.show(h('div', { class: 'learn' }, [
      h('div', { class: 'learn-main' }, [
        h('button', { class: 'picture', 'aria-label': o.word, onclick: function () { sayObject(o); } }, o.emoji),
        h('div', { class: 'question big-word' }, [h('span', null, o.word), T.speakButton(function () { sayObject(o); })]),
        h('p', { class: 'hint' }, g.icon + ' ' + g.title)
      ]),
      navRow(Data.OBJECTS, i, objectCard, objectsList, function (x) { return x.emoji; })
    ]));
    sayObject(o);
  }

  function objectsQuiz() {
    G.choiceGame({
      recordId: 'objects', back: function () { home('objects'); }, rounds: 6, choices: 4,
      pool: G.pool(8, Data.OBJECTS), distractors: Data.OBJECTS,
      restart: objectsQuiz,
      render: function (o) { return o.emoji; },
      speak: sayObject, sayOption: sayObject, sayRight: sayObject,
      reveal: function (o) { return [h('span', { class: 'emoji' }, o.emoji), ' ', o.word + ' 👏']; },
      prompt: function (o) {
        return h('div', { class: 'question' }, [h('span', null, 'أَيْنَ ' + o.def + '؟'), T.speakButton(function () { sayObject(o); })]);
      }
    });
  }

  /* ---------- Phrases simples ---------- */
  function sentencesList() {
    var p = T.store.current();
    var rows = Data.SENTENCES.map(function (s, i) {
      return h('button', {
        class: 'sentence-row' + (T.store.isLearned(p, s.id) ? ' learned' : ''),
        onclick: function () { sentenceCard(i); }
      }, [h('span', { class: 'emoji' }, s.emoji), h('span', { class: 'text' }, s.text), check(T.store.isLearned(p, s.id))]);
    });
    T.show([
      h('h2', null, 'اِخْتَرْ جُمْلَةً'),
      h('p', { class: 'hint' }, T.store.learnedIn(p, ids(Data.SENTENCES)) + ' / ' + Data.SENTENCES.length + ' ⭐'),
      h('div', { class: 'sentences' }, rows),
      T.backButton(function () { home('sentences'); })
    ]);
  }

  function sentenceCard(i) {
    var s = Data.SENTENCES[i];
    T.store.markLearned(s.id);
    var words = Data.sentenceWords(s).map(function (w) {
      return h('button', { class: 'word-chip', onclick: function () { T.say(w); } }, w);
    });
    T.show(h('div', { class: 'learn' }, [
      h('div', { class: 'learn-main' }, [
        h('button', { class: 'picture', 'aria-label': 'اِسْتَمِعْ', onclick: function () { saySentence(s); } }, s.emoji),
        h('div', { class: 'words' }, words),
        T.speakButton(function () { saySentence(s); }, 'اِسْتَمِعْ إِلَى الْجُمْلَة'),
        h('p', { class: 'hint' }, 'اُنْقُرْ عَلَى كَلِمَةٍ لِتَسْمَعَهَا')
      ]),
      navRow(Data.SENTENCES, i, sentenceCard, sentencesList, function (x) { return x.emoji; })
    ]));
    saySentence(s);
  }

  /* Test : écouter la phrase et remettre ses mots dans l'ordre. */
  function sentencesQuiz() {
    var targets = T.shuffle(G.pool(5, Data.SENTENCES)).slice(0, 5);
    var round = 0;
    var mistakes = 0;
    var back = function () { home('sentences'); };

    function next() {
      if (round >= targets.length) {
        return T.resultScreen('sentences', G.starsFromMistakes(mistakes), sentencesQuiz, back);
      }
      var s = targets[round];
      var words = Data.sentenceWords(s);
      var placed = 0;
      var line = h('div', { class: 'words built' }, words.map(function () { return h('span', { class: 'slot' }); }));
      var reveal = h('div', { class: 'reveal' });
      var buttons = T.shuffle(words.map(function (w, k) { return { w: w, k: k }; })).map(function (item) {
        return h('button', {
          class: 'word-chip',
          onclick: function (e) {
            var btn = e.currentTarget;
            if (placed >= words.length || btn.disabled) return;
            if (item.k === placed) {
              btn.disabled = true;
              btn.classList.add('used');
              line.children[placed].replaceChildren(item.w);
              line.children[placed].classList.add('filled');
              placed++;
              if (placed === words.length) {
                reveal.replaceChildren(h('span', { class: 'emoji' }, s.emoji), ' 👏');
                saySentence(s);
                round++;
                setTimeout(next, 2200);
              } else {
                T.say(item.w);
              }
            } else {
              mistakes++;
              G.shake(btn);
              setTimeout(function () { btn.classList.remove('wrong'); }, 600);
              T.say(item.w);
            }
          }
        }, item.w);
      });

      T.show(h('div', { class: 'game' }, [
        G.dots(targets.length, round),
        h('div', { class: 'picture-q' }, [
          h('button', { class: 'picture', 'aria-label': 'اِسْتَمِعْ', onclick: function () { saySentence(s); } }, s.emoji),
          h('div', { class: 'question' }, [h('span', null, 'رَتِّبِ الْكَلِمَات'), T.speakButton(function () { saySentence(s); })])
        ]),
        line,
        h('div', { class: 'words' }, buttons),
        reveal,
        T.backButton(back, 'خُرُوج')
      ]));
      saySentence(s);
    }
    next();
  }

  window.T3allamTopics = { home: home, has: function (id) { return !!TOPICS[id]; } };
})();
