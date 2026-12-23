// こまかい 魔物 D3 その10: こぶしキノコ・もりもりキノコ・ふわりん・こあくま・ばけばこ・ぬすみばこ
import { M6, tone, shape, at, curve, mirror, lock, eye, ink, dot, ouch, blush, claw, tongue, mix, batWing } from './mon-fine-kit.js';
import { gold, soft, crisp, glow, maw, eyes, star } from './mon-fine-d3.js';
import { stand, hover } from './mon-fine-d1-kit.js';
import { fist, cap, mushFace, spots, EVEN } from './mon-fine-evo2.js';

const TH5 = [-0.4, -0.08, 0.28, 0.72, 0.95];
// ───────────── キノコ ─────────────
// こぶしキノコ・もりもりキノコの 共通: o … cap・stem・foot・spot の 色、k（こぶの 大きさ）、w・h（かさ）、fr（こぶしの 大きさ）
function mush(cv, S, o) {
  const U = stand(S, 50, { fwd: 5, b: 1, low: 4.6, sq: 0.3 }), sw = S.wind, ht = S.hit, dn = S.down;
  const hand = (d) => { const b = o.hand || [23, -27], up = S.breath * 1.1 * d + sw * (d > 0 ? 9 : 2) - dn * 12 - S.hurt * 3; return d > 0 ? U(mix(b[0] + sw * 2, -10, ht), mix(b[1] - up, b[1] + 8, ht)) : U(-b[0] + ht * 2, b[1] - up + 1.6); };
  const arm = (d) => { const s = U(d * (o.sw - 1.4), -22), h = hand(d), e = [mix(s[0], h[0], 0.5), mix(s[1], h[1], 0.5) + 2.6]; cv.part({ ol: 'line' }); cv.stroke(curve([s, e, h], 5), o.arm, o.stem); if (o.bulge) { cv.part({ ol: 'soft', cast: false }); cv.ell(mix(s[0], h[0], 0.42), mix(s[1], h[1], 0.42) + 0.4, o.arm * 1.5, o.arm * 1.3, o.stem); } fist(cv, h, o.fr * (d > 0 ? 1 + ht * 0.3 : 1), d * 0.16 * (d > 0 && ht ? -1 : 1), d, null, { m: o.stem }); };
  if (!ht) arm(1); arm(-1);
  for (const d of [-1, 1]) { const x = d * (5.2 + dn * 3 + sw * 0.6) * o.kf, r = o.kf; cv.part({ ol: 'line' }); cv.poly(shape([[x - 5.2 * r, -1.2], [x - 4.4 * r, -4.4 * r], [x, -6 * r], [x + 4.4 * r, -4.4 * r], [x + 5.2 * r, -1.2], [x + 3.4 * r, 0], [x - 3.4 * r, 0]], 4), o.foot, { n: 'sphere' }); }
  const id = cv.part({ ol: 'line', cast: true }), c = U(-2, -18), W = o.sw; cv.poly(shape(mirror([[0, -37], [W - 0.6, -36], [W, -24], [W + 0.8, -12], [W - 1, -4.8], [0, -3.6]]).map((p) => U(...p)), 4), o.stem, { n: 'sphere', sph: [c[0], c[1], W * 1.4, 19] }); for (const [x, y] of [[-W * 0.7, -8.4], [W * 0.7, -8.4], [0, -6.6]]) cv.crease([U(x, y - 1.4), U(x * 1.04, y + 1.6)], 0.36, -0.22, { parts: [id] });
  const H = at(...U(0, -33), S.sway * 0.02 + S.hurt * 0.12 - ht * 0.08 + sw * 0.07, 1);
  mushFace(cv, S, H, o.face);
  const k = cap(cv, H, o.w, o.h - sw * 1.2 + S.breath * 0.4, o.cap, { gill: 5, top: o.top });
  spots(cv, H, k, o.spots, o.spot);
  o.more?.(cv, H, U, S, k);
  if (ht) arm(1);
}
const CAPR = M6(['#6e1220', '#9c1e2a', '#c63236', '#e04848', '#f67a68', '#ffcfba'], '#400a18', TH5), CREAM = M6(['#a07c5c', '#c8a47c', '#e8cca0', '#f8e6c4', '#fff6e2', '#ffffff'], '#5c4030', [-0.46, -0.12, 0.22, 0.66, 0.94]), DOTW = M6(['#c4b0a4', '#dccec0', '#f2e8dc', '#fffaf2', '#ffffff', '#ffffff'], '#7a4a40'), FOOT = M6(['#5a4636', '#7c644c', '#a08868', '#bca688', '#d8c8ac', '#f4ead4'], '#362820');
// ───── こぶしキノコ: げんこつキノコの 小さい ころ。かさは まだ まるく、こぶが 少しだけ。いっちょまえに こぶしを かまえる
const BUDS = [[-1, -0.02], [-1.02, -0.32], [-0.92, -0.6], [-0.7, -0.82], [-0.46, -0.9], [-0.22, -1.02], [0, -0.98], [0.22, -1.02], [0.46, -0.9], [0.7, -0.82], [0.92, -0.6], [1.02, -0.32], [1, -0.02], [0.62, 0.12], [0, 0.17], [-0.62, 0.12]];
const kobushi = (cv, S) => mush(cv, S, { cap: CAPR, stem: CREAM, foot: FOOT, spot: DOTW, top: BUDS, w: 26.8, h: 24, sw: 9, arm: 2.7, fr: 6.3, kf: 1, face: { x: 4.4, y: 9, w: 3.3, h: 4, my: 7.2, mw: 2.6, bt: [0.55, 0.7, 0.3] }, spots: [[-12.4, -14.6, 5, 3.6, -0.3], [6.4, -20, 4.2, 2.5, 0.14], [16.4, -9.4, 3.6, 3.4, -0.3], [-22, -5.6, 1.8, 2.4, 0.2]] });
const kobushiFx = (g, S) => { if (S.hit > 0.5) { for (let i = 0; i < 6; i++) { const a = 2.2 + i * 0.42; g.line([[-12 + Math.cos(a) * 9, -19 + Math.sin(a) * 9], [-12 + Math.cos(a) * 14, -19 + Math.sin(a) * 14]], i % 2 ? '#ffffff' : '#ffe08a', 0.9, 2); } } for (const [x, p] of [[-20, 0.1], [22, 0.6]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6) * 2, -34 + q * 20, 0.9, 0.9, '#fff0c8', 0.7 * Math.sin(q * 3.14)); } };
// ───── もりもりキノコ: 洞窟で もりもり 育った。うでも もりもり、かさにも 子どもの キノコが 生えて、こなが まう
const CAPP = M6(['#3e1636', '#64284e', '#8a3c6c', '#a24e84', '#c47ca6', '#f0c4dc'], '#260a22', TH5), MAUVE = M6(['#6c4464', '#926486', '#b688a8', '#d0a4c0', '#eacade', '#fff0fa'], '#3c2238', [-0.46, -0.12, 0.22, 0.66, 0.94]), DOTG = M6(['#8a8290', '#aaa2ae', '#c8c0cc', '#dcd6e0', '#f2eef4', '#ffffff'], '#4a3a4c'), FOOTP = M6(['#4a2e44', '#66445e', '#86607c', '#a27c98', '#c4a0ba', '#ead0e2'], '#2a1826');
function morimori(cv, S) {
  cv.zoom(1.36, 0, 0); mush(cv, S, { cap: CAPP, stem: MAUVE, foot: FOOTP, spot: DOTG, top: EVEN, w: 27.6, h: 26, sw: 9.6, arm: 3.4, bulge: true, fr: 6.9, kf: 1.1, hand: [23.4, -25], face: { x: 4.6, y: 9.2, w: 3.3, h: 4, my: 7.2, mw: 2.6, bt: [1.3, 1.3, 0.5], bm: M6(['#4a1a3c', '#5a2448', '#6c3056', '#7e3e66', '#925078', '#a8668c']) }, spots: [[-14, -14, 5, 3.8, -0.3], [4.4, -21, 4.4, 2.5, 0.1], [17, -9.6, 3.6, 3.6, -0.3], [-2.4, -7.6, 2.6, 1.8, 0]],
    more: (cv, H, U, S) => { for (const [x, y, a, k] of [[-21.6, -16.4, -0.7, 1], [15.4, -21.6, 0.5, 1.1], [23, -13, 0.95, 0.8]]) { const T = at(...H([x, y]), a + H.rot + S.sway * 0.05, k); cv.part({ ol: 'line', cast: true }); cv.stroke(T.all([[0, 1.6], [0, -4.6]]), [1.9 * k, 1.5 * k], MAUVE); const i = cv.part({ ol: 'line', cast: true }); cv.poly(crisp(T.all([[-5.4, -4], [-4.6, -7.6], [0, -10], [4.6, -7.6], [5.4, -4], [0, -3]]).map((p, i) => (i === 0 || i === 4 ? [...p, 1] : p)), 4), CAPP, { n: 'sphere' }); cv.part({ ol: 'none', clip: i, cast: false }); cv.ell(...T([-1.4, -7.2]), 1.3 * k, 0.9 * k, DOTG); } } });
}
const sporeFx = (g, S) => { for (const [x, y, p, r] of [[-34, -56, 0, 1.4], [30, -62, 0.3, 1.2], [-12, -78, 0.55, 1.1], [38, -36, 0.75, 1.4], [-40, -30, 0.9, 1.1]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6.28) * 3, y + q * 18, r * 1.8, r * 1.8, '#e8b8f0', 0.3 * Math.sin(q * 3.14), true); g.ell(x + Math.sin(q * 6.28) * 3, y + q * 18, r * 0.7, r * 0.7, '#fff0ff', 0.95 * Math.sin(q * 3.14)); } if (S.hit) for (let i = 0; i < 14; i++) g.ell(-34 + i * 5 + (i % 3) * 2, -36 - ((i * 17) % 30), 3 + (i % 3), 2.6 + (i % 2), i % 2 ? '#d8a0e0' : '#f0d0f8', 0.4, true); };

