// 横から見る 冒険（client/famact.js）の ★5「空飛ぶ 巨竜の 背中」の 手下の こまかい 絵。mon-fine.js の sideFine から 読む（図鑑・戦いには 出ない）
//   ★2〜★4 の 黒い 鉄の 軍（mon-fine-side-dark.js）と 同じ 部品。主 黒翼の将 ガルザードの 近衛: 紫黒の 鉄・古い 金の ふち・竜の つばさと つの・あかい 布
//   役わり ごとに 形を のこす: 歩く 剣士・とぶ 石魔・はねる 狼・たての 番兵・斧を なげる 竜騎兵。強敵は 2体（金の 目の 騎士・青い 炎の 狼）
//   ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）。左を 向く。大きさ・当たりは shared/data/famact-high.js の まま
import { M6, shape, at, curve, batWing, spike, fang, mix, mouthIn } from './mon-fine-kit.js';
import { tube } from './mon-fine-rig.js';
import { flat, NIGHT, EDGE, OLD, LAVA, LAVA2, plate, round, rivet, scar, slit, horn, talons, rag, halo, boot, guard, cape } from './mon-fine-side-dark.js';

const TH = [-0.42, -0.08, 0.26, 0.62, 0.9];
const GOLD = M6(['#4a2414', '#7a3f1c', '#ac6a2c', '#d69a48', '#f4cd80', '#fff4cc'], '#26100c', TH), STEEL = M6(['#2c3244', '#525c74', '#8892a8', '#bcc6d4', '#e8eef4', '#ffffff'], '#12141f', TH);
const K5 = {
  n: 5, iron: M6(['#141024', '#262039', '#3f3856', '#625a7c', '#9c94b4', '#efeafc'], '#070510', TH), iron2: M6(['#0d0a18', '#1a162a', '#2d2740', '#48415f', '#746c8e', '#bab2d0'], '#05040c', TH),
  hide: M6(['#1c0f24', '#321c3c', '#4e2d58', '#734a7a', '#a4789e', '#e2c2d6'], '#0a0510'), hide2: M6(['#130a19', '#23132b', '#382040', '#553558', '#7e5878', '#b492ac'], '#07030b'),
  web: M6(['#1c0818', '#360e24', '#581830', '#80283c', '#b04a4c', '#ec9a74'], '#0c040a'), cloth: M6(['#2a0412', '#500a1c', '#821628', '#b02a36', '#dc5450', '#ffa686'], '#160208'),
  horn: OLD, trim: GOLD, eye: flat('#ff4a26'), core: flat('#ffe08a'), glow: '#ff5a2c', halo: '#ffc4a0', heavy: 0, fire: [flat('#ff5a1e'), flat('#ffab30'), flat('#fff0a0')], coal: flat('#ff6a24'),
};
const K5G = { ...K5, iron: M6(['#0c0a12', '#1a1622', '#2e2836', '#4c4452', '#80747a', '#fff0c8'], '#050308', TH), iron2: M6(['#08070d', '#121018', '#201c28', '#362f3c', '#5a5058', '#a89c90'], '#030206', TH), eye: flat('#ffc21e'), core: flat('#ffffff'), glow: '#ffd24a', halo: '#ffe08a', gold: 1 }; // 強敵（金の 目）
const K5B = { ...K5, hide: M6(['#0c1430', '#16244c', '#243a70', '#3c5c98', '#6c92c4', '#cfe8ff'], '#050818'), hide2: M6(['#080e22', '#101a38', '#1a2a52', '#2c4472', '#4c6c9c', '#8cb0d4'], '#03060f'), eye: flat('#5ce0ff'), core: flat('#ffffff'), halo: '#7ac8ff', fire: [flat('#2a6cff'), flat('#5cd0ff'), flat('#eafcff')], coal: flat('#5cd0ff'), blue: 1 }; // 強敵（青い 炎）

