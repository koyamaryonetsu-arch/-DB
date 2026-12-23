// 第139回 D1の 2回目: 鳥と ふりこコウモリ
import { M6, shape, at, curve, mirror, lock, eye, ink, dot, wing, tufted, fang, blush, ouch, mix, mouthIn, INK } from './mon-fine-kit.js';
import { eyeOf } from './mon-fine-rig2.js';
import { stand, hover, furs, sprinkle, flame, embers, twinkle, starAt, wool, gold, GLOWY, WHITE } from './mon-fine-d1-kit.js';
import { bat, rope } from './mon-fine-d1-wing.js';

// 鳥の 足: h … ねもと、f … 足首。まえ 3本・うしろ 1本の ゆび
function claw3(cv, h, f, m, o = {}) {
  cv.part({ ol: 'line' }); cv.stroke([h, [mix(h[0], f[0], 0.5) + (o.bow || 0), mix(h[1], f[1], 0.5)], f], [o.r || 2, (o.r || 2) * 0.86, (o.r || 2) * 0.8], m);
  for (const k of [-1, 1, 0]) lock(cv, f, [f[0] + k * 2.4, f[1] + 0.6], [f[0] + k * 4 + (o.dx || 0), Math.min(-0.8, f[1] + (o.dy ?? 3))], (o.r || 2) * 0.82, m, { ol: 'line', root: false, tip: 0.3 });
}
// 羽の うろこもよう（U の ならび）
function plume(cv, U, id, rows, m, o = {}) { for (const [y, n, gx] of rows) for (let i = 0; i < n; i++) { const p = U((i - (n - 1) / 2) * gx, y), w = gx * 0.46; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([[p[0] - w, p[1] - 1.8], [p[0] + w, p[1] - 1.8], [p[0] + w * 0.6, p[1] + 1.4], [p[0], p[1] + 2.8], [p[0] - w * 0.6, p[1] + 1.4]], 3), m, { n: 'sphere', bias: o.bias ?? 0.08 }); } }

// ───── 時忘れフクロウ: 目が 時計の 文字ばん。すらりと 背の 高い 夜の 見張り
const TO = M6(['#2e241c', '#46382a', '#62503e', '#7e6a52', '#a48c6e', '#dcc8a4'], '#1a120c'), TOD = M6(['#1e1712', '#30261c', '#463a2c', '#5e4e3c', '#7e6c54', '#b8a484'], '#120c08'), TOB = M6(['#8a7650', '#b09c70', '#d4c096', '#e8d8b4', '#faf0d6', '#ffffff'], '#50402a'), DIAL = M6(['#c0b090', '#e0d4b8', '#fbf3de', '#fffdf4', '#ffffff', '#ffffff'], '#5a4a34'), OBEAK = M6(['#9a5414', '#c67a22', '#eea23c', '#ffc264', '#ffe2a4', '#ffffff'], '#5a300c');
const clockOwl = (cv, S) => {
  const U = stand(S, 92, { fwd: 3, sq: 0.2 }), op = S.raise * 0.5 + S.wind * 0.12 + (S.idle ? Math.max(0, S.flap) * 0.04 : 0);
  for (const x of [-5, 5, 0]) { cv.part({ ol: 'line' }); cv.stroke([U(x, -20), [U(x * 1.3, 0)[0], -4]], [4.6, 3], TOD); }
  for (const d of [-1, 1]) { // たたんだ つばさ（だえん）
    const R0 = U(d * 20, -64), T = at(R0[0], R0[1], -op, 1, d), q = (x, y) => T([x, y]);
    for (const [x0, y0, x1, y1] of [[10, 26, 9, 49], [6.6, 26, 5, 48], [2.6, 26, 1, 45]]) { const i = cv.part({ ol: 'line', cast: false }); cv.stroke([q(x0, y0), q(mix(x0, x1, 0.5) + 0.8, mix(y0, y1, 0.5)), q(x1, y1)], [4, 4.2, 1.8], TOD); cv.crease([q(x0, y0 + 2), q(x1, y1 - 1)], 0.34, -0.34, { parts: [i] }); }
    const id = cv.part({ ol: 'line' }), c = q(5, 16); cv.poly(shape([q(-4, -4), q(6, -5), q(13, 4), q(15.4, 18), q(13, 32), q(6, 36), q(-1, 32), q(-4, 16)], 5), TO, { n: 'sphere', sph: [c[0], c[1], 13, 25], bias: d > 0 ? -0.05 : 0 });
    for (const [y, n, x0] of [[6, 3, 1], [12.6, 4, -0.4], [19.4, 4, -0.4], [26, 4, -0.4]]) for (let i = 0; i < n; i++) { const p = q(x0 + i * 4.2, y); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([[p[0] - 2, p[1] - 1.8], [p[0] + 2, p[1] - 1.8], [p[0] + 1.2, p[1] + 1.4], [p[0], p[1] + 2.8], [p[0] - 1.2, p[1] + 1.4]], 3), TOD, { n: 'sphere', bias: 0.12 }); }
  }
  for (const d of [-1, 1]) claw3(cv, U(d * 8.4, -14), [d * (9.4 + S.down * 3), -4.4], OBEAK, { r: 2.4 });
  const id = cv.part({ ol: 'line' }), c = U(-2, -38); cv.poly(tufted(shape(mirror([[0, -66], [12, -63], [19, -52], [21, -38], [18, -21], [10, -11], [0, -8.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] + 8 ? 1.2 : 0.2), 3.6), TO, { n: 'sphere', sph: [c[0], c[1], 23, 33] });
  const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -56], [8, -53], [13, -42], [13.4, -27], [9, -16], [0, -12.4]]).map((p) => U(...p)), 5), 1, 3.2), TOB, { n: 'sphere' });
  for (const [y, n] of [[-45, 3], [-38, 4], [-31, 3], [-24, 4], [-18, 3]]) for (let i = 0; i < n; i++) { const p = U((i - (n - 1) / 2) * 6.2, y); cv.part({ ol: 'none', clip: b, cast: false }); cv.poly([[p[0] - 2, p[1] - 1.4], [p[0], p[1] - 0.2], [p[0] + 2, p[1] - 1.4], [p[0], p[1] + 2]], TO, { n: [0, 0] }); }
  const H = at(...U(0, -76 + S.hit * 1.4), S.sway * 0.03 + S.hurt * 0.1 + S.down * 0.12, 1);
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.6 + S.hurt * 5 + S.down * 5, i = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[d * 9, -13], [d * 13, -19], [d * (18.6 + e * 0.6), -28 + e], [d * 19.4, -15 + e * 0.5], [d * 19, -4]]), 3), TOD, { n: 'sphere' }); cv.crease(H.all([[d * 14, -9], [d * (17.6 + e * 0.5), -23 + e]]), 0.5, 0.2, { parts: [i] }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(tufted(shape(H.all(mirror([[0, -17.4], [10, -16], [18.6, -9], [21, 1], [17, 11], [9, 16.4], [0, 17.4]])), 5), (x, y) => (y > hc[1] + 5 ? 1.4 : 0.1), 3.4), TO, { n: 'sphere', sph: [hc[0], hc[1], 23, 20] }); furs(cv, [h], H, [[-3, -14], [0, -15], [3, -14], [-7, -13], [7, -13]], { a: 1.57, l: 3, d: -0.26 });
  for (const d of [-1, 1]) {
    const p = H([d * 9.8, 1]); { const n = 18, i = cv.part({ ol: 'soft', cast: false }); cv.poly(Array.from({ length: n * 2 }, (_, k) => { const a = k * Math.PI / n, r = k % 2 ? 10 : 11.2; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; }), TOB, { n: 'sphere' }); }
    if (S.hurt && !S.shut) { ouch(cv, p[0], p[1], 5, d, '#3a2a1c', 4); continue; }
    if (S.shut) { ink(cv, curve([[p[0] - 6.4, p[1] - 0.6], [p[0], p[1] + 3], [p[0] + 6.4, p[1] - 0.6]], 7), '#2e241a', 5); continue; }
    cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 8.4, 8.4, gold); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 7.2, 7.2, DIAL, { bulge: 0.5 });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r0 = i % 3 ? 5.8 : 5, q = (r) => [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; ink(cv, [q(r0), q(6.4)], '#8a7458', i % 3 ? 1 : 2); }
    const sp = S.raise ? S.f * 1.7 : S.t * 6.283 / 6, hand = (a, L, w) => { const T = at(p[0], p[1], a); cv.part({ ol: 'none', cast: false }); cv.poly(T.all([[-w * 0.7, 1], [-w, -L * 0.6], [0, -L], [w, -L * 0.6], [w * 0.7, 1]]), M6(['#1a1010', '#241818', '#2e2020', '#3c2c2a', '#5a4844', '#8a7870']), { n: [0, 0] }); };
    hand(-0.5 + sp * 0.4, 6, 0.55); hand(0.9 + d * 0.2 + sp * 0.1, 3.9, 0.75); dot(cv, p[0], p[1], 1.5, 1.5, '#1a1010'); dot(cv, p[0] - 2.8, p[1] - 3.4, 1.5, 1.2, '#ffffff', -0.5);
    cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all([[d * 2, -7.6 + (S.wind || S.hit ? 2.4 : 0)], [d * 7, -10.6 + (S.wind || S.hit ? 1 : 0)], [d * 14, -10.6], [d * 19, -7.6], [d * 13, -8.8], [d * 7, -8.6 + (S.wind || S.hit ? 1 : 0)]]), 3), TOD, { n: 'sphere' });
  }
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.4, 8], [2.4, 8], [0, 11 + S.open * 3]]), 2), OBEAK, { n: 'sphere', bias: -0.3 }); }
  const bk = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-3, 5.4], [0, 3.4], [3, 5.4], [1.9, 9.4], [0, 13], [-1.9, 9.4]]), 3), OBEAK, { n: 'sphere' }); cv.crease(H.all([[-2, 7], [0, 8], [2, 7]]), 0.36, -0.36, { parts: [bk] });
};
const zzz = (g, S) => { twinkle([[-34, -88, 1.8, 0], [34, -94, 2, 0.5]], '#ffe8a0')(g, S); if (S.raise > 0.5) for (let i = 0; i < 12; i++) { const a = i * 0.5236 + S.f * 0.2; g.ell(Math.cos(a) * 32, -74 + Math.sin(a) * 24, i % 3 ? 0.9 : 1.6, i % 3 ? 0.9 : 1.6, '#fff0b0', 0.9); } };

