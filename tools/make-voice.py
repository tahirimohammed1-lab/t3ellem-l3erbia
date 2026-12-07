#!/usr/bin/env python3
"""Fabrique les fichiers audio de l'appli avec la voix arabe Piper « kareem ».

Usage : python3 tools/make-voice.py CHEMIN/ar_JO-kareem-medium.onnx
Besoins : pip install piper-tts, node et ffmpeg.
Le modèle : https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-ar_JO-kareem-medium.tar.bz2

Écrit audio/v-<empreinte>.mp3 pour chaque texte prononcé par l'appli, et js/voice.js
qui relie chaque texte à son fichier. Les textes déjà présents ne sont pas refaits.
"""
import hashlib, json, os, subprocess, sys, tempfile, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
model = sys.argv[1]

texts = json.loads(subprocess.check_output(['node', '-e', r'''
const d = require('./js/data.js');
const t = [];
d.LETTERS.forEach(l => t.push(l.name, l.word));
d.COLORS.forEach(c => t.push(c.name, c.example));
d.OBJECTS.forEach(o => t.push(o.word));
d.SENTENCES.forEach(s => t.push(s.text, ...d.sentenceWords(s)));
d.LEVELS.forEach(l => t.push(l.title));
t.push(...d.VOICE_EXTRA);
console.log(JSON.stringify([...new Set(t)]));
'''], cwd=ROOT))

from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig
voice = PiperVoice.load(model)
cfg = SynthesisConfig(length_scale=1.15)

os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
mapping = {}
for text in texts:
    name = 'audio/v-' + hashlib.sha1(text.encode()).hexdigest()[:10] + '.mp3'
    mapping[text] = name
    out = os.path.join(ROOT, name)
    if os.path.exists(out):
        continue
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        with wave.open(tmp.name, 'wb') as w:
            voice.synthesize_wav(text, w, syn_config=cfg)
        subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp.name,
                               '-af', 'adelay=80,apad=pad_dur=0.15', '-ac', '1', '-b:a', '48k', out])
    print(name, text)

with open(os.path.join(ROOT, 'js', 'voice.js'), 'w', encoding='utf-8') as f:
    f.write('/* Fichier fabriqué par tools/make-voice.py : texte prononcé -> enregistrement. Ne pas modifier à la main. */\n')
    f.write('(function (root) {\n  \'use strict\';\n  var VOICE = ' +
            json.dumps(mapping, ensure_ascii=False, indent=2).replace('\n', '\n  ') + ';\n')
    f.write('  if (typeof module !== \'undefined\' && module.exports) module.exports = VOICE;\n')
    f.write('  else root.T3allamData.VOICE = VOICE;\n})(this);\n')
print(len(mapping), 'textes')
