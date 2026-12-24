// 第151回 第5部 第1章 第2幕「草の海」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）
// ・c15b_sea  … 草の 海: 地平線まで つづく 草の 波・遠くを 歩く 首長の 群れ・かき分けた 後の 道
// ・c15b_rock … 渡り鳥の 岩: 高い 岩の 上。下に 草の 海・岩の 柱・鳥の 巣と 羽根
// ・c15b_nest … 草が まるく たおれた 所: ぐるりと 高い 草の かべ・うずまきに ねた 草
// ・c15b_back … 首長の 背中の 上: 小さな 野原・のびた 首・雲と 遠くの 山
//   夜は おなじ 絵を 月の 色に（night）。※ 12/24 に 消えた 絵を、合格した 画像を 見本に 描き直した もの
import { rnd, disc, oval, poly, grad, glow } from './c14a-bg.js';
const BW = 256, BH = 144, TAU = Math.PI * 2;
export const C15B_BG = {
  c15b_sea: { hi: 3, sky: ['#4aa0e0', '#7cc0ec', '#b0def4', '#e0f4f4'], far: '#7cc0b4', near: '#3e8a58', ground: ['#8cc85c', '#5aa04a'], deco: 'c15b_sea' },
  c15b_rock: { hi: 3, sky: ['#3a8cd8', '#64b0e8', '#9cd4f4', '#d8f0f8'], far: '#8cc4c0', near: '#a08a6c', ground: ['#d4bc94', '#a88c68'], deco: 'c15b_rock' },
  c15b_nest: { hi: 3, sky: ['#5cacdc', '#8ccce8', '#bce4ec', '#e8f6e4'], far: '#6cb48c', near: '#2e7a50', ground: ['#c4d078', '#94a854'], deco: 'c15b_nest' },
  c15b_back: { hi: 3, sky: ['#4a98e0', '#80c0ee', '#b8e0f6', '#f0f4e8'], far: '#a4c4d8', near: '#4a9a96', ground: ['#7cc858', '#4c9c4c'], deco: 'c15b_back' },
};
export const C15B_DECOS = new Set(Object.keys(C15B_BG));
const line = (x, pts, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
const smooth = (x, pts, c) => { x.fillStyle = c; x.beginPath(); const n = pts.length; x.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2); pts.forEach((p, i) => { const q = pts[(i + 1) % n]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); x.closePath(); x.fill(); };
const sky = (x, hor, c) => { x.fillStyle = grad(x, 0, hor, ...c); x.fillRect(0, 0, BW, hor + 1); };
const stars = (x, y1 = 56) => { for (let i = 0; i < 60; i++) disc(x, rnd(i, 1.7) * BW, rnd(i, 2.9) * y1, 0.25 + rnd(i, 4.1) * 0.5, `rgba(255,255,255,${0.5 + rnd(i, 5) * 0.5})`); };
// 夜の 色: 昼の 色を 青く しずめる
const mem = new Map(), day = (c) => c, night = (c) => { let o = mem.get(c); if (!o) { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); mem.set(c, (o = `rgb(${Math.round(r * 0.36 + 6)},${Math.round(g * 0.43 + 7)},${Math.round(b * 0.38 + 38 + (r > g && r - b < 80 ? Math.max(0, g - b) * 0.7 : 0))})`)); } return o; }, tone = (n) => (n ? night : day);
const cloud = (x, a, b, s, n) => { const l = [[-18, 4, 9.6], [-9, -3, 12.6], [7, -5, 13.6], [20, 2, 9.8], [0, 6, 12.4]], C = n ? ['#3c3a78', '#55528e', '#6a68a4'] : ['#c4d8ee', '#eef4fc', '#ffffff']; for (const [p, q, r] of l) oval(x, a + p * s, b + (q + 2.4) * s, r * s, r * 0.84 * s, C[0]); for (const [p, q, r] of l) oval(x, a + p * s, b + q * s, r * s, r * 0.82 * s, C[1]); for (const [p, q, r] of l) oval(x, a + (p - r * 0.14) * s, b + (q - r * 0.2) * s, r * 0.66 * s, r * 0.5 * s, C[2]); };
// 空: 日（月）と 雲
function heaven(x, hor, n, sx, sy, cl) {
  sky(x, hor, n ? ['#101a4c', '#1a2a66', '#2c4684', '#48689c'] : ['#3c94e2', '#6cb4ec', '#a8d8f4', '#dcf2f4']); if (n) stars(x, 70);
  if (n) { glow(x, sx, sy, 52, '255,240,190', 0.5); disc(x, sx, sy, 9, '#fdf0c0'); for (const [p, q, r] of [[-3, -2, 1.7], [3, 3, 1.4]]) disc(x, sx + p, sy + q, r, '#f0dca0'); } else { glow(x, sx, sy, 60, '255,250,214', 0.95); disc(x, sx, sy, 9, '#fffdf0'); }
  for (const [a, b, s] of cl) cloud(x, a, b, s, n);
}
// 遠くの 山なみ・草の 波
const hill = (x, hor, y, c, k, amp = 5) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, hor + 1); for (let a = 0; a <= BW; a += 4) x.lineTo(a, y + Math.sin(a * 0.021 + k) * amp + Math.sin(a * 0.05 + k * 2) * amp * 0.24); x.lineTo(BW, hor + 1); x.fill(); };
function waves(x, y0, y1, C, light) { x.fillStyle = grad(x, y0, y1, ...(light ? ['#dcecb0', '#a8d88c', '#7cc478'] : ['#a8d878', '#8ccc70', '#7cc070']).map(C)); x.fillRect(0, y0, BW, y1 - y0 + 1); for (let i = 0; i < 90; i++) { const v = rnd(i, 3.1) ** 0.7, y = y0 + 1 + v * (y1 - y0 - 1), a = rnd(i, 5.3) * BW, w = (5 + rnd(i, 7.7) * 13) * (0.5 + v); oval(x, a, y, w, 0.35 + v * 0.75, C(i % 3 ? (light ? '#6cb46c' : '#66b05c') : '#c4e498')); } }
// 遠くの 首長（左むき。s … 大きさ、d … むき）
function neckDino(x, a, y, s, C, d = 1, m = '#ffffff', pale = 0) {
  const c = C(pale ? '#8cccc0' : '#74bcae'), c2 = C(pale ? '#aadcd0' : '#9cd8c4'), P = (l) => l.map(([u, v]) => [a + u * s * d, y + v * s]);
  smooth(x, P([[-22, -52], [-28, -54], [-29, -51], [-24, -49], [-18, -47], [-11, -38], [-7, -24], [-6, -16], [4, -12], [4, -24], [-4, -30], [-9, -42], [-15, -50]]), c);
  smooth(x, P([[16, -23], [28, -23], [42, -16], [44, -15], [30, -15], [18, -12]]), c); oval(x, a + 6 * s * d, y - 18 * s, 16 * s, 11 * s, c);
  for (const u of [-6, -1, 13, 17]) poly(x, P([[u - 2.2, -14], [u + 2.6, -14], [u + 2.2, 0], [u - 2, 0]]), c);
  oval(x, a + 6 * s * d, y - 20 * s, 12 * s, 6.4 * s, c2); oval(x, a + 6.6 * s * d, y - 28 * s, 10 * s, 2.2 * s, C('#8ccc70')); void m;
}
// 草の 葉 1まい（ふち・ひかり つき）と ほ
const GR = [['#2c8c7c', '#49aa96'], ['#3a9a4c', '#66c058'], ['#46a84c', '#80cc60'], ['#268070', '#3c9c88']];
function blade(x, a, y, tx, ty, w, k, C, ink = '#184a44') { const [m, l] = GR[k & 3], bx = (a + tx) / 2 + (tx - a) * -0.18, by = (y + ty) / 2, draw = (e, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(a - w - e, y); x.quadraticCurveTo(bx - w * 0.8 - e, by, tx, ty - e * 1.6); x.quadraticCurveTo(bx + w * 0.8 + e, by, a + w + e, y); x.fill(); }; draw(0.28, C(ink)); draw(0, C(m)); x.fillStyle = C(l); x.beginPath(); x.moveTo(a - w * 0.7, y); x.quadraticCurveTo(bx - w * 0.66, by, tx, ty + 0.6); x.quadraticCurveTo(bx, by, a + w * 0.12, y); x.fill(); }
function ear(x, a, y, h, k, C, lean = 0) { const [c, l] = k ? ['#e4485c', '#f48c9c'] : ['#ef9430', '#ffc478']; const n = 7; for (let i = 0; i < n; i++) { const u = i / (n - 1), r = 1 + (1 - u) * 0.75, X = a + lean * u * h * 0.2 + Math.sin(u * 3 + a) * 0.4, Y = y - u * h; oval(x, X, Y, r * 1.12 + 0.28, r * 0.86 + 0.28, C('#6a2430')); oval(x, X, Y, r * 1.12, r * 0.86, C(c)); oval(x, X - r * 0.3, Y - r * 0.24, r * 0.5, r * 0.34, C(l)); } }
// 草の かべ: h(X) … せの 高さ
function hayWall(x, hor, h, C, n, seed, ears) {
  const L = Array.from({ length: n }, (_, i) => ({ a: (i + rnd(i, seed)) / n * (BW + 12) - 6, q: rnd(i, seed + 1), i })).sort((p, r) => p.q - r.q);
  L.forEach(({ a, q, i }) => { const H = h(a) * (1.12 - q * 0.62), t = a + (rnd(i, seed + 2) - 0.5) * H * 0.5; blade(x, a, hor + 1, t, hor - H, 1.1 + H * 0.034, i, C); if (i % ears === 0) ear(x, t * 0.6 + a * 0.4, hor - H * (0.5 + rnd(i, seed + 5) * 0.4), 7 + H * 0.16, i % (ears * 2) ? 1 : 0, C, (t - a) / H); });
}
function bloom(x, a, y, r, c, C, stem = 0, mid = '#ffd860') { if (stem) line(x, [[a, y], [a - 0.3, y + stem]], r * 0.36, C('#3c9048')); for (let i = 0; i < 5; i++) { const q = i / 5 * TAU - 1.57; oval(x, a + Math.cos(q) * r * 0.62, y + Math.sin(q) * r * 0.52, r * 0.5, r * 0.44, C(c)); } oval(x, a, y, r * 0.34, r * 0.3, C(mid)); }
function nest(x, a, y, s, C) {
  oval(x, a, y, 10.6 * s, 3.4 * s, C('#7a4a28')); for (const [u, c] of [[-4.4, '#f8f2e2'], [0, '#d4e8fa'], [4.4, '#fffaf0']]) { oval(x, a + u * s, y - 1.6 * s, 2.3 * s, 3 * s, C(c)); oval(x, a + (u - 0.6) * s, y - 2.6 * s, 0.8 * s, 1 * s, C('#ffffff')); }
  x.fillStyle = C('#b47840'); x.beginPath(); x.moveTo(a - 11 * s, y - 0.4 * s); x.quadraticCurveTo(a, y + 3.4 * s, a + 11 * s, y - 0.4 * s); x.quadraticCurveTo(a + 9 * s, y + 6 * s, a, y + 6.2 * s); x.quadraticCurveTo(a - 9 * s, y + 6 * s, a - 11 * s, y - 0.4 * s); x.fill();
  for (let i = 0; i < 13; i++) { const u = -8.6 + i * 1.44, v = 2.4 - Math.abs(u) * 0.12 + (i % 3) * 0.8, k = i % 2 ? 1 : -1; line(x, [[a + (u - 1) * s, y + (v + k * 0.6) * s], [a + (u + 1) * s, y + (v - k * 0.6) * s]], 0.6 * s, C(i % 3 ? '#7c4a24' : '#eab878')); }
}
// 岩の 柱: よこの しま
function pillar(x, a, y0, y1, w, C, cut = 0.62) {
  const W = (y) => w * (0.84 + Math.sin((y - y0) * 0.13 + a) * 0.15), S = ['#c8a880', '#a88868', '#d8bc94', '#7c6050', '#b89470', '#e0c8a0'];
  for (let y = y0; y < y1; y += 0.5) { const b = Math.floor((y - y0 + Math.sin(y * 0.3) * 0.6) / 3.4), f = ((y - y0) / 3.4) % 1, r = W(y); x.fillStyle = f < 0.14 ? C('#f4e2c0') : C(S[Math.floor(rnd(b, a) * 6)]); x.fillRect(a - r, y, r * 2, 0.7); x.fillStyle = C === night ? 'rgba(10,12,40,0.34)' : 'rgba(84,58,60,0.36)'; x.fillRect(a - r + r * 2 * cut, y, r * 2 * (1 - cut), 0.55); }
  for (let i = 0; i < 6; i++) { const u = a + (rnd(i, a) - 0.3) * w * 1.2, v = y0 + 8 + rnd(i, a + 3) * (y1 - y0 - 18); line(x, [[u, v], [u + 0.5, v + 8]], 0.35, C('#8a6a56')); }
  oval(x, a, y0 + 0.6, w * 1.03, 2.9, C('#7a5c44')); oval(x, a, y0 - 0.3, w * 1.02, 2.5, C('#58a83c')); oval(x, a - w * 0.06, y0 - 0.7, w * 0.76, 1.5, C('#90d464'));
}
const gull = (x, a, y, s, C) => { line(x, [[a - 5 * s, y - 1], [a - 2 * s, y - 1.2], [a, y + 1.2 * s], [a + 2 * s, y - 1.2], [a + 5 * s, y - 1]], 0.9 * s, C('#ffffff')); for (const d of [-1, 1]) line(x, [[a + 4.6 * s * d, y - 1], [a + 5.8 * s * d, y - 0.8]], 1 * s, C('#40587c')); };

