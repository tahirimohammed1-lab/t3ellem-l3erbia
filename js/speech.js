/* Prononciation : un enregistrement audio s'il existe, sinon la voix arabe du navigateur. */
(function () {
  'use strict';

  var Data = window.T3allamData;
  var synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  var voice = null;
  var voicesLoaded = false;
  var listeners = [];
  var current = null;

  /* On préfère une voix arabe de bonne qualité quand le système en propose plusieurs. */
  function score(v) {
    var s = 0;
    if (/^ar[-_]SA/i.test(v.lang)) s += 3;
    if (/google|majed|maged|hamed|tarik|laila|zariyah|naayf|hoda/i.test(v.name)) s += 2;
    if (v.localService) s += 1;
    return s;
  }

  function pickVoice() {
    if (!synth) return;
    var all = synth.getVoices();
    if (!all.length) return;
    voicesLoaded = true;
    var arabic = all.filter(function (v) { return /^ar/i.test(v.lang); });
    arabic.sort(function (a, b) { return score(b) - score(a); });
    voice = arabic[0] || null;
    listeners.forEach(function (fn) { fn(); });
  }

  if (synth) {
    pickVoice();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice);
    else synth.onvoiceschanged = pickVoice;
    /* Certains navigateurs ne signalent jamais le chargement : on considère la liste comme lue. */
    setTimeout(function () {
      if (!voicesLoaded) { voicesLoaded = true; listeners.forEach(function (fn) { fn(); }); }
    }, 1500);
  }

  function speak(text) {
    if (!synth) return;
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : 'ar-SA';
      if (voice) u.voice = voice;
      u.rate = 0.75;
      u.pitch = 1.1;
      synth.speak(u);
    } catch (e) { /* pas de son, on continue */ }
  }

  /* text : ce qu'il faut dire. key : clé facultative d'un enregistrement dans Data.AUDIO.
     Ordre : enregistrement de Data.AUDIO, puis voix enregistrée de Data.VOICE (js/voice.js),
     puis voix arabe du navigateur. */
  function fileFor(text, key) {
    return (key && Data.AUDIO[key]) || (Data.VOICE && Data.VOICE[text]) || null;
  }

  function say(text, key) {
    if (current) { current.pause(); current = null; }
    var file = fileFor(text, key);
    if (file) {
      if (synth) synth.cancel();
      current = new Audio(file);
      var p = current.play();
      if (p && p.catch) p.catch(function () { speak(text); });
      return;
    }
    speak(text);
  }

  window.T3allamSpeech = {
    say: say,
    /* true / false une fois les voix connues, null tant qu'on ne sait pas encore. */
    hasArabicVoice: function () {
      if (Object.keys(Data.AUDIO).length || (Data.VOICE && Object.keys(Data.VOICE).length)) return true;
      if (!synth) return false;
      return voicesLoaded ? !!voice : null;
    },
    onReady: function (fn) { listeners.push(fn); },
    /* Liste des voix vues par le navigateur, pour aider le parent à régler le son. */
    voices: function () {
      return synth ? synth.getVoices().map(function (v) { return v.name + ' (' + v.lang + ')'; }) : [];
    },
    test: function () { say('مَرْحَبًا، أَنَا أَتَعَلَّمُ الْعَرَبِيَّة'); }
  };
})();
