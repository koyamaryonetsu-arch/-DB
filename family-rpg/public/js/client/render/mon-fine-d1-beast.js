// 第139回 D1: よこむきの けもの その2（ひつじ・オオカミ・炎の 犬・竜・三つ頭の 子犬・いたち・うさぎ・サメ）
import { M6, shape, at, curve, mirror, eye, ink, dot, claw, blush, ouch, batWing, scales, spike, mix, tufted } from './mon-fine-kit.js';
import { beastHead, stripe } from './mon-fine-rig.js';
import { eyeOf } from './mon-fine-rig2.js';
import { SNOUT } from './mon-fine-dragon.js';
import { side, wool, furs, sprinkle, stars, starAt, flame, embers, twinkle, horn, mouth, PINK, GLOWY } from './mon-fine-d1-kit.js';
import { rope } from './mon-fine-d1-wing.js';

const BLACKH = M6(['#120c12', '#201820', '#342a34', '#4e424e', '#786a78', '#c0b2c0'], '#0a060a');
// ───── ひなたの星ひつじ: お日さまの 光を ためた 金色の 毛。うずまきの 金の つの
const SU = M6(['#a8742a', '#d49c3e', '#f2c45c', '#fbdc84', '#fff0b8', '#fffce8'], '#5e3a16', [-0.42, -0.06, 0.36, 0.74, 0.96]), SUF = M6(['#3a2416', '#553620', '#74502f', '#946c44', '#b48e64', '#dcc09a'], '#20140c'), SUFF = M6(['#2c1a12', '#412818', '#5a3c24', '#765434', '#967450', '#c0a27c'], '#1a100a'), SUM = M6(['#7a5434', '#98704a', '#ba9268', '#d6b48c', '#eed6b4', '#fff6e4'], '#44291a'), RHORN = M6(['#8a4e10', '#bc781a', '#e8a42e', '#f8c654', '#ffe494', '#fffbe0'], '#50290a');
// うずまきの つの: T … ねもと、r … 大きさ
function curlHorn(cv, T, r, m, o = {}) {
  const P = [], R = [], n = 26; for (let i = 0; i <= n; i++) { const u = i / n, a = -2.4 + u * (o.turn ?? 7), q = r * (1 - u * 0.68); P.push(T([Math.cos(a) * q, Math.sin(a) * q])); R.push(r * (0.36 - u * 0.24) * T.s); }
  const id = cv.part({ ol: 'line' }); cv.ell(...T([0, 0]), r * 0.66 * T.s, r * 0.66 * T.s, m, { bias: -0.2 });
  // うちがわ → そとがわの じゅんに ぬる
  for (let i = n - 1; i >= 0; i -= 1) { if (i % 6 === 5 || i === n - 1) cv.part({ ol: 'soft', cast: false }); cv.stroke([P[i + 1], P[i]], [R[i + 1], R[i]], m); if (i % 2 === 0) { const c = T([0, 0]), L = Math.hypot(P[i][0] - c[0], P[i][1] - c[1]) || 1, x = (P[i][0] - c[0]) / L, y = (P[i][1] - c[1]) / L; cv.crease([[P[i][0] - x * R[i], P[i][1] - y * R[i]], [P[i][0] + x * R[i], P[i][1] + y * R[i]]], 0.36, -0.34, { parts: [cv.cur] }); } }
  return id;
}
const ram = side({
  c: [8, -58], leg: 'hoof', hoofM: BLACKH, m: SUF, far: SUFF, sink: 18, legsUnder: true, fwd: 7,
  shell(cv, B) {
    const id = wool(cv, B, [[6, -58, 26], [24, -58, 22], [-8, -60, 21], [-10, -79, 13], [8, -81, 13], [25, -78, 13], [37, -70, 12], [-22, -66, 13], [41, -57, 10.6], [16, -68, 13], [-2, -68, 13], [30, -62, 12], [-20, -52, 13], [36, -46, 12], [8, -56, 13], [-6, -54, 12], [22, -52, 13], [-18, -40, 11], [27, -39, 12], [12, -38, 12], [-4, -38, 12]], SU, { globe: [8, -58, 44, 34], cd: -0.3, curls: [[-9, -77, 6, 0.4, 1], [9, -79, 6.4, 2.4, -1], [27, -75, 6, 0.2, 1], [38, -57, 5.6, 2.8, -1], [17, -66, 6, 0.4, 1], [-1, -66, 6.4, 2.6, -1], [23, -51, 6, 0, 1], [7, -54, 6, 2.8, -1], [-19, -52, 6, 0.2, 1], [35, -45, 5.4, 0.6, 1], [13, -37, 5.8, 2.8, -1], [-5, -38, 5.6, 0.2, 1]] });
    for (const [x, y, r] of [[-6, -77, 5.4], [12, -79, 6], [29, -71, 5.4], [3, -66, 7]]) { const p = B([x, y]); cv.glaze(p[0], p[1], r * 1.2, r * 1.1, '#fffbd8', 0.6, { parts: [id] }); }
    return [id];
  },
  legs: [{ h: [-14, -34], f: -11, F: true, r: [5, 3.4, 2.9], hw: 3.8 }, { h: [28, -34], f: 30, r: [5, 3.4, 2.9], hw: 3.8 }, { h: [-22, -34], f: -23, F: true, near: true, soft: false, r: [5, 3.6, 3], hw: 4 }, { h: [18, -34], f: 17, near: true, soft: false, r: [5, 3.6, 3], hw: 4 }],
  tail(cv, B, S) { const p = B([48, -56]); cv.part({ ol: 'line' }); cv.ell(p[0] + S.sway * 0.6, p[1], 5, 6.4, SU, { rot: -0.4 }); },
  legX(cv, l) { cv.part({ ol: 'soft', cast: false }); },
  head: {
    x: -36, y: -61, s: 1.12,
    paint(cv, T, S) {
      const id0 = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[4, -4], [11, -8 + S.ear * 1.6], [15, -4 + S.ear * 1.6 + S.hurt * 3], [9, 1]]), 3), SUF, { n: 'sphere' }); 
      if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-13, 8], [-4, 6], [0, 8], [-4, 11 + S.open * 2], [-11, 12 + S.open * 2]]), 3), SUM, { n: 'sphere' }); }
      const id = cv.part({ ol: 'line' }), c = T([-2, 0]);
      cv.poly(shape(T.all([[-1, -10], [5, -9], [9, -3], [8, 5], [3, 9.4], [-4, 10], [-9.4, 11], [-14, 9.4], [-15.6, 5], [-14, 0.6], [-10, -2.4], [-6, -7]]), 4), SUF, { n: 'sphere', sph: [c[0], c[1], 14, 12] });
      cv.part({ ol: 'none', clip: id, cast: false }); { const p = T([-11.6, 6]); cv.ell(p[0], p[1], 7, 6.4, SUM, { rot: 0.2 }); }
      dot(cv, ...T([-14, 4]), 0.9, 0.7, '#3a2012', -0.5); ink(cv, T.all(curve([[-14.6, 7], [-11, 7.6], [-6.6, 6.4]], 4)), '#4a2a18', 2);
      const p = T([-4.4, -1.6]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.6, 1); else eye(cv, p[0], p[1], 6, 6.8, { side: 1, iris: ['#7a4210', '#d88a1c', '#ffd870'], pupil: 'bar', pr: 0.42, lid: 0.18 + (S.wind || S.hit ? 0.14 : 0), tilt: S.wind || S.hit ? 0.2 : 0.02, ir: 0.86, bold: true, shut: S.shut, look: [-0.3, 0] });
      blush(cv, ...T([-3, 4.6]), 2.4, 1.5, '#ff9a6a', 0.45);
      // 前がみの 毛
      wool(cv, (q) => T(q), [[-4.6, -10, 4.6], [0.6, -12.4, 5], [6, -10.6, 4.6]], SU, { curls: [[0.6, -12, 2.8, 0.4, 1]], cw: 0.4 });
      curlHorn(cv, at(...T([7.4, -4]), T.rot + 0.2, 1.1), 11.6, RHORN);
    },
  },
});
const sunFx = (g, S) => { g.ell(2, -70, 26, 20, '#fff4b0', 0.09 + S.breath * 0.02, true); twinkle([[48, -94, 5, 0], [-20, -98, 2.4, 0.5], [54, -40, 2, 0.75]], '#ffeeb0')(g, S); };