// ───── 草の 海 ─────
function drawSea(x, hor, n) {
  const C = tone(n); heaven(x, hor, n, 204, 20, [[44, 18, 1.06], [118, 12, 0.74], [160, 32, 0.56], [237, 38, 0.86], [6, 40, 0.6]]);
  hill(x, hor, hor - 17, C('#8cc0cc'), 1.6, 1.6); hill(x, hor, hor - 15, C('#a4d0cc'), 0.4, 1.4); waves(x, hor - 13, hor, C);
  neckDino(x, 84, hor - 8, 0.52, C); neckDino(x, 157, hor - 7, 0.33, C); neckDino(x, 124, hor - 5, 0.8, C);
  hayWall(x, hor, (a) => { const d = Math.abs(a - 128) / 128; return 7 + Math.max(0, d - 0.42) ** 1.15 * 86; }, C, 190, 11, 9); glow(x, 128, hor - 8, 50, n ? '120,150,220' : '240,255,220', 0.16);
}
function seaFloor(x, hor, n) {
  const C = tone(n); x.fillStyle = grad(x, hor, BH, ...['#a8e070', '#7cc85c', '#58a848'].map(C)); x.fillRect(0, hor, BW, BH - hor); poly(x, [[122, hor], [134, hor], [222, BH], [36, BH]], C('#cdea94'));
  for (let i = 0; i < 90; i++) { const a = rnd(i, 13) * BW, y = hor + 3 + rnd(i, 15) * 60; line(x, [[a, y], [a + 0.4, y - 1.6 - rnd(i, 17) * 1.6]], 0.4, C(i % 2 ? '#b8ec84' : '#4c9040')); }
  // たおれた 草（道の 両がわから まん中へ ねる）→ 立って いる 草
  for (let k = 0; k < 15; k++) { const v = (k + 0.4) / 15, y = hor + 1 + v ** 1.25 * 64, s = 0.36 + v * 0.95; for (const d of [-1, 1]) { const E = 6 + v * 88; for (let i = 0; i < 6; i++) { const a = 128 + d * (E - i * E * 0.155 + rnd(k * 7 + i, d + 19) * 5), L = (11 + rnd(k * 5 + i, 23) * 6) * s; if (Math.abs(a - 128) < 7 + v * 13 || rnd(k * 13 + i, d + 29) < 0.16) continue; fallen(x, a, y + rnd(k + i * 3, 25) * 3 * s, a - d * L, y + (rnd(k * 3 + i, 27) - 0.3) * 4 * s, 1.5 * s, i + k, C); } } }
  for (let k = 0; k < 13; k++) { const v = k / 12, y = hor + 7 + v ** 1.2 * 66, s = 0.42 + v * 0.8; for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const a = 128 + d * (18 + v * 76 + i * (9 + v * 7) + rnd(k * 9 + i, d + 31) * 6); if (a < -14 || a > BW + 14) continue; const H = (20 + rnd(k * 3 + i, 33) * 14) * s; blade(x, a, y + 2, a + d * (3 + rnd(k + i, 35) * 9) * s * (d < 0 ? 1 : 1), y - H, 1.8 * s, Math.floor(rnd(k * 11 + i, 37) * 7) > 4 ? 0 : 1 + (i & 1), C); } }
  for (const [a, y, r, c, m] of [[104, 92, 2.3, '#f48cb4'], [154, 100, 2.6, '#ffc83c', '#e07a2c'], [84, 114, 3.4, '#f49058'], [116, 124, 3.9, '#ffffff'], [166, 130, 4.3, '#90a8f0']]) bloom(x, a, y, r, c, C, 0, m);
}
function fallen(x, a, y, tx, ty, w, k, C, P) { const [m, l, e] = P || [...GR[(k % 5 === 0) ? 0 : 1 + (k & 1)], '#1c5a48'], dx = tx - a, dy = ty - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w; poly(x, [[a - nx, y - ny], [a + dx * 0.5 - nx, y + dy * 0.5 - ny], [tx, ty], [a + dx * 0.5 + nx * 1.2, y + dy * 0.5 + ny * 1.2], [a + nx * 1.2, y + ny * 1.2]], C(e)); poly(x, [[a - nx * 0.8, y - ny * 0.8], [a + dx * 0.5 - nx * 0.8, y + dy * 0.5 - ny * 0.8], [a + dx * 0.96, y + dy * 0.96], [a + dx * 0.5 + nx * 0.8, y + dy * 0.5 + ny * 0.8], [a + nx * 0.8, y + ny * 0.8]], C(m)); poly(x, [[a - nx * 0.7, y - ny * 0.7], [a + dx * 0.5 - nx * 0.7, y + dy * 0.5 - ny * 0.7], [a + dx * 0.9, y + dy * 0.9], [a, y]], C(l)); }

