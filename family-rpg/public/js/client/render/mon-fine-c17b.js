// 第5部 第3章 第2幕「船の中」の 魔物 4ひき（第159回）。ボスは mon-fine-c17b-boss.js
//   ミマワリン（夜の 見回りを する 丸い 明かり。上に 持ち手・小さな 手・短い マント）・ホコリン（もふもふの ほこりの 玉。落とし物が のぞく）
//   カリコット（頭が 丸く 刈った 木の 庭師ロボット。先の 丸い 庭ばさみ）・ハナハコビ（花びらを だいて 飛ぶ 丸い 羽虫）
import { C15M, stand, E } from './c15d-kit.js';
import { flush } from './mon-fine-c16a.js';
import { IRON, IROND, PINK, bolt, bloom } from './mon-fine-c17a.js';

const { MAW, TON, so } = C15M, LINE = '#33283c', TAU = Math.PI * 2, mirr = (l) => [...l, ...l.slice().reverse().filter(([x]) => x).map(([x, y]) => [-x, y])];
const phase = (S, i = 0) => Math.sin((S.idle ? S.t : 0.1) * TAU + i);
const AMB = so(['#d4602c', '#ee8034', '#ffa448', '#ffc870', '#ffe8ac', '#fffbe4'], '#6c2c20'), BRASS = so(['#94602c', '#bc843c', '#e4b054', '#f8d884', '#fff4c4', '#ffffff'], '#54341f'), CAPE = so(['#34487c', '#48649c', '#6888c0', '#94b0dc', '#c8dcf4', '#ffffff'], '#202c54'), CREAM = so(['#c0ac98', '#dccab8', '#f4e8d8', '#fffaf0', '#ffffff', '#ffffff'], '#6c5650');
const smile = (K, S, x, y, r = 3) => { if (S.open > 0.2) { K.poly([[x - r * 1.3, y - 0.6], [x, y], [x + r * 1.3, y - 0.6], [x + r * 0.8, y + 2.4 + S.open * 2], [x - r * 0.8, y + 2.4 + S.open * 2]], MAW, { cast: false }); K.ball(x, y + 2.6 + S.open, r * 0.7, 1.2, TON, { ol: 'none', clip: K.cv.cur, cast: false }); } else K.ink([[x - r, y], [x, y + 2], [x + r, y]], 3, LINE); };

