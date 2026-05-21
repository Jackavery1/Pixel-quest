/**
 * @file Player.js
 * @description Création et contrôle du joueur (entité ECS).
 *   Contient la factory createPlayer et le système playerControlSystem.
 * @dependencies Constants, World (via ECS)
 */
import {
  PLAYER_MAX_SPEED,
  PLAYER_ACCEL,
  PLAYER_FRICTION_G,
  PLAYER_FRICTION_A,
  JUMP_VEL,
  JUMP_CUT_GRAV,
  MARIO_W,
  MARIO_SMALL_H,
  COYOTE_FRAMES,
  JUMP_BUFFER_FRAMES,
} from '../../src/utils/Constants.js';

/**
 * Crée l'entité joueur dans le monde ECS.
 * @param {import('../../engine/ecs.js').World} world
 * @param {number} x  Position X de départ (px monde)
 * @param {number} y  Position Y de départ (px monde)
 * @returns {import('../../engine/ecs.js').Entity}
 */
export function createPlayer(world, x, y) {
  return world.createEntity()
    .add('position', { x, y })
    .add('velocity', { x: 0, y: 0 })
    .add('bounds',   { w: MARIO_W, h: MARIO_SMALL_H })
    .add('gravity',  { value: 0.6 })
    .add('player',   {
      // Mouvement
      grounded:        false,
      jumping:         false,
      wasGrounded:     false,
      // Squash & stretch
      squashX:         1,
      squashY:         1,
      squashTimer:     0,
      // Timers d'état
      starTimer:       0,
      invincibleTimer: 0,
      transformTimer:  0,
      // États
      state:           'SMALL',
      dying:           false,
      deathTimer:      0,
      deathBoundsRemoved: false,
      // Drapeau
      climbing:        false,
      climbStartY:     0,
      climbX:          0,
      // Coyote time & jump buffer
      coyoteTimer:     0,
      jumpBufferTimer: 0,
      // Animation
      idleTimer:       0,
      skidding:        false,
      facing:          1,
    });
}

/**
 * Lit les inputs et met à jour la vélocité du joueur.
 * Gère également coyote time, jump buffer, skid et idle timer.
 * @param {import('../../engine/ecs.js').World} world
 * @param {import('../../engine/input.js').InputManager} input
 */
export function playerControlSystem(world, input) {
  for (const entity of world.query('player', 'velocity')) {
    const player = entity.get('player');
    const vel    = entity.get('velocity');

    if (player.climbing || player.dying) continue;

    const left     = input.isDown('ArrowLeft')  || input.isDown('KeyA');
    const right    = input.isDown('ArrowRight') || input.isDown('KeyD');
    const jumpTap  = input.isJustPressed('ArrowUp') || input.isJustPressed('Space') || input.isJustPressed('KeyW');
    const holdJump = input.isDown('ArrowUp')    || input.isDown('Space')  || input.isDown('KeyW');

    if (left)  vel.x = Math.max(vel.x - PLAYER_ACCEL, -PLAYER_MAX_SPEED);
    if (right) vel.x = Math.min(vel.x + PLAYER_ACCEL,  PLAYER_MAX_SPEED);

    if (!left && !right) {
      vel.x *= player.grounded ? PLAYER_FRICTION_G : PLAYER_FRICTION_A;
      if (Math.abs(vel.x) < 0.1) vel.x = 0;
    }

    player.skidding = Math.abs(vel.x) > 2 &&
      ((vel.x > 0 && left) || (vel.x < 0 && right));

    // Jump buffer
    if (jumpTap) player.jumpBufferTimer = JUMP_BUFFER_FRAMES;

    // Coyote time + grounded
    const canJump = player.grounded || player.coyoteTimer > 0;

    if (player.jumpBufferTimer > 0 && canJump) {
      vel.y                  = JUMP_VEL;
      player.grounded        = false;
      player.jumping         = true;
      player.coyoteTimer     = 0;
      player.jumpBufferTimer = 0;
    }

    if (player.jumpBufferTimer > 0) player.jumpBufferTimer--;

    if (player.jumping && !holdJump && vel.y < 0) vel.y += JUMP_CUT_GRAV;
    if (player.grounded || vel.y >= 0) player.jumping = false;

    if (Math.abs(vel.x) < 0.1 && player.grounded) {
      player.idleTimer++;
    } else {
      player.idleTimer = 0;
    }
  }
}
