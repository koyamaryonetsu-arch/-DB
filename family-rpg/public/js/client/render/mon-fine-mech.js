// こまかい からくり・石の 魔物: からくり騎士（時計じかけ）・キラーからくり（ぬりものの 人形）・黄金ゴーレム
import { M6, tone, gem6, shape, at, curve, mirror, lock, eye, ink, dot, starPts, crest, ouch, brow, mix, INK, arc, TAU } from './mon-fine-kit.js';

const gold = tone('gold'), steel = tone('steel'), silver = tone('silver'), bronze = tone('bronze'), iron = tone('iron');
// 歯車
export function gear(cv, x, y, r, n, rot, m, o = {}) {
  const P = []; for (let i = 0; i < n; i++) for (const [k, q] of [[-0.3, 1], [-0.18, 1.22], [0.18, 1.22], [0.3, 1]]) { const a = rot + ((i + k) / n) * TAU; P.push([x + Math.cos(a) * r * q, y + Math.sin(a) * r * q]); }
  const id = cv.part({ ol: 'line', cast: o.cast }); cv.poly(P, m, { n: 'bevel', bw: r * 0.32, bs: 0.7 });
  if (o.hub !== false) { cv.part({ ol: 'soft', cast: false }); cv.ell(x, y, r * 0.62, r * 0.62, o.in || m, { bulge: 0.6 }); cv.part({ ol: 'line', cast: false }); cv.ell(x, y, r * 0.26, r * 0.26, o.hubM || steel); }
  return id;
}
const bolt = (cv, p, r = 1.1, m = gold) => { cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], r, r, m); };
const seg = (cv, a, b, r0, r1, m, o = {}) => { cv.part({ ol: 'line', root: o.root }); cv.stroke([a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5)], b], [r0, (r0 + r1) / 2, r1], m, { bias: o.bias || 0 }); };