// ───── あばれカモメ: まっ白で けんかっ早い カモメ。太い まゆ、先が だいだいの くちばし
const GU = M6(['#8a90a8', '#b8bed0', '#dee2ec', '#f4f6fa', '#ffffff', '#ffffff'], '#4a5068', [-0.44, -0.1, 0.24, 0.6, 0.92]), GUW = M6(['#5a6078', '#7e849c', '#a4aabe', '#c4c9d8', '#e2e6f0', '#ffffff'], '#343a50'), GUT = M6(['#1c2030', '#2a2f42', '#3c4258', '#545a72', '#80869c', '#c0c6d8'], '#0e101c'), YB = M6(['#a86c14', '#d29828', '#f4c44a', '#ffdc78', '#fff2b8', '#ffffff'], '#5e3c0c'), OT = M6(['#b0440c', '#dc6418', '#ff8a2a', '#ffaa58', '#ffd09a', '#ffffff'], '#6a280a');
const gull = (cv, S) => {
  const U = hover(S, { b: 1.8, drop: 4, dive: -3 }), a = -0.42 - S.flap * 0.36 - S.wind * 0.34 + S.hit * 0.5 + S.down * 0.62;
  for (const x of [-3.4, 3.4, 0]) { cv.part({ ol: 'line' }); const y = Math.min(-2, U(0, -4 - Math.abs(x) * 0.3)[1]); cv.stroke([U(x * 0.5, -13), [U(x * 1.3 + S.sway * 0.4, 0)[0], y]], [3, 1.8], x ? GUW : GU); }
  for (const d of [-1, 1]) wing(cv, U(d * 9, -29), a, 27, d, { m: GUW, m2: GU, m3: GUW, tip: GUT, n: 7, sweep: 1.1, bias: d > 0 ? -0.05 : 0.02 });
  for (const d of [-1, 1]) { const h = U(d * 3.6, -13), y = Math.min(-3.4, h[1] + 7); claw3(cv, h, [h[0] + d * 0.6 + S.sway2 * 0.4, y], YB, { r: 1.7, dy: 2.4 }); }
  const id = cv.part({ ol: 'line' }), c = U(-1, -22); cv.poly(tufted(shape(mirror([[0, -36], [7, -34.6], [11.4, -28], [12, -20], [8.4, -13], [0, -10]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] + 2 ? 1 : 0.1), 3), GU, { n: 'sphere', sph: [c[0], c[1], 14, 14] });
  for (const [x, y] of [[-4, -22], [0, -20.6], [4, -22], [-2, -16.6], [2, -16.6], [-6, -26], [6, -26]]) cv.crease(curve([U(x - 1.6, y - 0.8), U(x, y + 0.8), U(x + 1.6, y - 0.8)], 3), 0.34, -0.2, { parts: [id] });
  const H = at(...U(0, -34 + S.hit * 1), S.sway * 0.04 + S.hurt * 0.12 + S.down * 0.14, 1);
  for (const [x, tx, ty] of [[-1.4, -3.4, -10.8], [1.4, 1.6, -11.4]]) lock(cv, H([x, -7.6]), H([x * 1.4, -11]), H([tx + S.sway * 0.5, ty]), 1.5, GU, { ol: 'line', tip: 0.2, cast: false });
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(shape(H.all(mirror([[0, -9.4], [7, -8.4], [10.6, -3], [10, 3.4], [6, 8], [0, 9]])), 5), GU, { n: 'sphere', sph: [hc[0], hc[1], 12.4, 11] });
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 4.6, -0.8]), 5.6, 6, d, { iris: ['#8a5a14', '#f0b83a', '#ffeaa0'], pr: 0.52, lid: 0.3, tilt: 0.36, pupil: 'round', rim: '#1a1026' }); cv.part({ ol: 'soft' }); cv.poly(shape(H.all([[d * 1, -1.6], [d * 4, -4.8], [d * 9.4, -7.4], [d * 9.6, -5.2], [d * 5, -2.8]]), 3), GUT, { n: 'sphere' }); }
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.4, 4.4], [2.4, 4.4], [0, 8 + S.open * 3.6]]), 2), OT, { n: 'sphere', bias: -0.2 }); }
  const b = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-3.6, 2.4], [0, 0.2], [3.6, 2.4], [2.6, 7.4], [0.6, 13], [-0.8, 12.4], [-2.6, 7.4]]), 3), YB, { n: 'sphere' }); cv.part({ ol: 'none', clip: b, cast: false }); { const p = H([0, 12]); cv.ell(p[0], p[1], 3.2, 4, OT); } cv.crease(H.all([[-2.6, 4], [0, 5], [2.6, 4]]), 0.4, -0.4, { parts: [b] });
};
const gustFx = (g, S) => { if (S.hit) for (const d of [-1, 1]) g.line(curve([[d * 12, -8], [d * 22, -6], [d * 30, -14]], 6), '#ffffff', S.hit * 0.8, 2); for (const [x, y, p] of [[-28, -14, 0], [26, -10, 0.5]]) { const k = (S.t + p) % 1; g.ell(x + Math.sin(k * 6) * 2, y + k * 8 - 4, 1.4, 0.7, '#ffffff', 0.7 * Math.sin(k * Math.PI)); } };

