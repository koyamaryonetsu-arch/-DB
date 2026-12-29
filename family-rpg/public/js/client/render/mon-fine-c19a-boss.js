// 第6部 第2章 第1幕の ボス 2体の 絵 ※ ネタバレ注意
//   c19a_nekosogi ねこそぎ: 根の 穴を ふさいで 太った、大きな 白い かぶ。目も 口も 無い。葉は 3まい。根の ひげが、まわりの 土と 石と 若木を つかんで はなさない
//     ~futo 一回り 大きい（実を 1つ 食べた）・~futo2 もっと 大きい（2つ）・~hige ひげが 増えた（体力 半分）・~higefuto・~higefuto2・~tome 土を はなした（勝った 後）
//   c19a_nagaame ながあめ: 渦に 巻いた、四十年ぶんの 雨雲。体の 先を、根の 穴に さしこむ。体の 形は c19a-cloud.js（大写しと おなじ）
//     空もよう 4つは、色だけで なく 形と しるしで 分ける: ふだん = 小雨（点・丸い こぶ）・~zaa どしゃ降り（たての 線・重く たれた すそ）・~kami 雷（折れ線・上に とがる）・~hare 晴れ間（丸・まん中が 切れて 光）
//     ~hiku〜 低く なった（体力 半分。~hiku・~hikuzaa・~hikukami・~hikuhare）・~tome うすく ほどける
//   1たんい = 半ドット。原点は 足もと。左を 向く
import { stand } from './c15d-kit.js';
import { M6, mix } from './mon-fine-kit.js';
import { L, gp, thin, rnd } from './mon-fine-c18a.js';
import { leaf, WHI } from './mon-fine-c18d.js';
import { GR, GL, RT, SEED, STN, MSS, WATR } from './mon-fine-c19a.js';
import { cloudBody19, CLD } from './c19a-cloud.js';

const STAIN = M6(['#3c2f28', '#57463a', '#746050', '#907a66', '#ab967e', '#cab89e'], '#1e1612', [-0.48, -0.16, 0.18, 0.54, 0.88]);
const TAU = Math.PI * 2, PI = Math.PI, { sin, cos, max, min, abs } = Math, so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), cl = (v, a = 0, b = 1) => max(a, min(b, v));
const ell = (x, y, a, b, n = 24) => Array.from({ length: n }, (_, i) => [x + cos(i / n * TAU) * a, y + sin(i / n * TAU) * b]);
const KAB = so(['#5e534e', '#857870', '#aa9c8c', '#c9bda9', '#e0d6c2', '#f6f0de'], '#2c2422'), KABP = so(['#54363f', '#755058', '#946c70', '#b08c8a', '#ccb0a8', '#ead8cc'], '#2c1a20'), HIG = so(['#54463c', '#786857', '#9c8b75', '#bcac94', '#d8cbb2', '#f2e8d2'], '#281f1a'), SOIL = so(['#2c1f18', '#443127', '#5e4637', '#7a5e4a', '#9a7c62', '#c2a486'], '#160e0a'), LFB = so(['#1b3428', '#284a34', '#3b6240', '#557c4c', '#789a60', '#a8bc82'], '#0e1d17'), LFC = so(['#24402a', '#345636', '#4b6e41', '#688850', '#8ca468', '#bcc88c'], '#13241a'), DEAD = so(['#4a3420', '#6a4c2c', '#8c6a3e', '#aa8854', '#c8a874', '#e4cc9c'], '#241810'), PITH = so(['#646a48', '#828860', '#a0a67c', '#bcc29a', '#d6dabc', '#f0f2de'], '#2e3222'), CRK = so(['#0a0706', '#120c0a', '#1c1310', '#291d18', '#3c2c24', '#5a463a'], '#050303'), HOL = so(['#070a0e', '#0d1218', '#151c24', '#202a34', '#303d48', '#4c5c68'], '#040608'), LIT = so(['#d8d2a8', '#e8e2b8', '#f4eecb', '#fbf7dc', '#fffdf0', '#ffffff'], '#a89c78'), VIO = so(['#8480c8', '#9a96d8', '#b0ace8', '#c8c6f4', '#e0defc', '#ffffff'], '#5a5698'), SPK = so(['#e4e4fc', '#f0f0ff', '#fafaff', '#ffffff', '#ffffff', '#ffffff'], '#9a96d8');

