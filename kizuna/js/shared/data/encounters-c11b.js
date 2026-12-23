






import { C11B_KEEPER, C11B_OBORO, C11B_TENNIN } from './monsters-c11b.js?v=bcf5f347c9f8';
import { C11B_BATTLE_B as C11B_BATTLE, C11B_TRACKS_B as C11B_TRACKS } from '../maps/c11b-flags.js?v=bcf5f347c9f8';

import './boss-hints-c11b.js?v=bcf5f347c9f8';

export const ENCOUNTERS_C11B = {
t11b_alley: [
{ w: 5, group: [['c11b_moth', 1, 2]] },
{ w: 4, group: [['c11b_kage', 1, 2]] },
{ w: 3, group: [['c11b_cat', 1, 1], ['c11b_moth', 0, 1]] },
{ w: 2, group: [['c11b_kage', 1, 1], ['c11b_cat', 1, 1]] },
],
t11b_tower: [
{ w: 5, group: [['c11b_lamp', 1, 2]] },
{ w: 4, group: [['c11b_guard', 1, 2]] },
{ w: 3, group: [['c11b_guard', 1, 1], ['c11b_lamp', 1, 1]] },
{ w: 1, group: [['c11b_moth', 1, 2]] },
],
t11b_towerb: [
{ w: 5, group: [['c11b_dim', 1, 2]] },
{ w: 4, group: [['c11b_cloud', 1, 1], ['c11b_dim', 0, 1]] },
{ w: 3, group: [['c11b_kage', 1, 1], ['c11b_dim', 1, 1]] },
{ w: 2, group: [['c11b_cloud', 1, 2]] },
],
};
export const C11B_ZONES = Object.keys(ENCOUNTERS_C11B);





export const FIXED_C11B = {
[C11B_BATTLE.keeper]: { group: [[C11B_KEEPER, 1, 1]], bg: 'c11b_tower', bgm: C11B_TRACKS.keeper, canFlee: false, boss: true },
[C11B_BATTLE.oboro]: { group: [[C11B_TENNIN, 1, 1], [C11B_OBORO, 1, 1], [C11B_TENNIN, 1, 1]], bg: 'c11b_terrace', bgm: C11B_TRACKS.oboro, canFlee: false, boss: true },
};


export const ZONE_BG_C11B = { t11b_alley: 'c11b_alley', t11b_tower: 'c11b_tower', t11b_towerb: 'c11b_towerb' };