// ───── あらしガラス: 黒い 雲に のる 大ガラス。よこ目が 赤く 光り、つばさに いなずま
const GC = M6(['#0e0c18', '#1a1626', '#282238', '#3a3450', '#5a5478', '#a4a0cc'], '#06050c', [-0.4, -0.02, 0.36, 0.7, 0.93]), GCD = M6(['#0a0812', '#14101e', '#1e1a2c', '#2e283f', '#48426a', '#8a86b8'], '#050408', [-0.4, -0.02, 0.36, 0.7, 0.93]), GCT = M6(['#2a2450', '#3c3670', '#524c90', '#6e68b0', '#968fd4', '#d8d4ff'], '#141028'), GCC = M6(['#24203a', '#342e4e', '#484266', '#605a80', '#8480a8', '#c4c0e4'], '#100e1c'), GB = M6(['#6a4a10', '#92701e', '#c69a36', '#e8c05c', '#fbe6a0', '#ffffff'], '#3c280a'), STC = M6(['#34344c', '#4c4c68', '#6a6a8a', '#8a8aaa', '#b4b4d0', '#ececff'], '#1e1e30');
const boltPts = (T) => T.all([[2.2, -8], [-3.2, 0.6], [-0.4, 0.6], [-2.6, 8], [4, -1.6], [0.8, -1.6], [4.6, -8]]);
const ZAPC = M6(['#e0a818', '#fcd030', '#fff070', '#fff8a8', '#ffffff', '#ffffff'], '#7a5410');
const galeCrow = (cv, S) => {
  const U = hover(S, { b: 1.4, drop: 3, fwd: 2 }), a = -0.36 - S.flap * 0.24 - S.wind * 0.36 + S.hit * 0.4 + S.down * 0.8, cy = S.sway * 0.4;
  // 雲（うしろ）
  wool(cv, (p) => p, [[-24, -13, 9], [-10, -15, 9], [6, -15, 9], [22, -13, 9], [32, -11, 7]].map(([x, y, r]) => [x + cy, y, r]), STC, { bias: -0.1, globe: [2, -12, 60, 18] });
  for (const x of [-7, 7, -3.4, 3.4, 0]) { cv.part({ ol: 'line' }); cv.stroke([U(x * 0.6, -26), U(x * 1.2 + S.sway * 0.5, -14)], [4, 2.2], GCD); }
  for (const d of [-1, 1]) { const w = wing(cv, U(d * 14, -52), a, 41, d, { m: GCD, m2: GC, m3: GC, tip: GCT, n: 9, sweep: 1.25, bias: d > 0 ? -0.05 : 0.02 }); const p = [mix(w.el[0], w.wr[0], 0.55), mix(w.el[1], w.wr[1], 0.55) + 8], T = at(p[0], p[1], d * 0.2, 1.1, d); cv.glaze(p[0], p[1], 10, 10, '#ffe860', 0.24 + S.hit * 0.24); if (d < 0 || S.hit) { cv.part({ ol: 'line', cast: false }); cv.poly(boltPts(T), ZAPC, { n: [-0.2, -0.3] }); } }
  for (const d of [-1, 1]) claw3(cv, U(d * 6, -26), [d * 6, -15.6], GB, { r: 2.2, dy: 1.4 });
  const id = cv.part({ ol: 'line' }), c = U(-2, -44); cv.poly(tufted(shape(mirror([[0, -66], [12, -62], [19, -52], [19.6, -40], [14, -28], [6, -22.6], [0, -21.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] ? 1.3 : 0.3), 3.8), GC, { n: 'sphere', sph: [c[0], c[1], 22, 24] });
  const b = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -57], [7, -54], [10, -44], [7, -34], [0, -29]]).map((p) => U(...p)), 4), 1, 3), GCC, { n: 'sphere' }); plume(cv, U, b, [[-52, 2, 5.6], [-46, 3, 5.6], [-40, 3, 5.6], [-34, 2, 5.6]], GCC, { bias: -0.18 });
  // 首の とがった 羽
  for (const [x, l] of [[-12, 7], [12, 7], [-7, 9], [7, 9], [-2.4, 10], [2.6, 10]]) lock(cv, U(x, -60), U(x * 1.06, -56), U(x * 1.1, -60 + l + 3), 3, GC, { ol: 'line', tip: 0.16, cast: false });
  // 頭（ひだりむき）
  const H = at(...U(-4 - S.hit * 4, -70 + S.hit * 2), S.wind * 0.08 - S.hit * 0.1 + S.hurt * -0.1 + S.sway * 0.02, 1);
  for (const [x, y, tx, ty] of [[4, -11, 12, -18], [8, -8, 18, -12], [10.6, -3, 21, -4], [0, -12, 5, -20]]) lock(cv, H([x, y]), H([mix(x, tx, 0.5), mix(y, ty, 0.6) - 1]), H([tx + S.sway * 0.8, ty - S.ear]), 2.6, GC, { ol: 'line', tip: 0.14, cast: false });
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-9, 5], [-18, 6.4 + S.open * 3], [-22, 7.4 + S.open * 4], [-15, 8.6 + S.open * 2.6], [-7, 8]]), 3), GB, { n: 'sphere', bias: -0.12 }); }
  const h = cv.part({ ol: 'line' }), hc = H([-2, -2]); cv.poly(shape(H.all([[-12.4, 0], [-10.4, -7.6], [-3.6, -12.6], [5, -12], [11.6, -6.4], [13, 1], [10.4, 8.4], [3, 11.6], [-5, 10.6], [-11, 6.4]]), 5), GC, { n: 'sphere', sph: [hc[0], hc[1], 15.6, 14] }); furs(cv, [h], H, [[4, -4], [7, 0], [3, 3], [7, 5], [0, 7]], { a: 0.4, l: 3.4, d: 0.18 });
  const bk = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-9, 0], [-15, 0.4], [-21.4, 3], [-26, 7.4], [-20, 6.6], [-14, 7], [-8.6, 7.4]]), 4), GB, { n: 'sphere' }); cv.crease(curve(H.all([[-22, 5.4], [-15, 4.6], [-8.6, 5]]), 4), 0.4, -0.4, { parts: [bk] }); dot(cv, ...H([-13, 2.2]), 1, 0.6, '#3c280a', 0.2);
  { const p = H([-3.6, -2]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, 1, '#ff7a6a'); else { if (!S.shut) cv.glaze(p[0], p[1], 6.4, 5.4, '#ff4a3a', 0.4, { parts: [h] }); eye(cv, p[0], p[1], 6.6, 5.8, { side: 1, iris: ['#c01c1c', '#ff5040', '#ffb090'], pr: 0.38, lid: 0.3, tilt: 0.3, ir: 0.86, bold: true, shut: S.shut, look: [-0.3, 0], rim: S.shut ? '#e05a50' : INK, white: '#ffe8d8' }); } cv.part({ ol: 'soft' }); cv.poly(shape(H.all([[-9.4, -3.4], [-5, -6.4], [2, -7], [1.6, -5.2], [-4, -4.4]]), 3), GCD, { n: 'sphere' }); }
  // 雲（てまえ）
  wool(cv, (p) => p, [[-30, -8, 6], [-22, -9.6, 7], [-11, -10, 8], [2, -9.4, 8.4], [15, -10, 8], [26, -8.6, 7.4], [36, -7, 5.4], [-24, -5.4, 5], [-6, -5.4, 5.4], [10, -5.4, 5.4], [28, -5.4, 5]].map(([x, y, r]) => [x - cy, y, r]), STC, { globe: [4, -9, 60, 12], bias: 0.06, curls: [[-16 - cy, -8, 4, 0.4, 1], [0 - cy, -7.6, 4.4, 2.6, -1], [15 - cy, -8, 4, 0.2, 1], [28 - cy, -7.6, 3.6, 2.6, -1]] });
};
const stormyFx = (g, S) => { const k = S.f % 3; g.bolt([[[-14, -6], [-18, -3], [-14, -3], [-17, 0]], [[20, -6], [16, -3], [20, -3], [17, 0]], [[34, -80], [30, -74], [34, -73], [30, -66]]][k], '#ffe95a', 0.95); if (S.hit) for (const d of [-1, 1]) for (const q of [0, 6]) g.line(curve([[d * (18 + q), -34 + q], [d * (32 + q), -28 + q], [d * (42 + q), -40 + q]], 7), '#dcd8ff', S.hit * 0.7, 2); };

