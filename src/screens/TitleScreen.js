/**
 * @file TitleScreen.js
 * @description Écran titre NES-inspiré avec fond DAY animé, panneau brique,
 *   sprite Mario décoratif, musique procédurale Web Audio, et transition
 *   fondu noir vers l'écran de sélection de niveaux.
 */
import {
  drawBackground,
  drawPlayer,
  drawGoomba,
  drawBlock,
} from '../../engine/renderer.js';
import { CANVAS_W, CANVAS_H, GROUND_Y, TILE_SIZE as T, FONT_UI } from '../utils/Constants.js';

const W = CANVAS_W;  // 1920
const H = CANVAS_H;  // 1080
const GY = GROUND_Y; // 920

/** Mélodie d'intro Mario — paires [fréquence Hz, durée s] (0 Hz = silence). */
const MELODY = [
  [659, .15], [659, .15], [0, .15], [659, .15], [0, .15],
  [523, .15], [659, .15], [0, .15], [784, .30], [0, .30],
  [392, .30], [0, .30],
];
const MELODY_DUR = MELODY.reduce((s, [, d]) => s + d, 0);  // ~2.4 s

export class TitleScreen {
  /**
   * @param {InputManager} input
   * @param {object}       gs      gameState (partagé)
   */
  constructor(input, gs) {
    this._input      = input;
    this._gs         = gs;
    this._camX       = 0;
    this._frame      = 0;
    this._fading     = false;
    this._fadeAlpha  = 0;
    this._audioCtx   = null;
    this._musicTimer = null;
    this._musicStop  = false;
  }

  // ── Mise à jour ────────────────────────────────────────────────────────────

  /**
   * @returns {{ action: string }|null}  Action si transition demandée.
   */
  update() {
    const input = this._input;
    this._camX += 0.25;
    this._frame++;

    // Démarrer la musique dès la première interaction
    if (!this._audioCtx) this._initMusic();

    if (this._fading) {
      this._fadeAlpha = Math.min(1, this._fadeAlpha + 1 / 30);
      if (this._fadeAlpha >= 1) {
        this._fading    = false;
        this._fadeAlpha = 0;
        return { action: 'GO_LEVEL_SELECT' };
      }
      return null;
    }

    if (input.isJustPressed('Enter') || input.isJustPressed('KeyM')) {
      this._fading = true;
      this.stopMusic();
    }

    return null;
  }

  // ── Rendu ─────────────────────────────────────────────────────────────────

