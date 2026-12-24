// 第5部 第2章 第2幕「火の山」（第157回）の マップの 形（maps/c16b.js が 読む）※ ネタバレ注意（docs/plan-part5-ch2.md）
//   W がけ / k 黒い 岩 / g 水晶の かけらの 地面 / h 広間の 床 / * 火の 花 / p 灰の 道 / C 大きな 水晶 / c 小さな 水晶 / r 岩 / I 石の 柱 / V 火の 口 / T 赤い 葉の 木 / l 灯ろう / N 竜の 寝床（よこ2）/ F 足もと / L よう岩 / O 渡し台 / S 氷を おく 石 / R 火の 根の 口（よこ3。まん中だけ 通れる）
export const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
export const toRows = (g) => g.map((r) => r.join(''));
export const fill = (g, x0, y0, x1, y1, ch, only = null) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x] !== undefined && (!only || only.includes(g[y][x]))) g[y][x] = ch; };
export const put = (g, list, ch, only = null) => { for (const [x, y] of list) if (!only || only.includes(g[y][x])) g[y][x] = ch; };
export const disc = (g, cx, cy, rx, ry, ch, only = null) => { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!only || only.includes(g[y][x]))) g[y][x] = ch; };
export const rnd = (x, y) => ((x * 73 + y * 151 + x * y * 19 + (x ^ y) * 7) >>> 0) % 101;

// ───── ふもと・赤い 水晶の 林（56×60）─────
export const FOOT_POS16B = {
  south: [26, 27, 28, 29].map((x) => ({ x, y: 59 })), arrive: { x: 27, y: 55 }, startScene: { x: 22, y: 52, w: 12, h: 2 },
  table: { x: 34, y: 49 }, // 渡し台（となりの 山へ）
  grove: { x: 28, y: 27 }, lampScene: { x: 23, y: 40, w: 10, h: 1 }, lamper: { x: 25, y: 26 }, kid: { x: 30, y: 27 },
  north: [26, 27, 28, 29].map((x) => ({ x, y: 0 })), northIn: { x: 27, y: 3 },
};
export const FOOT_CHESTS16B = [[10, 45], [46, 22]];
export const FOOT_ROWS16B = (() => {
  const W = 56, H = 60, g = grid(W, H, 'W'), P = FOOT_POS16B;
  disc(g, 28, 52, 13, 8.4, 'k'); disc(g, 12, 45, 6, 4.4, 'k'); fill(g, 12, 45, 20, 47, 'k'); fill(g, 23, 34, 32, 46, 'k');
  disc(g, 28, 27, 19, 11, 'g'); disc(g, 45, 22, 6, 4.4, 'g'); fill(g, 24, 3, 31, 18, 'k', ['W']); fill(g, 26, 0, 29, 59, 'k', ['W']);
  fill(g, 27, 1, 28, 59, 'p');
  // 林: 水晶（道と 竜の いる 所は あける）
  for (let y = 17; y < 38; y++) for (let x = 9; x < 50; x++) if (g[y][x] === 'g') { const r = rnd(x, y), d = Math.hypot(x - 28, (y - 27) * 1.4); if (d < 7 || Math.abs(x - 27.5) < 3) continue; if (r < 7 && (x + y) % 2) g[y][x] = 'C'; else if (r > 92) g[y][x] = 'c'; else if (r > 84) g[y][x] = '*'; }
  put(g, [[21, 23], [34, 23], [20, 31], [35, 31], [23, 20], [32, 20]], 'C'); put(g, [[23, 24], [33, 26], [22, 30]], 'c');
  put(g, [[22, 27]], 'N'); put(g, [[23, 27]], 'F');
  put(g, [[18, 51], [38, 54], [19, 56], [36, 57], [24, 12], [31, 8], [25, 6]], 'r', ['k']); put(g, [[17, 54], [39, 50], [14, 43], [24, 9], [31, 14]], 'T', ['k']); put(g, [[24, 40], [31, 44]], 'V', ['k']);
  for (let y = 34; y < 59; y++) for (let x = 6; x < 44; x++) if (g[y][x] === 'k' && rnd(x, y) > 95) g[y][x] = '*';
  // 見えて いる だけの よう岩（林の 西と 東）
  for (const [cx, cy, rx, ry] of [[12, 32, 4, 2], [43, 32, 4.4, 2]]) disc(g, cx, cy, rx, ry, 'L');
  fill(g, P.table.x - 1, P.table.y, P.table.x + 1, P.table.y + 1, 'k'); put(g, [[P.table.x, P.table.y]], 'O');
  return toRows(g);
})();

