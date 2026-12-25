// 第5部 第1章 第1幕「大きな足跡」（第150回 物語の 係）の マップを まとめる（maps/index.js の buildMaps で まぜる）
// ※ ネタバレ注意（docs/plan-part5.md）
// ・新しい マップ: 遠い 海 c15a_sea（船）・はじまりの 海岸 c15a_beach（野営地・川・大きな 巻き貝）・草の 海の 入口 c15a_grass（首長の 通り道・丘）・
//   貝がらの どうくつ c15a_cave_1〜3（うずまき。下から 上へ。3階の 貝の ふた … 太鼓を たたくと 開く）
// ・名前: 海岸・野営地・川・丘・どうくつの 名前は 家族が つける（shared/land-names.js）。場所の 名前は その時の 名前を 読む（getter）
// ・野営地は 幕が 進むと かってに 育つ（gates の levels と 人の show）
// ・今の マップに 足す 物: まつりの 村の 大きな 葉（場面 0）だけ。カモメ港の 船は 台本を つつむ（data/story-c15a.js）
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { parseRows16 } from './past.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { MEDAL_SPOT_BY_ID } from './casino.js';
import { swapMedalId } from '../data/chest-swap.js';
import { SEA_PLACES } from './ch2.js';
import { SHOPS } from '../data/shops.js';
import { C15A_SHOP_ADD, C15A_SHOP_TOOLS } from '../data/items-c15a.js';
import { landName, landEntry } from '../land-names.js';
import { C13D_GANG_NAMES, C13D_GANG_ART } from './c13d-names.js';
import { PART5_C15A_OPEN, C15A, C15A_NEED, C15A_MAP, C15A_MAP_IDS, C15A_CAVE_MAPS, C15A_TRACKS, C15A_TABLE, hideC15a } from './c15a-flags.js';
import {
  C15A_VILLAGE, C15A_MARK, C15A_WORK, C15A_WOODS, C15A_SEA_NAME, C15A_GRASS_NAME, C15A_FLOORS, C15A_CHIZU, C15A_CHIZU_ART, C15A_ORCA, C15A_ORCA_ART, C15A_ART, C15A_NIGHT_FINDS,
  C15A_YADO, C15A_CHOKI, C15A_PACHI,
} from './c15a-names.js';
import {
  SEA_ROWS15A, SEA_POS15A, BEACH_ROWS15A, BEACH_POS15A, BEACH_CHESTS15A, PRINTS15A, GRASS_ROWS15A, GRASS_POS15A, GRASS_CHESTS15A, HERD15A, GRASS_PRINTS15A,
  CAVE_ROWS15A, CAVE_POS15A, CAVE_CHESTS15A, CAVE_FINDS15A, caveBand15a,
} from './c15a-rows.js';

export const CH15A_MAPS = [...C15A_MAP_IDS];

// ───── 店（野営地の ムーサの 店。ランク 20 の 品 … data/items-c15a.js）─────
if (!SHOPS.c15a_stall) {
  SHOPS.c15a_stall = { name: 'ポケット屋　東の果て店', kind: 'general', keeper: C13D_GANG_NAMES.boss, hello: '海岸で拾った物を、\n三人で磨いて、作ったのよ！', items: [...C15A_SHOP_ADD, ...C15A_SHOP_TOOLS] };
  hideC15a(SHOPS, { c15a_stall: 1 }); // 幕が 開くまで 一覧に 出さない
}

