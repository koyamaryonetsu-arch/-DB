





import { C13A_PACK, C13A_MOG, C13A_PERO, C13A_GRINCHO } from './monsters-c13a.js?v=d0c8a3112ff6';
import { C13A_BATTLE_B as C13A_BATTLE, C13A_TABLE_B as C13A_TABLE, C13A_TRACKS_B as C13A_TRACKS, C13A_BG_B as C13A_BG } from '../maps/c13a-flags.js?v=d0c8a3112ff6';

import './boss-hints-c13a.js?v=d0c8a3112ff6';

export const ENCOUNTERS_C13A = {
[C13A_TABLE.road]: [
{ w: 7, group: [['c13a_bird', 1, 2]] },
{ w: 2, group: [['c13a_potato', 1, 2]] },
{ w: 2, group: [['c13a_bird', 1, 1], ['c13a_potato', 1, 1]] },
],
[C13A_TABLE.store]: [
{ w: 8, group: [['c13a_rat', 1, 2]] },
{ w: 1, group: [['c13a_jam', 1, 1]] },
{ w: 2, group: [['c13a_rat', 1, 1], ['c13a_jam', 1, 1]] },
],
[C13A_TABLE.cave]: [
{ w: 5, group: [['c13a_mush', 1, 2]] },
{ w: 1, group: [['c13a_box', 1, 1]] },
{ w: 2, group: [['c13a_mush', 1, 1], ['c13a_box', 1, 1]] },
],
};
export const C13A_ZONES = Object.keys(ENCOUNTERS_C13A);





export const FIXED_C13A = {
[C13A_BATTLE.snack]: { group: [[C13A_PACK, 1, 1], [C13A_MOG, 1, 1], [C13A_PERO, 1, 1]], bg: C13A_BG.store, bgm: C13A_TRACKS.snack, canFlee: false, boss: true },
[C13A_BATTLE.grincho]: { group: [[C13A_GRINCHO, 1, 1]], bg: C13A_BG.cave, bgm: C13A_TRACKS.grincho, canFlee: false, boss: true },
};


export const ZONE_BG_C13A = { [C13A_TABLE.road]: C13A_BG.road, [C13A_TABLE.store]: C13A_BG.store, [C13A_TABLE.cave]: C13A_BG.cave };
