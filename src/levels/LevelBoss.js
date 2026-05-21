/**
 * @file LevelBoss.js
 * @description Données pures du niveau BOSS (Antre de Bowser).
 *   Arène 1920×1080 statique (pas de scroll, caméra fixe à zoom=1.0).
 *   Inspiré du 8-4 NES : pont au-dessus de la lave, Bowser au centre.
 */
import {
  GROUND_Y,
  TILE_SIZE as T,
  MARIO_SMALL_H,
  BOWSER_H,
  BOSS_BRIDGE_Y,
  HUD_H,
} from '../utils/Constants.js';

const GY        = GROUND_Y;
const BRIDGE_Y  = BOSS_BRIDGE_Y;
const PLAT_Y    = GY - 240;       // 680 — plateformes latérales
const CEIL_Y    = HUD_H;
const WALL_TOP  = CEIL_Y + T;     // 100 — pied du plafond

export const LEVEL_BOSS = {
  id:          'BOSS',
  worldWidth:  1920,
  worldHeight: 1080,
  bgTheme:     'CASTLE',
  bossArena:   true,
  // x=250 : premier tile de pont à x=200, Mario atterrit dessus dès le premier frame
  playerStart: { x: 250, y: BRIDGE_Y - MARIO_SMALL_H },

  ground:         [],
  questionBlocks: [],
  bricks:         [],
  pipes:          [],
  bushes:         [],
  lava:           [],

  /**
   * Tuiles structurelles avec position explicite.
   * Chaque entrée {x, y, w, h, drawType} est créée par LevelBuilder.
   */
  tiles: [
    // ── Plafond (40 blocs × 48px = 1920px) ───────────────────────────────
    ...Array.from({ length: 40 }, (_, i) => ({
      x: i * T, y: CEIL_Y, w: T, h: T, drawType: 'ground_castle',
    })),

    // ── Mur gauche (15 blocs) ─────────────────────────────────────────────
    ...Array.from({ length: 15 }, (_, i) => ({
      x: 0, y: WALL_TOP + i * T, w: T, h: T, drawType: 'ground_castle',
    })),

    // ── Mur droit (15 blocs, x=1872) ─────────────────────────────────────
    ...Array.from({ length: 15 }, (_, i) => ({
      x: 1920 - T, y: WALL_TOP + i * T, w: T, h: T, drawType: 'ground_castle',
    })),

    // ── Pont principal (25 blocs × 48px = 1200px, x=200→1400) ─────────────
    ...Array.from({ length: 25 }, (_, i) => ({
      x: 200 + i * T, y: BRIDGE_Y, w: T, h: T, drawType: 'bridge',
    })),

    // ── Plateforme gauche (4 blocs, x=48→240) ────────────────────────────
    ...Array.from({ length: 4 }, (_, i) => ({
      x: T + i * T, y: PLAT_Y, w: T, h: T, drawType: 'ground_castle',
    })),

    // ── Plateforme droite (4 blocs, x=1500→1692) ─────────────────────────
    ...Array.from({ length: 4 }, (_, i) => ({
      x: 1500 + i * T, y: PLAT_Y, w: T, h: T, drawType: 'ground_castle',
    })),
  ],

  enemies: [
    // x=780 centré sur le pont, y positionne les pieds de Bowser sur BRIDGE_Y
    { type: 'bowser', x: 780, y: BRIDGE_Y - BOWSER_H, pl: 300, pr: 1300 },
  ],

  // Hache de victoire à la fin du pont (accessible en sautant Bowser)
  axe: { x: 1380, y: BRIDGE_Y - 20 },
};
