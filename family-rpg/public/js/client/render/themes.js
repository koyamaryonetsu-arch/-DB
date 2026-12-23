// 色の かえかた（宝の洞窟の しゅるい・第3章の 氷と 火の 洞窟・第4章の 砂の 洞窟と 地下水路・洞窟の 主の 色ちがい）
// もとの ドット絵は そのままに、明るさを たもって 色だけ かえる
import { T } from '../../shared/tiles.js';
import { makeCanvas, ctxOf } from './pixel.js';
import { CANAL_CTX, CANAL_CTX_TILES } from './tiles-canal.js';
import { TEMPLE_TILES } from './tiles-temple.js';
import { LAB_TILES } from './tiles-lab.js';
import { TOWER_TILES, TOWER_THEMES } from './tiles-tower.js';
import { KUMOI_TILES, KUMOI_THEMES } from './tiles-kumoi.js';
import { MEMORY_KEEP_COLOR, MEMORY_THEMES } from './tiles-memory.js';
import { EARTH_KEEP_COLOR, EARTH_THEMES } from './tiles-earth.js';
import { CASTLE_KEEP_COLOR, CASTLE_THEMES, THEME_PARTS } from './tiles-castle.js';
import { TOP_KEEP_COLOR, TOP_THEMES } from './tiles-top.js';
import { CH6_KEEP_COLOR, CH6_THEMES } from './tiles-ch6.js';
// 第6章 Step 5: 時計塔の レバー・ドッスン・かねの たてた ものは もとの 色の まま（render/tiles-tokei.js）
import { TK_PROPS_KEEP } from './tiles-tokei.js';

// どの 部分か（ゆか・かべ・水）
const PART_OF_TILE = {
  [T.CAVE_WALL]: 'wall', [T.TORCH]: 'wall', [T.CAVE_WATER]: 'water', [T.CAVE_BRIDGE]: 'water',
};
const PART_OF_EXTRA = { cave_top: 'wall', cave_side: 'wall', stone_top: 'floor', pillar_side: 'floor', cave_plank: 'floor', dark_hole: 'none' };
// 第3章の タイル（氷・ようがん・レバー など）は 色を かえない（もとから その 場所の 色）
for (const id of [T.SNOW, T.SNOW_PATH, T.DEEP_SNOW, T.SNOW_PINE, T.SNOW_ROCK, T.ICE, T.ICE_BLOCK, T.LAVA, T.LAVA_FLOOR, T.OBSIDIAN,
  T.RAIL, T.LEVER, T.LEVER_ON, T.PLATE, T.PLATE_ON, T.BRAZIER, T.BRAZIER_LIT, T.HOT_SPRING, T.SNOW_WALL, T.FLAME_WALL, T.ASH,
  T.MINE_BEAM, T.ICE_WALL, T.DRAGON_GATE, T.CHASM, T.RAIL_BRIDGE, T.RAIL_STOP, T.ASH_ROCK]) PART_OF_TILE[id] = 'none';
