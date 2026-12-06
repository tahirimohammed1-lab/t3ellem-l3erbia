/* Contenu de l'appli. */
(function (root) {
  'use strict';

  var AVATARS = ['🐱', '🐶', '🐰', '🦁', '🐼', '🦊', '🐸', '🐵', '🐧', '🦋', '🐢', '🐬'];

  /* Chaque niveau s'ouvre quand le précédent a au moins une étoile. */
  var LEVELS = [
    { id: 'letters',   title: 'الحُرُوف',          subtitle: 'أ ب ت',          icon: '🔤', color: '#ff8a5c', ready: true },
    { id: 'colors',    title: 'الأَلْوَان',         subtitle: 'أَحْمَر، أَزْرَق', icon: '🎨', color: '#7c6cf2', ready: false },
    { id: 'objects',   title: 'أَسْمَاءُ الأَشْيَاء', subtitle: 'كِتَاب، قَلَم',   icon: '🧸', color: '#2bb673', ready: false },
    { id: 'sentences', title: 'جُمَلٌ بَسِيطَة',     subtitle: 'هٰذَا بَيْت',      icon: '💬', color: '#2f9be0', ready: false }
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

  /* Mini-jeux. */
  var GAMES = [
    { id: 'game-listen',  title: 'اِسْمَعْ وَاخْتَرْ',  subtitle: 'أَيْنَ الْحَرْف؟',     icon: '👂', color: '#ff8a5c' },
    { id: 'game-first',   title: 'الْحَرْفُ الْأَوَّل', subtitle: 'بِأَيِّ حَرْفٍ تَبْدَأ؟', icon: '🍎', color: '#2bb673' },
    { id: 'game-memory',  title: 'لُعْبَةُ الذَّاكِرَة',  subtitle: 'حَرْفٌ وَصُورَة',       icon: '🃏', color: '#7c6cf2' },
    { id: 'game-balloon', title: 'فَرْقِعِ الْبَالُونَات', subtitle: 'اُنْقُرِ الْحَرْف',    icon: '🎈', color: '#2f9be0' }
  ];

  /* Enregistrements audio facultatifs : clé -> chemin d'un fichier (ex. 'audio/ba.mp3').
     Quand un fichier existe pour une clé, il est joué à la place de la voix du navigateur.
     Clés : l'id d'une lettre (son nom) et 'word-' + id (son mot d'exemple). */
  var AUDIO = {};

  var api = {
    AVATARS: AVATARS, LEVELS: LEVELS, LETTERS: LETTERS, GAMES: GAMES,
    AUDIO: AUDIO, letterForms: letterForms
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.T3allamData = api;
})(this);
