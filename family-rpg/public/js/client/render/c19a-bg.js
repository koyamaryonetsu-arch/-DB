// 第6部 第2章 第1幕（絵の 係）の 戦いの 背景 4まい（c18-bg.js から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）※ ネタバレ注意
// ・c19a_tane … 種の 森: 世界中の 種から 出た、色も 形も ちがう 木と 花・おくに 何百の 花だん・風が 無くて 宙に とまった 綿毛
// ・c19a_ana … 根の 穴（ねこそぎ）: 森の 一番 低い 所。まわりの 木が みんな 内がわへ かたむく・土の わん
// ・c19a_ame … 段の 水路（雨の 島）: 石がきの 段・段ごとに 落ちる 水・細い 雨・上に ふせた 船
// ・c19a_ue … 一番 上の 段（ながあめ）: 水を はった 平らな 段・下に 見える 根の 海・低い 雲
// まん中（x 70〜190）は 静かに。色は 土地の 絵（tiles-c19a.js）と 大写し（c19a-cut-*.js）と おなじ
import { rnd, disc, oval, poly, grad, glow } from './c14a-bg.js';
import { line, sky, smooth, leaf } from './c15d-bg-kit.js';
const BW = 256, BH = 144, TAU = Math.PI * 2, { sin, cos, abs, max, min } = Math;
export const C19A_BGS = {
  c19a_tane: { hi: 3, sky: ['#8ec4c4', '#b4dacb', '#d8ebd0', '#e8f0d2'], far: '#9fc6a4', near: '#6e9a6a', ground: ['#8aa862', '#5a7844'], deco: 'c19a_tane', foot: ['34,54,28', 0.36] },
  c19a_ana: { hi: 3, sky: ['#48685c', '#628670', '#86a583', '#9cb48c'], far: '#56765c', near: '#34503c', ground: ['#7a5e46', '#46342a'], deco: 'c19a_ana', foot: ['26,18,12', 0.44] },
  c19a_ame: { hi: 3, sky: ['#76889a', '#92a4b0', '#b0bec4', '#c4ced0'], far: '#8b9ca4', near: '#5f7078', ground: ['#7c9682', '#526a5e'], deco: 'c19a_ame', foot: ['28,40,46', 0.36] },
  c19a_ue: { hi: 3, sky: ['#4e5c70', '#6c7c8e', '#93a3ae', '#bccaca'], far: '#7d9299', near: '#56686e', ground: ['#9ab4bc', '#5c7480'], deco: 'c19a_ue', foot: ['24,36,46', 0.36] },
};
const near = (hor, k) => hor + 1 + k ** 1.5 * (BH - hor), path = (f, a, b, s = 2) => { const L = []; for (let i = a; i <= b + 1e-6; i += s) L.push(f(i)); return L; };
const clip = (x, L, fn) => { x.save(); x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.clip(); fn(); x.restore(); };
const limb = (x, P, w0, w1, C) => { // 太さの かわる 棒。C … [ふち, 体, 光, 影]
  const n = P.length - 1, W = (i) => w0 + (w1 - w0) * i / n, side = (g) => { const A = [], B = []; P.forEach(([a, b], i) => { const p = P[max(0, i - 1)], q = P[min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = W(i) / 2 + g, u = -(q[1] - p[1]) / l * w, v = (q[0] - p[0]) / l * w; A.push([a + u, b + v]); B.unshift([a - u, b - v]); }); return [...A, ...B]; };
  poly(x, side(0.45), C[0]); poly(x, side(0), C[1]); const m = (k) => P.map(([a, b], i) => [a + W(i) * k, b]), w = max(w0, w1); clip(x, side(0), () => { line(x, m(0.32), w * 0.42, C[3]); line(x, m(-0.24), w * 0.18, C[2]); });
};
const veil = (x, y0, y1, c, a0, a1) => { x.fillStyle = grad(x, y0, y1, `rgba(${c},${a0})`, `rgba(${c},${a1})`); x.fillRect(0, y0, BW, y1 - y0 + 1); };
const blot = (x, a, y, w, h, s, c) => smooth(x, Array.from({ length: 11 }, (_, i) => { const t = i / 11 * TAU, r = 0.78 + rnd(i, s) * 0.4; return [a + cos(t) * w * r, y + sin(t) * h * r]; }), c);
const tuft = (x, a, y, h, C, s, n = 5) => { for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1; line(x, [[a + u * h * 0.22, y], [a + u * h * 0.4, y - h * 0.6], [a + u * h * 0.72, y - h * (0.82 + rnd(i, s) * 0.3)]], max(0.35, h * 0.07), C[i % C.length]); } };
const puffball = (x, a, y, r, k = 1) => { for (let i = 0; i < 20; i++) { const t = i / 20 * TAU, q = r * (0.86 + (i % 2) * 0.16); line(x, [[a + cos(t) * r * 0.2, y + sin(t) * r * 0.2], [a + cos(t) * q, y + sin(t) * q]], max(0.25, r * 0.045), `rgba(248,252,240,${0.75 * k})`); for (const d of [-0.12, 0.12]) line(x, [[a + cos(t) * q * 0.86, y + sin(t) * q * 0.86], [a + cos(t + d) * q * 1.08, y + sin(t + d) * q * 1.08]], max(0.2, r * 0.03), `rgba(255,255,250,${0.8 * k})`); } oval(x, a, y, r * 0.24, r * 0.22, '#a89464'); oval(x, a - r * 0.05, y - r * 0.06, r * 0.14, r * 0.12, '#d2c08c'); };
const flyer = (x, a, y, r, an) => { const c = cos(an), s = sin(an), P = (u, v) => [a + c * u - s * v, y + s * u + c * v]; line(x, [P(0, 0), P(0, r * 1.2)], max(0.25, r * 0.08), 'rgba(140,120,80,0.8)'); const q = P(0, r * 1.36); oval(x, q[0], q[1], r * 0.12, r * 0.24, '#7c5c34'); for (let i = -3; i <= 3; i++) line(x, [P(0, 0), P(sin(i * 0.36) * r, -cos(i * 0.36) * r * 0.7)], max(0.22, r * 0.055), 'rgba(255,255,248,0.92)'); };
// 葉の しげみ: 大きな 影の かたまりの 上に、小さい 葉を たくさん（左上ほど 明るい）。C … [影, 中, 光]
const mass = (x, l, C, s = 0) => {
  for (const [a, b, r] of l) blot(x, a, b + r * 0.12, r * 1.02, r * 0.84, a, C[0]);
  for (const [k, [a, b, r]] of l.entries()) { const n = Math.round(10 + r * 5), z = max(0.7, r * 0.13); for (let i = 0; i < n; i++) { const u = i / n, t = rnd(i, k * 7 + s) * TAU, q = Math.sqrt(rnd(i, k * 7 + s + 1)) * r * 0.98, X = a + cos(t) * q, Y = b + sin(t) * q * 0.84, lit = (-(X - a) * 0.5 - (Y - b)) / r + (rnd(i, k + s + 2) - 0.5) * 0.8; if (u < 0.3 && lit > 0.3) continue; x.save(); x.translate(X, Y); x.rotate(rnd(i, k + s + 3) * 3); oval(x, 0, 0, z * (0.9 + rnd(i, s) * 0.6), z * 0.5, lit > 0.42 ? C[2] : lit > -0.24 ? C[1] : C[3] || C[1]); x.restore(); } }
};
// 雲: まるい こぶを 重ねて、下がわに 影。まるの 光は ぼかす
const bank = (x, l, C) => { for (const [a, b, r] of l) oval(x, a, b, r * 1.3, r * 0.86, C[0]); for (const [a, b, r] of l) { oval(x, a - r * 0.08, b - r * 0.16, r * 1.2, r * 0.74, C[1]); x.globalAlpha = 0.34; oval(x, a - r * 0.16, b - r * 0.3, r * 0.94, r * 0.5, C[2]); oval(x, a - r * 0.24, b - r * 0.4, r * 0.6, r * 0.28, C[2]); x.globalAlpha = 1; } };
// 色ちがいの 木: 幹と、まるい 葉の かたまり
const TR = [['#28503a', '#4a8052', '#92b978', '#386a48'], ['#6c4426', '#ae763e', '#e0b470', '#8a5a30'], ['#573450', '#965e80', '#d2a0b4', '#744868'], ['#34526a', '#688ea2', '#aecdd2', '#4a7086'], ['#5e5c24', '#98944a', '#d4cc86', '#7a7634'], ['#74382f', '#b26658', '#e0a690', '#904c42']];
const tree = (x, a, y, h, w, m, s, B, lean = 0) => { const top = [a + lean, y - h]; limb(x, [[a, y], [a + lean * 0.3 + (rnd(s, 1) - 0.5) * w * 0.3, y - h * 0.4], [a + lean * 0.7, y - h * 0.78]], w * 0.2, w * 0.11, B); for (const d of [-1, 1]) line(x, [[a + lean * 0.6, y - h * 0.62], [a + lean * 0.8 + d * w * 0.3, y - h * 0.86]], w * 0.07, B[1]); mass(x, Array.from({ length: 7 }, (_, i) => [top[0] + (rnd(i, s + 2) - 0.5) * w * 1.05, top[1] + (rnd(i, s + 3) - 0.35) * w * 0.55, w * (0.24 + rnd(i, s + 4) * 0.14)]), TR[m]); };
const LFG = ['#2e5436', '#517e46', '#96b96c'];
const flower = (x, a, y, h, r, c, c2, s, lean = 0) => { // 形は s で かわる: 皿・つりがね・かさ・穂・細い 花びら
  line(x, [[a, y], [a + lean * 0.4, y - h * 0.55], [a + lean, y - h]], max(0.5, r * 0.16), '#4a7040'); leaf(x, a + lean * 0.3, y - h * 0.38, -0.55, r * 2, r * 0.34, LFG); leaf(x, a + lean * 0.2, y - h * 0.22, 3.75, r * 1.9, r * 0.32, LFG); const X = a + lean, Y = y - h, f = s % 5, d = mixc(c, 0.62);
  if (f === 0) { for (let i = 0; i < 11; i++) { const t = i / 11 * TAU, q = 0.86 + rnd(i, s) * 0.3; x.save(); x.translate(X, Y); x.scale(1, 0.62); x.rotate(t); smooth(x, [[r * 0.1, -r * 0.1], [r * 0.6 * q, -r * 0.2], [r * q, 0], [r * 0.6 * q, r * 0.2], [r * 0.1, r * 0.1]], sin(t) > 0 ? c2 : c); x.restore(); } oval(x, X, Y, r * 0.28, r * 0.2, '#6c4a28'); oval(x, X, Y - r * 0.06, r * 0.18, r * 0.1, '#c89c4c'); }
  else if (f === 1) for (let i = 0; i < 6; i++) { const q = i / 6, X1 = X - lean * q * 0.5 + (i % 2 ? 1 : -1) * r * 0.36, Y1 = Y + q * r * 2.4, z = r * (0.28 + q * 0.2); line(x, [[X - lean * q * 0.5, Y1 - z], [X1, Y1 - z * 0.4]], 0.4, '#4a7040'); smooth(x, [[X1 - z * 0.3, Y1 - z * 0.6], [X1 + z * 0.3, Y1 - z * 0.6], [X1 + z * 0.62, Y1 + z * 0.7], [X1, Y1 + z * 0.5], [X1 - z * 0.62, Y1 + z * 0.7]], c); line(x, [[X1 - z * 0.2, Y1 - z * 0.3], [X1 - z * 0.32, Y1 + z * 0.4]], z * 0.24, c2); }
  else if (f === 2) { for (let i = 0; i < 9; i++) { const t = -PI2 + (i / 8 - 0.5) * 2.4, p = [X + cos(t) * r * 1.05, Y + sin(t) * r * 0.7 + r * 0.3]; line(x, [[X, Y + r * 0.7], p], 0.32, '#5c7c44'); for (let q = 0; q < 5; q++) oval(x, p[0] + (rnd(i * 5 + q, s) - 0.5) * r * 0.36, p[1] + (rnd(i * 5 + q, s + 1) - 0.5) * r * 0.24, r * 0.1, r * 0.08, q % 2 ? c : c2); } }
  else if (f === 3) for (let i = 0; i < 26; i++) { const q = i / 26, w = r * 0.34 * sin((q * 0.8 + 0.16) * Math.PI); oval(x, X - lean * q * 0.4 + (rnd(i, s) - 0.5) * 2 * w, Y - r * 0.5 + q * r * 2.6, r * 0.13, r * 0.11, i % 3 ? c : i % 2 ? c2 : d); }
  else { for (let i = 0; i < 7; i++) { const t = -PI2 + (i / 6 - 0.5) * 2.7; smooth(x, [[X, Y + r * 0.4], [X + cos(t - 0.2) * r * 0.7, Y + r * 0.3 + sin(t - 0.2) * r * 0.8], [X + cos(t) * r * 1.1, Y + r * 0.3 + sin(t) * r * 1.1], [X + cos(t + 0.2) * r * 0.7, Y + r * 0.3 + sin(t + 0.2) * r * 0.8]], i % 2 ? c2 : c); } smooth(x, [[X - r * 0.2, Y + r * 0.2], [X + r * 0.2, Y + r * 0.2], [X + r * 0.1, Y + r * 0.7], [X - r * 0.1, Y + r * 0.7]], LFG[1]); }
};
const PI2 = Math.PI / 2, mixc = (c, k) => { const v = parseInt(c.slice(1), 16); return `rgb(${[16, 8, 0].map((z) => Math.round(((v >> z) & 255) * k)).join(',')})`; };
const FC = [['#a4525e', '#d48e90'], ['#b47c38', '#e0b66a'], ['#645f96', '#a09cc4'], ['#c4c0a8', '#f0eedc'], ['#3e7c8a', '#84b4b8']];

