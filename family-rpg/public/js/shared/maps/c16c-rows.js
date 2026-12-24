// 第5部 第2章 第3幕「氷の山」（第157回）の マップの 形（maps/c16c.js が 読む）※ ネタバレ注意（docs/plan-part5-ch2.md）
//   W がけ / s 雪 / p ふみかためた 道 / T 雪の 木 / r 雪の 岩 / i すべる 氷 / B 雪だまり（すべって 当たる）/ O 渡し台 / K 氷の かまど（よこ2）/ A 灯り / D 氷の 戸・R 氷の 根の 口（よこ3。まん中だけ 通れる）/ G 道を ふさぐ 氷
//   w 洞くつの かべ / f 洞くつの 床 / h 広間の 床 / I 氷の 柱 / t つらら / v 水 / Z 息の 文字の かべ（よこ3）/ X 昔の 生き物（よこ3）/ F 足もと
import { grid, toRows, fill, put, disc, rnd } from './c16b-rows.js';
const wide = (g, p, ch) => { fill(g, p.x - 1, p.y, p.x + 1, p.y, 'F'); g[p.y][p.x] = ch; };

// ───── 氷の 戸（上）→ 灯りの 坂（下へ。66×98）─────
// 段（TER）と 段の 間が すべる 坂（かべで 5つの 道に 分かれて いる。どの 道でも 必ず 下に 着く）
export const LANE_W = 8, LANE_X = [11, 20, 29, 38, 47]; // 道の 左はし（はば 8・間の かべ 1）
export const TER16C = [31, 42, 53, 64, 75, 86].map((y0) => ({ y0, y1: y0 + 3 })); // 段の 上と 下の 行
export const LAMPS16C = [{ x: 51, y: 43 }, { x: 14, y: 54 }, { x: 42, y: 65 }, { x: 23, y: 76 }, { x: 33, y: 87 }]; // 坂の 灯り（じゅんばん）
export const laneOf = (x) => Math.max(0, LANE_X.findLastIndex((q) => x >= q));
export const FOOT_POS16C = {
  west: [13, 14, 15, 16].map((y) => ({ x: 0, y })), arrive: { x: 3, y: 14 }, startScene: { x: 6, y: 8, w: 1, h: 12 },
  table: { x: 14, y: 9 }, woolScene: { x: 24, y: 3, w: 1, h: 23 }, wool: [{ x: 30, y: 11 }, { x: 35, y: 9 }, { x: 38, y: 13 }], kid: { x: 34, y: 14 }, kiln: { x: 45, y: 12 },
  lamp0: { x: 29, y: 25 }, door: { x: 32, y: 27 },
  south: [30, 31, 32, 33].map((x) => ({ x, y: 97 })), southIn: { x: 31, y: 94 }, gate: [30, 31, 32, 33].map((x) => ({ x, y: 91 })),
};
export const FOOT_CHESTS16C = [[52, 18], [12, 87]];
export const FOOT_ROWS16C = (() => {
  const W = 66, H = 98, g = grid(W, H, 'W'), P = FOOT_POS16C;
  disc(g, 32, 15, 25, 11, 's'); fill(g, 0, 12, 12, 17, 's'); fill(g, 0, 14, 31, 15, 'p', ['s']); fill(g, 24, 22, 40, 26, 's', ['W']); fill(g, 31, 14, 33, 26, 'p');
  for (let y = 4; y < 27; y++) for (let x = 6; x < 58; x++) if (g[y][x] === 's' && rnd(x, y) < 4 && Math.hypot(x - 34, (y - 13) * 1.4) > 9 && Math.abs(x - 32) > 4) g[y][x] = (x + y) % 2 ? 'T' : 'r';
  put(g, [[17, 7], [21, 6], [48, 8], [51, 12], [46, 19], [15, 20], [19, 22]], 'T', ['s']); put(g, [[23, 21], [42, 20]], 'r', ['s']);
  fill(g, P.table.x - 2, P.table.y - 1, P.table.x + 2, P.table.y + 2, 's'); g[P.table.y][P.table.x] = 'O'; fill(g, P.kiln.x - 2, P.kiln.y - 1, P.kiln.x + 3, P.kiln.y + 2, 's'); put(g, [[P.kiln.x, P.kiln.y]], 'K'); put(g, [[P.kiln.x + 1, P.kiln.y]], 'F');
  g[P.lamp0.y][P.lamp0.x] = 'A';
  fill(g, 24, 27, 40, 27, 'W'); fill(g, 31, 28, 33, 30, 's'); wide(g, P.door, 'D');
  // 坂
  TER16C.forEach((t, i) => {
    fill(g, 11, t.y0, 54, t.y1, 's');
    if (i < TER16C.length - 1) for (const x0 of LANE_X) fill(g, x0, t.y1 + 1, x0 + LANE_W - 1, TER16C[i + 1].y0 - 1, 'i');
  });
  // 坂の とちゅうの 雪だまり（ぶつかっても、横へ すべって また 下りられる）
  for (const [i, l, dx, dy] of [[0, 1, 3, 3], [0, 3, 5, 2], [1, 0, 2, 3], [1, 2, 4, 4], [2, 3, 3, 2], [2, 1, 5, 4], [3, 4, 2, 3], [3, 2, 5, 2], [4, 0, 4, 3], [4, 3, 2, 4]]) g[TER16C[i].y1 + dy][LANE_X[l] + dx] = 'B';
  for (const q of LAMPS16C) g[q.y][q.x] = 'A';
  fill(g, 30, 90, 33, 97, 's'); for (const d of P.gate) g[d.y][d.x] = 'G';
  return toRows(g);
})();

