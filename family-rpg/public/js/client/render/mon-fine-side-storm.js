// 横から見る 冒険（client/famact.js）の ★4「嵐の夜の 海橋」の 手下の こまかい 絵。mon-fine.js の sideFine から 読む（図鑑・戦いには 出ない）
//   ★2・★3 の 黒い 鉄の 軍（mon-fine-side-dark.js）と 同じ 部品: 鉄・つの・ぼろの 赤い 布・細く 光る 目。体は 海の 物（鮫・嵐ガラス・骨の 魚・番人・魚人）
//   役わり ごとに 形を のこす: 歩く 鮫・とぶ カラス・はねる 骨の 魚・たての 番人・機雷を なげる 魚人。強敵は 2体（赤い ひびの 鮫・むらさきの 炎の 骨の 魚）
//   ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）。左を 向く。大きさ・当たりは shared/data/famact-high.js の まま
import { M6, shape, at, curve, spike, fang, mix, mouthIn } from './mon-fine-kit.js';
import { tube } from './mon-fine-rig.js';
import { flat, NIGHT, EDGE, OLD, LAVA, DARK_M3, plate, round, rivet, scar, crack, slit, horn, talons, rag, halo, boot, guard, cape } from './mon-fine-side-dark.js';

const TH = [-0.42, -0.08, 0.26, 0.62, 0.9];
// 海の 軍: 潮で 青黒い 鉄・ふかい 海の 色の はだ・金に 光る 目（主 ネブラスと 同じ）
const K4 = {
  n: 4, iron: M6(['#111a28', '#202e42', '#34485f', '#54708a', '#90adc2', '#eef8ff'], '#060914', TH), iron2: M6(['#0b111c', '#161f2f', '#263548', '#3d5369', '#6a869c', '#b4ccdc'], '#050710', TH),
  hide: M6(['#0c1c30', '#173250', '#264f74', '#3f7497', '#6ca4bd', '#c4e8f0'], '#050a16'), hide2: M6(['#08131f', '#102338', '#1a3a56', '#2c5674', '#4c8098', '#8cbccc'], '#04070f'),
  cloth: M6(['#260a12', '#48121c', '#701e28', '#983030', '#c45048', '#f09a80'], '#0e0509'), belly: M6(['#4e5a6c', '#76869a', '#a2b2c0', '#c8d6de', '#e6f0f4', '#ffffff'], '#1c2432'),
  horn: OLD, trim: M6(['#33261a', '#574026', '#80623a', '#ab8a56', '#d6ba84', '#fbeec8'], '#160e08'), eye: flat('#ffc62e'), core: flat('#fffbd6'), glow: '#ffd24a', halo: '#8fb6ee', heavy: 0,
};
const K4R = { ...DARK_M3, belly: M6(['#4a3034', '#724a4c', '#9c6c68', '#c49a90', '#e4c8bc', '#fff0e8'], '#1c0e10') }; // 強敵（赤い ひび）
const K4V = { ...K4, bone: M6(['#3a2c52', '#5e4a80', '#8a74ae', '#b8a4d4', '#dfd2f0', '#ffffff'], '#180f26', [-0.4, -0.1, 0.2, 0.56, 0.9]), eye: flat('#d05cff'), core: flat('#fbe6ff'), glow: '#c25cff', halo: '#b07aff', curse: 1 }; // 強敵（のろい）

