// 第139回 幻の主: 虹の大鳥・星の骨くじら（ざひょうは 1ドット = 2マス）
import { M6, gem6, shape, at, curve, ink, dot, lock, eye, ouch, blush, mix } from './mon-fine-kit.js';
import { gold, soft, crisp, glow, star, twinkle } from './mon-fine-d3.js';
import { ribbon } from './mon-fine-d1-kit.js';
import { limb, ball, crack, lump } from './mon-fine-d2-kit.js';
import { long } from './mon-fine-evo3.js';
import { nushi, cosmos, texture, glassy, trim } from './mon-fine-nushi-kit.js';

const TAU = Math.PI * 2;
// ───── 虹の大鳥: 白銀の 鳥。尾は 七色の 光の おび。羽の さきにも うっすら 虹
const SIL = soft(['#6a70b0', '#9aa2d6', '#c6cef0', '#e8eefc', '#ffffff', '#ffffff'], '#343c70', [-0.34, 0.02, 0.36, 0.7, 0.95]), SILD = soft(['#4e5c8c', '#7484b0', '#9cacd0', '#c0cee8', '#e4eefc', '#ffffff'], '#283258', [-0.5, -0.16, 0.18, 0.54, 0.88]), CREST = gem6('#6ad8ff');
const BOW = [['#c81e4a', '#ff4a6a', '#ffc0c8'], ['#d8641a', '#ff9a3c', '#ffe0b0'], ['#c89a10', '#ffdc3c', '#fffbc8'], ['#1e9a48', '#54dc70', '#d0ffd0'], ['#1a8ac0', '#4ad0ff', '#d4f8ff'], ['#2a48c8', '#5a80ff', '#ccdcff'], ['#8a2ac8', '#c864ff', '#f4d4ff']], BOWM = BOW.map(([a, b, c]) => soft([a, mixH(a, b, 0.5), b, mixH(b, c, 0.4), c, '#ffffff'], mixH(a, '#140c2c', 0.5), [-0.5, -0.2, 0.2, 0.6, 0.9]));
function mixH(a, b, k) { const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), p = h(a), q = h(b); return `#${p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; }
// 羽 1まい: ねもと → さき。c … さきの 色
function plume(cv, a, b, w, m, c, bend = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], v = [-u[1], u[0]], P = (l, s) => [a[0] + u[0] * l * L + v[0] * (s * w + bend * Math.sin(l * 2.6)), a[1] + u[1] * l * L + v[1] * (s * w + bend * Math.sin(l * 2.6))], id = cv.part({ ol: 'line', cast: true });
  cv.poly(crisp([P(0, -0.5), P(0.4, -0.96), P(0.8, -0.86), [...P(1, 0.1), 1], P(0.82, 0.86), P(0.4, 0.96), P(0, 0.5)], 3), m, { n: 'sphere' }); if (c) { const p = P(0.93, 0); cv.glaze(p[0], p[1], w * 2.2, w * 2.2, c, 0.62, { parts: [id] }); } cv.crease([P(0.08, 0), P(0.9, 0.06)], 0.42, -0.24, { parts: [id] }); return id;
}
function birdWing(cv, sh, S, d, far) { // d … 1: みぎへ ひらく / -1: ひだりへ
  const f = (far ? 0.2 : -0.09) + S.flap * 0.16 + S.wind * 0.16 - S.hit * 0.5 + S.hurt * 0.12 - S.down * 0.9, k = far ? 0.85 : 1.08, A = (a, l, o = sh) => [o[0] + Math.cos(a) * l * d, o[1] - Math.sin(a) * l], el = A(0.4 + f * 0.5, 24 * k), wr = A(0.8 + f, 27 * k, el), m = far ? SILD : SIL;
  // 風切り羽（そとから うちへ）
  const N = 9; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = mix(1.0, -0.24, u) + f * (1 - u * 0.4), L = mix(53, 37, u ** 1.4) * k * (i === 0 ? 0.9 : 1), r = [mix(wr[0], mix(wr[0], el[0], 0.9), u), mix(wr[1], mix(wr[1], el[1], 0.9), u)]; plume(cv, r, A(a, L, r), 4.9 * k, m, BOW[Math.min(6, Math.floor(u * 6.99))][1], -d * 2.4); }
  for (let i = 0; i < 6; i++) { const u = i / 5, r = [mix(el[0], sh[0], u * 0.86), mix(el[1], sh[1], u * 0.86)]; plume(cv, r, A(mix(-0.36, -0.86, u) + f * 0.4, mix(34, 25, u) * k, r), 5 * k, m, BOW[6 - i][1], -d * 2); }
  // 雨おおい羽（2だん）
  const Q = curve([sh, el, wr, A(0.96 + f, 9 * k, wr)], 6), W = cv.part({ ol: 'line', cast: true }); cv.stroke(Q, Q.map((_, i) => mix(7.4, 2.8, (i / (Q.length - 1)) ** 0.8) * k), m); texture(cv, W, 'leaf', 0.3, { s: 0.9 });
  for (const [n, L, w, a0, a1] of [[8, 24, 4.4, 1, -0.6], [9, 15, 4, 0.9, -0.62], [8, 9, 3.8, 0.8, -0.6]]) for (let i = 0; i < n; i++) { const u = i / (n - 1), q = u < 0.5 ? u * 2 : u * 2 - 1, r = u < 0.5 ? [mix(wr[0], el[0], q), mix(wr[1], el[1], q)] : [mix(el[0], sh[0], q * 0.8), mix(el[1], sh[1], q * 0.8)]; if (L < 20) r[1] -= (L < 12 ? 4 : 1) * k; plume(cv, r, A(mix(a0, a1, u) + f * (1 - u * 0.5), L * k, r), w * k, m, null, -d); }
  ball(cv, wr, 2.6 * k, null, gold, { cast: false });
}
function tori(cv, S) {
  const dn = S.down, by = -S.breath * 2.2 - S.wind * 2 + S.hit * 6 + S.hurt * 2 + dn * 40 - 2, bx = S.wind * 6 - S.hit * 8 + S.hurt * 4 - dn * 14, U = (x, y) => [x + bx, y + by], w = S.sway, ph = S.t * TAU;
  // 七色の 尾: ふとい 光の おびが うねって ながれる
  const B = U(18, -80), C = curve([B, [mix(B[0], 88, 0.55), mix(B[1], -76 + dn * 40, 0.6) - 3], [84, -62 + dn * 34], [80, -33 + dn * 14], [48, -20], [8, -22], [-34, -21], [-68, -30 + dn * 6], [-86, -50 + dn * 14]], 6), NC = C.length - 1;
  { const nm = C.map((_, j) => { const a = C[Math.max(0, j - 1)], b = C[Math.min(NC, j + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
    for (const back of [true, false]) for (let n = 0; n < 7; n++) { const i = back ? n : 6 - n; if (back) continue; const s0 = i - 3, end = NC - Math.abs(s0) * 1.6 - (i % 2) * 2.2, P = [], R = []; for (let j = 0; j <= 30; j++) { const q = j / 30, e = q * end, k = Math.min(NC - 1, Math.floor(e)), f = e - k, w0 = q < 0.16 ? mix(1.1, 4.1, q / 0.16) : q < 0.72 ? 4.1 : mix(4.1, 6.6, (q - 0.72) / 0.28), wv = Math.sin(ph - q * 9) * 2.6 * Math.min(1, q * 3) + (q > 0.6 ? Math.sin(ph - q * 6 + i) * (q - 0.6) * 7 : 0), o = -s0 * w0 + wv, nx = mix(nm[k][0], nm[k + 1][0], f), ny = mix(nm[k][1], nm[k + 1][1], f); P.push([mix(C[k][0], C[k + 1][0], f) + nx * o, Math.min(-3.6, mix(C[k][1], C[k + 1][1], f) + ny * o)]); R.push((q < 0.16 ? mix(1.1, 2.7, q / 0.16) : 2.7) * (q > 0.8 ? Math.sqrt(Math.max(0.01, 1 - ((q - 0.8) / 0.2) ** 1.6)) : 1)); }
      const id = cv.part({ ol: 'soft', cast: false }), rb = ribbon(P, R); cv.poly(rb, BOWM[i], { n: 'sphere', cx: 0.2, cy: 0.5 }); const xs = rb.map((p) => p[0]), ys = rb.map((p) => p[1]); glassy(cv, id, [BOW[i][0], BOW[i][1], BOW[i][1], mixH(BOW[i][1], BOW[i][2], 0.6), BOW[i][2], '#ffffff'], S.t, { w: 64, sk: 0.5, b: 0.5, g: 0, c: [0, -40], box: [Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1] }); } }
  birdWing(cv, U(-13, -96), S, 1, true);
  // 足
  for (const [x, k] of [[8, 0.86], [-2, 1]]) { const h = U(x, -62), a = [h[0] + 7 - dn * 10, h[1] + 13 - dn * 6], t = [a[0] + 5, a[1] + 8]; limb(cv, [h, a], [5.4 * k, 2.4 * k], k < 1 ? SILD : SIL); limb(cv, [a, t], [1.7 * k, 1.4 * k], gold); for (const q of [-0.5, 0.2, 0.9]) lock(cv, t, [t[0] + Math.cos(q + 0.7) * 4, t[1] + Math.sin(q + 0.7) * 4], [t[0] + Math.cos(q + 1.3) * 7, t[1] + Math.sin(q + 1.3) * 7], 1.4 * k, gold, { ol: 'line', tip: 0.2, root: false }); }
  // 体・くび
  const hd = [-55 - S.hit * 6 + S.wind * 9 + S.hurt * 4 + bx * 0.3 - dn * 4, -130 + by * 0.8 + S.wind * -4 + S.hit * 15 + S.breath * -0.8 + dn * 44]; { const id = cv.part({ ol: 'line', cast: true }), c = U(-6, -84); cv.poly(shape([U(-32, -94), U(-31, -78), U(-20, -64), U(-4, -58), U(12, -62), U(26, -71), U(24, -80), U(10, -92), U(-8, -101), U(-24, -103)], 5), SIL, { n: 'sphere', sph: [c[0], c[1], 32, 25] }); texture(cv, id, 'leaf', 0.24, { s: 0.7, box: [-70, -150, 60, 0] });
    const Q = curve([U(-15, -88), U(-32, -96), [mix(U(-38, 0)[0], hd[0], 0.5) - 1, mix(U(0, -108)[1], hd[1], 0.4)], [hd[0] + 5, hd[1] + 5]], 7), n = cv.part({ ol: 'soft', root: true }); cv.stroke(Q, Q.map((_, i) => mix(15, 7.4, (i / (Q.length - 1)) ** 0.7)), SIL, { lw: 0.95 }); texture(cv, n, 'leaf', 0.2, { s: 0.8, box: [-100, -170, 20, 0] });
    // むねの 首かざり（ななつの 玉）
    for (let i = 0; i < 7; i++) { const u = i / 6, p = [mix(U(-45, 0)[0], U(-21, 0)[0], u) + (1 - (2 * u - 1) ** 2) * -1, mix(U(0, -93)[1], U(0, -103)[1], u) + (1 - (2 * u - 1) ** 2) * 9]; ball(cv, p, 2.7 + (i === 3 ? 1 : 0), null, gem6(BOW[i][1])); } }
  // 頭
  { const T = at(hd[0], hd[1], S.wind * -0.2 + S.hit * 0.16 - S.hurt * 0.16 + w * 0.01 + dn * -0.1, 1.12), op = Math.max(S.open, 0);
    for (const [a, L, k, q] of [[-0.02, 25, 6, 3.4], [0.3, 31, 5, 3.4], [0.62, 34, 3, 3.6], [0.96, 29, 2, 3.4], [1.3, 21, 0, 3]]) { const e = a + w * 0.03 + S.wind * 0.16 - S.hit * 0.2 - S.hurt * 0.2, r = T([4.4 - a * 3, -4 - a * 3.4]); plume(cv, r, [r[0] + Math.cos(e) * L, r[1] - Math.sin(e) * L], q, SIL, BOW[k][1], 2.4); }
    if (op > 0.05) { cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-5, 2], [-16, 5 + op * 6], [-9, 7 + op * 4], [-2, 6]]), 3), gold, { n: 'sphere' }); cv.part({ ol: 'none', cast: false }); cv.poly(T.all([[-4, 1], [-15, 4 + op * 4], [-5, 5]]), M6(['#8a2438', '#a83448', '#c8485c', '#e06474', '#f08c98', '#ffc0c4']), { n: [0, 0] }); }
    const id = cv.part({ ol: 'line', cast: true }), c = T([-1, -2]); cv.poly(shape(T.all([[-9, -1], [-7.6, -6], [-2, -9.6], [5, -8.4], [9.4, -2], [8, 5], [1, 8.4], [-6, 6]]), 5), SIL, { n: 'sphere', sph: [c[0], c[1], 13, 12] });
    cv.part({ ol: 'line', cast: true }); cv.poly(crisp(T.all([[-6.4, -4.4], [-12, -4.2], [-18.6, 0], [-20.6, 5.6], [-14, 3], [-6.6, 3]]).map((p, i) => (i === 3 ? [...p, 1] : p)), 4), gold, { n: 'sphere' }); dot(cv, ...T([-11.4, -1.4]), 0.8, 0.6, '#5a3410');
    const p = T([-1.6, -1.8]); if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], 3, 1, '#283258', 4); } else { cv.glaze(p[0] + 3, p[1] - 1, 7, 4, '#8ac8ff', 0.5); eye(cv, p[0], p[1], 7.8, 7.4, { side: 1, iris: ['#3a5ac8', '#6ac0ff', '#e8f8ff'], lid: S.wind || S.hit ? 0.3 : 0.18, tilt: S.wind || S.hit ? 0.22 : 0.08, pupil: 'round', pr: 0.5, shut: S.shut, look: [-0.3, 0], ir: 0.9, bold: true }); } blush(cv, ...T([-1, 4.4]), 3, 1.6, '#ff9ac0', 0.45);
    cv.part({ ol: 'line', cast: false }); cv.poly(crisp(T.all([[-3.4, -7.6], [0, -13, 1], [3.4, -7.8], [0, -5]]).map((q, i) => (i === 1 ? [...q, 1] : q)), 3), CREST, { n: 'bevel', bw: 1.4 }); void id; void glow; }
  birdWing(cv, U(-2, -94), S, 1, false);
}
const toUnder = (g) => { g.ell(6, 0.3, 52, 2.8, '#0c1230', 0.36, true); };
const toFx = (g, S) => {
  for (let i = 0; i < 14; i++) { const p = (S.t + i * 0.37) % 1, x = 84 - p * 160, y = -26 + ((i % 7) - 3) * 4.4 + Math.sin(p * 9 + i) * 3 - (p > 0.75 ? (p - 0.75) * 70 : 0) - (p < 0.1 ? (0.1 - p) * 200 : 0); g.star(x, Math.min(-6, y), 3.2 * Math.sin(p * Math.PI) + 0.3, i % 2 ? '#ffffff' : BOW[i % 7][2]); }
  twinkle([[-78, -150, 3.4, 0, '#ffffff'], [-84, -84, 3, 0.5, '#ffe0f4'], [84, -140, 3, 0.25, '#d0f8ff'], [-40, -36, 2.6, 0.7, '#fff6c0']])(g, S);
  if (S.wind) for (let i = 0; i < 7; i++) { const a = 3.5 + i * 0.4; for (const r of [30, 40]) g.star(-52 + Math.cos(a) * r, -122 + Math.sin(a) * r, 2.6, BOW[i][1]); }
  if (S.hit > 0.5) for (let i = 0; i < 7; i++) { const P = []; for (let k = 0; k <= 12; k++) { const q = k / 12, a = 3.0 + q * 1.5, r = 24 + i * 3.4; P.push([-44 + Math.cos(a) * r, -66 + Math.sin(a) * r * 1.2]); } g.line(P, BOW[6 - i][1], 0.92, 5); g.star(P[0][0], P[0][1], 3, '#ffffff'); }
};

// ───── 星の骨くじら: 星空で できた 体に 白い 骨。あばらの なかで 小さな 銀河が 回る
const BONE = soft(['#8a84a8', '#b4aec8', '#dcd6e4', '#f6f2f4', '#ffffff', '#ffffff'], '#3a3460', [-0.5, -0.2, 0.14, 0.5, 0.86]), BONED = soft(['#5c5884', '#7e78a6', '#a29cc4', '#c4bedc', '#e6e2f4', '#ffffff'], '#2a2650', [-0.5, -0.2, 0.14, 0.5, 0.86]), VOID = soft(['#0a0a30', '#121248', '#1c1c64', '#2a2c84', '#4448b0', '#8a94e8'], '#0a0826'), NIGHT = ['#080828', '#0e0e40', '#18185a', '#262878', '#4044a8', '#8c98f0'];
function kujira(cv, S) {
  const dn = S.down, bob = -Math.sin(S.t * TAU) * 2.4 + S.wind * 3 + S.hurt * 2 + dn * 20, fx = S.wind * 7 - S.hit * 8 + S.hurt * 4, r0 = S.wind * -0.08 + S.hit * 0.08 + S.hurt * 0.04 + dn * 0.03, K = at(fx, -67 + bob, r0, 1), tw = Math.sin(S.t * TAU - 1.2) * 5 + S.hit * -8 + S.wind * 7 + dn * 6;
  const Q = (x, y) => { const q = Math.max(0, (x - 20) / 80); return K([x, y + 64 + tw * q * q]); }, A = (l) => l.map(([x, y, c]) => [...Q(x, y), c]), op = Math.max(0.12, S.open * 0.9) - dn * 0.1;
  // おくの ひれ
  { const f = tw * 0.8, id = cv.part({ ol: 'line' }); cv.poly(shape(A([[-22, -40], [-10, -34], [2, -18 - f], [6, -8 - f], [-6, -12 - f], [-22, -28]]), 4), VOID, { n: 'sphere' }); cosmos(cv, id, { base: NIGHT, t: S.t, neb: ['#5a3ab8', '#2a6ad0', 0.4] }); limb(cv, A([[-18, -36], [-8, -26 - f * 0.5], [2, -12 - f]]), [2.6, 1.8, 0.8], BONED); }
  // 体（星空）: せなか → 尾びれ
  const body = cv.part({ ol: 'line', cast: true }), bc = Q(-14, -62); cv.poly(crisp(A([[-88, -70], [-80, -86], [-58, -98], [-30, -104], [0, -101], [26, -90], [48, -76], [64, -71], [74, -78], [80, -94], [98, -106, 1], [97, -88], [88, -70], [99, -54], [98, -42, 1], [82, -50], [72, -60], [56, -56], [36, -44], [12, -30], [-14, -23], [-44, -24], [-70, -34], [-86, -50]]), 6), VOID, { n: 'sphere', sph: [bc[0], bc[1], 84, 46] });
  cosmos(cv, body, { base: NIGHT, neb: ['#8a34c8', '#1e78e0', 0.66], t: S.t, ox: 30, oy: 10, gal: { c: Q(4, -61), R: 44, q: 0.7, tilt: -0.3, rot: S.t * 2.0944, gain: 1.05 + S.raise * 0.2 } });
  // 尾びれの 骨
  for (const l of [[[78, -72], [86, -88], [96, -102]], [[80, -70], [90, -82], [96, -92]], [[80, -66], [90, -58], [96, -46]], [[78, -64], [84, -54], [92, -47]]]) limb(cv, A(l), [2, 1.7, 0.7], BONE);
  // あばら（むこうがわ）
  const SP = (u) => { const P = [[-34, -87], [-16, -89.6], [4, -87], [24, -79.6], [44, -70], [62, -65], [78, -68]], q = u * 6, i = Math.min(5, Math.floor(q)), f = q - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(6, i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)); };
  // あばら
  const RB = 9; for (let i = RB - 1; i >= 0; i--) { const u = 0.02 + i * 0.066, p = SP(u), k = [0.84, 0.98, 1, 0.97, 0.9, 0.8, 0.66, 0.5, 0.34][i], L = 54 * k, br = Math.sin(S.t * TAU + i * 0.4) * 0.8, P = curve(A([[p[0], p[1]], [p[0] + 9 * k, p[1] + L * 0.22], [p[0] + 9.6 * k + br, p[1] + L * 0.6], [p[0] - 1 + br, p[1] + L * 0.96], [p[0] - 7 * k, p[1] + L * 1.03]]), 4), n = P.length - 1; cv.part({ ol: 'line', cast: true }); cv.stroke(P, P.map((_, j) => mix(2.9, 1, (j / n) ** 1.6) * (0.75 + 0.25 * k)), BONE); }
  // せぼね
  for (let i = 19; i >= 0; i--) { const u = i / 19.4, p = SP(u), q = SP(Math.min(1, u + 0.02)), a = Math.atan2(q[1] - p[1], q[0] - p[0]), r = mix(5.4, 2, u ** 1.2), T = at(...Q(p[0], p[1]), a + r0, 1); cv.part({ ol: 'line', cast: true }); cv.poly(shape(T.all([[-r * 0.3, -r * 0.6], [r * 0.5, -r * 2.1], [r * 1.3, -r * 2], [r * 0.8, -r * 0.5]]), 3), BONE, { n: 'sphere' }); ball(cv, T([0, 0]), r * 0.86, r, BONE); if (r > 3) dot(cv, ...T([-r * 0.1, r * 0.1]), r * 0.24, r * 0.3, '#8a84b0'); }
  // 頭の 骨
  const H = at(...Q(-52, -67), r0 + S.hit * -0.02 + S.hurt * -0.06, 1);
  { // 下あご
    const J = at(...H([16, 14]), H.rot - op * 0.5, 1), P = curve(J.all([[2, -2], [-12, 13], [-32, 16], [-48, 6], [-52, -3]]), 5); cv.part({ ol: 'line', cast: true }); cv.stroke(P, P.map((_, i) => mix(5.6, 3.4, i / (P.length - 1))), BONE); for (let i = 0; i < 7; i++) { const u = 0.3 + i * 0.1, p = P[Math.round(u * (P.length - 1))]; cv.part({ ol: 'line', cast: false }); cv.poly([[p[0] - 1.8, p[1] - 2.6], [p[0] + 1.8, p[1] - 2.6], [p[0] - 0.2, p[1] - 7.4]], BONE, { n: [-0.3, -0.3] }); } }
  { const id = cv.part({ ol: 'line', cast: true }), c = H([0, -6]); cv.poly(shape(H.all([[-40, 7], [-44, 1], [-38, -7], [-22, -14], [-6, -22], [8, -25], [20, -21], [26, -10], [25, 4], [18, 14], [8, 16], [0, 10], [-14, 8], [-28, 9]]), 6), BONE, { n: 'sphere', sph: [c[0], c[1], 40, 24] }); texture(cv, id, 'rock', 0.12, { s: 1.2, box: [-110, -130, 0, 0] });
    for (let i = 0; i < 8; i++) { const p = H([-36 + i * 4.8, 7.6 + Math.sin(i * 0.5) * 0.8]); cv.part({ ol: 'line', cast: false }); cv.poly([[p[0] - 2, p[1] - 0.6], [p[0] + 2, p[1] - 0.6], [p[0] + 0.2, p[1] + 5.4]], BONE, { n: [-0.3, -0.3] }); }
    crack(cv, id, H.all([[6, -24], [3, -18], [7, -14], [4, -10]]), 0.5, 0.4); cv.crease(curve(H.all([[-38, -1], [-22, -6], [-8, -10]]), 5), 0.6, -0.26, { parts: [id] }); cv.crease(curve(H.all([[18, -14], [14, -4], [18, 8]]), 5), 0.6, -0.24, { parts: [id] });
    // はなの あな（しおの 出る ところ）
    cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(...H([-3, -18.6]), 3.4, 1.7, VOID, { rot: -0.4 }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(...H([-28, -5]), 4.4, 1.5, BONED, { rot: -0.3 });
    // 目: やさしい 星の 火
    { const p = H([5, -5.4]), o = cv.part({ ol: 'line', clip: id, cast: false }); cv.poly(shape(H.all([[-3.6, -4], [2, -13], [11, -11.6], [15, -4], [11, 3], [3, 3.4]]), 5), VOID, { n: [0.1, 0.1] }); cosmos(cv, o, { base: NIGHT, t: S.t, dim: 0.5 }); const q = [p[0] + 0.6, p[1] + 0.8]; if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, q[0], q[1], 4, 1, '#9af0ff', 5); } else if (S.shut) { cv.part({ ol: 'none', cast: false }); ink(cv, curve([[q[0] - 5, q[1]], [q[0], q[1] + 2.4], [q[0] + 5, q[1]]], 4), '#9af0ff', 5); } else { cv.part({ ol: 'none', cast: false }); cv.free = true; for (const [r, k] of [[6, '#1c6ac8'], [4.8, '#3ab0f0'], [3.4, '#a4f4ff'], [1.8, '#ffffff']]) dot(cv, q[0] - 0.6, q[1], r * 0.92, r, k); dot(cv, q[0] - 2.6, q[1] - 2.6, 1.3, 1.3, '#ffffff'); cv.free = false; if (S.wind || S.hit) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(H.all([[-6, -14], [16, -16], [16, -9.6], [-4, -8]]), BONE, { n: 'sphere' }); } } blush(cv, ...H([9, 8]), 4.6, 2.4, '#ff9ac8', 0.5); }
    // ひたいの 星の しるし
    star(cv, H([-12, -11.6]), 4, gold, { ol: 'line', q: 0.5 }); }
  // てまえの ひれ: 手の 骨
  { const f = -tw * 1.1 - S.wind * 8 + S.hit * -4, W = A([[-34, -40], [-20, -34], [-4, -20 + f * 0.6], [8, -4 + f], [-6, -4 + f], [-26, -12 + f * 0.7], [-38, -26]]).map((p) => [p[0], Math.min(-2, p[1])]), id = cv.part({ ol: 'line', cast: true }); cv.poly(shape(W, 5), VOID, { n: 'sphere' }); trim(cv, -0.4); cosmos(cv, id, { base: NIGHT, t: S.t, neb: ['#3a6ae0', '#8a3ac8', 0.6], ox: 12 }); limb(cv, A([[-33, -40], [-27, -28 + f * 0.3]]), [4, 3], BONE); for (const l of [[[-25, -29], [-12, -20], [4, -7]], [[-26, -27], [-14, -15], [-1, -6]], [[-28, -26], [-19, -13], [-10, -7]], [[-31, -27], [-27, -16], [-20, -11]]]) { const P = curve(l.map(([x, y], i) => { const p = Q(x, y + f * [0.3, 0.6, 1][i]); return [p[0], Math.min(-3.4, p[1])]; }), 4); limb(cv, P, P.map((_, i) => mix(2, 0.8, i / (P.length - 1))), BONE); ball(cv, P[4], 1.9, null, BONE, { cast: false }); } }
}
const kuUnder = (g) => { g.ell(-6, 0.3, 66, 3, '#080a26', 0.4, true); };
const kuFx = (g, S) => {
  const by = -Math.sin(S.t * TAU) * 2.4 + S.wind * 3 + S.down * 20, fx = S.wind * 7 - S.hit * 8 + S.hurt * 4, k = S.down ? 0.4 : 1; // 星の しお
  for (let i = 0; i < 18; i++) { const p = (S.t + i / 18) % 1, d = (i % 2 ? 1 : -1) * (0.6 + (i % 5) * 0.2), x = -55 + fx + d * p * 20, y = -91 + by - (Math.sin(p * Math.PI * 0.86) * 42 - p * 2) * k; g.star(x, Math.max(-136, y), (1 - p * 0.5) * 3.2, ['#ffffff', '#ffe9a0', '#a8e8ff', '#ffc8f0'][i % 4], 1 - p * 0.6); if (i % 3 === 0) g.ell(-55 + fx + d * p * 5, -91 + by - p * 30 * k, 1.6, 2.4, '#c8f0ff', 0.7 * (1 - p)); }
  twinkle([[-92, -112, 3.4, 0, '#ffffff'], [40, -112, 3, 0.4, '#a8e8ff'], [70, -120, 2.8, 0.7, '#ffe9a0'], [56, -26, 3, 0.2, '#c8b8ff'], [-88, -18, 2.8, 0.55, '#ffffff'], [24, -14, 2.4, 0.85, '#a8e8ff']])(g, S);
  if (S.wind || S.raise > 0.6) for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.1; g.line([[4 + fx + Math.cos(a) * 34, -61 + by + Math.sin(a) * 26], [4 + fx + Math.cos(a) * 22, -61 + by + Math.sin(a) * 17]], '#ffe9c0', 0.85, 3); }
  if (S.hit > 0.5) { for (let i = 0; i < 12; i++) { const y = -84 + i * 5.6, L = 22 + (i * 7) % 16, x = -98 + (i % 3) * 7; for (let j = 0; j < 7; j++) g.ell(x + j * L / 7, y - j * 0.8, 2.6 - j * 0.32, 1.9 - j * 0.24, j < 2 ? '#ffffff' : ['#ffe9a0', '#a8e8ff', '#ffc0f0'][i % 3], 0.95 - j * 0.1); g.star(x, y, 4, '#ffffff'); } }
};

export const NUSHI_SKY = {
  nushi_tori: nushi([96, 84], 0.66, { pad: [4, 5], kind: 'cast', rim: ['#fff4ff', 0.34, 0.12], paint: tori, under: toUnder, over: toFx }),
  nushi_kujira: nushi([104, 70], 0.66, { pad: [4, 5], kind: 'cast', rim: ['#9ac0ff', 0.55, 0.26], paint: kujira, under: kuUnder, over: kuFx }),
};
void [lump, crack];
