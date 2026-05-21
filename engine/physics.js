/**
 * @file physics.js
 * @description Tous les systèmes de physique et d'interaction du jeu :
 *   gravité, mouvement/collision AABB, stomp, transformation, mort,
 *   blocs "?", briques, power-ups, pièces, particules, drapeau.
 * @dependencies Constants
 */
import { MAX_FALL, GROUND_Y as LEVEL_GROUND_Y, COYOTE_FRAMES } from '../src/utils/Constants.js';

// ─── Utilitaire AABB ─────────────────────────────────────────────────────────

export function overlap(posA, boundsA, posB, boundsB) {
  return (
    posA.x             < posB.x + boundsB.w &&
    posA.x + boundsA.w > posB.x             &&
    posA.y             < posB.y + boundsB.h &&
    posA.y + boundsA.h > posB.y
  );
}

// ─── Physique de base ─────────────────────────────────────────────────────────

export function gravitySystem(world) {
  for (const entity of world.query('velocity', 'gravity')) {
    const vel = entity.get('velocity');
    const g   = entity.get('gravity');
    vel.y = Math.min(vel.y + g.value, MAX_FALL);
  }
}

export function movementSystem(world) {
  const dynamics = world.query('position', 'velocity', 'bounds');
  const tiles    = world.query('tile', 'position', 'bounds');

  for (const entity of dynamics) {
    const pos    = entity.get('position');
    const vel    = entity.get('velocity');
    const bounds = entity.get('bounds');

    const player = entity.has('player') ? entity.get('player') : null;
    const goomba = entity.has('goomba') ? entity.get('goomba') : null;
    const koopa  = entity.has('koopa')  ? entity.get('koopa')  : null;
    const bowser = entity.has('bowser') ? entity.get('bowser') : null;

    if (player) player.grounded = false;
    if (goomba) goomba.grounded = false;
    if (koopa)  koopa.grounded  = false;
    if (bowser && !bowser.fallMode) bowser.grounded = false;

    // Passe Y
    pos.y += vel.y;
    for (const tile of tiles) {
      const tPos = tile.get('position'); const tB = tile.get('bounds');
      if (!overlap(pos, bounds, tPos, tB)) continue;
      if (vel.y >= 0) {
        pos.y = tPos.y - bounds.h; vel.y = 0;
        if (player) { player.grounded = true; player.coyoteTimer = COYOTE_FRAMES; }
        if (goomba) goomba.grounded = true;
        if (koopa)  koopa.grounded  = true;
        if (bowser) bowser.grounded = true;
      } else {
        pos.y = tPos.y + tB.h; vel.y = 0;
        if (player) player.jumping = false;
      }
    }

    // Passe X
    pos.x += vel.x;
    for (const tile of tiles) {
      const tPos = tile.get('position'); const tB = tile.get('bounds');
      if (!overlap(pos, bounds, tPos, tB)) continue;
      if (vel.x > 0) {
        pos.x = tPos.x - bounds.w; vel.x = 0;
        if (goomba) goomba.direction = -1;
        if (koopa)  koopa.direction  = -1;
      } else if (vel.x < 0) {
        pos.x = tPos.x + tB.w; vel.x = 0;
        if (goomba) goomba.direction = 1;
        if (koopa)  koopa.direction  = 1;
      }
    }
  }
}

// ─── Interactions ennemis ↔ joueur ────────────────────────────────────────────

/**
 * Stomp + dégâts Goomba / Koopa + Starman.
 * Doit tourner APRÈS movementSystem.
 */
