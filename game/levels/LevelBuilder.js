/**
 * @file LevelBuilder.js
 * @description Parseur générique ECS. Transforme un objet de données pur
 *   en entités ECS. Supporte les tableaux tiles (position explicite),
 *   les overrides y/h/drawType dans ground[], et l'override y dans axe.
 */
import { createGoomba }       from '../entities/Goomba.js';
import { createKoopa }        from '../entities/Koopa.js';
import { createPiranhaPlant } from '../entities/PiranhaPlant.js';
import { createBowser }       from '../entities/Bowser.js';
import {
  TILE_SIZE as T,
  GROUND_Y,
  GROUND_H,
  GOOMBA_SIZE,
} from '../../src/utils/Constants.js';

const GROUND_DRAWTYPE = {
  DAY:         'ground',
  UNDERGROUND: 'ground_underground',
  CASTLE:      'ground_castle',
};

/**
 * Instancie toutes les entités ECS à partir d'un objet de données de niveau.
 * @param {import('../../engine/ecs.js').World} world
 * @param {object} levelData
 */
export function buildLevelFromData(world, levelData) {
  const drawType = GROUND_DRAWTYPE[levelData.bgTheme] ?? 'ground';

  // ── Tuiles de sol standard (drawType, y et h peuvent être surchargés) ───────
  for (const g of (levelData.ground ?? [])) {
    world.createEntity()
      .add('position', { x: g.x, y: g.y ?? GROUND_Y })
      .add('bounds',   { w: g.w, h: g.h ?? GROUND_H  })
      .add('tile',     { solid: true, drawType: g.drawType ?? drawType });
  }

  // ── Tuiles structurelles avec position explicite (arène boss, etc.) ──────────
  for (const t of (levelData.tiles ?? [])) {
    world.createEntity()
      .add('position', { x: t.x, y: t.y })
      .add('bounds',   { w: t.w, h: t.h })
      .add('tile',     { solid: true, drawType: t.drawType ?? drawType });
  }

  // ── Blocs "?" ───────────────────────────────────────────────────────────────
  for (const b of (levelData.questionBlocks ?? [])) {
    world.createEntity()
      .add('position',      { x: b.x, y: b.y })
      .add('bounds',        { w: T,   h: T   })
      .add('tile',          { solid: true, drawType: 'question' })
      .add('questionBlock', {
        state:       'active',
        bumpTimer:   0,
        bumpOffset:  0,
        powerupType: b.powerupType,
        hitsLeft:    b.hitsLeft,
      });
  }

  // ── Briques ─────────────────────────────────────────────────────────────────
  for (const b of (levelData.bricks ?? [])) {
    world.createEntity()
      .add('position',   { x: b.x, y: b.y })
      .add('bounds',     { w: T,   h: T   })
      .add('tile',       { solid: true, drawType: 'brick' })
      .add('brickBlock', { bumpTimer: 0, bumpOffset: 0 });
  }

  // ── Tuyaux ──────────────────────────────────────────────────────────────────
  for (const p of (levelData.pipes ?? [])) {
    world.createEntity()
      .add('position', { x: p.x,  y: GROUND_Y - p.h })
      .add('bounds',   { w: T,    h: p.h             })
      .add('tile',     { solid: true, drawType: 'pipe' })
      .add('pipe',     { height: p.h });
    if (p.hasPiranha) {
      createPiranhaPlant(world, p.x, GROUND_Y - p.h, 80);
    }
  }

  // ── Ennemis ─────────────────────────────────────────────────────────────────
  for (const e of (levelData.enemies ?? [])) {
    const pl = e.pl ?? (e.x - 200);
    const pr = e.pr ?? (e.x + 200);
    if (e.type === 'goomba') {
      createGoomba(world, e.x, GROUND_Y - GOOMBA_SIZE, pl, pr);
    } else if (e.type === 'koopa') {
      createKoopa(world, e.x, GROUND_Y - 40, pl, pr);
    } else if (e.type === 'bowser') {
      const bowserY = e.y !== undefined ? e.y : (GROUND_Y - 108);
      createBowser(world, e.x, bowserY, pl, pr);
    }
  }

  // ── Buissons ─────────────────────────────────────────────────────────────────
  for (const bx of (levelData.bushes ?? [])) {
    world.createEntity()
      .add('position', { x: bx,  y: GROUND_Y })
      .add('bush',     {});
  }

  // ── Lave ─────────────────────────────────────────────────────────────────────
  for (const l of (levelData.lava ?? [])) {
    world.createEntity()
      .add('position', { x: l.x,  y: GROUND_Y })
      .add('lava',     { w: l.w });
  }

  // ── Drapeau ──────────────────────────────────────────────────────────────────
  if (levelData.flag) {
    world.createEntity()
      .add('position', { x: levelData.flag.x, y: GROUND_Y - 320 + T })
      .add('bounds',   { w: 80,               h: 320               })
      .add('flag',     { triggered: false });
  }

  // ── Hache ────────────────────────────────────────────────────────────────────
  if (levelData.axe) {
    const axeY = levelData.axe.y ?? (GROUND_Y - 64);
    world.createEntity()
      .add('position', { x: levelData.axe.x, y: axeY })
      .add('bounds',   { w: 20,              h: 30   })
      .add('axe',      { triggered: false });
  }
}
