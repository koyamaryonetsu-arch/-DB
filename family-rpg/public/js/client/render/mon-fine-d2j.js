// こまかい 魔物 その10（3回目）: 後半の 章の 空を とぶ もの（コウモリ・フクロウ・鳥・ガ）
//   親の 魔物と つばさの かたち・持ちもの・顔が ちがう
import { mirror, eye, lock, blush, ouch, fang, wing, mouthIn, claw } from './mon-fine-kit.js';
import { eyeOf } from './mon-fine-rig2.js';
import { hover, stand, furs, starAt, star4, twinkle, mouth, PINK, GLOWY, WHITE as SNOW } from './mon-fine-d1-kit.js';
import { bat } from './mon-fine-d1-wing.js';
import { tuft, crescent, leaf } from './mon-fine-d2i.js';
import { M6, shape, curve, at, ink, dot, starPts, tufted, mix, clamp, TAU, gold, silver, bronze, iron, lump, ball, limb, slab, facet, crack, rivet, goggle, box } from './mon-fine-d2-kit.js';

const flat = (c) => M6([c, c, c, c, c, c]);
const lowY = ([x, y], m = -1.4) => [x, Math.min(m, y)];
// 下むきの つらら・石の つらら
const drip = (cv, p, L, w, m, a = 0, lim = -0.6) => { const T = at(p[0], p[1], a), id = cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-w, -1.4], [w, -1.4], [w * 0.62, L * 0.4], [w * 0.1, L], [-w * 0.66, L * 0.44]]).map((q) => lowY(q, lim)), m, { n: 'sphere', cx: 0.9 }); cv.crease(T.all([[-w * 0.2, 0], [0, L * 0.6]]).map((q) => lowY(q, lim)), 0.34, 0.24, { parts: [id] }); };
// 羽の もよう（うろこの ように ならべる）
function plume(cv, P, clip, rows, m, o = {}) { for (const [y, n, gap, x0 = 0] of rows) for (let i = 0; i < n; i++) { const p = P(x0 + (i - (n - 1) / 2) * gap, y), w = gap * 0.52; cv.part({ ol: o.ol || 'none', clip, cast: false }); cv.poly(shape([[p[0] - w, p[1] - w * 0.8], [p[0] + w, p[1] - w * 0.8], [p[0] + w * 0.7, p[1] + w * 0.5], [p[0], p[1] + w * 1.1], [p[0] - w * 0.7, p[1] + w * 0.5]], 3), m, { n: 'sphere', bias: o.bias || 0 }); } }

// ───── どうくつコウモリ: 音で まわりを 見る。らっぱの ような 大きな 耳、花びらの ような 鼻、はねの ふちは 石の つらら
const KB = M6(['#6a4a8c', '#9068b4', '#b48cd4', '#cda8ea', '#e8d2fa', '#ffffff'], '#38204c'), KW = M6(['#5e3a84', '#8050ac', '#a272cc', '#be94e2', '#dcbef4', '#faf0ff'], '#321a48'), KN = M6(['#8a64a8', '#b08cc8', '#d4b8e6', '#eeddf8', '#ffffff', '#ffffff'], '#4a2e60'), KE = M6(['#b04c98', '#d070b4', '#ec98cc', '#ffc0e2', '#ffe2f2', '#ffffff'], '#5c2450'), KS = M6(['#54486a', '#7a6c90', '#a094b4', '#c4bcd2', '#e6e0ee', '#ffffff'], '#2a2238');
const caveBat = bat({
  m: KB, web: KW, bone: KB, claw: KS, cy: -28, sph: [15, 17], amp: 0.8, earY: -36, drop: 6,
  wing: [[8, -30], [13, -39], [21, -48], [35, -52], [33, -37], [27, -29], [18, -25], [9, -20]], wingO: { dip: 0.1 },
  wingX(cv, W, S, id) { for (const [x, y, L, w] of [[33.6, -40, 7.4, 1.8], [30, -34, 6.4, 2], [26.4, -30, 10, 2.3], [22, -28, 6, 1.9], [17.6, -26, 9.4, 2.2], [13, -23.4, 6, 1.9]]) drip(cv, W(x, y), L, w, KS, 0, -3); for (const [x, y] of [[28.6, -47], [24, -44], [31, -44]]) dot(cv, ...W(x, y), 0.9, 0.9, '#5a3480'); void id; },
  ear: [[2.4, -37], [1.6, -46], [5, -54], [11, -57], [16.6, -53], [17, -44], [13, -36], [10, -32]], earIn: [[5, -38], [4.6, -46], [7.4, -51.6], [11.4, -53.6], [14.6, -50.6], [14.4, -43.6], [10.6, -37]], earM: KE,
  half: [[0, -42], [6, -41], [11, -36], [11.6, -28], [8.6, -20], [4.4, -15], [0, -13.4]],
  under(cv, U) { for (const d of [-1, 1]) for (const k of [-1.6, 0, 1.6]) lock(cv, U(d * 5 + k * 0.4, -16), lowY(U(d * 5 + k, -13)), lowY(U(d * 5 + k * 1.3, -10)), 1.4, KS, { ol: 'line', root: false, tip: 0.2 }); drip(cv, U(0, -17), 12, 2.6, KN, 0, -2); },
  face(cv, U, S, id) {
    for (const d of [-1, 1]) for (const [a, b, c] of [[[6, -47], [10, -49.6], [15, -48]], [[6, -44], [10, -46.4], [14.6, -45]], [[7, -41], [10, -43], [13.4, -42]]]) { const e = (d < 0 ? S.ear : S.ear2) * 0.8 + S.hurt * 3 + S.down * 4; cv.part({ ol: 'none', cast: false }); cv.stroke(curve([a, b, c].map(([x, y]) => U(d * x, y + e)), 4), 0.42, M6(['#9a3c86', '#a8488f', '#b8589c', '#c870ac', '#e09cc8', '#ffd0ea']), { n: [0, 0] }); }
    furs(cv, [id], (p) => U(...p), [[-3, -39], [0, -40], [3, -39], [-9, -24], [9, -24], [-6, -18], [6, -18], [-10, -29], [10, -29]], { a: 1.57, l: 2.6 });
    cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -25], [6, -25.4], [8, -21], [5, -16], [0, -13]]).map((p) => U(...p)), 4), 0.9, 2.8), KN, { n: 'sphere' });
    for (const d of [-1, 1]) { const p = U(d * 5, -31); eyeOf(cv, S, p, 6.2, 6.4, d, { iris: ['#3a1858', '#6a3498', '#b88ae0'], pr: 0.5, lid: 0.34, tilt: -0.1, pupil: 'round', rim: '#2a1440', white: '#f4f0e8' }); blush(cv, ...U(d * 8, -25.6), 1.9, 1.2, '#ff8ac0', 0.5); }
    // 花びらの 鼻（音を あつめる）
    { const p = U(0, -26.6); for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[p[0], p[1] + 0.6], [p[0] + d * 3.2, p[1] - 1.6], [p[0] + d * 3.6, p[1] + 1], [p[0] + d * 1.4, p[1] + 2.2]], 3), KE, { n: 'sphere' }); } cv.part({ ol: 'line', cast: false }); cv.poly(shape([[p[0] - 1.6, p[1] + 1], [p[0] - 1.4, p[1] - 2.4], [p[0], p[1] - 5], [p[0] + 1.4, p[1] - 2.4], [p[0] + 1.6, p[1] + 1]], 3), KE, { n: 'sphere' }); }
    mouth(cv, S, U(0, -21.4), 3.8, { fang: true, col: '#2a1440' });
  },
});
const soundFx = (g, S) => { const p = [0, -22]; for (let i = 0; i < 3; i++) { const k = (S.t + i / 3) % 1, r = 8 + k * (S.hit ? 26 : 13), a = Math.sin(k * Math.PI) * (S.hit ? 0.9 : 0.5); g.line(Array.from({ length: 11 }, (_, j) => [p[0] + Math.cos(0.57 + j * 0.2) * r, p[1] + Math.sin(0.57 + j * 0.2) * r * 0.74]), '#e8ccff', a, 2); } };

// ───── さかさコウモリ: ゆかに ぶら下がる。毛も 耳も 上へ なびき、きばは 上むき。くさりの おもりで ゆかに とまる
const RB = M6(['#2a1828', '#42283f', '#5e3e58', '#7c5a74', '#a4849a', '#e0c8d8'], '#170c16'), RW = M6(['#20101e', '#341c30', '#4c2e46', '#66445e', '#8c6a84', '#c8a8c0'], '#12080f'), RM = M6(['#7a1c78', '#a4309e', '#cc4cc4', '#e678de', '#f8b0f0', '#ffffff'], '#3e0c40'), RE = M6(['#6a2464', '#8c3a84', '#b05aa6', '#cc80c2', '#e8b4e0', '#ffe4fa'], '#36103a'), RF = M6(['#b8a8c0', '#dcd0e4', '#f8f2fc', '#ffffff', '#ffffff', '#ffffff'], '#3c2440');
const swingA = (S) => 0.46 + S.sway * 0.1 + S.wind * 0.3 - S.hit * 0.6;
const upBat = bat({
  m: RB, web: RW, bone: RB, claw: RM, cy: -54, sph: [14, 20], amp: 0.6, earY: -66, drop: 4,
  wing: [[8, -57], [22, -60], [36, -66], [50.6, -70], [50, -60], [46, -51], [38, -48], [30, -42], [21, -44], [12, -38], [7, -46]], wingO: { dip: 0.24, flap: 6, fall: 11 },
  wingX(cv, W, S, id, d) { for (const [x, y] of [[20, -56], [31, -58], [41, -61]]) { const p = W(x, y); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([[p[0], p[1] - 2.6], [p[0] + 1.6, p[1]], [p[0], p[1] + 2.6], [p[0] - 1.6, p[1]]], RM, { n: [-0.2, -0.3] }); } void d; },
  ear: [[2, -68], [4, -74], [6.4, -80], [9.4, -84], [11.4, -78], [13, -70], [11.6, -61]], earIn: [[5, -69], [6.6, -74.6], [9, -80], [10.4, -73], [9.4, -65]], earM: RE,
  half: [[0, -71.4], [7, -70], [11, -62], [10.4, -54], [11, -46], [7, -38.6], [0, -35]],
  under(cv, U, S) {
    // くさり ＋ おもり（ゆか）
    const p = U(0, -39), a = swingA(S), q = [-12 + (S.sway * 0.8) - S.hit * -10, -10.4], n = 6; void a;
    for (let i = 0; i < n; i++) { const u = (i + 0.4) / n, x = mix(p[0], q[0], u), y = mix(p[1], q[1], u), r = Math.atan2(q[1] - p[1], q[0] - p[0]); const id = cv.part({ ol: 'line', cast: false }); cv.ell(x, y, i % 2 ? 1.5 : 2.8, i % 2 ? 2 : 1.9, RM, { rot: r }); if (!(i % 2)) dot(cv, x, y, 1.2, 0.6, '#3e0c40', r); void id; }
    for (const d of [-1, 1]) for (const k of [-1.5, 0.2, 1.8]) { const h = U(d * 3.6, -38); lock(cv, h, [h[0] + k * 0.8 - 0.6, h[1] + 3], [h[0] + k - d * 1.6 - 1, h[1] + 6], 1.4, RF, { ol: 'line', root: false, tip: 0.24 }); }
    const id = ball(cv, q, 8.2, 8.2, RM); cv.crease(Array.from({ length: 19 }, (_, i) => [q[0] + Math.cos(i * 0.349) * 6, q[1] + Math.sin(i * 0.349) * 6]), 0.5, -0.36, { parts: [id] }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly([[q[0] - 3, q[1] - 2.4], [q[0], q[1] + 3.6], [q[0] + 3, q[1] - 2.4]], RF, { n: 'bevel', bw: 1 }); cv.glaze(q[0] - 3.4, q[1] - 4, 2.6, 1.6, '#ffffff', 0.8, { rot: -0.6 });
  },
  face(cv, U, S, id) {
    furs(cv, [id], (p) => U(...p), [[-7, -46], [-3, -44], [3, -44], [7, -46], [-5, -40], [0, -39], [5, -40], [-9, -56], [9, -56]], { a: -1.57, l: 3 });
    // 上へ なびく むねの 毛
    cv.part({ ol: 'none', clip: id, cast: false }); { const l = []; for (let i = 0; i <= 8; i++) { const x = -7 + i * 1.75; l.push(U(x, i % 2 ? -52.4 + Math.abs(x) * 0.5 : -47 + Math.abs(x) * 0.3)); } cv.poly([...l, U(8, -40), U(4, -36), U(-4, -36), U(-8, -40)], RE, { n: 'sphere', bias: -0.12 }); }
    for (const [x, a, L] of [[-3.4, -1.9, 7], [3.4, -1.2, 7], [0, -1.55 + S.sway * 0.06, 11]]) tuft(cv, U(x, -69), a, L, 2.4, RB, { root: true });
    for (const d of [-1, 1]) { const p = U(d * 5, -61.4); if (S.hurt && !S.shut) { ouch(cv, p[0], p[1], 2.8, d, '#ff80f4'); continue; } if (!S.shut) cv.glaze(p[0], p[1], 6, 5.4, '#ff50f0', 0.36, { parts: [id] }); eye(cv, p[0], p[1], 6.6, 6.2, { side: d, white: null, iris: ['#b01cae', '#f050ea', '#ffc4fc'], pupil: 'round', pr: 0.34, lid: 0.06 + (S.wind || S.hit ? 0.2 : 0), tilt: S.wind || S.hit ? 0.3 : -0.14, ir: 0.95, shut: S.shut, bold: true, rim: S.shut ? '#e890e0' : '#170c16' }); }
    { const q = U(0, -57.4); cv.part({ ol: 'line', cast: false }); cv.poly(shape([[q[0] - 1.8, q[1] + 0.4], [q[0], q[1] - 1.4], [q[0] + 1.8, q[1] + 0.4], [q[0], q[1] + 1.2]], 2), RM, { n: 'sphere' }); }
    const p = U(0, -52.6); if (S.open > 0.25) { cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 4, 2 + S.open * 1.8, mouthIn, { n: [0, 0] }); } else ink(cv, curve([[p[0] - 4.6, p[1] - 0.6], [p[0], p[1] + 1], [p[0] + 4.6, p[1] - 0.6]], 5), '#170c16', 3);
    for (const d of [-1, 1]) fang(cv, p[0] + d * 2.6, p[1] + 0.8 + S.open, 1.1, 3.4, -1, RF);
  },
});
const upFx = (g, S) => { for (const [x, y, p] of [[-30, -26, 0], [22, -20, 0.3], [34, -34, 0.6], [-4, -18, 0.8]]) { const k = (S.t + p) % 1; g.line([[x, y - k * 16], [x, y - k * 16 - 4]], '#f4a0ee', 0.6 * Math.sin(k * Math.PI), 2); } if (S.hit) for (const r of [10, 17]) g.ell(0, -54, r * 1.3, r * 0.8, '#f070e8', 0.22 * S.hit, true); };