const fin = (cv, l, m) => { cv.part({ ol: 'line', cast: true }); cv.poly(shape(l, 3), m, { n: 'sphere', cx: 0.7 }); return cv.cur; };
// 鮫・魚人の 頭（左向き。鼻先 x -24）。鉄の めんの 下に 光る 目・大きく さけた 口
function sharkHead(cv, T, S, K, o = {}) {
  const P = (l) => T.all(l), op = 3 + S.breath * 1.2 + S.hurt * 3;
  fin(cv, P([[2, -10], [10, -29], [22, -33], [17, -20], [18, -6]]), K.hide2); // 頭の ひれ
  if (o.gill) for (const [x, y, a] of [[13, 2, 0.1], [12, 8, 0.6]]) spike(cv, T([x, y]), a, 14 * T.s, 3.4 * T.s, K.hide);
  cv.part({ ol: 'line', cast: true }); cv.poly(shape(P([[-15, 4 + op], [-4, 3], [10, 3], [12, 12], [2, 17 + op * 0.4], [-9, 13 + op]]), 3), K.hide, { n: 'sphere' }); // 下あご
  cv.part({ ol: 'none', cast: false }); cv.poly(P([[-20, 1], [-13, 6 + op], [-3, 9 + op * 0.5], [7, 5], [6, -1], [-8, -2]]), K.heavy ? flat('#5a120c') : mouthIn, { n: [0, 0] });
  for (const [x, y, h] of [[-13, 7, 6], [-8, 8.6, 5], [-2.6, 8.6, 5.4], [2.6, 7, 4]]) fang(cv, ...T([x, y + op * 0.7]), 1.9 * T.s, h * T.s, -1, OLD);
  const id = round(cv, P([[-25, -3], [-19, -9], [-8, -14], [6, -15], [16, -8], [17, 4], [11, 8], [5, 3], [-4, 1], [-14, 2.4], [-22, 2]]), K.hide, { sph: [...T([-4, -7]), 24 * T.s, 16 * T.s] });
  for (const [x, h] of [[-20, 6], [-15.6, 8], [-10.6, 6.4], [-5.8, 8], [-1, 5.6], [3.6, 6]]) fang(cv, ...T([x, 1]), 2 * T.s, h * T.s, 1, OLD);
  for (const x of [9, 12, 15]) cv.crease(P([[x, -3], [x - 1.4, 1], [x, 5]]), 0.9, -0.6, { parts: [id] }); // えら
  cv.part({ ol: 'none', cast: false }); cv.poly(P([[-21, -4.4], [-18.4, -6], [-17.6, -4.4], [-19.6, -3.4]]), NIGHT, { n: [0, 0] });
  slit(cv, T, -7, -4.6, 5.6, 1.8, -0.36, K, S.hurt || S.shut);
  const m = plate(cv, P([[-15, -8], [-9, -13.6], [0, -18.6], [11, -16.6], [18, -8], [18.6, 3], [12, -1], [7, -7], [-2, -8.4], [-9, -7]]), K.iron, 2.6); cv.crease(P([[-9, -10.4], [0, -13.6], [10, -11.4], [16, -3]]), 0.8, 0.4, { parts: [m] });
  if (K.heavy) crack(cv, P([[0, -18], [3, -12], [8, -10], [8, -5], [14, -3]]), 1.4, m); else scar(cv, P([[-3, -17], [2, -12], [2, -8]]), 1.3, m); rivet(cv, ...T([14, -7]), 1.3, K.trim);
  horn(cv, P([[8, -13], [18, -18], [26, -15], [30, -24], [26, -34]].map(([x, y]) => [x - 2, y])), 4 * T.s, K.horn, o.cut || 1);
}
// 三叉の ほこ
function trident(cv, T, K, L) {
  cv.part({ ol: 'line', cast: true }); cv.stroke(T.all([[0, L], [0, -L * 1.1]]), [1.8, 1.8], M6(['#1a1216', '#2c2024', '#443236', '#664c4c', '#947468', '#d0b098'], '#0c080a'));
  const y = -L * 1.1; for (const d of [-1, 1]) plate(cv, T.all([[0, y + 2], [d * 8, y - 3], [d * 9.4, y - 18], [d * 5, y - 7], [0, y - 3]]), K.iron, 1.4); plate(cv, T.all([[-3, y + 1], [-3.4, y - 9], [0, y - 24], [3.4, y - 9], [3, y + 1]]), K.iron, 1.8); plate(cv, T.all([[-5, y + 1], [5, y + 1], [4, y + 6], [-4, y + 6]]), K.iron2, 1.2);
}

