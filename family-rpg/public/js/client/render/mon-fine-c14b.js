// 第146回 第4部 第3章 第2幕「五つめの国」の 魔物 6ぴき（はじめから こまかい 絵 res 8）
//   豆の木: はじけマメ・のびのびヅル・葉っぱかじり / 雲の上の 屋敷: ポットばあや・ふかふかザブ・ボンボンじいや
//   中ボス・ボスは mon-fine-c14b-boss.js。ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）
import { M6, shape, at, curve, ink, dot, lock, eye, blush, mix, starPts } from './mon-fine-kit.js';
import { gold, soft, crisp, pose, glow, eyes, twinkle, maw, smile } from './mon-fine-d3.js';
import { slab, lump, limb, ball } from './mon-fine-d2-kit.js';
import { big } from './mon-fine-bd.js';
import { texture } from './mon-fine-nushi-kit.js';
import { feet } from './mon-fine-c14a.js';

const TAU = Math.PI * 2, TH = [-0.44, -0.1, 0.26, 0.64, 0.92], TW = [-0.5, -0.18, 0.16, 0.52, 0.86];
const POD = soft(['#2f6a24', '#468c30', '#66b042', '#90d05c', '#c4ee90', '#f0ffd0'], '#1a3e16', TH), PODIN = soft(['#6a9a3c', '#8cba54', '#b0d676', '#d2ee9e', '#eefccc', '#ffffff'], '#33521e', TH), BEAN = soft(['#4f9030', '#6cb03e', '#90ce52', '#b6e674', '#def8a8', '#ffffff'], '#264c18', TH), VINE = soft(['#285c2c', '#3a7c38', '#549c46', '#7cc05c', '#b0e488', '#e8ffcc'], '#14341a', TH), LEAF = soft(['#1f6a34', '#2f8a40', '#4cac50', '#78cc6a', '#b2ec98', '#eaffd8'], '#103c1e', TH);
const SOIL = soft(['#4a2c1a', '#6a4226', '#8a5a34', '#ac7848', '#d0a070', '#f0d0a8'], '#28160c', TH), SHELL = soft(['#6a3410', '#92501a', '#c0762a', '#e4a044', '#fcd080', '#fff4d0'], '#381a08', TH), SHELLD = soft(['#3a2424', '#543634', '#745048', '#987064', '#c4a090', '#f0dcd0'], '#1e1212', TH), MUZ = soft(['#a88468', '#c8a488', '#e4c8a8', '#f6e4c8', '#fff8e8', '#ffffff'], '#54382c', TH);
const PORC = soft(['#1c5a62', '#2a7a80', '#40a0a0', '#68c4bc', '#a8e8dc', '#ecfffa'], '#0e3238', TH), CUP = soft(['#a89a9a', '#cbbfb8', '#ece4d8', '#fdf8f0', '#ffffff', '#ffffff'], '#5a4a44', TW), ROSE = soft(['#a4501c', '#cc6c26', '#ee9238', '#ffb860', '#ffdca0', '#fff6e0'], '#582a0c', TH), YARN = soft(['#8a2c24', '#b04030', '#d85c40', '#f08464', '#ffb89c', '#ffe8dc'], '#4a140e', TH), YARN2 = soft(['#c0a070', '#dcc090', '#f2e0b8', '#fff4d8', '#ffffff', '#ffffff'], '#6a5030', TW), SHAWL = soft(['#8a6420', '#b08430', '#d8a848', '#f0c870', '#ffe4a8', '#fff8e0'], '#4a3410', TH), GREY = soft(['#8c8aa0', '#b0aec2', '#d2d0de', '#ecebf4', '#ffffff', '#ffffff'], '#46445c', TH), TEA = M6(['#8a3a10', '#b4561c', '#d87c30', '#f4a850', '#ffd890', '#fff6d8'], '#4a1c08');
const SILK = soft(['#3a4488', '#4e5cac', '#6c7ed0', '#94a6ec', '#c6d2ff', '#f2f6ff'], '#1c2250', TH), SILK2 = soft(['#a86a1c', '#cc8c2c', '#ecb448', '#ffd878', '#fff0b8', '#fffce8'], '#5a340c', TH), OAK = soft(['#1c3a34', '#2a544a', '#3e7464', '#5c9684', '#90c4b0', '#d8f4e8'], '#0e201c', TH), TILE = soft(['#5a2a2c', '#7c3c38', '#a45448', '#c87860', '#eeaa8c', '#ffe4d0'], '#2e1214', TH), OAK2 = soft(['#54301e', '#76462a', '#9c623a', '#c08450', '#e4b27c', '#ffe4b8'], '#2a160c', TH), DIAL = soft(['#c0a878', '#dcc89a', '#f2e4c0', '#fff8e4', '#ffffff', '#ffffff'], '#5c4828', TW), HOLE = M6(['#120a10', '#1c1018', '#281822', '#34202c', '#402a38', '#50384a'], '#0c060a'), WHITE = M6(['#c8c4dc', '#e4e2f0', '#f8f8ff', '#ffffff', '#ffffff', '#ffffff'], '#5c587a'), SKINP = soft(['#c08468', '#dca488', '#f4c8a8', '#ffe2c8', '#fff4e4', '#ffffff'], '#6a3c30', [-0.5, -0.18, 0.16, 0.54, 0.88]);
// はっぱ: つけね T(0, 0)、さきは 上（−y）
export function leafAt(cv, T, w, L, m = LEAF, o = {}) {
  const id = cv.part({ ol: 'line', cast: o.cast ?? true }), P = [[-w * 0.16, 0], [-w * 0.86, -L * 0.2], [-w, -L * 0.46], [-w * 0.6, -L * 0.8], [0, -L, 1], [w * 0.6, -L * 0.8], [w, -L * 0.46], [w * 0.86, -L * 0.2], [w * 0.16, 0]];
  cv.poly(crisp(P.map(([x, y, c]) => [...T([x, y]), c]), 5), m, { n: 'sphere' }); cv.crease(curve(T.all([[0, 0], [w * 0.06, -L * 0.5], [0, -L * 0.94]]), 5), 0.6, -0.34, { parts: [id] });
  if (w > 3) for (const k of [0.24, 0.42, 0.6]) for (const d of [-1, 1]) cv.crease(curve(T.all([[0, -L * k], [d * w * 0.4, -L * (k + 0.1)], [d * w * 0.76, -L * (k + 0.13)]]), 4), 0.4, -0.22, { parts: [id] });
  return id;
}
const tendril = (cv, p, d, s, m = VINE) => { const P = []; for (let i = 0; i <= 20; i++) { const a = i * 0.36, r = (7 - i * 0.28) * s; P.push([p[0] + d * (7 * s - Math.cos(a) * r), p[1] - Math.sin(a) * r]); } cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => mix(1.7, 0.7, i / 20) * s), m); };
const calm = (S) => !S.wind && !S.hit;

