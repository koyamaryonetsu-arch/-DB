




import { C12D_ROBO, C12D_GABRYU } from './monsters-c12d.js?v=bcf5f347c9f8';
import { C12D_BATTLE_B as C12D_BATTLE, C12D_TABLE_B as C12D_TABLE, C12D_TRACKS_B as C12D_TRACKS, C12D_BG_B as C12D_BG } from '../maps/c12d-flags.js?v=bcf5f347c9f8';

import './boss-hints-c12d.js?v=bcf5f347c9f8';

export const ENCOUNTERS_C12D = {
[C12D_TABLE.mt]: [
{ w: 5, group: [['c12d_bat', 1, 2]] },
{ w: 3, group: [['c12d_mole', 1, 2]] },
{ w: 2, group: [['c12d_golem', 1, 1]] },
{ w: 2, group: [['c12d_bat', 1, 1], ['c12d_mole', 1, 1]] },
{ w: 2, group: [['c12d_golem', 1, 1], ['c12d_bat', 1, 1]] },
],
[C12D_TABLE.lake]: [
{ w: 5, group: [['c12d_slime', 1, 2]] },
{ w: 3, group: [['c12d_crab', 1, 1]] },
{ w: 2, group: [['c12d_fish', 1, 1]] },
{ w: 2, group: [['c12d_slime', 1, 1], ['c12d_crab', 1, 1]] },
{ w: 2, group: [['c12d_fish', 1, 1], ['c12d_slime', 1, 1]] },
],
};
export const C12D_ZONES = Object.keys(ENCOUNTERS_C12D);





export const FIXED_C12D = {
[C12D_BATTLE.pocket]: { group: [[C12D_ROBO, 1, 1]], bg: C12D_BG.mt, bgm: C12D_TRACKS.pocket, canFlee: false, boss: true },
[C12D_BATTLE.gabryu]: { group: [[C12D_GABRYU, 1, 1]], bg: C12D_BG.lake, bgm: C12D_TRACKS.gabryu, canFlee: false, boss: true },
};


export const ZONE_BG_C12D = { [C12D_TABLE.mt]: C12D_BG.mt, [C12D_TABLE.lake]: C12D_BG.lake };