for (const name of ['snow_top', 'snow_side', 'ice_top', 'ice_side', 'ash_top', 'ashrock_side', 'beam_side', 'gate_side', 'flame_side', 'snowrock_side']) PART_OF_EXTRA[name] = 'none';
// 第142回 T: 宝の地図の 階段（どの 地方でも 同じ 金色・青い 灰色）
for (const id of [T.TM_STAIRS_NEW, T.TM_STAIRS_DONE]) PART_OF_TILE[id] = 'none';
for (const name of ['tm_new_top', 'tm_new_side', 'tm_new_step', 'tm_done_top', 'tm_done_side', 'tm_done_step']) PART_OF_EXTRA[name] = 'none';
// 第4章の タイル（砂ばく・砂丘・砂岩・ヤシ・サボテン・日干しれんが・砂嵐・古井戸）も もとの 色の まま
for (const id of [T.DESERT, T.DUNE, T.SANDSTONE, T.PALM, T.CACTUS, T.ADOBE, T.SANDSTORM, T.WELL_HOLE]) PART_OF_TILE[id] = 'none';
for (const name of ['sandstone_top', 'sandstone_side', 'adobe_side', 'wall_top_adobe', 'dune_top']) PART_OF_EXTRA[name] = 'none';
// 第4章 Step 2（かれた地下水路）の タイルと 2.5D の え も もとの 色の まま
for (const id of [T.CANAL_FLOOR, T.CANAL_WALL, T.CANAL_BED, T.CANAL_WATER, T.SLUICE, T.SLUICE_OPEN, T.GRATE, T.DAM]) PART_OF_TILE[id] = 'none';
for (const name of ['canal_side', 'canal_wall_side', 'canal_wall_top', 'canal_wall_top_sun', 'dam_top', 'sluice_top', 'sluice_board', 'canal_pillar_side', 'canal_pillar_top']) PART_OF_EXTRA[name] = 'none';
// 第4章 Step 4（王家のピラミッド）の タイルと 2.5D の え も もとの 色の まま（ピラミッドの 中の 色に あわせて かいてある）
for (const id of [T.PYRAMID, T.PYR_DOOR, T.PYR_GATE, T.OBELISK_BASE, T.SUN_SHADOW, T.BTN_SUN, T.BTN_SAND, T.BTN_MOON, T.BTN_STAR,
  T.BTN_SUN_ON, T.BTN_SAND_ON, T.BTN_MOON_ON, T.BTN_STAR_ON, T.FLOW_N, T.FLOW_E, T.FLOW_S, T.FLOW_W, T.SAND_PIT,
  T.PYR_CRACK, T.PYR_SLAB, T.SARCOPHAGUS, T.PYR_ALTAR, T.PYR_GLYPH, T.SEAL_RUNE]) PART_OF_TILE[id] = 'none';
for (const name of ['pyramid_top', 'pyramid_side', 'pyr_stone_side', 'pyr_gold_side']) PART_OF_EXTRA[name] = 'none';
// じゅうたん: 砂の古城（第4章 Step 6）では 赤い まま。ほかの テーマでは ゆかと おなじ（themeRgb）
PART_OF_TILE[T.CARPET] = 'carpet';
// 第4章 Step 6 の 砂の海と 砂の うず（フィールドだけ）も もとの 色の まま
for (const id of [T.SAND_SEA, T.SAND_WHIRL]) PART_OF_TILE[id] = 'none';
// 第4章 Step 7 の 砂の底の神殿の タイル（水・鏡・ろう・水鏡・ほこら など）も もとの 色の まま（神殿の 色で かいてある）
for (const id of TEMPLE_TILES) PART_OF_TILE[id] = 'none';
// 古代の大迷宮の タイル（石だたみ・聖なる 火・転送の門 など）も もとの 色の まま
for (const id of LAB_TILES) PART_OF_TILE[id] = 'none';
// 第5章「星の塔」の タイル（星座の ゆか・上り下りの ゆか・風の 窓 など）も もとの 色の まま
for (const id of TOWER_TILES) PART_OF_TILE[id] = 'none';
// 第5章 Step 3・4 の クモイ地方・しずみゆく島の 神殿の タイルも もとの 色の まま
for (const id of KUMOI_TILES) PART_OF_TILE[id] = 'none';
// 第5章 Step 5 の 思い出の 迷宮の もや・影の 道・出口と 星読みの 里の 水しょう・遠めがねも もとの 色の まま（柱・ランプ台・かけらは 年の 色に）
for (const id of MEMORY_KEEP_COLOR) PART_OF_TILE[id] = 'none';
// 第5章 Step 6・7 の 大地の 神殿の タイルも もとの 色の まま（かべと ゆかは 階の 色に）
for (const id of EARTH_KEEP_COLOR) PART_OF_TILE[id] = 'none';
// 第5章 Step 8 の 影の城の タイル（風車・炎の 柱）も もとの 色の まま
for (const id of CASTLE_KEEP_COLOR) PART_OF_TILE[id] = 'none';
// 第5章 Step 9 の 星のない 広間の ゆかと 祭だんも もとの 色の まま（かべ・柱・かいだんは 広間の 色に）
for (const id of TOP_KEEP_COLOR) PART_OF_TILE[id] = 'none';
// 第6章 Step 1・2 の 砂時計の とびら・台・台座・止まった 泉・わらの かべ・時の ふむ石も もとの 色の まま
for (const id of CH6_KEEP_COLOR) PART_OF_TILE[id] = 'none';
// mask … 地下水路の え で かいた たいまつ・レバー・かいだん など（mask の CANAL_CTX）も 色を かえない
// 王家のピラミッドの 石の 文字ばん（かんばんの mask 4）も もとの 色の まま
// theme … その テーマだけ 色の かえかたを かえる タイル（第5章 Step 8 の 水の階の 流れる ゆか。render/tiles-castle.js の THEME_PARTS）
// 第141回: カジノの テーマでは ゆか（石だたみ・花だん）と かべ だけ 色を かえる
const CASINO_FLOOR = new Set([T.FLOOR_STONE, T.TOWN_FLOWERS, T.STAIRS_DOWN, T.STAIRS_UP]);
const casinoPart = (id, theme) => (theme === 'casino' || theme === 'casino_hall' ? (id === T.WALL_STONE || id === T.DOOR ? 'wall' : CASINO_FLOOR.has(id) ? 'floor' : 'none') : null);
export const partOfTile = (id, mask = 0, theme = null) => casinoPart(id, theme) || (theme && THEME_PARTS[theme]?.[id]) || ((mask & CANAL_CTX && CANAL_CTX_TILES.has(id)) || (id === T.SIGN && mask & 4) ? 'none' : PART_OF_TILE[id] || 'floor');
export const partOfExtra = (name) => PART_OF_EXTRA[name] || 'floor';
// 2.5D の たてた もの（レバー など）。地下水路では 2D と おなじ ように レバーの 色を かえない
export const partOfProp = (id, theme) => (theme === 'canal' || TK_PROPS_KEEP.has(id) ? partOfTile(id) : 'floor');

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const G = (...stops) => stops.map(([p, h]) => [p, hex(h)]);
function grad(stops, t) {
  t = Math.max(0, Math.min(1, t));
  for (let i = 1; i < stops.length; i++) {
    const [p1, c1] = stops[i];
    if (t <= p1) {
      const [p0, c0] = stops[i - 1];
      const k = (t - p0) / Math.max(1e-6, p1 - p0);
      return [0, 1, 2].map((j) => Math.round(c0[j] + (c1[j] - c0[j]) * k));
    }
  }
  return stops[stops.length - 1][1];
}

