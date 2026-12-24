// 第150回 第5部 第1章 第1幕「大きな足跡」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）
// ・c15a_beach … はじまりの 海岸: 遠い 海と 首長の かげ・火の 山・くるりと 巻いた ヤシ。砂に 大きな 足あと（水たまり）
// ・c15a_grass … 草の 海: 丘の 上の 首長たち・かさの 木・背より 高い 草。まん中に ふみ分け道
// ・c15a_shell … 貝がらの どうくつ: うずの 奥に 空が 見える・真珠の 明かり・さんご
//   どれも 夜（'…_night'）が ある
import { rnd, disc, oval, poly, box, grad, glow } from './c14a-bg.js';
const BW = 256, BH = 144, TAU = Math.PI * 2;
export const C15A_BG = {
  c15a_beach: { hi: 3, sky: ['#3ca4e4', '#74c8f0', '#b4e6f6', '#eefaf4'], far: '#8cc4d4', near: '#4a9cb4', ground: ['#ecd8ac', '#d2b888'], deco: 'c15a_beach' },
  c15a_grass: { hi: 3, sky: ['#3ca4e4', '#74c8f0', '#bce8f0', '#f0fae4'], far: '#a4dcc4', near: '#5cb06c', ground: ['#8cd05c', '#4c9c48'], deco: 'c15a_grass' },
  c15a_shell: { hi: 3, sky: ['#dcc4e0', '#ecd0d8', '#f4dcd8', '#f8e8e0'], far: '#d0b4d4', near: '#b898c0', ground: ['#f8ece0', '#d8b8c4'], deco: 'c15a_shell' },
};
export const C15A_DECOS = new Set(Object.keys(C15A_BG));
const line = (x, pts, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
const smooth = (x, pts, c) => { x.fillStyle = c; x.beginPath(); const n = pts.length; x.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2); pts.forEach((p, i) => { const q = pts[(i + 1) % n]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); x.closePath(); x.fill(); };
const bend = (x, a, b, c, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(...b, ...c); x.stroke(); };
const sky = (x, hor, c) => { x.fillStyle = grad(x, 0, hor, ...c); x.fillRect(0, 0, BW, hor + 1); };
const stars = (x, y1 = 56) => { for (let i = 0; i < 60; i++) disc(x, rnd(i, 1.7) * BW, rnd(i, 2.9) * y1, 0.25 + rnd(i, 4.1) * 0.5, `rgba(255,255,255,${0.5 + rnd(i, 5) * 0.5})`); };
const moon = (x, a, b) => { glow(x, a, b, 40, '220,230,255', 0.5); disc(x, a, b, 8.6, '#f4f6ff'); for (const [p, q, r] of [[-3, -3, 1.8], [3, 2, 2.1], [0, 5, 1.1]]) disc(x, a + p, b + q, r, '#d8def4'); };
const sun = (x, a, b) => { glow(x, a, b, 46, '255,250,210', 0.85); disc(x, a, b, 7.2, '#fffbe4'); };
const cloud = (x, a, b, s, n) => { const C = n ? ['#4c5c94', '#6474ac', '#8090c4'] : ['#c4e2f2', '#eef8fc', '#ffffff']; const l = [[-18, 2, 8], [-8, -3, 11], [5, -5, 12], [16, 1, 9], [24, 4, 5]]; for (const [p, q, r] of l) oval(x, a + p * s, b + (q + 2) * s, r * s, r * 0.72 * s, C[0]); for (const [p, q, r] of l) oval(x, a + p * s, b + q * s, r * s, r * 0.7 * s, C[1]); for (const [p, q, r] of l) oval(x, a + (p - 1) * s, b + (q - 2) * s, r * 0.72 * s, r * 0.42 * s, C[2]); };
// 首長の かげ絵（左むき。原点 … 足もと）
function longneck(x, a, b, s, c, dk, moss, eye) {
  const P = (l) => l.map(([p, q]) => [a + p * s, b + q * s]); for (const p of [-9, 13]) poly(x, P([[p, -12], [p + 5, -12], [p + 4.6, 0], [p + 0.6, 0]]), dk);
  smooth(x, P([[-20, -20], [-26, -30], [-34, -40], [-42, -46], [-51, -47], [-55, -45], [-54, -42.6], [-45, -41.6], [-38, -34], [-31, -22], [-22, -10], [-8, -6], [10, -6], [22, -10], [36, -12], [54, -13], [38, -17], [24, -21], [10, -25], [-6, -25]]), c);
  for (const p of [-15, 7]) poly(x, P([[p, -13], [p + 7, -13], [p + 6, 0], [p + 0.6, 0]]), c); if (moss) smooth(x, P([[-10, -23.4], [-4, -27], [6, -27], [12, -23], [6, -22], [-4, -22]]), moss); if (eye) disc(x, a - 48.6 * s, b - 45 * s, 0.7 * s, eye);
}
// ───── 海岸 ─────
function palm(x, a, b, d, n) { // d … かたむき
  const T = n ? ['#4a4258', '#625872'] : ['#9c7448', '#c49a64'], L = n ? ['#1c4a54', '#2c6a64', '#4a8a78'] : ['#2c7c54', '#3fa05e', '#7ccc78'], tx = a + d * 14, ty = b - 48;
  x.lineCap = 'butt'; for (const [w, c, o] of [[6.4, T[0], 0], [3, T[1], -1]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(a + o, b); x.quadraticCurveTo(a + d * 2 + o, b - 28, tx + o, ty); x.stroke(); } for (let i = 1; i < 8; i++) { const u = i / 8, X = (1 - u) ** 2 * a + 2 * (1 - u) * u * (a + d * 2) + u * u * tx; line(x, [[X - 3, b - u * (b - ty) * (0.9 + u * 0.1)], [X + 3, b - u * (b - ty) * (0.9 + u * 0.1) - 0.8]], 0.7, T[0]); }
  for (const [p, q, h] of [[-1, 30, 10], [1, 30, 10], [-1, 26, -3], [1, 26, -3], [-1, 14, -14], [1, 16, -14]]) { // 先が くるりと 巻く 葉
    const e = [tx + p * q, ty + h], m = [tx + p * q * 0.62, ty - 16 + h * 0.36]; for (const [w, c, o] of [[5.6, L[0], 0.8], [3.8, L[1], 0]]) bend(x, [tx, ty + o], [m[0], m[1] + o], [e[0], e[1] + o], w, c); bend(x, [tx, ty - 1], [m[0], m[1] - 1], [e[0], e[1] - 1], 0.7, L[2]); x.strokeStyle = L[1]; x.lineWidth = 1.8; x.beginPath(); x.arc(e[0] - p * 1.6, e[1] + 1.8, 2.6, p > 0 ? -1.2 : -1.94, p > 0 ? 3 : 0.1, false); x.stroke();
    for (let i = 2; i < 9; i++) { const u = i / 9, X = (1 - u) ** 2 * tx + 2 * (1 - u) * u * m[0] + u * u * e[0], Y = (1 - u) ** 2 * ty + 2 * (1 - u) * u * m[1] + u * u * e[1]; line(x, [[X, Y], [X + p * 1.4, Y + 3.4]], 0.7, L[0]); }
  }
  for (const [p, q] of [[-2.6, 2], [2.2, 2.4], [-0.2, 4.4]]) disc(x, tx + p, ty + q, 2.7, n ? '#8a5a78' : '#f49080');
}
function drawBeach(x, hor, n) {
  sky(x, hor, n ? ['#101a48', '#1c2c66', '#34508a', '#5c7cac'] : ['#38a0e4', '#6cc4f0', '#a8e0f4', '#e4f8f4']); if (n) { stars(x); moon(x, 40, 17); } else sun(x, 40, 17); cloud(x, 106, 24, 1.05, n); cloud(x, 178, 37, 0.76, n); cloud(x, 14, 44, 0.6, n);
  const F = n ? ['#3c5484', '#2f4674', '#28406c'] : ['#a8d4dc', '#8cc0cc', '#6cacbc']; smooth(x, [[-10, hor], [-6, hor - 12], [30, hor - 18], [70, hor - 13], [110, hor - 10], [150, hor - 13], [196, hor - 10], [262, hor - 16], [262, hor]], F[0]); poly(x, [[196, hor - 6], [214, hor - 34], [219, hor - 35], [224, hor - 34], [243, hor - 6]], F[1]); poly(x, [[214, hor - 34], [219, hor - 35], [221, hor - 34], [212, hor - 6], [196, hor - 6]], n ? '#48608e' : '#a0ccd6');
  longneck(x, 86, hor - 6, 0.62, F[2], F[1], null); longneck(x, 118, hor - 6.4, 0.26, F[2], F[1], null);
  x.fillStyle = grad(x, hor - 8, hor + 1, n ? '#1c3c70' : '#2484bc', n ? '#285488' : '#3ca4cc'); x.fillRect(0, hor - 8, BW, 9); for (let i = 0; i < 16; i++) box(x, rnd(i, 2.3) * BW, hor - 7 + rnd(i, 3.1) * 6, 6 + rnd(i, 4.7) * 12, 0.6, n ? 'rgba(170,200,250,0.4)' : 'rgba(255,255,255,0.6)'); if (n) for (let i = 0; i < 6; i++) box(x, 40 - (3 + i) * 0.9, hor - 7 + i * 1.3, 6 + i * 1.8, 0.7, 'rgba(240,244,255,0.75)');
  for (const [a, w] of [[20, 28], [236, 30]]) { oval(x, a, hor + 0.6, w, 4.6, n ? '#6a6c90' : '#fbf0d2'); oval(x, a, hor + 1.6, w, 3.6, n ? '#54587c' : '#e8d4a4'); } palm(x, 13, hor + 1, 0.8, n); palm(x, 248, hor + 1, -1, n);
}
function beachFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, hor + 14, n ? '#2c6a98' : '#6cdcd4', n ? '#3c80a8' : '#a4f0e4'); x.fillRect(0, hor, BW, 15); for (let i = 0; i < 12; i++) box(x, rnd(i, 6.3) * BW, hor + 1 + rnd(i, 7.1) * 6, 6 + rnd(i, 8.7) * 12, 0.6, n ? 'rgba(190,220,250,0.4)' : 'rgba(255,255,255,0.65)');
  const e = (k, a) => Array.from({ length: 17 }, (_, i) => [i * 16, hor + k + Math.sin(i * 0.9 + a) * 1.7]); x.fillStyle = n ? '#c4d4ec' : '#ffffff'; x.beginPath(); x.moveTo(0, BH); for (const [a, b] of e(9.6, 0.4)) x.lineTo(a, b); x.lineTo(BW, BH); x.fill(); x.fillStyle = n ? '#5c5c80' : '#d8c294'; x.beginPath(); x.moveTo(0, BH); for (const [a, b] of e(11.6, 0.5)) x.lineTo(a, b); x.lineTo(BW, BH); x.fill();
  x.fillStyle = grad(x, hor + 14, BH, n ? '#74749a' : '#f0dfb6', n ? '#56567c' : '#dcc498'); x.beginPath(); x.moveTo(0, BH); for (const [a, b] of e(15.4, 1.1)) x.lineTo(a, b); x.lineTo(BW, BH); x.fill();
  for (let i = 0; i < 26; i++) { const y = hor + 20 + rnd(i, 3.7) * (BH - hor - 22); box(x, rnd(i, 2.1) * BW, y, 8 + (y - hor) * 0.16, 0.6, n ? 'rgba(200,200,236,0.25)' : i % 3 ? 'rgba(200,168,112,0.36)' : 'rgba(255,252,236,0.8)'); }
  // 大きな 足あと（水たまり）
  for (const [a, y, s] of [[52, hor + 17, 0.74], [201, hor + 31, 1.24]]) { const P = (k, q) => [[-20, -10], [-13, -8], [-7, -4], [-5, -13], [0, -17], [5, -13], [7, -4], [13, -8], [20, -10], [15, 0], [9, 7], [0, 11], [-9, 7], [-15, 0]].map(([p, r]) => [a + p * s * k, y + (r * 0.74 + q) * s]); smooth(x, P(1.16, 1), n ? '#8a8ab0' : '#fff8e4'); smooth(x, P(1.1, 0), n ? '#48486a' : '#b08e5c'); smooth(x, P(0.94, 0.8), n ? '#28588a' : '#2c9cbc'); smooth(x, P(0.7, 1.6), n ? '#3470a0' : '#48b8cc'); for (const [p, r, w] of [[-7, 0, 6], [2, -4, 5], [0, 4, 7]]) box(x, a + p * s, y + r * s, w * s, 0.8 * s, n ? 'rgba(210,230,255,0.6)' : 'rgba(255,255,255,0.85)'); }
  // 貝がら
  for (const [a, y, s, c] of [[16, 128, 1, '#f0bc58'], [99, 134, 1.3, '#f48c84'], [240, 136, 1.1, '#f48c84']]) { oval(x, a + 1, y + 1, 6 * s, 1.8 * s, 'rgba(90,70,50,0.28)'); const C = n ? '#8a6a94' : c; for (let i = 0; i < 7; i++) { const q = Math.PI * (1.1 + i * 0.133); line(x, [[a, y], [a + Math.cos(q) * 5.6 * s, y + Math.sin(q) * 5.4 * s]], 1.3 * s, C); } }
}
// ───── 草の 海 ─────
const blade = (x, a, b, h, l, w, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(a - w, b); x.quadraticCurveTo(a - w * 0.7 + l * 0.24, b - h * 0.6, a + l, b - h); x.quadraticCurveTo(a + w * 0.9 + l * 0.3, b - h * 0.5, a + w, b); x.fill(); };
const cap = (x, a, b, s, n) => { const C = n ? ['#1c4458', '#28606a', '#54406c'] : ['#2f8060', '#4cac6c', '#8c5a94']; bend(x, [a + 1 * s, b], [a - 2 * s, b - 20 * s], [a, b - 38 * s], 2 * s, C[2]); for (const [y, w, h, c] of [[-31, 12, 5, C[0]], [-37, 15, 6, C[1]]]) { x.fillStyle = c; x.beginPath(); x.ellipse(a, b + y * s, w * s, h * s, 0, Math.PI, TAU); x.fill(); oval(x, a, b + y * s, w * s, 1.4 * s, c); } };
const spike = (x, a, b, h, c) => { for (let i = 0; i < 6; i++) oval(x, a, b - i * h / 6, 1.7 - Math.abs(i - 2) * 0.16, h / 9, c); };
function drawGrass(x, hor, n) {
  sky(x, hor, n ? ['#101a48', '#1c2c66', '#34508a', '#5c7cac'] : ['#38a0e4', '#6cc4f0', '#b0e4f0', '#e8f8e8']); if (n) { stars(x); moon(x, 214, 18); } else glow(x, 208, 14, 60, '255,250,214', 0.9); cloud(x, 60, 22, 0.98, n); cloud(x, 150, 15, 0.74, n); cloud(x, 224, 36, 0.7, n);
  const F = n ? ['#345478', '#2c4c6c', '#2a5870', '#1f4458'] : ['#b8e4d4', '#9cd4bc', '#5cb0a0', '#4a9c90']; smooth(x, [[-10, hor], [-8, hor - 26], [30, hor - 34], [80, hor - 24], [130, hor - 18], [190, hor - 30], [262, hor - 34], [262, hor]], F[0]); longneck(x, 62, hor - 14, 0.5, n ? '#3c6480' : '#8cccb8', n ? '#345874' : '#7cbcaa', null);
  smooth(x, [[-10, hor], [-8, hor - 12], [40, hor - 14], [100, hor - 11], [160, hor - 13], [210, hor - 12], [262, hor - 16], [262, hor]], F[1]); longneck(x, 163, hor - 12, 0.84, F[2], F[3], n ? '#3c7068' : '#7ccc84', n ? null : '#24504c'); longneck(x, 206, hor - 12, 0.38, F[2], F[3], null);
  cap(x, 104, hor - 10, 0.56, n); cap(x, 27, hor - 4, 1.02, n); cap(x, 236, hor - 3, 1.34, n);
  const G = n ? ['#1c4c50', '#285e54', '#347060'] : ['#4aa060', '#62b862', '#84d06c']; for (let i = 0; i < 90; i++) blade(x, i * 2.9 - 2, hor + 1, 7 + rnd(i, 3) * 8, (rnd(i, 4) - 0.5) * 6, 1.3, G[i % 3]);
}
function grassFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, n ? '#3c7a5c' : '#90d45c', n ? '#24544c' : '#4c9c48'); x.fillRect(0, hor, BW, BH - hor); poly(x, [[116, hor], [142, hor], [190, BH], [68, BH]], n ? '#6c6884' : '#dcbc84'); poly(x, [[121, hor], [138, hor], [178, BH], [82, BH]], n ? '#7c7894' : '#ecd09c'); for (let i = 0; i < 18; i++) { const y = hor + 4 + rnd(i, 3.7) * (BH - hor - 6), w = (y - hor) / (BH - hor); oval(x, 129 + (rnd(i, 2.1) - 0.5) * (18 + w * 78), y, 1.2 + w * 2.6, 0.5 + w * 0.7, n ? 'rgba(60,56,84,0.4)' : 'rgba(176,136,80,0.5)'); }
  const G = n ? ['#2c6a54', '#4a8a68'] : ['#6cbc4c', '#b4e478']; for (let i = 0; i < 40; i++) { const y = hor + 5 + rnd(i, 13) * (BH - hor - 8), X = rnd(i, 14) * BW, w = (y - hor) / (BH - hor); if (Math.abs(X - 129) < 16 + w * 56) continue; blade(x, X, y, 3 + w * 4, 1.4, 0.7, G[i % 2]); blade(x, X + 1.4, y, 3 + w * 3, 3, 0.6, G[(i + 1) % 2]); }
  for (const [a, y, s, c] of [[34, 119, 1, '#ffffff'], [61, 125, 1.1, '#ffffff'], [96, 92, 0.8, '#ff98c0'], [215, 133, 1.3, '#ff88b4'], [26, 121, 0.7, '#ff98c0']]) { for (let i = 0; i < 5; i++) { const q = i / 5 * TAU; disc(x, a + Math.cos(q) * 1.7 * s, y + Math.sin(q) * 1.5 * s, 1.2 * s, n ? '#8a84b4' : c); } disc(x, a, y, 0.9 * s, '#ffd860'); }
  // 手前の 高い 草
  const T = n ? ['#143c48', '#1f5450', '#2c6a58'] : ['#1f6a58', '#2f8a5c', '#54b062']; for (const [x0, x1, b, h, k] of [[-6, 54, hor + 32, 52, 34], [216, 262, hor + 34, 58, 30]]) { for (let i = 0; i < k; i++) blade(x, x0 + (i * 7.7 % (x1 - x0)), b + (i % 4) * 2, h * (0.6 + rnd(i, 21) * 0.5), (rnd(i, 22) - 0.5) * 16, 2.1, T[i % 3]); } for (const [x0, x1, s] of [[-8, 24, 1], [238, 264, 1]]) for (let i = 0; i < 9; i++) blade(x, x0 + (i * 6.3 % (x1 - x0)), BH + 4, (44 + rnd(i, 25) * 34) * s, (rnd(i, 26) - 0.5) * 20, 3, T[(i + 1) % 3]);
  for (const [a, y, c] of [[6, hor - 18, '#f4ac3c'], [9, hor - 16, '#f4ac3c'], [38, hor - 16, '#f4ac3c'], [253, hor - 14, '#f06488']]) spike(x, a, y, 12, n ? '#8a6a84' : c);
}
// ───── 貝がらの どうくつ ─────
function drawShell(x, hor, n) {
  const C = n ? ['#4c4278', '#5a4a80', '#443c70', '#54467a', '#4a4076', '#645488', '#50467e'] : ['#e0cce8', '#f0d4d8', '#dcc8ec', '#f0dcd8', '#e4d0e8', '#f4e0d8', '#f0e0e4'], E = n ? '#2f2a58' : '#b89cc4', Hi = n ? 'rgba(170,160,230,0.4)' : 'rgba(255,255,255,0.8)', cx = 126, cy = 34;
  x.fillStyle = C[0]; x.fillRect(0, 0, BW, hor + 1); x.save(); x.beginPath(); x.rect(0, 0, BW, hor + 1); x.clip();
  [[128, 92], [96, 66], [63, 48], [42, 34], [33, 27], [24, 20], [16.6, 13]].forEach(([a, b], i) => { const q = cx + (i % 2 ? 2 : -2) * (i < 4 ? 1 : 0.3), y = cy - 3 + i * 0.5; oval(x, q + 1, y + 1.8, a, b, E); oval(x, q, y, a, b, C[i]); x.strokeStyle = Hi; x.lineWidth = 1.5 - i * 0.14; x.beginPath(); x.ellipse(q, y, a * 0.965, b * 0.955, 0, Math.PI * 0.94, Math.PI * 1.36); x.stroke();
    x.strokeStyle = n ? 'rgba(130,120,190,0.35)' : 'rgba(255,255,255,0.55)'; x.lineWidth = 0.6; for (let k = 0; k < 22; k++) { const u = k / 22 * TAU + i * 0.4, r0 = 0.74 + rnd(k, i + 3) * 0.1; x.beginPath(); x.moveTo(q + Math.cos(u) * a * r0, y + Math.sin(u) * b * r0); x.lineTo(q + Math.cos(u + 0.06) * a * (r0 + 0.14), y + Math.sin(u + 0.06) * b * (r0 + 0.14)); x.stroke(); } });
  // おくの 空と 光
  oval(x, cx, cy - 2, 10.4, 7.6, n ? '#2c4a94' : '#a8dcf8'); if (n) for (const [p, q] of [[-5, -4], [2, -5], [5, -1], [6, 1], [-2, 0], [3, 2]]) disc(x, cx + p, cy - 2 + q, 0.55, '#ffffff'); else smooth(x, [[-8, 2], [-6, -1], [-1, -3], [4, -1.6], [8, 1], [6, 5], [-6, 5]].map(([p, q]) => [cx + p, cy + q]), '#ffffff');
  x.globalCompositeOperation = n ? 'lighter' : 'source-over'; const g = x.createLinearGradient(0, cy, 0, hor + 6); g.addColorStop(0, n ? 'rgba(90,110,230,0.55)' : 'rgba(255,252,240,0.85)'); g.addColorStop(1, n ? 'rgba(90,110,230,0.04)' : 'rgba(255,250,240,0.12)'); poly(x, [[cx - 7, cy + 2], [cx + 7, cy + 2], [cx + 42, hor + 2], [cx - 36, hor + 2]], g); x.globalCompositeOperation = 'source-over';
  // 真珠の 明かり
  for (const [a, b, s] of [[72, 21, 0.7], [186, 17, 0.66], [38, 48, 1.06], [218, 45, 1.26]]) { glow(x, a, b, 20 * s, n ? '236,214,255' : '255,250,255', n ? 0.75 : 0.6); smooth(x, [[-7, 2.6], [-3, 4], [3, 4], [7, 2.6], [5.6, 7.4], [0, 9.6], [-5.6, 7.4]].map(([p, q]) => [a + p * s, b + q * s]), n ? '#6c5a9c' : '#ac90c8'); disc(x, a, b, 4.9 * s, n ? '#d8ccf0' : '#f4e8f4'); disc(x, a - 0.6 * s, b - 0.8 * s, 3.9 * s, n ? '#f0e4fa' : '#ffffff'); }
  // さんご
  const co = (a, s, c, h) => { const T = [[0, 0, -2, -22], [-1, -7, -9, -15], [-9, -15, -11, -22], [-1, -11, 7, -17], [7, -17, 8, -25], [-6, -2, -12, -8], [5, -2, 11, -9], [11, -9, 13, -15]]; for (const [p, q, P, Q] of T) line(x, [[a + p * s, hor + 1 + q * s], [a + P * s, hor + 1 + Q * s]], 3.4 * s, c); for (const [, , P, Q] of T) disc(x, a + P * s, hor + 1 + Q * s, 2 * s, h); }; co(13, 1, n ? '#8c4c78' : '#ee8478', n ? '#a4608c' : '#f8a494'); co(64, 0.56, n ? '#5c5498' : '#f4b474', n ? '#746cb0' : '#ffcc94'); co(242, 1, n ? '#5a5094' : '#b490d8', n ? '#7064a8' : '#ccb0ec'); x.restore();
}
function shellFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, n ? '#54487c' : '#f6e8dc', n ? '#3c3468' : '#d4b0c0'); x.fillRect(0, hor, BW, BH - hor); box(x, 0, hor - 0.6, BW, 1.6, n ? '#6a5c94' : '#c8a8b4'); x.save(); x.beginPath(); x.rect(0, hor, BW, BH - hor); x.clip();
  [[44, 10], [62, 17], [84, 25], [110, 34], [140, 45], [176, 60]].forEach(([a, b], i) => { x.lineWidth = 1.6 + i * 0.7; x.strokeStyle = n ? '#352e5e' : '#c8a0b4'; x.beginPath(); x.ellipse(128, hor - 3, a, b, 0, 0, Math.PI); x.stroke(); x.lineWidth = 0.8 + i * 0.36; x.strokeStyle = n ? '#7c70b4' : '#fff8f2'; x.beginPath(); x.ellipse(128, hor - 1.2 + i * 0.3, a, b, 0, 0.05, Math.PI - 0.05); x.stroke(); });
  glow(x, 126, hor, 50, n ? '110,120,230' : '255,252,240', n ? 0.5 : 0.7); for (const [a, y, r, c] of [[64, 108, 26, n ? '90,140,210' : '176,232,240'], [206, 104, 22, n ? '150,110,200' : '255,204,224'], [140, 138, 34, n ? '110,100,200' : '255,240,200']]) { x.save(); x.translate(a, y); x.scale(1, 0.34); glow(x, 0, 0, r, c, 0.5); x.restore(); }
  for (const [a, y, s] of [[34, 122, 1], [214, 126, 1.2], [92, 97, 0.5]]) { oval(x, a + 1, y + 2.6 * s, 7.4 * s, 1.9 * s, 'rgba(60,40,70,0.28)'); const c = n ? ['#5c4c84', '#7c6aa4', '#9c8cc0'] : ['#c8806c', '#e8a88c', '#fcd0b4']; smooth(x, [[-6, -1], [-3, -4.4], [2, -4], [8, 1.6], [3, 2.6], [-4, 2.6]].map(([p, q]) => [a + p * s, y + q * s]), c[1]); for (const p of [-2, 1.6, 4.4]) line(x, [[a + p * s, y - (3.4 - Math.abs(p) * 0.3) * s], [a + (p + 0.6) * s, y + 2 * s]], 0.8 * s, c[0]); oval(x, a - 4 * s, y + 0.4 * s, 2 * s, 2.5 * s, c[2]); oval(x, a - 4.2 * s, y + 0.6 * s, 1.1 * s, 1.6 * s, c[0]); } x.restore();
}
export function drawC15aBg(x, d, hor) { ({ c15a_beach: drawBeach, c15a_grass: drawGrass, c15a_shell: drawShell })[d.deco](x, hor, !!d.night); }
export function drawC15aFloorBg(x, d, hor) { ({ c15a_beach: beachFloor, c15a_grass: grassFloor, c15a_shell: shellFloor })[d.deco](x, hor, !!d.night); }
