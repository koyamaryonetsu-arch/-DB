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

const TAU = Math.PI * 2, PI = Math.PI, { sin, cos, max, min, abs } = Math, so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), cl = (v, a = 0, b = 1) => max(a, min(b, v));
const ell = (x, y, a, b, n = 24) => Array.from({ length: n }, (_, i) => [x + cos(i / n * TAU) * a, y + sin(i / n * TAU) * b]);
const KAB = so(['#8e8a94', '#b4aeb2', '#d6d0cc', '#eee9e0', '#fbf8f0', '#ffffff'], '#4a444c'), KABP = so(['#8c5a70', '#ae7488', '#cc94a2', '#e2b4bc', '#f2d4d6', '#ffffff'], '#4c2c3a'), HIG = so(['#8a7c70', '#aea092', '#cec2b2', '#e6dece', '#f7f2e6', '#ffffff'], '#463c34'), SOIL = so(['#2c1f18', '#443127', '#5e4637', '#7a5e4a', '#9a7c62', '#c2a486'], '#160e0a'), LFB = so(['#1f4a34', '#2e6640', '#468650', '#6aa864', '#9acc80', '#d2eaa8'], '#12291e'), LFC = so(['#2f5a34', '#457a42', '#629a50', '#8abc68', '#b8dc8c', '#e6f6bc'], '#1a3420'), PITH = so(['#8c9c64', '#aebc80', '#ccd8a0', '#e4ecc2', '#f6fae2', '#ffffff'], '#54603a'), HOL = so(['#070a0e', '#0d1218', '#151c24', '#202a34', '#303d48', '#4c5c68'], '#040608'), GOLD = so(['#b8902c', '#d8b040', '#f0d060', '#fbe68c', '#fff6c4', '#ffffff'], '#6a5218');

