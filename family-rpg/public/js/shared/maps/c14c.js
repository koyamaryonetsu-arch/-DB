// 第4部 第3章 第3幕「四つのほしがり」（第147回 A役: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる。c14b.js の あと）
// ※ ネタバレ注意（docs/plan-part4.md の 18）
// ・新しい マップ 4つ（1階ずつ）: 古い水門の底・古い蔵・消えた通り・止まった風の谷。遊び（world/qv-scenes-c14c.js）が できると 門が 開く（しるし C14C_PART）→ さいごに ほしがり
// ・今の マップに 足す 物: 村の 四台の 荷車（四つの 国の 町へ）・町の 庭の 下り口と 帰りの 荷車・四人の 食卓（場面 1）
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { parseRows16 } from './past.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { MEDAL_SPOT_BY_ID } from './casino.js';
import { swapMedalId } from '../data/chest-swap.js';
import { TOWN_POS14A } from './c14a-rows.js';
import { cells14a } from './c14a.js';
import { C14C, C14C_KEYS, C14C_HOSHI, C14C_HOSHIS, C14C_TRACKS, C14C_TABLE, C14C_NEED, PART4_C14C_OPEN } from './c14c-flags.js';
import { C14C_MAP, C14C_MAP_IDS, C14C_NOW, C14C_TOWN, C14C_ASK, C14C_PART, C14C_NAME, C14C_ART, C14C_SHORT } from './c14c-names.js';
import { WATER_ROWS, WATER_POS, BREAD_ROWS, BREAD_POS, LAMP_ROWS, LAMP_POS, WIND_ROWS, WIND_POS } from './c14c-rows.js';

export const CH14C_MAPS = [...C14C_MAP_IDS];
export const C14C_POS = { water: WATER_POS, bread: BREAD_POS, lamp: LAMP_POS, wind: WIND_POS };
const M = C14C_MAP;
// C班の タイル（C14C_…）が まだ ない 間は、今 ある 近い 物で
const tl = (id, or) => T[`C14C_${id}`] ?? T[or];

// ───── 物語の 宝箱（お金・素材・小さな メダル だけ）─────
export const C14C_CHESTS = {
  c14c_w1: { item: 'star_sand', n: 11 }, c14c_w2: { gold: 18500 }, c14c_w3: { item: 'land_shard', n: 12 },
  c14c_b1c: { gold: 18500 }, c14c_b2c: { item: 'silver_shard', n: 15 }, c14c_b3c: { item: 'star_shard', n: 11 },
  c14c_l1c: { item: 'star_sand', n: 12 }, c14c_l2c: { gold: 19000 }, c14c_l3c: { item: 'land_shard', n: 12 },
  c14c_i1c: { medal: true }, c14c_i2c: { gold: 19000 }, c14c_i3c: { item: 'star_shard', n: 12 },
};
// 宝箱は 上の 行から（同じ 行は 左から）の じゅん
export const C14C_CHEST_ORDER = {
  [M.water]: ['c14c_w1', 'c14c_w2', 'c14c_w3'], [M.bread]: ['c14c_b1c', 'c14c_b2c', 'c14c_b3c'], [M.lamp]: ['c14c_l1c', 'c14c_l2c', 'c14c_l3c'], [M.wind]: ['c14c_i1c', 'c14c_i2c', 'c14c_i3c'],
};
function chestOf(id, mapId, x, y) {
  const c = C14C_CHESTS[id];
  if (!c.medal) return { id, x, y, ...c };
  const medal = swapMedalId(id);
  if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
  return { id, x, y, item: 'small_medal', medal };
}
const warp = (m, from, map, to, dir, show) => {
  m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) });
  (m.links = m.links || []).push({ x: from.x, y: from.y, to: map, ...(show ? { show } : {}) });
};
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const act = (m, x, y, script, show) => m.actions.push({ x, y, script, ...(show ? { show } : {}) });
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };

// ───── 町の 庭: 下り口・帰りの 荷車・（荷車で）着く 所 ─────
export const C14C_DOOR = { water: { x: 33, y: 3 }, bread: { x: 5, y: 3 }, lamp: { x: 33, y: 3 }, wind: { x: 8, y: 3 } };
export const C14C_CART = { water: { x: 30, y: 6 }, bread: { x: 9, y: 5 }, lamp: { x: 30, y: 6 }, wind: { x: 10, y: 8 } };
// 村の 四台の 荷車（ポケット団の 屋台の 南）
export const C14C_CARTS = { water: { x: 27, y: 31 }, bread: { x: 30, y: 31 }, lamp: { x: 34, y: 31 }, wind: { x: 38, y: 31 } };
export const C14C_KTABLE = { x: 12, y: 20 };

// ───── 四つの 道 ─────
const LEGEND = {
  water: () => ({ '#': tl('W_WALL', 'CANAL_WALL'), '.': tl('W_BANK', 'CANAL_FLOOR'), a: tl('W_BED', 'CANAL_BED'), b: tl('W_BED', 'CANAL_BED'), d: tl('W_BED', 'CANAL_BED'), e: tl('W_BED', 'CANAL_BED'), G: tl('W_GATE', 'C12C_SHUTTER'), P: tl('W_DEEP', 'CANAL_WATER'), '<': T.STAIRS_UP, c: tl('W_BANK', 'CANAL_FLOOR'), o: T.C14CX_ROCK }),
  bread: () => ({ '#': tl('B_WALL', 'C13A_STORE_WALL'), '.': tl('B_BOARD', 'C13A_STORE_FLOOR'), '!': tl('B_CREAK', 'C14CX_CREAK'), ',': tl('B_STRAW', 'C14CX_STRAW'), s: tl('B_SHELF', 'SHELF'), k: tl('B_SACK', 'C13A_JAR'), '<': T.STAIRS_UP, D: T.C13C_DOOR_SHUT, c: tl('B_STRAW', 'C14CX_STRAW') }),
  lamp: () => ({ '#': tl('L_HOUSE', 'C13B_CASTLE_WALL'), w: tl('L_WIN', 'C13B_CASTLE_WALL'), '.': tl('L_PAVE', 'C13B_CASTLE_FLOOR'), L: tl('L_POST', 'C13B_LAMP_OFF'), '<': T.DOOR, G: T.C13B_FOREST_GATE, x: tl('L_STEP', 'BARREL'), c: tl('L_PAVE', 'C13B_CASTLE_FLOOR') }),
  wind: () => ({ v: tl('I_SKY', 'C13C_SKY'), '.': tl('I_GRASS', 'C14A_GRASS'), o: tl('I_ROCK', 'ROCK'), '<': T.STAIRS_DOWN, b: tl('I_BELL', 'C14CX_BELL'), M: tl('I_MILL', 'C13C_MILL_STOP'), c: tl('I_GRASS', 'C14A_GRASS') }),
};
const LOOK = {
  water: { kind: 'dungeon', indoor: true, bg2d: '#1c2430' },
  bread: { kind: 'dungeon', indoor: true, bg2d: '#1e1812' },
  lamp: { kind: 'dungeon', dark: true, bg2d: '#0a0a16', nightGlow: [] },
  wind: { kind: 'dungeon', outside: 'cloud', bg2d: '#a8d4f0', sky3d: { bg: '#a8d4f0', fog: 0xc8e4f4 } },
};
const ROWS = { water: WATER_ROWS, bread: BREAD_ROWS, lamp: LAMP_ROWS, wind: WIND_ROWS };
const inBox = ([x0, y0, x1, y1], x, y) => x >= x0 && y >= y0 && x <= x1 && y <= y1;
function build(k) {
  const rows = ROWS[k], P = C14C_POS[k], L = LEGEND[k]();
  const t = parseRows16(rows, L);
  const m = {
    id: M[k], name: C14C_NAME[k], w: t.w, h: t.h, tiles: t.tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
    areaName: () => C14C_NAME[k], spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c14c', dark: false, ground: L['.'], bgm: C14C_TRACKS.road, c14c: k, ...LOOK[k],
  };
  const done = C14C_HOSHI[k], part = C14C_PART[k];
  const when = (i, open, closed) => ({ levels: [[done, open], [part[i], open]], closed });
  for (const p of P.up || P.out) warp(m, p, C14C_TOWN[k], { x: C14C_DOOR[k].x, y: C14C_DOOR[k].y + 1 }, 'down');
  cells14a(rows, 'c').forEach((p, i) => m.chests.push(chestOf(C14C_CHEST_ORDER[m.id][i], m.id, p.x, p.y)));
  if (k === 'water') {
    // 水路の 手前（南）の かべは ひくく（2.5Dで 水と 人が かくれない）
    const ch = (x, y) => 'abde'.includes(rows[y]?.[x] ?? '#');
    for (let y = 1; y < t.h; y++) for (let x = 0; x < t.w; x++) if (rows[y][x] === '#' && (ch(x, y - 1) || (rows[y - 1][x] === '#' && ch(x, y - 2)))) t.tiles[y * t.w + x] = T.C14CX_LEDGE;
    // 遊びが できた 水路は、流れる 浅い 川に なる・深い 所は おけの 舟
    const chs = ['a', 'b', 'd', 'e'];
    chs.forEach((ch, i) => cells14a(rows, ch).forEach((p) => m.gates.push({ x: p.x, y: p.y, ...when(Math.min(2, i), tl('W_STREAM', 'C14CX_STREAM'), L[ch]) })));
    P.mouth.forEach((l, i) => l.forEach(([x, y]) => { m.gates.push({ x, y, ...when(i, tl('W_GATE_ON', 'C14CX_STREAM'), L.G) }); act(m, x, y, 'c14c_gate', { not: [done, part[i]] }); }));
    P.tubs.forEach((b, i) => {
      for (const s of ['a', 'b']) m.npcs.push(npc(`c14c_tub${i + 1}${s}`, 'おけの舟', [b[s].x, b[s].y], 'c14cx_tub', `c14c_tub${i + 1}${s}`, { show: { all: [part[i]] }, dir: 'down' }));
    });
    m.rideArt = 'c14cx_tub';
    for (const q of cells14a(rows, 'P')) act(m, q.x, q.y, 'c14c_deep');
  }
  if (k === 'bread') P.doors.forEach((l, i) => l.forEach(([x, y]) => { m.gates.push({ x, y, ...when(i, L[','], L.D) }); act(m, x, y, 'c14c_shut', { not: [done, part[i]] }); }));
  if (k === 'lamp') {
    P.gates.forEach((l, i) => l.forEach(([x, y]) => { m.gates.push({ x, y, ...when(i, L['.'], L.G) }); act(m, x, y, 'c14c_dark', { not: [done, part[i]] }); }));
    P.st.forEach((s, i) => {
      const on = tl('L_POST_ON', 'C13B_LAMP_ON');
      t.tiles[s.from.y * t.w + s.from.x] = on;
      m.gates.push({ ...s.to, ...when(i, on, L.L) });
      m.nightGlow.push({ ...s.from, r: 1.6 }, { ...s.to, r: 1.6, flag: part[i], ...(i === 2 ? { light: 13 } : {}) }, { ...s.to, r: 1.6, flag: done }); // 3つめは 通りの 奥まで 見える
      act(m, s.to.x, s.to.y, 'c14c_post');
    });
    m.nightGlow.push({ x: P.boss.x, y: P.boss.y + 1, r: 1.2, light: 5, flag: part[2] }); // 奥の 子が 見える
    m.doneFlag = done;
  }
  if (k === 'wind') {
    m.rideArt = null; // 凧は 場面の 物が 足もとに 出る（トロッコの 絵を 出さない）
    // できた あと: 凧の 橋
    P.st.forEach((s, i) => { for (let y = s.goal + 1; y <= s.box[3]; y++) for (const x of s.bridge) m.gates.push({ x, y, ...when(i, tl('I_BRIDGE', 'C13C_BRIDGE'), L.v) }); });
    for (const q of P.st[2].bells) m.gates.push({ ...q, ...when(2, tl('I_BELL_ON', 'C14CX_BELL_ON'), L.b) });
    for (const q of cells14a(rows, 'M')) { m.gates.push({ ...q, open: tl('I_MILL_ON', 'C13C_MILL_TURN'), flag: done }); act(m, q.x, q.y, 'c14c_mill'); }
  }
  // 魔物は 決まった 部屋だけ（遊びの 所には 来ない）
  const table = C14C_TABLE[k];
  if (ENCOUNTER_TABLES[table]) {
    m.zoneAt = (x, y) => (P.rooms.some((r) => inBox(r, x, y)) ? table : 'safe:c14c');
    m.spawnCounts = { [table]: 5 };
  }
  // 案内の 人（前の 幕の 悪者。その 国が 終わると いない）
  const G = { water: ['ドクター・ワイダム', 'c12c_doctor'], bread: ['緑のグリンチョ', 'c13a_grincho'], lamp: ['夜の伯爵ドラキュロン', 'c13b_dracul'], wind: ['西の魔女ウエスティア', 'c13c_witch'] }[k];
  m.npcs.push(npc(`c14c_guide_${k}`, G[0], [P.guide.x, P.guide.y], G[1], `c14c_guide_${k}`, { dir: 'down', show: { not: [done] } }));
  // ほしがり（形は 国ごとに ちがう。前の 線で 場面が はじまる）
  m.npcs.push(npc(`c14c_hoshi_${k}`, 'ほしがり', [P.boss.x, P.boss.y], C14C_ART.hoshi[k], `c14c_hoshi_${k}_event`, { big: true, show: { all: [C14C.start, part[2]], not: [done] } }));
  trig(m, `c14c_hoshi_${k}_event`, P.scene, { all: [C14C.start, part[2]], not: [done] });
  finish(m);
  return m;
}