export function stompSystem(world, gameState, audio) {
  const players = world.query('player', 'position', 'bounds', 'velocity');
  const goombas = world.query('goomba', 'position', 'bounds');
  const koopas  = world.query('koopa',  'position', 'bounds', 'velocity');

  for (const pe of players) {
    const pPos    = pe.get('position');
    const pBounds = pe.get('bounds');
    const pVel    = pe.get('velocity');
    const player  = pe.get('player');

    if (player.dying) continue;

    // ── Goombas ──────────────────────────────────────────────────────────────
    for (const ge of goombas) {
      const goomba  = ge.get('goomba');
      if (goomba.state === 'squish') continue;
      const gPos    = ge.get('position');
      const gBounds = ge.get('bounds');
      if (!overlap(pPos, pBounds, gPos, gBounds)) continue;

      if ((player.starTimer ?? 0) > 0) {
        _killGoomba(ge, goomba, world, gameState, audio, pPos);
        continue;
      }

      const prevBottom = pPos.y + pBounds.h - pVel.y;
      if (prevBottom <= gPos.y + 8 && pVel.y > 0) {
        _killGoomba(ge, goomba, world, gameState, audio, pPos);
        pVel.y = -8; player.jumping = false;
      } else if ((player.invincibleTimer ?? 0) <= 0) {
        _damagePlayer(pe, player, world, gameState, audio);
      }
    }

    // ── Koopas ───────────────────────────────────────────────────────────────
    for (const ke of koopas) {
      const koopa   = ke.get('koopa');
      const kPos    = ke.get('position');
      const kBounds = ke.get('bounds');
      const kVel    = ke.get('velocity');
      if (!overlap(pPos, pBounds, kPos, kBounds)) continue;

      if ((player.starTimer ?? 0) > 0) {
        world.destroyEntity(ke.id);
        if (gameState) gameState.score += 200;
        spawnTextParticle(world, kPos.x + 14, kPos.y - 20, '+200', '#FFD700');
        if (audio) audio.play('stomp');
        continue;
      }

      if (koopa.state === 'shell_slide') {
        if ((player.invincibleTimer ?? 0) <= 0) {
          _damagePlayer(pe, player, world, gameState, audio);
        }
        continue;
      }

      if (koopa.state === 'shell') {
        // Coup sur la carapace : la lancer
        const kickDir = (pPos.x + pBounds.w / 2) < (kPos.x + kBounds.w / 2) ? 1 : -1;
        koopa.state     = 'shell_slide';
        koopa.direction = kickDir;
        kVel.x          = kickDir * 8;
        if (audio) audio.play('shellKick');
        continue;
      }

      // Koopa en marche
      const prevBottom = pPos.y + pBounds.h - pVel.y;
      if (prevBottom <= kPos.y + 8 && pVel.y > 0) {
        koopa.state = 'shell';
        ke.get('bounds').h = 24;
        pVel.y = -8; player.jumping = false;
        if (gameState) gameState.score += 100;
        spawnTextParticle(world, kPos.x + 14, kPos.y - 20, '+100', '#FFD700');
        if (audio) audio.play('stomp');
      } else if ((player.invincibleTimer ?? 0) <= 0) {
        _damagePlayer(pe, player, world, gameState, audio);
      }
    }
  }
}

/** Carapace glissante détruit les Goombas et Koopas sur son passage. */
export function koopaShellSystem(world, gameState, audio) {
  const goombas = world.query('goomba', 'position', 'bounds');
  const allKoopas = world.query('koopa', 'position', 'bounds');

  for (const ke of world.query('koopa', 'position', 'bounds')) {
    const koopa = ke.get('koopa');
    if (koopa.state !== 'shell_slide') continue;
    const kPos = ke.get('position'); const kB = ke.get('bounds');

    for (const ge of goombas) {
      const g = ge.get('goomba');
      if (g.state === 'squish') continue;
      const gPos = ge.get('position'); const gB = ge.get('bounds');
      if (!overlap(kPos, kB, gPos, gB)) continue;
      g.state = 'squish'; g.squishTimer = 30;
      if (gameState) gameState.score += 400;
      spawnTextParticle(world, gPos.x + 12, gPos.y - 20, '+400', '#FFD700');
      if (audio) audio.play('stomp');
    }

    for (const ke2 of allKoopas) {
      if (ke2.id === ke.id) continue;
      const k2 = ke2.get('koopa');
      if (k2.state === 'shell_slide') continue;
      const k2Pos = ke2.get('position'); const k2B = ke2.get('bounds');
      if (!overlap(kPos, kB, k2Pos, k2B)) continue;
      world.destroyEntity(ke2.id);
      if (gameState) gameState.score += 400;
      spawnTextParticle(world, k2Pos.x + 14, k2Pos.y - 20, '+400', '#FFD700');
    }
  }
}

