// 第139回 進化した 仲間の 絵 その2: キノコの 家族・がいこつ剣士の 家族
import { M6, tone, shape, at, curve, mirror, lock, ink, dot, starPts, ouch, blush, mix, bone } from './mon-fine-kit.js';
import { gold, soft, crisp, glow, star, twinkle, maw, scaled, scaledFx } from './mon-fine-d3.js';
import { stand } from './mon-fine-d1-kit.js';
import { boneBar } from './mon-fine-human.js';

const wood = tone('wood');
// ───────────── キノコの 家族 ─────────────
//   もとの こぶしキノコ: 赤い かさに 白い 水玉、クリーム色の 軸に つり目・への字の 口、よこへ つき出した こぶし
const CAP = M6(['#6e1220', '#a01c2a', '#cc3036', '#e64c46', '#fa8068', '#ffd0b8'], '#400a18', [-0.4, -0.08, 0.28, 0.72, 0.95]), CAPD = M6(['#5e0c20', '#8e1428', '#bc2234', '#d8383c', '#f06c58', '#ffc4a8'], '#360818', [-0.4, -0.08, 0.28, 0.72, 0.95]);
const CREAM = M6(['#a07c5c', '#c8a47c', '#e8cca0', '#f8e6c4', '#fff6e2', '#ffffff'], '#5c4030', [-0.46, -0.12, 0.22, 0.66, 0.94]), DOTW = M6(['#c4b0a4', '#dccec0', '#f2e8dc', '#fffaf2', '#ffffff', '#ffffff'], '#7a4a40'), GILL = M6(['#6a4634', '#8e6446', '#b48a62', '#d0aa80', '#e4c8a0', '#f8e6c8'], '#3e2820'), FOOT = M6(['#5a4636', '#7c644c', '#a08868', '#bca688', '#d8c8ac', '#f4ead4'], '#362820'), BAND = M6(['#7a1420', '#a82430', '#d43c36', '#ee5a44', '#ff9474', '#ffd8c0'], '#480c18'), TRIM = M6(['#c0955c', '#dcb67c', '#f4d8a4', '#fff0c8', '#fffbe6', '#ffffff'], '#7a4a30');
const PUP = '#3a1418';
// こぶし（まえから みた げんこつ）: p … まんなか、r … 大きさ、a … かたむき、d … 親指の むき、from … ひじ（赤い 手首の 帯を まく）
export function fist(cv, p, r, a, d, from, o = {}) {
  const T = at(p[0], p[1], a, r / 10), F = (l) => T.all(l.map(([x, y, c]) => [x * d, y, c])), m = o.m || CREAM;
  if (from) { const q = Math.atan2(from[1] - p[1], from[0] - p[0]), V = (l, n) => [p[0] + Math.cos(q) * l - Math.sin(q) * n, p[1] + Math.sin(q) * l + Math.cos(q) * n], w = r * (o.cuff || 0.66), L = r * 0.86; cv.part({ ol: 'line', cast: true }); cv.poly(shape([V(L - 2, -w), V(L + r * 0.36, -w * 1.08), V(L + r * 0.62, -w * 0.8), V(L + r * 0.62, w * 0.8), V(L + r * 0.36, w * 1.08), V(L - 2, w)], 3), BAND, { n: 'sphere' }); if (o.star) star(cv, V(L + r * 0.26, 0), r * 0.3, gold, { ol: 'soft', rot: q }); }
  const id = cv.part({ ol: 'line', cast: true }), c = T([-2, -3]); cv.poly(shape(F([[-10.4, -5], [-6, -7.6], [5.6, -7.8], [10.4, -5], [11.4, 1], [9.6, 6.4], [4, 8.4], [-5, 8.6], [-10, 6], [-11.4, 0]]), 4), m, { n: 'sphere', sph: [c[0], c[1], 13 * T.s, 11.4 * T.s], bias: -0.08 });
  // おりまげた ゆび 4本（まるい ふし → さきは てのひらへ）
  for (const i of [0, 3, 1, 2]) {
    const x = -8 + i * 5.3, up = [0.8, -0.6, -0.5, 0.9][i], q = cv.part({ ol: 'line', cast: true }); cv.poly(shape(F([[x - 2.7, -5 + up], [x - 1.6, -8.8 + up], [x + 1.6, -8.8 + up], [x + 2.7, -5 + up], [x + 2.6, 0], [x + 1.8, 2.8], [x - 1.8, 2.8], [x - 2.6, 0]]), 4), m, { n: 'sphere', bias: 0.04 });
    cv.crease(curve(F([[x - 2.4, -3 + up], [x, -2.1 + up], [x + 2.4, -3 + up]]), 4), 0.55, -0.34, { parts: [q] }); cv.crease(curve(F([[x - 1.9, -1.8 + up], [x, -1 + up], [x + 1.9, -1.8 + up]]), 4), 0.4, 0.2, { parts: [q] }); if (o.rock && i % 2) cv.crease(F([[x + 0.4, -7 + up], [x - 0.6, -5.8 + up], [x + 0.4, -4.6 + up]]), 0.32, -0.36, { parts: [q] });
  }
  // 親指（ゆびの まえを よこぎる）
  const th = cv.part({ ol: 'line', cast: true }); cv.poly(shape(F([[11, -1.4], [12, 2.6], [9.6, 6.2], [3, 6.8], [-3.6, 5.8], [-5.2, 3.2], [-3.4, 0.8], [2, 0.4], [6.6, 0.2], [8.6, -2]]), 4), m, { n: 'sphere', bias: 0.05 }); cv.crease(curve(F([[-3.8, 2], [-2.4, 3.2], [-3, 4.8]]), 3), 0.4, -0.3, { parts: [th] }); cv.crease(curve(F([[6, 1.4], [6.8, 3], [6, 4.6]]), 3), 0.36, -0.24, { parts: [th] });
  if (o.rock) cv.crease(F([[-9, 4], [-7, 5], [-7.2, 6.8]]), 0.4, -0.36, { parts: [id] });
  return T;
}
// かさ: げんこつの ように 4つの こぶが ならぶ。H … 頭の ざひょう（(0,0) … かさの つけ根）。w・h … 大きさ
export const EVEN = [[-1, -0.02], [-1.02, -0.34], [-0.9, -0.62], [-0.66, -0.84], [-0.36, -0.97], [0, -1.02], [0.36, -0.97], [0.66, -0.84], [0.9, -0.62], [1.02, -0.34], [1, -0.02], [0.62, 0.12], [0, 0.17], [-0.62, 0.12]];
const KNOB = [[-1, -0.02], [-1.03, -0.3], [-0.93, -0.6], [-0.72, -0.8], [-0.5, -0.78, 1], [-0.42, -0.95], [-0.2, -1.05], [0, -0.96, 1], [0.2, -1.05], [0.42, -0.95], [0.5, -0.78, 1], [0.72, -0.8], [0.93, -0.6], [1.03, -0.3], [1, -0.02], [0.62, 0.12], [0, 0.17], [-0.62, 0.12]];
export function cap(cv, H, w, h, m, o = {}) {
  const g = cv.part({ ol: 'line' }), gy = o.gill || 7; cv.poly(shape(H.all([[-w * 0.94, -1], [-w * 0.5, gy - 1.8], [0, gy], [w * 0.5, gy - 1.8], [w * 0.94, -1], [0, -5]]), 4), GILL, { n: [0.1, 0.5] }); for (let i = -7; i <= 7; i++) cv.crease(H.all([[i * w * 0.055, 0.6], [i * w * 0.118, gy - 0.4 - Math.abs(i) * 0.75]]), 0.4, -0.34, { parts: [g] });
  const id = cv.part({ ol: 'line', cast: true }), c = H([-w * 0.12, -h * 0.4]), top = (o.top || KNOB).map(([x, y, q]) => [x * w, y * h, q]);
  cv.poly(crisp(top.map(([x, y, q]) => [...H([x, y]), q]), 5), m, { n: 'sphere', sph: [c[0], c[1], w * 1.08, h * 1.02] });
  const G = glow(cv, id); for (const [x, y, a] of [[-0.76, -0.6, -0.7], [-0.27, -0.88, -0.2], [0.18, -0.9, 0.1]]) G(H([x * w, y * h]), w * 0.12, h * 0.07, '#ffffff', 0.55, a);
  // こぶの さかい
  if (!o.top) for (const [x, y, x1, y1, x2, y2] of [[-0.5, -0.79, -0.5, -0.6, -0.56, -0.4], [0, -0.97, 0.01, -0.8, 0, -0.66], [0.5, -0.79, 0.5, -0.6, 0.56, -0.4]]) { const P = curve(H.all([[x * w, y * h], [x1 * w, y1 * h], [x2 * w, y2 * h]]), 5); cv.crease(P, 0.8, -0.34, { parts: [id] }); cv.crease(P.map(([X, Y]) => [X + 1.5, Y]), 0.6, 0.2, { parts: [id] }); }
  return id;
}
// 水玉（かさの まるみに そって つぶれる）
export const spots = (cv, H, id, l, m = DOTW) => { for (const [x, y, rx, ry, r = 0] of l) { const p = H([x, y]); cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(p[0], p[1], rx, ry, m, { rot: r, bulge: 0.5 }); } };
// ふちの 波の 帯
export function hem(cv, H, id, w, y, n, a, m, th = 1) { const up = [], dn = []; for (let i = 0; i <= n * 6; i++) { const u = -1 + (2 * i) / (n * 6), q = y(u); up.push([u * w, q - a * Math.abs(Math.sin((i / 6) * Math.PI)) * (1 - Math.abs(u) * 0.4)]); dn.unshift([u * w, q + 9]); } const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(H.all([...up, ...dn]), m, { n: 'sphere', cy: 0.4 }); void th; return b; }
// 顔: つり目・への字の 口
export function mushFace(cv, S, H, o = {}) {
  const x = o.x || 6, y = o.y || 8, w = o.w || 3.7, h = o.h || 4.6, big = S.wind || S.hit;
  for (const d of [-1, 1]) {
    const p = H([d * x, y]); if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], w * 0.8, d, PUP, 3); continue; }
    if (S.shut) { ink(cv, curve([[p[0] - w, p[1]], [p[0], p[1] + 1.8], [p[0] + w, p[1]]], 5), PUP, 3); continue; }
    const e = cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], w, h, M6(['#c8c0c8', '#e4e0e4', '#fbf8f8', '#ffffff', '#ffffff', '#ffffff'], PUP)); cv.part({ ol: 'none', clip: e, cast: false }); const q = [p[0] - d * w * 0.24, p[1] + h * 0.08]; dot(cv, q[0], q[1], w * 0.56, h * 0.66, '#8a1c20'); dot(cv, q[0], q[1] + h * 0.26, w * 0.42, h * 0.34, '#d84a34'); dot(cv, q[0], q[1], w * 0.32, h * 0.42, '#24080c'); dot(cv, q[0] - w * 0.2, q[1] - h * 0.26, w * 0.22, h * 0.2, '#ffffff');
    // まぶた（まゆの かわり）: おこった かたち
    cv.part({ ol: 'none', cast: false }); cv.stroke(H.all([[d * (x - w * 1.04), y - h * (big ? 0.34 : 0.5)], [d * (x + w * 0.1), y - h * (big ? 0.82 : 0.86)], [d * (x + w * 1.3), y - h * 1.12]]), (o.bt || [1.5, 1.5, 0.6]), o.bm || M6(['#4a1c18', '#5c2620', '#703228', '#844034', '#985242', '#ac6a56']), { n: [-0.2, -0.4] });
  }
  for (const d of [-1, 1]) blush(cv, ...H([d * (x + w * 0.9), y + h * 1.02]), 2.2, 1.3, '#ff7a68', 0.6);
  const p = H([0, y + (o.my || 7.4)]), k = o.mw || 3.4;
  if (S.open > 0.25) maw(cv, H, 0, y + (o.my || 7.4) - 1.6, k * 1.05, 3 + S.open * 2.2, { fang: 0 }); else ink(cv, curve([[p[0] - k, p[1] + 0.9], [p[0], p[1] - 0.3], [p[0] + k, p[1] + 0.9]], 5), PUP, 4);
}

