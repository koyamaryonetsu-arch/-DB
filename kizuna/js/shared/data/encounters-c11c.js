






import { C11C_HEAD, C11C_ARM, C11C_LEG, C11C_ACE, C11C_GUARD } from './monsters-c11c.js?v=920969a41edb';
import { C11C_BATTLE_B as C11C_BATTLE, C11C_TRACKS_B as C11C_TRACKS } from '../maps/c11c-flags.js?v=920969a41edb';

import './boss-hints-c11c.js?v=920969a41edb';

export const ENCOUNTERS_C11C = {
t11c_hall1: [
{ w: 5, group: [['c11c_tmoon', 1, 2]] },
{ w: 4, group: [['c11c_tstar', 1, 2]] },
{ w: 3, group: [['c11c_bird', 1, 1], ['c11c_tmoon', 0, 1]] },
{ w: 2, group: [['c11c_tmoon', 1, 1], ['c11c_tstar', 1, 1]] },
],
t11c_hall2: [
{ w: 5, group: [['c11c_tcomet', 1, 2]] },
{ w: 4, group: [['c11c_lamp', 1, 2]] },
{ w: 3, group: [['c11c_tcomet', 1, 1], ['c11c_lamp', 1, 1]] },
{ w: 2, group: [['c11c_tstar', 1, 1], ['c11c_bird', 1, 1]] },
],
t11c_hall3: [
{ w: 5, group: [['c11c_tsun', 1, 2]] },
{ w: 4, group: [['c11c_moth', 1, 2]] },
{ w: 3, group: [['c11c_tsun', 1, 1], ['c11c_tcomet', 1, 1]] },
{ w: 2, group: [['c11c_moth', 1, 1], ['c11c_lamp', 0, 1]] },
],
};
export const C11C_ZONES = Object.keys(ENCOUNTERS_C11C);





export const FIXED_C11C = {
[C11C_BATTLE.mecha]: { group: [[C11C_ARM, 1, 1], [C11C_HEAD, 1, 1], [C11C_LEG, 1, 1]], bg: 'c11c_tower', bgm: C11C_TRACKS.mecha, canFlee: false, boss: true },
[C11C_BATTLE.ace]: { group: [[C11C_GUARD, 1, 1], [C11C_ACE, 1, 1], [C11C_GUARD, 1, 1]], bg: 'c11c_door', bgm: C11C_TRACKS.ace, canFlee: false, boss: true },
};


export const ZONE_BG_C11C = { t11c_hall1: 'c11c_hall', t11c_hall2: 'c11c_hall', t11c_hall3: 'c11c_hall' };
