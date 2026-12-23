// 第139回 D1: つばさの ある もの（コウモリ・ワイバーン・竜・石像）
import { M6, shape, at, curve, mirror, lock, eye, ink, dot, scales, starPts, spike, claw, mix, fang, blush, ouch, tufted, mouthIn, tongue } from './mon-fine-kit.js';
import { eyeOf } from './mon-fine-rig2.js';
import { stand, furs, mouth, moss, hover, membrane, dragonFace, horn, starAt, GLOWY, twinkle, gold } from './mon-fine-d1-kit.js';

// 太さの かわる ひも（しっぽ・首）
export function rope(cv, pts, rs, m, o = {}) { const P = curve(pts, 7), n = P.length - 1, R = P.map((_, i) => { const u = (i / n) * (rs.length - 1), k = Math.min(rs.length - 2, Math.floor(u)); return mix(rs[k], rs[k + 1], u - k); }), id = cv.part({ ol: 'line', root: o.root, cast: o.cast }); cv.stroke(P, R, m); return { P, R, id }; }
// はらの いた
export function plates(cv, U, id, half, m, ys, w) { cv.part({ ol: 'soft', clip: id, cast: false }); const q = cv.cur; cv.poly(shape(mirror(half).map((p) => U(...p)), 4), m, { n: 'sphere', cx: 0.75, cy: 0.5 }); for (const y of ys) { cv.crease(curve([U(-w, y - 0.8), U(0, y + 1), U(w, y - 0.8)], 5), 0.5, -0.36, { parts: [q] }); cv.crease(curve([U(-w, y + 0.2), U(0, y + 2), U(w, y + 0.2)], 5), 0.36, 0.22, { parts: [q] }); } return q; }

