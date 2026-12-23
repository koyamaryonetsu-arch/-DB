// 第139回 D1: けもの その3（三つ頭の 子犬・いたち・とけいの うさぎ・砂の サメ）
import { M6, shape, at, curve, mirror, eye, ink, dot, fang, claw, blush, ouch, spike, mouthIn, tongue, mix, tufted } from './mon-fine-kit.js';
import { side, furs, sprinkle, flame, BLUEFIRE, hover, stand, clock, gold, PINK, WHITE, ribbon, twinkle } from './mon-fine-d1-kit.js';
import { rope } from './mon-fine-d1-wing.js';

// ───── ケロベロス: よみの国の 番犬の 子ども。いつも けんか する 3つの 頭（おこりんぼ・いばりんぼ・いたずら）
const KE = M6(['#1e1634', '#2e2450', '#463868', '#5e4e86', '#8674b0', '#c4b4e6'], '#120c22'), KEF = M6(['#181028', '#241a3e', '#362a54', '#4a3c6c', '#6a5a90', '#a090c4'], '#0e081a'), KEM = M6(['#7a6aa0', '#a494c6', '#cabcE4', '#e2d8f4', '#f6f2ff', '#ffffff'], '#3a2c5a'), REDC = M6(['#6a1218', '#981e24', '#c83636', '#e65a52', '#f89a88', '#ffdcd0'], '#3e0a10'), STUD = M6(['#8a8070', '#b8ae9a', '#e4dcc8', '#f8f4e8', '#ffffff', '#ffffff'], '#4a4238'), BNOSE = M6(['#0c0812', '#161020', '#241c30', '#3a304a', '#70648a', '#d8d0f0']);
function pup(cv, T, S, o) {
  const s = T.s, P = (l) => T.all(l), open = Math.max(S.open, o.open || 0), back = S.hurt * 3 + S.down * 4;
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.4, id = cv.part({ ol: 'line' }); cv.poly(shape(P([[d * 4, -9], [d * 7.4, -15.4 + back * 0.3], [d * 12, -17 + back * 0.4], [d * 16.4, -12 + back * 0.5], [d * 14, -2]]), 3), o.m, { n: 'sphere' }); void id; /* 先が 前へ たれる 犬の 耳 */ cv.part({ ol: 'line' }); cv.poly(P([[d * 6.4, -14.4 + back * 0.3], [d * 8.6, -18.4 + back * 0.4], [d * 11.6, -20.4 + back * 0.4], [d * 14.6, -19 + back * 0.5], [d * 17.4, -14.4 + back * 0.5], [d * (20.6 + back * 0.4), -5.6 - e * 0.8 + back * 0.6], [d * 15.6, -8.6 - e * 0.5 + back * 0.4], [d * 11, -11.4 + back * 0.3]]), o.ear || o.m, { n: 'sphere', bias: 0.06 }); }
  const id = cv.part({ ol: 'line' }), c = T([-1, -2]); cv.poly(tufted(shape(P(mirror([[0, -13], [8, -12], [13.4, -6], [14, 1.4], [10.6, 8], [5, 12], [0, 13]])), 5), (x, y, nx) => (Math.abs(nx) > 0.6 && y > c[1] ? 1.7 * s : 0.2), 3.4 * s), o.m, { n: 'sphere', sph: [c[0], c[1], 16 * s, 15 * s] });
  furs(cv, [id], T, [[-3, -10], [0, -11], [3, -10], [-10, 2], [10, 2], [-9, 5], [9, 5]], { a: 1.57, l: 2.4, d: 0.2 });
  // 口もと
  if (open > 0.15) { const h = 3 + open * 5; cv.part({ ol: 'line', cast: false }); cv.poly(shape(P([[-6, 7], [6, 7], [5.2, 8 + h], [0, 9.6 + h], [-5.2, 8 + h]]), 4), KEM, { n: 'sphere' }); cv.part({ ol: 'none', cast: false }); cv.poly(shape(P([[-4.8, 6], [4.8, 6], [4, 6.6 + h], [0, 7.8 + h], [-4, 6.6 + h]]), 4), mouthIn, { n: [0, 0] }); if (open > 0.4) { cv.part({ ol: 'none', cast: false }); cv.ell(...T([0, 6 + h]), 2.8 * s, 2 * s, tongue); } }
  const mz = cv.part({ ol: 'soft', cast: false }); cv.poly(shape(P(mirror([[0, -4], [3.6, -2.6], [6.4, 0.6], [9, 4], [8.6, 8.2], [4.4, 10], [0, 8.6]])), 4), KEM, { n: 'sphere' }); for (const d of [-1, 1]) for (const [x, y] of [[4, 4], [5.8, 5.2], [3.8, 6.2]]) dot(cv, ...T([d * x, y]), 0.36, 0.36, '#7a6aa0');
  ink(cv, P(curve([[-7.4, 6.8 - (o.smirk || 0)], [-3.6, 9], [0, 7], [3.6, 9], [7.4, 6.8 + (o.smirk || 0) * 0.4]], 4)), '#241a3e', 2); cv.crease(P([[0, 2], [0, 6]]), 0.36, -0.5, { parts: [mz] });
  if (o.fang) for (const d of o.fang) fang(cv, ...T([d * 4.4, 8]), 0.95 * s, 2.8 * s);
  cv.part({ ol: 'line', cast: false }); cv.poly(shape(P(mirror([[0, -2.6], [3, -2.2], [3.6, 0], [1.8, 2.2], [0, 2.8]])), 3), BNOSE, { n: 'sphere' });
  for (const d of [-1, 1]) {
    const p = T([d * 6.8, -4.4]);
    if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.6 * s, d, '#f4dc6a'); else eye(cv, p[0], p[1], 6.4 * s, 6.6 * s, { side: d, iris: ['#c8881c', '#f6d044', '#fff4a0'], pupil: 'round', pr: 0.46, lid: (o.lid ?? 0.2) + (S.wind || S.hit ? 0.08 : 0), tilt: o.tilt ?? 0.2, ir: 0.84, rim: '#0e081a', shut: S.shut, bold: true, look: o.look || [0, 0], white: '#fffbe8' });
    if (o.brow) { cv.part({ ol: 'none', cast: false }); const B = P([[d * 2.6, -6 + o.brow * 1.6], [d * 6.4, -8.4], [d * 10.4, -8.8 - o.brow]]); cv.stroke(B, [1, 1.2, 0.5].map((v) => v * s), KEM); }
  }
}
const kero = side({
  c: [8, -28], leg: 'paw', m: KE, far: KEF, claw: STUD, sink: 9, nod: 7, fwd: 5, amp: (x, y, nx, ny) => (ny > 0.5 ? 1.4 : 0.4), gap: 3.6,
  body: [[-19, -36], [-19, -24], [-14, -17], [-2, -15.6], [10, -17], [22, -17], [30, -21], [32, -31], [26, -39], [14, -42], [0, -43], [-12, -43]],
  belly: [[[-20, -30], [-14, -26], [-6, -24], [-2, -14], [-20, -12]], KEM],
  bulge: [[23, -27, 9.4, 11.6, 0.1]],
  legs: [{ h: [-2, -24], f: 0, F: true, r: [6, 4.8, 4.2], pw: 5.6 }, { h: [26, -26], f: 27, r: [7, 4.8, 4.2], pw: 5.6 }, { h: [-12, -25], f: -13, F: true, near: true, r: [6.4, 5, 4.4], pw: 6.2 }, { h: [22, -26], f: 17, near: true, r: [8.4, 5.2, 4.4], pw: 6.2 }],
  tail(cv, B, S) { const w = S.sway * 2.4, P = [[28, -34], [36, -36], [40 + w * 0.4, -44], [40 + w, -52]].map(B); rope(cv, P, [4, 3.6, 3.2, 2.8], KE); flame(cv, [P[3][0], P[3][1] + 2], -Math.PI / 2 + S.sway * 0.1, 17 * (1 + S.hit * 0.3 - S.down * 0.4), 11, S.sway2, BLUEFIRE); },
  skin(cv, B, S, all) { furs(cv, all, B, sprinkle(-4, -38, 28, -22, 8, 5, 5), { a: 0.6, l: 3, d: -0.2 }); },
  head: {
    x: -10, y: -57, s: 1,
    pre(cv, T, S) {
      const C = at(...T([0, 16]), T.rot * 0.5), id = cv.part({ ol: 'line' }); cv.poly(shape(C.all([[-21, -4.6], [-10, -1.6], [0, -0.6], [10, -1.6], [21, -4.6], [22, 0], [12, 4.6], [0, 6], [-12, 4.6], [-22, 0]]), 4), REDC, { n: 'sphere' }); 
      for (const [x, y] of [[-18, -0.6], [-9.4, 1.6], [9.4, 1.6], [18, -0.6]]) spike(cv, C([x, y - 0.6]), Math.PI / 2 + -x * 0.02, 5.6, 2, STUD);
      const p = C([0, 5 + S.sway2 * 0.3]); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 3.6, 3.6, gold); cv.crease([[p[0] - 3, p[1] + 0.6], [p[0] + 3, p[1] + 0.6]], 0.4, -0.5, { parts: [cv.cur] }); dot(cv, p[0], p[1] + 1.8, 0.6, 0.6, '#5a3a10');
    },
    paint(cv, T, S) {
      const k = S.sway * 0.05, h = S.hit, w = S.wind;
      const ear = KEF; pup(cv, at(...T([-21 - h * 3 + w * 2, 3 + S.sway2 * 0.6]), T.rot - 0.12 + k, 0.76), S, { m: KE, ear, lid: 0.3, tilt: 0.42, brow: 1.4, fang: [-1, 1], smirk: 0, look: [0.5, 0], open: 0.2 });
      pup(cv, at(...T([22 - h * 1 - w * 1, 4 - S.sway2 * 0.6]), T.rot + 0.12 - k, 0.76), S, { m: KE, ear, lid: 0.34, tilt: 0.04, fang: [1], smirk: 1.2, look: [-0.6, 0] });
      pup(cv, at(...T([0, 0]), T.rot, 1), S, { m: KE, ear, lid: 0.18, tilt: 0.24, brow: 0.7, fang: [-1, 1] });
    },
  },
});
const keroFx = (g, S) => { twinkle([[46, -66, 1.8, 0], [34, -70, 1.5, 0.5]], '#8ad8ff')(g, S); if (S.hit) for (const [x, y] of [[-18, -44], [-38, -42], [8, -44]]) for (let i = 0; i < 6; i++) g.ell(x - i * 2.4, y + i * 2.6, 1.8 + i * 0.6, 1.8 + i * 0.5, i % 2 ? '#4ab8ff' : '#d0f4ff', 0.45, true); };

