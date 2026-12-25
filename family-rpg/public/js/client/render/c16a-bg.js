// 第156回 第5部 第2章 第1幕「湯けむりの谷」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）
// ・c16a_valley … 左が 夏・右が 冬。正面に 大きな 火の 山（左）と 氷の 山（右）… 形は 第1章の 丘の 絵（c15d-bg.js の peaks）と おなじで、近くて 大きい。2つの 川が まん中で まざって 湯気（夜は 月と 星）
// ・c16a_cave … 湯気の 洞くつ: 左は 赤い 岩と 赤い 水しょう・右は 青い 岩と 氷の 水しょう・湯だまりと 湯気（夜は 少し 暗く、水しょうが 光る）
//   赤い がわの 湯気は ほのおの 形・青い がわは 雪の 結しょうの 形（色だけで 見分けない）
import { white17 } from '../../shared/maps/c17b-names.js';
import { paleCopy } from './c17c-pale.js'; // 第159回: 白い 空の 間は、遠くの 山も 紙の 色
import { rnd, disc, oval, poly, box, grad, glow } from './c14a-bg.js';
import { line, smooth, sky, stars, moon, puff } from './c15d-bg-kit.js';
import { peaks } from './c15d-bg.js';
const BW = 256, BH = 144, TAU = Math.PI * 2;
export const C16A_BG = {
  c16a_valley: { hi: 3, sky: ['#74bce8', '#a8d8f0', '#d8eef4', '#f0f4ee'], far: '#a8b8c8', near: '#7cb45c', ground: ['#a4d878', '#5cac58'], deco: 'c16a_valley' },
  c16a_cave: { hi: 3, sky: ['#4c3c50', '#6c5460', '#94787c', '#b8a098'], far: '#7c6068', near: '#4c3a4c', ground: ['#dcc8b4', '#a08c84'], deco: 'c16a_cave' },
};
export const C16A_DECOS = new Set(Object.keys(C16A_BG));
const half = (x, right, fn) => { x.save(); x.beginPath(); x.rect(right ? BW / 2 : -20, -20, BW / 2 + 20, BH + 40); x.clip(); fn(); x.restore(); };
const steam = (x, l, a) => { for (const [X, Y, r, w = 1] of l) { glow(x, X, Y, r * 1.2, '255,255,255', a); oval(x, X - r * 0.1, Y, r * 0.6 * w, r * 0.42, `rgba(255,255,255,${a * 0.35})`); } };
const flame = (x, a, y, s, c, k) => smooth(x, [[a, y], [a - 4 * s, y - 4 * s], [a - 3 * s, y - 9 * s], [a - 0.4 * s, y - 15 * s], [a + 1 * s, y - 10 * s], [a + 3.6 * s, y - 7 * s], [a + 3 * s, y - 2 * s]], `rgba(${c},${k})`);
const flake = (x, a, y, r, c) => { for (let i = 0; i < 3; i++) { const q = i / 3 * Math.PI + 0.5, u = Math.cos(q), v = Math.sin(q); line(x, [[a - u * r, y - v * r], [a + u * r, y + v * r]], r * 0.2, c); for (const d of [-1, 1]) for (const e of [-0.6, 0.6]) line(x, [[a + u * r * 0.55 * d, y + v * r * 0.55 * d], [a + Math.cos(q + e) * r * 0.86 * d, y + Math.sin(q + e) * r * 0.86 * d]], r * 0.14, c); } };
const tree = (x, a, y, s, G, W, snow) => {
  line(x, [[a, y], [a + 0.4 * s, y - 14 * s]], 3.4 * s, W[0]); line(x, [[a - 0.6 * s, y], [a - 0.2 * s, y - 14 * s]], 1.6 * s, W[1]);
  const l = [[a - 8 * s, y - 17 * s, 7 * s], [a + 8 * s, y - 17 * s, 7 * s], [a, y - 20 * s, 8 * s], [a - 4 * s, y - 26 * s, 6.6 * s], [a + 5 * s, y - 26 * s, 6.6 * s], [a, y - 31 * s, 5.6 * s]]; puff(x, l, G);
  if (snow) for (const [p, q, r] of l.slice(2)) { oval(x, p, q - r * 0.45, r * 0.86, r * 0.42, snow[1]); oval(x, p - r * 0.1, q - r * 0.56, r * 0.76, r * 0.34, snow[0]); }
  else for (const [p, q] of [[-9, -15], [7, -18], [-2, -21], [4, -28], [-5, -27], [11, -14]]) { disc(x, a + p * s, y + q * s, 1.5 * s, '#d8542c'); disc(x, a + (p - 0.4) * s, y + (q - 0.4) * s, 0.8 * s, '#ffb070'); }
};
const pine = (x, a, y, s, G, snow) => { box(x, a - 1 * s, y - 5 * s, 2 * s, 5 * s, '#4c4258'); for (let i = 0; i < 4; i++) { const w = (9 - i * 1.9) * s, b = y - (4 + i * 6) * s, t = b - 9 * s; poly(x, [[a - w, b], [a, t], [a + w, b]], G[0]); poly(x, [[a - w, b], [a, t], [a + w * 0.1, b]], G[1]); smooth(x, [[a - w * 0.62, b - 3.4 * s], [a, t - 0.6 * s], [a + w * 0.62, b - 3.4 * s], [a + w * 0.3, b - 2.4 * s], [a, b - 3.8 * s], [a - w * 0.3, b - 2.2 * s]], snow[0]); } };
const MT = (n) => n ? { smoke: (i) => `rgba(${170 - i * 10},${104},${124},${0.5 - i * 0.05})`, fire: ['#4c3454', '#3a2848'], lava: ['#d8482c', '#ffc868'], ice: ['#6c94c8', '#5478ac', '#d8ecff'] } : { smoke: (i) => `rgba(255,246,240,${0.82 - i * 0.07})`, fire: ['#a87468', '#8c5c58'], lava: ['#e8683c', '#ffc87c'], ice: ['#a4c8ec', '#84acd8', '#ffffff'] };

