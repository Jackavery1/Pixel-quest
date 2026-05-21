/**
 * @file Game.js
 * @description Orchestrateur principal. Gère la machine d'états :
 *   TITLE → LEVEL_SELECT → PLAYING ⇄ PAUSED → VICTORY → TITLE
 *   Caméra fixe (zoom=1.0) dans le niveau BOSS (arène statique 1920px).
 */
import { World }         from '../../engine/ecs.js';
import { Camera }        from '../../engine/camera.js';
import { InputManager }  from '../../engine/input.js';
import { audio }         from '../../engine/audio.js';

import {
  gravitySystem,
  movementSystem,
  questionBlockSystem,
  brickBlockSystem,
  stompSystem,
  koopaShellSystem,
  piranhaContactSystem,
  powerupSystem,
  coinSystem,
  particleSystem,
  textParticleSystem,
  squashStretchSystem,
  transformationSystem,
  deathSystem,
  starmanSystem,
  flagSystem,
  bowserContactSystem,
  axeSystem,
} from '../../engine/physics.js';

import {
  drawBackground,
  marioRenderSystem,
  drawHUD,
  drawPauseOverlay,
  drawVictoryScreen,
  drawProgressArrow,
} from '../../engine/renderer.js';

import { goombaAISystem      } from '../../game/entities/Goomba.js';
import { koopaAISystem       } from '../../game/entities/Koopa.js';
import { piranhaSystem       } from '../../game/entities/PiranhaPlant.js';
import { bowserAISystem, fireballSystem } from '../../game/entities/Bowser.js';
import { playerControlSystem, createPlayer } from '../../game/entities/Player.js';
import { buildLevel, LEVEL_1_DATA }          from '../../game/levels/Level1.js';
import { buildLevelFromData }                from '../../game/levels/LevelBuilder.js';

import { LEVEL_1_2 }   from '../levels/Level1_2.js';
import { LEVEL_1_3 }   from '../levels/Level1_3.js';
import { LEVEL_1_4 }   from '../levels/Level1_4.js';
import { LEVEL_BOSS }  from '../levels/LevelBoss.js';

import { TitleScreen }       from '../screens/TitleScreen.js';
import { LevelSelectScreen } from '../screens/LevelSelectScreen.js';

import { CANVAS_W, CANVAS_H, CAMERA_ZOOM, BOSS_BRIDGE_Y } from '../utils/Constants.js';

const LEVELS = [
  { data: LEVEL_1_DATA, build: (w) => buildLevel(w)                    },
  { data: LEVEL_1_2,    build: (w) => buildLevelFromData(w, LEVEL_1_2) },
  { data: LEVEL_1_3,    build: (w) => buildLevelFromData(w, LEVEL_1_3) },
  { data: LEVEL_1_4,    build: (w) => buildLevelFromData(w, LEVEL_1_4) },
  { data: LEVEL_BOSS,   build: (w) => buildLevelFromData(w, LEVEL_BOSS) },
];

