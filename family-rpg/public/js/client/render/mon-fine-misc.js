// こまかい そのほかの 魔物: 世界じゅの子・夜更かしフクロウ・ひとくい箱
import { M6, tone, gem6, shape, at, curve, mirror, lock, eye, ink, dot, starPts, ouch, blush, claw, mouthIn, tongue, mix, INK, arc, wing } from './mon-fine-kit.js';

const gold = tone('gold');
// ───── 世界じゅの子: 大きな 木の 子ども。葉の かみに 花の かんむり、小鳥が すむ。おっとり
const LEAF = M6(['#103c2e', '#185c3a', '#268446', '#46ae54', '#86dc74', '#e4ffc0'], '#0a261e'), LEAF2 = M6(['#1c5a34', '#2c8042', '#4aa850', '#7ccc64', '#b8f08c', '#f4ffd8'], '#123c26'), BARK = M6(['#3a2016', '#5c3620', '#84542e', '#aa7844', '#d0a068', '#f4d8a8'], '#24120e'), SKIN = M6(['#a0684a', '#d09a70', '#f0c8a0', '#fce2c4', '#fff4e4', '#ffffff'], '#5c3424'), PETAL = M6(['#c87a1e', '#eca830', '#ffd04c', '#ffe884', '#fff8c4', '#ffffff'], '#7a4610');
function clump(cv, list, m, o = {}) { cv.part({ ol: 'line', cast: o.cast }); const id = cv.cur; for (const [x, y, r, q = 0.86] of list) cv.ell(x, y, r, r * q, m, { bulge: 0.95 }); for (const [x, y, r] of list) for (const [a, b] of [[-0.34, 0.1], [0.2, -0.2], [0.05, 0.42]]) { const p = [x + a * r, y + b * r]; cv.crease([[p[0] - 1.8, p[1] - 0.8], [p[0], p[1] + 0.9], [p[0] + 1.8, p[1] - 0.8]], 0.4, -0.24, { parts: [id] }); } return id; }
function yggdra(cv, S) {
  const dn = S.down, by = -S.breath * 0.7 + S.wind * 3 + S.hurt * 1.6 + dn * 16, lx = S.hurt * 3, w = S.sway * 1.1, U = (x, y) => [x + lx * Math.min(1, -y / 60) + w * Math.max(0, (-y - 60) / 60), y + by * Math.min(1, Math.max(0, (-y - 4) / 24))];
  // うしろの 葉（大きな かさ）
  clump(cv, [[-34, -72, 18], [34, -72, 18], [-26, -90, 18], [26, -90, 18], [0, -98, 22], [-40, -58, 11], [40, -58, 11], [0, -78, 26]].map(([x, y, r]) => [...U(x, y), r]), LEAF);
  // ねっこの 足
  for (const [x, h, e] of [[-10, -12, -27], [10, -12, 27], [-5, -10, -14], [5, -10, 14]]) { cv.part({ ol: 'line' }); cv.stroke(curve([U(x, h), [x * 1.5 + e * 0.2, -6], [e, -1.6]], 5), [5, 4.7, 4.3, 3.8, 3.3, 2.8, 2.4, 2, 1.7, 1.4, 1.2], BARK); }
  // うで（枝）
  for (const d of [-1, 1]) { const k = Math.max(S.raise, 0), sw = S.wind * 4, h = U(d * (33 - k * 4), -31 - k * 20 - S.breath * 0.6 - sw), e = U(d * 21, -27 - k * 6); cv.part({ ol: 'line', root: true }); cv.stroke([U(d * 10, -29), e, h], [4, 3, 2.2], BARK); for (const [a, L] of [[-0.9, 9], [-0.1, 10], [0.8, 8]]) { const T = at(h[0], h[1], (d > 0 ? 1.0 : -1.0) + a * 0.9); cv.part({ ol: 'line' }); cv.poly(shape(T.all([[0, 1], [-3.2, -L * 0.42], [0, -L], [3.2, -L * 0.42]]), 3), LEAF2, { n: 'sphere' }); cv.crease(T.all([[0, 0], [0, -L * 0.8]]), 0.36, -0.3, { parts: [cv.cur] }); } }
  // みき
  const id = cv.part({ ol: 'line' }), c = U(-1, -22); cv.poly(shape(mirror([[0, -40], [9, -39], [12.4, -30], [12, -18], [15, -8], [11, -4], [0, -3]]).map((p) => U(...p)), 4), BARK, { n: 'sphere', sph: [c[0], c[1], 15, 26] }); for (const [a, b, e] of [[-6, -34, -7.4], [-1, -32, -0.4], [5, -34, 6.4], [9, -28, 10]]) cv.crease(curve([U(a, b), U(a * 1.1, -20), U(e * 1.1, -7)], 4), 0.5, -0.32, { parts: [id] });
  { const p = U(0, -20); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 4.4, 5, M6(['#24120e', '#341c14', '#46281c', '#5a3826', '#6e4832', '#8a6040']), { n: [0.2, 0.2] }); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(p[0], p[1], 3.4, 0.5), PETAL, { n: [-0.2, -0.4] }); }
  // えりの 葉
  for (const a of [-1.15, 1.15, -0.62, 0.62, 0]) { const T = at(...U(Math.sin(a) * 9, -39 + Math.abs(a) * -2), Math.PI - a * 0.9); cv.part({ ol: 'line' }); cv.poly(shape(T.all([[0, 1], [-4, -4], [0, -10], [4, -4]]), 3), LEAF2, { n: 'sphere' }); }
  // 頭
  const H = at(...U(0, -56), S.hurt * 0.08 + dn * 0.1, 1);
  clump(cv, [[-20, -4, 8.4], [20, -4, 8.4], [-22, 6, 6.4], [22, 6, 6.4]].map(([x, y, r]) => [...H([x + w * 0.4, y]), r]), LEAF2);
  const f = cv.part({ ol: 'line' }), fc = H([-1, -1]); cv.poly(shape(H.all(mirror([[0, -16], [11, -14], [17, -5], [16.4, 5], [10.4, 12.6], [0, 15]])), 4), SKIN, { n: 'sphere', sph: [fc[0], fc[1], 20, 18] }); void f;
  for (const d of [-1, 1]) { blush(cv, ...H([d * 11, 6]), 3.6, 2.2, '#ff8a7a', 0.6); const p = H([d * 7.4, 0]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 3, d, '#3a2018'); else eye(cv, p[0], p[1], 7, 9, { side: d, iris: ['#1a6a34', '#3cae50', '#b4f48c'], lid: 0.08, tilt: -0.05, pr: 0.5, ir: 0.86, lash: true, shut: S.shut, smile: false, look: [-d * 0.12, 0.05] }); ink(cv, curve(H.all([[d * 4.6, -7.4], [d * 7.6, -8.4], [d * 10.4, -7.2]]), 4), '#2c8042', 2); }
  if (S.open > 0.25) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-3.4, 7], [0, 7.6], [3.4, 7], [2.4, 8.6 + S.open * 2.6], [-2.4, 8.6 + S.open * 2.6]]), 3), mouthIn, { n: [0, 0] }); } else ink(cv, curve(H.all([[-3, 7.4], [0, 9], [3, 7.4]]), 4), '#7a3a2a', 3);
  // まえ髪の 葉
  clump(cv, [[-13, -12, 8], [13, -12, 8], [-5, -15.4, 8], [5.4, -15.4, 8], [0, -19, 8.4], [-18, -8, 5.4], [18, -8, 5.4]].map(([x, y, r]) => [...H([x + w * 0.2, y]), r, 0.78]), LEAF2, { cast: true });
  // 花の かんむり
  for (const [x, y, r] of [[-14, -19, 4.2], [14, -19, 4.2], [-7.4, -22.6, 4.8], [7.4, -22.6, 4.8], [0, -24.4, 6]]) { const p = H([x, y]); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; cv.part({ ol: i ? 'soft' : 'line', cast: false }); cv.ell(p[0] + Math.cos(a) * r * 0.56, p[1] + Math.sin(a) * r * 0.56, r * 0.54, r * 0.42, PETAL, { rot: a }); } cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], r * 0.3, r * 0.3, M6(['#8a3a1a', '#b85a24', '#e0803a', '#f8a458', '#ffc88c', '#fff'])); }
  // 小鳥
  { const p = U(25, -108 + S.ear * -1.4), B = M6(['#2a5aa4', '#3c84d0', '#64b0f0', '#9cd6ff', '#dcf4ff', '#ffffff'], '#1a3666'), T = at(p[0], p[1], 0, 1); lock(cv, T([4, 1]), T([9, 0]), T([12, -3]), 2, B, { ol: 'line', root: false }); cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-6, -1], [-4, -6], [0, -6.6], [3, -3], [7, 0], [4, 4], [-2, 4.6], [-5.4, 2.4]]), 4), B, { n: 'sphere' }); cv.part({ ol: 'soft', cast: false }); cv.ell(...T([2.4, 0.6]), 3, 2, B, { rot: 0.4 }); dot(cv, ...T([-3, -2.6]), 0.75, 0.85, INK); cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-5.6, -2.4], [-8.6, -1], [-5.6, 0]]), PETAL, { n: [-0.2, -0.3] }); }
}
const leafFx = (g, S) => { for (const [x, y, p] of [[-46, -50, 0], [48, -34, 0.35], [-30, -20, 0.68]]) { const k = (S.t + p) % 1; g.star(x + k * 4, y - k * 12, 2.2 * Math.sin(k * Math.PI) + 0.2, '#d8ff9c'); } if (S.raise > 0.8) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; g.star(Math.cos(a) * 44, -58 + Math.sin(a) * 30, 2.6, '#e8ffb0'); } };