// ───── はじけマメ: ひらいた さやの 中の 3つの 顔。まん中は 元気、左は いばりんぼう、右は ねぼすけ
function bean(cv, S) {
  const U = pose(S, { h: 60, go: 8 }), dn = S.down, w = S.sway, w2 = S.sway2, a = w * 0.03 + S.wind * 0.14 - S.hit * 0.16 + S.hurt * 0.12 + dn * 0.1, c = U(0, -22 + dn * 8), T = at(c[0], c[1], a, 1);
  // 根の 足
  for (const d of [-1, 1]) { const f = [d * (11 + dn * 5) - (d < 0 ? S.hit * 6 : 0), -2]; limb(cv, curve([T([d * 8, 10]), [d * 13 + c[0] * 0.4, -10], f], 4), [3.2, 3, 2.8, 2.6, 2.4, 2.4, 2.4, 2.4, 2.4], VINE); for (const [x, y] of [[-7, -0.8], [-1, -0.4], [5, -0.8]]) limb(cv, [[f[0], f[1] - 1.4], [f[0] + x, f[1] + y + 1]], [1.8, 1], VINE); }
  // うしろの さや
  cv.part({ ol: 'line' }); cv.poly(crisp([[-37, -13, 1], [-26, -17], [0, -23], [26, -17], [37, -13, 1], [30, 2], [0, 10], [-30, 2]].map(([x, y, k]) => [...T([x, y]), k]), 5), PODIN, { n: 'sphere', bias: -0.12 });
  // 豆の きょうだい
  const jump = S.wind * 4 - S.hit * 9;
  for (const [x, y, r, k] of [[-19, -13, 9.6, 0], [19, -12, 9.4, 2], [0, -17, 12.4, 1]]) {
    const hop = (k === 1 ? w : k ? w2 : -w) * 1.2, p = T([x - S.hit * (k === 1 ? 5 : 8), y + jump * (k === 1 ? 1 : 0.7) + hop + dn * 5]), H = at(p[0], p[1], a + (k - 1) * 0.12 + S.hurt * 0.1, r / 12); ball(cv, p, r, r * 1.04, BEAN); const id = cv.cur; glow(cv, id)(H([-5, -6]), 3.4 * H.s, 2 * H.s, '#ffffff', 0.7, -0.6); cv.crease(curve(H.all([[8.6, -7], [10.6, -1], [8.4, 5]]), 4), 0.5, -0.26, { parts: [id] });
    for (const d of [-0.7, 0.75]) leafAt(cv, at(...H([0, -10.4]), H.rot + d, 1), 2.6 * H.s, 7 * H.s);
    if (k === 2 && calm(S) && !S.hurt) { for (const d of [-1, 1]) ink(cv, curve(H.all([[d * 4.6 - 2.6, 0], [d * 4.6, 1.8], [d * 4.6 + 2.6, 0]]), 4), '#1a3e16', 5); ink(cv, curve(H.all([[-1.4, 5], [0, 5.8], [1.4, 5]]), 3), '#1a3e16', 4); if (S.idle) ball(cv, H([6 + S.breath, 5]), 2 + S.breath * 0.6, null, M6(['#9ad8f8', '#b8e6ff', '#d4f2ff', '#eefaff', '#ffffff', '#ffffff'], '#3a7aa0'), { cast: false }); }
    else { eyes(cv, S, H, 4.8, -0.6, 6.4, 7.4, { iris: ['#3a5a10', '#7ab030', '#f0ffb0'], lid: k ? 0.04 : 0.26, tilt: k ? 0 : 0.24 }); if (S.open > 0.25 || k === 1) maw(cv, H, 0, 4, 3.2, 4 + S.open * 2); else ink(cv, curve(H.all([[-2.6, 6], [0, 5.2], [2.6, 6.2]]), 4), '#1a3e16', 4); }
    for (const d of [-1, 1]) blush(cv, ...H([d * 8, 3.6]), 2.4 * H.s, 1.4 * H.s, '#ff9a6a', 0.6);
  }
  // まえの さや（ふちが めくれる）
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[-38, -13.4, 1], [-28, -9], [-14, -5], [0, -3.4], [14, -5], [28, -9], [38, -13.4, 1], [35, 2], [22, 13], [0, 17.6], [-22, 13], [-35, 2]].map(([x, y, k]) => [...T([x, y]), k]), 5), POD, { n: 'sphere' }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve(T.all([[-37, -12.6], [-28, -8], [-14, -4], [0, -2.4], [14, -4], [28, -8], [37, -12.6]]), 5), 1.5, PODIN); for (const x of [-19, 0, 19]) cv.crease(curve(T.all([[x - 6, 4], [x, 8.4], [x + 6, 4]]), 4), 0.6, -0.22, { parts: [id] }); cv.crease(curve(T.all([[-30, 6], [0, 15], [30, 6]]), 6), 0.4, -0.2, { parts: [id] }); glow(cv, id)(T([-20, 2]), 9, 2, '#ffffff', 0.45, 0.4); }
  // さやの へた と つる
  { const p = T([37, -14]); limb(cv, curve([p, T([42, -21]), T([39, -28])], 4), [2.4, 2.2, 2, 1.8, 1.6, 1.4, 1.3, 1.2, 1.1], VINE); tendril(cv, T([39, -28]), 1, 0.62); leafAt(cv, at(...T([39, -18]), a + 1.2, 1), 4.4, 12); }
}
const beanFx = (g, S) => { twinkle([[-30, -56, 2.6, 0, '#ffffff'], [31, -58, 2.4, 0.5, '#e8ffb0']])(g, S); if (S.wind) for (const d of [-1, 0, 1]) g.line([[d * 13, -54], [d * 16, -60]], '#ffffff', 0.9, 4); if (S.hit) { for (const [x, y, r] of [[-38, -30, 4], [-34, -44, 3.4], [-30, -18, 3.2], [-42, -14, 3]]) { g.ell(x, y, r, r, '#8ad04a', 1); g.ell(x - 1, y - 1, r * 0.44, r * 0.4, '#f0ffd0', 1); g.line([[x + 5, y], [x + 12, y + 1]], '#ffffff', 0.8, 3); } } };

