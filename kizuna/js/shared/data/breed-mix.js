












export const mixKey = (a, b) => [a, b].sort().join('+');


const T = {

'beast+slime': ['frog', 'dry_frog', 'cloud_sheep', 'fuwari', 'sand_worm', 'earth_pillbug', 'sun_ram', 'star_panther', 'pururin_knight'], // F F E E D C B A S

'plant+slime': ['hedoron', 'mirage_flower', 'kobushi', 'hana_pururin', 'nemuri', 'karamizuta', 'pururin_tower'], // F F E D D C B

'demon+slime': ['moon_pururin', 'spring_box', 'magma_slime', 'homunculus_shade', 'pururin_beth', 'koakuma'], // F E E D C C

'slime+spirit': ['stardust_slime', 'mirror_jelly', 'water_spirit', 'glow_jelly', 'ice_pururin', 'star_jelly', 'foam_siren', 'lamp', 'kiraboshi'], // F F F E E E E D C

'slime+undead': ['hedoron', 'candle_ghost', 'glow_jelly', 'shadow_flame', 'cloud_wraith', 'pururin_knight'], // F F E D D S

'material+slime': ['sand_slime', 'mirror_jelly', 'ore_slime', 'coral_golem', 'trick_mirror', 'cog_roller', 'sand_golem', 'uzumaki_gai', 'pururin_tower', 'pururin_knight'], // F F E E D C C C B S

'dragon+slime': ['lava_lizard', 'magma_slime', 'sea_serpent', 'water_dragon', 'pururin_beth', 'shade_serpent', 'dust_drake', 'axe_rider'], // F E E D C C B S

'beast+plant': ['gaia_larva', 'coconut', 'kobushi', 'amber_moth', 'elder_sprout', 'moss_deer', 'toge_saboten', 'sun_ram'], // F F E D D C C B

'beast+demon': ['dark_bat', 'koumorin', 'dark_wolf', 'goblin', 'night_owl', 'gargoyle', 'koakuma'], // F F E E D C C

'beast+spirit': ['wind_weasel', 'comet_bird', 'star_owl', 'sky_ray', 'thunder_puff', 'hinezumi', 'kiraboshi', 'crab_star', 'star_panther', 'ikazuchi_tiger'], // F F E E D C B A S

'beast+undead': ['sand_vulture', 'koumorin', 'dark_wolf', 'bone_dragon', 'night_owl', 'soul_eater', 'crow'], // F F E E D D C

'beast+material': ['mole_miner', 'penguin_knight', 'gear_beetle', 'clock_spider', 'armor_crab', 'shell_knight', 'hoseki_game', 'buriki', 'crab_star', 'golem', 'clockwork_knight'], // F F E E D D C C B A S

'beast+dragon': ['lava_lizard', 'fire_hound', 'sea_serpent', 'frost_drake', 'tobiuo', 'chibi_dragon', 'star_wyvern', 'dust_drake', 'axe_rider', 'ikazuchi_tiger'], // F E E D D C C B S S

'demon+plant': ['mirage_flower', 'goblin', 'nemuri', 'homunculus_shade', 'mandra', 'karamizuta'], // F E D D C C

'plant+spirit': ['root_sprite', 'snow_wisp', 'aurora_spirit', 'wisp_lamp', 'chibi_treant', 'elder_sprout', 'tsurara_sou', 'kiraboshi'], // F F E E D D C C

'plant+undead': ['mirage_flower', 'candle_ghost', 'kobushi', 'nemuri', 'soul_eater', 'mandra', 'karamizuta'], // F F E D D C C

'material+plant': ['coconut', 'stone_keeper', 'coral_golem', 'haniwa_soldier', 'donguri', 'mill_keeper', 'toge_saboten'], // F F E E D C C

'demon+spirit': ['fire_imp', 'thunder_imp', 'kage_boushi', 'twin_star', 'lamp_genie', 'lamp', 'faceless_shade', 'gazer_eye', 'shadow_mage'], // F F E E D D C C S

'demon+undead': ['skeleton', 'mummy_soldier', 'black_agent', 'shadow_flame', 'soul_eater', 'demon_knight', 'blackflame_knight', 'headless', 'obsidian_knight', 'shadow_mage'], // F F E D D C C C A S

'demon+material': ['cursed_pot', 'stone_gargoyle', 'spring_box', 'castle_armor', 'mirror_knight', 'killer', 'gargoyle', 'mimic', 'obsidian_knight'], // F F E D D D C C A

'demon+dragon': ['lava_lizard', 'stone_gargoyle', 'goblin', 'lamp_genie', 'shade_serpent', 'gargoyle', 'obsidian_knight', 'axe_rider'], // F F E D C C A S

'spirit+undead': ['candle_ghost', 'lonely_ghost', 'moon_ghost', 'wisp_lamp', 'kage_boushi', 'rewind_ghost', 'cloud_wraith', 'faceless_shade'], // F F F E E E D C

'material+spirit': ['sand_sprite', 'lonely_doll', 'warp_wisp', 'haniwa_soldier', 'lamp', 'trick_mirror', 'ice_golem', 'chrono_knight', 'clockwork_guard'], // F F E E D D D C C

'dragon+spirit': ['wind_imp', 'sea_serpent', 'thunder_puff', 'fairy_dragon', 'sky_serpent', 'water_dragon', 'cloud_wyvern', 'star_wyvern', 'dust_drake', 'great_dragon'], // F E E D D D C C B S

'material+undead': ['minecart_ghost', 'lonely_doll', 'cursed_pot', 'haniwa_soldier', 'castle_armor', 'sandstone_golem', 'headless', 'clockwork_knight'], // F F F E D D C S

'dragon+undead': ['ghost_pirate', 'bone_dragon', 'sea_serpent', 'shadow_flame', 'cloud_wraith', 'shade_serpent'], // F E E D D C

'dragon+material': ['lava_lizard', 'stone_keeper', 'coral_golem', 'dragon_statue', 'frost_drake', 'ruin_sentinel', 'rockman', 'dust_drake', 'golem', 'axe_rider', 'clockwork_knight'], // F F E D D C B B A S S

'dragon+plant': ['coconut', 'kobushi', 'fairy_dragon', 'elder_sprout', 'karamizuta', 'star_wyvern', 'great_dragon'], // F E D D C C S
};

export const MIX_TABLE = {};
for (const [k, list] of Object.entries(T)) {
const [a, b] = k.split('+');
MIX_TABLE[mixKey(a, b)] = list;
}


export const MIX_RUMOR = 'ちがう系統どうしでも、思いがけない魔物が生まれることがある';


export const COLOR_STONE = 'color_stone';

export const COLOR_STAT_RATE = 0.5;

export const MIX_ITEMS = {
color_stone: {
name: '色の石', type: 'mat', price: 0, sell: 300,
desc: 'にじ色に変わる、不思議な石。配合の時に使うと、色違いの子が生まれることがある。使うとなくなる。',
},
};
export const MIX_ITEM_KANA = { color_stone: 'いろのいし' };
