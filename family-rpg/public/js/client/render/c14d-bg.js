// 第148回 第4部 第3章 第4幕「わけあう日」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）
// ・c14d_deep … 谷の いちばん下: 岩かべに ほった 小さな 部屋が 何段も。1つに お皿 1まい と 帳面。まん中に 霧へ のぼる 階段
// ・c14d_big  … いちばん おく: 大きな お皿の もようの 丸い 広間。空の お皿が ういて いる。おくの 灯りは 1つだけ
// ・c14d_dawn … わけあう日の 夜明け: 谷の むこうから 日が のぼる。長い 食卓・4つの 国の 旗・灯りの ひも
//   どれも 夜（'…_night'）が ある
import { rnd, disc, oval, poly, box, grad, glow, hills, mistBand } from './c14a-bg.js';
const BW = 256, BH = 144, TAU = Math.PI * 2;
export const C14D_BG = {
  c14d_deep: { hi: 3, sky: ['#5c6c98', '#52608c', '#485480', '#404a74'], far: '#485480', near: '#323a60', ground: ['#6c7494', '#505878'], deco: 'c14d_deep' },
  c14d_big: { hi: 3, sky: ['#2c2a54', '#38366a', '#4a4884', '#6460a0'], far: '#38366a', near: '#242244', ground: ['#5a5884', '#403e66'], deco: 'c14d_big' },
  c14d_dawn: { hi: 3, sky: ['#6c8cd0', '#a8a4d8', '#f0b4b8', '#ffdc9c'], far: '#b89cb8', near: '#7a8a6c', ground: ['#dcc49c', '#b89a74'], deco: 'c14d_dawn' },
};
export const C14D_DECOS = new Set(Object.keys(C14D_BG));
const line = (x, pts, w, c, cap = 'round') => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = cap; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
const fade = (x, a, fn) => { x.globalAlpha = a; fn(); x.globalAlpha = 1; };
// 立てかけた お皿（正面）・ねかせた お皿
function plateUp(x, a, b, r, n, c, k = 1) { oval(x, a + r * 0.1, b + r * 0.14, r * k, r, 'rgba(10,8,30,0.4)'); oval(x, a, b, r * k, r, n ? '#98a2c8' : '#eef2fa'); x.strokeStyle = c; x.lineWidth = r * 0.13; x.beginPath(); x.ellipse(a, b, r * 0.82 * k, r * 0.82, 0, 0, TAU); x.stroke(); oval(x, a, b, r * 0.6 * k, r * 0.6, n ? '#808ab4' : '#d4dcec'); oval(x, a - r * 0.05 * k, b - r * 0.05, r * 0.52 * k, r * 0.52, n ? '#98a2c8' : '#f4f7fd'); oval(x, a - r * 0.4 * k, b - r * 0.52, r * 0.2 * k, r * 0.1, '#ffffff'); }
function plateLie(x, a, b, r, n, c, q = 0.36) { oval(x, a, b + r * 0.2, r * 1.06, r * q * 1.1, 'rgba(10,10,34,0.34)'); oval(x, a, b, r, r * q, n ? '#8690b8' : '#c4cee4'); oval(x, a, b - r * 0.07, r, r * q, n ? '#a4aed2' : '#f4f7fd'); x.strokeStyle = c; x.lineWidth = Math.max(0.5, r * 0.08); x.beginPath(); x.ellipse(a, b - r * 0.07, r * 0.83, r * q * 0.83, 0, 0, TAU); x.stroke(); oval(x, a, b - r * 0.05, r * 0.62, r * q * 0.62, n ? '#8e98be' : '#dbe2f0'); }
const RIMC = ['#4a78c8', '#d0604c', '#d8a040', '#4c9c78'];
function candle(x, a, b, s, n) { glow(x, a, b - 3 * s, 15 * s, '255,206,120', n ? 0.75 : 0.6); box(x, a - 1 * s, b - 2.4 * s, 2 * s, 2.6 * s, '#f4ecd8'); oval(x, a, b - 4 * s, 0.8 * s, 1.6 * s, '#ffc850'); oval(x, a, b - 3.6 * s, 0.4 * s, 0.8 * s, '#fffbe4'); }