// ほのお（ねもと p・むき a・長さ L・太さ r）: 外・中・しん
function fire(cv, p, a, L, r, K, w = 0) { [[1, 1], [0.7, 0.62], [0.42, 0.3]].forEach(([l, k], i) => { cv.part({ ol: i ? 'none' : 'line', cast: false }); const c = Math.cos(a), s = Math.sin(a), Q = (u, v) => [p[0] + c * u * L * l - s * v, p[1] + s * u * L * l + c * v]; cv.lock(Q(0, 0), Q(0.55, r * 0.55 + w), Q(1, w * 0.6 - r * 0.2), r * k, 0.08, K.fire[i], { seg: 8, ease: 1.05, lw: 0.8 }); }); }
// 金の ふちどり
const gilt = (cv, l, w, id) => { cv.part({ ol: 'soft', cast: false, ...(id === undefined ? null : { clip: id }) }); cv.stroke(l, l.map(() => w), GOLD); };
// 竜の つばさの マント（たたんだ つばさ）
function fold(cv, S, K, x, y, k) { const s = S.sway * 2, P = (l) => l.map(([a, b]) => [x + a * k, y + b * k]); plate(cv, P([[0, 0], [12, -13], [21, -10], [25 + s, 6], [27 + s, 27], [21 + s, 20], [18 + s, 34], [13 + s, 22], [7, 30], [3, 14]]), K.web, 1.6); const id = cv.cur; for (const [a, b] of [[24, 24], [17, 30], [8, 27]]) cv.crease(P([[13, -10], [mix(13, a, 0.5) + 2, mix(-10, b, 0.5)], [a + s, b]]), 1, -0.5, { parts: [id] }); tube(cv, P([[1, 2], [8, -9], [14, -13], [22, -9]]), [3.6 * k, 3.2 * k, 1.6 * k], K.iron2); spike(cv, P([[13, -13]])[0], -1.3, 10 * k, 2.6 * k, K.horn); }
// 竜の かぶと: くちばしの 面・ふたつの 光る 目の すきま・後ろへ ながれる 長い つの
function dragHelm(cv, T, S, K, o = {}) {
  const P = (l) => T.all(l), off = S.hurt || S.shut;
  horn(cv, P([[8, -9], [18, -14], [28, -13], [37, -20], [39, -30]]), 3.4 * T.s, K.horn);
  if (o.fire) for (const [x, y, a, L, r] of [[-1, -14, -1.9, 17, 5], [5, -14, -1.35, 25, 6], [11, -11, -0.85, 18, 5]]) fire(cv, T([x, y]), a + S.sway * 0.08, L * T.s, r * T.s, K, S.sway);
  cv.part({ ol: 'line', cast: true }); cv.poly(shape(P([[-13, -3], [-8, -9], [3, -10], [11, -4], [11, 6], [4, 13], [-7, 12], [-13, 6]]), 3), NIGHT, { n: [0, 0] });
  slit(cv, T, -6.4, 1, 5.6, 1.9, -0.34, K, off);
  const j = plate(cv, P([[-19, 7], [-13, 6.4], [-4, 7.4], [3, 2], [11, -1], [12, 9], [5, 16], [-5, 18], [-12, 15]]), K.iron2, 2); for (const [x, h] of [[-15, 5], [-11, 6], [-7, 5]]) fang(cv, ...T([x, 6.8]), 1.7 * T.s, h * T.s, 1, OLD); cv.crease(P([[-10, 12.6], [-2, 13], [6, 8]]), 0.8, -0.5, { parts: [j] });
  const m = plate(cv, P([[-26, 5], [-21, -3], [-13, -10], [-5, -15.6], [4, -17], [12, -13], [17, -4], [16, 7], [10, 2], [4, -4], [-4, -4.4], [-11, 0.4], [-16, 4], [-20, 8]]), K.iron, 2.6); cv.crease(P([[-20, 0], [-10, -7], [0, -10.6], [10, -8.6]]), 0.8, 0.4, { parts: [m] }); gilt(cv, P([[-21, 5.4], [-15, 1.6], [-10, -1.8], [-4, -5.8], [3, -5.6], [10, 0.4]]), 0.8 + (K.gold || 0) * 0.5, m); scar(cv, P([[3, -16], [6, -11], [5, -7]]), 1.2, m);
  plate(cv, P([[-9, -11], [-4, -17], [2, -27], [4, -19], [10, -22], [9, -15], [15, -13], [10, -9]]), K.gold ? GOLD : K.iron2, 1.4); // とさか
  horn(cv, P([[5, -9], [15, -16], [25, -16], [35, -25], [36, -37]].map(([x, y]) => [x - 3, y])), 4.3 * T.s, K.horn, o.cut || 1);
}
// 胸の 竜の つばさの しるし
const crestMark = (cv, x, y, k, id) => { cv.part({ ol: 'none', cast: false, clip: id }); for (const d of [-1, 1]) cv.poly([[0, 3], [d * 4, -5], [d * 11, -8], [d * 9, -2], [d * 10, 3], [d * 6, 1], [d * 5, 6], [d * 2, 4]].map(([a, b]) => [x + a * k, y + b * k]), GOLD, { n: 'bevel', bw: 1 }); };

