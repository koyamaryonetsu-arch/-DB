// 第139回 D1の 2回目: けもの（オオカミ 3ひき・ヤギ・ネズミ・ネコ・セイウチ）
import { M6, shape, at, curve, mirror, lock, eye, ink, dot, tufted, fang, claw, blush, ouch, mix } from './mon-fine-kit.js';
import { beastHead, stripe } from './mon-fine-rig.js';
import { eyeOf } from './mon-fine-rig2.js';
import { side, stand, furs, sprinkle, flame, embers, twinkle, starAt, mouth, gold, PINK, WHITE, GLOWY, ribbon } from './mon-fine-d1-kit.js';
import { rope } from './mon-fine-d1-wing.js';

// 毛の たばの しっぽ（ねもと → さき）。tip … さきの 色
function brush(cv, pts, r, m, o = {}) {
  const Q = curve(pts, 6), n = Q.length - 1, id = cv.part({ ol: 'line' });
  cv.poly(tufted(ribbon(Q, Q.map((_, i) => { const u = i / n; return r * (0.42 + 0.72 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1))) * (u > 0.8 ? 1 - (u - 0.8) * 4.4 : 1); })), o.amp ?? 1.8, o.gap || 4, 0.8), m, { n: 'sphere', cx: 0.82 });
  furs(cv, [id], (p) => p, Q.filter((_, i) => i % 3 === 1 && i < n - 1).map(([x, y], i) => [x - 2 + (i % 2) * 3, y, Math.atan2(Q[Math.min(n, i * 3 + 4)][1] - y, Q[Math.min(n, i * 3 + 4)][0] - x)]), { l: 4.6, d: -0.2 });
  if (o.tip) { const e = Q[Math.round(n * 0.84)]; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(Array.from({ length: 8 }, (_, i) => [e[0] + Math.cos(i * 0.785) * r * 1.5, e[1] + Math.sin(i * 0.785) * r * 1.5]), 3), 1.6, 3), o.tip, { n: 'sphere' }); }
  return { Q, id };
}
// ───── はぐれウルフ: むれから はぐれた 灰色の オオカミ。ぼさぼさの 毛、欠けた 耳、さびしそうな 大きな 目
const WG = M6(['#3c3c50', '#58586c', '#7a7a8c', '#9a9aac', '#c0c0d0', '#eeeef8'], '#22222e'), WGF = M6(['#2e2e40', '#444458', '#5e5e72', '#7a7a8e', '#9e9eb2', '#d0d0e0'], '#1a1a26'), WGL = M6(['#74748a', '#a0a0b4', '#c6c6d6', '#e0e0ec', '#f8f8ff', '#ffffff'], '#3c3c50');
const stray = side({
  c: [9, -31], leg: 'paw', m: WG, far: WGF, claw: WGL, sink: 11, fwd: 5, amp: (x, y, nx, ny) => (ny > 0.3 ? 2 : 1.1), gap: 4,
  body: [[-17, -36], [-15, -25], [-8, -18.6], [4, -17.4], [18, -19], [29, -20.6], [35, -28], [33, -37], [23, -42], [8, -41], [-6, -43], [-14, -42]],
  belly: [[[-12, -26], [0, -24], [14, -25], [25, -25], [24, -14], [-10, -12]], WGL],
  bulge: [[25, -30, 9.4, 10.4, 0.1], [-8, -31, 8.4, 10.6, 0.15]],
  legs: [{ h: [-1, -25], f: 1, F: true, r: [6, 4, 3.5], pw: 4.8 }, { h: [28, -26], f: 32, r: [7.4, 4.1, 3.5], pw: 4.8 }, { h: [-9, -25], f: -10, F: true, near: true, r: [6.4, 4.3, 3.7], pw: 5.2 }, { h: [25, -27], f: 21, near: true, r: [8.4, 4.4, 3.7], pw: 5.2 }],
  tail(cv, B, S) { const w = S.sway * 2; brush(cv, [[32, -33], [38, -33], [41 + w * 0.5, -39], [43 + w, -48 + S.down * 8]].map(B), 5, WG, { tip: WGL }); },
  skin(cv, B, S, all) { furs(cv, all, B, sprinkle(-10, -39, 30, -25, 8, 5, 3), { a: 0.5, l: 3, d: -0.2 }); },
  neck: { from: [-6, -31], mid: [-12, -38], to: [6, 4], r: [11, 11, 10], m: WG, amp: 2.4, gap: 4.4 },
  head: {
    x: -21, y: -43, s: 1.06, rot: -0.12,
    paint(cv, T, S) {
      beastHead(cv, T, S, { m: WG, far: WGF, muz: WGL, jaw: WGL, snout: 10, cheek: 3.4, ruff: WG, ruffAmp: 2.8, ear: { h: 14, w: 5.4, in: M6(['#6a4a5c', '#8c6678', '#b48c9c', '#d4b0bc', '#f0d6dc', '#ffffff']) }, iris: ['#b8801c', '#f4c040', '#ffe89a'], pupil: 'round', pr: 0.56, lid: 0.14, tilt: -0.04, ew: 8, eh: 8.6, whisker: '#e8e8f4', marks(c, t, id) { stripe(c, id, t.all([[-7.4, -5], [-4, -10], [-1, -12]]), 1, WGL); c.crease(t.all([[3.6, -7], [0.8, 3.4]]), 0.5, 0.34, { parts: [id] }); c.crease(t.all([[4.4, -7], [1.6, 3.4]]), 0.4, -0.3, { parts: [id] }); furs(c, [id], t, [[6, 1], [8, 4], [5, 6], [8, -3]], { a: 0.5, l: 3 }); } });
      // さびしい まゆ・欠けた 耳
      cv.part({ ol: 'none', cast: false }); const b = T.all(S.wind || S.hit ? [[-8.4, -6], [-4, -8.6], [0.6, -9]] : [[-8.6, -9], [-4.4, -9.4], [0.4, -7.4]]); cv.stroke(b, [0.7, 1.2, 0.6], WGF);
      if (S.hurt === 0 && S.open < 0.1) fang(cv, ...T([-9, 4]), 0.9, 2.4);
    },
    post(cv, T, S) { for (const [x, y, a, b] of [[-2, -11, -5, -15], [0.6, -11.4, -0.6, -16.4]]) lock(cv, T([x, y]), T([mix(x, a, 0.5) + 0.6, mix(y, b, 0.6)]), T([a + S.sway * 0.4, b]), 1.7, WG, { ol: 'line', tip: 0.2, cast: false }); },
  },
});
const breathFx = (g, S) => { const k = S.t; if (!S.down) g.ell(-44 - k * 5, -34 - k * 3, 1.4 + k * 2, 1 + k * 1.3, '#ffffff', 0.4 * Math.sin(k * Math.PI), true); };

