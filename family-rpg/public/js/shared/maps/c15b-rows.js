// 第5部 第1章 第2幕「草の海」（第151回）の マップの 形（maps/c15b.js が 読む）※ ネタバレ注意（docs/plan-part5.md の 5）
// きまり: 草の 海に 道は 描かない（ふんだ 所が 道に なる）。入れない 草は 大きな かたまりで（1マス はばの 所を 作らない）
const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x] !== undefined) g[y][x] = ch; };
const put = (g, list, ch) => { for (const p of list) { const [x, y] = Array.isArray(p) ? p : [p.x, p.y]; g[y][x] = ch; } };
const disc = (g, cx, cy, rx, ry, ch, only = null) => { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!only || only.includes(g[y][x]))) g[y][x] = ch; };
const rnd = (x, y) => ((x * 73 + y * 151 + x * y * 19 + (x ^ y) * 7) >>> 0) % 101;
function smooth(g, walk, wall) {
  const ok = (x, y) => walk.includes(g[y]?.[x]);
  for (let k = 0; k < 14; k++) {
    let n = 0;
    for (let y = 1; y < g.length - 1; y++) for (let x = 1; x < g[0].length - 1; x++) {
      if (!ok(x, y)) continue;
      const N = ok(x, y - 1), S = ok(x, y + 1), E = ok(x + 1, y), W = ok(x - 1, y);
      if (N + S + E + W <= 1 || (N + S + E + W === 2 && (N || S) && (E || W) && !ok(x + (E ? 1 : -1), y + (S ? 1 : -1)))) { g[y][x] = wall; n++; }
    }
    if (!n) return;
  }
}

// ───── 草の 海（96×96）─────
// K 入れない 深い 草 / a 背より 高い 草 / g 短い 草 / * 花 / h 見晴らし岩（登れる 岩）/ q 大足あと / N 骨 / U かさの 木 / b つぼみ / m ぬかるみ / c 宝箱
export const SEA15B = { w: 96, h: 96 };
export const SEA_POS15B = {
  south: [46, 47, 48, 49].map((x) => ({ x, y: 95 })), arrive: { x: 47, y: 92 },
  drum: { x: 46, y: 88, w: 4, h: 1 }, // 太鼓が 聞こえる（場面 0）
  looks: [{ x: 27, y: 66 }, { x: 74, y: 58 }, { x: 60, y: 22 }], // 見晴らし岩 3つ（まん中）
  baby: { x: 26, y: 27 }, meadow: { x: 26, y: 27, rx: 16, ry: 11 }, // 子どもの 首長・群れの 広場
  mother: { x: 34, y: 25 }, // 乗せて くれる 首長（広場の 東）
  deep: { x: 44, y: 1, w: 8, h: 1 },
};
const L3 = SEA_POS15B.looks;
export const SEA_DIGS15B = [[41, 84], [58, 79], [34, 74], [14, 72], [18, 54], [62, 66], [84, 66], [82, 46], [50, 46], [44, 33], [70, 30], [52, 12]].map(([x, y]) => ({ x, y }));
export const SEA_CHESTS15B = [[10, 84], [86, 82], [88, 40], [8, 44], [76, 10], [14, 10]];
export const SEA_PRINTS15B = [{ x: 47, y: 74, s: 3.4, rot: -0.5, dry: true }, { x: 38, y: 58, s: 3.4, rot: -0.7, dry: true }, { x: 34, y: 45, s: 3.4, rot: -0.2, dry: true }, { x: 64, y: 40, s: 3, rot: 0.6, dry: true }, { x: 26, y: 27, s: 4.6, rot: 0.2, dry: true }];
export const SEA_ROWS15B = (() => {
  const { w: W, h: H } = SEA15B, g = grid(W, H, 'a'), P = SEA_POS15B;
  // ふちと、中の 深い 草の かたまり
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, y, W - 1 - x, H - 1 - y); if (e < 3 + (rnd(x >> 2, y >> 2) % 3)) g[y][x] = 'K'; }
  for (const [x, y, rx, ry] of [[30, 82, 7, 4], [64, 86, 8, 4], [72, 72, 9, 4], [50, 62, 4, 8], [12, 62, 5, 4], [40, 50, 3.4, 5], [60, 50, 8, 3.4], [84, 54, 4, 5], [22, 45, 7, 3.4], [50, 36, 4, 6], [72, 40, 6, 3.6], [82, 26, 5, 5], [44, 20, 3.4, 5], [70, 14, 7, 3.4], [28, 12, 5, 3], [88, 66, 3.4, 4], [10, 26, 3, 5], [58, 8, 4, 3], [58, 32, 4, 3]]) disc(g, x, y, rx, ry, 'K');
  // 短い 草の 空き地
  for (const [x, y, rx, ry] of [[48, 92, 4, 2.6], [47.5, 74.5, 4, 3], [38.5, 58.5, 4, 3], [34.5, 45.5, 3.6, 3], [64.5, 40.5, 4, 3], [84, 82, 4, 2.6], [88, 40, 3, 2.6], [76, 10, 3, 2.4], [14, 11, 4, 2.6], [10, 84, 3, 2.4], [9, 45, 3, 2.4]]) disc(g, x, y, rx, ry, 'g');
  const M = P.meadow; disc(g, M.x + 0.5, M.y + 0.5, M.rx, M.ry, 'g');
  for (const r of L3) { disc(g, r.x + 0.5, r.y + 0.5, 6.4, 4.8, 'g'); disc(g, r.x + 0.5, r.y + 0.5, 4.4, 3, 'h'); }
  disc(g, P.baby.x + 0.5, P.baby.y + 0.8, 2.6, 1.7, 'm');
  fill(g, 46, 90, 49, 95, 'g');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'g' && rnd(x, y) < 8) g[y][x] = '*';
  for (const p of SEA_PRINTS15B) disc(g, p.x + 0.5, p.y + 0.5, 2.6, 2.1, 'q', ['g', '*']);
  put(g, [[14, 34], [36, 34], [80, 43], [68, 20]], 'N'); put(g, [[52, 72], [43, 57], [22, 70], [80, 60]], 'b');
  for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) if (g[y][x] === 'K' && rnd(x, y) > 98) g[y][x] = 'U';
  put(g, SEA_CHESTS15B, 'c');
  smooth(g, ['a', 'g', '*', 'h', 'q', 'c', 'm'], 'K');
  return toRows(g);
})();