// ───── かざみガラス: 止まった 風見に とまる カラス。青緑の 目と くちばし、こまり顔
const KC = M6(['#0e1212', '#181e1e', '#262e2e', '#384242', '#566464', '#a0b4b4'], '#060a0a', [-0.4, -0.02, 0.36, 0.7, 0.93]), KCD = M6(['#080a0e', '#101318', '#1a1e26', '#282e38', '#3e4654', '#7c8898'], '#040508', [-0.4, -0.02, 0.36, 0.7, 0.93]), VERD = M6(['#28605c', '#3c847e', '#5cacA4', '#84ccc2', '#b8ece4', '#ffffff'], '#163c3a');
const vaneCrow = (cv, S) => {
  const q = S.sway2 * 0.6, U0 = stand(S, 72, { fwd: 3, sq: 0.18, back: 1 }), U = (x, y) => { const p = U0(x, y + 8); return [p[0], p[1] - 8]; }, a = -0.12 - S.flap * 0.2 - S.wind * 0.5 + S.hit * 0.34 + S.down * 0.66;
  // 風見の や
  { const y = -5; cv.part({ ol: 'line' }); cv.stroke([[0, -5], [0, -3.4]], [2, 2.8], VERD); cv.part({ ol: 'line' }); cv.stroke([[-22, y], [22, y]], 1.5, VERD); cv.part({ ol: 'line' }); cv.poly([[-20, y - 4], [-30, y], [-20, y + 4], [-22, y]], VERD, { n: 'bevel', bw: 1.6 }); cv.part({ ol: 'line' }); cv.poly([[20, y - 0.8], [24, y - 4.4], [31, y - 4.4], [27, y], [31, y + 4.2], [24, y + 4.2], [20, y + 0.8]], VERD, { n: 'bevel', bw: 1.6 }); cv.part({ ol: 'line' }); cv.ell(0, y, 2.6, 2.6, VERD); }
  for (const x of [-5, 5, 0]) { cv.part({ ol: 'line' }); cv.stroke([U(x * 0.5, -22), U(x * 1.1 + q, -10 - Math.abs(x) * 0.3)], [3.6, 1.8], KCD); }
  for (const d of [-1, 1]) wing(cv, U(d * 14, -54), a - (d > 0 ? 0.04 : 0), 41, d, { m: KCD, m2: KC, m3: KC, tip: KCD, n: 8, sweep: 1.15, bias: d > 0 ? -0.05 : 0.02 });
  for (const d of [-1, 1]) claw3(cv, U(d * 6, -20), [d * 7, -9], VERD, { r: 2.1, dy: 3.4 });
  const id = cv.part({ ol: 'line' }), c = U(-2, -40); cv.poly(tufted(shape(mirror([[0, -62], [10, -60], [17.6, -50], [19.6, -38], [15.4, -26], [7, -19], [0, -17.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] ? 1.2 : 0.2), 3.6), KC, { n: 'sphere', sph: [c[0], c[1], 22, 24] }); plume(cv, U, id, [[-46, 3, 7], [-39.6, 4, 7], [-33, 3, 7], [-27, 2, 7]], KC, { bias: -0.2 });
  const H = at(...U(0, -66), Math.sin(S.t * 6.283) * 0.07 + S.hurt * 0.12 + S.down * 0.14 - S.wind * 0.06, 1);
  for (const [x, tx, ty] of [[-3, -9, -19], [2, 3, -21], [5, 11, -17]]) lock(cv, H([x, -11.4]), H([mix(x, tx, 0.4), -16]), H([tx + S.sway * 0.8, ty]), 2.3, KC, { ol: 'line', tip: 0.14, cast: false });
  const h = cv.part({ ol: 'line' }), hc = H([-2, -2]); cv.poly(tufted(shape(H.all(mirror([[0, -13], [9.6, -11.4], [15.4, -4], [15, 4.4], [9.4, 10.6], [0, 12.4]])), 5), (x, y) => (y > hc[1] + 5 ? 1.2 : 0.1), 3.2), KC, { n: 'sphere', sph: [hc[0], hc[1], 18, 15] });
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 6.8, -1]), 7.4, 8.4, d, { iris: ['#1c6a66', '#5cb8ae', '#c4f4ec'], pr: 0.44, lid: 0.08 + (S.wind || S.hit ? 0.16 : 0), tilt: S.wind || S.hit ? 0.24 : -0.14, pupil: 'round', look: [Math.sin(S.t * 6.283) * 0.5, 0.1], white: '#f4fcfa' }); const up = S.wind || S.hit ? 1 : -1; cv.part({ ol: 'none', cast: false }); cv.stroke(H.all([[d * 3.4, -7.6 + up * 1.2], [d * 7, -8.4], [d * 11, -7.6 - up * 1.4]]), [0.7, 1.1, 0.5], VERD); }
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-3, 5], [3, 5], [0, 12 + S.open * 4]]), 2), VERD, { n: 'sphere', bias: -0.26 }); }
  const b = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-4.2, 3], [0, 0.8], [4.2, 3], [2.4, 9.4], [0, 17], [-2.4, 9.4]]), 3), VERD, { n: 'sphere' }); cv.crease(H.all([[-3.4, 5], [0, 6.2], [3.4, 5]]), 0.4, -0.4, { parts: [b] }); for (const d of [-1, 1]) dot(cv, ...H([d * 1.6, 3.6]), 0.6, 0.8, '#163c3a');
};
const calmFx = (g, S) => { const k = S.t; g.line(curve([[-46 + k * 10, -26], [-40 + k * 10, -28], [-34 + k * 10, -26], [-37 + k * 10, -23], [-39 + k * 10, -25]], 6), '#e8fbf8', 0.6 * Math.sin(k * Math.PI), 2); if (S.hit) for (const d of [-1, 1]) g.line(curve([[d * 20, -30], [d * 34, -26], [d * 44, -36]], 6), '#d0f4ee', S.hit * 0.8, 2); };

// ───── てんびんどり: 光の はかりを せおった、まるい 青い 鳥。ねむそうな 目で 重さを はかる
const TB = M6(['#38446e', '#4e5c8c', '#6c7cac', '#8898c6', '#b0bee4', '#e8f0ff'], '#222a48'), TBD = M6(['#2a345a', '#3c4874', '#546290', '#6e7eac', '#94a4d0', '#d0dcf8'], '#181f3a'), TBL = M6(['#6a7ab4', '#8a9ad0', '#aabae4', '#c6d4f4', '#e4ecff', '#ffffff'], '#3a4674');
const scaleBird = (cv, S) => {
  const U = stand(S, 58, { fwd: 4, sq: 0.24, b: 1.2 }), tilt = 0.14 + S.sway * 0.05 + S.hit * 0.3 - S.wind * 0.3, pv = U(0, -72 + S.down * 6);
  // はかり
  { cv.part({ ol: 'line' }); cv.stroke([U(0, -54), [pv[0], pv[1] + 1]], [2.6, 2], gold); const A = at(pv[0], pv[1], tilt), L = A([-23, 0]), R = A([23, 0]); const beam = cv.part({ ol: 'line' }); cv.poly(shape(A.all([[-24, -1.2], [-12, -2.2], [0, -3], [12, -2.2], [24, -1.2], [24, 1.2], [12, 1.4], [0, 2], [-12, 1.4], [-24, 1.2]]), 3), gold, { n: 'sphere' }); cv.crease(A.all([[-20, 0], [20, 0]]), 0.4, -0.3, { parts: [beam] });
    cv.part({ ol: 'line' }); cv.ell(pv[0], pv[1] - 1, 3.6, 3.6, gold); starAt(cv, [pv[0], pv[1] - 1], 2.6, { five: true, m: GLOWY }); for (const [p, k] of [[L, -1], [R, 1]]) { const sw = S.sway2 * 0.8, y = p[1] + 11; for (const d of [-1, 1]) { cv.part({ ol: 'soft', cast: false }); cv.stroke([p, [p[0] + d * 6.6 + sw, y]], 0.55, gold); } if (k < 0) { cv.glaze(p[0], y - 2, 5, 5, '#fff0b0', 0.4); cv.part({ ol: 'line', cast: false }); cv.ell(p[0] + sw, y - 2.6, 3.8, 3.8, M6(['#e8c860', '#ffe898', '#fff6c8', '#ffffff', '#ffffff', '#ffffff'], '#8a6a24')); } const i = cv.part({ ol: 'line' }); cv.poly(shape([[p[0] - 7.6 + sw, y - 0.4], [p[0] + 7.6 + sw, y - 0.4], [p[0] + 5.6 + sw, y + 3.4], [p[0] + sw, y + 4.4], [p[0] - 5.6 + sw, y + 3.4]], 3), gold, { n: 'sphere' }); cv.crease([[p[0] - 7 + sw, y + 0.6], [p[0] + 7 + sw, y + 0.6]], 0.36, 0.3, { parts: [i] }); } }
  for (const d of [-1, 1]) claw3(cv, U(d * 6, -18), [d * (7 + S.down * 2) - (d < 0 ? S.hit * 3 : 0), -4], YB, { r: 2 });
  for (const x of [-4, 4, 0]) { cv.part({ ol: 'line' }); cv.stroke([U(x * 0.6, -20), U(x * 1.4, -12.6)], [3, 1.8], TBD); }
  for (const d of [-1, 1]) { const k = S.flap * 0.1 + S.wind * -0.3 + S.hit * 0.36 - S.down * 0.3, R0 = U(d * 15, -33), T = at(R0[0], R0[1], d * -k, 1, d); for (const [x, y, x1, y1] of [[8, 2, 15, 10], [9, 0, 18, 6], [9, -2, 19.4, 0.6], [9, -4, 19, -6]]) { const i = cv.part({ ol: 'line', cast: false }); cv.stroke(T.all([[x, y], [mix(x, x1, 0.6), mix(y, y1, 0.6)], [x1, y1]]), [3.4, 3.2, 1.4], TBD); cv.crease(T.all([[x, y], [x1, y1]]), 0.32, -0.3, { parts: [i] }); } const id = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-4, -5], [6, -7], [12, -5], [12, 3], [7, 9], [-2, 7]]), 4), TB, { n: 'sphere' }); for (const [x, y] of [[2, -2], [7, -2.4], [4.4, 3]]) cv.crease(curve(T.all([[x - 2, y - 1], [x, y + 1], [x + 2, y - 1]]), 3), 0.36, -0.3, { parts: [id] }); }
  const id = cv.part({ ol: 'line' }), c = U(-2, -33); cv.poly(tufted(shape(mirror([[0, -57], [7, -56], [11, -50], [12.6, -43], [18, -36], [20, -28], [16, -19], [8, -14.6], [0, -13.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] ? 1.1 : 0.1), 3.4), TB, { n: 'sphere', sph: [c[0], c[1], 22, 26] });
  const b = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -38], [7, -36.6], [11, -29], [8, -20], [0, -16.6]]).map((p) => U(...p)), 4), 0.9, 3), TBL, { n: 'sphere' }); plume(cv, U, b, [[-32, 2, 6], [-26.6, 3, 6], [-21.4, 2, 6]], TBL, { bias: -0.2 });
  const H = at(...U(0, -48), tilt * 0.3 + S.hurt * 0.1, 1);
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 5, -1.6]), 5.4, 5.8, d, { iris: ['#2a3258', '#5a6cac', '#b8ccff'], pr: 0.5, lid: S.wind || S.hit ? 0.28 : 0.42, tilt: S.wind || S.hit ? 0.24 : -0.08, pupil: 'round', white: '#fdfaf0' }); blush(cv, ...H([d * 7.6, 3.4]), 2, 1.2, '#ff9ab8', 0.5); }
  lock(cv, H([0, -8]), H([1.4, -11]), H([4 + S.sway * 0.4, -11.6]), 1.6, TB, { ol: 'line', tip: 0.2, cast: false });
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2, 4], [2, 4], [0, 7 + S.open * 3]]), 2), YB, { n: 'sphere', bias: -0.3 }); }
  cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.6, 3], [0, 1.4], [2.6, 3], [1.4, 6], [0, 8.6], [-1.4, 6]]), 3), YB, { n: 'sphere' });
};
const weighFx = (g, S) => { const a = 0.14 + S.sway * 0.05 + S.hit * 0.3 - S.wind * 0.3; g.ell(-22.8, -72 - Math.sin(a) * 23 + 8.4 + S.down * 20, 7.4, 7.4, '#fff4b0', 0.28 + S.breath * 0.05, true); twinkle([[-30, -58, 1.6, 0], [26, -72, 1.6, 0.5]], '#fff2b0')(g, S); };

