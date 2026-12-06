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

## Prononciation

Par défaut, l'appli utilise la meilleure voix arabe du navigateur (Chrome, Edge et Safari en proposent une ; sur un téléphone, il faut parfois l'installer dans les réglages de synthèse vocale). Si aucune voix arabe n'existe, un message l'indique sur l'écran des niveaux.

Pour une prononciation identique partout, on peut ajouter de vrais enregistrements : mettre les fichiers dans `audio/` et les déclarer dans `AUDIO` de `js/data.js`, par exemple `ba: 'audio/ba.mp3'` pour le nom de la lettre et `'word-ba': 'audio/word-ba.mp3'` pour son mot. Un fichier déclaré est joué à la place de la voix du navigateur.

Les autres niveaux affichent « قريبًا » et seront ajoutés ensuite.

## Organisation

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page unique |
| `css/style.css` | Styles (RTL, adaptés aux enfants) |
| `js/data.js` | Avatars, niveaux, les 28 lettres, jeux, enregistrements audio |
| `js/store.js` | Profils et progression (localStorage) |
| `js/speech.js` | Prononciation (enregistrements ou voix du navigateur) |
| `js/app.js` | Profils, niveaux, liste et fiches des lettres |
| `js/games.js` | Mini-jeux |
| `tests/` | Tests de `store.js` et `data.js` (`npm test`, Node 18+) |
