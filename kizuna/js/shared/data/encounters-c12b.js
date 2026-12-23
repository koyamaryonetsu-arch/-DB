




import { C12B_NURURI, C12B_NYURURI, C12B_UZURA, C12B_NECK } from './monsters-c12b.js?v=bcf5f347c9f8';
import { C12B_BATTLE_B as C12B_BATTLE, C12B_TABLE_B as C12B_TABLE, C12B_TRACKS_B as C12B_TRACKS, C12B_BG_B as C12B_BG } from '../maps/c12b-flags.js?v=bcf5f347c9f8';

import './boss-hints-c12b.js?v=bcf5f347c9f8';

export const ENCOUNTERS_C12B = {
[C12B_TABLE.sea]: [
{ w: 5, group: [['c12b_jelly', 1, 2]] },
{ w: 3, group: [['c12b_merman', 1, 2]] },
{ w: 2, group: [['c12b_squid', 1, 1]] },
{ w: 2, group: [['c12b_jelly', 1, 1], ['c12b_merman', 1, 1]] },
{ w: 2, group: [['c12b_squid', 1, 1], ['c12b_jelly', 1, 1]] },
],
[C12B_TABLE.shell]: [
{ w: 5, group: [['c12b_conch', 1, 2]] },
{ w: 3, group: [['c12b_coral', 1, 1]] },
{ w: 2, group: [['c12b_siren', 1, 1]] },
{ w: 2, group: [['c12b_conch', 1, 1], ['c12b_coral', 1, 1]] },
{ w: 2, group: [['c12b_siren', 1, 1], ['c12b_conch', 1, 1]] },
],
};
export const C12B_ZONES = Object.keys(ENCOUNTERS_C12B);





export const FIXED_C12B = {
[C12B_BATTLE.eels]: { group: [[C12B_NURURI, 1, 1], [C12B_NYURURI, 1, 1]], bg: C12B_BG.shell, bgm: C12B_TRACKS.eels, canFlee: false, boss: true },
[C12B_BATTLE.uzura]: { group: [[C12B_UZURA, 1, 1], [C12B_NECK, 1, 1]], bg: C12B_BG.hall, bgm: C12B_TRACKS.uzura, canFlee: false, boss: true },
};


export const ZONE_BG_C12B = { [C12B_TABLE.sea]: C12B_BG.sea, [C12B_TABLE.shell]: C12B_BG.shell };