// ───── かまいたち: つむじ風に のる ほそながい けもの。前足に 白い 風の やいば
const WW = M6(['#6e5c40', '#968264', '#c0ae86', '#dccca6', '#f2e8cc', '#fffdf2'], '#403424'), WWB = M6(['#a4966e', '#ccbe96', '#ece0bc', '#fbf4dc', '#ffffff', '#ffffff'], '#5e5238'), WDK = M6(['#1c1614', '#2c2420', '#40352c', '#5a4c40', '#80705e', '#b8a890'], '#0e0a08'), BLADE = M6(['#7c94b8', '#a8c0dc', '#d4e4f4', '#f0f8ff', '#ffffff', '#ffffff'], '#3e5070'), GUST = M6(['#5eacc4', '#82c8dc', '#aee2f0', '#d4f4fc', '#f4ffff', '#ffffff'], '#3a7088'), DUSTY = M6(['#94845e', '#b8a87e', '#d8caa2', '#ece2c2', '#fbf6e2', '#ffffff'], '#5c5038');
// つむじ風: 下が 大きく 上が ほそい うずまき。front … 手まえの 半分
const spiral = (cv, x, S, front) => {
  const turns = 2.7, N = 72, at2 = (i) => { const u = i / N, a = (u * turns + S.t) * Math.PI * 2, r = 31 - u * 17; return [x + Math.cos(a) * r + Math.sin(u * 5 + S.t * 6.28) * 1.4, -6.6 - u * 13.6 + Math.sin(a) * r * 0.17, Math.sin(a), u]; };
  let run = [];
  const flush = () => { if (run.length > 3) { const n = run.length - 1, u = run[n >> 1][3], m = (Math.floor(u * turns * 2 + S.t * 2) >> 1) % 2 ? GUST : DUSTY; cv.part({ ol: 'line', cast: false }); cv.stroke(run.map((p) => [p[0], p[1]]), run.map((_, i) => 0.3 + (1.9 - u * 0.6) * Math.sin(Math.PI * i / n) ** 0.6), m, { bias: front ? 0.05 : -0.24 }); cv.crease(run.slice(2, n - 1).map((p) => [p[0], p[1] - 0.6]), 0.36, 0.22, { parts: [cv.cur] }); } run = []; };
  for (let i = 0; i <= N; i++) { const p = at2(i); if (p[2] > 0 === front) run.push(p); else flush(); }
  flush();
};
const weasel = (cv, S) => {
  const U = hover(S, { fwd: 7, drop: 9, b: 1.4 }), q = S.sway * 1.4;
  // つむじ（むこうがわ）
  spiral(cv, 6 - S.hit * 4, S, false);
  // しっぽ
  const P = [[20, -34], [29, -37], [34 + q * 0.4, -46], [38 + q * 0.8, -57 + S.down * 14], [44 + q * 1.4, -65 + S.down * 24]].map((p) => U(...p)), Q = curve(P, 6), n = Q.length - 1, tid = cv.part({ ol: 'line' });
  cv.poly(tufted(ribbon(Q, Q.map((_, i) => { const u = i / n; return 3.6 + Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.04)) * 4.4 - (u > 0.9 ? (u - 0.9) * 30 : 0); })), 1.5, 4, 0.7), WW, { n: 'sphere', cx: 0.8 }); furs(cv, [tid], (p) => p, Q.filter((_, i) => i % 3 === 1).map(([x, y], i) => [x - 2 + (i % 2) * 3, y]), { a: -1.1, l: 5, d: -0.2 });
  cv.part({ ol: 'none', clip: tid, cast: false }); const e = P[4]; cv.ell(e[0] + 1, e[1] - 1, 7.4, 8, WWB, { rot: -0.5 });
  const paw = (a, b, m) => { cv.part({ ol: 'line' }); cv.stroke([a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) + 1], b], [4.4, 3.4, 2.6], m); cv.part({ ol: 'soft', cast: false }); cv.ell(b[0] - 0.6, b[1], 3.2, 2.6, WDK, { rot: 0.2 }); };
  const blade = (T) => { cv.part({ ol: 'line' }); cv.poly(shape(T.all([[1, 1.6], [-6, 3.4], [-15, 2.4], [-23, -2.6], [-28, -9], [-20, -6.4], [-12, -3.4], [-4, -2.4], [1.6, -2]]), 4), BLADE, { n: 'sphere', cy: 0.9 }); const i = cv.cur; cv.crease(curve(T.all([[-1, 1.2], [-10, 1.4], [-19, -2.4], [-25, -7.4]]), 6), 0.5, -0.3, { parts: [i] }); cv.part({ ol: 'line' }); cv.poly(shape(T.all([[3.4, -2.4], [-1, -2.8], [-1.6, 2.4], [3, 2.6]]), 3), WDK, { n: 'sphere' }); };
  const sw = S.swing;
  paw(U(17, -30), U(25 + S.hit * 4, -21), WW); paw(U(-7, -32), U(-4 - S.hit * 3, -23), WW);
  blade(at(...U(-7 - S.hit * 4, -25), -0.5 * (sw > 0 ? 1.7 * sw : sw * 1.4) + 0.12, 0.86));
  // どう
  const B = [[-15, -44], [-6, -39], [6, -35.6], [17, -34], [24, -36]].map((p) => U(...p)), C = curve(B, 6), id = cv.part({ ol: 'line' }), m = C.length - 1;
  cv.poly(tufted(ribbon(C, C.map((_, i) => 7 + 3 * Math.sin(Math.PI * Math.min(1, (i / m) * 0.9 + 0.1)) - (i > m - 3 ? (i - m + 3) * 1.6 : 0))), (x, y, nx, ny) => (ny > 0.5 ? 1.2 : 0.5), 3.6), WW, { n: 'sphere', cx: 0.9 });
  cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([U(-19, -38), U(-8, -34), U(4, -30.4), U(16, -29), U(20, -24), U(0, -22), U(-16, -30)], 4), WWB, { n: 'sphere' });
  furs(cv, [id], (p) => U(...p), [[-4, -42], [3, -41], [10, -40], [16, -39], [0, -37], [8, -36], [14, -34.6], [20, -36]], { a: 0.3, l: 3.6 });
  paw(U(12, -30), U(17 + S.hit * 5, -21.6), WW);
  blade(at(...U(-15 - S.hit * 6, -25 - Math.max(0, -sw) * 8), sw > 0 ? -0.62 * sw : 1.75 * -sw, 1)); paw(U(-12, -34), U(-13 - S.hit * 6, -25 - Math.max(0, -sw) * 8), WW);
  // 頭
  const T = at(...U(-20, -46), S.wind * -0.1 + S.hit * 0.08 + S.hurt * -0.1 + S.down * -0.2, 1);
  const ear = (x, mt, k) => { cv.part({ ol: 'line' }); const i = cv.cur, t = [x + 2.4 + S.hurt * 3 + S.down * 3, -14.4 - k + S.hurt * 3]; cv.poly(shape(T.all([[x - 3.6, -7], [x - 1.6, -11.4], t, [x + 5.4, -9], [x + 5.6, -4]]), 3), mt, { n: 'sphere' }); cv.part({ ol: 'soft', clip: i, cast: false }); cv.poly(shape(T.all([[x - 1.4, -7], [x + 0.2, -10], [t[0], t[1] + 2.4], [x + 3.4, -8], [x + 3, -5]]), 3), PINK, { n: [0.2, 0.1] }); };
  ear(-3, WW, S.ear2);
  const id2 = cv.part({ ol: 'line' }), c = T([0, -1]);
  if (S.open > 0.3) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[-14, 5], [-4, 4], [-2, 7], [-6, 8 + S.open * 2], [-12, 7.6 + S.open * 2]]), 3), mouthIn, { n: [0, 0] }); fang(cv, ...T([-10.4, 5.4]), 0.8, 2.2); }
  const hd = cv.part({ ol: 'line' }); cv.poly(tufted(shape(T.all([[-3, -8.8], [3, -9.6], [8.4, -6.4], [10, 0], [7.6, 6.4], [2, 9], [-5, 8.2], [-11, 7], [-16.4, 6.4], [-18.4, 4], [-16.6, 1.6], [-10, -0.6], [-6.6, -5]]), 5), (x, y) => (x > c[0] + 3 && y > c[1] ? 1.6 : 0.2), 3), WW, { n: 'sphere', sph: [c[0], c[1], 14, 11] });
  cv.part({ ol: 'none', clip: hd, cast: false }); cv.poly(shape(T.all([[-19, 5], [-12, 3.4], [-4, 3.4], [2, 5.4], [6, 9], [-4, 11], [-18, 9]]), 3), WWB, { n: 'sphere' });
  ink(cv, T.all(curve([[-15.4, 6], [-10, 6.2], [-5, 4.6]], 4)), '#4a3a28', 2); fang(cv, ...T([-8.6, 5.8]), 0.7, 1.9);
  cv.part({ ol: 'line', cast: false }); cv.ell(...T([-17.6, 3.4]), 2.1, 1.8, PINK);
  for (const k of [0, 1]) ink(cv, T.all(curve([[-9, 4 + k], [-2, 4.4 + k * 2], [4, 3.6 + k * 3.4]], 4)), '#fffbe8', 1);
  const p = T([-3.4, -1.2]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.6, 1); else eye(cv, p[0], p[1], 5.8, 6.4, { side: 1, iris: ['#20140e', '#4a2e1c', '#b07c4c'], pr: 0.56, lid: 0.2 + (S.wind || S.hit ? 0.1 : 0), tilt: 0.22, ir: 0.94, bold: true, shut: S.shut, look: [-0.3, 0] });
  cv.part({ ol: 'none', cast: false }); cv.stroke(T.all([[-7, -4.6], [-3, -6.8], [1.6, -6.8]]), [0.6, 1.1, 0.5], WDK);
  ear(2.6, WW, S.ear);
  // つむじ（手まえ）
  spiral(cv, 6 - S.hit * 4, S, true);
};
const windFx = (g, S) => { for (const [y, w, p] of [[-24, 34, 0], [-6, 40, 0.4], [-50, 26, 0.7]]) { const k = (S.t + p) % 1; g.line(curve([[w * (1 - k * 0.6), y], [w * (0.5 - k * 0.6), y - 1.6], [w * (0.1 - k * 0.6), y]], 6), '#e4fbff', 0.75 * Math.sin(k * Math.PI), 2); } if (S.hit) for (const k of [0, 5, 10]) g.line(curve([[-34 - k * 0.6, -50 + k], [-45 - k * 0.4, -36 + k], [-38 - k * 0.6, -20 + k]], 8), '#ffffff', S.hit * 0.9, 3); };

