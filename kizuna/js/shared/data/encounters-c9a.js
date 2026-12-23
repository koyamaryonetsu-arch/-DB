







import { C9A_SUITORU, C9A_HOSHIMORI, C9A_NOZZLE } from './monsters-c9a.js?v=bcf5f347c9f8';
import { C9A_BATTLE, C9A_TRACKS } from '../maps/c9a-flags.js?v=bcf5f347c9f8';

import './boss-hints-c9a.js?v=bcf5f347c9f8';

export const ENCOUNTERS_C9A = {
t9a_forest: [
{ w: 5, group: [['c9a_star_wolf', 1, 2]] },
{ w: 4, group: [['c9a_star_wolf', 2, 3]] },
{ w: 4, group: [['c9a_star_kinoko', 1, 2], ['c9a_star_wolf', 1, 1]] },
{ w: 3, group: [['c9a_star_lamp', 1, 1], ['c9a_star_wolf', 1, 1]] },
{ w: 2, group: [['c9a_star_kinoko', 1, 1], ['c9a_star_lamp', 1, 1]] },
],
t9a_b1: [
{ w: 5, group: [['c9a_kokedama', 1, 2]] },
{ w: 3, group: [['c9a_kokedama', 1, 1], ['c9a_star_kinoko', 1, 1]] },
{ w: 3, group: [['c9a_kokedama', 2, 2], ['c9a_star_lamp', 1, 1]] },
{ w: 1, group: [['c9a_ishinoko', 1, 1], ['c9a_kokedama', 1, 2]] },
],
t9a_b2: [
{ w: 5, group: [['c9a_kokedama', 1, 2]] },
{ w: 3, group: [['c9a_kokedama', 1, 1], ['c9a_star_kinoko', 1, 1]] },
{ w: 3, group: [['c9a_kokedama', 2, 2], ['c9a_star_lamp', 1, 1]] },
{ w: 2, group: [['c9a_ishinoko', 1, 1], ['c9a_kokedama', 1, 2]] },
],
t9a_b3: [
{ w: 4, group: [['c9a_kokedama', 1, 2]] },
{ w: 3, group: [['c9a_kokedama', 2, 2], ['c9a_star_lamp', 1, 1]] },
{ w: 2, group: [['c9a_yamimushi', 1, 1], ['c9a_kokedama', 1, 2]] },
{ w: 2, group: [['c9a_ishinoko', 1, 1], ['c9a_kokedama', 1, 2]] },
{ w: 2, group: [['c9a_kokedama', 1, 1], ['c9a_star_kinoko', 1, 1]] },
],
t9a_b4: [
{ w: 4, group: [['c9a_kokedama', 1, 2]] },
{ w: 3, group: [['c9a_kokedama', 2, 2], ['c9a_star_lamp', 1, 1]] },
{ w: 2, group: [['c9a_yamimushi', 1, 1], ['c9a_kokedama', 1, 2]] },
{ w: 2, group: [['c9a_ishinoko', 1, 1], ['c9a_kokedama', 1, 2]] },
{ w: 1, group: [['c9a_yamimushi', 1, 1], ['c9a_ishinoko', 1, 1], ['c9a_kokedama', 1, 1]] },
],
};
export const C9A_ZONES = Object.keys(ENCOUNTERS_C9A);





export const FIXED_C9A = {
[C9A_BATTLE.trio]: { group: [[C9A_SUITORU, 1, 1], [C9A_NOZZLE, 1, 1]], bg: 'c9a_forest', bgm: C9A_TRACKS.trio, canFlee: false, boss: true },
[C9A_BATTLE.trial]: { group: [[C9A_HOSHIMORI, 1, 1]], bg: 'c9a_cave', bgm: C9A_TRACKS.trial, canFlee: false, boss: true },
};


export const ZONE_BG_C9A = { t9a_forest: 'c9a_forest', t9a_b1: 'c9a_cave', t9a_b2: 'c9a_cave', t9a_b3: 'c9a_cave', t9a_b4: 'c9a_cave' };
