// 第6部 第1章 第1幕の 大鳥フウラ c18a_fuura（地上の すがた。色・頭・かざり羽は 空の 絵 vehicle-fine-sky.js と おなじ）
//   （そのまま）立つ・_land 降りる・_rest たたんで 休む・_leg 足を 上げて 見せる・_east ふり返って 見る・_mast 帆柱に とまる（_perch … 柱なし）・_neck 首を のばす
//   うしろに 足せる もの: _nuno 足に 帆布の 切れはし・_ara 羽の 乱れ（例 c18a_fuura_rest_nuno_ara）
//   1たんい = 半ドット。原点は 足もと。左むきが もと
import { kit, renderNpc } from './c15-buddy-art.js';
import { M6, cloth6, fineMat, gem6, tone, shape, at, curve, lock, eye, fur, tufted, wing, starPts, mix } from './mon-fine-kit.js';

const W = fineMat({ r: ['#7a6e84', '#b4a8b4', '#dcd2cc', '#f5eee0', '#fffdf6', '#ffffff'], th: [-0.44, -0.14, 0.18, 0.54, 0.9], ln: '#5c5068' });
const teal = cloth6('#3fbfa4'), sky = cloth6('#7ad2f4'), vio = cloth6('#9a72de'), pink = cloth6('#f07ab4'), gd = cloth6('#ffcf48'), far = cloth6('#2c8a86'), beak = cloth6('#f2a03a'), gold = tone('gold');
const TAILS = [pink, gd, sky, vio, teal], IRIS = ['#123c4c', '#1f8a9a', '#a8f6e4'], WG = { m: sky, m2: teal, m3: W, far, tip: pink, n: 9 };
const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]);
const SAIL = so(['#7c7464', '#9c947c', '#beb698', '#dcd4b8', '#f0e8d0', '#fffaec'], '#3c363a'), WOOD = so(['#4c3a30', '#685042', '#886c54', '#a88c6c', '#c8b08c', '#e8d8b8'], '#2a1e1c'), ROPE = so(['#7c6848', '#9c865c', '#bca678', '#d8c498', '#eedcb8', '#fff6dc'], '#40321f');
const { cos, sin, PI } = Math;

