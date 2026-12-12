// 第4部 第2章 第3幕「風の国」（第126回 A班: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる）
// ※ ネタバレ注意（docs/plan-part4.md の 13）
// ・新しい マップ: 西の 山道 c13c_field（水の 都の 南西。風の ない 高原・止まった 風車）・風車の都 ウィンデル c13c_town（都の 中だけ 風車が 回る）・
//   粉ひき村 c13c_village（場面 6 で 風車が 回る）・山の 上の ほこら c13c_peak（金のくつ）・
//   たつまきの 塔 c13c_tower_1〜4（レバーを 引くと 足場の 風が 止まる）・塔の 上 c13c_tower_top
// ・新しい なぞの しくみは 入れない（宝箱・階段・フラグで 開く 門。レバーは「しらべると フラグ」だけ … gates）
// ・今の マップに 足す 物: 水の 都の 南西の 門と 番兵（幕が 開いて いる 時、c12_act4 から）
import { T } from '../tiles.js?v=cafde037309e';
import { npc } from './npc.js?v=cafde037309e';
import { parseRows16 } from './past.js?v=cafde037309e';
import { ENCOUNTER_TABLES } from '../data/encounters.js?v=cafde037309e';
import { MEDAL_SPOT_BY_ID } from './casino.js?v=cafde037309e';
import { swapMedalId } from '../data/chest-swap.js?v=cafde037309e';
import { SEA_PLACES } from './ch2.js?v=cafde037309e';
import { SHOPS } from '../data/shops.js?v=cafde037309e';
import { C13B_TOWN_ARMS, C13B_TOWN_TOOLS } from '../data/items-c13b.js?v=cafde037309e';
import { attachWorkQuests17, WQ17 } from './work-quests17.js?v=cafde037309e';
import { PART4_C13C_OPEN, C13C, C13C_ACT0, C13C_TRACKS, C13C_TABLE, C13C_BOSS_ART } from './c13c-flags.js?v=cafde037309e';
import {
  C13C_MAP, C13C_MAP_IDS, C13C_TOWER_MAPS, C13C_MARK, C13C_CAPITAL, C13C_KING, C13C_BOSS, C13C_MONKEYS, C13C_ELDER,
  C13C_TOWN_NAME, C13C_FIELD_NAME, C13C_VILLAGE_NAME, C13C_PEAK_NAME, C13C_WILDS_NAME, C13C_TOWER_NAME, C13C_TOP_NAME, C13C_BOOTS_NAME,
} from './c13c-names.js?v=cafde037309e';
import {
  CAPITAL_WEST13C, CAPITAL_BACK13C, CAPITAL_GUARD13C, FIELD_ROWS13C, FIELD_POS13C, TOWN_BLOCK13C, VILLAGE_BLOCK13C, WILDS_BLOCK13C, PEAK_BLOCK13C,
  TOWN_ROWS13C, TOWN_POS13C, VILLAGE_ROWS13C, VILLAGE_POS13C, PEAK_ROWS13C, PEAK_POS13C, TOWER_ROWS13C, TOWER_POS13C, TOP_ROWS13C, TOP_POS13C,
} from './c13c-rows.js?v=cafde037309e';

export const CH13C_MAPS = [...C13C_MAP_IDS];
// 水の 都の 南西の 門が 開く フラグ（幕が 閉じて いる 間は だれも 持たない c13c_start … 開かない）
export const C13C_GATE_FLAG = PART4_C13C_OPEN ? C13C_ACT0 : C13C.start;

