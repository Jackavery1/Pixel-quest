/**
 * @file LevelSelectScreen.js
 * @description Carte du monde overworld style Mario Bros 3 / Mario World.
 *   Fond multi-zones mis en cache (offscreen canvas), rivière, chemin Bézier,
 *   nœuds thématiques, mini-Mario animé, château de Bowser et panneaux d'info.
 */
import { CANVAS_W, CANVAS_H, FONT_UI } from '../utils/Constants.js';

const W = CANVAS_W;  // 1920
const H = CANVAS_H;  // 1080

// Position top-left du château (statique)
const CASTLE_X = 1555;
const CASTLE_Y = 130;
// Centre du nuage orageux (au-dessus du château)
const CLOUD_CX = CASTLE_X + 60;
const CLOUD_CY = CASTLE_Y - 55;

// ── Nœuds de niveau ──────────────────────────────────────────────────────────

const NODES = [
  { idx: 0, id: '1-1',  x: 280,  y: 680, label: 'WORLD 1-1',    theme: 'day'         },
  { idx: 1, id: '1-2',  x: 600,  y: 500, label: 'WORLD 1-2',    theme: 'underground' },
  { idx: 2, id: '1-3',  x: 900,  y: 500, label: 'WORLD 1-3',    theme: 'plains'      },
  { idx: 3, id: '1-4',  x: 1200, y: 350, label: 'WORLD 1-4',    theme: 'castle'      },
  { idx: 4, id: 'BOSS', x: 1600, y: 280, label: "BOWSER'S LAIR", theme: 'boss'        },
];

const ANIM_FRAMES = 40;

// ── Cache offscreen (tout ce qui est statique) ────────────────────────────────

let _bgCache = null;

function _getBgCanvas() {
  if (_bgCache) return _bgCache;
  const c   = document.createElement('canvas');
  c.width   = W;
  c.height  = H;
  const ctx = c.getContext('2d');
  _drawTerrain(ctx);
  _drawRiver(ctx);
  _drawMountains(ctx);
  _drawBushes(ctx);
  _drawTrees(ctx);
  _drawRocks(ctx);
  _drawMushroomsForet(ctx);
  _drawMushrooms(ctx);
  _drawFlowers(ctx);
  _drawStartSign(ctx);
  _drawPath(ctx);
  _drawBossCastle(ctx, CASTLE_X, CASTLE_Y);
  _drawStormCloud(ctx, CLOUD_CX, CLOUD_CY);
  _bgCache = c;
  return c;
}

// ── A1 — Zones de terrain ─────────────────────────────────────────────────────

function _drawTerrain(ctx) {
  // Base verte commune
  ctx.fillStyle = '#4A8C00';
  ctx.fillRect(0, 0, W, H);

  // Zone DÉPART (autour de 1-1)
  ctx.fillStyle = '#5DAF00';
  ctx.fillRect(150, 450, 350, 300);
  ctx.fillStyle = '#4A9000';
  for (let x = 150; x < 500; x += 16) {
    for (let y = 450; y < 750; y += 16) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Zone SOUTERRAIN (autour de 1-2)
  ctx.fillStyle = '#3A8000';
  ctx.fillRect(450, 350, 300, 250);

  // Zone FORÊT (autour de 1-3)
  ctx.fillStyle = '#2D6B00';
  ctx.fillRect(650, 300, 300, 250);

  // Zone CHÂTEAU (autour de 1-4) — herbe jaunâtre aride
  ctx.fillStyle = '#8B9B00';
  ctx.fillRect(950, 200, 350, 250);
  // Craquelures au sol
  ctx.strokeStyle = '#7A8800';
  ctx.lineWidth   = 1;
  for (const [cx, cy, ang] of [
    [1050, 280, 0.4], [1150, 320, -0.3], [1200, 260, 0.8], [1080, 390, -0.6],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 30, cy + Math.sin(ang) * 10);
    ctx.stroke();
  }

  // Zone BOSS — terre sombre menaçante
  ctx.fillStyle = '#3D2000';
  ctx.fillRect(1400, 150, 350, 230);
  // Fissures de lave souterraine
  ctx.strokeStyle = '#FF4400';
  ctx.lineWidth   = 3;
  for (const pts of [
    [[1438, 198], [1458, 220], [1448, 252]],
    [[1528, 168], [1558, 196], [1544, 228]],
    [[1618, 208], [1640, 232], [1628, 262]],
  ]) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (const [px, py] of pts.slice(1)) ctx.lineTo(px, py);
    ctx.stroke();
  }
}