// ───── からくり騎士: むねが 大きな 時計の 騎士。時計の はりの やり、歯車の たて、せなかの ぜんまい。きちょうめん
const BRASS = M6(['#4a2a12', '#7c4c1a', '#b07a2c', '#d8a848', '#f4d484', '#fffbe4'], '#2c180c'), FACE = M6(['#8a7c74', '#bcae9c', '#e0d6c0', '#f6f0de', '#ffffff', '#ffffff'], '#4c3c34'), CAPE = M6(['#10304c', '#184a70', '#246c9a', '#3c94c4', '#74c4e6', '#d4f2ff'], '#0a1e34'), GLOW = M6(['#0e8a80', '#1cc0a8', '#4ae8c8', '#90ffe4', '#d8fff6', '#ffffff'], '#0a4a48');
function clockwork(cv, S) {
  const dn = S.down, tick = S.idle || S.shut ? Math.round(S.t * 6) / 6 : 0.5, by = -S.breath * 0.6 + S.wind * 3 + S.hurt * 1.6 + dn * 18, lx = S.hurt * 3 - S.hit * 1.4, U = (x, y) => [x + lx * Math.min(1, -y / 60), y + by * Math.min(1, Math.max(0, (-y - 4) / 28))];
  // ぜんまい（せなか）
  { const a = tick * TAU, w = 10 * Math.abs(Math.cos(a)) + 2.4, p = U(0, -96); cv.part({ ol: 'line' }); cv.stroke([U(0, -84), p], 1.8, steel); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(p[0] + d * w * 0.72, p[1] - 2, w * 0.62 + 1, 5.4, gold); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0] + d * w * 0.72, p[1] - 2, Math.max(0.6, w * 0.3), 2.6, M6(['#3a2410', '#4a3014', '#5a3c1a', '#6a4820', '#7a5428', '#8a6030'])); } }
  // 小さな マント
  { const w = S.sway * 2; const i = cv.part({ ol: 'line' }); cv.poly(shape([U(-19, -70), U(19, -70), U(31 + w, -28), U(25 + w, -14), U(17 + w, -19), U(8 + w, -11), U(-8 + w, -11), U(-17 + w, -19), U(-25 + w, -14), U(-31 + w, -28)], 3), CAPE, { n: 'sphere', cx: 0.85 }); for (const d of [-1, 1]) cv.crease(curve([U(d * 17, -66), U(d * 24, -40), U(d * 24 + w, -18)], 5), 0.6, -0.28, { parts: [i] }); }
  // 足（ひざに 歯車）
  for (const d of [-1, 1]) {
    const h = U(d * 11, -34), k = [d * (15 + dn * 8), -20 + by * 0.5], f = [d * 15 + (d < 0 ? -S.hit * 5 : S.hit * 3), -6];
    seg(cv, h, k, 5.4, 4.4, steel); seg(cv, k, f, 4, 4.4, BRASS); for (const q of [0.3, 0.6]) cv.crease([[mix(k[0], f[0], q) - 5, mix(k[1], f[1], q)], [mix(k[0], f[0], q) + 5, mix(k[1], f[1], q)]], 0.4, -0.4, { parts: [cv.cur] });
    cv.part({ ol: 'line' }); cv.poly(shape([[f[0] - 10, 0], [f[0] - 9, -4.6], [f[0] - 3, -8.4], [f[0] + 5, -7.6], [f[0] + 8, -3], [f[0] + 8, 0]], 3), steel, { n: 'sphere' }); cv.part({ ol: 'soft', cast: false }); cv.stroke([[f[0] - 9.6, -1], [f[0] + 7.6, -1]], 1, gold);
    gear(cv, k[0], k[1], 5, 9, tick * TAU * d * 0.5, gold, { hubM: GLOW });
  }
  // 右うで（がめんの 右）と はりの やり
  const sw = S.swing, sh = U(24, -66), h = U(36 - Math.max(0, sw) * 6, -46 - (sw < 0 ? 12 * -sw : 0) + dn * 8), e = [mix(sh[0], h[0], 0.5) + 5, mix(sh[1], h[1], 0.5) + 4], R = 0.1 + (sw < 0 ? 0.24 * -sw : -1.05 * sw) + dn * 0.1, T = at(h[0], h[1], R);
  const armed = () => {
  seg(cv, sh, e, 4.6, 4, steel); seg(cv, e, h, 4, 3.6, BRASS); bolt(cv, e, 2.6);
  cv.part({ ol: 'line' }); cv.stroke(T.all([[0, 34], [0, -34]]), 1.5, iron); cv.part({ ol: 'line' }); cv.ell(...T([0, 34]), 2.6, 2.6, gold);
  cv.part({ ol: 'line' }); cv.poly(shape(T.all([[0, -66], [2.4, -54], [7, -46], [6, -38], [0, -34], [-6, -38], [-7, -46], [-2.4, -54]]), 2), CAPE, { n: 'bevel', bw: 2.4, bs: 0.9 }); cv.part({ ol: 'line', cast: false }); cv.ell(...T([0, -42]), 3.4, 3.4, gold); cv.part({ ol: 'none', cast: false }); cv.ell(...T([0, -42]), 1.7, 1.7, GLOW);
  cv.part({ ol: 'line' }); cv.ell(h[0], h[1], 4.8, 4.6, steel); for (const k of [-1.4, 0.4]) cv.crease([[h[0] - 4, h[1] + k], [h[0] + 3, h[1] + k]], 0.36, -0.4, { parts: [cv.cur] });
  };
  if (sw <= 0) armed();
  // どう
  cv.part({ ol: 'line' }); cv.poly(shape([U(-13, -40), U(13, -40), U(15, -31), U(8, -26), U(-8, -26), U(-15, -31)], 3), steel, { n: 'sphere' }); for (const x of [-7, 0, 7]) cv.crease([U(x, -38), U(x * 1.1, -28)], 0.5, -0.4, { parts: [cv.cur] });
  const id = cv.part({ ol: 'line' }), c = U(-1, -56); cv.poly(shape(mirror([[0, -78], [14, -76], [23, -68], [24.4, -54], [20, -42], [10, -36.4], [0, -35.4]]).map((p) => U(...p)), 4), BRASS, { n: 'sphere', sph: [c[0], c[1], 26, 22] });
  for (const [x, y] of [[-20, -63], [20, -63], [-18, -46], [18, -46]]) bolt(cv, U(x, y), 1.3, silver); void id;
  // 時計の むね
  const q = U(0, -57); cv.part({ ol: 'line' }); cv.ell(q[0], q[1], 16.4, 16.4, gold); cv.part({ ol: 'soft', cast: false }); cv.ell(q[0], q[1], 13.6, 13.6, FACE, { bulge: 0.4 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? 11.4 : 10.6; ink(cv, [[q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r], [q[0] + Math.cos(a) * 12.6, q[1] + Math.sin(a) * 12.6]], i % 3 ? '#8a6a4a' : '#3a2418', i % 3 ? 1 : 3); }
  gear(cv, q[0] - 3.4, q[1] + 4.6, 3.6, 8, tick * TAU, bronze); gear(cv, q[0] + 4.2, q[1] + 3.4, 2.8, 7, -tick * TAU * 1.2, silver);
  { const a = tick * TAU - 1.57; cv.part({ ol: 'soft', cast: true }); cv.stroke([[q[0], q[1]], [q[0] + Math.cos(a) * 10, q[1] + Math.sin(a) * 10]], [1.3, 0.5], CAPE); cv.part({ ol: 'soft', cast: true }); cv.stroke([[q[0], q[1]], [q[0] + 5.6, q[1] - 4]], [1.5, 0.7], CAPE); } bolt(cv, q, 1.9);
  if (sw > 0) armed();
  // 左うで（たて）
  const s2 = U(-24, -66), h2 = U(-31 - S.hit * -4, -44 + dn * 6), e2 = [mix(s2[0], h2[0], 0.5) - 4, mix(s2[1], h2[1], 0.5) + 2]; seg(cv, s2, e2, 4.6, 4, steel); seg(cv, e2, h2, 4, 3.6, BRASS);
  gear(cv, h2[0] - 3, h2[1] + 2, 15.4, 12, tick * 0.52, bronze, { hub: false }); cv.part({ ol: 'soft', cast: false }); cv.ell(h2[0] - 3, h2[1] + 2, 11.4, 11.4, steel, { bulge: 0.55 }); cv.part({ ol: 'line' }); cv.poly(starPts(h2[0] - 3, h2[1] + 2, 8.4, 0.5), gold, { n: 'bevel', bw: 2.4 }); cv.part({ ol: 'none', cast: false }); cv.ell(h2[0] - 3, h2[1] + 2.2, 2.4, 2.4, GLOW);
  // かた
  for (const d of [-1, 1]) { const p = U(d * 24, -72); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 10.4, 9, steel, { rot: d * 0.3 }); const i = cv.cur; cv.crease(arc(p[0], p[1] + 1, 8, 6.4, 190, 350, 9), 0.5, -0.36, { parts: [i] }); cv.part({ ol: 'soft', cast: false }); cv.stroke(arc(p[0], p[1], 9.8, 8.4, 20, 160, 8), 1.1, gold); bolt(cv, [p[0], p[1] - 2], 1.6); }
  // 頭: とりかごの ような 面
  const H = at(...U(0, -88 + S.hit * 1.4 + dn * 4), S.hurt * 0.1, 1); cv.part({ ol: 'line' }); cv.poly(H.all([[-8, 9], [8, 9], [10, 13], [-10, 13]]), gold, { n: 'sphere' });
  const hid = cv.part({ ol: 'line' }), hc = H([-1, -2]); cv.poly(shape(H.all(mirror([[0, -15.6], [8, -13.6], [13.4, -6], [13.4, 4], [9.4, 10], [3, 12.4], [0, 13]])), 4), steel, { n: 'sphere', sph: [hc[0], hc[1], 15.6, 15] });
  cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all([[-11, -3.4], [0, -1.4], [11, -3.4], [10, 3.8], [0, 6.4], [-10, 3.8]]), 3), M6(['#0a0e1a', '#101626', '#182034', '#222c46', '#30405e', '#50688c']), { n: [0, 0.1] });
  for (const d of [-1, 1]) { const p = H([d * 5.2, 0.8]); cv.part({ ol: 'none', cast: false }); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.6, d, '#7affe0', 3); else if (S.shut) ink(cv, [[p[0] - 2.8, p[1] + 0.6], [p[0] + 2.8, p[1] + 0.6]], '#2a8a80', 2); else { dot(cv, p[0], p[1], 3, 2.5 + S.hit * 0.5, '#1cc0a8', d * 0.24); dot(cv, p[0], p[1], 1.9, 1.7, '#b4fff0', d * 0.24); dot(cv, p[0] - 0.7, p[1] - 0.6, 0.6, 0.6, '#ffffff'); } }
  for (const x of [-7, -3.4, 0, 3.4, 7]) cv.crease(H.all([[x, 7.6], [x * 0.9, 11]]), 0.4, -0.5, { parts: [hid] });
  cv.part({ ol: 'line' }); cv.stroke(curve(H.all([[-12.6, -4.6], [0, -2.4], [12.6, -4.6]]), 5), 1.2, gold); cv.part({ ol: 'line' }); cv.poly(H.all([[-2, -15], [2, -15], [1.6, 0], [0, 2.4], [-1.6, 0]]), gold, { n: 'bevel', bw: 1 });
  for (const d of [-1, 1]) gear(cv, ...H([d * 13.4, -2]), 4, 8, tick * TAU * d, gold);
}