// ───── 物語の 宝箱（お金・素材・小さな メダル だけ。装備・たねは 入れない … test/seeds-r50 の めやす）─────
// 置き場: 西の 山道 2・粉ひき村 1・山の 上の ほこらへの 山道 1・たつまきの 塔 1〜4階 6・塔の 上 1。メダルは 1つ（塔の 上）
export const C13C_CHESTS = {
  c13c_f1: { gold: 14000 }, // 西の 山道 荒れ野の 塔の 前
  c13c_f2: { item: 'star_sand', n: 7 }, // 西の 山道 南東
  c13c_v1: { item: 'silver_shard', n: 11 }, // 粉ひき村 北東
  c13c_p1: { item: 'land_shard', n: 8 }, // 山の 上の ほこらへの 山道
  c13c_k1: { gold: 14000 }, // たつまきの 塔 1階 北
  c13c_k2: { item: 'star_shard', n: 7 }, // 1階 南西
  c13c_k3: { gold: 14500 }, // 2階 ろうかの 南西
  c13c_k4: { item: 'silver_shard', n: 13 }, // 3階 西
  c13c_k5: { gold: 15000 }, // 3階 東
  c13c_k6: { item: 'land_shard', n: 9 }, // 4階
  c13c_t1: { medal: true }, // 塔の 上
};
export const C13C_CHEST_LIST = Object.keys(C13C_CHESTS);
const CHEST_ORDER = {
  [C13C_MAP.field]: ['c13c_f1', 'c13c_f2'],
  [C13C_MAP.village]: ['c13c_v1'],
  [C13C_MAP.peak]: ['c13c_p1'],
  [C13C_MAP.tower1]: ['c13c_k1', 'c13c_k2'],
  [C13C_MAP.tower2]: ['c13c_k3'],
  [C13C_MAP.tower3]: ['c13c_k4', 'c13c_k5'],
  [C13C_MAP.tower4]: ['c13c_k6'],
  [C13C_MAP.top]: ['c13c_t1'],
};
function chestOf(id, mapId, x, y) {
  const c = C13C_CHESTS[id];
  if (c.medal) {
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
    return { id, x, y, item: 'small_medal', medal };
  }
  return { id, x, y, ...c };
}
export const cells13c = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
function putChests(m, rows) {
  const ids = CHEST_ORDER[m.id] || [];
  cells13c(rows, 'c').forEach((p, i) => { if (ids[i]) m.chests.push(chestOf(ids[i], m.id, p.x, p.y)); });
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
  areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c13c', dark: false, ...extra,
});
const at = (rows) => (x, y) => rows[y]?.[x];
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };
const AFTER = { all: [C13C.act3] }; // 場面 6 の あと