// ───── ほうき星の鳥: 夜空の 青い 鳥。火の 尾が ほうき星の ように のびる（よこむき）
const CB = M6(['#1a2456', '#263478', '#3a4c9e', '#5068c4', '#7e98ee', '#ccdaff'], '#101838'), CBL = M6(['#4a68c4', '#6484e0', '#8aa6f4', '#b2c6ff', '#dce6ff', '#ffffff'], '#28408a'), CBD = M6(['#121a42', '#1c275c', '#2a387a', '#3c4e9c', '#5e74c4', '#a4b8f4'], '#0a1028');
const TAILF = [M6(['#981c14', '#c4381a', '#e85c24', '#fa8038', '#ffa868', '#ffd8b0'], '#5a100c'), M6(['#d86014', '#f48424', '#ffa63c', '#ffc264', '#ffe09c', '#fff4d4'], '#8a340c'), M6(['#f0b430', '#ffd050', '#ffe680', '#fff4b4', '#fffce4', '#ffffff'], '#a8701c'), M6(['#ffe890', '#fff4bc', '#fffbe0', '#ffffff', '#ffffff', '#ffffff'], '#c89a40')];
const cometBird = (cv, S) => {
  const U = hover(S, { b: 1.6, drop: 12, fwd: 6, dive: 1 }), r = S.hit * 0.1 - S.wind * 0.12 + S.hurt * -0.1, q = U(-10, -44), K = at(q[0], q[1], r), P = (x, y) => K([x + 10, y + 44]), w = S.sway * 2.2, L = 1 + S.hit * 0.08 - S.down * 0.12;
  // 尾（火の おび 4そう）
  const tail = (k, m, dy) => { const X = (x) => 6 + (x - 6) * L; cv.part({ ol: k > 0.9 ? 'line' : 'none', cast: false }); cv.poly(shape([P(2, -46 * 1 + (1 - k) * 8), P(X(16), -50 - 5 * k + (1 - k) * 9), P(X(34), -48 + (1 - k) * 5 + w * 0.3 - 1.5 * k), P(X(56 * (0.62 + 0.38 * k)), -41 + w * 0.7), P(X(36 * (0.8 + 0.2 * k)), -36 + 3 * k + w * 0.4 + dy), P(X(20), -30 + 4.4 * k + dy), P(4, -24 - (1 - k) * 8)], 5), m, { n: 'sphere' }); };
  tail(1, TAILF[0], 0); tail(0.78, TAILF[1], 0); tail(0.54, TAILF[2], -0.6); tail(0.3, TAILF[3], -1);
  for (const [x, y, a, l] of [[14, -53, -0.5, 12], [26, -51, -0.34, 12], [12, -26, 0.5, 11], [26, -30, 0.3, 11]]) { const p = P(6 + (x - 6) * L, y); lock(cv, p, [p[0] + Math.cos(a) * l * 0.5, p[1] + Math.sin(a) * l * 0.5 - 1], [p[0] + Math.cos(a) * l + w * 0.4, p[1] + Math.sin(a) * l], 2.6, y < -40 ? TAILF[0] : TAILF[1], { ol: 'line', tip: 0.14, root: false, cast: false }); }
  // むこうの つばさ
  const wg = (x, a, len, b) => wing(cv, P(x, -47), a, len, 1, { m: CBD, m2: CB, m3: CB, tip: CBL, n: 7, sweep: 0.96, bias: b }), wa = -1.16 - S.flap * 0.16 - S.wind * 0.24 + S.hit * 0.5 + S.down * 1.2;
  wg(2, wa + 0.32, 34, -0.16);
  // 足
  for (const [x, k] of [[-9, 0], [-2, 1]]) { const h = P(x, -30), f = [h[0] + S.hit * 5 - 0.6, h[1] + 6 - S.hit * 2]; claw3(cv, h, f, gold, { r: 1.5, dx: S.hit * 3, dy: 2.4 }); }
  // どう
  const id = cv.part({ ol: 'line' }), c = P(-9, -41); cv.poly(tufted(shape([P(-34, -44), P(-30, -36), P(-22, -31), P(-10, -28.4), P(2, -29), P(12, -34), P(15, -41), P(12, -48), P(2, -51), P(-12, -51.6), P(-26, -52)], 5), (x, y) => (y > c[1] + 4 ? 1 : 0.1), 3.4), CB, { n: 'sphere', sph: [c[0], c[1], 27, 14] });
  const b = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape([P(-32, -38), P(-20, -41), P(-6, -41), P(4, -37), P(2, -30), P(-10, -26), P(-26, -30)], 4), 0.9, 3), CBL, { n: 'sphere' }); furs(cv, [id, b], (p) => P(...p), [[-22, -36], [-16, -34], [-2, -36], [2, -44], [6, -40], [-18, -45]], { a: 0.2, l: 3 });
  { const p = P(-10, -37); cv.glaze(p[0], p[1], 6, 6, '#ffe89a', 0.4); starAt(cv, p, 4.4 + S.breath * 0.4, { ol: 'line', m: GLOWY, q: 0.34 }); }
  // 頭
  const H = at(...P(-29, -50), r * 0.6 + S.sway * 0.02, 1);
  for (const [x, a, l] of [[-3, -1.72, 11], [3.4, -1.2, 13]]) flame(cv, H([x, -6.6]), a + S.sway * 0.08, l * (1 + S.hit * 0.3 - S.down * 0.3), 7, S.sway2);
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-9, 4], [-16, 5 + S.open * 2], [-20, 6 + S.open * 3], [-14, 7 + S.open * 2], [-8, 6.6]]), 3), TAILF[1], { n: 'sphere', bias: -0.2 }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(shape(H.all([[-11, 0.6], [-8.6, -6], [-1, -9], [6.4, -7], [10, -0.4], [7.4, 6.6], [0, 9.4], [-7.4, 7]]), 5), CB, { n: 'sphere', sph: [hc[0], hc[1], 12.6, 11] }); cv.part({ ol: 'none', clip: h, cast: false }); { const p = H([-5.4, -1]); cv.ell(p[0], p[1], 6, 5.6, CBL); }
  const bk = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-9.4, 0.4], [-15, 1], [-24, 4], [-15, 5.4], [-9, 5.4]]), 3), TAILF[1], { n: 'sphere' }); cv.crease(H.all([[-21, 3.8], [-9.4, 3.2]]), 0.36, -0.4, { parts: [bk] });
  { const p = H([-4.6, -1]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.6, 1); else eye(cv, p[0], p[1], 5.8, 6.4, { side: 1, iris: ['#16225a', '#3c62c8', '#a8d0ff'], pr: 0.5, lid: 0.12 + (S.wind || S.hit ? 0.14 : 0), tilt: S.wind || S.hit ? 0.26 : 0.14, ir: 0.9, bold: true, shut: S.shut, look: [-0.3, 0] }); blush(cv, ...H([0.6, 3.6]), 2, 1.2, '#ff8ab0', 0.4); }
  // てまえの つばさ
  wg(-7, wa, 38, 0.03);
};
const starTail = (g, S) => { for (const [x, y, r, p] of [[35, -50, 2, 0], [48, -32, 2.2, 0.4], [26, -27, 1.8, 0.7], [54, -46, 1.6, 0.2], [16, -56, 1.5, 0.55]]) { const k = (S.t + p) % 1; g.star(x + k * 4, y, r * Math.sin(k * Math.PI) + 0.2, '#fff4c0'); } };

