// こまかい 魔物（人の 形・よろい・ゴーレム・からくり）その2: からくり・雪山・黒曜石
import { gem6, mirror, arc, lock, fang, brow, blush, mouthIn, tongue } from './mon-fine-kit.js';
import { gear } from './mon-fine-mech.js';
import { human, eyeOf } from './mon-fine-rig2.js';
import { M6, shape, curve, at, ink, dot, starPts, tufted, mix, TAU, gold, silver, bronze, iron, wood, DARK, body, scaled, scaledFx, box, slab, lump, ball, limb, rivet, crack, sheen, WHITE, lamps, folds, blade, all, swing3, facet, seam, sparks, fist } from './mon-fine-d2-kit.js';

const BR = M6(['#4c3012', '#7c541e', '#ac7e32', '#cda04c', '#ecca7e', '#fff4cc'], '#2a1a0a'), BRD = M6(['#382208', '#5c3e14', '#866022', '#a87e34', '#c8a052', '#ecd090'], '#20140a'), GM = M6(['#1c1e28', '#343846', '#535868', '#767b8d', '#a2a8ba', '#e4e8f4'], '#10111a'), GMD = M6(['#12141c', '#20232e', '#343844', '#4c515f', '#6c7282', '#a4aaba'], '#0a0b10'), CYAN = ['#1c8ab4', '#74e8ff', '#ffffff'];
// ───── からくりの守り手: たるの ような 真ちゅうの 体、おなかに 歯車、あたまの ねじまき、ひとつ目の レンズ
function clockGuard(cv, S) {
  const U = body(S, { dn: 15, y1: 28 }), t = S.idle || S.shut ? S.t : 0.5, H = at(...U(0, -88), S.sway * 0.05 + S.hurt * 0.1 + S.wind * -0.08, 1);
  // ねじまき（まわる）
  { const a = t * TAU, k = 0.45 + 0.55 * Math.abs(Math.cos(a)); limb(cv, H.all([[0, -11], [0, -17]]), 2, GM); for (const d of [-1, 1]) { const p = H([d * 7.4 * k, -19]); ball(cv, p, 7 * k + 0.6, 5.6, BR, { rot: d * 0.12 }); ball(cv, p, 3.6 * k + 0.2, 2.6, BRD, { ol: 'soft', cast: false, bulge: 0.4 }); } ball(cv, H([0, -15.4]), 2.6, 2.8, gem6('#e8443a')); }
  for (const d of [-1, 1]) { const f = [d * 9.4 + (d < 0 ? -S.hit * 3 : S.hit * 1), -10]; const l = limb(cv, [U(d * 9.4, -32), f], [5.4, 5], GM); for (const y of [-17, -13]) crack(cv, l, [[d * 9.4 - 6, y], [d * 9.4 + 6, y]], 0.4, 0.4); sheen(cv, l, [[f[0] - 2, -24], [f[0] - 2, -12]], WHITE, 0.6); ball(cv, [mix(f[0], d * 9.4, 0.7), -23 + U.by * 0.5], 5.8, 4, BR); rivet(cv, [mix(f[0], d * 9.4, 0.7), -23 + U.by * 0.5], 1.4, GM); const b = slab(cv, [[f[0] - 8.6, 0], [f[0] - 8.4, -7], [f[0] - 4, -11], [f[0] + 4, -11], [f[0] + 8.4, -7], [f[0] + 8.6, 0]], BR, { r: 2.2, bw: 3 }); crack(cv, b, [[f[0] - 8.6, -3.4], [f[0] + 8.6, -3.4]], 0.5); }
  // 右手: とげの ある 歯車の つち
  const right = () => { const [ex, ey, hx, hy] = swing3(S, [29, -60, 31, -48], [34, -76, 36, -94], [29, -58, 14, -44]), s = U(20, -67), e = U(ex, ey), h = U(hx, hy + S.down * 8); limb(cv, [s, e], [5.4, 4.8], GM); limb(cv, [e, h], [4.6, 4], GM); ball(cv, e, 4.6, 4.6, BR); rivet(cv, e, 1.5, GM); const r = 7.6 + Math.max(0, S.swing) * 1.6; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * TAU / 8 + S.swing * 0.6, q = (k, w) => [h[0] + Math.cos(a + w) * k, h[1] + Math.sin(a + w) * k]; cv.part({ ol: 'line', cast: false }); cv.poly([q(r * 0.86, -0.26), q(r * 1.42, 0), q(r * 0.86, 0.26)], GMD, { n: 'bevel', bw: 1 }); } ball(cv, h, r, r, GM); ball(cv, h, r * 0.56, r * 0.56, BR, { ol: 'soft', cast: false }); ball(cv, h, r * 0.28, r * 0.28, gem6('#e8443a'), { cast: false }); };
  if (S.swing <= 0) right();
  // どう
  const b = lump(cv, all(U, mirror([[0, -76], [14, -75.6], [20, -72], [21.4, -54], [20.6, -36], [16, -29.6], [0, -28.4]])), BR, { k: 3, sph: [...U(-1, -52), 25, 27] });
  sheen(cv, b, all(U, [[-14.6, -73], [-15.6, -54], [-14.4, -33]]), M6(['#e2bc6a', '#ecc87c', '#f6dc9c', '#fff0c4', '#fffbe6', '#fff']), 2);
  for (const y of [-68, -36.4]) { const i = cv.part({ ol: 'soft', clip: b, cast: false }); cv.stroke(curve(all(U, [[-23, y - 0.6], [0, y + 1.4], [23, y - 0.6]]), 5), 2.1, GMD); void i; for (const x of [-17.4, -10.6, -3.6, 3.6, 10.6, 17.4]) rivet(cv, U(x, y + 1.3 - Math.abs(x) * 0.07), 1, gold); }
  { const p = U(0, -52), r = 9.6; ball(cv, p, 14.4, 13.4, BRD, { cast: false, bulge: -0.4, ol: 'soft' }); gear(cv, p[0] + 9.4, p[1] - 7.4, 4, 9, -t * TAU / 9 * 2, bronze, { hubM: GM }); gear(cv, p[0] - 8.6, p[1] + 8.4, 3.4, 8, -t * TAU / 8 * 2 + 0.2, gold, { hubM: GM }); gear(cv, p[0], p[1], r, 12, t * TAU / 12 * 2, GM, { in: iron, hubM: gold }); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + t * TAU / 6; dot(cv, p[0] + Math.cos(a) * 4.2, p[1] + Math.sin(a) * 4.2, 1, 1, '#343846'); } }
  if (S.swing > 0) right();
  // 左手: だえんの たて
  { const s = U(-20, -67), h = U(-30 + S.hit * 3, -47 + S.down * 7); limb(cv, [s, [mix(s[0], h[0], 0.6) - 3, mix(s[1], h[1], 0.5)], h], [5.4, 4.8, 4], GM); const p = [h[0] - 1.4, h[1]], T = at(p[0], p[1], 0.04); const q = lump(cv, T.all(mirror([[0, -15.6], [6.4, -12.6], [9.8, 0], [6.4, 12.6], [0, 15.6]])), BR); void q; const i = lump(cv, T.all(mirror([[0, -12.6], [4.8, -10.2], [7.4, 0], [4.8, 10.2], [0, 12.6]])), GM, { ol: 'soft', cast: false }); sheen(cv, i, T.all([[-3.6, -9], [-5, -1], [-4, 6]]), WHITE, 0.9); for (const [x, y] of [[0, -14], [0, 14], [-8.4, 0], [8.4, 0]]) rivet(cv, T([x, y]), 0.8, GM); cv.part({ ol: 'line' }); cv.poly(starPts(p[0], p[1], 5, 0.48), gold, { n: 'bevel', bw: 1.5 }); }
  for (const d of [-1, 1]) { const p = U(d * 20.4, -69); ball(cv, p, 6, 5.6, GM); rivet(cv, p, 1.7, BR); }
  // 頭: まるい かね の ような 頭
  slab(cv, all(U, box(-7, -78, 7, -73.6)), GMD, { r: 1, bw: 1.2 });
  const hc = H([-1, -1]), h = lump(cv, H.all(mirror([[0, -13.4], [8, -11.4], [13, -4.4], [13.4, 3.4], [9.4, 10.4], [3, 13], [0, 13.2]])), BR, { sph: [hc[0], hc[1], 15.6, 15] });
  sheen(cv, h, H.all([[-9.6, -4], [-6.6, -8.6], [-1.6, -10.8]]), WHITE, 1.6);
  cv.part({ ol: 'line', clip: h, cast: false }); cv.stroke(curve(H.all([[-15, 1.8], [0, 4], [15, 1.8]]), 5), 2.6, GMD); for (const x of [-10.4, 10.4]) rivet(cv, H([x, 2.8]), 0.9);
  { const p = H([0, 0.6]); ball(cv, p, 6.4, 6.4, GM); ball(cv, p, 4.8, 4.8, DARK, { ol: 'soft', cast: false }); if (S.hurt || S.shut) lamps(cv, S, [[p[0], p[1], 1]], { rx: 3.8, ry: 3.6, cols: CYAN }); else { dot(cv, p[0], p[1], 4.2 + S.hit * 0.3, 4.2 + S.hit * 0.3, '#1c8ab4'); dot(cv, p[0], p[1] + 0.4, 3.3, 3.2, '#4cd0f4'); dot(cv, p[0] + 0.6, p[1] + 1.4, 1.8, 1.4, '#b0f6ff'); dot(cv, p[0] - 1.4, p[1] - 1.4, 1.3, 1.3, '#ffffff'); } }
  for (const x of [-3.6, 0, 3.6]) crack(cv, h, H.all([[x, 8.6], [x * 0.9, 11.2]]), 0.5);
  for (const d of [-1, 1]) { ball(cv, H([d * 13.4, 1]), 2.4, 3.6, GM); }
}

