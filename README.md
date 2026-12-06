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
- Exemple jouable dans « الحروف » : trouver la bonne lettre parmi trois (5 lettres), avec prononciation par la synthèse vocale du navigateur quand une voix arabe est disponible. 0 erreur = 3 étoiles, 1 à 2 erreurs = 2 étoiles, sinon 1.

Les autres niveaux affichent « قريبًا » et seront ajoutés ensuite.

## Organisation

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page unique |
| `css/style.css` | Styles (RTL, adaptés aux enfants) |
| `js/data.js` | Avatars, liste des niveaux, contenu des lettres |
| `js/store.js` | Profils et progression (localStorage) |
| `js/app.js` | Écrans et mini-jeu |
| `tests/` | Tests de `store.js` (`npm test`, Node 18+) |
