






import { C7_REEF, C7_LIGHT } from './monsters-c7s.js?v=9507974a6014';

export const ENCOUNTERS_C7S = {
t7_sea: [
{ w: 5, group: [['pukupuku', 1, 2], ['karon', 0, 1]] },
{ w: 4, group: [['pukupuku', 2, 3]] },
{ w: 3, group: [['jugemu', 1, 1], ['pukupuku', 1, 1]] },
{ w: 3, group: [['karon', 1, 1], ['pukupuku', 1, 1]] },
{ w: 2, group: [['jugemu', 1, 1], ['karon', 1, 1]] },

{ w: 2, group: [['uzu_eel', 1, 1], ['pukupuku', 1, 1]] },
{ w: 2, group: [['gesso', 1, 1], ['jugemu', 1, 1]] },
],
t7_light: [
{ w: 3, group: [['fish_pirate', 1, 1], ['karon', 1, 1], ['jugemu', 1, 1]] },
{ w: 3, group: [['karon', 1, 1], ['teresa', 1, 1]] },
{ w: 2, group: [['pirate_parrot', 1, 1], ['fish_pirate', 1, 1]] },
{ w: 2, group: [['pirate_parrot', 1, 1], ['karon', 1, 1]] },
{ w: 3, group: [['water_youma', 1, 1], ['jugemu', 1, 1]] },
{ w: 2, group: [['pukupuku', 1, 2], ['water_youma', 1, 1]] },
{ w: 1, group: [['jugemu', 1, 2]] },
{ w: 2, group: [['curse_lump', 1, 1], ['teresa', 0, 1]] },
{ w: 2, group: [['gesso', 1, 2]] },
],
};





export const FIXED_C7S = {
[C7_REEF]: { group: [[C7_REEF, 1, 1]], bg: 'sea', bgm: 'boss6', canFlee: false, boss: true },
[C7_LIGHT]: { group: [[C7_LIGHT, 1, 1]], bg: 'tower_top', bgm: 'boss6', canFlee: false, boss: true },
};


export const ZONE_BG_C7S = { t7_sea: 'beach', t7_light: 'tower' };
