// マップの ぜんたい（フィールド・どうくつ）と、そこに いる 人や たからばこ
import { T, parseRows, TILE_INFO } from '../tiles.js';
import { makeRng, hash2 } from '../rng.js';
import { buildOverworld, PLACES, zoneAt, areaName, OW_W, OW_H, CAVE_ENTRANCE, FOREST_CLEARING, LAKE, SWAMP } from './overworld.js';
import { CAVE_B1_ROWS, CAVE_B2_ROWS } from './cave-rows.js';
import { npc } from './npc.js';
import { buildCh2Maps, SEA_PLACES } from './ch2.js';
import { buildTreasureFloor } from './treasure-cave.js';
import { buildSecretFloor, buildSecretMaps, SD_DOOR_NPCS, SD_DOOR_TRIGGERS, SD_DOOR_SIGNS } from './secret-dungeon.js';
import { addNightNpcs } from './night-npcs.js';
// 第92回 D班: 第3部 第1章 第2幕の あとの より道と お仕事いらい 39〜41（大地の下に 人を 足す。maps/c9bd-side.js・maps/work-quests9.js）
import { attachC9bdSide } from './c9bd-side.js';
// 第94回 D班: 第3部 第1章 第3幕・第4幕の あとの より道と お仕事いらい 42・43（大地の下・地下の川・くぼ地に 人を 足す。maps/c9cd-side.js・maps/work-quests10.js）
import { attachC9cdSide } from './c9cd-side.js';
import { attachCasino } from './casino.js';
import { buildCh3Maps, ch3SearchMats, NORTH_SPARKLE_LOOT } from './ch3.js';
import { buildCh4Maps, ch4SearchMats, SOUTH_SPARKLE_LOOT } from './ch4.js';
import { attachLab } from './labyrinth.js';
import { attachTower } from './tower.js';
import { attachKumoi } from './kumoi.js';
import { attachHoshiyomi } from './hoshiyomi.js';
import { attachEarth } from './earth.js';
import { attachCastle } from './castle.js';
import { attachCastleTop } from './castle-top.js';
import { attachFamilyQuests } from './family-quests.js';
// より道 2.0（攻めの クエスト）: 出会いの 人・しらべる 所・手配書の 板（maps/quests-v2.js）
import { attachQuestsV2 } from './quests-v2.js';
// 第143回: 天気の 人（maps/weather-npcs.js）
import { attachWeather } from './weather-npcs.js';
import { attachDishes } from './dish-table.js'; // 第147回: 祭りの 食卓の わが家の一品
// 職業クエスト 2.0: 人・調べる 物・小さな ダンジョン（maps/job-quests.js）
import { attachJobQuests } from './job-quests.js';
// 第6章 Step 1・2（A）: 千年前の ミドリナ地方・時のほこら・時のいせき（maps/past.js・toki-shrine.js・toki-ruin.js）
import { attachCh6 } from './ch6.js';
// 第67回 A班: モンスター闘技場（ルミナの町の 東門の 外。maps/monarena-a.js）
import { attachFamilyDungeon } from './family-dungeon.js';
import { attachSide } from './famdun-side.js';
import { attachRace } from './famdun-race.js';
import { attachMystery } from './mystery-maps.js'; // 謎解きの扉
import { attachTennis } from './famdun-tennis.js';
import { attachMonArena } from './monarena-a.js';
// 第88回 G4班: 作品の ガチャガチャ（maps/gacha-r88.js）
import { attachGachaR88 } from './gacha-r88.js';
// 第117回 G1班: メインストーリーの 宝箱の 装備を お金・素材・たね・小さな メダル に（data/chest-swap.js）
import { swapStoryChests } from '../data/chest-swap.js';
import { MEDAL_SPOT_BY_ID } from './casino.js';
// 第88回 G3班: まぼろしの回廊（ルミナの町の 星の神殿の 下。maps/rivals-r88.js）
import { attachRivalHall } from './rivals-r88.js';
// 第90回 A班: 第3部 第1章 第1幕「星ふるえの夜」（maps/c9a.js）
import { attachC9a } from './c9a.js';
// 第91回 A班: 第3部 第1章 第2幕「鉱山の底の先」（maps/c9b.js）
import { attachC9b } from './c9b.js';
// 第92回 A班: 第3部 第1章 第3幕「さかさのピラミッド」（maps/c9c.js）
import { attachC9c } from './c9c.js';
// 第93回 A班: 第3部 第1章 第4幕「星のはかば」（maps/c9d.js）
import { attachC9d } from './c9d.js';
// 第94回 A班: 第3部 第2章 第1幕「赤と緑」（maps/c10a.js）
import { attachC10a } from './c10a.js';
// 第95回 A班: 第3部 第2章 第2幕「青と白」（maps/c10b.js）
import { attachC10b } from './c10b.js';
// 第97回 A班: 第3部 第2章 第3幕「紫と、うばわれた音」（maps/c10c.js）
import { attachC10c } from './c10c.js';
// 第99回 A班: 第3部 第2章 第4幕「金の音と、星の橋」（maps/c10d.js）
import { attachC10d } from './c10d.js';
// 第100回 A班: 第3部 第3章 第1幕「星の船と、星座の島」（maps/c11a.js）
import { attachC11a } from './c11a.js';
// 第102回 A班: 第3部 第3章 第2幕「月の都と、名前のランプ」（maps/c11b.js）
import { attachC11b } from './c11b.js';
// 第103回 A班: 第3部 第3章 第3幕「はかりの回ろうと、ふたつの光」（maps/c11c.js）
import { attachC11c } from './c11c.js';
// 第104回 A班: 第3部 第3章 第4幕「かがやきの女王と、八つめの音」（maps/c11d.js）
import { attachC11d } from './c11d.js';
// 第120回 A班: 第4部 第1章 第1幕「流れついた手紙」（maps/c12a.js）
import { attachC12a } from './c12a.js';
// 第121回 A班: 第4部 第1章 第2幕「大うずの帯」（maps/c12b.js）
import { attachC12b } from './c12b.js';
// 第122回 A班: 第4部 第1章 第3幕「水をためる国」（maps/c12c.js）
import { attachC12c } from './c12c.js';
// 第123回 A班: 第4部 第1章 第4幕「みなもとの約束」（maps/c12d.js）
import { attachC12d } from './c12d.js';
// 第124回 A班: 第4部 第2章 第1幕「食べ物の国」（maps/c13a.js）
import { attachC13a } from './c13a.js';
// 第125回 A班: 第4部 第2章 第2幕「明かりの国」（maps/c13b.js）
import { attachC13b } from './c13b.js';
// 第126回 A班: 第4部 第2章 第3幕「風の国」（maps/c13c.js）
import { attachC13c } from './c13c.js';
// 第127回 A班: 第4部 第2章 第4幕「四つの王の約束」（maps/c13d.js）
import { attachC13d } from './c13d.js';
// 第140回 A班: 第4部 第3章 第1幕「霧の向こう」（maps/c14a.js）
import { attachC14a } from './c14a.js';
// 第146回 A班: 第4部 第3章 第2幕「五つめの国」（maps/c14b.js）
import { attachC14b } from './c14b.js';
import { attachC14c } from './c14c.js'; // 第147回 A役: 第4部 第3章 第3幕
import { attachC14d } from './c14d.js'; // 第148回 A役: 第4部 第3章 第4幕
// 第150回: 第5部 第1章 第1幕「大きな足跡」（maps/c15a.js）
import { attachC15a } from './c15a.js';
import { attachC15c } from './c15c.js'; // 第153回: 第3幕「ドンドコ村」
import { attachC16a } from './c16a.js'; // 第156回: 第2章 第1幕
import { attachC15d } from './c15d.js'; // 第154回: 第4幕「大あごの王」
import { attachC16b } from './c16b.js'; // 第157回: 第2章 第2幕「火の山」
import { attachC16c } from './c16c.js'; // 第157回: 第2章 第3幕「氷の山」
import { attachC16d } from './c16d.js'; // 第158回: 第2章 第4幕「燃える氷」（2つの 山と 谷の あと）
import { attachC17b } from './c17b.js'; // 第159回: 第3章 第2幕「ねむる卵の船」
import { attachC18a } from './c18a.js'; // 第173回: 第6部 第1章 第1幕「鳥のいない朝」
import { attachC18b } from './c18b.js'; // 第6部 第1章 第2幕「びんの山」
import { attachC18c } from './c18c.js'; // 第3幕「帆の下の町」
import { attachC18d } from './c18d.js'; // 第4幕
import { attachC19a } from './c19a.js'; // 第6部 第2章 第1幕
import { attachC19b } from './c19b.js'; // 第2幕
import { attachSpawn18 } from './c18-spawn.js'; // 歩く ふだんの 魔物の 数と、出ない 所
import { attachC17d } from './c17d.js'; // 第159回: 第3章 第4幕「名前をよぶ」（星の甲板）
import { attachC17c } from './c17c.js'; // 第159回: 第3章 第3幕「名前が消える朝」
import { attachC17a } from './c17a.js'; // 第159回: 第3章 第1幕「とびらの中」（第2章 第4幕の とびらから）
import { attachC17Side } from './c17side.js'; // 第159回: 第3章の より道（野営地の 風鈴）
import { attachC16Side } from './c16side.js'; // 第158回: 第2章の より道（発見帳のつづき・溶岩すべりの 川）
import { attachC15b } from './c15b.js'; // 第151回: 第2幕「草の海」

