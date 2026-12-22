







import { C8_KAMEK, C8_BOWSER, KAMEK_KIDS } from './monsters-c8c.js?v=d0c8a3112ff6';

export const ENCOUNTERS_C8C = {
t8c_fort: [
{ w: 5, group: [['mera_bubble', 1, 2], ['tonkachi_bro', 0, 1]] },
{ w: 4, group: [['mera_bubble', 2, 3]] },
{ w: 3, group: [['tonkachi_bro', 1, 1], ['mera_bubble', 1, 1]] },
{ w: 3, group: [['buriki_koopa', 1, 2], ['mera_bubble', 1, 1]] },
{ w: 1, group: [['buriki_koopa', 1, 1], ['tonkachi_bro', 1, 1]] },

{ w: 1, group: [['bone_fish', 1, 1], ['mera_bubble', 1, 1]] },
],
t8c_deep: [
{ w: 3, group: [['dosshiin', 1, 1], ['buriki_koopa', 1, 1], ['mera_bubble', 1, 1]] },
{ w: 3, group: [['buriki_koopa', 1, 1], ['mera_bubble', 1, 1]] },
{ w: 2, group: [['dodeka_killer', 1, 1], ['mera_bubble', 1, 1]] },
{ w: 2, group: [['dodeka_killer', 1, 1], ['tonkachi_bro', 1, 1]] },
{ w: 3, group: [['mera_bubble', 1, 2], ['tonkachi_bro', 1, 1]] },
{ w: 2, group: [['dosshiin', 1, 1], ['tonkachi_bro', 1, 1]] },
{ w: 2, group: [['mera_bubble', 2, 3]] },
{ w: 1, group: [['hydran', 1, 1], ['mera_bubble', 1, 1]] },
],
};





export const FIXED_C8C = {
[C8_KAMEK]: { group: [[C8_KAMEK, 1, 1], ...KAMEK_KIDS.map((sp) => [sp, 1, 1])], bg: 'fort_deck', bgm: 'kamek_magic', canFlee: false, boss: true },
[C8_BOWSER]: { group: [[C8_BOWSER, 1, 1]], bg: 'fort_bridge', bgm: 'bowser_king', canFlee: false, boss: true },
};


export const ZONE_BG_C8C = { t8c_fort: 'fort_deck', t8c_deep: 'fort_engine' };
