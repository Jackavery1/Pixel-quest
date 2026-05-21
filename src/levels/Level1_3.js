/**
 * @file Level1_3.js
 * @description Données pures du niveau 1-3 (Extérieur avancé).
 *   Aucune logique de jeu — uniquement des tableaux de coordonnées.
 */
import { GROUND_Y, TILE_SIZE as T } from '../utils/Constants.js';

const GY = GROUND_Y;

export const LEVEL_1_3 = {
  id:          '1-3',
  worldWidth:  9000,
  worldHeight: 1080,
  bgTheme:     'DAY',
  playerStart: { x: 96, y: GY - 32 },

  ground: [
    { x: 0,    w: 1050 },
    { x: 1150, w: 950  },
    { x: 2250, w: 850  },
    { x: 3280, w: 1420 },
    { x: 4900, w: 1000 },
    { x: 6080, w: 1220 },
    { x: 7500, w: 1500 },
  ],

  questionBlocks: [
    { x: 600,  y: GY - 5*T, powerupType: 'coin'     },
    { x: 948,  y: GY - 3*T, powerupType: 'mushroom' },
    { x: 1600, y: GY - 3*T, powerupType: 'coin'     },
    { x: 2200, y: GY - 7*T, powerupType: 'star'     },
    { x: 2900, y: GY - 3*T, powerupType: 'coin'     },
    { x: 2948, y: GY - 3*T, powerupType: 'coin'     },
    { x: 3800, y: GY - 3*T, powerupType: 'mushroom' },
    { x: 4500, y: GY - 6*T, powerupType: 'coin'     },
    { x: 5400, y: GY - 4*T, powerupType: 'mushroom' },
    { x: 6500, y: GY - 4*T, powerupType: 'coin'     },
    { x: 6548, y: GY - 4*T, powerupType: 'coin'     },
    { x: 6596, y: GY - 4*T, powerupType: 'coin'     },
    { x: 7500, y: GY - 3*T, powerupType: 'coin'     },
    { x: 8200, y: GY - 3*T, powerupType: 'coin'     },
    { x: 8248, y: GY - 3*T, powerupType: 'coin'     },
  ],

  bricks: [
    // x=400 : 3 briques à GY-3T
    { x: 400,  y: GY-3*T }, { x: 448,  y: GY-3*T }, { x: 496,  y: GY-3*T },
    // x=900 : brique + [qblock à 948] + brique à GY-3T
    { x: 900,  y: GY-3*T }, { x: 996,  y: GY-3*T },
    // x=1200 : plateforme 6 briques (2 sauts) à GY-6T
    { x: 1200, y: GY-6*T }, { x: 1248, y: GY-6*T }, { x: 1296, y: GY-6*T },
    { x: 1344, y: GY-6*T }, { x: 1392, y: GY-6*T }, { x: 1440, y: GY-6*T },
    // x=1900 : 4 briques à GY-4T
    { x: 1900, y: GY-4*T }, { x: 1948, y: GY-4*T }, { x: 1996, y: GY-4*T },
    { x: 2044, y: GY-4*T },
    // x=2500 : rangée 8 briques à GY-5T
    { x: 2500, y: GY-5*T }, { x: 2548, y: GY-5*T }, { x: 2596, y: GY-5*T },
    { x: 2644, y: GY-5*T }, { x: 2692, y: GY-5*T }, { x: 2740, y: GY-5*T },
    { x: 2788, y: GY-5*T }, { x: 2836, y: GY-5*T },
    // x=3300 : plateforme double étage — 5 briques GY-4T + 2 briques GY-6T
    { x: 3300, y: GY-4*T }, { x: 3348, y: GY-4*T }, { x: 3396, y: GY-4*T },
    { x: 3444, y: GY-4*T }, { x: 3492, y: GY-4*T },
    { x: 3348, y: GY-6*T }, { x: 3396, y: GY-6*T },
    // x=4200 : 3 briques à GY-3T
    { x: 4200, y: GY-3*T }, { x: 4248, y: GY-3*T }, { x: 4296, y: GY-3*T },
    // x=4900 : rangée 10 briques à GY-5T
    { x: 4900, y: GY-5*T }, { x: 4948, y: GY-5*T }, { x: 4996, y: GY-5*T },
    { x: 5044, y: GY-5*T }, { x: 5092, y: GY-5*T }, { x: 5140, y: GY-5*T },
    { x: 5188, y: GY-5*T }, { x: 5236, y: GY-5*T }, { x: 5284, y: GY-5*T },
    { x: 5332, y: GY-5*T },
    // x=5700 : 4 briques à GY-3T
    { x: 5700, y: GY-3*T }, { x: 5748, y: GY-3*T }, { x: 5796, y: GY-3*T },
    { x: 5844, y: GY-3*T },
    // x=6100 : plateforme 6 briques à GY-6T
    { x: 6100, y: GY-6*T }, { x: 6148, y: GY-6*T }, { x: 6196, y: GY-6*T },
    { x: 6244, y: GY-6*T }, { x: 6292, y: GY-6*T }, { x: 6340, y: GY-6*T },
    // x=7000 : rangée 8 briques à GY-5T
    { x: 7000, y: GY-5*T }, { x: 7048, y: GY-5*T }, { x: 7096, y: GY-5*T },
    { x: 7144, y: GY-5*T }, { x: 7192, y: GY-5*T }, { x: 7240, y: GY-5*T },
    { x: 7288, y: GY-5*T }, { x: 7336, y: GY-5*T },
    // x=7900 : 4 briques à GY-4T
    { x: 7900, y: GY-4*T }, { x: 7948, y: GY-4*T }, { x: 7996, y: GY-4*T },
    { x: 8044, y: GY-4*T },
  ],

  pipes: [
    { x: 700,  h: 2*T, hasPiranha: true  },
    { x: 1500, h: 3*T, hasPiranha: false },
    { x: 2800, h: 2*T, hasPiranha: true  },
    { x: 4100, h: 3*T, hasPiranha: false },
    { x: 5600, h: 2*T, hasPiranha: false },
    { x: 7200, h: 3*T, hasPiranha: true  },
  ],

  enemies: [
    { type: 'goomba', x: 500,  pl: 300,  pr: 800  },
    { type: 'koopa',  x: 1000, pl: 800,  pr: 1300 },
    { type: 'goomba', x: 1400, pl: 1150, pr: 1800 },
    { type: 'goomba', x: 1448, pl: 1150, pr: 1800 },
    { type: 'koopa',  x: 2000, pl: 1800, pr: 2400 },
    { type: 'goomba', x: 2400, pl: 2250, pr: 2900 },
    { type: 'goomba', x: 2448, pl: 2250, pr: 2900 },
    { type: 'goomba', x: 2496, pl: 2250, pr: 2900 },
    { type: 'koopa',  x: 3000, pl: 2900, pr: 3500 },
    { type: 'koopa',  x: 3080, pl: 2900, pr: 3500 },
    { type: 'goomba', x: 3600, pl: 3280, pr: 4000 },
    { type: 'koopa',  x: 4000, pl: 3800, pr: 4500 },
    { type: 'goomba', x: 4400, pl: 4200, pr: 4900 },
    { type: 'goomba', x: 4448, pl: 4200, pr: 4900 },
    { type: 'goomba', x: 4496, pl: 4200, pr: 4900 },
    { type: 'koopa',  x: 5000, pl: 4900, pr: 5500 },
    { type: 'koopa',  x: 5080, pl: 4900, pr: 5500 },
    { type: 'goomba', x: 5500, pl: 5300, pr: 5900 },
    { type: 'goomba', x: 6000, pl: 5900, pr: 6400 },
    { type: 'goomba', x: 6048, pl: 5900, pr: 6400 },
    { type: 'goomba', x: 6096, pl: 5900, pr: 6400 },
    { type: 'koopa',  x: 6400, pl: 6080, pr: 6900 },
    { type: 'goomba', x: 6800, pl: 6600, pr: 7200 },
    { type: 'goomba', x: 6848, pl: 6600, pr: 7200 },
    { type: 'koopa',  x: 7600, pl: 7500, pr: 8000 },
    { type: 'koopa',  x: 7664, pl: 7500, pr: 8000 },
  ],

  bushes: [400, 1100, 2600, 4200, 6000, 7800],
  flag:   { x: 8600 },
};