// ───── のびのびヅル: 顔の ある つる。じまんは どこまでも のびること。うず巻きの 体の ばねで まっすぐ 上へ のびる
function vine(cv, S) {
  const w = S.sway, dn = S.down, up = S.wind * 9 + S.breath * 1.2 - dn * 26, fw = S.hit * 15 - S.hurt * 5, hx = -fw + w * 1.6, hy = -48 - up + S.hit * 8;
  // 土の 小山
  lump(cv, [[-24, 0], [-21, -6], [-10, -10], [6, -10.6], [19, -7], [25, 0]], SOIL, { k: 4 }); { const id = cv.cur; for (const [x, y] of [[-14, -4], [-3, -6], [9, -3], [16, -4]]) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(x, y, 2, 1.2, M6(['#6a4226', '#8a5a34', '#ac7848', '#d0a070', '#f0d0a8', '#ffffff'])); } }
  // 体（ばねの ように まく）
  const seg = (pts, r) => { const P = curve(pts, 7), n = P.length - 1, id = limb(cv, P, P.map((_, i) => mix(r[0], r[1], i / n)), VINE); for (let i = 5; i < n; i += 6) cv.crease([[P[i][0] - 4, P[i][1] - 1.6], [P[i][0] + 3, P[i][1] + 2]], 0.4, -0.2, { parts: [id] }); return P; };
  const k = 1 - dn * 0.4 + S.wind * 0.2, ROLL = [[0, -9, 17], [1, -17, 14.6], [2, -25, 12]]; for (const [i, y, r] of ROLL) { const Y = y * k, X = i * 0.8 * w; seg([[X - r, Y + 1], [X - r * 0.6, Y - 4.4], [X + r * 0.5, Y - 5], [X + r, Y]], [4, 4]); }
  for (const [i, y, r] of ROLL) { const Y = y * k, X = i * 0.8 * w; seg([[X - r, Y], [X - r * 0.5, Y + 5], [X + r * 0.6, Y + 4], [X + r + 0.6, Y - 1]], [4.4, 4.4]); }
  const neck = seg([[11 + w, -26 * k], [9 - fw * 0.1, -34 * k], [hx * 0.6 + 3, mix(-32, hy, 0.6)], [hx + 1, hy + 4]], [4.4, 5]);
  // うでの つる（さきが くるんと）
  for (const d of [1, -1]) { const s = neck[Math.round(neck.length * 0.4)], r = S.raise + S.wind * 0.3, h = d < 0 ? [mix(-24, -36, S.hit) + S.wind * 2, mix(-32, -44, r) + w * 1.4 + S.hit * 6] : [25 + S.wind * 3, mix(-34, -48, r) - w * 1.4], P = curve([[s[0] + d * 2, s[1]], [mix(s[0], h[0], 0.5), s[1] + 7 - S.wind * 4], h], 6); limb(cv, P, P.map((_, i) => mix(2.8, 1.9, i / (P.length - 1))), VINE); tendril(cv, h, d, 0.72); leafAt(cv, at(...P[5], d * 1.9, 1), 3.6, 10); }
  // 頭
  const H = at(hx, hy, w * 0.03 + S.wind * 0.06 - S.hit * 0.22 + S.hurt * 0.2 + dn * 0.24, 1.04);
  for (const d of [-1, 1]) leafAt(cv, at(...H([d * 11, -5]), H.rot + d * (1.12 + S.ear * 0.1 + S.hurt * 0.3), 1), 7, 21);
  { const id = cv.part({ ol: 'line', cast: true }), c = H([-4, -5]); cv.poly(crisp([[0, -17], [9, -15], [14, -7], [13.6, 3], [8, 11], [0, 14], [-8, 11], [-13.6, 3], [-14, -7], [-9, -15]].map((p) => H(p)), 5), VINE, { n: 'sphere', sph: [c[0], c[1], 17, 19] }); cv.part({ ol: 'soft', clip: id, cast: false }); const q = H([-1, 5]); cv.ell(q[0], q[1], 10, 8.4, BEAN, { bulge: 0.7 }); for (const d of [-1, 1]) cv.crease(curve(H.all([[d * 2, -16], [d * 5, -12], [d * 7, -13]]), 4), 0.5, -0.24, { parts: [id] }); }
  eyes(cv, S, H, 5.8, -2.6, 7.4, 8.8, { iris: ['#6a3a8a', '#b070d8', '#f4d8ff'], lid: 0.1, tilt: calm(S) ? 0.06 : 0.22 }); for (const d of [-1, 1]) blush(cv, ...H([d * 10, 4.4]), 2.6, 1.6, '#ff9a7a', 0.6); if (S.open > 0.25) maw(cv, H, 0, 5, 4, 5.4); else smile(cv, H([0, 6]), 3.4, '#14341a', 4);
  // 頭の 上: のびる 芽
  { const P = curve([H([0, -16]), H([-1 + w, -21 - S.wind * 3]), H([3 + w, -26 - S.wind * 5])], 5); limb(cv, P, 1.5, VINE); const q = P[P.length - 1]; for (const d of [-1, 1]) leafAt(cv, at(q[0], q[1] + 0.6, H.rot + d * 0.9 + w * 0.06, 1), 3.6, 9.4); }
}
const vineFx = (g, S) => { twinkle([[-27, -62, 2.6, 0.2, '#ffffff'], [27, -64, 2.4, 0.7, '#dfffb8']])(g, S); if (S.wind) for (const x of [-15, 15]) g.line([[x, -26], [x, -40]], '#ffffff', 0.85, 4); if (S.hit) { g.line(curve([[-46, -52], [-50, -40], [-44, -28]], 6), '#ffffff', 0.95, 5); g.star(-46, -40, 6, '#f8ffb8'); } };