// ───── 物語の 宝箱（お金・素材・小さな メダル だけ）─────
export const C15A_CHESTS = {
  c15a_t1: { gold: 20000 }, c15a_t2: { item: 'star_sand', n: 11 }, c15a_t3: { gold: 21000 }, c15a_t4: { item: 'silver_shard', n: 15 }, // 海岸
  c15a_g1c: { item: 'land_shard', n: 13 }, c15a_g2c: { gold: 21000 }, c15a_g3c: { item: 'star_shard', n: 11 }, c15a_g4c: { gold: 22000 }, // 草の 海
  c15a_s1: { gold: 22000 }, c15a_s2: { item: 'star_sand', n: 12 }, c15a_s3: { gold: 23000 }, c15a_s4: { item: 'silver_shard', n: 16 }, // どうくつ 1・2階
  c15a_s5: { medal: true }, c15a_s6: { item: 'land_shard', n: 14 }, // 3階（メダルは てっぺん）
};
const CHEST_AT = [
  [C15A_MAP.beach, BEACH_CHESTS15A, ['c15a_t1', 'c15a_t2', 'c15a_t3', 'c15a_t4']],
  [C15A_MAP.grass, GRASS_CHESTS15A, ['c15a_g1c', 'c15a_g2c', 'c15a_g3c', 'c15a_g4c']],
  [C15A_MAP.cave1, CAVE_CHESTS15A[0], ['c15a_s1', 'c15a_s2']],
  [C15A_MAP.cave2, CAVE_CHESTS15A[1], ['c15a_s3', 'c15a_s4']],
  [C15A_MAP.cave3, CAVE_CHESTS15A[2], ['c15a_s5', 'c15a_s6']],
];
function putChests(m) {
  for (const [id, list, ids] of CHEST_AT) if (id === m.id) list.forEach(([x, y], i) => {
    const c = C15A_CHESTS[ids[i]];
    if (!c.medal) { m.chests.push({ id: ids[i], x, y, ...c }); return; }
    const medal = swapMedalId(ids[i]);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: m.id, x, y, how: 'chest' };
    m.chests.push({ id: ids[i], x, y, item: 'small_medal', medal });
  });
}

const cells = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe);
const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);
const inR = (x, y, R) => x >= R.x && x < R.x + (R.w || 1) && y >= R.y && y < R.y + (R.h || 1);
const warp = (m, from, map, to, dir, show) => {
  m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x, y: to.y, dir }, ...(show ? { show } : {}) });
  (m.links = m.links || []).push({ x: from.x, y: from.y, to: map });
};
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const act = (m, x, y, script, show) => m.actions.push({ x, y, script, ...(show ? { show } : {}) });
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };
// name … 文字か 関数（家族が つけた 名前。いつも その時の 名前を 読む）
const base = (id, name, kind, t, extra) => {
  const nm = typeof name === 'function' ? name : () => name;
  const m = {
    id, kind, w: t.w, h: t.h, tiles: t.tiles, gates: [],
    npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
    areaName: () => nm(), spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c15a', dark: false, c15: true, ...extra,
  };
  Object.defineProperty(m, 'name', { get: nm, enumerable: true, configurable: true });
  return m;
};
const label = (name, R) => { const o = { x: R.x, y: R.y, w: R.w, h: R.h }; Object.defineProperty(o, 'name', { get: typeof name === 'function' ? name : () => name, enumerable: true }); return o; };
const named = (k) => () => landName(k);

// 発見帳の 物（花・虫・魚。見つけた 人が 名前を つける。相棒が かえって 発見帳を もらった あと）
export const FINDS15A = [
  ...['flower1', 'bug1', 'fish1', 'fish2', 'bug3'].map((k) => [C15A_MAP.beach, k, BEACH_POS15A.finds[k]]),
  ...['flower2', 'flower3', 'bug2'].map((k) => [C15A_MAP.grass, k, GRASS_POS15A.finds[k]]),
  [C15A_MAP.cave2, 'fish3', CAVE_FINDS15A.fish3], [C15A_MAP.cave3, 'flower4', CAVE_FINDS15A.flower4],
];
function putFinds(m) {
  for (const [id, k, p] of FINDS15A) if (id === m.id) {
    m.npcs.push(npc(`c15a_f_${k}`, '名もない物', [p.x, p.y], `c15ax_${k}`, `c15a_f_${k}`, { dir: 'down', solid: false, show: { all: [C15A.hatch, ...(C15A_NIGHT_FINDS.includes(k) ? ['@night'] : [])] } }));
  }
}