// ───── よう岩の 川（44×72。川は 3本。下から 上へ わたる）─────
// 1本の 川 ＝ { a 手前の 石, b 向こうの 石, near 手前の 岸, far 向こうの 岸, cells 石の 道（手前から じゅんに）}
const line = (x0, y0, x1, y1) => { const out = []; let x = x0, y = y0; const sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0); for (;;) { out.push([x, y]); if (x === x1 && y === y1) return out; x += sx; y += sy; } };
// 2マス はばの 道: たては 右どなり、よこは 下どなりも
export const road = (...pts) => { const out = [], seen = new Set(); for (let i = 1; i < pts.length; i++) { const v = pts[i][0] === pts[i - 1][0]; for (const [x, y] of line(...pts[i - 1], ...pts[i])) out.push([x, y], v ? [x + 1, y] : [x, y + 1]); } return out.filter(([x, y]) => { const k = `${x},${y}`; return !seen.has(k) && seen.add(k); }); };
export const RIVERS16B = [
  { y0: 51, y1: 57, a: { x: 24, y: 59 }, b: { x: 24, y: 49 }, near: { x: 21.9, y: 58.7 }, far: { x: 21.9, y: 50.3 }, cells: road([21, 57], [21, 51]) },
  { y0: 32, y1: 42, a: { x: 19, y: 44 }, b: { x: 31, y: 30 }, near: { x: 16.9, y: 43.7 }, far: { x: 28.9, y: 31.3 }, cells: road([16, 42], [16, 38], [22, 38], [22, 35], [28, 35], [28, 32]) },
  { y0: 11, y1: 23, a: { x: 31, y: 25 }, b: { x: 24, y: 9 }, near: { x: 28.9, y: 24.7 }, far: { x: 21.9, y: 10.3 }, cells: road([28, 23], [28, 20], [34, 20], [34, 17], [21, 17], [21, 11]) },
];
export const RIVER_POS16B = {
  south: [20, 21, 22, 23].map((x) => ({ x, y: 71 })), arrive: { x: 21, y: 68 }, look: { x: 12, y: 63, w: 21, h: 1 },
  north: [20, 21, 22, 23].map((x) => ({ x, y: 0 })), northIn: { x: 21, y: 3 }, crossScene: { x: 10, y: 7, w: 24, h: 1 },
};
export const RIVER_CHESTS16B = [[34, 47], [9, 27]];
export const RIVER_ROWS16B = (() => {
  const W = 44, H = 72, g = grid(W, H, 'W');
  const bank = (y0, y1, x0, x1) => { for (let y = y0; y <= y1; y++) { const n = Math.round(Math.sin(y * 1.7) * 1.2); fill(g, x0 + n, y, x1 - n, y, 'k'); } };
  bank(58, 70, 12, 32); bank(43, 50, 8, 36); bank(24, 31, 8, 37); bank(3, 10, 12, 32); fill(g, 19, 0, 24, 6, 'k'); fill(g, 19, 66, 24, 71, 'k');
  for (const r of RIVERS16B) fill(g, 3, r.y0, W - 4, r.y1, 'L');
  put(g, [[12, 47], [30, 45], [35, 27], [13, 26], [28, 61], [29, 6]], 'r', ['k']); put(g, [[10, 45], [33, 29], [16, 5]], 'C', ['k']); put(g, [[29, 48], [18, 28], [27, 4]], 'c', ['k']); put(g, [[27, 67], [16, 61], [23, 27]], 'V', ['k']); put(g, [[14, 66], [34, 44], [11, 29]], 'T', ['k']);
  for (const r of RIVERS16B) put(g, [[r.a.x, r.a.y], [r.b.x, r.b.y]], 'S');
  fill(g, 21, 60, 22, 71, 'p', ['k']); fill(g, 21, 0, 22, 9, 'p', ['k']);
  return toRows(g);
})();

// ───── 主の 広間（44×38）─────
export const HALL_POS16B = {
  south: [20, 21, 22, 23].map((x) => ({ x, y: 37 })), arrive: { x: 21, y: 34 }, scene: { x: 19, y: 32, w: 6, h: 1 }, stand: { x: 21, y: 25 },
  boss: { x: 22, y: 16 }, root: { x: 22, y: 13 }, // 火の 根の 口（主が すわって いた 所の うしろ）
};
export const HALL_CHESTS16B = [[36, 23]];
export const HALL_ROWS16B = (() => {
  const W = 44, H = 38, g = grid(W, H, 'W'), P = HALL_POS16B;
  disc(g, 22, 17, 18, 13, 'h'); fill(g, 17, 26, 26, 31, 'h'); fill(g, 19, 30, 24, 37, 'k'); fill(g, 21, 26, 22, 37, 'p');
  put(g, [[8, 12], [35, 12], [7, 20], [36, 18], [12, 27], [31, 27]], 'I', ['h']); put(g, [[13, 7], [30, 7], [9, 23]], 'C', ['h']); put(g, [[10, 9], [33, 9], [35, 25]], 'c', ['h']);
  disc(g, 11, 17, 2.2, 1.2, 'L', ['h']); disc(g, 32, 20, 2.2, 1.2, 'L', ['h']);
  fill(g, P.root.x - 1, P.root.y, P.root.x + 1, P.root.y, 'F'); g[P.root.y][P.root.x] = 'R';
  return toRows(g);
})();