// ───────────── まえむきの ワイバーン（とぶ） ─────────────
// o: m, m2, web, wing（membrane の V）, wingO, wingX(cv, W, S, id, d), tail:{pts, rs, tip(cv, p, S)}, body（はんぶん）, sph, belly:[half, m, ys, w], legs:[ねもと, ひざ, 足くび], clawM, neck:[pts, rs], head:{y, s, face}, chest(cv, U, S, id)
function wyvern(o) {
  return (cv, S) => {
    const U = hover(S, { drop: o.drop ?? 7, b: 1.6 });
    const T0 = o.tail, w = S.sway * 2.4, tp = T0.pts.map(([x, y], i) => { const k = i / (T0.pts.length - 1), q = U(x + w * k, y - S.wind * 2 * k); return [q[0], Math.min(i === T0.pts.length - 1 ? -(T0.tipR || 5) : -T0.rs[i] - 0.4, q[1])]; });
    const t = rope(cv, tp, T0.rs, o.m2); for (let i = 5; i < t.P.length - 4; i += 4) { const a = t.P[i], b = t.P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * t.R[i] * 0.8, ny = (b[0] - a[0]) / L * t.R[i] * 0.8; cv.crease([[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny]], 0.4, -0.24, { parts: [t.id] }); }
    T0.tip(cv, tp[tp.length - 1], S);
    for (const d of [-1, 1]) { const r = membrane(cv, U, S, d, o.wing, { web: o.web, bone: o.bone || o.m, claw: o.hornM, ...o.wingO }); o.wingX?.(cv, r.W, S, r.id, d); }
    for (const d of [-1, 1]) {
      const [a, b, c] = o.legs.map(([x, y], i) => U(d * (x + S.sway2 * 0.3 * i + S.down * i * 2), y + (i ? -S.hit * 2 * i + S.wind * -1.5 * i : 0))), up = S.hit > 0.5 ? 0.5 : 0;
      cv.part({ ol: 'line' }); cv.stroke([a, [mix(a[0], b[0], 0.5) + d, mix(a[1], b[1], 0.5)], b], o.legR || [6, 5, 3.6], o.m2); cv.part({ ol: 'line' }); cv.stroke([b, c], [3.5, 2.8], o.m2);
      for (const k of [-1, 0, 1]) lock(cv, c, [c[0] + k * 2.6 + d * up, c[1] + 2.4], [c[0] + k * 3.8 - k * up * 2, c[1] + 5.4], 1.9, o.clawM || claw, { ol: 'line', root: false, tip: 0.16 });
      cv.part({ ol: 'soft', cast: false }); cv.ell(c[0], c[1], 3, 2.6, o.m2);
    }
    const id = cv.part({ ol: 'line' }), c = U(-1, o.bodyY ?? -52);
    cv.poly(shape(mirror(o.body).map((p) => U(...p)), 4), o.m, { n: 'sphere', sph: [c[0], c[1], ...o.sph] });
    { const a = U(-20, -72), b = U(20, -28); scales(cv, id, a[0], a[1], b[0], b[1], { gap: 4.6, h: 3.4, d: 0.17 }); }
    if (o.belly) plates(cv, U, id, ...o.belly);
    o.chest?.(cv, U, S, id);
    for (const d of [-1, 1]) { const p = U(d * (o.shX || 9.6), o.shY || -63); cv.part({ ol: 'soft' }); cv.ell(p[0], p[1], o.shR || 6, (o.shR || 6) * 0.9, o.m); }
    const hp = U(0, o.head.y + S.hit * 3 - S.wind * 1), H = at(hp[0], hp[1] + S.down * 3, S.hurt * 0.1 + S.down * 0.12 + S.sway * 0.015, o.head.s || 1);
    if (o.neck) { const n = cv.part({ ol: 'soft', root: true }); cv.stroke([U(0, o.neck[0]), H([0, 6])], o.neck[1], o.m); scales(cv, n, hp[0] - 7, hp[1] + 6, hp[0] + 7, hp[1] + 22, { gap: 4, h: 3, d: 0.16 }); if (o.belly) { cv.part({ ol: 'none', clip: n, cast: false }); cv.stroke([U(0, o.neck[0] + 2), H([0, 8])], o.neck[1][1] * 0.5, o.belly[1], { n: [0, 0.1] }); for (let k = 0; k < 4; k++) { const y = mix(H([0, 14])[1], U(0, o.neck[0])[1], k / 4); cv.crease([[hp[0] - 4, y], [hp[0] + 4, y]], 0.4, -0.34, { parts: [cv.cur] }); } } }
    dragonFace(cv, H, S, o.head.face);
    o.over?.(cv, U, S, H);
  };
}
// ───── 星ワイバーン: つばさに 夜空を うつす 竜。金の するどい 目、白く すきとおる つの、星の しっぽ
const SW = M6(['#0e1536', '#18224e', '#24336e', '#364a94', '#5a72c8', '#a8bcf8'], '#0a0e26'), SW2 = M6(['#0c122e', '#141c42', '#1e2a5c', '#2e3e7e', '#4a60ac', '#8ea4e4'], '#080c20'), SWEB = M6(['#141c50', '#1e2a70', '#2a3a94', '#3c50b8', '#5e76dc', '#a0b4ff'], '#0c1236'), SBEL = M6(['#4a58a8', '#6a7ac8', '#8e9ee4', '#b4c0f6', '#d8e0ff', '#ffffff'], '#28346c'), SHORN = M6(['#7c90cc', '#a6b8e8', '#d0dcfa', '#ecf2ff', '#ffffff', '#ffffff'], '#44548c');
const ST = [[24, -78, 1.6], [31, -72, 1.1], [40, -79, 3.6], [51, -86, 2.6], [47, -74, 1], [53, -78, 1.8], [36, -67, 2.4], [23, -62, 3.2], [29, -84, 1.2], [44, -91, 1.4], [16.6, -66, 1.1], [30, -60, 1.3], [46, -66, 1.2]];
const starW = wyvern({
  m: SW, m2: SW2, web: SWEB, bone: M6(['#26367e', '#3a4ca0', '#5468c4', '#7c90e4', '#b0c0ff', '#e8eeff'], '#141c4c'), hornM: SHORN, clawM: SHORN,
  wing: [[9, -65], [19, -80], [30, -98], [64, -103], [58, -68], [44, -56], [24, -45], [10, -54]], wingO: { dip: 0.12 },
  wingX(cv, W, S, id) { for (const [x, y, r] of ST) { const p = W(x, y), k = r > 2 ? r * (1 + 0.16 * Math.sin((S.t + x * 0.1) * 6.283)) : r; if (r > 2) cv.glaze(p[0], p[1], k * 1.5, k * 1.5, '#8ab0ff', 0.4); starAt(cv, p, k, { clip: r > 2 ? null : id, m: r > 3 ? GLOWY : STARB, q: 0.3 }); } },
  tail: { tipR: 9.4, pts: [[2, -40], [7, -26], [14, -15], [26, -9], [39, -12]], rs: [7, 5.8, 4.6, 3.4, 2], tip(cv, p, S) { cv.glaze(p[0], p[1], 9, 9, '#ffe89a', 0.4); starAt(cv, [p[0] + 1.4, p[1]], 8.8 + S.breath * 0.4, { ol: 'line', m: STARG, q: 0.3, rot: S.sway * 0.1 }); } },
  body: [[0, -70], [7, -69], [12, -62], [12.4, -52], [9, -42], [5, -35], [0, -33]], sph: [15, 22],
  belly: [[[0, -65], [5, -62], [7, -52], [5, -41], [0, -37]], SBEL, [-60, -55, -50, -45, -40], 7],
  legs: [[8, -43], [12, -32], [12.4, -21]], neck: [-64, [7.6, 6.6]],
  chest(cv, U) { starAt(cv, U(0, -66), 3.4, { five: true, ol: 'line', m: gold }); },
  head: { y: -86, s: 0.88, face: {
    m: SW, m2: SW2, jaw: SBEL, iris: ['#c88a10', '#ffd23c', '#fff6b0'], dark: '#080c20', lid: 0.34, tilt: 0.34, web: SWEB, fin: [[23, -8], [23.6, 2], [18, 8]],
    back(cv, T) { for (const d of [-1, 1]) { horn(cv, T, [[7 * d, -10], [12 * d, -18], [16 * d, -26]], 3.4, SHORN, 2); } },
    front(cv, T, S, id) { spike(cv, T([0, -12]), -Math.PI / 2, 6, 2, SHORN); for (const d of [-1, 1]) for (const [x, y] of [[12, 3], [10.4, 6]]) { const p = T([d * x, y]); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], 0.7, 0.7, SHORN, { n: [-0.3, -0.5] }); } } } },
});
const STARB = M6(['#a8c8ff', '#c8dcff', '#e4eeff', '#ffffff', '#ffffff', '#ffffff'], '#3a4a8a'), STARG = M6(['#c8902c', '#eab848', '#ffdc78', '#fff0b0', '#fffce4', '#ffffff'], '#6a4a1c');
const nightFx = (g, S) => { twinkle([[-46, -52, 2, 0], [54, -48, 2.2, 0.5], [18, -106, 1.8, 0.3]], '#cfe0ff')(g, S); if (S.hit) for (let i = 0; i < 9; i++) { g.ell(0, -72 + i * 5, 3 + i * 1.6, 2.4 + i, i % 2 ? '#5a78e8' : '#a8c4ff', 0.4, true); if (i % 2) g.star((i % 4 - 2) * (3 + i), -70 + i * 5, 2, '#fff6c0'); } };