// ───── ときの守り手: とんがり屋根の かぶと（時計塔の 形）、むねの 時計、青い マント。時計の はりの 剣
const SL = M6(['#2e303d', '#4e5162', '#747889', '#969bac', '#bdc3d2', '#f4f6fc'], '#1e2030', [-0.36, -0.02, 0.34, 0.66, 0.9]), SLD = M6(['#22242f', '#3a3d4b', '#5a5e6e', '#7b8092', '#a0a6b8', '#d8deea'], '#14151e'), AZ = M6(['#1a2c5e', '#2a448a', '#4468b8', '#6388d4', '#92b2ee', '#d4e4ff'], '#101c40'), DIAL = M6(['#7c8498', '#aab2c6', '#d0d8e8', '#eaf0fa', '#ffffff', '#ffffff'], '#363c4e');
function chrono(cv, S) {
  const U = body(S, { dn: 16, y1: 34 }), t = S.idle || S.shut ? S.t : 0.5, w = S.sway * 2.2;
  // マント（がめんの 右へ 広がる）
  { const id = lump(cv, [U(-20, -97), U(18, -98), U(26, -86), U(31 + w * 0.4, -52), [36 + w, -18], [28 + w, -20.6], [20 + w, -15], [10 + w * 0.6, -18.6], [2 + w * 0.5, -14.6], [-8 + w * 0.3, -18.4], [-16 + w * 0.3, -14.6], [-22 + w * 0.3, -19], U(-20, -50)], AZ, { k: 3, cx: 0.9 }); folds(cv, id, [[U(20, -84), U(24, -50), [25 + w, -20]], [U(26, -70), U(30, -44), [32 + w, -20]], [U(-18, -60), U(-19, -36), [-18 + w * 0.3, -18]]], 0.8); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve([U(24, -92), U(29, -56), [34.6 + w, -19]], 6), 0.9, gold, { n: [-0.2, -0.2] }); }
  for (const d of [-1, 1]) { const x = d * 9.8 + (d < 0 ? -S.hit * 3 : S.hit * 2), k = [d * 10 + S.down * d * 5, -22 + U.by * 0.5]; limb(cv, [U(d * 9.4, -40), k], [7, 6], d < 0 ? SLD : SL); const l = limb(cv, [k, [x, -7]], [5.8, 5.2], d < 0 ? GM : SLD); sheen(cv, l, [[x - 2.6, -17], [x - 2.4, -8]], WHITE, 0.6); slab(cv, [[k[0] - 5, k[1] - 3], [k[0], k[1] - 5.4], [k[0] + 5, k[1] - 3], [k[0] + 3.4, k[1] + 3], [k[0], k[1] + 5.4], [k[0] - 3.4, k[1] + 3]], SL, { r: 0.8, bw: 1.6 }); rivet(cv, k, 1.3); const b = slab(cv, [[x - 8.4, 0], [x - 7.6, -5.4], [x - 3, -8.6], [x + 5, -8.6], [x + 7.6, -5], [x + 8, 0]], SLD, { r: 1.8, bw: 2.4 }); crack(cv, b, [[x - 8, -2.8], [x + 8, -2.8]], 0.4); }
  // 時計の はりの 剣（がめんの 左の うで）
  const sword = () => {
    const [ex, ey, hx, hy, r] = swing3(S, [-30, -70, -35, -61, 0.62], [-36, -84, -38, -96, 2.4], [-30, -76, -24, -66, -0.95]), s = U(-22, -88), e = U(ex, ey), h = U(hx, hy + S.down * 6), T = at(h[0], h[1], r);
    limb(cv, [s, e], [6, 5.4], SL); limb(cv, [e, h], [5.2, 4.4], SLD);
    slab(cv, T.all([[-2.4, 3], [2.4, 3], [3, 22], [8.4, 25], [4.4, 29], [3, 35], [0, 43], [-3, 35], [-4.4, 29], [-8.4, 25], [-3, 22]]), GMD, { r: 0.5, bw: 2, bs: 0.95 }); slab(cv, T.all([[0, 21], [5, 26], [0, 38], [-5, 26]]), gold, { r: 0.4, bw: 1.6, cast: false }); ball(cv, T([0, 13]), 3.6, 3.6, gold); ball(cv, T([0, 13]), 1.7, 1.7, gem6('#4ac8f0'), { cast: false, ol: 'soft' });
    limb(cv, T.all([[-5.4, 3.4], [5.4, 3.4]]), 1.5, gold); limb(cv, T.all([[0, 2], [0, -5]]), 1.4, AZ); ball(cv, T([0, -6.4]), 1.9, 1.9, gold); ball(cv, h, 4.8, 4.6, SL); for (const q of [-1.4, 0.8]) cv.crease([[h[0] - 3.4, h[1] + q], [h[0] + 3, h[1] + q]], 0.36, -0.4, { parts: [cv.cur] }); ball(cv, e, 4.4, 4.4, gold); rivet(cv, e, 1.6, SLD);
  };
  if (S.swing <= 0) sword();
  // こしの いた・どう（たての 長い いた）
  { const i = slab(cv, all(U, [[-17, -44], [17, -44], [18, -31], [6, -34], [0, -28], [-6, -34], [-18, -31]]), SLD, { r: 0.8, bw: 2 }); for (const x of [-10, 0, 10]) crack(cv, i, all(U, [[x, -40], [x * 1.05, -32]]), 0.5); }
  const b = slab(cv, all(U, [[-19, -94], [19, -94], [21, -88], [16.4, -48], [14, -37], [-14, -37], [-16.4, -48], [-21, -88]]), SL, { r: 2, bw: 4.2 }); sheen(cv, b, all(U, [[-14.4, -90], [-13, -70], [-11, -42]]), WHITE, 1.3);
  { const f = all(U, [[-15.6, -90], [15.6, -90], [12, -41], [-12, -41]]); cv.crease([...f, f[0]], 0.5, -0.4, { parts: [b] }); for (const [x, y] of [[-13.4, -86.6], [13.4, -86.6], [-10.2, -44], [10.2, -44]]) rivet(cv, U(x, y), 1.1); crack(cv, b, all(U, [[-10, -50.6], [0, -48], [10, -50.6]]), 0.6); cv.part({ ol: 'soft', cast: false }); cv.poly(starPts(...U(0, -43.8), 2.6, 0.48), gold, { n: [-0.2, -0.4] }); }
  { const q = U(0, -67), r = 12.6; ball(cv, q, r + 2, r + 2, SLD); ball(cv, q, r + 0.6, r + 0.6, gold, { ol: 'soft', cast: false }); const f = ball(cv, q, r - 1.4, r - 1.4, DIAL, { bulge: 0.4, cast: false }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = i % 3 === 0; ink(cv, [[q[0] + Math.cos(a) * 8.6, q[1] + Math.sin(a) * 8.6], [q[0] + Math.cos(a) * 10.2, q[1] + Math.sin(a) * 10.2]], k ? '#22242f' : '#5a5e6e', k ? 3 : 2); } const hnd = (a, L, z) => { cv.part({ ol: 'soft', cast: true }); cv.stroke([q, [q[0] + Math.sin(a) * L, q[1] - Math.cos(a) * L]], [z, z * 0.5], GMD, { n: [-0.2, -0.2] }); }; hnd(0, 8.6, 1); hnd(2.05, 7.6, 0.8); { const a = t * TAU; ink(cv, [q, [q[0] + Math.sin(a) * 8.4, q[1] - Math.cos(a) * 8.4]], '#3a7ce0', 1); } rivet(cv, q, 1.5); sheen(cv, f, arc(q[0], q[1], 9.2, 9.2, 200, 260, 8), WHITE, 0.8); }
  if (S.swing > 0) sword();
  // えり・かたの 歯車
  slab(cv, all(U, [[-15, -99], [15, -99], [18, -93], [0, -89.6], [-18, -93]]), AZ, { r: 1.4, bw: 2 }); for (const d of [-1, 1]) { const p = U(d * 23, -92); gear(cv, p[0], p[1], 7.6, 9, d * t * TAU / 9 * 2, gold, { hubM: SLD, cast: true }); }
  // 頭: 時計塔の かぶと
  const H = at(...U(0, -98 + S.hit * 1.2 + S.down * 5), S.hurt * 0.08 + S.sway * 0.012, 1); slab(cv, H.all([[-1.1, -31], [0, -46], [1.1, -31]]), gold, { r: 0.2, bw: 0.8 }); ball(cv, H([0, -33.4]), 2, 1.6, gold);
  const h = slab(cv, H.all([[-10.8, 3], [-11.4, -16], [-9.6, -26], [0, -34], [9.6, -26], [11.4, -16], [10.8, 3]]), SL, { r: [1.6, 1, 2, 1.4, 2, 1, 1.6], bw: 3.2 }); crack(cv, h, H.all([[0, -33], [0, -17]]), 0.6); for (const d of [-1, 1]) crack(cv, h, H.all([[d * 5, -28], [d * 6, -17]]), 0.4, 0.36); sheen(cv, h, H.all([[-6.8, -25], [-8, -18]]), WHITE, 1);
  slab(cv, H.all([[-10.6, -15.4], [10.6, -15.4], [10.4, -8.4], [-10.4, -8.4]]), DARK, { r: 0.8, bw: 0.8, cast: false }); lamps(cv, S, [[...H([-4.6, -11.8]), -1], [...H([4.6, -11.8]), 1]], { rx: 2.5, ry: 2.1, cols: CYAN }); limb(cv, H.all([[-11.6, -16], [11.6, -16]]), 1, gold); for (const x of [-6, -2, 2, 6]) crack(cv, h, H.all([[x, -5.4], [x, 0]]), 0.6, 0.6); rivet(cv, H([-9, 0]), 0.8); rivet(cv, H([9, 0]), 0.8);
}