// ───── 西の 山道（フィールド）─────
const FIELD_LEGEND = {
  M: T.MOUNTAIN, '.': T.GRASS, ',': T.FLOWERS, '"': T.TALLGRASS, T: T.TREE, R: T.ROCK, '=': T.DIRT, c: T.GRASS, m: T.C13C_MILL_STOP, a: T.C13C_WILDS,
  '#': T.WALL_STONE, W: T.WALL_WOOD, ':': T.STONE_PATH, V: T.HEDGE, K: T.C13C_TOWER_OUTER, k: T.DOOR, Q: T.C13C_FENCE, '^': T.CAVE_ENTRANCE,
};
const FIELD_WALK = new Set(['.', ',', '"', '=', 'c', 'a']);
function buildField() {
  const rows = FIELD_ROWS13C;
  const t = parseRows16(rows, FIELD_LEGEND);
  const m = base(C13C_MAP.field, C13C_FIELD_NAME, 'field', t, { bgm: C13C_TRACKS.road, ground: T.GRASS });
  const P = FIELD_POS13C;
  for (const p of P.east) warp(m, p, C13C_CAPITAL, { x: CAPITAL_BACK13C.x, y: CAPITAL_WEST13C[0].y + (p.y - P.east[0].y) }, 'left');
  for (const p of P.town) warp(m, p, C13C_MAP.town, TOWN_POS13C.arrive, 'up');
  for (const p of P.village) warp(m, p, C13C_MAP.village, VILLAGE_POS13C.arrive, 'left');
  // 荒れ野の さく（場面 3 の あと 開く）
  for (const p of P.fence) {
    m.gates.push({ x: p.x, y: p.y, open: T.C13C_WILDS, flag: C13C.village });
    m.actions.push({ x: p.x, y: p.y, script: 'c13c_fence', show: { not: [C13C.village] } });
  }
  for (const p of P.tower) warp(m, p, C13C_MAP.tower1, TOWER_POS13C[0].arrive, 'up');
  for (const p of P.peak) warp(m, p, C13C_MAP.peak, PEAK_POS13C.arrive, 'up');
  putChests(m, rows);
  // 止まった 風車（しらべる。場面 6 の あと 回る）
  for (const q of cells13c(rows, 'm')) {
    m.gates.push({ x: q.x, y: q.y, open: T.C13C_MILL_TURN, flag: C13C.act3 });
    m.actions.push({ x: q.x, y: q.y, script: 'c13c_mill_field' });
  }
  const B = TOWN_BLOCK13C, V = VILLAGE_BLOCK13C, L = WILDS_BLOCK13C, K = PEAK_BLOCK13C;
  m.labels = [
    { name: C13C_TOWN_NAME, x: B.x0, y: B.y0, w: B.x1 - B.x0 + 1, h: B.y1 - B.y0 + 1 },
    { name: C13C_VILLAGE_NAME, x: V.x0, y: V.y0, w: V.x1 - V.x0 + 1, h: V.y1 - V.y0 + 1 },
    { name: C13C_WILDS_NAME, x: L.x0, y: L.y0, w: L.x1 - L.x0 + 1, h: L.y1 - L.y0 + 1 },
    { name: C13C_PEAK_NAME, x: K.x0, y: K.y0, w: K.x1 - K.x0 + 1, h: K.y1 - K.y0 + 1 },
  ];
  const inWilds = (x, y) => x >= L.x0 && x <= L.x1 && y >= L.y0 && y <= L.y1;
  m.areaName = (x, y) => {
    const tx = Math.floor(x), ty = Math.floor(y);
    if (tx >= B.x0 && tx <= B.x1 && ty <= B.y1 + 1) return C13C_TOWN_NAME;
    if (tx <= V.x1 + 1 && ty >= V.y0 && ty <= V.y1) return C13C_VILLAGE_NAME;
    if (inWilds(tx, ty)) return ty <= 10 ? C13C_TOWER_NAME : C13C_WILDS_NAME;
    if (tx >= K.x0 && ty <= K.y1 + 1) return C13C_PEAK_NAME;
    return C13C_FIELD_NAME;
  };
  // 魔物: 歩ける 所（入口・門の まわりは 出ない）。村の まわり・荒れ野 … t13c_village / ほか … t13c_road
  const quiet = [P.arrive, ...P.east, ...P.town, P.townBack, ...P.village, P.villageBack, ...P.fence, ...P.tower, P.towerBack, ...P.peak, P.peakBack];
  m.zoneAt = (x, y) => {
    if (!FIELD_WALK.has(at(rows)(x, y)) || near(quiet, x, y, 3)) return 'safe:c13c';
    const nearVillage = inWilds(x, y) || (x <= 20 && y >= 22);
    return nearVillage ? tableOr(C13C_TABLE.village, 'safe:wait') : tableOr(C13C_TABLE.road, 'safe:wait');
  };
  const sp = {};
  if (ENCOUNTER_TABLES[C13C_TABLE.road]) sp[C13C_TABLE.road] = 9;
  if (ENCOUNTER_TABLES[C13C_TABLE.village]) sp[C13C_TABLE.village] = 5;
  m.spawnCounts = sp;
  return m;
}

// ───── 風車の都 ウィンデル ─────
const TOWN_LEGEND = { Z: T.C13C_THRONE, p: T.PILLAR, k: T.BOOKSHELF, G: T.C13C_BIG_MILL, m: T.C13C_MILL_TURN, u: T.C13C_FLOUR, s: T.C13C_MILLSTONE };
// 店（品ぞろえは B班。ランク 17 の まま … 今は 明かりの国の 店と 同じ 品。B班が items-c13c.js に ならびを 作ったら かえる）
export const C13C_SHOP = { arms: 'c13c_town_arms', tools: 'c13c_town_tools' };
if (!SHOPS[C13C_SHOP.arms]) {
  SHOPS[C13C_SHOP.arms] = { name: 'ウィンデルの武器と防具の店', kind: 'arms', keeper: '店のあるじ', hello: 'いらっしゃい！\n風の都の、品ぞろえだよ。', items: [...C13B_TOWN_ARMS] };
}
if (!SHOPS[C13C_SHOP.tools]) {
  SHOPS[C13C_SHOP.tools] = { name: 'ウィンデルの道具屋', kind: 'item', keeper: '道具屋のおじさん', hello: 'いらっしゃい。\n旅の、備えは、ばっちりかい？', items: [...C13B_TOWN_TOOLS] };
}
// 町の 人（[id, 名前, 絵]。だいほんは data/story-c13c.js の TFOLK と 同じ じゅん）
export const TOWN_FOLK13C = [['c13c_tfolk1', '風車番のおじさん', 'oldman'], ['c13c_tfolk2', '町の子ども', 'boy'], ['c13c_tfolk3', '町のむすめ', 'girl'],
  ['c13c_tfolk4', '旅の吟遊詩人', 'sage'], ['c13c_tfolk5', 'パン屋のおやじ', 'cook'], ['c13c_tfolk6', '町のおばさん', 'woman']];
