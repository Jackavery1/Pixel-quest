/**
 * @file Level1_1.js
 * @description Données pures du niveau World 1-1.
 *   Aucune logique, aucun appel de fonction — uniquement un objet JSON
 *   décrivant les entités à instancier. Le builder (game/levels/Level1.js)
 *   lit ces données pour créer les entités ECS.
 * @dependencies Constants
 */
import { GROUND_Y, TILE_SIZE as T } from '../utils/Constants.js';

const GY = GROUND_Y;

/**
 * Données complètes du niveau 1-1 en format JSON pur.
 * Chaque tableau contient des objets de définition d'entité.
 */
export const LEVEL_1_1 = {

  // ── Méta ───────────────────────────────────────────────────────────────────
  worldWidth:  6400,
  worldHeight: 1080,
  playerStart: { x: 96, y: GY - 32 },

  // ── Sol (avec fosse entre 3200 et 3380) ────────────────────────────────────
  ground: [
    { x: 0,    w: 3200 },
    { x: 3380, w: 3020 },
  ],

  // ── Blocs "?" ──────────────────────────────────────────────────────────────
  questionBlocks: [
    { x: 400,  y: GY - 3 * T, powerupType: 'coin'                    },
    { x: 700,  y: GY - 3 * T, powerupType: 'mushroom'                },
    { x: 1000, y: GY - 5 * T, powerupType: 'coin',    hitsLeft: 10  }, // Bloc multi-pièces
    { x: 1600, y: GY - 3 * T, powerupType: 'star'                    },
    { x: 2800, y: GY - 3 * T, powerupType: 'mushroom'                },
    { x: 3448, y: GY - 3 * T, powerupType: 'coin'                    },
  ],

  // ── Briques ────────────────────────────────────────────────────────────────
  bricks: [
    // Rangée autour du bloc "?" à x=700 (y = GY - 3 tiles)
    { x: 700 - 3 * T, y: GY - 3 * T },
    { x: 700 - 2 * T, y: GY - 3 * T },
    { x: 700 -     T, y: GY - 3 * T },
    { x: 700 +     T, y: GY - 3 * T },
    { x: 700 + 2 * T, y: GY - 3 * T },
    // Rangée x=1800 (4 briques)
    { x: 1800, y: GY - 3 * T },
    { x: 1848, y: GY - 3 * T },
    { x: 1896, y: GY - 3 * T },
    { x: 1944, y: GY - 3 * T },
    // 2 briques isolées plus hautes
    { x: 2200, y: GY - 4 * T },
    { x: 2248, y: GY - 4 * T },
    // Rangée x=3400 encadrant le bloc "?"
    { x: 3400,         y: GY - 3 * T },
    { x: 3448 + T,     y: GY - 3 * T },
    { x: 3496 + T,     y: GY - 3 * T },
  ],

  // ── Tuyaux ────────────────────────────────────────────────────────────────
  pipes: [
    { x: 900,  h: 2 * T },  // 2 tiles
    { x: 1400, h: 3 * T },  // 3 tiles — Piranha Plant
    { x: 2600, h: 2 * T },
    { x: 3800, h: 3 * T },
  ],

  // ── Plantes Piranha ───────────────────────────────────────────────────────
  piranhas: [
    { pipeX: 1400, pipeTopY: GY - 3 * T, maxExtend: 80 },
  ],

  // ── Goombas ───────────────────────────────────────────────────────────────
  goombas: [
    { x: 1100, patrolLeft: 900,  patrolRight: 1380 },
    { x: 1600, patrolLeft: 1480, patrolRight: 2000 },
    { x: 2800, patrolLeft: 2650, patrolRight: 3100 },
    { x: 2880, patrolLeft: 2650, patrolRight: 3100 },
    { x: 4200, patrolLeft: 4000, patrolRight: 4600 },
  ],

  // ── Koopas ────────────────────────────────────────────────────────────────
  koopas: [
    { x: 2000, patrolLeft: 1850, patrolRight: 2400 },
    { x: 4600, patrolLeft: 4400, patrolRight: 5000 },
  ],

  // ── Buissons décoratifs ───────────────────────────────────────────────────
  bushes: [300, 1100, 2000, 3100, 4500],

  // ── Drapeau ───────────────────────────────────────────────────────────────
  flag: { x: 5800 },
};
