// 謎解きの扉の 地図（場所の 表 data/mystery-place-e.js・-c.js → 地図。1つの 場所に 2枚 … 2組が 同時に 遊べる）
//   扉・仕掛けの 台・動く 物は 地図に 置かない（world/mystery.js が その 冒険の ようすで 送る）
import { T } from '../tiles.js';
import { PLACES_E } from '../data/mystery-place-e.js';
import { PLACES_C } from '../data/mystery-place-c.js';
import { myMap } from '../data/mystery.js';

export const MY_PLACES = {}; // { e1: { name, rooms, spots, gates, … そろえた 形 } }
const FALL = { e1: ['FLOOR_WOOD', 'CARPET', 'WALL_STONE'], FLOOR: 'FLOOR_STONE', RUG: 'CARPET', WALL: 'WALL_STONE' }; // 絵の タイルが まだ ない 時
const tile = (key, k) => T[`MY_${key.toUpperCase()}_${k}`] ?? T[FALL[k]];

// 部屋の 四角（rooms・open・rug）か、1枚の 文字の 図（rows）から、マスの 表を 作る
function cellsOf(P) {
  if (P.rows) return { w: P.rows[0].length, h: P.rows.length, at: (x, y) => P.rows[y]?.[x] || ' ' };
  const g = Array.from({ length: P.h }, () => Array(P.w).fill(' ')), fill = ([x, y, w, h], c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
  const rooms = Object.values(P.rooms).map((r) => r.r), door = P.gates.filter((q) => q.to).flatMap((q) => [[q.c[0], q.c[1], q.w || 2, 2]]);
  for (const [x, y, w, h] of [...rooms, ...P.open, ...door]) fill([x - 1, y - 2, w + 2, h + 3], '#');
  for (const r of [...rooms, ...P.open, ...door]) fill(r, '.');
  for (const r of P.rug || []) fill(r, ',');
  return { w: P.w, h: P.h, at: (x, y) => g[y]?.[x] || ' ' };
}
// 表の 書き方を そろえる（どちらの 書き方でも、ここから 先は 同じ 形）
//   spots: { id, room, at: [x, y], w, name, s, art, line } ／ gates: { id, to, cells, at, w, dev } ／ rooms: { id: { name, r } }
function tidy(P) {
  const rooms = Object.fromEntries(Object.entries(P.rooms).map(([k, r]) => [k, Array.isArray(r) ? { name: r[0], r: r.slice(1) } : r]));
  const spots = P.spots.map((q) => ({ ...q, w: q.w || 1, at: q.at || (q.wall ? [q.c[0] + q.w / 2, q.c[1] - 0.05] : [q.c[0] + q.w / 2, q.c[1] + 0.9]), solid: q.wall ? 0 : q.solid ?? (q.c ? 1 : 0) }));
  const gates = (P.gates || []).map((g) => { const w = g.w || 2; return g.cells ? { ...g, w } : { ...g, w, at: [g.c[0] + w / 2, g.c[1] + 1.95], cells: g.to ? Array.from({ length: w * 2 }, (_, i) => [g.c[0] + (i % w), g.c[1] + Math.floor(i / w)]) : [], ...(g.dev ? { dev: [g.dev[0], g.dev[1] + 0.9] } : {}) }; });
  return { props: [], open: [], ...P, rooms, spots, gates };
}
export const inRoom = (P, id, x, y) => { const r = P.rooms[id]?.r; return !!r && x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3]; };
export const roomAt = (P, x, y) => Object.keys(P.rooms).find((k) => inRoom(P, k, x, y)) || '';

function build(key, P, id) {
  const M = 6, G = cellsOf(P), W = G.w + M * 2, H = G.h + M * 2, tiles = Array(W * H).fill(T.VOID), fdSolid = new Set(), fdProps = [];
  for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) { const c = G.at(x, y); if (c !== ' ') tiles[(y + M) * W + x + M] = tile(key, c === '#' ? 'WALL' : c === ',' ? 'RUG' : 'FLOOR'); }
  const put = (q, i, k) => { fdProps.push({ id: `${k}${i}`, s: q.s, x: M + (q.at ? q.at[0] : q.x), y: M + (q.at ? q.at[1] : q.y), d: q.d || 'down', z: 0, k: q.k || 1 }); if (q.solid) for (let j = 0; j < Math.max(1, Math.round(q.w || 1)); j++) fdSolid.add(`${M + Math.floor((q.at ? q.at[0] : q.x) - (q.w || 1) / 2 + j + 0.01)},${M + Math.floor((q.at ? q.at[1] : q.y) - 0.01)}`); };
  P.spots.forEach((q, i) => q.s && put(q, i, 's')); (P.props || []).forEach((q, i) => put(q, i, 'p'));
  for (const g of P.gates) if (g.dev) fdSolid.add(`${M + Math.floor(g.dev[0])},${M + Math.floor(g.dev[1] - 0.01)}`);
  if (P.path) for (const [x, y] of [P.path.lever, P.path.board]) fdSolid.add(`${M + x},${M + y}`); // 奥の レバーと、手前の 案内板
  return {
    id, name: P.name, kind: 'dungeon', bgm: P.bgm || 'c11b_back', dark: false, indoor: true, famOnly: true, warpKind: 'dungeon', noEscape: true, noExplore: true, c9dShowAll: true, noEscapeHint: '手帳の「広間へ帰る」か、導きの糸で帰れるよ',
    fdProps, fdSolid, w: W, h: H, tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [],
    zoneAt: () => 'safe:famdun', areaName: () => P.name, bgmAt: () => P.bgm || 'c11b_back', spawnCounts: {},
  };
}
export const MY_OFF = 6; // 場所の 表の マス → 地図の マス（まわりに かべの 外の 暗い 所が 6マス）
export function attachMystery(maps) {
  for (const [key, raw] of Object.entries({ ...PLACES_E, ...PLACES_C })) { const P = (MY_PLACES[key] = tidy(raw)); for (const slot of [0, 1]) { const id = myMap(key, slot); maps[id] = build(key, P, id); } }
  return maps;
}
