// こまかい 魔物 その3 の つづき: ゆうれい・ランプ・カエル・砂嵐・鏡・影（どうぐは mon-fine-d3.js）
import { M6, tone, gem6, shape, at, curve, mirror, lock, ink, dot, arc, ouch, blush, mouthIn, tongue, mix } from './mon-fine-kit.js';
import { eyeOf } from './mon-fine-rig2.js';
import { gold, soft, crisp, pose, glow, smile, maw, eyes, star, twinkle, rise, fadeOut, imps, puffs } from './mon-fine-d3.js';

const bronze = tone('bronze'), silver = tone('silver');
// ───── 青火の魂: さびしそうな 青い 火の たま。まわりに 小さな 火の こ
const BF = soft(['#122c80', '#1a40a8', '#265ccc', '#347ee8', '#5cacf8', '#c0ecff'], '#0c1e5c'), BF2 = soft(['#2060c8', '#2c7ee4', '#40a0f8', '#60bcff', '#98dcff', '#f4fdff'], '#184898'), BF3 = soft(['#60b4f0', '#88d0fc', '#b0e8ff', '#d4f8ff', '#ffffff', '#ffffff'], '#3078c0');
export const drop = (T, w, h, b = 0) => T.all([[0, 0], [-w * 0.7, -h * 0.08], [-w, -h * 0.3], [-w * 0.72, -h * 0.56], [-w * 0.26 + b * 0.3, -h * 0.8], [b, -h, 1], [w * 0.24 + b * 0.4, -h * 0.74], [w * 0.72, -h * 0.54], [w, -h * 0.3], [w * 0.7, -h * 0.08]]);
export const tinyFire = (cv, x, y, k, S, p = 0, m = [BF, BF2, BF3]) => { const f = Math.sin((S.t + p) * 6.283), T = at(x, y + f * 1.4, f * 0.08, k); cv.part({ ol: 'line', cast: false }); cv.poly(crisp(drop(T, 4.6, 13, f * 1.4), 3), m[0], { n: 'sphere' }); cv.part({ ol: 'none', cast: false }); cv.poly(crisp(drop(at(x, y + f * 1.4 - 0.8 * k, f * 0.08, k), 3, 8.4, f), 3), m[1], { n: 'sphere' }); cv.part({ ol: 'none', cast: false }); cv.ell(x, y + f * 1.4 - 3 * k, 1.6 * k, 1.8 * k, m[2]); };
function blueSoul(cv, S) {
  const U = pose(S, { h: 96, fly: 1.2, go: 9, fall: 0 }), f = S.sway, g = S.sway2, V = (l) => l.map(([x, y, c]) => { const p = U(x, y), k = Math.max(0, (-y - 36) / 60) ** 1.3; return [p[0] + f * 3 * k, Math.min(-0.8, p[1]), c]; });
  tinyFire(cv, -33, -46, 1, S, 0); tinyFire(cv, 32, -74, 0.8, S, 0.4); tinyFire(cv, 35, -38, 0.9, S, 0.7);
  const id = cv.part({ ol: 'line' }), c = U(-1, -30), G = glow(cv, id);
  cv.poly(crisp(V([[0, -0.6], [-12, -3], [-21.6, -11], [-25.6, -24], [-23.6, -38], [-17, -50], [-10.6, -61], [-12 + g, -71, 1], [-4, -66], [4, -79], [12 + g * 1.4, -95, 1], [12, -79], [13.4, -70], [18 + g, -76, 1], [18, -60], [21.4, -46], [25, -34], [25, -20], [20, -9], [11, -2.6]]), 5), BF, { n: 'sphere', sph: [c[0], c[1], 28, 40] });
  const i2 = cv.part({ ol: 'none', clip: id, cast: false }), c2 = U(-1, -25); cv.poly(crisp(V([[0, -3], [-13, -6], [-20, -15], [-20.6, -28], [-15, -40], [-9, -48], [-8.6, -57, 1], [-2.6, -54], [3, -66], [7, -80, 1], [8, -64], [11, -54], [15, -58, 1], [15.6, -46], [19.6, -34], [20.6, -22], [15, -8]]), 5), BF2, { n: 'sphere', sph: [c2[0], c2[1], 23, 30] });
  cv.part({ ol: 'none', clip: i2, cast: false }); cv.poly(crisp(V([[-3, -40], [-1, -48], [2.6, -54], [5.6, -66, 1], [6, -52], [8, -44], [4, -39]]), 4), BF3, { n: 'sphere' });
  for (const [x, y, x2, y2] of [[-22, -20, -17, -44], [22, -18, 20, -44]]) cv.crease(curve(V([[x, y], [mix(x, x2, 0.5) - 1, mix(y, y2, 0.5)], [x2, y2]]), 5), 0.9, 0.2, { parts: [id] });
  G(U(0, 0), 1, 1, '#ffffff', 0); glow(cv, i2)(U(0, -8), 14, 5, '#c8fbff', 0.55); glow(cv, i2)(U(-10, -38), 4.4, 3, '#ffffff', 0.8, -0.7); glow(cv, i2)(U(-15.4, -31), 1.2, 2.4, '#ffffff', 0.7, 0.2);
  const H = at(...U(0, -23), S.hurt * 0.12 + f * 0.03, 1);
  eyes(cv, S, H, 9, -1, 7, 9.4, { iris: ['#102c80', '#2c64d0', '#a0e8ff'], lid: 0.24, tilt: -0.26, rim: '#101c50', white: '#f4fdff' });
  for (const d of [-1, 1]) { ink(cv, curve(H.all([[d * 4, -9.4], [d * 8.4, -8.4], [d * 13.4, -5.4]]), 4), '#101c50', 4); blush(cv, ...H([d * 14.4, 6]), 3, 1.8, '#ff9ad4', 0.8); }
  if (S.open > 0.25) maw(cv, H, 0, 6.6, 3, 4.6); else ink(cv, curve(H.all([[-2.6, 8.6], [0, 7], [2.6, 8.6]]), 4), '#101c50', 3);
}
const soulFx = (g, S) => { g.ell(0, -34, 36, 40, '#58b0ff', 0.1 + 0.03 * S.breath, true); rise(g, S, [[-14, -64, 0], [16, -66, 0.4], [-25, -22, 0.7], [24, -14, 0.2]], ['#a8e8ff', '#54b4ff'], 13, 1.3); if (S.raise > 0.5) for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.3, r = 38 - S.hit * 12; g.ell(Math.cos(a) * r, -34 + Math.sin(a) * r, 2, 2, i % 2 ? '#d8f6ff' : '#74c4ff', 0.8, true); } };