// ───── 葉っぱかじり: 大きな 葉を かさの ように さした、まるい 虫。ふたまたの 角で すくい投げ
function beetle(cv, S) {
  const U = pose(S, { h: 60, go: 9 }), dn = S.down, w = S.sway, sw = S.swing, a = S.wind * 0.2 - S.hit * 0.24 + S.hurt * 0.14 + dn * 0.24, c = U(3, -20 + dn * 6), T = at(c[0], c[1], a, 1);
  // かさ（葉）: うしろの 手で もつ
  const G = T([15, -7]), L = at(G[0], G[1], a * 0.5 + 0.12 + w * 0.05 + S.hurt * 0.3, 1); limb(cv, curve(L.all([[0, 8], [1, -14], [-3, -31]]), 5), 1.6, VINE);
  { const top = at(...L([-3, -30]), L.rot + 0.06, 1), id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[0, -13], [13, -10], [24, -2], [31, 9, 1], [25, 7], [22, 10.4, 1], [18, 7.4], [13, 9], [7, 6], [0, 8], [-8, 5.4], [-15, 8], [-22, 6], [-32, 11, 1], [-26, -1], [-13, -10]].map(([x, y, k]) => [...top([x, y]), k]), 5), LEAF, { n: 'sphere' }); cv.crease(curve(top.all([[-29, 9], [-14, -2], [0, -8], [14, -4], [29, 7]]), 6), 0.7, -0.32, { parts: [id] }); for (const x of [-18, -9, 0, 9, 18]) cv.crease(curve(top.all([[x * 0.8, -7 + Math.abs(x) * 0.24], [x * 1.05, 0], [x * 1.1, 6]]), 4), 0.4, -0.2, { parts: [id] }); glow(cv, id)(top([-12, -5]), 6, 2, '#ffffff', 0.5, -0.5); const h = top([9, -3]); cv.part({ ol: 'line', clip: id, cast: false }); cv.ell(h[0], h[1], 2.6, 2.1, HOLE); }
  // 足 6本
  for (const [x, f] of [[-12, -19], [-1, -3], [11, 13]]) for (const far of [1, 0]) { const g = [f + (far ? 5 : 0) + dn * (x > 0 ? 5 : -5) - (x < 0 ? S.hit * 5 : 0), -1.4]; limb(cv, [T([x + (far ? 3 : 0), 9]), [g[0] + (x < 0 ? -4 : 4), -9], g], [2.4, 2.1, 1.7], SHELLD); }
  // からだ（まるい こうら）
  { const id = cv.part({ ol: 'line' }), p = T([-3, -7]); cv.poly(shape(T.all([[-18, -4], [-13, -16], [0, -21], [14, -17], [21, -5], [19, 7], [8, 13], [-8, 13], [-17, 7]]), 5), SHELL, { n: 'sphere', sph: [p[0], p[1], 25, 23] }); cv.crease(curve(T.all([[-3, -21], [6, -6], [9, 13]]), 6), 0.8, -0.42, { parts: [id] }); for (const [x, y, r] of [[-7, -10, 3.4], [3, -1, 3], [14, -8, 3.4], [15, 3, 2.6], [-8, 3, 2.6]]) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(...T([x, y]), r, r * 0.9, LEAF, { bulge: 0.3 }); } glow(cv, id)(T([-6, -16]), 7, 2.4, '#ffffff', 0.7, -0.3); }
  // かさを もつ 手
  limb(cv, curve([T([9, -4]), T([19, 1]), G], 4), 2, SHELLD); ball(cv, G, 2.8, null, SHELLD);
  // 頭・角
  const H = at(...T([-17, -3]), a + (sw < 0 ? 0.2 : sw * 0.5) + S.hurt * 0.1, 1);
  { const h = at(...H([-4, -9]), H.rot, 1), P = h.all([[0, 2], [-5, -8], [-14, -13]]); for (const e of [[-20, -10], [-15.6, -21]]) limb(cv, [P[2], h(e)], [2.6, 1], SHELLD); const Q = curve(P, 5); limb(cv, Q, Q.map((_, i) => mix(3.8, 2.6, i / (Q.length - 1))), SHELLD); }
  { const id = cv.part({ ol: 'line', cast: true }), p = H([-4, -4]); cv.poly(shape(H.all([[-12, 0], [-10, -9], [-1, -12], [8, -9], [11, 0], [8, 9], [-2, 11], [-10, 8]]), 5), SHELLD, { n: 'sphere', sph: [p[0], p[1], 14, 13] }); cv.part({ ol: 'soft', clip: id, cast: false }); const q = H([-3, 4]); cv.ell(q[0], q[1], 9, 6.4, MUZ, { bulge: 0.8 }); }
  eyes(cv, S, at(...H([-2.6, 0]), H.rot, 1), 5, -2, 7, 8, { iris: ['#1c5a2c', '#4ab45a', '#dcffd0'], lid: 0.08, tilt: calm(S) ? 0 : 0.24 });
  if (S.idle && !S.shut) { const q = H([-3, 6.6 + (S.t * 4 % 1 > 0.5 ? 0.8 : 0)]); leafAt(cv, at(q[0] - 1, q[1], -1.9, 1), 2.6, 9); ink(cv, curve([[q[0] - 2, q[1]], [q[0], q[1] + 1], [q[0] + 2, q[1]]], 3), '#1e1212', 4); } else if (S.open > 0.25 || S.hit) maw(cv, H, -3, 4.6, 3.6, 4.4); else smile(cv, H([-3, 5.6]), 3, '#1e1212', 4);
  blush(cv, ...H([-10, 3]), 2.2, 1.5, '#ff8a7a', 0.6); blush(cv, ...H([5, 3]), 2.4, 1.5, '#ff8a7a', 0.6); for (const d of [0, 1]) ink(cv, curve([H([1 + d * 3, -11]), H([2 + d * 5, -16]), H([6 + d * 6 + w, -18])], 4), '#2a1818', 4);
}
const beetleFx = (g, S) => { twinkle([[-30, -60, 2.4, 0.3, '#ffffff']])(g, S); if (S.hit) { const P = []; for (let i = 0; i <= 12; i++) { const q = 2.5 + i / 12 * 1.7; P.push([-24 + Math.cos(q) * 22, -22 + Math.sin(q) * 26]); } g.line(P, '#ffffff', 0.95, 6); g.star(-38, -46, 7, '#fff2b0'); for (const [x, y] of [[-30, -56], [-20, -60]]) g.ell(x, y, 2.4, 1.2, '#8ad05a', 0.95); } };

