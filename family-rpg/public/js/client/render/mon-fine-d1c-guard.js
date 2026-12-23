// 第139回 D1 のこりの 魔物 その2: 王のミイラ兵・水のろうの番人・トランプの兵・鏡の番兵（門番・まどいの門番・まくの 色）・かがみのかけら・うつし身・鏡のうつし身・水のろう
import { M6, tone, shape, at, curve, mirror, lock, ink, dot, arc, ouch, fang, blush, scales, starPts, gem6, mix, clamp, mouthIn } from './mon-fine-kit.js';
import { eyeOf } from './mon-fine-rig2.js';
import { hover, twinkle, star4 } from './mon-fine-d1-kit.js';
import { body, lump, limb, slab, ball, facet, crack, pits, folds, sheen, rivet, lamps, DARK, WHITE, swing3, goggle } from './mon-fine-d2-kit.js';
import { norm, reach } from './mon-fine-d1boss-kit.js';
import { soft, crisp, glow, rise, maw } from './mon-fine-d3.js';

const gold = tone('gold'), silver = tone('silver'), leather = tone('leather');
// うで: かた → ひじ → 手（r … 太さ [かた, ひじ, 手くび]）
const arm = (cv, s, h, m, r, o = {}) => { const e = [mix(s[0], h[0], 0.5) + (o.bx || 0), mix(s[1], h[1], 0.5) + (o.by ?? 2)]; limb(cv, [s, e], [r[0], r[1]], m); o.up?.(cv.cur, s, e); limb(cv, [e, h], [r[1] * 0.98, r[2]], o.m2 || m); o.lo?.(cv.cur, e, h); return e; };
const knuckle = (cv, h, r, m) => { const id = ball(cv, h, r, r * 0.94, m); for (const k of [-0.36, 0.22]) crack(cv, id, [[h[0] - r * 0.8, h[1] + k * r], [h[0] + r * 0.76, h[1] + (k + 0.08) * r]], 0.36, 0.44); return id; };

// ───── 王のミイラ兵: 金と 青の しまの ずきん・むねかざり・こしぬの。金の ほさきの 長い やり
const BD = M6(['#5e5034', '#958257', '#c0ae7e', '#d8caa0', '#ece2c4', '#fffbec'], '#352a1a'), BDD = M6(['#4a3d26', '#766644', '#a08e62', '#bcab80', '#d8cca6', '#f4ecd2'], '#281f12'), LINEN = M6(['#8c7e62', '#c0b392', '#e4dabc', '#f6efd8', '#fffdf2', '#ffffff'], '#4c4230'), BLU = M6(['#122860', '#1c3c88', '#2a54b0', '#4070cc', '#6c98e6', '#c0d8ff'], '#0b1a40'), KG = M6(['#7a4c10', '#b07a1c', '#dca830', '#f4c84a', '#ffe48c', '#fffbe0'], '#42280a', [-0.38, -0.04, 0.32, 0.66, 0.9]), SPOLE = M6(['#4c5668', '#74808e', '#a0acba', '#c8d2de', '#e8eef6', '#ffffff'], '#2a3140', [-0.38, -0.04, 0.32, 0.66, 0.9]);
const band = (cv, id, a, b, r, n, k = 0.4, o = 0) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / L, y = (b[1] - a[1]) / L; for (let i = 0; i < n; i++) { const u = ((i + 0.5 + o) / n) * L, q = r * k * (i % 2 ? 0.7 : 1.15); crack(cv, id, curve([[a[0] + x * (u - q) - y * r * 1.1, a[1] + y * (u - q) + x * r * 1.1], [a[0] + x * (u + q * 0.3), a[1] + y * (u + q * 0.3)], [a[0] + x * (u + q) + y * r * 1.1, a[1] + y * (u + q) - x * r * 1.1]], 4), 0.42, 0.5); } };
function royalMummy(cv, S) {
  const U = body(S, { dn: 17, y1: 32 }), P = norm(48, 58, U), w = S.sway;
  // みぎの うで と やり
  const spear = () => {
    const [hx, hy, r] = swing3(S, [32.6, -55, 0], [34, -60, 0.14], [16, -58, -1.3]), h = U(hx, hy + S.down * 8), T = at(h[0], h[1], r + S.down * 0.2), L = reach(T, 50);
    limb(cv, T.all([[0, -42], [0, L]]), 2, SPOLE); for (const y of [-38, 8, 34]) if (y < L) limb(cv, T.all([[0, y - 1], [0, y + 1]]), 2.5, KG, { cast: false });
    slab(cv, T.all([[-2, -42], [-4.6, -47], [0, -58], [4.6, -47], [2, -42]]), KG, { r: 0.5, bw: 2.6, bs: 0.95 }); cv.crease(T.all([[0, -43], [0, -56]]), 0.4, -0.3, { parts: [cv.cur] }); ball(cv, T([0, -42.4]), 2.8, 2.2, KG); dot(cv, ...T([0, -47.6]), 1.1, 1.5, '#2a54b0');
    const s = U(16.6, -68); arm(cv, s, h, BD, [6, 5.4, 4.6], { bx: 2.4, by: 2, up: (i, a, b) => band(cv, i, a, b, 5.8, 3), lo: (i, a, b) => { band(cv, i, a, b, 5.2, 3); limb(cv, [[mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5)], [mix(a[0], b[0], 0.7), mix(a[1], b[1], 0.7)]], 5.4, KG); } }); knuckle(cv, h, 4.8, BDD);
  };
  if (S.swing <= 0) spear();
  // 足
  for (const d of [-1, 1]) { const f = [d * 8.8 + (d < 0 ? -S.hit * 5 : S.hit * 2), -5], k = [d * (9 + S.down * 7), -17 + U.by * 0.4], a = U(d * 8.4, -34); limb(cv, [a, k], [6, 5.6], BD); band(cv, cv.cur, a, k, 5.8, 3); limb(cv, [k, f], [5.4, 4.8], BD); band(cv, cv.cur, k, f, 5.2, 3); const b = lump(cv, [[f[0] - 9, 0], [f[0] - 8.8, -4], [f[0] - 4, -7.6], [f[0] + 4, -7.4], [f[0] + 7.4, -3.6], [f[0] + 7.4, 0]], LINEN); for (const q of [-5, -1, 2.8]) crack(cv, b, curve([[f[0] + q - 2, 0], [f[0] + q, -4], [f[0] + q + 2.4, -7]], 4), 0.42, 0.42); }
  // こしぬの
  { const V = (l) => l.map(([x, y]) => { const p = P(x, y); return [p[0] + (y > 0.7 ? w * 0.9 : 0), p[1]]; }), id = lump(cv, V([[0.33, 0.6], [0.67, 0.6], [0.7, 0.7], [0.725, 0.8], [0.5, 0.825], [0.275, 0.8], [0.3, 0.7]]), LINEN, { k: 3, cx: 0.8 }); folds(cv, id, [[0.37, 0.335], [0.46, 0.455], [0.54, 0.55], [0.63, 0.66]].map(([a, b]) => V([[a, 0.64], [mix(a, b, 0.6), 0.72], [b, 0.81]])), 0.55);
    for (const [a, b] of [[0.415, 0.395], [0.5, 0.5], [0.585, 0.605]]) { cv.part({ ol: 'none', clip: id, cast: false }); const q = 0.017; cv.poly(V([[a - q, 0.62], [a + q, 0.62], [b + q * 1.3, 0.83], [b - q * 1.3, 0.83]]), BLU, { cx: 0.7 }); } limb(cv, curve(V([[0.275, 0.8], [0.5, 0.825], [0.725, 0.8]]), 6), 1.6, KG); }
  // どう
  const c = U(-1, -56), b = lump(cv, P.a([[0.5, 0.345], [0.62, 0.35], [0.7, 0.38], [0.69, 0.48], [0.665, 0.6], [0.5, 0.62], [0.335, 0.6], [0.31, 0.48], [0.3, 0.38], [0.38, 0.35]]), BD, { sph: [c[0], c[1], 22, 24] }); for (let i = 0; i < 6; i++) { const y = -66 + i * 4.6; crack(cv, b, curve([U(-20, y + 3.6 - (i % 2)), U(-4, y + 1), U(20, y - 2.8 + (i % 3) * 0.6)], 5), 0.5, 0.52); }
  limb(cv, curve(P.a([[0.325, 0.6], [0.5, 0.615], [0.675, 0.6]]), 5), 2.4, KG); { const p = P(0.5, 0.612); ball(cv, p, 3.6, 3.4, KG); ball(cv, p, 2, 1.9, gem6('#2a54b0'), { ol: 'soft', cast: false }); }
  // ひだりの うで: こぶし
  { const s = U(-16.6, -68), h = U(-25 - S.hit * 2, -44 + S.breath * 0.6 + S.wind * -3); arm(cv, s, h, BD, [6, 5.6, 4.8], { bx: -5, by: -0.6, up: (i, a, q) => band(cv, i, a, q, 5.8, 3), lo: (i, a, q) => { band(cv, i, a, q, 5.4, 3); limb(cv, [[mix(a[0], q[0], 0.46), mix(a[1], q[1], 0.46)], [mix(a[0], q[0], 0.64), mix(a[1], q[1], 0.64)]], 5.7, KG); } }); knuckle(cv, [h[0], h[1] + 1.6], 5, BDD); }
  // ずきん: かたへ たれる しま
  const H = at(...U(0, -86 + S.down * 5), S.hurt * 0.12 - S.wind * 0.06 + S.hit * 0.08 + S.down * 0.16 + w * 0.012, 1), N = [[0, -13.6], [9, -12.6], [14.6, -7], [16.6, 2], [18.4, 11], [21, 18.4], [16, 21.4], [10.4, 22]], hood = [...N, ...N.slice(1).reverse().map(([x, y]) => [-x, y])], hc = H([-2, -1]);
  // まんなかの 顔は ずきんの まえに かく
  const hd = lump(cv, crisp(H.all(hood.concat([])).map((p, i) => [p[0], p[1], i === 5 || i === 7 || i === 8 || i === 10 ? 1 : 0]), 4), KG, { raw: true, sph: [hc[0], hc[1], 25, 26] });
  for (let i = 0; i < 6; i++) { const y = -9 + i * 5.2; for (const d of [-1, 1]) { cv.part({ ol: 'none', clip: hd, cast: false }); cv.stroke(curve(H.all([[d * 7, y - 1.4], [d * 13, y + 0.4], [d * 23, y + 3.8]]), 4), 1.15, BLU, { n: [-0.1, -0.2] }); } }
  // むねかざり（金 → 青 → 金）
  for (const [k, m] of [[1, KG], [0.8, BLU], [0.56, KG]]) { const id = lump(cv, P.a([[0.5 - 0.17 * k, 0.345], [0.5 + 0.17 * k, 0.345], [0.5 + 0.185 * k, 0.37 + 0.03 * k], [0.5 + 0.1 * k, 0.38 + 0.075 * k], [0.5, 0.385 + 0.09 * k], [0.5 - 0.1 * k, 0.38 + 0.075 * k], [0.5 - 0.185 * k, 0.37 + 0.03 * k]]), m, { k: 3, ol: k === 1 ? 'line' : 'soft', cast: k === 1 }); if (k === 1) for (let i = 0; i < 9; i++) { const t = (i / 8 - 0.5) * 2, p = P(0.5 + t * 0.155, 0.385 + (1 - t * t) * 0.074); dot(cv, p[0], p[1], 0.9, 0.9, i % 2 ? '#2a54b0' : '#1aa088'); } void id; }
  const F = mirror([[0, -9.4], [6.6, -8.6], [9.6, -3.6], [9.2, 4], [6, 10], [0, 12.4]]), fc = H([-1, 0]), fa = lump(cv, H.all(F), BD, { sph: [fc[0], fc[1], 13, 14] }); for (const [a, m, e] of [[-6, -6.4, -8], [6.4, 5.6, 3], [10, 9, 6.6]]) crack(cv, fa, curve(H.all([[-11, a + 1.6], [0, m], [11, e]]), 5), 0.46, 0.5);
  slab(cv, H.all([[-9.4, -3.6], [9.4, -4.2], [9.2, 2.6], [-9.2, 3]]), DARK, { r: 1.2, bw: 0.8, cast: false, ol: 'soft' }); lamps(cv, S, [[...H([-4.4, -0.4]), -1], [...H([4.4, -0.6]), 1]], { rx: 2.8, ry: 2.1, cols: ['#1484b0', '#40e0ff', '#eafdff'], tilt: 0.12 });
  if (S.open > 0.3) slab(cv, H.all([[-3, 7], [3, 6.6], [2.4, 9 + S.open], [-2.4, 9.4 + S.open]]), DARK, { r: 1, bw: 0.6, cast: false, ol: 'soft' }); else limb(cv, curve(H.all([[-9, 4.6], [0, 5], [9, 3.2]]), 5), 1.4, BD, { lw: 0.8, cast: false });
  // ひたいの 金の おび・へびの かざり・えりの 先
  limb(cv, curve(H.all([[-10.6, -7], [0, -10.6], [10.6, -7]]), 6), 1.9, KG); { const Q = curve(H.all([[0, -9], [1.8, -13.6], [-1.4, -15.4], [0.2, -18.6]]), 6), n = Q.length - 1; limb(cv, Q, Q.map((_, i) => 1.9 - (0.7 * i) / n), KG); ball(cv, H([0.4, -18.8]), 2.1, 1.7, KG); for (const d of [-1, 1]) dot(cv, ...H([0.4 + d * 0.8, -19]), 0.45, 0.5, '#d0302a'); }
  if (S.swing > 0) spear();
}
const royalFx = (g, S) => { twinkle([[33, -110, 3, 0], [-20, -96, 2.2, 0.5], [3, -40, 2, 0.75]], '#fff2b0')(g, S); };

