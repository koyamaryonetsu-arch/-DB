// 第139回 D1: まえむき・ずんぐりした もの（もぐら・うさぎ・鳥）
import { M6, shape, at, curve, mirror, lock, eye, ink, dot, tufted, fang, claw, blush, ouch, mix, wing } from './mon-fine-kit.js';
import { eyeOf } from './mon-fine-rig2.js';
import { hover, flame, embers, starAt, star4, twinkle, stand, furs, sprinkle, mouth, gold, steel, wood, PINK } from './mon-fine-d1-kit.js';

const HAND = M6(['#a85c50', '#d08474', '#efb09c', '#fbcfbc', '#ffe8dc', '#ffffff'], '#6a3430');
// もぐらの 大きな 手: T … 手くび、指 5本と 白い つめ
function moleHand(cv, T, r, o = {}) {
  const n = o.n || 4, sp = o.spread ?? 0.34, L = o.L || r * 0.7;
  for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (i - (n - 1) / 2) * -sp, q = T([Math.cos(a) * r * 0.72, r * 0.55 + Math.sin(a) * r * 0.5]), e = T([Math.cos(a) * (r * 0.72 + L * 0.5), r * 0.55 + Math.sin(a) * (r * 0.5 + L)]); lock(cv, q, [mix(q[0], e[0], 0.5), mix(q[1], e[1], 0.5)], e, r * 0.24, o.claw || claw, { ol: 'line', root: false, tip: 0.24, cast: false }); }
  const id = cv.part({ ol: 'line' }), c = T([0, r * 0.4]);
  cv.poly(shape(T.all([[-r * 0.62, -r * 0.4], [-r, r * 0.3], [-r * 0.86, r * 0.92], [-r * 0.3, r * 1.12], [r * 0.3, r * 1.12], [r * 0.86, r * 0.92], [r, r * 0.3], [r * 0.62, -r * 0.4], [0, -r * 0.66]]), 4), o.m || HAND, { n: 'sphere', sph: [c[0] - 1, c[1] - 1, r * 1.16, r * 1.1] });
  for (let i = 1; i < n; i++) { const x = (i - n / 2) * r * 0.46; cv.crease(T.all([[x * 0.9, r * 0.5], [x, r * 1.06]]), 0.4, -0.42, { parts: [id] }); }
  return id;
}

// ───── ほりほりモグラ: 黄色い ヘルメットの ランプと ツルハシが じまん。ねむそうな 目の はたらき者
const MO = M6(['#362a2a', '#4c3e3a', '#66574e', '#83746a', '#a4968c', '#d0c6bc'], '#221818'), MOB = M6(['#6e5a4e', '#8e7868', '#ab9684', '#c4b2a0', '#dccfc0', '#fffaf0'], '#443430'), HEL = M6(['#8a5210', '#bc7c18', '#eaae34', '#fccc58', '#ffe694', '#fffce0'], '#50300c', [-0.38, -0.04, 0.32, 0.68, 0.92]), LAMP = M6(['#d8b050', '#f4d878', '#fff0a8', '#fffbd8', '#ffffff', '#ffffff'], '#6a5a3a');
const pick = (cv, T) => {
  cv.part({ ol: 'line' }); cv.stroke(T.all([[0, 8], [0, -34]]), 2, wood); const id = cv.cur; for (const [a, b, x] of [[4, -8, -0.7], [-4, -22, 0.6], [-16, -30, -0.4]]) cv.crease(T.all([[x, a], [x * 0.6, b]]), 0.3, -0.3, { parts: [id] });
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); lock(cv, T([0, -33]), T([d * 9, -37]), T([d * 16, d > 0 ? -27 : -28]), 3.4, steel, { ol: 'line', root: false, tip: 0.16, ease: 1.4 }); }
  cv.part({ ol: 'line' }); cv.poly(T.all([[-3.4, -37], [3.4, -37], [3.8, -29.6], [-3.8, -29.6]]), steel, { n: 'bevel', bw: 1.6 }); const p = T([0, -33.2]); dot(cv, p[0], p[1], 0.9, 0.9, '#38476a');
};
const miner = (cv, S) => {
  const U = stand(S, 60), sw = S.swing, arm = (d, h, r) => { const a = U(d * 14, -33); cv.part({ ol: 'line' }); cv.stroke([a, [mix(a[0], h[0], 0.5) + d * 2, mix(a[1], h[1], 0.5) - 1], h], [6, 5.4, 4.6], MO); moleHand(cv, at(h[0], h[1] - 1, r, 1), 7.2, { L: 5 }); };
  // ツルハシ: ふだんは かたに かつぐ → ふりかぶる → 前へ ふりおろす
  const HR = U(19 - Math.max(0, sw) * 6, -30 - Math.max(0, -sw) * 12 + Math.max(0, sw) * 2), rot = 0.42 - Math.max(0, -sw) * 0.1 - Math.max(0, sw) * 1.95 + S.hurt * 0.14 - S.down * 0.3;
  if (sw <= 0) pick(cv, at(HR[0], HR[1], rot, 0.92));
  // しっぽ・足
  for (const d of [-1, 1]) { const x = d * (9 + S.down * 3), id = cv.part({ ol: 'line' }); cv.poly(shape([[x - 6.4, -1.6], [x - 5, -5.4], [x, -7], [x + 5, -5.4], [x + 6.4, -1.6], [x + 4.6, 0], [x - 4.6, 0]], 4), HAND, { n: 'sphere' }); for (const k of [-1.8, 1.8]) cv.crease([[x + k, -3.6], [x + k * 1.2, -0.4]], 0.36, -0.42, { parts: [id] }); for (const k of [-3.6, 0, 3.6]) fang(cv, x + k, -1.4, 0.9, 1.9, 1, claw); }
  const id = cv.part({ ol: 'line' }), c = U(-1, -28);
  cv.poly(tufted(shape(mirror([[0, -58], [10, -57], [15.6, -50], [16.4, -41], [19, -33], [21.4, -22], [19, -11], [12, -5], [0, -3.6]]).map((p) => U(...p)), 5), (x, y) => (y > -12 ? 0.3 : 0.9), 3.6), MO, { n: 'sphere', sph: [c[0], c[1], 23, 34] });
  furs(cv, [id], (p) => U(...p), sprinkle(-18, -36, 18, -10, 6, 5, 2).filter(([x]) => Math.abs(x) > 11), { a: 1.6, l: 2.8 });
  const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(mirror([[0, -30], [4, -33], [9, -32.4], [12.4, -24], [11.6, -12], [6, -6.4], [0, -5.4]]).map((p) => U(...p)), 4), MOB, { n: 'sphere' });
  furs(cv, [b], (p) => U(...p), sprinkle(-9, -26, 9, -10, 5, 4.6, 8), { a: 1.57, l: 2.4, d: -0.16 });
  // 首の てぬぐい
  arm(-1, U(-20 + S.wind * 2 - S.hit * 1, -27 + S.breath * 0.5), 0.12);
  const H = at(...U(0, -42), S.sway * 0.02 + S.hurt * 0.08, 1);
  // 口もと・はな・ひげ
  for (const d of [-1, 1]) for (const k of [0, 1, 2]) ink(cv, curve([H([d * 5, 3 + k]), H([d * 11, 2.4 + k * 1.8]), H([d * 17, 2 + k * 3])], 4), '#c4b8ac', 1);
  const mz = cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all(mirror([[0, -3], [5.4, -1.4], [7.4, 3], [5.4, 7.6], [0, 8.6]])), 4), MOB, { n: 'sphere' });
  mouth(cv, S, H([0, 6.4]), 2.8, { cat: true, col: '#4a3030' });
  cv.part({ ol: 'line', cast: false }); cv.ell(...H([0, 1.4]), 3.5, 2.9, PINK); cv.crease(H.all([[0, 4], [0, 6]]), 0.3, -0.4, { parts: [mz] });
  for (const d of [-1, 1]) {
    const p = H([d * 7.6, -1.9]);
    if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.4, d); else eye(cv, p[0], p[1], 6, 6, { side: d, white: null, iris: ['#1c1218', '#3a2426', '#7a5444'], pr: 0.62, lid: S.wind || S.hit ? 0.26 : 0.34, arch: 0, tilt: S.wind || S.hit ? 0.22 : -0.05, shut: S.shut, bold: true, hi: [4, 4], hy: 0.1 });
    blush(cv, ...H([d * 10.6, 1.4]), 2.6, 1.5, '#ff8a96', 0.6);
  }
  // ヘルメット
  const h = cv.part({ ol: 'line' }), hc = H([-1, -14]); cv.poly(shape(H.all(mirror([[0, -24.2], [7.4, -22.6], [13.8, -18], [16.4, -10.6], [15, -7.6], [0, -6.4]])), 5), HEL, { n: 'sphere', sph: [hc[0], hc[1], 18, 13] });
  for (const x of [-8.6, 8.6]) cv.crease(curve(H.all([[x * 0.5, -21.4], [x, -15], [x * 1.06, -7]]), 5), 0.6, -0.24, { parts: [h] });
  cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(shape(H.all([[-2.2, -23], [2.2, -23], [2.8, -6], [-2.8, -6]]), 3), HEL, { n: [-0.3, -0.3] });
  cv.glaze(...H([-8, -17]), 4.4, 2, '#ffffff', 0.7, { rot: -0.6, parts: [h] });
  const br = cv.part({ ol: 'line' }); cv.poly(shape(H.all(mirror([[0, -10.2], [10, -10.8], [16.6, -11.8], [19.4, -10.2], [17, -7.4], [9, -6], [0, -5.4]])), 4), HEL, { n: 'sphere', cy: 0.8 }); cv.crease(curve(H.all([[-16, -9.4], [0, -7.6], [16, -9.4]]), 6), 0.4, 0.3, { parts: [br] });
  cv.part({ ol: 'line' }); cv.ell(...H([0, -14]), 4.9, 4.9, steel); cv.part({ ol: 'soft', cast: false }); cv.ell(...H([0, -14]), 3.5, 3.5, LAMP);
  if (sw > 0) pick(cv, at(HR[0], HR[1], rot, 0.92));
  arm(1, HR, -0.1 - Math.max(0, sw) * 0.5);
};
const lampFx = (g, S) => { const p = [-S.hurt * 3 + (S.hurt * 6.4) + S.wind * 1.6 - S.hit * 4, -56 + (S.wind * 3.6 - S.breath * 0.9) + S.down * 16]; g.ell(p[0], p[1], 7.4 + S.breath * 0.6, 7.4 + S.breath * 0.6, '#fff6b8', 0.3, true); g.star(p[0] - 1, p[1] - 1, 2.2 + S.breath * 0.4, '#ffffff', 0.9); };