// ───── 雷雲ワイバーン: 雲の 色の ずんぐりした 竜。つばさと はらに いなずま、赤い 目
const CW = M6(['#1c1e34', '#2c3050', '#444a6c', '#5e658c', '#868db4', '#c0c6e2'], '#10111f'), CW2 = M6(['#16172a', '#22253f', '#343856', '#4a4f72', '#6c7298', '#a4aaca'], '#0c0d1a'), CWEB = M6(['#20233c', '#30344f', '#42476a', '#585e84', '#7a81aa', '#b0b6d8'], '#121426'), CBEL = M6(['#4c5070', '#686d92', '#8a90b4', '#adb3d2', '#d0d5ea', '#ffffff'], '#2a2c44'), CHORN = M6(['#4a4e6c', '#6c7192', '#9298b8', '#b8bdd6', '#dde1f0', '#ffffff'], '#24263c'), ZAP = M6(['#d89a10', '#f4c41c', '#ffe23c', '#fff07c', '#fffcc8', '#ffffff'], '#7a5410'), CCLAW = M6(['#8a8672', '#bcb8a2', '#e4e0cc', '#f8f6ea', '#ffffff', '#ffffff'], '#48463a');
const zap = (T) => T.all([[2.6, -8], [-3.6, 0.8], [-0.4, 0.8], [-2.8, 8.4], [4.4, -1.8], [1, -1.8], [5, -8]]);
const stormW = wyvern({
  m: CW, m2: CW2, web: CWEB, bone: M6(['#3a3e5e', '#52577c', '#70769c', '#949abc', '#c0c5e0', '#f0f2ff'], '#1c1e34'), hornM: CHORN, clawM: CCLAW, bodyY: -46,
  wing: [[10, -58], [18, -72], [29, -88], [61, -92], [60, -62], [48, -50], [27, -43], [12, -48]], wingO: { dip: 0.08, flap: 6 },
  wingX(cv, W, S, id, d) { const c = W(43, -71), k = 1.15 + (S.hit ? 0.2 : 0.05 * Math.sin(S.t * 6.283 + d)), T = at(c[0], c[1], d * 0.28, k, d); cv.glaze(c[0], c[1], 12, 12, '#ffe860', S.hit ? 0.5 : 0.22, { parts: id }); cv.part({ ol: 'line', cast: false }); cv.poly(zap(T), ZAP, { n: [-0.2, -0.3] }); },
  tail: { pts: [[-2, -26], [6, -17], [19, -12.6], [33, -12], [45, -17]], rs: [7.4, 5.4, 4, 3, 2.2], tip(cv, p, S) { const T = at(p[0], p[1], 0.9 + S.sway * 0.1); cv.part({ ol: 'line' }); cv.poly(T.all([[-3.6, 1], [-7, -1], [0, -13], [7, -1], [3.6, 1], [0, 2.4]]), ZAP, { n: 'bevel', bw: 2.4 }); } },
  body: [[0, -63], [7, -62], [13, -55], [15.6, -44], [13, -33], [7, -27], [0, -25.6]], sph: [17, 20],
  belly: [[[0, -60], [6, -57], [10.6, -47], [9.4, -36], [5, -30], [0, -28.6]], CBEL, [-54, -48, -42, -36], 9],
  chest(cv, U, S) { const c = U(0.6, -45), T = at(c[0], c[1], 0.08, 1.24); cv.glaze(c[0], c[1], 11, 13, '#ffe860', 0.3 + (S.hit ? 0.25 : 0)); cv.part({ ol: 'line' }); cv.poly(zap(T), ZAP, { n: 'bevel', bw: 1.6 }); },
  legs: [[9, -34], [13, -27], [11.6, -21]], legR: [8, 6.6, 4.6], shX: 11, shY: -56, shR: 5.6,
  over(cv, U, S, H) { // 首の 雲
    const id = cv.part({ ol: 'line' }), l = [[-12, 14, 4.6], [12, 14, 4.6], [-7, 16.4, 5], [7, 16.4, 5], [0, 17.4, 5.6]]; for (const [x, y, r] of l) { const p = H([x, y + S.open * 5]); cv.ell(p[0], p[1], r, r * 0.86, CLOUDY, { bulge: 0.8 }); } for (const [x, y] of [[-11, 14], [-4, 17], [4, 17], [11, 14]]) { const p = H([x, y + S.open * 5]); cv.crease(curve([[p[0] - 2, p[1] - 0.6], [p[0], p[1] + 1.4], [p[0] + 2, p[1] - 0.6]], 4), 0.4, -0.24, { parts: [id] }); }
  },
  head: { y: -78, s: 0.82, face: {
    m: CW, m2: CW2, jaw: CBEL, iris: ['#b01c10', '#ff4a24', '#ffb48a'], dark: '#10111f', lid: 0.22, tilt: 0.3, web: CWEB, fin: [[21, -6], [22, 3], [17, 8]], eye: [7.6, -2.4, 6.8, 6.6], half: [[0, -13], [9, -12.6], [15.4, -7.6], [16.4, -1], [13.6, 5], [11.4, 9], [8, 12.4], [0, 13.8]], muz: M6(['#34385a', '#4a4f74', '#666c92', '#868cb0', '#acb2d0', '#e0e4f4'], '#1c1e34'),
    back(cv, T) { for (const d of [-1, 1]) horn(cv, T, [[8 * d, -9], [12 * d, -16], [15 * d, -24]], 2.7, CHORN, 2); },
  } },
});
const CLOUDY = M6(['#6c7296', '#8e94b4', '#b2b8d0', '#d2d7e8', '#f0f3fc', '#ffffff'], '#3a3e5c');
const stormFx = (g, S) => { const k = S.f % 3; g.bolt([[[-34, -98], [-39, -91], [-34, -90], [-39, -82]], [[36, -40], [31, -33], [36, -32], [31, -24]], [[20, -100], [16, -94], [21, -93], [17, -86]]][k], '#ffe95a', 0.95); if (S.hit) { g.bolt([[-4, -62], [-14, -46], [-5, -44], [-16, -22], [-8, -20], [-14, -6]], '#ffe95a', S.hit); g.bolt([[5, -62], [14, -48], [6, -45], [17, -26], [9, -23], [14, -8]], '#a8d8ff', S.hit); } };