// ───── 渡り鳥の 岩 ─────
function drawRock(x, hor, n) {
  const C = tone(n); heaven(x, hor, n, 84, 20, [[124, 19, 0.98], [176, 11, 0.66], [146, 45, 0.58], [44, 39, 0.86], [218, 40, 0.8]]); hill(x, hor, hor - 21, C('#94c4d0'), 1.1, 2.4); waves(x, hor - 17, hor, C, 1);
  neckDino(x, 104, hor - 11, 0.27, C, -1, 0, 1); neckDino(x, 118, hor - 11, 0.2, C, -1, 0, 1); neckDino(x, 150, hor - 10, 0.31, C, -1, 0, 1); line(x, [[176, hor - 16], [161, hor - 12], [172, hor - 7], [150, hor - 3], [156, hor + 1]], 1.3, C('#b4ecf4'));
  for (const [a, y, s] of [[96, 32, 1], [110, 25.6, 0.74], [140, 30.4, 0.9], [168, 29, 0.6], [190, 19, 0.68], [78, 45, 0.62]]) gull(x, a, y, s, C);
  pillar(x, 58, 48, hor + 1, 11, C); pillar(x, 200, 54, hor + 1, 10.6, C); pillar(x, 22, 26, hor + 1, 17.6, C); pillar(x, 237, 16, hor + 1, 20.6, C); nest(x, 24, 24, 0.94, C); nest(x, 236, 13.4, 1.14, C);
}
function rockFloor(x, hor, n) {
  const C = tone(n); x.fillStyle = grad(x, hor, BH, ...['#f4dcb4', '#dcbc8c', '#bc9468'].map(C)); x.fillRect(0, hor, BW, BH - hor); x.fillStyle = C('#fff0d0'); x.fillRect(0, hor, BW, 0.8);
  const crack = (P, w) => { line(x, P.map(([a, b]) => [a - 0.4, b + w * 1.1]), w * 0.8, C('#f8e4c0')); line(x, P, w, C('#8c6c4c')); };
  for (let r = 0; r < 9; r++) { const y = hor + 4 + (r / 9) ** 1.12 * 68, s = 0.45 + r * 0.09; for (let i = 0; i < 9; i++) { const a = i * 31 - 8 + (r % 2) * 13 + rnd(r * 9 + i, 41) * 6, q = rnd(r * 11 + i, 43); if (q < 0.2) continue; const w = q > 0.66 ? 27 : 13, d = (rnd(r * 5 + i, 45) - 0.5) * 5 * s; crack(q > 0.45 ? [[a, y], [a + w * 0.45, y + d], [a + w, y - d * 0.3]] : [[a, y], [a + w * 0.8, y + d * 0.2]], 0.8 * s + 0.2); if (q > 0.7) crack([[a + w * 0.45, y + d], [a + w * 0.45 + (rnd(i, r + 47) - 0.4) * 6, y + 9 * s + 2]], 0.7 * s + 0.2); } }
  const tuft = (a, y, s) => { for (const [d, h, k] of [[-9, 13, 0], [-5.4, 12, 1], [-2, 11, 2], [1.4, 12.4, 0], [5, 13, 1], [8.4, 11, 2]]) blade(x, a + d * s, y, a + (d * 1.6 - (d < 0 ? 1 : -1)) * s, y - h * s, 1.9 * s, k, C); };
  tuft(30, 99, 0.94); tuft(186, 93, 0.66); tuft(226, 105, 1.06); tuft(12, 133, 1.5); tuft(246, 137, 1.44);
  const plume = (a, y, L, q, c, l) => { x.save(); x.translate(a, y); x.rotate(q); oval(x, 1, 1.4, L * 0.56, L * 0.15, C === night ? 'rgba(10,14,40,0.4)' : 'rgba(110,80,60,0.4)'); oval(x, 0, 0, L * 0.56, L * 0.15, C(c)); oval(x, 0, -L * 0.04, L * 0.5, L * 0.08, C(l)); line(x, [[-L * 0.76, 0], [L * 0.5, 0]], 0.9, C('#fbecd4')); x.restore(); };
  plume(70, 118, 23, -0.52, '#4668a8', '#7c9cd4'); plume(111, 99, 15.6, 0.98, '#e46a4c', '#f89c7c'); plume(195, 122, 27, 0.44, '#e46a4c', '#f8a084');
}