// ───── 水のろうの番人: 青い よろい・魚の ひれの かぶと・うろこの マント。水の ほこと 水の たま
const GA = M6(['#10233f', '#1a3a62', '#285182', '#3a6ca4', '#6496c6', '#c8e6fa'], '#0a182e', [-0.36, -0.02, 0.36, 0.7, 0.93]), GAD = M6(['#0c1c36', '#162f54', '#213f6c', '#33598c', '#5480b4', '#a8cdee'], '#081224', [-0.36, -0.02, 0.36, 0.7, 0.93]), TEAL = M6(['#0e4a4a', '#186a66', '#249086', '#38b0a0', '#6cd4c0', '#c8fff0'], '#083030'), WAT = soft(['#1c6cae', '#2c8cd0', '#4ab0ea', '#74ccf8', '#b0e8ff', '#ffffff'], '#124a80'), FINM = M6(['#1c6aa0', '#3090c4', '#54b4e4', '#80d0f6', '#b8ecff', '#ffffff'], '#103e64');
function prisonGuard(cv, S) {
  const U = body(S, { dn: 17, y1: 34 }), P = norm(46, 62, U), w = S.sway;
  // うろこの マント
  { const V = (l) => l.map(([x, y]) => { const p = P(x, y); return [p[0] + Math.max(0, y - 0.45) * w * 5, Math.min(-1.2, p[1])]; }), id = lump(cv, V([[0.3, 0.3], [0.7, 0.3], [0.745, 0.6], [0.795, 0.9], [0.7, 0.935], [0.6, 0.915], [0.5, 0.945], [0.4, 0.915], [0.3, 0.935], [0.205, 0.9], [0.255, 0.6]]), TEAL, { k: 3, cx: 0.9 }); const a = P(0.19, 0.44), b = P(0.81, 0.93); scales(cv, id, a[0], a[1], b[0], b[1], { gap: 5.6, h: 4.4, d: 0.3 }); folds(cv, id, [V([[0.3, 0.5], [0.27, 0.7], [0.27, 0.9]]), V([[0.7, 0.5], [0.72, 0.7], [0.73, 0.9]])], 0.8); limb(cv, curve(V([[0.205, 0.895], [0.3, 0.93], [0.4, 0.91], [0.5, 0.94], [0.6, 0.91], [0.7, 0.93], [0.795, 0.895]]), 4), 1.2, GAD); }
  // みぎの うで・水の ほこ
  const pike = () => {
    const [hx, hy, r] = swing3(S, [29.4, -62, 0], [31, -68, 0.12], [14, -62, -1.24]), h = U(hx, hy + S.down * 8), T = at(h[0], h[1], r + S.down * 0.16), L = reach(T, 57, -3);
    limb(cv, T.all([[0, -42], [0, L]]), 2.2, WAT); for (const y of [-30, -14, 14, 32]) if (y < L) limb(cv, curve(T.all([[-2.2, y + 1.6], [0, y], [2.2, y - 1.6]]), 3), 0.8, WHITE, { ol: 'none', cast: false }); ball(cv, T([0, L - 1]), 2.6, 2.4, GAD);
    limb(cv, curve(T.all([[-7.6, -51], [-7, -45.6], [0, -43.6], [7, -45.6], [7.6, -51]]), 5), 2, FINM); for (const [x, y, H] of [[-7.8, -50, 8], [0, -44, 15], [7.8, -50, 8]]) slab(cv, T.all([[x - 2.6, y + 1], [x - 1.8, y - H * 0.5], [x, y - H], [x + 1.8, y - H * 0.5], [x + 2.6, y + 1]]), FINM, { r: 0.4, bw: 2, bs: 0.95 }); limb(cv, T.all([[-5.6, -43.4], [5.6, -43.4]]), 1.6, silver);
    const s = U(17.4, -76); arm(cv, s, h, GA, [5.6, 4.8, 4.4], { bx: 2, by: 3, m2: GAD, lo: (i, a, b) => { sheen(cv, i, [[a[0] - 1.6, a[1]], [b[0] - 2, b[1] - 3]], FINM, 0.6); } }); knuckle(cv, h, 4.8, GAD);
  };
  if (S.swing <= 0) pike();
  // 足
  for (const d of [-1, 1]) { const f = [d * 8.4 + (d < 0 ? -S.hit * 5 : S.hit * 2), -5], k = [d * (8.4 + S.down * 7), -22 + U.by * 0.45], a = U(d * 8, -44); limb(cv, [a, k], [6.6, 6], GA); sheen(cv, cv.cur, [[a[0] - 2.8, a[1] + 4], [k[0] - 2.6, k[1] - 3]], FINM, 0.8); limb(cv, [k, f], [5.8, 5.6], GA); sheen(cv, cv.cur, [[k[0] - 2.4, k[1] + 5], [f[0] - 2.6, f[1] - 1]], FINM, 0.8); ball(cv, k, 5.6, 4.8, GAD); cv.part({ ol: 'soft', cast: false }); cv.poly([[k[0] - 3.4, k[1] + 1], [k[0], k[1] - 3.4], [k[0] + 3.4, k[1] + 1]], FINM, { n: 'bevel', bw: 1.2 }); const b = lump(cv, [[f[0] - 9, 0], [f[0] - 8.6, -3.6], [f[0] - 3.4, -8], [f[0] + 3.4, -8], [f[0] + 8.6, -3.6], [f[0] + 9, 0]], GAD, { k: 3 }); for (const q of [-4.4, 0, 4.4]) crack(cv, b, [[f[0] + q * 0.7, -6.8 + Math.abs(q) * 0.3], [f[0] + q * 1.3, -0.6]], 0.36, 0.4); }
  // こしの いた・どう
  for (const d of [-1, 1]) { const i = slab(cv, [U(d * 1, -51), U(d * 16, -51), U(d * 17.6, -41), U(d * 12, -36.6), U(d * 2, -40)], GA, { r: 1.4, bw: 2 }); for (const y of [-46.6]) rivet(cv, U(d * 13, y), 0.9, silver); void i; }
  const c = U(-2, -68), b = lump(cv, P.a([[0.5, 0.3], [0.6, 0.305], [0.695, 0.33], [0.69, 0.46], [0.655, 0.6], [0.5, 0.615], [0.345, 0.6], [0.31, 0.46], [0.305, 0.33], [0.4, 0.305]]), GA, { sph: [c[0], c[1], 21, 26] }); crack(cv, b, [U(0, -84), U(0, -52)], 0.7, 0.5); for (const d of [-1, 1]) crack(cv, b, curve([U(d * 17, -66), U(d * 9, -62), U(d * 1, -61.4)], 4), 0.6, 0.42); sheen(cv, b, [U(-11, -80), U(-11, -70), U(-9.4, -58)], FINM, 1.6);
  limb(cv, curve([U(-15.6, -84.4), U(0, -81), U(15.6, -84.4)], 5), 1.6, silver); limb(cv, curve([U(-15.6, -52), U(0, -50), U(15.6, -52)], 5), 1.9, silver); for (const x of [-11, 11]) rivet(cv, U(x, -51.4), 0.8, GAD);
  { const p = U(0, -71.6); ball(cv, p, 4, 4, silver); const g = ball(cv, p, 3, 3, WAT, { ol: 'soft', cast: false }); glow(cv, g)([p[0] - 1, p[1] - 1.1], 1.1, 0.9, '#ffffff', 0.95); }
  // ひだりの うで: 水の たまを のせる
  { const s = U(-17.4, -76), h = U(-26.6 - S.hit * 1, -60 - S.raise * 6 + S.breath * 0.7 - S.wind * 2 + S.down * 8); arm(cv, s, h, GA, [5.6, 4.8, 4.4], { bx: -3, by: 4, m2: GAD }); const q = [h[0] + 0.4, h[1] - 9.6 + S.breath], o = ball(cv, q, 5.8, 5.8, WAT), G = glow(cv, o); G([q[0] - 2, q[1] - 2.4], 1.9, 1.4, '#ffffff', 0.95, -0.6); G([q[0] + 1.6, q[1] + 2.8], 2.6, 1.2, '#dff6ff', 0.7, -0.4); for (const x of [-3.4, -0.6, 2.4]) limb(cv, [[h[0] + x, h[1] - 1], [h[0] + x * 1.5, h[1] - 4.8]], [1.6, 1.1], GAD, { cast: false }); lump(cv, [[h[0] - 5, h[1] - 2.4], [h[0] + 5, h[1] - 2.4], [h[0] + 3.4, h[1] + 3.4], [h[0] - 3.4, h[1] + 3.4]], GAD, { k: 3 }); }
  // かた
  for (const d of [-1, 1]) { const p = U(d * 20.4, -84), i = ball(cv, p, 8, 7.4, GA); sheen(cv, i, arc(p[0], p[1], 5.4, 5, 205, 285, 8), FINM, 1); for (const y of [2.4, 5]) crack(cv, i, curve([[p[0] - 8, p[1] + y - 1], [p[0], p[1] + y + 1], [p[0] + 8, p[1] + y - 1]], 4), 0.42, 0.42); rivet(cv, [p[0] - d * 1, p[1] - 4.4], 0.9, silver); }
  // かぶと: 魚の ひれ・目の すきま
  const H = at(...U(0, -101 + S.down * 6), S.hurt * 0.1 + S.down * 0.12 - S.hit * 0.05 + w * 0.01, 1);
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 2 + S.hurt * 3 - S.hit * 1.4, T = [[23, -21 + e], [24.6, -9 + e], [19, 2 + e * 0.6]], r = [10, 2], id = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[9, -10], [15, -15 + e], T[0], [20, -13 + e], T[1], [19.4, -3 + e * 0.8], T[2], [10.4, 7]].map(([x, y]) => [d * x, y])), 2), FINM, { n: 'sphere', cx: 0.7 }); for (const t of T) { cv.part({ ol: 'soft', cast: false }); cv.stroke(H.all([[d * r[0], r[1] - 2], [d * mix(r[0], t[0], 0.5), mix(0, t[1], 0.5)], [d * t[0], t[1]]]), [1.3, 1, 0.4], GA); } void id; }
  { const id = slab(cv, H.all([[-3, -16], [0, -21 - S.ear], [3, -16], [3, 2], [-3, 2]]), FINM, { r: 1, bw: 1.6 }); void id; }
  const hc = H([-2, -3]), h = lump(cv, H.all(mirror([[0, -16.4], [9, -15.2], [12, -9], [13.4, 1], [12, 10], [8, 14], [0, 15]])), GA, { k: 3, sph: [hc[0], hc[1], 17, 20] }); sheen(cv, h, H.all([[-8.6, -13], [-9.8, -5]]), FINM, 1.3); crack(cv, h, H.all([[0, -16], [0, -5]]), 0.6, 0.45);
  slab(cv, H.all([[-11.6, -4.6], [11.6, -4.6], [11.2, 2], [0, 3], [-11.2, 2]]), DARK, { r: 1, bw: 0.8, cast: false }); lamps(cv, S, [[...H([-4.6, -1.3]), -1], [...H([4.6, -1.3]), 1]], { rx: 2.7, ry: 1.9, cols: ['#c08a1c', '#ffe060', '#ffffff'], tilt: 0.14 });
  limb(cv, curve(H.all([[-12, -5.2], [0, -6.4], [12, -5.2]]), 4), 1.2, silver, { cast: false }); slab(cv, H.all([[-1.4, -5], [1.4, -5], [1.8, 12], [0, 15], [-1.8, 12]]), GA, { r: 0.4, bw: 1 }); for (const d of [-1, 1]) for (const y of [6, 9]) for (const x of [4.4, 7.4]) dot(cv, ...H([d * x, y]), 0.6, 0.8, '#0a182e');
  if (S.swing > 0) pike();
}
const guardFx = (g, S) => { rise(g, S, [[30, -104, 0], [26, -92, 0.45], [-28, -76, 0.25], [-23, -72, 0.7]], ['#dff6ff', '#8ad4fa'], 12, 1.4); twinkle([[29, -118, 3, 0.1], [-29, -73, 2.2, 0.6]], '#ffffff')(g, S); };

