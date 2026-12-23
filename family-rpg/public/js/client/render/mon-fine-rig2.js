// 魔物の ほねぐみ その2: 鳥（まえむき）・長い 体（よこむき）・かぶと虫・ガ（まえむき）・まえむきの 人
//   どれも (cv, S) => {} を かえす。色（ざいしつ）と、かざりの フックだけ 1ぴきずつ わたす。使いかたの 見本は mon-fine-set2.js
import { M6, tone, shape, curve, mirror, at, lock, eye, ink, dot, wing, scales, ouch, claw as clawM, mix, arc } from './mon-fine-kit.js';
import { tube } from './mon-fine-rig.js';

const gold = tone('gold');
export const BEAK = M6(['#a4560e', '#d28420', '#f4b03c', '#ffd26c', '#fff0b4', '#ffffff'], '#5e300c');
// 目の ひとつ（当てられた・とじる も ふくむ）
export function eyeOf(cv, S, p, w, h, d, o) { if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], w * 0.42, d, o.rim || '#1a1026', 3); } else eye(cv, p[0], p[1], w, h, { side: d, pr: 0.5, ir: 0.86, look: [-d * 0.2, 0.08], bold: true, shut: S.shut, ...o, lid: (o.lid ?? 0.2) + (S.wind || S.hit ? 0.06 : 0) }); }

// ───────────── 鳥 ─────────────
// o: m, dark（つばさ・お）, chest, tip（はねの さき）, len（つばさの ながさ）, a（むき）, iris, beak:[はば, ながさ], beakM, legs（false … なし）, eyeW・eyeH・lid・tilt, s, y
//    crest(cv, H, S), wingX(cv, d, W, S)（つばさの かざり）, chestX(cv, U, S, id), faceX(cv, H, S), tail(cv, U, S)
export function bird(o) {
  const s = o.s || 1;
  return (cv, S) => {
    const dn = S.down, by = (-S.breath * 1 + S.wind * 2.4 - S.hit * 2.4 + S.hurt * 2 + dn * 9 + (o.y || 0)), lx = S.hurt * 2.4, U = (x, y) => [x * s + lx, y * s + by], a = (o.a ?? -0.34) - S.flap * 0.32 - S.wind * 0.3 + S.hit * 0.3 + dn * 1;
    if (o.tail) o.tail(cv, U, S); else for (const x of [-6.4, 6.4, -3, 3, 0]) { const i = cv.part({ ol: 'line' }); cv.stroke([U(x * 0.5, -14), U(x * 1.1, -6), U(x * 1.5 + S.sway * 0.6, 0)], [3.6 * s, 3 * s, 1.2 * s], x ? o.dark : o.m); cv.crease([U(x * 0.6, -11), U(x * 1.35, -2)], 0.3, -0.34, { parts: [i] }); }
    for (const d of [-1, 1]) { const w = wing(cv, U(d * 9.6, -35), a, (o.len || 34) * s, d, { m: o.dark, m2: o.m, m3: o.m, tip: o.tip, n: o.n || 8, sweep: o.sweep ?? 1.35, bias: d > 0 ? -0.06 : 0.02 }); o.wingX?.(cv, d, w, S, U(d * 9.6, -35)); }
    if (o.legs !== false) for (const d of [-1, 1]) { const p = U(d * 6.4, -7), dn2 = Math.min(p[1], -4.4); cv.part({ ol: 'line' }); cv.stroke([U(d * 6, -13), [p[0], dn2]], [2.8 * s, 1.5 * s], o.legM || BEAK); for (const k of [-3, 0, 3]) lock(cv, [p[0], dn2], [p[0] + k * 0.7, dn2 + 2], [p[0] + k * 1.2, dn2 + 4.4], 1.4, o.legM || BEAK, { ol: 'line', tip: 0.25 }); }
    const id = cv.part({ ol: 'line' }), c = U(-1, -27); cv.poly(shape(mirror([[0, -47], [10, -45], [14.6, -36], [15.2, -25], [11.4, -13.6], [4.4, -8.8], [0, -8]]).map((p) => U(...p)), 4), o.m, { n: 'sphere', sph: [c[0], c[1], 17.4 * s, 23 * s] });
    const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(mirror([[0, -38], [8, -37], [10.4, -26], [7, -14], [0, -10.6]]).map((p) => U(...p)), 4), o.chest, { n: 'sphere', cx: 0.8 });
    for (const [x, y] of [[-5, -22], [0, -21], [5, -22], [-2.6, -17.4], [2.6, -17.4], [-6, -27], [6, -27], [0, -27], [-3, -32], [3, -32]]) cv.crease(curve([U(x - 1.8, y - 0.8), U(x, y + 1), U(x + 1.8, y - 0.8)], 4), 0.34, -0.26, { parts: [b] });
    o.chestX?.(cv, U, S, id);
    const H = at(...U(0, -48), S.sway * 0.05 + S.hurt * 0.12 + dn * 0.16, s);
    o.crest?.(cv, H, S);
    const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(shape(H.all(mirror(o.head || [[0, -13], [8.6, -12], [14, -5.4], [14, 3.4], [9.4, 9.4], [0, 12]])), 4), o.m, { n: 'sphere', sph: [hc[0], hc[1], 16.4 * s, 14 * s] });
    o.mask?.(cv, H, S, h);
    for (const d of [-1, 1]) eyeOf(cv, S, H([d * (o.eyeX || 6), -0.8]), (o.eyeW || 6.4) * s, (o.eyeH || 7) * s, d, { iris: o.iris, lid: o.lid ?? 0.26, tilt: o.tilt ?? 0.24, pupil: o.pupil || 'round', white: o.white });
    const [bw, bl] = o.beak || [3.4, 7]; if (S.open > 0.25) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-bw * 0.8, 4.4], [bw * 0.8, 4.4], [0, 5.4 + bl * 0.6 + S.open * 3.4]]), 2), o.beakM || BEAK, { n: 'sphere', bias: -0.2 }); }
    const k = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-bw, 3], [0, 0.4], [bw, 3], [bw * 0.6, 3 + bl * 0.5], [0, 3 + bl], [-bw * 0.6, 3 + bl * 0.5]]), 3), o.beakM || BEAK, { n: 'sphere' }); cv.crease(H.all([[-bw * 0.8, 4.4], [0, 5.6], [bw * 0.8, 4.4]]), 0.36, -0.4, { parts: [k] });
    if (o.brow) for (const d of [-1, 1]) { cv.part({ ol: 'soft' }); cv.poly(shape(H.all([[d * 1.6, -3.4], [d * 5, -7.6], [d * 12, -9.4], [d * 12.4, -7.2], [d * 6, -4.8]]), 3), o.brow, { n: 'sphere' }); }
    o.faceX?.(cv, H, S);
  };
}

