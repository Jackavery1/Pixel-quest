/**
 * @file auditReport.js
 * @description Rapport synthétique post-audit (affiché une fois au démarrage).
 * @dependencies aucune
 */
export const AUDIT_REPORT = {
  filesBefore:    25,
  filesAfter:     25,
  linesRemoved:   '~320 (MathUtils, fonctions UI mortes, ensureGradients, console debug)',
  filesDeleted:   ['src/utils/MathUtils.js'],
  filesAdded:     ['src/utils/auditReport.js'],
  magicNumbers:   ['BOSS_BRIDGE_Y', 'FONT_UI', 'HUD_H 52→70'],
  functionsSplit: [
    'drawHUD → drawHudTopBar + drawHudPhaseOverlays (+ helpers ombre/typewriter)',
    'marioRenderSystem → renderWorld* (8 helpers)',
  ],
  commentsPolicy: 'Sections ═══ décoratives retirées du bloc UI dans renderer.js',
  branding:       'Pixel Quest, id canvas pixelquest-canvas, HUD PLAYER, Press Start 2P',
};