// ───── 遠い 海 ─────
function buildSea() {
  const t = parseRows16(SEA_ROWS15A, { '%': T.DEEP, '~': T.WATER, f: T.C15A_FOAM, '.': T.C15A_SAND, T: T.C15A_FERN });
  const m = base(C15A_MAP.sea, C15A_SEA_NAME, 'field', t, { sailable: true, ship: 'family_ship', bgm: C15A_TRACKS.land, ground: T.C15A_SAND });
  const P = SEA_POS15A;
  trig(m, 'c15a_to_kamome', { x: 0, y: 0, w: 1, h: m.h });
  m.links.push({ x: 0, y: P.arrive.y, to: 'sea' });
  trig(m, 'c15a_chart_event', P.chart, { all: [C15A.start], not: [C15A_MARK.chart] });
  trig(m, 'c15a_shadow_event', P.shadow, { all: [C15A_MARK.chart], not: [C15A_MARK.shadow] });
  trig(m, 'c15a_shore', P.shore);
  m.links.push({ x: P.shore.x, y: 20, to: C15A_MAP.beach });
  m.areaName = (x) => (x >= P.chart.x ? '海図の外' : C15A_SEA_NAME);
  m.labels = [label('海図は、ここまで', { x: P.chart.x - 2, y: 6, w: 6, h: 4 })];
  return m;
}