// ───── フェニックス: 何度でも よみがえる 火の 鳥。三色の つばさと、長い 尾の 先の 金の 目玉もよう
const PX = M6(['#7c1410', '#a8221a', '#d63824', '#f0583a', '#ff8c68', '#ffd4c0'], '#480a0a'), PXD = M6(['#640e10', '#8c1a16', '#b42a1c', '#d8442c', '#f27450', '#ffc0a4'], '#38080a'), PXO = M6(['#c8500e', '#ea741a', '#ff9a2c', '#ffb858', '#ffdc98', '#fff6dc'], '#7a2a08'), PXY = M6(['#d89a1c', '#f6c230', '#ffe25c', '#fff094', '#fffbd0', '#ffffff'], '#8a540c');
const phoenix = (cv, S) => {
  const U = hover(S, { b: 1.8, drop: 7, dive: -2 }), w = S.sway * 2.4, a = -0.86 - S.flap * 0.16 - S.wind * 0.12 + S.hit * 0.26 + S.down * 1.1;
  // 長い 尾（3本）
  const plumeT = (pts, r, m, eyeM) => { const P = pts.map(([x, y], i) => { const k = i / (pts.length - 1), q = U(x + w * k, y); return [q[0], Math.min(-r * 0.9 - 1.2, q[1])]; }), t = rope(cv, P, [r * 0.7, r, r * 0.9, r * 0.5], m), n = t.P.length - 1; for (let i = 4; i < n - 1; i += 3) { const p = t.P[i], q = t.P[i + 1], an = Math.atan2(q[1] - p[1], q[0] - p[0]); for (const d of [-1, 1]) lock(cv, p, [p[0] + Math.cos(an + d * 0.7) * r * 1.2, p[1] + Math.sin(an + d * 0.7) * r * 1.2], [p[0] + Math.cos(an + d * 0.4) * r * 2.4, Math.min(-1, p[1] + Math.sin(an + d * 0.4) * r * 2.4)], r * 0.42, m, { ol: 'soft', tip: 0.2, cast: false }); } const e = t.P[n], T = at(e[0], Math.min(-7.6, e[1]), Math.atan2(e[1] - t.P[n - 3][1], e[0] - t.P[n - 3][0]) + Math.PI / 2); if (eyeM) { cv.part({ ol: 'line' }); cv.poly(shape(T.all([[0, 5], [-5, 1], [-5, -4], [0, -9], [5, -4], [5, 1]]), 4), PXY, { n: 'sphere' }); cv.part({ ol: 'soft', cast: false }); cv.ell(...T([0, -1]), 3, 3.6, PXO); cv.part({ ol: 'soft', cast: false }); cv.ell(...T([0, -0.6]), 1.5, 1.8, PX); } };
  plumeT([[2, -40], [2, -22], [12, -10], [26, -7]], 4, PXD, true); plumeT([[8, -38], [18, -26], [34, -20], [48, -23]], 4, PXO, true); plumeT([[5, -40], [12, -22], [30, -9], [54, -7]], 5.4, PX, true);
  // つばさ: 赤 → だいだい → 黄
  for (const d of [-1, 1]) { const r = U(d * 9, -61), b = d > 0 ? -0.05 : 0.02; wing(cv, r, a, 51, d, { m: PX, m2: PXO, m3: PXD, tip: PXD, n: 9, sweep: 1.2, bias: b }); const P = (u, v) => [r[0] + d * (Math.cos(a + 0.5) * u - Math.sin(a + 0.5) * v), r[1] + Math.sin(a + 0.5) * u + Math.cos(a + 0.5) * v]; for (const [v, L] of [[-1, 17], [2.6, 15], [6, 12]]) { const p = P(3, v * 0.6); cv.part({ ol: 'soft', cast: false }); lock(cv, p, P(L * 0.55, v), P(L, v * 1.4), 2.8, PXY, { ol: 'soft', tip: 0.3, root: false, cast: false }); } }
  // 足
  for (const d of [-1, 1]) { const h = U(d * 5, -40), f = [h[0] - S.hit * 1, Math.min(-3, h[1] + 8)]; claw3(cv, h, f, gold, { r: 1.8, dy: 3.4 }); }
  // どう
  const id = cv.part({ ol: 'line' }), c = U(-1, -52); cv.poly(tufted(shape(mirror([[0, -70], [6, -68], [12.6, -60], [14.4, -50], [10, -40], [0, -35.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] ? 1.2 : 0.2), 3.2), PX, { n: 'sphere', sph: [c[0], c[1], 17, 18] });
  const b = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -62], [6, -59], [9, -50], [6, -42], [0, -38.6]]).map((p) => U(...p)), 4), 0.9, 2.8), PXO, { n: 'sphere' }); plume(cv, U, b, [[-56, 2, 5], [-51, 3, 5], [-46, 2, 5]], PXY, { bias: 0 });
  // 首・頭
  const H = at(...U(0, -77 + S.hit * 2), S.sway * 0.03 + S.hurt * 0.12 + S.down * 0.14, 1);
  cv.part({ ol: 'soft', root: true }); cv.stroke([U(0, -64), H([0, 5])], [7, 6], PX);
  for (const [x, y, an, L] of [[-6, -5, -2.3, 14], [6, -5, -0.84, 14], [-3, -7.6, -1.86, 17], [3, -7.6, -1.28, 17]]) lock(cv, H([x, y]), H([x + Math.cos(an) * L * 0.5, y + Math.sin(an) * L * 0.5 - 1]), H([x + Math.cos(an) * L + S.sway * 0.8, y + Math.sin(an) * L]), 2.4, x * x > 20 ? PXD : PXO, { ol: 'line', tip: 0.16, cast: false });
  flame(cv, H([0, -7]), -1.57 + S.sway * 0.08, 19 * (1 + S.hit * 0.2 - S.down * 0.4), 9, S.sway2);
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(tufted(shape(H.all(mirror([[0, -9.4], [6.6, -8], [10.4, -2.4], [9.8, 3.6], [6, 8], [0, 9.4]])), 5), (x, y) => (y > hc[1] + 3 ? 1.2 : 0.1), 2.8), PX, { n: 'sphere', sph: [hc[0], hc[1], 12, 11] });
  for (const d of [-1, 1]) { cv.part({ ol: 'none', clip: h, cast: false }); cv.poly(shape(H.all([[d * 2, -3], [d * 6, -6], [d * 11, -7], [d * 9, -2], [d * 5, 3], [d * 2, 2]]), 3), PXO, { n: 'sphere' }); eyeOf(cv, S, H([d * 4.6, -0.8]), 5.2, 5.2, d, { iris: ['#6a1a10', '#d88a1c', '#ffec94'], pr: 0.5, lid: 0.24, tilt: 0.32, pupil: 'round', rim: '#2a0c0c' }); }
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2, 4], [2, 4], [0, 7 + S.open * 3]]), 2), gold, { n: 'sphere', bias: -0.3 }); }
  const bk = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.8, 2.4], [0, 0.6], [2.8, 2.4], [1.5, 6.4], [0, 9.6], [-1.5, 6.4]]), 3), gold, { n: 'sphere' }); cv.crease(H.all([[-2.2, 3.8], [0, 4.6], [2.2, 3.8]]), 0.36, -0.4, { parts: [bk] });
};
const rebirth = (g, S) => { embers([[-43, -30, 2.4, 0], [44, -44, 2.2, 0.35], [40, -34, 1.8, 0.7], [-26, -14, 2, 0.55], [-54, -58, 1.6, 0.2], [18, -96, 1.6, 0.85]], '#ffcf5a')(g, S); if (S.hit) for (let i = 0; i < 10; i++) { const a = i * 0.628; g.star(Math.cos(a) * 26, -48 + Math.sin(a) * 22, 2.6 * S.hit, i % 2 ? '#ffb03c' : '#fff2a8'); } };

