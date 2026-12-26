// こまかい 竜: フロストドレイク・古竜オルドラ（4本足）、いかずちドラゴン・ヴァルドラゴン（まえむき。ゴールドドラゴンは 色ちがい）
import { M6, tone, gem6, shape, at, curve, mirror, lock, eye, ink, dot, batWing, scales, starPts, spike, fang, ouch, bone, claw, mouthIn, tongue, mix, INK } from './mon-fine-kit.js';
import { quad, tube, softWhite } from './mon-fine-rig.js';
import { crystal } from './mon-fine-beast.js';

const gold = tone('gold');
// 竜の よこ顔（ひたいの かど・もりあがった はなの あな）と、ほおの ひれ
export const SNOUT = [[-19.4, 3.4], [-21, -0.4], [-19.6, -4.6], [-15.6, -5.6], [-11.4, -3.4], [-7, -5.4], [-5, -9.6], [0, -12], [6, -11.6], [11, -7.6], [12.8, -0.6], [10.6, 6.6], [4.8, 9.6], [-1.6, 7.6], [-6, 5], [-13, 4.8]];
const nostril = (cv, T, id, c) => { const p = T([-17.8, -2.4]); cv.part({ ol: 'none', cast: false }); dot(cv, p[0], p[1], 1.5 * T.s, 0.8 * T.s, c, -0.5); cv.crease(T.all([[-20, -3], [-17.6, -4.6], [-15, -3]]), 0.5 * T.s, 0.3, { parts: [id] }); cv.crease(T.all([[-8, -4.6], [-11.6, -1.6], [-15, 0]]), 0.6 * T.s, -0.22, { parts: [id] }); };
function sideFin(cv, T, S, web, bone) { const e = S.ear * 1.6 + S.hurt * 3, tips = [[25, -8 + e], [27, 1 + e], [21, 9 + e]]; cv.part({ ol: 'line', cast: true }); cv.poly(T.all([[7, -5], tips[0], [19, -2 + e], tips[1], [17, 5 + e], tips[2], [7, 6]]), web, { n: 'sphere', cx: 0.6 }); for (const t of tips) { cv.part({ ol: 'soft', cast: false }); lock(cv, T([7, 0]), T([15, t[1] * 0.5]), T(t), 1.5 * T.s, bone, { tip: 0.3, ol: 'soft' }); } }
// せなかの とげの ならび
function ridge(cv, K, list, m) { for (const [x, y, a, L, r] of list) spike(cv, K([x, y]), a, L * K.s, r * K.s, m, { bend: 0.6 }); }
// はらの いた（よこの だん）
function plates(cv, id, pts, m, lines) {
  cv.part({ ol: 'soft', clip: id, cast: false }); const q = cv.cur; cv.poly(shape(pts, 4), m, { n: 'sphere', cx: 0.75, cy: 0.5 });
  for (const l of lines) { cv.crease(curve(l, 4), 0.5, -0.36, { parts: [q] }); cv.crease(curve(l.map(([x, y]) => [x, y + 0.9]), 4), 0.35, 0.22, { parts: [q] }); }
  return q;
}
// よこむきの つばさ（ひじ → 手くび → ゆびさき）。k … はばたき
function sideWing(cv, K, S, o) {
  const f = S.flap * 3 + S.hit * 5 - S.down * 26, dx = o.far ? 7 : 0, b = o.far ? -0.16 : 0, p = (x, y) => K([x + dx + (o.x || 0), y + (o.y || 0)]);
  batWing(cv, p(-4, -9), p(3, -25 - f * 0.4), p(11, -39 - f), [p(37, -47 - f * 1.4), p(43, -32 - f), p(39, -18 - f * 0.6)], { web: o.web, bone: o.bone, claw: o.claw, bias: b, end: p(14, -9), cs: 0, dip: 0.2 });
}