// ───── よいやみコウモリ: 夕やみの むらさき。大きな 頭と 毛の えり、まぶしそうに ほそめた 目。小さな 仲間が つきまとう
const DB = M6(['#20142a', '#30203c', '#463250', '#5e4868', '#86708e', '#c4b2ca'], '#120a18'), DW = M6(['#120c18', '#1c1426', '#2a2038', '#3c3050', '#5c4e74', '#9a8cb4'], '#0a060e'), DM = M6(['#4a3c50', '#665670', '#84748c', '#a494aa', '#cabcd0', '#f8f0fc'], '#241a2a'), DEAR = M6(['#4a1c58', '#6a2c7c', '#9044a4', '#b468c4', '#dca0e6', '#ffe0ff'], '#260c30');
const tinyBat = (cv, x, y, k, S, p) => { const f = Math.sin((S.t * 2 + p) * TAU) * 2.6; cv.part({ ol: 'line', cast: false }); for (const d of [-1, 1]) cv.poly([[x, y - 1.4 * k], [x + d * 3 * k, y - (2.4 + f * 0.4) * k], [x + d * 7.4 * k, y - (3.2 + f) * k], [x + d * 6 * k, y + (0.6 - f * 0.5) * k], [x + d * 4 * k, y - f * 0.2 * k], [x + d * 2.6 * k, y + 1.4 * k], [x, y + 1.6 * k]], DW, { n: [-0.1, -0.2], bias: 0.1 }); cv.part({ ol: 'soft', cast: false }); cv.poly(shape([[x - 1.9 * k, y - 3.8 * k, 1], [x - 0.8 * k, y - 2.2 * k], [x + 0.8 * k, y - 2.2 * k], [x + 1.9 * k, y - 3.8 * k, 1], [x + 2 * k, y], [x, y + 2.8 * k], [x - 2 * k, y]], 2), DB, { n: 'sphere' }); dot(cv, x - 0.9 * k, y - 0.6 * k, 0.6, 0.6, '#e090ff'); dot(cv, x + 0.9 * k, y - 0.6 * k, 0.6, 0.6, '#e090ff'); };
const duskCore = bat({
  m: DB, web: DW, bone: DB, claw: DM, cy: -40, sph: [21, 24], amp: 1, earY: -58, drop: 9,
  wing: [[15, -46], [24, -55], [36, -64], [52.6, -74.6], [50, -58], [42, -42.6], [35, -46], [27, -35], [15, -34]], wingO: { dip: 0.2, flap: 6, fall: 20 },
  wingX(cv, W, S, id) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([W(14, -33), W(27, -35), W(35, -46), W(42, -42), W(50, -58), W(46, -60), W(40, -49), W(34, -52), W(26, -41), W(14, -40)], M6(['#2c1c48', '#442c68', '#60408a', '#8058a8', '#a888c8', '#e0ccf4']), { n: [0.1, 0.1], bias: -0.08 }); for (const l of [[[17, -46], [34, -60]], [[18, -42], [34, -50]], [[17, -39], [27, -39]]]) cv.crease(l.map((p) => W(...p)), 0.4, 0.22, { parts: id }); },
  ear: [[4.6, -58], [7, -64], [11, -71], [15.4, -77], [16.6, -66], [17, -53], [14, -48]], earIn: [[8, -58], [10, -65], [14, -72], [15, -63], [13.8, -55]], earM: DEAR,
  half: [[0, -61.4], [8, -60.6], [16, -54], [19.4, -44], [18, -32], [12, -22.6], [6, -17.6], [0, -16]],
  under(cv, U) { for (const d of [-1, 1]) for (const k of [-2.2, 0, 2.2]) lock(cv, U(d * 7 + k * 0.4, -20), lowY(U(d * 7 + k, -15)), lowY(U(d * 7 + k * 1.3, -10.6)), 1.9, DM, { ol: 'line', root: false, tip: 0.2 }); },
  face(cv, U, S, id) {
    // えりの 毛
    for (const [x, y, a, L] of [[-15, -33, 2.2, 8], [15, -33, 0.94, 8], [-12, -29, 1.96, 9], [12, -29, 1.18, 9], [-7.4, -27, 1.76, 10], [7.4, -27, 1.38, 10], [0, -26, 1.57, 11]]) tuft(cv, U(x, y), a, L, 4.4, x ? DB : DM, { ol: 'soft', d: 0.2 });
    furs(cv, [id], (p) => U(...p), [[-5, -57], [0, -58], [5, -57], [-2.4, -54], [2.4, -54], [-15, -44], [15, -44], [-14, -38], [14, -38]], { a: 1.57, l: 3.4, d: 0.22 });
    const mz = cv.part({ ol: 'soft', clip: null, cast: false }); cv.poly(tufted(shape(mirror([[0, -39], [6, -38.4], [9.4, -33], [6, -28], [0, -26.4]]).map((q) => U(...q)), 4), 0.7, 2.8), DM, { n: 'sphere' }); void mz;
    const p = U(0, -32.6); if (S.open > 0.25) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[p[0] - 6, p[1] - 1.4], [p[0], p[1] - 0.6], [p[0] + 6, p[1] - 1.4], [p[0] + 4, p[1] + 2.4 + S.open * 1.6], [p[0], p[1] + 3.6 + S.open * 1.8], [p[0] - 4, p[1] + 2.4 + S.open * 1.6]], 4), mouthIn, { n: [0, 0] }); } else ink(cv, curve([[p[0] - 6, p[1] - 1.6], [p[0] - 3, p[1] + 0.4], [p[0], p[1] - 0.8], [p[0] + 3, p[1] + 0.4], [p[0] + 6, p[1] - 1.6]], 4), '#120a18', 3);
    for (const d of [-1, 1]) fang(cv, p[0] + d * 3.4, p[1] - 0.2, 1.4, 4.6, 1, RF);
    { const q = U(0, -38); cv.part({ ol: 'line', cast: false }); cv.poly(shape([[q[0] - 2.6, q[1] - 0.6], [q[0], q[1] - 2], [q[0] + 2.6, q[1] - 0.6], [q[0], q[1] + 1.8]], 2), DEAR, { n: 'sphere' }); }
    // ほそめた 目
    for (const d of [-1, 1]) { const e = U(d * 7.4, -45.6); if (S.hurt && !S.shut) { ouch(cv, e[0], e[1], 3.6, d, '#e48aff', 4); continue; } if (S.shut) { ink(cv, curve([[e[0] - 4.6, e[1]], [e[0], e[1] + 2.2], [e[0] + 4.6, e[1]]], 6), '#c88ae0', 4); continue; } cv.glaze(e[0], e[1], 8, 6, '#b040f0', 0.42, { parts: [id] }); eye(cv, e[0], e[1], 9.6, 9, { side: d, white: null, iris: ['#7a1cc0', '#b85af0', '#eec0ff'], pupil: 'round', pr: 0.36, lid: S.wind || S.hit ? 0.3 : 0.52, tilt: S.wind || S.hit ? 0.28 : -0.12, ir: 0.96, bold: true, rim: '#120a18', shut: false }); cv.part({ ol: 'soft', cast: false }); cv.poly(shape([[e[0] - 5.2, e[1] + 4.6], [e[0] - 3, e[1] + 2.4], [e[0], e[1] + 1.7], [e[0] + 3, e[1] + 2.4], [e[0] + 5.2, e[1] + 4.6], [e[0], e[1] + 6]], 3), DB, { n: 'sphere' }); }
  },
});
const duskBat = (cv, S) => { duskCore(cv, S); tinyBat(cv, -39, -22 - S.breath * 1.4, 1, S, 0.1); tinyBat(cv, 38, -16 + S.sway2 * 1.2, 0.9, S, 0.5); };
const duskFx = (g, S) => { twinkle([[-30, -12, 1.4, 0], [30, -34, 1.6, 0.5], [0, -76, 1.8, 0.7]], '#dcb0ff')(g, S); if (S.hit) for (let i = 0; i < 5; i++) g.ell(-14 + i * 7, -18 + (i % 2) * 4, 3, 2, '#8a50c8', 0.4, true); };