/** Contact avec la Piranha Plant. */
export function piranhaContactSystem(world, gameState, audio) {
  const players = world.query('player', 'position', 'bounds');

  for (const entity of world.query('piranha', 'position')) {
    const plant = entity.get('piranha');
    if (plant.extendY < 14) continue; // tête encore dans le tuyau

    const plantPos    = { x: plant.pipeX + 10, y: plant.pipeTopY - plant.extendY };
    const plantBounds = { w: 28, h: plant.extendY };

    for (const pe of players) {
      const pPos    = pe.get('position');
      const pBounds = pe.get('bounds');
      const player  = pe.get('player');
      if (player.dying) continue;
      if (!overlap(pPos, pBounds, plantPos, plantBounds)) continue;
      if ((player.invincibleTimer ?? 0) > 0 || (player.starTimer ?? 0) > 0) continue;
      _damagePlayer(pe, player, world, gameState, audio);
      break;
    }
  }
}

// ─── Helpers internes ────────────────────────────────────────────────────────

function _killGoomba(entity, goomba, world, gameState, audio, pPos) {
  goomba.state       = 'squish';
  goomba.squishTimer = 30;
  if (gameState) gameState.score += 200;
  const pos = entity.get('position');
  spawnTextParticle(world, pos.x + 12, pos.y - 20, '+200', '#FFD700');
  if (audio) audio.play('stomp');
}

function _damagePlayer(pe, player, world, gameState, audio) {
  if (gameState?.godMode) return;
  if (player.state === 'SUPER') {
    player.state          = 'SMALL';
    player.invincibleTimer = 120;
    const pos    = pe.get('position');
    const bounds = pe.get('bounds');
    pos.y   += 24;  // réajustement (56 → 32 px)
    bounds.h = 32;
    if (audio) audio.play('hurt');
  } else {
    // SMALL → mort
    player.dying     = true;
    player.deathTimer = 20;
    if (audio) audio.play('die');
  }
}

// ─── Transformation (A3) ─────────────────────────────────────────────────────

/**
 * Anime la croissance petit→grand (blink de 20 frames, puis fixe SUPER).
 */
export function transformationSystem(world) {
  for (const entity of world.query('player', 'position', 'bounds')) {
    const player = entity.get('player');
    if (!player.transformTimer || player.transformTimer <= 0) continue;

    player.transformTimer--;

    if (player.transformTimer === 0 && player.state === 'SMALL') {
      player.state = 'SUPER';
      const pos    = entity.get('position');
      const bounds = entity.get('bounds');
      pos.y   -= 24;   // grandit vers le haut
      bounds.h = 56;
    }
  }
}

// ─── Animation de mort (A4) ──────────────────────────────────────────────────

/**
 * Mario saute vers le haut (20 frames), puis tombe hors écran.
 * Les bounds et gravity sont retirés pour ignorer les tuiles.
 */
export function deathSystem(world) {
  for (const entity of world.query('player', 'position', 'velocity')) {
    const player = entity.get('player');
    if (!player.dying) continue;

    if (!player.deathBoundsRemoved) {
      if (entity.has('bounds'))  entity.remove('bounds');
      if (entity.has('gravity')) entity.remove('gravity');
      player.deathBoundsRemoved = true;
    }

    const vel = entity.get('velocity');
    const pos = entity.get('position');

    if (player.deathTimer > 0) {
      player.deathTimer--;
      vel.y = -12;
      vel.x = 0;
    } else {
      vel.y = Math.min(vel.y + 0.6, 16);
      vel.x = 0;
    }
    pos.y += vel.y;
  }
}

// ─── Blocs "?" ────────────────────────────────────────────────────────────────