// ───── 星くずウルフ: 流れ星の 光を あびた 銀の オオカミ。むねの 毛が ゆたかで、青い 目、しっぽが 星の 尾を 引く
const SV = M6(['#4a4e68', '#6c7088', '#9296ac', '#b2b6ca', '#d8dcea', '#ffffff'], '#2a2e44'), SVF = M6(['#383c54', '#525670', '#70748c', '#8c90a8', '#b2b6ca', '#e8ecf8'], '#20243a'), SVL = M6(['#8c96c4', '#b8c2e4', '#dce4f8', '#f4f8ff', '#ffffff', '#ffffff'], '#4a5484'), SVN = M6(['#2a3674', '#3c4c98', '#5468bc', '#748ade', '#a4b8fa', '#e0eaff'], '#161e48');
const silver2 = side({
  c: [10, -32], leg: 'paw', m: SV, far: SVF, claw: SVN, paw: SVL, sink: 12, fwd: 6, amp: (x, y, nx, ny) => (ny > 0.3 ? 2.4 : 0.8), gap: 4.4,
  body: [[-13, -38], [-13, -26], [-6, -20], [6, -20], [18, -22.6], [28, -23], [34, -30], [32, -38.6], [23, -42], [10, -41], [-2, -44], [-10, -44]],
  bulge: [[25, -32, 8.6, 10.4, 0.1]],
  legs: [{ h: [-1, -27], f: 3, F: true, r: [5.4, 3.4, 2.9], pw: 4.4 }, { h: [28, -28], f: 34, r: [6.6, 3.5, 2.9], pw: 4.4 }, { h: [-7, -27], f: -8, F: true, near: true, r: [5.8, 3.6, 3], pw: 4.8 }, { h: [25, -29], f: 22, near: true, r: [8, 3.8, 3], pw: 4.8 }],
  tail(cv, B, S) { const w = S.sway * 2.4, t = brush(cv, [[31, -36], [37, -40], [41 + w * 0.5, -49], [36 + w, -59 + S.down * 14]].map(B), 6.6, SV, { tip: SVN, amp: 2.4 }); starAt(cv, t.Q[10], 2.4, { m: GLOWY, q: 0.34 }); starAt(cv, t.Q[15], 1.7, { m: GLOWY, q: 0.34 }); },
  skin(cv, B, S, all) { furs(cv, all, B, sprinkle(-4, -40, 30, -28, 8, 5, 8), { a: 0.4, l: 3.4, d: -0.18 }); cv.part({ ol: 'none', clip: all, cast: false }); cv.poly(tufted(shape([[-4, -46], [10, -43], [24, -44], [34, -40], [30, -36], [16, -37.6], [2, -38.6]].map(B), 4), 1.8, 3.6), SVL, { n: 'sphere' }); for (const [x, y, r, p] of [[4, -41, 2, 0], [14, -40.6, 2.4, 0.3], [24, -40, 2, 0.6], [20, -31, 1.6, 0.8], [9, -31, 1.8, 0.45], [28, -30, 1.5, 0.15]]) starAt(cv, B([x, y]), r * (1 + 0.2 * Math.sin((S.t + p) * 6.283)), { m: GLOWY, q: 0.34 }); },
  neck: { from: [-3, -32], mid: [-9, -40], to: [6, 4], r: [10, 11, 9], m: SVL, amp: 3.2, gap: 4.6 },
  head: { x: -19, y: -48, s: 1, rot: 0.06, paint(cv, T, S) { beastHead(cv, T, S, { m: SV, far: SVF, muz: SVL, jaw: SVL, snout: 9.4, cheek: 3.4, ruff: SVL, ruffAmp: 3.4, ear: { h: 11.4, w: 5, in: SVN, tip: SVN }, iris: ['#2c4cc0', '#6a90ff', '#d0e4ff'], pupil: 'round', pr: 0.46, lid: 0.24, tilt: 0.2, ew: 7, eh: 7, brow: SVN, marks(c, t, id) { stripe(c, id, t.all([[-9, -4.6], [-5, -8.6], [-1, -12]]), 1.3, SVN); stripe(c, id, t.all([[0, 3], [4, 4.6], [8, 4]]), 0.9, SVN); } }); } },
});
const meteorFx = (g, S) => { twinkle([[-38, -56, 2.4, 0], [0, -64, 2, 0.35], [28, -62, 3, 0.6], [-28, -12, 2.2, 0.8], [14, -10, 1.8, 0.2], [40, -24, 1.7, 0.5]], '#f0f4ff')(g, S); const k = S.t; g.line([[36 + k * 4, -62 - k * 3], [42 + k * 6, -58 - k * 3]], '#cfe0ff', 0.7 * Math.sin(k * Math.PI), 2); };