// ───── 転がり歯車: ふとい まゆ毛の 顔が ある 大きな 歯車。ごろごろ ころがる
const YB = M6(['#5a3a0e', '#906018', '#bc8428', '#d8a03c', '#f2c86a', '#fff0b4'], '#321e08'), YBD = M6(['#38240c', '#5a3c14', '#7c5820', '#9a7030', '#bc9046', '#e4c07c'], '#201408');
function cog(cv, S) {
  const y = -52 + S.wind * 1.4 + S.down * 2 - S.hit * 1, x = S.wind * 3.4 - S.hit * 5 + S.hurt * 4, r0 = S.sway * 0.07 + S.wind * 0.3 - S.hit * 0.62 + S.hurt * 0.24 + S.down * 0.42, T = at(x, y, r0), F = at(x, y, S.sway * 0.05 + S.wind * 0.12 - S.hit * 0.16 + S.hurt * 0.14 + S.down * 0.4);
  // した の 小石
  if (!S.down) { ball(cv, [S.sway * 2, -4], 3.8, 3.6, M6(['#6a5a48', '#988468', '#c4b092', '#e0d0b4', '#f6ecd8', '#fff'], '#3a2e24')); crack(cv, cv.cur, [[S.sway * 2 - 1, -5], [S.sway * 2 + 1.4, -3]], 0.4); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, Q = at(...T([Math.cos(a) * 38, Math.sin(a) * 38]), a + r0); const k = slab(cv, Q.all([[-5, -8.4], [9.4, -6.2], [9.4, 6.2], [-5, 8.4]]), i % 2 ? YB : YBD, { r: 1.4, bw: 2.4 }); crack(cv, k, Q.all([[5.4, -6.4], [5.4, 6.4]]), 0.4, 0.4); }
  ball(cv, [x, y], 38, 38, YBD); const b = ball(cv, [x, y], 35, 35, YB, { ol: 'soft', cast: false, bulge: 0.5 });
  sheen(cv, b, arc(x, y, 31, 31, 196, 262, 14), WHITE, 1.7); sheen(cv, b, arc(x, y, 31, 31, 268, 280, 5), WHITE, 1.1);
  ball(cv, [x, y], 27, 27, YBD, { ol: 'soft', cast: false, bulge: -0.5 }); ball(cv, [x, y], 25.6, 25.6, M6(['#a07c34', '#c8a04a', '#ecc870', '#f8dc92', '#fff0c0', '#fff'], '#5a4010'), { ol: 'soft', cast: false }); const f = ball(cv, [x, y], 23.4, 23.4, YB, { ol: 'soft', cast: false, bulge: 0.55 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.393, p = T([Math.cos(a) * 31, Math.sin(a) * 31]); rivet(cv, p, i % 2 ? 2.6 : 1.6, GM); if (i % 2) { const c = Math.cos(a) * 1.4, n = Math.sin(a) * 1.4; ink(cv, [[p[0] - c, p[1] - n], [p[0] + c, p[1] + n]], '#1c1e28', 2); } }
  for (const [a, b2, c] of [[[-20, 27.4], [-17, 24.6], [-18.6, 22]], [[27, 18], [23.4, 16.4]]].map((l) => [l[0], l[1], l[2] || l[1]])) crack(cv, b, T.all([a, b2, c]), 0.45);
  // 顔
  for (const d of [-1, 1]) { const p = F([d * 9, -4.6]); if (!S.hurt && !S.shut) { ball(cv, p, 6.8, 7, M6(['#9a94a8', '#c8c4d4', '#eceaf2', '#ffffff', '#ffffff', '#ffffff'], '#3a2410'), { cast: false }); dot(cv, p[0] - d * 0.6 - S.hit * 1, p[1] + 1, 3.6, 4, '#22161a'); dot(cv, p[0] - d * 0.6 - S.hit * 1, p[1] + 3, 2.2, 1.4, '#7a4a20'); dot(cv, p[0] - 2, p[1] - 0.8, 1.4, 1.5, '#ffffff'); } else eyeOf(cv, S, p, 11, 9, d, { rim: '#22161a' }); }
  const bw = M6(['#120a0c', '#1e1214', '#2e1e1e', '#40302c', '#5a463e', '#8a7264']), lift = S.wind * 1.8 + S.hit * 2 - S.breath * 0.4; for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: true }); cv.poly(shape(F.all([[d * 2.4, -13.6 + lift], [d * 9, -16 + lift * 0.3], [d * 16.6, -14.4 - lift * 0.3], [d * 17.4, -11.4], [d * 9, -12 + lift * 0.4], [d * 2.6, -10.6 + lift]]), 3), bw, { n: 'sphere' }); }
  blush(cv, ...F([-16.6, 5]), 3.6, 2.2, '#f0603a', 0.42); blush(cv, ...F([16.6, 5]), 3.6, 2.2, '#f0603a', 0.42); crack(cv, f, curve(F.all([[-2, 1.4], [0, 3], [2, 1.4]]), 4), 0.6, 0.5);
  { const o = S.open * 4, m = lump(cv, F.all([[-10, 6.6], [0, 8], [10, 6.6], [8.4, 12 + o], [0, 14.4 + o * 1.2], [-8.4, 12 + o]]), mouthIn, { cast: false, k: 3 }); if (o > 1) { cv.part({ ol: 'none', clip: m, cast: false }); cv.ell(...F([0, 14 + o]), 5.4, 3, tongue); } for (const [a, c, h] of [[-7.6, 2, 3.4], [-3.2, 2, 4], [2.2, 2.4, 4], [7, 1.7, 3.2]]) { cv.part({ ol: 'soft', clip: m, cast: false }); cv.poly(F.all([[a - c, 5.4], [a + c, 5.4], [a + c * 0.86, 7.6 + h * 0.6], [a - c * 0.86, 7.6 + h * 0.6]]), M6(['#b8a888', '#dccfae', '#f6eed6', '#ffffff', '#ffffff', '#ffffff'], '#6a5438'), { n: [-0.2, -0.3] }); } }
}
const roll = (g, S) => { if (S.hit) for (const [x, y, r] of [[40, -8, 5], [47, -14, 3.4], [34, -4, 4]]) g.ell(x, y, r, r * 0.8, '#e8dcc4', 0.7 * S.hit, true); if (S.wind) for (const y of [-70, -52, -34]) g.line([[42, y], [50, y - 2]], '#fff4d0', 0.8, 2); };