// ───── 雲ひつじ: ふわふわの 雲の 毛。ねむそうな 顔、くるんと した つの
const CL = M6(['#98a4d0', '#c0cae8', '#e0e6f6', '#f4f6ff', '#ffffff', '#ffffff'], '#5a6498', [-0.44, -0.1, 0.24, 0.62, 0.94]), CF = M6(['#2a2640', '#3c3654', '#544e6c', '#706a8a', '#9690b0', '#ccc8e0'], '#1a1628'), CH = M6(['#8a5e2a', '#b4843e', '#deb468', '#f0d092', '#fcecc4', '#ffffff'], '#50341a');
const cloudSheep = side({
  c: [4, -39], leg: 'paw', m: CF, far: M6(['#201c32', '#2e2944', '#403a58', '#585270', '#7a7494', '#aea8c6'], '#141020'), sink: 4.6, nod: 5, fwd: 5, legsUnder: true,
  shell(cv, B, S) {
    const k = S.breath * 0.4; return [wool(cv, ([x, y]) => B([x, y + 5]), [[4, -44, 23], [14, -42, 19], [-8, -44, 19], [-15, -58, 11], [-2, -63, 11.6 + k], [12, -61, 11 + k], [24, -54, 11], [30, -43, 10.6 + k], [-22, -46, 10], [6, -51, 11], [-8, -48, 11], [19, -44, 11], [25, -31, 10.6], [6, -39, 11], [-16, -33, 10.6], [-4, -28, 10.6], [11, -26, 11]], CL, { globe: [4, -44, 34, 28], cd: -0.32, curls: [[-3, -61, 5.6, 0.3, 1], [12, -59, 5.4, 2.6, -1], [26, -51, 5, 0.4, 1], [6, -50, 5.4, 2.6, -1], [20, -42, 5.2, 0, 1], [6, -37, 5.4, 2.8, -1], [-8, -47, 5.2, 0.3, 1], [-15, -32, 5, 0.3, 1], [11, -26, 5, 0.3, 1], [25, -31, 5, 2.6, -1]] })];
  },
  legs: [{ h: [-7, -14], f: -5, F: true, r: [4, 3.6, 3.2], pw: 4 }, { h: [22, -14], f: 22, r: [4, 3.6, 3.2], pw: 4 }, { h: [-18, -14], f: -18, F: true, near: true, soft: false, r: [4, 3.8, 3.4], pw: 4.4 }, { h: [11, -14], f: 11, near: true, soft: false, r: [4, 3.8, 3.4], pw: 4.4 }],
  tail(cv, B, S) { wool(cv, B, [[38 + S.sway * 0.6, -37, 5], [41 + S.sway, -41, 3.6]], CL); },
  head: {
    x: -31, y: -41, s: 1.06,
    paint(cv, T, S) {
      for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.4 + S.hurt * 2; cv.part({ ol: 'line' }); cv.poly(shape(T.all([[d * 6, -3], [d * 12, -3 + e], [d * 14.4, 1 + e], [d * 11, 3 + e], [d * 6, 1]]), 3), CF, { n: 'sphere' }); }
      const id = cv.part({ ol: 'line' }), c = T([-1, 0]); cv.poly(shape(T.all(mirror([[0, -10], [6.4, -9], [9.4, -3], [8.4, 3], [5.6, 8], [0, 9.6]])), 4), CF, { n: 'sphere', sph: [c[0], c[1], 11.6, 11.6] });
      cv.part({ ol: 'none', clip: id, cast: false }); { const p = T([0, 6]); cv.ell(p[0], p[1], 5.4, 4.4, M6(['#5a5474', '#6e688a', '#8a84a4', '#a8a2be', '#ccc8dc', '#ffffff'])); }
      for (const d of [-1, 1]) { eyeOf(cv, S, T([d * 4.4, -1.4]), 5.4, 6, d, { iris: ['#8a5a1c', '#d8a044', '#ffe49a'], pupil: 'bar', pr: 0.42, lid: 0.36, tilt: -0.08, rim: '#120e1e', white: '#fff6e4' }); blush(cv, ...T([d * 6.4, 3]), 1.9, 1.2, '#ff9ab8', 0.6); }
      cv.part({ ol: 'line', cast: false }); cv.ell(...T([0, 3.8]), 1.9, 1.3, PINK); mouth(cv, S, T([0, 6]), 1.8, { cat: true, col: '#2a2238' });
      for (const d of [-1, 1]) curlHorn(cv, at(...T([d * 10.4, -8.4]), 0.5, 1, -d), 6.6, CH, { turn: 6 });
      wool(cv, (q) => T(q), [[-5.4, -10, 4.6], [5.4, -10, 4.6], [0, -14.6, 6], [0, -9.4, 5]], CL, { curls: [[0, -13, 3.6, 0.4, 1]], cw: 0.4 });
    },
  },
});
const cloudFx = (g, S) => { for (const [x, y, r, p] of [[-46, -22, 3.4, 0], [44, -20, 4, 0.5], [40, -66, 2.8, 0.25]]) { const k = Math.sin((S.t + p) * 6.283); g.ell(x + k * 1.6, y, r * 1.5, r * 0.7, '#ffffff', 0.55, true); g.ell(x + k * 1.6 - r * 0.6, y - r * 0.4, r * 0.8, r * 0.6, '#ffffff', 0.5, true); } if (S.hit) for (const [x, y, r] of [[-50, -40, 1.6], [-46, -50, 2.2]]) g.star(x, y, r, '#dff0ff'); };

