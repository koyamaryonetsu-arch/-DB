// 第4部 第2章 第2幕「明かりの国」（第125回 A班: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる）
// ※ ネタバレ注意（docs/plan-part4.md の 12）
// ・新しい マップ: 北の 暗い 道 c13b_field（水の 都の 北。ずっと 夕方〜夜の 色）・灯りの都 ランプール c13b_town（かべの 中だけ 明るい）・
//   よいやみ村 c13b_village（まっくら。場面 6 で 明かりが ともる）・東の 崖 c13b_cliff（朝日のかけら）・
//   伯爵の 城 c13b_castle_1〜4（燭台に 火を つけると とびらが 開く）・城の 塔の 上 c13b_castle_top
// ・新しい なぞの しくみは 入れない（宝箱・階段・フラグで 開く 門。燭台は「しらべると フラグ」だけ … gates）
// ・今の マップに 足す 物: 水の 都の 北の 門と 番兵（幕が 開いて いる 時、c12_act4 から）
import { T } from '../tiles.js?v=acfaed37b046';
import { npc } from './npc.js?v=acfaed37b046';
import { parseRows16 } from './past.js?v=acfaed37b046';
import { ENCOUNTER_TABLES } from '../data/encounters.js?v=acfaed37b046';
import { MEDAL_SPOT_BY_ID } from './casino.js?v=acfaed37b046';
import { swapMedalId } from '../data/chest-swap.js?v=acfaed37b046';
import { SEA_PLACES } from './ch2.js?v=acfaed37b046';
import { SHOPS } from '../data/shops.js?v=acfaed37b046';
import { C13B_TOWN_ARMS, C13B_TOWN_TOOLS } from '../data/items-c13b.js?v=acfaed37b046';
import { attachWorkQuests16, WQ16 } from './work-quests16.js?v=acfaed37b046';
import { PART4_C13B_OPEN, C13B, C13B_ACT0, C13B_TRACKS, C13B_TABLE, C13B_BOSS_ART } from './c13b-flags.js?v=acfaed37b046';
import {
  C13B_MAP, C13B_MAP_IDS, C13B_CASTLE_MAPS, C13B_MARK, C13B_CAPITAL, C13B_QUEEN, C13B_BOSS, C13B_GATEKEEPER, C13B_GRANNY,
  C13B_TOWN_NAME, C13B_FIELD_NAME, C13B_VILLAGE_NAME, C13B_CLIFF_NAME, C13B_FOREST_NAME, C13B_CASTLE_NAME, C13B_TOWER_NAME, C13B_DAWN_NAME,
} from './c13b-names.js?v=acfaed37b046';
import {
  CAPITAL_NORTH13B, CAPITAL_BACK13B, CAPITAL_GUARD13B, FIELD_ROWS13B, FIELD_POS13B, TOWN_BLOCK13B, VILLAGE_BLOCK13B, FOREST_BLOCK13B, CLIFF_BLOCK13B,
  TOWN_ROWS13B, TOWN_POS13B, VILLAGE_ROWS13B, VILLAGE_POS13B, CLIFF_ROWS13B, CLIFF_POS13B, CASTLE_ROWS13B, CASTLE_POS13B, TOWER_ROWS13B, TOWER_POS13B,
} from './c13b-rows.js?v=acfaed37b046';

export const CH13B_MAPS = [...C13B_MAP_IDS];
// 水の 都の 北の 門が 開く フラグ（幕が 閉じて いる 間は だれも 持たない c13b_start … 開かない）
export const C13B_GATE_FLAG = PART4_C13B_OPEN ? C13B_ACT0 : C13B.start;