const V = (x, y) => [PLACES.village.x + x, PLACES.village.y + y];
const TW = (x, y) => [PLACES.town.x + x, PLACES.town.y + y];
const SH = (x, y) => [PLACES.shrine.x + x, PLACES.shrine.y + y];

export const POS = {
  heroHome: V(6, 4),
  villagePlaza: V(16, 13),
  starStone: V(16, 11),
  elderHouse: V(24, 18),
  villageChurch: V(6, 19),
  townPlaza: TW(23, 20),
  townChurch: TW(7, 31),
  shrineAltar: SH(5, 3),
  pierEnd: [28, 122.5], // 村の 南の さんばしの 先（船に のる ところ）
};

// ───────────── 人（NPC） ─────────────
// npc() の つかいかたは npc.js
const OVERWORLD_NPCS = [
  // ホシフル村
  npc('elder', 'ホシミばあちゃん', V(24, 17), 'elder', 'elder'),
  npc('luca_home', 'ルカ', V(8, 8), 'luca', 'luca_village', { show: { not: ['p_opening'] } }),
  npc('luca_rest', 'ルカ', V(26, 19), 'luca', 'luca_rest', { show: { all: ['p_attack'], not: ['c1_clear'] }, dir: 'up' }),
  npc('luca_plaza', 'ルカ', V(19, 13), 'luca', 'luca_after', { show: { all: ['c1_clear'] } }),
  npc('dog', 'ポチ', V(4, 5), 'dog', 'dog', { wander: 1 }),
  npc('v_shop', 'よろず屋のおじさん', V(23, 3), 'merchant', 'shop_village'),
  npc('v_priest', '神父様', V(6, 18), 'priest', 'church', { dir: 'down' }),
  npc('v_guard', '見張りのドンク', V(15, 1), 'guard', 'village_guard', { show: { not: ['p_attack'] } }),
  npc('v_guard_b', '見張りのポルン', V(16, 1), 'guard', 'village_guard', { show: { not: ['p_attack'] } }),
  npc('v_guard2', '見張りのドンク', V(13, 1), 'guard', 'village_guard', { show: { all: ['p_attack'] } }),
  npc('v_guard2_b', '見張りのポルン', V(18, 1), 'guard', 'village_guard', { show: { all: ['p_attack'] } }),
  npc('v_farmer', '畑のおじさん', V(27, 9), 'farmer', 'v_farmer', { wander: 2 }),
  npc('v_girl', '村の女の子', V(9, 12), 'girl', 'v_girl', { wander: 2 }),
  npc('v_boy', '村の男の子', V(21, 10), 'boy', 'v_boy', { wander: 2 }),
  npc('v_oldman', 'おじいさん', V(13, 21), 'oldman', 'v_oldman', { wander: 1 }),
  npc('v_woman', '村のおくさん', V(8, 15), 'woman', 'v_woman', { wander: 2 }),
  npc('star_stone', '守り星の石', V(16, 11), 'starstone', 'star_stone', { solid: false }),

  // ほしみの丘
  npc('star_flower', '星の花', SH(5, 4), 'flower', 'star_flower', { show: { all: ['p_start'], not: ['p_flower'] }, solid: false }),
  npc('mike', 'ミケ', [68, 90], 'cat', 'mike_cat', { show: { all: ['q_mike_start'], not: ['q_mike_found'] }, wander: 1 }),

  // ルミナの町
  npc('mayor', '町長ゴードン', TW(7, 4), 'mayor', 'mayor'),
  npc('priestess', '神官セレナ', TW(23, 5), 'priestess', 'job_change'),
  npc('sage', 'ひらめきの賢者', TW(20, 7), 'sage', 'sage'),
  // 第38回 B: 職業の試練（超級職から。data/story-trials.js・world/job-trials.js）
  npc('trial_keeper', '試練の番人', TW(27, 7), 'trial_keeper', 'trial_keeper'),
  npc('bartender', '酒場のマスター', TW(38, 3), 'bartender', 'tavern'),
  npc('weapon_keeper', '武器屋のおやじ', TW(6, 13), 'merchant', 'shop_weapon'),
  npc('armor_keeper', '防具屋のおねえさん', TW(6, 22), 'woman', 'shop_armor'),
  npc('item_keeper', '道具屋のむすめ', TW(41, 13), 'girl', 'shop_item'),
  npc('innkeeper', '宿屋のおかみ', TW(41, 23), 'woman', 'inn'),
  npc('salon_keeper', '美容師のアンナ', TW(18, 24), 'stylist', 'salon', { dir: 'down' }),
  npc('t_priest', '神父様', TW(7, 30), 'priest', 'church'),
  npc('carpenter', '大工のガンテツ', TW(38, 31), 'carpenter', 'carpenter'),
  npc('star_granny', '星集めのおばあさん', TW(17, 31), 'elder', 'star_granny'),
  npc('mike_girl', 'リリ', TW(27, 20), 'girl', 'mike_girl', { wander: 1 }),
  npc('cook', '酒場のコック', TW(41, 7), 'cook', 'cook'),
  npc('farmer_wolf', '牧場のおじさん', TW(44, 20), 'farmer', 'wolf_hunt', { wander: 1 }),
  npc('t_guard1', '門番', TW(21, 33), 'guard', 't_guard'),
  npc('t_guard2', '門番', TW(26, 33), 'guard', 't_guard'),
  npc('t_traveler', '旅の詩人', TW(28, 16), 'bard', 't_traveler', { wander: 2 }),
  npc('t_kid', '町の子ども', TW(18, 22), 'boy', 't_kid', { wander: 3 }),
  npc('t_lady', '町のおばさん', TW(34, 24), 'woman', 't_lady', { wander: 2 }),
  npc('t_oldman', '物知りじいさん', TW(12, 10), 'oldman', 't_oldman', { wander: 2 }),
  npc('t_drinker', 'よっぱらい', TW(42, 8), 'farmer', 't_drinker'),
  npc('tm_hunter', '宝探しのダイゴ', TW(34, 27), 'treasure_hunter', 'tm_hunter', { show: { all: ['c1_clear'] } }),
  // 預かり所と ふしぎなかじ屋（南門の 東の たてもの。facilities.js）
  npc('town_banker', '預かり所のおねえさん', TW(27, 29), 'banker', 'bank_town'),
  npc('town_smith', '鍛冶屋の親方', TW(31, 29), 'smith', 'forge_town'),
  // 第37回: 乗り物屋（南の 広場の 下。data/vehicles.js）
  npc('vehicle_keeper', '乗り物屋のハヤテ', TW(29, 24), 'vehicle_keeper', 'vehicle_shop', { dir: 'down' }),
  // 第43回 C: 魔物あずかり所（町長の 家の 東の 小屋。world/storage.js）
  npc('monster_keeper', '魔物預かり所のモモ', TW(14, 4), 'girl', 'monster_storage', { dir: 'down' }),

  // フィールド
  npc('bridge_worker', '橋の番人', [123, 61], 'carpenter', 'bridge_worker'),
  npc('lake_traveler', '旅人', [84, 70], 'bard', 'lake_traveler', { wander: 2 }),
  npc('treant', 'ダークトレント', [FOREST_CLEARING.x, FOREST_CLEARING.y - 1], 'treant', 'treant', { big: true, show: { not: ['c1_treant'] } }),
  npc('treant_calm', 'トレント', [FOREST_CLEARING.x, FOREST_CLEARING.y - 1], 'treant_calm', 'treant_calm', { big: true, show: { all: ['c1_treant'] } }),
  npc('east_hunter', 'かりゅうど', [141, 70], 'guard', 'east_hunter', { wander: 2 }),

  // 第2章: 村の 南の さんばし
  npc('captain_pier', '船長マリナ', [27, 121], 'captain', 'captain_pier', { show: { all: ['c2_start'], not: ['c2_ship'] }, dir: 'right' }),
  npc('ship', 'しおかぜ号', [27.5, 124], 'ship', 'ship_board', { show: { all: ['c2_start'] } }),

  // ひみつのダンジョンの 入口（ルミナの町の 南門の 外。maps/secret-dungeon.js）
  ...SD_DOOR_NPCS,
];