// ───── ランプの精: 古い ランプに 宿った 炎の 精。びっくり顔。星くずランプの精は 流れ星の 青い 光と すいしょうの ランプ
const LF = soft(['#a83410', '#d0501a', '#f06c1c', '#ff8c2c', '#ffb454', '#ffeec0'], '#702008'), LF2 = soft(['#e8961c', '#f8b42c', '#ffd054', '#ffe07c', '#fff0b0', '#ffffff'], '#b0601c'), BR = soft(['#6a4210', '#94661c', '#c08c2e', '#e2b448', '#f8dc84', '#fffbe0'], '#44280a', [-0.4, -0.06, 0.3, 0.66, 0.9]);
const SL = soft(['#0c5088', '#1470ac', '#2494d0', '#3cb8ec', '#74dcfc', '#e4fbff'], '#0a3c64'), SL2 = soft(['#3c9ccc', '#58b6e0', '#78ccee', '#9cdef6', '#c8f4ff', '#ffffff'], '#247ca8'), SB = soft(['#1c5070', '#2e7898', '#4a9cbc', '#6cbcd8', '#aae0f0', '#ffffff'], '#123850', [-0.4, -0.06, 0.3, 0.66, 0.9]);
const lampOf = (o) => (cv, S) => {
  const U = pose(S, { h: 72, sq: 0.7, go: 6 }), f = S.sway, g = S.sway2, fr = -S.hit * 4 + S.wind * 2 + S.hurt * 2, V = (l) => l.map(([x, y, c]) => { const p = U(x, y), k = Math.max(0, (-y - 30) / 40); return [p[0] + f * 2.2 * k + fr * k, p[1], c]; });
  // とって
  { const P = curve([U(-18, -16), U(-26, -21), U(-29, -14), U(-25, -7), U(-17, -8)], 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.7 + 0.8 * Math.sin(Math.PI * i / n)), o.b); cv.part({ ol: 'line', cast: false }); cv.ell(...U(-26.4, -21.6), 2.4, 2.4, o.b2); }
  // 台・ランプの 体・そそぎ口
  cv.part({ ol: 'line' }); cv.poly(shape([[-13, -1.6], [-11, -4.4], [-6, -6], [6, -6], [11, -4.4], [13, -1.6], [11, -0.4], [-11, -0.4]], 4), o.b, { n: 'sphere' });
  const b = cv.part({ ol: 'line', cast: true }), bc = U(-3, -14), G = glow(cv, b);
  cv.poly(shape(U.all([[-15, -20.6], [-8, -22.6], [8, -22.6], [16, -20], [22, -20.4], [27, -25.4], [30, -26], [30.4, -23.4], [26, -16], [20, -9], [12, -5], [0, -3.8], [-12, -5], [-20, -10], [-20.6, -16]]), 4), o.b, { n: 'sphere', sph: [bc[0], bc[1], 25, 13] });
  { cv.part({ ol: 'none', clip: b, cast: false }); const P = curve(U.all([[-21, -13], [-8, -9.6], [6, -9.6], [22, -14]]), 5); cv.stroke(P, 1.1, o.b2); } G(U(-12, -17), 3.8, 1.7, '#ffffff', 0.85, -0.3); G(U(23, -19.4), 3.4, 0.9, '#ffffff', 0.7, -0.5);
  star(cv, U(1, -9.6), 3.4, o.star, { q: 0.5 });
  cv.part({ ol: 'line' }); cv.poly(shape(U.all([[-12, -20], [-10, -23.6], [0, -25], [10, -23.6], [12, -20], [0, -18.6]]), 4), o.b2, { n: 'sphere' });
  if (o.facet) for (const [x, k] of [[-13, -1], [-6, 0], [9, 0], [15, 1]]) { cv.crease(U.all([[x, -20], [x + k * 2 - 1, -13], [x * 0.8, -5]]), 0.5, x % 2 ? 0.24 : -0.2, { parts: [b] }); }
  // 炎
  const id = cv.part({ ol: 'line', cast: true }), c = U(-1, -40), up = S.breath + S.raise * 3;
  cv.poly(crisp(V([[0, -21], [-8, -23], [-14, -31], [-15.6, -41], [-12, -50.6], [-9.6 + g, -58, 1], [-6, -55.6], [-3, -62], [1.4 + g * 1.4, -72 - up, 1], [4, -61], [6.4, -56], [10.6 + g, -60, 1], [11.4, -51], [15.4, -42], [14.4, -32], [9, -24]]), 4), o.f, { n: 'sphere', sph: [c[0], c[1], 18, 27] });
  const i2 = cv.part({ ol: 'none', clip: id, cast: false }), c2 = U(-1, -36); cv.poly(crisp(V([[0, -23], [-7, -25.4], [-11, -33], [-11, -42], [-7, -49], [-3, -52.6], [1 + g, -60 - up * 0.6, 1], [3.6, -52.4], [7.4, -49], [11, -42], [10.6, -32], [7, -25.4]]), 4), o.f2, { n: 'sphere', sph: [c2[0], c2[1], 13, 20] });
  glow(cv, i2)(U(0, -26), 7, 3, '#ffffff', 0.5); glow(cv, id)(U(-10.6, -46), 1.4, 4, '#ffffff', 0.5, 0.3);
  if (o.sky) for (const [x, y, r] of [[-9, -52, 1.7], [9, -51, 1.4], [0.6, -57.6, 1.9], [-12.4, -36, 1.3], [12.4, -36, 1.4]]) star(cv, U(x, y), r * (0.8 + 0.3 * S.breath), silver, { ol: 'none', flat: true, q: 0.4 });
  const H = at(...U(0, -39), S.hurt * 0.12 + f * 0.03, 1);
  eyes(cv, S, H, 4.8, -0.6, 6, 7.6, { iris: o.iris, lid: 0.02, tilt: -0.04, rim: o.rim, white: '#fffef8' });
  for (const d of [-1, 1]) blush(cv, ...H([d * 8, 5]), 2, 1.3, o.cheek, 0.7);
  maw(cv, H, 0, 4.6, 1.8 + S.open * 0.8, 2.8 + S.open * 2.2, { m: o.mouth, tongue: false });
  // 手（小さな 火の 手）
  for (const d of [-1, 1]) { const h = U(d * (18 + S.raise * 1), -34 - S.raise * 9 - S.ear * 1.4 + (d < 0 ? S.hit * -2 : 0)); cv.part({ ol: 'line' }); cv.poly(crisp([[h[0] - d * 5, h[1] + 4], [h[0] - d * 1, h[1] + 4], [h[0] + d * 2.6, h[1] + 1], [h[0] + d * 3 + g * 0.6, h[1] - 5.6, 1], [h[0] - d * 0.6, h[1] - 2.4]], 4), o.f, { n: 'sphere' }); }
};
const lampP = lampOf({ f: LF, f2: LF2, b: BR, b2: gold, star: gem6('#e8443c'), iris: ['#a8380c', '#ec7a1c', '#ffd070'], rim: '#6a2408', cheek: '#ff5a3a', mouth: M6(['#7a1c10', '#a02c18', '#c84428', '#e06038', '#f08858', '#ffc090'], '#5a1408') });
const starLampP = lampOf({ f: SL, f2: SL2, b: SB, b2: silver, star: gold, facet: true, sky: true, iris: ['#0c5a90', '#2ca0d8', '#b4f4ff'], rim: '#0c3c64', cheek: '#ff9ad4', mouth: M6(['#0c4468', '#14608c', '#2080ac', '#38a0c8', '#64c0dc', '#a0e4f0'], '#08304c') });
const lampFx = (g, S) => { g.ell(0, -42, 26, 32, '#ffb040', 0.12 + 0.04 * S.breath, true); rise(g, S, [[-12, -56, 0], [11, -58, 0.5], [3, -66, 0.25]], ['#ffd848', '#ff9428'], 13, 1.2); if (S.hit) for (const [r, c, a] of [[7, '#ff6a20', 0.5], [4.8, '#ffb030', 0.8], [2.8, '#fff4b0', 0.95]]) g.ell(-28, -46, r, r, c, a, true); };
const starLampFx = (g, S) => { g.ell(0, -42, 26, 32, '#8ae8ff', 0.12 + 0.04 * S.breath, true); twinkle([[25, -60, 4.4, 0], [-26, -56, 2.6, 0.4], [28, -34, 2.2, 0.7], [-23, -4, 3, 0.2], [16, -4, 3.6, 0.55]], '#e8fbff')(g, S); if (S.hit) for (let i = 0; i < 6; i++) g.star(-12 - i * 3.6, -52 + i * 3, 4 - i * 0.4, i % 2 ? '#8ae8ff' : '#ffffff'); };

// ───── 月の幽霊: 月の 夜に さまよう 白い ころも。ずきんに 三日月、両手で 満月の 玉を かかえる
const MG = soft(['#4c62a0', '#6c84c0', '#8ea8dc', '#b0c8f2', '#d8e6fd', '#ffffff'], '#30427a'), MGI = M6(['#0a1030', '#10183e', '#182250', '#222e66', '#30407e', '#4c60a4'], '#060a20'), MOON = soft(['#b0781c', '#d49c30', '#f0c050', '#fcdc7c', '#fff2b4', '#ffffff'], '#6e4812');
function moonGhost(cv, S) {
  const U = pose(S, { h: 100, fly: 1.3, go: 8, fall: 2 }), f = S.sway, g = S.sway2, rz = S.raise, V = (l) => l.map(([x, y, c]) => { const p = U(x, y), k = Math.max(0, (y + 60) / 60) ** 1.2; return [p[0] + (x < 0 ? f : g) * 2.6 * k, Math.min(-0.6, p[1]), c]; });
  // そでの うしろ
  for (const d of [-1, 1]) { const u = rz * 14 + S.wind * 4, id = cv.part({ ol: 'line' }); cv.poly(crisp(V([[d * 9, -68], [d * 20, -62 - u * 0.4], [d * 31, -48 - u], [d * 39, -31 - u, 1], [d * 33, -33 - u], [d * 32.6, -25 - u, 1], [d * 27, -30 - u], [d * 23, -21 - u, 1], [d * 19, -30 - u * 0.5], [d * 12, -40]]), 4), MG, { n: 'sphere', bias: -0.06 }); for (const k of [0, 1]) cv.crease(curve(V([[d * 14, -60], [d * 23, -48 - u * 0.6], [d * (33 - k * 7), -33 - u]]), 4), 0.6, -0.2, { parts: [id] }); }
  // ころも
  const id = cv.part({ ol: 'line', cast: true }), c = U(-2, -40), G = glow(cv, id);
  cv.poly(crisp(V([[-12, -74], [12, -74], [20, -54], [24, -36], [25, -20], [22, -7, 1], [17, -14], [12, -1, 1], [6, -12], [-1, -2.6, 1], [-7, -12], [-13, -1, 1], [-17, -14], [-24, -9, 1], [-25, -22], [-23, -38], [-20, -54]]), 4), MG, { n: 'sphere', sph: [c[0], c[1], 30, 44] });
  for (const [a, b, e] of [[-10, -15, -19], [-4, -6, -8], [4, 5, 5], [11, 15, 18]]) { const P = curve(V([[a, -34], [b, -22], [e, -9]]), 5); cv.crease(P, 0.8, -0.18, { parts: [id] }); cv.crease(P.map(([x, y]) => [x + 1.8, y]), 0.6, 0.16, { parts: [id] }); }
  // ずきん
  const H = at(...U(0, -74), f * 0.03 + S.hurt * 0.14 - S.hit * 0.06, 1), h = cv.part({ ol: 'line', cast: true }), hc = H([-2, -2]);
  cv.poly(crisp(H.all([[-19, 14], [-19.6, 2], [-15, -11], [-7, -20.6], [1.4 + g, -27 - S.ear, 1], [7.4, -20], [15, -11], [19.6, 2], [19, 14], [10, 19], [0, 21], [-10, 19]]), 4), MG, { n: 'sphere', sph: [hc[0], hc[1], 22, 24] });
  for (const d of [-1, 1]) cv.crease(curve(H.all([[d * 3, -21], [d * 12.6, -9], [d * 15.4, 6]]), 5), 0.6, -0.18, { parts: [h] }); glow(cv, h)(H([-10, -11]), 1.7, 5.4, '#ffffff', 0.9, 0.66);
  cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all(mirror([[0, -11.6], [8, -8.6], [12, 1], [9.6, 10.4], [0, 14]])), 4), MGI, { n: [0.1, 0.1] });
  cv.part({ ol: 'soft', cast: false }); cv.stroke(curve(H.all([...mirror([[0, -12], [8.4, -8.8], [12.5, 1], [10, 10.8], [0, 14.6]]), [0, -12]]), 4), 0.8, silver);
  { const p = H([0, -16.4]); cv.part({ ol: 'line', cast: false }); cv.poly([...arc(p[0], p[1], 4.4, 4.4, -20, 200, 14), ...arc(p[0], p[1] - 2, 3.5, 3.3, 180, 0, 12)], MOON, { n: [-0.2, -0.3] }); }
  for (const d of [-1, 1]) { const p = H([d * 4.8, 1]); if (S.shut) ink(cv, curve([[p[0] - 2.6, p[1]], [p[0], p[1] + 1.4], [p[0] + 2.6, p[1]]], 4), '#7ce8ff', 3); else if (S.hurt) ouch(cv, p[0], p[1], 2.6, d, '#9cf0ff', 3); else { dot(cv, p[0], p[1], 3.3, 4, '#2a90d8'); dot(cv, p[0], p[1], 2.5, 3.2, '#7ce8ff'); dot(cv, p[0] - 0.5, p[1] - 0.8, 1.2, 1.6, '#ffffff'); } }
  if (S.open > 0.25) { cv.part({ ol: 'none', cast: false }); cv.ell(...H([0, 8.4]), 1.8, 1.4 + S.open, M6(['#30508c', '#3c64a4', '#4c7cc0', '#64a0dc', '#8cc8f4', '#d0f0ff'])); }
  // 満月の 玉と 手
  { const p = U(0, -43 - rz * 5 - S.breath * 0.8), q = cv.part({ ol: 'line', cast: true }); cv.ell(p[0], p[1], 11.6, 11.6, MOON); for (const [x, y, r] of [[4, -3, 2.4], [6, 4, 1.8], [-2, 6, 2.2], [0, -7, 1.4]]) cv.glaze(p[0] + x, p[1] + y, r, r * 0.86, '#c89030', 0.55, { parts: [q] }); cv.glaze(p[0] - 4.4, p[1] - 4.6, 3, 2.4, '#ffffff', 0.85, { parts: [q], rot: -0.6 });
    for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(crisp([[p[0] + d * 19, p[1] - 5], [p[0] + d * 12, p[1] - 1], [p[0] + d * 10, p[1] + 4], [p[0] + d * 14, p[1] + 8], [p[0] + d * 21, p[1] + 7]], 3), MG, { n: 'sphere' }); for (const k of [-1, 0, 1]) { const a = 0.5 + k * 0.42; cv.part({ ol: 'line', cast: false }); cv.stroke([[p[0] + d * 13, p[1] + 5], [p[0] + d * (13 - Math.cos(a) * 5), p[1] + 5 + k * 2.4 + 1]], [2, 1.4], MG); } } }
}
const mgFx = (g, S) => { fadeOut(g, -26, -1, 0.42); g.ell(0, -44 - S.raise * 5, 22, 22, '#fff0a8', 0.16 + 0.05 * S.breath + S.raise * 0.15, true); twinkle([[33, -90, 3.6, 0], [-36, -70, 3.4, 0.45], [-30, -12, 2.4, 0.7], [36, -16, 2, 0.25]], '#ffffff')(g, S); };