export class Game {
  /** @param {HTMLCanvasElement} canvas */
  constructor(canvas) {
    this._canvas = canvas;
    this._ctx    = canvas.getContext('2d');
    canvas.width  = CANVAS_W;
    canvas.height = CANVAS_H;

    this._world  = new World();
    this._camera = new Camera(CANVAS_W, CANVAS_H, CAMERA_ZOOM);
    this._input  = new InputManager();
    this._input.bind();

    this._player      = null;
    this._audioReady  = false;
    this._levelIndex  = 0;
    this._currentMeta = LEVEL_1_DATA;

    /** @type {GameState} */
    this._gs = {
      score:        0,
      lives:        3,
      coins:        0,
      timer:        300,
      _timerFrames: 0,
      _twFrames:    0,
      phase:        'playing',
      phaseTimer:   0,
      levelId:      '1-1',
      nextLevelId:  null,
      godMode:      false,
      _hudFrame:    0,
      screen:       'TITLE',   // TITLE | LEVEL_SELECT | PLAYING | PAUSED | VICTORY
      victoryTimer: 0,
      _idleFrames:  0,
    };

    this._titleScreen  = new TitleScreen(this._input, this._gs);
    this._levelSelect  = new LevelSelectScreen(this._input, this._gs);

    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  start() {
    window.addEventListener('keydown', () => this._initAudio());
    window.addEventListener('click',   () => this._initAudio());
    this._loop();
  }

  // ── Privé ──────────────────────────────────────────────────────────────────

  _resize() {
    const scale = Math.min(
      window.innerWidth  / CANVAS_W,
      window.innerHeight / CANVAS_H,
    );
    this._canvas.style.width  = Math.round(CANVAS_W * scale) + 'px';
    this._canvas.style.height = Math.round(CANVAS_H * scale) + 'px';
  }

  _initAudio() {
    if (this._audioReady) return;
    this._audioReady = true;
    audio.init();
  }

  _rebuildLevel() {
    const gs    = this._gs;
    const entry = LEVELS[this._levelIndex];

    this._world.clearEntities();
    entry.build(this._world);
    this._currentMeta = entry.data;

    const { x, y } = this._currentMeta.playerStart;
    this._player = createPlayer(this._world, x, y);

    // Guard : si Mario a spawnné sous le pont (dans la lave), le repositionner
    if (this._currentMeta.bossArena) {
      const pPos    = this._player.get('position');
      const pBounds = this._player.get('bounds');
      if (pPos.y + pBounds.h > BOSS_BRIDGE_Y) {
        pPos.y = BOSS_BRIDGE_Y - pBounds.h;
      }
    }

    // Caméra BOSS : fixe, zoom=1.0 (arène 1920px = canvas)
    if (this._currentMeta.bossArena) {
      this._camera.zoom = 1.0;
      this._camera.x    = 0;
      this._camera.y    = 0;
    } else {
      this._camera.zoom = CAMERA_ZOOM;
      const visW = CANVAS_W / CAMERA_ZOOM;
      const visH = CANVAS_H / CAMERA_ZOOM;
      this._camera.x = Math.max(0, x + 12 - visW / 2);
      this._camera.y = Math.max(0, y + 16 - visH / 2);
    }

    gs.timer        = this._levelIndex === 0 ? 300 : 400;
    gs._timerFrames = 0;
    gs._twFrames    = 0;
    gs.levelId      = this._currentMeta.id ?? '1-1';
    gs.nextLevelId  = null;
    gs._idleFrames  = 0;
  }

  _update() {
    const { _world: world, _input: input, _camera: camera, _gs: gs } = this;

    gs._hudFrame++;

    // God Mode toggle — disponible partout
    if (input.isJustPressed('KeyG')) gs.godMode = !gs.godMode;

    // TITLE
    if (gs.screen === 'TITLE') {
      const result = this._titleScreen.update();
      if (result?.action === 'GO_LEVEL_SELECT') {
        gs.screen = 'LEVEL_SELECT';
        this._titleScreen.reset();
      }
      input.flush();
      return;
    }

    // LEVEL_SELECT
    if (gs.screen === 'LEVEL_SELECT') {
      const result = this._levelSelect.update();
      if (result?.action === 'GO_TITLE') {
        gs.screen = 'TITLE';
        this._titleScreen.reset();
      } else if (result?.action === 'LOAD_LEVEL') {
        this._levelIndex = result.levelIdx;
        gs.score  = 0; gs.lives = 3; gs.coins = 0;
        gs.phase  = 'playing'; gs.phaseTimer = 0;
        gs.screen = 'PLAYING';
        this._rebuildLevel();
      }
      input.flush();
      return;
    }

    // VICTORY
    if (gs.screen === 'VICTORY') {
      gs.victoryTimer++;
      if (gs.victoryTimer >= 300 && input.isJustPressed('Enter')) {
        gs.screen       = 'TITLE';
        gs.victoryTimer = 0;
        gs.score = 0; gs.lives = 3; gs.coins = 0;
        gs.phase = 'playing'; gs.phaseTimer = 0;
        this._titleScreen.reset();
      }
      input.flush();
      return;
    }

    // PAUSED
    if (gs.screen === 'PAUSED') {
      if (input.isJustPressed('KeyP') || input.isJustPressed('Escape')) {
        gs.screen = 'PLAYING';
      }
      if (input.isJustPressed('KeyM')) {
        gs.screen = 'LEVEL_SELECT';
      }
      input.flush();
      return;
    }

    // PLAYING
    // Pause
    if (input.isJustPressed('KeyP') || input.isJustPressed('Escape')) {
      gs.screen = 'PAUSED';
      input.flush();
      return;
    }

    // Navigation rapide (God Mode)
    if (input.isJustPressed('BracketRight')) {
      this._levelIndex = (this._levelIndex + 1) % LEVELS.length;
      gs.coins = 0; gs.phase = 'playing'; gs.phaseTimer = 0; gs.nextLevelId = null;
      this._rebuildLevel();
      input.flush(); return;
    }
    if (input.isJustPressed('BracketLeft')) {
      this._levelIndex = (this._levelIndex - 1 + LEVELS.length) % LEVELS.length;
      gs.coins = 0; gs.phase = 'playing'; gs.phaseTimer = 0; gs.nextLevelId = null;
      this._rebuildLevel();
      input.flush(); return;
    }

    // ── Gestion des phases non-playing ─────────────────────────────────────
    if (gs.phase !== 'playing') {
      gs.phaseTimer--;
      if (gs.phaseTimer <= 0) {
        if (gs.phase === 'gameover') {
          gs.screen = 'TITLE';
          gs.score  = 0; gs.lives = 3; gs.coins = 0;
          gs.phase  = 'playing';
          this._titleScreen.reset();
        } else if (gs.phase === 'death') {
          gs.phase = 'playing';
          this._rebuildLevel();
        } else if (gs.phase === 'clear') {
          this._saveRecordAndUnlock();
          gs.phase = 'playing';
          gs.screen = 'LEVEL_SELECT';
        } else if (gs.phase === 'castle_clear') {
          this._saveRecordAndUnlock();
          if (this._currentMeta.id === 'BOSS') {
            gs.screen     = 'VICTORY';
            gs.victoryTimer = 0;
          } else {
            gs.screen = 'LEVEL_SELECT';
          }
          gs.phase = 'playing';
        }
      }
      input.flush();
      return;
    }

    // ── Systèmes de jeu ────────────────────────────────────────────────────
    playerControlSystem(world, input);

    if (gs.godMode) {
      const pl = this._player?.get?.('player');
      if (pl) pl.invincibleTimer = Infinity;
      gs.lives = 99;
    }

    goombaAISystem(world);
    koopaAISystem(world);
    piranhaSystem(world);

    const pPos = this._player?.get?.('position');
    bowserAISystem(world, gs, pPos);
    fireballSystem(world);

    gravitySystem(world);

    questionBlockSystem(world, gs, audio);
    brickBlockSystem(world, audio);
    movementSystem(world);

    // Mur gauche infranchissable dans l'arène BOSS
    if (this._currentMeta.bossArena && pPos && pPos.x < 0) pPos.x = 0;

    stompSystem(world, gs, audio);
    koopaShellSystem(world, gs, audio);
    piranhaContactSystem(world, gs, audio);
    bowserContactSystem(world, gs, audio);
    axeSystem(world, gs);

    transformationSystem(world);
    deathSystem(world);
    squashStretchSystem(world);
    starmanSystem(world);
    flagSystem(world, gs);

    // Calcul nextLevelId lors du déclenchement du drapeau
    if (gs.phase === 'clear' && gs.nextLevelId === null) {
      const nextIdx = (this._levelIndex + 1) % LEVELS.length;
      gs.nextLevelId = LEVELS[nextIdx].data.id ?? '1-1';
    }

    powerupSystem(world, gs, audio);
    coinSystem(world);
    particleSystem(world);
    textParticleSystem(world);

    this._updateTimer(gs);
    this._checkFall(gs, pPos);

    // Suivi caméra (désactivé dans l'arène BOSS)
    if (this._currentMeta.bossArena) {
      camera.zoom = 1.0;
      camera.x    = 0;
      camera.y    = 0;
    } else if (pPos) {
      camera.follow(this._player);
      camera.clamp(this._currentMeta.worldWidth, this._currentMeta.worldHeight);
    }

    // Idle tracker pour la flèche directionnelle
    const pVel = this._player?.get?.('velocity');
    if (pVel && Math.abs(pVel.x) > 0.2) {
      gs._idleFrames = 0;
    } else {
      gs._idleFrames = (gs._idleFrames ?? 0) + 1;
    }

    if (!gs._oneUpPlayed && gs.score >= 10000) {
      gs._oneUpPlayed = true;
      audio.play('oneUp');
    }

    input.flush();
  }

  _updateTimer(gs) {
    if (gs.godMode || this._currentMeta.bossArena) return;
    gs._timerFrames++;
    if (gs._timerFrames >= 60) {
      gs._timerFrames = 0;
      gs.timer = Math.max(0, gs.timer - 1);
    }
    if (gs.timer <= 100 && gs.timer > 0) {
      gs._twFrames++;
      if (gs._twFrames >= 40) { gs._twFrames = 0; audio.play('timeWarning'); }
    }
  }

  _checkFall(gs, pPos) {
    if (gs.godMode) return;
    if (!pPos) return;

    // Dans l'arène BOSS, mort si Mario tombe dans la lave (sous le pont)
    const deathY = this._currentMeta.bossArena
      ? BOSS_BRIDGE_Y + 100
      : this._currentMeta.worldHeight + 200;

    if (pPos.y <= deathY) return;

    gs.lives = Math.max(0, gs.lives - 1);
    if (gs.lives > 0) { gs.phase = 'death';    gs.phaseTimer = 120; }
    else              { gs.phase = 'gameover'; gs.phaseTimer = 180; }
  }

  /** Sauvegarde le meilleur score/temps et débloque le niveau suivant. */
  _saveRecordAndUnlock() {
    const gs  = this._gs;
    const id  = this._currentMeta.id;
    const elapsed = Math.max(0, 400 - gs.timer);

    LevelSelectScreen.saveRecord(id, gs.score, elapsed);

    const nextIdx = this._levelIndex + 1;
    if (nextIdx < LEVELS.length) {
      LevelSelectScreen.unlockLevel(LEVELS[nextIdx].data.id);
    }
  }

  _render() {
    const { _ctx: ctx, _world: world, _camera: camera, _gs: gs } = this;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // ── TITLE ──────────────────────────────────────────────────────────────
    if (gs.screen === 'TITLE') {
      this._titleScreen.draw(ctx);
      return;
    }

    // ── LEVEL_SELECT ───────────────────────────────────────────────────────
    if (gs.screen === 'LEVEL_SELECT') {
      this._levelSelect.draw(ctx);
      return;
    }

    // ── VICTORY ────────────────────────────────────────────────────────────
    if (gs.screen === 'VICTORY') {
      // Rend le jeu en arrière-plan puis l'écran de victoire
      const bgTheme = this._currentMeta?.bgTheme ?? 'DAY';
      drawBackground(ctx, camera.x, CANVAS_W, CANVAS_H, camera, bgTheme,
        this._currentMeta?.bossArena ?? false);
      marioRenderSystem(ctx, world, camera);
      drawVictoryScreen(ctx, CANVAS_W, CANVAS_H, gs);
      return;
    }

    // ── PLAYING + PAUSED ───────────────────────────────────────────────────
    const bgTheme = this._currentMeta?.bgTheme ?? 'DAY';
    drawBackground(ctx, camera.x, CANVAS_W, CANVAS_H, camera, bgTheme,
      this._currentMeta?.bossArena ?? false);
    marioRenderSystem(ctx, world, camera);

    // Flèche directionnelle (C4)
    if (gs._idleFrames >= 300 && !this._currentMeta.bossArena) {
      let endX = 999999;
      for (const fe of world.query('flag', 'position')) { endX = fe.get('position').x; break; }
      for (const ae of world.query('axe',  'position')) { endX = Math.min(endX, ae.get('position').x); break; }
      const mPos = this._player?.get?.('position');
      if (mPos && endX - mPos.x > 1000) {
        ctx.save();
        const z = camera.zoom;
        ctx.translate(-camera.x * z, -camera.y * z);
        ctx.scale(z, z);
        drawProgressArrow(ctx, mPos.x, mPos.y, gs._hudFrame);
        ctx.restore();
      }
    }

    drawHUD(ctx, CANVAS_W, CANVAS_H, gs);

    if (gs.screen === 'PAUSED') {
      drawPauseOverlay(ctx, CANVAS_W, CANVAS_H, gs);
    }
  }

  _loop() {
    this._update();
    this._render();
    requestAnimationFrame(() => this._loop());
  }
}