// ───── いたずらゴブリン: 石を なげる みどりの こども。大きな 耳と だんごばな、きば 1本、つぎはぎの 服
const GRN = M6(['#1f4a22', '#347030', '#549a3e', '#74bc50', '#a6dc78', '#e4ffc0'], '#123016'), GRND = M6(['#183a1c', '#285a28', '#407e34', '#5a9c44', '#84c062', '#c4eca0'], '#0e2612'), TUN = M6(['#3a2010', '#5e3618', '#844e26', '#a4683a', '#c88c5a', '#f0c49a'], '#22120a'), TUND = M6(['#24140a', '#3c2210', '#58341a', '#724828', '#94643e', '#c4946a'], '#160c06'), ROCK = M6(['#4a4a54', '#70707c', '#9a9aa6', '#bcbcc8', '#e0e0e8', '#ffffff'], '#26262e');
function goblin(cv, S) {
  const U = body(S, { dn: 11, y0: 3, y1: 20 }), H = at(...U(0, -49 + S.down * 3), S.sway * 0.04 + S.hurt * 0.12 - S.wind * 0.1 + S.hit * 0.08 + S.down * 0.14, 1);
  for (const d of [-1, 1]) { const f = [d * 6.4 + (d < 0 ? -S.hit * 4 : S.hit * 1.4), -2.6]; limb(cv, [U(d * 5.4, -16), f], [4.6, 4], GRND); const b = lump(cv, [[f[0] - 6, 0], [f[0] - 5.6, -3.4], [f[0] - 1.6, -5.4], [f[0] + 3.4, -5], [f[0] + 5, -2], [f[0] + 5, 0]], GRN); for (const k of [-3.4, -0.6]) crack(cv, b, [[f[0] + k, -2.4], [f[0] + k - 0.3, 0]], 0.36, 0.5); limb(cv, [[f[0] - 3.6, -7], [f[0] + 3.6, -7]], 1.1, M6(['#8a7a5c', '#b4a27e', '#dccba6', '#f2e6c8', '#fff8e6', '#fff'], '#4c4030')); }
  // 右手: 石（なげる）
  const right = () => { const [ex, ey, hx, hy] = swing3(S, [15, -30, 16, -33], [18, -38, 15, -58], [15, -31, -4, -27]), s = U(9.4, -33), e = U(ex, ey), h = U(hx, hy + S.down * 5), T = at(h[0], h[1], S.swing * -0.6); const p = T([4.4, -5.6]); const r = slab(cv, [[-8.4, -2], [-5, -7.4], [2, -9], [7.6, -5.4], [9, 1.4], [5, 7.4], [-2.4, 8.6], [-7.6, 4]].map(([x, y]) => [p[0] + x, p[1] + y]), ROCK, { r: 2, bw: 3.4 }); crack(cv, r, [[p[0] - 1, p[1] - 6], [p[0] + 1.4, p[1] - 2.4], [p[0] - 0.4, p[1] + 0.6]], 0.45); crack(cv, r, [[p[0] + 4, p[1] + 1], [p[0] + 6, p[1] + 3.4]], 0.4); limb(cv, [s, e, h], [3.8, 3.4, 3], GRN); ball(cv, h, 4.8, 4.4, GRN); for (const k of [-1.6, 0.4, 2.2]) limb(cv, [[h[0] - 1.4 + k * 1.2, h[1] - 1], [h[0] + k * 1.5, h[1] - 4.2]], 1.3, GRN, { cast: false }); };
  if (S.swing <= 0) right();
  // ふく（つぎはぎ・ひもの 帯）
  const b = lump(cv, all(U, mirror([[0, -38], [8.6, -37], [11.6, -30], [12.4, -20], [12, -11.6], [6, -13], [3, -10.4], [0, -12.6]])), TUN, { k: 3, sph: [...U(-1, -24), 15, 17] });
  cv.part({ ol: 'soft', clip: b, cast: false }); cv.poly(all(U, [[-14, -19], [14, -19], [14, -6], [-14, -6]]), TUND, { cy: 0.4 }); limb(cv, curve(all(U, [[-12, -20.4], [0, -18.6], [12, -20.4]]), 5), 1.5, M6(['#7a5c34', '#a07e4c', '#c8a670', '#e4c894', '#f8e6c0', '#fff'], '#40301a')); limb(cv, all(U, [[-3, -19], [-5 + S.sway, -13.6]]), 0.9, M6(['#7a5c34', '#a07e4c', '#c8a670', '#e4c894', '#f8e6c0', '#fff'], '#40301a'), { cast: false });
  { const p = U(5.6, -27), q = slab(cv, [[p[0] - 3.4, p[1] - 3], [p[0] + 3, p[1] - 3.4], [p[0] + 3.4, p[1] + 3], [p[0] - 3, p[1] + 3.2]], M6(['#5a6a2c', '#7a8c3c', '#a0b254', '#bccc74', '#dce8a4', '#fff'], '#343e18'), { r: 0.6, bw: 0.8, cast: false }); void q; for (const [x, y] of [[-3.4, -1.4], [-3.2, 1.4], [3.2, -1.4], [3.4, 1.2], [-1, -3.2], [1.4, 3.2]]) ink(cv, [[p[0] + x - 0.9, p[1] + y], [p[0] + x + 0.9, p[1] + y]], '#f4e8c8', 2); }
  for (const x of [-7, -2, 9]) crack(cv, b, all(U, [[x, -17], [x * 1.05, -12.6]]), 0.45, 0.4);
  // えり
  lump(cv, all(U, [[-9, -38], [0, -35.4], [9, -38], [6.4, -33], [0, -30.4], [-6.4, -33]]), TUND, { k: 3 }); ball(cv, U(0, -32), 1.5, 1.5, M6(['#a89a7a', '#ccc0a0', '#ece2c8', '#fff8e6', '#fff', '#fff'], '#5a5040'));
  // 左手: ぐっと にぎる
  { const s = U(-9.4, -33), e = U(-16, -29 + S.hit * 2), h = U(-17 - S.wind * 2, -31 - S.wind * 6 + S.sway * 0.5 + S.down * 7); limb(cv, [s, e, h], [3.8, 3.4, 3], GRN); ball(cv, h, 4.6, 4.4, GRN); for (const k of [-1.8, 0.2, 2]) crack(cv, cv.cur, [[h[0] + k, h[1] - 3.6], [h[0] + k, h[1] - 0.4]], 0.36, 0.5); ball(cv, [h[0] + 2.6, h[1] + 1], 1.9, 1.5, GRN, { cast: false, ol: 'soft', rot: 0.4 }); }
  if (S.swing > 0) right();
  // 耳
  for (const d of [-1, 1]) { const w = (d > 0 ? S.ear : S.ear2) * 1.6 - S.hurt * 3 - S.down * 5, e = lump(cv, H.all([[d * 11, 1], [d * 13, -5.4], [d * 20, -7.6 - w * 0.5], [d * 27, -11.6 - w], [d * 22, -2 - w * 0.5], [d * 15, 5]]), GRN, { k: 3 }); cv.part({ ol: 'soft', clip: e, cast: false }); cv.poly(shape(H.all([[d * 13, -0.4], [d * 15, -4], [d * 23.4, -8.6 - w], [d * 19.6, -2 - w * 0.5], [d * 14.6, 2.6]]), 3), M6(['#9a4a4a', '#c06a60', '#e09080', '#f4b09c', '#ffd0bc', '#fff'], '#5a2828'), { n: [0.2, 0.1] }); if (d > 0) { const p = H([19, 0.4 - w * 0.4]); cv.part({ ol: 'line', cast: false }); cv.stroke(arc(p[0], p[1] + 1.4, 1.8, 2, -60, 250, 10), 0.6, gold); } }
  // 頭
  const c = H([-1, -2]), h = lump(cv, H.all(mirror([[0, -15.6], [8.6, -14], [14.4, -7.6], [15.4, 0], [12.6, 7.4], [6.6, 12.6], [0, 14.4]])), GRN, { sph: [c[0], c[1], 17.6, 17] }); for (const [x, y] of [[-10, -9], [-7, -11.4], [10.6, -8.4]]) dot(cv, ...H([x, y]), 0.9, 0.7, '#549a3e');
  { const w = S.sway * 0.8; for (const [x, a] of [[-2.4, -3], [0.4, 0.4], [3, 3.4]]) lock(cv, H([x, -14.4]), H([x + a * 0.4, -17.6]), H([x + a + w, -20.6]), 1.6, TUND, { ol: 'line', tip: 0.25 }); }
  for (const d of [-1, 1]) eyeOf(cv, S, H([d * 6.6, -2.2]), 7, 8, d, { iris: ['#8a4a10', '#e09a28', '#ffe08a'], lid: 0.2, tilt: 0.2, rim: '#1a2416' });
  for (const d of [-1, 1]) brow(cv, H.all([[d * 2.6, -6.8 + S.wind * 1.4], [d * 7, -9], [d * 11, -7.4]]), 1.1, TUND);
  blush(cv, ...H([-10.6, 4]), 2.8, 1.8); blush(cv, ...H([10.6, 4]), 2.8, 1.8);
  { const o = S.open * 3.6, m = lump(cv, H.all([[-6.4, 5.8], [0, 7.4], [6.8, 4.6], [5.4, 8.8 + o], [0, 10.4 + o], [-4.8, 8.4 + o]]), mouthIn, { k: 3, cast: false }); cv.part({ ol: 'none', clip: m, cast: false }); cv.ell(...H([0.6, 10.8 + o]), 3.6, 2, tongue); fang(cv, ...H([3.6, 5.6]), 1.3, 2.6, 1); fang(cv, ...H([-3.6, 9 + o * 0.9]), 1.1, 2.2, -1); }
  const n = ball(cv, H([0, 3]), 4, 3.1, GRND); cv.glaze(...H([-1.2, 1.8]), 1.3, 0.8, '#e4ffc0', 0.8, { parts: [n] }); for (const d of [-1, 1]) dot(cv, ...H([d * 1.7, 4.4]), 0.7, 0.5, '#123016');
}