// ───── からからガエル: 水が かれて ひからびた カエル。ひびわれた 皮・ねむそうな 目・長い した
const FR = M6(['#553a22', '#7e5832', '#aa7e48', '#caa062', '#e4c68c', '#fceec8'], '#2e1e14', [-0.46, -0.14, 0.18, 0.58, 0.9]), FRB = M6(['#8a6c44', '#b0925e', '#d4bc84', '#ecdaa8', '#fcf2d0', '#ffffff'], '#4e3a24'), FRD = M6(['#3c2618', '#5a3c24', '#7c5632', '#9c7444', '#bc965e', '#e4c890'], '#241610');
const crack = (cv, id, l, d = -0.42) => { for (const P of l) { cv.crease(P, 0.42, d, { parts: [id] }); cv.crease(P.map(([x, y]) => [x + 0.7, y + 0.8]), 0.36, 0.2, { parts: [id] }); } };
function dryFrog(cv, S) {
  const U = pose(S, { h: 76, sq: 1.3, go: 9 }), A = (l) => U.all(l), jump = S.hit * 2;
  // うしろ足
  for (const d of [-1, 1]) {
    cv.part({ ol: 'line' }); cv.poly(shape([[d * 16, -1], [d * 18, -4.6], [d * 27, -7], [d * 36, -6.4], [d * 42, -3.6], [d * 43.4, -0.6], [d * 30, -0.4]], 4), FR, { n: 'sphere' }); for (const x of [31, 37]) cv.crease([[d * x, -5], [d * (x + 1), -0.6]], 0.5, -0.4, { parts: [cv.cur] });
    const id = cv.part({ ol: 'line' }); cv.poly(shape(A([[d * 14, -26], [d * 26, -35], [d * 38, -30], [d * 43, -19], [d * 39, -9], [d * 28, -5], [d * 17, -8]]), 4), FR, { n: 'sphere' });
    crack(cv, id, [A([[d * 40, -24], [d * 35, -21], [d * 34, -16]]), A([[d * 35, -21], [d * 30, -22]]), A([[d * 27, -12], [d * 31, -9]])]); for (const [x, y, r] of [[30, -28, 1.7], [37, -14, 1.4], [24, -20, 1.2]]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...U(d * x, y), r, r * 0.8, FRD); }
  }
  // どう・はら
  const b = cv.part({ ol: 'line' }); cv.poly(shape(A(mirror([[0, -44], [18, -42], [25, -30], [25, -16], [18, -6], [0, -4]])), 4), FR, { n: 'sphere' });
  { const q = cv.part({ ol: 'soft', clip: b, cast: false }); cv.poly(shape(A(mirror([[0, -36], [15, -34], [20, -22], [15, -8], [0, -6]])), 4), FRB, { n: 'sphere' }); crack(cv, q, [A([[-14, -24], [-7, -22], [-3, -17], [4, -19], [10, -15], [15, -17]]), A([[-3, -17], [-5, -9]]), A([[4, -19], [6, -26], [3, -31]]), A([[-7, -22], [-9, -29]]), A([[10, -15], [9, -9]])]); }
  // まえ足
  for (const d of [-1, 1]) { const x = d * 21, l = d < 0 ? S.hit * 3 : 0, s = U(d * 20, -34), k = U(d * 23.6, -18), h = [x - l * 2, -4 - l]; cv.part({ ol: 'line' }); cv.stroke(curve([s, k, h], 5), [6, 5.6, 5.2, 4.8, 4.4, 4, 3.8, 3.6, 3.6, 3.6, 3.6], FR); const id = cv.cur; crack(cv, id, [[[k[0] - 2, k[1] - 4], [k[0] + 1, k[1]], [k[0] - 1, k[1] + 4]]]); for (const q of [-1, 0, 1]) { cv.part({ ol: 'line', cast: false }); cv.stroke([[h[0], h[1] + 1], [h[0] + q * 6, h[1] + 2.4]], [2.2, 1.5], FR); cv.part({ ol: 'soft', cast: false }); cv.ell(h[0] + q * 6.6, h[1] + 2.4, 2.1, 1.7, FRB); } }
  // 頭
  const H = at(...U(0, -48 + S.breath * -0.4), S.hurt * 0.08 - S.hit * 0.03, 1);
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(...H([d * 18.6, -12]), 13, 14.4, FR); }
  const h = cv.part({ ol: 'line', cast: true }), hc = H([-2, -3]);
  cv.poly(shape(H.all(mirror([[0, -13], [9, -12], [20, -10], [31, -5], [35.6, 3], [32, 11], [20, 16], [0, 17.4]])), 4), FR, { n: 'sphere', sph: [hc[0], hc[1], 40, 21] });
  { cv.part({ ol: 'none', clip: h, cast: false }); cv.poly(shape(H.all([[-34, 5], [-18, 8.6], [0, 9.6], [18, 8.6], [34, 5], [28, 16], [0, 19], [-28, 16]]), 4), FRB, { n: 'sphere', sph: [hc[0], hc[1], 42, 26], bias: -0.1 }); }
  crack(cv, h, [H.all([[-26, -4], [-20, -2], [-17, 2]]), H.all([[24, -6], [21, -1], [25, 2]]), H.all([[-6, -12], [-3, -8], [-6, -4]]), H.all([[-3, -8], [2, -7]])]); for (const [x, y, r] of [[-29, 0, 1.8], [29, 0, 1.6], [6, -9, 1.7], [10, -6, 1.1], [-12, -7, 1.4]]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...H([x, y]), r, r * 0.8, FRD); }
  for (const x of [-3.4, 3.4]) dot(cv, ...H([x, 1]), 0.9, 0.7, '#3a2416');
  // 口・した
  const op = S.open, mo = H([0, 7]); if (op > 0.2) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-26, 5], [0, 7], [26, 5], [18, 9 + op * 5], [0, 10 + op * 7], [-18, 9 + op * 5]]), 4), mouthIn, { n: [0, 0.1] }); } else ink(cv, curve(H.all([[-32, 2.4], [-28, 5.4], [-14, 7], [0, 7.4], [14, 7], [28, 5.4], [32, 2.4]]), 5), '#3a2416', 4);
  { const w = S.sway * 1.6, L = S.hit, P = L ? curve([mo, [mo[0] - 14, mo[1] + 4], [mo[0] - 30 * L, mo[1] + 3], [mo[0] - 38 * L, mo[1] - 2]], 7) : curve([[mo[0] - 1, mo[1] + 0.4], [mo[0] - 1.6, mo[1] + 7], [mo[0] + 3 + w * 0.4, mo[1] + 13], [mo[0] + 10 + w, mo[1] + 13]], 6), n = P.length - 1; cv.part({ ol: 'line', cast: true }); cv.stroke(P, P.map((_, i) => (i / n > 0.8 ? 3.4 : 2.9)), tongue); cv.crease(P.slice(1, -3), 0.5, -0.3, { parts: [cv.cur] }); cv.part({ ol: 'soft', cast: false }); cv.ell(P[n][0], P[n][1], 4.2, 3.6, tongue); cv.glaze(P[n][0] - 1.2, P[n][1] - 1.4, 1.4, 0.9, '#ffffff', 0.8, { parts: [cv.cur] }); }
  // 目（半分 とじた まぶた）
  for (const d of [-1, 1]) { const p = H([d * 18.6, -11]); eyeOf(cv, S, p, 17, 17, d, { iris: ['#3a1c10', '#6e3c1c', '#c88a44'], lid: S.wind ? 0.5 : 0.36, tilt: -0.12, pupil: 'round', rim: '#2e1e14', white: '#fff8e4', pr: 0.62 }); if (!S.hurt && !S.shut) { cv.part({ ol: 'line', cast: false }); const q = S.wind ? 1.4 : -2; cv.poly([...arc(p[0], p[1] - 1, 11.6, 13.4, 188, 352, 12), H([d * 18.6 + 10, -11 + q])].concat(curve(H.all([[d * 18.6 + 10, -11 + q - 0.6], [d * 18.6, -13 + q], [d * 18.6 - 10, -11 + q - 0.6]]), 4)), FRD, { n: 'sphere' }); cv.crease(arc(p[0], p[1] + 1, 9, 9.6, 215, 325, 8), 0.5, -0.24, { parts: [cv.cur] }); } }
}
const frogFx = (g, S) => { for (const [x, y, p] of [[-38, -40, 0], [38, -44, 0.4], [6, -66, 0.7]]) { const q = (S.t + p) % 1; g.ell(x, y + q * 14, 1, 0.8, '#ecdaa8', 0.8 * (1 - q)); } };

