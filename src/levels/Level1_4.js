/**
 * @file Level1_4.js
 * @description Données pures du niveau 1-4 (Château).
 *   Toutes les fosses sont limitées à 160px (franchissables avec élan).
 *   Se termine par un drapeau à x=9400 qui mène au niveau BOSS.
 */
import { GROUND_Y, TILE_SIZE as T } from '../utils/Constants.js';

const GY = GROUND_Y;

export const LEVEL_1_4 = {
  id:          '1-4',
  worldWidth:  10000,
  worldHeight: 1080,
  bgTheme:     'CASTLE',
  playerStart: { x: 96, y: GY - 32 },

  // Fosses toutes à 160px (max franchissable avec marge de sécurité)
  ground: [
    { x: 0,    w: 1200 },
    { x: 1360, w: 1140 },
    { x: 2660, w: 840  },
    { x: 3660, w: 1340 },
    { x: 5160, w: 1140 },
    { x: 6460, w: 1040 },
    { x: 7660, w: 1140 },
    { x: 8960, w: 1040 },
  ],

  lava: [
    { x: 1200, w: 160 },
    { x: 2500, w: 160 },
    { x: 3500, w: 160 },
    { x: 5000, w: 160 },
    { x: 6300, w: 160 },
    { x: 7500, w: 160 },
    { x: 8800, w: 160 },
  ],

  questionBlocks: [
    { x: 700,  y: GY - 3*T, powerupType: 'mushroom' },
    { x: 1400, y: GY - 4*T, powerupType: 'star'     },
    { x: 2300, y: GY - 4*T, powerupType: 'coin'     },
    { x: 3200, y: GY - 3*T, powerupType: 'mushroom' },
    { x: 4200, y: GY - 3*T, powerupType: 'coin'     },
    { x: 4248, y: GY - 3*T, powerupType: 'coin'     },
    { x: 4296, y: GY - 3*T, powerupType: 'coin'     },
    { x: 5400, y: GY - 6*T, powerupType: 'star'     },
    { x: 6600, y: GY - 3*T, powerupType: 'mushroom' },
    { x: 7800, y: GY - 4*T, powerupType: 'coin'     },
  ],

  bricks: [
    { x: 400,  y: GY-3*T }, { x: 448,  y: GY-3*T }, { x: 496,  y: GY-3*T },
    { x: 544,  y: GY-3*T },
    { x: 1000, y: GY-5*T }, { x: 1048, y: GY-5*T }, { x: 1096, y: GY-5*T },
    { x: 1144, y: GY-5*T }, { x: 1192, y: GY-5*T }, { x: 1240, y: GY-5*T },
    { x: 1800, y: GY-3*T }, { x: 1848, y: GY-3*T }, { x: 1896, y: GY-3*T },
    { x: 1944, y: GY-3*T }, { x: 1992, y: GY-3*T }, { x: 2040, y: GY-3*T },
    { x: 2088, y: GY-3*T }, { x: 2136, y: GY-3*T },
    { x: 2700, y: GY-6*T }, { x: 2748, y: GY-6*T }, { x: 2796, y: GY-6*T },
    { x: 2844, y: GY-6*T }, { x: 2892, y: GY-6*T },
    { x: 3700, y: GY-4*T }, { x: 3748, y: GY-4*T }, { x: 3796, y: GY-4*T },
    { x: 3844, y: GY-4*T }, { x: 3892, y: GY-4*T }, { x: 3940, y: GY-4*T },
    { x: 4800, y: GY-5*T }, { x: 4848, y: GY-5*T }, { x: 4896, y: GY-5*T },
    { x: 4944, y: GY-5*T }, { x: 4992, y: GY-5*T }, { x: 5040, y: GY-5*T },
    { x: 5088, y: GY-5*T }, { x: 5136, y: GY-5*T }, { x: 5184, y: GY-5*T },
    { x: 5232, y: GY-5*T },
    { x: 6000, y: GY-4*T }, { x: 6048, y: GY-4*T }, { x: 6096, y: GY-4*T },
    { x: 6144, y: GY-4*T }, { x: 6192, y: GY-4*T }, { x: 6240, y: GY-4*T },
    { x: 7200, y: GY-5*T }, { x: 7248, y: GY-5*T }, { x: 7296, y: GY-5*T },
    { x: 7344, y: GY-5*T }, { x: 7392, y: GY-5*T }, { x: 7440, y: GY-5*T },
    { x: 7488, y: GY-5*T }, { x: 7536, y: GY-5*T },
    { x: 8400, y: GY-3*T }, { x: 8448, y: GY-3*T }, { x: 8496, y: GY-3*T },
    { x: 8544, y: GY-3*T },
  ],

  pipes: [
    { x: 600,  h: 2*T },
    { x: 1600, h: 3*T },
    { x: 3000, h: 2*T },
    { x: 4500, h: 3*T },
    { x: 6900, h: 2*T },
  ],

  enemies: [
    { type: 'goomba', x: 500,  pl: 300,  pr: 900  },
    { type: 'goomba', x: 548,  pl: 300,  pr: 900  },
    { type: 'koopa',  x: 900,  pl: 700,  pr: 1300 },
    { type: 'koopa',  x: 1600, pl: 1380, pr: 2100 },
    { type: 'koopa',  x: 1680, pl: 1380, pr: 2100 },
    { type: 'goomba', x: 2200, pl: 2000, pr: 2600 },
    { type: 'goomba', x: 2248, pl: 2000, pr: 2600 },
    { type: 'goomba', x: 2296, pl: 2000, pr: 2600 },
    { type: 'koopa',  x: 3000, pl: 2700, pr: 3500 },
    { type: 'goomba', x: 3600, pl: 3400, pr: 4000 },
    { type: 'goomba', x: 3648, pl: 3400, pr: 4000 },
    { type: 'koopa',  x: 4300, pl: 4100, pr: 4800 },
    { type: 'koopa',  x: 4380, pl: 4100, pr: 4800 },
    { type: 'goomba', x: 5300, pl: 5200, pr: 5700 },
    { type: 'goomba', x: 5348, pl: 5200, pr: 5700 },
    { type: 'goomba', x: 5396, pl: 5200, pr: 5700 },
    { type: 'koopa',  x: 6000, pl: 5800, pr: 6400 },
    { type: 'koopa',  x: 6700, pl: 6550, pr: 7100 },
    { type: 'koopa',  x: 6764, pl: 6550, pr: 7100 },
    { type: 'goomba', x: 7400, pl: 7200, pr: 7800 },
    { type: 'goomba', x: 7448, pl: 7200, pr: 7800 },
    { type: 'goomba', x: 7496, pl: 7200, pr: 7800 },
    { type: 'koopa',  x: 8000, pl: 7800, pr: 8400 },
    { type: 'koopa',  x: 8080, pl: 7800, pr: 8400 },
  ],

  bushes: [],
  flag:   { x: 9400 },
};