// ───── 種の 森 ─────
function taneBack(x, hor, n) {
  sky(x, hor, n ? ['#27404e', '#3a5a60', '#587a70', '#6c8a74'] : C19A_BGS.c19a_tane.sky); glow(x, 128, 34, 100, n ? '170,210,210' : '255,255,226', n ? 0.2 : 0.55);
  // 何百の 花だん: 遠い 斜面の しま
  for (let r = 0; r < 6; r++) { const y = 41 + r * 4.6; smooth(x, [[-10, y + 16], [30, y + 3], [90, y - 3 + r * 0.4], [150, y - 1], [214, y + 4], [270, y + 16]], `rgba(${['126,170,132', '136,180,130', '122,166,118'][r % 3]},${n ? 0.42 : 0.7})`); for (let i = 0; i < 44; i++) { const u = i / 43, a = 10 + u * 236, q = y + ((u - 0.44) * 2) ** 2 * 8 + 1.4; x.globalAlpha = (n ? 0.4 : 0.8) * (0.5 + r * 0.09); oval(x, a, q, 1.7 + r * 0.16, 0.6 + r * 0.06, FC[(i + r * 2 + Math.floor(rnd(i, r) * 2)) % 5][1]); } x.globalAlpha = 1; }
  veil(x, 26, hor, n ? '50,76,80' : '226,240,212', 0.12, 0.42);
  // おくの 木（色が みんな ちがう）
  const B0 = ['#7a8c70', '#8c9c7e', '#b0bc9c', '#76866c']; for (const [a, h, w, m] of [[48, 42, 20, 4], [70, 33, 15, 0], [92, 26, 12, 3], [166, 27, 12, 1], [186, 34, 16, 2], [210, 43, 20, 0]]) tree(x, a, hor + 1, h, w, m, a, B0); veil(x, 10, hor + 1, n ? '44,70,74' : '224,238,208', 0.24, 0.5);
  // 左右の 大きな 木・花・綿毛の 草
  const B1 = ['#33261c', '#7a5c42', '#b4906a', '#4c3828']; limb(x, [[10, hor + 10], [13, 50], [6, 20], [10, -6]], 17, 12, B1); limb(x, [[12, 46], [28, 32], [48, 26]], 6, 2, B1); mass(x, [[0, 4, 17], [22, 2, 15], [42, 12, 13], [56, 20, 9], [30, 20, 10], [8, 18, 13]], n ? ['#1e3a30', '#38604a', '#6c9870'] : TR[0]); limb(x, [[248, hor + 8], [243, 48], [250, 18], [246, -6]], 15, 11, B1); limb(x, [[244, 44], [228, 34], [212, 30]], 5.4, 1.8, B1); mass(x, [[256, 6, 16], [236, 2, 15], [216, 10, 12], [202, 22, 8], [226, 20, 10], [246, 20, 12]], n ? ['#4a2c40', '#7c5068', '#b08c9c'] : TR[2]);
  for (const [a, h, r, k, s, l] of [[34, 34, 6.4, 0, 1, -4], [22, 22, 5, 2, 2, 3], [50, 19, 4.6, 3, 3, 3], [222, 31, 6, 1, 4, 4], [236, 21, 5.4, 4, 5, -3], [206, 17, 4.4, 0, 6, -2]]) flower(x, a, hor + 6, h, r, ...FC[k], s, l);
  for (const [a, h, r] of [[60, 26, 6.4], [43, 47, 8], [214, 45, 7.6], [196, 23, 5.6]]) { line(x, [[a, hor + 4], [a + 1.4, hor - h * 0.5], [a, hor - h + r * 0.2]], 0.9, '#7a9a5c'); puffball(x, a, hor - h, r, n ? 0.6 : 1); }
  for (let i = 0; i < 26; i++) { const a = 8 + rnd(i, 11) * 240, y = 8 + rnd(i, 12) * (hor - 26), r = abs(a - 128) < 54 ? 1.6 : 2 + rnd(i, 13) * 2.2; flyer(x, a, y, r, (rnd(i, 14) - 0.5) * 0.9); } // 宙に とまった 綿毛
}
function taneFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, ...(n ? ['#48644a', '#2c4030'] : ['#a0bc70', '#64844a'])); x.fillRect(0, hor, BW, BH - hor);
  for (let i = 0; i < 60; i++) { const k = rnd(i, 21), r = 5 + k * 14; x.globalAlpha = 0.16; oval(x, rnd(i, 22) * 270 - 8, near(hor, k), r, r * 0.24, i % 2 ? '#c8dc92' : '#4c6a3a'); } x.globalAlpha = 1;
  // ふまれて 土が 見える 所: 1まいの 形に しない。ぼけた むらを 重ねる
  for (let i = 0; i < 26; i++) { const k = rnd(i, 27), y = hor + 4 + k * (BH - hor - 4), r = 16 + k * 24 + rnd(i, 28) * 14, c = n ? '110,100,76' : i % 4 ? '190,164,112' : '150,120,80'; x.save(); x.translate(128 + (rnd(i, 29) - 0.5) * (74 + k * 50), y); x.scale(1, 0.2 + rnd(i, 30) * 0.1); glow(x, 0, 0, r, c, i % 4 ? 0.34 : 0.2); x.restore(); }
  x.save(); x.translate(128, hor + 32); x.scale(1, 0.26); glow(x, 0, 0, 104, '255,252,220', n ? 0.12 : 0.4); x.restore();
  for (let i = 0; i < 90; i++) { const k = rnd(i, 23), a = rnd(i, 24) * BW, y = near(hor, k), mid = abs(a - 128) < 62; if (mid && i % 3) continue; tuft(x, a, y, 2 + k * 4.4, n ? ['#3c5a40', '#587a54'] : ['#5c8444', '#8cb45c', '#c0d880'], i, 3); }
  for (let i = 0; i < 46; i++) { const k = 0.06 + rnd(i, 25) * 0.94, a = rnd(i, 26) * BW, y = near(hor, k), c = FC[i % 5], r = 0.7 + k * 1.5; if (abs(a - 128) < 64) { oval(x, a, y, r * 0.7, r * 0.34, '#7a5c38'); continue; } for (let q = 0; q < 4; q++) oval(x, a + cos(q * 1.57 + i) * r * 0.7, y - r + sin(q * 1.57 + i) * r * 0.5, r * 0.55, r * 0.42, c[q % 2]); disc(x, a, y - r, r * 0.3, '#f0d070'); } // 小さい 花・こぼれた 種
  for (const [a, y, h, r, k, s, l] of [[14, BH + 2, 30, 8, 1, 7, 3], [34, BH + 4, 19, 6, 4, 8, -3], [243, BH + 2, 31, 8, 0, 9, -4], [222, BH + 4, 18, 6, 2, 10, 3]]) flower(x, a, y, h, r, ...FC[k], s, l);
}

