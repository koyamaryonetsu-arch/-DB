// 第6部 第2章 第1幕の 地面に しく 1まい絵（c15-scenery.js の printCanvas が よぶ。2D と 2.5D で 同じ 絵。x・y は 絵の まん中の マス）※ ネタバレ注意
//   ne19 { w, h } … 根の 海の 底を 通る、島ほども ある 根。海の 地図 1まいに 1つ（x: 47.5, y: 35.5, w: 96, h: 72）。島・もや・船着き場の まわりは うすく 消える
import { makeCanvas } from './pixel.js';
import { hash2 } from '../../shared/rng.js';
import { tsuru19, hasigo19 } from './c19a-parts.js';
const R = (i, s) => hash2(i, s, 1901), { sin, cos, PI, hypot, max, min, floor } = Math, TAU = PI * 2, cl = (v, a = 0, b = 1) => max(a, min(b, v));
// 点の ならび [x, y, 半分の 太さ] を なめらかに
const smoothP = (P, k = 7) => { const o = [], n = P.length, g = (i) => P[max(0, min(n - 1, i))]; for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { const t = j / k, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; o.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } o.push(P[n - 1]); return o; };
// 根 1本。C … [影, ふち, こい, もと, 明るい, 背の 光]・Z … 1マスの 点
function root(g, P0, Z, C, sd) {
  const P = smoothP(P0), N = P.length, nr = P.map((p, i) => { const a = P[max(0, i - 1)], b = P[min(N - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), wd = P.map((p, i) => p[2] * (1 + sin(i * 0.63 + sd) * 0.05 + (R(i >> 1, sd) - 0.5) * 0.1));
  const line = (k, dx = 0, dy = 0, w = 0) => P.map((p, i) => [(p[0] + nr[i][0] * wd[i] * (k + (w ? sin(i * 0.5 + w) * 0.05 : 0)) + dx) * Z, (p[1] + nr[i][1] * wd[i] * (k + (w ? sin(i * 0.5 + w) * 0.05 : 0)) + dy) * Z]);
  const band = (a, b, col, dx = 0, dy = 0) => { g.fillStyle = col; g.beginPath(); line(a, dx, dy).forEach(([x, y]) => g.lineTo(x, y)); line(b, dx, dy).reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
  band(-1.16, 1.16, C[0], 0.5, 1.1); band(-1.05, 1.05, C[1]); band(-0.97, 0.97, C[3]);
  const up = nr[N >> 1][0] * -0.4 + nr[N >> 1][1] * -0.9 > 0 ? 1 : -1; band(-0.97 * up, -0.4 * up, C[2]); band(0.2 * up, 0.78 * up, C[4]); band(0.36 * up, 0.62 * up, C[5]); // 光は 左上から
  g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 9; i++) { const k = -0.84 + i * 0.21, l = line(k, 0, 0, i * 1.7 + sd), a = floor(R(i, sd + 3) * N * 0.3), b = N - floor(R(i, sd + 4) * N * 0.3); g.strokeStyle = i % 3 === 1 ? C[5] : C[1]; g.globalAlpha = i % 3 === 1 ? 0.5 : 0.6; g.lineWidth = Z * (0.09 + R(i, sd + 5) * 0.1); g.beginPath(); l.slice(a, b).forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); } // みぞ
  for (let i = 0; i < N * 2; i++) { const j = floor(R(i, sd + 7) * N), k = (R(i, sd + 8) - 0.35) * 1.1 * up, [x, y] = [P[j][0] + nr[j][0] * wd[j] * k, P[j][1] + nr[j][1] * wd[j] * k]; g.globalAlpha = 0.55; g.fillStyle = i % 3 ? '#6f9c74' : '#9cc08a'; g.beginPath(); for (let q = 0; q < 14; q++) { const a = q / 14 * TAU, r = min(0.42, wd[j] * 0.2) * (0.5 + R(i, sd + 10) * 0.6) * (0.8 + R(i * 14 + q, sd + 9) * 0.4); g.lineTo((x + cos(a) * r * 1.7) * Z, (y + sin(a) * r) * Z); } g.closePath(); g.fill(); } // 背中の こけ
  g.globalAlpha = 1;
}
const NEAR = ['rgba(20,62,78,0.5)', '#2f5558', '#4b6a62', '#6d8574', '#8fa389', '#b4c3a2'], DEEP = ['rgba(28,84,102,0.3)', '#477c86', '#538791', '#61959c', '#72a4a8', '#86b3b3'];
const ROOTS = [ // 深い（うすい）根 → 浅い（はっきりした）根。水の 上に 出た 所（ROOTUP）を 通る
  [DEEP, [[-3, 44, 2.6], [14, 46, 2.4], [32, 40, 2.6], [50, 43, 2.2], [68, 50, 2.4], [84, 44, 2], [99, 47, 2.4]]], [DEEP, [[-3, 24, 1.8], [18, 21, 2], [40, 25, 1.7], [60, 19, 2], [80, 23, 1.8], [99, 19, 2]]], [DEEP, [[70, 75, 1.8], [72, 64, 2], [84, 60, 1.8], [90, 46, 2], [88, 32, 1.6], [93, 18, 1.4]]], [DEEP, [[24, 75, 2], [22, 66, 1.8], [32, 56, 2], [48, 52, 1.6], [51, 45, 0.9], [56, 41, 0.2]]],
  [NEAR, [[38, 45, 1.2], [44, 41, 0.9], [49, 41, 0.6], [53, 43, 0.2]]], [NEAR, [[60, 55, 1.2], [67, 56, 0.9], [72, 60, 0.6], [79, 61, 0.15]]], [NEAR, [[39, 53, 1.1], [32, 52, 0.8], [27, 53, 0.4], [21, 50, 0.12]]], [NEAR, [[55, 31, 1], [61, 29, 0.8], [65, 24, 0.5], [71, 22, 0.12]]], [NEAR, [[41, 33, 1], [35, 29, 0.8], [34, 22, 0.5], [28, 19, 0.12]]], [NEAR, [[18, 58, 1], [17, 64, 0.8], [11, 69, 0.4], [9, 73, 0.1]]], // 分かれた 細い 根（もとは 太い 根の 下に かくれる）
  [NEAR, [[-3, 67, 1.6], [10, 64, 1.9], [24, 58, 2.2], [29, 48, 2.4], [23, 36, 2.6], [15, 24, 2], [18, 8, 1.6]]], [NEAR, [[99, 60, 2], [84, 53, 2.6], [75, 47, 2.8], [74, 34, 3], [84, 22, 2.4], [90, 6, 2]]],
  [NEAR, [[42, 75, 2.2], [30, 65, 2], [18, 58, 1.9], [12, 51, 1.8], [6, 40, 1.5], [4, 26, 1.3], [-3, 16, 1.2]]],
  [NEAR, [[46, 75, 3.4], [45, 65, 3.2], [41, 58, 2.9], [38, 49, 2.8], [37, 38, 2.6], [45, 28, 2.3], [45, 14, 2], [40, -3, 1.8]]], [NEAR, [[51, 75, 3.4], [56, 66, 3.1], [61, 61, 2.7], [61, 53, 2.8], [58, 47, 2.6], [53, 36, 2.2], [57, 24, 2.2], [65, 12, 2], [70, -3, 1.8]]]];
const UP = [[36, 48, 5, 2], [55, 46, 6, 2], [44, 27, 3, 2], [52, 34, 2, 3], [10, 50, 4, 2], [82, 52, 4, 2], [40, 57, 2, 2], [60, 60, 3, 2]]; // c19a-rows.js の r
function ne19(p) {
  const Z = 16, W = p.w * Z, H = p.h * Z, c = makeCanvas(W, H), g = c.getContext('2d'); ROOTS.forEach(([C, P], i) => root(g, P, Z, C, i * 13 + 5));
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(112,184,196,0.2)'; g.fillRect(0, 0, W, H); // 水の 色を かぶせる
  g.lineWidth = 1.6; g.lineCap = 'round'; for (let i = 0; i < 900; i++) { const x = R(i, 11) * W, y = R(i, 12) * H, r = 6 + R(i, 13) * 11, a = R(i, 14) * TAU, u = 0.8 + R(i, 15) * 1.6; g.strokeStyle = `rgba(232,252,246,${0.16 + R(i, 16) * 0.22})`; g.beginPath(); g.ellipse(x, y, r, r * 0.6, 0, a, a + u); g.stroke(); } // 水の 底に ゆれる 光の あみ
  g.globalCompositeOperation = 'destination-out'; const hole = (x, y, rx, ry, e = 1.32) => { g.save(); g.translate(x * Z, y * Z); g.scale(rx * Z, ry * Z); const q = g.createRadialGradient(0, 0, 0, 0, 0, e); q.addColorStop(0, '#000'); q.addColorStop(0.96 / e, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-e, -e, e * 2, e * 2); g.restore(); };
  hole(74.5, 33.5, 13.2, 9.2); hole(22.5, 33.5, 13.2, 9.2); hole(48, 69.5, 10.4, 3.9, 1.2); const q = g.createLinearGradient(0, 17.4 * Z, 0, 22 * Z); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 22 * Z);
  g.globalCompositeOperation = 'source-over'; for (const [x, y, w, h] of UP) g.clearRect(x * Z, y * Z, w * Z, h * Z); c.pr = Z; return [c]; // 水の 上に 出た 所は、タイル（ROOTUP）を 見せる
}
// 育った 橋・はしご: 絵の はばは すき間 + まわり 1マスずつ
const grown = (fn) => (p) => { const a = fn(p.w, p.h), u = a.width / (p.w * 16 + 2), c = makeCanvas(Math.round(p.w * 16 * u), Math.round(p.h * 16 * u)); c.getContext('2d').drawImage(a, -u, -u * 2); c.pr = 16 * u; return [c]; };
const flatArt = (Z, fn) => (p) => { const c = makeCanvas(Math.round(p.w * Z), Math.round(p.h * Z)), g = c.getContext('2d'); g.scale(Z, Z); g.lineCap = g.lineJoin = 'round'; fn(g, p.w, p.h, p); c.pr = Z; return [c]; };
const H2 = (i, s) => hash2(i, s, 1907);
// 石を ならべた みぞ（帆柱の 先から 海まで。たて）
const mizo19 = flatArt(32, (g, w, h) => { const x = (y) => w / 2 + Math.sin(y * 1.1) * 0.08; g.strokeStyle = 'rgba(120,88,56,0.55)'; g.lineWidth = 0.34; g.beginPath(); for (let y = 0.1; y <= h - 0.1; y += 0.2) g.lineTo(x(y), y); g.stroke(); g.strokeStyle = 'rgba(78,54,36,0.5)'; g.lineWidth = 0.14; g.stroke(); for (const d of [-1, 1]) for (let y = 0.2; y < h - 0.1; y += 0.36) { const r = 0.12 + H2(Math.round(y * 9), d + 3) * 0.06, X = x(y) + d * 0.31, c = ['#8b8f90', '#a3a49e', '#74797c'][Math.floor(H2(Math.round(y * 7), d + 5) * 3)]; g.fillStyle = '#4a3c30'; g.beginPath(); g.ellipse(X, y + 0.02, r + 0.035, r * 0.82 + 0.035, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(X, y, r, r * 0.8, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(X - r * 0.3, y - r * 0.3, r * 0.4, r * 0.22, 0, 0, 7); g.fill(); } });
// 石の 床に すれた みぞ 2本（舟を 引いた 跡。よこ）
const sure19 = flatArt(32, (g, w, h) => { for (const d of [-1, 1]) for (const [c, lw, o] of [['rgba(24,32,40,0.5)', 0.2, 0], ['rgba(16,22,28,0.6)', 0.09, 0.01], ['rgba(214,230,238,0.55)', 0.04, 0.1]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(0.2 + (w - 0.4) * i / 16, h / 2 + d * h * 0.27 + o + Math.sin(i * 0.7) * 0.02); g.stroke(); } });
// ふせてあった 舟の 形に、板の 色が うすい 所
const ato19 = flatArt(24, (g, w, h) => { const P = () => { g.beginPath(); g.moveTo(w * 0.5, 0.06); g.quadraticCurveTo(w * 1.02, h * 0.3, w * 0.86, h * 0.82); g.quadraticCurveTo(w * 0.74, h * 0.97, w * 0.5, h * 0.97); g.quadraticCurveTo(w * 0.26, h * 0.97, w * 0.14, h * 0.82); g.quadraticCurveTo(-w * 0.02, h * 0.3, w * 0.5, 0.06); g.closePath(); }; P(); g.fillStyle = 'rgba(240,226,200,0.42)'; g.fill(); g.strokeStyle = 'rgba(38,28,24,0.4)'; g.lineWidth = 0.07; g.stroke(); });
// 段の 水に うつる 虹（やんだ 後）。1段に 1つ
const niji19 = flatArt(16, (g, w, h) => { const C = ['255,120,120', '255,176,104', '255,232,130', '150,226,150', '126,196,250', '168,150,240'], R0 = Math.min(w / 2 - 0.2, h - 0.2); g.save(); g.translate(w / 2, h - 0.1); g.scale((w / 2 - 0.2) / R0, 1); C.forEach((c, i) => { const r = R0 * (0.96 - i * 0.045), q = g.createLinearGradient(0, -R0, 0, 0); q.addColorStop(0, `rgba(${c},0.62)`); q.addColorStop(0.55, `rgba(${c},0.46)`); q.addColorStop(1, `rgba(${c},0)`); g.strokeStyle = q; g.lineWidth = R0 * 0.052; g.lineCap = 'butt'; g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.stroke(); }); g.restore(); });
// 種が 舞った 後の 地面に のこる、うずの 形に ねた 草
const uzu19 = flatArt(24, (g, w, h) => { g.translate(w / 2, h / 2); g.scale(1, h / w); for (let i = 0; i < 260; i++) { const u = Math.sqrt((i + 0.5) / 260), a = i * 2.39996, r = u * w * 0.47, x = Math.cos(a) * r, y = Math.sin(a) * r, t = a + Math.PI / 2 + 0.35, l = 0.3 + H2(i, 9) * 0.3; g.strokeStyle = `rgba(${i % 3 ? '62,116,78' : '206,232,168'},${0.5 * (1 - u * 0.55)})`; g.lineWidth = 0.05; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(t) * l * 0.6, y + Math.sin(t) * l * 0.6, x + Math.cos(t + 0.4) * l, y + Math.sin(t + 0.4) * l); g.stroke(); } });
const ART19 = { ne19, tsuru19: grown(tsuru19), hasigo19: grown(hasigo19), mizo19, sure19, ato19, niji19, uzu19 };
export const ground19 = (p) => ART19[p.art](p);
