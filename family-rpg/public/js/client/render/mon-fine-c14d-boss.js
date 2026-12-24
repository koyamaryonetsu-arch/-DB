// 第148回 第4部 第3章 第4幕の ボス: 大きな ほしがり（はじめから こまかい 絵）
// ※ ネタバレ注意（docs/plan-part4.md の 19）
//   第3幕の 4たい（mon-fine-c14c-boss.js）と おなじ 影: 黒むらさきの 体・2つの 角・金色の 目・長い うで・けむりの すそ。それが 画面いっぱいに 大きく なった
//   むねに お皿の 形の 空っぽの 丸い あな。まわりに 空の お皿が ういて いる
//   c14d_big … ふだん／~grow1・~grow2 … 力で へらすと 大きく なる／~calm … 四つの 言葉で しずまり、あなに 4つの 光／~small … ひざを かかえた 小さな 影（こわくない）
//   だれだか 分かる 顔は かかない（目は いつも 金色の まま）
import { M6, shape, at, curve, ink, dot, lock, mix, mixC } from './mon-fine-kit.js';
import { soft, crisp, glow, scaled, scaledFx } from './mon-fine-d3.js';
import { limb, ball, folds } from './mon-fine-d2-kit.js';
import { texture } from './mon-fine-nushi-kit.js';
import { feet } from './mon-fine-c14a.js';

const TAU = Math.PI * 2, HI = '#8e7ce0';
const shade = (hi, up = 0, w = 0) => soft([mixC(mixC('#0e0818', hi, 0.02 + up * 0.1), '#4a3a70', w * 0.3), mixC(mixC('#1c1029', hi, 0.03 + up * 0.14), '#5a4684', w * 0.32), mixC(mixC('#2e1a40', hi, 0.05 + up * 0.18), '#74609c', w * 0.34), mixC(mixC('#452a60', hi, 0.12 + up * 0.22), '#9480bc', w * 0.36), mixC(mixC('#6a4a8a', hi, 0.4), '#c0acdc', w * 0.4), mixC('#b098d4', hi, 0.4)], '#0a0612', [-0.4, 0, 0.36, 0.72, 0.93]);
const M = shade(HI), M2 = shade(HI, 1), MC = shade(HI, 0.5, 0.6), MC2 = shade(HI, 1, 0.9), MS = shade('#a898e8', 0.8, 0.9), MS2 = shade('#b8a8f0', 1, 1.2);
const EYEM = M6(['#c8781c', '#e8a02c', '#ffc848', '#ffe07a', '#fff4b8', '#ffffff'], '#1a0e24'), HOLE = M6(['#040208', '#08040e', '#0e0818', '#160c24', '#241438', '#3a2458'], '#040206', [-0.3, 0.1, 0.5, 0.8, 0.96]);
const CHINA = soft(['#8a90b4', '#b4bcd8', '#dce2f0', '#f6f8fc', '#ffffff', '#ffffff'], '#3c4468', [-0.5, -0.18, 0.16, 0.5, 0.84]), MOUTH = M6(['#3a1040', '#5a1c58', '#80306e', '#a84c84', '#d880a8', '#ffc0d8'], '#0a0612'), TEAR = M6(['#5ab0e8', '#7cc8f8', '#a4deff', '#ccf0ff', '#f0fcff', '#ffffff'], '#2a6aa0');
const RIM = soft(['#3a2c5c', '#50407a', '#6a5898', '#8674b4', '#aa9ad0', '#d4c8ee'], '#140c22', [-0.5, -0.16, 0.2, 0.56, 0.88]), BAND = M6(['#4a6ca8', '#5c84c4', '#7aa2dc', '#9cc0ee', '#c4dcf8', '#ffffff']);
const LIGHTS = ['#7cc8ff', '#ffb45a', '#fff08a', '#8af0d8']; // 水・実り・明かり・風