// ───── ほしかげオオカミ: 体に 星座の 線が 光る、夜の 色の オオカミ。すらりと した 長い 足
const NW = M6(['#0e1230', '#181e48', '#262e64', '#384284', '#5a68b0', '#a0b0ec'], '#080a1e'), NWF = M6(['#0a0d24', '#121634', '#1c224a', '#2a3264', '#424e88', '#7c8cc4'], '#060818'), NWM = M6(['#24305e', '#34427c', '#4a5c9e', '#687cc0', '#94a8e0', '#dce6ff'], '#10183a'), LINE = M6(['#6ab4f0', '#8accff', '#aadeff', '#c8ecff', '#ffffff', '#ffffff']), YEL = M6(['#e0a83c', '#ffd864', '#ffec9c', '#fffbd0', '#ffffff', '#ffffff'], '#6a4a1c');
const starWolf = side({
  c: [4, -46], leg: 'paw', m: NW, far: NWF, paw: NW, pawFar: NWF, claw: M6(['#4a5a90', '#7080b8', '#a0b0dc', '#ccd8f4', '#f0f4ff', '#ffffff'], '#20284c'), sink: 20, amp: (x, y, nx, ny) => (ny > 0.4 ? 1.8 : 0.6), gap: 4,
  body: [[-28, -52], [-26, -40], [-18, -31], [-6, -30], [8, -34], [20, -36], [32, -37], [39, -46], [37, -57], [26, -61.6], [10, -59.6], [-4, -60.6], [-16, -65], [-25, -62]],
  belly: [[[-22, -36], [-8, -34.6], [8, -37], [22, -38], [20, -28], [-20, -26]], NWM],
  bulge: [[28, -48, 11.6, 13.6, 0.1], [-17, -48, 10, 14, 0.15]],
  legs: [{ h: [-13, -40], f: -13, F: true, r: [7, 3.8, 3.1], pw: 5 }, { h: [30, -42], f: 34, r: [9, 4, 3.1], pw: 5 }, { h: [-19, -40], f: -25, F: true, near: true, r: [7.4, 4, 3.2], pw: 5.4 }, { h: [28, -43], f: 25, near: true, r: [10, 4.2, 3.2], pw: 5.4 }],
  tail(cv, B, S) { const w = S.sway * 2.4, P = [B([36, -54]), B([44, -52]), B([50 + w * 0.5, -60]), B([57 + w, -73])], t = rope(cv, P, [4, 8, 7, 1.4], NW), Q = t.P; furs(cv, [t.id], (p) => p, Q.filter((_, i) => i % 3 === 1).map(([x, y]) => [x - 1, y]), { a: -0.9, l: 5 }); cv.part({ ol: 'none', clip: t.id, cast: false }); cv.poly(tufted(shape([[P[3][0] - 7, P[3][1] + 12], [P[3][0] + 4, P[3][1] + 9], [P[3][0] + 6, P[3][1] - 4], [P[3][0] - 4, P[3][1] - 4]], 4), 2, 3), NWM, { n: 'sphere' }); starAt(cv, [Q[8][0], Q[8][1]], 2.2, { m: YEL }); },
  skin(cv, B, S, all) { furs(cv, all, B, sprinkle(-22, -58, 36, -40, 9, 6, 6), { a: 0.4, l: 3.4, d: -0.16 }); },
  over(cv, B, S) { stars(cv, [[-18, -51], [-5, -57.6], [9, -53], [21, -57.6], [32, -49], [7, -41.6]].map(B), [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]], { line: LINE, m: YEL, r: [2.6, 3, 3.4, 3, 2.8, 2.6].map((r, i) => r * (1 + 0.14 * Math.sin((S.t + i * 0.17) * 6.283))), five: false }); },
  neck: { from: [-17, -50], mid: [-26, -58], to: [5, 3], r: [13, 11, 8.6], amp: 2.2, gap: 4.6, over(cv, B, S, T, id) { furs(cv, [id], B, [[-24, -52], [-20, -58], [-28, -60], [-22, -46], [-30, -54], [-16, -54]], { a: 1.4, l: 4 }); } },
  head: { x: -37, y: -69, s: 0.96, paint(cv, T, S) { beastHead(cv, T, S, { m: NW, far: NWF, muz: NWM, jaw: NWM, snout: 10.6, cheek: 2.8, ear: { h: 12, w: 4.6, in: NWM }, iris: ['#d08a1c', '#ffd24a', '#fff8c0'], lid: 0.3, tilt: 0.24, ew: 6.2, eh: 5.8, line: '#060818', white: '#fff4c8', brow: NWM, marks(c, t, id) { stripe(c, id, t.all([[0, 2], [4, 3.4], [8, 2.6]]), 0.8, NWM); stripe(c, id, t.all([[-1, 5], [3, 6.8], [7, 6.4]]), 0.8, NWM); } }); starAt(cv, T([-1.4, -9.2]), 2.8, { m: YEL, q: 0.34 }); } },
});
const wolfFx = (g, S) => { twinkle([[-50, -84, 2, 0], [12, -76, 1.8, 0.4], [54, -34, 2, 0.7], [-44, -34, 1.6, 0.55]], '#bfe0ff')(g, S); if (S.hit) for (let i = 0; i < 6; i++) g.star(-56 - (i % 2) * 5, -74 + i * 8, 1.4 + (i % 3) * 0.7, '#ffeaa0'); };

