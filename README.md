# Les Lanternes d'Auralis

Jeu de RPG d'action original jouable dans le navigateur. L'histoire, les personnages et les mécanique de jeu ont été créés pour ce projet ; il ne s'agit pas d'un clone de *Secret of Mana*.

## Contenu

- Exactement 15 salles reliées entre elles avec des transitions facilitées
- Un écran titre avec les difficultés Facile, Normal et Difficile
- Une histoire originale avec les villages d’Auralis et de Nacre, autour des trois lanternes
- Des ennemis, des dialogues, des personnages détaillés et un boss final
- Des textures HD 1K sous licence CC0
- Des sprites HD texturés pour le héros, les PNJ et les monstres
- Des commandes clavier, souris et tactiles pour iPad

## Lancer le jeu

Depuis la racine du projet :

```bash
python3 -m http.server 8000
```

Ouvre ensuite [http://localhost:8000](http://localhost:8000). Tu peux utiliser n'importe quel serveur de fichiers statiques.

## Commandes

- Déplacement : `WASD` ou flèches du clavier
- Attaque : `Espace` ou `J`
- Interaction : `E`
- Dialogue : `Espace`, `Entrée` ou bouton Continuer
- iPad et tactile : utilise les boutons à l'écran

Rallume les lanternes des salles 3, 6 et 9 pour ouvrir le passage vers les salles suivantes jusqu’au boss final en salle 15.

## Vérifications

Node.js est suffisant ; aucune dépendance n'est installée.

```bash
npm test
npm run check
```

## Textures et licences

Les textures proviennent d'ambientCG et sont publiées en CC0. Les sources et le lien de licence sont détaillés dans [ASSETS.md](ASSETS.md). Les personnages et les ennemis sont dessinés originalement dans le canvas.