// ───── トランプの兵: ハートの カードの 体に、赤い とんがり ぼうしの 頭。金の やり
const CARD = M6(['#a8a294', '#d2cdbf', '#eeeae0', '#fbf9f2', '#ffffff', '#ffffff'], '#5c564c', [-0.44, -0.14, 0.14, 0.46, 0.9]), BK = M6(['#0c0c16', '#161624', '#242436', '#36364c', '#565672', '#a0a0bc'], '#07070e'), RD = M6(['#7a1020', '#a81c30', '#d62c42', '#ee4a58', '#ff8088', '#ffd4d0'], '#46080f'), FC = M6(['#a86a50', '#d49a7a', '#f2c4a0', '#ffdcbc', '#ffeed8', '#ffffff'], '#5e3426', [-0.5, -0.14, 0.22, 0.62, 0.94]);
const heart = (T, s) => shape(T.all([[0, -0.34], [0.34, -0.86], [0.8, -0.86], [1.04, -0.44], [0.86, 0.06], [0.44, 0.52], [0, 0.98], [-0.44, 0.52], [-0.86, 0.06], [-1.04, -0.44], [-0.8, -0.86], [-0.34, -0.86]].map(([x, y]) => [x * s, y * s])), 4);
function cardSoldier(cv, S) {
  const U = body(S, { dn: 12, y0: 4, y1: 20, br: 1 }), w = S.sway, rock = S.sway * 0.014 + S.hurt * 0.1 - S.hit * 0.07 + S.wind * 0.05, C0 = U(0, -47), B = at(C0[0], C0[1], rock, 1);
  for (const d of [-1, 1]) { const x = d * 8.4 + (d < 0 ? -S.hit * 6 : S.hit * 2), a = B([d * 8.4, 24]); limb(cv, [a, [mix(a[0], x, 0.5) + d * S.down * 5, mix(a[1], -4, 0.5)], [x, -4]], [2.6, 2.5, 2.4], BK); const b = lump(cv, [[x - 6.8, -0.6], [x - 6.8, -3.4], [x - 2, -5.6], [x + 3, -5], [x + 5, -2.6], [x + 5, -0.6]], BK, { k: 3 }); sheen(cv, b, [[x - 5, -3.6], [x - 0.6, -4.4]], WHITE, 0.5); }
  const spear = () => {
    const [hx, hy, r] = swing3(S, [30, -55, 0], [31, -60, 0.12], [15, -56, -1.24]), h = U(hx, hy + S.down * 6), T = at(h[0], h[1], r + S.down * 0.2), L = reach(T, 50);
    limb(cv, T.all([[0, -46], [0, L]]), 1.7, gold); for (const y of [-40, -20, 14]) crack(cv, cv.cur, T.all([[-1.8, y + 0.8], [1.8, y - 0.8]]), 0.5, 0.4); limb(cv, T.all([[0, L - 2.4], [0, L - 0.6]]), 2.1, RD); for (const k of [-1, 1]) lock(cv, T([0, -44]), T([k * 3 + w, -40]), T([k * 3.6 + w * 1.8, -34.6]), 1.9, RD, { ol: 'line', tip: 0.2 }); ball(cv, T([0, -45.4]), 2.4, 2, gold); slab(cv, T.all([[-2, -46], [-3.6, -50.4], [0, -59.6], [3.6, -50.4], [2, -46]]), silver, { r: 0.4, bw: 2.2, bs: 0.95 });
    arm(cv, B([21, -15]), h, BK, [3.2, 2.9, 2.6], { bx: 1.6, by: 3.4 }); knuckle(cv, h, 3.4, BK);
  };
  if (S.swing <= 0) spear();
  // ひだりの うで
  { const s = B([-21, -15]), h = U(-30.6 - S.hit * 1.4, -45 + S.breath * 0.8 - S.wind * 4); arm(cv, s, h, BK, [3.2, 2.9, 2.6], { bx: -2.6, by: 0 }); knuckle(cv, [h[0] - 0.4, h[1] + 1.6], 3.4, BK); }
  // カード（あつみ → おもて）
  slab(cv, B.all([[-21.4, -29.4], [25, -29.4], [25, 27.8], [-21.4, 27.8]]), BK, { r: 3, bw: 1.6 }); const id = slab(cv, B.all([[-23.4, -30], [23.4, -30], [23.4, 27], [-23.4, 27]]), BK, { r: 3, bw: 1.6 }), f = slab(cv, B.all([[-21, -27.6], [21, -27.6], [21, 24.6], [-21, 24.6]]), CARD, { r: 2.2, bw: 1.6, bs: 0.5, ol: 'soft', cast: false }), G = glow(cv, f); void id;
  // ふちの もよう（赤い 線と 金の すみ）
  const R = [[-18, -24.6], [18, -24.6], [18, 21.6], [-18, 21.6], [-18, -24.6]]; for (let i = 0; i < 4; i++) { cv.part({ ol: 'none', clip: f, cast: false }); cv.stroke(B.all([R[i], R[i + 1]]), 0.5, RD, { n: [0, 0] }); }
  for (const [x, y] of [[-18, 21.6], [18, -24.6]]) { const p = B([x, y]), a = x < 0 ? 1 : -1; for (const q of [[a * 4, 0], [0, -a * 4]]) { cv.part({ ol: 'none', cast: false }); cv.stroke([p, B([x + q[0], y + q[1]])], [1.1, 0.5], gold); } }
  G(B([-9, -14]), 13, 5, '#ffffff', 0.6, -0.5); cv.crease(B.all([[-20, 14], [-12, 24]]), 0.4, -0.16, { parts: [f] });
  for (const [x, y, s, r] of [[0, -1.4, 9, 0], [-13.6, -19.4, 3.8, 0], [13.6, 16.6, 3.8, Math.PI]]) { const T = at(...B([x, y]), rock + r, 1), h = lump(cv, heart(T, s * (s > 5 ? 1 + S.breath * 0.03 + S.hit * 0.1 : 1)), RD, { raw: true, cast: s > 5, ol: s > 5 ? 'line' : 'soft' }); if (s > 5) glow(cv, h)(T([-4.4, -4.6]), 2.2, 1.5, '#ffffff', 0.85, -0.6); }
  // 頭
  const H = at(...U(0, -88 + S.hit * 2 + S.down * 3), rock * 1.4 + S.wind * 0.08, 1), hc = H([-1, 0]); slab(cv, [...H.all([[-3.4, 6], [3.4, 6]]), ...B.all([[3.4, -28], [-3.4, -28]])], FC, { r: 0.6, bw: 1.4 });
  { const q = lump(cv, B.all([[-8, -31.6], [0, -33.6], [8, -31.6], [6, -27], [0, -25.4], [-6, -27]]), RD, { k: 3 }); ball(cv, B([0, -28.4]), 1.7, 1.7, gold); void q; }
  const h = lump(cv, H.all(mirror([[0, -9], [7, -7.6], [9.6, -1], [8.6, 5.4], [4.6, 9.4], [0, 10.4]])), FC, { sph: [hc[0], hc[1], 12.4, 13] }); void h; for (const d of [-1, 1]) { goggle(cv, S, H([d * 3.9, 0.8]), d, { rx: 2.7, ry: 3.3, iris: '#3a1420', low: '#8a3a44', pr: 0.52, look: [0.3, 0.1], skin: FC, tilt: 0.16 }); blush(cv, ...H([d * 6.8, 5.4]), 1.8, 1.1, '#ff8a80', 0.6); ink(cv, H.all([[d * 2, -3 + (S.wind || S.hit) * 1.2], [d * 6.6, -3.8]]), '#4a2014', 2); }
  if (S.open > 0.4) maw(cv, H, 0, 5, 2, 2.6, { tongue: false }); else ink(cv, curve(H.all([[-1.8, 6.4], [0, 6], [1.8, 6.4]]), 3), '#8a3a2a', 2); dot(cv, ...H([0, 3.6]), 0.8, 0.6, '#d8906a');
  // とんがり ぼうし
  const hat = lump(cv, crisp([[-11, -3.4], [-6.6, -9], [-1.6, -15.4], [0.6 + w * 0.5, -20, 1], [3, -15], [7, -9], [11, -3.4], [0, -5]].map(([x, y, c]) => [...H([x, y - 1]), c]), 4), RD, { raw: true }); folds(cv, hat, [H.all([[-3, -7], [-1, -12], [0.4, -17]])], 0.5); limb(cv, curve(H.all([[-12, -4], [0, -6.6], [12, -4]]), 5), 2.4, RD); cv.crease(curve(H.all([[-12, -3.4], [0, -6], [12, -3.4]]), 5), 0.4, -0.34, { parts: [cv.cur] }); ball(cv, H([0.6 + w * 0.5, -20.6]), 1.9, 1.9, gold); { const T = at(...H([0, -7.4]), rock, 1); lump(cv, heart(T, 2.6), gold, { raw: true, cast: false, ol: 'soft' }); }
  if (S.swing > 0) spear();
}

