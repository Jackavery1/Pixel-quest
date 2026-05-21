/**
 * @file renderer.js
 * @description Tous les systèmes de rendu procédural du jeu (fond, entités, HUD).
 *   Ne contient aucune logique de jeu — uniquement du dessin.
 *   Chaque fonction prend un ctx Canvas2D et des données brutes en paramètres.
 * @dependencies Constants
 */
import {
  TILE_SIZE as TILE,
  COLORS as C,
  GROUND_Y as HILL_WORLD_Y,
  HUD_H,
  BOSS_BRIDGE_Y,
  FONT_UI,
} from '../src/utils/Constants.js';

let GRADIENT_CACHE = {};

// ─── Cache dégradés ───────────────────────────────────────────────────────────
const DUST = Array.from({ length: 8 }, (_, i) => ({
  x:     i * 240,
  y:     80 + i * 100,
  speed: 0.25 + (i % 3) * 0.15,
}));

// ─── Nuages ───────────────────────────────────────────────────────────────────
const CLOUD_TEMPLATES = (() => {
  const rng = (s, min, max) => {
    let x = Math.sin(s) * 10000;
    return min + (x - Math.floor(x)) * (max - min);
  };
  return Array.from({ length: 7 }, (_, i) => ({
    xOff:   rng(i * 13, 0, 6400),
    y:      rng(i * 7,  40, 160),
    blobs:  Array.from({ length: Math.floor(rng(i * 3, 3, 5.99)) }, (_, j) => ({
      dx: j * rng(i + j * 0.7, 22, 38),
      dy: rng(i + j * 1.3, -14, 0),
      r:  rng(i + j * 2.1, 16, 28),
    })),
  }));
})();

