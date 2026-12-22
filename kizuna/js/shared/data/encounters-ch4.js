

export const ENCOUNTERS_CH4 = {

s_coast: [
{ w: 4, group: [['sand_slime', 2, 3]] },
{ w: 3, group: [['sand_vulture', 1, 2], ['sand_slime', 0, 1]] },
{ w: 2, group: [['sand_slime', 1, 2], ['sand_vulture', 1, 1]] },
{ w: 1, group: [['scorpion_soldier', 1, 1], ['sand_slime', 1, 2]] },
],
s_dune: [
{ w: 4, group: [['scorpion_soldier', 1, 2], ['sand_slime', 0, 1]] },
{ w: 3, group: [['sand_slime', 2, 4]] },
{ w: 3, group: [['sand_vulture', 1, 2], ['sand_slime', 1, 1]] },
{ w: 2, group: [['scorpion_soldier', 1, 1], ['sand_vulture', 1, 1], ['sand_slime', 0, 1]] },
{ w: 2, group: [['mirage_flower', 1, 1], ['scorpion_soldier', 1, 1]] },
{ w: 1, group: [['gold_beetle', 1, 1]] },
],
s_oasis: [
{ w: 4, group: [['mirage_flower', 1, 2], ['sand_slime', 0, 1]] },
{ w: 3, group: [['mirage_flower', 1, 1], ['sand_slime', 1, 2]] },
{ w: 2, group: [['scorpion_soldier', 1, 1], ['mirage_flower', 1, 1]] },

{ w: 2, group: [['toge_saboten', 1, 1], ['sand_slime', 0, 1]] },
{ w: 1, group: [['gold_beetle', 1, 1]] },
],

s_coast_night: [
{ w: 4, group: [['moon_ghost', 1, 1], ['sand_slime', 1, 2]] },
{ w: 3, group: [['sand_slime', 2, 4]] },
{ w: 2, group: [['moon_ghost', 1, 2]] },
],
s_dune_night: [
{ w: 4, group: [['moon_ghost', 1, 2], ['scorpion_soldier', 0, 1]] },
{ w: 3, group: [['scorpion_soldier', 2, 3]] },
{ w: 2, group: [['moon_ghost', 1, 1], ['scorpion_soldier', 1, 2]] },
{ w: 2, group: [['mirage_flower', 1, 2], ['moon_ghost', 1, 1]] },
{ w: 1, group: [['gold_beetle', 1, 2]] },
],
s_oasis_night: [
{ w: 4, group: [['mirage_flower', 1, 2], ['moon_ghost', 1, 1]] },
{ w: 3, group: [['moon_ghost', 1, 2], ['sand_slime', 0, 1]] },
{ w: 1, group: [['gold_beetle', 1, 1]] },
],

s_well: [
{ w: 4, group: [['sand_slime', 2, 3]] },
{ w: 3, group: [['scorpion_soldier', 1, 2], ['sand_slime', 0, 1]] },
{ w: 2, group: [['sand_slime', 1, 2], ['scorpion_soldier', 1, 1]] },
],

s_canal: [
{ w: 4, group: [['dry_frog', 1, 2], ['sand_slime', 0, 1]] },
{ w: 3, group: [['scorpion_soldier', 1, 2], ['dry_frog', 0, 1]] },
{ w: 2, group: [['sand_slime', 2, 3]] },
{ w: 2, group: [['dry_frog', 2, 3]] },
],
s_canal2: [
{ w: 4, group: [['scorpion_soldier', 1, 2], ['dry_frog', 1, 1]] },
{ w: 3, group: [['dry_frog', 2, 3]] },
{ w: 2, group: [['scorpion_soldier', 2, 3]] },
{ w: 2, group: [['dry_frog', 1, 2], ['sand_slime', 1, 2]] },
],

s_pcanal: [
{ w: 4, group: [['moon_ghost', 1, 2], ['dry_frog', 0, 1]] },
{ w: 3, group: [['scorpion_soldier', 1, 2], ['moon_ghost', 1, 1]] },
{ w: 3, group: [['dry_frog', 2, 3]] },
{ w: 2, group: [['mirage_flower', 1, 2], ['moon_ghost', 0, 1]] },
{ w: 1, group: [['gold_beetle', 1, 1]] },
],

s_pdesert: [
{ w: 4, group: [['sandstone_golem', 1, 1], ['scorpion_soldier', 0, 1]] },
{ w: 3, group: [['scorpion_soldier', 1, 2], ['sand_vulture', 1, 1]] },
{ w: 3, group: [['sand_vulture', 2, 3]] },
{ w: 2, group: [['sandstone_golem', 1, 1], ['sand_vulture', 1, 1]] },
{ w: 1, group: [['gold_beetle', 1, 1]] },
],
s_pdesert_night: [
{ w: 4, group: [['lamp_genie', 1, 1], ['moon_ghost', 0, 1]] },
{ w: 3, group: [['moon_ghost', 1, 2], ['sandstone_golem', 0, 1]] },
{ w: 2, group: [['lamp_genie', 1, 1], ['scorpion_soldier', 1, 1]] },
{ w: 1, group: [['gold_beetle', 1, 2]] },
],

s_pyr1: [
{ w: 4, group: [['mummy_soldier', 1, 2]] },
{ w: 3, group: [['mummy_soldier', 1, 1], ['cursed_pot', 1, 1]] },
{ w: 2, group: [['scorpion_soldier', 1, 2], ['mummy_soldier', 0, 1]] },
{ w: 2, group: [['moon_ghost', 1, 1], ['mummy_soldier', 1, 1]] },
],

s_pyr_b1: [
{ w: 5, group: [['mummy_soldier', 2, 3]] },
{ w: 2, group: [['mummy_soldier', 1, 2], ['cursed_pot', 1, 1]] },
],

s_pyr2: [
{ w: 4, group: [['sandstone_golem', 1, 1], ['mummy_soldier', 0, 1]] },
{ w: 3, group: [['mummy_soldier', 2, 2]] },
{ w: 2, group: [['cursed_pot', 1, 2]] },
{ w: 2, group: [['sandstone_golem', 1, 1], ['cursed_pot', 1, 1]] },
],
s_pyr3: [
{ w: 4, group: [['mummy_soldier', 1, 2], ['moon_ghost', 0, 1]] },
{ w: 3, group: [['sandstone_golem', 1, 1]] },
{ w: 2, group: [['cursed_pot', 1, 1], ['mummy_soldier', 1, 1]] },
],
s_pyr4: [
{ w: 4, group: [['mummy_soldier', 2, 2], ['sandstone_golem', 0, 1]] },
{ w: 2, group: [['sandstone_golem', 1, 1], ['cursed_pot', 1, 1]] },
],

s_sdesert: [
{ w: 4, group: [['sand_worm', 1, 1], ['scorpion_soldier', 0, 1]] },
{ w: 3, group: [['sandstorm_spirit', 1, 2]] },
{ w: 3, group: [['sand_worm', 1, 1], ['sandstorm_spirit', 1, 1]] },
{ w: 2, group: [['sand_vulture', 2, 3]] },
{ w: 1, group: [['gold_beetle', 1, 1]] },
],
s_sdesert_night: [
{ w: 4, group: [['dark_scorpion', 1, 2], ['moon_ghost', 0, 1]] },
{ w: 3, group: [['sand_worm', 1, 1], ['moon_ghost', 1, 1]] },
{ w: 2, group: [['lamp_genie', 1, 1], ['dark_scorpion', 1, 1]] },
{ w: 2, group: [['moon_ghost', 1, 2]] },
{ w: 1, group: [['gold_beetle', 1, 2]] },
],

s_duna: [
{ w: 4, group: [['sand_worm', 1, 1], ['sand_vulture', 0, 1]] },
{ w: 3, group: [['sandstorm_spirit', 1, 2]] },
{ w: 2, group: [['castle_armor', 1, 1], ['sand_vulture', 1, 1]] },
{ w: 2, group: [['sand_vulture', 2, 3]] },
{ w: 1, group: [['gold_beetle', 1, 1]] },
],
s_duna_night: [
{ w: 4, group: [['dark_scorpion', 1, 2], ['moon_ghost', 0, 1]] },
{ w: 3, group: [['castle_armor', 1, 1], ['moon_ghost', 1, 1]] },
{ w: 2, group: [['lamp_genie', 1, 1], ['sand_worm', 0, 1]] },
{ w: 1, group: [['gold_beetle', 1, 2]] },
],

s_castle: [
{ w: 4, group: [['castle_armor', 1, 1], ['cursed_pot', 0, 1]] },
{ w: 3, group: [['moon_ghost', 1, 2], ['castle_armor', 0, 1]] },
{ w: 2, group: [['sandstone_golem', 1, 1], ['moon_ghost', 0, 1]] },
{ w: 2, group: [['cursed_pot', 2, 2]] },
],
s_castle2: [
{ w: 4, group: [['castle_armor', 2, 2]] },
{ w: 3, group: [['castle_armor', 1, 1], ['moon_ghost', 1, 1]] },
{ w: 2, group: [['sandstone_golem', 1, 1], ['cursed_pot', 1, 1]] },
{ w: 2, group: [['dark_scorpion', 1, 2], ['castle_armor', 0, 1]] },
],

s_sandsea: [
{ w: 5, group: [['sand_shark', 1, 2]] },
{ w: 3, group: [['sand_shark', 1, 1], ['sand_vulture', 1, 2]] },
{ w: 2, group: [['sandstorm_spirit', 1, 1], ['sand_shark', 1, 1]] },
{ w: 1, group: [['sand_shark', 3, 3]] },
],
s_sandsea_night: [
{ w: 4, group: [['sand_shark', 1, 2], ['moon_ghost', 0, 1]] },
{ w: 3, group: [['moon_ghost', 1, 2], ['sand_shark', 0, 1]] },
{ w: 2, group: [['lamp_genie', 1, 1], ['sand_shark', 1, 1]] },
],
};