// ───── コウモリ（まえむき。体と 顔が 1つ） ─────────────
// o: m, m2, web, bone, wing, wingX, half（からだの りんかく）, ear:[pts, 内]×, face(cv, U, H, S, id), feet, y0
export function bat(o) {
  return (cv, S) => {
    const U = hover(S, { b: 1.6, drop: o.drop ?? 7, dive: -2, fwd: 0 });
    for (const d of [-1, 1]) { const r = membrane(cv, U, S, d, o.wing, { web: o.web, bone: o.bone, claw: o.claw, flap: 5, windUp: -4, fall: 15, ...o.wingO }); o.wingX?.(cv, r.W, S, r.id, d); }
    o.under?.(cv, U, S);
    for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.6 + S.hurt * 4 + S.down * 5, q = (l) => l.map(([x, y]) => { const k = Math.max(0, (o.earY - y) / 14); return U(d * (x + e * k * 0.5), y + e * k * 0.7); }), i = cv.part({ ol: 'line' }); cv.poly(shape(q(o.ear), 3), o.m, { n: 'sphere' }); cv.part({ ol: 'soft', clip: i, cast: false }); cv.poly(shape(q(o.earIn), 3), o.earM, { n: [0.15, 0.1] }); if (o.ribs) { for (const [a, b] of [[[8, -44], [13.4, -45.6]], [[8.6, -48], [14, -49.4]], [[8, -40.4], [12.4, -41.6]]]) cv.crease(q([a, b]), 0.36, -0.3, { parts: [cv.cur] }); cv.part({ ol: 'soft', cast: false }); cv.poly(shape(q([[4, -38], [5, -43.6], [7.4, -46], [8, -40], [7.6, -36]]), 3), o.m, { n: 'sphere' }); } }
    const id = cv.part({ ol: 'line' }), c = U(-1, o.cy - 1), P = shape(mirror(o.half).map((p) => U(...p)), 5); cv.poly(o.amp ? tufted(P, o.amp, 3) : P, o.m, { n: 'sphere', sph: [c[0], c[1], ...o.sph] });
    o.face(cv, U, S, id);
  };
}
// ───── つららコウモリ: 氷の まく と つららの ふち。きょとんとした 目
const IB = M6(['#5a90bc', '#88bcdc', '#b8dff4', '#dcf2fc', '#f6fdff', '#ffffff'], '#2c5880'), IWEB = M6(['#3f86bc', '#62a8d8', '#8accf0', '#b4e4fc', '#e0f8ff', '#ffffff'], '#235480'), IBONE = M6(['#5a98c8', '#8cc4e8', '#c4e8fa', '#ecfaff', '#ffffff', '#ffffff'], '#2c608c'), ICI = M6(['#4a94c8', '#78bce4', '#a8dcf6', '#d4f2ff', '#ffffff', '#ffffff'], '#28608e'), IBB = M6(['#8ab8d4', '#b4d8ea', '#def4fc', '#f6fdff', '#ffffff', '#ffffff'], '#3e6c90'), IEAR = M6(['#d87a9c', '#f09cb8', '#ffb8d0', '#ffd4e2', '#ffeef4', '#ffffff'], '#8a4468');
const icicle = (cv, p, L, w, a = 0) => { const T = at(p[0], p[1], a); cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-w, -1], [w, -1], [w * 0.5, L * 0.5], [0, L], [-w * 0.6, L * 0.5]]).map(([x, y]) => [x, Math.min(-0.4, y)]), ICI, { n: 'sphere', cx: 0.9 }); };
const iceBat = bat({
  m: IB, web: IWEB, bone: IBONE, claw: ICI, cy: -31, sph: [15, 17], amp: 0.5, earY: -36,
  wing: [[8, -32], [13, -39], [21, -49], [35, -52], [31, -36], [25, -28], [16, -24], [9, -22]], wingO: { dip: 0.12, cs: 1 },
  wingX(cv, W) { for (const [x, y, L, w] of [[33, -44, 9, 1.9], [30.4, -36, 10, 2.1], [27, -31, 8, 1.7], [24, -28, 10, 2.1], [19.6, -26, 7.6, 1.8], [15.4, -24.4, 7, 1.7]]) icicle(cv, W(x, y), L, w); for (const [x, y] of [[29, -47], [24, -40], [18, -36]]) { const p = W(x, y); starAt(cv, p, 1.3, { m: IBONE, q: 0.3 }); } },
  ear: [[2, -39], [3.4, -46], [9, -53], [15.4, -58], [15.6, -48], [12.6, -33]], earIn: [[5, -39], [6.4, -45], [10.4, -50.6], [14, -54.6], [13.8, -47], [10.8, -37]], ribs: true, earM: IEAR,
  half: [[0, -43.4], [6, -42.6], [11, -37], [11.4, -29], [8, -21], [4, -15.4], [0, -13]],
  under(cv, U, S) { icicle(cv, U(0, -15), 11 - S.down * 3, 2.8); for (const d of [-1, 1]) { icicle(cv, U(d * 4.6, -16), 6.4, 2, d * -0.2); } },
  face(cv, U, S, id) {
    cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -25], [6, -26], [8, -21], [4, -15], [0, -12]]).map((p) => U(...p)), 4), 0.9, 2.8), IBB, { n: 'sphere' });
    furs(cv, [id, cv.cur], (p) => U(...p), [[-3, -40], [0, -41], [3, -40], [-9, -27], [9, -27], [-3, -18], [3, -18], [0, -16]], { a: 1.57, l: 2.2 });
    for (const d of [-1, 1]) { eyeOf(cv, S, U(d * 4.9, -31), 6.6, 7.4, d, { iris: ['#122858', '#2c5aa8', '#8accff'], pr: 0.5, lid: 0.08, tilt: 0, pupil: 'round', rim: '#1e3a6a' }); blush(cv, ...U(d * 8, -26), 2, 1.2, '#ff9ac0', 0.5); }
    { const p = U(0, -26.6); cv.part({ ol: 'line', cast: false }); cv.poly(shape([[p[0] - 1.7, p[1] - 0.8], [p[0] + 1.7, p[1] - 0.8], [p[0], p[1] + 1.4]], 2), IEAR, { n: 'sphere' }); }
    mouth(cv, S, U(0, -22.6), 3.4, { fang: true, col: '#1e3a6a' });
    icicle(cv, U(-2, -43), -6, 1.6, 0.2); icicle(cv, U(1.6, -43.4), -8, 1.9, 0.05);
  },
});
const chillFx = (g, S) => { twinkle([[-20, -18, 1.8, 0], [22, -14, 1.6, 0.4], [32, -56, 1.8, 0.7], [-30, -56, 1.4, 0.25]], '#eafaff')(g, S); if (S.hit) for (let i = 0; i < 6; i++) g.star(-15 + i * 6, -9 + (i % 2) * 4, 1.8, '#d4f4ff'); };
// ───── 闇コウモリ: 暗やみの 色。赤く 光る つり目と 白い きば
const NB = M6(['#1a1030', '#2a1c48', '#3e2c62', '#56427e', '#7a66a4', '#b8a8d8'], '#0e081c'), NWEB = M6(['#150c28', '#20143a', '#2e1f50', '#42306a', '#64508e', '#a08cc8'], '#0a0616'), NBM = M6(['#3a2a5c', '#524078', '#6e5c98', '#8e7cb6', '#b8a8d8', '#f0e8ff'], '#1e1434'), NEAR = M6(['#5a2450', '#7c3668', '#a04e80', '#c4709c', '#e8a4c0', '#ffe0ec'], '#30122c');
const low = ([x, y]) => [x, Math.min(-1.4, y)];
const nightBat = bat({
  m: NB, web: NWEB, bone: NB, claw: NBM, cy: -28, sph: [16, 18], amp: 0.9, earY: -36,
  wing: [[8, -30], [15, -37], [23, -44], [36, -50], [32, -37], [27, -28], [18, -23], [9, -21]], wingO: { dip: 0.2 },
  wingX(cv, W, S, id) { for (const [a, b] of [[[14, -34], [28, -31]], [[12, -30], [18, -26]]]) cv.crease([W(...a), W(...b)], 0.4, 0.2, { parts: id }); },
  ear: [[2.6, -39], [4.6, -46], [10.8, -55], [13.4, -43], [12.4, -31]], earIn: [[5.4, -39], [6.8, -45], [10.2, -51], [11.4, -42], [9.6, -36]], earM: NEAR,
  half: [[0, -42], [7, -41.4], [12.4, -35], [13, -26], [9.4, -17.6], [4.4, -12.4], [0, -11]],
  under(cv, U) { for (const d of [-1, 1]) for (const k of [-1.8, 0, 1.8]) lock(cv, U(d * 5 + k * 0.4, -14), low(U(d * 5 + k, -11)), low(U(d * 5 + k * 1.3, -7.6)), 1.5, NBM, { ol: 'line', root: false, tip: 0.2 }); },
  face(cv, U, S, id) {
    furs(cv, [id], (p) => U(...p), [[-4, -38], [0, -39], [4, -38], [-10, -24], [10, -24], [-7, -18], [7, -18], [-11, -30], [11, -30]], { a: 1.57, l: 2.6, d: 0.2 });
    // 口もと・はな
    const p = U(0, -18); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -23], [5, -22.6], [7.4, -18], [4, -13], [0, -10]]).map((q) => U(...q)), 4), 0.8, 2.6), NBM, { n: 'sphere' });
    if (S.open > 0.25) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[p[0] - 5, p[1] - 1.6], [p[0], p[1] - 1], [p[0] + 5, p[1] - 1.6], [p[0] + 3.4, p[1] + 2 + S.open * 1.4], [p[0], p[1] + 3 + S.open * 1.6], [p[0] - 3.4, p[1] + 2 + S.open * 1.4]], 4), mouthIn, { n: [0, 0] }); } else ink(cv, curve([[p[0] - 5.4, p[1] - 2], [p[0] - 2.4, p[1] - 0.4], [p[0], p[1] - 1.2], [p[0] + 2.4, p[1] - 0.4], [p[0] + 5.4, p[1] - 2]], 4), '#120a22', 2);
    for (const d of [-1, 1]) fang(cv, p[0] + d * 2.6, p[1] - 1.2, 1.15, 4, 1, M6(['#b8b0c8', '#dcd6e8', '#f8f4ff', '#ffffff', '#ffffff', '#ffffff'], '#3a2c54'));
    { const q = U(0, -23.4); cv.part({ ol: 'line', cast: false }); cv.poly(shape([[q[0] - 2, q[1] - 0.6], [q[0], q[1] - 2], [q[0] + 2, q[1] - 0.6], [q[0], q[1] + 1.2]], 2), NEAR, { n: 'sphere' }); }
    for (const d of [-1, 1]) { const e = U(d * 5.6, -29.6); if (S.hurt && !S.shut) { ouch(cv, e[0], e[1], 2.8, d, '#ff6a6a'); continue; } if (!S.shut) cv.glaze(e[0], e[1], 6, 4.8, '#ff3a4a', 0.4, { parts: [id] }); eye(cv, e[0], e[1], 7, 6, { side: d, white: null, iris: ['#d81c30', '#ff4a4a', '#ff9a8a'], pupil: 'slit', pr: 0.5, pc: '#3a0614', lid: 0.24, tilt: 0.34, shut: S.shut, bold: true, rim: S.shut ? '#c83a48' : '#120a22' }); }
  },
});
const gloomFx = (g, S) => { for (const [x, y, p] of [[-28, -14, 0], [26, -12, 0.4], [8, -4, 0.7]]) { const k = (S.t + p) % 1; g.ell(x + Math.sin(k * 6) * 2, y - k * 7, 2.6 * (1 - k * 0.5), 2 * (1 - k * 0.5), '#6a4aa8', 0.32 * (1 - k), true); } };

