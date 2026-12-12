# تعلم العربية و لعب

Appli web simple pour apprendre l'arabe classique aux enfants : les lettres, les couleurs, les noms des objets et des phrases simples, organisés en niveaux. Chaque enfant crée son propre profil (prénom + avatar) et sa progression est sauvegardée sur l'appareil.

## Lancer l'appli

Aucune installation n'est nécessaire : c'est du HTML, CSS et JavaScript sans dépendance.

```sh
npm start          # ou : python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. On peut aussi publier le dépôt tel quel avec GitHub Pages.

## Ce qui existe

- Interface en arabe, de droite à gauche, avec de gros boutons pour les enfants.
- Profils : créer, choisir, supprimer un enfant. Tout est stocké dans le `localStorage` du navigateur.
- Écran des niveaux : الحروف، الألوان، أسماء الأشياء، جمل بسيطة. Un niveau s'ouvre quand le précédent a au moins une étoile.
- Niveau « الحروف » : la liste des 28 lettres, où l'enfant choisit celle qu'il veut apprendre. Chaque fiche montre la lettre, ses 4 formes (seule, au début, au milieu, à la fin) et un mot d'exemple avec son image. Un test « اختبر نفسك » donne les étoiles qui ouvrent le niveau suivant.
- Mini-jeux : « اسمع واختر » (écouter et trouver la lettre), « الحرف الأول » (trouver la première lettre d'une image), « لعبة الذاكرة » (associer lettre et image) et « فرقع البالونات » (toucher le ballon de la lettre demandée). Les jeux utilisent d'abord les lettres que l'enfant a déjà ouvertes. 0 erreur = 3 étoiles, 1 à 2 erreurs = 2 étoiles, sinon 1.
- Défi « تحدي الوقت » : 60 secondes pour répondre au plus de questions possible, mélangées entre lettres, couleurs, choses et phrases (on entend la question et on touche la bonne image). Une erreur ne coûte pas de point mais montre la bonne réponse. 5, 9 et 13 bonnes réponses donnent 1, 2 et 3 étoiles ; le meilleur score de chaque enfant est gardé. Durée et seuils : `CHALLENGE` dans `js/data.js`.
- Petites histoires « قصص قصيرة » : quatre courtes histoires illustrées, entièrement vocalisées, lues page par page avec le son (toucher l'image ou la phrase pour la réentendre). Une traduction française repliée aide le parent. À la fin, deux questions avec des images donnent les étoiles. Pour en ajouter une : `STORIES` dans `js/data.js` (la bonne réponse est la première option), puis refaire les sons.

## Prononciation

Chaque texte que l'appli prononce (lettres, mots, couleurs, choses, phrases et chaque mot des phrases) a un enregistrement dans `audio/`, fait avec la voix arabe libre Piper « kareem ». Le son marche donc partout, même sur un appareil sans voix arabe. `js/voice.js` relie chaque texte à son fichier.

Le texte arabe n'est pas lu par espeak-ng (le lecteur habituel de Piper), qui se trompe sur le tashkil : voyelles perdues avec la chadda (الشَّمْسُ), lettres solaires, alif de بِالْ, etc. `tools/arabic_phonemes.py` lit le tashkil tel qu'il est écrit dans `js/data.js` (règles de l'arabe classique : lettres solaires et lunaires, chadda, voyelles longues, tanwin, tâ' marbûta à la pause, liaison de l'article, accent) et donne directement les phonèmes à la voix. Il faut donc que chaque texte soit entièrement vocalisé. Pour voir ce qui sera prononcé : `python3 tools/arabic_phonemes.py "الشَّمْسُ صَفْرَاء"`.

Après avoir ajouté ou changé un texte dans `js/data.js`, refaire les enregistrements :

```sh
pip install piper-tts
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-ar_JO-kareem-medium.tar.bz2
tar xjf vits-piper-ar_JO-kareem-medium.tar.bz2
python3 tools/make-voice.py vits-piper-ar_JO-kareem-medium/ar_JO-kareem-medium.onnx
```

Un test (`npm test`) signale un texte sans enregistrement. Les règles de lecture ont leurs tests : `python3 -m unittest discover tests`.

On peut aussi remplacer un son par un vrai enregistrement (par exemple la voix d'un parent) : mettre le fichier dans `audio/` et le déclarer dans `AUDIO` de `js/data.js`, par exemple `ba: 'audio/ba.mp3'` pour le nom d'une lettre et `'word-ba': 'audio/word-ba.mp3'` pour son mot ; pour une couleur, une chose ou une phrase, son id (`'color-red'`, `'obj-book'`, `'sent-cat'`) et `'example-color-red'` pour la phrase d'exemple d'une couleur. Ces fichiers passent avant la voix enregistrée. S'il n'y a ni l'un ni l'autre, l'appli utilise la voix arabe du navigateur.

## Organisation

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page unique |
| `css/style.css` | Styles (RTL, adaptés aux enfants) |
| `js/data.js` | Avatars, niveaux, les 28 lettres, jeux, enregistrements audio |
| `js/store.js` | Profils et progression (localStorage) |
| `js/speech.js` | Prononciation (enregistrements ou voix du navigateur) |
| `js/voice.js`, `audio/` | Voix enregistrée, fabriquée par `tools/make-voice.py` |
| `tools/arabic_phonemes.py` | Lecture du tashkil en phonèmes pour la voix |
| `js/app.js` | Profils, niveaux, liste et fiches des lettres |
| `js/games.js` | Mini-jeux et défi chronométré |
| `js/stories.js` | Petites histoires et leurs questions |
| `tests/` | Tests de `store.js` et `data.js` (`npm test`, Node 18+) |