// ── 谷の いちばん下 ──
function drawDeep(x, hor, n) {
  const W = n ? ['#262c4c', '#30385c', '#1a1e38', '#48527c'] : ['#4c5680', '#5e6a94', '#363e62', '#8490b8'], M = n ? '#6a7ab4' : '#c4d0ee';
  x.fillStyle = grad(x, 0, hor, W[1], W[0]); x.fillRect(0, 0, BW, hor + 2);
  // 岩の だん
  for (let r = 0; r < 4; r++) for (let i = 0; i < 17; i++) { const v = rnd(r * 19 + i, 2.7), a = i * 16 - 6 + rnd(r, 1.3) * 10; fade(x, 0.3, () => { box(x, a, r * 20 + 1 + v * 3, 14.6, 15, v > 0.5 ? W[1] : W[2]); }); }
  // 小さな 部屋（アーチの あな）: 1つに お皿 1まい・下に 帳面
  const room = (a, b, w, h, i) => { const D = n ? '#0e1024' : '#1c203e'; x.fillStyle = W[3]; x.beginPath(); x.moveTo(a - w / 2 - 1.6, b + 1); x.lineTo(a - w / 2 - 1.6, b - h * 0.6); x.quadraticCurveTo(a, b - h * 1.36, a + w / 2 + 1.6, b - h * 0.6); x.lineTo(a + w / 2 + 1.6, b + 1); x.fill();
    x.fillStyle = D; x.beginPath(); x.moveTo(a - w / 2, b); x.lineTo(a - w / 2, b - h * 0.58); x.quadraticCurveTo(a, b - h * 1.26, a + w / 2, b - h * 0.58); x.lineTo(a + w / 2, b); x.fill(); const lit = i % 5 === 1; if (lit) glow(x, a, b - h * 0.4, w * 0.8, '255,196,110', n ? 0.7 : 0.6);
    plateUp(x, a - w * 0.1, b - h * 0.44, h * 0.29, n, RIMC[i % 4]); { const q = a + w * 0.3, C = ['#8c4650', '#4c6a94', '#6a7a4c'][i % 3]; box(x, q - 2, b - 5.2, 3.6, 5.2, C); box(x, q - 2, b - 5.2, 0.7, 5.2, 'rgba(255,255,255,0.3)'); box(x, q - 1.1, b - 4, 2, 0.6, '#f0e0b8'); } if (lit) { box(x, a - w * 0.36, b - 2.4, 1.4, 2.4, '#f4ecd8'); oval(x, a - w * 0.36 + 0.7, b - 3.6, 0.7, 1.3, '#ffd060'); }
    box(x, a - w / 2 - 2.4, b, w + 4.8, 2.2, W[3]); box(x, a - w / 2 - 2.4, b + 2, w + 4.8, 1.2, W[2]); };
  let k = 0; for (const [b, h] of [[25, 17], [49, 18], [73, 18]]) for (let i = 0; i < 12; i++) { const a = 11 + i * 21.3; k++; if (a > 88 && a < 168) continue; room(a, b, 14.6, h, k + (b === 49 ? 2 : 0)); }
  // まん中: 霧の 上へ のぼる 階段
  { x.fillStyle = grad(x, 0, hor, n ? '#8494d0' : '#f0f4ff', n ? '#46548c' : '#9cacd4'); x.beginPath(); x.moveTo(96, hor + 2); x.lineTo(103, 0); x.lineTo(153, 0); x.lineTo(160, hor + 2); x.fill(); glow(x, 128, 8, 62, n ? '160,180,240' : '255,255,255', n ? 0.5 : 0.85);
    for (let i = 0; i < 17; i++) { const t = i / 17, y = hor + 1 - 76 * (1 - (1 - t) ** 1.35), w = 29 * (1 - t * 0.62), h = 5.2 * (1 - t * 0.7), a = 128 + Math.sin(t * 5) * 5 * t; fade(x, 1 - t * 0.78, () => { box(x, a - w, y - h, w * 2, h, n ? '#4a5482' : '#8c98be'); box(x, a - w, y - h, w * 2, h * 0.4, n ? '#7480b4' : '#dce4f6'); box(x, a - w, y - 0.5, w * 2, 0.6, n ? '#242a4a' : '#5a648c'); }); }
    for (const d of [-1, 1]) { const a = 128 + d * 36; box(x, a - 5, 6, 10, hor - 2, W[2]); box(x, a - 4.4, 6, 8, hor - 3, W[0]); box(x, a - 4.4, 6, 2.2, hor - 3, W[3]); box(x, a - 6.6, hor - 4, 13.2, 6, W[1]); box(x, a - 6.6, hor - 4, 13.2, 1.2, W[3]); box(x, a - 6.4, 2, 12.8, 5, W[1]); box(x, a - 6.4, 2, 12.8, 1.1, W[3]); candle(x, a, 33, 1.3, n); box(x, a - 3, 33, 6, 1.4, '#a07c3c'); } }
  mistBand(x, 5, 9, M, n ? 0.22 : 0.34, 1.7); mistBand(x, hor - 3, 6, M, n ? 0.16 : 0.26, 3.1);
}
function slabs(x, hor, C, sx = 1) { // 石だたみ（おくへ）
  x.fillStyle = grad(x, hor, BH, C[0], C[1]); x.fillRect(0, hor, BW, BH - hor); const Y = [0, 5, 12, 22, 35, 51, 70]; Y.forEach((y, r) => { box(x, 0, hor + y, BW, 0.5 + r * 0.14, C[2]); box(x, 0, hor + y + 0.6 + r * 0.14, BW, 0.4 + r * 0.06, C[3]); });
  for (let r = 0; r < 6; r++) for (let i = -9; i <= 9; i++) { const q = (y) => 128 + (i + (r % 2) * 0.5) * (15 + y * 0.62) * sx; line(x, [[q(Y[r]), hor + Y[r]], [q(Y[r + 1]), hor + Y[r + 1]]], 0.5 + r * 0.12, C[2]); const v = rnd(r * 23 + i, 1.9); if (v > 0.66) fade(x, 0.16, () => poly(x, [[q(Y[r]), hor + Y[r]], [q(Y[r]) + 15 + Y[r] * 0.62, hor + Y[r]], [q(Y[r + 1]) + 15 + Y[r + 1] * 0.62, hor + Y[r + 1]], [q(Y[r + 1]), hor + Y[r + 1]]], v > 0.83 ? '#ffffff' : C[2])); }
}
function deepFloor(x, hor, n) {
  slabs(x, hor, n ? ['#3c4468', '#2a3050', '#1c203a', '#505a86'] : ['#7e88ae', '#5c6690', '#444c74', '#a2aed0']); glow(x, 128, hor + 6, 70, n ? '150,170,235' : '240,246,255', n ? 0.34 : 0.5);
  // 1年に 1まい、まっすぐ ならんだ お皿
  for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const t = i / 6, y = hor + 5 + t ** 1.5 * 54, a = 128 + d * (46 + t ** 1.5 * 62), r = 3.6 + t * 7; plateLie(x, a, y, r, n, RIMC[(i + (d > 0 ? 2 : 0)) % 4]); }
  for (const [a, b, s] of [[84, 88, 0.9], [172, 88, 0.9], [44, 104, 1.5], [214, 108, 1.6]]) candle(x, a, b, s, n);
  mistBand(x, BH - 8, 9, n ? '#6a7ab4' : '#dce6fa', n ? 0.14 : 0.24, 2.3); mistBand(x, hor + 12, 6, n ? '#6a7ab4' : '#dce6fa', n ? 0.1 : 0.2, 5.1);
}
// ── いちばん おく ──
function drawBig(x, hor, n) {
  const W = n ? ['#1c1a3a', '#27254c', '#100f24', '#3e3c6c'] : ['#3a3870', '#484688', '#26244c', '#6a68a8'], G = n ? '130,140,220' : '186,196,255';
  x.fillStyle = grad(x, 0, hor, W[2], W[0], W[3]); x.fillRect(0, 0, BW, hor + 2);
  // おくの かべ: 帳面の たなが ぐるりと まるく
  for (let i = -8; i <= 8; i++) { const an = i / 8 * 1.32, a = 128 + Math.sin(an) * 140, w = 17 * Math.cos(an) + 2, sh = 0.32 + 0.5 * Math.abs(Math.sin(an)); box(x, a - w / 2, 8 + Math.abs(i) * -1.4, w, hor + 14, W[0]); for (let r = 0; r < 6; r++) { const y = 10 + r * 11.4 - Math.abs(i) * 0.9; box(x, a - w / 2 + 0.6, y, w - 1.2, 9.6, W[2]); let q = a - w / 2 + 1; let j = 0; while (q < a + w / 2 - 2) { const v = rnd(i * 31 + r * 7 + j, 2.1), bw = 1.2 + v * 1.4, bh = 6 + rnd(j + r, 3.3) * 2.6; if (v > 0.12) { box(x, q, y + 9.4 - bh, bw, bh, [n ? '#4a3048' : '#8a5468', n ? '#30406a' : '#5a74ac', n ? '#4e4a3c' : '#94886a', n ? '#38505c' : '#5c8c98'][(j + r + i + 16) % 4]); box(x, q, y + 9.4 - bh, 0.4, bh, 'rgba(255,255,255,0.24)'); } q += bw + 0.3; j++; } box(x, a - w / 2, y + 9.4, w, 1.5, W[3]); } fade(x, sh * 0.62, () => box(x, a - w / 2, 0, w, hor + 2, W[2])); box(x, a - w / 2 - 0.8, 0, 1.6, hor + 2, W[1]); box(x, a - w / 2 - 0.8, 0, 0.5, hor + 2, W[3]); }
  // うしろの あかるい 霧（黒い 影が はっきり 見える ように）
  glow(x, 128, 48, 104, G, n ? 0.72 : 0.92); glow(x, 128, 56, 60, G, n ? 0.5 : 0.6); for (let i = 0; i < 3; i++) for (let k = 0; k < 60; k++) { const P = (q) => { const an = q * TAU * 1.4 + i * 2.1, r = 14 + q * 78; return [128 + Math.cos(an) * r, 44 + Math.sin(an) * r * 0.44]; }, w = Math.sin((k + 0.5) / 60 * Math.PI); fade(x, 0.34 * w, () => { line(x, [P(k / 60), P((k + 1) / 60)], 0.3 + (1.7 - i * 0.3) * w, n ? '#8890d8' : '#e4e8ff', 'butt'); }); }
  // ういて いる 空の お皿
  for (const [a, b, r, k, t] of [[34, 22, 9, 0.62, -0.4], [62, 46, 6.4, 0.8, 0.3], [86, 14, 6, 0.5, 0.8], [172, 16, 6.6, 0.58, -0.6], [198, 44, 7, 0.84, 0.2], [226, 20, 10, 0.6, 0.5], [16, 56, 6, 0.7, 0.6], [242, 56, 6.4, 0.66, -0.5]]) { x.save(); x.translate(a, b); x.rotate(t); plateUp(x, 0, 0, r, n, RIMC[(a | 0) % 4], k); x.restore(); }
  mistBand(x, hor - 2, 7, n ? '#5a5ca0' : '#b4b8f0', n ? 0.24 : 0.34, 2.9); for (const a of [20, 236]) { box(x, a - 1.6, hor - 19, 3.2, 20, W[2]); box(x, a - 1.6, hor - 19, 1, 20, W[3]); oval(x, a, hor - 19, 5, 1.6, '#8a7040'); candle(x, a, hor - 19, 1.7, n); }
}
function bigFloor(x, hor, n) {
  const C = n ? ['#343260', '#232144', '#17162e', '#4a4880'] : ['#7270ac', '#4e4c84', '#383664', '#9290cc']; slabs(x, hor, C, 1.1); glow(x, 128, hor + 10, 104, n ? '130,140,220' : '200,206,255', n ? 0.4 : 0.55);
  // 床いっぱいの 大きな お皿の もよう
  const ring = (r, w, c, a) => fade(x, a, () => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.ellipse(128, hor + 30, r, r * 0.27, 0, 0, TAU); x.stroke(); }); fade(x, 0.3, () => oval(x, 128, hor + 30, 116, 31, n ? '#5a5a98' : '#d4d8f8')); ring(116, 2.4, n ? '#8c90cc' : '#f4f6ff', 0.7); ring(108, 1, n ? '#5a78c0' : '#5a84d4', 0.8); ring(78, 1.4, n ? '#8c90cc' : '#f4f6ff', 0.6);
  for (let i = 0; i < 28; i++) { const an = i / 28 * TAU, a = 128 + Math.cos(an) * 93, b = hor + 30 + Math.sin(an) * 93 * 0.27, s = 0.7 + (b - hor) / 70; fade(x, 0.75, () => { oval(x, a, b, 2.4 * s, 1.1 * s, ['#5a90dc', '#e0b04c', '#f0d870', '#5cb8a4'][i % 4]); oval(x, a - 0.5 * s, b - 0.3 * s, 0.9 * s, 0.4 * s, '#ffffff'); }); }
  for (const [a, b, r, i] of [[24, 96, 8, 0], [40, 126, 11, 1], [20, 132, 10, 2], [230, 98, 8, 3], [214, 128, 11, 0], [240, 134, 10, 1]]) { plateLie(x, a, b, r, n, RIMC[i]); if (i !== 1) plateLie(x, a + 0.8, b - r * 0.2, r * 0.92, n, RIMC[(i + 1) % 4]); }
}
// ── わけあう日の 夜明け ──
const FLAG = ['#4a90dc', '#e8a83c', '#f4d860', '#4cb89c'], SOFTC = (n) => (n ? '#9aa6e0' : '#fff4e4');
function house(x, a, y, w, h, r, n, i) { const wall = n ? '#4a4c78' : '#f4dcc0', sd = n ? '#383a62' : '#d8b498'; box(x, a, y - h, w, h, wall); box(x, a + w * 0.62, y - h, w * 0.38, h, sd); poly(x, [[a - 2.4, y - h + 0.8], [a + w * 0.2, y - h - w * 0.4], [a + w * 0.8, y - h - w * 0.4], [a + w + 2.4, y - h + 0.8]], r); poly(x, [[a - 2.4, y - h + 0.8], [a + w * 0.2, y - h - w * 0.4], [a + w * 0.36, y - h - w * 0.4], [a + w * 0.2, y - h + 0.8]], 'rgba(255,240,200,0.3)'); for (let k = 1; k < 4; k++) box(x, a - 1 + k * 0.4, y - h - w * 0.1 * k + 0.6, w + 2 - k * 1.6, 0.5, 'rgba(60,20,40,0.24)'); for (const q of [0.24, 0.66]) { const p = a + w * q - 2.4; box(x, p - 0.8, y - h * 0.68 - 0.8, 6.4, 7, n ? '#2a2648' : '#94684c'); box(x, p, y - h * 0.68, 4.8, 5.4, '#ffe49c'); box(x, p + 2, y - h * 0.68, 0.7, 5.4, '#a87850'); if (n || i % 2) glow(x, p + 2.4, y - h * 0.6, 11, '255,220,130', n ? 0.7 : 0.4); } }
function garland(x, a, ya, b, yb, sag, n, big = 1) { const P = (t) => [a + (b - a) * t, ya + (yb - ya) * t + Math.sin(t * Math.PI) * sag], L = []; for (let i = 0; i <= 24; i++) L.push(P(i / 24)); line(x, L, 0.6 * big, n ? '#c8b890' : '#8a6450'); const N = Math.round(Math.abs(b - a) / (9 * big)); for (let i = 0; i < N; i++) { const [p, q] = P((i + 0.5) / N), s = big; if (i % 3 === 2) { glow(x, p, q + 2.4 * s, 7 * s, '255,226,140', n ? 0.8 : 0.5); disc(x, p, q + 2.2 * s, 1.5 * s, '#ffe484'); disc(x, p - 0.4 * s, q + 1.7 * s, 0.6 * s, '#ffffff'); } else { const c = FLAG[(i * 3 + (big > 1 ? 1 : 0)) % 4]; poly(x, [[p - 2.7 * s, q], [p + 2.7 * s, q], [p, q + 6 * s]], c); poly(x, [[p - 2.7 * s, q], [p - 0.6 * s, q], [p, q + 6 * s]], 'rgba(255,255,255,0.32)'); } } }
function drawDawn(x, hor, n) {
  x.fillStyle = n ? grad(x, 0, hor, '#1c2660', '#3a3f86', '#7a6aa8', '#e0a0a8') : grad(x, 0, hor, '#5c8ad8', '#98a8e4', '#f4b8c0', '#ffd490', '#fff0b8'); x.fillRect(0, 0, BW, hor + 2); if (n) for (let i = 0; i < 46; i++) disc(x, rnd(i, 1.9) * BW, rnd(i, 3.1) * 40, 0.3 + rnd(i, 4.7) * 0.5, '#ffffff');
  // のぼる 日
  glow(x, 128, hor - 22, n ? 74 : 112, n ? '255,190,170' : '255,238,176', n ? 0.7 : 1); if (!n) { for (let i = 0; i < 16; i++) { const an = Math.PI + (i + 0.5) / 16 * Math.PI; fade(x, 0.2, () => poly(x, [[128, hor - 22], [128 + Math.cos(an - 0.05) * 170, hor - 22 + Math.sin(an - 0.05) * 170], [128 + Math.cos(an + 0.05) * 170, hor - 22 + Math.sin(an + 0.05) * 170]], '#fff8d8')); } disc(x, 128, hor - 21, 15, '#fff0b0'); disc(x, 128, hor - 21, 13, '#fffbe4'); }
  // うすい 雲
  for (const [a, b, w] of [[40, 16, 34], [92, 30, 22], [206, 12, 40], [176, 34, 24], [18, 38, 22], [238, 40, 22]]) { fade(x, n ? 0.4 : 0.86, () => { oval(x, a, b, w, 2.5, n ? '#8a80b8' : '#ffd8c8'); oval(x, a - w * 0.2, b - 1.8, w * 0.52, 2.8, n ? '#9c90c4' : '#fff0e4'); oval(x, a + w * 0.3, b - 1, w * 0.4, 2, n ? '#9c90c4' : '#ffe6d8'); }); }
  const H = n ? ['#4c4a80', '#3c3c6c', '#30345c'] : ['#c4a4c4', '#a498b0', '#8ea68c']; for (const d of [0, 1]) { const X = (v) => (d ? BW - v : v); poly(x, [[X(-2), hor], [X(-2), hor - 42], [X(16), hor - 45], [X(34), hor - 33], [X(54), hor - 30], [X(76), hor - 17], [X(104), hor - 12], [X(112), hor]], H[0]); poly(x, [[X(16), hor - 45], [X(34), hor - 33], [X(54), hor - 30], [X(60), hor - 27], [X(34), hor - 25], [X(14), hor - 36]], n ? '#6a5c94' : '#e8c0c4'); } hills(x, hor, 9, 3, 0.05, 1.1, H[1]); mistBand(x, hor - 13, 6, SOFTC(n), n ? 0.2 : 0.5, 1.7); hills(x, hor, 3, 2, 0.07, 2.2, H[2]);
  // 村の 家
  [[-6, 30, 26, '#d8705c'], [26, 22, 20, '#5a90cc'], [50, 19, 16, '#e0a848'], [186, 19, 16, '#6cb08c'], [207, 23, 20, '#d8705c'], [233, 30, 26, '#8a78c0']].forEach(([a, w, h, r], i) => house(x, a, hor + 1, w, h, n ? ['#7a4460', '#38507c', '#7a6458', '#3c6460', '#7a4460', '#50487c'][i] : r, n, i));
  // 旗の さお と ひも
  for (const a of [70, 186]) { box(x, a - 0.9, 10, 1.8, hor - 7, n ? '#584860' : '#9a6c4c'); box(x, a - 0.9, 10, 0.6, hor - 7, n ? '#8c7890' : '#dcae84'); disc(x, a, 9, 1.8, '#f0c860'); } garland(x, 70, 14, 186, 14, 16, n); garland(x, -4, 6, 70, 13, 10, n); garland(x, 186, 13, 260, 6, 10, n); mistBand(x, hor - 1, 4, SOFTC(n), n ? 0.18 : 0.42, 3.7);
}
const FOOD = [(x, a, b, s) => { oval(x, a, b, 5 * s, 2.6 * s, '#c87c34'); oval(x, a - s, b - 0.8 * s, 3.4 * s, 1.5 * s, '#eeb468'); for (const k of [-1.6, 0, 1.6]) line(x, [[a + k * s, b - 1.6 * s], [a + (k + 0.6) * s, b]], 0.5 * s, '#a45c20'); }, (x, a, b, s) => { for (const [p, q, c] of [[-2.4, 0, '#d84c40'], [1.8, 0.2, '#e87838'], [-0.2, -2, '#8cbc40'], [3.8, -0.8, '#a058b0']]) { disc(x, a + p * s, b + q * s, 2 * s, c); disc(x, a + (p - 0.6) * s, b + (q - 0.7) * s, 0.6 * s, 'rgba(255,255,255,0.8)'); } }, (x, a, b, s) => { box(x, a - 4 * s, b - 3.4 * s, 8 * s, 4 * s, '#fff4e4'); oval(x, a, b - 3.4 * s, 4 * s, 1.5 * s, '#ffffff'); for (const k of [-2, 0, 2]) disc(x, a + k * s, b - 4 * s, 0.9 * s, '#e84c5c'); box(x, a - 4 * s, b - 1.4 * s, 8 * s, 0.8 * s, '#f0a0a8'); }, (x, a, b, s) => { oval(x, a, b, 4.6 * s, 2 * s, '#d8743c'); oval(x, a, b - 0.5 * s, 3.8 * s, 1.4 * s, '#f4b05c'); for (const k of [-1.6, 0.4, 2]) disc(x, a + k * s, b - 0.6 * s, 0.7 * s, k > 0 ? '#5c9c48' : '#fff0c0'); }];
function dawnFloor(x, hor, n) {
  slabs(x, hor, n ? ['#6c6084', '#4c4468', '#38325a', '#8a7ca4'] : ['#f0d8ac', '#cca884', '#a8845e', '#fff0cc'], 1.2); glow(x, 128, hor + 4, 120, n ? '255,190,170' : '255,248,206', n ? 0.36 : 0.7);
  // 左右の 長い 食卓: 白い 布・ごちそう・席は どこも 空いて いない（いすに ひざかけ）
  for (const d of [-1, 1]) { const P = (t, u) => { const y = hor + 4 + t ** 1.4 * 62, o = 54 + t ** 1.4 * 40 + u * (13 + t * 27); return [128 + d * o, y]; }, cl = n ? ['#b0a8cc', '#8c84b0', '#6c6694'] : ['#fffaf0', '#ecdcc8', '#cdb49c']; const f = P(1.08, 0), g = P(1.08, 1), a = P(0, 0), b = P(0, 1); poly(x, [[a[0], a[1] + 2], [f[0] - d * 2, f[1] + 8], [f[0] + d * 40, BH + 8], [b[0], b[1] + 6]], 'rgba(60,30,40,0.2)'); poly(x, [a, [f[0], f[1]], [f[0], f[1] + 15], [a[0], a[1] + 4.6]], cl[1]); for (let i = 0; i < 9; i++) { const t = i / 8 * 1.05, p = P(t, 0), h = 4.6 + t ** 1.4 * 10; line(x, [[p[0], p[1] + 0.6], [p[0] - d * 0.4, p[1] + h]], 0.4 + t * 0.7, cl[2]); } poly(x, [a, f, g, b], cl[0]); line(x, [[a[0], a[1] + 1], [f[0], f[1] + 3]], 1.1, FLAG[d < 0 ? 0 : 1]);
    for (let i = 0; i < 6; i++) { const t = 0.05 + i * 0.185, s = 0.5 + t * 1.1, p = P(t, 0.52), q = P(t + 0.07, 0.2), r = P(t + 0.07, 0.86); plateLie(x, p[0], p[1], 6.4 * s, n, RIMC[i % 4], 0.42); FOOD[(i + (d > 0 ? 2 : 0)) % 4](x, p[0], p[1] - 1.4 * s, s * 0.9); for (const [w, z] of [q, r]) plateLie(x, w, z, 2.8 * s, n, '#6c98d8', 0.42); if (i % 2) { const [w, z] = P(t + 0.1, 0.42); box(x, w - 0.9 * s, z - 4.4 * s, 1.8 * s, 4 * s, '#f8f0dc'); oval(x, w, z - 5.6 * s, 0.7 * s, 1.4 * s, '#ffc850'); glow(x, w, z - 5 * s, 9 * s, '255,214,120', n ? 0.7 : 0.4); } } }
  // 紙ふぶき と 花びら
  for (let i = 0; i < 46; i++) { const a = rnd(i, 2.1) * BW, b = hor + 5 + rnd(i, 3.9) * (BH - hor - 8), s = 0.5 + (b - hor) / 60; if (Math.abs(a - 128) > 50 + (b - hor) * 0.5) continue; x.save(); x.translate(a, b); x.rotate(rnd(i, 5.3) * 3); box(x, -1 * s, -0.5 * s, 2 * s, 1 * s, [...FLAG, '#f08ca0'][i % 5]); x.restore(); }
}
export function drawC14dBg(x, d, hor) { ({ c14d_deep: drawDeep, c14d_big: drawBig, c14d_dawn: drawDawn })[d.deco](x, hor, !!d.night); }
export function drawC14dFloorBg(x, d, hor) { ({ c14d_deep: deepFloor, c14d_big: bigFloor, c14d_dawn: dawnFloor })[d.deco](x, hor, !!d.night); }
