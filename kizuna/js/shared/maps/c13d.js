// 第4部 第2章 第4幕「四つの王の約束」（第127回 A班: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる）
// ※ ネタバレ注意（docs/plan-part4.md の 14）
// ・新しい マップ: まんなかの 湖 c13d_lake（大陸の まんなか。水の 都の 南。北の 岸の さん橋 → 船 → 話し合いの 島。南の 岸から からっぽの 谷が 見える）・
//   四つ角の 塔 c13d_tower_1〜3（4つの 国の 思い出の 間。しるしを 台に のせると 階段）・塔の 上の 円い 部屋 c13d_tower_top
// ・新しい なぞの しくみは 入れない（宝箱・階段・船の ワープ・フラグで 開く 門。しるしの 台は「しらべると フラグ」だけ … gates）
// ・今の マップに 足す 物: 水の 都の 南の 門と 番兵（場面 0 の あと）・王の 前の 場面 0 の マス（3つの 国を クリアした あと）
import { T } from '../tiles.js?v=b5ffe0e7bff6';
import { npc } from './npc.js?v=b5ffe0e7bff6';
import { parseRows16 } from './past.js?v=b5ffe0e7bff6';
import { ENCOUNTER_TABLES } from '../data/encounters.js?v=b5ffe0e7bff6';
import { MEDAL_SPOT_BY_ID } from './casino.js?v=b5ffe0e7bff6';
import { swapMedalId } from '../data/chest-swap.js?v=b5ffe0e7bff6';
import { SEA_PLACES } from './ch2.js?v=b5ffe0e7bff6';
import { CAPITAL_POS12C } from './c12c-rows.js?v=b5ffe0e7bff6';
import { attachWorkQuests18 } from './work-quests18.js?v=b5ffe0e7bff6';
import { C13D, C13D_NEED, C13D_TRACKS, C13D_TABLE } from './c13d-flags.js?v=b5ffe0e7bff6';
import {
  C13D_MAP, C13D_MAP_IDS, C13D_TOWER_MAPS, C13D_MARK, C13D_CAPITAL, C13D_KINGS, C13D_GANG_NAMES, C13D_GANG_ART,
  C13D_LAKE_NAME, C13D_ISLAND_NAME, C13D_SHORE_NAME, C13D_TOWER_NAME, C13D_TOP_NAME, C13D_VALLEY_NAME,
} from './c13d-names.js?v=b5ffe0e7bff6';
import {
  CAPITAL_SOUTH13D, CAPITAL_BACK13D, CAPITAL_GUARD13D, LAKE_ROWS13D, LAKE_POS13D, ISLAND_OVAL13D, VALLEY_BLOCK13D, LAKE_OVAL13D,
  TOWER_ROWS13D, TOWER_POS13D, TOP_ROWS13D, TOP_POS13D, TOP_TABLE13D,
} from './c13d-rows.js?v=b5ffe0e7bff6';

export const CH13D_MAPS = [...C13D_MAP_IDS];
// 水の 都の 南の 門が 開く フラグ（場面 0。幕が 閉じて いる 間は 場面 0 が 始まらないので だれも 持たない）
export const C13D_GATE_FLAG = C13D.start;

