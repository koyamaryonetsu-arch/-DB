// 第5部 第3章 第2幕（第159回）の マップの 形（maps/c17b.js が 読む）※ ネタバレ注意（docs/plan-part5-ch3.md）
//   ゆりかごの 間: % かべ / o 床 / a 通り道（4マス）/ e 一番 奥の 広い 所 / c ゆりかご（ぜんぶで 1023。1024番だけは 物の 絵）/ s からの かけら / I 船の あばら / l 灯り / D 戸（よこ3の まん中）/ . 足もと
//   船の 庭: * うその 空 / M 二つの 月 / v へこんだ 空 / g 紫の 草 / p 小道 / f 花 / b 花壇 / T 丸い 木 / B 石の 板（よこ3）
//   昔の 海岸: S 砂 / W ぬれた 砂 / F 波打ちぎわ / w 海 / R 岩
import { grid, toRows, fill, put, disc, rnd } from './c16b-rows.js';

// ───── ゆりかごの 間（65×104）: 南の 戸 → 曲がりながら 北へ → 一番 奥（1024番）→ 北の 戸 ─────
const CX = 32;
export const HALL_POS17B = {
  south: [31, 32, 33].map((x) => ({ x, y: 103 })), arrive: { x: CX, y: 99 }, scene: { x: 2, y: 95, w: 61, h: 1 }, stand: { x: CX, y: 92 },
  lastScene: { x: 2, y: 19, w: 61, h: 1 }, stand1: { x: CX, y: 15 }, last: { x: CX, y: 11 }, door: { x: CX, y: 4 }, doorIn: { x: CX, y: 7 },
  // 走る 道の かど（北から 南へ。地図の 右へ 曲がる 所が 2つ）
  run: [{ x: CX, y: 9 }, { x: CX, y: 24 }, { x: 49, y: 24 }, { x: 49, y: 43 }, { x: 15, y: 43 }, { x: 15, y: 63 }, { x: 49, y: 63 }, { x: 49, y: 82 }, { x: CX, y: 82 }, { x: CX, y: 101 }],
  goal: { x: CX, y: 99 }, ribs: [34, 54, 72], robo: { x: 28, y: 89 }, light: { x: 37, y: 79 },
};
export const HALL_CHESTS17B = [[7, 80], [59, 58], [6, 30]];
const HALL = (() => {
  const W = 65, H = 104, g = grid(W, H, '%'), P = HALL_POS17B, R = P.run;
  fill(g, 2, 5, W - 3, H - 5, 'o'); for (const x of [2, W - 3]) for (const y of [5, H - 5]) g[y][x] = '%';
  fill(g, CX - 2, H - 6, CX + 2, H - 1, 'a');
  for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i]; fill(g, Math.min(a.x, b.x) - 2, Math.min(a.y, b.y) - (a.y === b.y ? 1 : 0), Math.max(a.x, b.x) + 2, Math.max(a.y, b.y) + (a.y === b.y ? 2 : 0), 'a', ['o', 'a']); }
  disc(g, CX + 0.5, 91, 9, 5, 'a', ['o', 'a']); disc(g, CX + 0.5, 11.5, 11, 7, 'e', ['o', 'a']);
  // ゆりかご: 1つ おきに（どの ゆりかごにも となりから ふれられる）。通り道の はしの 1マスは あける
  const spots = [], busy = [P.robo, P.light, ...HALL_CHESTS17B.map(([x, y]) => ({ x, y }))];
  for (let y = H - 7; y >= 6; y -= 2) for (let x = 3; x < W - 3; x += 2) if (g[y][x] === 'o' && g[y][x - 1] !== 'a' && g[y][x + 1] !== 'a' && !busy.some((q) => Math.abs(q.x - x) < 2 && Math.abs(q.y - y) < 2)) spots.push([x, y]);
  while (spots.length > 1023) spots.splice(Math.floor(((rnd(spots.length, 7) + 0.5) / 100) * spots.length) % spots.length, 1);
  put(g, spots, 'c');
  for (const y of P.ribs) fill(g, 2, y, W - 3, y, 'I', ['o']); // 船の あばら: 通り道の 所だけ 開いて いる（道が 曲がりくねる）
  for (let y = 7; y < H - 6; y++) for (let x = 3; x < W - 3; x++) if (g[y][x] === 'o' && rnd(x, y) > 96) g[y][x] = 's';
  put(g, [[28, 98], [36, 98], [24, 11], [40, 11]], 'l');
  fill(g, P.door.x - 1, 4, P.door.x + 1, 4, '.'); g[4][P.door.x] = 'D';
  return { rows: toRows(g), spots };
})();
export const HALL_ROWS17B = HALL.rows;
// 番号: 南（入り口）から 1番・北へ 行くほど 大きい。おなじ 列では 通り道に 近い 物から（1番は 入り口の すぐ そば）。調べる 物・ご先祖当ての 物は、その 列の 通り道の となり
export const CRADLES17B = (() => {
  const far = ([x, y]) => { for (let d = 1; d < 60; d++) for (const s of [-1, 1]) if ('ae'.includes(HALL.rows[y][x + s * d] || '?')) return d; return 99; };
  const l = HALL.spots.map((q) => ({ x: q[0], y: q[1], d: far(q) })).sort((a, b) => b.y - a.y || a.d - b.d || a.x - b.x);
  for (const n of [256, 388, 640, 901]) { const i = l.findIndex((q) => q.y === l[n - 1].y); [l[i], l[n - 1]] = [l[n - 1], l[i]]; }
  return l.map((q, i) => ({ n: i + 1, x: q.x, y: q.y }));
})();
export const cradle17 = (n) => CRADLES17B[n - 1];

