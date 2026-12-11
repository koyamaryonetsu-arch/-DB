// 第4部 第1章 第1幕「流れついた手紙」（第120回 A班: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる）
// ※ ネタバレ注意（docs/plan-part4.md の 6）
// ・新しい マップ: オルカじいさんの 工房 c12a_house・ミドリナの 森の おく c12a_forest・砂に うもれた 大昔の 船 c12a_ship_b1〜b4・月の わたの 島 c12a_isle
// ・今の マップに 足す 物は、フラグで 出る 物だけ（フラグの ない 人には 何も かわらない。今の マップの 形は こわさない）:
//   星見の丘 … 場面 0 の マス（c11_act4 から。幕が 閉じて いる 間は 台本が から）/
//   カモメ港（風の海）… 港の 東の 工房の さん橋・工房・船台の 船（c12a_letter から。材料の 数で 骨組み → 船体 → 帆）/
//   ささやきの森の 北の はし … 森の おくへの 道（c12a_orca）/ コガネ地方の 砂ばく … うもれた 船の へさき・下への 口（c12a_orca）/
//   月の都（おもて）… 機織りの 2人（c12a_orca）・西の かべの そばの 小舟（c12a_weave。かべは こわさない）
// ・新しい なぞの しくみは 入れない（宝箱・はしご・おもい たるを おす くらい。たるは フラグで 動く 門 … gates）
import { T } from '../tiles.js?v=8f034712866a';
import { npc } from './npc.js?v=8f034712866a';
import { parseRows16 } from './past.js?v=8f034712866a';
import { ENCOUNTER_TABLES } from '../data/encounters.js?v=8f034712866a';
import { MEDAL_SPOT_BY_ID } from './casino.js?v=8f034712866a';
import { swapMedalId } from '../data/chest-swap.js?v=8f034712866a';
import { attachWorkQuests11 } from './work-quests11.js?v=8f034712866a';
import { PORT } from './sea.js?v=8f034712866a';
import { C12A, C12A_PARTS, C12A_ACT0, C12A_TRACKS } from './c12a-flags.js?v=8f034712866a';
import { C12A_MAP, C12A_MAP_IDS, C12A_MARK, C12A_TABLE, C12A_SEA, C12A_HILL, C12A_DESERT, C12A_CITY, C12A_ORCA_NAME, C12A_ELDER_NAME } from './c12a-names.js?v=8f034712866a';
import {
  HOUSE_ROWS, HOUSE_POS, PIER12A, SEA_POS12A, FOREST_ROWS, FOREST_POS, WRECK_ROWS, WRECK_POS, DESERT_POS12A, ISLE_ROWS, ISLE_POS,
  CITY_POS12A, HILL_POS12A, WOODS_POS12A,
} from './c12a-rows.js?v=8f034712866a';

export const CH12A_MAPS = [...C12A_MAP_IDS];
const { wood: WOOD, anchor: ANCHOR, sail: SAIL } = C12A_PARTS;

// ───── 物語の 宝箱（お金・素材・たね・小さな メダル だけ。装備は 入れない … 6-0）─────
// 置き場: 森 2・砂の 船 1〜4階 5・月の わたの 島 2。メダルは 1つ（砂の 船 4階）
export const C12A_CHESTS = {
  c12a_f1: { gold: 6000 }, // 森 西の すみ
  c12a_f2: { item: 'seed_hp', n: 2 }, // 森 東の すみ
  c12a_s1: { item: 'star_shard', n: 4 }, // 砂の 船 1階 東
  c12a_s2: { gold: 7000 }, // 1階 西
  c12a_s3: { item: 'seed_agi', n: 2 }, // 2階 北の 部屋
  c12a_s4: { item: 'silver_shard', n: 8 }, // 2階 東の 部屋
  c12a_s5: { item: 'seed_str', n: 2 }, // 3階 北
  c12a_s6: { item: 'star_shard', n: 4 }, // 3階 南の 部屋（おもい たるの 先）
  c12a_s7: { medal: true }, // 4階 船倉
  c12a_i1: { item: 'seed_mag', n: 2 }, // 月の わたの 島 西
  c12a_i2: { gold: 8000 }, // 島 北東
};
export const C12A_CHEST_LIST = Object.keys(C12A_CHESTS);
// 宝箱の 置き場（マップ → 行の 'c' の じゅん）
const CHEST_ORDER = {
  [C12A_MAP.forest]: ['c12a_f1', 'c12a_f2'],
  [C12A_MAP.wreck1]: ['c12a_s1', 'c12a_s2'],
  [C12A_MAP.wreck2]: ['c12a_s3', 'c12a_s4'],
  [C12A_MAP.wreck3]: ['c12a_s5', 'c12a_s6'],
  [C12A_MAP.wreck4]: ['c12a_s7'],
  [C12A_MAP.isle]: ['c12a_i2', 'c12a_i1'],
};
function chestOf(id, mapId, x, y) {
  const c = C12A_CHESTS[id];
  if (c.medal) {
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
    return { id, x, y, item: 'small_medal', medal };
  }
  return { id, x, y, ...c };
}
// 行の 中の その 文字の マス（上から、左から）
export const cells12a = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
function putChests(m, rows) {
  const ids = CHEST_ORDER[m.id] || [];
  cells12a(rows, 'c').forEach((p, i) => { if (ids[i]) m.chests.push(chestOf(ids[i], m.id, p.x, p.y)); });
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
  npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [],
  areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c12a', dark: false, ...extra,
});
// 魔物の 出る 所（walk の マス。quiet の まわり r マスは 出ない）
function monsters(m, table, walk, quiet, r = 2, n = 4) {
  m.zoneAt = (x, y) => (walk(x, y) && !near(quiet, x, y, r) ? tableOr(table, 'safe:wait') : 'safe:c12a');
  if (ENCOUNTER_TABLES[table]) m.spawnCounts = { [table]: n };
}
const at = (rows) => (x, y) => rows[y]?.[x];