// ───── 物語の 宝箱（お金・素材・小さな メダル だけ。装備・たねは 入れない … test/seeds-r50 の めやす）─────
// 置き場: 湖の 岸 2・話し合いの 島 1・四つ角の 塔 1〜3階 5・塔の 上 1。メダルは 1つ（塔の 上）
export const C13D_CHESTS = {
  c13d_f1: { gold: 15000 }, // まんなかの 湖 西の 岸
  c13d_f2: { item: 'star_sand', n: 8 }, // 東の 岸
  c13d_i1: { item: 'silver_shard', n: 12 }, // 話し合いの 島 西
  c13d_k1: { gold: 15000 }, // 四つ角の 塔 1階 北東
  c13d_k2: { item: 'star_shard', n: 8 }, // 1階 南西
  c13d_k3: { gold: 15500 }, // 2階 南西
  c13d_k4: { item: 'land_shard', n: 10 }, // 3階 東の 間
  c13d_k5: { gold: 16000 }, // 3階 西の 間
  c13d_t1: { medal: true }, // 塔の 上
};
export const C13D_CHEST_LIST = Object.keys(C13D_CHESTS);
const CHEST_ORDER = {
  [C13D_MAP.lake]: ['c13d_f1', 'c13d_i1', 'c13d_f2'],
  [C13D_MAP.tower1]: ['c13d_k1', 'c13d_k2'],
  [C13D_MAP.tower2]: ['c13d_k3'],
  [C13D_MAP.tower3]: ['c13d_k4', 'c13d_k5'],
  [C13D_MAP.top]: ['c13d_t1'],
};
function chestOf(id, mapId, x, y) {
  const c = C13D_CHESTS[id];
  if (c.medal) {
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
    return { id, x, y, item: 'small_medal', medal };
  }
  return { id, x, y, ...c };
}
export const cells13d = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
// 宝箱は 上の 行から（同じ 行は 左から）の じゅん
function putChests(m, rows) {
  const ids = CHEST_ORDER[m.id] || [];
  cells13d(rows, 'c').forEach((p, i) => { if (ids[i]) m.chests.push(chestOf(ids[i], m.id, p.x, p.y)); });
}

const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe);
const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);
const warp = (m, from, map, to, dir, show) => {
  m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) });
  if (map !== m.id) (m.links = m.links || []).push({ x: from.x, y: from.y, to: map });
};
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const base = (id, name, kind, t, extra) => ({
  id, name, kind, w: t.w, h: t.h, tiles: t.tiles, gates: [],
  npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
  areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c13d', dark: false, ...extra,
});
const at = (rows) => (x, y) => rows[y]?.[x];
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };
const KING_KEYS = ['water', 'food', 'light', 'wind'];
const inOval = (o, x, y) => ((x - o.cx) / o.rx) ** 2 + ((y - o.cy) / o.ry) ** 2 <= 1;

