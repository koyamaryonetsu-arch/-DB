// 第139回 D1 ボス: 第1部・第2部の ボスを こまかく（前の 絵の 場所・色を そのまま うつして、岩・布・金・ほのおの 質感を たす）。登録は D1BOSS
//   ゴルドーン・アルゴス・マグマゴーレム … この ファイル、ほかは mon-fine-d1boss-*.js
import { mirror } from './mon-fine-kit.js';
import { IGNIA, IGNIA_TRUE, MORGANA } from './mon-fine-d1boss-witch.js';
import { FLAME_KNIGHT, TRIAL } from './mon-fine-d1boss-armor.js';
import { MORGANA_TRUE, SCORPION, MAMMOTH, WHALE, TREANT } from './mon-fine-d1boss-beast.js';
import { MUMMY, VIZIER, DEMON } from './mon-fine-d1boss-sand.js';
import { GAIA } from './mon-fine-d1boss-gaia.js';
import { SAND_CLOCK, GEARDON, CARILLON, ZEN_GEAR } from './mon-fine-d1boss-clock.js';
import { STAR_EATER, PENDULA, ZENMAI } from './mon-fine-d1boss-night.js';
import { PHANTOMS } from './mon-fine-d1boss-phantom.js';
import { ball, lamps, sheen, fist, sparks, rivet, DARK } from './mon-fine-d2-kit.js';
import { gold, silver, starAt, stars, embers } from './mon-fine-d1-kit.js';
import { M6, shape, curve, at, dot, mix, ink, body, lump, limb, slab, facet, crack, norm, boss, rock, lava, L1, L2, L3, pleats, eye } from './mon-fine-d1boss-kit.js';

