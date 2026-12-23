






import { C9C_NAZOKAKE, C9C_HIKKURI } from './monsters-c9c.js?v=9cac4326539a';
import { C9C_BATTLE, C9C_TRACKS } from '../maps/c9c-flags.js?v=9cac4326539a';

import './boss-hints-c9c.js?v=9cac4326539a';

export const ENCOUNTERS_C9C = {
t9c_river: [
{ w: 6, group: [['c9c_gama', 1, 2]] },
{ w: 3, group: [['c9c_namazu', 1, 1], ['c9c_gama', 0, 1]] },
{ w: 2, group: [['c9c_namazu', 1, 1]] },
],
t9c_pyr: [
{ w: 6, group: [['c9c_bat', 1, 2]] },
{ w: 3, group: [['c9c_scarab', 1, 1], ['c9c_bat', 1, 1]] },
{ w: 2, group: [['c9c_scarab', 1, 2]] },
{ w: 1, group: [['c9c_mummy', 1, 1], ['c9c_bat', 0, 1]] },
],
t9c_pyr2: [
{ w: 4, group: [['c9c_bat', 1, 2]] },
{ w: 3, group: [['c9c_mummy', 1, 1], ['c9c_scarab', 0, 1]] },
{ w: 2, group: [['c9c_golem', 1, 1]] },
{ w: 1, group: [['c9c_golem', 1, 1], ['c9c_bat', 1, 1]] },
{ w: 2, group: [['c9c_scarab', 1, 1], ['c9c_mummy', 1, 1]] },
],
};
export const C9C_ZONES = Object.keys(ENCOUNTERS_C9C);





export const FIXED_C9C = {
[C9C_BATTLE.riddle]: { group: [[C9C_NAZOKAKE, 1, 1]], bg: 'c9c_pyramid', bgm: C9C_TRACKS.riddle, canFlee: false, boss: true },
[C9C_BATTLE.trio2]: { group: [[C9C_HIKKURI, 1, 1]], bg: 'c9c_note', bgm: C9C_TRACKS.trio2, canFlee: false, boss: true },
};


export const ZONE_BG_C9C = { t9c_river: 'c9c_river', t9c_pyr: 'c9c_pyramid', t9c_pyr2: 'c9c_pyramid' };
