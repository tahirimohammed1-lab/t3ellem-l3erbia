/* Contenu de l'appli. Les niveaux complets seront ajoutés au fur et à mesure. */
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

  /* Petit échantillon pour le niveau des lettres. */
  var LETTERS_SAMPLE = [
    { letter: 'أ', name: 'أَلِف', def: 'الْأَلِف', word: 'أَرْنَب', emoji: '🐰' },
    { letter: 'ب', name: 'بَاء', def: 'الْبَاء', word: 'بَطَّة', emoji: '🦆' },
    { letter: 'ت', name: 'تَاء', def: 'التَّاء', word: 'تُفَّاحَة', emoji: '🍎' },
    { letter: 'ث', name: 'ثَاء', def: 'الثَّاء', word: 'ثَعْلَب', emoji: '🦊' },
    { letter: 'ج', name: 'جِيم', def: 'الْجِيم', word: 'جَمَل', emoji: '🐪' }
  ];

  var api = { AVATARS: AVATARS, LEVELS: LEVELS, LETTERS_SAMPLE: LETTERS_SAMPLE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.T3allamData = api;
})(this);