// ═════ ミマワリン ═════ 左へ ふわふわ。体 ぜんぶが 明かり
function lamp(cv, S) {
  const dn = S.down, ph = phase(S), K = stand(cv, S, { go: 9, rot: 0.5 }), y = -35 - S.breath * 2 - S.wind * 4 + dn * 4, w = S.sway, lit = dn ? 0.1 : S.hit ? 0.7 : S.wind ? 0.55 : 0.38 + ph * 0.08, B = K.sub(1, y, w * 0.05 - S.hit * 0.14 + dn * 0.2);
  // マント（うしろ）
  B.poly([[-10, -17], [12, -17], [29, -4], [39 + w * 2, 18], [31, 15 - w], [25, 24], [15, 18], [2, 21], [-8, 15], [-15, 12]], CAPE, { bias: -0.1 }, 4); for (const l of [[[14, -8], [22, 13]], [[6, -4], [10, 15]]]) B.crease(l, 1, -0.24, [cv.cur]);
  const arm = (d, q) => { const p = [d * 21, 3]; B.tube([p, [(p[0] + q[0]) / 2 + d, (p[1] + q[1]) / 2 + 2.6], q], [3, 2.7, 2.6], BRASS, { cast: false }); B.ball(q[0], q[1], 5, 4.7, CREAM, { cast: false }); B.crease([[q[0] - 3.4, q[1] + 0.8], [q[0], q[1] + 1.2]], 0.9, -0.24, [cv.cur]); };
  arm(1, S.wind ? [31, -12] : [30, 9 + S.flap]);
  // 持ち手
  B.tube([[-10, -23], [-9.6, -33], [0, -38], [9.6, -33], [10, -23]], [2.2, 2.4, 2.6, 2.4, 2.2], BRASS, { root: true }); B.poly([[-15, -18], [-11, -25.4], [0, -27.6], [11, -25.4], [15, -18], [0, -15]], BRASS, {}, 4);
  // 明かりの 玉
  B.glow(0, 0, 45, 41, '#ffb45c', lit * 0.3); const id = B.ball(0, 0, 24, 22.6, AMB, { bulge: 1 }); B.glow(-2, 3, 18, 15, '#fff0a0', lit); B.ink([[-18, -8], [-13, -15], [-7, -18]], 5, '#ffffff'); void id;
  for (const d of [-1, 1]) { flush(B, -4 + d * 14, 6, 5, 3.2, 0.95, '#ff6a58'); E(B, S, -4 + d * 8.4, -2.4, 9.4, 11.4, d, { iris: ['#4c2820', '#b86430', '#ffe49c'], lid: 0.06, tilt: -0.18, look: [-0.18, 0.12] }); } smile(B, S, -4, 5.4, 3);
  B.poly([[-15, 17], [0, 20.4], [15, 17], [12, 24], [0, 26.6], [-12, 24]], BRASS, { cast: false }, 4); B.ball(0, 28.6, 3.4, 3, BRASS, { cast: false });
  bloom(B, 13, 15.6, 2.6, CAPE, '#fff0b0');
  arm(-1, S.hit ? [-38, -6] : S.wind ? [-28, -16] : [-28, 4 - S.flap]);
}
const nightlight = (g, S) => { const T = S.idle ? S.t : 0.4; if (S.hit) for (let i = 0; i < 7; i++) { const a = Math.PI + (i - 3) * 0.24; g.line([[-34 + Math.cos(a) * 9, -36 + Math.sin(a) * 9], [-34 + Math.cos(a) * 16, -36 + Math.sin(a) * 16]], '#fff0a8', 0.95, 3); } for (const [x, y, p] of [[-37, -58, 0], [36, -60, 0.4], [40, -34, 0.7]]) g.star(x, y, 1.6 + 1.6 * Math.max(0, Math.sin((T + p) * TAU)), '#fff4c0', 0.95); };