// ───── オルカじいさんの 工房 ─────
const HOUSE_LEGEND = { E: T.FLOOR_WOOD, p: T.FLOOR_WOOD };
function buildHouse() {
  const t = parseRows16(HOUSE_ROWS, HOUSE_LEGEND);
  const m = base(C12A_MAP.house, `${C12A_ORCA_NAME}の工房`, 'dungeon', t, { bgm: C12A_TRACKS.letter, indoor: true, bg2d: '#1a120c' });
  const P = HOUSE_POS;
  for (const e of P.exit) warp(m, e, C12A_SEA, SEA_POS12A.back, 'down');
  m.npcs.push(npc('c12a_orca', C12A_ORCA_NAME, [P.orca.x, P.orca.y], 'c12a_orca', 'c12a_orca', { dir: 'down', show: { not: [C12A.parts] } }));
  m.npcs.push(npc('c12a_orca_in', C12A_ORCA_NAME, [P.orca.x, P.orca.y], 'c12a_orca', 'c12a_orca', { dir: 'down', show: { all: [C12A.octo] } }));
  m.actions.push({ x: P.plans.x, y: P.plans.y, script: 'c12a_plans' }, { x: P.plans.x + 1, y: P.plans.y, script: 'c12a_plans' });
  // 古い ポンプ（より道。maps/work-quests11.js が 人と だいほんを 足す）
  m.npcs.push(npc('fq_pump_spot', '古いポンプ', [P.pump.x, P.pump.y], 'c12a_pump', 'fq_pump_spot', { dir: 'down' }));
  return m;
}

// ───── ミドリナの 森の おく ─────
const FOREST_LEGEND = { '.': T.FOREST_FLOOR, c: T.FOREST_FLOOR, E: T.FOREST_FLOOR };
function buildForest() {
  const rows = FOREST_ROWS;
  const t = parseRows16(rows, FOREST_LEGEND);
  const m = base(C12A_MAP.forest, 'ミドリナの森の奥', 'dungeon', t, { bgm: C12A_TRACKS.forest, bg2d: '#0e1a10' });
  const P = FOREST_POS;
  for (const e of P.exit) warp(m, e, C12A_HILL, WOODS_POS12A.back, 'down');
  putChests(m, rows);
  // 横たわる 大木・森の 長老（ちから くらべの あとも 広場に いる）
  m.npcs.push(npc('c12a_bigtree', '森で一番古い大木', [P.tree.x + 0.5, P.tree.y], 'c12a_bigtree', 'c12a_bigtree', { big: true, show: { not: [WOOD] } }));
  m.npcs.push(npc('c12a_stump', '大木のあと', [P.tree.x + 0.5, P.tree.y], 'c12a_stump', 'c12a_bigtree', { big: true, show: { all: [WOOD] } }));
  m.npcs.push(npc('c12a_elder', C12A_ELDER_NAME, [P.elder.x + 0.5, P.elder.y], 'c12a_deer', 'c12a_elder', { dir: 'down' }));
  trig(m, 'c12a_elder_event', P.scene, { all: [C12A.orca], not: [WOOD] });
  const walk = (x, y) => '.,"'.includes(at(rows)(x, y));
  monsters(m, C12A_TABLE.forest, walk, [P.arrive, P.elder, P.tree, ...P.exit], 3);
  return m;
}

