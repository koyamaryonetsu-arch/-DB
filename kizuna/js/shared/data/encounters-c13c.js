





import { C13C_MONKEY, C13C_WITCH, C13C_MONKEY_N } from './monsters-c13c.js?v=fa5bfdad8296';
import { C13C_BATTLE_B as C13C_BATTLE, C13C_TABLE_B as C13C_TABLE, C13C_TRACKS_B as C13C_TRACKS, C13C_BG_B as C13C_BG } from '../maps/c13c-flags.js?v=fa5bfdad8296';

import './boss-hints-c13c.js?v=fa5bfdad8296';

export const ENCOUNTERS_C13C = {
[C13C_TABLE.road]: [
{ w: 7, group: [['c13c_sheep', 1, 2]] },
{ w: 2, group: [['c13c_crow', 1, 2]] },
{ w: 2, group: [['c13c_sheep', 1, 1], ['c13c_crow', 1, 1]] },
],
[C13C_TABLE.village]: [
{ w: 6, group: [['c13c_mouse', 1, 2]] },
{ w: 1, group: [['c13c_imp', 1, 1]] },
{ w: 2, group: [['c13c_mouse', 1, 1], ['c13c_imp', 1, 1]] },
],
[C13C_TABLE.tower]: [
{ w: 5, group: [['c13c_beetle', 1, 2]] },
{ w: 1, group: [['c13c_whirl', 1, 1]] },
{ w: 2, group: [['c13c_beetle', 1, 1], ['c13c_whirl', 1, 1]] },
],
};
export const C13C_ZONES = Object.keys(ENCOUNTERS_C13C);





export const FIXED_C13C = {
[C13C_BATTLE.monkeys]: { group: [[C13C_MONKEY, C13C_MONKEY_N, C13C_MONKEY_N]], bg: C13C_BG.tower, bgm: C13C_TRACKS.monkeys, canFlee: false, boss: true },
[C13C_BATTLE.witch]: { group: [[C13C_WITCH, 1, 1]], bg: C13C_BG.top, bgm: C13C_TRACKS.witch, canFlee: false, boss: true },
};


export const ZONE_BG_C13C = { [C13C_TABLE.road]: C13C_BG.road, [C13C_TABLE.village]: C13C_BG.road, [C13C_TABLE.tower]: C13C_BG.tower };