// ───── 岩もぐら: 岩を ほって すすむ、まんまるの もぐら。長い ツメと ころがる 石
const RM = M6(['#2e1c14', '#472e20', '#664834', '#7f6048', '#9e7e60', '#d0b490'], '#24150e', [-0.42, -0.06, 0.36, 0.74, 0.96]), RMD = M6(['#2a1812', '#3e281c', '#563a2a', '#70503a', '#94725a', '#c8a88c'], '#1a0e0a'), RMF = M6(['#5a3e2c', '#785842', '#94735a', '#ac8c6e', '#c8ac8c', '#ecd8bc'], '#40281c'), ROCK = M6(['#3c3c4c', '#555568', '#74748a', '#9292a6', '#b8b8ca', '#f0f0fa'], '#2c2c3c', [-0.36, 0, 0.34, 0.66, 0.92]), LCLAW = M6(['#7a7264', '#a8a090', '#d4ccbc', '#efe9da', '#ffffff', '#ffffff'], '#443c34');
const rock = (cv, x, y, r, seed) => { const P = Array.from({ length: 9 }, (_, i) => { const a = i * 0.698 + seed, q = r * (0.9 + 0.12 * Math.sin(i * 2.7 + seed * 5)); return [x + Math.cos(a) * q, Math.min(0, y + Math.sin(a) * q)]; }), id = cv.part({ ol: 'line' }); cv.poly(P, ROCK, { n: 'sphere' }); const c = [x - r * 0.1, y - r * 0.2]; for (const i of [0, 3, 6]) cv.crease([c, [mix(c[0], P[i][0], 0.92), mix(c[1], P[i][1], 0.92)]], 0.45, -0.24, { parts: [id] }); cv.crease([[x - r * 0.6, y - r * 0.5], [c[0] - 0.6, c[1] - 0.8]], 0.5, 0.26, { parts: [id] }); cv.crease(curve([[x + r * 0.3, y + r * 0.1], [x + r * 0.5, y + r * 0.36], [x + r * 0.4, y + r * 0.6]], 4), 0.34, -0.4, { parts: [id] }); };
const rockMole = (cv, S) => {
  const U = stand(S, 54, { fwd: 5 }), sw = S.swing, hop = S.hit * 4, up = Math.max(0, -sw) * 12, dn = Math.max(0, sw);
  rock(cv, 0, -6.4, 7, 1.2);
  const arm = (d) => { const s = U(d * 18, -38), h = U(d * (32 - dn * 5), -33 - up + dn * 5), T = at(h[0], h[1], d * (-0.1 - up * 0.03 + dn * 0.34), 1); cv.part({ ol: 'line' }); cv.stroke([s, h], [7, 6], RMD); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 3.4; lock(cv, T([x, 2]), T([x * 1.16 - d * 0.4, 8]), T([x * 1.1 - d * 1.6, 14.4 - Math.abs(i - 1.5)]), 1.9, LCLAW, { ol: 'line', root: false, tip: 0.2, cast: false }); } const id = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-6, -4], [-7.4, 1.4], [-5.6, 4.6], [0, 5.4], [5.6, 4.6], [7.4, 1.4], [6, -4], [0, -6.4]]), 4), RMD, { n: 'sphere' }); for (const x of [-3.4, 0, 3.4]) cv.crease(T.all([[x, 1], [x, 4.8]]), 0.4, -0.4, { parts: [id] }); };
  // 足
  for (const d of [-1, 1]) { const p = [d * (11 + S.down * 5), -6.4]; cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 5.6, 4, RMF, { rot: d * 0.2 }); for (const k of [-3, 0, 3]) fang(cv, p[0] + k, p[1] + 1.6, 1, 2.6, 1, LCLAW); }
  arm(1); arm(-1);
  const id = cv.part({ ol: 'line' }), c = U(-2, -33); cv.poly(tufted(shape(mirror([[0, -54.6], [12, -52.6], [21, -45], [25, -33], [23, -20], [15, -11], [0, -7.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] ? 1 : 0.6), 3.8), RM, { n: 'sphere', sph: [c[0], c[1], 26, 25] });
  furs(cv, [id], (p) => U(...p), sprinkle(-18, -46, 20, -14, 7, 6, 3), { a: 1.4, l: 3, d: -0.18 });
  // かおの あかるい 毛
  const f = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape([U(-21, -42), U(-12, -50), U(0, -50), U(6, -43), U(4, -32), U(-6, -24), U(-20, -26)], 4), 1.2, 3.4), RMF, { n: 'sphere' });
  const b = cv.part({ ol: 'none', clip: [id, f], cast: false }); cv.poly(tufted(shape([U(-8, -24), U(4, -26), U(14, -21), U(12, -10), U(0, -6), U(-10, -10)], 4), 1.2, 3.4), RMF, { n: 'sphere' }); furs(cv, [b], (p) => U(...p), sprinkle(-4, -20, 10, -11, 5, 4, 7), { a: 1.57, l: 2.2, d: -0.16 });
  // はなづら（ひだりへ つきでる）
  const H = at(...U(-11, -36), S.sway * 0.02 + S.hit * 0.08 - S.wind * 0.08, 1);
  if (S.open > 0.3) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-7, 4], [3, 3], [5, 6], [0, 8 + S.open * 2.4], [-6, 7.4 + S.open * 2]]), 3), M6(['#2a0a1a', '#4a1226', '#701c34', '#94304a', '#b84a62', '#d86a80']), { n: [0, 0] }); }
  for (const k of [0, 1, 2]) ink(cv, curve([H([-2, 1 + k * 1.4]), H([5, 1 + k * 2.4]), H([11, -1 + k * 4])], 4), '#e8d8c0', 1);
  const sn = cv.part({ ol: 'soft', cast: true }); cv.poly(shape(H.all([[-9, -4.4], [-2, -6.4], [6, -4.6], [8, 0.6], [4.6, 5], [-3, 5.6], [-9, 3.6]]), 4), RMD, { n: 'sphere' }); cv.crease(curve(H.all([[-7, 3.4], [-1, 4], [4, 2.6]]), 4), 0.4, -0.5, { parts: [sn] });
  cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-7.4, -5], [-11.4, -4.2], [-12.4, 0], [-10.6, 3.6], [-7, 3.4], [-6, -1]]), 4), PINK, { n: 'sphere' }); cv.glaze(...H([-9.6, -2.6]), 1.4, 1, '#ffffff', 0.8);
  for (const d of [-1, 1]) { const p = U(d < 0 ? -9.4 : 5.4, -45.4); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2, -d); else eye(cv, p[0], p[1], 4.6, 4.8, { side: d, white: null, iris: ['#120c10', '#241a1c', '#5a4438'], pr: 0.7, lid: S.wind || S.hit ? 0.26 : 0.06, tilt: S.wind || S.hit ? 0.3 : 0, arch: 0, shut: S.shut, bold: false, hi: [4, 4], hy: 0.4 }); cv.part({ ol: 'none', cast: false }); const q = U(d < 0 ? -9.4 : 5.4, -50.4); cv.stroke([[q[0] - 2.8, q[1] + (d > 0 ? 0.8 : -0.4)], [q[0] + 2.8, q[1] + (d < 0 ? 0.8 : -0.4)]], [1, 0.8], RMD); }
  blush(cv, ...U(2, -39), 2.4, 1.4, '#ff8a80', 0.4);
  rock(cv, -31, -10 - hop, 9.8, 0.4); rock(cv, 30.6, -9.4 - hop * 1.3, 9.4, 2.4);
  if (hop > 2) for (const [x, y, r] of [[-20, -22, 2.4], [20, -24, 2], [-40, -26, 2]]) rock(cv, x, y, r, x);
};
const chipFx = (g, S) => { for (const [x, y, p] of [[-42, -4, 0], [42, -4, 0.5], [14, -2, 0.75]]) { const k = (S.t + p) % 1; g.ell(x, y - k * 3, 1.6 + k * 1.6, 1.1 + k, '#e6d6bc', 0.5 * (1 - k), true); } };

