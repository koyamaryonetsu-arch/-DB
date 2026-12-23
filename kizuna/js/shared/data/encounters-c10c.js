




import { C10C_COLONEL, C10C_ALGOL } from './monsters-c10c.js?v=9cac4326539a';
import { C10C_BATTLE_B as C10C_BATTLE, C10C_TRACKS_B as C10C_TRACKS } from '../maps/c10c-flags.js?v=9cac4326539a';

import './boss-hints-c10c.js?v=9cac4326539a';

export const ENCOUNTERS_C10C = {
t10c_isles: [
{ w: 5, group: [['c10c_sheep', 1, 2]] },
{ w: 4, group: [['c10c_ray', 1, 2]] },
{ w: 3, group: [['c10c_puff', 1, 1], ['c10c_sheep', 1, 1]] },
{ w: 3, group: [['c10c_jelly', 1, 1], ['c10c_ray', 0, 1]] },
{ w: 2, group: [['c10c_puff', 2, 2]] },
],
t10c_fort: [
{ w: 5, group: [['c10c_carrier', 1, 2]] },
{ w: 4, group: [['c10c_mole', 1, 2]] },
{ w: 3, group: [['c10c_lamp', 1, 1], ['c10c_carrier', 1, 1]] },
{ w: 3, group: [['c10c_haniwa', 1, 1], ['c10c_mole', 0, 1]] },
{ w: 2, group: [['c10c_haniwa', 1, 1], ['c10c_lamp', 1, 1]] },
],
};
export const C10C_ZONES = Object.keys(ENCOUNTERS_C10C);





export const FIXED_C10C = {
[C10C_BATTLE.colonel]: { group: [[C10C_COLONEL, 1, 1]], bg: 'c10c_ruin', bgm: C10C_TRACKS.colonel, canFlee: false, boss: true },
[C10C_BATTLE.algol]: { group: [[C10C_ALGOL, 1, 1]], bg: 'c10c_room', bgm: C10C_TRACKS.rival, canFlee: false, boss: true },
};


export const ZONE_BG_C10C = { t10c_isles: 'c10c_sky', t10c_fort: 'c10c_belt' };