// ───── 鏡の番兵: 鏡の かけらを かさねた よろい。まくの 色で 体の 色が かわる（かざりは 番兵 金・門番 青銀・まどいの門番 むらさき銀）
const ramp = (b, d, l) => M6(b, d, [-0.4, -0.06, 0.3, 0.64, 0.9]);
export const VEIL6 = {
  silver: ramp(['#4c5670', '#76819a', '#a2aec4', '#c8d0e0', '#e6ecf6', '#ffffff'], '#2c3348'),
  red: ramp(['#7a1c2a', '#b83a44', '#e05258', '#ff7472', '#ffaaa6', '#ffe6e4'], '#481018'), yellow: ramp(['#7c6410', '#b89a20', '#e0bc34', '#ffdc54', '#fff0a4', '#fffce4'], '#4a3a08'), green: ramp(['#145a2c', '#2a8a44', '#42b058', '#64da72', '#a6f2b0', '#e8ffec'], '#0a3418'),
  blue: ramp(['#183c84', '#2a5ab8', '#427cdc', '#62a0ff', '#a6ccff', '#eaf4ff'], '#0e2450'), white: ramp(['#7c84a8', '#a0a8c8', '#ccd2ea', '#eef2ff', '#ffffff', '#ffffff'], '#474e70'), purple: ramp(['#46207e', '#6a3ab8', '#8c50de', '#b272ff', '#d6acff', '#f6ecff'], '#2a124e'),
};
const TRIM6 = { c10d_shard: gold, c10d_shard_w: M6(['#2c5470', '#4a7a98', '#70a8c6', '#9ad0e8', '#ccf0fc', '#ffffff'], '#1a3446'), c10d_shard_m: M6(['#523a70', '#7a5a98', '#a27ec4', '#c8a0e8', '#e8d0fc', '#ffffff'], '#33224a') };
const EYEC = { c10d_shard: ['#a8822a', '#ffd860', '#ffffff'], c10d_shard_w: ['#2a7aa8', '#8ad8ff', '#ffffff'], c10d_shard_m: ['#7a3ac0', '#d8a0ff', '#ffffff'] };
// ななめの 鏡の てり
const shine = (cv, id, l, k = 0.55) => { for (const [x, y, rx, ry, r] of l) cv.glaze(x, y, rx, ry, '#ffffff', k, { parts: Array.isArray(id) ? id : [id], rot: r }); };
const shardGuard = (sp, m) => (cv, S) => {
  const t = TRIM6[sp], U = body(S, { dn: 15, y1: 32 }), P = norm(48, 56, U), A = (l) => P.a(l), sh = (l, o = {}) => facet(cv, A(l), m, { k: 0.42, ...o });
  // みぎの うで・鏡の つるぎ
  const sword = () => {
    const [hx, hy, r] = swing3(S, [27.4, -45.6, 0.24], [28, -64, 0.7], [12, -42, -1.3]), h = U(hx, hy + S.down * 6), T = at(h[0], h[1], r - S.down * 0.3);
    const b = slab(cv, T.all([[-2.8, -4], [-2.7, -38], [1.4, -48], [2.8, -36], [2.8, -4]]), VEIL6.silver, { r: 0.3, bw: 2.6, bs: 0.95 }); cv.crease(T.all([[0.2, -5], [0.4, -40]]), 0.5, -0.3, { parts: [b] }); for (const y of [-12, -24]) { cv.part({ ol: 'none', clip: b, cast: false }); cv.poly(T.all([[-3, y], [3, y - 7], [3, y - 10], [-3, y - 3]]), WHITE, { n: [-0.2, -0.3] }); }
    limb(cv, T.all([[0, -3], [0, 5.6]]), 1.7, leather); ball(cv, T([0, 7]), 2.2, 2.2, t); slab(cv, T.all([[-7.6, -5.4], [0, -7], [7.6, -5.4], [6, -2.4], [-6, -2.4]]), t, { r: 0.6, bw: 1.4 });
    arm(cv, U(20, -65), h, m, [4.6, 4, 3.8], { bx: 2.4, by: 3 }); knuckle(cv, h, 4.2, m);
  };
  if (S.swing <= 0) sword();
  // 足（とがった かけら）
  for (const d of [-1, 1]) { const x = d * 9.6 + (d < 0 ? -S.hit * 5 : S.hit * 2), a = U(d * 8.6, -33), k = [mix(a[0], x, 0.5) + d * S.down * 6, mix(a[1], 0, 0.5)]; facet(cv, [[a[0] - 5.6, a[1]], [a[0] + 5.6, a[1]], [k[0] + 5.6, k[1] + 1], [k[0], k[1] + 3], [k[0] - 5.6, k[1] + 1]], m, { k: 0.42 }); facet(cv, [[k[0] - 5, k[1] + 1], [k[0], k[1] - 1.6], [k[0] + 5, k[1] + 1], [x + 5, -6], [x - 5, -6]], m, { k: 0.42 }); facet(cv, [[k[0], k[1] - 4.6], [k[0] + 4, k[1] - 0.4], [k[0], k[1] + 4.4], [k[0] - 4, k[1] - 0.4]], t, { k: 0.5 }); facet(cv, [[x - 7.6, -0.4], [x - 6.4, -5], [x, -8.4], [x + 6.4, -5], [x + 7.6, -0.4]], m, { k: 0.42, c: [x - 1, -4.6] }); }
  // どう: 左・右・下の かけら
  slab(cv, A([[0.31, 0.37], [0.69, 0.37], [0.66, 0.74], [0.34, 0.74]]), m, { r: 1, bw: 3, bias: -0.2 }); sh([[0.355, 0.63], [0.5, 0.57], [0.645, 0.63], [0.63, 0.745], [0.5, 0.77], [0.37, 0.745]]); sh([[0.3, 0.37], [0.42, 0.345], [0.515, 0.36], [0.485, 0.62], [0.35, 0.7], [0.32, 0.54]]); sh([[0.7, 0.37], [0.58, 0.345], [0.505, 0.36], [0.515, 0.62], [0.65, 0.7], [0.68, 0.54]]);
  { const ids = [cv.cur - 13, cv.cur]; void ids; const a = P(0.385, 0.43), b = P(0.35, 0.58), c = P(0.6, 0.44); for (const [p, q] of [[a, [3, 7]], [b, [1.6, 5]], [c, [2, 7]]]) { cv.part({ ol: 'none', cast: false }); cv.poly([[p[0] - q[0], p[1] + q[1]], [p[0] + q[0] * 0.2, p[1] - q[1]], [p[0] + q[0], p[1] - q[1] * 0.8], [p[0] - q[0] * 0.1, p[1] + q[1]]], WHITE, { n: [-0.2, -0.2] }); } }
  limb(cv, curve(A([[0.35, 0.635], [0.5, 0.66], [0.65, 0.635]]), 4), 1.5, t); facet(cv, A([[0.5, 0.42], [0.56, 0.5], [0.5, 0.58], [0.44, 0.5]]), t, { k: 0.55 }); { const p = P(0.5, 0.5), g = ball(cv, p, 2.8, 3.4, WHITE, { ol: 'soft', cast: false }); void g; dot(cv, p[0], p[1], 1.6, 2, EYEC[sp][1]); }
  // ひだりの うで・たて
  { const h = U(-29 - S.hit * 1, -46 + S.breath * 0.6 - S.wind * 3); arm(cv, U(-20, -65), h, m, [4.6, 4, 3.8], { bx: -2, by: 1 }); const T = at(h[0], h[1] + 0.6, -0.05, 1), e = [[-6.6, -11], [0, -13], [6.6, -11.4], [7.2, 4], [1, 12.4], [-7, 5]]; slab(cv, T.all(e.map(([x, y]) => [x * 1.22, y * 1.16])), t, { r: 1.2, bw: 2 }); const i = facet(cv, T.all(e.map(([x, y]) => [x * 0.86, y * 0.86])), m, { k: 0.4, ol: 'soft' }); void i; shine(cv, [cv.cur, cv.cur - 1, cv.cur - 2, cv.cur - 3, cv.cur - 4, cv.cur - 5], [[...T([-2, -4]), 1.6, 6, 0.4]], 0.8); }
  // かた
  for (const d of [-1, 1]) { const Q = P.m(d); facet(cv, Q.a([[0.13, 0.345], [0.24, 0.335], [0.32, 0.39], [0.265, 0.475], [0.14, 0.445]]), m, { k: 0.46 }); const e = Q(0.22, 0.4); facet(cv, [[e[0], e[1] - 3.4], [e[0] + 2.4, e[1]], [e[0], e[1] + 3.4], [e[0] - 2.4, e[1]]], t, { k: 0.5 }); }
  // かぶと
  const H = at(...P(0.5, 0.235), S.hurt * 0.12 + S.down * 0.14 - S.hit * 0.05 + S.sway * 0.012, 1); facet(cv, H.all([[-4.6, -11.4], [-1.4, -16], [0, -25], [1.4, -16], [4.6, -11.4]]), t, { k: 0.5 });
  const G0 = [[-7.8, -12.6], [7.8, -12.6], [13.4, -4.6], [13, 6], [11.4, 14], [0, 16.4], [-11.4, 14], [-13, 6], [-13.4, -4.6]]; facet(cv, H.all(G0), m, { k: 0.5, c: H([0, 0]), flat: 0.45 }); slab(cv, H.all([[-10.4, -3.4], [10.4, -3.4], [10, 3], [0, 4.4], [-10, 3]]), DARK, { r: 0.8, bw: 0.8 }); lamps(cv, S, [[...H([-4.4, -0.2]), -1], [...H([4.4, -0.2]), 1]], { rx: 2.6, ry: 1.7, cols: EYEC[sp], tilt: 0.12 });
  limb(cv, H.all([[-11, -4.4], [0, -5.4], [11, -4.4]]), 1.1, t, { cast: false }); for (const [x, y, q] of [[-7, 8.6, 4], [5, 9, 3]]) { const p = H([x, y]); cv.part({ ol: 'none', cast: false }); cv.poly([[p[0] - 1, p[1] + q], [p[0] + 0.6, p[1] - q], [p[0] + 2, p[1] - q], [p[0] + 0.4, p[1] + q]], WHITE, { n: [-0.2, -0.2] }); }
  if (S.swing > 0) sword();
};
const shardFx = twinkle([[-13, -61, 4, 0], [16, -38, 3, 0.45], [38, -88, 3.4, 0.7], [-32, -54, 2.4, 0.25]], '#ffffff');