// ───── 星くずモグラ: 星くずの 山の 上で うっとり。大きな ピンクの はな、つめの 先に 星の かけら
const DM = M6(['#2c1a32', '#402a44', '#583c5a', '#725476', '#94729a', '#ccb0d0'], '#201426', [-0.42, -0.06, 0.36, 0.74, 0.96]), DMB = M6(['#5c4262', '#765a7c', '#8e7292', '#a68caa', '#c6b0ca', '#f4e6f6'], '#40304a'), DMD = M6(['#261a2c', '#382640', '#4e3854', '#684e6e', '#8c7092', '#c4acc8'], '#180f1e'), STARD = M6(['#b88428', '#dcac3c', '#fad45c', '#ffe88c', '#fff8c8', '#ffffff'], '#6a4a16'), BONEW = M6(['#80786c', '#aea698', '#dcd4c6', '#f4efe4', '#ffffff', '#ffffff'], '#4a4440');
const dustMole = (cv, S) => {
  const U = stand(S, 64, { fwd: 3, sq: 0.24 }), sw = S.swing, th = S.hit;
  // 星くずの 山（うしろ）
  const heap = (y0, k) => { const id = cv.part({ ol: 'line' }), P = []; for (let i = 0; i <= 22; i++) { const u = i / 22 * 2 - 1; P.push([u * 45, y0 * Math.sqrt(Math.max(0, 1 - u * u * 0.98)) - (i % 2 ? k : 0)]); } cv.poly([...P, [40, 0], [-40, 0]], STARD, { n: 'sphere', cy: 0.7 }); return id; };
  heap(-12.6, 1.2);
  const arm = (d) => { const s = U(d * 24, -36), h = U(d * (37 + S.wind * 1 - th * 3), -27 - Math.max(0, -sw) * 10 - th * 9), T = at(h[0], h[1], d * -(0.62 - th * 1.5 + S.wind * -0.5), 1); const id = cv.part({ ol: 'line' }); cv.stroke([s, [mix(s[0], h[0], 0.5) + d, mix(s[1], h[1], 0.5) - 1.4], h], [8, 7, 5.4], DMD); furs(cv, [id], (p) => p, [[mix(s[0], h[0], 0.4), mix(s[1], h[1], 0.4)], [mix(s[0], h[0], 0.7), mix(s[1], h[1], 0.7) + 2]], { a: 1.2, l: 3, d: 0.2 }); for (const [x, L] of [[-3.6, 11], [3.6, 11], [0, 14.6]]) lock(cv, T([x * 0.8, 1]), T([x * 1.3, 7]), T([x * 1.1 - d * 1.4, L]), 2.2, BONEW, { ol: 'line', root: false, tip: 0.2, cast: false }); cv.part({ ol: 'line' }); cv.ell(h[0], h[1], 5.6, 5, DMD); if (th < 0.5) { const p = T([-d * 3, 12.4]); cv.glaze(p[0], p[1], 6, 6, '#fff0a0', 0.4); cv.part({ ol: 'line', cast: false }); cv.poly(starFive(p[0] + d * -2, p[1] + 2.6 - S.breath * 0.6, 4.6, S.sway * 0.12), STARD, { n: 'bevel', bw: 1.6 }); } };
  arm(-1); arm(1);
  const id = cv.part({ ol: 'line' }), c = U(-3, -38); cv.poly(tufted(shape(mirror([[0, -66], [13, -63.6], [25, -54], [32, -40], [31, -25], [22, -13], [0, -9]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] - 6 ? 1.1 : 0.5), 4), DM, { n: 'sphere', sph: [c[0], c[1], 33, 30] });
  for (const [x, r] of [[0.6, 0.2], [-0.6, -0.1]]) lock(cv, U(x, -64), U(x + r * 6, -67), U(x + r * 16 + S.sway * 0.7, -68.4), 1.5, DM, { ol: 'line', tip: 0.2, cast: false });
  furs(cv, [id], (p) => U(...p), sprinkle(-26, -58, 26, -18, 9, 7, 11).filter(([x, y]) => Math.abs(x) > 17 || y < -54), { a: 1.5, l: 3.2, d: -0.18 });
  for (const [x, y, r] of [[-24, -46, 1.5], [-20, -56, 1.1], [23, -49, 1.6], [27, -34, 1.2], [-28, -33, 1.2], [17, -58, 1]]) { const p = U(x, y); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(starFive(p[0], p[1], r * (1.2 + 0.3 * Math.sin((S.t + x * 0.1) * 6.283)), 0), STARD, { n: [-0.3, -0.5] }); }
  const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(mirror([[0, -43], [9, -42], [17, -36], [19.4, -27], [15, -17], [0, -12.4]]).map((p) => U(...p)), 4), DMB, { n: 'sphere' }); furs(cv, [b], (p) => U(...p), sprinkle(-14, -34, 14, -17, 7, 5, 5), { a: 1.57, l: 2.6, d: -0.15 });
  // 足（ピンク）
  for (const d of [-1, 1]) { const x = d * (14 + S.down * 3), i = cv.part({ ol: 'line' }); cv.ell(x, -10.6, 5.6, 3.6, HAND); for (const k of [-2, 2]) cv.crease([[x + k, -11], [x + k * 1.2, -8]], 0.36, -0.42, { parts: [i] }); }
  const H = at(...U(0, -48), S.sway * 0.02 + S.hurt * 0.06, 1);
  for (const d of [-1, 1]) for (const k of [0, 1, 2]) ink(cv, curve([H([d * 6, 5 + k]), H([d * 13, 4.4 + k * 2]), H([d * 20, 3 + k * 4])], 4), '#d8c8dc', 1);
  mouth(cv, S, H([0, 11.4]), 3, { cat: true, col: '#3a2440' });
  cv.part({ ol: 'line', cast: true }); cv.poly(shape(H.all(mirror([[0, -4], [5, -2.6], [7.4, 2.4], [5, 7.6], [0, 9]])), 4), PINK, { n: 'sphere' }); cv.glaze(...H([-2.8, 0]), 2.2, 1.6, '#ffffff', 0.85, { rot: -0.6 }); for (const d of [-1, 1]) dot(cv, ...H([d * 2, 6]), 0.7, 0.9, '#b8486a');
  // いつもは うっとり 目を とじて いる（まばたきの コマで ひらく）
  for (const d of [-1, 1]) { const p = H([d * 12, -4]); if (S.hurt) ouch(cv, p[0], p[1], 3, d); else if (S.shut && !S.down) eye(cv, p[0], p[1], 6.6, 6.6, { side: d, iris: ['#4a2a6a', '#8a5cc0', '#dcb8ff'], pr: 0.44, lid: 0.12, ir: 0.86, bold: true }); else { const up = S.wind || S.hit ? -1 : 1, q = curve(H.all([[d * 12 - 4.4, -4.6], [d * 12, -4.6 + 2.6 * up], [d * 12 + 4.4, -4.6]]), 6); cv.part({ ol: 'none', cast: false }); cv.stroke(q, q.map((_, i) => 0.7 + 0.5 * Math.sin(Math.PI * i / (q.length - 1))), DMI, { n: [0, 0] }); for (const k of [0.4, 1]) ink(cv, [H([d * (12 + 4.4 * k), -4.6 + 2.6 * up * (1 - k * k)]), H([d * (12 + 5.6 * k + 0.6), -3 + 2.6 * up * (1 - k * k)])], '#1a1020', 2); } blush(cv, ...H([d * 15.4, 1.6]), 3.2, 1.9, '#ff8ab0', 0.5); }
  // 手まえの 星くず
  { const q = cv.part({ ol: 'line' }), P = []; for (let i = 0; i <= 26; i++) { const u = i / 26 * 2 - 1; P.push([u * 47, -(5.4 + 2.2 * Math.sin(i * 1.9)) * Math.sqrt(Math.max(0, 1 - u * u)) - 0.6]); } cv.poly([...P, [42, 0], [-42, 0]], STARD, { n: 'sphere', cy: 0.8 }); for (const [x, y, r, a] of [[-30, -4.4, 4, 0.2], [-9, -4, 3.4, -0.3], [13, -4.6, 4.2, 0.4], [32, -4, 3.4, 0], [2, -7, 2.4, 0.1]]) { cv.part({ ol: 'soft', cast: false }); cv.poly(starFive(x, y, r, a), M6(['#d8a43c', '#f4cc58', '#ffe890', '#fff6c4', '#ffffff', '#ffffff'], '#8a6420'), { n: 'bevel', bw: 1.4 }); } }
};
const DMI = M6(['#120a18', '#1a1020', '#1a1020', '#241630', '#241630', '#241630']);
const starFive = (x, y, r, rot = 0) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + rot + (i * Math.PI) / 5, R = i % 2 ? r * 0.5 : r; return [x + Math.cos(a) * R, Math.min(0, y + Math.sin(a) * R)]; });
const dustFx = (g, S) => { for (const [x, y, r, p] of [[-34, -20, 2, 0], [36, -14, 1.8, 0.4], [-16, -14, 1.5, 0.7], [20, -72, 1.8, 0.2], [-30, -64, 1.6, 0.55]]) g.star(x, y, r * (0.3 + 0.8 * Math.sin(((S.t + p) % 1) * Math.PI)), '#fff6c0'); if (S.hit) for (let i = 0; i < 12; i++) g.star(-44 + i * 8, -50 - Math.sin(i * 0.52) * 16 + (i % 3) * 4, 1.4 + (i % 3) * 0.9, i % 2 ? '#ffe070' : '#fffbe0'); };