// ═════ ホコリン ═════ もふもふ。くつ下・ボタン・リボンが のぞく
const FLUF = so(['#7c70a4', '#9c90c0', '#c0b6da', '#e0d8f0', '#f8f4ff', '#ffffff'], '#443a68'), FLUFD = so(['#6c6094', '#8c80b0', '#aca2cc', '#cec4e4', '#ece6fa', '#ffffff'], '#3c3260'), SOCK = so(['#3c8c8c', '#54b0a4', '#84d4bc', '#bcf0d8', '#ecfff4', '#ffffff'], '#205058');
function dust(cv, S) {
  const dn = S.down, ph = phase(S), K = stand(cv, S, { go: 10, rot: 0.6 }), sq = 1 + S.breath * 0.025 + dn * 0.1 - S.hit * 0.03, y = S.wind * 3 - S.hit * 4, w = S.sway, B = K.sub(0, -31 + y + dn * 1, w * 0.03 - S.hit * 0.1), Y = 2 - sq;
  // まわりの もこもこ（丸い 毛の 玉を ぐるりと。うしろは 大きく・手前は 小さく）
  const puffs = (n, R, r, m, o) => { for (let i = 0; i < n; i++) { const a = (i + o) / n * TAU, p = 1 + 0.04 * Math.sin(i * 2.4 + ph), q = r * (1 + 0.16 * Math.sin(i * 5.1)); B.ball(Math.cos(a) * R * p * sq, Math.sin(a) * R * 0.8 * p * Y - 1, q, q * 0.92, m, { cast: false, bulge: 0.9 }); } };
  puffs(11, 26, 9.4, FLUFD, 0.2); puffs(10, 20, 9.6, FLUF, 0.7);
  const id = B.ball(0, 0, 25 * sq, 21.6 * Y, FLUF, { ol: 'none', bulge: 1 }); for (const [x, u, r] of [[-15, -12, 6], [-3, -16, 6.4], [10, -14, 6], [18, -4, 5.4], [-19, 1, 5], [14, 9, 5.6], [2, 14, 6], [-12, 11, 5.4]]) B.ball(x, u * Y, r, r * 0.84, FLUF, { ol: 'none', clip: id, cast: false, bulge: 0.9, bias: 0.05 });
  // 落とし物: くつ下（右上）・ボタン・リボン
  const T = B.sub(18, -17, 0.5 + w * 0.06); T.poly([[-5, 5], [-5, -9], [5, -9], [5, 1], [12, 4], [12, 9], [4, 10], [-3, 9]], SOCK, { cast: false }, 3); for (const q of [-4.6, 0]) T.ink([[-4.6, q], [4.6, q]], 5, '#fff4e0', 0); T.poly([[-6, -8], [-6, -12], [6, -12], [6, -8]], CREAM, { cast: false }, 0);
  B.ball(17, 11, 5.2, 5, PINK, { cast: false }); for (const d of [-1, 1]) for (const e of [-1, 1]) B.dot(17 + d * 1.5, 11 + e * 1.5, 0.8, 0.8, '#743048'); const R = B.sub(-15, -19, -0.3); for (const d of [-1, 1]) R.poly([[0, 0], [d * 8, -5], [d * 9, 3]], BRASS, { cast: false }, 3); R.ball(0, 0, 2.2, 2, BRASS, { cast: false });
  for (const [x, u, r] of [[25, -8, 5], [10, 18, 5.4], [24, 15, 4.4]]) B.ball(x, u, r, r * 0.9, FLUF, { cast: false, bulge: 0.9 }); for (const [x, u, a] of [[-5, -25, 0], [3, -27, 0.5], [27, 4, 1.9]]) B.lock([x, u], [x + Math.sin(a) * 3 - 2, u - Math.cos(a) * 4], [x + Math.sin(a) * 6 + 2 + w, u - Math.cos(a) * 7], 2, FLUF, { cast: false });
  for (const d of [-1, 1]) { flush(B, -5 + d * 13.4, 4.6, 4.6, 3, 0.95, '#ff7aa0'); E(B, S, -5 + d * 7.8, -3, 9, 10.6, d, { iris: ['#2c2454', '#7860b8', '#dcd0ff'], lid: 0.06, tilt: -0.2, look: [-0.16, 0.08] }); } smile(B, S, -5, 4.6, 2.6);
  // 小さな 手（足は 見えない）
  for (const [d, q] of [[-1, S.hit ? [-31, -1] : S.wind ? [-20, -11] : [-22, 9 + S.flap]], [1, S.wind ? [10, 12] : [7, 13 - S.flap]]]) { B.ball(q[0], q[1], 5, 4.2, FLUF, { cast: false, bias: 0.1, rot: d * 0.4 }); }
}
const motes = (g, S) => { const T = S.idle ? S.t : 0.35, n = S.hit || S.hurt ? 10 : 6; for (let i = 0; i < n; i++) { const q = (T + i * 0.37) % 1, x = -42 + ((i * 37) % 86); g.ell(x + Math.sin(q * 6 + i) * 3, -8 - q * 46, 1.4 + (i % 3) * 0.5, 1.3 + (i % 3) * 0.4, i % 2 ? '#ffffff' : '#d4c8f0', 0.8 * Math.min(1, (1 - q) * 3, q * 5)); } };