// ───────────── 長い 体（蛇・水竜・大ミミズ など。ひだりむき） ─────────────
// o: pts（首 → お。うねる）, rs（太さ）, m, belly, bellyW（はらの はば）, spine:{m, at:[…], L, r}, spot(cv, P, S, id), head:{x,y,s,rot, paint(cv,T,S)}, back(cv,S), front(cv,S), rise（ためる・うつ の うごき）
export function serpent(o) {
  return (cv, S) => {
    const n = o.pts.length - 1, dn = S.down;
    const move = ([x, y], i) => { const u = 1 - i / n; return [x + S.sway * (o.wave ?? 1.6) * Math.sin(i * 1.4) + (S.wind * 5 - S.hit * 9 + S.hurt * 5) * u * u, y * (1 - dn * 0.66 * u) + S.breath * 0.7 * Math.sin(i * 1.1 + 1) + S.wind * 4 * u * u - S.hit * 1.4 * u]; };
    o.back?.(cv, S);
    const pts = o.pts.map(move), P = curve(pts, o.n || 6), N = P.length - 1, R = P.map((_, i) => { const u = (i / N) * (o.rs.length - 1), k = Math.min(o.rs.length - 2, Math.floor(u)); return mix(o.rs[k], o.rs[k + 1], u - k); });
    const nor = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; };
    // せびれ（体の うしろから 出る）
    if (o.spine) for (const u of o.spine.at) { const i = Math.round(u * N), [nx, ny] = nor(i), r = R[i], f = o.flip ? 1 : -1, q = [P[i][0] + nx * r * 0.8 * f, P[i][1] + ny * r * 0.8 * f], L = o.spine.L * (0.6 + 0.4 * r / o.rs[0]); cv.part({ ol: 'line', cast: false }); lock(cv, q, [q[0] + nx * L * 0.6 * f + 1, q[1] + ny * L * 0.6 * f], [q[0] + nx * L * f + 2.6, q[1] + ny * L * f + 0.6], o.spine.r, o.spine.m, { ol: 'line', tip: 0.18, root: false }); }
    const t = tube(cv, pts, o.rs, o.m, { n: o.n || 6 });
    // うろこ（体に そって 弓なり）
    for (let i = 2; i < N; i += 2) { const [nx, ny] = nor(i), r = R[i]; for (const k of [-0.62, -0.2, 0.22]) { const q = [P[i][0] + nx * r * k * (o.flip ? -1 : 1), P[i][1] + ny * r * k * (o.flip ? -1 : 1)], g = r * 0.19; cv.crease([[q[0] + nx * g - ny * g, q[1] + ny * g + nx * g], [q[0] + ny * g * 0.5, q[1] - nx * g * 0.5], [q[0] - nx * g - ny * g, q[1] - ny * g + nx * g]], 0.26, -0.2, { parts: [t.id] }); } }
    if (o.belly) {
      const f = o.flip ? -1 : 1, w = o.bellyW ?? 0.42, A = [], B = []; const e = Math.round(N * (o.bellyTo ?? 0.8));
      for (let i = 0; i <= e; i++) { const [nx, ny] = nor(i), r = R[i], q = i > e - 5 ? (e - i) / 5 : 1; A.push([P[i][0] + nx * r * 1.1 * f, P[i][1] + ny * r * 1.1 * f]); B.unshift([P[i][0] + nx * r * (1.1 - (1.1 - w) * q) * f, P[i][1] + ny * r * (1.1 - (1.1 - w) * q) * f]); }
      const b = cv.part({ ol: 'soft', clip: t.id, cast: false }); cv.poly([...A, ...B], o.belly, { n: [-0.2, 0.1] });
      for (let i = 1; i < e; i++) { const [nx, ny] = nor(i), r = R[i]; cv.crease([[P[i][0] + nx * r * w * f, P[i][1] + ny * r * w * f], [P[i][0] + nx * r * 1.1 * f + ny * 0.8, P[i][1] + ny * r * 1.1 * f - nx * 0.8]], 0.4, -0.4, { parts: [b] }); }
    }
    o.spot?.(cv, P, R, S, t.id, nor);
void 0;
    o.over?.(cv, P, R, S);
    const h = P[0], T = at(h[0] + (o.head.x || 0), h[1] + (o.head.y || 0), (o.head.rot || 0) - S.wind * 0.12 + S.hit * 0.16 - S.hurt * 0.12 + dn * 0.1, o.head.s || 1);
    o.head.paint(cv, T, S);
    o.front?.(cv, S);
  };
}