// ───── 根の 穴 ─────
function anaBack(x, hor, n) {
  sky(x, hor, n ? ['#1c2c30', '#2a4040', '#3e564c', '#4c6452'] : C19A_BGS.c19a_ana.sky); glow(x, 128, 22, 80, n ? '140,180,170' : '226,240,190', n ? 0.18 : 0.5);
  // 内がわへ かたむいた 木: おく → 手前。葉は 上で とぎれる
  const row = (L, B, m, h) => { for (const [a, w, l] of L) { const s = a < 128 ? 1 : -1; limb(x, path((t) => [a + s * l * (1 - t / hor) ** 1.3, t], -8, hor + 4, 6).map(([p, q]) => [Number.isFinite(p) ? p : a, q]), w * 0.8, w * 1.15, B); limb(x, [[a + s * l * 0.42, hor * 0.44], [a + s * (l * 0.6 + 8), hor * 0.26], [a + s * (l + 16), hor * 0.2]], w * 0.4, w * 0.12, B); mass(x, Array.from({ length: 5 }, (_, i) => [a + s * (l * 0.9 + 6 + rnd(i, a) * 16) - s * 6, h + rnd(i, a + 1) * 12, 7 + rnd(i, a + 2) * 5]), m); } };
  row([[74, 3.4, 20], [96, 2.8, 14], [160, 2.8, 14], [182, 3.4, 20]], ['#5e7a64', '#6e8a70', '#90a886', '#587060'], ['#5e8068', '#7c9c78', '#a4bc90'], 0); veil(x, 0, hor, n ? '40,60,60' : '176,200,160', 0.2, 0.42);
  row([[44, 6, 32], [212, 6, 32], [62, 4.4, 24], [194, 4.4, 24]], ['#2e3c32', '#53604a', '#80896a', '#3a4638'], ['#34523c', '#527650', '#86a468'], -4); veil(x, 0, hor, n ? '40,60,60' : '168,190,150', 0.04, 0.2);
  row([[14, 14, 40], [243, 14, 40]], ['#1c1812', '#4a3a2c', '#7c6248', '#2c2219'], ['#1e3628', '#355840', '#64884e'], -6);
  // ひきつった 根: 木の 根もとから まん中へ 張る
  poly(x, [[-4, hor + 2], [40, hor - 6], [84, hor - 1], [128, hor + 1], [172, hor - 1], [216, hor - 6], [260, hor + 2], [260, hor + 6], [-4, hor + 6]], n ? '#3a2e26' : '#6a5240');
  for (const [a, b, y, w] of [[12, 92, 5, 3.4], [30, 80, 8, 2], [244, 164, 5, 3.4], [226, 176, 8, 2]]) for (const [z, c, o] of [[1, '#33271e', 0], [0, '#a8987e', 0], [-1.6, '#d6c9ae', -0.4]]) line(x, path((u) => [a + (b - a) * u, hor - 5 + u * (y + 2) + sin(u * 7 + a) * 0.9 + o], 0, 1, 0.1), max(0.5, w + z), c);
}
function anaFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, ...(n ? ['#4c3c30', '#2a201a'] : ['#8a6c50', '#4e3a2c'])); x.fillRect(0, hor, BW, BH - hor); const cx = 128, cy = hor + 28;
  for (let i = 7; i > 0; i--) { const r = 26 + i * 16; x.globalAlpha = 0.2; smooth(x, path((t) => { const a = t / 26 * TAU, q = r * (1 + sin(a * 4 + i) * 0.04); return [cx + cos(a) * q, cy + sin(a) * q * 0.27]; }, 0, 25, 1), i % 2 ? '#a88866' : '#3a2a20'); } x.globalAlpha = 1; // 土の わん
  for (let i = 0; i < 46; i++) { const k = rnd(i, 31), a = rnd(i, 32) * BW, y = near(hor, k), r = 2 + k * 5; if (abs(a - cx) < 56 && i % 4) continue; const q = rnd(i, 33) * 0.6; poly(x, [[a - r, y], [a - r * 0.6, y - r * 0.6], [a + r * 0.2, y - r * (0.7 + q * 0.4)], [a + r, y - r * 0.3], [a + r * 0.9, y + r * 0.1]], '#3a2a20'); poly(x, [[a - r * 0.8, y - r * 0.1], [a - r * 0.5, y - r * 0.55], [a + r * 0.2, y - r * (0.62 + q * 0.4)], [a + r * 0.1, y - r * 0.15]], '#a08060'); poly(x, [[a + r * 0.2, y - r * (0.62 + q * 0.4)], [a + r * 0.9, y - r * 0.28], [a + r * 0.8, y], [a + r * 0.1, y - r * 0.15]], '#6e5440'); } // 土の かたまり
  for (let i = 0; i < 26; i++) { const t = i / 26 * TAU + rnd(i, 34) * 0.2, r0 = 62 + rnd(i, 35) * 24, L = 24 + rnd(i, 36) * 34, P = path((u) => { const r = r0 + L * u, w = t + sin(u * 5 + i) * 0.04; return [cx + cos(w) * r, cy + sin(w) * r * 0.27]; }, 0, 1, 0.2); line(x, P, 1.1, 'rgba(40,28,20,0.5)'); line(x, P.map(([a, b]) => [a, b - 0.5]), 0.6, i % 3 ? '#dccfb6' : '#b8a688'); } // 土に のびた ひげ
  x.save(); x.translate(cx, cy); x.scale(1, 0.26); glow(x, 0, 0, 92, '240,226,180', n ? 0.1 : 0.28); x.restore(); x.fillStyle = grad(x, hor, hor + 9, 'rgba(24,18,12,0.5)', 'rgba(24,18,12,0)'); x.fillRect(0, hor, BW, 9);
  for (const [a, y, an, L, m] of [[26, BH - 9, -0.4, 19, 0], [46, BH - 4, 3.5, 14, 4], [230, BH - 10, 3.6, 20, 0], [212, BH - 4, -0.3, 13, 1]]) leaf(x, a, y, an, L, L * 0.26, [TR[m][0], TR[m][1], TR[m][2]]);
}