// ───── キラーからくり: くろぬりと 朱ぬりの あやつり人形。はんぶん われた 白い 面、六本の 木の 足、おうぎの 刃と くくり矢
const URU = M6(['#160c18', '#24142a', '#38203c', '#543252', '#865a7c', '#dcb4cc'], '#0c0610', [-0.36, 0.0, 0.36, 0.7, 0.92]), SHU = M6(['#5c1018', '#8e1c20', '#c4342a', '#ea5c3c', '#ff9468', '#ffe0c4'], '#380a12'), WASHI = M6(['#8a7684', '#bcaab0', '#e2d6d4', '#f8f2ec', '#ffffff', '#ffffff'], '#4a3644'), HINO = M6(['#5a3420', '#865230', '#b47a48', '#d8a26a', '#f2c894', '#fff0d4'], '#341c14');
function killer(cv, S) {
  const dn = S.down, by = -S.breath * 0.7 + S.wind * 4 + S.hurt * 2 + dn * 18, lx = S.hurt * 3 - S.hit * 1, U = (x, y) => [x + lx * Math.min(1, -y / 50), y + by * Math.min(1, Math.max(0, (-y - 6) / 26))];
  // 足 6本（うしろ → まえ）
  for (const [x, far] of [[15, 1], [26, 0], [40, 0]]) for (const d of [-1, 1]) {
    const h = U(d * (6 + x * 0.14), -34), k = [d * (x * 0.86 + 4 + dn * 4), -30 - (40 - x) * 0.1 + by * 0.5 + Math.sin(S.t * TAU + x) * 0.4], f = [d * (x + 4) + (d < 0 ? -1 : 1) * S.hit * (x > 30 ? 2 : 0), far ? -4 : 0], b = far ? -0.22 : 0;
    seg(cv, h, k, 3.2, 2.6, HINO, { bias: b }); cv.part({ ol: 'line' }); lock(cv, k, [mix(k[0], f[0], 0.4) + d * 2, mix(k[1], f[1], 0.5)], f, 2.9, URU, { ol: 'line', tip: 0.3, root: false, bias: b }); bolt(cv, k, 2.7, far ? bronze : gold);
  }
  // 左手（がめんの 左）: くくり矢の 弓
  const s1 = U(-15, -60), h1 = U(-32 - S.hit * 3, -56 - S.raise * 4 + dn * 12), e1 = [mix(s1[0], h1[0], 0.5) - 1, mix(s1[1], h1[1], 0.5) + 6];
  seg(cv, s1, e1, 3.2, 2.8, HINO); seg(cv, e1, h1, 3, 2.4, SHU); bolt(cv, e1, 2.4);
  { const T = at(h1[0] - 2, h1[1], 0.06), p = S.wind * 5; cv.part({ ol: 'line' }); const P = curve(T.all([[4, -26], [-3, -20], [-8, -8], [-8.4, 0], [-8, 8], [-3, 20], [4, 26]]), 5), n = P.length - 1; cv.stroke(P, P.map((_, i) => 0.9 + 1.5 * Math.sin(Math.PI * i / n)), URU); for (const q of [0.24, 0.76]) { const w = P[Math.round(n * q)]; cv.part({ ol: 'soft', cast: false }); cv.ell(w[0], w[1], 2, 2.2, SHU); } ink(cv, T.all([[4, -26], [4 + p, 0], [4, 26]]), '#fff4e0', 1); if (!S.hit) { cv.part({ ol: 'line', cast: false }); cv.stroke(T.all([[5 + p, 0], [-13 + p, 0]]), 0.7, HINO); cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-12 + p, -2.4], [-18 + p, 0], [-12 + p, 2.4]]), steel, { n: 'bevel', bw: 1 }); } cv.part({ ol: 'line' }); cv.ell(...T([-6, 0]), 3.2, 3.2, HINO); }
  // せなかの ぜんまい
  { const p = U(19, -74), a = S.t * TAU, k = 0.5 + 0.5 * Math.abs(Math.cos(a)); cv.part({ ol: 'line' }); cv.stroke([U(10, -62), p], 1.6, bronze); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(p[0] + d * 4 * k, p[1] - d * 3 * k, 4.4 * k + 1, 4, gold, { rot: -0.6 }); cv.part({ ol: 'none', cast: false }); cv.ell(p[0] + d * 4 * k, p[1] - d * 3 * k, 1.8 * k, 1.7, URU); } }
  // どう: つりがね形の くろぬり、朱の ひも、金の もよう
  const id = cv.part({ ol: 'line' }), c = U(-1, -50); cv.poly(shape(mirror([[0, -68], [10, -66], [16.4, -59], [17, -47], [20, -35], [15, -30], [0, -28]]).map((p) => U(...p)), 4), URU, { n: 'sphere', sph: [c[0], c[1], 20, 22] });
  cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape([U(-22, -39), U(0, -35.6), U(22, -39), U(22, -34), U(0, -30.4), U(-22, -34)], 4), SHU, { n: [-0.1, -0.2] }); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve([U(-22, -39.4), U(0, -36), U(22, -39.4)], 5), 0.8, gold);
  gear(cv, ...U(0, -50), 7.4, 10, S.t * TAU, gold, { in: SHU, hubM: gem6('#ffb02a') });
  for (const d of [-1, 1]) { ink(cv, curve([U(d * 14, -60), U(d * 11, -56), U(d * 13.6, -52), U(d * 11, -48)], 4), '#e8b848', 2); }
  { const w = S.sway * 1.6; for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.stroke(curve([U(d * 4, -34), U(d * 6 + w, -26), U(d * 5 + w, -19)], 4), 0.9, SHU); lock(cv, U(d * 5 + w, -20), U(d * 6 + w, -15), U(d * 7 + w * 1.4, -10), 2, SHU, { ol: 'line', tip: 0.6 }); } }
  // 右手: おうぎの 刃
  const sw = S.swing, s2 = U(15, -60), h2 = U(31 - Math.max(0, sw) * 4, -46 - (sw < 0 ? 18 * -sw : 0) + dn * 10), e2 = [mix(s2[0], h2[0], 0.5) + 3, mix(s2[1], h2[1], 0.5) + 5]; seg(cv, s2, e2, 3.2, 2.8, HINO); seg(cv, e2, h2, 3, 2.4, SHU); bolt(cv, e2, 2.4);
  { const R = 0.5 + (sw < 0 ? 0.2 : -1.1 * sw), T = at(h2[0], h2[1], R); for (let i = 0; i < 5; i++) { const a = -1.57 + (i - 2) * 0.32, p = (r, k) => T([Math.cos(a + k) * r, Math.sin(a + k) * r]); cv.part({ ol: 'line', cast: i % 2 === 0 }); cv.poly([p(3, 0), p(19, -0.17), p(26, 0.02), p(19, 0.17)], i % 2 ? silver : steel, { n: 'bevel', bw: 1.6, bs: 0.9 }); } cv.part({ ol: 'line' }); cv.poly(shape(Array.from({ length: 9 }, (_, i) => { const a = -1.57 + (i - 4) * 0.19; return T([Math.cos(a) * 11, Math.sin(a) * 11]); }).concat([T([3, 0]), T([-3, 0])]), 2), SHU, { n: 'sphere' }); bolt(cv, T([0, -7]), 1.6); cv.part({ ol: 'line' }); cv.ell(h2[0], h2[1], 3.4, 3.4, HINO); }
  // 頭: 黒い おかっぱ と 白い 面（右は われて 歯車が 見える）
  const H = at(...U(0, -80 + S.hit * 1.4 + dn * 5), S.hurt * 0.14 + S.sway * 0.03 + S.wind * 0.1, 1.06); cv.part({ ol: 'line' }); cv.stroke([U(0, -68), H([0, 8])], 2.6, HINO);
  const hid = cv.part({ ol: 'line' }), hc = H([-1, -3]); cv.poly(shape(H.all(mirror([[0, -16], [9, -14.4], [15, -7], [16, 3], [14.6, 10], [9, 9], [0, 9]])), 4), URU, { n: 'sphere', sph: [hc[0], hc[1], 17.4, 15] }); void hid;
  cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all(mirror([[0, -8], [8, -7], [11, -1], [9.6, 6], [4.4, 11], [0, 12]])), 4), M6(['#2a1a14', '#3e281c', '#543826', '#6c4a32', '#846042', '#a07c58']), { n: [0.1, 0] });
  gear(cv, ...H([6.4, 1.6]), 4, 8, -S.t * TAU, gold); { const p = H([6.4, 1.6]); cv.part({ ol: 'none', cast: false }); if (!S.shut) { dot(cv, p[0], p[1], 2.2 + S.hit * 0.6, 2.2 + S.hit * 0.6, '#ff5a2a'); dot(cv, p[0], p[1], 1.2, 1.2, '#ffe08a'); } }
  const f = cv.part({ ol: 'line', cast: true }), fc = H([-3, 0]); cv.poly(shape(H.all([[0, -8.4], [2.4, -5], [0.4, -2], [3.4, 1], [1.2, 4], [3, 7], [1, 12], [-4.4, 11], [-9.8, 6], [-11.2, -1], [-8, -7.2]]), 2), WASHI, { n: 'sphere', sph: [fc[0], fc[1], 13, 13] }); void f;
  { const p = H([-4.8, 0.6]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.6, -1, '#24142a'); else if (S.shut) ink(cv, curve([[p[0] - 3, p[1]], [p[0], p[1] + 1.4], [p[0] + 3, p[1]]], 4), '#24142a', 3); else { cv.part({ ol: 'none', cast: false }); cv.poly(shape(H.all([[-8.4, -0.4], [-4.4, -1.6], [-1.4, 1.2], [-4.6, 2.6]]), 3), URU, { n: [0, 0] }); dot(cv, p[0], p[1] + 0.1, 1.2, 1.2, '#ff5a2a'); dot(cv, p[0] - 0.4, p[1] - 0.3, 0.5, 0.5, '#ffe8b0'); } }
  ink(cv, H.all([[-8, -3.6], [-3.4, -4.4]]), '#24142a', 3); dot(cv, ...H([-7.6, 5]), 1.9, 1.3, '#e8584a'); { const p = H([-1.6, 7.4]); dot(cv, p[0], p[1], 1.9, 1.1 + S.open * 1.2, '#c4342a'); }
  // まえ髪・ひもかざり
  cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-15, -2], [-12.4, -10], [0, -15], [12.4, -10], [15, -2], [11, -5.6], [6, -6.4], [0, -6.6], [-6, -6.4], [-11, -5.6]]), 3), URU, { n: 'sphere' }); for (const x of [-7, -2.4, 2.4, 7]) cv.crease(H.all([[x * 0.8, -12], [x, -7]]), 0.4, 0.3, { parts: [cv.cur] });
  for (const d of [-1, 1]) { const p = H([d * 13.6, -9]); cv.part({ ol: 'line' }); cv.poly(shape([[p[0], p[1]], [p[0] + d * 6, p[1] - 6], [p[0] + d * 8, p[1] + 1], [p[0] + d * 5, p[1] + 3]], 3), SHU, { n: 'sphere' }); lock(cv, [p[0] + d, p[1] + 1], [p[0] + d * 4, p[1] + 8], [p[0] + d * 3.4 + S.sway, p[1] + 15], 1.3, SHU, { ol: 'line', tip: 0.5 }); bolt(cv, p, 2); }
  void eye; void brow; void crest; void lock;
}