// ───── 砂嵐の精: 砂の つむじ風。光る 目、まわりを まわる 砂の 輪が 2つ
const SW = soft(['#5e4426', '#84623a', '#aa8450', '#caa66e', '#e6cc98', '#fff6d8'], '#40301c'), SWL = M6(['#a8875a', '#ccab78', '#e8cf9c', '#f8e8c0', '#fffbe4', '#ffffff'], '#6a5232');
function sandSpirit(cv, S) {
  const U = pose(S, { h: 96, sq: 0.8, go: 12, fall: 0 }), t = S.t, cx = (y) => Math.sin(t * 6.283 + y * 0.05) * 1.6 * (-y / 60) + Math.sin(y * 0.09) * 1.6 - (y > -30 ? (30 + y) * 0.12 : 0), wd = (y) => 4.6 + 26 * Math.max(0, -y / 90) ** 1.35, V = (x, y) => { const p = U(x + cx(y), y); return [p[0], Math.min(-0.6, p[1])]; };
  const ring = (y, rx, ry, a0, a1, r, tl) => { const c = V(0, y), P = arc(0, 0, rx, ry, a0, a1, 26).map(([x, z]) => [c[0] + x, c[1] + z + x * tl]), n = P.length - 1; cv.part({ ol: 'line', cast: a0 < 90 }); cv.stroke(P, P.map((_, i) => r * (0.55 + 0.45 * Math.sin(Math.PI * i / n))), a0 < 90 ? SWL : SW); cv.crease(P.map(([x, z]) => [x, z + r * 0.4]), 0.5, -0.26, { parts: [cv.cur] }); };
  const k = 1 + S.hit * 0.06 - S.wind * 0.14 - S.down * 0.1; ring(-58, 54 * k, 9, 184, 356, 3.6, -0.06); ring(-30, 37 * k, 7, 184, 356, 3, 0.05);
  // 足もとの 砂
  cv.part({ ol: 'line' }); cv.poly(crisp([[-28, -1], [-20, -4.6], [-10, -7.4], [4, -7], [14, -4.6], [26, -1.6], [16, -0.6], [-18, -0.6]], 4), SW, { n: 'sphere' });
  // つつ: 横じまの 段を 下から
  const id = cv.part({ ol: 'line', cast: true }), L = [], R = [], N = 24; for (let i = 0; i <= N; i++) { const y = -2 - i * 3.65, j = (i % 4 === 1 ? 2 : i % 4 === 2 ? 1 : 0); L.push(V(-wd(y) - j, y)); R.unshift(V(wd(y) + j, y)); } cv.poly([...L, ...R], SW, { n: 'row', cx: 0.92, cy: 0 });
  for (let i = 0; i < 9; i++) { const y = -8 - i * 10 - ((t * 10) % 10), w = wd(y); if (y < -88) continue; const P = curve([V(-w * 0.98, y + 3.4), V(-w * 0.3, y + w * 0.2 + 2), V(w * 0.5, y - 1), V(w * 0.98, y - 5)], 6), n = P.length - 1; cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P, P.map((_, q) => 0.4 + (i % 2 ? 1 : 1.9) * Math.sin(Math.PI * Math.min(1, q / n * 0.85 + 0.1))), SWL); const b = cv.cur; cv.crease(P.map(([x, z]) => [x, z + 3.4]), 0.8, -0.24, { parts: [id, b] }); }
  // うえの 口
  { const c = V(0, -90), r = wd(-90); cv.part({ ol: 'line', cast: false }); cv.ell(c[0], c[1], r + 1.6, 7, SWL); cv.part({ ol: 'soft', cast: false }); cv.ell(c[0] + 0.6, c[1] + 0.8, r - 3, 4.8, M6(['#4a3620', '#5e4628', '#785c38', '#94764a', '#b49460', '#dcc090']), { n: [0.2, 0.5] }); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.stroke(arc(c[0] - 2, c[1] + 1.6, r * 0.5, 2.4, 180 + t * 60, 420 + t * 60, 14), 0.9, SW); }
  // 顔
  const H = at(...V(0, -66), S.hurt * 0.1 + S.sway * 0.03, 1);
  for (const d of [-1, 1]) { const p = H([d * 9.4, -1.6]); if (S.shut) ink(cv, curve([[p[0] - 4.4, p[1]], [p[0], p[1] + 2], [p[0] + 4.4, p[1]]], 5), '#8a3c10', 5); else if (S.hurt) ouch(cv, p[0], p[1], 4.4, d, '#8a3c10', 5); else { cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 6.2, 6, M6(['#7a3408', '#a84c0c', '#d87018', '#f09430', '#ffbc60', '#ffe8b0'], '#4a200c'), { n: [0.2, 0.3] }); dot(cv, p[0], p[1], 4.3, 4.2, '#ffc860'); dot(cv, p[0], p[1], 2.9, 2.9, '#fff4b8'); dot(cv, p[0] - 1, p[1] - 1.1, 1.3, 1.2, '#ffffff'); } if (S.wind || S.hit) { cv.part({ ol: 'soft', cast: false }); cv.poly(H.all([[d * 2, -3.4], [d * 15, -10.4], [d * 16, -6.4]]), SW, { n: [0, 0.2] }); } }
  { const q = 1 + S.open * 0.5 - S.shut * 0.2; cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-5 * q, 14 + q], [-3.8 * q, 8.4], [0, 6.6], [3.8 * q, 8.4], [5 * q, 14 + q], [0, 13 + q * 2.6]]), 4), M6(['#2a1a0c', '#3c2814', '#50381e', '#684a2a', '#866440', '#b08c5c'], '#1e120a'), { n: [0.1, 0.2] }); }
  ring(-58, 54 * k, 9, -4, 184, 4, -0.06); ring(-30, 37 * k, 7, -4, 184, 3.4, 0.05);
}
const stormFx = (g, S) => { const c = ['#eed6a4', '#d6b67e', '#fff2c8']; for (let i = 0; i < 14; i++) { const a = (S.t + i / 14) * 6.283, r = 34 + (i % 4) * 7, y = -12 - (i % 7) * 12; g.ell(Math.cos(a) * r, y + Math.sin(a) * r * 0.16, 1.2 + (i % 3) * 0.4, 1.2 + (i % 3) * 0.4, c[i % 3], 0.95); } twinkle([[44, -78, 3.2, 0, '#fff2c8'], [-46, -20, 2.4, 0.5, '#fff2c8']])(g, S); if (S.hit) for (const y of [-74, -54, -36]) g.line(curve([[-20, y], [-40, y + 4], [-58, y - 2]], 6), '#fff2c8', 0.8, 4); };

// ───── まどわしの鏡: むらさきの わくの 手鏡。こうもりの つばさ、鏡の 中で にやりと 笑う 顔
const FRM = soft(['#34185c', '#4e2684', '#6e3cac', '#9058d0', '#ba88ee', '#f0dcff'], '#200c3c', [-0.4, -0.06, 0.3, 0.66, 0.9]), GLS = soft(['#4c7cac', '#6c9ec8', '#90c0e0', '#b4dcf2', '#dcf4ff', '#ffffff'], '#305478'), WB = M6(['#1c0e30', '#2a1644', '#3c2060', '#502e7c', '#6c469c', '#a07cd0'], '#12081f');
function trickMirror(cv, S) {
  const U0 = pose(S, { h: 60, fly: 1.3, go: 9, fall: 0, sq: 0.4 }), r = S.sway * 0.05 + S.wind * 0.22 - S.hit * 0.2 + S.hurt * 0.16 + S.down * 0.36, c0 = U0(0, -37), T = at(c0[0], c0[1], r, 1), U = (x, y) => T([x, y + 37]);
  for (const d of [-1, 1]) imps(cv, U, S, d, { x: 17, X: 40, y: -36, h: 15, web: WB, bone: FRM });
  // え
  cv.part({ ol: 'line' }); cv.poly(shape([U(-3, -20), U(3, -20), U(2.6, -12), U(3.6, -6), U(2, -3), U(-2, -3), U(-3.6, -6), U(-2.6, -12)], 3), FRM, { n: 'sphere' }); for (const y of [-15.6, -12.6, -9.6]) cv.crease([U(-3.4, y + 0.8), U(3.4, y - 0.8)], 0.5, -0.3, { parts: [cv.cur] });
  cv.part({ ol: 'line' }); cv.ell(...U(0, -3.4), 4, 3.6, gold); cv.part({ ol: 'line' }); cv.poly(shape([U(-6.4, -20), U(0, -18), U(6.4, -20), U(5, -16.6), U(0, -15), U(-5, -16.6)], 3), gold, { n: 'sphere' });
  // わく
  const f = cv.part({ ol: 'line', cast: true }), p = U(0, -38); cv.ell(p[0], p[1], 19, 19, FRM); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + r; cv.crease([[p[0] + Math.cos(a) * 15, p[1] + Math.sin(a) * 15], [p[0] + Math.cos(a + 0.2) * 19, p[1] + Math.sin(a + 0.2) * 19]], 0.5, i % 2 ? -0.26 : 0.18, { parts: [f] }); } glow(cv, f)([p[0] - 11.6, p[1] - 11.6], 2, 5.4, '#ffffff', 0.7, 0.8);
  cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 15.4, 15.6, gold); const g0 = cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 14, 14.2, GLS, { bulge: 0.8 });
  const sh = S.idle ? (S.t * 34) % 34 - 17 : 0; for (const [o, w] of [[-5, 2.8], [1.6, 1]]) cv.glaze(p[0] + o + sh * 0.4, p[1] - 2, w, 15, '#ffffff', 0.6, { parts: [g0], rot: 0.5 }); glow(cv, g0)([p[0] + 5, p[1] + 8], 7, 4, '#c8a0ff', 0.4, -0.4);
  // 顔
  const H = at(p[0], p[1], r, 1);
  if (S.hurt && !S.shut) for (const d of [-1, 1]) ouch(cv, ...H([d * 5.4, -1.6]), 2.6, d, '#3c1a5c', 4); else for (const d of [-1, 1]) { if (S.shut) { ink(cv, curve(H.all([[d * 5.4 - 3, -1.4], [d * 5.4, 0.2], [d * 5.4 + 3, -1.4]]), 4), '#3c1a5c', 4); continue; } eyeOf(cv, S, H([d * 5.4, -1.8]), 6.6, 5.6, d, { iris: ['#c01c54', '#f83c74', '#ffa0c0'], white: '#3c1a5c', lid: 0.4, tilt: 0.24, pupil: 'round', pr: 0.4, rim: '#2a0e44' }); ink(cv, H.all([[d * 2, -4.4], [d * 9.4, -7.8]]), '#3c1a5c', 4); }
  if (S.open > 0.25) maw(cv, H, 0, 4, 5.4, 4 + S.open * 2.4, { fang: 2 }); else { const q = cv.part({ ol: 'line', cast: false }); cv.poly([...curve(H.all([[-7.4, 3], [-4, 5.4], [0, 6], [4, 5.4], [7.4, 3]]), 4), ...curve(H.all([[7.4, 3], [4.4, 8], [0, 9.4], [-4.4, 8], [-7.4, 3]]), 4)], M6(['#241038', '#30184a', '#3e205c', '#502c74', '#6c4494', '#9870c0'], '#1a0a2c'), { n: [0, 0.1] }); for (const d of [-1, 1]) { const w = H([d * 3.6, 5.6]); cv.part({ ol: 'none', clip: q, cast: false }); cv.poly([[w[0] - 1.2, w[1] - 0.6], [w[0] + 1.2, w[1] - 0.6], [w[0], w[1] + 2.2]], silver, { n: [-0.2, -0.4] }); } }
  // 金の かざり
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(...U(d * 19, -37), 3.2, 3.2, gold); } cv.part({ ol: 'line' }); cv.poly(crisp([U(-7, -55), U(-3, -58), U(0, -63 - 0.1), U(3, -58), U(7, -55), U(0, -53)], 3), gold, { n: 'sphere' }); cv.part({ ol: 'line', cast: false }); cv.ell(...U(0, -57), 2.4, 2.4, gem6('#f04c8c'));
}
const mirFx = (g, S) => { twinkle([[-22, -56, 3, 0], [24, -58, 2.4, 0.5, '#e4c4ff'], [12, -10, 2.2, 0.75, '#e4c4ff']])(g, S); if (S.raise > 0.4) { for (let i = 0; i < 12; i++) { const a = i * 0.5236; g.star(Math.cos(a) * 25 * S.raise - S.hit * 4, -38 + Math.sin(a) * 25 * S.raise, 3, i % 2 ? '#d8a0ff' : '#ffffff'); } g.ell(-S.hit * 4, -38, 14, 14, '#ffffff', 0.24, true); } };