// ═════ ねこそぎ ═════
// 家の 屋根ほどの 葉: 付け根・むき・長さ・はば・たれ
function roofLeaf(K, x, y, a, l, wd, sag, m, o = {}) {
  const ax = (u) => { const q = a + sag * u * u; let X = 0, Y = 0; const n = 12; for (let i = 0; i < n; i++) { const v = (i + 0.5) / n * u, w = a + sag * v * v; X += cos(w) * l * u / n; Y += sin(w) * l * u / n; } return [x + X, y + Y, q]; }, W = (u) => (u < 0.2 ? 0.05 + u * 0.5 : u < 0.62 ? 0.15 + sin((u - 0.2) / 0.42 * PI / 2) * 0.85 : cos((u - 0.62) / 0.38 * PI / 2) ** 0.8) * wd;
  const E = (s) => Array.from({ length: 27 }, (_, i) => { const u = 0.12 + i / 26 * 0.88, [X, Y, q] = ax(u), w = W(u) * (1 + (i % 4 === 2 ? 0.1 : i % 4 === 0 ? -0.06 : 0)) * s; return [X - sin(q) * w, Y + cos(q) * w]; });
  const id = K.poly([...E(-1), ...E(1).reverse()], m, { cast: true, bias: o.bias || 0 }, 3), up = K.poly([...E(-1), ...Array.from({ length: 14 }, (_, i) => ax(1 - i / 13 * 0.88).slice(0, 2))], m, L(K, id, { bias: 0.16, ol: 'none' }), 2); void up;
  for (let i = 0; i < 6; i++) { const u = 0.32 + i * 0.105; for (const s of [-1, 1]) { const [X, Y] = ax(u), [X2, Y2, q] = ax(min(0.98, u + 0.11)), w = W(min(0.96, u + 0.1)) * s * 0.84, mid = [mix(X, X2, 0.4) - sin(q) * w * 0.55, mix(Y, Y2, 0.4) + cos(q) * w * 0.55]; K.crease([[X, Y], mid, [X2 - sin(q) * w, Y2 + cos(q) * w]], 1.8, s < 0 ? 0.42 : 0.3, gp(K.cv, id)); K.crease([[X, Y + 1.6], [mid[0], mid[1] + 1.8], [X2 - sin(q) * w, Y2 + cos(q) * w + 1.6]], 1.2, -0.3, gp(K.cv, id)); } }
  K.tube([0, 0.2, 0.4, 0.6, 0.8, 0.97].map((u) => ax(u).slice(0, 2)), [7.5, 6.4, 5, 3.6, 2.2, 0.9], PITH, { cast: false, bias: o.bias || 0 }); K.crease([0.02, 0.2, 0.4, 0.6].map((u) => { const [X, Y] = ax(u); return [X + 1.4, Y + 1.8]; }), 1.4, -0.24); return id;
}
const NP = { '': [0, 0], futo: [1, 0], futo2: [2, 0], hige: [0, 1], higefuto: [1, 1], higefuto2: [2, 1], tome: [0, 0, 1] };
const neko = (v) => (cv, S) => {
  const [big, more, tm0] = NP[v], dn = S.down, tm = tm0 ? 1 : dn, k = 0.87 + big * 0.065, K = stand(cv, S, { go: 11, rot: 0.5, fall: 0.02, k }), w = S.sway, t = S.idle ? S.t * TAU : 0, br = S.breath * 2, lean = S.wind * 0.09 - S.hit * 0.13 - tm * 0.05, puff = 1 + big * 0.035;
  const cy = -74 + tm * 12, at = (x, y) => { const X = x * puff, Y = y; return [X * cos(lean) - (Y + 20) * sin(lean) * -1 * -1 + 0, cy + Y * cos(lean) + X * sin(lean) - (Y < 0 ? br * -Y / 60 : 0)]; };
  let B0 = 0; const c0 = at(0, -4), SPH = [c0[0] - 6, c0[1] - 6, 100, 74]; // 体の 丸み（ひげの つけ根も おなじ 影で なじませる）
  // 後ろの もり土・穴
  K.poly([[-150, 0], [-132, -15], [-104, -20], [-70, -30], [0, -34], [70, -30], [108, -22], [136, -13], [150, 0]], SOIL, { cast: false, bias: -0.3 }, 3); K.poly(ell(0, -22, 100, 15), HOL, { cast: false, bias: 0 }, 0);
  // ひげ: 地面を つかむ（後ろ）
  const hair = (P, r, far, o = {}) => { P = P.map((p, i) => [p[0], tm && i && abs(P[0][0]) < 60 * k ? min(-4, max(p[1], P[0][1] + i * 5)) : p[1]]); const b = far ? -0.26 : o.b || 0; const hid = K.tube(P, P.map((_, i) => r * (1 - i / (P.length - 1) * 0.74)), HIG, { cast: !far, bias: b, ol: far ? 'line' : 'soft' }); if (!far) { const l = L(K, B0, { ol: 'none', sph: SPH }); l.clip.push(hid); K.poly(ell(P[0][0], P[0][1], r * 1.7, r * 1.5, 16), KAB, l); } const e = P[P.length - 1], q = P[P.length - 2], a = Math.atan2(e[1] - q[1], e[0] - q[0]); for (const d of o.tip || [-0.8, 0.1, 0.9]) K.tube([e, [e[0] + cos(a + d) * r * 1.3, e[1] + sin(a + d) * r * 1.1], [e[0] + cos(a + d * 1.3) * r * 2.5, e[1] + sin(a + d * 1.3) * r * 1.6]], [r * 0.27, r * 0.2, 0.5], HIG, { cast: false, bias: b }); };
  const slack = tm * 12;
  hair([at(-52, 20), [-96, -62 + slack * 2], [-122, -42 + slack], [-132, -10]], 6, 1); hair([at(54, 18), [100, -66 + slack * 2], [126, -44 + slack], [138, -11]], 6, 1); if (more) { hair([at(-60, 4), [-114, -92], [-136, -60], [-142, -14]], 5.4, 1); hair([at(62, 2), [116, -96], [140, -62], [145, -14]], 5.4, 1); hair([at(40, -40), [92, -140], [126, -132], [138, -106]], 5, 1); }
  // 葉（奥 → 手前）: 3まい
  const top = at(0, -60), lw = w * 0.05 + sin(t) * 0.012 + S.hurt * 0.12, dr = tm * 0.55;
  roofLeaf(K, top[0] + 3, top[1] + 4, -1.32 + lw + lean + dr * 0.8, 112 - tm * 6, 40, 0.34 + lw + dr, LFB, { bias: -0.12 });
  roofLeaf(K, top[0] + 8, top[1] + 5, -0.72 + lw * 1.2 + lean + dr * 0.4, 142, 38, 0.72 + lw * 1.4 + dr * 0.6 - S.wind * 0.12, LFC, { bias: -0.04 });
  roofLeaf(K, top[0] - 8, top[1] + 5, -2.42 + lw + lean - dr * 0.4, 142, 39, -0.72 + lw - dr * 0.6 + S.wind * 0.25 - S.hit * 0.1, LFB, { bias: 0.06 });
  // 体: 白い かぶ。肩は 広く、下は 根へ すぼむ
  const bod = [[0, -62], [-26, -64], [-54, -56], [-78, -36], [-89, -8], [-84, 20], [-62, 42], [-34, 55], [0, 62], [34, 55], [62, 42], [84, 20], [89, -8], [78, -36], [54, -56], [26, -64]].map(([x, y]) => at(x * (tm ? 0.95 + (y > 0 ? 0.04 : 0) : 1), y)), B = B0 = K.poly(bod, KAB, { cast: true, sph: SPH }, 4), IN = (o) => L(K, B, o);
  // 肩の うす紫・首・年の すじ
  K.poly([[-48, -62], [-20, -70], [20, -70], [48, -62], [36, -48], [12, -44], [-14, -45], [-38, -49]].map(([x, y]) => at(x, y)), KABP, IN({ bias: 0.06 }), 4); for (let i = 0; i < 11; i++) { const u = i / 10 * 2 - 1; K.crease([at(u * 24, -60), at(u * 52, -50 + abs(u) * 6), at(u * 74, -30 + abs(u) * 10)], 1.7, i % 2 ? -0.22 : 0.26, gp(cv, B)); }
  for (const [y, s, b] of [[-26, 0.93, -0.16], [-4, 0.98, -0.2], [16, 0.93, -0.22], [32, 0.78, -0.24]]) { const P = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; if (y === -4 && abs(u) < 0.2) continue; P.push(at(u * 88 * s, y + (1 - u * u) * 11 + sin(i * 2.1 + y) * 1.6)); } K.crease(P.slice(0, y === 16 ? 9 : 6), 1.8, b, gp(cv, B)); K.crease(P.slice(y === 16 ? 10 : 7), 1.8, b, gp(cv, B)); }
  if (more) for (const l of [[[-30, -40], [-36, -16], [-28, 6], [-34, 26]], [[34, -34], [30, -12], [38, 10]], [[6, -30], [2, -8], [10, 12]]]) { K.crease(l.map(([x, y]) => at(x, y)), 2.8, -0.44, gp(cv, B)); K.crease(l.map(([x, y]) => at(x + 2, y)), 1.2, 0.34, gp(cv, B)); } // 体の われ目（そこからも ひげ）
  if (tm) for (const l of [[[-60, -26], [-46, -14], [-52, 4]], [[50, -30], [40, -14], [48, 6]], [[-14, -20], [-6, -4], [-14, 16]]]) K.crease(l.map(([x, y]) => at(x, y)), 2.2, -0.3, gp(cv, B)); // しぼんだ しわ
  for (const [x, y, a, b] of [[-50, -34, 17, 6], [-28, -44, 11, 4]]) K.ball(...at(x, y), a, b, KAB, IN({ bias: 0.46 })); // つや
  // 肩に のった 土・こけ・小さな 芽
  for (const [x, y, a, b] of [[62, -46, 19, 7], [74, -34, 14, 7], [44, -56, 13, 5], [-72, -38, 12, 5]]) K.poly(Array.from({ length: 11 }, (_, i) => { const q = i / 11 * TAU, r = 0.84 + rnd(i, x) * 0.34; return at(x + cos(q) * a * r, y + sin(q) * b * r); }), SOIL, { cast: true, bias: 0.05 }, 2); for (const [x, y] of [[58, -50], [72, -40]]) { const [X, Y] = at(x, y); K.poly(ell(X, Y - 1, 8, 3.4, 9), MSS, { cast: false, ol: 'soft' }, 2); }
  { const [X, Y] = at(66, -48); K.tube([[X, Y], [X + 1, Y - 8]], 1.3, GL, { cast: false }); for (const d of [-1, 1]) leaf(K, X + 1, Y - 8, -PI / 2 + d * 0.8 + w * 0.06, 10, GL, { w: 1.2 }); }
  for (const [x, y, a, b] of [[-58, 26, 20, 5], [-20, 44, 22, 5], [30, 44, 20, 5], [62, 28, 16, 5], [6, 22, 9, 2.4], [-34, 12, 7, 2]]) K.poly(Array.from({ length: 10 }, (_, i) => { const q = i / 10 * TAU, r = 0.8 + rnd(i, x + 3) * 0.4; return at(x + cos(q) * a * r, y + sin(q) * b * r); }), so(['#8a7a6c', '#a59483', '#c2b1a0', '#d6c8b8', '#e8dccd', '#f8f0e4'], '#5a4c42'), IN({ bias: 0 }), 3); // 土の よごれ
  // えくぼ から 出る 細い ひげ
  for (const [x, y, dx, dy] of [[-70, 14, -13, 9], [-40, 34, -8, 13], [66, 16, 13, 8], [30, 36, 7, 12], [-4, 30, -3, 13], [48, -8, 11, 5], [-56, -6, -10, 7], ...(more ? [[-30, 8, -10, 12], [36, 12, 9, 13], [4, 8, 6, 14], [-78, -14, -14, 4], [80, -12, 14, 4]] : [])]) { const p = at(x, y), l = 1 + more * 0.5; K.tube([p, [p[0] + dx * 0.7 * l, p[1] + dy * 0.4 * l], [p[0] + dx * l + w * 1.5, p[1] + dy * 1.1 * l]], [1.9, 1.3, 0.5], HIG, { cast: true }); }
  // 手前の 土: われて、もり上がる
  for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15 * 2 - 1, a = 17 + rnd(i, 21) * 12, h = 13 + rnd(i, 22) * 11 + (1 - u * u) * 5, x = u * 128 + (rnd(i, 23) - 0.5) * 8; K.poly([[x - a, 1], [x - a * 0.8, -h * 0.66], [x - a * 0.2, -h - rnd(i, 24) * 5, 1], [x + a * 0.5, -h * 0.86], [x + a, -h * 0.3, 1], [x + a * 0.9, 1]], SOIL, { cast: true, bias: (i % 3) * 0.09 - 0.06 }, 1); } for (const [x, y, r] of [[-62, -9, 8], [28, -8, 7], [96, -8, 9]]) { K.ball(x, y, r * 1.25, r, STN, { cast: true }); K.crease([[x - r * 0.7, y - r * 0.3], [x + r * 0.1, y - r * 0.55]], 1.4, 0.4); }
  // 手前の 大きな ひげ: 左は 打つ 手、ほかは 土・石・若木を つかむ
  { const h = S.hit, wd = S.wind; if (wd) hair([at(-66, 14), [-112, -76 - wd * 10], [-116, -124], [-94, -158]], 8.4, 0, { b: 0.06 }); else if (h) hair([at(-66, 18), [-112, -74], [-136, -58], [-152, -38]], 8.4, 0, { b: 0.06 }); else hair([at(-66, 18), [-108, -58 + slack], [-122, -38 + slack * 0.6], [-116 + sin(t) * 1.4, -11]], 8.4, 0, { b: 0.04 }); }
  hair([at(68, 20), [106, -56 + slack], [118, -34 + slack * 0.6], [106, -12]], 8, 0); hair([at(-30, 46), [-50, -32], [-58, -20], [-60, -13]], 6.6, 0, { tip: [-1.4, -0.5, 0.5, 1.4] }); hair([at(36, 46), [46, -34], [36, -22], [30, -14]], 6.4, 0, { tip: [-1.4, -0.5, 0.5, 1.4] }); hair([at(2, 52), [-4, -20], [-2, -6]], 6.6, 0);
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
  if (st === 'hare') { K0.glow(ex, ey, 64, 54, '#fff4c0', 0.85); const R = 31; K0.poly(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU, r = R * (i % 2 ? 1.12 : 0.98); return [ex + cos(a) * r * 1.16, ey + sin(a) * r]; }), so(['#8cc0dc', '#a4d2e8', '#bee2f0', '#d6eef6', '#ecf8fa', '#ffffff'], '#f4fafa'), { cast: false, n: 'flat', bias: 0.1, ol: 'soft' }, 3); K0.ball(ex, ey, 17, 16.4, GOLD, { cast: false, bias: 0.3, ol: 'soft' }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; K0.tube([[ex + cos(a) * 21, ey + sin(a) * 19], [ex + cos(a) * 28, ey + sin(a) * 25]], [1.5, 0.8], GOLD, { cast: false, ol: 'none', bias: 0.3 }); } for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3; K0.ball(ex + cos(a) * R * 1.42, ey + sin(a) * R * 1.2, 10 + (i % 3) * 2, 7, B, { cast: false, ol: 'soft', bias: 0.12 }); } }
  else if (st !== 'tome') { K0.ball(ex, ey, 11, 9, H, { cast: false, bias: -0.3, ol: 'soft' }); K0.crease(Array.from({ length: 16 }, (_, i) => { const u = i / 15, a = u * TAU * 1.3 + 1, r = 10 * (1 - u * 0.8); return [ex + cos(a) * r, ey + sin(a) * r * 0.8]; }), 1.8, 0.4); }
  if (st === 'kami') { const z = (P, r) => { K0.tube(P, r, GOLD, { cast: false, bias: 0.4, ol: 'line' }); }; const Z = (x, y, k) => [[-3, -26], [-15, -2], [-1, -4], [-11, 24]].map(([a, b]) => [x + a * k, y + b * k]); K0.glow(ex, ey, 46, 40, '#ffe88c', 0.6); z(Z(ex + 5, ey + 2, 1.15), [4, 3.6, 3, 0.8]); const [a, b] = T(-32, 6); z(Z(a, b, 0.62), [2.6, 2.4, 2, 0.6]); const [c, d] = T(34, -4); z(Z(c, d, 0.56), [2.4, 2.2, 1.9, 0.6]); }
  if (st === 'tome') for (const id of cv.parts.keys()) if ((id >= n0 && id < n1) || id >= n2) thin(cv, id, (x, y) => 1 - 0.75 * cl((Math.hypot((x - ex) / 96, (y - ey) / 74) - 0.5) / 0.62)); // ふちから うすく とける
};
const nagaFx = (v) => (g, S) => {
  const [sk, low] = NG[v], st = S.down ? 'tome' : sk, T = S.idle ? S.t : 0.35, y0 = low ? -44 : -64, d = S.hit ? -16 : -2, H = -y0;
  if (st === 'ko') for (let i = 0; i < 20; i++) { const q = (T + rnd(i, 1)) % 1, x = -110 + rnd(i, 2) * 136, y = y0 + q * H; g.line([[x + d * q, y], [x + d * q, y + 2.6]], i % 3 ? '#cfe6ee' : '#ffffff', 0.9 * (1 - q * 0.3), 8); }
  if (st === 'zaa') for (let i = 0; i < 46; i++) { const q = (T + rnd(i, 3)) % 1, x = -122 + rnd(i, 4) * 152, y = y0 + 14 + q * (H - 32), l = 17 + rnd(i, 5) * 13; g.line([[x + d * q, y], [x + d * q + d * 0.2, min(-1, y + l)]], i % 3 ? '#b8d6e6' : '#f4fcff', 0.8, i % 4 ? 5 : 7); }
  if (st === 'kami') for (let i = 0; i < 12; i++) { const q = (T + rnd(i, 6)) % 1, x = -106 + rnd(i, 7) * 128, y = y0 + q * H; g.line([[x, y], [x - 1, min(-1, y + 7)]], '#c4d8e8', 0.7, 5); }
  if (st === 'hare') for (const [a, b] of [[-1, 0.5], [-0.4, 0.8], [0.3, 0.6]]) g.line([[-8 + a * 40, -100 + (low ? 26 : 0)], [-20 + a * 84, -8]], '#fff4c4', b * 0.5, 14);
  if (S.hit) for (let i = 0; i < 6; i++) { const x = -96 - i * 9, y = -70 + i * 9; g.line([[x, y], [x - 9, y + 16]], '#e6f6fa', 0.9, 8); }
};

const M = (size, pad, kind, paint, over) => ({ size, u: 2, pad, kind, paint, over }), A = (v) => M([148, 118], [22, 6], 'swing', neko(v), nekoFx), C = (v) => M([136, 112], [22, 10], 'cast', naga(v), nagaFx(v)), of = (id, F, T) => Object.fromEntries(Object.keys(T).map((v) => [v ? `${id}~${v}` : id, F(v)]));
export const C19A_BOSS = { ...of('c19a_nekosogi', A, NP), ...of('c19a_nagaame', C, NG) };
void GR; void SEED; void WHI; void cl;
