/**
 * @file main.js
 * @description Point d’entrée : attend Press Start 2P (document.fonts.ready), lance Game, journalise le rapport d’audit.
 * @dependencies Game, AUDIT_REPORT
 */
import { Game } from './src/core/Game.js';
import { AUDIT_REPORT } from './src/utils/auditReport.js';

function startGame() {
  const canvas = document.getElementById('pixelquest-canvas');
  if (!canvas) return;
  const game = new Game(canvas);
  game.start();
  console.info('[Pixel Quest] Audit:', AUDIT_REPORT);
}

document.addEventListener('DOMContentLoaded', () => {
  document.fonts.ready.then(startGame);
});
