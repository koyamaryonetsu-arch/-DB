// 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」（第156回 物語の 係）の マップを まとめる（maps/index.js の buildMaps で まぜる。第1章の あと）
// ※ ネタバレ注意（docs/plan-part5-ch2.md の 第1幕）
//   太鼓の 村 → 北への 道 c16a_road → 谷 c16a_valley（左が 夏・右が 冬。野営地・湯・星の 穴）→ 湯気の 洞くつ c16a_cave_1・2。湯かげんの 遊びは world/qv-scenes-c16a.js
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { parseRows16 } from './past.js';
import { SHOPS } from '../data/shops.js';
import { C16A_SHOP_ADD } from '../data/items-c16a.js';
import { C16D_SHOP_ADD } from '../data/items-c16d.js'; // 第158回: 第4幕の 品（ランク 23）
import { C16D_SHOP_OPEN, PART5_C16D_OPEN } from './c16d-flags.js';
import { C15A_SHOP_TOOLS } from '../data/items-c15a.js';
import { C15C_MAP } from './c15c-flags.js';
import { C15C_FOLK } from './c15c-names.js';
import { VIL_FOLK } from './c15c.js';
import { C16A, C16A_NEED, C16A_MAP, C16A_MAP_IDS, C16A_TRACKS, C16A_TABLE, PART5_C16A_OPEN, hideC16a } from './c16a-flags.js';
import { C16A_MARK, C16A_CHEST_IDS, C16A_ROAD_NAME, C16A_CAVE_NAME, C16A_SHOP } from './c16a-names.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { MEDAL_SPOT_BY_ID } from './casino.js';
import { swapMedalId } from '../data/chest-swap.js';
import { landName } from '../land-names.js';
import { snowAt } from '../c16a-half.js';
import { ROAD_ROWS16A, ROAD_POS16A, ROAD_CHESTS16A, VAL_ROWS16A, VAL_POS16A, VAL_CHESTS16A, CAVE1_ROWS16A, CAVE2_ROWS16A, CAVE_POS16A, CAVE1_CHESTS16A, CAVE2_CHESTS16A, inBath16 } from './c16a-rows.js';

// ───── 店（谷の 野営地。ランク 22 … data/items-c16a.js）─────
if (!SHOPS[C16A_SHOP]) {
  SHOPS[C16A_SHOP] = { name: '野営地の店', kind: 'general', keeper: C15C_FOLK.doko.name, hello: 'ドコの店だよ！\n赤い山の石と、青い山の氷！', items: [...C16A_SHOP_ADD, ...C15A_SHOP_TOOLS] };
  if (PART5_C16D_OPEN) SHOPS[C16A_SHOP].more = [{ show: { all: [C16D_SHOP_OPEN] }, items: [...C16D_SHOP_ADD], hello: 'ドコの店だよ！\n光る森の物が、ふえたよ！' }]; // 根の 道に 下りてから
  hideC16a(SHOPS, { [C16A_SHOP]: 1 }); // 幕が 開くまで 一覧に 出さない
}

