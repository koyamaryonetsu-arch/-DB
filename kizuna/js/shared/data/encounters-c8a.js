







import { C8_PET, C8_JAFAR, C8_STAFF } from './monsters-c8a.js?v=fa5bfdad8296';

export const ENCOUNTERS_C8A = {
t8a_palace: [
{ w: 5, group: [['palace_guard', 1, 2], ['sanbo', 0, 1]] },
{ w: 4, group: [['palace_guard', 2, 3]] },
{ w: 3, group: [['sanbo', 1, 1], ['palace_guard', 1, 1]] },
{ w: 3, group: [['cobrar', 1, 2], ['palace_guard', 1, 1]] },
{ w: 1, group: [['cobrar', 1, 1], ['sanbo', 1, 1]] },

{ w: 1, group: [['thorn_goblin', 1, 1], ['palace_guard', 1, 1]] },
],
t8a_deep: [
{ w: 3, group: [['lamp_smoke', 1, 1], ['cobrar', 1, 1], ['palace_guard', 1, 1]] },
{ w: 3, group: [['cobrar', 1, 1], ['palace_guard', 1, 1]] },
{ w: 2, group: [['moon_scarab', 1, 1], ['lamp_smoke', 1, 1]] },
{ w: 2, group: [['moon_scarab', 1, 1], ['palace_guard', 1, 1]] },
{ w: 3, group: [['palace_guard', 1, 2], ['sanbo', 1, 1]] },
{ w: 2, group: [['sanbo', 1, 1], ['cobrar', 1, 1]] },
{ w: 2, group: [['palace_guard', 2, 3]] },
{ w: 1, group: [['ice_mirror', 1, 1], ['palace_guard', 1, 1]] },
],
};






export const FIXED_C8A = {
[C8_PET]: { group: [[C8_PET, 1, 1]], bg: 'pyramid_boss', bgm: 'boss6', canFlee: false, boss: true },
[C8_JAFAR]: { group: [[C8_JAFAR, 1, 1], [C8_STAFF, 1, 1]], bg: 'palace_night', bgm: 'sand_demon', canFlee: false, boss: true },
};


export const ZONE_BG_C8A = { t8a_palace: 'canal', t8a_deep: 'pyramid' };