// ───────────── たからばこ ─────────────
const OVERWORLD_CHESTS = [
  { id: 'ow_island', x: LAKE.x, y: LAKE.y, item: 'swift_ring' },
  { id: 'ow_forestA', x: 118, y: 34, item: 'wind_clothes' },
  { id: 'ow_forestB', x: 96, y: 13, item: 'magic_water', n: 2 },
  { id: 'ow_swamp', x: SWAMP.x, y: SWAMP.y, item: 'power_ring' },
  { id: 'ow_north', x: 60, y: 8, item: 'seed_mag' },
  { id: 'ow_east', x: 150, y: 30, item: 'guard_ring' },
  { id: 'ow_beach', x: 46, y: 116, item: 'revive_flower' },
  { id: 'ow_west', x: 13, y: 40, item: 'revive_flower' },
  { id: 'ow_hill', x: 70, y: 76, gold: 120 },
];

// ───────────── かんばん ─────────────
const OVERWORLD_SIGNS = [
  { x: 25, y: 88, text: 'ここはホシフル村。\n↑ 北へ進むとルミナの町。' },
  { x: 46, y: 99, text: '→ 星見の丘' },
  { x: 91, y: 44, text: '← ルミナの町　↑ ささやきの森\n↘ 東の橋' },
  { x: 121, y: 61, text: 'この先、東の平原。\n魔物が強いので注意！' },
  { x: 149, y: 56, text: 'なげきの洞窟\n（深い所には強い魔物がいるぞ）' },
  { x: 29, y: 115, text: 'ホシフル村のさんばし\n（船に乗ると、南の海へ出られる）' },
  { x: LAKE.x - 3, y: LAKE.y - LAKE.ry - 2, text: '鏡の湖\n静かな湖。何かが光っている…？' },
  { x: 97, y: 50, text: 'ささやきの森\n迷わないように気を付けて。' },
  ...SD_DOOR_SIGNS,
];

