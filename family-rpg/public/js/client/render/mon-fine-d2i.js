// こまかい 魔物 その9（3回目）: 後半の 章の けもの（オオカミ・ひつじ）
//   親の 魔物と 毛の かたち・持ちもの・顔が ちがう。どうぐは mon-fine-d1-kit.js と mon-fine-d2-kit.js
import { mirror, eye, lock, blush, ouch } from './mon-fine-kit.js';
import { beastHead, stripe } from './mon-fine-rig.js';
import { eyeOf } from './mon-fine-rig2.js';
import { side, wool, furs, sprinkle, starAt, twinkle, mouth, PINK, GLOWY, LEAF, hash } from './mon-fine-d1-kit.js';
import { rope } from './mon-fine-d1-wing.js';
import { M6, shape, curve, at, ink, dot, tufted, mix, clamp, TAU, gold, silver, lump, ball, limb, crack } from './mon-fine-d2-kit.js';

const flat = (c) => M6([c, c, c, c, c, c]);
// 毛の ふさ（ねもと → さき）: まげた とがった たば ＋ すじ
export function tuft(cv, p, a, L, r, m, o = {}) {
  const c = Math.cos(a), s = Math.sin(a), b = o.bend ?? 0.18, q = [p[0] + c * L * 0.55 - s * L * b, p[1] + s * L * 0.55 + c * L * b], e = [p[0] + c * L, p[1] + s * L], id = lock(cv, p, q, e, r, m, { ol: o.ol || 'line', root: o.root ?? true, tip: o.tip ?? 0.08, ease: o.ease ?? 1, bias: o.bias || 0 });
  for (const k of [-0.3, 0.26]) cv.crease(curve([[p[0] - s * r * k, p[1] + c * r * k], [q[0] - s * r * k * 0.7, q[1] + c * r * k * 0.7], [mix(q[0], e[0], 0.6), mix(q[1], e[1], 0.6)]], 4), 0.34, o.d ?? -0.24, { parts: [id] });
  return id;
}
// 三日月（まんなか c、はんけい r、むき a）
export const crescent = (c, r, a = 0, k = 0.5) => { const P = [], Q = []; for (let i = 0; i <= 14; i++) { const t = -2.1 + (4.2 * i) / 14; P.push([c[0] + Math.cos(a + t) * r, c[1] + Math.sin(a + t) * r]); } const o = [c[0] - Math.cos(a) * r * k, c[1] - Math.sin(a) * r * k], A = Math.atan2(P[0][1] - o[1], P[0][0] - o[0]) - a, R = Math.hypot(P[0][0] - o[0], P[0][1] - o[1]); for (let i = 0; i <= 12; i++) { const t = -A + (2 * A * i) / 12; Q.push([o[0] + Math.cos(a + t) * R, o[1] + Math.sin(a + t) * R]); } return [...P, ...Q]; };
// 葉（ねもと p、むき a、ながさ L、はば w）
export function leaf(cv, p, a, L, w, m = LEAF, o = {}) {
  const T = at(p[0], p[1], a + Math.PI / 2), id = cv.part({ ol: o.ol || 'line', cast: false });
  cv.poly(shape(T.all([[0, 0.4], [-w, -L * 0.36], [-w * 0.62, -L * 0.74], [0, -L], [w * 0.62, -L * 0.74], [w, -L * 0.36]]), 3), m, { n: 'sphere' });
  cv.crease(T.all([[0, 0], [0, -L * 0.86]]), 0.36, -0.36, { parts: [id] }); if (L > 6) for (const k of [0.3, 0.52]) for (const d of [-1, 1]) cv.crease(T.all([[0, -L * k], [d * w * 0.7, -L * (k + 0.16)]]), 0.26, -0.22, { parts: [id] });
  return id;
}
// うずまきの つの（T … ねもと、r … 大きさ）
export function coil(cv, T, r, m, o = {}) {
  const P = [], R = [], n = o.n || 24; for (let i = 0; i <= n; i++) { const u = i / n, a = -2.4 + u * (o.turn ?? 6.4), q = r * (1 - u * 0.66); P.push(T([Math.cos(a) * q, Math.sin(a) * q])); R.push(r * ((o.w ?? 0.36) - u * 0.23) * T.s); }
  cv.part({ ol: 'line' }); cv.ell(...T([0, 0]), r * 0.64 * T.s, r * 0.64 * T.s, m, { bias: -0.22 });
  for (let i = n - 1; i >= 0; i--) { if (i % 6 === 5 || i === n - 1) cv.part({ ol: 'soft', cast: false }); cv.stroke([P[i + 1], P[i]], [R[i + 1], R[i]], m); if (i % 2 === 0) { const c = T([0, 0]), L = Math.hypot(P[i][0] - c[0], P[i][1] - c[1]) || 1, x = (P[i][0] - c[0]) / L, y = (P[i][1] - c[1]) / L; cv.crease([[P[i][0] - x * R[i], P[i][1] - y * R[i]], [P[i][0] + x * R[i], P[i][1] + y * R[i]]], 0.34, -0.32, { parts: [cv.cur] }); } }
}

