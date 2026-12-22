






import { C11A_HEAD, C11A_CHEST, C11A_TAIL, C11A_CAPTAIN } from './monsters-c11a.js?v=d0c8a3112ff6';
import { C11A_BATTLE_B as C11A_BATTLE, C11A_TRACKS_B as C11A_TRACKS } from '../maps/c11a-flags.js?v=d0c8a3112ff6';

import './boss-hints-c11a.js?v=d0c8a3112ff6';

export const ENCOUNTERS_C11A = {
t11a_sea: [
{ w: 5, group: [['c11a_jelly', 1, 2]] },
{ w: 4, group: [['c11a_comet', 1, 2]] },
{ w: 3, group: [['c11a_ray', 1, 1], ['c11a_jelly', 0, 1]] },
{ w: 3, group: [['c11a_tobi', 1, 2]] },
{ w: 2, group: [['c11a_ray', 1, 1], ['c11a_tobi', 1, 1]] },
],
t11a_isle1: [
{ w: 5, group: [['c11a_ram', 1, 2]] },
{ w: 4, group: [['c11a_crab', 1, 2]] },
{ w: 3, group: [['c11a_wisp', 1, 1], ['c11a_ram', 0, 1]] },
],
t11a_isle2: [
{ w: 5, group: [['c11a_crab', 1, 2]] },
{ w: 4, group: [['c11a_ram', 1, 2]] },
{ w: 3, group: [['c11a_wisp', 1, 1], ['c11a_crab', 0, 1]] },
{ w: 1, group: [['c11a_owl', 1, 1], ['c11a_ram', 1, 1]] },
],
t11a_isle3: [
{ w: 4, group: [['c11a_ram', 1, 2]] },
{ w: 4, group: [['c11a_crab', 1, 2]] },
{ w: 3, group: [['c11a_wisp', 1, 1], ['c11a_crab', 1, 1]] },
{ w: 5, group: [['c11a_owl', 1, 1], ['c11a_wisp', 0, 1]] },
],
};
export const C11A_ZONES = Object.keys(ENCOUNTERS_C11A);





export const FIXED_C11A = {
[C11A_BATTLE.beast]: { group: [[C11A_HEAD, 1, 1], [C11A_CHEST, 1, 1], [C11A_TAIL, 1, 1]], bg: 'c11a_isle', bgm: C11A_TRACKS.beast, canFlee: false, boss: true },
[C11A_BATTLE.pirate]: { group: [[C11A_CAPTAIN, 1, 1]], bg: 'c11a_gate', bgm: C11A_TRACKS.pirate, canFlee: false, boss: true },
};


export const ZONE_BG_C11A = { t11a_sea: 'c11a_deck', t11a_isle1: 'c11a_isle', t11a_isle2: 'c11a_isle', t11a_isle3: 'c11a_isle' };
