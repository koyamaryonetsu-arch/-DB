// 第4部 第3章 第1幕「霧の向こう」（第140回 A班: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる）
// ※ ネタバレ注意（docs/plan-part4.md の 16）
// ・新しい マップ: 谷の 道 c14a_road（湖の 南の 霧の 先。フィールド）・谷の 村 c14a_town（長い 食卓・家 6けん・大倉の 前の 屋台）・
//   空っぽの 大倉 c14a_store_1〜3（台に 物を のせると とびらが 開く。2階 … 中ボス・3階 … ボス）
// ・新しい なぞの しくみは 入れない（宝箱・階段・フラグで 開く 門。台は「しらべると フラグ」だけ … gates）
// ・今の マップに 足す 物: まんなかの 湖の 南の 岸（場面 0 の マス・石の 台 4つ・晴れた 道）・おみやげの 国の 人と しらべる 所
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { parseRows16 } from './past.js';
import { openSpot } from './labyrinth.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { MEDAL_SPOT_BY_ID } from './casino.js';
import { swapMedalId } from '../data/chest-swap.js';
import { SEA_PLACES } from './ch2.js';
import { SHOPS } from '../data/shops.js';
import { C14A_SHOP_ADD, C14A_SHOP_TOOLS } from '../data/items-c14a.js';
import { C14B_SHOP_ADD } from '../data/items-c14b.js';
import { C14B } from './c14b-flags.js';
import { LAKE_POS13D, VALLEY_BLOCK13D } from './c13d-rows.js';
import { C13D_GANG_NAMES, C13D_GANG_ART } from './c13d-names.js';
import { C14A, C14A_NEED, C14A_GIFT, C14A_TRACKS, C14A_TABLE, C14A_SHOP_OPEN } from './c14a-flags.js';
import {
  C14A_MAP, C14A_MAP_IDS, C14A_STORE_MAPS, C14A_LAKE, C14A_KEY, C14A_MARK, C14A_ASK, C14A_ART, C14A_PLACES,
  C14A_ROAD_NAME, C14A_TOWN_NAME, C14A_STORE_NAME, C14A_CHILD, C14A_RAT, C14A_RAT_FULL, C14A_PIPER_FULL, C14A_SPRING_WOMAN, C14A_LAMPKID,
} from './c14a-names.js';
import {
  LAKE_POS14A, ROAD_ROWS14A, ROAD_POS14A, TOWN_ROWS14A, TOWN_POS14A, TABLES14A, HOUSE_POS14A, seatIndex14a, STORE_ROWS14A, STORE_POS14A,
} from './c14a-rows.js';

export const CH14A_MAPS = [...C14A_MAP_IDS];

// ───── 物語の 宝箱（お金・素材・小さな メダル だけ。装備・たねは 入れない … test/seeds-r50 の めやす）─────
// 置き場: 谷の 道 3・村 1・大倉 1階 3・2階 2・3階 2。メダルは 1つ（3階）
export const C14A_CHESTS = {
  c14a_r1: { gold: 16000 }, // 谷の 道 東の わき道
  c14a_r2: { item: 'star_sand', n: 9 }, // 西の わき道
  c14a_r3: { item: 'silver_shard', n: 13 }, // 南東の わき道
  c14a_t1: { item: 'star_shard', n: 9 }, // 村 大倉の 北
  c14a_s1: { gold: 16000 }, // 大倉 1階 北西
  c14a_s2: { item: 'land_shard', n: 10 }, // 1階 北東
  c14a_s3: { gold: 16500 }, // 1階 南東
  c14a_s4: { item: 'star_sand', n: 10 }, // 2階 北の すみ
  c14a_s5: { gold: 17000 }, // 2階 南東
  c14a_s6: { medal: true }, // 3階 屋根うらの 北東
  c14a_s7: { item: 'land_shard', n: 12 }, // 3階 西
};
export const C14A_CHEST_LIST = Object.keys(C14A_CHESTS);
// 宝箱は 上の 行から（同じ 行は 左から）の じゅん
const CHEST_ORDER = {
  [C14A_MAP.road]: ['c14a_r1', 'c14a_r2', 'c14a_r3'],
  [C14A_MAP.town]: ['c14a_t1'],
  [C14A_MAP.store1]: ['c14a_s1', 'c14a_s2', 'c14a_s3'],
  [C14A_MAP.store2]: ['c14a_s4', 'c14a_s5'],
  [C14A_MAP.store3]: ['c14a_s6', 'c14a_s7'],
};
function chestOf(id, mapId, x, y) {
  const c = C14A_CHESTS[id];
  if (c.medal) {
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
    return { id, x, y, item: 'small_medal', medal };
  }
  return { id, x, y, ...c };
}
export const cells14a = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
function putChests(m, rows) {
  const ids = CHEST_ORDER[m.id] || [];
  cells14a(rows, 'c').forEach((p, i) => { if (ids[i]) m.chests.push(chestOf(ids[i], m.id, p.x, p.y)); });
}