// ───── 砂に うもれた 大昔の 船 1〜4階 ─────
const WRECK_LEGEND = {
  q: T.SANDSTONE, W: T.WALL_WOOD, _: T.FLOOR_WOOD, s: T.SAND, O: T.BARREL, x: T.CRATE, '<': T.STAIRS_UP, '>': T.STAIRS_DOWN, c: T.FLOOR_WOOD, B: T.FLOOR_WOOD,
};
const WRECK_NAMES = ['上の甲板', '船室', '荷物の部屋', '船倉'];
function buildWreck(n) {
  const rows = WRECK_ROWS[n - 1];
  const t = parseRows16(rows, WRECK_LEGEND);
  const id = C12A_MAP[`wreck${n}`];
  const m = base(id, `砂にうもれた船　${n}階　${WRECK_NAMES[n - 1]}`, 'dungeon', t, { bgm: C12A_TRACKS.wreck, indoor: true, bg2d: '#1c140c', c12aWreck: n });
  const P = WRECK_POS[n - 1];
  // はしご（上 … 1階は 砂ばくへ・2〜4階は 上の 階の 下への はしごの 前へ）
  for (const u of P.up) {
    if (n === 1) warp(m, u, C12A_DESERT, DESERT_POS12A.back, 'down');
    else warp(m, u, C12A_MAP[`wreck${n - 1}`], WRECK_POS[n - 2].back, 'left');
  }
  for (const d of P.down) warp(m, d, C12A_MAP[`wreck${n + 1}`], WRECK_POS[n].arrive, 'down');
  putChests(m, rows);
  // おもい たる（しらべて おすと ころがって 道が あく。フラグで 動く 門）
  if (P.barrel) {
    const f = C12A_MARK[P.barrel.mark];
    m.gates.push({ x: P.barrel.x, y: P.barrel.y, closed: T.BARREL, levels: [[f, T.FLOOR_WOOD]] });
    m.gates.push({ x: P.barrel.to.x, y: P.barrel.to.y, closed: T.FLOOR_WOOD, levels: [[f, T.BARREL]] });
    m.actions.push({ x: P.barrel.x, y: P.barrel.y, script: `c12a_barrel${n}`, show: { not: [f] } });
  }
  // 4階: 大きな いかり・くぎの 箱・ポケット団の 場面
  if (n === 4) {
    m.npcs.push(npc('c12a_anchor_big', '大きないかり', [P.anchor.x + 0.5, P.anchor.y], 'c12a_anchor', 'c12a_anchor_look', { big: true, show: { not: [ANCHOR] } }));
    m.npcs.push(npc('c12a_nails', 'くぎの箱', [P.nails.x, P.nails.y], 'c12a_nails', 'c12a_anchor_look', { show: { not: [ANCHOR] } }));
    trig(m, 'c12a_pocket_event', P.scene, { all: [C12A.orca], not: [ANCHOR] });
  }
  // 魔物（1〜3階。はしご・たる・場面の まわりは 出ない）
  if (n < 4) {
    const quiet = [...P.up, ...P.down, P.arrive, P.back, ...(P.barrel ? [P.barrel, P.barrel.to] : [])].filter(Boolean);
    monsters(m, n === 3 ? C12A_TABLE.wreck3 : C12A_TABLE.wreck, (x, y) => '_s'.includes(at(rows)(x, y)), quiet, 2, 3);
  }
  return m;
}

// ───── 月の わたの 島 ─────
const ISLE_LEGEND = {
  ' ': T.C11A_SKY, '.': T.C11A_GROUND, ':': T.C11A_GRASS, '%': T.C11A_RIM, T: T.C11A_TREE, D: T.C11A_DOCK, c: T.C11A_GROUND, w: T.C11A_GRASS,
};
function buildIsle() {
  const rows = ISLE_ROWS;
  const t = parseRows16(rows, ISLE_LEGEND);
  const m = base(C12A_MAP.isle, '月のわたの島', 'dungeon', t, { bgm: C12A_TRACKS.cotton, c11aSky: true, bg2d: '#0c1030', sky3d: { bg: '#141a44', fog: 0x2a3060 } });
  const P = ISLE_POS;
  for (const d of P.dock) warp(m, d, C12A_CITY, CITY_POS12A.back, 'right');
  putChests(m, rows);
  // 月の わた（しらべると 1つ もらえる。帆が できたら もう 出ない）
  P.cotton.forEach((c, i) => {
    const f = C12A_MARK[`w${i + 1}`];
    m.npcs.push(npc(`c12a_cotton${i + 1}`, '月のわた', [c.x, c.y], 'c12a_cotton', `c12a_cotton${i + 1}`, { show: { all: [C12A_MARK.weave], not: [f, SAIL] } }));
  });
  const walk = (x, y) => '.:'.includes(at(rows)(x, y));
  monsters(m, C12A_TABLE.isle, walk, [P.arrive, ...P.dock, ...P.cotton], 2, 4);
  return m;
}