// ───── フロストドレイク: 氷の 竜の 王子。水しょうの つの、息は 雪
const FD = M6(['#3c6ea8', '#6aa0d4', '#a0ccf0', '#d0eafc', '#f2fbff', '#ffffff'], '#264878'), FDF = M6(['#305c94', '#5284b8', '#7eaad4', '#a6cae8', '#cce4f6', '#f0faff'], '#223f6c');
const ICE = M6(['#2c74b8', '#4aa4dc', '#7accf4', '#b0e8ff', '#e4faff', '#ffffff'], '#1e4a88'), WEB = M6(['#3a5cb0', '#5480cc', '#7ca8e6', '#a8ccf8', '#d4eaff', '#ffffff'], '#28407e');
const drake = quad({
  s: 1.06, x: 1, m: FD, far: FDF, belly: softWhite, claw: ICE, legF: { l: [12.4, 11.4], r: [7.4, 4.8, 4], pw: 5.8 }, legB: { l: [14, 13], r: [10, 5, 4], pw: 6 },
  outline: [[-25, -36], [-25, -27], [-19, -19], [-8, -17.4], [6, -19], [16, -20.6], [27, -22], [32, -30], [28, -39], [18, -42], [4, -40.6], [-8, -42], [-17, -45], [-24, -43]],
  back(cv, K, S) { sideWing(cv, K, S, { web: WEB, bone: FDF, claw: ICE, far: true }); },
  tail(cv, K, S) { const w = S.sway * 2.4, P = [[26, -4], [36, 4], [45 + w * 0.3, 0], [49 + w, -12], [47 + w * 1.4, -22]].map((p) => K(p)); tube(cv, P, [8, 6, 4.4, 3, 1.8], FD); for (const [i, a, L] of [[1, -1.2, 7], [2, -0.6, 7], [3, 0, 6]]) crystal(cv, [P[i][0] + (i === 3 ? 2.6 : 1), P[i][1] - (i === 3 ? 0 : 4)], a, L * 1.1, 2); crystal(cv, P[4], -1.75 + S.sway * 0.1, 15, 3.6); },
  body(cv, K, S, all) { const a = K([-6, -9]), b = K([26, 4]); scales(cv, all[all.length - 1] - 1, a[0], a[1], b[0], b[1], { gap: 5, h: 3.6, d: 0.16 }); for (const i of all) scales(cv, i, a[0], a[1], b[0], b[1], { gap: 5, h: 3.6, d: 0.16 }); },
  neck: { m: FD, r: [12.4, 9.4, 7.4], over(cv, K, S, T, id) { plates(cv, id, [T([-4, 8]), K([-24, -14]), K([-28, 0]), K([-24, 12]), K([-18, 8]), K([-19, -10]), T([3, 8])], softWhite, [[K([-26, 2]), K([-18, 3])], [K([-25, -4]), K([-18, -3])], [K([-24, -10]), K([-17, -8])]]); for (const [x, y, a, L] of [[-10, -12, -0.9, 9], [-14, -18, -0.7, 9]]) crystal(cv, K([x, y]), a, L * 1.1, 2.4); } },
  over(cv, K, S) { sideWing(cv, K, S, { web: WEB, bone: FD, claw: ICE }); },
  head: {
    x: -29, y: -57, s: 1.02,
    pre(cv, T) { crystal(cv, T([5, -8]), -0.62 + T.rot, 21, 3); },
    h: { m: FD, far: FDF, muz: FD, jaw: softWhite, snout: 10.5, cheek: 0, top: SNOUT, ear: null, iris: ['#4a2ab0', '#8a5cf0', '#d8b8ff'], lid: 0.2, tilt: 0.16, ew: 6.8, eh: 7, nose: null, marks(cv, T, id) { scales(cv, id, T([0, 0])[0], T([0, -2])[1], T([10, 0])[0], T([0, 6])[1], { gap: 3.6, h: 2.6, d: 0.2 }); nostril(cv, T, id, '#2c4a84'); } },
    post(cv, T, S) { sideFin(cv, T, S, WEB, FDF); crystal(cv, T([1, -10.4]), -0.98 + T.rot, 23, 3.4); crystal(cv, T([-3.6, -10]), -1.5 + T.rot, 9, 2.2); },
  },
});
const snowFx = (g, S) => { for (let i = 0; i < 5; i++) { const p = (S.t + i * 0.2) % 1; g.star(-50 - p * 4 + i, -52 + p * 12 + i * 3, 1.5 * Math.sin(p * Math.PI) + 0.3, '#e4f8ff', 0.9); } if (S.hit) for (let i = 0; i < 9; i++) g.ell(-47 - i, -52 + i * 2.2, 2 + i * 0.5, 1.6 + i * 0.4, '#e8faff', 0.42, true); };

