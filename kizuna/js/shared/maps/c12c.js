// 第4部 第1章 第3幕「水をためる国」（第122回 A班: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる）
// ※ ネタバレ注意（docs/plan-part4.md の 8）
// ・新しい マップ: かれ川の 道 c12c_field（しおさいの 港の 東。かれた 川の 谷）・かれ川の 村 c12c_village・水の 都 アクアリア c12c_capital・
//   大ダム c12c_dam_b1〜b4（機械の 通路）・制御室 c12c_dam_b5
// ・しかけは「レバーで シャッターを 開ける」だけ（しらべて 引くと フラグで 動く 門 … gates。新しい しくみでは ない）
// ・水門を 開けた あと（c12c_flow）: かれた 川が 川に・ダムから 水が 流れ落ちる・村の 井戸が あふれる・しおさいの 港の 川にも 水（どれも gates）
// ・今の マップに 足す 物: しおさいの 港の 東の さく（c12c_start で 開く）と 場面 0 の マス・港の 川（どれも c12_act2 から）
import { T } from '../tiles.js?v=a6da5a1da926';
import { npc } from './npc.js?v=a6da5a1da926';
import { parseRows16 } from './past.js?v=a6da5a1da926';
import { ENCOUNTER_TABLES } from '../data/encounters.js?v=a6da5a1da926';
import { MEDAL_SPOT_BY_ID } from './casino.js?v=a6da5a1da926';
import { swapMedalId } from '../data/chest-swap.js?v=a6da5a1da926';
import { SEA_PLACES } from './ch2.js?v=a6da5a1da926';
import { SHOPS } from '../data/shops.js?v=a6da5a1da926';
import { C12C_CAPITAL_ARMS, C12C_CAPITAL_TOOLS } from '../data/items-c12c.js?v=a6da5a1da926';
import { attachWorkQuests13 } from './work-quests13.js?v=a6da5a1da926';
import { C12C, C12C_ACT0, C12C_TRACKS, C12C_TABLE, C12C_SHOP } from './c12c-flags.js?v=a6da5a1da926';
import {
  C12C_MAP, C12C_MAP_IDS, C12C_DAM_MAPS, C12C_MARK, C12C_PORT, C12C_KING, C12C_MIO, C12C_GRANNY, C12C_DOCTOR, C12C_MACHINE_NAME, C12C_BUBBLE_NAME,
  C12C_VILLAGE_NAME, C12C_CAPITAL_NAME, C12C_FIELD_NAME, C12C_DAM_NAME,
} from './c12c-names.js?v=a6da5a1da926';
import {
  FIELD_ROWS12C, FIELD_POS12C, SPILL12C, isRiver12c, VILLAGE_ROWS12C, VILLAGE_POS12C, CAPITAL_ROWS12C, CAPITAL_POS12C, DAM_ROWS12C, DAM_POS12C,
} from './c12c-rows.js?v=a6da5a1da926';
import { TOWN_ROWS12B } from './c12b-rows.js?v=a6da5a1da926';

export const CH12C_MAPS = [...C12C_MAP_IDS];