// ───── 店（ポケット団の 屋台。ランク 18 の 品 … data/items-c14a.js）─────
if (!SHOPS.c14a_stall) {
  SHOPS.c14a_stall = { name: 'ポケット屋', kind: 'general', keeper: C13D_GANG_NAMES.boss, hello: '四つの国の、いい物ばかりよ！\n…ちゃんと、買ってきた物だからね。', items: [...C14A_SHOP_ADD, ...C14A_SHOP_TOOLS] };
}
// 四つの 国の 武具屋にも、第3章が 始まったら ならぶ（谷へ 行く 前に そろえられる）
for (const id of ['c12c_city_arms', 'c13a_town_arms', 'c13b_town_arms', 'c13c_town_arms']) {
  const shop = SHOPS[id];
  if (shop && !(shop.more || []).some((e) => e.show?.all?.[0] === C14A_SHOP_OPEN)) (shop.more ||= []).push({ show: { all: [C14A_SHOP_OPEN] }, items: [...C14A_SHOP_ADD], hello: 'いらっしゃい！\n霧の谷へ行くなら、朝霧の品は、どうだい？' });
}
// 第146回: 第2幕が 始まったら（c14b_start）、豆の木の 品が ポケット屋と 四つの 国の 武具屋に ならぶ
for (const id of ['c14a_stall', 'c12c_city_arms', 'c13a_town_arms', 'c13b_town_arms', 'c13c_town_arms']) {
  const shop = SHOPS[id];
  if (shop && !(shop.more || []).some((e) => e.show?.all?.[0] === C14B.start)) (shop.more ||= []).push({ show: { all: [C14B.start] }, items: [...C14B_SHOP_ADD], hello: 'いらっしゃい！\n葉っぱのにおいの、新しい品だよ。' });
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
  areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c14a', dark: false, ...extra,
});
// 谷の まわりは 海で なく、足もとに ひろがる 霧（え は client/render/fog-sea.js。外の 遠くも 霧）
const FOG_AROUND = { outside: 'cloud', bg2d: '#e9eef8', sky3d: { bg: '#e9eef8', fog: 0xe4ebf6 }, fogSea: { tiles: [T.C14A_MIST] } };
const at = (rows) => (x, y) => rows[y]?.[x];
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };
const act = (m, x, y, script, show) => m.actions.push({ x, y, script, ...(show ? { show } : {}) });

// ───── 谷の 道（フィールド）─────
const ROAD_LEGEND = { M: T.C14A_CLIFF, F: T.C14A_MIST, '.': T.C14A_GRASS, ',': T.C14A_FLOWER, '"': T.C14A_TALLGRASS, '=': T.C14A_ROAD, m: T.C14A_MARKER, p: T.C14AX_POST4, b: T.C14AX_SEAT, c: T.C14A_GRASS };
const ROAD_WALK = new Set(['.', ',', '"', '=', 'c']);
function buildRoad() {
  const rows = ROAD_ROWS14A;
  const t = parseRows16(rows, ROAD_LEGEND);
  const m = base(C14A_MAP.road, C14A_ROAD_NAME, 'field', t, { bgm: C14A_TRACKS.road, ground: T.C14A_GRASS, ...FOG_AROUND });
  const P = ROAD_POS14A;
  for (const p of P.north) warp(m, p, C14A_LAKE, { x: LAKE_POS14A.back.x + (p.x - P.north[0].x), y: LAKE_POS14A.back.y }, 'up');
  for (const p of P.south) warp(m, p, C14A_MAP.town, { x: TOWN_POS14A.arrive.x + (p.x - P.south[0].x), y: TOWN_POS14A.arrive.y }, 'down');
  putChests(m, rows);
  P.miles.forEach((p, i) => act(m, p.x, p.y, `c14a_mile${i + 1}`));
  act(m, P.post.x, P.post.y, 'c14a_post');
  for (const p of P.bench) act(m, p.x, p.y, 'c14a_bench');
  m.fogSea = { ...m.fogSea, clear: [...P.bench, ...P.miles, P.post] };
  // 魔物（出入り口・石の いすの まわりは 出ない）
  const quiet = [P.arrive, ...P.north, ...P.south, P.townBack];
  m.zoneAt = (x, y) => (ROAD_WALK.has(at(rows)(x, y)) && !near(quiet, x, y, 3) && !near(P.bench, x, y, 2) ? tableOr(C14A_TABLE.road, 'safe:wait') : 'safe:c14a');
  if (ENCOUNTER_TABLES[C14A_TABLE.road]) m.spawnCounts = { [C14A_TABLE.road]: 8 };
  return m;
}

