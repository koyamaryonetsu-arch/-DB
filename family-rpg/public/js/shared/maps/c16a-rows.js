// 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」（第156回）の マップの 形（maps/c16a.js が 読む）※ ネタバレ注意（docs/plan-part5-ch2.md の 第1幕）
//   きまり: 左（西）＝ 夏・赤い 山、右（東）＝ 冬・青い 山。さかい目は half の x（shared/c16a-half.js）
import { inHole } from '../c16a-half.js';
const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x] !== undefined) g[y][x] = ch; };
const put = (g, list, ch) => { for (const [x, y] of list) g[y][x] = ch; };
const big = (g, x, y, w, h, ch) => { fill(g, x, y, x + w - 1, y + h - 1, 'x'); g[y][x] = ch; };
const disc = (g, cx, cy, rx, ry, ch, only = null) => { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!only || only.includes(g[y][x]))) g[y][x] = ch; };
const rnd = (x, y) => ((x * 73 + y * 151 + x * y * 19 + (x ^ y) * 7) >>> 0) % 101;
// 草木: 道・川・あける 所（keep）から はなして まく（木は 高いので、道の すぐ 南には 立てない・ならべない）
const plants = (g, keep) => { const H = g.length, W = g[0].length; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { if (g[y][x] !== 'g') continue; const r = rnd(x, y), open = !keep.some(([kx, ky, kr]) => Math.hypot(kx - x, ky - y) < kr) && ![-1, 0, 1].some((a) => [-1, 0, 1].some((b) => 'p=dRV'.includes(g[y + b][x + a]))); const tall = open && !(g[y][x - 1] === 'T' || g[y][x - 2] === 'T' || [-2, -1, 0, 1, 2].some((q) => g[y - 1][x + q] === 'T' || [2, 3, 4, 5].some((u) => 'p='.includes(g[y - u]?.[x + q] || '#')))); g[y][x] = r < 6 && tall ? 'T' : r < 9 && open ? 'B' : r < 11 && open ? 'K' : r < 19 ? 'f' : r < 24 ? 'F' : 'g'; } };
// g 草（右は 雪）/ f 小花 / F 高い 花 / p 道 / d 土 / # がけ / r 赤い 川 / b 青い 川 / m まざった 湯 / = 丸太の 橋 / T 木 / B しげみ / K 岩 / x 大きな 物の 足もと / N テント / w 手ぬぐい / o 湯おけ / S 立て札 / L 明かり / s いす / Q たき火 / R 穴の ふち / O 穴 / H 光る 石 / V 湯気の 口

// ───── 北への 道（46×92。南から 北へ。北へ 行くほど、左が 夏・右が 冬に なる）─────
export const ROAD16A = { w: 46, h: 92 };
const roadX = (y) => 22.5 + Math.sin(y / 9) * 3.2 * Math.min(1, y / 14, (91 - y) / 10);
export const ROAD_POS16A = {
  south: [21, 22, 23, 24].map((x) => ({ x, y: 91 })), arrive: { x: 22, y: 87 }, north: [21, 22, 23, 24].map((x) => ({ x, y: 0 })), northIn: { x: 22, y: 3 },
  hot: { x: 4, y: 60, w: 38, h: 1 }, cold: { x: 2, y: 44, w: 38, h: 1 }, // くしゃみの 所（左 → 右）
};
export const ROAD_CHESTS16A = [[16, 70], [37, 33]];
export const ROAD_ROWS16A = (() => {
  const { w: W, h: H } = ROAD16A, g = grid(W, H, '#');
  for (let y = 0; y < H; y++) { const c = roadX(y), l = 15 + Math.sin(y / 7) * 2.6 - (y < 8 ? 9 - y : 0), r = 15 + Math.sin(y / 6 + 2) * 2.6 - (y < 8 ? 9 - y : 0); for (let x = 2; x < W - 2; x++) if (x > c - l && x < c + r) g[y][x] = 'g'; }
  fill(g, 20, 0, 25, 3, 'g'); fill(g, 19, 88, 26, 91, 'g');
  for (let y = 0; y < H; y++) { const c = Math.round(roadX(y)); fill(g, c, y, c + 1, y, 'p'); if (y) { const q = Math.round(roadX(y - 1)); fill(g, Math.min(c, q), y, Math.max(c, q) + 1, y, 'p'); } }
  fill(g, 21, 90, 24, 91, 'p'); fill(g, 21, 0, 24, 1, 'p');
  put(g, [[16, 70], [37, 33]], 'g');
  plants(g, [[22, 88, 5], [22, 2, 4], [16, 70, 3], [37, 33, 3]]);
  for (const [x, y] of ROAD_CHESTS16A) fill(g, x - 1, y, x + 1, y + 1, 'g');
  return toRows(g);
})();