// ───── ファイアハウンド: もえる たてがみの 黒い 犬。口の おくも 足もとも 火
const BK = M6(['#0e080e', '#1a1018', '#2a1c26', '#40303c', '#6a525e', '#b49aa4'], '#060306', [-0.36, 0.02, 0.38, 0.72, 0.94]), BKF = M6(['#0a060a', '#120b11', '#1e141c', '#30222c', '#4c3a46', '#80687a'], '#040204', [-0.36, 0.02, 0.38, 0.72, 0.94]), HOT = M6(['#b8281c', '#e4481e', '#ff7a2a', '#ffb048', '#ffe48a', '#ffffff'], '#5a100c');
const crack = (cv, id, pts, r = 0.7) => { cv.part({ ol: 'none', clip: id, cast: false }); const P = pts; cv.stroke(P, P.map((_, i) => r * (1 - (i / P.length) * 0.7)), HOT, { n: [-0.2, -0.3] }); };
const hound = side({
  c: [6, -36], leg: 'paw', m: BK, far: BKF, claw: HOT, sink: 15, amp: 0.4, gap: 4,
  body: [[-22, -43], [-21, -31], [-14, -24], [-3, -24], [10, -28], [22, -29.6], [33, -29], [38, -37], [36, -45.6], [26, -48.6], [12, -47], [-2, -48], [-13, -51.4], [-20, -50]],
  bulge: [[27, -38, 10.6, 12.4, 0.1], [-12, -38, 9.4, 12.6, 0.15]],
  legs: [{ h: [-7, -31], f: -4, F: true, r: [6.6, 3.8, 3.1], pw: 5 }, { h: [29, -34], f: 33, r: [8.6, 4, 3.1], pw: 5 }, { h: [-13, -31], f: -14, F: true, near: true, r: [7, 4, 3.2], pw: 5.4 }, { h: [27, -34], f: 25, near: true, r: [9.6, 4.2, 3.2], pw: 5.4 }],
  legX(cv, l, S, o) { const k = S.sway * (o.near ? 1 : -1) * 0.5; if (S.down) return; const p = l.ank; for (const [x, y, a, L] of [[3.4, 0, -1.2, 9], [0.4, 1, -1.7, 7]]) flame(cv, [p[0] + x, p[1] + y], a, L, 5, k, undefined, { ol: 'soft' }); },
  back(cv, B, S) { const k = S.sway, u = 1 + S.hit * 0.24 - S.down * 0.5; for (const [x, y, a, L, w, q] of [[16, -46, -1.36, 19, 11, 0.7], [6, -46, -1.42, 22, 12, -0.6], [-4, -47, -1.5, 27, 13, 0.8], [-13, -49, -1.52, 31, 13, -1]]) flame(cv, B([x, y]), a, L * u * (1 + k * q * 0.05), w, k * q); },
  tail(cv, B, S) { flame(cv, B([35, -43]), -1.24 + S.sway * 0.06, 29 * (1 - S.down * 0.4), 13, S.sway2); },
  skin(cv, B, S, all) { furs(cv, all, B, sprinkle(-18, -46, 34, -32, 9, 5, 5), { a: 0.35, l: 3.2, d: 0.14 }); for (const l of [[[-14, -47], [-11, -42], [-13, -39], [-9, -34]], [[3, -45], [6, -40], [4, -36], [7, -32]], [[18, -46], [21, -41], [19.4, -37]], [[31, -44], [28, -39], [30, -35]]]) crack(cv, all, l.map(B), 0.9); },
  neck: { from: [-12, -40], mid: [-19, -46], to: [5, 3], r: [11.4, 10, 8] },
  head: { x: -30, y: -51, s: 0.94, pre(cv, T, S) { for (const [x, y, a, L, w, q] of [[10, 0, -0.5, 16, 9, 0.6], [8, -7, -0.9, 20, 10, -0.8]]) flame(cv, T([x, y]), a, L * (1 - S.down * 0.4), w, S.sway * q); }, paint(cv, T, S) { beastHead(cv, T, S, { m: BK, far: BKF, muz: BK, jaw: BK, snout: 11.4, cheek: 1.4, open: 0.3, ear: { h: 14, w: 4, in: HOT }, iris: ['#ff9a1c', '#ffe060', '#fffbd0'], pupil: 'slit', lid: 0.34, tilt: 0.32, ew: 6.2, eh: 5, line: '#040204', white: '#ffd84a', brow: BKF, marks(c, t, id) { crack(c, id, t.all([[-3, 1.4], [1, 3.6], [0, 5.6], [4, 7.6]]), 0.8); crack(c, id, t.all([[6, -8], [4, -4.6], [7.4, -2]]), 0.7); } }); const p = T([-9.6, 4.6]); cv.glaze(p[0], p[1], 7, 3.4, '#ff8a2a', 0.5); } },
});
const houndFx = (g, S) => { embers([[-24, -78, 2, 0], [2, -72, 1.6, 0.3], [20, -64, 1.8, 0.6], [44, -70, 2.2, 0.15], [-10, -84, 1.4, 0.8]])(g, S); if (S.hit) for (let i = 0; i < 9; i++) g.ell(-50 - i * 0.6, -44 + i * 2.4, 2 + i * 0.6, 1.8 + i * 0.5, i % 3 ? '#ff9a3a' : '#fff0a0', 0.5, true); };