// ───── かがみのかけら: 金の ふちの ひし形の 鏡に 目が ひとつ
const smallShard = (m) => (cv, S) => {
  const u = hover(S, { b: 1.8, drop: 1.6, dive: 2, fwd: 6 }), c = u(0, -39), T = at(c[0], c[1], S.sway * 0.04 + S.hurt * 0.26 - S.hit * 0.2 + S.wind * 0.14 + S.down * 0.3, 1 - S.down * 0.08), E = [[0, -30.6], [26.4, 0], [0, 29.6], [-26.4, 0]];
  slab(cv, T.all(E), gold, { r: 2, bw: 3, bs: 0.95 }); for (const [x, y] of E) { const p = T([x * 0.9, y * 0.9]); ball(cv, p, 2.5, 2.5, gold); dot(cv, p[0] - 0.6, p[1] - 0.7, 0.8, 0.7, '#ffffff'); }
  const f0 = cv.cur + 1, id = facet(cv, T.all(E.map(([x, y]) => [x * 0.78, y * 0.78])), m, { k: 0.5, flat: 0.72, ol: 'soft' }), ids = Array.from({ length: cv.cur - f0 + 1 }, (_, i) => f0 + i); void id;
  cv.part({ ol: 'none', clip: ids, cast: false }); cv.poly(T.all([[-15, -2], [1.6, -21], [6, -15.6], [-10, 3.4]]), WHITE, { n: [-0.2, -0.2] }); cv.part({ ol: 'none', clip: ids, cast: false }); cv.poly(T.all([[6, 16], [16.4, 3.6], [18, 5.6], [8, 17.6]]), WHITE, { n: [-0.2, -0.2] });
  goggle(cv, S, T([0.4, 0.4]), 1, { rx: 7.4, ry: 7.6, iris: '#1a1026', low: '#6a5a9a', pr: 0.56, look: [0.14, 0.1], lid: S.wind || S.hit ? 0.24 : 0, tilt: 0, skin: m, rim: '#2a2440' });
  for (const [x, y, r, p] of [[23, -25, 4, 0], [-25, 22, 3.4, 0.5]]) { const q = T([x, y + Math.sin((S.t + p) * 6.283) * 1.6]); facet(cv, [[q[0], q[1] - r * 1.4], [q[0] + r, q[1]], [q[0], q[1] + r * 1.4], [q[0] - r, q[1]]], m, { k: 0.5 }); }
};
const smallFx = (g, S) => { g.ell(0, -2, 13, 2, '#1a1a40', 0.3); twinkle([[24, -62, 3.4, 0], [-26, -18, 3, 0.45], [-15, -56, 2.4, 0.75]], '#ffffff')(g, S); };

