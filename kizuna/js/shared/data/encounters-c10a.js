







import { C10R_TAMAGON, C10G_MOLD } from './monsters-c10a.js?v=9507974a6014';
import { C10A_BATTLE, C10A_TRACKS } from '../maps/c10a-flags.js?v=9507974a6014';

import './boss-hints-c10a.js?v=9507974a6014';

export const ENCOUNTERS_C10A = {
t10r_1: [
{ w: 5, group: [['c10r_lizard', 1, 2]] },
{ w: 4, group: [['c10r_slime', 1, 2]] },
{ w: 3, group: [['c10r_lizard', 1, 1], ['c10r_slime', 1, 1]] },
{ w: 2, group: [['c10r_pot', 1, 1]] },
],
t10r_2: [
{ w: 2, group: [['c10r_turtle', 1, 1]] },
{ w: 2, group: [['c10r_pot', 1, 2]] },
{ w: 3, group: [['c10r_lizard', 1, 2]] },
{ w: 2, group: [['c10r_turtle', 1, 1], ['c10r_slime', 1, 1]] },
{ w: 2, group: [['c10r_pot', 1, 1], ['c10r_lizard', 1, 1]] },
],
t10g_1: [
{ w: 5, group: [['c10g_spore', 1, 2]] },
{ w: 4, group: [['c10g_vine', 1, 2]] },
{ w: 3, group: [['c10g_spore', 1, 1], ['c10g_vine', 1, 1]] },
{ w: 2, group: [['c10g_bag', 1, 1]] },
],
t10g_2: [
{ w: 3, group: [['c10g_beetle', 1, 1]] },
{ w: 1, group: [['c10g_bag', 1, 2]] },
{ w: 3, group: [['c10g_vine', 1, 2]] },
{ w: 2, group: [['c10g_beetle', 1, 1], ['c10g_spore', 1, 1]] },
{ w: 2, group: [['c10g_bag', 1, 1], ['c10g_spore', 1, 1]] },
],
};
export const C10A_ZONES = Object.keys(ENCOUNTERS_C10A);





export const FIXED_C10A = {
[C10A_BATTLE.red]: { group: [[C10R_TAMAGON, 1, 1]], bg: 'c10r_heat', bgm: C10A_TRACKS.redBoss, canFlee: false, boss: true },
[C10A_BATTLE.green]: { group: [[C10G_MOLD, 1, 1]], bg: 'c10g_tree', bgm: C10A_TRACKS.greenBoss, canFlee: false, boss: true },
};


export const ZONE_BG_C10A = { t10r_1: 'c10r_road', t10r_2: 'c10r_road', t10g_1: 'c10g_roots', t10g_2: 'c10g_roots' };
