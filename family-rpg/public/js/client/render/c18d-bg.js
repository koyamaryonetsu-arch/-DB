// 第6部 第1章 第4幕（絵の 係）の 戦いの 背景 4まい（c18-bg.js から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）※ ネタバレ注意
// ・c18d_nest … からの 巣の 森: うす緑の 光・銀の 細い 木が 何重にも・大小の 巣（どれも から）・こけと 羽の 地面
// ・c18d_trunk … 幹の 中: 年輪の かべ・棚と はしご・下から 上がる 風・葉の 船
// ・c18d_uro … 幹の 終わる 所: 内がわから 見た、ふくらんだ 帆が 一面・下から 上がって 当たる ほこりと 葉・すその たるみ
// ・c18d_ne … 根の 底: 垂れた 古い 根と 布・こけ・遠い 上から とどく 細い 光
// まん中（x 70〜190）は 静かに。色は 土地の 絵（tiles-c18d.js・c18d-parts.js）と、大写し（c18d-cut-nest.js・c18d-cut-uro.js）と おなじ
import { rnd, disc, oval, poly, grad, glow } from './c14a-bg.js';
import { line, sky, smooth } from './c15d-bg-kit.js';
const BW = 256, BH = 144, TAU = Math.PI * 2, { sin, cos, abs, max, min } = Math;
export const C18D_BGS = {
  c18d_nest: { hi: 3, sky: ['#b4cdb0', '#cfe0c0', '#e2edcc', '#d6e4c4'], far: '#b4c8b0', near: '#8ea78f', ground: ['#7f9a78', '#56705a'], deco: 'c18d_nest', foot: ['30,48,36', 0.34] },
  c18d_trunk: { hi: 3, sky: ['#24170f', '#3a2618', '#553a24', '#6b4a2e'], far: '#4a321f', near: '#38251a', ground: ['#b98d5c', '#7c5836'], deco: 'c18d_trunk', foot: ['40,22,12', 0.4] },
  c18d_uro: { hi: 3, sky: ['#c3c3bd', '#d8d6cc', '#e6e2d4', '#d4cec0'], far: '#c0bbb0', near: '#8e7b66', ground: ['#a08466', '#66503e'], deco: 'c18d_uro', foot: ['44,32,26', 0.36] },
  c18d_ne: { hi: 3, sky: ['#121216', '#1d1d20', '#2b2a28', '#38352e'], far: '#26252a', near: '#1c1b1e', ground: ['#57503f', '#2e2a24'], deco: 'c18d_ne', foot: ['8,8,10', 0.5] },
};
const near = (hor, k) => hor + 1 + k ** 1.5 * (BH - hor), path = (f, a, b, s = 2) => { const L = []; for (let i = a; i <= b + 1e-6; i += s) L.push(f(i)); return L; };
const clip = (x, L, fn) => { x.save(); x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.clip(); fn(); x.restore(); };
// 太さの かわる 棒（木・根）。C … [ふち, 体, 光, 影]
const limb = (x, P, w0, w1, C) => {
  const n = P.length - 1, W = (i) => w0 + (w1 - w0) * i / n;
  const side = (g) => { const A = [], B = []; P.forEach(([a, b], i) => { const p = P[max(0, i - 1)], q = P[min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = W(i) / 2 + g, u = -(q[1] - p[1]) / l * w, v = (q[0] - p[0]) / l * w; A.push([a + u, b + v]); B.unshift([a - u, b - v]); }); return [...A, ...B]; };
  poly(x, side(0.45), C[0]); poly(x, side(0), C[1]); const m = (k) => P.map(([a, b], i) => [a + W(i) * k, b]), w = max(w0, w1);
  clip(x, side(0), () => { line(x, m(0.32), w * 0.42, C[3]); line(x, m(-0.24), w * 0.18, C[2]); });
};
const feather = (x, a, b, an, L, C) => {
  x.save(); x.translate(a, b); x.rotate(an);
  smooth(x, [[-L * 0.5, 0], [-L * 0.2, -L * 0.17], [L * 0.24, -L * 0.15], [L * 0.52, 0], [L * 0.2, L * 0.13], [-L * 0.24, L * 0.13]], C[0]);
  smooth(x, [[-L * 0.42, 0], [-L * 0.16, -L * 0.12], [L * 0.22, -L * 0.1], [L * 0.44, 0], [L * 0.16, L * 0.03], [-L * 0.2, L * 0.04]], C[1]);
  line(x, [[-L * 0.62, 0.1], [L * 0.44, 0]], 0.28, C[0]); x.restore();
};

// ───── からの 巣の 森 ─────
// 巣: わん形に 枝を 重ねる。C … [ふち, 影, 中, 光, 白い 枝, 口の 中]
const nest = (x, a, y, r, C, s = 1) => {
  const h = r * 0.62, n = Math.round(r * 2.6); oval(x, a, y - h, r, r * 0.24, C[0]); oval(x, a, y - h + r * 0.05, r * 0.86, r * 0.17, C[5]);
  smooth(x, [[a - r, y - h], [a - r * 0.8, y - h * 0.3], [a - r * 0.5, y + r * 0.04], [a + r * 0.5, y + r * 0.04], [a + r * 0.8, y - h * 0.3], [a + r, y - h], [a, y - h * 0.62]], C[1]);
  for (let i = 0; i < n * 2; i++) {
    const q = i / n / 2, u = rnd(i, s) * 2 - 1, W = r * (0.5 + 0.5 * q ** 0.55), X = a + u * W * 0.92, Y = y - q * h * 0.98 - r * 0.03 + (1 - u * u) * r * 0.12, L = r * (0.2 + rnd(i, s + 1) * 0.2), t = u * 0.5 + (rnd(i, s + 2) - 0.5) * 0.5, dx = cos(t) * L, dy = -sin(t) * L, w = max(0.5, r * 0.066), c = rnd(i, s + 3);
    line(x, [[X - dx, Y - dy], [X + dx, Y + dy]], w + 0.5, C[0]); line(x, [[X - dx, Y - dy], [X + dx, Y + dy]], w, c > 0.82 ? C[4] : c > 0.4 ? C[2] : C[3]);
  }
  for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7 * 2 - 1, X = a + u * r * 0.96, Y = y - h + (1 - u * u) * r * 0.1; line(x, [[X, Y + 0.6], [X + u * r * 0.26 + (rnd(i, s + 4) - 0.5) * r * 0.2, Y - r * (0.1 + rnd(i, s + 5) * 0.2)]], max(0.4, r * 0.05), i % 3 ? C[2] : C[4]); }
};
// 銀の 細い 木。横に 短い すじ
const birch = (x, a, y, w, C, s, lean = 0) => {
  const f = (t) => [a + sin(t * 0.03 + s) * w * 0.3 + lean * (y - t), t]; limb(x, path(f, -6, y, 6), w * 0.8, w, C);
  for (let i = 0; i < y / (w * 0.9 + 2.4); i++) { const t = rnd(i, s + 7) * y, [c] = f(t), k = rnd(i, s + 8) - 0.5; line(x, [[c + k * w * 0.7 - w * 0.16, t], [c + k * w * 0.7 + w * 0.16, t + 0.2]], max(0.35, w * 0.07), C[4]); }
};
const twigs = (x, a, y, d, L, w, C) => {
  const P = [[a, y], [a + d * L * 0.4, y - L * 0.08], [a + d * L, y - L * 0.34]]; line(x, P, w + 0.7, C[0]); line(x, P, w, C[1]);
  for (const [t, k, l] of [[0.4, -0.9, 0.3], [0.62, 0.2, 0.26], [0.8, -1.2, 0.22]]) { const p = [a + d * L * t, y - L * (0.08 + (t - 0.4) * 0.43)], e = [p[0] + d * cos(k) * L * l, p[1] + sin(k) * L * l]; line(x, [p, e], w * 0.6 + 0.6, C[0]); line(x, [p, e], w * 0.6, C[1]); }
};
const B0 = ['#b6cbb0', '#c6d8bd', '#d2e1c7', '#bacfb4', '#b0c6ab'], B1 = ['#8fa790', '#b7cab2', '#cbdac4', '#9fb59c', '#8ca48c'], B2 = ['#46564c', '#c6d0c4', '#ecefe4', '#93a497', '#6c7c70'];
const N0 = ['#a2b89e', '#acc0a4', '#b2c5a9', '#bccdb1', '#cad8c0', '#9db399'], N1 = ['#6d7f68', '#83907a', '#97a088', '#aab096', '#ccd6c4', '#66785f'], N2 = ['#3a2f26', '#5c4a38', '#806850', '#a48a68', '#dcdccc', '#2c241e'];
const dim = (n, C) => (n ? C.map((c) => { const v = parseInt(c.slice(1), 16), f = (s, k, a) => Math.round(((v >> s) & 255) * k + a); return `rgb(${f(16, 0.34, 6)},${f(8, 0.44, 12)},${f(0, 0.5, 26)})`; }) : C);
function nestBack(x, hor, n) {
  sky(x, hor, dim(n, C18D_BGS.c18d_nest.sky)); glow(x, 132, 34, 118, n ? '120,160,160' : '244,250,212', n ? 0.26 : 0.7);
  const b0 = dim(n, B0), b1 = dim(n, B1), b2 = dim(n, B2), n0 = dim(n, N0), n1 = dim(n, N1), n2 = dim(n, N2);
  // 一番 おく
  for (let i = 0; i < 40; i++) { const a = i * 6.7 - 4 + rnd(i, 21) * 5; line(x, [[a, -2], [a + (rnd(i, 22) - 0.5) * 3, hor]], 0.9 + rnd(i, 23) * 1.3, b0[i % 2 ? 1 : 3]); }
  for (let i = 0; i < 34; i++) { const a = rnd(i, 24) * 262 - 3, y = 8 + rnd(i, 25) * (hor - 18); oval(x, a, y - 1, 2 + rnd(i, 26) * 1.6, 0.9, n0[0]); smooth(x, [[a - 2.6, y - 1], [a, y + 1.6], [a + 2.6, y - 1]], n0[i % 2 ? 1 : 2]); line(x, [[a - 3.4, y - 0.4], [a + 3.4, y - 1.2]], 0.35, n0[0]); }
  x.fillStyle = grad(x, hor - 40, hor, n ? 'rgba(50,76,84,0)' : 'rgba(232,242,212,0)', n ? 'rgba(60,88,92,0.5)' : 'rgba(228,240,208,0.62)'); x.fillRect(0, hor - 40, BW, 41);
  // 中ほど
  for (const [a, w, l] of [[50, 4, 0.02], [72, 3, -0.02], [93, 2.6, 0.01], [168, 2.6, -0.01], [186, 3.2, 0.02], [207, 4, -0.01]]) birch(x, a, hor + 1, w, b1, a, l);
  for (const [a, y, d, L] of [[50, 30, 1, 17], [72, 52, 1, 13], [186, 26, 1, 14], [207, 46, -1, 17], [168, 48, -1, 11], [93, 20, -1, 10]]) { twigs(x, a, y, d, L, 1, b1); nest(x, a + d * L * 0.7, y - L * 0.14, L * 0.36, n1, a); }
  x.fillStyle = grad(x, 0, hor, n ? 'rgba(40,64,76,0.1)' : 'rgba(232,242,214,0.16)', n ? 'rgba(50,76,84,0.24)' : 'rgba(232,242,214,0.34)'); x.fillRect(0, 0, BW, hor + 1); // もや（手前の 木だけ くっきり）
  if (!n) for (const [a, w, l] of [[96, 10, 26], [138, 14, 34], [176, 8, 24]]) { const g = x.createLinearGradient(a, 0, a - 16, hor + 6); g.addColorStop(0, 'rgba(255,255,226,0.3)'); g.addColorStop(1, 'rgba(255,255,226,0)'); poly(x, [[a, -2], [a + w, -2], [a + w - l, hor + 8], [a - l - 8, hor + 8]], g); }
  // 手前: 右と 左の 木と、枝の 上の 巣
  limb(x, [[232, 46], [224, 43], [212, 40], [203, 36]], 5, 1.6, b2); nest(x, 215, 40, 13, n2, 5);
  birch(x, 236, hor + 9, 9, b2, 3, 0.015); birch(x, 252, hor + 4, 6, b2, 9); twigs(x, 238, 20, -1, 22, 1.5, b2); nest(x, 222, 16, 6, n2, 8);
  limb(x, [[22, 62], [32, 56], [44, 55], [52, 50]], 5.4, 1.4, b2); nest(x, 40, 54, 17, n2, 2);
  birch(x, 18, hor + 10, 10, b2, 1, -0.01); birch(x, 2, hor + 3, 6, b2, 6); twigs(x, 16, 22, 1, 25, 1.6, b2); nest(x, 34, 17, 6.6, n2, 11);
}
function nestFloor(x, hor, n) {
  const c = dim(n, ['#91ab84', '#5f7a60', '#a9bf98', '#4c654f', '#eef0e6', '#b4bfae']); x.fillStyle = grad(x, hor, BH, c[0], c[1]); x.fillRect(0, hor, BW, BH - hor);
  for (let i = 0; i < 70; i++) { const k = rnd(i, 31), y = near(hor, k), a = rnd(i, 32) * 270 - 8, r = 5 + k * 15; x.globalAlpha = 0.16; oval(x, a, y, r, r * 0.22, i % 2 ? c[2] : c[3]); } x.globalAlpha = 1;
  x.save(); x.translate(128, hor + 32); x.scale(1, 0.26); glow(x, 0, 0, 108, n ? '150,190,190' : '250,252,220', n ? 0.14 : 0.44); x.restore(); // まん中の 日だまり
  for (let i = 0; i < 110; i++) { const k = rnd(i, 33), y = near(hor, k), a = rnd(i, 34) * BW, h = 0.7 + k * 1.8; line(x, [[a, y], [a + (rnd(i, 35) - 0.5) * h, y - h]], 0.3 + k * 0.3, i % 3 ? c[2] : c[3]); }
  for (let i = 0; i < 46; i++) { const k = 0.05 + rnd(i, 36) * 0.95, y = near(hor, k), a = rnd(i, 37) * BW, mid = abs(a - 128) < 62; if (mid && i % 3) continue; x.globalAlpha = mid ? 0.55 : 0.9; feather(x, a, y, rnd(i, 38) * 3 - 0.6, 2.4 + k * 5.4, [c[5], c[4]]); } x.globalAlpha = 1; // 羽は はしに 多い
  const N = dim(n, N2); oval(x, 226, BH - 10, 26, 4, 'rgba(24,40,30,0.34)'); nest(x, 226, BH - 9, 21, N, 14); oval(x, 24, BH - 17, 14, 2.4, 'rgba(24,40,30,0.3)'); nest(x, 24, BH - 17, 10, N, 17); // 地面の 巣
  for (const [a, y, r, L] of [[206, BH - 5, 0.3, 9], [246, BH - 4, -0.4, 8], [40, BH - 8, 2.6, 8.5], [10, BH - 6, 0.5, 8]]) feather(x, a, y, r, L, [c[5], c[4]]);
}