// ───── ちびドラゴン: 生まれたての 火の 竜。ちいさい つの、ばんざいの つばさ、やじりの しっぽ
const CD = M6(['#8c3018', '#bc4a22', '#e06a34', '#f48c50', '#ffb888', '#ffe8d0'], '#541a10'), CD2 = M6(['#742414', '#9a371c', '#be4e2a', '#d86c40', '#f09c74', '#ffd8c0'], '#46140c'), CDB = M6(['#c08a4c', '#dcaa68', '#f8cc8c', '#ffe0ae', '#fff2d4', '#ffffff'], '#6a4424'), CDH = M6(['#a8741c', '#d09a2c', '#f0be48', '#ffdc7c', '#fff4bc', '#ffffff'], '#60400e'), CDW = M6(['#7c2416', '#a43a20', '#c8522e', '#e47448', '#f8a47c', '#ffdcc8'], '#4a160c');
const chibi = (cv, S) => {
  const U = stand(S, 62, { fwd: 3, sq: 0.24, b: 1.1 });
  // しっぽ
  const w = S.sway * 2, P = [U(8, -12), [22, -11], [31 + w * 0.5, -19], [34 + w, -27]], t = rope(cv, P, [7, 5.4, 3.8, 2.6], CD); for (const i of [5, 9, 13]) spike(cv, [t.P[i][0] + 1, t.P[i][1] - t.R[i] * 0.8], -1.2, 4, 1.7, CDH); { const T = at(P[3][0], P[3][1], 0.36 + S.sway * 0.12); cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-3, 1.4], [-6.4, 0], [-3.4, -5], [0, -11], [3.4, -5], [6.4, 0], [3, 1.4], [0, 2.4]]), 2), CDH, { n: 'bevel', bw: 2 }); }
  for (const d of [-1, 1]) membrane(cv, U, S, d, [[9, -31], [17, -41], [28, -59], [35, -46], [28, -37], [14, -26]], { web: CDW, bone: CD2, claw: CDH, flap: 3.6, fall: 16, windUp: -3, dip: 0.2 });
  // 足
  for (const d of [-1, 1]) { const x = d * (9 + S.down * 4), id = cv.part({ ol: 'line' }); cv.poly(shape([[x - 6.6, -1.8], [x - 5.6, -6.6], [x, -8.6], [x + 5.6, -6.6], [x + 6.6, -1.8], [x + 4.4, 0], [x - 4.4, 0]], 4), CD, { n: 'sphere' }); for (const k of [-1.7, 1.7]) cv.crease([[x + k, -4], [x + k * 1.2, -0.8]], 0.36, -0.4, { parts: [id] }); for (const k of [-3.8, 0, 3.8]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[x + k - 1.4, -1.8], [x + k, -3], [x + k + 1.4, -1.8], [x + k, 0.4]], 2), CDB, { n: 'sphere' }); } }
  // からだ
  const id = cv.part({ ol: 'line' }), c = U(-1, -22); cv.poly(shape(mirror([[0, -38], [8, -36.6], [14, -28], [15.4, -19], [12, -9], [6, -5.4], [0, -4.6]]).map((p) => U(...p)), 5), CD, { n: 'sphere', sph: [c[0], c[1], 17, 19] }); scales(cv, id, c[0] - 14, c[1] - 10, c[0] + 15, c[1] + 14, { gap: 4.4, h: 3.4, d: 0.15, skip: (x) => Math.abs(x - c[0]) < 7 });
  plates(cv, U, id, [[0, -33], [5.4, -32], [9, -24], [8.6, -15], [5, -8.6], [0, -7.4]], CDB, [-27, -22, -17, -12], 8);
  // 手
  for (const d of [-1, 1]) { const a = U(d * 12, -31), h = U(d * (14.6 + S.hit * 3 - S.wind * 3), -22 - S.raise * 6 - S.wind * 4 + S.breath * 0.5); cv.part({ ol: 'line' }); cv.stroke([a, [mix(a[0], h[0], 0.6) + d * 2.4, mix(a[1], h[1], 0.5)], h], [4, 3.6, 3], CD); for (const k of [-1.6, 0, 1.6]) lock(cv, [h[0] + k * 0.8, h[1] + 1], [h[0] + k, h[1] + 2.4], [h[0] + k * 1.2 - d, h[1] + 4], 1, CDB, { ol: 'line', root: false, tip: 0.3 }); }
  // 頭
  const H = at(...U(0, -45 + S.hit * 1), S.sway * 0.024 + S.hurt * 0.1 + S.down * 0.1, 1);
  for (const d of [-1, 1]) { horn(cv, H, [[9 * d, -9], [12.6 * d, -13.4], [15 * d, -20]], 3.5, CDH, 2); const e = (d < 0 ? S.ear : S.ear2) + S.hurt * 3, i = cv.part({ ol: 'line' }); cv.poly(H.all([[13, -4], [20.4, -6 + e], [18.4, -1.6 + e], [20.6, 2 + e], [13, 4]].map(([x, y]) => [d * x, y])), CDW, { n: 'sphere' }); }
  if (S.open > 0.3) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-7, 8], [7, 8], [5, 11 + S.open * 3], [0, 12.4 + S.open * 3.4], [-5, 11 + S.open * 3]]), 4), mouthIn, { n: [0, 0] }); cv.part({ ol: 'none', cast: false }); cv.ell(...H([0, 10.6 + S.open * 2.4]), 3.4, 2, tongue); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -2]); cv.poly(shape(H.all(mirror([[0, -13.4], [8, -12.6], [14.4, -7], [15.6, 0], [12.6, 6], [8, 9.6], [0, 10.6]])), 5), CD, { n: 'sphere', sph: [hc[0], hc[1], 17.4, 14] });
  scales(cv, h, hc[0] - 12, hc[1] - 9, hc[0] + 13, hc[1] - 2, { gap: 4.2, h: 3, d: 0.14, skip: (x) => Math.abs(x - hc[0]) < 3 }); for (const [y, r] of [[-12, 2.2], [-8.4, 1.8]]) { cv.part({ ol: 'none', clip: h, cast: false }); const p = H([0, y]); cv.ell(p[0], p[1], r, r * 0.8, CD2); }
  const mz = cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all(mirror([[0, 1.4], [4.6, 2], [8, 5.4], [7, 9.4], [0, 11]])), 4), CDB, { n: 'sphere' }); for (const d of [-1, 1]) dot(cv, ...H([d * 2.6, 5]), 1, 0.8, '#8a3a1c', d * 0.4);
  if (S.open <= 0.3) ink(cv, H.all(curve([[-5, 7.8], [-2.4, 9.2], [0, 8.6], [2.4, 9.2], [5, 7.8]], 4)), '#7a3418', 2); for (const d of [-1, 1]) fang(cv, ...H([d * 4, 8.4]), 0.8, 2.2); 
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 7, -2.2]), 7.4, 9, d, { iris: ['#4a1c14', '#a8481c', '#ffbc5c'], pr: 0.5, lid: 0.02, tilt: S.wind || S.hit ? 0.24 : 0.02, pupil: 'round' }); blush(cv, ...H([d * 11.4, 4.4]), 2.2, 1.3, '#ff5a5a', 0.5); }
};
const puffFx = (g, S) => { if (S.hit) for (let i = 0; i < 9; i++) g.ell(0, -33 + i * 3, 2.6 + i * 0.9, 2.2 + i * 0.7, i % 3 === 2 ? '#fff2a0' : i % 2 ? '#ff7a2a' : '#ffb03c', 0.5 * S.hit, true); else { const k = S.t; g.ell(-3 - k * 3, -42 - k * 9, 1 + k * 1.2, 0.9 + k, '#fff0e0', 0.5 * (1 - k), true); } };