// ───── 草が まるく たおれた 所 ─────
function drawNest(x, hor, n) {
  const C = tone(n); heaven(x, hor, n, 128, 14, [[48, 15, 0.86], [196, 21, 0.8], [122, 33, 0.5]]); x.fillStyle = grad(x, hor - 18, hor, C('#3a8c5c'), C('#2a7a50')); x.fillRect(0, hor - 18, BW, 19); hayWall(x, hor, (a) => { const d = Math.abs(a - 128) / 128; return 30 + d ** 2.1 * 62; }, C, 250, 51, 6); if (!n) glow(x, 128, hor - 20, 66, '255,255,214', 0.3);
  if (n) for (const [a, y] of [[7, 56], [12, 58], [9, 62], [112, 36], [146, 33], [154, 40], [166, 36], [156, 53], [159, 68], [206, 40], [72, 62], [118, 45]]) { glow(x, a, y, 5, '200,255,120', 0.7); disc(x, a, y, 0.8, '#eaffb0'); }
}
function nestFloor(x, hor, n) {
  const C = tone(n), P = [['#b8cc68', '#dcec94', '#5c7c34'], ['#a8c460', '#d0e488', '#54742f'], ['#88b868', '#b0dc90', '#3f6f3a'], ['#c4d070', '#e6f0a0', '#667c36']]; x.fillStyle = grad(x, hor, BH, ...['#dce48c', '#c0d070', '#9cb458'].map(C)); x.fillRect(0, hor, BW, BH - hor); oval(x, 130, 114, 26, 8, C('#cfc890')); x.save(); x.beginPath(); x.rect(0, hor, BW, BH - hor); x.clip();
  for (let k = 0; k < 15; k++) { const R = 152 - k * 9.6, m = Math.round(R * 0.36); for (let i = 0; i < m; i++) { const q = (i + rnd(k * 7 + i, 61) * 0.7) / m * TAU, r = R + (rnd(i, k + 63) - 0.5) * 7, a = 130 + Math.cos(q) * r, y = 112 + Math.sin(q) * r * 0.36, s = 0.62 + Math.max(0, (y - hor) / 66) * 0.8, L = 12.5 * s, t = Math.atan2(Math.cos(q) * 0.36, -Math.sin(q)) + 0.12 + (rnd(i, k + 65) - 0.5) * 0.3; if (y < hor - 2 || y > BH + 8) continue; fallen(x, a, y, a + Math.cos(t) * L, y + Math.sin(t) * L, 1.35 * s, 0, C, P[Math.floor(rnd(i, k + 67) * 4)]); } }
  x.restore(); for (const [a, y, s] of [[52, 104, 1], [206, 112, 1.3]]) { oval(x, a, y + 4.4 * s, 10.8 * s, 2.6 * s, n ? 'rgba(10,20,30,0.4)' : 'rgba(80,100,50,0.4)'); oval(x, a, y, 10 * s, 6 * s, C('#8488a0')); oval(x, a - 1.6 * s, y - 1.4 * s, 7 * s, 3.6 * s, C('#bcc4d0')); oval(x, a - 2.4 * s, y - 4 * s, 4.8 * s, 1.8 * s, C('#6cc04c')); }
  for (const [a, y, r, c, m] of [[84, 94, 2.2, '#90a8f0'], [178, 96, 2.3, '#ffffff'], [82, 128, 3.8, '#f0709c'], [166, 134, 4.2, '#ffc838', '#e07a2c']]) bloom(x, a, y, r, c, C, 0, m);
}