// ───── 幹の 中 ─────
const WD = ['#2b1a10', '#8d6540', '#c3965f', '#5c3f28'], SH = ['#3a2516', '#c49a64', '#ecc78e', '#8e683f'];
const ringTop = (x, a, y, rx, ry) => { oval(x, a, y, rx + 0.6, ry + 0.6, SH[0]); oval(x, a, y, rx, ry, SH[1]); for (let r = 0.84, i = 0; r > 0.1; r -= 0.17, i++) { x.strokeStyle = i % 2 ? SH[2] : SH[3]; x.lineWidth = 0.55; x.beginPath(); x.ellipse(a + (1 - r) * rx * 0.1, y, rx * r, ry * r, 0, 0, TAU); x.stroke(); } };
const shelf = (x, a, y, r, d) => { smooth(x, [[a - r, y], [a - r * 0.7, y + r * 0.34], [a + d * r * 0.3, y + r * 0.62], [a + r * 0.7, y + r * 0.34], [a + r, y]], SH[0]); smooth(x, [[a - r * 0.94, y], [a - r * 0.66, y + r * 0.28], [a + d * r * 0.3, y + r * 0.52], [a + r * 0.66, y + r * 0.28], [a + r * 0.94, y]], SH[3]); ringTop(x, a, y, r, r * 0.24); };
const ladder = (x, a, b, c, d, w) => { for (const s of [-1, 1]) { line(x, [[a + s * w, b], [c + s * w * 1.2, d]], 1.9, SH[0]); line(x, [[a + s * w, b], [c + s * w * 1.2, d]], 1.1, '#d8cdb4'); } const n = Math.round((d - b) / 4.4); for (let i = 1; i < n; i++) { const t = i / n, X = a + (c - a) * t, Y = b + (d - b) * t, W = w * (1 + t * 0.2) + 1; line(x, [[X - W, Y], [X + W, Y]], 1.5, SH[0]); line(x, [[X - W, Y], [X + W, Y]], 0.8, '#ece4d0'); } };
const boat = (x, a, y, z) => {
  x.save(); x.translate(a, y); x.scale(z, z); smooth(x, [[-20, -7], [-10, 2], [8, 2.6], [20, -5], [26, -12], [14, -8], [-6, -7]], '#2c4a26'); smooth(x, [[-18.6, -6.4], [-9.6, 1], [7.6, 1.6], [19, -5.4], [24, -10.6], [13, -7.2], [-6, -6.2]], '#6f9e4c');
  smooth(x, [[-16, -5.6], [-6, -3.6], [8, -4], [18, -7], [8, -6.8], [-6, -6.4]], '#c2dc94'); line(x, [[-17, -5.8], [0, -1.2], [19, -6.2]], 0.5, '#3e6832'); for (const u of [-10, -4, 3, 10]) line(x, [[u, -2], [u + 2.4, 0.8]], 0.45, '#3e6832'); x.restore();
};
function trunkBack(x, hor, n) {
  sky(x, hor, C18D_BGS.c18d_trunk.sky); glow(x, 128, 6, 92, n ? '150,170,200' : '255,226,168', n ? 0.22 : 0.42); // 上は 明るい
  const g = (a, t) => a + sin(t * 0.05 + a * 0.09) * 2.4 + (a - 128) * t * 0.0016;
  for (let i = 0; i < 48; i++) { const a = i * 5.6 - 4 + rnd(i, 41) * 2, m = min(1, abs(a - 128) / 90); line(x, path((t) => [g(a, t), t], -2, hor + 2, 5), 0.7 + rnd(i, 42) * 1.3, i % 3 ? `rgba(24,14,8,${0.24 + m * 0.36})` : `rgba(206,154,96,${0.12 + m * 0.2})`); } // 年輪の しま
  for (const [a, b, r] of [[104, 40, 6], [158, 28, 5], [62, 20, 5], [200, 62, 6]]) for (let k = 0; k < 4; k++) { x.strokeStyle = k % 2 ? 'rgba(210,160,104,0.24)' : 'rgba(22,12,8,0.4)'; x.lineWidth = 0.8; x.beginPath(); x.ellipse(a, b, r * (1 - k * 0.22), r * 1.7 * (1 - k * 0.22), 0.1, 0, TAU); x.stroke(); }
  for (const [a, y, r, d] of [[84, 44, 10, -1], [172, 38, 11, 1], [100, 22, 7, -1], [160, 16, 7, 1]]) { x.globalAlpha = 0.5; shelf(x, a, y, r, d); } x.globalAlpha = 1; // 遠い 棚
  x.fillStyle = grad(x, 0, hor, 'rgba(255,224,164,0.2)', 'rgba(58,36,22,0.36)'); x.fillRect(0, 0, BW, hor + 1);
  for (let i = 0; i < 9; i++) { const a = 80 + i * 12 + rnd(i, 43) * 6, y = 14 + rnd(i, 44) * 44, L = 12 + rnd(i, 45) * 16; line(x, path((t) => [a + sin(t * 0.16 + i) * 1.6, y + t], 0, L, 3), 0.55, 'rgba(255,240,206,0.3)'); } // 上がる 風
  ladder(x, 214, 27, 208, hor - 1, 4); shelf(x, 230, 27, 30, 1); ladder(x, 48, 42, 55, hor + 2, 4); shelf(x, 27, 41, 33, -1); boat(x, 20, 39, 0.8);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const a = 220 + i * 5, y = 50 + r * 6; if (rnd(r * 6 + i, 46) < 0.2) continue; for (let k = 0; k < 3; k++) { const p = a + rnd(r * 6 + i, 47 + k) * 3.2, q = y + rnd(r * 6 + i, 50 + k) * 3; line(x, [[p, q], [p + (k % 2 ? 1.8 : 0.2), q + (k % 2 ? 0.2 : 1.8)]], 0.6, 'rgba(20,10,6,0.75)'); } } // ほった 字（読めない）
  for (const [a, s] of [[-3, 1], [259, -1]]) limb(x, path((t) => [a + s * sin(t * 0.06) * 2, t], -4, hor + 8, 6), 20, 25, WD);
}
function trunkFloor(x, hor) {
  x.fillStyle = grad(x, hor, BH, '#c19764', '#80593a'); x.fillRect(0, hor, BW, BH - hor); const cx = 126, cy = hor + 31;
  clip(x, [[0, hor], [BW, hor], [BW, BH], [0, BH]], () => {
    for (let i = 15; i > 0; i--) { const r = i * 13.4, P = path((t) => { const a = t / 40 * TAU, q = r * (1 + sin(a * 3 + 1) * 0.03 + sin(a * 5 + i) * 0.012); return [cx + cos(a) * q, cy + sin(a) * q * 0.3]; }, 0, 40, 1); if (i % 2) { x.globalAlpha = 0.22; poly(x, P, i % 4 === 1 ? '#e6bd82' : '#a87c4c'); x.globalAlpha = 1; } line(x, P, 0.5 + (i % 3) * 0.3, i % 3 ? 'rgba(98,64,38,0.5)' : 'rgba(246,214,156,0.5)'); }
    for (const [a, L] of [[0.4, 70], [2.6, 78], [4.1, 60], [5.4, 66], [1.5, 60]]) line(x, [[cx + cos(a) * L, cy + sin(a) * L * 0.3], [cx + cos(a + 0.05) * L * 1.4, cy + sin(a + 0.05) * L * 0.42], [cx + cos(a) * L * 1.9, cy + sin(a) * L * 0.57]], 1, 'rgba(66,40,24,0.7)'); // われ目
  });
  x.fillStyle = grad(x, hor - 1, hor + 9, 'rgba(30,16,8,0.6)', 'rgba(30,16,8,0)'); x.fillRect(0, hor - 1, BW, 11); x.save(); x.translate(cx, cy); x.scale(1, 0.26); glow(x, 0, 0, 100, '255,232,180', 0.3); x.restore();
  oval(x, 26, BH - 9, 30, 4, 'rgba(40,22,12,0.4)'); boat(x, 24, BH - 11, 1.24); oval(x, 230, BH - 8, 22, 4, 'rgba(40,22,12,0.4)'); shelf(x, 230, BH - 19, 19, 1);
}