// ───── はじまりの 海岸 ─────
const BEACH_LEGEND = {
  '~': T.C15A_SEA, f: T.C15A_FOAM, w: T.C15A_WET, '.': T.C15A_SAND, ',': T.C15A_SHELL, i: T.C15A_PRINT, g: T.C15A_GRASS, '*': T.C15A_FLOWER, r: T.C15A_REED, F: T.C15A_FERN, T: T.C15A_TREE, P: T.C15A_PALM,
  U: T.C15A_UMBRELLA, R: T.C15A_ROCK, C: T.C15A_CLIFF, v: T.C15A_RIVER, s: T.C15A_STONE, p: T.C15A_POOL, m: T.C15A_POOLRIM, t: T.C15A_TRAIL, d: T.C15A_DRIFT, 2: T.C15A_SHELL2, B: T.C15A_BIGSHELL,
  X: T.C15AX_BASE, b: T.C15A_BUD, c: T.C15A_SAND,
};
const after = (f, more = {}) => ({ all: [f], ...more });
function buildBeach() {
  const rows = BEACH_ROWS15A, at = (x, y) => rows[y]?.[x];
  const t = parseRows16(rows, BEACH_LEGEND);
  const m = base(C15A_MAP.beach, named('beach'), 'field', t, {
    bgm: C15A_TRACKS.land, ground: T.C15A_SAND, prints: PRINTS15A, outside: 'c15sea', bg2d: '#1c6aa2',
    scenery: [{ k: 'tower', x: BEACH_POS15A.tower.x + 1, y: BEACH_POS15A.tower.y + 2 }],
  });
  const P = BEACH_POS15A;
  putChests(m);
  // 船（話すと カモメ港へ）
  m.npcs.push(npc('c15a_ship', '船', [P.ship.x + 0.5, P.ship.y], 'c12a_ship_done', 'c15a_ship', { big: true }));
  trig(m, 'c15a_land_event', { ...P.land, y: 0, h: m.h }, { all: [C15A.start], not: [C15A.land] });
  // 足跡の 水たまり・巻き貝・二枚貝・花・流木
  for (const p of PRINTS15A) for (let y = p.y - 4; y <= p.y + 4; y++) for (let x = p.x - 4; x <= p.x + 4; x++) if (at(x, y) === 'p') act(m, x, y, 'c15a_pool');
  for (const [ch, id] of [['B', 'bigshell'], ['2', 'shell2'], ['b', 'bud'], ['d', 'drift']]) for (const q of cells(rows, ch)) act(m, q.x, q.y, `c15a_x_${id}`);
  // 川
  trig(m, 'c15a_river_event', P.river, { all: [C15A.land], not: [C15A_MARK.river] });
  const RP = { x: P.river.x - 1, y: P.river.y - 1 }; // 川の 立て札（川を 見つけた あと）
  m.gates.push({ ...RP, open: T.C15A_BOARD, closed: T.C15A_SAND, flag: C15A_MARK.river });
  act(m, RP.x, RP.y, 'c15a_plate_river', after(C15A_MARK.river));
  // 火の 用意（まき 3・水・テント。上陸の あと、火が つくまで）
  const work = (f) => ({ all: [C15A.land], not: [f, C15A.camp] });
  P.woods.forEach((p, i) => m.npcs.push(npc(`c15a_wood${i + 1}`, 'かわいた流木', [p.x, p.y], 'c15ax_wood', `c15a_wood${i + 1}`, { solid: false, show: work(C15A_WOODS[i]) })));
  m.npcs.push(npc('c15a_water', '冷たい水', [P.water.x, P.water.y], 'mon:c9ad_glint', 'c15a_water', { solid: false, show: work(C15A_WORK.water) }));
  // ─ 野営地（幕が 進むと 育つ）─
  const lv = (x, y, levels, closed = T.C15A_SAND) => m.gates.push({ x, y, levels, closed });
  const N2 = [[1, 0, T.C15A_TENT_NE], [0, 1, T.C15A_TENT_SW], [1, 1, T.C15A_TENT_SE]];
  const TN = C15A_WORK.tent;
  // テント（たたんで ある → 立つ → 大きな テント → 葉っぱの 屋根の 小屋。大きな 絵は 左上の マスに）
  lv(P.tent.x, P.tent.y, [[C15A.act1, T.C15A_HUT], [C15A.grass, T.C15A_TENT2], [C15A.camp, T.C15A_TENT_NW], [TN, T.C15A_TENT_NW], [C15A.land, T.C15AX_TENTSPOT]]);
  for (const [dx, dy, id] of N2) lv(P.tent.x + dx, P.tent.y + dy, [[C15A.camp, id], [TN, id]]);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) act(m, P.tent.x + x, P.tent.y + y, 'c15a_tent', after(C15A.land));
  P.ropes.forEach((p, i) => { lv(p.x, p.y, [[C15A.camp, T.C15A_SAND], [TN, T.C15A_SAND], [C15A.land, T.C15AX_ROPE]]); act(m, p.x, p.y, 'c15a_tent', { all: [C15A.land], not: [TN, C15A.camp] }); void i; });
  // 2つめの テント（草の 海の あと。ポケット団）
  lv(P.tent2.x, P.tent2.y, [[C15A.grass, T.C15A_TENT_NW]]);
  for (const [dx, dy, id] of N2) lv(P.tent2.x + dx, P.tent2.y + dy, [[C15A.grass, id]]);
  // たき火・丸太・立て札・ねどこ・店・荷物・ふろ・ほした 服・太鼓
  lv(P.fire.x, P.fire.y, [[C15A.camp, T.C15A_FIRE], [C15A_MARK.lit, T.C15A_FIRE], [C15A.land, T.C15A_PIT]]);
  act(m, P.fire.x, P.fire.y, 'c15a_fire', after(C15A.land));
  for (const p of P.logs) { lv(p.x, p.y, [[C15A.land, T.C15A_LOG]]); act(m, p.x, p.y, 'c15a_x_log', after(C15A.land)); }
  lv(P.board.x, P.board.y, [[C15A.camp, T.C15A_BOARD]]); act(m, P.board.x, P.board.y, 'c15a_board', after(C15A.camp));
  lv(P.nest.x, P.nest.y, [[C15A.hatch, T.C15A_NEST]]);
  lv(P.stall.x, P.stall.y, [[C15A.grass, T.C15A_STALL]]); act(m, P.stall.x, P.stall.y, 'c15a_musa', after(C15A.grass));
  for (const p of P.crates) { lv(p.x, p.y, [[C15A.grass, T.C15A_CRATES]]); act(m, p.x, p.y, 'c15a_x_crates', after(C15A.grass)); }
  lv(P.bath.x, P.bath.y, [[C15A.mid, T.C15A_SHELL2]]); act(m, P.bath.x, P.bath.y, 'c15a_x_bath', after(C15A.mid));
  lv(P.line.x, P.line.y, [[C15A.hatch, T.C15AX_LINE]]); act(m, P.line.x, P.line.y, 'c15a_x_line', after(C15A.hatch));
  lv(P.drum.x, P.drum.y, [[C15A.act1, T.C15A_DRUM]]); act(m, P.drum.x, P.drum.y, 'c15a_campdrum', after(C15A.act1));
  m.nightGlow = [{ ...P.fire, r: 1.9, flag: C15A.camp }];
  // 人
  const Q = P.people;
  m.npcs.push(npc('c15a_orca', C15A_ORCA, [Q.orca.x, Q.orca.y], C15A_ORCA_ART, 'c15a_orca', { dir: 'right', show: after(C15A.land) }));
  m.npcs.push(npc('c15a_chizu', C15A_CHIZU, [Q.chizu.x, Q.chizu.y], C15A_CHIZU_ART, 'c15a_chizu', { dir: 'down', show: after(C15A.land) }));
  for (const [k, id, p] of [['boss', 'c15a_musa', Q.musa], ['mate', 'c15a_koji', Q.koji], ['cat', 'c15a_nyanji', Q.nyanji]]) m.npcs.push(npc(id, C13D_GANG_NAMES[k], [p.x, p.y], C13D_GANG_ART[k], id, { dir: 'down', show: after(C15A.grass) }));
  // 大きな 巻き貝（どうくつの 外）
  for (let x = 29; x <= 38; x++) act(m, x, 66, 'c15a_tower', P.caveDoor.some((d) => d.x === x) ? { not: [C15A_MARK.door] } : undefined);
  m.npcs.push(npc('c15a_smoke', '煙', [P.tower.x + 0.5, P.tower.y - 0.1], C15A_ART.smoke, 'c15a_tower', { solid: false, show: { all: [C15A.grass], not: [C15A.act1] } }));
  m.npcs.at(-1).deco = true; m.npcs.at(-1).lift = 9.5;
  trig(m, 'c15a_cave_event', P.caveFront, { all: [C15A.grass], not: [C15A_MARK.door] });
  for (const d of P.caveDoor) {
    m.gates.push({ x: d.x, y: d.y, open: T.C15A_SAND, closed: T.C15AX_BASE, flag: C15A_MARK.door });
    warp(m, d, C15A_MAP.cave1, { x: CAVE_POS15A[0].arrive.x, y: CAVE_POS15A[0].arrive.y }, 'left', after(C15A_MARK.door));
  }
  // 北東の はし（草の 海へ）
  P.north.forEach((d, i) => warp(m, d, C15A_MAP.grass, { x: GRASS_POS15A.arrive.x + (i > 1 ? 1 : 0), y: GRASS_POS15A.arrive.y }, 'up', after(C15A.hatch)));
  trig(m, 'c15a_north_wait', { x: P.north[0].x, y: 0, w: 4, h: 1 }, { not: [C15A.hatch] });
  putFinds(m);
  // 名前・曲・魔物
  const camp = P.campRect;
  m.areaName = (x, y) => (landEntry('camp') && inR(Math.floor(x), Math.floor(y), camp) ? landName('camp') : landName('beach'));
  m.bgmAt = (x, y, night, has) => (has?.(C15A.camp) && inR(Math.floor(x), Math.floor(y), { x: camp.x - 2, y: camp.y - 2, w: camp.w + 4, h: camp.h + 4 }) ? C15A_TRACKS.camp : C15A_TRACKS.land);
  m.labels = [label(named('beach'), { x: 24, y: 28, w: 14, h: 6 }), label(named('camp'), camp), label(named('river'), { x: 60, y: 45, w: 16, h: 4 }), label(named('cave'), { x: 28, y: 58, w: 12, h: 8 })];
  const quiet = [P.arrive, P.view, ...P.north, P.northBack, ...P.caveDoor, P.caveBack, P.water, ...P.woods];
  m.zoneAt = (x, y) => ('.,g*rti'.includes(at(x, y) || '#') && !inR(x, y, { x: camp.x - 3, y: camp.y - 3, w: camp.w + 6, h: camp.h + 6 }) && !near(quiet, x, y, 3) ? tableOr(C15A_TABLE.beach, 'safe:wait') : 'safe:c15a');
  if (ENCOUNTER_TABLES[C15A_TABLE.beach]) m.spawnCounts = { [C15A_TABLE.beach]: 10 };
  return m;
}