// ───── 竜の石像: こけむした 石の 竜。目だけが 青く 光る。台座に ひしがたの 紋
const ST0 = ['#33363e', '#4a4e57', '#686c76', '#858993', '#a8acb5', '#e0e3e8'], STO = M6(ST0, '#24262e', [-0.4, -0.06, 0.32, 0.68, 0.94]), STOD = M6(['#282a31', '#3a3d45', '#53565f', '#6c7079', '#8c9099', '#c4c7cf'], '#1c1e24', [-0.4, -0.06, 0.32, 0.68, 0.94]), STOL = M6(['#4c505a', '#686c76', '#8a8e98', '#a8acb5', '#ccd0d6', '#ffffff'], '#343840', [-0.4, -0.06, 0.32, 0.68, 0.94]);
const crackS = (cv, parts, pts) => { cv.crease(pts, 0.42, -0.62, { parts }); cv.crease(pts.map(([x, y]) => [x + 0.7, y + 0.5]), 0.34, 0.26, { parts }); };
const statue = (cv, S) => {
  // 石なので あまり のびない。うつ 時だけ 首と つばさが 前へ
  const Y = 24, k = S.wind * 1.6 - S.hit * 1 + S.hurt * 1.4 - S.breath * 0.35, U = (x, y) => [x + (S.hurt * 1.6) * Math.min(1, -y / 90) + S.down * (-y - Y) * 0.05, y + k * Math.min(1, Math.max(0, (-y - Y) / 40)) + S.down * Math.max(0, -y - Y) * 0.2];
  // しっぽ
  { const w = S.sway * 0.6, P = [[26, -30], [38, -29], [46 + w, -36], [53 + w, -49]]; const t = rope(cv, P, [6, 5, 3.6, 0.9], STOD); for (const i of [5, 9]) cv.crease([[t.P[i][0] - 3, t.P[i][1] - 4], [t.P[i][0] + 2, t.P[i][1] + 5]], 0.4, -0.3, { parts: [t.id] }); }
  // つばさ
  for (const d of [-1, 1]) { const r = membrane(cv, U, S, d, [[12, -64], [23, -84], [32, -100], [47, -108], [46, -82], [42, -60], [24, -51], [14, -56]], { web: STO, bone: STOL, claw: STOL, flap: 0.6, hitUp: 3, windUp: -2, fall: 12, dip: 0.12 }); crackS(cv, r.id, d < 0 ? [r.W(38, -96), r.W(34, -90), r.W(37, -84), r.W(33, -78)] : [r.W(26, -78), r.W(30, -72), r.W(28, -66)]); if (d > 0) moss(cv, (p) => p, [r.W(24, -88), r.W(30, -93), r.W(37, -90)], { dep: 6, bumps: 2, m: MOS }); }
  // もも
  for (const d of [-1, 1]) { const p = U(d * 22, -36), id = cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 13.4, 13, STO, { rot: d * 0.3, bias: d > 0 ? -0.06 : 0 }); if (d < 0) crackS(cv, [id], [[p[0] - 5, p[1] - 8], [p[0] - 2, p[1] - 3], [p[0] - 5, p[1] + 1]]); cv.crease(curve([[p[0] - d * 10, p[1] - 4], [p[0] - d * 5, p[1] - 9], [p[0] + d * 3, p[1] - 10]], 5), 0.5, 0.2, { parts: [id] }); }
  // どう
  const id = cv.part({ ol: 'line' }), c = U(-1, -50); cv.poly(shape(mirror([[0, -76], [9, -75], [16, -66], [18.6, -54], [19, -40], [16, -26], [0, -24]]).map((p) => U(...p)), 4), STO, { n: 'sphere', sph: [c[0], c[1], 22, 30] }); { const a = U(-19, -70), b = U(19, -30); scales(cv, id, a[0], a[1], b[0], b[1], { gap: 6, h: 4.6, d: 0.2, skip: (x) => Math.abs(x) < 10 }); }
  const q = plates(cv, U, id, [[0, -72], [6, -68], [9.6, -56], [9.6, -40], [8, -26], [0, -24.6]], STOL, [-66, -60, -54, -48, -42, -36, -30], 9); crackS(cv, [id], [U(13, -62), U(15, -56), U(12, -52), U(14.4, -46), U(11.6, -41)]);
  // まえ足（柱の ように まっすぐ）
  for (const d of [-1, 1]) { const x = d * 11.6, a = U(x + d * 1.6, -56), i = cv.part({ ol: 'line' }); cv.stroke([a, U(x, -42), [x, -28.4]], [6, 5, 4.4], STO, { bias: d > 0 ? -0.05 : 0.03 }); crackS(cv, [i], d > 0 ? [U(x + 2, -46), U(x - 1, -41), U(x + 1.6, -37)] : [U(x - 2, -38), U(x + 1, -34)]); const f = cv.part({ ol: 'line' }); cv.poly(shape([[x - 7, -24.4], [x - 5.6, -28.4], [x, -30], [x + 5.6, -28.4], [x + 7, -24.4], [x + 5, -22.8], [x - 5, -22.8]], 3), STO, { n: 'sphere' }); for (const z of [-4, 0, 4]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[x + z - 1.5, -25.4], [x + z, -26.8], [x + z + 1.5, -25.4], [x + z, -22.4]], 2), STOL, { n: 'sphere' }); } }
  // 台座
  { const t = cv.part({ ol: 'line' }); cv.poly([[-39, -20], [39, -20], [38, -3], [40, -3], [40, 0], [-40, 0], [-40, -3], [-38, -3]], STO, { n: 'bevel', bw: 2, bs: 0.5 }); const u = cv.part({ ol: 'line' }); cv.poly([[-41, -25], [41, -25], [42, -23], [41.4, -18.6], [-41.4, -18.6], [-42, -23]], STOL, { n: [-0.1, 0.1] }); cv.crease([[-41, -21], [41, -21]], 0.5, -0.3, { parts: [u] }); cv.crease([[-41, -24], [41, -24]], 0.5, 0.26, { parts: [u] });
    for (const x of [-24, 0, 24]) { cv.part({ ol: 'line', cast: false }); cv.poly([[x - 5, -10.4], [x, -16.6], [x + 5, -10.4], [x, -4.2]], STOD, { n: 'bevel', bw: 1.6, bs: -0.7 }); if (!x) { cv.part({ ol: 'soft', cast: false }); cv.poly(starPts(x, -10.2, 3, 0.48), STOL, { n: 'bevel', bw: 1 }); } }
    crackS(cv, [t], [[-14, -17], [-11, -12], [-14, -8], [-10, -3]]); crackS(cv, [t], [[33, -14], [36, -9], [33.6, -5]]); crackS(cv, [t], [[12, -4], [14, -9], [12, -12]]); }
  // 頭
  const hp = U(0, -86 + S.hit * 5), H = at(hp[0] - S.down * 2, hp[1] + S.down * 3, S.hurt * 0.06 + S.down * -0.14, 0.94);
  dragonFace(cv, H, S, { m: STO, m2: STOD, jaw: STOL, muz: STO, iris: ['#1c9ae0', '#5ad8ff', '#dcfaff'], white: null, pc: '#ffffff', dark: '#24262e', eyeInk: '#5ad8ff', lid: S.down ? 1 : 0.3, tilt: 0.3, pupil: 'round', pr: 0.3, web: STO, fin: [[23, -7], [23, 2], [18, 8]], eye: [7.4, -3, 6.6, 5.4], jawDrop: 7,
    back(cv2, T) { for (const d of [-1, 1]) horn(cv2, T, [[7 * d, -10], [13 * d, -17], [21 * d, -25]], 4, STOL, 4); },
    front(cv2, T, s2, i) { crackS(cv2, [i], T.all([[4, -13], [6, -9], [3.4, -6]])); crackS(cv2, [i], T.all([[-12, 1], [-9.4, 4], [-11, 7]])); moss(cv2, T, [[-13, -10], [-7, -14], [0, -14.4], [4, -13]], { dep: 5, bumps: 3, m: MOS, flowers: [[-6, -13.4, 1]] }); } });
  // こけ
  moss(cv, (p) => p, [U(8, -61), U(13, -63), U(18.6, -58)], { dep: 6, bumps: 2, m: MOS, seed: 4 }); moss(cv, (p) => p, [U(-19, -42), U(-13, -44), U(-7, -41)], { dep: 6, bumps: 2, m: MOS, seed: 7 });
  moss(cv, (p) => p, [[24, -24.4], [31, -25.6], [38, -25]], { dep: 6, bumps: 2, m: MOS, seed: 2, flowers: [[31, -25.4, 1.1]] }); moss(cv, (p) => p, [[-40, -7], [-34, -9], [-26, -7], [-22, -4]], { dep: 4, bumps: 3, m: MOS, seed: 5 });
};
const MOS = M6(['#24401e', '#36602a', '#4e823a', '#70a850', '#9ed078', '#e4f8c0'], '#182a16');
const stoneFx = (g, S) => { if (S.down || S.shut) return; const y = -88.6 + S.wind * 1.6 + S.hit * 4 + S.hurt * 1.4; for (const d of [-1, 1]) { g.ell(d * 7 + S.hurt * 1.6, y, 7 + S.breath * 0.8 + S.hit * 2, 5 + S.breath * 0.6, '#5ad8ff', 0.2 + S.wind * 0.1, true); if (S.hit > 0.5) g.star(d * 7, y, 5, '#c8f8ff'); } if (S.hit) for (let i = 0; i < 9; i++) g.ell(0, -72 + i * 5, 3 + i * 1.5, 2.6 + i, i % 2 ? '#5ad8ff' : '#e4fbff', 0.36 * S.hit, true); };

export const D1_WING = {
  star_wyvern: { size: [66, 54], u: 2, pad: [2, 6], kind: 'cast', paint: starW, over: nightFx },
  cloud_wyvern: { size: [64, 50], u: 2, pad: [2, 6], kind: 'cast', paint: stormW, over: stormFx },
  ice_bat: { size: [36, 28], u: 2, pad: [2, 5], kind: 'bite', paint: iceBat, over: chillFx },
  dark_bat: { size: [36, 28], u: 2, pad: [2, 5], kind: 'bite', paint: nightBat, over: gloomFx },
  chibi_dragon: { size: [38, 34], u: 2, pad: [3, 4], kind: 'cast', paint: chibi, over: puffFx },
  dragon_statue: { size: [54, 56], u: 2, pad: [2, 3], kind: 'cast', paint: statue, over: stoneFx },
};