// ───── ゆきあかりオオカミ: 月明かりの 色の 長い 毛。せなかに ふさの たてがみ、おでこに 三日月。足は 雪ぐつの ような 毛で 音を たてない
const YW = M6(['#7c84b4', '#aeb6d8', '#d8ddf0', '#f3f5fd', '#ffffff', '#ffffff'], '#3e426c', [-0.46, -0.16, 0.16, 0.5, 0.9]), YWF = M6(['#5e6490', '#858cb4', '#a8aecc', '#c6cbe0', '#e2e6f4', '#ffffff'], '#32365c'), YS = M6(['#6a78b8', '#93a2d8', '#bcc8f0', '#dfe7ff', '#ffffff', '#ffffff'], '#36407a'), MOONM = M6(['#c49a3c', '#e8c464', '#fbe49a', '#fff6cc', '#ffffff', '#ffffff'], '#6a5024');
const snowWolf = side({
  c: [8, -34], leg: 'paw', m: YW, far: YWF, paw: YW, pawFar: YWF, claw: M6(['#4a5078', '#70769c', '#9aa0c0', '#c4c8dc', '#eceef6', '#ffffff'], '#262a48'), sink: 13, fwd: 6, amp: (x, y, nx, ny) => (ny > 0.3 ? 2.6 : 0.8), gap: 4.6,
  body: [[-20, -44], [-21, -32], [-15, -23], [-4, -20.4], [8, -22], [20, -24], [32, -24], [38, -33], [37, -42], [28, -47], [14, -46.6], [0, -47], [-12, -49]],
  belly: [[[-19, -30], [-8, -25], [8, -26.4], [22, -28], [22, -18], [-18, -18]], YS],
  bulge: [[28, -35, 11, 12.4, 0.1], [-11, -35, 10, 12.6, 0.15]],
  legs: [{ h: [-5, -28], f: -2, F: true, r: [6.6, 4.4, 4], pw: 5.6 }, { h: [25, -30], f: 21, r: [8.6, 4.6, 4], pw: 5.6 }, { h: [-13, -28], f: -12.6, F: true, near: true, r: [7.4, 4.8, 4.4], pw: 6.4 }, { h: [29, -31], f: 30, near: true, r: [10, 5, 4.4], pw: 6.4 }],
  legX(cv, l, S, o) { const p = l.ank, m = o.near ? YW : YWF; for (const [x, y, a] of [[-4.4, -5, 1.9], [4.8, -5.4, 1.1], [0.4, -4.4, 1.5]]) tuft(cv, [p[0] + x * 0.8, p[1] + y + 1], a, 7.4, 2.6, m, { ol: 'soft' }); },
  tail(cv, B, S) { const w = S.sway * 2.4, P = [B([33, -40]), B([41, -42]), B([46 + w * 0.5, -52]), B([47.6 + w, -60])], t = rope(cv, P, [5, 8.6, 7.6, 3], YW), Q = t.P; for (const [i, a, L] of [[7, 0.5, 9], [10, 0.1, 9], [13, -0.3, 8], [9, -2.4, 7], [13, -2.2, 7]]) tuft(cv, Q[i], a, L, 3.4, YW, { ol: 'soft' }); furs(cv, [t.id], (p) => p, Q.filter((_, i) => i % 3 === 1).map(([x, y]) => [x - 1, y]), { a: -1, l: 6 }); tuft(cv, [P[3][0] - 1.6, P[3][1] + 9], -1.62, 15, 5.4, YW); tuft(cv, [P[3][0] - 2.6, P[3][1] + 6], -1.9, 8, 3.4, YS, { ol: 'soft' }); tuft(cv, [P[3][0] + 0.8, P[3][1] + 5], -1.45, 9, 3.4, YS, { ol: 'none' }); },
  back(cv, B, S) { const w = S.breath * 0.03 + S.hit * -0.1; for (const [x, y, a, L, r] of [[26, -44, -0.72, 11, 4], [19, -44, -0.8, 16, 4.6], [10, -44, -0.96, 21, 5.2], [1, -44, -1.1, 25, 5.6], [-8, -45, -1.2, 28, 6]]) { tuft(cv, B([x, y]), a + w, L, r, YW, { bend: 0.1 }); const c = Math.cos(a), s = Math.sin(a), e = B([x + c * L * 0.42, y + s * L * 0.42]); tuft(cv, e, a + w + 0.03, L * 0.52, r * 0.62, YS, { ol: 'none', bend: 0.08 }); } },
  skin(cv, B, S, all) { furs(cv, all, B, sprinkle(-16, -44, 34, -28, 8, 5, 9), { a: 0.5, l: 4, d: -0.2 }); for (const [x, y, a, L] of [[-8, -24, 1.9, 7], [0, -23, 1.7, 8], [9, -24, 1.5, 7]]) tuft(cv, B([x, y]), a, L, 3, YS, { ol: 'soft' }); },
  neck: { from: [-10, -38], mid: [-20, -42], to: [5, 3], r: [14, 13, 10], amp: 3, gap: 5, over(cv, B, S, T, id) { for (const [x, y, a, L] of [[-14, -33, 1.5, 11], [-20, -34, 1.8, 11], [-8, -36, 1.2, 10], [-17, -40, 1.6, 12], [-10, -44, 1.2, 10]]) tuft(cv, B([x, y]), a, L, 4, YW, { ol: 'soft' }); } },
  head: { x: -29, y: -46, s: 1,
    pre(cv, T) { for (const [x, y, a, L, r] of [[10, -5, -0.6, 17, 5], [7, -9, -1, 19, 5]]) tuft(cv, T([x, y]), a, L, r, YW); },
    paint(cv, T, S) { beastHead(cv, T, S, { m: YW, far: YWF, muz: YW, jaw: YS, snout: 9.6, cheek: 3.2, ruff: YW, ruffAmp: 3.4, ear: { h: 13, w: 5, in: YS }, iris: ['#5460b0', '#94a4f0', '#e8f0ff'], pupil: 'round', pr: 0.42, lid: 0.32, tilt: 0.22, ew: 6.4, eh: 6, line: '#2a2c50', brow: YS, marks(c, t, id) { stripe(c, id, t.all([[-0.4, 4.4], [4, 6.4], [8, 5.6]]), 0.9, YS); stripe(c, id, t.all([[0.6, 1.4], [5, 3], [9, 2]]), 0.8, YS); } }); const p = T([-3.4, -8.8]); cv.glaze(p[0], p[1], 5, 5, '#fff0a8', 0.5); cv.part({ ol: 'soft', cast: false }); cv.poly(crescent(p, 2.7, 2.7, 0.42), MOONM, { n: [-0.2, -0.3] }); } },
});
const snowFx = (g, S) => { g.ell(-4, -40, 44, 30, '#dfe6ff', 0.07 + S.breath * 0.02, true); twinkle([[-46, -27, 2.4, 0], [-38, -70, 1.6, 0.4], [30, -62, 1.8, 0.7], [44, -20, 1.4, 0.2]], '#f4f6ff')(g, S); for (let i = 0; i < 5; i++) { const p = (S.t + i * 0.2) % 1; g.ell(-44 + i * 22 + Math.sin(p * 6.28 + i) * 2, -66 + p * 58, 1.1, 1.1, '#ffffff', 0.8 * Math.sin(p * Math.PI), true); } };