// ───────────── お店の かんばん（入り口の よこの かべに かける） ─────────────
// kind: かんばんの え（render/boards.js）  name: 地図に 出す なまえ
export const BOARD_NAMES = {
  salon: '美容室',
  general: 'よろず屋', weapon: '武器屋', armor: '防具屋', arms: '武器と防具の店', item: '道具屋', inn: '宿屋',
  church: '教会', bar: '酒場', temple: '星の神殿', harbor: '港長の家',
  bank: '預かり所', smith: '鍛冶屋',
  // 第37回
  vehicle: '乗り物屋',
  // 第43回 C
  monster: '魔物預かり所',
  // 第4章 王都サファラ
  palace: '宮殿', arena: '闘技場', scholar: '学者の家',
};
const board = ([x, y], kind) => ({ x, y, kind, name: BOARD_NAMES[kind] });
const OVERWORLD_BOARDS = [
  board(V(26, 6), 'general'),
  board(V(7, 20), 'church'),
  board(TW(8, 17), 'weapon'),
  board(TW(41, 17), 'item'),
  board(TW(8, 26), 'armor'),
  board(TW(41, 26), 'inn'),
  board(TW(19, 26), 'salon'),
  board(TW(40, 9), 'bar'),
  board(TW(8, 33), 'church'),
  board(TW(25, 9), 'temple'),
  board(TW(28, 32), 'bank'),
  board(TW(30, 32), 'smith'),
  board(TW(30, 26), 'vehicle'),
  board(TW(13, 8), 'monster'),
];

// ───────────── ワープ（出入り口） ─────────────
const OVERWORLD_WARPS = [
  { x: CAVE_ENTRANCE.x, y: CAVE_ENTRANCE.y, to: { map: 'cave_b1', x: 24, y: 32.6, dir: 'up' } },
];

// ───────────── イベントの ばしょ（ふむと はじまる） ─────────────
const OVERWORLD_TRIGGERS = [
  { id: 'town_arrive', x: PLACES.town.x + 20, y: PLACES.town.y + 30, w: 8, h: 6, script: 'town_arrive', show: { all: ['p_attack'], not: ['c1_town'] } },
  { id: 'opening', x: PLACES.village.x + 3, y: PLACES.village.y + 2, w: 7, h: 5, script: 'opening', show: { not: ['p_opening'] } },
  ...SD_DOOR_TRIGGERS,
];

// きらきら（ひろえる どうぐ）
function makeSparkles(tiles, w, h) {
  const rng = makeRng(777);
  const list = [];
  let tries = 0;
  while (list.length < 22 && tries++ < 5000) {
    const x = rng.int(4, w - 5), y = rng.int(4, h - 5);
    const tile = tiles[y * w + x];
    if (![T.GRASS, T.FLOWERS, T.FOREST_FLOOR, T.SAND, T.TALLGRASS, T.HILL].includes(tile)) continue;
    const z = zoneAt(x, y);
    if (z.startsWith('safe')) continue;
    if (list.some((s) => Math.abs(s.x - x) + Math.abs(s.y - y) < 12)) continue;
    list.push({ id: 'sp' + list.length, x, y, zone: z });
  }
  return list;
}

// フィールドの かんばんは タイルを おきかえる
function placeSigns(m, signs) {
  for (const s of signs) m.tiles[s.y * m.w + s.x] = T.SIGN;
}