// ───── ゴルドーン: まるい 大岩を つんだ 巨人。岩の つの、だいだいに 光る 目、むねの 火の石
const GR = M6(['#30281f', '#4e4437', '#6e604e', '#8a7a66', '#a8987e', '#cfc0a4'], '#1c1610', [-0.36, -0.04, 0.32, 0.72, 0.95]), GRD = M6(['#241e18', '#3a322a', '#50463a', '#665a4a', '#84765f', '#a8987e'], '#16110c', [-0.36, -0.04, 0.32, 0.72, 0.95]), GH = M6(['#584c3c', '#7a6c56', '#a09076', '#bcac8e', '#dccfb2', '#fff4d8'], '#2e261c');
const SUN = M6(['#b02414', '#e0481c', '#ff7a26', '#ff9c40', '#ffd06a', '#fff4c4'], '#5a160c');
function goldoon(cv, S) {
  const U = body(S, { dn: 20, y1: 40, wd: 5, br: 1.6, y0: 14 }), A = (l) => l.map(([x, y]) => U(x, y)), sw = S.swing, up = Math.max(0, -sw), dn = Math.max(0, sw);
  const R = (l, m, seed, o) => rock(cv, l, m, { seed, U, ...o });
  // 足
  for (const d of [-1, 1]) { const x = d * (36 + S.down * 6); R([[x - 27, -6], [x - 24, -20], [x - 12, -31], [x + 10, -31], [x + 24, -20], [x + 27, -6], [x + 20, -0.6], [x - 20, -0.6]], GRD, 3 + d, { chips: 5, U: null }); for (const k of [-13, 0, 13]) rock(cv, [[x + k - 6.6, -1], [x + k - 6, -9], [x + k, -11.6], [x + k + 6, -9], [x + k + 6.6, -1]], GR, { seed: 20 + k + d, chips: 1, pits: 2, cast: false }); }
  // うで（ふりあげる・たたきつける）
  const arm = (d) => {
    const s = U(d * 68, -104), h = [d * (80 - dn * 26 - up * 8), -44 - up * 112 + dn * 14 + S.breath * -1 + S.down * 16 + S.hurt * 2], e = [mix(s[0], h[0], 0.5) + d * (6 + up * 12), mix(s[1], h[1], 0.5)];
    R([[s[0] - 15, s[1] - 2], [s[0] + 15, s[1] - 2], [e[0] + 14, e[1] + 6], [e[0] - 13, e[1] + 6]], GRD, 31 + d, { chips: 4, pits: 8 });
    R([[mix(e[0], h[0], 0.1) - 14, mix(e[1], h[1], 0.1) - 6], [mix(e[0], h[0], 0.1) + 14, mix(e[1], h[1], 0.1) - 6], [h[0] + 15, h[1] - 4], [h[0] - 15, h[1] - 4]], GR, 35 + d, { chips: 4, pits: 8 });
    // こぶし
    const id = R([[h[0] - 25, h[1] - 2], [h[0] - 20, h[1] - 18], [h[0], h[1] - 23], [h[0] + 20, h[1] - 18], [h[0] + 25, h[1] - 2], [h[0] + 20, h[1] + 17], [h[0], h[1] + 22], [h[0] - 20, h[1] + 17]], GR, 41 + d, { chips: 6 });
    for (let i = 0; i < 4; i++) { const x = h[0] - 16.5 + i * 11, y = h[1] + 9 + (i === 0 || i === 3 ? -2 : 0); rock(cv, [[x - 5.6, y - 8], [x, y - 10.4], [x + 5.6, y - 8], [x + 5.4, y + 6], [x, y + 9], [x - 5.4, y + 6]], GR, { seed: 50 + i + d * 7, chips: 1, pits: 2, cast: i === 0 }); }
    crack(cv, id, [[h[0] - 12 * d, h[1] - 19], [h[0] - 7 * d, h[1] - 12], [h[0] - 10 * d, h[1] - 6]], 0.9, 0.6);
  };
  if (!dn) { arm(-1); arm(1); }
  // どう
  const b = R(A([[-44, -112], [0, -120], [44, -112], [66, -88], [71, -62], [62, -36], [36, -22], [0, -19], [-36, -22], [-62, -36], [-71, -62], [-66, -88]]), GR, 7, { chips: 10, cs: 0.7, pits: 26, sph: [-8, -76, 86, 66] });
  // おなか の 石・むねの 石の いた
  for (const [l, s] of [[[[-52, -34], [-40, -50], [-18, -52], [-14, -34], [-26, -24], [-44, -26]], 61], [[[52, -34], [40, -50], [18, -52], [14, -34], [26, -24], [44, -26]], 62], [[[-13, -36], [-10, -48], [10, -48], [13, -36], [8, -24], [-8, -24]], 63]]) R(A(l), GRD, s, { chips: 2, pits: 4, ol: 'soft', cast: false, bias: 0.1 });
  for (const d of [-1, 1]) R(A([[d * 12, -101], [d * 34, -106], [d * 54, -92], [d * 54, -74], [d * 36, -64], [d * 17, -68], [d * 10, -84]]), GR, 65 + d, { chips: 4, pits: 7, ol: 'soft', bias: d < 0 ? 0.07 : 0.01 });
  for (const [l, r] of [[[[-45, -71], [-37, -66], [-30, -60], [-34, -52], [-35, -44]], 1.3], [[[-30, -60], [-23, -57]], 0.8], [[[40, -78], [35, -71], [29, -63], [37, -57], [45, -53]], 1.3], [[[35, -71], [44, -67]], 0.8], [[[-8, -112], [-4, -105], [-7, -100]], 0.8]]) { crack(cv, [...b, ...Array.from({ length: 60 }, (_, i) => b[0] + i)], A(l), r, 0.75); }
  // むねの 火の石
  { const c = U(0, -77), k = 1 + S.breath * 0.03 + S.hit * 0.12 + S.wind * 0.08, D = (q) => [[c[0], c[1] - 15 * q * k], [c[0] + 13 * q * k, c[1]], [c[0], c[1] + 15 * q * k], [c[0] - 13 * q * k, c[1]]]; slab(cv, D(1.26), GRD, { r: 1, bw: 3 }); cv.glaze(c[0], c[1], 32, 30, '#ff8a2a', 0.26 + S.wind * 0.2 + S.hit * 0.2); facet(cv, D(1), SUN, { k: 0.66, c: [c[0] - 1, c[1] - 1] }); facet(cv, D(0.5), M6(['#d82c18', '#ff4a2a', '#ff7a3a', '#ffb85a', '#ffe49a', '#ffffff']), { k: 0.66, ol: 'none', cast: false, c: [c[0] - 1, c[1] - 1] }); dot(cv, c[0] - 3.4, c[1] - 6, 1.8, 2.4, '#fff4d0', 0.5); }
  if (dn) { arm(-1); arm(1); }
  // かた
  for (const d of [-1, 1]) { const p = U(d * 68, -108 - up * 6); R([[p[0] - 28, p[1] + 2], [p[0] - 24, p[1] - 14], [p[0] - 8, p[1] - 22], [p[0] + 10, p[1] - 22], [p[0] + 25, p[1] - 12], [p[0] + 28, p[1] + 4], [p[0] + 18, p[1] + 18], [p[0] - 2, p[1] + 22], [p[0] - 20, p[1] + 17]], GR, 71 + d, { chips: 8, bias: d < 0 ? 0.03 : -0.02, cracks: [[[[p[0] - 4 * d, p[1] - 20], [p[0] + 3 * d, p[1] - 12], [p[0] - 2 * d, p[1] - 5], [p[0] + 6 * d, p[1] + 2]], 1]] }); }
  // 頭
  const H = at(...U(0, -130 + S.hit * 3 + S.down * 8), S.hurt * 0.07, 1);
  for (const d of [-1, 1]) { const T = H.all([[d * 25, -20], [d * 33, -32], [d * 43.6, -45]]); const i = facet(cv, H.all([[d * 14, -24], [d * 22, -32], [d * 43.6, -46], [d * 37, -28], [d * 32, -13]]), GH, { c: H([d * 28, -27]), k: 0.55 }); for (const u of [0.25, 0.5, 0.72]) crack(cv, i, [[mix(T[0][0], T[2][0], u) - d * 9 * (1 - u), mix(T[0][1], T[2][1], u) - 5 * (1 - u)], [mix(T[0][0], T[2][0], u) + d * 7 * (1 - u), mix(T[0][1], T[2][1], u) + 8 * (1 - u)]], 0.7, 0.4); }
  const hc = H([-6, -8]), h = R(H.all([[0, -34], [22, -30], [36, -15], [39, 4], [34, 20], [18, 31], [0, 34], [-18, 31], [-34, 20], [-39, 4], [-36, -15], [-22, -30]]), GR, 81, { chips: 9, cs: 0.8, pits: 16, sph: [hc[0], hc[1], 46, 42], cracks: [[H.all([[6, -33], [2, -26], [6, -20], [3, -15]]), 1], [H.all([[-30, 8], [-24, 12], [-26, 17]]), 0.8]] });
  void h;
  // まゆの 岩と 目
  for (const d of [-1, 1]) { slab(cv, H.all([[d * 4, -10], [d * 26, -12.4], [d * 28, 2.6], [d * 24, 4.4], [d * 6, 3.6]]), M6(['#0e0a08', '#16110c', '#1e1812', '#282018', '#342a20', '#483a2c']), { r: 2, bw: 1.4, cast: false, ol: 'soft' }); lamps(cv, S, [[...H([d * 15, -2.6]), d]], { rx: 8.6, ry: 3.8, rect: true, cols: ['#ff8a2a', '#ffd66b', '#fff6d0'] }); rock(cv, H.all([[d * 2, -4.4 - S.hit], [d * 6, -11], [d * 22, -16], [d * 32, -11], [d * 30, -7], [d * 16, -7.4]]), GR, { seed: 90 + d, chips: 2, pits: 3, U }); }
  // 口
  { const o = S.open * 6, id = slab(cv, H.all([[-22, 12], [22, 12], [15, 25 + o], [-15, 25 + o]]), M6(['#0c0806', '#140e0a', '#1c1610', '#241e18', '#30281f', '#40362a']), { r: 2, bw: 1.6, cast: false }); if (o > 1) cv.glaze(...H([0, 20 + o]), 12, 6, '#ff7a26', 0.4); for (const [x, L, w] of [[-10, 8, 4.2], [10, 8, 4.2], [-17, 5, 2.6], [17, 5, 2.6], [0, 4, 2.6]]) { cv.part({ ol: 'line', cast: false }); cv.poly(H.all([[x - w, 12], [x + w, 12], [x + 0.4, 12 + L]]), GH, { n: 'bevel', bw: 1.6 }); } for (const x of [-7, 7]) { cv.part({ ol: 'line', cast: false }); cv.poly(H.all([[x - 3, 25 + o], [x + 3, 25 + o], [x, 19 + o]]), GH, { n: 'bevel', bw: 1.4 }); } }
}
const goldFx = (g, S) => { g.ell(0, -77 + S.wind * 5 + S.down * 20, 26 + S.breath * 2, 26 + S.breath * 2, '#ff9a3a', 0.1 + S.wind * 0.2 + S.hit * 0.16, true); embers([[-24, -92, 1.4, 0], [22, -84, 1.2, 0.4], [4, -100, 1.1, 0.7]])(g, S); if (S.hit) for (const [x, y, r] of [[-62, -8, 9], [62, -8, 9], [-82, -5, 6], [82, -5, 6], [-40, -4, 6], [40, -4, 6]]) g.ell(x, y, r, r * 0.8, '#cbb894', 0.55 * S.hit, true); };