// ───── 夜更かしフクロウ: ねむそうな はかせ。月の めがね、三日月の むねの もよう、ひろげた つばさ
const OW = M6(['#3a2620', '#5a3c2c', '#80583c', '#a67c54', '#cca67a', '#f4deb4'], '#241614'), OWD = M6(['#2c1c1c', '#442c26', '#604434', '#7e5e46', '#a08060', '#d4b890'], '#1c1012'), CRE = M6(['#8a6c50', '#b8966c', '#e0c494', '#f6e2ba', '#fff6dc', '#ffffff'], '#4e3826'), NT = M6(['#22285a', '#323c80', '#4a58a8', '#6c7ccc', '#a0b0ec', '#e0e8ff'], '#161a40');
function owl(cv, S) {
  const dn = S.down, by = -S.breath * 1 + S.wind * 2 - S.hit * 2 + S.hurt * 2 + dn * 10, lx = S.hurt * 2.4, U = (x, y) => [x + lx, y + by], a = -0.24 - S.flap * 0.3 - S.wind * 0.3 + S.hit * 0.25 + dn * 0.9;
  // お
  for (const x of [-4.6, 4.6, 0]) { cv.part({ ol: 'line' }); cv.stroke([U(x * 0.6, -14), U(x * 1.3, -2)], [4, 2.6], x ? OWD : OW); cv.crease([U(x * 1.05 - 3, -6), U(x * 1.1 + 3, -6)], 0.5, 0.3, { parts: [cv.cur] }); }
  for (const d of [-1, 1]) wing(cv, U(d * 10, -34), a, 34, d, { m: OWD, m2: OW, m3: OW, tip: NT, n: 7, sweep: 1.35, bias: d > 0 ? -0.06 : 0.02 });
  // 足
  for (const d of [-1, 1]) { const p = U(d * 6.4, -7); cv.part({ ol: 'line' }); cv.stroke([U(d * 6, -13), p], [2.8, 1.8], CRE); for (const k of [-2.8, 0, 2.8]) lock(cv, p, [p[0] + k * 0.7, p[1] + 2], [p[0] + k * 1.1, p[1] + 5], 1.5, M6(['#a45a14', '#d08424', '#f0ae40', '#ffd070', '#fff0b0', '#fff'], '#5e300c'), { ol: 'line', tip: 0.25 }); }
  const id = cv.part({ ol: 'line' }), c = U(-1, -26); cv.poly(shape(mirror([[0, -46], [10, -44], [14.4, -34], [15, -24], [11, -13], [4, -8.6], [0, -8]]).map((p) => U(...p)), 4), OW, { n: 'sphere', sph: [c[0], c[1], 17, 22] });
  const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(mirror([[0, -37], [8, -36], [10.4, -25], [7, -14], [0, -11]]).map((p) => U(...p)), 4), CRE, { n: 'sphere', cx: 0.8 }); for (const [x, y] of [[-5, -20], [0, -19], [5, -20], [-2.6, -16], [2.6, -16], [-6.4, -24.4], [6.4, -24.4]]) { cv.part({ ol: 'none', clip: b, cast: false }); cv.poly([U(x - 1.5, y - 1), U(x + 1.5, y - 1), U(x, y + 1.6)], OW, { n: [0, 0] }); }
  // 頭
  const H = at(...U(0, -48), S.sway * 0.05 + S.hurt * 0.12 + dn * 0.16, 1);
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.2 - S.hurt * 3; lock(cv, H([d * 8, -8]), H([d * 12, -13]), H([d * 17, -17 - e]), 4.4, OWD, { ol: 'line', tip: 0.14, root: false }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(shape(H.all(mirror([[0, -13], [9, -12], [15.4, -5], [15.4, 4], [10, 10], [0, 12]])), 4), OW, { n: 'sphere', sph: [hc[0], hc[1], 18, 14] });
  for (const d of [-1, 1]) { cv.part({ ol: 'soft', clip: h, cast: false }); cv.ell(...H([d * 6.6, 0]), 8, 8.4, CRE, { bulge: 0.5 }); const i = cv.cur; for (let k = 0; k < 9; k++) { const q = k / 9 * 6.28; cv.crease(H.all([[d * 6.6 + Math.cos(q) * 6.4, Math.sin(q) * 6.6], [d * 6.6 + Math.cos(q) * 7.8, Math.sin(q) * 8]]), 0.3, -0.26, { parts: [i] }); } }
  for (const d of [-1, 1]) { const p = H([d * 6.4, 0]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 3, d); else eye(cv, p[0], p[1], 9, 9.6, { side: d, iris: ['#c87a14', '#ffbe34', '#fff29a'], lid: 0.36, tilt: -0.1, pr: 0.5, ir: 0.94, shut: S.shut, look: [0, 0.1], bold: true }); }
  // 丸めがね
  for (const d of [-1, 1]) { const p = H([d * 6.4, 0]); cv.part({ ol: 'soft', cast: true }); cv.stroke(arc(p[0], p[1], 7, 7, 0, 360, 26), 0.72, gold); } cv.part({ ol: 'soft' }); cv.stroke(H.all([[-0.8, -1.2], [0.8, -1.2]]), 0.7, gold);
  { const w = S.sway * 1.2; cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([...H.all([[13.4, 1]]), [H([15, 8])[0] + w, H([15, 8])[1]], [H([14, 14])[0] + w, H([14, 14])[1]]], 4), 0.42, gold); cv.part({ ol: 'line', cast: false }); cv.poly(starPts(H([14, 16])[0] + w, H([14, 16])[1], 2.8, 0.48), gold, { n: 'bevel', bw: 1 }); }
  cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.6, 2.6], [0, 1], [2.6, 2.6], [1.4, 6], [0, 8.6 + S.open], [-1.4, 6]]), 3), M6(['#a45a14', '#d08424', '#f0ae40', '#ffd070', '#fff0b0', '#fff'], '#5e300c'), { n: 'sphere' });
  for (const d of [-1, 1]) { cv.part({ ol: 'soft' }); cv.poly(shape(H.all([[d * 1, -6], [d * 7, -9], [d * 14, -8.4], [d * 8, -6.2]]), 3), OWD, { n: 'sphere' }); }
  // むねの 三日月
  { const p = U(0, -31); cv.part({ ol: 'line' }); cv.poly([...arc(p[0], p[1], 4.6, 4.6, 40, 320, 14), ...arc(p[0] + 2.4, p[1], 3.8, 3.8, 300, 60, 12)], NT, { n: [-0.2, -0.3] }); }
}
const moonFx = (g, S) => { for (const [x, y, p] of [[-34, -52, 0], [32, -56, 0.5], [38, -14, 0.25]]) g.star(x, y, 2.2 * (0.3 + 0.8 * Math.sin(((S.t + p) % 1) * Math.PI)), '#ffeeb0'); };

