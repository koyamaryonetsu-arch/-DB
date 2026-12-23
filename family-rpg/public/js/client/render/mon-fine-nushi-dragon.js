// 第139回 幻の主: 星渡りの竜・白夜と極夜（ながい 竜の どうぐは 2つで いっしょに つかう。ざひょうは 1ドット = 2マス）
import { M6, gem6, shape, at, curve, ink, dot, lock, eye, ouch, blush, mix, claw } from './mon-fine-kit.js';
import { gold, soft, crisp, star, twinkle } from './mon-fine-d3.js';
import { limb, ball, lump } from './mon-fine-d2-kit.js';
import { long } from './mon-fine-evo3.js';
import { nushi, cosmos, texture } from './mon-fine-nushi-kit.js';

const TAU = Math.PI * 2;
// 線の むき（みぎてが わの 法線）
const norms = (P) => P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
// ながい 体の 1くぎり: [i0, i1]。o: m（体）, belly, side（はらの がわ 1 / -1）, fin（ひれの 色）, finL, sky（cosmos の もと）, gap, seg（いくつの 点ごとに 切るか）
function coil(cv, P, R, i0, i1, o) {
  const N = norms(P), s = o.side, E = (i, k) => [P[i][0] + N[i][0] * R[i] * k * s, P[i][1] + N[i][1] * R[i] * k * s], step = o.gap || 3, last = P.length - 1;
  for (let i = Math.max(i0, step); i <= i1 - 1; i += step) { const L = R[i] * (o.finL || 0.62) * (0.8 + 0.2 * ((i / step) % 2)), a = E(Math.max(0, i - step * 0.9 | 0), -0.86), b = E(Math.min(last, i + step), -0.86), c = E(i, -1), t = [P[Math.min(last, i + 2)][0] - P[i][0], P[Math.min(last, i + 2)][1] - P[i][1]], tl = Math.hypot(...t) || 1, q = [c[0] - N[i][0] * L * s + t[0] / tl * L * 0.9, c[1] - N[i][1] * L * s + t[1] / tl * L * 0.9]; cv.part({ ol: 'line', cast: false }); cv.poly(crisp([a, [mix(c[0], q[0], 0.5) - t[0] / tl * L * 0.3, mix(c[1], q[1], 0.5) - t[1] / tl * L * 0.3], [...q, 1], b], 2), o.fin, { n: 'sphere' }); }
  const id = cv.part({ ol: 'line', cast: true, root: o.root }), p = P.slice(i0, i1 + 1), r = R.slice(i0, i1 + 1); long(cv, p, r, o.m, { lw: 0.95, ring: true }, 6);
  // うろこ
  for (let i = i0 + 1; i < i1; i++) { const n = R[i]; if (n < 3) continue; for (const k of i % 2 ? [-0.62, -0.1] : [-0.36, 0.14]) { const c = E(i, k), t = [P[Math.min(last, i + 1)][0] - P[i][0], P[Math.min(last, i + 1)][1] - P[i][1]], tl = Math.hypot(...t) || 1, u = [t[0] / tl, t[1] / tl], w = n * 0.24, h = n * 0.2; cv.crease([[c[0] + N[i][0] * w - u[0] * h * 0.4, c[1] + N[i][1] * w - u[1] * h * 0.4], [c[0] + u[0] * h, c[1] + u[1] * h], [c[0] - N[i][0] * w - u[0] * h * 0.4, c[1] - N[i][1] * w - u[1] * h * 0.4]], 0.45, o.scale ?? -0.26, { parts: [id] }); } }
  if (o.sky) { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), M = Math.max(...r) + 2; cosmos(cv, id, { ...o.sky, box: [Math.min(...xs) - M, Math.min(...ys) - M, Math.max(...xs) + M, Math.max(...ys) + M] }); }
  // はら（じゃばら）
  const A = [], B = []; for (let i = i0; i <= i1; i++) { A.push(E(i, 0.4)); B.unshift(E(i, 1.02)); } cv.part({ ol: 'none', clip: id, cast: false }); const b = cv.cur; for (let i = 0; i < A.length - 1; i += 6) { const e = Math.min(A.length - 1, i + 6), n = A.length - 1; cv.poly([...A.slice(i, e + 1), ...B.slice(n - e, n - i + 1)], o.belly, { n: 'sphere', cx: 0.5, cy: 0.8, bias: 0.06 }); } for (let i = i0 + 1; i < i1; i++) if (R[i] > 2) cv.crease([E(i, 0.42), [mix(E(i, 0.72)[0], P[Math.min(last, i + 1)][0], 0.06), mix(E(i, 0.72)[1], P[Math.min(last, i + 1)][1], 0.06)], E(i, 1)], 0.5, -0.46, { parts: [b] });
  return id;
}
// 竜の 頭（ひだりむき）。T … のどの あたり。o: m, muz, mane, horn, iris, line, sky, orn（ひたいの かざり）, whisk（ひげの 色）
function dragonHead(cv, T, S, o) {
  const op = Math.max(S.open, S.wind * 0.3) * (o.bite ?? 1), w = S.sway, w2 = S.sway2, L = (l) => T.all(l), s = T.s, C = (pts, n) => crisp(L(pts).map((p, i) => [...p, pts[i][2]]), n || 5);
  // たてがみ（うしろ）
  for (const [a, b, c, r, k] of o.mane2 || [[[6, -11], [20, -22], [38, -23], 5, 0], [[9, -8], [25, -13], [44, -8], 5.4, 1], [[11, -2], [27, -2], [43, 7], 5.4, 0], [[10, 4], [23, 9], [34, 20], 5, 1], [[6, 8], [15, 16], [21, 29], 4.4, 0], [[2, 9], [6, 18], [7, 29], 3.8, 1]]) { const j = (k ? w : w2) * 1.1; lock(cv, T(a), T([b[0] + j * 0.4, b[1] + j * 0.5]), T([c[0] + j, c[1] + j]), r * s, k ? o.maneB || o.mane : o.mane, { ol: 'line', tip: 0.14, root: false }); }
  // つの（むこう・てまえ）
  const horn = (dx, k, far) => { const m = far ? o.hornF || o.horn : o.horn, P = curve(L([[2 + dx, -12], [9 + dx, -22 * k], [19 + dx, -30 * k], [32 + dx, -33 * k]]), 5), n = P.length - 1; cv.part({ ol: 'line', cast: !far }); cv.stroke(curve(L([[14 + dx, -26 * k], [16 + dx, -35 * k], [23 + dx, -42 * k]]), 4), [2.2, 2.1, 2, 1.8, 1.6, 1.3, 1, 0.8, 0.5].map((v) => v * s), m); cv.part({ ol: 'line', cast: !far }); cv.stroke(P, P.map((_, i) => mix(3.6, 0.7, (i / n) ** 1.3) * s), m); for (let i = 2; i < 9; i += 2) cv.crease([[P[i][0] - 3 * s, P[i][1] - 1.6 * s], [P[i][0] + 2.4 * s, P[i][1] + 2.4 * s]], 0.45, -0.3, { parts: [cv.cur] }); };
  horn(-3.4, 1.06, true);
  // みみ
  // 下あご
  const J = at(...T([4, 5]), T.rot, s, T.fx), jr = (x, y) => { const a = -op * 0.6, c = Math.cos(a), q = Math.sin(a); return [4 + (x - 4) * c - (y - 5) * q, 5 + (x - 4) * q + (y - 5) * c]; }; void J;
  if (op > 0.08) { cv.part({ ol: 'line', cast: false }); cv.poly(L([[-26, 3], [2, 1], [6, 6], jr(-24, 6), jr(-10, 8)].map((p) => p)), M6(['#4a0c20', '#701830', '#982a44', '#c0445c', '#e06c80', '#ffb0b8']), { n: [0.1, 0.1] }); cv.part({ ol: 'none', cast: false }); cv.poly(shape(L([jr(-20, 4.4), jr(-10, 2.4), jr(2, 4), jr(-2, 7.4), jr(-14, 7)]), 3), M6(['#b03a5c', '#d05a78', '#f07e94', '#ff9cac', '#ffc4cc', '#ffffff']), { n: 'sphere' }); }
  { cv.part({ ol: 'line' }); cv.poly(shape(L([jr(-26, 4.4), jr(-26.4, 7.6), jr(-20, 10.4), jr(-8, 11), jr(2, 11.4), jr(9, 8), jr(6, 2), jr(-4, 5.4), jr(-16, 5.6)]), 4), o.muz, { n: 'sphere', bias: -0.06 }); if (op > 0.15) for (const x of [-22, -14, -7]) { const a = L([jr(x - 1.4, 5.4), jr(x + 1.4, 5.4), jr(x, 0.6)]); cv.part({ ol: 'line', cast: false }); cv.poly(a, claw, { n: [-0.3, -0.35] }); } for (const [x, q] of [[-20, 0], [-13, 1]]) lock(cv, T(jr(x, 9.6)), T(jr(x + 1, 14)), T(jr(x + 5 + w * 0.4 + q * 2, 19 + q * 2)), 2.4 * s, o.mane, { ol: 'line', tip: 0.16, root: false }); }
  if (op > 0.15) for (const [x, h] of [[-24, 5], [-17, 3.6], [-10, 3.2]]) { cv.part({ ol: 'line', cast: false }); cv.poly(L([[x - 1.5, 3.4], [x + 1.5, 3.4], [x + 0.3, 3.6 + h]]), claw, { n: [-0.3, -0.35] }); }
  // 頭
  const id = cv.part({ ol: 'line', cast: true }), c = T([-3, -4]); cv.poly(C([[-29, 4.6], [-31.4, 0], [-29.6, -5.4], [-24, -8.4], [-18.6, -7], [-13, -6.4], [-9, -9.6], [-5, -14], [2, -16.4], [10, -13.6], [15, -6], [15, 3], [10, 9], [2, 10], [-4, 6.6], [-12, 5.4], [-20, 6]], 5), o.m, { n: 'sphere', sph: [c[0], c[1], 27 * s, 17 * s] });
  for (const [x, y, k] of [[8, -7, 1], [11, -1, 1], [6, 4, 1], [11, 5, 0.8], [3, -12, 0.8], [-13, -2.6, 0.8], [-18, -3.4, 0.7]]) cv.crease(L([[x + 1.4 * k, y - 1.8 * k], [x - 1 * k, y], [x + 1.4 * k, y + 1.8 * k]]), 0.45, -0.24, { parts: [id] });
  if (o.sky) { const q = T([-8, -4]); cosmos(cv, id, { ...o.sky, box: [q[0] - 36 * s, q[1] - 24 * s, q[0] + 36 * s, q[1] + 24 * s] }); }
  // 口もと・はな
  cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(L([[-32, 5], [-32, 0.6], [-25, 0.8], [-16, 1], [-6, 2.2], [0, 6], [-4, 9], [-20, 8]]), 4), o.muz, { n: 'sphere' }); ink(cv, curve(L([[-29, 4.4], [-22, 5.2], [-13, 4.6], [-5, 5.8], [0, 4], [2.4, 1.4]]), 4), o.line, 4);
  lump(cv, L([[-31, -2.6], [-29.4, -8.4], [-24.4, -9.6], [-21.4, -5.6], [-25, -1.8]]), o.m, { k: 4, cast: false, ol: 'soft' }); if (o.sky) cosmos(cv, cv.cur, { ...o.sky, dim: 1, box: [T([-32, 0])[0] < T([-20, 0])[0] ? T([-33, 0])[0] : T([-20, 0])[0], T([0, -14])[1] - 8, T([-32, 0])[0] < T([-20, 0])[0] ? T([-20, 0])[0] : T([-33, 0])[0], T([0, 2])[1] + 8] }); { const p = T([-26.6, -4.2]); cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1], 1.7 * s, 1.1 * s, M6([o.line, o.line, o.line, o.line, o.line, o.line])); }
  // ほおの ひれ
  for (const [a, b, d, r] of [[[8, 2], [17, 0], [25, -7 + w * 0.3], 3.4], [[8, 5], [17, 7], [26, 5 + w * 0.3], 3.6], [[6, 8], [13, 13], [20, 16 + w * 0.3], 3]]) lock(cv, T(a), T(b), T(d), r * s, o.fin, { ol: 'line', tip: 0.16, root: false });
  // 目
  { const p = T([-3.4, -4.4]), ew = 9 * s, eh = 7.6 * s; if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], 3.6 * s, T.fx < 0 ? -1 : 1, o.eyeLine || o.line, 5); } else eye(cv, p[0], p[1], ew, eh, { side: T.fx < 0 ? -1 : 1, iris: o.iris, lid: S.wind || S.hit ? 0.3 : 0.2, tilt: S.wind || S.hit ? 0.26 : 0.16, pupil: 'slit', pr: 0.5, shut: S.shut, look: [T.fx < 0 ? 0.3 : -0.3, 0], ir: 0.88, bold: true, white: o.white }); }
  // まゆ（ふさふさ）
  lock(cv, T([-9.6, -7.6]), T([-3, -13.6 + (S.wind || S.hit ? 1.4 : 0)]), T([9 + w * 0.3, -14.6]), 2.6 * s, o.maneB || o.mane, { ol: 'line', tip: 0.2, root: false });
  blush(cv, ...T([1.6, 2.4]), 4 * s, 2.2 * s, o.cheek || '#ff9ac0', 0.4);
  horn(0, 1, false); o.orn?.(cv, T);
  // まえがみ
  for (const [a, b, d, r] of [[[-1, -14], [5, -22], [16, -21 + w * 0.4], 3.6], [[3, -13.6], [12, -17], [23, -12 + w2 * 0.5], 3.6]]) lock(cv, T(a), T(b), T(d), r * s, o.maneB || o.mane, { ol: 'line', tip: 0.16, root: false });
  return id;
}
// 手・足: h … つけね、f … てのひら、a … つめの むき
function talon(cv, h, k, f, a, r, o) { const A = curve([h, k, f], 4), sky = (id) => { if (o.sky) cosmos(cv, id, { ...o.sky, box: [Math.min(h[0], k[0], f[0]) - r * 3, Math.min(h[1], k[1], f[1]) - r * 3, Math.max(h[0], k[0], f[0]) + r * 3, Math.max(h[1], k[1], f[1]) + r * 3] }); return id; }; sky(limb(cv, A, Array.from({ length: 9 }, (_, i) => mix(r * 1.9, r * 0.72, (i / 8) ** 0.7)), o.m, { root: true, ol: 'soft' })); const e = [h[0] + (k[0] - h[0]) * 0.8, h[1] + (k[1] - h[1]) * 0.8]; for (const d of [0.5, -0.1]) lock(cv, e, [e[0] + Math.cos(d) * r * 1.6, e[1] - r * 0.4 + Math.sin(d) * r], [e[0] + Math.cos(d) * r * 3, e[1] - r + Math.sin(d) * r * 2], r * 0.6, o.fin, { ol: 'line', tip: 0.16, root: false }); for (const q of [1.5, -0.9, -0.3, 0.3]) { const b = a + q, m = [f[0] + Math.cos(b) * r * 1.3, f[1] + Math.sin(b) * r * 1.3], t = [f[0] + Math.cos(b + 0.3) * r * 2.4, f[1] + Math.sin(b + 0.3) * r * 2.4]; sky(limb(cv, [f, m], [r * 0.62, r * 0.5], o.m)); lock(cv, m, [mix(m[0], t[0], 0.6), mix(m[1], t[1], 0.6) - r * 0.2], t, r * 0.4, claw, { ol: 'line', tip: 0.2, root: false }); } sky(ball(cv, f, r * 0.86, null, o.m)); }
// なめらかな 線を おなじ 間かくの 点に
function even(pts, n) { const Q = curve(pts, 10), D = [0]; for (let i = 1; i < Q.length; i++) D.push(D[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const out = []; let j = 0; for (let i = 0; i <= n; i++) { const d = D[D.length - 1] * i / n; while (j < D.length - 2 && D[j + 1] < d) j++; const k = (d - D[j]) / (D[j + 1] - D[j] || 1); out.push([mix(Q[j][0], Q[j + 1][0], k), mix(Q[j][1], Q[j + 1][1], k)]); } return out; }
// ながれ星の ひげ: ねもと → さき（さきが 星）
function comet(cv, pts, r, col) { const P = curve(pts, 6), n = P.length - 1; cv.part({ ol: 'line', cast: false }); cv.stroke(P, P.map((_, i) => mix(r * 1.2, r * 0.6, i / n)), M6(col, '#1c1e5a'), { n: [-0.2, -0.3] }); star(cv, P[n], r * 3.4, gold, { ol: 'line', q: 0.5 }); return P[n]; }

// ───── 星渡りの竜: 夜空の 体に 星座。ひげの さきが ながれ星。星の 玉を だいて 天の川を およぐ
const NAVY = soft(['#0a0e34', '#12184e', '#1e286e', '#2e3c94', '#5064c4', '#a4b8f8'], '#060820'), NAVB = ['#080a2c', '#0e1448', '#1a2468', '#2c3c96', '#4e68cc', '#a8c0ff'], BEL = soft(['#4a70b0', '#6c9ad0', '#94c4e8', '#bce4f6', '#e8fcff', '#ffffff'], '#26406c', [-0.4, -0.06, 0.3, 0.66, 0.94]), MANE = soft(['#1c6a9c', '#2c96c0', '#4cc4dc', '#84e8f0', '#ccfcfc', '#ffffff'], '#103a5c'), MANEB = soft(['#5a3ab8', '#7c5ad8', '#a084f4', '#c4b0ff', '#e8dcff', '#ffffff'], '#2a1a68'), FING = soft(['#b87a1c', '#dca02c', '#fcc848', '#ffe07c', '#fff4bc', '#ffffff'], '#5e3a0c');
const whiskTips = (S) => { const w = S.sway, w2 = S.sway2; return [[-92 + w * 2 + S.wind * 8, -84 + w2 * 3 + S.down * 50], [-88 + w2 * 2 + S.wind * 8, -156 + w * 3 + S.down * 74]]; };
function ryu(cv, S) {
  const dn = S.down, ph = S.t * TAU, by = S.wind * 3 + S.hurt * 2 - S.breath * 1.6, bx = S.wind * 6 - S.hit * 8 + S.hurt * 4, wv = (i) => Math.sin(ph - i * 0.9) * 3.2, V = (x, y, i) => [x + bx * Math.max(0, 1 - i / 5), Math.min(-9, y + wv(i) + by) + dn * Math.max(0, (-y - 30) * 0.42)];
  const hx = -44 - S.hit * 10 + S.wind * 10 + S.hurt * 5, hy = -126 + by + S.hit * 8 - S.wind * 5 + wv(0) * 0.5 + dn * 66;
  const P = even([[hx + 10, hy + 6], V(-14, -128, 0.6), V(14, -148, 1.2), V(48, -146, 2), V(64, -118, 2.8), V(42, -92, 3.6), V(4, -84, 4.4), V(-36, -72, 5.2), V(-54, -47, 6), V(-24, -25, 6.8), V(18, -28, 7.6), V(54, -37, 8.4), V(82, -58, 9.2), V(88, -92, 10), V(84, -112, 10.6)], 88), n = P.length - 1, R = P.map((_, i) => { const u = i / n; return u < 0.12 ? mix(10, 13, u / 0.12) : u < 0.42 ? mix(13, 14.4, (u - 0.12) / 0.3) : u < 0.7 ? mix(14.4, 11, (u - 0.42) / 0.28) : mix(11, 1.8, (u - 0.7) / 0.3); });
  const sky = { base: NAVB, neb: ['#7a2ac8', '#1c86d8', 0.7], t: S.t, ox: 20 }, O = { m: NAVY, belly: BEL, side: 1, fin: FING, finL: 0.74, gap: 3, sky, scale: -0.5 }, limbO = { m: NAVY, fin: MANE, sky };
  // 尾の さき
  { const e = P[n], d = [P[n][0] - P[n - 3][0], P[n][1] - P[n - 3][1]], a = Math.atan2(d[1], d[0]); for (const [q, L, m] of [[-0.8, 22, MANE], [0.8, 20, MANE], [-0.36, 28, MANEB], [0.4, 26, MANEB], [0, 32, MANE]]) { const b = a + q + S.sway2 * 0.05; lock(cv, [e[0] - d[0], e[1] - d[1]], [e[0] + Math.cos(a + q * 1.6) * L * 0.5, e[1] + Math.sin(a + q * 1.6) * L * 0.5], [Math.min(100, e[0] + Math.cos(b) * L), e[1] + Math.sin(b) * L], 4.6, m, { ol: 'line', tip: 0.12, root: false }); } }

  coil(cv, P, R, 0, n, O);
  { const h = P[63]; talon(cv, h, [h[0] + 8, h[1] - 12], [h[0] + 18, h[1] - 18], -0.6, 3.8, limbO); }
  { const h = P[43]; talon(cv, h, [h[0] - 8, h[1] + 13], [h[0] + 1, h[1] + 23 - dn * 8], 1.2, 4.2, limbO); }
  // 星座（せなかに そって）
  { const pts = [5, 9, 13, 17.5, 22, 27, 33, 38, 43, 49, 55, 61, 67].map((i, j) => { const k = Math.round(i), N = norms(P.slice(k - 1, k + 2))[1], q = (j % 2 ? 0.5 : -0.06) * R[k]; return [P[k][0] + N[0] * q, P[k][1] + N[1] * q]; }); for (let i = 0; i < pts.length - 1; i++) if (i % 5 !== 4) { cv.part({ ol: 'none', cast: false }); cv.stroke([pts[i], pts[i + 1]], 0.55, M6(['#8ac8ff', '#a8dcff', '#c8ecff', '#e8faff', '#ffffff', '#ffffff']), { n: [-0.3, -0.4] }); } pts.forEach((p, i) => { const g = 1 + 0.3 * Math.sin((S.t + i * 0.23) * TAU); cv.glaze(p[0], p[1], 5 * g, 5 * g, '#a8e0ff', 0.4); star(cv, p, 2.7 * g, FING, { ol: 'soft', q: 0.46, flat: true }); }); }
  // 前あし: 星の 玉
  { const h = P[14], f = [h[0] - 22 - S.hit * 8 + S.wind * 4, h[1] + 30 - S.wind * 6 - dn * 8], g = [f[0] - 9, f[1] + 5]; const r = 10.4 + S.wind * 2, o = ball(cv, g, r, null, gem6('#4a8aff'), { bulge: 1 }); cosmos(cv, o, { base: ['#1c3aa0', '#2c5ad0', '#4a8af0', '#84c0ff', '#d0f0ff', '#ffffff'], t: S.t, dim: 0.7, box: [g[0] - r - 1, g[1] - r - 1, g[0] + r + 1, g[1] + r + 1], gal: { c: g, R: r * 1.3, q: 0.8, tilt: 0.3, rot: S.t * 2.0944, gain: 1.2 } }); star(cv, g, 4.2, gold, { ol: 'soft', rot: 0.1 }); dot(cv, g[0] - 4, g[1] - 5, 2, 1.4, '#ffffff'); talon(cv, h, [h[0] - 5, h[1] + 18], f, 2.9, 4, limbO); }
  // ひげ（ながれ星）・頭
  const T = at(hx, hy, S.wind * -0.16 + S.hit * 0.1 - S.hurt * 0.12 + S.sway * 0.012 + dn * -0.05, 1.04), W = whiskTips(S);
  comet(cv, [T([-22, -7]), [mix(T([-22, 0])[0], W[1][0], 0.5) - 6, mix(T([0, -10])[1], W[1][1], 0.4)], W[1]], 1.5, ['#8ad0ff', '#a8e0ff', '#ccf0ff', '#ecfcff', '#ffffff', '#ffffff']);
  dragonHead(cv, T, S, { m: NAVY, muz: BEL, mane: MANE, maneB: MANEB, horn: gold, hornF: FING, fin: MANE, iris: ['#c8821c', '#ffd24a', '#fffbd0'], line: '#060820', eyeLine: '#8ae8ff', white: '#fff6d8', sky: { ...sky, dim: 0.3 }, orn(c, H) { star(c, H([-1.6, -11.4]), 3.6, gold, { ol: 'line' }); } });
  comet(cv, [T([-24, -2]), [T([-24, 0])[0] - 8, T([0, 12])[1]], [mix(T([-24, 0])[0], W[0][0], 0.6) - 4, mix(T([0, 0])[1], W[0][1], 0.6)], W[0]], 1.7, ['#8ad0ff', '#a8e0ff', '#ccf0ff', '#ecfcff', '#ffffff', '#ffffff']);
}
const ryUnder = (g) => { g.ell(4, 0.3, 60, 2.8, '#060820', 0.38, true); };
const ryFx = (g, S) => {
  for (const [x, y] of whiskTips(S)) { for (let i = 0; i < 12; i++) g.ell(x + i * 2.1, y - i * 0.7 + Math.sin(i * 0.5 + S.t * TAU) * 0.6, 2.4 - i * 0.18, 1.6 - i * 0.11, i < 3 ? '#fffbe0' : i < 7 ? '#ffe07c' : '#8ad8ff', 0.75 * (1 - i / 12)); g.star(x, y, 5 + Math.sin(S.t * TAU) * 1.2, '#ffffff'); }
  for (let i = 0; i < 12; i++) { const p = (S.t + i * 0.31) % 1, x = -80 + (i * 53) % 170, y = -30 - (i * 37) % 120; g.star(x - p * 12, y + Math.sin(p * 6) * 2, 2.8 * Math.sin(p * Math.PI) + 0.2, ['#ffffff', '#ffe9a0', '#a8e8ff', '#d0b8ff'][i % 4]); }
  twinkle([[-20, -164, 3.4, 0, '#ffffff'], [84, -150, 3.6, 0.5, '#ffe9a0'], [20, -112, 3, 0.3, '#a8e8ff'], [-88, -20, 3, 0.7, '#ffffff']])(g, S);
  if (S.wind) for (let i = 0; i < 10; i++) { const a = i * 0.628; g.line([[-34 + Math.cos(a) * 30, -92 + Math.sin(a) * 30], [-34 + Math.cos(a) * 18, -92 + Math.sin(a) * 18]], '#c8f0ff', 0.9, 3); }
  if (S.hit > 0.5) for (let i = 0; i < 9; i++) { const y = -150 + i * 15, x = -92 + (i % 3) * 12; for (let j = 0; j < 10; j++) g.ell(x + j * 3.4, y - j * 2, 2.8 - j * 0.24, 2.2 - j * 0.18, j < 3 ? '#ffffff' : i % 2 ? '#ffe07c' : '#8ad8ff', 0.95 - j * 0.09); g.star(x, y, 5, i % 2 ? '#fff0a0' : '#ffffff'); }
};

// ───── 白夜と極夜: 白い 竜と 黒い 竜が 輪に なって、たがいの 尾を 追う。白は 日の かざり、黒は 月と 星空
const PEARL = soft(['#8a80c0', '#b4a8de', '#d8d0f2', '#f2eefc', '#ffffff', '#ffffff'], '#4a4270', [-0.36, 0, 0.34, 0.68, 0.94]), PBEL = soft(['#d88a5a', '#f0ac74', '#ffcc96', '#ffe4bc', '#fff6e2', '#ffffff'], '#7a4428', [-0.5, -0.2, 0.14, 0.5, 0.86]), SUNM = soft(['#d87a1c', '#f49c28', '#ffc244', '#ffdc78', '#fff2b8', '#ffffff'], '#7a3e0c'), SUNB = soft(['#d8583a', '#f07c50', '#ffa070', '#ffc49c', '#ffe4cc', '#ffffff'], '#7a2a1c'), OBS = soft(['#08081c', '#101030', '#1c1c4a', '#2c2c68', '#50509c', '#a0a0e4'], '#04040e'), OBSB = ['#060618', '#0c0c2c', '#161644', '#262664', '#46469c', '#a0a0ec'], OBEL = soft(['#3a4a88', '#5a6cb0', '#8294d4', '#aebcf0', '#dce4ff', '#ffffff'], '#161c44', [-0.5, -0.2, 0.14, 0.5, 0.86]), AUR = soft(['#1a7a80', '#26a89a', '#48d8b0', '#8af4c8', '#d4ffe8', '#ffffff'], '#0c3c44'), AURB = soft(['#6a2ab0', '#8e48d4', '#b474f4', '#d4a8ff', '#f0dcff', '#ffffff'], '#30105c'), MOONS = M6(['#7a88b8', '#a0b0d8', '#ccd8f0', '#eef4ff', '#ffffff', '#ffffff'], '#28305a');
function futago(cv, S) {
  const dn = S.down, cx = S.wind * 3 - S.hit * 6 + S.hurt * 4, cy = -90 + S.hurt * 2 + S.wind * 2 + dn * 22 - S.breath * 0.8, sq = 1 - dn * 0.34, turn = S.sway * 0.02 - S.wind * 0.12 + S.hit * 0.22, RX = 66, RY = 60;
  const pt = (a, r = 1) => [cx + Math.cos(a) * RX * r, Math.min(-8, cy + Math.sin(a) * RY * r * sq)], wob = (u) => 1 + Math.sin(S.t * TAU - u * 9) * 0.02;
  // 体: a0 … くびの 角ど、のびる むき（みぎまわり）。u 0 → 1
  const N = 54, arcs = (a0, len) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N, a = a0 + turn + u * len, k = u > 0.72 ? 1 - (u - 0.72) * 0.62 : 1; return pt(a, k * wob(u)); }), RR = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return u < 0.16 ? mix(10.4, 13.6, u / 0.16) : u < 0.5 ? mix(13.6, 14.4, (u - 0.16) / 0.34) : mix(14.4, 1.8, ((u - 0.5) / 0.5) ** 1.1); });
  // まん中: 日と 月が よりそう 玉
  { const a = S.t * TAU / 1 * 0 + S.sway * 0.05, y = cy + 1, g = [cx, y], r = 19 * (1 + S.breath * 0.02 + S.raise * 0.1), sp = S.t * TAU / 12; for (let i = 0; i < 12; i++) { const q = i * TAU / 12 + sp, L = i % 2 ? 7 : 11, sun = Math.cos(q + 2.4) > 0; cv.part({ ol: 'line', cast: false }); cv.poly([[g[0] + Math.cos(q - 0.17) * r, g[1] + Math.sin(q - 0.17) * r], [g[0] + Math.cos(q) * (r + L), g[1] + Math.sin(q) * (r + L)], [g[0] + Math.cos(q + 0.17) * r, g[1] + Math.sin(q + 0.17) * r]], sun ? SUNM : MOONS, { n: 'bevel', bw: 1.4 }); } const id = ball(cv, g, r, null, SUNM, { cast: true });
    const T = at(g[0], g[1], a - 0.4, r / 20), H = []; for (let i = 0; i <= 14; i++) { const q = -Math.PI / 2 + Math.PI * i / 14; H.push(T([Math.cos(q) * 21, Math.sin(q) * 21])); } for (let i = 0; i <= 8; i++) { const q = Math.PI / 2 - Math.PI * i / 8; H.push(T([-Math.cos(q) * 10, 10 + Math.sin(q) * 10])); } for (let i = 0; i <= 8; i++) { const q = Math.PI / 2 - Math.PI * i / 8; H.push(T([Math.cos(q) * 10, -10 + Math.sin(q) * 10])); } cv.part({ ol: 'line', clip: id, cast: false }); const d = cv.cur; cv.poly(H, OBS, { n: 'sphere', sph: [g[0], g[1], r, r] }); cosmos(cv, d, { base: OBSB, neb: ['#7a3ac8', '#2a80c8', 0.7], t: S.t, box: [g[0] - r - 2, g[1] - r - 2, g[0] + r + 2, g[1] + r + 2] }); star(cv, T([0.4, -10.6]), 4, gold, { ol: 'soft' }); { const p = T([0, 10]); cv.part({ ol: 'soft', cast: false }); cv.poly([...Array.from({ length: 11 }, (_, i) => { const q = 0.7 + i / 10 * 3.8; return [p[0] + Math.cos(q) * 5, p[1] + Math.sin(q) * 5]; }), ...Array.from({ length: 11 }, (_, i) => { const q = 4.3 - i / 10 * 3.4; return [p[0] + 1.9 + Math.cos(q) * 3.9, p[1] - 0.4 + Math.sin(q) * 3.9]; })], MOONS, { n: [-0.3, -0.4] }); } }
  const wa = -1.86, ba = wa + Math.PI, W = arcs(wa + 0.16, 3.0), B = arcs(ba + 0.16, 3.0);
  const tail = (P, m1, m2) => { const e = P[N], d = [P[N][0] - P[N - 3][0], P[N][1] - P[N - 3][1]], a = Math.atan2(d[1], d[0]); for (const [q, L, m] of [[-0.75, 15, m1], [0.75, 15, m1], [-0.34, 20, m2], [0.36, 20, m2], [0, 24, m1]]) { const b = a + q + S.sway2 * 0.05; lock(cv, [e[0] - d[0], e[1] - d[1]], [e[0] + Math.cos(a + q * 1.6) * L * 0.5, e[1] + Math.sin(a + q * 1.6) * L * 0.5], [e[0] + Math.cos(b) * L, Math.min(-3, e[1] + Math.sin(b) * L)], 3.8, m, { ol: 'line', tip: 0.12, root: false }); } };
  const WO = { m: PEARL, belly: PBEL, side: 1, fin: SUNM, finL: 0.6, gap: 3, scale: -0.34 }, BO = { m: OBS, belly: OBEL, side: 1, fin: AUR, finL: 0.6, gap: 3, scale: -0.5, sky: { base: OBSB, neb: ['#1a9a8a', '#6a2ac0', 0.6], t: S.t } };
  // 尾 → 体
  const wo = { m: PEARL, fin: SUNM }, bo = { m: OBS, fin: AUR, sky: BO.sky };
  tail(W, SUNB, SUNM); tail(B, AURB, AUR); coil(cv, W, RR, 0, N, WO); coil(cv, B, RR, 0, N, BO);
  { const h = W[36], c = [mix(h[0], cx, 0.16), mix(h[1], cy, 0.16)]; talon(cv, h, [c[0] - 6, c[1] + 6], [c[0] - 13, c[1] + 2], 2.6, 3.4, wo); } { const h = B[36], c = [mix(h[0], cx, 0.16), mix(h[1], cy, 0.16)]; talon(cv, h, [c[0] + 6, c[1] - 4], [c[0] + 13, c[1] + 1], 0.4, 3.4, bo); }
  // 手
  { const h = W[13]; talon(cv, h, [h[0] - 8, h[1] + 14], [h[0] - 17, h[1] + 18], 2.7, 3.6, wo); } { const h = B[13]; talon(cv, h, [h[0] + 8, h[1] - 14], [h[0] + 17, h[1] - 19], -0.4, 3.6, bo); }
  // 頭: 白は ひだりむき、黒は みぎむき
  const jw = S.hurt * 0.12, a1 = pt(wa + turn + 0.1), a2 = pt(ba + turn + 0.1), HW = at(a1[0] - 7, a1[1] + 4, -0.3 + turn - jw - dn * 0.1, 0.94), HB = at(a2[0] + 7, a2[1] - 5, -0.3 + turn * 1 + jw, 0.94, -1);
  dragonHead(cv, HW, S, { m: PEARL, muz: PBEL, mane: SUNM, maneB: SUNB, horn: gold, fin: SUNM, iris: ['#d8581c', '#ffa02c', '#fff0b0'], line: '#4a2c50', white: '#ffffff', orn(c, H) { const p = H([-1.6, -11.4]); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ink(c, [[p[0] + Math.cos(a) * 3.4, p[1] + Math.sin(a) * 3.4], [p[0] + Math.cos(a) * 5.4, p[1] + Math.sin(a) * 5.4]], '#ffb030', 4); } ball(c, p, 3, null, gem6('#ff8a2a')); } });
  dragonHead(cv, HB, S, { m: OBS, muz: OBEL, mane: AUR, maneB: AURB, horn: MOONS, fin: AUR, iris: ['#1a8a9a', '#4af0d8', '#e8fff8'], line: '#04040e', eyeLine: '#8affe0', white: '#e4fff8', cheek: '#c88aff', sky: { ...BO.sky, dim: 0.4 }, orn(c, H) { const p = H([-1.6, -11.4]); ball(c, p, 3.4, null, MOONS); dot(c, p[0] + 1.4, p[1] - 0.8, 2.4, 2.4, '#161644'); } });
  for (const [T, m, k] of [[HW, SUNM, -1], [HB, AUR, 1]]) for (const [y, X, Y] of [[-6, 17, -15], [-1, 15, 13]]) { const b = T([-26, y]), e = [b[0] + k * X + S.sway * 0.8, Math.min(-3, b[1] + Y + S.sway2)], P = curve([b, [b[0] + k * X * 0.7, b[1] + Y * 0.2], e], 6); cv.part({ ol: 'line', cast: false }); cv.stroke(P, P.map((_, i) => mix(1.3, 0.5, i / (P.length - 1))), m); }
}
const fuUnder = (g, S) => { g.ell(0, 0.3, 54, 3, '#080a20', 0.4, true); g.ell(0, -92 + S.down * 22, 34, 32, '#ffe0a0', 0.16 + S.raise * 0.16, true); };
const fuFx = (g, S) => {
  // 輪に そって まわる 日の つぶ・月の つぶ
  for (let i = 0; i < 20; i++) { const a = -(S.t + i / 20) * TAU, k = i % 2, r = 1.36 + Math.sin(i * 2.4) * 0.05, x = Math.cos(a) * 62 * r, y = -92 + Math.sin(a) * 57 * r * (1 - S.down * 0.34) + S.down * 22; g.star(Math.max(-96, Math.min(96, x)), Math.min(-4, y), 2.2 + (i % 3) * 0.7, k ? '#ffe08a' : '#a8f4e8'); }
  if (S.raise > 0.4 || S.wind) for (let i = 0; i < 12; i++) { const a = i * 0.5236; g.line([[Math.cos(a) * 44, -92 + Math.sin(a) * 40], [Math.cos(a) * 32, -92 + Math.sin(a) * 29]], i % 2 ? '#ffe9a0' : '#a8fff0', 0.95, 3); }
  if (S.hit > 0.5) for (const [k, c, a] of [[-1, '#ffd860', 0.9], [1, '#6af0d8', 0.9]]) for (const o of [0, 5]) { const P = []; for (let i = 0; i <= 20; i++) { const q = i / 20; P.push([-94 + q * 70, -92 + k * Math.sin(q * 9.42 + 0.4) * (22 - q * 10) + o]); } g.line(P, o ? '#ffffff' : c, a, o ? 3 : 6); } if (S.hit > 0.5) { g.star(-84, -92, 12, '#ffffff'); }
};

export const NUSHI_DRAGON = {
  nushi_ryu: nushi([104, 86], 0.66, { pad: [4, 5], kind: 'cast', rim: ['#a0c8ff', 0.55, 0.24], paint: ryu, under: ryUnder, over: ryFx }),
  nushi_futago: nushi([100, 92], 0.64, { pad: [4, 5], kind: 'cast', rim: ['#d8e0ff', 0.46, 0.2], paint: futago, under: fuUnder, over: fuFx }),
};
void [texture];
