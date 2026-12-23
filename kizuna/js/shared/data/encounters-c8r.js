






import { C8_GATE1, C8_GATE2, C8_GATEKEEPER, C8_TRIAL_GUARD, C8_TRIAL_DUEL, C8_SOLITUS, C8_WIND, C8_PUFF, C8_SHADOW } from './monsters-c8r.js?v=fa5bfdad8296';

export const ENCOUNTERS_C8R = {
t8r_wing: [
{ w: 5, group: [['toki_soul', 1, 2], ['kage_scarab', 0, 1]] },
{ w: 4, group: [['toki_soul', 2, 3]] },
{ w: 3, group: [['kage_scarab', 1, 1], ['toki_soul', 1, 1]] },
{ w: 3, group: [['toki_moth', 1, 2], ['toki_soul', 1, 1]] },
{ w: 1, group: [['toki_moth', 1, 1], ['kage_scarab', 1, 1]] },

{ w: 1, group: [['tonkachi_bro', 1, 1], ['toki_soul', 1, 1]] },
],
t8r_last: [
{ w: 3, group: [['chikutaku_wani', 1, 1], ['toki_moth', 1, 1], ['toki_soul', 1, 1]] },
{ w: 3, group: [['toki_moth', 1, 1], ['toki_soul', 1, 1]] },
{ w: 2, group: [['sand_knight', 1, 1], ['toki_soul', 1, 1]] },
{ w: 2, group: [['sand_knight', 1, 1], ['kage_scarab', 1, 1]] },
{ w: 3, group: [['toki_soul', 1, 2], ['kage_scarab', 1, 1]] },
{ w: 2, group: [['chikutaku_wani', 1, 1], ['kage_scarab', 1, 1]] },
{ w: 2, group: [['toki_soul', 2, 3]] },
{ w: 1, group: [['dodeka_killer', 1, 1], ['toki_soul', 1, 1]] },
],
};









export const FIXED_C8R = {
[C8_GATE1]: { group: [[C8_GATE1, 1, 1]], bg: 'rift_hall', bgm: 'c8r_gate', canFlee: false, boss: true },
[C8_GATE2]: { group: [[C8_GATE2, 1, 1]], bg: 'rift_hall', bgm: 'c8r_gate', canFlee: false, boss: true },
[C8_GATEKEEPER]: { group: [[C8_GATEKEEPER, 1, 1]], bg: 'rift_hall', bgm: 'c8r_gate', canFlee: false, boss: true },
[C8_TRIAL_GUARD]: { group: [[C8_WIND, 1, 1], [C8_PUFF, 2, 2]], bg: 'rift_moon', bgm: 'c8r_wing', canFlee: false, boss: true },
[C8_TRIAL_DUEL]: { group: [[C8_SHADOW, 1, 1]], bg: 'rift_ice', bgm: 'c8r_wing', canFlee: false, boss: true },
[C8_SOLITUS]: { group: [[C8_SOLITUS, 1, 1]], bg: 'rift_core', bgm: 'c8r_solitus', canFlee: false, boss: true },
};


export const ZONE_BG_C8R = { t8r_wing: 'rift_wing', t8r_last: 'rift_last' };
