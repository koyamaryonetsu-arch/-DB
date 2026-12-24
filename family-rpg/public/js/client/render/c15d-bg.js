// 第154回 第5部 第1章 第4幕「大あごの王」の 戦いと 場面の 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）
// ・c15d_bone … 骨の 谷: しまの がけ・遠くまで ならぶ 大きな あばら骨の アーチ・赤い 葉の 木（夜は 月）
// ・c15d_deep … 谷の 奥: 青むらさきの がけの われ目・さしこむ 光・王の 巣・ひかる きのこ・泉（夜は 月と 星）
// ・c15d_run … 朝の 草の 海: のぼる 日・風の 波・遠くの 長い 首の むれ・火の 山と 氷の 山（夜は 月の 草の 海）
// ・c15d_last … 章の おわりの 夜空: 火の 山と 氷の 山が となり合う 遠い けしき・落ちる 星（いつでも 夜）
import { rnd, disc, oval, poly, box, grad, glow } from './c14a-bg.js';
import { line, sky, stars, moon, puff, leaf, vine } from './c15d-bg-kit.js';
const BW = 256, BH = 144, TAU = Math.PI * 2;
export const C15D_BG = {
  c15d_bone: { hi: 3, sky: ['#74bce4', '#acd8ec', '#f0dcc4', '#fbeacc'], far: '#d8a890', near: '#a87468', ground: ['#e4cca4', '#b08c68'], deco: 'c15d_bone' },
  c15d_deep: { hi: 3, sky: ['#a8d4ec', '#d0e8f0', '#e8e4ec', '#f4ecdc'], far: '#8c80b4', near: '#5a4e84', ground: ['#9a90bc', '#5c5288'], deco: 'c15d_deep' },
  c15d_run: { hi: 3, sky: ['#7cb8e8', '#fcd8b0', '#ffe8b0', '#fff6d8'], far: '#a8b8c8', near: '#7cb45c', ground: ['#a8d86c', '#4c9c4c'], deco: 'c15d_run' },
  c15d_last: { hi: 3, sky: ['#0c1034', '#182054', '#2c3478', '#50508c'], far: '#2c3060', near: '#1c3c48', ground: ['#245048', '#12282c'], deco: 'c15d_last' },
};
export const C15D_DECOS = new Set(Object.keys(C15D_BG));
// がけ: よこの しま（色の 地そう）。top(X) … 上の ふち
function mesa(x, x0, x1, top, y1, C, edge, step = 5) {
  const N = Math.ceil((x1 - x0) / 1.5); for (let i = 0; i < N; i++) { const a = x0 + i * 1.5, w = Math.min(1.8, x1 - a + 0.3), t = top(a + 0.75); for (let y = t, k = 0; y < y1; k++) { const yy = Math.floor((y + Math.sin(a * 0.07) * 2 + 40) / step), nx = (yy + 1) * step - 40 - Math.sin(a * 0.07) * 2, h = Math.min(nx, y1) - y; if (h > 0.01) { x.fillStyle = C[((yy % C.length) + C.length) % C.length]; x.fillRect(a, y, w, h + 0.3); } y = Math.max(nx, y + 0.05); if (k > 60) break; } box(x, a, t - 0.4, w, 1.4, edge); }
}
const round = (P) => (P.length > 6 ? P : P.flatMap((b, i) => { if (i === P.length - 1) return [b]; const a = P[i - 1] || b, c = P[i + 1], d = P[i + 2] || c; return [0, 0.25, 0.5, 0.75].map((t) => [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }));
const bone = (x, P, w, C) => { const pts = round(P); line(x, pts, w, C[0]); line(x, pts.map(([a, b]) => [a - w * 0.14, b - w * 0.1]), w * 0.66, C[1]); line(x, pts.map(([a, b]) => [a - w * 0.26, b - w * 0.16]), w * 0.22, C[2]); };
const arch = (x, a, y, r, h, w, C) => { const P = (d) => Array.from({ length: 13 }, (_, i) => { const u = i / 12, q = Math.PI * 0.5 * u; return [a + d * r * Math.cos(q) * (1 + 0.16 * Math.sin(Math.PI * u) - (u < 0.2 ? (0.2 - u) * 0.6 : 0)), y - h * Math.sin(q)]; }); bone(x, P(1), w * 0.92, [C[0], C[0], C[1]]); bone(x, P(-1), w, C); poly(x, [[a - w * 0.5, y - h], [a - w * 0.3, y - h - w * 1.9], [a + w * 0.4, y - h - w * 1.9], [a + w * 0.6, y - h]], C[1]); oval(x, a, y - h, w * 1.25, w * 0.95, C[0]); oval(x, a - w * 0.14, y - h - w * 0.1, w * 1.05, w * 0.74, C[1]); oval(x, a, y - h + w * 0.06, w * 0.36, w * 0.3, C[3]); };
const redtree = (x, a, y, s, C, W) => { line(x, [[a, y], [a + 0.6 * s, y - 9 * s], [a - 1 * s, y - 17 * s]], 2.4 * s, W[0]); line(x, [[a - 0.4 * s, y], [a, y - 9 * s], [a - 1.4 * s, y - 17 * s]], 1.4 * s, W[1]); line(x, [[a, y - 10 * s], [a + 6 * s, y - 17 * s]], 1.4 * s, W[1]); puff(x, [[a - 7 * s, y - 20 * s, 6 * s], [a + 7 * s, y - 20 * s, 6 * s], [a, y - 24 * s, 7 * s], [a - 2 * s, y - 29 * s, 5 * s], [a + 5 * s, y - 28 * s, 4.6 * s]], C); };

// ───── 骨の 谷 ─────
function drawBone(x, hor, n) {
  sky(x, hor, n ? ['#121640', '#20265c', '#3c3a70', '#645684'] : ['#68b4e0', '#a4d4ec', '#f0dcc4', '#fdebcc']); if (n) { stars(x, 50); moon(x, 56, 18); } else { glow(x, 200, 16, 60, '255,248,214', 0.9); for (const [a, b, w] of [[60, 16, 20], [84, 20, 14], [168, 30, 16]]) { oval(x, a, b, w, 3, 'rgba(255,255,255,0.75)'); oval(x, a - w * 0.3, b - 2, w * 0.5, 2.6, 'rgba(255,255,255,0.85)'); } }
  const F = n ? ['#4c4880', '#565290', '#605a98', '#504a88'] : ['#e4b8a4', '#ecc8ac', '#dca898', '#f2d6b8'], M = n ? ['#38325e', '#443a68', '#4e4474', '#3e3664'] : ['#cc9080', '#dca88c', '#bc7c74', '#e8bc9c'], W = n ? ['#7c7ca4', '#a4a6cc', '#ccd0ec', '#3c385c'] : ['#cbb49c', '#f4e8d0', '#ffffff', '#6a5458'];
  mesa(x, 0, BW, (a) => hor - 27 - (a > 24 && a < 70 ? 15 : 0) - (a > 176 && a < 230 ? 19 : 0) + Math.sin(a * 0.09) * 1.6, hor + 1, F, n ? '#7a74b0' : '#fbe8d0', 5);
  // 遠くまで つづく アーチ
  for (let i = 0; i < 6; i++) { const u = i / 5, s = 0.16 + u * u * 0.84, y = hor - 5 + u * 7; arch(x, 128 + (1 - u) * 7, y, 58 * s, 62 * s, 6.4 * s, i < 2 ? (n ? ['#5c5a8c', '#7674a4', '#8e8eb8', '#403c68'] : ['#d8bca8', '#ecd8c4', '#f8ecdc', '#a88c84']) : W); }
  mesa(x, 0, 62, (a) => hor - 48 + Math.max(0, a - 34) * 0.5 + (a > 50 ? 16 : 0) + Math.sin(a * 0.2) * 1.4, hor + 2, M, n ? '#6a5e98' : '#f4d0ac', 6); mesa(x, 200, BW, (a) => hor - 44 - (a - 200) * 0.2 + (a < 212 ? 18 : 0) + Math.sin(a * 0.2) * 1.4, hor + 2, M, n ? '#6a5e98' : '#f4d0ac', 6);
  // がけの 化石（うずまき・背骨）
  for (const [a, b, r] of [[22, hor - 24, 6], [232, hor - 28, 7]]) { disc(x, a, b, r + 1, n ? '#2c2850' : '#a86c64'); disc(x, a, b, r, W[1]); x.strokeStyle = W[0]; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < 60; i++) { const q = i * 0.24, R = r * (1 - i / 64); x.lineTo(a + Math.cos(q) * R, b + Math.sin(q) * R); } x.stroke(); }
  for (let i = 0; i < 8; i++) oval(x, 206 + i * 6, hor - 13 - Math.sin(i * 0.5) * 3, 2.4, 2.1, i % 2 ? W[0] : W[1]);
  const T = n ? ['#4c2c58', '#6c3c64', '#8c5474'] : ['#b04a48', '#e06c58', '#fca078'], B = n ? ['#7c7ca4', '#a4a6cc'] : ['#cbb49c', '#fbf0da']; redtree(x, 74, hor + 1, 1, T, B); redtree(x, 188, hor + 2, 1.2, T, B); redtree(x, 12, hor + 3, 1.5, T, B); redtree(x, 246, hor - 42, 0.7, T, B); redtree(x, 38, hor - 46, 0.7, T, B);
  for (const [a, L] of [[240, 14], [226, 9]]) vine(x, a, a < 100 ? hor - 46 : hor - 48, L, n ? ['#1e5450', '#2a6a60', '#3a8070'] : ['#4c9c50', '#74c05c', '#a8dc78']);
}
function boneFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, n ? '#6a6090' : '#ecd2a8', n ? '#3c3660' : '#bc9470'); x.fillRect(0, hor, BW, BH - hor); for (let i = 0; i < 60; i++) { const y = hor + 2 + rnd(i, 3.7) * (BH - hor - 3), r = 6 + (y - hor) * 0.24; oval(x, rnd(i, 2.1) * BW, y, r, r * 0.16, n ? 'rgba(44,38,76,0.3)' : i % 2 ? 'rgba(255,240,208,0.5)' : 'rgba(168,120,92,0.24)'); }
  // 骨の かけらの 道（奥へ）
  const W = n ? ['#7c7ca4', '#b4b6d8'] : ['#c4a88c', '#fff6e2']; for (let i = 0; i < 150; i++) { const u = rnd(i, 5) ** 0.7, y = hor + 1 + u * (BH - hor), w = 10 + u * 74, X = 128 + (rnd(i, 6) * 2 - 1) * w, r = 0.8 + u * 2.6; oval(x, X + 0.3, y + r * 0.3, r, r * 0.5, W[0]); oval(x, X, y, r * 0.92, r * 0.42, W[1]); }
  const C = n ? ['#7c7ca4', '#a4a6cc', '#ccd0ec'] : ['#c8b098', '#f8ecd6', '#ffffff']; for (const [a, y, h, b, w] of [[14, 136, 42, 16, 7], [32, 142, 26, 11, 5], [244, 138, 38, -14, 7], [226, 143, 22, -9, 4.6]]) bone(x, Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [a - b * 0.5 * Math.sin(u * 3.1) + b * u * u, y - h * u]; }), w, C);
  const G = n ? ['#1e4c50', '#2a6260', '#3a7a6c'] : ['#3c9450', '#64b858', '#a0dc78']; for (const [a, y, s] of [[6, BH + 1, 1], [252, BH + 1, 1.1], [40, BH + 1, 0.7]]) for (const an of [-2.4, -1.9, -1.4, -0.9]) leaf(x, a, y, an, 15 * s, 4 * s, G);
}
// ───── 谷の 奥（王の 巣）─────
function drawDeep(x, hor, n) {
  sky(x, hor, n ? ['#0e1238', '#1a2054', '#2c3068', '#403c74'] : ['#9cd0ec', '#cce6f2', '#ece6e8', '#f8eeda']); if (n) { stars(x, 50); moon(x, 132, 16); } else glow(x, 130, 6, 56, '255,252,226', 0.5);
  const A = n ? ['#3c3868', '#464076', '#504a80', '#403c6e'] : ['#a094c4', '#aea2ce', '#9488ba', '#bcb0d8'], C = n ? ['#28244c', '#302a58', '#383264', '#2c2852'] : ['#6e629a', '#7c70a8', '#62568c', '#887cb2'], D = n ? ['#1c183c', '#221e46', '#282450', '#1e1a40'] : ['#4c4278', '#584c86', '#443a6c', '#625690'];
  mesa(x, 0, BW, (a) => { const q = Math.abs(a - 130); return q < 22 ? hor - 8 : hor - 8 - (q - 22) * 1.5 + Math.sin(a * 0.22) * 2; }, hor + 1, A, n ? '#6a64a0' : '#d8d0ec', 6);
  mesa(x, 0, 92, (a) => Math.max(-4, 8 + Math.max(0, a - 40) * 0.95 + Math.sin(a * 0.2) * 2), hor + 1, C, n ? '#4c4680' : '#a89cd0', 7); mesa(x, 168, BW, (a) => Math.max(-4, 6 + Math.max(0, 214 - a) * 0.95 + Math.sin(a * 0.2) * 2), hor + 1, C, n ? '#4c4680' : '#a89cd0', 7);
  mesa(x, 0, 40, (a) => -4 + Math.max(0, a - 22) * 3, hor + 2, D, n ? '#3a3468' : '#8478b0', 8); mesa(x, 218, BW, (a) => -4 + Math.max(0, 234 - a) * 3, hor + 2, D, n ? '#3a3468' : '#8478b0', 8);
  if (!n) { x.save(); x.globalCompositeOperation = 'lighter'; for (const [a, w, b, q] of [[110, 10, 88, 0.09], [128, 14, 120, 0.11], [150, 9, 154, 0.08]]) poly(x, [[a, 0], [a + w, 0], [b + w * 2.6, hor + 4], [b, hor + 4]], `rgba(255,246,200,${q})`); x.restore(); }
  // がけに 大きな 化石の 背骨と あばら
  const W = n ? ['#6c6c98', '#9294c0', '#b8bce0', '#302c54'] : ['#b8a8b8', '#ece0e0', '#ffffff', '#5a4a68']; for (let i = 0; i < 8; i++) { const a = 180 + i * 8, b = 46 - Math.sin(i * 0.45) * 13; bone(x, [[a, b], [a + 5, b + 9], [a + 3, b + 18 - i * 0.9]], 1.9, W); oval(x, a, b, 4, 3.3, W[0]); oval(x, a - 0.4, b - 0.5, 3.4, 2.6, W[1]); } bone(x, [[36, 71], [29, 48], [38, 30], [56, 22]], 5, W); bone(x, [[52, 72], [47, 56], [54, 44], [66, 40]], 4, W);
  // 王の 巣
  const y = hor - 1, S = n ? ['#3a2c4c', '#54405c', '#74586c', '#947c84'] : ['#6e4c34', '#94683e', '#c49854', '#ecc884']; oval(x, 128, y + 1, 45, 7, S[0]); for (let i = 0; i < 90; i++) { const u = rnd(i, 61) * 2 - 1, k = rnd(i, 62), a = 128 + u * 42, b = y - 1 + (1 - Math.abs(u) ** 2) * 3 - k * 7, d = (rnd(i, 63) - 0.5) * 6 + u * 2, L = 5 + rnd(i, 64) * 5; line(x, [[a - L, b - d * 0.5], [a + L, b + d * 0.5]], 1.2, i % 11 === 0 ? W[1] : S[1 + (i % 3)]); } for (const [a, h, b] of [[88, 16, 5], [97, 11, 4], [168, 17, -5], [159, 11, -4]]) bone(x, [[a, y], [a - b * 0.4, y - h * 0.6], [a + b, y - h]], 2.4, W);
  // ひかる きのこ・泉
  for (const [a, b, s] of [[52, hor + 1, 1], [60, hor + 2, 0.7], [200, hor + 1, 1.1], [210, hor + 2, 0.7], [24, hor + 3, 1.3], [236, hor + 3, 1.2]]) { glow(x, a, b - 9 * s, 12 * s, '130,240,250', n ? 0.7 : 0.45); box(x, a - 0.9 * s, b - 8 * s, 1.8 * s, 8 * s, n ? '#b8b4dc' : '#f4f0ff'); x.fillStyle = '#4cc4d4'; x.beginPath(); x.ellipse(a, b - 7.6 * s, 5 * s, 4.6 * s, 0, Math.PI, TAU); x.fill(); x.fillStyle = '#b4f8f4'; x.beginPath(); x.ellipse(a - 1 * s, b - 8.2 * s, 3 * s, 2.8 * s, 0, Math.PI, TAU); x.fill(); }
}
function deepFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, n ? '#403a6c' : '#a298c4', n ? '#221e42' : '#645890'); x.fillRect(0, hor, BW, BH - hor); for (let i = 0; i < 50; i++) { const y = hor + 2 + rnd(i, 3.7) * (BH - hor - 3), r = 6 + (y - hor) * 0.26; oval(x, rnd(i, 2.1) * BW, y, r, r * 0.18, n ? 'rgba(20,16,44,0.35)' : i % 2 ? 'rgba(206,198,232,0.42)' : 'rgba(80,68,120,0.28)'); }
  for (const l of [[[20, 104], [56, 110], [84, 104], [120, 112]], [[150, 106], [186, 112], [230, 104]], [[60, 132], [104, 126], [140, 136], [188, 130]]]) { line(x, l, 1, n ? '#1a1638' : '#544880'); line(x, l.map(([a, b]) => [a, b + 1]), 0.5, n ? '#4c4678' : '#beb4dc'); }
  if (!n) glow(x, 128, 112, 70, '255,244,206', 0.3); // さしこむ 光
  const P = n ? ['#1c3c68', '#2c6494', '#8cc4ec'] : ['#3c80ac', '#64bcd8', '#d4f8fc']; for (const [a, y, r] of [[26, 126, 24], [236, 130, 22]]) { oval(x, a, y + 0.8, r + 2, r * 0.32 + 1.4, n ? '#2c2850' : '#5c5288'); oval(x, a, y, r, r * 0.32, P[0]); oval(x, a - 1, y - 0.6, r * 0.9, r * 0.25, P[1]); for (let i = 0; i < 5; i++) box(x, a - r * 0.6 + i * r * 0.26, y - r * 0.14 + (i % 3) * 2.4, r * 0.24, 0.7, P[2]); }
  const W = n ? ['#6c6c98', '#9294c0', '#b8bce0'] : ['#b8a8b8', '#f0e6e2', '#ffffff']; for (const [a, y, h, b, w] of [[6, 142, 38, 15, 6.4], [250, 142, 34, -13, 6]]) bone(x, Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [a - b * 0.5 * Math.sin(u * 3.1) + b * u * u, y - h * u]; }), w, W);
}
// ───── 草の 海（朝）と、山 2つ ─────
export function peaks(x, hor, C, s, X, night) { // 火の 山（左）と 氷の 山（右）
  const a = X - 24 * s, b = X + 25 * s, y = hor + 1; if (night) { glow(x, a, y - 44 * s, 40 * s, '255,120,60', 0.65); glow(x, b, y - 44 * s, 40 * s, '150,220,255', 0.5); }
  // けむり
  for (let i = 0; i < 7; i++) oval(x, a + (2 + i * 4.4) * s * (i % 2 ? 1 : 0.9) * (night ? -1 : 1), y - (45 + i * 4.4) * s, (4 + i * 1.7) * s, (2.6 + i * 0.7) * s, C.smoke(i));
  poly(x, [[a - 42 * s, y], [a - 24 * s, y - 17 * s], [a - 13 * s, y - 35 * s], [a - 7 * s, y - 43 * s], [a - 2 * s, y - 40.6 * s], [a + 3 * s, y - 42.4 * s], [a + 8 * s, y - 41 * s], [a + 15 * s, y - 27 * s], [a + 30 * s, y - 9 * s], [a + 40 * s, y]], C.fire[0]); poly(x, [[a + 1 * s, y - 41 * s], [a + 8 * s, y - 41 * s], [a + 15 * s, y - 27 * s], [a + 30 * s, y - 9 * s], [a + 40 * s, y], [a + 6 * s, y], [a + 9 * s, y - 18 * s]], C.fire[1]);
  for (const l of [[[-4, -41], [-7, -31], [-4, -23], [-9, -12]], [[3, -41.6], [5, -32], [2, -25]], [[-7, -31], [-13, -23]]]) { line(x, l.map(([p, q]) => [a + p * s, y + q * s]), 2 * s, C.lava[0]); line(x, l.map(([p, q]) => [a + p * s, y + q * s]), 0.9 * s, C.lava[1]); } oval(x, a + 0.6 * s, y - 41.4 * s, 7 * s, 1.5 * s, C.lava[1]);
  poly(x, [[b - 34 * s, y], [b - 20 * s, y - 20 * s], [b - 14 * s, y - 24 * s], [b - 5 * s, y - 49 * s], [b, y - 58 * s], [b + 6 * s, y - 45 * s], [b + 13 * s, y - 36 * s], [b + 17 * s, y - 22 * s], [b + 29 * s, y - 11 * s], [b + 40 * s, y]], C.ice[0]); poly(x, [[b, y - 58 * s], [b + 6 * s, y - 45 * s], [b + 13 * s, y - 36 * s], [b + 17 * s, y - 22 * s], [b + 29 * s, y - 11 * s], [b + 40 * s, y], [b + 5 * s, y], [b + 8 * s, y - 20 * s], [b + 1 * s, y - 36 * s]], C.ice[1]); poly(x, [[b, y - 58 * s], [b - 5 * s, y - 49 * s], [b - 10 * s, y - 35 * s], [b - 5 * s, y - 39 * s], [b - 2 * s, y - 32 * s], [b + 3 * s, y - 40 * s], [b + 8 * s, y - 33 * s], [b + 12 * s, y - 37 * s], [b + 6 * s, y - 45 * s]], C.ice[2]);
  for (const [p, h] of [[-26, 9], [-31, 6], [24, 10], [31, 7]]) poly(x, [[b + (p - 2.4) * s, y], [b + (p - 0.6) * s, y - h * s], [b + (p + 2.6) * s, y]], C.ice[2]);
}
const herd = (x, y, c, l) => { for (const [a, s, f] of l) { const P = (u, v) => [a + u * s * f, y + v * s]; line(x, [P(-6, -7), P(-11, -5), P(-16, -7)], 1.8 * s, c); oval(x, ...P(0, -8), 7 * s, 4 * s, c); for (const u of [-4, -1.4, 2.4, 4.8]) line(x, [P(u, -6), P(u, 0)], 1.8 * s, c); line(x, [P(5, -10), P(10, -17), P(11, -25)], 2.2 * s, c); oval(x, ...P(12.6, -25.6), 2.8 * s, 1.5 * s, c); } };
const blades = (x, y, n, h, C, s, lean = 1) => { for (let i = 0; i < n; i++) { const a = rnd(i, s) * (BW + 20) - 10, H = h * (0.6 + rnd(i, s + 1) * 0.7), l = lean * H * (0.3 + rnd(i, s + 2) * 0.3), w = h * 0.085, Y = y + rnd(i, s + 3) * h * 0.3; x.fillStyle = C[Math.floor(rnd(i, s + 4) * C.length)]; x.beginPath(); x.moveTo(a - w, Y); x.quadraticCurveTo(a - w * 0.4 + l * 0.2, Y - H * 0.6, a + l, Y - H); x.quadraticCurveTo(a + w + l * 0.3, Y - H * 0.5, a + w, Y); x.fill(); } };
function drawRun(x, hor, n) {
  sky(x, hor, n ? ['#10163e', '#1c265c', '#30407c', '#50649c'] : ['#6cb0e4', '#a8d4f0', '#ffe0b4', '#fff0b8']); if (n) { stars(x, 56); moon(x, 70, 20); }
  else { glow(x, 74, hor - 13, 90, '255,226,140', 0.95); glow(x, 74, hor - 13, 34, '255,250,210', 1); disc(x, 74, hor - 13, 10, '#fffbe0'); x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.33; poly(x, [[74, hor - 13], [74 + Math.cos(a) * 190, hor - 13 + Math.sin(a) * 190], [74 + Math.cos(a + 0.1) * 190, hor - 13 + Math.sin(a + 0.1) * 190]], 'rgba(255,236,170,0.1)'); } x.restore(); for (const [a, b, w] of [[30, 20, 26], [120, 13, 30], [196, 24, 24], [160, 34, 18]]) { oval(x, a, b, w, 2.8, 'rgba(255,214,190,0.85)'); oval(x, a - w * 0.2, b - 1.6, w * 0.6, 2.2, 'rgba(255,248,230,0.9)'); } }
  peaks(x, hor - 6, n ? { smoke: () => 'rgba(120,110,150,0.4)', fire: ['#38345c', '#302c52'], lava: ['#a84c4c', '#f08c54'], ice: ['#5470a4', '#46608f', '#a8c8ec'] } : { smoke: () => 'rgba(236,222,226,0.6)', fire: ['#b49cb0', '#a48ca4'], lava: ['#e08c70', '#f8b888'], ice: ['#b4cce4', '#a0bcd8', '#f0f8ff'] }, 0.62, 200, false);
  poly(x, [[0, hor - 10], [40, hor - 15], [90, hor - 9], [140, hor - 13], [200, hor - 8], [256, hor - 12], [256, hor + 2], [0, hor + 2]], n ? '#2c5464' : '#b8d8a0'); herd(x, hor - 6, n ? '#1c3848' : '#7c9c84', [[118, 0.62, 1], [138, 0.42, 1], [100, 0.36, 1], [154, 0.5, 1]]);
  const G = n ? ['#1e4c50', '#245858', '#2c6860'] : ['#86c868', '#a4dc78', '#c8ec90']; x.fillStyle = grad(x, hor - 8, hor + 2, G[1], G[0]); x.beginPath(); x.moveTo(0, hor + 2); for (let a = 0; a <= BW; a += 4) x.lineTo(a, hor - 6 + Math.sin(a * 0.05) * 1.6); x.lineTo(BW, hor + 2); x.fill(); blades(x, hor, 160, 6, G, 71);
}
function grassFloor(x, hor, n, last) {
  const G = n ? ['#1a4448', '#20504e', '#285e56', '#347064'] : ['#4ca050', '#68b858', '#8cd068', '#b8e884']; x.fillStyle = grad(x, hor, BH, G[2], G[0]); x.fillRect(0, hor, BW, BH - hor);
  // 風の 波: 光の すじが よこに 走る
  for (let i = 0; i < 16; i++) { const y = hor + 2 + (i / 16) ** 1.4 * (BH - hor), w = 20 + i * 5; for (let k = 0; k < 4; k++) oval(x, rnd(i * 4 + k, 81) * BW, y, w * (0.5 + rnd(i * 4 + k, 82) * 0.6), 1 + i * 0.17, k % 2 ? (n ? 'rgba(120,190,180,0.2)' : 'rgba(232,255,170,0.5)') : n ? 'rgba(10,34,40,0.35)' : 'rgba(52,130,72,0.3)'); }
  for (let r = 0; r < 4; r++) blades(x, hor + 8 + r * 10, 60 - r * 8, 6 + r * 2.4, G, 91 + r * 7);
  // 相棒の 走った あと（草の なびいた 道）
  if (!last) poly(x, [[122, hor + 1], [134, hor + 1], [186, BH], [70, BH]], n ? 'rgba(90,160,150,0.22)' : 'rgba(220,248,150,0.4)');
  blades(x, BH + 6, 90, 24, n ? ['#123438', '#184044', '#1e4c4c'] : ['#2f8048', '#449a50', '#62b45a'], 131); if (!last && !n) for (let i = 0; i < 16; i++) { const a = rnd(i, 141) * BW, y = hor - 20 + rnd(i, 142) * 70; disc(x, a, y, 1, 'rgba(255,255,255,0.95)'); line(x, [[a, y], [a - 1.6, y + 2.2]], 0.4, 'rgba(255,255,255,0.8)'); }
  if (n) for (let i = 0; i < 18; i++) { const a = rnd(i, 21) * BW, y = hor + 4 + rnd(i, 22) * 46; glow(x, a, y, 5, '220,255,150', 0.6); disc(x, a, y, 0.8, '#f4ffc0'); }
}
// ───── 章の おわりの 夜空 ─────
function drawLast(x, hor, n, nostar) {
  sky(x, hor, ['#080c2c', '#121a4c', '#26306e', '#4c4a86']); x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const u = i / 25; glow(x, -10 + u * 210, 4 + u * 50 + Math.sin(u * 7) * 5, 15 + rnd(i, 3) * 9, i % 3 ? '120,130,220' : '200,150,220', 0.13); } x.restore(); // 天の川
  for (let i = 0; i < 230; i++) { const m = i < 120, u = rnd(i, 1.7), a = m ? -10 + u * 215 : u * BW, b = m ? 4 + u * 50 + (rnd(i, 2.9) - 0.5) * 24 : rnd(i, 2.9) * (hor - 14); disc(x, a, b, 0.2 + rnd(i, 4.1) * (m ? 0.4 : 0.6), ['rgba(255,255,255,0.95)', 'rgba(200,220,255,0.9)', 'rgba(255,232,196,0.9)'][i % 3]); } for (const [a, b, r] of [[34, 24, 2.6], [88, 40, 2], [212, 14, 2.4], [240, 40, 1.8], [62, 10, 1.8]]) { line(x, [[a - r, b], [a + r, b]], 0.4, '#ffffff'); line(x, [[a, b - r], [a, b + r]], 0.4, '#ffffff'); disc(x, a, b, 0.8, '#ffffff'); }
  // 落ちる 星: 右上から、山の 方へ
  if (!nostar) { const A = [236, 6], B = [130, 25]; for (let i = 0; i < 26; i++) { const u = i / 25, a = A[0] + (B[0] - A[0]) * u, b = A[1] + (B[1] - A[1]) * u; glow(x, a, b, 2 + u * 8, '255,226,150', 0.08 + u * 0.24); line(x, [[a, b], [a - (B[0] - A[0]) / 25, b - (B[1] - A[1]) / 25]], 0.4 + u * 1.8, `rgba(255,248,214,${0.15 + u * 0.8})`); } glow(x, B[0], B[1], 24, '255,240,180', 0.85); disc(x, B[0], B[1], 2.4, '#fffdf0'); line(x, [[B[0] - 7, B[1]], [B[0] + 7, B[1]]], 0.7, '#fffbe0'); line(x, [[B[0], B[1] - 7], [B[0], B[1] + 7]], 0.7, '#fffbe0'); }
  poly(x, [[0, hor - 12], [30, hor - 20], [66, hor - 10], [100, hor - 14], [170, hor - 9], [214, hor - 18], [256, hor - 11], [256, hor + 2], [0, hor + 2]], '#2c2e62');
  peaks(x, hor - 3, { smoke: (i) => `rgba(${190 - i * 14},${104 - i * 3},${110 + i * 3},${0.62 - i * 0.05})`, fire: ['#4c3050', '#3a2444'], lava: ['#e84c30', '#ffd070'], ice: ['#6c94c8', '#5478ac', '#e4f6ff'] }, 0.86, 128, true);
  const G = ['#163c44', '#1c484a', '#225450']; x.fillStyle = G[0]; x.beginPath(); x.moveTo(0, hor + 2); for (let a = 0; a <= BW; a += 4) x.lineTo(a, hor - 5 + Math.sin(a * 0.05) * 1.8); x.lineTo(BW, hor + 2); x.fill(); blades(x, hor, 170, 6, G, 71);
}
export function drawC15dBg(x, d, hor) { ({ c15d_bone: drawBone, c15d_deep: drawDeep, c15d_run: drawRun, c15d_last: drawLast })[d.deco](x, hor, !!d.night, d.nostar); }
export function drawC15dFloorBg(x, d, hor) { ({ c15d_bone: boneFloor, c15d_deep: deepFloor, c15d_run: grassFloor, c15d_last: (a, b) => grassFloor(a, b, true, true) })[d.deco](x, hor, !!d.night); }