// ───── 火の粉オオカミ: こげ茶の あらい 毛。たてがみと しっぽの 毛先が 火の 色に もえる
const EW = M6(['#28161a', '#3e2426', '#583636', '#744a48', '#9a6c64', '#d0a898'], '#180c0e'), EWF = M6(['#1e1014', '#2e1a1e', '#42282a', '#5a3a3a', '#7a5450', '#b08c82'], '#12080a'), EWL = M6(['#5a3430', '#7c4e44', '#a0705c', '#c0947c', '#deb8a0', '#fff0e0'], '#30181a'), EMB = [M6(['#8c1c14', '#b42c18', '#dc4420', '#f4642c', '#ff9458', '#ffd0a0'], '#4a0e0c'), M6(['#d0481a', '#ec6820', '#ff8c30', '#ffb050', '#ffd48c', '#fff4d0'], '#7a2410'), M6(['#f0a028', '#ffc440', '#ffe06c', '#fff09c', '#fffbd8', '#ffffff'], '#a85c14')];
const blaze = (cv, p, a, L, r, k) => { [[1, 0], [0.74, 1], [0.5, 2]].forEach(([q, i]) => lock(cv, p, [p[0] + Math.cos(a - 0.2) * L * q * 0.55, p[1] + Math.sin(a - 0.2) * L * q * 0.55], [p[0] + Math.cos(a + k * 0.1) * L * q, p[1] + Math.sin(a + k * 0.1) * L * q], r * (0.5 + q * 0.5), EMB[i], { ol: i ? 'none' : 'line', root: false, tip: 0.1, ease: 1.2, cast: false })); };
const emberWolf = side({
  c: [6, -41], leg: 'paw', m: EW, far: EWF, claw: EMB[2], sink: 17, fwd: 7, amp: (x, y, nx, ny) => (ny > 0.4 ? 2.6 : 1), gap: 4.6,
  body: [[-32, -46], [-30, -34], [-21, -26], [-8, -25], [10, -29], [24, -31], [36, -31], [43, -40], [40, -50], [28, -54.6], [10, -53], [-6, -54], [-20, -58], [-29, -54]],
  belly: [[[-26, -32], [-10, -30], [8, -33], [24, -35], [22, -22], [-24, -20]], EWL],
  bulge: [[32, -42, 11.4, 13.4, 0.1], [-19, -42, 10.4, 14.4, 0.15]],
  legs: [{ h: [-13, -34], f: -10, F: true, r: [7.4, 4.4, 3.7], pw: 5.6 }, { h: [33, -36], f: 38, r: [9.4, 4.6, 3.7], pw: 5.6 }, { h: [-22, -34], f: -25, F: true, near: true, r: [8, 4.7, 3.9], pw: 6.2 }, { h: [31, -37], f: 26, near: true, r: [10.6, 4.9, 3.9], pw: 6.2 }],
  legX(cv, l, S, o) { for (const [x, a, L] of [[4, -0.5, 7], [4.6, 0.1, 6], [3.6, -1.1, 6]]) lock(cv, [l.ank[0] + x * 0.4, l.ank[1] - 1], [l.ank[0] + x * 0.7 + Math.cos(a) * L * 0.5, l.ank[1] - 2 + Math.sin(a) * L * 0.5], [l.ank[0] + x * 0.4 + Math.cos(a) * L, l.ank[1] - 1 + Math.sin(a) * L], 1.8, EMB[o.near ? 1 : 0], { ol: 'line', tip: 0.2, root: false, cast: false }); },
  back(cv, B, S) { const k = S.sway; for (const [x, y, a, L, r] of [[16, -50, -0.62, 13, 3.6], [11, -50.4, -0.86, 17, 4], [5, -51, -0.8, 20, 4.4], [0, -51, -1.06, 22, 4.6], [-6, -52, -0.92, 22, 4.8], [-11, -53, -1.16, 25, 5], [-17, -54, -1.0, 22, 5], [-20, -56, -1.3, 22, 5]]) blaze(cv, B([x, y]), a - S.hit * 0.1 + S.down * 0.3, L * (1 + S.hit * 0.2), r, k); },
  tail(cv, B, S) { const w = S.sway * 2.2, t = brush(cv, [[39, -44], [47, -44], [53 + w * 0.5, -53], [58 + w, -65 + S.down * 16]].map(B), 7, EW, { tip: EMB[0], amp: 2.6 }); const e = t.Q[t.Q.length - 5]; for (const [d, L] of [[-0.3, 9], [0.24, 8], [0, 12]]) blaze(cv, e, -1.1 + d, L, 3, S.sway2); },
  skin(cv, B, S, all) { furs(cv, all, B, sprinkle(-26, -52, 38, -34, 8, 5.4, 5), { a: 0.5, l: 4, d: -0.24 }); for (const [x, y] of [[-4, -46], [8, -44], [20, -47], [30, -44], [14, -38], [-14, -38]]) dot(cv, ...B([x, y]), 0.8, 0.6, '#ff9a3a'); },
  neck: { from: [-20, -44], mid: [-30, -50], to: [6, 3], r: [14, 12, 10], amp: 3, gap: 5, over(cv, B, S) { for (const [x, y, a, L] of [[-22, -60, -1.1, 15], [-26, -56, -0.7, 12]]) blaze(cv, B([x, y]), a, L, 4.4, S.sway); } },
  head: { x: -40, y: -52, s: 1.04, rot: -0.04, paint(cv, T, S) { beastHead(cv, T, S, { m: EW, far: EWF, muz: EWL, jaw: EWL, snout: 9.6, cheek: 3.6, open: 0.22, ear: { h: 11, w: 5.4, in: EMB[1], tip: EMB[0] }, iris: ['#e88a1c', '#ffd850', '#fffbd0'], pupil: 'slit', lid: 0.36, tilt: 0.3, ew: 6.6, eh: 5.6, brow: EWF, line: '#180c0e', white: '#fff0c0', marks(c, t, id) { stripe(c, id, t.all([[-9, -4.4], [-5, -8.4], [0, -12]]), 1.4, EMB[0]); for (const l of [[[1, 2], [5, 3.6], [9, 2.4]], [[0, 5], [4, 7], [8, 6.6]]]) stripe(c, id, t.all(l), 1, EMB[1]); furs(c, [id], t, [[6, -2], [8, 4], [4, 8]], { a: 0.5, l: 3 }); } }); } },
});
const sparkFx = (g, S) => { embers([[-36, -70, 2, 0], [-4, -74, 2.2, 0.3], [24, -62, 1.8, 0.6], [50, -70, 1.8, 0.8], [8, -64, 1.4, 0.5]])(g, S); if (S.hit) for (let i = 0; i < 9; i++) { g.ell(-60 - i * 0.3, -46 + i * 2.6, 2 + i * 0.5, 1.6 + i * 0.4, i % 2 ? '#ff8a3a' : '#ffd878', 0.45 * S.hit, true); if (i % 3 === 0) g.star(-58 - (i % 2) * 5, -44 + i * 3, 1.8, '#ffe28a'); } };