// ───── さびしさのゆうれい: ひとりぼっちの なみだ。じぶんを だきしめて うつむく、大きな 灰むらさきの ゆうれい
const LG = soft(['#443e6a', '#5e588a', '#7e78aa', '#a09ac8', '#c8c2e4', '#fcfaff'], '#2e2a50'), LGH = M6(['#5c5684', '#7c76a4', '#9c96c4', '#beb8de', '#e2def4', '#ffffff'], '#332e58');
function lonelyGhost(cv, S) {
  const U = pose(S, { h: 96, fly: 1.4, go: 9, fall: 2 }), f = S.sway, g = S.sway2, V = (l) => l.map(([x, y, c]) => { const p = U(x, y), k = Math.max(0, (y + 40) / 40) ** 1.3; return [p[0] + g * 4 * k, Math.min(-0.8, p[1]), c]; });
  const id = cv.part({ ol: 'line' }), c = U(-2, -60), G = glow(cv, id);
  cv.poly(crisp(V([[0, -95], [-14, -93.6], [-27, -87], [-36, -75], [-38.6, -62], [-35, -49], [-26, -39], [-16, -33], [-11, -25], [-9.6, -17], [-5, -9], [2, -4], [9, -0.8, 1], [7, -7], [6.4, -13], [9, -21], [13, -30], [22, -36.4], [32, -45], [38, -57], [38, -70], [31, -83], [18, -92]]), 5), LG, { n: 'sphere', sph: [c[0], c[1], 42, 40] });
  for (const [a, b, y] of [[-12, 12, -26], [-8.6, 8, -17], [-3, 7, -10]]) cv.crease(curve(V([[a, y - 1], [(a + b) / 2, y + 2.6], [b, y - 3]]), 5), 0.8, -0.16, { parts: [id] });
  G(U(-15, -83), 8.6, 5, '#ffffff', 0.62, -0.5); G(U(-15, -84), 5, 2.8, '#ffffff', 0.7, -0.5); G(U(-30, -70), 1.8, 5, '#ffffff', 0.4, 0.3); G(U(14, -44), 16, 6, '#c8b8ff', 0.3, -0.3); G(U(34, -60), 1.6, 9, '#e8e0ff', 0.5, 0.06);
  const H = at(...U(0, -67), f * 0.03 + S.hurt * 0.1, 1), awake = S.wind || S.hit;
  if (awake) eyes(cv, S, H, 12.4, -4, 9.6, 11, { iris: ['#2c2458', '#5c4e9c', '#c0b4f4'], lid: 0.2, tilt: -0.3, rim: '#241c44' }); else for (const d of [-1, 1]) { if (S.hurt && !S.shut) { ouch(cv, ...H([d * 12.4, -3]), 4.6, d, '#241c44', 5); continue; } const P = curve(H.all([[d * 12.4 - 6.4, -5.6], [d * 12.4 - 3, -2.4], [d * 12.4, -1.4], [d * 12.4 + 3, -2.4], [d * 12.4 + 6.4, -5.6]]), 5); ink(cv, P, '#241c44', 6); for (const k of [-3.6, 0, 3.6]) ink(cv, H.all([[d * 12.4 + k, -1.6 - Math.abs(k) * 0.3], [d * 12.4 + k * 1.3, 0.8 - Math.abs(k) * 0.2]]), '#241c44', 2); }
  for (const d of [-1, 1]) { ink(cv, curve(H.all([[d * 6.6, -13.6], [d * 12, -12], [d * 18, -9]]), 4), '#4c4672', 4); blush(cv, ...H([d * 20, 3]), 4, 2.2, '#e89ac8', 0.5); }
  ink(cv, curve(H.all([[-3, 6.4], [0, 4.8], [3, 6.4]]), 4), '#241c44', 4); if (S.open > 0.3) maw(cv, H, 0, 4.4, 3.6, 5.4);
  // なみだ
  for (const [x, y, k] of [[-17.6, 1.6, 1], [16, 3, 0.7]]) { const T = at(...H([x, y + (S.idle ? ((S.t * 2 + k) % 1) * 3 : 0)]), 0, k); cv.part({ ol: 'line', cast: false }); cv.poly(crisp(T.all([[0, 6.6], [-3, 4.4], [-3, 1.4], [0, -4.4, 1], [3, 1.4], [3, 4.4]]), 4), M6(['#3a8ccc', '#58b0ec', '#84d0ff', '#b4e8ff', '#e4faff', '#ffffff'], '#265c94'), { n: 'sphere' }); }
  // じぶんを だきしめる うで
  for (const d of [1, -1]) { const o = S.hit * 13 + S.wind * 5 + S.raise * 3, a = U(d * 31.4, -58), h = U(d * (-5 + o * 1.5), -42 - o * 0.7 + (d < 0 ? 2 : 0)), e = U(d * (24 + o * 0.6), -44.6 - o * 0.3), P = curve([a, e, h], 7), n = P.length - 1; cv.part({ ol: 'line', cast: true, root: true }); cv.stroke(P, P.map((_, i) => 6 - (i / n) * 1.6), LGH); cv.crease(P.slice(2, -2).map(([x, y]) => [x, y + 3]), 0.6, -0.2, { parts: [cv.cur] }); cv.part({ ol: 'soft', cast: false }); cv.ell(h[0], h[1], 5.4, 4.6, LGH); for (const k of [-1.6, 0.4]) cv.crease([[h[0] - d * 4.6, h[1] + k], [h[0] - d * 0.6, h[1] + k + 0.4]], 0.4, -0.3, { parts: [cv.cur] }); }
}
const lonelyFx = (g, S) => { fadeOut(g, -30, -1, 0.5); g.ell(0, -62, 48, 42, '#b8a8f0', 0.08, true); for (const [x, y, p] of [[-42, -30, 0], [40, -24, 0.4], [-30, -16, 0.7]]) { const q = (S.t + p) % 1; g.ell(x, y + q * 10, 1.2, 1.8, '#84d0ff', 0.8 * Math.sin(q * 3.14)); } };

