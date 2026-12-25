// 第5部 第1章 第3幕「ドンドコ村」（第153回 物語の 係）の マップを まとめる（maps/index.js の buildMaps で まぜる。第2幕の あと）
// ※ ネタバレ注意（docs/plan-part5.md の 6）
// ・太鼓の 村 c15c_village（南 … 木の 下の 広場 / 北 … 木の 上の つり橋。はしごで 行き来）・船の 入江 c15c_cove（いつも 夜）
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { parseRows16 } from './past.js';
import { C15B_MAP, PART5_C15B_OPEN } from './c15b-flags.js';
import { C15C, C15C_NEED, C15C_MAP, C15C_MAP_IDS, C15C_TRACKS, C15C_TABLE, C15C_BATTLE, C15C_SHOP_OPEN, PART5_C15C_OPEN } from './c15c-flags.js';
import { C15C_MARK, C15C_FOLK, C15C_VILLAGE_NAME, C15C_JUNGLE_NAME, C15C_FALL_NAME, C15C_CAVE_NAME, C15C_COVE_NAME } from './c15c-names.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { MEDAL_SPOT_BY_ID } from './casino.js';
import { SHOPS } from '../data/shops.js';
import { C15C_SHOP_ADD } from '../data/items-c15c.js';
import { swapMedalId } from '../data/chest-swap.js';
import { landName, landEntry } from '../land-names.js';
import { VIL_ROWS15C, VIL_POS15C, JUN_ROWS15C, JUN_POS15C, JUN_CHESTS15C, FALL_ROWS15C, FALL_POS15C, FALL_CHESTS15C, COVE_ROWS15C, COVE_POS15C } from './c15c-rows.js';

// 店: 野営地の ポケット屋に、太鼓の 村の 品（c15c_start から。第2幕と 同じ 形）
if (SHOPS.c15a_stall && !(SHOPS.c15a_stall.more || []).some((e) => e.show?.all?.[0] === C15C_SHOP_OPEN)) (SHOPS.c15a_stall.more ||= []).push({ show: { all: [C15C_SHOP_OPEN] }, items: [...C15C_SHOP_ADD], hello: '太鼓の村の、新しい品よ！\nドン、ドコ、ドンって、作ったの！' });

export const CH15C_MAPS = [...C15C_MAP_IDS];
export const C15C_CHESTS = {
  c15c_v1: { item: 'silver_shard', n: 16 }, c15c_v2: { gold: 26000 }, c15c_j1c: { item: 'land_shard', n: 14 }, c15c_j2c: { gold: 27000 }, c15c_j3c: { medal: true }, c15c_j4c: { item: 'star_shard', n: 13 }, c15c_j5c: { gold: 26000 },
  c15c_f1: { item: 'silver_shard', n: 18 }, c15c_f2: { gold: 28000 }, c15c_f3: { item: 'star_sand', n: 14 }, c15c_o1: { item: 'star_shard', n: 14 },
};
function putChests(m, list, ids) {
  list.forEach(([x, y], i) => {
    const id = ids[i], c = C15C_CHESTS[id];
    if (!c.medal) { m.chests.push({ id, x, y, ...c }); return; }
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: m.id, x, y, how: 'chest' };
    m.chests.push({ id, x, y, item: 'small_medal', medal });
  });
}
const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe);
const after = (f) => ({ all: [f] });
const warp = (m, from, map, to, dir, show) => { m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) }); (m.links = m.links || []).push({ x: from.x, y: from.y, to: map, ...(show ? { show } : {}) }); };
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const act = (m, x, y, script, show) => m.actions.push({ x, y, script, ...(show ? { show } : {}) });
const base = (id, name, rows, legend, extra) => {
  const t = parseRows16(rows, legend);
  return {
    id, name, kind: 'field', w: t.w, h: t.h, tiles: t.tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
    areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c15c', dark: false, c15: true, ...extra,
  };
};
const VIL = { c: T.C15C_CANOPY, d: T.C15C_DECK, '=': T.C15C_BRIDGE_H, '|': T.C15C_BRIDGE_V, H: T.C15C_LADDER, W: T.C15C_JWALL, m: T.C15C_MOSS, '*': T.C15C_FLOWERS, e: T.C15C_EARTH, r: T.C15C_ROOTS, T: T.C15C_JTREE, B: T.C15C_BROAD, O: T.C15C_ORCHID, w: T.C15C_WATER, p: T.C15C_PIER, D: T.C15C_BIGDRUM, S: T.C15C_DRUMS, t: T.C15C_TABLE, P: T.C15C_POT, 1: T.C15C_HOUSE1, 2: T.C15C_HOUSE2, 3: T.C15C_HOUSE3, G: T.C15C_GARDEN, b: T.C15C_BASKET, i: T.C15C_SIGN, L: T.C15C_LANTERN, o: T.C15C_POST, F: T.C15C_FILL };
const COVE = { a: T.C15A_SAND, n: T.C15A_WET, '~': T.C15A_SEA, W: T.C15C_JWALL, p: T.C15C_PIER, A: T.C15C_CAGE, Q: T.C15C_BARRELS, q: T.C15C_BARREL, x: T.C15C_SCRATE, l: T.C15C_SPOT, y: T.C15C_ANCHOR, R: T.C15C_POSTER, F: T.C15C_FILL };

