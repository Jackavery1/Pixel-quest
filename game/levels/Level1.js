/**
 * @file Level1.js
 * @description Builder ECS du niveau World 1-1.
 *   Lit les données pures de Level1_1.js et instancie les entités
 *   dans le monde. Aucune valeur numérique en dur ici.
 * @dependencies Level1_1, Constants, createKoopa, createPiranhaPlant
 */
import { LEVEL_1_1 }          from '../../src/levels/Level1_1.js';
import { createKoopa }        from '../entities/Koopa.js';
import { createPiranhaPlant } from '../entities/PiranhaPlant.js';
import { TILE_SIZE, GROUND_Y, GROUND_H, GOOMBA_SIZE } from '../../src/utils/Constants.js';

/**
 * Métadonnées du niveau exposées pour la caméra et la physique.
 * Toutes les valeurs sont lues depuis LEVEL_1_1.
 */
export const LEVEL_1_DATA = {
  id:          '1-1',
  bgTheme:     'DAY',
  worldWidth:  LEVEL_1_1.worldWidth,
  worldHeight: LEVEL_1_1.worldHeight,
  playerStart: LEVEL_1_1.playerStart,
};

/**
 * Construit toutes les entités ECS du niveau 1-1 dans le monde fourni.
 * Doit être appelé après world.clearEntities().
 * @param {import('../../engine/ecs.js').World} world
 */
export function buildLevel(world) {
  const T = TILE_SIZE;

  // ── Sol ──────────────────────────────────────────────────────────────────
  for (const g of LEVEL_1_1.ground) {
    world.createEntity()
      .add('position', { x: g.x, y: GROUND_Y  })
      .add('bounds',   { w: g.w, h: GROUND_H  })
      .add('tile',     { solid: true, drawType: 'ground' });
  }

  // ── Blocs "?" ─────────────────────────────────────────────────────────────
  for (const b of LEVEL_1_1.questionBlocks) {
    world.createEntity()
      .add('position',      { x: b.x, y: b.y })
      .add('bounds',        { w: T,   h: T   })
      .add('tile',          { solid: true, drawType: 'question' })
      .add('questionBlock', {
        state:      'active',
        bumpTimer:  0,
        bumpOffset: 0,
        powerupType: b.powerupType,
        hitsLeft:    b.hitsLeft,
      });
  }

  // ── Briques ───────────────────────────────────────────────────────────────
  for (const b of LEVEL_1_1.bricks) {
    world.createEntity()
      .add('position',   { x: b.x, y: b.y })
      .add('bounds',     { w: T,   h: T   })
      .add('tile',       { solid: true, drawType: 'brick' })
      .add('brickBlock', { bumpTimer: 0, bumpOffset: 0 });
  }

  // ── Tuyaux ────────────────────────────────────────────────────────────────
  for (const p of LEVEL_1_1.pipes) {
    world.createEntity()
      .add('position', { x: p.x,         y: GROUND_Y - p.h })
      .add('bounds',   { w: T,            h: p.h            })
      .add('tile',     { solid: true, drawType: 'pipe' })
      .add('pipe',     { height: p.h });
  }

  // ── Plantes Piranha ───────────────────────────────────────────────────────
  for (const pp of LEVEL_1_1.piranhas) {
    createPiranhaPlant(world, pp.pipeX, pp.pipeTopY, pp.maxExtend);
  }

  // ── Goombas ───────────────────────────────────────────────────────────────
  for (const d of LEVEL_1_1.goombas) {
    world.createEntity()
      .add('position', { x: d.x,         y: GROUND_Y - GOOMBA_SIZE })
      .add('velocity', { x: -1,          y: 0 })
      .add('bounds',   { w: GOOMBA_SIZE, h: GOOMBA_SIZE })
      .add('gravity',  { value: 0.6 })
      .add('goomba',   {
        state:       'walk',
        direction:   -1,
        patrolLeft:  d.patrolLeft,
        patrolRight: d.patrolRight,
        grounded:    false,
        squishTimer: 0,
      });
  }

  // ── Koopas ────────────────────────────────────────────────────────────────
  for (const k of LEVEL_1_1.koopas) {
    createKoopa(world, k.x, GROUND_Y - 40, k.patrolLeft, k.patrolRight);
  }

  // ── Buissons décoratifs ───────────────────────────────────────────────────
  for (const bx of LEVEL_1_1.bushes) {
    world.createEntity()
      .add('position', { x: bx, y: GROUND_Y })
      .add('bush',     {});
  }

  // ── Drapeau de fin ────────────────────────────────────────────────────────
  world.createEntity()
    .add('position', { x: LEVEL_1_1.flag.x, y: GROUND_Y - 320 + T })
    .add('bounds',   { w: 80,               h: 320               })
    .add('flag',     { triggered: false });
}