// ───── 谷（72×56）─────
export const VAL16A = { w: 72, h: 56 };
export const VAL_POS16A = {
  half: 36, south: [34, 35, 36, 37].map((x) => ({ x, y: 55 })), arrive: { x: 36, y: 53 }, edge: { x: 36, y: 50.5 }, // さかい目に 立つ 所
  see: { x: 1, y: 51, w: 70, h: 1 },
  river: { r: 24, b: 45 }, // 野営地の 横での 川の 左はし（はば 3）
  camp: { x: 36, y: 27 }, campIn: { x: 28, y: 24, w: 16, h: 14 }, fire: { x: 36, y: 27 }, stall: { x: 40, y: 26 }, sign: { x: 33, y: 36 },
  tents: [[30, 24], [41, 23]], towel: { x: 30, y: 29 }, oke: { x: 42, y: 31 },
  bath: { x: 36, y: 32, w: 9, h: 6 }, // 湯の まん中（絵の わく）
  digs: [{ x: 31, y: 34, k: 'cold' }, { x: 41, y: 28.6, k: 'hot' }, { x: 36, y: 32, k: 'warm' }], // あたたかい 所（ほる 所）
  weirR: { x: 24, y: 30 }, weirB: { x: 45, y: 30 },
  hole: { x: 36, y: 12, w: 15, h: 11 }, holeScene: { x: 25, y: 20, w: 22, h: 1 }, holeStand: { x: 36, y: 19.6 },
  iron: [[31, 21.2], [32.6, 20.2], [31.8, 18.8], [33.4, 18]],
  cave: { x: 10, y: 15 }, caveIn: { x: 10, y: 17 }, // 湯気の 洞くつの 口（西の がけ）
  milk: { x: 36, y: 44, rx: 11, ry: 3.4 }, bridge: { y: 37 },
  napper: { x: 36, y: 40 },
  fireOut: [{ x: 0, y: 36 }, { x: 0, y: 37 }], iceOut: [{ x: 71, y: 36 }, { x: 71, y: 37 }], // 二つの 山への 道の はし（第2幕・第3幕）
};
export const VAL_CHESTS16A = [[8, 44], [16, 9], [63, 45], [58, 12]];
export const VAL_ROWS16A = (() => {
  const { w: W, h: H } = VAL16A, g = grid(W, H, 'g'), P = VAL_POS16A;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x) + Math.sin(y * 0.6 + x) * 0.8, t = y - Math.sin(x * 0.5) * 0.9, u = H - 1 - y + Math.sin(x * 0.7) * 0.8; if (e < 2.6 || t < 3.4 || u < 2.2 && !(x >= 34 && x <= 37)) g[y][x] = '#'; }
  // 川: 赤は 北西の 山から、青は 北東の 山から。穴を よけて、野営地の 両わきを まっすぐ 流れ、南で 1つに まざる
  const { r: RX, b: BX } = P.river, bend = (y) => (y < 23 ? (23 - y) * 0.55 : 0);
  for (let y = 0; y < 45; y++) { const s = y < 22 ? Math.sin(y * 0.5) * 0.6 : 0, a = Math.round(RX - bend(y) + s), b = Math.round(BX + bend(y) - s), t = y > 39 ? y - 39 : 0; fill(g, a + t, y, a + t + 2, y, 'r'); fill(g, b - t, y, b - t + 2, y, 'b'); }
  disc(g, P.milk.x + 0.5, P.milk.y + 0.5, P.milk.rx, P.milk.ry, 'm');
  // 道: 南の 入口 → 湯の池を まわって → 橋 → 野営地 → 北の 穴 / 西の 洞くつ
  fill(g, 34, 51, 37, 55, 'p'); fill(g, 18, 50, 55, 51, 'p'); fill(g, 18, 37, 19, 51, 'p'); fill(g, 54, 37, 55, 51, 'p'); fill(g, 18, 37, 55, 38, 'p'); fill(g, 35, 34, 37, 38, 'p');
  fill(g, 0, 36, 19, 37, 'p'); fill(g, 10, 17, 11, 37, 'p'); fill(g, 55, 36, 71, 37, 'p'); fill(g, 61, 16, 62, 37, 'p'); fill(g, 35, 19, 37, 26, 'p');
  for (const x0 of [RX, BX]) fill(g, x0 - 1, 37, x0 + 3, 38, '=');
  // 野営地
  disc(g, 36.5, 30.5, 8, 6.4, 'd'); fill(g, 35, 20, 37, 24, 'p'); fill(g, 35, 36, 37, 38, 'p');
  for (const [x, y] of P.tents) big(g, x, y, 2, 2, 'N');
  put(g, [[P.fire.x, P.fire.y]], 'Q'); put(g, [[34, 27], [38, 27]], 's'); put(g, [[P.sign.x, P.sign.y]], 'S'); put(g, [[P.towel.x, P.towel.y]], 'w'); put(g, [[P.oke.x, P.oke.y]], 'o'); put(g, [[32, 25], [40, 36], [21, 36], [52, 36]], 'L');
  big(g, P.stall.x, P.stall.y, 3, 1, 'M');
  for (const w of [P.weirR, P.weirB]) fill(g, w.x - 1, w.y, w.x + 3, w.y, 'x'); // せきの 柱の うしろには 立てない（体が かくれる）
  big(g, P.weirR.x, P.weirR.y, 3, 1, '1'); big(g, P.weirB.x, P.weirB.y, 3, 1, '3');
  // 星の 穴
  for (let y = 3; y < 20; y++) for (let x = 24; x < 50; x++) { const o = inHole(P.hole, x + 0.5, y + 0.5), n = [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => inHole(P.hole, x + a + 0.5, y + b + 0.5))); if (o) g[y][x] = 'O'; else if (n && g[y][x] !== 'p') g[y][x] = 'R'; }
  put(g, [[27, 9], [45, 13], [42, 18]], 'H');
  // 洞くつの 口
  fill(g, 7, 12, 14, 14, '#'); fill(g, 9, 15, 11, 15, '#'); fill(g, 10, 15, 11, 16, 'c');
  put(g, [[14, 24], [6, 30], [16, 42]], 'V');
  plants(g, [[36, 51, 7], [36, 40, 4], [36, 30, 11], [10, 18, 4], [36, 20, 6], ...VAL_CHESTS16A.map(([x, y]) => [x, y, 3])]);
  for (const [x, y] of VAL_CHESTS16A) fill(g, x - 1, y, x + 1, y + 1, 'g');
  return toRows(g);
})();