// ───── 谷の 村 ─────
const BIG = [[T.C14A_BIG_NW, T.C14A_BIG_NE], [T.C14A_BIG_SW, T.C14A_BIG_SE]];
const TOWN_LEGEND = {
  '.': T.C14A_GRASS, ',': T.C14A_FLOWER, '=': T.C14A_ROAD, ':': T.C14A_PAVE, '@': T.C14A_PAVE_MARK, W: T.C14A_HOUSE, X: T.C14A_HOUSE_WIN, _: T.C14A_WOOD, D: T.DOOR,
  '<': T.C14A_TABLE_L, '-': T.C14A_TABLE, '>': T.C14A_TABLE_R, N: T.C14A_TABLE_WET, i: T.C14A_BENCH, G: T.C14A_BIG_NW, F: T.C14A_MIST,
  S: T.C14A_CUPBOARD, h: T.C14A_PLATES, j: T.C14A_LINE, '*': T.C14A_FLOWERBED, w: T.C14A_WELL, s: T.SIGN, b: T.C14A_CRATES, K: T.C14AX_STORE_OUT, d: T.C14A_GATE, A: T.C13A_STALL,
  P: T.C14AX_HEIGHT, x: T.C14AX_TOYS, u: T.C14AX_UMBRELLA, z: T.C14AX_WASH, y: T.C14AX_STOOL, a: T.C14AX_APRON, v: T.C14AX_LOOM, q: T.C14AX_MIRROR, e: T.C14AX_BELL, g: T.C14AX_LETTERS, c: T.C14A_GRASS,
};
const CHILD_HERE = { all: [C14A.child], not: [C14A.act1] };
const AFTER_CHILD = { all: [C14A.child] };
const AFTER = { all: [C14A.act1] };
function buildTown() {
  const rows = TOWN_ROWS14A;
  const t = parseRows16(rows, TOWN_LEGEND);
  const P = TOWN_POS14A;
  // 大皿の 台（2×2）
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) t.tiles[(P.big.y + y) * t.w + P.big.x + x] = BIG[y][x];
  const m = base(C14A_MAP.town, C14A_TOWN_NAME, 'town', t, { bgm: C14A_TRACKS.town, ground: T.C14A_GRASS, ...FOG_AROUND });
  for (const p of P.north) warp(m, p, C14A_MAP.road, { x: ROAD_POS14A.townBack.x + Math.min(1, p.x - P.north[0].x), y: ROAD_POS14A.townBack.y }, 'up');
  for (const p of P.storeDoor) {
    m.gates.push({ x: p.x, y: p.y, open: T.DOOR, flag: C14A.child });
    act(m, p.x, p.y, 'c14a_store_door', { not: [C14A.child] });
    warp(m, p, C14A_MAP.store1, STORE_POS14A[0].arrive, 'up', AFTER_CHILD);
  }
  putChests(m, rows);
  // 長い 食卓（席の かたまりごとに ちがう 文 … data/story-c14a.js の TABLE_TALK。いすの 方から しらべる）
  const special = new Set([P.wet, P.lamp, P.bowl].map((p) => p.y * m.w + p.x));
  for (const tb of TABLES14A) for (let x = tb.x0; x <= tb.x1; x++) {
    for (const y of [tb.y - 1, tb.y, tb.y + 1]) if (!special.has(y * m.w + x) && (y === tb.y || at(rows)(x, y) === 'i')) act(m, x, y, x === P.bowl.x && Math.abs(y - P.bowl.y) === 1 ? 'c14a_bowl' : `c14a_table${seatIndex14a(x, y) + 1}`);
    // 夜の 食卓の あと: 南の 食卓の お皿は、よごれた まま
    if (tb.y === P.wet.y && !special.has(tb.y * m.w + x) && x > tb.x0 + 1 && x < tb.x1 - 1) m.gates.push({ x, y: tb.y, open: T.C14AX_TABLE_USED, flag: C14A.act1 });
  }
  // ぬれた お皿 → 半分この パンと スープ（場面 3 の あと）
  // 第1幕の あと … 1枚だけ ぬれた お皿に もどる（第146回）・第2幕の あと … お皿は スピカが 持って いる
  m.gates.push({ x: P.wet.x, y: P.wet.y, levels: [['c14_act2', T.C14AX_TABLE_USED], [C14A.act1, T.C14A_TABLE_WET], [C14A.child, T.C14A_TABLE_SHARE]] });
  act(m, P.wet.x, P.wet.y, 'c14a_wet');
  m.gates.push({ x: P.lamp.x, y: P.lamp.y, open: T.C14AX_TABLE_LAMP, flag: C14A.child });
  act(m, P.lamp.x, P.lamp.y, 'c14a_lampseat');
  m.nightGlow = [{ ...P.lamp, r: 1.2, flag: C14A.child }]; // 夜の 食卓で、ともる
  m.gates.push({ x: P.bowl.x, y: P.bowl.y, open: T.C14AX_TABLE_BOWL, flag: C14A.act1 });
  act(m, P.bowl.x, P.bowl.y, 'c14a_bowl');
  // 大皿の 台・谷の おくの 霧
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) act(m, P.big.x + x, P.big.y + y, 'c14a_big');
  for (const p of P.mist) act(m, p.x, p.y, 'c14a_deep');
  // 外の 物
  for (const [ch, k] of [['w', 'well'], ['g', 'letters'], ['s', 'sign'], ['j', 'cloth'], ['*', 'flower'], ['h', 'stack'], ['X', 'window']]) for (const q of cells14a(rows, ch)) act(m, q.x, q.y, `c14a_x_${k}`);
  for (const q of cells14a(rows, 'e')) act(m, q.x, q.y, 'c14a_bell');
  // 家の 中の 物（家ごと）
  const H = HOUSE_POS14A;
  const inHouse = (id, list) => { for (const [dx, dy, s] of list) act(m, H[id].x + dx, H[id].y + dy, s.startsWith('c14a_') ? s : `c14a_x_${s}`); };
  inHouse('pot', [[1, 1, 'stove'], [2, 1, 'pots'], [3, 1, 'pots'], [6, 1, 'jars']]);
  inHouse('kids', [[1, 1, 'kidbed'], [2, 1, 'kidbed'], [6, 1, 'height'], [6, 4, 'toys'], [1, 4, 'blocks']]);
  inHouse('book', [[1, 1, 'book'], [2, 1, 'book'], [6, 1, 'desk'], [3, 0, 'picture'], [5, 0, 'calendar'], [1, 4, 'shelf']]);
  inHouse('inn', [[1, 1, 'c14a_bed'], [2, 1, 'c14a_bed'], [5, 1, 'c14a_bed'], [6, 1, 'c14a_bed'], [6, 4, 'umbrella']]);
  inHouse('wash', [[1, 1, 'basin'], [2, 1, 'basin'], [6, 4, 'soap'], [1, 2, 'stool'], [5, 1, 'cupboard'], [6, 1, 'cupboard']]);
  inHouse('cloth', [[1, 0, 'apron'], [2, 0, 'apron'], [3, 0, 'apron'], [6, 1, 'loom'], [6, 4, 'mirror']]);
  // 戸の わきの かべ（かぎが ない）
  for (const h of Object.values(H)) act(m, h.x + 2, h.y + 5, 'c14a_x_door');
  // 人（ひとりの 子に 会うまでは、だれも いない）
  const owan = npc('c14a_owan', C14A_CHILD, [P.child.x, P.child.y], C14A_ART.child, 'c14a_owan', { dir: 'down', show: CHILD_HERE });
  owan.noShadow = true; // 足もとの 影を かかない（client/field.js。deco に すると 話せなく なる）
  m.npcs.push(owan);
  m.npcs.push(npc('c14a_apronseat', 'たたんだエプロン', [P.seat.x, P.seat.y], 'c14ax_apron', 'c14a_apronseat', { dir: 'down', show: AFTER }));
  m.npcs.push(npc('c14a_ratman', C14A_RAT, [P.rat.x, P.rat.y], C14A_ART.rat, 'c14a_ratman', { dir: 'left', show: { all: [C14A.rat] } }));
  for (const [k, id] of [['boss', 'c14a_musa'], ['mate', 'c14a_koji']]) {
    m.npcs.push(npc(id, C13D_GANG_NAMES[k], [P.gang[k].x, P.gang[k].y], C13D_GANG_ART[k], id, { dir: 'down', show: AFTER_CHILD }));
  }
  m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));
  // 場面 2 の つづき（はじめて 入った 時）・場面 6 の つづき（ボスの あと 切れた 時）
  trig(m, 'c14a_town_event', P.first, { all: [C14A.open], not: [C14A_MARK.seen] });
  trig(m, 'c14a_feast_event', P.feast, { all: [C14A.piper], not: [C14A.act1] });
  return m;
}