function buildMaps() {
  const ow = buildOverworld();
  placeSigns(ow, OVERWORLD_SIGNS);
  const maps = {};
  maps.overworld = {
    id: 'overworld', name: 'ミドリナ地方', kind: 'field', bgm: 'field', dark: false,
    w: ow.w, h: ow.h, tiles: ow.tiles, gates: ow.gates,
    npcs: OVERWORLD_NPCS, chests: OVERWORLD_CHESTS, signs: OVERWORLD_SIGNS, warps: OVERWORLD_WARPS, boards: OVERWORLD_BOARDS,
    triggers: OVERWORLD_TRIGGERS,
    sparkles: makeSparkles(ow.tiles, ow.w, ow.h),
    roofs: [
      // 美容室（ルミナの町。南の 広場の 下、西がわ）
      { x: PLACES.town.x + 15, y: PLACES.town.y + 23, w: 7, h: 4, color: 'pink' },
      // 村
      ...[[3, 2, 7, 5, 'red'], [22, 2, 7, 5, 'blue'], [3, 16, 7, 5, 'purple'], [22, 16, 7, 5, 'green']]
        .map(([x, y, w, h, color]) => ({ x: PLACES.village.x + x, y: PLACES.village.y + y, w, h, color })),
      // 町
      ...[[3, 2, 9, 7, 'green'], [17, 2, 14, 8, 'white'], [35, 2, 10, 8, 'orange'], [3, 12, 8, 6, 'red'], [37, 12, 8, 6, 'blue'],
        [3, 21, 8, 6, 'teal'], [37, 21, 8, 6, 'brown'], [3, 28, 9, 6, 'purple'], [14, 29, 7, 5, 'pink'], [36, 29, 9, 5, 'brown'],
        [26, 28, 7, 5, 'orange'],
        // 第37回: 乗り物屋
        [26, 23, 7, 4, 'teal'],
        // 第43回 C: 魔物あずかり所
        [12, 3, 5, 6, 'orange']]
        .map(([x, y, w, h, color]) => ({ x: PLACES.town.x + x, y: PLACES.town.y + y, w, h, color })),
    ],
    zoneAt, areaName,
    places: PLACES,
    spawnCounts: { outskirts: 12, plains: 18, forest: 14, swamp: 6, east: 16 },
  };
  const b1 = parseRows(CAVE_B1_ROWS);
  maps.cave_b1 = {
    id: 'cave_b1', name: 'なげきの洞窟　地下1階', kind: 'dungeon', bgm: 'cave', dark: true,
    w: b1.w, h: b1.h, tiles: b1.tiles, gates: [],
    npcs: [],
    chests: [
      { id: 'b1_a', x: 9, y: 13, item: 'magic_water' },
      { id: 'b1_b', x: 43, y: 22, item: 'scale_shield' },
      { id: 'b1_c', x: 11, y: 5, item: 'seed_str' },
      { id: 'b1_mat', x: 10, y: 2, item: 'iron_shard', n: 3 },
    ],
    signs: [],
    warps: [
      { x: 23, y: 34, to: { map: 'overworld', x: CAVE_ENTRANCE.x + 0.5, y: CAVE_ENTRANCE.y + 1.7, dir: 'down' } },
      { x: 24, y: 34, to: { map: 'overworld', x: CAVE_ENTRANCE.x + 0.5, y: CAVE_ENTRANCE.y + 1.7, dir: 'down' } },
      { x: 43, y: 3, to: { map: 'cave_b2', x: 43.5, y: 32.6, dir: 'down' } },
    ],
    triggers: [
      { id: 'cave_enter', x: 19, y: 28, w: 10, h: 6, script: 'cave_enter', show: { not: ['c1_cave'] } },
    ],
    sparkles: [],
    roofs: [],
    zoneAt: () => 'cave1',
    areaName: () => 'なげきの洞窟　地下1階',
    spawnCounts: { cave1: 10 },
  };
  const b2 = parseRows(CAVE_B2_ROWS);
  const b2gates = [];
  for (let y = 0; y < b2.h; y++) for (let x = 0; x < b2.w; x++) {
    if (b2.tiles[y * b2.w + x] === T.LOCKED_DOOR) b2gates.push({ x, y, closed: T.LOCKED_DOOR, open: T.CAVE_FLOOR, flag: 'c1_door' });
  }
  maps.cave_b2 = {
    id: 'cave_b2', name: 'なげきの洞窟　地下2階', kind: 'dungeon', bgm: 'cave', dark: true,
    w: b2.w, h: b2.h, tiles: b2.tiles, gates: b2gates,
    npcs: [
      npc('spring', 'いやしの泉', [20, 13], 'spring', 'spring', { solid: true }),
      npc('locked_door', 'とびら', [23, 11], 'none', 'locked_door', { show: { not: ['c1_door'] }, solid: false }),
      npc('locked_door2', 'とびら', [24, 11], 'none', 'locked_door', { show: { not: ['c1_door'] }, solid: false }),
      npc('boss_rock', 'ゴルドーン', [23.5, 5], 'goldoon_sleep', 'boss_rock', { big: true, show: { not: ['c1_boss'] } }),
    ],
    chests: [
      { id: 'b2_key', x: 6, y: 26, item: 'cave_key' },
      { id: 'b2_a', x: 9, y: 15, item: 'healing_staff' },
      { id: 'b2_b', x: 42, y: 17, item: 'mage_earring' },
      { id: 'b2_mat', x: 43, y: 12, item: 'magic_powder', n: 3 },
      { id: 'b2_boss1', x: 21, y: 3, item: 'stardust_sword', show: { all: ['c1_boss'] } },
      { id: 'b2_boss2', x: 26, y: 3, item: 'star_mail', show: { all: ['c1_boss'] } },
    ],
    signs: [],
    warps: [
      { x: 43, y: 31, to: { map: 'cave_b1', x: 43.5, y: 4.6, dir: 'down' } },
    ],
    triggers: [
      { id: 'boss_room', x: 14, y: 2, w: 20, h: 8, script: 'boss_event', show: { all: ['c1_door'], not: ['c1_boss'] } },
    ],
    sparkles: [],
    roofs: [],
    zoneAt: (x, y) => (y <= 10 && x >= 14 && x <= 33 ? 'safe:boss' : 'cave2'),
    areaName: () => 'なげきの洞窟　地下2階',
    spawnCounts: { cave2: 10 },
  };
  Object.assign(maps, buildCh2Maps());
  // 第3章「星の竜がねむる山」（maps/ch3.js）
  Object.assign(maps, buildCh3Maps());
  // 第4章「砂の海にしずむ星」（maps/ch4.js）
  Object.assign(maps, buildCh4Maps());
  // カジノ・メダル王の城・小さなメダル（maps/casino.js）
  attachCasino(maps);
  // ひみつのダンジョンの 入口の 広間（階は 'sd_<階>' を はじめて さわった ときに つくる。maps/secret-dungeon.js）
  Object.assign(maps, buildSecretMaps());
  // 第4章クリアの あとの より道: 砂の古代都市と 古代の大迷宮・たのまれごとの 人（maps/labyrinth.js）
  attachLab(maps);
  // 第5章「空にうかぶ大地」: 星祭りの かざりと 星の塔（maps/tower.js）
  attachTower(maps);
  // 第5章 Step 3・4: クモイ地方・ハネノの町・しずみゆく島の古い神殿（maps/kumoi.js・maps/sink-ruin.js）
  attachKumoi(maps);
  // 第5章 Step 5: 星読みの里・ノクトの思い出の迷宮（maps/hoshiyomi.js・maps/memory.js）
  attachHoshiyomi(maps);
  // 第5章 Step 6・7: 大地の神殿（maps/earth.js。根の島は maps/kumoi.js）
  attachEarth(maps);
  // 第5章 Step 8: 影の城（maps/castle.js。城の 前の 小島の 風の道も）
  attachCastle(maps);
  // 第5章 Step 9: 影の城の てっぺん「星のない広間」（maps/castle-top.js。A8 の 影の城 castle_1f〜12f の あと）
  attachCastleTop(maps);
  // 第39回 C・第41回: お仕事いらい板の たのまれごと（maps/family-quests.js。第41回の 6つは そこから maps/work-quests.js）
  attachFamilyQuests(maps);
  // 第6章 Step 1・2: 千年前の ミドリナ地方・時のほこら・時のいせき（maps/ch6.js。今の フィールドを ぜんぶ 作った あと）
  attachCh6(maps);
  // 第67回 A班: モンスター闘技場（maps/monarena-a.js。千年前の マップには 出さない ので attachCh6 の あと）
  attachMonArena(maps);
  attachFamilyDungeon(maps); // 家族ダンジョン（maps/family-dungeon.js。町の 入口は 旗が 開いてから）
  attachSide(maps); // 横から見る 冒険
  attachRace(maps); // レース
  attachMystery(maps);
  attachTennis(maps); // テニス
  // 第88回 G4班: 作品の ガチャガチャ・七つの玉の 宝箱・竜神の ほこら（maps/gacha-r88.js）
  attachGachaR88(maps);
  // 第88回 G3班: まぼろしの回廊（maps/rivals-r88.js。星の神殿の 試練の番人の となりの 階段から）
  attachRivalHall(maps);
  // 第3部 第1章 第1幕: 星ふるえの森・ながれ星のくぼ地・星の石の地下道・村の 祭り（maps/c9a.js。今の フィールドを ぜんぶ 作った あと）
  attachC9a(maps);
  // 第3部 第1章 第2幕: たてあな・大地の下・大王のやしき・鉱山の 下り 階段・くぼ地の 武具屋（maps/c9b.js。第1幕の あと）
  attachC9b(maps);
  // 第3部 第1章 第3幕: 地下の川・さかさのピラミッド 4階・第4章の ピラミッドの 地下の 階段・くぼ地の 音の 台（maps/c9c.js。第2幕の あと）
  attachC9c(maps);
  // 第3部 第1章 第4幕: ふたごの道 2階・星のはかば・ピラミッドの 岸の ひびきの とびら・くぼ地の 黄の 台の 場面（maps/c9d.js。第3幕の あと）
  attachC9d(maps);
  // 第3部 第2章 第1幕: 炎の山の 下の 古い 道・熱の 間・根の国・火口の 階段と 黒い 石・大地の下の 根・ささやきの森の 切りかぶ・くぼ地の 赤と 緑の 台（maps/c10a.js。第1章の あと）
  attachC10a(maps);
  // 第3部 第2章 第2幕: 水鏡の うら・かれた 間・氷の 下の 道・月の 間・白銀の湖の 光の 階段と 立てふだ・岸の 氷の 階段・くぼ地の 青と 白の 台（maps/c10b.js。第1幕の あと）
  attachC10b(maps);
  // 第3部 第2章 第3幕: 空の 小島・うかぶ いせき・少年の とりで・クモイ地方の 光の うず・大地の下の うら口・くぼ地の 紫の 台（maps/c10c.js。第2幕の あと）
  attachC10c(maps);
  // 第3部 第2章 第4幕: 星の 階段・いただき・星の塔の 金色の ゆかと 光の 階段・星見の丘の 星の橋・くぼ地の 金の 台と 8つめの 台（maps/c10d.js。第3幕の あと）
  attachC10d(maps);
  // 第3部 第3章 第1幕: 星の海・とまり木の島・星座の島・灯台島の レンズの 星座・星見の丘の 乗り場・くぼ地の 場面（maps/c11a.js。第2章の あと）
  attachC11a(maps);
  // 第3部 第3章 第2幕: 月の都（おもて・うら）・名前の 塔（おもて・うら）・星の海の 北（きりは c11b_start で 晴れる）（maps/c11b.js。第1幕の あと）
  attachC11b(maps);
  // 第3部 第3章 第3幕: はかりの 回ろう 1〜3階・ひと休みの 部屋・大とびらの 前・月の都の 塔の 前と うらの 町の 古い 戸（maps/c11c.js。第2幕の あと）
  attachC11c(maps);
  // 第3部 第3章 第4幕: 光の はかりの 広間・かがやきの 塔 1〜4階・玉座の 間・大とびらの 中へ・月の都と 星見の丘と くぼ地の クリアの あと（maps/c11d.js。第3幕の あと）
  attachC11d(maps);
  // 第4部 第1章 第1幕: 工房・ミドリナの 森の おく・砂に うもれた 船・月の わたの 島・星見の丘の 場面 0・カモメ港の 工房の さん橋（maps/c12a.js。第3部の あと）
  attachC12a(maps);
  // 第4部 第1章 第2幕: 大うずの 海・灯台の 小島・人魚の 岩場・うず巻き貝の 館・しおさいの 港・カモメ港の さん橋の 場面 0（maps/c12b.js。第1幕の あと）
  attachC12b(maps);
  // 第4部 第1章 第3幕: かれ川の 道・かれ川の 村・水の 都・大ダム・制御室・しおさいの 港の 東の さくと 川（maps/c12c.js。第2幕の あと）
  attachC12c(maps);
  // 第4部 第1章 第4幕: 城の 古い 部屋・みなもとの 山・みなもと湖・都の 階段と 約束の 石・かれ川の 道の 山の 入口（maps/c12d.js。第3幕の あと）
  attachC12d(maps);
  // 第4部 第2章 第1幕: 実りの道・ハーベスタ・ワラビ村・大食料庫・森の 洞窟・水の 都の 東の 門（maps/c13a.js。第1章の あと）
  attachC13a(maps);
  // 第4部 第2章 第2幕: 北の 暗い 道・ランプール・よいやみ村・東の 崖・伯爵の 城・塔の 上・水の 都の 北の 門（maps/c13b.js。第1章の あと）
  attachC13b(maps);
  // 第4部 第2章 第3幕: 西の 山道・ウィンデル・粉ひき村・山の 上の ほこら・たつまきの 塔・塔の 上・水の 都の 南西の 門（maps/c13c.js）
  attachC13c(maps);
  // 第4部 第2章 第4幕: まんなかの 湖・話し合いの 島・四つ角の 塔・塔の 上の 円い 部屋・水の 都の 南の 門（maps/c13d.js。3つの 国の あと）
  attachC13d(maps);
  // 第4部 第3章 第1幕: 谷の 道・谷の 村・空っぽの 大倉・湖の 南の 岸の 石の 台・おみやげの 国の 人（maps/c14a.js。第2章の あと）
  attachC14a(maps);
  // 第4部 第3章 第2幕: 50年前の 村・谷の おく・豆の木・雲の上の 屋敷・今の 村の 空の 台（maps/c14b.js。第1幕の あと）
  attachC14b(maps);
  attachC14c(maps);
  // 第4部 第3章 第4幕: 谷の いちばん 下・わけあう日の 村（maps/c14d.js。第3幕の あと）
  attachC14d(maps);
  // 第5部 第1章 第1幕: 遠い 海・はじまりの 海岸・草の 海の 入口・貝がらの どうくつ・まつりの 村の 大きな 葉（maps/c15a.js。第4部の あと）
  attachC15a(maps);
  attachC15b(maps);
  attachC15c(maps); attachC15d(maps); attachC16a(maps); attachC16b(maps); attachC16c(maps); attachC16d(maps); attachC16Side(maps); attachC17a(maps); attachC17b(maps); attachC17Side(maps); attachC17c(maps); attachC17d(maps); attachC18a(maps); attachC18b(maps); attachC18c(maps); attachC18d(maps); attachC19a(maps); attachC19b(maps); attachSpawn18(maps); /* ← 第2章の 地図が ぜんぶ できた あとに */ // 第3幕: 太鼓の 村・船の 入江（maps/c15c.js）
  // 第2幕: 草の 海・首長の 背中・渡り鳥の 岩・丸い 所（maps/c15b.js）
  // 夜の 町・村（夜だけ 出る 人・夜は 家に 帰る 人）
  addNightNpcs(maps);
  // 第92回 D班: 第2幕の あとの より道と お仕事いらい 39〜41（大地の下が できた あと。maps/c9bd-side.js）
  attachC9bdSide(maps);
  // 第94回 D班: 第3幕・第4幕の あとの より道と お仕事いらい 42・43（地下の川・くぼ地が できた あと。maps/c9cd-side.js）
  attachC9cdSide(maps);
  // より道 2.0: 出会いの 人・しらべる 所・手配書の 板（maps/quests-v2.js。町が ぜんぶ できた あと）
  attachQuestsV2(maps);
  attachWeather(maps);
  attachDishes(maps);
  // 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）
  attachJobQuests(maps);
  // 第117回 G1班: 物語の 宝箱から 装備を 出さない（宝の地図の 洞窟・ひみつのダンジョンは ここを 通らない）
  swapStoryChests(maps, MEDAL_SPOT_BY_ID);
  for (const m of Object.values(maps)) finishMap(m);
  return maps;
}