// ───── 今の 町と 村に 足す 物 ─────
function attachTowns(maps) {
  for (const k of C14C_KEYS) {
    const m = maps[C14C_TOWN[k]];
    if (!m) continue;
    const D = C14C_DOOR[k], ask = { all: [C14C_ASK[k]] };
    m.gates.push({ x: D.x, y: D.y, open: tl('HATCH', 'STAIRS_DOWN'), flag: C14C_ASK[k] });
    warp(m, D, M[k], C14C_POS[k].arrive, 'down', ask);
    m.npcs.push(npc(`c14c_back_${k}`, `${C14C_SHORT[k]}の国の荷車`, [C14C_CART[k].x, C14C_CART[k].y], `c14bx_cart_${k}`, 'c14c_back', { dir: 'down', show: { all: [C14C.start] } }));
    // 案内に 行って いる 間、町には いない
    for (const id of { water: [], bread: ['c13a_grincho_town'], lamp: ['c13b_dracul_town'], wind: ['c13c_witch_town'] }[k]) {
      const n = m.npcs.find((q) => q.id === id);
      if (!n) continue;
      m.npcs.push({ ...n, id: `${id}2`, show: { ...n.show, all: [...(n.show?.all || []), C14C_HOSHI[k]] } });
      n.show = { ...n.show, not: [...(n.show?.not || []), C14C_ASK[k]] };
    }
    finish(m);
  }
  const m = maps[C14C_NOW];
  if (!m) return;
  for (const k of C14C_KEYS) m.npcs.push(npc(`c14c_cart_${k}`, `${C14C_SHORT[k]}の国の荷車`, [C14C_CARTS[k].x, C14C_CARTS[k].y], `c14bx_cart_${k}`, `c14c_cart_${k}`, { dir: 'down', show: { all: [PART4_C14C_OPEN ? C14C_NEED : C14C.start] } }));
  for (const [k, p] of Object.entries(C14C_CARTS)) m.links.push({ x: p.x, y: p.y + 1, to: C14C_TOWN[k], show: { all: [C14C.start] } });
  // クリアの あと: 四人の 王が 置いて いった 小さな 食卓（2×2）
  [['NW', 0, 0], ['NE', 1, 0], ['SW', 0, 1], ['SE', 1, 1]].forEach(([q, dx, dy]) => { const x = C14C_KTABLE.x + dx, y = C14C_KTABLE.y + dy; m.gates.push({ x, y, open: T[`C14C_KTABLE_${q}`], flag: C14C.act3 }); act(m, x, y, 'c14c_ktable', { all: [C14C.act3] }); });
  trig(m, 'c14c_table_event', TOWN_POS14A.feast, { all: [...C14C_HOSHIS], not: [C14C.act3] });
  finish(m);
}

export function attachC14c(maps) {
  for (const k of C14C_KEYS) { const m = build(k); maps[m.id] = m; }
  attachTowns(maps);
}