// ───── 空っぽの 大倉（1〜3階）─────
const STORE_LEGEND = {
  '#': T.C14A_STORE_WALL, '.': T.C14A_STORE_FLOOR, c: T.C14A_STORE_FLOOR, s: T.C14A_STRAW, x: T.C14A_CRATE, X: T.C14A_CRATES, b: T.C14A_SACK, o: T.C14A_BARREL, P: T.C14A_SCALE, D: T.C14A_GATE,
  '<': T.STAIRS_UP, '>': T.STAIRS_DOWN, E: T.DOOR, r: T.C14A_STORE_HOLE, '^': T.C14A_STORE_WALL, _: T.C14A_ATTIC, m: T.C14A_MOON, p: T.C14A_BEAM, w: T.C14A_MOONWIN,
};
const STORE_FLOORS = ['1階　木箱の間', '2階　ネズミの道', '3階　屋根裏'];
export function C14A_STORE_MAP(n) { return C14A_STORE_MAPS[n - 1]; }
function buildStore(n) {
  const rows = STORE_ROWS14A[n - 1].map((r) => (n === 3 ? r.replaceAll('c', '_') : r)); // 3階の 宝箱の 下は 屋根うらの ゆか
  const t = parseRows16(rows, STORE_LEGEND);
  const m = base(C14A_STORE_MAP(n), `${C14A_STORE_NAME}　${STORE_FLOORS[n - 1]}`, 'dungeon', t, { bgm: C14A_TRACKS.store, indoor: true, bg2d: '#1a140e', c14aStore: n });
  const P = STORE_POS14A[n - 1];
  const K = C14A_KEY[n - 1];
  // 階段（上 … 次の 階へ / 下 … 下の 階の 上への 階段の 前へ）・1階の 外への 戸
  for (const u of P.up) warp(m, u, C14A_STORE_MAP(n + 1), STORE_POS14A[n].arrive, 'up');
  for (const d of P.down) warp(m, d, C14A_STORE_MAP(n - 1), STORE_POS14A[n - 2].back, 'down');
  for (const o of P.out || []) warp(m, o, C14A_MAP.town, TOWN_POS14A.storeBack, 'down');
  putChests(m, STORE_ROWS14A[n - 1]);
  // 台に のせる 物（きらりと 光る）・台・とびら
  m.npcs.push(npc(`c14a_glint${n}`, 'きらりと光る物', [P.item.x, P.item.y], 'mon:c9ad_glint', `c14a_item${n}`, { dir: 'down', solid: false, show: { not: [K.has] } }));
  m.gates.push({ x: P.stand.x, y: P.stand.y, open: T.C14A_SCALE_ON, flag: K.on });
  act(m, P.stand.x, P.stand.y, `c14a_put${n}`);
  for (const d of P.door) {
    m.gates.push({ x: d.x, y: d.y, open: T.DOOR, flag: K.on });
    act(m, d.x, d.y, 'c14a_gate', { not: [K.on] });
  }
  // から の 木箱（しらべる。ならびの じゅんに ちがう 文）・屋根うらの 窓
  for (const ch of ['x', 'X']) for (const q of cells14a(rows, ch)) act(m, q.x, q.y, `c14a_box${((q.x * 3 + q.y * 5 + n) % 5) + 1}`);
  for (const [ch, id] of [['b', 'c14a_sack_look'], ['o', 'c14a_barrel_look'], ['r', 'c14a_hole']]) for (const q of cells14a(rows, ch)) act(m, q.x, q.y, id);
  for (const q of cells14a(rows, 'w')) act(m, q.x, q.y, 'c14a_attic');
  // 中ボス・ボス
  if (n === 2) {
    m.npcs.push(npc('c14a_rat_npc', C14A_RAT_FULL, [P.boss.x + 0.5, P.boss.y], C14A_ART.rat, 'c14a_rat_event', { big: true, show: { all: [C14A.child], not: [C14A.rat] } }));
    trig(m, 'c14a_rat_event', P.scene, { all: [C14A.child], not: [C14A.rat] });
  }
  if (n === 3) {
    m.nightGlow = [[13, 1], [14, 1], [6, 1], [21, 1]].map(([x, y]) => ({ x, y, r: 0.95, col: [190, 214, 255] })); // 月明かり（場面 5 は 夜）
    m.npcs.push(npc('c14a_piper_npc', C14A_PIPER_FULL, [P.boss.x + 0.5, P.boss.y], C14A_ART.piper, 'c14a_piper_event', { big: true, show: { all: [C14A.rat], not: [C14A.piper] } }));
    trig(m, 'c14a_piper_event', P.scene, { all: [C14A.rat], not: [C14A.piper] });
  }
  // 魔物（階段・台・とびら・場面の まわりは 出ない）
  const quiet = [...P.up, ...P.down, ...(P.out || []), P.arrive, P.back, P.stand, P.item, ...P.door];
  const inScene = n === 2 ? (x) => x >= P.scene.x - 1 : n === 3 ? (x, y) => y <= 12 : () => false;
  m.zoneAt = (x, y) => (['.', '_', 's'].includes(at(rows)(x, y)) && !inScene(x, y) && !near(quiet, x, y, 2) ? tableOr(C14A_TABLE.store, 'safe:wait') : 'safe:c14a');
  if (ENCOUNTER_TABLES[C14A_TABLE.store]) m.spawnCounts = { [C14A_TABLE.store]: 3 };
  return m;
}