function finishMap(m) {
  m.npcById = Object.fromEntries(m.npcs.map((n) => [n.id, n]));
  m.chestAt = new Map(m.chests.map((c) => [c.y * m.w + c.x, c]));
  m.signAt = new Map((m.signs || []).map((s) => [s.y * m.w + s.x, s]));
  m.warpAt = new Map(m.warps.map((w) => [w.y * m.w + w.x, w]));
  // しらべると だいほんが はじまる マス（レバー・かがり火・温泉 など。第3章）
  m.actionAt = new Map((m.actions || []).map((a) => [a.y * m.w + a.x, a]));
}

// 宝の洞窟（'tm_…'）と ひみつのダンジョンの 階（'sd_<階>'）は はじめて さわった ときに ID から つくる
// （maps/treasure-cave.js・maps/secret-dungeon.js）。
// Object.values(MAPS) には 出さない。たくさん たまったら 古い ものから わすれる（また おなじ 形に つくれる）
const lazyIds = [];
function lazyMap(t, k) {
  if (typeof k !== 'string' || !(k.startsWith('tm_') || k.startsWith('sd_')) || Object.prototype.hasOwnProperty.call(t, k)) return;
  const m = k.startsWith('tm_') ? buildTreasureFloor(k) : buildSecretFloor(k);
  if (!m) return;
  finishMap(m);
  Object.defineProperty(t, k, { value: m, enumerable: false, configurable: true, writable: true });
  lazyIds.push(k);
  if (lazyIds.length > 160) delete t[lazyIds.shift()];
}
export const MAPS = new Proxy(buildMaps(), {
  get(t, k, r) { lazyMap(t, k); return Reflect.get(t, k, r); },
  has(t, k) { lazyMap(t, k); return Reflect.has(t, k); },
  getOwnPropertyDescriptor(t, k) { lazyMap(t, k); return Reflect.getOwnPropertyDescriptor(t, k); },
});