// ═════ ねこそぎ ═════
// 家の 屋根ほどの 葉: 付け根・むき・長さ・はば・たれ
function roofLeaf(K, x, y, a, l, wd, sag, m, o = {}) {
  const ax = (u) => { const q = a + sag * u * u; let X = 0, Y = 0; const n = 12; for (let i = 0; i < n; i++) { const v = (i + 0.5) / n * u, w = a + sag * v * v; X += cos(w) * l * u / n; Y += sin(w) * l * u / n; } return [x + X, y + Y, q]; }, W = (u) => (u < 0.2 ? 0.05 + u * 0.5 : u < 0.62 ? 0.15 + sin((u - 0.2) / 0.42 * PI / 2) * 0.85 : cos((u - 0.62) / 0.38 * PI / 2) ** 0.8) * wd;
  const E = (s) => Array.from({ length: 27 }, (_, i) => { const u = 0.12 + i / 26 * 0.88, [X, Y, q] = ax(u), w = W(u) * (1 + (i % 4 === 2 ? 0.1 : i % 4 === 0 ? -0.06 : 0)) * s; return [X - sin(q) * w, Y + cos(q) * w]; });
  const id = K.poly([...E(-1), ...E(1).reverse()], m, { cast: true, bias: o.bias || 0 }, 3), up = K.poly([...E(-1), ...Array.from({ length: 14 }, (_, i) => ax(1 - i / 13 * 0.88).slice(0, 2))], m, L(K, id, { bias: 0.16, ol: 'none' }), 2); void up;
  for (let i = 0; i < 6; i++) { const u = 0.32 + i * 0.105; for (const s of [-1, 1]) { const [X, Y] = ax(u), [X2, Y2, q] = ax(min(0.98, u + 0.11)), w = W(min(0.96, u + 0.1)) * s * 0.84, mid = [mix(X, X2, 0.4) - sin(q) * w * 0.55, mix(Y, Y2, 0.4) + cos(q) * w * 0.55]; K.crease([[X, Y], mid, [X2 - sin(q) * w, Y2 + cos(q) * w]], 1.8, s < 0 ? 0.42 : 0.3, gp(K.cv, id)); K.crease([[X, Y + 1.6], [mid[0], mid[1] + 1.8], [X2 - sin(q) * w, Y2 + cos(q) * w + 1.6]], 1.2, -0.3, gp(K.cv, id)); } }
  for (const s of [-1, 1]) for (const [u0, u1, d] of o.dead || []) { const P = [], Q = []; for (let i = 0; i <= 8; i++) { const u = mix(u0, u1, i / 8), [X, Y, q] = ax(u), w = W(u) * 1.16 * s, z = d * sin(i / 8 * PI) * (0.7 + rnd(i, u0 * 50 + s) * 0.6); P.push([X - sin(q) * w, Y + cos(q) * w]); Q.unshift([X - sin(q) * (w - s * z * W(u)), Y + cos(q) * (w - s * z * W(u))]); } K.poly([...P, ...Q], DEAD, L(K, id, { ol: 'soft', bias: s < 0 ? 0.08 : -0.1 }), 2); }
  for (const [u, v, r] of o.hole || []) { const [X, Y, q] = ax(u), w = W(u) * v, x0 = X - sin(q) * w, y0 = Y + cos(q) * w, S0 = (k) => Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, z = r * k * (0.72 + rnd(i, u * 90 + v) * 0.56); return [x0 + cos(a) * z * 1.2, y0 + sin(a) * z]; }); K.poly(S0(1.42), DEAD, L(K, id, { ol: 'none', bias: 0.05 }), 2); thin(K.cv, K.poly(S0(0.94), CRK, { cast: false, ol: 'soft' }, 2), 0); }
  K.tube([0, 0.2, 0.4, 0.6, 0.8, 0.97].map((u) => ax(u).slice(0, 2)), [7.5, 6.4, 5, 3.6, 2.2, 0.9], PITH, { cast: false, bias: o.bias || 0 }); K.crease([0.02, 0.2, 0.4, 0.6].map((u) => { const [X, Y] = ax(u); return [X + 1.4, Y + 1.8]; }), 1.4, -0.24); return id;
}
const NP = { '': [0, 0], futo: [1, 0], futo2: [2, 0], hige: [0, 1], higefuto: [1, 1], higefuto2: [2, 1], tome: [0, 0, 1] };
const path0 = (l, n = 5) => { const O = []; for (let i = 0; i < l.length - 1; i++) for (let q = 0; q < n; q++) { const f = q / n, s = f * f * (3 - 2 * f); O.push([mix(l[i][0], l[i + 1][0], f), mix(l[i][1], l[i + 1][1], s)]); } O.push(l.at(-1)); return O; };
const neko = (v) => (cv, S) => {
  const [big, more, tm0] = NP[v], dn = S.down, tm = tm0 ? 1 : dn, k = 0.87 + big * 0.065, K = stand(cv, S, { go: 11, rot: 0.5, fall: 0.02, k }), w = S.sway, t = S.idle ? S.t * TAU : 0, br = S.breath * 2, lean = S.wind * 0.09 - S.hit * 0.13 - tm * 0.05, puff = 1 + big * 0.035;
  const cy = -74 + tm * 12, at = (x, y) => { const X = x * puff, Y = y; return [X * cos(lean) - (Y + 20) * sin(lean) * -1 * -1 + 0, cy + Y * cos(lean) + X * sin(lean) - (Y < 0 ? br * -Y / 60 : 0)]; };
  let B0 = 0; const c0 = at(0, -4), SPH = [c0[0] - 6, c0[1] - 6, 100, 74]; // 体の 丸み（ひげの つけ根も おなじ 影で なじませる）
  // 後ろの もり土・穴
  K.poly([[-150, 0], [-132, -15], [-104, -20], [-70, -30], [0, -34], [70, -30], [108, -22], [136, -13], [150, 0]], SOIL, { cast: false, bias: -0.3 }, 3); K.poly(ell(0, -22, 100, 15), HOL, { cast: false, bias: 0 }, 0);
  // ひげ: 地面を つかむ（後ろ）
  let hn = 0;
  const hair = (P0, r, far, o = {}) => {
    const sd = hn++, b = (far ? -0.26 : o.b || 0) - (sd % 3) * 0.05, P1 = P0.map((p, i) => [p[0], tm && i && abs(P0[0][0]) < 60 * k ? min(-4, max(p[1], P0[0][1] + i * 5)) : p[1]]), n = 11, P = [], R = [];
    for (let i = 0; i <= n; i++) { const u = i / n * (P1.length - 1), a = min(P1.length - 2, Math.floor(u)), f = u - a, g = (z, q) => P1[max(0, min(P1.length - 1, z))][q], c = (q) => 0.5 * (2 * g(a, q) + (g(a + 1, q) - g(a - 1, q)) * f + (2 * g(a - 1, q) - 5 * g(a, q) + 4 * g(a + 1, q) - g(a + 2, q)) * f * f + (3 * g(a, q) - g(a - 1, q) - 3 * g(a + 1, q) + g(a + 2, q)) * f * f * f), j = i && i < n ? r * 0.34 : 0; P.push([c(0) + (rnd(i, sd * 7 + 1) - 0.5) * j * 2, c(1) + (rnd(i, sd * 7 + 2) - 0.5) * j]); R.push(r * (1.12 - i / n * 0.62) * (i % 3 === 1 ? 1.22 : 0.84 + rnd(i, sd + 30) * 0.2)); }
    const hid = K.tube(P, R, HIG, { cast: !far, bias: b }), own = [hid];
    for (let i = 1; i < n; i++) { const [x, y] = P[i], q = R[i], a = Math.atan2(P[i + 1][1] - P[i - 1][1], P[i + 1][0] - P[i - 1][0]), X = (d, e) => [x - sin(a) * q * d + cos(a) * e, y + cos(a) * q * d + sin(a) * e]; if (i % 3 === 1) { K.crease([X(-0.95, 0), X(0, q * 0.34), X(0.95, 0)], 1.5, -0.42, own); K.crease([X(-0.8, -2.2), X(0, q * 0.3 - 2.2)], 1, 0.34, own); if (!far && r > 5) { const e = i % 2 ? 1 : -1; K.tube([X(e * 0.8, 0), X(e * 1.7, 3), X(e * 2.2, 8)], [1.5, 1, 0.4], HIG, { cast: false, bias: b - 0.1 }); } } else K.crease([X(-0.5, -q * 0.5), X(-0.2, q * 0.5)], 1, i % 2 ? -0.3 : 0.24, own); }
    if (!far) { const l = L(K, B0, { ol: 'none', sph: SPH }); l.clip.push(hid); K.poly(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, z = r * (1.2 + rnd(i, sd) * 0.7); return [P[0][0] + cos(a) * z * 1.1, P[0][1] + sin(a) * z]; }), KAB, l, 2); const d = P[1][0] < P[0][0] ? -1 : 1; for (const q of [0.5, 1.1, 1.7]) K.crease([[P[0][0] + d * r * q, P[0][1] - r * 0.9], [P[0][0] + d * r * (q + 0.36), P[0][1]], [P[0][0] + d * r * q, P[0][1] + r * 0.9]], 1.6, -0.36, gp(cv, B0)); }
    const e = P[n], q = P[n - 1], a = Math.atan2(e[1] - q[1], e[0] - q[0]), ln = o.free ? 0.8 : 1; for (const d of o.tip || [-1.25, -0.45, 0.35, 1.15]) { const L1 = r * (1.5 + rnd(sd, d * 9) * 0.6), z = r * 0.34, m = [e[0] + cos(a + d) * L1, e[1] + sin(a + d) * L1 * 0.8], f = [m[0] + cos(a + d * (o.free ? 1.2 : 0.35)) * L1 * 0.9 * ln, m[1] + sin(a + d * (o.free ? 1.2 : 0.35)) * L1 * 0.8 * ln]; K.tube([e, m, [f[0], min(0, f[1])]], [z * 1.15, z, 0.6], HIG, { cast: !far, bias: b + 0.04 }); K.ball(m[0], m[1], z * 1.3, z * 1.2, HIG, { cast: false, bias: b + 0.1 }); }
  };
  const slack = tm * 12;
  hair([at(-52, 20), [-96, -62 + slack * 2], [-122, -42 + slack], [-132, -10]], 6, 1); hair([at(54, 18), [100, -66 + slack * 2], [126, -44 + slack], [138, -11]], 6, 1); if (more) { hair([at(-60, 4), [-114, -92], [-136, -60], [-142, -14]], 5.4, 1); hair([at(62, 2), [116, -96], [140, -62], [145, -14]], 5.4, 1); hair([at(40, -40), [92, -140], [126, -132], [138, -106]], 5, 1); }
  // 葉（奥 → 手前）: 3まい
  const top = at(0, -60), lw = w * 0.05 + sin(t) * 0.012 + S.hurt * 0.12, dr = tm * 0.55;
  roofLeaf(K, top[0] + 3, top[1] + 4, -1.32 + lw + lean + dr * 0.8, 112 - tm * 6, 40, 0.34 + lw + dr, LFB, { bias: -0.14, dead: [[0.7, 1, 0.5]], hole: [[0.56, 0.5, 5.4], [0.72, -0.45, 4]] });
  roofLeaf(K, top[0] + 8, top[1] + 5, -0.72 + lw * 1.2 + lean + dr * 0.4, 142, 38, 0.72 + lw * 1.4 + dr * 0.6 - S.wind * 0.12, LFC, { bias: -0.06, dead: [[0.34, 0.62, 0.34], [0.74, 1, 0.55]], hole: [[0.6, -0.5, 6.4], [0.7, 0.42, 4.6], [0.46, 0.55, 3.6], [0.82, -0.3, 3.4]] });
  roofLeaf(K, top[0] - 8, top[1] + 5, -2.42 + lw + lean - dr * 0.4, 142, 39, -0.72 + lw - dr * 0.6 + S.wind * 0.25 - S.hit * 0.1, LFB, { bias: 0.04, dead: [[0.42, 0.66, 0.3], [0.8, 1, 0.6]], hole: [[0.52, 0.5, 6], [0.66, -0.48, 5.4], [0.8, 0.36, 3.8]] });
  // 体: 白い かぶ。肩は 広く、下は 根へ すぼむ
  const bod = [[0, -60], [-24, -65], [-46, -61], [-64, -50], [-80, -39], [-84, -22], [-93, -10], [-91, 7], [-82, 15], [-80, 29], [-60, 43], [-38, 51], [0, 62], [34, 57], [56, 44], [78, 34], [84, 18], [95, 6], [91, -14], [82, -24], [80, -40], [60, -52], [42, -63], [22, -62]].map(([x, y]) => at(x * (tm ? 0.95 + (y > 0 ? 0.04 : 0) : 1), y)), B = B0 = K.poly(bod, KAB, { cast: true, sph: SPH }, 4), IN = (o) => L(K, B, o);
  // 肩の うす紫・首・年の すじ
  K.poly([[-48, -62], [-20, -70], [20, -70], [48, -62], [36, -48], [12, -44], [-14, -45], [-38, -49]].map(([x, y]) => at(x, y)), KABP, IN({ bias: 0.06 }), 4); for (let i = 0; i < 11; i++) { const u = i / 10 * 2 - 1; K.crease([at(u * 24, -60), at(u * 52, -50 + abs(u) * 6), at(u * 74, -30 + abs(u) * 10)], 1.7, i % 2 ? -0.22 : 0.26, gp(cv, B)); }
  // 年ごとの くびれ: 深い しわの 帯（みぞ + 下の 明るい へり）
  for (const [y, s, z] of [[-41, 0.82, 0], [-27, 0.95, 1], [-14, 1, 2], [2, 1.02, 3], [15, 0.97, 4], [27, 0.9, 5], [39, 0.72, 6]]) for (const [u0, u1] of [[-1, -0.3 + rnd(z, 5) * 0.3], [-0.16 + rnd(z, 6) * 0.3, 0.42 + rnd(z, 7) * 0.2], [0.56, 1]]) { const P = []; for (let i = 0; i <= 8; i++) { const u = mix(u0, u1, i / 8); P.push([u * 91 * s, y + (1 - u * u) * 10 + sin(i * 1.9 + z * 2 + u0 * 5) * 1.8]); } const w = 1.6 + rnd(z, u0 * 9 + 8) * 1.8; K.crease(P.map(([x, q]) => at(x, q)), w, -0.4, gp(cv, B)); K.crease(P.map(([x, q]) => at(x, q + w)), 1.2, 0.26, gp(cv, B)); }
  for (let i = 0; i < 46; i++) { const u = rnd(i, 81) * 1.9 - 0.95, y = -40 + rnd(i, 82) * 84, x = u * 84 * Math.sqrt(max(0.1, 1 - (y / 74) ** 2)); K.crease([at(x, y), at(x + 3 + rnd(i, 83) * 7, y + (rnd(i, 84) - 0.3) * 5)], 1 + rnd(i, 85), i % 3 ? -0.28 : 0.24, gp(cv, B)); }
  // 割れ目: ふだんは 細い。体力 半分から 開いて、中が 暗い（奥に すじ）
  const crack = (l, w) => { const n = l.length - 1, W = (i) => w * sin((i + 0.35) / (n + 0.7) * PI) * (0.8 + rnd(i, l[0][0]) * 0.5), e = (d, z) => l.map(([x, y], i) => at(x + d * (W(i) + z), y + (d > 0 ? 1.4 : 0))); K.poly([...e(-1, 1.6), ...e(1, 1.6).reverse()], KAB, IN({ bias: 0.3 }), 1); const id = K.poly([...e(-1, 0), ...e(1, 0).reverse()], CRK, IN({ ol: 'soft', bias: -0.2 }), 1); if (w > 4) { for (let i = 1; i < n; i++) if (i % 2) K.tube([at(l[i][0] - W(i), l[i][1] - 2), at(l[i][0], l[i][1] + 1.6), at(l[i][0] + W(i), l[i][1] - 1)], [1.2, 0.7, 1.1], HIG, { cast: false, bias: -0.24 }); K.crease(l.map(([x, y], i) => at(x + W(i) * 0.5, y)), 1.6, 0.24, [id]); } };
  const cw = tm0 ? 0.9 : more ? 6.6 : 1.9; crack([[-30, -46], [-37, -32], [-31, -18], [-40, -4], [-34, 10], [-38, 22]], cw); crack([[36, -40], [30, -26], [38, -12], [33, 2], [42, 12]], cw * 0.9); crack([[2, -28], [8, -14], [-1, 0], [6, 14], [0, 26], [5, 36]], cw * (more ? 1.1 : 0.7)); if (more) { crack([[-66, -22], [-60, -10], [-67, 2], [-62, 12]], 4.4); crack([[64, -14], [70, -2], [63, 8], [68, 20]], 4.2); }
  // 巻きついた 細い 根
  for (const [l, z] of [[[[-88, 10], [-60, 2], [-26, 8], [10, -2], [44, 6], [72, -6], [90, 2]], 2.4], [[[-58, -52], [-52, -30], [-62, -8], [-50, 16], [-56, 40]], 2], [[[58, -52], [48, -34], [58, -14], [50, 6], [60, 30], [52, 46]], 2.2], [[[-82, 26], [-44, 32], [-8, 24], [30, 34], [74, 28]], 1.8], [[[-20, -50], [-14, -30], [-22, -10], [-10, 14], [-18, 40]], 1.5]]) { const P = path0(l).map(([x, y], i) => at(x + sin(i * 1.7 + z) * 1.4, y + cos(i * 2.1) * 1.4)); K.tube(P, P.map((_, i) => z * (i % 4 === 2 ? 1.3 : 0.9)), RT, { cast: true, bias: (z % 1) * 0.3 - 0.1 }); }
  if (tm) for (const l of [[[-60, -26], [-46, -14], [-52, 4]], [[50, -30], [40, -14], [48, 6]], [[-14, -20], [-6, -4], [-14, 16]]]) K.crease(l.map(([x, y]) => at(x, y)), 2.2, -0.3, gp(cv, B)); // しぼんだ しわ
  // 土の しみ: 下と 右に 濃い
  // 肩に のった 土・こけ・小さな 芽
  for (const [x, y, a, b] of [[62, -46, 19, 7], [74, -34, 14, 7], [44, -56, 13, 5], [-72, -38, 12, 5]]) K.poly(Array.from({ length: 11 }, (_, i) => { const q = i / 11 * TAU, r = 0.84 + rnd(i, x) * 0.34; return at(x + cos(q) * a * r, y + sin(q) * b * r); }), SOIL, { cast: true, bias: 0.05 }, 2); for (const [x, y] of [[58, -50], [72, -40]]) { const [X, Y] = at(x, y); K.poly(ell(X, Y - 1, 8, 3.4, 9), MSS, { cast: false, ol: 'soft' }, 2); }
  { const [X, Y] = at(66, -48); K.tube([[X, Y], [X + 1, Y - 8]], 1.3, GL, { cast: false }); for (const d of [-1, 1]) leaf(K, X + 1, Y - 8, -PI / 2 + d * 0.8 + w * 0.06, 10, GL, { w: 1.2 }); }
  for (const [x, y, a, b] of [[-62, 34, 26, 11], [-20, 48, 30, 11], [30, 48, 30, 12], [66, 30, 22, 14], [82, 6, 13, 18], [16, 22, 11, 4], [-34, 26, 9, 3], [58, -30, 20, 9], [-74, -20, 11, 6], [-6, -44, 13, 4]]) K.poly(Array.from({ length: 10 }, (_, i) => { const q = i / 10 * TAU, r = 0.8 + rnd(i, x + 3) * 0.4; return at(x + cos(q) * a * r, y + sin(q) * b * r); }), STAIN, IN({ bias: 0 }), 3); // 土の よごれ
  // えくぼ から 出る 細い ひげ
  for (const [x, y, dx, dy] of [[-70, 14, -13, 9], [-40, 34, -8, 13], [66, 16, 13, 8], [30, 36, 7, 12], [-4, 30, -3, 13], [48, -8, 11, 5], [-56, -6, -10, 7], ...(more ? [[-30, 8, -10, 12], [36, 12, 9, 13], [4, 8, 6, 14], [-78, -14, -14, 4], [80, -12, 14, 4]] : [])]) { const p = at(x, y), l = 1 + more * 0.5; K.tube([p, [p[0] + dx * 0.7 * l, p[1] + dy * 0.4 * l], [p[0] + dx * l + w * 1.5, p[1] + dy * 1.1 * l]], [1.9, 1.3, 0.5], HIG, { cast: true }); }
  // 手前の 土: われて、もり上がる
  for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15 * 2 - 1, a = 17 + rnd(i, 21) * 12, h = 13 + rnd(i, 22) * 11 + (1 - u * u) * 5, x = u * 128 + (rnd(i, 23) - 0.5) * 8; K.poly([[x - a, 1], [x - a * 0.8, -h * 0.66], [x - a * 0.2, -h - rnd(i, 24) * 5, 1], [x + a * 0.5, -h * 0.86], [x + a, -h * 0.3, 1], [x + a * 0.9, 1]], SOIL, { cast: true, bias: (i % 3) * 0.09 - 0.06 }, 1); } for (const [x, y, r] of [[-62, -9, 8], [28, -8, 7], [96, -8, 9]]) { K.ball(x, y, r * 1.25, r, STN, { cast: true }); K.crease([[x - r * 0.7, y - r * 0.3], [x + r * 0.1, y - r * 0.55]], 1.4, 0.4); }
  // 手前の 大きな ひげ: 左は 打つ 手、ほかは 土・石・若木を つかむ
  { const h = S.hit, wd = S.wind; if (wd) hair([at(-66, 14), [-112, -76 - wd * 10], [-116, -124], [-94, -158]], 11, 0, { b: 0.06, free: 1 }); else if (h) hair([at(-66, 18), [-112, -74], [-136, -58], [-150, -38]], 11, 0, { b: 0.06, free: 1 }); else hair([at(-66, 18), [-108, -58 + slack], [-122, -38 + slack * 0.6], [-116 + sin(t) * 1.4, -13]], 11.5, 0, { b: 0.04 }); }
  hair([at(68, 20), [106, -56 + slack], [118, -34 + slack * 0.6], [106, -13]], 9.4, 0); hair([at(-30, 46), [-50, -32], [-58, -20], [-61, -15]], 5.4, 0); hair([at(36, 46), [46, -34], [36, -22], [29, -15]], 7.6, 0); hair([at(2, 52), [-4, -20], [-2, -8]], 4.6, 0);
  if (more) { hair([at(-74, -4), [-120, -104 + (S.wind + S.hit) * 6], [-138, -92], [-140, -70 + sin(t + 1) * 3]], 6.4, 0, { b: 0.02 }); hair([at(76, -4), [116, -100], [136, -86], [140, -62 + sin(t + 2) * 3]], 6.4, 0); hair([at(-12, 40), [-18, -38], [-26, -18], [-24, -5]], 5.6, 0); hair([at(56, 34), [78, -46], [74, -22], [80, -5]], 5.6, 0); }
  // つかまれて かたむいた 若木（右）。はなすと まっすぐ
  { const a = tm ? 0 : 1, x = 132, P = tm ? [[x, 0], [x + 1, -22], [x, -46]] : [[x, 0], [x - 4, -20], [x - 17, -42]]; K.tube(P, [3, 2.4, 1.4], RT, { cast: true }); const e = P[2]; for (const [q, l] of [[-1.57, 20], [-2.4, 18], [-0.7, 18], [-3, 14], [0, 14]]) leaf(K, e[0], e[1] + 2, q - a * 0.5 + w * 0.05, l, GL, { w: 1.2 }); if (a) K.tube([[104, -40], [113, -48], [122, -42], [119, -34]], [3.2, 2.6, 2, 0.8], HIG, { cast: true }); }
};
const nekoFx = (g, S) => { if (S.hit) for (const [x, y, l] of [[-150, -84, 50], [-154, -66, 62], [-150, -24, 54]]) g.line([[x, y], [x + l * 0.5, y - 7], [x + l, y - 8]], '#fdf6e2', 0.8, 6); if (S.wind) for (let i = 0; i < 7; i++) { const x = -110 + i * 36; g.line([[x, -26 - (i % 3) * 9], [x + 2, -22 - (i % 3) * 9]], '#a08468', 0.9, 8); } };