export function questionBlockSystem(world, gameState, audio) {
  const players = world.query('player', 'position', 'bounds', 'velocity');
  const blocks  = world.query('questionBlock', 'position', 'bounds', 'tile');

  for (const be of blocks) {
    const qb   = be.get('questionBlock');
    const bPos = be.get('position');

    if (qb.bumpTimer > 0) {
      qb.bumpTimer--;
      const total = 6; const elapsed = total - qb.bumpTimer; const half = total / 2;
      qb.bumpOffset = elapsed <= half ? -8 * (elapsed / half) : -8 * (1 - (elapsed - half) / half);
      continue;
    }
    qb.bumpOffset = 0;
    if (qb.state === 'used') continue;

    for (const pe of players) {
      const pPos    = pe.get('position');
      const pBounds = pe.get('bounds');
      const pVel    = pe.get('velocity');

      if (pVel.y >= 0) continue;
      if (pPos.x + pBounds.w <= bPos.x || pPos.x >= bPos.x + 48) continue;

      if (pPos.y >= bPos.y + 48 && pPos.y + pVel.y < bPos.y + 48) {
        qb.bumpTimer = 6;
        if (audio) audio.play('block');

        // Bloc multi-pièces (B3)
        if (qb.hitsLeft !== undefined) {
          qb.hitsLeft--;
          _spawnCoin(world, bPos.x + 24, bPos.y);
          if (gameState) { gameState.score += 100; gameState.coins = (gameState.coins ?? 0) + 1; }
          spawnTextParticle(world, bPos.x + 24, bPos.y - 10, '+100', '#FFD700');
          if (audio) audio.play('coin');
          if (qb.hitsLeft <= 0) { qb.state = 'used'; be.get('tile').drawType = 'used'; }
        } else {
          qb.state = 'used';
          be.get('tile').drawType = 'used';
          const type = qb.powerupType ?? 'coin';
          if (type === 'mushroom') {
            _spawnPowerup(world, 'mushroom', bPos.x + 24, bPos.y);
          } else if (type === 'star') {
            _spawnPowerup(world, 'star', bPos.x + 24, bPos.y);
          } else {
            _spawnCoin(world, bPos.x + 24, bPos.y);
            if (gameState) { gameState.score += 100; gameState.coins = (gameState.coins ?? 0) + 1; }
            spawnTextParticle(world, bPos.x + 24, bPos.y - 10, '+100', '#FFD700');
            if (audio) audio.play('coin');
          }
        }
        break;
      }
    }
  }
}

function _spawnCoin(world, x, y) {
  world.createEntity()
    .add('position', { x: x - 8, y: y - 8 })
    .add('velocity', { x: 0, y: -4 })
    .add('coin', { timer: 0 });
}

function _spawnPowerup(world, type, cx, blockTop) {
  world.createEntity()
    .add('position',      { x: cx - 14, y: blockTop })
    .add('velocity',      { x: 0, y: 0 })
    .add('powerupBounds', { w: 28, h: 34 })
    .add('powerup',       { type, emerging: true, emergeFrames: 0 });
}

// ─── Briques (C3 : destruction par Super Mario) ───────────────────────────────

export function brickBlockSystem(world, audio) {
  const players = world.query('player', 'position', 'bounds', 'velocity');

  for (const be of world.query('brickBlock', 'position')) {
    const bb   = be.get('brickBlock');
    const bPos = be.get('position');

    if (bb.bumpTimer > 0) {
      bb.bumpTimer--;
      const total = 6; const elapsed = total - bb.bumpTimer; const half = total / 2;
      bb.bumpOffset = elapsed <= half ? -8 * (elapsed / half) : -8 * (1 - (elapsed - half) / half);
      continue;
    }
    bb.bumpOffset = 0;

    for (const pe of players) {
      const pPos    = pe.get('position');
      const pBounds = pe.get('bounds');
      const pVel    = pe.get('velocity');
      const player  = pe.get('player');

      if (pVel.y >= 0) continue;
      if (pPos.x + pBounds.w <= bPos.x || pPos.x >= bPos.x + 48) continue;

      if (pPos.y >= bPos.y + 48 && pPos.y + pVel.y < bPos.y + 48) {
        if (player.state === 'SUPER') {
          _spawnBrickFragments(world, bPos.x, bPos.y);
          world.destroyEntity(be.id);
          if (audio) audio.play('brickBreak');
        } else {
          bb.bumpTimer = 6;
          if (audio) audio.play('block');
        }
        break;
      }
    }
  }
}

function _spawnBrickFragments(world, bx, by) {
  for (const [vx, vy] of [[-3, -8], [3, -8], [-2, -4], [2, -4]]) {
    world.createEntity()
      .add('position', { x: bx + 18, y: by + 16 })
      .add('velocity', { x: vx, y: vy })
      .add('particle', { timer: 0, maxFrames: 40, alpha: 1, color: '#C84C0C', pw: 12, ph: 8, gravity: 0.4 });
  }
}