export const CH16A_MAPS = [...C16A_MAP_IDS];
export const C16A_CHESTS = {
  c16a_r1: { item: 'star_shard', n: 15 }, c16a_r2: { gold: 30000 },
  c16a_v1: { item: 'land_shard', n: 16 }, c16a_v2: { gold: 31000 }, c16a_v3: { item: 'silver_shard', n: 19 }, c16a_v4: { medal: true },
  c16a_k1: { item: 'star_sand', n: 16 }, c16a_k2: { gold: 32000 }, c16a_k3: { medal: true }, c16a_n1: { item: 'star_shard', n: 16 }, c16a_n2: { item: 'land_shard', n: 17 },
};
function putChests(m, list, ids) {
  list.forEach(([x, y], i) => {
    const id = ids[i], c = C16A_CHESTS[id];
    if (!c.medal) { m.chests.push({ id, x, y, ...c }); return; }
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: m.id, x, y, how: 'chest' };
    m.chests.push({ id, x, y, item: 'small_medal', medal });
  });
}
const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe);
const after = (f, not) => ({ all: [f].flat(), ...(not ? { not: [not].flat() } : {}) });
const warp = (m, from, map, to, dir, show) => { m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) }); m.links.push({ x: from.x, y: from.y, to: map, ...(show ? { show } : {}) }); };
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const act = (m, x, y, script, show) => m.actions.push({ x, y, script, ...(show ? { show } : {}) });
const base = (id, name, rows, legend, extra) => {
  const t = parseRows16(rows, legend);
  return {
    id, name, kind: 'field', w: t.w, h: t.h, tiles: t.tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
    areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c16a', dark: false, c15: true, land16: true, outside: 'c16valley', bg2d: '#8c7468', ...extra,
  };
};
const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);
// 地図の 字。右（冬がわ）の 草は 雪（絵は 同じ。地図の 見本の 色だけ ちがう）
const LEG = { g: T.C16A_GRASS, n: T.C16A_SNOW, f: T.C16A_FLOWER, F: T.C16A_BLOOM, p: T.C16A_PATH, d: T.C16A_DIRT, '#': T.C16A_CLIFF, r: T.C16A_RED, b: T.C16A_BLUE, m: T.C16A_MILK, '=': T.C16A_LOGS, T: T.C16A_TREE, B: T.C16A_BUSH, K: T.C16A_ROCK, x: T.C16A_FILL, N: T.C16A_TENT, w: T.C16A_TOWEL, o: T.C16A_OKE, S: T.C16A_SIGN, L: T.C16A_LAMP, s: T.C16A_STUMP, Q: T.C15A_FIRE, M: T.C15A_STALL, R: T.C16A_RIM, O: T.C16A_HOLE, H: T.C16A_SHARD, V: T.C16A_VENT, 1: T.C16A_WEIR_R, 3: T.C16A_WEIR_B, c: T.C16A_CFLOOR, '%': T.C16A_CWALL, '~': T.C16A_CPOOL, i: T.C16A_STAL, G: T.C16A_REDGEM, I: T.C16A_ICEGEM };
const winter = (rows, x0) => rows.map((r) => [...r].map((c, x) => (c === 'g' && x >= x0 ? 'n' : c)).join(''));

// ───── 北への 道 ─────
function buildRoad() {
  const P = ROAD_POS16A, rows = ROAD_ROWS16A;
  const m = base(C16A_MAP.road, C16A_ROAD_NAME, winter(rows, 23), LEG, { bgm: C16A_TRACKS.valley, ground: T.C16A_GRASS, half: { x: 23, w: 14, fade: [82, 26] }, far16: [70, 14] });
  // 南の はしは まだ 雪が ない（雪の 量が 0 の マスを「雪」に して おくと、見本の まっ白な 四角で 出る）
  for (let i = 0; i < m.tiles.length; i++) if (m.tiles[i] === T.C16A_SNOW) { const x = i % m.w, y = Math.floor(i / m.w); if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => Math.round(snowAt(m, x + a, y + b) * 7) === 0)) m.tiles[i] = T.C16A_GRASS; }
  for (const d of P.south) warp(m, d, C15C_MAP.village, { x: 22, y: 8 }, 'down');
  for (const d of P.north) warp(m, d, C16A_MAP.valley, VAL_POS16A.arrive, 'up');
  putChests(m, ROAD_CHESTS16A, C16A_CHEST_IDS.slice(0, 2));
  trig(m, 'c16a_hot_event', P.hot, after(C16A.start, C16A_MARK.hot));
  trig(m, 'c16a_cold_event', P.cold, after(C16A.start, C16A_MARK.cold));
  m.zoneAt = (x, y) => ('gfF'.includes(rows[y]?.[x]) && y > 10 && y < 80 ? tableOr(C16A_TABLE.valley, 'safe:wait') : 'safe:c16a');
  if (ENCOUNTER_TABLES[C16A_TABLE.valley]) m.spawnCounts = { [C16A_TABLE.valley]: 9 };
  return m;
}