// ───── まんなかの 湖（フィールド）─────
const LAKE_LEGEND = {
  M: T.MOUNTAIN, '.': T.GRASS, ',': T.FLOWERS, T: T.TREE, R: T.ROCK, '=': T.DIRT, s: T.SAND, c: T.GRASS, w: T.WATER, W: T.DEEP,
  d: T.C13D_PIER, b: T.C13D_BOAT, K: T.C13D_TOWER_OUTER, k: T.DOOR, F: T.C13D_MIST, v: T.C13D_VALLEY,
};
const LAKE_WALK = new Set(['.', ',', '=', 's', 'c']);
function buildLake() {
  const rows = LAKE_ROWS13D;
  const t = parseRows16(rows, LAKE_LEGEND);
  const m = base(C13D_MAP.lake, C13D_LAKE_NAME, 'field', t, { bgm: C13D_TRACKS.lake, ground: T.GRASS });
  const P = LAKE_POS13D;
  for (const p of P.north) warp(m, p, C13D_CAPITAL, { x: CAPITAL_BACK13D.x + (p.x - P.north[0].x), y: CAPITAL_BACK13D.y }, 'up');
  // 船（のると 向こう岸へ。同じ マップの 中の ワープ）
  for (const p of P.boatN) warp(m, p, C13D_MAP.lake, { x: P.pierI.x + (p.x - P.boatN[0].x), y: P.pierI.y }, 'down');
  for (const p of P.boatI) warp(m, p, C13D_MAP.lake, { x: P.pierN.x + (p.x - P.boatI[0].x), y: P.pierN.y }, 'up');
  for (const p of P.door) warp(m, p, C13D_TOWER_MAPS[0], TOWER_POS13D[0].arrive, 'up');
  putChests(m, rows);
  // 4人の 王（場面 1 の あと、塔の 前で 待つ。ボスの あとは 塔の 上の 円い 部屋）
  KING_KEYS.forEach((k, i) => {
    const [name, sprite] = C13D_KINGS[k];
    m.npcs.push(npc(`c13d_king_${k}`, name, [P.kings[i].x, P.kings[i].y], sprite, `c13d_king_${k}`, { dir: 'down', show: { all: [C13D.island], not: [C13D.shadow] } }));
  });
  // ポケット団（中ボスの あと 島に のこる）
  ['boss', 'mate', 'cat'].forEach((k, i) => m.npcs.push(npc(`c13d_gang_${k}`, C13D_GANG_NAMES[k], [P.gang[i].x, P.gang[i].y], C13D_GANG_ART[k], `c13d_gang_${k}`,
    { dir: 'left', show: { all: [C13D.pocket] } })));
  // 渡し守（北の 岸）は お仕事いらい 67 の 人（maps/work-quests18.js）
  // からっぽの 谷の きり（しらべる）
  for (const p of P.mist) m.actions.push({ x: p.x, y: p.y, script: 'c13d_mist' });
  for (const q of cells13d(rows, 'K')) m.actions.push({ x: q.x, y: q.y, script: 'c13d_tower_outer' });
  // 場面 1（島に 上がって すぐ）・場面 5（ボスの あと 切れた 時の つづき。南の 岸）
  trig(m, 'c13d_island_event', P.scene, { all: [C13D.start], not: [C13D.island] });
  trig(m, 'c13d_valley_event', { x: P.view.x - 1, y: P.view.y - 1, w: 4, h: 2 }, { all: [C13D.shadow], not: [C13D.act4] });
  const V = VALLEY_BLOCK13D, I = ISLAND_OVAL13D;
  m.labels = [
    { name: C13D_ISLAND_NAME, x: I.cx - I.rx, y: I.cy - I.ry, w: I.rx * 2 + 1, h: I.ry * 2 + 1 },
    { name: C13D_VALLEY_NAME, x: V.x0, y: V.y0, w: V.x1 - V.x0 + 1, h: V.y1 - V.y0 + 1 },
  ];
  const onIsland = (x, y) => inOval({ ...I, rx: I.rx + 1, ry: I.ry + 1 }, x, y);
  m.areaName = (x, y) => {
    const tx = Math.floor(x), ty = Math.floor(y);
    if (ty >= V.y0 - 2) return C13D_VALLEY_NAME;
    if (onIsland(tx, ty)) return ty >= 23 && tx >= 25 && tx <= 31 ? C13D_TOWER_NAME : C13D_ISLAND_NAME;
    if (ty > LAKE_OVAL13D.cy + LAKE_OVAL13D.ry - 2) return C13D_SHORE_NAME;
    return C13D_LAKE_NAME;
  };
  // 魔物: 岸の 歩ける 所（入口・さん橋・島・南の 岸の 谷を 見る 所の まわりは 出ない）
  const quiet = [P.arrive, ...P.north, P.pierN, ...P.boatN, P.view, ...P.mist];
  m.zoneAt = (x, y) => {
    if (!LAKE_WALK.has(at(rows)(x, y)) || onIsland(x, y) || near(quiet, x, y, 3) || near([P.view], x, y, 7)) return 'safe:c13d'; // 南の 岸の 場面 5 の まわりも 出ない
    return tableOr(C13D_TABLE.lake, 'safe:wait');
  };
  if (ENCOUNTER_TABLES[C13D_TABLE.lake]) m.spawnCounts = { [C13D_TABLE.lake]: 10 };
  return m;
}