// ───── もりかげオオカミ: 森の かげの 色。せなかに こけと 小さな 花、たてがみと しっぽは 葉、わき腹に 木もれ日の ような 光る つる
const FW = M6(['#12180e', '#1e2816', '#2f3b22', '#445234', '#667652', '#a4b48a'], '#0a0e08'), FWF = M6(['#0d120b', '#161d12', '#222c1a', '#323e28', '#4c5a3e', '#7c8a68'], '#070a06'), FWM = M6(['#2e3a24', '#445234', '#5c6c48', '#7a8c62', '#a2b488', '#dce8c4'], '#151c10'), VINE = M6(['#6ca83c', '#8cc858', '#a8e070', '#c8f094', '#eaffc8', '#ffffff'], '#24401a'), DLEAF = M6(['#1a3018', '#284822', '#3a642e', '#54843e', '#80ae60', '#c0dc98'], '#0e1a0c');
const woodWolf = side({
  c: [4, -46], leg: 'paw', m: FW, far: FWF, paw: FW, pawFar: FWF, claw: M6(['#4a5438', '#6c7a50', '#94a474', '#c0cea0', '#e8f2d0', '#ffffff'], '#1c2414'), sink: 20, amp: (x, y, nx, ny) => (ny > 0.4 ? 2 : 0.5), gap: 4,
  body: [[-28, -52], [-26, -40], [-18, -31], [-6, -30], [8, -34], [20, -36], [32, -37], [39, -46], [37, -57], [26, -61.6], [10, -59.6], [-4, -60.6], [-16, -65], [-25, -62]],
  belly: [[[-22, -36], [-8, -34.6], [8, -37], [22, -38], [20, -28], [-20, -26]], FWM],
  bulge: [[28, -48, 11.6, 13.6, 0.1], [-17, -48, 10, 14, 0.15]],
  legs: [{ h: [-13, -40], f: -18, F: true, r: [7, 3.8, 3.1], pw: 5 }, { h: [30, -42], f: 25, r: [9, 4, 3.1], pw: 5 }, { h: [-19, -40], f: -29, F: true, near: true, r: [7.4, 4, 3.2], pw: 5.4 }, { h: [28, -43], f: 15, near: true, r: [10, 4.2, 3.2], pw: 5.4 }],
  legX(cv, l, S, o) { if (!o.near) return; const p = l.ank; for (const [a, L] of [[-0.3, 8], [0.25, 7]]) leaf(cv, [p[0] + 2.6, p[1] - 1], a, L, 2, DLEAF, { ol: 'soft' }); },
  tail(cv, B, S) { const w = S.sway * 2.4, P = [B([36, -54]), B([44, -51]), B([50 + w * 0.5, -58]), B([56 + w, -70])], t = rope(cv, P, [4, 6.4, 5, 1.4], FW), Q = t.P, n = Q.length - 1; for (let i = 5; i <= n; i += 2) { const p = Q[i], q = Q[Math.max(0, i - 1)], a = Math.atan2(p[1] - q[1], p[0] - q[0]); for (const d of [-1, 1]) leaf(cv, p, a + d * 0.95, 11 - Math.abs(i - 12) * 0.36, 3.2, i % 4 === 1 ? DLEAF : FWM); } leaf(cv, Q[n], -1.1 + S.sway * 0.05, 8, 2.8, FWM); furs(cv, [t.id], (p) => p, Q.filter((_, i) => i % 3 === 1), { a: -0.9, l: 4 }); },
  skin(cv, B, S, all) { furs(cv, all, B, sprinkle(-22, -58, 36, -40, 8, 5.4, 6), { a: 0.35, l: 3.8, d: -0.2 }); },
  mid(cv, B, S) { // こけ・葉・花
    const pts = [[-20, -63.6], [-8, -61.6], [6, -59.8], [20, -61], [33, -60]], up = curve(pts, 7), n = up.length - 1, dn = up.map(([x, y], i) => [x, y + 3 + 6 * hash(i * 5 + 2) * Math.sin(Math.PI * clamp(i / n * 0.9 + 0.05)) * (i % 2 ? 1.1 : 0.5)]).reverse(), id = cv.part({ ol: 'line' });
    cv.poly([...up.map(([x, y], i) => [x, y - 0.8 - Math.abs(Math.sin(i * 0.7)) * 2.2]), ...dn].map((p) => B(p)), DLEAF, { n: 'sphere', cy: 0.6 }); for (let i = 1; i < n; i += 2) { const [x, y] = up[i]; cv.crease([B([x - 1.2, y + 0.4]), B([x, y + 1.8]), B([x + 1.2, y + 0.4])], 0.34, i % 4 === 1 ? 0.3 : -0.34, { parts: [id] }); }
    for (const [x, y, a, L] of [[-4, -62, -1.2, 9], [-1, -62, -0.7, 8], [17, -61, -1.3, 8], [20, -61, -0.8, 7]]) leaf(cv, B([x, y]), a + S.sway * 0.04, L, 2.5, L > 7.4 ? LEAF : DLEAF);
    for (const [x, y, r] of [[8, -61, 1.2], [27, -62, 1.1], [-12, -64, 1.1]]) { const p = B([x, y]); for (let k = 0; k < 5; k++) dot(cv, p[0] + Math.cos(k * 1.257 - 1.57) * 1.5 * r, p[1] + Math.sin(k * 1.257 - 1.57) * 1.5 * r, r, r, '#f4ffe4'); dot(cv, p[0], p[1], 0.8 * r, 0.8 * r, '#f0c84a'); }
  },
  over(cv, B, S) { // 光る つる（前の 絵の 線）
    const N = [[-18, -51], [-5, -56], [9, -52], [21, -56], [32, -49], [7, -42]].map(B), k = 1 + 0.12 * Math.sin(S.t * TAU);
    for (const [a, b, u] of [[0, 1, -2], [1, 2, 2], [2, 3, -2], [3, 4, 1.4], [2, 5, 1.6]]) { const p = N[a], q = N[b], m = [mix(p[0], q[0], 0.5) + (b === 5 ? u : 0), mix(p[1], q[1], 0.5) + (b === 5 ? 0 : u)]; cv.glaze(m[0], m[1], 8, 4, '#b8f070', 0.16 * k); cv.part({ ol: 'none', cast: false }); cv.stroke(curve([p, m, q], 5), 0.75, VINE, { n: [-0.3, -0.5] }); }
    [[-2.5, 6.4], [-1.5, 5.6], [-1.2, 6], [-1.7, 5.8], [-0.4, 6.4], [1.7, 6]].forEach(([a, L], i) => { const p = N[i]; cv.glaze(p[0], p[1], 5, 5, '#c8ff80', 0.3 * k); leaf(cv, [p[0] - Math.cos(a) * L * 0.3, p[1] - Math.sin(a) * L * 0.3], a, L * k, 2.1, VINE, { ol: 'soft' }); });
  },
  neck: { from: [-17, -50], mid: [-26, -58], to: [5, 3], r: [13, 11, 8.6], amp: 2.2, gap: 4.6, over(cv, B, S, T, id) { furs(cv, [id], B, [[-24, -52], [-28, -60], [-22, -46]], { a: 1.4, l: 4 }); [[-14, -64, 1.2, 12], [-18, -58, 1.35, 13], [-26, -50, 1.8, 11], [-13, -56, 1.1, 11], [-21, -51, 1.5, 12], [-16, -48, 1.25, 11]].forEach(([x, y, a, L], i) => leaf(cv, B([x, y]), a + S.sway * 0.03, L, 3.3, i % 2 ? FWM : DLEAF)); } },
  head: { x: -37, y: -69, s: 0.96,
    pre(cv, T, S) { for (const [x, y, a, L] of [[10, 1, 0.3, 12], [10, -5, -0.2, 12]]) leaf(cv, T([x, y]), a + S.sway * 0.03, L, 3.4, DLEAF); },
    paint(cv, T, S) { beastHead(cv, T, S, { m: FW, far: FWF, muz: FWM, jaw: FWM, snout: 10.6, cheek: 2.4, ear: { h: 13, w: 4.4, in: DLEAF }, iris: ['#4a8a1c', '#a4e04c', '#f0ffc0'], lid: 0.34, tilt: 0.28, ew: 6.2, eh: 5.4, line: '#0a0e08', white: '#e8f8c0', brow: FWM, marks(c, t, id) { stripe(c, id, t.all([[0, 2], [4, 3.4], [8, 2.6]]), 0.8, FWM); stripe(c, id, t.all([[-1, 5], [3, 6.8], [7, 6.4]]), 0.8, FWM); } }); leaf(cv, T([-0.6, -8]), -2.1, 6.4, 2.2, VINE); leaf(cv, T([-0.6, -8]), -1.2, 5.4, 1.9, VINE); } },
});
const woodFx = (g, S) => { for (const [x, y, p] of [[-48, -40, 0], [16, -78, 0.35], [50, -30, 0.6], [-2, -20, 0.8]]) { const k = (S.t + p) % 1, X = x + Math.sin(k * TAU) * 2, Y = y - k * 8; g.ell(X, Y, 2.4, 2.4, '#c8ff80', 0.5 * Math.sin(k * Math.PI), true); g.ell(X, Y, 0.8, 0.8, '#f8ffe0', 0.95 * Math.sin(k * Math.PI)); } if (S.hit) for (let i = 0; i < 6; i++) g.line([[-52 - i * 1.4, -78 + i * 6], [-34 - i, -80 + i * 6.4]], '#c8f094', 0.7, 2); };

