






import { C7_GATE, C7_GATE_B, C7_TEMPLE, C7_SHELL } from './monsters-c7.js?v=fa5bfdad8296';

export const ENCOUNTERS_C7 = {
t7_kingdom: [
{ w: 5, group: [['nokonoko', 1, 2], ['crow_messenger', 0, 1]] },
{ w: 4, group: [['crow_messenger', 1, 2], ['nokonoko', 1, 1]] },
{ w: 4, group: [['card_soldier', 1, 2], ['crow_messenger', 0, 1]] },
{ w: 3, group: [['pakkun', 1, 2], ['nokonoko', 0, 1]] },
{ w: 3, group: [['nokonoko', 2, 3]] },
{ w: 3, group: [['crow_messenger', 2, 2], ['card_soldier', 1, 1]] },
{ w: 2, group: [['pakkun', 1, 1], ['nokonoko', 1, 1]] },
],
t7_temple: [
{ w: 3, group: [['uzu_eel', 1, 1], ['gesso', 0, 1]] },
{ w: 2, group: [['march_broom', 1, 2]] },
{ w: 3, group: [['gesso', 1, 2], ['march_broom', 0, 1]] },
{ w: 4, group: [['water_youma', 1, 1], ['march_broom', 1, 1]] },
{ w: 2, group: [['teresa', 1, 1], ['gesso', 1, 1]] },
{ w: 2, group: [['water_youma', 1, 2], ['uzu_eel', 0, 1]] },
{ w: 3, group: [['curse_lump', 1, 1], ['teresa', 0, 1]] },
{ w: 2, group: [['pakkun', 1, 1], ['uzu_eel', 1, 1]] },
{ w: 2, group: [['uzu_eel', 1, 1], ['gesso', 1, 1], ['water_youma', 1, 1]] },
{ w: 1, group: [['teresa', 1, 1], ['uzu_eel', 1, 1]] },
{ w: 1, group: [['curse_lump', 1, 1], ['water_youma', 1, 1]] },
],
};





export const FIXED_C7 = {
[C7_GATE]: { group: [[C7_GATE, 1, 1], [C7_GATE_B, 1, 1]], bg: 'past_field', bgm: 'boss6', canFlee: false, boss: true },
[C7_TEMPLE]: { group: [[C7_TEMPLE, 1, 1], [C7_SHELL, 1, 1]], bg: 'morgana_hall', bgm: 'boss6', canFlee: false, boss: true },
};


export const ZONE_BG_C7 = { t7_kingdom: 'past_field', t7_temple: 'sand_temple' };