// ───── 物語の 宝箱（お金・素材・小さな メダル だけ。装備・たねは 入れない … test/seeds-r50 の めやす）─────
// 置き場: 北の 暗い 道 2・よいやみ村 1・東の 崖 1・伯爵の 城 1〜4階 6・塔の 上 1。メダルは 1つ（塔の 上）
export const C13B_CHESTS = {
  c13b_f1: { gold: 13000 }, // 北の 暗い 道 くらやみの森の 城の 前
  c13b_f2: { item: 'star_sand', n: 6 }, // 北の 暗い 道 南東
  c13b_v1: { item: 'silver_shard', n: 10 }, // よいやみ村 北東
  c13b_e1: { item: 'land_shard', n: 7 }, // 東の 崖の 山道
  c13b_k1: { gold: 13000 }, // 伯爵の 城 1階 北の 部屋
  c13b_k2: { item: 'star_shard', n: 6 }, // 1階 広間の 南東
  c13b_k3: { gold: 13500 }, // 2階 ろうかの 南西
  c13b_k4: { item: 'silver_shard', n: 12 }, // 3階 北の 部屋
  c13b_k5: { gold: 14000 }, // 3階 書庫の 東
  c13b_k6: { item: 'land_shard', n: 8 }, // 4階
  c13b_t1: { medal: true }, // 塔の 上
};
export const C13B_CHEST_LIST = Object.keys(C13B_CHESTS);
const CHEST_ORDER = {
  [C13B_MAP.field]: ['c13b_f1', 'c13b_f2'],
  [C13B_MAP.village]: ['c13b_v1'],
  [C13B_MAP.cliff]: ['c13b_e1'],
  [C13B_MAP.castle1]: ['c13b_k1', 'c13b_k2'],
  [C13B_MAP.castle2]: ['c13b_k3'],
  [C13B_MAP.castle3]: ['c13b_k4', 'c13b_k5'],
  [C13B_MAP.castle4]: ['c13b_k6'],
  [C13B_MAP.tower]: ['c13b_t1'],
};
function chestOf(id, mapId, x, y) {
  const c = C13B_CHESTS[id];
  if (c.medal) {
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
    return { id, x, y, item: 'small_medal', medal };
  }
  return { id, x, y, ...c };
}
export const cells13b = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
function putChests(m, rows) {
  const ids = CHEST_ORDER[m.id] || [];
  cells13b(rows, 'c').forEach((p, i) => { if (ids[i]) m.chests.push(chestOf(ids[i], m.id, p.x, p.y)); });
}

const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe);
const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);
const warp = (m, from, map, to, dir, show) => {
  m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) });
  (m.links = m.links || []).push({ x: from.x, y: from.y, to: map });
};
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const base = (id, name, kind, t, extra) => ({
  id, name, kind, w: t.w, h: t.h, tiles: t.tiles, gates: [],
  npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
  areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c13b', dark: false, ...extra,
});
const at = (rows) => (x, y) => rows[y]?.[x];
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };
const AFTER = { all: [C13B.act2] }; // 場面 6 の あと
const BEFORE = { not: [C13B.act2] };

// ───── 色（夕方〜夜。client/field.js の drawDusk … then は「until の フラグが たった あとの 色」）─────
export const C13B_DUSK = {
  field: { color: 'rgba(36, 24, 88, 0.34)' }, // 北の 暗い 道（ずっと 夕方〜夜）
  village: { color: 'rgba(14, 12, 48, 0.46)', until: C13B.act2, then: 'rgba(22, 18, 64, 0.24)' }, // よいやみ村（場面 6 で 明かりが ともる … 夜の まま 少し 明るく）
  cliff: { color: 'rgba(120, 60, 90, 0.18)' }, // 東の 崖（夜明け前の 色）
  castle: { color: 'rgba(40, 10, 60, 0.26)' }, // 伯爵の 城
  tower: { color: 'rgba(16, 14, 60, 0.30)' }, // 塔の 上（夜空）
};