const ICE = {
  floor: G([0, '#35557f'], [0.3, '#7ea2cf'], [0.55, '#c3dcf2'], [1, '#ffffff']),
  wall: G([0, '#0d1a33'], [0.25, '#284872'], [0.5, '#5f89bf'], [1, '#d6ecff']),
  water: G([0, '#0a2f5a'], [0.35, '#2a78b8'], [0.7, '#8fdcf6'], [1, '#ffffff']),
  gem: G([0, '#2a78b8'], [0.5, '#9ee8ff'], [1, '#ffffff']),
  flame: G([0, '#2a78b8'], [0.5, '#7ae0ff'], [1, '#f0fcff']),
};
const LAVA = {
  floor: G([0, '#1c0a06'], [0.2, '#4a2014'], [0.4, '#7a3c22'], [0.7, '#b0683e'], [1, '#f0b078']),
  wall: G([0, '#0a0404'], [0.2, '#2e140c'], [0.45, '#5a2818'], [1, '#b0603a']),
  water: G([0, '#6a0e02'], [0.3, '#d0380a'], [0.6, '#ff8a1a'], [0.85, '#ffd66b'], [1, '#fff6d0']),
  gem: G([0, '#8a1a06'], [0.5, '#ff6a1a'], [1, '#ffe8a0']),
  flame: null,
};
// 砂の 洞窟（第4章の 北の古井戸）: 赤茶の 砂岩の かべ・かわいた 砂の ゆか・にごった 緑の 水・こはく色の 石
const SAND = {
  floor: G([0, '#1a1006'], [0.15, '#4a3018'], [0.3, '#8a6034'], [0.5, '#c09050'], [0.75, '#e6c486'], [1, '#fff2d0']),
  wall: G([0, '#0c0604'], [0.15, '#341c10'], [0.3, '#6e3e22'], [0.5, '#a8683c'], [1, '#e8b080']),
  water: G([0, '#06201e'], [0.35, '#1c5a52'], [0.7, '#5aa890'], [1, '#e4fff0']),
  gem: G([0, '#6a3a08'], [0.5, '#f0a830'], [1, '#fff4c8']),
  flame: null,
};
// 地下水路（第4章 Step 2）: 黄土色の 切り石・こい かげ・たいまつの あかり（火は そのまま）・すきとおった 青緑の 水・青い 石
// 洞窟の ゆか（#4a4038）は 水路の 石だたみ（#b8a07a）くらいの 明るさに、かべは 水路の 切り石の 色に
const CANAL = {
  floor: G([0, '#1c1209'], [0.1, '#3e2e1c'], [0.2, '#7a6446'], [0.3, '#b09872'], [0.45, '#c6af88'], [0.7, '#ddc9a3'], [1, '#fff6e2']),
  wall: G([0, '#0c0804'], [0.12, '#2c1f13'], [0.24, '#5a4229'], [0.36, '#866646'], [0.6, '#a8865c'], [1, '#e6c99c']),
  water: G([0, '#06222e'], [0.35, '#1d6c8c'], [0.7, '#5cbad2'], [1, '#e8fcff']),
  gem: G([0, '#0a4650'], [0.5, '#3fc6be'], [1, '#e6fff8']),
  flame: null,
};
// 王家のピラミッド（第4章 Step 4）: 金色の 砂岩の ブロック・あたたかい 砂色の 石だたみ・たいまつの あかり（火は そのまま）・
// 青い 石（ラピスラズリ）。洞窟の ゆか（#4a4038）は 明るい 砂岩（#b89458 くらい）に、かべは こい 金茶色に
const PYRAMID = {
  floor: G([0, '#1a1208'], [0.1, '#4a3418'], [0.2, '#8a6a38'], [0.3, '#b89458'], [0.45, '#d4b274'], [0.7, '#ecd49c'], [1, '#fff6dc']),
  wall: G([0, '#140c04'], [0.1, '#3a2610'], [0.22, '#6e4e24'], [0.35, '#a07a40'], [0.6, '#c8a462'], [1, '#f6e2a8']),
  water: G([0, '#06222e'], [0.35, '#1d6c8c'], [0.7, '#5cbad2'], [1, '#e8fcff']),
  gem: G([0, '#0a2a58'], [0.5, '#2a7ad0'], [1, '#d0f0ff']),
  flame: null,
};
// 砂の古城（第4章 Step 6）: 白っぽい 砂岩の 石だたみ・こい 灰茶の 古い 石の かべ・青緑の 古い 宝石。赤い じゅうたんは そのまま（keepCarpet）
const CASTLE = {
  floor: G([0, '#16120e'], [0.1, '#3a3026'], [0.2, '#6e6050'], [0.3, '#a09078'], [0.45, '#bcac90'], [0.7, '#d8caae'], [1, '#fff8ea']),
  wall: G([0, '#0e0a08'], [0.1, '#2a221c'], [0.22, '#4e4236'], [0.35, '#766652'], [0.6, '#9c8a70'], [1, '#e2d4b8']),
  water: G([0, '#0a1a1e'], [0.35, '#2a5a5e'], [0.7, '#6aa8a0'], [1, '#e8fff8']),
  gem: G([0, '#0a3a40'], [0.5, '#3aa8a0'], [1, '#d8fff6']),
  flame: null,
  keepCarpet: true,
};
// 砂の底の神殿（第4章 Step 7）: 青みどりの 古い 石の ゆか・こい 青の 石の かべ・青い 火の たいまつ・すきとおった 水・青い 宝石
const TEMPLE = {
  floor: G([0, '#0c1418'], [0.1, '#1e3038'], [0.2, '#3a5862'], [0.3, '#5e808c'], [0.45, '#7a9ca8'], [0.7, '#a8c4cc'], [1, '#f0fbff']),
  wall: G([0, '#06100e'], [0.1, '#12262c'], [0.22, '#24464e'], [0.35, '#3e6a72'], [0.6, '#6a98a0'], [1, '#d8f4f8']),
  water: G([0, '#06223a'], [0.35, '#1d6ca8'], [0.7, '#5cbae8'], [1, '#f0fcff']),
  gem: G([0, '#0a3a58'], [0.5, '#3ac8e8'], [1, '#e8ffff']),
  flame: G([0, '#1a4a8a'], [0.5, '#4ab8f0'], [1, '#e8fbff']),
};
// ひみつのダンジョン（10階ごとに 色が かわる。入口の 広間は むらさき。data/secret.js の SD_BANDS）
const SECRET = {
  sd_gate: {
    floor: G([0, '#100c18'], [0.15, '#2a2238'], [0.3, '#4a3e62'], [0.5, '#6e6290'], [0.75, '#a49ac4'], [1, '#f4f0ff']),
    wall: G([0, '#08060e'], [0.15, '#1c1428'], [0.3, '#34284a'], [0.5, '#56467a'], [1, '#c8b8f0']),
    water: G([0, '#1a0a3a'], [0.35, '#5a2aa8'], [0.7, '#a87ae8'], [1, '#fbf0ff']),
    gem: G([0, '#3a1a6a'], [0.5, '#b07af0'], [1, '#f6eaff']),
    flame: G([0, '#5a2a9a'], [0.5, '#c890ff'], [1, '#fff0ff']),
  },
  sd_moss: {
    floor: G([0, '#0e140c'], [0.15, '#283424'], [0.3, '#4a5a42'], [0.5, '#728262'], [0.75, '#a8b894'], [1, '#f2fae6']),
    wall: G([0, '#060a06'], [0.15, '#18241a'], [0.3, '#2e4630'], [0.5, '#4a6a48'], [1, '#c4dcb0']),
    water: G([0, '#06201a'], [0.35, '#1c5a4a'], [0.7, '#5aa88a'], [1, '#e4fff0']),
    gem: G([0, '#1a4a2a'], [0.5, '#6ad08a'], [1, '#eaffef']),
    flame: null,
  },
  sd_aqua: {
    floor: G([0, '#0a1018'], [0.15, '#1e2e40'], [0.3, '#3a5470'], [0.5, '#5e7e9e'], [0.75, '#9cb8d2'], [1, '#f0f8ff']),
    wall: G([0, '#04080e'], [0.15, '#0e1e30'], [0.3, '#1e3a5a'], [0.5, '#36608a'], [1, '#bcdcf6']),
    water: G([0, '#04203a'], [0.35, '#1a6aa8'], [0.7, '#62c0ee'], [1, '#f0fcff']),
    gem: G([0, '#0a3a6a'], [0.5, '#4ac8f8'], [1, '#ecffff']),
    flame: G([0, '#1a4a8a'], [0.5, '#5ac0f8'], [1, '#ecfbff']),
  },
  sd_violet: {
    floor: G([0, '#120a18'], [0.15, '#2c1e3a'], [0.3, '#4c3666'], [0.5, '#705490'], [0.75, '#a88cc8'], [1, '#f8f0ff']),
    wall: G([0, '#08040c'], [0.15, '#1c0e28'], [0.3, '#341a4a'], [0.5, '#523070'], [1, '#d0b0f0']),
    water: G([0, '#1a0a3a'], [0.35, '#5a2aa8'], [0.7, '#a87ae8'], [1, '#fbf0ff']),
    gem: G([0, '#4a1a6a'], [0.5, '#e07af0'], [1, '#fff0ff']),
    flame: G([0, '#6a2a9a'], [0.5, '#d890ff'], [1, '#fff4ff']),
  },
  sd_crimson: {
    floor: G([0, '#180806'], [0.15, '#341410'], [0.3, '#5a2620'], [0.5, '#844036'], [0.75, '#c07a6a'], [1, '#fff0ea']),
    wall: G([0, '#0c0404'], [0.15, '#260a0a'], [0.3, '#461414'], [0.5, '#6e2420'], [1, '#e8a090']),
    water: G([0, '#5a0a02'], [0.3, '#c8300a'], [0.6, '#ff8a1a'], [0.85, '#ffd66b'], [1, '#fff6d0']),
    gem: G([0, '#8a1a06'], [0.5, '#ff5a3a'], [1, '#ffe8d0']),
    flame: null,
  },
  sd_gold: {
    floor: G([0, '#141006'], [0.15, '#2e2410'], [0.3, '#54441e'], [0.5, '#86703a'], [0.75, '#c8ae6a'], [1, '#fff8dc']),
    wall: G([0, '#0a0804'], [0.15, '#1e180a'], [0.3, '#3a2e14'], [0.5, '#5e4c22'], [1, '#e8d08a']),
    water: G([0, '#062226'], [0.35, '#1d6c7c'], [0.7, '#5cbac2'], [1, '#e8fcff']),
    gem: G([0, '#6a4a08'], [0.5, '#f0c830'], [1, '#fff8d0']),
    flame: null,
  },
  sd_star: {
    floor: G([0, '#06081a'], [0.15, '#141a3a'], [0.3, '#26305e'], [0.5, '#3e4c8a'], [0.75, '#7a8ac8'], [1, '#f4f6ff']),
    wall: G([0, '#020310'], [0.15, '#0a0e28'], [0.3, '#161e48'], [0.5, '#283670'], [1, '#b8c4f4']),
    water: G([0, '#0a0a3a'], [0.35, '#2a3aa8'], [0.7, '#8a9af0'], [1, '#ffffff']),
    gem: G([0, '#2a2a6a'], [0.5, '#c8d0ff'], [1, '#ffffff']),
    flame: G([0, '#3a4aaa'], [0.5, '#a8c0ff'], [1, '#ffffff']),
  },
};
// 古代の大迷宮（第4章クリアの あと）: 赤茶の 古い 切り石の かべ・砂色の ゆか。深い 階（地下7階から）は こい むらさきの 石
const RUINS = {
  floor: G([0, '#1a1208'], [0.1, '#42301a'], [0.2, '#7a6040'], [0.3, '#a88c62'], [0.45, '#c4aa80'], [0.7, '#e0caa0'], [1, '#fff6e0']),
  wall: G([0, '#24160a'], [0.08, '#5a3a1c'], [0.18, '#8a6034'], [0.3, '#b08250'], [0.5, '#cca070'], [1, '#f6dcac']),
  water: G([0, '#06222e'], [0.35, '#1d6c8c'], [0.7, '#5cbad2'], [1, '#e8fcff']),
  gem: G([0, '#6a3a08'], [0.5, '#f0a830'], [1, '#fff4c8']),
  flame: null,
};
const RUINS_DEEP = {
  floor: G([0, '#140c10'], [0.1, '#30202a'], [0.2, '#5a4048'], [0.3, '#86686a'], [0.45, '#a88a86'], [0.7, '#cab0a8'], [1, '#fff0ea']),
  wall: G([0, '#1a0e1e'], [0.08, '#3e2444'], [0.18, '#62405e'], [0.3, '#86607e'], [0.5, '#a88098'], [1, '#ecd0e4']),
  water: G([0, '#1a0a3a'], [0.35, '#5a2aa8'], [0.7, '#a87ae8'], [1, '#fbf0ff']),
  gem: G([0, '#6a3a08'], [0.5, '#f0a830'], [1, '#fff4c8']),
  flame: null,
};
// 第117回 T班: 宝の地図 2.0 の テーマの 色（data/tm-themes.js の palette）
// 雷鳴の塔: こい あい色の 石・黄色く 光る 水晶（いなずま）
const TM_BOLT = {
  floor: G([0, '#0e0c1a'], [0.15, '#262240'], [0.3, '#433c68'], [0.5, '#665e90'], [0.75, '#a49cc8'], [1, '#f6f2ff']),
  wall: G([0, '#06050e'], [0.15, '#16122a'], [0.3, '#2a2448'], [0.5, '#463c70'], [1, '#c8bcf0']),
  water: G([0, '#1a1406'], [0.35, '#6a5a10'], [0.7, '#e8d040'], [1, '#fffbe0']),
  gem: G([0, '#6a5208'], [0.5, '#ffe040'], [1, '#fffbe0']),
  flame: G([0, '#6a5208'], [0.5, '#ffe060'], [1, '#fffff0']),
};
// 天空の回廊: 空色の 石・白い 雲の 水たまり
const TM_WIND = {
  floor: G([0, '#1a2a3a'], [0.15, '#3a5a72'], [0.3, '#6a8eaa'], [0.5, '#9cbcd4'], [0.75, '#d0e4f2'], [1, '#ffffff']),
  wall: G([0, '#0a1420'], [0.15, '#1e3448'], [0.3, '#385a78'], [0.5, '#5a84a8'], [1, '#e0f0ff']),
  water: G([0, '#8aa0b8'], [0.35, '#c8d8e8'], [0.7, '#f0f6fc'], [1, '#ffffff']),
  gem: G([0, '#2a7a6a'], [0.5, '#7af0c8'], [1, '#eafff8']),
  flame: null,
};
// 聖なる光の神殿: 白い 大理石と 金の かざり・金色の 水晶
const TM_LIGHT = {
  floor: G([0, '#2a2418'], [0.15, '#5a5038'], [0.3, '#9a8e6a'], [0.5, '#cfc4a0'], [0.75, '#f0e8d0'], [1, '#ffffff']),
  wall: G([0, '#1a160c'], [0.15, '#40361e'], [0.3, '#7a6a3e'], [0.5, '#b8a46a'], [1, '#fff6d8']),
  water: G([0, '#1a3a5a'], [0.35, '#5a9ad0'], [0.7, '#b8e4ff'], [1, '#ffffff']),
  gem: G([0, '#8a6a10'], [0.5, '#ffe070'], [1, '#ffffff']),
  flame: G([0, '#a07a20'], [0.5, '#fff0a0'], [1, '#ffffff']),
};
// からくりの工場: はがねの 灰色・真ちゅうの かざり・油の 水たまり
const TM_MACHINE = {
  floor: G([0, '#121212'], [0.15, '#2c2c30'], [0.3, '#4a4a52'], [0.5, '#74747e'], [0.75, '#acacb4'], [1, '#f0f0f4']),
  wall: G([0, '#0a0a0c'], [0.15, '#1e1e24'], [0.3, '#36363e'], [0.5, '#5a5a66'], [1, '#d0d0dc']),
  water: G([0, '#0a0806'], [0.35, '#2a2418'], [0.7, '#5a4a30'], [1, '#b8a070']),
  gem: G([0, '#6a4a10'], [0.5, '#e0b040'], [1, '#fff4c8']),
  flame: null,
};
// 第141回: カジノ（こい むらさきの 織物・赤い かべ。じゅうたんは 赤い まま）と すごろく場（夜空の 青）
const CASINO = {
  casino: {
    floor: G([0, '#140a20'], [0.3, '#2a1440'], [0.6, '#3e2058'], [0.8, '#5a3478'], [1, '#c8a0e0']),
    wall: G([0, '#1c0810'], [0.3, '#5a1630'], [0.6, '#8e2a48'], [1, '#f0c0a0']),
    water: G([0, '#0a2030'], [0.5, '#3a7ab0'], [1, '#e8f6ff']), gem: G([0, '#3a1a50'], [0.5, '#8a5ab0'], [1, '#f0e0ff']), flame: null, keepCarpet: true,
  },
  casino_hall: {
    floor: G([0, '#081626'], [0.3, '#12304c'], [0.6, '#1e4668'], [0.8, '#346a90'], [1, '#c0e4f8']),
    wall: G([0, '#0a1830'], [0.3, '#1e4a74'], [0.6, '#3a74a4'], [1, '#e0f0ff']),
    water: G([0, '#0a2030'], [0.5, '#3a7ab0'], [1, '#e8f6ff']), gem: G([0, '#1a2a50'], [0.5, '#5a8ac0'], [1, '#e0f0ff']), flame: null, keepCarpet: true,
  },
};
const THEMES = { ...CASINO, ice: ICE, lava: LAVA, tm_bolt: TM_BOLT, tm_wind: TM_WIND, tm_light: TM_LIGHT, tm_machine: TM_MACHINE, sand: SAND, canal: CANAL, pyramid: PYRAMID, castle: CASTLE, temple: TEMPLE, ruins: RUINS, ruins_deep: RUINS_DEEP, ...SECRET, ...TOWER_THEMES, ...KUMOI_THEMES, ...MEMORY_THEMES, ...EARTH_THEMES, ...TOP_THEMES, ...CASTLE_THEMES, ...CH6_THEMES };

