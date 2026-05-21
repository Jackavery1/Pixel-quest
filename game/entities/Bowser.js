/**
 * @file Bowser.js
 * @description Boss Bowser — création, IA et système de projectiles.
 *   Phase 1 (HP 10→6) : vx=1.5, 1 boule/100f, saut/200f.
 *   Phase 2 (HP 5→1) : vx=2.8, 2 boules/55f, saut/100f.
 *   Seule vulnérabilité : saut sur la tête (vy>0, collision par le dessus).
 */
import { GROUND_Y, BOSS_BRIDGE_Y, BOWSER_W, BOWSER_H } from '../../src/utils/Constants.js';

const BRIDGE_Y = BOSS_BRIDGE_Y;

const SPEED_1    = 1.5;
const SPEED_2    = 2.8;
const FIRE_INT_1 = 100;
const FIRE_INT_2 = 55;
const JUMP_INT_1 = 200;
const JUMP_INT_2 = 100;

function countFireballs(world) {
  let n = 0;
  for (const _ of world.query('fireball')) n++;
  return n;
}

function spawnFireball(world, x, y, vx, vy, groundLevel) {
  if (countFireballs(world) >= 4) return;
  world.createEntity()
    .add('position', { x, y })
    .add('velocity', { x: vx, y: vy })
    .add('bounds',   { w: 20, h: 20 })
    .add('gravity',  { value: 0.25 })
    .add('fireball', { bounceCount: 0, lifetime: 350, groundLevel: groundLevel ?? GROUND_Y });
}

/**
 * Crée l'entité Bowser.
 */
export function createBowser(world, x, y, patrolLeft, patrolRight) {
  return world.createEntity()
    .add('position', { x, y })
    .add('velocity', { x: SPEED_1, y: 0 })
    .add('bounds',   { w: BOWSER_W, h: BOWSER_H })
    .add('gravity',  { value: 0.5 })
    .add('bowser',   {
      hp:          10,
      direction:   1,
      fireTimer:   FIRE_INT_1,
      jumpTimer:   JUMP_INT_1,
      hitTimer:    0,
      patrolLeft,
      patrolRight,
      grounded:    false,
      fallMode:    false,
      rotation:    0,
    });
}

/**
 * Système IA de Bowser : patrouille, tirs ciblés, sauts, chute.
 * @param {import('../../engine/ecs.js').World} world
 * @param {object}  gs          gameState
 * @param {object|null} playerPos  Position Mario {x, y} pour ciblage
 */
export function bowserAISystem(world, gs, playerPos) {
  for (const entity of world.query('bowser', 'position', 'velocity', 'bounds')) {
    const bowser = entity.get('bowser');
    const pos    = entity.get('position');
    const vel    = entity.get('velocity');
    const bounds = entity.get('bounds');

    // ── Mode chute (axe touché ou HP=0) ───────────────────────────────────
    if (bowser.fallMode) {
      bowser.rotation = (bowser.rotation ?? 0) + 0.08;
      vel.y += 4;
      pos.y += vel.y;
      pos.x += vel.x;
      if (pos.y > GROUND_Y + 600) world.destroyEntity(entity.id);
      continue;
    }

    if (bowser.hitTimer > 0) bowser.hitTimer--;

    const phase  = bowser.hp > 5 ? 1 : 2;
    const speed  = phase === 1 ? SPEED_1 : SPEED_2;

    // ── Patrouille ─────────────────────────────────────────────────────────
    if (pos.x <= bowser.patrolLeft               && bowser.direction === -1) bowser.direction = 1;
    if (pos.x + bounds.w >= bowser.patrolRight   && bowser.direction ===  1) bowser.direction = -1;
    vel.x = bowser.direction * speed;

    // ── Tirs ciblés vers Mario ─────────────────────────────────────────────
    bowser.fireTimer--;
    if (bowser.fireTimer <= 0) {
      bowser.fireTimer = phase === 1 ? FIRE_INT_1 : FIRE_INT_2;

      const dx     = playerPos ? (playerPos.x - pos.x) : -1;
      const fireVx = dx > 0 ? 5 : -5;

      // Spawn à la hauteur de la bouche de Bowser, rebond sur le pont (BRIDGE_Y)
      spawnFireball(world, pos.x + bounds.w / 2, pos.y + 20, fireVx, -4, BRIDGE_Y);
      if (phase === 2) {
        spawnFireball(world, pos.x + bounds.w / 2, pos.y + 20, fireVx, -2, BRIDGE_Y);
      }
    }

    // ── Sauts (seulement quand grounded) ───────────────────────────────────
    bowser.jumpTimer--;
    if (bowser.jumpTimer <= 0 && bowser.grounded) {
      bowser.jumpTimer = phase === 1 ? JUMP_INT_1 : JUMP_INT_2;
      vel.y = -14;
    }
  }
}

/**
 * Système de déplacement des boules de feu avec rebonds sur le bon niveau de sol.
 */
export function fireballSystem(world) {
  for (const entity of world.query('fireball', 'position', 'velocity')) {
    const fb  = entity.get('fireball');
    const pos = entity.get('position');
    const vel = entity.get('velocity');

    vel.y += 0.25;
    pos.x += vel.x;
    pos.y += vel.y;
    fb.lifetime--;

    const gl = fb.groundLevel ?? GROUND_Y;

    if (pos.y + 10 >= gl && vel.y > 0 && fb.bounceCount < 2) {
      vel.y *= -0.65;
      pos.y  = gl - 10;
      fb.bounceCount++;
    }

    // Disparaît dans la lave si elle descend sous le pont sans avoir rebondi
    if (pos.y > gl + 10) {
      world.destroyEntity(entity.id);
      continue;
    }

    if (fb.lifetime <= 0 || pos.x < -300 || pos.x > 12000) {
      world.destroyEntity(entity.id);
    }
  }
}