// ───── 北の 暗い 道（フィールド）─────
const FIELD_LEGEND = {
  M: T.MOUNTAIN, '.': T.GRASS, ',': T.FLOWERS, '"': T.TALLGRASS, T: T.TREE, R: T.ROCK, '=': T.DIRT, c: T.GRASS,
  '#': T.WALL_STONE, W: T.WALL_WOOD, ':': T.STONE_PATH, V: T.HEDGE, K: T.C13B_CASTLE_OUTER, k: T.DOOR, Q: T.C13B_FOREST_GATE, '^': T.CAVE_ENTRANCE,
};
const FIELD_WALK = new Set(['.', ',', '"', '=', 'c']);
function buildField() {
  const rows = FIELD_ROWS13B;
  const t = parseRows16(rows, FIELD_LEGEND);
  const m = base(C13B_MAP.field, C13B_FIELD_NAME, 'field', t, { bgm: C13B_TRACKS.road, ground: T.GRASS, dusk: C13B_DUSK.field });
  const P = FIELD_POS13B;
  for (const p of P.south) warp(m, p, C13B_CAPITAL, { x: p.x - 10, y: CAPITAL_BACK13B.y }, 'down');
  for (const p of P.town) warp(m, p, C13B_MAP.town, TOWN_POS13B.arrive, 'right');
  for (const p of P.village) warp(m, p, C13B_MAP.village, VILLAGE_POS13B.arrive, 'left');
  // くらやみの森の 門（場面 3 の あと 開く）
  for (const p of P.forestGate) {
    m.gates.push({ x: p.x, y: p.y, open: T.DIRT, flag: C13B.village });
    m.actions.push({ x: p.x, y: p.y, script: 'c13b_forest_gate', show: { not: [C13B.village] } });
  }
  for (const p of P.castle) warp(m, p, C13B_MAP.castle1, CASTLE_POS13B[0].arrive, 'up');
  for (const p of P.cliff) warp(m, p, C13B_MAP.cliff, CLIFF_POS13B.arrive, 'up');
  putChests(m, rows);
  const B = TOWN_BLOCK13B, V = VILLAGE_BLOCK13B, F = FOREST_BLOCK13B, C = CLIFF_BLOCK13B;
  m.labels = [
    { name: C13B_TOWN_NAME, x: B.x0, y: B.y0, w: B.x1 - B.x0 + 1, h: B.y1 - B.y0 + 1 },
    { name: C13B_VILLAGE_NAME, x: V.x0, y: V.y0, w: V.x1 - V.x0 + 1, h: V.y1 - V.y0 + 1 },
    { name: C13B_FOREST_NAME, x: F.x0, y: F.y0, w: F.x1 - F.x0 + 1, h: F.y1 - F.y0 + 1 },
    { name: C13B_CLIFF_NAME, x: C.x0, y: C.y0, w: C.x1 - C.x0 + 1, h: C.y1 - C.y0 + 1 },
  ];
  const inForest = (x, y) => x >= F.x0 && x <= F.x1 && y >= F.y0 && y <= F.y1;
  m.areaName = (x, y) => {
    const tx = Math.floor(x), ty = Math.floor(y);
    if (tx >= B.x0 - 1 && ty >= B.y0 && ty <= B.y1) return C13B_TOWN_NAME;
    if (tx <= V.x1 + 1 && ty >= V.y0 && ty <= V.y1) return C13B_VILLAGE_NAME;
    if (inForest(tx, ty)) return ty <= 10 ? C13B_CASTLE_NAME : C13B_FOREST_NAME;
    if (tx >= C.x0 && ty >= C.y0 - 2) return C13B_CLIFF_NAME;
    return C13B_FIELD_NAME;
  };
  // 魔物: 歩ける 所（入口・門の まわりは 出ない）。村の まわり・森 … t13b_village / ほか … t13b_road
  const quiet = [P.arrive, ...P.south, ...P.town, P.townBack, ...P.village, P.villageBack, ...P.forestGate, ...P.castle, P.castleBack, ...P.cliff, P.cliffBack];
  m.zoneAt = (x, y) => {
    if (!FIELD_WALK.has(at(rows)(x, y)) || near(quiet, x, y, 3)) return 'safe:c13b';
    const nearVillage = inForest(x, y) || (x <= 19 && y >= 21);
    return nearVillage ? tableOr(C13B_TABLE.village, 'safe:wait') : tableOr(C13B_TABLE.road, 'safe:wait');
  };
  const sp = {};
  if (ENCOUNTER_TABLES[C13B_TABLE.road]) sp[C13B_TABLE.road] = 9;
  if (ENCOUNTER_TABLES[C13B_TABLE.village]) sp[C13B_TABLE.village] = 5;
  m.spawnCounts = sp;
  return m;
}