// ───── 谷 ─────
function backdrop(x, hor, n) {
  sky(x, hor, n ? ['#0e1440', '#1c2660', '#343e7c', '#565c94'] : ['#5cace4', '#98d0f0', '#d4ecf6', '#f4f6ee']);
  if (n) { stars(x, 54); moon(x, 128, 15); }
  else { glow(x, 26, 14, 70, '255,240,170', 0.8); const v = x.createLinearGradient(96, 0, 190, 0); v.addColorStop(0, 'rgba(196,214,236,0)'); v.addColorStop(1, 'rgba(196,214,236,0.4)'); x.fillStyle = v; x.fillRect(0, 0, BW, hor); glow(x, 128, 30, 40, '230,240,246', 0.5); for (const [a, b, w] of [[24, 30, 18], [118, 12, 18], [226, 18, 22], [250, 32, 16]]) { oval(x, a, b, w, 3.4, 'rgba(255,255,255,0.8)'); oval(x, a - w * 0.25, b - 2.6, w * 0.5, 3, 'rgba(255,255,255,0.9)'); } }
  // 火の 山と 氷の 山（丘の 絵と おなじ 形。左右へ すこし はなす）
  const s = 1.22; const no = 'rgba(0,0,0,0)', C = MT(n); if (n) { glow(x, 70, hor - 60, 50, '255,120,60', 0.6); glow(x, 188, hor - 62, 50, '150,220,255', 0.45); }
  peaks(x, hor - 7, { ...C, ice: [no, no, no] }, s, 100, false); peaks(x, hor - 7, { ...C, smoke: () => no, fire: [no, no], lava: [no, no] }, s, 156, false);
}
function drawValley(x, hor, n) {
  backdrop(x, hor, n);
  // 山の すそ: 左は みどりの 丘・右は 雪の 丘。まん中で とけ合う
  const GL = n ? ['#1e4c50', '#2a6460', '#3a7c6c'] : ['#5cac5c', '#84c868', '#b4e484'], SN = n ? ['#5c74ac', '#7c94c8', '#a4bce4'] : ['#a8c4e4', '#d4e4f4', '#ffffff'];
  const hill = (y0, k, w, C, i) => { const g = x.createLinearGradient(108, 0, 148, 0); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); x.fillStyle = g; x.beginPath(); x.moveTo(0, hor + 3); for (let a = 0; a <= BW; a += 4) x.lineTo(a, y0 - Math.abs(a - 128) * k + Math.sin(a * w + i) * 1.8); x.lineTo(BW, hor + 3); x.fill(); };
  hill(hor - 5, 0.09, 0.07, n ? ['#264858', '#4c649c'] : ['#8cbc8c', '#bcd2ea'], 1); hill(hor - 1, 0.07, 0.05, [GL[0], SN[0]], 4); hill(hor + 1, 0.05, 0.06, [GL[1], SN[1]], 2);
  const LF = n ? ['#143c40', '#1e5450', '#2e6c5c'] : ['#2f8450', '#54ac58', '#90d470'], FR = n ? ['#2c4868', '#3c5c80', '#54789c'] : ['#5c9494', '#84b8b0', '#b0d8cc'], WD = n ? ['#2c2440', '#443858'] : ['#6c4232', '#a87450'], WB = n ? ['#282848', '#404468'] : ['#584a60', '#847690'], S2 = n ? ['#a4bce4', '#7c94c8'] : ['#ffffff', '#c4d8ee'];
  for (const [a, b, q] of [[52, 1, 0.62], [72, 0, 0.45], [30, 2, 0.95], [5, 4, 1.4]]) tree(x, a, hor + b, q, LF, WD); for (const [a, b, q] of [[186, 0, 0.55], [204, 1, 0.8], [250, 4, 1.35]]) pine(x, a, hor + b, q, FR, S2); tree(x, 226, hor + 2, 1.05, FR, WB, S2);
  // まん中の 湯気の 柱
  steam(x, [[128, hor - 2, 22, 1.4], [122, hor - 14, 18], [134, hor - 25, 17], [125, hor - 38, 15], [133, hor - 51, 13], [127, hor - 64, 11]], n ? 0.3 : 0.62);
}
function valleyFloor(x, hor, n) {
  const G = n ? ['#1c484a', '#245a56', '#2e6c60', '#3c8070'] : ['#4ca454', '#6cc060', '#90d870', '#bcf08c'], S = n ? ['#4c649c', '#6c84bc', '#8ca4d8', '#b0c8f0'] : ['#b0c8e6', '#d8e6f4', '#f0f6fc', '#ffffff'];
  half(x, false, () => { x.fillStyle = grad(x, hor, BH, G[1], G[0]); x.fillRect(0, hor, BW, BH); }); half(x, true, () => { x.fillStyle = grad(x, hor, BH, S[1], S[0]); x.fillRect(0, hor, BW, BH); });
  // さかい目: 草の 中に 雪が まざって いく
  for (let i = 0; i < 520; i++) { const v = rnd(i, 1.9) ** 0.8, y = hor + v * (BH - hor), k = 0.35 + v * 1.3, d = (rnd(i, 2.3) + rnd(i, 3.1) - 1) * 34, r = (1.6 + rnd(i, 4.7) * 3) * k * (1 - Math.abs(d) / 60), a = 128 + d + Math.sin(y * 0.16) * 4; oval(x, a, y, r * 1.5, r * 0.55, rnd(i, 5.3) * 30 - 15 < d ? S[1 + (i % 2)] : G[1 + (i % 2)]); }
  for (let i = 0; i < 70; i++) { const d = (rnd(i, 6.1) + rnd(i, 6.7) - 1) * 26, r = 1.4 + rnd(i, 6.3) * 2; oval(x, 128 + d, hor + 0.6 + rnd(i, 6.9) * 5, r * 1.8, r * 0.5, i % 2 ? S[1] : G[1]); }
  for (let i = 0; i < 90; i++) { const v = rnd(i, 7.1), y = hor + 2 + v * (BH - hor), a = rnd(i, 7.7) * 112, w = 6 + v * 14; oval(x, a, y, w, 0.7 + v * 1.5, i % 2 ? G[2] : G[0]); } for (let i = 0; i < 46; i++) { const v = rnd(i, 8.1), y = hor + 2 + v * (BH - hor), a = 146 + rnd(i, 8.7) * 116, w = 7 + v * 18; oval(x, a, y, w, 0.8 + v * 1.8, i % 3 ? S[2] : S[0]); }
  // 2つの 川: 山の すそから まん中の 湯だまりへ
  const riv = (P, C) => { const Q = []; for (let i = 0; i <= 30; i++) { const u = i / 30, v = 1 - u; Q.push([v ** 3 * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u ** 3 * P[3][0], v ** 3 * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u ** 3 * P[3][1]]); } for (const [d, c] of [[1.7, C[0]], [0, C[1]]]) for (let i = 0; i < 30; i++) line(x, [Q[i], Q[i + 1]], 1 + i / 30 * 5 + d, c); for (const [d, i0, i1, w] of [[-0.24, 2, 30, 0.5], [0.2, 11, 24, 0.35]]) line(x, Q.slice(i0, i1).map(([a, b], i) => [a + Math.sin(i * 1.1) * 0.3, b + (1 + (i + i0) / 30 * 5) * d]), w, C[2]); };
  riv([[76, hor - 1], [52, hor + 4], [66, hor + 13], [108, hor + 13]], n ? ['#6c4048', '#d8684c', '#ffc08c'] : ['#e8c49c', '#f98e56', '#ffe0a8']); riv([[180, hor - 1], [206, hor + 4], [192, hor + 13], [150, hor + 13]], n ? ['#2c4888', '#3c80c4', '#a4d8f8'] : ['#ffffff', '#4ca4dc', '#c4ecff']);
  const py = hor + 14; oval(x, 129, py + 0.8, 32, 7.2, n ? '#4c4c70' : '#c8b498'); const g = x.createLinearGradient(100, 0, 158, 0); for (const [u, c] of n ? [[0, '#a87c80'], [0.5, '#8ca4b0'], [1, '#6c9cc4']] : [[0, '#fbccb8'], [0.5, '#f2f6ec'], [1, '#a4daf0']]) g.addColorStop(u, c); oval(x, 129, py, 29.6, 5.9, g); for (const [a, b, w] of [[118, -1.6, 9], [138, 1, 11], [126, 2.8, 7]]) oval(x, a, py + b, w, 0.45, 'rgba(255,255,255,0.85)');
  for (let i = 0; i < 17; i++) { const q = i / 17 * TAU, a = 129 + Math.cos(q) * 31.4, b = py + 0.4 + Math.sin(q) * 6.8, r = 1.9 + rnd(i, 9.1) * 0.9, c = a > 131; oval(x, a, b + 0.4, r, r * 0.74, n ? '#2c2c4c' : c ? '#6c84ac' : '#7c6464'); oval(x, a - 0.2, b - 0.3, r * 0.86, r * 0.56, n ? '#6c7098' : c ? '#eaf4fe' : '#c4b0a4'); }
  steam(x, [[116, py - 5, 13, 1.3], [142, py - 6, 14, 1.3], [129, py - 11, 16]], n ? 0.24 : 0.5);
  // 赤い がわの 湯気（ほのおの 形）と、青い がわの 結しょう
  for (const [a, b, q] of [[80, hor + 5, 0.62], [97, hor + 10, 0.78]]) { flame(x, a, b, q * 1.3, '255,150,96', 0.36); flame(x, a, b, q * 0.8, '255,226,170', 0.55); } for (const [a, b, r] of [[176, hor + 1, 3], [162, hor + 5, 3.4], [186, hor - 4, 2.4]]) flake(x, a, b, r, n ? 'rgba(200,230,255,0.85)' : 'rgba(92,164,224,0.75)');
  // 手前: 花と、氷の 花
  for (let i = 0; i < 30; i++) { const L = i < 15, a = L ? rnd(i, 11.3) * 74 : 182 + rnd(i, 11.3) * 74, y = 122 + rnd(i, 12.1) * 20, r = 1.5 + (y - 116) * 0.05, C = L ? [['#f4643c', '#ffd070'], ['#ff94a4', '#fff0c4'], ['#ffc040', '#fff4cc']][i % 3] : [['#8cccf4', '#ffffff'], ['#b8c4f8', '#ffffff'], ['#a0ecf4', '#ffffff']][i % 3]; line(x, [[a, y + r * 2.6], [a, y]], 0.6, L ? G[0] : '#7ca4d0'); for (let k = 0; k < (L ? 5 : 6); k++) { const q = k / (L ? 5 : 6) * TAU; oval(x, a + Math.cos(q) * r, y + Math.sin(q) * r * 0.8, r * 0.66, r * 0.5, C[0]); } disc(x, a, y, r * 0.5, C[1]); }
  if (n) { x.fillStyle = 'rgba(16,22,64,0.22)'; x.fillRect(0, hor, BW, BH); }
}
// ───── 湯気の 洞くつ ─────
const gem = (x, a, y, s, C, n) => { glow(x, a, y - 9 * s, 17 * s, C[3], n ? 0.75 : 0.42); for (const [d, h, w, q] of [[-5, 11, 2.2, -0.34], [5.4, 12, 2.4, 0.32], [-1.6, 21, 3.2, -0.05], [2.4, 15, 2.6, 0.14]]) { const b = a + d * s, t = b + q * h * s, H = h * s, W = w * s; poly(x, [[b - W, y], [t - W, y - H * 0.74], [t, y - H], [t + W, y - H * 0.7], [b + W, y]], C[1]); poly(x, [[b + W * 0.2, y], [t + W * 0.1, y - H * 0.7], [t, y - H], [t + W, y - H * 0.7], [b + W, y]], C[0]); poly(x, [[b - W * 0.7, y - 1], [t - W * 0.7, y - H * 0.7], [t - W * 0.2, y - H * 0.84], [b - W * 0.2, y - 1]], C[2]); } };
function drawCave(x, hor, n) {
  const A = n ? ['#4c3440', '#3c4060'] : ['#b48c80', '#8c9cbc'], B = n ? ['#38242f', '#2a2e4c'] : ['#8c6058', '#647498'], D = n ? ['#241822', '#1a1e34'] : ['#5c3c40', '#3c4868'], lr = (C) => { const g = x.createLinearGradient(100, 0, 156, 0); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); return g; };
  x.fillStyle = lr(A); x.fillRect(0, 0, BW, hor + 1); glow(x, 128, hor - 26, 82, '255,246,232', n ? 0.24 : 0.7);
  for (let k = 0; k < 7; k++) { const y = 10 + k * 11; line(x, Array.from({ length: 33 }, (_, i) => [i * 8, y + Math.sin(i * 0.5 + k * 1.9) * 3 + Math.sin(i * 0.21 + k) * 3]), 1.4, k % 2 ? 'rgba(255,240,224,0.2)' : 'rgba(60,40,56,0.16)'); }
  // 奥の 段々: 湯の 花の だなを、湯が 流れおちる
  const st = n ? ['#5c4c58', '#8c7c84', '#c8b8b8', '#5c9ca8'] : ['#c0a08c', '#e4ccb4', '#fffaf0', '#8ce0dc']; for (let i = 0; i < 5; i++) { const y = hor - 26 + i * 6.4, w = 17 + i * 8.4; oval(x, 128, y + 3.4, w, 4.6, st[0]); oval(x, 128, y + 1.6, w, 4, st[1]); oval(x, 128, y, w * 0.97, 3, st[2]); oval(x, 128, y + 0.3, w * 0.88, 2.2, st[3]); for (let k = 0; k < 5 + i * 2; k++) { const a = 128 + (rnd(k, 3 + i) - 0.5) * w * 1.7; box(x, a, y + 2.4, 0.9, 3.6, n ? 'rgba(200,236,240,0.4)' : 'rgba(255,255,255,0.8)'); } }
  // 左右の かべ・天じょうの つらら
  const wall = (C, r0, s, r) => { half(x, r, () => { x.fillStyle = lr(C); x.beginPath(); const P = (d) => (r ? BW - d : d); x.moveTo(P(-2), -2); for (let y = -2; y <= hor + 4; y += 4) x.lineTo(P(r0 + Math.sin(y * 0.13 + s) * 5 + Math.sin(y * 0.31 + s * 2) * 2.4 + Math.max(0, 22 - y) * 1.5), y); x.lineTo(P(-2), hor + 4); x.fill(); }); };
  wall(B, 56, 1, 0); wall(B, 54, 3, 1); for (let i = 0; i < 24; i++) { const a = 4 + i * 11 + rnd(i, 5) * 5, L = 9 + rnd(i, 6) * 20 * (0.4 + Math.abs(a - 128) / 128), c = a > 128; poly(x, [[a - 4, -1], [a + 4, -1], [a + 0.5, L]], B[c ? 1 : 0]); poly(x, [[a - 3, -1], [a - 0.6, -1], [a + 0.2, L * 0.86]], c ? (n ? '#54608c' : '#b4c8e8') : n ? '#6c4c54' : '#d8ac98'); }
  wall(D, 27, 5, 0); wall(D, 25, 2, 1); for (const r of [0, 1]) for (let i = 0; i < 9; i++) { const p = (d) => (r ? BW - d : d), y = 26 + i * 6.4 + rnd(i, 21) * 3, a = 2 + rnd(i, 22 + r) * 12; oval(x, p(a + 3), y, 3.6 + rnd(i, 23) * 2.4, 1.5, r ? (n ? 'rgba(80,96,146,0.4)' : 'rgba(110,138,190,0.55)') : n ? 'rgba(110,76,84,0.4)' : 'rgba(160,108,98,0.55)'); }
  const R = ['#c8402c', '#f88850', '#ffe4b0', '255,140,80'], I = ['#4c9cdc', '#a4dcf8', '#ffffff', '140,214,255']; for (const [a, b, s] of [[40, hor + 1, 1], [57, hor + 2, 0.6], [12, hor + 4, 1.3]]) gem(x, a, b, s, R, n); for (const [a, b, s] of [[216, hor + 1, 1], [198, hor + 2, 0.6], [246, hor + 4, 1.3]]) gem(x, a, b, s, I, n);
  steam(x, [[128, hor - 8, 26, 1.5], [104, hor - 22, 19], [150, hor - 26, 20], [122, hor - 44, 20, 1.3], [142, hor - 58, 17, 1.3]], n ? 0.22 : 0.5); for (const [a, b, q] of [[78, hor - 6, 1], [90, hor - 24, 0.7]]) { flame(x, a, b, q * 1.4, '255,150,96', 0.3); flame(x, a, b, q * 0.85, '255,230,180', 0.45); } for (const [a, b, r] of [[176, hor - 14, 4.6], [164, hor - 34, 3.4], [186, hor - 40, 2.8]]) flake(x, a, b, r, 'rgba(236,248,255,0.85)');
}
function caveFloor(x, hor, n) {
  const g = x.createLinearGradient(90, 0, 166, 0), C = n ? ['#5c4650', '#444c70'] : ['#d8bca4', '#b4c4dc']; g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); x.fillStyle = g; x.fillRect(0, hor, BW, BH - hor); x.fillStyle = grad(x, hor, BH, 'rgba(255,248,236,0.18)', n ? 'rgba(12,10,30,0.45)' : 'rgba(70,48,60,0.3)'); x.fillRect(0, hor, BW, BH - hor);
  for (let i = 0; i < 60; i++) { const v = rnd(i, 3.7), y = hor + 3 + v * (BH - hor - 3), r = 5 + v * 15, a = rnd(i, 2.1) * BW; oval(x, a, y + 0.6 + v * 0.5, r, r * 0.2, n ? 'rgba(20,14,36,0.22)' : 'rgba(120,88,88,0.2)'); oval(x, a, y, r, r * 0.18, a > 128 ? (n ? 'rgba(110,130,180,0.2)' : 'rgba(236,246,255,0.4)') : n ? 'rgba(160,120,120,0.2)' : 'rgba(255,240,220,0.42)'); }
  for (const [a, y, r] of [[30, 128, 27], [228, 132, 25], [128, hor + 4, 40]]) { const k = r === 40 ? 0.12 : 0.28; oval(x, a, y + 1, r + 3, r * k + 2, n ? '#4c3c4c' : '#a88878'); oval(x, a, y, r + 2.4, r * k + 1.4, n ? '#8c7c88' : '#fff4e4'); oval(x, a, y + 0.4, r, r * k, n ? '#2c6c7c' : '#5cc4c8'); oval(x, a - 1, y + 0.9, r * 0.9, r * k * 0.8, n ? '#3c8c98' : '#94e8e0'); for (let i = 0; i < 4; i++) oval(x, a - r * 0.5 + i * r * 0.32, y + (i % 2 ? 1 : -1) * r * k * 0.36, r * 0.16, 0.5, 'rgba(255,255,255,0.8)'); }
  const T = n ? ['#54444c', '#8c7880'] : ['#b89880', '#fff0dc']; for (const [a, y, h, w] of [[8, 143, 34, 7], [19, 144, 20, 5], [248, 143, 30, 7], [238, 144, 17, 5]]) { poly(x, [[a - w, y], [a, y - h], [a + w, y]], T[0]); poly(x, [[a - w, y], [a, y - h], [a - w * 0.05, y]], T[1]); }
  steam(x, [[34, 118, 17, 1.2], [224, 122, 16, 1.2]], n ? 0.16 : 0.36);
}
// 谷を 歩いて いる 時の、遠くの 山 2つ（画面の 上から おりて くる。山の すそは かすみと 森の むこう）: 地図の far16: [y0, y1] … y0 より 北へ 行くほど 見えて きて、y1 で ぜんぶ。役者 'far16' が いる 間は いつでも
const far = [null, null];
// 第2章 第4幕（第158回）: 2つの 心ぞうが そろった あと。赤い 山から 白い 湯気、青い 山に 虹（役者 far16bow が いる 間）
function steamBow(x, n) {
  steam(x, [[70, 27, 8, 1.2], [66, 22, 8], [73, 18, 8], [67, 14, 7], [73, 10, 5]], n ? 0.6 : 0.95);
  x.save(); x.lineWidth = 1.9;
  ['255,110,110', '255,176,84', '255,232,110', '132,220,132', '110,190,255', '128,140,240', '196,130,236'].forEach((c, i) => { const g = x.createLinearGradient(0, 82, 0, 40); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.45, `rgba(${c},${n ? 0.5 : 0.8})`); x.strokeStyle = g; x.beginPath(); x.arc(178, 82, 44 - i * 1.6, Math.PI, Math.PI * 2); x.stroke(); });
  x.restore();
}
export function drawFar16(f, g, W, H, P) { // P … せかい → 画面（人の 頭より 下へは かからない ように する）
  const q = f.map?.far16, on = f.actors?.has?.('far16'); if (!q && !on) return;
  const u = on ? 1 : Math.max(0, Math.min(1, (q[0] - f.me.y) / (q[0] - q[1]))), k = u * u * (3 - 2 * u); if (k < 0.02) return;
  const white = !on && white17(f.map, (z) => f.hasFlag(z)), n = !white && !f.actors?.has?.('far16bow') && (f.game?.sky?.darkness?.() || 0) > 0.5 ? 1 : 0, bow = f.actors?.has?.('far16bow') ? 2 : 0, Z = 3; // 虹の 場面は いつも 昼
  if (!far[n + bow]) {
    const c = (far[n + bow] = document.createElement('canvas')); c.width = BW * Z; c.height = 96 * Z; const x = c.getContext('2d'); x.scale(Z, Z); backdrop(x, 88, !!n); if (bow) steamBow(x, !!n);
    // 山の すそは 地平線の かすみに 消える。その 手前に、森の 頭が ならぶ ＝ 山は いつも 木の むこう（下の 地面には かからない）
    const hz = x.createLinearGradient(0, 40, 0, 74), hc = n ? '92,104,160' : '240,246,248'; hz.addColorStop(0, `rgba(${hc},0)`); hz.addColorStop(0.75, `rgba(${hc},0.92)`); hz.addColorStop(1, `rgba(${hc},1)`); x.fillStyle = hz; x.fillRect(0, 40, BW, 60);
    const mixh = (a, l, r) => { const u = Math.max(0, Math.min(1, (a - 104) / 48)), v = (q) => [1, 3, 5].map((k) => parseInt(q.slice(k, k + 2), 16)), A = v(l), B = v(r); return `rgb(${A.map((q, k) => Math.round(q + (B[k] - q) * u)).join()})`; };
    for (const [y, r, st, L] of [[75, 6, 7, n ? ['#3c5c7c', '#5c74ac'] : ['#a8d0b4', '#cfe0f0']], [81, 7, 9, n ? ['#2c5464', '#4c649c'] : ['#7cc08c', '#b4d0e8']], [88, 8, 11, n ? ['#1e4c50', '#6c84bc'] : ['#54ac58', '#e0ecf8']]]) for (let a = -4; a < BW + 8; a += st) { const k = r * (0.75 + rnd(a + y, 15.1) * 0.6), Y = y + rnd(a + y, 16.3) * 2, c0 = mixh(a, ...L); if (a > 150 && rnd(a, 17.7) > 0.4) poly(x, [[a - k * 0.8, y + 8], [a, Y - k * 1.5], [a + k * 0.8, y + 8]], c0); else oval(x, a, Y, k, k * 0.9, c0); x.fillStyle = c0; x.fillRect(a - st, y + 2, st * 2, 12); }
    x.globalCompositeOperation = 'destination-out'; const m = x.createLinearGradient(0, 89, 0, 96); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = m; x.fillRect(0, 89, BW, 8);
    if (bow) { const q = x.createLinearGradient(0, 0, 0, 14); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, BW, 14); } // 湯気も 空の 上へ とけて 消える
  }
  if (bow && W < H * 0.8) { // たてに 長い 画面: 2つの 山が 両方 入る 大きさで、上の らんの 下へ（その 上は 空の 色）
    const s = W / 172, w = BW * s, h = 96 * s, y = Math.max(0, H * 0.42 - h), was = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true;
    g.fillStyle = '#5cace4'; g.fillRect(0, 0, W, y + 14 * s); g.drawImage(far[2], (W - w) / 2, y, w, h); g.imageSmoothingEnabled = was; return;
  }
  if (!bow && W < H) { // たて長の 画面（ふだん）: 2つの 山が よこに ならんで 入る 大きさ。山の 上は 空の 色（けむりと 星は とけて 消える）
    const s = W / 210, w = BW * s, h = 96 * s, low = Math.min(H * 0.4, P(f.me.x, f.me.y).y - 34) - h, y = low - (1 - k) * (h + Math.max(0, low)), X = (W - w) / 2 + (f.map.half ? Math.max(-1, Math.min(1, (f.map.half.x - f.me.x) / 30)) * (w - W) / 2 : 0), a = g.globalAlpha, was = g.imageSmoothingEnabled;
    g.globalAlpha = Math.min(1, k * 5); g.imageSmoothingEnabled = true; g.drawImage(white ? paleCopy(far[n]) : far[n], X, y, w, h);
    if (y > 0) { const c = white ? '248,246,238' : n ? '14,20,64' : '92,172,228', m = g.createLinearGradient(0, y, 0, y + h * 0.2); m.addColorStop(0, `rgba(${c},1)`); m.addColorStop(1, `rgba(${c},0)`); g.fillStyle = m; g.fillRect(0, 0, W, y + h * 0.2); }
    g.globalAlpha = a; g.imageSmoothingEnabled = was; return;
  }
  const top = bow ? 0.62 : 0.4, s = bow ? Math.max(W / 236, H * 0.4 / 94) : Math.max(W / 210, H * 0.4 / 94), w = BW * s, h = 96 * s, a = g.globalAlpha, was = g.imageSmoothingEnabled; g.globalAlpha = Math.min(1, k * 5); g.imageSmoothingEnabled = true; g.drawImage(white ? paleCopy(far[n]) : far[n + bow], (W - w) / 2 + (f.map.half ? Math.max(-1, Math.min(1, (f.map.half.x - f.me.x) / 30)) * (w - W) / 2 : 0), Math.min(0, Math.min(H * top, P(f.me.x, f.me.y).y - 34) - h) - (1 - k) * h, w, h); g.globalAlpha = a; g.imageSmoothingEnabled = was;
}
export function drawC16aBg(x, d, hor) { ({ c16a_valley: drawValley, c16a_cave: drawCave })[d.deco](x, hor, !!d.night); }
export function drawC16aFloorBg(x, d, hor) { ({ c16a_valley: valleyFloor, c16a_cave: caveFloor })[d.deco](x, hor, !!d.night); }