  /** @param {CanvasRenderingContext2D} ctx */
  draw(ctx) {
    // Fond DAY avec fausse caméra (zoom=1, y=0 → sol à l'écran y=GY)
    const fakeCam = { x: this._camX, y: 0, zoom: 1.0,
                      viewportWidth: W, viewportHeight: H };
    drawBackground(ctx, this._camX, W, H, fakeCam, 'DAY');

    // Sol en briques (2 rangées)
    for (let bx = 0; bx < W; bx += T) {
      drawBlock(ctx, bx, GY, 'ground');
    }

    // Décorations : bloc "?" et briques dans les airs
    drawBlock(ctx, 880,  360, 'question');
    drawBlock(ctx, 1080, 360, 'brick');
    drawBlock(ctx, 1128, 360, 'brick');
    drawBlock(ctx, 1176, 360, 'question');
    drawBlock(ctx, 1224, 360, 'brick');
    drawBlock(ctx, 1272, 360, 'brick');

    // Sprite Mario décoratif
    drawPlayer(ctx, 460, GY - 32, 'idle', { state: 'SMALL', direction: 1 });

    // Goomba décoratif
    drawGoomba(ctx, 880, GY - 48, 'walk');

    // ── Panneau titre ─────────────────────────────────────────────────────
    const px = (W - 700) / 2;  // 610
    const py = 170;

    ctx.save();
    ctx.shadowColor   = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur    = 16;
    ctx.shadowOffsetY = 6;

    // Fond brique
    ctx.fillStyle = '#C84C0C';
    _roundRect(ctx, px, py, 700, 190, 10);
    ctx.fill();

    // Bordure intérieure
    ctx.strokeStyle = '#8B2500';
    ctx.lineWidth   = 5;
    _roundRect(ctx, px + 6, py + 6, 688, 178, 7);
    ctx.stroke();

    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

    // Rivets dorés aux 4 coins
    ctx.fillStyle = '#FFD700';
    for (const [rx, ry] of [[px+22,py+22],[px+678,py+22],[px+22,py+168],[px+678,py+168]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 9, 0, Math.PI * 2); ctx.fill();
    }

    // Ligne 1 — "PIXEL QUEST"
    ctx.font         = `bold 32px ${FONT_UI}`;
    ctx.textAlign    = 'center';
    ctx.fillStyle    = '#8B2500';
    ctx.fillText('PIXEL QUEST', W / 2 + 4, py + 88 + 4);
    ctx.fillStyle    = '#FFF5C0';
    ctx.fillText('PIXEL QUEST', W / 2, py + 88);

    // Ligne 2 — "JS" (plus petite)
    ctx.font         = `bold 12px ${FONT_UI}`;
    ctx.fillStyle    = '#8B2500';
    ctx.fillText('JS', W / 2 + 3, py + 162 + 3);
    ctx.fillStyle    = '#FFF5C0';
    ctx.fillText('JS', W / 2, py + 162);

    ctx.restore();

    // Sous-titre
    ctx.font      = `12px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFD700';
    ctx.fillText('— The JavaScript Adventure —', W / 2, py + 220);

    // "PRESS ENTER TO START" clignotant
    if (Math.floor(this._frame / 30) % 2 === 0) {
      ctx.font      = `bold 14px ${FONT_UI}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('PRESS  ENTER  TO  START', W / 2, 860);
    }

    // Aide touches
    ctx.font      = `10px ${FONT_UI}`;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('[G] God Mode    [ENTER / M] Sélection de niveau', W / 2, 940);

    // Copyright
    ctx.font      = `9px ${FONT_UI}`;
    ctx.fillStyle = '#AAAAAA';
    ctx.fillText('© 2025 PIXEL QUEST JS — A JavaScript Game Engine Demo', W / 2, 990);

    // Fondu sortant
    if (this._fading) {
      ctx.fillStyle = `rgba(0,0,0,${this._fadeAlpha})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ── Musique ───────────────────────────────────────────────────────────────

  _initMusic() {
    try {
      this._audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      this._scheduleLoop();
    } catch (_) { /* audio non supporté */ }
  }

  _scheduleLoop() {
    if (this._musicStop || !this._audioCtx) return;
    const ctx = this._audioCtx;
    let t = ctx.currentTime + 0.05;

    for (const [freq, dur] of MELODY) {
      if (freq > 0) {
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.25, t);
        gain.gain.linearRampToValueAtTime(0, t + dur - 0.015);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur);
      }
      t += dur;
    }

    this._musicTimer = setTimeout(
      () => this._scheduleLoop(),
      (MELODY_DUR - 0.05) * 1000,
    );
  }

  stopMusic() {
    this._musicStop = true;
    clearTimeout(this._musicTimer);
    if (this._audioCtx) {
      this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  /** Réinitialise l'écran titre pour une prochaine visite. */
  reset() {
    this._fading    = false;
    this._fadeAlpha = 0;
    this._musicStop = false;
    this._frame     = 0;
  }
}

// ── Utilitaire ────────────────────────────────────────────────────────────────

function _roundRect(ctx, rx, ry, rw, rh, r) {
  ctx.beginPath();
  ctx.moveTo(rx + r, ry);
  ctx.lineTo(rx + rw - r, ry);
  ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
  ctx.lineTo(rx + rw, ry + rh - r);
  ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
  ctx.lineTo(rx + r, ry + rh);
  ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
  ctx.lineTo(rx, ry + r);
  ctx.quadraticCurveTo(rx, ry, rx + r, ry);
  ctx.closePath();
}