// 歩く 兵: 竜の かぶとの 剣士。肩に つばさ・のこぎりの せの 大剣
const dragoon = (K) => (cv, S) => {
  const b = -S.breath * 0.7 + S.hurt * 2, w = S.sway * 5, lx = S.hurt * 4;
  fold(cv, S, K, 8 + lx, -52 + b, 1.02); cape(cv, S, K, 1 + lx, 18 + lx, -50 + b, 40);
  boot(cv, [8, -25], 10 + w, Math.max(0, S.sway2) * 3, K, true); boot(cv, [-3, -25], -5 - w, Math.max(0, -S.sway2) * 3, K, false);
  tube(cv, [[-9 + lx, -46 + b], [-18, -38 + b], [-23, -34 + b]], [5.4, 5, 4.4], K.hide2);
  const bd = round(cv, [[-14, -50 + b], [-4, -56 + b], [9, -55 + b], [17, -46 + b], [14, -31], [6, -22], [-7, -22], [-13, -32]].map(([x, y]) => [x + lx * 0.6, y]), K.iron); for (const y of [-36, -29]) { cv.crease(curve([[-13, y + b * 0.5], [-3, y + 3], [15, y]], 4), 1, -0.55, { parts: [bd] }); cv.crease(curve([[-13, y + 1.6 + b * 0.5], [-3, y + 4.6], [15, y + 1.6]], 4), 0.5, 0.36, { parts: [bd] }); }
  crestMark(cv, -3 + lx * 0.6, -43 + b, 0.84, bd); scar(cv, [[8, -52], [6, -44], [10, -37]], 1.3, bd);
  rag(cv, [-10, -25], [10, -25], 17, 5, K.cloth, S.sway); for (const [x, y] of [[-9, -25], [8, -25]]) plate(cv, [[x - 5, y], [x + 5, y], [x + 5, y + 9], [x, y + 14], [x - 5, y + 9]], K.iron, 1.6); plate(cv, [[-13, -28], [12, -28], [12, -22], [-13, -22]], K.iron2, 1.4); rivet(cv, -1, -25, 2.2, GOLD);
  // 大剣
  const T = at(-22 + lx, -33 + b + S.sway2 * 1.2, -0.3 + S.sway2 * 0.05, 1); cv.part({ ol: 'line', cast: true }); cv.stroke(T.all([[2, 12], [0, -4]]), [1.9, 1.9], K.horn); cv.part({ ol: 'line', cast: true }); cv.ell(...T([2.4, 13]), 2.6, 2.6, GOLD);
  const bl = plate(cv, T.all([[-5, -7], [-6, -20], [-5, -34], [-9, -48], [2, -42], [6, -34], [4.6, -30], [7, -25], [5, -21], [7, -16], [5, -7]]), K.gold ? STEEL : K.iron, 2.4); cv.part({ ol: 'none', clip: bl, cast: false }); cv.stroke(T.all([[-4.6, -8], [-5.4, -20], [-4.4, -34], [-7.6, -46]]), [1.1, 1.4, 1.4, 0.5], K.gold ? GOLD : LAVA); cv.crease(T.all([[1, -9], [0.6, -24], [-0.6, -38]]), 1, -0.5, { parts: [bl] });
  plate(cv, T.all([[-14, -9], [-8, -10], [0, -8], [8, -10], [13, -8], [8, -4], [0, -3], [-8, -4]]), GOLD, 1.4); cv.part({ ol: 'line', cast: true }); cv.ell(-22 + lx, -33 + b, 4.8, 4.6, K.iron2);
  guard(cv, 12 + lx, -50 + b, 9, 1, K); dragHelm(cv, at(-5 + lx * 1.4, -60 + b * 1.3, -0.04 + S.hurt * 0.2, 0.88), S, K, { cut: K.gold ? 1 : 0.78 });
  { const q = guard(cv, -11 + lx, -44 + b, 7.4, -1, K, 1); gilt(cv, [[-18 + lx, -41 + b], [-11 + lx, -39.6 + b], [-4 + lx, -41 + b]], 0.8, q); }
};
// とぶ 兵: 鉄の 面の 石魔。われた 石の はだの 下に 炎
const STONE = M6(['#1e1a2c', '#352f46', '#544d66', '#7c748c', '#aea6ba', '#f0ecf6'], '#0a0812', TH), STONE2 = M6(['#151222', '#262136', '#3d374e', '#5c556e', '#847c94', '#bcb4c8'], '#07060e', TH);
const garg = (K) => (cv, S) => {
  const f = S.flap * 9, y0 = -32 - S.breath * 1.4 + S.hurt * 3;
  for (const d of [1, -1]) batWing(cv, [d * 7, y0 - 8], [d * 21, y0 - 20 - f * 0.6], [d * 30, y0 - 30 - f], [[d * 49, y0 - 12 - f * 1.4], [d * 48, y0 + 4 - f], [d * 38, y0 + 15 - f * 0.6], [d * 23, y0 + 16 - f * 0.2]], { web: K.web, bone: K.iron, claw: K.horn, end: [d * 9, y0 + 8], cs: d, dip: 0.36 });
  tube(cv, [[5, y0 + 12], [13, y0 + 20], [23 + S.sway * 3, y0 + 19], [29 + S.sway * 4, y0 + 13]], [4, 3.2, 2.2, 1.4], STONE2); { const q = [29 + S.sway * 4, y0 + 13]; plate(cv, [[q[0] - 3, q[1] + 1], [q[0] - 4, q[1] - 5], [q[0] + 4, q[1] - 10], [q[0] + 5, q[1] - 1], [q[0] + 1, q[1] + 3]], K.iron, 1.4); }
  for (const [x, d] of [[7, 0], [-6, 1]]) { tube(cv, [[x, y0 + 9], [x - 4, y0 + 16], [x - 1, y0 + 21]], [5.4, 4.4, 3.4], d ? STONE : STONE2); talons(cv, [x - 1, y0 + 21], Math.PI * 0.58, 10, 2.2, K.horn, 3); }
  const bd = round(cv, [[-13, y0 - 8], [0, y0 - 13], [13, y0 - 7], [12, y0 + 5], [5, y0 + 14], [-6, y0 + 13], [-12, y0 + 4]], STONE);
  for (const l of [[[-6, y0 - 4], [-1, y0 + 1], [-5, y0 + 5], [0, y0 + 11]], [[5, y0 - 8], [8, y0 - 2], [5, y0 + 3]]]) { cv.part({ ol: 'none', cast: false, clip: bd }); cv.stroke(l, [1.5, 1.4, 1.1, 0.5].slice(0, l.length), LAVA); cv.part({ ol: 'none', cast: false, clip: cv.cur }); cv.stroke(l, [0.7, 0.7, 0.5, 0.2].slice(0, l.length), LAVA2); }
  plate(cv, [[-13, y0 - 7], [-6, y0 - 12], [15, y0 + 4], [12, y0 + 10], [6, y0 + 8]], K.iron, 1.8); for (const [x, y] of [[-5, -7], [3, -1], [10, 5]]) rivet(cv, x, y0 + y, 1.5, GOLD);
  tube(cv, [[-10, y0 - 6], [-19, y0 + 1], [-24, y0 + 1 - S.sway2]], [5, 4.6, 3.8], STONE); plate(cv, [[-22, y0 - 5], [-15, y0 - 6], [-15, y0 + 3], [-21, y0 + 6], [-26, y0 + 2]], K.iron, 1.6); talons(cv, [-25, y0 + 1 - S.sway2], Math.PI * 0.86, 12, 2.3, K.horn, 4);
  // 頭: 鉄の 面・四本の つの・さけた 口
  const T = at(-6 + S.hurt * 4, y0 - 17, -0.04 + S.hurt * 0.25, 0.92), P = (l) => T.all(l), o = 2 + S.breath + S.hurt * 3;
  horn(cv, P([[8, -7], [17, -9], [24, -17], [22, -28]]), 3.6, K.horn); cv.part({ ol: 'line', cast: true }); cv.poly(P([[9, -3], [24, -9], [20, -1], [24, 4], [10, 5]]), STONE2, { n: 'sphere' });
  round(cv, P([[-14, 6 + o], [-4, 5], [9, 3], [10, 11], [1, 16 + o * 0.5], [-9, 15 + o]]), STONE); cv.part({ ol: 'none', cast: false }); cv.poly(P([[-15, 3], [-11, 9 + o], [-2, 10 + o * 0.6], [7, 6], [7, 0]]), mouthIn, { n: [0, 0] }); for (const [x, h] of [[-11, 6], [-6, 5], [-1, 5]]) fang(cv, ...T([x, 10 + o * 0.7]), 1.8, h, -1, OLD);
  round(cv, P([[-17, 3], [-14, -6], [-5, -12], [6, -12], [13, -5], [13, 4], [6, 6], [-4, 4.6], [-11, 6]]), STONE); for (const [x, h] of [[-14, 6], [-9.4, 8], [-4.6, 5.6], [0, 7]]) fang(cv, ...T([x, 4.4]), 1.9, h, 1, OLD);
  slit(cv, T, -6, -1.4, 5.4, 1.9, -0.36, K, S.hurt || S.shut);
  const m = plate(cv, P([[-17, -3], [-12, -10], [-4, -15], [5, -15.4], [13, -9], [16, 1], [10, 0], [5, -5], [-2, -6.4], [-10, -3.6]]), K.iron, 2.2); gilt(cv, P([[-15, -3.4], [-9, -5.6], [-2, -8], [6, -6.6], [12, -1]]), 0.8, m); scar(cv, P([[1, -15], [3, -11], [1, -8]]), 1, m);
  horn(cv, P([[4, -11], [13, -15], [20, -13], [27, -22], [24, -34]]), 4.2, K.horn); spike(cv, T([-6, -12]), -2.1, 11, 2.8, K.horn);
};
// はねる 兵: 鉄の 口輪と くびわの 狼。せなかと 尾が 炎
const wolf = (K) => (cv, S) => {
  const b = -S.breath * 1 + S.hurt * 2, w = S.sway * 2.4, lx = S.hurt * 4, FUR = K.blue ? K.hide : M6(['#1c0c0e', '#341618', '#542624', '#7c3f34', '#b06e54', '#f0c096'], '#0a0406'), FUR2 = K.blue ? K.hide2 : M6(['#12080a', '#241012', '#3a1a1a', '#582c26', '#80503e', '#b88a6c'], '#060304');
  for (const [a, L, r, u] of [[-0.95, 23, 6, 0], [-0.5, 27, 7, 1], [-0.05, 19, 5.4, 0]]) fire(cv, [27 + u, -31 + b], a + S.sway * 0.1, L, r, K, S.sway * 1.4); tube(cv, [[18, -26 + b], [25, -30 + b], [31, -33 + b]], [5, 4.4, 2.8], FUR2);
  const leg = (x, y, k, m, m2, far) => { tube(cv, [[x, y], [x + k[0], y * 0.5], [x + k[1], -6]], [6.6, 4.6, 3.4], m); plate(cv, [[x + k[1] - 4, -12], [x + k[1] + 3.6, -13], [x + k[1] + 4, -4], [x + k[1] - 4, -4]], far ? K.iron2 : K.iron, 1.4); round(cv, [[x + k[1] - 8, 0], [x + k[1] - 7, -4.6], [x + k[1] + 1, -6], [x + k[1] + 5, -2], [x + k[1] + 4, 0.2]], m); for (const q of [-7, -3.6, -0.4]) fang(cv, x + k[1] + q, -2, 1.4, 3.4, 1, OLD); };
  leg(19, -23 + b, [6, 5], FUR2, 0, true); leg(-6, -24 + b, [-1, 1], FUR2, 0, true);
  for (let i = 6; i >= 0; i--) { const u = i / 6, x = mix(-13, 21, u), y = -39 + b + Math.sin(u * 3.1) * -1 + u * 6; fire(cv, [x, y + 4], -1.75 + u * 0.75 + S.sway * 0.07, 25 - u * 9 + (i % 2) * 4, 6.2 - u * 1.4, K, S.sway); }
  const bd = round(cv, [[-20, -34 + b], [-12, -43 + b], [4, -40 + b], [18, -37 + b], [26, -28 + b], [22, -17], [8, -18], [-5, -14], [-17, -20]], FUR); for (const l of [[[-8, -24], [-3, -20], [-6, -16]], [[2, -26], [7, -22], [4, -18]], [[14, -30], [19, -26], [17, -20]]]) cv.crease(l, 1, -0.45, { parts: [bd] });
  { const p = plate(cv, [[-4, -41 + b], [10, -40 + b], [15, -30 + b], [10, -21], [-1, -22], [-6, -31 + b]], K.iron, 2.4); gilt(cv, [[-4, -24], [9, -23], [13, -30 + b]], 0.9, p); scar(cv, [[0, -38], [5, -32], [4, -26]], 1.4, p); for (const [x, y] of [[-1, -38], [9, -37]]) rivet(cv, x, y + b, 1.4, GOLD); }
  leg(20, -22 + b, [1, -1 - w], FUR, 0, false); leg(-13, -23 + b, [-4, -3 + w], FUR, 0, false);
  // 首・くびわ・頭
  const T = at(-25 + lx, -39 + b * 1.4, 0.04 + S.hurt * 0.2, 1.06), P = (l) => T.all(l), o = 2.6 + S.breath + S.hurt * 3;
  round(cv, [[-24 + lx, -48 + b], [-12, -51 + b], [-3, -38 + b], [-8, -20], [-19, -20], [-25 + lx, -30 + b]], FUR); { const c = [[-24 + lx, -26 + b], [-14, -28 + b], [-5, -39 + b], [-7, -48 + b]]; for (const [x, y, a] of [[-20, -26, 1.9], [-12, -28, 1.3], [-6, -36, 0.4]]) spike(cv, [x, y + b], a, 11, 2.8, K.horn); cv.part({ ol: 'line', cast: true }); cv.stroke(curve(c, 4), curve(c, 4).map(() => 3.4), K.iron); }
  for (const [l, m] of [[[[4, -9], [12, -25], [15, -8]], FUR2], [[[-3, -10], [2, -27], [9, -9]], FUR]]) plate(cv, P(l), m, 1.8);
  round(cv, P([[-15, 7 + o], [-5, 6], [6, 4], [7, 12], [-2, 15 + o * 0.5], [-11, 14 + o]]), FUR); cv.part({ ol: 'none', cast: false }); cv.poly(P([[-18, 3], [-13, 9 + o], [-3, 10 + o * 0.6], [6, 5], [5, 0]]), K.blue ? flat('#0c2a6a') : flat('#6a160a'), { n: [0, 0] }); for (const [x, h] of [[-13, 7], [-8.4, 5], [-4, 6]]) fang(cv, ...T([x, 10 + o * 0.8]), 1.8, h, -1, OLD);
  round(cv, P([[-23, 0], [-21, -4], [-11, -7], [-5, -13], [6, -13], [12, -4], [10, 6], [2, 5], [-7, 4], [-18, 5]]), FUR); for (const [x, h] of [[-19.6, 6.6], [-15, 9], [-10, 6], [-5.4, 7.4], [-0.6, 5]]) fang(cv, ...T([x, 3.4]), 1.9, h, 1, OLD);
  cv.part({ ol: 'none', cast: false }); cv.poly(P([[-24, -1], [-21, -4.4], [-18.6, -3], [-20, 0]]), NIGHT, { n: [0, 0] }); slit(cv, T, -4.4, -3.6, 5.2, 1.9, -0.36, K, S.hurt || S.shut);
  const m = plate(cv, P([[-20, -3.8], [-12, -8.6], [-6, -14.6], [3, -17], [11, -12], [14, -2], [8, -4], [3, -8.4], [-3, -8.6], [-9, -5], [-15, -1.6]]), K.iron, 2.2); gilt(cv, P([[-16, -3.8], [-9, -7], [-3, -10.4], [4, -10.2], [10, -5.4]]), 0.8, m); for (const [x, y, a, l] of [[-3, -15, -1.9, 12], [4, -16, -1.35, 15]]) spike(cv, T([x, y]), a, l, 3, K.horn);
};
// たての 番兵: 竜の かおの 大だて・黒い 炎の かぶと・長い 斧やり
const DARKF = { fire: [flat('#4a1c86'), flat('#9a4cf0'), flat('#f0d8ff')] };
const sentry = (K) => (cv, S) => {
  const b = -S.breath * 0.7 + S.hurt * 2, lx = S.hurt * 4, w = S.sway * 3, A = { ...K, ...DARKF };
  cape(cv, S, K, 1 + lx, 22 + lx, -56 + b, 47);
  boot(cv, [9, -27], 11 + w, Math.max(0, S.sway2) * 2, K, true); boot(cv, [-2, -27], -3 - w, Math.max(0, -S.sway2) * 2, K, false);
  { const T = at(21 + lx, -36 + b, 0.1); cv.part({ ol: 'line', cast: true }); cv.stroke(T.all([[0, 35], [0, -42]]), [1.9, 1.9], K.iron2); plate(cv, T.all([[1, -28], [9, -32], [15, -29], [13, -39], [15, -48], [8, -45], [1, -44]]), K.iron, 2.2); plate(cv, T.all([[-1, -30], [-8, -35], [-9, -41], [-1, -42]]), K.iron, 1.6); plate(cv, T.all([[-3, -41], [-4, -47], [0, -60], [4, -47], [3, -41]]), K.iron, 1.8); gilt(cv, T.all([[-3, -30], [3, -30]]), 1.3); gilt(cv, T.all([[-3, -43], [3, -43]]), 1.3); }
  const bd = round(cv, [[-14, -55 + b], [-3, -61 + b], [10, -60 + b], [18, -50 + b], [15, -33], [7, -24], [-8, -24], [-14, -35]].map(([x, y]) => [x + lx * 0.6, y]), K.iron); for (const y of [-42, -35, -28]) { cv.crease(curve([[-14, y], [-2, y + 3], [16, y]], 4), 1, -0.55, { parts: [bd] }); cv.crease(curve([[-14, y + 1.6], [-2, y + 4.6], [16, y + 1.6]], 4), 0.5, 0.36, { parts: [bd] }); }
  rag(cv, [-8, -27], [12, -27], 16, 5, K.cloth, S.sway); plate(cv, [[-13, -30], [14, -30], [13, -24], [-12, -24]], K.iron2, 1.4);
  tube(cv, [[14 + lx, -52 + b], [23 + lx, -42 + b], [20 + lx, -36 + b]], [5.6, 5, 4.4], K.hide2); cv.part({ ol: 'line', cast: true }); cv.ell(20 + lx, -36 + b, 5, 4.6, K.iron2);
  guard(cv, 13 + lx, -55 + b, 9.6, 1, K); dragHelm(cv, at(-4 + lx * 1.4, -66 + b * 1.3, S.hurt * 0.2, 0.9), S, A, { fire: true });
  // 大だて: 竜の かお（つの・目・きば）
  const T = at(-17 + lx * 0.6, -29 + b * 0.6, -0.03 + S.hurt * 0.1), P = (l) => T.all(l);
  for (const [x, y, a] of [[-13, -20, 3.5], [-14, -4, 3.1], [-11, 11, 2.7]]) spike(cv, T([x, y]), a, 9, 2.8, K.horn);
  plate(cv, P([[0, -27], [8, -31], [16, -28], [16, -4], [13, 13], [6, 23], [0, 30], [-6, 23], [-13, 13], [-16, -4], [-16, -28], [-8, -31]]), GOLD, 1.8);
  const f = plate(cv, P([[0, -23], [8, -27], [13, -24.6], [13, -4], [10.6, 11], [4.6, 20], [0, 25.6], [-4.6, 20], [-10.6, 11], [-13, -4], [-13, -24.6], [-8, -27]]), K.iron, 3); scar(cv, P([[9, -22], [5, -12], [8, -3]]), 1.5, f);
  for (const d of [-1, 1]) { cv.part({ ol: 'soft', cast: true, clip: f }); cv.lock(T([d * 3, -8]), T([d * 9, -14]), T([d * 9, -23]), 2.4, 0.15, K.horn, { seg: 7, ease: 1.1, lw: 0.8 }); cv.part({ ol: 'soft', cast: false, clip: f }); cv.poly(P([[d * 2, -2], [d * 8.6, -6.6], [d * 8, -1.6], [d * 4, 1.4]]), LAVA, { n: [0, 0] }); cv.part({ ol: 'none', cast: false, clip: f }); cv.poly(P([[d * 4, -1.8], [d * 7, -4], [d * 6.6, -2], [d * 4.6, -0.4]]), LAVA2, { n: [0, 0] }); }
  cv.part({ ol: 'soft', cast: false, clip: f }); cv.poly(P([[-8, 7], [0, 4], [8, 7], [6, 14], [0, 18], [-6, 14]]), NIGHT, { n: [0, 0] }); for (const x of [-5.4, -1.9, 1.9, 5.4]) fang(cv, ...T([x, 5.6 + Math.abs(x) * 0.16]), 1.5, 5.6, 1, OLD); for (const x of [-3.4, 0, 3.4]) fang(cv, ...T([x, 15.6 - Math.abs(x) * 0.5]), 1.4, 4.6, -1, OLD);
};
// 斧を なげる 兵: 黒い よろいの 小さな 竜に のる 騎兵
const rider = (K) => (cv, S) => {
  const b = -S.breath * 0.8 + S.hurt * 2, lx = S.hurt * 4, SC = M6(['#22081a', '#3f1026', '#651d32', '#923442', '#c86a5c', '#ffc498'], '#0e0309'), SC2 = M6(['#16050f', '#2a0a1a', '#451424', '#662430', '#944a44', '#cc8c74'], '#080206');
  // 尾・奥の つばさ・奥の 足
  tube(cv, [[16, -26 + b], [27, -22], [35 + S.sway * 2, -14], [40 + S.sway * 3, -20]], [7, 5, 3, 1.6], SC2); plate(cv, [[38 + S.sway * 3, -18], [36 + S.sway * 3, -26], [44 + S.sway * 3, -32], [44 + S.sway * 3, -21]], K.iron, 1.4);
  fold(cv, S, K, 10, -44 + b, 1.12);
  const leg = (x, m, far) => { tube(cv, [[x, -20], [x + 3, -13], [x, -6]], [7, 5.4, 4.2], m); plate(cv, [[x - 4, -14], [x + 5, -15], [x + 5, -5], [x - 4, -5]], far ? K.iron2 : K.iron, 1.6); round(cv, [[x - 8, 0], [x - 7, -5], [x + 2, -6], [x + 6, -2], [x + 5, 0.2]], m); for (const q of [-7, -3.4, 0]) fang(cv, x + q, -2.4, 1.6, 4, 1, OLD); };
  leg(19, SC2, true); leg(-8, SC2, true);
  const bd = round(cv, [[-17, -30 + b], [-8, -38 + b], [8, -37 + b], [21, -31 + b], [24, -20], [14, -12], [-6, -12], [-17, -19]], SC); for (const l of [[[-10, -20], [-4, -16], [2, -17]], [[6, -18], [12, -15], [17, -17]]]) cv.crease(l, 1, -0.45, { parts: [bd] });
  { const p = plate(cv, [[-13, -36 + b], [14, -37 + b], [17, -26 + b], [9, -19], [-8, -19], [-15, -26 + b]], K.iron, 2.2); gilt(cv, [[-13, -25 + b], [-7, -21], [8, -21], [15, -27 + b]], 0.9, p); scar(cv, [[5, -33], [9, -28], [7, -23]], 1.3, p); }
  leg(14, SC, false); leg(-13, SC, false);
  // 竜の 首と 頭
  tube(cv, [[-11, -30 + b], [-22, -38 + b], [-24 + lx, -50 + b]], [9, 7, 5.6], SC); for (const [x, y, a] of [[-9, -39, -0.9], [-15, -45, -0.5], [-18, -53, -0.4]]) spike(cv, [x, y + b], a, 9, 2.6, K.horn); plate(cv, [[-26, -38 + b], [-17, -43 + b], [-13, -36 + b], [-21, -30 + b]], K.iron2, 1.6);
  const T = at(-27 + lx, -55 + b * 1.4, 0.06 + S.hurt * 0.2, 0.84), P = (l) => T.all(l), o = 2 + S.breath + S.hurt * 3;
  horn(cv, P([[5, -7], [14, -10], [21, -8], [27, -14]]), 3.2, K.horn); round(cv, P([[-15, 6 + o], [-5, 6], [6, 3], [7, 10], [-2, 14 + o * 0.5], [-11, 12 + o]]), SC); cv.part({ ol: 'none', cast: false }); cv.poly(P([[-17, 3], [-12, 8 + o], [-3, 9 + o * 0.6], [6, 4], [5, 0]]), flat('#7a1c0c'), { n: [0, 0] }); for (const [x, h] of [[-12, 6], [-7, 5]]) fang(cv, ...T([x, 9 + o * 0.8]), 1.7, h, -1, OLD);
  round(cv, P([[-21, 0], [-18, -5], [-8, -7], [-3, -12], [6, -11], [11, -3], [9, 5], [1, 4], [-8, 4], [-17, 4.6]]), SC); for (const [x, h] of [[-17, 6], [-12, 7.6], [-7, 5.4], [-2, 6]]) fang(cv, ...T([x, 3.4]), 1.8, h, 1, OLD); slit(cv, T, -3.4, -3, 4.8, 1.8, -0.36, K, S.hurt || S.shut);
  plate(cv, P([[-15, -5.6], [-8, -9], [-3, -14.6], [6, -14], [12, -5], [6, -4.6], [2, -8], [-4, -7.4], [-10, -4]]), K.iron, 1.8); horn(cv, P([[3, -11], [11, -16], [19, -14], [26, -22], [25, -30]]), 3.6, K.horn);
  // 騎兵: 足・体・頭・斧
  tube(cv, [[4, -41 + b], [-5, -36 + b], [-3, -26 + b]], [5, 4.6, 3.6], K.hide2); plate(cv, [[-9, -31 + b], [-1, -33 + b], [0, -22 + b], [-11, -21 + b]], K.iron, 1.6);
  rag(cv, [4, -58 + b], [13, -56 + b], 25, 5, K.cloth, 2.4 + S.sway * 1.6);
  const rb = round(cv, [[-6, -57 + b], [1, -61 + b], [10, -57 + b], [12, -47 + b], [7, -39 + b], [-3, -39 + b], [-7, -48 + b]], K.iron); crestMark(cv, 0, -50 + b, 0.56, rb);
  tube(cv, [[-5 + lx * 0.5, -55 + b], [-13, -49 + b], [-17, -47 + b]], [4, 3.6, 3], K.hide2);
  dragHelm(cv, at(0 + lx, -66 + b * 1.2, S.hurt * 0.2, 0.56), S, K);
  const h = [19 + lx, -66 + b + S.sway2 * 0.9]; tube(cv, [[9, -55 + b], [18, -55 + b], h], [4.2, 3.8, 3.2], K.hide2); guard(cv, 10, -56 + b, 6, 1, K, 1);
  const Q = at(h[0], h[1], 0.34 + S.sway2 * 0.04); cv.part({ ol: 'line', cast: true }); cv.stroke(Q.all([[0, 9], [0, -13]]), [1.6, 1.6], K.horn); for (const d of [-1, 1]) { const a = plate(cv, Q.all([[d * 1, -7], [d * 7, -4], [d * 11, -5], [d * 9.6, -11], [d * 11, -17], [d * 6, -16], [d * 1, -13]]), STEEL, 1.8); void a; } spike(cv, Q([0, -13]), Math.atan2(Q([0, -14])[1] - Q([0, -13])[1], Q([0, -14])[0] - Q([0, -13])[0]), 7, 2.2, STEEL); cv.part({ ol: 'line', cast: true }); cv.ell(h[0], h[1], 3.8, 3.6, K.iron2);
};
const sparks = (c, d, X = -26) => (g, S) => { if (S.down) return; for (let i = 0; i < 9; i++) { const u = (S.t + i * 0.37) % 1, x = X + ((i * 41) % (34 - X)); g.ell(x + u * 6, -26 - u * 34 - ((i * 23) % 14), 1.7 * (1 - u) + 0.4, 1.9 * (1 - u) + 0.4, i % 2 ? c : d, (1 - u) * 0.8, true); } };

