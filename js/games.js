/* Mini-jeux pour apprendre les lettres. */
(function () {
  'use strict';

  var T = window.T3allam;
  var Data = T.Data;
  var h = T.h;

  /* Les éléments déjà vus par l'enfant, complétés par les premiers de la liste.
     list : par défaut les lettres ; sert aussi aux couleurs, choses et phrases. */
  function pool(min, list) {
    list = list || Data.LETTERS;
    var p = T.store.current();
    var learned = list.filter(function (l) { return T.store.isLearned(p, l.id); });
    var i = 0;
    while (learned.length < min && i < list.length) {
      if (learned.indexOf(list[i]) === -1) learned.push(list[i]);
      i++;
    }
    return learned;
  }

  function options(target, from, count) {
    var others = T.shuffle(from.filter(function (l) { return l !== target; })).slice(0, count - 1);
    return T.shuffle([target].concat(others));
  }

  function starsFromMistakes(m) { return m === 0 ? 3 : (m <= 2 ? 2 : 1); }

  function dots(total, done) {
    var list = [];
    for (var i = 0; i < total; i++) list.push(h('span', { class: i < done ? 'done' : (i === done ? 'now' : '') }));
    return h('div', { class: 'progress' }, list);
  }

  function shake(btn) {
    btn.classList.remove('wrong');
    void btn.offsetWidth;
    btn.classList.add('wrong');
  }

  /* Choix entre plusieurs réponses, utilisé par « اسمع واختر », « الحرف الأول »
     et les tests des couleurs et des choses. Par défaut les réponses sont des lettres ;
     cfg.render, cfg.btnStyle, cfg.reveal, cfg.sayRight et cfg.sayOption permettent d'en changer. */
  function choiceGame(cfg) {
    var targets = T.shuffle(cfg.pool).slice(0, cfg.rounds);
    var round = 0;
    var mistakes = 0;

    function next() {
      if (round >= targets.length) {
        return T.resultScreen(cfg.recordId, starsFromMistakes(mistakes), function () { cfg.restart(); }, cfg.back);
      }
      var target = targets[round];
      var locked = false;
      var reveal = h('div', { class: 'reveal' });
      var buttons = options(target, cfg.distractors, cfg.choices).map(function (opt) {
        return h('button', {
          class: 'choice' + (cfg.choiceClass ? ' ' + cfg.choiceClass : ''), 'aria-label': opt.name || opt.word,
          style: cfg.btnStyle ? cfg.btnStyle(opt) : null,
          onclick: function (e) {
            if (locked) return;
            if (opt === target) {
              locked = true;
              e.currentTarget.classList.add('right');
              if (cfg.reveal) reveal.replaceChildren.apply(reveal, cfg.reveal(target));
              else reveal.replaceChildren(h('span', { class: 'emoji' }, target.emoji), ' ', target.letter + ' … ' + target.word + ' 👏');
              (cfg.sayRight || T.sayWord)(target);
              round++;
              setTimeout(next, 1700);
            } else {
              mistakes++;
              shake(e.currentTarget);
              (cfg.sayOption || T.sayName)(opt);
            }
          }
        }, cfg.render ? cfg.render(opt) : opt.letter);
      });

      T.show(h('div', { class: 'game' }, [
        dots(targets.length, round),
        cfg.prompt(target),
        h('div', { class: 'choices' }, buttons),
        reveal,
        T.backButton(cfg.back, 'خُرُوج')
      ]));
      cfg.speak(target);
    }
    next();
  }

  /* 1. Écouter le nom d'une lettre et la trouver. */
  function listenGame(recordId, back) {
    choiceGame({
      recordId: recordId, back: back, rounds: 6, choices: 3,
      pool: pool(6), distractors: pool(6),
      restart: function () { listenGame(recordId, back); },
      speak: T.sayName,
      prompt: function (t) {
        return h('div', { class: 'question' }, [h('span', null, 'أَيْنَ حَرْفُ ' + t.def + '؟'), T.speakButton(function () { T.sayName(t); })]);
      }
    });
  }

  /* 2. Voir une image et trouver la première lettre de son nom. */
  function firstLetterGame() {
    choiceGame({
      recordId: 'game-first', back: T.levelsScreen, rounds: 6, choices: 4,
      pool: pool(8), distractors: Data.LETTERS,
      restart: firstLetterGame,
      speak: T.sayWord,
      prompt: function (t) {
        return h('div', { class: 'picture-q' }, [
          h('button', { class: 'picture', 'aria-label': 'اِسْتَمِعْ', onclick: function () { T.sayWord(t); } }, t.emoji),
          h('div', { class: 'question' }, [h('span', null, 'بِأَيِّ حَرْفٍ تَبْدَأُ الْكَلِمَة؟'), T.speakButton(function () { T.sayWord(t); })])
        ]);
      }
    });
  }

  /* 3. Mémoire : associer chaque lettre à son image. */
  function memoryGame() {
    var letters = T.shuffle(pool(6)).slice(0, 6);
    var cards = [];
    letters.forEach(function (l) {
      cards.push({ l: l, face: l.letter, kind: 'letter' });
      cards.push({ l: l, face: l.emoji, kind: 'picture' });
    });
    cards = T.shuffle(cards);
    var open = [];
    var found = 0;
    var moves = 0;
    var busy = false;
    var counter = h('p', { class: 'hint' }, 'الْمُحَاوَلَات: 0');

    var buttons = cards.map(function (c) {
      var btn = h('button', { class: 'memo', 'aria-label': 'بِطَاقَة' }, h('span', null, c.face));
      btn.addEventListener('click', function () {
        if (busy || btn.classList.contains('up')) return;
        btn.classList.add('up');
        if (c.kind === 'letter') T.sayName(c.l); else T.sayWord(c.l);
        open.push({ c: c, btn: btn });
        if (open.length < 2) return;
        moves++;
        counter.textContent = 'الْمُحَاوَلَات: ' + moves;
        var a = open[0], b = open[1];
        open = [];
        if (a.c.l === b.c.l) {
          a.btn.classList.add('matched'); b.btn.classList.add('matched');
          found++;
          if (found === letters.length) {
            var stars = moves <= 9 ? 3 : (moves <= 13 ? 2 : 1);
            setTimeout(function () { T.resultScreen('game-memory', stars, memoryGame); }, 900);
          }
        } else {
          busy = true;
          setTimeout(function () {
            a.btn.classList.remove('up'); b.btn.classList.remove('up');
            busy = false;
          }, 1000);
        }
      });
      return btn;
    });

    T.show(h('div', { class: 'game' }, [
      h('h2', null, 'جِدِ الْحَرْفَ وَصُورَتَه'),
      counter,
      h('div', { class: 'memory' }, buttons),
      T.backButton(T.levelsScreen, 'خُرُوج')
    ]));
  }

  /* 4. Ballons : toucher le ballon qui porte la lettre demandée. */
  function balloonGame() {
    var letters = T.shuffle(pool(6)).slice(0, 5);
    var goal = 6;
    var hits = 0;
    var mistakes = 0;
    var target = null;
    var sky = h('div', { class: 'sky' });
    var label = h('span');
    var colors = ['#ff6b6b', '#ffb84d', '#4dc3ff', '#7c6cf2', '#2bb673', '#ff7eb6'];
    var timer = null;

    function newTarget() {
      target = letters[Math.floor(Math.random() * letters.length)];
      label.textContent = 'فَرْقِعْ حَرْفَ ' + target.def;
      T.sayName(target);
    }

    function spawn() {
      if (!sky.isConnected) { clearInterval(timer); return; }
      var l = Math.random() < 0.4 ? target : letters[Math.floor(Math.random() * letters.length)];
      var b = h('button', {
        class: 'balloon', 'aria-label': l.name,
        style: 'right:' + (5 + Math.random() * 75) + '%;background:' + colors[Math.floor(Math.random() * colors.length)] +
          ';animation-duration:' + (6 + Math.random() * 3) + 's'
      }, l.letter);
      b.addEventListener('animationend', function () { b.remove(); });
      b.addEventListener('click', function () {
        if (b.classList.contains('pop') || b.classList.contains('wrong')) return;
        if (l === target) {
          hits++;
          b.classList.add('pop');
          setTimeout(function () { b.remove(); }, 250);
          score.replaceChildren(dots(goal, hits));
          if (hits >= goal) {
            clearInterval(timer);
            return T.resultScreen('game-balloon', starsFromMistakes(mistakes), balloonGame);
          }
          newTarget();
        } else {
          mistakes++;
          b.classList.add('wrong');
          T.sayName(l);
        }
      });
      sky.appendChild(b);
    }

    var score = h('div', null, dots(goal, 0));
    T.show(h('div', { class: 'game' }, [
      score,
      h('div', { class: 'question' }, [label, T.speakButton(function () { T.sayName(target); })]),
      sky,
      T.backButton(function () { clearInterval(timer); T.levelsScreen(); }, 'خُرُوج')
    ]));
    newTarget();
    spawn();
    timer = setInterval(spawn, 1100);
  }

  /* 5. Défi : répondre au plus de questions possible avant la fin du temps.
     Les questions mélangent lettres, couleurs, choses et phrases. */
  function challengeKinds() {
    function sayColor(c) { T.say(c.name, c.id); }
    function sayObject(o) { T.say(o.word, o.id); }
    function saySentence(s) { T.say(s.text, s.id); }
    return [
      { list: pool(6), from: Data.LETTERS, say: T.sayName,
        label: function (t) { return 'أَيْنَ حَرْفُ ' + t.def + '؟'; },
        render: function (o) { return o.letter; } },
      { list: pool(6, Data.COLORS), from: Data.COLORS, say: sayColor, cls: 'swatch-choice',
        style: function (o) { return 'background:' + o.hex; },
        label: function (t) { return 'أَيْنَ اللَّوْنُ ' + t.def + '؟'; },
        render: function () { return ''; } },
      { list: pool(8, Data.OBJECTS), from: Data.OBJECTS, say: sayObject,
        label: function (t) { return 'أَيْنَ ' + t.def + '؟'; },
        render: function (o) { return o.emoji; } },
      { list: pool(5, Data.SENTENCES), from: Data.SENTENCES, say: saySentence, cls: 'wide-choice',
        label: function (t) { return t.text; },
        render: function (o) { return o.emoji; } }
    ];
  }

  function challengeGame() {
    var kinds = challengeKinds();
    var total = Data.CHALLENGE.seconds;
    var endAt = Date.now() + total * 1000;
    var score = 0;
    var last = null;
    var finished = false;
    var bar = h('div', { class: 'time-fill' });
    var clock = h('span', { class: 'clock' }, String(total));
    var points = h('span', { class: 'points' }, '⭐ 0');
    var area = h('div');
    var timer = null;

    function stop() { finished = true; clearInterval(timer); }

    function finish() {
      if (finished) return;
      stop();
      var s = Data.CHALLENGE.stars;
      var stars = score >= s[2] ? 3 : (score >= s[1] ? 2 : (score >= s[0] ? 1 : 0));
      var rec = T.store.recordScore('game-challenge', score);
      T.say('اِنْتَهَى الْوَقْتُ');
      setTimeout(function () {
        T.resultScreen('game-challenge', stars, challengeGame, T.levelsScreen, h('div', { class: 'score-box' }, [
          h('p', { class: 'score' }, 'النَّتِيجَة: ' + score),
          h('p', { class: 'hint' }, rec.record && score > 0 ? '🎊 رَقْمٌ قِيَاسِيٌّ جَدِيد!' : 'أَفْضَلُ نَتِيجَة: ' + rec.best)
        ]));
      }, 1200);
    }

    function tick() {
      if (!bar.isConnected) { stop(); return; }
      var left = Math.max(0, endAt - Date.now());
      bar.style.width = (100 * left / (total * 1000)) + '%';
      bar.classList.toggle('low', left < 10000);
      clock.textContent = String(Math.ceil(left / 1000));
      if (left <= 0) finish();
    }

    function question() {
      if (finished) return;
      var kind = kinds[Math.floor(Math.random() * kinds.length)];
      var target;
      do { target = kind.list[Math.floor(Math.random() * kind.list.length)]; } while (target === last && kind.list.length > 1);
      last = target;
      var locked = false;
      var choices = options(target, kind.from, 4);
      var buttons = choices.map(function (opt) {
        return h('button', {
          class: 'choice' + (kind.cls ? ' ' + kind.cls : ''), 'aria-label': opt.name || opt.word || opt.text,
          style: kind.style ? kind.style(opt) : null,
          onclick: function (e) {
            if (locked || finished) return;
            locked = true;
            if (opt === target) {
              score++;
              points.textContent = '⭐ ' + score;
              e.currentTarget.classList.add('right');
              setTimeout(question, 450);
            } else {
              /* Une erreur ne coûte rien, mais on montre la bonne réponse avant de continuer. */
              shake(e.currentTarget);
              buttons[choices.indexOf(target)].classList.add('right');
              setTimeout(question, 1100);
            }
          }
        }, kind.render(opt));
      });
      area.replaceChildren(
        h('div', { class: 'question' }, [h('span', null, kind.label(target)), T.speakButton(function () { kind.say(target); })]),
        h('div', { class: 'choices' }, buttons)
      );
      kind.say(target);
    }

    T.show(h('div', { class: 'game challenge' }, [
      h('div', { class: 'challenge-top' }, [h('span', null, '⏱️ '), clock, points]),
      h('div', { class: 'time-bar' }, bar),
      area,
      T.backButton(function () { stop(); T.levelsScreen(); }, 'خُرُوج')
    ]));
    question();
    timer = setInterval(tick, 200);
  }

  window.T3allamGames = {
    helpers: { pool: pool, dots: dots, shake: shake, starsFromMistakes: starsFromMistakes, choiceGame: choiceGame },
    start: function (id) {
      if (id === 'letters') return listenGame('letters', T.lettersHome);
      if (id === 'game-listen') return listenGame('game-listen', T.levelsScreen);
      if (id === 'game-first') return firstLetterGame();
      if (id === 'game-memory') return memoryGame();
      if (id === 'game-balloon') return balloonGame();
      if (id === 'game-challenge') return challengeGame();
    }
  };
})();