// ───── フクロウ（すわる）。o: m, dark, mid, face, belly, foot, lens(cv, p, d, S), wingF(cv, R, S, d), bellyX(cv, U, S, b, id), base(cv, S), tuftP（耳の 羽）, tuftM, beak, headX, over
function perchOwl(o) {
  return (cv, S) => {
    const U = stand(S, 84, { fwd: 4, sq: 0.2 }), op = S.raise * 0.4 + S.wind * 0.1 + S.hit * 0.1 + (S.idle ? Math.max(0, S.flap) * 0.03 : 0);
    o.base?.(cv, S, U);
    for (const x of [-6, 6, 0]) { cv.part({ ol: 'line' }); cv.stroke([U(x, -20), [U(x * 1.4, 0)[0], o.tailY ?? -4]], [5, 3.2], o.dark); }
    for (const d of [-1, 1]) { const a = op * 1.1 - S.down * 0.12, R = (x, y) => { const p = [d * (x - 22), y + 60], c = Math.cos(a * -d), s = Math.sin(a * -d); return U(d * 22 + p[0] * c - p[1] * s, -60 + p[0] * s + p[1] * c); }; o.wingF(cv, R, S, d); }
    for (const d of [-1, 1]) { const x = d * (9.4 + S.down * 3), y = o.footY ?? 0; for (const k of [-3.6, 3.6, 0]) { cv.part({ ol: 'line' }); lock(cv, [x + k * 0.4, y - 6.4], [x + k, y - 4.4], [x + k * 1.5, y - 1], 2.7, o.foot, { ol: 'line', root: false, tip: 0.5 }); fang(cv, x + k * 1.5, y - 1.8, 0.9, 1.4, 1, o.nail || o.dark); } }
    const id = cv.part({ ol: 'line' }), c = U(-2, -38); cv.poly(tufted(shape(mirror(o.body || [[0, -66], [14, -64], [24, -54], [26.4, -38], [22, -20], [12, -10], [0, -7.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] + 8 ? 1.2 : 0.2), 3.8), o.m, { n: 'sphere', sph: [c[0], c[1], 28, 32] });
    const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -55], [9, -53], [16, -43], [16.6, -30], [11, -17], [0, -12.6]]).map((p) => U(...p)), 5), 1.1, 3.4), o.belly, { n: 'sphere' });
    o.bellyX(cv, U, S, b, id);
    const H = at(...U(0, -73 + S.hit * 1.6), S.sway * 0.03 + S.hurt * 0.1 + S.down * 0.12, 1);
    for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.6 + S.hurt * 5 + S.down * 5; o.tuft(cv, H, d, e, S); }
    const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(tufted(shape(H.all(mirror([[0, -15], [12, -13.6], [21, -7], [22.4, 2], [18, 9.6], [9, 13.6], [0, 14.4]])), 5), (x, y) => (y > hc[1] + 4 ? 1.4 : 0.1), 3.6), o.m, { n: 'sphere', sph: [hc[0], hc[1], 25, 17] });
    o.headX?.(cv, H, S, h);
    for (const d of [-1, 1]) { const p = H([d * 9.4, 0]); if (S.hurt && !S.shut) { o.disc(cv, p, d, S); ouch(cv, p[0], p[1], 5, d, o.ouch, 4); } else { o.disc(cv, p, d, S); if (S.shut) ink(cv, curve([[p[0] - 6.4, p[1] - 0.6], [p[0], p[1] + 3], [p[0] + 6.4, p[1] - 0.6]], 7), o.lash, 5); else o.lens(cv, p, d, S); } o.brow?.(cv, H, d, S); }
    if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.4, 7], [2.4, 7], [0, 10 + S.open * 3]]), 2), o.beak, { n: 'sphere', bias: -0.3 }); }
    const bk = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.8, 4.4], [0, 2.4], [2.8, 4.4], [1.8, 8], [0, 11.4], [-1.8, 8]]), 3), o.beak, { n: 'sphere' }); cv.crease(H.all([[-2, 6], [0, 7], [2, 6]]), 0.36, -0.36, { parts: [bk] });
    o.over?.(cv, U, S, H);
  };
}
// ───── つららフクロウ: 氷の 柱に とまる。つばさの さきと 耳の 羽が つらら、白い まんまるの 目、むねに 雪の けっしょう
const IO = M6(['#28586c', '#3a7488', '#5490a6', '#76aec2', '#a8d4e2', '#f0fcff'], '#142e3a'), IOD = M6(['#1e4452', '#2c5a6a', '#3e7284', '#5a90a2', '#88b8c6', '#d4eef4'], '#0e242c'), IOW = M6(['#8cb4c8', '#bcd8e6', '#e4f2f8', '#fafeff', '#ffffff', '#ffffff'], '#35586a'), ICE2 = M6(['#4c9cba', '#7cc4da', '#aee2f0', '#d8f6fc', '#ffffff', '#ffffff'], '#1e5468');
const flake = (cv, p, r, m, clip) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + 0.52, c = Math.cos(a), s = Math.sin(a); cv.part({ ol: 'none', clip, cast: false }); cv.stroke([[p[0] - c * r, p[1] - s * r], [p[0] + c * r, p[1] + s * r]], 0.55, m, { n: [-0.2, -0.3] }); for (const q of [-1, 1]) for (const e of [-0.6, 0.6]) { cv.part({ ol: 'none', clip, cast: false }); cv.stroke([[p[0] + c * r * 0.56 * q, p[1] + s * r * 0.56 * q], [p[0] + c * r * 0.56 * q + Math.cos(a + e) * r * 0.34 * q, p[1] + s * r * 0.56 * q + Math.sin(a + e) * r * 0.34 * q]], 0.42, m, { n: [-0.2, -0.3] }); } } };
const iceOwl = perchOwl({
  m: IO, dark: IOD, belly: IOW, foot: ICE2, nail: IOD, footY: -5, tailY: -10, ouch: '#1c5a70', lash: '#143440', beak: ICE2,
  base(cv, S) { for (const [x, y0, y1, w] of [[-15, -5, 0, 6], [15, -5, 0, 6]]) facet(cv, [[x - w, y1], [x - w * 0.9, y0], [x, y0 - 3], [x + w * 0.9, y0], [x + w, y1]], ICE2, { bias: -0.06 }); facet(cv, [[-14, 0], [-13, -6.4], [-5, -9], [6, -8.4], [13, -6], [14, 0]], ICE2); void S; },
  wingF(cv, R, S, d) {
    for (const [i, x, y] of [[0, 45, -21], [1, 40.6, -17], [2, 35.6, -15], [3, 30, -15.4]]) { const a = R(30 + (3 - i) * 2.6, -42), b = R(x, y), id = cv.part({ ol: 'line', cast: false }); cv.stroke([a, R(mix(34 + (3 - i) * 1.6, x, 0.5), -28), [b[0], b[1] - 3]], [4.6, 4.8, 2.8], IOD); cv.crease([a, b], 0.36, -0.34, { parts: [id] }); drip(cv, [b[0], b[1] - 5.6], 9.6 - i * 0.5, 2.7, ICE2, 0, -3); }
    const id = cv.part({ ol: 'line' }), c = R(33, -46); cv.poly(shape([R(20, -62), R(29, -61), R(38, -55), R(42.6, -43), R(44, -29), R(37, -25), R(31, -26), R(26, -29), R(21, -42)], 4), IO, { n: 'sphere', sph: [c[0], c[1], 15, 20], bias: d > 0 ? -0.05 : 0 });
    for (const [y, x0, x1] of [[-49, 26, 40], [-42, 26, 42], [-35, 27, 43]]) for (let x = x0; x < x1; x += 5) { cv.part({ ol: 'none', clip: id, cast: false }); const p = R(x + 2, y); cv.poly([[p[0] - 2.4, p[1] - 2], [p[0] + 2.4, p[1] - 2], [p[0] + 0.3, p[1] + 4]], IOW, { n: 'bevel', bw: 1, bias: -0.1 }); }
  },
  bellyX(cv, U, S, b, id) { for (const [x, y] of [[-6, -48], [0, -47], [6, -48], [-9, -40], [9, -40], [-10, -30], [10, -30], [-7, -22], [0, -20], [7, -22]]) cv.crease(curve([U(x - 2.4, y - 1.4), U(x, y + 1.4), U(x + 2.4, y - 1.4)], 4), 0.5, -0.22, { parts: [b] }); flake(cv, U(0, -34), 7.4, ICE2, b); for (const [x, y, r] of [[-21, -48, 1.8], [21, -50, 2], [-22, -30, 1.7], [22, -31, 2], [-12, -60, 1.7], [12, -60, 1.5]]) starAt(cv, U(x, y), r * 1.3, { clip: id, q: 0.36, m: IOW }); },
  tuft(cv, H, d, e) { for (const [x0, x1, y1, w] of [[16, 26, -22, 3.6], [11, 17, -23, 3], [19.6, 28, -13, 2.8]]) { const p = H([d * x0, -8]), q = H([d * (x1 + e * 0.5), y1 + e]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), T = at(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2); facet(cv, T.all([[-w, 1], [-w * 0.8, -L * 0.45], [0, -L], [w * 0.8, -L * 0.45], [w, 1]]), ICE2, { c: T([-w * 0.2, -L * 0.4]) }); } },
  headX(cv, H, S, h) { for (const [x, y, a, L] of [[-3, -13, 1.9, 6], [3, -13, 1.24, 6], [0, -14, 1.57, 8]]) tuft(cv, H([x, y]), a, L, 2.4, IOW, { ol: 'soft' }); void h; void S; },
  disc(cv, p) { const n = 18, i = cv.part({ ol: 'soft', cast: false }); cv.poly(Array.from({ length: n * 2 }, (_, k) => { const a = k * Math.PI / n, r = k % 2 ? 9.8 : 11.4; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; }), IOW, { n: 'sphere' }); for (let k = 0; k < n; k++) { const a = k * TAU / n + 0.2; cv.crease([[p[0] + Math.cos(a) * 8, p[1] + Math.sin(a) * 8], [p[0] + Math.cos(a) * 10.4, p[1] + Math.sin(a) * 10.4]], 0.3, -0.24, { parts: [i] }); } },
  lens(cv, p, d, S) { const k = 1 + S.raise * 0.12; ball(cv, p, 7.4, 7.4, IOW, { cast: false }); ball(cv, p, 5.2 * k, 5.2 * k, M6(['#2c88a8', '#48a8c8', '#7cd0e8', '#a8e8f8', '#dcfaff', '#ffffff'], '#1c5a70'), { ol: 'soft', cast: false, bulge: 0.5 }); dot(cv, p[0], p[1], 1.5 * k, 3.8 * k, '#0c2630'); dot(cv, p[0] - 2.4, p[1] - 2.8, 1.6, 1.4, '#ffffff'); dot(cv, p[0] + 2.4, p[1] + 2.6, 0.8, 0.7, '#ffffff'); },
  brow(cv, H, d, S) { const w = S.wind || S.hit ? 1.6 : 0; cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all([[d * 2, -7 + w], [d * 6, -10 + w * 0.6], [d * 13, -11.4], [d * 19.4, -9], [d * 14, -9.2], [d * 7, -7.8 + w * 0.6]]), 3), IOD, { n: 'sphere' }); },
});
const iceOwlFx = (g, S) => { twinkle([[-46, -70, 2.2, 0], [44, -82, 2.4, 0.45], [50, -44, 1.6, 0.7], [-30, -96, 1.6, 0.25]], '#e4fbff')(g, S); for (let i = 0; i < 4; i++) { const p = (S.t + i * 0.25) % 1; g.ell(-42 + i * 28 + Math.sin(p * TAU + i) * 2, -90 + p * 70, 1, 1, '#ffffff', 0.8 * Math.sin(p * Math.PI)); } if (S.raise > 0.5) for (const r of [14, 20]) for (const d of [-1, 1]) g.ell(d * 9.4, -73, r, r, '#c8f6ff', 0.2, true); };