// ───── 湯気の 洞くつ（1: 40×38・2: 34×36。左に 赤い 水しょう・右に 氷の 水しょう）─────
export const CAVE_POS16A = {
  in1: [19, 20].map((x) => ({ x, y: 37 })), arrive1: { x: 20, y: 34 }, up1: [30, 31].map((x) => ({ x, y: 3 })), back1: { x: 30, y: 6 },
  in2: [16, 17].map((x) => ({ x, y: 35 })), arrive2: { x: 16, y: 32 }, boss: { x: 17, y: 10 }, bossScene: { x: 4, y: 16, w: 28, h: 1 },
};
export const CAVE1_CHESTS16A = [[5, 22], [34, 24], [8, 6]], CAVE2_CHESTS16A = [[5, 22], [28, 20]];
const deco = (g, keep) => { const H = g.length, W = g[0].length; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { if (g[y][x] !== 'c' || keep.some(([kx, ky, kr]) => Math.hypot(kx - x, ky - y) < kr)) continue; const wall = g[y - 1][x] === '%' || g[y][x - 1] === '%' || g[y][x + 1] === '%', r = rnd(x, y); if (wall && r < 13) g[y][x] = x < W / 2 ? 'G' : 'I'; else if (wall && r < 20) g[y][x] = 'i'; } };
export const CAVE1_ROWS16A = (() => {
  const g = grid(40, 38, '%'), room = (x, y, a, b) => disc(g, x, y, a, b, 'c');
  room(20, 30, 8, 5); fill(g, 19, 33, 20, 37, 'c'); fill(g, 8, 28, 20, 30, 'c'); room(8, 23, 6, 7); fill(g, 6, 12, 9, 20, 'c'); room(9, 9, 7, 5.4); fill(g, 12, 9, 24, 11, 'c');
  fill(g, 22, 28, 32, 30, 'c'); room(32, 25, 6, 6); room(20, 14, 7, 5); fill(g, 24, 13, 32, 15, 'c'); room(31, 12, 6, 6); fill(g, 30, 3, 31, 8, 'c');
  for (const [x, y, a, b] of [[20, 27.5, 3, 1.4], [8, 25, 2.4, 1.6], [20, 14.6, 3, 1.8], [33, 25.6, 2.2, 1.6]]) disc(g, x, y, a, b, '~', ['c']);
  put(g, [[13, 31], [26, 31], [5, 19], [33, 14]], 'V');
  deco(g, [[20, 34, 3], [30, 5, 3.4], ...CAVE1_CHESTS16A.map(([x, y]) => [x, y, 2])]);
  for (const [x, y] of CAVE1_CHESTS16A) fill(g, x, y, x, y + 1, 'c');
  return toRows(g);
})();
export const CAVE2_ROWS16A = (() => {
  const g = grid(34, 36, '%'), room = (x, y, a, b) => disc(g, x, y, a, b, 'c');
  room(17, 29, 7, 4.4); fill(g, 16, 30, 17, 35, 'c'); fill(g, 6, 27, 14, 29, 'c'); room(7, 23, 5, 5.4); fill(g, 20, 27, 28, 29, 'c'); room(27, 22, 5, 6); fill(g, 6, 17, 28, 19, 'c'); room(17, 11, 12, 8);
  for (const [x, y, a, b] of [[9, 10, 2.6, 2.2], [25, 10, 2.6, 2.2], [17, 28, 2.4, 1.2]]) disc(g, x, y, a, b, '~', ['c']);
  put(g, [[13, 5], [21, 5]], 'V');
  deco(g, [[16, 32, 3], [17, 12, 6], ...CAVE2_CHESTS16A.map(([x, y]) => [x, y, 2])]);
  for (const [x, y] of CAVE2_CHESTS16A) fill(g, x, y, x, y + 1, 'c');
  return toRows(g);
})();
export const inBath16 = (x, y) => { const B = VAL_POS16A.bath; return Math.hypot((x - B.x - 0.5) / 3.5, (y - B.y - 0.5) / 2.3) < 1; };