// ── A2 — Rivière décorative ───────────────────────────────────────────────────

function _drawRiver(ctx) {
  ctx.lineCap  = 'round';
  ctx.lineJoin = 'round';

  // Bordure bleue foncée (2px de chaque côté)
  ctx.strokeStyle = '#2266CC';
  ctx.lineWidth   = 32;
  ctx.beginPath();
  ctx.moveTo(905, 200);
  ctx.bezierCurveTo(885, 350, 945, 450, 925, 600);
  ctx.stroke();

  // Corps de la rivière
  ctx.strokeStyle = '#3388FF';
  ctx.lineWidth   = 28;
  ctx.beginPath();
  ctx.moveTo(905, 200);
  ctx.bezierCurveTo(885, 350, 945, 450, 925, 600);
  ctx.stroke();

  // Reflets blancs perpendiculaires
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth   = 2;
  for (const [rx, ry] of [[897, 278], [915, 352], [905, 428], [928, 514]]) {
    ctx.beginPath();
    ctx.moveTo(rx - 10, ry);
    ctx.lineTo(rx + 10, ry);
    ctx.stroke();
  }

  // Pont en bois là où le chemin principal croise la rivière (y≈500)
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(898, 490, 44, 16);
  ctx.strokeStyle = '#6B3410';
  ctx.lineWidth   = 1;
  for (let bx = 900; bx < 942; bx += 8) {
    ctx.beginPath();
    ctx.moveTo(bx, 490);
    ctx.lineTo(bx, 506);
    ctx.stroke();
  }
}

// ── Montagnes ─────────────────────────────────────────────────────────────────

function _drawMountains(ctx) {
  for (const [mx, my] of [[100, 100], [1700, 150]]) {
    ctx.fillStyle = '#888888';
    ctx.beginPath();
    ctx.moveTo(mx, my + 45); ctx.lineTo(mx + 30, my); ctx.lineTo(mx + 60, my + 45);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(mx + 30, my); ctx.lineTo(mx + 20, my + 15); ctx.lineTo(mx + 40, my + 15);
    ctx.closePath(); ctx.fill();
  }
}

// ── Buissons ──────────────────────────────────────────────────────────────────

