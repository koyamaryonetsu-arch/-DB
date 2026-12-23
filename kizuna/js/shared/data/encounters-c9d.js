







import { C9D_MU, C9D_MUMU, C9D_TWIN, C9D_KAGE } from './monsters-c9d.js?v=fa5bfdad8296';
import { C9D_BATTLE, C9D_TRACKS } from '../maps/c9d-flags.js?v=fa5bfdad8296';

import './boss-hints-c9d.js?v=fa5bfdad8296';

export const ENCOUNTERS_C9D = {
t9d_lane: [
{ w: 5, group: [[C9D_TWIN, 2, 2]] },
{ w: 4, group: [['c9d_moth', 1, 2]] },
{ w: 3, group: [['c9d_spider', 1, 1], ['c9d_moth', 0, 1]] },
{ w: 1, group: [[C9D_KAGE, 1, 1]] },
],
t9d_lane2: [
{ w: 3, group: [[C9D_TWIN, 2, 2]] },
{ w: 3, group: [['c9d_spider', 1, 2]] },
{ w: 3, group: [['c9d_goat', 1, 1]] },
{ w: 2, group: [['c9d_goat', 1, 1], ['c9d_moth', 1, 1]] },
{ w: 1, group: [[C9D_KAGE, 1, 1]] },
{ w: 1, group: [[C9D_KAGE, 1, 1], ['c9d_spider', 1, 1]] },
],
};
export const C9D_ZONES = Object.keys(ENCOUNTERS_C9D);




export const FIXED_C9D = {
[C9D_BATTLE.mu]: { group: [[C9D_MU, 1, 1], [C9D_MUMU, 1, 1]], bg: 'c9d_grave', bgm: C9D_TRACKS.mu, canFlee: false, boss: true },
};


export const ZONE_BG_C9D = { t9d_lane: 'c9d_lane', t9d_lane2: 'c9d_lane' };
