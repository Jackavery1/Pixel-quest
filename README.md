# Pixel Quest

Démo de plateforme 2D dans le navigateur : moteur léger **ECS** (Entity–Component–System), physique **AABB**, rendu **Canvas 2D** procédural, audio Web Audio. Aucune dépendance npm — uniquement des modules ES natifs.

## Aperçu

- Plusieurs niveaux et une arène boss, écran titre et sélection de niveaux avec progression sauvegardée (`localStorage`).
- Inspiré visuellement des jeux de plateforme 8 bits ; le code et les assets graphiques restent originaux (démo pédagogique).

## Lancer le jeu

Les modules ES ne se chargent pas correctement en ouvrant `index.html` en `file://`. Il faut servir le dossier du projet via HTTP, par exemple :

```bash
# Python 3
python -m http.server 8080
```

Puis ouvrir [http://localhost:8080](http://localhost:8080) dans le navigateur.

Sous **PowerShell** (Windows), enchaîner avec `;` plutôt que `&&` :  
`cd chemin\vers\web-game-engine; python -m http.server 8080`

Sous **Visual Studio Code** / **Cursor**, l’extension « Live Server » (ou équivalent) donne le même résultat.

## Contrôles (clavier)

| Action | Touches |
|--------|---------|
| Déplacer | `←` `→` ou `A` `D` |
| Sauter | `↑`, `Espace` ou `W` |
| Pause | `P` ou `Échap` |
| Depuis la pause, retour à la sélection de niveaux | `M` |
| Écran titre → sélection de niveaux | `Entrée` ou `M` |
| God mode (invincibilité, vies) | `G` |
| Niveau suivant / précédent (hors arène boss) | `]` / `[` |

## Architecture du dépôt

| Chemin | Rôle |
|--------|------|
| `index.html` | Page unique, canvas et police *Press Start 2P* |
| `main.js` | Entrée : `Game` + rapport d’audit console |
| `src/core/Game.js` | Boucle de jeu, états (titre, sélection, jeu, pause, victoire), orchestration des systèmes |
| `engine/ecs.js` | `World`, `Entity`, requêtes par composants |
| `engine/physics.js` | Systèmes : gravité, collisions, ennemis, blocs, drapeau, etc. |
| `engine/renderer.js` | Dessin (fond, entités, HUD, overlays) |
| `engine/input.js` | Clavier / souris |
| `engine/camera.js` | Viewport, suivi, zoom |
| `engine/audio.js` | Sons et musique procédurale |
| `game/entities/` | Comportements et fabriques (joueur, Goomba, Koopa, etc.) |
| `game/levels/` | Données et construction de niveaux |
| `src/levels/` | Données des niveaux additionnels |
| `src/screens/` | Écrans titre et sélection |
| `src/utils/Constants.js` | Constantes (dimensions, physique, couleurs) |

La boucle principale enchaîne mise à jour et rendu à chaque frame (`requestAnimationFrame` dans `Game`).

## Technologies

- JavaScript (ES modules), HTML5, Canvas 2D, Web Audio API.
- Police : [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) (Google Fonts, chargement dans `index.html`).

## Licence

Le fichier [LICENSE](LICENSE) applique la licence MIT au dépôt. Adaptez la ligne de copyright si besoin.