function _drawBushes(ctx) {
  for (const [bx, by] of [[320, 420], [980, 350], [1420, 180]]) {
    ctx.fillStyle = '#2D7A00';
    ctx.beginPath(); ctx.ellipse(bx, by, 30, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + 24, by - 6, 22, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// ── Arbres ────────────────────────────────────────────────────────────────────

function _drawTrees(ctx) {
  const TREES = [
    // Arbres existants
    [200, 180], [450, 320], [1100, 200], [1300, 380],
    [600, 480], [850, 150], [1500, 280], [1650, 420],
    // 4 arbres supplémentaires dans la zone forêt (A1)
    [700, 320], [758, 362], [818, 312], [876, 422],
  ];
  for (const [tx, ty] of TREES) {
    ctx.fillStyle = '#4A2000';
    ctx.fillRect(tx - 3, ty + 18, 6, 8);
    ctx.fillStyle = '#0F3A00';
    ctx.beginPath(); ctx.arc(tx + 3, ty + 8, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1A5C00';
    ctx.beginPath(); ctx.arc(tx, ty, 20, 0, Math.PI * 2); ctx.fill();
  }
}

// ── Rochers ───────────────────────────────────────────────────────────────────

function _drawRocks(ctx) {
  // Zone souterrain : 3 ellipses #888 (20x14px)
  ctx.fillStyle = '#888888';
  for (const [rx, ry] of [[490, 420], [682, 378], [638, 552]]) {
    ctx.beginPath(); ctx.ellipse(rx, ry, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Zone château : 4 ellipses #666 (30x20px)
  ctx.fillStyle = '#666666';
  for (const [rx, ry] of [[998, 238], [1082, 412], [1178, 228], [1262, 392]]) {
    ctx.beginPath(); ctx.ellipse(rx, ry, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// ── Champignons helper ────────────────────────────────────────────────────────

function _mushroom(ctx, mx, my) {
  // Pied blanc
  ctx.fillStyle = '#EEEEEE';
  ctx.fillRect(mx - 4, my, 8, 10);
  // Chapeau rouge (demi-cercle)
  ctx.fillStyle = '#CC2200';
  ctx.beginPath();
  ctx.arc(mx, my, 12, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  // Taches blanches
  ctx.fillStyle = '#FFFFFF';
  for (const [dx, dy] of [[-5, -7], [3, -9], [6, -4]]) {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, 3, 0, Math.PI * 2); ctx.fill();
  }
}

// Champignons décoratifs zone forêt (A1)
function _drawMushroomsForet(ctx) {
  for (const [mx, my] of [[682, 512], [780, 492], [858, 522]]) {
    _mushroom(ctx, mx, my);
  }
}

// E1 — 5 champignons dispersés sur la carte
function _drawMushrooms(ctx) {
  for (const [mx, my] of [[380, 600], [620, 300], [820, 480], [1050, 320], [1280, 500]]) {
    _mushroom(ctx, mx, my);
  }
}

// ── E2 — Fleurs décoratives ───────────────────────────────────────────────────

function _flower(ctx, fx, fy, color) {
  // Tige
  ctx.strokeStyle = '#00AA00';
  ctx.lineWidth   = 2;
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  ctx.lineTo(fx, fy - 12);
  ctx.stroke();
  const cx = fx, cy = fy - 12;
  // 4 pétales en croix
  ctx.fillStyle = color;
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx * 6, cy + dy * 6, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Centre jaune
  ctx.fillStyle = '#FFEE00';
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
}

function _drawFlowers(ctx) {
  const COLORS = ['#FF6644', '#FFCC00', '#FF88BB'];
  const POS    = [[240, 500], [500, 380], [740, 550], [1000, 420], [1150, 280], [1380, 460]];
  for (let i = 0; i < POS.length; i++) {
    _flower(ctx, POS[i][0], POS[i][1], COLORS[i % COLORS.length]);
  }
}

// ── E3 — Panneau de départ ────────────────────────────────────────────────────

function _drawStartSign(ctx) {
  const sx = 182, sy = 660;
  // Poteau brun
  ctx.fillStyle = '#4A2000';
  ctx.fillRect(sx - 3, sy - 40, 6, 40);
  // Panneau arrondi
  ctx.fillStyle = '#D4A000';
  _rr(ctx, sx - 30, sy - 72, 60, 30, 4); ctx.fill();
  ctx.strokeStyle = '#8B6000'; ctx.lineWidth = 2;
  _rr(ctx, sx - 30, sy - 72, 60, 30, 4); ctx.stroke();
  // Flèche blanche
  ctx.fillStyle    = '#FFFFFF';
  ctx.font         = `bold 14px ${FONT_UI}`;
  ctx.textAlign    = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('→', sx + 26, sy - 57);
  // Texte START
  ctx.fillStyle    = '#1A0A00';
  ctx.font         = `bold 7px ${FONT_UI}`;
  ctx.textAlign    = 'center';
  ctx.fillText('START', sx - 7, sy - 57);
  ctx.textBaseline = 'alphabetic';
}

// ── Chemin Bézier ─────────────────────────────────────────────────────────────

function _buildPathShape(ctx) {
  ctx.beginPath();
  ctx.moveTo(180, 680);
  ctx.lineTo(280, 680);
  ctx.bezierCurveTo(450, 680, 500, 580, 600, 500);
  ctx.lineTo(900, 500);
  ctx.bezierCurveTo(1050, 500, 1100, 400, 1200, 350);
  ctx.bezierCurveTo(1350, 350, 1450, 300, 1600, 280);
}

function _drawPath(ctx) {
  ctx.lineCap  = 'round';
  ctx.lineJoin = 'round';
  _buildPathShape(ctx);
  ctx.lineWidth   = 28;
  ctx.strokeStyle = '#8B6000';
  ctx.stroke();
  _buildPathShape(ctx);
  ctx.lineWidth   = 24;
  ctx.strokeStyle = '#D4A000';
  ctx.stroke();
}

// ── D1 — Château de Bowser ────────────────────────────────────────────────────

function _drawBossCastle(ctx, x, y) {
  ctx.save();
  ctx.shadowColor = '#FF2200';
  ctx.shadowBlur  = 20;
  ctx.fillStyle   = '#4A1A00';

  // Tours latérales
  ctx.fillRect(x,      y + 20, 32, 80);
  ctx.fillRect(x + 88, y + 20, 32, 80);
  // Base centrale
  ctx.fillRect(x + 20, y + 40, 80, 60);

  // Créneaux tour gauche
  for (let i = 0; i < 3; i++) ctx.fillRect(x + i * 10,      y + 10, 8, 12);
  // Créneaux tour droite
  for (let i = 0; i < 3; i++) ctx.fillRect(x + 90 + i * 10, y + 10, 8, 12);
  // Créneaux centre
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 22 + i * 12, y + 30, 8, 12);

  ctx.shadowBlur = 0;

  // Porte noire arrondie
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(x + 60, y + 78, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x + 46, y + 78, 28, 22);

  // Fenêtres / yeux lumineux orange
  ctx.fillStyle = '#FF4400';
  ctx.fillRect(x + 12, y + 36, 10, 8);
  ctx.fillRect(x + 98, y + 36, 10, 8);

  // Mât du drapeau
  ctx.fillStyle = '#333333';
  ctx.fillRect(x + 4, y - 20, 3, 32);

  // Drapeau rouge
  ctx.fillStyle = '#CC0000';
  ctx.fillRect(x + 7, y - 20, 16, 11);

  // Crâne sur le drapeau
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(x + 15, y - 15, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.beginPath(); ctx.arc(x + 13, y - 16, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 17, y - 16, 1.5, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

// ── D2 — Nuage orageux (statique) ────────────────────────────────────────────

function _drawStormCloud(ctx, cx, cy) {
  ctx.fillStyle = '#444444';
  ctx.beginPath(); ctx.ellipse(cx,      cy,      50, 25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - 30, cy + 10, 35, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 30, cy + 10, 35, 20, 0, 0, Math.PI * 2); ctx.fill();
}

// D2 — Éclair animé (dessiné chaque frame si actif)
function _drawLightning(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = '#FFFF00';
  ctx.lineWidth   = 3;
  ctx.shadowColor = '#FFFF00';
  ctx.shadowBlur  = 8;
  ctx.beginPath();
  ctx.moveTo(cx,      cy);
  ctx.lineTo(cx - 10, cy + 20);
  ctx.lineTo(cx + 8,  cy + 40);
  ctx.lineTo(cx - 6,  cy + 60);
  ctx.stroke();
  ctx.restore();
}

// ── Utilitaire rectangle arrondi ──────────────────────────────────────────────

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

// ── B1 — Nœuds thématiques ────────────────────────────────────────────────────

function _drawNode(ctx, node, unlocked, records, frame) {
  const { x, y, id } = node;
  const isBoss    = id === 'BOSS';
  const isUnlock  = unlocked.has(id);
  const record    = records[id];
  const completed = record?.completed;
  const r         = isBoss ? 32 : 24;

  ctx.save();

  if (isBoss) {
    const blink = Math.floor(frame / 30) % 2 === 0;
    ctx.shadowColor = '#FF4400';
    ctx.shadowBlur  = blink ? 15 : 4;
    ctx.fillStyle   = '#8B0000';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur  = 0;
    ctx.strokeStyle = blink ? '#FF0000' : '#AA0000';
    ctx.lineWidth   = 3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();

    // Tête de Bowser simplifiée
    ctx.fillStyle = '#C8800A';
    ctx.beginPath(); ctx.arc(x, y - 4, 10, 0, Math.PI * 2); ctx.fill();
    // Cornes jaunes
    ctx.fillStyle = '#FFD700';
    ctx.beginPath(); ctx.moveTo(x - 7, y - 12); ctx.lineTo(x - 12, y - 20); ctx.lineTo(x - 3, y - 18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 7, y - 12); ctx.lineTo(x + 3,  y - 18); ctx.lineTo(x + 12, y - 20); ctx.closePath(); ctx.fill();
    // Yeux rouges
    ctx.fillStyle = '#CC0000';
    ctx.beginPath(); ctx.arc(x - 4, y - 6, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 4, y - 6, 2, 0, Math.PI * 2); ctx.fill();

    // Étiquette BOSS
    ctx.font      = `bold 8px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FF4444';
    ctx.fillText('BOSS', x, y + r + 16);

  } else if (!isUnlock) {
    ctx.fillStyle   = '#666666';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#444444'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    _drawLock(ctx, x, y);

  } else {
    _drawThemedNode(ctx, x, y, r, node.theme);
    if (completed) {
      // Couronne dorée top-right
      ctx.font         = `10px ${FONT_UI}`;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle    = '#FFD700';
      ctx.fillText('♛', x + r - 2, y - r + 6);
      ctx.textBaseline = 'alphabetic';
    }
  }

  // B2 — Étiquette sous le nœud
  if (!isBoss) _drawNodeLabel(ctx, x, y + r + 14, id);

  ctx.restore();
}

function _drawThemedNode(ctx, x, y, r, theme) {
  switch (theme) {
    case 'day': {
      ctx.fillStyle = '#FFD700';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#C8A000'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      // Soleil central
      ctx.fillStyle = '#FFEE00';
      ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFCC00'; ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * 10, y + Math.sin(ang) * 10);
        ctx.lineTo(x + Math.cos(ang) * 16, y + Math.sin(ang) * 16);
        ctx.stroke();
      }
      break;
    }
    case 'underground': {
      ctx.shadowColor = '#8888AA';
      ctx.shadowBlur  = 10;
      ctx.fillStyle   = '#444466';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur  = 0;
      ctx.strokeStyle = '#222244'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      // Stalactite (triangle pointe vers le bas)
      ctx.fillStyle = '#AAAACC';
      ctx.beginPath();
      ctx.moveTo(x - 5, y - 6);
      ctx.lineTo(x + 5, y - 6);
      ctx.lineTo(x, y + 6);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'plains': {
      ctx.fillStyle = '#228B00';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#145000'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      // Mini arbre : tronc + triangle feuillu
      ctx.fillStyle = '#3D2400';
      ctx.fillRect(x - 2, y + 2, 4, 6);
      ctx.fillStyle = '#00CC00';
      ctx.beginPath();
      ctx.moveTo(x, y - 10);
      ctx.lineTo(x - 6, y + 4);
      ctx.lineTo(x + 6, y + 4);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'castle': {
      ctx.fillStyle = '#885500';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#553300'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      // Mini créneaux
      ctx.fillStyle = '#CCAA77';
      ctx.fillRect(x - 8, y + 3, 16, 4);
      for (let i = 0; i < 3; i++) ctx.fillRect(x - 8 + i * 6, y - 3, 4, 6);
      break;
    }
  }
}

function _drawLock(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = '#888888'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy - 4, 5, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#888888';
  _rr(ctx, cx - 7, cy - 2, 14, 10, 2); ctx.fill();
  ctx.restore();
}

// B2 — Étiquette de niveau sous le nœud
function _drawNodeLabel(ctx, cx, cy, text) {
  ctx.save();
  ctx.fillStyle    = 'rgba(0,0,0,0.7)';
  _rr(ctx, cx - 24, cy - 9, 48, 18, 4); ctx.fill();
  ctx.font         = `bold 7px ${FONT_UI}`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle    = '#FFFFFF';
  ctx.fillText(text, cx, cy);
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

// ── C3 — Flèche de sélection animée ──────────────────────────────────────────

function _drawSelectionArrow(ctx, x, y, frame) {
  const dy = Math.sin(frame * 0.1) * 4;
  ctx.save();
  ctx.font         = `bold 10px ${FONT_UI}`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor  = '#000000';
  ctx.shadowBlur   = 4;
  ctx.fillStyle    = '#FFFFFF';
  ctx.fillText('▼', x, y + dy);
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

// ── C1 — Sprite Mario vue du dessus ──────────────────────────────────────────

function _drawMarioOverworld(ctx, pos, animating, frame, angle) {
  ctx.save();
  ctx.translate(pos.x, pos.y);
  if (animating && angle !== 0) ctx.rotate(angle);

  // Ombre portée
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Casquette rouge (vue du dessus)
  ctx.fillStyle = '#E52521';
  ctx.beginPath();
  ctx.ellipse(0, -4, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Visage beige
  ctx.fillStyle = '#F4C27F';
  ctx.fillRect(-7, -2, 14, 8);

  // Salopette bleue
  ctx.fillStyle = '#0052CC';
  ctx.fillRect(-8, 4, 16, 8);

  // Chaussures marron
  ctx.fillStyle = '#3D1C02';
  ctx.fillRect(-8, 10, 6, 4);
  ctx.fillRect(2,  10, 6, 4);

  ctx.restore();
}

// ── Panneau titre monde ───────────────────────────────────────────────────────

function _drawWorldTitle(ctx) {
  const px = 60, py = 60, pw = 180, ph = 72;
  ctx.save();
  ctx.fillStyle = '#D4A000';
  _rr(ctx, px, py, pw, ph, 6); ctx.fill();
  ctx.strokeStyle = '#8B6000'; ctx.lineWidth = 3;
  _rr(ctx, px, py, pw, ph, 6); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font      = `bold 10px ${FONT_UI}`;
  ctx.fillStyle = '#1A0A00';
  ctx.fillText('WORLD 1', px + 14, py + 34);
  ctx.font      = `9px ${FONT_UI}`;
  ctx.fillStyle = '#4A2000';
  ctx.fillText('PIXEL QUEST', px + 14, py + 56);
  ctx.restore();
}

// ── E4 — Panneau records (repositionné) ──────────────────────────────────────

function _drawRecordsPanel(ctx, px, py, pw, ph, records, unlocked) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.82)';
  _rr(ctx, px, py, pw, ph, 10); ctx.fill();
  ctx.strokeStyle = '#666666'; ctx.lineWidth = 2;
  _rr(ctx, px, py, pw, ph, 10); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font      = `bold 9px ${FONT_UI}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('RECORDS', px + pw / 2, py + 28);

  ctx.font      = `9px ${FONT_UI}`;
  ctx.textAlign = 'left';
  let lineY = py + 48;
  for (const id of ['1-1', '1-2', '1-3', '1-4', 'BOSS']) {
    const rec  = records[id];
    const isUn = unlocked.has(id);
    if (rec?.completed) {
      const sc = String(rec.score).padStart(6, '0');
      const tm = String(rec.time ?? 0).padStart(3, ' ');
      ctx.fillStyle = '#CCCCCC';
      ctx.fillText(`${id} ★ ${sc} ${tm}s`, px + 12, lineY);
    } else if (isUn) {
      ctx.fillStyle = '#888888';
      ctx.fillText(`${id}  ---`, px + 12, lineY);
    } else {
      ctx.fillStyle = '#444444';
      ctx.fillText(`${id}  🔒`, px + 12, lineY);
    }
    lineY += Math.round(18 * 1.8);
  }
  ctx.restore();
}

// ── Panneau info niveau sélectionné ──────────────────────────────────────────

const THEME_LABELS = {
  day:         '☀ EXTÉRIEUR',
  underground: '● SOUTERRAIN',
  plains:      '▪ PLAINES',
  castle:      '🏰 CHÂTEAU',
  boss:        '⚔ ANTRE BOSS',
};

function _drawInfoPanel(ctx, px, py, pw, ph, node, unlocked, records) {
  ctx.save();
  ctx.fillStyle = '#1a1a1a';
  _rr(ctx, px, py, pw, ph, 8); ctx.fill();
  ctx.strokeStyle = '#FFD700'; ctx.lineWidth = 2;
  _rr(ctx, px, py, pw, ph, 8); ctx.stroke();

  const isUnlock = unlocked.has(node.id);
  const record   = records[node.id];

  ctx.textAlign = 'center';
  ctx.font      = `bold 10px ${FONT_UI}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(node.id === 'BOSS' ? "BOWSER'S LAIR" : `WORLD ${node.id}`, px + pw / 2, py + 32);

  ctx.font      = `9px ${FONT_UI}`;
  ctx.fillStyle = '#FFD700';
  ctx.fillText(THEME_LABELS[node.theme] ?? '', px + pw / 2, py + Math.round(28 * 1.8));

  ctx.font      = `bold 10px ${FONT_UI}`;
  if (!isUnlock) {
    ctx.fillStyle = '#888888';
    ctx.fillText('VERROUILLÉ 🔒', px + pw / 2, py + 72);
  } else if (record?.completed) {
    ctx.fillStyle = '#00CC00';
    ctx.fillText('★ TERMINÉ', px + pw / 2, py + 72);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('DISPONIBLE', px + pw / 2, py + 72);
  }

  ctx.font = `8px ${FONT_UI}`;
  if (record?.completed) {
    ctx.fillStyle = '#CCCCCC';
    ctx.fillText(`SCORE : ${String(record.score).padStart(6, '0')}`, px + pw / 2, py + 98);
    ctx.fillText(`TEMPS : ${String(record.time ?? 0).padStart(3, ' ')}s`,   px + pw / 2, py + 122);
  } else if (isUnlock) {
    ctx.fillStyle = '#666666';
    ctx.fillText('Pas encore joué', px + pw / 2, py + 110);
  }
  ctx.restore();
}

// ── Classe principale ─────────────────────────────────────────────────────────

export class LevelSelectScreen {
  /** @param {InputManager} input  @param {object} gs */
  constructor(input, gs) {
    this._input               = input;
    this._gs                  = gs;
    this._frame               = 0;
    this._animating           = false;
    this._animFrame           = 0;
    this._animFrom            = { x: NODES[0].x, y: NODES[0].y };
    this._animTo              = { x: NODES[0].x, y: NODES[0].y };
    this._marioPos            = { x: NODES[0].x, y: NODES[0].y };
    this._nodeIdx             = 0;
    // C2 — traînée de pas
    this._marioTrail          = [];
    // D2 — frame de déclenchement du dernier éclair
    this._lightningStartFrame = -999;

    // Mario démarre sur le dernier nœud débloqué
    const unlocked = new Set(LevelSelectScreen.loadUnlocked());
    for (let i = NODES.length - 1; i >= 0; i--) {
      if (unlocked.has(NODES[i].id)) {
        this._nodeIdx  = i;
        this._marioPos = { x: NODES[i].x, y: NODES[i].y };
        break;
      }
    }
  }

  // ── Persistance localStorage ─────────────────────────────────────────────

  static loadUnlocked() {
    try { return JSON.parse(localStorage.getItem('marioUnlocked') || '["1-1"]'); }
    catch { return ['1-1']; }
  }

  static loadRecords() {
    try { return JSON.parse(localStorage.getItem('marioRecords') || '{}'); }
    catch { return {}; }
  }

  static saveRecord(levelId, score, time) {
    const records = LevelSelectScreen.loadRecords();
    const prev    = records[levelId];
    if (!prev || score > prev.score) {
      records[levelId] = { score, time, completed: true };
      try { localStorage.setItem('marioRecords', JSON.stringify(records)); } catch {}
    }
  }

  static unlockLevel(levelId) {
    const unlocked = new Set(LevelSelectScreen.loadUnlocked());
    unlocked.add(levelId);
    try { localStorage.setItem('marioUnlocked', JSON.stringify([...unlocked])); } catch {}
  }

  // ── Mise à jour ───────────────────────────────────────────────────────────

  /** @returns {{ action:string, levelIdx?:number }|null} */
  update() {
    const input = this._input;
    this._frame++;

    // D2 — déclenche un éclair toutes les 180 frames
    if (this._frame % 180 === 0) {
      this._lightningStartFrame = this._frame;
    }

    // Animation de déplacement — bloque les inputs
    if (this._animating) {
      this._animFrame++;
      const t      = this._animFrame / ANIM_FRAMES;
      const newPos = {
        x: this._animFrom.x + (this._animTo.x - this._animFrom.x) * t,
        y: this._animFrom.y + (this._animTo.y - this._animFrom.y) * t,
      };
      // C2 — enregistre la traînée toutes les 8 frames
      if (this._animFrame % 8 === 0) {
        this._marioTrail.push({ ...this._marioPos });
        if (this._marioTrail.length > 3) this._marioTrail.shift();
      }
      this._marioPos = newPos;
      if (this._animFrame >= ANIM_FRAMES) {
        this._animating  = false;
        this._animFrame  = 0;
        this._marioPos   = { ...this._animTo };
        this._marioTrail = [];
      }
      return null;
    }

    if (input.isJustPressed('Escape')) return { action: 'GO_TITLE' };

    if (input.isJustPressed('Enter')) {
      const unlocked = new Set(LevelSelectScreen.loadUnlocked());
      const node     = NODES[this._nodeIdx];
      if (unlocked.has(node.id)) {
        return { action: 'LOAD_LEVEL', levelIdx: node.idx };
      }
    }

    const unlocked = new Set(LevelSelectScreen.loadUnlocked());

    if (input.isJustPressed('ArrowRight') && this._nodeIdx < NODES.length - 1) {
      const next = NODES[this._nodeIdx + 1];
      if (unlocked.has(next.id)) this._startAnim(this._nodeIdx + 1);
    }

    if (input.isJustPressed('ArrowLeft') && this._nodeIdx > 0) {
      this._startAnim(this._nodeIdx - 1);
    }

    return null;
  }

  _startAnim(targetIdx) {
    this._animFrom   = { ...this._marioPos };
    this._animTo     = { x: NODES[targetIdx].x, y: NODES[targetIdx].y };
    this._animating  = true;
    this._animFrame  = 0;
    this._nodeIdx    = targetIdx;
    this._marioTrail = [];
  }

  // ── Rendu ─────────────────────────────────────────────────────────────────

  /** @param {CanvasRenderingContext2D} ctx */
  draw(ctx) {
    const unlocked = new Set(LevelSelectScreen.loadUnlocked());
    const records  = LevelSelectScreen.loadRecords();
    const frame    = this._frame;

    // 1. Fond statique (terrain, rivière, décors, chemin, château, nuage)
    ctx.drawImage(_getBgCanvas(), 0, 0);

    // 2. D2 — éclair animé (château de Bowser)
    const lightningAge = frame - this._lightningStartFrame;
    if (lightningAge >= 0 && lightningAge < 8) {
      _drawLightning(ctx, CLOUD_CX, CLOUD_CY + 28);
    }

    // 3. Nœuds (redessinés chaque frame — boss clignote)
    for (const node of NODES) {
      _drawNode(ctx, node, unlocked, records, frame);
    }

    // 4. C3 — Flèche de sélection au-dessus du nœud courant
    const selNode = NODES[this._nodeIdx];
    const selR    = selNode.id === 'BOSS' ? 32 : 24;
    _drawSelectionArrow(ctx, selNode.x, selNode.y - selR - 14, frame);

    // 5. C2 — Traînée de pas Mario
    for (let i = 0; i < this._marioTrail.length; i++) {
      const alpha = 0.1 + (i / Math.max(this._marioTrail.length, 1)) * 0.3;
      ctx.fillStyle = `rgba(244,194,127,${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(this._marioTrail[i].x, this._marioTrail[i].y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. C1/C2 — Mini-Mario avec oscillation et rotation
    const marioAngle = this._animating
      ? Math.atan2(this._animTo.y - this._animFrom.y, this._animTo.x - this._animFrom.x)
      : 0;
    const drawY = this._marioPos.y + (this._animating ? Math.sin(frame * 0.3) * 3 : 0);
    _drawMarioOverworld(ctx, { x: this._marioPos.x, y: drawY }, this._animating, frame, marioAngle);

    // 7. Panneaux UI
    _drawWorldTitle(ctx);
    // E4 — records repositionné en haut centre-droit
    _drawRecordsPanel(ctx, 1130, 840, 280, 220, records, unlocked);
    _drawInfoPanel(ctx, 1550, 750, 320, 200, selNode, unlocked, records);

    // 8. Aide
    ctx.font      = `10px ${FONT_UI}`;
    ctx.textAlign   = 'center';
    ctx.fillStyle   = 'rgba(255,255,255,0.65)';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur  = 4;
    ctx.fillText('← → naviguer   ENTER lancer   ESCAPE retour', W / 2, H - 30);
    ctx.shadowBlur  = 0;
  }
}