// ─── Power-ups ────────────────────────────────────────────────────────────────

export function powerupSystem(world, gameState, audio) {
  const tiles   = world.query('tile', 'position', 'bounds');
  const players = world.query('player', 'position', 'bounds');

  for (const entity of world.query('powerup', 'position', 'velocity', 'powerupBounds')) {
    const powerup = entity.get('powerup');
    const pos     = entity.get('position');
    const vel     = entity.get('velocity');
    const pb      = entity.get('powerupBounds');

    if (powerup.emerging) {
      pos.y--;
      powerup.emergeFrames = (powerup.emergeFrames || 0) + 1;
      if (powerup.emergeFrames >= 48) {
        powerup.emerging = false;
        vel.x = powerup.type === 'star' ? 3 : 2;
        if (powerup.type === 'star') vel.y = -12;
      }
      for (const pe of players) {
        if (!overlap(pe.get('position'), pe.get('bounds'), pos, pb)) continue;
        _collectPowerup(entity, powerup, pe, world, gameState, audio); break;
      }
      continue;
    }

    vel.y = Math.min(vel.y + (powerup.type === 'star' ? 0.5 : 0.6), 14);

    pos.y += vel.y;
    for (const tile of tiles) {
      const tPos = tile.get('position'); const tB = tile.get('bounds');
      if (!overlap(pos, pb, tPos, tB)) continue;
      if (vel.y > 0) { pos.y = tPos.y - pb.h; vel.y = powerup.type === 'star' ? -10 : 0; }
      else           { pos.y = tPos.y + tB.h; vel.y = 0; }
    }

    pos.x += vel.x;
    for (const tile of tiles) {
      const tPos = tile.get('position'); const tB = tile.get('bounds');
      if (!overlap(pos, pb, tPos, tB)) continue;
      vel.x = vel.x > 0 ? -Math.abs(vel.x) : Math.abs(vel.x);
      pos.x = vel.x > 0 ? tPos.x + tB.w : tPos.x - pb.w;
    }

    if (pos.x < 0) { pos.x = 0; vel.x = -vel.x; }

    for (const pe of players) {
      if (!overlap(pe.get('position'), pe.get('bounds'), pos, pb)) continue;
      _collectPowerup(entity, powerup, pe, world, gameState, audio); break;
    }
  }
}

function _collectPowerup(entity, powerup, pe, world, gameState, audio) {
  const player = pe.get('player');
  const pPos   = pe.get('position');

  if (powerup.type === 'mushroom') {
    if (player.state === 'SMALL') {
      player.transformTimer  = 20;
      player.invincibleTimer = 120;
      if (audio) audio.play('powerUp');
    } else {
      if (gameState) gameState.score += 1000;
      spawnTextParticle(world, pPos.x + 12, pPos.y - 20, '+1000', '#FFD700');
      if (audio) audio.play('mushroom');
    }
  } else if (powerup.type === 'star') {
    player.starTimer = 600;
    spawnTextParticle(world, pPos.x + 12, pPos.y - 20, '+STAR!', '#FFD700');
    if (audio) audio.play('star');
  }
  world.destroyEntity(entity.id);
}

// ─── Pièces ───────────────────────────────────────────────────────────────────

export function coinSystem(world) {
  for (const entity of world.query('coin', 'position', 'velocity')) {
    const coin = entity.get('coin');
    const pos  = entity.get('position');
    const vel  = entity.get('velocity');
    vel.y = Math.min(vel.y + 0.2, 5);
    pos.y += vel.y;
    coin.timer++;
    if (coin.timer >= 36) world.destroyEntity(entity.id);
  }
}

// ─── Particules ───────────────────────────────────────────────────────────────

export function particleSystem(world) {
  for (const entity of world.query('particle', 'position', 'velocity')) {
    const p   = entity.get('particle');
    const pos = entity.get('position');
    const vel = entity.get('velocity');
    vel.y += p.gravity ?? 0.3;
    pos.x += vel.x;
    pos.y += vel.y;
    p.timer++;
    p.alpha = Math.max(0, 1 - p.timer / p.maxFrames);
    if (p.timer >= p.maxFrames) world.destroyEntity(entity.id);
  }
}