// ───── しまのよるフクロウ: 夜の 島の 見はり番。むらさきの わの 目、マントの ような つばさ、かた手に ランプ
const PO = M6(['#1c1226', '#2a1c38', '#3e2c50', '#56406c', '#7e6694', '#c0acd0'], '#0e0814'), POD = M6(['#140c1c', '#1e1428', '#2c1f3a', '#40304e', '#625072', '#a08cb0'], '#0a060e'), POL = M6(['#4a3a5c', '#6a567e', '#8c74a2', '#ac94c0', '#d0bce0', '#f8ecff'], '#241830'), POV = M6(['#4c1c98', '#6a30c4', '#8c50e4', '#ae7cf6', '#d8b8ff', '#ffffff'], '#240c50'), LAMPG = M6(['#b080f0', '#cca4ff', '#e4ccff', '#f6ecff', '#ffffff', '#ffffff'], '#4c2c80');
const isleOwl = perchOwl({
  m: PO, dark: POD, belly: POL, foot: POV, nail: POL, ouch: '#c890ff', lash: '#c8a4f0', beak: POV,
  wingF(cv, R, S, d) {
    for (const [i, x, y] of [[0, 46, -20], [1, 41, -16], [2, 35.6, -14], [3, 30, -14.6]]) { const id = cv.part({ ol: 'line', cast: false }); cv.stroke([R(30 + (3 - i) * 2.6, -44), R(mix(34 + (3 - i) * 1.6, x, 0.5), -30), R(x, y)], [5, 5.2, 2.2], POD); cv.crease([R(31 + (3 - i) * 2.4, -40), R(x, y - 1)], 0.36, 0.24, { parts: [id] }); for (const k of [0.35, 0.6, 0.82]) { const p = [mix(R(31 + (3 - i) * 2.4, -40)[0], R(x, y)[0], k), mix(R(31, -40)[1], R(x, y)[1], k)]; cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([[p[0] - 4, p[1] + 1.4], [p[0], p[1]], [p[0] + 4, p[1] + 1.4]], 0.9, POL, { bias: -0.2 }); } }
    const id = cv.part({ ol: 'line' }), c = R(33, -46); cv.poly(tufted(shape([R(18, -63), R(28, -62), R(38, -55), R(43, -43), R(44, -31), R(37, -26), R(31, -27), R(26, -30), R(20, -42)], 4), 0.6, 3), PO, { n: 'sphere', sph: [c[0], c[1], 15, 20], bias: d > 0 ? -0.05 : 0 });
    for (const [y, x0, x1] of [[-49, 26, 40], [-42, 26, 42], [-35, 27, 43]]) for (let x = x0; x < x1; x += 5) { const p = R(x + 1, y); cv.crease(curve([[p[0] - 2.4, p[1] - 1.6], [p[0], p[1] + 1.6], [p[0] + 2.4, p[1] - 1.6]], 4), 0.6, 0.34, { parts: [id] }); }
    starAt(cv, R(36, -52), 2, { clip: id, m: LAMPG }); starAt(cv, R(39, -39), 1.6, { clip: id, m: LAMPG });
  },
  bellyX(cv, U, S, b, id) { // むねに 島の 星座
    for (const [y, n] of [[-49, 3], [-43, 4], [-37, 5], [-31, 5], [-25, 4], [-19, 3]]) for (let i = 0; i < n; i++) { const p = U((i - (n - 1) / 2) * 6, y); cv.part({ ol: 'none', clip: b, cast: false }); cv.poly(shape([[p[0] - 2, p[1] - 1.6], [p[0] + 2, p[1] - 1.6], [p[0], p[1] + 2.2]], 2), M6(['#5a4470', '#6a5282', '#7c6296', '#9278ac', '#b49ccc', '#e0d0f0']), { n: 'sphere', bias: -0.05 }); }
    for (const [x, y, r, q] of [[-20, -50, 2, 0], [20, -54, 2, 0.4], [-22, -30, 1.8, 0.7], [22, -32, 1.8, 0.2], [-12, -59, 1.8, 0.5], [13, -60, 1.5, 0.8]]) starAt(cv, U(x, y), r * (1.2 + 0.3 * Math.sin((S.t + q) * TAU)), { clip: id, q: 0.36, m: SNOW }); },
  tuft(cv, H, d, e) { for (const [pts, m] of [[[[7, -10], [14, -16], [22, -19 + e * 0.6], [28 + e * 0.6, -25 + e], [27, -13 + e * 0.5], [22.6, -1]], PO], [[[13, -10], [20, -15 + e * 0.4], [26 + e * 0.5, -21.6 + e], [24.6, -11 + e * 0.5], [21, -4]], POL]]) { cv.part({ ol: m === PO ? 'line' : 'soft', cast: false }); cv.poly(shape(H.all(pts.map(([x, y]) => [d * x, y])), 3), m, { n: 'sphere', bias: m === PO ? 0 : -0.16 }); } },
  headX(cv, H) { cv.part({ ol: 'line', cast: false }); cv.poly(crescent(H([0, -9.4]), 4, -1.57, 0.4), LAMPG, { n: 'bevel', bw: 1 }); },
  disc(cv, p) { const n = 16, i = cv.part({ ol: 'soft', cast: false }); cv.poly(Array.from({ length: n * 2 }, (_, k) => { const a = k * Math.PI / n, r = k % 2 ? 9.8 : 11.6; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; }), POL, { n: 'sphere' }); for (let k = 0; k < n; k++) { const a = k * TAU / n + 0.2; cv.crease([[p[0] + Math.cos(a) * 8, p[1] + Math.sin(a) * 8], [p[0] + Math.cos(a) * 10.6, p[1] + Math.sin(a) * 10.6]], 0.3, -0.24, { parts: [i] }); } },
  lens(cv, p, d, S) { const k = 1 + S.raise * 0.1; ball(cv, p, 8, 8, POV, { cast: false }); ball(cv, p, 6 * k, 6 * k, LAMPG, { ol: 'none', cast: false, bulge: 0.4 }); ball(cv, p, 4.6 * k, 4.6 * k, POV, { ol: 'none', cast: false, bulge: 0.4 }); dot(cv, p[0], p[1], 2.7, 2.7, '#0e0618'); dot(cv, p[0] - 2.8, p[1] - 3, 1.5, 1.3, '#ffffff'); dot(cv, p[0] + 2.6, p[1] + 2.8, 0.8, 0.7, '#ffffff'); },
  brow(cv, H, d, S) { const w = S.wind || S.hit ? 1.6 : 0; cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all([[d * 1.4, -6 + w], [d * 6, -9.6 + w * 0.6], [d * 13, -11.6], [d * 21, -11], [d * 14, -9], [d * 7, -7 + w * 0.6]]), 3), POD, { n: 'sphere' }); },
  over(cv, U, S) { // ランプ（ひだりの つばさの さきで もつ）
    const p = U(-34, -34 - S.raise * 12 - S.wind * 2), a = S.sway * 0.08 + S.hit * 0.3, T = at(p[0], p[1], a, 1), q = T([0, 14]); cv.glaze(q[0], q[1], 13, 13, '#d0a0ff', 0.4);
    limb(cv, curve(T.all([[-3, 6], [0, 0], [3, 6]]), 5), 0.8, bronze, { cast: false }); const g = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-4, 8], [4, 8], [5.4, 14], [4, 20], [-4, 20], [-5.4, 14]]), 3), LAMPG, { n: 'sphere' }); starAt(cv, q, 3.6 + S.breath * 0.4, { m: GLOWY, q: 0.36 }); for (const x of [-2.6, 2.6]) cv.crease(T.all([[x, 8], [x * 1.3, 14], [x, 20]]), 0.4, -0.4, { parts: [g] });
    lump(cv, T.all([[-5, 8.4], [-3, 5.6], [0, 4.4], [3, 5.6], [5, 8.4]]), bronze, { k: 2 }); slab(cv, T.all(box(-5, 19.4, 5, 22)), bronze, { r: 0.8, bw: 0.8 });
    for (const k of [-2.4, 0.4, 3]) lock(cv, T([k - 2, -3]), T([k - 1, 0]), T([k * 0.6, 2.4]), 1.9, PO, { ol: 'line', root: false, tip: 0.5 });
  },
});
const isleFx = (g, S) => { g.ell(-34, -20 - S.raise * 12, 12, 12, '#dcb8ff', 0.2 + S.breath * 0.05, true); twinkle([[-46, -80, 2, 0], [42, -88, 2.4, 0.45], [51, -46, 1.7, 0.7]], '#e0c4ff')(g, S); if (S.raise > 0.5) for (const d of [-1, 1]) g.ell(d * 9.4, -73, 15, 15, '#b070ff', 0.24, true); };