// ───── 谷 ─────
function buildValley() {
  const P = VAL_POS16A, rows = VAL_ROWS16A, B = P.bath, bath = (o) => ({ art: 'bath', x: B.x, y: B.y, w: B.w, h: B.h, ...o }), dug = { flag: C16A_MARK.dig, not: C16A.bath };
  const m = base(C16A_MAP.valley, landName('valley1'), winter(rows, 37), LEG, {
    bgm: C16A_TRACKS.valley, ground: T.C16A_GRASS, half: { x: P.half + 0.5, w: 8 },
    prints: [
      ...P.digs.map((d) => ({ art: 'bath', x: Math.floor(d.x), y: Math.floor(d.y), w: 3, h: 3, step: 0, not: C16A_MARK.dig })),
      // 湯かげんの 遊びの 間: 熱すぎる（ほのおの 湯気）・冷たすぎる（うすい 氷）・ちょうど よい。yu … 場面の 今の ぐあい（qv-scenes-c16a.js の flow）
      bath({ step: 1, yu: 'hot', ...dug }), bath({ step: 1, cool: true, yu: 'cold', ...dug }), bath({ step: 2, yu: 'good', ...dug }), bath({ step: 2, flag: C16A.bath }),
      { art: 'starhole', x: P.hole.x, y: P.hole.y, w: P.hole.w, h: P.hole.h },
      ...P.iron.map(([x, y]) => ({ art: 'iron', x, y, w: 2, h: 3, rot: Math.PI, flag: C16A.cave })),
    ],
    scenery: [{ k: 'bathfront', x: B.x + 0.5, y: B.y + 2.2 + 0.5, flag: C16A.bath }],
    steam: [
      ...[[-1, -0.6, 1.4], [1.6, 0.4, 1.5], [0.4, 1, 1.2]].map(([x, y, r]) => ({ x: B.x + x, y: B.y + y, r, flag: C16A.bath })),
      ...[[-6, 5], [-2, 6], [3, 6], [7, 4]].map(([x, y]) => ({ x: P.hole.x + x, y: P.hole.y + y, r: 2.6, not: C16A.cave })), // ノボセの 湯気で 穴が 見えない
    ],
    // 二つの 山（第2幕・第3幕の 係）との つなぎ: もどった 時に 立つ 所・出口の マス（warp は 山の 側が 開いた 時に つける）・後で 湯に つかる 竜
    fire16: { x: 2, y: 36, dir: 'right' }, ice16: { x: 69, y: 36, dir: 'left' }, out16: { fire: P.fireOut, ice: P.iceOut }, bath16: [[33, 32]],
    nightGlow: [{ x: P.hole.x, y: P.hole.y + 1.5, r: 2.2, col: [130, 200, 255] }],
  });
  for (const d of P.south) warp(m, d, C16A_MAP.road, ROAD_POS16A.northIn, 'down');
  for (const x of [10, 11]) warp(m, { x, y: 15 }, C16A_MAP.cave_1, CAVE_POS16A.arrive1, 'up', after(C16A.drum));
  for (const x of [10, 11]) act(m, x, 15, 'c16a_x_cave', { not: [C16A.drum] });
  putChests(m, VAL_CHESTS16A, C16A_CHEST_IDS.slice(2, 6));
  trig(m, 'c16a_see_event', P.see, after(C16A.start, C16A.name));
  trig(m, 'c16a_hole_event', P.holeScene, after(C16A.name, C16A.act1));
  // 湯だまり: ほり当てた あとは 歩いて 入れない
  for (let y = B.y - 3; y <= B.y + 3; y++) for (let x = B.x - 4; x <= B.x + 4; x++) if (inBath16(x + 0.5, y + 0.5)) { m.gates.push({ x, y, open: T.C16A_FILL, closed: T.C16A_DIRT, flag: C16A_MARK.dig }); act(m, x, y, x > B.x + 1 ? 'c16a_x_bather' : 'c16a_x_bath', after(C16A.bath)); } // 右の はしからは 大きな 竜と 話す
  m.gates.push({ x: P.weirR.x, y: P.weirR.y, open: T.C16A_WEIR_R_ON, closed: T.C16A_WEIR_R, flag: C16A_MARK.red }, { x: P.weirB.x, y: P.weirB.y, open: T.C16A_WEIR_B_ON, closed: T.C16A_WEIR_B, flag: C16A_MARK.blue });
  // 谷の 生き物・人
  m.npcs.push(npc('c16a_napper', '小さな竜', [P.napper.x, P.napper.y], 'c16a_napper', 'c16a_x_napper', { dir: 'down' }));
  m.npcs.push(npc('c16a_doko', C15C_FOLK.doko.name, [P.stall.x + 3, P.stall.y + 1], C15C_FOLK.doko.art, 'c16a_doko', { dir: 'down', show: after(C16A.bath) }));
  m.npcs.push(npc('c16a_bather', '毛の長い竜', [B.x + 2, B.y], 'c16a_bather', 'c16a_x_bather', { dir: 'down', show: after(C16A.bath), noShadow: true }));
  m.npcs.push(npc('c16a_bather_kid', '毛の長い竜の子', [B.x - 1, B.y + 2], 'c16a_bather_kid', 'c16a_x_kid', { dir: 'down', show: after(C16A.bath), noShadow: true }));
  for (const x of [0, 1, 2]) act(m, P.stall.x + x, P.stall.y, 'c16a_x_stall');
  act(m, P.sign.x, P.sign.y, 'c16a_x_sign', after(C16A.name)); act(m, P.oke.x, P.oke.y, 'c16a_x_oke'); act(m, P.towel.x, P.towel.y, 'c16a_x_towel');
  for (const [x, y] of P.tents) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) act(m, x + a, y + b, 'c16a_x_tent', after(C16A.name));
  for (const d of P.fireOut) act(m, d.x, d.y, 'c16a_x_west'); for (const d of P.iceOut) act(m, d.x, d.y, 'c16a_x_east');
  for (const w of [P.weirR, P.weirB]) for (const x of [0, 1, 2]) act(m, w.x + x, w.y, w === P.weirR ? 'c16a_x_weir_r' : 'c16a_x_weir_b');
  const quiet = [P.arrive, P.edge, P.caveIn, P.holeStand, { x: 36, y: 30 }];
  m.areaName = () => landName('valley1');
  m.zoneAt = (x, y) => ('gfF'.includes(rows[y]?.[x]) && (x < 23 || x > 48) && y > 18 && y < 50 && !near(quiet, x, y, 5) ? tableOr(C16A_TABLE.valley, 'safe:wait') : 'safe:c16a');
  if (ENCOUNTER_TABLES[C16A_TABLE.valley]) m.spawnCounts = { [C16A_TABLE.valley]: 9 };
  return m;
}