// ───── ふわりん: 空色の まるい かさの くらげ。5本の あしを ふわふわ。いやしの 光が またたく
const JEL = soft(['#2f86c0', '#489fd8', '#68b8ee', '#90d2ff', '#c2ebff', '#f6feff'], '#174e80', [-0.6, -0.26, 0.12, 0.6, 0.94]), JELL = M6(['#2c7cb4', '#3f98ce', '#5ab4e4', '#84ccf4', '#bce8ff', '#f0fcff'], '#174e80');
function fuwari(cv, S) {
  const U = hover(S, { b: 2, dive: 4, fwd: 4, drop: 8 }), dn = S.down, q = S.raise, sq = 1 + S.breath * 0.03 - S.wind * 0.08 + S.hit * 0.05, w = S.sway, w2 = S.sway2;
  // あし（うしろ 2本 → まえ 3本）
  for (const i of [1, 3, 0, 2, 4]) { const x = -16.8 + i * 8.4, d = i % 2 ? 1 : -1, z = (i % 2 ? w : w2) * 3 * d, L = dn ? 0.62 : 1, e = q * d * 2; const pt = (a, b) => { const p = U(a, 0); return [p[0], Math.min(-2.4, U(0, b)[1])]; }; const P = curve([U(x * 0.86, -40), pt(x + d * 3.6 + z * 0.6 + e, -40 + 13 * L), pt(x - d * 3.4 - z * 0.5, -40 + 23 * L), pt(x + d * 1.4 + z + (x > 0 ? 2 : -2) * (i === 2 ? 0 : 1), -40 + 34.4 * L)], 6), n = P.length - 1, id = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, j) => 2.9 - (j / n) * 1.2), JELL, { bias: i % 2 ? -0.12 : 0.02 }); cv.crease(P.slice(2, -2).map(([a, b]) => [a - 0.7, b]), 0.4, 0.34, { parts: [id] }); const t = P[n]; cv.part({ ol: 'soft', cast: false }); cv.ell(t[0], t[1], 1.9, 1.9, JELL, { bias: 0.1 }); }
  // かさ
  const id = cv.part({ ol: 'line', cast: true }), c = U(-2, -53), R = 25.6; const B = (x, y) => { const p = U(x, -52 + (y + 52) * sq); return p; };
  const rim = []; for (let i = 0; i <= 10; i++) { const u = 1 - i / 5, k = i % 2; rim.push(B(u * 22.6, -36.6 + (1 - u * u) * 3.4 + (k ? 1.8 : -0.6) + w * 0.4 * (k ? 1 : -1))); }
  cv.poly(shape([B(-24.6, -46), B(-24, -57), B(-17.4, -67.4), B(-8, -72.4), B(0, -73.4), B(8, -72.4), B(17.4, -67.4), B(24, -57), B(24.6, -46), ...rim], 4), JEL, { n: 'sphere', sph: [c[0], c[1], R * 1.04, 21] });
  const G = glow(cv, id); for (const [k, a] of [[1, 0.12], [0.7, 0.16], [0.42, 0.2]]) G(B(4, -42), 19 * k, 6 * k, '#d8fbff', a); G(B(-3, -56), 17, 11, '#3a8ed0', 0.1);
  G(B(-12.4, -64), 6.2, 3, '#ffffff', 0.55, -0.5); G(B(-12.6, -64.2), 5, 2.2, '#ffffff', 0.85, -0.5); G(B(-19, -56), 1.6, 2.7, '#ffffff', 0.8, 0.3); for (const [x, y, r] of [[15.4, -63, 1.4], [18.6, -58, 0.9], [10.8, -67.6, 0.8]]) G(B(x, y), r, r, '#f0ffff', 0.9);
  const ed = curve([B(-23, -42), B(-12, -39.4), B(0, -38.6), B(12, -39.4), B(23, -42)], 5); cv.crease(ed, 0.7, -0.2, { parts: [id] }); cv.crease(ed.map(([x, y]) => [x, y + 1.1]), 0.6, 0.26, { parts: [id] });
  // 顔（ぷるりんと おなじ くりくりの 目）
  for (const d of [-1, 1]) {
    const p = B(d * 7.6, -52.4); if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], 3.2, d, '#101a3e', 3); } else if (S.shut) ink(cv, curve([[p[0] - 3.8, p[1]], [p[0], p[1] + 2.2], [p[0] + 3.8, p[1]]], 6), '#101a3e', 3); else {
      cv.part({ ol: 'none', cast: false }); cv.free = true; dot(cv, p[0], p[1], 4.9, 5.9, '#174e80'); dot(cv, p[0], p[1], 4.4, 5.4, '#ffffff'); const e = [p[0] - d * 0.3, p[1] + 0.2]; dot(cv, e[0], e[1], 3.5, 4.8, '#101a3e'); dot(cv, e[0], e[1] + 1.9, 2.8, 2.6, '#1e58b0'); dot(cv, e[0], e[1] + 2.7, 2.2, 1.6, '#3fa4f0'); dot(cv, e[0], e[1] + 3.4, 1.4, 0.8, '#a0ecff'); dot(cv, e[0], e[1] - 0.2, 1.4, 1.9, '#101a3e'); dot(cv, e[0] - 1.1, e[1] - 2, 1.4, 1.5, '#ffffff'); dot(cv, e[0] + 1.4, e[1] + 1.4, 0.7, 0.7, '#ffffff'); cv.free = false; }
    blush(cv, ...B(d * 14.6, -46.4), 3.2, 1.9, '#ff86b0', 0.6);
  }
  { const p = B(0, -45.6), k = S.open; const m = cv.part({ ol: 'line', cast: false }), h = 3.2 + k * 2.2, W = 3 + k * 0.6; cv.poly(shape([[p[0] - W, p[1] - 1.4], [p[0], p[1] - 0.8], [p[0] + W, p[1] - 1.4], [p[0] + W * 0.74, p[1] + h * 0.4], [p[0], p[1] + h - 1], [p[0] - W * 0.74, p[1] + h * 0.4]], 4), M6(['#c04868', '#e06a84', '#ff8aa0', '#ffa4b4', '#ffccd4', '#ffffff'], '#8a2a4c'), { n: [0.05, 0.05] }); void m; }
}
const healFx = (g, S) => { g.ell(0, 0.4, 14 - S.breath, 2, '#12304e', 0.24, true); const a = '#7dffb0'; for (const [x, y, p, r] of [[-25, -70, 0, 4], [26, -66, 0.5, 3.6], [30, -34, 0.25, 2.2], [-29, -36, 0.75, 2.2]]) { const k = Math.sin(((S.t + p) % 1) * Math.PI); g.star(x, y, r * (0.3 + 0.8 * k), a, 0.95, '#f0fff6'); g.ell(x, y, r * 1.2 * k, r * 1.2 * k, a, 0.2, true); } if (S.raise > 0.5) for (let i = 0; i < 10; i++) { const t = i * 0.628 + 0.2; g.star(Math.cos(t) * 27, -52 + Math.sin(t) * 23, 2.6 * S.raise, i % 2 ? a : '#d8ffe8', 0.95); } };