// ───── ポットばあや: 青みどりの 焼き物の 大きな ポットの おばあさん。毛糸の ぼうし（さめない ように）・そそぎ口。おこると ふっとう
function teapot(cv, S) {
  const U = pose(S, { h: 60, go: 8 }), dn = S.down, w = S.sway, a = w * 0.02 + S.wind * 0.14 - S.hit * 0.24 + S.hurt * 0.13 + dn * 0.16, c = U(3, -27 + dn * 5), T = at(c[0], c[1], a, 1), lid = S.wind * 3 + S.hit * 4 + S.hurt * 2 + (S.idle ? Math.max(0, S.breath) * 0.6 : 0);
  for (const d of [-1, 1]) { const f = d * (9 + dn * 4) - (d < 0 ? S.hit * 5 : 0) + 2; limb(cv, [T([d * 8, 20]), [f, -3]], 2.4, PORC); lump(cv, [[f - 5.6, 0], [f - 5, -3.6], [f, -5], [f + 5, -3], [f + 5.6, 0]], ROSE, { k: 3 }); }
  // 持ち手
  { const P = curve(T.all([[20, -12], [31, -15], [35, -4], [30, 8], [20, 9]]), 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 2.7 + Math.sin(i / P.length * Math.PI) * 0.7), PORC); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.stroke(P.slice(3, -4), 0.7, gold, { n: [-0.2, -0.3] }); }
  // そそぎ口
  { const P = curve(T.all([[-17, 6], [-28, 3], [-31, -8], [-37, -15]]), 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => mix(6.6, 3.2, (i / P.length) ** 0.8)), PORC); const q = T([-37.6, -15.8]); cv.part({ ol: 'line', cast: false }); cv.ell(q[0], q[1], 3.5, 1.9, gold, { rot: a - 0.6 }); cv.part({ ol: 'none', cast: false }); cv.ell(q[0] - 0.3, q[1] - 0.3, 2.3, 1, HOLE, { rot: a - 0.6 }); }
  // どう
  const id = cv.part({ ol: 'line' }), sp = T([-5, -8]); cv.poly(shape(T.all([[-12, -20], [-21, -11], [-25, 2], [-20, 15], [-9, 21.4], [9, 21.4], [20, 15], [25, 2], [21, -11], [12, -20]]), 6), PORC, { n: 'sphere', sph: [sp[0], sp[1], 30, 28] });
  const on = (p, r, m) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve(T.all(p), 5), r, m, { n: [-0.1, -0.2] }); }; on([[-22, 14], [0, 21], [22, 14]], 1, gold); on([[-22, 11.4], [0, 18], [22, 11.4]], 0.5, ROSE);
  for (const [x, y, r] of [[17, 7, 3.4], [11.6, 13.4, 2.6], [-17, 10.4, 2.8], [21, -1, 2.2]]) { for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + x; cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(...T([x + Math.cos(q) * r * 0.66, y + Math.sin(q) * r * 0.62]), r * 0.46, r * 0.32, CUP, { rot: q }); } dot(cv, ...T([x, y]), r * 0.3, r * 0.3, '#f0a030'); } // 白い 花
  { const q = T([-3, -1]); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(T.all([[-17, -4], [-13, -12], [-3, -14], [8, -12], [12, -4], [10, 5], [-3, 10], [-15, 5]]), 5), CUP, { n: 'sphere', sph: [q[0] - 3, q[1] - 4, 19, 17] }); } // 白い 顔の まど
  glow(cv, id)(T([-19, -9]), 4, 1.8, '#ffffff', 0.7, -0.8);
  // 顔・まるい めがね
  const H = at(...T([-3, -2]), a, 1.08); eyes(cv, S, H, 6.6, -3.4, 6, 6.6, { iris: ['#4a2a5a', '#8a5aa8', '#f0dcff'], lid: calm(S) ? 0.28 : 0.1, tilt: calm(S) ? -0.12 : 0.24 });
  for (const d of [-1, 1]) { const p = H([d * 6.6, -3]); ink(cv, Array.from({ length: 19 }, (_, i) => [p[0] + Math.cos(i / 18 * TAU) * 5, p[1] + Math.sin(i / 18 * TAU) * 4.6]), '#c8902a', 4); lock(cv, H([d * 2.6, -9.6]), H([d * 6.4, calm(S) ? -11.6 : -9.4]), H([d * 10.6, calm(S) ? -8.6 : -12]), 1.3, GREY, { ol: 'line', tip: 0.3, root: false }); blush(cv, ...H([d * 10.4, 3.4]), 3, 1.9, calm(S) ? '#ff9ab0' : '#ff5a40', calm(S) ? 0.65 : 0.85); } ink(cv, H.all([[-1.8, -3.6], [0, -4.4], [1.8, -3.6]]), '#c8902a', 4);
  if (S.open > 0.25) maw(cv, H, 0, 4, 3.8, 5); else ink(cv, curve(H.all([[-3.4, 4.6], [0, 6.8], [3.4, 4.6]]), 5), '#5a2a4a', 4); for (const d of [-1, 1]) ink(cv, H.all([[d * 4.8, 3.8], [d * 5.4, 5.6]]), '#b8a0b4', 3);
  // 白い かみと ふた
  for (const [x, y, r] of [[-13, -16.6, 4.4], [-7, -19.4, 4.6], [0, -20.4, 4.8], [7, -19.4, 4.6], [13, -16.6, 4.4]]) ball(cv, T([x, y]), r, r * 0.8, GREY, { ol: 'soft' });
  { const K = at(...T([0, -20 - lid]), a + S.hit * -0.12 + S.hurt * 0.2 + w * 0.02, 1), i2 = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[-15, 0.6], [-13.4, -7], [-7, -13], [0, -14.4], [7, -13], [13.4, -7], [15, 0.6], [0, 3.4]].map((p) => K(p)), 4), YARN, { n: 'sphere' }); cv.part({ ol: 'soft', clip: i2, cast: false }); cv.stroke(curve(K.all([[-14, -5.4], [0, -2.6], [14, -5.4]]), 5), 1.7, YARN2); cv.part({ ol: 'soft', clip: i2, cast: false }); cv.stroke(curve(K.all([[-10, -10.6], [0, -8.4], [10, -10.6]]), 5), 1.2, YARN2); for (let x = -13; x <= 13; x += 2.6) for (let y = -12; y < 2; y += 2.4) cv.crease(K.all([[x, y], [x + 0.8, y + 1.1], [x + 1.6, y]]), 0.28, -0.2, { parts: [i2] }); limb(cv, curve(K.all([[-15.4, 0.4], [0, 3.4], [15.4, 0.4]]), 6), 2, YARN2); { const q = cv.cur; for (let i = -6; i <= 6; i++) cv.crease(K.all([[i * 2.4, 3 - Math.abs(i) * 0.4 - 1.6], [i * 2.4, 3 - Math.abs(i) * 0.4 + 1.8]]), 0.34, -0.26, { parts: [q] }); } const pp = K([0, -17]); for (let i = 0; i < 7; i++) { const q = i * 0.9; ball(cv, [pp[0] + Math.cos(q) * 2.4, pp[1] + Math.sin(q) * 2.2], 2.4, null, YARN2, { ol: 'soft' }); } ball(cv, pp, 2.8, null, YARN2, { ol: 'none' }); }
  // うで・カップ
  { const s = T([17, 6]), h = [s[0] + 5 + S.wind * 3, s[1] + 9 - S.wind * 12]; limb(cv, curve([s, [s[0] + 8, s[1] + 3], h], 4), 2.4, SHAWL); ball(cv, h, 2.6, null, PORC); }
  { const s = T([-15, 9]), h = [s[0] - 5 - S.hit * 5, s[1] + 4 - S.wind * 9 + w * 0.6]; limb(cv, curve([s, [s[0] - 6, s[1] + 5], h], 4), 2.4, SHAWL); const C = at(h[0] - 3, h[1] - 1, S.hit * -0.4, 1); ball(cv, C([0, 3.4]), 7, 1.6, CUP); cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[-5, -4.4, 1], [5, -4.4, 1], [3.6, 1.6], [0, 3], [-3.6, 1.6]].map(([x, y, k]) => [...C([x, y]), k]), 3), CUP, { n: 'sphere' }); cv.part({ ol: 'line', cast: false }); cv.ell(...C([0, -4.4]), 5, 1.5, TEA); cv.part({ ol: 'none', cast: false }); cv.stroke(C.all([[-3.6, 0], [3.6, 0]]), 0.5, ROSE); ball(cv, h, 2.5, null, PORC); }
}
const potFx = (g, S) => { const hot = S.wind || S.hit; for (let i = 0; i < 4; i++) { const q = (S.t + i / 4) % 1, x = -38 - S.hit * 9 + Math.sin(q * 7 + i) * 3, y = -50 - q * 16; g.ell(x + (S.wind ? 4 : 0), y, 2 + q * 3.6, 1.6 + q * 2.8, '#ffffff', (hot ? 0.85 : 0.55) * (1 - q), true); } if (hot) for (let i = 0; i < 6; i++) { const q = (S.t + i / 6) % 1; g.ell(-11 + i * 5, -58 - q * 9, 2.6 + q * 2, 2 + q * 2, '#ffffff', 0.8 * (1 - q), true); } if (S.hit) { for (let k = -1; k <= 1; k++) g.line(curve([[-46, -42], [-54, -36 + k * 3], [-58, -20 + k * 6]], 6), k ? '#f4a850' : '#ffe0a0', 0.95, 6); g.star(-56, -18, 6, '#fff0c0'); } twinkle([[24, -58, 2.6, 0.4, '#d8fff4']])(g, S); };