// ───── ツノうさぎ: ひたいの 金の ツノが じまん。ふっくら まるい 体と 赤い ひとみ
const TU = M6(['#80644a', '#ac8e6e', '#d0ba9c', '#e8d8c0', '#f8efe0', '#ffffff'], '#523c30', [-0.42, -0.08, 0.28, 0.72, 0.96]), TUB = M6(['#b8a48c', '#dccbb4', '#f2e8d8', '#fdf8f0', '#ffffff', '#ffffff'], '#6a5648'), TEAR = M6(['#c04c6c', '#e47490', '#ff9cb0', '#ffbcc8', '#ffdce2', '#ffffff'], '#7a2c46');
const hornBun = (cv, S) => {
  const U = stand(S, 50, { fwd: 6, b: 1.1, low: 4.4 }), k = S.down;
  const H = at(...U(0, -34), S.wind * 0.0 + S.hurt * 0.1 + S.sway * 0.016, 1), hy = S.hit * 3;
  const T = at(H([0, 0])[0], H([0, 0])[1] + hy, H.rot, 1);
  // 耳
  for (const d of [-1, 1]) { const R = at(...T([d * 8, -9]), T.rot + d * (0.1 + S.hurt * 0.5 + k * 0.9 - S.wind * 0.16 + S.hit * 0.5) + (d < 0 ? S.ear : S.ear2) * 0.1 * d), id = cv.part({ ol: 'line' }), L = 17; cv.poly(shape(R.all([[-3.6, 3], [-4.7, -L * 0.42], [-3.4, -L * 0.86], [0, -L], [3.4, -L * 0.86], [4.7, -L * 0.42], [3.6, 3]]), 4), TU, { n: 'sphere' }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(R.all([[-2, 0], [-2.8, -L * 0.42], [-1.6, -L * 0.8], [0, -L * 0.86], [1.8, -L * 0.8], [2.8, -L * 0.42], [2, 0]]), 4), TEAR, { n: [0.1, 0.1] }); }
  // 足
  for (const d of [-1, 1]) { const x = d * (10.4 + k * 4), id = cv.part({ ol: 'line' }); cv.poly(shape([[x - 6.4, -1.6], [x - 5, -6], [x, -7.6], [x + 5, -6], [x + 6.4, -1.6], [x + 4.4, 0], [x - 4.4, 0]], 4), TU, { n: 'sphere' }); for (const q of [-1.8, 1.8]) cv.crease([[x + q, -3.8], [x + q * 1.2, -0.4]], 0.36, -0.42, { parts: [id] }); }
  // 体
  const id = cv.part({ ol: 'line' }), c = U(-2, -20); cv.poly(tufted(shape(mirror([[0, -36], [11, -34], [15, -27], [18.6, -18], [17.4, -9], [11, -4], [0, -3.4]]).map((p) => U(...p)), 5), (x, y, nx) => (Math.abs(nx) > 0.6 ? 1 : 0.2), 3.4), TU, { n: 'sphere', sph: [c[0], c[1], 20, 18] });
  const b = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -24], [7, -23], [11, -16], [9.4, -8], [0, -4.6]]).map((p) => U(...p)), 4), 0.9, 3), TUB, { n: 'sphere' }); furs(cv, [id, b], (p) => U(...p), [[-14, -18], [-15, -12], [13, -18], [14, -12], [-4, -12], [0, -14], [4, -12], [-2, -8], [2, -8]], { a: 1.57, l: 2.4 });
  // 前足
  for (const d of [-1, 1]) { const a = U(d * 9.4, -20), h = U(d * (6 + S.wind * 1), -13 - S.hit * 3), i = cv.part({ ol: 'soft' }); cv.stroke([a, [mix(a[0], h[0], 0.5) + d * 1.6, mix(a[1], h[1], 0.5)], h], [3.8, 3.6, 3], TU); for (const q of [-0.9, 0.9]) cv.crease([[h[0] + q, h[1] + 0.6], [h[0] + q, h[1] + 2.6]], 0.3, -0.4, { parts: [i] }); }
  // 頭
  const hd = cv.part({ ol: 'line' }), hc = T([-1, -1]); cv.poly(tufted(shape(T.all(mirror([[0, -11.6], [8, -10.8], [13.6, -5], [14.6, 1.6], [11, 7.6], [5, 10.4], [0, 10.8]])), 5), (x, y) => (y > hc[1] + 1 && Math.abs(x - hc[0]) > 7 ? 1.5 : 0.1), 3), TU, { n: 'sphere', sph: [hc[0], hc[1], 17, 13.6] });
  furs(cv, [hd], T, [[-11, 2], [-9.6, 5], [11, 2], [9.6, 5], [-4, -8], [4, -8]], { a: 1.57, l: 2 });
  cv.part({ ol: 'none', clip: hd, cast: false }); cv.poly(shape(T.all(mirror([[0, 2.4], [4, 3], [6, 6.4], [3.4, 9.6], [0, 10]])), 4), TUB, { n: 'sphere' });
  for (const d of [-1, 1]) {
    const p = T([d * 6.6, 0.6]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, d); else eye(cv, p[0], p[1], 6.8, 8.4, { side: d, iris: ['#8a2230', '#dc5058', '#ffa8a4'], pr: 0.42, lid: 0.04 + (S.wind || S.hit ? 0.18 : 0), tilt: S.wind || S.hit ? 0.24 : 0, ir: 0.88, look: [-d * 0.1, 0.05], shut: S.shut, bold: true, rim: '#3a1c24' });
    blush(cv, ...T([d * 10.4, 5]), 2.4, 1.4, '#ff90a4', 0.55); for (const q of [0, 1]) ink(cv, curve([T([d * 5, 6 + q]), T([d * 10, 6 + q * 1.8]), T([d * 15, 5 + q * 3])], 4), '#fffdf8', 1);
    if (S.wind || S.hit) { cv.part({ ol: 'none', cast: false }); cv.stroke(T.all([[d * 3.4, -4], [d * 9.6, -6.4]]), [1, 0.5], M6(['#6a5040', '#8a6e54', '#8a6e54', '#a88c70', '#a88c70', '#a88c70']), { n: [0, 0] }); }
  }
  mouth(cv, S, T([0, 7]), 1.9, { cat: true, col: '#6a4048' }); cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[-1.9, 4], [1.9, 4], [1.2, 5.6], [0, 6.4], [-1.2, 5.6]]), 2), PINK, { n: 'sphere' });
  // ひたいの ふさ と ツノ（ねじれた すじ）
  { const P = [[-3, -7], [-2.4, -13], [0, -20 - S.wind * 0.6], [2.4, -13], [3, -7]], i = cv.part({ ol: 'line' }); cv.poly(shape(T.all(P), 2), gold, { n: 'sphere' }); for (const [y, w] of [[-9.6, 2.7], [-12.4, 2.1], [-15, 1.5]]) cv.crease(curve(T.all([[-w, y + 1.2], [0, y + 0.8], [w, y - 0.8]]), 4), 0.4, -0.36, { parts: [i] }); cv.glaze(...T([-0.8, -14]), 0.8, 2.6, '#ffffff', 0.7); }
  for (const [x, r] of [[-3.4, -0.5], [3.4, 0.5], [0, 0.06]]) lock(cv, T([x * 0.6, -9.4]), T([x, -7]), T([x * 1.3 + r, -4.6 - Math.abs(r)]), 2, TUB, { ol: 'soft', tip: 0.3 });
};
const hornFx = (g, S) => { const k = S.sway * 0.4; g.star(1 + k + S.hurt * 3 - S.hit * 4, -52 - S.breath * 1 + S.hurt * 2.4 + S.wind * 4.4 + S.hit * 2 + S.down * 12, S.wind ? 4 : 1.8 + S.breath * 0.9, '#fff2b0'); };