// 空の お皿（かたむき a・ひらたさ q）
function dish(cv, p, r, a, q, o = {}) {
  cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], r, r * q, CHINA, { rot: a, bulge: 0.5, bias: o.dark ? -0.35 : -0.06 });
  cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1], r * 0.84, r * q * 0.82, M6(o.dark ? ['#3c3a60', '#4c4a74', '#5e5c88', '#74729c', '#9290b4', '#b0aecc'] : ['#4a6ca8', '#5c84c4', '#7aa2dc', '#9cc0ee', '#c4dcf8', '#ffffff']), { rot: a, bulge: 0.1 });
  cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1], r * 0.74, r * q * 0.72, CHINA, { rot: a, bulge: -0.4, bias: o.dark ? -0.45 : -0.16 });
}
function horns(cv, H, m, droop, S, k = 1) { for (const d of [-1, 1]) lock(cv, H([d * 16, -17]), H([d * (25 + droop * 7), -34 * k + droop * 17 - S.ear * 1.4]), H([d * (27 + droop * 12) + S.sway, -50 * k + droop * 36 - S.ear * 2]), 9 * H.s, m, { ol: 'line', tip: 0.06, root: false }); }
function eyes(cv, H, S, m, o) {
  const s = H.s;
  for (const d of [-1, 1]) {
    const p = H([o.x + d * 11.4, o.y]), rx = 8.4 * s * (o.k || 1), ry = 11 * s * (o.k || 1);
    if (S.shut || o.shut) { ink(cv, curve([[p[0] - rx * 0.86, p[1]], [p[0], p[1] + ry * 0.3], [p[0] + rx * 0.86, p[1]]], 5), '#ffc848', 7 * s); continue; }
    if (S.hurt) { ink(cv, [[p[0] + d * 6 * s, p[1] - 5 * s], [p[0] - d * 5 * s, p[1]], [p[0] + d * 6 * s, p[1] + 5 * s]], '#ffc848', 7 * s); continue; }
    const id = cv.part({ ol: 'line', cast: false }), big = S.wind || S.hit || o.wide ? 1 : 0.7; cv.ell(p[0], p[1], rx, ry, EYEM, { rot: -d * 0.08 });
    const q = [p[0] + o.look[0] * 3 * s, p[1] + o.look[1] * 3.6 * s]; cv.part({ ol: 'none', cast: false }); dot(cv, q[0], q[1], rx * 0.52 * big, ry * 0.6, '#140a1c'); dot(cv, q[0], q[1] + ry * 0.28, rx * 0.32 * big, ry * 0.18, '#6a3a80'); dot(cv, q[0] - rx * 0.24, q[1] - ry * 0.3, rx * 0.26, ry * 0.23, '#ffffff'); dot(cv, q[0] + rx * 0.2, q[1] + ry * 0.24, rx * 0.13, ry * 0.11, '#ffffff');
    if (o.wet) dot(cv, q[0], p[1] + ry * 0.62, rx * 0.5, ry * 0.1, '#d8f4ff');
    if (o.lid) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly([[p[0] - rx * 1.2, p[1] - ry * 1.3], [p[0] + rx * 1.2, p[1] - ry * 1.3], [p[0] + rx * 1.2, p[1] - ry * (1 - o.lid * 2) + d * 3.4 * s * (o.sad ?? 1)], [p[0] - rx * 1.2, p[1] - ry * (1 - o.lid * 2) - d * 3.4 * s * (o.sad ?? 1)]], m, { n: [0, 0.1], bias: -0.1 }); }
    if (o.wet) { const t = [p[0] + d * rx * 0.86, p[1] + ry * 0.98]; cv.part({ ol: 'soft', cast: false }); cv.poly(shape([[t[0], t[1] - 5 * s], [t[0] + 3 * s, t[1] + 1 * s], [t[0], t[1] + 4 * s], [t[0] - 3 * s, t[1] + 1 * s]], 4), TEAR, { n: 'sphere' }); dot(cv, t[0] - 1 * s, t[1] - 0.4 * s, 0.9 * s, 1.1 * s, '#ffffff'); }
  }
}
// 手のひらを 上に むけて「ちょうだい」。5本の 丸い 指。p … 手首・d … むき・a … かたむき
function palm(cv, p, d, k, m, S, a = 0) {
  const T = at(p[0], p[1], a * d, k), F = (l) => T.all(l.map(([x, y]) => [x * d, y])), curl = S.wind * 0.22 - S.hit * 0.3 + S.breath * 0.05;
  const finger = (x, y, an, L, r) => { const b = an + curl * 0.6, t = b + 0.34 + curl, P = curve(F([[x, y], [x + Math.cos(b) * L * 0.55, y - Math.sin(b) * L * 0.55], [x + Math.cos(b) * L * 0.55 + Math.cos(t) * L * 0.5, y - Math.sin(b) * L * 0.55 - Math.sin(t) * L * 0.5]]), 5), n = P.length - 1; limb(cv, P, P.map((_, i) => mix(r, r * 0.9, i / n) * k * (i === n ? 0.92 : 1)), m); const e = P[n]; glow(cv, cv.cur)([e[0] - 0.8 * k, e[1] - 0.6 * k], 2.2 * k, 2.2 * k, '#d8ccff', 0.55); const c = P[Math.round(n * 0.5)], q = b + Math.PI / 2; cv.crease([[c[0] - Math.cos(q) * d * r * 0.7 * k, c[1] + Math.sin(q) * r * 0.7 * k], [c[0] + Math.cos(q) * d * r * 0.7 * k, c[1] - Math.sin(q) * r * 0.7 * k]], 0.5 * k, -0.3, { parts: [cv.cur] }); };
  for (const f of [[8, -9, 1.62, 17, 4], [14, -8.4, 1.16, 19, 4.2], [19, -5, 0.72, 18, 4.1], [21, 0.4, 0.26, 15, 3.7]]) finger(...f);
  cv.part({ ol: 'line', cast: true }); const id = cv.cur; cv.poly(shape(F([[-6, -5], [2, -12], [13, -13], [22, -7], [24, 1], [18, 8], [6, 9], [-5, 5]]), 5), m, { n: 'sphere' });
  { const c = F([[11, -3]])[0]; glow(cv, id)(c, 9.6 * k, 6.6 * k, '#b4a4e6', 0.6, a * d); } for (const l of [[[3, -8], [8, -2], [8, 6]], [[8, -9], [14, -5.4], [21, -5]]]) cv.crease(curve(F(l), 4), 0.55 * k, -0.34, { parts: [id] });
  finger(1, -3, 2.3, 14.4, 4.1);
}
const arm = (cv, s, h, b, m, r = [12, 6]) => { const e = [mix(s[0], h[0], 0.5) + b[0], mix(s[1], h[1], 0.5) + b[1]], P = curve([[s[0] * 0.4, s[1] - r[0] * 1.2], s, e, h], 8), n = P.length - 1; limb(cv, P, P.map((_, i) => mix(r[0], r[1], (i / n) ** 1.1) * Math.min(1, 0.4 + (i / n) * 2.4)), m, { root: true }); texture(cv, cv.cur, 'fur', 0.12, { s: 2.2 }); };