function drawCloud(ctx, x, y, blobs) {
  ctx.save();
  ctx.shadowColor   = 'rgba(0,0,0,0.08)';
  ctx.shadowBlur    = 6;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#FFFFFF';
  for (const b of blobs) {
    ctx.beginPath();
    ctx.arc(x + b.dx, y + b.dy, b.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ─── Collines (courbes de Bézier, ancrées sur la ligne de sol réelle) ─────────

/** Dessine une colline en courbe de Bézier depuis (x, baseY) de largeur w et hauteur h. */
function drawHillBezier(ctx, x, baseY, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.bezierCurveTo(
    x + w * 0.1, baseY - h * 0.55,
    x + w * 0.4, baseY - h,
    x + w * 0.5, baseY - h,
  );
  ctx.bezierCurveTo(
    x + w * 0.6, baseY - h,
    x + w * 0.9, baseY - h * 0.55,
    x + w,       baseY,
  );
  ctx.closePath();
  ctx.fill();
}

const BACK_HILLS = [
  { xOff:    0, w: 220, h:  80 }, { xOff:  380, w: 180, h: 60 },
  { xOff:  700, w: 250, h:  90 }, { xOff: 1100, w: 200, h: 70 },
  { xOff: 1500, w: 260, h:  85 }, { xOff: 2000, w: 210, h: 65 },
  { xOff: 2600, w: 230, h:  80 }, { xOff: 3200, w: 195, h: 60 },
  { xOff: 3700, w: 245, h:  90 }, { xOff: 4300, w: 215, h: 70 },
  { xOff: 4900, w: 250, h:  80 },
];
const FRONT_HILLS = [
  { xOff:  150, w: 270, h: 110 }, { xOff:  600, w: 240, h: 100 },
  { xOff: 1050, w: 290, h: 120 }, { xOff: 1700, w: 260, h: 105 },
  { xOff: 2200, w: 275, h: 115 }, { xOff: 2800, w: 250, h: 100 },
  { xOff: 3400, w: 285, h: 120 }, { xOff: 4000, w: 255, h: 105 },
  { xOff: 4600, w: 270, h: 110 },
];

// ─── Fond ─────────────────────────────────────────────────────────────────────

/**
 * Dispatcher : sélectionne la fonction de fond selon bgTheme.
 * @param {boolean} bossArena  Si true, dessine l'arène du boss (priorité max).
 */
export function drawBackground(ctx, camX, W, H, camera, bgTheme = 'DAY', bossArena = false) {
  if (bossArena)                 { drawBossArenaBackground(ctx, W, H);                 return; }
  if (bgTheme === 'UNDERGROUND') { drawUndergroundBackground(ctx, camX, W, H, camera); return; }
  // Guard A5 : les nuages (dans drawDayBackground) ne sont JAMAIS dessinés
  // pour le thème CASTLE ni pour l'arène boss — les deux cas sont interceptés ci-dessus.
  if (bgTheme === 'CASTLE')      { drawCastleBackground(ctx, camX, W, H, camera);      return; }
  drawDayBackground(ctx, camX, W, H, camera);
}

// ─── Arène Boss ───────────────────────────────────────────────────────────────

// Ordre de rendu strict niveau boss (respecté par drawBackground + marioRenderSystem) :
//   1. Fond noir           ← drawBossArenaBackground
//   2. Lave (BRIDGE_Y→H)  ← drawBossArenaBackground
//   3. Torches             ← drawBossArenaBackground
//   4. Murs + plafond      ← marioRenderSystem (tiles)
//   5. Pont                ← marioRenderSystem (tiles, par-dessus la lave)
//   6. Plateformes lat.    ← marioRenderSystem (tiles)
//   7. Bowser              ← marioRenderSystem
//   8. Boules de feu       ← marioRenderSystem
//   9. Mario               ← marioRenderSystem
//  10. Hache               ← marioRenderSystem
function drawBossArenaBackground(ctx, W, H) {
  const now = Date.now();

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.shadowColor = '#FF4400';
  ctx.shadowBlur  = 20;

  ctx.fillStyle = '#CC2200';
  ctx.fillRect(0, BOSS_BRIDGE_Y, W, H - BOSS_BRIDGE_Y);

  ctx.fillStyle = '#FF3300';
  ctx.fillRect(0, BOSS_BRIDGE_Y + 10, W, H - BOSS_BRIDGE_Y - 10);

  ctx.fillStyle = '#FF6600';
  for (let i = 0; i < 5; i++) {
    const lx = 150 + i * 330;
    const ly = BOSS_BRIDGE_Y + 28 + Math.sin(now * 0.003 + i * 1.3) * 8;
    ctx.beginPath();
    ctx.arc(lx, ly, 32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ── Torches (x=48, 400, 1200, 1872) ──────────────────────────────────────
  const TORCH_Y = HILL_WORLD_Y - 300;  // 920-300=620
  for (let i = 0; i < 4; i++) {
    const tx     = [48, 400, 1200, 1872][i];
    const scaleX = Math.sin(now * 0.009 + i * 1.1) * 0.35 + 1.0;

    // Manche
    ctx.fillStyle = '#4A2000';
    ctx.fillRect(tx - 5, TORCH_Y, 10, 44);

    // Flamme
    ctx.save();
    ctx.translate(tx, TORCH_Y);
    ctx.scale(scaleX, 1);
    ctx.shadowColor = '#FF6600';
    ctx.shadowBlur  = 24;
    // Corps de la flamme
    ctx.fillStyle = '#FF4400';
    ctx.beginPath();
    ctx.ellipse(0, -8, 11, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cœur jaune-orange
    ctx.fillStyle = '#FFCC00';
    ctx.beginPath();
    ctx.ellipse(0, -12, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Fond Extérieur / Jour (thème DAY). */
function drawDayBackground(ctx, camX, W, H, camera) {
  const groundScreenY = camera
    ? Math.max(HUD_H + 1, Math.round((HILL_WORLD_Y - camera.y) * camera.zoom))
    : Math.round(H * 0.75);

  const skyKey = `sky_${groundScreenY}`;
  if (!GRADIENT_CACHE[skyKey]) {
    const g = ctx.createLinearGradient(0, HUD_H, 0, groundScreenY);
    g.addColorStop(0, C.SKY_TOP);
    g.addColorStop(1, C.SKY_BOT);
    GRADIENT_CACHE[skyKey] = g;
  }
  ctx.fillStyle = GRADIENT_CACHE[skyKey];
  ctx.fillRect(0, HUD_H, W, groundScreenY - HUD_H);

  ctx.fillStyle = C.BRICK_DRK;
  ctx.fillRect(0, groundScreenY, W, H - groundScreenY);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, HUD_H, W, H - HUD_H);
  ctx.clip();

  for (const c of CLOUD_TEMPLATES) {
    const x = ((c.xOff - camX * 0.15) % (W + 300) + (W + 300)) % (W + 300) - 200;
    const y = Math.max(HUD_H + 20, c.y);
    drawCloud(ctx, x, y, c.blobs);
  }

  ctx.save();
  ctx.globalAlpha = 0.75;
  for (const d of BACK_HILLS) {
    const x = ((d.xOff - camX * 0.3) % (W + d.w) + (W + d.w)) % (W + d.w) - d.w;
    drawHillBezier(ctx, x, groundScreenY, d.w, d.h, '#2D8A00');
  }
  ctx.restore();

  for (const d of FRONT_HILLS) {
    const x = ((d.xOff - camX * 0.5) % (W + d.w) + (W + d.w)) % (W + d.w) - d.w;
    drawHillBezier(ctx, x, groundScreenY, d.w, d.h, '#3AA000');
  }

  ctx.restore();
}

/** Fond Souterrain (thème UNDERGROUND). */
function drawUndergroundBackground(ctx, camX, W, H, camera) {
  ctx.fillStyle = '#0d0d1a';
  ctx.fillRect(0, HUD_H, W, H - HUD_H);

  if (!GRADIENT_CACHE['ug']) {
    const g = ctx.createLinearGradient(0, HUD_H, 0, H);
    g.addColorStop(0, '#1a0a2e');
    g.addColorStop(1, '#0d0d1a');
    GRADIENT_CACHE['ug'] = g;
  }
  ctx.fillStyle = GRADIENT_CACHE['ug'];
  ctx.fillRect(0, HUD_H, W, H - HUD_H);

  // ── Plafond visuel de briques ──────────────────────────────────────────────
  const ceilY = HUD_H + 48;
  const zoom  = camera?.zoom ?? 1;
  const xOff  = camera ? -(camX * zoom % (TILE * zoom)) : 0;
  const tileW = TILE * zoom;
  for (let tx = xOff - tileW; tx < W + tileW; tx += tileW) {
    ctx.fillStyle = '#4A2000';
    ctx.fillRect(tx, ceilY, tileW - 2, tileW - 2);
    ctx.fillStyle = '#8B3A0C';
    ctx.fillRect(tx + 2, ceilY + 2, tileW - 6, tileW - 6);
  }

  // ── Stalactites ────────────────────────────────────────────────────────────
  const spacing    = 300;
  const zoom2      = camera?.zoom ?? 1;
  const firstStX   = Math.floor(camX / spacing) * spacing;
  for (let wx = firstStX - spacing; wx < camX + W / zoom2 + spacing; wx += spacing) {
    const sx = (wx - camX) * zoom2;
    if (sx < -20 || sx > W + 20) continue;
    ctx.fillStyle = '#555555';
    ctx.beginPath();
    ctx.moveTo(sx - 6,  ceilY + tileW - 2);
    ctx.lineTo(sx + 6,  ceilY + tileW - 2);
    ctx.lineTo(sx,       ceilY + tileW + 20);
    ctx.closePath();
    ctx.fill();
  }

  // ── Particules de poussière ────────────────────────────────────────────────
  for (const d of DUST) {
    d.y += d.speed;
    if (d.y > H) { d.y = HUD_H + 60; d.x = Math.random() * W; }
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(d.x, d.y, 2, 2);
  }
}

/** Fond Château (thème CASTLE). */
function drawCastleBackground(ctx, camX, W, H, camera) {
  if (!GRADIENT_CACHE['castle']) {
    const g = ctx.createLinearGradient(0, HUD_H, 0, H);
    g.addColorStop(0, '#0d0d0d');
    g.addColorStop(1, '#1a0000');
    GRADIENT_CACHE['castle'] = g;
  }
  ctx.fillStyle = GRADIENT_CACHE['castle'];
  ctx.fillRect(0, HUD_H, W, H - HUD_H);

  // ── Plafond de pierres ─────────────────────────────────────────────────────
  const ceilY = HUD_H + 48;
  const zoom  = camera?.zoom ?? 1;
  const xOff  = camera ? -(camX * zoom % (TILE * zoom)) : 0;
  const tileW = TILE * zoom;
  for (let tx = xOff - tileW; tx < W + tileW; tx += tileW) {
    ctx.fillStyle = '#333333';
    ctx.fillRect(tx, ceilY, tileW - 2, tileW - 2);
    ctx.fillStyle = '#444444';
    ctx.fillRect(tx + 2, ceilY + 2, tileW - 6, tileW - 6);
  }

  // ── Torches tous les 600 px monde ─────────────────────────────────────────
  const torchSpacing = 600;
  const zoom3        = camera?.zoom ?? 1;
  const firstTX      = Math.floor(camX / torchSpacing) * torchSpacing;
  const t            = Date.now() * 0.001;

  for (let wx = firstTX - torchSpacing; wx < camX + W / zoom3 + torchSpacing; wx += torchSpacing) {
    const sx = (wx - camX) * zoom3;
    if (sx < -30 || sx > W + 30) continue;

    const wallY = HUD_H + 100;

    // Lueur orangée
    const glow = ctx.createRadialGradient(sx, wallY, 0, sx, wallY, 60);
    glow.addColorStop(0, 'rgba(255,100,0,0.18)');
    glow.addColorStop(1, 'rgba(255,100,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 60, wallY - 60, 120, 120);

    // Manche
    ctx.fillStyle = '#4A2000';
    ctx.fillRect(sx - 4, wallY, 8, 20);

    // Flamme animée
    const scaleX = 0.8 + Math.sin(t * 8 + wx * 0.01) * 0.2;
    ctx.save();
    ctx.translate(sx, wallY);
    ctx.scale(scaleX, 1);
    ctx.fillStyle = '#FF6600';
    ctx.beginPath();
    ctx.ellipse(0, -8, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFAA00';
    ctx.beginPath();
    ctx.ellipse(0, -10, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ─── Blocs ────────────────────────────────────────────────────────────────────
export function drawBlock(ctx, x, y, type) {
  const T = TILE;

  if (type === 'ground' || type === 'ground_underground') {
    const GH   = 6;
    const main = type === 'ground_underground' ? '#8B3A0C' : C.BRICK;
    const dark = type === 'ground_underground' ? '#5C2000' : C.BRICK_DRK;
    const grass = type === 'ground_underground' ? '#1A4500' : C.GRASS;

    ctx.fillStyle = main;
    ctx.fillRect(x, y + GH, T, T - GH);

    ctx.fillStyle = dark;
    const bW = 48, bH = 24;
    for (let row = 0; row < Math.ceil((T - GH) / bH); row++) {
      const ry  = y + GH + row * bH;
      const off = row % 2 === 0 ? 0 : bW / 2;
      for (let col = -1; col < 3; col++) {
        const rx = x + col * bW + off;
        ctx.fillRect(rx - 1, ry - 1, 2, bH + 2);
      }
      ctx.fillRect(x - 1, ry - 1, T + 2, 2);
    }
    ctx.fillStyle = grass;
    ctx.fillRect(x, y, T, GH);
    return;
  }

  if (type === 'ground_castle') {
    ctx.fillStyle = '#555555';
    ctx.fillRect(x, y, T, T);
    ctx.strokeStyle = '#333333';
    ctx.lineWidth   = 2;
    ctx.beginPath(); ctx.moveTo(x, y + T / 2); ctx.lineTo(x + T, y + T / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + T, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + T / 2, y); ctx.lineTo(x + T / 2, y + T / 2); ctx.stroke();
    return;
  }

  if (type === 'bridge') {
    // Planches de bois brun avec veines et clous
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x, y, T, T);
    ctx.fillStyle = '#6B2E0A';
    for (let g = 8; g < T; g += 14) ctx.fillRect(x, y + g, T, 2);
    // Clous aux coins
    ctx.fillStyle = '#4A1C06';
    ctx.fillRect(x + 3, y + 3, 5, 5);
    ctx.fillRect(x + T - 8, y + 3, 5, 5);
    // Reflet du haut
    ctx.fillStyle = 'rgba(255,200,150,0.18)';
    ctx.fillRect(x, y, T, 5);
    // Bord ombre en bas
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x, y + T - 4, T, 4);
    return;
  }

  if (type === 'brick') {
    ctx.fillStyle = C.BRICK;
    ctx.fillRect(x, y, T, T);
    ctx.strokeStyle = C.BRICK_DRK;
    ctx.lineWidth   = 2;
    for (let row = 0; row < 3; row++) {
      const ry  = y + row * 16;
      const off = row % 2 === 0 ? 0 : 24;
      ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x + T, ry); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + off, ry); ctx.lineTo(x + off, ry + 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + off + 24, ry); ctx.lineTo(x + off + 24, ry + 16); ctx.stroke();
    }
    // Bord clair
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(x, y, T, 3);
    ctx.fillRect(x, y, 3, T);
    return;
  }

  const isUsed = type === 'used';
  ctx.fillStyle  = isUsed ? C.USED_FILL : C.Q_FILL;
  ctx.fillRect(x, y, T, T);
  ctx.strokeStyle = isUsed ? C.USED_EDGE : C.Q_EDGE;
  ctx.lineWidth   = 4;
  ctx.strokeRect(x + 2, y + 2, T - 4, T - 4);

  ctx.fillStyle = '#FFFFFF';
  ctx.font      = `bold 14px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText(isUsed ? '-' : '?', x + T / 2, y + T * 0.72);
}

// ─── Tuyau ────────────────────────────────────────────────────────────────────
export function drawPipe(ctx, x, y, h) {
  const PW = 64;   // largeur du corps
  const CW = 80;   // largeur du chapeau (8px de débord de chaque côté)
  const CH = 18;   // hauteur du chapeau
  const cx = x - 8; // chapeau décalé de 8px à gauche (CW-PW)/2

  // Corps
  const gBody = ctx.createLinearGradient(x, y, x + PW, y);
  gBody.addColorStop(0,   '#008000');
  gBody.addColorStop(0.5, C.PIPE_LIT);
  gBody.addColorStop(1,   '#005000');
  ctx.fillStyle = gBody;
  ctx.fillRect(x, y + CH, PW, h - CH);

  // Chapeau
  const gCap = ctx.createLinearGradient(cx, y, cx + CW, y);
  gCap.addColorStop(0,   '#008000');
  gCap.addColorStop(0.5, '#00EE00');
  gCap.addColorStop(1,   '#004400');
  ctx.fillStyle = gCap;
  ctx.fillRect(cx, y, CW, CH);

  // Bordures gauche et droite du chapeau
  ctx.fillStyle = '#007700';
  ctx.fillRect(cx,           y, 2, CH);
  ctx.fillRect(cx + CW - 2,  y, 2, CH);

  // Reflet gauche
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x + 4,        y + CH, 6, h - CH); // corps
  ctx.fillRect(cx + 6,       y,      6, CH);      // chapeau

  // Ombre droite
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(x + PW - 8,   y + CH, 4, h - CH); // corps
  ctx.fillRect(cx + CW - 8,  y,      4, CH);      // chapeau
}

// ─── Buisson ──────────────────────────────────────────────────────────────────
function drawBush(ctx, x, y) {
  const base = y - 8; // posé sur la bande d'herbe (GRASS_HEIGHT = 8px)
  ctx.fillStyle = C.GRASS;
  ctx.beginPath(); ctx.arc(x + 0,  base - 16, 16, Math.PI, 0, false); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 27, base - 22, 22, Math.PI, 0, false); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 57, base - 16, 16, Math.PI, 0, false); ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 16, base - 16, 96, 16);
}

// ─── Champignon ──────────────────────────────────────────────────────────────
function drawMushroom(ctx, x, y) {
  ctx.fillStyle = '#CC0000';
  ctx.beginPath(); ctx.arc(x + 14, y + 14, 14, Math.PI, 0, false); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  for (const [dx, dy] of [[-4, -2], [4, -4], [10, 0]]) {
    ctx.beginPath(); ctx.arc(x + 14 + dx, y + 14 + dy, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = C.M_SKIN;
  ctx.fillRect(x + 1, y + 14, 26, 12);
}

// ─── Étoile ──────────────────────────────────────────────────────────────────
function drawStar(ctx, x, y) {
  const cx = x + 14, cy = y + 14;
  ctx.fillStyle = 'rgba(255,215,0,0.3)';
  ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFD700';
  ctx.strokeStyle = '#C8A000';
  ctx.lineWidth   = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a   = (i * Math.PI / 5) - Math.PI / 2;
    const r   = i % 2 === 0 ? 16 : 7;
    const px  = cx + Math.cos(a) * r;
    const py  = cy + Math.sin(a) * r;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

// ─── Pièce ────────────────────────────────────────────────────────────────────
function drawCoin(ctx, x, y) {
  const cx = x + 8, cy = y + 8;
  const g  = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 9);
  g.addColorStop(0, '#FFE44D');
  g.addColorStop(1, '#C8A000');
  ctx.fillStyle   = g;
  ctx.strokeStyle = '#8B6914';
  ctx.lineWidth   = 1.5;
  ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath(); ctx.arc(cx - 3, cy - 3, 3, 0, Math.PI * 2); ctx.fill();
}

// ─── Drapeau ─────────────────────────────────────────────────────────────────
function drawFlag(ctx, x, y) {
  const poleH = 320;
  ctx.fillStyle = '#888888';
  ctx.fillRect(x + 16, y - poleH + 48, 8, poleH);
  ctx.fillStyle = C.GRASS;
  ctx.fillRect(x + 24, y - poleH + 50, 64, 48);
  ctx.fillStyle = '#FFD700';
  ctx.beginPath(); ctx.arc(x + 20, y - poleH + 50, 7, 0, Math.PI * 2); ctx.fill();
}

// ─── Koopa ───────────────────────────────────────────────────────────────────
function drawKoopa(ctx, x, y, koopaState, direction) {
  ctx.save();
  if (direction > 0) { ctx.scale(-1, 1); ctx.translate(-x * 2 - 28, 0); }

  if (koopaState === 'shell' || koopaState === 'shell_slide') {
    const cx = x + 14;
    ctx.fillStyle = '#00A800';
    ctx.beginPath(); ctx.ellipse(cx, y + 12, 14, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#007700';
    for (const [dx, dy] of [[-5, -4], [5, -4], [-5, 4], [5, 4], [0, -9], [0, 8]]) {
      ctx.beginPath(); ctx.arc(cx + dx, y + 12 + dy, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#00CC00'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, y + 12, 14, 12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore(); return;
  }

  // Walk : carapace + tête + pattes
  const cx = x + 14;
  ctx.fillStyle = '#00A800';
  ctx.beginPath(); ctx.ellipse(cx, y + 22, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#007700';
  for (const [dx, dy] of [[-4, -6], [4, -6], [0, -12], [-4, 4], [4, 4], [0, 10]]) {
    ctx.beginPath(); ctx.arc(cx + dx, y + 22 + dy, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = C.M_SKIN;
  ctx.beginPath(); ctx.ellipse(cx, y + 6, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(cx + 4, y + 5, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.beginPath(); ctx.arc(cx + 5, y + 5, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.M_BROWN;
  ctx.fillRect(cx, y + 1, 9, 2);
  ctx.fillStyle = C.M_SKIN;
  ctx.fillRect(cx - 5, y + 13, 10, 5);
  ctx.fillStyle = C.M_SKIN;
  for (const [fx, fy] of [[-11, 31], [-4, 34], [5, 34], [5, 31]]) {
    ctx.fillRect(cx + fx, y + fy, 6, 8);
  }
  ctx.restore();
}

// ─── Piranha Plant ────────────────────────────────────────────────────────────
function drawPiranhaPlant(ctx, pipeX, pipeTopY, extendY) {
  if (extendY <= 0) return;
  const stemX = pipeX + 18;
  const stemTop = pipeTopY - extendY;

  ctx.save();
  ctx.beginPath(); ctx.rect(pipeX, pipeTopY - extendY - 40, TILE, extendY + 40); ctx.clip();

  // Tige
  ctx.fillStyle = C.GRASS;
  ctx.fillRect(stemX - 6, stemTop, 12, extendY);

  // Feuilles
  const leafY = stemTop + extendY * 0.55;
  ctx.fillStyle = '#00D800';
  ctx.save(); ctx.translate(stemX - 6, leafY); ctx.rotate(-0.524);
  ctx.beginPath(); ctx.ellipse(-7, 0, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(stemX + 6, leafY); ctx.rotate(0.524);
  ctx.beginPath(); ctx.ellipse(7, 0, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();

  // Tête (seulement si assez sortie)
  if (extendY >= 20) {
    const hx = stemX, hy = stemTop + 14;
    ctx.fillStyle = '#CC0000';
    ctx.beginPath(); ctx.ellipse(hx, hy, 16, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(hx, hy, 16, 14, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FF6666';
    ctx.beginPath(); ctx.ellipse(hx, hy + 4, 11, 9, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 6; i++) {
      const tx = hx - 10 + i * 4;
      ctx.fillRect(tx, i % 2 === 0 ? hy + 1 : hy - 5, 3, 5);
    }
  }
  ctx.restore();
}

// ─── Mario NES (primitives canvas) ───────────────────────────────────────────
function _marioTransforms(ctx, x, y, h, animState, skidding, facing) {
  const pivX = x + 12, pivY = y + h;
  if (facing < 0) { ctx.translate(pivX * 2 + 0, 0); ctx.scale(-1, 1); }
  if (skidding) {
    ctx.translate(pivX, pivY); ctx.rotate(-0.175); ctx.translate(-pivX, -pivY);
  } else if (animState === 'jump') {
    ctx.translate(pivX, y + h / 2); ctx.rotate(0.18); ctx.translate(-pivX, -(y + h / 2));
  }
}

function drawMarioSmall(ctx, x, y, animState, facing, opts = {}) {
  const { skidding = false, scaleY = 1 } = opts;
  ctx.save();
  if (scaleY !== 1) {
    ctx.translate(x + 12, y + 32); ctx.scale(1, scaleY); ctx.translate(-(x + 12), -(y + 32));
  }
  _marioTransforms(ctx, x, y, 32, animState, skidding, facing);

  // Casquette
  ctx.fillStyle = C.M_RED;
  ctx.fillRect(x - 1, y, 26, 7);
  ctx.beginPath(); ctx.arc(x + 12, y + 2, 12, Math.PI, 0, true); ctx.fill();

  // Visage
  ctx.fillStyle = C.M_SKIN;
  ctx.fillRect(x + 2, y + 7, 20, 10);

  // Yeux
  ctx.fillStyle = C.M_BROWN;
  ctx.fillRect(x + 6,  y + 9,  2, 2);
  ctx.fillRect(x + 14, y + 9,  2, 2);

  // Nez + moustache
  ctx.fillStyle = C.M_SKIN;
  ctx.fillRect(x + 9, y + 12, 6, 4);
  ctx.fillStyle = C.M_BROWN;
  ctx.fillRect(x + 2,  y + 15, 8, 3);
  ctx.fillRect(x + 14, y + 15, 8, 3);

  // Corps / salopette
  ctx.fillStyle = C.M_RED;
  ctx.fillRect(x + 3, y + 17, 18, 7);
  ctx.fillStyle = C.M_SKIN;
  ctx.fillRect(x + 6,  y + 17, 4, 5);
  ctx.fillRect(x + 14, y + 17, 4, 5);

  // Jambes / chaussures
  ctx.fillStyle = C.M_BROWN;
  const walkF = animState === 'walk' ? Math.floor(Date.now() / 133) % 2 : 0;
  if (animState === 'jump') {
    ctx.fillStyle = C.M_SKIN;
    ctx.fillRect(x - 2, y + 9,  4, 7);
    ctx.fillRect(x + 22, y + 9, 4, 7);
    ctx.fillStyle = C.M_BROWN;
    ctx.fillRect(x + 3,  y + 24, 8, 8);
    ctx.fillRect(x + 13, y + 24, 8, 8);
  } else if (walkF === 0) {
    ctx.fillRect(x + 3,  y + 22, 8, 10);
    ctx.fillRect(x + 13, y + 25, 8, 7);
  } else {
    ctx.fillRect(x + 3,  y + 25, 8, 7);
    ctx.fillRect(x + 13, y + 22, 8, 10);
  }
  ctx.restore();
}

function drawMarioSuper(ctx, x, y, animState, facing, opts = {}) {
  const { skidding = false, scaleY = 1 } = opts;
  ctx.save();
  if (scaleY !== 1) {
    ctx.translate(x + 12, y + 56); ctx.scale(1, scaleY); ctx.translate(-(x + 12), -(y + 56));
  }
  _marioTransforms(ctx, x, y, 56, animState, skidding, facing);

  // Casquette (10 px)
  ctx.fillStyle = C.M_RED;
  ctx.fillRect(x - 1, y, 26, 10);
  ctx.beginPath(); ctx.arc(x + 12, y + 3, 12, Math.PI, 0, true); ctx.fill();

  // Visage (12 px)
  ctx.fillStyle = C.M_SKIN;
  ctx.fillRect(x + 2, y + 10, 20, 12);
  ctx.fillStyle = C.M_BROWN;
  ctx.fillRect(x + 6,  y + 12, 2, 2);
  ctx.fillRect(x + 14, y + 12, 2, 2);
  ctx.fillStyle = C.M_SKIN;
  ctx.fillRect(x + 9, y + 16, 6, 4);
  ctx.fillStyle = C.M_BROWN;
  ctx.fillRect(x + 2,  y + 19, 8, 3);
  ctx.fillRect(x + 14, y + 19, 8, 3);

  // Chemise visible (8 px)
  ctx.fillStyle = C.M_SKIN;
  ctx.fillRect(x + 3, y + 22, 18, 8);

  // Salopette (14 px)
  ctx.fillStyle = C.M_RED;
  ctx.fillRect(x + 2, y + 30, 20, 14);
  ctx.fillStyle = C.M_SKIN;
  ctx.fillRect(x + 5,  y + 30, 5, 7);
  ctx.fillRect(x + 14, y + 30, 5, 7);
  ctx.fillRect(x + 8,  y + 38, 3, 3);
  ctx.fillRect(x + 13, y + 38, 3, 3);

  // Jambes (12 px)
  ctx.fillStyle = C.M_BROWN;
  const walkF = animState === 'walk' ? Math.floor(Date.now() / 133) % 2 : 0;
  if (animState === 'jump') {
    ctx.fillStyle = C.M_SKIN;
    ctx.fillRect(x - 3, y + 13, 5, 10);
    ctx.fillRect(x + 22, y + 13, 5, 10);
    ctx.fillStyle = C.M_BROWN;
    ctx.fillRect(x + 2,  y + 44, 10, 12);
    ctx.fillRect(x + 12, y + 44, 10, 12);
  } else if (walkF === 0) {
    ctx.fillRect(x + 2,  y + 42, 10, 14);
    ctx.fillRect(x + 12, y + 44, 10, 12);
  } else {
    ctx.fillRect(x + 2,  y + 44, 10, 12);
    ctx.fillRect(x + 12, y + 42, 10, 14);
  }
  ctx.restore();
}

/**
 * Point d'entrée rendu du joueur. Gère SMALL / SUPER et animations.
 * @param {object} player  composant 'player' (state, skidding, idleTimer…)
 */
export function drawPlayer(ctx, x, y, animState, player = {}) {
  const isSuper   = player.state === 'SUPER';
  const h         = isSuper ? 56 : 32;

  // Respiration idle (C4)
  const idleS = player.idleTimer > 120
    ? 1 + Math.sin(player.idleTimer * Math.PI / 30) * 0.03
    : 1;
  const opts = { skidding: player.skidding, scaleY: idleS };

  // Miroir selon direction
  const facing = player.facing ?? 1;

  if (isSuper) drawMarioSuper(ctx, x, y, animState, facing, opts);
  else         drawMarioSmall(ctx, x, y, animState, facing, opts);
}

// ─── Goomba ───────────────────────────────────────────────────────────────────
export function drawGoomba(ctx, x, y, state) {
  const sY = state === 'squish' ? 0.5 : 1;
  ctx.save();
  if (sY !== 1) { ctx.translate(x + 24, y + 48); ctx.scale(1, sY); ctx.translate(-(x + 24), -(y + 48)); }

  ctx.fillStyle = '#C84000';
  ctx.beginPath(); ctx.ellipse(x + 24, y + 24, 22, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F4C27F';
  ctx.beginPath(); ctx.ellipse(x + 24, y + 28, 14, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1A0000';
  ctx.fillRect(x + 10, y + 18, 8, 7); ctx.fillRect(x + 30, y + 18, 8, 7);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + 11, y + 19, 4, 4); ctx.fillRect(x + 31, y + 19, 4, 4);
  ctx.fillStyle = '#1A0000';
  ctx.fillRect(x + 6,  y + 34, 14, 6); ctx.fillRect(x + 28, y + 34, 14, 6);
  ctx.restore();
}

function _hudEaseOut(t) {
  return 1 - (1 - t) ** 2;
}

function _hudFillGoldShadow(ctx, text, x, y) {
  ctx.fillStyle = '#8B6000';
  ctx.fillText(text, x + 3, y + 3);
  ctx.fillStyle = '#FFD700';
  ctx.fillText(text, x, y);
}

function _hudFillWhiteBlackShadow(ctx, text, x, y) {
  ctx.fillStyle = '#000000';
  ctx.fillText(text, x + 4, y + 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(text, x, y);
}

function drawHudTopBar(ctx, W, gameState) {
  const score = String(gameState.score ?? 0).padStart(6, '0');
  const lives = gameState.lives ?? 3;
  const coins = String(gameState.coins ?? 0).padStart(2, '0');
  const timer = gameState.timer ?? 300;

  const BAR   = HUD_H;
  const labY  = 8;
  const valY  = labY + Math.round(20 * 1.8);

  ctx.fillStyle = 'rgba(26,26,26,0.82)';
  ctx.fillRect(0, 0, W, BAR);

  ctx.font         = `bold 10px ${FONT_UI}`;
  ctx.textBaseline = 'top';
  ctx.shadowColor  = '#000';
  ctx.shadowBlur   = 2;

  const label = (text, x, y) => {
    ctx.fillStyle = '#AAAAAA';
    ctx.fillText(text, x, y);
  };
  const value = (text, x, y, color = '#FFFFFF') => {
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  };
  const sep = (x) => {
    ctx.fillStyle = '#444444';
    ctx.fillRect(x, 6, 1, BAR - 12);
  };

  ctx.textAlign = 'left';
  label('PLAYER', 80, labY);
  value(score, 80, valY);

  if (gameState.godMode && Math.floor((gameState._hudFrame ?? 0) / 30) % 2 === 0) {
    ctx.fillStyle = '#FFD700';
    ctx.fillText('[GOD]', 260, valY);
  }

  sep(380);

  ctx.fillStyle = '#FFD700';
  ctx.beginPath(); ctx.arc(420, 22, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#C8A000'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(420, 22, 7, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 2;
  value(`×${coins}`, 434, 14);

  sep(620);

  const rawId   = gameState.levelId ?? '1-1';
  const worldId = rawId.replace('-', ' - ');
  ctx.textAlign = 'center';
  label('WORLD',    760, labY);
  value(worldId,    760, valY);

  sep(960);

  const timeColor = timer <= 100 ? '#FF4444' : '#FFFFFF';
  label('TIME',   1100, labY);
  value(String(timer), 1100, valY, timeColor);

  sep(1300);

  ctx.textAlign = 'left';
  label('LIVES',  1500, labY);
  const mx = 1500, my = valY - 4;
  ctx.fillStyle = '#E52521'; ctx.fillRect(mx, my - 7, 14, 4);
  ctx.fillStyle = '#F4C27F'; ctx.fillRect(mx + 1, my - 4, 12, 5);
  ctx.fillStyle = '#E52521'; ctx.fillRect(mx + 2, my + 1, 10, 5);
  ctx.fillStyle = '#3D1C02'; ctx.fillRect(mx + 2, my + 6, 4, 4);
  ctx.fillStyle = '#3D1C02'; ctx.fillRect(mx + 8, my + 6, 4, 4);
  ctx.shadowBlur = 2;
  value(`×${lives}`, 1520, 14);

  ctx.shadowBlur = 0;
}

function drawHudPhaseOverlays(ctx, W, H, gameState) {
  const phase = gameState.phase ?? 'playing';
  const age   = 180 - (gameState.phaseTimer ?? 0);

  if (phase === 'clear') {
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.shadowBlur = 0;
    const nid = gameState.nextLevelId;
    if (nid === 'BOSS') {
      ctx.font = `bold 16px ${FONT_UI}`;
      ctx.fillStyle = '#CC0000';
      ctx.fillText("BOWSER'S CASTLE", W / 2, H / 2 - 20);
      ctx.font = `bold 10px ${FONT_UI}`;
      ctx.fillStyle = '#FF6600';
      ctx.fillText('PREPARE YOURSELF !', W / 2, H / 2 + 40);
    } else if (nid) {
      const wtxt = `WORLD ${nid.replace('-', ' - ')}`;
      ctx.font = `bold 48px ${FONT_UI}`;
      _hudFillWhiteBlackShadow(ctx, wtxt, W / 2, H / 2);
    } else {
      const full = 'COURSE CLEAR !';
      const tw   = _hudTypewriterVisible(full, age, 3);
      ctx.font = `bold 28px ${FONT_UI}`;
      ctx.textBaseline = 'middle';
      _hudFillGoldShadow(ctx, tw, W / 2, H / 2);
      ctx.textBaseline = 'top';
    }
    return;
  }

  if (phase === 'castle_clear') {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.shadowBlur = 0;
    ctx.font = `bold 14px ${FONT_UI}`;
    ctx.textBaseline = 'middle';
    const lines = ['THANK YOU MARIO !', 'BUT OUR PRINCESS IS IN', 'ANOTHER CASTLE'];
    const totalChars = lines.reduce((s, l) => s + l.length, 0);
    const visible    = Math.min(totalChars, Math.max(0, Math.floor(age / 3)));
    let acc          = 0;
    let yi           = H / 2 - 80;
    const step       = Math.round(14 * 1.8);
    for (const line of lines) {
      const start = acc;
      const take  = Math.min(line.length, Math.max(0, visible - start));
      if (take > 0) _hudFillGoldShadow(ctx, line.slice(0, take), W / 2, yi);
      acc += line.length;
      yi  += step;
    }
    ctx.textBaseline = 'top';
    return;
  }

  if (phase === 'gameover') {
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.shadowBlur = 0;
    const s  = age < 20 ? _hudEaseOut(age / 20) : 1;
    const oy = age >= 20 ? Math.sin(age * 0.1) * 2 : 0;
    ctx.save();
    ctx.translate(W / 2, H / 2 + oy);
    ctx.scale(s, s);
    ctx.font = `bold 36px ${FONT_UI}`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#880000';
    ctx.fillText('GAME OVER', 3, 3);
    ctx.fillStyle = '#FF0000';
    ctx.fillText('GAME OVER', 0, 0);
    ctx.textBaseline = 'top';
    ctx.restore();
    return;
  }

  if (phase === 'death') {
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.shadowBlur = 0;
    const lives = gameState.lives ?? 0;
    const msg   = `× ${lives}`;
    ctx.font = `bold 20px ${FONT_UI}`;
    ctx.fillStyle = '#000000';
    ctx.fillText(msg, W / 2 + 3, H / 2 + 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(msg, W / 2, H / 2);
  }
}

function _hudTypewriterVisible(str, ageFrames, cpt) {
  const n = Math.min(str.length, Math.max(0, Math.floor(ageFrames / cpt)));
  return str.slice(0, n);
}

// ─── HUD ─────────────────────────────────────────────────────────────────────
export function drawHUD(ctx, W, H, gameState) {
  ctx.save();
  drawHudTopBar(ctx, W, gameState);
  drawHudPhaseOverlays(ctx, W, H, gameState);
  ctx.restore();
}

// ─── Bowser ───────────────────────────────────────────────────────────────────
/** Helper : chemin rect arrondi. */
function _rr(ctx, rx, ry, rw, rh, r) {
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

/**
 * Rendu Bowser NES pixel-art (96×108px).
 * Palette fidèle NES, rotation et miroir directionnels.
 */
function drawBowser(ctx, x, y, bowser) {
  const W = 96, H = 108;
  const cx = x + W / 2;

  ctx.save();

  // ── Rotation de chute ─────────────────────────────────────────────────────
  if (bowser.rotation) {
    ctx.translate(cx, y + H / 2);
    ctx.rotate(bowser.rotation);
    ctx.translate(-cx, -(y + H / 2));
  }

  // ── Miroir selon direction ────────────────────────────────────────────────
  if (bowser.direction === -1) {
    ctx.translate(cx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-cx, 0);
  }

  // ── Queue (Bézier verte derrière le corps) ─────────────────────────────
  ctx.strokeStyle = '#1A6B00';
  ctx.lineWidth   = 12;
  ctx.lineCap     = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 74, y + 68);
  ctx.bezierCurveTo(x + 100, y + 50, x + 92, y + 28, x + 88, y + 18);
  ctx.stroke();

  // ── Cornes dorées ────────────────────────────────────────────────────────
  ctx.fillStyle = '#FFD700';
  // Gauche
  ctx.beginPath();
  ctx.moveTo(x + 15, y);
  ctx.lineTo(x + 5,  y + 18);
  ctx.lineTo(x + 25, y + 18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8B6000'; ctx.lineWidth = 2; ctx.stroke();
  // Droite
  ctx.beginPath();
  ctx.moveTo(x + 65, y);
  ctx.lineTo(x + 55, y + 18);
  ctx.lineTo(x + 75, y + 18);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // ── Bras gauche (tendu, menaçant) ────────────────────────────────────────
  ctx.save();
  ctx.translate(x - 2, y + 36);
  ctx.rotate(-0.28);
  ctx.fillStyle = '#C8800A';
  ctx.fillRect(-16, 0, 22, 13);
  ctx.strokeStyle = '#1A0A00'; ctx.lineWidth = 1; ctx.strokeRect(-16, 0, 22, 13);
  // Griffes
  ctx.fillStyle = '#FFFFFF';
  for (let c = 0; c < 3; c++) {
    ctx.beginPath();
    ctx.moveTo(-16 + c * 7, 13); ctx.lineTo(-16 + c * 7 + 5, 13);
    ctx.lineTo(-16 + c * 7 + 2.5, 21); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // ── Bras droit ─────────────────────────────────────────────────────────
  ctx.save();
  ctx.translate(x + 82, y + 36);
  ctx.rotate(0.28);
  ctx.fillStyle = '#C8800A';
  ctx.fillRect(-4, 0, 22, 13);
  ctx.strokeStyle = '#1A0A00'; ctx.lineWidth = 1; ctx.strokeRect(-4, 0, 22, 13);
  ctx.fillStyle = '#FFFFFF';
  for (let c = 0; c < 3; c++) {
    ctx.beginPath();
    ctx.moveTo(-4 + c * 7, 13); ctx.lineTo(-4 + c * 7 + 5, 13);
    ctx.lineTo(-4 + c * 7 + 2.5, 21); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // ── Pattes ───────────────────────────────────────────────────────────────
  ctx.fillStyle   = '#C8800A';
  ctx.strokeStyle = '#1A0A00';
  ctx.lineWidth   = 1;
  ctx.fillRect(x + 12, y + 74, 18, 18); ctx.strokeRect(x + 12, y + 74, 18, 18);
  ctx.fillRect(x + 50, y + 74, 18, 18); ctx.strokeRect(x + 50, y + 74, 18, 18);
  // Griffes de pied
  ctx.fillStyle = '#FFFFFF';
  for (let leg = 0; leg < 2; leg++) {
    const lx = x + 12 + leg * 38;
    for (let c = 0; c < 2; c++) {
      ctx.beginPath();
      ctx.moveTo(lx + c * 8,     y + 92);
      ctx.lineTo(lx + c * 8 + 6, y + 92);
      ctx.lineTo(lx + c * 8 + 3, y + 98); ctx.closePath(); ctx.fill();
    }
  }

  // ── Carapace verte ────────────────────────────────────────────────────────
  ctx.fillStyle = '#1A6B00';
  ctx.beginPath();
  ctx.ellipse(cx, y + 63, 36, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0F4500'; ctx.lineWidth = 2; ctx.stroke();
  // Motif hexagonal (6 lignes)
  ctx.strokeStyle = '#0F4500'; ctx.lineWidth = 1.5;
  const mc = { x: cx, y: y + 63 };
  const hexLines = [
    [mc.x - 14, mc.y, mc.x + 14, mc.y],
    [mc.x, mc.y - 12, mc.x, mc.y + 12],
    [mc.x - 10, mc.y - 6, mc.x + 10, mc.y + 6],
    [mc.x + 10, mc.y - 6, mc.x - 10, mc.y + 6],
  ];
  for (const [x1, y1, x2, y2] of hexLines) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  // Reflet carapace
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x + 11, y + 48, 7, 28);
  // Épines rouges (5 triangles au sommet)
  ctx.fillStyle = '#CC2200';
  for (let s = 0; s < 5; s++) {
    const sx = x + 14 + s * 12;
    ctx.beginPath();
    ctx.moveTo(sx + 4, y + 42);
    ctx.lineTo(sx,     y + 52);
    ctx.lineTo(sx + 8, y + 52);
    ctx.closePath(); ctx.fill();
  }

  // ── Tête ────────────────────────────────────────────────────────────────
  ctx.fillStyle = '#C8800A';
  _rr(ctx, x + 10, y + 14, 60, 36, 7); ctx.fill();
  ctx.strokeStyle = '#1A0A00'; ctx.lineWidth = 2; ctx.stroke();

  // Yeux blancs
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(x + 26, y + 27, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 54, y + 27, 8, 0, Math.PI * 2); ctx.fill();
  // Pupilles noires
  ctx.fillStyle = '#000000';
  ctx.beginPath(); ctx.arc(x + 27, y + 29, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 55, y + 29, 4, 0, Math.PI * 2); ctx.fill();
  // Narines
  ctx.fillStyle = '#8B4000';
  ctx.beginPath(); ctx.arc(x + 30, y + 37, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 50, y + 37, 3, 0, Math.PI * 2); ctx.fill();

  // Sourcils rouges inclinés
  ctx.save();
  ctx.translate(x + 26, y + 18); ctx.rotate(-0.38);
  ctx.fillStyle = '#8B0000'; ctx.fillRect(-8, -2.5, 16, 5); ctx.restore();
  ctx.save();
  ctx.translate(x + 54, y + 18); ctx.rotate(0.38);
  ctx.fillStyle = '#8B0000'; ctx.fillRect(-8, -2.5, 16, 5); ctx.restore();

  // Bouche + 4 dents
  ctx.fillStyle = '#1A0A00';
  ctx.beginPath(); ctx.arc(x + 40, y + 44, 13, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  for (let t = 0; t < 4; t++) ctx.fillRect(x + 27 + t * 7, y + 43, 5, 9);

  // ── Flash rouge sur hit ───────────────────────────────────────────────────
  if (bowser.hitTimer > 0) {
    ctx.fillStyle = `rgba(255,0,0,${0.55 * (bowser.hitTimer / 25)})`;
    ctx.beginPath();
    ctx.ellipse(cx, y + H / 2, W / 2, H / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // ── HP bar (non affectée par rotation/miroir) — y-24, largeur 96px ─────────
  if (!bowser.fallMode) {
    ctx.fillStyle = '#440000';
    ctx.fillRect(x, y - 24, W, 10);
    ctx.fillStyle = '#00CC00';
    ctx.fillRect(x, y - 24, W * Math.max(0, bowser.hp) / 10, 10);
    ctx.font      = `bold 11px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('BOWSER', x + W / 2, y - 27);
  }
}

// ─── Boule de feu ─────────────────────────────────────────────────────────────
function drawFireball(ctx, x, y) {
  ctx.save();
  // Bord extérieur
  ctx.fillStyle = '#CC2200';
  ctx.beginPath();
  ctx.arc(x + 10, y + 10, 10, 0, Math.PI * 2);
  ctx.fill();
  // Centre lumineux
  ctx.fillStyle = '#FF6600';
  ctx.beginPath();
  ctx.arc(x + 10, y + 10, 7, 0, Math.PI * 2);
  ctx.fill();
  // Éclat
  ctx.fillStyle = '#FFCC00';
  ctx.beginPath();
  ctx.arc(x + 8, y + 8, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ─── Lave ─────────────────────────────────────────────────────────────────────
function drawLava(ctx, x, y, w) {
  const alpha = 0.6 + Math.sin(Date.now() * 0.003) * 0.3;
  ctx.fillStyle = `rgba(255,68,0,${alpha})`;
  ctx.fillRect(x, y, w, 80);
  ctx.fillStyle = `rgba(255,140,0,${alpha * 0.6})`;
  ctx.fillRect(x, y, w, 20);

  // Petites vagues
  ctx.fillStyle = '#FF4400';
  for (let wx = x; wx < x + w; wx += 24) {
    const wh = 6 + Math.sin(Date.now() * 0.005 + wx * 0.05) * 4;
    ctx.fillRect(wx, y - wh, 16, wh);
  }
}

// ─── Axe ──────────────────────────────────────────────────────────────────────
function drawAxe(ctx, x, y) {
  ctx.fillStyle = '#888888';
  ctx.fillRect(x + 2, y + 20, 4, 44);
  ctx.fillRect(x,     y,      20, 20);
  ctx.strokeStyle = '#AAAAAA';
  ctx.lineWidth   = 2;
  ctx.strokeRect(x, y, 20, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 11px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('X', x + 10, y + 14);
}

function renderWorldBushes(ctx, world, camLeft, camRight) {
  for (const entity of world.query('bush', 'position')) {
    const pos = entity.get('position');
    if (pos.x > camRight || pos.x + 80 < camLeft) continue;
    drawBush(ctx, pos.x, pos.y);
  }
}

function renderWorldTiles(ctx, world, camLeft, camRight) {
  for (const entity of world.query('tile', 'position', 'bounds')) {
    const pos    = entity.get('position');
    const tile   = entity.get('tile');
    const bounds = entity.get('bounds');
    if (pos.x + bounds.w < camLeft || pos.x > camRight) continue;
    if (entity.has('pipe')) continue;
    if (entity.has('questionBlock')) {
      const qb = entity.get('questionBlock');
      const drawY = pos.y + (qb.bumpOffset ?? 0);
      drawBlock(ctx, pos.x, drawY, tile.drawType ?? (qb.state === 'used' ? 'used' : 'question'));
    } else if (entity.has('brickBlock')) {
      const bb = entity.get('brickBlock');
      const drawY = pos.y + (bb.bumpOffset ?? 0);
      drawBlock(ctx, pos.x, drawY, 'brick');
    } else {
      const type = tile.drawType ?? 'ground';
      for (let tx = pos.x; tx < pos.x + bounds.w && tx < camRight + TILE; tx += TILE) {
        if (tx + TILE >= camLeft) drawBlock(ctx, tx, pos.y, type);
      }
    }
  }
}

function renderWorldPipes(ctx, world, camLeft, camRight) {
  for (const entity of world.query('pipe', 'position')) {
    const pos  = entity.get('position');
    const pipe = entity.get('pipe');
    if (pos.x > camRight || pos.x + 48 < camLeft) continue;
    drawPipe(ctx, pos.x, pos.y, pipe.height);
  }
}

function renderFlagPiranha(ctx, world, camRight) {
  for (const entity of world.query('flag', 'position')) {
    const pos = entity.get('position');
    if (pos.x > camRight) continue;
    drawFlag(ctx, pos.x, pos.y + 320 - 48);
  }
  for (const entity of world.query('piranha', 'position')) {
    const plant = entity.get('piranha');
    drawPiranhaPlant(ctx, plant.pipeX, plant.pipeTopY, plant.extendY);
  }
}

function renderGoombasKoopas(ctx, world, camLeft, camRight) {
  for (const entity of world.query('goomba', 'position', 'bounds')) {
    const pos    = entity.get('position');
    const goomba = entity.get('goomba');
    if (pos.x > camRight || pos.x + 48 < camLeft) continue;
    drawGoomba(ctx, pos.x, pos.y, goomba.state);
  }
  for (const entity of world.query('koopa', 'position', 'bounds')) {
    const pos   = entity.get('position');
    const koopa = entity.get('koopa');
    if (pos.x > camRight || pos.x + 28 < camLeft) continue;
    drawKoopa(ctx, pos.x, pos.y, koopa.state, koopa.direction);
  }
}

function renderLavaAxeBowserFire(ctx, world, camLeft, camRight) {
  for (const entity of world.query('lava', 'position')) {
    const pos  = entity.get('position');
    const lava = entity.get('lava');
    if (pos.x + lava.w < camLeft || pos.x > camRight) continue;
    drawLava(ctx, pos.x, pos.y, lava.w);
  }
  for (const entity of world.query('axe', 'position')) {
    const pos = entity.get('position');
    if (pos.x > camRight || pos.x + 20 < camLeft) continue;
    drawAxe(ctx, pos.x, pos.y);
  }
  for (const entity of world.query('bowser', 'position')) {
    const pos    = entity.get('position');
    const bowser = entity.get('bowser');
    if (pos.x + 80 < camLeft || pos.x > camRight) continue;
    drawBowser(ctx, pos.x, pos.y, bowser);
  }
  for (const entity of world.query('fireball', 'position')) {
    const pos = entity.get('position');
    if (pos.x + 20 < camLeft || pos.x > camRight) continue;
    drawFireball(ctx, pos.x, pos.y);
  }
}

function renderCollectibles(ctx, world, camRight) {
  for (const entity of world.query('powerup', 'position', 'powerupBounds')) {
    const pos     = entity.get('position');
    const powerup = entity.get('powerup');
    if (pos.x > camRight) continue;
    if (powerup.type === 'mushroom') drawMushroom(ctx, pos.x, pos.y);
    else                             drawStar(ctx, pos.x, pos.y);
  }
  for (const entity of world.query('coin', 'position')) {
    const pos = entity.get('position');
    drawCoin(ctx, pos.x, pos.y);
  }
}

function renderParticlesAndText(ctx, world) {
  for (const entity of world.query('particle', 'position')) {
    const p   = entity.get('particle');
    const pos = entity.get('position');
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle   = p.color;
    const w = p.pw ?? p.size ?? 4;
    const h = p.ph ?? p.size ?? 4;
    ctx.fillRect(Math.round(pos.x - w / 2), Math.round(pos.y - h / 2), w, h);
    ctx.restore();
  }
  for (const entity of world.query('textParticle', 'position')) {
    const tp  = entity.get('textParticle');
    const pos = entity.get('position');
    ctx.save();
    ctx.globalAlpha  = tp.alpha;
    ctx.font         = `bold 11px ${FONT_UI}`;
    ctx.textAlign    = 'center';
    ctx.fillStyle    = '#000000';
    ctx.fillText(tp.text, pos.x + 1, pos.y + 1);
    ctx.fillStyle = tp.color ?? '#FFFFFF';
    ctx.fillText(tp.text, pos.x, pos.y);
    ctx.restore();
  }
}

function renderPlayerEntities(ctx, world) {
  for (const entity of world.query('player', 'position')) {
    const pos    = entity.get('position');
    const player = entity.get('player');
    if (!player) continue;

    const vel    = entity.has('velocity') ? entity.get('velocity') : { x: 0, y: 0 };
    const bounds = entity.has('bounds')   ? entity.get('bounds')   : { w: 24, h: 32 };

    // Ombre au sol
    const groundY = HILL_WORLD_Y;
    const distY   = groundY - (pos.y + bounds.h);
    if (distY > 0 && distY < 500) {
      const shadowScale = Math.max(0.2, 1 - distY / 300);
      ctx.save();
      ctx.globalAlpha = 0.3 * shadowScale;
      ctx.fillStyle   = '#000000';
      ctx.beginPath();
      ctx.ellipse(pos.x + 12, groundY + 3, 14 * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Clignotement starman (12-frame cycle)
    if ((player.starTimer ?? 0) > 0) {
      if (Math.floor(player.starTimer / 6) % 2 === 0) continue;
    }

    // Clignotement invincibilité blessure (4-frame cycle)
    if ((player.invincibleTimer ?? 0) > 0 && !(player.transformTimer > 0)) {
      if (Math.floor(player.invincibleTimer / 4) % 2 === 0) continue;
    }

    // État effectif pour le rendu (animation de transformation A3)
    let effectiveState = player.state;
    if (player.transformTimer > 0) {
      effectiveState = Math.floor(player.transformTimer / 2) % 2 === 0 ? 'SUPER' : 'SMALL';
    }

    // Détermination de la direction
    if (vel.x > 0.3)       player.facing = 1;
    else if (vel.x < -0.3) player.facing = -1;

    // Animation
    let animState = 'idle';
    if (player.dying)      animState = 'jump';
    else if (!entity.has('bounds') && player.dying) animState = 'jump';
    else if (player.skidding)                       animState = 'skid';
    else if (!player.grounded)                      animState = 'jump';
    else if (Math.abs(vel.x) > 0.5)                 animState = 'walk';

    // Squash & stretch
    const sqX = player.squashX ?? 1;
    const sqY = player.squashY ?? 1;
    const h   = effectiveState === 'SUPER' ? 56 : 32;
    const cx  = pos.x + 12;
    const by  = pos.y + h;

    ctx.save();
    if (sqX !== 1 || sqY !== 1) {
      ctx.translate(cx, by); ctx.scale(sqX, sqY); ctx.translate(-cx, -by);
    }

    drawPlayer(ctx, pos.x, pos.y, animState, { ...player, state: effectiveState });
    ctx.restore();
  }
}

export function marioRenderSystem(ctx, world, camera) {
  ctx.save();
  ctx.translate(-camera.x * camera.zoom, -camera.y * camera.zoom);
  ctx.scale(camera.zoom, camera.zoom);
  const camLeft  = camera.x - 100;
  const camRight = camera.x + camera.viewportWidth / camera.zoom + 100;
  renderWorldBushes(ctx, world, camLeft, camRight);
  renderWorldTiles(ctx, world, camLeft, camRight);
  renderWorldPipes(ctx, world, camLeft, camRight);
  renderFlagPiranha(ctx, world, camRight);
  renderGoombasKoopas(ctx, world, camLeft, camRight);
  renderLavaAxeBowserFire(ctx, world, camLeft, camRight);
  renderCollectibles(ctx, world, camRight);
  renderParticlesAndText(ctx, world);
  renderPlayerEntities(ctx, world);
  ctx.restore();
}

function _overlay(ctx, W, H, alpha = 0.6) {
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.fillRect(0, 0, W, H);
}

export function drawPauseOverlay(ctx, W, H, gs) {
  _overlay(ctx, W, H, 0.6);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font      = `bold 24px ${FONT_UI}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('PAUSED', W / 2, H / 2 - 30);

  if (Math.floor((gs._hudFrame ?? 0) / 30) % 2 === 0) {
    ctx.font      = `bold 14px ${FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('PRESS  P  TO RESUME', W / 2, H / 2 + 40);
  }

  ctx.font      = `10px ${FONT_UI}`;
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillText('[M] Sélection de niveau', W / 2, H / 2 + 100);

  ctx.textBaseline = 'top';
  ctx.restore();
}

export function drawVictoryScreen(ctx, W, H, gs) {
  const t = gs.victoryTimer ?? 0;

  const fadeAlpha = Math.min(1, t / 60);
  ctx.fillStyle   = `rgba(0,0,0,${fadeAlpha})`;
  ctx.fillRect(0, 0, W, H);

  if (t < 60) return;

  ctx.save();
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowBlur   = 0;

  const step = Math.round(14 * 1.8);
  if (t >= 60) {
    ctx.font = `bold 14px ${FONT_UI}`;
    const ty = 'THANK YOU MARIO !';
    const vis = Math.min(ty.length, Math.floor((t - 60) / 3));
    _hudFillGoldShadow(ctx, ty.slice(0, vis), W / 2, H * 0.30);
  }
  if (t >= 90) {
    ctx.font = `bold 14px ${FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('BUT OUR PRINCESS IS', W / 2, H * 0.30 + step);
  }
  if (t >= 120) {
    ctx.font = `bold 14px ${FONT_UI}`;
    ctx.fillText('IN ANOTHER CASTLE', W / 2, H * 0.30 + step * 2);
  }
  if (t >= 160) {
    ctx.font      = `10px ${FONT_UI}`;
    ctx.fillStyle = '#AAAAAA';
    ctx.fillText('— TOAD', W / 2, H * 0.30 + step * 3);
  }
  if (t >= 200) {
    const sc = String(gs.score ?? 0).padStart(6, '0');
    ctx.font      = `bold 18px ${FONT_UI}`;
    ctx.fillStyle = '#FFD700';
    ctx.fillText(`FINAL SCORE : ${sc}`, W / 2, H * 0.76);
  }
  if (t >= 300 && Math.floor(t / 30) % 2 === 0) {
    ctx.font      = `bold 14px ${FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('PRESS ENTER TO RESTART', W / 2, H * 0.88);
  }

  ctx.textBaseline = 'top';
  ctx.restore();
}

export function drawProgressArrow(ctx, x, y, frame) {
  if (Math.floor(frame / 30) % 2 !== 0) return;
  ctx.save();
  ctx.font         = `bold 18px ${FONT_UI}`;
  ctx.fillStyle    = '#FFFFFF';
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor  = '#000';
  ctx.shadowBlur   = 4;
  ctx.fillText('→', x + 12, y - 20);
  ctx.restore();
}