// ───── 湯気の 洞くつ ─────
function buildCave(n) {
  const P = CAVE_POS16A, rows = n === 1 ? CAVE1_ROWS16A : CAVE2_ROWS16A, w = rows[0].length;
  const m = base(n === 1 ? C16A_MAP.cave_1 : C16A_MAP.cave_2, C16A_CAVE_NAME, rows, LEG, { kind: 'dungeon', bgm: C16A_TRACKS.cave, ground: T.C16A_CFLOOR, half: { x: w / 2, w: 12, air: false }, bg2d: '#5c4a5c', outside: 'c16steam' });
  const quiet = n === 1 ? [P.arrive1, P.back1] : [P.arrive2, P.boss];
  if (n === 1) {
    for (const d of P.in1) warp(m, d, C16A_MAP.valley, VAL_POS16A.caveIn, 'down');
    for (const d of P.up1) warp(m, d, C16A_MAP.cave_2, P.arrive2, 'up');
    putChests(m, CAVE1_CHESTS16A, C16A_CHEST_IDS.slice(6, 9));
  } else {
    for (const d of P.in2) warp(m, d, C16A_MAP.cave_1, P.back1, 'down');
    putChests(m, CAVE2_CHESTS16A, C16A_CHEST_IDS.slice(9));
    trig(m, 'c16a_nobose_event', P.bossScene, after(C16A.drum, C16A.cave));
  }
  m.zoneAt = (x, y) => (rows[y]?.[x] === 'c' && !near(quiet, x, y, n === 1 ? 4 : 7) ? tableOr(C16A_TABLE.cave, 'safe:wait') : 'safe:c16a');
  if (ENCOUNTER_TABLES[C16A_TABLE.cave]) m.spawnCounts = { [C16A_TABLE.cave]: n === 1 ? 8 : 6 };
  return m;
}

export function attachC16a(maps) {
  for (const m of [buildRoad(), buildValley(), buildCave(1), buildCave(2)]) { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); maps[m.id] = m; }
  if (!PART5_C16A_OPEN) return;
  // 太鼓の 村: 幕の はじまり（オオドンの 所）
  const v = maps[C15C_MAP.village];
  if (v) trig(v, 'c16a_start_event', { x: 27, y: 39, w: 3, h: 3 }, after(C16A_NEED, C16A.start));
  // 赤い しるし: 村の 見はり（トオドン。story-c16a.js の watchTalk）が 北への 道へ 送って くれる → 第2章の 間、村・森から 行き先への 道が つながる（村へ 帰る ルーラの 案内も ここから）
  if (v) v.links.push({ x: VIL_FOLK.watch[0], y: VIL_FOLK.watch[1], to: C16A_MAP.road, show: { all: [C16A.start] } });
}