// ───── げんこつキノコ: 4つの こぶが もりあがった かさ・岩の ように 大きな こぶし。ふちに 波の 帯・まん中に 金の 星
const genkotsuPaint = scaled(1.2, (cv, S) => {
  const U = stand(S, 52, { fwd: 5, b: 1, low: 5, sq: 0.3 }), sw = S.swing, dn = S.down;
  const L = sw < 0 ? [-22, -21] : [mix(-23, -25, sw), mix(-19, -27, sw)], Rr = sw < 0 ? [mix(23, 29, -sw), mix(-19, -37, -sw)] : [mix(23, 2, sw), mix(-19, -13.6, sw)];
  const arm = (d, q, r, a) => { const s = U(d * 10, -20), h = U(q[0], q[1] - S.breath * 0.9 * d + dn * 4), e = [mix(s[0], h[0], 0.5) + d, mix(s[1], h[1], 0.5) + 3]; cv.part({ ol: 'line' }); cv.stroke(curve([s, e, h], 5), 4, CREAM); fist(cv, h, r, a, d, e, { rock: true, star: true }); };
  const right = () => arm(1, Rr, 10.4 + (sw > 0 ? sw * 2.2 : 0), sw > 0 ? -0.2 * sw : 0.22 - sw * 0.3), left = () => arm(-1, L, 10.4, -0.22 - sw * 0.1);
  if (sw <= 0) right();
  // 足
  for (const d of [-1, 1]) { const x = d * (6.8 + dn * 3 + S.wind); cv.part({ ol: 'line' }); cv.poly(shape([[x - 6.6, -1.4], [x - 5.6, -5.4], [x, -7.4], [x + 5.6, -5.4], [x + 6.6, -1.4], [x + 4, 0], [x - 4, 0]], 4), FOOT, { n: 'sphere' }); }
  // 軸
  const id = cv.part({ ol: 'line', cast: true }), c = U(-2, -20); cv.poly(shape(mirror([[0, -39], [10.6, -38], [11.4, -26], [13, -13], [10.4, -4.8], [0, -3.4]]).map((p) => U(...p)), 4), CREAM, { n: 'sphere', sph: [c[0], c[1], 15, 20] }); for (const [x, y] of [[-8.4, -8.6], [8.8, -8.6]]) cv.crease([U(x, y - 1), U(x * 1.06, y + 2.6)], 0.36, -0.22, { parts: [id] });
  { const p = U(0, -10); cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([U(-14, -12), p, U(14, -12)], 4), 1.9, BAND); star(cv, p, 3.1, gold, { ol: 'soft' }); }
  left();
  const H = at(...U(0, -35), S.sway * 0.02 + S.hurt * 0.12 - S.hit * 0.08 + S.wind * 0.08, 1);
  mushFace(cv, S, H, { y: 9.6, x: 5.8 });
  const k = cap(cv, H, 26.4, 29 - S.wind * 1.4 + S.breath * 0.4, CAP, { gill: 5.4 });
  hem(cv, H, k, 26.8, (u) => 1.8 - 5 * u * u, 8, 4, TRIM);
  spots(cv, H, k, [[-20, -14, 3, 3.6, 0.3], [19.8, -13.6, 2.8, 3.6, -0.3], [-8, -22.6, 3.4, 2.4, -0.1], [8.4, -22.6, 3, 2.2, 0.14]]);
  star(cv, H([0, -12]), 5.4, gold, { ol: 'line' });
  if (sw > 0) right();
});
const punchFx = (x, y, k) => (g, S) => { if (!S.hit) return; for (let i = 0; i < 9; i++) { const a = -3.6 + i * 0.5, r = 12 * k; g.line([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * (r + 8 * k + (i % 2) * 4), y + Math.sin(a) * (r + 8 * k + (i % 2) * 4)]], i % 2 ? '#ffffff' : '#ffe08a', 0.9, 3); } for (const [a, b, r] of [[-10, 4, 2.4], [8, 8, 2], [-4, 12, 1.7]]) g.ell(x + a * k, y + b * k, r, r * 0.9, '#d8b48c', 0.9); };
const genkotsuFx = (g, S) => { twinkle([[-34, -72, 2.4, 0.2, '#ffe9a8'], [36, -66, 2.8, 0.6, '#ffffff']])(g, S); for (const [x, p] of [[-30, 0.1], [22, 0.5], [33, 0.8]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6) * 3, -44 + q * 30, 1, 1, '#fff0c8', 0.8 * Math.sin(q * 3.14)); } punchFx(-4, -14, 1)(g, S); };


