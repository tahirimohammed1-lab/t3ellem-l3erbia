/* Petites histoires : lire page par page avec le son, puis répondre à deux questions. */
(function () {
  'use strict';

  var T = window.T3allam;
  var Data = T.Data;
  var h = T.h;
  var G = window.T3allamGames.helpers;

  function storyRecord(st) { return st.id; }

  /* Section « قصص قصيرة » de l'écran des niveaux : une tuile par histoire, toujours ouverte. */
  function section(p) {
    var tiles = Data.STORIES.map(function (st) {
      return T.tile({ id: storyRecord(st), title: st.title, subtitle: '📖 ' + st.pages.length, icon: st.emoji, color: st.color },
        true, null, function () { readStory(st, 0); }, p);
    });
    return h('div', null, [
      h('h3', { class: 'section' }, 'قِصَصٌ قَصِيرَةٌ 📚'),
      h('div', { class: 'grid' }, tiles)
    ]);
  }

  /* La traduction française, repliée, pour le parent. */
  function parentNote(fr) {
    return h('details', { class: 'parent-note', lang: 'fr', dir: 'ltr' }, [
      h('summary', null, 'Traduction'),
      h('span', null, fr)
    ]);
  }

  function readStory(st, i) {
    var page = st.pages[i];
    var last = i === st.pages.length - 1;
    function say() { T.say(page.text); }

    T.show(h('div', { class: 'story' }, [
      h('h2', null, st.title),
      G.dots(st.pages.length, i),
      h('button', { class: 'scene', style: 'border-color:' + st.color, 'aria-label': 'اِسْتَمِعْ', onclick: say }, page.emoji),
      h('div', { class: 'story-text' }, [
        h('button', { class: 'line', onclick: say }, page.text),
        T.speakButton(say)
      ]),
      parentNote(page.fr),
      h('div', { class: 'row nav' }, [
        i > 0 ? h('button', { class: 'btn secondary', onclick: function () { readStory(st, i - 1); } }, '→ السَّابِقَة') : null,
        h('button', { class: 'btn secondary', onclick: T.levelsScreen }, 'خُرُوج'),
        last
          ? h('button', { class: 'btn', onclick: function () { storyQuiz(st); } }, 'الْأَسْئِلَة ❓')
          : h('button', { class: 'btn', onclick: function () { readStory(st, i + 1); } }, 'التَّالِيَة ←')
      ])
    ]));
    if (i === 0) {
      T.say(st.title);
      setTimeout(function () { if (document.querySelector('.story .scene')) say(); }, 1600);
    } else {
      say();
    }
  }

  /* Questions sur l'histoire : la bonne réponse est la première option dans les données. */
  function storyQuiz(st) {
    var round = 0;
    var mistakes = 0;

    function next() {
      if (round >= st.questions.length) {
        return T.resultScreen(storyRecord(st), G.starsFromMistakes(mistakes), function () { readStory(st, 0); }, T.levelsScreen);
      }
      var q = st.questions[round];
      var right = q.options[0];
      var locked = false;
      function ask() { T.say(q.text); }
      var buttons = T.shuffle(q.options).map(function (o) {
        return h('button', {
          class: 'choice answer' + (o.hex ? ' swatch-choice' : ''), 'aria-label': o.word,
          style: o.hex ? 'background:' + o.hex : null,
          onclick: function (e) {
            if (locked) return;
            T.say(o.word);
            if (o === right) {
              locked = true;
              e.currentTarget.classList.add('right');
              round++;
              setTimeout(next, 1600);
            } else {
              mistakes++;
              G.shake(e.currentTarget);
            }
          }
        }, o.hex ? '' : o.emoji);
      });

      T.show(h('div', { class: 'game' }, [
        G.dots(st.questions.length, round),
        h('div', { class: 'question' }, [h('span', null, q.text), T.speakButton(ask)]),
        parentNote(q.fr),
        h('div', { class: 'choices' }, buttons),
        h('div', { class: 'row' }, [
          h('button', { class: 'btn secondary', onclick: function () { readStory(st, 0); } }, 'اِقْرَأِ الْقِصَّةَ 📖'),
          h('button', { class: 'btn secondary', onclick: T.levelsScreen }, 'خُرُوج')
        ])
      ]));
      ask();
    }
    next();
  }

  window.T3allamStories = { section: section, read: function (id, page) {
    var st = Data.STORIES.filter(function (s) { return s.id === id; })[0];
    if (st) readStory(st, page || 0);
  } };
})();
