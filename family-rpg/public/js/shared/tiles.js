// タイル（マップの マス）の しゅるい
// solid: とおれない / talkThrough: カウンター（むこうの人と はなせる）
// search: しらべると どうぐが でることがある / anim: うごく タイル

export const T = {
  VOID: 0,
  GRASS: 1, FLOWERS: 2, TALLGRASS: 3, DIRT: 4, SAND: 5, WATER: 6, DEEP: 7,
  TREE: 8, PINE: 9, MOUNTAIN: 10, HILL: 11, ROCK: 12, BRIDGE_H: 13, BRIDGE_V: 14, BROKEN_BRIDGE: 15,
  SWAMP: 16, FOREST_FLOOR: 17, STEPPING: 18, CLIFF: 19, SHRINE_FLOOR: 21, CAVE_ENTRANCE: 22,
  STONE_PATH: 30, PLAZA: 31, WALL_STONE: 32, WALL_WOOD: 33, FLOOR_WOOD: 34, FLOOR_STONE: 35,
  DOOR: 36, COUNTER: 37, TABLE: 38, CHAIR: 39, BED: 40, SHELF: 41, POT: 42, BARREL: 43, WELL: 44,
  FOUNTAIN: 45, FENCE: 46, SIGN: 47, STATUE: 48, ALTAR: 49, STAR_ALTAR: 50, CARPET: 51, LAMP: 52,
  HEDGE: 53, FIREPLACE: 55, BOOKSHELF: 56, CRATE: 57, TOWN_FLOWERS: 59, STAIRS_DOWN: 60, STAIRS_UP: 61,
  CAVE_FLOOR: 70, CAVE_WALL: 71, CAVE_WATER: 72, CRYSTAL: 73, TORCH: 74, PILLAR: 75, LOCKED_DOOR: 76,
  RUBBLE: 77, BOSS_FLOOR: 78, CAVE_BRIDGE: 79, PIER: 80, RUBBLE_WALL: 81,
  WHIRLPOOL: 82,
  // 第3章（雪・氷・ようがん・鉱山・神殿）
  SNOW: 90, SNOW_PATH: 91, DEEP_SNOW: 92, SNOW_PINE: 93, SNOW_ROCK: 94, ICE: 95, ICE_BLOCK: 96,
  LAVA: 98, LAVA_FLOOR: 99, OBSIDIAN: 100, RAIL: 101, LEVER: 102, LEVER_ON: 103, PLATE: 104, PLATE_ON: 105,
  BRAZIER: 106, BRAZIER_LIT: 107, HOT_SPRING: 108, SNOW_WALL: 109, FLAME_WALL: 110, ASH: 111, MINE_BEAM: 112,
  ICE_WALL: 113, DRAGON_GATE: 114, CHASM: 115, RAIL_BRIDGE: 116, RAIL_STOP: 117, ASH_ROCK: 118,
  // 第4章（砂の国）
  DESERT: 119, DUNE: 120, SANDSTONE: 121, PALM: 122, CACTUS: 123, ADOBE: 124, SANDSTORM: 125, WELL_HOLE: 126,
  // 第4章 Step 2（かれた地下水路）
  CANAL_FLOOR: 127, CANAL_WALL: 128, CANAL_BED: 129, CANAL_WATER: 130, SLUICE: 131, SLUICE_OPEN: 132, GRATE: 133, DAM: 134,
  // 第4章 Step 3（王都サファラ）
  DRY_FOUNTAIN: 135,
  // 第4章 Step 4（王家のピラミッド・オベリスク・日時計の とびら・歌の ボタン・流れる 砂・ありじごく）
  PYRAMID: 136, PYR_DOOR: 137, PYR_GATE: 138, OBELISK_BASE: 139, SUN_SHADOW: 140,
  BTN_SUN: 141, BTN_SAND: 142, BTN_MOON: 143, BTN_STAR: 144, BTN_SUN_ON: 145, BTN_SAND_ON: 146, BTN_MOON_ON: 147, BTN_STAR_ON: 148,
  FLOW_N: 149, FLOW_E: 150, FLOW_S: 151, FLOW_W: 152, SAND_PIT: 153,
  PYR_CRACK: 154, PYR_SLAB: 155, SARCOPHAGUS: 156, PYR_ALTAR: 157, PYR_GLYPH: 158, SEAL_RUNE: 159,
  // 第4章 Step 6（砂の港ドゥナ・砂の海・砂クジラの ねどこ）
  SAND_SEA: 160, SAND_WHIRL: 161,
  // 第4章 Step 7（砂の底の神殿: 水の 高さで かわる 水と 底・うく 石の 板・とび石・3色の レバー・鏡の 床・大きな 鏡・水の ろう・水鏡・
  // 砂の海賊の ほこら・かべ画・空気の ドームの かべ・水が もどった 王都の ふん水）
  TW_HI: 162, TW_MID: 163, TW_LO: 164, TW_BED: 165, TW_BED_LO: 166, TW_RAFT: 167, TW_STEP: 168, TW_COLUMN: 169, TW_SHAFT: 170,
  LEVER_R: 171, LEVER_R_ON: 172, LEVER_B: 173, LEVER_B_ON: 174, LEVER_Y: 175, LEVER_Y_ON: 176,
  MIRROR_FLOOR: 177, MIRROR_LIT: 178, BIG_MIRROR: 179, MIRROR_BROKEN: 180, WATER_PRISON: 181, WATER_MIRROR: 182,
  CLAN_SHRINE: 183, MURAL: 184, AIR_WALL: 185, FULL_FOUNTAIN: 186,
  // 第4章クリアの あとの より道「古代の大迷宮」（maps/labyrinth.js。ほかの 人と ぶつからない ように 230 から）
  RUIN_FLOOR: 230, RUIN_GATE: 231, RUIN_GATE_SHUT: 232, REST_FIRE: 233, WARP_RING: 234, WARP_RING_OFF: 235,
  ANC_DOOR: 236, ANC_MURAL: 237, DRAGON_BONE: 238,
  // 第5章 Step 1・2「星の塔」（maps/tower.js・render/tiles-tower.js。190 から）
  SKY_FLOOR: 190, STAR_DIM: 191, STAR_GLOW: 192, STAR_LIT: 193, LIFT: 194, LIFT_SHAFT: 195, LIFT_UP: 196, WEIGHT: 197, WEIGHT_ON: 198,
  WIND_E: 199, WIND_WINDOW: 200, WIND_SHUT: 201, VANE: 202, VANE_ON: 203, WIND_PIT: 204, ELEVATOR: 205, ELEVATOR_LIT: 206,
  STAR_WINDOW: 207, TOWER_MURAL: 208, STAR_CHART: 209, STAR_FONT: 210, STAR_DOOR: 211, TOWER_DOOR: 212, TOWER_GATE: 213,
  TOWER_BASE: 214, TOP_FLOOR: 215, TOP_EDGE: 216, CREST_ALTAR: 217, TOWER_EXIT: 218,
  // 第5章 Step 3・4「クモイ地方」（maps/kumoi.js・render/tiles-kumoi.js。219〜228）
  CLOUD_SEA: 219, CLOUD_RIM: 220, SKYWIND_N: 221, SKYWIND_E: 222, SKYWIND_S: 223, SKYWIND_W: 224,
  TILT_TREE: 225, TILT_PILLAR: 226, RUIN_WALL: 227, RUIN_DOOR: 228,
  // 第5章 Step 4「しずみゆく島の古い神殿」（maps/sink-ruin.js。239〜255）
  TILT_FLOOR_W: 239, TILT_FLOOR_E: 240, BOULDER: 241, TILT_LEVER: 242, TILT_LEVER_ON: 243,
  SCALE_PAN: 244, SCALE_PAN_ON: 245, PAN_ROCK: 246, SCALE_DOOR: 247, SCALE_BEAM: 248,
  CLOUD_FLOOR: 249, RUIN_SHAFT: 250, ROPE_LADDER: 251, ROPE_COIL: 252, RUIN_MURAL: 253, SHARD_ALTAR: 254, GAIA_ROOT: 255,
  // 第5章 Step 5「ノクトの思い出の迷宮」（maps/memory.js・render/tiles-memory.js。あいている 62〜69）と「星読みの里」（maps/hoshiyomi.js。83・84）
  MEM_VOID: 62, SHADOW_PATH: 63, SHADOW_FLOOR: 64, LAMP_STAND: 65, LAMP_LIT: 66, MEM_SHARD: 67, MEM_PILLAR: 68, MEM_EXIT: 69,
  STAR_CRYSTAL: 83, STAR_SCOPE: 84,
  // 第5章 Step 6・7「大地の神殿」と 根の島（maps/earth.js・render/tiles-earth.js。あいていた 20・23〜29・54・58・85〜89）
  ROOT_BRIDGE: 20, ROOT_GAP: 23, WATER_JAR: 24, WATER_JAR_ON: 25, GOLEM_S: 26, GOLEM_SLAB: 27, UNDO_SLAB: 28, EARTH_PIT: 29,
  GOLEM_FILL: 54, EARTH_DOOR: 58, LIFT_BROKEN: 85, EARTH_LIFT: 86, EARTH_ALTAR: 87, ROOT_GATE: 88, GOLEM_E: 89,
  // 第5章 Step 8「影の城」（maps/castle.js・render/tiles-castle.js。A8 が 使って よい あきは 97・187・188 だけ。ほかは 今の タイルの 色がえ）
  WINDMILL: 97, FIRE_PILLAR: 187, FIRE_VENT: 188,
  // 第5章 Step 9「影の城の てっぺん（星のない広間）」（maps/castle-top.js・render/tiles-top.js。A9 は 189・229 だけ）
  STARLESS_FLOOR: 189, STARLESS_ALTAR: 229,
  // 第6章 Step 1・2「時の砂時計」（maps/past.js・toki-shrine.js・toki-ruin.js・render/tiles-ch6.js）。0〜255 は ぜんぶ 使われているので 256 から。
  // 256 いじょうの タイルは 第6章の マップ（タイルの ならびが Uint16Array）だけで 使う（今の フィールドなど Uint8Array の マップには 置かない）
  SAND_DOOR: 256, SAND_DOOR_OPEN: 257, SAND_DIAL: 258, SAND_DIAL_ON: 259, TIME_ALTAR: 260, TIME_ALTAR_EMPTY: 261,
  FROZEN_WATER: 262, STRAW_WALL: 263, TIME_PLATE: 264, TIME_PLATE_ON: 265,
  // 第6章 Step 3・4「星めぐりの古道」（maps/hoshimichi.js・render/tiles-hoshimichi.js）。266〜279 は ほかの 人の ために あけて 280 から
  HM_MIST: 280, HM_ROUTE: 281, DRY_VALLEY: 282, YOUNG_TREE: 283, METEOR: 284, STAR_POST: 285, STAR_CATCH: 286, STAR_STONE: 287, STAR_STONE_ON: 288,
  // 第6章 Step 5「止まった時計塔」（maps/tokei.js・render/tiles-tokei.js）。289 から
  CLOCK_PIT: 289, HAND_BRIDGE: 290, CLOCK_HUB: 291, HAND_SWITCH: 292, CLOCK_PAINT: 293, THUD_FLOOR: 294, THUD_STONE: 295, STOP_FLOOR: 296,
  STOP_WATER: 297, BIG_GEAR: 298, GEAR_FLAT: 299, TIME_GAP: 300, CLOCK_DOOR: 301, BIG_BELL: 302, FROZEN_TREE: 303, FROZEN_GRASS: 304,
  MURAL_NEW: 305, CLOCK_FACE: 306,
  // 第6章 Step 6「時計塔の心臓」（maps/tokei-high.js・render/tiles-tokei.js）。307 から
  PEND_FLOOR: 307, PEND_BLADE: 308, GEAR_N: 309, GEAR_S: 310, GEAR_STILL: 311, GEAR_CRANK: 312, GEAR_CRANK_ON: 313, GEAR_WEIGHT: 314,
  TIME_DOOR: 315, FACE_STARS: 316,
  // 第2部 第7章 Step 1・2「みどりの水の神殿」（maps/c7-temple.js・render/tiles-c7.js）。317 から
  C7_CUR_N: 317, C7_CUR_E: 318, C7_CUR_S: 319, C7_CUR_W: 320, C7_LOTUS: 321, C7_SAND: 322, C7_SPOUT_FLOOR: 323, C7_SPOUT: 324, C7_GUARD: 325,
  // 第2部 第7章 Step 3・4「しずむ前の島の灯台」と 千年前の クモイの 海（maps/c7s-light.js・c7s-sea.js・render/tiles-c7s.js）。326 から
  C7S_BOARD: 326, C7S_WET_SAND: 327, C7S_BELL: 328, C7S_WAVE_FLOOR: 329, C7S_WAVE: 330, C7S_KDOOR: 331, C7S_CABINET: 332,
  C7S_LAMP: 333, C7S_LAMP_ON: 334, C7S_DRY: 335, C7S_REEF: 336,
  // 第2部 第7章 Step 5・6「氷の竜の城」と 千年前の シロガネ地方（maps/c7i-castle.js・c7i-snow.js・render/tiles-c7i.js）。337 から
  C7I_THORN: 337, C7I_PUDDLE: 338, C7I_ICEBOX: 339, C7I_DDOOR: 340, C7I_ICICLE_FLOOR: 341, C7I_ICICLE: 342,
  // 第2部 第8章 第1幕「月の王宮の地下迷宮」（maps/c8a-palace.js・c8a-field.js・render/tiles-c8a.js）。343 から
  C8A_MIRROR_A: 343, C8A_MIRROR_B: 344, C8A_LIGHT: 345, C8A_DARKBRIDGE: 346, C8A_SANDRIVER: 347, C8A_DUNE: 348,
  C8A_MOONBOX: 349, C8A_MOONGATE: 350, C8A_SHADOWSEAL: 351, C8A_FALL_FLOOR: 352, C8A_SANDFALL: 353, C8A_SLAB: 354,
  // 第2部 第8章 第2幕「よみの海底神殿」（maps/c8b-temple.js・c8b-sea.js・render/tiles-c8b.js）。355 から
  C8B_BRAZIER: 355, C8B_BRAZIER_ON: 356, C8B_SPIRITWAY: 357, C8B_VOID: 358, C8B_SEAWATER: 359, C8B_SHELLBOX: 360,
  C8B_SHELLGATE: 361, C8B_FLAMEWALL: 362, C8B_GEYSER_FLOOR: 363, C8B_GEYSER: 364, C8B_WHIRL: 365, C8B_SHELLDOOR: 366,
  // 第2部 第8章 第3幕「くろがねの空中要塞」（maps/c8c-fort.js・c8c-field.js・render/tiles-c8c.js）。367 から
  C8C_SKY: 367, C8C_CRUSH: 368, C8C_TILT: 369, C8C_MOSS: 370, C8C_SLIDE_N: 371, C8C_SLIDE_E: 372, C8C_SLIDE_S: 373, C8C_SLIDE_W: 374,
  C8C_PROP_ON: 375, C8C_PROP_OFF: 376, C8C_CANNON_L: 377, C8C_CANNON_R: 378, C8C_SHUTTER_OPEN: 379, C8C_SHUTTER_SHUT: 380,
  C8C_ROOTS: 381, C8C_PLATE: 382, C8C_GAP: 383, C8C_MAILBOX: 384, C8C_LOCKDOOR: 385, C8C_BARRIER: 386, C8C_STEAM_FLOOR: 387, C8C_STEAM: 388,
  C8C_ANCHOR: 389, C8C_CHAIN: 390, C8C_WRECK: 391, C8C_WRECKDOOR: 392, C8C_HATCH: 393, C8C_CAGEBAR: 394,
  // 第2部 第8章 第4幕「時のはざま」（maps/c8r-*.js・render/tiles-c8r.js）。395 から
  C8R_VOID: 395, C8R_SANDFLOW: 396, C8R_FORD: 397, C8R_CREST: 398, C8R_CREST_MOON: 399, C8R_CREST_FIRE: 400, C8R_CREST_IRON: 401, C8R_CREST_ICE: 402,
  C8R_BIGDOOR: 403, C8R_WINGDOOR: 404, C8R_WISP: 405, C8R_RIFT: 406,
  // 第3部 第1章 第1幕「星ふるえの夜」（maps/c9a-*.js・render/tiles-c9a.js）。407〜426
  C9A_MOSS: 407, C9A_SOURCE: 408, C9A_CRYSTAL: 409, C9A_CRYSTAL_ON: 410, C9A_DOOR: 411, C9A_HOLE: 412, C9A_LOG: 413, C9A_SHARD: 414,
  C9A_STARROCK: 415, C9A_CRATER: 416, C9A_TENT: 417, C9A_BOARD: 418, C9A_CHALKDOOR: 419, C9A_ICEDOOR: 420, C9A_ROPE: 421,
  C9A_TRIALDOOR: 422, C9A_PEDESTAL: 423, C9A_LANTERN: 424, C9A_LANTERN_ON: 425, C9A_RIM: 426,
  // 第3部 第1章 第2幕「鉱山の底の先」（第91回 A班。427〜446）
  C9B_GROUND: 427, C9B_ROCK: 428, C9B_PILLAR: 429, C9B_PILLAR_ON: 430, C9B_MOSS: 431, C9B_VOID: 432, C9B_CLIFF: 433, C9B_SHAFT: 434,
  C9B_RIVER: 435, C9B_DOCK: 436, C9B_HUT: 437, C9B_LUMP: 438, C9B_LUMP_ON: 439, C9B_HALL: 440, C9B_HALLWALL: 441, C9B_TABLE: 442,
  C9B_BOX: 443, C9B_GATE: 444, C9B_CRATE: 445, C9B_LAMP: 446,
  // 第3部 第1章 第3幕「さかさのピラミッド」（第92回 A班。447〜470。maps/c9c*.js・render/tiles-c9c.js）
  C9C_CAVE: 447, C9C_BANK: 448, C9C_RIV_N: 449, C9C_RIV_E: 450, C9C_RIV_S: 451, C9C_RIV_W: 452, C9C_POOL: 453, C9C_RIVROCK: 454,
  C9C_DOCK: 455, C9C_WALL: 456, C9C_FLOOR: 457, C9C_HOLE: 458, C9C_HOLE_C: 459, C9C_STONE: 460, C9C_STONE_LOW: 461, C9C_PAD: 462,
  C9C_SHAFT: 463, C9C_SHAFT_UP: 464, C9C_FENCE: 465, C9C_FOUNT: 466, C9C_TABLET: 467,
  // 第3部 第1章 第4幕「星のはかば」（第93回 A班。471〜490。maps/c9d*.js・render/tiles-c9d.js）
  C9D_ROCK: 471, C9D_FLOOR: 472, C9D_CHASM: 473, C9D_BRIDGE: 474, C9D_ECHO: 475, C9D_LAMP: 476, C9D_MOSS: 477, C9D_DOOR: 478,
  C9D_DOOR_OPEN: 479, C9D_GRAVE: 480, C9D_HOLLOW: 481, C9D_HOLLOW_BIG: 482, C9D_GRAVE_ROCK: 483, C9D_TABLET: 484,
  // 第3部 第2章 第1幕「赤と緑」（第94回 A班。491〜520。maps/c10a*.js・render/tiles-c10a.js）
  C10A_ROAD: 491, C10A_WALL: 492, C10A_GLOW: 493, C10A_VINEWALL: 494, C10A_VINEWALL_OPEN: 495, C10A_ORB: 496,
  C10A_GROUND: 497, C10A_ROOTWALL: 498, C10A_GAP: 499, C10A_CLIFF: 500, C10A_BUD: 501, C10A_BUD_OPEN: 502, C10A_VINE: 503,
  C10A_LEAF: 504, C10A_SPROUT: 505, C10A_SHROOM: 506, C10A_LOOKOUT: 507, C10A_TREE: 508, C10A_HOLLOW: 509, C10A_ICEBUD: 510,
  C10A_FIREBLOOM: 511, C10A_HANGROOT: 512, C10A_STUMP: 513, C10A_SPORE: 514, C10A_ROOT_H: 515, C10A_ROOT_V: 516,
  // 第3部 第2章 第2幕「青と白」（第95回 A班。521〜550。maps/c10b*.js・render/tiles-c10b.js）
  C10B_WALL: 521, C10B_FLOOR0: 522, C10B_FLOOR1: 523, C10B_FLOOR2: 524, C10B_CLIFF: 525, C10B_WATER: 526, C10B_RAMP: 527,
  C10B_DIVE: 528, C10B_BELL: 529, C10B_FLOW_E: 530, C10B_FLOW_W: 531, C10B_TRENCH: 532, C10B_KEYSTONE: 533, C10B_DOOR: 534,
  C10B_WHIRL: 535, C10B_ICEBRIDGE: 536, C10B_ORB: 537, C10B_SAND: 538, C10B_SPRING: 539, C10B_ICEFLOOR: 540, C10B_ICEWALL: 541,
  C10B_SLIDE: 542, C10B_SNOWPILE: 543, C10B_THIN: 544, C10B_PILLAR: 545, C10B_MELTWALL: 546, C10B_MOONFLOOR: 547,
  C10B_LIGHTSTAIRS: 548, C10B_ICESTAIRS: 549, C10B_DEEP: 550,
  // 第3部 第2章 第3幕「紫と、うばわれた音」（第97回 A班。551〜590。maps/c10c*.js・render/tiles-c10c.js）
  C10C_ISLE: 551, C10C_BRIDGE_R: 552, C10C_BRIDGE_Y: 553, C10C_BRIDGE_G: 554, C10C_BRIDGE_B: 555, C10C_BRIDGE_W: 556,
  C10C_STONE: 557, C10C_RUIN: 558, C10C_RUINWALL: 559, C10C_FLOAT: 560, C10C_ORB: 561, C10C_VORTEX: 562,
  C10C_FWALL: 563, C10C_FFLOOR: 564, C10C_BELT_RN: 565, C10C_BELT_RE: 566, C10C_BELT_RS: 567, C10C_BELT_RW: 568,
  C10C_BELT_BN: 569, C10C_BELT_BE: 570, C10C_BELT_BS: 571, C10C_BELT_BW: 572, C10C_LEVER_R: 573, C10C_LEVER_R_ON: 574,
  C10C_LEVER_B: 575, C10C_LEVER_B_ON: 576, C10C_CRATES: 577, C10C_PUSHER: 578, C10C_JARS: 579, C10C_HALL: 580,
  C10C_BACKDOOR: 581, C10C_PORTAL: 582,
  // 第3部 第2章 第4幕「金の音と、星の橋」（第99回 A班。591〜620。maps/c10d*.js・render/tiles-c10d.js）
  C10D_STEP: 591, C10D_LANDING: 592, C10D_GATE: 593, C10D_GATE_OPEN: 594, C10D_WELL: 595, C10D_WELL_DRY: 596,
  C10D_SUMMIT: 597, C10D_ORB: 598, C10D_STARROCK: 599, C10D_GOLD: 600, C10D_SKYSTAIR: 601, C10D_PORTAL: 602,
  // 第3部 第3章 第1幕「星の船と、星座の島」（第100回 A班。621〜660。maps/c11a*.js・render/tiles-c11a.js）
  C11A_SEA: 621, C11A_CUR_N: 622, C11A_CUR_E: 623, C11A_CUR_S: 624, C11A_CUR_W: 625, C11A_SHOAL: 626, C11A_CLOUD: 627,
  C11A_ISLE: 628, C11A_PIER: 629, C11A_BRIDGE: 630, C11A_GATE: 631, C11A_GATE_OPEN: 632, C11A_GATEROCK: 633, C11A_MIST: 634,
  C11A_GROUND: 635, C11A_GRASS: 636, C11A_RIM: 637, C11A_SKY: 638, C11A_STAR: 639, C11A_LIGHT: 640, C11A_LIGHT_ON: 641,
  C11A_DOCK: 642, C11A_TREE: 643, C11A_TABLET: 644, C11A_HUT: 645, C11A_SPRING: 646, C11A_PATH: 647, C11A_LENS: 648, C11A_LENS_STAR: 649,
  // 第3部 第3章 第2幕「月の都と、名前のランプ」（第102回 A班。661〜700。maps/c11b*.js・render/tiles-c11b.js）
  C11B_F_PAVE: 661, C11B_F_WALL: 662, C11B_F_HOUSE: 663, C11B_F_CANAL: 664, C11B_B_PAVE: 665, C11B_B_WALL: 666, C11B_B_HOUSE: 667,
  C11B_B_RUBBLE: 668, C11B_DOOR: 669, C11B_SCALEGATE: 670, C11B_LAMPRACK: 671, C11B_LAMPHOOK: 672, C11B_FOUNT: 673, C11B_LANTERNWELL: 674,
  C11B_DOCK: 675, C11B_TOWERDOOR: 676, C11B_T_FLOOR_F: 677, C11B_T_WALL_F: 678, C11B_T_FLOOR_B: 679, C11B_T_WALL_B: 680,
  C11B_LIGHTFLOOR: 681, C11B_LIGHTFLOOR_ON: 682, C11B_SHUTDOOR: 683, C11B_OPENDOOR: 684, C11B_LAMP_A: 685, C11B_LAMP_A_ON: 686,
  C11B_LAMP_B: 687, C11B_LAMP_B_ON: 688, C11B_CHASM: 689, C11B_SHADOWBRIDGE: 690, C11B_SHELF: 691, C11B_TERRACE: 692, C11B_RAIL: 693,
  C11B_MOONROCK: 694, C11B_B_LANTERN: 695, C11B_F_FLOWER: 696, C11B_T_STAIRS_F: 697, C11B_T_STAIRS_B: 698,
  // 第3部 第3章 第3幕「はかりの回ろうと、ふたつの光」（第103回 A班。701〜740。maps/c11c*.js・render/tiles-c11c.js）
  C11C_FLOOR: 701, C11C_WALL: 702, C11C_PED_A: 703, C11C_PED_B: 704, C11C_PED_C: 705, C11C_PED_D: 706,
  C11C_FENCE_A: 707, C11C_FENCE_B: 708, C11C_FENCE_C: 709, C11C_FENCE_D: 710, C11C_FENCE_OFF: 711, C11C_GROOVE: 712, C11C_BRIDGE: 713,
  C11C_LANE: 714, C11C_STAIRS_UP: 715, C11C_STAIRS_DOWN: 716, C11C_HALLDOOR: 717, C11C_SPRING: 718, C11C_BIGDOOR: 719, C11C_BIGDOOR_OPEN: 720,
  C11C_CARPET: 721, C11C_PILLAR: 722, C11C_REST_FLOOR: 723,
  // 第3部 第3章 第4幕「かがやきの女王と、八つめの音」（第104回 A班。741〜780。maps/c11d*.js・render/tiles-c11d.js）
  C11D_FLOOR: 741, C11D_WALL: 742, C11D_CARPET: 743, C11D_PILLAR: 744, C11D_STAIRS_UP: 745, C11D_STAIRS_DOWN: 746, C11D_SCALE: 747,
  C11D_VOID: 748, C11D_STAR: 749, C11D_CONDOOR: 750, C11D_CONDOOR_OPEN: 751, C11D_MOON_F: 752, C11D_MOON_WALL_F: 753, C11D_MOON_B: 754,
  C11D_MOON_WALL_B: 755, C11D_SHADOW_FLOOR: 756, C11D_SHADOW_WALL: 757, C11D_PAD_1: 758, C11D_PAD_2: 759, C11D_PAD_3: 760, C11D_PAD_4: 761,
  C11D_PAD_5: 762, C11D_PAD_6: 763, C11D_PAD_7: 764, C11D_MURAL: 765, C11D_SPRING: 766, C11D_SOUNDDOOR: 767, C11D_SOUNDDOOR_OPEN: 768,
  C11D_THRONE: 769, C11D_WINDOW: 770, C11D_LIFT: 771, C11D_HOOK_ON: 772, C11D_SCALEGATE_OPEN: 773, C11D_BRIDGE_END: 774,
  // 第4部 第1章 第2幕「大うずの帯」（第121回 A班。781〜800。maps/c12b*.js・render/tiles-c12b.js）
  C12B_SHELL_FLOOR: 781, C12B_SHELL_WALL: 782, C12B_BUBBLE: 783, C12B_VENT: 784, C12B_CORAL: 785, C12B_SEABED: 786, C12B_KELP: 787,
  C12B_BUBBLE_UP: 788, C12B_DRY_RIVER: 789, C12B_THRONE: 790, C12B_SHELL_CORAL: 791,
  // 第4部 第1章 第3幕「水をためる国」（第122回 A班。801〜830。maps/c12c*.js・render/tiles-c12c.js）
  C12C_DAM_FLOOR: 801, C12C_DAM_WALL: 802, C12C_SHUTTER: 803, C12C_PIPE: 804, C12C_PUMP: 805, C12C_PANEL: 806, C12C_FLOODGATE: 807,
  C12C_DAM_FACE: 808, C12C_DAM_DOOR: 809, C12C_DAM_DOOR_OPEN: 810, C12C_SPILLWAY: 811, C12C_WELL_DRY: 812, C12C_WELL_FULL: 813,
  C12C_THRONE: 814, C12C_LEVER: 815, C12C_LEVER_ON: 816,
  // 第4部 第1章 第4幕「みなもとの約束」（第123回 A班。831〜860。maps/c12d*.js・render/tiles-c12d.js）
  C12D_ROCK_FLOOR: 831, C12D_ROCK_WALL: 832, C12D_FALL: 833, C12D_FALL_BACK: 834, C12D_HANDLE: 835, C12D_HANDLE_ON: 836, C12D_STEP_STONE: 837,
  C12D_CAVE_MOUTH: 838, C12D_LAKE_LOW: 839, C12D_MURAL: 840, C12D_PROMISE: 841,
  // 第4部 第2章 第1幕「食べ物の国」（第124回 A班。861〜890。maps/c13a*.js・render/tiles-c13a.js）
  C13A_STORE_FLOOR: 861, C13A_STORE_WALL: 862, C13A_BARREL: 863, C13A_JAR: 864, C13A_BREAD: 865, C13A_STALL: 866, C13A_STAGE: 867,
  C13A_GATE_SHUT: 868, C13A_WHEAT: 869, C13A_FIELD_DRY: 870, C13A_FIELD_RIPE: 871, C13A_FEAST: 872, C13A_THORN: 873,
  C13A_CAVE_FLOOR: 874, C13A_CAVE_WALL: 875, C13A_THRONE: 876,
  // 第4部 第2章 第2幕「明かりの国」（第125回 A班。891〜920。maps/c13b*.js・render/tiles-c13b.js）
  C13B_CASTLE_FLOOR: 891, C13B_CASTLE_WALL: 892, C13B_CARPET: 893, C13B_PORTRAIT: 894, C13B_CANDLE: 895, C13B_CANDLE_OFF: 896, C13B_CANDLE_ON: 897,
  C13B_DOOR_SHUT: 898, C13B_BEACON: 899, C13B_STREETLAMP: 900, C13B_LAMP_OFF: 901, C13B_LAMP_ON: 902, C13B_LANTERN_OFF: 903, C13B_LANTERN_ON: 904,
  C13B_FOREST_GATE: 905, C13B_THRONE: 906, C13B_SCREEN: 907, C13B_PARAPET: 908, C13B_ROOF: 909, C13B_CASTLE_OUTER: 910, C13B_CLIFF_TOP: 911,
  // 第4部 第2章 第3幕「風の国」（第126回 A班。921〜950。maps/c13c*.js・render/tiles-c13c.js）
  C13C_MILL_STOP: 921, C13C_MILL_TURN: 922, C13C_BIG_MILL: 923, C13C_FENCE: 924, C13C_WILDS: 925, C13C_TOWER_OUTER: 926, C13C_THRONE: 927,
  C13C_FLOUR: 928, C13C_MILLSTONE: 929, C13C_SHRINE: 930, C13C_TOWER_FLOOR: 931, C13C_TOWER_WALL: 932, C13C_TOWER_RUG: 933, C13C_WINDOW: 934,
  C13C_SKY: 935, C13C_GUST: 936, C13C_BRIDGE: 937, C13C_LEVER: 938, C13C_LEVER_ON: 939, C13C_DOOR_SHUT: 940, C13C_PARAPET: 941, C13C_ROOF: 942,
  // 第4部 第2章 第4幕「四つの王の約束」（第127回 A班。951〜980。maps/c13d*.js・render/tiles-c13d.js）
  C13D_PIER: 951, C13D_BOAT: 952, C13D_TOWER_OUTER: 953, C13D_MIST: 954, C13D_VALLEY: 955, C13D_FLOOR: 956, C13D_WALL: 957, C13D_PEDESTAL: 958,
  C13D_PED_WATER: 959, C13D_PED_FOOD: 960, C13D_PED_LIGHT: 961, C13D_PED_WIND: 962, C13D_STAIR_SHUT: 963, C13D_DECO_WATER: 964, C13D_DECO_FOOD: 965,
  C13D_DECO_LIGHT: 966, C13D_DECO_WIND: 967, C13D_DOOR_SHUT: 968, C13D_ROUND_FLOOR: 969, C13D_ROUND_WALL: 970, C13D_TABLE: 971, C13D_WINDOW: 972, C13D_RUG: 973,
  C13D_TABLE_NE: 974, C13D_TABLE_SW: 975, C13D_TABLE_SE: 976,
  // 第4部 第3章 第1幕「霧の向こう」（第140回 C。981〜1029。わくは 981〜1040。maps/c14a*.js・render/tiles-c14a.js）
  C14A_MIST: 981, C14A_MIST_THIN: 982, C14A_GRASS: 983, C14A_TALLGRASS: 984, C14A_ROAD: 985, C14A_FLOWER: 986, C14A_CLIFF: 987,
  C14A_MARKER: 988, C14A_PED: 989, C14A_PED_WATER: 990, C14A_PED_BREAD: 991, C14A_PED_LAMP: 992, C14A_PED_WIND: 993, C14A_PAVE: 994,
  C14A_PAVE_MARK: 995, C14A_HOUSE: 996, C14A_HOUSE_WIN: 997, C14A_HOUSE_DOOR: 998, C14A_WOOD: 999, C14A_TABLE_L: 1000, C14A_TABLE: 1001,
  C14A_TABLE_R: 1002, C14A_TABLE_WET: 1003, C14A_TABLE_SHARE: 1004, C14A_BENCH: 1005, C14A_PLATES: 1006, C14A_CUPBOARD: 1007, C14A_FLOWERBED: 1008,
  C14A_WELL: 1009, C14A_LINE: 1010, C14A_BIG_NW: 1011, C14A_BIG_NE: 1012, C14A_BIG_SW: 1013, C14A_BIG_SE: 1014, C14A_STORE_FLOOR: 1015,
  C14A_STORE_WALL: 1016, C14A_STORE_HOLE: 1017, C14A_CRATE: 1018, C14A_CRATES: 1019, C14A_SACK: 1020, C14A_BARREL: 1021, C14A_STRAW: 1022,
  C14A_BEAM: 1023, C14A_ATTIC: 1024, C14A_MOON: 1025, C14A_MOONWIN: 1026, C14A_SCALE: 1027, C14A_SCALE_ON: 1028, C14A_GATE: 1029,
  // 第4部 第3章 第1幕の A班の 物（第140回 A班。1041〜1060。C班の わく〈981〜1040〉に ない 物だけ。render/tiles-c14ax.js）
  C14AX_TABLE_LAMP: 1041, C14AX_TABLE_USED: 1042, C14AX_TABLE_BOWL: 1043, C14AX_POST4: 1044, C14AX_SEAT: 1045, C14AX_WASH: 1046, C14AX_STOOL: 1047,
  C14AX_APRON: 1048, C14AX_LOOM: 1049, C14AX_MIRROR: 1050, C14AX_HEIGHT: 1051, C14AX_TOYS: 1052, C14AX_UMBRELLA: 1053, C14AX_BELL: 1054,
  C14AX_LETTERS: 1055, C14AX_STORE_OUT: 1056,
  // 第4部 第3章 第2幕「五つめの国」（第146回 C。わくは 1061〜1120。maps/c14b*.js・render/tiles-c14b.js）
  C14B_TABLE_L: 1061, C14B_TABLE: 1062, C14B_TABLE_R: 1063, C14B_EMPTY_L: 1064, C14B_EMPTY: 1065, C14B_EMPTY_R: 1066, C14B_TABLE_ONE: 1067,
  C14B_DISH_NW: 1068, C14B_DISH_NE: 1069, C14B_DISH_SW: 1070, C14B_DISH_SE: 1071, C14B_HALF_NW: 1072, C14B_HALF_NE: 1073, C14B_HALF_SW: 1074,
  C14B_HALF_SE: 1075, C14B_BARE_NW: 1076, C14B_BARE_NE: 1077, C14B_BARE_SW: 1078, C14B_BARE_SE: 1079, C14B_FLAG_W: 1080, C14B_FLAG_B: 1081,
  C14B_FLAG_L: 1082, C14B_FLAG_I: 1083, C14B_LANTERN: 1084, C14B_LANTERN_ON: 1085, C14B_GARLAND: 1086, C14B_STRING: 1087, C14B_STRING_ON: 1088,
  C14B_STALL_BREAD: 1089, C14B_STALL_FRUIT: 1090, C14B_STALL_SWEET: 1091, C14B_STALL_GAME: 1092, C14B_DRUM: 1093, C14B_POT: 1094, C14B_CART: 1095,
  C14B_CART_W: 1096, C14B_CART_B: 1097, C14B_CART_L: 1098, C14B_CART_I: 1099, C14B_CRATE_FRUIT: 1100, C14B_CONFETTI: 1101, C14B_HOUSE_WIN: 1102,
  C14B_HOUSE: 1103, C14B_SOIL: 1104, C14B_SPROUT: 1105, C14B_LADDER: 1106, C14B_STALK: 1107, C14B_LEAF: 1108, C14B_VINE: 1109, C14B_SKY: 1110,
  C14B_STALK_NEW: 1111, C14B_CLOUD: 1112, C14B_H_FLOOR: 1113, C14B_H_RUG: 1114, C14B_H_WALL: 1115, C14B_H_LEG: 1116, C14B_H_SPOON: 1117,
  C14B_H_CUP: 1118, C14B_H_CANDLE: 1119, C14B_STALK_OLD: 1120,
  // 第4部 第3章 第2幕の A班の 物（第146回 A班。1121〜1140。render/tiles-c14bx.js）
  C14BX_MILL: 1121, C14BX_MILL_ON: 1122, C14BX_JUG: 1123, C14BX_GATE: 1124, C14BX_WINDOW: 1125, C14BX_BLOCK: 1126,
  // 第5部 第1章 第1幕「大きな足跡」（第150回。絵の 係 1301〜1400 … render/tiles-c15a.js・物語の 係 1401〜1440 … render/tiles-c15ax.js。maps/c15a*.js）
  C15A_SAND: 1301, C15A_WET: 1302, C15A_FOAM: 1303, C15A_SEA: 1304, C15A_PRINT: 1305, C15A_POOL: 1306, C15A_POOLRIM: 1307, C15A_GRASS: 1308,
  C15A_FLOWER: 1309, C15A_FERN: 1310, C15A_TREE: 1311, C15A_ROCK: 1312, C15A_CLIFF: 1313, C15A_RIVER: 1314, C15A_STONE: 1315, C15A_DRIFT: 1316,
  C15A_SHELL: 1317, C15A_TRAIL: 1318, C15A_TALL: 1319, C15A_THICK: 1320, C15A_HILLROCK: 1321, C15A_GPRINT: 1322, C15A_BONE: 1323,
  C15A_BIGSHELL: 1324, C15A_SHELL2: 1325, C15A_PALM: 1326, C15A_UMBRELLA: 1327, C15A_BUD: 1328, C15A_REED: 1329,
  C15A_TENT_NW: 1330, C15A_TENT_NE: 1331, C15A_TENT_SW: 1332, C15A_TENT_SE: 1333, C15A_PIT: 1334, C15A_FIRE: 1335, C15A_LOG: 1336, C15A_BOARD: 1337,
  C15A_STALL: 1338, C15A_NEST: 1339, C15A_CRATES: 1340, C15A_TENT2: 1341, C15A_HUT: 1342,
  C15A_SFLOOR: 1350, C15A_SWALL: 1351, C15A_SRAMP: 1352, C15A_PEARL: 1353, C15A_CORAL: 1354, C15A_UPHOLE: 1355, C15A_ASH: 1356, C15A_DRUM: 1357,
  C15A_STOP: 1358, C15A_SKY: 1359, C15A_HORN: 1360,
  // 第4部 第3章 第3幕「四つのほしがり」（第147回 C班。1141〜1200。render/tiles-c14c.js）
  C14C_W_BED: 1141, C14C_W_BANK: 1142, C14C_W_WALL: 1143, C14C_W_STREAM: 1144, C14C_W_DEEP: 1145, C14C_W_GATE: 1146, C14C_W_GATE_ON: 1147, C14C_B_BOARD: 1148, C14C_B_CREAK: 1149, C14C_B_STRAW: 1150, C14C_B_WALL: 1151, C14C_B_SHELF: 1152, C14C_B_SACK: 1153, C14C_L_PAVE: 1154, C14C_L_HOUSE: 1155, C14C_L_WIN: 1156, C14C_L_POST: 1157, C14C_L_POST_ON: 1158, C14C_L_STEP: 1159, C14C_I_GRASS: 1160, C14C_I_SKY: 1161, C14C_I_ROCK: 1162, C14C_I_BELL: 1163, C14C_I_BELL_ON: 1164, C14C_I_MILL: 1165, C14C_I_MILL_ON: 1166, C14C_HATCH: 1167, C14C_KTABLE_NW: 1168, C14C_KTABLE_NE: 1169, C14C_KTABLE_SW: 1170, C14C_KTABLE_SE: 1171,
  // 第148回 第4部 第3章 第4幕（C14D_ … 絵の 係 1241〜1280）
  C14D_FLOOR: 1241, C14D_FLOOR_MIST: 1242, C14D_WALL: 1243, C14D_NICHE: 1244, C14D_NICHE_BOOK: 1245, C14D_STAIR: 1246, C14D_ABYSS: 1247,
  C14D_BIGPLATE: 1248, C14D_PLATE: 1249, C14D_PLATE_FEATHER: 1250, C14D_PLATE_LEAF: 1251, C14D_PLATE_LAST: 1252, C14D_STACK: 1253,
  C14D_BOOK: 1254, C14D_BOOK_LAST: 1255, C14D_SHELF: 1256, C14D_SHELF_GAP: 1257, C14D_LAMP: 1258, C14D_LAMP_ON: 1259, C14D_CANDLES: 1260,
  C14D_CHAIR: 1261, C14D_DESK: 1262, C14D_PILLAR: 1263, C14D_GATE: 1264, C14D_SEAT: 1265, C14D_TABLE_L: 1266, C14D_TABLE: 1267,
  C14D_TABLE_R: 1268, C14D_DISH_NW: 1269, C14D_DISH_NE: 1270, C14D_DISH_SW: 1271, C14D_DISH_SE: 1272, C14D_ARCH: 1273, C14D_GARLAND: 1274,
  C14D_BALLOON: 1275, C14D_PETAL: 1276, C14D_WELCOME: 1277, C14D_VASE: 1278, C14D_BASIN: 1279, C14D_MUSIC: 1280,
  C14DX_SIDE: 1281, // 第148回 A役: 谷の いちばん 下の 門の 両わき（石だたみと 同じ 絵。通れない）
  // 第5部 第1章 第3幕の 絵の 係の 物（第153回。1521〜1590。render/tiles-c15c.js）
  C15C_MOSS: 1521, C15C_EARTH: 1522, C15C_ROOTS: 1523, C15C_DECK: 1524, C15C_BRIDGE_H: 1525, C15C_BRIDGE_V: 1526, C15C_CANOPY: 1527, C15C_WATER: 1528,
  C15C_FOAMW: 1529, C15C_WETROCK: 1530, C15C_CAVEWALL: 1531, C15C_JCLIFF: 1532, C15C_JWALL: 1533, C15C_PIER: 1534, C15C_FILL: 1535, C15C_JTREE: 1536,
  C15C_BROAD: 1537, C15C_ORCHID: 1538, C15C_LIANA: 1539, C15C_RIDEBUD: 1540, C15C_RIDEOPEN: 1541, C15C_HOUSE1: 1542, C15C_HOUSE2: 1543, C15C_HOUSE3: 1544,
  C15C_BIGDRUM: 1545, C15C_DRUMS: 1546, C15C_LANTERN: 1547, C15C_TABLE: 1548, C15C_POT: 1549, C15C_LADDER: 1550, C15C_POST: 1551, C15C_GARDEN: 1552,
  C15C_SIGN: 1553, C15C_BASKET: 1554, C15C_CAGE: 1555, C15C_CAGE_OPEN: 1556, C15C_BARREL: 1557, C15C_BARRELS: 1558, C15C_SCRATE: 1559, C15C_SPOT: 1560,
  C15C_POSTER: 1561, C15C_ANCHOR: 1562, C15C_STEP: 1563, C15C_FLOWERS: 1564,
  // 第5部 第1章 第4幕の 絵の 係の 物（第154回。1611〜1660。render/tiles-c15d.js）
  C15D_DUST: 1611, C15D_PATH: 1612, C15D_FOSSIL: 1613, C15D_SLATE: 1614, C15D_CLIFF: 1615, C15D_DCLIFF: 1616, C15D_SCRUB: 1617, C15D_STRAW: 1618,
  C15D_POND: 1619, C15D_FILL: 1620, C15D_BONES: 1621, C15D_VERT: 1622, C15D_FEMUR: 1623, C15D_HIDE: 1624, C15D_AMMON: 1625, C15D_BTREE: 1626,
  C15D_BUSH: 1627, C15D_ROCK: 1628, C15D_TUSK: 1629, C15D_GLOW: 1630, C15D_SKULL: 1631, C15D_LAMP: 1632, C15D_SIGN: 1633, C15D_NESTRIM: 1634,
  // 第5部 第2章 第1幕の 絵の 係の 物（第156回。1681〜1730。render/tiles-c16a.js）
  C16A_GRASS: 1681, C16A_SNOW: 1682, C16A_FLOWER: 1683, C16A_PATH: 1684, C16A_RED: 1685, C16A_BLUE: 1686, C16A_MILK: 1687, C16A_CLIFF: 1688,
  C16A_DIRT: 1689, C16A_RIM: 1690, C16A_HOLE: 1691, C16A_CFLOOR: 1692, C16A_CWALL: 1693, C16A_CPOOL: 1694, C16A_LOGS: 1695, C16A_STEP: 1696,
  C16A_FILL: 1697, C16A_TREE: 1698, C16A_BUSH: 1699, C16A_BLOOM: 1700, C16A_ROCK: 1701, C16A_VENT: 1702, C16A_REDGEM: 1703, C16A_ICEGEM: 1704,
  C16A_WEIR_R: 1705, C16A_WEIR_R_ON: 1706, C16A_WEIR_B: 1707, C16A_WEIR_B_ON: 1708, C16A_TENT: 1709, C16A_TOWEL: 1710, C16A_OKE: 1711, C16A_SIGN: 1712,
  C16A_LAMP: 1713, C16A_STAL: 1714, C16A_STUMP: 1715, C16A_SHARD: 1716,
  // 第5部 第2章 第2幕「火の山」1751〜1800・第3幕「氷の山」1801〜1850（第157回。render/tiles-c16bc.js）
  C16B_GROUND: 1751, C16B_PATH: 1752, C16B_GEMFLOOR: 1753, C16B_HALL: 1754, C16B_FLOWER: 1755, C16B_LAVA: 1756, C16B_CLIFF: 1757, C16B_WALL: 1758, C16B_STONE1: 1759,
  C16B_STONE2: 1760, C16B_STONE3: 1761, C16B_GEM: 1762, C16B_GEMS: 1763, C16B_ROCK: 1764, C16B_PILLAR: 1765, C16B_VENT: 1766, C16B_TREE: 1767, C16B_LAMP: 1768,
  C16B_LAMP_ON: 1769, C16B_NEST: 1770, C16B_SIGN: 1771, C16B_FILL: 1772, C16B_TABLE: 1773, C16B_TABLE_ON: 1774, C16B_SPOT: 1775, C16B_ROOT: 1776, C16B_ROOT_ON: 1777,
  C16C_SNOW: 1801, C16C_PATH: 1802, C16C_SLIDE: 1803, C16C_ROUGH: 1804, C16C_FLOOR: 1805, C16C_HALL: 1806, C16C_MELT: 1807, C16C_POOL: 1808, C16C_CLIFF: 1809,
  C16C_WALL: 1810, C16C_ICE: 1811, C16C_GEM: 1812, C16C_TREE: 1813, C16C_ROCK: 1814, C16C_PILLAR: 1815, C16C_SPIKE: 1816, C16C_DRIFT: 1817, C16C_FOSSIL: 1818,
  C16C_SIGN: 1819, C16C_FILL: 1820, C16C_DOOR: 1821, C16C_DOOR_ON: 1822, C16C_LAMP: 1823, C16C_LAMP_ON: 1824, C16C_WORD: 1825, C16C_WORD_L: 1826, C16C_WORD_R: 1827,
  C16C_WORD_U: 1828, C16C_WORD_D: 1829, C16C_OVEN: 1830, C16C_OVEN_ON: 1831, C16C_TABLE: 1832, C16C_TABLE_ON: 1833, C16C_ROOT: 1834, C16C_ROOT_ON: 1835,
  // 第5部 第2章 第4幕「燃える氷」1851〜1881（第158回。render/tiles-c16d.js）
  C16D_GROUND: 1851, C16D_MOSS: 1852, C16D_PATH: 1853, C16D_ROOTR: 1854, C16D_ROOTB: 1855, C16D_MEET: 1856, C16D_HALL: 1857, C16D_GEMFLOOR: 1858, C16D_POOL: 1859, C16D_PALE: 1860, C16D_CLIFF: 1861, C16D_WALL: 1862, C16D_SHROOM: 1863, C16D_SHROOMS: 1864, C16D_FERN: 1865, C16D_BELL: 1866, C16D_ROCK: 1867, C16D_GEMR: 1868, C16D_GEMB: 1869, C16D_TWIN: 1870, C16D_PILLAR: 1871, C16D_LAMP: 1872, C16D_LAMP_ON: 1873, C16D_DRUM: 1874, C16D_DRUM_ON: 1875, C16D_HEART1: 1876, C16D_HEART2: 1877, C16D_HEART3: 1878, C16D_DOOR: 1879, C16D_FILL: 1880, C16D_SIGN: 1881,
  // 第5部 第3章 第1幕「とびらの中」1911〜1937（第159回。render/tiles-c17a.js。1900・1901 は 時の 塔）
  C17A_GROUND: 1911, C17A_MOSS: 1912, C17A_PATH: 1913, C17A_FLOOR: 1914, C17A_PLATE: 1915, C17A_DENT: 1916, C17A_DEEP: 1917, C17A_LEAVES: 1918, C17A_TREE: 1919, C17A_TRUNK: 1920, C17A_ROCK: 1921, C17A_WORD: 1922, C17A_PILE: 1923, C17A_WATER: 1924, C17A_CLIFF: 1925, C17A_FILL: 1926, C17A_GATE: 1927, C17A_GATE_ON: 1928, C17A_WALL: 1929, C17A_ROOM: 1930, C17A_RUG: 1931, C17A_LINES: 1932, C17A_STONE: 1933, C17A_BASKET: 1934, C17A_LAMP: 1935, C17A_BACK: 1936, C17A_OPEN: 1937,
  // 第5部 第3章 第2幕「ねむる卵の船」1941〜1960（第159回。render/tiles-c17b.js）
  C17B_FLOOR: 1941, C17B_AISLE: 1942, C17B_CLEAR: 1943, C17B_CRADLE: 1944, C17B_SHELL: 1945, C17B_WALL: 1946, C17B_RIB: 1947, C17B_LAMP: 1948, C17B_DOOR: 1949, C17B_DOOR_ON: 1950, C17B_FILL: 1951,
  C17B_GRASS: 1952, C17B_WAY: 1953, C17B_FLOWER: 1954, C17B_BED: 1955, C17B_TREE: 1956, C17B_SKY: 1957, C17B_MOON: 1958, C17B_BUMP: 1959, C17B_SLAB: 1960,
  // 第5部 第3章 第3幕「友達の背中」1961〜1970（第159回。絵は 1まい絵 render/c17c-back.js。マスの 絵は 地図と、もしもの 時の 代わり）
  C17C_NECK: 1961, C17C_NECK_E: 1962, C17C_KING: 1963, C17C_KING_E: 1964, C17C_DORO: 1965, C17C_DORO_E: 1966, C17C_MOFU: 1967, C17C_MOFU_E: 1968, C17C_HAND: 1969, C17C_HAND_E: 1970,
  // 第5部 第3章 第4幕「星の甲板」1971〜1973（第159回。絵は 1まい絵 render/c17d-deck.js。BED … 大きな ゆりかごの 下）
  C17D_DECK: 1971, C17D_RAIL: 1972, C17D_BED: 1973,
  // 2011〜2070 … 第6部 第1章 第1幕の 土地（土地の 係）・2071〜2090 … 同じ 幕の 物語の 係（第173回）
  // 謎解きの扉 1981〜2010（render/tiles-mystery.js。E … 脱出の 場所、C … 名探偵の 事件）
  MY_E1_FLOOR: 1981, MY_E1_RUG: 1982, MY_E1_WALL: 1983, MY_E2_FLOOR: 1984, MY_E2_RUG: 1985, MY_E2_WALL: 1986, MY_E3_FLOOR: 1987, MY_E3_RUG: 1988, MY_E3_WALL: 1989, MY_E4_FLOOR: 1990, MY_E4_RUG: 1991, MY_E4_WALL: 1992, MY_E5_FLOOR: 1993, MY_E5_RUG: 1994, MY_E5_WALL: 1995, MY_C1_FLOOR: 1996, MY_C1_RUG: 1997, MY_C1_WALL: 1998, MY_C2_FLOOR: 1999, MY_C2_RUG: 2000, MY_C2_WALL: 2001, MY_C3_FLOOR: 2002, MY_C3_RUG: 2003, MY_C3_WALL: 2004, MY_C4_FLOOR: 2005, MY_C4_RUG: 2006, MY_C4_WALL: 2007, MY_C5_FLOOR: 2008, MY_C5_RUG: 2009, MY_C5_WALL: 2010,
  // 第4部 第3章 第3幕の A役の 物（第147回 A役。1201〜1240。render/tiles-c14cx.js）
  C14CX_CREAK: 1201, C14CX_STRAW: 1202, C14CX_STREAM: 1203, C14CX_BELL: 1204, C14CX_BELL_ON: 1205, C14CX_LEDGE: 1206, C14CX_ROCK: 1207,
  // 第5部 第1章 第1幕「大きな足跡」（第150回。絵の 係 1301〜1400 … render/tiles-c15a.js・物語の 係 1401〜1440 … render/tiles-c15ax.js。maps/c15a*.js）
  C15AX_TENTSPOT: 1401, C15AX_ROPE: 1402, C15AX_LID: 1403, C15AX_BATH: 1404, C15AX_PICTURE: 1405, C15AX_BIGDRUM: 1406, C15AX_DOWNHOLE: 1407, C15AX_LINE: 1408, C15AX_BASE: 1409,
  // 第5部 第1章 第2幕の 絵の 係の 物（第151回。1441〜1500。render/tiles-c15b.js）
  C15B_BELOW: 1441, C15B_RTOP: 1442, C15B_SPIRE: 1443, C15B_PERCH: 1444,
  // 第5部 第1章 第2幕の 物語の 係の 物（第151回。1501〜1520。render/tiles-c15bx.js）
  C15BX_HIDE: 1501, C15BX_HIDE_EDGE: 1502, C15BX_MUD: 1503, C15BX_FLAT: 1504,
  // 第142回 T: 宝の地図の 洞窟の 階段（まだ・クリア済み。画面の しかけ〈ui/treasure.js の gates〉だけで 使う。マップの ならびには 置かない）
  TM_STAIRS_NEW: 1900, TM_STAIRS_DONE: 1901,
};