// ═════ ながあめ ═════
const NG = { '': ['ko', 0], zaa: ['zaa', 0], kami: ['kami', 0], hare: ['hare', 0], hiku: ['ko', 1], hikuzaa: ['zaa', 1], hikukami: ['kami', 1], hikuhare: ['hare', 1], tome: ['tome', 0] };
const HX = 58; // 根の 穴（右）
const naga = (v) => (cv, S) => {
  const [sk, low] = NG[v], dn = S.down, st = dn ? 'tome' : sk, K0 = stand(cv, S, { go: 14, rot: 0.4, fall: 0.01 }), t = S.idle ? S.t * TAU : S.hit * 0.8, w = S.sway, wd = S.wind, h = S.hit, y0 = low ? 22 : 0, kx = low ? 1.78 : 1.68, ky = low ? 1.36 : 1.5, cx = -12 + wd * 6 - h * 9 - S.hurt * -4, cy = -92 + y0 + S.breath * -2.6 - wd * 8 + dn * 16;
  const dark = st === 'zaa' || st === 'kami', pale = st === 'hare' || st === 'tome', B = pale ? CLD.pale : dark ? CLD.dark : CLD.mid, H = pale ? CLD.mid : CLD.hem, T = (x, y) => [cx + x * kx, cy + y * ky];
  // 根の 穴: からんだ 根の ふち
  K0.poly(ell(HX, -10, 46, 12), HOL, { cast: false }, 0);
  for (let i = 0; i < 9; i++) { const a = PI + (i + 0.5) / 9 * PI, x = HX + cos(a) * 47, y = -10 + sin(a) * 12; K0.tube([[x - 13, y + 3], [x, y - 4], [x + 13, y + 2]], [2.4, 4, 2.4], RT, { cast: false, bias: -0.22 + (i % 3) * 0.05 }); }
  const n0 = cv.parts.length; // ここから 先が 雲（穴と 水たまりは うすくしない）
  // 体の 先: 渦の 下から、ねじれながら 穴へ
  const N = 9, neck = Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return [mix(cx + 26 * kx, HX, u ** 0.8) + sin(u * 6 + t) * 3 * (1 - u), mix(cy - 4, -8, u), mix(26, 11, u ** 0.8)]; }); for (const [i, [x, y, r]] of neck.entries()) { K0.ball(x - r * 0.4, y, r * 0.86, r * 0.62, i > 4 ? H : B, { cast: true, bias: -0.08 }); K0.ball(x + r * 0.46, y + 3, r * 0.8, r * 0.58, i > 4 ? H : B, { cast: false, bias: -0.2 }); } for (const u of [2, 4, 6]) { const [x, y, r] = neck[u]; K0.crease([[x - r, y + 3], [x, y + 7], [x + r * 1.05, y]], 2, -0.34); }
  const n1 = cv.parts.length;
  for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * PI, x = HX + cos(a) * 47, y = -10 + sin(a) * 12; K0.tube([[x - 14, y - 2], [x, y + 3], [x + 14, y - 1]], [2.8, 4.8, 2.6], RT, { cast: true, bias: (i % 3) * 0.06 }); } for (const [x, e] of [[HX - 44, HX - 74], [HX + 44, HX + 76]]) K0.tube([[x, -10], [(x + e) / 2, -14], [e, -1]], [4.6, 3.6, 1], RT, { cast: true });
  // 足もとの 水たまり（穴から あふれる）
  { const p = K0.poly(ell(-44, -4, 58, 6), WATR, { cast: false, n: 'flat', ol: 'soft', bias: 0.05 }, 3); for (const x of [-72, -36, -12]) K0.crease(ell(x, -4, 9 + (st === 'zaa' ? 3 : 0), 2, 14), 1, 0.5, gp(cv, p)); }
  const n2 = cv.parts.length;
  // 上に とがる こぶ（雷）: 奥
  if (st === 'kami') for (const [x, a, l, r] of [[-50, -2.5, 60, 26], [-28, -2.06, 64, 30], [2, -1.7, 58, 32], [30, -1.32, 66, 29], [50, -0.84, 58, 25]]) { const [X, Y] = T(x, (low ? -52 : -46) + abs(x) * 0.34), P = (u, d) => { const q = a + (u - 0.3) * 0.26; return [X + cos(q) * l * u - sin(a) * r * d, Y + sin(q) * l * u + cos(a) * r * d]; }; K0.poly([P(-0.4, -1), P(0.12, -1.02), P(0.36, -0.66), P(0.5, -0.74), P(0.78, -0.4), [...P(1.14, 0.1), 1], P(0.76, 0.36), P(0.52, 0.66), P(0.36, 0.62), P(0.1, 1), P(-0.4, 1)], B, { cast: true, sph: [X, Y, r * 1.3, l] }, 3); K0.crease([P(0.1, -0.5), P(0.5, -0.3), P(0.86, -0.06)], 2, 0.34); }
  // どしゃ降り: 重く たれた すそ
  if (st === 'zaa') for (const [x, y, r, l] of [[-52, 4, 12, 30], [-38, 14, 13, 38], [-22, 24, 15, 34], [-5, 22, 14, 38], [12, 16, 13, 36], [27, 8, 12, 28]]) { const [X, Y] = T(x, y); K0.poly([[X - r * 1.2, Y - 10], [X - r * 1.15, Y + l * 0.4], [X - r * 0.5, Y + l * 0.92], [X, Y + l], [X + r * 0.5, Y + l * 0.92], [X + r * 1.15, Y + l * 0.4], [X + r * 1.2, Y - 10]], H, { cast: true, bias: 0.1 }, 4); K0.crease([[X - r * 0.6, Y + l * 0.2], [X - r * 0.4, Y + l * 0.62]], 2.4, 0.36); }
  cloudBody19(K0.sub(cx, cy, w * 0.012 + (h ? -0.06 : 0) + wd * 0.05, kx, ky), { dark, pale, t });
  // 風に ちぎれた 小さな 雲
  for (const [x, y, r] of [[-64, -34, 5], [-60, -8, 4], [62, -40, 5], [-52, -56, 4]]) { const [X, Y] = T(x, y), d = sin(t + x) * 2; K0.ball(X + d, Y, r * 2.6, r * 1.5, B, { cast: false }); K0.ball(X + d + r * 1.6, Y + 2, r * 1.8, r * 1.1, B, { cast: false, bias: -0.1 }); }
  // 渦の まん中
  const [ex, ey] = T(0, -22);
  if (st === 'hare') { // 晴れ間: まん中から 下へ 雲が 切れて、光が 太く さす（太陽は かかない）
    const J = (P, d) => P.map(([a, b], i) => [ex + a + (rnd(i, d) - 0.5) * 5, ey + b + (rnd(i, d + 1) - 0.5) * 4]), gap = [[-10, -34], [8, -40], [22, -28], [30, -8], [24, 10], [28, 26], [20, 44], [24, 62], [6, 68], [-12, 64], [-14, 46], [-26, 30], [-22, 12], [-32, -4], [-26, -22]];
    K0.poly(J(gap.map(([a, b]) => [a * 1.34, b * 1.16]), 61), CLD.mid, { cast: false, bias: -0.3, ol: 'soft' }, 3); K0.poly(J(gap, 61), LIT, { cast: false, n: 'flat', bias: 0.1, ol: 'none' }, 3); K0.poly(J(gap.map(([a, b]) => [a * 0.62 + 2, b * 0.7 - 2]), 61), LIT, { cast: false, n: 'flat', bias: 0.7, ol: 'none' }, 3);
    for (const [a, b, z] of [[-40, -18, 13], [-34, 12, 11], [-36, 34, 12], [-22, 56, 11], [38, -20, 13], [38, 4, 11], [36, 28, 12], [32, 52, 11], [-14, -46, 12], [14, -50, 13]]) for (const q of [0, 1]) K0.ball(ex + a + q * z * 0.6 * (a < 0 ? -1 : 1), ey + b + q * 4, z * (1.1 - q * 0.2), z * (0.78 - q * 0.1), B, { cast: false, ol: q ? 'none' : 'soft', bias: a < 0 ? 0.02 : 0.14 }); // 切れた ふちの 雲
  }
  else if (st !== 'tome') { K0.ball(ex, ey, 11, 9, H, { cast: false, bias: -0.3, ol: 'soft' }); K0.crease(Array.from({ length: 16 }, (_, i) => { const u = i / 15, a = u * TAU * 1.3 + 1, r = 10 * (1 - u * 0.8); return [ex + cos(a) * r, ey + sin(a) * r * 0.8]; }), 1.8, 0.4); }
  if (st === 'kami') { // 雷: 雲の 中が 光り、細い 稲妻が 枝分かれして 走る
    for (const [a, b, z, k] of [[4, 0, 34, 0.5], [6, -2, 17, 0.6], [-58, 22, 22, 0.42], [56, -26, 20, 0.4], [-20, -44, 18, 0.34]]) K0.glow(ex + a, ey + b, z * 1.2, z, k > 0.55 ? '#f4f0ff' : '#b8b6ee', k);
    const bolt = (x, y, a, l, r, d, sd) => { const n = max(3, Math.round(l / 9)), P = [[x, y]]; for (let i = 1; i <= n; i++) { const q = a + (rnd(i, sd) - 0.5) * 1.5, p = P[i - 1]; P.push([p[0] + cos(q) * l / n, p[1] + sin(q) * l / n]); } K0.tube(P, P.map((_, i) => max(0.3, r * (1 - i / n * 0.75) + 1.1)), VIO, { cast: false, ol: 'none', n: 'flat' }); K0.tube(P, P.map((_, i) => max(0.28, r * (1 - i / n * 0.75))), SPK, { cast: false, ol: 'none', n: 'flat', bias: 0.6 }); if (d) for (const [u, e] of [[0.3, 0.8], [0.52, -0.75], [0.74, 0.6]]) { const p = P[Math.round(u * n)]; bolt(p[0], p[1], a + e, l * (0.52 - u * 0.2), r * 0.62, d - 1, sd + u * 40 + d); } };
    bolt(ex + 2, ey - 2, 2.5, 96, 1.7, 2, 3); bolt(ex + 6, ey, 0.5, 70, 1.4, 2, 8); bolt(ex, ey - 4, -2.0, 52, 1.2, 1, 14); bolt(ex - 20, cy + 26, 1.72, -cy - 34, 1.7, 1, 21); // さいごの 1本は 地面へ
  }
  if (st === 'tome') for (const id of cv.parts.keys()) if ((id >= n0 && id < n1) || id >= n2) thin(cv, id, (x, y) => 1 - 0.75 * cl((Math.hypot((x - ex) / 96, (y - ey) / 74) - 0.5) / 0.62)); // ふちから うすく とける
};
const nagaFx = (v) => (g, S) => {
  const [sk, low] = NG[v], st = S.down ? 'tome' : sk, T = S.idle ? S.t : 0.35, y0 = low ? -44 : -64, d = S.hit ? -16 : -2, H = -y0;
  if (st === 'ko') for (let i = 0; i < 20; i++) { const q = (T + rnd(i, 1)) % 1, x = -110 + rnd(i, 2) * 136, y = y0 + q * H; g.line([[x + d * q, y], [x + d * q, y + 2.6]], i % 3 ? '#cfe6ee' : '#ffffff', 0.9 * (1 - q * 0.3), 8); }
  if (st === 'zaa') for (let i = 0; i < 46; i++) { const q = (T + rnd(i, 3)) % 1, x = -122 + rnd(i, 4) * 152, y = y0 + 14 + q * (H - 32), l = 17 + rnd(i, 5) * 13; g.line([[x + d * q, y], [x + d * q + d * 0.2, min(-1, y + l)]], i % 3 ? '#b8d6e6' : '#f4fcff', 0.8, i % 4 ? 5 : 7); }
  if (st === 'kami') for (let i = 0; i < 12; i++) { const q = (T + rnd(i, 6)) % 1, x = -106 + rnd(i, 7) * 128, y = y0 + q * H; g.line([[x, y], [x - 1, min(-1, y + 7)]], '#c4d8e8', 0.7, 5); }

  if (st === 'hare') for (const [a0, a1, b0, b1, n, k, wd] of [[-10, 14, -98, -22, 9, 0.15, 9], [-2, 10, -64, -36, 5, 0.17, 8], [8, 17, 2, 16, 4, 0.15, 7]]) for (let i = 0; i < n; i++) { const u = i / (n - 1), t0 = low ? -100 : -122; g.line([[-12 + a0 + (a1 - a0) * u, t0], [b0 + (b1 - b0) * u, -5]], i % 2 ? '#fff8d8' : '#fffdf0', k, wd * 2.4); } // 太い 光の 筋
  if (S.hit) for (let i = 0; i < 6; i++) { const x = -96 - i * 9, y = -70 + i * 9; g.line([[x, y], [x - 9, y + 16]], '#e6f6fa', 0.9, 8); }
};

const M = (size, pad, kind, paint, over) => ({ size, u: 2, pad, kind, paint, over }), A = (v) => M([148, 118], [22, 6], 'swing', neko(v), nekoFx), C = (v) => M([136, 112], [22, 10], 'cast', naga(v), nagaFx(v)), of = (id, F, T) => Object.fromEntries(Object.keys(T).map((v) => [v ? `${id}~${v}` : id, F(v)]));
export const C19A_BOSS = { ...of('c19a_nekosogi', A, NP), ...of('c19a_nagaame', C, NG) };
void GR; void SEED; void WHI; void cl;