// ───── ふかふかザブ: ふっくら まるくて ねむそうな 座ぶとん。四すみに ふさ。ふわふわ ういて、上から ぽふんと 落ちる
function cushion(cv, S) {
  const dn = S.down, w = S.sway, w2 = S.sway2, b = S.breath, sq = S.hit ? 0.78 : S.wind ? 1.08 : 1 + b * 0.02 - dn * 0.24, y = -35 - b * 1.6 - S.wind * 7 + S.hit * 13 + dn * 17, T = at(S.wind * 3 - S.hit * 9 + S.hurt * 4, y, w * 0.05 + S.wind * 0.12 - S.hit * 0.08 + S.hurt * 0.16, 1), E = (p) => T([p[0] * (2 - sq), p[1] * sq]); E.all = (l) => l.map(([x, yy, c]) => [...E([x, yy]), c]);
  const tas = (x, yy, a, s) => { const q = at(...E([x, yy]), a, 1); ball(cv, q([0, 0]), 3, null, gold); for (const k of [-2, -0.7, 0.7, 2]) lock(cv, q([k * 0.5, 1.4]), q([k * 1.1 + s * 0.5, 7]), q([k * 1.7 + s, 12.6]), 1.6, SILK2, { ol: 'line', tip: 0.6, root: false }); limb(cv, q.all([[-1.8, 3.2], [1.8, 3.2]]), 1.1, gold, { cast: false }); };
  tas(-29, -20, 0.8, w2 * 2); tas(29, -20, -0.8, w2 * 2);
  const EDGE = [[-29, -20.6, 1], [-22, -23.4], [0, -27], [22, -23.4], [29, -20.6, 1], [32.6, -14], [35, -1], [32.8, 12], [30, 18.6, 1], [22, 21.8], [0, 25], [-22, 21.8], [-30, 18.6, 1], [-32.8, 12], [-35, -1], [-32.6, -14]], id = cv.part({ ol: 'line' }), sp = E([-7, -9]), P0 = crisp(E.all(EDGE), 6); cv.poly(P0, SILK, { n: 'sphere', sph: [sp[0], sp[1], 42, 32] });
  // うず もよう と 金の ふち
  for (const [x, yy, r, k] of [[-23, 9, 4.4, 1], [24, 8, 3, 0], [-22, -12, 2.6, 0], [22, -13, 4, 1], [1, 17.6, 2.6, 0], [-13, 16, 1.8, 0], [13, 17, 1.8, 0]]) { cv.part({ ol: 'soft', clip: id, cast: false }); const c = E([x, yy]); if (k) cv.poly(shape(Array.from({ length: 9 }, (_, i) => { const q = 1.1 + i / 8 * 4.2; return [c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r]; }).concat(Array.from({ length: 7 }, (_, i) => { const q = 5.0 - i / 6 * 3.6; return [c[0] + r * 0.4 + Math.cos(q) * r * 0.72, c[1] + Math.sin(q) * r * 0.76]; })), 2), SILK2, { n: [-0.1, -0.2] }); else cv.poly(starPts(c[0], c[1], r, 0.46, 0.2), SILK2, { n: [-0.1, -0.2] }); }
  { const P = [...P0, P0[0]].map(([x, yy]) => [x, yy]), rim = cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(P, 1.3, SILK2); for (let i = 0; i < P.length; i += 2) cv.crease([[P[i][0] - 1, P[i][1] - 1], [P[i][0] + 1, P[i][1] + 1]], 0.4, -0.3, { parts: [rim] }); }
  for (const [x, yy] of [[-25, -17], [25, -17], [-26, 16], [26, 16], [0, -24], [-31, -2], [31, -2]]) cv.crease(curve(E.all([[x, yy], [x * 0.9, yy * 0.84], [x * 0.8, yy * 0.7]]).map((p) => [p[0], p[1]]), 3), 0.7, -0.2, { parts: [id] }); glow(cv, id)(E([-14, -16]), 9, 2.8, '#ffffff', 0.6, -0.12);
  tas(-30, 18.6, 0.3, w2 * 2.4); tas(30, 18.6, -0.3, w2 * 2.4);
  // ねむそうな 顔
  const H = at(...E([-1, -1]), w * 0.05, 1.14); if (S.hurt || S.wind || S.hit) eyes(cv, S, H, 8, -2, 7.6, 8, { iris: ['#6a3a10', '#c07a28', '#ffe8b0'], lid: S.wind ? 0.02 : 0.2, tilt: S.hit ? 0.2 : 0 }); else for (const d of [-1, 1]) { const p = H([d * 8, -1.6]); if (S.shut) ink(cv, curve([[p[0] - 4, p[1]], [p[0], p[1] + 2.4], [p[0] + 4, p[1]]], 5), '#1c2250', 6); else eye(cv, p[0], p[1], 8.4, 8, { side: d, iris: ['#6a3a10', '#c07a28', '#ffe8b0'], lid: 0.56, tilt: -0.08, pupil: 'round', pr: 0.5, look: [0, 0.4], ir: 0.9, bold: true }); ink(cv, curve(H.all([[d * 4, -9.4], [d * 8, -10.6], [d * 12, -8.6]]), 4), '#4e5cac', 5); }
  for (const d of [-1, 1]) blush(cv, ...H([d * 14, 4]), 3.4, 2, '#ff9ac0', 0.7); if (S.open > 0.25 || S.idle) { const q = 0.6 + Math.max(0, b) * 0.6; maw(cv, H, 0, 4, S.hit ? 5 : 2.4 + q, S.hit ? 6 : 2.6 + q * 1.6); } else smile(cv, H([0, 5]), 3, '#1c2250', 4);
  // ぴょこんと 出た 羽
  for (const [x, yy, a] of [[9, -23.6, 0.3], [13, -22.4, 0.75]]) { const q = at(...E([x, yy]), a + w * 0.1, 1); lock(cv, q([0, 1]), q([0.6, -5]), q([2, -10]), 2.3, WHITE, { ol: 'line', tip: 0.25, root: false }); }
}
const zabuFx = (g, S) => { if (S.idle) for (let i = 0; i < 2; i++) { const q = (S.t + i / 2) % 1, x = 30 + q * 7, y = -60 - q * 11, k = 2 + q * 1.8; g.line([[x - k, y - k], [x + k, y - k], [x - k, y + k], [x + k, y + k]], '#ffffff', Math.sin(q * Math.PI), 4); } const n = S.hit ? 7 : S.wind || S.hurt ? 4 : 2; for (let i = 0; i < n; i++) { const q = (S.t * 0.8 + i * 0.37) % 1, x = -34 + (i * 29 % 70) - S.hit * 8, y = -62 + q * 40; g.line(curve([[x - 3, y + 1.6], [x, y], [x + 3.4, y - 2]], 4), '#ffffff', 0.9 * Math.sin(q * 3 + 0.1), 5); } if (S.hit) for (const d of [-1, 1]) g.ell(d * 32 - 8, -4, 9, 4, '#fff4e8', 0.7, true); };