// ───── 物語の 宝箱（お金・素材・たね・小さな メダル だけ。装備は 入れない … 8-0）─────
// 置き場: かれ川の 道 2・かれ川の 村 1・大ダム 1〜4階 8。メダルは 1つ（ダム 4階）
export const C12C_CHESTS = {
  c12c_f1: { gold: 9000 }, // かれ川の 道 西の 谷
  c12c_f2: { item: 'star_sand', n: 5 }, // かれ川の 道 南の 野原
  c12c_v1: { item: 'land_shard', n: 6 }, // かれ川の 村 南の 畑
  c12c_d1: { item: 'silver_shard', n: 10 }, // ダム 1階 北東
  c12c_d2: { gold: 9500 }, // 1階 南西
  c12c_d3: { item: 'land_shard', n: 5 }, // 2階 部屋の 中（たねは 物語の 地図で ふやさない … test/seeds-r50）
  c12c_d4: { item: 'star_shard', n: 5 }, // 2階 南西
  c12c_d5: { gold: 10000 }, // 3階 北東
  c12c_d6: { item: 'star_sand', n: 6 }, // 3階 南西
  c12c_d7: { medal: true }, // 4階 部屋の 中
  c12c_d8: { gold: 10500 }, // 4階 南東
};
export const C12C_CHEST_LIST = Object.keys(C12C_CHESTS);
const CHEST_ORDER = {
  [C12C_MAP.field]: ['c12c_f1', 'c12c_f2'],
  [C12C_MAP.village]: ['c12c_v1'],
  [C12C_MAP.dam1]: ['c12c_d1', 'c12c_d2'],
  [C12C_MAP.dam2]: ['c12c_d3', 'c12c_d4'],
  [C12C_MAP.dam3]: ['c12c_d5', 'c12c_d6'],
  [C12C_MAP.dam4]: ['c12c_d7', 'c12c_d8'],
};
function chestOf(id, mapId, x, y) {
  const c = C12C_CHESTS[id];
  if (c.medal) {
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
    return { id, x, y, item: 'small_medal', medal };
  }
  return { id, x, y, ...c };
}
export const cells12c = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
function putChests(m, rows) {
  const ids = CHEST_ORDER[m.id] || [];
  cells12c(rows, 'c').forEach((p, i) => { if (ids[i]) m.chests.push(chestOf(ids[i], m.id, p.x, p.y)); });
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
  areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c12c', dark: false, ...extra,
});
const at = (rows) => (x, y) => rows[y]?.[x];
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };
// 水門を 開けると 川に 水が もどる（かれた 川の マス → 川）
const flowRiver = (m, rows, ch = 'r') => { for (const p of cells12c(rows, ch)) m.gates.push({ x: p.x, y: p.y, open: T.WATER, flag: C12C.flow }); };

// ───── かれ川の 道（フィールド。かれた 川の 谷）─────
const FIELD_LEGEND = {
  M: T.MOUNTAIN, '.': T.GRASS, ',': T.FLOWERS, '"': T.TALLGRASS, h: T.HILL, T: T.TREE, R: T.ROCK, '=': T.DIRT, r: T.C12B_DRY_RIVER, '-': T.BRIDGE_H,
  c: T.GRASS, Z: T.C12C_DAM_FACE, d: T.C12C_DAM_DOOR, q: T.CANAL_WATER, '#': T.WALL_STONE, Q: T.FOUNTAIN, W: T.WALL_WOOD, ':': T.STONE_PATH,
};
// 魔物が 出る マス（川の そこは 入れない … 水が もどると 川に なる ので）
const FIELD_WALK = new Set(['.', ',', '"', 'h', '=', '-', 'c', ':']);
function buildField() {
  const rows = FIELD_ROWS12C;
  const t = parseRows16(rows, FIELD_LEGEND);
  const m = base(C12C_MAP.field, C12C_FIELD_NAME, 'field', t, { bgm: C12C_TRACKS.field, ground: T.GRASS });
  const P = FIELD_POS12C;
  // 川（水門を 開けると 水が もどる）・ダムから 流れ落ちる 水・点検の 戸（王の 話の あと 開く）
  flowRiver(m, rows);
  for (let y = SPILL12C.y0; y <= SPILL12C.y1; y++) for (const x of [SPILL12C.x, SPILL12C.x + 1]) m.gates.push({ x, y, open: T.C12C_SPILLWAY, flag: C12C.flow });
  for (const p of P.door) m.gates.push({ x: p.x, y: p.y, open: T.C12C_DAM_DOOR_OPEN, flag: C12C.king });
  // 行き来（西の はし … しおさいの 港・村の 西と 東・都の 門・ダムの 戸）
  for (const p of P.west) warp(m, p, C12C_PORT, { x: 27, y: p.y - 10 }, 'left');
  for (const p of P.villageW) warp(m, p, C12C_MAP.village, VILLAGE_POS12C.arriveW, 'right');
  for (const p of P.villageE) warp(m, p, C12C_MAP.village, VILLAGE_POS12C.arriveE, 'left');
  for (const p of P.capital) warp(m, p, C12C_MAP.capital, CAPITAL_POS12C.arrive, 'right');
  for (const p of P.door) {
    warp(m, p, C12C_MAP.dam1, DAM_POS12C[0].arrive, 'down', { all: [C12C.king] });
    m.actions.push({ x: p.x, y: p.y, script: 'c12c_dam_door', show: { not: [C12C.king] } });
  }
  putChests(m, rows);
  m.labels = [
    { name: C12C_VILLAGE_NAME, x: 23, y: 12, w: 8, h: 7 },
    { name: C12C_CAPITAL_NAME, x: 50, y: 12, w: 12, h: 16 },
    { name: C12C_DAM_NAME, x: 30, y: 3, w: 32, h: 4 },
  ];
  m.areaName = (x, y) => {
    const tx = Math.floor(x), ty = Math.floor(y);
    if (ty <= 8 && tx >= 30) return C12C_DAM_NAME;
    if (tx >= 49 && ty >= 11 && ty <= 28) return C12C_CAPITAL_NAME;
    if (tx >= 23 && tx <= 30 && ty >= 13 && ty <= 18) return C12C_VILLAGE_NAME;
    return C12C_FIELD_NAME;
  };
  // 魔物: 歩ける 所（入口・戸・はしの まわりは 出ない）
  const quiet = [P.arrive, ...P.west, ...P.villageW, ...P.villageE, P.backW, P.backE, ...P.capital, P.capitalBack, ...P.door, P.doorBack];
  m.zoneAt = (x, y) => (FIELD_WALK.has(at(rows)(x, y)) && x > 2 && !near(quiet, x, y, 3) ? tableOr(C12C_TABLE.field, 'safe:wait') : 'safe:c12c');
  if (ENCOUNTER_TABLES[C12C_TABLE.field]) m.spawnCounts = { [C12C_TABLE.field]: 10 };
  return m;
}
export const riverCells12c = () => cells12c(FIELD_ROWS12C, 'r').filter((p) => isRiver12c(p.x, p.y));