// ───── 黄金ゴーレム: 神殿を まもる やさしい 大男。星を ほった むねの 宝石、丸い 岩の こぶし、こけた ひび
const GO = M6(['#6a3a0e', '#a4661a', '#d89a2c', '#f8c84c', '#ffe88c', '#fffbe0'], '#3c200a', [-0.42, -0.06, 0.32, 0.68, 0.92]), GOD = M6(['#4e2a0c', '#7c4a14', '#aa7422', '#d09a38', '#ecc468', '#fff0b8'], '#301a08'), AQ = M6(['#0c7a94', '#18aac0', '#3cd8e0', '#84f4f0', '#d0fffa', '#ffffff'], '#0a4458');
function golem(cv, S) {
  const dn = S.down, by = -S.breath * 0.8 + S.wind * 3 + S.hurt * 1.6 + dn * 14, lx = S.hurt * 3 - S.hit, U = (x, y) => [x + lx * Math.min(1, -y / 60), y + by * Math.min(1, Math.max(0, (-y - 6) / 24))];
  const block = (pts, m, o = {}) => { const i = cv.part({ ol: 'line', cast: o.cast }); cv.poly(o.hard ? pts : shape(pts, 3), m, { n: 'bevel', bw: o.bw || 3.4, bs: 0.78, tilt: [-0.06, -0.12] }); return i; };
  // 足
  for (const d of [-1, 1]) { const x = d * 14; block([[x - 9, -26 + by * 0.6], [x + 9, -26 + by * 0.6], [x + 9.6, -12], [x - 9.6, -12]], GOD); const i = block([[x - 12.4, -2], [x - 11, -11], [x - 4, -14], [x + 5, -14], [x + 11, -11], [x + 12.4, -2], [x + 9, 0], [x - 9, 0]], GO); cv.crease([[x - 9, -7], [x + 9, -7]], 0.6, -0.4, { parts: [i] }); for (const k of [-6, 0, 6]) cv.crease([[x + k, -5.6], [x + k, -0.6]], 0.5, -0.4, { parts: [i] }); }
  // こし
  block([U(-18, -36), U(18, -36), U(20, -26), U(8, -20), U(-8, -20), U(-20, -26)], GOD); { const p = U(0, -28); cv.part({ ol: 'line' }); cv.poly([[p[0] - 7, p[1] - 6], [p[0] + 7, p[1] - 6], [p[0] + 5, p[1] + 12], [p[0], p[1] + 15], [p[0] - 5, p[1] + 12]], M6(['#0e2e52', '#184a7c', '#2870ac', '#4a9cd4', '#8cccf4', '#e0f6ff'], '#0a1c34'), { n: 'bevel', bw: 1.4 }); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(p[0], p[1] + 3, 4, 0.46), GO, { n: [-0.2, -0.4] }); }
  // うで（なげる ように ふる）
  const arm = (d) => {
    const sw = d > 0 ? S.swing : S.swing * 0.25, sh = U(d * 34, -74), e = U(d * (43 - Math.max(0, sw) * 4), -54 - (sw < 0 ? 22 * -sw : 0)), h = U(d * (43 - Math.max(0, sw) * 12), -30 - (sw < 0 ? 62 * -sw : 0) + Math.max(0, sw) * 10 + dn * 8);
    cv.part({ ol: 'line' }); cv.stroke([sh, e], [8, 8], GOD); cv.part({ ol: 'line' }); cv.stroke([e, [mix(e[0], h[0], 0.5), mix(e[1], h[1], 0.5)], h], [9.4, 11, 11], GO); const f = cv.cur; const m = [mix(e[0], h[0], 0.35), mix(e[1], h[1], 0.35)]; cv.part({ ol: 'none', clip: f, cast: false }); cv.stroke([[m[0] - 14, m[1]], [m[0] + 14, m[1]]], 1.8, AQ);
    cv.part({ ol: 'line' }); cv.poly(shape([[h[0] - 12, h[1] - 2], [h[0] - 9, h[1] - 9], [h[0] + 9, h[1] - 9], [h[0] + 12, h[1] - 2], [h[0] + 11, h[1] + 9], [h[0], h[1] + 12.4], [h[0] - 11, h[1] + 9]], 4), GO, { n: 'sphere' }); const i = cv.cur; for (const k of [-5, 0.4, 5.6]) cv.crease([[h[0] + k, h[1] + 1.4], [h[0] + k * 1.05, h[1] + 11]], 0.6, -0.42, { parts: [i] }); cv.crease(curve([[h[0] - 10, h[1] + 1.4], [h[0], h[1] - 0.4], [h[0] + 10, h[1] + 1.4]], 4), 0.6, -0.36, { parts: [i] });
  };
  arm(-1); if (S.swing <= 0) arm(1);
  // むね
  const id = cv.part({ ol: 'line' }), c = U(-2, -62); cv.poly(shape(mirror([[0, -86], [20, -85], [32, -78], [35, -64], [30, -46], [20, -36], [0, -33]]).map((p) => U(...p)), 4), GO, { n: 'sphere', sph: [c[0], c[1], 40, 30] });
  cv.crease(curve([U(-30, -50), U(-14, -46), U(0, -44.6), U(14, -46), U(30, -50)], 4), 0.8, -0.36, { parts: [id] }); cv.crease([U(0, -44), U(0, -34)], 0.7, -0.36, { parts: [id] }); for (const d of [-1, 1]) { cv.crease(curve([U(d * 25, -80), U(d * 22, -66), U(d * 27, -54)], 4), 0.7, -0.26, { parts: [id] }); for (const y of [-76, -56]) bolt(cv, U(d * 29, y), 1.5, GOD); }
  ink(cv, [U(-22, -84), U(-18, -77), U(-21, -72), U(-17, -67)], '#7a4a14', 2); ink(cv, [U(-18, -77), U(-13, -75)], '#7a4a14', 1);
  if (S.swing > 0) arm(1);
  for (const d of [-1, 1]) { const p = U(d * 34, -78); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 13, 11.4, GO, { rot: d * 0.3 }); const i = cv.cur; cv.crease(arc(p[0], p[1] + 1, 9.6, 8, 190, 350, 10), 0.6, -0.34, { parts: [i] }); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(p[0], p[1] - 0.6, 4.4, 0.46), GOD, { n: [0.2, 0.3] }); }
  { const p = U(0, -62); cv.part({ ol: 'line' }); cv.poly(starPts(p[0], p[1], 15, 0.58), GOD, { n: 'bevel', bw: 3 }); cv.part({ ol: 'line' }); cv.ell(p[0], p[1] + 0.4, 7.4, 7.4, gem6('#e83a5a')); cv.part({ ol: 'none', cast: false }); cv.poly([[p[0] - 4.6, p[1] - 2.4], [p[0] - 1, p[1] - 5], [p[0] - 1.4, p[1] - 2]], M6(['#ffb0bc', '#ffc8d0', '#ffe0e4', '#fff', '#fff', '#fff']), { n: [-0.4, -0.4] }); }
  // 頭
  const H = at(...U(0, -96 + S.hit * 1.4 + dn * 5), S.hurt * 0.08, 1), hid = cv.part({ ol: 'line' }), hc = H([-1, -3]); cv.poly(shape(H.all(mirror([[0, -15], [12, -14], [17, -7], [17.4, 4], [13, 11], [0, 13]])), 4), GO, { n: 'sphere', sph: [hc[0], hc[1], 20, 17] });
  cv.part({ ol: 'soft', clip: hid, cast: false }); cv.poly(shape(H.all([[-14, -3], [0, -4.4], [14, -3], [13.4, 4.4], [0, 5], [-13.4, 4.4]]), 3), M6(['#241208', '#341c0e', '#482a16', '#5e3a20', '#764c2c', '#8e6440']), { n: [0.1, 0.1] });
  for (const d of [-1, 1]) { const p = H([d * 6.8, 0.2]); cv.part({ ol: 'none', cast: false }); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 3, d, '#5ae8f0', 3); else if (S.shut) ink(cv, curve([[p[0] - 3.4, p[1] - 0.2], [p[0], p[1] + 1.6], [p[0] + 3.4, p[1] - 0.2]], 4), '#3cd8e0', 3); else { dot(cv, p[0], p[1], 3.6, 3.4, '#18aac0'); dot(cv, p[0], p[1] + 0.2, 2.6, 2.6, '#6af0f0'); dot(cv, p[0] - 0.8, p[1] - 0.9, 1.1, 1.1, '#ffffff'); } }
  cv.crease(curve(H.all([[-6, 8.6], [0, S.open > 0.5 ? 7.4 : 9.8], [6, 8.6]]), 4), 0.7, -0.6, { parts: [hid] }); cv.crease(H.all([[-14, -7.4], [0, -8.8], [14, -7.4]]), 0.6, -0.34, { parts: [hid] });
  // 額の 石・耳の 円ばん・頭の 若葉
  cv.part({ ol: 'line' }); cv.poly(H.all([[0, -13.4], [3.4, -9.6], [0, -5.8], [-3.4, -9.6]]), AQ, { n: 'bevel', bw: 1.4 }); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(...H([d * 17.4, 0]), 3.4, 5.4, GOD); cv.part({ ol: 'soft', cast: false }); cv.ell(...H([d * 17.8, 0]), 1.6, 2.8, AQ); }
  const LF = M6(['#1e5a30', '#2e8040', '#4eac50', '#84d468', '#c4f49c', '#f4ffe0'], '#123a24'), w = S.sway * 0.14; for (const [a, L] of [[-0.75 + w, 9], [0.7 + w, 7.6]]) { const T = at(...H([5, -14]), a); cv.part({ ol: 'line' }); cv.poly(shape(T.all([[0, 0], [-3, -L * 0.45], [0, -L], [3, -L * 0.45]]), 3), LF, { n: 'sphere' }); }
}
const shineFx = (g, S) => { for (const [x, y, r, p] of [[-42, -86, 3, 0], [30, -100, 2.6, 0.4], [46, -40, 2.4, 0.7]]) g.star(x, y, r * (0.25 + 0.85 * Math.sin(((S.t + p) % 1) * Math.PI)), '#fff6c0'); };
export const MECHS = {
  clockwork_knight: { size: [54, 56], u: 2, pad: [4, 2], kind: 'swing', paint: clockwork },
  killer_karakuri: { size: [52, 50], u: 2, pad: [4, 1], kind: 'swing', paint: killer },
  gold_golem: { size: [56, 60], u: 2, pad: [3, 1], kind: 'swing', paint: golem, over: shineFx },
};
void INK;