// ───── 首長の 背中（44×26）─────
// ' ' 空中（下の けしきが 流れる）/ e 体の ふち（通れない）/ s 肌（歩ける）/ g 草 / * 花 / a のびた 草 / U 木 / P 小鳥の 木 / n 鳥の 巣 / w 水たまり（つり）/ z 昼寝の 草 / t 首の 道 / v 頭の 上（遠くを 見る 所）
export const BACK15B = { w: 44, h: 26 };
export const BACK_POS15B = {
  arrive: { x: 36, y: 12 }, // 首の 道を 登って 着く 所
  head: { x: 41, y: 8 }, nest: { x: 13, y: 7 }, pond: { x: 25, y: 15 }, bed: { x: 17, y: 16 }, tree: { x: 21, y: 6 }, chizu: { x: 28, y: 9 },
  bugs: [{ x: 9, y: 12 }, { x: 19, y: 11 }, { x: 28, y: 13 }, { x: 24, y: 7 }, { x: 14, y: 14 }, { x: 31, y: 10 }],
};
export const BACK_ROWS15B = (() => {
  const { w: W, h: H } = BACK15B, g = grid(W, H, ' '), P = BACK_POS15B;
  disc(g, 19, 12.4, 17.6, 9.2, 'e'); disc(g, 19, 11.6, 16.8, 8.2, 's'); disc(g, 19, 11.4, 15, 6.9, 'g');
  // 首の 道（東へ。頭の 上へ）
  fill(g, 34, 11, 42, 14, 'e'); fill(g, 33, 10, 42, 12, 's'); fill(g, 39, 6, 43, 11, 'e'); fill(g, 39, 6, 42, 11, 's');
  fill(g, 0, 11, 3, 12, 'e');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'g') { const r = rnd(x, y); if (r < 12) g[y][x] = '*'; else if (r > 84 && (x < 12 || y > 15)) g[y][x] = 'a'; }
  disc(g, P.pond.x + 0.5, P.pond.y + 0.5, 2.6, 1.3, 'w'); disc(g, P.bed.x + 0.5, P.bed.y + 0.5, 2.2, 1.2, 'z');
  put(g, [P.nest], 'n'); put(g, [P.tree, { x: 8, y: 9 }, { x: 30, y: 7 }], 'U'); put(g, [[25, 5], [11, 15], [5, 11]], 'P');
  return toRows(g);
})();