// ───── つりばしヤギ: つのの 先に 金の かね。岩の てっぺんで すまし顔
const GO = M6(['#80766a', '#aca08c', '#d0c6b4', '#e8e0d0', '#faf5ea', '#ffffff'], '#50483c', [-0.44, -0.1, 0.24, 0.62, 0.94]), GOL = M6(['#5a4c3e', '#7c6a58', '#a08c76', '#c0ae98', '#e0d2be', '#ffffff'], '#30261e'), GH = M6(['#4a3424', '#6a4c34', '#8e6a4a', '#b08a66', '#d4b28e', '#fae8cc'], '#2a1c14'), ROCKB = M6(['#302820', '#463a2e', '#5e5040', '#78684f', '#9c8a6c', '#d8c8a8'], '#221a14', [-0.36, 0, 0.34, 0.66, 0.92]);
const goat = (cv, S) => {
  const up = -S.breath * 0.7 + S.wind * 3 - S.hit * 5 + S.hurt * 2 + S.down * 7, lx = S.hurt * 3 - S.hit * 5 + S.wind * 2, B = ([x, y]) => [x + lx * Math.min(1, (-y - 24) / 20), y + up * Math.min(1, Math.max(0, (-y - 26) / 12))];
  // 岩
  { const id = cv.part({ ol: 'line' }); cv.poly([[-45, 0], [-42, -8], [-35, -12], [-31, -20], [-21, -24], [-8, -26], [6, -25], [20, -26], [30, -23], [35, -15], [41, -10], [45, 0]], ROCKB, { n: 'bevel', bw: 5, bs: 0.7, tilt: [-0.05, -0.1] }); for (const l of [[[-31, -20], [-24, -12], [-27, -4]], [[-8, -26], [-10, -16], [-3, -9], [-6, -1]], [[20, -26], [17, -16], [23, -8]], [[-42, -8], [-34, -4]], [[35, -15], [29, -9], [31, -3]]]) { cv.crease(l, 0.5, -0.42, { parts: [id] }); cv.crease(l.map(([x, y]) => [x + 0.9, y + 0.5]), 0.4, 0.26, { parts: [id] }); } for (const [x, y] of [[-36, -12], [32, -18], [2, -25]]) for (const k of [-1.6, 0, 1.6]) lock(cv, [x + k, y], [x + k * 1.6, y - 2.6], [x + k * 2.4 + S.sway * 0.3, y - 4.4 + Math.abs(k)], 0.9, M6(['#2c5a24', '#417a30', '#5c9a40', '#80b858', '#accf80', '#e4f6c0'], '#1a3818'), { ol: 'line', tip: 0.3, cast: false }); }
  const leg = (x, f, near) => { const h = B([x, -36]), t = S.hit && f < -10 ? [f - 5, -29] : [f, -25], id = cv.part({ ol: 'line' }); cv.stroke([h, [mix(h[0], t[0], 0.5) + 0.6, mix(h[1], t[1], 0.5)], [t[0], t[1] - 2.6]], [3.8, 2.8, 2.6], near ? GO : GOL); cv.part({ ol: 'line' }); cv.poly([[t[0] - 2.8, t[1] - 3], [t[0] + 2.8, t[1] - 3], [t[0] + 3.2, t[1] + 0.4], [t[0] - 3.8, t[1] + 0.4]], GH, { cy: 0.5 }); };
  leg(-10, -8, false); leg(26, 27, false);
  { const p = B([35, -60]); for (const [a, L] of [[-0.7, 8], [0.1, 7], [-0.3, 9]]) lock(cv, p, [p[0] + Math.cos(a) * L * 0.6, p[1] + Math.sin(a) * L * 0.6 - 1], [p[0] + Math.cos(a + S.sway * 0.1) * L, p[1] + Math.sin(a + S.sway * 0.1) * L], 3, GO, { ol: 'line', tip: 0.3, root: false }); }
  leg(-18, -20, true); leg(16, 13, true);
  // 毛（長く たれる）
  { const id = cv.part({ ol: 'line' }), c = B([4, -54]); cv.poly(tufted(shape([[-26, -52], [-22, -40], [-12, -34], [2, -32.6], [16, -33.6], [28, -38], [35, -48], [35, -60], [26, -67], [12, -69], [-4, -68.6], [-18, -68], [-26, -62]].map(B), 6), (x, y, nx, ny) => (ny > 0.2 ? 3 : 1), 4.4, 0.4), GO, { n: 'sphere', sph: [c[0], c[1], 33, 20] }); furs(cv, [id], B, sprinkle(-16, -64, 32, -40, 7.6, 6, 7), { a: 1.3, l: 4.4, d: -0.24, r: 0.4 }); cv.crease(curve([B([-14, -66]), B([6, -66.6]), B([28, -64])], 6), 0.7, 0.2, { parts: [id] }); }
  // 頭
  const H = at(...B([-30, -65]), S.wind * -0.16 + S.hit * 0.12 + S.hurt * -0.1 + S.sway * 0.02 + S.down * -0.1, 1);
  const hornG = (d) => { const P = curve(H.all([[d * 2.4, -9.6], [d * 6, -17], [d * 13.6, -19.6], [d * 19, -13], [d * 17.4, -5.4]]), 7), n = P.length - 1, id = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 4.6 - (i / n) * 2.6), GH); for (let i = 2; i < n; i += 2) { const a = P[i], b = P[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = 4.6 - (i / n) * 2.6, nx = -(b[1] - a[1]) / L * r, ny = (b[0] - a[0]) / L * r; cv.crease([[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny]], 0.4, -0.32, { parts: [id] }); }
    const e = P[n], w = S.sway * 0.24 * d + S.hit * 0.5, T = at(e[0], e[1] + 1, w); cv.part({ ol: 'line' }); cv.stroke([e, T([0, 2.4])], 0.7, gold); dot(cv, ...T([0, 9.6]), 1.4, 1.4, '#8a5a14'); const b2 = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-1.6, 2], [1.6, 2], [3.2, 5], [4.4, 8.6], [0, 9.4], [-4.4, 8.6], [-3.2, 5]]), 3), gold, { n: 'sphere' }); cv.crease(curve(T.all([[-3.8, 7], [0, 7.8], [3.8, 7]]), 4), 0.4, -0.34, { parts: [b2] }); };
  hornG(1);
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.2 + S.hurt * 2, i = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[d * 7, -5], [d * 12, -5.6 + e], [d * 16, -2 + e], [d * 12, 0 + e], [d * 7, -1]]), 3), GO, { n: 'sphere' }); cv.part({ ol: 'none', clip: i, cast: false }); cv.poly(shape(H.all([[d * 9, -4], [d * 12, -4.2 + e], [d * 14.4, -2 + e], [d * 11, -1.2 + e]]), 3), PINK, { n: [0.1, 0.1] }); }
  // ひげ
  for (const [x, L] of [[-2.4, 8], [2, 8], [-0.2, 12]]) lock(cv, H([x * 0.6, 10]), H([x, 14]), H([x * 0.6 + S.sway * 1.4, 10 + L]), 2, WHITE, { ol: 'line', tip: 0.2 });
  const h = cv.part({ ol: 'line' }), hc = H([-1, -2]); cv.poly(shape(H.all(mirror([[0, -11.4], [6.4, -10.4], [9.8, -5], [9, 1], [6.6, 7], [4.4, 10.6], [0, 11.6]])), 4), GO, { n: 'sphere', sph: [hc[0], hc[1], 12.4, 13] });
  cv.part({ ol: 'none', clip: h, cast: false }); { const p = H([0, 8]); cv.ell(p[0], p[1], 6.6, 5, M6(['#c08070', '#dca090', '#f6c2b4', '#ffdcd0', '#fff0ea', '#ffffff'])); } for (const d of [-1, 1]) dot(cv, ...H([d * 1.8, 6.6]), 0.8, 0.6, '#a8584c', d * 0.5);
  for (const [x, a] of [[-3, -5], [0, 0], [3, 5]]) lock(cv, H([x * 0.6, -11]), H([x, -8]), H([a * 0.8, -4.4 - Math.abs(x) * 0.4]), 2, WHITE, { ol: 'soft', tip: 0.3 });
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 5, -1.4]), 5.4, 5.2, d, { iris: ['#8a5a1c', '#d8a048', '#ffe8a0'], pupil: 'bar', pr: 0.42, lid: 0.42, tilt: -0.06, rim: '#3a2a20' }); blush(cv, ...H([d * 6.4, 3.6]), 2, 1.2, '#ff9a8a', 0.5); }
  mouth(cv, S, H([0, 9]), 2.2, { col: '#8a4a40' });
  hornG(-1);
};
const bellFx = (g, S) => { const k = S.t; if (S.hit) for (const x of [-48, -14]) for (const r of [6, 9]) g.line(Array.from({ length: 7 }, (_, i) => [x + Math.cos(-0.9 + i * 0.3) * r * (x < -20 ? -1 : 1), -62 + Math.sin(-0.9 + i * 0.3) * r]), '#fff0a8', S.hit * 0.9, 2); g.star(-47, -64, 1.4 + 1.4 * Math.sin(k * Math.PI), '#fff4c0'); };