// ───── こあくま: むらさきの まるい 頭・金の 角・赤い 目と 1本きば。三つまたの やりで つつく
const IMP = soft(['#331a66', '#4a2a88', '#6238aa', '#7848c6', '#a47cea', '#e4d2ff'], '#1e0e42'), IMPL = M6(['#6a4ab0', '#8460cc', '#9c7ae0', '#b496f0', '#d8c4ff', '#ffffff'], '#3a2470'), WEBP = M6(['#240f48', '#361a64', '#4c2888', '#6238a8', '#8a62cc', '#c0a0f0'], '#160830'), STEEL = tone('silver');
function koakuma(cv, S) {
  const U = stand(S, 44, { fwd: 5, b: 1.2, low: 4, sq: 0.26 }), dn = S.down, sw = S.wind, ht = S.hit, f = S.flap * 3.4 - sw * 3 + ht * 3 + dn * 6;
  for (const d of [-1, 1]) { const V = (x, y, k) => { const p = U(d * x, y); return [p[0], p[1] + f * k]; }; batWing(cv, V(7, -26, 0), V(18, -39, 0.5), V(26, -48, 1), [V(34, -47, 1.3), V(30, -30, 0.9), V(20, -23, 0.5)], { web: WEBP, bone: IMP, end: V(9, -20, 0), claw, cs: d, dip: 0.3 }); }
  // しっぽ（やじるし）
  { const w = S.sway * 1.6, P = curve([U(6, -9), U(17, -4.6), U(26, -9), U(27 + w * 0.5, -17), U(23 + w, -22)], 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.9 - (i / n) * 0.7), IMP); const e = P[n], T = at(e[0], e[1], Math.atan2(e[1] - P[n - 2][1], e[0] - P[n - 2][0]) + 1.571); cv.part({ ol: 'line' }); cv.poly(crisp(T.all([[0, -7], [4.6, 1], [0, -0.6], [-4.6, 1]]).map((p, i) => (i === 2 ? p : [...p, 1])), 3), IMP, { n: 'sphere' }); }
  // やり: がめんの 左の 手
  const h = ht ? U(-15, -20) : U(-21.6 + sw * 7, -19 - sw * 3 + dn * 5 + S.breath * 0.4), ra = ht ? -0.72 : sw ? 0.24 : -0.02 + dn * 0.16, spear = () => { const T = at(h[0], h[1], ra); cv.part({ ol: 'line' }); cv.stroke(T.all([[0, dn ? 8 : ht ? 10 : S.hurt ? 14.6 : 17.6], [0, -26]]), 1.3, tone('steel'), { lw: 0.9 }); cv.part({ ol: 'line' }); cv.stroke(curve(T.all([[-5.4, -34], [-5.4, -29.4], [-3.6, -26.4], [0, -25.6], [3.6, -26.4], [5.4, -29.4], [5.4, -34]]), 4), 1.25, STEEL); cv.part({ ol: 'line' }); cv.stroke(T.all([[0, -25.6], [0, -34]]), 1.3, STEEL); for (const [x, y] of [[-5.4, -34], [0, -34.6], [5.4, -34]]) { cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[x - 2, y + 1.6], [x, y - 4.4], [x + 2, y + 1.6]]), STEEL, { n: 'bevel', bw: 0.9 }); } cv.part({ ol: 'line', cast: true }); cv.ell(...T([0, -25.4]), 2.1, 1.9, gold); };
  if (!ht) spear();
  // 足・体
  for (const d of [-1, 1]) { const x = d * (6.6 + dn * 3) - (d < 0 ? ht * 3 : 0), id = cv.part({ ol: 'line' }); cv.poly(shape([[x - 5.4, -0.6], [x - 4.6, -4], [x, -6.4], [x + 4.6, -4], [x + 5.4, -0.6]], 3), IMP, { n: 'sphere' }); for (const k of [-1.8, 1.8]) cv.crease([[x + k, -3], [x + k * 1.1, -0.4]], 0.34, -0.4, { parts: [id] }); }
  const b = cv.part({ ol: 'line' }), bc = U(-1, -13); cv.poly(shape(mirror([[0, -23], [7, -21.6], [10.6, -14], [9, -6.6], [0, -4]]).map((p) => U(...p)), 4), IMP, { n: 'sphere', sph: [bc[0], bc[1], 12, 11] }); cv.part({ ol: 'none', clip: b, cast: false }); cv.ell(...U(0, -11.6), 5.8, 6, IMPL, { bulge: 0.8 }); cv.crease([U(-0.7, -8.6), U(0.7, -8.6)], 0.5, -0.4, { parts: [cv.cur] });
  // うで
  { const s = U(8, -19), e = U(15 + S.breath * 0.4, -14 - sw * 4), g = U(12.6 + sw * 3 - ht * 1, -10.4 - sw * 10 - ht * 3); cv.part({ ol: 'line' }); cv.stroke(curve([s, e, g], 5), 2.3, IMP); cv.part({ ol: 'line' }); cv.ell(g[0], g[1], 3, 2.8, IMP); }
  if (ht) spear(); { const s = U(-8, -19); cv.part({ ol: 'line' }); cv.stroke(curve([s, [mix(s[0], h[0], 0.5), mix(s[1], h[1], 0.5) + 2.4], h], 5), 2.3, IMP); const i = cv.part({ ol: 'line' }); cv.ell(h[0], h[1], 3.1, 3, IMP); for (const k of [-0.9, 0.8]) cv.crease([[h[0] - 2.6, h[1] + k], [h[0] + 2.2, h[1] + k]], 0.34, -0.36, { parts: [i] }); }
  // 頭・角
  const H = at(...U(0, -33), S.sway * 0.03 + S.hurt * 0.13 - ht * 0.09 + sw * 0.05, 1);
  for (const d of [-1, 1]) { const P = curve(H.all([[d * 8.6, -8], [d * 12.4, -13], [d * 15, -19.4], [d * 15.4, -24]]), 5), n = P.length - 1, id = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 3.3 * (1 - (i / n) ** 1.2 * 0.86)), gold); for (const i of [4, 7, 10]) cv.crease([[P[i][0] - 2.6, P[i][1] - 0.4], [P[i][0] + 2.6, P[i][1] + 0.6]], 0.4, -0.34, { parts: [id] }); }
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) - S.hurt * 3 - dn * 3; cv.part({ ol: 'line' }); cv.poly(crisp(H.all([[d * 13, -4.6], [d * 19.6, -7.4 - e], [d * 15.6, 1.4], [d * 12.6, 3]]).map((p, i) => (i === 1 ? [...p, 1] : p)), 3), IMP, { n: 'sphere' }); }
  const hd = cv.part({ ol: 'line' }), hc = H([-1.6, -1.6]); cv.poly(shape(H.all(mirror([[0, -13], [8.4, -11.4], [15, -4], [15.4, 3], [10.4, 10], [0, 12.6]])), 5), IMP, { n: 'sphere', sph: [hc[0], hc[1], 17.6, 15] }); glow(cv, hd)(H([-6.4, -8]), 4, 1.9, '#ffffff', 0.55, -0.5);
  lock(cv, H([0, -12]), H([1.6, -16]), H([5 + S.sway, -18.6]), 1.7, IMP, { ol: 'line', tip: 0.2, root: true });
  eyes(cv, S, H, 6, -0.4, 7.4, 8, { iris: ['#7a1018', '#e83a30', '#ff9a70'], lid: 0.16, tilt: 0.26, pr: 0.42, ir: 0.86, rim: '#1a0c34', white: '#ffffff' });
  for (const d of [-1, 1]) { if (!S.hurt) ink(cv, curve(H.all([[d * 1.8, -3.6], [d * 5.4, -6], [d * 11, -7]]), 4), '#1a0c34', 5); blush(cv, ...H([d * 11, 4.4]), 2.4, 1.4, '#ff70b0', 0.5); }
  if (S.open > 0.25) maw(cv, H, 0, 5, 4.6, 3.6 + S.open * 1.4, { fang: 1 }); else { ink(cv, curve(H.all([[-4.8, 5], [-1, 7.4], [2.6, 7], [5.4, 4.4]]), 5), '#1a0c34', 3); const p = H([-2.6, 6.4]); cv.part({ ol: 'line', cast: false }); cv.poly([[p[0] - 1.3, p[1] - 0.2], [p[0] + 1.3, p[1] + 0.4], [p[0], p[1] + 3.4]], claw, { n: [-0.3, -0.35] }); }
}
const impFx = (g, S) => { if (S.hit > 0.5) for (const [x, y, r] of [[-38, -46, 5], [-33, -53, 2.6], [-43, -39, 2.4]]) g.star(x, y, r, '#fff2b0'); };