// ───── ボンボンじいや: ふりこ時計の おじいさん。ひげが 長い 針と 短い 針。おなかの ふりこを ふって、12時を 鳴らす
const STEEL = M6(['#24283a', '#3a4058', '#545c7a', '#7a84a4', '#b0bad4', '#f0f4ff'], '#10121e'), TICK = M6(['#4a2c18', '#5c3a20', '#704a2c', '#8a603c', '#a87c54', '#c8a078']);
function clock(cv, S) {
  const U = pose(S, { h: 70, go: 8 }), dn = S.down, w = S.sway, a = w * 0.014 + S.wind * 0.12 - S.hit * 0.2 + S.hurt * 0.12 + dn * 0.2, c = U(0, -34 + dn * 8), T = at(c[0], c[1], a, 1);
  for (const d of [-1, 1]) { const f = d * (9 + dn * 4) - (d < 0 ? S.hit * 6 : 0); limb(cv, [T([d * 8, 25]), [f, -3]], 2.6, OAK); lump(cv, [[f - 6.4, 0], [f - 5.6, -3.8], [f, -5.2], [f + 5, -3.4], [f + 5.6, 0]], gold, { k: 3 }); }
  const arm = (d, h) => { const s = T([d * 15, 0]); limb(cv, curve([s, [mix(s[0], h[0], 0.5) + d * 4, mix(s[1], h[1], 0.5) + 3], h], 4), 2.6, OAK2); ball(cv, h, 3.2, null, SKINP); const id = cv.cur; for (const k of [-1, 1]) cv.crease([[h[0] + k, h[1] + 0.6], [h[0] + k * 1.2, h[1] + 2.6]], 0.3, -0.3, { parts: [id] }); };
  arm(1, [24 + S.wind * 2 + c[0], mix(-20, -50, S.raise) + w]);
  // 時計の はこ
  const body = slab(cv, T.all([[-14.6, -6], [14.6, -6], [15.4, 25], [-15.4, 25]]), OAK, { r: 1.4, bw: 2 }); texture(cv, body, 'fur', 0.2, { s: 1.3, a: 0 }); slab(cv, T.all([[-18, 21.4], [18, 21.4], [19, 27.6], [-19, 27.6]]), OAK2, { r: 1.2, bw: 1.6 });
  // ガラスの まど と ふりこ
  { const win = cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[-9, -1], [9, -1], [9.6, 18.6], [-9.6, 18.6]]), 2), HOLE, { n: [0, 0.1] }); const q = S.wind ? -0.7 : S.hit ? 0.7 : Math.sin(S.t * TAU) * 0.46, R = at(...T([0, -5]), a + q, 1); cv.part({ ol: 'soft', clip: win, cast: false }); cv.stroke(R.all([[0, 0], [0, 15]]), 0.9, gold); cv.part({ ol: 'line', clip: win, cast: false }); cv.ell(...R([0, 17]), 4.4, 4.4, gold); cv.part({ ol: 'none', cast: false }); dot(cv, ...R([-1.4, 15.6]), 1.2, 1, '#fffbe0'); for (const [x0, x1] of [[-6, -9], [-3.4, -7.4]]) { cv.part({ ol: 'none', clip: win, cast: false }); cv.stroke(T.all([[x0, 0], [x1, 12]]), 0.5, M6(['#4a4660', '#5a5674', '#6a6688', '#8480a4', '#a8a4c4', '#d8d4ec'])); } cv.part({ ol: 'line', cast: true }); cv.stroke(T.all([[-9, -1], [9, -1], [9.6, 18.6], [-9.6, 18.6], [-9, -1]]), 1.1, gold); }
  // もじばんの 顔
  const H = at(...T([0, -18]), a + S.hurt * 0.06, 1); slab(cv, H.all([[-20, 9], [20, 9], [21, 13], [-21, 13]]), OAK2, { r: 1, bw: 1.2 });
  { const id = cv.part({ ol: 'line', cast: true }), p = H([-5, -7]); cv.poly(crisp([[-19, 10, 1], [-21, -4], [-15, -17], [0, -23], [15, -17], [21, -4], [19, 10, 1]].map(([x, y, k]) => [...H([x, y]), k]), 5), OAK, { n: 'sphere', sph: [p[0], p[1], 27, 27] }); texture(cv, id, 'fur', 0.18, { s: 1.3, a: 1.2 }); ball(cv, H([0, -1.6]), 16.4, 15.4, gold); const dl = cv.part({ ol: 'soft', cast: false }), q = H([-3, -4]); cv.poly(Array.from({ length: 40 }, (_, i) => H([Math.cos(i / 40 * TAU) * 14.4, -1.6 + Math.sin(i / 40 * TAU) * 13.4])), DIAL, { n: 'sphere', sph: [q[0], q[1], 19, 18] }); for (let i = 0; i < 12; i++) { const k = i * TAU / 12, e = i % 3 ? 11.6 : 10.8; cv.part({ ol: 'none', clip: dl, cast: false }); cv.stroke([H([Math.cos(k) * 12.8, -1.6 + Math.sin(k) * 11.9]), H([Math.cos(k) * e, -1.6 + Math.sin(k) * e * 0.93])], i % 3 ? 0.4 : 0.9, TICK); } }
  eyes(cv, S, H, 5.6, -5, 6.2, 6.6, { iris: ['#3a2a5a', '#7a62b0', '#e8dcff'], lid: calm(S) ? 0.22 : 0.06, tilt: calm(S) ? -0.1 : 0.22 }); for (const d of [-1, 1]) { lock(cv, H([d * 2, -10]), H([d * 6, calm(S) ? -12.8 : -10]), H([d * 11.4, calm(S) ? -9.4 : -13.4]), 1.9, WHITE, { ol: 'line', tip: 0.3, root: false }); blush(cv, ...H([d * 9.6, 1.4]), 2.6, 1.6, '#ff9a8a', 0.6); }
  if (S.open > 0.25 || S.hit) maw(cv, H, 0, 5.4, 3.4, 4.6); else ink(cv, curve(H.all([[-2.2, 7], [0, 8.2], [2.2, 7]]), 4), '#4a2c18', 4);
  // ひげ = 長い 針と 短い 針（ふだんも 少しずつ うごく）
  const m = S.wind ? -0.5 : S.hit ? 0.36 : Math.sin(S.t * TAU) * 0.08; for (const [d, L, r] of [[-1, 15, 1.5], [1, 11, 1.9]]) { const R = at(...H([0, 1.6]), a + d * m, 1), P = curve(R.all([[d, 0.6], [d * L * 0.4, 3], [d * L * 0.76, 0.6], [d * L, -3.4]]), 6), n = P.length - 1; cv.part({ ol: 'line', cast: true }); cv.stroke(P, P.map((_, i) => r * (i > n * 0.7 ? 1.7 * (1 - (i - n * 0.7) / (n * 0.3)) + 0.3 : 0.9 + i / n * 0.3)), STEEL); } ball(cv, H([0, 1.2]), 2.7, 2.4, SKINP); dot(cv, ...H([-0.8, 0.4]), 0.7, 0.5, '#ffffff');
  // 三角の かわらやね・えんとつ
  slab(cv, H.all([[9, -30], [14.4, -30], [14.4, -18], [9, -20]]), OAK2, { r: 0.6, bw: 1 }); slab(cv, H.all([[8, -31.6], [15.4, -31.6], [15.4, -28.8], [8, -28.8]]), TILE, { r: 0.6, bw: 0.8 });
  { const i3 = cv.part({ ol: 'line', cast: true }), p = H([-6, -26]); cv.poly(crisp([[-25, -10.6, 1], [-21, -16], [-10, -26], [0, -33, 1], [10, -26], [21, -16], [25, -10.6, 1], [18, -11.6], [9, -18], [0, -20.6], [-9, -18], [-18, -11.6]].map(([x, y, k]) => [...H([x, y]), k]), 4), TILE, { n: 'sphere', sph: [p[0], p[1], 27, 22] }); for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 2 + i * 3.7, y = -30 + i * 3.3; cv.crease(curve(H.all([[d * x, y - 1.6], [d * (x + 0.4), y + 4.4], [d * (x - 1.4), y + 9]]), 4), 0.4, -0.3, { parts: [i3] }); cv.crease(curve(H.all([[d * (x - 0.4), y + 5], [d * (x + 1.8), y + 6.4], [d * (x + 3.4), y + 5.6]]), 3), 0.34, -0.24, { parts: [i3] }); } limb(cv, curve(H.all([[-26, -10], [-18, -10.6], [-9, -17], [0, -19.6], [9, -17], [18, -10.6], [26, -10]]), 5), 1.3, gold); ball(cv, H([0, -33.6]), 2.2, null, gold); }
  arm(-1, [-22 - S.hit * 9 + S.wind * 2 + c[0], mix(-16, -44, S.raise) + S.hit * -8 - w]);
}
const clockFx = (g, S) => { if (S.wind || S.hit) for (let i = 1; i < 4; i++) for (const d of [-1, 1]) { const P = []; for (let k = -5; k <= 5; k++) { const q = (d < 0 ? Math.PI : 0) + k * 0.12; P.push([Math.cos(q) * (13 + i * 7), -62 + Math.sin(q) * (12 + i * 6)]); } g.line(P, i % 2 ? '#fff0a8' : '#ffffff', 0.95 - i * 0.16, 4); } if (S.hit) g.star(-36, -30, 8, '#fff2b0'); twinkle([[-27, -58, 2.4, 0, '#ffe9a8'], [27, -44, 2.4, 0.5, '#ffffff']])(g, S); };

const sh = (w, a = 0.36) => (g) => g.ell(0, 0.2, w, 2, '#141022', a, true);
export const C14B = {
  c14b_bean: big([40, 32], 1, { pad: [8, 3], kind: 'cast', paint: feet(bean), under: sh(22), over: beanFx }),
  c14b_vine: big([38, 38], 1, { pad: [6, 11], kind: 'cast', paint: feet(vine), under: sh(24), over: vineFx }),
  c14b_beetle: big([38, 34], 1, { pad: [7, 4], kind: 'swing', paint: feet(beetle), under: sh(20), over: beetleFx }),
  c14b_teapot: big([42, 36], 1, { pad: [9, 3], kind: 'cast', paint: feet(teapot), under: sh(20), over: potFx }),
  c14b_cushion: big([42, 36], 1, { pad: [8, 4], kind: 'dash', paint: feet(cushion), under: (g, S) => g.ell(0, 0.2, 24 + S.hit * 6, 2, '#141022', 0.3 + S.hit * 0.1, true), over: zabuFx }),
  c14b_clock: big([34, 38], 1, { pad: [6, 6], kind: 'cast', paint: feet(clock), under: sh(18), over: clockFx }),
};