// ───── 渡り鳥の 岩（36×30）・草が たおれた 丸い 所（36×34）─────
// v 岩の 下（下の けしきが 見える。通れない）/ p 岩の 柱 / h 岩の 床 / k 渡り鳥の 巣（かざり）/ > 草の 海へ（首長が 待つ）/ < 北へ ／ L たおれた 草 / K 深い 草
export const ROCK_POS15B = { arrive: { x: 17, y: 25 }, neck: { x: 14, y: 27 }, scene: { x: 6, y: 13, w: 24, h: 1 }, boss: { x: 17, y: 8 }, up: [16, 17, 18, 19].map((x) => ({ x, y: 0 })), back: { x: 17, y: 2 } };
export const ROCK_ROWS15B = (() => {
  const g = grid(36, 30, 'K');
  disc(g, 18, 26, 13, 5, 'g'); disc(g, 18, 14, 14, 12, 'h'); fill(g, 15, 0, 20, 6, 'h'); fill(g, 15, 23, 20, 27, 'h'); fill(g, 14, 0, 14, 3, 'K'); fill(g, 21, 0, 21, 3, 'K');
  put(g, [[7, 10], [28, 11], [9, 18], [27, 18], [11, 6], [25, 6]], 'k'); put(g, [[29, 15]], 'c');
  for (let y = 0; y < 30; y++) for (let x = 0; x < 36; x++) if (g[y][x] === 'g' && rnd(x, y) < 10) g[y][x] = '*';
  smooth(g, ['g', '*', 'h', 'c'], 'K');
  // 第151回 絵の 係: 北と 左右は 高い がけ（入れない 所は かわらない）。ふちに 岩の 柱
  for (let y = 0; y < 22; y++) for (let x = 0; x < 36; x++) if (g[y][x] === 'K') g[y][x] = 'v';
  for (const [y, d] of [[4, -1], [12, -1], [19, -1], [5, 1], [13, 1], [18, 1]]) { const l = g[y].map((c, x) => (c === 'h' ? x : -1)).filter((x) => x >= 0), x = d < 0 ? l[0] - 1 : l[l.length - 1] + 1; if (g[y][x] === 'v') g[y][x] = 'p'; }
  return toRows(g);
})();
export const ROCK_CELLS15B = ROCK_ROWS15B.flatMap((r, y) => [...r].map((c, x) => [x, y, c])).filter(([, , c]) => 'hkcp'.includes(c));
export const NEST_POS15B = { arrive: { x: 17, y: 30 }, down: [16, 17, 18, 19].map((x) => ({ x, y: 33 })), scene: { x: 5, y: 21, w: 26, h: 1 }, boss: { x: 17, y: 13 }, smoke: { x: 14, y: 3, w: 8, h: 1 } };
export const NEST_ROWS15B = (() => {
  const g = grid(36, 34, 'K');
  disc(g, 18, 15, 14.4, 11.4, 'L'); fill(g, 14, 24, 21, 33, 'a'); fill(g, 14, 1, 21, 6, 'g'); fill(g, 14, 5, 21, 6, 'a'); fill(g, 16, 24, 19, 33, 'L'); // 北は 短い 草の 空き地（はじめて 会う 子が よく 見える）
  put(g, [[7, 15]], 'c');
  smooth(g, ['L', 'a', 'g', 'c'], 'K');
  return toRows(g);
})();