// ───── かれ川の 村 ─────
const VILLAGE_LEGEND = { r: T.C12B_DRY_RIVER, w: T.C12C_WELL_DRY, h: T.DIRT, c: T.GRASS, '|': T.BRIDGE_V };
function buildVillage() {
  const rows = VILLAGE_ROWS12C;
  const t = parseRows16(rows, VILLAGE_LEGEND);
  const m = base(C12C_MAP.village, C12C_VILLAGE_NAME, 'town', t, { bgm: C12C_TRACKS.village });
  const P = VILLAGE_POS12C;
  for (const p of P.west) warp(m, p, C12C_MAP.field, FIELD_POS12C.backW, 'left');
  for (const p of P.east) warp(m, p, C12C_MAP.field, FIELD_POS12C.backE, 'right');
  // 井戸（水が もどると あふれる）・川
  m.gates.push({ x: P.well.x, y: P.well.y, open: T.C12C_WELL_FULL, flag: C12C.flow });
  m.actions.push({ x: P.well.x, y: P.well.y, script: 'c12c_well' });
  flowRiver(m, rows);
  putChests(m, rows);
  m.npcs.push(npc('c12c_granny', C12C_GRANNY, [P.granny.x, P.granny.y], 'onsen_granny', 'c12c_granny', { dir: 'down' }));
  m.npcs.push(npc('c12c_chief', '村長のカワベ', [P.chief.x, P.chief.y], 'mayor', 'c12c_chief', { dir: 'down' }));
  m.npcs.push(npc('c12c_inn', '宿屋のおじさん', [P.inn.x, P.inn.y], 'farmer', 'c12c_inn', { dir: 'down' }));
  P.folks.forEach((f, i) => m.npcs.push(npc(`c12c_vfolk${i + 1}`, ['畑のおじさん', '水くみの子ども', '畑のおばさん', '村の子ども'][i], [f.x, f.y],
    ['farmer', 'boy', 'woman', 'girl'][i], `c12c_vfolk${i + 1}`, { dir: 'down', wander: 0 })));
  // 水が もどった あと: ミオが おばあちゃんの 家に 来て いる
  m.npcs.push(npc('c12c_mio_v', C12C_MIO, [P.mio.x, P.mio.y], 'c12c_mio', 'c12c_mio', { dir: 'right', show: { all: [C12C.act3] } }));
  m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));
  trig(m, 'c12c_village_event', P.sceneW, { all: [C12C.start], not: [C12C.village] });
  trig(m, 'c12c_end_event', P.sceneE, { all: [C12C.flow], not: [C12C.act3] });
  trig(m, 'c12c_end_event', P.sceneW, { all: [C12C.flow], not: [C12C.act3] });
  return m;
}