// ───────────── 鳥 ─────────────
// ───── 砂ハゲタカ: はだかの ももいろの 首、ふわふわの えりまき。よこ目で 獲物を さがす
const VU = M6(['#24160e', '#38241a', '#523828', '#6e4e38', '#94704e', '#cca880'], '#160c08'), VUL = M6(['#3e2a1c', '#5a3e2a', '#7a583c', '#9a7450', '#c09a70', '#ecd0a8'], '#22140c'), RUFF = M6(['#8c7c68', '#bcaa90', '#e4d6be', '#f6eedc', '#ffffff', '#ffffff'], '#4e4030'), BALD = M6(['#8a3e40', '#b45a58', '#d87c74', '#ee9c90', '#ffc4b8', '#ffeae2'], '#54202a'), VBEAK = M6(['#8a7854', '#b8a478', '#e0d0a4', '#f6ecce', '#ffffff', '#ffffff'], '#4a3c28'), TALON = M6(['#140e0e', '#221a18', '#342a26', '#4c403a', '#7a6c64', '#c0b4aa'], '#0a0606');
const vulture = (cv, S) => {
  const U = hover(S, { b: 1.2, drop: 5, fwd: 2.6 }), a = -0.5 - S.flap * 0.2 - S.wind * 0.34 + S.hit * 0.42 + S.down * 1.1;
  // おばね
  for (const x of [-7, 7, -3.6, 3.6, 0]) { const i = cv.part({ ol: 'line' }), y = Math.min(-1.4, U(0, -7 + Math.abs(x) * 0.2)[1]); cv.stroke([U(x * 0.5, -22), U(x * 0.9, -14), [U(x * 1.2 + S.sway * 0.6, 0)[0], y]], [4, 3.6, 1.6], x ? VU : VUL); cv.crease([U(x * 0.6, -20), [U(x * 1.1, 0)[0], y - 2]], 0.3, -0.3, { parts: [i] }); }
  // つばさ
  for (const d of [-1, 1]) { const r = U(d * 12, -50); wing(cv, r, a, 43.5, d, { m: VU, m2: VUL, m3: VU, tip: TALON, n: 9, sweep: 1.42, bias: d > 0 ? -0.05 : 0.02 }); }
  // 足
  for (const d of [-1, 1]) { const h = U(d * 7, -23), f = [h[0] + d * (1 + S.down * 5) - S.hit * 5, Math.min(-3.4, h[1] + 18 - S.hit * 4)]; cv.part({ ol: 'line' }); cv.stroke([h, [mix(h[0], f[0], 0.4) + d, mix(h[1], f[1], 0.4)]], [5, 3.4], VUL); cv.part({ ol: 'line' }); cv.stroke([[mix(h[0], f[0], 0.4) + d, mix(h[1], f[1], 0.4)], f], [2.2, 1.8], RUFF); for (const k of [-1, 0, 1]) lock(cv, f, [f[0] + k * 3.4, f[1] - 0.4], [f[0] + k * 4.8 - S.hit, Math.min(0, f[1] + 3.2)], 1.7, TALON, { ol: 'line', root: false, tip: 0.2 }); }
  // どう
  const id = cv.part({ ol: 'line' }), c = U(-1, -40); cv.poly(tufted(shape(mirror([[0, -57], [9, -56], [15.4, -48], [16, -38], [12, -27], [6, -20.6], [0, -19]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] + 4 ? 1.2 : 0.2), 3.4), VU, { n: 'sphere', sph: [c[0], c[1], 18, 21] });
  for (const [y, n] of [[-42, 4], [-37, 5], [-32, 4], [-27, 3]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 5.6, p = U(x, y); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([[p[0] - 2.5, p[1] - 1.8], [p[0] + 2.5, p[1] - 1.8], [p[0] + 1.6, p[1] + 1.4], [p[0], p[1] + 2.8], [p[0] - 1.6, p[1] + 1.4]], 3), VU, { n: 'sphere', bias: 0.1 }); }
  // 首（はだか。S字）→ えりまき
  const hd = U(-9 - S.hit * 9 + S.wind * 4, -73 + S.hit * 7 + S.wind * 4 + S.down * 9), P = curve([U(2, -54), U(1 - S.hit * 3, -61), [mix(U(0, 0)[0], hd[0], 0.62), mix(U(0, -60)[1], hd[1], 0.5)], [hd[0] + 2.4, hd[1] + 4]], 6), nid = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 4.6 - (i / P.length) * 0.8), BALD); for (let i = 4; i < P.length - 2; i += 3) cv.crease([[P[i][0] - 3.4, P[i][1] + 0.4], [P[i][0] + 3.4, P[i][1] - 0.8]], 0.4, -0.26, { parts: [nid] });
  { const l = [[-17, -51, 5.4], [17, -51, 5.4], [-12, -54.6, 5.6], [12, -54.6, 5.6], [-6, -55, 5.6], [7, -55, 5.6], [-14, -48, 5], [14, -48, 5], [-9, -48.4, 5.6], [9, -48.4, 5.6], [-3, -48, 5.8], [3.6, -47.6, 5.8], [0, -52, 5.6]], r = cv.part({ ol: 'line' }); for (const [x, y, q] of l) { const p = U(x, y); cv.ell(p[0], p[1], q, q * 0.9, RUFF, { bulge: 0.72 }); } for (const [x, y] of [[-15, -50], [-9.4, -47], [-3.4, -46.4], [3, -46], [9, -47], [14.6, -50], [-6, -53], [6, -53], [0, -50.4]]) cv.crease(curve([U(x - 2.8, y - 1), U(x, y + 1.6), U(x + 2.8, y - 1)], 4), 0.42, -0.34, { parts: [r] }); }
  // 頭（ひだりむき）
  const T = at(hd[0], hd[1], S.hit * -0.16 + S.wind * 0.12 - S.hurt * 0.14 + S.sway * 0.02, 1.02);
  for (const [x, y, q, w] of [[6, -6, 11, -7], [7.4, -2.6, 13, -1]]) lock(cv, T([x, y]), T([x + 2.4, y - 1.6]), T([q + S.sway * 0.5, w]), 1.1, VU, { ol: 'line', tip: 0.3, cast: false });
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-6, 2.4], [-14, 3.4 + S.open * 2.4], [-17, 4 + S.open * 3.4], [-12, 6 + S.open * 2.4], [-4, 5.6]]), 3), VBEAK, { n: 'sphere', bias: -0.1 }); }
  const h = cv.part({ ol: 'line' }), hc = T([-1, -1]); cv.poly(shape(T.all([[-7.6, -2.6], [-5, -7], [0, -8.8], [5.4, -7.4], [8.4, -2.6], [7.6, 3], [3.4, 6.6], [-2, 6.4], [-7, 4]]), 4), BALD, { n: 'sphere', sph: [hc[0], hc[1], 10.4, 9.6] }); for (const l of [[[2, 3.6], [5, 2.2]], [[1.4, 5], [4.4, 4.2]], [[-3, -7.4], [1, -7.8]]]) cv.crease(T.all(l), 0.36, -0.28, { parts: [h] });
  const bk = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-6, -3.6], [-12, -3.8], [-18, -2.4], [-21.4, 0.8], [-21.6, 5], [-20, 7], [-18.6, 3.8], [-14, 3.2], [-6, 3.6]]), 4), VBEAK, { n: 'sphere' }); cv.part({ ol: 'none', clip: bk, cast: false }); { const p = T([-21.4, 5]); cv.ell(p[0], p[1], 3.6, 4.6, TALON); } cv.crease(T.all([[-17, 1.6], [-7, 1.8]]), 0.4, -0.4, { parts: [bk] }); dot(cv, ...T([-10, -1.4]), 1.1, 0.6, '#4a3c28', 0.1);
  { const p = T([-1.6, -1.8]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.6, 1); else eye(cv, p[0], p[1], 5.8, 5.4, { side: 1, iris: ['#8a5a14', '#e8b030', '#ffee9a'], pr: 0.44, lid: 0.36, tilt: 0.12, ir: 0.8, shut: S.shut, bold: true, look: [-0.3, 0], white: '#fff8e4' }); cv.part({ ol: 'soft' }); cv.poly(shape(T.all([[-6, -3.2], [-3, -5.6], [2.6, -5.2], [2, -3.8], [-2, -4]]), 3), BALD, { n: 'sphere', bias: -0.18 }); }
};
const vulFx = (g, S) => { if (S.hit) for (const d of [-1, 1]) g.line(curve([[d * 20 - 6, -14], [d * 32 - 6, -10], [d * 40 - 6, -20]], 6), '#fff0d0', 0.8 * S.hit, 2); };

