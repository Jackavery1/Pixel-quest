/**
 * @file Constants.js
 * @description Toutes les constantes numériques et couleurs du jeu.
 *   Zéro magic number ailleurs dans le projet — toutes les valeurs
 *   configurables sont définies ici et importées là où elles servent.
 * @dependencies aucune
 */

// ── Canvas / Viewport ─────────────────────────────────────────────────────────
/** Largeur logique interne du canvas (px). */
export const CANVAS_W = 1920;
/** Hauteur logique interne du canvas (px). */
export const CANVAS_H = 1080;
/** Hauteur de la barre HUD en pixels écran (espace pour Press Start 2P + interlignes). */
export const HUD_H    = 70;

/** Police pixel (chargée dans index.html via Google Fonts). */
export const FONT_UI = '"Press Start 2P", system-ui, sans-serif';

// ── Boss ──────────────────────────────────────────────────────────────────────
/** Largeur sprite Bowser (px). */
export const BOWSER_W  = 96;
/** Hauteur sprite Bowser (px). */
export const BOWSER_H  = 108;
/** Points de vie initiaux de Bowser. */
export const BOWSER_HP = 10;

// ── Monde ─────────────────────────────────────────────────────────────────────
/** Taille d'une tuile de base en pixels. */
export const TILE_SIZE    = 48;
/** Largeur totale du niveau en pixels monde. */
export const WORLD_WIDTH  = 6400;
/** Hauteur totale du monde (pour le clamp caméra). */
export const WORLD_HEIGHT = 1080;
/** Y du dessus du sol en coordonnées monde. */
export const GROUND_Y     = 920;
/** Surface du pont dans l’arène boss (lave en dessous). */
export const BOSS_BRIDGE_Y = GROUND_Y - 96;
/** Épaisseur du sol en pixels monde. */
export const GROUND_H     = 120;

// ── Caméra ────────────────────────────────────────────────────────────────────
/** Facteur de zoom de la caméra. */
export const CAMERA_ZOOM   = 1.8;
/** Lerp horizontal (hors dead zone). */
export const CAMERA_LERP_H = 0.08;
/** Lerp vertical (suivi saut). */
export const CAMERA_LERP_V = 0.05;
/** Demi-largeur de la dead zone horizontale en pixels monde. */
export const CAMERA_DEAD_X = 200;

// ── Physique ──────────────────────────────────────────────────────────────────
/** Accélération gravitationnelle (px/frame²). */
export const GRAVITY       = 0.6;
/** Vitesse de chute maximale (px/frame). */
export const MAX_FALL      = 16;
/** Vélocité initiale du saut (px/frame, négatif = vers le haut). */
export const JUMP_VEL      = -14;
/** Gravité supplémentaire lors du saut court (relâchement touche). */
export const JUMP_CUT_GRAV = 0.8;

// ── Joueur ────────────────────────────────────────────────────────────────────
/** Vitesse maximale horizontale (px/frame). */
export const PLAYER_MAX_SPEED   = 5;
/** Accélération horizontale (px/frame²). */
export const PLAYER_ACCEL       = 0.5;
/** Friction au sol (multiplicateur par frame). */
export const PLAYER_FRICTION_G  = 0.85;
/** Friction dans les airs (multiplicateur par frame). */
export const PLAYER_FRICTION_A  = 0.95;
/** Frames de grâce après avoir quitté une plateforme (coyote time). */
export const COYOTE_FRAMES      = 8;
/** Frames de buffer d'input saut avant l'atterrissage. */
export const JUMP_BUFFER_FRAMES = 8;
/** Largeur du sprite Mario (px). */
export const MARIO_W        = 24;
/** Hauteur de petit Mario (px). */
export const MARIO_SMALL_H  = 32;
/** Hauteur de Super Mario (px). */
export const MARIO_SUPER_H  = 56;

// ── Ennemis ───────────────────────────────────────────────────────────────────
/** Vitesse de marche du Goomba (px/frame). */
export const GOOMBA_SPEED = 1.5;
/** Largeur/hauteur sprite Goomba (px). */
export const GOOMBA_SIZE  = 48;
/** Vitesse de marche du Koopa (px/frame). */
export const KOOPA_SPEED  = 1.2;
/** Vitesse de glissement de la carapace (px/frame). */
export const SHELL_SPEED  = 8;
/** Largeur du Koopa (px). */
export const KOOPA_W      = 28;
/** Hauteur du Koopa debout (px). */
export const KOOPA_H      = 40;
/** Hauteur de la carapace du Koopa (px). */
export const KOOPA_SHELL_H = 24;

// ── Piranha Plant ─────────────────────────────────────────────────────────────
/** Frames pour monter complètement (2 s à 60 fps). */
export const PIRANHA_RISE  = 120;
/** Frames en pause en haut (1 s). */
export const PIRANHA_TOP   = 60;
/** Frames pour descendre complètement (2 s). */
export const PIRANHA_FALL  = 120;
/** Frames en pause dans le tuyau (1 s). */
export const PIRANHA_BOT   = 60;
/** Distance minimale Mario–tuyau pour que la plante reste dans le tuyau (px). */
export const PIRANHA_SAFE  = 80;

// ── Couleurs NES ──────────────────────────────────────────────────────────────
/** Palette de couleurs centralisée. Aucune chaîne hexadécimale hors de ce fichier. */
export const COLORS = {
  SKY_TOP:    '#5C94FC',
  SKY_BOT:    '#87CEFC',
  BRICK:      '#C84C0C',
  BRICK_DRK:  '#8B2500',
  GRASS:      '#00A800',
  GRASS_DRK:  '#1A7A00',
  Q_FILL:     '#FBD000',
  Q_EDGE:     '#C84C0C',
  USED_FILL:  '#8B8B8B',
  USED_EDGE:  '#555555',
  PIPE_MAIN:  '#00A800',
  PIPE_LIT:   '#00D800',
  M_RED:      '#E52521',
  M_SKIN:     '#F4C27F',
  M_BROWN:    '#3D1C02',
};