function buildTown() {
  const rows = TOWN_ROWS13C;
  const t = parseRows16(rows, TOWN_LEGEND);
  const m = base(C13C_MAP.town, C13C_TOWN_NAME, 'town', t, { bgm: C13C_TRACKS.town });
  const P = TOWN_POS13C;
  for (const p of P.gate) warp(m, p, C13C_MAP.field, FIELD_POS13C.townBack, 'down');
  // 人
  m.npcs.push(npc('c13c_king', C13C_KING, [P.king.x + 1, P.king.y], 'c13c_king', 'c13c_king', { dir: 'down' }));
  P.guards.forEach((g, i) => m.npcs.push(npc(`c13c_guard${i + 1}`, '城の兵士', [g.x, g.y], 'palace_guard', `c13c_guard${i < 2 ? 1 : 2}`, { dir: 'down' })));
  m.npcs.push(npc('c13c_arms', '店のあるじ', [P.arms.x, P.arms.y], 'merchant', 'c13c_arms', { dir: 'down' }));
  m.npcs.push(npc('c13c_tools', '道具屋のおじさん', [P.tools.x, P.tools.y], 'merchant', 'c13c_tools', { dir: 'down' }));
  m.npcs.push(npc('c13c_inn', '宿屋のおかみ', [P.inn.x, P.inn.y], 'woman', 'c13c_inn', { dir: 'down' }));
  m.npcs.push(npc('c13c_flour', '粉屋のおかみ', [P.flour.x, P.flour.y], 'woman', 'c13c_flour', { dir: 'down' }));
  TOWN_FOLK13C.forEach(([id, name, sprite], i) => m.npcs.push(npc(id, name, [P.folks[i].x, P.folks[i].y], sprite, id, { dir: 'down', wander: 0 })));
  // 場面 6 の あと: 魔女が 城に 来て いる（空の 見回りの 相談）
  m.npcs.push(npc('c13c_witch_town', C13C_BOSS, [P.king.x + 2.5, P.king.y + 3], C13C_BOSS_ART.witch, 'c13c_witch_town', { dir: 'left', show: AFTER }));
  m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));
  m.actions.push({ x: P.mill.x, y: P.mill.y + 1, script: 'c13c_bigmill' }, { x: P.mill.x + 1, y: P.mill.y + 1, script: 'c13c_bigmill' });
  for (const q of cells13c(rows, 'm')) m.actions.push({ x: q.x, y: q.y, script: 'c13c_mill_town' });
  // 場面 0〜1（南の 門から 入って すぐ）・場面 2（王の 前）・場面 6（塔の あと 切れた 時の つづき）
  trig(m, 'c13c_start_event', P.scene, { all: [C13C_ACT0], not: [C13C.start] });
  trig(m, 'c13c_king_event', P.kingScene, { all: [C13C.start], not: [C13C.king] });
  trig(m, 'c13c_share_event', P.kingScene, { all: [C13C.witch], not: [C13C.act3] });
  return m;
}

