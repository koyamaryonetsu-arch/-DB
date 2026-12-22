






import { C11D_MIRROR, C11D_MOON, C11D_QUEEN } from './monsters-c11d.js?v=a8f9a6908581';
import { C11D_BATTLE_B as C11D_BATTLE, C11D_TRACKS_B as C11D_TRACKS } from '../maps/c11d-flags.js?v=a8f9a6908581';

import './boss-hints-c11d.js?v=a8f9a6908581';

export const ENCOUNTERS_C11D = {
t11d_tower1: [
{ w: 5, group: [['c11d_knight', 1, 2]] },
{ w: 4, group: [['c11d_crown', 1, 2]] },
{ w: 3, group: [['c11d_dazzle', 1, 1], ['c11d_knight', 0, 1]] },
{ w: 2, group: [['c11d_crown', 1, 1], ['c11d_dazzle', 1, 1]] },
],
t11d_tower2: [
{ w: 5, group: [['c11d_hmirror', 1, 2]] },
{ w: 4, group: [['c11d_dawn', 1, 2]] },
{ w: 3, group: [['c11d_hmirror', 1, 1], ['c11d_dawn', 1, 1]] },
{ w: 2, group: [['c11d_knight', 1, 1], ['c11d_crown', 1, 1]] },
],
t11d_tower3: [
{ w: 5, group: [['c11d_shard', 1, 2]] },
{ w: 4, group: [['c11d_nmirror', 1, 2]] },
{ w: 3, group: [['c11d_shard', 1, 1], ['c11d_dawn', 1, 1]] },
{ w: 2, group: [['c11d_nmirror', 1, 1], ['c11d_hmirror', 0, 1]] },
],
};
export const C11D_ZONES = Object.keys(ENCOUNTERS_C11D);





export const FIXED_C11D = {
[C11D_BATTLE.duo]: { group: [[C11D_MIRROR, 1, 1], [C11D_MOON, 1, 1]], bg: 'c11d_sound', bgm: C11D_TRACKS.duo, canFlee: false, boss: true },
[C11D_BATTLE.queen]: { group: [[C11D_QUEEN, 1, 1]], bg: 'c11d_throne', bgm: C11D_TRACKS.queen, canFlee: false, boss: true },
};


export const ZONE_BG_C11D = { t11d_tower1: 'c11d_tower', t11d_tower2: 'c11d_tower', t11d_tower3: 'c11d_tower' };
