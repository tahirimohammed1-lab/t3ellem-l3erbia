#!/usr/bin/env python3
"""Fabrique les fichiers audio de l'appli avec une voix arabe Piper.

Usage : python3 tools/make-voice.py CHEMIN/voix.onnx
Besoins : pip install piper-tts, node et ffmpeg.
Voix utilisée (voir le README) : ar_JO-kareem-medium, depuis
https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-ar_JO-kareem-medium.tar.bz2

Le texte n'est plus confié à espeak-ng, qui lit mal le tashkil : tools/arabic_phonemes.py
le transforme en phonèmes en suivant le tashkil écrit dans js/data.js.

Écrit audio/v-<empreinte>.mp3 pour chaque texte prononcé par l'appli, et js/voice.js
qui relie chaque texte à son fichier. L'empreinte dépend de la voix et des phonèmes :
un texte dont la prononciation n'a pas changé n'est pas refait, et les anciens fichiers
qui ne servent plus sont supprimés.
"""
import hashlib, json, os, subprocess, sys, tempfile, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from arabic_phonemes import phonemize  # noqa: E402

LENGTH_SCALE = 1.15   # un peu plus lent que la normale, pour les enfants
NOISE_SCALE = 0.5     # voix plus posée et plus régulière que le réglage par défaut (0.667)
NOISE_W = 0.6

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

# Certaines voix (exportées par phoonnx) ont un fichier de réglages un peu différent : on l'adapte.
with open(model + '.json', encoding='utf-8') as f:
    conf = json.load(f)
conf.setdefault('espeak', {'voice': 'ar'})
conf['phoneme_id_map'] = {k: (v if isinstance(v, list) else [v]) for k, v in conf['phoneme_id_map'].items()}
with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8') as tmpconf:
    json.dump(conf, tmpconf, ensure_ascii=False)
voice = PiperVoice.load(model, config_path=tmpconf.name)
os.unlink(tmpconf.name)
cfg = SynthesisConfig(length_scale=LENGTH_SCALE, noise_scale=NOISE_SCALE, noise_w_scale=NOISE_W)
known = set(conf['phoneme_id_map'])
settings = '%s|%s|%s|%s' % (os.path.basename(model), LENGTH_SCALE, NOISE_SCALE, NOISE_W)

os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
mapping = {}
for text in texts:
    phonemes = phonemize(text)
    unknown = set(phonemes) - known - {' '}
    if unknown:
        sys.exit('Phonèmes inconnus de la voix pour %s : %s' % (text, ' '.join(sorted(unknown))))
    key = settings + '|' + phonemes
    name = 'audio/v-' + hashlib.sha1(key.encode()).hexdigest()[:10] + '.mp3'
    mapping[text] = name
    out = os.path.join(ROOT, name)
    if os.path.exists(out):
        continue
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        with wave.open(tmp.name, 'wb') as w:
            voice.synthesize_wav('[[ ' + phonemes + ' ]]', w, syn_config=cfg)
        subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp.name,
                               '-af', 'adelay=80,apad=pad_dur=0.15', '-ac', '1', '-b:a', '48k', out])
    print(name, text, '/', phonemes)

used = set(os.path.basename(p) for p in mapping.values())
for old in os.listdir(os.path.join(ROOT, 'audio')):
    if old.startswith('v-') and old.endswith('.mp3') and old not in used:
        os.remove(os.path.join(ROOT, 'audio', old))

with open(os.path.join(ROOT, 'js', 'voice.js'), 'w', encoding='utf-8') as f:
    f.write('/* Fichier fabriqué par tools/make-voice.py : texte prononcé -> enregistrement. Ne pas modifier à la main. */\n')
    f.write('(function (root) {\n  \'use strict\';\n  var VOICE = ' +
            json.dumps(mapping, ensure_ascii=False, indent=2).replace('\n', '\n  ') + ';\n')
    f.write('  if (typeof module !== \'undefined\' && module.exports) module.exports = VOICE;\n')
    f.write('  else root.T3allamData.VOICE = VOICE;\n})(this);\n')
print(len(mapping), 'textes')