// ───── キノコ大王: 二重の 大きな かさに 金の かんむり。太い まゆと ひげ、毛皮の マント、足もとに 小さな キノコの 兵隊
const MANT = M6(['#3a0c3a', '#561450', '#7a1f66', '#9c357e', '#c4649e', '#f4b8d8'], '#22061f'), FURW = M6(['#a89cb0', '#cfc6d4', '#efe9ee', '#fffcf8', '#ffffff', '#ffffff'], '#5c4c60'), HIGE = M6(['#8e92ae', '#b4b8cc', '#d8dae4', '#f2f2f4', '#ffffff', '#ffffff'], '#4c4a64', [-0.5, -0.16, 0.14, 0.5, 0.9]), NUT = M6(['#5e3218', '#824a24', '#a8683a', '#c68a54', '#e2b480', '#fae0b8'], '#38200e'), LEAFG = M6(['#24441c', '#366626', '#4f8c34', '#76b848', '#a8dc6c', '#e8f8b8'], '#182c14'), RUBY = M6(['#7a0a22', '#b01630', '#e8304a', '#ff6474', '#ffaab0', '#ffffff'], '#48061a');
// 小さな 兵隊（旗つきの やり）: hop … はねる
function trooper(cv, x, k, S, ph, d) {
  const j = Math.abs(Math.sin((S.t + ph) * Math.PI)) * 1.6 + S.hit * 5 - S.down * 0, T = at(x, -0.4 - j * (S.down ? 0 : 1) - S.down * 1.6, S.down * 0.2 * d + S.hit * 0.1 * -d, k);
  const sp = S.hit * -0.4 * d; { const V = at(...T([7.4 * d, -6]), T.rot + sp, k); cv.part({ ol: 'line' }); cv.stroke(V.all([[0, S.down ? 3 : 6], [0, -17]]), 0.85 * k, wood, { lw: 0.9 }); cv.part({ ol: 'line' }); cv.poly(V.all([[-1.6, -16.6], [1.6, -16.6], [0, -21.6]]), tone('silver'), { n: 'bevel', bw: 0.8 }); cv.part({ ol: 'line', cast: false }); cv.poly(crisp(V.all([[0.5, -16]]).concat(V.all([[7.6 * 1, -13.6 + S.sway * 0.8]]), V.all([[0.5, -10.4]])).map((q) => [...q, 1]), 3), gold, { n: 'sphere' }); }
  for (const e of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(...T([e * 2.8, -1.4]), 2.6 * k, 1.8 * k, FOOT); }
  cv.part({ ol: 'line' }); cv.poly(shape(T.all(mirror([[0, -12], [4.6, -11], [5.4, -4], [4, -1.6], [0, -1.2]])), 3), CREAM, { n: 'sphere' }); cv.part({ ol: 'line' }); cv.ell(...T([6.6 * d, -6.2]), 1.8 * k, 1.8 * k, CREAM); cv.part({ ol: 'line' }); cv.ell(...T([-5.8 * d, -5]), 1.8 * k, 1.8 * k, CREAM);
  for (const e of [-1, 1]) { const p = T([e * 2.1, -6.6]); if (S.shut || S.hurt) ink(cv, [[p[0] - 1.1, p[1]], [p[0] + 1.1, p[1]]], PUP, 2); else { dot(cv, p[0], p[1], 0.95, 1.4, PUP); dot(cv, p[0] - 0.3, p[1] - 0.5, 0.35, 0.4, '#ffffff'); } blush(cv, ...T([e * 3.7, -4.6]), 1, 0.6, '#ff7a68', 0.6); } ink(cv, S.hit ? [T([-1, -4]), T([1, -4])] : curve([T([-0.9, -4.4]), T([0, -3.9]), T([0.9, -4.4])], 3), PUP, S.hit ? 4 : 2);
  const H = at(...T([0, -10.4]), T.rot, k), id = cv.part({ ol: 'line', cast: true }), c = H([-1, -4]); cv.poly(crisp(KNOB.map(([a, b, q]) => [...H([a * 9, b * 10]), q]), 3), CAP, { n: 'sphere', sph: [c[0], c[1], 10 * k, 10 * k] }); hem(cv, H, id, 9.2, (u) => 0.4 - 1.8 * u * u, 5, 1.7, TRIM); spots(cv, H, id, [[-5.6, -4.8, 1.4 * k, 1.5 * k], [5.6, -4.8, 1.3 * k, 1.5 * k], [0, -7.4, 1.6 * k, 1.1 * k]]);
}
// どんぐりの とめぐ（は 2まい つき）
function acorn(cv, p, k) {
  for (const d of [-1, 1]) { const id = cv.part({ ol: 'line', cast: true }), V = (x, y) => [p[0] + d * x * k, p[1] + y * k]; cv.poly(shape([V(1, -1.4), V(4.6, -4.8), V(9.6, -4.2), V(12, -0.4), V(8, 2), V(3.4, 1.6)], 4), LEAFG, { n: 'sphere' }); cv.crease([V(2, -0.6), V(6.4, -1.6), V(10.6, -0.8)], 0.4, -0.3, { parts: [id] }); }
  const V = (x, y) => [p[0] + x * k, p[1] + y * k]; cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[...V(-4.6, -1.6), 1], [...V(4.6, -1.6), 1], V(4.4, 2.6), [...V(0, 7, 1), 1], V(-4.4, 2.6)], 4), NUT, { n: 'sphere' }); cv.glaze(...V(-1.8, 1.6), 0.9 * k, 1.8 * k, '#ffffff', 0.6, { parts: [cv.cur] });
  const c = cv.part({ ol: 'line', cast: true }); cv.poly(shape([V(-5.6, -1.2), V(-4.6, -4.4), V(0, -6), V(4.6, -4.4), V(5.6, -1.2), V(0, -0.4)], 4), gold, { n: 'sphere' }); for (const x of [-3, 0, 3]) cv.crease([V(x - 1.2, -4.6), V(x + 0.6, -1.2)], 0.3, -0.3, { parts: [c] }); cv.part({ ol: 'line' }); cv.stroke([V(0, -5.6), V(0.8, -8)], 0.9 * k, NUT);
}
const daiouPaint = scaled(1.3 * 0.86, (cv, S) => {
  const U = stand(S, 74, { fwd: 5, b: 1.2, low: 5, sq: 0.27 }), sw = S.swing, dn = S.down, w = S.sway * 1.4;
  // マント
  { const id = cv.part({ ol: 'line' }); cv.poly(crisp([U(-13, -48), U(13, -48), U(25, -36), U(32 + w, -14), [...U(36 + w, -2), 1], U(28 + w, -4), [...U(22 + w, -1), 1], U(14, -4), U(0, -2), U(-14, -4), [...U(-22 + w, -1), 1], U(-28 + w, -4), [...U(-36 + w, -2), 1], U(-32 + w, -14), U(-25, -36)], 4), MANT, { n: 'sphere', cy: 0.6 }); for (const d of [-1, 1]) for (const q of [0, 1]) cv.crease(curve([U(d * (14 + q * 5), -40), U(d * (21 + q * 5), -20), U(d * (21 + q * 7) + w, -5)], 4), 0.8, -0.24, { parts: [id] }); for (const d of [-1, 1]) { const P = curve([U(d * 25, -36), U(d * 32 + w, -14), U(d * 35.4 + w, -3)], 6); cv.part({ ol: 'line' }); P.forEach(([x, y], i) => { if (i % 2 === 0) cv.ell(x, y, 2.6, 2.5, FURW, { bulge: 0.8 }); }); } }
  const Lh = sw < 0 ? [-28, -24] : [mix(-28, -29, sw), mix(-22, -30, sw)], Rr = sw < 0 ? [mix(28, 32, -sw), mix(-22, -44, -sw)] : [mix(28, 4, sw), mix(-22, -16, sw)];
  const arm = (d, q, r, a) => { const s = U(d * 13, -28), h = U(q[0], q[1] - S.breath * d + dn * 1.6), e = [mix(s[0], h[0], 0.5) + d * 1.4, mix(s[1], h[1], 0.5) + 3.6]; cv.part({ ol: 'line' }); cv.stroke(curve([s, e, h], 5), 5, CREAM); fist(cv, h, r, a, d, e, { rock: true, star: true, cuff: 0.74 }); };
  const right = () => arm(1, Rr, 12.6 + (sw > 0 ? sw * 2.6 : 0), sw > 0 ? -0.2 * sw : 0.22 - sw * 0.3), left = () => arm(-1, Lh, 12.6, -0.22 - sw * 0.1);
  if (sw <= 0) right();
  for (const d of [-1, 1]) { const x = d * (8.6 + dn * 3 + S.wind); cv.part({ ol: 'line' }); cv.poly(shape([[x - 8, -1.6], [x - 6.8, -6.6], [x, -8.8], [x + 6.8, -6.6], [x + 8, -1.6], [x + 5, 0], [x - 5, 0]], 4), FOOT, { n: 'sphere' }); }
  // 軸（どっしり）
  const id = cv.part({ ol: 'line', cast: true }), c = U(-3, -24); cv.poly(shape(mirror([[0, -52], [12.4, -51], [13, -38], [17, -20], [14, -6.4], [0, -4.4]]).map((p) => U(...p)), 4), CREAM, { n: 'sphere', sph: [c[0], c[1], 19, 26] }); for (const [x, y] of [[-11, -10], [11.4, -10], [-5, -7.6], [5.6, -7.6]]) cv.crease([U(x, y - 1), U(x * 1.05, y + 3)], 0.4, -0.22, { parts: [id] });
  { const p = U(0, -13); cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([U(-19, -16), p, U(19, -16)], 4), 2.7, BAND); for (const x of [-10, 10]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...U(x, -14.2), 1.4, 1.4, gold); } acorn(cv, [p[0], p[1] + 0.6], 1); }
  left();
  const H = at(...U(0, -46), S.sway * 0.016 + S.hurt * 0.1 - S.hit * 0.07 + S.wind * 0.07, 1);
  mushFace(cv, S, H, { y: 11.4, x: 6.4, w: 3.9, h: 4.4, my: 11.4, mw: 2.8, bt: [0.01, 0.01, 0.01], bm: HIGE });
  if (!S.shut) for (const d of [-1, 1]) { const b = S.wind || S.hit ? 1 : 0, P = curve(H.all([[d * 1.4, 8.4 + b], [d * 5.6, 6 - b * 0.4], [d * 10.6, 5.4 - b], [d * 14.4, 8.4 + S.breath * 0.4]]), 5), n = P.length - 1, id = cv.part({ ol: 'line', cast: true }); cv.stroke(P, P.map((_, i) => 0.7 + 1.9 * Math.sin(Math.PI * Math.min(1, (i / n) * 0.8 + 0.14))), HIGE); for (const i of [4, 8, 11]) cv.crease([P[i], [P[i][0] + d * 1.6, P[i][1] + 1.4]], 0.34, -0.26, { parts: [id] }); }
  // ひげ（森の 長老の ような 白い ひげ。むねまで たれる）
  { const q = S.breath * 0.5 - S.open, w2 = S.sway * 0.9; const bd = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[-9.4, 17], [0, 16], [9.4, 17], [10.6, 21 + q * 0.5], [8.6, 25.4 + q, 1], [6.4, 24.8 + q], [3.8 + w2 * 0.6, 28.6 + q, 1], [2, 27.4 + q], [w2, 31.4 + q, 1], [-2, 27.4 + q], [-3.8 + w2 * 0.6, 28.6 + q, 1], [-6.4, 24.8 + q], [-8.6, 25.4 + q, 1], [-10.6, 21 + q * 0.5]].map(([x, y, c]) => [...H([x, y]), c]), 4), HIGE, { n: 'sphere', cy: 0.6 }); for (const x of [-5.6, -2, 2, 5.6]) cv.crease(curve(H.all([[x * 0.8, 19.6], [x, 23], [x * 0.9 + w2 * 0.6, 26.4 - Math.abs(x) * 0.3 + q]]), 4), 0.45, -0.26, { parts: [bd] });
    for (const d of [-1, 1]) { const P = curve(H.all([[d * 0.2, 17.4], [d * 6, 16.6 + q], [d * 11.6, 19.4 + q], [d * 15, 24.4 + q], [d * 17.4 + w2 * 0.6, 27.4 + q]]), 5), n = P.length - 1, id = cv.part({ ol: 'line', cast: true }); cv.stroke(P, P.map((_, i) => 0.6 + 2.6 * Math.sin(Math.PI * Math.min(1, (i / n) * 0.8 + 0.18))), HIGE); cv.crease(P.slice(3, -4).map(([x, y]) => [x + d * 0.3, y + 0.8]), 0.4, -0.2, { parts: [id] }); } }
  // かさ（下の 段 → 上の 段）
  const k = cap(cv, H, 35, 27 - S.wind + S.breath * 0.5, CAPD, { gill: 6.4 });
  hem(cv, H, k, 35.4, (u) => 1.8 - 5.4 * u * u, 10, 4.6, TRIM);
  spots(cv, H, k, [[-26.6, -12, 3.6, 4.4, 0.3], [26.4, -11.6, 3.3, 4.3, -0.3], [-14, -8.6, 3, 2.6, 0], [14.4, -8.4, 2.8, 2.5, 0]]);
  const H2 = at(...H([0, -17.6]), H.rot * 1.3, 1), k2 = cap(cv, H2, 22.4, 20 + S.breath * 0.4, CAP, { gill: 3 }); hem(cv, H2, k2, 22.8, (u) => 1 - 3.6 * u * u, 8, 3.2, TRIM); spots(cv, H2, k2, [[-15.6, -9.4, 2.4, 2.8, 0.3], [15.6, -9.2, 2.2, 2.8, -0.3], [-7, -5.6, 1.9, 1.7], [7.2, -5.6, 1.8, 1.6]]);
  // かんむり
  { const C = at(...H2([0, -17.4]), H2.rot, 1), B = (y) => curve(C.all([[-11, y - 1], [0, y + 1.6], [11, y - 1]]), 6); cv.part({ ol: 'line' }); cv.poly([...C.all([[-11, 0], [-13.6, -10.6], [-6.6, -5.4], [-4.8, -13], [0, -7], [4.8, -13], [6.6, -5.4], [13.6, -10.6], [11, 0]]), ...B(1.4).reverse()], gold, { n: 'bevel', bw: 1.6 }); for (const [x, y, r] of [[-13.6, -11, 1.7], [-4.8, -13.6, 1.8], [4.8, -13.6, 1.8], [13.6, -11, 1.7]]) { cv.part({ ol: 'line', cast: false }); cv.ell(...C([x, y]), r, r, RUBY); cv.glaze(...C([x - 0.5, y - 0.5]), 0.5, 0.5, '#ffffff', 0.9, { parts: [cv.cur] }); } cv.part({ ol: 'line', cast: true }); cv.stroke(B(0.4), 1.8, gold); star(cv, C([0, -1.4]), 4.2, RUBY, { ol: 'line' }); for (const d of [-1, 1]) dot(cv, ...C([d * 7, 0.6]), 1, 1, '#fff6d8'); }
  if (sw > 0) right();
  // 兵隊
  trooper(cv, -30, 0.86, S, 0.1, -1); trooper(cv, 29.6, 0.86, S, 0.55, 1);
});
const daiouFx = (g, S) => { twinkle([[-52, -108, 3, 0.2, '#ffe9a8'], [52, -100, 3.2, 0.6, '#ffffff'], [6, -126 + S.down * 30, 2.4, 0.9, '#fff2b0']])(g, S); for (const [x, p] of [[-46, 0.1], [40, 0.5], [54, 0.8], [-58, 0.65]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6) * 3, -74 + q * 44, 1.2, 1.2, '#ffe9b8', 0.85 * Math.sin(q * 3.14)); } punchFx(3, -20, 1.5)(g, S); if (S.hit) for (const d of [-1, 1]) for (let i = 0; i < 4; i++) g.ell(d * (22 + i * 8), -3 - (i % 2) * 3, 4 - i * 0.5, 3 - i * 0.4, '#d8b48c', 0.6, true); };