// ───── 灯りの都 ランプール ─────
const TOWN_LEGEND = { Z: T.C13B_THRONE, p: T.PILLAR, k: T.BOOKSHELF, L: T.C13B_BEACON, l: T.C13B_STREETLAMP, S: T.C13B_SCREEN, F: T.FOUNTAIN };
// 店（品ぞろえは B班の data/items-c13b.js。ランク 17 の まま … 水の 都・ハーベスタと 同じ 品）
export const C13B_SHOP = { arms: 'c13b_town_arms', tools: 'c13b_town_tools' };
if (!SHOPS[C13B_SHOP.arms]) {
  SHOPS[C13B_SHOP.arms] = { name: 'ランプールの武器と防具の店', kind: 'arms', keeper: '店のあるじ', hello: 'いらっしゃい！\n夜道の、おともに、どうぞ。', items: [...C13B_TOWN_ARMS] };
}
if (!SHOPS[C13B_SHOP.tools]) {
  SHOPS[C13B_SHOP.tools] = { name: 'ランプールの道具屋', kind: 'item', keeper: '道具屋のおばさん', hello: 'いらっしゃい。\n明るい町の、道具屋だよ。', items: [...C13B_TOWN_TOOLS] };
}
// 町の 人（[id, 名前, 絵]。だいほんは data/story-c13b.js の TFOLK と 同じ じゅん）
export const TOWN_FOLK13B = [['c13b_tfolk1', 'ランプのおじさん', 'oldman'], ['c13b_tfolk2', '町の子ども', 'boy'], ['c13b_tfolk3', '町のむすめ', 'girl'],
  ['c13b_tfolk4', '旅の吟遊詩人', 'sage'], ['c13b_tfolk5', '灯台守', 'sailor'], ['c13b_tfolk6', '町のおばさん', 'woman']];
function buildTown() {
  const rows = TOWN_ROWS13B;
  const t = parseRows16(rows, TOWN_LEGEND);
  const m = base(C13B_MAP.town, C13B_TOWN_NAME, 'town', t, { bgm: C13B_TRACKS.town });
  const P = TOWN_POS13B;
  for (const p of P.gate) warp(m, p, C13B_MAP.field, FIELD_POS13B.townBack, 'left');
  // 人
  m.npcs.push(npc('c13b_queen', C13B_QUEEN, [P.queen.x + 1, P.queen.y], 'c13b_queen', 'c13b_queen', { dir: 'down' }));
  P.guards.forEach((g, i) => m.npcs.push(npc(`c13b_guard${i + 1}`, '城の兵士', [g.x, g.y], 'palace_guard', `c13b_guard${i < 2 ? 1 : 2}`, { dir: 'down' })));
  m.npcs.push(npc('c13b_arms', '店のあるじ', [P.arms.x, P.arms.y], 'merchant', 'c13b_arms', { dir: 'down' }));
  m.npcs.push(npc('c13b_tools', '道具屋のおばさん', [P.tools.x, P.tools.y], 'woman', 'c13b_tools', { dir: 'down' }));
  m.npcs.push(npc('c13b_inn', '宿屋のおかみ', [P.inn.x, P.inn.y], 'woman', 'c13b_inn', { dir: 'down' }));
  m.npcs.push(npc('c13b_lampman', 'ランプ屋のおじいさん', [P.lampman.x, P.lampman.y], 'oldman', 'c13b_lampman', { dir: 'down' }));
  TOWN_FOLK13B.forEach(([id, name, sprite], i) => m.npcs.push(npc(id, name, [P.folks[i].x, P.folks[i].y], sprite, id, { dir: 'down', wander: 0 })));
  // 場面 6 の あと: 伯爵が 城に 来て いる（星見の 時間の 相談）
  m.npcs.push(npc('c13b_dracul_town', C13B_BOSS, [P.queen.x + 2.5, P.queen.y + 3], C13B_BOSS_ART.dracul, 'c13b_dracul_town', { dir: 'left', show: AFTER }));
  m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));
  m.actions.push({ x: P.beacon.x, y: P.beacon.y + 1, script: 'c13b_beacon' }, { x: P.beacon.x + 1, y: P.beacon.y + 1, script: 'c13b_beacon' });
  // 場面 0〜1（西の 門から 入って すぐ）・場面 2（女王の 前）・場面 6（塔の あと 切れた 時の つづき）
  trig(m, 'c13b_start_event', P.scene, { all: [C13B_ACT0], not: [C13B.start] });
  trig(m, 'c13b_queen_event', P.queenScene, { all: [C13B.start], not: [C13B.queen] });
  trig(m, 'c13b_share_event', P.queenScene, { all: [C13B.dracul], not: [C13B.act2] });
  return m;
}