// ───── マグマゴーレム: 黒い 溶岩石の 巨人。むねの とけた コアから ひびが 広がる。かたの あなから けむり
const MR = M6(['#09080c', '#121016', '#1b191f', '#29252d', '#443e4a', '#7a7284'], '#060508', [-0.3, 0.06, 0.42, 0.78, 0.95]), MRL = M6(['#141217', '#221f26', '#332e37', '#48414c', '#6a6270', '#a096a8'], '#0c0a0e', [-0.3, 0.06, 0.42, 0.78, 0.95]);
function magma(cv, S) {
  const U = body(S, { dn: 24, y1: 60, wd: 5, br: 1.5, y0: 40 }), P = norm(104, 96, U), P0 = norm(104, 96, (x, y) => [x, y]), g = 1 + S.breath * 0.1 + S.hit * 0.3 + S.wind * 0.16, up = Math.max(0, -S.swing), dn = Math.max(0, S.swing), R = (l, m = MR, o) => rock(cv, l, m, { raw: true, chips: 5, pits: 6, g: 0.07, U, ...o });
  const fc = (l, m, o) => { const i = facet(cv, l, m, o); return i; };
  // 足
  for (const s of [-1, 1]) { const X = P0.m(s), k = S.down * 0.05, a = (l) => X.a(l.map(([x, y]) => [x + k * (y < 0.9 ? 1 : 0), y])); fc(a([[0.07, 0.7], [0.27, 0.7], [0.285, 0.86], [0.06, 0.86]]), MR, { flat: 0.4 }); fc(a([[0.1, 0.74], [0.2, 0.735], [0.22, 0.83], [0.12, 0.84]]), MRL, { flat: 0.3, ol: 'soft', cast: false }); fc(a([[0.055, 0.87], [0.17, 0.85], [0.28, 0.87], [0.292, 0.99], [0.048, 0.99]]), MR, { flat: 0.45, k: 0.5 }); fc(a([[0.08, 0.885], [0.16, 0.87], [0.14, 0.94], [0.09, 0.94]]), MRL, { flat: 0.2, ol: 'soft', cast: false }); fc(a([[0.18, 0.88], [0.26, 0.885], [0.265, 0.96], [0.2, 0.97]]), MRL, { flat: 0.3, ol: 'soft', cast: false, bias: -0.1 }); lava(cv, a([[0.066, 0.865], [0.12, 0.855], [0.17, 0.865], [0.22, 0.852], [0.278, 0.866]]), 2 * g, { even: true }); lava(cv, a([[0.2, 0.735], [0.224, 0.79], [0.21, 0.85]]), 1.7 * g); for (const x of [0.12, 0.17, 0.22]) crack(cv, cv.cur, a([[x, 0.95], [x, 0.99]]), 0.8, 0.5); }
  // こし
  fc(P.a([[0.3, 0.64], [0.5, 0.6], [0.7, 0.64], [0.67, 0.78], [0.56, 0.8], [0.44, 0.8], [0.33, 0.78]]), MR, { flat: 0.5 });
  // うで
  const arm = (s) => { const X = P.m(s), sh = X(0.34, 0.34), h = [s * (80 - dn * 20 + up * 2), -39 - up * 132 + dn * 12 + S.down * 14 - S.breath], e = [mix(sh[0], h[0], 0.52) + s * (6 + up * 12), mix(sh[1], h[1], 0.5)];
    fc([[sh[0] - s * 14, sh[1]], [sh[0] + s * 18, sh[1]], [e[0] + s * 14, e[1] + 6], [e[0] - s * 11, e[1] + 8]], MR, { flat: 0.42 });
    fc([[e[0] - s * 11, e[1] + 2], [e[0] + s * 15, e[1] - 2], [h[0] + s * 16, h[1] - 12], [h[0] - s * 13, h[1] - 10]], MRL, { flat: 0.42, bias: -0.06 }); lava(cv, [[e[0] - s * 10, e[1] + 6], [e[0] + s * 2, e[1] + 4], [e[0] + s * 14, e[1] + 2]], 1.9 * g, { even: true });
    const F = (l) => l.map(([x, y]) => [h[0] + s * x * 2.08 * 100, h[1] + y * 1.92 * 100]); fc(F([[-0.1, -0.08], [-0.02, -0.125], [0.1, -0.085], [0.112, 0.06], [0.03, 0.115], [-0.1, 0.075]]), MR, { flat: 0.5, k: 0.55 }); fc(F([[-0.086, -0.07], [-0.02, -0.105], [0.08, -0.075], [0.04, -0.024], [-0.05, -0.014]]), MRL, { ol: 'soft', cast: false, k: 0.5 });
    for (const x of [-0.06, -0.005, 0.05]) crack(cv, [cv.cur, cv.cur - 1, cv.cur - 2, cv.cur - 3, cv.cur - 4, cv.cur - 5, cv.cur - 6, cv.cur - 7, cv.cur - 8, cv.cur - 9], F([[x, 0.04], [x + 0.004, 0.095]]), 1.1, 0.7);
    lava(cv, F([[0, 0.03], [-0.04, 0.012], [-0.09, 0.0]]), 2.6 * g); lava(cv, F([[0, 0.03], [0.05, 0.012], [0.1, 0.0]]), 2.6 * g); lava(cv, F([[0, 0.03], [0.004, 0.06], [0.012, 0.088]]), 2 * g);
    if (!dn && !S.down) { const q = [h[0] + s * 4, h[1] + 25 + (S.t * 6) % 6]; cv.part({ ol: 'line' }); cv.poly(shape([[q[0], q[1] - 7], [q[0] + 3, q[1] - 1], [q[0] + 2.4, q[1] + 3.4], [q[0], q[1] + 4.6], [q[0] - 2.4, q[1] + 3.4], [q[0] - 3, q[1] - 1]], 3), L2, { n: 'sphere' }); dot(cv, q[0] - 0.8, q[1] + 0.6, 1.1, 1.7, '#ffe49a'); } };
  if (!dn) { arm(-1); arm(1); }
  // どう
  const b0 = cv.cur + 1; fc(P.a([[0.24, 0.3], [0.4, 0.2], [0.6, 0.2], [0.76, 0.3], [0.74, 0.58], [0.62, 0.73], [0.38, 0.73], [0.26, 0.58]]), MR, { k: 0.5, c: P(0.47, 0.42), flat: 0.55 });
  for (const [l, m, b] of [[[[0.265, 0.31], [0.4, 0.215], [0.49, 0.215], [0.42, 0.33], [0.31, 0.41]], MRL, 0.04], [[[0.735, 0.31], [0.6, 0.215], [0.51, 0.215], [0.58, 0.33], [0.69, 0.4]], MRL, -0.14], [[[0.27, 0.43], [0.35, 0.39], [0.39, 0.5], [0.37, 0.6], [0.285, 0.565]], MRL, 0], [[[0.73, 0.43], [0.65, 0.39], [0.62, 0.5], [0.64, 0.6], [0.715, 0.565]], MRL, -0.1], [[[0.385, 0.63], [0.5, 0.605], [0.615, 0.63], [0.58, 0.71], [0.42, 0.71]], MRL, -0.05]]) fc(P.a(l), m, { ol: 'soft', cast: false, k: 0.5, bias: b, flat: 0.3 });
  const bs = Array.from({ length: cv.cur - b0 + 1 }, (_, i) => b0 + i), c = P(0.5, 0.45); for (const s of [-1, 1]) for (const l of [[[0.17, 0.33], [0.2, 0.37], [0.18, 0.41]], [[0.2, 0.6], [0.16, 0.64], [0.17, 0.68]]]) crack(cv, bs, P.m(s).a(l), 0.9, 0.6);
  cv.glaze(c[0], c[1], 38 * g, 36 * g, '#c83a14', 0.2, { parts: bs }); cv.glaze(c[0], c[1], 27 * g, 27 * g, '#ff7a1a', 0.26, { parts: bs });
  for (const [l, w] of [[[[0.44, 0.39], [0.41, 0.36], [0.43, 0.31], [0.37, 0.27]], 3], [[[0.41, 0.36], [0.35, 0.37]], 2], [[[0.57, 0.42], [0.6, 0.39], [0.66, 0.37], [0.69, 0.31]], 2.8], [[[0.42, 0.49], [0.37, 0.52], [0.34, 0.6], [0.36, 0.64]], 2.8], [[[0.55, 0.53], [0.58, 0.6], [0.63, 0.65], [0.61, 0.7]], 3], [[[0.58, 0.6], [0.64, 0.58]], 1.8], [[[0.49, 0.55], [0.47, 0.63], [0.49, 0.71]], 2.4], [[[0.63, 0.45], [0.68, 0.47], [0.71, 0.45]], 1.8]]) lava(cv, P.a(l), w * g, { raw: false });
  { const C = (q, w = 0) => Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.283 + 0.2, r = q * (1 + (i % 2 ? 0.07 : -0.05) * (w || 1)); return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; }); facet(cv, C(25), MRL, { c, k: 0.7 }); for (const [q, m] of [[21.6, L1], [17.4, L2], [11.6 * g, L3]]) { cv.part({ ol: q > 20 ? 'line' : 'none', cast: false }); cv.poly(shape(C(q), 2), m, { n: 'sphere' }); } dot(cv, c[0] - 0.6, c[1] - 0.8, 6.6 * g, 6.8 * g, '#fff8dc'); for (const [a, r] of [[0.6, 14], [2.4, 15], [3.9, 14.4], [5.2, 15]]) { cv.part({ ol: 'none', cast: false }); const p = [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; cv.poly([[p[0] - 3, p[1] - 1], [p[0], p[1] - 2.4], [p[0] + 3, p[1]], [p[0] + 0.6, p[1] + 2.2]], L1, { n: [-0.3, -0.4] }); } }
  if (dn) { arm(-1); arm(1); }
  // かた
  for (const s of [-1, 1]) { const X = P.m(s), y = -up * 0.03, a = (l) => X.a(l.map(([x, q]) => [x, q + y])); fc(a([[0.18, 0.32], [0.26, 0.2], [0.38, 0.165], [0.465, 0.24], [0.465, 0.38], [0.34, 0.445], [0.2, 0.4]]), MR, { k: 0.52, flat: 0.5, c: X(0.32, 0.29 + y) }); fc(a([[0.2, 0.31], [0.268, 0.21], [0.36, 0.19], [0.34, 0.28], [0.24, 0.34]]), MRL, { ol: 'soft', cast: false, k: 0.5, bias: s < 0 ? 0.03 : -0.1 }); fc(a([[0.37, 0.27], [0.44, 0.25], [0.45, 0.35], [0.38, 0.35]]), MRL, { ol: 'soft', cast: false, k: 0.5, bias: -0.12 });
    const i = cv.cur; lava(cv, a([[0.215, 0.365], [0.26, 0.345], [0.32, 0.33], [0.37, 0.35], [0.43, 0.37]]), 2.5 * g, { even: true }); const v = X(0.36, 0.19 + y); ball(cv, v, 7.4, 3.6, MRL, { cast: false }); ball(cv, v, 5.2, 2.2, L1, { cast: false, ol: 'none' }); dot(cv, v[0], v[1] + 0.4, 3, 1.1, '#ff9a3a'); }
  // 頭
  const H = at(...U(0, -148 + S.hit * 4 + S.down * 8), S.hurt * 0.07, 1), T = (l) => H.all(l.map(([x, y]) => [(x - 0.5) * 208, (y - 0.23) * 192]));
  for (const s of [-1, 1]) facet(cv, H.all([[s * 5, -29], [s * 14.6, -25], [s * 23, -42]]), MRL, { c: H([s * 14, -31]), k: 0.6 });
  facet(cv, T([[0.4, 0.16], [0.46, 0.075], [0.54, 0.075], [0.6, 0.16], [0.592, 0.28], [0.5, 0.33], [0.408, 0.28]]), MR, { c: T([[0.49, 0.18]])[0], k: 0.5, flat: 0.4 }); facet(cv, T([[0.42, 0.15], [0.466, 0.09], [0.5, 0.09], [0.49, 0.15]]), MRL, { ol: 'soft', cast: false, k: 0.5 }); facet(cv, T([[0.58, 0.15], [0.534, 0.09], [0.5, 0.09], [0.51, 0.15]]), MRL, { ol: 'soft', cast: false, k: 0.5, bias: -0.14 });
  for (const s of [-1, 1]) { facet(cv, H.all([[s * 13, -1], [s * 19, -3], [s * 18, 9], [s * 13, 11]]), MRL, { ol: 'soft', cast: false, k: 0.5, bias: s > 0 ? -0.12 : 0 }); const p = H([s * 9.4, -4.4]); cv.glaze(p[0], p[1], 9, 7, '#ff8a2a', 0.4); lamps(cv, S, [[...p, s]], { rx: 5.4, ry: 3.2, tilt: 0.3, cols: ['#ffb040', '#ffe070', '#fffbe0'] }); facet(cv, H.all([[s * 1.6, -5], [s * 6, -8.6], [s * 16.4, -13.4], [s * 18, -9.6], [s * 8, -6]]), MRL, { k: 0.6 }); }
  { const o = S.open * 5; cv.part({ ol: 'line', cast: false }); cv.poly(H.all([[-13, 3.6], [-6, 5], [0, 4], [6, 5], [13, 3.6], [9, 12 + o], [4, 9.6 + o], [0, 7.6 + o * 1.3], [-4, 9.6 + o], [-9, 12 + o]]), L2, { n: [-0.1, -0.2] }); cv.part({ ol: 'none', cast: false }); cv.poly(H.all([[-9, 5.6], [0, 5.6], [9, 5.6], [6.6, 9 + o], [0, 6.8 + o], [-6.6, 9 + o]]), L3, { n: [-0.1, -0.2] }); for (const x of [-6, 0, 6]) facet(cv, H.all([[x - 2.2, 3.4], [x + 2.2, 3.4], [x, 7.6]]), MRL, { k: 0.5, cast: false }); }
}
const magmaFx = (g, S) => {
  const y = S.wind * 5 + S.down * 24, k = 0.5 + 0.5 * S.breath; g.ell(0, -105 + y, 34 + k * 4, 34 + k * 4, '#ff7a1a', 0.1 + 0.05 * k + S.wind * 0.18 + S.hit * 0.2, true);
  if (!S.down) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1, a = Math.sin(p * Math.PI) * 0.6; g.ell(s * (75 + p * 8 + Math.sin(p * 5 + i) * 2), -160 + y - p * 24, 4 + p * 4.6, 3.6 + p * 4, i % 2 ? '#8a8088' : '#6a6068', a, true); }
  embers([[-88, -100, 1.8, 0], [88, -140, 1.8, 0.35], [62, -172, 1.6, 0.6], [-40, -186, 1.3, 0.2], [30, -70, 1.4, 0.8], [-20, -60, 1.3, 0.5]], '#ffc04a')(g, S);
  if (S.hit) for (const [x, q, r] of [[-60, -8, 10], [60, -8, 10], [-84, -6, 7], [84, -6, 7], [0, -5, 7]]) { g.ell(x, q, r, r * 0.8, '#ff8a3a', 0.4 * S.hit, true); g.ell(x + 2, q - 4, r * 0.7, r * 0.6, '#6a6068', 0.4 * S.hit, true); }
};