// ───── ひのこネズミ: しっぽの 先に 火。まるい 大きな 耳の すばしこい いたずらっ子
const HZ = M6(['#7a2e14', '#a8461e', '#d8662e', '#f08848', '#ffb884', '#ffe8d0'], '#441a0c'), HZB = M6(['#c89a70', '#e4bc92', '#fce0bc', '#fff2dc', '#ffffff', '#ffffff'], '#7a5236'), HZE = M6(['#c05a84', '#e07ca0', '#ff9ac0', '#ffbcd6', '#ffe0ec', '#ffffff'], '#7a2c50');
const spark = (cv, S) => {
  const U = stand(S, 48, { fwd: -6, back: -2, sq: 0.24, b: 1.1 }), w = S.sway * 1.6;
  const P = [U(-12, -13), U(-22, -15), U(-28 + w * 0.4, -23), U(-26.4 + w, -33)]; rope(cv, P, [2.6, 2.2, 1.9, 1.6], HZ); flame(cv, [P[3][0], P[3][1] + 1], -1.57 + S.sway * 0.1, 18 * (1 + S.hit * 0.3 - S.down * 0.4), 11, S.sway2);
  for (const d of [-1, 1]) { const x = d < 0 ? -8 : 11, f = x + d * S.down * 3 + (S.hit ? d * 2 : 0), id = cv.part({ ol: 'line' }); cv.poly(shape([[f - 5.4, -1.4], [f - 4, -5], [f + 1, -5.8], [f + 6, -4], [f + 7.4, -1.6], [f + 5, 0], [f - 4, 0]], 4), HZ, { n: 'sphere' }); for (const k of [3, 5.2]) cv.crease([[f + k, -3.6], [f + k + 0.6, -0.6]], 0.34, -0.4, { parts: [id] }); }
  const id = cv.part({ ol: 'line' }), c = U(-1, -15); cv.poly(tufted(shape([[-16, -14], [-14, -22], [-6, -27], [6, -27], [14, -21], [15.6, -12], [10, -5], [0, -3.4], [-11, -5]].map((p) => U(...p)), 5), (x, y, nx) => (Math.abs(nx) > 0.5 ? 1 : 0.2), 3), HZ, { n: 'sphere', sph: [c[0], c[1], 18, 14] });
  cv.part({ ol: 'none', clip: id, cast: false }); { const p = U(4.4, -12.6); cv.ell(p[0], p[1], 8.4, 7, HZB); } furs(cv, [id, cv.cur], (p) => U(...p), [[-11, -14], [-9, -10], [-12, -18], [2, -12], [6, -11], [4, -8]], { a: 1.5, l: 2.2 });
  for (const [x, hx, hy] of [[-3, -1 + S.hit * 2, -17 - S.hit * 3], [12, 14 + S.hit * 6, -18 - S.hit * 6]]) { const a = U(x, -21), h = U(hx, hy + S.wind * 1.4); cv.part({ ol: 'line' }); cv.stroke([a, h], [3, 2.4], HZ); for (const k of [-1, 0, 1]) lock(cv, h, [h[0] + k, h[1] + 1.2], [h[0] + k * 1.5, h[1] + 2.2], 0.9, HZB, { ol: 'line', root: false, tip: 0.4 }); }
  const H = at(...U(8, -30), S.sway * 0.03 + S.hurt * -0.1 + S.hit * 0.06, 1);
  for (const [x, y] of [[-12.4, -12], [12.6, -12]]) { const e = (x < 0 ? S.ear : S.ear2) * 0.08 * Math.sign(x), T = at(...H([x * 0.7, y * 0.5]), e + S.hurt * 0.3 * Math.sign(x) + S.down * 0.4 * Math.sign(x)), p = T([x * 0.36, y * 0.62]); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 9.2, 9.2, HZ); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0] + 0.3, p[1] + 0.8, 6.6, 6.8, HZE, { bulge: -0.5 }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(tufted(shape(H.all(mirror([[0, -11], [8, -10.4], [14, -5.4], [15.4, 1], [12, 7], [5, 9.8], [0, 10]])), 5), (x, y, nx) => (Math.abs(nx) > 0.7 && y > hc[1] ? 1.2 : 0.1), 3), HZ, { n: 'sphere', sph: [hc[0], hc[1], 17, 12.6] });
  cv.part({ ol: 'none', clip: h, cast: false }); cv.poly(shape(H.all(mirror([[0, 1.6], [4, 2.4], [6.8, 6], [4.4, 9.4], [0, 10]])), 4), HZB, { n: 'sphere' });
  for (const [x, r] of [[-1.6, -0.4], [1.8, 0.4], [0.2, 0]]) lock(cv, H([x, -10]), H([x * 1.4, -13]), H([x * 2 + 1, -15.4 - (r ? 0 : 1.6)]), 1.6, HZ, { ol: 'line', tip: 0.2, cast: false });
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 5.8, -1.4]), 6, 7.4, d, { iris: ['#40160e', '#b0481c', '#ffb060'], pr: 0.5, lid: 0.03 + (S.wind || S.hit ? 0.1 : 0), tilt: S.wind || S.hit ? 0.2 : 0, pupil: 'round' }); blush(cv, ...H([d * 10.4, 4]), 2.4, 1.4, '#ff3c3c', 0.6); for (const k of [0, 1]) ink(cv, curve([H([d * 5, 4.4 + k]), H([d * 11, 4 + k * 2]), H([d * 17, 2.4 + k * 3.6])], 4), '#5a2010', 1); }
  mouth(cv, S, H([0, 6]), 2.4, { cat: true, col: '#6a2414' }); if (S.open <= 0.25) { cv.part({ ol: 'soft', cast: false }); cv.poly(H.all([[-1.3, 7], [1.3, 7], [1, 9], [-1, 9]]), WHITE, { n: [-0.2, -0.3] }); }
  cv.part({ ol: 'line', cast: false }); cv.ell(...H([0, 3]), 1.9, 1.5, PINK);
};
const zipFx = embers([[-16, -46, 2, 0], [-22, -42, 1.7, 0.4], [-32, -46, 1.6, 0.7], [-30, -52, 1.4, 0.2]]);