// ───── 草の 海の 入口 ─────
const GRASS_LEGEND = { K: T.C15A_THICK, t: T.C15A_TRAIL, a: T.C15A_TALL, g: T.C15A_GRASS, '*': T.C15A_FLOWER, h: T.C15A_HILLROCK, q: T.C15A_GPRINT, N: T.C15A_BONE, U: T.C15A_UMBRELLA, b: T.C15A_BUD, c: T.C15A_GRASS };
function buildGrass() {
  const rows = GRASS_ROWS15A, P = GRASS_POS15A, at = (x, y) => rows[y]?.[x];
  const m = base(C15A_MAP.grass, C15A_GRASS_NAME, 'field', parseRows16(rows, GRASS_LEGEND), {
    bgm: C15A_TRACKS.grass, ground: T.C15A_GRASS, prints: GRASS_PRINTS15A, herd: HERD15A, sniff: P.sniff, outside: 'c15grass', bg2d: '#4c9248',
  });
  putChests(m);
  P.south.forEach((d, i) => warp(m, d, C15A_MAP.beach, { x: BEACH_POS15A.northBack.x + (i > 1 ? 1 : 0), y: BEACH_POS15A.northBack.y }, 'down'));
  trig(m, 'c15a_grass_first', P.first, { all: [C15A.hatch], not: [C15A_MARK.first] });
  trig(m, 'c15a_herd_event', P.edge, { all: [C15A.hatch], not: [C15A_MARK.edge, C15A.grass] });
  trig(m, 'c15a_over_event', { ...P.over, x: P.over.x - 1, w: P.over.w + 1 }, { all: [C15A_MARK.edge], not: [C15A.grass] });
  trig(m, 'c15a_hill_event', P.top, { all: [C15A.grass], not: ['c15a_hl'] });
  for (const d of P.deep) trig(m, 'c15a_deep', d);
  // 丘の 立て札（丘に 名前を つけるか 聞かれた あと）・花・骨・迷子の チズ
  m.gates.push({ ...P.board, open: T.C15A_BOARD, closed: T.C15A_HILLROCK, flag: 'c15a_hl' });
  act(m, P.board.x, P.board.y, 'c15a_plate_hill', after('c15a_hl'));
  for (const [ch, id] of [['b', 'bud'], ['N', 'bone']]) for (const q of cells(rows, ch)) act(m, q.x, q.y, `c15a_x_${id}`);
  m.npcs.push(npc('c15a_chizu_g', C15A_CHIZU, [36, 51], C15A_CHIZU_ART, 'c15a_chizu_g', { dir: 'down', show: { all: [C15A.hatch], not: [C15A.grass] } }));
  putFinds(m);
  m.labels = [label(named('hill'), { x: 33, y: 5, w: 16, h: 8 })];
  const quiet = [...P.south, P.arrive, ...P.deep, { x: P.first.x + 4, y: P.first.y }, P.board];
  m.zoneAt = (x, y) => ('atg*q'.includes(at(x, y) || '#') && Math.abs(y - HERD15A.y) > 6 && !near(quiet, x, y, 4) ? tableOr(C15A_TABLE.grass, 'safe:wait') : 'safe:c15a');
  if (ENCOUNTER_TABLES[C15A_TABLE.grass]) m.spawnCounts = { [C15A_TABLE.grass]: 8 };
  return m;
}