// 歩く 兵: 鉄の めんの 鮫。のこぎり刃の 大がま
const corsair = (K) => (cv, S) => {
  const b = -S.breath * 0.7 + S.hurt * 2, w = S.sway * 5, lx = S.hurt * 4;
  tube(cv, [[8, -20], [20, -17], [28 + S.sway * 2, -9]], [6, 4.4, 2.4], K.hide2); fin(cv, [[26 + S.sway * 2, -10], [38 + S.sway * 3, -20], [34 + S.sway * 3, -8], [39 + S.sway * 3, 0], [28 + S.sway * 2, -5]], K.hide2); // 尾
  cape(cv, S, K, 0 + lx, 19 + lx, -40 + b, 30);
  boot(cv, [7, -19], 9 + w, Math.max(0, S.sway2) * 3, K, true); boot(cv, [-3, -19], -5 - w, Math.max(0, -S.sway2) * 3, K, false);
  tube(cv, [[-8 + lx, -34 + b], [-17, -28 + b], [-22, -27 + b]], [5.4, 4.8, 4.2], K.hide2);
  const bd = round(cv, [[-13, -38 + b], [-4, -43 + b], [9, -42 + b], [16, -33 + b], [14, -21], [6, -15], [-7, -15], [-13, -23]].map(([x, y]) => [x + lx * 0.6, y]), K.iron); for (const y of [-30, -23]) { cv.crease(curve([[-13, y + b * 0.5], [-3, y + 3], [14, y]], 4), 1, -0.55, { parts: [bd] }); cv.crease(curve([[-13, y + 1.6 + b * 0.5], [-3, y + 4.6], [14, y + 1.6]], 4), 0.5, 0.36, { parts: [bd] }); }
  if (K.heavy) crack(cv, [[-6, -37], [-2, -31], [-7, -26], [-1, -19]], 1.5, bd); else scar(cv, [[-8, -36], [-3, -28], [-4, -21]], 1.5, bd);
  rag(cv, [-10, -18], [10, -18], 13, 5, K.cloth, S.sway); plate(cv, [[-12, -20], [11, -20], [11, -15], [-12, -15]], K.iron2, 1.4); rivet(cv, -1, -17.4, 2, K.trim);
  // のこぎり刃の まがった 刀
  const T = at(-21 + lx, -27 + b + S.sway2 * 1.2, 0.5 + S.sway2 * 0.06, 0.98); cv.part({ ol: 'line', cast: true }); cv.stroke(T.all([[7, 3], [-4, -1]]), [1.9, 1.9], K.horn);
  const bl = plate(cv, T.all([[-3, -5], [-8, -7], [-16, -15], [-19, -27], [-15, -37], [-27, -28], [-30, -20], [-25, -19.6], [-28, -12], [-21, -11.6], [-21, -4], [-14, -4.4], [-11, 2], [-6, 1.6]]), K.iron, 2.2); cv.part({ ol: 'none', clip: bl, cast: false }); cv.stroke(T.all([[-18, -34], [-27, -24], [-25, -14], [-18, -6], [-8, 0]]), [0.6, 1.4, 1.5, 1.4, 1], K.heavy ? LAVA : EDGE);
  cv.part({ ol: 'line', cast: true }); cv.ell(-21 + lx, -27 + b, 4.6, 4.4, K.iron2);
  guard(cv, 11 + lx, -38 + b, 8.6, 1, K); sharkHead(cv, at(-5 + lx * 1.4, -47 + b * 1.3, -0.04 + S.hurt * 0.2, 0.88), S, K, { cut: K.heavy ? 1 : 0.6 });
  guard(cv, -10 + lx, -32 + b, 6, -1, K, 0);
};
// とぶ 兵: 鉄の くちばしの 嵐ガラス。黒い 羽・つの・赤い えり布
const FEA = M6(['#0c0e1c', '#191d33', '#2a3150', '#444f76', '#7685a8', '#c6d6ea'], '#05060e'), FEA2 = M6(['#090b16', '#131628', '#1f253f', '#343d5e', '#57648a', '#98a8c6'], '#04050b');
const gale = (K) => (cv, S) => {
  const f = S.flap * 10, y0 = -28 - S.breath * 1.4 + S.hurt * 3;
  for (const d of [1, -1]) { // 羽: 骨から 刃の ような 羽が ならぶ
    const sh = [d * 6, y0 - 5], el = [d * 21, y0 - 17 - f * 0.6], tip = [d * 31, y0 - 19 - f * 1.2], m = d > 0 ? FEA2 : FEA;
    for (let i = 7; i >= 0; i--) { const u = i / 7, p = u < 0.5 ? [mix(sh[0], el[0], u * 2), mix(sh[1], el[1], u * 2)] : [mix(el[0], tip[0], u * 2 - 1), mix(el[1], tip[1], u * 2 - 1)], a = Math.PI / 2 - d * (0.1 + u * 0.9) - d * f * 0.02, L = 17 + u * 9; cv.part({ ol: 'line', cast: true }); const c = Math.cos(a), s = Math.sin(a); cv.poly([[-3.6, 0], [-4, L * 0.6], [0.6, L], [3.8, L * 0.66], [3.6, 0]].map(([x, y]) => [p[0] + c * y - s * x, p[1] + s * y + c * x]), m, { n: 'bevel', bw: 1.8 }); }
    const w = tube(cv, [sh, el, tip], [5, 4.2, 2.4], K.iron2); void w; spike(cv, el, -Math.PI / 2 + d * 0.3, 11, 2.8, K.horn);
  }
  for (const a of [0.5, 0.85, 1.2]) { cv.part({ ol: 'line', cast: true }); const c = Math.cos(a), s = Math.sin(a); cv.poly([[-3, 0], [-3.4, 15], [0, 22], [3.4, 15], [3, 0]].map(([x, y]) => [6 + c * y - s * x + S.sway, y0 + 7 + s * y + c * x]), FEA2, { n: 'bevel', bw: 1.6 }); } // 尾羽
  for (const x of [-7, 2]) { tube(cv, [[x + 2, y0 + 8], [x, y0 + 14], [x - 2, y0 + 16]], [3.2, 2.6, 2.4], K.iron2); talons(cv, [x - 2, y0 + 16], Math.PI * 0.62, 11, 2, K.horn, 3); }
  const bd = round(cv, [[-11, y0 - 6], [0, y0 - 10], [11, y0 - 5], [12, y0 + 5], [4, y0 + 13], [-6, y0 + 11], [-12, y0 + 3]], K.iron); for (const dy of [2, 7]) cv.crease(curve([[-12, y0 + dy], [-2, y0 + dy + 3], [11, y0 + dy - 1]], 4), 0.9, -0.55, { parts: [bd] }); scar(cv, [[-6, y0 - 1], [0, y0 + 4], [3, y0 + 9]], 1.3, bd);
  rag(cv, [-11, y0 - 7], [10, y0 - 7], 11, 6, K.cloth, S.sway * 1.4);
  const T = at(-7 + S.hurt * 4, y0 - 13, -0.05 + S.hurt * 0.25, 0.9), P = (l) => T.all(l), off = S.hurt || S.shut;
  horn(cv, P([[7, -7], [16, -9], [21, -17], [17, -26]]), 3.4, K.horn);
  const hd = round(cv, P([[-10, -4], [-6, -11], [4, -12], [12, -6], [12, 5], [4, 11], [-6, 9], [-11, 3]]), FEA); void hd;
  { const o = 1.6 + S.breath * 0.8 + S.hurt * 3; plate(cv, P([[-8, 4], [-22, 6 + o], [-14, 9 + o], [-3, 9]]), K.iron2, 1.4); } // 下の くちばし
  slit(cv, T, -3.4, -1.6, 4.8, 1.7, -0.34, K, off);
  const bk = plate(cv, P([[-6, -4], [-14, -4.6], [-24, -1], [-31, 8], [-22, 5.4], [-11, 5.6], [-4, 4]]), K.iron, 2.2); cv.crease(P([[-8, 0], [-18, 0.6], [-26, 4]]), 0.7, 0.4, { parts: [bk] });
  const hm = plate(cv, P([[-13, -4.6], [-7, -12], [2, -15.4], [11, -11], [14, -3], [13, 6], [8, 0], [2, -5.4], [-6, -5]]), K.iron, 2.4); scar(cv, P([[-4, -13], [1, -9], [1, -5]]), 1.1, hm);
  horn(cv, P([[4, -10], [12, -14], [19, -12], [23, -20], [19, -30]]), 3.9, K.horn, 0.7);
};
// はねる 兵: 鉄の かぶとの 骨の 魚。せぼねの とげ・赤い ぼろ
const bones = (K) => (cv, S) => {
  const B = K.bone || OLD, y0 = -23 - S.breath * 1.2, w = S.sway * 2.4, X = (u) => mix(-2, 30, u), Y = (u) => y0 + 2 - Math.sin(u * 3) * 4 + w * u;
  { const x = 30, y = Y(1); for (const l of [[[0, 0], [9, -17], [6, -4], [12, 0]], [[0, 1], [10, 17], [5, 5], [12, 1]]]) plate(cv, l.map(([a, b]) => [x + a, y + b]), B, 1.8); }
  for (let i = 5; i >= 0; i--) { const u = 0.16 + i * 0.145, L = 15 - i * 1.7; for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: true }); cv.lock([X(u), Y(u)], [X(u) + 3, Y(u) + d * L * 0.7], [X(u) + 9, Y(u) + d * L], 2.1, 0.2, B, { seg: 7, ease: 1.1, lw: 0.9 }); } }
  tube(cv, Array.from({ length: 7 }, (_, i) => [X(i / 6), Y(i / 6)]), [5, 4.4, 3.2, 2.6], B); for (let i = 1; i < 7; i++) cv.crease([[X(i / 7), Y(i / 7) - 4], [X(i / 7) + 0.6, Y(i / 7) + 4]], 0.9, -0.5, { parts: [cv.cur] });
  rag(cv, [2, Y(0.12) - 7], [15, Y(0.4) - 5], 19, 5, K.cloth, 2 + S.sway * 1.6);
  const T = at(-14 + S.hurt * 3, y0, 0.02 + S.hurt * 0.16 - S.sway2 * 0.03, 1.12), P = (l) => T.all(l), o = 2 + S.breath * 1.4 + S.hurt * 3;
  // 下あご・口の 中・きば
  cv.part({ ol: 'line', cast: true }); cv.poly(P([[-19, 7 + o], [-10, 9 + o], [2, 6 + o * 0.5], [9, 3], [11, 11], [2, 17 + o * 0.5], [-12, 16 + o], [-20, 12 + o]]), B, { n: 'bevel', bw: 2.2 }); cv.part({ ol: 'none', cast: false }); cv.poly(P([[-19, 4], [-17, 9 + o], [-6, 10 + o], [5, 6], [6, 0], [-12, 1]]), K.curse ? flat('#3a0f5c') : NIGHT, { n: [0, 0] });
  for (const [x, h] of [[-16.4, 7], [-11.4, 5], [-6.4, 7], [-1.4, 4.4]]) fang(cv, ...T([x, 9.4 + o]), 2.2, h, -1, OLD);
  const sk = round(cv, P([[-22, 1], [-20, -8], [-11, -16], [2, -18], [13, -11], [15, 0], [10, 6], [2, 3], [-9, 4.6], [-19, 5]]), B, { sph: [...T([-6, -8]), 24, 18] });
  for (const [x, h] of [[-18, 7.4], [-13, 5], [-8, 8], [-2.8, 5.4]]) fang(cv, ...T([x, 3.6]), 2.1, h, 1, OLD);
  cv.part({ ol: 'none', cast: false }); cv.poly(shape(P([[-13, -5], [-8, -10], [0, -10], [3, -5], [-1, 0], [-9, 0]]), 3), NIGHT, { n: [0, 0] }); if (K.curse) cv.glaze(...T([-5, -5]), 8, 6, '#c25cff', 0.7); slit(cv, T, -5, -4.4, 5.4, 2, -0.3, K, S.hurt || S.shut);
  // 鉄の かぶと・とげ
  const hm = plate(cv, P([[-23, -3], [-17, -12], [-7, -19.6], [5, -21], [16, -13], [19, 1], [12, 0], [7, -7.6], [-2, -12], [-11, -9.6]]), K.iron, 2.8); cv.crease(P([[-15, -9.6], [-5, -15.4], [6, -15], [14, -6]]), 0.8, 0.4, { parts: [hm] });
  scar(cv, P([[-3, -19], [2, -13], [3, -9]]), 1.4, hm); rivet(cv, ...T([13, -7]), 1.4, K.trim); rivet(cv, ...T([-13, -11.4]), 1.3, K.trim);
  for (const [x, y, a, l] of [[-10, -17, -2, 11], [0, -20, -1.6, 17], [10, -17, -1.05, 13]]) spike(cv, T([x, y + 2]), a, l, 3.6, K.horn);
};
const curse = (g, S) => { for (let i = 0; i < 12; i++) { const u = (S.t + i * 0.37) % 1, x = -24 + ((i * 47) % 58); g.ell(x, -14 - u * 34 - ((i * 23) % 12), 2.2 * (1 - u) + 0.5, 2.8 * (1 - u) + 0.5, i % 2 ? '#c25cff' : '#f0c8ff', (1 - u) * 0.75, true); } };
// たての 番人: ひれの 耳の かぶと・錨を うった 大だて・三叉の ほこ
const keeper = (K) => (cv, S) => {
  const b = -S.breath * 0.7 + S.hurt * 2, lx = S.hurt * 4, w = S.sway * 3;
  cape(cv, S, K, 1 + lx, 22 + lx, -54 + b, 45);
  boot(cv, [9, -26], 11 + w, Math.max(0, S.sway2) * 2, K, true); boot(cv, [-2, -26], -3 - w, Math.max(0, -S.sway2) * 2, K, false);
  trident(cv, at(21 + lx, -36 + b, 0.1), K, 35);
  const bd = round(cv, [[-14, -53 + b], [-3, -59 + b], [10, -58 + b], [18, -48 + b], [15, -32], [7, -23], [-8, -23], [-14, -34]].map(([x, y]) => [x + lx * 0.6, y]), K.iron); for (const y of [-41, -34, -27]) { cv.crease(curve([[-14, y], [-2, y + 3], [16, y]], 4), 1, -0.55, { parts: [bd] }); cv.crease(curve([[-14, y + 1.6], [-2, y + 4.6], [16, y + 1.6]], 4), 0.5, 0.36, { parts: [bd] }); }
  rag(cv, [-8, -26], [12, -26], 15, 5, K.cloth, S.sway); plate(cv, [[-13, -29], [14, -29], [13, -23], [-12, -23]], K.iron2, 1.4);
  tube(cv, [[14 + lx, -50 + b], [23 + lx, -41 + b], [20 + lx, -35 + b]], [5.6, 5, 4.4], K.hide2); cv.part({ ol: 'line', cast: true }); cv.ell(20 + lx, -35 + b, 5, 4.6, K.iron2);
  guard(cv, 13 + lx, -53 + b, 9.6, 1, K);
  // かぶと: 面の すきまの 目・ひれの 耳・前へ 曲がる つの
  const T = at(-4 + lx * 1.4, -64 + b * 1.3, S.hurt * 0.2, 0.96), P = (l) => T.all(l);
  { const e = fin(cv, P([[8, -4], [20, -18], [19, -8], [29, -7], [21, 1], [27, 9], [15, 7], [8, 6]]), K.hide); for (const q of [[19, -16], [27, -6.4], [25, 8]]) cv.crease(P([[9, 1], q]), 0.8, -0.45, { parts: [e] }); }
  cv.part({ ol: 'line', cast: true }); cv.poly(shape(P([[-12, -2], [-8, -9], [3, -10], [11, -4], [11, 6], [4, 12], [-7, 11], [-12, 5]]), 3), NIGHT, { n: [0, 0] }); slit(cv, T, -5.4, 0.4, 5, 1.8, -0.3, K, S.hurt || S.shut);
  const j = plate(cv, P([[-15, 3], [-9, 5.4], [0, 6], [6, 1], [12, -1], [11, 9], [3, 16], [-8, 19], [-14, 12]]), K.iron, 2); for (const x of [-10, -6.2, -2.4]) cv.crease(P([[x, 8], [x + 0.6, 14.6]]), 0.9, -0.6, { parts: [j] });
  const d = plate(cv, P([[-16, -2], [-13, -10], [-6, -16], [3, -17.6], [11, -14], [15, -5], [15, 4], [8, 0], [2, -4.4], [-6, -3.6]]), K.iron, 2.6); cv.crease(P([[-12, -6], [-3, -9], [6, -8.4], [12, -2]]), 0.8, 0.4, { parts: [d] }); scar(cv, P([[-4, -15], [1, -10], [0, -5]]), 1.2, d);
  plate(cv, P([[-9, -14], [-3, -19], [2, -35], [9, -27], [15, -16], [6, -16]]), K.hide, 2); // ひれの とさか
  horn(cv, P([[2, -11], [9, -18], [1, -25], [-10, -27], [-17, -21]]), 4, K.horn);
  // まるい 大だて ＋ 錨
  const Q = at(-17 + lx * 0.6, -28 + b * 0.6, -0.03 + S.hurt * 0.1), O = (r, n = 12, a0 = 0) => Array.from({ length: n }, (_, i) => [Math.cos(a0 + (i / n) * 6.283) * r * 0.74, Math.sin(a0 + (i / n) * 6.283) * r]);
  for (const a of [2.3, 2.9, 3.5, 4.1]) spike(cv, Q([Math.cos(a) * 14, Math.sin(a) * 19]), a, 9, 2.8, K.horn);
  plate(cv, Q.all(O(25)), K.iron2, 2.4); const f = plate(cv, Q.all(O(20.4)), K.iron, 3.2);
  cv.part({ ol: 'soft', cast: true }); cv.stroke(Q.all([[0, -11], [0, 12]]), [2, 2.2], K.horn); cv.part({ ol: 'soft', cast: true }); cv.stroke(Q.all([[-6, -6], [6, -6]]), [1.7, 1.7], K.horn); cv.part({ ol: 'soft', cast: true }); cv.stroke(curve(Q.all([[-10, 3], [-7, 10], [0, 13], [7, 10], [10, 3]]), 4), curve(Q.all([[-10, 3], [-7, 10], [0, 13], [7, 10], [10, 3]]), 4).map(() => 1.9), K.horn);
  scar(cv, Q.all([[8, -13], [4, -2], [6, 6]]), 1.4, f); for (const a of [0.4, 1.57, 2.74, 3.54, 4.71, 5.88]) rivet(cv, ...Q([Math.cos(a) * 17, Math.sin(a) * 22.6]), 1.4, K.trim);
};
// 機雷を なげる 兵: 魚人。とげの ある 鉄の 玉を かかげる
const miner = (K) => (cv, S) => {
  const b = -S.breath * 0.8 + S.hurt * 2, lx = S.hurt * 4;
  cape(cv, S, K, 2 + lx, 18 + lx, -42 + b, 26);
  boot(cv, [8, -20], 11, 0, K, true); boot(cv, [-4, -20], -7, 0, K, false);
  const bd = round(cv, [[-13, -40 + b], [-4, -47 + b], [8, -46 + b], [15, -37 + b], [14, -23], [6, -16], [-8, -16], [-14, -25]].map(([x, y]) => [x + lx * 0.6, y]), K.hide); cv.part({ ol: 'soft', clip: bd, cast: false }); cv.poly(shape([[-16, -38], [-7, -41], [-1, -32], [-1, -20], [-8, -14], [-17, -22]], 3), K.belly, { n: 'sphere' }); for (const y of [-34, -28, -22]) cv.crease([[-14, y], [-7, y + 2], [-1, y]], 0.8, -0.42, { parts: [cv.cur] });
  plate(cv, [[-12, -41 + b], [-5, -45 + b], [14, -27], [13, -19], [6, -19]], K.iron, 1.8); for (const [x, y] of [[-4, -39], [3, -32], [9, -25]]) rivet(cv, x, y, 1.7, K.trim);
  rag(cv, [-12, -19], [12, -19], 14, 5, K.cloth, S.sway); plate(cv, [[-13, -21], [13, -21], [12, -16], [-12, -16]], K.iron2, 1.4);
  // 奥の うで: つめ
  tube(cv, [[-9 + lx, -39 + b], [-18, -31 + b], [-22, -24 + b]], [5, 4.4, 3.8], K.hide2); talons(cv, [-22, -24 + b], Math.PI * 0.62, 10, 2.1, K.horn, 3); plate(cv, [[-22, -34 + b], [-15, -37 + b], [-15, -29 + b], [-21, -24 + b], [-25, -27 + b]], K.iron, 1.6);
  sharkHead(cv, at(-6 + lx * 1.4, -50 + b * 1.3, S.hurt * 0.2, 0.8), S, K, { gill: true, cut: 0.6 });
  // 手前の うで ＋ 機雷
  const p = [21 + lx, -61 + b + S.sway2 * 0.8]; tube(cv, [[10 + lx, -39 + b], [21 + lx, -39 + b], [21 + lx, -50 + b]], [5.4, 4.8, 4], K.hide); plate(cv, [[14 + lx, -47 + b], [26 + lx, -47 + b], [25 + lx, -38 + b], [16 + lx, -37 + b]], K.iron, 1.8); guard(cv, 11 + lx, -40 + b, 7, 1, K, 1);
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2, q = [p[0] + Math.cos(a) * 8, p[1] + Math.sin(a) * 8]; tube(cv, [q, [q[0] + Math.cos(a) * 3, q[1] + Math.sin(a) * 3], [q[0] + Math.cos(a) * 5, q[1] + Math.sin(a) * 5]], [2, 1.8, 1.6], K.horn); } cv.part({ ol: 'line', cast: true }); cv.ell(p[0], p[1], 9.6, 9.6, K.iron); const bm = cv.cur; cv.crease([[p[0] - 9, p[1] + 1], [p[0], p[1] + 3], [p[0] + 9, p[1] + 1]], 1, -0.55, { parts: [bm] }); cv.part({ ol: 'none', cast: false }); cv.ell(p[0] - 1, p[1] - 2.4, 2.2, 2.2, LAVA);
};
const lamp = (g, S) => { const y = -63.4 - S.breath * 0.8 + S.sway2 * 0.8 + S.hurt * 2, x = 20 + S.hurt * 4; g.ell(x, y, 6, 6, '#ff5a2a', 0.34 + 0.16 * Math.sin(S.t * 12.57), true); };