// ───── よふかしフクロウ: ナイトキャップを かぶったまま おきている。目の 下に くま、かたほうの まぶたが おちかけ
const NO = M6(['#262a38', '#363c4c', '#4a5164', '#626a80', '#8c94a8', '#ccd2e0'], '#12141c'), NOD = M6(['#1c1f2a', '#282d3a', '#383e4e', '#4c5466', '#6e778c', '#aab2c4'], '#0e1016'), NOF = M6(['#3c4c94', '#5668b8', '#7488d4', '#96a8e8', '#c0ccf8', '#f4f7ff'], '#1c2450'), NOB = M6(['#2c4a9c', '#3e66c4', '#5a84e0', '#84a8f4', '#b8d0ff', '#ffffff'], '#142458'), CAPM = M6(['#24387c', '#3450a4', '#4a6cc8', '#6c8ee4', '#a0baf8', '#ecf2ff'], '#121c44');
const lateOwl = (cv, S) => {
  const U = hover(S, { b: 1.8, drop: 6, dive: -2 }), a = -0.3 - S.flap * 0.26 - S.wind * 0.24 + S.hit * 0.34 + S.down * 0.7;
  for (const x of [-5, 5, 0]) { const i = cv.part({ ol: 'line' }); cv.stroke([U(x * 0.6, -24), lowY(U(x, -14)), lowY(U(x * 1.3 + S.sway * 0.5, x ? -8 : -5), -3)], [4, 3.6, 1.4], NOD); cv.crease([U(x * 0.6, -20), lowY(U(x * 1.2, -8))], 0.34, 0.22, { parts: [i] }); }
  for (const d of [-1, 1]) wing(cv, U(d * 14, -52), a, 41, d, { m: NOD, m2: NO, m3: NO, tip: NOF, n: 8, sweep: 1.3, bias: d > 0 ? -0.05 : 0.02 });
  for (const d of [-1, 1]) { const h = U(d * 6.4, -22), y = lowY([0, h[1] + 12], -4)[1]; limb(cv, [h, [h[0] + d * 0.6, y]], [3, 1.8], NOB); for (const k of [-2.6, 0, 2.6]) lock(cv, [h[0] + d * 0.6, y - 0.6], [h[0] + k * 0.8, y + 1.4], [h[0] + k * 1.2, y + 3], 1.5, NOB, { ol: 'line', root: false, tip: 0.3 }); }
  const id = cv.part({ ol: 'line' }), c = U(-1, -40); cv.poly(tufted(shape(mirror([[0, -60], [12, -58], [18.6, -48], [19, -38], [14, -26], [6, -20.4], [0, -19.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] ? 1.2 : 0.2), 3.4), NO, { n: 'sphere', sph: [c[0], c[1], 21, 23] });
  const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -54], [9, -52], [12.6, -42], [9, -28], [0, -22.6]]).map((p) => U(...p)), 4), 1, 3.2), M6(['#4c5672', '#66718e', '#8590ac', '#a6b0c8', '#ccd4e6', '#ffffff'], '#22283a'), { n: 'sphere' }); for (const [y, n] of [[-46, 3], [-40, 4], [-34, 3], [-28, 2]]) for (let i = 0; i < n; i++) { const p = U((i - (n - 1) / 2) * 5.6, y); cv.crease(curve([[p[0] - 2, p[1] - 1.2], [p[0], p[1] + 1.4], [p[0] + 2, p[1] - 1.2]], 4), 0.56, -0.36, { parts: [b] }); }
  // 青い むねかざりの 羽（前の 絵の 青い さき）
  for (const [x, L] of [[-3.4, 8], [3.4, 8], [0, 12]]) tuft(cv, U(x, -58), 1.57 - x * 0.05, L, 3, NOB, { ol: 'soft' });
  const H = at(...U(0, -67 + S.hit), S.sway * 0.05 + S.hurt * 0.12 + S.down * 0.16 + (S.idle ? 0.03 : 0), 1);
  { const e = S.ear * 1.6 + S.hurt * 4 + S.down * 3; cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-7, -9], [-11, -14 + e * 0.4], [-16 - e * 0.3, -19.4 + e], [-17, -10 + e * 0.4], [-14.6, -2]]), 3), NO, { n: 'sphere' }); cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all([[-10.4, -10], [-14.8, -16 + e], [-15.4, -9 + e * 0.4], [-13.6, -5]]), 3), NOD, { n: [0.1, 0.1] }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(tufted(shape(H.all(mirror([[0, -13], [9, -12], [15.4, -6], [16, 2], [12, 9], [0, 11.6]])), 5), (x, y) => (y > hc[1] + 3 ? 1.2 : 0.1), 3.4), NO, { n: 'sphere', sph: [hc[0], hc[1], 18, 14] });
  const f = cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(tufted(shape(H.all(mirror([[0, -5.4], [6, -8.4], [13, -5], [13.8, 2], [9.4, 7.6], [0, 9.4]])), 5), 0.7, 3), NOF, { n: 'sphere' }); for (let k = 0; k < 14; k++) for (const d of [-1, 1]) { const q = H([d * 6.2, 0]), t = k * 0.449; if (Math.cos(t) * d < -0.3) continue; cv.crease([[q[0] + Math.cos(t) * 5.8, q[1] + Math.sin(t) * 5.8], [q[0] + Math.cos(t) * 7.4, q[1] + Math.sin(t) * 7.4]], 0.3, -0.22, { parts: [f] }); }
  for (const d of [-1, 1]) { const p = H([d * 6.2, -0.2]); for (const k of [0, 1]) cv.crease(curve([[p[0] - 3.6, p[1] + 4.6 + k * 1.3], [p[0], p[1] + 5.8 + k * 1.3], [p[0] + 3.6, p[1] + 4.6 + k * 1.3]], 4), 0.42, -0.44 + k * 0.14, { parts: [f] }); eyeOf(cv, S, p, 7.6, 8.4, d, { iris: ['#1c1430', '#3c2c60', '#8478c0'], pr: 0.52, lid: S.idle ? (d < 0 ? 0.22 : 0.5) : 0.24, tilt: -0.1, pupil: 'round', rim: '#12141c', ir: 0.9 }); }
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2, 5], [2, 5], [0, 7.4 + S.open * 3]]), 2), NOB, { n: 'sphere', bias: -0.3 }); }
  cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.4, 3.6], [0, 1.6], [2.4, 3.6], [1.4, 6.6], [0, 9], [-1.4, 6.6]]), 3), NOB, { n: 'sphere' });
  // ナイトキャップ
  const w = S.sway * 1.4 + S.hit * -2, e = H([23 + w, 3 - S.flap * 1.2 + S.down * 3]), cp = cv.part({ ol: 'line' });
  cv.poly(shape([H([-11.6, -7.6]), H([-8, -15]), H([0, -21]), H([9, -21.4]), H([17 + w * 0.5, -16]), H([22 + w, -7]), [e[0] + 1.6, e[1] - 1], [e[0] - 2, e[1]], H([16.6 + w * 0.7, -5]), H([12, -9]), H([12.4, -6.6]), H([0, -10])], 5), CAPM, { n: 'sphere' });
  for (const l of [[[11, -20], [12, -14], [11, -9]], [[17, -15], [15.4, -11], [14, -8]]]) cv.crease(curve(H.all(l), 4), 0.5, -0.3, { parts: [cp] }); for (const [x, y, r] of [[-3, -15, 2.2], [5, -17.4, 1.7], [3.6, -12.4, 1.4], [18.6, -8, 1.5], [-7.4, -11.4, 1.3]]) starAt(cv, H([x, y]), r, { clip: cp, five: true, m: GLOWY });
  const bd = cv.part({ ol: 'line' }); for (const [x, y] of [[-12, -6.4], [-8, -8], [-4, -9.2], [0, -9.6], [4, -9.2], [8, -8], [12, -6.4]]) cv.ell(...H([x, y]), 2.9, 2.4, SNOW, { bulge: 0.8 }); void bd; { const q = [e[0], e[1] + 2.6]; cv.part({ ol: 'line' }); for (const [x, y] of [[-1.6, -1], [1.6, -1], [-1.4, 1.6], [1.6, 1.6], [0, 0]]) cv.ell(q[0] + x, q[1] + y, 2.7, 2.6, SNOW, { bulge: 0.8 }); }
};
const lateFx = (g, S) => { if (S.raise > 0.5 || S.hit) for (const [x, y, p, r] of [[24, -80, 0, 3], [30, -86, 0.4, 2.2]]) { const k = (S.t + p) % 1, a = Math.sin(k * Math.PI), X = x + k * 6, Y = y - k * 6; g.line([[X - r, Y - r], [X + r, Y - r], [X - r, Y + r], [X + r, Y + r]], '#d4e0ff', a, 2); } twinkle([[-44, -34, 2, 0], [46, -32, 1.8, 0.5], [-28, -84, 2, 0.75]], '#cfdcff')(g, S); if (S.raise > 0.5 || S.hit) for (const r of [12, 20, 28]) g.line(Array.from({ length: 11 }, (_, j) => [Math.cos(0.57 + j * 0.2) * r, -58 + Math.sin(0.57 + j * 0.2) * r]), '#b8ccff', 0.7, 2); };

// ───── まばゆどり: まぶしい 白い はね。頭の 2本の ながい かざり羽の さきに 光の たま（前の 絵の はかりの 場所）
const DZ = M6(['#8c887c', '#b4b0a4', '#d4d1c8', '#ebe9e2', '#ffffff', '#ffffff'], '#4a463c', [-0.46, -0.14, 0.2, 0.56, 0.9]), DZG = M6(['#8a8474', '#b0aa96', '#d0cab6', '#e8e4d4', '#fbf8ec', '#ffffff'], '#4c4636'), DZW = M6(['#b8ae90', '#dcd4b8', '#f6f0dc', '#ffffff', '#ffffff', '#ffffff'], '#6a6044', [-0.5, -0.24, 0.02, 0.4, 0.86]), SUNY = M6(['#e0b850', '#f8d878', '#fff0ac', '#fffbe0', '#ffffff', '#ffffff'], '#7a6020');
const dazzle = (cv, S) => {
  const U = stand(S, 58, { fwd: 5, sq: 0.24, b: 1.3 }), op = S.flap * 0.1 + S.wind * -0.34 + S.hit * 0.5 + S.raise * 0.2 - S.down * 0.5;
  for (const d of [-1, 1]) { const R0 = U(d * 11, -34); // つばさ: かさなる 白い 羽（光の すじの ように とがる）
    for (const [r, A, L, w, m] of [[0, 0.86, 18, 3.2, DZG], [0, 0.56, 22, 3.4, DZG], [0, 0.26, 25, 3.6, DZW], [0, -0.04, 27.6, 3.6, DZW], [0, -0.34, 29, 3.6, DZW], [0, -0.64, 28.6, 3.4, DZW], [0, -0.92, 25, 3, DZW]]) { const t = A - op, c = Math.cos(t) * d, s = Math.sin(t), p = [R0[0] + c * 3, R0[1] + s * 3], e = [R0[0] + c * L, R0[1] + s * L], q = [R0[0] + c * L * 0.6 + s * d * 1.6, R0[1] + s * L * 0.6 - 1.2], id = cv.part({ ol: 'line' }); cv.stroke(curve([p, q, e], 5), [w * 0.7, w * 0.9, w, w, w * 0.94, w * 0.86, w * 0.7, w * 0.5, w * 0.34, w * 0.16, 0.2].slice(0, 11), m); cv.crease([p, q, e], 0.36, -0.26, { parts: [id] }); void r; }
    const id = cv.part({ ol: 'line' }), T = at(R0[0], R0[1], -op * d, 1, d); cv.poly(shape(T.all([[-5, -6], [2, -11], [10, -12], [14, -5], [12, 3], [4, 8], [-5, 5]]), 4), DZ, { n: 'sphere' }); for (const [x, y] of [[1, -4], [6.4, -4.4], [3.4, 0.4], [8.6, 0], [1, 4], [6, 4]]) cv.crease(curve(T.all([[x - 2, y - 1], [x, y + 1.2], [x + 2, y - 1]]), 3), 0.44, -0.3, { parts: [id] }); }
  for (const d of [-1, 1]) { const a = U(d * 6, -18), f = [d * (7 + S.down * 2) - (d < 0 ? S.hit * 3 : 0), -4]; limb(cv, [a, f], [2.4, 1.7], DZG); for (const k of [-3, 0, 3]) lock(cv, f, [f[0] + k * 0.7, f[1] + 1.6], [f[0] + k * 1.2, f[1] + 3.2], 1.5, DZG, { ol: 'line', root: false, tip: 0.3 }); }
  for (const x of [-4, 4, 0]) { cv.part({ ol: 'line' }); cv.stroke([U(x * 0.6, -20), U(x * 1.4, -11.6)], [3, 1.6], DZG); }
  const id = cv.part({ ol: 'line' }), c = U(-2, -33); cv.poly(tufted(shape(mirror([[0, -57], [7, -56], [11, -50], [12.4, -43], [17, -36], [18.6, -28], [15, -19], [8, -14.6], [0, -13.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] ? 1.2 : 0.1), 3.2), DZ, { n: 'sphere', sph: [c[0], c[1], 21, 26] });
  { const q = U(0, -29), b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, r = i % 2 ? 7.4 : 11; return [q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * 0.96]; }), DZW, { n: 'sphere' }); cv.glaze(q[0], q[1], 12, 12, '#fff6c0', 0.5 + S.hit * 0.3, { parts: [id, b] }); starAt(cv, q, 5 + S.breath * 0.5, { m: SUNY, q: 0.36, ol: 'soft' }); }
  const H = at(...U(0, -49), S.sway * 0.04 + S.hurt * 0.1 + S.down * 0.12, 1);
  // かざり羽（まんなかの 冠 ＋ 左右に のびて たれる 2本）
  for (const [d, x1, y1] of [[-1, 22, -20], [1, 22, -13.6]]) { const w = S.sway * 1.4, P = curve([H([d * 1.4, -7]), H([d * 3, -21]), H([d * 11, -26]), H([d * 19 + w, -24 + (y1 + 20) * 0.6]), H([d * x1 + w, y1])], 7), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.7 - (i / n) * 0.7), DZG); for (let i = 7; i < n - 1; i += 2) for (const k of [-1, 1]) { const q = P[i + 1], a = Math.atan2(q[1] - P[i][1], q[0] - P[i][0]) + k * 0.9, L = 6.6 - (i / n) * 2.4; cv.part({ ol: 'line', cast: false }); cv.poly(shape(at(P[i][0], P[i][1], a + Math.PI / 2).all([[0, 0.6], [-1.7, -L * 0.4], [-0.9, -L * 0.84], [0.2, -L], [1, -L * 0.8], [1.6, -L * 0.4]]), 3), DZW, { n: 'sphere' }); } const e = [P[n][0], P[n][1] + 4]; cv.glaze(e[0], e[1], 9, 9, '#fff6c8', 0.5); ball(cv, e, 4.4, 4.4, d < 0 ? DZW : SUNY); starAt(cv, e, 3.4, { m: d < 0 ? SUNY : DZW, q: 0.3 }); }
  for (const [x, a, L] of [[-2.4, -1.9, 9], [2.4, -1.2, 9], [0, -1.57, 13]]) tuft(cv, H([x, -7]), a + S.sway * 0.03, L, 2.4, DZW, { root: true });
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 5, -1.4]), 5.8, 6.4, d, { iris: ['#8a7428', '#d8bc58', '#fff4b8'], pr: 0.42, lid: S.wind || S.hit ? 0.26 : 0.16, tilt: S.wind || S.hit ? 0.24 : 0.06, pupil: 'round', white: '#ffffff', rim: '#3a3428' }); for (const k of [0, 1]) ink(cv, [H([d * (7.6 + k * 1), -3.6 - k * 0.2]), H([d * (9.6 + k * 0.8), -5.4 + k * 1.6])], '#3a3428', 2); }
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2, 4], [2, 4], [0, 7 + S.open * 3]]), 2), SUNY, { n: 'sphere', bias: -0.3 }); }
  cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.6, 3], [0, 1.4], [2.6, 3], [1.4, 6], [0, 8.6], [-1.4, 6]]), 3), SUNY, { n: 'sphere' });
};
const dazzleFx = (g, S) => { const k = 0.16 + S.breath * 0.05 + S.hit * 0.3; g.ell(0, -34, 26, 22, '#fffbe0', k, true); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2, r0 = 24 + S.hit * 4, r1 = 31 + (i % 2) * 4 + S.breath * 2 + S.hit * 6; g.line([[Math.cos(a) * r0, -32 + Math.sin(a) * r0 * 0.86], [Math.cos(a) * r1, -32 + Math.sin(a) * r1 * 0.86]], '#fffbe0', 0.5 + S.hit * 0.4, 2); } twinkle([[-34, -44, 2.4, 0], [35, -48, 2.2, 0.5], [26, -14, 1.8, 0.75]], '#ffffff')(g, S); };

