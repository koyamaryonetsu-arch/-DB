




import { C12C_BUBBLEBOY, C12C_WAIDAM } from './monsters-c12c.js?v=d0c8a3112ff6';
import { C12C_BATTLE_B as C12C_BATTLE, C12C_TABLE_B as C12C_TABLE, C12C_TRACKS_B as C12C_TRACKS, C12C_BG_B as C12C_BG } from '../maps/c12c-flags.js?v=d0c8a3112ff6';

import './boss-hints-c12c.js?v=d0c8a3112ff6';

export const ENCOUNTERS_C12C = {
[C12C_TABLE.field]: [
{ w: 5, group: [['c12c_frog', 1, 2]] },
{ w: 3, group: [['c12c_vulture', 1, 2]] },
{ w: 2, group: [['c12c_bonefish', 1, 1]] },
{ w: 2, group: [['c12c_frog', 1, 1], ['c12c_vulture', 1, 1]] },
{ w: 2, group: [['c12c_bonefish', 1, 1], ['c12c_frog', 1, 1]] },
],
[C12C_TABLE.dam]: [
{ w: 5, group: [['c12c_guard', 1, 2]] },
{ w: 3, group: [['c12c_beetle', 1, 1]] },
{ w: 2, group: [['c12c_spider', 1, 1]] },
{ w: 2, group: [['c12c_guard', 1, 1], ['c12c_beetle', 1, 1]] },
{ w: 2, group: [['c12c_spider', 1, 1], ['c12c_guard', 1, 1]] },
],
};
export const C12C_ZONES = Object.keys(ENCOUNTERS_C12C);





export const FIXED_C12C = {
[C12C_BATTLE.bubble]: { group: [[C12C_BUBBLEBOY, 1, 1]], bg: C12C_BG.dam, bgm: C12C_TRACKS.bubble, canFlee: false, boss: true },
[C12C_BATTLE.waidam]: { group: [[C12C_WAIDAM, 1, 1]], bg: C12C_BG.control, bgm: C12C_TRACKS.waidam, canFlee: false, boss: true },
};


export const ZONE_BG_C12C = { [C12C_TABLE.field]: C12C_BG.field, [C12C_TABLE.dam]: C12C_BG.dam };