// ───── うつし身: 人の 形を した 鏡の かげ（顔は うつらない）
const CPM = soft(['#4e6ea4', '#6a8ab8', '#8aace0', '#aacaf2', '#d0e6ff', '#ffffff'], '#324a76', [-0.44, -0.1, 0.26, 0.62, 0.9]);
function mirrorCopy(cv, S) {
  const U = body(S, { dn: 12, y1: 26 }), P = norm(40, 48, U), w = S.sway;
  for (const d of [-1, 1]) { const x = d * 7.4 + (d < 0 ? -S.hit * 4 : S.hit * 2), a = U(d * 7, -20); lump(cv, [[a[0] - 4.6, a[1]], [a[0] + 4.6, a[1]], [x + 4.2, -7], [x + 5, -0.8], [x - 5, -0.8], [x - 4.2, -7]], CPM, { k: 3 }); }
  for (const d of [-1, 1]) { const h = U(d * (18 + S.raise * 3), -31 - S.raise * 12 - (d < 0 ? S.hit * 6 : 0)); arm(cv, U(d * 11.6, -56), h, CPM, [4.2, 3.6, 3], { bx: d * 2, by: 0 }); ball(cv, h, 3.4, 3.4, CPM); }
  const id = lump(cv, P.a([[0.36, 0.36], [0.5, 0.345], [0.64, 0.36], [0.685, 0.42], [0.67, 0.6], [0.7, 0.8], [0.5, 0.825], [0.3, 0.8], [0.33, 0.6], [0.315, 0.42]]), CPM), G = glow(cv, id); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(P.a([[0.36, 0.78], [0.45, 0.35], [0.52, 0.35], [0.43, 0.78]]), WHITE, { n: [-0.1, -0.1] }); G(P(0.6, 0.7), 3, 9, '#ffffff', 0.45, 0.16); crack(cv, id, curve(P.a([[0.33, 0.6], [0.5, 0.62], [0.67, 0.6]]), 4), 0.5, 0.3);
  slab(cv, P.a([[0.44, 0.3], [0.56, 0.3], [0.57, 0.36], [0.43, 0.36]]), CPM, { r: 0.6, bw: 1.6, ol: 'soft' });
  const H = at(...P(0.5, 0.215), S.hurt * 0.14 + w * 0.02, 1), c = H([-2, -2]), h = lump(cv, H.all(mirror([[0, -10.8], [7, -9], [10, -2.4], [9, 5], [4.6, 9.6], [0, 10.8]])), CPM, { sph: [c[0], c[1], 13, 13] }); cv.part({ ol: 'none', clip: h, cast: false }); cv.poly(H.all([[-7, 5], [0, -11], [4, -10], [-3.4, 7]]), WHITE, { n: [-0.1, -0.1] });
}
const copyFx = (g, S) => { for (const [y, p] of [[-20, 0], [-52, 0.5]]) { const k = (S.t + p) % 1; g.ell(0, y - k * 14, 20 - k * 4, 2.4, '#dff0ff', 0.4 * Math.sin(k * Math.PI), true); } twinkle([[10, -78, 4, 0], [-16, -40, 2.6, 0.5]], '#ffffff')(g, S); };