// ───── 貝がらの どうくつ ─────
const CAVE_LEGEND = {
  '#': T.C15A_SWALL, '.': T.C15A_SFLOOR, c: T.C15A_SFLOOR, '=': T.C15A_SRAMP, o: T.C15A_PEARL, k: T.C15A_CORAL, '<': T.C15A_UPHOLE, '>': T.C15AX_DOWNHOLE, E: T.C15AX_DOWNHOLE, A: T.C15A_ASH, D: T.C15A_DRUM,
  L: T.C15AX_LID, I: T.C15AX_PICTURE, G: T.C15A_DRUM, ':': T.C15A_STOP, S: T.C15A_SKY, W: T.C15A_HORN,
};
function buildCave(n) {
  const rows = CAVE_ROWS15A[n - 1], P = CAVE_POS15A[n - 1], at = (x, y) => rows[y]?.[x];
  const t = parseRows16(rows.map((r) => (n === 3 ? r.replace(/c(?=[:c])/g, ':') : r)), CAVE_LEGEND);
  const m = base(C15A_CAVE_MAPS[n - 1], () => `${landName('cave')}　${C15A_FLOORS[n - 1]}`, 'dungeon', t, { bgm: C15A_TRACKS.shell, indoor: n < 3, bg2d: n < 3 ? '#1c1220' : '#a4dcf6', ...(n === 3 ? { outside: 'c15sky' } : {}), c15aCave: n });
  putChests(m);
  for (const [i, u] of P.up.entries()) warp(m, u, C15A_CAVE_MAPS[n], { x: CAVE_POS15A[n].arrive.x + (n === 1 ? i : 0), y: CAVE_POS15A[n].arrive.y }, n === 1 ? 'down' : 'right');
  for (const d of P.down) warp(m, d, C15A_CAVE_MAPS[n - 2], CAVE_POS15A[n - 2].back, n === 2 ? 'down' : 'right');
  for (const [i, o] of (P.out || []).entries()) warp(m, o, C15A_MAP.beach, { x: BEACH_POS15A.caveBack.x + i, y: BEACH_POS15A.caveBack.y }, 'down');
  for (const q of cells(rows, 'o')) act(m, q.x, q.y, n === 3 ? 'c15a_rest3' : 'c15a_x_pearl');
  // てっぺんの 階の 真珠は 休める。1・2階の 物と 見分けられる ように、手前に 湯気の 立つ 湯だまり（ここを 調べても 休める）
  if (n === 3) for (const [i, q] of cells(rows, 'o').entries()) {
    act(m, q.x, q.y + 1, 'c15a_rest3');
    m.npcs.push({ ...npc(`c15a_yu${i}`, '温かい水', [q.x, q.y + 1], 'c15ax_yu', 'c15a_rest3', { solid: false }), deco: true });
  }
  if (n === 2) {
    act(m, P.ash.x, P.ash.y, 'c15a_ash');
    act(m, P.drum.x, P.drum.y, 'c15a_drum');
    // きょうだいの 大ガニ（うずの 道を ふさいで いる。仲直りの あとは、道の はしで ならんで いる）
    const show = { not: [C15A.mid] };
    m.npcs.push(npc('c15a_choki', C15A_CHOKI, [P.boss.x, P.boss.y], C15A_ART.twin, 'c15a_twin_event', { dir: 'left', big: true, show }));
    m.npcs.push(npc('c15a_pachi', C15A_PACHI, [P.boss.x + 3, P.boss.y], C15A_ART.twin2, 'c15a_twin_event', { dir: 'left', big: true, show }));
    for (const c of caveBand15a(rows, P.band)) trig(m, 'c15a_twin_event', c, { not: [C15A.mid] });
  }
  if (n === 3) {
    for (const d of P.lid) { m.gates.push({ x: d.x, y: d.y, open: T.C15A_SFLOOR, flag: C15A_MARK.lid }); act(m, d.x, d.y, 'c15a_lid', { not: [C15A_MARK.lid] }); }
    act(m, P.picture.x, P.picture.y, 'c15a_picture');
    act(m, P.drum.x, P.drum.y, 'c15a_bigdrum');
    act(m, P.horn.x, P.horn.y, 'c15a_horn');
    m.npcs.push(npc('c15a_hermit', '貝の主', [P.boss.x + 0.5, P.boss.y], C15A_ART.hermit, 'c15a_hermit_talk', { dir: 'down', big: true }));
    trig(m, 'c15a_hermit_event', P.scene, { all: [C15A.mid], not: [C15A.act1] });
    m.npcs.push(npc('c15a_iron', '四角い足跡', [P.iron.x, P.iron.y], C15A_ART.iron, 'c15a_iron', { solid: false, show: after(C15A.act1) }));
    m.nightGlow = [];
  }
  putFinds(m);
  const quiet = [...P.up, ...P.down, ...(P.out || []), P.arrive, ...(P.back ? [P.back] : []), ...(P.ash ? [P.ash, P.drum] : []), ...(P.lid || [])];
  m.zoneAt = (x, y) => ('.='.includes(at(x, y) || '#') && !near(quiet, x, y, 2) && !(P.boss && n === 2 && near([P.boss, P.before], x, y, 6)) ? tableOr(C15A_TABLE.cave, 'safe:wait') : 'safe:c15a');
  if (ENCOUNTER_TABLES[C15A_TABLE.cave]) m.spawnCounts = { [C15A_TABLE.cave]: n === 3 ? 2 : 4 };
  return m;
}