// ───────────── べんりな かんすう ─────────────
export function tileAt(map, x, y) {
  if (x < 0 || y < 0 || x >= map.w || y >= map.h) return T.VOID;
  return map.tiles[y * map.w + x];
}

// フラグで かわる タイル（こわれた橋・カギの とびら）
// invert: フラグが たつと しまる（レバーで ようがんの 流れを かえる など。第3章）
export function effectiveTile(map, x, y, hasFlag) {
  const t = tileAt(map, x, y);
  if (map.gateAt === undefined) map.gateAt = new Map(map.gates.map((g) => [g.y * map.w + g.x, g]));
  const g = map.gateAt.get(y * map.w + x);
  // levels: [[フラグ, タイル], …] … さいしょに たっている フラグの タイル。どれも なければ closed（第4章 Step 7 の 水の 高さ。3つ いじょうの すがた）
  if (g?.levels) {
    for (const [f, tile] of g.levels) if (hasFlag(f)) return tile;
    return g.closed;
  }
  if (g && (g.invert ? !hasFlag(g.flag) : hasFlag(g.flag))) return g.open;
  return g?.invert ? g.closed : t;
}

// すべる 氷の マスか（client/field.js）
export function slidesAt(map, x, y, hasFlag) {
  return !!TILE_INFO[effectiveTile(map, Math.floor(x), Math.floor(y), hasFlag)]?.slide;
}

// 船で すすめる タイル（水・第4章の 砂の海。sail の ある タイル）
const sailTile = (t) => t === T.WATER || t === T.DEEP || !!TILE_INFO[t]?.sail;

// 時間で 出たり 引っこんだり する わなの マスか（'@fireA'・'@fireB' の gates。なければ null）
export function trapGate(map, x, y) {
  if (map.gateAt === undefined) map.gateAt = new Map(map.gates.map((g) => [g.y * map.w + g.x, g]));
  const l = map.gateAt.get(y * map.w + x)?.levels?.[0];
  return l && (l[0] === '@fireA' || l[0] === '@fireB') ? l[0] : null;
}
// 今 出て いる わなの タイル（出て いなければ null）。当たると 実害（world/traps.js）
export function trapOut(map, x, y, hasFlag) {
  const f = trapGate(map, x, y);
  return f && hasFlag(f) ? effectiveTile(map, x, y, hasFlag) : null;
}

export function isBlocked(map, x, y, hasFlag) {
  const t = effectiveTile(map, x, y, hasFlag);
  // 海の マップでは 船で 水の 上を すすめる（第4章の 砂の海は すなかぜ号で 砂の 上を）
  if (map.sailable && sailTile(t)) return false;
  if (map.race16 && t === T.C16B_LAVA) return false; // 第158回: 溶岩すべりの 川（カメの 背中）
  if (map.fdSolid?.has(`${x},${y}`)) return true; // 家族ダンジョンの かざり
  if (map.ride15 && t === T.C15A_RIVER) return false; // 第154回: 相棒の 背中なら、小川も とびこえる
  if (!(TILE_INFO[t]?.solid ?? true)) return false;
  // 時間の わなは、出て いても 通れる（当たると 実害）。両方の しるしを「ある」と 答える 問い（いつでも 立てる 所さがし・歩く 人）には ふさがり
  return !(trapOut(map, x, y, hasFlag) && !(hasFlag('@fireA') && hasFlag('@fireB')));
}

