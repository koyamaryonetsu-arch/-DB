// 第5部 第1章 第4幕（第154回）: 背景の どうぐ（線・まるい 形・空・星・月・葉の かたまり・葉・つる）。第3幕の c15c-bg.js の 物と おなじ
//   あちらが なくても 動く ように、ここに もつ
import { rnd, disc, oval, grad, glow } from './c14a-bg.js';
const BW = 256;
export const line = (x, pts, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
export const smooth = (x, pts, c) => { x.fillStyle = c; x.beginPath(); const n = pts.length; x.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2); pts.forEach((p, i) => { const q = pts[(i + 1) % n]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); x.closePath(); x.fill(); };
export const sky = (x, hor, c) => { x.fillStyle = grad(x, 0, hor, ...c); x.fillRect(0, 0, BW, hor + 1); };
export const stars = (x, y1 = 56) => { for (let i = 0; i < 60; i++) disc(x, rnd(i, 1.7) * BW, rnd(i, 2.9) * y1, 0.25 + rnd(i, 4.1) * 0.5, `rgba(255,255,255,${0.5 + rnd(i, 5) * 0.5})`); };
export const moon = (x, a, b) => { glow(x, a, b, 40, '220,230,255', 0.5); disc(x, a, b, 8.6, '#f4f6ff'); for (const [p, q, r] of [[-3, -3, 1.8], [3, 2, 2.1], [0, 5, 1.1]]) disc(x, a + p, b + q, r, '#d8def4'); };
// もくもくの 葉（まるを 重ねる）: C … [かげ, ふつう, 光]
export const puff = (x, l, C) => { for (const [a, b, r] of l) oval(x, a, b + r * 0.12, r * 1.04, r * 0.86, C[0]); for (const [a, b, r] of l) oval(x, a - r * 0.05, b - r * 0.06, r * 0.95, r * 0.76, C[1]); for (const [a, b, r] of l) oval(x, a - r * 0.26, b - r * 0.3, r * 0.5, r * 0.32, C[2]); };
export const leaf = (x, a, b, an, L, w, C) => { const c = Math.cos(an), s = Math.sin(an), P = (u, v) => [a + c * u - s * v, b + s * u + c * v]; smooth(x, [P(0, 0), P(L * 0.3, -w), P(L * 0.72, -w * 0.72), P(L, 0), P(L * 0.72, w * 0.72), P(L * 0.3, w)], C[0]); smooth(x, [P(0, 0), P(L * 0.3, -w), P(L * 0.72, -w * 0.72), P(L, 0), P(L * 0.5, w * 0.08)], C[1]); line(x, [P(L * 0.04, 0), P(L * 0.92, 0)], w * 0.13, C[2]); for (const [u, v] of [[0.26, 0.6], [0.48, 0.66], [0.68, 0.5]]) for (const d of [-1, 1]) line(x, [P(L * u, 0), P(L * (u + 0.13), d * w * v)], w * 0.07, C[2]); };
export const vine = (x, a, b, L, C) => { line(x, [[a, b], [a + 1, b + L * 0.5], [a - 0.6, b + L]], 0.9, C[0]); for (let i = 1; i < L / 5; i++) oval(x, a + (i % 2 ? 1.6 : -1.4), b + i * 5, 1.7, 1.1, C[i % 3 ? 1 : 2]); };