// ───────────── がいこつ剣士の 家族 ─────────────
//   もとの がいこつ剣士: 頭の ひび・青みどりの 目の 火・星の しるし・あばらと 青みどりの ぬの
const TEAL = M6(['#0e3a4a', '#155a68', '#208488', '#3cb0a4', '#7cdcc4', '#dcfff0'], '#0a2632'), BLUEB = M6(['#1a2a74', '#2a409c', '#3a5ac8', '#5a82e8', '#92b4ff', '#dce8ff'], '#101a4a'), HAKA = M6(['#1a1c3c', '#262a56', '#363c74', '#4c5494', '#707abc', '#a8b2e4'], '#0e1026'), VIO = M6(['#2e145c', '#46207e', '#6032a4', '#7c4cc4', '#a880e4', '#dcc8ff'], '#1a0a3a'), STRAW = M6(['#7a5a2c', '#a07c40', '#c8a45c', '#e4c884', '#f6e4b4', '#fffbe4'], '#4a3418'), WHT = M6(['#98a0c4', '#c0c8e0', '#e4e8f4', '#fafbff', '#ffffff', '#ffffff'], '#4e5680');
const BLADE = M6(['#5c6e9c', '#8a9cc8', '#b8c8e6', '#e2ecfa', '#ffffff', '#ffffff'], '#28325a', [-0.5, -0.2, 0.1, 0.4, 0.8]), NIGHT = M6(['#120c30', '#1e1648', '#2e2464', '#443684', '#6856ac', '#a898e0'], '#0a061c'), GHOST = soft(['#5878c4', '#84a8e6', '#b0d0f8', '#d8ecff', '#f8fdff', '#ffffff'], '#30427e'), HULL = M6(['#30346e', '#4c5a9c', '#7088c4', '#9ab0e0', '#c8dcf8', '#f4faff'], '#181a44');
// 刀: T の 原点 = つか の まん中、上（-y）へ のびて 左へ そる。star … 星の つば
function katana(cv, T, o = {}) {
  const L = o.L || 40, w = o.w || 1.9, b = o.bow ?? -5, k = T.s, C = (u, q) => { const x = b * u * u, y = -6 - L * u; return [x + q, y]; };
  const L0 = [], L1 = []; for (let i = 0; i <= 10; i++) { const u = i / 10; L0.push(C(u * 0.98, -w * (1 - u * 0.28))); L1.unshift(C(u * 0.93, w * (1 - u * 0.28))); }
  const id = cv.part({ ol: 'line' }); cv.poly(T.all([...L0, C(1, -w * 0.5), ...L1]), BLADE, { n: 'bevel', bw: w * 0.7 * k, bs: 0.9 }); cv.crease(T.all(Array.from({ length: 9 }, (_, i) => C(0.03 + i * 0.112, w * 0.34 + (i % 2 ? 0.34 : -0.22)))), 0.36, -0.34, { parts: [id] }); cv.crease(T.all([C(0.02, -w * 0.4), C(0.5, -w * 0.4), C(0.9, -w * 0.36)]), 0.34, 0.34, { parts: [id] });
  const g = cv.part({ ol: 'line' }); cv.stroke(T.all([[0, -5], [0, 7]]), 1.7 * k, o.grip || VIO, { lw: 0.95 }); for (const y of [-2.6, 0.2, 3, 5.6]) { cv.crease(T.all([[-1.8, y + 1.2], [1.8, y - 1.2]]), 0.42, 0.62, { parts: [g] }); cv.crease(T.all([[-1.8, y - 1.2], [1.8, y + 1.2]]), 0.42, 0.62, { parts: [g] }); }
  cv.part({ ol: 'line' }); cv.ell(...T([0, 7.6]), 1.9 * k, 1.4 * k, gold); cv.part({ ol: 'line', cast: true }); if (o.star !== false) cv.poly(starPts(...T([0, -5.6]), 5 * k, 0.62, T.rot), gold, { n: 'bevel', bw: 1.3 }); else cv.ell(...T([0, -5.6]), 4.6 * k, 1.9 * k, gold, { rot: T.rot });
}
// さや
const saya = (cv, T, L, m = VIO, bow = -4) => { const P = curve(T.all([[0, 0], [bow * 0.3, L * 0.5], [bow, L]]), 6), id = cv.part({ ol: 'line' }); cv.stroke(P, 2.3 * T.s, m); cv.crease(P.slice(1, -1).map(([x, y]) => [x - 0.6, y - 0.6]), 0.4, 0.36, { parts: [id] }); cv.part({ ol: 'line' }); cv.stroke(P.slice(-2), 2.5 * T.s, gold); cv.part({ ol: 'line' }); cv.stroke(P.slice(0, 2), 2.5 * T.s, gold); const q = T([bow * 0.1, L * 0.26]); cv.part({ ol: 'line', cast: true }); cv.stroke(curve([[q[0] - 2.4, q[1] - 1], [q[0], q[1] + 0.6], [q[0] + 2.4, q[1] + 1]], 3), 1.1, gold); };
// ひらひらの 布（さきが ななめに きれる）
export function sash(cv, pts, w0, w1, m, o = {}) {
  const Q = curve(pts, 6), n = Q.length - 1, A = [], B = []; Q.forEach((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, w = mix(w0, w1, i / n); A.push([p[0] + nx * w, p[1] + ny * w]); B.unshift([p[0] - nx * w, p[1] - ny * w]); });
  const e = Q[n], f = Q[n - 1], L = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, u = [(e[0] - f[0]) / L, (e[1] - f[1]) / L]; A[n] = [A[n][0] + u[0] * w1 * 0.9, A[n][1] + u[1] * w1 * 0.9];
  const id = cv.part({ ol: 'line', cast: !!o.cast }); cv.poly([...A, ...B], m, { n: 'sphere', cx: 0.7, cy: 0.7, bias: o.bias || 0 }); cv.crease(Q.slice(2, -2), 0.42, -0.26, { parts: [id] }); return id;
}
// 頭がい骨（はちまき つき）: o … glow, crack, gape, band, tail（はちまきの 尾の ながさ）
function skullB(cv, T, S, o) {
  const s = T.s, P = (l) => T.all(l), op = Math.max(S.open * 5, o.gape || 0), w = S.sway * 2.4;
  // はちまきの 尾（右うしろへ なびく）
  for (const [y, l, q] of [[-7.4, 1, 0], [-5.4, 0.86, 1]]) sash(cv, P([[12, y], [17, y - 3 + q * 4 + w * 0.3], [17 + (o.tail || 9) * 0.5 * l, y - 1 + q * 5 + w * 0.6], [17 + (o.tail || 9) * l, y - 5 + q * 9 + w]]), 1.3 * s, 2.9 * s, o.band);
  if (op > 1) { cv.part({ ol: 'line' }); cv.poly(shape(P(mirror([[0, 7], [7, 7], [6.4, 10 + op], [0, 11 + op]])), 4), M6(['#120810', '#1c0e1a', '#281624', '#34202e', '#40283a', '#503448']), { n: [0, 0] }); }
  cv.part({ ol: 'line' }); cv.poly(shape(P(mirror([[0, 9.6 + op], [6.2, 8.6 + op * 0.8], [8.4, 5 + op * 0.4], [9.4, 8 + op * 0.7], [7, 13.4 + op], [0, 15 + op]])), 4), bone, { n: 'sphere' }); const jid = cv.cur;
  for (const x of [-4.4, -1.5, 1.5, 4.4]) cv.crease(P([[x, 9.4 + op], [x, 12 + op]]), 0.34, -0.6, { parts: [jid] });
  const id = cv.part({ ol: 'line' }), c = T([-1.4, -3]); cv.poly(shape(P(mirror([[0, -15.6], [8, -14.4], [13.6, -8.4], [14, -1], [11.6, 3.4], [9, 5], [8, 9.4], [3, 10.4], [0, 10]])), 4), bone, { n: 'sphere', sph: [c[0], c[1], 16.4 * s, 15.4 * s] });
  if (o.crack) { ink(cv, P([[5, -15.4], [4.4, -13], [7.4, -11.4], [6.4, -9.4]]), '#4a3444', 2); ink(cv, P([[7.4, -11.4], [9.6, -11]]), '#4a3444', 1); ink(cv, P([[8.6, -3.6], [9.4, -1.4], [8.4, 0]]), '#4a3444', 1); }
  for (const d of [-1, 1]) {
    const p = T([d * 5.8, 0.4]); cv.part({ ol: 'none', cast: false });
    if (S.shut) { ink(cv, curve([T([d * 5.8 - 3.4, 0.2]), T([d * 5.8, 2.2]), T([d * 5.8 + 3.4, 0.2])], 5), '#241020', 3); continue; }
    if (S.hurt) { ouch(cv, p[0], p[1], 3.2 * s, d, '#241020', 3); continue; }
    const k = S.wind ? 1.18 : 1; dot(cv, p[0], p[1], 4 * s, 4.3 * s, '#1c0c1a', d * 0.2); dot(cv, p[0], p[1] + 1.2 * s, 3 * s, 2.7 * s, '#34182e'); dot(cv, p[0] - 0.4, p[1] + 0.2, 1.9 * s * k, 2.1 * s * k, o.glow[0]); dot(cv, p[0] - 0.4, p[1] + 0.2, 1.2 * s * k, 1.4 * s * k, o.glow[1]); dot(cv, p[0] - 0.9, p[1] - 0.5, 0.55 * s, 0.6 * s, '#ffffff');
    // まゆの ほね（りりしい）
    cv.part({ ol: 'soft', cast: true }); cv.poly(P([[d * 1.4, -1.6], [d * 5.4, -4], [d * 11.4, -5.2], [d * 12, -3], [d * 6.4, -2]]), bone, { n: [-0.2, -0.4] });
  }
  { const p = T([0, 4.6]); cv.part({ ol: 'none', cast: false }); for (const d of [-1, 1]) dot(cv, p[0] + d * 1.1 * s, p[1], 0.85 * s, 1.4 * s, '#2a1222', d * 0.3); }
  for (const x of [-5, -2.5, 0, 2.5, 5]) cv.crease(P([[x, 7.8], [x, 10.6]]), 0.32, -0.6, { parts: [id] }); for (const d of [-1, 1]) cv.crease(P([[d * 11, 2.6], [d * 8.4, 4], [d * 7.4, 6]]), 0.6, -0.28, { parts: [id] });
  // はちまき・むすび目
  const b = cv.part({ ol: 'line', cast: true }); cv.poly(shape(P([[-13.9, -7.8], [-7, -10], [0, -10.8], [7, -10], [13.9, -7.8], [14.4, -4.4], [7, -6.4], [0, -7.2], [-7, -6.4], [-14.4, -4.4]]), 3), o.band, { n: 'sphere', cx: 0.6 }); cv.crease(curve(P([[-12, -6.4], [0, -9], [12, -6.4]]), 5), 0.36, -0.26, { parts: [b] }); if (o.mark) star(cv, T([0, -8.9]), 2.7 * s, gold, { ol: 'line' });
  cv.part({ ol: 'line', cast: true }); cv.ell(...T([13.6, -6.2]), 2.2 * s, 2.1 * s, o.band);
  return id;
}
const boneFist = (cv, p, a, r = 2.8) => { cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r, r * 0.94, bone); for (const k of [-0.9, -0.3, 0.3, 0.9]) { cv.part({ ol: 'soft', cast: false }); cv.stroke([[p[0] + Math.cos(a + k) * r * 0.4, p[1] + Math.sin(a + k) * r * 0.4], [p[0] + Math.cos(a + k * 0.7) * r * 1.3, p[1] + Math.sin(a + k * 0.7) * r * 1.3]], 0.95, bone); } };
const cage = (cv, U, y0, n, w, gap) => { cv.part({ ol: 'line' }); cv.stroke([U(0, y0 - 3), U(0, y0 + n * gap + 3)], 1.7, bone, { bias: -0.06 }); for (let i = 0; i < n; i++) for (const d of [-1, 1]) { const k = w * (1 - Math.abs(i - 1) * 0.1), y = y0 + i * gap; cv.part({ ol: 'line', cast: true }); cv.stroke(curve([U(d * 0.8, y + 0.8), U(d * k * 0.7, y - 0.8), U(d * k, y + 1.8), U(d * k * 0.72, y + 3.8)], 5), 1.35, bone, { bias: d > 0 ? -0.05 : 0.02 }); } };
// ひろい そで（かた a → ひじ e → そで口 h）: 下へ たれる
function kimonoArm(cv, a, e, h, w, drop, m, edge, o = {}) {
  const t = Math.atan2(h[1] - e[1], h[0] - e[0]), n = [Math.cos(t + 1.571), Math.sin(t + 1.571)], f = n[1] < 0 ? -1 : 1, N = [n[0] * f, Math.max(0.3, n[1] * f)], id = cv.part({ ol: 'line', cast: true });
  const A = [h[0] - N[0] * w, h[1] - N[1] * w], B = [h[0] + N[0] * w * 0.5 + (o.sway || 0), h[1] + N[1] * w * 0.5 + drop], C = [mix(a[0], h[0], 0.36) + (o.sway || 0) * 0.4, mix(a[1], h[1], 0.36) + w * 1.3 + drop * 0.34];
  cv.poly(crisp([[a[0] - N[0] * w, a[1] - N[1] * w - 0.6, 1], [e[0] - N[0] * w, e[1] - N[1] * w], [...A, 1], [mix(A[0], B[0], 0.5) + Math.cos(t) * 1.2, mix(A[1], B[1], 0.5)], [...B, 1], C, [a[0] + N[0] * w * 0.6, a[1] + N[1] * w + 1.4, 1]], 4), m, { n: 'sphere' });
  cv.crease(curve([[mix(a[0], e[0], 0.4), mix(a[1], e[1], 0.4) + w * 0.4], [e[0], e[1] + w * 0.5], [mix(e[0], B[0], 0.7), mix(e[1], B[1], 0.7)]], 4), 0.6, -0.26, { parts: [id] });
  if (edge) { cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([A, [mix(A[0], B[0], 0.5) + Math.cos(t) * 1.2, mix(A[1], B[1], 0.5)], B], 4), 1, edge); }
  return id;
}

