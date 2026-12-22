





import { C13D_TRIO, C13D_SHADOW } from './monsters-c13d.js?v=9507974a6014';
import { C13D_BATTLE_B as C13D_BATTLE, C13D_TABLE_B as C13D_TABLE, C13D_TRACKS_B as C13D_TRACKS, C13D_BG_B as C13D_BG } from '../maps/c13d-flags.js?v=9507974a6014';

import './boss-hints-c13d.js?v=9507974a6014';

export const ENCOUNTERS_C13D = {
[C13D_TABLE.lake]: [
{ w: 5, group: [['c13d_gull', 1, 2]] },
{ w: 3, group: [['c13d_jelly', 1, 2]] },
{ w: 2, group: [['c13d_serpent', 1, 1]] },
{ w: 2, group: [['c13d_jelly', 1, 1], ['c13d_serpent', 1, 1]] },
],
[C13D_TABLE.tower]: [
{ w: 5, group: [['c13d_wisp', 1, 2]] },
{ w: 3, group: [['c13d_gargoyle', 1, 2]] },
{ w: 2, group: [['c13d_knight', 1, 1]] },
{ w: 2, group: [['c13d_gargoyle', 1, 1], ['c13d_knight', 1, 1]] },
],
};
export const C13D_ZONES = Object.keys(ENCOUNTERS_C13D);





export const FIXED_C13D = {
[C13D_BATTLE.pocket]: { group: C13D_TRIO.map((sp) => [sp, 1, 1]), bg: C13D_BG.tower, bgm: C13D_TRACKS.pocket, canFlee: false, boss: true },
[C13D_BATTLE.shadow]: { group: [[C13D_SHADOW, 1, 1]], bg: C13D_BG.top, bgm: C13D_TRACKS.shadow, canFlee: false, boss: true },
};


export const ZONE_BG_C13D = { [C13D_TABLE.lake]: C13D_BG.lake, [C13D_TABLE.tower]: C13D_BG.tower };