export const TILE_INFO = {};
const def = (id, name, opts = {}) => { TILE_INFO[id] = { id, name, solid: false, ...opts }; };

def(T.VOID, 'void', { solid: true });
def(T.GRASS, 'grass');
def(T.FLOWERS, 'flowers');
def(T.TALLGRASS, 'tallgrass');
def(T.DIRT, 'dirt');
def(T.SAND, 'sand');
def(T.WATER, 'water', { solid: true, water: true, anim: true });
def(T.DEEP, 'deep', { solid: true, water: true, anim: true });
def(T.TREE, 'tree', { solid: true });
def(T.PINE, 'pine', { solid: true });
def(T.MOUNTAIN, 'mountain', { solid: true });
def(T.HILL, 'hill');
def(T.ROCK, 'rock', { solid: true });
def(T.BRIDGE_H, 'bridge_h');
def(T.BRIDGE_V, 'bridge_v');
def(T.BROKEN_BRIDGE, 'broken_bridge', { solid: true, water: true });
def(T.SWAMP, 'swamp', { poison: true, anim: true });
def(T.FOREST_FLOOR, 'forest_floor');
def(T.STEPPING, 'stepping', { water: true, anim: true });
def(T.CLIFF, 'cliff', { solid: true });
def(T.SHRINE_FLOOR, 'shrine_floor');
def(T.CAVE_ENTRANCE, 'cave_entrance');
def(T.STONE_PATH, 'stone_path');
def(T.PLAZA, 'plaza');
def(T.WALL_STONE, 'wall_stone', { solid: true });
def(T.WALL_WOOD, 'wall_wood', { solid: true });
def(T.FLOOR_WOOD, 'floor_wood');
def(T.FLOOR_STONE, 'floor_stone');
def(T.DOOR, 'door');
def(T.COUNTER, 'counter', { solid: true, talkThrough: true });
def(T.TABLE, 'table', { solid: true });
def(T.CHAIR, 'chair');
def(T.BED, 'bed', { solid: true });
def(T.SHELF, 'shelf', { solid: true, search: true });
def(T.POT, 'pot', { solid: true, search: true });
def(T.BARREL, 'barrel', { solid: true, search: true });
def(T.WELL, 'well', { solid: true });
def(T.FOUNTAIN, 'fountain', { solid: true, anim: true });
def(T.FENCE, 'fence', { solid: true });
def(T.SIGN, 'sign', { solid: true });
def(T.STATUE, 'statue', { solid: true });
def(T.ALTAR, 'altar', { solid: true, talkThrough: true });
def(T.STAR_ALTAR, 'star_altar', { solid: true });
def(T.CARPET, 'carpet');
def(T.LAMP, 'lamp', { solid: true });
def(T.HEDGE, 'hedge', { solid: true });
def(T.FIREPLACE, 'fireplace', { solid: true, anim: true });
def(T.BOOKSHELF, 'bookshelf', { solid: true, search: true });
def(T.CRATE, 'crate', { solid: true, search: true });
def(T.TOWN_FLOWERS, 'town_flowers');
def(T.STAIRS_DOWN, 'stairs_down');
def(T.STAIRS_UP, 'stairs_up');
def(T.TM_STAIRS_NEW, 'tm_stairs_new', { mapColor: '#ffc83a' }); // 第142回 T: 宝の地図の 階段（render/tiles-tmap.js）
def(T.TM_STAIRS_DONE, 'tm_stairs_done', { mapColor: '#9fb4cc' });
def(T.CAVE_FLOOR, 'cave_floor');
def(T.CAVE_WALL, 'cave_wall', { solid: true });
def(T.CAVE_WATER, 'cave_water', { solid: true, water: true, anim: true });
def(T.CRYSTAL, 'crystal', { solid: true, anim: true });
def(T.TORCH, 'torch', { solid: true, anim: true, light: true });
def(T.PILLAR, 'pillar', { solid: true });
def(T.LOCKED_DOOR, 'locked_door', { solid: true });
def(T.RUBBLE, 'rubble');
def(T.BOSS_FLOOR, 'boss_floor');
def(T.CAVE_BRIDGE, 'cave_bridge');
def(T.PIER, 'pier');
def(T.RUBBLE_WALL, 'rubble_wall', { solid: true });
def(T.WHIRLPOOL, 'whirlpool', { solid: true, water: true, anim: true }); // 嵐の うず（船でも とおれない）
// 第3章
// slide: 氷（すべって、なにかに ぶつかるまで とまれない。client/field.js）
// hurt: ようがんの 地面（熱を ふせぐ お守りが ないと ダメージ。world/hazards.js）
// mapColor: 地図の 色（client/ui/menu.js）
def(T.SNOW, 'snow', { mapColor: '#e8eef8' });
def(T.SNOW_PATH, 'snow_path', { mapColor: '#c8c0b0' });
def(T.DEEP_SNOW, 'deep_snow', { mapColor: '#f6f8ff' });
def(T.SNOW_PINE, 'snow_pine', { solid: true, mapColor: '#3a6a5a' });
def(T.SNOW_ROCK, 'snow_rock', { solid: true, mapColor: '#8a90a0' });
def(T.ICE, 'ice', { slide: true, mapColor: '#9ad8f4' });
def(T.ICE_BLOCK, 'ice_block', { solid: true, mapColor: '#5a9ac8' });
def(T.LAVA, 'lava', { solid: true, anim: true, light: true, mapColor: '#ff6a1a' });
def(T.LAVA_FLOOR, 'lava_floor', { hurt: true, anim: true, mapColor: '#c8401a' });
def(T.OBSIDIAN, 'obsidian', { mapColor: '#3a2e3a' });
def(T.RAIL, 'rail', { mapColor: '#8a7058' });
def(T.LEVER, 'lever', { solid: true, mapColor: '#c8a040' });
def(T.LEVER_ON, 'lever_on', { solid: true, mapColor: '#f2c14e' });
def(T.PLATE, 'plate', { mapColor: '#8a8aa8' });
def(T.PLATE_ON, 'plate_on', { mapColor: '#ffe680' });
def(T.BRAZIER, 'brazier', { solid: true, mapColor: '#6a6a7a' });
def(T.BRAZIER_LIT, 'brazier_lit', { solid: true, anim: true, light: true, mapColor: '#ffb040' });
def(T.HOT_SPRING, 'hot_spring', { solid: true, water: true, anim: true, mapColor: '#6ad0d8' });
def(T.SNOW_WALL, 'snow_wall', { solid: true, mapColor: '#ffffff' });
def(T.FLAME_WALL, 'flame_wall', { solid: true, anim: true, light: true, mapColor: '#ff4a8a' });
def(T.ASH, 'ash', { mapColor: '#6a5a5a' });
def(T.MINE_BEAM, 'mine_beam', { solid: true, mapColor: '#7a5230' });
def(T.ICE_WALL, 'ice_wall', { solid: true, mapColor: '#4a7ab8' });
def(T.DRAGON_GATE, 'dragon_gate', { solid: true, mapColor: '#4a5a9a' });
def(T.CHASM, 'chasm', { solid: true, mapColor: '#0a0806' });
def(T.RAIL_BRIDGE, 'rail_bridge', { solid: true, mapColor: '#8a6a4a' });
def(T.RAIL_STOP, 'rail_stop', { mapColor: '#c84a3a' });
def(T.ASH_ROCK, 'ash_rock', { solid: true, mapColor: '#4a3a3a' });
// 第4章（砂の国）
def(T.DESERT, 'desert', { mapColor: '#e2c27e' }); // 砂ばくの 地面（風もようの 砂）
def(T.DUNE, 'dune', { solid: true, mapColor: '#c89a58' }); // 大きな 砂丘（こえられない）
def(T.SANDSTONE, 'sandstone', { solid: true, mapColor: '#b0663e' }); // 赤茶色の 砂岩の がけ・岩山
def(T.PALM, 'palm', { solid: true, mapColor: '#3f8a46' }); // ヤシの木
def(T.CACTUS, 'cactus', { solid: true, mapColor: '#5a9a4e' }); // サボテン
def(T.ADOBE, 'adobe', { solid: true, mapColor: '#c89464' }); // 日干しれんがの かべ（砂の国の 家）
def(T.SANDSTORM, 'sandstorm', { solid: true, anim: true, mapColor: '#a8784a' }); // 砂嵐の かべ（物語で 弱まる）
def(T.WELL_HOLE, 'well_hole', { mapColor: '#6a6a7a' }); // 古い 井戸の 入り口（なわばしごで 下へ）
// かれた地下水路（王国が 昔 つくった 石の 水路）
def(T.CANAL_FLOOR, 'canal_floor', { mapColor: '#b7a07a' }); // 水路の わきの 石だたみの 通路
def(T.CANAL_WALL, 'canal_wall', { solid: true, mapColor: '#6e5236' }); // 水路の 石の かべ（大きな 砂岩の ブロック）
def(T.CANAL_BED, 'canal_bed', { mapColor: '#9a8158' }); // 水が かれた 水路の 底（ひびわれた どろ。歩ける）
def(T.CANAL_WATER, 'canal_water', { solid: true, anim: true, mapColor: '#3d8db0' }); // 水路を 流れる 水
def(T.SLUICE, 'sluice', { solid: true, mapColor: '#5e4a36' }); // しまった 水門（木と 鉄の とびら）
def(T.SLUICE_OPEN, 'sluice_open', { solid: true, mapColor: '#8a7660' }); // 開いた 水門（とびらが 上がっている）
def(T.GRATE, 'grate', { solid: true, mapColor: '#55555e' }); // 水路の 入り口の 鉄の こうし
def(T.DAM, 'dam', { solid: true, mapColor: '#7e6044' }); // 魔物が つみ上げた がれきの せき
// 王都サファラ（Step 3）
def(T.DRY_FOUNTAIN, 'dry_fountain', { solid: true, mapColor: '#bfae8c' }); // 水が かれた ふん水（石の ふちと ひびわれた 底。まん中は ふき出し口）
// 王家のピラミッド（Step 4）
// flow: 流れる 砂（のると その むきへ 流される。client/field.js・maps/flow.js）/ pit: ありじごく（下の 階へ おちる。マップの ワープ）
def(T.PYRAMID, 'pyramid', { solid: true, mapColor: '#dcb86c' }); // ピラミッド（フィールドの 大きな 石の 山。まん中ほど 高い）
def(T.PYR_DOOR, 'pyr_door', { solid: true, mapColor: '#a8844a' }); // 日時計の とびら（しまった 大きな 石）
def(T.PYR_GATE, 'pyr_gate', { mapColor: '#3a2a18' }); // 開いた とびら（ピラミッドの 中へ）
def(T.OBELISK_BASE, 'obelisk_base', { mapColor: '#b89a6a' }); // オベリスクの 台（石の 柱は 人の え。client/render/chars.js）
def(T.SUN_SHADOW, 'sun_shadow', { mapColor: '#b8945a' }); // オベリスクの 影（お日さまの むきで のびる）
for (const [id, name] of [[T.BTN_SUN, 'btn_sun'], [T.BTN_SAND, 'btn_sand'], [T.BTN_MOON, 'btn_moon'], [T.BTN_STAR, 'btn_star']]) def(id, name, { solid: true, mapColor: '#b8985a' }); // 歌の ボタン（石の 台）
for (const [id, name] of [[T.BTN_SUN_ON, 'btn_sun_on'], [T.BTN_SAND_ON, 'btn_sand_on'], [T.BTN_MOON_ON, 'btn_moon_on'], [T.BTN_STAR_ON, 'btn_star_on']]) def(id, name, { solid: true, light: true, mapColor: '#ffd66b' }); // 光った ボタン
def(T.FLOW_N, 'flow_n', { flow: [0, -1], anim: true, mapColor: '#e6c27c' }); // 流れる 砂（北へ）
def(T.FLOW_E, 'flow_e', { flow: [1, 0], anim: true, mapColor: '#e6c27c' }); // 流れる 砂（東へ）
def(T.FLOW_S, 'flow_s', { flow: [0, 1], anim: true, mapColor: '#e6c27c' }); // 流れる 砂（南へ）
def(T.FLOW_W, 'flow_w', { flow: [-1, 0], anim: true, mapColor: '#e6c27c' }); // 流れる 砂（西へ）
def(T.SAND_PIT, 'sand_pit', { pit: true, anim: true, mapColor: '#5a3a1e' }); // ありじごく（砂が すいこまれる あな。下の 階へ）
def(T.PYR_CRACK, 'pyr_crack', { solid: true, mapColor: '#8a6a40' }); // ひびの 入った かべ（かくしべやの 入り口）
def(T.PYR_SLAB, 'pyr_slab', { solid: true, mapColor: '#9a7a4a' }); // 石の とびら（レバーで 開く ぬけ道）
def(T.SARCOPHAGUS, 'sarcophagus', { solid: true, mapColor: '#c8a040' }); // 金の ひつぎ
def(T.PYR_ALTAR, 'pyr_altar', { solid: true, talkThrough: true, mapColor: '#d8c070' }); // 王の 台（月の鏡）
def(T.PYR_GLYPH, 'pyr_glyph', { solid: true, mapColor: '#8a6a3a' }); // 絵文字の きざまれた かべ
def(T.SEAL_RUNE, 'seal_rune', { mapColor: '#8a6ab8' }); // 呪文を すいこむ もんしょう（2階の ゆか）
// 砂の海（Step 6）
// sail: 船で すすめる（sailable の マップだけ。maps/index.js の isBlocked・onWater）。ほかの マップでは 歩けない けしき
def(T.SAND_SEA, 'sand_sea', { solid: true, sail: true, anim: true, mapColor: '#d8a456' }); // 砂の海（さらさら 流れる こまかい 砂。すなかぜ号で すすむ）
def(T.SAND_WHIRL, 'sand_whirl', { solid: true, anim: true, mapColor: '#7a4e28' }); // 砂の うず（砂クジラの ねどこ。船でも 入れない）
// 砂の底の神殿（Step 7）。地下1階の 水の 高さ（上・中・下）は maps/temple.js の gates の levels で かわる
def(T.TW_HI, 'tw_hi', { solid: true, water: true, anim: true, mapColor: '#3a8ac8' }); // 水（水の 高さが「上」の ときの 水面）
def(T.TW_MID, 'tw_mid', { solid: true, water: true, anim: true, mapColor: '#2a6aa8' }); // 水（「中」の 水面。ふかい 底の 上だけ）
def(T.TW_LO, 'tw_lo', { solid: true, water: true, anim: true, mapColor: '#1e4e88' }); // 水（「下」でも のこる 水。下の 水門の 前の たまり）
def(T.TW_BED, 'tw_bed', { mapColor: '#5a8a88' }); // 水が ひいた 中の 底（ぬれた 石だたみ）
def(T.TW_BED_LO, 'tw_bed_lo', { mapColor: '#3e6a6e' }); // 水が ひいた ふかい 底（もに おおわれた 石）
def(T.TW_RAFT, 'tw_raft', { mapColor: '#c8d8e0' }); // 水に うく 石の 板（水が「上」の ときだけ わたれる）
def(T.TW_STEP, 'tw_step', { mapColor: '#a8c0c8' }); // とび石（水が「中」の ときだけ 水から 顔を 出す）
def(T.TW_COLUMN, 'tw_column', { solid: true, mapColor: '#6a8a90' }); // 水が ひいて 高い 柱に なった とび石（上れない）
def(T.TW_SHAFT, 'tw_shaft', { solid: true, mapColor: '#0a1418' }); // 石の 板が しずんだ あとの ふかい たて穴
for (const [id, name, color, on] of [[T.LEVER_R, 'lever_r', '#c8403a', false], [T.LEVER_R_ON, 'lever_r_on', '#ff6a5a', true],
  [T.LEVER_B, 'lever_b', '#3a6ac8', false], [T.LEVER_B_ON, 'lever_b_on', '#6aa8ff', true],
  [T.LEVER_Y, 'lever_y', '#c8a020', false], [T.LEVER_Y_ON, 'lever_y_on', '#ffe050', true]]) def(id, name, { solid: true, light: on, mapColor: color }); // 赤・青・黄の 水門の レバー