const ZS = [1, 1.14, 1.24]; // 大きさの だん
// 大きな 体。o.g … 0・1・2（大きさの だん）・o.calm
const big = (o) => (cv, S) => {
  const g = o.g || 0, calm = !!o.calm, m = calm ? MC : M, m2 = calm ? MC2 : M2, Z = calm ? 0.94 : ZS[g], W = calm ? 0.94 : [1, 1.05, 1.1][g], Q = calm ? 1 : [1, 1.05, 1.12][g], w = S.sway, w2 = S.sway2, br = S.breath, dn = S.down, bx = S.wind * 5 - S.hit * 10 + S.hurt * 5;
  const V = (x, y) => [(x * W + bx * Math.min(1, -y / 90)) * Z, (y * Q * (1 - dn * 0.3) - br * 1.5 * Math.min(1, -y / 80) - S.wind * 3 * Math.min(1, -y / 90)) * Z], A = (l) => l.map(([x, y, c]) => [...V(x, y), c]);
  // うしろに ういて いる 空の お皿（大きく なるほど 多く すいよせられる）
  const PL = calm ? [] : [[-82, -92, 12, 0.5, 0.62, 0], [86, -78, 11, -0.4, 0.5, 0.4], [-60, -138, 9, -0.7, 0.66, 0.7], [64, -134, 10, 0.6, 0.6, 0.2], [-92, -46, 8, 0.2, 0.5, 0.55], [92, -116, 8, 0.9, 0.7, 0.8]].slice(0, 2 + g * 2);
  for (const [x, y, r, a, q, p] of PL) { const f = Math.sin((S.t + p) * TAU) * 3; dish(cv, V(x, y + f), r * Z, a + w * 0.04, q, { dark: true }); }
  // けむりの すそ
  for (const [x, X, Y, r, p] of [[-56, -92, -10, 13, 0], [56, 94, -12, 13, 0.4], [-44, -80, -34, 10, 0.7], [46, 84, -40, 10, 0.2], ...(g ? [[-34, -92, -66, 11, 0.1], [36, 94, -72, 11, 0.6]] : []), ...(g > 1 ? [[-40, -78, -100, 10, 0.35], [42, 82, -106, 10, 0.85]] : [])]) { const s = Math.sin((S.t + p) * TAU) * 3; lock(cv, V(x, Y + (Y < -90 ? 26 : -6)), V(mix(x, X, 0.7), Y + 7 + s), V(X + s, Y - 12 - s), r * Z, m, { ol: 'line', tip: 0.1, root: false }); }
  // 体: 山の ように 大きい
  { const p = cv.part({ ol: 'line' }), c = V(-20, -66); cv.poly(crisp(A([[-20, -98], [-46, -92], [-62, -74], [-68, -48], [-76, -22], [-88 + w * 2, -3, 1], [-68, -12], [-56 + w * 2, 0, 1], [-38, -12], [-22 + w * 2.4, 1, 1], [-4, -11], [12 + w * 2, 0, 1], [30, -12], [46 + w * 2.4, 1, 1], [62, -12], [88 + w * 2, -4, 1], [76, -22], [68, -48], [62, -74], [46, -92], [20, -98]]), 5), m, { n: 'sphere', sph: [c[0], c[1], 98 * Z * W, 82 * Z] }); texture(cv, p, 'fur', 0.17, { s: 2.6 }); folds(cv, p, [[V(-50, -60), V(-56, -36), V(-62, -12)], [V(48, -60), V(54, -36), V(60, -12)], [V(-34, -40), V(-36, -26), V(-40, -10)], [V(36, -40), V(38, -26), V(42, -10)]], 1.4 * Z); glow(cv, p)(V(-42, -78), 22 * Z, 9 * Z, HI, 0.5, -0.7); }
  // むねの 空っぽの あな（お皿の 形）
  { const c = V(-1, -50), r = (calm ? 23 : 24 + g * 3) * Z, k = 0.94, on = (f, m0, b0, ol) => { const id = cv.part({ ol, cast: false }); cv.ell(c[0], c[1], r * f, r * f * k, m0, { bulge: b0 }); return id; };
    if (calm) { on(1.36, CHINA, 0.5, 'line'); on(1.24, BAND, 0.1, 'none'); on(1.16, CHINA, 0.3, 'none'); const id = on(1.0, CHINA, -0.45, 'soft'); glow(cv, id)(c, r * 0.95, r * 0.9, '#ffe2a0', 0.75); LIGHTS.forEach((col, i) => { const a = i * TAU / 4 + S.t * TAU / 4 + 0.6, q = [c[0] + Math.cos(a) * r * 0.48, c[1] + Math.sin(a) * r * 0.44]; cv.glaze(q[0], q[1], r * 0.36, r * 0.36, col, 1, { parts: [id] }); dot(cv, q[0], q[1], r * 0.15, r * 0.15, '#ffffff'); }); }
    else { on(1.32, RIM, 0.55, 'soft'); on(1.2, m2, 0.1, 'none'); on(1.13, RIM, 0.3, 'none'); const id = on(1, HOLE, -0.7, 'line'); for (const [f, al] of [[0.8, 0.26], [0.56, 0.3], [0.32, 0.36]]) cv.glaze(c[0] + w * 0.8, c[1] + r * 0.05, r * f, r * f * k, f < 0.4 ? '#000000' : '#6a48a8', al, { parts: [id] }); } }
  const sL = V(-54, -78), sR = V(54, -78);
  // 長い うで: 手のひらを 上に（しずまると、あなの 光を そっと 両手で かこむ）
  if (calm) for (const d of [-1, 1]) { const h = V(d * 24, -31 + br); arm(cv, d < 0 ? sL : sR, h, [d * 27 * Z, 14 * Z], m, [11 * Z, 5.4 * Z]); palm(cv, h, -d, 0.62 * Z, m2, S, 0.1); }
  else for (const d of [-1, 1]) { const up = S.wind * 26 + S.hit * (d < 0 ? 18 : 6), h = V(d * (58 + g * 3) - S.hit * (d < 0 ? 14 - g * 5 : -4), -18 - up + (d < 0 ? w : w2)); arm(cv, d < 0 ? sL : sR, h, [d * 26 * Z, 6 * Z], m, [12.5 * Z, 6.6 * Z]); palm(cv, h, d, (0.98 + g * 0.04) * Z, m2, S, -0.1 - S.wind * 0.3); }
  // 頭: 前かがみ
  const hd = V(-4, calm ? -106 : -108), H = at(hd[0], hd[1] + dn * 12, w * 0.02 + S.wind * 0.07 - S.hit * 0.1 + S.hurt * 0.1 + dn * 0.16 + (calm ? 0.08 : 0), Z * (calm ? 0.98 : 1));
  horns(cv, H, m, calm ? 0.45 : 0, S, 0.94);
  { const p = cv.part({ ol: 'line', cast: true }), c = H([-10, -11]); cv.poly(shape(H.all([[0, -28], [20, -24], [31, -8], [30, 11], [17, 25], [0, 28], [-17, 25], [-30, 11], [-31, -8], [-20, -24]]), 6), m, { n: 'sphere', sph: [c[0], c[1], 40 * Z, 38 * Z] }); texture(cv, p, 'fur', 0.12, { s: 2.4 }); glow(cv, p)(H([-15, -18]), 11 * Z, 5 * Z, HI, 0.5, -0.5); }
  eyes(cv, H, S, m, calm ? { x: -1, y: 0, look: [0, 0.5], lid: 0.3, k: 0.98, sad: 0.6 } : { x: -1, y: -1, look: [-0.2, g ? 0.1 : 0.4], lid: S.wind || S.hit ? 0 : [0.2, 0.1, 0.04][g], k: 1 + g * 0.07, wide: g > 0, wet: g > 0 });
  // 口: 言えない → 大きく なるほど 泣き声
  if (calm) ink(cv, curve(H.all([[-7, 16.6], [-1, 19], [5, 16.6]]), 5), '#c4b0e4', 6 * Z);
  else if (g || S.open > 0.25 || S.hit) { const q = 0.8 + g * 0.22 + S.hit * 0.4 + S.open * 0.2; cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-9, 15], [-1, 12.6], [7, 15], [6, 15 + 7 * q], [-1, 15 + 9 * q], [-8, 15 + 7 * q]]), 4), MOUTH, { n: [0, 0.1] }); const id = cv.cur; cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(...H([-1, 16 + 9 * q]), 5 * Z, 4 * q * Z, M6(['#a84c84', '#c06498', '#d880a8', '#ec9cbc', '#ffc0d8', '#ffffff'])); }
  else ink(cv, curve(H.all([[-9, 19], [-1, 15], [7, 19]]), 5), '#a88cd0', 6 * Z);
  if (calm) for (const [x, y, r] of [[-78, -5, 11], [-77, -9, 11], [-79, -13, 10.4]]) dish(cv, V(x, y), r * Z, 0, 0.32);
};
const bigFx = (o) => (g, S) => {
  const n = o.g || 0, Z = o.calm ? 0.94 : ZS[n], Q = o.calm ? 1 : [1, 1.05, 1.12][n], bx = S.wind * 5 - S.hit * 10;
  if (!S.shut && !S.hurt && !S.down) for (const d of [-1, 1]) g.ell((-5 + d * 11.4 + bx) * Z, (-109 * Q - S.breath * 1.5 - S.wind * 3) * Z, 17 * Z, 18 * Z, '#ffb838', o.calm ? 0.14 : 0.2 + n * 0.04, true);
  const L = [[-84, -28, 0], [86, -34, 0.3], [-72, -76, 0.6], [74, -90, 0.8], [-40, -146, 0.45], [44, -142, 0.15], [-20, -20, 0.7], [30, -26, 0.25]];
  for (const [x, y, p] of L) { const q = (S.t + p) % 1, X = (x + Math.sin(q * 6) * 4) * Z, Y = (y - q * 20) * Z; if (o.calm) { g.ell(X, Y, 2.6, 2.6, LIGHTS[(p * 20 | 0) % 4], 0.9 * Math.sin(q * Math.PI)); g.ell(X, Y, 1.1, 1.1, '#ffffff', Math.sin(q * Math.PI)); } else { g.ell(X, Y, 5 * (1 - q * 0.5) * Z, 5 * (1 - q * 0.5) * Z, '#5a3a80', 0.6 * Math.sin(q * Math.PI), true); } }
  // すいこむ すじ（あなへ）
  if (!o.calm) { const c = [-1 + bx * 0.5, -50]; for (let i = 0; i < 9 + n * 5; i++) { const q = 1 - ((S.t + i * 0.37) % 1), a = i * 2.4 + 0.5 + q * 1.3, r = 26 + q * 60, k = 1.1 + q * 1.5; if (Math.sin(a) * r < -34) continue; g.ell((c[0] + Math.cos(a) * r) * Z, (c[1] * Q + Math.sin(a) * r * 0.8) * Z, k * Z, k * Z, i % 3 ? '#c8b0ff' : '#ffffff', 0.75 * Math.sin(q * Math.PI)); } if (S.hit) g.star(-88 * Z, -50 * Z, 13, '#f0e0ff'); }
  else g.ell(-1 * Z, -50 * Z, 46 * Z, 42 * Z, '#ffe8a8', 0.2 + S.breath * 0.04, true);
};
// 小さな 影: ひざを かかえて すわって いる
const small = (cv, S) => {
  const w = S.sway, br = S.breath, dn = S.down, sob = Math.max(0, Math.sin(S.t * TAU * 2)) * 0.7, bx = S.hurt * 4 - S.hit * 3 + S.wind * 2, Z = 1.44, V = (x, y) => [(x + bx * Math.min(1, -y / 40)) * Z, (y - (br * 0.8 + sob * 0.5) * Math.min(1, -y / 34) + dn * 4) * Z], A = (l) => l.map(([x, y, c]) => [...V(x, y), c]);
  // しっぽの ような すそ
  lock(cv, V(18, -6), V(34, -1), V(41 + w, -11), 5.4 * Z, MS, { ol: 'line', tip: 0.12, root: false }); lock(cv, V(-16, -5), V(-29, -1), V(-34 + w, -8), 4.6 * Z, MS, { ol: 'line', tip: 0.12, root: false });
  // せなか
  { const p = cv.part({ ol: 'line' }), c = V(-6, -24); cv.poly(crisp(A([[-9, -42], [-20, -33], [-26, -17], [-29 + w * 0.6, -1, 1], [-17, -4], [-7 + w * 0.6, 0, 1], [6, -4], [17 + w * 0.6, 0, 1], [30, -1, 1], [27, -17], [20, -33], [9, -42]]), 5), MS, { n: 'sphere', sph: [c[0], c[1], 34 * Z, 30 * Z] }); texture(cv, p, 'fur', 0.12, { s: 2 }); }
  // 頭（ひざの むこうから 目だけ のぞく）
  const hd = V(0, -45), H = at(hd[0], hd[1], w * 0.02 + S.hurt * 0.08 + 0.03, 0.74 * Z); horns(cv, H, MS, 0.62, S, 0.74);
  { const p = cv.part({ ol: 'line', cast: true }), c = H([-10, -12]); cv.poly(shape(H.all([[0, -27], [20, -24], [31, -8], [31, 9], [19, 23], [0, 26], [-19, 23], [-31, 9], [-31, -8], [-20, -24]]), 6), MS, { n: 'sphere', sph: [c[0], c[1], 40 * Z * 0.74, 38 * Z * 0.74] }); texture(cv, p, 'fur', 0.12, { s: 2 }); glow(cv, p)(H([-14, -17]), 9 * Z, 4 * Z, '#c8b8ff', 0.4, -0.5); }
  eyes(cv, H, S, MS, { x: 0, y: 1, look: [0, 0.2], lid: 0.16, k: 0.98, sad: 1.1 });
  for (const d of [-1, 1]) cv.glaze(...H([d * 20, 12]), 5 * Z, 2.8 * Z, '#ff9ab0', 0.55);
  // ひざと 足
  for (const d of [-1, 1]) { ball(cv, V(d * 10.4, -3.6), 7.6 * Z, 4 * Z, MS2); const P = curve([V(d * 11, -6), V(d * 12, -16), V(d * 9.6, -25)], 6); limb(cv, P, P.map((_, i) => mix(5.6, 7.8, i / (P.length - 1)) * Z), MS); texture(cv, cv.cur, 'fur', 0.12, { s: 2 }); glow(cv, cv.cur)(V(d * 9.6 - 2.4, -28), 4 * Z, 2.6 * Z, '#c8b8ff', 0.4); }
  // ひざを だく うで
  for (const d of [1, -1]) { const y = d > 0 ? -12.6 : -15.4, P = curve([V(d * 22, -30), V(d * 26.6, -17), V(d * 14, y), V(-d * 3, y)], 7); limb(cv, P, P.map((_, i) => mix(4.8, 3.9, i / (P.length - 1)) * Z), MS, { root: true }); texture(cv, cv.cur, 'fur', 0.12, { s: 2 }); ball(cv, V(-d * 4.4, y), 4.5 * Z, 4 * Z, MS2, { cast: false }); }
  // となりに 空の お皿 1まい
  dish(cv, V(-46, -4), 13 * Z, 0, 0.34);
};
const smallFx = (g, S) => {
  g.ell(0, -30, 54, 46, '#ffe4b0', 0.16 + S.breath * 0.05, true); g.ell(0, -1, 52, 5, '#ffe4b0', 0.16, true);
  LIGHTS.forEach((c, i) => { const q = (S.t + i / 4) % 1, a = (i - 1.5) * 26; g.ell(a + Math.sin(q * 6 + i) * 4, -30 - q * 58, 2.4, 2.4, c, 0.95 * Math.sin(q * Math.PI)); g.ell(a + Math.sin(q * 6 + i) * 4, -30 - q * 58, 1, 1, '#ffffff', Math.sin(q * Math.PI)); });
};
const K = 0.72, fit = (paint, over, w, kind) => ({ size: [128, 116], u: 2 * K, pad: [14, 4], kind, paint: scaled(K, feet(paint)), under: scaledFx(K, (g) => g.ell(0, 0.3, w, 3.6, '#0c0818', 0.42, true)), over: scaledFx(K, over) });
export const C14D_BOSS = {
  c14d_big: fit(big({}), bigFx({}), 78, 'cast'),
  'c14d_big~grow1': fit(big({ g: 1 }), bigFx({ g: 1 }), 90, 'cast'),
  'c14d_big~grow2': fit(big({ g: 2 }), bigFx({ g: 2 }), 104, 'cast'),
  'c14d_big~calm': fit(big({ calm: 1 }), bigFx({ calm: 1 }), 74, 'cast'),
  'c14d_big~small': fit(small, smallFx, 36, 'cast'),
};