// ───── 鏡のうつし身: 金の わくの 立ち鏡から、目の 光る かげが 出て くる
const FR = M6(['#46320e', '#6a4e1c', '#8c6e30', '#a88a4a', '#d6ba72', '#fff0c0'], '#2c1f0a', [-0.4, -0.04, 0.34, 0.7, 0.92]), GLS = soft(['#365678', '#4a6e90', '#6692b6', '#82b2d4', '#a4cce6', '#e8f6ff'], '#2a4460', [-0.7, -0.4, -0.1, 0.3, 0.8]), SIL = soft(['#0e1626', '#172138', '#202e4c', '#2e4064', '#4a6088', '#8aa4c8'], '#080e1a', [-0.4, 0, 0.4, 0.76, 0.95]);
function utsushimi(cv, S) {
  const sx = 1 + S.hurt * 0, k = S.sway * 0.008 + S.hurt * 0.05 + S.down * 0.05, T = at(0, -5, k, 1), Q = (x, y) => T([(x - 0.5) * 80 * sx, (y - 1) * 112 + 5]), A = (l) => l.map(([x, y]) => Q(x, y)), hit = S.hit, ov = S.breath * 0.01 + hit * 0.08 + S.wind * -0.04;
  // 足
  slab(cv, [[-25, -0.8], [-25, -6.4], [-17, -12], [-15, -18], [15, -18], [17, -12], [25, -6.4], [25, -0.8]], FR, { r: 2, bw: 3 }); limb(cv, curve([[-22, -6.8], [0, -9], [22, -6.8]], 4), 1.3, FR, { cast: false }); for (const d of [-1, 1]) ball(cv, [d * 21.4, -3.8], 3.2, 3, FR);
  // わく（上が まるい）
  const dome = (r, b) => [...arc(0, 0, r * 0.84, r * 0.56, 180, 360, 18).map(([x, y]) => Q(0.5 + x, 0.33 + y)), Q(0.5 + r * 0.84, b), Q(0.5 - r * 0.84, b)];
  slab(cv, dome(0.5, 0.875), FR, { r: 1, bw: 4.6, bs: 0.95 }); for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI, p = Q(0.5 + Math.cos(a) * 0.388, 0.33 + Math.sin(a) * 0.252); ball(cv, p, i % 2 ? 1.6 : 2.2, i % 2 ? 1.6 : 2.2, FR, { ol: 'soft', cast: false }); } for (const d of [-1, 1]) for (const y of [0.46, 0.62, 0.78]) { const p = Q(0.5 + d * 0.388, y); cv.part({ ol: 'soft', cast: false }); cv.poly([[p[0], p[1] - 3.4], [p[0] + 1.8, p[1]], [p[0], p[1] + 3.4], [p[0] - 1.8, p[1]]], FR, { n: 'bevel', bw: 1.2 }); }
  const gl = slab(cv, dome(0.385, 0.83), GLS, { r: 0.8, bw: 3.4, bs: 0.7, bias: -0.12 }), G = glow(cv, gl);
  cv.part({ ol: 'none', clip: gl, cast: false }); const w1 = cv.cur; cv.poly(A([[0.215, 0.42], [0.36, 0.17], [0.45, 0.15], [0.24, 0.62]]), WHITE, { n: [-0.1, -0.1] }); cv.part({ ol: 'none', clip: gl, cast: false }); cv.poly(A([[0.235, 0.76], [0.5, 0.15], [0.53, 0.155], [0.255, 0.8]]), WHITE, { n: [-0.1, -0.1] }); G(Q(0.74, 0.72), 4, 12, '#dff2ff', 0.5, 0.4); void w1;
  // 鏡の 面の さざなみ（かげの 足もと）
  const B = (x, y) => { const p = Q(0.55, 0.62); const q = Q(x, y); return [p[0] + (q[0] - p[0]) * (1 + ov * 1.4), p[1] + (q[1] - p[1]) * (1 + ov)]; }, V = (l) => l.map(([x, y]) => B(x, y));
  const g0 = [gl, gl + 1, gl + 2];
  { const p = Q(0.56, 0.81); for (const r of [1, 0.66]) cv.glaze(p[0], p[1], 19 * r, 4 * r, '#e8f8ff', 0.5, { parts: g0 }); }
  // かげの 人
  const dn = S.down * 0.06;
  const hR = B(0.75 + hit * 0.02, 0.66 + dn - S.raise * 0.1), hL = B(0.36 - hit * 0.1, 0.69 + dn - hit * 0.2 - S.raise * 0.04);
  arm(cv, B(0.65, 0.54 + dn), hR, SIL, [3.8, 3.2, 2.6], { bx: 1.4, by: -1 }); ball(cv, hR, 2.9, 2.9, SIL);
  const id = lump(cv, V([[0.5, 0.485 + dn], [0.62, 0.485 + dn], [0.675, 0.54 + dn], [0.665, 0.68], [0.69, 0.835], [0.43, 0.835], [0.455, 0.68], [0.445, 0.54 + dn]]), SIL, { k: 3 }); folds(cv, id, [V([[0.52, 0.6], [0.5, 0.72], [0.49, 0.82]]), V([[0.6, 0.6], [0.615, 0.72], [0.625, 0.82]])], 0.6); cv.glaze(...B(0.47, 0.66), 1.3, 13, '#6a8ab8', 0.6, { parts: [id], rot: 0.06 });
  arm(cv, B(0.47, 0.54 + dn), hL, SIL, [3.8, 3.2, 2.6], { bx: -1.4, by: -1 }); ball(cv, hL, 3 + hit, 3 + hit, SIL); for (const a of [-2.6, -2.1, -1.6]) limb(cv, [hL, [hL[0] + Math.cos(a) * (4.6 + hit * 2), hL[1] - Math.sin(a) * (4.6 + hit * 2)]], [1.2, 0.7], SIL, { cast: false });
  const H = at(...B(0.56, 0.4 + dn), S.hurt * 0.14 - hit * 0.08 + S.sway * 0.03, 1 + ov * 0.8), hc = H([-2, -2]), h = lump(cv, H.all(mirror([[0, -9.4], [5.8, -7.8], [8.2, -1.6], [7.2, 4.4], [3.4, 8.4], [0, 9]])), SIL, { sph: [hc[0], hc[1], 11, 12] }); for (const d of [-1, 1]) { const p = H([d * 3, 0.4]); cv.glaze(p[0], p[1], 3.4, 2.8, '#5ad8ff', 0.5, { parts: [h] }); } lamps(cv, S, [[...H([-3, 0.4]), -1], [...H([3, 0.4]), 1]], { rx: 1.7, ry: 1.4, cols: ['#3ab8e8', '#9af0ff', '#ffffff'], tilt: 0.1 });
  // てっぺんの 玉
  { const p = Q(0.5, 0.055); for (const d of [-1, 1]) limb(cv, curve([[p[0] + d * 2, p[1] + 2.6], [p[0] + d * 7, p[1] + 0.6], [p[0] + d * 9.6, p[1] + 4.6]], 5), 1.5, FR); const b = ball(cv, p, 4.6, 4.6, FR); glow(cv, b)([p[0] - 1.4, p[1] - 1.6], 1.6, 1.2, '#ffffff', 0.9); }
}
const mirrorFx = (g, S) => { twinkle([[24, -88, 4, 0], [-22, -76, 3, 0.45], [20, -30, 2.4, 0.7]], '#dff2ff')(g, S); if (S.hit) for (const r of [16, 24]) g.ell(-14, -40, r * 0.5, r, '#bfe8ff', 0.25, true); };