def(T.MIRROR_FLOOR, 'mirror_floor', { mapColor: '#9ab8d0' }); // 鏡の 床（本物の 道と、すいこまれる にせの 道。見た目は おなじ）
def(T.MIRROR_LIT, 'mirror_lit', { anim: true, light: true, mapColor: '#e8f6ff' }); // 月の鏡で 光った 本物の 道
def(T.BIG_MIRROR, 'big_mirror', { solid: true, mapColor: '#b8d0e8' }); // 大きな 鏡（しらべると 鏡の うつし身）
def(T.MIRROR_BROKEN, 'mirror_broken', { mapColor: '#7a8ca0' }); // くだけた 大きな 鏡の あと（通れる）
def(T.WATER_PRISON, 'water_prison', { solid: true, anim: true, light: true, mapColor: '#5ab8e8' }); // 水の 柱の ろう
def(T.WATER_MIRROR, 'water_mirror', { solid: true, water: true, anim: true, light: true, mapColor: '#8ad0f0' }); // 水鏡（遠い 空に うかぶ 島が うつる）
def(T.CLAN_SHRINE, 'clan_shrine', { solid: true, talkThrough: true, mapColor: '#d8b878' }); // 砂の海賊の 一族の ほこら
def(T.MURAL, 'mural', { solid: true, mapColor: '#6a8aa0' }); // かべ画（水は、上から下へ。光は、下から上へ）
def(T.AIR_WALL, 'air_wall', { solid: true, mapColor: '#b8946a' }); // 空気の ドームの かべ（あわの 向こうは 砂）
def(T.FULL_FOUNTAIN, 'full_fountain', { solid: true, anim: true, mapColor: '#5aa8e0' }); // 水が もどった 王都の ふん水
// 古代の大迷宮（第4章クリアの あとの より道。maps/labyrinth.js・render/tiles-lab.js）
def(T.RUIN_FLOOR, 'ruin_floor', { mapColor: '#c8b08a' }); // 古代の 大きな 石だたみ（馬車も 通れる 広い 道）
def(T.RUIN_GATE, 'ruin_gate', { mapColor: '#3a2a1a' }); // 古代都市の 門の 下の かいだん（砂の海から 古代都市へ）
def(T.RUIN_GATE_SHUT, 'ruin_gate_shut', { solid: true, mapColor: '#8a6a40' }); // 砂に うもれた 門（第4章クリアまで）
def(T.REST_FIRE, 'rest_fire', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#ffb84a' }); // 休み所の 聖なる 火（回復と 記録）
def(T.WARP_RING, 'warp_ring', { anim: true, light: true, mapColor: '#7ae8ff' }); // 近道の「転送の門」（光っている）
def(T.WARP_RING_OFF, 'warp_ring_off', { mapColor: '#6a7a8a' }); // まだ 光っていない 転送の門（ふむと 光る）
def(T.ANC_DOOR, 'anc_door', { solid: true, mapColor: '#7a5a3a' }); // 古代の 石の とびら（しかけで 開く）
def(T.ANC_MURAL, 'anc_mural', { solid: true, mapColor: '#a87a4a' }); // 古代の かべ画（古竜と 古代都市の 話）
def(T.DRAGON_BONE, 'dragon_bone', { solid: true, mapColor: '#e8dcc0' }); // 大昔の 竜の ほね
// 第5章「星の塔」（maps/tower.js）。上の 階ほど 星空の 色（render/tiles-tower.js）
def(T.SKY_FLOOR, 'sky_floor', { mapColor: '#2a3470' }); // 星空の もようの ゆか（上の 階）
def(T.STAR_DIM, 'star_dim', { mapColor: '#4a5490' }); // 星座の ゆかの 星（昼は 光らない。本物も にせも おなじ え）
def(T.STAR_GLOW, 'star_glow', { anim: true, light: true, mapColor: '#c8d4ff' }); // 夜に 光る 本物の 星（'@night' の とびら）
def(T.STAR_LIT, 'star_lit', { anim: true, light: true, mapColor: '#fff0a0' }); // じゅんばんに ふんで 光った 星
def(T.LIFT, 'lift', { mapColor: '#c8b06a' }); // 上り下りの ゆか（下に いる。のると 重りで 上がる）
def(T.LIFT_SHAFT, 'lift_shaft', { solid: true, mapColor: '#3a3a52' }); // 上り下りの ゆかの 通り道（ゆかが 下に ある あいだは 高い だん）
def(T.LIFT_UP, 'lift_up', { mapColor: '#d8c07a' }); // 上がって 止まった 上り下りの ゆか（だんを 上り下り できる）
def(T.WEIGHT, 'weight', { mapColor: '#8a8aa8' }); // 重りの ゆか（だれかが のると、上り下りの ゆかが 上がる）
def(T.WEIGHT_ON, 'weight_on', { mapColor: '#ffe680' }); // しずんだ 重りの ゆか
def(T.WIND_E, 'wind_e', { flow: [1, 0], anim: true, mapColor: '#a8d8f0' }); // 風の 窓から ふく 強い 風（東へ 流される）
def(T.WIND_WINDOW, 'wind_window', { solid: true, anim: true, mapColor: '#6ac0e8' }); // 風が ふきこむ 窓
def(T.WIND_SHUT, 'wind_shut', { solid: true, mapColor: '#5a5a78' }); // しまった 風の 窓
def(T.VANE, 'vane', { solid: true, mapColor: '#8ab0c8' }); // 風見の石（しらべると 風の 窓が しまる・風の 道が できる）
def(T.VANE_ON, 'vane_on', { solid: true, light: true, mapColor: '#c8f0ff' }); // 回した 風見の石
def(T.WIND_PIT, 'wind_pit', { solid: true, mapColor: '#0a0c1e' }); // 塔の ふきぬけ（風が ふくと、風に のって わたれる）
def(T.ELEVATOR, 'elevator', { mapColor: '#6a7a9a' }); // 星の エレベーター（まだ 光っていない）
def(T.ELEVATOR_LIT, 'elevator_lit', { anim: true, light: true, mapColor: '#9ae0ff' }); // 光っている 星の エレベーター（近道）
def(T.STAR_WINDOW, 'star_window', { solid: true, mapColor: '#3a4a8a' }); // 星空が 見える 窓
def(T.TOWER_MURAL, 'tower_mural', { solid: true, mapColor: '#8a7aa8' }); // 昔の 勇者の かべ画
def(T.STAR_CHART, 'star_chart', { solid: true, mapColor: '#3a4aa0' }); // 星図（星座の ゆかの ヒント）
def(T.STAR_FONT, 'star_font', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#9ad8ff' }); // 休み所の 星の いずみ（回復と 記録）
def(T.STAR_DOOR, 'star_door', { solid: true, mapColor: '#5a5aa0' }); // 星の とびら（しかけで 開く）
def(T.TOWER_DOOR, 'tower_door', { solid: true, mapColor: '#7a7a8a' }); // 星の 塔の とびら（紋章で 開く。フィールド）
def(T.TOWER_GATE, 'tower_gate', { mapColor: '#2a2a3a' }); // 開いた 塔の とびら（中へ）
def(T.TOWER_BASE, 'tower_base', { solid: true, mapColor: '#9a9aaa' }); // 塔の 土台の 石（フィールド）
def(T.TOP_FLOOR, 'top_floor', { mapColor: '#6a70a8' }); // 塔の てっぺんの 石の ゆか
def(T.TOP_EDGE, 'top_edge', { solid: true, mapColor: '#4a4e7a' }); // てっぺんの ふちの 石がき（向こうは 夜空）
def(T.CREST_ALTAR, 'crest_altar', { solid: true, talkThrough: true, light: true, mapColor: '#e8d890' }); // 紋章の さいだん（天のとばりを 開く）
def(T.TOWER_EXIT, 'tower_exit', { mapColor: '#2a2a3a' }); // 1階の 出口（外へ）
// 第5章「クモイ地方」（maps/kumoi.js）。雲の 海に うかぶ 島々（render/tiles-kumoi.js）
def(T.CLOUD_SEA, 'cloud_sea', { solid: true, anim: true, mapColor: '#e4ecf8' }); // 雲の 海（歩けない。竜なら 上を 飛べる）
def(T.CLOUD_RIM, 'cloud_rim', { mapColor: '#c4dcc8' }); // 雲に とけかけた 島の ふち（しずみかけている。歩ける）
def(T.SKYWIND_N, 'skywind_n', { flow: [0, -1], anim: true, mapColor: '#9ad0f4' }); // 風の 道（北へ 流される。雲の 上を わたれる）
def(T.SKYWIND_E, 'skywind_e', { flow: [1, 0], anim: true, mapColor: '#9ad0f4' }); // 風の 道（東へ）
def(T.SKYWIND_S, 'skywind_s', { flow: [0, 1], anim: true, mapColor: '#9ad0f4' }); // 風の 道（南へ）
def(T.SKYWIND_W, 'skywind_w', { flow: [-1, 0], anim: true, mapColor: '#9ad0f4' }); // 風の 道（西へ）
def(T.TILT_TREE, 'tilt_tree', { solid: true, mapColor: '#4a8a4a' }); // かたむいた 木（島が しずんで かたむいた）
def(T.TILT_PILLAR, 'tilt_pillar', { solid: true, mapColor: '#c8c4b0' }); // かたむいた 古い 柱
def(T.RUIN_WALL, 'ruin_wall', { solid: true, mapColor: '#b8b098' }); // 古い 神殿の 石の かべ（フィールド）
def(T.RUIN_DOOR, 'ruin_door', { mapColor: '#3a3428' }); // 古い 神殿の 入口（中へ）
// しずみゆく島の古い神殿（maps/sink-ruin.js）。かべと ゆかは 洞窟の タイルを 神殿の 色に（render/themes.js の sky_ruin）
def(T.TILT_FLOOR_W, 'tilt_floor_w', { mapColor: '#a8a490' }); // かたむいた ゆか（西が ひくい）
def(T.TILT_FLOOR_E, 'tilt_floor_e', { mapColor: '#a8a490' }); // かたむいた ゆか（東が ひくい）
def(T.BOULDER, 'boulder', { solid: true, mapColor: '#7a6e5a' }); // 大きな 岩（ゆかが かたむくと ころがる）
def(T.TILT_LEVER, 'tilt_lever', { solid: true, mapColor: '#8a7a5a' }); // かたむきの石（おすと 島の かたむきが かわる）
def(T.TILT_LEVER_ON, 'tilt_lever_on', { solid: true, light: true, mapColor: '#e8c870' }); // おした かたむきの石
def(T.SCALE_PAN, 'scale_pan', { mapColor: '#c8a860' }); // 重さの てんびんの 皿（上がっている）
def(T.SCALE_PAN_ON, 'scale_pan_on', { mapColor: '#ffe080' }); // 下がった てんびんの 皿（つりあった）
def(T.PAN_ROCK, 'pan_rock', { solid: true, mapColor: '#8a7a5a' }); // 岩が のった てんびんの 皿
def(T.SCALE_DOOR, 'scale_door', { solid: true, mapColor: '#8a8070' }); // てんびんの とびら（つりあうと 開く）
def(T.SCALE_BEAM, 'scale_beam', { solid: true, mapColor: '#a88a40' }); // てんびんの 柱と うで
def(T.CLOUD_FLOOR, 'cloud_floor', { anim: true, mapColor: '#d8e0ec' }); // 入りこんだ 雲（歩ける。強い 魔物が 出る）
def(T.RUIN_SHAFT, 'ruin_shaft', { solid: true, mapColor: '#1a1814' }); // ふかい たて穴（縄ばしごを かけると 下りられる）
def(T.ROPE_LADDER, 'rope_ladder', { mapColor: '#a07a40' }); // 縄ばしご（2階 ⇔ 5階の 近道）
def(T.ROPE_COIL, 'rope_coil', { solid: true, mapColor: '#a07a40' }); // まるめた 縄ばしご（上へ かけられる）
def(T.RUIN_MURAL, 'ruin_mural', { solid: true, mapColor: '#9a8a6a' }); // 古い かべ画（大地の 守り星と ハネビト）
def(T.SHARD_ALTAR, 'shard_altar', { solid: true, talkThrough: true, light: true, mapColor: '#f0d890' }); // 守り星の かけらの 台
def(T.GAIA_ROOT, 'gaia_root', { solid: true, mapColor: '#6a5038' }); // 島を ささえる 大きな 根（食べられて ぼろぼろ）
// 第5章 Step 5「ノクトの思い出の迷宮」（maps/memory.js）。かべと ゆかは 洞窟の タイルを 思い出の 年の 色に（render/themes.js の memory_*）
def(T.MEM_VOID, 'mem_void', { solid: true, anim: true, mapColor: '#0c0a1a' }); // 思い出の とぎれた ところ（くらい もや。歩けない）
def(T.SHADOW_PATH, 'shadow_path', { anim: true, mapColor: '#4a3e78' }); // 影の 道（ランプの 光で できた 影の 中に だけ 見える。歩ける）
def(T.SHADOW_FLOOR, 'shadow_floor', { mapColor: '#4a4468' }); // ゆかに おちた 影（歩ける）
def(T.LAMP_STAND, 'lamp_stand', { solid: true, mapColor: '#8a7a5a' }); // ランプ台（しらべると 星読みの ランプの 光を うつす）
def(T.LAMP_LIT, 'lamp_lit', { solid: true, light: true, anim: true, mapColor: '#ffd870' }); // 光っている ランプ台
def(T.MEM_SHARD, 'mem_shard', { solid: true, light: true, anim: true, mapColor: '#c8e8ff' }); // 思い出の かけら（しらべると その 年の 場面）
def(T.MEM_PILLAR, 'mem_pillar', { solid: true, mapColor: '#9a90c0' }); // 思い出の 柱（ランプの 光で 影が のびる）
def(T.MEM_EXIT, 'mem_exit', { light: true, anim: true, mapColor: '#f0e8ff' }); // 思い出の 出口（光の 門。ふむと 星読みの 里へ）
// 星読みの 里（maps/hoshiyomi.js）
def(T.STAR_CRYSTAL, 'star_crystal', { solid: true, talkThrough: true, light: true, anim: true, mapColor: '#a8d8ff' }); // 星読みの 水晶（思い出の 中へ 入る）
def(T.STAR_SCOPE, 'star_scope', { solid: true, mapColor: '#8a7a4a' }); // 星見の 遠めがね
// 第5章 Step 6・7「大地の神殿」（maps/earth.js）。かべと ゆかは 洞窟の タイルを 階の 色に（render/themes.js の earth_*）
def(T.ROOT_BRIDGE, 'root_bridge', { mapColor: '#8a6a3a' }); // 根の 橋（水がめで のびた 大きな 根。歩ける）
def(T.ROOT_GAP, 'root_gap', { solid: true, anim: true, mapColor: '#0e0a06' }); // 根の すきまの ふかい 谷（歩けない）
def(T.WATER_JAR, 'water_jar', { solid: true, mapColor: '#6a7a8a' }); // 根の 水がめ（しらべると 根が のびる・ちぢむ）
def(T.WATER_JAR_ON, 'water_jar_on', { solid: true, anim: true, light: true, mapColor: '#7ab8e8' }); // 水を そそいだ 水がめ
def(T.GOLEM_S, 'golem_s', { solid: true, mapColor: '#9a8a6a' }); // 土の 守り手（南を むいた 石の ゴーレム）
def(T.GOLEM_E, 'golem_e', { solid: true, mapColor: '#9a8a6a' }); // 土の 守り手（東を むいた 石の ゴーレム）
def(T.GOLEM_SLAB, 'golem_slab', { solid: true, mapColor: '#b8a070' }); // 守り手の 石板（しらべると ゴーレムが 1歩 歩く）
def(T.UNDO_SLAB, 'undo_slab', { solid: true, mapColor: '#8aa0b8' }); // もとに もどす 石板（ゴーレムが はじめの 場所へ）
def(T.EARTH_PIT, 'earth_pit', { solid: true, mapColor: '#1a1208' }); // ゆかの あな（ゴーレムが おちると うまる）
def(T.GOLEM_FILL, 'golem_fill', { mapColor: '#8a7a5a' }); // あなを うめた ゴーレムの せなか（歩ける 足場）
def(T.EARTH_DOOR, 'earth_door', { solid: true, mapColor: '#7a5a3a' }); // 根の とびら（2つの ふむ石で 開く）
def(T.LIFT_BROKEN, 'lift_broken', { solid: true, mapColor: '#5a4a3a' }); // こわれた 上り下りの ゆか
def(T.EARTH_LIFT, 'earth_lift', { light: true, mapColor: '#c8a860' }); // 直った 上り下りの ゆか（1階 ⇔ 5階）
def(T.EARTH_ALTAR, 'earth_altar', { solid: true, talkThrough: true, light: true, anim: true, mapColor: '#e8905a' }); // 大地の 守り星の 祭だん
def(T.ROOT_GATE, 'root_gate', { mapColor: '#3a2a18' }); // 大地の 神殿の 入口（根の とびら）
// 第5章 Step 8「影の城」（maps/castle.js）。かべと ゆかは 洞窟の タイルを 階の 色に（render/themes.js の castle_wind・castle_fire・castle_water）
def(T.WINDMILL, 'windmill', { solid: true, anim: true, mapColor: '#9ab0c8' }); // 風車（3階。2つ 同時に 回すと 風の 窓が とじる）
def(T.FIRE_PILLAR, 'fire_pillar', { solid: true, anim: true, light: true, mapColor: '#ff6a2a' }); // 炎の 柱（ふき上がっている 間は 通れない）
def(T.FIRE_VENT, 'fire_vent', { mapColor: '#4a3a3a' }); // 炎の 柱の ふき出し口（炎が 止まっている 間は 歩ける）
// 第5章 Step 9「星のない広間」（maps/castle-top.js）。かべは 洞窟の タイルを 広間の 色に（render/tiles-top.js の ctop）
def(T.STARLESS_FLOOR, 'starless_floor', { mapColor: '#1c1828' }); // 星のない 広間の ゆか（星の もようが 消えた 黒い 石。歩ける）
def(T.STARLESS_ALTAR, 'starless_altar', { solid: true, talkThrough: true, anim: true, mapColor: '#5a3a7a' }); // 星のない 祭だん（黒い もやが ゆれる）
// 第6章 Step 1・2「時の砂時計」（render/tiles-ch6.js）
def(T.SAND_DOOR, 'sand_door', { solid: true, mapColor: '#a88a4a' }); // 砂時計の とびら（しまっている。台を しらべると 少しの 間だけ 開く）
def(T.SAND_DOOR_OPEN, 'sand_door_open', { anim: true, mapColor: '#e8cc84' }); // 開いた 砂時計の とびら（上から 砂が こぼれる）
def(T.SAND_DIAL, 'sand_dial', { solid: true, mapColor: '#c8a860' }); // 砂時計の 台（しらべると 砂時計が ひっくり返る）
def(T.SAND_DIAL_ON, 'sand_dial_on', { solid: true, anim: true, light: true, mapColor: '#ffe08a' }); // 砂が 落ちている 砂時計の 台
def(T.TIME_ALTAR, 'time_altar', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#ffe8a8' }); // 時の 砂時計の 台座（光の 砂の 大きな 砂時計）
def(T.TIME_ALTAR_EMPTY, 'time_altar_empty', { solid: true, talkThrough: true, mapColor: '#b8a070' }); // 砂時計を もらった あとの 台座
def(T.FROZEN_WATER, 'frozen_water', { solid: true, mapColor: '#9aa0a8' }); // 時が 止まった 泉（灰色の まま 動かない 水）
def(T.STRAW_WALL, 'straw_wall', { solid: true, mapColor: '#c8a860' }); // わらの 家の かべ（千年前の ホシフルの里）
def(T.TIME_PLATE, 'time_plate', { mapColor: '#8a8aa8' }); // 時の ふむ石（時のいせき 7階。2つの 時代で 同時に ふむ）
def(T.TIME_PLATE_ON, 'time_plate_on', { light: true, mapColor: '#ffe680' }); // しずんだ 時の ふむ石
// 第6章 Step 3・4「星めぐりの古道」（render/tiles-hoshimichi.js）
def(T.HM_MIST, 'hm_mist', { mapColor: '#6a6a9a' }); // 星の もや（歩ける。道を まちがえると もやの 入口に もどされる）
def(T.HM_ROUTE, 'hm_route', { anim: true, light: true, mapColor: '#c8d8ff' }); // 星の 道しるべ（夜空が 見える 間、もやの 中の 本当の 道に 星が 光る）
def(T.DRY_VALLEY, 'dry_valley', { mapColor: '#a08a62' }); // 千年前の かれた 谷（今は 川。歩ける）
def(T.YOUNG_TREE, 'young_tree', { solid: true, mapColor: '#5aa04a' }); // 千年前の 星の木の なえ（しらべると 向きを かえられる）
def(T.METEOR, 'meteor', { solid: true, mapColor: '#5a5068' }); // 今の 落ちた星（道を ふさぐ 大きな 星の 岩）
def(T.STAR_POST, 'star_post', { solid: true, anim: true, light: true, mapColor: '#fff0a0' }); // 光る 道しるべ（千年前で 受けとめた 星）
def(T.STAR_CATCH, 'star_catch', { solid: true, talkThrough: true, mapColor: '#c8b8e8' }); // 千年前の 星受けの台
def(T.STAR_STONE, 'star_stone', { mapColor: '#7a7aa8' }); // 星の石（ふむ石。2つの 時代で 同時に ふむ）
def(T.STAR_STONE_ON, 'star_stone_on', { light: true, mapColor: '#ffe680' }); // ともった 星の石
// 第6章 Step 5「止まった時計塔」（render/tiles-tokei.js）
def(T.CLOCK_PIT, 'clock_pit', { solid: true, mapColor: '#14100c' }); // 大時計の 文字ばんの あな（下で 歯車が 止まっている。通れない）
def(T.HAND_BRIDGE, 'hand_bridge', { mapColor: '#d8b050' }); // 時計の 針の 橋（スイッチで 1時間ずつ 回る。歩ける）
def(T.CLOCK_HUB, 'clock_hub', { mapColor: '#b89040' }); // 文字ばんの まん中の 台（針の 根もと。歩ける）
def(T.HAND_SWITCH, 'hand_switch', { solid: true, talkThrough: true, mapColor: '#e8c060' }); // 針の スイッチ（しらべると 針が 回る）
def(T.CLOCK_PAINT, 'clock_paint', { solid: true, mapColor: '#c8a878' }); // かべの 時計の 絵（何時に 合わせるかの ヒント）
def(T.THUD_FLOOR, 'thud_floor', { mapColor: '#6a5a4a' }); // 落ちてくる 石（ドッスン）の 下の ゆか（石が 上がっている 間は 歩ける）
def(T.THUD_STONE, 'thud_stone', { solid: true, mapColor: '#8a8a9a' }); // 落ちてきた 石（ドッスン。通れない）
def(T.STOP_FLOOR, 'stop_floor', { mapColor: '#9a98a0' }); // 止まった 部屋の ゆか（時の 砂時計の 光の 中の 人だけ 動ける）
def(T.STOP_WATER, 'stop_water', { mapColor: '#a8b0b8' }); // 止まった 水（止まっている 間は 上を 歩ける）
def(T.BIG_GEAR, 'big_gear', { solid: true, mapColor: '#a07a30' }); // 止まった 大きな 歯車（千年前では 動かない）
def(T.GEAR_FLAT, 'gear_flat', { mapColor: '#8a6a2a' }); // 回って 道に なった 歯車（歩ける）
def(T.TIME_GAP, 'time_gap', { anim: true, light: true, mapColor: '#e8e0ff' }); // 時の すきま（光る ゆか。ここで 時の 砂時計を 使うと、今の 星の塔と 行き来できる）
def(T.CLOCK_DOOR, 'clock_door', { solid: true, mapColor: '#8a6a3a' }); // 歯車の とびら（時計塔）
def(T.BIG_BELL, 'big_bell', { solid: true, talkThrough: true, mapColor: '#d8a840' }); // 大きな 鐘（5階）
def(T.FROZEN_TREE, 'frozen_tree', { solid: true, mapColor: '#8a8c90' }); // 時が 止まった 灰色の 木（千年前の 北の 山）
def(T.FROZEN_GRASS, 'frozen_grass', { mapColor: '#a8aaae' }); // 時が 止まった 灰色の 草（歩ける）
def(T.MURAL_NEW, 'mural_new', { solid: true, mapColor: '#b8b0a0' }); // 星の塔 1階の 新しい かべ画（うすく、半分しか 見えない）
def(T.CLOCK_FACE, 'clock_face', { solid: true, mapColor: '#d8c890' }); // かべの 大時計（12時で 止まっている）
// 第6章 Step 6「時計塔の心臓」（render/tiles-tokei.js）
def(T.PEND_FLOOR, 'pend_floor', { mapColor: '#6a5848' }); // ふりこの やいばが 通る ゆか（やいばが 向こうに ある 間は 歩ける）
def(T.PEND_BLADE, 'pend_blade', { solid: true, mapColor: '#b8bcc8' }); // ふりこの やいば（通れない）
def(T.GEAR_N, 'gear_n', { flow: [0, -1], anim: true, mapColor: '#b08a3a' }); // 歯車の ゆか（北へ 運ばれる）
def(T.GEAR_S, 'gear_s', { flow: [0, 1], anim: true, mapColor: '#b08a3a' }); // 歯車の ゆか（南へ 運ばれる）
def(T.GEAR_STILL, 'gear_still', { mapColor: '#8a6a2a' }); // 止めた 歯車の ゆか（歩ける）
def(T.GEAR_CRANK, 'gear_crank', { mapColor: '#c89a40' }); // 歯車の ハンドル（上に 立つと 針が 回る）
def(T.GEAR_CRANK_ON, 'gear_crank_on', { light: true, mapColor: '#f0c860' }); // 回っている ハンドル（人か おもりが のっている）
def(T.GEAR_WEIGHT, 'gear_weight', { solid: true, talkThrough: true, mapColor: '#5a5a66' }); // 歯車の おもり（しらべると 持てる）
def(T.TIME_DOOR, 'time_door', { solid: true, mapColor: '#6a5a9a' }); // 止まった時の間の とびら
def(T.FACE_STARS, 'face_stars', { solid: true, light: true, mapColor: '#3a3a7a' }); // 大時計の あと（星の 光に なった かべ）
// 第7章 Step 1・2: 千年前の 神殿の 流れる 水路（あさい 水。のると 流される）・はすの 葉・今の 水路に たまった 砂・水の ふき上げ・番人の 石像
def(T.C7_CUR_N, 'c7_cur_n', { flow: [0, -1], anim: true, mapColor: '#4aa0c8' }); // 流れる 水路（北へ 流される）
def(T.C7_CUR_E, 'c7_cur_e', { flow: [1, 0], anim: true, mapColor: '#4aa0c8' }); // 流れる 水路（東へ）
def(T.C7_CUR_S, 'c7_cur_s', { flow: [0, 1], anim: true, mapColor: '#4aa0c8' }); // 流れる 水路（南へ）
def(T.C7_CUR_W, 'c7_cur_w', { flow: [-1, 0], anim: true, mapColor: '#4aa0c8' }); // 流れる 水路（西へ）
def(T.C7_LOTUS, 'c7_lotus', { water: true, anim: true, mapColor: '#5aa860' }); // 水に うかぶ 大きな はすの 葉（歩ける）
def(T.C7_SAND, 'c7_sand', { solid: true, mapColor: '#c8a868' }); // 今の かれた 水路に たまった 砂の 山（通れない）
def(T.C7_SPOUT_FLOOR, 'c7_spout_floor', { mapColor: '#5a7a7a' }); // 水が ふき上げる あなの ある ゆか（水が 出ていない 間は 歩ける）
def(T.C7_SPOUT, 'c7_spout', { solid: true, anim: true, mapColor: '#9ad8f0' }); // ふき上げる 水の 柱（通れない）
def(T.C7_GUARD, 'c7_guard', { solid: true, mapColor: '#7a8a7a' }); // 神殿の 番人の 石像（石の 箱を かかえている）
// 第7章 Step 3・4: 灯台の うき板・引き潮の ぬれた 砂・しおの 鐘・大波・からくりの とびら・かべの 戸だな・灯台の 大ランプ・今の かわいた 海の そこ・サンゴの 岩
def(T.C7S_BOARD, 'c7s_board', { water: true, anim: true, mapColor: '#a8784a' }); // 満ち潮の 水に うかぶ 木の うき板（歩ける）
def(T.C7S_WET_SAND, 'c7s_wet_sand', { mapColor: '#b8a078' }); // 引き潮で 出てきた ぬれた 砂（歩ける）
def(T.C7S_BELL, 'c7s_bell', { solid: true, mapColor: '#d8b040' }); // しおの 鐘（しらべると しおが 満ちる・引く）
def(T.C7S_WAVE_FLOOR, 'c7s_wave_floor', { mapColor: '#6a8aa0' }); // 大波が うちよせる 通路（波が 来ていない 間は 歩ける）
def(T.C7S_WAVE, 'c7s_wave', { solid: true, anim: true, mapColor: '#bfe8f8' }); // うちよせる 大波（通れない）
def(T.C7S_KDOOR, 'c7s_kdoor', { solid: true, mapColor: '#7a5a3a' }); // さびた からくりの とびら（合言葉で 開く）
def(T.C7S_CABINET, 'c7s_cabinet', { solid: true, mapColor: '#8a6a4a' }); // かべの 小さな 戸だな（時をこえる手紙を 入れる）
def(T.C7S_LAMP, 'c7s_lamp', { solid: true, mapColor: '#8a8a9a' }); // 灯台の 大ランプ（火が 消えている）
def(T.C7S_LAMP_ON, 'c7s_lamp_on', { solid: true, anim: true, light: true, mapColor: '#ffe890' }); // 灯台の 大ランプ（火が ともっている）
def(T.C7S_DRY, 'c7s_dry', { mapColor: '#b8b0a0' }); // 今の かわいた 海の そこ（貝がらと サンゴの かけら。歩ける）
def(T.C7S_REEF, 'c7s_reef', { solid: true, water: true, anim: true, mapColor: '#e87a7a' }); // 海の 中の サンゴの 岩（通れない）
// 第7章 Step 5・6: 魔女の いばら・とけた 水たまり・氷の 箱・竜の とびら・つららの 落ちる ゆか・落ちてくる つらら
def(T.C7I_THORN, 'c7i_thorn', { solid: true, mapColor: '#3a2a4a' }); // いばらの魔女の 黒い いばら（通れない）
def(T.C7I_PUDDLE, 'c7i_puddle', { mapColor: '#8ab0c8' }); // 氷が とけた 水たまり（歩ける。すべって 来ると 止まる）
def(T.C7I_ICEBOX, 'c7i_icebox', { solid: true, mapColor: '#a8d8f0' }); // 氷の 箱（時をこえる手紙を 入れる）
def(T.C7I_DDOOR, 'c7i_ddoor', { solid: true, mapColor: '#6a7a9a' }); // しまった 竜の とびら（竜の 名前を よぶと 開く）
def(T.C7I_ICICLE_FLOOR, 'c7i_icicle_floor', { mapColor: '#7a8aa8' }); // つららが 落ちてくる ゆか（落ちていない 間は 歩ける）
def(T.C7I_ICICLE, 'c7i_icicle', { solid: true, anim: true, mapColor: '#d8f4ff' }); // 落ちてきた つらら（通れない）
// 第8章 第1幕: 月の 鏡（2つの むき）・月の 光の 橋・光の 当たらない 暗い 谷・千年前の 砂の 川・今の 砂山・月の 箱・月の 門・黒い 砂の かべ・砂の 滝・月の 石板
def(T.C8A_MIRROR_A, 'c8a_mirror_a', { solid: true, light: true, mapColor: '#d8e0f8' }); // 月の 鏡（むき「／」）
def(T.C8A_MIRROR_B, 'c8a_mirror_b', { solid: true, light: true, mapColor: '#d8e0f8' }); // 月の 鏡（むき「＼」）
def(T.C8A_LIGHT, 'c8a_light', { anim: true, light: true, mapColor: '#f4f0b8' }); // 月の 光の 橋（光が 当たっている 間は わたれる）
def(T.C8A_DARKBRIDGE, 'c8a_darkbridge', { solid: true, mapColor: '#1a1a34' }); // 光の 当たらない 橋の あと（暗い 谷。通れない）
def(T.C8A_SANDRIVER, 'c8a_sandriver', { solid: true, anim: true, mapColor: '#c89a50' }); // 千年前の 砂の 川（通れない）
def(T.C8A_DUNE, 'c8a_dune', { solid: true, mapColor: '#b08a50' }); // 今の 砂山（流れが 止まって つもった 砂。通れない）
def(T.C8A_MOONBOX, 'c8a_moonbox', { solid: true, mapColor: '#c8b878' }); // 月の 箱（時をこえる手紙を 入れる）
def(T.C8A_MOONGATE, 'c8a_moongate', { solid: true, mapColor: '#5a5a8a' }); // しまった 月の 門（王家の 言葉で 開く）
def(T.C8A_SHADOWSEAL, 'c8a_shadowseal', { solid: true, anim: true, mapColor: '#2a1a3a' }); // 大臣の 魔術の 黒い 砂の かべ（通れない）
def(T.C8A_FALL_FLOOR, 'c8a_fall_floor', { mapColor: '#8a7a5a' }); // 砂が ふってくる ゆか（ふっていない 間は 歩ける）
def(T.C8A_SANDFALL, 'c8a_sandfall', { solid: true, anim: true, mapColor: '#e8c880' }); // ふってくる 砂の 滝（通れない）
def(T.C8A_SLAB, 'c8a_slab', { solid: true, mapColor: '#8a8aa8' }); // 王の間の 月の もようの 石板（開くと 地下への かいだん）
// 第8章 第2幕: 青い 火の 台（火の ない 台・ともった 台）・よみの道（光の 中で 見える ゆか・光が ない 所）・千年前の 海の 水・貝の 箱・しおの とびら・
//   青い ほのおの かべ・青い 火の 柱（ふき出す ゆか・ふき出した 柱）・うずしおの岩場の 青い うず・雲から出てきた島の 貝の もようの 石の とびら
def(T.C8B_BRAZIER, 'c8b_brazier', { solid: true, mapColor: '#3a4a6a' }); // 火の ない 青い 火の 台（千年前で しらべると 火が ともる）
def(T.C8B_BRAZIER_ON, 'c8b_brazier_on', { solid: true, anim: true, light: true, mapColor: '#6ad8ff' }); // 青い 火が ともった 台（よみの 火は 千年 消えない）
def(T.C8B_SPIRITWAY, 'c8b_spiritway', { anim: true, light: true, mapColor: '#8ae0ff' }); // よみの道（青い 火の 光の 中で 見える ゆか。歩ける）
def(T.C8B_VOID, 'c8b_void', { solid: true, anim: true, mapColor: '#d8e4f4' }); // 光の ない よみの道（見えない。雲の 海。通れない）
def(T.C8B_SEAWATER, 'c8b_seawater', { solid: true, water: true, anim: true, mapColor: '#1a4a7a' }); // 千年前の 神殿に 入りこんだ 海の 水（通れない）
def(T.C8B_SHELLBOX, 'c8b_shellbox', { solid: true, mapColor: '#e8c8b8' }); // 貝の 箱（時をこえる手紙を 入れる）
def(T.C8B_SHELLGATE, 'c8b_shellgate', { solid: true, mapColor: '#6a8aa8' }); // しまった しおの とびら（海の 祝いの 言葉で 開く）
def(T.C8B_FLAMEWALL, 'c8b_flamewall', { solid: true, anim: true, light: true, mapColor: '#4ab8ff' }); // 青い ほのおの かべ（通れない）
def(T.C8B_GEYSER_FLOOR, 'c8b_geyser_floor', { mapColor: '#3a5a7a' }); // 青い 火が ふき出す ゆか（ふき出して いない 間は 歩ける）
def(T.C8B_GEYSER, 'c8b_geyser', { solid: true, anim: true, light: true, mapColor: '#8ae8ff' }); // ふき出した 青い 火の 柱（通れない）
def(T.C8B_WHIRL, 'c8b_whirl', { solid: true, anim: true, light: true, mapColor: '#2a6aa8' }); // うずしおの岩場の 青い うず（開くと 海の 底への かいだん）
def(T.C8B_SHELLDOOR, 'c8b_shelldoor', { solid: true, mapColor: '#c8b8a0' }); // 雲から出てきた島の 貝の もようの 石の とびら（開くと 下への かいだん）
// 第8章 第3幕: 千年前の 空（要塞の 外・ゆかの すきま）・今の つぶれた 鉄・かたむいた 鉄の 板（歩ける）・ゆかの あなの 森の 土（歩ける）・
//   今の かたむいた ゆか（すべる。北・東・南・西）・要塞の しかけ（プロペラ・たいほう・まどの シャッター。千年前で 動かす）・
//   今の 木の 根（かべの すきまを 通る）・千年前の ゆるんだ 鉄の 板（根の ある 所。すきまに なる）・鉄の ポスト・今の まほうの じょうの とびら・
//   まほうの かべ・ゆげの あな（ゆげ）・千年前の 森の いかり（くさり）・今の 森の 残がい（入口）・8階の まほうの おり
def(T.C8C_SKY, 'c8c_sky', { solid: true, anim: true, mapColor: '#a8d0f0' }); // 千年前の 空（要塞の 外・ゆかの すきま。通れない）
def(T.C8C_CRUSH, 'c8c_crush', { solid: true, mapColor: '#6a5040' }); // 今の つぶれた 鉄（通れない）
def(T.C8C_TILT, 'c8c_tilt', { mapColor: '#8a7a68' }); // 今の かたむいた 鉄の 板（歩ける）
def(T.C8C_MOSS, 'c8c_moss', { mapColor: '#5a8a48' }); // 今の ゆかの あなから 見える 森の 土（歩ける）
def(T.C8C_SLIDE_N, 'c8c_slide_n', { flow: [0, -1], anim: true, mapColor: '#9a8470' }); // 今の かたむいた ゆか（北へ すべる）
def(T.C8C_SLIDE_E, 'c8c_slide_e', { flow: [1, 0], anim: true, mapColor: '#9a8470' }); // 今の かたむいた ゆか（東へ すべる）
def(T.C8C_SLIDE_S, 'c8c_slide_s', { flow: [0, 1], anim: true, mapColor: '#9a8470' }); // 今の かたむいた ゆか（南へ すべる）
def(T.C8C_SLIDE_W, 'c8c_slide_w', { flow: [-1, 0], anim: true, mapColor: '#9a8470' }); // 今の かたむいた ゆか（西へ すべる）
def(T.C8C_PROP_ON, 'c8c_prop_on', { solid: true, anim: true, mapColor: '#b8b0a0' }); // まわる プロペラ
def(T.C8C_PROP_OFF, 'c8c_prop_off', { solid: true, mapColor: '#8a8478' }); // 止まった プロペラ
def(T.C8C_CANNON_L, 'c8c_cannon_l', { solid: true, mapColor: '#3a3a44' }); // 西を 向いた たいほう
def(T.C8C_CANNON_R, 'c8c_cannon_r', { solid: true, mapColor: '#3a3a44' }); // 東を 向いた たいほう
def(T.C8C_SHUTTER_OPEN, 'c8c_shutter_open', { solid: true, mapColor: '#8ac0e8' }); // 開いた まどの シャッター
def(T.C8C_SHUTTER_SHUT, 'c8c_shutter_shut', { solid: true, mapColor: '#5a5a62' }); // しまった まどの シャッター
def(T.C8C_ROOTS, 'c8c_roots', { solid: true, mapColor: '#6a4a2a' }); // 今の かべの すきまを 通る 木の 根（通れない）
def(T.C8C_PLATE, 'c8c_plate', { solid: true, mapColor: '#4a4a52' }); // 千年前の ゆるんだ 鉄の 板（根の ある 所。すきまを 見つけると 通れる）
def(T.C8C_GAP, 'c8c_gap', { mapColor: '#5a5048' }); // 千年前の かべの すきま（歩ける）
def(T.C8C_MAILBOX, 'c8c_mailbox', { solid: true, mapColor: '#c84a3a' }); // 鉄の ポスト（時をこえる手紙を 入れる）
def(T.C8C_LOCKDOOR, 'c8c_lockdoor', { solid: true, anim: true, light: true, mapColor: '#8a5ad8' }); // 今の まほうの じょうの とびら（合言葉で 開く）
def(T.C8C_BARRIER, 'c8c_barrier', { solid: true, anim: true, light: true, mapColor: '#c87ae8' }); // まほうの かべ（通れない）
def(T.C8C_STEAM_FLOOR, 'c8c_steam_floor', { mapColor: '#5a5a5a' }); // ゆげの あな（ふき出して いない 間は 歩ける）
def(T.C8C_STEAM, 'c8c_steam', { solid: true, anim: true, mapColor: '#f0f0f0' }); // ふき出した ゆげ（通れない）
def(T.C8C_ANCHOR, 'c8c_anchor', { solid: true, mapColor: '#4a4a52' }); // 千年前の 森に ささった 要塞の いかり（しらべると くさりを のぼれる）
def(T.C8C_CHAIN, 'c8c_chain', { mapColor: '#6a6a72' }); // 要塞へ のぼる いかりの くさり（歩ける。のぼると 要塞の 1階）
def(T.C8C_WRECK, 'c8c_wreck', { solid: true, mapColor: '#6a5a40' }); // 今の 森の 要塞の 残がい（こけの 鉄の 板。通れない）
def(T.C8C_WRECKDOOR, 'c8c_wreckdoor', { solid: true, mapColor: '#5a4a30' }); // 今の 残がいの しまった 出入り口
def(T.C8C_HATCH, 'c8c_hatch', { mapColor: '#3a3020' }); // 今の 残がいの 開いた 出入り口（歩ける）
def(T.C8C_CAGEBAR, 'c8c_cagebar', { solid: true, anim: true, light: true, mapColor: '#e8a8ff' }); // まほうの おり（通れない）
// 第8章 第4幕「時のはざま」（maps/c8r-*.js・render/tiles-c8r.js）
def(T.C8R_VOID, 'c8r_void', { solid: true, anim: true, mapColor: '#2a2050' }); // 時のはざまの 空（星と 砂が うずまく。通れない）
def(T.C8R_SANDFLOW, 'c8r_sandflow', { solid: true, anim: true, light: true, mapColor: '#d8b868' }); // 時の砂の 川（流れが 速くて 通れない）
def(T.C8R_FORD, 'c8r_ford', { anim: true, light: true, mapColor: '#f0d890' }); // 時の砂の 浅せ（わたると その 階の 時代が 入れかわる）
def(T.C8R_CREST, 'c8r_crest', { solid: true, talkThrough: true, mapColor: '#6a6a8a' }); // 時の広間の 紋章の 台（まだ 光って いない）
def(T.C8R_CREST_MOON, 'c8r_crest_moon', { solid: true, talkThrough: true, light: true, mapColor: '#f0e8a0' }); // 光る 紋章（月のつばさ・カリム）
def(T.C8R_CREST_FIRE, 'c8r_crest_fire', { solid: true, talkThrough: true, light: true, mapColor: '#7ad8ff' }); // 光る 紋章（青火のつばさ・カイ）
def(T.C8R_CREST_IRON, 'c8r_crest_iron', { solid: true, talkThrough: true, light: true, mapColor: '#c8b0f0' }); // 光る 紋章（くろがねのつばさ・ミナモ）
def(T.C8R_CREST_ICE, 'c8r_crest_ice', { solid: true, talkThrough: true, light: true, mapColor: '#c0f0ff' }); // 光る 紋章（氷のつばさ・リオン）
def(T.C8R_BIGDOOR, 'c8r_bigdoor', { solid: true, mapColor: '#8a7ab8' }); // 最後の 回廊の 大とびら（門番を たおすと 開く）
def(T.C8R_WINGDOOR, 'c8r_wingdoor', { anim: true, light: true, mapColor: '#e8d8ff' }); // つばさの 入口の 光の アーチ（歩ける）
def(T.C8R_WISP, 'c8r_wisp', { solid: true, anim: true, light: true, mapColor: '#8ae8ff' }); // にげる 青い 火（追いかけっこ）
def(T.C8R_RIFT, 'c8r_rift', { anim: true, light: true, mapColor: '#b89aff' }); // 時の さけめ（時の広間への 入口・近道。歩ける）
// 第3部 第1章 第1幕「星ふるえの夜」（光の輪・星ふるえの森・ながれ星のくぼ地・星の石の地下道）
def(T.C9A_MOSS, 'c9a_moss', { mapColor: '#3a4a3a' }); // 光る こけ（ふむと 光る。光って いるかは 光の輪の しくみ〈world/c9a-steps.js〉）
def(T.C9A_SOURCE, 'c9a_source', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#bff0ff' }); // 光の みなもと（大きな 水しょう）
def(T.C9A_CRYSTAL, 'c9a_crystal', { solid: true, talkThrough: true, mapColor: '#5a6a8a' }); // とびらの 水しょう（まだ 光って いない）
def(T.C9A_CRYSTAL_ON, 'c9a_crystal_on', { solid: true, talkThrough: true, light: true, mapColor: '#d8f8ff' }); // 光った とびらの 水しょう
def(T.C9A_DOOR, 'c9a_door', { solid: true, mapColor: '#6a6aa8' }); // 光の とびら（水しょうが 光ると 開く）
def(T.C9A_HOLE, 'c9a_hole', { mapColor: '#3a3446' }); // 見えない 穴（ゆかに 見える。光が とどくと 見える。落ちると 階の 入口へ）
def(T.C9A_LOG, 'c9a_log', { solid: true, mapColor: '#6a4a2a' }); // たおれた 木（星ふるえで たおれた）
def(T.C9A_SHARD, 'c9a_shard', { anim: true, light: true, mapColor: '#f8f0b0' }); // 光る かけら（拾える。ならびが 道しるべ）
def(T.C9A_STARROCK, 'c9a_starrock', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#f0e8c8' }); // ながれ星の 石（くぼ地の まん中）
def(T.C9A_CRATER, 'c9a_crater', { mapColor: '#6a5848' }); // くぼ地の ゆか（焼けた 土）
def(T.C9A_TENT, 'c9a_tent', { solid: true, mapColor: '#d8b878' }); // 職人の テント
def(T.C9A_BOARD, 'c9a_board', { solid: true, talkThrough: true, mapColor: '#2a4a3a' }); // 黒板（ひみつの 部屋 1）
def(T.C9A_CHALKDOOR, 'c9a_chalkdoor', { solid: true, mapColor: '#5a7a5a' }); // 黒板の とびら（先生の 流れの 職業で 開く）
def(T.C9A_ICEDOOR, 'c9a_icedoor', { solid: true, mapColor: '#a8e0f8' }); // こおった とびら（炎術士の 流れの 職業で とける）
def(T.C9A_ROPE, 'c9a_rope', { light: true, mapColor: '#c8a870' }); // 井戸の ひも（村の 井戸への 近道。歩ける）
def(T.C9A_TRIALDOOR, 'c9a_trialdoor', { solid: true, mapColor: '#8a7a6a' }); // ためしの とびら（ふくろうの もよう）
def(T.C9A_PEDESTAL, 'c9a_pedestal', { solid: true, talkThrough: true, light: true, mapColor: '#e8d8a8' }); // 星の音さの 台
def(T.C9A_LANTERN, 'c9a_lantern', { solid: true, talkThrough: true, mapColor: '#8a5a3a' }); // 祭りの ちょうちん（まだ 火が ない）
def(T.C9A_LANTERN_ON, 'c9a_lantern_on', { solid: true, talkThrough: true, light: true, mapColor: '#ffb84a' }); // 火の ともった ちょうちん
def(T.C9A_RIM, 'c9a_rim', { solid: true, mapColor: '#4a3626' }); // くぼ地の ふち（ながれ星が 落ちて もり上がった 焼けた 土）
// 第3部 第1章 第2幕「鉱山の底の先」（第91回 A班。大地の下・たてあな・ヒカリゴケの里・大王のやしき。明るさは world/c9b-steps.js・client/c9b-light.js）
def(T.C9B_GROUND, 'c9b_ground', { mapColor: '#3a3448' }); // 大地の下の ゆか（暗い 土）
def(T.C9B_ROCK, 'c9b_rock', { solid: true, mapColor: '#16141e' }); // 大地の下の 岩
def(T.C9B_PILLAR, 'c9b_pillar', { solid: true, talkThrough: true, mapColor: '#5a6a8a' }); // 水晶の 柱（まだ ともって いない）
def(T.C9B_PILLAR_ON, 'c9b_pillar_on', { solid: true, talkThrough: true, light: true, anim: true, mapColor: '#d8f8ff' }); // ともった 水晶の 柱
def(T.C9B_MOSS, 'c9b_moss', { mapColor: '#2e4a3a' }); // 光る こけの 原（ふむと しばらく 光る）
def(T.C9B_VOID, 'c9b_void', { solid: true, mapColor: '#05040a' }); // 大きな 空どう（足もとが ない）
def(T.C9B_CLIFF, 'c9b_cliff', { solid: true, mapColor: '#2a2430' }); // たてあなの 岩かべ
def(T.C9B_SHAFT, 'c9b_shaft', { mapColor: '#5a5060' }); // たてあなの 道
def(T.C9B_RIVER, 'c9b_river', { solid: true, water: true, anim: true, mapColor: '#1a3a5a' }); // 地下の 川
def(T.C9B_DOCK, 'c9b_dock', { mapColor: '#7a5a3a' }); // 船着き場（木の さんばし）
def(T.C9B_HUT, 'c9b_hut', { solid: true, mapColor: '#6a5a4a' }); // 地下の 民の 家（キノコの 形の 石の 家）
def(T.C9B_LUMP, 'c9b_lump', { solid: true, talkThrough: true, mapColor: '#4a4a3a' }); // 村の 明かりの 台（光る こけが ない）
def(T.C9B_LUMP_ON, 'c9b_lump_on', { solid: true, talkThrough: true, light: true, anim: true, mapColor: '#c8ffb0' }); // 村の 明かり（光る こけの 大きな かたまり）
def(T.C9B_HALL, 'c9b_hall', { mapColor: '#8a4a3a' }); // 大王のやしきの ゆか
def(T.C9B_HALLWALL, 'c9b_hallwall', { solid: true, mapColor: '#3a2a22' }); // 大王のやしきの かべ
def(T.C9B_TABLE, 'c9b_table', { solid: true, talkThrough: true, mapColor: '#b8884a' }); // ごちそうの テーブル
def(T.C9B_BOX, 'c9b_box', { solid: true, talkThrough: true, mapColor: '#d8a84a' }); // 村の ごちそうの はこ（食料庫）
def(T.C9B_GATE, 'c9b_gate', { solid: true, mapColor: '#a87a3a' }); // 大王のやしきの 門
def(T.C9B_CRATE, 'c9b_crate', { solid: true, mapColor: '#6a4a2a' }); // 食料庫の たる・からの はこ
def(T.C9B_LAMP, 'c9b_lamp', { solid: true, talkThrough: true, light: true, mapColor: '#b8f0a0' }); // 村の 小さな こけの 明かり
// 第3部 第1章 第3幕「さかさのピラミッド」（第92回 A班）
// 地下の川: 川の 流れ（flow。のると その むきへ 流される。いかだに 乗った 絵）・ゆるい 所（止まって 行き先を えらぶ）
// さかさのピラミッド: ゆかの あな（ふつうの 時は 通れない。さかさの 時は 天じょう … gate '@flip' で 459）・ぶら下がる 石（さかさの 時は かべ。ふつうの 時は 下を 通れる 461）・
//   さかさの 台（ふむと 向きが かわる）・ふきぬけ（砂の たき。ふつうは 下の 階・さかさは 上の 階へ。さかさの 時は 464）・ふちの さく（2階。番人に 勝つまで さかさの 人を とおさない）
def(T.C9C_CAVE, 'c9c_cave', { solid: true, mapColor: '#14121c' }); // 地下の川の 岩かべ
def(T.C9C_BANK, 'c9c_bank', { mapColor: '#3a3446' }); // 川岸（岩の 岸）
def(T.C9C_RIV_N, 'c9c_riv_n', { flow: [0, -1], anim: true, river: true, mapColor: '#1a3a5a' }); // 川の 流れ（北へ）
def(T.C9C_RIV_E, 'c9c_riv_e', { flow: [1, 0], anim: true, river: true, mapColor: '#1a3a5a' }); // 川の 流れ（東へ）
def(T.C9C_RIV_S, 'c9c_riv_s', { flow: [0, 1], anim: true, river: true, mapColor: '#1a3a5a' }); // 川の 流れ（南へ）
def(T.C9C_RIV_W, 'c9c_riv_w', { flow: [-1, 0], anim: true, river: true, mapColor: '#1a3a5a' }); // 川の 流れ（西へ）
def(T.C9C_POOL, 'c9c_pool', { anim: true, river: true, mapColor: '#24486a' }); // 流れが ゆるい 広い 所（いかだが 止まる）
def(T.C9C_RIVROCK, 'c9c_rivrock', { solid: true, mapColor: '#2a2834' }); // 川の 中の 岩（ぶつかると 止まる）
def(T.C9C_DOCK, 'c9c_dock', { mapColor: '#7a5a3a' }); // いかだ乗り場（木の さんばし）
def(T.C9C_WALL, 'c9c_wall', { solid: true, mapColor: '#6a5430' }); // さかさのピラミッドの かべ
def(T.C9C_FLOOR, 'c9c_floor', { mapColor: '#b89a5a' }); // ゆか（さかさの 時は 天じょう。色は テーマ）
def(T.C9C_HOLE, 'c9c_hole', { solid: true, mapColor: '#1a1208' }); // ゆかの あな（ふつうの 時は 通れない）
def(T.C9C_HOLE_C, 'c9c_hole_c', { mapColor: '#8a7a9a' }); // あなの 上の 天じょう（さかさの 時は 歩ける）
def(T.C9C_STONE, 'c9c_stone', { solid: true, mapColor: '#5a4a6a' }); // ぶら下がる 石（さかさの 時は かべ）
def(T.C9C_STONE_LOW, 'c9c_stone_low', { mapColor: '#a8905a' }); // ぶら下がる 石の 下（ふつうの 時は 通れる）
def(T.C9C_PAD, 'c9c_pad', { anim: true, mapColor: '#d8b0ff' }); // さかさの 台（ふむと 向きが かわる）
def(T.C9C_SHAFT, 'c9c_shaft', { anim: true, mapColor: '#e8c878' }); // ふきぬけ（砂の たき。ふつうの 時は 下の 階へ）
def(T.C9C_SHAFT_UP, 'c9c_shaft_up', { anim: true, mapColor: '#c8a8f0' }); // ふきぬけ（さかさの 時。砂が 上へ のぼる。上の 階へ）
def(T.C9C_FENCE, 'c9c_fence', { solid: true, mapColor: '#8a6a3a' }); // ふきぬけの ふちの さく（2階。さかさの 人だけ とおさない）
def(T.C9C_FOUNT, 'c9c_fount', { solid: true, talkThrough: true, anim: true, mapColor: '#6ac8f0' }); // 回復の いずみ（3階）
def(T.C9C_TABLET, 'c9c_tablet', { solid: true, talkThrough: true, mapColor: '#c8b078' }); // わらべ歌の 石の 板（3階）
// 第3部 第1章 第4幕「星のはかば」（第93回 A班。ふたごの道・星のはかば・ピラミッドの 岸の ひびきの とびら）
def(T.C9D_ROCK, 'c9d_rock', { solid: true, mapColor: '#1a1626' }); // ふたごの道の 岩かべ
def(T.C9D_FLOOR, 'c9d_floor', { mapColor: '#3a3450' }); // ふたごの道の ゆか
def(T.C9D_CHASM, 'c9d_chasm', { solid: true, mapColor: '#04030a' }); // 深い 谷（左右の 道の 間。橋が かかる 所も）
def(T.C9D_BRIDGE, 'c9d_bridge', { mapColor: '#8a6a9a' }); // 光の 橋（ひびきの石が 2つ 同時に 鳴ると かかる。かかった まま）
def(T.C9D_ECHO, 'c9d_echo', { solid: true, talkThrough: true, mapColor: '#9ad8ff' }); // ひびきの石（しらべると 鳴らせる）
def(T.C9D_LAMP, 'c9d_lamp', { solid: true, mapColor: '#c8a05a' }); // 道の ランプ（向こうの 道の 石が 鳴ると しばらく 光る）
def(T.C9D_MOSS, 'c9d_moss', { mapColor: '#2e4a40' }); // 光る こけ（ふむと 40歩 光る。第2幕と 同じ）
def(T.C9D_DOOR, 'c9d_door', { solid: true, mapColor: '#6a6a8a' }); // ひびきの とびら（ピラミッドの 岸の 岩かべ）
def(T.C9D_DOOR_OPEN, 'c9d_door_open', { mapColor: '#2a2440' }); // 開いた ひびきの とびら（ふたごの道へ）
def(T.C9D_GRAVE, 'c9d_grave', { mapColor: '#3a3e5a' }); // 星のはかばの 地面（しずかな 灰色の 砂）
def(T.C9D_HOLLOW, 'c9d_hollow', { solid: true, talkThrough: true, mapColor: '#8a8a9a' }); // 小さな くぼみと ねむる 星（灰色の 石）
def(T.C9D_HOLLOW_BIG, 'c9d_hollow_big', { solid: true, talkThrough: true, mapColor: '#0e0c1a' }); // いちばん 大きな くぼみ（中は から）
def(T.C9D_GRAVE_ROCK, 'c9d_grave_rock', { solid: true, mapColor: '#22223a' }); // はかばの まわりの 岩
def(T.C9D_TABLET, 'c9d_tablet', { solid: true, talkThrough: true, mapColor: '#9a96a8' }); // 古い 石の 文字
// 第3部 第2章 第1幕「赤と緑」（第94回 A班。炎の山の 下の 古い 道・大地の下の 根の国・今の マップに フラグで 出る 物）
def(T.C10A_ROAD, 'c10a_road', { mapColor: '#6a5048' }); // 古い 道の 石だたみ（昔の 人が 作った 道）
def(T.C10A_WALL, 'c10a_wall', { solid: true, mapColor: '#2a1612' }); // 古い 道の 岩かべ
def(T.C10A_GLOW, 'c10a_glow', { solid: true, anim: true, light: true, mapColor: '#a8341a' }); // 下の 方で 赤く 光る 溶岩（遠い。通れない）
def(T.C10A_VINEWALL, 'c10a_vinewall', { solid: true, talkThrough: true, mapColor: '#4a5a3a' }); // つるの からまった かべ（緑の 音で ひらく。おまけの 部屋）
def(T.C10A_VINEWALL_OPEN, 'c10a_vinewall_open', { mapColor: '#3a4a2e' }); // ひらいた つるの かべ
def(T.C10A_ORB, 'c10a_orb', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#ff5a2a' }); // 赤い 光の 玉（熱の 間）
def(T.C10A_GROUND, 'c10a_ground', { mapColor: '#215248' }); // 根の国の 地面（こけと 落ち葉）
def(T.C10A_ROOTWALL, 'c10a_rootwall', { solid: true, mapColor: '#4a3020' }); // 大きな 根の かべ
def(T.C10A_GAP, 'c10a_gap', { solid: true, mapColor: '#0e1a10' }); // 深い 谷（大きな 葉が のびると 橋）
def(T.C10A_CLIFF, 'c10a_cliff', { solid: true, mapColor: '#6a4a2a' }); // 高い 段の がけ（つるが のびると はしご）
def(T.C10A_BUD, 'c10a_bud', { solid: true, talkThrough: true, anim: true, mapColor: '#c8a0e8' }); // 音の つぼみ（星の音さで さく）
def(T.C10A_BUD_OPEN, 'c10a_bud_open', { solid: true, talkThrough: true, mapColor: '#e8a0d0' }); // さいた 音の つぼみ
def(T.C10A_VINE, 'c10a_vine', { mapColor: '#6ab04a' }); // のびた つる（がけを のぼる はしご）
def(T.C10A_LEAF, 'c10a_leaf', { mapColor: '#7ac85a' }); // のびた 大きな 葉（谷を わたる 橋）
def(T.C10A_SPROUT, 'c10a_sprout', { mapColor: '#5a8a3a' }); // きのこの め（まだ 小さい）
def(T.C10A_SHROOM, 'c10a_shroom', { mapColor: '#e06a5a' }); // のびた きのこ（ふむと 高い 所へ はねる）
def(T.C10A_LOOKOUT, 'c10a_lookout', { solid: true, talkThrough: true, mapColor: '#c8a878' }); // 見はらし台（しらべると 遠くまで 見える）
def(T.C10A_TREE, 'c10a_tree', { solid: true, mapColor: '#5a3a22' }); // 根の国の まん中の 大木の みき
def(T.C10A_HOLLOW, 'c10a_hollow', { mapColor: '#1a0e08' }); // 大木の うろ（通れる）
def(T.C10A_ICEBUD, 'c10a_icebud', { solid: true, talkThrough: true, mapColor: '#9ad8f0' }); // こおった つぼみ（赤の 音で 火の 花が さく。おまけ）
def(T.C10A_FIREBLOOM, 'c10a_firebloom', { anim: true, mapColor: '#ff8a3a' }); // さいた 火の 花（通れる）
def(T.C10A_HANGROOT, 'c10a_hangroot', { solid: true, talkThrough: true, mapColor: '#7a5a3a' }); // 天じょうから たれ下がる 大きな 根（大地の下の 西の がけ）
def(T.C10A_STUMP, 'c10a_stump', { mapColor: '#8a6a42' }); // 切りかぶの 近道（ささやきの森の ひらけた 所）
def(T.C10A_SPORE, 'c10a_spore', { mapColor: '#2e6c5c' }); // 光る 胞子の 草（根の国の 地面）
def(T.C10A_ROOT_H, 'c10a_root_h', { mapColor: '#4a3020' }); // 地面を はう 太い 根（よこ。上を 歩ける）
def(T.C10A_ROOT_V, 'c10a_root_v', { mapColor: '#4a3020' }); // 地面を はう 太い 根（たて。上を 歩ける）
// 第3部 第2章 第2幕「青と白」（第95回 A班）
// 青: 水鏡の うら（c10bRaft … 水の 上は いかだ。水の 高さで かわる すがたは maps/c10b.js の c10bCell）
def(T.C10B_WALL, 'c10b_wall', { solid: true, mapColor: '#1a3048' }); // 青い 石の かべ
def(T.C10B_FLOOR0, 'c10b_floor0', { mapColor: '#6a7a78' }); // 湖の 底（水が ぬけた 低い 所。ぬれた 石）
def(T.C10B_FLOOR1, 'c10b_floor1', { mapColor: '#7a96a8' }); // 中の 段（青い 石だたみ）
def(T.C10B_FLOOR2, 'c10b_floor2', { mapColor: '#a8c0cc' }); // 高い 岸（白っぽい 石）
def(T.C10B_CLIFF, 'c10b_cliff', { solid: true, mapColor: '#3a5068' }); // 高い 所の ふちの がけ（下からは 上れない）
def(T.C10B_WATER, 'c10b_water', { anim: true, c10bRaft: true, mapColor: '#2a7ac0' }); // 水（いかだで 進む）
def(T.C10B_RAMP, 'c10b_ramp', { mapColor: '#8aa0b0' }); // 坂（いつでも 上り下り できる）
def(T.C10B_DIVE, 'c10b_dive', { mapColor: '#c8e0f0' }); // 飛びこめる ふち（下が 水の 時だけ）
def(T.C10B_BELL, 'c10b_bell', { solid: true, talkThrough: true, light: true, mapColor: '#e0c060' }); // 音の 鐘（星の音で 水の 高さが かわる）
def(T.C10B_FLOW_E, 'c10b_flow_e', { flow: [1, 0], anim: true, c10bRaft: true, mapColor: '#3a9ad8' }); // 流れる 水路（東へ。中の 時だけ）
def(T.C10B_FLOW_W, 'c10b_flow_w', { flow: [-1, 0], anim: true, c10bRaft: true, mapColor: '#3a9ad8' }); // 流れる 水路（西へ。中の 時だけ）
def(T.C10B_TRENCH, 'c10b_trench', { solid: true, mapColor: '#14202c' }); // 水路の 穴（水が ない・天じょうまで 水の 時は 通れない）
def(T.C10B_KEYSTONE, 'c10b_keystone', { solid: true, talkThrough: true, light: true, mapColor: '#6ae0ff' }); // かぎの 石（湖の 底）
def(T.C10B_DOOR, 'c10b_door', { solid: true, talkThrough: true, mapColor: '#3a6a9a' }); // おくへの とびら（かぎの 石で 開く）
def(T.C10B_WHIRL, 'c10b_whirl', { solid: true, anim: true, talkThrough: true, mapColor: '#1a5a9a' }); // うず（白の 音で こおる。おまけ）
def(T.C10B_ICEBRIDGE, 'c10b_icebridge', { mapColor: '#d0f0ff' }); // こおった うずの 橋
def(T.C10B_ORB, 'c10b_orb', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#3a8aff' }); // 青い 光の 玉（かれた 間）
def(T.C10B_SAND, 'c10b_sand', { mapColor: '#c8b080' }); // かれた 間の ゆか（水が 砂に なった）
def(T.C10B_SPRING, 'c10b_spring', { anim: true, light: true, mapColor: '#6ac0ff' }); // わき水（水鏡の 広間への 近道）
// 白: 白銀の湖の 氷の 下（こっそり）
def(T.C10B_ICEFLOOR, 'c10b_icefloor', { mapColor: '#9ab8d0' }); // 氷の 下の ゆか（すべらない）
def(T.C10B_ICEWALL, 'c10b_icewall', { solid: true, mapColor: '#4a6a90' }); // 氷の かべ
def(T.C10B_SLIDE, 'c10b_slide', { slide: true, mapColor: '#c8e8ff' }); // すべる 氷（見はりの 目の 前を 一気に ぬけられる）
def(T.C10B_SNOWPILE, 'c10b_snowpile', { mapColor: '#f4f8ff' }); // 雪の 山（中に 入ると 見はりに 見えない）
def(T.C10B_THIN, 'c10b_thin', { mapColor: '#b0d0e8' }); // うすい 氷（ふむと 大きな 音）
def(T.C10B_PILLAR, 'c10b_pillar', { solid: true, mapColor: '#6a9ac8' }); // 氷の 柱（見はりの フクロウが とまる・かげに かくれる）
def(T.C10B_MELTWALL, 'c10b_meltwall', { solid: true, talkThrough: true, mapColor: '#8ac8f0' }); // 青の 音で とける 氷の かべ（おまけ）
def(T.C10B_MOONFLOOR, 'c10b_moonfloor', { mapColor: '#b8c8e0' }); // 月の 間の ゆか（月の 光）
def(T.C10B_LIGHTSTAIRS, 'c10b_lightstairs', { light: true, anim: true, mapColor: '#d8f0ff' }); // 夜の 湖の 光の 階段（氷の 下へ）
def(T.C10B_ICESTAIRS, 'c10b_icestairs', { mapColor: '#c0e8ff' }); // 岸への 氷の 階段（月の 間へ）
def(T.C10B_DEEP, 'c10b_deep', { anim: true, c10bRaft: true, mapColor: '#1a5aa0' }); // ふかい 水（いかだで 進む）
// 第3部 第2章 第3幕「紫と、うばわれた音」（第97回 A班）
// 空の 小島（下は 雲の 海 T.CLOUD_SEA。小島の ふちは かべと 同じで 落ちない）
def(T.C10C_ISLE, 'c10c_isle', { mapColor: '#9ac87a' }); // 空の 小島の 地面
def(T.C10C_BRIDGE_R, 'c10c_bridge_r', { anim: true, light: true, mapColor: '#ff7a7a' }); // 光の 橋（赤・レ）
def(T.C10C_BRIDGE_Y, 'c10c_bridge_y', { anim: true, light: true, mapColor: '#ffe070' }); // 光の 橋（黄・ミ）
def(T.C10C_BRIDGE_G, 'c10c_bridge_g', { anim: true, light: true, mapColor: '#7ae08a' }); // 光の 橋（緑・ファ）
def(T.C10C_BRIDGE_B, 'c10c_bridge_b', { anim: true, light: true, mapColor: '#7ab8ff' }); // 光の 橋（青・ソ）
def(T.C10C_BRIDGE_W, 'c10c_bridge_w', { anim: true, light: true, mapColor: '#f4f8ff' }); // 光の 橋（白・ラ）
def(T.C10C_STONE, 'c10c_stone', { solid: true, talkThrough: true, light: true, mapColor: '#c8b8e8' }); // 橋の 石（星の音を 鳴らすと 光の 橋）
def(T.C10C_RUIN, 'c10c_ruin', { mapColor: '#b8b0c8' }); // うかぶ いせきの 石だたみ
def(T.C10C_RUINWALL, 'c10c_ruinwall', { solid: true, mapColor: '#6a6080' }); // くずれた 柱
def(T.C10C_FLOAT, 'c10c_float', { solid: true, mapColor: '#8a80a8' }); // うき石（かざり）
def(T.C10C_ORB, 'c10c_orb', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#a86ae0' }); // 紫の 光の 玉
def(T.C10C_VORTEX, 'c10c_vortex', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#c8a8ff' }); // 光の うず（しらべると 竜が 乗せて くれる）
// 少年の とりで（ベルトの 工場）
def(T.C10C_FWALL, 'c10c_fwall', { solid: true, mapColor: '#2a2438' }); // とりでの かべ
def(T.C10C_FFLOOR, 'c10c_ffloor', { mapColor: '#5a5468' }); // とりでの ゆか（鉄の 板）
def(T.C10C_BELT_RN, 'c10c_belt_rn', { flow: [0, -1], anim: true, c10cBelt: 'red', mapColor: '#8a4a4a' }); // 流れる ベルト（赤の しるし・北へ）
def(T.C10C_BELT_RE, 'c10c_belt_re', { flow: [1, 0], anim: true, c10cBelt: 'red', mapColor: '#8a4a4a' }); // （東へ）
def(T.C10C_BELT_RS, 'c10c_belt_rs', { flow: [0, 1], anim: true, c10cBelt: 'red', mapColor: '#8a4a4a' }); // （南へ）
def(T.C10C_BELT_RW, 'c10c_belt_rw', { flow: [-1, 0], anim: true, c10cBelt: 'red', mapColor: '#8a4a4a' }); // （西へ）
def(T.C10C_BELT_BN, 'c10c_belt_bn', { flow: [0, -1], anim: true, c10cBelt: 'blue', mapColor: '#4a5a8a' }); // 流れる ベルト（青の しるし・北へ）
def(T.C10C_BELT_BE, 'c10c_belt_be', { flow: [1, 0], anim: true, c10cBelt: 'blue', mapColor: '#4a5a8a' }); // （東へ）
def(T.C10C_BELT_BS, 'c10c_belt_bs', { flow: [0, 1], anim: true, c10cBelt: 'blue', mapColor: '#4a5a8a' }); // （南へ）
def(T.C10C_BELT_BW, 'c10c_belt_bw', { flow: [-1, 0], anim: true, c10cBelt: 'blue', mapColor: '#4a5a8a' }); // （西へ）
def(T.C10C_LEVER_R, 'c10c_lever_r', { solid: true, talkThrough: true, mapColor: '#d05a4a' }); // 赤の レバー
def(T.C10C_LEVER_R_ON, 'c10c_lever_r_on', { solid: true, talkThrough: true, mapColor: '#d05a4a' }); // 赤の レバー（引いた）
def(T.C10C_LEVER_B, 'c10c_lever_b', { solid: true, talkThrough: true, mapColor: '#4a7ad0' }); // 青の レバー
def(T.C10C_LEVER_B_ON, 'c10c_lever_b_on', { solid: true, talkThrough: true, mapColor: '#4a7ad0' }); // 青の レバー（引いた）
def(T.C10C_CRATES, 'c10c_crates', { solid: true, mapColor: '#8a6a4a' }); // 星の かけらの 箱の 山
def(T.C10C_PUSHER, 'c10c_pusher', { anim: true, c10cPush: true, mapColor: '#b08a5a' }); // おし出される 箱（ふれると 1マス もどされる だけ）
def(T.C10C_JARS, 'c10c_jars', { solid: true, light: true, mapColor: '#8a7ab8' }); // 光の びんの たな（少年の 間）
def(T.C10C_HALL, 'c10c_hall', { mapColor: '#3a3050' }); // 少年の 間の ゆか
def(T.C10C_BACKDOOR, 'c10c_backdoor', { mapColor: '#4a3a2a' }); // とりでの うら口（大地の下の 東の はし）
def(T.C10C_PORTAL, 'c10c_portal', { anim: true, light: true, mapColor: '#d0b0ff' }); // 光の 出口（少年の 間 → うら口）
// 第3部 第2章 第4幕「金の音と、星の橋」（第99回 A班。maps/c10d*.js・render/tiles-c10d.js。下の 雲の 海は 第5章の T.CLOUD_SEA）
def(T.C10D_STEP, 'c10d_step', { anim: true, light: true, mapColor: '#e8e0b0' }); // 星の 階段の 段（光の 板）
def(T.C10D_LANDING, 'c10d_landing', { light: true, mapColor: '#c8c0e0' }); // おどり場（星の 石の ゆか）
def(T.C10D_GATE, 'c10d_gate', { solid: true, talkThrough: true, light: true, mapColor: '#d8c060' }); // 門（番人に 勝つと 開く）
def(T.C10D_GATE_OPEN, 'c10d_gate_open', { light: true, mapColor: '#f0e0a0' }); // 開いた 門（開いた まま）
def(T.C10D_WELL, 'c10d_well', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#9ad8ff' }); // 星の いずみ（3つの めぐみから 1つ）
def(T.C10D_WELL_DRY, 'c10d_well_dry', { solid: true, talkThrough: true, mapColor: '#8a88a8' }); // えらんだ あとの 星の いずみ（しずか）
def(T.C10D_SUMMIT, 'c10d_summit', { light: true, mapColor: '#d8d0f0' }); // いただきの ゆか
def(T.C10D_ORB, 'c10d_orb', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#ffd84a' }); // 金色の 光の 玉
def(T.C10D_STARROCK, 'c10d_starrock', { solid: true, light: true, mapColor: '#a8a0d0' }); // いただきの ふちの 光る 石
def(T.C10D_GOLD, 'c10d_gold', { anim: true, light: true, mapColor: '#ffd84a' }); // 金色に 光る 星の ゆか（星の塔 1階 ⇔ てっぺん）
def(T.C10D_SKYSTAIR, 'c10d_skystair', { anim: true, light: true, mapColor: '#fff0a0' }); // 空へ のびる 光の 階段（てっぺん → 星の 階段）
def(T.C10D_PORTAL, 'c10d_portal', { anim: true, light: true, mapColor: '#ffe8a0' }); // 光の 出口（いただき → 星の塔の てっぺん）
// 第3部 第3章 第1幕「星の船と、星座の島」（第100回 A班。maps/c11a*.js・render/tiles-c11a.js）
// 星の海: 船で すすむ（sail）。星の 流れ（flow。のると 止まる 所まで 運ばれる）・あさせ（星の すな。通れない）・雲（通れない）
def(T.C11A_SEA, 'c11a_sea', { solid: true, sail: true, anim: true, mapColor: '#2a3478' }); // 星の海（しずかな 海）
def(T.C11A_CUR_N, 'c11a_cur_n', { solid: true, sail: true, flow: [0, -1], anim: true, mapColor: '#5a70d0' }); // 星の 流れ（北へ）
def(T.C11A_CUR_E, 'c11a_cur_e', { solid: true, sail: true, flow: [1, 0], anim: true, mapColor: '#5a70d0' }); // 星の 流れ（東へ）
def(T.C11A_CUR_S, 'c11a_cur_s', { solid: true, sail: true, flow: [0, 1], anim: true, mapColor: '#5a70d0' }); // 星の 流れ（南へ）
def(T.C11A_CUR_W, 'c11a_cur_w', { solid: true, sail: true, flow: [-1, 0], anim: true, mapColor: '#5a70d0' }); // 星の 流れ（西へ）
def(T.C11A_SHOAL, 'c11a_shoal', { solid: true, anim: true, mapColor: '#c8c0e8' }); // あさせ（星の すな。船では 通れない）
def(T.C11A_CLOUD, 'c11a_cloud', { solid: true, anim: true, mapColor: '#9aa4d0' }); // 雲（星の海の 下の 雲。すき間に 小さな 地上）
def(T.C11A_ISLE, 'c11a_isle', { solid: true, mapColor: '#6a6aa0' }); // 島（星の海から 見た 島の 岩）
def(T.C11A_PIER, 'c11a_pier', { mapColor: '#c8a070' }); // はとば（ふむと 島へ）
def(T.C11A_BRIDGE, 'c11a_bridge', { anim: true, light: true, mapColor: '#fff0a0' }); // 光の 橋の 先（ふむと 星見の丘へ）
def(T.C11A_GATE, 'c11a_gate', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#e8d890' }); // 星座の門（とじて いる）
def(T.C11A_GATE_OPEN, 'c11a_gate_open', { solid: true, sail: true, anim: true, light: true, mapColor: '#fff4c0' }); // 開いた 星座の門（むこうは まだ 星の きり）
def(T.C11A_GATEROCK, 'c11a_gaterock', { solid: true, light: true, mapColor: '#7a74b0' }); // 門の 岩（星の 柱）
def(T.C11A_MIST, 'c11a_mist', { solid: true, anim: true, mapColor: '#b8b8d8' }); // 星の きり（門の むこう。この 幕では 通れない）
// 星座の 島・とまり木の島: 地面・星の 草・ふち・空（星座の 線は 空の 上）・星（ひとふで書きの 星。ここだけ 立てる）
def(T.C11A_GROUND, 'c11a_ground', { mapColor: '#8a86b8' }); // 島の 地面（うかぶ 岩）
def(T.C11A_GRASS, 'c11a_grass', { mapColor: '#6a9a9a' }); // 星の 草
def(T.C11A_RIM, 'c11a_rim', { solid: true, mapColor: '#4a4878' }); // 島の ふち（岩の かべ）
def(T.C11A_SKY, 'c11a_sky', { solid: true, anim: true, mapColor: '#141a44' }); // 空（通れない。星座の 線は この 上）
def(T.C11A_STAR, 'c11a_star', { anim: true, light: true, mapColor: '#fff0a0' }); // 星座の 星（うかぶ 星の 石）
def(T.C11A_LIGHT, 'c11a_light', { solid: true, talkThrough: true, mapColor: '#8a88a8' }); // 島の 明かり（まだ ともって いない）
def(T.C11A_LIGHT_ON, 'c11a_light_on', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#ffe070' }); // ともった 島の 明かり
def(T.C11A_DOCK, 'c11a_dock', { mapColor: '#b88a5a' }); // 船着き場（ふむと 星の海へ）
def(T.C11A_TREE, 'c11a_tree', { solid: true, mapColor: '#4a7a8a' }); // 星の 木
def(T.C11A_TABLET, 'c11a_tablet', { solid: true, talkThrough: true, mapColor: '#9a98c0' }); // 石ぶみ（島の きまり）
def(T.C11A_HUT, 'c11a_hut', { solid: true, mapColor: '#7a6a9a' }); // とまり木の島の 小さな 家
def(T.C11A_SPRING, 'c11a_spring', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#9ad8ff' }); // いのりの いずみ（教会の かわり）
def(T.C11A_PATH, 'c11a_path', { mapColor: '#a8a0c8' }); // とまり木の島の 道
// 灯台島（風の海）: レンズが ゆかに うつした 星座（光の ゆか。通れない）と その 星
def(T.C11A_LENS, 'c11a_lens', { solid: true, anim: true, light: true, mapColor: '#9ab8e8' }); // うつった 星座の 光の ゆか
def(T.C11A_LENS_STAR, 'c11a_lens_star', { anim: true, light: true, mapColor: '#fff0a0' }); // うつった 星座の 星（立てる）
// 第3部 第3章 第2幕「月の都と、名前のランプ」（第102回 A班。maps/c11b*.js・render/tiles-c11b.js）
// 月の都: おもて（明るい 白と 銀。水路は 通れない）と うら（暗くて あたたかい 明かり。がらくたは 通れない）。同じ 形の 町が 2まい
def(T.C11B_F_PAVE, 'c11b_f_pave', { mapColor: '#e8e4f8' }); // おもての 石だたみ
def(T.C11B_F_WALL, 'c11b_f_wall', { solid: true, mapColor: '#a8a4c8' }); // おもての 白い かべ
def(T.C11B_F_HOUSE, 'c11b_f_house', { solid: true, mapColor: '#c8c0e8' }); // おもての 家
def(T.C11B_F_CANAL, 'c11b_f_canal', { solid: true, anim: true, mapColor: '#7ab0e8' }); // おもての 水路（通れない。うらは 道）
def(T.C11B_B_PAVE, 'c11b_b_pave', { mapColor: '#6a5048' }); // うらの 石だたみ
def(T.C11B_B_WALL, 'c11b_b_wall', { solid: true, mapColor: '#2a2028' }); // うらの かべ
def(T.C11B_B_HOUSE, 'c11b_b_house', { solid: true, mapColor: '#4a3438' }); // うらの 小屋
def(T.C11B_B_RUBBLE, 'c11b_b_rubble', { solid: true, mapColor: '#3a2c28' }); // うらの がらくた（通れない。おもては 道）
def(T.C11B_DOOR, 'c11b_door', { anim: true, light: true, mapColor: '#ffe890' }); // 月かげの 戸（乗って A で、同じ 場所の もう 片方へ）
def(T.C11B_SCALEGATE, 'c11b_scalegate', { solid: true, talkThrough: true, light: true, mapColor: '#f0e0a0' }); // はかりの門（とじて いる）
def(T.C11B_LAMPRACK, 'c11b_lamprack', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#fff0a0' }); // 名前の ランプの 台
def(T.C11B_LAMPHOOK, 'c11b_lamphook', { solid: true, talkThrough: true, mapColor: '#b8b0d0' }); // ランプの ない かぎ
def(T.C11B_FOUNT, 'c11b_fount', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#a8d8ff' }); // おもての 月の いずみ（回復）
def(T.C11B_LANTERNWELL, 'c11b_lanternwell', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#ffb060' }); // うらの ともしびの 井戸（回復）
def(T.C11B_DOCK, 'c11b_dock', { mapColor: '#c8b0e0' }); // 都の はとば（ふむと 星の海へ）
def(T.C11B_TOWERDOOR, 'c11b_towerdoor', { anim: true, light: true, mapColor: '#fff8d0' }); // 名前の 塔の 入口
// 名前の 塔: おもて（白い 石）・うら（暗い 石）。光の ゆか（おもて）→ うらの 同じ 場所の とびら。ランプ（おもて）→ うらの かげの 橋
def(T.C11B_T_FLOOR_F, 'c11b_t_floor_f', { mapColor: '#d8d4f0' }); // 塔の ゆか（おもて）
def(T.C11B_T_WALL_F, 'c11b_t_wall_f', { solid: true, mapColor: '#8a86b8' }); // 塔の かべ（おもて）
def(T.C11B_T_FLOOR_B, 'c11b_t_floor_b', { mapColor: '#5a4458' }); // 塔の ゆか（うら）
def(T.C11B_T_WALL_B, 'c11b_t_wall_b', { solid: true, mapColor: '#221822' }); // 塔の かべ（うら）
def(T.C11B_LIGHTFLOOR, 'c11b_lightfloor', { anim: true, light: true, mapColor: '#b8e0ff' }); // 月の 光の ゆか（まだ ふんで いない）
def(T.C11B_LIGHTFLOOR_ON, 'c11b_lightfloor_on', { anim: true, light: true, mapColor: '#fff8c0' }); // ふんだ 光の ゆか
def(T.C11B_SHUTDOOR, 'c11b_shutdoor', { solid: true, mapColor: '#3a2a3a' }); // うらの とじた とびら
def(T.C11B_OPENDOOR, 'c11b_opendoor', { light: true, mapColor: '#ffd890' }); // うらの 開いた とびら
def(T.C11B_LAMP_A, 'c11b_lamp_a', { solid: true, talkThrough: true, mapColor: '#6a7ab8' }); // 青い ランプ（消えて いる）
def(T.C11B_LAMP_A_ON, 'c11b_lamp_a_on', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#8ad0ff' }); // ともった 青い ランプ
def(T.C11B_LAMP_B, 'c11b_lamp_b', { solid: true, talkThrough: true, mapColor: '#a88a5a' }); // 金の ランプ（消えて いる）
def(T.C11B_LAMP_B_ON, 'c11b_lamp_b_on', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#ffd860' }); // ともった 金の ランプ
def(T.C11B_CHASM, 'c11b_chasm', { solid: true, anim: true, mapColor: '#0a060e' }); // うらの かげの 谷（通れない）
def(T.C11B_SHADOWBRIDGE, 'c11b_shadowbridge', { anim: true, mapColor: '#8a6a9a' }); // かげの 橋
def(T.C11B_SHELF, 'c11b_shelf', { solid: true, talkThrough: true, mapColor: '#7a6a5a' }); // 消された ランプの たな
def(T.C11B_TERRACE, 'c11b_terrace', { light: true, mapColor: '#e0dcf8' }); // 塔の 上の テラス
def(T.C11B_RAIL, 'c11b_rail', { solid: true, mapColor: '#b8b4d8' }); // テラスの 手すり（空の 上）
def(T.C11B_MOONROCK, 'c11b_moonrock', { solid: true, light: true, mapColor: '#f0e0a0' }); // 星の海から 見た 月の都（三日月の 岩と 白い 塔）
def(T.C11B_B_LANTERN, 'c11b_b_lantern', { solid: true, anim: true, light: true, mapColor: '#ffa050' }); // うらの ちょうちん
def(T.C11B_F_FLOWER, 'c11b_f_flower', { solid: true, mapColor: '#d8c8f0' }); // おもての 花だん
def(T.C11B_T_STAIRS_F, 'c11b_t_stairs_f', { light: true, mapColor: '#ffffff' }); // 塔の 階段（おもて）
def(T.C11B_T_STAIRS_B, 'c11b_t_stairs_b', { light: true, mapColor: '#c89a70' }); // 塔の 階段（うら）

// 第3部 第3章 第3幕「はかりの回ろうと、ふたつの光」（第103回 A班。maps/c11c*.js・render/tiles-c11c.js）
// ・かげの 台（4色）: 立って A で アルゴルが 来る。同じ 色の 光の さくを、まわりの 輪の 中だけ 食べる
// ・光の さく（4色。とおれない）は とびら（gates）で 食べられた さく（とおれる）に かわる。スピカの 光の 橋は みぞの 上に かかる
def(T.C11C_FLOOR, 'c11c_floor', { mapColor: '#4a4060' }); // 回ろうの ゆか
def(T.C11C_WALL, 'c11c_wall', { solid: true, mapColor: '#1a1428' }); // 回ろうの かべ
def(T.C11C_PED_A, 'c11c_ped_a', { light: true, mapColor: '#5a8aff' }); // かげの 台（青）
def(T.C11C_PED_B, 'c11c_ped_b', { light: true, mapColor: '#5ad870' }); // かげの 台（緑）
def(T.C11C_PED_C, 'c11c_ped_c', { light: true, mapColor: '#ff6a6a' }); // かげの 台（赤）
def(T.C11C_PED_D, 'c11c_ped_d', { light: true, mapColor: '#ffd84a' }); // かげの 台（黄）
def(T.C11C_FENCE_A, 'c11c_fence_a', { solid: true, anim: true, light: true, mapColor: '#9ab8ff' }); // 光の さく（青）
def(T.C11C_FENCE_B, 'c11c_fence_b', { solid: true, anim: true, light: true, mapColor: '#9af0a8' }); // 光の さく（緑）
def(T.C11C_FENCE_C, 'c11c_fence_c', { solid: true, anim: true, light: true, mapColor: '#ffa8a8' }); // 光の さく（赤）
def(T.C11C_FENCE_D, 'c11c_fence_d', { solid: true, anim: true, light: true, mapColor: '#fff0a0' }); // 光の さく（黄）
def(T.C11C_FENCE_OFF, 'c11c_fence_off', { mapColor: '#3a3450' }); // 食べられた さく（とおれる）
def(T.C11C_GROOVE, 'c11c_groove', { solid: true, anim: true, mapColor: '#06040c' }); // 回ろうの みぞ（とおれない）
def(T.C11C_BRIDGE, 'c11c_bridge', { anim: true, light: true, mapColor: '#f0f0ff' }); // スピカの 光の 橋
def(T.C11C_LANE, 'c11c_lane', { mapColor: '#6a4a5a' }); // 見はりの カードの 通り道
def(T.C11C_STAIRS_UP, 'c11c_stairs_up', { light: true, mapColor: '#ffffff' }); // 上への 階段
def(T.C11C_STAIRS_DOWN, 'c11c_stairs_down', { mapColor: '#8a80a8' }); // 下への 階段
def(T.C11C_HALLDOOR, 'c11c_halldoor', { anim: true, light: true, mapColor: '#c8a0ff' }); // うらの 町の おくの 古い 戸（回ろうへ）
def(T.C11C_SPRING, 'c11c_spring', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#a8e0ff' }); // ひと休みの いずみ（回復）
def(T.C11C_BIGDOOR, 'c11c_bigdoor', { solid: true, talkThrough: true, light: true, mapColor: '#e8d080' }); // 王宮の 大とびら（とじて いる）
def(T.C11C_BIGDOOR_OPEN, 'c11c_bigdoor_open', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#ffffff' }); // 開いた 大とびら（まぶしい）
def(T.C11C_CARPET, 'c11c_carpet', { mapColor: '#6a5aa8' }); // 大とびらへの じゅうたん
def(T.C11C_PILLAR, 'c11c_pillar', { solid: true, mapColor: '#2a2440' }); // 柱
def(T.C11C_REST_FLOOR, 'c11c_rest_floor', { mapColor: '#6a5a50' }); // ひと休みの 部屋の ゆか
// 第104回 A班: 第3部 第3章 第4幕「かがやきの女王と、八つめの音」（王宮の 中・かがやきの 塔・玉座の 間）
def(T.C11D_FLOOR, 'c11d_floor', { mapColor: '#e8e0f0' }); // 王宮の 白い ゆか
def(T.C11D_WALL, 'c11d_wall', { solid: true, mapColor: '#3a3458' }); // 王宮の かべ
def(T.C11D_CARPET, 'c11d_carpet', { mapColor: '#c8a8e8' }); // 白と 金の じゅうたん
def(T.C11D_PILLAR, 'c11d_pillar', { solid: true, mapColor: '#8a82a8' }); // 白い 柱
def(T.C11D_STAIRS_UP, 'c11d_stairs_up', { light: true, mapColor: '#ffffff' }); // 上への 階段
def(T.C11D_STAIRS_DOWN, 'c11d_stairs_down', { mapColor: '#9a92b8' }); // 下への 階段
def(T.C11D_SCALE, 'c11d_scale', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#ffe890' }); // 光の はかり
def(T.C11D_VOID, 'c11d_void', { solid: true, anim: true, mapColor: '#0c0a24' }); // 星座の 間の 夜の ガラス（通れない。星座の 線は ここ）
def(T.C11D_STAR, 'c11d_star', { anim: true, light: true, mapColor: '#fff0a0' }); // 星座の 星（乗れる）
def(T.C11D_CONDOOR, 'c11d_condoor', { solid: true, talkThrough: true, mapColor: '#4a4878' }); // 星座の とびら（とじて いる）
def(T.C11D_CONDOOR_OPEN, 'c11d_condoor_open', { anim: true, light: true, mapColor: '#fff8c0' }); // 星座が できて 開いた とびら（上へ）
def(T.C11D_MOON_F, 'c11d_moon_f', { mapColor: '#d8dcf8' }); // 月かげの 間（おもて）の ゆか
def(T.C11D_MOON_WALL_F, 'c11d_moon_wall_f', { solid: true, mapColor: '#4a5088' }); // 月かげの 間（おもて）の かべ
def(T.C11D_MOON_B, 'c11d_moon_b', { mapColor: '#5a3a4a' }); // 月かげの 間（うら）の ゆか
def(T.C11D_MOON_WALL_B, 'c11d_moon_wall_b', { solid: true, mapColor: '#1a0c14' }); // 月かげの 間（うら）の かべ
def(T.C11D_SHADOW_FLOOR, 'c11d_shadow_floor', { mapColor: '#8a7aa8' }); // かげの 間の ゆか
def(T.C11D_SHADOW_WALL, 'c11d_shadow_wall', { solid: true, mapColor: '#2a2040' }); // かげの 間の かべ
def(T.C11D_PAD_1, 'c11d_pad_1', { light: true, mapColor: '#ff7a7a' }); // 音の 台（赤・レ）
def(T.C11D_PAD_2, 'c11d_pad_2', { light: true, mapColor: '#ffd040' }); // 音の 台（金・ド）
def(T.C11D_PAD_3, 'c11d_pad_3', { light: true, mapColor: '#fff07a' }); // 音の 台（黄・ミ）
def(T.C11D_PAD_4, 'c11d_pad_4', { light: true, mapColor: '#7ae08a' }); // 音の 台（緑・ファ）
def(T.C11D_PAD_5, 'c11d_pad_5', { light: true, mapColor: '#7ab8ff' }); // 音の 台（青・ソ）
def(T.C11D_PAD_6, 'c11d_pad_6', { light: true, mapColor: '#f4f8ff' }); // 音の 台（白・ラ）
def(T.C11D_PAD_7, 'c11d_pad_7', { light: true, mapColor: '#c890ff' }); // 音の 台（むらさき・シ）
def(T.C11D_MURAL, 'c11d_mural', { solid: true, talkThrough: true, light: true, mapColor: '#b8a8e0' }); // かべの 歌の 絵
def(T.C11D_SPRING, 'c11d_spring', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#a8e0ff' }); // 回復の いずみ
def(T.C11D_SOUNDDOOR, 'c11d_sounddoor', { solid: true, talkThrough: true, mapColor: '#6a5a98' }); // 音の とびら（とじて いる）
def(T.C11D_SOUNDDOOR_OPEN, 'c11d_sounddoor_open', { anim: true, light: true, mapColor: '#fff8e0' }); // 開いた 音の とびら
def(T.C11D_THRONE, 'c11d_throne', { solid: true, talkThrough: true, light: true, mapColor: '#ffe070' }); // 玉座
def(T.C11D_WINDOW, 'c11d_window', { solid: true, anim: true, light: true, mapColor: '#1a2a6a' }); // 星の海が 見える まど
def(T.C11D_LIFT, 'c11d_lift', { anim: true, light: true, mapColor: '#c8f0ff' }); // 光の のぼり台（4階への 近道）
def(T.C11D_HOOK_ON, 'c11d_hook_on', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#ffd890' }); // かぎに ともった 名前の ランプ
def(T.C11D_SCALEGATE_OPEN, 'c11d_scalegate_open', { solid: true, talkThrough: true, light: true, mapColor: '#fff8d0' }); // 開いた はかりの門
def(T.C11D_BRIDGE_END, 'c11d_bridge_end', { anim: true, light: true, mapColor: '#fff0ff' }); // 月の都の 星の橋の はし（ふむと 星見の丘へ）
// 第4部 第1章 第2幕（第121回 A班）: うず巻き貝の 館・海の 底・しおさいの 港の かれた 川
def(T.C12B_SHELL_FLOOR, 'c12b_shell_floor', { mapColor: '#f0c8c0' }); // うず巻き貝の 館の ゆか（真珠色の うずの もよう）
def(T.C12B_SHELL_WALL, 'c12b_shell_wall', { solid: true, mapColor: '#a8686a' }); // 館の かべ（貝の すじ）
def(T.C12B_BUBBLE, 'c12b_bubble', { solid: true, anim: true, mapColor: '#c8f0ff' }); // ふき上がる あわの 柱（通れない。穴を ふさぐと 消える）
def(T.C12B_VENT, 'c12b_vent', { solid: true, anim: true, mapColor: '#3a6a8a' }); // あわの 出る 穴（岩で ふさげる）
def(T.C12B_CORAL, 'c12b_coral', { solid: true, mapColor: '#e8706a' }); // サンゴ（海の 底の 砂の 上。かざり）
def(T.C12B_SEABED, 'c12b_seabed', { mapColor: '#c8b890' }); // 海の 底の 砂（魔女の 広間）
def(T.C12B_KELP, 'c12b_kelp', { solid: true, anim: true, mapColor: '#3a8a5a' }); // ゆれる 海草（かざり）
def(T.C12B_BUBBLE_UP, 'c12b_bubble_up', { anim: true, light: true, mapColor: '#a8e8ff' }); // 海の 上へ もどる あわの わ（ボスの あと）
def(T.C12B_DRY_RIVER, 'c12b_dry_river', { mapColor: '#a89070' }); // かれた 川の そこ（ひびわれた 土。歩ける）
def(T.C12B_THRONE, 'c12b_throne', { solid: true, talkThrough: true, mapColor: '#6a3a7a' }); // 魔女の 大きな 貝の いす
def(T.C12B_SHELL_CORAL, 'c12b_shell_coral', { solid: true, mapColor: '#e8806a' }); // 館の ゆかの サンゴ・海草（かざり）
// 第4部 第1章 第3幕（第122回 A班）: 大ダムの 中・ダムの そと・かれ川の 村の 井戸・水の 都の 城
def(T.C12C_DAM_FLOOR, 'c12c_dam_floor', { mapColor: '#8a929a' }); // ダムの 通路の ゆか（鉄の あみ）
def(T.C12C_DAM_WALL, 'c12c_dam_wall', { solid: true, mapColor: '#5a626a' }); // ダムの かべ（コンクリートと ボルト）
def(T.C12C_SHUTTER, 'c12c_shutter', { solid: true, mapColor: '#c8a040' }); // しまった シャッター（レバーで 開く）
def(T.C12C_PIPE, 'c12c_pipe', { solid: true, mapColor: '#4a8aa8' }); // 太い 水道管（かざり）
def(T.C12C_PUMP, 'c12c_pump', { solid: true, talkThrough: true, anim: true, mapColor: '#3a7a9a' }); // ポンプ（しらべられる）
def(T.C12C_PANEL, 'c12c_panel', { solid: true, talkThrough: true, anim: true, light: true, mapColor: '#3ac8a8' }); // 制御盤（ランプが 光る）
def(T.C12C_FLOODGATE, 'c12c_floodgate', { solid: true, mapColor: '#6a7a8a' }); // 大きな 水門の とびら（制御室の 北の かべ）
def(T.C12C_DAM_FACE, 'c12c_dam_face', { solid: true, mapColor: '#9aa0a8' }); // 大ダムの そとの かべ（フィールド）
def(T.C12C_DAM_DOOR, 'c12c_dam_door', { solid: true, mapColor: '#4a5a6a' }); // ダムの 点検の 戸（しまって いる）
def(T.C12C_DAM_DOOR_OPEN, 'c12c_dam_door_open', { mapColor: '#2a323a' }); // 開いた 点検の 戸（中へ 入れる）
def(T.C12C_SPILLWAY, 'c12c_spillway', { solid: true, anim: true, mapColor: '#a8d8f0' }); // ダムから 流れ落ちる 水（水門を 開けた あと）
def(T.C12C_WELL_DRY, 'c12c_well_dry', { solid: true, talkThrough: true, mapColor: '#8a7a6a' }); // からっぽの 井戸
def(T.C12C_WELL_FULL, 'c12c_well_full', { solid: true, talkThrough: true, anim: true, mapColor: '#6ac0e8' }); // 水が あふれる 井戸
def(T.C12C_THRONE, 'c12c_throne', { solid: true, talkThrough: true, mapColor: '#3a8ac8' }); // 水の 国の 玉座（青い 貝と 水の かざり）
def(T.C12C_LEVER, 'c12c_lever', { solid: true, talkThrough: true, mapColor: '#c84a3a' }); // シャッターの レバー（上がって いる）
def(T.C12C_LEVER_ON, 'c12c_lever_on', { solid: true, talkThrough: true, light: true, mapColor: '#4ac84a' }); // 引いた レバー（ランプが みどり）
// 第4部 第1章 第4幕（第123回 A班）: みなもとの 山の 洞窟・山の 入口・みなもと湖・城の 古い 部屋・都の 広場の 約束の 石
def(T.C12D_ROCK_FLOOR, 'c12d_rock_floor', { mapColor: '#6a7a88' }); // 山の 洞窟の ゆか（しめった 青い 岩）
def(T.C12D_ROCK_WALL, 'c12d_rock_wall', { solid: true, mapColor: '#3a4652' }); // 山の 洞窟の かべ
def(T.C12D_FALL, 'c12d_fall', { solid: true, anim: true, mapColor: '#a8dcf4' }); // 大きな 滝（通れない）
def(T.C12D_FALL_BACK, 'c12d_fall_back', { anim: true, mapColor: '#7a96aa' }); // 滝の 裏の 道（しぶきが かかる。歩ける）
def(T.C12D_HANDLE, 'c12d_handle', { solid: true, talkThrough: true, mapColor: '#b8782a' }); // 古い 水門の ハンドル（回すと 流れが 止まる）
def(T.C12D_HANDLE_ON, 'c12d_handle_on', { solid: true, talkThrough: true, light: true, mapColor: '#4ac8a8' }); // 回した ハンドル
def(T.C12D_STEP_STONE, 'c12d_step_stone', { mapColor: '#8aa0ae' }); // 流れが 止まって 出た 石の 道（歩ける）
def(T.C12D_CAVE_MOUTH, 'c12d_cave_mouth', { mapColor: '#2a2420' }); // みなもとの 山の 入口（フィールド。歩ける）
def(T.C12D_LAKE_LOW, 'c12d_lake_low', { mapColor: '#9a8a6a' }); // 水が へって 出た 湖の そこ（歩ける。水が もどると 湖）
def(T.C12D_MURAL, 'c12d_mural', { solid: true, talkThrough: true, mapColor: '#5a7aa8' }); // 古い かべ絵（湖と 竜）
def(T.C12D_PROMISE, 'c12d_promise', { solid: true, talkThrough: true, light: true, mapColor: '#6ac8e8' }); // 約束の 石（水の しずくの 石。場面 5 の あと）
// 第4部 第2章 第1幕（第124回 A班）: 大食料庫・実りの国 ハーベスタの まつり・ワラビ村の 畑・実りの道・森の 洞窟
def(T.C13A_STORE_FLOOR, 'c13a_store_floor', { mapColor: '#a8865a' }); // 大食料庫の ゆか（板と わら）
def(T.C13A_STORE_WALL, 'c13a_store_wall', { solid: true, mapColor: '#5a4a3a' }); // 大食料庫の かべ（石と 太い はり）
def(T.C13A_BARREL, 'c13a_barrel', { solid: true, mapColor: '#8a5a2a' }); // 食料庫の たるの 山（しらべても 何も 出ない）
def(T.C13A_JAR, 'c13a_jar', { solid: true, mapColor: '#b87a4a' }); // 食料庫の つぼ
def(T.C13A_BREAD, 'c13a_bread', { solid: true, mapColor: '#e8b860' }); // パンの 山
def(T.C13A_STALL, 'c13a_stall', { solid: true, talkThrough: true, mapColor: '#d84a3a' }); // まつりの 屋台（むこうの 人と 話せる）
def(T.C13A_STAGE, 'c13a_stage', { mapColor: '#c89a5a' }); // 料理くらべの 舞台（歩ける）
def(T.C13A_GATE_SHUT, 'c13a_gate_shut', { solid: true, mapColor: '#6a4a2a' }); // 閉じた 南の 大門（場面 5 の あと 開く）
def(T.C13A_WHEAT, 'c13a_wheat', { anim: true, mapColor: '#e8c860' }); // 麦畑（歩ける）
def(T.C13A_FIELD_DRY, 'c13a_field_dry', { mapColor: '#9a7a5a' }); // かれた 畑（歩ける。お仕事いらいの あと 実る）
def(T.C13A_FIELD_RIPE, 'c13a_field_ripe', { mapColor: '#6aa84a' }); // 実った 畑（歩ける）
def(T.C13A_FEAST, 'c13a_feast', { solid: true, mapColor: '#e89a4a' }); // ぬすんだ ごちそうの 山（森の 洞窟）
def(T.C13A_THORN, 'c13a_thorn', { solid: true, mapColor: '#3a5a2a' }); // 森の 洞窟の 入口を ふさぐ いばら（中ボスの あと 開く）
def(T.C13A_CAVE_FLOOR, 'c13a_cave_floor', { mapColor: '#6a5a42' }); // 森の 洞窟の ゆか（土と こけ）
def(T.C13A_CAVE_WALL, 'c13a_cave_wall', { solid: true, mapColor: '#3a3226' }); // 森の 洞窟の かべ（根っこ）
def(T.C13A_THRONE, 'c13a_throne', { solid: true, talkThrough: true, mapColor: '#d8a83a' }); // 実りの 玉座（麦の 穂と 果物の かざり）
// 第4部 第2章 第2幕（第125回 A班）: 伯爵の 城・灯りの都 ランプール・よいやみ村・北の 暗い 道・東の 崖・塔の 上
def(T.C13B_CASTLE_FLOOR, 'c13b_castle_floor', { mapColor: '#4a3a4a' }); // 伯爵の 城の ゆか（古い 石）
def(T.C13B_CASTLE_WALL, 'c13b_castle_wall', { solid: true, mapColor: '#2a2030' }); // 城の かべ（こけの ついた 石）
def(T.C13B_CARPET, 'c13b_carpet', { mapColor: '#7a2a3a' }); // 城の 赤い じゅうたん
def(T.C13B_PORTRAIT, 'c13b_portrait', { solid: true, talkThrough: true, mapColor: '#6a4a2a' }); // 肖像画の かかった かべ（しらべられる）
def(T.C13B_CANDLE, 'c13b_candle', { solid: true, anim: true, light: true, mapColor: '#f0c060' }); // ともった 燭台（かざり）
def(T.C13B_CANDLE_OFF, 'c13b_candle_off', { solid: true, mapColor: '#8a7a6a' }); // 火の ない 燭台（しらべると 火が つく）
def(T.C13B_CANDLE_ON, 'c13b_candle_on', { solid: true, anim: true, light: true, mapColor: '#f0c060' }); // 火を つけた 燭台
def(T.C13B_DOOR_SHUT, 'c13b_door_shut', { solid: true, mapColor: '#4a2a1a' }); // 閉じた 城の とびら（燭台・中ボスの あと 開く）
def(T.C13B_BEACON, 'c13b_beacon', { solid: true, anim: true, light: true, mapColor: '#ffe080' }); // 都の 大灯台（大きな 炎）
def(T.C13B_STREETLAMP, 'c13b_streetlamp', { solid: true, anim: true, light: true, mapColor: '#ffd060' }); // 都の 灯り（ともって いる）
def(T.C13B_LAMP_OFF, 'c13b_lamp_off', { solid: true, mapColor: '#5a5a6a' }); // 村の 小さな ランプ（消えて いる）
def(T.C13B_LAMP_ON, 'c13b_lamp_on', { solid: true, anim: true, light: true, mapColor: '#ffd060' }); // 村の 小さな ランプ（ともった）
def(T.C13B_LANTERN_OFF, 'c13b_lantern_off', { solid: true, mapColor: '#4a4a5a' }); // 村の 大きな 灯ろう（消えて いる）
def(T.C13B_LANTERN_ON, 'c13b_lantern_on', { solid: true, anim: true, light: true, mapColor: '#ffe080' }); // 村の 大きな 灯ろう（場面 6 の あと）
def(T.C13B_FOREST_GATE, 'c13b_forest_gate', { solid: true, mapColor: '#3a2a1a' }); // くらやみの森の 門（場面 3 の あと 開く）
def(T.C13B_THRONE, 'c13b_throne', { solid: true, talkThrough: true, mapColor: '#e8d070' }); // 灯りの 玉座（ランプの かざり）
def(T.C13B_SCREEN, 'c13b_screen', { solid: true, talkThrough: true, mapColor: '#f0e8d0' }); // 影絵の 幕
def(T.C13B_PARAPET, 'c13b_parapet', { solid: true, mapColor: '#3a3040' }); // 塔の 上の 胸かべ
def(T.C13B_ROOF, 'c13b_roof', { mapColor: '#5a5060' }); // 塔の 上の 屋上の 石
def(T.C13B_CASTLE_OUTER, 'c13b_castle_outer', { solid: true, mapColor: '#2a2438' }); // 外から 見た 伯爵の 城
def(T.C13B_CLIFF_TOP, 'c13b_cliff_top', { mapColor: '#a88a7a' }); // 東の 崖の 上の 岩場（朝日の 色）
// 第4部 第2章 第3幕（第126回 A班）: 西の 山道・風車の都 ウィンデル・粉ひき村・山の 上の ほこら・たつまきの 塔・塔の 上
def(T.C13C_MILL_STOP, 'c13c_mill_stop', { solid: true, mapColor: '#b89a6a' }); // 止まった 風車（風の ない 高原・村）
def(T.C13C_MILL_TURN, 'c13c_mill_turn', { solid: true, anim: true, mapColor: '#d8c08a' }); // 回る 風車（都の 中・場面 6 の あとの 村）
def(T.C13C_BIG_MILL, 'c13c_big_mill', { solid: true, anim: true, mapColor: '#e8d8a8' }); // 都の 大風車（1マス。2.5D では 大きく たてる）
def(T.C13C_FENCE, 'c13c_fence', { solid: true, mapColor: '#7a5a3a' }); // 荒れ野の さく（場面 3 の あと 開く）
def(T.C13C_WILDS, 'c13c_wilds', { mapColor: '#b8a070' }); // 荒れ野の かわいた 地面（歩ける）
def(T.C13C_TOWER_OUTER, 'c13c_tower_outer', { solid: true, mapColor: '#6a7a8a' }); // 外から 見た たつまきの 塔
def(T.C13C_THRONE, 'c13c_throne', { solid: true, talkThrough: true, mapColor: '#8ac0e0' }); // 風の 玉座（風車の 羽の かざり）
def(T.C13C_FLOUR, 'c13c_flour', { solid: true, mapColor: '#f0e8d0' }); // 粉の ふくろ
def(T.C13C_MILLSTONE, 'c13c_millstone', { solid: true, talkThrough: true, mapColor: '#8a8a8a' }); // 石うす（しらべられる）
def(T.C13C_SHRINE, 'c13c_shrine', { solid: true, talkThrough: true, mapColor: '#c8a050' }); // 山の 上の 古い ほこら
def(T.C13C_TOWER_FLOOR, 'c13c_tower_floor', { mapColor: '#9aa8b0' }); // たつまきの 塔の ゆか（白っぽい 石）
def(T.C13C_TOWER_WALL, 'c13c_tower_wall', { solid: true, mapColor: '#5a6a7a' }); // 塔の かべ
def(T.C13C_TOWER_RUG, 'c13c_tower_rug', { mapColor: '#5a8ab8' }); // 塔の 風の もようの ゆか
def(T.C13C_WINDOW, 'c13c_window', { solid: true, talkThrough: true, mapColor: '#8ac8f0' }); // 風の 窓（かべ。しらべられる）
def(T.C13C_SKY, 'c13c_sky', { solid: true, mapColor: '#bfe0f8' }); // 塔の ふきぬけ（空。入れない）
def(T.C13C_GUST, 'c13c_gust', { solid: true, anim: true, mapColor: '#d8eef8' }); // 風の ふく 足場（レバーを 引くと わたれる）
def(T.C13C_BRIDGE, 'c13c_bridge', { mapColor: '#b8905a' }); // 風の やんだ 足場（歩ける）
def(T.C13C_LEVER, 'c13c_lever', { solid: true, mapColor: '#c84a3a' }); // 風車の 羽を 止める レバー
def(T.C13C_LEVER_ON, 'c13c_lever_on', { solid: true, mapColor: '#4ab85a' }); // 引いた レバー
def(T.C13C_DOOR_SHUT, 'c13c_door_shut', { solid: true, mapColor: '#4a5a6a' }); // 閉じた 塔の とびら（中ボスの あと 開く）
def(T.C13C_PARAPET, 'c13c_parapet', { solid: true, mapColor: '#6a7a8a' }); // 塔の 上の 胸かべ
def(T.C13C_ROOF, 'c13c_roof', { mapColor: '#a8b4bc' }); // 塔の 上の 屋上の 石
// 第4部 第2章 第4幕「四つの王の約束」（第127回 A班。maps/c13d*.js・render/tiles-c13d.js）
def(T.C13D_PIER, 'c13d_pier', { mapColor: '#b8905a' }); // 湖の さん橋（木の 板。歩ける）
def(T.C13D_BOAT, 'c13d_boat', { mapColor: '#8a5a2a' }); // 小さな 船（のると 向こう岸へ。ワープ）
def(T.C13D_TOWER_OUTER, 'c13d_tower_outer', { solid: true, mapColor: '#c8c0b0' }); // 外から 見た 四つ角の 塔
def(T.C13D_MIST, 'c13d_mist', { solid: true, mapColor: '#e8e8f0' }); // からっぽの 谷の 白い きり（まだ 入れない）
def(T.C13D_VALLEY, 'c13d_valley', { mapColor: '#9a9488' }); // からっぽの 谷の 何も ない 地面（見える だけ）
def(T.C13D_FLOOR, 'c13d_floor', { mapColor: '#c8c0b0' }); // 四つ角の 塔の ゆか
def(T.C13D_WALL, 'c13d_wall', { solid: true, mapColor: '#6a6a7a' }); // 塔の かべ
def(T.C13D_PEDESTAL, 'c13d_pedestal', { solid: true, talkThrough: true, mapColor: '#a8a8b8' }); // しるしの 台（から）
def(T.C13D_PED_WATER, 'c13d_ped_water', { solid: true, talkThrough: true, mapColor: '#5aa8e8' }); // 水の しるしを のせた 台
def(T.C13D_PED_FOOD, 'c13d_ped_food', { solid: true, talkThrough: true, mapColor: '#e8b84a' }); // 実りの しるしを のせた 台
def(T.C13D_PED_LIGHT, 'c13d_ped_light', { solid: true, talkThrough: true, mapColor: '#f8e888' }); // 明かりの しるしを のせた 台
def(T.C13D_PED_WIND, 'c13d_ped_wind', { solid: true, talkThrough: true, mapColor: '#8ae0c8' }); // 風の しるしを のせた 台
def(T.C13D_STAIR_SHUT, 'c13d_stair_shut', { solid: true, mapColor: '#8a8a9a' }); // 閉じた 階段の 石（しるしを のせると 階段が 出る）
def(T.C13D_DECO_WATER, 'c13d_deco_water', { solid: true, anim: true, mapColor: '#6ab8f0' }); // 水の 思い出（小さな ふん水）
def(T.C13D_DECO_FOOD, 'c13d_deco_food', { solid: true, mapColor: '#d8a040' }); // 実りの 思い出（麦の たば・くだものの かご）
def(T.C13D_DECO_LIGHT, 'c13d_deco_light', { solid: true, anim: true, mapColor: '#f8d870' }); // 明かりの 思い出（ランプ）
def(T.C13D_DECO_WIND, 'c13d_deco_wind', { solid: true, anim: true, mapColor: '#a8d8e8' }); // 風の 思い出（小さな 風車）
def(T.C13D_DOOR_SHUT, 'c13d_door_shut', { solid: true, mapColor: '#5a5a6a' }); // 閉じた とびら（明かりの しるしで 開く）
def(T.C13D_ROUND_FLOOR, 'c13d_round_floor', { mapColor: '#d8d0c0' }); // 円い 部屋の ゆか
def(T.C13D_ROUND_WALL, 'c13d_round_wall', { solid: true, mapColor: '#7a7488' }); // 円い 部屋の かべ
def(T.C13D_TABLE, 'c13d_table', { solid: true, talkThrough: true, mapColor: '#8a5a3a' }); // 円い 話し合いの 机（2×2 の 左上）
def(T.C13D_TABLE_NE, 'c13d_table_ne', { solid: true, talkThrough: true, mapColor: '#8a5a3a' }); // 机の 右上
def(T.C13D_TABLE_SW, 'c13d_table_sw', { solid: true, talkThrough: true, mapColor: '#8a5a3a' }); // 机の 左下
def(T.C13D_TABLE_SE, 'c13d_table_se', { solid: true, talkThrough: true, mapColor: '#8a5a3a' }); // 机の 右下
def(T.C13D_WINDOW, 'c13d_window', { solid: true, talkThrough: true, mapColor: '#9ad0f0' }); // 円い 部屋の 窓（湖が 見える）
def(T.C13D_RUG, 'c13d_rug', { mapColor: '#a85a8a' }); // 四つの 色の じゅうたん
// 第4部 第3章 第1幕「霧の向こう」（第140回 C。981〜1040）
def(T.C14A_MIST, 'c14a_mist', { solid: true, mapColor: '#dfe4f0' }); // 谷の 白い 霧（通れない。え は render/fog-sea.js が マップの 形に 合わせて かく … map.fogSea）
def(T.C14A_MIST_THIN, 'c14a_mist_thin', { anim: true, mapColor: '#cfd6e2' }); // うすい 霧の 地面（歩ける。2コマ）
def(T.C14A_GRASS, 'c14a_grass', { mapColor: '#8fae7c' }); // 谷の 草（うすい みどり）
def(T.C14A_TALLGRASS, 'c14a_tallgrass', { mapColor: '#a8a870' }); // のびた 草（まいて いない 麦。歩ける）
def(T.C14A_ROAD, 'c14a_road', { mapColor: '#b8b0a0' }); // 古い 石の 道
def(T.C14A_FLOWER, 'c14a_flower', { mapColor: '#9cb884' }); // 谷の 白い 花
def(T.C14A_CLIFF, 'c14a_cliff', { solid: true, mapColor: '#7a7c84' }); // 谷の 岩の かべ
def(T.C14A_MARKER, 'c14a_marker', { solid: true, talkThrough: true, mapColor: '#9a98a0' }); // 道しるべの 石（お皿の しるし）
def(T.C14A_PED, 'c14a_ped', { solid: true, talkThrough: true, mapColor: '#a8a8b4' }); // 霧の 前の 石の 台（から）
def(T.C14A_PED_WATER, 'c14a_ped_water', { solid: true, talkThrough: true, mapColor: '#6ab8f0' }); // みなもとの水を のせた 台
def(T.C14A_PED_BREAD, 'c14a_ped_bread', { solid: true, talkThrough: true, mapColor: '#e0a85a' }); // 焼きたての 大きな パンを のせた 台
def(T.C14A_PED_LAMP, 'c14a_ped_lamp', { solid: true, talkThrough: true, anim: true, mapColor: '#f8d870' }); // 消えないランプを のせた 台（2コマ）
def(T.C14A_PED_WIND, 'c14a_ped_wind', { solid: true, talkThrough: true, anim: true, mapColor: '#8ae0c8' }); // よく回る 風車を のせた 台（2コマ）
def(T.C14A_PAVE, 'c14a_pave', { mapColor: '#dcd2bc' }); // 村の 石だたみ（きれいに はいて ある）
def(T.C14A_PAVE_MARK, 'c14a_pave_mark', { mapColor: '#dcc8a0' }); // 石だたみの もよう（四つの 国の 色）
def(T.C14A_HOUSE, 'c14a_house', { solid: true, mapColor: '#f0e6d0' }); // 空き家の かべ（白い しっくいと 木）
def(T.C14A_HOUSE_WIN, 'c14a_house_win', { solid: true, talkThrough: true, mapColor: '#c8dce8' }); // 空き家の まど（カーテン）
def(T.C14A_HOUSE_DOOR, 'c14a_house_door', { solid: true, talkThrough: true, mapColor: '#9a6a40' }); // 空き家の とびら（閉まって いる）
def(T.C14A_WOOD, 'c14a_wood', { mapColor: '#c09060' }); // 家の 中の 木の ゆか
def(T.C14A_TABLE_L, 'c14a_table_l', { solid: true, talkThrough: true, mapColor: '#f4ecdc' }); // 長い 食卓の 左はし
def(T.C14A_TABLE, 'c14a_table', { solid: true, talkThrough: true, mapColor: '#f4ecdc' }); // 長い 食卓（お皿が ならぶ。4しゅ）
def(T.C14A_TABLE_R, 'c14a_table_r', { solid: true, talkThrough: true, mapColor: '#f4ecdc' }); // 長い 食卓の 右はし
def(T.C14A_TABLE_WET, 'c14a_table_wet', { solid: true, talkThrough: true, anim: true, mapColor: '#cfe8f8' }); // 食卓の、1まいだけ ぬれた お皿（2コマ）
def(T.C14A_TABLE_SHARE, 'c14a_table_share', { solid: true, talkThrough: true, anim: true, mapColor: '#f0c878' }); // 食卓に、半分この パンと あたたかい スープ（2コマ）
def(T.C14A_BENCH, 'c14a_bench', { solid: true, talkThrough: true, mapColor: '#a87848' }); // 長い いす
def(T.C14A_PLATES, 'c14a_plates', { solid: true, talkThrough: true, mapColor: '#eef2fa' }); // つんだ お皿の 山
def(T.C14A_CUPBOARD, 'c14a_cupboard', { solid: true, talkThrough: true, mapColor: '#a87848' }); // お皿の たな
def(T.C14A_FLOWERBED, 'c14a_flowerbed', { solid: true, talkThrough: true, mapColor: '#e88aa8' }); // 手入れの された 花だん
def(T.C14A_WELL, 'c14a_well', { solid: true, talkThrough: true, mapColor: '#8a94a8' }); // 屋根の ある 井戸
def(T.C14A_LINE, 'c14a_line', { solid: true, talkThrough: true, mapColor: '#ffffff' }); // ほして ある ふきん
def(T.C14A_BIG_NW, 'c14a_big_nw', { solid: true, talkThrough: true, mapColor: '#c8c2b4' }); // 大皿の 空の 台（2×2 の 左上）
def(T.C14A_BIG_NE, 'c14a_big_ne', { solid: true, talkThrough: true, mapColor: '#c8c2b4' }); // 大皿の 台の 右上
def(T.C14A_BIG_SW, 'c14a_big_sw', { solid: true, talkThrough: true, mapColor: '#c8c2b4' }); // 大皿の 台の 左下（日付の 板）
def(T.C14A_BIG_SE, 'c14a_big_se', { solid: true, talkThrough: true, mapColor: '#c8c2b4' }); // 大皿の 台の 右下
def(T.C14A_STORE_FLOOR, 'c14a_store_floor', { mapColor: '#8a6a4a' }); // 大倉の 板の ゆか
def(T.C14A_STORE_WALL, 'c14a_store_wall', { solid: true, mapColor: '#5a4434' }); // 大倉の かべ（はしらと 板）
def(T.C14A_STORE_HOLE, 'c14a_store_hole', { solid: true, talkThrough: true, mapColor: '#3a2a20' }); // 大倉の かべの ネズミの あな
def(T.C14A_CRATE, 'c14a_crate', { solid: true, talkThrough: true, mapColor: '#b08850' }); // ふたの 開いた 空の 木箱
def(T.C14A_CRATES, 'c14a_crates', { solid: true, mapColor: '#a07840' }); // 高く つんだ 木箱
def(T.C14A_SACK, 'c14a_sack', { solid: true, talkThrough: true, mapColor: '#c8a870' }); // つぶれた 麦ぶくろ
def(T.C14A_BARREL, 'c14a_barrel', { solid: true, talkThrough: true, mapColor: '#9a6a3c' }); // 空の たる
def(T.C14A_STRAW, 'c14a_straw', { mapColor: '#b09860' }); // ちらばった わら
def(T.C14A_BEAM, 'c14a_beam', { solid: true, mapColor: '#4a3424' }); // 屋根うらの はり
def(T.C14A_ATTIC, 'c14a_attic', { mapColor: '#6a5444' }); // 屋根うらの ゆか
def(T.C14A_MOON, 'c14a_moon', { anim: true, mapColor: '#a8b4e0' }); // 屋根うらの 月明かりの ゆか（2コマ）
def(T.C14A_MOONWIN, 'c14a_moonwin', { solid: true, talkThrough: true, mapColor: '#c8d8ff' }); // 屋根うらの 丸い まど（月が 見える）
def(T.C14A_SCALE, 'c14a_scale', { solid: true, talkThrough: true, mapColor: '#9a8a6a' }); // 物を のせる 台（から）
def(T.C14A_SCALE_ON, 'c14a_scale_on', { solid: true, talkThrough: true, mapColor: '#c8a860' }); // 物を のせた 台
def(T.C14A_GATE, 'c14a_gate', { solid: true, mapColor: '#6a4a30' }); // 大倉の 閉じた とびら
// 第4部 第3章 第1幕の A班の 物（第140回 A班。絵は render/tiles-c14ax.js）
def(T.C14AX_TABLE_LAMP, 'c14ax_table_lamp', { solid: true, talkThrough: true, anim: true, mapColor: '#f8e0a0' }); // 食卓の ランプ（消えない。2コマ）
def(T.C14AX_TABLE_USED, 'c14ax_table_used', { solid: true, talkThrough: true, mapColor: '#d8c090' }); // 食べた あとの 食卓（よごれた お皿）
def(T.C14AX_TABLE_BOWL, 'c14ax_table_bowl', { solid: true, talkThrough: true, mapColor: '#d8c8a8' }); // ふた付きの おわんの 席
def(T.C14AX_POST4, 'c14ax_post4', { solid: true, talkThrough: true, mapColor: '#8a6a42' }); // 四つの 腕の 道しるべ
def(T.C14AX_SEAT, 'c14ax_seat', { solid: true, talkThrough: true, mapColor: '#b0aa9c' }); // 石の いす
def(T.C14AX_WASH, 'c14ax_wash', { solid: true, talkThrough: true, mapColor: '#8ac0d8' }); // 洗い場
def(T.C14AX_STOOL, 'c14ax_stool', { solid: true, talkThrough: true, mapColor: '#a87848' }); // 小さな ふみ台
def(T.C14AX_APRON, 'c14ax_apron', { solid: true, talkThrough: true, mapColor: '#e0c8b0' }); // エプロンの かべ
def(T.C14AX_LOOM, 'c14ax_loom', { solid: true, talkThrough: true, mapColor: '#a88860' }); // はた織り
def(T.C14AX_MIRROR, 'c14ax_mirror', { solid: true, talkThrough: true, mapColor: '#b8d8e0' }); // かがみ
def(T.C14AX_HEIGHT, 'c14ax_height', { solid: true, talkThrough: true, mapColor: '#a07848' }); // 背くらべの 柱
def(T.C14AX_TOYS, 'c14ax_toys', { solid: true, talkThrough: true, mapColor: '#d89050' }); // おもちゃ箱
def(T.C14AX_UMBRELLA, 'c14ax_umbrella', { solid: true, talkThrough: true, mapColor: '#6888b0' }); // かさ立て
def(T.C14AX_BELL, 'c14ax_bell', { solid: true, talkThrough: true, mapColor: '#d8b040' }); // 小さな かね（ごはんだよ）
def(T.C14AX_LETTERS, 'c14ax_letters', { solid: true, talkThrough: true, mapColor: '#c06048' }); // 手紙の 箱
def(T.C14AX_STORE_OUT, 'c14ax_store_out', { solid: true, mapColor: '#8a7050' }); // 外から 見た 大倉
// 第4部 第3章 第2幕（第146回 C）
def(T.C14B_TABLE_L, 'c14b_table_l', { solid: true, talkThrough: true, anim: true, mapColor: '#f0c890' }); // ごちそうで いっぱいの 長い 食卓の 左はし
def(T.C14B_TABLE, 'c14b_table', { solid: true, talkThrough: true, anim: true, mapColor: '#f0c890' }); // ごちそうで いっぱいの 長い 食卓（湯気。2コマ・8しゅ）
def(T.C14B_TABLE_R, 'c14b_table_r', { solid: true, talkThrough: true, anim: true, mapColor: '#f0c890' }); // その 右はし
def(T.C14B_EMPTY_L, 'c14b_empty_l', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 食べおわった 食卓（夕方）の 左はし
def(T.C14B_EMPTY, 'c14b_empty', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 食べおわった 食卓（からの お皿）
def(T.C14B_EMPTY_R, 'c14b_empty_r', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // その 右はし
def(T.C14B_TABLE_ONE, 'c14b_table_one', { solid: true, talkThrough: true, anim: true, mapColor: '#c8b89c' }); // 夜の 食卓に、1まいだけ ふいた お皿と 小さな ろうそく（2コマ）
def(T.C14B_DISH_NW, 'c14b_dish_nw', { solid: true, talkThrough: true, anim: true, mapColor: '#e8a850' }); // 大皿（山もりの ごちそう。2×2 の 左上）
def(T.C14B_DISH_NE, 'c14b_dish_ne', { solid: true, talkThrough: true, anim: true, mapColor: '#e8a850' }); // 大皿の 右上
def(T.C14B_DISH_SW, 'c14b_dish_sw', { solid: true, talkThrough: true, mapColor: '#e8a850' }); // 大皿の 左下
def(T.C14B_DISH_SE, 'c14b_dish_se', { solid: true, talkThrough: true, mapColor: '#e8a850' }); // 大皿の 右下
def(T.C14B_HALF_NW, 'c14b_half_nw', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 大皿（半分に へった。左上）
def(T.C14B_HALF_NE, 'c14b_half_ne', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 右上
def(T.C14B_HALF_SW, 'c14b_half_sw', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 左下
def(T.C14B_HALF_SE, 'c14b_half_se', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 右下
def(T.C14B_BARE_NW, 'c14b_bare_nw', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 大皿（からに なった。左上）
def(T.C14B_BARE_NE, 'c14b_bare_ne', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 右上
def(T.C14B_BARE_SW, 'c14b_bare_sw', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 左下
def(T.C14B_BARE_SE, 'c14b_bare_se', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 右下
def(T.C14B_FLAG_W, 'c14b_flag_w', { solid: true, talkThrough: true, anim: true, mapColor: '#4a9ae0' }); // 水の国の 旗
def(T.C14B_FLAG_B, 'c14b_flag_b', { solid: true, talkThrough: true, anim: true, mapColor: '#e0a83a' }); // 食べ物の国の 旗
def(T.C14B_FLAG_L, 'c14b_flag_l', { solid: true, talkThrough: true, anim: true, mapColor: '#f8e070' }); // 明かりの国の 旗
def(T.C14B_FLAG_I, 'c14b_flag_i', { solid: true, talkThrough: true, anim: true, mapColor: '#6ad8b8' }); // 風の国の 旗
def(T.C14B_LANTERN, 'c14b_lantern', { solid: true, talkThrough: true, mapColor: '#e85a4a' }); // 祭りの ちょうちん（昼）
def(T.C14B_LANTERN_ON, 'c14b_lantern_on', { solid: true, talkThrough: true, anim: true, mapColor: '#ffb060' }); // 祭りの ちょうちん（灯った。2コマ）
def(T.C14B_GARLAND, 'c14b_garland', { solid: true, talkThrough: true, mapColor: '#e8785a' }); // 三角の 旗を つるした ひも（はば 3マス）
def(T.C14B_STRING, 'c14b_string', { solid: true, talkThrough: true, mapColor: '#e88a5a' }); // ちょうちんを つるした ひも（昼。はば 3マス）
def(T.C14B_STRING_ON, 'c14b_string_on', { solid: true, talkThrough: true, anim: true, mapColor: '#ffc070' }); // ちょうちんを つるした ひも（灯った）
def(T.C14B_STALL_BREAD, 'c14b_stall_bread', { solid: true, talkThrough: true, mapColor: '#e0a040' }); // 祭りの 屋台（パン）
def(T.C14B_STALL_FRUIT, 'c14b_stall_fruit', { solid: true, talkThrough: true, mapColor: '#6ab84a' }); // 祭りの 屋台（くだもの）
def(T.C14B_STALL_SWEET, 'c14b_stall_sweet', { solid: true, talkThrough: true, mapColor: '#e87aa8' }); // 祭りの 屋台（あまい物）
def(T.C14B_STALL_GAME, 'c14b_stall_game', { solid: true, talkThrough: true, mapColor: '#5a8ae0' }); // 祭りの 屋台（まとあて）
def(T.C14B_DRUM, 'c14b_drum', { solid: true, talkThrough: true, mapColor: '#b8402a' }); // 祭りの 太鼓
def(T.C14B_POT, 'c14b_pot', { solid: true, talkThrough: true, anim: true, mapColor: '#4a4450' }); // 大なべ（湯気。2コマ）
def(T.C14B_CART, 'c14b_cart', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 荷物で いっぱいの 荷車
def(T.C14B_CART_W, 'c14b_cart_w', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 水の国の 空の 荷車
def(T.C14B_CART_B, 'c14b_cart_b', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 食べ物の国の 空の 荷車
def(T.C14B_CART_L, 'c14b_cart_l', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 明かりの国の 空の 荷車
def(T.C14B_CART_I, 'c14b_cart_i', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // 風の国の 空の 荷車
def(T.C14B_CRATE_FRUIT, 'c14b_crate_fruit', { solid: true, talkThrough: true, mapColor: '#c8b89c' }); // くだものと 野菜の 木箱
def(T.C14B_CONFETTI, 'c14b_confetti', { mapColor: '#e8d8c8' }); // 紙ふぶきの 落ちた 石だたみ
def(T.C14B_HOUSE_WIN, 'c14b_house_win', { solid: true, talkThrough: true, mapColor: '#e8c8b8' }); // 祭りの 家の まど（花と 小旗）
def(T.C14B_HOUSE, 'c14b_house', { solid: true, mapColor: '#f0e6d0' }); // 祭りの 家の かべ（花かざり）
def(T.C14B_SOIL, 'c14b_soil', { solid: true, talkThrough: true, mapColor: '#7a5030' }); // 豆を うえる 土（しるし）
def(T.C14B_SPROUT, 'c14b_sprout', { solid: true, talkThrough: true, mapColor: '#7ab048' }); // 豆の 芽が 出た 土
def(T.C14B_LADDER, 'c14b_ladder', { mapColor: '#5aa040' }); // 上まで のびた つる（登れる）
def(T.C14B_STALK, 'c14b_stalk', { solid: true, talkThrough: true, mapColor: '#3a7a34' }); // 豆の木の 太い 幹
def(T.C14B_LEAF, 'c14b_leaf', { mapColor: '#78c050' }); // 大きな 葉の 足場
def(T.C14B_VINE, 'c14b_vine', { mapColor: '#5aa040' }); // 太い つるの 道
def(T.C14B_SKY, 'c14b_sky', { solid: true, mapColor: '#8ac4f0' }); // 豆の木の 下の 空
def(T.C14B_STALK_NEW, 'c14b_stalk_new', { solid: true, talkThrough: true, mapColor: '#58b040' }); // のびたての 豆の木（50年前。はば 4マス。左から 2マスめに 置く）
def(T.C14B_CLOUD, 'c14b_cloud', { mapColor: '#f4f8ff' }); // 雲の 足場
def(T.C14B_H_FLOOR, 'c14b_h_floor', { mapColor: '#a87a4c' }); // 雲の上の 屋敷の ゆか（板が 大きい）
def(T.C14B_H_RUG, 'c14b_h_rug', { mapColor: '#a83a4a' }); // 屋敷の じゅうたん（大きな もよう）
def(T.C14B_H_WALL, 'c14b_h_wall', { solid: true, mapColor: '#8a7a90' }); // 屋敷の かべ
def(T.C14B_H_LEG, 'c14b_h_leg', { solid: true, talkThrough: true, mapColor: '#6a4428' }); // 大きな いすと 机の 足
def(T.C14B_H_SPOON, 'c14b_h_spoon', { solid: true, talkThrough: true, mapColor: '#d8b060' }); // 大きな さじ
def(T.C14B_H_CUP, 'c14b_h_cup', { solid: true, talkThrough: true, mapColor: '#e8eef8' }); // 大きな カップ
def(T.C14B_H_CANDLE, 'c14b_h_candle', { solid: true, talkThrough: true, anim: true, mapColor: '#ffe0a0' }); // 大きな ろうそく（2コマ）
def(T.C14B_STALK_OLD, 'c14b_stalk_old', { solid: true, talkThrough: true, mapColor: '#4a7a3a' }); // 50年 育った 豆の木（今。はば 4マス。左から 2マスめに 置く）
// 第4部 第3章 第2幕の A班の 物（第146回 A班）
def(T.C14BX_MILL, 'c14bx_mill', { solid: true, talkThrough: true, mapColor: '#c8d8d0' }); // 村の 風車（止まって いる）
def(T.C14BX_MILL_ON, 'c14bx_mill_on', { solid: true, talkThrough: true, anim: true, mapColor: '#8ae0c8' }); // 村の 風車（回って いる。4コマ）
def(T.C14BX_JUG, 'c14bx_jug', { solid: true, talkThrough: true, mapColor: '#6ab8f0' }); // 食卓の 大きな 水さし
def(T.C14BX_GATE, 'c14bx_gate', { solid: true, talkThrough: true, mapColor: '#b89a5a' }); // 雲の上の 屋敷の 門（閉まって いる）
def(T.C14BX_BLOCK, 'c14bx_block', { solid: true, talkThrough: true, mapColor: '#8a6a48' }); // 屋敷の 大きな 物の 足もと（ゆかと 同じ 絵。通れない）
def(T.C14BX_WINDOW, 'c14bx_window', { solid: true, talkThrough: true, mapColor: '#c8e4ff' }); // 屋敷の 大きな 窓（下に 雲）
// 第147回: 第4部 第3章 第3幕
// 第150回: 第5部 第1章 第1幕（1301〜1360）
def(T.C15A_SAND, 'c15a_sand', { mapColor: '#f4e6c4' }); // 白い 砂
def(T.C15A_WET, 'c15a_wet', { mapColor: '#dcc99e' }); // ぬれた 砂
def(T.C15A_FOAM, 'c15a_foam', { anim: true, mapColor: '#d8f6f0' }); // 波打ちぎわ
def(T.C15A_SEA, 'c15a_sea', { solid: true, anim: true, mapColor: '#3a96c4' }); // はじまりの 海
def(T.C15A_PRINT, 'c15a_print', { mapColor: '#e8d6ac' }); // 砂の 足跡
def(T.C15A_POOL, 'c15a_pool', { mapColor: '#66d4d8' }); // 大足跡の 水たまり
def(T.C15A_POOLRIM, 'c15a_poolrim', { mapColor: '#c4ac7a' }); // 大足跡の ふち
def(T.C15A_GRASS, 'c15a_grass', { mapColor: '#86c85c' }); // 名もない 草
def(T.C15A_FLOWER, 'c15a_flower', { mapColor: '#9ad070' }); // 小さな 花の さく 草
def(T.C15A_FERN, 'c15a_fern', { solid: true, mapColor: '#3c9a5c' }); // 大きな しだ
def(T.C15A_TREE, 'c15a_tree', { solid: true, mapColor: '#1f6a50' }); // 太い 幹の 木
def(T.C15A_ROCK, 'c15a_rock', { solid: true, mapColor: '#8a8684' }); // こけの ついた 岩
def(T.C15A_CLIFF, 'c15a_cliff', { solid: true, mapColor: '#b07c4c' }); // しまの がけ
def(T.C15A_RIVER, 'c15a_river', { solid: true, anim: true, mapColor: '#48a4d2' }); // 川
def(T.C15A_STONE, 'c15a_stone', { anim: true, mapColor: '#b8b2a4' }); // 川の とび石
def(T.C15A_DRIFT, 'c15a_drift', { solid: true, talkThrough: true, mapColor: '#d8bc90' }); // 流木
def(T.C15A_SHELL, 'c15a_shell', { mapColor: '#f4ddc0' }); // 貝がらの 落ちて いる 砂
def(T.C15A_TRAIL, 'c15a_trail', { mapColor: '#caaa76' }); // ふみ分け道
def(T.C15A_TALL, 'c15a_tall', { mapColor: '#4c9a4c' }); // 背より 高い 草（歩ける）
def(T.C15A_THICK, 'c15a_thick', { solid: true, mapColor: '#2c6a44' }); // もっと 深い 草（通れない）
def(T.C15A_HILLROCK, 'c15a_hillrock', { mapColor: '#98cc78' }); // 丘の 白い 石
def(T.C15A_GPRINT, 'c15a_gprint', { mapColor: '#8e6e42' }); // 草原の 大足跡
def(T.C15A_BONE, 'c15a_bone', { solid: true, talkThrough: true, mapColor: '#f3ead0' }); // 古い 骨
def(T.C15A_BIGSHELL, 'c15a_bigshell', { solid: true, talkThrough: true, mapColor: '#7c5cae' }); // 大きな 二枚貝
def(T.C15A_SHELL2, 'c15a_shell2', { solid: true, talkThrough: true, mapColor: '#8c70bc' }); // 水の たまった 二枚貝（真珠つき）
def(T.C15A_PALM, 'c15a_palm', { solid: true, mapColor: '#2c7c5c' }); // くるりと 巻いた ヤシ
def(T.C15A_UMBRELLA, 'c15a_umbrella', { solid: true, mapColor: '#2c7c4c' }); // かさの 木
def(T.C15A_BUD, 'c15a_bud', { solid: true, talkThrough: true, mapColor: '#e07040' }); // 大きな つぼみ
def(T.C15A_REED, 'c15a_reed', { mapColor: '#a8c070' }); // 岸の 草（歩ける）
def(T.C15A_TENT_NW, 'c15a_tent_nw', { solid: true, talkThrough: true, mapColor: '#f0b060' }); // 小さな テント（2×2マス。絵は 左上の マスから）
def(T.C15A_TENT_NE, 'c15a_tent_ne', { solid: true, talkThrough: true, mapColor: '#f0b060' }); // 小さな テント
def(T.C15A_TENT_SW, 'c15a_tent_sw', { solid: true, talkThrough: true, mapColor: '#f0b060' }); // 小さな テント
def(T.C15A_TENT_SE, 'c15a_tent_se', { solid: true, talkThrough: true, mapColor: '#f0b060' }); // 小さな テント
def(T.C15A_PIT, 'c15a_pit', { solid: true, talkThrough: true, mapColor: '#8a8684' }); // 火を おこす 前の 石の わ
def(T.C15A_FIRE, 'c15a_fire', { solid: true, talkThrough: true, anim: true, mapColor: '#ff9a3c' }); // たき火
def(T.C15A_LOG, 'c15a_log', { solid: true, talkThrough: true, mapColor: '#7a5038' }); // 丸太の いす
def(T.C15A_BOARD, 'c15a_board', { solid: true, talkThrough: true, mapColor: '#d8b080' }); // 立て札
def(T.C15A_STALL, 'c15a_stall', { solid: true, talkThrough: true, mapColor: '#4aa454' }); // 葉の 屋根の 店
def(T.C15A_NEST, 'c15a_nest', { mapColor: '#d8b45c' }); // 相棒の 寝床
def(T.C15A_CRATES, 'c15a_crates', { solid: true, talkThrough: true, mapColor: '#b08860' }); // 積んだ 木箱
def(T.C15A_TENT2, 'c15a_tent2', { solid: true, talkThrough: true, mapColor: '#2c8c80' }); // 大きな テント（絵は 左上の マスから）
def(T.C15A_HUT, 'c15a_hut', { solid: true, talkThrough: true, mapColor: '#c89a64' }); // 葉の 小屋（絵は 左上の マスから）
def(T.C15A_SFLOOR, 'c15a_sfloor', { mapColor: '#f4e6da' }); // 貝の 中の 床
def(T.C15A_SWALL, 'c15a_swall', { solid: true, mapColor: '#8c5e82' }); // 貝の 中の かべ
def(T.C15A_SRAMP, 'c15a_sramp', { mapColor: '#eebfb4' }); // うずの 帯
def(T.C15A_PEARL, 'c15a_pearl', { solid: true, talkThrough: true, anim: true, mapColor: '#f0e4f4' }); // 光る 真珠
def(T.C15A_CORAL, 'c15a_coral', { solid: true, talkThrough: true, mapColor: '#f08070' }); // さんご
def(T.C15A_UPHOLE, 'c15a_uphole', { mapColor: '#fff0b8' }); // 上の 階へ
def(T.C15A_ASH, 'c15a_ash', { solid: true, talkThrough: true, mapColor: '#8a7c78' }); // たき火の あと
def(T.C15A_DRUM, 'c15a_drum', { solid: true, talkThrough: true, mapColor: '#c89058' }); // 木の 太鼓
def(T.C15A_STOP, 'c15a_stop', { mapColor: '#f9e8d6' }); // 貝の てっぺん
def(T.C15A_SKY, 'c15a_sky', { solid: true, mapColor: '#a8dcf4' }); // 貝の ふちの 外
def(T.C15A_HORN, 'c15a_horn', { solid: true, talkThrough: true, mapColor: '#e88a78' }); // 貝の 笛
def(T.C15C_MOSS, 'c15c_moss', { mapColor: '#4a9454' }); // 密林の こけの 地面
def(T.C15C_EARTH, 'c15c_earth', { mapColor: '#cfa272' }); // 村の 広場の 土
def(T.C15C_ROOTS, 'c15c_roots', { mapColor: '#b88a5c' }); // 木の 根の 道
def(T.C15C_DECK, 'c15c_deck', { mapColor: '#d8a868' }); // 木の 上の 板の 床
def(T.C15C_BRIDGE_H, 'c15c_bridge_h', { mapColor: '#c08c50' }); // つり橋（よこ）
def(T.C15C_BRIDGE_V, 'c15c_bridge_v', { mapColor: '#c08c50' }); // つり橋（たて）
def(T.C15C_CANOPY, 'c15c_canopy', { solid: true, mapColor: '#2f7250' }); // 上から 見た 木の てっぺん（木の 上の まわり）
def(T.C15C_WATER, 'c15c_water', { solid: true, anim: true, mapColor: '#4ab8b0' }); // 密林の 川
def(T.C15C_FOAMW, 'c15c_foamw', { solid: true, anim: true, mapColor: '#bff0ec' }); // 滝つぼの あわ
def(T.C15C_WETROCK, 'c15c_wetrock', { mapColor: '#8296a8' }); // 滝の うらの ぬれた 岩
def(T.C15C_CAVEWALL, 'c15c_cavewall', { solid: true, mapColor: '#485a70' }); // 滝の うらの 岩かべ
def(T.C15C_JCLIFF, 'c15c_jcliff', { solid: true, mapColor: '#6a7a58' }); // 密林の がけ
def(T.C15C_JWALL, 'c15c_jwall', { solid: true, mapColor: '#1f5a3c' }); // 木が しげった かべ
def(T.C15C_PIER, 'c15c_pier', { mapColor: '#b0a08c' }); // 入江の さんばし
def(T.C15C_FILL, 'c15c_fill', { solid: true, talkThrough: true, mapColor: '#8a6a48' }); // 大きな 物の 足もと（絵は 左上の マスから）
def(T.C15C_JTREE, 'c15c_jtree', { solid: true, mapColor: '#2a6a44' }); // 密林の 木
def(T.C15C_BROAD, 'c15c_broad', { solid: true, mapColor: '#3a8a50' }); // 大きな 葉の 草
def(T.C15C_ORCHID, 'c15c_orchid', { solid: true, mapColor: '#d878b0' }); // 密林の 花
def(T.C15C_LIANA, 'c15c_liana', { solid: true, talkThrough: true, mapColor: '#7cb444' }); // つかまって わたる つる
def(T.C15C_RIDEBUD, 'c15c_ridebud', { solid: true, talkThrough: true, mapColor: '#e88a4a' }); // 乗れる 大きな 花（つぼみ）
def(T.C15C_RIDEOPEN, 'c15c_rideopen', { solid: true, talkThrough: true, mapColor: '#ffb868' }); // 乗れる 大きな 花（ひらいた）
def(T.C15C_HOUSE1, 'c15c_house1', { solid: true, talkThrough: true, mapColor: '#58b04a' }); // 葉の 家（まるい）
def(T.C15C_HOUSE2, 'c15c_house2', { solid: true, talkThrough: true, mapColor: '#e0a040' }); // 葉の 家（木の実）
def(T.C15C_HOUSE3, 'c15c_house3', { solid: true, talkThrough: true, mapColor: '#8a7ad8' }); // 葉の 家（花）
def(T.C15C_BIGDRUM, 'c15c_bigdrum', { solid: true, talkThrough: true, mapColor: '#c8643c' }); // 大きな 太鼓
def(T.C15C_DRUMS, 'c15c_drums', { solid: true, talkThrough: true, mapColor: '#e08a4c' }); // ならんだ 太鼓
def(T.C15C_LANTERN, 'c15c_lantern', { solid: true, mapColor: '#ffd060' }); // ひょうたんの 明かり
def(T.C15C_TABLE, 'c15c_table', { solid: true, talkThrough: true, mapColor: '#c89058' }); // ごちそうの 食卓
def(T.C15C_POT, 'c15c_pot', { solid: true, talkThrough: true, anim: true, mapColor: '#e8743c' }); // 大なべ
def(T.C15C_LADDER, 'c15c_ladder', { mapColor: '#a8703c' }); // 木の 上へ のぼる はしご
def(T.C15C_POST, 'c15c_post', { solid: true, mapColor: '#a8703c' }); // なわの くい
def(T.C15C_GARDEN, 'c15c_garden', { solid: true, mapColor: '#7a9a4a' }); // 畑
def(T.C15C_SIGN, 'c15c_sign', { solid: true, talkThrough: true, mapColor: '#c89a64' }); // 合図の 絵の 立て札
def(T.C15C_BASKET, 'c15c_basket', { solid: true, mapColor: '#d8a860' }); // 木の実の かご
def(T.C15C_CAGE, 'c15c_cage', { solid: true, talkThrough: true, mapColor: '#7a6a80' }); // 船団の おり（中に 恐竜の 子）
def(T.C15C_CAGE_OPEN, 'c15c_cage_open', { solid: true, talkThrough: true, mapColor: '#a89aa8' }); // 開いた おり
def(T.C15C_BARREL, 'c15c_barrel', { solid: true, talkThrough: true, mapColor: '#a8683c' }); // たる
def(T.C15C_BARRELS, 'c15c_barrels', { solid: true, talkThrough: true, mapColor: '#a8683c' }); // つんだ たる
def(T.C15C_SCRATE, 'c15c_scrate', { solid: true, talkThrough: true, mapColor: '#b0885c' }); // 船の 荷物
def(T.C15C_SPOT, 'c15c_spot', { solid: true, mapColor: '#ffe890' }); // 見はりの 灯り
def(T.C15C_POSTER, 'c15c_poster', { solid: true, talkThrough: true, mapColor: '#d85a5a' }); // 見せ物の はり紙
def(T.C15C_ANCHOR, 'c15c_anchor', { solid: true, mapColor: '#5a6680' }); // いかり
def(T.C15C_STEP, 'c15c_step', { mapColor: '#a8a890' }); // 川の とび石
def(T.C15C_FLOWERS, 'c15c_flowers', { mapColor: '#7ab868' }); // 小さな 花の さく こけ
def(T.C15D_DUST, 'c15d_dust', { mapColor: '#dcc4a4' }); // 骨の 谷の 砂の 地面
def(T.C15D_PATH, 'c15d_path', { mapColor: '#efe0c4' }); // 骨の かけらの 道
def(T.C15D_FOSSIL, 'c15d_fossil', { mapColor: '#e4cfae' }); // 化石の うきでた 地面
def(T.C15D_SLATE, 'c15d_slate', { mapColor: '#8a80a8' }); // 谷の 奥の 青むらさきの 岩
def(T.C15D_CLIFF, 'c15d_cliff', { solid: true, mapColor: '#b08468' }); // しまの がけ
def(T.C15D_DCLIFF, 'c15d_dcliff', { solid: true, mapColor: '#5a5080' }); // 谷の 奥の がけ
def(T.C15D_SCRUB, 'c15d_scrub', { mapColor: '#c8b87c' }); // かれ草の 地面
def(T.C15D_STRAW, 'c15d_straw', { mapColor: '#c8a45c' }); // 王の 巣の 床（草と 枝）
def(T.C15D_POND, 'c15d_pond', { solid: true, anim: true, mapColor: '#6cb8d0' }); // 谷の 奥の 泉
def(T.C15D_FILL, 'c15d_fill', { solid: true, talkThrough: true, mapColor: '#c8b498' }); // 大きな 物の 足もと（絵は べつの マスから）
def(T.C15D_BONES, 'c15d_bones', { solid: true, mapColor: '#f4ead4' }); // 小さな あばら骨
def(T.C15D_VERT, 'c15d_vert', { solid: true, mapColor: '#f4ead4' }); // 背骨の 岩
def(T.C15D_FEMUR, 'c15d_femur', { solid: true, mapColor: '#f8f0dc' }); // こけの ついた 長い 骨（2マス。左の マスに）
def(T.C15D_HIDE, 'c15d_hide', { solid: true, talkThrough: true, mapColor: '#fff4dc' }); // かくれられる 大きな 骨の 板（2マス。左の マスに）
def(T.C15D_AMMON, 'c15d_ammon', { solid: true, talkThrough: true, mapColor: '#d8b088' }); // うずまきの 化石
def(T.C15D_BTREE, 'c15d_btree', { solid: true, mapColor: '#e88a7c' }); // 白い 木（赤い 葉）
def(T.C15D_BUSH, 'c15d_bush', { solid: true, mapColor: '#d8705c' }); // 赤い 葉の しげみ
def(T.C15D_ROCK, 'c15d_rock', { solid: true, mapColor: '#b8987c' }); // 岩
def(T.C15D_TUSK, 'c15d_tusk', { solid: true, mapColor: '#f8f0dc' }); // 空へ のびる 大きな 骨
def(T.C15D_GLOW, 'c15d_glow', { solid: true, mapColor: '#8ae0e8' }); // ひかる きのこ
def(T.C15D_SKULL, 'c15d_skull_rock', { solid: true, talkThrough: true, mapColor: '#f8f0dc' }); // 大きな 頭の 化石（3マス。左の マスに）
def(T.C15D_LAMP, 'c15d_lamp', { solid: true, mapColor: '#ffd070' }); // 骨の 明かり
def(T.C15D_SIGN, 'c15d_sign', { solid: true, talkThrough: true, mapColor: '#e8d8b8' }); // 足あとの 立て札
def(T.C15D_NESTRIM, 'c15d_nestrim', { solid: true, talkThrough: true, mapColor: '#a87c48' }); // 王の 巣の ふち
def(T.C16A_GRASS, 'c16a_grass', { mapColor: '#7cc860' }); // 湯けむりの 谷の 夏の 草（さかい目では、場所で だんだん 雪に かわる）
def(T.C16A_SNOW, 'c16a_snow', { mapColor: '#eaf2fa' }); // 冬の 雪（GRASS と 同じ 絵。地図の 見本の 色だけ ちがう）
def(T.C16A_FLOWER, 'c16a_flower', { mapColor: '#f0b890' }); // 小さな 花の 地面（冬へ 行くほど 氷の 花）
def(T.C16A_PATH, 'c16a_path', { mapColor: '#d8c098' }); // 道（夏は 土・冬は ふみかためた 雪）
def(T.C16A_RED, 'c16a_red', { solid: true, anim: true, mapColor: '#f08048' }); // 赤い 川（熱い 湯）
def(T.C16A_BLUE, 'c16a_blue', { solid: true, anim: true, mapColor: '#58b4e8' }); // 青い 川（冷たい 水）
def(T.C16A_MILK, 'c16a_milk', { solid: true, anim: true, mapColor: '#c8e8e4' }); // 2つの 川が まざる 所（ちょうどよい 湯の 色）
def(T.C16A_CLIFF, 'c16a_cliff', { solid: true, mapColor: '#8c7468' }); // 谷の がけ（夏は 赤い 岩と こけ・冬は 雪を かぶった 青い 岩）
def(T.C16A_DIRT, 'c16a_dirt', { mapColor: '#c49a70' }); // あたたかい 土（野営地・湯を ほる 所）
def(T.C16A_RIM, 'c16a_rim', { mapColor: '#6c5a78' }); // 星の 落ちた 穴の まわりの こげた 岩
def(T.C16A_HOLE, 'c16a_hole', { solid: true, mapColor: '#20183c' }); // 星の 落ちた 穴（絵は prints の starhole）
def(T.C16A_CFLOOR, 'c16a_cfloor', { mapColor: '#d8c4b0' }); // 湯気の 洞くつの 床（湯の 花の 段）
def(T.C16A_CWALL, 'c16a_cwall', { solid: true, mapColor: '#5c4a5c' }); // 湯気の 洞くつの かべ
def(T.C16A_CPOOL, 'c16a_cpool', { solid: true, anim: true, mapColor: '#8cdcd8' }); // 洞くつの 湯だまり
def(T.C16A_LOGS, 'c16a_logs', { mapColor: '#a87c50' }); // 川の 上の 丸太の 橋（よこ）
def(T.C16A_STEP, 'c16a_step', { mapColor: '#a8a4a0' }); // 川の とび石
def(T.C16A_FILL, 'c16a_fill', { solid: true, talkThrough: true, mapColor: '#a89c8c' }); // 大きな 物の 足もと（絵は べつの マスから）
def(T.C16A_TREE, 'c16a_tree', { solid: true, mapColor: '#4c9850' }); // 木（夏は 赤い 実・さかい目は 半分だけ 雪・冬は 雪の 木）
def(T.C16A_BUSH, 'c16a_bush', { solid: true, mapColor: '#5cac58' }); // しげみ
def(T.C16A_BLOOM, 'c16a_bloom', { mapColor: '#f08c90' }); // せの 高い 花（冬は 氷の 花）
def(T.C16A_ROCK, 'c16a_rock', { solid: true, mapColor: '#988c88' }); // 岩（冬は 雪と つらら）
def(T.C16A_VENT, 'c16a_vent', { solid: true, mapColor: '#e8dcc8' }); // 湯気の ふき出す 小さな 岩の 口
def(T.C16A_REDGEM, 'c16a_redgem', { solid: true, mapColor: '#f07850' }); // 赤い 水しょう
def(T.C16A_ICEGEM, 'c16a_icegem', { solid: true, mapColor: '#90d8f4' }); // 氷の 水しょう
def(T.C16A_WEIR_R, 'c16a_weir_r', { solid: true, talkThrough: true, mapColor: '#a86c44' }); // 赤い 川の せき（閉）
def(T.C16A_WEIR_R_ON, 'c16a_weir_r_on', { solid: true, talkThrough: true, mapColor: '#f0a060' }); // 赤い 川の せき（開）
def(T.C16A_WEIR_B, 'c16a_weir_b', { solid: true, talkThrough: true, mapColor: '#7c7890' }); // 青い 川の せき（閉）
def(T.C16A_WEIR_B_ON, 'c16a_weir_b_on', { solid: true, talkThrough: true, mapColor: '#8cc8f0' }); // 青い 川の せき（開）
def(T.C16A_TENT, 'c16a_tent', { solid: true, talkThrough: true, mapColor: '#e8a060' }); // 野営地の テント（よこ 2マス・たて 2マスの 左上に。のこりは FILL）
def(T.C16A_TOWEL, 'c16a_towel', { solid: true, talkThrough: true, mapColor: '#f4e8e0' }); // 手ぬぐいの 物ほし
def(T.C16A_OKE, 'c16a_oke', { solid: true, talkThrough: true, mapColor: '#d8a868' }); // 湯おけの 山
def(T.C16A_SIGN, 'c16a_sign', { solid: true, talkThrough: true, mapColor: '#d0a070' }); // 湯の 立て札
def(T.C16A_LAMP, 'c16a_lamp', { solid: true, mapColor: '#ffd080' }); // 湯の 明かり
def(T.C16A_STAL, 'c16a_stal', { solid: true, mapColor: '#c0a898' }); // 洞くつの 石の つらら（下から のびる）
def(T.C16A_STUMP, 'c16a_stump', { solid: true, talkThrough: true, mapColor: '#a47850' }); // 丸太の いす（冬がわは 雪の ざぶとん）
def(T.C16A_SHARD, 'c16a_shard', { solid: true, talkThrough: true, mapColor: '#d0c4f8' }); // 穴の ふちの 光る 石
def(T.C16B_GROUND, 'c16b_ground', { mapColor: '#544a60' }); // 黒い 岩の 地面
def(T.C16B_PATH, 'c16b_path', { mapColor: '#ac9486' }); // 灰の 道
def(T.C16B_GEMFLOOR, 'c16b_gemfloor', { mapColor: '#8c4a5c' }); // 赤い 水晶の かけらの 地面
def(T.C16B_HALL, 'c16b_hall', { mapColor: '#665a70' }); // 主の 広間の 床（六角の 石）
def(T.C16B_FLOWER, 'c16b_flower', { mapColor: '#a85c5c' }); // 火の 花の 地面
def(T.C16B_LAVA, 'c16b_lava', { solid: true, anim: true, mapColor: '#fc8c34' }); // よう岩の 川（地図の flow: 'x' で よこに 流れる）
def(T.C16B_CLIFF, 'c16b_cliff', { solid: true, mapColor: '#6a4e58' }); // 火の 山の がけ
def(T.C16B_WALL, 'c16b_wall', { solid: true, mapColor: '#3a3046' }); // 広間の かべ
def(T.C16B_STONE1, 'c16b_stone1', { anim: true, mapColor: '#b8d0e4' }); // とけない 氷で できた 石の 道（できたて）
def(T.C16B_STONE2, 'c16b_stone2', { anim: true, mapColor: '#908ca4' }); // 石の 道（ひび）
def(T.C16B_STONE3, 'c16b_stone3', { anim: true, mapColor: '#d07850' }); // 石の 道（くずれかけ）
def(T.C16B_GEM, 'c16b_gem', { solid: true, mapColor: '#ee4a48' }); // 大きな 赤い 水晶
def(T.C16B_GEMS, 'c16b_gems', { solid: true, mapColor: '#d84048' }); // 小さな 赤い 水晶
def(T.C16B_ROCK, 'c16b_rock', { solid: true, mapColor: '#4e445a' }); // 黒い 岩
def(T.C16B_PILLAR, 'c16b_pillar', { solid: true, mapColor: '#8c7e92' }); // 六角の 石の 柱
def(T.C16B_VENT, 'c16b_vent', { solid: true, mapColor: '#f0a050' }); // 火の 口
def(T.C16B_TREE, 'c16b_tree', { solid: true, mapColor: '#c8443c' }); // 赤い 葉の 黒い 木
def(T.C16B_LAMP, 'c16b_lamp', { solid: true, mapColor: '#6c6074' }); // 灯ろう（消えた）
def(T.C16B_LAMP_ON, 'c16b_lamp_on', { solid: true, mapColor: '#ffd070' }); // 灯ろう（ついた）
def(T.C16B_NEST, 'c16b_nest', { solid: true, talkThrough: true, mapColor: '#c88c60' }); // 火を ともす 竜の ねどこ（よこ 2マスの 左）
def(T.C16B_SIGN, 'c16b_sign', { solid: true, talkThrough: true, mapColor: '#c8a08c' }); // 立て札
def(T.C16B_FILL, 'c16b_fill', { solid: true, talkThrough: true, mapColor: '#4e445a' }); // 大きな 物の 足もと
def(T.C16B_TABLE, 'c16b_table', { solid: true, talkThrough: true, mapColor: '#a89cac' }); // 渡し台（から）
def(T.C16B_TABLE_ON, 'c16b_table_on', { solid: true, talkThrough: true, mapColor: '#bcecff' }); // 渡し台（とけない 氷）
def(T.C16B_SPOT, 'c16b_spot', { solid: true, talkThrough: true, mapColor: '#9cc4d8' }); // 氷を 置く しるしの 石
def(T.C16B_ROOT, 'c16b_root', { solid: true, talkThrough: true, mapColor: '#7c3440' }); // 火の 根の 口（とじた。よこ 3マスの まん中）
def(T.C16B_ROOT_ON, 'c16b_root_on', { mapColor: '#ffb04c' }); // 火の 根の 口（ひらいた）
def(T.C16C_SNOW, 'c16c_snow', { mapColor: '#eaf2fa' }); // 氷の 山の 雪（谷の 雪と おなじ 絵）
def(T.C16C_PATH, 'c16c_path', { mapColor: '#c2d3e6' }); // ふみかためた 道
def(T.C16C_SLIDE, 'c16c_slide', { slide: true, mapColor: '#80cef0' }); // すべる 氷
def(T.C16C_ROUGH, 'c16c_rough', { mapColor: '#d4dfea' }); // すべらない 氷（ざらざら）
def(T.C16C_FLOOR, 'c16c_floor', { mapColor: '#94b8dc' }); // 氷の 洞くつの 床
def(T.C16C_HALL, 'c16c_hall', { mapColor: '#a8c8ea' }); // 大王の 広間の 床
def(T.C16C_MELT, 'c16c_melt', { mapColor: '#9c7c68' }); // 灯りで とけた 地面
def(T.C16C_POOL, 'c16c_pool', { solid: true, anim: true, mapColor: '#4498d4' }); // とけた 水
def(T.C16C_CLIFF, 'c16c_cliff', { solid: true, mapColor: '#6a8cc0' }); // 氷の がけ
def(T.C16C_WALL, 'c16c_wall', { solid: true, mapColor: '#4c78b4' }); // 氷の 洞くつの かべ
def(T.C16C_ICE, 'c16c_ice', { solid: true, mapColor: '#b8e4fa' }); // 道を ふさぐ 氷（灯りで とける）
def(T.C16C_GEM, 'c16c_gem', { solid: true, mapColor: '#90d8f4' }); // 氷の 水しょう
def(T.C16C_TREE, 'c16c_tree', { solid: true, mapColor: '#84bcae' }); // 雪の 木
def(T.C16C_ROCK, 'c16c_rock', { solid: true, mapColor: '#88a8d0' }); // 雪の 岩
def(T.C16C_PILLAR, 'c16c_pillar', { solid: true, mapColor: '#7cb4e0' }); // 氷の 柱
def(T.C16C_SPIKE, 'c16c_spike', { solid: true, mapColor: '#a8d8f4' }); // 下から のびる つらら
def(T.C16C_DRIFT, 'c16c_drift', { solid: true, mapColor: '#ffffff' }); // 雪だまり
def(T.C16C_FOSSIL, 'c16c_fossil', { solid: true, talkThrough: true, mapColor: '#7ca4d0' }); // 氷の 中で ねむる 昔の 生き物（よこ 3マスの まん中）
def(T.C16C_SIGN, 'c16c_sign', { solid: true, talkThrough: true, mapColor: '#d8a870' }); // 立て札
def(T.C16C_FILL, 'c16c_fill', { solid: true, talkThrough: true, mapColor: '#94b8dc' }); // 大きな 物の 足もと
def(T.C16C_DOOR, 'c16c_door', { solid: true, talkThrough: true, mapColor: '#5488c4' }); // 氷の 戸（とじた。よこ 3マスの まん中）
def(T.C16C_DOOR_ON, 'c16c_door_on', { mapColor: '#c4e8fa' }); // 氷の 戸（とけた）
def(T.C16C_LAMP, 'c16c_lamp', { solid: true, talkThrough: true, mapColor: '#6080b0' }); // 氷の 灯り（消えた）
def(T.C16C_LAMP_ON, 'c16c_lamp_on', { solid: true, talkThrough: true, mapColor: '#ffd070' }); // 氷の 灯り（ついた）
def(T.C16C_WORD, 'c16c_word', { solid: true, talkThrough: true, mapColor: '#c4e8fa' }); // 息の 文字の かべ（よこ 3マスの まん中）
def(T.C16C_WORD_L, 'c16c_word_l', { solid: true, talkThrough: true, mapColor: '#c4e8fa' }); // 息の 文字（左）
def(T.C16C_WORD_R, 'c16c_word_r', { solid: true, talkThrough: true, mapColor: '#c4e8fa' }); // 息の 文字（右）
def(T.C16C_WORD_U, 'c16c_word_u', { solid: true, talkThrough: true, mapColor: '#c4e8fa' }); // 息の 文字（上）
def(T.C16C_WORD_D, 'c16c_word_d', { solid: true, talkThrough: true, mapColor: '#c4e8fa' }); // 息の 文字（下）
def(T.C16C_OVEN, 'c16c_oven', { solid: true, talkThrough: true, mapColor: '#6080b0' }); // 氷の かまど（火なし。よこ 2マスの 左）
def(T.C16C_OVEN_ON, 'c16c_oven_on', { solid: true, talkThrough: true, mapColor: '#ffb04c' }); // 氷の かまど（火あり）
def(T.C16C_TABLE, 'c16c_table', { solid: true, talkThrough: true, mapColor: '#dcf0fc' }); // 渡し台（から）
def(T.C16C_TABLE_ON, 'c16c_table_on', { solid: true, talkThrough: true, mapColor: '#ff9c5c' }); // 渡し台（消えない 火種）
def(T.C16C_ROOT, 'c16c_root', { solid: true, talkThrough: true, mapColor: '#3c68a4' }); // 氷の 根の 口（とじた。よこ 3マスの まん中）
def(T.C16C_ROOT_ON, 'c16c_root_on', { mapColor: '#a4f0ff' }); // 氷の 根の 口（ひらいた）
// 第5部 第2章 第4幕「燃える氷」（第158回）
def(T.C16D_GROUND, 'c16d_ground', { mapColor: '#414f75' }); // 森の 土
def(T.C16D_MOSS, 'c16d_moss', { mapColor: '#54bca4' }); // 光る こけ
def(T.C16D_PATH, 'c16d_path', { mapColor: '#7b74a0' }); // ふみならした 道
def(T.C16D_ROOTR, 'c16d_rootr', { mapColor: '#a86058' }); // 赤い 根の 上
def(T.C16D_ROOTB, 'c16d_rootb', { mapColor: '#6094cc' }); // 青い 根の 上
def(T.C16D_MEET, 'c16d_meet', { mapColor: '#8468a8' }); // 2色の 根が より合う 所
def(T.C16D_HALL, 'c16d_hall', { mapColor: '#645a92' }); // 心ぞうの 広間の 床
def(T.C16D_GEMFLOOR, 'c16d_gemfloor', { mapColor: '#6c6494' }); // 水晶の かけらの 地面
def(T.C16D_POOL, 'c16d_pool', { solid: true, anim: true, mapColor: '#38b8b8' }); // 光る 池（入れない）
def(T.C16D_PALE, 'c16d_pale', { mapColor: '#c0c4dc' }); // 光の 下の 白い すな
def(T.C16D_CLIFF, 'c16d_cliff', { solid: true, mapColor: '#40426c' }); // 土の がけ
def(T.C16D_WALL, 'c16d_wall', { solid: true, mapColor: '#302a54' }); // 広間の かべ
def(T.C16D_SHROOM, 'c16d_shroom', { solid: true, talkThrough: true, mapColor: '#5cc8d8' }); // 大きな 光る きのこ
def(T.C16D_SHROOMS, 'c16d_shrooms', { solid: true, talkThrough: true, mapColor: '#f09cd0' }); // 小さな きのこの むれ
def(T.C16D_FERN, 'c16d_fern', { mapColor: '#6cd8a8' }); // しだ（通れる）
def(T.C16D_BELL, 'c16d_bell', { mapColor: '#c8a4ff' }); // 光る つりがねの 花（通れる）
def(T.C16D_ROCK, 'c16d_rock', { solid: true, talkThrough: true, mapColor: '#2c3054' }); // こけの 岩
def(T.C16D_GEMR, 'c16d_gemr', { solid: true, talkThrough: true, mapColor: '#d03c4c' }); // 赤い 水晶
def(T.C16D_GEMB, 'c16d_gemb', { solid: true, talkThrough: true, mapColor: '#3c84d0' }); // 青い 水晶
def(T.C16D_TWIN, 'c16d_twin', { solid: true, talkThrough: true, mapColor: '#a070c8' }); // 赤と 青の 水晶
def(T.C16D_PILLAR, 'c16d_pillar', { solid: true, talkThrough: true, mapColor: '#88464c' }); // 2色の 根の 柱
def(T.C16D_LAMP, 'c16d_lamp', { solid: true, talkThrough: true, mapColor: '#5c5888' }); // きのこの 灯り（消えて いる）
def(T.C16D_LAMP_ON, 'c16d_lamp_on', { solid: true, talkThrough: true, mapColor: '#ffe48c' }); // きのこの 灯り（ついた）
def(T.C16D_DRUM, 'c16d_drum', { solid: true, talkThrough: true, mapColor: '#a094c8' }); // 打つ 石
def(T.C16D_DRUM_ON, 'c16d_drum_on', { solid: true, talkThrough: true, mapColor: '#fff0c8' }); // 打つ 石（ひびいて いる）
def(T.C16D_HEART1, 'c16d_heart1', { solid: true, talkThrough: true, mapColor: '#a070c8' }); // 山の 心ぞう 1 ばらばら（よこ 5マス・たて 2マス。まん中の 下の マス）
def(T.C16D_HEART2, 'c16d_heart2', { solid: true, talkThrough: true, mapColor: '#d0a0f0' }); // 山の 心ぞう 2 だんだん 合う
def(T.C16D_HEART3, 'c16d_heart3', { solid: true, talkThrough: true, mapColor: '#ffffff' }); // 山の 心ぞう 3 そろう
def(T.C16D_DOOR, 'c16d_door', { solid: true, talkThrough: true, mapColor: '#bcc4d8' }); // 光の 下の とびら（よこ 3マスの まん中）
def(T.C16D_FILL, 'c16d_fill', { solid: true, talkThrough: true, mapColor: '#414f75' }); // 大きな 物の のこりの マス
def(T.C16D_SIGN, 'c16d_sign', { solid: true, talkThrough: true, mapColor: '#b0a0c8' }); // 立て札
// 第5部 第3章 第1幕「とびらの中」（第159回）
def(T.C17A_GROUND, 'c17a_ground', { mapColor: '#857a62' }); // 鉄の 地面
def(T.C17A_MOSS, 'c17a_moss', { mapColor: '#86b060' }); // こけ
def(T.C17A_PATH, 'c17a_path', { mapColor: '#c4bc8c' }); // こけの 道
def(T.C17A_FLOOR, 'c17a_floor', { mapColor: '#a8b096' }); // 広場の 鉄の 床
def(T.C17A_PLATE, 'c17a_plate', { mapColor: '#dcecd4' }); // ふむと 鳴る 板
def(T.C17A_DENT, 'c17a_dent', { mapColor: '#8c947c' }); // 四角い へこみ
def(T.C17A_DEEP, 'c17a_deep', { mapColor: '#70786a' }); // 特に 深い へこみ
def(T.C17A_LEAVES, 'c17a_leaves', { mapColor: '#b8d4bc' }); // 落ちた 鉄の 葉（通れる）
def(T.C17A_TREE, 'c17a_tree', { solid: true, mapColor: '#a05c40' }); // 鉄の 木
def(T.C17A_TRUNK, 'c17a_trunk', { solid: true, mapColor: '#8a4c38' }); // 太い 幹
def(T.C17A_ROCK, 'c17a_rock', { solid: true, talkThrough: true, mapColor: '#7c7468' }); // 岩
def(T.C17A_WORD, 'c17a_word', { solid: true, talkThrough: true, mapColor: '#b0a48c' }); // 字の ほって ある 岩
def(T.C17A_PILE, 'c17a_pile', { solid: true, mapColor: '#9ccc6c' }); // こけの 山
def(T.C17A_WATER, 'c17a_water', { solid: true, anim: true, mapColor: '#4c9cac' }); // 割れ目の 水
def(T.C17A_CLIFF, 'c17a_cliff', { solid: true, mapColor: '#5c6c58' }); // 船の ふち
def(T.C17A_FILL, 'c17a_fill', { solid: true, talkThrough: true, mapColor: '#857a62' }); // 大きな 物の のこりの マス
def(T.C17A_GATE, 'c17a_gate', { solid: true, talkThrough: true, mapColor: '#8c9c84' }); // 部屋の 入り口（とじた。よこ3の まん中）
def(T.C17A_GATE_ON, 'c17a_gate_on', { mapColor: '#ffc878' }); // 部屋の 入り口（あいた。通れる）
def(T.C17A_WALL, 'c17a_wall', { solid: true, mapColor: '#4c4438' }); // 部屋の かべ
def(T.C17A_ROOM, 'c17a_room', { mapColor: '#b89468' }); // 部屋の 床
def(T.C17A_RUG, 'c17a_rug', { mapColor: '#8cb468' }); // こけの 敷物
def(T.C17A_LINES, 'c17a_lines', { solid: true, talkThrough: true, mapColor: '#d8c49c' }); // 線の ある かべ
def(T.C17A_STONE, 'c17a_stone', { solid: true, talkThrough: true, mapColor: '#e89c60' }); // 温かい 石
def(T.C17A_BASKET, 'c17a_basket', { solid: true, mapColor: '#a8c870' }); // こけの かご
def(T.C17A_LAMP, 'c17a_lamp', { solid: true, talkThrough: true, mapColor: '#ffc46c' }); // だいだい色の 灯り
def(T.C17A_BACK, 'c17a_back', { solid: true, talkThrough: true, mapColor: '#98a48c' }); // 奥の 戸（よこ3の まん中）
def(T.C17A_OPEN, 'c17a_open', { mapColor: '#dcdeee' }); // 開いた 大とびら（通れる。よこ3の まん中）
def(T.C17B_FLOOR, 'c17b_floor', { mapColor: '#566e76' }); // ふかふかの 床
def(T.C17B_AISLE, 'c17b_aisle', { mapColor: '#a09888' }); // 通り道
def(T.C17B_CLEAR, 'c17b_clear', { mapColor: '#7c7698' }); // 一番 奥の 敷物
def(T.C17B_CRADLE, 'c17b_cradle', { solid: true, mapColor: '#c4c8b4' }); // ゆりかご
def(T.C17B_SHELL, 'c17b_shell', { mapColor: '#a8b0bc' }); // からの かけら（通れる）
def(T.C17B_WALL, 'c17b_wall', { solid: true, mapColor: '#2c3a48' }); // かべ
def(T.C17B_RIB, 'c17b_rib', { solid: true, mapColor: '#c4baa0' }); // 船の あばら
def(T.C17B_LAMP, 'c17b_lamp', { solid: true, talkThrough: true, mapColor: '#ffc878' }); // 足もとの 灯り
def(T.C17B_DOOR, 'c17b_door', { solid: true, talkThrough: true, mapColor: '#ccd4cc' }); // 庭への 戸（よこ3の まん中）
def(T.C17B_DOOR_ON, 'c17b_door_on', { mapColor: '#9080d0' }); // 開いた 戸（通れる）
def(T.C17B_FILL, 'c17b_fill', { solid: true, talkThrough: true, mapColor: '#a09888' }); // 戸の のこりの マス
def(T.C17B_GRASS, 'c17b_grass', { mapColor: '#6a5ba2' }); // 紫の 草
def(T.C17B_WAY, 'c17b_way', { mapColor: '#b4b0c8' }); // 庭の 石の 道
def(T.C17B_FLOWER, 'c17b_flower', { mapColor: '#a494d0' }); // 小さな 花
def(T.C17B_BED, 'c17b_bed', { solid: true, talkThrough: true, mapColor: '#e0b8e0' }); // 花の かだん
def(T.C17B_TREE, 'c17b_tree', { solid: true, mapColor: '#54468c' }); // 紫の 木
def(T.C17B_SKY, 'c17b_sky', { solid: true, mapColor: '#282058' }); // うその 空
def(T.C17B_MOON, 'c17b_moon', { solid: true, talkThrough: true, mapColor: '#fff0c8' }); // うその 月
def(T.C17B_BUMP, 'c17b_bump', { solid: true, talkThrough: true, mapColor: '#7468b8' }); // へこんだ 空
def(T.C17B_SLAB, 'c17b_slab', { solid: true, talkThrough: true, mapColor: '#dcd8e6' }); // 石の 板の 絵（よこ3の まん中）
def(T.C17C_NECK, 'c17c_neck', { mapColor: '#6cbcc0' });
def(T.C17C_NECK_E, 'c17c_neck_e', { solid: true, mapColor: '#38808e' });
def(T.C17C_KING, 'c17c_king', { mapColor: '#a298d8' });
def(T.C17C_KING_E, 'c17c_king_e', { solid: true, mapColor: '#5c529a' });
def(T.C17C_DORO, 'c17c_doro', { mapColor: '#94849c' });
def(T.C17C_DORO_E, 'c17c_doro_e', { solid: true, mapColor: '#d47c58' });
def(T.C17C_MOFU, 'c17c_mofu', { mapColor: '#f6e2c4' });
def(T.C17C_MOFU_E, 'c17c_mofu_e', { solid: true, mapColor: '#c89c78' });
def(T.C17C_HAND, 'c17c_hand', { mapColor: '#a8dce0' });
def(T.C17C_HAND_E, 'c17c_hand_e', { solid: true, mapColor: '#d8a848' });
def(T.C17D_DECK, 'c17d_deck', { mapColor: '#d8b888' });
def(T.C17D_RAIL, 'c17d_rail', { solid: true, mapColor: '#8ca080' });
def(T.C17D_BED, 'c17d_bed', { solid: true, mapColor: '#f4ead0' });
// 謎解きの扉
def(T.MY_E1_FLOOR, 'my_e1_floor', { mapColor: '#74492f' }); def(T.MY_E1_RUG, 'my_e1_rug', { mapColor: '#a03040' }); def(T.MY_E1_WALL, 'my_e1_wall', { solid: true, mapColor: '#3c2a20' }); // 古い洋館
def(T.MY_E2_FLOOR, 'my_e2_floor', { mapColor: '#42606a' }); def(T.MY_E2_RUG, 'my_e2_rug', { mapColor: '#1a4450' }); def(T.MY_E2_WALL, 'my_e2_wall', { solid: true, mapColor: '#22363e' }); // 海の底の研究所
def(T.MY_E3_FLOOR, 'my_e3_floor', { mapColor: '#8a7258' }); def(T.MY_E3_RUG, 'my_e3_rug', { mapColor: '#b8883a' }); def(T.MY_E3_WALL, 'my_e3_wall', { solid: true, mapColor: '#4c3a2a' }); // 止まった時計塔
def(T.MY_E4_FLOOR, 'my_e4_floor', { mapColor: '#cba66c' }); def(T.MY_E4_RUG, 'my_e4_rug', { mapColor: '#2c5cac' }); def(T.MY_E4_WALL, 'my_e4_wall', { solid: true, mapColor: '#9c7440' }); // 王の墓
def(T.MY_E5_FLOOR, 'my_e5_floor', { mapColor: '#5e6a84' }); def(T.MY_E5_RUG, 'my_e5_rug', { mapColor: '#a4bce0' }); def(T.MY_E5_WALL, 'my_e5_wall', { solid: true, mapColor: '#2e3648' }); // 空の牢獄
def(T.MY_C1_FLOOR, 'my_c1_floor', { mapColor: '#b07c4c' }); def(T.MY_C1_RUG, 'my_c1_rug', { mapColor: '#a83a34' }); def(T.MY_C1_WALL, 'my_c1_wall', { solid: true, mapColor: '#dfeaf8' }); // 雪の山荘
def(T.MY_C2_FLOOR, 'my_c2_floor', { mapColor: '#b8885a' }); def(T.MY_C2_RUG, 'my_c2_rug', { mapColor: '#24386a' }); def(T.MY_C2_WALL, 'my_c2_wall', { solid: true, mapColor: '#ccc8bc' }); // 客船
def(T.MY_C3_FLOOR, 'my_c3_floor', { mapColor: '#5e4038' }); def(T.MY_C3_RUG, 'my_c3_rug', { mapColor: '#b42c3c' }); def(T.MY_C3_WALL, 'my_c3_wall', { solid: true, mapColor: '#34181e' }); // 劇場
def(T.MY_C4_FLOOR, 'my_c4_floor', { mapColor: '#8a8a84' }); def(T.MY_C4_RUG, 'my_c4_rug', { mapColor: '#448a88' }); def(T.MY_C4_WALL, 'my_c4_wall', { solid: true, mapColor: '#526068' }); // 灯台屋敷
def(T.MY_C5_FLOOR, 'my_c5_floor', { mapColor: '#a8a0a4' }); def(T.MY_C5_RUG, 'my_c5_rug', { mapColor: '#58297a' }); def(T.MY_C5_WALL, 'my_c5_wall', { solid: true, mapColor: '#52475e' }); // 舞踏会の城
def(T.C14C_W_BED, 'c14c_w_bed', { mapColor: '#a08668' }); // かれた 水路の 底
def(T.C14C_W_BANK, 'c14c_w_bank', { mapColor: '#9aa0a8' }); // 水路の わきの 石の 道
def(T.C14C_W_WALL, 'c14c_w_wall', { solid: true, mapColor: '#5a6272' }); // 石の かべ
def(T.C14C_W_STREAM, 'c14c_w_stream', { anim: true, mapColor: '#5aaede' }); // 浅い 流れ
def(T.C14C_W_DEEP, 'c14c_w_deep', { solid: true, anim: true, mapColor: '#2464a8' }); // 深い 水
def(T.C14C_W_GATE, 'c14c_w_gate', { solid: true, talkThrough: true, mapColor: '#7a5230' }); // 水門（閉）
def(T.C14C_W_GATE_ON, 'c14c_w_gate_on', { anim: true, mapColor: '#74c0ea' }); // 水門（開）
def(T.C14C_B_BOARD, 'c14c_b_board', { mapColor: '#7a5c48' }); // 古い 板
def(T.C14C_B_CREAK, 'c14c_b_creak', { mapColor: '#b8764e' }); // ぎしぎし 鳴る 板
def(T.C14C_B_STRAW, 'c14c_b_straw', { mapColor: '#d8b050' }); // わら
def(T.C14C_B_WALL, 'c14c_b_wall', { solid: true, mapColor: '#46363a' }); // 蔵の かべ
def(T.C14C_B_SHELF, 'c14c_b_shelf', { solid: true, talkThrough: true, mapColor: '#8a6448' }); // 空の たな
def(T.C14C_B_SACK, 'c14c_b_sack', { solid: true, talkThrough: true, mapColor: '#c8a270' }); // 麦ぶくろの 山
def(T.C14C_L_PAVE, 'c14c_l_pave', { mapColor: '#5a5a78' }); // 石だたみ
def(T.C14C_L_HOUSE, 'c14c_l_house', { solid: true, mapColor: '#383450' }); // 暗い 家
def(T.C14C_L_WIN, 'c14c_l_win', { solid: true, talkThrough: true, mapColor: '#383450' }); // 暗い 窓
def(T.C14C_L_POST, 'c14c_l_post', { solid: true, talkThrough: true, mapColor: '#4a4e64' }); // 消えた 街灯
def(T.C14C_L_POST_ON, 'c14c_l_post_on', { solid: true, talkThrough: true, mapColor: '#ffd880' }); // ともった 街灯
def(T.C14C_L_STEP, 'c14c_l_step', { solid: true, talkThrough: true, mapColor: '#6e6686' }); // 花だん
def(T.C14C_I_GRASS, 'c14c_i_grass', { mapColor: '#92c46a' }); // がけの 上の 草地
def(T.C14C_I_SKY, 'c14c_i_sky', { solid: true, mapColor: '#b4d8ec' }); // 谷の 空
def(T.C14C_I_ROCK, 'c14c_i_rock', { solid: true, mapColor: '#a89a8a' }); // つき出た 岩
def(T.C14C_I_BELL, 'c14c_i_bell', { solid: true, talkThrough: true, mapColor: '#a8e0f4' }); // 風鈴の 柱
def(T.C14C_I_BELL_ON, 'c14c_i_bell_on', { solid: true, talkThrough: true, mapColor: '#fff4b0' }); // 鳴った 風鈴
def(T.C14C_I_MILL, 'c14c_i_mill', { solid: true, talkThrough: true, mapColor: '#dcd2c8' }); // 止まった 風車
def(T.C14C_I_MILL_ON, 'c14c_i_mill_on', { solid: true, talkThrough: true, mapColor: '#ffffff' }); // 回る 風車
def(T.C14C_HATCH, 'c14c_hatch', { mapColor: '#241c2c' }); // 下へ 下りる 口
def(T.C14C_KTABLE_NW, 'c14c_ktable_nw', { solid: true, talkThrough: true, anim: true, mapColor: '#f6f1e8' }); // 四人の 王の 食卓
def(T.C14C_KTABLE_NE, 'c14c_ktable_ne', { solid: true, talkThrough: true, anim: true, mapColor: '#f6f1e8' }); // 四人の 王の 食卓
def(T.C14C_KTABLE_SW, 'c14c_ktable_sw', { solid: true, talkThrough: true, mapColor: '#f6f1e8' }); // 四人の 王の 食卓
def(T.C14C_KTABLE_SE, 'c14c_ktable_se', { solid: true, talkThrough: true, mapColor: '#f6f1e8' }); // 四人の 王の 食卓
// 第148回 第4部 第3章 第4幕「わけあう日」の 絵（谷の いちばん下・夜明けの 食卓。絵は render/tiles-c14d.js）
def(T.C14D_FLOOR, 'c14d_floor', { mapColor: '#66719a' }); // 谷の いちばん下の 石だたみ
def(T.C14D_FLOOR_MIST, 'c14d_floor_mist', { anim: true, mapColor: '#7c88b2' }); // もやの ながれる 石だたみ（8コマ）
def(T.C14D_WALL, 'c14d_wall', { solid: true, mapColor: '#3c4570' }); // 谷の いちばん下の 岩かべ
def(T.C14D_NICHE, 'c14d_niche', { solid: true, talkThrough: true, anim: true, mapColor: '#8c98c0' }); // 小さな 部屋の くぼみ（お皿 1まい。4しゅ）
def(T.C14D_NICHE_BOOK, 'c14d_niche_book', { solid: true, talkThrough: true, anim: true, mapColor: '#7a6a80' }); // 小さな 部屋の くぼみ（帳面）
def(T.C14D_STAIR, 'c14d_stair', { mapColor: '#96a3cc' }); // 霧の 底への 石の 階段
def(T.C14D_ABYSS, 'c14d_abyss', { solid: true, anim: true, mapColor: '#8c9ac8' }); // 霧の 底（おりられない。8コマ）
def(T.C14D_BIGPLATE, 'c14d_bigplate', { mapColor: '#94a0ca' }); // いちばん おくの 床（8×8マスで 1まいの 大皿の もよう。x・y が 8の 倍数の 所から 8×8に しく）
def(T.C14D_PLATE, 'c14d_plate', { solid: true, talkThrough: true, mapColor: '#c4d0e8' }); // 1年ごとの お皿（青い ふち）
def(T.C14D_PLATE_FEATHER, 'c14d_plate_feather', { solid: true, talkThrough: true, mapColor: '#c4d0e8' }); // 鳥の 羽が のった お皿
def(T.C14D_PLATE_LEAF, 'c14d_plate_leaf', { solid: true, talkThrough: true, mapColor: '#c4d0e8' }); // 風で 葉っぱが のった お皿
def(T.C14D_PLATE_LAST, 'c14d_plate_last', { solid: true, talkThrough: true, mapColor: '#ffe8b0' }); // さいごの お皿（あたたかい パン）
def(T.C14D_STACK, 'c14d_stack', { solid: true, talkThrough: true, mapColor: '#c4d0e8' }); // つみ重ねた お皿
def(T.C14D_BOOK, 'c14d_book', { solid: true, talkThrough: true, mapColor: '#a86a70' }); // 台に のった 帳面
def(T.C14D_BOOK_LAST, 'c14d_book_last', { solid: true, talkThrough: true, mapColor: '#ffd8a0' }); // さいごの 1さつ（光る）
def(T.C14D_SHELF, 'c14d_shelf', { solid: true, talkThrough: true, mapColor: '#6b4428' }); // 帳面の たな
def(T.C14D_SHELF_GAP, 'c14d_shelf_gap', { solid: true, talkThrough: true, mapColor: '#5a3a24' }); // 帳面の たな（ところどころ 空いて いる）
def(T.C14D_LAMP, 'c14d_lamp', { solid: true, talkThrough: true, mapColor: '#58628a' }); // 石の 灯ろう（消えて いる）
def(T.C14D_LAMP_ON, 'c14d_lamp_on', { solid: true, talkThrough: true, mapColor: '#ffcf70' }); // 石の 灯ろう（灯った）
def(T.C14D_CANDLES, 'c14d_candles', { solid: true, talkThrough: true, mapColor: '#ffd860' }); // ならんだ 小さな ろうそく
def(T.C14D_CHAIR, 'c14d_chair', { solid: true, talkThrough: true, mapColor: '#8a5e3a' }); // だれも すわらない 小さな いす
def(T.C14D_DESK, 'c14d_desk', { solid: true, talkThrough: true, mapColor: '#a97a4e' }); // 1人ぶんの 小さな 机
def(T.C14D_PILLAR, 'c14d_pillar', { solid: true, talkThrough: true, mapColor: '#7a86b0' }); // 石の 柱（はば 1.4マス）
def(T.C14D_GATE, 'c14d_gate', { solid: true, talkThrough: true, mapColor: '#8a96c0' }); // おくへの 石の 門（はば 3マス。まん中に 置く。うしろの 床を 2マス 空ける）
def(T.C14D_SEAT, 'c14d_seat', { solid: true, talkThrough: true, mapColor: '#e8785a' }); // わけあう日の 席（花の リボン）
def(T.C14D_TABLE_L, 'c14d_table_l', { solid: true, talkThrough: true, anim: true, mapColor: '#fff0d8' }); // わけあう日の 食卓の 左はし
def(T.C14D_TABLE, 'c14d_table', { solid: true, talkThrough: true, anim: true, mapColor: '#fff0d8' }); // わけあう日の 食卓（朝の 白い 布と 花。2コマ・8しゅ）
def(T.C14D_TABLE_R, 'c14d_table_r', { solid: true, talkThrough: true, anim: true, mapColor: '#fff0d8' }); // その 右はし
def(T.C14D_DISH_NW, 'c14d_dish_nw', { solid: true, talkThrough: true, anim: true, mapColor: '#f0b050' }); // わけあう日の 大皿（花の わと 小旗。2×2 の 左上）
def(T.C14D_DISH_NE, 'c14d_dish_ne', { solid: true, talkThrough: true, anim: true, mapColor: '#f0b050' }); // 右上
def(T.C14D_DISH_SW, 'c14d_dish_sw', { solid: true, talkThrough: true, mapColor: '#f0b050' }); // 左下
def(T.C14D_DISH_SE, 'c14d_dish_se', { solid: true, talkThrough: true, mapColor: '#f0b050' }); // 右下
def(T.C14D_ARCH, 'c14d_arch', { solid: true, talkThrough: true, mapColor: '#7cc060' }); // 花の アーチ（はば 3マス。まん中に 置く）
def(T.C14D_GARLAND, 'c14d_garland', { solid: true, talkThrough: true, mapColor: '#ffc070' }); // 花と 灯りの ひも（はば 3マス）
def(T.C14D_BALLOON, 'c14d_balloon', { solid: true, talkThrough: true, mapColor: '#f07a90' }); // ふうせん
def(T.C14D_PETAL, 'c14d_petal', { mapColor: '#f4dcc0' }); // 花びらの 落ちた 石だたみ
def(T.C14D_WELCOME, 'c14d_welcome', { solid: true, talkThrough: true, mapColor: '#e0b478' }); // ようこその 板（字は ない。お皿と ハートの 絵）
def(T.C14D_VASE, 'c14d_vase', { solid: true, talkThrough: true, mapColor: '#ff9ab8' }); // 大きな 花びん
def(T.C14D_BASIN, 'c14d_basin', { solid: true, talkThrough: true, mapColor: '#5aa8e0' }); // お皿を あらう たらい
def(T.C14D_MUSIC, 'c14d_music', { solid: true, talkThrough: true, mapColor: '#c03a28' }); // 太鼓と 笛と すず
def(T.C14DX_SIDE, 'c14dx_side', { solid: true, talkThrough: true, mapColor: '#8a96c0' }); // 門の 両わき（第148回 A役）
// 第4部 第3章 第3幕の A役の 物（第147回 A役）
def(T.C14CX_CREAK, 'c14cx_creak', { mapColor: '#b4703c' }); // ぎしぎし 鳴る 板
def(T.C14CX_STRAW, 'c14cx_straw', { mapColor: '#d8b050' }); // わら（足音が しない）
def(T.C14CX_STREAM, 'c14cx_stream', { anim: true, mapColor: '#4a94c4' }); // 浅い 流れ（歩ける。4コマ）
def(T.C14CX_BELL, 'c14cx_bell', { solid: true, mapColor: '#b8dcf4' }); // 谷の 空の 風鈴の 柱
def(T.C14CX_BELL_ON, 'c14cx_bell_on', { solid: true, anim: true, mapColor: '#ffe890' }); // 鳴った 風鈴
def(T.C14CX_ROCK, 'c14cx_rock', { solid: true, mapColor: '#8a909e' }); // 石の ゆかの 上の 岩（T.ROCK は 下が 草）
def(T.C14CX_LEDGE, 'c14cx_ledge', { solid: true, mapColor: '#5a6272' }); // 水路の 手前の ひくい 石（2.5Dで 水と 人が かくれない）
// 第5部 第1章 第1幕（第150回。絵は render/tiles-c15a.js・tiles-c15ax.js）
def(T.C15AX_TENTSPOT, 'c15ax_tentspot', { solid: true, talkThrough: true, mapColor: '#c8a070' }); // たたんだ テント
def(T.C15AX_ROPE, 'c15ax_rope', { solid: true, talkThrough: true, mapColor: '#c8a878' }); // つなと くい
def(T.C15AX_LID, 'c15ax_lid', { solid: true, talkThrough: true, mapColor: '#d8b8a8' }); // 貝の ふた
def(T.C15AX_BATH, 'c15ax_bath', { solid: true, talkThrough: true, anim: true, mapColor: '#d8b8e8' }); // 貝の おふろ
def(T.C15AX_PICTURE, 'c15ax_picture', { solid: true, talkThrough: true, mapColor: '#d8b0a8' }); // かべの 絵
def(T.C15AX_BIGDRUM, 'c15ax_bigdrum', { solid: true, talkThrough: true, mapColor: '#d8954a' }); // 大きな 太鼓
def(T.C15AX_DOWNHOLE, 'c15ax_downhole', { mapColor: '#6a5068' }); // 下への 口・外への 口
def(T.C15AX_LINE, 'c15ax_line', { solid: true, talkThrough: true, mapColor: '#f0ece0' }); // ほした 服
def(T.C15AX_BASE, 'c15ax_base', { solid: true, mapColor: '#f0e4c8' }); // 巻き貝の 下の 砂（入れない）
// 第5部 第1章 第2幕（第151回）
def(T.C15BX_HIDE, 'c15bx_hide', { mapColor: '#8fa6b8' }); // 首長の 背中の 肌（歩ける）
def(T.C15BX_HIDE_EDGE, 'c15bx_hide_edge', { solid: true, mapColor: '#64798c' }); // 背中の ふち
def(T.C15BX_MUD, 'c15bx_mud', { mapColor: '#8a6a48' }); // ぬかるみ
def(T.C15BX_FLAT, 'c15bx_flat', { mapColor: '#b8c468' }); // たおれた 草
def(T.C15B_BELOW, 'c15b_below', { solid: true, mapColor: '#5f9f4c' }); // 高い 岩の 下（下の けしきが 見える。map.far15）
def(T.C15B_RTOP, 'c15b_rtop', { mapColor: '#dcc49a' }); // 渡り鳥の 岩の 上
def(T.C15B_SPIRE, 'c15b_spire', { solid: true, mapColor: '#a07c5a' }); // 岩の 柱（上に 草と 巣）
def(T.C15B_PERCH, 'c15b_perch', { solid: true, mapColor: '#4c9a4c' }); // 小さな 木と 小鳥（首長の 背中）

export function isSolid(id) {
  return TILE_INFO[id]?.solid ?? true;
}

// 町や どうくつの ASCII マップの 文字 → タイル
export const LEGEND = {
  '.': T.GRASS, ',': T.FLOWERS, '"': T.TALLGRASS, '=': T.DIRT, 's': T.SAND, '~': T.WATER, '%': T.DEEP,
  'T': T.TREE, 'P': T.PINE, 'M': T.MOUNTAIN, 'h': T.HILL, 'R': T.ROCK, '-': T.BRIDGE_H, '|': T.BRIDGE_V,
  ':': T.STONE_PATH, ';': T.PLAZA, '#': T.WALL_STONE, 'W': T.WALL_WOOD, '_': T.FLOOR_WOOD, '+': T.FLOOR_STONE,
  'D': T.DOOR, 'C': T.COUNTER, 't': T.TABLE, 'c': T.CHAIR, 'B': T.BED, 'S': T.SHELF, 'o': T.POT, 'O': T.BARREL,
  'w': T.WELL, 'Q': T.FOUNTAIN, 'F': T.FENCE, '!': T.SIGN, 'Y': T.STATUE, 'A': T.ALTAR, 'X': T.STAR_ALTAR,
  'r': T.CARPET, 'l': T.LAMP, 'H': T.HEDGE, 'f': T.FIREPLACE, 'k': T.BOOKSHELF, 'x': T.CRATE, '*': T.TOWN_FLOWERS,
  '>': T.STAIRS_DOWN, '<': T.STAIRS_UP, 'E': T.CAVE_ENTRANCE, 'z': T.SHRINE_FLOOR, 'j': T.PIER,
  // どうくつ
  'g': T.CAVE_FLOOR, 'G': T.CAVE_WALL, 'v': T.CAVE_WATER, 'y': T.CRYSTAL, 'i': T.TORCH, 'p': T.PILLAR,
  'L': T.LOCKED_DOOR, 'u': T.RUBBLE, 'b': T.BOSS_FLOOR, 'n': T.CAVE_BRIDGE, 'U': T.RUBBLE_WALL,
  '@': T.WHIRLPOOL,
  // 第3章（雪・氷・ようがん・鉱山・神殿）
  'a': T.SNOW, 'd': T.SNOW_PATH, 'N': T.DEEP_SNOW, 'e': T.SNOW_PINE, 'K': T.SNOW_ROCK, 'I': T.ICE, 'Z': T.ICE_BLOCK,
  'V': T.LAVA, '$': T.LAVA_FLOOR, '&': T.OBSIDIAN, '1': T.RAIL, '9': T.LEVER, '/': T.PLATE, '^': T.BRAZIER,
  '(': T.HOT_SPRING, '?': T.SNOW_WALL, '{': T.FLAME_WALL, '}': T.ASH, '[': T.MINE_BEAM, ')': T.ICE_WALL,
  ']': T.DRAGON_GATE, '`': T.CHASM, '2': T.RAIL_BRIDGE, '3': T.RAIL_STOP, 'm': T.ASH_ROCK,
  '6': T.BRAZIER_LIT, '7': T.PLATE_ON, '8': T.LEVER_ON,
  // 第4章（砂の国）: 0=砂ばく J=日干しれんがの かべ q=砂岩 4=ヤシの木 5=サボテン
  '0': T.DESERT, 'J': T.ADOBE, 'q': T.SANDSTONE, '4': T.PALM, '5': T.CACTUS,
};

// extra: その マップだけの 文字（LEGEND より 先に 見る。文字が 足りない 第4章からの ダンジョン）
export function parseRows(rows, extra = null) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const tiles = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x] ?? ' ';
      tiles[y * w + x] = extra?.[ch] ?? LEGEND[ch] ?? T.VOID;
    }
  }
  return { w, h, tiles };
}