// ───── 水の 都 アクアリア ─────
const CAPITAL_LEGEND = { q: T.CANAL_WATER, Z: T.C12C_THRONE, p: T.PILLAR, k: T.BOOKSHELF };
// 店（品ぞろえは B班の data/items-c12c.js。ランク 17 の まま）
if (!SHOPS[C12C_SHOP.arms]) {
  SHOPS[C12C_SHOP.arms] = { name: 'アクアリアの武器と防具の店', kind: 'arms', keeper: '店のあるじ', hello: 'いらっしゃい！\n水の都の、自慢の品だよ。', items: [...C12C_CAPITAL_ARMS] };
}
if (!SHOPS[C12C_SHOP.tools]) {
  SHOPS[C12C_SHOP.tools] = { name: 'アクアリアの道具屋', kind: 'item', keeper: '道具屋のむすめ', hello: 'いらっしゃいませ。\n旅の道具なら、おまかせください。', items: [...C12C_CAPITAL_TOOLS] };
}
function buildCapital() {
  const rows = CAPITAL_ROWS12C;
  const t = parseRows16(rows, CAPITAL_LEGEND);
  const m = base(C12C_MAP.capital, C12C_CAPITAL_NAME, 'town', t, { bgm: C12C_TRACKS.capital });
  const P = CAPITAL_POS12C;
  for (const p of P.gate) warp(m, p, C12C_MAP.field, FIELD_POS12C.capitalBack, 'left');
  m.npcs.push(npc('c12c_king', C12C_KING, [P.king.x, P.king.y], 'c12c_king', 'c12c_king', { dir: 'down' }));
  P.guards.forEach((g, i) => m.npcs.push(npc(`c12c_guard${i + 1}`, '都の兵士', [g.x, g.y], 'palace_guard', `c12c_guard${i < 2 ? 1 : 2}`, { dir: 'down' })));
  m.npcs.push(npc('c12c_mio', C12C_MIO, [P.mio.x, P.mio.y], 'c12c_mio', 'c12c_mio', { dir: 'down', show: { all: [C12C.mio], not: [C12C.act3] } }));
  m.npcs.push(npc('c12c_arms', '店のあるじ', [P.arms.x, P.arms.y], 'merchant', 'c12c_arms', { dir: 'down' }));
  m.npcs.push(npc('c12c_tools', '道具屋のむすめ', [P.tools.x, P.tools.y], 'maid', 'c12c_tools', { dir: 'down' }));
  m.npcs.push(npc('c12c_inn_a', '宿屋のおかみ', [P.inn.x, P.inn.y], 'woman', 'c12c_inn_a', { dir: 'down' }));
  P.folks.forEach((f, i) => m.npcs.push(npc(`c12c_afolk${i + 1}`, ['水路の船頭', '噴水の見張り番', '都の子ども', '都のおばあさん', '旅の学者', '都の大工'][i], [f.x, f.y],
    ['sailor', 'guard', 'boy', 'oldman', 'sage', 'carpenter'][i], `c12c_afolk${i + 1}`, { dir: 'down', wander: 0 })));
  m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));
  trig(m, 'c12c_mio_event', P.scene, { all: [C12C.village], not: [C12C.mio] });
  trig(m, 'c12c_king_event', P.kingScene, { all: [C12C.mio], not: [C12C.king] });
  return m;
}