// ───── やねのつきみネコ: 屋根の 上で 月を ながめる 夜色の ネコ
const NC = M6(['#1e1e3a', '#2e2e52', '#44446e', '#5c5c8c', '#8484b4', '#c4c4ec'], '#121226'), NCL = M6(['#4c4c80', '#6666a0', '#8686be', '#a8a8da', '#cecef4', '#ffffff'], '#28284e'), TILE = M6(['#4a2018', '#6a3226', '#8c4838', '#ac6450', '#d08c76', '#ffd8c4'], '#2c120e'), MOON = M6(['#c8902c', '#ecb840', '#ffdc68', '#ffee9c', '#fffbd8', '#ffffff'], '#6a4a1c');
const roofCat = (cv, S) => {
  const Y = 19, up = -S.breath * 0.7 + S.wind * 3.4 - S.hit * 4 + S.hurt * 2 + S.down * 9, lx = S.hurt * 3 - S.hit * 5 + S.wind * 1.4, U = (x, y) => { const k = Math.min(1, Math.max(0, (-y - Y) / 16)); return [x + lx * k, y + up * k]; };
  // 月（うすい 光は under/over で）
  { const x = 30, y = -68.6; cv.part({ ol: 'line', cast: false }); cv.ell(x, y, 8.6, 8.6, M6(['#1c1c3c', '#262650', '#323264', '#40407a', '#565694', '#8484bc'], '#101024')); const id = cv.cur; cv.part({ ol: 'none', clip: id, cast: false }); const n = 14, A = [], Bq = []; for (let i = 0; i <= n; i++) { const a = -1.3 + (i / n) * 3.1; A.push([x + Math.cos(a) * 8.8, y + Math.sin(a) * 8.8]); Bq.unshift([x - 2.6 + Math.cos(a) * 8.4, y - 1.4 + Math.sin(a) * 8.2]); } cv.poly([...A, ...Bq], MOON, { n: [-0.2, -0.3] }); }
  // 屋根がわら
  { const id = cv.part({ ol: 'line' }); cv.poly([[-45, 0], [-45, -12], [-26, -17], [0, -20.4], [26, -17], [45, -12], [45, 0]], TILE, { n: [0, -0.1] });
    const rows = [[-13.4, 7, 0], [-6.4, 7, 4.4]]; for (const [y, h, o] of rows) for (let x = -44 + o - 8.8; x < 46; x += 8.8) { const k = 1 - Math.abs(x + 4.4) / 60, yy = y - (y < -10 ? 5.4 * k - 1.4 : 2.4 * k); cv.part({ ol: 'soft', clip: null, cast: true }); const l = Math.max(-45, x), r = Math.min(45, x + 8.8); if (r - l < 2) continue; cv.poly(shape([[l, yy], [r, yy], [r, yy + h * 0.6], [(l + r) / 2, yy + h], [l, yy + h * 0.6]], 3), TILE, { n: 'sphere', cx: 0.7 }); }
    cv.part({ ol: 'line' }); cv.poly([[-45, 0], [-45, -3.4], [45, -3.4], [45, 0]], TILE, { n: [0.1, 0.3] }); for (let x = -40; x < 44; x += 10) { cv.part({ ol: 'soft', cast: false }); cv.ell(x + 1, -2, 1.8, 1.6, TILE); } }
  // しっぽ
  { const w = S.sway * 2.4, P = [U(12, -24), U(22, -25), U(29 + w * 0.4, -35), U(28 + w * 0.7, -46 + S.down * 8), U(22 + w, -54 + S.down * 18)]; rope(cv, P, [4.6, 4.2, 3.8, 3.4, 2.8], NC); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.ell(P[4][0], P[4][1], 5, 5, NCL); }
  // からだ
  const id = cv.part({ ol: 'line' }), c = U(-1, -30); cv.poly(tufted(shape([[-14, -38], [-17, -29], [-16, -21], [-8, -18.4], [4, -18.4], [14, -19.4], [19, -26], [17, -35], [9, -41], [-4, -43]].map((p) => U(...p)), 5), (x, y, nx) => (Math.abs(nx) > 0.6 ? 0.9 : 0.1), 3.4), NC, { n: 'sphere', sph: [c[0], c[1], 20, 14] }); { const p = U(11, -26); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], 8.6, 8, NC, { bulge: 0.75 }); } furs(cv, [id, cv.cur], (p) => U(...p), [[8, -34], [13, -30], [3, -37], [15, -25], [9, -26]], { a: 0.9, l: 3 });
  cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape([[-12, -42], [-2, -42], [0, -34], [-5, -26], [-11, -30]].map((p) => U(...p)), 4), 1.2, 3), NCL, { n: 'sphere' });
  for (const [x, k] of [[-8, -1], [2, 1]]) { const a = U(x, -32), f = [x + (k < 0 ? -S.hit * 9 : 0), -19 - (k < 0 ? S.hit * 7 : 0)]; cv.part({ ol: 'soft', root: true }); cv.stroke([a, f], [4.4, 3.4], NC); const i = cv.part({ ol: 'line' }); cv.poly(shape([[f[0] - 5, f[1] + 0.4], [f[0] - 4, f[1] - 3.4], [f[0] + 0.6, f[1] - 4.2], [f[0] + 4, f[1] - 2.6], [f[0] + 4, f[1] + 0.6]], 3), NCL, { n: 'sphere' }); for (const z of [-2.2, 0.4]) cv.crease([[f[0] + z, f[1] - 2], [f[0] + z, f[1] + 0.4]], 0.34, -0.42, { parts: [i] }); }
  // すず
  // 頭
  const H = at(...U(-7, -51.4), S.sway * 0.03 + S.hurt * 0.1 + S.down * 0.1, 1);
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) + S.hurt * 3 + S.down * 3, i = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[d * 3.4, -8.6], [d * 8, -13], [d * (12.6 + e * 0.4), -17 + e], [d * 13.4, -9], [d * 12, -3]]), 2), NC, { n: 'sphere' }); cv.part({ ol: 'soft', clip: i, cast: false }); cv.poly(shape(H.all([[d * 6.6, -9.4], [d * 9.4, -12], [d * (11.8 + e * 0.4), -14.4 + e], [d * 12, -8.6]]), 2), PINK, { n: [0.1, 0.1] }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(tufted(shape(H.all(mirror([[0, -10.6], [7, -10], [12.8, -4.6], [13.4, 1.6], [9.6, 7.6], [4, 9.8], [0, 10]])), 5), (x, y, nx) => (Math.abs(nx) > 0.7 && y > hc[1] ? 1.7 : 0.1), 3), NC, { n: 'sphere', sph: [hc[0], hc[1], 15, 12.6] }); furs(cv, [h], H, [[-2, -9], [0, -9.6], [2, -9]], { a: 1.57, l: 3, d: -0.3 });
  cv.part({ ol: 'none', clip: h, cast: false }); cv.poly(shape(H.all(mirror([[0, 2.4], [3.6, 2.6], [5.6, 5.6], [3, 8.8], [0, 9.4]])), 4), NCL, { n: 'sphere' });
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 5.6, -0.8]), 6.4, 7, d, { iris: ['#c8941c', '#ffd848', '#fff6b0'], pupil: 'slit', pr: 0.86, lid: 0.12 + (S.wind || S.hit ? 0.12 : 0), tilt: S.wind || S.hit ? 0.26 : 0.1, look: S.wind || S.hit ? [0, 0] : [0.5, -0.36], rim: S.shut ? '#a8a8dc' : '#0c0c1c', white: '#fffbe0' }); for (const k of [0, 1]) ink(cv, curve([H([d * 6, 3.6 + k]), H([d * 12, 3 + k * 1.8]), H([d * 18, 1.6 + k * 3])], 4), '#b8b8e4', 1); }
  mouth(cv, S, H([0, 5]), 2.2, { cat: true, col: '#1a1a34', fang: S.open > 0.25 }); cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-1.6, 2.8], [1.6, 2.8], [0, 4.6]]), 2), PINK, { n: 'sphere' });
};
const moonFx = (g, S) => { g.ell(31, -67.6, 13 + S.breath * 0.6, 13 + S.breath * 0.6, '#ffe89a', 0.16, true); twinkle([[-29, -68, 2.8, 0], [10, -76, 1.8, 0.4], [-42, -50, 1.6, 0.7]], '#fff2b8')(g, S); if (S.hit) for (const k of [0, 4, 8]) g.line(curve([[-26 - k * 0.7, -40 + k * 0.4], [-31 - k * 0.7, -31 + k * 0.4], [-29 - k * 0.8, -20 + k * 0.4]], 6), '#ffffff', S.hit * 0.9, 2); };

