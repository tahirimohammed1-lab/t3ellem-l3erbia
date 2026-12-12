/* Contenu de l'appli. */
(function (root) {
  'use strict';

  var AVATARS = ['🐱', '🐶', '🐰', '🦁', '🐼', '🦊', '🐸', '🐵', '🐧', '🦋', '🐢', '🐬'];

  /* Chaque niveau s'ouvre quand le précédent a au moins une étoile. */
  var LEVELS = [
    { id: 'letters',   title: 'الحُرُوف',          subtitle: 'أ ب ت',          icon: '🔤', color: '#ff8a5c', ready: true },
    { id: 'colors',    title: 'الأَلْوَان',         subtitle: 'أَحْمَر، أَزْرَق', icon: '🎨', color: '#7c6cf2', ready: true },
    { id: 'objects',   title: 'أَسْمَاءُ الأَشْيَاء', subtitle: 'كِتَاب، قَلَم',   icon: '🧸', color: '#2bb673', ready: true },
    { id: 'sentences', title: 'جُمَلٌ بَسِيطَة',     subtitle: 'هٰذَا بَيْت',      icon: '💬', color: '#2f9be0', ready: true }
  ];

  /* Les 28 lettres, dans l'ordre alphabétique.
     joins: false pour les lettres qui ne s'attachent pas à la lettre suivante. */
  var LETTERS = [
    { id: 'alif',  letter: 'ا', name: 'أَلِف', def: 'الْأَلِف', word: 'أَرْنَب',   emoji: '🐰', joins: false },
    { id: 'ba',    letter: 'ب', name: 'بَاء',  def: 'الْبَاء',  word: 'بَطَّة',    emoji: '🦆' },
    { id: 'ta',    letter: 'ت', name: 'تَاء',  def: 'التَّاء',  word: 'تُفَّاحَة',  emoji: '🍎' },
    { id: 'tha',   letter: 'ث', name: 'ثَاء',  def: 'الثَّاء',  word: 'ثَعْلَب',   emoji: '🦊' },
    { id: 'jim',   letter: 'ج', name: 'جِيم',  def: 'الْجِيم',  word: 'جَمَل',     emoji: '🐪' },
    { id: 'hha',   letter: 'ح', name: 'حَاء',  def: 'الْحَاء',  word: 'حِصَان',    emoji: '🐴' },
    { id: 'kha',   letter: 'خ', name: 'خَاء',  def: 'الْخَاء',  word: 'خَرُوف',    emoji: '🐑' },
    { id: 'dal',   letter: 'د', name: 'دَال',  def: 'الدَّال',  word: 'دُبّ',      emoji: '🐻', joins: false },
    { id: 'dhal',  letter: 'ذ', name: 'ذَال',  def: 'الذَّال',  word: 'ذُرَة',     emoji: '🌽', joins: false },
    { id: 'ra',    letter: 'ر', name: 'رَاء',  def: 'الرَّاء',  word: 'رِيشَة',    emoji: '🪶', joins: false },
    { id: 'zay',   letter: 'ز', name: 'زَاي',  def: 'الزَّاي',  word: 'زَرَافَة',   emoji: '🦒', joins: false },
    { id: 'sin',   letter: 'س', name: 'سِين',  def: 'السِّين',  word: 'سَمَكَة',   emoji: '🐟' },
    { id: 'shin',  letter: 'ش', name: 'شِين',  def: 'الشِّين',  word: 'شَمْس',     emoji: '☀️' },
    { id: 'sad',   letter: 'ص', name: 'صَاد',  def: 'الصَّاد',  word: 'صَارُوخ',   emoji: '🚀' },
    { id: 'dad',   letter: 'ض', name: 'ضَاد',  def: 'الضَّاد',  word: 'ضِفْدَع',   emoji: '🐸' },
    { id: 'tta',   letter: 'ط', name: 'طَاء',  def: 'الطَّاء',  word: 'طَائِرَة',  emoji: '✈️' },
    { id: 'dha',   letter: 'ظ', name: 'ظَاء',  def: 'الظَّاء',  word: 'ظَرْف',     emoji: '✉️' },
    { id: 'ayn',   letter: 'ع', name: 'عَيْن', def: 'الْعَيْن', word: 'عِنَب',     emoji: '🍇' },
    { id: 'ghayn', letter: 'غ', name: 'غَيْن', def: 'الْغَيْن', word: 'غَيْمَة',   emoji: '☁️' },
    { id: 'fa',    letter: 'ف', name: 'فَاء',  def: 'الْفَاء',  word: 'فِيل',      emoji: '🐘' },
    { id: 'qaf',   letter: 'ق', name: 'قَاف',  def: 'الْقَاف',  word: 'قِطّ',      emoji: '🐱' },
    { id: 'kaf',   letter: 'ك', name: 'كَاف',  def: 'الْكَاف',  word: 'كِتَاب',    emoji: '📖' },
    { id: 'lam',   letter: 'ل', name: 'لَام',  def: 'اللَّام',  word: 'لَيْمُون',  emoji: '🍋' },
    { id: 'mim',   letter: 'م', name: 'مِيم',  def: 'الْمِيم',  word: 'مَوْز',     emoji: '🍌' },
    { id: 'nun',   letter: 'ن', name: 'نُون',  def: 'النُّون',  word: 'نَحْلَة',   emoji: '🐝' },
    { id: 'ha',    letter: 'ه', name: 'هَاء',  def: 'الْهَاء',  word: 'هِلَال',    emoji: '🌙' },
    { id: 'waw',   letter: 'و', name: 'وَاو',  def: 'الْوَاو',  word: 'وَرْدَة',   emoji: '🌹', joins: false },
    { id: 'ya',    letter: 'ي', name: 'يَاء',  def: 'الْيَاء',  word: 'يَد',       emoji: '✋' }
  ];

  /* Les formes d'une lettre : seule, au début, au milieu et à la fin d'un mot. */
  var TATWEEL = 'ـ';
  function letterForms(l) {
    var joins = l.joins !== false;
    return [
      { label: 'وَحْدَهُ',  form: l.letter },
      { label: 'فِي الْأَوَّل', form: joins ? l.letter + TATWEEL : l.letter },
      { label: 'فِي الْوَسَط', form: joins ? TATWEEL + l.letter + TATWEEL : TATWEEL + l.letter },
      { label: 'فِي الْآخِر', form: TATWEEL + l.letter }
    ];
  }

  /* Les couleurs. name : le mot seul ; def : avec l'article (pour « أين اللون … ؟ ») ;
     example : une petite phrase avec une image. */
  var COLORS = [
    { id: 'color-red',    name: 'أَحْمَر',      def: 'الْأَحْمَر',      hex: '#e53935', example: 'الْفَرَاوِلَةُ حَمْرَاء',      emoji: '🍓' },
    { id: 'color-blue',   name: 'أَزْرَق',      def: 'الْأَزْرَق',      hex: '#1e88e5', example: 'الْبَحْرُ أَزْرَق',          emoji: '🌊' },
    { id: 'color-yellow', name: 'أَصْفَر',      def: 'الْأَصْفَر',      hex: '#fdd835', example: 'الشَّمْسُ صَفْرَاء',         emoji: '☀️' },
    { id: 'color-green',  name: 'أَخْضَر',      def: 'الْأَخْضَر',      hex: '#43a047', example: 'الشَّجَرَةُ خَضْرَاء',       emoji: '🌳' },
    { id: 'color-orange', name: 'بُرْتُقَالِيّ', def: 'الْبُرْتُقَالِيّ', hex: '#fb8c00', example: 'الْبُرْتُقَالَةُ بُرْتُقَالِيَّة', emoji: '🍊' },
    { id: 'color-purple', name: 'بَنَفْسَجِيّ', def: 'الْبَنَفْسَجِيّ', hex: '#8e24aa', example: 'الْعِنَبُ بَنَفْسَجِيّ',      emoji: '🍇' },
    { id: 'color-pink',   name: 'وَرْدِيّ',     def: 'الْوَرْدِيّ',     hex: '#f06292', example: 'الزَّهْرَةُ وَرْدِيَّة',      emoji: '🌸' },
    { id: 'color-white',  name: 'أَبْيَض',      def: 'الْأَبْيَض',      hex: '#ffffff', example: 'الثَّلْجُ أَبْيَض',          emoji: '⛄' },
    { id: 'color-black',  name: 'أَسْوَد',      def: 'الْأَسْوَد',      hex: '#212121', example: 'اللَّيْلُ أَسْوَد',          emoji: '🌃' },
    { id: 'color-brown',  name: 'بُنِّيّ',      def: 'الْبُنِّيّ',      hex: '#8d6e63', example: 'الدُّبُّ بُنِّيّ',            emoji: '🐻' },
    { id: 'color-gray',   name: 'رَمَادِيّ',    def: 'الرَّمَادِيّ',    hex: '#9e9e9e', example: 'الْفِيلُ رَمَادِيّ',          emoji: '🐘' }
  ];

  /* Les noms des choses, rangés par thème. word : le mot seul ; def : avec l'article. */
  var OBJECT_GROUPS = [
    { id: 'home',    title: 'فِي الْبَيْت',      icon: '🏠' },
    { id: 'school',  title: 'فِي الْمَدْرَسَة',  icon: '🏫' },
    { id: 'food',    title: 'الطَّعَام',         icon: '🍽️' },
    { id: 'animals', title: 'الْحَيَوَانَات',    icon: '🐾' },
    { id: 'nature',  title: 'الطَّبِيعَة',       icon: '🌈' }
  ];
  var OBJECTS = [
    { id: 'obj-house',   group: 'home',    word: 'بَيْت',     def: 'الْبَيْت',     emoji: '🏠' },
    { id: 'obj-door',    group: 'home',    word: 'بَاب',      def: 'الْبَاب',      emoji: '🚪' },
    { id: 'obj-chair',   group: 'home',    word: 'كُرْسِيّ',   def: 'الْكُرْسِيّ',   emoji: '🪑' },
    { id: 'obj-bed',     group: 'home',    word: 'سَرِير',    def: 'السَّرِير',    emoji: '🛏️' },
    { id: 'obj-key',     group: 'home',    word: 'مِفْتَاح',  def: 'الْمِفْتَاح',  emoji: '🔑' },
    { id: 'obj-book',    group: 'school',  word: 'كِتَاب',    def: 'الْكِتَاب',    emoji: '📖' },
    { id: 'obj-pencil',  group: 'school',  word: 'قَلَم',     def: 'الْقَلَم',     emoji: '✏️' },
    { id: 'obj-bag',     group: 'school',  word: 'حَقِيبَة',  def: 'الْحَقِيبَة',  emoji: '🎒' },
    { id: 'obj-scissors',group: 'school',  word: 'مِقَصّ',    def: 'الْمِقَصّ',    emoji: '✂️' },
    { id: 'obj-clock',   group: 'school',  word: 'سَاعَة',    def: 'السَّاعَة',    emoji: '⏰' },
    { id: 'obj-apple',   group: 'food',    word: 'تُفَّاحَة',  def: 'التُّفَّاحَة',  emoji: '🍎' },
    { id: 'obj-banana',  group: 'food',    word: 'مَوْز',     def: 'الْمَوْز',     emoji: '🍌' },
    { id: 'obj-bread',   group: 'food',    word: 'خُبْز',     def: 'الْخُبْز',     emoji: '🍞' },
    { id: 'obj-milk',    group: 'food',    word: 'حَلِيب',    def: 'الْحَلِيب',    emoji: '🥛' },
    { id: 'obj-egg',     group: 'food',    word: 'بَيْضَة',   def: 'الْبَيْضَة',   emoji: '🥚' },
    { id: 'obj-cat',     group: 'animals', word: 'قِطّ',      def: 'الْقِطّ',      emoji: '🐱' },
    { id: 'obj-dog',     group: 'animals', word: 'كَلْب',     def: 'الْكَلْب',     emoji: '🐶' },
    { id: 'obj-bird',    group: 'animals', word: 'عُصْفُور',  def: 'الْعُصْفُور',  emoji: '🐦' },
    { id: 'obj-fish',    group: 'animals', word: 'سَمَكَة',   def: 'السَّمَكَة',   emoji: '🐟' },
    { id: 'obj-cow',     group: 'animals', word: 'بَقَرَة',   def: 'الْبَقَرَة',   emoji: '🐄' },
    { id: 'obj-sun',     group: 'nature',  word: 'شَمْس',     def: 'الشَّمْس',     emoji: '☀️' },
    { id: 'obj-moon',    group: 'nature',  word: 'قَمَر',     def: 'الْقَمَر',     emoji: '🌙' },
    { id: 'obj-star',    group: 'nature',  word: 'نَجْمَة',   def: 'النَّجْمَة',   emoji: '⭐' },
    { id: 'obj-tree',    group: 'nature',  word: 'شَجَرَة',   def: 'الشَّجَرَة',   emoji: '🌳' },
    { id: 'obj-flower',  group: 'nature',  word: 'زَهْرَة',   def: 'الزَّهْرَة',   emoji: '🌼' }
  ];

  /* Phrases simples, entièrement vocalisées. Les mots sont séparés par une espace. */
  var SENTENCES = [
    { id: 'sent-house',  text: 'هٰذَا بَيْتٌ',              emoji: '🏠' },
    { id: 'sent-tree',   text: 'هٰذِهِ شَجَرَةٌ',            emoji: '🌳' },
    { id: 'sent-cat',    text: 'الْقِطُّ صَغِيرٌ',           emoji: '🐱' },
    { id: 'sent-elephant', text: 'الْفِيلُ كَبِيرٌ',         emoji: '🐘' },
    { id: 'sent-moon',   text: 'الْقَمَرُ جَمِيلٌ',          emoji: '🌙' },
    { id: 'sent-car',    text: 'السَّيَّارَةُ سَرِيعَةٌ',      emoji: '🚗' },
    { id: 'sent-bird',   text: 'الْعُصْفُورُ يَطِيرُ',        emoji: '🐦' },
    { id: 'sent-fish',   text: 'السَّمَكَةُ تَسْبَحُ',        emoji: '🐟' },
    { id: 'sent-boy',    text: 'الْوَلَدُ يَأْكُلُ تُفَّاحَةً',  emoji: '👦🍎' },
    { id: 'sent-girl',   text: 'الْبِنْتُ تَقْرَأُ كِتَابًا',    emoji: '👧📖' },
    { id: 'sent-milk',   text: 'أَنَا أَشْرَبُ الْحَلِيبَ',    emoji: '🥛' },
    { id: 'sent-ball',   text: 'أَنَا أَلْعَبُ بِالْكُرَةِ',    emoji: '⚽' },
    { id: 'sent-mother', text: 'أَنَا أُحِبُّ أُمِّي',        emoji: '👩‍👧' }
  ];

  function sentenceWords(s) { return s.text.split(' '); }

  /* Mini-jeux. */
  var GAMES = [
    { id: 'game-listen',  title: 'اِسْمَعْ وَاخْتَرْ',  subtitle: 'أَيْنَ الْحَرْف؟',     icon: '👂', color: '#ff8a5c' },
    { id: 'game-first',   title: 'الْحَرْفُ الْأَوَّل', subtitle: 'بِأَيِّ حَرْفٍ تَبْدَأ؟', icon: '🍎', color: '#2bb673' },
    { id: 'game-memory',  title: 'لُعْبَةُ الذَّاكِرَة',  subtitle: 'حَرْفٌ وَصُورَة',       icon: '🃏', color: '#7c6cf2' },
    { id: 'game-balloon', title: 'فَرْقِعِ الْبَالُونَات', subtitle: 'اُنْقُرِ الْحَرْف',    icon: '🎈', color: '#2f9be0' },
    { id: 'game-challenge', title: 'تَحَدِّي الْوَقْت',   subtitle: 'أَجِبْ بِسُرْعَة!',     icon: '⏱️', color: '#e0567a' }
  ];

  /* Défi chronométré : durée en secondes et score minimal pour 1, 2 et 3 étoiles. */
  var CHALLENGE = { seconds: 60, stars: [5, 9, 13] };

  /* Petites histoires, entièrement vocalisées. Chaque page : une image (emoji), une phrase
     et sa traduction pour le parent. Chaque question : la bonne réponse est la première
     de options (elles sont mélangées à l'écran) ; une option a un emoji ou une couleur (hex). */
  var STORIES = [
    {
      id: 'story-cat', title: 'قِطٌّ وَكُرَةٌ', emoji: '🐱', color: '#ff8a5c', fr: 'Un chat et un ballon',
      pages: [
        { emoji: '🐱', text: 'هٰذَا قِطٌّ صَغِيرٌ.', fr: 'Voici un petit chat.' },
        { emoji: '🔴', text: 'الْقِطُّ يَرَى كُرَةً حَمْرَاءَ.', fr: 'Le chat voit un ballon rouge.' },
        { emoji: '🐱🔴', text: 'الْقِطُّ يَلْعَبُ بِالْكُرَةِ.', fr: 'Le chat joue avec le ballon.' },
        { emoji: '😴', text: 'ثُمَّ يَنَامُ الْقِطُّ.', fr: 'Puis le chat dort.' }
      ],
      questions: [
        { text: 'مَاذَا رَأَى الْقِطُّ؟', fr: 'Qu’a vu le chat ?',
          options: [{ emoji: '🔴', word: 'كُرَة' }, { emoji: '🍎', word: 'تُفَّاحَة' }, { emoji: '📖', word: 'كِتَاب' }] },
        { text: 'مَا لَوْنُ الْكُرَةِ؟', fr: 'De quelle couleur est le ballon ?',
          options: [{ hex: '#e53935', word: 'أَحْمَر' }, { hex: '#1e88e5', word: 'أَزْرَق' }, { hex: '#43a047', word: 'أَخْضَر' }] }
      ]
    },
    {
      id: 'story-day', title: 'يَوْمٌ جَمِيلٌ', emoji: '☀️', color: '#f5a623', fr: 'Une belle journée',
      pages: [
        { emoji: '🌅', text: 'الشَّمْسُ تُشْرِقُ.', fr: 'Le soleil se lève.' },
        { emoji: '👦', text: 'يَسْتَيْقِظُ عُمَرُ.', fr: 'Omar se réveille.' },
        { emoji: '🍞🥛', text: 'عُمَرُ يَأْكُلُ خُبْزًا وَيَشْرَبُ حَلِيبًا.', fr: 'Omar mange du pain et boit du lait.' },
        { emoji: '🎒🏫', text: 'ثُمَّ يَذْهَبُ إِلَى الْمَدْرَسَةِ.', fr: 'Puis il va à l’école.' }
      ],
      questions: [
        { text: 'مَاذَا يَشْرَبُ عُمَرُ؟', fr: 'Que boit Omar ?',
          options: [{ emoji: '🥛', word: 'حَلِيب' }, { emoji: '🍌', word: 'مَوْز' }, { emoji: '🐟', word: 'سَمَكَة' }] },
        { text: 'إِلَى أَيْنَ يَذْهَبُ عُمَرُ؟', fr: 'Où va Omar ?',
          options: [{ emoji: '🏫', word: 'الْمَدْرَسَة' }, { emoji: '🛏️', word: 'السَّرِير' }, { emoji: '🌳', word: 'الشَّجَرَة' }] }
      ]
    },
    {
      id: 'story-bird', title: 'الْعُصْفُورُ الْأَزْرَقُ', emoji: '🐦', color: '#2f9be0', fr: 'L’oiseau bleu',
      pages: [
        { emoji: '🌳', text: 'هٰذِهِ شَجَرَةٌ كَبِيرَةٌ.', fr: 'Voici un grand arbre.' },
        { emoji: '🌳🐦', text: 'عَلَى الشَّجَرَةِ عُصْفُورٌ أَزْرَقُ.', fr: 'Sur l’arbre, il y a un oiseau bleu.' },
        { emoji: '🐦🎶', text: 'الْعُصْفُورُ يُغَنِّي.', fr: 'L’oiseau chante.' },
        { emoji: '🐦☁️', text: 'ثُمَّ يَطِيرُ الْعُصْفُورُ إِلَى السَّمَاءِ.', fr: 'Puis l’oiseau s’envole vers le ciel.' }
      ],
      questions: [
        { text: 'مَا لَوْنُ الْعُصْفُورِ؟', fr: 'De quelle couleur est l’oiseau ?',
          options: [{ hex: '#1e88e5', word: 'أَزْرَق' }, { hex: '#fdd835', word: 'أَصْفَر' }, { hex: '#e53935', word: 'أَحْمَر' }] },
        { text: 'أَيْنَ الْعُصْفُورُ؟', fr: 'Où est l’oiseau ?',
          options: [{ emoji: '🌳', word: 'عَلَى الشَّجَرَةِ' }, { emoji: '🏠', word: 'فِي الْبَيْتِ' }, { emoji: '🌊', word: 'فِي الْبَحْرِ' }] }
      ]
    },
    {
      id: 'story-garden', title: 'فِي الْحَدِيقَةِ', emoji: '🌸', color: '#2bb673', fr: 'Dans le jardin',
      pages: [
        { emoji: '👧', text: 'هٰذِهِ مَرْيَمُ.', fr: 'Voici Maryam.' },
        { emoji: '👧🌳', text: 'مَرْيَمُ فِي الْحَدِيقَةِ.', fr: 'Maryam est dans le jardin.' },
        { emoji: '🌼🌹🌸', text: 'فِي الْحَدِيقَةِ زُهُورٌ كَثِيرَةٌ.', fr: 'Dans le jardin, il y a beaucoup de fleurs.' },
        { emoji: '🐝🌼', text: 'تَرَى مَرْيَمُ نَحْلَةً عَلَى زَهْرَةٍ.', fr: 'Maryam voit une abeille sur une fleur.' },
        { emoji: '😊', text: 'مَرْيَمُ سَعِيدَةٌ.', fr: 'Maryam est contente.' }
      ],
      questions: [
        { text: 'مَاذَا رَأَتْ مَرْيَمُ؟', fr: 'Qu’a vu Maryam ?',
          options: [{ emoji: '🐝', word: 'نَحْلَة' }, { emoji: '🐶', word: 'كَلْب' }, { emoji: '🐄', word: 'بَقَرَة' }] },
        { text: 'أَيْنَ مَرْيَمُ؟', fr: 'Où est Maryam ?',
          options: [{ emoji: '🌸', word: 'فِي الْحَدِيقَةِ' }, { emoji: '🏫', word: 'فِي الْمَدْرَسَةِ' }, { emoji: '🏠', word: 'فِي الْبَيْتِ' }] }
      ]
    }
  ];

  /* Enregistrements audio facultatifs : clé -> chemin d'un fichier (ex. 'audio/ba.mp3').
     Quand un fichier existe pour une clé, il est joué à la place de la voix du navigateur.
     Clés : l'id d'une lettre (son nom) et 'word-' + id (son mot d'exemple) ;
     l'id d'une couleur, d'une chose ou d'une phrase (ex. 'color-red', 'obj-book', 'sent-cat'). */
  var AUDIO = {};

  /* Autres phrases prononcées par l'appli, enregistrées elles aussi par tools/make-voice.py. */
  var VOICE_EXTRA = ['مُمْتَاز', 'أَحْسَنْت', 'مَرْحَبًا، أَنَا أَتَعَلَّمُ الْعَرَبِيَّة',
    'قِصَصٌ قَصِيرَةٌ', 'اِنْتَهَى الْوَقْتُ'];

  /* Tous les textes que l'appli prononce : chacun a son enregistrement (tools/make-voice.py). */
  function spokenTexts() {
    var t = [];
    LETTERS.forEach(function (l) { t.push(l.name, l.word); });
    COLORS.forEach(function (c) { t.push(c.name, c.example); });
    OBJECTS.forEach(function (o) { t.push(o.word); });
    SENTENCES.forEach(function (s) { t.push(s.text); t.push.apply(t, sentenceWords(s)); });
    LEVELS.forEach(function (l) { t.push(l.title); });
    STORIES.forEach(function (st) {
      t.push(st.title);
      st.pages.forEach(function (p) { t.push(p.text); });
      st.questions.forEach(function (q) {
        t.push(q.text);
        q.options.forEach(function (o) { t.push(o.word); });
      });
    });
    t.push.apply(t, VOICE_EXTRA);
    return t.filter(function (x, i) { return t.indexOf(x) === i; });
  }

  var api = {
    AVATARS: AVATARS, LEVELS: LEVELS, LETTERS: LETTERS, GAMES: GAMES,
    COLORS: COLORS, OBJECT_GROUPS: OBJECT_GROUPS, OBJECTS: OBJECTS, SENTENCES: SENTENCES,
    STORIES: STORIES, CHALLENGE: CHALLENGE,
    AUDIO: AUDIO, VOICE: {}, VOICE_EXTRA: VOICE_EXTRA, letterForms: letterForms, sentenceWords: sentenceWords,
    spokenTexts: spokenTexts
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.T3allamData = api;
})(this);