// ───── 星の番人アルゴス: 白い 石の かぶとと よろい、星空の 衣と まくの つばさ、3つの 目。星の つえと 光の 玉
//   3つの 目の 場所（ARGOS_EYES）に 戦いの 光が かさなる ので、立つ 間は 頭を うごかさない
const NV = M6(['#090b1c', '#10142e', '#181d42', '#1f2654', '#33407c', '#6a7ac8'], '#070918', [-0.4, -0.08, 0.36, 0.76, 0.96]), NVL = M6(['#141a3c', '#1e2650', '#2b376c', '#3a4a8a', '#5262b0', '#8a9ae0'], '#0c1028'), STN = M6(['#5c5e80', '#8a8ea8', '#b4b8ca', '#d2d6e2', '#eef0f8', '#ffffff'], '#33344e', [-0.36, -0.06, 0.26, 0.6, 0.92]), LAV = M6(['#6a5ab0', '#8c7cd0', '#b0a0f4', '#c8bcff', '#e4dcff', '#ffffff'], '#3a3070'), CLD = M6(['#7c80a2', '#a4a8c2', '#ccd0e0', '#e8ebf5', '#ffffff', '#ffffff'], '#4a4c6c', [-0.4, -0.1, 0.2, 0.52, 0.9]), CY = M6(['#1c8ab0', '#36b4d8', '#5cdcf6', '#96f2ff', '#d4fcff', '#ffffff'], '#0c4a66');
function argos(cv, S) {
  const U = body(S, { dn: 26, y1: 120, wd: 4, br: 1.2, y0: 60 }), P = norm(116, 118, U), P0 = norm(116, 118, (x, y) => [x, y]), hy = S.wind * 3 + S.down * 30 + S.hurt * 2;
  // 後光
  const hc = [0, -170 + hy * 0.6]; ball(cv, hc, 83, 63, LAV); ball(cv, hc, 79, 59.4, NV, { cast: false, bulge: 0.4 }); { const i = cv.cur; ball(cv, hc, 70, 52, NVL, { cast: false, ol: 'soft', bulge: 0.35, bias: -0.16 }); ball(cv, hc, 67.6, 50, NV, { cast: false, ol: 'none', bulge: 0.35 }); for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.283, q = k % 2 ? 0.93 : 0.88; cv.crease([[hc[0] + Math.cos(a) * 72, hc[1] + Math.sin(a) * 53.4], [hc[0] + Math.cos(a) * 80 * q / 0.88, hc[1] + Math.sin(a) * 60 * q / 0.88]], 0.7, 0.3, { parts: [i] }); } for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283 + S.t * 0.52, p = [hc[0] + Math.cos(a) * 75, hc[1] + Math.sin(a) * 56]; if (k % 3) ball(cv, p, 1.7, 1.7, gold, { cast: false, ol: 'soft' }); else starAt(cv, p, 6 + S.sway, { ol: 'soft', q: 0.3 }); } }
  // つばさ
  for (const s of [-1, 1]) { const f = S.flap * 0.012 + S.hit * 0.03 - S.wind * 0.02 - S.down * 0.1, X = (x, y) => P(0.5 + s * x, y - f * Math.max(0, x - 0.14) * 3), A = (l) => l.map(([x, y]) => X(x, y));
    const out = [[0.14, 0.36], [0.22, 0.24], [0.3, 0.14], [0.38, 0.115], [0.462, 0.098], [0.485, 0.19], [0.49, 0.3], [0.475, 0.41], [0.442, 0.53], [0.4, 0.485], [0.36, 0.46], [0.335, 0.53], [0.3, 0.605], [0.25, 0.565], [0.19, 0.51]]; const i = lump(cv, A(out), NVL, { k: 1, raw: true, cx: 0.7 }), j = cv.part({ ol: 'soft', clip: i, cast: false }); cv.poly(A([[0.2, 0.38], [0.315, 0.215], [0.43, 0.17], [0.455, 0.3], [0.43, 0.45], [0.36, 0.41], [0.3, 0.53], [0.22, 0.46]]), NV, { n: 'sphere' });
    for (const [a, b] of [[[0.31, 0.17], [0.442, 0.52]], [[0.31, 0.17], [0.36, 0.46]], [[0.31, 0.17], [0.3, 0.59]], [[0.31, 0.17], [0.487, 0.3]]]) limb(cv, curve([X(...a), X((a[0] + b[0]) / 2 + 0.006, (a[1] + b[1]) / 2 - 0.012), X(...b)], 5), [2.2, 2, 1.8, 1.6, 1.4, 1.2, 1, 0.8, 0.7, 0.6, 0.5], NVL, { cast: false, ol: 'soft' });
    const st = A([[0.3, 0.28], [0.38, 0.22], [0.42, 0.36], [0.34, 0.4], [0.26, 0.4], [0.44, 0.24], [0.33, 0.33]]); stars(cv, st, [[0, 1], [1, 2], [2, 3], [3, 4]], { r: [2.8, 3.6, 2.8, 3.4, 2.4, 1.8, 1.6], line: LAV, w: 0.6, glow: '#8aa8ff' }); void j;
    limb(cv, A([[0.15, 0.375], [0.31, 0.165], [0.46, 0.11]]), [2.4, 2.6, 1.6], gold); sheen(cv, cv.cur, A([[0.17, 0.345], [0.3, 0.175]]), gold, 0.7); starAt(cv, X(0.31, 0.165), 5.4, { ol: 'line', five: true, m: gold }); }
  // 長い 衣
  const rb = lump(cv, [...P.a([[0.33, 0.6], [0.67, 0.6]]), ...P0.a([[0.705, 0.72], [0.735, 0.83], [0.765, 0.94], [0.235, 0.94], [0.265, 0.83], [0.295, 0.72]])], NV, { raw: true, cx: 0.8 }); { cv.part({ ol: 'none', clip: rb, cast: false }); cv.poly([...P.a([[0.36, 0.62], [0.44, 0.62]]), ...P0.a([[0.4, 0.93], [0.29, 0.93]])], NVL, { n: [-0.2, -0.1] }); const q = cv.cur; pleats(cv, [rb, q], P.a([[0.35, 0.62], [0.65, 0.62]]), P0.a([[0.26, 0.93], [0.74, 0.93]]), NV, { n: 10, d: 0.22, w: 2.4 });
    const st = P0.a([[0.42, 0.72], [0.58, 0.68], [0.62, 0.8], [0.36, 0.84], [0.52, 0.82], [0.67, 0.86], [0.31, 0.76]]); stars(cv, st, [[0, 4], [4, 2], [2, 1]], { r: [3.4, 3.6, 3.2, 3, 3.4, 2, 2], line: LAV, w: 0.6, glow: '#8aa8ff', clip: [rb, q] }); limb(cv, [P(0.5, 0.63), P0(0.5, 0.9)], [2, 2.2], gold); for (let k = 0; k < 6; k++) { const p = P0(0.5, 0.69 + k * 0.036); slab(cv, [[p[0], p[1] - 3.2], [p[0] + 2.8, p[1]], [p[0], p[1] + 3.2], [p[0] - 2.8, p[1]]], gold, { r: 0.3, bw: 1.2, cast: false }); } for (const s of [-1, 1]) limb(cv, [P(0.5 + s * 0.165, 0.63), P0(0.5 + s * 0.2, 0.74), P0(0.5 + s * 0.25, 0.92)], 1.1, gold, { cast: false }); }
  // 雲
  for (const [x, y, r, k] of [[0.26, 0.925, 0.085, 0], [0.73, 0.925, 0.085, 1], [0.4, 0.945, 0.095, 2], [0.57, 0.945, 0.095, 3], [0.485, 0.915, 0.075, 4]]) { const p = P0(x, y), R = r * 200, d = Math.sin((S.t + k * 0.2) * 6.283) * 1.4; const i = lump(cv, [[-1, 0.22], [-1.04, -0.12], [-0.72, -0.34], [-0.44, -0.3], [-0.2, -0.56], [0.22, -0.56], [0.46, -0.32], [0.76, -0.36], [1.04, -0.1], [1, 0.22], [0.6, 0.42], [0, 0.46], [-0.6, 0.42]].map(([a, b]) => [p[0] + a * R + d, Math.min(-0.8, p[1] + b * R)]), CLD, { k: 4 }); for (const [a, b, q] of [[-0.5, 0, 0.26], [0.1, -0.12, 0.34], [0.62, 0, 0.22]]) crack(cv, i, curve([[p[0] + (a - q) * R + d, p[1] + (b + 0.02) * R], [p[0] + a * R + d, p[1] + (b + q * 0.7) * R], [p[0] + (a + q) * R + d, p[1] + b * R]], 5), 0.8, 0.26); }
  // よろい
  const b = lump(cv, P.a([[0.325, 0.36], [0.5, 0.35], [0.675, 0.36], [0.7, 0.43], [0.695, 0.52], [0.66, 0.63], [0.34, 0.63], [0.305, 0.52], [0.3, 0.43]]), STN, { k: 3, sph: [...P(0.46, 0.46), 54, 44] }); for (const s of [-1, 1]) { const X = P.m(s); crack(cv, b, curve(X.a([[0.17, 0.4], [0.125, 0.47], [0.13, 0.55], [0.1, 0.62]]), 5), 0.9, 0.4); crack(cv, b, X.a([[0.13, 0.55], [0.19, 0.53]]), 0.8, 0.35); limb(cv, curve(X.a([[0.17, 0.375], [0.12, 0.4], [0.115, 0.5], [0.06, 0.585]]), 5), 1.1, gold, { cast: false, ol: 'soft' }); rivet(cv, X(0.155, 0.585), 1.7); }
  slab(cv, P.a([[0.415, 0.405], [0.585, 0.405], [0.612, 0.525], [0.5, 0.592], [0.388, 0.525]]), gold, { r: 1.4, bw: 2.2 }); { const w = slab(cv, P.a([[0.426, 0.418], [0.574, 0.418], [0.597, 0.518], [0.5, 0.577], [0.403, 0.518]]), NV, { r: 1, bw: 1.6, cast: false }); cv.glaze(...P(0.5, 0.49), 17, 16, '#4a5ac8', 0.35, { parts: [w] }); const co = P.a([[0.45, 0.46], [0.5, 0.45], [0.55, 0.48], [0.52, 0.53], [0.47, 0.51]]); stars(cv, co, [[0, 1], [1, 2], [2, 3], [3, 4]], { r: [2.8, 4.4 + S.breath * 0.6, 2.8, 3, 2.6], line: gold, w: 0.7, glow: '#a8c8ff' }); }
  limb(cv, curve(P.a([[0.33, 0.372], [0.5, 0.382], [0.67, 0.372]]), 5), 2.1, gold);
  { slab(cv, P.a([[0.325, 0.598], [0.675, 0.598], [0.675, 0.632], [0.325, 0.632]]), gold, { r: 1, bw: 2 }); for (const x of [0.36, 0.41, 0.59, 0.64]) ball(cv, P(x, 0.615), 1.8, 1.8, LAV, { cast: false }); const c = P(0.5, 0.615); ball(cv, c, 6.4, 6.4, gold); starAt(cv, c, 5.4, { ol: 'soft' }); }
  // かた
  const shoulder = (s) => { const X = P.m(s), p = X(0.205, 0.378), i = ball(cv, p, 20.4, 14.4, STN, { rot: s * 0.12 }); crack(cv, i, arc2(p, 16, 10.4, s), 0.8, 0.34); limb(cv, curve(X.a([[0.12, 0.395], [0.16, 0.352], [0.2, 0.328], [0.25, 0.355], [0.287, 0.395]]), 4), 1.5, gold, { cast: false }); slab(cv, [[p[0], p[1] - 9], [p[0] + 4, p[1] - 3], [p[0], p[1] + 3], [p[0] - 4, p[1] - 3]], CY, { r: 0.4, bw: 1.8 }); };
  // ひだりうで（つえ）
  const left = () => { const L = S.raise * 14 - S.hit * 2, s = P(0.265, 0.42), h = [P(0.19, 0.6)[0] - S.hit * 6, P(0.19, 0.6)[1] - L], e = [mix(s[0], h[0], 0.5) - 8, mix(s[1], h[1], 0.5) + 2], T = at(h[0] - 6, h[1], -0.035 + S.raise * 0.05 - S.hit * 0.16, 1); limb(cv, [s, e], [9, 8], STN); limb(cv, [e, h], [8.4, 6.4], STN); slab(cv, [[e[0] - 8.6, e[1] - 4], [e[0] + 7, e[1] - 5], [e[0] + 7.4, e[1] + 1], [e[0] - 8, e[1] + 2]], gold, { r: 1, bw: 1.6 });
    limb(cv, T.all([[0, 60], [0, -96]]), 2.5, gold); for (const y of [-80, -52, -24, 22, 50]) slab(cv, T.all([[-3.6, y - 2], [3.6, y - 2], [3.6, y + 2], [-3.6, y + 2]]), gold, { r: 0.8, bw: 1.4 }); limb(cv, T.all([[0, 58], [0, 65]]), [2.4, 0.8], silver); limb(cv, curve(T.all([[-9, -92], [-6.4, -83], [0, -80], [6.4, -83], [9, -92]]), 4), [0.8, 1.2, 1.6, 1.8, 2, 2, 2, 2, 2, 2, 2, 2, 1.8, 1.6, 1.4, 1, 0.8], gold); const q = T([0, -100]), r = 14 + S.sway * 1.4 + S.raise * 4; starAt(cv, q, r, { ol: 'line', q: 0.2 }); starAt(cv, q, r * 0.5, { q: 0.4, rot: 0.785 }); ball(cv, q, 4.2, 4.2, CY, { cast: false }); dot(cv, q[0] - 1.2, q[1] - 1.4, 1.1, 1.1, '#ffffff'); fist(cv, h, 7, STN); };
  const right = () => { const L = S.raise * 26, s = P(0.735, 0.42), h = [P(0.81, 0.585)[0] - S.hit * 14, P(0.81, 0.585)[1] - L - S.sway * 1], e = [mix(s[0], h[0], 0.5) + 8, mix(s[1], h[1], 0.5) + 3]; limb(cv, [s, e], [9, 8], STN); limb(cv, [e, h], [8.4, 6.4], STN); slab(cv, [[e[0] + 8.6, e[1] - 4], [e[0] - 7, e[1] - 5], [e[0] - 7.4, e[1] + 1], [e[0] + 8, e[1] + 2]], gold, { r: 1, bw: 1.6 });
    const o = [h[0] + 2, h[1] + 9 - S.raise * 24], r = 13.6 + S.sway * 0.6 + S.raise * 3; if (S.raise < 0.2) { ball(cv, o, r, r, LAV); ball(cv, o, r * 0.84, r * 0.84, CY, { ol: 'soft', cast: false, bulge: 0.6 }); dot(cv, o[0] - 3.4, o[1] - 1.4, 4, 3.6, '#e8ffff'); fist(cv, [h[0], h[1] - 1], 7, STN, { d: -1 }); } else { fist(cv, h, 7, STN, { d: -1 }); ball(cv, o, r, r, LAV); ball(cv, o, r * 0.84, r * 0.84, CY, { ol: 'soft', cast: false, bulge: 0.6 }); dot(cv, o[0] - 4, o[1] - 5, 4.4, 4, '#e8ffff'); } };
  left(); right(); shoulder(-1); shoulder(1);
  // 頭（うごかない）
  const H = at(0, -177 + hy, S.hurt * 0.08, 1);
  for (const s of [-1, 1]) { slab(cv, H.all([[s * 22, -15], [s * 28, -23], [s * 40, -48], [s * 21, -27]]), gold, { r: 0.4, bw: 3 }); ball(cv, H([s * 40, -48]), 2.2, 2.2, gold, { cast: false }); }
  const hd = lump(cv, H.all(mirror([[0, -38], [15, -34], [27.6, -24], [31, -4], [31.6, 12], [26, 22], [18, 26], [0, 26.6]])), STN, { k: 4, sph: [...H([-6, -8]), 38, 40] }); for (const s of [-1, 1]) { crack(cv, hd, curve(H.all([[s * 9, -36], [s * 11, -25], [s * 24, -16]]), 4), 0.9, 0.36); crack(cv, hd, H.all([[s * 27.6, 6], [s * 21, 12], [s * 20, 24]]), 0.9, 0.4); rivet(cv, H([s * 26, 13]), 1.7); limb(cv, curve(H.all([[s * 30, -5], [s * 27.6, -19], [s * 14, -31]]), 5), 1.2, gold, { cast: false, ol: 'soft' }); }
  slab(cv, H.all([[-5, -31], [0, -59], [5, -31], [0, -27]]), gold, { r: 0.4, bw: 3.4 }); sheen(cv, cv.cur, H.all([[-0.8, -54], [-1.2, -34]]), M6(['#fff0a8', '#fff4c0', '#fffbe0', '#ffffff', '#ffffff', '#ffffff']), 0.8);
  // 目の かげ
  slab(cv, H.all([[-27, -10.6], [27, -10.6], [25, 11.6], [0, 13.4], [-25, 11.6]]), DARK, { r: 2.4, bw: 1.8, cast: false }); limb(cv, curve(H.all([[-27, -10.4], [-12, -8.6], [0, -5.6], [12, -8.6], [27, -10.4]]), 4), 1.5, gold, { cast: false });
  const ew = (x, y, w, h, d, tall) => { const p = H([x, y]); cv.glaze(p[0], p[1], w * 0.9, h * 1.2, '#4ac8ff', 0.4); if (S.hurt && !S.shut) { ink(cv, tall ? H.all([[x, y - 6], [x, y + 6]]) : H.all([[x + d * 6, y - 4], [x - d * 5, y], [x + d * 6, y + 4]]), '#7af0ff', 3); return; } if (S.shut) { ink(cv, tall ? H.all([[x, y - 7], [x, y + 7]]) : curve(H.all([[x - 7, y - 1], [x, y + 2], [x + 7, y - 1]]), 5), '#7af0ff', 3); return; } eye(cv, p[0], p[1], w, h, { side: d || 1, white: '#7af0ff', iris: ['#1e8ab8', '#36b4dc', '#8af4ff'], pupil: tall ? 'slit' : 'round', pc: '#2a0e3a', pr: tall ? 0.6 : 0.62, ir: tall ? 0.8 : 0.46, lid: tall ? 0 : 0.1 + S.wind * 0.1, tilt: tall ? 0 : 0.26, rim: '#0a3a58', look: [0, 0] }); };
  ew(-16.3, 0, 16.4, 9.4, -1); ew(16.3, 0, 16.4, 9.4, 1); { const c = H([0, -19]); cv.part({ ol: 'line' }); cv.ell(c[0], c[1], 7, 12.6, gold); cv.part({ ol: 'soft', cast: false }); cv.ell(c[0], c[1], 5.6, 11, DARK); ew(0, -19, 8.4, 18.6, 0, true); }
  // 口もと
  limb(cv, curve(H.all([[-12, 16.4], [-5, 18.4], [0, 20.6], [5, 18.4], [12, 16.4]]), 4), 1.1, gold, { cast: false, ol: 'soft' });
}
const arc2 = (p, rx, ry, s) => Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (1.05 + i * 0.082); return [p[0] + Math.cos(a) * rx * s, p[1] + 3 + Math.sin(a) * ry]; });
const argosFx = (g, S) => { const y = S.wind * 4 + S.down * 26, o = [72 - S.hit * 14, -98 + 9 - S.raise * 50 + y]; g.ell(...o, 24 + S.sway * 2, 24 + S.sway * 2, '#7af0ff', 0.14 + S.raise * 0.16, true); const p = [-79 - S.hit * 12, -199 + y - S.raise * 14]; g.ell(...p, 20, 20, '#fff0a8', 0.16 + S.raise * 0.2, true); if (S.wind || S.hit) for (const [x, q] of [[-16.3, -177], [16.3, -177], [0, -196]]) g.ell(x, q + y, 13, 11, '#7af0ff', 0.34, true); sparks([[-58, -60, 3.4, 0], [54, -34, 3, 0.4], [-100, -120, 3, 0.7], [100, -160, 3.4, 0.2], [30, -218, 3, 0.55], [-36, -214, 2.6, 0.85]], '#cfe4ff')(g, S); };

