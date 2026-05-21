/**
 * @file Koopa.js
 * @description Création et IA du Koopa Troopa.
 *   Gère les états walk / shell / shell_slide.
 * @dependencies Constants
 */
import { KOOPA_SPEED, SHELL_SPEED, KOOPA_W, KOOPA_H } from '../../src/utils/Constants.js';

/**
 * Crée un Koopa dans le monde ECS.
 * @param {import('../../engine/ecs.js').World} world
 * @param {number} x             Position X initiale
 * @param {number} y             Position Y initiale
 * @param {number} patrolLeft    Limite gauche de patrouille
 * @param {number} patrolRight   Limite droite de patrouille
 * @returns {import('../../engine/ecs.js').Entity}
 */
export function createKoopa(world, x, y, patrolLeft, patrolRight) {
  return world.createEntity()
    .add('position', { x, y })
    .add('velocity', { x: -KOOPA_SPEED, y: 0 })
    .add('bounds',   { w: KOOPA_W, h: KOOPA_H })
    .add('gravity',  { value: 0.6 })
    .add('koopa',    {
      state:       'walk',   // 'walk' | 'shell' | 'shell_slide'
      direction:   -1,
      speed:       KOOPA_SPEED,
      patrolLeft,
      patrolRight,
      grounded:    false,
    });
}

/**
 * Gère la patrouille et l'état de la carapace du Koopa.
 * Le rebond sur mur (direction flip) est géré par movementSystem.
 * @param {import('../../engine/ecs.js').World} world
 */
export function koopaAISystem(world) {
  for (const entity of world.query('koopa', 'position', 'velocity', 'bounds')) {
    const koopa  = entity.get('koopa');
    const pos    = entity.get('position');
    const vel    = entity.get('velocity');
    const bounds = entity.get('bounds');

    if (koopa.state === 'shell') {
      vel.x = 0;
      continue;
    }

    if (koopa.state === 'shell_slide') {
      vel.x = koopa.direction * SHELL_SPEED;
      continue;
    }

    if (pos.x <= koopa.patrolLeft && koopa.direction === -1) {
      koopa.direction = 1;
    } else if (pos.x + bounds.w >= koopa.patrolRight && koopa.direction === 1) {
      koopa.direction = -1;
    }

    vel.x = koopa.direction * koopa.speed;
  }
}
