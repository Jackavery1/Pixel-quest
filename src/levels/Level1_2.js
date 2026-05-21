/**
 * @file Level1_2.js
 * @description Données pures du niveau 1-2 (Souterrain).
 *   Aucune logique de jeu — uniquement des tableaux de coordonnées.
 */
import { GROUND_Y, TILE_SIZE as T } from '../utils/Constants.js';

const GY = GROUND_Y;

export const LEVEL_1_2 = {
  id:          '1-2',
  worldWidth:  8000,
  worldHeight: 1080,
  bgTheme:     'UNDERGROUND',
  playerStart: { x: 96, y: GY - 32 },

  ground: [
    { x: 0,    w: 1900 },
    { x: 2050, w: 2550 },
    { x: 4800, w: 1600 },
    { x: 6550, w: 1450 },
  ],

  questionBlocks: [
    { x: 600,  y: GY - 5*T, powerupType: 'coin'     },
    { x: 1100, y: GY - 3*T, powerupType: 'mushroom' },
    { x: 1600, y: GY - 6*T, powerupType: 'star'     },
    { x: 1992, y: GY - 4*T, powerupType: 'coin'     },
    { x: 2400, y: GY - 3*T, powerupType: 'coin'     },
    { x: 2448, y: GY - 3*T, powerupType: 'coin'     },
    { x: 2496, y: GY - 3*T, powerupType: 'coin'     },
    { x: 3200, y: GY - 3*T, powerupType: 'mushroom' },
    { x: 4000, y: GY - 3*T, powerupType: 'coin'     },
    { x: 4096, y: GY - 3*T, powerupType: 'coin'     },
    { x: 5000, y: GY - 6*T, powerupType: 'coin'     },
    { x: 5800, y: GY - 5*T, powerupType: 'coin'     },
    { x: 5848, y: GY - 5*T, powerupType: 'coin'     },
    { x: 5896, y: GY - 5*T, powerupType: 'coin'     },
    { x: 6600, y: GY - 3*T, powerupType: 'mushroom' },
  ],

  bricks: [
    // x=300 : 5 briques à GY-3T
    { x: 300,  y: GY-3*T }, { x: 348,  y: GY-3*T }, { x: 396,  y: GY-3*T },
    { x: 444,  y: GY-3*T }, { x: 492,  y: GY-3*T },
    // x=700 : 6 briques (plateforme haute) à GY-5T
    { x: 700,  y: GY-5*T }, { x: 748,  y: GY-5*T }, { x: 796,  y: GY-5*T },
    { x: 844,  y: GY-5*T }, { x: 892,  y: GY-5*T }, { x: 940,  y: GY-5*T },
    // x=1400 : 8 briques à GY-3T
    { x: 1400, y: GY-3*T }, { x: 1448, y: GY-3*T }, { x: 1496, y: GY-3*T },
    { x: 1544, y: GY-3*T }, { x: 1592, y: GY-3*T }, { x: 1640, y: GY-3*T },
    { x: 1688, y: GY-3*T }, { x: 1736, y: GY-3*T },
    // x=1800 : 4 briques + [qblock à 1992] + 3 briques à GY-4T
    { x: 1800, y: GY-4*T }, { x: 1848, y: GY-4*T }, { x: 1896, y: GY-4*T },
    { x: 1944, y: GY-4*T },
    { x: 2040, y: GY-4*T }, { x: 2088, y: GY-4*T }, { x: 2136, y: GY-4*T },
    // x=2800 : 10 briques (longue plateforme haute) à GY-5T
    { x: 2800, y: GY-5*T }, { x: 2848, y: GY-5*T }, { x: 2896, y: GY-5*T },
    { x: 2944, y: GY-5*T }, { x: 2992, y: GY-5*T }, { x: 3040, y: GY-5*T },
    { x: 3088, y: GY-5*T }, { x: 3136, y: GY-5*T }, { x: 3184, y: GY-5*T },
    { x: 3232, y: GY-5*T },
    // x=3600 : 6 briques à GY-4T
    { x: 3600, y: GY-4*T }, { x: 3648, y: GY-4*T }, { x: 3696, y: GY-4*T },
    { x: 3744, y: GY-4*T }, { x: 3792, y: GY-4*T }, { x: 3840, y: GY-4*T },
    // x=4400 : 12 briques (corridor) à GY-3T
    { x: 4400, y: GY-3*T }, { x: 4448, y: GY-3*T }, { x: 4496, y: GY-3*T },
    { x: 4544, y: GY-3*T }, { x: 4592, y: GY-3*T }, { x: 4640, y: GY-3*T },
    { x: 4688, y: GY-3*T }, { x: 4736, y: GY-3*T }, { x: 4784, y: GY-3*T },
    { x: 4832, y: GY-3*T }, { x: 4880, y: GY-3*T }, { x: 4928, y: GY-3*T },
    // x=5400 : 8 briques à GY-4T
    { x: 5400, y: GY-4*T }, { x: 5448, y: GY-4*T }, { x: 5496, y: GY-4*T },
    { x: 5544, y: GY-4*T }, { x: 5592, y: GY-4*T }, { x: 5640, y: GY-4*T },
    { x: 5688, y: GY-4*T }, { x: 5736, y: GY-4*T },
    // x=6200 : 6 briques à GY-3T
    { x: 6200, y: GY-3*T }, { x: 6248, y: GY-3*T }, { x: 6296, y: GY-3*T },
    { x: 6344, y: GY-3*T }, { x: 6392, y: GY-3*T }, { x: 6440, y: GY-3*T },
    // x=7000 : 4 briques à GY-4T
    { x: 7000, y: GY-4*T }, { x: 7048, y: GY-4*T }, { x: 7096, y: GY-4*T },
    { x: 7144, y: GY-4*T },
  ],

  pipes: [
    { x: 500,  h: 2*T },
    { x: 2000, h: 3*T },
    { x: 3800, h: 2*T },
    { x: 5600, h: 3*T },
    { x: 6800, h: 2*T },
  ],

  enemies: [
    { type: 'goomba', x: 400,  pl: 200,  pr: 700  },
    { type: 'goomba', x: 800,  pl: 600,  pr: 1100 },
    { type: 'goomba', x: 1300, pl: 1100, pr: 1700 },
    { type: 'goomba', x: 1364, pl: 1100, pr: 1700 },
    { type: 'koopa',  x: 2200, pl: 2050, pr: 2700 },
    { type: 'goomba', x: 2600, pl: 2300, pr: 3000 },
    { type: 'goomba', x: 3000, pl: 2800, pr: 3500 },
    { type: 'goomba', x: 3064, pl: 2800, pr: 3500 },
    { type: 'koopa',  x: 3500, pl: 3300, pr: 3900 },
    { type: 'goomba', x: 4000, pl: 3700, pr: 4400 },
    { type: 'goomba', x: 4048, pl: 3700, pr: 4400 },
    { type: 'goomba', x: 4096, pl: 3700, pr: 4400 },
    { type: 'koopa',  x: 4900, pl: 4800, pr: 5500 },
    { type: 'goomba', x: 5300, pl: 5050, pr: 5750 },
    { type: 'goomba', x: 5348, pl: 5050, pr: 5750 },
    { type: 'koopa',  x: 5700, pl: 5600, pr: 6200 },
    { type: 'goomba', x: 6100, pl: 5900, pr: 6450 },
    { type: 'goomba', x: 6148, pl: 5900, pr: 6450 },
    { type: 'goomba', x: 6196, pl: 5900, pr: 6450 },
    { type: 'koopa',  x: 6700, pl: 6550, pr: 7050 },
    { type: 'koopa',  x: 6780, pl: 6550, pr: 7050 },
    { type: 'goomba', x: 7200, pl: 7000, pr: 7600 },
  ],

  bushes: [],
  flag:   { x: 7600 },
};