// ───────────── かぶと虫（まえむき。顔が した・せなかの からが うえ） ─────────────
// o: m, dark（足・ふち）, iris, face(cv, H, S), shellX(cv, U, S, id), legs（true）
export function beetle(o) {
  return (cv, S) => {
    const k = 1 + S.breath * 0.012 - S.wind * 0.07 + S.hit * 0.04 - S.down * 0.26, by = 0, lx = S.hurt * 2.4 - S.hit * 1, U = (x, y) => [x + lx, (y * k) + by], open = S.hit * 2.6 + S.flap * 0.3;
    // 足 3対
    for (const d of [-1, 1]) for (const [x, y, ex, ey, fx, fy, w] of [[20, -34, 28, -41, 30, -48, S.sway], [22, -22, 31, -22, 33, -9, -S.sway], [15, -11, 23, -12, 25, -0.6, S.sway2]]) { const q = [U(d * x, y), U(d * (ex + S.wind * 1.4), ey - S.hit * 2), [d * (fx + w * 0.5) + lx, Math.min(-1, fy * (fy < -20 ? k : 1))]]; cv.part({ ol: 'line' }); cv.stroke([q[0], q[1]], [3.4, 3], o.dark); cv.part({ ol: 'line' }); lock(cv, q[1], [mix(q[1][0], q[2][0], 0.6) + d * 1.6, mix(q[1][1], q[2][1], 0.5)], q[2], 2.8, o.dark, { ol: 'line', tip: 0.35, root: false }); cv.part({ ol: 'soft', cast: false }); cv.ell(q[1][0], q[1][1], 2.7, 2.7, o.dark); }
    // から（左右 2まい）
    const under = cv.part({ ol: 'line' }); cv.poly(shape(mirror([[0, -53], [12, -51], [22, -43], [25, -31], [22, -20], [12, -15], [0, -14]]).map((p) => U(...p)), 4), o.dark, { n: 'sphere' }); void under;
    const c = U(-2, -35);
    for (const d of [-1, 1]) { const T = at(...U(0, -50), d * open * 0.05, 1), q = (x, y) => T([d * x, y + 50]); const id = cv.part({ ol: 'line', cast: false }); cv.poly(shape([q(0.3, -53), q(11, -51.6), q(21.6, -43.6), q(25, -31), q(22, -20.6), q(12, -16), q(0.3, -15)].map((p) => p), 4), o.m, { n: 'sphere', sph: [c[0], c[1], 28, 21] }); cv.crease([q(1.6, -51), q(1.6, -17)], 0.5, -0.4, { parts: [id] }); for (const x of [8, 15]) cv.crease(curve([q(x * 0.8, -50 + x * 0.3), q(x * 1.1, -34), q(x * 0.8, -18)], 5), 0.4, -0.16, { parts: [id] }); o.shellX?.(cv, q, S, id, d); }
    { const p = U(-12, -44); cv.glaze(p[0], p[1], 6.4, 3.2, '#ffffff', 0.85, { rot: -0.6 }); const r = U(-18.6, -36); cv.glaze(r[0], r[1], 1.6, 3, '#ffffff', 0.7, { rot: 0.4 }); }
    // むね（首の いた）と 顔
    cv.part({ ol: 'line' }); cv.poly(shape(mirror([[0, -24], [12, -23], [18, -17.6], [16, -11.6], [0, -10]]).map((p) => U(...p)), 4), o.m2 || o.m, { n: 'sphere' }); o.neckX?.(cv, U, S);
    const H = at(...U(0, -10.4), S.hurt * 0.06, 1), h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(shape(H.all(mirror([[0, -8.6], [9, -8], [14, -3], [12.6, 4], [7, 8.6], [0, 9.6]])), 4), o.m, { n: 'sphere', sph: [hc[0], hc[1], 16, 12] });
    for (const d of [-1, 1]) eyeOf(cv, S, H([d * 7, -1.4]), 6.6, 7.4, d, { iris: o.iris, lid: o.lid ?? 0.06, tilt: o.tilt ?? 0, pupil: 'round' });
    o.face?.(cv, H, S, h);
  };
}