// かざり羽（目だまの もよう）。g … たれさがり
function plume(K, p, a, L, m, w, k, g = 0) {
  const cv = K.cv, s = K.s, A = a + sin(k * 9 + w * 1.4) * 0.05, P0 = [p, [p[0] + cos(A - 0.12) * L * 0.55, p[1] + sin(A - 0.12) * L * 0.55 + g * 0.25], [p[0] + cos(A) * L, p[1] + sin(A) * L + g + w * 0.5]], P = curve(K.F.all(P0), 8), n = P.length - 1, r = 1.35;
  cv.part({ ol: 'line', cast: false }); cv.stroke(P, P.map((_, i) => { const u = i / n; return s * (u < 0.5 ? 0.5 + u * 0.5 : u < 0.86 ? mix(0.75, r * 1.75, (u - 0.5) / 0.36) : mix(r * 1.75, 0.3, (u - 0.86) / 0.14)); }), m);
  const id = cv.cur, c = P[Math.round(n * 0.85)]; cv.crease(P, 0.16 * s, -0.35, { parts: [id] }); cv.part({ ol: 'soft', cast: false }); cv.ell(c[0], c[1], r * 0.95 * s, r * 0.95 * s, gd); cv.part({ ol: 'none', cast: false }); cv.ell(c[0], c[1], r * 0.48 * s, r * 0.48 * s, vio);
}
const crown = (K, p, w, s, list) => { for (const [a, L, k, m] of list) { const b = a + sin(k * 9 + w * 1.5) * 0.06, e = [p[0] + cos(b) * L * s, p[1] + sin(b) * L * s]; K.cv.part({ ol: 'line', cast: false }); lock(K.cv, K.F(p), K.F([p[0] + cos(b - 0.2) * L * 0.6 * s, p[1] + sin(b - 0.2) * L * 0.6 * s]), K.F(e), 1.2 * s * K.s, m, { tip: 0.6, ol: 'line', root: false }); K.ball(e[0], e[1], 1.05 * s, 1.05 * s, m === gd ? pink : gd, { cast: false }); } };
// 頭。S.shut … 目を とじる・S.mess … かんむりの 羽が 乱れる・S.back … かんむりが 風で 後ろへ
function headSide(K, S) {
  const cv = K.cv, w = S.w, m = S.mess ? 0.5 : 0, T = K.F, u = S.back || 0; crown(K, [3.4, -6], w, 1, [[-0.75 + m * 0.9 + u * 0.4, 9 - m * 4, 0, gd], [-0.2 + m + u * 0.2, 10, 0.3, pink], [-0.48 - m * 0.8 + u * 0.4, 12, 0.15, gd]]);
  const h = K.poly([[-7.4, -1], [-5, -6], [1, -7.8], [6.8, -5], [8, 1], [4.4, 6.4], [-2, 6.8], [-6.6, 3.6]], W, { ol: 'soft', sph: [0, 0, 9, 8.4] });
  cv.part({ ol: 'none', clip: h, cast: false }); { const P = T.all(curve([[0, -4.4], [3.4, -3.4], [7.8, 0.4]], 5)); cv.stroke(P, P.map((_, i) => (1.4 - i * 0.1) * K.s), teal); }
  K.poly([[-6, 2.4], [-11, 3.4 + (S.open || 0) * 2.4], [-6, 4.8]], beak, { bias: -0.2, cast: false }, 3); K.poly([[-5.6, -1.4], [-10.4, 0], [-14.6, 3.6], [-9.6, 3.2], [-5.4, 2.8]], beak, {}, 3); K.glow(1.6, 3.2, 2, 1.3, '#ff9ab8', 0.5);
  K.eye(-1.2, -0.8, 4, 4.8, { side: 1, iris: IRIS, lid: S.lid ?? 0.2, tilt: 0.06, pr: 0.52, lash: true, shut: S.shut ? 1 : 0, look: S.look || [-0.3, 0] }); K.ball(-2.2, -5.6, 0.95, 1.1, gem6('#38c8a8'), { ol: 'soft', cast: false });
}
const HF = [[0, -8.4], [5.4, -7.2], [8.8, -3], [9, 2], [5.6, 6.6], [0, 8]], both = (l) => [...l, ...l.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
function headFront(K, S) {
  const cv = K.cv, w = S.w, m = S.mess ? 0.35 : 0; crown(K, [0, -6.4], w, 0.92, [[-2.35 + m, 8, 0, gd], [-0.79 + m, 8, 0.3, gd], [-1.57 - m, 9.4, 0.15, pink]]); const h = K.poly(both(HF), W, { sph: [0, 0, 10, 9.4] });
  for (const d of [-1, 1]) { cv.part({ ol: 'none', clip: h, cast: false }); const P = K.F.all(curve([[d * 3, -5.6], [d * 6.4, -4], [d * 9.4, 0.6]], 5)); cv.stroke(P, P.map((_, i) => (1.4 - i * 0.1) * K.s), teal); K.glow(d * 6.4, 3.4, 1.9, 1.3, '#ff9ab8', 0.5); K.eye(d * 4.6, -0.6, 4.3, 5.2, { side: d, iris: IRIS, lid: S.lid ?? 0.2, tilt: 0.06, pr: 0.52, lash: true, shut: S.shut ? 1 : 0, look: S.look || [-d * 0.16, 0.05] }); }
  K.ball(0, -5.4, 1.15, 1.4, gem6('#38c8a8'), { cast: false }); const b = K.poly([[-2.6, 1.8], [0, 0.4], [2.6, 1.8], [1.9, 5], [0, 8.6], [-1.9, 5]], beak); K.crease([[0, 1.4], [0, 7]], 0.3, 0.3, [b]);
}
function headBack(K, S) { K.poly(both(HF), W, { sph: [0, 0, 10, 9.4] }); for (const d of [-1, 1]) K.tube([[d * 8.4, 0], [d * 6, -4], [d * 2.6, -5]], [0.9, 1.2, 0.6], teal, { ol: 'none', cast: false }); crown(K, [0, -5], S.w, 0.92, [[-2.3, 8, 0, gd], [-0.84, 8, 0.3, gd], [-1.57, 9.6, 0.15, pink]]); }

// たたんだ つばさ（かたが 原点、うしろへ 28）。mess … 羽が はねる
function folded(K, d, m) {
  const cv = K.cv, one = (a, b, c, r, mt, tip) => { const id = K.tube([a, b, c], [r * 0.7, r * 1.1, r, r * 0.25], mt, { cast: false }); if (tip) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve(K.F.all([[mix(b[0], c[0], 0.5), mix(b[1], c[1], 0.5)], c]), 3), 2.2 * K.s, tip); } cv.crease(curve(K.F.all([a, b, c]), 5), 0.13 * K.s, -0.3, { parts: [id] }); };
  const big = [[29, 6.4], [30, 3.8], [28.4, 1.4], [25.6, -0.4], [21.6, -1.6]], off = m ? [[-1, 5], [1, -1], [-5, -6], [1, 1], [-2, -4.4]] : [];
  big.forEach(([x, y], i) => { const [a, b] = off[i] || [0, 0]; one([4, 2.4 - i * 0.9], [16, 5.6 - i * 1.9 + b * 0.4], [x + a, y + b], 1.9, sky, pink); });
  for (const [i, [x, y]] of [[20, 6.6], [20.6, 4], [19, 1.4], [16, -1]].entries()) { const [a, b] = m && i % 2 ? [-2, 4 - i * 2.6] : [0, 0]; one([1, 3.4 - i * 1.4], [11, 5.8 - i * 2.2 + b * 0.4], [x + a, y + b], 1.9, teal); }
  const id = K.poly([[-3.4, -1], [-1, -5], [5, -5.6], [12, -3.4], [13.4, -0.4], [10.6, 1], [11, 3.4], [7.4, 3.8], [6.8, 6], [3, 5.4], [0, 5.6], [-3, 3]], W, { sph: [2, -1, 13, 8] }, 3); fur(cv, id, K.F.all([[2, -2], [6, -2], [1, 1.6], [5, 1.6], [9, -0.6]]).map(([x, y]) => [x, y, 0.5 + K.F.rot, 2]), 0.26);
  if (m) for (const [a, b, c] of [[[3, -5], [6, -8.6], [10, -8.4]], [[8, -4.4], [12, -7], [15, -5.6]]]) K.lock(a, b, c, 1.2, W);
}
const foot = (K, x, y, side, grip) => { for (const q of side ? [[-5, 0], [-3.4, 1.3], [2.6, 0.7]] : [[-3, 1], [0, 1.6], [3, 1]]) K.tube([[x, y - 0.6], [x + q[0] * 0.6, y - 0.8 + q[1] * 0.4], [x + q[0], y + q[1] * 0.5 + (grip ? 1.9 : 0)]], [0.85, 0.75, 0.5], beak, { cast: false }); };
const leg = (K, a, k, f, side, b = 0, grip = 0) => { K.tube([a, k, f], [2, 1.05, 0.95], beak, { bias: b }); K.poly([[a[0] - 3.2, a[1] - 3], [a[0] + 3.2, a[1] - 3], [a[0] + 2.4, a[1] + 1.6], [a[0], a[1] + 4], [a[0] - 2.4, a[1] + 1.6]], W, { bias: b, cast: false }, 3); foot(K, f[0], f[1], side, grip); };
// 足に からまった 古い 帆布の 切れはし（ふちは ほつれ、こまかい 返しぬいが 残る）
function rag(K, x, y, w, a = 0) {
  const T = K.sub(x, y, a); const id = T.poly([[0.4, -1], [4, -2 + w * 0.4], [8.4, -0.6 + w * 0.8, 1], [7.6, 1.4 + w * 0.7, 1], [9.2, 3.4 + w * 0.8, 1], [6.8, 4.4 + w * 0.6, 1], [6.6, 6.6 + w * 0.6, 1], [3, 5], [0.6, 2.4]], SAIL, { cast: false }, 3);
  T.crease([[1, 0.4], [4, 1.4], [7, 1 + w * 0.7]], 0.6, -0.34, [id]); for (let i = 0; i < 5; i++) T.ink([[1.8 + i * 1.2, 2.6 + i * 0.36], [2.5 + i * 1.2, 2.9 + i * 0.36]], 2, '#5a7894', 0); for (const [p, q] of [[8.4, -0.6], [9.2, 3.4], [6.6, 6.6]]) T.ink([[p, q + w * 0.7], [p + 1.5, q + 0.6 + w]], 2, '#dcd4b8', 0);
  for (const q of [-1, 0.3, 1.5]) T.tube([[-1.6, q + 0.4], [0, q + 0.8], [1.7, q - 0.2]], 0.72, SAIL, { cast: false });
}
// 横むきの 体: 体の まん中が 原点。rot は K の 側で
const BODY = [[-18, -4.6], [-15, 3.4], [-7, 9.4], [4, 10.4], [13, 6.4], [19, 0], [13, -4.6], [4, -7.2], [-5, -8], [-13, -10.6]];
function bodySide(B, S) { const id = B.cv.part({ ol: 'line' }), pts = shape(B.F.all(BODY), 5), c = B.F([0, 0]); B.cv.poly(S.mess ? tufted(pts, (x, y, nx, ny) => (ny > -0.2 ? 1.1 : 0.7), 2.4) : pts, W, { n: 'sphere', sph: [c[0], c[1], 19 * B.s, 11 * B.s] }); fur(B.cv, id, [[-9, 3.4], [-4, 5.4], [1, 6.4], [-11, -0.6], [7, 4.4]].map(([x, y]) => [...B.F([x, y]), 0.4 + B.F.rot, 2]), 0.24); }
function neck(K, P) { const C = curve(K.F.all(P), 6); K.cv.part({ ol: 'soft', root: true }); K.cv.stroke(C, C.map((_, i) => mix(7.4, 4.4, i / (C.length - 1)) * K.s), W); }
const pend = (K, x, y, a = 0) => { const T = K.sub(x, y, a); T.tube([[-4, -2.6], [0.6, 0], [5.4, -4.6]], 0.8, gold); K.part(); K.cv.poly(starPts(...T.F([0, 1.8]), 2 * K.s), gold, { n: 'bevel', bw: 0.6 }); };
const tailSide = (B, w, a0, L, g, spread = 1) => [[-0.34, 25, 0], [0.42, 24, 2], [-0.12, 27, 1], [0.24, 26, 3], [0.06, 29, 4]].forEach(([a, l, i]) => plume(B, [12, -0.6], a0 + a * spread, l * L, TAILS[i], w, i * 0.12, g));
const stray = (K, l) => { for (const [x, y, a, m, s = 1] of l) { const T = K.sub(x, y, a, s), id = T.poly([[-4, 0, 1], [-1, -1.3], [3, -1.1], [4.6, 0, 1], [3, 1.1], [-1, 1.2]], m, { cast: false }, 3); T.crease([[-4, 0], [4, 0]], 0.3, -0.4, [id]); } };