// ───── 粉ひき村 ─────
const VILLAGE_LEGEND = { m: T.C13C_MILL_STOP, n: T.C13C_MILL_STOP, h: T.C13A_WHEAT, c: T.GRASS };
// 村の 人（[id, 名前, 絵]）
export const VILLAGE_FOLK13C = [['c13c_vkid1', '村の子ども', 'boy'], ['c13c_vkid2', '村の子ども', 'girl'], ['c13c_vkid3', '小さな子ども', 'boy'],
  ['c13c_vfolk1', '粉ひき村のおばさん', 'woman'], ['c13c_vfolk2', '粉ひき村のおじいさん', 'oldman']];
function buildVillage() {
  const rows = VILLAGE_ROWS13C;
  const t = parseRows16(rows, VILLAGE_LEGEND);
  const m = base(C13C_MAP.village, C13C_VILLAGE_NAME, 'town', t, { bgm: C13C_TRACKS.village });
  const P = VILLAGE_POS13C;
  for (const p of P.east) warp(m, p, C13C_MAP.field, FIELD_POS13C.villageBack, 'right');
  putChests(m, rows);
  // 村の 風車（場面 6 の あと 回る）・丘の 小さな 風車（お仕事いらい 62 の あと 回る）
  for (const q of cells13c(rows, 'm')) {
    m.gates.push({ x: q.x, y: q.y, open: T.C13C_MILL_TURN, flag: C13C.act3 });
    m.actions.push({ x: q.x, y: q.y, script: 'c13c_mill_village' });
  }
  for (const q of cells13c(rows, 'n')) m.gates.push({ x: q.x, y: q.y, open: T.C13C_MILL_TURN, flag: WQ17.wvaneDone });
  m.npcs.push(npc('c13c_elder', C13C_ELDER, [P.elder.x, P.elder.y], 'oldman', 'c13c_elder', { dir: 'down' }));
  m.npcs.push(npc('c13c_miller', '粉ひきのおじさん', [P.miller.x, P.miller.y], 'farmer', 'c13c_miller', { dir: 'down' }));
  const spots = [...P.kids, ...P.folks];
  VILLAGE_FOLK13C.forEach(([id, name, sprite], i) => m.npcs.push(npc(id, name, [spots[i].x, spots[i].y], sprite, id, { dir: 'down', wander: 0 })));
  m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));
  // 場面 3（王の 話の あと、村に 入って すぐ）
  trig(m, 'c13c_village_event', P.scene, { all: [C13C.king], not: [C13C.village] });
  return m;
}

// ───── 山の 上の ほこら（金のくつ）─────
const PEAK_LEGEND = { M: T.MOUNTAIN, '=': T.DIRT, '.': T.GRASS, R: T.ROCK, ',': T.FLOWERS, c: T.DIRT, '>': T.CAVE_ENTRANCE, H: T.C13C_SHRINE };
function buildPeak() {
  const rows = PEAK_ROWS13C;
  const t = parseRows16(rows, PEAK_LEGEND);
  const m = base(C13C_MAP.peak, C13C_PEAK_NAME, 'field', t, { bgm: C13C_TRACKS.peak, ground: T.DIRT });
  const P = PEAK_POS13C;
  for (const p of P.out) warp(m, p, C13C_MAP.field, FIELD_POS13C.peakBack, 'down');
  putChests(m, rows);
  for (const p of P.shrine) m.actions.push({ x: p.x, y: p.y, script: 'c13c_shrine' });
  // 金のくつ（うわさを 聞いた あと〈場面 3〉、見つける まで 光って いる）
  m.npcs.push(npc('c13c_boots_glint', C13C_BOOTS_NAME, [P.boots.x + 0.5, P.boots.y + 0.5], 'night_glint', 'c13c_boots_glint',
    { show: { all: [C13C.village], not: [C13C_MARK.boots] }, solid: false }));
  const quiet = [...P.out, P.arrive, P.top];
  m.zoneAt = (x, y) => (at(rows)(x, y) === '=' && !near(quiet, x, y, 2) ? tableOr(C13C_TABLE.village, 'safe:wait') : 'safe:c13c');
  if (ENCOUNTER_TABLES[C13C_TABLE.village]) m.spawnCounts = { [C13C_TABLE.village]: 3 };
  return m;
}