// ───── 古竜オルドラ: 千年 生きた 竜。こけの はえた せなか、長い ひげ、やぶれた つばさ、ねむたげで かしこい 目
const OL = M6(['#4a2a1e', '#74482a', '#a06c3a', '#c69254', '#e4bc80', '#fbe8bc'], '#2e1a18'), OLF = M6(['#3a2220', '#583628', '#7a5232', '#9a7044', '#bc9464', '#e0c49c'], '#281618'), OB = M6(['#8a6a4a', '#b8966a', '#dcc090', '#f0dcb0', '#fcf2d4', '#ffffff'], '#523c2c'), OWEB = M6(['#4a1e1c', '#6e3024', '#94482e', '#b4643e', '#d48c5c', '#f4c490'], '#2e1216');
const MOSS = M6(['#24422a', '#386234', '#548840', '#7cae54', '#acd47c', '#e8f8c0'], '#182e20'), BEARD = M6(['#7c7264', '#aca290', '#d4ccba', '#eee8da', '#ffffff', '#ffffff'], '#4a4238');
const old = quad({
  s: 1.58, x: 6, m: OL, far: OLF, belly: OB, claw, legF: { l: [12.4, 11.4], r: [8, 5.4, 4.6], pw: 6.8 }, legB: { l: [14, 13], r: [12, 5.8, 4.6], pw: 7 },
  outline: [[-26, -36], [-27, -26], [-20, -16], [-8, -12.6], [6, -13], [16, -15], [28, -18], [34, -29], [29, -40], [18, -44], [4, -42.6], [-8, -43], [-17, -45], [-24, -43]],
  back(cv, K, S) { sideWing(cv, K, S, { web: OWEB, bone: OLF, claw, far: true, x: 1 }); },
  tail(cv, K, S) { const w = S.sway * 1.4, P = [[27, 4], [36, 16], [28, 25], [8, 27.4], [-6 + w, 26.6]].map((p) => K(p)); void P; const Q = [[26, -4], [37, 3], [43, 14], [39, 24], [27, 27]].map((p) => K(p)); tube(cv, Q, [11, 9, 7, 5.4, 3.6].map((v) => v * 1.58), OL); for (const [i, a, L] of [[0, -1.1, 6], [1, -0.7, 6.6], [2, -0.1, 6]]) spike(cv, [Q[i][0] + [2, 6, 9][i], Q[i][1] - [16, 11, 3][i]], a, L * 1.6, 3.6, bone, { bend: 0.6 }); },
  body(cv, K, S, all) {
    const a = K([-10, -10]), b = K([30, 6]); for (const i of all) scales(cv, i, a[0], a[1], b[0], b[1], { gap: 7, h: 5, d: 0.18 });
    // こけと 小さな 花
    const g = cv.part({ ol: 'line', cast: true }); cv.poly(shape([[-2, -13.4], [4, -14], [12, -14.4], [20, -14.4], [27, -11], [25, -7.4], [21, -8.6], [18, -4.6], [14, -8], [9, -5.4], [5, -8.4], [0, -7]].map((p) => K(p)), 4), MOSS, { n: 'sphere', cy: 0.6 });
    for (const [x, y] of [[6, -11], [13, -11.4], [20, -11.6], [2, -10.4]]) cv.crease([K([x - 1.6, y]), K([x, y + 0.9]), K([x + 1.6, y])], 0.5, -0.3, { parts: [g] });
    for (const [x, y, c] of [[9, -11.6, '#ffd8ec'], [17, -12, '#fff4c0'], [23, -10, '#ffd8ec']]) { const p = K([x, y]); for (let i = 0; i < 5; i++) dot(cv, p[0] + Math.cos(i * 1.257) * 1.5, p[1] + Math.sin(i * 1.257) * 1.5, 0.95, 0.95, c); dot(cv, p[0], p[1], 0.8, 0.8, '#f0a83a'); }
  },
  neck: { m: OL, r: [15, 11, 8], over(cv, K, S, T, id) { plates(cv, id, [T([-5, 8]), K([-27, -14]), K([-32, 0]), K([-28, 14]), K([-19, 10]), K([-20, -10]), T([3, 8])], OB, [[K([-30, 6]), K([-19, 7])], [K([-29, 0]), K([-19, 1])], [K([-28, -6]), K([-19, -5])], [K([-26, -12]), K([-18, -10])]]); ridge(cv, K, [[-6, -14, -1.1, 7, 2], [-12, -17, -0.95, 7.4, 2.1], [-17, -21, -0.8, 7, 2]], bone); } },
  over(cv, K, S) { sideWing(cv, K, S, { web: OWEB, bone: OL, claw }); },
  head: {
    x: -31, y: -54, s: 0.94, rot: -0.04,
    pre(cv, T, S) { const s = T.s; cv.part({ ol: 'line' }); { const P = curve([T([4, -8]), T([14, -13]), T([25, -12]), T([31, -19])], 6), n = P.length - 1; cv.stroke(P, P.map((_, i) => (2.6 * (1 - i / n) + 0.4) * s), bone); } for (const [a, b, c] of [[[8, 4], [16, 8], [22, 6]], [[9, 0], [18, 1], [24, -3]]]) lock(cv, T(a), T(b), T([c[0], c[1] + S.ear * 1.4]), 2.4 * s, OL, { ol: 'line', tip: 0.2 }); },
    h: { m: OL, far: OLF, muz: OL, jaw: OB, snout: 12, cheek: 0, top: SNOUT, ear: null, iris: ['#a85a10', '#f0a828', '#ffec90'], lid: 0.42, tilt: -0.04, ew: 6, eh: 6.4, nose: null, brow: BEARD, marks(cv, T, id) { scales(cv, id, T([0, 0])[0], T([0, -4])[1], T([11, 0])[0], T([0, 7])[1], { gap: 5, h: 3.6, d: 0.22 }); nostril(cv, T, id, '#2e1a18'); for (const k of [0, 1.8]) cv.crease(T.all([[-1, 1.6 + k], [-5, 3 + k * 0.6]]), 0.5, -0.4, { parts: [id] }); ink(cv, T.all([[-8, -7], [-5, 1]]), '#6a3a28', 2); } },
    post(cv, T, S) {
      sideFin(cv, T, S, OWEB, OLF); const s = T.s; cv.part({ ol: 'line' }); { const P = curve([T([0, -10.6]), T([9, -17]), T([21, -17]), T([28, -26])], 7), n = P.length - 1; cv.stroke(P, P.map((_, i) => (3.2 * (1 - i / n) + 0.4) * s), bone); for (let i = 2; i < n - 3; i += 3) cv.crease([[P[i][0] - 2, P[i][1] - 4], [P[i][0] + 2, P[i][1] + 5]], 0.6, -0.36, { parts: [cv.cur] }); }
      const w = S.sway * 1.6, J = S.open * 5; for (const [x, dx, l] of [[-13, -3, 12], [-9, -1, 17], [-5, 1, 15], [-1, 3, 11]]) lock(cv, T([x, 7.6 + J]), T([x + dx * 0.4, 12 + J]), T([x + dx + w, 7 + l + J]), 2.2 * s, BEARD, { tip: 0.2, ol: 'line' });
      lock(cv, T([-18, 2.4]), T([-25, 7]), T([-23 + w, 16]), 1.1 * s, BEARD, { tip: 0.3, ol: 'line' });
    },
  },
});