// 1つの 色を かえる
export function themeRgb(r, g, b, theme, part) {
  const P = THEMES[theme];
  if (part === 'carpet') part = P?.keepCarpet ? 'none' : 'floor';
  if (!P || part === 'none') return [r, g, b];
  const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  // mix … もとの 色に テーマの 色を その わりあいだけ まぜる（第6章の 千年前の フィールド past。草の 緑も 水の 青も のこる）
  if (P.mix) {
    const [sr, sg, sb] = grad(P.floor, l * 1.1);
    return [Math.round(r + (sr - r) * P.mix), Math.round(g + (sg - g) * P.mix), Math.round(b + (sb - b) * P.mix)];
  }
  // 'water_all' … 火の 色も ふくめて ぜんぶ 水の 色に（第5章 Step 8 の 水の階の 流れる ゆか。render/tiles-castle.js の THEME_PARTS）
  if (part === 'water_all') return grad(P.water, l * 1.25);
  const warm = r > 170 && g > 70 && b < 110 && r > b + 80; // たいまつの 火
  const cool = b > r + 25 && b >= g - 10; // 水・水晶
  if (warm) return P.flame ? grad(P.flame, l * 1.15) : [r, g, b];
  if (part === 'water') return grad(P.water, theme === 'lava' ? l * 1.9 + 0.12 : l * 1.5);
  if (cool) return grad(P.gem, l * 1.3);
  if (part === 'wall') return grad(P.wall, theme === 'ice' ? Math.pow(l, 0.75) * 1.25 : l * 1.2);
  return grad(P.floor, theme === 'ice' ? Math.pow(l, 0.6) * 1.2 : l * 1.15);
}

