// こまかい 魔物 その2: 新しい ほねぐみ（mon-fine-rig2.js）の 見本 8ひき
//   鳥 … ストームバード・大ガラス、長い 体 … 雲海蛇・水竜、虫 … 黄金虫・星明かりのガ、人 … 鏡の騎士・影の魔道士
import { M6, tone, gem6, shape, curve, mirror, at, lock, eye, ink, dot, starPts, arc, fang, claw, mouthIn, tongue, mix, scales, blush } from './mon-fine-kit.js';
import { beastHead, softWhite } from './mon-fine-rig.js';
import { bird, serpent, beetle, moth, human, eyeOf } from './mon-fine-rig2.js';
import { SNOUT } from './mon-fine-dragon.js';

const gold = tone('gold'), steel = tone('steel'), silver = tone('silver'), wood = tone('wood');
const VOLT = M6(['#b87a14', '#e8a820', '#ffd23a', '#ffe870', '#fff8b8', '#ffffff'], '#7a4a10');
// ───── ストームバード: いなずまの 羽の もよう、金の かんむり羽。気の つよい 嵐の 王さま気取り
const SB = M6(['#10183e', '#1a2860', '#283c84', '#3c56a8', '#6884d4', '#bcd0ff'], '#0a1028'), SBD = M6(['#0c1230', '#141e48', '#1e2c62', '#2c4080', '#4c64ac', '#94acea'], '#080c20'), SBC = M6(['#2a4a90', '#3e66b0', '#5a86cc', '#84acE6', '#b8d4fa', '#f0f8ff'], '#1a3060');
const storm = bird({
  m: SB, dark: SBD, chest: SBC, tip: M6(['#2a3e90', '#3c5cbc', '#5a80dc', '#86aaf4', '#bcd6ff', '#ffffff'], '#1a2860'), len: 40, a: -0.42, y: -2, s: 1.04, legs: false, iris: ['#a81c1c', '#f04a34', '#ffb27a'], beak: [3.4, 7.4], brow: SBD, tilt: 0.3, lid: 0.28,
  tail(cv, U, S) { for (const x of [-8, 8, -4, 4, 0]) { cv.part({ ol: 'line' }); lock(cv, U(x * 0.5, -14), U(x * 0.9, -7), U(x * 1.2 + S.sway * 0.8, x ? 0.6 : 2), 3.8, x ? SBD : SB, { ol: 'line', tip: 0.2 }); } },
  wingX(cv, d, w, S, r) { const P = (u, k) => [mix(r[0], w.wr[0], u) + d * k * 0.2, mix(r[1], w.wr[1], u) + k]; cv.part({ ol: 'line', cast: false }); cv.poly([P(0.98, -0.4), P(0.7, 3.6), P(0.76, 5.4), P(0.44, 8.6), P(0.5, 10.4), P(0.16, 14), P(0.36, 8.6), P(0.3, 6.8), P(0.6, 4), P(0.54, 2.2)], VOLT, { n: [-0.2, -0.3] }); void S; },
  crest(cv, H, S) { for (const [x, tx, ty] of [[-3, -8, -23], [3, 8, -23], [0, 0.4, -26]]) lock(cv, H([x * 0.6, -10]), H([x * 1.2, -17]), H([tx + S.sway * 0.8, ty - S.ear]), 2.7, VOLT, { ol: 'line', tip: 0.16, root: false }); },
});
const boltFx = (g, S) => { const k = S.f % 3; if (k !== 1) g.bolt([[-30, -66], [-34, -60], [-29, -59], [-33, -52]].map(([x, y]) => [k ? -x : x, y]), '#ffe95a', 0.9); if (S.hit) for (const d of [-1, 1]) g.line(curve([[d * 16, -14], [d * 28, -12], [d * 34, -20]], 6), '#d8ecff', 0.7, 2); };
// ───── 大ガラス: ずるがしこい 東の 平原の カラス。ぬれ羽の つや、光る 物が 好き
const CR = M6(['#0c0c16', '#16161f', '#22222e', '#343444', '#585872', '#a8acd0'], '#06060c', [-0.4, -0.02, 0.36, 0.7, 0.93]), CRD = M6(['#0a0a12', '#12121a', '#1c1c28', '#2a2c40', '#484e76', '#8c98d0'], '#06060c', [-0.4, 0, 0.38, 0.72, 0.93]), CRC = M6(['#1a1a26', '#262634', '#363648', '#4a4a62', '#6c6c8c', '#b0b0d0'], '#0c0c16');
const crow = bird({
  m: CR, dark: CRD, chest: CRC, tip: M6(['#1c2248', '#2a3266', '#3c4888', '#5868b0', '#8898dc', '#d0dcff'], '#0c1024'), len: 35, a: -0.2, iris: ['#a81c1c', '#ec4030', '#ffa070'], beak: [3.6, 10], brow: CRD, tilt: 0.2, lid: 0.32,
  crest(cv, H, S) { for (const [x, tx, ty] of [[-4, -9, -17], [0, -3, -20], [3.4, 5, -18]]) lock(cv, H([x, -10]), H([x * 1.2, -14]), H([tx, ty - S.ear]), 2.5, CR, { ol: 'line', tip: 0.16, root: false }); },
  faceX(cv, H, S) { void S; const p = H([-10, 6.4]); void p; },
  chestX(cv, U, S) { const w = S.sway * 0.5; cv.part({ ol: 'soft' }); cv.stroke(curve([U(-8, -38), U(0, -32.4), U(8, -38)], 5), 0.6, wood); cv.part({ ol: 'line' }); cv.poly(starPts(U(w, -30.4)[0], U(w, -30.4)[1], 3.6, 0.5), gold, { n: 'bevel', bw: 1.2 }); },
});
// ───── 雲海蛇: 雲の 海を およぐ 蛇。金の 長い ひげ、星の つぶの もよう。のんびり屋
const SS = M6(['#164a44', '#23685c', '#358a76', '#52ac92', '#8cd6b8', '#e4fff0'], '#0c2c2c'), SSB = M6(['#7a8c5a', '#a8b87c', '#d0dca4', '#ecf4cc', '#fbffea', '#ffffff'], '#3e5030'), CLOUD = M6(['#8c9cc4', '#b8c6e4', '#dce6f6', '#f4f8ff', '#ffffff', '#ffffff'], '#5a6a98');
const clouds = (cv, list, S) => { cv.part({ ol: 'line' }); for (const [x, y, r] of list) cv.ell(x + S.sway * 0.4, Math.min(y, -r * 0.52 + 0.6), r * 1.25, r * 0.62, CLOUD, { bulge: 0.85, bias: 0.1 }); };
const skyS = serpent({
  pts: [[-40, -64], [-30, -66], [-18, -56], [-8, -40], [6, -28], [22, -28], [36, -24], [46, -12], [52, -6]], rs: [8.6, 9.4, 9.8, 9.6, 9, 8, 6.6, 4.6, 2], m: SS, belly: SSB, bellyW: 0.42, flip: false, wave: 2,
  back(cv, S) { clouds(cv, [[-34, -8, 9], [-8, -9, 11], [20, -9, 11], [44, -8, 9]], S); },
  spine: { m: gold, at: [0.24, 0.36, 0.48, 0.6, 0.72, 0.84], L: 10, r: 2.6 },
  spot(cv, P, R, S, id, nor) { P.forEach((p, i) => { if (i % 4 !== 2 || i > P.length - 6) return; const [nx, ny] = nor(i), q = [p[0] - nx * R[i] * 0.34, p[1] - ny * R[i] * 0.34]; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(starPts(q[0], q[1], 1.9, 0.42, i), M6(['#f0f8c8', '#f8fcdc', '#ffffff', '#ffffff', '#ffffff', '#ffffff']), { n: [-0.2, -0.4] }); }); },
  head: {
    x: -7, y: -3, s: 0.98, rot: -0.04,
    paint(cv, T, S) {
      beastHead(cv, T, S, { m: SS, muz: SS, jaw: SSB, snout: 7, ear: null, nose: null, iris: ['#a82c1c', '#f0542c', '#ffc07a'], lid: 0.24, tilt: 0.08, ew: 6.2, eh: 6.8, top: SNOUT.map(([x, y]) => [x * (x < -6 ? 0.8 : 1), y * 0.96]), marks(c, t, id) { scales(c, id, t([0, 0])[0], t([0, -8])[1], t([11, 0])[0], t([0, 6])[1], { gap: 4, h: 3, d: 0.2 }); const p = t([-13.6, -2.2]); c.part({ ol: 'none', cast: false }); dot(c, p[0], p[1], 1.2, 0.8, '#0c2c2c', -0.4); } });
      const w = S.sway * 2.2; for (const [x, y, a, b] of [[-15, 1.6, -20, 20], [-11, 4, -13, 24]]) lock(cv, T([x, y]), T([x - 5, y + 8]), T([a + w, b]), 1.3, gold, { ol: 'line', tip: 0.3, root: false });
      for (const [x, y, tx, ty] of [[2, -10.6, 9, -20], [6, -9.6, 16, -16]]) lock(cv, T([x, y]), T([mix(x, tx, 0.5) - 1.6, ty * 0.8]), T([tx, ty]), 2.2, gold, { ol: 'line', tip: 0.16, root: false });
    },
  },
  front(cv, S) { clouds(cv, [[-48, -5, 6], [-22, -5, 7.4], [4, -5.4, 8], [32, -5, 7.4], [54, -4.4, 5]], S); },
});
// ───── 水竜: 神殿の 水路の ぬし。ひれの 耳、水かきの お、しずかで 気高い
const WD = M6(['#14306a', '#1e4690', '#2c62b4', '#4486d4', '#80b8f2', '#e0f2ff'], '#0c1c40'), WDB = M6(['#4a8a80', '#78b4a4', '#a8d8c4', '#d0f0e0', '#f0fff8', '#ffffff'], '#285048'), FIN = M6(['#1a7a80', '#28a09c', '#48c8ba', '#84e8d4', '#c4fff0', '#ffffff'], '#0e484c'), WATER = M6(['#1c5cb0', '#2c84d8', '#4cacf0', '#86d2ff', '#c8f0ff', '#ffffff'], '#143c7a');
const finEar = (cv, T, S) => { const e = S.ear * 1.6 + S.hurt * 3, t = [[25, -9 + e], [27, 1 + e], [21, 9 + e]]; cv.part({ ol: 'line' }); cv.poly(T.all([[7, -5], t[0], [19, -2 + e], t[1], [17, 5 + e], t[2], [7, 6]]), FIN, { n: 'sphere', cx: 0.6 }); for (const q of t) { cv.part({ ol: 'soft', cast: false }); lock(cv, T([7, 0]), T([15, q[1] * 0.5]), T(q), 1.4, WD, { ol: 'soft', tip: 0.3 }); } };
const waterD = serpent({
  pts: [[-32, -94], [-22, -94], [-12, -84], [-4, -66], [2, -46], [10, -26], [20, -8]], rs: [9.4, 10.4, 11.4, 12.6, 14, 15.4, 15], m: WD, belly: WDB, bellyW: 0.3, flip: false, wave: 1.2, bellyTo: 1,
  back(cv, S) {
    cv.part({ ol: 'line' }); cv.poly(shape([[-50, -6], [-30, -12], [4, -14], [40, -12], [62, -6], [58, -1], [30, 0.6], [-20, 0.6], [-46, -1]], 4), WATER, { n: [0, 0.1] });
    const w = S.sway * 2, P = curve([[36, -6], [49, -14], [52 + w * 0.4, -32], [44 + w, -44]], 7), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 7 - (i / n) * 4.6), WD); const e = P[n]; cv.part({ ol: 'line' }); cv.poly(shape([[e[0] + 2, e[1] + 4], [e[0] - 11, e[1] - 1], [e[0] - 6, e[1] - 6], [e[0] - 8, e[1] - 14], [e[0] + 3, e[1] - 9], [e[0] + 11, e[1] - 10], [e[0] + 6, e[1] + 1]], 2), FIN, { n: 'sphere' }); for (const [x, y] of [[-8, -3], [-5, -10], [7, -7]]) cv.crease([[e[0], e[1] + 1], [e[0] + x, e[1] + y]], 0.4, -0.34, { parts: [cv.cur] });
  },
  spine: { m: FIN, at: [0.18, 0.32, 0.46, 0.6, 0.74], L: 12, r: 3.6 },
  head: {
    x: -6, y: -2, s: 1.12, rot: -0.02,
    paint(cv, T, S) {
      finEar(cv, T, S);
      for (const [x, y, tx, ty] of [[1, -10, 12, -25], [6, -9, 20, -20]]) lock(cv, T([x, y]), T([mix(x, tx, 0.4), ty * 0.8]), T([tx, ty]), 2.8, silver, { ol: 'line', tip: 0.16, root: false });
      beastHead(cv, T, S, { m: WD, muz: WD, jaw: WDB, snout: 11, ear: null, nose: null, top: SNOUT, open: 0.12, iris: ['#b0640c', '#f8b42c', '#fff09c'], lid: 0.26, tilt: 0.18, ew: 6.2, eh: 6.4, marks(c, t, id) { scales(c, id, t([0, 0])[0], t([0, -8])[1], t([11, 0])[0], t([0, 6])[1], { gap: 4.4, h: 3.3, d: 0.2 }); const p = t([-17.8, -2.4]); c.part({ ol: 'none', cast: false }); dot(c, p[0], p[1], 1.6, 0.9, '#0c1c40', -0.5); } });
      const w = S.sway * 1.8; for (const [x, y, a, b] of [[-18, 2.6, -24, 18], [-13, 4.6, -15, 22]]) lock(cv, T([x, y]), T([x - 4, y + 7]), T([a + w, b]), 1.4, FIN, { ol: 'line', tip: 0.3, root: false });
    },
  },
  front(cv, S) {
    const w = S.sway * 0.7, id = cv.part({ ol: 'line' }); cv.poly(shape([[-54, -4], [-44, -7], [-34, -5 + w], [-22, -8.4], [-10, -6 - w], [2, -9], [16, -6.4 + w], [30, -9.4], [44, -6 - w], [56, -7.4], [64, -4], [54, 0.6], [10, 1], [-44, 0.6]], 4), WATER, { n: 'sphere', cy: 0.6 });
    for (const [a, b, y] of [[-42, -26, -2.6], [-14, 4, -3.4], [16, 32, -2.8], [42, 54, -2.6]]) cv.crease(curve([[a, y], [(a + b) / 2, y - 1.4], [b, y]], 6), 0.5, 0.42, { parts: [id] }); for (const [x, y, r] of [[-7, -10, 2.2], [28, -11.6, 2.6], [-1, -13, 1.4]]) { cv.part({ ol: 'line', cast: false }); cv.ell(x, y - S.breath * 0.6, r, r, WATER, { bias: 0.2 }); }
  },
});
const breathW = (g, S) => { if (S.hit) for (let i = 0; i < 9; i++) g.ell(-58 - i * 0.6, -84 + i * 5, 2.4 + i * 0.6, 2.4 + i * 0.5, i % 2 ? '#8ad8ff' : '#e0f6ff', 0.5, true); };
// ───── 黄金虫: ぴかぴかの から、うるうるの 目。こわがりで すぐ にげる
const GB = M6(['#7a4a0c', '#b47816', '#e4a828', '#fcd04a', '#ffec96', '#fffce4'], '#44260a', [-0.42, -0.06, 0.32, 0.68, 0.92]), GBD = M6(['#3a200e', '#5a3414', '#7e4c1c', '#a46a2c', '#cc9450', '#f4d09a'], '#22120a');
const goldB = beetle({
  m: GB, dark: GBD, iris: ['#5a2c10', '#a8601c', '#f0b860'],
  neckX(cv, U) { const p = U(0, -20.6); cv.part({ ol: 'line' }); cv.poly([[p[0] - 4.6, p[1]], [p[0], p[1] - 3.6], [p[0] + 4.6, p[1]], [p[0], p[1] + 3.8]], gem6('#28c8b8'), { n: 'bevel', bw: 1.6 }); for (const d of [-1, 1]) { cv.part({ ol: 'none', cast: false }); cv.poly(starPts(p[0] + d * 9.4, p[1] + 0.6, 2, 0.45), M6(['#fff0b0', '#fff6c8', '#fffce4', '#ffffff', '#ffffff', '#ffffff']), { n: [-0.2, -0.4] }); } },
  shellX(cv, q, S, id, d) { void S; for (const [x, y, r] of [[13, -36, 3.4], [16, -27, 2.2]]) { const p = q(x, y); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(starPts(p[0], p[1], r, 0.46, d * 0.2), GBD, { n: [0.1, 0.1], bias: 0.3 }); } },
  face(cv, H, S) {
    for (const d of [-1, 1]) { blush(cv, ...H([d * 10.6, 3.6]), 2.4, 1.5, '#ff6a5a', 0.55); const P = curve([H([d * 4, -8]), H([d * 7, -13]), H([d * 12 + S.sway * 0.4, -14.4 - S.ear])], 5); cv.part({ ol: 'line' }); cv.stroke(P, 0.8, GBD); cv.part({ ol: 'line', cast: false }); cv.ell(...P[P.length - 1], 1.7, 1.7, GB); }
    const p = H([0, 4.6]); if (S.open > 0.25) { cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1] + 0.6, 2.2, 1.4 + S.open * 1.2, mouthIn, { n: [0, 0] }); } else ink(cv, curve([[p[0] - 2, p[1]], [p[0], p[1] + 1.2], [p[0] + 2, p[1]]], 4), '#4a2a0a', 2);
  },
});
const shine = (list, c0) => (g, S) => { for (const [x, y, r, p, c] of list) g.star(x, y, r * (0.3 + 0.8 * Math.sin(((S.t + p) % 1) * Math.PI)), c || c0 || '#fff2b0', 0.95); };
// ───── 星明かりのガ: 夜空の はね。月の もん、星の つぶ。光が 大好きな はにかみ屋
const MW = M6(['#1a1c6a', '#282c92', '#3c44b8', '#5a64d8', '#8e9af4', '#d8e0ff'], '#0e1040'), MH = M6(['#343c9c', '#4c58c0', '#6c7ade', '#929ef2', '#bec8ff', '#f0f4ff'], '#1c2264'), ME = M6(['#0e1048', '#161a64', '#22288a', '#343cae', '#5c68d8', '#a8b4ff'], '#0a0a2c'), MB = M6(['#14143a', '#20204e', '#303068', '#464688', '#7070b4', '#b8b8ea'], '#0a0a20'), MF = M6(['#5a5a9a', '#8484c0', '#b0b0de', '#d6d6f4', '#f4f4ff', '#ffffff'], '#30305e'), YEL = M6(['#d8a83a', '#f0c85a', '#ffe28a', '#fff0b4', '#fffbe0', '#ffffff'], '#6a5a2a');
const mothA = moth({
  m: MW, m2: MH, edge: ME, body: MB, body2: MF, fluff: MF, iris: ['#3a4ac0', '#7a90f4', '#dce8ff'],
  wingX(cv, W, S, id) { const p = W(31, -53); cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(p[0], p[1], 7.8, 8.2, ME); cv.part({ ol: 'none', clip: [id, cv.cur], cast: false }); cv.poly([...arc(p[0], p[1], 5.4, 5.8, 40, 320, 16), ...arc(p[0] + 2.8, p[1] - 0.6, 4.4, 4.8, 296, 64, 14)], YEL, { n: [-0.2, -0.4] }); for (const [x, y, r] of [[16, -47, 1.8], [40, -66, 2.2], [45, -50, 1.7], [22, -40, 1.5], [28, -66, 1.3], [38, -41, 1.3]]) { const q = W(x, y); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(starPts(q[0], q[1], r, 0.38), YEL, { n: [-0.3, -0.5] }); } void S; },
  hindX(cv, W, S, id) { for (const [x, y, r] of [[20, -22, 2.6], [29, -20, 1.6], [25, -11, 1.4]]) { const q = W(x, y); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(starPts(q[0], q[1], r, 0.4), YEL, { n: [-0.3, -0.5] }); } void S; },
  face(cv, H, S) { for (const d of [-1, 1]) blush(cv, ...H([d * 6, 5]), 2, 1.2, '#ff9ae0', 0.5); const p = H([0, 5]); if (S.open > 0.3) { cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1] + 0.4, 1.7, 1.2 + S.open, mouthIn, { n: [0, 0] }); } else ink(cv, curve([[p[0] - 1.6, p[1]], [p[0], p[1] + 1], [p[0] + 1.6, p[1]]], 4), '#e0e4ff', 2); },
});
// ───── 鏡の騎士: みがかれた 銀の よろいと 鏡の たて。まじめで 無口。青い マント
const MIR = M6(['#5c7cb4', '#8cb4dc', '#b8e0f8', '#dcf4ff', '#ffffff', '#ffffff'], '#38507e'), BLUE = M6(['#10204e', '#1a3476', '#284ea0', '#4274c8', '#7aa8ec', '#d0e6ff'], '#0a142e'), PLATE = M6(['#2c3450', '#525e80', '#808eae', '#b0bcd4', '#dce4f2', '#ffffff'], '#1c2036', [-0.36, -0.02, 0.34, 0.66, 0.9]);
const mirrorK = human({
  s: 1.16, legM: PLATE, shinM: PLATE, bootM: PLATE, handR: [27, -40], handL: [25, -34], arm: { m: PLATE, m2: PLATE, hand: PLATE, hr: 4.2 }, rotR: 0.1, behind: { 1: true }, shield: true,
  cape(cv, U, S) { const f = S.sway * 1.8, id = cv.part({ ol: 'line' }); cv.poly(shape([U(-15, -68), U(15, -68), U(25 + f, -28), [(28 + f) * 1.16, -5], [(19 + f) * 1.16, -8], [(9 + f) * 1.16, -3.6], [(-9 + f) * 1.16, -3.6], [(-19 + f) * 1.16, -8], [(-28 + f) * 1.16, -5], U(-25 + f, -28)], 3), BLUE, { n: 'sphere', cx: 0.85 }); for (const d of [-1, 1]) cv.crease(curve([U(d * 15, -62), U(d * 20, -34), [(d * 21 + f) * 1.16, -8]], 5), 0.7, -0.28, { parts: [id] }); },
  knee(cv, k) { cv.part({ ol: 'line' }); cv.ell(k[0], k[1], 5.4, 5.2, PLATE); cv.part({ ol: 'soft', cast: false }); cv.ell(k[0], k[1], 2.4, 2.4, gold); },
  torso(cv, U, S) {
    cv.part({ ol: 'line' }); cv.poly(shape([U(-13, -41), U(13, -41), U(17, -31), U(9, -28), U(0, -30), U(-9, -28), U(-17, -31)], 3), PLATE, { n: 'sphere' }); for (const x of [-6, 0, 6]) cv.crease([U(x, -39), U(x * 1.4, -30)], 0.5, -0.36, { parts: [cv.cur] });
    const id = cv.part({ ol: 'line' }), c = U(-1, -54); cv.poly(shape(mirror([[0, -70], [11, -69], [18, -62], [17.6, -50], [14, -41], [0, -38.6]]).map((p) => U(...p)), 4), PLATE, { n: 'sphere', sph: [c[0], c[1], 22, 20] }); cv.crease(curve([U(-14, -49), U(0, -45.6), U(14, -49)], 5), 0.6, -0.3, { parts: [id] }); cv.crease([U(0, -66), U(0, -47)], 0.5, 0.3, { parts: [id] });
    cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([U(-12, -69), U(0, -65), U(12, -69)], 5), 1.4, gold); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([U(-13.6, -41), U(0, -38.6), U(13.6, -41)], 5), 1.5, gold);
    const p = U(0, -56); cv.part({ ol: 'line' }); cv.poly([[p[0] - 5, p[1]], [p[0], p[1] - 6.4], [p[0] + 5, p[1]], [p[0], p[1] + 6.4]], gold, { n: 'bevel', bw: 1.6 }); cv.part({ ol: 'soft', cast: false }); cv.poly([[p[0] - 3, p[1]], [p[0], p[1] - 4.2], [p[0] + 3, p[1]], [p[0], p[1] + 4.2]], MIR, { n: 'bevel', bw: 1.2 }); void S;
  },
  right(cv, T) { cv.part({ ol: 'line' }); cv.poly(T.all([[-2.6, -5], [-2.4, -44], [0, -50], [2.4, -44], [2.6, -5]]), silver, { n: 'bevel', bw: 2.2, bs: 0.95 }); cv.crease(T.all([[0, -6], [0, -43]]), 0.45, -0.3, { parts: [cv.cur] }); cv.part({ ol: 'line' }); cv.stroke(T.all([[0, -3], [0, 7]]), 1.5, BLUE); cv.part({ ol: 'line' }); cv.ell(...T([0, 8.4]), 2.2, 2.2, gold); cv.part({ ol: 'line' }); cv.stroke(curve(T.all([[-7.4, -3], [0, -5], [7.4, -3]]), 4), 1.7, gold); },
  left(cv, T, S) {
    const p = T([-2, 2]), r = 15.6; cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r, r, gold); const id = cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], r - 3, r - 3, MIR, { bulge: 0.6 }); void id;
    const sh = (S.t * 26 + 3) % 26 - 13; for (const [o, w] of [[-3, 2.6], [3.6, 1.1]]) { cv.part({ ol: 'none', clip: id, cast: false }); const x = p[0] + o + (S.idle ? sh * 0.4 : 0); cv.poly([[x - 8 - w, p[1] + 14], [x - 8 + w, p[1] + 14], [x + 8 + w, p[1] - 14], [x + 8 - w, p[1] - 14]], M6(['#e8f8ff', '#f4fcff', '#ffffff', '#ffffff', '#ffffff', '#ffffff']), { n: [-0.2, -0.4] }); }
    for (let i = 0; i < 8; i++) { const a = i * 0.7854; dot(cv, p[0] + Math.cos(a) * (r - 1.5), p[1] + Math.sin(a) * (r - 1.5), 0.8, 0.8, '#fffbe0'); } cv.part({ ol: 'line' }); cv.poly(starPts(p[0], p[1], 4.6, 0.46), gold, { n: 'bevel', bw: 1.4 });
  },
  shoulder(cv, U) { for (const d of [-1, 1]) { const p = U(d * 18.6, -66); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 9.4, 8.6, PLATE); const i = cv.cur; cv.crease(arc(p[0], p[1] + 1, 7, 6, 195, 345, 9), 0.5, -0.34, { parts: [i] }); cv.part({ ol: 'soft', cast: false }); cv.stroke(arc(p[0], p[1], 9, 8.2, 25, 155, 8), 1, gold); } },
  head(cv, H, S) {
    { const w = S.sway * 1.6, P = curve([H([0, -13]), H([-3 + w * 0.4, -21]), H([6 + w, -26]), H([17 + w * 1.4, -20])], 7), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.4 + 3.2 * Math.sin(Math.PI * Math.min(1, (i / n) * 0.88 + 0.1))), BLUE); for (let i = 3; i < n - 1; i += 2) cv.crease([P[i], [P[i][0] + 2, P[i][1] + 5]], 0.4, -0.3, { parts: [cv.cur] }); }
    const id = cv.part({ ol: 'line' }), c = H([-1, -1]); cv.poly(shape(H.all(mirror([[0, -15], [8, -13.6], [12, -7], [12.4, 4], [9, 11.6], [0, 14]])), 4), PLATE, { n: 'sphere', sph: [c[0], c[1], 16, 17] });
    cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all([[-10.6, -4], [0, -2.6], [10.6, -4], [9.8, 1.8], [0, 4], [-9.8, 1.8]]), 3), M6(['#080a14', '#0e1220', '#161c30', '#202842', '#2e385a', '#4c5a84']), { n: [0, 0.1] });
    for (const d of [-1, 1]) { const p = H([d * 4.8, -0.4]); if (S.shut) ink(cv, [[p[0] - 2.4, p[1] + 0.4], [p[0] + 2.4, p[1] + 0.4]], '#4a90b0', 2); else if (S.hurt) ink(cv, [[p[0] + d * 2.4, p[1] - 2], [p[0] - d * 1.8, p[1]], [p[0] + d * 2.4, p[1] + 2]], '#a8ecff', 3); else { dot(cv, p[0], p[1], 2.8, 1.8 + S.hit * 0.5, '#48b8e0', d * 0.24); dot(cv, p[0], p[1], 1.7, 1.1, '#e4fbff', d * 0.24); } }
    cv.part({ ol: 'line' }); cv.poly(H.all([[-1.8, -15], [1.8, -15], [1.5, 3], [0, 6], [-1.5, 3]]), gold, { n: 'bevel', bw: 0.9 }); for (const x of [-6, -3, 3, 6]) cv.crease(H.all([[x, 6.4], [x * 0.9, 11]]), 0.4, -0.5, { parts: [id] }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve(H.all([[-11.6, -5.2], [0, -3.8], [11.6, -5.2]]), 5), 1, gold);
  },
});
// ───── 影の魔道士: 顔の 見えない むらさきの ローブ。むらさきの 玉の つえ。仲間思い
const ROB = M6(['#1c1034', '#2c1a4c', '#402868', '#5a3c8a', '#8660ba', '#cbb0f0'], '#120a24'), ROBI = M6(['#0e0818', '#160e26', '#201434', '#2c1c46', '#402c62', '#64488c'], '#0a0612'), ORB = gem6('#a45af0');
const mage = human({
  s: 0.98, handR: [24, -40], handL: [14, -42], arm: { m: ROB, wide: true, trim: gold, hand: M6(['#3a2a5a', '#54407a', '#70589c', '#9078bc', '#b8a4dc', '#e8dcff'], '#1e1434'), hr: 3.4 }, rotR: 0.02, liftR: 12, liftL: 14, behind: { 1: true },
  legs(cv, U, S) { const f = S.sway * 1.2, id = cv.part({ ol: 'line' }), c = U(-2, -34); cv.poly(shape([U(-12, -66), U(12, -66), U(18, -40), [23 + f, -8], [25 + f, -1], [16 + f, 0.4], [7, -1.6], [-6, 0.4], [-16 + f, -1.4], [-25 + f, 0], [-23 + f, -8], U(-18, -40)], 3), ROB, { n: 'sphere', sph: [c[0], c[1], 27, 40] }); for (const [a, b, e] of [[-6, -10, -14], [6, 10, 13], [0, 1, -1]]) { cv.crease(curve([U(a, -48), U(b, -24), [e + f, -3]], 5), 0.7, -0.28, { parts: [id] }); cv.crease(curve([U(a + 1.6, -46), U(b + 1.8, -24), [e + 2 + f, -3]], 5), 0.4, 0.22, { parts: [id] }); }
    cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([[-25 + f, -4], [-14 + f, -5], [-4, -3.6], [7, -5.4], [16 + f, -3.4], [25 + f, -5]], 5), 1, gold); for (const x of [-16, -5, 6, 17]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(starPts(x + f * 0.8, -9.4, 1.8, 0.45), gold, { n: [-0.2, -0.4] }); } },
  torso(cv, U) { cv.part({ ol: 'soft', root: true }); cv.poly(shape([U(-14, -66), U(14, -66), U(16, -50), U(12, -38), U(-12, -38), U(-16, -50)], 3), ROB, { n: 'sphere' }); cv.part({ ol: 'line' }); cv.stroke(curve([U(-13, -38.6), U(0, -36), U(13, -38.6)], 5), 1.5, gold); cv.part({ ol: 'line', cast: false }); cv.ell(...U(0, -36), 2.8, 2.8, ORB); },
  right(cv, T, S) { cv.part({ ol: 'line' }); cv.stroke(T.all([[0, 36], [0.4, 0], [0, -34]]), [1.9, 1.7, 1.6], wood); for (const y of [20, 4, -14]) cv.crease(T.all([[-1.6, y], [1.4, y - 2.4]]), 0.4, -0.4, { parts: [cv.cur] }); for (const d of [-1, 1]) lock(cv, T([0, -32]), T([d * 6, -36]), T([d * 4.4, -45]), 1.7, gold, { ol: 'line', tip: 0.3, root: false }); const p = T([0, -41]); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 5.2, 5.2, ORB); cv.glaze(p[0] - 1.6, p[1] - 1.8, 1.7, 1.2, '#ffffff', 0.95, { parts: [cv.cur] }); void S; },
  shoulder(cv, U, S) { const w = S.sway * 0.5; cv.part({ ol: 'line' }); cv.poly(shape([U(-12, -70), U(0, -66), U(12, -70), U(20, -60), U(13 + w, -54), U(6, -57), U(0 + w, -51.6), U(-6, -57), U(-13 + w, -54), U(-20, -60)], 3), ROBI, { n: 'sphere' }); cv.part({ ol: 'line', cast: false }); cv.poly(starPts(...U(0, -60.6), 3.8, 0.48), gold, { n: 'bevel', bw: 1.3 }); },
  head(cv, H, S) {
    const w = S.sway * 0.8, id = cv.part({ ol: 'line' }), c = H([-1, -2]); cv.poly(shape(H.all([[-14, 14], [-15.6, 2], [-12, -9], [-5, -17], [2 + w, -25 - S.breath * 0.4], [6, -15.6], [12.4, -8.6], [15.6, 2], [14, 14], [0, 17.4]]), 4), ROB, { n: 'sphere', sph: [c[0], c[1], 18, 20] }); cv.crease(curve(H.all([[1 + w, -22], [-6, -12], [-10.4, 2]]), 5), 0.6, -0.24, { parts: [id] });
    cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all(mirror([[0, -11], [7.4, -7.6], [10.4, 1], [8.4, 9.4], [0, 13]])), 4), M6(['#06040c', '#0a0612', '#10091c', '#180e28', '#221438', '#341f54']), { n: [0, 0.1] }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve(H.all([[0, -11.4], [7.8, -7.8], [10.9, 1], [8.8, 9.8], [0, 13.5], [-8.8, 9.8], [-10.9, 1], [-7.8, -7.8], [0, -11.4]]), 4), 0.9, gold);
    for (const d of [-1, 1]) { const p = H([d * 4.4, 0.6]); if (S.shut) ink(cv, curve([[p[0] - 2.4, p[1]], [p[0], p[1] + 1.2], [p[0] + 2.4, p[1]]], 4), '#c03a4a', 2); else if (S.hurt) ink(cv, [[p[0] + d * 2.4, p[1] - 2], [p[0] - d * 1.8, p[1]], [p[0] + d * 2.4, p[1] + 2]], '#ff6a6a', 3); else { dot(cv, p[0], p[1], 2.9, 2.5, '#a81c2c', d * 0.3); dot(cv, p[0], p[1], 2, 1.7, '#ff4a4a', d * 0.3); dot(cv, p[0] - 0.4, p[1] - 0.4, 0.9, 0.8, '#ffe0c8'); } }
  },
});
const orbFx = (g, S) => { const k = 0.5 + 0.5 * S.breath, x = 25, y = -80 - S.raise * 12 + S.down * 20; g.ell(x, y, 10 + k * 2, 10 + k * 2, '#b070ff', 0.2 + 0.12 * k, true); for (const [dx, dy, p] of [[-8, -4, 0], [7, -8, 0.4], [4, 7, 0.7]]) g.star(x + dx, y + dy, 1.8 * Math.sin(((S.t + p) % 1) * Math.PI) + 0.2, '#e8d0ff'); if (S.hit) for (const [x2, y2] of [[-16, -60], [-22, -40], [0, -92], [-8, -76]]) g.star(x2, y2, 2.6, '#b8ffd0'); };
export const SET2 = {
  storm_bird: { size: [46, 36], u: 2, pad: [11, 7], kind: 'dash', paint: storm, over: boltFx },
  crow: { size: [42, 34], u: 2, pad: [7, 6], kind: 'bite', paint: crow },
  sky_serpent: { size: [60, 46], u: 2, pad: [8, 3], kind: 'bite', paint: skyS },
  water_dragon: { size: [64, 60], u: 2, pad: [6, 5], kind: 'bite', paint: waterD, over: breathW },
  gold_beetle: { size: [32, 28], u: 2, pad: [3, 3], kind: 'dash', paint: goldB, over: shine([[26, -56, 4.6, 0.1], [-30, -14, 3.6, 0.6], [-20, -54, 2, 0.4, '#ffffff']]) },
  c9d_moth: { size: [56, 46], u: 2, pad: [2, 2], kind: 'cast', paint: mothA, over: shine([[34, -82, 4, 0, '#ffffff'], [-38, -10, 3.4, 0.4, '#ffffff'], [24, -4, 2.8, 0.7, '#ffffff'], [-20, -84, 2.4, 0.55, '#ffffff']]) },
  mirror_knight: { size: [46, 60], u: 2, pad: [12, 5], kind: 'swing', paint: mirrorK, over: shine([[-40, -58, 3.4, 0, '#ffffff'], [36, -106, 2.6, 0.5, '#ffffff']]) },
  shadow_mage: { size: [36, 44], u: 2, pad: [4, 14], kind: 'cast', paint: mage, over: orbFx },
};
void eye; void lock; void fang; void claw; void tongue; void steel; void softWhite; void eyeOf;