// ───── むぎつぶドリ: 羽の 1まい 1まいが 麦の ほ。まるい おなか、くちばしに 麦つぶ
const WH = M6(['#8e6c1c', '#b8902e', '#dcb84c', '#eccc6c', '#fbe6a4', '#fffbe4'], '#4c380c'), WHB = M6(['#b08c44', '#d2b06a', '#ecd498', '#f8e8bc', '#fffbe6', '#ffffff'], '#604a1c'), WHG = M6(['#a06c18', '#c88c28', '#e8b040', '#f8cc64', '#ffe8a0', '#ffffff'], '#583a0a'), STEM = M6(['#7c7420', '#a09830', '#c4bc4c', '#dcd678', '#f2eeb0', '#ffffff'], '#444010');
export const kernel = (cv, p, a, L, w, m = WHG) => { const T = at(p[0], p[1], a + Math.PI / 2), id = cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[0, 0.6], [-w, -L * 0.36], [-w * 0.5, -L * 0.86], [0, -L], [w * 0.5, -L * 0.86], [w, -L * 0.36]]), 3), m, { n: 'sphere' }); cv.crease(T.all([[0, -L * 0.1], [0, -L * 0.8]]), 0.34, -0.36, { parts: [id] }); };
// 麦の ほ（ねもと → さき）
export function wheatEar(cv, p, a, L, o = {}) { const c = Math.cos(a), s = Math.sin(a), n = o.n || 4, k = o.k || 1, awn = o.awn ?? 6; for (let i = -1; i <= 1; i++) { const e = [p[0] + c * L, p[1] + s * L]; ink(cv, [e, [e[0] + Math.cos(a + i * 0.24) * awn, e[1] + Math.sin(a + i * 0.24) * awn]], '#c89c3c', 2); } cv.part({ ol: 'line', cast: false }); cv.stroke([p, [p[0] + c * L * 0.9, p[1] + s * L * 0.9]], 0.9 * k, STEM); kernel(cv, [p[0] + c * (L - 5 * k), p[1] + s * (L - 5 * k)], a, 6.4 * k, 1.9 * k); for (let i = n - 1; i >= 0; i--) for (const d of [-1, 1]) { const u = (o.from ?? 0.34) + (0.86 - (o.from ?? 0.34)) * (i / n), q = [p[0] + c * L * u, p[1] + s * L * u]; kernel(cv, q, a + d * 0.52, 6.6 * k, 2 * k, d < 0 ? WHG : WH); } }
const grainBird = (cv, S) => {
  const U = hover(S, { b: 1.9, drop: 5, dive: -3 }), f = S.flap * 0.2 + S.wind * -0.5 + S.hit * 0.4 - S.down * 0.5, k = S.sway;
  for (const [x, a, L] of [[-4, 1.9, 15], [4, 1.24, 15], [0, 1.57, 17]]) { const p = U(x, -19); wheatEar(cv, p, a + k * 0.05, Math.min(L, -p[1] - 3.4), { n: 2, awn: 2, from: 0.3, k: 1.1 }); }
  for (const d of [-1, 1]) for (const [a, L, y] of [[0.36, 24, -34], [-0.7, 27, -41], [0.02, 30, -37], [-0.34, 31, -40]]) { const A = a - f; wheatEar(cv, U(d * 9, y), d > 0 ? A : Math.PI - A, L * (S.down ? 0.86 : 1), { n: 4, k: 1.3, awn: 5, from: 0.36 }); }
  const id = cv.part({ ol: 'line' }), c = U(-1, -29); cv.poly(tufted(shape(mirror([[0, -45], [9, -43], [16, -33], [16.4, -24], [10, -16.4], [0, -14.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] ? 1 : 0.1), 3), WH, { n: 'sphere', sph: [c[0], c[1], 18, 17] });
  const b = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -38], [8, -36.6], [11.6, -28], [8, -20], [0, -17]]).map((p) => U(...p)), 4), 0.9, 2.8), WHB, { n: 'sphere' }); for (const [x, y] of [[-4.4, -32], [0, -31], [4.4, -32], [-6.4, -27], [-2.2, -26], [2.2, -26], [6.4, -27], [-3.6, -21.6], [0.4, -20.6], [4, -21.6]]) kernel(cv, U(x, y + 1.6), -1.57, 3.6, 1.1, WHG);
  for (const d of [-1, 1]) for (const q of [-1.8, 0, 1.8]) lock(cv, U(d * 5, -16), U(d * 5 + q, -13), U(d * 5 + q * 1.6, -10.6), 1.3, WHG, { ol: 'line', root: false, tip: 0.3 });
  const H = at(...U(0, -50), S.sway * 0.04 + S.hurt * 0.12 + S.down * 0.16, 1);
  for (const [x, a, L, kk] of [[-3.4, -2.1, 13, 0.9], [3.4, -1.04, 13, 0.9], [0, -1.62, 21, 1.1]]) wheatEar(cv, H([x, -7]), a + k * 0.05 + S.ear * 0.03, L, { n: x ? 2 : 4, k: kk, awn: 4, from: 0.3 });
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(tufted(shape(H.all(mirror([[0, -11.4], [8, -10], [12.4, -3], [11.8, 4], [7, 9], [0, 10.4]])), 5), (x, y) => (y > hc[1] + 2 ? 1 : 0.1), 2.8), WH, { n: 'sphere', sph: [hc[0], hc[1], 14, 13] });
  for (const d of [-1, 1]) { const p = H([d * 7.6, 4.4]); cv.part({ ol: 'none', clip: h, cast: false }); cv.ell(p[0], p[1], 4.4, 3.8, WHB); eyeOf(cv, S, H([d * 5, -0.8]), 6.6, 7.8, d, { iris: ['#2c1c08', '#6a4818', '#d0a050'], pr: 0.56, lid: S.wind || S.hit ? 0.2 : 0.02, tilt: S.wind || S.hit ? 0.3 : 0.04, pupil: 'round' }); blush(cv, ...H([d * 8.4, 4.4]), 2.4, 1.6, '#ff8a4a', 0.6); }
  if (S.wind || S.hit) for (const d of [-1, 1]) ink(cv, H.all([[d * 2.4, -4.4], [d * 8, -7.4]]), '#4c380c', 4);
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2, 4.4], [2, 4.4], [0, 7 + S.open * 3]]), 2), mouthIn, { n: 'sphere' }); }
  cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-3, 3.2], [0, 1.2], [3, 3.2], [0, 7]]), 3), WHB, { n: 'sphere' }); if (S.open <= 0.3) kernel(cv, H([-3.4, 6.8]), 0.1, 7, 2, WHG);
};
const grainFx = (g, S) => { for (const [x, y, p] of [[36, -64, 0], [-40, -20, 0.4], [27, -7, 0.75]]) { const k = 0.7 + 0.3 * Math.sin((S.t + p) * TAU); g.star(x, y, 3 * k, '#fff0b0', 1, '#ffffff'); } if (S.hit) for (let i = 0; i < 7; i++) { const a = 0.3 + i * 0.42; g.ell(Math.cos(a) * 26, -24 + Math.sin(a) * 20, 1.8, 1.2, '#f8d470', 0.95); } };