const hexCache = new Map();
export function themeHex(h, theme, tileId) {
  if (!THEMES[theme] || typeof h !== 'string' || h[0] !== '#' || h.length !== 7) return h;
  const key = `${h}|${theme}|${tileId}`;
  let v = hexCache.get(key);
  if (!v) {
    const [r, g, b] = hex(h);
    v = '#' + themeRgb(r, g, b, theme, partOfTile(tileId)).map((x) => x.toString(16).padStart(2, '0')).join('');
    hexCache.set(key, v);
  }
  return v;
}

// ドット絵の キャンバスを 色がえした コピー（もとの キャンバスは かえない）
const canvasCache = new WeakMap();
export function themedCanvas(src, theme, part) {
  if (!THEMES[theme] || !src) return src;
  let per = canvasCache.get(src);
  if (!per) { per = new Map(); canvasCache.set(src, per); }
  const key = `${theme}|${part}`;
  if (per.has(key)) return per.get(key);
  const c = makeCanvas(src.width, src.height);
  c.res = src.res;
  const x = ctxOf(c);
  x.drawImage(src, 0, 0);
  try {
    const img = x.getImageData(0, 0, c.width, c.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const [r, g, b] = themeRgb(d[i], d[i + 1], d[i + 2], theme, part);
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
    }
    x.putImageData(img, 0, 0);
  } catch { /* 色が かえられない ときは そのまま */ }
  per.set(key, c);
  return c;
}

// 洞窟の 主の 色ちがい（hue: 色あい 度 / sat: あざやかさ / light: 明るさ）。ふちどりの 黒は そのまま
export function tintCanvas(src, tint) {
  const c = makeCanvas(src.width, src.height);
  c.res = src.res;
  const x = ctxOf(c);
  x.drawImage(src, 0, 0);
  try {
    const img = x.getImageData(0, 0, c.width, c.height);
    const d = img.data;
    const dh = (tint.hue || 0) / 360, ks = tint.sat ?? 1, kl = tint.light ?? 1;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      let [h, s, l] = rgbToHsl(d[i], d[i + 1], d[i + 2]);
      if (l < 0.13) continue;
      h = tint.hueTo !== undefined ? tint.hueTo / 360 : (h + dh + 1) % 1; // hueTo … 色ちがいの 魔物（data/variants.js）
      s = Math.min(1, s * ks);
      l = Math.min(0.97, l * kl);
      const [r, g, b] = hslToRgb(h, s, l);
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
    }
    x.putImageData(img, 0, 0);
  } catch { /* そのまま */ }
  return c;
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h, s, l) {
  if (!s) { const v = Math.round(l * 255); return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t) => {
    t = (t + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255));
}