// ───── キバセイウチ: 氷の 上に どっしり。長い キバと りっぱな ひげ、頭に 雪
const WA = M6(['#5c3c34', '#7e564a', '#a87866', '#c49682', '#e0bcaa', '#fff0e6'], '#36221e'), WAL = M6(['#8a5e4e', '#b0826e', '#d0a48e', '#e6c4ae', '#f8e2d2', '#ffffff'], '#4a2e26'), WAM = M6(['#a87e68', '#cca48a', '#e8c8ae', '#f8e2cc', '#fff6ea', '#ffffff'], '#5a3a2e'), TUSK = M6(['#a8987c', '#d0c4a4', '#f0e8cc', '#fffbe8', '#ffffff', '#ffffff'], '#5a4a38'), FLOE = M6(['#4a84b4', '#78b0d8', '#a8d8f4', '#d4f0ff', '#f4fcff', '#ffffff'], '#2c5478'), SNOWW = M6(['#8cb0d4', '#b8d4ec', '#e0effa', '#f8fcff', '#ffffff', '#ffffff'], '#4a6c90');
const walrus = (cv, S) => {
  const U0 = stand(S, 74, { fwd: 2, sq: 0.2, wide: 0.06, low: 3 }), U = (x, y) => { const p = U0(x, y + 8); return [p[0], p[1] - 8]; };
  { const id = cv.part({ ol: 'line' }); cv.poly(shape([[-54, -6], [-44, -11.6], [-20, -13], [10, -13.4], [40, -12], [54, -6.6], [44, -1.4], [10, 0], [-30, -0.4]], 4), FLOE, { n: 'sphere', cy: 0.9 }); for (const l of [[[-44, -7], [-32, -4.6], [-26, -1]], [[36, -8], [42, -5], [38, -2]], [[-6, -4], [6, -3]]]) cv.crease(l, 0.5, -0.24, { parts: [id] }); }
  for (const d of [-1, 1]) { const s = U(d * 30, -30), e = [d * (52 + S.down * 2 + S.wind * 1), -17 - S.hit * 1], id = cv.part({ ol: 'line' }); cv.poly(shape([[s[0] - d * 6, s[1] - 7], [mix(s[0], e[0], 0.5), mix(s[1], e[1], 0.5) - 6], [e[0], e[1] - 6], [e[0] + d * 2.4, e[1] - 1], [e[0] - d * 2, e[1] + 4.6], [mix(s[0], e[0], 0.4), e[1] + 2.4], [s[0] - d * 7, s[1] + 10]], 4), WA, { n: 'sphere' }); for (const k of [-2.4, 0.6, 3]) cv.crease([[e[0] - d * 7, e[1] - 1 + k * 0.7], [e[0] + d * 0.4, e[1] - 0.6 + k]], 0.4, -0.34, { parts: [id] }); }
  // どう
  const id = cv.part({ ol: 'line' }), c = U(-2, -34); cv.poly(shape(mirror([[0, -56], [24, -53], [38, -45], [45, -32], [43, -18], [32, -10], [0, -8]]).map((p) => U(...p)), 5), WA, { n: 'sphere', sph: [c[0], c[1], 48, 27] });
  const b = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape(mirror([[0, -48], [16, -45], [28, -35], [30, -24], [20, -13], [0, -9]]).map((p) => U(...p)), 4), WAL, { n: 'sphere' });
  for (const [y, w, x0] of [[-38, 6, 19], [-29.4, 7, 20], [-21, 6.4, 18.6]]) for (const d of [-1, 1]) { cv.crease(curve([U(d * (x0 - w), y - 0.6), U(d * x0, y + 1.6), U(d * (x0 + w), y - 0.8)], 5), 0.7, -0.4, { parts: [id, b] }); cv.crease(curve([U(d * (x0 - w), y + 0.7), U(d * x0, y + 2.9), U(d * (x0 + w), y + 0.5)], 5), 0.5, 0.22, { parts: [id, b] }); }
  // 頭
  const H = at(...U(0, -57 + S.hit * 5), S.sway * 0.014 + S.hurt * 0.06, 1), h = cv.part({ ol: 'line' }), hc = H([-2, -3]); cv.poly(shape(H.all(mirror([[0, -18], [13, -16.4], [24, -7], [27, 3], [22, 13], [10, 18], [0, 18.6]])), 5), WA, { n: 'sphere', sph: [hc[0], hc[1], 30, 21] });
  for (const d of [-1, 1]) { cv.crease(curve(H.all([[d * 15, -10], [d * 20, -5], [d * 22, 2]]), 5), 0.6, -0.24, { parts: [h] }); cv.crease(curve(H.all([[d * 9, 0], [d * 14, 2.6], [d * 19, 1]]), 5), 0.6, -0.3, { parts: [h] }); }
  for (const x of [-4, 0, 4]) cv.crease(curve(H.all([[x - 1, -11 + Math.abs(x) * 0.3], [x, -9.6], [x + 1, -11 + Math.abs(x) * 0.3]]), 3), 0.6, -0.3, { parts: [h] });
  // 口・キバ
  if (S.open > 0.25) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-9, 12], [9, 12], [6, 17 + S.open * 3], [0, 19 + S.open * 3.4], [-6, 17 + S.open * 3]]), 4), M6(['#3a0e1a', '#5a1a28', '#803040', '#a44a58', '#c86c76', '#e89aa0']), { n: [0, 0] }); } else { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-7, 13], [7, 13], [5, 17.4], [0, 18.6], [-5, 17.4]]), 4), WAM, { n: 'sphere' }); }
  for (const d of [-1, 1]) { const w = S.hit * 1.4, t = cv.part({ ol: 'line', cast: true }); cv.stroke(curve(H.all([[d * 9, 11], [d * (10 + w * 0.4), 22], [d * (8.6 + w), 38 - S.down * 9]]), 6), [3.6, 3.5, 3.4, 3.3, 3.2, 3, 2.9, 2.6, 2.3, 2, 1.6, 1.1, 0.5], TUSK); for (const y of [16, 20]) cv.crease(curve(H.all([[d * 9.4 - 3, y], [d * 9.4, y + 1], [d * 9.4 + 3, y]]), 3), 0.36, -0.26, { parts: [t] }); }
  // もこもこの 口もと
  const m = cv.part({ ol: 'line' }); for (const [x, y, rx, ry] of [[-9.4, 7.6, 11, 7.6], [9.4, 7.6, 11, 7.6]]) { const p = H([x, y]); cv.ell(p[0], p[1], rx, ry, WAM, { bulge: 0.92 }); } cv.crease(curve(H.all([[0, 2.4], [0.2, 7], [0, 12]]), 4), 0.7, -0.44, { parts: [m] });
  for (const d of [-1, 1]) { for (const [x, y] of [[6, 5], [10, 4], [14, 5.6], [8, 9], [12.4, 9.4]]) dot(cv, ...H([d * x, y]), 0.7, 0.7, '#7a5444'); for (const [y0, y1, L] of [[4, 0, 32], [7.4, 6, 33], [10.4, 12, 29]]) { const P = curve(H.all([[d * 14, y0], [d * 24, mix(y0, y1, 0.4) - 1], [d * L, y1 + S.sway * 0.8 * d]]), 6), n = P.length - 1; cv.part({ ol: 'line', cast: false }); cv.stroke(P, P.map((_, i) => 0.9 - (i / n) * 0.6), TUSK); } }
  cv.part({ ol: 'line' }); cv.poly(shape(H.all(mirror([[0, -1], [3.6, -0.6], [4.4, 2], [2, 4], [0, 4.4]])), 4), M6(['#2a1614', '#3e2420', '#5a3a32', '#785248', '#a47c70', '#e4c8bc'], '#180c0a'), { n: 'sphere' });
  // 目・まゆ
  for (const d of [-1, 1]) { const p = H([d * 13, -4]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 3, d); else eye(cv, p[0], p[1], 6.4, 6, { side: d, iris: ['#1c1014', '#3e2620', '#a87850'], pr: 0.6, lid: 0.28, tilt: 0.26 + S.hit * 0.08, ir: 0.96, bold: true, shut: S.shut, look: [-d * 0.2, 0.1] }); cv.part({ ol: 'soft' }); cv.poly(shape(H.all([[d * 6.6, -6.4], [d * 11, -10], [d * 18, -11.6], [d * 18, -9], [d * 12, -7]]), 3), M6(['#4a302a', '#64443a', '#7e5a4e', '#9a7464', '#bc9684', '#ecd4c6'], '#2c1c18'), { n: 'sphere' }); }
  // 頭の 雪
  { const s = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-14, -14.4], [-10, -18.6], [-3, -20.4], [4, -20], [8, -22], [13, -19.4], [14.4, -14.6], [9, -12.6], [4, -14.4], [-1, -12], [-6, -14.4], [-10, -12.6]]), 4), SNOWW, { n: 'sphere' }); cv.crease(curve(H.all([[-8, -17], [-2, -18.4], [4, -17.4]]), 5), 0.5, 0.24, { parts: [s] }); }
};
const coldFx = (g, S) => { for (const [x, y, p] of [[-30, -70, 0], [34, -62, 0.4], [-44, -40, 0.7], [46, -34, 0.2]]) { const k = (S.t + p) % 1; g.star(x + k * 3, y + k * 12, 1.6 * Math.sin(k * Math.PI) + 0.2, '#f0faff', 0.9); } if (S.hit) for (const d of [-1, 1]) g.star(d * 11, -15, 4.4 * S.hit, '#ffffff'); };

export const D1B_BEAST = {
  wolf: { size: [44, 34], u: 2, pad: [4, 4], kind: 'bite', paint: stray, over: breathFx },
  c9a_star_wolf: { size: [44, 34], u: 2, pad: [4, 4], kind: 'dash', paint: silver2, over: meteorFx },
  ember_wolf: { size: [62, 46], u: 2, pad: [5, 3], kind: 'bite', paint: emberWolf, over: sparkFx },
  c9d_goat: { size: [56, 56], u: 2, pad: [2, 1], kind: 'dash', paint: goat, over: bellFx },
  hinezumi: { size: [34, 28], u: 2, pad: [3, 4], kind: 'dash', paint: spark, over: zipFx },
  c11b_cat: { size: [44, 40], u: 2, pad: [2, 2], kind: 'swing', paint: roofCat, over: moonFx },
  kiba_walrus: { size: [54, 44], u: 2, pad: [3, 2], kind: 'swing', paint: walrus, over: coldFx },
};