// ───── 大ダム（機械の 通路。上の 戸から 下へ。4階 ＋ 制御室）─────
const DAM_LEGEND = {
  '#': T.C12C_DAM_WALL, '.': T.C12C_DAM_FLOOR, c: T.C12C_DAM_FLOOR, '<': T.STAIRS_UP, '>': T.STAIRS_DOWN, p: T.C12C_PIPE,
  S: T.C12C_SHUTTER, L: T.C12C_LEVER, P: T.C12C_PUMP, K: T.C12C_PANEL, G: T.C12C_FLOODGATE,
};
const DAM_NAMES = ['1階　上の通路', '2階　シャッターの通路', '3階　大きな部屋', '4階　下の通路', '制御室'];
export function C12C_DAM_MAP(n) { return C12C_DAM_MAPS[n - 1]; }
function buildDam(n) {
  const rows = DAM_ROWS12C[n - 1];
  const t = parseRows16(rows, DAM_LEGEND);
  const id = C12C_DAM_MAP(n);
  const m = base(id, n === 5 ? `${C12C_DAM_NAME}　${DAM_NAMES[4]}` : `${C12C_DAM_NAME}　${DAM_NAMES[n - 1]}`, 'dungeon', t,
    { bgm: C12C_TRACKS.dam, indoor: true, bg2d: '#141a22', c12cDam: n });
  const P = DAM_POS12C[n - 1];
  // 階段（上 … 1階は ダムの 戸の 前へ・2〜5階は 上の 階の 下への 階段の 前へ）
  for (const u of P.up) {
    if (n === 1) warp(m, u, C12C_MAP.field, FIELD_POS12C.doorBack, 'down');
    else warp(m, u, C12C_DAM_MAP(n - 1), DAM_POS12C[n - 2].back, 'down');
  }
  for (const d of P.down) warp(m, d, C12C_DAM_MAP(n + 1), DAM_POS12C[n].arrive, 'down');
  putChests(m, rows);
  // レバーで シャッターを 開ける（しらべて 引くと フラグで 動く 門）
  if (P.lever) {
    const f = C12C_MARK[P.lever.mark];
    m.gates.push({ x: P.lever.x, y: P.lever.y, open: T.C12C_LEVER_ON, flag: f });
    for (const g of P.lever.gate) m.gates.push({ x: g.x, y: g.y, open: T.C12C_DAM_FLOOR, flag: f });
    m.actions.push({ x: P.lever.x, y: P.lever.y, script: `c12c_lever${n}` });
    for (const g of P.lever.gate) m.actions.push({ x: g.x, y: g.y, script: 'c12c_shutter', show: { not: [f] } });
  }
  // 1階: はじめて 入った 時の ひとこと・ポンプ（しらべる）
  if (n === 1) {
    trig(m, 'c12c_inside_event', { x: P.arrive.x - 1, y: P.arrive.y, w: 3, h: 2 }, { all: [C12C.king], not: [C12C_MARK.inside] });
    for (const q of P.pumps) m.actions.push({ x: q.x, y: q.y, script: 'c12c_pump' });
  }
  // 3階: 中ボス（あわの ロボ）
  if (P.bubble) {
    m.npcs.push(npc('c12c_bubble', C12C_BUBBLE_NAME, [P.bubble.x + 0.5, P.bubble.y], 'c12c_bubble', 'c12c_bubble_event', { big: true, show: { all: [C12C.king], not: [C12C.bubble] } }));
    trig(m, 'c12c_bubble_event', P.scene, { all: [C12C.king], not: [C12C.bubble] });
  }
  // 制御室: ボス（マシンと ドクター）・水門の 制御盤
  if (P.machine) {
    m.npcs.push(npc('c12c_machine', C12C_MACHINE_NAME, [P.machine.x + 0.5, P.machine.y], 'c12c_machine', 'c12c_waidam_event', { big: true, show: { not: [C12C.waidam] } }));
    m.npcs.push(npc('c12c_doctor', C12C_DOCTOR, [P.machine.x + 3, P.machine.y], 'c12c_doctor', 'c12c_waidam_event', { dir: 'down', show: { not: [C12C.waidam] } }));
    trig(m, 'c12c_waidam_event', P.scene, { all: [C12C.king], not: [C12C.waidam] });
    for (const q of P.panel) m.actions.push({ x: q.x, y: q.y, script: 'c12c_panel' });
    for (const [x, y] of [[2, 1], [3, 1], [16, 1], [17, 1]]) m.actions.push({ x, y, script: 'c12c_panel_small' });
    for (const [x, y] of [[1, 5], [1, 6], [18, 5], [18, 6], [1, 10], [1, 11], [18, 10], [18, 11]]) m.actions.push({ x, y, script: 'c12c_pump' });
  }
  // 魔物（1〜4階。階段・レバー・場面の まわりは 出ない）
  if (n < 5) {
    const quiet = [...P.up, ...P.down, P.arrive, P.back, ...(P.lever ? [P.lever, ...P.lever.gate] : []), ...(P.bubble ? [P.bubble] : [])].filter(Boolean);
    const inRoom = P.bubble ? (x, y) => x >= 5 && x <= 18 && y >= 5 && y <= 12 : () => false;
    m.zoneAt = (x, y) => (at(rows)(x, y) === '.' && !inRoom(x, y) && !near(quiet, x, y, 2) ? tableOr(C12C_TABLE.dam, 'safe:wait') : 'safe:c12c');
    if (ENCOUNTER_TABLES[C12C_TABLE.dam]) m.spawnCounts = { [C12C_TABLE.dam]: 3 };
  }
  return m;
}