export const SIDE_SKY = {
  side_dragoon: { size: [42, 50], u: 2, pad: [1, 1], kind: 'swing', paint: dragoon(K5), under: halo(K5, 0, -42, 34, 42, 0.26) },
  side_dragoon2: { size: [42, 50], u: 2, pad: [1, 1], kind: 'swing', paint: dragoon(K5G), under: halo(K5G, 0, -42, 36, 44, 0.4), over: sparks('#ffc23a', '#fff2b0') },
  side_garg5: { size: [54, 38], u: 2, pad: [2, 4], kind: 'bite', paint: garg(K5), under: halo(K5, 0, -36, 34, 30, 0.26) },
  side_wolf5: { size: [52, 36], u: 2, pad: [1, 1], kind: 'bite', paint: wolf(K5), under: halo(K5, 0, -34, 42, 32, 0.26), over: sparks('#ff8a2e', '#ffe08a', -4) },
  side_wolf52: { size: [52, 36], u: 2, pad: [1, 1], kind: 'bite', paint: wolf(K5B), under: halo(K5B, 0, -34, 44, 34, 0.4), over: sparks('#5cd0ff', '#eafcff', -4) },
  side_sentry: { size: [42, 52], u: 2, pad: [1, 1], kind: 'swing', paint: sentry(K5), under: halo(K5, 0, -44, 34, 43, 0.26) },
  side_rider5: { size: [48, 44], u: 2, pad: [1, 1], kind: 'swing', paint: rider(K5), under: halo(K5, 0, -40, 40, 38, 0.26) },
};