// ───── 段の 水路 ─────
const ST = ['#3c474c', '#6c7c80', '#93a2a2', '#4e5c62'];
// 石がき 1段: 上の ふちは 明るい 線。y … ふち、h … たかさ
const wall = (x, L, h, C, s, a = 1) => {
  const at = (u) => { const i = min(L.length - 2, Math.floor(u * (L.length - 1))), t = u * (L.length - 1) - i; return [L[i][0] + (L[i + 1][0] - L[i][0]) * t, L[i][1] + (L[i + 1][1] - L[i][1]) * t]; }, B = [...L, ...[...L].reverse().map(([p, q]) => [p, q + h])]; x.globalAlpha = a; poly(x, B, C[3]);
  clip(x, B, () => { const W = L[L.length - 1][0] - L[0][0], n = max(1, Math.round(h / 4)); for (let r = 0; r < n; r++) { const k = Math.round(W / (h / n * 2)); for (let i = 0; i <= k; i++) { const u = min(1, max(0, (i + (r % 2) * 0.5 + (rnd(i, s + r) - 0.5) * 0.3) / k)), [p, q] = at(u), w = W / k * 0.46, v = h / n; oval(x, p, q + (r + 0.5) * v, w, v * 0.44, rnd(i, s + r + 9) > 0.5 ? C[1] : C[0]); oval(x, p - w * 0.2, q + (r + 0.36) * v, w * 0.6, v * 0.2, C[2]); } } x.globalAlpha = a * 0.45; poly(x, [...L.map(([p, q]) => [p, q + h * 0.62]), ...[...L].reverse().map(([p, q]) => [p, q + h + 1])], '#26323a'); });
  x.globalAlpha = a; line(x, L.map(([p, q]) => [p, q - 0.6]), 1.7, '#8fae78'); line(x, L.map(([p, q]) => [p, q - 1.2]), 0.6, '#d6e6b4'); x.globalAlpha = 1;
};
const fall = (x, a, y, w, h, al = 1) => { x.globalAlpha = al; poly(x, [[a - w / 2, y], [a + w / 2, y], [a + w * 0.62, y + h], [a - w * 0.62, y + h]], '#9cc6d0'); for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5 - 0.5; line(x, [[a + u * w, y + rnd(i, a) * 2], [a + u * w * 1.16, y + h - rnd(i, a + 1) * h * 0.3]], max(0.3, w * 0.08), i % 2 ? '#e8f6f6' : '#78aab8'); } oval(x, a, y + h, w * 0.86, max(0.7, w * 0.14), '#eefafa'); x.globalAlpha = 1; };
const rain = (x, y1, n, s, a, l) => { for (let i = 0; i < n; i++) { const p = rnd(i, s) * 270, q = rnd(i, s + 1) * y1 - 6, L = l * (0.7 + rnd(i, s + 2) * 0.6); line(x, [[p, q], [p - L * 0.09, q + L]], 0.32, `rgba(232,244,248,${a * (0.5 + rnd(i, s + 3) * 0.5)})`); } };
const hull = (x, a, y, w, C) => { const h = w * 0.36; smooth(x, [[a - w / 2, y], [a - w * 0.45, y - h * 0.6], [a - w * 0.2, y - h * 1.02], [a + w * 0.16, y - h * 1.04], [a + w * 0.44, y - h * 0.62], [a + w / 2, y], [a, y + h * 0.05]], C[0]); smooth(x, [[a - w * 0.48, y - 0.4], [a - w * 0.43, y - h * 0.58], [a - w * 0.19, y - h * 0.96], [a + w * 0.15, y - h * 0.98], [a + w * 0.42, y - h * 0.6], [a + w * 0.48, y - 0.4]], C[1]); line(x, [[a - w * 0.3, y - h * 0.86], [a, y - h * 1.0], [a + w * 0.3, y - h * 0.84]], w * 0.024, C[2]); for (const u of [0.24, 0.46, 0.68]) line(x, [[a - w * (0.48 - u * 0.1), y - h * u], [a, y - h * (u + 0.1)], [a + w * (0.48 - u * 0.1), y - h * u]], max(0.3, w * 0.01), C[0]); };
function ameBack(x, hor, n) {
  sky(x, hor, n ? ['#2a3442', '#3a4654', '#525f6a', '#64727a'] : C19A_BGS.c19a_ame.sky); for (let i = 0; i < 26; i++) { const a = rnd(i, 41) * 280 - 12, y = 2 + rnd(i, 42) * 18; x.globalAlpha = 0.34; oval(x, a, y, 18 + rnd(i, 43) * 20, 4 + rnd(i, 44) * 4, i % 3 ? (n ? '#38434f' : '#7e8f9e') : (n ? '#5c6a76' : '#c2ccd0')); } x.globalAlpha = 1;
  const al = n ? 0.7 : 1, F = ['#7f9096', '#92a2a6', '#b0bcbc', '#76868e']; hull(x, 126, 28, 46, n ? ['#3c464c', '#59656a', '#8c9898'] : ['#76858c', '#9aa6a6', '#ccd2cc']);
  // 遠い 段 → 近い 段（おくほど うすい）
  const T = [[29, 5, 86], [36, 5.6, 112], [44, 6.6, 146], [53, 7.6, 190], [63, 9, 240]]; for (const [i, [y, h, w]] of T.entries()) { const L = path((u) => [128 + u * w * 0.5, y + u * u * (3 + i) + sin(u * 6 + i) * 0.5], -1, 1, 0.1); poly(x, [[L[0][0], L[0][1] + h], ...L.map(([a, b]) => [a, b - 1]), [L.at(-1)[0], L.at(-1)[1] + h]], '#9fb49c'); wall(x, L, h, F.map((c, q) => (n ? ['#465258', '#54626a', '#74848a', '#3e4a52'][q] : c)), i * 7 + 3, al); for (const u of [[-0.3, 0.5], [0.4, -0.14], [-0.56, 0.24], [0.1, 0.5], [-0.3, 0.24]][i]) fall(x, 128 + u * w * 0.5, y + u * u * 3, 2 + i * 0.7, h + 0.6, 0.9); }
  veil(x, 14, hor, n ? '56,70,82' : '200,212,214', 0.12, 0.46); rain(x, hor, 90, 51, n ? 0.4 : 0.6, 13);
  // 手前: 左右の 高い 段と、落ちる 水
  const L1 = [[-6, 43], [22, 44], [44, 47], [57, 51]], R1 = [[196, 50], [212, 46], [236, 43], [262, 42]]; for (const [L, s] of [[L1, 61], [R1, 71]]) { const C = n ? ['#323c44', '#46535a', '#64747a', '#283238'] : ST; wall(x, L, hor - 40, C, s); } fall(x, 36, 45.6, 8, hor - 43); fall(x, 226, 44.4, 9, hor - 42);
  for (const [a, y, h] of [[8, 43, 13], [18, 44, 9], [50, 49, 8], [204, 48, 9], [244, 42, 12], [252, 42, 9]]) tuft(x, a, y, h, n ? ['#3a5648', '#54745c'] : ['#4c7450', '#7ca868', '#b4d490'], a); for (const [a, y, r] of [[14, 38, 10], [248, 36, 11]]) for (const t of [-2.4, -1.7, -1.0, -0.4]) leaf(x, a, y + 5, t, r * 1.3, r * 0.42, n ? ['#1e3a30', '#38604a', '#6c9870'] : ['#2c5a40', '#549060', '#a8d490']);
}
function ameFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, ...(n ? ['#45564e', '#2c3a38'] : ['#86a088', '#546e60'])); x.fillRect(0, hor, BW, BH - hor);
  for (let i = 0; i < 9; i++) { const y0 = near(hor, i / 9), y1 = near(hor, (i + 1) / 9), w = 13 + i * 5; for (let a = -((i * 7) % w); a < BW + w; a += w) { const j = rnd(i * 31 + a, 81), p = (a - 128) * (1 + i * 0.02) + 128; if (abs(p - 128) > 74 + i * 4 && j > 0.3) continue; poly(x, [[p + 0.6, y0 + 0.5], [p + w - 0.7, y0 + 0.4], [p + w - 0.3, y1 - 0.5], [p + 0.2, y1 - 0.4]], j > 0.6 ? 'rgba(178,190,186,0.4)' : j > 0.3 ? 'rgba(140,156,154,0.4)' : 'rgba(110,128,128,0.4)'); } } // ぬれた 敷石
  x.save(); x.translate(128, hor + 32); x.scale(1, 0.24); glow(x, 0, 0, 100, '236,246,248', n ? 0.12 : 0.36); x.restore();
  // 左右の 水路
  for (const s of [-1, 1]) { const e = (a) => 128 + s * a, P = [[e(98), hor - 1], [e(86), hor - 1], [e(96), hor + 26], [e(122), BH + 2], [e(150), BH + 2], [e(150), hor + 12]]; poly(x, P, '#41525a'); const Q = [[e(98), hor + 1], [e(89), hor + 1], [e(100), hor + 26], [e(127), BH + 2], [e(150), BH + 2], [e(150), hor + 12]]; poly(x, Q, grad(x, hor, BH, n ? '#4c6e7c' : '#8cbcc8', n ? '#2e4a58' : '#4f8698')); clip(x, Q, () => { for (let i = 0; i < 14; i++) { const k = i / 14, y = near(hor, k); line(x, [[e(92 + k * 26), y], [e(104 + k * 34), y + 1.4 + k * 2]], 0.4 + k * 0.6, i % 2 ? 'rgba(232,248,250,0.7)' : 'rgba(44,84,100,0.5)'); } }); line(x, [[e(86), hor - 1], [e(96), hor + 26], [e(122), BH + 2]], 2, '#9fb0ae'); line(x, [[e(85.4), hor - 1], [e(95.2), hor + 26], [e(121), BH + 2]], 0.6, '#dfe8e2'); }
  for (let i = 0; i < 24; i++) { const k = rnd(i, 91), a = 46 + rnd(i, 92) * 164, y = near(hor, k), r = 1.6 + k * 4; x.strokeStyle = `rgba(236,248,250,${0.3 + rnd(i, 93) * 0.4})`; x.lineWidth = 0.4; x.beginPath(); x.ellipse(a, y, r, r * 0.28, 0, 0, TAU); x.stroke(); } // 雨の 輪
  for (const [a, y, h] of [[50, hor + 16, 6], [60, BH - 6, 9], [204, hor + 15, 6], [198, BH - 6, 9]]) tuft(x, a, y, h, n ? ['#3a5648', '#54745c'] : ['#4c7450', '#7ca868', '#b4d490'], a);
}