// ───── すがた ─────
// 立つ（横）: o … 首の 道・頭の 場所・体の かたむき
function side(K, S, o = {}) {
  const w = S.w, by = o.by ?? -21, B = K.sub(o.bx ?? 2, by, o.rot ?? -0.34);
  if (o.under) o.under();
  if (!o.noTail) tailSide(B, w, o.ta ?? 0.3, 0.86, o.tg ?? 3, 0.8); if (!o.low) leg(K, [5, by + 7], [6.6, -6], [4.4, 0], 1, -0.24, o.grip);
  if (!o.low) { if (o.lift) { leg(K, [-3, by + 8], [-7, -9], [-11.6, -7], 1); if (S.nuno) rag(K, -9.6, -10, w, 0.1); } else { leg(K, [0, by + 8], [1.4, -6], [-1, 0], 1, 0, o.grip); if (S.nuno) rag(K, -0.4, -5.4, w, o.grip ? 0.5 : -0.06); } }
  if (o.headFirst) o.headFirst();
  const N = o.neck || [[-9, -25], [-13, -30], [-13, -37], [-12, -43]], H = K.sub(...(o.head || [-14, -45, 0]), 1);
  if (o.turned) { bodySide(B, S); neck(K, N); H.F.fx = 1; const R = kit(K.cv, at(H.F([0, 0])[0], H.F([0, 0])[1], o.head[2] || 0, H.s, -1)); headSide(R, S); } else { bodySide(B, S); neck(K, N); headSide(H, S); }
  if (!o.noPend) pend(K, ...(o.pend || [-12.4, -27, 0.2])); folded(B.sub(-8, -2.6, o.wr ?? 0.06), 1, S.mess);
  if (o.low && S.nuno) { K.tube([[-1, -3], [-5, -2.4], [-9, -2]], [1.1, 1, 0.9], beak); foot(K, -10, -0.6, 1); rag(K, -6.4, -6.6, w, -0.06); }
}
function front(K, S, o = {}) {
  const w = S.w, cv = K.cv, by = o.by ?? -20, hy = o.hy ?? -44; if (o.under) o.under();
  [[1.15, 0], [2, 1], [1.35, 2], [1.8, 3], [1.57, 4]].forEach(([a, i]) => plume(K, [0, by + 4], a, o.hang ? 40 : 15, TAILS[i], w, i * 0.12));
  if (!o.low) for (const d of [-1, 1]) leg(K, [d * 4.4, by + 11], [d * 4.6, -4], [d * 4.6, 0], 0, 0, o.grip); if (S.nuno && !o.low) rag(K, 5, -5.2, w, 0);
  const q = o.low ? 1.36 : 1, z = o.low ? 0.8 : 1, pts = shape(K.F.all([[-11 * q, by - 6 * z], [-6, by - 14 * z], [6, by - 14 * z], [11 * q, by - 6 * z], [11.4 * q, by + 4 * z], [7 * q, by + 13 * z], [0, by + 15 * z], [-7 * q, by + 13 * z], [-11.4 * q, by + 4 * z]]), 5), id = cv.part({ ol: 'line' }), c = K.F([-1, by - 1]); cv.poly(S.mess ? tufted(pts, () => 1, 2.4) : pts, W, { n: 'sphere', sph: [c[0], c[1], 13 * K.s, 16 * K.s] }); fur(cv, id, [[-5, 2], [5, 2], [0, 5], [-3, 8], [4, 8], [0, -1]].map(([x, y]) => [...K.F([x, by + y]), 1.57, 2]), 0.24);
  for (const d of [-1, 1]) { const Q = kit(cv, at(...K.F([d * (o.low ? 12.4 : 9), by - (o.low ? 6 : 7)]), K.F.rot + 1.5 + (o.wa || 0), K.s * 0.84, d)); if (!o.noWing) folded(Q, d, S.mess); }
  neck(K, [[0, by - 9], [0, (by + hy) / 2 - 4], [0, hy + 2]]); K.tube([[-6.4, by - 14], [0, by - 9.6], [6.4, by - 14]], 0.8, gold); K.part(); cv.poly(starPts(...K.F([0, by - 7.6]), 2 * K.s), gold, { n: 'bevel', bw: 0.6 });
  headFront(K.sub(0, hy, o.ha || 0, 1), S); if (S.nuno && o.low) { foot(K, 4, -0.6, 0); rag(K, 4.6, -6, w, 0); }
}
function back(K, S, o = {}) {
  const w = S.w, cv = K.cv, by = o.by ?? -20, hy = o.hy ?? -44; if (o.under) o.under(); if (!o.low) for (const d of [-1, 1]) leg(K, [d * 4.4, by + 11], [d * 4.6, -4], [d * 4.6, 0], 0, 0, o.grip); if (S.nuno && !o.low) rag(K, 5, -5.2, w, 0);
  neck(K, [[0, by - 9], [0, (by + hy) / 2 - 4], [0, hy + 2]]); headBack(K.sub(0, hy, 0, 1), S); const q = o.low ? 1.36 : 1, z = o.low ? 0.8 : 1, pts = shape(K.F.all([[-11 * q, by - 6 * z], [-6, by - 14 * z], [6, by - 14 * z], [11 * q, by - 6 * z], [11.4 * q, by + 4 * z], [7 * q, by + 12 * z], [0, by + 14 * z], [-7 * q, by + 12 * z], [-11.4 * q, by + 4 * z]]), 5); cv.part({ ol: 'line' }); cv.poly(S.mess ? tufted(pts, () => 1, 2.4) : pts, W, { n: 'sphere' });
  for (const d of [-1, 1]) { const Q = kit(cv, at(...K.F([d * (o.low ? 11 : 7.4), by - (o.low ? 6 : 8)]), K.F.rot + 1.72 + (o.wa || 0), K.s * 0.86, d)); if (!o.noWing) folded(Q, d, S.mess); }
  [[1.0, 0], [2.14, 1], [1.28, 2], [1.86, 3], [1.57, 4]].forEach(([a, i]) => plume(K, [0, by + 9], a, o.hang ? 34 : 13 - Math.abs(a - 1.57) * 4 + (o.low ? -2 : 0), TAILS[i], w, i * 0.12));
}
const V = (d) => (d === 'left' ? 's' : d === 'up' ? 'b' : 'f'), pick = (K, v, S, a, b = {}, c = b) => (v === 's' ? side(K, S, a) : v === 'f' ? front(K, S, b) : back(K, S, c));
const ACT = {
  '': [[70, 38], (K, v, S) => pick(K, v, S, { neck: [[-9, -25], [-13, -30], [-13, -37], [-12, -43 + S.w * 0.3]], head: [-14, -45 + S.w * 0.3, 0] }, { hy: -44 + S.w * 0.3 })],
  // 降りる: 羽が 乱れ、足を 前へ 出し、つばさで 風を おさえる
  land: [[82, 58], (K, v, S) => {
    const w = S.w, y = w > 0 ? 0 : -4, up = w > 0 ? -0.62 : -1.12, G = K.sub(0, y - 6);
    if (v === 's') { const B = G.sub(4, -22, -0.62); wing(G.cv, G.F([2, -33]), up - 0.24, 38, 1, { ...WG, m: far, m2: far, m3: far, tip: vio, bias: -0.08, sweep: 1.2 }); tailSide(B, w, 0.52, 0.9, 5, 1.15); leg(G, [6, -14], [1, -6], [-4, 1], 1, -0.24); leg(G, [1, -13], [-5, -6], [-10.4, 0.4], 1); if (S.nuno) rag(G, -9, -2.4, w, -0.5); bodySide(B, S); neck(G, [[-8, -31], [-14, -35], [-17, -40], [-18, -44]]); headSide(G.sub(-20, -45, 0.16), { ...S, lid: 0.3 }); pend(G, -13.6, -32, 0.1); wing(G.cv, G.F([2, -30]), up, 40, 1, WG); for (const [a, b, c, m] of [[[14, -36], [20, -30], [20, -23], teal], [[20, -40], [28, -33], [30, -25], sky], [[8, -33], [12, -28], [10, -22], W]]) G.lock(a, b, c, 1.7, m); }
    else { const u = w > 0 ? -0.24 : -0.66; for (const d of [-1, 1]) wing(G.cv, G.F([d * 7, -30]), u + (d < 0 ? 0.1 : 0), 38, d, { ...WG, sweep: 1.3 }); for (const [d, x, yy, m] of [[1, 16, -30, teal], [-1, 22, -34, sky], [-1, 13, -29, W], [1, 27, -36, sky]]) G.lock([d * x, yy], [d * (x + 5), yy + 6], [d * (x + 3), yy + 13], 1.7, m); (v === 'f' ? front : back)(G, S, { hy: -43, ha: 0.08, wa: 9, open: 1, noWing: 1 }); }
    stray(K, w > 0 ? [[-30, -14, 0.6, sky, 0.9], [30, -8, -0.4, teal, 0.8], [-22, -58, 0.9, W, 0.8]] : [[-31, -24, 0.2, sky, 0.9], [32, -18, 0.3, teal, 0.8], [-25, -66, 0.5, W, 0.8]]);
  }],
  // たたんで 休む: 腹を 地面に つけ、首を まげて 頭を 下げる
  rest: [[70, 28], (K, v, S) => { const b = S.w * 0.4, T = { ...S, shut: 1 }; pick(K, v, T, { low: 1, by: -10.6 + b * 0.5, rot: -0.08, ta: 0.1, tg: 2, neck: [[-8, -14], [-13, -20], [-16, -23 + b]], head: [-18.6, -22 + b, -0.16], pend: [-14, -12.4, 0.2] }, { low: 1, by: -12.4, hy: -26 + b, wa: 0.06 }); }],
  leg: [[70, 38], (K, v, S) => pick(K, v, S, { lift: 1, neck: [[-9, -25], [-16, -33], [-24, -36], [-28, -31 + S.w * 0.4]], head: [-29, -27 + S.w * 0.4, -0.5], pend: [-12, -26, 0.2] }, {})],
  // ふり返って 見る（体は 左、顔は 右。首が かるく ゆれる）
  east: [[70, 42], (K, v, S) => { const h = S.w * 1.2; if (v !== 's') return pick(K, v, S, {}, {}); return side(K, { ...S, back: -0.2, look: [-0.6, -0.1] }, { turned: 1, neck: [[-9, -25], [-15, -33], [-13, -42], [-7 + h, -48]], head: [-4 + h, -51, 0.12], pend: [-13, -27, 0.2] }); }],
  neck: [[78, 46], (K, v, S) => pick(K, v, { ...S, lid: 0.1, back: 0.2 }, { rot: -0.42, neck: [[-9, -26], [-16, -34], [-20, -44], [-22, -54 + S.w * 0.4]], head: [-24, -57 + S.w * 0.4, 0.14], pend: [-14.4, -30, 0.3] }, { hy: -57 + S.w * 0.4 })],
  // 帆柱に とまる: 帆げたを つかみ、かざり羽が 下へ たれる
  mast: [[84, 64], (K, v, S) => mast(K, v, S, 1)], perch: [[84, 64], (K, v, S) => mast(K, v, S, 0)],
};
function mast(K, v, S, pole) {
  const Q = K.sub(0, -30), wood = () => { if (!pole) return; if (v !== 'x') { Q.tube([[14, 32], [14, -26], [14, -48]], [3.4, 3, 2.4], WOOD); Q.ball(14, -48, 3, 2.2, gold); for (const y of [16, 18, -30]) Q.tube([[10.6, y], [14, y + 1], [17.4, y - 0.4]], 0.7, ROPE, { cast: false }); } };
  const yard = () => { if (!pole) return; Q.poly([[-37, 3], [-20, 6.4], [0, 5], [18, 7.4], [38, 3.4], [37, 0], [-36, 0]], SAIL, {}, 4); for (const x of [-28, -14, 4, 22, 33]) Q.tube([[x, -0.4], [x + 1.4, 3], [x + 0.6, 6.6]], 0.7, ROPE, { cast: false }); Q.tube([[-41, 1.4], [0, 0.8], [41, 1.4]], [1.5, 2.2, 1.5], WOOD); };
  const o = { grip: 1, under: () => { wood(); } }; const y = S.w * 0.3;
  if (v === 's') { wood(); const B = Q.sub(2, -21, -0.5); tailSide(B, S.w, 1.5, 1.62, 7, 0.5); yard(); side(Q, S, { ...o, under: null, rot: -0.5, ta: 9, noTail: 1, neck: [[-8, -27], [-13, -33], [-13, -40], [-12, -46 + y]], head: [-14, -48 + y, 0.02], pend: [-12, -30, 0.24] }); return; }
  (v === 'f' ? front : back)(Q, S, { ...o, hy: -45 + y, hang: 1, under: () => { wood(); if (v === 'b') yard(); } }); if (v === 'f') { yard(); for (const d of [-1, 1]) foot(Q, d * 4.6, 0, 0, 1); if (S.nuno) rag(Q, 5, -3.4, S.w, 0.2); }
}

const memo = new Map();
export function paintC18aFuura(kind, dir, f) {
  if (!kind.startsWith('c18a_fuura')) return null; const l = kind.slice(11).split('_').filter(Boolean), act = l.find((x) => ACT[x]) || '', S = { w: f % 2 ? 1 : -1, nuno: l.includes('nuno'), mess: l.includes('ara') };
  if (l.some((x) => x !== act && x !== 'nuno' && x !== 'ara')) return null; const key = `${kind}|${dir}|${f % 2}`; if (memo.has(key)) return { done: memo.get(key) };
  const [size, fn] = ACT[act], d = dir === 'right' ? 'left' : dir, p = renderNpc(size, 2, (cv, F) => fn(kit(cv, F), V(d), S)), q = dir === 'right' ? p.flipX() : p; if (memo.size > 40) memo.clear(); memo.set(key, q); return { done: q };
}
export const C18A_FUURA = Object.keys(ACT).flatMap((a) => ['', 'nuno', 'nuno_ara'].map((m) => ['c18a_fuura', a, m].filter(Boolean).join('_')));
