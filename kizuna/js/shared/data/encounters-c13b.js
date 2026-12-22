





import { C13B_FRANKEN, C13B_DRACUL } from './monsters-c13b.js?v=d0c8a3112ff6';
import { C13B_BATTLE_B as C13B_BATTLE, C13B_TABLE_B as C13B_TABLE, C13B_TRACKS_B as C13B_TRACKS, C13B_BG_B as C13B_BG } from '../maps/c13b-flags.js?v=d0c8a3112ff6';

import './boss-hints-c13b.js?v=d0c8a3112ff6';

export const ENCOUNTERS_C13B = {
[C13B_TABLE.road]: [
{ w: 7, group: [['c13b_bat', 1, 2]] },
{ w: 2, group: [['c13b_owl', 1, 2]] },
{ w: 2, group: [['c13b_bat', 1, 1], ['c13b_owl', 1, 1]] },
],
[C13B_TABLE.village]: [
{ w: 6, group: [['c13b_candle', 1, 2]] },
{ w: 1, group: [['c13b_cat', 1, 1]] },
{ w: 2, group: [['c13b_candle', 1, 1], ['c13b_cat', 1, 1]] },
],
[C13B_TABLE.castle]: [
{ w: 5, group: [['c13b_armor', 1, 2]] },
{ w: 1, group: [['c13b_gargoyle', 1, 1]] },
{ w: 2, group: [['c13b_armor', 1, 1], ['c13b_gargoyle', 1, 1]] },
],
};
export const C13B_ZONES = Object.keys(ENCOUNTERS_C13B);





export const FIXED_C13B = {
[C13B_BATTLE.franken]: { group: [[C13B_FRANKEN, 1, 1]], bg: C13B_BG.castle, bgm: C13B_TRACKS.franken, canFlee: false, boss: true },
[C13B_BATTLE.dracul]: { group: [[C13B_DRACUL, 1, 1]], bg: C13B_BG.tower, bgm: C13B_TRACKS.dracul, canFlee: false, boss: true },
};


export const ZONE_BG_C13B = { [C13B_TABLE.road]: C13B_BG.road, [C13B_TABLE.village]: C13B_BG.road, [C13B_TABLE.castle]: C13B_BG.castle };