// ───── ひつじの 顔（まえむき ぎみ）。o: m（顔）, muz, wool, horn, ear, iris, lid, shut, fringe, chew
function sheepFace(cv, T, S, o) {
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.4 + S.hurt * 2, w = o.earW || 1, i = cv.part({ ol: 'line' }), E = o.drop ? [[6, -4], [12, -4 + e], [15.4 * w, 2 + e], [14.6 * w, 8 + e], [11, 5 + e], [6.4, 1]] : [[6, -3], [12, -4 + e], [15.4 * w, 0 + e], [11.4, 3.4 + e], [6, 1.4]]; cv.poly(shape(T.all(E.map(([x, y]) => [d * x, y])), 3), o.ear || o.m, { n: 'sphere' }); cv.part({ ol: 'soft', clip: i, cast: false }); cv.poly(shape(T.all(E.map(([x, y]) => [d * mix(11.4, x, 0.5), mix(1 + e * 0.8, y, 0.5)])), 3), o.earIn || PINK, { n: [0.1, 0.1] }); }
  const id = cv.part({ ol: 'line' }), c = T([-1, 0]); cv.poly(shape(T.all(mirror(o.half || [[0, -10], [6.6, -9], [9.8, -3], [8.8, 3.4], [6, 8.6], [0, 10.2]])), 4), o.m, { n: 'sphere', sph: [c[0], c[1], 12, 12] });
  cv.part({ ol: 'none', clip: id, cast: false }); { const p = T([0, 6.4]); cv.ell(p[0], p[1], 5.8 * T.s, 4.8 * T.s, o.muz); }
  if (o.eyes !== false) for (const d of [-1, 1]) { const p = T([d * (o.ex || 4.6), -1.2]); if (o.sleep && !S.hurt && !S.wind && !S.hit) ink(cv, curve([[p[0] - 2.8, p[1]], [p[0], p[1] + 1.9], [p[0] + 2.8, p[1]]], 5), o.rim || '#120e1e', 4); else eyeOf(cv, S, p, (o.ew || 5.6) * T.s, (o.eh || 6.2) * T.s, d, { iris: o.iris, pupil: o.pupil || 'bar', pr: o.pr || 0.42, lid: o.lid ?? 0.3, tilt: o.tilt ?? -0.06, rim: o.rim || '#120e1e', white: o.white || '#fffaf0' }); }
  for (const d of [-1, 1]) blush(cv, ...T([d * 6.8, 3.4]), 2.1, 1.4, o.cheek || '#ff9ab8', 0.6);
  cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[-2.2, 2.8], [0, 2.2], [2.2, 2.8], [1, 4.8], [-1, 4.8]]), 3), o.nose || PINK, { n: 'sphere' }); if (o.mouth !== false) mouth(cv, S, T([0, 6.6]), 2, { cat: true, col: o.rim || '#2a2238' });
  return id;
}


