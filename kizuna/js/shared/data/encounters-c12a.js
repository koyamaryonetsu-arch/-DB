






import { C12A_ELDER, C12A_MUSA, C12A_KOJI, C12A_NYANJI, C12A_TAKO, C12A_LEG } from './monsters-c12a.js?v=9507974a6014';
import { C12A_BATTLE_B as C12A_BATTLE, C12A_TRACKS_B as C12A_TRACKS, C12A_BG_B as C12A_BG } from '../maps/c12a-flags.js?v=9507974a6014';

import './boss-hints-c12a.js?v=9507974a6014';

export const ENCOUNTERS_C12A = {
t12a_forest: [
{ w: 5, group: [['c12a_kodama', 1, 2]] },
{ w: 4, group: [['c12a_wolf', 1, 2]] },
{ w: 3, group: [['c12a_wolf', 1, 1], ['c12a_kodama', 1, 1]] },
],
t12a_ship1: [
{ w: 5, group: [['c12a_mummy', 1, 2]] },
{ w: 1, group: [['c12a_scorp', 1, 1]] },
{ w: 2, group: [['c12a_mummy', 1, 1], ['c12a_scorp', 1, 1]] },
],
t12a_ship2: [
{ w: 4, group: [['c12a_mummy', 1, 2]] },
{ w: 1, group: [['c12a_scorp', 1, 1]] },
{ w: 2, group: [['c12a_mummy', 1, 1], ['c12a_scorp', 1, 1]] },
],
t12a_isle: [
{ w: 5, group: [['c12a_sheep', 1, 2]] },
{ w: 1, group: [['c12a_hare', 1, 1]] },
{ w: 3, group: [['c12a_hare', 1, 1], ['c12a_sheep', 1, 1]] },
],
};
export const C12A_ZONES = Object.keys(ENCOUNTERS_C12A);






export const FIXED_C12A = {
[C12A_BATTLE.elder]: { group: [[C12A_ELDER, 1, 1]], bg: C12A_BG.forest, bgm: C12A_TRACKS.elder, canFlee: false, boss: true },
[C12A_BATTLE.pocket]: { group: [[C12A_MUSA, 1, 1], [C12A_KOJI, 1, 1], [C12A_NYANJI, 1, 1]], bg: C12A_BG.ship, bgm: C12A_TRACKS.pocket, canFlee: false, boss: true },
[C12A_BATTLE.octopus]: { group: [[C12A_TAKO, 1, 1], [C12A_LEG, 4, 4]], bg: C12A_BG.port, bgm: C12A_TRACKS.octopus, canFlee: false, boss: true },
};


export const ZONE_BG_C12A = { t12a_forest: C12A_BG.forest, t12a_ship1: C12A_BG.ship, t12a_ship2: C12A_BG.ship, t12a_isle: C12A_BG.isle };