export const D1BOSS = {
  goldoon: boss([110, 88], 1.34, 'swing', [4, 14], goldoon, goldFx),
  argos: boss([116, 118], 1.26, 'cast', [6, 8], argos, argosFx),
  magma_golem: boss([104, 96], 1.32, 'swing', [8, 16], magma, magmaFx),
  flame_witch: boss([88, 104], 1.32, 'cast', [8, 18], IGNIA.paint, IGNIA.fx, IGNIA.un),
  flame_witch_true: boss([132, 112], 1.26, 'cast', [6, 16], IGNIA_TRUE.paint, IGNIA_TRUE.fx, IGNIA_TRUE.un),
  morgana: boss([72, 96], 1.6, 'cast', [6, 8], MORGANA.paint, MORGANA.fx),
  morgana_true: boss([136, 116], 1.28, 'bite', [4, 8], MORGANA_TRUE.paint, MORGANA_TRUE.fx),
  flame_knight: boss([96, 100], 1.44, 'swing', [8, 14], FLAME_KNIGHT.paint, FLAME_KNIGHT.fx),
  trial_guardian: boss([92, 104], 1.4, 'swing', [8, 14], TRIAL.paint, TRIAL.fx),
  armor_scorpion: boss([124, 100], 1.34, 'dash', [6, 8], SCORPION.paint, SCORPION.fx),
  blizzard_mammoth: boss([112, 92], 1.28, 'dash', [8, 8], MAMMOTH.paint, MAMMOTH.fx),
  mummy_king: boss([100, 116], 1.32, 'cast', [6, 14], MUMMY.paint, MUMMY.fx),
  sand_whale: boss([124, 90], 1.4, 'bite', [9, 16], WHALE.paint, WHALE.fx),
  gaia_eater: boss([124, 96], 1.44, 'bite', [4, 8], ...GAIA.whole),
  gaia_head: boss([80, 86], 1.6, 'bite', [6, 6], ...GAIA.head),
  gaia_body: boss([92, 62], 1.6, 'dash', [4, 6], ...GAIA.body),
  gaia_tail: boss([64, 54], 1.8, 'dash', [6, 10], ...GAIA.tail),
  dark_treant: boss([96, 88], 1.44, 'swing', [8, 10], TREANT.paint, TREANT.fx),
  zaid_minister: boss([72, 96], 1.6, 'cast', [6, 8], VIZIER.paint, VIZIER.fx),
  zaid_demon: boss([136, 120], 1.28, 'bite', [6, 14], DEMON.paint, DEMON.fx),
  sand_clock: boss([100, 112], 1.4, 'swing', [8, 10], ...SAND_CLOCK),
  geardon: boss([124, 112], 1.28, 'swing', [6, 10], ...GEARDON),
  star_eater: boss([120, 108], 1.28, 'bite', [8, 18], ...STAR_EATER),
  pendula: boss([104, 112], 1.44, 'cast', [6, 10], ...PENDULA),
  carillon: boss([104, 116], 1.36, 'swing', [10, 12], ...CARILLON),
  zenmai: boss([110, 122], 1.26, 'swing', [10, 12], ...ZENMAI),
  zen_gear: boss([30, 30], 2, 'dash', [2, 2], ...ZEN_GEAR),
  ...PHANTOMS,
};