// ───── かげぼうし: 足もとの 影が 立ちあがった もの。とんがりぼうし、長い 手、光る 目と にやり顔
const KG = M6(['#06050c', '#0e0c18', '#181428', '#262040', '#4c3e80', '#a08ce4'], '#04030a', [-0.3, 0.1, 0.46, 0.74, 0.92]), KGR = M6(['#2c2250', '#443674', '#604e9c', '#8470c4', '#b4a2ec', '#ece4ff'], '#140e2a');
function kageBoushi(cv, S) {
  const U = pose(S, { h: 116, sq: 0.6, go: 14 }), f = S.sway, g = S.sway2, dn = S.down;
  // 足もとの 影（ゆれる）
  { const P = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, k = 1 + 0.07 * Math.sin(a * 3 + S.t * 6.283); P.push([Math.cos(a) * 29 * k, -5.4 + Math.sin(a) * 4.6 * k]); } cv.part({ ol: 'line' }); cv.poly(shape(P, 2), KG, { n: 'sphere', cx: 0.6 }); for (const [x, L] of [[-20, 9], [19, 7], [25, 5]]) lock(cv, [x, -5], [x + f, -5 - L * 0.6], [x - 1 + f * 1.4, -5 - L], 2.4, KG, { ol: 'line', tip: 0.2 }); }
  // 足
  for (const d of [-1, 1]) { const h = U(d * 6, -48), k = [h[0] + d * (1.4 + dn * 8), h[1] * 0.52], ft = [d * 8 - (d < 0 ? S.hit * 6 : 0), -5]; cv.part({ ol: 'line' }); cv.stroke(curve([h, k, ft], 5), [5.6, 5, 4.6, 4.3, 4.1, 4, 4, 4, 4.4, 5, 6], KG); }
  // うで: ほそく 長い。おそう 時に のびる
  const arm = (d) => { const q = d < 0 ? S.hit : S.hit * 0.4, up = S.wind * 34 + S.raise * 20, s = U(d * 11, -79), e = U(d * (24 + q * 4), -58 - up * 0.5 - q * 10), h = U(d * (29 + q * 7 - S.wind * 4) + g * 0.6, -31 - up - q * 26 + S.breath + dn * 14), P = curve([s, e, h], 7), n = P.length - 1; cv.part({ ol: 'line', root: true }); cv.stroke(P, P.map((_, i) => 4.4 - Math.sin(Math.PI * i / n) * 1.2 - (i / n) * 0.6), KG); cv.part({ ol: 'line' }); cv.ell(h[0], h[1], 4, 3.8, KG); const a0 = Math.atan2(h[1] - e[1], h[0] - e[0]); for (const k of [-0.62, -0.2, 0.2, 0.62]) { const a = a0 + k; lock(cv, h, [h[0] + Math.cos(a) * 5, h[1] + Math.sin(a) * 5], [h[0] + Math.cos(a - k * 0.5) * 11, h[1] + Math.sin(a - k * 0.5) * 11], 1.6, KG, { ol: 'line', tip: 0.25 }); } };
  arm(1); arm(-1);
  // どう（すそは ぼろぼろ）
  const id = cv.part({ ol: 'line', cast: true }), c = U(1, -62); cv.poly(crisp(U.all([[-6, -87], [6, -87], [13, -82], [13.4, -66], [15 + f * 0.6, -50], [15.4 + f, -39, 1], [9 + f, -44], [4 + f, -37, 1], [-1 + f, -44], [-6 + f, -37, 1], [-10 + f, -44], [-15.4 + f, -39, 1], [-14.4 + f * 0.6, -50], [-13.4, -66], [-13, -82]]), 4), KG, { n: 'sphere', sph: [c[0], c[1], 17, 32] });
  for (const [a, b] of [[-5, -8], [4, 7]]) cv.crease(curve([U(a, -74), U(b * 0.9, -58), U(b + f, -44)], 5), 0.7, 0.3, { parts: [id] });
  // くびまき
  { const p = U(6, -82); for (const [x, y] of [[26, -74], [23, -66]]) lock(cv, p, [p[0] + 8, p[1] + 1 + f], [p[0] + x - 6 + f * 2, U(0, y)[1] + g * 1.6], 3.4, KGR, { ol: 'line', tip: 0.35, root: false }); cv.part({ ol: 'line' }); cv.poly(shape(U.all([[-11, -86], [0, -83.6], [11, -86], [12, -80], [0, -76.6], [-12, -80]]), 4), KGR, { n: 'sphere' }); }
  // 頭・とんがりぼうし
  const H = at(...U(0, -92), f * 0.03 + S.hurt * 0.16 - S.hit * 0.1 + S.wind * 0.08, 1); cv.part({ ol: 'line' }); cv.poly(shape(H.all(mirror([[0, -9], [8, -7], [10.6, 0], [8, 7], [0, 9.6]])), 4), KG, { n: 'sphere' });
  if (S.shut) for (const d of [-1, 1]) ink(cv, curve(H.all([[d * 4.4 - 2.6, 0.6], [d * 4.4, 2], [d * 4.4 + 2.6, 0.6]]), 4), '#c8b8ff', 3); else if (S.hurt) for (const d of [-1, 1]) ouch(cv, ...H([d * 4.4, 0.4]), 2.6, d, '#d8ccff', 3); else for (const d of [-1, 1]) { const p = H([d * 4.4, 0.4]); dot(cv, p[0], p[1], 3.2, 2.7, '#7c5ce0', d * 0.3); dot(cv, p[0], p[1], 2.4, 1.9, '#d8ccff', d * 0.3); dot(cv, p[0] - d * 0.4, p[1], 0.9, 1.3, '#ffffff'); }
  { const o = S.open * 1.6, q = cv.part({ ol: 'none', cast: false }); cv.poly([...curve(H.all([[-6, 3.6], [-3, 5.6], [0, 6], [3, 5.6], [6, 3.6]]), 4), ...curve(H.all([[6, 3.6], [3.4, 7 + o], [0, 7.6 + o], [-3.4, 7 + o], [-6, 3.6]]), 4)], M6(['#b8a8f0', '#d8ccff', '#f0eaff', '#ffffff', '#ffffff', '#ffffff']), { n: [0, 0] }); for (const x of [-3, -1, 1, 3]) cv.crease(H.all([[x, 4], [x, 9]]), 0.24, -1, { parts: [q] }); }
  const hat = cv.part({ ol: 'line', cast: true }), hc = H([-2, -14]); cv.poly(crisp(H.all([[-14.6, -3.6, 1], [-9, -9], [-5, -16], [0 + f * 0.4, -24], [5 + f, -31 - S.ear, 1], [6.4 + f * 0.4, -20], [9, -10], [14.6, -4.6, 1], [6, -3.2], [-6, -2.6]]), 4), KG, { n: 'sphere', sph: [hc[0], hc[1], 13, 17] });
  { const P = curve(H.all([[-9.4, -7], [0, -5.2], [10, -7.8]]), 5); cv.part({ ol: 'soft', clip: hat, cast: false }); cv.stroke(P, 1.5, KGR); star(cv, H([-3.4, -6.6]), 2.6, gold); }
}
const kageFx = (g, S) => { g.ell(0, -6, 34, 6, '#6c50c8', 0.16, true); rise(g, S, [[-22, -10, 0], [20, -12, 0.4], [6, -8, 0.7], [-10, -40, 0.2], [14, -46, 0.55]], ['#4c3e80', '#8470c4'], 16, 1.5); if (S.hit) for (let i = 0; i < 6; i++) g.ell(-30 - i * 2, -64 + i * 6, 2.6, 1.8, '#a08ce4', 0.7, true); };

// ───── ひとがたの影: 人の 形を まねた 黒い 影。胸の 赤い 石から 光の ひびが 走る。足もとに 影の とげ
const HM = M6(['#08060a', '#121016', '#1e1a24', '#2e2838', '#544a68', '#a898c8'], '#050308', [-0.34, 0.02, 0.38, 0.7, 0.92]), RUBY = gem6('#e8202c');
function homShade(cv, S) {
  const U = pose(S, { h: 124, sq: 0.6, go: 12 }), f = S.sway, dn = S.down;
  const pud = (y, b) => { cv.part({ ol: 'line' }); cv.poly(shape([[-40, y], [-28, y - 5], [-8, y - 6.4], [14, y - 6], [32, y - 4.4], [41, y], [28, y + 2.6], [-26, y + 2.6]], 4), HM, { n: 'sphere', cx: 0.6, bias: b }); };
  pud(-4, -0.1);
  for (const [x, tx, ty, r] of [[-33, -42, -42, 3.6], [-24, -30, -34, 3], [33, 43, -46, 3.8], [25, 30, -36, 3], [-15, -19, -19, 2.4], [16, 20, -20, 2.4]]) { const k = 1 + S.wind * 0.12 + S.hit * 0.2 - dn * 0.5; lock(cv, [x, -4], [x + (tx - x) * 0.1, ty * 0.5 * k], [tx + f * 1.4, ty * k - S.ear], r, HM, { ol: 'line', tip: 0.12, root: false }); }
  for (const d of [-1, 1]) { const h = U(d * 8, -54), k = [h[0] + d * (1.6 + dn * 7), h[1] * 0.52], q = [d * 10.6 - (d < 0 ? S.hit * 6 : 0), -4]; cv.part({ ol: 'line' }); cv.stroke(curve([h, k, q], 5), [8.6, 8.2, 7.6, 7, 6.6, 6.4, 6.4, 6.2, 5.8, 5.4, 6], HM); cv.crease([[k[0] - 3.4, k[1] + 1], [k[0] + 1, k[1] + 2.6], [k[0] + 3.4, k[1]]], 0.5, 0.36, { parts: [cv.cur] }); }
  const arm = (d) => { const q = d < 0 ? S.hit : 0, up = S.wind * 20 * (d < 0 ? 1 : 0.4) + S.raise * 10, s = U(d * 18, -92), e = U(d * (26 + q * 5), -72 - up * 0.5 - q * 6), h = U(d * (25 + q * 14), -51 - up - q * 24 + dn * 6); cv.part({ ol: 'line' }); cv.stroke(curve([s, e, h], 5), [7.4, 7, 6.6, 6, 5.6, 5.4, 5.6, 5.4, 5, 4.4, 4], HM); cv.part({ ol: 'line' }); cv.ell(h[0], h[1] + 0.6, 4.6, 4.8, HM); const a0 = Math.atan2(h[1] - e[1], h[0] - e[0]); for (const k of [-0.7, -0.24, 0.24, 0.7]) { const a = a0 + k; lock(cv, [h[0] + Math.cos(a) * 2, h[1] + Math.sin(a) * 2], [h[0] + Math.cos(a) * 6, h[1] + Math.sin(a) * 6], [h[0] + Math.cos(a - k * 0.6) * 11, h[1] + Math.sin(a - k * 0.6) * 11], 2, HM, { ol: 'line', tip: 0.18 }); } ink(cv, curve([U(d * 20, -90), [e[0] - d, e[1] - 4], [e[0] + d, e[1] + 3], [mix(e[0], h[0], 0.5), mix(e[1], h[1], 0.5)]], 2), '#a81824', 2); };
  arm(1); if (!S.hit) arm(-1);
  const id = cv.part({ ol: 'line', cast: true }), c = U(-1, -78); cv.poly(shape(U.all(mirror([[0, -102], [9, -100], [19, -97], [23, -90], [20, -76], [15.6, -62], [15.6, -52], [9, -48], [0, -47]])), 4), HM, { n: 'sphere', sph: [c[0], c[1], 24, 32] });
  for (const d of [-1, 1]) { cv.crease(curve(U.all([[d * 17, -86], [d * 9, -78], [d * 1.6, -80]]), 5), 0.7, 0.3, { parts: [id] }); for (const y of [-68, -60]) cv.crease(curve(U.all([[d * 10, y - 1], [d * 5, y + 1], [d * 1, y]]), 4), 0.6, 0.26, { parts: [id] }); } cv.crease(U.all([[0, -72], [0, -52]]), 0.6, 0.26, { parts: [id] });
  // 赤い ひび
  for (const l of [[[4, -90], [9, -94], [8, -97], [14, -98]], [[-4, -90], [-8, -92], [-11, -97], [-16, -96]], [[5, -83], [10, -79], [9, -74], [14, -68]], [[-5, -83], [-9, -78], [-7, -72], [-12, -64]], [[0, -80], [2, -73], [-1.4, -67], [1, -58]]]) { ink(cv, U.all(l), '#8c1420', 4); ink(cv, U.all(l), '#ff5a48', 2); }
  { const p = U(0, -86), k = 6.4 + S.breath * 0.3 + S.raise; cv.part({ ol: 'line', cast: false }); cv.poly(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283 + 0.39; return [p[0] + Math.cos(a) * (k + 1.8), p[1] + Math.sin(a) * (k + 1.8)]; }), HM, { n: 'bevel', bw: 1.6 }); cv.part({ ol: 'line', cast: false }); cv.poly(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283; return [p[0] + Math.cos(a) * k, p[1] + Math.sin(a) * k * 1.06]; }), RUBY, { n: 'bevel', bw: k * 0.5 }); cv.glaze(p[0] - 2, p[1] - 2.2, 1.8, 1.4, '#ffffff', 0.9, { parts: [cv.cur] }); }
  // 頭
  const H = at(...U(0, -110), S.hurt * 0.16 - S.hit * 0.1 + S.wind * 0.08 + dn * 0.2 + f * 0.015, 1), h = cv.part({ ol: 'line', cast: true }), hc = H([-1.6, -2]); cv.poly(shape(H.all(mirror([[0, -13], [8, -11.4], [12, -4], [11, 4], [7, 10.4], [0, 13]])), 4), HM, { n: 'sphere', sph: [hc[0], hc[1], 14, 15] });
  ink(cv, H.all([[3, -13], [5, -9], [3.4, -6.4], [6, -3.6]]), '#a81824', 2);
  for (const d of [-1, 1]) { const p = H([d * 5, -0.6]); if (S.shut) ink(cv, H.all([[d * 2.4, 0.4], [d * 8, -0.8]]), '#c82434', 3); else if (S.hurt) ouch(cv, p[0], p[1], 2.8, d, '#ff5a5a', 3); else { cv.part({ ol: 'none', cast: false }); cv.poly(H.all([[d * 1.8, 1], [d * 4, -2], [d * 9, -4.2], [d * 7.6, 1.2], [d * 4.6, 2.2]]), M6(['#8c0c1c', '#c01828', '#f02c38', '#ff5a54', '#ff9a88', '#ffffff']), { n: [0, -0.1] }); dot(cv, p[0] - d * 0.2, p[1] - 0.2, 1, 1, '#ffe8c8'); } }
  { const o = S.open * 1.8, P = [[-6.4, 4.6], [-4.4, 6.4], [-2.2, 5.2], [0, 7], [2.2, 5.2], [4.4, 6.4], [6.4, 4.6]]; if (o > 0.4) { cv.part({ ol: 'none', cast: false }); cv.poly(H.all([...P, ...P.slice().reverse().map(([x, y], i) => [x * 0.86, y + o + (i % 2) * 1.2])]), M6(['#5a0814', '#8c1020', '#c01c2c', '#e84048', '#ff8078', '#ffd0c0']), { n: [0, 0.2] }); } ink(cv, H.all(P), '#ff5a54', 4); }
  if (S.hit) arm(-1);
  pud(-2.4, 0);
}
const homFx = (g, S) => { g.ell(0, -86, 15 + S.breath, 15 + S.breath, '#ff3040', 0.2 + 0.08 * S.breath + S.raise * 0.2, true); rise(g, S, [[-26, -12, 0], [24, -14, 0.5], [4, -10, 0.75]], ['#3a2a48', '#6a2438'], 18, 1.7); if (S.raise > 0.3) for (let i = 0; i < 8; i++) { const a = i * 0.785; g.star(Math.cos(a) * 26 * S.raise, -84 + Math.sin(a) * 26 * S.raise, 2.6, '#ff8a80'); } if (S.hit) for (let i = 0; i < 3; i++) g.line(curve([[-34 - i * 4, -96 + i * 3], [-50 - i * 2, -80 + i * 3], [-42 - i * 4, -58 + i * 3]], 6), '#ff7a70', 0.8, 3); };