// ───── 首長の 背中 ─────
const EDGE = (a) => 82 + ((a - 128) / 128) ** 2 * 13; // 野原の むこうの ふち
function drawBack(x, hor, n) {
  const C = tone(n); heaven(x, hor, n, 212, 24, [[128, 18, 0.94], [160, 9, 0.52], [88, 46, 0.6], [184, 42, 0.68], [240, 50, 0.78]]);
  const mt = (a, w, h, c) => smooth(x, [[a - w, hor + 4], [a - w * 0.5, hor - h * 0.7], [a, hor - h], [a + w * 0.5, hor - h * 0.7], [a + w, hor + 4]], c); mt(20, 74, 34, C('#b4cce4')); mt(84, 50, 24, C('#b4cce4')); mt(196, 60, 28, C('#b4cce4')); mt(118, 52, 18, C('#9cc0d0')); mt(250, 44, 20, C('#9cc0d0')); mt(30, 44, 14, C('#9cc0d0'));
  waves(x, hor - 9, hor, C); neckDino(x, 145, hor - 4, 0.33, C); neckDino(x, 171, hor - 5, 0.24, C);
  neckTo(x, C);
}
// のびた 首と 顔（のせて くれて いる 首長）
function neckTo(x, C) {
  const INK = C('#10303c'), body = [[54, 24], [62, 22], [67, 32], [69, 46], [66, 60], [58, 72], [46, 84], [36, 94], [-4, 100], [-4, 86], [12, 73], [30, 62], [43, 51], [48, 42], [46, 32], [42, 25]];
  for (let i = 0; i < 13; i++) { const u = i / 12, a = 59 + Math.sin(u * 2.5) * 10 - u * u * 15, y = 21 + u * 62, k = 0.5 + u * 2.1; x.save(); x.translate(a, y); x.rotate(0.2 + u * 0.75); poly(x, [[-1.4, 1], [7.8 - u * 1.6, -3.2], [1.2, 4.8]], C('#7a2430')); poly(x, [[-1, 1], [6.4 - u * 1.4, -2.2], [1, 3.8]], C('#f08058')); x.restore(); void k; }
  smooth(x, body.map(([a, b], i) => [a + (i < 7 ? 0.8 : -0.9), b + 0.3]), INK); smooth(x, body, C('#46988c')); x.save(); x.beginPath(); body.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.clip();
  smooth(x, [[60, 20], [68, 32], [70, 46], [67, 60], [58, 74], [44, 90], [52, 90], [80, 60], [76, 20]], C('#74c0a4')); smooth(x, [[41, 22], [50, 30], [54, 42], [50, 54], [40, 64], [24, 76], [6, 90], [-8, 98], [-10, 80], [20, 62], [40, 48], [44, 40], [42, 32]], C('#f4d8b0'));
  for (let i = 0; i < 17; i++) { const u = i / 16, a = u < 0.4 ? 47 + u * 12 : 52 - (u - 0.4) * 84, y = 26 + u * 66 - (u > 0.5 ? (u - 0.5) * 8 : 0); line(x, [[a - 5 - u * 4, y - 1.5 + u * 0], [a + 1 + u * 3, y + 1.4 + u * 4]], 0.5, C('#c09870')); }
  for (const [a, b, r] of [[58, 32, 2.2], [61, 41, 2.4], [61, 49, 2.6], [58, 56, 2.8], [53, 63.6, 3], [47, 70.6, 3.2], [39, 77.6, 3.4], [30, 84, 3.2]]) oval(x, a, b, r, r * 0.78, C('#2c7080')); x.restore();
  // 頭
  const hd = [[20, 14], [26, 10], [38, 8.6], [48, 7], [56, 8], [60, 14], [58, 22], [50, 26], [38, 26], [26, 25], [21, 21], [19, 17]]; smooth(x, hd.map(([a, b]) => [40 + (a - 40) * 1.045, 17 + (b - 17) * 1.09]), INK); smooth(x, hd, C('#409486')); smooth(x, [[41, 9], [52, 8], [55, 13], [47, 16], [39, 13]], C('#6cbc9c')); smooth(x, [[20.6, 20], [30, 17], [42, 16.6], [50, 19], [50, 24], [42, 26], [30, 25.6], [22, 23]], C('#f4d8b0')); line(x, [[21.6, 20.4], [33, 21.6], [42, 19.6]], 0.6, INK); oval(x, 24, 15.6, 0.9, 0.9, INK);
  oval(x, 46, 15.4, 3.4, 2.9, INK); oval(x, 46, 15.8, 2.9, 2.3, C('#fdf6e4')); oval(x, 45.3, 15.6, 1.6, 2, C('#4a2c1c')); oval(x, 44.8, 14.9, 0.6, 0.7, C('#ffffff')); line(x, [[42.4, 13.6], [46, 12.8], [49.4, 14]], 1.3, C('#2c7a70'));
  x.lineCap = 'round'; for (const [w, c] of [[5.2, INK], [4, C('#f08058')], [1.2, C('#ffb088')]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(54, 7.4, 4, Math.PI * 0.86, Math.PI * 2.24); x.stroke(); }
}
function backFloor(x, hor, n) {
  const C = tone(n); x.fillStyle = C('#5cb0a4'); x.fillRect(0, hor, BW, 22); for (const [a, b] of [[14, 88], [240, 89], [30, 84]]) oval(x, a, b, 5, 2.6, C('#2c7080'));
  x.save(); x.beginPath(); x.rect(0, hor, 74, 24); x.clip(); neckTo(x, C); x.restore();
  x.fillStyle = grad(x, hor, BH, ...['#c0ec88', '#8cd064', '#5cac4c'].map(C)); x.beginPath(); x.moveTo(0, BH); for (let a = 0; a <= BW; a += 4) x.lineTo(a, EDGE(a)); x.lineTo(BW, BH); x.fill();
  for (let i = 0; i < 76; i++) { const a = i * 3.44 - 1 + rnd(i, 81), y = EDGE(a) + 0.8; for (const [d, h, k] of [[-1.2, 6.4, 0], [1, 8.4, 1], [2.2, 5.6, 0]]) blade(x, a + d, y, a + d * 1.7 + (rnd(i, 83) - 0.5) * 2, y - h * (0.8 + rnd(i, d + 85) * 0.5), 0.9, k, C); }
  for (const [a, y, rx, ry, c] of [[100, 97, 16, 3, '#b0e47c'], [72, 116, 21, 4.6, '#6cb854'], [168, 124, 23, 4.4, '#5cac4c'], [174, 115, 26, 4, '#a8dc78'], [176, 113, 16, 2.6, '#b8e884'], [78, 128, 16, 3, '#a0dc74'], [52, 133, 15, 3.4, '#9cd870'], [212, 132, 24, 4.4, '#9cd870'], [230, 124, 26, 4, '#90d068'], [207, 105.6, 17, 3.6, '#6cb854'], [150, 135, 19, 4.6, '#64b44e']]) oval(x, a, y, rx, ry, C(c));
  for (let i = 0; i < 80; i++) { const a = rnd(i, 87) * BW, y = 88 + rnd(i, 89) * 55; if (y < EDGE(a) + 4) continue; line(x, [[a, y], [a + (rnd(i, 91) - 0.5) * 1.6, y - 3 - rnd(i, 93) * 2]], 0.5, C(i % 3 ? '#b4ec80' : '#4c9c48')); }
  // 木・巣・花
  oval(x, 214, 94.8, 17, 4, n ? 'rgba(8,24,40,0.5)' : 'rgba(50,110,50,0.6)'); poly(x, [[210, 94], [211.4, 74], [217, 74], [219, 94]], C('#a46848')); poly(x, [[215, 94], [214.6, 74], [217, 74], [219, 94]], C('#74443a'));
  const L = [[206, 52, 8], [213, 49.6, 8.4], [223, 54, 8.4], [201, 66, 8.6], [227, 66, 8.6], [214, 68, 9.4], [213, 60, 9]]; for (const [a, b, r] of L) disc(x, a, b, r + 0.6, C('#14402c')); for (const [a, b, r] of L) disc(x, a, b, r, C('#48a048')); for (const [a, b, r, q] of [[206, 52, 5.4, 4.8], [217, 53.4, 6.4, 4.6], [211, 64, 6.8, 5], [199, 64, 4.8, 4], [226, 64, 2.6, 3]]) oval(x, a, b, r, q, C('#74c85c')); for (const [a, b] of [[211, 53], [221, 64], [205, 70], [226, 69]]) { disc(x, a, b, 1.9, C('#f0584c')); disc(x, a - 0.6, b - 0.6, 0.6, C('#ffd0c0')); }
  nest(x, 44, 100, 1.02, C); for (const [a, y, r, c, m] of [[78, 96, 2.3, '#f48cb4'], [120, 92, 2, '#ffffff'], [174, 104, 2.8, '#ffffff'], [98, 112, 3.2, '#f8b03c', '#d8702c'], [26, 128, 3.9, '#ffffff'], [64, 130, 4.2, '#98a8f4'], [150, 128, 4.2, '#f07c54'], [186, 134, 3.7, '#ffc038', '#e07a2c'], [232, 126, 4, '#f07cac']]) bloom(x, a, y, r, c, C, r * 1.9, m);
}
export function drawC15bBg(x, d, hor) { ({ c15b_sea: drawSea, c15b_rock: drawRock, c15b_nest: drawNest, c15b_back: drawBack })[d.deco](x, hor, !!d.night); }
export function drawC15bFloorBg(x, d, hor) { ({ c15b_sea: seaFloor, c15b_rock: rockFloor, c15b_nest: nestFloor, c15b_back: backFloor })[d.deco](x, hor, !!d.night); }