// ───── 四つ角の 塔（1〜3階）─────
const TOWER_LEGEND = {
  '#': T.C13D_WALL, '.': T.C13D_FLOOR, c: T.C13D_FLOOR, r: T.C13D_RUG, '>': T.STAIRS_DOWN, E: T.DOOR,
  P: T.C13D_PEDESTAL, Q: T.C13D_PEDESTAL, S: T.C13D_STAIR_SHUT, D: T.C13D_DOOR_SHUT,
  f: T.C13D_DECO_WATER, h: T.C13D_DECO_FOOD, l: T.C13D_DECO_LIGHT, m: T.C13D_DECO_WIND,
};
const TOWER_FLOORS = ['1階　水の思い出の間', '2階　実りの思い出の間', '3階　明かりと風の思い出の間'];
// しるしを のせた 台の 絵・しらべる 物
const PED_TILE = { water: T.C13D_PED_WATER, food: T.C13D_PED_FOOD, light: T.C13D_PED_LIGHT, wind: T.C13D_PED_WIND };
const DECO = { f: 'water', h: 'food', l: 'light', m: 'wind' };
// 上への 階段が 出る フラグ（階の 番号 → フラグ）・3階の とびら
export const C13D_PASS_FLAG = { 1: C13D_MARK.water, 2: C13D_MARK.food, 3: C13D_MARK.wind };
export const C13D_DOOR_FLAG = C13D_MARK.light;
export function C13D_TOWER_MAP(n) { return C13D_TOWER_MAPS[n - 1]; }
function buildTower(n) {
  const rows = TOWER_ROWS13D[n - 1];
  const t = parseRows16(rows, TOWER_LEGEND);
  const m = base(C13D_TOWER_MAP(n), `${C13D_TOWER_NAME}　${TOWER_FLOORS[n - 1]}`, 'dungeon', t,
    { bgm: C13D_TRACKS.tower, indoor: true, bg2d: '#3a3a4a', c13dTower: n });
  const P = TOWER_POS13D[n - 1];
  // 階段（上 … しるしを のせると 出る。3階は 塔の 上へ / 下 … 下の 階の 上への 階段の 前へ）・1階の 外への とびら
  for (const u of P.up) {
    m.gates.push({ x: u.x, y: u.y, open: T.STAIRS_UP, flag: C13D_PASS_FLAG[n] });
    m.actions.push({ x: u.x, y: u.y, script: 'c13d_stair', show: { not: [C13D_PASS_FLAG[n]] } });
    if (n === 3) warp(m, u, C13D_MAP.top, TOP_POS13D.arrive, 'up');
    else warp(m, u, C13D_TOWER_MAP(n + 1), TOWER_POS13D[n].arrive, 'down');
  }
  for (const d of P.down) warp(m, d, C13D_TOWER_MAP(n - 1), TOWER_POS13D[n - 2].back, 'down');
  for (const o of P.out || []) warp(m, o, C13D_MAP.lake, LAKE_POS13D.doorBack, 'down');
  putChests(m, rows);
  // しるしの 台（しらべると フラグ。のせると 光る）
  for (const [k, x, y] of P.ped) {
    m.gates.push({ x, y, open: PED_TILE[k], flag: C13D_MARK[k] });
    m.actions.push({ x, y, script: `c13d_ped_${k}` });
  }
  // とびら（明かりの しるしで 開く）
  for (const d of P.door) {
    m.gates.push({ x: d.x, y: d.y, open: T.DOOR, flag: C13D_DOOR_FLAG });
    m.actions.push({ x: d.x, y: d.y, script: 'c13d_door', show: { not: [C13D_DOOR_FLAG] } });
  }
  // 4つの 国の 思い出（しらべる）
  for (const [ch, k] of Object.entries(DECO)) for (const q of cells13d(rows, ch)) m.actions.push({ x: q.x, y: q.y, script: `c13d_deco_${k}` });
  // 2階: 中ボス（ポケット団が 先回り）
  if (P.gang) {
    ['boss', 'mate', 'cat'].forEach((k, i) => m.npcs.push(npc(`c13d_gang_t${k}`, C13D_GANG_NAMES[k], [P.gang[i].x + 0.5, P.gang[i].y + 0.5], C13D_GANG_ART[k], 'c13d_pocket_event',
      { dir: 'left', show: { all: [C13D.island], not: [C13D.pocket] } })));
    trig(m, 'c13d_pocket_event', P.scene, { all: [C13D.island], not: [C13D.pocket] });
  }
  // 魔物（階段・とびら・台・場面の まわりは 出ない）
  const quiet = [...P.up, ...P.down, ...(P.out || []), P.arrive, P.back, ...P.door, ...P.ped.map(([, x, y]) => ({ x, y }))];
  const S = P.scene;
  const inScene = S ? (x) => x >= S.x - 1 : () => false;
  m.zoneAt = (x, y) => (['.', 'r'].includes(at(rows)(x, y)) && !inScene(x) && !near(quiet, x, y, 2) ? tableOr(C13D_TABLE.tower, 'safe:wait') : 'safe:c13d');
  if (ENCOUNTER_TABLES[C13D_TABLE.tower]) m.spawnCounts = { [C13D_TABLE.tower]: 3 };
  return m;
}