// 船に のっている（海の マップで 水の 上に いる。砂の海の 上も）
export function onWater(map, x, y, hasFlag) {
  if (!map.sailable) return false;
  const t = effectiveTile(map, Math.floor(x), Math.floor(y), hasFlag);
  return sailTile(t);
}

// NPCや たからばこの 表示じょうけん
export function condOk(show, hasFlag) {
  if (!show) return true;
  if (show.all && !show.all.every(hasFlag)) return false;
  if (show.not && show.not.some(hasFlag)) return false;
  return true;
}

// 人の 体の 大きさ（足もとが (x, y)。client/field.js の あたり判定と おなじ）
export const BODY = { hw: 0.28, top: 0.3, bot: 0.08 };
export function bodyPoints(x, y) {
  const { hw, top, bot } = BODY;
  return [[x - hw, y - top], [x + hw, y - top], [x - hw, y + bot], [x + hw, y + bot]];
}

// (cx, cy) に いる NPC が (tx, ty) の マスを ふさぐか（大きな 人は 横3マス・たて2マス）
export function npcCovers(n, cx, cy, tx, ty) {
  if (n.big) return Math.abs(tx + 0.5 - cx) < 1.5 && ty <= Math.floor(cy) && ty >= Math.floor(cy) - 1;
  return Math.floor(cx) === tx && Math.floor(cy) === ty;
}

// (x, y) に 人が 立つと 道が ふさがるか（幅 1マスの 道・曲がりかど・戸口）。歩きまわる 人は ここへ 入らない（client/field.js の updateNpcs）
//   まわりの 歩ける 4マスが、ななめの マスを とおって つながって いなければ、ふさがる
const RING = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
export function chokeAt(map, x, y, hasFlag = () => true) {
  const f = RING.map(([a, b]) => !isBlocked(map, x + a, y + b, hasFlag));
  let open = 0, joined = 0;
  for (let i = 0; i < 8; i += 2) { if (f[i]) open++; if (f[i] && f[i + 1] && f[(i + 2) % 8]) joined++; }
  return open - joined >= 2;
}

// (x, y) に 立てるか: 体が かべ・人・宝箱に かからず、ワープの 上でも ない（人は 家の いちで みる）
export function canStand(map, x, y, hasFlag) {
  for (const [px, py] of bodyPoints(x, y)) {
    const tx = Math.floor(px), ty = Math.floor(py);
    if (isBlocked(map, tx, ty, hasFlag)) return false;
    const ch = map.chestAt?.get(ty * map.w + tx);
    if (ch && condOk(ch.show, hasFlag)) return false;
    for (const n of map.npcs) {
      if (n.solid && condOk(n.show, hasFlag) && npcCovers(n, n.x + 0.5, n.y + 0.5, tx, ty)) return false;
    }
  }
  return !map.warpAt?.has(Math.floor(y) * map.w + Math.floor(x));
}

// (x, y) の ちかくで 立てる ところ（そのままで よければ そのまま。だめなら いちばん ちかい マスの まん中。
// 下 → 左 → 右 → 上 の じゅんに さがす）。全滅して 教会で 目を覚ます とき、教会の 人と 重ならないように
export function standSpot(map, x, y, hasFlag, limit = 900) {
  if (canStand(map, x, y, hasFlag)) return { x, y };
  const sx = Math.floor(x), sy = Math.floor(y);
  // かべの 中から さがす とき いがいは、かべを こえない（おなじ へやの 中で さがす）
  const inWall = isBlocked(map, sx, sy, hasFlag);
  const seen = new Set([sy * map.w + sx]);
  const q = [[sx, sy]];
  for (let head = 0; head < q.length && head < limit; head++) {
    const [cx, cy] = q[head];
    if (canStand(map, cx + 0.5, cy + 0.5, hasFlag)) return { x: cx + 0.5, y: cy + 0.5 };
    for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) continue;
      const k = ny * map.w + nx;
      if (seen.has(k)) continue;
      seen.add(k);
      if (!inWall && isBlocked(map, nx, ny, hasFlag)) continue;
      q.push([nx, ny]);
    }
  }
  return { x, y };
}

export function searchLoot(mapId, x, y) {
  // つぼ・たる・たな などを しらべた ときに でる もの（ばしょで きまる）
  const r = hash2(x, y, mapId.length * 31);
  if (r < 0.28) return { item: 'herb' };
  if (r < 0.40) return { item: 'antidote' };
  if (r < 0.50) return { item: 'star_shard' };
  if (r < 0.58) return { gold: 5 + Math.floor(hash2(x, y, 9) * 20) };
  if (r < 0.62) return { item: 'moonherb' };
  if (r < 0.64) return { item: 'magic_water' };
  // ふしぎなかじの 素材（町・どうくつ・海で ちがう）
  if (r < 0.74) {
    const mats = ch3SearchMats(mapId) || ch4SearchMats(mapId) || (mapId === 'sea' ? ['pretty_shell', 'wind_feather', 'iron_shard'] : mapId.startsWith('cave') ? ['iron_shard', 'magic_powder'] : ['beast_fang', 'iron_shard', 'magic_powder']);
    return { item: mats[Math.floor(hash2(x, y, 17) * mats.length)] };
  }
  return null;
}

export function sparkleLoot(zone, roll) {
  const tables = {
    outskirts: [['herb', 5], ['antidote', 2], ['star_shard', 3]],
    plains: [['herb', 4], ['antidote', 2], ['star_shard', 3], ['moonherb', 1]],
    forest: [['herb', 3], ['moonherb', 2], ['star_shard', 3]],
    swamp: [['antidote', 4], ['star_shard', 3]],
    east: [['herb', 3], ['star_shard', 4], ['magic_water', 0.6]],
  };
  const t = tables[zone] || NORTH_SPARKLE_LOOT[zone] || SOUTH_SPARKLE_LOOT[zone] || tables.plains;
  const total = t.reduce((s, e) => s + e[1], 0);
  let r = roll * total;
  for (const [id, w] of t) {
    r -= w;
    if (r < 0) return id;
  }
  return t[0][0];
}

export { PLACES, SEA_PLACES, zoneAt, areaName, OW_W, OW_H };