// ═════ カリコット ═════ 頭は 真ん丸に 刈った 木。はさみは 先が 丸い
const BUSH = so(['#347c44', '#4c9c4c', '#70bc58', '#a0dc74', '#d4f8a4', '#ffffff'], '#1f4c34'), BODY = so(['#5c9478', '#7cb490', '#a4d0a8', '#ccecc8', '#f0fff0', '#ffffff'], '#2c5444'), WOODC = so(['#a4683c', '#c88c54', '#e8b87c', '#fcdca8', '#fff4d8', '#ffffff'], '#5c3828'), BLADE = so(['#8494a4', '#a8b8c4', '#ccdce0', '#ecf6f6', '#ffffff', '#ffffff'], '#3c4c5c');
const shears = (K, x, y, a, op) => { const Q = K.sub(x, y, a); for (const d of [-1, 1]) { const P = Q.sub(0, 0, d * op); P.tube([[0, 0], [d * 2.4, 9], [d * 3.4, 15]], [2, 2.2, 2.6], WOODC, { cast: false }); P.poly([[-d * 1, 2], [d * 3.4, -2], [d * 4.4, -14], [d * 2.6, -20], [-d * 0.6, -19], [-d * 1.6, -8]], BLADE, { cast: false }, 4); } Q.ball(0, 0, 2.4, 2.4, BRASS, { cast: false }); };
function snip(cv, S) {
  const dn = S.down, ph = phase(S), K = stand(cv, S, { go: 10, rot: 0.6 }), w = S.sway, y = -S.breath * 1.1 + S.wind * 3 + dn * 4, l = S.idle ? Math.max(0, ph) * 2.4 : 0;
  for (const [x, q, b] of [[9, S.idle ? Math.max(0, -ph) * 2.4 : 0, -0.12], [-7, l, 0]]) { K.tube([[x, -13 + y], [x, -4 - q]], [3.6, 3.4], IROND, { bias: b }); K.poly([[x - 8, -q], [x - 8, -3.6 - q], [x - 3, -6.6 - q], [x + 4, -6.4 - q], [x + 6, -3 - q], [x + 6, -q]], WOODC, { bias: b }, 3); }
  const B = K.sub(0, -11 + y, w * 0.03 - S.hit * 0.12 + dn * 0.14);
  const arm = (p, q, b = 0) => { B.tube([p, [(p[0] + q[0]) / 2 + 1, (p[1] + q[1]) / 2 + 3], q], [3, 2.8, 2.6], IROND, { cast: false, bias: b }); };
  const rh = S.wind ? [24, -32] : [24, -5 + S.flap]; arm([14, -13], rh, -0.12); B.ball(rh[0], rh[1], 4.2, 4, IRON, { cast: false, bias: -0.12 });
  // 体（つりがねの 形）と 前かけ
  const id = B.poly(mirr([[0, -24], [9, -23.4], [14, -18], [17, -5], [15.6, 0], [0, 1.6]]), BODY, { sph: [-4, -12, 22, 20] }, 5), ap = B.poly([[-13, -15], [6, -15], [9, -1], [7, 3], [-14, 3], [-15.6, -1]], WOODC, { clip: id, cast: false, ol: 'soft' }, 3); B.poly([[-9, -8], [2, -8], [1.4, -2.4], [-3.4, -1.4], [-8.4, -2.4]], CREAM, { clip: ap, cast: false, ol: 'soft' }, 3); B.tube([[-5, -8], [-5.6, -12.6]], [1, 0.9], BUSH, { cast: false }); bloom(B, -5.6, -13.6, 2.2, PINK); bolt(B, 12, -7, 1.5, id);
  // 頭: 木の 玉。顔は くりぬいた 所
  const H = B.sub(-2, -40 + dn * 4, S.idle ? w * 0.05 : S.hit * -0.06); H.poly([[-7, 14], [-6, 21], [7, 21], [8, 14]], WOODC, {}, 3);
  const h = H.ball(0, 0, 25, 22, BUSH, { bulge: 1 }); for (const [x, u, r] of [[-17, -11, 4.6], [-6, -17, 5], [7, -17, 4.8], [17, -10, 5], [21, 2, 4.4], [15, 13, 4.6], [3, 18, 4.2], [-21, 1, 3.6], [1, -9, 4.6], [12, -3, 4.2]]) H.ball(x, u, r, r * 0.8, BUSH, { ol: 'none', clip: h, cast: false, bias: 0.1, bulge: 0.9 }); for (const [x, u] of [[-12, -15], [2, -14.6], [13, -9], [18, 5]]) H.dot(x, u, 0.9, 0.7, '#f4ffc8');
  H.poly([[-21, -1], [-17, -7.4], [-5, -9.4], [7, -7.4], [11, -0.6], [8, 9.6], [-4, 13.4], [-17, 10]], CREAM, { cast: false, ol: 'soft', clip: h }, 5);
  for (const d of [-1, 1]) { flush(H, -5 + d * 11, 6.4, 4.2, 2.8, 0.95, '#ff7a80'); E(H, S, -5 + d * 7, -0.6, 8.2, 9.8, d, { iris: ['#1c4434', '#48a068', '#d4ffb8'], lid: 0.05, tilt: S.wind || S.hit ? 0.04 : -0.12, look: [-0.18, 0.06] }); } smile(H, S, -5, 6.4, 2.6);
  H.tube([[3, -21], [4, -27]], [1.4, 1.1], BUSH, { cast: false }); for (const [d, a] of [[-1, -0.8], [1, 0.9]]) { const Q = H.sub(4, -26.6, a + w * 0.08 * d); Q.poly([[0, 1], [-3, -4], [0, -9.4], [3, -4]], BUSH, { cast: false, bias: 0.14 }, 4); }
  // 前の うでと はさみ
  const lh = S.hit ? [-25, -17] : S.wind ? [-19, -38] : [-23, -9 - S.flap]; arm([-13, -13], lh); shears(B, lh[0] - 1, lh[1] - 1, S.hit ? -1.24 : S.wind ? 0.3 : -0.5 + ph * 0.04, S.hit ? 0.04 : S.wind ? 0.5 : 0.24 + ph * 0.06); B.ball(lh[0], lh[1] + 2, 4.6, 4.3, IRON, { cast: false });
}
const clips = (g, S) => { const T = S.idle ? S.t : 0.5, n = S.hit ? 9 : 3; for (let i = 0; i < n; i++) { const q = (T + i * 0.31) % 1, x = (S.hit ? -44 : -34) + ((i * 23) % 34) * (S.hit ? 0.9 : 0.5); g.ell(x + Math.sin(q * 7 + i) * 3, -46 + q * 40, 2, 1.1, i % 2 ? '#a0dc74' : '#d4f8a4', 0.95 * Math.min(1, (1 - q) * 3, q * 6)); } };