// ───── 根っこのこびと: 木の ねっこの 小さな 精。ふた葉が ぴょこん、どんぐりの ような まるい 頭
const RT = M6(['#3a2414', '#5c3c20', '#845c34', '#a87c4a', '#caa06c', '#f0d4a0'], '#24160e'), RTD = M6(['#2c1a10', '#44290f', '#5e3a1a', '#7a5028', '#9c6e40', '#d0a474'], '#1c100a'), LV = M6(['#1c5a28', '#2e8034', '#4aa840', '#74cc54', '#b0ec84', '#f0ffd0'], '#123c1c');
function rootSprite(cv, S) {
  const U = pose(S, { h: 92, sq: 1.2, go: 8 }), f = S.sway, g = S.sway2, hop = S.hit * 4, dn = S.down;
  const root = (P0, r0, r1, m = RTD) => { const P = curve(P0, 6), n = P.length - 1; cv.part({ ol: 'line', root: true }); cv.stroke(P, P.map((_, i) => r0 + (r1 - r0) * (i / n)), m); for (const k of [0.4, 0.7]) { const p = P[Math.round(k * n)]; cv.crease([[p[0] - 2.4, p[1]], [p[0] + 2.4, p[1] + 0.8]], 0.4, -0.26, { parts: [cv.cur] }); } return P[n]; };
  for (const [x, e] of [[-3, -9], [3, 9], [-7, -21], [7, 22]]) { const p = root([U(x, -24), U(x * 1.5 + e * 0.2, -14), [e, -2.8 - (Math.abs(e) > 12 ? 0 : hop * 0.5)]], 5, 2.8); if (Math.abs(e) > 12) lock(cv, p, [p[0] + Math.sign(e) * 3, p[1] + 1], [p[0] + Math.sign(e) * 7, p[1] + 2.2], 2, RTD, { tip: 0.3 }); }
  for (const d of [-1, 1]) { const u = S.wind * 10 + S.raise * 9 - S.hit * (d < 0 ? 2 : 0), h = U(d * (24 + (d < 0 ? S.hit * 4 : 0)), -33 - u + S.ear * -1 + dn * 6), e = U(d * 17, -40 - u * 0.4); root([U(d * 9, -36), e, h], 3.6, 2.6, RT); for (const k of [-0.6, 0.3, 1]) lock(cv, h, [h[0] + d * 3, h[1] + k * 3], [h[0] + d * (5 - Math.abs(k)), h[1] + 1.4 + k * 5], 1.6, RT, { ol: 'soft', tip: 0.35 }); }
  const b = cv.part({ ol: 'line' }), bc = U(-1, -34); cv.poly(shape(U.all(mirror([[0, -48], [8, -46], [13.6, -37], [13, -27], [7, -19], [0, -17]])), 4), RT, { n: 'sphere', sph: [bc[0], bc[1], 15, 17] });
  for (const [a, e, y] of [[-8, 7, -29], [-11, 10, -36], [-6, 9, -23]]) cv.crease(curve(U.all([[a, y], [(a + e) / 2, y + 2], [e, y - 0.6]]), 4), 0.5, -0.24, { parts: [b] }); glow(cv, b)(U(-5, -40), 2.6, 4, '#f0d4a0', 0.6, 0.3); { const p = U(1, -31); star(cv, p, 3.4, LV, { q: 0.5 }); }
  // 頭
  const rat = S.hurt * 0.2 + S.wind * 0.16 - S.hit * 0.2 + f * 0.05 + dn * 0.2, H = at(...U(0, -63), rat, 1);
  const h = cv.part({ ol: 'line', cast: true }), hc = H([-2, -2]), G = glow(cv, h); cv.poly(shape(H.all(mirror([[0, -19.6], [9, -18], [17, -10], [19, 1], [15, 12], [7, 17.4], [0, 18.4]])), 4), RT, { n: 'sphere', sph: [hc[0], hc[1], 22, 21] });
  for (const l of [[[-8, -17], [-9, -11], [-6, -7]], [[11, -14], [9, -9], [12, -5]], [[-16, 6], [-13, 10], [-9, 12]], [[15, 6], [12, 11]], [[2, -17], [3, -12]]]) { cv.crease(H.all(l), 0.6, -0.4, { parts: [h] }); cv.crease(H.all(l.map(([x, y]) => [x + 0.9, y + 0.5])), 0.4, 0.22, { parts: [h] }); } G(H([-9, -9]), 5, 3.6, '#f4dcae', 0.62, -0.7);
  if (S.hurt && !S.shut) for (const d of [-1, 1]) ouch(cv, ...H([d * 7, 1]), 3, d, '#1c100a', 5); else if (S.shut) for (const d of [-1, 1]) ink(cv, curve(H.all([[d * 7 - 3, 1.4], [d * 7, 3.2], [d * 7 + 3, 1.4]]), 5), '#1c100a', 5); else for (const d of [-1, 1]) { const p = H([d * 7, 1]); cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1], 4.4, 4.9, RTD, { bias: -0.2 }); dot(cv, p[0], p[1], 3.5, 4.1, '#140a08'); dot(cv, p[0] - 1.2, p[1] - 1.6, 1.3, 1.4, '#ffffff'); dot(cv, p[0] + 1.2, p[1] + 1.8, 0.7, 0.7, '#c89a68'); }
  for (const d of [-1, 1]) blush(cv, ...H([d * 12, 7.4]), 3, 1.9, '#ff7a50', 0.72);
  if (S.open > 0.25) maw(cv, H, 0, 6.6, 2.6, 4.4); else { cv.part({ ol: 'none', cast: false }); cv.ell(...H([0, 8]), 2.4, 1.1, M6(['#1c100a', '#2c1a10', '#3c2618', '#4c3220', '#64462e', '#86644a']), { n: [0, 0.1] }); }
  // ふた葉
  for (const [d, a, L] of [[-1, -0.74, 15], [1, 0.62, 17]]) { const T = at(...H([d * 0.8, -19]), a + rat + (f * 0.1 + S.ear * 0.05) * d - S.hurt * 0.3 * d + S.hit * 0.3, 1), id = cv.part({ ol: 'line' }); cv.poly(crisp(T.all([[0, 1], [-1.8, -4], [-5.4, -L * 0.56], [-4.4, -L * 0.86], [0, -L * 1.08, 1], [4.4, -L * 0.86], [5.4, -L * 0.56], [1.8, -4]]), 4), LV, { n: 'sphere' }); cv.crease(T.all([[0, 0], [0, -L * 0.86]]), 0.5, -0.32, { parts: [id] }); for (const k of [0.44, 0.64]) for (const e of [-1, 1]) cv.crease(T.all([[0, -L * k], [e * 3.4, -L * k - 2.4]]), 0.36, -0.2, { parts: [id] }); }
  cv.part({ ol: 'line' }); cv.ell(...H([0, -18.8]), 2.6, 1.9, LV); void g;
}
const rootFx = (g, S) => { twinkle([[24, -72, 2.6, 0], [-26, -54, 2.2, 0.5]], '#d8ffa0')(g, S); const w = S.wind || S.hurt; if (w || S.f % 3 === 1) for (const d of [-1, 1]) for (const r of [24, 28]) g.line(arc(0, -63, r, r, d > 0 ? -30 : 190, d > 0 ? -8 : 210, 5), '#f4dcae', w ? 0.9 : 0.35, 2); };