// ───── ときうさぎ: 大きな かいちゅう時計を さげて、いつも あわてて いる 白うさぎ。青い チョッキ
const VEST = M6(['#1c2c64', '#2a4088', '#3f5cae', '#5a7cd0', '#8aa8ee', '#d0e0ff'], '#121c42'), EARIN = M6(['#b86484', '#dc8ca6', '#f4b0c2', '#ffccd8', '#ffe8ee', '#ffffff'], '#7a3c58'), WHF = M6(['#6a6c94', '#9c9ec0', '#c4c4dc', '#dedeee', '#f4f4fc', '#ffffff'], '#44446a');
const hare = (cv, S) => {
  const U = stand(S, 80, { fwd: 6, b: 1.2, sq: 0.3 }), run = S.idle ? Math.sin(S.t * 6.283) * 1.6 : 0;
  const leg = (h, k, f, m, lift) => { const id = cv.part({ ol: 'line' }); cv.stroke([h, k], [7, 4.6], m); cv.stroke([k, [f[0] + 3, f[1] - 4]], [4.6, 3.4], m); const F = at(f[0], f[1], lift); const i2 = cv.part({ ol: 'line' }); cv.poly(shape(F.all([[6.4, -1.6], [5, -6], [0, -6.4], [-6, -4.8], [-9.4, -2.6], [-9, 0], [5, 0]]), 4), m, { n: 'sphere' }); for (const x of [-7, -4.4]) cv.crease(F.all([[x, -3.4], [x - 0.8, -0.4]]), 0.36, -0.44, { parts: [i2] }); };
  // しっぽ・むこうの 足・耳
  { const p = U(21 + S.sway * 0.6, -36), r = 6.2; cv.part({ ol: 'line' }); cv.poly(tufted(Array.from({ length: 20 }, (_, i) => [p[0] + Math.cos(i * 0.314) * r, p[1] + Math.sin(i * 0.314) * r]), 1.6, 2.6), WHITE, { n: 'sphere' }); }
  leg(U(9, -25), U(17 + run * 0.4, -16), [22 + run + S.down * 6, -0.4], WHF, -0.12);
  leg(U(1, -24), U(-6 - run * 0.4, -15), [-13 - run - S.hit * 6 - S.down * 6, -S.hit * 5], WHITE, S.hit * 0.3);
  const H = at(...U(-9, -60), S.wind * -0.08 + S.hit * 0.06 - S.hurt * 0.1 + S.down * -0.2 + S.sway * 0.012, 1);
  const ear = (x, a, L, m, near) => { const R = at(...H([x, -9]), a + H.rot + S.hurt * 0.4 + S.down * 0.9 + (near ? S.ear : S.ear2) * 0.08 - S.sway * 0.03), id = cv.part({ ol: 'line' }); cv.poly(shape(R.all([[-3.4, 3], [-4.8, -L * 0.4], [-3.8, -L * 0.82], [0, -L], [3.8, -L * 0.82], [4.8, -L * 0.4], [3.6, 3]]), 4), m, { n: 'sphere' }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(R.all([[-1.6, 0], [-2.6, -L * 0.42], [-1.6, -L * 0.8], [0.4, -L * 0.88], [2.4, -L * 0.76], [2.6, -L * 0.4], [1.8, 0]]), 4), EARIN, { n: [0.2, 0.1] }); };
  ear(-2.4, -0.1, 21, WHF, false);
  // むこうの うで
  { const a = U(-6, -42), b = U(-16 - S.hit * 4 + S.wind * 3, -37 + S.sway2 * 0.8 - S.hit * 5); cv.part({ ol: 'line' }); cv.stroke([a, b], [3.8, 3], WHF); cv.part({ ol: 'line' }); cv.ell(b[0], b[1], 3.4, 3.2, WHF); }
  // どう
  const id = cv.part({ ol: 'line' }), c = U(3, -38); cv.poly(shape([U(-8, -49), U(-10.6, -40), U(-10, -29), U(-4, -21), U(6, -19.6), U(15, -23), U(18.6, -32), U(16.4, -42), U(9, -49.6), U(0, -52)], 4), WHITE, { n: 'sphere', sph: [c[0], c[1], 17, 19] });
  furs(cv, [id], (p) => U(...p), [[-6, -26], [-2, -23], [4, -22], [10, -24], [15, -27]], { a: 1.2, l: 2.4 });
  // チョッキ
  { const v = cv.part({ ol: 'line', clip: null }); cv.poly(shape([U(-7.4, -50), U(-8.6, -42), U(-7.6, -31), U(-4, -26.4), U(4, -25), U(13, -27), U(17.4, -31), U(17, -40), U(11.4, -48.4), U(3, -51.6)], 4), VEST, { n: 'sphere', sph: [c[0], c[1], 17, 17] }); cv.crease(curve([U(6, -50), U(8.6, -40), U(8, -27)], 5), 0.6, -0.26, { parts: [v] }); cv.crease(curve([U(-3, -49), U(-2.4, -38), U(-2, -27)], 5), 0.6, -0.34, { parts: [v] }); cv.part({ ol: 'soft', clip: v, cast: false }); cv.stroke(curve([U(-8, -31), U(-4, -26.6), U(4, -25.2), U(13, -27.2), U(18, -31)], 5), 1, gold); { const q = U(12, -33); cv.part({ ol: 'soft', clip: v, cast: false }); cv.poly([[q[0] - 3.4, q[1] - 1.4], [q[0] + 3.4, q[1] - 2.2], [q[0] + 3.2, q[1] + 0.2], [q[0] - 3.2, q[1] + 1]], gold, { n: [-0.2, -0.2] }); } for (const y of [-44, -38]) { const q = U(-4.8, y); cv.part({ ol: 'soft', cast: false }); cv.ell(q[0], q[1], 1.1, 1.1, gold); } }
  // えり
  cv.part({ ol: 'line' }); cv.poly(shape([U(-9, -51), U(-4, -47), U(4, -48), U(9, -51), U(4, -54), U(-5, -54)], 3), WHITE, { n: 'sphere' });
  // くさり と 時計（はしると ゆれる）
  const w = S.sway * 1.6 + S.hit * -4 + S.hurt * 3, k = U(-3 + w, -33); { const L = curve([U(-6, -50), [mix(-6, k[0], 0.4) - 1.6, U(0, -46)[1]], [k[0] - 0.4, k[1] - 9]], 7); L.forEach((p, i) => { if (i % 2) return; cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 1.2, 1.2, gold); }); cv.part({ ol: 'line' }); cv.ell(k[0], k[1] - 9.6, 2.2, 2, gold); dot(cv, k[0], k[1] - 9.7, 0.8, 0.7, '#5a3a10'); clock(cv, k, 8.4, { h: 0.1, m: 2.1, s: S.f * 0.52 }); }
  // てまえの うで
  { const a = U(8, -44), e = U(12 + S.hit * -3, -37), b = U(8 - S.hit * 14 + S.wind * 2, -31 - S.hit * 10 + S.sway * 0.6); const i = cv.part({ ol: 'line' }); cv.stroke([a, e], [4.4, 3.8], WHITE); cv.stroke([e, b], [3.8, 3.2], WHITE); cv.part({ ol: 'line' }); cv.ell(b[0], b[1], 3.6, 3.4, WHITE); for (const x of [-1, 1]) cv.crease([[b[0] - 2.6, b[1] + x], [b[0] - 0.4, b[1] + x]], 0.34, -0.4, { parts: [cv.cur] }); }
  // 頭
  const hd = cv.part({ ol: 'line' }), hc = H([0, -1]); cv.poly(tufted(shape(H.all([[-2, -10.6], [4.4, -10.4], [9.8, -6], [11.4, 0.6], [9, 7], [3.4, 10], [-4, 9.8], [-10, 9], [-13.4, 5.4], [-13, 1.4], [-9.6, -3.4], [-6.4, -8]]), 5), (x, y) => (x > hc[0] + 3 && y > hc[1] + 1 ? 1.5 : 0.1), 3), WHITE, { n: 'sphere', sph: [hc[0], hc[1], 14, 12.6] });
  furs(cv, [hd], H, [[5, 2], [7.4, -2], [4, 6], [8, 4]], { a: 2.4, l: 2.6 });
  cv.part({ ol: 'none', clip: hd, cast: false }); { const p = H([-9, 5.4]); cv.ell(p[0], p[1], 5.6, 4.4, WHITE, { bias: 0.1 }); }
  const mth = H([-9.4, 6.6]); if (S.open > 0.3) { cv.part({ ol: 'line', cast: false }); cv.ell(mth[0], mth[1] + 1, 2.4, 1.4 + S.open * 1.6, mouthIn, { n: [0, 0] }); } else ink(cv, curve([[mth[0] - 2.4, mth[1] - 0.6], [mth[0], mth[1] + 0.9], [mth[0] + 3, mth[1] - 0.4]], 5), '#5a4a6a', 2);
  { cv.part({ ol: 'soft', cast: false }); const q = [mth[0] - 0.6, mth[1] + 0.6]; cv.poly([[q[0] - 1.1, q[1]], [q[0] + 1.1, q[1]], [q[0] + 0.9, q[1] + 2.1], [q[0] - 0.9, q[1] + 2.1]], claw, { n: [-0.3, -0.4] }); }
  cv.part({ ol: 'line', cast: false }); cv.ell(...H([-12.6, 2.4]), 1.9, 1.6, PINK);
  for (const q of [0, 1, 2]) ink(cv, H.all(curve([[-7, 4 + q], [0, 4.4 + q * 1.6], [6, 3.4 + q * 2.6]], 4)), '#a8a8c8', 1);
  blush(cv, ...H([0.6, 4]), 2.8, 1.7, '#ff94b0', 0.5);
  const p = H([-2.6, -1.6]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, 1); else eye(cv, p[0], p[1], 6.4, 8, { side: 1, iris: ['#8a1830', '#d8344e', '#ff9aa4'], pr: 0.42, lid: 0.04, tilt: 0.04, ir: 0.84, shut: S.shut, look: [-0.4, 0], rim: '#3a1428' });
  cv.part({ ol: 'none', cast: false }); cv.stroke(H.all([[-5.6, -8], [-2.6, -9.4], [0.6, -8.6]]), [0.4, 0.8, 0.4], WHF);
  ear(3.4, 0.24, 22, WHITE, true);
};
const hurryFx = (g, S) => { const k = S.t; g.ell(5 + k * 2, -74 + k * 3, 1.4, 2, '#8ad4ff', 0.9 * (1 - k * 0.6)); g.ell(9 + k * 2, -70 + k * 3, 1.1, 1.5, '#8ad4ff', 0.8 * (1 - k * 0.6)); for (const [y, x] of [[-14, 30], [-22, 32], [-46, 30]]) g.line([[x + k * 3, y], [x - 6 + k * 3, y]], '#ffffff', 0.7 * Math.sin(((k + y * 0.1 + 10) % 1) * Math.PI), 2); };