// ───────────── まえむきの 竜 ─────────────
// 足 y=0、かた y=-56、頭の まんなか (0,-86)。o: m, m2（くらい）, belly, web, horn, iris, wing … など
export function front(o) {
  return (cv, S) => {
    const br = S.breath * 0.8, up = -br + S.wind * 4 - S.hit * 1 + S.hurt * 3 + S.down * 15, lean = S.hurt * 3, fl = S.flap * 4 + S.wind * -4 - S.down * 24, U = (x, y) => [x + lean * (-y / 60), y + up * Math.min(1, Math.max(0, (-y - 8) / 34))];
    const V = o.wing || [[30, -84], [45, -106], [66, -84], [65, -62], [52, -45]], AU = o.arm || 0;
    const bothWing = (d) => batWing(cv, U(d * 11, -58), U(d * V[0][0], V[0][1] - fl * 0.5), U(d * V[1][0], V[1][1] - fl), [U(d * V[2][0], V[2][1] - fl * 1.5), U(d * V[3][0], V[3][1] - fl), U(d * V[4][0], V[4][1] - fl * 0.5)], { web: o.web, bone: o.m2, claw: o.horn, end: U(d * 16, -36), cs: d, dip: 0.16, bias: d > 0 ? -0.08 : 0.02 });
    bothWing(-1); bothWing(1);
    // しっぽ
    const w = S.sway * 3, tp = [[14, -10], [34, -4], [52, -8], [60 + w * 0.5, -24], [55 + w, -38]];
    const t = tube(cv, tp, [10, 8, 6, 4, 2], o.m); void t; o.tailTip(cv, tp[4], S);
    for (const [x, y, a] of [[34, -11, -1.3], [47, -13, -1.1], [60, -20, -0.2]]) spike(cv, [x, y], a, 7, 2.6, o.horn);
    // もも・足
    for (const d of [-1, 1]) {
      cv.part({ ol: 'line' }); cv.ell(...U(d * 20, -17), 16, 15.4 - S.down * 4, o.m, { rot: d * 0.35, bias: d > 0 ? -0.05 : 0 }); const id = cv.cur; const c = U(d * 20, -17); scales(cv, id, c[0] - 13, c[1] - 10, c[0] + 13, c[1] + 10, { gap: 6, h: 4.4, d: 0.17 });
      cv.part({ ol: 'line' }); const f = d * 23; cv.poly(shape([[f - 12, -2], [f - 9.6, -8], [f, -10.4], [f + 9.6, -8], [f + 12, -2], [f + 9, 0], [f - 9, 0]], 4), o.m, { n: 'sphere' }); const fid = cv.cur;
      for (const k of [-0.33, 0.33]) cv.crease([[f + k * 12, -7], [f + k * 13, -1]], 0.5, -0.45, { parts: [fid] });
      for (const k of [-0.7, 0, 0.7]) { cv.part({ ol: 'line', cast: false }); const x = f + k * 11; cv.poly(shape([[x - 2.3, -3.2], [x, -5], [x + 2.3, -3.2], [x + 0.4, 0.8], [x - 0.4, 0.8]], 3), claw, { n: 'sphere' }); }
    }
    // からだ
    const id = cv.part({ ol: 'line' }), half = [[0, -66], [10, -65], [19, -58], [21.6, -46], [22, -32], [23, -18], [17, -7], [8, -4], [0, -3.4]];
    cv.poly(shape(mirror(half).map((p) => U(...p)), 4), o.m, { n: 'sphere', sph: [...U(-1, -38), 25, 36] });
    { const a = U(-22, -60), b = U(22, -8); scales(cv, id, a[0], a[1], b[0], b[1], { gap: 6, h: 4.4, d: 0.17, skip: (x) => Math.abs(x) < 12 }); }
    const L = []; for (let y = -58; y < -8; y += 7.4) L.push([U(-14, y), U(0, y + 2.2), U(14, y)]);
    plates(cv, id, mirror([[0, -68], [7, -62], [11.4, -50], [13.4, -34], [12.6, -18], [8, -8], [0, -5]]).map((p) => U(...p)), o.belly, L);
    o.chest?.(cv, U, S, id);
    // くび（まえへ かがむ）
    const hy = -84 + S.hit * 5 + S.wind * -1, H = at(...U(0, hy), lean * 0.02 - S.down * 0.12, o.hs || 1);
    // うで
    for (const d of [-1, 1]) {
      const sh = U(d * 18, -52), sw = d > 0 ? S.swing : S.swing * 0.8, el = U(d * (29 + S.hit * 3), -38 - Math.max(0, -sw) * 8), ha = U(d * (22 + AU * 0.7 + Math.abs(sw) * 9), -28 - AU * (1 - Math.abs(sw)) - (sw < 0 ? 26 : 0) * -sw + (sw > 0 ? 6 : 0) * sw);
      const i = cv.part({ ol: 'line', root: true }); cv.stroke([sh, [mix(sh[0], el[0], 0.5), mix(sh[1], el[1], 0.5)], el], [8.4, 7.4, 6], o.m); cv.stroke([el, ha], [6, 4.8], o.m); scales(cv, i, Math.min(sh[0], ha[0]) - 7, sh[1] - 4, Math.max(el[0], sh[0]) + 7, Math.max(el[1], ha[1]), { gap: 5.4, h: 4, d: 0.16 });
      cv.part({ ol: 'line' }); cv.ell(ha[0], ha[1], 5.6, 5, o.m);
      const a = Math.atan2(ha[1] - el[1], ha[0] - el[0]); for (const k of [-0.6, 0, 0.6]) { const q = [ha[0] + Math.cos(a + k) * 4.4, ha[1] + Math.sin(a + k) * 4.4]; cv.part({ ol: 'line', cast: false }); lock(cv, q, [q[0] + Math.cos(a + k) * 3, q[1] + Math.sin(a + k) * 3 + 0.6], [q[0] + Math.cos(a + k * 0.7) * 5.4, q[1] + Math.sin(a + k * 0.7) * 5.4 + 1.6], 1.7, claw, { tip: 0.2, root: false, ol: 'line' }); }
      cv.part({ ol: 'soft' }); spike(cv, [sh[0] + d * 5, sh[1] - 4], -Math.PI / 2 + d * 0.8, 8, 3, o.horn);
    }
    o.collar?.(cv, U, S);
    head(cv, H, S, o);
  };
}
function head(cv, T, S, o) {
  const s = T.s, P = (l) => T.all(l), op = S.open * 9;
  o.horns(cv, T, S, false);
  // ひれの 耳
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 2 + S.hurt * 4, tips = [[27, -9 + e], [28, 0 + e], [22, 8 + e]]; const id = cv.part({ ol: 'line' }); cv.poly(P([[11, -8], tips[0], [21, -2 + e], tips[1], [19, 5 + e], tips[2], [11, 8]].map(([x, y]) => [d * x, y])), o.web, { n: 'sphere', cx: 0.6 }); for (const t of tips) { cv.part({ ol: 'soft', cast: false }); lock(cv, T([d * 11, 0]), T([d * 18, t[1] * 0.5]), T([d * t[0], t[1]]), 1.5 * s, o.m2, { tip: 0.3, ol: 'soft' }); } void id; }
  // あご・口の なか
  if (op > 0.5) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(P([[-10, 8], [10, 8], [9, 13 + op], [0, 16 + op], [-9, 13 + op]]), 4), mouthIn, { n: [0, 0] }); if (op > 3) { cv.part({ ol: 'none', cast: false }); cv.ell(...T([0, 13 + op * 0.7]), 5 * s, 4 * s, tongue); } }
  cv.part({ ol: 'line' }); cv.poly(shape(P([[-10.4, 10 + op * 0.7], [-5, 12 + op], [0, 12.6 + op], [5, 12 + op], [10.4, 10 + op * 0.7], [8.4, 16 + op], [0, 19.4 + op], [-8.4, 16 + op]]), 4), o.belly, { n: 'sphere' });
  if (op > 3) for (const d of [-1, 1]) fang(cv, ...T([d * 6.4, 12.4 + op]), 1.2 * s, 4 * s, -1);
  // 顔
  const id = cv.part({ ol: 'line' }), c = T([-1, -2]);
  cv.poly(shape(P(mirror([[0, -15], [8, -14.4], [14.6, -9.4], [16.4, -2], [14, 4], [12.6, 9], [9.4, 13], [4, 14.4], [0, 14.6]])), 4), o.m, { n: 'sphere', sph: [c[0], c[1], 18 * s, 17 * s] });
  scales(cv, id, c[0] - 15 * s, c[1] - 12 * s, c[0] + 16 * s, c[1] + 6 * s, { gap: 4.6, h: 3.4, d: 0.17, skip: (x) => Math.abs(x - c[0]) < 5 });
  // はなすじ・はな
  const nid = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape(P(mirror([[0, -9], [3.4, -6], [4, 1], [8, 5], [9.8, 9.4], [6, 13.4], [0, 14]])), 4), o.m, { n: 'sphere', bias: 0.06 });
  for (const d of [-1, 1]) { const p = T([d * 4.2, 6.6]); dot(cv, p[0], p[1], 1.25 * s, 0.9 * s, o.dark, d * 0.5); cv.crease(P([[d * 2.4, 5], [d * 4.4, 4.6], [d * 6.6, 6.4]]), 0.5 * s, 0.4, { parts: [nid] }); }
  ink(cv, P(curve([[-11, 9], [-7, 11.6], [0, 12], [7, 11.6], [11, 9]], 5)), o.dark, 2);
  for (const [x, h] of [[8, 4.4], [4.4, 2.6]]) for (const d of [-1, 1]) if (x > 5 || op > 3) fang(cv, ...T([d * x, 10.8]), 1.3 * s, h * s, 1);
  // 目（がっしりした まゆの 下）
  for (const d of [-1, 1]) {
    const p = T([d * 8, -3]);
    if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], 3 * s, d, o.dark); } else eye(cv, p[0], p[1], 6.4 * s, 6 * s, { side: d, iris: o.iris, lid: o.lid ?? 0.26, tilt: 0.26 + S.hit * 0.08, pupil: 'slit', pr: 0.5, ir: 0.8, shut: S.shut, look: [-d * 0.24, 0.1], bold: true, white: o.white });
    cv.part({ ol: 'soft', cast: true }); cv.poly(shape(P([[d * 3.2, -4.4], [d * 6, -7.6], [d * 12, -11.4], [d * 16.4, -10.4], [d * 14, -7.4], [d * 8.4, -5.4]]), 3), o.browM || o.m, { n: 'sphere', bias: 0.05 });
  }
  o.face?.(cv, T, S, id);
  o.horns(cv, T, S, true);
}
const bigHorn = (cv, pts, r, m, rings = 3) => { cv.part({ ol: 'line' }); const P = curve(pts, 7), n = P.length - 1; cv.stroke(P, P.map((_, i) => r * (1 - i / n) ** 0.8 + 0.3), m); const id = cv.cur; for (let i = 0; i < rings; i++) { const k = 2 + i * 3, a = P[k], b = P[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; cv.crease([[a[0] + nx * r, a[1] + ny * r], [a[0] - nx * r, a[1] - ny * r]], 0.5, -0.36, { parts: [id] }); } };

// ───── いかずちドラゴン: いなずまの つのと たてがみ。やんちゃで 負けずぎらい
const TB = M6(['#141c5c', '#20308c', '#3050c0', '#4a78e4', '#80acfa', '#d4e6ff'], '#0e1240'), TB2 = M6(['#101648', '#1a2470', '#283e9a', '#3c5cc0', '#6488e0', '#b4ccfa'], '#0c1038'), TBEL = M6(['#a07a34', '#ccaa58', '#ead088', '#fae8b4', '#fff8dc', '#ffffff'], '#5e4420'), TWEB = M6(['#2a1a78', '#4030a8', '#5c50d4', '#847cf0', '#b4b0ff', '#e8e6ff'], '#1c1254'), VOLT = M6(['#b87a14', '#e8a820', '#ffd23a', '#ffe870', '#fff8b8', '#ffffff'], '#7a4a10');
const zz = (cv, T, s) => { cv.part({ ol: 'line', cast: true }); cv.poly(T.all([[-3, 1], [-6, -9], [-1.6, -8], [-6.4, -20], [6, -7.6], [1.8, -8], [4, 1]].map(([x, y]) => [x * s, y * s])), VOLT, { n: 'bevel', bw: 1.8 }); };
const thunder = front({
  m: TB, m2: TB2, belly: TBEL, web: TWEB, horn: VOLT, iris: ['#c87a10', '#ffc828', '#fff6a0'], dark: '#0c1038', lid: 0.2, hs: 1.12, arm: 17, wing: [[34, -78], [57, -108], [68, -92], [62, -68], [50, -50]],
  tailTip(cv, p, S) { zz(cv, at(p[0], p[1] + 3, -0.15 + S.sway * 0.1), 1.1); },
  horns(cv, T, S, near) { if (!near) { for (const d of [-1, 1]) zz(cv, at(...T([d * 9.4, -11]), 0.62, 1, d), 1.3); } else zz(cv, at(...T([0, -13]), T.rot), 0.8); },
  chest(cv, U, S, id) { for (const d of [-1, 1]) for (const [x, y, s] of [[17.6, -36, 0.72], [18.6, -22, 0.62]]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(at(...U(d * x, y), 0.2, s, d).all([[1.6, -8], [-3.4, 0.6], [-0.4, 0.6], [-2.6, 8], [4, -1.6], [0.8, -1.6], [4.4, -8]]), VOLT, { n: [-0.2, -0.3] }); } },
  face(cv, T, S, id) { for (const d of [-1, 1]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(T.all([[14, 0], [9.6, 4], [12, 4], [8, 9], [15, 3.4], [12.6, 3.4], [17, 0]].map(([x, y]) => [d * x, y])), VOLT, { n: [-0.2, -0.3] }); } },
});
const thunderFx = (g, S) => { const k = S.f % 3; g.bolt([[[-52, -108], [-57, -101], [-52, -100], [-57, -92]], [[52, -112], [47, -105], [52, -104], [48, -96]], [[-30, -116], [-34, -110], [-29, -109], [-33, -102]]][k], '#ffe95a', 0.95); if (S.hit) { g.bolt([[-12, -60], [-20, -48], [-12, -46], [-22, -30]], '#ffe95a'); g.bolt([[12, -60], [20, -48], [12, -46], [22, -30]], '#8ae0ff'); } };

// ───── ヴァルドラゴン: 森の 国を まもる 大きな 竜。まきづのと 葉の たてがみ、むねに きずなの 星の 石
const GR = M6(['#0c3c34', '#145c44', '#1f8a56', '#38b468', '#7cdc8c', '#dcfcd0'], '#08261f'), GR2 = M6(['#0a302c', '#104a3a', '#196c48', '#2a905a', '#58b878', '#b0e8b4'], '#07201c'), GBEL = M6(['#a8803c', '#d0b060', '#ecd690', '#faecbc', '#fffae0', '#ffffff'], '#5a4420'), GWEB = M6(['#0e4a54', '#146a70', '#1e9290', '#3cb8ac', '#84dccc', '#d8faf0'], '#0a2c36'), HORN = M6(['#6a4420', '#9a6c2c', '#cc9c44', '#ecc872', '#fce8ac', '#fffbe8'], '#3e2616');
const LEAF = M6(['#2e6a1e', '#4a9428', '#74c038', '#a4e058', '#d4f890', '#f8ffd8'], '#1a4014');
const val = front({
  m: GR, m2: GR2, belly: GBEL, web: GWEB, horn: HORN, iris: ['#a8500c', '#f09a1c', '#ffe880'], dark: '#08261f', lid: 0.3, hs: 1.06, browM: GR2,
  tailTip(cv, p, S) { const r = S.sway * 0.12; for (const a of [-1.2, 0.5, -0.35]) { const T = at(p[0], p[1] + 2, a * 0.8 + r); cv.part({ ol: 'line' }); cv.poly(shape(T.all([[0, 1], [-5.4, -7], [-3.4, -13], [0, -20], [3.4, -13], [5.4, -7]]), 3), LEAF, { n: 'sphere' }); cv.crease(T.all([[0, -1], [0, -16]]), 0.4, -0.35, { parts: [cv.cur] }); } },
  horns(cv, T, S, near) {
    const s = T.s;
    if (near) { for (const d of [-1, 1]) spike(cv, T([d * 4.6, -13]), -Math.PI / 2 + d * 0.3, 7 * s, 2.2 * s, HORN); spike(cv, T([0, -14]), -Math.PI / 2, 10 * s, 2.8 * s, HORN); return; }
    for (const [x, y, a, L] of [[0, -11, 0, 24], [6, -11, 0.42, 22], [-6, -11, -0.42, 22], [11, -9, 0.9, 19], [-11, -9, -0.9, 19]]) { const Q = at(...T([x, y]), a + S.sway * 0.04, s); cv.part({ ol: 'line', cast: false }); cv.poly(shape(Q.all([[-4.4, 2], [-5.4, -L * 0.42], [0, -L], [5.4, -L * 0.42], [4.4, 2]]), 3), LEAF, { n: 'sphere' }); cv.crease(Q.all([[0, 0], [0, -L * 0.8]]), 0.4, -0.35, { parts: [cv.cur] }); }
    for (const d of [-1, 1]) bigHorn(cv, [[8, -11], [19, -19], [31, -15], [31, -28], [24, -34]].map(([x, y]) => T([d * x, y])), 4.8 * s, HORN, 5);
  },
  chest(cv, U) { const p = U(0, -55); cv.part({ ol: 'line' }); cv.poly(starPts(p[0], p[1], 8.6, 0.52), gold, { n: 'bevel', bw: 2.6, bs: 0.9 }); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1] + 0.2, 3.4, 3.4, gem6('#38d8e8')); },
  face(cv, T) { for (const d of [-1, 1]) for (const [y, L] of [[11, 7], [14.6, 6]]) spike(cv, T([d * (12 - (y - 11) * 0.8), y - 1]), Math.PI / 2 - d * 0.7, L * T.s, 2 * T.s, HORN); },
});
const valFx = (g, S) => { for (const [x, y, p] of [[-40, -30, 0], [46, -56, 0.35], [-56, -60, 0.7], [26, -112, 0.5]]) { const k = (S.t + p) % 1; g.star(x + k * 5, y + k * 8, 2 * Math.sin(k * Math.PI) + 0.2, '#e8ffb0'); } if (S.hit) for (let i = 0; i < 8; i++) g.ell(0, -62 + i * 3.6, 5 + i * 1.6, 4 + i, i % 2 ? '#e8ffb0' : '#ffffff', 0.4, true); };

export const DRAGONS = {
  frost_drake: { size: [56, 48], u: 2, pad: [6, 6], kind: 'bite', paint: drake, over: snowFx },
  old_dragon: { size: [150, 116], u: 1.3, pad: [2, 0], kind: 'bite', paint: old },
  thunder_dragon: { size: [68, 62], u: 2, pad: [4, 2], kind: 'swing', paint: thunder, over: thunderFx },
  great_dragon: { size: [90, 84], u: 1.5, pad: [2, 2], kind: 'swing', paint: val, over: valFx },
};
void INK;