// ───── 嵐の兵: ふかい 青の よろい、金の とさか、赤い 目。風に なびく 青緑の マント
export const NV = M6(['#10172f', '#1c284e', '#2e3e6c', '#40558c', '#6480ba', '#b4c8f0'], '#0a1024', [-0.38, -0.04, 0.34, 0.68, 0.92]), NVD = M6(['#0c1226', '#161f3e', '#223054', '#32446e', '#4e6696', '#8ea8d8'], '#060a18'), SKYP = M6(['#2c4a86', '#4468ac', '#6488cc', '#88aae6', '#b8d0f8', '#f0f8ff'], '#182c58'), TL = M6(['#0e3c40', '#18585a', '#24807c', '#3aa69c', '#70d0c0', '#d0fff2'], '#08282c'), RED2 = ['#a81c28', '#ff5048', '#ffd8c4'];
// うずまく 風の しるし
export const gust = (cv, p, s, m) => { for (const [a, r, y] of [[0, 1, 0], [0.4, 0.66, 0.9]]) { const P = curve([[p[0] - 5 * s * r, p[1] + (y + 0.9) * s], [p[0] + 1 * s, p[1] + (y + 0.9) * s], [p[0] + 3.6 * s * r, p[1] + (y - 1) * s], [p[0] + 1.6 * s * r, p[1] + (y - 2.8) * s], [p[0] - 0.2 * s, p[1] + (y - 1.4) * s]], 5); cv.part({ ol: 'none', cast: false }); cv.stroke(P, P.map((_, i) => (0.35 + 0.5 * i / P.length) * s), m, { n: [-0.2, -0.4] }); void a; } };
const stormSoldier = human({
  s: 0.87, handR: [24, -44], handL: [17, -40], rotR: 0.3, arm: { m: NV, m2: NVD, hand: NVD, hr: 4 },
  cape(cv, U, S) { const w = S.sway * 2.4, id = lump(cv, [U(12, -69), U(-14, -69), U(-22, -48), U(-29 + w * 0.6, -26), U(-37 + w, -8 + w * 0.5), U(-30 + w, -10), U(-25 + w, -4.6 + w * 0.3), U(-17 + w * 0.6, -10), U(-10 + w * 0.4, -7), U(-2, -14), U(8, -30)], TL, { k: 3, cx: 0.9 }); folds(cv, id, [[U(-12, -62), U(-20, -38), U(-31 + w, -10)], [U(-8, -54), U(-13, -32), U(-20 + w * 0.7, -10)]], 0.8); lump(cv, all(U, [[8, -70], [16.6, -70], [17, -62], [12, -54], [8, -60]]), TL, { k: 3 }); },
  legs(cv, U, S) { for (const d of [-1, 1]) { const h = U(d * 5.6, -34), k = [d * (6.4 + S.down * 7), -17 + (U(0, -34)[1] + 29.6) * 0.5], f = [d * 6.8 + (d < 0 ? -S.hit * 4 : S.hit * 1.6), -4]; limb(cv, [h, k], [5.6, 4.6], NVD); limb(cv, [k, f], [4.4, 3.8], NV); sheen(cv, cv.cur, [[k[0] - 1.8, k[1] + 3], [f[0] - 1.6, f[1] - 1]], SKYP, 0.6); slab(cv, [[k[0], k[1] - 4], [k[0] + 3.4, k[1]], [k[0], k[1] + 4], [k[0] - 3.4, k[1]]], SKYP, { r: 0.6, bw: 1.2 }); lump(cv, [[f[0] - 7, 0], [f[0] - 6, -3.4], [f[0] - 1, -5.6], [f[0] + 4, -4.4], [f[0] + 4.8, 0]], NVD, { k: 3 }); } },
  torso(cv, U, S) { const c = U(-1, -52), b = lump(cv, all(U, mirror([[0, -70], [9, -69], [14.4, -61], [15, -50], [12, -39], [6, -32.6], [0, -31]])), NV, { sph: [c[0], c[1], 18, 22] }); for (const [y, w] of [[-45, 13.4], [-39.6, 11.6], [-35, 8.6]]) crack(cv, b, curve(all(U, [[-w, y - 1.6], [0, y + 1.6], [w, y - 1.6]]), 5), 0.6, 0.45); crack(cv, b, all(U, [[0, -52], [0, -33]]), 0.5, 0.4); sheen(cv, b, all(U, [[-10, -63], [-10.6, -54], [-9, -46]]), SKYP, 1);
    slab(cv, curve(all(U, [[-8.4, -55.6], [0, -57], [8.4, -55.6]]), 3).concat(curve(all(U, [[8, -51.6], [0, -53], [-8, -51.6]]), 3)), SKYP, { r: 0.6, bw: 1.3 }); gust(cv, U(0, -61.4), 0.86, SKYP); limb(cv, curve(all(U, [[-10, -69], [0, -65.6], [10, -69]]), 5), 1.6, TL); ball(cv, U(-8.4, -67), 2, 2, gold); void S; },
  right(cv, T) { blade(cv, T, { L: 40, w: 2.7, m: silver, guard: GM, gw: 6, grip: NVD, pom: gold }); for (const y of [-12, -20, -28]) { cv.part({ ol: 'none', cast: false }); cv.poly(T.all([[-2.2, y], [0, y - 1.6], [2.2, y], [0, y - 0.4]]), GM, { n: [0, 0] }); } },
  shoulder(cv, U) { for (const d of [-1, 1]) { const p = U(d * 14.4, -65), i = ball(cv, p, 6.6, 6, NV, { rot: d * 0.3 }); crack(cv, i, arc(p[0], p[1] + 1, 4.8, 4, 195, 345, 8), 0.45, 0.4); limb(cv, arc(p[0], p[1], 6.2, 5.6, 30, 150, 7), 0.8, SKYP, { cast: false }); } },
  head(cv, H, S) {
    { const w = S.sway * 0.5; const k = lump(cv, H.all([[-3.6, -11], [-2.6, -16], [0 + w, -23], [2.6, -16], [3.6, -11], [0, -8.6]]), gold, { k: 3 }); crack(cv, k, H.all([[0 + w * 0.6, -20], [0, -10]]), 0.5, 0.4); for (const d of [-1, 1]) lock(cv, H([d * 4, -11]), H([d * 6.4, -14]), H([d * 6 + w, -17.6]), 1.6, gold, { ol: 'line', tip: 0.2 }); }
    const c = H([-1, -1]), h = lump(cv, H.all(mirror([[0, -13], [7.4, -11.6], [11.4, -4.6], [11, 4], [7, 11], [0, 13.6]])), NV, { sph: [c[0], c[1], 13.6, 15] }); slab(cv, H.all([[-10.4, -3.4], [0, -2], [10.4, -3.4], [9.8, 3], [0, 4.4], [-9.8, 3]]), DARK, { r: 1, bw: 0.8, cast: false }); lamps(cv, S, [[...H([-4.7, 0]), -1], [...H([4.7, 0]), 1]], { rx: 2.9, ry: 1.9, cols: RED2, tilt: 0.26 });
    slab(cv, H.all([[-1.4, -9.6], [1.4, -9.6], [1.4, 5], [0, 8], [-1.4, 5]]), NVD, { r: 0.5, bw: 0.9 }); for (const d of [-1, 1]) for (const y of [6.4, 8.8]) crack(cv, h, H.all([[d * 3, y], [d * 6.6, y - 0.8]]), 0.4, 0.5); limb(cv, curve(H.all([[-10.8, -4.6], [0, -3], [10.8, -4.6]]), 5), 0.9, SKYP); sheen(cv, h, H.all([[-7.4, -5.6], [-4.6, -9.4]]), SKYP, 0.9);
  },
});
const windFx = (g, S) => { for (const [x, y, L, p] of [[-34, -52, 13, 0], [-30, -30, 11, 0.5], [22, -14, 10, 0.75]]) { const k = (S.t + p) % 1, a = 0.75 * Math.sin(k * Math.PI), X = x - k * 6; g.line(curve([[X + L, y], [X + 3, y - 1], [X, y - 3], [X + 2.6, y - 4.6], [X + 4, y - 3]], 4), '#d8fff4', a, 2); } };