// ───── 船の 庭（49×50）─────
export const YARD_POS17B = {
  south: [23, 24, 25].map((x) => ({ x, y: 49 })), arrive: { x: 24, y: 45 }, scene: { x: 2, y: 39, w: 45, h: 1 }, stand: { x: 24, y: 28 }, again: { x: 2, y: 34, w: 45, h: 1 },
  slab: { x: 24, y: 20 }, bump: { x: 41, y: 27 }, moons: [{ x: 13, y: 5 }, { x: 34, y: 5 }], tree: { x: 24, y: 13 }, robo: { x: 13, y: 26 }, bug: { x: 34, y: 33 }, bed: { x: 12, y: 24 },
};
export const YARD_CHESTS17B = [[10, 37], [39, 14]];
export const YARD_ROWS17B = (() => {
  const W = 49, H = 50, g = grid(W, H, '*'), P = YARD_POS17B, c = 24.5;
  disc(g, c, 25, 21, 19.5, 'g'); fill(g, 21, 40, 27, H - 1, 'g', ['*']); fill(g, 23, 21, 25, H - 1, 'p', ['g']); disc(g, c, 24, 8, 6, 'p', ['g']);
  for (const [x, y, r] of [[11, 32, 4], [37, 34, 4], [10, 18, 4], [38, 19, 4], [24, 9, 4]]) disc(g, x, y, r, r * 0.7, 'f', ['g']);
  fill(g, 10, 24, 14, 24, 'b'); fill(g, 34, 24, 38, 24, 'b'); fill(g, 33, 31, 36, 31, 'b');
  for (const [x, y] of [[17, 14], [31, 14], [8, 28], [16, 36], [32, 37], [41, 31], [20, 10], [28, 10], [35, 12], [13, 13]]) if (g[y][x] !== '*') g[y][x] = 'T';
  fill(g, P.slab.x - 1, P.slab.y, P.slab.x + 1, P.slab.y, '.'); g[P.slab.y][P.slab.x] = 'B';
  for (const q of P.moons) { fill(g, q.x - 2, q.y + 1, q.x + 3, 14, 'g', ['*']); fill(g, q.x - 1, q.y, q.x + 1, q.y, '.'); g[q.y][q.x] = 'M'; } // 手が とどく 所まで 行ける
  fill(g, P.bump.x, P.bump.y, W - 1, P.bump.y, '*'); fill(g, 30, P.bump.y, P.bump.x - 1, P.bump.y, 'g', ['*']); g[P.bump.y][P.bump.x] = 'v';
  return toRows(g);
})();

// ───── 昔の 夜の 海岸（場面だけ。46×32）─────
export const PAST_POS17B = { stand: { x: 24, y: 16 }, leaf: { x: 13, y: 16 }, rock: { x: 5, y: 13 }, watch: { x: 30, y: 20 } };
export const PAST_ROWS17B = (() => {
  const W = 46, H = 32, g = grid(W, H, 'S'); fill(g, 0, 0, 13, H - 1, 'w');
  for (let y = 0; y < H; y++) { const e = 14 + Math.round(Math.sin(y * 0.5) * 1.2); fill(g, 0, y, e, y, 'w'); g[y][e + 1] = 'F'; g[y][e + 2] = 'W'; }
  for (const [x, y] of [[40, 5], [37, 27], [33, 4], [42, 20]]) g[y][x] = 'R';
  return toRows(g);
})();