// ───────────── 宝箱の 魔物 ─────────────
//   ひとくい箱（mon-fine-misc.js）の 弟分: ふたの 口・ずらりと ならんだ きば・くらやみの 目・金具の つめ
const TOOTH = M6(['#8c7a68', '#bcaa8c', '#e4d6b4', '#f8f0d8', '#ffffff', '#ffffff'], '#3e2c30'), DARKW = M6(['#1e0c10', '#2c1218', '#3c1a20', '#50242a', '#683038', '#884450'], '#120608');
function chest(cv, S, o) {
  const dn = S.down, op = dn ? 0.16 : 0.62 + S.breath * 0.08 + S.open * 0.8 - S.wind * 0.42, by = S.wind * 2.2 - S.hit * 3.4 + S.hurt * 1 + dn * 1, lx = S.hurt * 2.4 - S.hit * 1, gap = 14 * op, t = -S.hit * 0.06 + S.hurt * 0.09 + S.sway * 0.012, w = o.w;
  const D = (x, y) => [x + lx, Math.min(-0.4, y + by)], T = at(lx, -35 + by - gap, t, 1), m = o.m, g = o.trim;
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([[d * (w - 1) + lx, -6], [d * (w + 1.6) + lx, -2.4], [d * (w - 2) + lx, 0], [d * (w - 10) + lx, 0], [d * (w - 11) + lx, -3.6], [d * (w - 8) + lx, -7]], 3), g, { n: 'sphere' }); for (const k of [w - 7.4, w - 3.6]) cv.crease([[d * k + lx, -3.6], [d * k + lx, -0.4]], 0.5, -0.45, { parts: [cv.cur] }); }
  // 口の おく・目
  cv.part({ ol: 'line' }); cv.poly([...T.all([[-w + 3, -3], [w - 3, -3], [w - 3, 3]]), D(w - 3, -30), D(-w + 3, -30), ...T.all([[-w + 3, 3]])], DARKW, { n: [0.1, 0.3] });
  o.inside?.(cv, D, T, S, gap);
  for (const d of [-1, 1]) { const p = [lx + d * (o.ex || 11), -35 + by - gap * 0.5 - 0.4], h = Math.min(9, gap * 0.8 + 1.4); if (dn) continue; if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 3.2, d, o.eye[1], 4); else if (S.shut) ink(cv, curve([[p[0] - 4, p[1] - 0.6], [p[0], p[1] + 1.4], [p[0] + 4, p[1] - 0.6]], 5), o.eye[1], 3); else eye(cv, p[0], p[1], 8.6, h, { side: d, iris: o.eye, white: null, lid: 0.12, tilt: 0.22, pupil: 'slit', pr: 0.5, look: [-d * 0.3, 0.1], rim: '#14060a' }); }
  // した
  { const z = S.sway * 1.6, l = 1 + S.open * 0.5; cv.part({ ol: 'line' }); cv.poly(shape([D(-10, -29), D(-8, -34 - gap * 0.2), D(0, -35.6 - gap * 0.26), D(8, -34 - gap * 0.2), D(10, -29)], 4), tongue, { n: 'sphere' }); if (S.open > 0.25) { const Q = curve([D(2, -33), D(7, -29), D(9 + z, -22 * l + 4), D(7 + z * 1.6, -13)], 6), n = Q.length - 1; cv.part({ ol: 'line', cast: true }); cv.stroke(Q, Q.map((_, i) => 4.4 + 1.2 * Math.sin(Math.PI * i / n)), tongue); cv.crease(Q.slice(2, -3), 0.6, -0.34, { parts: [cv.cur] }); } }
  // 下の きば → 箱
  const N = o.n || 6, step = (w * 2 - 12) / N; for (let i = 0; i < N; i++) { const x = -w + 6 + step * (i + 0.5); if (S.open > 0.25 && x > 1 && x < 11) continue; cv.part({ ol: 'line', cast: false }); cv.poly(shape([D(x - 3.2, -30), D(x + 3.2, -30), D(x + 0.6, -36.4 - (i % 2) * 1.2), D(x - 0.6, -36.4 - (i % 2) * 1.2)], 2), TOOTH, { n: [-0.25, -0.35] }); }
  const id = cv.part({ ol: 'line', cast: true }); cv.poly(shape([D(-w, -31), D(0, -30.4), D(w, -31), D(w - 1, -4.6), D(w - 4, -3.4), D(-w + 4, -3.4), D(-w + 1, -4.6)], 2), m, { n: 'sphere', cx: 0.6, cy: 0.5 });
  for (const y of [-22, -13]) { cv.crease([D(-w + 2, y), D(w - 2, y)], 0.7, -0.4, { parts: [id] }); cv.crease([D(-w + 2, y + 1.3), D(w - 2, y + 1.3)], 0.5, 0.26, { parts: [id] }); } for (const [x, y, l] of [[-18, -26, 9], [8, -25, 11], [-9, -17.4, 12], [14, -17, 8], [-20, -8, 9], [3, -8.4, 12]]) cv.crease(curve([D(x, y), D(x + l * 0.5, y - 0.7), D(x + l, y + 0.2)], 4), 0.34, -0.22, { parts: [id] });
  for (const x of [-w * 0.4, w * 0.44]) cv.crease([D(x, -21), D(x, -14)], 0.4, -0.3, { parts: [id] });
  cv.part({ ol: 'line' }); cv.stroke([D(-w, -30.6), D(0, -30), D(w, -30.6)], 1.9, g); cv.part({ ol: 'line' }); cv.stroke([D(-w + 2, -5), D(w - 2, -5)], 1.8, g);
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly([D(d * (w + 0.4), -31), D(d * (w - 6), -30.4), D(d * (w - 6.4), -4), D(d * (w - 0.6), -4)], g, { n: 'bevel', bw: 1.5 }); for (const y of [-26, -17.6, -9]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...D(d * (w - 3.2), y), 1.1, 1.1, o.rivet || tone('bronze')); } }
  // 上の きば・ふた（いたの はこがた。すこし 台形）
  for (let i = 0; i < N - 1; i++) { const x = -w + 6 + step * (i + 1); cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[x - 3.4, -1], [x + 3.4, -1], [x + 0.6, 6.6 + (i % 2 ? 0 : 1.6)], [x - 0.6, 6.6 + (i % 2 ? 0 : 1.6)]]), 2), TOOTH, { n: [-0.25, -0.35] }); }
  const L = cv.part({ ol: 'line', cast: true }); cv.poly(shape(T.all([[-w - 1, 1], [-w - 0.4, -6], [-w + 4, -19], [-w + 8, -21.6], [0, -22.6], [w - 8, -21.6], [w - 4, -19], [w + 0.4, -6], [w + 1, 1], [0, 1.6]]), 3), o.m2 || m, { n: 'sphere', cx: 0.6, cy: 0.9 });
  for (const y of [-7.4, -14.6]) { const q = 1 - (y + 21) / -80; const k = w - 1 + y * 0.2; cv.crease(T.all([[-k, y], [0, y - 0.6], [k, y]]), 0.7, -0.38, { parts: [L] }); cv.crease(T.all([[-k, y + 1.3], [0, y + 0.7], [k, y + 1.3]]), 0.5, 0.26, { parts: [L] }); void q; } for (const [x, y, l] of [[-17, -17.6, 11], [6, -18, 12], [-20, -11, 9], [10, -11, 11]]) cv.crease(curve(T.all([[x, y], [x + l * 0.5, y - 0.6], [x + l, y + 0.2]]), 4), 0.34, -0.22, { parts: [L] });
  for (const d of [-1, 1]) { const i = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[d * (w + 1), 1], [d * (w + 0.4), -6], [d * (w - 3.6), -19.6], [d * (w - 7.4), -21.8], [d * (w - 10), -21], [d * (w - 7), -8], [d * (w - 5.4), 1]]), 3), g, { n: 'sphere' }); for (const y of [-4.6, -13]) { cv.part({ ol: 'soft', clip: i, cast: false }); cv.ell(...T([d * (w - 2.8 + y * 0.3), y]), 1.1, 1.1, o.rivet || tone('bronze')); } }
  cv.part({ ol: 'line' }); cv.stroke(curve(T.all([[-w - 1, 0], [0, 0.8], [w + 1, 0]]), 5), 2, g);
  // じょうまえ
  { const p = T([0, -3.6]), k = o.lock || 1; cv.part({ ol: 'line', cast: true }); cv.poly(shape([[p[0] - 5.6 * k, p[1] - 5 * k], [p[0] + 5.6 * k, p[1] - 5 * k], [p[0] + 5.6 * k, p[1] + 5 * k], [p[0], p[1] + 7 * k], [p[0] - 5.6 * k, p[1] + 5 * k]], 2), o.lockM || g, { n: 'bevel', bw: 1.7 }); dot(cv, p[0], p[1] - 0.4, 1.8 * k, 1.8 * k, '#2a120c'); cv.part({ ol: 'none', cast: false }); cv.poly([[p[0] - 0.9 * k, p[1]], [p[0] + 0.9 * k, p[1]], [p[0] + 1.4 * k, p[1] + 3.6 * k], [p[0] - 1.4 * k, p[1] + 3.6 * k]], M6(['#2a120c', '#2a120c', '#2a120c', '#2a120c', '#2a120c', '#2a120c']), { n: [0, 0] }); }
  o.over?.(cv, D, T, S);
}
const OAK = M6(['#3e1c10', '#5e2e18', '#844422', '#9c5830', '#c48250', '#f0c090'], '#26100a'), OAK2 = M6(['#482212', '#6c361c', '#925028', '#ac6638', '#d09060', '#f8cca0'], '#26100a');
// ───── ばけばこ: ふつうの 木の 宝箱に ばけた 小さな 口。ひとくい箱の 弟分
const mimicPaint = (cv, S) => chest(cv, S, { m: OAK, m2: OAK2, trim: gold, w: 34, eye: ['#c87414', '#ffc42e', '#fff29c'], n: 6 });
// ───── ぬすみばこ: みどりに ぬった 箱。ぬすんだ ごちそう（パン・りんご・ほね付き肉）が 口から のぞく
const MOSSW = M6(['#1c2c1e', '#2c4430', '#3e5c40', '#507452', '#789c76', '#b8d4ac'], '#101c12'), MOSSW2 = M6(['#203224', '#324c36', '#466848', '#5a805c', '#84a880', '#c4deb8'], '#101c12'), OLDG = M6(['#3a4a1e', '#56682a', '#7a8c3c', '#a0b054', '#ccd888', '#f4fac8'], '#222c12'), BREAD = M6(['#8a4c1c', '#b46c2c', '#dc9648', '#f0b868', '#fcdca0', '#fff6dc'], '#54290e'), APPLE = M6(['#7a1220', '#a81c28', '#d83434', '#f05a4c', '#ff9480', '#ffe0d4'], '#480a14'), MEAT = M6(['#6a2c18', '#8e4224', '#b46034', '#d0824c', '#ecb07c', '#ffe4c0'], '#3e180c');
const nusumiPaint = (cv, S) => { cv.zoom(1.24, 0, 0); chest(cv, S, { m: MOSSW, m2: MOSSW2, trim: OLDG, rivet: gold, lockM: gold, w: 34, eye: ['#4a9a30', '#a8f060', '#f0ffc8'], n: 6, ex: 7.4,
  inside: (cv, D, T, S, gap) => { const y = -31 - gap * 0.2; // りんご・パン・ほね付き肉
    { const p = D(-23, y - 3.4); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 5.4, 5.2, APPLE); cv.glaze(p[0] - 1.8, p[1] - 1.8, 1.4, 1, '#ffffff', 0.8, { parts: [cv.cur] }); }
    { const p = D(21, y - 3), b = cv.part({ ol: 'line' }); cv.poly(shape([[p[0] - 7.4, p[1] + 3], [p[0] - 6, p[1] - 2.6], [p[0], p[1] - 4.6], [p[0] + 6.6, p[1] - 2.4], [p[0] + 7.4, p[1] + 3]], 4), BREAD, { n: 'sphere' }); for (const x of [-3, 0.6, 4]) cv.crease([[p[0] + x - 1, p[1] - 3.4], [p[0] + x + 0.8, p[1] - 0.4]], 0.5, 0.4, { parts: [b] }); } },
  over: (cv, D, T, S) => { // 口から はみ出した ほね付き肉
    const a = 0.5 + S.sway * 0.05 + S.hit * 0.3, p = D(-26, -28 - S.open * 2), Z = at(p[0], p[1], a, 0.92); const k = cv.part({ ol: 'line', cast: true }); cv.stroke(Z.all([[-6, 0], [-14, 0]]), 1.4, TOOTH); for (const e of [-1, 1]) cv.ell(...Z([-15, e * 1.5]), 1.8, 1.7, TOOTH); void k; const m = cv.part({ ol: 'line', cast: true }); cv.poly(shape(Z.all([[-8, 0], [-5, -4], [1, -5.2], [6, -3], [7, 1], [4, 4.6], [-2, 5], [-6, 3]]), 4), MEAT, { n: 'sphere' }); cv.crease(curve(Z.all([[-3, -3], [1, -3.6], [4, -2]]), 4), 0.4, 0.36, { parts: [m] }); } }); };
const smellFx = (g, S) => { for (const [x, p] of [[-26, 0], [8, 0.4], [28, 0.7]]) { const q = (S.t + p) % 1, y = -66 - q * 16; g.line(curve([[x, y], [x + 2.6, y - 4], [x - 1.4, y - 8], [x + 1.6, y - 12]], 5), '#f4fac8', 0.75 * Math.sin(q * 3.14), 2); } };

export const D3J = {
  kobushi: { size: [30, 32], u: 2, pad: [3, 2], kind: 'dash', paint: kobushi, over: kobushiFx },
  c13a_mush: { size: [42, 45], u: 2, pad: [4, 3], kind: 'dash', paint: morimori, over: sporeFx },
  fuwari: { size: [30, 38], u: 2, pad: [3, 3], kind: 'cast', paint: fuwari, over: healFx },
  koakuma: { size: [32, 30], u: 2, pad: [7, 6], kind: 'dash', paint: koakuma, over: impFx },
  mimic: { size: [38, 36], u: 2, pad: [2, 6], kind: 'bite', paint: mimicPaint },
  c13a_box: { size: [48, 45], u: 2, pad: [3, 7], kind: 'bite', paint: nusumiPaint, over: smellFx },
};