export const SIDE_STORM = {
  side_corsair: { size: [42, 42], u: 2, pad: [1, 1], kind: 'swing', paint: corsair(K4), under: halo(K4, 0, -33, 34, 33, 0.3) },
  side_corsair2: { size: [42, 42], u: 2, pad: [1, 1], kind: 'swing', paint: corsair(K4R), under: halo(K4R, 0, -33, 34, 33, 0.34) },
  side_gale: { size: [52, 34], u: 2, pad: [6, 4], kind: 'bite', paint: gale(K4), under: halo(K4, 0, -32, 34, 26, 0.3) },
  side_bones: { size: [42, 27], u: 2, pad: [1, 2], kind: 'bite', paint: bones(K4), under: halo(K4, 0, -23, 36, 24, 0.3) },
  side_bones2: { size: [42, 27], u: 2, pad: [1, 2], kind: 'bite', paint: bones(K4V), under: halo(K4V, 0, -23, 38, 26, 0.4), over: curse },
  side_keeper: { size: [40, 50], u: 2, pad: [1, 1], kind: 'swing', paint: keeper(K4), under: halo(K4, 0, -43, 34, 42, 0.3) },
  side_miner: { size: [38, 40], u: 2, pad: [1, 1], kind: 'swing', paint: miner(K4), under: halo(K4, 0, -36, 32, 36, 0.3), over: lamp },
};
