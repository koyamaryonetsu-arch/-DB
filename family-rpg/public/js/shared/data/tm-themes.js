// 第117回 T班: 宝の地図 2.0 の テーマ（10しゅ）。データだけ（ほかの ファイルを 読まない）
// 家族の 声:「炎の とか 氷の とか、名前が つくなら、それに 関係する ダンジョン（マップも 敵も）に」「光と 機械も 足して」
//   名前 ＝ 中み: 名前（names）を 見れば、マップの 形（shape）・色（palette）・魔物（mons）・主（bosses・gold）・ごほうび（mat・star5・卵）が 分かる。
//   くわしい きまりは docs/plan-treasure-v2.md の「T班の 実装メモ」。
//
// テーマの 中み
//   label … 一覧に 出す 1文字・2文字（炎・氷 …）/ elem … 主が 攻める 属性（森は 毒。属性では なく 状態）/ weak … 主の 弱い 属性（反対の 属性）
//   names … 洞窟の 名前（地図の seed で 1つ）/ place … 形の よび名（洞窟・迷宮・塔 …）
//   shape … マップの 作り方（maps/treasure-cave.js の SHAPES）/ up … 上へ のぼる 形（階の 名前が「〇階」）
//   palette … 画面の 色の かえかた（client/render/themes.js の THEMES の キー。null は もとの 洞窟の 色）/ dark … 暗い（たいまつ）
//   bg・bossBg … 戦いの 背景
//   mons … 出る 魔物（今 いる 魔物から。地図の レベルに 近い 物を えらぶ。data/treasure.js の tmPoolOf）/ mates … 足りない 時に 借りる テーマ
//   bosses … 主（3しゅ。monsters-tm.js）/ gold … 金の 地図だけの 主
//   mat … テーマの 素材（items-tm2.js）/ star5 … 主の 宝箱の ★5 の 武器（今 ある 宝の洞窟の ★5。G班が あとで 職業の ★5 に かえる）
//   gearTheme … 主の 宝箱・ふつうの 宝箱の レア装備の なかま（data/rare-loot.js の TM_THEME_GROUPS。lava・ice・earth の 3つ）
//   eggSr … 超レアの 卵から かえる 魔物（主の 子ども・ふだん 仲間に ならない 魔物。data/eggs.js）
//   words … 前の 名前の ことば（data/rare-loot.js の TM_WORD_GROUP。前の 3つの テーマだけ）