// ═════ ハナハコビ ═════ 花びらを だいじに だいて 飛ぶ。しまの おなか・すけた 羽
const HON = so(['#c8782c', '#e8a03c', '#fcc858', '#ffe690', '#fff8d0', '#ffffff'], '#643820'), STR = so(['#7c4c38', '#9c6848', '#c08c64', '#dcb48c', '#f4dcbc', '#ffffff'], '#44281f'), WNG = so(['#8cc0e0', '#b0dcf0', '#d4f0fc', '#f0fcff', '#ffffff', '#ffffff'], '#4c80a8'), PET = so(['#d8688c', '#f08ca4', '#ffb0bc', '#ffd4d4', '#fff2ec', '#ffffff'], '#7c3050');
function petal(cv, S) {
  const dn = S.down, ph = phase(S), K = stand(cv, S, { go: 11, rot: 0.6 }), w = S.sway, y = -37 - S.breath * 2.2 - S.wind * 1 + dn * 7, B = K.sub(2, y, w * 0.05 - S.hit * 0.16 + S.wind * 0.08 + dn * 0.14), fl = dn ? 0.7 : S.idle ? Math.sin(S.t * TAU * 2) * 0.16 : S.wind ? -0.3 : 0.2;
  const wing = (x, u, a, L, r, b) => { const Q = B.sub(x, u, a), id = Q.poly([[0, 2], [-r * 0.7, -L * 0.3], [-r, -L * 0.7], [-r * 0.3, -L], [r * 0.6, -L * 0.92], [r, -L * 0.55], [r * 0.5, -L * 0.18]], WNG, { bias: b }, 5); for (const q of [-0.4, 0.1, 0.5]) Q.crease([[0, -2], [q * r * 1.2, -L * 0.82]], 0.8, -0.12, [id]); Q.ball(-r * 0.2, -L * 0.72, r * 0.3, L * 0.09, PET, { ol: 'none', clip: id, cast: false }); };
  wing(8, -13, 0.95 + fl, 25, 8.6, -0.06); wing(2, -15, 0.3 + fl, 31, 10.4, 0);
  // おなか（右下へ）と しま
  const id = B.poly([[-9, -14], [5, -18], [19, -14], [28, -3], [27, 8], [17, 14], [2, 13], [-9, 6]], HON, { sph: [8, -4, 23, 19] }, 5); for (const [a, b] of [[5, 7.4], [15, 6.6], [24, 5]]) B.poly([[a, -22], [a + b, -20], [a + b * 0.9 + 3, 0], [a + b * 0.5, 18], [a - 2, 18], [a + 2, 0]], STR, { ol: 'none', clip: id, cast: false }, 5); B.ball(29, 5, 2.4, 2, STR, { cast: false });
  for (const x of [3, 11]) B.tube([[x, 11], [x - 1, 16], [x - 4, 18 + S.flap]], [2.2, 2, 1.8], STR, { cast: false });
  // えりの ふわふわ
  for (let i = 0; i < 9; i++) { const a = -1.9 + i * 0.47; B.lock([-7 + Math.cos(a) * 8, -4 + Math.sin(a) * 11], [-5 + Math.cos(a) * 12, -4 + Math.sin(a) * 15], [-4 + Math.cos(a) * 15, -4 + Math.sin(a) * 18], 4, CREAM, { cast: false }); }
  // 頭
  const H = B.sub(-13, -7 + dn * 2, S.idle ? w * 0.05 : 0); for (const [x, a, d] of [[4, 1.5, 0], [-6, -2.4, 1]]) { H.tube([[x, -13], [x + a, -21], [x - 4 + a * 1.6 + w * 1.6, -27 + d]], [1.6, 1.3, 1.1], STR, { cast: false }); H.ball(x - 4 + a * 1.6 + w * 1.6, -28.6 + d, 3, 2.8, PET, { cast: false }); }
  H.ball(0, 0, 17.6, 16, HON, { bulge: 1 }); H.poly([[-19, 1], [-9, -1], [3, 1], [9, 6], [3, 17], [-16, 17]], CREAM, { ol: 'none', clip: cv.cur, cast: false }, 5);
  for (const [x, a, b, d] of [[-11, 8, 10.2, -1], [2.4, 9.6, 11.8, 1]]) { flush(H, x + d * 3.6, 6.4, 4.4, 2.8, 0.95, '#ff6a80'); E(H, S, x, -1.8, a, b, d, { iris: ['#44281f', '#a0603c', '#ffe0a0'], lid: 0.04, tilt: -0.2, look: [-0.12, 0.2] }); } smile(H, S, -5.6, 5.4, 2.4);
  // 花びら（大きな 1枚）を だく
  const q = S.hit ? [-29, 11] : S.wind ? [-14, 17] : [-18, 18 + ph * 0.7], P = B.sub(q[0], q[1], S.hit ? -0.9 : -0.35 + w * 0.05); P.poly([[1, 12], [-7, 7], [-12.4, -2], [-11.4, -11], [-6, -15], [-1.4, -13.4], [0.4, -11.6], [2.4, -14.4], [8, -14.4], [12.4, -8], [11.4, 1], [7, 8]], PET, { sph: [-3, -3, 14, 15] }, 5); P.ball(1, 11, 3.4, 3.8, HON, { ol: 'none', clip: cv.cur, cast: false }); P.dot(-6, -7, 1.6, 2.2, '#ffffff'); for (const x of [-6, 0, 6]) P.crease([[0, 8], [x * 0.8, 0], [x * 1.3, -9]], 0.8, -0.14, [cv.cur]); for (const d of [-1, 1]) P.ball(d * 9.6, 4.6, 3.4, 3, STR, { cast: false });
}
const scent = (g, S) => { const T = S.idle ? S.t : 0.35, n = S.hit || S.wind ? 8 : 4; for (let i = 0; i < n; i++) { const q = (T + i * 0.29) % 1, x = 34 + ((i * 17) % 18) - (S.hit ? i * 9 : 0); g.ell(x + Math.sin(q * 6 + i) * 4, -56 + q * 48, 2.2, 1.4, i % 2 ? '#ffc4cc' : '#fff0e4', 0.95 * Math.min(1, (1 - q) * 3, q * 5)); } };

export const C17B = {
  c17b_lamp: { size: [44, 42], u: 2, pad: [8, 4], kind: 'cast', paint: lamp, over: nightlight },
  c17b_dust: { size: [48, 38], u: 2, pad: [8, 4], kind: 'swing', paint: dust, over: motes },
  c17b_snip: { size: [42, 44], u: 2, pad: [9, 4], kind: 'swing', paint: snip, over: clips },
  c17b_petal: { size: [46, 40], u: 2, pad: [8, 4], kind: 'cast', paint: petal, over: scent },
};