// ───── むらさき雲ひつじ: 上へ もりあがる 雲の 毛。下は むらさきの きりに なって ながれる。足は 小さく、目は とじかけ
const VC = M6(['#9078c0', '#b8a2de', '#d8c8f2', '#efe6ff', '#fbf7ff', '#ffffff'], '#58427e', [-0.44, -0.12, 0.2, 0.56, 0.92]), VC2 = M6(['#7e62b4', '#a088d0', '#c0ace6', '#dccff6', '#f4eeff', '#ffffff'], '#4a3474'), VF = M6(['#2a2434', '#40384a', '#5a5064', '#786e82', '#a094aa', '#d8d0e0'], '#18141e'), VFF = M6(['#1e1a28', '#2e2838', '#423a4c', '#5c5266', '#82788c', '#b8b0c0'], '#100e16'), VH = M6(['#6a4a94', '#8c6ab8', '#b090d6', '#d0b6ec', '#ecdcfc', '#ffffff'], '#3a2456');
const wisp = (cv, B, S, x, y, L, r, m, d = 1) => { const id = cv.part({ ol: 'line' }), w0 = S.sway * 1.4; for (const [u, v, k] of [[1.12, -0.3, 0.42], [0.86, -0.06, 0.66], [0.5, 0.1, 0.86], [0.1, 0, 1]]) { const p = B([x + d * L * u + w0 * u, y + L * v]); cv.ell(p[0], p[1], r * k, r * k * 0.86, m, { bulge: 0.8 }); cv.crease(curve([[p[0] - r * k * 0.5, p[1] + r * k * 0.1], [p[0], p[1] + r * k * 0.46], [p[0] + r * k * 0.5, p[1] - r * k * 0.1]], 4), 0.4, -0.24, { parts: [id] }); } };
const violetSheep = side({
  c: [4, -39], leg: 'paw', m: VF, far: VFF, sink: 5, nod: 5, fwd: 4, legsUnder: true,
  shell(cv, B, S) {
    wisp(cv, B, S, 24, -20, 20, 8, VC2); wisp(cv, B, S, 30, -32, 12, 6.4, VC); wisp(cv, B, S, -18, -18, 16, 6.4, VC2, -1);
    const k = S.breath * 0.5, id = wool(cv, B, [[4, -40, 24], [16, -38, 19], [-10, -40, 19], [-16, -50, 11.6], [-4, -57, 13 + k], [11, -56, 12 + k], [23, -49, 11.6], [29, -38, 9.6 + k], [-23, -40, 9.6], [6, -47, 12], [-9, -45, 11], [18, -40, 11], [24, -29, 10], [4, -34, 11], [-16, -28, 10]], VC, { globe: [2, -40, 34, 30], cd: -0.3, curls: [[-5, -56, 7, 0.3, 1], [11, -55, 6.2, 2.6, -1], [23, -48, 5.6, 0.4, 1], [4, -45, 6.4, 2.6, -1], [19, -38, 5.8, 0, 1], [3, -33, 6, 2.8, -1], [-12, -43, 5.6, 0.3, 1]] });
    const lo = wool(cv, B, [[-18, -22, 7.4], [-8, -19, 8], [3, -18, 8], [14, -19, 8], [23, -23, 7]], VC2, { curls: [[-8, -19, 4.4, 0.4, 1], [3, -18, 4.4, 2.6, -1], [14, -19, 4.4, 0.4, 1]], cw: 0.4 });
    for (const [x, y, r] of [[-10, -60, 6], [8, -58, 6], [2, -44, 8]]) { const p = B([x, y]); cv.glaze(p[0], p[1], r * 1.4, r, '#ffffff', 0.4, { parts: [id] }); }
    return [id, lo];
  },
  legs: [[-7, -4, true, false], [20, 21, false, false], [-18, -19, true, true], [10, 10, false, true]].map(([h, f, F, n]) => ({ h: [h, -16], f, F, near: n, soft: false, r: [4, 3.7, 3.4], pw: 4.4 })),
  head: { x: -31, y: -45, s: 1.06, paint(cv, T, S) {
    sheepFace(cv, T, S, { m: VF, muz: M6(['#5a4c66', '#74647e', '#92829c', '#b2a4ba', '#d6cadc', '#ffffff']), ear: VF, earIn: VH, drop: true, iris: ['#6a3aa8', '#b080e8', '#ecd4ff'], lid: 0.5, tilt: -0.14, nose: VH, cheek: '#d89aff', rim: '#1a1424' });
    for (const d of [-1, 1]) coil(cv, at(...T([d * 9.6, -9]), 0.5, 1, -d), 7, VH, { turn: 5.8, w: 0.4 });
    wool(cv, (q) => T(q), [[-5, -11, 4.8], [5, -11, 4.8], [-1, -16, 6.4], [3, -20, 3.4], [0, -10, 5]], VC, { curls: [[-1, -15, 4, 0.4, 1]], cw: 0.4 });
  } },
});
const violetFx = (g, S) => { for (const [x, y, r, p] of [[-44, -14, 4, 0], [40, -12, 4.4, 0.5], [14, -8, 3.6, 0.25]]) { const k = Math.sin((S.t + p) * TAU); g.ell(x + k * 2, y, r * 1.9, r * 0.7, '#cdb0f4', 0.4, true); } for (const p of [0, 0.5]) { const k = (S.t + p) % 1, a = Math.sin(k * Math.PI) * (S.hit ? 1 : 0.7), q = S.hit ? 2 : 1; g.ell(-43 - k * 7, -40 - k * 9, (2 + k * 3) * q * 0.8, (1.5 + k * 2.2) * q * 0.8, '#e6d4ff', a, true); } };