// ───── 砂ザメ: 砂の 海から とび出す サメ。きいろい 目と ぎざぎざの 歯（みぎむき）
const SK = M6(['#3e382e', '#5a5242', '#807660', '#a0967c', '#c4baa0', '#ece4d0'], '#26211a'), SKB = M6(['#a09070', '#c6b692', '#e8dcbc', '#f8f2de', '#ffffff', '#ffffff'], '#5a4e38'), SKF = M6(['#322c24', '#484036', '#645a4a', '#827866', '#a89e8a', '#d8d0bc'], '#1e1a14'), SAND = M6(['#7e5e34', '#a8824c', '#d2ac6c', '#e8ca90', '#f8e6ba', '#fffaea'], '#4e3a20');
const shark = (cv, S) => {
  const dn = S.down, q = S.sway * 0.03, R = at(-2 + S.hit * 7 - S.wind * 5 - S.hurt * 4, -32 - S.breath * 1.4 + S.wind * 5 - S.hit * 1 + S.hurt * 2 + dn * 13, -S.wind * 0.1 + S.hit * 0.16 + S.hurt * -0.1 + dn * 0.12 + q), B = (x, y) => R([x + 2, y + 32]), P = (l) => l.map((p) => { const q = B(...p); return [q[0], Math.min(-1.4, q[1])]; });
  // むこうの すな
  { const id = cv.part({ ol: 'line' }); cv.poly(shape([[-50, -4], [-40, -8.4], [-24, -10.4], [-6, -11], [14, -10.4], [32, -8.6], [42, -4.6], [30, -1], [-36, -1]], 4), SAND, { n: 'sphere', cy: 0.7 }); }
  // おびれ
  const w = S.sway * 2.6; cv.part({ ol: 'line' }); cv.poly(shape(P([[-30, -20], [-38, -27], [-46 + w, -35], [-46 + w, -26], [-42, -18], [-41 - w * 0.4, -8], [-36 - w * 0.4, -5], [-32, -12]]), 4), SKF, { n: 'sphere' }); for (const l of [[[-34, -20], [-44 + w, -31]], [[-34, -16], [-39, -8]]]) cv.crease(P(l), 0.4, -0.3, { parts: [cv.cur] });
  // せびれ
  { const id = cv.part({ ol: 'line' }); cv.poly(shape(P([[-17, -42], [-14, -52], [-9, -64], [-6.6, -58], [-3, -50], [3, -48], [-4, -42]]), 3), SKF, { n: 'sphere' }); for (const l of [[[-12, -46], [-9.4, -58]], [[-7, -46], [-7, -54]]]) cv.crease(P(l), 0.4, -0.26, { parts: [id] }); }
  // むこうの むなびれ
  cv.part({ ol: 'line' }); cv.poly(shape(P([[12, -32], [18, -22], [24, -17], [20, -28]]), 3), SKF, { n: 'sphere', bias: -0.1 });
  const op = 0.5 + S.open * 0.5 - S.wind * 0.1 - S.shut * 0;
  // 下あご・口の なか
  const J = at(...B(23, -36), R.rot + op * 0.34 - 0.1), jid = cv.part({ ol: 'line' }); cv.poly(shape(J.all([[-6, -4], [4, 1.4], [14, 1.8], [20.4, -1.6], [21, 1], [15, 6], [4, 8], [-6, 7]]), 4), SKB, { n: 'sphere' }); 
  cv.part({ ol: 'none', cast: false }); cv.poly([...P([[22, -43], [44, -42]]), ...J.all([[20, -1.4], [12, 1.6], [3, 1.2], [-3, -3]])], mouthIn, { n: [0, 0] }); cv.part({ ol: 'none', cast: false }); cv.poly(shape(J.all([[1, -0.4], [8, -2.4], [15, -1.6], [16, 1], [8, 2], [1, 1.6]]), 4), tongue, { n: 'sphere' });
  for (let i = 0; i < 6; i++) { const p = J([3 + i * 3.1, 1.6 - (i > 4 ? 1.4 : 0)]); fang(cv, p[0], p[1], 1.3, 3.4, -1); }
  // 体
  const top = [[-33, -13], [-31, -22], [-24, -32], [-14, -42], [-2, -49], [12, -54], [25, -55], [36, -52], [44, -47], [47.4, -43.4], [45, -41], [36, -41], [27, -40.6], [22, -37], [22, -31], [16, -29], [4, -29.4], [-8, -25], [-18, -17], [-26, -10]];
  const id = cv.part({ ol: 'line' }), c = B(4, -44); cv.poly(shape(P(top), 5), SK, { n: 'sphere', sph: [c[0], c[1], 46, 22] });
  cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape(P([[-30, -13], [-20, -24], [-8, -33], [6, -38], [18, -38.6], [26, -37], [24, -26], [4, -24], [-14, -12], [-26, -6]]), 4), SKB, { n: 'sphere' }); const bid = cv.cur;
  cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape(P([[26, -43.4], [36, -44], [46, -45], [48, -40], [34, -39], [26, -39]]), 3), SKB, { n: 'sphere' });
  for (const [x, y, r] of [[-20, -29, 1.8], [-12, -37, 2], [-3, -43, 1.5], [6, -48, 1.9], [-25, -22, 1.4], [14, -50, 1.3]]) { const p = B(x, y); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], r, r * 0.8, SKF, { rot: -0.5, bulge: 0.4 }); }
  for (const k of [0, 3.4, 6.8]) cv.crease(curve(P([[10.6 + k, -47 + k * 0.12], [8.8 + k, -42], [10.2 + k, -36.6]]), 5), 0.6, -0.5, { parts: [id, bid] });
  cv.crease(curve(P([[-26, -22], [-14, -35], [2, -43]]), 6), 0.4, 0.2, { parts: [id] }); { const p = B(40, -47); dot(cv, p[0], p[1], 1, 0.6, '#26211a', 0.3); }
  for (let i = 0; i < 6; i++) { const p = B(28 + i * 3, -41.4 - (i > 3 ? 0.3 : 0)); fang(cv, p[0], p[1], 1.4, 3.8, 1); }
  // 目
  { const p = B(26.4, -47.4); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, -1); else eye(cv, p[0], p[1], 6.4, 6.4, { side: -1, iris: ['#b88414', '#f4d23c', '#fff4a4'], pupil: 'slit', pr: 0.5, lid: 0.3, tilt: 0.34, ir: 0.86, shut: S.shut, bold: true, look: [0.3, 0], white: '#fff8d0' }); cv.part({ ol: 'soft' }); cv.poly(shape(P([[21, -49.6], [25, -52.6], [32, -50.4], [30, -48.8], [25, -50]]), 3), SKF, { n: 'sphere' }); }
  // むなびれ
  { const f = S.flap * 1.4, i = cv.part({ ol: 'line' }); cv.poly(shape(P([[2, -36], [10, -34], [6, -26 + f], [-2, -19 + f * 1.6], [-9, -17 + f * 2], [-5, -26 + f]]), 4), SKF, { n: 'sphere' }); for (const l of [[[4, -33], [-5, -20 + f * 1.6]], [[7, -32], [1, -22 + f]]]) cv.crease(P(l), 0.4, -0.28, { parts: [i] }); }
  // 手まえの すな・しぶき
  for (const [x, y, r, k] of [[-46, -9, 2, 0.6], [-22, -17, 2.4, 0], [-3, -18, 2.6, 0.35], [10, -13, 1.6, 0.7], [34, -14, 2.4, 0.2]]) { const u = S.idle ? Math.sin(((S.t + k) % 1) * Math.PI) * 3 : S.hit * 4; cv.part({ ol: 'line', cast: false }); cv.poly([[x - r, y - u], [x, y - u - r * 0.9], [x + r, y - u + 0.2], [x + 0.3, y - u + r * 0.8]], SAND, { n: 'bevel', bw: 0.9 }); }
  { const y = S.sway * 0.5, id2 = cv.part({ ol: 'line' }); cv.poly(shape([[-52, -3.4], [-45, -6.6 - y], [-38, -5.4], [-31, -8.4 + y], [-22, -5.8], [-10, -7.4 - y], [2, -5.4], [14, -7.6 + y], [26, -5.4], [36, -7 - y], [45, -3.4], [36, 0], [-42, 0]], 4), SAND, { n: 'sphere', cy: 0.8 }); for (const [a, b, h] of [[-40, -24, -2.6], [-12, 6, -3.2], [16, 32, -2.8]]) cv.crease(curve([[a, h], [(a + b) / 2, h - 1.2], [b, h]], 5), 0.5, -0.22, { parts: [id2] }); for (const [a, h] of [[-34, -4.4], [-16, -2], [8, -4], [24, -3.4], [-4, -4.6]]) dot(cv, a, h, 0.5, 0.4, '#9a7440'); }
};
const sandFx = (g, S) => { for (const [x, y, p] of [[-30, -14, 0], [-12, -12, 0.4], [20, -12, 0.7]]) { const k = (S.t + p) % 1; g.ell(x - k * 3, y - Math.sin(k * Math.PI) * 5, 0.9, 0.8, '#f4dca4', 0.9 * (1 - k)); } };

export const D1_BEAST2 = {
  kerberos: { size: [48, 44], u: 2, pad: [3, 2], kind: 'bite', paint: kero, over: keroFx },
  wind_weasel: { size: [48, 40], u: 2, pad: [5, 2], kind: 'swing', paint: weasel, over: windFx },
  toki_hare: { size: [40, 46], u: 2, pad: [3, 3], kind: 'dash', paint: hare, over: hurryFx },
  sand_shark: { size: [50, 38], u: 2, pad: [5, 2], kind: 'bite', paint: shark, over: sandFx },
};