// ───── がいこつ剣豪: 青い はちまきと 青みどりの はおり。刀を かたに かつぎ、ためると さやに おさめて 居合いの かまえ
const kengouPaint = scaled(1.14, (cv, S) => {
  const dn = S.down, sw = S.swing, wd = S.wind, by = -S.breath * 0.7 + wd * 6 + S.hurt * 1 + dn * 17, lx = S.hurt * 2.6 - S.hit * 4 + wd * 2, w = S.sway * 1.5, U = (x, y) => [x + lx * Math.min(1, -y / 40), y + by * Math.min(1, Math.max(0, (-y - 2) / 26))];
  // さや（こし の うしろへ）・刀
  const hip = U(-7.4, -28), ST = at(hip[0], hip[1], -1.12 + S.hit * 0.1 - dn * 0.42, 1); saya(cv, ST, 34);
  const sheathed = wd > 0, rh = sheathed ? U(-12, -31) : sw > 0 ? U(mix(17, -6, sw), mix(-37, -34, sw)) : U(17, -37 + dn * 4), ra = sheathed ? -1.12 : sw > 0 ? mix(0.62, -1.8, sw) : 0.62 + w * 0.02, KT = at(rh[0], rh[1], ra, 1);
  const drawK = () => { if (sheathed) { const g = cv.part({ ol: 'line' }), T = at(hip[0], hip[1], -1.12, 1); cv.stroke(T.all([[0, -3], [0, -13]]), 1.8, VIO); for (const y of [-5, -8, -11]) { cv.crease(T.all([[-1.8, y + 1.2], [1.8, y - 1.2]]), 0.42, 0.62, { parts: [g] }); cv.crease(T.all([[-1.8, y - 1.2], [1.8, y + 1.2]]), 0.42, 0.62, { parts: [g] }); } cv.part({ ol: 'line' }); cv.poly(starPts(...T([0, -2]), 5, 0.62, -1.12), gold, { n: 'bevel', bw: 1.3 }); } else katana(cv, KT, { L: sw > 0 ? 36 : 41, bow: sw > 0 ? 5 : -5 }); };
  if (sw <= 0 && !sheathed) drawK();
  // 足（はかまの すそ・わらじ）
  for (const d of [-1, 1]) { const f = [d * (8.4 + wd * 4 + dn * 4) + (d < 0 ? -S.hit * 6 : S.hit * 4), -2.2]; boneBar(cv, [f[0] - d * 0.6, -10], [f[0], -3.4], 1.7); cv.part({ ol: 'line' }); cv.poly(shape([[f[0] - 5.4, 0], [f[0] - 5, -2.4], [f[0] - 0.6, -4], [f[0] + 3.6, -2.4], [f[0] + 3.6, 0]], 3), bone, { n: 'sphere' }); cv.part({ ol: 'line', cast: false }); cv.stroke([[f[0] - 6, -0.6], [f[0] + 4.4, -0.6]], 0.9, STRAW); cv.part({ ol: 'soft', cast: false }); cv.stroke([[f[0] - 2.6, -0.6], [f[0] - 0.6, -4], [f[0] + 2.2, -0.8]], 0.7, STRAW); }
  // はかま（ぼろの すそ）
  for (const d of [1, -1]) { const x = d * (wd * 3 + dn * 4) + (d < 0 ? -S.hit * 5 : S.hit * 3), id = cv.part({ ol: 'line' }); cv.poly(crisp([U(d * 0.4, -28), U(d * 7.6, -28), [...U(d * 13.4 + x, -9.4), 1], U(d * 11 + x + w * 0.4, -10.6), [...U(d * 9.4 + x, -6.6), 1], U(d * 7.4 + x, -9.8), [...U(d * 5 + x, -7), 1], U(d * 3 + x, -10), [...U(d * 0.6 + x * 0.7, -8.6), 1]], 3), HAKA, { n: 'sphere', bias: d > 0 ? -0.08 : 0 }); for (const q of [3.4, 7]) cv.crease(curve([U(d * q * 0.7, -26), U(d * q + x * 0.6, -17), U(d * (q + 1.4) + x, -10)], 4), 0.5, -0.3, { parts: [id] }); }
  cage(cv, U, -46, 4, 9.4, 3.4);
  // おび・根付けの 星
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(shape([U(-8.4, -30.6), U(0, -29.6), U(8.4, -30.6), U(8.8, -26), U(0, -24.8), U(-8.8, -26)], 3), WHT, { n: 'sphere' }); cv.crease(curve([U(-8, -28.2), U(0, -27), U(8, -28.2)], 4), 0.4, -0.3, { parts: [id] }); lock(cv, U(4, -26), U(5.4, -22), U(5 + w * 0.6, -17), 1.4, WHT, { ol: 'line', tip: 0.8 }); star(cv, U(5 + w * 0.6, -16), 2.8, gold, { ol: 'line' }); }
  // はおり（青みどり・ひざまで。白い えり、むねに 星の 紋）
  for (const d of [-1, 1]) {
    const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[...U(d * 3.4, -51), 1], U(d * 11, -50), U(d * 14.4, -42), U(d * 15, -28), [...U(d * 19 + w, -13), 1], U(d * 16 + w, -14.6), [...U(d * 13.4 + w, -11.4), 1], [...U(d * 10.4 + w * 0.7, -15), 1], U(d * 9.6, -26), U(d * 7, -40)], 4), TEAL, { n: 'sphere', bias: d > 0 ? -0.06 : 0.02 });
    cv.crease(curve([U(d * 12, -42), U(d * 12.4, -28), U(d * 14 + w, -16)], 4), 0.6, -0.26, { parts: [id] }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([U(d * 3.4, -51), U(d * 7, -40), U(d * 9.6, -26), U(d * 10.4 + w * 0.7, -15.4)], 5), 1.2, WHT); if (d > 0) star(cv, U(11, -40.6), 2.3, gold, { ol: 'soft' });
  }
  // うで
  const sL = U(-11, -47), lh = sheathed ? U(-6, -26) : U(-14.6 - S.hit * 1, -27 + dn * 2), eL = [Math.min(sL[0], lh[0]) - 3.4, mix(sL[1], lh[1], 0.56)]; const lArm = () => { cv.part({ ol: 'line' }); cv.stroke([[mix(eL[0], lh[0], 0.3), mix(eL[1], lh[1], 0.3)], lh], 1.5, bone); kimonoArm(cv, sL, eL, [mix(eL[0], lh[0], 0.5), mix(eL[1], lh[1], 0.5)], 4.4, 5, TEAL, WHT, { sway: w * 0.6 }); boneFist(cv, lh, 0.4); };
  const sR = U(11.4, -47), eR = [mix(sR[0], rh[0], 0.55) + (sw > 0 ? 0 : 3.4 - wd * 2), mix(sR[1], rh[1], 0.5) + (sw > 0 ? 1 : 5)], rArm = () => { cv.part({ ol: 'line' }); cv.stroke([[mix(eR[0], rh[0], 0.3), mix(eR[1], rh[1], 0.3)], rh], 1.5, bone); kimonoArm(cv, sR, eR, [mix(eR[0], rh[0], 0.4), mix(eR[1], rh[1], 0.4)], 4.4, 5, TEAL, WHT, { sway: w * 0.6 }); boneFist(cv, rh, sw > 0 ? 3 : -0.6); };
  lArm(); if (sheathed) { drawK(); rArm(); } else if (sw > 0) { drawK(); rArm(); } else rArm();
  // えりまき（ぼろの あさぬの）
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(shape([U(-9.6, -53), U(0, -50), U(9.6, -53), U(10, -49), U(4, -45.6), U(-4, -45.6), U(-10, -49)], 4), BLUEB, { n: 'sphere' }); cv.crease(curve([U(-8, -50.4), U(0, -47.6), U(8, -50.4)], 4), 0.5, -0.32, { parts: [id] }); }
  const H = at(...U(0, -65 + S.hit * 1.4 + dn * 4), -0.05 + S.sway * 0.02 + S.hurt * 0.16 + dn * 0.26 - S.hit * 0.08 + wd * 0.06, 1);
  skullB(cv, H, S, { glow: ['#1fc8a8', '#a8ffe4'], crack: true, gape: wd ? 0 : 0.9, band: BLUEB, tail: 12, mark: true });
});
const slash = (cx, cy, R, a0, a1, cols) => (g) => { for (const [k, c, a, t] of cols) { const P = []; for (let i = 0; i <= 36; i++) { const q = mix(a0, a1, i / 36), r = R - k * Math.sin(i / 36 * 3.14); P.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r * 0.9]); } g.line(P, c, a, t); } };
const kengouSlash = slash(2, -46, 49, 0.1, -3.7, [[0, '#8affe4', 0.7, 3], [3, '#ffffff', 0.9, 3], [6, '#d8fff4', 0.6, 2], [9, '#8affe4', 0.35, 2]]);
const kengouFx = (g, S) => { if (S.wind) { g.star(-17, -36, 8, '#a8ffe4'); g.ell(-17, -36, 7, 7, '#d8fff4', 0.35, true); } else if (S.hit > 0.5) kengouSlash(g); twinkle([[34, -88, 2.8, 0.1, '#d8fff4'], [-34, -80, 2.4, 0.6, '#ffffff']])(g, S); for (const [x, p] of [[-32, 0.2], [30, 0.6]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6.28) * 2, -14 - q * 26, 1.3, 1.6, '#5ce8c8', 0.8 * Math.sin(q * 3.14)); } };