// ───── よいやみ村 ─────
const VILLAGE_LEGEND = { o: T.C13B_LAMP_OFF, L: T.C13B_LANTERN_OFF, c: T.GRASS };
// 村の 人（[id, 名前, 絵]）
export const VILLAGE_FOLK13B = [['c13b_vkid1', 'こわがりの子ども', 'boy'], ['c13b_vkid2', 'こわがりの子ども', 'girl'], ['c13b_vkid3', '小さな子ども', 'boy'],
  ['c13b_vfolk1', 'よいやみ村のおばさん', 'woman'], ['c13b_vfolk2', 'よいやみ村のおじいさん', 'oldman']];
function buildVillage() {
  const rows = VILLAGE_ROWS13B;
  const t = parseRows16(rows, VILLAGE_LEGEND);
  const m = base(C13B_MAP.village, C13B_VILLAGE_NAME, 'town', t, { bgm: C13B_TRACKS.village, dusk: C13B_DUSK.village });
  const P = VILLAGE_POS13B;
  for (const p of P.east) warp(m, p, C13B_MAP.field, FIELD_POS13B.villageBack, 'right');
  putChests(m, rows);
  // 小さな ランプ（お仕事いらい 59 の あと ともる）・大きな 灯ろう（場面 6 の あと ともる）
  for (const q of cells13b(rows, 'o')) m.gates.push({ x: q.x, y: q.y, open: T.C13B_LAMP_ON, flag: WQ16.ylampDone });
  for (const q of cells13b(rows, 'L')) {
    m.gates.push({ x: q.x, y: q.y, open: T.C13B_LANTERN_ON, flag: C13B.act2 });
    m.actions.push({ x: q.x, y: q.y, script: 'c13b_lantern' });
  }
  m.npcs.push(npc('c13b_granny', C13B_GRANNY, [P.granny.x, P.granny.y], 'onsen_granny', 'c13b_granny', { dir: 'down' }));
  m.npcs.push(npc('c13b_vchief', 'よいやみ村のおじさん', [P.chief.x, P.chief.y], 'farmer', 'c13b_vchief', { dir: 'down' }));
  const spots = [...P.kids, ...P.folks];
  VILLAGE_FOLK13B.forEach(([id, name, sprite], i) => m.npcs.push(npc(id, name, [spots[i].x, spots[i].y], sprite, id, { dir: 'down', wander: 0 })));
  m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));
  // 場面 3（女王の 話の あと、村に 入って すぐ）
  trig(m, 'c13b_village_event', P.scene, { all: [C13B.queen], not: [C13B.village] });
  return m;
}

// ───── 東の 崖（朝日のかけら）─────
const CLIFF_LEGEND = { M: T.MOUNTAIN, '=': T.DIRT, '.': T.C13B_CLIFF_TOP, R: T.ROCK, ',': T.FLOWERS, c: T.DIRT, '>': T.CAVE_ENTRANCE };
function buildCliff() {
  const rows = CLIFF_ROWS13B;
  const t = parseRows16(rows, CLIFF_LEGEND);
  const m = base(C13B_MAP.cliff, C13B_CLIFF_NAME, 'field', t, { bgm: C13B_TRACKS.cliff, ground: T.DIRT, dusk: C13B_DUSK.cliff });
  const P = CLIFF_POS13B;
  for (const p of P.out) warp(m, p, C13B_MAP.field, FIELD_POS13B.cliffBack, 'down');
  putChests(m, rows);
  // 朝日のかけら（うわさを 聞いた あと〈場面 3〉、見つける まで 光って いる）
  m.npcs.push(npc('c13b_dawn_glint', C13B_DAWN_NAME, [P.dawn.x + 0.5, P.dawn.y + 0.5], 'night_glint', 'c13b_dawn_glint',
    { show: { all: [C13B.village], not: [C13B_MARK.dawn] }, solid: false }));
  const quiet = [...P.out, P.arrive, P.top];
  m.zoneAt = (x, y) => (at(rows)(x, y) === '=' && !near(quiet, x, y, 2) ? tableOr(C13B_TABLE.village, 'safe:wait') : 'safe:c13b');
  if (ENCOUNTER_TABLES[C13B_TABLE.village]) m.spawnCounts = { [C13B_TABLE.village]: 3 };
  return m;
}

