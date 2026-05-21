/**
 * @file Goomba.js
 * @description Création et IA du Goomba (ennemi basique).
 * @dependencies Constants
 */
import { GOOMBA_SPEED, GOOMBA_SIZE } from '../../src/utils/Constants.js';

/**
 * Crée un Goomba dans le monde ECS.
 * @param {import('../../engine/ecs.js').World} world
 * @param {number} x             Position X initiale
 * @param {number} y             Position Y initiale (dessus du sprite)
 * @param {number} patrolLeft    Limite gauche de patrouille
 * @param {number} patrolRight   Limite droite de patrouille
 * @returns {import('../../engine/ecs.js').Entity}
 */
export function createGoomba(world, x, y, patrolLeft, patrolRight) {
  return world.createEntity()
    .add('position', { x, y })
    .add('velocity', { x: -GOOMBA_SPEED, y: 0 })
    .add('bounds',   { w: GOOMBA_SIZE, h: GOOMBA_SIZE })
    .add('gravity',  { value: 0.6 })
    .add('goomba',   {
      state:       'walk',
      direction:   -1,
      speed:       GOOMBA_SPEED,
      squishTimer: 0,
      patrolLeft,
      patrolRight,
      grounded:    false,
    });
}

/**
 * Gère la patrouille du Goomba et la minuterie d'écrasement.
 * Le demi-tour sur collision de mur est géré par movementSystem.
 * @param {import('../../engine/ecs.js').World} world
 */
export function goombaAISystem(world) {
  for (const entity of world.query('goomba', 'position', 'velocity', 'bounds')) {
    const goomba = entity.get('goomba');
    const pos    = entity.get('position');
    const vel    = entity.get('velocity');
    const bounds = entity.get('bounds');

    if (goomba.state === 'squish') {
      goomba.squishTimer--;
      vel.x = 0;
      if (goomba.squishTimer <= 0) world.destroyEntity(entity.id);
      continue;
    }

    if (pos.x <= goomba.patrolLeft && goomba.direction === -1) {
      goomba.direction = 1;
    } else if (pos.x + bounds.w >= goomba.patrolRight && goomba.direction === 1) {
      goomba.direction = -1;
    }

    vel.x = goomba.direction * goomba.speed;
  }
}