// ───── 星くずドラゴン: 星くずを たべて 大きく なった 青緑の 竜。白い つの、長い 首、星の しっぽ
const DD = M6(['#10303e', '#1a465c', '#28607c', '#3e809e', '#6cb0c8', '#c0ecf4'], '#0a1e28'), DDF = M6(['#0c2430', '#143648', '#1e4a60', '#2e647e', '#4c8aa4', '#90c4d4'], '#081820'), DDB = M6(['#2e6a88', '#4488a6', '#64aac4', '#92cee0', '#c8eef6', '#ffffff'], '#163e50'), DWEB = M6(['#3a7290', '#5492b0', '#78b2cc', '#a4d4e6', '#d4f2fa', '#ffffff'], '#1c465a'), DHORN = M6(['#9a9ab8', '#c4c4da', '#e4e4f0', '#f8f8ff', '#ffffff', '#ffffff'], '#50507a');
const dustWing = (cv, B, S, far) => { const f = S.flap * 3 + S.hit * 5 - S.down * 26, x = far ? 8 : 0, p = (a, b) => B([a + x, b]); batWing(cv, p(8, -60), p(12, -78 - f * 0.4), p(19, -95 - f), [p(56, -94 - f * 1.4), p(50, -80 - f), p(38, -73 - f * 0.8), p(26, -62 - f * 0.4)], { web: DWEB, bone: far ? DDF : DD, claw: DHORN, bias: far ? -0.18 : 0, end: p(16, -58), cs: 0, dip: 0.16 }); if (!far) for (const [a, b, r] of [[34, -86, 2], [44, -87, 1.5], [27, -76, 1.7], [38, -79, 1.3]]) starAt(cv, p(a, b - f), r, { m: GLOWY, q: 0.34 }); };
const dust = side({
  c: [8, -48], leg: 'paw', m: DD, far: DDF, claw: DHORN, sink: 20,
  body: [[-20, -52], [-19, -41], [-12, -33.6], [0, -31], [14, -33], [26, -36], [34, -43], [34, -53], [26, -60], [12, -62], [-2, -62], [-14, -62]],
  belly: [[[-20, -44], [-10, -40], [4, -39], [18, -41], [24, -38], [16, -28], [-16, -28]], DDB],
  bulge: [[24, -48, 11, 12.6, 0.1], [-9, -48, 9.6, 12.6, 0.15]],
  legs: [{ h: [-3, -40], f: -2, F: true, r: [6.6, 4, 3.4], pw: 5.4 }, { h: [26, -42], f: 29, r: [8.4, 4.2, 3.4], pw: 5.4 }, { h: [-10, -40], f: -14, F: true, near: true, r: [7.4, 4.2, 3.5], pw: 6 }, { h: [23, -43], f: 18, near: true, r: [10, 4.6, 3.6], pw: 6 }],
  back(cv, B, S) { dustWing(cv, B, S, true); },
  tail(cv, B, S) { const w = S.sway * 2.4, P = [[30, -46], [40, -36], [50 + w * 0.4, -36], [56 + w, -44]].map(B); const t = rope(cv, P, [8, 5.4, 3.8, 2.2], DD); for (const i of [6, 10, 14]) spike(cv, [t.P[i][0], t.P[i][1] - t.R[i] * 0.7], -1.1 + i * 0.03, 5, 1.8, DWEB); const e = P[3]; cv.glaze(e[0], e[1], 7, 7, '#fff0a0', 0.4); starAt(cv, [e[0] + 0.6, e[1] - 2], 7.6 + S.breath * 0.4, { ol: 'line', m: GLOWY, q: 0.3, rot: S.sway * 0.08 }); },
  skin(cv, B, S, all) { const a = B([-14, -58]), b = B([32, -40]); for (const i of all) if (i !== all[1]) scales(cv, i, a[0], a[1], b[0], b[1], { gap: 6, h: 4.4, d: 0.17 }); for (const [x, y] of [[-12, -61], [-3, -62]]) spike(cv, B([x, y]), -1.1, 6, 2.2, DWEB); },
  mid(cv, B, S) { for (const [x, y, r, p] of [[0, -53, 2.8, 0], [13, -56, 3.2, 0.3], [21, -47, 2.8, 0.6], [8, -42, 2.6, 0.8], [-9, -46, 2, 0.5], [27, -55, 1.8, 0.1]]) { const q = B([x, y]), k = r * (1 + 0.2 * Math.sin((S.t + p) * 6.283)); cv.glaze(q[0], q[1], k * 1.7, k * 1.7, '#ffe9a0', 0.36); starAt(cv, q, k, { m: GLOWY, q: 0.34 }); } },
  neck: { from: [-8, -48], mid: [-17, -62], to: [5, 3], r: [12, 8.4, 6.6], over(cv, B, S, T, id) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([B([-22, -44]), B([-14, -46]), B([-19, -60]), T([4, 9]), T([-3, 9]), B([-27, -62])], 4), DDB, { n: 'sphere' }); const q = cv.cur; for (const k of [0.1, 0.3, 0.5, 0.7]) { const a = B([mix(-24, -26, k), mix(-46, -66, k)]), b = B([mix(-13, -18, k), mix(-47, -66, k)]); cv.crease([a, b], 0.4, -0.34, { parts: [q] }); } for (const [x, y, a] of [[-10, -65, -0.7], [-16, -70, -0.6]]) spike(cv, B([x, y]), a, 6, 2.1, DWEB); } },
  over(cv, B, S) { dustWing(cv, B, S, false); },
  head: { x: -32, y: -78, s: 0.94, rot: 0.02,
    pre(cv, T, S) { horn(cv, T, [[5, -8], [12, -14], [19, -16]], 2.8, DHORN, 2); cv.part({ ol: 'line' }); const e = S.ear * 1.6 + S.hurt * 3; cv.poly(T.all([[7, -5], [22, -4 + e], [17, 0 + e], [22, 7 + e], [14, 5 + e], [7, 7]]), DWEB, { n: 'sphere' }); },
    paint(cv, T, S) { beastHead(cv, T, S, { m: DD, far: DDF, muz: DDB, jaw: DDB, snout: 11, cheek: 0, top: SNOUT, ear: null, nose: null, iris: ['#b83a14', '#ff6a34', '#ffc88a'], lid: 0.24, tilt: 0.16, ew: 6.4, eh: 6.6, marks(c, t, id) { scales(c, id, t([0, 0])[0], t([0, -6])[1], t([10, 0])[0], t([0, 6])[1], { gap: 4, h: 3, d: 0.18 }); const p = t([-17.8, -2.4]); dot(c, p[0], p[1], 1.4, 0.8, '#0a1e28', -0.5); for (const [x, y] of [[3, 3.4], [6, 1], [0, 5.4]]) { const q = t([x, y]); dot(c, q[0], q[1], 0.6, 0.6, '#fff6c0'); } } }); },
    post(cv, T) { horn(cv, T, [[1, -10], [3, -18], [9, -26]], 3.4, DHORN, 3); },
  },
});
const dustFx = (g, S) => { twinkle([[-52, -58, 1.8, 0.2], [-10, -92, 2.2, 0], [40, -24, 2, 0.5], [60, -66, 1.8, 0.7]], '#fff0b0')(g, S); if (S.hit) for (let i = 0; i < 10; i++) { g.ell(-52 - (i % 3), -66 + i * 3.4, 2 + i * 0.55, 1.6 + i * 0.5, i % 2 ? '#8ad4e8' : '#fff4c0', 0.42, true); if (i % 3 === 0) g.star(-56 + (i % 4) * 4, -62 + i * 3.6, 2.2, '#fff6c0'); } };

export const D1_BEAST = {
  sun_ram: { size: [60, 58], u: 2, pad: [4, 2], kind: 'dash', paint: ram, over: sunFx },
  cloud_sheep: { size: [52, 44], u: 2, pad: [3, 2], kind: 'cast', paint: cloudSheep, over: cloudFx },
  star_wolf: { size: [60, 50], u: 2, pad: [5, 2], kind: 'bite', paint: starWolf, over: wolfFx },
  fire_hound: { size: [50, 40], u: 2, pad: [6, 5], kind: 'bite', paint: hound, over: houndFx },
  dust_drake: { size: [64, 56], u: 2, pad: [3, 2], kind: 'bite', paint: dust, over: dustFx },
};
