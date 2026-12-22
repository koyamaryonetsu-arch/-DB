





import { C10B_GECKO, C10B_OWL, C10B_OWL_FAKE } from './monsters-c10b.js?v=9507974a6014';
import { C10B_BATTLE_B as C10B_BATTLE, C10B_TRACKS_B as C10B_TRACKS } from '../maps/c10b-flags.js?v=9507974a6014';

import './boss-hints-c10b.js?v=9507974a6014';

export const ENCOUNTERS_C10B = {
t10b_blue_wet: [
{ w: 5, group: [['c10b_spirit', 1, 2]] },
{ w: 4, group: [['c10b_fish', 1, 2]] },
{ w: 3, group: [['c10b_spirit', 1, 1], ['c10b_fish', 1, 1]] },
{ w: 2, group: [['c10b_fish', 1, 1], ['c10b_crab', 1, 1]] },
],
t10b_blue_dry: [
{ w: 5, group: [['c10b_crab', 1, 2]] },
{ w: 4, group: [['c10b_sand', 1, 2]] },
{ w: 3, group: [['c10b_crab', 1, 1], ['c10b_sand', 1, 1]] },
{ w: 2, group: [['c10b_sand', 1, 1], ['c10b_spirit', 1, 1]] },
],
};
export const C10B_ZONES = Object.keys(ENCOUNTERS_C10B);




export const C10B_WATCH = {
[C10B_BATTLE.watch[0]]: [['c10b_iceowl', 2, 2]],
[C10B_BATTLE.watch[1]]: [['c10b_wolf', 2, 2]],
[C10B_BATTLE.watch[2]]: [['c10b_armor', 1, 1], ['c10b_iceowl', 1, 1]],
};





export const FIXED_C10B = {
[C10B_BATTLE.blue]: { group: [[C10B_GECKO, 1, 1]], bg: 'c10b_dry', bgm: C10B_TRACKS.gecko, canFlee: false, boss: true },
[C10B_BATTLE.white]: { group: [[C10B_OWL, 1, 1], [C10B_OWL_FAKE, 3, 3]], bg: 'c10b_moon', bgm: C10B_TRACKS.owl, canFlee: false, boss: true },
...Object.fromEntries(Object.entries(C10B_WATCH).map(([id, group]) => [id, { group, bg: 'c10b_ice', canFlee: true, loseOk: true }])),
};


export const ZONE_BG_C10B = { t10b_blue_wet: 'c10b_mirror', t10b_blue_dry: 'c10b_mirror' };