// ───── つきわたひつじ: 月の わたを たっぷり せおう。わたの 実の がく、月の 形の つの、うっとり とじた 目
const MW = M6(['#c0a868', '#e0cf9c', '#f4ead0', '#fffaec', '#ffffff', '#ffffff'], '#6a5a34', [-0.46, -0.16, 0.16, 0.5, 0.9]), MW2 = M6(['#c89c3c', '#e6c260', '#f8dc8c', '#fff0bc', '#fffbe8', '#ffffff'], '#6a4c1c'), MF = M6(['#38342a', '#504a3c', '#6c6552', '#8a836e', '#b0aa94', '#dedaca'], '#1e1b14'), MFF = M6(['#2a271f', '#3c382d', '#524c3e', '#6c6553', '#908a76', '#c0baa8'], '#16140e'), HUSK = M6(['#5a3a1c', '#7c5428', '#a07038', '#c09054', '#dcb884', '#f8e8c8'], '#321e0e');
// わたの 実: ふわふわの たま 4つ ＋ 5まいの がく
function boll(cv, p, r, a = 0) { for (const k of [-1.1, -0.37, 0.37, 1.1]) { const T = at(p[0], p[1], a + Math.PI + k); cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[-r * 0.3, 0], [-r * 0.26, -r * 0.7], [0, -r * 1.24], [r * 0.26, -r * 0.7], [r * 0.3, 0]]), 3), HUSK, { n: 'sphere' }); } const id = cv.part({ ol: 'soft', cast: true }); for (const k of [-1.9, -0.65, 0.65, 1.9, 9]) { const q = k > 8 ? 0 : r * 0.5; cv.ell(p[0] + Math.sin(a + k) * q, p[1] - Math.cos(a + k) * q, r * 0.62, r * 0.6, MW, { bulge: 0.8 }); } return id; }
const moonSheep = side({
  c: [4, -39], leg: 'paw', m: MF, far: MFF, sink: 5, nod: 5, fwd: 5, legsUnder: true,
  shell(cv, B, S) {
    const k = S.breath * 0.5, id = wool(cv, B, [[4, -36, 23], [16, -35, 18], [-10, -35, 18], [-20, -40, 10.6], [-15, -49, 11], [30, -36, 9.6 + k], [25, -46, 10.6], [25, -25, 9.4], [-19, -26, 9.4], [-6, -22, 9.4], [7, -21, 9.4], [18, -22, 9], [4, -38, 11], [-6, -34, 10.6], [15, -36, 11]], MW, { globe: [4, -36, 34, 28], cd: -0.26, curls: [[-17, -40, 5, 0.3, 1], [3, -37, 6, 2.6, -1], [17, -35, 5.8, 0, 1], [27, -38, 4.8, 0.6, 1], [-7, -30, 5.2, 0.3, 1], [8, -24, 5, 2.6, -1], [-19, -26, 4.4, 0.3, 1], [22, -25, 4.6, 0.4, 1]] });
    // せなかに せおった わたの 山（三日月の 形の 光）
    const top = wool(cv, B, [[-10, -57, 9.6 + k], [2, -61, 10.4 + k], [14, -58, 9.6 + k], [22, -52, 7.6], [-17, -51, 7], [3, -52, 11], [-6, -50, 9], [13, -50, 9]], MW, { bulge: 0.8, curls: [[-10, -56, 5.4, 0.3, 1], [2, -60, 5.8, 2.6, -1], [14, -57, 5.4, 0.3, 1]], cw: 0.46 });
    const c = B([4, -42]); cv.glaze(c[0], c[1], 13, 13, '#ffe28a', 0.34, { parts: [id, top] });
    cv.part({ ol: 'none', clip: [id, top], cast: false }); cv.poly(crescent(c, 9.4, 2.5, 0.44), MW2, { n: 'sphere' });
    for (const [x, y, r, a] of [[24, -30, 5.4, 0.5], [-15, -32, 5, -0.4], [21, -56, 5, 0.5], [-9, -60, 4.6, -0.4]]) boll(cv, B([x, y]), r, a);
    return [id, top];
  },
  legs: [[-7, -5, true, false], [22, 22, false, false], [-18, -18, true, true], [11, 11, false, true]].map(([h, f, F, n]) => ({ h: [h, -15], f, F, near: n, soft: false, r: [4, 3.7, 3.4], pw: 4.4 })),
  tail(cv, B, S) { boll(cv, B([39 + S.sway * 0.6, -36]), 5.6, 1.4); },
  head: { x: -31, y: -44, s: 1.06, paint(cv, T, S) {
    for (const d of [-1, 1]) { const p = T([d * 11.6, -9.4]); cv.glaze(p[0], p[1], 9, 9, '#ffe48a', 0.3); cv.part({ ol: 'line' }); cv.poly(crescent(p, 7.6, d > 0 ? 0.9 : 2.24, 0.42), MW2, { n: 'bevel', bw: 1.8 }); }
    sheepFace(cv, T, S, { m: MF, muz: M6(['#6a6250', '#857d68', '#a49c86', '#c4bda8', '#e2dcca', '#ffffff']), ear: MF, earIn: MW2, sleep: true, iris: ['#8a6a1c', '#e0b848', '#fff0b0'], lid: 0.4, cheek: '#ffb070', rim: '#17140e' });
    wool(cv, (q) => T(q), [[-6, -10, 4.6], [6, -10, 4.6], [-2.6, -14.4, 5.4], [3, -14.8, 5.2], [0, -9.4, 5]], MW, { curls: [[0, -13, 4, 0.4, 1]], cw: 0.4 });
  } },
});
const moonFx = (g, S) => { g.ell(4, -44, 34, 26, '#fff0b8', 0.09 + S.breath * 0.03, true); for (const [x, y, p] of [[-46, -20, 0], [42, -50, 0.4], [30, -72, 0.7], [-24, -74, 0.2]]) { const k = (S.t + p) % 1, a = Math.sin(k * Math.PI); g.ell(x + Math.sin(k * TAU) * 3, y - k * 5, 2.2, 1.9, '#fffbe8', 0.85 * a); g.ell(x + Math.sin(k * TAU) * 3 - 0.8, y - k * 5 - 0.8, 1.2, 1.1, '#ffffff', a); } if (S.hit) for (let i = 0; i < 6; i++) g.ell(-46 - (i % 3) * 3, -56 + i * 6, 2.8, 2.4, '#fff8dc', 0.85); };