// ───────────── ガ・チョウ（まえむき） ─────────────
// o: m（まえばね）, m2（うしろばね）, edge（ふち）, body, iris, wingX(cv, d, P, S, id)（もよう。P(u, v) … はねの なかの 場所）, ant（しょっかく）
export function moth(o) {
  return (cv, S) => {
    const f = 1 - (0.5 + 0.5 * S.flap) * 0.16 - S.wind * 0.2 + S.hit * 0.12 - S.down * 0.24, by = -S.breath * 1.2 + S.wind * 2 - S.hit * 3 + S.hurt * 2 + S.down * 11, lx = S.hurt * 2.4, U = (x, y) => [x + lx, y + by];
    for (const d of [-1, 1]) {
      const W = (x, y) => U(d * x * f, y - (1 - f) * x * 0.5);
      const h = cv.part({ ol: 'line' }), hc = W(20, -26); cv.poly(shape([[4, -34], [16, -34], [30, -32], [37, -26], [35, -13], [27, -4], [20, -6.4], [11, -14], [5, -24]].map((p) => W(...p)), 4), o.m2, { n: 'sphere', sph: [hc[0], hc[1], 24, 22] }); o.rib?.(cv, h);
      for (const e of [[33, -26], [32, -13], [24, -7]]) { cv.crease(curve([W(6, -30), W(e[0] * 0.55, e[1] * 0.5 - 14), W(...e)], 5), 0.36, -0.26, { parts: [h] }); } o.hindX?.(cv, W, S, h, d);
      const g = cv.part({ ol: 'line', cast: true }), gc = W(26, -50); cv.poly(shape([[3, -44], [14, -56], [32, -69], [47, -76], [52, -70], [51, -56], [46, -44], [36, -36], [20, -33], [5, -35]].map((p) => W(...p)), 4), o.m, { n: 'sphere', sph: [gc[0], gc[1], 32, 28] });
      cv.part({ ol: 'soft', clip: g, cast: false }); cv.stroke(curve([W(46, -76), W(52.4, -69), W(51, -56), W(46, -43.6), W(36, -35.6)], 6), 2.2, o.edge); const eg = cv.cur; void eg;
      for (const e of [[46, -70], [48, -56], [42, -43]]) cv.crease(curve([W(5, -40), W(e[0] * 0.55, e[1] * 0.4 - 28), W(...e)], 5), 0.4, -0.26, { parts: [g] });
      o.wingX?.(cv, W, S, g, d);
    }
    // しょっかく
    for (const d of [-1, 1]) { const P = curve([U(d * 3.4, -58), U(d * 7, -66), U(d * 13 + S.sway * 0.6, -72 - S.ear * 1.4)], 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.5 - (i / n) * 0.7), o.body); for (let i = 3; i <= n; i += 2) for (const k of [-1, 1]) lock(cv, P[i], [P[i][0] + d * 1.4, P[i][1] + k * 1.8], [P[i][0] + d * 2.8, P[i][1] + k * 3.4 - 1], 0.6, o.body, { ol: 'soft', tip: 0.3, cast: false }); }
    // どう（ふわふわ）
    for (let i = 4; i >= 0; i--) { const r = 5.8 - i * 0.7, p = U(S.sway * 0.12 * i, -26 + i * 4.8); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r, 3.8, i % 2 ? o.body : o.body2 || o.body); }
    const b = cv.part({ ol: 'line' }); cv.poly(shape(mirror([[0, -46], [6, -45], [8.6, -38], [7.4, -29], [3, -25], [0, -24.4]]).map((p) => U(...p)), 4), o.fluff || o.body, { n: 'sphere' }); for (const [x, y] of [[-4, -38], [0, -36], [4, -38], [-2, -31], [2.4, -31]]) cv.crease([U(x - 1.4, y - 1), U(x, y + 1), U(x + 1.4, y - 1)], 0.36, -0.3, { parts: [b] });
    const H = at(...U(0, -51), S.sway * 0.03 + S.hurt * 0.1, 1); cv.part({ ol: 'line' }); cv.ell(...H([0, 0]), 9, 8.2, o.body); const hid = cv.cur;
    for (const d of [-1, 1]) eyeOf(cv, S, H([d * 4.4, 0.6]), 5.6, 6.6, d, { iris: o.iris, lid: 0.04, tilt: 0, pupil: 'round' });
    o.face?.(cv, H, S, hid);
  };
}

