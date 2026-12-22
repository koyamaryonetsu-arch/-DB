







import { C7_WITCH, C7_THORN, C7_SHADOW } from './monsters-c7i.js?v=9507974a6014';

export const ENCOUNTERS_C7I = {
t7_snow: [
{ w: 5, group: [['ice_bro', 1, 2], ['ice_pakkun', 0, 1]] },
{ w: 4, group: [['ice_bro', 2, 3]] },
{ w: 3, group: [['ice_pakkun', 1, 1], ['ice_bro', 1, 1]] },
{ w: 3, group: [['thorn_goblin', 1, 2], ['ice_bro', 1, 1]] },
{ w: 2, group: [['thorn_goblin', 1, 1], ['ice_pakkun', 1, 1]] },

{ w: 2, group: [['jugemu', 1, 1], ['ice_bro', 1, 1]] },
{ w: 1, group: [['karon', 1, 1], ['ice_bro', 1, 1]] },
],
t7_castle: [
{ w: 3, group: [['ice_mirror', 1, 1], ['thorn_goblin', 1, 1], ['ice_pakkun', 1, 1]] },
{ w: 3, group: [['thorn_goblin', 1, 1], ['ice_bro', 1, 1]] },
{ w: 2, group: [['blizzard', 1, 1], ['ice_mirror', 1, 1]] },
{ w: 2, group: [['blizzard', 1, 1], ['thorn_goblin', 1, 1]] },
{ w: 3, group: [['ice_bro', 1, 2], ['ice_pakkun', 1, 1]] },
{ w: 2, group: [['ice_pakkun', 1, 1], ['ice_bro', 1, 1]] },
{ w: 2, group: [['fish_pirate', 1, 1], ['ice_bro', 1, 1]] },
{ w: 2, group: [['karon', 1, 1], ['ice_bro', 1, 1]] },
],
};





export const FIXED_C7I = {
[C7_WITCH]: { group: [[C7_WITCH, 1, 1], [C7_THORN, 1, 1]], bg: 'summit', bgm: 'boss6', canFlee: false, boss: true },
[C7_SHADOW]: { group: [[C7_SHADOW, 1, 1]], bg: 'mirror_hall', bgm: 'nocto_shadow', canFlee: false, boss: true },
};


export const ZONE_BG_C7I = { t7_snow: 'snowfield', t7_castle: 'ice_cave' };