// ─── Particules de texte ──────────────────────────────────────────────────────

export function spawnTextParticle(world, x, y, text, color) {
  world.createEntity()
    .add('position',     { x, y })
    .add('textParticle', { text, color, timer: 0, maxFrames: 60, alpha: 1 });
}

export function textParticleSystem(world) {
  for (const entity of world.query('textParticle', 'position')) {
    const tp  = entity.get('textParticle');
    const pos = entity.get('position');
    pos.y -= 0.7;
    tp.timer++;
    tp.alpha = Math.max(0, 1 - tp.timer / tp.maxFrames);
    if (tp.timer >= tp.maxFrames) world.destroyEntity(entity.id);
  }
}

// ─── Squash & Stretch ────────────────────────────────────────────────────────

export function squashStretchSystem(world) {
  for (const entity of world.query('player', 'position', 'velocity')) {
    const player = entity.get('player');
    const pos    = entity.get('position');
    const vel    = entity.get('velocity');

    if (player.dying) continue;

    // Coyote timer : décrémente quand en l'air
    if (!player.grounded) {
      if (player.coyoteTimer > 0) player.coyoteTimer--;
    }

    const justLanded = player.grounded && !player.wasGrounded;
    const justJumped = !player.grounded && player.wasGrounded && player.jumping;

    if (justJumped) {
      player.squashX = 1.2; player.squashY = 0.8; player.squashTimer = 4;
    } else if (justLanded) {
      player.squashX = 1.2; player.squashY = 0.85; player.squashTimer = 4;
      _spawnLandingParticles(world, pos.x + 12, pos.y + (player.state === 'SUPER' ? 56 : 32));
    }

    if (player.squashTimer > 0) {
      player.squashTimer--;
    } else if (!player.grounded && vel.y < -3) {
      player.squashX += (0.85 - player.squashX) * 0.3;
      player.squashY += (1.15 - player.squashY) * 0.3;
    } else {
      player.squashX += (1 - player.squashX) * 0.35;
      player.squashY += (1 - player.squashY) * 0.35;
      if (Math.abs(player.squashX - 1) < 0.01) player.squashX = 1;
      if (Math.abs(player.squashY - 1) < 0.01) player.squashY = 1;
    }

    player.wasGrounded = player.grounded;
  }
}

function _spawnLandingParticles(world, cx, baseY) {
  for (const [vx, vy] of [[-2.5, -2], [-1, -3], [1, -3], [2.5, -2]]) {
    world.createEntity()
      .add('position', { x: cx, y: baseY })
      .add('velocity', { x: vx, y: vy })
      .add('particle', { timer: 0, maxFrames: 18, alpha: 1, color: '#C84C0C', pw: 4, ph: 4, gravity: 0.3 });
  }
}

// ─── Starman + invincibilité ──────────────────────────────────────────────────

export function starmanSystem(world) {
  for (const entity of world.query('player')) {
    const player = entity.get('player');
    if ((player.starTimer       ?? 0) > 0) player.starTimer--;
    if ((player.invincibleTimer ?? 0) > 0) player.invincibleTimer--;
  }
}

// ─── Drapeau ─────────────────────────────────────────────────────────────────

/**
 * Détecte le contact joueur–Bowser (stomp tête = dégâts) et joueur–boule de feu.
 * @param {import('./ecs.js').World} world
 * @param {object} gameState
 * @param {object} audio
 */