// ───── ゆきだるまん: 赤い バケツの ぼうし、みどりの えりまき、ほうき。にこにこ
const SNW = M6(['#7e94bc', '#a8bcdc', '#cfdcf0', '#edf3fc', '#ffffff', '#ffffff'], '#3c4c74', [-0.42, -0.14, 0.14, 0.44, 0.9]), PAIL = M6(['#5c0e18', '#8e1a22', '#c42a2e', '#e4483e', '#ff8a74', '#ffd8c8'], '#360812'), KNIT = M6(['#0e4428', '#1a6238', '#2c8a50', '#44ae6a', '#80d898', '#d4ffd8'], '#08301c'), TWIG = M6(['#32200f', '#523820', '#765334', '#94704a', '#b89468', '#e0c49a'], '#1c1208'), STRAW = M6(['#6a4a14', '#966e24', '#c49a40', '#deba5e', '#f4da8c', '#fff6cc'], '#3c280a'), COAL = '#241f30';
function snowman(cv, S) {
  const by = -S.breath * 0.6 + S.wind * 2.4 + S.hurt * 1 + S.down * 5, sq = 1 + S.breath * 0.012 - S.wind * 0.03 - S.down * 0.12, lx = S.hurt * 2.6 - S.hit * 1.6, U = (x, y) => [x + lx * -y / 60, y * sq + (y < -30 ? by * 0.4 : 0)], H = at(...U(0, -57), S.sway * 0.045 + S.hurt * 0.12 - S.wind * 0.08 + S.hit * 0.1 + S.down * 0.22, 1);
  // ほうき（がめんの 右）
  const [hx, hy, R] = swing3(S, [28, -50, -0.02], [27, -62, -0.32], [22, -48, 0.86]), h = U(hx, hy), T = at(h[0], h[1], R);
  const broom = () => { limb(cv, T.all([[-1, -27], [0.4, 26]]), 1.7, STRAW); for (const y of [-20, -8, 8]) cv.crease(T.all([[-2, y], [2, y - 1]]), 0.4, -0.4, { parts: [cv.cur] }); const b = lump(cv, T.all([[-3, 18], [3.6, 18], [6.4, 32], [7.4, 45], [3, 46.4], [0, 45], [-4, 46.6], [-7.6, 45], [-6, 31]]), STRAW, { k: 2 }); for (const x of [-4.6, -2.2, 0.2, 2.6, 5]) crack(cv, b, T.all([[x * 0.5, 24], [x, 34], [x * 1.16, 45]]), 0.42, 0.45); cv.part({ ol: 'line' }); cv.stroke(T.all([[-3.6, 21], [4, 21]]), 1.7, PAIL); ball(cv, T([0.4, 21]), 1.6, 1.6, gold, { cast: false }); };
  const twig = (d, e, q, fs) => { const s = U(d * 19, -38); limb(cv, curve([s, e, q], 5), [2.1, 2, 1.9, 1.8, 1.7, 1.6, 1.6, 1.5, 1.4, 1.3, 1.2].slice(0, curve([s, e, q], 5).length).concat(Array(20).fill(1.2)).slice(0, curve([s, e, q], 5).length), TWIG); const j = cv.cur; crack(cv, j, [[e[0] - 1, e[1] - 1], [e[0] + 1, e[1] + 1]], 0.4); for (const [a, L] of fs) limb(cv, [q, [q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L]], [1.2, 0.6], TWIG); limb(cv, [e, [e[0] + d * 1, e[1] + 6.4]], [1.2, 0.6], TWIG); };
  if (S.swing <= 0) { broom(); twig(1, U(24.6, -45), h, [[-0.5, 4], [0.4, 4.4], [-2.6, 4]]); }
  // した の 玉
  const c = U(-2, -24), b = lump(cv, all(U, mirror([[0, -44], [14, -41], [24, -31], [27, -19], [23.4, -7.4], [13, -0.8], [0, 0]])), SNW, { sph: [c[0], c[1], 32, 28] }); cv.glaze(...U(-13, -32), 6, 4, '#ffffff', 0.9, { rot: -0.5, parts: [b] });
  for (const [x, y] of [[-19, -14], [-9, -6], [15, -9], [19, -22], [-3, -13], [9, -34]]) cv.crease(curve(all(U, [[x - 1.8, y - 0.4], [x, y + 0.7], [x + 1.8, y - 0.4]]), 4), 0.36, -0.2, { parts: [b] });
  for (const y of [-29, -18]) { const p = U(-0.4, y); ball(cv, p, 2.9, 2.9, M6(['#0c0a12', '#1a1622', '#2c2636', '#443c50', '#6a6078', '#b0a8c0'])); dot(cv, p[0] - 0.9, p[1] - 0.5, 0.36, 0.36, '#000'); dot(cv, p[0] + 0.7, p[1] - 0.5, 0.36, 0.36, '#000'); dot(cv, p[0] - 0.9, p[1] + 0.8, 0.36, 0.36, '#000'); dot(cv, p[0] + 0.7, p[1] + 0.8, 0.36, 0.36, '#000'); }
  // 左うで
  { const w = S.sway * 1.2 - S.wind * 2; twig(-1, U(-26, -43), U(-33 + w * 0.5, -57 - w + S.down * 14), [[-1.9, 5], [-1.1, 5.4], [-2.8, 4.4]]); }
  // 頭
  const hc = H([-2, -2]), k = lump(cv, H.all(mirror([[0, -17], [11, -14.6], [18, -6], [18.6, 3], [13.4, 11.6], [6, 14.6], [0, 15]])), SNW, { sph: [hc[0], hc[1], 22, 19] }); cv.glaze(...H([-10, -8]), 4, 3, '#ffffff', 0.8, { rot: -0.6, parts: [k] });
  // えりまき（あみもの）
  { const w = S.sway * 1.4, e = lump(cv, all(U, [[8, -42], [16, -42], [17.4 + w * 0.6, -33], [18 + w, -24.6], [9.4 + w, -24], [9 + w * 0.5, -33]]), KNIT, { k: 2 }); for (const y of [-34, -29]) { cv.part({ ol: 'none', clip: e, cast: false }); cv.stroke(all(U, [[6, y], [20, y - 0.4]]), 0.9, SNW, { n: [-0.2, -0.3] }); } for (const x of [10.6, 13, 15.4]) limb(cv, all(U, [[x + w, -25], [x + w * 1.2 + 0.2, -21]]), 0.8, KNIT, { cast: false }); const s = lump(cv, all(U, [[-17, -45], [-8, -41.6], [0, -40.8], [8, -41.6], [17, -45], [19, -40.6], [12, -36], [0, -34.4], [-12, -36], [-19, -40.6]]), KNIT); cv.part({ ol: 'none', clip: s, cast: false }); cv.stroke(curve(all(U, [[-19, -41.6], [-9, -38.4], [0, -37.4], [9, -38.4], [19, -41.6]]), 5), 0.9, SNW, { n: [-0.2, -0.3] }); for (let x = -16; x <= 16; x += 2.7) crack(cv, s, all(U, [[x - 0.6, -43.6 + 2 * (1 - (x / 17) ** 2)], [x + 0.8, -35.4 - 3.4 * (x / 17) ** 2]]), 0.34, 0.3); lump(cv, all(U, [[8, -43], [16, -43.6], [17, -37], [9, -35.6]]), KNIT, { k: 3 }); }
  // 顔
  for (const d of [-1, 1]) { const p = H([d * 7.2, -2]); if (S.hurt || S.shut) eyeOf(cv, S, p, 7, 7, d, { rim: COAL }); else { dot(cv, p[0], p[1], 3.2, 3.7, COAL); dot(cv, p[0] + 0.4, p[1] + 1.8, 1.8, 1.2, '#5a4c70'); dot(cv, p[0] - 1, p[1] - 1.3, 1.2, 1.3, '#ffffff'); } blush(cv, ...H([d * 13, 4.6]), 3.6, 2.6, '#ff8fb0', 0.75); }
  if (S.open > 0.5) lump(cv, H.all([[-4.4, 8], [4.4, 8], [2.6, 12.4], [-2.6, 12.4]]), mouthIn, { k: 3, cast: false }); else for (const [x, y] of [[-6.6, 6.8], [-3.6, 8.8], [0, 9.6], [3.6, 8.8], [6.6, 6.8]]) dot(cv, ...H([x, y]), 1.1, 1.1, COAL);
  { const n = lump(cv, H.all([[1.6, 0.6], [2.2, 3], [1, 5.4], [-5, 4.4], [-12, 3.6], [-5, 1.4]]), M6(['#8a3408', '#c05410', '#ee7c1c', '#ff9c3a', '#ffc27a', '#fff0d0'], '#54200a'), { k: 3 }); for (const x of [-6.4, -3, 0]) crack(cv, n, H.all([[x, 1.6], [x - 0.6, 3.6]]), 0.36, 0.4); }
  // バケツの ぼうし
  { const Q = at(...H([-0.6, -14]), -0.13 + S.sway * 0.03 + S.hurt * 0.2 - S.hit * 0.08, 1), b2 = slab(cv, Q.all([[-10.4, -18.6], [10.4, -18.6], [13.6, 0], [-13.6, 0]]), PAIL, { r: [2, 2, 0.6, 0.6], bw: 4 }); sheen(cv, b2, Q.all([[-6.6, -16.6], [-8.6, -3]]), WHITE, 1.4); crack(cv, b2, curve(Q.all([[-11, -13.4], [0, -12], [11, -13.4]]), 5), 0.5, 0.4); lump(cv, curve(Q.all([[-14.4, -1.6], [0, 1], [14.4, -1.6]]), 5).concat(curve(Q.all([[14.4, 1.8], [0, 4.4], [-14.4, 1.8]]), 5)), PAIL, { raw: true }); for (const d of [-1, 1]) ball(cv, Q([d * 11.6, -7]), 2.2, 2.2, GM); limb(cv, curve(Q.all([[-11.6, -7], [-6, -2.6], [4, -1.4], [11.6, -7]]), 5), 0.7, GM, { cast: false }); lump(cv, Q.all([[-7, -19.4], [-3, -21.6], [4, -21.4], [8, -19.2], [3, -17], [-3, -17.4]]), SNW, { k: 3 }); }
  if (S.swing > 0) { broom(); twig(1, U(25, -44), h, [[-0.5, 4], [0.4, 4.4], [-2.6, 4]]); }
}
const snowFx = (g, S) => { for (const [x, y, p, r] of [[-26, -86, 0, 1.3], [22, -90, 0.4, 1.1], [-12, -94, 0.7, 0.9], [33, -70, 0.2, 1.1], [-35, -66, 0.55, 1]]) { const k = (S.t + p) % 1; g.ell(x + Math.sin(k * TAU) * 2, y + k * 16, r, r, '#ffffff', 0.9 * Math.sin(k * Math.PI), false); } if (S.hit) for (const [x, y, r] of [[-20, -10, 3], [-28, -18, 2.2], [-14, -4, 2.6]]) g.ell(x, y, r, r, '#ffffff', 0.8); };