export const TM_THEME_DEFS = {
  lava: {
    label: '炎', elem: 'fire', weak: 'ice', place: '溶岩洞', shape: 'cave', palette: 'lava', dark: true,
    names: ['灼熱の溶岩洞', '紅蓮の火口', '業火の地底', '火竜のねぐら'],
    bg: 'tm_lava', bossBg: 'volcano',
    mons: ['pururin_beth', 'lamp', 'wisp_lamp', 'axe_rider', 'great_dragon', 'fire_imp', 'lava_lizard', 'magma_slime', 'ember_bird', 'hinezumi', 'fire_hound',
      'shadow_flame', 'obsidian_knight', 'sandstone_golem', 'lamp_genie', 'stone_gargoyle', 'comet_bird', 'ember_wolf', 'candle_ghost', 'blackflame_knight',
      'dust_drake', 'killer', 'pakkun', 'jugemu', 'sanbo', 'cobrar', 'kerberos', 'blue_soul', 'mera_bubble'],
    mates: ['earth'],
    bosses: ['tm_dragon', 'tm_lava_genie', 'tm_hellhound'], gold: 'tm_sun_bird',
    mat: 'tm_mat_fire', gearTheme: 'lava',
    star5: ['tmd_volcano_whip', 'tmd_phoenix_spear', 'tmd_sun_axe', 'tmd_volcano_king_claw', 'tmd_flame_king_sword', 'tmd_red_dragon_axe'],
    eggSr: ['chibi_dragon', 'phoenix', 'lantern_ghost'],
    words: ['炎', '火', 'ようがん', '赤岩', '火の山', '火山'],
  },
  ice: {
    label: '氷', elem: 'ice', weak: 'fire', place: '氷河迷宮', shape: 'maze', palette: 'ice', dark: false,
    names: ['白銀の氷河迷宮', '凍てつく氷の迷宮', '吹雪の迷宮', '氷結の迷宮'],
    bg: 'tm_ice', bossBg: 'ice_cave',
    mons: ['ice_pururin', 'armor_crab', 'marine_slime', 'snow_slime', 'ice_bat', 'frost_wolf', 'snowman', 'snow_wisp', 'tsurara_sou', 'penguin_knight',
      'ice_golem', 'kiba_walrus', 'yeti', 'frost_drake', 'water_spirit', 'cloud_wraith', 'lonely_ghost', 'soul_eater', 'mirror_jelly', 'foam_siren',
      'shade_serpent', 'crab_star', 'ice_bro', 'ice_pakkun', 'ice_mirror', 'blizzard', 'bone_fish'],
    mates: ['water'],
    bosses: ['tm_serpent', 'tm_yeti_king', 'tm_frost_drake'], gold: 'tm_ice_queen',
    mat: 'tm_mat_ice', gearTheme: 'ice',
    star5: ['tmd_snowwolf_fang', 'tmd_ice_queen_fan', 'tmd_blizzard_sword', 'tmd_aurora_lance', 'tmd_glacier_boomerang', 'tmd_glacier_queen_staff'],
    eggSr: ['sea_serpent', 'aurora_spirit', 'frost_drake'],
    words: ['氷', '雪', '白銀', '冬', '氷河', 'つらら'],
  },
  earth: {
    label: '大地', elem: 'blast', weak: 'bolt', place: '岩窟', shape: 'cave', palette: null, dark: true,
    names: ['古代の岩窟', '大地の裂け目', '巨石の岩窟', '地鳴りの岩窟'],
    bg: 'cave', bossBg: 'cave_boss',
    mons: ['goblin', 'wolf', 'rockman', 'coconut', 'mole_miner', 'ore_slime', 'dragon_statue', 'sand_slime', 'scorpion_soldier', 'sandstone_golem', 'sand_worm',
      'sand_shark', 'sand_crab', 'stone_gargoyle', 'rock_mole', 'stone_keeper', 'gaia_larva', 'haniwa_soldier', 'sand_sprite', 'glass_scorpion', 'sand_golem',
      'dust_mole', 'dust_drake', 'nokonoko', 'card_soldier', 'palace_guard', 'tonkachi_bro', 'dosshiin'],
    mates: ['machine'],
    bosses: ['tm_golem', 'tm_rock_titan', 'tm_grand_worm'], gold: 'tm_gold_statue',
    mat: 'tm_mat_earth', gearTheme: 'earth',
    star5: ['tmd_quake_hammer', 'tmd_mountain_king_axe', 'tmd_ancient_king_spear'],
    eggSr: ['golem', 'gold_golem', 'pururin_tower'],
    words: ['大地', '岩', 'まぼろし', 'ねむり', 'ひみつ', '古代'],
  },
  bolt: {
    label: '雷', elem: 'bolt', weak: 'blast', place: '塔', shape: 'tower', palette: 'tm_bolt', dark: false, up: true,
    names: ['雷鳴の塔', '稲妻の塔', '嵐の塔', '雷雲の塔'],
    bg: 'tower', bossBg: 'tower_top',
    mons: ['thunder_imp', 'ikazuchi_tiger', 'storm_bird', 'storm_soldier', 'star_wyvern', 'sandstorm_spirit', 'tower_wind', 'sky_ray', 'thunder_puff', 'cloud_wyvern',
      'gale_crow', 'warp_wisp', 'second_sprite', 'bell_sprite', 'jugemu', 'biri_jelly', 'toki_moth'],
    mates: ['machine', 'wind'],
    bosses: ['tm_thunder_tiger', 'tm_thunder_cloud', 'tm_thunder_wyvern'], gold: 'tm_thunder_knight',
    mat: 'tm_mat_bolt', gearTheme: 'earth',
    star5: ['tmd_shadow_stitch_claw', 'tmd_quake_hammer', 'tmd_glacier_boomerang'],
    eggSr: ['thunder_dragon', 'aurora_spirit', 'cloud_wyvern'],
  },
  water: {
    label: '水', elem: 'water', weak: 'bolt', place: '神殿', shape: 'temple', palette: 'temple', dark: false,
    names: ['深海の神殿', '水底の神殿', '海鳴りの神殿', '潮騒の神殿'],
    bg: 'sea_cave', bossBg: 'sd_aqua',
    mons: ['frog', 'hedoron', 'armor_crab', 'marine_slime', 'tobiuo', 'shell_knight', 'glow_jelly', 'sea_serpent', 'uzumaki_gai', 'coral_golem', 'hoseki_game',
      'kiba_walrus', 'water_spirit', 'water_dragon', 'sand_crab', 'star_jelly', 'sky_serpent', 'mirror_jelly', 'shade_serpent', 'foam_siren', 'crab_star',
      'uzu_eel', 'gesso', 'water_youma', 'pukupuku', 'fish_pirate', 'bone_fish', 'biri_jelly', 'hydran'],
    mates: ['ice'],
    bosses: ['tm_king', 'tm_deep_dragon', 'tm_crab_king'], gold: 'tm_sea_queen',
    mat: 'tm_mat_water', gearTheme: 'ice',
    star5: ['tmd_aurora_lance', 'tmd_glacier_boomerang', 'tmd_ice_queen_fan'],
    eggSr: ['king_pururin', 'water_dragon', 'fuwari'],
  },
  wind: {
    label: '風', elem: 'wind', weak: 'blast', place: '回廊', shape: 'corridor', palette: 'tm_wind', dark: false, up: true,
    names: ['天空の回廊', '雲上の回廊', '疾風の回廊', '風の大回廊'],
    bg: 'kumoi', bossBg: 'castle_wind',
    mons: ['night_owl', 'crow', 'wild_gull', 'wind_imp', 'storm_bird', 'storm_soldier', 'star_wyvern', 'sand_vulture', 'sandstorm_spirit', 'tower_wind',
      'comet_bird', 'cloud_sheep', 'sky_ray', 'sky_serpent', 'star_owl', 'cloud_wyvern', 'gale_crow', 'mill_keeper', 'wind_weasel', 'amber_moth', 'pendulum_bat',
      'toki_owl', 'crow_messenger', 'jugemu', 'pirate_parrot', 'toki_moth'],
    mates: ['bolt'],
    bosses: ['tm_storm_roc', 'tm_gale_weasel', 'tm_sky_serpent'], gold: 'tm_wind_king',
    mat: 'tm_mat_wind', gearTheme: 'earth',
    star5: ['tmd_haze_dagger', 'tmd_glacier_boomerang', 'tmd_phoenix_spear'],
    eggSr: ['fuwari', 'pegasus', 'storm_bird'],
  },
  dark: {
    label: '闇', elem: 'dark', weak: 'light', place: '地下墓地', shape: 'crypt', palette: 'sd_violet', dark: true,
    names: ['常闇の地下墓地', '亡者の地下墓地', '影の地下墓地', '月なき地下墓地'],
    bg: 'sd_violet', bossBg: 'sd_crimson',
    mons: ['skeleton', 'dark_bat', 'shadow_mage', 'dark_wolf', 'koakuma', 'ghost_pirate', 'minecart_ghost', 'shadow_flame', 'moon_ghost', 'cursed_pot', 'dark_scorpion',
      'cloud_wraith', 'lonely_ghost', 'kage_boushi', 'soul_eater', 'homunculus_shade', 'faceless_shade', 'candle_ghost', 'rewind_ghost', 'star_wolf', 'wind_devil',
      'tokei_ghost', 'teresa', 'curse_lump', 'karon', 'thorn_goblin', 'lamp_smoke', 'bone_fish', 'blue_soul', 'toki_soul', 'kage_scarab'],
    mates: [],
    bosses: ['tm_knight', 'tm_panther', 'tm_lich'], gold: 'tm_bone_lord',
    mat: 'tm_mat_dark', gearTheme: 'earth',
    star5: ['tmd_shadow_stitch_claw', 'tmd_haze_dagger'],
    eggSr: ['demon_knight', 'star_panther', 'headless', 'bone_dragon'],
  },
  forest: {
    label: '森', elem: 'poison', weak: 'fire', place: '大森林', shape: 'forest', palette: 'sd_moss', dark: false,
    names: ['毒の大森林', '迷いの大森林', '深緑の大森林', '古木の大森林'],
    bg: 'forest', bossBg: 'sd_moss',
    mons: ['kobushi', 'donguri', 'hana_pururin', 'frog', 'nemuri', 'wolf', 'karamizuta', 'dark_wolf', 'coconut', 'tsurara_sou', 'scorpion_soldier', 'dry_frog', 'toge_saboten', 'dark_scorpion', 'mirage_flower', 'gaia_larva', 'root_sprite', 'moss_deer',
      'amber_moth', 'elder_sprout', 'gear_beetle', 'clock_spider', 'zenmai_fern', 'pakkun', 'ice_pakkun', 'thorn_goblin', 'sanbo'],
    mates: ['earth'],
    bosses: ['tm_old_treant', 'tm_poison_flower', 'tm_moss_stag'], gold: 'tm_forest_king',
    mat: 'tm_mat_forest', gearTheme: 'earth',
    star5: ['tmd_dawn_dream_staff', 'tmd_volcano_whip'],
    eggSr: ['chibi_treant', 'mandra', 'elder_treant'],
  },
  light: {
    label: '光', elem: 'light', weak: 'dark', place: '神殿', shape: 'temple', palette: 'tm_light', dark: false,
    names: ['聖なる光の神殿', '白光の神殿', '星明かりの神殿', '暁の神殿'],
    bg: 'sd_gold', bossBg: 'sd_star',
    mons: ['tsunousagi', 'moon_pururin', 'pururin_knight', 'glow_jelly', 'hoseki_game', 'star_wyvern', 'mirror_knight', 'trick_mirror', 'star_jelly', 'gazer_eye',
      'stardust_slime', 'star_owl', 'mirror_jelly', 'sun_ram', 'warp_wisp', 'twin_star', 'crab_star', 'second_sprite', 'bell_sprite', 'jugemu', 'ice_mirror',
      'palace_guard', 'moon_scarab'],
    mates: ['wind'],
    bosses: ['tm_light_knight', 'tm_star_ram', 'tm_heaven_eye'], gold: 'tm_holy_dragon',
    mat: 'tm_mat_light', gearTheme: 'lava',
    star5: ['tmd_sun_axe', 'tmd_ancient_king_spear', 'tmd_dawn_dream_staff'],
    eggSr: ['kiraboshi', 'fairy_dragon', 'star_pegasus'],
  },
  machine: {
    label: '機械', elem: 'blast', weak: 'bolt', place: '工場', shape: 'factory', palette: 'tm_machine', dark: false,
    names: ['からくりの工場', '歯車の工場', '鋼鉄の工場', 'ぜんまいの工場'],
    bg: 'tokei', bossBg: 'mine',
    mons: ['buriki', 'clockwork_knight', 'castle_armor', 'mirror_knight', 'clockwork_guard', 'lonely_doll', 'sky_guard', 'mill_keeper', 'glass_scorpion', 'gear_beetle',
      'ruin_sentinel', 'chrono_knight', 'clock_spider', 'cog_roller', 'killer', 'spring_box', 'second_sprite', 'wind_devil', 'clock_golem', 'card_soldier',
      'march_broom', 'tonkachi_bro', 'buriki_koopa', 'dosshiin', 'dodeka_killer'],
    mates: ['earth'],
    bosses: ['tm_killer_x', 'tm_gear_golem', 'tm_clock_captain'], gold: 'tm_gold_gear',
    mat: 'tm_mat_machine', gearTheme: 'earth',
    star5: ['tmd_quake_hammer', 'tmd_mountain_king_axe', 'tmd_ancient_king_spear'],
    eggSr: ['mimic', 'killer_karakuri', 'hitokui_box'],
  },
};
