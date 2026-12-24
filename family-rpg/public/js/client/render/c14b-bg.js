// 第146回 第4部 第3章 第2幕「五つめの国」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）
// ・c14b_stalk … 豆の木の とちゅう: ねじれた 太い 幹と 大きな 葉・下に 雲と 四つの 国の 大地
// ・c14b_house … 雲の上の 屋敷: 見上げる いすと 机の 足・だいどころの たなに 大きな お皿と カップ・雲の 見える まど
// ・c14b_hall  … 奥の 広間: 大きな だんろ・石の はしら・赤い じゅうたん・お皿を みがく 布と つぼ
//   どれも 夜（'…_night'）が ある
import { rnd, disc, oval, poly, box, grad, glow, mistBand, boards } from './c14a-bg.js';
const BW = 256, BH = 144, TAU = Math.PI * 2;
export const C14B_BG = {
  c14b_stalk: { hi: 3, sky: ['#5aa8ea', '#84c2f2', '#b4dcf6', '#e4f2f8'], far: '#a8c8d8', near: '#6aa45a', ground: ['#7cc050', '#5a9a3e'], deco: 'c14b_stalk' },
  c14b_house: { hi: 3, sky: ['#6a5040', '#745846', '#7e604c', '#8a6a54'], far: '#6a5040', near: '#4e3a2e', ground: ['#b08658', '#8c6842'], deco: 'c14b_house' },
  c14b_hall: { hi: 3, sky: ['#584a66', '#625270', '#6c5c7a', '#786886'], far: '#584a66', near: '#42364e', ground: ['#8c6a5c', '#6c4f48'], deco: 'c14b_hall' },
};
export const C14B_DECOS = new Set(Object.keys(C14B_BG));
const line = (x, pts, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
const cloud = (x, cx, cy, s, C) => { const L = [[-14, 1, 7], [-6, -4, 9], [5, -5, 10], [14, 0, 7], [0, 2, 9]]; for (const [a, b, r] of L) oval(x, cx + a * s, cy + (b + 2) * s, r * s, r * 0.62 * s, C[2]); for (const [a, b, r] of L) oval(x, cx + a * s, cy + b * s, (r - 0.6) * s, r * 0.58 * s, C[1]); for (const [a, b, r] of L) oval(x, cx + (a - r * 0.2) * s, cy + (b - r * 0.16) * s, r * 0.62 * s, r * 0.34 * s, C[0]); };
// 葉: つけね (a, b)、むき r、長さ L、はば w
function leaf(x, a, b, r, L, w, C) { x.save(); x.translate(a, b); x.rotate(r); const path = (k) => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * 0.1, -w * 1.25 * k, L * 0.62, -w * 1.1 * k, L, 0); x.bezierCurveTo(L * 0.62, w * 1.1 * k, L * 0.1, w * 1.25 * k, 0, 0); x.closePath(); }; x.fillStyle = C[3]; x.save(); x.translate(0.8, 1.6); path(1); x.fill(); x.restore(); x.fillStyle = C[1]; path(1); x.fill(); x.save(); path(1); x.clip(); x.fillStyle = C[0]; x.fillRect(0, -w * 1.4, L, w * 1.4); for (let i = 1; i < 6; i++) for (const d of [-1, 1]) line(x, [[L * i / 7, 0], [L * (i / 7 + 0.09), d * w * 0.45], [L * (i / 7 + 0.2), d * w]], 0.6, d < 0 ? C[2] : C[3]); x.restore(); line(x, [[0, 0], [L * 0.94, 0]], 1, C[2]); x.restore(); }
const LEAFC = (n) => (n ? ['#2a6050', '#1f4c44', '#4a8a70', '#16342f'] : ['#7cc850', '#5cac40', '#c0ee90', '#3c8030']);
// ── 豆の木 ──
function stalk(x, cx, wd, H, n, ph) { // 3本の つるが ねじれる
  const C = n ? ['#335c4c', '#24463c', '#4a7c64', '#18302a'] : ['#6cae48', '#4c8c38', '#a4dc72', '#346a2a'];
  for (let y = 0; y < H; y += 1) { const Z = [0, 2.09, 4.19].map((p) => [Math.cos(y / 26 + p + ph), cx + Math.sin(y / 26 + p + ph) * wd * 0.52]).sort((a, b) => a[0] - b[0]); for (const [z, X] of Z) { const w = wd * 0.44, dk = z < -0.2; box(x, X - w, y, w * 2, 1.2, C[3]); box(x, X - w + 0.8, y, w * 2 - 1.6, 1.2, dk ? C[1] : C[0]); if (!dk) { box(x, X - w + 1, y, w * 0.5, 1.2, C[2]); box(x, X + w * 0.45, y, w * 0.45, 1.2, C[1]); } } }
}
function drawStalk(x, hor, n) {
  const C = n ? ['#5a6aa0', '#4a5890', '#38447a'] : ['#ffffff', '#f0f6fd', '#c4d8ec'];
  if (n) { for (let i = 0; i < 70; i++) disc(x, rnd(i, 1.7) * BW, rnd(i, 2.9) * hor * 0.9, 0.3 + rnd(i, 4.1) * 0.5, '#ffffff'); glow(x, 60, 22, 46, '255,246,206', 0.6); disc(x, 60, 22, 9, '#fff6cc'); } else { glow(x, 60, 18, 64, '255,250,220', 0.9); disc(x, 60, 18, 9, '#fffdf0'); }
  // とおい 大地: まん中の 谷と 四つの 国の 色
  x.fillStyle = grad(x, hor - 20, hor + 4, n ? '#28386a' : '#9cc4dc', n ? '#1e2c54' : '#a8ccb4'); x.beginPath(); x.moveTo(0, hor - 14); x.quadraticCurveTo(128, hor - 26, BW, hor - 14); x.lineTo(BW, hor + 4); x.lineTo(0, hor + 4); x.fill();
  for (const [a, b, c, m] of [[30, -10, '#6aa8dc', '#2c4a86'], [86, -14, '#e0bc6a', '#5a5470'], [170, -14, '#f0dc88', '#6a6478'], [226, -10, '#84ccc0', '#2f5c70']]) { oval(x, a, hor + b, 24, 3.6, n ? m : c); for (let i = 0; i < 5; i++) poly(x, [[a - 12 + i * 6 - 2, hor + b], [a - 12 + i * 6, hor + b - 3 - rnd(i + a, 2) * 3], [a - 12 + i * 6 + 2, hor + b]], n ? '#222f56' : '#8aa2b4'); }
  for (const [a, b, s] of [[22, 40, 0.8], [104, 28, 0.6], [150, 46, 0.9], [238, 34, 0.7], [84, 56, 0.55]]) cloud(x, a, b, s, C);
  mistBand(x, hor - 6, 6, n ? '#6a7ab0' : '#ffffff', n ? 0.2 : 0.5, 2.2); for (let i = 0; i < 9; i++) cloud(x, 4 + i * 31, hor + 1 + (i % 2) * 2, 0.9 + rnd(i, 3) * 0.3, C);
  const L = LEAFC(n); leaf(x, 196, 30, -0.5, 46, 12, L); leaf(x, 176, 52, 2.7, 52, 12, L); stalk(x, 190, 19, hor + 6, n, 0.4); leaf(x, 192, 22, 3.5, 44, 11, L); leaf(x, 200, 58, 0.16, 54, 13, L);
  leaf(x, 8, 8, 0.42, 58, 13, L); leaf(x, -6, 62, -0.26, 48, 12, L); { const P = []; for (let i = 0; i <= 22; i++) P.push([30 + Math.sin(i / 3.4) * 4, i * 2.6]); line(x, P, 2.4, n ? '#24463c' : '#4c8c38'); line(x, P.map(([a, b]) => [a - 0.6, b]), 0.9, n ? '#4a7c64' : '#a4dc72'); for (const i of [5, 11, 17]) leaf(x, P[i][0], P[i][1], i % 2 ? 0.5 : 2.6, 14, 4, L); }
}
function stalkFloor(x, hor, n) { // 大きな 葉の 足場
  const L = LEAFC(n); x.fillStyle = grad(x, hor, BH, n ? '#2c6454' : '#8cd05c', n ? '#1c463e' : '#5aa840'); x.fillRect(0, hor, BW, BH - hor); x.save(); x.beginPath(); x.moveTo(0, hor + 5); for (let i = 0; i <= 16; i++) x.quadraticCurveTo(i * 16 - 8, hor + (i % 2 ? 1 : 5), i * 16, hor + 4); x.lineTo(BW, hor); x.lineTo(0, hor); x.fillStyle = n ? '#5a6aa0' : '#f4f9ff'; x.fill(); x.restore();
  const mid = [[-10, BH - 8], [70, hor + 40], [160, hor + 26], [BW + 10, hor + 12]]; line(x, mid, 4, L[3]); line(x, mid.map(([a, b]) => [a, b - 1]), 2.6, L[2]);
  for (let i = 0; i < 11; i++) { const t = i / 10, a = t * BW, b = BH - 8 - (BH - hor - 22) * (1 - (1 - t) ** 1.5), s = 1.3 - t * 0.7; for (const d of [-1, 1]) { const e = [[a, b], [a + 14 * s, b + d * 14 * s], [a + 34 * s, b + d * 34 * s]]; line(x, e, 1.7 * s, L[3]); line(x, e.map(([p, q]) => [p, q - 0.7]), 0.8 * s, L[2]); } }
  for (let i = 0; i < 26; i++) { const a = rnd(i, 3.3) * BW, b = hor + 9 + rnd(i, 5.7) * (BH - hor - 12), s = 0.5 + (b - hor) / 70; oval(x, a, b + 0.8 * s, 2.2 * s, 1 * s, 'rgba(0,30,10,0.2)'); oval(x, a, b, 2 * s, 1.3 * s, n ? '#9ac0e0' : '#e4f8ff'); disc(x, a - 0.6 * s, b - 0.4 * s, 0.5 * s, '#ffffff'); }
}
// ── 屋敷 ──
const WOOD = (n) => (n ? ['#4e3a34', '#6a5046', '#2e211e', '#86685a'] : ['#94683e', '#bc8c58', '#5e3e24', '#dcb07a']);
function post(x, a, w, y0, y1, n) { const C = WOOD(n); box(x, a, y0, w, y1 - y0, C[0]); box(x, a, y0, w * 0.22, y1 - y0, C[1]); box(x, a + w * 0.08, y0, w * 0.06, y1 - y0, C[3]); box(x, a + w * 0.8, y0, w * 0.2, y1 - y0, C[2]); for (let i = 0; i < 9; i++) { x.globalAlpha = 0.4; box(x, a + w * (0.25 + rnd(i + a, 2.3) * 0.5), y0 + rnd(i + a, 4.1) * (y1 - y0 - 16), 0.6, 8 + rnd(i, 1.9) * 12, C[2]); x.globalAlpha = 1; } }
function plateUp(x, a, b, r, n, c) { disc(x, a + 0.8, b + 1, r, 'rgba(0,0,0,0.3)'); disc(x, a, b, r, n ? '#a8b0cc' : '#f6f8fd'); x.strokeStyle = c; x.lineWidth = r * 0.09; x.beginPath(); x.arc(a, b, r * 0.86, 0, TAU); x.stroke(); disc(x, a, b, r * 0.62, n ? '#98a0be' : '#e4e9f4'); disc(x, a - r * 0.06, b - r * 0.06, r * 0.56, n ? '#a8b0cc' : '#f6f8fd'); oval(x, a - r * 0.44, b - r * 0.5, r * 0.2, r * 0.1, '#ffffff'); }
function drawHouse(x, hor, n) {
  const C = WOOD(n); for (let i = 0; i < 9; i++) { box(x, i * 30 - 6, 0, 30, hor, n ? (i % 2 ? '#3c2e30' : '#423335') : (i % 2 ? '#8a6a50' : '#927156')); box(x, i * 30 - 6, 0, 1.2, hor, n ? '#281e22' : '#64493a'); } // 大きな 板の かべ
  // まど（雲と 空）
  { const a = 92, w = 72, h = 50; box(x, a - 5, 2, w + 10, h + 9, C[2]); box(x, a - 4, 3, w + 8, h + 6, C[0]); box(x, a, 6, w, h, '#000'); x.save(); x.beginPath(); x.rect(a, 6, w, h); x.clip(); x.fillStyle = n ? grad(x, 6, 56, '#141c4c', '#38488c') : grad(x, 6, 56, '#6cb4f0', '#dceefa'); x.fillRect(a, 6, w, h); if (n) { for (let i = 0; i < 30; i++) disc(x, a + rnd(i, 2.2) * w, 6 + rnd(i, 3.7) * 34, 0.3 + rnd(i, 5) * 0.5, '#fff'); glow(x, a + 52, 18, 24, '255,246,206', 0.7); disc(x, a + 52, 18, 7, '#fff4c4'); } else glow(x, a + 52, 14, 34, '255,250,220', 0.8); for (const [p, q, s] of [[10, 50, 1], [36, 54, 1.2], [64, 50, 1], [24, 30, 0.5], [58, 36, 0.45]]) cloud(x, a + p, q, s, n ? ['#6a78b0', '#5866a0', '#424e84'] : ['#ffffff', '#f2f7fd', '#cadcee']); x.restore(); box(x, a + w / 2 - 1.6, 6, 3.2, h, C[0]); box(x, a, 28, w, 3, C[0]); box(x, a - 8, h + 8, w + 16, 4, C[1]); box(x, a - 8, h + 11.4, w + 16, 1.4, C[2]); for (const d of [0, 1]) { const X = (v) => (d ? a + w + 6 - v : a - 6 + v); poly(x, [[X(0), 0], [X(24), 0], [X(16), 22], [X(5), 40], [X(0), 44]], n ? '#5a3448' : '#c8586a'); poly(x, [[X(3), 0], [X(9), 0], [X(5), 30], [X(2), 36]], n ? '#7a4c60' : '#e88a94'); } }
  // たな: 大きな お皿と カップ
  for (const [a, w] of [[-6, 76], [186, 80]]) { box(x, a, 34, w, 5, C[1]); box(x, a, 34, w, 1, C[3]); box(x, a, 38.4, w, 2, C[2]); } plateUp(x, 12, 20, 13, n, '#5a88d0'); plateUp(x, 42, 18, 15, n, '#e08a4a'); plateUp(x, 206, 19, 14, n, '#58b09a');
  { const a = 236, b = 22; box(x, a - 9, b - 9, 18, 21, n ? '#7a86b0' : '#7ab0e0'); box(x, a - 9, b - 9, 5, 21, n ? '#9aa6cc' : '#b0d8f4'); oval(x, a, b - 9, 9, 2.6, n ? '#5a6690' : '#e8f4fc'); oval(x, a, b - 8.6, 7.4, 1.8, n ? '#2c3458' : '#4a7eb0'); x.strokeStyle = n ? '#7a86b0' : '#7ab0e0'; x.lineWidth = 2.6; x.beginPath(); x.arc(a + 11, b + 1, 5, -1.3, 1.3); x.stroke(); }
  for (const [a, h, c] of [[60, 24, '#c87848'], [198, 0, '']]) if (h) { box(x, a - 1, 38, 2, h * 0.7, C[1]); oval(x, a, 38 + h, 5, 7, n ? '#6a4c40' : '#c08a54'); oval(x, a - 0.6, 37 + h, 3.4, 5, n ? '#503830' : '#966438'); void c; }
  // 見上げる いすと 机の 足
  post(x, 8, 17, 46, hor + 9, n); post(x, 62, 13, 60, hor + 3, n); box(x, 0, 46, 82, 8, C[1]); box(x, 0, 46, 82, 1.4, C[3]); box(x, 0, 53, 82, 2, C[2]); post(x, 222, 20, 0, hor + 11, n); post(x, 178, 12, 58, hor + 3, n); box(x, 172, 56, 84, 7, C[1]); box(x, 172, 56, 84, 1.3, C[3]); box(x, 172, 62, 84, 2, C[2]); if (n) glow(x, 128, hor, 80, '255,206,130', 0.22);
}
function bigFloor(x, hor, n, C) { boards(x, hor, C); box(x, 0, hor, BW, 3, 'rgba(0,0,0,0.3)'); }
function houseFloor(x, hor, n) {
  bigFloor(x, hor, n, n ? ['#54403a', '#4c3934', '#705850', '#30231f'] : ['#b58a5c', '#a87e52', '#d4aa78', '#745236']); if (!n) { x.fillStyle = 'rgba(255,248,214,0.26)'; for (const a of [88, 134]) poly(x, [[a, hor + 6], [a + 34, hor + 6], [a + 44, BH - 14], [a - 6, BH - 14]], 'rgba(255,248,214,0.26)'); } else glow(x, 128, hor + 30, 80, '255,206,130', 0.2);
  // 落ちた ボタンと パンくず（どれも 大きい）
  for (const [a, b, r, c] of [[34, 104, 9, n ? '#6a4a80' : '#c86a9a'], [226, 124, 11, n ? '#3e5c84' : '#5aa0d4']]) { oval(x, a, b + 2, r, r * 0.42, 'rgba(0,0,0,0.3)'); oval(x, a, b, r, r * 0.42, c); oval(x, a, b - 0.5, r * 0.74, r * 0.28, 'rgba(255,255,255,0.24)'); for (const [p, q] of [[-2, -0.8], [2, -0.8], [-2, 0.9], [2, 0.9]]) oval(x, a + p, b - 0.4 + q, 0.9, 0.5, 'rgba(40,20,30,0.7)'); } for (const [a, b, s] of [[208, 96, 1], [62, 130, 1.5], [70, 126, 0.9], [186, 136, 1.2]]) { oval(x, a, b + 1.4 * s, 4 * s, 1.4 * s, 'rgba(0,0,0,0.25)'); oval(x, a, b, 3.6 * s, 2.3 * s, n ? '#8a6a4c' : '#dca45c'); oval(x, a - s, b - 0.7 * s, 1.7 * s, s, n ? '#a88a68' : '#f8d49a'); }
}
// ── 奥の 広間 ──
function drawHall(x, hor, n) {
  const S = n ? ['#3e3450', '#4a3f5e', '#2a2238', '#625478'] : ['#847494', '#94849f', '#5e5070', '#b4a4c0']; box(x, 0, 0, BW, hor, S[0]); for (let r = 0; r < 7; r++) for (let i = -1; i < 9; i++) { const v = rnd(r * 13 + i, 3.1); box(x, i * 32 + (r % 2) * 16 + 0.7, r * 12 + 0.7, 30.6, 10.6, v > 0.6 ? S[1] : S[0]); box(x, i * 32 + (r % 2) * 16 + 0.7, r * 12 + 0.7, 30.6, 0.8, S[3]); box(x, i * 32 + (r % 2) * 16 + 0.7, r * 12 + 10.6, 30.6, 1.2, S[2]); }
  // だんろ
  { const C = n ? ['#5a4c5e', '#76667a', '#352a3a'] : ['#a89a9c', '#ccbfbe', '#6e6068']; box(x, 80, 8, 96, hor - 6, C[2]); box(x, 82, 10, 92, hor - 9, C[0]); box(x, 74, 6, 108, 8, C[1]); box(x, 74, 13, 108, 2, C[2]); x.fillStyle = '#1c1016'; x.beginPath(); x.moveTo(96, hor + 2); x.lineTo(96, 38); x.quadraticCurveTo(128, 18, 160, 38); x.lineTo(160, hor + 2); x.fill(); for (const [a, w] of [[82, 13], [161, 13]]) for (let i = 0; i < 4; i++) { box(x, a + 0.6, 18 + i * 14, w - 1.2, 12.6, i % 2 ? C[0] : C[1]); box(x, a + 0.6, 29.6 + i * 14, w - 1.2, 1, C[2]); } glow(x, 128, hor - 8, 58, '255,160,70', n ? 0.95 : 0.75); for (const [a, h, w, c] of [[112, 20, 8, '#e8582a'], [128, 32, 12, '#e8582a'], [144, 22, 8, '#e8582a'], [118, 17, 6, '#ff9a3a'], [130, 24, 8, '#ff9a3a'], [141, 15, 6, '#ff9a3a'], [128, 15, 5, '#ffe27a']]) { x.fillStyle = c; x.beginPath(); x.moveTo(a - w, hor - 3); x.quadraticCurveTo(a - w * 0.9, hor - h * 0.5, a + 1, hor - 3 - h); x.quadraticCurveTo(a + w * 1.1, hor - h * 0.4, a + w, hor - 3); x.fill(); } for (const [a, r] of [[108, 0.1], [130, -0.06], [148, 0.08]]) { x.save(); x.translate(a, hor - 2); x.rotate(r); box(x, -15, -3, 30, 6, '#5a3826'); box(x, -15, -3, 30, 1.6, '#8a5c40'); oval(x, 15, 0, 1.8, 3, '#c89468'); x.restore(); } plateUp(x, 128, 4, 0.1, n, '#fff'); }
  // だんろの 上の なべと さじ
  for (const [a, r] of [[92, 6], [164, 6]]) { box(x, a - r, -2, r * 2, 8, n ? '#4a5268' : '#7a849c'); box(x, a - r, -2, r * 0.6, 8, n ? '#6a748c' : '#b0bacc'); }
  // はしらと たれ布
  for (const d of [0, 1]) { const X = (v, w = 0) => (d ? BW - v - w : v); box(x, X(24, 26), 0, 26, hor + 3, S[2]); box(x, X(25, 24), 0, 24, hor + 2, S[1]); box(x, d ? BW - 49 : 26, 0, 5, hor + 2, S[3]); box(x, d ? BW - 32 : 43, 0, 5, hor + 2, S[2]); box(x, X(21, 32), hor - 6, 32, 9, S[1]); box(x, X(21, 32), hor - 6, 32, 1.4, S[3]); for (const y of [16, 40]) box(x, X(25, 24), y, 24, 1.2, S[2]); const m = n ? ['#6a3048', '#8a4660', '#4a1e34'] : ['#b8445a', '#d86a78', '#842c44']; poly(x, [[X(0), 0], [X(20), 0], [X(18), 40], [X(10), 52], [X(0), 58]], m[0]); poly(x, [[X(4), 0], [X(9), 0], [X(8), 42], [X(4), 50]], m[1]); poly(x, [[X(14), 0], [X(18), 0], [X(17), 38], [X(13), 44]], m[2]); line(x, [[X(0), 57], [X(10), 51], [X(18), 39.6]], 1.4, '#e0b04a'); }
  // かべの 小さな 絵と ろうそく
  for (const a of [62, 194]) { box(x, a - 1, 44, 2, 7, '#c89a3a'); oval(x, a, 44, 5, 1.6, '#e8c060'); box(x, a - 1.6, 33, 3.2, 11, '#f8efd8'); oval(x, a, 30, 1.5, 3, '#ffd860'); disc(x, a, 30.6, 0.8, '#fffbe0'); glow(x, a, 30, 26, '255,206,110', n ? 0.7 : 0.4); }
}
function hallFloor(x, hor, n) {
  bigFloor(x, hor, n, n ? ['#4c3a42', '#44343c', '#66505a', '#2a1f28'] : ['#94705e', '#886656', '#b08a74', '#5c4238']); const R = n ? ['#7a2c48', '#94405a', '#c09040'] : ['#b8384e', '#d05868', '#ecc050']; poly(x, [[100, hor], [156, hor], [206, BH], [50, BH]], R[2]); poly(x, [[102, hor], [154, hor], [201, BH], [55, BH]], R[0]); poly(x, [[106, hor], [150, hor], [190, BH], [66, BH]], R[1]); poly(x, [[108, hor], [148, hor], [186, BH], [70, BH]], R[0]);
  for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, y = hor + (BH - hor) * t ** 1.5, s = 0.5 + t * 1.2; poly(x, [[128, y - 3 * s], [128 + 9 * s, y], [128, y + 3 * s], [128 - 9 * s, y]], R[2]); poly(x, [[128, y - 1.8 * s], [128 + 5.4 * s, y], [128, y + 1.8 * s], [128 - 5.4 * s, y]], R[0]); } glow(x, 128, hor + 8, 74, '255,170,80', n ? 0.42 : 0.3);
  // みがき布と つぼ
  { const a = 28, b = 112; oval(x, a, b + 3, 16, 4, 'rgba(0,0,0,0.3)'); poly(x, [[a - 15, b + 2], [a - 9, b - 6], [a + 3, b - 8], [a + 14, b - 1], [a + 10, b + 4], [a - 4, b + 5]], n ? '#8a90b0' : '#f0f4fc'); poly(x, [[a - 9, b - 6], [a + 3, b - 8], [a + 5, b - 1], [a - 5, b]], n ? '#a4aac8' : '#ffffff'); line(x, [[a - 12, b], [a - 2, b + 1.6], [a + 10, b + 1]], 1.2, n ? '#4a62a0' : '#5a90dc'); } { const a = 232, b = 114; oval(x, a, b + 8, 13, 3.4, 'rgba(0,0,0,0.3)'); oval(x, a, b, 12, 11, n ? '#54688c' : '#6aa0d4'); oval(x, a - 3, b - 3, 6, 6, n ? '#7084a8' : '#a4ccee'); box(x, a - 6, b - 14, 12, 5, n ? '#54688c' : '#6aa0d4'); oval(x, a, b - 14, 7, 2.2, n ? '#7c90b4' : '#c4e0f6'); oval(x, a, b - 13.8, 5.4, 1.4, '#1c2438'); }
}
export function drawC14bBg(x, d, hor) { ({ c14b_stalk: drawStalk, c14b_house: drawHouse, c14b_hall: drawHall })[d.deco](x, hor, !!d.night); }
export function drawC14bFloorBg(x, d, hor) { ({ c14b_stalk: stalkFloor, c14b_house: houseFloor, c14b_hall: hallFloor })[d.deco](x, hor, !!d.night); }