// ───── イエティ: 白い もこもこの 毛、青い 顔と 手足。大きな こぶしで 地面を たたく
const FURW = M6(['#7c86b0', '#a6b0d2', '#ccd4ea', '#eaeef8', '#ffffff', '#ffffff'], '#3c4468', [-0.44, -0.12, 0.2, 0.52, 0.92]), YB2 = M6(['#16285e', '#22408e', '#3462c2', '#4c80dc', '#84b0f6', '#dcecff'], '#0c1838'), YBL = M6(['#244c9c', '#3a6cc4', '#5a90e2', '#7cacf2', '#acd0ff', '#f0f8ff'], '#142c62');
const tuftV = (cv, id, l, d = 0.24) => { for (const [x, y, s = 1] of l) { cv.crease([[x - 3 * s, y - 2.4 * s], [x, y + 2 * s], [x + 3 * s, y - 2.4 * s]], 0.5, -d, { parts: [id] }); } };
function yeti(cv, S) {
  const U = body(S, { dn: 13, y1: 30, br: 1.1 }), q = Math.max(0, S.swing), w = Math.max(0, -S.swing);
  const fur = (pts, amp, gap = 5, o = {}) => { const id = cv.part({ ol: o.ol || 'line', cast: o.cast ?? true }); cv.poly(tufted(shape(pts, 5), amp, gap, 0.5), FURW, { n: 'sphere', sph: o.sph, cx: 0.92, bias: o.bias || 0 }); return id; };
  for (const d of [-1, 1]) { const x = d * 18.4; fur([[x - 12, -26 + U.by], [x + 12, -26 + U.by], [x + 12.6, -12], [x + 8, -7], [x - 8, -7], [x - 12.6, -12]], (px, py) => (py > -10 ? 2.6 : 0.6), 4.4); const f = lump(cv, [[x - 13.4, -3], [x - 11, -9], [x - 4, -11.6], [x + 5, -11.4], [x + 11.4, -8.6], [x + 13.4, -3], [x + 10, 0], [x - 10, 0]], YB2); for (const k of [-8, -2.8, 2.8, 8]) ball(cv, [x + k, -4 + Math.abs(k) * 0.1], 3, 3.4, YBL, { clip: f, ol: 'soft', cast: false }); }
  // うで（ためる: 両手を ふりあげる、うつ: 地面へ）
  const arm = (d) => {
    const s = U(d * 36, -70), e = U(d * (46 + w * 2), -46 - w * 34 + q * 2), h = U(d * (44 - q * 18 - w * 7), -21 - w * 82 + q * 6 - S.down * 7 + S.sway * d * 0.6), L = 13.4, a = Math.atan2(h[1] - s[1], h[0] - s[0]);
    const nx = -Math.sin(a), ny = Math.cos(a), o = d; void a; void L;
    const id = fur([[s[0] - nx * 11 * o, s[1] - ny * 11 * o], [e[0] - nx * 13 * o - (1 - q) * 0, e[1] - ny * 13 * o], [h[0] - nx * 12 * o, h[1] - ny * 12 * o - 4], [h[0] + nx * 11 * o, h[1] + ny * 11 * o - 4], [e[0] + nx * 10 * o, e[1] + ny * 10 * o], [s[0] + nx * 10 * o, s[1] + ny * 10 * o]], (px, py, ax) => (ax * d > 0.2 ? 5.4 : 1.4), 7.4);
    for (const [u, v] of [[0.34, -4], [0.44, 4], [0.62, 0], [0.76, -5]]) cv.crease([[mix(s[0], h[0], u) + v - 1, mix(s[1], h[1], u) - 4], [mix(s[0], h[0], u) + v, mix(s[1], h[1], u) + 4]], 0.6, -0.2, { parts: [id] });
    const f = fist(cv, h, 14.6, YB2, { d }); for (const k of [-0.62, -0.2, 0.24, 0.66]) ball(cv, [h[0] + k * 13.4, h[1] - 6.4 + Math.abs(k) * 3], 3.3, 3, YBL, { clip: f, ol: 'none', cast: false }); lump(cv, [[h[0] - d * 13.6, h[1] - 3], [h[0] - d * 8, h[1] + 1], [h[0] - d * 5.4, h[1] + 7], [h[0] - d * 11, h[1] + 6.4]], YB2, { k: 3 });
    fur([[h[0] - 12.6, h[1] - 12.6], [h[0], h[1] - 15.4], [h[0] + 12.6, h[1] - 12.6], [h[0] + 12, h[1] - 8.4], [h[0], h[1] - 8], [h[0] - 12, h[1] - 8.4]], (px, py, ax, ay) => (ay > 0.3 ? 2.6 : 0.6), 4);
  };
  if (!q && !w) { arm(-1); arm(1); }
  // どう
  const c = U(-2, -44), b = fur(all(U, mirror([[0, -76], [20, -74], [29, -58], [31, -42], [27, -26], [16, -15], [0, -12]])), (x, y) => (y > -26 ? 3 : 1), 5.4, { sph: [c[0], c[1], 37, 35] }); tuftV(cv, b, all(U, [[-9.4, -50], [9.4, -50], [0, -38], [-12, -31], [12, -31], [0, -23]]).map(([x, y]) => [x, y, 1.1])); tuftV(cv, b, all(U, [[-20, -44], [20, -44], [-6, -57], [6, -57], [21, -30], [-21, -30]]).map(([x, y]) => [x, y, 0.8]), 0.18);
  if (q || w) { arm(-1); arm(1); }
  // かたの 毛・頭の 毛
  for (const [x, y, dx] of [[-21, -89, -1], [-31, -86, -2.4], [21, -89, 1], [31, -86, 2.4]]) lock(cv, U(x, y + 6), U(x + dx * 0.5, y - 3), U(x + dx + S.sway * 0.6, y - 9), 6.4, FURW, { ol: 'line', tip: 0.1 });
  const ring = all(U, [[-36, -70], [-37, -78], [-31, -87], [-20, -90], [0, -90], [20, -90], [31, -87], [37, -78], [36, -70], [24, -63], [12, -60], [0, -59], [-12, -60], [-24, -63]]), m = fur(ring, (x, y) => (y > -72 ? 3.4 : 1.2), 5.4, { sph: [...U(-3, -76), 42, 19] });
  tuftV(cv, m, all(U, [[-25, -76], [25, -76], [-29, -70], [28, -70]]).map(([x, y]) => [x, y, 0.8]), 0.18);
  const H = at(...U(0, -80 + S.hit * 2 + S.down * 5), S.hurt * 0.1 + S.sway * 0.02, 1), wv = S.sway;
  for (const [x, y, dx, r] of [[-10.4, -14, -1, 6], [12.4, -13, 1.4, 6], [1.6, -16, 0.6, 7]]) lock(cv, H([x * 0.9, y + 8]), H([x + dx * 0.6, y - 4]), H([x + dx + wv * 0.8, y - (r > 6 ? 17 : 13)]), r, FURW, { ol: 'line', tip: 0.08 });
  const hd = cv.part({ ol: 'line' }), hc = H([-2, -3]); cv.poly(tufted(shape(H.all(mirror([[0, -20], [11, -17.4], [18, -8], [18.4, 4], [13, 13], [0, 17]])), 5), (x, y) => (y > hc[1] + 8 ? 3 : 1.6), 5, 0.5), FURW, { n: 'sphere', sph: [hc[0], hc[1], 22, 20] });
  // 顔
  const fc = H([-1, 0]), f = lump(cv, H.all(mirror([[0, -8], [5, -10.4], [11, -7.4], [13, 0], [11, 7.4], [6, 11], [0, 12]])), YB2, { sph: [fc[0], fc[1], 15, 13], cast: false }); lump(cv, H.all(mirror([[0, 0.4], [6, 1.4], [9, 5.4], [6.6, 9.6], [0, 11]])), YBL, { clip: f, ol: 'soft', cast: false });
  for (const d of [-1, 1]) eyeOf(cv, S, H([d * 6, -1.2]), 6.4, 6, d, { iris: ['#7a4a00', '#c88a08', '#ffe25a'], white: '#ffe660', lid: 0.24, tilt: 0.24, rim: '#0c1838', ir: 0.5 });
  for (const d of [-1, 1]) lump(cv, H.all([[d * 0.6, -2.4 + S.wind], [d * 5, -6.8], [d * 11.6, -6.6], [d * 11.4, -4.2], [d * 5.6, -4]]), FURW, { k: 3 });
  for (const d of [-1, 1]) dot(cv, ...H([d * 1.8, 2.8]), 1.1, 0.8, '#16285e'); { const o = S.open * 3.4, mo = lump(cv, H.all([[-6.4, 5.4], [0, 5], [6.4, 5.4], [5.4, 8.6 + o], [0, 9.6 + o], [-5.4, 8.6 + o]]), mouthIn, { k: 3, cast: false }); if (o > 1) { cv.part({ ol: 'none', clip: mo, cast: false }); cv.ell(...H([0, 10 + o]), 4, 2, tongue); } for (const d of [-1, 1]) { fang(cv, ...H([d * 4.4, 8.4 + o * 0.7]), 1.3, 3.4, -1); fang(cv, ...H([d * 2, 5]), 0.9, 1.8, 1); } }
  for (const [x, dx] of [[-6, -1.6], [0, 0.4], [6, 1.6]]) lock(cv, H([x, -13]), H([x + dx * 0.4, -9.6]), H([x + dx, -6 + Math.abs(x) * 0.1]), 3, FURW, { ol: 'soft', tip: 0.16 });
}
const slam = (g, S) => { if (S.hit) for (const [x, y, r] of [[-34, -3, 6], [34, -3, 6], [-46, -7, 4], [46, -7, 4], [0, -2, 5], [-24, -10, 3], [24, -10, 3]]) g.ell(x, y, r, r * 0.8, '#f4faff', 0.75 * S.hit, true); snowFx({ ell: (x, y, a, b, ...c) => g.ell(x * 1.5, y * 1.2, a, b, ...c) }, { ...S, hit: 0 }); };