// ───── 冥府の剣聖: 青白い 舟に 立つ 剣の 達人。むらさきの はちまき・白い ゆうれいの かみ、あばらの おくに 青い たましい、長い 刀。ひがん花が ちる
const HIGAN = M6(['#7a0a20', '#a81228', '#e8203a', '#ff4a58', '#ff9094', '#ffd8d0'], '#4a0618'), LAMP = M6(['#3a9ae0', '#62bcf4', '#8ce0ff', '#b4f8ff', '#e8ffff', '#ffffff'], '#1e3e80');
function higan(cv, p, r, k, S) { cv.part({ ol: 'line', cast: false }); cv.stroke(curve([p, [p[0] + 0.8, p[1] + r * 0.9], [p[0] + k, p[1] + r * 2.2]], 4), 0.7, M6(['#22502e', '#34703c', '#4e9250', '#70b468', '#a0d890', '#e0f8c8'], '#142e1c')); for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.02 + i * 0.16), T = (l, q) => [p[0] + Math.cos(a + q) * l, p[1] + Math.sin(a + q) * l * 0.92]; ink(cv, curve([p, T(r * 1.1, 0.12), T(r * 1.5, -0.06)], 3), '#ff7a80', 1); lock(cv, p, T(r * 0.8, 0.1), T(r * 1.16, i < 3 ? 0.5 : -0.5), r * 0.2, HIGAN, { ol: 'line', tip: 0.4 }); } void S; }
const kenseiPaint = scaled(1.2 * 0.85, (cv, S) => {
  const dn = S.down, sw = S.swing, wd = S.wind, rock = S.sway * 0.014 - S.hit * 0.03 + S.hurt * 0.03, B = at(0, -4, rock, 1), by = -S.breath * 0.7 + wd * 3 + S.hurt * 1 + dn * 24, lx = S.hurt * 3 - S.hit * 4 + wd * 2, w = S.sway * 1.6, U = (x, y) => B([x + lx * Math.min(1, -y / 60), y + 4 + by * Math.min(1, Math.max(0, (-y - 8) / 34))]);
  const H = at(...U(0, -79 + S.hit * 1.4 + dn * 3), -0.03 + S.sway * 0.016 + S.hurt * 0.14 + dn * 0.2 - S.hit * 0.06, 1.02);
  // 舟の うしろの へり・さお の ちょうちん
  cv.part({ ol: 'line' }); cv.poly(shape(B.all([[-44, -12], [-20, -10.4], [20, -10.4], [42, -13], [36, -6], [-38, -6]]), 4), HULL, { n: 'sphere', bias: -0.3 });
  { const P = curve(B.all([[-41, -10], [-42.6, -30], [-42, -44], [-38, -50], [-33, -48.6]]), 6); cv.part({ ol: 'line' }); cv.stroke(P, 1.1, NIGHT); const q = B([-33, -48.6]), L = at(q[0], q[1], w * 0.04 - S.hit * 0.2 + S.wind * 0.16, 1); cv.part({ ol: 'line' }); cv.stroke(L.all([[0, 0], [0, 3]]), 0.7, NIGHT); const id = cv.part({ ol: 'line' }); cv.poly(shape(L.all(mirror([[0, 3], [4, 3.4], [6, 8], [5.6, 13], [4, 16.4], [0, 16.8]])), 4), LAMP, { n: 'sphere' }); for (const y of [6.4, 9.8, 13.2]) cv.crease(curve(L.all([[-6, y - 0.4], [0, y + 0.9], [6, y - 0.4]]), 4), 0.4, -0.24, { parts: [id] }); for (const y of [2.8, 17]) { cv.part({ ol: 'line' }); cv.stroke(L.all([[-3.2, y], [3.2, y]]), 1.1, gold); } glow(cv, id)(L([0, 10]), 3.2, 4.6, '#ffffff', 0.8); lock(cv, L([0, 17.6]), L([0.4, 21]), L([w * 0.5, 24.6]), 1, HIGAN, { ol: 'line', tip: 0.6 }); }
  // 白い かみ（うしろ）
  for (const [x0, y0, x1, y1, x2, y2, r] of [[8, -10, 22, -8, 30 + w * 1.6, 8, 5], [9, -4, 21, 6, 27 + w * 2, 24, 5], [7, 2, 17, 16, 19 + w * 1.6, 36, 5], [-9, -2, -16, 12, -17 + w * 1.2, 32, 4.4], [-8, -8, -17, 2, -23 + w, 18, 4]]) lock(cv, H([x0, y0]), H([x1, y1 + S.ear * 0.6]), H([x2, y2]), r, GHOST, { ol: 'line', tip: 0.12, root: true });
  // 刀
  const rh = sw < 0 ? U(mix(24, 20, -sw), mix(-46, -66, -sw)) : U(mix(24, -8, sw), mix(-46, -40, sw)), ra = sw < 0 ? mix(0.2, 0.5, -sw) : mix(0.2, -1.66, sw) + w * 0.01, drawK = () => katana(cv, at(rh[0], rh[1], ra, 1.06), { L: sw > 0 ? 38 : 50, w: 2.1, bow: sw > 0 ? 6 : -7 });
  if (sw <= 0) drawK();
  // さや（こし）
  { const h = U(-9, -40); saya(cv, at(h[0], h[1], -1.02 - dn * 0.3, 1), 38, NIGHT, -4); }
  // ながい はかま・すそ
  for (const d of [1, -1]) { const id = cv.part({ ol: 'line' }); cv.poly(crisp([U(d * 0.4, -42), U(d * 8.4, -42), U(d * 14, -24), [...U(d * 18.6 + w * 0.8, -7), 1], U(d * 9 + w * 0.6, -5.4), [...U(d * 0.4, -7), 1]], 4), HAKA, { n: 'sphere', bias: d > 0 ? -0.1 : 0 }); for (const q of [3.6, 7.6, 11.4]) cv.crease(curve([U(d * q * 0.6, -40), U(d * q, -22), U(d * (q + 1.6) + w * 0.6, -7)], 4), 0.6, -0.3, { parts: [id] }); }
  // あばら と 青い たましい
  { const p = U(0, -52); cv.part({ ol: 'none', cast: false }); cv.poly(shape(mirror([[0, -65], [8.6, -62], [9.4, -52], [6.6, -43], [0, -41]]).map((q) => U(...q)), 4), M6(['#0a0820', '#141034', '#1e1a4c', '#2c2a6a', '#40408c', '#6868b8']), { n: [0.1, 0.1] }); const k = 1 + S.breath * 0.12 + wd * 0.3; for (const [r, c, a] of [[7.6, '#3a8af0', 0.5], [5.2, '#5ae8ff', 0.8], [2.8, '#ffffff', 0.95]]) cv.glaze(p[0], p[1], r * k, r * 1.16 * k, c, a, { parts: [cv.cur] }); }
  cage(cv, U, -60, 4, 9.6, 4);
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(shape([U(-9.4, -44.6), U(0, -43.4), U(9.4, -44.6), U(10, -38.6), U(0, -37), U(-10, -38.6)], 3), WHT, { n: 'sphere' }); cv.crease(curve([U(-9, -41.6), U(0, -40.2), U(9, -41.6)], 4), 0.4, -0.3, { parts: [id] }); sash(cv, [U(3.4, -39), U(5.4, -32), U(5 + w * 0.6, -22)], 1.6, 2.4, VIO, { cast: true }); sash(cv, [U(2.4, -39), U(1.4, -32), U(0.4 + w * 0.6, -25)], 1.4, 2.2, VIO, { cast: true }); star(cv, U(3, -40.4), 3.2, gold, { ol: 'line' }); }
  // ながい はおり: 夜の むらさき。すその ひがん花の もよう・青白い ふち
  for (const d of [-1, 1]) {
    const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[...U(d * 3.6, -66), 1], U(d * 12.6, -64.4), U(d * 16.6, -54), U(d * 18, -36), U(d * 23 + w * 0.6, -18), [...U(d * 28.4 + w, -6), 1], U(d * 23 + w, -7.4), [...U(d * 19.6 + w, -4.6), 1], U(d * 16 + w, -8), [...U(d * 13 + w * 0.8, -6.4), 1], U(d * 11.6, -24), U(d * 10.4, -40), U(d * 7.6, -54)], 4), NIGHT, { n: 'sphere', bias: d > 0 ? -0.06 : 0.04 });
    for (const [a, b, c] of [[13.4, 14.6, 17], [16.4, 18.6, 22.4]]) cv.crease(curve([U(d * a, -52), U(d * b, -30), U(d * c + w, -10)], 4), 0.6, -0.26, { parts: [id] });
    const F = (x, y, r) => { const p = U(d * x + w * 0.7, y); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 0.2; cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve([p, [p[0] + Math.cos(a) * r * 0.7, p[1] + Math.sin(a) * r * 0.7], [p[0] + Math.cos(a + 0.4) * r, p[1] + Math.sin(a + 0.4) * r]], 3), 0.6, HIGAN, { n: [-0.2, -0.2] }); } }; F(20, -14, 4.6); F(14.6, -21, 3.2);
    cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([U(d * 3.6, -66), U(d * 7.6, -54), U(d * 10.4, -40), U(d * 11.6, -24), U(d * 13 + w * 0.8, -6.8)], 5), 1.3, GHOST);
  }
  // うで
  const E = (s, h, k) => [mix(s[0], h[0], 0.5) + k, mix(s[1], h[1], 0.5) + 3], sL = U(-12, -61), lh = U(-17 + S.hit * 5, -39 - S.hit * 6), eL = E(sL, lh, -4), sR = U(12.6, -61), eR = E(sR, rh, sw > 0 ? 0 : 4);
  const arm = (s, e, h, a) => { cv.part({ ol: 'line' }); cv.stroke([[mix(e[0], h[0], 0.3), mix(e[1], h[1], 0.3)], h], 1.6, bone); kimonoArm(cv, s, e, [mix(e[0], h[0], 0.56), mix(e[1], h[1], 0.56)], 5, 12, NIGHT, GHOST, { sway: w * 0.8 }); boneFist(cv, h, a, 3); };
  arm(sL, eL, lh, 1.2); if (sw > 0) { drawK(); arm(sR, eR, rh, 3); } else arm(sR, eR, rh, -0.4);
  // えり（白い 毛の ような もや）
  for (const [x, y, r] of [[-11, -66, 3.6], [11, -66, 3.6], [-6.4, -63.6, 3.8], [6.4, -63.6, 3.8], [0, -62.4, 4]]) { cv.part({ ol: x ? 'line' : 'line', cast: false }); cv.ell(...U(x, y), r, r * 0.86, GHOST, { bulge: 0.8 }); }
  // 頭・まえがみ
  skullB(cv, H, S, { glow: ['#2ab8f0', '#a8fbff'], crack: true, gape: 0.6, band: VIO, tail: 15, mark: true });
  for (const [x, ax, ay, bx, by, r] of [[3, 14, -21, 24, -15, 3.6], [1, 10, -25, 21, -26, 3.8], [-3, 0, -24, 9, -31, 3.8], [-7, -10, -19, -8, -26, 3], [6, 8, -18, 16, -19, 3]]) lock(cv, H([x, -12.6]), H([ax, ay]), H([bx + w, by - S.ear * 0.8]), r, GHOST, { ol: 'line', tip: 0.06, root: true }); for (const d of [-1, 1]) lock(cv, H([d * 12.6, -11]), H([d * 17, -2]), H([d * 14.6 + w * 0.8, 15]), 2.8, GHOST, { ol: 'line', tip: 0.12, root: true });
  // 舟の まえ
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[...B([-50, -17]), 1], B([-42, -9.6]), B([-22, -6.4]), B([0, -5.8]), B([22, -6.4]), B([40, -9.6]), [...B([48, -16]), 1], B([43, -3.4]), B([32, 2]), B([0, 3.4]), B([-32, 2]), B([-44, -4])], 5), HULL, { n: 'sphere', cy: 0.7 }); for (const [y, k] of [[-3.4, 0.96], [-0.4, 0.86]]) { const P = curve(B.all([[-44 * k, y - 4], [-22 * k, y - 0.4], [0, y + 0.4], [22 * k, y - 0.4], [42 * k, y - 4]]), 5); cv.crease(P, 0.5, -0.34, { parts: [id] }); cv.crease(P.map(([x, z]) => [x, z + 1]), 0.36, 0.26, { parts: [id] }); } cv.part({ ol: 'soft', cast: false }); cv.stroke(curve(B.all([[-49.6, -16.4], [-42, -9.6], [-22, -6.4], [0, -5.8], [22, -6.4], [40, -9.6], [47.6, -15.4]]), 5), 1.2, GHOST); star(cv, B([-39, -4.2]), 3.4, gold, { ol: 'line' }); }
  higan(cv, B([33, -20]), 5.4, 2, S); higan(cv, B([40, -15.6]), 4.2, -1, S); higan(cv, B([26.4, -15.4]), 4.4, 1, S);
});
const wisp = (g, x, y, r, k) => { g.ell(x, y, r * 2, r * 2.2, '#5ab8ff', 0.2, true); for (const [q, c, a] of [[1, '#4a9af0', 0.75], [0.7, '#8ae8ff', 0.9], [0.4, '#ffffff', 0.95]]) { g.ell(x, y, r * q, r * q, c, a); g.ell(x + k * 0.5, y - r * 0.9 * q, r * 0.62 * q, r * 0.8 * q, c, a); g.ell(x + k * 1.2, y - r * 1.7 * q, r * 0.3 * q, r * 0.6 * q, c, a); } };
const kenseiUnder = (g, S) => { g.ell(0, -62, 50, 56, '#5a7ae8', 0.1, true); g.ell(-39, -48, 20, 20, '#a8f4ff', 0.24 + S.breath * 0.04, true); g.ell(0, -1, 62, 5, '#8ac8ff', 0.4, true); };
const kenseiSlash = slash(0, -66, 62, 0.16, -3.66, [[0, '#5ae8ff', 0.7, 3], [4, '#ffffff', 0.95, 3], [8, '#c8f8ff', 0.6, 3], [13, '#7a8aff', 0.4, 2]]);
const kenseiFx = (g, S) => {
  wisp(g, 46 + S.sway, -74 - S.breath * 2, 3.4, S.sway); wisp(g, -52 - S.sway, -92 - S.sway2 * 2, 2.9, -S.sway2);
  for (const [x, y, p] of [[-46, -118, 0], [40, -116, 0.35], [24, -58, 0.7], [-30, -66, 0.55]]) { const q = (S.t + p) % 1, a = Math.sin(q * 3.14), X = x - q * 12 + Math.sin(q * 6.28) * 2.4, Y = y + q * 40; g.ell(X, Y, 2, 1, '#e8203a', a); g.ell(X - 0.6, Y - 0.4, 1, 0.5, '#ff9a9a', a); }
  const r = S.sway * 1.4; for (const [x0, x1, y] of [[-60, -30, -1.4], [30, 60, -1.2], [-20, 20, 0.6]]) g.line(curve([[x0 + r, y], [(x0 + x1) / 2 + r, y + 1], [x1 + r, y]], 5), '#e0f8ff', 0.8, 2);
  if (S.hit > 0.5) kenseiSlash(g); if (S.wind) { g.star(30, -100, 9, '#a8f4ff'); g.ell(0, -64, 16, 18, '#8af0ff', 0.25, true); }
};

export const EVO2 = {
  genkotsu_kinoko: { size: [42, 45], u: 2, pad: [6, 5], kind: 'swing', paint: genkotsuPaint, over: genkotsuFx },
  kinoko_daiou: { size: [60, 64], u: 1.72, pad: [6, 6], kind: 'swing', paint: daiouPaint, over: scaledFx(0.86, daiouFx) },
  gaikotsu_kengou: { size: [41, 51], u: 2, pad: [9, 4], kind: 'swing', paint: kengouPaint, over: kengouFx },
  meifu_kensei: { size: [54, 66], u: 1.7, pad: [8, 6], kind: 'swing', paint: kenseiPaint, under: scaledFx(0.85, kenseiUnder), over: scaledFx(0.85, kenseiFx) },
};