// 村の 人（ふだんの 立つ 所）。合図の 先生 5人は、教える 所に いる
export const VIL_FOLK = { horn: [22, 49, 'down'], garden: [36, 39, 'left'], doko: [19, 34, 'down'], rope: [33, 17, 'left'], cook: [27, 45, 'down'], oodon: [28, 40, 'down'], master: [22, 40, 'right'], watch: [24, 7, 'down'], herb: [15, 45, 'down'], keeper: [41, 42, 'left'], fisher: [35, 46, 'down'], nurse: [12, 36, 'down'] };
const NIGHT_RING = { oodon: [25, 37, 'down'], master: [22, 39, 'right'], horn: [28, 40, 'left'], garden: [20, 41, 'right'], doko: [27, 42, 'left'], rope: [30, 42, 'left'], cook: [23, 44, 'up'], watch: [20, 37, 'right'], herb: [18, 43, 'right'], keeper: [22, 42, 'right'], fisher: [31, 40, 'left'], nurse: [28, 44, 'up'] };
function buildVillage() {
  const P = VIL_POS15C;
  const m = base(C15C_MAP.village, C15C_VILLAGE_NAME, VIL_ROWS15C, VIL, { outside: 'c15leaf', morning: { not: [C15C.feast] }, bgm: C15C_TRACKS.village, ground: T.C15C_MOSS, bg2d: '#1f5a3c', scenery: [{ k: 'bigtree', x: P.tree.x + 0.5, y: P.tree.y + 0.95 }] });
  for (const [k, [x, y, dir]] of Object.entries(VIL_FOLK)) for (const [p, show] of [['v', { not: [C15C.boss] }], ['x', { all: [C15C.act3] }]]) m.npcs.push(npc(`c15c_${p}_${k}`, C15C_FOLK[k].name, [x, y], C15C_FOLK[k].art, `c15c_v_${k}`, { dir, show }));
  // 太鼓の 夜: みんなが 大太鼓を かこむ（ボスの あと・夜の 場面まで）
  for (const [k, [x, y, dir]] of Object.entries(NIGHT_RING)) m.npcs.push(npc(`c15c_n_${k}`, C15C_FOLK[k].name, [x, y], `${C15C_FOLK[k].art}_warau`, `c15c_v_${k}`, { dir, show: { all: [C15C.boss], not: [C15C.act3] } }));
  m.nightGlow = [{ x: 24, y: 38, r: 3.4 }, { x: 17, y: 39, r: 2.4 }, { x: 33, y: 39, r: 2.4 }, { x: 25, y: 33, r: 2.6 }];
  for (const l of P.ladders) { warp(m, l.low, m.id, { x: l.up.x, y: l.up.y - 1 }, 'up'); warp(m, l.up, m.id, { x: l.low.x, y: l.low.y + 1 }, 'down'); }
  for (const d of P.south) warp(m, d, C15B_MAP.nest, { x: 17, y: 2 }, 'down');
  for (const d of P.east) warp(m, d, C15C_MAP.jungle, JUN_POS15C.arrive, 'right', after(C15C.feast));
  trig(m, 'c15c_east_shut', { x: 47, y: 37, w: 1, h: 5 }, { all: [C15C.start], not: [C15C.feast] });
  trig(m, 'c15c_night_event', { x: 12, y: 33, w: 27, h: 14 }, { all: [C15C.boss], not: [C15C.act3] }); trig(m, 'c15c_night_event', { x: 38, y: 38, w: 8, h: 3 }, { all: [C15C.boss], not: [C15C.act3] });
  putChests(m, [[9, 15], [40, 44]], ['c15c_v1', 'c15c_v2']);
  trig(m, 'c15c_arrive_event', { x: 21, y: 52, w: 8, h: 1 }, { all: [C15C_NEED], not: [C15C.start] });
  return m;
}
// 密林: つると 花は その場で 遊ぶ 物（world/qv-scenes-c15c3.js）
const JUN = { W: T.C15C_JWALL, m: T.C15C_MOSS, '*': T.C15C_FLOWERS, r: T.C15C_ROOTS, T: T.C15C_JTREE, B: T.C15C_BROAD, O: T.C15C_ORCHID, C: T.C15C_JCLIFF, w: T.C15C_WATER, v: T.C15C_LIANA, f: T.C15C_RIDEOPEN, R: T.C15C_POSTER, b: T.C15C_BASKET, k: T.C15C_MOSS };
function buildJungle() {
  const P = JUN_POS15C, rows = JUN_ROWS15C;
  const m = base(C15C_MAP.jungle, C15C_JUNGLE_NAME, rows, JUN, { bgm: C15C_TRACKS.jungle, ground: T.C15C_MOSS, outside: 'c15leaf', bg2d: '#1f5a3c' });
  for (const d of P.west) warp(m, d, C15C_MAP.village, VIL_POS15C.eastIn, 'left');
  for (const d of P.north) warp(m, d, C15C_MAP.fall, FALL_POS15C.arrive, 'up');
  putChests(m, JUN_CHESTS15C, ['c15c_j1c', 'c15c_j2c', 'c15c_j3c', 'c15c_j4c', 'c15c_j5c']);
  trig(m, 'c15c_wild_event', { x: 5, y: 40, w: 1, h: 22 }, { all: [C15C.feast], not: [C15C_MARK.wild] });
  P.clues.forEach((c, i) => { const id = `c15c_clue${i + 1}`; if (i < 2) act(m, c.x, c.y, id, after(C15C.feast)); trig(m, id, { x: c.x - 2, y: c.y - 1, w: 5, h: 4 }, { all: [C15C_MARK.wild], not: [C15C_MARK[`clue${i + 1}`]] }); });
  const quiet = [P.arrive, P.northIn, ...P.vines.flatMap((v) => [v.a, v.b]), ...P.blooms];
  m.zoneAt = (x, y) => ('m*'.includes(rows[y]?.[x]) && !quiet.some((q) => Math.abs(q.x - x) <= 3 && Math.abs(q.y - y) <= 3) ? tableOr(C15C_TABLE.jungle, 'safe:wait') : 'safe:c15c');
  if (ENCOUNTER_TABLES[C15C_TABLE.jungle]) m.spawnCounts = { [C15C_TABLE.jungle]: 10 };
  return m;
}
// 滝: 左 … 滝つぼ（とび石）/ 右 … 滝の うら
const FALL = { ...JUN, '~': T.C15C_FOAMW, s: T.C15C_STEP, g: T.C15C_WETROCK, X: T.C15C_CAVEWALL };
function buildFall() {
  const P = FALL_POS15C, rows = FALL_ROWS15C;
  const m = base(C15C_MAP.fall, C15C_FALL_NAME, rows, { ...FALL, k: T.C15C_WETROCK }, { bgm: C15C_TRACKS.jungle, ground: T.C15C_MOSS, outside: 'c15leaf', bg2d: '#1f5a3c', scenery: [14, 18, 22, 26, 30].map((x) => ({ k: 'fall0', x, y: 17.2 })) });
  for (const d of P.south) warp(m, d, C15C_MAP.jungle, P_NORTH, 'down');
  for (const d of P.into) warp(m, d, m.id, P.cave, 'up');
  for (const d of P.out) warp(m, d, m.id, P.back, 'down');
  for (const d of P.east) warp(m, d, C15C_MAP.cove, COVE_POS15C.arrive, 'right', after(C15C.jungle));
  putChests(m, FALL_CHESTS15C, ['c15c_f1', 'c15c_f2', 'c15c_f3']);
  trig(m, 'c15c_fall_event', { x: 0, y: 43, w: 44, h: 2 }, { all: [C15C.feast], not: [C15C_MARK.fall] });
  trig(m, 'c15c_peek_event', { ...P.scene, y: 6, h: 11 }, { all: [C15C_MARK.fall], not: [C15C.jungle] });
  act(m, 33, 38, 'c15c_plate_fall1', after(C15C_MARK.fall));
  for (const p of P.spring) act(m, p.x, p.y, 'c15c_spring', after(C15C_MARK.fall)); // 入江の 手前で 休める 水場（ボスの 前と 帰り道）
  m.areaName = (x) => (x >= 44 ? C15C_CAVE_NAME : landEntry('fall1') ? landName('fall1') : C15C_FALL_NAME);
  m.zoneAt = (x, y) => (x >= 44 && rows[y]?.[x] === 'g' && !(Math.abs(x - P.cave.x) <= 5 && y > 40) && x < 74 ? tableOr(C15C_TABLE.fall, 'safe:wait') : 'safe:c15c');
  if (ENCOUNTER_TABLES[C15C_TABLE.fall]) m.spawnCounts = { [C15C_TABLE.fall]: 6 };
  m.npcs.push(npc('c15c_drop_hook', '大きな釣り針', [61, 30], 'c15cx_hook', 'c15c_drop_hook', { solid: false, show: { all: [C15C.boss], not: [C15C_MARK.hook] } })); // 船団の 忘れ物
  return m;
}
const P_NORTH = JUN_POS15C.northIn;
// 船の 入江: おりは 1つずつ 開く（しるしが 立つと CAGE_OPEN に）
function buildCove() {
  const P = COVE_POS15C;
  const m = base(C15C_MAP.cove, C15C_COVE_NAME, COVE_ROWS15C, COVE, { bgm: C15C_TRACKS.cove, ground: T.C15A_SAND, outside: 'c15sea', night15: true, nightGlow: [{ x: 47, y: 33, r: 2.2 }, { x: 44, y: 36, r: 1.8 }, { x: 47, y: 30, r: 2.4, flag: C15C.sneak }, { x: 43, y: 28, r: 1.8, flag: C15C.sneak }], scenery: [{ not: C15C.boss, k: 'ship15c', x: P.ship.x + 0.5, y: P.ship.y + 0.9 }] });
  for (const d of P.west) warp(m, d, C15C_MAP.fall, FALL_POS15C.eastIn, 'left');
  putChests(m, [[56, 26]], ['c15c_o1']);
  trig(m, 'c15c_cage_event', { x: 39, y: 23, w: 16, h: 9 }, { all: [C15C.sneak], not: [C15C.mid] });
  trig(m, 'c15c_captain_event', { x: 40, y: 32, w: 12, h: 6 }, { all: [C15C.mid], not: [C15C.boss] });
  m.npcs.push(npc('c15c_cage_npc', 'からくりおり', [48, 28], `mon:${C15C_BATTLE.cage}`, 'c15c_cage_event', { big: true, show: { all: [C15C.sneak], not: [C15C.mid] } }));
  m.npcs.push(npc('c15c_drop_hat', '羽のついたぼうし', [45, 37], 'c15cx_hat', 'c15c_drop_hat', { solid: false, show: { all: [C15C.boss], not: [C15C_MARK.hat] } })); // さんばしの 先に 船長の 忘れ物
  // 魔物: ボスの あと だけ（見はりの 灯りを よける 遊びの 間と、おり・船長の 場面の 間は 出ない … world/c15c-steps.js の symBlock）
  m.zoneAt = (x, y) => (COVE_ROWS15C[y]?.[x] === 'a' && y < 30 && Math.hypot(x - P.arrive.x, y - P.arrive.y) > 7 ? tableOr(C15C_TABLE.cove, 'safe:wait') : 'safe:c15c');
  if (ENCOUNTER_TABLES[C15C_TABLE.cove]) m.spawnCounts = { [C15C_TABLE.cove]: 7 };
  P.cages.forEach((c, i) => m.gates.push({ x: c.x, y: c.y, open: T.C15C_CAGE_OPEN, closed: T.C15C_CAGE, flag: C15C_MARK[`cage${i + 1}`] }));
  return m;
}

export function attachC15c(maps) {
  for (const m of [buildVillage(), buildJungle(), buildFall(), buildCove()]) { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); maps[m.id] = m; }
  const n = maps[C15B_MAP.nest]; // 草が たおれた 丸い 所の 北 → 村
  if (n && PART5_C15B_OPEN && PART5_C15C_OPEN) for (const x of [16, 17, 18, 19]) warp(n, { x, y: 1 }, C15C_MAP.village, VIL_POS15C.arrive, 'up', after(C15C_NEED));
}