// ───── 黒曜の騎士: われた 黒曜石の よろい。つなぎ目が 赤く 光り、かたと かんむりは とがった 石
const OBS = M6(['#06050b', '#0f0d18', '#1a1826', '#272338', '#463f5e', '#a094c8'], '#030206', [-0.24, 0.12, 0.48, 0.84, 0.97]), OBSL = M6(['#12101c', '#211e30', '#353048', '#4c4668', '#7c729e', '#d4cbf0'], '#08060e', [-0.24, 0.12, 0.48, 0.84, 0.97]), LAVA = [M6(['#7a0c10', '#9c1414', '#b81c18', '#cc2820', '#d83830', '#e85044']), M6(['#e8281c', '#f43422', '#ff4430', '#ff5c40', '#ff8a64', '#ffe0c4'])];
function obsidian(cv, S) {
  const U = body(S, { dn: 17, y1: 30 }), A = (l) => all(U, l), glow = 0.8 + S.breath * 0.18 + S.hit * 0.3;
  for (const d of [-1, 1]) { const f = d * 12.4 + (d < 0 ? -S.hit * 5 : S.hit * 2), k = [d * (12 + S.down * 7), -21 + U.by * 0.5]; facet(cv, [U(d * 12 - 7.4, -40), U(d * 12 + 7.4, -40), [k[0] + 7.4, k[1] + 1], [k[0] - 7.4, k[1] + 1]], OBS, { flat: 0.4 }); facet(cv, [[k[0] - 7, k[1]], [k[0] + 7, k[1]], [f + 7.6, -9], [f - 7.6, -9]], OBS, { flat: 0.36 }); facet(cv, [[k[0], k[1] - 8.4], [k[0] + 5.4, k[1] - 1], [k[0], k[1] + 7], [k[0] - 5.4, k[1] - 1]], OBSL, { k: 0.7 }); seam(cv, [[f - 8, -12.6], [f + 8, -12.6]], glow, LAVA); facet(cv, [[f - 10.6 - (d < 0 ? 2 : 0), 0], [f - 8, -7], [f - 3, -11], [f + 4, -11], [f + 8, -7], [f + 10.6 + (d > 0 ? 2 : 0), 0]], OBS, { c: [f, -5], flat: 0.3 }); }
  // うで
  const armL = () => { const s = U(-29, -72), h = U(-31 + S.hit * 2 - S.wind * 2, -41 + S.down * 5); facet(cv, [[s[0] - 7, s[1] - 2], [s[0] + 7, s[1] - 2], [h[0] + 6.4, h[1] - 12], [h[0] - 7, h[1] - 12]], OBS, { flat: 0.36 }); facet(cv, [[h[0] - 8, h[1] - 12], [h[0] + 7.4, h[1] - 12], [h[0] + 6, h[1] + 3], [h[0] - 6.4, h[1] + 3]], OBS, { flat: 0.4 }); seam(cv, [[h[0] - 8.4, h[1] - 11.6], [h[0] + 7.8, h[1] - 11.6]], glow, LAVA); facet(cv, [[h[0] - 7.4, h[1] + 1], [h[0] + 6.6, h[1] + 1], [h[0] + 5.4, h[1] + 9], [h[0] - 6, h[1] + 9]], OBSL, { flat: 0.4 }); for (const k of [-5.4, -1.4, 2.6]) { cv.part({ ol: 'line' }); cv.poly([[h[0] + k - 1.4, h[1] + 7], [h[0] + k + 2.4, h[1] + 7], [h[0] + k - 0.4, h[1] + 15.4]], OBS, { n: 'bevel', bw: 1.3 }); } cv.part({ ol: 'line' }); cv.poly([[h[0] + 5, h[1] + 2], [h[0] + 8.6, h[1] + 5], [h[0] + 7, h[1] + 11]], OBS, { n: 'bevel', bw: 1 }); };
  const armR = () => { const [ex, ey, hx, hy, r] = swing3(S, [30, -62, 30, -48, 0.29], [33, -72, 21, -74, 0.5], [28, -60, 14, -46, -0.98]), s = U(28, -74), e = U(ex, ey), h = U(hx, hy + S.down * 6), T = at(h[0], h[1], r); facet(cv, [[s[0] - 6.4, s[1]], [s[0] + 6.4, s[1]], [e[0] + 6, e[1] + 2], [e[0] - 6, e[1] + 2]], OBS, { flat: 0.36 });
    // ほのおの 川が 走る 大剣
    const b = facet(cv, T.all([[-6.4, -5], [-6.8, -58], [-1, -72], [3, -66], [6.8, -60], [6.4, -5]]), OBS, { c: T([1.4, -50]), flat: 0.5, k: 0.5 }); void b; slab(cv, T.all([[-1, -8], [-1.8, -56], [0.4, -62], [2.4, -56], [1.8, -8]]), OBSL, { r: 0.4, bw: 1.2, cast: false, ol: 'soft' }); seam(cv, T.all([[-6.2, -6], [-6.6, -57], [-1.6, -69.6]]), glow, LAVA); seam(cv, T.all([[6.2, -6], [6.4, -26], [5.6, -34], [6.6, -44], [6.4, -59]]), glow * 0.7, LAVA); dot(cv, ...T([-0.6, -66]), 1, 1, '#ffffff');
    slab(cv, T.all([[-11, -6.4], [-4, -3.6], [4, -3.6], [11, -6.4], [9.4, -1.4], [0, 1], [-9.4, -1.4]]), OBSL, { r: 0.4, bw: 1.6 }); limb(cv, T.all([[0, 0], [0, 13]]), 1.9, OBSL); facet(cv, T.all([[0, 11], [3, 14.4], [0, 18.4], [-3, 14.4]]), LAVA[1], { k: 0.6 }); dot(cv, ...T([0, -3]), 1.6, 1.6, '#ff7450');
    facet(cv, [[e[0] - 6, e[1]], [e[0] + 6, e[1]], [h[0] + 5, h[1] + 1], [h[0] - 5, h[1] + 1]], OBS, { flat: 0.36 }); facet(cv, [[h[0] - 6, h[1] - 4], [h[0] + 1, h[1] - 6], [h[0] + 6, h[1] - 3.4], [h[0] + 5.4, h[1] + 4], [h[0] - 5, h[1] + 4.6]], OBSL, { flat: 0.4 }); };
  armL();
  // こしの とがった いた
  facet(cv, A([[-21, -48], [21, -48], [23.6, -33], [17, -36], [13, -26], [6, -33], [0, -23], [-6, -33], [-13, -26], [-17, -36], [-23.6, -33]]), OBS, { c: U(0, -42), k: 0.5 }); for (const x of [-10, 10]) facet(cv, A([[x - 5, -45], [x + 5, -45], [x + 2, -30], [x - 2, -30]]), OBSL, { k: 0.6, cast: false, ol: 'soft' });
  // どう: 大きな 切り子
  facet(cv, A([[-19, -82], [19, -82], [22, -74], [20, -46], [-20, -46], [-22, -74]]), OBS, { c: U(0, -60), k: 0.4 }); facet(cv, A([[-17.6, -76], [-2.4, -80], [-1.6, -57], [-10, -62]]), OBSL, { k: 0.5, cast: false, ol: 'soft' }); facet(cv, A([[17.6, -76], [2.4, -80], [1.6, -57], [10, -62]]), OBS, { k: 0.6, cast: false, ol: 'soft', bias: 0.12 }); for (const d of [-1, 1]) facet(cv, A([[d * 18, -66], [d * 11, -58], [d * 4, -50], [d * 17, -49]]), OBS, { k: 0.6, cast: false, ol: 'soft', bias: 0.06 });
  seam(cv, A([[-17, -73.6], [0, -55], [17, -73.6]]), glow, LAVA); seam(cv, A([[0, -55], [0, -47]]), glow, LAVA); seam(cv, A([[-20.4, -46.6], [20.4, -46.6]]), glow * 0.7, LAVA); facet(cv, A([[0, -71], [4, -64.4], [0, -57], [-4, -64.4]]), LAVA[1], { k: 0.62, c: U(-0.6, -65) });
  if (S.swing < 0) armR();
  // かたの 石
  for (const d of [-1, 1]) { const P = (l) => A(l.map(([x, y]) => [d * x, y])); facet(cv, P([[15, -80], [25, -97], [31, -110.4], [34.4, -97], [43, -101], [42.6, -84], [38, -73], [20, -71.4]]), OBS, { c: U(d * 32, -84), k: 0.56 }); facet(cv, P([[21, -80], [30, -103], [31.4, -88], [27, -78]]), OBSL, { k: 0.6, cast: false, ol: 'soft' }); seam(cv, P([[18, -72.6], [38.6, -76.6]]), glow, LAVA); }
  if (S.swing >= 0) armR();
  // 頭
  const H = at(...U(0, -92 + S.hit * 1.4 + S.down * 5), S.hurt * 0.09, 1); for (const [x, y, dx] of [[-7, -24, -2.6], [7, -24, 2.6], [0, -27.6, 0]]) facet(cv, H.all([[x * 0.9 - 3.6, -11], [x + dx, y], [x * 0.9 + 3.6, -11]]), OBSL, { c: H([x * 0.95 - 0.4, -14]), k: 0.6 });
  facet(cv, H.all([[-10, -15], [10, -15], [14.4, -9], [14, 3], [8, 12], [0, 15], [-8, 12], [-14, 3], [-14.4, -9]]), OBS, { c: H([-1, -2]), k: 0.5 }); facet(cv, H.all([[-10, -13], [-1.6, -12.4], [-3, -5.4], [-12, -4]]), OBSL, { k: 0.5, cast: false, ol: 'soft' }); facet(cv, H.all([[-4, 3], [4, 3], [6.6, 9], [0, 14], [-6.6, 9]]), OBS, { k: 0.6, cast: false, ol: 'soft', bias: 0.1 });
  for (const d of [-1, 1]) { const p = H([d * 6, 0]); if (S.shut || S.hurt) lamps(cv, S, [[...p, d]], { rx: 4, ry: 3, cols: ['#a01818', '#ff5a3c', '#ffd0b0'] }); else { cv.part({ ol: 'soft', cast: false }); cv.poly(H.all([[d * 1.6, 2.4], [d * 10.6, -4.4 - S.hit], [d * 10, 0], [d * 4, 3.4]]), LAVA[0], { n: [0, 0] }); cv.part({ ol: 'none', cast: false }); cv.poly(H.all([[d * 2.8, 2.2], [d * 9.6, -3.2 - S.hit], [d * 9, -0.4], [d * 4.4, 2.4]]), LAVA[1], { n: [-0.3, -0.4] }); } }
}
const ember = (g, S) => { for (const [x, y, p] of [[-34, -80, 0], [34, -100, 0.3], [16, -40, 0.6], [-22, -20, 0.8]]) { const k = (S.t + p) % 1; g.ell(x + Math.sin(k * TAU) * 2, y - k * 14, 1.1, 1.1, '#ff6a3c', 0.85 * Math.sin(k * Math.PI), true); } if (S.hit) g.line(curve([[40, -92], [6, -84], [-24, -60], [-34, -30]], 8), '#ff8a5a', 0.6 * S.hit, 3); };

export const D2B = {
  clockwork_guard: { size: [46, 58], u: 2, pad: [5, 3], kind: 'swing', paint: clockGuard, over: sparks([[-16, -98, 3, 0, '#ffffff'], [38, -60, 2.4, 0.5, '#ffffff']]) },
  chrono_knight: { size: [58, 72], u: 1.6, pad: [5, 3], kind: 'swing', paint: scaled(chrono, 0.8), over: scaledFx(sparks([[-52, -34, 3.4, 0, '#d0f4ff'], [28, -100, 3, 0.5, '#ffffff'], [10, -76, 2.4, 0.75, '#ffffff']]), 0.8) },
  cog_roller: { size: [52, 52], u: 1.8, pad: [5, 4], kind: 'dash', paint: scaled(cog, 0.9), over: scaledFx(roll, 0.9) },
  goblin: { size: [34, 38], u: 2, pad: [4, 4], kind: 'swing', paint: goblin },
  storm_soldier: { size: [36, 44], u: 2, pad: [8, 5], kind: 'swing', paint: stormSoldier, over: windFx },
  snowman: { size: [36, 46], u: 2, pad: [8, 5], kind: 'swing', paint: snowman, over: snowFx },
  yeti: { size: [58, 58], u: 1.7, pad: [5, 8], kind: 'swing', paint: scaled(yeti, 0.85), over: scaledFx(slam, 0.85) },
  obsidian_knight: { size: [52, 60], u: 1.8, pad: [8, 9], kind: 'swing', paint: scaled(obsidian, 0.9), over: scaledFx(ember, 0.9) },
};