// ───── 今の マップに 足す 物 ─────
export const LEAF15A = { x: 25, y: 24, rect: { x: 10, y: 24, w: 21, h: 2 } }; // まつりの 村: 食卓の 南（大倉から 北へ 行く 道の はば。村へ 来た 人は 食卓を 通る）
// 幕が 閉じて いる 間は 置かない（家族は もう c14_clear を 持って いる。離れて いる 人が ふむと「リーダーと 一緒に」が 出て しまう）。テストは test/c15a-play.js が よぶ
export function attachVillage(maps) {
  const m = maps[C15A_VILLAGE];
  if (!m) return;
  trig(m, 'c15a_start_event', LEAF15A.rect, { all: [C15A_NEED], not: [C15A.start] });
  trig(m, 'c15a_start_event', { x: 12, y: 5, w: 6, h: 1 }, { all: [C15A_NEED], not: [C15A.start] }); // 村に 入って すぐ
}

export function attachC15a(maps) {
  for (const m of [buildSea(), buildBeach(), buildGrass(), ...[1, 2, 3].map(buildCave)]) {
    finish(m);
    maps[m.id] = m;
  }
  if (PART5_C15A_OPEN) attachVillage(maps);
  // ルーラの 行き先（野営地。名前は 家族が つけた 名前）
  const C = BEACH_POS15A.campRect;
  const place = { map: C15A_MAP.beach, x: BEACH_POS15A.fire.x, y: BEACH_POS15A.fire.y + 3, rect: [C.x, C.y, C.w, C.h], need: C15A.camp };
  Object.defineProperty(place, 'name', { get: named('camp'), enumerable: true });
  SEA_PLACES[C15A_MAP.beach] = place;
}