export const FIXED_CH4 = {

well_ambush: { group: [['scorpion_soldier', 2, 2], ['sand_slime', 2, 2]], bg: 'sand_cave', bgm: 'battle', canFlee: false },

armor_scorpion: { group: [['armor_scorpion', 1, 1]], bg: 'canal', bgm: 'boss', canFlee: false, boss: true },

pot_ambush: { group: [['cursed_pot', 2, 2]], bg: 'pyramid', bgm: 'battle', canFlee: true },

mummy_king: { group: [['mummy_king', 1, 1], ['royal_mummy', 2, 2]], bg: 'pyramid_boss', bgm: 'pharaoh', canFlee: false, boss: true },

zaid: { group: [['zaid_minister', 3, 3]], bg: 'palace_night', bgm: 'sand_demon', canFlee: false, boss: true },

zaid_demon: { group: [['zaid_demon', 1, 1]], bg: 'palace_night', bgm: 'sand_demon', canFlee: false, boss: true },

rudder_guard: { group: [['castle_armor', 2, 2]], bg: 'sand_castle', bgm: 'boss', canFlee: false },

sand_whale: { group: [['sand_whale', 1, 1]], bg: 'whale_deck', bgm: 'whale', canFlee: false, boss: true },
};

export const ZONE_BG_CH4 = {
s_coast: 'beach', s_dune: 'desert', s_oasis: 'desert', s_well: 'sand_cave', s_canal: 'canal', s_canal2: 'canal', s_pcanal: 'canal',
s_coast_night: 'beach_night', s_dune_night: 'desert_night', s_oasis_night: 'desert_night',

s_pdesert: 'desert', s_pdesert_night: 'desert_night',
s_pyr1: 'pyramid', s_pyr_b1: 'pyramid', s_pyr2: 'pyramid', s_pyr3: 'pyramid', s_pyr4: 'pyramid',

s_sdesert: 'desert', s_sdesert_night: 'desert_night',

s_duna: 'desert', s_duna_night: 'desert_night', s_castle: 'sand_castle', s_castle2: 'sand_castle',
s_sandsea: 'sand_sea', s_sandsea_night: 'sand_sea_night',
};


export const NIGHT_ZONES_CH4 = {
s_coast: 's_coast_night', s_dune: 's_dune_night', s_oasis: 's_oasis_night', s_pdesert: 's_pdesert_night', s_sdesert: 's_sdesert_night',

s_duna: 's_duna_night', s_sandsea: 's_sandsea_night',
};