// ───── 幹の 終わる 所（ふくらんだ 帆の 内がわ）─────
function uroBack(x, hor, n) {
  sky(x, hor, n ? ['#4a5060', '#5e6470', '#74767a', '#6a665e'] : C18D_BGS.c18d_uro.sky); const cx = 128, cy = 34, A = n ? 0.5 : 1; glow(x, cx, cy, 104, n ? '150,164,190' : '255,253,240', n ? 0.4 : 0.8); // 外の 光が 布を とおる
  const P = (u, v) => { const r = 1 - 0.2 * (u * u + v * v); return [cx + u * 150 * r, cy + v * 74 * r]; }, low = (L) => L.filter(([, b]) => b < hor + 3); // こちらへ ふくらむ
  const T = ['#d8c9b4', '#c8ccd2', '#e4dcc6', '#cfc6c6', '#d6dad4']; for (let j = -3; j < 3; j++) for (let i = -4; i < 4; i++) { const s = (j & 1) * 0.12, Q = [[i / 4 + s, j / 3], [(i + 1) / 4 + s, j / 3], [(i + 1) / 4 + s, (j + 1) / 3], [i / 4 + s, (j + 1) / 3]].map(([u, v]) => P(u, v)); x.globalAlpha = 0.3 * A; poly(x, Q, T[(i * 3 + j * 5 + 40) % 5]); } x.globalAlpha = 1;
  for (const [u, w] of [[-0.8, 9], [-0.46, 7], [0.46, 7], [0.8, 9]]) line(x, low(path((t) => P(u * (1 + t * t * 0.1), t), -1.1, 1.1, 0.1)), w, `rgba(120,116,120,${0.1 * A})`); // 張った しわの 影
  const seam = (f, w, a) => { const L = low(path(f, -1.15, 1.15, 0.05)); line(x, L, w + 0.8, `rgba(120,108,96,${a * 0.5})`); line(x, L, w * 0.6, `rgba(255,253,244,${a})`); x.setLineDash([1.6, 1.8]); line(x, L.map(([p, q]) => [p + 0.6, q + 1.3]), 0.4, `rgba(112,98,86,${a * 0.9})`); x.setLineDash([]); };
  for (const u of [-0.94, -0.62, -0.3, 0.3, 0.62, 0.94]) seam((t) => P(u + sin(t * 2) * 0.02, t), 0.9, 0.5 * A); for (const v of [-0.72, -0.32, 0.34, 0.74]) seam((t) => P(t, v), 0.8, (abs(v) < 0.4 ? 0.34 : 0.5) * A);
  for (const [a, b, r, w, h] of [[78, 60, 0.16, 11, 9], [186, 22, -0.12, 12, 8]]) { x.save(); x.translate(a, b); x.rotate(r); poly(x, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], 'rgba(226,226,214,0.6)'); x.setLineDash([1.2, 1.2]); const p = w / 2 - 0.8, q = h / 2 - 0.8; line(x, [[-p, -q], [p, -q], [p, q], [-p, q], [-p, -q]], 0.45, 'rgba(112,98,86,0.7)'); x.setLineDash([]); x.restore(); } // つぎ
  for (let i = 0; i < 34; i++) disc(x, rnd(i, 61) * BW, rnd(i, 62) * hor * 0.9, 0.4 + rnd(i, 63) * 0.5, `rgba(112,98,80,${0.24 + rnd(i, 64) * 0.2})`);
  for (let i = 0; i < 9; i++) feather(x, 30 + rnd(i, 65) * 196, 4 + rnd(i, 66) * 22, rnd(i, 67) * 3, 4.4, i % 3 ? ['#a9a89c', '#f0ede0'] : ['#6e8450', '#a8bc78']); // 帆に 当たって 止まる 羽と 葉
  // すその たるみ（人が 一人 通れる）
  const h = path((a) => { const t = (a - 152) / 72; return [a, hor + 3 - 17 * sin(t * Math.PI) ** 0.8 * (0.86 + 0.14 * sin(t * 9)) * (0.7 + t * 0.4)]; }, 152, 224, 2); poly(x, h, grad(x, hor - 16, hor + 3, n ? '#24201e' : '#5a4c40', n ? '#3a322c' : '#8a745c')); for (const [k, w, c] of [[0, 4.2, n ? '#4c4a4a' : '#a39a8c'], [-0.5, 3, n ? '#8a8a8c' : '#e9e4d8'], [-1.2, 0.7, n ? '#a4a4a6' : '#fffdf4']]) line(x, h.map(([a, b]) => [a, b + k]), w, c); for (const a of [168, 184, 200, 212]) line(x, [[a, h[(a - 152) / 2][1] - 2], [a + (a - 190) * 0.2, h[(a - 152) / 2][1] - 13]], 0.8, 'rgba(120,108,96,0.4)'); // 持ち上がった 布の しわ
  // ふちの 木: 両がわで 帆を つかむ
  const C = n ? ['#1a1412', '#4a3a30', '#7a6452', '#2e2420'] : ['#2a1c14', '#745940', '#ae8c66', '#4a3626'];
  for (const s of [-1, 1]) {
    const e = (a) => 128 + s * a, E = (g) => [[150, -20], [112, -8], [103, 14], [108, 36], [98, 58], [84, hor + 5], [150, hor + 14]].map(([a, b], i) => [e(a + (i && i < 6 ? g : 0)), b]); smooth(x, E(0), C[0]); smooth(x, E(1.6), C[1]);
    clip(x, E(6), () => { for (let i = 0; i < 9; i++) { const q = 107 + i * 4.4; line(x, path((t) => [e(q + sin(t * 0.08 + i) * 1.8 - max(0, t - 48) * 0.42), t], -4, hor + 10, 6), 1 + (i % 2) * 0.6, i % 3 ? C[3] : C[2]); } });
    for (const [q, y, r] of [[109, 24, 6], [104, 58, 7]]) { disc(x, e(q), y, r + 0.6, C[0]); disc(x, e(q), y, r, C[1]); for (const k of [0.7, 0.4]) { x.strokeStyle = k > 0.5 ? C[3] : C[2]; x.lineWidth = 0.8; x.beginPath(); x.arc(e(q), y, r * k, 0, TAU); x.stroke(); } } // こぶ
  }
}
function uroFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, ...(n ? ['#65594e', '#3a302a'] : ['#b0957a', '#6b523e'])); x.fillRect(0, hor, BW, BH - hor);
  for (let i = 0; i < 15; i++) { const k = (i + 0.4) / 15, y = near(hor, k); line(x, path((a) => [a, y + sin(a * 0.035 + i * 1.3) * (1 + k * 2.2) + sin(a * 0.09 + i) * 0.6], -4, 260, 6), 0.6 + k * 1.1, i % 2 ? 'rgba(60,40,28,0.42)' : 'rgba(228,202,164,0.3)'); }
  x.save(); x.translate(128, hor + 30); x.scale(1, 0.26); glow(x, 0, 0, 112, '255,250,232', n ? 0.16 : 0.42); x.restore(); x.fillStyle = grad(x, hor, hor + 6, 'rgba(44,30,22,0.4)', 'rgba(44,30,22,0)'); x.fillRect(0, hor, BW, 6);
  for (let i = 0; i < 26; i++) { const k = rnd(i, 71), a = rnd(i, 72) * BW; if (abs(a - 128) < 58) continue; feather(x, a, near(hor, k), rnd(i, 73) * 3, 3 + k * 4.6, i % 3 ? ['#9c988a', '#ece8da'] : ['#5c6c3e', '#9aae68']); }
  for (const [a, y, r] of [[14, BH - 12, 11], [31, BH - 6, 7], [240, BH - 11, 12], [221, BH - 5, 7]]) { // おもしの 石
    const S = (g) => [[-1.2, 0.5], [-1, -0.4], [0, -0.8], [1, -0.4], [1.2, 0.5]].map(([u, v]) => [a + u * r * g, y + v * r * g]); oval(x, a, y + r * 0.5, r * 1.3, r * 0.3, 'rgba(40,28,22,0.4)'); smooth(x, S(1), '#3c3c3e'); smooth(x, S(0.93), n ? '#6a6c70' : '#a3a49e'); smooth(x, [[a - r * 0.8, y - r * 0.2], [a - r * 0.1, y - r * 0.62], [a + r * 0.5, y - r * 0.4], [a - r * 0.1, y - r * 0.16]], n ? '#8c8e92' : '#d4d4ca');
  }
}