// ───── 今の マップに 足す 物（しおさいの 港。どれも c12_act2 から）─────
// 東の さく（28,9）と かんばん（28,10）・その 東の 木（29,9〜10）は、場面 0（c12c_start）の あと 石だたみに なる。東の はしを ふむと かれ川の 道へ
export const PORT_SCENE12C = { x: 25, y: 8, w: 3, h: 4 }; // さくの 手前（場面 0）
export const PORT_GATE12C = [{ x: 28, y: 9 }, { x: 28, y: 10 }, { x: 29, y: 9 }, { x: 29, y: 10 }];
export const PORT_EXIT12C = { x: 29, y: 9, w: 1, h: 2 };
function attachPort(maps) {
  const town = maps[C12C_PORT];
  if (!town) return;
  for (const p of PORT_GATE12C) town.gates.push({ x: p.x, y: p.y, open: T.STONE_PATH, flag: C12C.start });
  trig(town, 'c12c_start_event', PORT_SCENE12C, { all: [C12C_ACT0], not: [C12C.start] });
  trig(town, 'c12c_to_field', PORT_EXIT12C, { all: [C12C.start] });
  (town.links = town.links || []).push({ x: PORT_EXIT12C.x, y: PORT_EXIT12C.y, to: C12C_MAP.field });
  // 港の かれた 川にも 水が もどる
  for (const p of cells12c(TOWN_ROWS12B, 'r')) town.gates.push({ x: p.x, y: p.y, open: T.WATER, flag: C12C.flow });
  finish(town);
}

export function attachC12c(maps) {
  const built = [buildField(), buildVillage(), buildCapital(), ...[1, 2, 3, 4, 5].map(buildDam)];
  for (const m of built) {
    finish(m);
    maps[m.id] = m;
  }
  attachPort(maps);
  // ルーラの 行き先（村 … 着いた あと・都 … 手紙の 子に 会った あと）
  SEA_PLACES[C12C_MAP.village] = { name: C12C_VILLAGE_NAME, map: C12C_MAP.village, x: VILLAGE_POS12C.arriveW.x + 1, y: VILLAGE_POS12C.arriveW.y, rect: [0, 0, 30, 22], need: C12C.village };
  SEA_PLACES[C12C_MAP.capital] = { name: 'アクアリア', map: C12C_MAP.capital, x: CAPITAL_POS12C.arrive.x + 1, y: CAPITAL_POS12C.arrive.y, rect: [0, 11, 40, 21], need: C12C.mio };
  // お仕事いらい 50〜52（大ダム・かれ川の 村・水の 都。maps/work-quests13.js）
  attachWorkQuests13(maps);
}
export { C12C_MAP };