// ───── たつまきの 塔（1〜4階）─────
const TOWER_LEGEND = {
  '#': T.C13C_TOWER_WALL, '.': T.C13C_TOWER_FLOOR, c: T.C13C_TOWER_FLOOR, r: T.C13C_TOWER_RUG, p: T.PILLAR, x: T.C13C_WINDOW, O: T.C13C_SKY,
  g: T.C13C_GUST, L: T.C13C_LEVER, D: T.C13C_DOOR_SHUT, '<': T.STAIRS_UP, '>': T.STAIRS_DOWN, E: T.DOOR,
};
const TOWER_FLOORS = ['1階　風の入り口', '2階　風の窓のろうか', '3階　ふきぬけの間', '4階　てっぺんへの階段'];
// レバーの フラグ（階の 番号 → フラグ）。2階の とびらは 中ボスの あと
const LEVER_OF = { 1: C13C_MARK.lever1, 3: C13C_MARK.lever3, 4: C13C_MARK.lever4 };
export const C13C_PASS_FLAG = { 1: C13C_MARK.lever1, 2: C13C.monkeys, 3: C13C_MARK.lever3, 4: C13C_MARK.lever4 };
export function C13C_TOWER_MAP(n) { return C13C_TOWER_MAPS[n - 1]; }
function buildTower(n) {
  const rows = TOWER_ROWS13C[n - 1];
  const t = parseRows16(rows, TOWER_LEGEND);
  const m = base(C13C_TOWER_MAP(n), `${C13C_TOWER_NAME}　${TOWER_FLOORS[n - 1]}`, 'dungeon', t,
    { bgm: C13C_TRACKS.tower, indoor: true, bg2d: '#9ac8e8', c13cTower: n });
  const P = TOWER_POS13C[n - 1];
  // 階段（上 … 上の 階へ〈4階は 塔の 上〉/ 下 … 下の 階の 上への 階段の 前へ）・1階の 外への とびら
  for (const u of P.up) {
    if (n === 4) warp(m, u, C13C_MAP.top, TOP_POS13C.arrive, 'up');
    else warp(m, u, C13C_TOWER_MAP(n + 1), TOWER_POS13C[n].arrive, 'down');
  }
  for (const d of P.down) warp(m, d, C13C_TOWER_MAP(n - 1), TOWER_POS13C[n - 2].back, 'down');
  for (const o of P.out || []) warp(m, o, C13C_MAP.field, FIELD_POS13C.towerBack, 'down');
  putChests(m, rows);
  // 風の ふく 足場（レバーを 引くと わたれる）
  for (const q of P.gust) {
    m.gates.push({ x: q.x, y: q.y, open: T.C13C_BRIDGE, flag: C13C_PASS_FLAG[n] });
    m.actions.push({ x: q.x, y: q.y, script: 'c13c_gust', show: { not: [C13C_PASS_FLAG[n]] } });
  }
  // とびら（中ボスの あと 開く）
  for (const d of P.door) {
    m.gates.push({ x: d.x, y: d.y, open: T.DOOR, flag: C13C_PASS_FLAG[n] });
    m.actions.push({ x: d.x, y: d.y, script: 'c13c_door', show: { not: [C13C_PASS_FLAG[n]] } });
  }
  // レバー（しらべると フラグ。足場の 風が 止まる）
  if (P.lever) {
    m.gates.push({ x: P.lever.x, y: P.lever.y, open: T.C13C_LEVER_ON, flag: LEVER_OF[n] });
    m.actions.push({ x: P.lever.x, y: P.lever.y, script: `c13c_lever${n}` });
  }
  // 風の 窓（しらべる）
  for (const q of cells13c(rows, 'x')) m.actions.push({ x: q.x, y: q.y, script: 'c13c_window' });
  // 1階: はじめて 入った 時の ひとこと
  if (n === 1) trig(m, 'c13c_inside_event', { x: P.arrive.x, y: P.arrive.y - 1, w: 2, h: 2 }, { all: [C13C.village], not: [C13C_MARK.inside] });
  // 2階: 中ボス（空とぶ 猿の 兵たち）
  if (P.boss) {
    m.npcs.push(npc('c13c_monkey_band', C13C_MONKEYS, [P.boss.x + 1, P.boss.y + 1], C13C_BOSS_ART.monkeys, 'c13c_monkeys_event',
      { big: true, dir: 'left', show: { not: [C13C.monkeys] } }));
    trig(m, 'c13c_monkeys_event', P.scene, { all: [C13C.village], not: [C13C.monkeys] });
  }
  // 魔物（階段・とびら・足場・場面の まわりは 出ない）
  const quiet = [...P.up, ...P.down, ...(P.out || []), P.arrive, P.back, ...P.door, ...P.gust];
  const S = P.scene;
  const inScene = S ? (x) => x >= S.x - 1 : () => false;
  m.zoneAt = (x, y) => (['.', 'r'].includes(at(rows)(x, y)) && !inScene(x) && !near(quiet, x, y, 2) ? tableOr(C13C_TABLE.tower, 'safe:wait') : 'safe:c13c');
  if (ENCOUNTER_TABLES[C13C_TABLE.tower]) m.spawnCounts = { [C13C_TABLE.tower]: 3 };
  return m;
}

