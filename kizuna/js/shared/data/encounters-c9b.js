






import { C9B_DEDEDON, C9B_DISHES, C9B_MIMIZU } from './monsters-c9b.js?v=9507974a6014';
import { C9B_BATTLE, C9B_TRACKS } from '../maps/c9b-flags.js?v=9507974a6014';

import './boss-hints-c9b.js?v=9507974a6014';

export const ENCOUNTERS_C9B = {
t9b_shaft: [
{ w: 6, group: [['c9b_kinoko', 1, 2]] },
{ w: 2, group: [['c9b_bat', 1, 1], ['c9b_kinoko', 1, 1]] },
{ w: 2, group: [['c9b_crab', 1, 1], ['c9b_kinoko', 1, 1]] },
],
t9b_light: [
{ w: 6, group: [['c9b_kinoko', 1, 2]] },
{ w: 3, group: [['c9b_crab', 1, 1], ['c9b_kinoko', 1, 1]] },
{ w: 2, group: [['c9b_bat', 1, 1], ['c9b_kinoko', 1, 1]] },
{ w: 1, group: [['c9b_crab', 1, 2]] },
{ w: 1, group: [[C9B_MIMIZU, 1, 1]] },
{ w: 1, group: [[C9B_MIMIZU, 1, 1], ['c9b_bat', 1, 1]] },
],
t9b_hall: [
{ w: 6, group: [['c9b_mole_spear', 1, 2]] },
{ w: 2, group: [['c9b_mole_spear', 1, 2], ['c9b_mole_pot', 1, 1]] },
{ w: 1, group: [['c9b_mole_pot', 1, 1], ['c9b_mole_spear', 1, 1]] },
],
};
export const C9B_ZONES = Object.keys(ENCOUNTERS_C9B);





export const FIXED_C9B = {
[C9B_BATTLE.king]: {
group: [[C9B_DEDEDON, 1, 1], [C9B_DISHES.meat, 1, 1], [C9B_DISHES.cake, 1, 1], [C9B_DISHES.soup, 1, 1]],
bg: 'c9b_feast', bgm: C9B_TRACKS.king, canFlee: false, boss: true,
},
[C9B_BATTLE.guard1]: { group: [['c9b_mole_spear', 2, 2]], bg: 'c9b_feast', bgm: C9B_TRACKS.hall, canFlee: true },
[C9B_BATTLE.guard2]: { group: [['c9b_mole_spear', 1, 1], ['c9b_mole_pot', 1, 1]], bg: 'c9b_feast', bgm: C9B_TRACKS.hall, canFlee: true },
[C9B_BATTLE.guard3]: { group: [['c9b_mole_pot', 2, 2], ['c9b_mole_spear', 1, 1]], bg: 'c9b_feast', bgm: C9B_TRACKS.hall, canFlee: true },
};


export const ZONE_BG_C9B = { t9b_shaft: 'c9b_under', t9b_light: 'c9b_under', t9b_hall: 'c9b_feast' };