// ───── 塔の 上の 円い 部屋（話し合い・ボス）─────
const TOP_LEGEND = {
  O: T.C13D_ROUND_WALL, '.': T.C13D_ROUND_FLOOR, c: T.C13D_ROUND_FLOOR, r: T.C13D_RUG, x: T.C13D_WINDOW, '>': T.STAIRS_DOWN,
  Y: T.C13D_TABLE, y: T.C13D_TABLE_NE, Z: T.C13D_TABLE_SW, z: T.C13D_TABLE_SE,
};
function buildTop() {
  const rows = TOP_ROWS13D;
  const t = parseRows16(rows, TOP_LEGEND);
  const m = base(C13D_MAP.top, C13D_TOP_NAME, 'dungeon', t, { bgm: C13D_TRACKS.tower, indoor: true, bg2d: '#4a4458' });
  const P = TOP_POS13D;
  for (const d of P.down) warp(m, d, C13D_TOWER_MAP(3), TOWER_POS13D[2].back, 'down');
  putChests(m, rows);
  // ボスの あと: 4人の 王が 机を かこむ
  KING_KEYS.forEach((k, i) => {
    const [name, sprite] = C13D_KINGS[k];
    m.npcs.push(npc(`c13d_tking_${k}`, name, [P.kings[i].x + 0.5, P.kings[i].y + 0.5], sprite, `c13d_king_${k}`, { dir: i < 2 ? 'down' : 'up', show: { all: [C13D.shadow] } }));
  });
  for (const q of TOP_TABLE13D) m.actions.push({ x: q.x, y: q.y, script: 'c13d_table' });
  for (const q of cells13d(rows, 'x')) m.actions.push({ x: q.x, y: q.y, script: 'c13d_window' });
  // 場面 3〜4（話し合い → ほしがりの 影）。部屋の はば ぜんぶ
  trig(m, 'c13d_council_event', P.scene, { all: [C13D.pocket], not: [C13D.shadow] });
  return m;
}

// ───── 今の マップに 足す 物（水の 都の 南の 門・王の 前の 場面 0）─────
function attachCapital(maps) {
  const m = maps[C13D_CAPITAL];
  if (!m) return;
  for (const p of CAPITAL_SOUTH13D) {
    m.gates.push({ x: p.x, y: p.y, open: T.STONE_PATH, flag: C13D_GATE_FLAG });
    warp(m, p, C13D_MAP.lake, { x: LAKE_POS13D.arrive.x + (p.x - CAPITAL_SOUTH13D[0].x), y: LAKE_POS13D.arrive.y }, 'down', { all: [C13D_GATE_FLAG] });
  }
  m.npcs.push(npc('c13d_south_guard', '南の門の番兵', [CAPITAL_GUARD13D.x, CAPITAL_GUARD13D.y], 'palace_guard', 'c13d_south_guard', { dir: 'down', show: { all: [C13D_GATE_FLAG] } }));
  // 場面 0（3つの 国を クリアした あと、王の 前の マス）
  trig(m, 'c13d_start_event', CAPITAL_POS12C.kingScene, { all: [...C13D_NEED], not: [C13D.start] });
  finish(m);
}

export function attachC13d(maps) {
  const built = [buildLake(), ...[1, 2, 3].map(buildTower), buildTop()];
  for (const m of built) {
    finish(m);
    maps[m.id] = m;
  }
  attachCapital(maps);
  // ルーラの 行き先（まんなかの 湖の 北の 岸 … 島に 着いた あと）
  SEA_PLACES[C13D_MAP.lake] = { name: C13D_LAKE_NAME, map: C13D_MAP.lake, x: LAKE_POS13D.arrive.x + 1, y: LAKE_POS13D.arrive.y + 1, rect: [2, 2, 52, 40], need: C13D.island };
  // お仕事いらい 65〜67（話し合いの 島・水の 都・湖の 北の 岸・4つの 国の 町。maps/work-quests18.js）
  attachWorkQuests18(maps);
}
export { C13D_MAP };