// ───── 息の 文字の 洞くつ（52×56。南西から 入って、北東へ）─────
export const CAVE_POS16C = {
  south: [9, 10, 11, 12].map((x) => ({ x, y: 55 })), arrive: { x: 10, y: 52 },
  walls: [{ x: 11, y: 38 }, { x: 26, y: 20 }, { x: 40, y: 12 }], // 息を はくと、文字が 出る かべ
  crackScene: { x: 24, y: 30, w: 1, h: 8 }, crack: { x: 33, y: 34 }, fossil: { x: 40, y: 41 },
  north: [35, 36, 37, 38].map((x) => ({ x, y: 0 })), northIn: { x: 36, y: 3 },
};
export const CAVE_CHESTS16C = [[4, 33], [46, 44]];
export const CAVE_ROWS16C = (() => {
  const W = 52, H = 56, g = grid(W, H, 'w');
  disc(g, 11, 45, 9, 7, 'f'); fill(g, 9, 44, 12, 55, 'f'); fill(g, 3, 31, 6, 42, 'f'); fill(g, 5, 39, 9, 43, 'f'); fill(g, 14, 32, 26, 36, 'f'); fill(g, 14, 34, 17, 44, 'f');
  disc(g, 32, 33, 9, 6, 'f'); fill(g, 36, 36, 41, 45, 'f'); fill(g, 38, 42, 47, 46, 'f'); // 南の 行き止まり（宝箱）
  fill(g, 28, 18, 33, 30, 'f'); disc(g, 28, 24, 8, 4, 'f'); fill(g, 32, 14, 42, 20, 'f'); fill(g, 34, 0, 39, 16, 'f');
  for (const q of CAVE_POS16C.walls) { fill(g, q.x - 2, q.y - 1, q.x + 2, q.y - 1, 'w'); fill(g, q.x - 1, q.y + 1, q.x + 1, q.y + 1, 'f'); wide(g, q, 'Z'); }
  disc(g, 33.5, 34.5, 2.4, 1.1, 'v'); wide(g, CAVE_POS16C.fossil, 'X'); // さけめ（水が しみ出して いる）
  put(g, [[5, 47], [18, 33], [38, 30]], 'I', ['f']); put(g, [[16, 48], [24, 26], [41, 19], [46, 42]], 't', ['f']);
  return toRows(g);
})();

// ───── 大王の 広間（46×40）─────
export const HALL_POS16C = {
  south: [21, 22, 23, 24].map((x) => ({ x, y: 39 })), arrive: { x: 22, y: 36 }, scene: { x: 17, y: 28, w: 12, h: 1 }, stand: { x: 22, y: 26 },
  boss: { x: 23, y: 16 }, pillar: { x: 15, y: 15 }, root: { x: 23, y: 7 }, letter: { x: 32, y: 8 }, // 氷の 根の 口（くしゃみで 開く）
};
export const HALL_CHESTS16C = [[37, 24]];
export const HALL_ROWS16C = (() => {
  const W = 46, H = 40, g = grid(W, H, 'w'), P = HALL_POS16C;
  disc(g, 23, 18, 19, 12, 'h'); fill(g, 18, 28, 27, 32, 'h'); fill(g, 20, 31, 25, 39, 'p'); fill(g, 21, 7, 25, 9, 'h');
  fill(g, 10, 5, 36, 6, 'w'); wide(g, P.root, 'R'); fill(g, 21, 7, 21, 7, 'w'); fill(g, 25, 7, 25, 7, 'w'); fill(g, 30, 7, 34, 7, 'w'); wide(g, P.letter, 'Z'); fill(g, 31, 9, 33, 9, 'h');
  put(g, [[P.pillar.x, P.pillar.y], [31, 15], [10, 20], [36, 19]], 'I', ['h']); put(g, [[12, 11], [34, 12], [9, 24]], 't', ['h']);
  return toRows(g);
})();