// ───── みずうみカモメ: 塔の まわりの 見はり番。ほそ長い つばさ、水色の くちばしと 足、足で 望遠鏡を もつ
const LG = M6(['#8c98a8', '#bcc6d2', '#e2e8ee', '#f8fafc', '#ffffff', '#ffffff'], '#44505e', [-0.46, -0.16, 0.16, 0.5, 0.9]), LGD = M6(['#5c646e', '#7e8894', '#a4aeb8', '#c6ced6', '#e6ecf0', '#ffffff'], '#2e343c'), LGT = M6(['#24262c', '#363a42', '#4c525c', '#6a727e', '#98a2ae', '#d8e0e8'], '#14161a'), LGB = M6(['#4c6c84', '#6888a0', '#8ca8be', '#acc4d6', '#d2e2ee', '#ffffff'], '#263c4c'), SCARF = M6(['#1c5a8c', '#2c78b0', '#469ad0', '#74bce8', '#b0dcf8', '#ffffff'], '#0e3050');
const lakeGull = (cv, S) => {
  const U = hover(S, { b: 1.9, drop: 2, dive: -3 }), f = S.flap * 4 + S.hit * -9 + S.wind * 7 - S.down * 22;
  for (const x of [-4, 4, 0]) { cv.part({ ol: 'line' }); cv.stroke([U(x * 0.5, -19), lowY(U(x * 1.3 + S.sway * 0.5, x ? -10 : -8), -2)], [3.4, 1.6], x ? LGD : LG); }
  // つばさ: かた → ひじ → さき（おれまがる）
  for (const d of [-1, 1]) {
    const W = (x, y) => { const k = clamp((x - 10) / 35); return U(d * x, y - f * k * (0.4 + k * 0.6)); };
    for (const [i, x0, y0, x1, y1] of [[4, 24, -44, 30, -36], [3, 27, -46, 34, -40], [2, 30, -48, 38, -45.6], [1, 33, -50, 42, -51], [0, 36, -52, 45, -58]]) { const id = cv.part({ ol: 'line', cast: false }), a = W(x0, y0), b = W(x1, y1); cv.stroke([a, [mix(a[0], b[0], 0.6), mix(a[1], b[1], 0.6) + 0.4], b], [2.2, 2.4, 0.9], LGD); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([[mix(a[0], b[0], 0.55), mix(a[1], b[1], 0.55)], b], 3, LGT); cv.crease([a, b], 0.3, 0.26, { parts: [id] }); void i; }
    for (const [x0, y0, x1, y1] of [[12, -36, 14, -27.6], [16, -39, 19, -30], [20, -41, 24, -32.6], [24, -44, 29, -36]]) { const id = cv.part({ ol: 'line', cast: false }), a = W(x0, y0), b = W(x1, y1); cv.stroke([a, b], [3, 1.6], LGD); cv.crease([a, b], 0.3, -0.26, { parts: [id] }); }
    const id = cv.part({ ol: 'line' }); cv.stroke(curve([W(9, -34), W(19, -42), W(28, -47), W(38, -54)], 6), [4.4, 4.4, 4.3, 4.2, 4, 3.8, 3.6, 3.4, 3.2, 3, 2.8, 2.6, 2.4, 2.2, 2, 1.8, 1.6, 1.4, 1], LG); for (const [x, y] of [[14, -37], [19, -40.6], [24, -43.6], [29, -46.4]]) cv.crease([W(x, y), W(x + 2.4, y + 3)], 0.34, -0.28, { parts: [id] });
  }
  // 足 ＋ 望遠鏡
  { const y = Math.min(-7.4, U(0, -7.6)[1]), T = at(U(0, 0)[0], y, -0.1 + S.sway * 0.05 + S.hit * -0.12, 1); for (const d of [-1, 1]) limb(cv, [U(d * 4.6, -18), T([d * 5, -2])], [2.2, 1.5], LGB); slab(cv, T.all([[-3, -2.6], [7, -2.2], [7, 2.2], [-3, 2.6]]), bronze, { r: 0.6, bw: 1.4 }); slab(cv, T.all([[7, -1.7], [14, -1.5], [14, 1.5], [7, 1.7]]), gold, { r: 0.4, bw: 1 }); slab(cv, T.all([[-12, -3.4], [-3, -2.9], [-3, 2.9], [-12, 3.4]]), bronze, { r: 0.6, bw: 1.6 }); for (const [x, h] of [[-12, 3.8], [-3, 3.2], [7, 2.5], [14, 2]]) limb(cv, T.all([[x, -h], [x, h]]), 0.9, gold, { cast: false }); { const p = T([-13.4, 0]); ball(cv, p, 1.2, 2.9, SCARF, { cast: false }); }
    for (const d of [-1, 1]) for (const k of [-2, 0, 2]) lock(cv, T([d * 5 + k * 0.4, -3]), T([d * 5 + k * 1.2, -2]), T([d * 5 + k * 1.3, 2]), 1.3, LGB, { ol: 'line', root: false, tip: 0.4 }); }
  const id = cv.part({ ol: 'line' }), c = U(-1, -27); cv.poly(tufted(shape(mirror([[0, -42], [8, -41], [14, -34], [15.6, -27], [12, -19], [5, -15], [0, -14.4]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] + 2 ? 1 : 0.1), 3), LG, { n: 'sphere', sph: [c[0], c[1], 17, 16] });
  furs(cv, [id], (p) => U(...p), [[-8, -26], [-3, -24], [3, -24], [8, -26], [-5, -20], [0, -18.6], [5, -20], [-10, -30], [10, -30]], { a: 1.57, l: 2.6, d: -0.22 });
  // ひょうしきの ネッカチーフ
  const H = at(...U(0, -46 + S.hit * 1), S.sway * 0.05 + S.hurt * 0.12 + S.down * 0.14, 1);
  { const s = cv.part({ ol: 'line' }); cv.poly(shape([U(-12, -38), U(0, -34.6), U(12, -38), U(8, -33), U(1.6, -30), U(0, -26.4 + S.breath * 0.4), U(-1.6, -30), U(-8, -33)], 3), SCARF, { n: 'sphere' }); for (const x of [-6, 6]) dot(cv, ...U(x, -34.4), 0.9, 0.9, '#ffffff'); dot(cv, ...U(0, -30.6), 0.9, 0.9, '#ffffff'); void s; }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(shape(H.all(mirror([[0, -10], [8, -9], [13, -3], [12.6, 4], [8, 9], [0, 10.4]])), 5), LG, { n: 'sphere', sph: [hc[0], hc[1], 15, 12] });
  for (const [x, a] of [[-2, -2], [2, -1.3]]) tuft(cv, H([x, -8.6]), a + S.sway * 0.05, 6, 1.9, LG, { root: true });
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 5.4, -0.6]), 6.2, 7, d, { iris: ['#1e3c58', '#3c7ca8', '#a8dcf8'], pr: 0.52, lid: 0.28, tilt: 0.34, pupil: 'round', rim: '#14161a' }); cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all([[d * 1.4, -1.6], [d * 4.6, -5], [d * 11, -8.2], [d * 14, -7.4], [d * 11, -5.6], [d * 5.6, -3]]), 3), LGT, { n: 'sphere' }); }
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.4, 5], [2.4, 5], [0, 9 + S.open * 3.6]]), 2), LGB, { n: 'sphere', bias: -0.24 }); }
  const b = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-4, 3], [0, 0.6], [4, 3], [3, 8], [1.6, 13], [0, 14.6], [-1.6, 13], [-3, 8]]), 3), LGB, { n: 'sphere' }); cv.part({ ol: 'none', clip: b, cast: false }); cv.stroke(H.all([[-4, 10.4], [4, 10.4]]), 0.9, LGT); cv.crease(H.all([[-2.8, 4.8], [0, 5.8], [2.8, 4.8]]), 0.4, -0.4, { parts: [b] });
};
const lakeFx = (g, S) => { for (const [x, y, p] of [[-26, -8, 0], [28, -14, 0.5]]) { const k = (S.t + p) % 1; g.line(curve([[x - 7 + k * 6, y], [x + k * 6, y - 1.6], [x + 7 + k * 6, y]], 5), '#d8f0ff', 0.6 * Math.sin(k * Math.PI), 2); } if (S.hit) for (const d of [-1, 1]) g.line(curve([[d * 14, -10], [d * 26, -10], [d * 36, -22]], 6), '#ffffff', S.hit * 0.8, 2); };

// ───── ガ。o: fore, hind（わく）, m, edge, m2, body, fluff, foreX(cv, W, S, id, d, f), hindX, ant(cv, U, S, d), iris, faceM, faceX
function mothM(o) {
  return (cv, S) => {
    const f = 1 - (0.5 + 0.5 * S.flap) * 0.14 - S.wind * 0.2 + S.hit * 0.06 - S.down * 0.22, x0 = S.hurt * 2.4, y0 = -S.breath * 1.3 + S.wind * 2 - S.hit * 2 + S.hurt * 2 + S.down * 9, U = (x, y) => [x + x0, Math.min(-1.4, y + y0)];
    for (const d of [-1, 1]) {
      const W = (x, y) => U(d * x * f, y - (1 - f) * x * 0.45), P = (l) => shape(l.map((p) => W(...p)), o.k || 4), k = o.in ?? 0.86;
      const ins = (l, a, b) => l.map(([x, y]) => [mix(a, x, k), mix(b, y, k)]);
      const h = cv.part({ ol: 'line' }), hc = W(18, -32); cv.poly(P(o.hind), o.edge, { n: 'sphere', sph: [hc[0], hc[1], 26, 22] }); cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(P(ins(o.hind, 12, -32)), o.m2, { n: 'sphere', sph: [hc[0], hc[1], 28, 22] }); o.hindX?.(cv, W, S, [h, cv.cur], d, f);
      const g = cv.part({ ol: 'line', cast: true }), gc = W(24, -60); cv.poly(P(o.fore), o.edge, { n: 'sphere', sph: [gc[0], gc[1], 34, 26] }); cv.part({ ol: 'soft', clip: g, cast: false }); cv.poly(P(ins(o.fore, 18, -52)), o.m, { n: 'sphere', sph: [gc[0], gc[1], 36, 26] }); o.foreX?.(cv, W, S, [g, cv.cur], d, f);
    }
    for (const d of [-1, 1]) o.ant(cv, U, S, d);
    for (let i = 4; i >= 0; i--) { const r = [6.2, 6, 5.6, 4.8, 3.4][i], p = U(S.sway * 0.12 * i, -42 + i * 5); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r, 4, i % 2 ? o.body : o.body2 || o.body); cv.crease(curve([[p[0] - r * 0.7, p[1] + 1], [p[0], p[1] + 2.2], [p[0] + r * 0.7, p[1] + 1]], 4), 0.4, -0.24, { parts: [cv.cur] }); }
    o.collar(cv, U, S);
    const H = at(...U(0, -63), S.sway * 0.03 + S.hurt * 0.1, 1), hid = cv.part({ ol: 'line' }); cv.poly(tufted(shape(H.all(mirror([[0, -7.8], [6.8, -7], [9.4, -1], [7.4, 5.6], [0, 7.6]])), 4), (x, y) => (y < H([0, 0])[1] ? 0.9 : 0.2), 2.6), o.body, { n: 'sphere' });
    for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 4.4, 0.4]), 6, 6.8, d, { iris: o.iris, lid: S.wind || S.hit ? 0.2 : 0.02, tilt: S.wind || S.hit ? 0.2 : 0, pupil: 'round', pr: 0.46, rim: o.rim }); blush(cv, ...H([d * 6, 4.2]), 1.7, 1, o.cheek || '#ff9ac8', 0.5); }
    if (S.open > 0.3) { cv.part({ ol: 'line', cast: false }); cv.ell(...H([0, 5]), 1.7, 1 + S.open * 1.3, mouthIn, { n: [0, 0] }); } else ink(cv, curve(H.all([[-1.6, 4.6], [0, 5.4], [1.6, 4.6]]), 4), o.lip || '#e8ecff', 2);
    o.faceX?.(cv, H, S, hid);
  };
}
// ───── つきあかりガ: うしろばねに ながい 尾、はねに 月の みちかけ。くびは ふわふわの 白い 毛
const LM = M6(['#5c68a4', '#7c88bc', '#9ca6d0', '#bcc4e2', '#dce2f4', '#ffffff'], '#2c345c'), LM2 = M6(['#8890b8', '#acb4d2', '#ccd2e6', '#e6eaf6', '#ffffff', '#ffffff'], '#3e4668'), LME = M6(['#38447c', '#4c5a94', '#6674ac', '#8894c4', '#b4bedc', '#eef2ff'], '#1c2448'), LMB = M6(['#24283a', '#363b50', '#4c526a', '#686f88', '#9298ae', '#d4d8e6'], '#12141e'), LMF = M6(['#a8b0cc', '#ccd2e4', '#ecf0f8', '#ffffff', '#ffffff', '#ffffff'], '#4a5070'), LMY = M6(['#c8b060', '#e4d084', '#f8ecb4', '#fffbe0', '#ffffff', '#ffffff'], '#5c5024');
const featherAnt = (m, o = {}) => (cv, U, S, d) => { const P = curve([U(d * 3, -68), U(d * 7, -76), U(d * (o.x || 17) + S.sway * 0.8, (o.y || -82) - S.ear)], 8), n = P.length - 1; for (let i = 3; i <= n; i += 2) for (const k of [-1, 1]) lock(cv, P[i], [P[i][0] + d * 1.6, P[i][1] + k * 2], [P[i][0] + d * 3, P[i][1] + k * (4.6 - i * 0.12) - 0.4], 0.7, m, { ol: 'line', tip: 0.3, cast: false, root: false }); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.4 - (i / n) * 0.6), m); };
const lunaMoth = mothM({
  k: 5, m: LM, m2: LM2, edge: LME, body: LMB, body2: LMF, iris: ['#3c4678', '#8c9cdc', '#f0f4ff'], rim: '#12141e', ant: featherAnt(LMF),
  fore: [[5, -51], [15, -60], [32, -71], [46, -79], [51, -77], [53, -66], [48, -56], [42, -49], [33, -41], [20, -39.6], [6, -42]],
  hind: [[6, -39], [20, -40], [34, -38], [38, -32], [35, -24], [33, -17], [36, -9], [38, -5], [33, -4], [28.6, -11], [26, -20], [15, -22], [6, -28]],
  hindX(cv, W, S, ids, d, f) { for (const [a, b] of [[[8, -34], [34, -33]], [[8, -32], [30, -24]], [[29, -22], [33.6, -8]]]) cv.crease([W(...a), W(...b)], 0.4, -0.24, { parts: ids }); const p = W(23, -31); cv.part({ ol: 'soft', clip: ids, cast: false }); cv.ell(p[0], p[1], 3.6 * f, 3.6, LMY, { bulge: 0.6 }); void d; },
  foreX(cv, W, S, ids, d, f) {
    for (const [a, b] of [[[8, -48], [46, -73]], [[8, -47], [48, -62]], [[8, -46], [41, -52]], [[8, -45], [30, -43]]]) cv.crease(curve([W(...a), W(mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) - 1.4), W(...b)], 4), 0.42, -0.24, { parts: ids });
    // 月の みちかけ: 大きな 満月 と 三日月・はんげつ
    const p = W(30, -58); cv.glaze(p[0], p[1], 12, 12, '#fffbe0', 0.4, { parts: ids }); cv.part({ ol: 'soft', clip: ids, cast: false }); cv.ell(p[0], p[1], 8 * f, 8, LME); const q0 = cv.cur, q = cv.part({ ol: 'none', clip: [q0], cast: false }); cv.ell(p[0], p[1], 6.4 * f, 6.4, LMF, { bulge: 0.6 }); cv.part({ ol: 'soft', clip: [q], cast: false }); cv.poly(crescent(p, 6, d > 0 ? 0.6 : 2.54, 0.4), LMY, { n: [-0.2, -0.3] }); for (const [x, y, r] of [[-2, -2, 0.9], [1.4, 1.6, 0.7]]) cv.crease([[p[0] + x - r, p[1] + y], [p[0] + x, p[1] + y + r * 0.6], [p[0] + x + r, p[1] + y]], 0.3, -0.24, { parts: [q] });
    for (const [x, y, r, a] of [[42, -68, 2.8, 0.4], [44, -59, 2.2, 0.8], [18, -51, 2, 0.2]]) { const c = W(x, y); cv.part({ ol: 'none', clip: ids, cast: false }); cv.poly(crescent(c, r, d > 0 ? a : Math.PI - a, 0.44), LMF, { n: [-0.2, -0.4] }); }
    for (const [x, y] of [[49, -75], [51, -67], [47, -57.4], [40, -49]]) dot(cv, ...W(x, y), 0.8, 0.8, '#f4f7ff');
  },
  collar(cv, U) { for (const [x, y, a, L] of [[-6, -54, 2.3, 8], [6, -54, 0.84, 8], [-4.4, -52, 1.96, 10], [4.4, -52, 1.18, 10], [0, -52, 1.57, 12]]) tuft(cv, U(x, y), a, L, 4, LMF, { ol: 'line' }); const id = cv.part({ ol: 'soft', cast: false }); cv.poly(tufted(shape(mirror([[0, -59], [6, -58], [7.4, -53], [4, -48], [0, -46.6]]).map((p) => U(...p)), 4), 1.2, 2.6), LMF, { n: 'sphere' }); void id; },
});
const lunaFx = (g, S) => { g.ell(0, -48, 40, 26, '#e4e8ff', 0.08 + S.breath * 0.02, true); for (let i = 0; i < 9; i++) { const p = (S.t + i * 0.111) % 1, x = (i % 2 ? 1 : -1) * (14 + (i * 7) % 26); g.star(x + Math.sin(p * 6) * 2, -30 + p * 24, 1.5 * Math.sin(p * Math.PI) + 0.2, i % 3 ? '#f4f6ff' : '#fff4c0', 0.95); } g.star(36, -76, 3.6 + S.breath, '#ffffff', 1); };