// ───── 古木の子ども: 千年の 古い 木の 子ども。こけの かさ・木の実・ねんりんの ある みき・ねっこの 足
const OB = M6(['#33200f', '#52361e', '#765230', '#98704a', '#bc966a', '#e8cc9c'], '#20130c'), OL = M6(['#154222', '#21602c', '#34843a', '#50a848', '#86cc6c', '#dcf8b8'], '#0e2c1a'), OL2 = M6(['#2c7034', '#42923f', '#62b450', '#8cd070', '#c0f0a0', '#f8ffe0'], '#1a4a26'), NUT = M6(['#7a3210', '#a84c18', '#d87028', '#f49440', '#ffc078', '#fff0d0'], '#4c1e0c');
function elderSprout(cv, S) {
  const U = pose(S, { h: 112, sq: 0.9, go: 10 }), f = S.sway, g = S.sway2, dn = S.down;
  for (const [x, e] of [[-7, -10], [7, 11], [-14, -27], [14, 28]]) { const P = curve([U(x, -26), U(x * 1.2 + e * 0.1, -14), [e, -3]], 6), n = P.length - 1; cv.part({ ol: 'line', root: true }); cv.stroke(P, P.map((_, i) => 6 - (i / n) * 2.8), OB); cv.crease(P.slice(3, -2), 0.5, -0.3, { parts: [cv.cur] }); for (const k of [-1, 1]) lock(cv, P[n], [P[n][0] + k * 2.6, P[n][1] + 1], [P[n][0] + k * 5 + Math.sign(e) * 2, P[n][1] + 2.4], 1.8, OB, { tip: 0.35 }); }
  // うで と 葉の 手
  for (const d of [-1, 1]) { const u = S.raise * 6 + S.wind * 5 - (d < 0 ? S.hit * 16 : 0) - dn * 20, e = U(d * 33, -57 - u * 0.4), h = U(d * (41 + (d < 0 ? S.hit * 3 : 0)), -71 - u - S.breath * 0.8), P = curve([U(d * 17, -54), e, h], 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 4.4 - (i / n) * 1.8), OB); cv.crease(P.slice(2, -2), 0.4, -0.28, { parts: [cv.cur] }); lock(cv, P[5], [P[5][0] + d * 1, P[5][1] - 4], [P[5][0] - d * 2, P[5][1] - 8], 1.6, OB, { ol: 'line', tip: 0.3 }); puffs(cv, [[h[0] - d * 4, h[1] + 1, 5], [h[0] + d * 4.4, h[1] + 0.4, 5.4], [h[0], h[1] - 4, 6]], OL, { curl: false }); }
  // みき
  const id = cv.part({ ol: 'line', cast: true }), c = U(-2, -44), G = glow(cv, id); cv.poly(shape(U.all([[-20, -76], [20, -76], [21.6, -62], [20.4, -44], [22, -30], [25, -20], [18, -15.6], [6, -17], [-6, -15.6], [-18, -16], [-25, -20], [-22, -30], [-20.4, -44], [-21.6, -62]]), 4), OB, { n: 'row', cx: 0.86, cy: 0.2 }); void c;
  for (const [a, b, e, y] of [[-15, -17, -19, -70], [-9, -8, -11, -40], [9, 10, 12, -40], [15, 17, 19, -68], [0, 1, 0, -34], [-4, -3, -5, -30]]) { const P = curve(U.all([[a, y], [b, mix(y, -18, 0.5)], [e, -18]]), 5); cv.crease(P, 0.6, -0.34, { parts: [id] }); cv.crease(P.map(([x, z]) => [x + 1.2, z]), 0.45, 0.2, { parts: [id] }); }
  // こけ・ねんりんの ふし
  { const p = U(13, -27); for (const r of [4.6, 3, 1.4]) cv.crease(arc(p[0], p[1], r, r * 1.1, 0, 360, 14), 0.44, -0.34, { parts: [id] }); } for (const [x, y, r] of [[-17, -24, 4], [-12, -19, 3.4], [18, -40, 2.6]]) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(...U(x, y), r, r * 0.7, OL2); }
  // 顔
  const H = at(...U(0, -50), S.hurt * 0.08 + f * 0.01, 1); if (S.shut || S.hurt) { for (const d of [-1, 1]) { if (S.shut) ink(cv, curve(H.all([[d * 9.4 - 4.4, 0], [d * 9.4, 2.6], [d * 9.4 + 4.4, 0]]), 5), '#1a0e08', 5); else ouch(cv, ...H([d * 9.4, 0]), 4, d, '#1a0e08', 5); } } else for (const d of [-1, 1]) { const p = H([d * 9.4, 0]); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 6.2, 7, OB, { bias: -0.3, n: [0.3, 0.3] }); dot(cv, p[0], p[1], 5, 5.8, '#140a08'); dot(cv, p[0] + d * 0.2, p[1] + 3, 2.8, 2, '#5a3a1c'); dot(cv, p[0] - 1.6, p[1] - 2, 1.8, 1.9, '#fff4d8'); dot(cv, p[0] + 2, p[1] + 2.6, 0.9, 0.9, '#e8cc9c'); }
  for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[d * 3.4, -7.4], [d * 9, -10.6], [d * 17, -9.6], [d * 16.4, -7.4], [d * 9, -7.6], [d * 4, -5.4]]), 3), OL2, { n: 'sphere' }); blush(cv, ...H([d * 15.4, 7]), 2.6, 1.8, '#ff8a5a', 0.55); }
  if (S.open > 0.25) maw(cv, H, 0, 10, 5, 6); else { cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-5, 12.6], [0, 11.6], [5, 12.6], [3, 15], [0, 15.6], [-3, 15]]), 4), M6(['#140a08', '#22130c', '#321e12', '#442c1a', '#5c4028', '#846444']), { n: [0, 0.2] }); } G(U(-14, -60), 2, 7, '#e8cc9c', 0.4, 0.1);
  // こけの かさ
  { const T = (x, y) => { const p = U(x, y); return [p[0] + f * 0.6 * Math.max(0, (-y - 70) / 30), p[1]]; }; const P = curve([T(1, -98), T(0, -106), T(4 + f, -112)], 5); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 2.4 - i * 0.08), OB); { const L = at(...P[7], 1.1 + g * 0.08), l = cv.part({ ol: 'line' }); cv.poly(crisp(L.all([[0, 0], [-3.4, -4], [-2.6, -8.4], [0, -11.4, 1], [2.6, -8.4], [3.4, -4]]), 3), OL2, { n: 'sphere' }); cv.crease(L.all([[0, 0], [0, -9]]), 0.4, -0.3, { parts: [l] }); }
    const cp = cv.part({ ol: 'line', cast: true }), cc = T(-3, -88), pts = [T(-32, -79), T(-31, -89), T(-22, -98), T(-8, -103), T(8, -103), T(22, -98), T(31, -89), T(32, -79)]; const hem = []; for (let i = 0; i <= 8; i++) { const x = 30 - i * 7.5; hem.push([...T(x, -70 + (1 - (x / 30) ** 2) * 2 + (i % 2 ? 3 + (i % 3) * 1.6 : -1)), 0]); } cv.poly(crisp([...pts, ...hem], 4), OL, { n: 'sphere', sph: [cc[0], cc[1], 38, 21] });
    for (const [x, y, r] of [[-19, -91, 6.6], [18, -90, 6.4], [0, -96, 6.4], [-27, -80, 3.6], [27, -79, 3.4], [-8, -82, 3], [9, -84, 2.6]]) { cv.part({ ol: 'soft', clip: cp, cast: false }); cv.ell(...T(x, y), r, r * 0.7, OL2, { bulge: 0.8 }); } for (const [x, y] of [[-24, -86], [-10, -90], [8, -90], [24, -85], [-16, -77], [17, -76], [0, -80]]) cv.crease(curve([T(x - 2.4, y), T(x, y + 1.8), T(x + 2.4, y)], 3), 0.45, -0.22, { parts: [cp] });
    for (const [x, y] of [[-11, -78], [12, -77]]) { const p = T(x, y + 0.6 * S.breath); cv.part({ ol: 'line', cast: true }); cv.ell(p[0], p[1] + 1, 5, 5.4, NUT); cv.glaze(p[0] - 1.6, p[1] - 0.6, 1.4, 1.2, '#ffffff', 0.85, { parts: [cv.cur] }); cv.part({ ol: 'line', cast: false }); cv.poly(shape([[p[0] - 5.4, p[1] - 1.4], [p[0] - 3, p[1] - 4.8], [p[0], p[1] - 5.6], [p[0] + 3, p[1] - 4.8], [p[0] + 5.4, p[1] - 1.4], [p[0], p[1] - 2.2]], 3), OB, { n: 'sphere' }); } }
}
const elderFx = (g, S) => { for (const [x, y, p] of [[-34, -66, 0], [30, -60, 0.4], [6, -108, 0.7]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6.28) * 3, y + q * 34, 1.8, 1.2, p > 0.5 ? '#c0f0a0' : '#8cd070', 0.9 * Math.sin(q * 3.14)); } if (S.raise > 0.5) for (let i = 0; i < 9; i++) g.star(Math.cos(i * 0.7) * 40, -60 + Math.sin(i * 0.7) * 40, 2.6, '#e4ffb0'); };

export const D3B = {
  blue_soul: { size: [40, 48], u: 2, pad: [6, 5], kind: 'cast', paint: blueSoul, over: soulFx },
  lamp: { size: [30, 36], u: 2, pad: [6, 6], kind: 'cast', paint: lampP, over: lampFx },
  c9a_star_lamp: { size: [30, 36], u: 2, pad: [6, 6], kind: 'cast', paint: starLampP, over: starLampFx },
  moon_ghost: { size: [40, 50], u: 2, pad: [6, 5], kind: 'cast', paint: moonGhost, over: mgFx },
  dry_frog: { size: [44, 38], u: 2, pad: [6, 4], kind: 'bite', paint: dryFrog, over: frogFx },
  sandstorm_spirit: { size: [58, 48], u: 2, pad: [7, 6], kind: 'cast', paint: sandSpirit, over: stormFx },
  trick_mirror: { size: [40, 30], u: 2, pad: [6, 8], kind: 'cast', paint: trickMirror, over: mirFx },
  lonely_ghost: { size: [52, 48], u: 2, pad: [4, 7], kind: 'dash', paint: lonelyGhost, over: lonelyFx },
  kage_boushi: { size: [44, 58], u: 2, pad: [8, 6], kind: 'dash', paint: kageBoushi, over: kageFx },
  homunculus_shade: { size: [46, 62], u: 2, pad: [8, 5], kind: 'dash', paint: homShade, over: homFx },
  root_sprite: { size: [40, 46], u: 2, pad: [4, 5], kind: 'dash', paint: rootSprite, over: rootFx },
  elder_sprout: { size: [48, 56], u: 2, pad: [6, 5], kind: 'cast', paint: elderSprout, over: elderFx },
};
void bronze; void smile;