// ───── 今の マップに 足す 物 ─────
// まんなかの 湖の 南の 岸（石の 台・晴れた 道・場面 0 と 2 の マス）
const PED_TILE = { water: T.C14A_PED_WATER, bread: T.C14A_PED_BREAD, lamp: T.C14A_PED_LAMP, wind: T.C14A_PED_WIND };
function attachLake(maps) {
  const m = maps[C14A_LAKE];
  if (!m) return;
  const L = LAKE_POS14A, V = LAKE_POS13D.view;
  for (const p of L.stands) {
    // から の 台（場面 0 の あと）→ おみやげを のせた 台（場面 2 の 間だけ。C14A_MARK.put）
    m.gates.push({ x: p.x, y: p.y, levels: [[C14A_MARK.put, PED_TILE[p.k]], [C14A.start, T.C14A_PED]], closed: T.GRASS });
    act(m, p.x, p.y, 'c14a_stand', { all: [C14A.start] });
  }
  for (const p of L.path) m.gates.push({ x: p.x, y: p.y, open: T.DIRT, flag: C14A.open });
  // 晴れた 道の 上の「白い霧が…」は しらべられなく なる
  for (const a of m.actions) if (a.script === 'c13d_mist' && L.path.some((p) => p.x === a.x && p.y === a.y)) a.show = { not: [C14A.open] };
  // 南の 岸の 霧（山の きれめから、谷の 方まで。晴れると 山の きれめが 道に なる）
  const more = [];
  for (let x = 24; x <= 31; x++) for (const y of [42, 43]) more.push({ x, y });
  for (let x = VALLEY_BLOCK13D.x0; x <= VALLEY_BLOCK13D.x1; x++) for (let y = VALLEY_BLOCK13D.y0; y <= VALLEY_BLOCK13D.y1; y++) more.push({ x, y }); // 山の 向こうの 谷は 霧の 海
  m.fogSea = { tiles: [T.C13D_MIST], more, hole: { flag: C14A.open, cells: [...L.path, ...[27, 28].map((x) => ({ x, y: 44 }))] }, inside: true };
  for (const p of L.out) warp(m, p, C14A_MAP.road, { x: ROAD_POS14A.arrive.x + (p.x - L.out[0].x), y: ROAD_POS14A.arrive.y }, 'down', { all: [C14A.open] });
  const R = { x: V.x - 2, y: V.y - 2, w: 6, h: 3 };
  trig(m, 'c14a_start_event', R, { all: [C14A_NEED], not: [C14A.start] });
  trig(m, 'c14a_fog_event', R, { all: [C14A.start, ...Object.values(C14A_GIFT)], not: [C14A.open] });
  finish(m);
}
// おみやげの 国の 人・しらべる 所（[マップ, id, 名前, 絵, x, y, opts]。fixed … その いちに 置く。ほかは 近くの あいた 所を さがす）
const asking = (k, i) => ({ all: [C14A.start, C14A_ASK[k][0]], not: [C14A_GIFT[k], C14A_ASK[k][i]] });
const GLINT = 'mon:c9ad_glint';
export const GIFT_NPCS14A = [
  [C14A_PLACES.water, 'c14a_izumi', C14A_SPRING_WOMAN, 'woman', 16, 14, { show: { all: [C14A.start] } }],
  [C14A_PLACES.water, 'c14a_w1', '西の岩の栓', GLINT, 3, 12, { solid: false, show: asking('water', 1) }],
  [C14A_PLACES.water, 'c14a_w2', '東の岩の栓', GLINT, 28, 12, { solid: false, show: asking('water', 2) }],
  [C14A_PLACES.water, 'c14a_w3', '南の岩の栓', GLINT, 15, 17, { solid: false, show: asking('water', 3) }],
  [C14A_PLACES.bread, 'c14a_b1', 'はちみつ好きのおばあさん', 'onsen_granny', 9, 7, { show: { all: [C14A.start] } }],
  [C14A_PLACES.bread, 'c14a_b2', '粉ひきのおじいさん', 'oldman', 30, 26, { show: { all: [C14A.start] } }],
  [C14A_PLACES.bread, 'c14a_b3', '塩売りのおばさん', 'woman', 10, 22, { show: { all: [C14A.start] } }],
  [C14A_PLACES.lamp, 'c14a_hota', C14A_LAMPKID, 'boy', 5, 27, { show: { all: [C14A.start] } }],
  [C14A_PLACES.lamp, 'c14a_l1', '井戸のうら', GLINT, 36, 8, { solid: false, show: asking('lamp', 1) }],
  [C14A_PLACES.lamp, 'c14a_l2', '劇場のうら', GLINT, 33, 29, { solid: false, show: asking('lamp', 2) }],
  [C14A_PLACES.lamp, 'c14a_l3', '灯台の下', GLINT, 4, 7, { solid: false, show: asking('lamp', 3) }],
];
function attachGifts(maps) {
  for (const [mid, id, name, sprite, dx, dy, o] of GIFT_NPCS14A) {
    const m = maps[mid];
    if (!m) continue;
    const { fixed, ...opts } = o;
    const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
    m.npcs.push(npc(id, name, [x, y], sprite, id, { dir: 'down', ...opts }));
  }
}

export function attachC14a(maps) {
  const built = [buildRoad(), buildTown(), ...[1, 2, 3].map(buildStore)];
  for (const m of built) {
    finish(m);
    maps[m.id] = m;
  }
  attachLake(maps);
  attachGifts(maps);
  // ルーラの 行き先（谷の 村 … 霧が 晴れた あと）
  SEA_PLACES[C14A_MAP.town] = { name: C14A_TOWN_NAME, map: C14A_MAP.town, x: TOWN_POS14A.arrive.x + 1, y: TOWN_POS14A.arrive.y + 1, rect: [0, 0, 44, 42], need: C14A.open };
}
export { C14A_MAP };