// ───── 水のろう: 人を とじこめる 大きな 水の たま。まわりに うろこの ような 波・中は すきとおる・したに しずく
const PW = soft(['#103a68', '#18508a', '#2468a8', '#327fc0', '#56a8de', '#c8ecff'], '#0c2c52', [-0.5, -0.2, 0.12, 0.5, 0.88]);
function waterPrison(cv, S) {
  const cx = S.hurt * 2 - S.hit * 1, cy = -45 - S.breath * 0.8 + S.wind * 1.4 + S.down * 6, sq = 1 + S.breath * 0.016 + S.hit * 0.05 - S.wind * 0.04 - S.down * 0.12 + S.hurt * 0.03, wob = (n, a, r, p) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.283, k = r + a * Math.sin(t * 5 + S.t * 6.283 + p) + a * 0.6 * Math.sin(t * 3 - S.t * 6.283); return [cx + Math.cos(t) * k * (2 - sq), cy + Math.sin(t) * k * sq * 1.02]; });
  // しずく
  for (const [x, p] of [[-9, 0], [7, 0.5], [16, 0.75]]) { const q = (S.t + p) % 1, y = Math.min(-2.6, cy + 38 + q * 6), r = 1.5 + q * 1; cv.part({ ol: 'line', cast: false }); cv.poly(shape([[x + cx, y - r * 2.6], [x + cx + r, y - r * 0.4], [x + cx, y + r * 0.9], [x + cx - r, y - r * 0.4]], 3), PW, { n: 'sphere' }); }
  const id = lump(cv, wob(40, 0.32, 37.8, 0), PW, { raw: true, sph: [cx - 6, cy - 7, 45, 45] }), in1 = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(wob(36, 0.34, 30, 1), soft(['#3e94d0', '#54aee2', '#70c4f0', '#8cd6f8', '#b4e8ff', '#ffffff'], '#2c7cb8', [-0.6, -0.3, 0, 0.4, 0.9]), { n: 'sphere', sph: [cx - 5, cy - 6, 42, 42], cx: 0.7, bias: 0.02 }); const all = [id, in1], G = glow(cv, all);
  G([cx - 2, cy - 1], 21, 20, '#c4ecff', 0.5);
  // 水の ながれ（ゆっくり まわる すじ）
  for (const [r, a, L, c] of [[34, 0.3, 1.1, 1], [34, 2.5, 0.9, 1], [34, 4.3, 1, 1], [26, 1.4, 0.8, 0], [25, 3.5, 0.9, 0]]) { const s = a + S.t * 1.05, P = Array.from({ length: 10 }, (_, i) => { const t = s + (i / 9) * L; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r * sq]; }); cv.crease(P, 0.9, c ? 0.32 : 0.16, { parts: all }); cv.crease(P.map(([x, y]) => [x + 0.6, y + 1.6]), 0.6, -0.16, { parts: all }); }
  // てり・あわ
  G([cx - 13.6, cy - 21], 8, 4, '#ffffff', 0.95, -0.46); G([cx - 23, cy - 10], 2.4, 5, '#ffffff', 0.9, 0.36); G([cx + 21, cy + 17], 2, 8, '#ffffff', 0.8, 0.6);
  for (const [x, y, r, p] of [[8, -18, 2.6, 0], [15, -5, 1.8, 0.3], [-9, 17, 2.2, 0.55], [5, 23, 1.6, 0.8], [-17, 6, 1.5, 0.15]]) { const q = (S.t + p) % 1, b = [cx + x + Math.sin(q * 6.28) * 1.2, cy + y - q * 5]; cv.part({ ol: 'none', cast: false }); cv.poly(arc(b[0], b[1], r, r, 0, 345, 12), M6(['#5cb4e4', '#7cc8f0', '#a0dcfa', '#c8ecff', '#ecfaff', '#ffffff']), { n: 'sphere', sph: [b[0] + r, b[1] + r, r * 2, r * 2] }); dot(cv, b[0] - r * 0.36, b[1] - r * 0.4, r * 0.34, r * 0.3, '#ffffff'); }
}
const prisonFx = (g, S) => { g.ell(0, -45, 42, 42, '#8ad4ff', 0.08 + 0.03 * S.breath, true); twinkle([[26, -74, 3.4, 0], [-30, -24, 2.6, 0.5]], '#ffffff')(g, S); };

const shardE = (sp, v) => ({ size: [48, 56], u: 2, pad: [7, 5], kind: 'swing', paint: shardGuard(sp, VEIL6[v]), over: shardFx }), smallE = (v) => ({ size: [36, 36], u: 2, pad: [5, 4], kind: 'dash', paint: smallShard(VEIL6[v]), over: smallFx });
export const D1CG = {
  royal_mummy: { size: [48, 58], u: 2, pad: [10, 4], kind: 'swing', paint: royalMummy, over: royalFx },
  prison_guard: { size: [46, 62], u: 2, pad: [13, 5], kind: 'swing', paint: prisonGuard, over: guardFx },
  card_soldier: { size: [42, 56], u: 2, pad: [13, 6], kind: 'swing', paint: cardSoldier },
  c10d_copy: { size: [40, 48], u: 2, pad: [3, 2], kind: 'cast', paint: mirrorCopy, over: copyFx },
  utsushimi: { size: [40, 56], u: 2, pad: [4, 3], kind: 'cast', paint: utsushimi, over: mirrorFx },
  water_prison: { size: [40, 44], u: 2, pad: [4, 4], kind: 'cast', paint: waterPrison, over: prisonFx },
};
// 「<魔物の id>~<まくの 色>」（render/c10d-art.js と おなじ 名前）
for (const v of Object.keys(VEIL6)) { const q = v === 'silver' ? '' : `~${v}`; for (const sp of Object.keys(TRIM6)) D1CG[sp + q] = shardE(sp, v); D1CG[`c10d_shard_s${q}`] = smallE(v); }
void pits; void ouch; void fang; void starPts; void clamp; void star4; void mouthIn; void gem6;