// ───── ひばなドリ: ほのおの 羽の 小鳥。頭の 火が ろうそくの ように ゆれる。元気いっぱい
const EB = M6(['#a83a14', '#d8581e', '#f87a34', '#ff9c54', '#ffc88c', '#fff0d0'], '#64200c'), EBY = M6(['#d8881c', '#f2b038', '#ffd462', '#ffe794', '#fff8cc', '#ffffff'], '#8a4a10');
const ember = (cv, S) => {
  const U = hover(S, { b: 1.8, drop: 5.6, dive: -3 }), k = S.sway, f = S.flap * 0.2 + S.wind * -0.5 + S.hit * 0.4 + S.down * -0.5;
  // お（火）
  for (const [x, a, L] of [[-3, 1.9, 12], [3.4, 1.24, 12], [0.4, 1.57, 14.6]]) flame(cv, U(x, -15.4), a + k * 0.06, Math.max(5, Math.min(L, -U(0, -15.4)[1] - 0.4)), 10, k * (x ? 0.8 : -0.6));
  // つばさ（火の 羽 4まい）
  for (const d of [-1, 1]) for (const [a, L, w, y] of [[0.34, 20, 9, -28], [-0.62, 24, 9.4, -34], [0.04, 26, 9.4, -31], [-0.28, 27, 9.4, -33]]) { const A = a - f; flame(cv, U(d * 7.6, y), d > 0 ? A : Math.PI - A, S.down ? L * 0.8 : L, w, (d > 0 ? 1 : -1) * (S.sway2 * 0.7 + 0.2)); }
  // あたまの 火
  flame(cv, U(-4.6, -44), -1.9 + k * 0.08, 10, 6.4, k); flame(cv, U(4.6, -44), -1.24 + k * 0.08, 10, 6.4, k); flame(cv, U(0, -43), -1.6 + k * 0.07, 17 + S.ear * 1.6 + S.hit * 3 - S.down * 5, 11, k);
  // どう
  const id = cv.part({ ol: 'line' }), c = U(-1, -24); cv.poly(tufted(shape(mirror([[0, -35], [8, -34], [12.4, -26], [11.6, -18], [6, -12.6], [0, -11.4]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] ? 0.9 : 0.1), 2.8), EB, { n: 'sphere', sph: [c[0], c[1], 14, 13] });
  const b = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -29], [5.6, -28], [8, -22], [5.6, -16], [0, -13.6]]).map((p) => U(...p)), 4), 0.7, 2.6), EBY, { n: 'sphere' }); for (const [x, y] of [[-3, -23], [0, -21.6], [3, -23], [-1.6, -18.6], [1.6, -18.6]]) cv.crease(curve([U(x - 1.3, y - 0.7), U(x, y + 0.6), U(x + 1.3, y - 0.7)], 3), 0.3, -0.26, { parts: [b] });
  for (const d of [-1, 1]) for (const q of [-1.4, 0, 1.4]) lock(cv, U(d * 4, -12), U(d * 4 + q, -10), U(d * 4 + q * 1.6, -8), 1.1, EBY, { ol: 'line', root: false, tip: 0.3 });
  // かお
  const H = at(...U(0, -38), S.sway * 0.04 + S.hurt * 0.12 + S.down * 0.16, 1), h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(tufted(shape(H.all(mirror([[0, -9.4], [6.4, -8.4], [10.4, -2.6], [9.8, 3.4], [6, 7.6], [0, 9]])), 5), (x, y) => (y > hc[1] + 2 ? 1 : 0.1), 2.8), EB, { n: 'sphere', sph: [hc[0], hc[1], 12, 11] });
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 4.4, -0.4]), 5.8, 7, d, { iris: ['#4a1a10', '#b84a1c', '#ffb45a'], pr: 0.5, lid: 0.02, tilt: 0.04, pupil: 'round' }); blush(cv, ...H([d * 7.4, 3.8]), 1.8, 1.1, '#ff5a6a', 0.5); }
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-1.8, 4], [1.8, 4], [0, 6 + S.open * 2.6]]), 2), M6(['#7a2018', '#a83424', '#c84a34', '#dc6a50', '#f0987c', '#ffd0bc']), { n: 'sphere' }); }
  cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.4, 3], [0, 1.4], [2.4, 3], [0, 6.2]]), 3), EBY, { n: 'sphere' });
};
const emberFx = embers([[-30, -14, 2, 0], [28, -48, 2.4, 0.4], [18, -4, 1.8, 0.7], [-24, -46, 1.6, 0.2], [30, -20, 1.5, 0.85]]);