// ───── ひとくい箱: くいしんぼうの たびの 長持。ふたが 大きな 口、金具の 小さな 足、星の じょうまえ
const PLUM = M6(['#420a16', '#6c121e', '#9c2028', '#c43832', '#ea7460', '#ffd0bc'], '#280610'), PLUM2 = M6(['#50101a', '#801a24', '#b22a2e', '#d84a3e', '#f68c74', '#ffe0cc'], '#300812'), TOOTH = M6(['#8c7a68', '#bcaa8c', '#e4d6b4', '#f8f0d8', '#ffffff', '#ffffff'], '#3e2c30');
function box(cv, S) {
  const dn = S.down, op = dn ? 0.2 : 1 + S.breath * 0.12 + S.open * 0.75 - S.wind * 0.75, by = S.wind * 2.2 - S.hit * 3 + S.hurt * 1 + dn * 3, lx = S.hurt * 2.4, gap = 15 * op, t = -S.hit * 0.06 + S.hurt * 0.09 + S.sway * 0.012;
  const D = (x, y) => [x + lx, y + by], T = at(lx, -29 + by - gap, t, 1); // T … ふたの ふち
  // 足（金具の つめ）
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([[d * 34 + lx, -7], [d * 37 + lx, -2.6], [d * 33 + lx, 0], [d * 24 + lx, 0], [d * 22 + lx, -4], [d * 25 + lx, -8]], 3), gold, { n: 'sphere' }); for (const k of [26.6, 30.8]) cv.crease([[d * k + lx, -4], [d * k + lx, -0.4]], 0.5, -0.45, { parts: [cv.cur] }); }
  // 口の おく
  cv.part({ ol: 'line' }); cv.poly([...T.all([[-33, -3], [33, -3], [33, 3]]), D(33, -24), D(-33, -24), ...T.all([[-33, 3]])], mouthIn, { n: [0.1, 0.35] });
  // 目（くらやみの 中で 光る）
  for (const d of [-1, 1]) { const p = [lx + d * 14, -29 + by - gap * 0.5 - 1]; if (op < 0.5 && !S.hurt) { if (dn) continue; } if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 3.6, d, '#ffd23a', 4); else if (S.shut) ink(cv, curve([[p[0] - 4.4, p[1]], [p[0], p[1] + 2], [p[0] + 4.4, p[1]]], 5), '#ffd23a', 3); else eye(cv, p[0], p[1], 10, Math.min(10, gap * 0.66), { side: d, iris: ['#d8801a', '#ffc42e', '#fff29c'], white: null, lid: 0.16, tilt: 0.2, pupil: 'slit', pr: 0.5, look: [-d * 0.3, 0.1], rim: '#1e0814' }); }
  // した
  { const w = S.sway * 2.6, P = [[2 + lx, -26 + by], [6 + lx, -22 + by - S.hit * 4], [11 + lx + w * 0.4, -14 + by - S.hit * 2], [10 + lx + w, -5 + by - S.hit * 5]]; cv.part({ ol: 'line' }); const Q = curve(P, 6), n = Q.length - 1; cv.stroke(Q, Q.map((_, i) => 6.6 + 1.6 * Math.sin(Math.PI * i / n) - (i / n) * 1.6), tongue); }
  // 下の 箱
  const id = cv.part({ ol: 'line' }); cv.poly(shape([D(-37, -25), D(-20, -23.4), D(0, -23), D(20, -23.4), D(37, -25), D(35, -5), D(31, -3.6), D(-31, -3.6), D(-35, -5)], 2), PLUM, { n: 'sphere', cx: 0.7, cy: 0.6 }); for (const x of [-22, -11, 11, 22]) cv.crease([D(x, -22), D(x * 0.96, -5)], 0.5, -0.32, { parts: [id] });
  cv.part({ ol: 'line' }); cv.stroke(curve([D(-37, -25), D(-20, -23.4), D(0, -23), D(20, -23.4), D(37, -25)], 4), 2.1, gold); cv.part({ ol: 'line' }); cv.stroke([D(-33.6, -5.4), D(33.6, -5.4)], 1.9, gold); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly([D(d * 37.4, -25), D(d * 30, -24.4), D(d * 28.6, -4), D(d * 35, -4)], gold, { n: 'bevel', bw: 1.6 }); for (const y of [-20, -10]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...D(d * 33, y), 1.2, 1.2, tone('bronze')); } }
  for (let i = 0; i < 7; i++) { const x = -28.5 + i * 9.5; if (i === 3 || i === 4) continue; cv.part({ ol: 'line', cast: false }); cv.poly(shape([D(x - 3.6, -24.6), D(x + 3.6, -24.6), D(x + 0.8, -33 - (i % 2) * 1.6), D(x - 0.6, -33 - (i % 2) * 1.6)], 2), TOOTH, { n: [-0.25, -0.35] }); }
  // したの 先（箱の まえに たれる）
  { const w = S.sway * 2.6, a = [6 + lx, -25 + by], b = [11.4 + lx + w * 0.4, -16 + by - S.hit * 3], c = [10 + lx + w, -5 + by - S.hit * 6]; cv.part({ ol: 'line', cast: true }); const Q = curve([[3 + lx, -28 + by], a, b, c], 6), n = Q.length - 1; cv.stroke(Q, Q.map((_, i) => 5.4 + 1.8 * Math.sin(Math.PI * i / n)), tongue); cv.crease(Q.slice(2, -3), 0.6, -0.34, { parts: [cv.cur] }); cv.glaze(c[0] - 2.4, c[1] - 1, 1.6, 2.4, '#ffffff', 0.7, { parts: [cv.cur] }); }
  // うえの 歯
  for (let i = 0; i < 7; i++) { const x = -28.5 + i * 9.5; cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[x - 4, -1], [x + 4, -1], [x + 0.7, 8 + (i % 2 ? 0 : 2)], [x - 0.7, 8 + (i % 2 ? 0 : 2)]]), 2), TOOTH, { n: [-0.25, -0.35] }); }
  // ふた（まるい）
  const L = cv.part({ ol: 'line' }), lc = T([-4, -6]); cv.poly(shape(T.all([[-37.4, 1], [-37, -10], [-30, -19], [-16, -23.6], [0, -25], [16, -23.6], [30, -19], [37, -10], [37.4, 1], [0, 2]]), 4), PLUM2, { n: 'sphere', sph: [lc[0], lc[1], 42, 24] }); for (const y of [-8, -15]) cv.crease(curve(T.all([[-35, y + 2], [0, y - 1], [35, y + 2]]), 5), 0.5, -0.3, { parts: [L] });
  for (const x of [-24, 24]) { const i = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[x - 3.6, 1], [x * 0.98 - 3.4, -12], [x * 0.86 - 3, -21.6], [x * 0.86 + 3, -21.6], [x * 0.98 + 3.4, -12], [x + 3.6, 1]]), 3), gold, { n: 'sphere' }); for (const y of [-5, -14]) { cv.part({ ol: 'soft', clip: i, cast: false }); cv.ell(...T([x * (y < -10 ? 0.95 : 1), y]), 1.3, 1.3, tone('bronze')); } }
  cv.part({ ol: 'line' }); cv.stroke(curve(T.all([[-37.4, 0], [0, 1], [37.4, 0]]), 5), 2.2, gold);
  // 耳の ような 角金具・星の じょうまえ
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.6; lock(cv, T([d * 31, -17]), T([d * 38, -22 - e]), T([d * 40, -29 - e]), 4, gold, { ol: 'line', tip: 0.2, root: false }); }
  { const p = T([0, -3]); cv.part({ ol: 'line' }); cv.poly(shape([[p[0] - 7.4, p[1] - 6], [p[0] + 7.4, p[1] - 6], [p[0] + 7, p[1] + 5], [p[0], p[1] + 9], [p[0] - 7, p[1] + 5]], 3), gold, { n: 'bevel', bw: 2 }); cv.part({ ol: 'line', cast: false }); cv.poly(starPts(p[0], p[1] + 0.4, 5.2, 0.5), gem6('#3ac8d8'), { n: 'bevel', bw: 1.8 }); }
}
export const MISC = {
  yggdra_child: { size: [58, 60], u: 2, pad: [2, 1], kind: 'cast', paint: yggdra, over: leafFx },
  night_owl: { size: [42, 34], u: 2, pad: [8, 6], kind: 'cast', paint: owl, over: moonFx },
  hitokui_box: { size: [40, 38], u: 2, pad: [4, 6], kind: 'bite', paint: box },
};
void mix; void claw;