// ───── 根の 底 ─────
const RT = ['#0e0d0f', '#3c3631', '#655a4c', '#221f1f'], RT2 = ['#19181b', '#2c2927', '#3c3833', '#201e1f'], RG = ['#0f0e10', '#6c6656', '#8c846e', '#4a463c'];
const root = (x, a, L, w, s, C) => limb(x, path((t) => [a + sin(t * 0.045 + s) * t / 8 + sin(t * 0.12 + s * 2) * 0.8, t], -5, L, 4), w, w * 0.18, C);
const rag = (x, a, w, h, s) => { const Q = [[-0.5, -0.1], [0.5, -0.1], [0.46, 0.8], [0.3, 1], [0.12, 0.84], [-0.1, 0.98], [-0.28, 0.8], [-0.48, 0.9]]; poly(x, Q.map(([p, q]) => [a + p * w * 1.06, q * h + 0.8]), RG[0]); poly(x, Q.map(([p, q]) => [a + p * w, q * h]), RG[1]); for (const u of [-0.3, 0.02, 0.32]) line(x, [[a + w * u, -4], [a + w * u + sin(s) * 1.6, h * 0.76]], w * 0.09, u > 0.2 ? RG[2] : RG[3]); x.setLineDash([1.4, 1.6]); line(x, [[a - w * 0.46, h * 0.36], [a + w * 0.46, h * 0.34]], 0.45, RG[0]); x.setLineDash([]); };
function neBack(x, hor) {
  sky(x, hor, C18D_BGS.c18d_ne.sky); { const g = x.createLinearGradient(0, 0, 0, hor + 4); g.addColorStop(0, 'rgba(222,212,168,0.34)'); g.addColorStop(1, 'rgba(222,212,168,0.05)'); x.globalAlpha = 0.24; for (let i = 0; i < 7; i++) poly(x, [[126 - i * 1.2, -2], [130 + i * 1.2, -2], [138 + i * 6, hor + 4], [118 - i * 6, hor + 4]], g); x.globalAlpha = 1; glow(x, 128, 0, 40, '230,220,180', 0.3); } // ずっと 上から とどく 光
  for (let i = 0; i < 15; i++) root(x, 8 + i * 17 + rnd(i, 81) * 7, 18 + rnd(i, 82) * 26 + abs(i - 7) * 3.4, 4 + rnd(i, 83) * 3, i, RT2); // おくの 根
  for (let i = 0; i < 11; i++) { const a = (i * 0.381 % 1) * 270 - 6, w = 20 + rnd(i, 84) * 20, h = 9 + rnd(i, 85) * 11 + abs(a - 128) * 0.12, t = 4.4 + rnd(i, 89) * 3; limb(x, path((q) => [a - w * cos(q), hor + 4 - h * sin(q) ** 0.8 + sin(q * 5 + i) * 0.7], 0, Math.PI, Math.PI / 14), t, t * 0.8, i % 3 ? ['#141315', '#2e2b28', '#4a453a', '#2e2b28'] : ['#121113', '#26241f', '#3c3830', '#26241f']); } // 地面で からみ合う 古い 根
  x.fillStyle = grad(x, hor - 24, hor, 'rgba(96,88,62,0)', 'rgba(110,100,70,0.34)'); x.fillRect(0, hor - 24, BW, 25);
  rag(x, 68, 15, 25, 1); rag(x, 186, 14, 22, 3); rag(x, 33, 25, 45, 2); rag(x, 224, 25, 41, 4);
  for (const [a, L, w, s] of [[10, 86, 13, 0.4], [50, 60, 7, 2], [240, 88, 14, 3.4], [206, 58, 7, 5], [82, 30, 4, 1], [172, 28, 4, 4]]) root(x, a, L, w, s, RT);
  for (const [a, y, r] of [[12, 40, 5], [7, 58, 4], [243, 34, 5], [248, 56, 4], [51, 26, 3]]) for (let i = 0; i < 6; i++) { const X = a - r + i * r * 0.4; oval(x, X, y + sin(i * 2) * 1.2, r * 0.4, r * 0.28, i % 2 ? '#5e7a50' : '#466040'); if (i % 2) line(x, [[X, y], [X, y + 3 + rnd(i, a) * 4]], 0.7, '#466040'); } // こけ
  for (let i = 0; i < 16; i++) disc(x, 40 + rnd(i, 86) * 176, 6 + rnd(i, 87) * (hor - 14), 0.3 + rnd(i, 88) * 0.4, 'rgba(236,224,180,0.5)');
}
function neFloor(x, hor) {
  x.fillStyle = grad(x, hor, BH, '#5d5542', '#2c2823'); x.fillRect(0, hor, BW, BH - hor);
  for (let i = 0; i < 40; i++) { const k = rnd(i, 91), y = near(hor, k), a = rnd(i, 92) * 270 - 8, r = 6 + k * 14; x.globalAlpha = 0.2; oval(x, a, y, r, r * 0.2, i % 2 ? '#7c7458' : '#1c1a18'); } x.globalAlpha = 1;
  x.save(); x.translate(128, hor + 28); x.scale(1, 0.26); glow(x, 0, 0, 100, '230,216,160', 0.32); x.restore();
  for (const [P, w] of [[[[-6, hor + 14], [30, hor + 12], [60, hor + 20], [84, hor + 17]], 8], [[[262, hor + 10], [226, hor + 14], [200, hor + 11], [176, hor + 16]], 7], [[[-6, BH - 14], [26, BH - 20], [56, BH - 10], [92, BH - 4]], 13], [[[262, BH - 18], [232, BH - 18], [204, BH - 8], [168, BH - 3]], 12]]) { // 地面を はう 根
    const Q = path((t) => { const i = min(2, Math.floor(t)), k = t - i, e = k * k * (3 - 2 * k); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * e]; }, 0, 3, 0.2); line(x, Q.map(([a, b]) => [a, b + w * 0.4]), w * 0.7, 'rgba(8,8,10,0.4)'); limb(x, Q, w, w * 0.2, ['#0e0d0f', '#4a4238', '#7c705c', '#4a4238']); line(x, Q.slice(0, 11).map(([a, b]) => [a, b - w * 0.24]), w * 0.16, 'rgba(150,136,108,0.6)');
  }
  for (let i = 0; i < 30; i++) { const k = rnd(i, 93), a = rnd(i, 94) * BW, r = 1 + k * 2.6; if (abs(a - 128) >= 56) oval(x, a, near(hor, k), r, r * 0.4, i % 2 ? '#55704a' : '#3c5238'); }
  for (let i = 0; i < 12; i++) { const k = 0.2 + rnd(i, 95) * 0.8, a = rnd(i, 96) * 62; feather(x, i % 2 ? a : BW - a, near(hor, k), rnd(i, 97) * 3, 3 + k * 4, i % 3 ? ['#5c5a50', '#a8a490'] : ['#5a3c26', '#a06c42']); }
}
const BACK = { c18d_nest: nestBack, c18d_trunk: trunkBack, c18d_uro: uroBack, c18d_ne: neBack }, FLOOR = { c18d_nest: nestFloor, c18d_trunk: trunkFloor, c18d_uro: uroFloor, c18d_ne: neFloor };
export const drawC18dBg = (x, d, hor) => BACK[d.deco](x, hor, !!d.night), drawC18dFloorBg = (x, d, hor) => FLOOR[d.deco](x, hor, !!d.night);
