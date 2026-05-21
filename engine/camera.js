/**
 * @file camera.js
 * @description Caméra 2D avec dead zone horizontale, lerp vertical et clamp.
 *   Le zoom et les dimensions du viewport sont passés au constructeur.
 * @dependencies aucune
 */
export class Camera {
  constructor(viewportWidth, viewportHeight, zoom = 1) {
    this.x             = 0;
    this.y             = 0;
    this.zoom          = zoom;
    this.viewportWidth  = viewportWidth;
    this.viewportHeight = viewportHeight;
  }

  /**
   * Suit l'entité avec une dead zone horizontale (C1).
   * La caméra ne bouge PAS tant que l'entité reste dans la zone centrale.
   * @param {{ lerpFactor?: number, deadZoneX?: number }} opts
   */
  follow(entity, { lerpFactor = 0.08, deadZoneX = 200 } = {}) {
    const pos    = entity.get('position');
    const bounds = entity.get('bounds');
    if (!pos) return;

    const visW = this.viewportWidth  / this.zoom;
    const visH = this.viewportHeight / this.zoom;
    const hw   = bounds ? bounds.w / 2 : 0;
    const hh   = bounds ? bounds.h / 2 : 0;

    // ── Horizontal : dead zone ──────────────────────────────────────────────
    // marioCamX = position de Mario dans la vue (en coordonnées monde)
    const marioCamX = (pos.x + hw) - this.x;
    const centerX   = visW / 2;
    const diffX     = marioCamX - centerX;

    if (Math.abs(diffX) > deadZoneX) {
      // Seulement le dépassement par rapport à la dead zone est compensé
      const excess = diffX > 0 ? diffX - deadZoneX : diffX + deadZoneX;
      this.x += excess * lerpFactor;
    }

    // ── Vertical : suivi doux (lerp 0.05) ───────────────────────────────────
    const targetY = pos.y + hh - visH / 2;
    this.y += (targetY - this.y) * 0.05;
  }

  /** Clamp X et Y dans les limites du monde. */
  clamp(worldWidth, worldHeight) {
    const visW = this.viewportWidth  / this.zoom;
    const visH = this.viewportHeight / this.zoom;
    this.x = Math.max(0, Math.min(this.x, worldWidth  - visW));
    this.y = Math.max(0, Math.min(this.y, worldHeight - visH));
  }

  worldToScreen(worldX, worldY) {
    return { x: (worldX - this.x) * this.zoom, y: (worldY - this.y) * this.zoom };
  }

  screenToWorld(screenX, screenY) {
    return { x: screenX / this.zoom + this.x, y: screenY / this.zoom + this.y };
  }
}