// ───── かれ谷ハゲタカ: かれた 谷の 老ハゲタカ。ぬけおちた 羽、しわの 首、はい色がかった 茶
const KV = M6(['#1a1512', '#2a221d', '#3e332c', '#54473e', '#786a5e', '#b8aa9c'], '#0e0a08'), KVL = M6(['#322822', '#493d34', '#64564a', '#7e6e60', '#a29284', '#dccdbe'], '#1c1612'), KRUFF = M6(['#6a5850', '#927e74', '#b8a296', '#d0beb2', '#ece0d8', '#ffffff'], '#3a2e28'), KBALD = M6(['#5e3e34', '#805848', '#a67a66', '#c09682', '#dcb8a6', '#fbe8de'], '#38221c'), KBEAK = M6(['#6a5a52', '#93827a', '#bcaaa0', '#d8cac2', '#f4ece8', '#ffffff'], '#3a2e2a'), KT = M6(['#120e0c', '#1e1815', '#2e2621', '#443a34', '#6e625a', '#aca096'], '#080605');
const oldVulture = (cv, S) => {
  const U = hover(S, { b: 1, drop: 4, fwd: 3 }), a = -0.36 - S.flap * 0.16 - S.wind * 0.34 + S.hit * 0.4 + S.down * 1;
  for (const x of [-5, 5, 0]) { const y = Math.min(-2, U(0, -8 + Math.abs(x) * 0.4)[1]); cv.part({ ol: 'line' }); cv.stroke([U(x * 0.5, -22), [U(x * 1.5 + S.sway * 0.5, 0)[0], y]], [3.4, 1.2], KV); }
  // つばさ: 指の ように ひらいた 長い 羽（ところどころ ぬけて いる）
  for (const d of [-1, 1]) {
    const R = U(d * 12, -51), P = (L, an) => [R[0] + Math.cos(an) * L * d, R[1] + Math.sin(an) * L], el = P(17, a - 0.12), wr = [el[0] + Math.cos(a - 0.02) * 13 * d, el[1] + Math.sin(a - 0.02) * 13], b = d > 0 ? -0.05 : 0.02;
    const f = (p, an, L, r, m = KV) => { const e = [p[0] + Math.cos(an) * L * d, p[1] + Math.sin(an) * L], md = [mix(p[0], e[0], 0.55) + d * 0.6, mix(p[1], e[1], 0.55) - 0.8], i = cv.part({ ol: 'line', cast: false }); cv.stroke([p, md, e], [r * 0.9, r, r * 0.34], m, { bias: b }); cv.crease([p, md, e], 0.34, -0.34, { parts: [i] }); for (const u of [0.5, 0.72]) { const q = [mix(p[0], e[0], u), mix(p[1], e[1], u)]; cv.crease([q, [q[0] + Math.cos(an + 1) * r * d, q[1] + Math.sin(an + 1) * r]], 0.5, -0.5, { parts: [i] }); } };
    for (const [u, an, L] of [[0, 1.3, 15], [0.22, 1.2, 17], [0.5, 1.1, 19], [0.68, 1.02, 18], [0.95, 0.94, 22]]) f([mix(R[0], el[0], u) , mix(R[1], el[1], u) + 2], a + an, L, 3);
    for (const [u, an, L] of [[0.3, 0.86, 22], [0.75, 0.7, 24]]) f([mix(el[0], wr[0], u), mix(el[1], wr[1], u) + 1], a + an, L, 2.9);
    for (const [an, L] of [[0.6, 23], [0.38, 25], [0.14, 25], [-0.1, 22]]) f(wr, a + an, L, 2.4, KT);
    const id = cv.part({ ol: 'line' }); cv.stroke([R, el, wr, [wr[0] + Math.cos(a) * 5 * d, wr[1] + Math.sin(a) * 5]], [5, 5, 3.8, 1.8], KVL, { bias: b }); for (const u of [0.2, 0.5, 0.8]) for (const [p, q] of [[R, el], [el, wr]]) { const z = [mix(p[0], q[0], u), mix(p[1], q[1], u) + 2]; cv.crease(curve([[z[0] - 2.4, z[1] - 1.4], [z[0], z[1] + 1], [z[0] + 2.4, z[1] - 1.4]], 3), 0.4, -0.34, { parts: [id] }); }
  }
  for (const d of [-1, 1]) { const h = U(d * 6, -24), f = [h[0] + d * (0.6 + S.down * 4) - S.hit * 3, Math.min(-3.6, h[1] + 19 - S.hit * 3)]; cv.part({ ol: 'line' }); cv.stroke([h, [mix(h[0], f[0], 0.4) + d, mix(h[1], f[1], 0.36)]], [4, 2.6], KVL); claw3(cv, [mix(h[0], f[0], 0.4) + d, mix(h[1], f[1], 0.4)], f, KRUFF, { r: 1.7, dy: 3 }); }
  const id = cv.part({ ol: 'line' }), c = U(-1, -40); cv.poly(tufted(shape(mirror([[0, -56], [8, -55], [13.6, -47], [14, -37], [10, -27], [5, -21.6], [0, -20.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] - 2 ? 1.8 : 0.3), 4), KV, { n: 'sphere', sph: [c[0], c[1], 16, 20] }); furs(cv, [id], (p) => U(...p), sprinkle(-9, -42, 9, -25, 5, 5, 4), { a: 1.57, l: 3.4, d: 0.16 }); for (const [x, y] of [[-4, -41], [5, -36], [-2, -30]]) cv.crease(curve([U(x - 3, y - 1), U(x, y + 1.4), U(x + 3, y - 1)], 4), 0.5, -0.4, { parts: [id] });
  // 首
  const hd = U(-11 - S.hit * 9 + S.wind * 4, -71 + S.hit * 7 + S.wind * 4 + S.down * 9), P = curve([U(3, -54), U(3 - S.hit * 3, -64), [mix(U(0, 0)[0], hd[0], 0.5), Math.min(hd[1] + 1, U(0, -67)[1] + S.hit * 6)], [hd[0] + 4, hd[1] + 2]], 6), nid = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 3.9 - (i / P.length) * 0.5), KBALD); for (let i = 3; i < P.length - 2; i += 2) { const p = P[i], q = P[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L * 3.6, ny = (q[0] - p[0]) / L * 3.6; cv.crease([[p[0] + nx, p[1] + ny], [p[0] - nx, p[1] - ny]], 0.4, -0.3, { parts: [nid] }); }
  { const r = cv.part({ ol: 'line' }); for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, p = U(u * (16 - k * 3), -51 - k * 3 + u * u * -1); lock(cv, p, [p[0] + u * 2, p[1] + 3], [p[0] + u * 4 + S.sway * 0.3, p[1] + 6.4 + (i % 2) * 2 - k], 2.7, KRUFF, { ol: 'line', tip: 0.24, cast: false, root: false }); } cv.part({ ol: 'soft' }); { const p = U(1.6, -55); cv.ell(p[0], p[1], 10.6, 4.2, KRUFF); } }
  const T = at(hd[0], hd[1], S.hit * -0.16 + S.wind * 0.12 - S.hurt * 0.14 + S.sway * 0.02 - 0.06, 1);
  for (const [x, y, qx, qy] of [[3, -7, 7, -13], [6, -5, 13, -9]]) lock(cv, T([x, y]), T([mix(x, qx, 0.5), mix(y, qy, 0.7)]), T([qx + S.sway * 0.6, qy]), 0.8, KRUFF, { ol: 'line', tip: 0.3, cast: false });
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-6, 2.4], [-14, 3.4 + S.open * 2.4], [-17, 4 + S.open * 3.4], [-12, 6 + S.open * 2.4], [-4, 5.6]]), 3), KBEAK, { n: 'sphere', bias: -0.12 }); }
  const h = cv.part({ ol: 'line' }), hc = T([-1, -1]); cv.poly(shape(T.all([[-7, -2.4], [-5, -6.4], [0, -8], [5.4, -6.8], [8.4, -2], [7, 3.4], [2.6, 6.6], [-3, 6], [-7, 3.6]]), 4), KBALD, { n: 'sphere', sph: [hc[0], hc[1], 10, 9] }); for (const l of [[[2.4, 0], [6, -0.6]], [[2.4, 2], [6, 2]], [[1, 4], [4.6, 4.4]], [[-3, -6.6], [2, -7]], [[-2, -5], [3, -5.4]]]) cv.crease(curve(T.all(l), 3), 0.4, -0.34, { parts: [h] });
  const bk = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-5.6, -3], [-12, -3], [-18, -1.6], [-21, 2], [-20.6, 7], [-18.4, 4.2], [-14, 3.4], [-6, 3.6]]), 4), KBEAK, { n: 'sphere' }); cv.part({ ol: 'none', clip: bk, cast: false }); { const p = T([-20.6, 5]); cv.ell(p[0], p[1], 3.4, 4, KT); } cv.crease(T.all([[-17, 2], [-7, 1.8]]), 0.4, -0.4, { parts: [bk] }); dot(cv, ...T([-10, -1]), 1.1, 0.6, '#3a2e2a', 0.1);
  { const p = T([-1.4, -1.6]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.4, 1); else eye(cv, p[0], p[1], 5.6, 4.8, { side: 1, iris: ['#6a5a3c', '#b8a070', '#ecdcac'], pr: 0.4, lid: 0.46, tilt: -0.02, ir: 0.8, shut: S.shut, bold: true, look: [-0.3, 0.1], white: '#efe6da' }); cv.crease(curve(T.all([[-3.6, 1.4], [-1, 2.2], [1.6, 1.4]]), 4), 0.4, -0.36, { parts: [h] }); }
};
const dryFx = (g, S) => { for (const [x, y, p] of [[-34, -30, 0], [30, -34, 0.5]]) { const k = (S.t + p) % 1; g.line([[x + Math.sin(k * 7) * 3, y + k * 26], [x + 2.4 + Math.sin(k * 7) * 3, y + 1.6 + k * 26]], '#8a7a6c', 0.8 * Math.sin(k * Math.PI), 3); } if (S.hit) for (const d of [-1, 1]) g.line(curve([[d * 20 - 4, -14], [d * 32 - 4, -10], [d * 40 - 4, -20]], 6), '#e8dccc', 0.8 * S.hit, 2); };