export function bowserContactSystem(world, gameState, audio) {
  if (gameState?.phase !== 'playing') return;

  for (const pe of world.query('player', 'position', 'bounds', 'velocity')) {
    const pPos    = pe.get('position');
    const pBounds = pe.get('bounds');
    const pVel    = pe.get('velocity');
    const player  = pe.get('player');
    if (player.dying) continue;

    // ── Contact avec Bowser ──────────────────────────────────────────────────
    for (const be of world.query('bowser', 'position', 'bounds')) {
      const bowser  = be.get('bowser');
      if (bowser.fallMode) continue;
      const bPos    = be.get('position');
      const bBounds = be.get('bounds');
      if (!overlap(pPos, pBounds, bPos, bBounds)) continue;

      if ((player.starTimer ?? 0) > 0) {
        world.destroyEntity(be.id);
        if (gameState) gameState.score += 5000;
        spawnTextParticle(world, bPos.x + 40, bPos.y - 40, '+5000', '#FFD700');
        if (audio) audio.play('stomp');
        continue;
      }

      const prevBottom = pPos.y + pBounds.h - pVel.y;
      if (prevBottom <= bPos.y + 12 && pVel.y > 0) {
        if (bowser.hitTimer > 0) continue;
        bowser.hp--;
        bowser.hitTimer = 30;
        pVel.y = -10;
        if (audio) audio.play('stomp');
        spawnTextParticle(world, bPos.x + 40, bPos.y - 20, '-1', '#FF0000');
        if (bowser.hp <= 0) {
          bowser.fallMode = true;
          if (gameState) gameState.score += 5000;
          spawnTextParticle(world, bPos.x + 40, bPos.y - 50, '+5000', '#FFD700');
        }
      } else if ((player.invincibleTimer ?? 0) <= 0) {
        _damagePlayer(pe, player, world, gameState, audio);
      }
    }

    // ── Contact avec boule de feu ────────────────────────────────────────────
    for (const fe of world.query('fireball', 'position', 'bounds')) {
      const fPos    = fe.get('position');
      const fBounds = fe.get('bounds');
      if (!overlap(pPos, pBounds, fPos, fBounds)) continue;
      world.destroyEntity(fe.id);
      if ((player.invincibleTimer ?? 0) <= 0) {
        _damagePlayer(pe, player, world, gameState, audio);
      }
    }
  }
}

/**
 * Détecte le contact joueur–axe : déclenche castle_clear et fait tomber Bowser.
 * @param {import('./ecs.js').World} world
 * @param {object} gameState
 */
export function axeSystem(world, gameState) {
  if (gameState?.phase !== 'playing') return;

  for (const pe of world.query('player', 'position', 'bounds')) {
    const pPos    = pe.get('position');
    const pBounds = pe.get('bounds');

    for (const ae of world.query('axe', 'position', 'bounds')) {
      const axe  = ae.get('axe');
      if (axe.triggered) continue;
      const aPos    = ae.get('position');
      const aBounds = ae.get('bounds');
      if (!overlap(pPos, pBounds, aPos, aBounds)) continue;

      axe.triggered = true;
      if (gameState) {
        gameState.score      += 5000;
        gameState.phase       = 'castle_clear';
        gameState.phaseTimer  = 180;
      }

      for (const be of world.query('bowser', 'position')) {
        be.get('bowser').fallMode = true;
      }
    }
  }
}

export function flagSystem(world, gameState) {
  if (gameState.phase !== 'playing') return;

  for (const pe of world.query('player', 'position', 'bounds', 'velocity')) {
    const pPos    = pe.get('position');
    const pBounds = pe.get('bounds');
    const pVel    = pe.get('velocity');
    const player  = pe.get('player');

    if (player.climbing) {
      pVel.x = 0;
      if (player.climbX !== undefined) pPos.x = player.climbX;

      if (player.grounded) {
        player.climbing = false;
        const poleH  = 320;
        const touchY = player.climbStartY ?? LEVEL_GROUND_Y;
        const rel    = Math.max(0, Math.min(1, (LEVEL_GROUND_Y - touchY) / poleH));
        const bonus  = Math.round(100 + rel * 4900);
        if (gameState) {
          gameState.score     += bonus;
          gameState.phase      = 'clear';
          gameState.phaseTimer = 180;
        }
        spawnTextParticle(world, pPos.x + 12, pPos.y - 40, `+${bonus}`, '#FFD700');
      }
      continue;
    }

    for (const fe of world.query('flag', 'position', 'bounds')) {
      const flag = fe.get('flag');
      if (flag.triggered) continue;
      const fPos    = fe.get('position');
      const fBounds = fe.get('bounds');
      if (!overlap(pPos, pBounds, fPos, fBounds)) continue;
      flag.triggered     = true;
      player.climbing    = true;
      player.climbStartY = pPos.y + pBounds.h;
      player.climbX      = fPos.x + fBounds.w / 2 - pBounds.w / 2;
      pVel.x = 0;
    }
  }
}
