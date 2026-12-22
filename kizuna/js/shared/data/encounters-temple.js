






export const ENCOUNTERS_TEMPLE = {
t_b1_wet: [
{ w: 4, group: [['water_spirit', 1, 2], ['castle_armor', 0, 1]] },
{ w: 3, group: [['water_dragon', 1, 1], ['water_spirit', 0, 1]] },
{ w: 2, group: [['moon_ghost', 1, 2], ['water_spirit', 1, 1]] },
{ w: 2, group: [['water_dragon', 1, 1], ['castle_armor', 1, 1]] },
],
t_b1_dry: [
{ w: 4, group: [['sand_crab', 1, 2], ['sand_worm', 0, 1]] },
{ w: 3, group: [['sand_worm', 1, 1], ['sand_crab', 1, 1]] },
{ w: 2, group: [['dark_scorpion', 1, 2], ['sand_crab', 0, 1]] },
{ w: 2, group: [['sandstone_golem', 1, 1], ['sand_crab', 1, 1]] },
{ w: 1, group: [['gold_beetle', 1, 1]] },
],
t_b2: [
{ w: 4, group: [['mirror_knight', 1, 1], ['trick_mirror', 0, 1]] },
{ w: 3, group: [['trick_mirror', 1, 2], ['moon_ghost', 0, 1]] },
{ w: 3, group: [['mirror_knight', 1, 1], ['water_spirit', 1, 1]] },
{ w: 1, group: [['mirror_knight', 2, 2]] },
],
t_b3: [
{ w: 4, group: [['water_dragon', 1, 1], ['water_spirit', 1, 1]] },
{ w: 3, group: [['water_dragon', 1, 2]] },
{ w: 3, group: [['mirror_knight', 1, 1], ['water_spirit', 1, 2]] },
{ w: 2, group: [['trick_mirror', 1, 1], ['water_dragon', 1, 1]] },
],
};




export const FIXED_TEMPLE = {

mirror_knights: { group: [['mirror_knight', 2, 2]], bg: 'mirror_hall', bgm: 'sand_temple', canFlee: false },

utsushimi: { group: [['utsushimi', 1, 1]], bg: 'mirror_hall', bgm: 'sand_temple', canFlee: false },

prison_guards: { group: [['prison_guard', 2, 2]], bg: 'sand_temple', bgm: 'sand_temple', canFlee: false },

morgana: { group: [['morgana', 3, 3]], bg: 'morgana_hall', bgm: 'morgana', canFlee: false, boss: true },

morgana_true: { group: [['morgana_true', 1, 1]], bg: 'morgana_hall', bgm: 'morgana', canFlee: false, boss: true },
};


export const ZONE_BG_TEMPLE = {
t_b1_wet: 'sand_temple', t_b1_dry: 'sand_temple', t_b2: 'mirror_hall', t_b3: 'sand_temple',
};