// ───── 今の マップに 足す 物 ─────
// 星見の丘: 場面 0（星の橋の まわり。c11_act4 から。幕が 閉じて いる 間は 台本が から）
// ささやきの森の 北の はし: 森の おくへの 道（c12a_orca）
function attachOverworld(maps) {
  const ow = maps[C12A_HILL];
  if (!ow) return;
  trig(ow, 'c12a_start_event', HILL_POS12A.scene, { all: [C12A_ACT0], not: [C12A.start] });
  const G = WOODS_POS12A.gate;
  ow.gates.push({ x: G.x, y: G.y, closed: T.PINE, open: T.FOREST_FLOOR, flag: C12A.orca });
  warp(ow, G, C12A_MAP.forest, FOREST_POS.arrive, 'up', { all: [C12A.orca] });
  ow.gateAt = new Map(ow.gates.map((g) => [g.y * ow.w + g.x, g]));
}
// カモメ港: 港の 東の 工房の さん橋（板の ゆか。c12a_letter から）・工房・船台の 船・船出の 場面
const SHIP_STAGES = (() => {
  const L = [WOOD, ANCHOR, SAIL];
  const out = [];
  out.push(['c12a_slip0', 'c12a_slip', { all: [C12A.letter], not: L }]);
  L.forEach((f, i) => out.push([`c12a_ship1_${i}`, 'c12a_ship1', { all: [f], not: L.filter((g) => g !== f) }]));
  L.forEach((f, i) => out.push([`c12a_ship2_${i}`, 'c12a_ship2', { all: L.filter((g) => g !== f), not: [f] }]));
  out.push(['c12a_ship3', 'c12a_ship3', { all: L, not: [C12A.octo] }]);
  out.push(['c12a_slip9', 'c12a_slip', { all: [C12A.octo] }]);
  return out;
})();
export const C12A_SHIP_STAGE_IDS = SHIP_STAGES.map((s) => s[0]);
export const inPier12a = (x, y) => x >= PIER12A.x && y >= PIER12A.y && x < PIER12A.x + PIER12A.w && y < PIER12A.y + PIER12A.h;
function attachSea(maps) {
  const sea = maps[C12A_SEA];
  if (!sea) return;
  const P = SEA_POS12A;
  for (let y = PIER12A.y; y < PIER12A.y + PIER12A.h; y++) {
    for (let x = PIER12A.x; x < PIER12A.x + PIER12A.w; x++) sea.gates.push({ x, y, closed: T.WATER, open: T.FLOOR_WOOD, flag: C12A.letter });
  }
  sea.npcs.push(npc('c12a_hut', `${C12A_ORCA_NAME}の工房`, [P.hut.x + 0.5, P.hut.y], 'c12a_hut', 'c12a_hut', { big: true, show: { all: [C12A.letter] } }));
  warp(sea, P.door, C12A_MAP.house, HOUSE_POS.arrive, 'up', { all: [C12A.letter] });
  for (const [id, sprite, show] of SHIP_STAGES) sea.npcs.push(npc(id, '船台の船', [P.ship.x + 0.5, P.ship.y], sprite, 'c12a_ship_look', { big: true, show }));
  sea.npcs.push(npc('c12a_ship_sea', '船', [P.float.x + 0.5, P.float.y], 'c12a_ship_done', 'c12a_ship_look', { big: true, show: { all: [C12A.octo] } }));
  // 材料が そろった あと、船の 横で 待つ じいさん（話すか 近づくと 船出の 日）
  sea.npcs.push(npc('c12a_orca_out', C12A_ORCA_NAME, [P.orca.x, P.orca.y], 'c12a_orca', 'c12a_orca', { dir: 'right', show: { all: [C12A.parts], not: [C12A.octo] } }));
  trig(sea, 'c12a_launch_event', { x: PIER12A.x + 1, y: P.stand.y, w: PIER12A.w - 2, h: 2 }, { all: [C12A.parts], not: [C12A.octo] });
  // さん橋の 上は 魔物が 出ない・名前は カモメ港・曲は 港
  const zone0 = sea.zoneAt, area0 = sea.areaName, bgm0 = sea.bgmAt;
  sea.zoneAt = (x, y, ...r) => (inPier12a(x, y) ? 'safe:c12a' : zone0(x, y, ...r));
  sea.areaName = (x, y, ...r) => (inPier12a(Math.floor(x), Math.floor(y)) ? 'カモメ港' : area0(x, y, ...r));
  // 曲: 第4部の 間（c12a_start 〜 c12_act1 の 前）は 港の 中と さん橋が F班の「船大工の港町」。ほかは 今の まま（c9a-field.js と 同じ やり方）
  const inPort = (x, y) => x >= PORT.x && y >= PORT.y && x < PORT.x + PORT.w && y < PORT.y + PORT.h;
  sea.bgmAt = (x, y, night, has, ...r) => {
    const tx = Math.floor(x), ty = Math.floor(y);
    if ((inPort(tx, ty) || inPier12a(tx, ty)) && has?.(C12A.start) && !has?.(C12A.act1)) return C12A_TRACKS.letter;
    if (inPier12a(tx, ty)) return 'town';
    return bgm0 ? bgm0(x, y, night, has, ...r) : undefined;
  };
  sea.gateAt = new Map(sea.gates.map((g) => [g.y * sea.w + g.x, g]));
}
// コガネ地方の 砂ばく: 砂から 出た 船の へさき・下への 口（c12a_orca）
function attachDesert(maps) {
  const m = maps[C12A_DESERT];
  if (!m) return;
  const P = DESERT_POS12A;
  // へさきの 絵（3×2マス）の 下は 砂岩に（コガネ地方の 大きな NPC は ボスの 姿 だけの きまりなので、絵は ふつうの 大きさ）
  m.npcs.push(npc('c12a_bow', '砂にうもれた船', [P.bow.x + 0.5, P.bow.y], 'c12a_bow', 'c12a_bow', { show: { all: [C12A.orca] } }));
  for (let y = P.bow.y - 1; y <= P.bow.y; y++) for (let x = P.bow.x - 1; x <= P.bow.x + 1; x++) if (x !== P.bow.x || y !== P.bow.y) m.gates.push({ x, y, closed: T.DESERT, open: T.SANDSTONE, flag: C12A.orca });
  m.gates.push({ x: P.hatch.x, y: P.hatch.y, closed: T.DESERT, open: T.C8C_HATCH, flag: C12A.orca });
  warp(m, P.hatch, C12A_MAP.wreck1, WRECK_POS[0].arrive, 'down', { all: [C12A.orca] });
  m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g]));
}
// 月の都（おもて）: 機織りの 2人（c12a_orca）・西の かべの そばの 小舟（c12a_weave。ふむと 島へ）
function attachCity(maps) {
  const F = maps[C12A_CITY];
  if (!F) return;
  const C = CITY_POS12A;
  const show = { all: [C12A.orca] };
  F.npcs.push(npc('c12a_weaver1', '機織りのシルク', [C.weaver1.x, C.weaver1.y], 'c11b_folkF2', 'c12a_weaver', { dir: 'down', show }));
  F.npcs.push(npc('c12a_weaver2', '機織りのツムギ', [C.weaver2.x, C.weaver2.y], 'c11b_folkF3', 'c12a_weaver', { dir: 'down', show }));
  F.npcs.push(npc('c12a_loom', '星の機織り機', [C.loom.x + 0.5, C.loom.y], 'c12a_loom', 'c12a_weaver', { show }));
  F.npcs.push(npc('c12a_boat', '月の小舟', [C.dock.x + 0.5, C.dock.y + 0.4], 'c12a_boat', 'c12a_boat', { solid: false, show: { all: [C12A_MARK.weave] } }));
  warp(F, C.dock, C12A_MAP.isle, ISLE_POS.arrive, 'up', { all: [C12A_MARK.weave] });
}

export function attachC12a(maps) {
  for (const m of [buildHouse(), buildForest(), buildWreck(1), buildWreck(2), buildWreck(3), buildWreck(4), buildIsle()]) {
    m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g]));
    maps[m.id] = m;
  }
  attachOverworld(maps);
  attachSea(maps);
  attachDesert(maps);
  attachCity(maps);
  // お仕事いらい 44〜46（工房の さん橋・工房の 中・港の 砂はま。maps/work-quests11.js）
  attachWorkQuests11(maps);
}
export { C12A_MAP };