// ───── 高原ヒツジ: 毛が のびすぎて 目が 見えない。まきげの ふさが たれ、口に 草。くびに すず
const PW = M6(['#a49a84', '#cac0aa', '#e6decb', '#f8f3e6', '#ffffff', '#ffffff'], '#564c3c', [-0.46, -0.16, 0.18, 0.54, 0.9]), PF = M6(['#26231f', '#3a3631', '#514c45', '#6e6860', '#968f85', '#ccc6bc'], '#131110'), PFF = M6(['#1b1917', '#2a2724', '#3c3834', '#544f49', '#766f67', '#a8a198'], '#0d0c0b'), PH = M6(['#7c6640', '#a08858', '#c4ae7c', '#dcccA0'.toLowerCase(), '#f2e8cc', '#ffffff'], '#443620');
// まきげの ふさ（ねもと → 下。たまが つながる）
function ringlet(cv, p, L, r, m, k = 0, o = {}) { const n = Math.max(2, Math.round(L / (r * 1.15))), id = cv.part({ ol: o.ol || 'soft', cast: o.cast ?? true }); for (let i = n - 1; i >= 0; i--) { const u = i / n, x = p[0] + Math.sin(i * 1.9 + k) * r * 0.24 + (o.dx || 0) * u, y = p[1] + L * u, q = r * (1 - u * 0.42); cv.ell(x, y, q, q * 0.86, m, { bulge: 0.76 }); cv.crease(curve([[x - q * 0.8, y + q * 0.1], [x, y + q * 0.62], [x + q * 0.8, y - q * 0.1]], 4), 0.42, -0.26, { parts: [id] }); } return id; }
const grassy = (cv, p, l, S) => { for (const [dx, dy, a, L, w] of l) leaf(cv, [p[0] + dx, p[1] + dy], a + S.sway * 0.05, L, w, LEAF, { ol: 'line' }); };
const hillSheep = side({
  c: [6, -48], leg: 'paw', m: PF, far: PFF, sink: 7, nod: 6, fwd: 5, legsUnder: true,
  shell(cv, B, S) {
    const k = S.breath * 0.6, id = wool(cv, B, [[4, -48, 28], [20, -46, 22], [-14, -48, 22], [-20, -63, 12], [-6, -70, 13.6 + k], [10, -69, 13 + k], [25, -61, 13], [35, -48, 11 + k], [-28, -50, 11], [6, -56, 13], [-10, -54, 13], [22, -48, 13], [32, -35, 11], [6, -42, 13]], PW, { globe: [4, -48, 42, 34], cd: -0.3, curls: [[-7, -69, 7, 0.3, 1], [10, -67, 6.8, 2.6, -1], [26, -60, 6.4, 0.4, 1], [6, -55, 6.8, 2.6, -1], [22, -47, 6.6, 0, 1], [35, -46, 5, 0.5, 1], [-11, -54, 6.4, 0.3, 1]] });
    const Q = (x, y, L, r, i) => ringlet(cv, B([x, y]), L, r, PW, i, { dx: S.sway * 0.5 });
    [[33, -34, 12, 5.4], [-24, -38, 14, 5.4], [25, -36, 16, 6], [-16, -38, 18, 6], [15, -38, 18, 6.2], [-6, -37, 18, 6.2], [5, -38, 19, 6.4]].forEach(([x, y, L, r], i) => Q(x, y, L, r, i));
    [[29, -48, 12, 5.6], [-20, -52, 12, 5.6], [-1, -52, 12, 6], [12, -51, 12, 6]].forEach(([x, y, L, r], i) => Q(x, y, L, r, i * 2 + 1));
    return [id];
  },
  legs: [[-8, -7, true, false], [24, 25, false, false], [-22, -22, true, true], [12, 12.6, false, true]].map(([h, f, F, n]) => ({ h: [h, -20], f, F, near: n, soft: false, r: [4.6, 4.2, 3.8], pw: 5 })),
  tail(cv, B, S) { ringlet(cv, B([45 + S.sway, -48]), 9, 4.6, PW, 1, { ol: 'line' }); },
  mid(cv, B, S) { grassy(cv, B([16, -78]), [[0, 0, -1.9, 10, 1.8], [1, 0, -1.2, 11, 1.8]], S); },
  head: { x: -38, y: -56, s: 1.16, paint(cv, T, S) {
    for (const d of [-1, 1]) coil(cv, at(...T([d * 10.6, -7.6]), 0.4, 1, -d), 7.4, PH, { turn: 6 });
    sheepFace(cv, T, S, { m: PF, muz: M6(['#4c463f', '#68625a', '#8a8379', '#aca59a', '#d2ccc2', '#ffffff']), ear: PF, earIn: PH, drop: true, eyes: false, nose: M6(['#c08a5c', '#dcaa7c', '#f0c89c', '#fce0c0', '#fff2e0', '#ffffff'], '#5a3a20'), cheek: '#ff9a7a', rim: '#17120e', mouth: S.open > 0.3 || S.hurt > 0 });
    // 目を かくす まえがみ
    for (const [x, y, L, r] of [[-8.4, -8, 7, 3.6], [8.4, -8, 7, 3.6], [-4.6, -8.4, 9.6, 3.9], [4.6, -8.4, 9.6, 3.9], [0, -8.4, 8.6, 4]]) ringlet(cv, T([x, y]), L * 1.12, r * 1.16, PW, x);
    wool(cv, (q) => T(q), [[-6, -12, 5.4], [6, -12, 5.4], [0, -16.4, 7], [0, -11, 6]], PW, { curls: [[0, -15, 4.6, 0.4, 1], [-6, -12, 2.8, 2.6, -1], [6, -12, 2.8, 0.4, 1]], cw: 0.42 });
    // 口に くわえた 草と 花
    if (S.open <= 0.3 && !S.hurt) { const p = T([1, 7.6]), a = S.breath * 0.12; ink(cv, curve([T([-3.4, 7.4]), T([0, 8.4]), T([3.4, 7.4])], 4), '#17120e', 3); leaf(cv, p, 2.7 + a, 10, 1.7); leaf(cv, p, 3.05 + a, 12, 1.8); limb(cv, curve([p, [p[0] - 6, p[1] + 3.4], [p[0] - 11, p[1] + 5 + a * 6]], 4), 0.7, LEAF, { cast: false }); const f = [p[0] - 11.6, p[1] + 5.4 + a * 6]; for (let i = 0; i < 5; i++) dot(cv, f[0] + Math.cos(i * 1.257) * 1.9, f[1] + Math.sin(i * 1.257) * 1.9, 1.3, 1.3, '#ffffff'); dot(cv, f[0], f[1], 1.1, 1.1, '#f4b83a'); }
    { const p = T([5.4, 13]); limb(cv, [[p[0] - 9, p[1] - 2], [p[0] - 2, p[1] + 0.6], [p[0] + 6, p[1] - 2]], 1.5, M6(['#7a2018', '#a43224', '#cc4a34', '#e46a50', '#f8a08a', '#ffe0d4'], '#42100c')); ball(cv, [p[0] - 1, p[1] + 4 + S.sway * 0.3], 3.8, 3.8, gold); const b = cv.cur; crack(cv, b, [[p[0] - 4.6, p[1] + 4.6], [p[0] + 2.6, p[1] + 4.6]], 0.4); dot(cv, p[0] - 1, p[1] + 6.2, 0.9, 0.8, '#3a2208'); }
  } },
});
const hillFx = (g, S) => { for (const p of [0, 0.5]) { const k = (S.t + p) % 1, x = -48 + p * 100 + k * 5, y = -20 + p * 6 + k * 10; g.line([[x, y], [x + 2.6, y - 1.6]], '#a8dc6c', 0.9 * Math.sin(k * Math.PI), 3); } };