// ───── 伯爵の 城（1〜4階）─────
const CASTLE_LEGEND = {
  '#': T.C13B_CASTLE_WALL, '.': T.C13B_CASTLE_FLOOR, c: T.C13B_CASTLE_FLOOR, r: T.C13B_CARPET, p: T.PILLAR, P: T.C13B_PORTRAIT, j: T.C13B_CANDLE,
  i: T.C13B_CANDLE_OFF, D: T.C13B_DOOR_SHUT, k: T.BOOKSHELF, '<': T.STAIRS_UP, '>': T.STAIRS_DOWN, E: T.DOOR,
};
const CASTLE_FLOORS = ['1階　入り口の広間', '2階　肖像画のろうか', '3階　古い書庫', '4階　塔への階段'];
// 燭台の フラグ（階の 番号 → フラグ）。2階の とびらは 中ボスの あと
const CANDLE_OF = { 1: C13B_MARK.candle1, 3: C13B_MARK.candle3, 4: C13B_MARK.candle4 };
export const C13B_DOOR_FLAG = { 1: C13B_MARK.candle1, 2: C13B.franken, 3: C13B_MARK.candle3, 4: C13B_MARK.candle4 };
export function C13B_CASTLE_MAP(n) { return C13B_CASTLE_MAPS[n - 1]; }
function buildCastle(n) {
  const rows = CASTLE_ROWS13B[n - 1];
  const t = parseRows16(rows, CASTLE_LEGEND);
  const m = base(C13B_CASTLE_MAP(n), `${C13B_CASTLE_NAME}　${CASTLE_FLOORS[n - 1]}`, 'dungeon', t,
    { bgm: C13B_TRACKS.castle, indoor: true, bg2d: '#120a16', dusk: C13B_DUSK.castle, c13bCastle: n });
  const P = CASTLE_POS13B[n - 1];
  // 階段（上 … 上の 階へ〈4階は 塔の 上〉/ 下 … 下の 階の 上への 階段の 前へ）・1階の 外への とびら
  for (const u of P.up) {
    if (n === 4) warp(m, u, C13B_MAP.tower, TOWER_POS13B.arrive, 'up');
    else warp(m, u, C13B_CASTLE_MAP(n + 1), CASTLE_POS13B[n].arrive, 'down');
  }
  for (const d of P.down) warp(m, d, C13B_CASTLE_MAP(n - 1), CASTLE_POS13B[n - 2].back, 'down');
  for (const o of P.out || []) warp(m, o, C13B_MAP.field, FIELD_POS13B.castleBack, 'down');
  putChests(m, rows);
  // とびら（燭台・中ボスの あと 開く）
  for (const d of P.door) {
    m.gates.push({ x: d.x, y: d.y, open: T.DOOR, flag: C13B_DOOR_FLAG[n] });
    m.actions.push({ x: d.x, y: d.y, script: 'c13b_door', show: { not: [C13B_DOOR_FLAG[n]] } });
  }
  // 燭台（しらべると 火が つく ＝ フラグ。とびらが 開く）
  if (P.candle) {
    m.gates.push({ x: P.candle.x, y: P.candle.y, open: T.C13B_CANDLE_ON, flag: CANDLE_OF[n] });
    m.actions.push({ x: P.candle.x, y: P.candle.y, script: `c13b_candle${n}` });
  }
  // 肖像画（しらべる）
  for (const q of cells13b(rows, 'P')) m.actions.push({ x: q.x, y: q.y, script: 'c13b_portrait' });
  // 1階: はじめて 入った 時の ひとこと
  if (n === 1) trig(m, 'c13b_inside_event', { x: P.arrive.x, y: P.arrive.y - 1, w: 2, h: 2 }, { all: [C13B.village], not: [C13B_MARK.inside] });
  // 2階: 中ボス（城の 門番）
  if (P.boss) {
    m.npcs.push(npc('c13b_gatekeeper', C13B_GATEKEEPER, [P.boss.x + 1, P.boss.y + 1], C13B_BOSS_ART.franken, 'c13b_franken_event',
      { big: true, dir: 'left', show: { not: [C13B.franken] } }));
    trig(m, 'c13b_franken_event', P.scene, { all: [C13B.village], not: [C13B.franken] });
  }
  // 魔物（階段・とびら・場面の まわりは 出ない）
  const quiet = [...P.up, ...P.down, ...(P.out || []), P.arrive, P.back, ...P.door];
  const S = P.scene;
  const inScene = S ? (x) => x >= S.x - 1 : () => false;
  m.zoneAt = (x, y) => (['.', 'r'].includes(at(rows)(x, y)) && !inScene(x) && !near(quiet, x, y, 2) ? tableOr(C13B_TABLE.castle, 'safe:wait') : 'safe:c13b');
  if (ENCOUNTER_TABLES[C13B_TABLE.castle]) m.spawnCounts = { [C13B_TABLE.castle]: 3 };
  return m;
}

