/**
 * @file PiranhaPlant.js
 * @description Création et cycle d'animation de la Piranha Plant.
 *   La plante émerge des tuyaux selon un cycle de 4 phases.
 * @dependencies Constants
 */
import {
  PIRANHA_RISE,
  PIRANHA_TOP,
  PIRANHA_FALL,
  PIRANHA_BOT,
  PIRANHA_SAFE,
} from '../../src/utils/Constants.js';

const PHASE_DURATIONS = {
  paused_bottom: PIRANHA_BOT,
  rising:        PIRANHA_RISE,
  paused_top:    PIRANHA_TOP,
  falling:       PIRANHA_FALL,
};
const PHASE_ORDER = ['paused_bottom', 'rising', 'paused_top', 'falling'];

/**
 * Crée une Piranha Plant associée à un tuyau.
 * @param {import('../../engine/ecs.js').World} world
 * @param {number} pipeX      X monde du coin gauche du tuyau (px)
 * @param {number} pipeTopY   Y monde du bord supérieur du tuyau (px)
 * @param {number} maxExtend  Distance maximale d'extension hors du tuyau (px)
 * @returns {import('../../engine/ecs.js').Entity}
 */
export function createPiranhaPlant(world, pipeX, pipeTopY, maxExtend = 80) {
  return world.createEntity()
    .add('position', { x: pipeX + 18, y: pipeTopY })
    .add('piranha',  {
      pipeX,
      pipeTopY,
      maxExtend,
      phase:      'paused_bottom',
      phaseTimer: PIRANHA_BOT,
      extendY:    0,
    });
}

/**
 * Anime le cycle montée/pause/descente/pause de la Piranha Plant.
 * Ne sort pas si le joueur est à moins de PIRANHA_SAFE px du tuyau.
 * @param {import('../../engine/ecs.js').World} world
 */
export function piranhaSystem(world) {
  const players = world.query('player', 'position', 'bounds');

  for (const entity of world.query('piranha', 'position')) {
    const plant = entity.get('piranha');
    const pos   = entity.get('position');

    let marioNear = false;
    for (const pe of players) {
      const pPos    = pe.get('position');
      const pBounds = pe.get('bounds');
      const dx = (pPos.x + pBounds.w / 2) - (plant.pipeX + 24);
      if (Math.abs(dx) < PIRANHA_SAFE) { marioNear = true; break; }
    }
    if (marioNear && plant.phase === 'paused_bottom') continue;

    const dur      = PHASE_DURATIONS[plant.phase];
    const progress = dur > 0 ? 1 - plant.phaseTimer / dur : 1;

    if      (plant.phase === 'rising')     plant.extendY = progress * plant.maxExtend;
    else if (plant.phase === 'falling')    plant.extendY = (1 - progress) * plant.maxExtend;
    else if (plant.phase === 'paused_top') plant.extendY = plant.maxExtend;
    else                                   plant.extendY = 0;

    plant.phaseTimer--;
    if (plant.phaseTimer <= 0) {
      const idx   = PHASE_ORDER.indexOf(plant.phase);
      plant.phase = PHASE_ORDER[(idx + 1) % 4];
      plant.phaseTimer = PHASE_DURATIONS[plant.phase];
    }

    pos.y = plant.pipeTopY - plant.extendY;
  }
}