// ───────────── まえむきの 人 ─────────────
// 足 y=0、こし -34、かた -66、頭の まんなか -82（s で 大きさ）。
// o: s, legs(cv, U, S)（なければ ズボン・くつ: legM・bootM）, cape(cv, U, S), torso(cv, U, S), arm:{m, m2, hand}, right(cv, T, S)・left(cv, T, S)（手の もちもの。T … 手の 場所）, handR・handL（立つ 時の 手の いち）, head(cv, H, S), over
export function human(o) {
  const s = o.s || 1;
  return (cv, S) => {
    const dn = S.down, by = (-S.breath * 0.7 + S.wind * 2.6 + S.hurt * 1.4 + dn * 17) * s, lx = (S.hurt * 3 - S.hit * 1.4) * s;
    const U = (x, y) => [x * s + lx * Math.min(1, -y / 60), y * s + by * Math.min(1, Math.max(0, (-y - 4) / 30))];
    o.cape?.(cv, U, S);
    if (o.legs) o.legs(cv, U, S);
    else if (o.legM) for (const d of [-1, 1]) {
      const h = U(d * 7.4, -36), k = [d * (9.4 + dn * 7) * s, -19 * s + by * 0.5], f = [(d * 9.6 - (d < 0 ? S.hit * 4 : -S.hit * 2)) * s, -4 * s];
      cv.part({ ol: 'line' }); cv.stroke([h, k], [6.6 * s, 5 * s], o.legM); cv.part({ ol: 'line' }); cv.stroke([k, f], [4.9 * s, 4.2 * s], o.shinM || o.legM); o.knee?.(cv, k, S);
      cv.part({ ol: 'line' }); cv.poly(shape([[f[0] - 8 * s, 0], [f[0] - 7 * s, -4.4 * s], [f[0] - 1 * s, -7 * s], [f[0] + 5 * s, -5 * s], [f[0] + 5.6 * s, 0]], 3), o.bootM, { n: 'sphere' });
    }
    const sw = S.kind === 'cast' ? 0 : S.swing, A = o.arm, // となえる 人は ふらずに かかげる
      arm = (d) => {
      const base = (d > 0 ? o.handR : o.handL) || [24, -38], q = d > 0 ? sw : 0, up = (q < 0 ? -20 * q : 0) + S.raise * (d > 0 ? o.liftR ?? 14 : o.liftL ?? 8), h = U(d * (base[0] - Math.max(0, q) * 12 - (d < 0 ? S.hit * -2 : 0)), base[1] - up + Math.max(0, q) * -4 + dn * 6), sh = U(d * 14, -62), e = [mix(sh[0], h[0], 0.55) + d * 3 * s, mix(sh[1], h[1], 0.5) + 3 * s];
      const R = d > 0 ? (q < 0 ? 0.55 * -q : -1.55 * q) + (o.rotR || 0.12) + dn * 0.2 : 0, T = at(h[0], h[1], R, s);
      const hold = d > 0 ? o.right : o.left; if (o.behind?.[d]) hold?.(cv, T, S);
      if (A) { if (A.wide) { const i = cv.part({ ol: 'line' }); cv.poly(shape([[sh[0] - d * 3 * s, sh[1] - 4 * s], [sh[0] + d * 4 * s, sh[1] - 1 * s], [h[0] + d * 6 * s, h[1] - 3 * s], [h[0] + d * 5 * s, h[1] + 9 * s], [h[0] - d * 5 * s, h[1] + 7 * s], [sh[0] - d * 4 * s, sh[1] + 12 * s]], 3), A.m, { n: 'sphere' }); cv.crease(curve([sh, e, [h[0], h[1] + 5 * s]], 4), 0.6, -0.28, { parts: [i] }); if (A.trim) { cv.part({ ol: 'soft', cast: false }); cv.stroke([[h[0] + d * 6 * s, h[1] - 2.6 * s], [h[0] + d * 5 * s, h[1] + 9 * s], [h[0] - d * 4.6 * s, h[1] + 7 * s]], 0.9 * s, A.trim); } } else { cv.part({ ol: 'line' }); cv.stroke([sh, e], [5 * s, 4.4 * s], A.m); cv.part({ ol: 'line' }); cv.stroke([e, h], [4.4 * s, 3.8 * s], A.m2 || A.m); } }
      const over = d < 0 && o.shield; // たては 手の まえ
      if (!o.behind?.[d] && !over) hold?.(cv, T, S);
      if (A?.hand) { cv.part({ ol: 'line' }); cv.ell(h[0], h[1], (A.hr || 4) * s, (A.hr || 4) * 0.95 * s, A.hand); for (const k of [-1.2, 0.8]) cv.crease([[h[0] - 3 * s, h[1] + k * s], [h[0] + 2.4 * s, h[1] + k * s]], 0.34, -0.36, { parts: [cv.cur] }); }
      if (over) hold?.(cv, T, S);
    };
    if (sw <= 0) arm(1);
    if (o.leftBack) arm(-1);
    o.torso(cv, U, S);
    if (sw > 0) arm(1);
    if (!o.leftBack) arm(-1);
    o.shoulder?.(cv, U, S);
    o.head(cv, at(...U(0, -82 + S.hit * 1.4 + dn * 4), S.hurt * 0.1 + dn * 0.12 + S.sway * 0.01, s), S);
    o.over?.(cv, U, S);
  };
}
void clawM; void ink; void dot; void arc; void scales; void gold;
