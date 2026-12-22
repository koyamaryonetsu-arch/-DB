




export const ENCOUNTERS_LAB = {
lab_a: [
{ w: 4, group: [['sandstone_golem', 1, 1], ['mummy_soldier', 1, 2]] },
{ w: 3, group: [['castle_armor', 1, 2], ['cursed_pot', 0, 1]] },
{ w: 3, group: [['lamp_genie', 1, 1], ['mummy_soldier', 1, 1]] },
{ w: 2, group: [['sand_worm', 1, 1], ['sandstone_golem', 0, 1]] },
{ w: 1, group: [['gold_beetle', 1, 2]] },
],
lab_b: [
{ w: 4, group: [['dark_scorpion', 1, 2], ['sandstorm_spirit', 0, 1]] },
{ w: 3, group: [['sand_crab', 1, 1], ['lamp_genie', 1, 1]] },
{ w: 3, group: [['trick_mirror', 1, 1], ['castle_armor', 1, 1]] },
{ w: 2, group: [['sand_worm', 1, 1], ['dark_scorpion', 1, 1]] },
{ w: 1, group: [['gold_beetle', 1, 1], ['sandstone_golem', 1, 1]] },
],
lab_c: [
{ w: 4, group: [['water_dragon', 1, 1], ['moon_ghost', 0, 1]] },
{ w: 3, group: [['mirror_knight', 1, 1], ['dark_scorpion', 1, 1]] },
{ w: 3, group: [['sand_crab', 1, 2], ['water_spirit', 0, 1]] },
{ w: 2, group: [['lamp_genie', 1, 1], ['trick_mirror', 1, 1]] },
{ w: 1, group: [['gold_beetle', 1, 2]] },
],
};


export const FIXED_LAB = {

lab_sphinx_guard: { group: [['sandstone_golem', 2, 2]], bg: 'pyramid', bgm: 'battle', canFlee: true, enemyLv: 43 },

lab_guardians: { group: [['castle_armor', 2, 2], ['sandstone_golem', 1, 1]], bg: 'sand_castle', bgm: 'boss', canFlee: false, enemyLv: 46 },

lab_dragon: { group: [['old_dragon', 1, 1]], bg: 'cave_boss', bgm: 'boss3', canFlee: false, boss: true },

q_kraken: { group: [['giant_squid', 1, 1]], bg: 'sea', bgm: 'boss', canFlee: false, boss: true, enemyLv: 42 },
q_golem: { group: [['magma_golem', 1, 1]], bg: 'plains_east', bgm: 'boss', canFlee: false, boss: true, enemyLv: 42 },
};


export const ZONE_BG_LAB = { lab_a: 'pyramid', lab_b: 'sand_castle', lab_c: 'cave_boss' };