// ───── 城の 塔の 上（ボス）─────
const TOWER_LEGEND = { B: T.C13B_PARAPET, '.': T.C13B_ROOF, c: T.C13B_ROOF, j: T.C13B_CANDLE, '>': T.STAIRS_DOWN };
function buildTower() {
  const rows = TOWER_ROWS13B;
  const t = parseRows16(rows, TOWER_LEGEND);
  const m = base(C13B_MAP.tower, C13B_TOWER_NAME, 'dungeon', t, { bgm: C13B_TRACKS.castle, indoor: true, bg2d: '#0c0a1e', dusk: C13B_DUSK.tower });
  const P = TOWER_POS13B;
  for (const d of P.down) warp(m, d, C13B_CASTLE_MAP(4), CASTLE_POS13B[3].back, 'down');
  putChests(m, rows);
  m.npcs.push(npc('c13b_count', C13B_BOSS, [P.boss.x + 1, P.boss.y + 1], C13B_BOSS_ART.dracul, 'c13b_dracul_event',
    { big: true, show: { all: [C13B.franken], not: [C13B.dracul] } }));
  trig(m, 'c13b_dracul_event', P.scene, { all: [C13B.franken], not: [C13B.dracul] });
  return m;
}

// ───── 今の マップに 足す 物（水の 都の 北の 門。幕が 開いて いる 時の c12_act4 から）─────
function attachCapital(maps) {
  const m = maps[C13B_CAPITAL];
  if (!m) return;
  for (const p of CAPITAL_NORTH13B) {
    m.gates.push({ x: p.x, y: p.y, open: T.STONE_PATH, flag: C13B_GATE_FLAG });
    warp(m, p, C13B_MAP.field, { x: FIELD_POS13B.arrive.x + (p.x - CAPITAL_NORTH13B[0].x), y: FIELD_POS13B.arrive.y }, 'up', { all: [C13B_GATE_FLAG] });
  }
  m.npcs.push(npc('c13b_north_guard', '北の門の番兵', [CAPITAL_GUARD13B.x, CAPITAL_GUARD13B.y], 'palace_guard', 'c13b_north_guard', { dir: 'right', show: { all: [C13B_GATE_FLAG] } }));
  finish(m);
}

export function attachC13b(maps) {
  const built = [buildField(), buildTown(), buildVillage(), buildCliff(), ...[1, 2, 3, 4].map(buildCastle), buildTower()];
  for (const m of built) {
    finish(m);
    maps[m.id] = m;
  }
  attachCapital(maps);
  // ルーラの 行き先（ランプール … 着いた あと）
  SEA_PLACES[C13B_MAP.town] = { name: C13B_TOWN_NAME, map: C13B_MAP.town, x: TOWN_POS13B.arrive.x + 1, y: TOWN_POS13B.arrive.y, rect: [0, 11, 40, 21], need: C13B.start };
  // お仕事いらい 59〜61（よいやみ村・ランプール。maps/work-quests16.js）
  attachWorkQuests16(maps);
}
export { C13B_MAP };
