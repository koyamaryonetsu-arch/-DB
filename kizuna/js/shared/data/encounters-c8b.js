







import { C8_PAIN, C8_PANIC, C8_HADES } from './monsters-c8b.js?v=bcf5f347c9f8';

export const ENCOUNTERS_C8B = {
t8b_temple: [
{ w: 5, group: [['kerberos', 1, 2], ['bone_fish', 0, 1]] },
{ w: 4, group: [['kerberos', 2, 3]] },
{ w: 3, group: [['bone_fish', 1, 1], ['kerberos', 1, 1]] },
{ w: 3, group: [['biri_jelly', 1, 2], ['kerberos', 1, 1]] },
{ w: 1, group: [['biri_jelly', 1, 1], ['bone_fish', 1, 1]] },

{ w: 1, group: [['cobrar', 1, 1], ['kerberos', 1, 1]] },
],
t8b_deep: [
{ w: 3, group: [['blue_soul', 1, 1], ['biri_jelly', 1, 1], ['kerberos', 1, 1]] },
{ w: 3, group: [['biri_jelly', 1, 1], ['kerberos', 1, 1]] },
{ w: 2, group: [['hydran', 1, 1], ['blue_soul', 1, 1]] },
{ w: 2, group: [['hydran', 1, 1], ['kerberos', 1, 1]] },
{ w: 3, group: [['kerberos', 1, 2], ['bone_fish', 1, 1]] },
{ w: 2, group: [['bone_fish', 1, 1], ['biri_jelly', 1, 1]] },
{ w: 2, group: [['kerberos', 2, 3]] },
{ w: 1, group: [['lamp_smoke', 1, 1], ['kerberos', 1, 1]] },
],
};





export const FIXED_C8B = {
[C8_PAIN]: { group: [[C8_PAIN, 1, 1], [C8_PANIC, 1, 1]], bg: 'yomi_temple', bgm: 'yomi_imps', canFlee: false, boss: true },
[C8_HADES]: { group: [[C8_HADES, 1, 1]], bg: 'yomi_throne', bgm: 'yomi_king', canFlee: false, boss: true },
};


export const ZONE_BG_C8B = { t8b_temple: 'yomi_temple', t8b_deep: 'yomi_deep' };