// ───── 星読みフクロウ: 星の ひとみで 夜空を よむ、大きな 物知り。つばさを たたんで どっしり すわる
const OW = M6(['#141c3c', '#1e2a56', '#2c3e74', '#405694', '#6680be', '#a8c0f0'], '#0a1024'), OWD = M6(['#0e142c', '#16203e', '#202e58', '#304274', '#4e659c', '#8aa2d4'], '#080c1c'), OWF = M6(['#3a4c80', '#5468a2', '#7288c0', '#94a8d8', '#c0d0f0', '#ffffff'], '#1c2850'), TAN = M6(['#8a7850', '#aa986c', '#c8b68a', '#dccea8', '#f2e8cc', '#ffffff'], '#50422c'), OFOOT = M6(['#8a4a12', '#b4681c', '#dc8c30', '#f4ac50', '#ffd490', '#ffffff'], '#50280a'), OGOLD = M6(['#c88c18', '#e8b028', '#ffd03c', '#ffe26c', '#fff2b0', '#ffffff'], '#6a4a10');
const OWM = M6(['#1a2650', '#28386c', '#3a5088', '#5470ac', '#7a96ce', '#b4c8f0'], '#0e1630');
const owl = (cv, S) => {
  const U = stand(S, 84, { fwd: 4, sq: 0.22 }), op = S.raise * 0.42 + S.wind * 0.1 + S.hit * 0.1 + (S.idle ? Math.max(0, S.flap) * 0.03 : 0);
  // おばね
  for (const x of [-6, 6, 0]) { cv.part({ ol: 'line' }); cv.stroke([U(x, -20), [U(x * 1.4, 0)[0], -3.4]], [5, 3.4], OWD); }
  // つばさ（ひらく 時は 外へ）
  const wingF = (d) => {
    const a = op * 1.1 - S.down * 0.12, R = (x, y) => { const p = [d * (x - 22), y + 60], c = Math.cos(a * -d), s = Math.sin(a * -d); return U(d * 22 + p[0] * c - p[1] * s, -60 + p[0] * s + p[1] * c); };
    for (const [i, x, y] of [[0, 44, -17], [1, 39, -14.6], [2, 34, -13.6], [3, 29, -14]]) { const id = cv.part({ ol: 'line', cast: false }); cv.stroke([R(30 + (3 - i) * 1.6, -44), R(mix(34, x, 0.5) + 1, -30), R(x, y)], [4.6, 4.8, 2.4], OWD); cv.crease([R(32 + (3 - i) * 1.4, -40), R(x, y - 1)], 0.36, -0.34, { parts: [id] }); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([R(mix(33, x, 0.72), -24), R(x, y)], 5, OWM, { bias: 0 }); }
    const id = cv.part({ ol: 'line' }), c = R(33, -46); cv.poly(shape([R(20, -61), R(29, -61), R(37, -54), R(41.6, -42), R(43, -30), R(37, -26), R(31, -27), R(26, -30), R(21, -42)], 4), OW, { n: 'sphere', sph: [c[0], c[1], 15, 20], bias: d > 0 ? -0.05 : 0 });
    for (const [y, x0, x1] of [[-47, 25, 39], [-40, 25, 41], [-33, 26, 42]]) for (let x = x0; x < x1; x += 4.6) { cv.part({ ol: 'none', clip: id, cast: false }); const p = R(x + 2, y); cv.poly(shape([[p[0] - 2.3, p[1] - 1.6], [p[0] + 2.3, p[1] - 1.6], [p[0] + 1.4, p[1] + 1.6], [p[0], p[1] + 2.8], [p[0] - 1.4, p[1] + 1.6]], 3), OWM, { n: 'sphere', bias: 0 }); }
  };
  wingF(-1); wingF(1);
  for (const d of [-1, 1]) { const x = d * (9.4 + S.down * 3); for (const k of [-3.6, 3.6, 0]) { cv.part({ ol: 'line' }); lock(cv, [x + k * 0.4, -6], [x + k, -4], [x + k * 1.5, -0.8], 2.6, OFOOT, { ol: 'line', root: false, tip: 0.5 }); fang(cv, x + k * 1.5, -1.2, 0.9, 1.2, 1, OWD); } }
  const id = cv.part({ ol: 'line' }), c = U(-2, -38); cv.poly(tufted(shape(mirror([[0, -66], [14, -64], [24, -54], [26.4, -38], [22, -20], [12, -10], [0, -7.6]]).map((p) => U(...p)), 5), (x, y) => (y > c[1] + 8 ? 1.2 : 0.2), 3.8), OW, { n: 'sphere', sph: [c[0], c[1], 28, 32] });
  const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -55], [9, -53], [16, -43], [16.6, -30], [11, -17], [0, -12.6]]).map((p) => U(...p)), 5), 1, 3.4), TAN, { n: 'sphere' });
  for (const [y, n] of [[-46, 3], [-40, 4], [-34, 5], [-28, 4], [-22, 3]]) for (let i = 0; i < n; i++) { const p = U((i - (n - 1) / 2) * 6, y); cv.crease(curve([[p[0] - 2, p[1] - 1.2], [p[0], p[1] + 1.4], [p[0] + 2, p[1] - 1.2]], 4), 0.6, -0.36, { parts: [b] }); }
  for (const [x, y, r, q] of [[-21, -46, 2, 0], [21, -50, 2, 0.4], [-22, -28, 1.7, 0.7], [23, -30, 1.7, 0.2], [-14, -58, 1.8, 0.5], [15, -59, 1.4, 0.8]]) starAt(cv, U(x, y), r * (1.1 + 0.3 * Math.sin((S.t + q) * 6.283)), { clip: id, q: 0.36 });
  // えりの 羽
  const H = at(...U(0, -73 + S.hit * 1.6), S.sway * 0.03 + S.hurt * 0.1 + S.down * 0.12, 1);
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.6 + S.hurt * 5 + S.down * 5, i = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[d * 8, -10], [d * 15, -15], [d * (26 + e * 0.6), -23.4 + e], [d * 25, -12 + e * 0.5], [d * 21.6, -1]]), 3), OW, { n: 'sphere' }); cv.part({ ol: 'none', clip: i, cast: false }); cv.poly(shape(H.all([[d * 14, -11], [d * (24 + e * 0.5), -20 + e], [d * 23, -11 + e * 0.5], [d * 20, -5]]), 3), OWF, { n: 'sphere', bias: -0.1 }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(tufted(shape(H.all(mirror([[0, -14.4], [12, -13], [21, -6.4], [22.4, 2], [18, 9.6], [9, 13.6], [0, 14.4]])), 5), (x, y) => (y > hc[1] + 4 ? 1.4 : 0.1), 3.6), OW, { n: 'sphere', sph: [hc[0], hc[1], 25, 17] });
  for (const d of [-1, 1]) { // 目の まわりの 羽の わ
    const p = H([d * 9.4, 0]), i = cv.part({ ol: 'soft', clip: null, cast: false }), n = 16; cv.poly(Array.from({ length: n * 2 }, (_, k) => { const a = k * Math.PI / n, r = k % 2 ? 10.2 : 11.6; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; }), OWF, { n: 'sphere' }); for (let k = 0; k < n; k++) { const a = k * Math.PI * 2 / n + 0.2; cv.crease([[p[0] + Math.cos(a) * 8, p[1] + Math.sin(a) * 8], [p[0] + Math.cos(a) * 10.6, p[1] + Math.sin(a) * 10.6]], 0.3, -0.24, { parts: [i] }); }
    if (S.hurt && !S.shut) { ouch(cv, p[0], p[1], 5, d, '#ffd848', 4); continue; }
    if (S.shut) { ink(cv, curve([[p[0] - 6.4, p[1] - 0.6], [p[0], p[1] + 3], [p[0] + 6.4, p[1] - 0.6]], 7), '#0a1024', 5); continue; }
    cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 7.9, 7.9, OGOLD); cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1] + 0.6, 5.6, 5.6, M6(['#f0c040', '#ffdc6c', '#fff0a4', '#fffad4', '#ffffff', '#ffffff']), { bulge: 0.5 });
    cv.part({ ol: 'none', cast: false }); cv.poly(star4(p[0], p[1] + 0.2, 4.8 + S.raise * 0.8, 0.3, S.idle ? 0 : 0.4 * S.raise), M6(['#0a1024', '#121a38', '#1c2850', '#1c2850', '#2c3c70', '#4a5c98']), { n: [0, 0] }); dot(cv, p[0] - 3.2, p[1] - 3.4, 1.6, 1.4, '#ffffff'); dot(cv, p[0] + 3, p[1] + 3.2, 0.8, 0.7, '#ffffff', 0);
    cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all([[d * 2, -6.4 + (S.wind || S.hit ? 1.6 : 0)], [d * 6, -9.6 + (S.wind || S.hit ? 1 : 0)], [d * 13, -11], [d * 19.4, -8.8], [d * 14, -8.8], [d * 7, -7.4 + (S.wind || S.hit ? 1 : 0)]]), 3), OWD, { n: 'sphere' });
  }
  if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.4, 7], [2.4, 7], [0, 10 + S.open * 3]]), 2), OFOOT, { n: 'sphere', bias: -0.3 }); }
  const bk = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[-2.8, 4.4], [0, 2.4], [2.8, 4.4], [1.8, 8], [0, 11], [-1.8, 8]]), 3), OFOOT, { n: 'sphere' }); cv.crease(H.all([[-2, 6], [0, 7], [2, 6]]), 0.36, -0.36, { parts: [bk] });
  starAt(cv, H([0, -9]), 3.2, { five: true, ol: 'line', m: OGOLD });
};
const owlFx = (g, S) => { twinkle([[-44, -76, 2.2, 0], [42, -88, 2.6, 0.45], [50, -50, 1.7, 0.7], [-34, -96, 1.6, 0.25]], '#fff2b0')(g, S); if (S.raise > 0.5) { const y = -73; for (const [a, r] of [[0, 34], [1, 30], [2, 34], [3, 28], [4, 32], [5, 30]]) g.star(Math.cos(a * 1.05 + S.f) * r, y + Math.sin(a * 1.05 + S.f) * r * 0.6, 2.4, '#ffe88a'); } };

export const D1_FRONT = {
  mole_miner: { size: [34, 36], u: 2, pad: [6, 5], kind: 'swing', paint: miner, over: lampFx },
  rock_mole: { size: [44, 38], u: 2, pad: [3, 2], kind: 'swing', paint: rockMole, over: chipFx },
  dust_mole: { size: [50, 46], u: 2, pad: [3, 0], kind: 'swing', paint: dustMole, over: dustFx },
  tsunousagi: { size: [30, 30], u: 2, pad: [4, 3], kind: 'dash', paint: hornBun, over: hornFx },
  sand_vulture: { size: [54, 44], u: 2, pad: [8, 5], kind: 'dash', paint: vulture, over: vulFx },
  ember_bird: { size: [36, 30], u: 2, pad: [4, 4], kind: 'cast', paint: ember, over: emberFx },
  star_owl: { size: [56, 50], u: 2, pad: [7, 2], kind: 'cast', paint: owl, over: owlFx },
};