// ───── さくのひかりガ: 角ばった はねが 光の さくの こうし。しょっかくと うしろばねの さきは 光の とげ
const FM = M6(['#3a8ca0', '#58a8ba', '#84c4d2', '#aadce6', '#d4f4fa', '#ffffff'], '#164450'), FM2 = M6(['#7cbccc', '#a0d4e0', '#c4e8f0', '#e2f8fc', '#ffffff', '#ffffff'], '#2a6070'), FME = M6(['#1c5c6c', '#2c7888', '#4694a4', '#6cb4c2', '#a4d8e2', '#ecfcff'], '#0c2e38'), FMB = M6(['#1a2c32', '#283f46', '#3a565e', '#54747c', '#80a0a8', '#c8e0e6'], '#0c181c'), BAR = M6(['#58d8f0', '#8cecff', '#c0f8ff', '#ecffff', '#ffffff', '#ffffff'], '#1c7488');
const fenceMoth = mothM({
  k: 2, m: FM, m2: FM2, edge: FME, body: FMB, body2: FME, iris: ['#1c7c94', '#5cd8f0', '#e8ffff'], rim: '#0c181c', cheek: '#7ce8ff', in: 0.88,
  fore: [[5, -51], [16, -60], [32, -69], [49, -79], [53, -75], [53, -61], [45, -55], [44, -49], [35, -46], [33, -40], [20, -39.6], [6, -42]],
  hind: [[6, -39], [20, -39.6], [38, -38], [38, -30], [33, -27], [35, -15], [29, -20], [25, -12], [20, -21], [12, -17], [6, -28]],
  ant: (cv, U, S, d) => { const P = [U(d * 3, -68), U(d * 6, -75), U(d * 8, -79), U(d * 17 + S.sway * 0.7, -82 - S.ear)]; limb(cv, P, [1.6, 1.4, 1.3, 1], FMB); const e = P[3]; cv.glaze(e[0], e[1], 5, 5, '#a0f4ff', 0.5); cv.part({ ol: 'line', cast: false }); cv.poly([[e[0] - 2.4, e[1]], [e[0], e[1] - 3.6], [e[0] + 2.4, e[1]], [e[0], e[1] + 3.6]], BAR, { n: 'bevel', bw: 1 }); },
  hindX(cv, W, S, ids, d, f) { for (const [a, b] of [[[34.6, -34], [34.6, -18]], [[26, -36], [25.4, -15]], [[17, -36], [16, -20]]]) { cv.part({ ol: 'soft', clip: ids, cast: false }); cv.stroke([W(...a), W(...b)], 0.9 * f, BAR, { n: [-0.3, -0.4] }); } void d; void S; },
  foreX(cv, W, S, ids, d, f) {
    // こうし（たての さく ＋ よこの 2本）
    const k = 1 + 0.2 * Math.sin(S.t * TAU); for (const [x, y0, y1] of [[13, -56, -42], [20, -61, -41], [27.4, -65.6, -41], [35, -70, -47], [42, -73.6, -50], [48.6, -76, -58]]) { cv.part({ ol: 'soft', clip: ids, cast: false }); cv.stroke([W(x, y0), W(x, y1)], 0.95 * f, BAR, { n: [-0.3, -0.4] }); const p = W(x, y0 + 0.6); cv.part({ ol: 'soft', clip: ids, cast: false }); cv.poly([[p[0], p[1] - 2.6], [p[0] + 1.9 * f, p[1] + 0.6], [p[0], p[1] + 2.6], [p[0] - 1.9 * f, p[1] + 0.6]], BAR, { n: [-0.2, -0.4] }); }
    for (const [a, b] of [[[8, -49], [50, -68]], [[8, -45], [44, -53]]]) { cv.part({ ol: 'soft', clip: ids, cast: false }); cv.stroke([W(...a), W(...b)], 0.8, BAR, { n: [-0.3, -0.4] }); }
    const p = W(31, -58); cv.glaze(p[0], p[1], 11 * k, 11 * k, '#e0ffff', 0.5, { parts: ids }); const R = 8; cv.part({ ol: 'line', cast: false }); const all = ids.slice(); cv.poly([[p[0], p[1] - R], [p[0] + R * f, p[1]], [p[0], p[1] + R], [p[0] - R * f, p[1]]], FME, { n: 'bevel', bw: 1.4 }); void all; cv.part({ ol: 'soft', clip: [cv.cur], cast: false }); cv.poly([[p[0], p[1] - R * 0.7], [p[0] + R * 0.7 * f, p[1]], [p[0], p[1] + R * 0.7], [p[0] - R * 0.7 * f, p[1]]], FM2, { n: 'bevel', bw: 1.2 }); starAt(cv, p, 3.6 * k, { m: SNOW, q: 0.3 }); void d;
  },
  collar(cv, U) { const id = cv.part({ ol: 'line' }); cv.poly(tufted(shape(mirror([[0, -59], [7, -58], [9, -51], [7, -43], [0, -40.4]]).map((p) => U(...p)), 5), 1.5, 2.8), FM2, { n: 'sphere' }); furs(cv, [id], (p) => U(...p), [[-4, -53], [0, -52], [4, -53], [-2, -47], [2, -47], [0, -44]], { a: 1.57, l: 2.8, d: -0.26 }); const p = U(0, -49); cv.part({ ol: 'line', cast: false }); cv.poly([[p[0], p[1] - 4], [p[0] + 2.8, p[1]], [p[0], p[1] + 4], [p[0] - 2.8, p[1]]], BAR, { n: 'bevel', bw: 1.2 }); },
});
const fenceFx = (g, S) => { for (let i = 0; i < 8; i++) { const p = (S.t + i * 0.125) % 1, x = (i % 2 ? 1 : -1) * (12 + (i * 9) % 30), y = -26 + p * 22; g.line([[x, y - 1.8], [x, y + 1.8]], '#c4fcff', 0.9 * Math.sin(p * Math.PI), 2); } g.star(36, -76, 3.4 + S.breath, '#ffffff', 1, '#a8f4ff'); if (S.hit) for (const x of [-30, -20, -10, 0, 10, 20, 30]) g.line([[x, -8], [x, -74]], '#b0f8ff', 0.4 * S.hit, 3); };

void claw; void PINK; void iron; void silver; void crack; void rivet; void goggle; void starPts; void leaf; void star4; void flat;
export const D2J = {
  c9b_bat: { size: [36, 28], u: 2, pad: [3, 5], kind: 'cast', paint: caveBat, over: soundFx },
  c9c_bat: { size: [52, 42], u: 2, pad: [3, 4], kind: 'cast', paint: upBat, over: upFx },
  c13b_bat: { size: [54, 42], u: 2, pad: [4, 4], kind: 'bite', paint: duskBat, over: duskFx },
  c10b_iceowl: { size: [56, 50], u: 2, pad: [8, 3], kind: 'cast', paint: iceOwl, over: iceOwlFx },
  c11a_owl: { size: [56, 50], u: 2, pad: [8, 3], kind: 'cast', paint: isleOwl, over: isleFx },
  c13b_owl: { size: [59, 48], u: 2, pad: [6, 4], kind: 'cast', paint: lateOwl, over: lateFx },
  c11d_dazzle: { size: [44, 40], u: 2, pad: [5, 4], kind: 'dash', paint: dazzle, over: dazzleFx },
  c13a_bird: { size: [47, 39], u: 2, pad: [5, 5], kind: 'dash', paint: grainBird, over: grainFx },
  c13d_gull: { size: [47, 36], u: 2, pad: [6, 5], kind: 'dash', paint: lakeGull, over: lakeFx },
  c11b_moth: { size: [56, 46], u: 2, pad: [4, 3], kind: 'cast', paint: lunaMoth, over: lunaFx },
  c11c_moth: { size: [56, 46], u: 2, pad: [4, 3], kind: 'cast', paint: fenceMoth, over: fenceFx },
};