// ───── 一番 上の 段 ─────
function ueBack(x, hor, n) {
  sky(x, hor, n ? ['#1c2430', '#2c3642', '#46525e', '#5e6c74'] : C19A_BGS.c19a_ue.sky); // 低い 雲: 上から かぶさる
  const Y = hor - 14; x.fillStyle = grad(x, Y - 12, Y + 1, n ? 'rgba(120,140,146,0)' : 'rgba(236,242,232,0)', n ? 'rgba(120,140,146,0.5)' : 'rgba(240,244,232,0.85)'); x.fillRect(0, Y - 12, BW, 13);
  x.fillStyle = grad(x, Y, hor + 2, n ? '#3e5a62' : '#90b8ba', n ? '#2c444e' : '#6c989e'); x.fillRect(0, Y, BW, hor + 2 - Y); for (let i = 0; i < 16; i++) line(x, [[rnd(i, 101) * BW, Y + 1 + rnd(i, 102) * 12], [rnd(i, 101) * BW + 14 + rnd(i, 103) * 26, Y + 1 + rnd(i, 102) * 12]], 0.4, `rgba(236,248,244,${0.24 + rnd(i, 104) * 0.3})`); // 下に 見える 根の 海
  for (const [a, w, h, c] of [[52, 26, 4.4, 0], [86, 11, 2, 1], [206, 20, 3.4, 1], [178, 9, 1.7, 0]]) { smooth(x, [[a - w / 2, Y + 1.6], [a - w * 0.3, Y - h * 0.7], [a, Y - h], [a + w * 0.32, Y - h * 0.6], [a + w / 2, Y + 1.6]], n ? '#44585c' : ['#86a596', '#8ca4a4'][c]); if (!c) for (let i = 0; i < 5; i++) disc(x, a - w * 0.25 + i * w * 0.12, Y - h * 0.55 + (i % 2), 0.7, FC[i][1]); } // 二つの 島
  const D = n ? ['#1c2430', '#2c3644', '#46525f'] : ['#3a4658', '#566478', '#8696a6'], M = n ? ['#28323e', '#3c4854', '#5a6874'] : ['#5c6c7e', '#8292a2', '#b6c2ca'];
  for (const [y, h, C, k, sd] of [[22, 11, M, 15, 111], [12, 14, D, 17, 121], [1, 16, D, 19, 131]]) bank(x, Array.from({ length: k }, (_, i) => { const a = i / (k - 1) * 290 - 17 + (rnd(i, sd) - 0.5) * 9, e = abs(a - 128) / 128; return [a, y - 6 + e * 13 + (rnd(i, sd + 1) - 0.5) * 7, h * (0.72 + rnd(i, sd + 2) * 0.6)]; }), C);
  for (let i = 0; i < 5; i++) { const y = 8 + i * 3; line(x, path((a) => [a, y + sin(a * 0.05 + i * 1.7) * 2.4 + abs(a - 128) * 0.08], 14 + i * 9, 242 - i * 9, 6), 0.9, `rgba(${n ? '20,28,38' : '40,52,68'},0.22)`); }
  x.globalAlpha = 0.5; for (const [a, w] of [[34, 30], [222, 36], [186, 16]]) poly(x, [[a - w * 0.4, 30], [a + w * 0.4, 30], [a + w * 0.24, Y + 2], [a - w * 0.56, Y + 2]], grad(x, 28, Y, n ? 'rgba(80,96,110,0.7)' : 'rgba(112,128,142,0.8)', n ? 'rgba(80,96,110,0.1)' : 'rgba(150,168,176,0.15)')); x.globalAlpha = 1; rain(x, hor, 70, 141, n ? 0.34 : 0.5, 12);
  // 段の ふち（石がきの 上）と、左右の 草・さし木・板
  const E = path((a) => [a, hor + 0.5 + sin(a * 0.07) * 0.6 - ((a - 128) / 128) ** 2 * 3], -4, 260, 8); line(x, E.map(([a, b]) => [a, b + 1]), 3.4, n ? '#38444c' : '#5e7076'); for (let i = 0; i < 40; i++) { const [a, b] = E[i % E.length], p = a + rnd(i, 151) * 8; oval(x, p, b + 0.4, 2.6 + rnd(i, 152) * 1.6, 1.4, i % 2 ? (n ? '#4a585e' : '#8496a0') : (n ? '#5a6a70' : '#a2b2b4')); } line(x, E.map(([a, b]) => [a, b - 0.9]), 0.7, n ? '#7c9080' : '#d2e2c0');
  const G = n ? ['#3a5648', '#54745c'] : ['#44694c', '#74a064', '#b0d08c']; for (const [a, h] of [[4, 16], [14, 20], [26, 13], [38, 9], [54, 7], [200, 7], [216, 10], [230, 14], [243, 21], [253, 16]]) tuft(x, a, hor + 2, h, G, a, 6);
  for (const [a, h, s] of [[20, 34, 1], [240, 38, -1]]) { line(x, [[a, hor + 3], [a + s * 1.4, hor - h]], 2, '#33281f'); line(x, [[a, hor + 3], [a + s * 1.4, hor - h]], 1.1, '#9a7c58'); line(x, [[a + s * 1.2, hor - h + 3], [a + s * 13, hor - h + 5]], 1.5, '#33281f'); line(x, [[a + s * 1.2, hor - h + 3], [a + s * 13, hor - h + 5]], 0.7, '#9a7c58'); line(x, [[a + s * 12, hor - h + 5], [a + s * 12, hor - h + 9]], 0.35, '#5c4c3c'); disc(x, a + s * 12, hor - h + 11.4, 2.6, '#33281f'); disc(x, a + s * 12, hor - h + 11.4, 2, '#d8c078'); glow(x, a + s * 12, hor - h + 11.4, 13, '255,230,160', n ? 0.6 : 0.4); } // 段の ふちの 灯
}
function ueFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, ...(n ? ['#4c606a', '#283844'] : ['#b4cace', '#5a7684'])); x.fillRect(0, hor, BW, BH - hor); // 水を はった 段（雲が うつる）
  for (let i = 0; i < 34; i++) { const k = rnd(i, 161), y = near(hor, k), w = 14 + k * 34; x.globalAlpha = 0.14 + rnd(i, 162) * 0.12; oval(x, rnd(i, 163) * 280 - 12, y, w, 1 + k * 3.4, i % 3 ? (n ? '#38485a' : '#66809a') : (n ? '#7c929c' : '#eef6f4')); } x.globalAlpha = 1;
  for (let i = 0; i < 22; i++) { const k = i / 22, y = near(hor, k), a = 20 + rnd(i, 164) * 200, l = 10 + rnd(i, 165) * 40; line(x, path((t) => [t, y + sin(t * 0.12 + i) * 0.3], a, a + l, 4), 0.3 + k * 0.5, i % 3 ? 'rgba(244,252,252,0.42)' : 'rgba(48,72,88,0.36)'); }
  x.save(); x.translate(128, hor + 34); x.scale(1, 0.24); glow(x, 0, 0, 98, '244,250,246', n ? 0.12 : 0.4); x.restore();
  for (let i = 0; i < 30; i++) { const k = rnd(i, 171), a = rnd(i, 172) * BW, y = near(hor, k), r = 1.6 + k * 5; for (const q of [1, 0.55]) { x.strokeStyle = `rgba(246,252,252,${(0.24 + rnd(i, 173) * 0.4) * q})`; x.lineWidth = 0.4 + k * 0.2; x.beginPath(); x.ellipse(a, y, r * q, r * q * 0.27, 0, 0, TAU); x.stroke(); } }
  // 手前の ふち石と、苗の 列
  for (const [a, y, r] of [[8, BH - 5, 13], [30, BH, 9], [248, BH - 5, 13], [226, BH, 9]]) { blot(x, a, y, r, r * 0.5, a, n ? '#2a343a' : '#4c5a60'); blot(x, a - 0.6, y - 1, r * 0.9, r * 0.4, a, n ? '#46545a' : '#84949a'); blot(x, a - r * 0.2, y - r * 0.2, r * 0.5, r * 0.16, a + 1, n ? '#64747a' : '#b8c4c4'); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const k = 0.08 + i * 0.12, y = near(hor, k), a = 128 + s * (84 + k * 34 + (i % 2) * 5); tuft(x, a, y, 3 + k * 6, n ? ['#4a6a54', '#6c8c68'] : ['#5c8a54', '#94c070', '#d0e8a0'], i, 4); oval(x, a, y + 0.3, 1.6 + k * 2, 0.4 + k * 0.4, 'rgba(48,72,84,0.35)'); }
}

const BACK = { c19a_tane: taneBack, c19a_ana: anaBack, c19a_ame: ameBack, c19a_ue: ueBack }, FLOOR = { c19a_tane: taneFloor, c19a_ana: anaFloor, c19a_ame: ameFloor, c19a_ue: ueFloor };
export const drawC19aBg = (x, d, hor) => BACK[d.deco](x, hor, !!d.night);
export const drawC19aFloorBg = (x, d, hor) => FLOOR[d.deco](x, hor, !!d.night);