// ───── 塔の 上（ボス）─────
const TOP_LEGEND = { B: T.C13C_PARAPET, '.': T.C13C_ROOF, c: T.C13C_ROOF, p: T.PILLAR, '>': T.STAIRS_DOWN };
function buildTop() {
  const rows = TOP_ROWS13C;
  const t = parseRows16(rows, TOP_LEGEND);
  const m = base(C13C_MAP.top, C13C_TOP_NAME, 'dungeon', t, { bgm: C13C_TRACKS.tower, indoor: true, bg2d: '#8ac0e8' });
  const P = TOP_POS13C;
  for (const d of P.down) warp(m, d, C13C_TOWER_MAP(4), TOWER_POS13C[3].back, 'down');
  putChests(m, rows);
  m.npcs.push(npc('c13c_west_witch', C13C_BOSS, [P.boss.x + 1, P.boss.y + 1], C13C_BOSS_ART.witch, 'c13c_witch_event',
    { big: true, show: { all: [C13C.monkeys], not: [C13C.witch] } }));
  trig(m, 'c13c_witch_event', P.scene, { all: [C13C.monkeys], not: [C13C.witch] });
  return m;
}

// ───── 今の マップに 足す 物（水の 都の 南西の 門。幕が 開いて いる 時の c12_act4 から）─────
function attachCapital(maps) {
  const m = maps[C13C_CAPITAL];
  if (!m) return;
  for (const p of CAPITAL_WEST13C) {
    m.gates.push({ x: p.x, y: p.y, open: T.STONE_PATH, flag: C13C_GATE_FLAG });
    warp(m, p, C13C_MAP.field, { x: FIELD_POS13C.arrive.x, y: FIELD_POS13C.arrive.y + (p.y - CAPITAL_WEST13C[0].y) }, 'left', { all: [C13C_GATE_FLAG] });
  }
  m.npcs.push(npc('c13c_west_guard', '南西の門の番兵', [CAPITAL_GUARD13C.x, CAPITAL_GUARD13C.y], 'palace_guard', 'c13c_west_guard', { dir: 'down', show: { all: [C13C_GATE_FLAG] } }));
  finish(m);
}

export function attachC13c(maps) {
  const built = [buildField(), buildTown(), buildVillage(), buildPeak(), ...[1, 2, 3, 4].map(buildTower), buildTop()];
  for (const m of built) {
    finish(m);
    maps[m.id] = m;
  }
  attachCapital(maps);
  // ルーラの 行き先（ウィンデル … 着いた あと）
  SEA_PLACES[C13C_MAP.town] = { name: C13C_TOWN_NAME, map: C13C_MAP.town, x: TOWN_POS13C.arrive.x + 1, y: TOWN_POS13C.arrive.y, rect: [0, 11, 40, 21], need: C13C.start };
  // お仕事いらい 62〜64（粉ひき村・ウィンデル。maps/work-quests17.js）
  attachWorkQuests17(maps);
}
export { C13C_MAP };