// ───── ふりこコウモリ: 金の ふりこを ぶら下げて、左右に ゆれながら とぶ
const PBM = M6(['#2a2044', '#3e305e', '#5a4a80', '#76649c', '#9c8cc0', '#dcd0f4'], '#18122a'), PBW = M6(['#241a3c', '#342852', '#48386a', '#5e4c84', '#8070a8', '#bcb0dc'], '#140e24'), PBE = M6(['#6a4a7c', '#8a689c', '#b08cc0', '#d0b0dc', '#ecd8f4', '#ffffff'], '#3a2448'), BRASS = M6(['#6a4a10', '#94701c', '#cc9c38', '#ecc45c', '#fdeaa8', '#ffffff'], '#402a0a', [-0.38, -0.04, 0.32, 0.66, 0.9]);
const pendAng = (S) => -0.46 * Math.sin((S.t + 0.25) * 6.283) * (S.idle || S.shut ? 1 : 0) + S.wind * -0.7 + S.hit * 0.8 + S.hurt * -0.4 + S.down * 0.5;
const pendBat = bat({
  m: PBM, web: PBW, bone: PBM, claw: PBE, cy: -54, sph: [14, 20], amp: 0.7, earY: -66, drop: 3,
  wing: [[8, -54], [18, -59], [32, -64], [51, -69], [48, -52], [32, -42], [12, -39], [7, -46]], wingO: { dip: 0.2, flap: 6 },
  wingX(cv, W, S, id) { for (const l of [[[14, -52], [40, -57]], [[13, -48], [30, -47]]]) cv.crease(l.map((p) => W(...p)), 0.4, 0.2, { parts: id }); },
  ear: [[1.8, -68], [4.4, -73], [10.4, -81], [13.4, -72], [11.6, -60]], earIn: [[4.8, -68], [6.8, -72], [10, -77.4], [11.4, -71], [9.4, -64]], earM: PBE,
  half: [[0, -71.6], [7, -70], [10.6, -62], [10, -54], [11, -46], [7, -38.6], [0, -35]],
  under(cv, U, S) { // ふりこ
    const p = U(0, -37), L = 25 - S.down * 8, a = -pendAng(S) * 0.9 + 0.0, T = at(p[0], p[1], a); const e = T([0, L]); cv.part({ ol: 'line' }); cv.stroke([p, e], 1.3, BRASS); for (const y of [7, 13]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...T([0, y]), 1.9, 1.4, BRASS, { rot: a }); }
    const q = [e[0], Math.min(-9, e[1])], id = cv.part({ ol: 'line' }); cv.ell(q[0], q[1], 7.8, 7.8, BRASS); cv.crease(Array.from({ length: 19 }, (_, i) => [q[0] + Math.cos(i * 0.349) * 6, q[1] + Math.sin(i * 0.349) * 6]), 0.46, -0.3, { parts: [id] }); starAt(cv, q, 3.6, { five: true, ol: 'soft', m: GLOWY, rot: a }); cv.glaze(q[0] - 3, q[1] - 3.6, 2.4, 1.4, '#ffffff', 0.8, { rot: -0.6 }); },
  face(cv, U, S, id) {
    furs(cv, [id], (p) => U(...p), [[-3, -68], [0, -69], [3, -68], [-8, -50], [8, -50], [-5, -45], [5, -45], [0, -42], [-8, -43], [8, -43]], { a: 1.57, l: 2.8 });
    cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -50], [5, -49], [7.4, -44], [4, -38], [0, -36]]).map((p) => U(...p)), 4), 1, 2.8), PBE, { n: 'sphere', bias: -0.1 });
    for (const d of [-1, 1]) { const p = U(d * 5, -60.6); if (S.hurt && !S.shut) { ouch(cv, p[0], p[1], 2.6, d, '#ffe040'); continue; } if (!S.shut) cv.glaze(p[0], p[1], 5.6, 5, '#ffe040', 0.26, { parts: [id] }); eye(cv, p[0], p[1], 6.4, 6.4, { side: d, iris: ['#c8941c', '#ffe040', '#fff8b4'], pupil: 'round', pr: 0.36, lid: 0.16 + (S.wind || S.hit ? 0.12 : 0), tilt: 0.24, ir: 0.92, shut: S.shut, bold: true, look: [-pendAng(S) * 0.9, 0.1], rim: S.shut ? '#c8b0f0' : '#140e24', white: '#fffbe0' }); }
    const p = U(0, -53); if (S.open > 0.25) { cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1] + 1, 3.6, 2 + S.open * 2, mouthIn, { n: [0, 0] }); } else ink(cv, curve([[p[0] - 4, p[1] - 0.8], [p[0], p[1] + 0.8], [p[0] + 4, p[1] - 0.8]], 5), '#140e24', 2); for (const d of [-1, 1]) fang(cv, p[0] + d * 1.9, p[1] - 0.2, 0.9, 2.8, 1, WHITE);
    { const q = U(0, -56.4); cv.part({ ol: 'line', cast: false }); cv.poly(shape([[q[0] - 1.6, q[1]], [q[0], q[1] - 1.6], [q[0] + 1.6, q[1]], [q[0], q[1] + 1]], 2), PBE, { n: 'sphere' }); }
  },
});
const pingFx = (g, S) => { if (S.hit) for (const r of [10, 16, 22]) g.line(Array.from({ length: 11 }, (_, i) => [Math.cos(0.5 + i * 0.214) * r, -54 + Math.sin(0.5 + i * 0.214) * r]), '#fff0a0', S.hit * 0.8, 2); const a = pendAng(S); g.star(Math.sin(a * 0.9) * 25 - 3 , -40 + Math.cos(a) * 22, 1.6 + S.breath * 0.6, '#fffbe0'); };

export const D1B_BIRD = {
  toki_owl: { size: [48, 54], u: 2, pad: [4, 2], kind: 'cast', paint: clockOwl, over: zzz },
  wild_gull: { size: [36, 28], u: 2, pad: [6, 5], kind: 'dash', paint: gull, over: gustFx },
  gale_crow: { size: [56, 48], u: 2, pad: [8, 4], kind: 'cast', paint: galeCrow, over: stormyFx },
  c13c_crow: { size: [59, 48], u: 2, pad: [6, 3], kind: 'dash', paint: vaneCrow, over: calmFx },
  c11c_bird: { size: [44, 40], u: 2, pad: [3, 2], kind: 'dash', paint: scaleBird, over: weighFx },
  comet_bird: { size: [58, 42], u: 2, pad: [4, 6], kind: 'dash', paint: cometBird, over: starTail },
  phoenix: { size: [64, 54], u: 2, pad: [5, 5], kind: 'cast', paint: phoenix, over: rebirth },
  c12c_vulture: { size: [54, 44], u: 2, pad: [9, 4], kind: 'dash', paint: oldVulture, over: dryFx },
  pendulum_bat: { size: [52, 42], u: 2, pad: [3, 3], kind: 'cast', paint: pendBat, over: pingFx },
};