// ───── ほしのこひつじ: 子羊。すらっと した 長い 足、上を 見る 大きな 目。あわい 青むらさきの 毛に 星が すむ
const LB = M6(['#4c58a0', '#6672bc', '#8490d4', '#a4aeE6'.toLowerCase(), '#ccd4f8', '#ffffff'], '#2a3064', [-0.42, -0.06, 0.38, 0.74, 0.95]), LF = M6(['#22243c', '#343754', '#4a4d6e', '#66698c', '#9094b4', '#ccd0e6'], '#12142a'), LFF = M6(['#1a1c30', '#282a44', '#393c5a', '#505374', '#747898', '#a8acc8'], '#0e1020'), LH = M6(['#24388c', '#3650b0', '#4e6cd0', '#7492ea', '#a8c0fa', '#ffffff'], '#141f54'), LHOOF = M6(['#120e14', '#1e1a24', '#302a38', '#4a4254', '#746c80', '#b8b0c4'], '#0a080c'), SOCK = M6(['#6a74a8', '#8e98c8', '#b4bee4', '#d6def6', '#f4f8ff', '#ffffff'], '#363c68');
const starLamb = side({
  c: [8, -58], leg: 'hoof', hoofM: LHOOF, m: LF, far: LFF, sink: 18, legsUnder: true, fwd: 6,
  shell(cv, B, S) {
    const k = S.breath * 0.5, id = wool(cv, B, [[8, -58, 26], [24, -58, 20], [-8, -60, 20], [-9, -78, 12], [7, -81, 12.6 + k], [22, -77, 12.6 + k], [35, -68, 12], [-20, -68, 12], [39, -55, 9.6], [16, -68, 13], [-2, -68, 13], [30, -61, 12], [-19, -54, 12], [33, -46, 11.6], [8, -56, 13], [-7, -54, 12], [22, -52, 13], [-15, -43, 11], [24, -39, 11], [10, -36, 11.6], [-4, -38, 11.6]], LB, { globe: [8, -58, 42, 34], cd: -0.3, curls: [[-8, -76, 6, 0.4, 1], [8, -79, 6.4, 2.4, -1], [24, -75, 6.2, 0.2, 1], [36, -64, 5.6, 2.8, -1], [16, -65, 6, 0.4, 1], [-1, -65, 6.4, 2.6, -1], [22, -51, 6, 0, 1], [6, -52, 6, 2.8, -1], [-17, -55, 5.6, 0.2, 1], [33, -46, 5.4, 0.6, 1], [11, -36, 5.8, 2.8, -1], [-6, -40, 5.6, 0.2, 1]] });
    [[-6, -77, 4.4, 0], [12, -79, 4.8, 0.3], [29, -72, 4.4, 0.6], [2, -61, 5.6, 0.15], [18, -57, 3, 0.75], [-14, -62, 3, 0.45], [33, -53, 3.2, 0.9], [8, -44, 3.4, 0.55], [-10, -47, 2.4, 0.2]].forEach(([x, y, r, p]) => { const q = B([x, y]), e = r * (1 + 0.14 * Math.sin((S.t + p) * TAU)); cv.glaze(q[0], q[1], e * 1.7, e * 1.7, '#e8ecff', 0.55, { parts: [id] }); starAt(cv, q, e, { five: r > 4, m: r > 4 ? GLOWY : silver, ol: r > 4 ? 'line' : 'none', q: 0.34 }); });
    return [id];
  },
  legs: [{ h: [-10, -36], f: -11, F: true, r: [4.4, 3, 2.7], hw: 3.6 }, { h: [28, -36], f: 29, r: [4.4, 3, 2.7], hw: 3.6 }, { h: [-21, -36], f: -23.6, F: true, near: true, soft: false, r: [4.6, 3.2, 2.8], hw: 3.8 }, { h: [18, -36], f: 17, near: true, soft: false, r: [4.6, 3.2, 2.8], hw: 3.8 }],
  legX(cv, l, S, o) { const p = l.ank; const q = cv.part({ ol: 'soft', cast: false }); for (const [x, y, r] of [[-2, -4, 2.9], [2, -4.4, 2.9], [0, -2.6, 3]]) cv.ell(p[0] + x, p[1] + y, r, r * 0.9, o.near ? SOCK : LB, { bulge: 0.8 }); void q; },
  tail(cv, B, S) { const p = B([49 + S.sway * 0.8, -56]); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 5, 7, LB, { rot: -0.4 }); starAt(cv, [p[0] + 1, p[1] + 1], 2.6, { m: silver }); },
  head: { x: -36, y: -66, s: 1.12, rot: 0.1, paint(cv, T, S) {
    { const e = S.ear * 1.6 + S.hurt * 4, i = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[3, -4], [12, -4 + e], [18, 3 + e], [16, 8 + e], [9, 4 + e], [3, 2]]), 3), LF, { n: 'sphere' }); cv.part({ ol: 'soft', clip: i, cast: false }); cv.poly(shape(T.all([[8, -1 + e * 0.6], [13, 1 + e], [16, 5 + e], [10, 3 + e]]), 3), PINK, { n: [0.1, 0.1] }); }
    if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-13, 8], [-4, 6], [0, 8], [-4, 11 + S.open * 2], [-11, 12 + S.open * 2]]), 3), SOCK, { n: 'sphere' }); }
    const id = cv.part({ ol: 'line' }), c = T([-2, 0]); cv.poly(shape(T.all([[-1, -10.4], [6, -9.4], [10, -3], [9, 5], [3, 9.6], [-4, 10], [-9, 10.4], [-13, 9], [-14.4, 5.4], [-13, 1.4], [-10, -2.4], [-6.4, -7.6]]), 4), LF, { n: 'sphere', sph: [c[0], c[1], 14, 12] });
    cv.part({ ol: 'none', clip: id, cast: false }); { const p = T([-10.4, 6.4]); cv.ell(p[0], p[1], 6.4, 5.6, M6(['#565a7e', '#70749a', '#9094b6', '#b2b6d2', '#d8dcee', '#ffffff']), { rot: 0.2 }); }
    dot(cv, ...T([-12.8, 4.4]), 0.9, 0.7, '#14142a', -0.5); ink(cv, T.all(curve([[-13.4, 7], [-10, 8], [-6.4, 6.4]], 4)), '#14142a', 3);
    const p = T([-3.4, -1.4]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 3, 1, '#c8d4ff'); else eye(cv, p[0], p[1], 7.6, 8.6, { side: 1, iris: ['#2c3c9c', '#6c8cf0', '#d8e6ff'], pupil: 'round', pr: 0.46, lid: 0.08 + (S.wind || S.hit ? 0.2 : 0), tilt: S.wind || S.hit ? 0.14 : -0.06, ir: 0.9, bold: true, shut: S.shut, look: [0.1, -0.5] }); if (!S.shut && !S.hurt) starAt(cv, [p[0] + 1, p[1] - 1.6], 1.7, { m: flat('#ffffff'), q: 0.3 });
    blush(cv, ...T([-3, 5]), 2.6, 1.7, '#ff9ac0', 0.6);
    wool(cv, (q) => T(q), [[-4.4, -10.6, 4.4], [1.4, -13.6, 5.2], [7, -11.4, 4.6], [2, -9.4, 4.6]], LB, { curls: [[1.4, -13, 3.4, 0.4, 1]], cw: 0.4 });
    coil(cv, at(...T([9.6, -5.6]), T.rot + 0.3, 1.08), 8.6, LH, { turn: 5.6, w: 0.4 });
  } },
});
const lambFx = (g, S) => { const k = 0.8 + 0.2 * Math.sin(S.t * TAU); g.ell(48, -95, 9 * k, 9 * k, '#c8d4ff', 0.4, true); g.star(48, -95, 6.4 * k, '#ffffff', 1, '#c4d0ff'); twinkle([[-46, -92, 2.2, 0.5], [-8, -100, 2, 0.2], [55, -44, 2, 0.75]], '#dfe6ff')(g, S); if (S.hit) for (let i = 0; i < 4; i++) g.star(-50 - i * 1.4, -76 + i * 9, 2.4, '#ffffff'); };

export const D2I = {
  c10b_wolf: { size: [50, 38], u: 2, pad: [5, 4], kind: 'bite', paint: snowWolf, over: snowFx },
  c12a_wolf: { size: [60, 50], u: 2, pad: [6, 2], kind: 'bite', paint: woodWolf, over: woodFx },
  c10c_sheep: { size: [52, 44], u: 2, pad: [4, 2], kind: 'cast', paint: violetSheep, over: violetFx },
  c12a_sheep: { size: [52, 44], u: 2, pad: [4, 2], kind: 'cast', paint: moonSheep, over: moonFx },
  c13c_sheep: { size: [62, 53], u: 2, pad: [4, 2], kind: 'cast', paint: hillSheep, over: hillFx },
  c11a_ram: { size: [60, 58], u: 2, pad: [4, 2], kind: 'cast', paint: starLamb, over: lambFx },
};

