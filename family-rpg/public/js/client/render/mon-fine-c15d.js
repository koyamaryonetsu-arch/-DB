// 第5部 第1章 第4幕「大あごの王」の 魔物 6ぴき（第154回。はじめから こまかい 絵 res 8）
//   ホネカブリ（自分より 大きな あばら骨を 家の ように かぶった 小さな 竜）・ガラガラシッポ（しっぽの 骨を 鳴らす 足の 速い トカゲ竜）・ソラノソウジヤ（骨の 谷を はく まじめな 大きな 鳥）
//   スナケムリン（砂ぼこりの かたまり。くしゃみで 広がる）・ホネミガキ（骨を みがく つや自まんの 虫）・カゲバシリ（夜の 色の 走り竜。にらむが こわがり）
//   骨は どれも 化石（白く、まるく、花や こけが つく）。書き方は 第1幕（mon-fine-c15a.js）と おなじ。ざひょうは 1ドット = 2マス
import { curve } from './mon-fine-kit.js';
import { C15M, stand, E, spots, legOf, toes } from './c15d-kit.js';

const { MAW, TON, DARK, so } = C15M, LINE = '#2a1a30', TAU = Math.PI * 2;
export const BONE = so(['#a08c84', '#c6b4a4', '#e6d8c2', '#f8f0de', '#fffdf4', '#ffffff'], '#54423e'), BONED = so(['#8a7874', '#ac9a90', '#cebeac', '#e6dac8', '#f8f0e2', '#ffffff'], '#483836');
const LF = so(['#1e5a38', '#2f7c48', '#4ca458', '#7cc868', '#b8ec90', '#f0ffd0'], '#123a2a'), GOLD = so(['#9a6420', '#c88c2c', '#f0b844', '#ffd878', '#fff0b4', '#ffffff'], '#553410'), PETAL = so(['#a83a58', '#d05870', '#f4808a', '#ffaaa6', '#ffd4c8', '#fff4ee'], '#6a1e3a'), WOOD = so(['#5a3826', '#7c5236', '#a4744c', '#cc9c6a', '#ecc898', '#fff0d0'], '#341e18');
const leafAt = (K, x, y, a, L, w, m = LF) => { const T = K.sub(x, y, a), id = T.poly([[0, 0], [w, -L * 0.4], [w * 0.5, -L * 0.8], [0, -L], [-w * 0.5, -L * 0.8], [-w, -L * 0.4]], m); T.crease([[0, -L * 0.08], [0, -L * 0.88]], 0.6, 0.28, [id]); };
const flower = (K, x, y, r) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; K.ball(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, r * 0.72, PETAL, { cast: false }); } K.ball(x, y, r * 0.6, r * 0.6, GOLD, { ol: 'soft', cast: false }); };

// ═════ ホネカブリ ═════
const CO = so(['#8e3a3c', '#b85248', '#e47a58', '#ffa67c', '#ffd2ac', '#fff4e2'], '#4e1c26'), COD = so(['#743036', '#984442', '#c26650', '#e48e70', '#f8bc9c', '#ffe6d2'], '#40181f'), BEL = so(['#c09a78', '#dcbc94', '#f6e2ba', '#fff4d8', '#ffffff', '#ffffff'], '#6a4c3a');
// 骨は 頭では なく「大きな あばらの ほら」。せなかに かぶって、家の ように 歩く（あぶないと 中に ひっこむ）
function helmet(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 9 }), by = -S.breath * 0.9 + S.wind * 3 + dn * 6, w = S.sway * 2, hide = S.wind * 9 + S.hurt * 8, P = (l) => l.map(([x, y]) => [x, y + by]);
  const B = K.sub(3, by * 1.1, S.sway * 0.03 - S.hit * 0.1 + S.wind * 0.05 + dn * 0.05), arc = (u) => [-34 + u * 68, -51 - Math.sin(u * Math.PI) * 15 + u * 4];
  // おくの あばら
  for (let i = 0; i < 5; i++) { const [x, y] = arc(0.12 + i * 0.19); B.tube([[x + 2, y], [x + 9, y + 12], [x + 10, y + 28], [x + 4, -12]], [2.6, 2.8, 2.4, 1.5], BONED, { root: true, bias: -0.16 }); }
  // 小さな 竜
  K.tube(P([[18, -16], [30, -12], [40, -15 + w], [47, -24 + w * 1.6]]), [7.4, 5, 3.2, 1.4], CO, { root: true }); for (const [x, y] of [[29, -16], [37, -17]]) K.lock([x, y + by + 2], [x + 1, y + by - 2 + w * 0.4], [x + 4, y + by - 4 + w * 0.6], 1.8, GOLD);
  for (const [a, b] of [[-9, -13], [19, 23]]) { K.tube([[a, -15 + by], [b, -3]], [5, 3.8], COD, { root: true, bias: -0.1 }); toes(K, b, 0, 4.8, COD, BONED, -0.1); }
  const id = K.poly(P([[-20, -18], [-17, -30], [-3, -37], [13, -36], [24, -27], [25, -15], [14, -8], [-6, -7], [-17, -10]]), CO, { sph: [0, -23 + by, 24, 16] }, 5); K.poly(P([[-22, -13], [-6, -12], [10, -12], [28, -15], [20, 0], [-18, 0]]), BEL, { ol: 'none', clip: id, cast: false }); spots(K, id, [[-6, -31 + by, 2.6], [3, -27 + by, 2.2], [12, -31 + by, 2.4], [18, -23 + by, 2]], COD);
  for (const [a, b] of [[-14, -20 - S.hit * 5], [12, 11 + S.hit * 4]]) { K.tube([[a, -15 + by], [b, -3]], [6, 4.4], CO, { root: true }); toes(K, b, 0, 5.6, CO, BONE); }
  // 顔: ほらの 入り口から
  const H = K.sub(-34 + hide - S.hit * 6, -28 + by + S.hit * 2 + dn * 3, S.hit * -0.06 + S.sway * 0.03 - S.wind * 0.06 + dn * 0.06), op = S.open * 6;
  K.tube([[-13, -22 + by], [-28 + hide - S.hit * 5, -26 + by]], [10, 9], CO, { root: true });
  H.poly([[-13, 3], [-4, 4], [5, 2], [3, 8 + op * 0.7], [-7, 9 + op]], MAW); H.ball(-5, 7.4 + op * 0.8, 4, 1.8, TON, { ol: 'none', clip: cv.cur, cast: false }); H.poly([[-13, 5 + op], [-6, 7.4 + op], [3, 6 + op * 0.6], [9, 2], [8, 8], [-2, 11.4 + op], [-10, 9.6 + op]], BEL);
  const hd = H.poly([[-18, 2], [-18, -4], [-13, -9], [-4, -14], [6, -13], [13, -6], [12, 3], [4, 7], [-8, 6]], CO, { sph: [-3, -4, 16, 11] }, 5); H.poly([[-21, 0], [-11, 0], [-2, 3], [7, 6], [-6, 11], [-20, 8]], BEL, { ol: 'none', clip: hd, cast: false }); spots(H, hd, [[3, -11, 2], [8, -6, 1.7]], COD); H.dot(-15.4, -3.6, 0.9, 0.7, LINE); if (op < 1) H.ink([[-15, 3], [-9, 5.4], [-2, 4.6], [2, 2.4]], 4, LINE); else for (const x of [-12, -7]) H.poly([[x - 1.4, 4.4], [x + 1.4, 4.6], [x, 7.4]], BONE, { cast: false }, 0);
  E(H, S, -3.4, -4, 9.6, 10.4, 1, { iris: ['#1e4a5a', '#38a8b8', '#d4fcff'], lid: 0.06, tilt: -0.06 }); H.glow(2, 2.4, 2.8, 1.6, '#ff6a6a', 0.6);
  // 手前の あばら・背骨
  for (let i = 0; i < 5; i++) { const [x, y] = arc(0.2 + i * 0.185), l = -7 - (i === 4 ? 5 : 0); B.tube([[x, y + 1], [x - 6, y + 13], [x - 7 + i * 1.2, (y + l) / 2 + 9], [x + 1 + i, l]], [3.6, 3.9, 3.2, 1.9], BONE, { root: true }); B.ball(x + 1 + i, l, 2.5, 2.2, BONE, { ol: 'soft', cast: false }); }
  for (let i = 0; i < 8; i++) { const [x, y] = arc(i / 7), a = (i / 7 - 0.5) * 0.9, V = B.sub(x, y, a); V.poly([[-2.6, -3], [-1.6, -10 - Math.sin(i / 7 * Math.PI) * 4], [2.4, -11 - Math.sin(i / 7 * Math.PI) * 4], [3, -3]], BONED, { cast: false }, 3); V.ball(0, 0, 5.6, 4.8, BONE, { cast: false }); V.ball(-1, -1, 1.7, 1.4, BONED, { ol: 'none', cast: false, clip: cv.cur }); }
  B.poly([[2, -70], [9, -72], [18, -71], [24, -66], [16, -65], [7, -66]], LF, { cast: false }, 4); flower(B, 12, -73, 3.4); leafAt(B, 20, -69, 1, 7, 2.6);
}

// ═════ ガラガラシッポ ═════
const SN = so(['#9a6a24', '#c49034', '#ecba50', '#ffd97e', '#fff0b8', '#ffffff'], '#553614'), SND = so(['#805820', '#a4782e', '#ca9c46', '#e6bc6c', '#f8dc9e', '#fff6dc'], '#482e12'), TQ = so(['#1a6a72', '#2a8e90', '#48b8ac', '#82dcc8', '#c4f6e4', '#ffffff'], '#113f48');
function rattler(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 11 }), by = -S.breath * 0.8 + S.wind * 4 + dn * 7, sh = S.idle ? Math.sin(S.t * TAU * 3) * 1.4 : S.wind ? 3 : S.hit ? -3 : 0, P = (l) => l.map(([x, y]) => [x, y + by]), st = S.hit * 5;
  for (const [a, b, c] of [[-13, -19 - st, 1], [21, 27 + st, -1]]) { legOf(K, [a, -17 + by], [b, -3], [9, 9], [5, 3.6, 2.6], c, SND, { bias: -0.12 }); toes(K, b, 0, 4.6, SND, BONED, -0.12); }
  // しっぽ: 高く 上げて、骨の わを 鳴らす
  const T = dn ? [[18, -14], [28, -8], [36, -7], [42, -10]] : [[20, -20 + by], [36, -17 + by], [47, -28], [45 + sh * 0.4, -44], [34 + sh, -53]]; K.tube(T, [9, 6.6, 5, 4, 3.2], SN, { root: true }); const tid = cv.cur; if (!dn) for (const [x, y] of [[33, -22], [44, -30], [46, -40]]) K.ball(x, y, 3.4, 2.4, TQ, { ol: 'none', clip: tid, cast: false, rot: 0.8 });
  { const e = T[T.length - 1], R = K.sub(e[0], e[1], (dn ? 1.8 : -0.85) + sh * 0.06); for (let i = 4; i >= 0; i--) { const y = -3 - i * 5.4, r = 7.4 - i * 0.9, o = (i % 2 ? 1 : -1) * sh * 0.5; R.ball(o, y, r, 3.6, i % 2 ? BONED : BONE, { cast: false }); R.ball(o - r * 0.55, y - 0.8, 1.2, 0.8, DARK, { ol: 'none', cast: false }); R.ball(o + r * 0.5, y - 0.8, 1.2, 0.8, DARK, { ol: 'none', cast: false }); } }
  const id = K.poly(P([[-24, -20], [-20, -28], [-4, -31], [14, -30], [27, -23], [29, -15], [18, -9], [-4, -8], [-20, -11]]), SN, { sph: [0, -20 + by, 30, 13] }, 5); K.poly(P([[-28, -14], [-8, -13], [12, -13], [32, -14], [26, -2], [-24, -2]]), BEL, { ol: 'none', clip: id, cast: false }); for (const x of [-12, -1, 10, 20]) K.poly(P([[x - 3, -34], [x + 3.4, -34], [x + 2.4, -22], [x, -18], [x - 2, -23]]), TQ, { ol: 'none', clip: id, cast: false }, 4);
  for (const [x, h] of [[-15, 4.4], [-7, 6], [2, 6.4], [11, 5.6], [19, 4]]) K.poly(P([[x - 3, -28.6 + Math.abs(x) * 0.08], [x + 2.6, -31 - h], [x + 4, -28 + Math.abs(x) * 0.08]]), TQ, { cast: false }, 0);
  for (const [a, b, c] of [[-16, -25 - st, 1], [16, 13 + st, -1]]) { legOf(K, [a, -17 + by], [b, -3], [9.4, 9.4], [6, 4.2, 3], c, SN); toes(K, b, 0, 5.2, SN, BONE); }
  // 頭: 大きな にやり顔・えりの ひれ
  const H = K.sub(-27 - S.hit * 4, -29 + by + S.wind * -3, S.sway * 0.03 - S.hit * 0.1 + S.wind * 0.1 + dn * 0.05), op = S.open * 8, e = S.ear * 1.4;
  K.tube(P([[-14, -20], [-21, -25], [-25 - S.hit * 4, -29]]), [9.4, 8.6, 8], SN, { root: true });
  H.poly([[5, -9], [9, -21 - e], [14, -13], [21, -15 - e], [19, -6], [24, -1], [16, 3], [15, 10], [6, 7]], TQ, {}, 0); { const f = cv.cur; for (const [x, y] of [[9, -18], [20, -13], [22, -1]]) H.crease([[5, -1], [(5 + x) / 2, (y - 1) / 2], [x, y]], 0.8, -0.3, [f]); }
  H.poly([[-20, 2], [-8, 3], [7, 0], [6, 8 + op * 0.4], [-8, 10 + op]], MAW); H.ball(-6, 8 + op * 0.7, 6, 2, TON, { ol: 'none', clip: cv.cur, cast: false }); H.poly([[-21, 5 + op], [-10, 8 + op], [2, 7 + op * 0.5], [10, 1], [10, 7], [0, 12.4 + op * 0.7], [-13, 12 + op]], BEL);
  const hd = H.poly([[-25, 2], [-25, -4], [-17, -8], [-9, -14], [2, -14], [10, -8], [11, 0], [4, 4.6], [-8, 5.4], [-18, 4.6]], SN, { sph: [-6, -5, 19, 11] }, 5); H.poly([[-27, 0], [-14, 1], [0, 2], [10, -1], [6, 8], [-24, 8]], BEL, { ol: 'none', clip: hd, cast: false }); spots(H, hd, [[1, -10, 2.4], [6, -6, 1.8]], TQ); H.dot(-21.4, -3.4, 0.9, 0.7, LINE); for (const x of [-19, -14, -9, -4]) H.poly([[x - 1.5, 4], [x + 1.5, 4.2], [x, 7]], BONE, { cast: false }, 0);
  if (!op) H.ink([[-23, 4], [-12, 7], [0, 6], [7, 0]], 4, LINE); E(H, S, -6, -6.4, 9.4, 9, 1, { iris: ['#1a4a52', '#30a8a0', '#d0fff0'], lid: 0.26, tilt: 0.12 }); H.glow(1, 1.4, 2.8, 1.6, '#ff7a5a', 0.55);
}
const rattleFx = (g, S) => { if (S.down) return; const k = S.idle ? 0.5 + 0.5 * Math.abs(Math.sin(S.t * TAU * 1.5)) : 1; for (const [x, y, d] of [[7, -72, -1], [38, -76, 1]]) for (const r of [0, 5]) g.line(curve([[x + d * r - d * 1.6, y - 5], [x + d * (r + 1.4), y], [x + d * r - d * 1.6, y + 5]], 5), '#fff0b0', 0.9 * k, 4); };

// ═════ ソラノソウジヤ ═════
const SL = so(['#2c3a5e', '#40527e', '#5e74a4', '#8ca2cc', '#c2d2ee', '#f6faff'], '#1a2240'), SLD = so(['#232e4c', '#334266', '#4a5e88', '#6e84ac', '#a0b2d2', '#dce6f6'], '#151b33'), FLUF = so(['#a8a4b8', '#ccc8d8', '#ecebf4', '#ffffff', '#ffffff', '#ffffff'], '#5c586e'), SK = so(['#a85a5e', '#cc7a74', '#ee9e8e', '#ffc2ac', '#ffe2d0', '#fff8f0'], '#5e2c38'), BK = so(['#a85a14', '#d08020', '#f6ae38', '#ffd270', '#ffeeb4', '#ffffff'], '#5a2e0e');
const SNA = so(['#7a6424', '#a08834', '#ccb450', '#ead87c', '#fcf2b0', '#ffffff'], '#443610'), SNB = so(['#665420', '#88722c', '#ae9844', '#d0bc68', '#ecdc9c', '#fffae0'], '#3a2e0e');
function sweeper(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 6 }), by = -S.breath * 0.9 + S.wind * 2 + dn * 13, sw = S.idle ? S.sway * 5 : S.wind ? 13 : S.hit ? -15 : dn ? -6 : 0, B = K.sub(0, by, S.hit * -0.08 + S.wind * 0.07);
  // 足・尾ばね
  for (const [x, b] of [[10, -0.12], [-1, 0]]) { K.tube([[x, -24 + by], [x + 1, -12], [x, -3]], [3.4, 2.4, 2.2], BK, { root: true, bias: b }); for (const k of [-6.4, -2.4, 2.4]) K.tube([[x, -2.6], [x + k * 0.7, -1.4], [x + k, -0.6]], [1.9, 1.7, 1.2], BK, { bias: b, cast: false }); }
  for (const [a, L] of [[2.15, 27], [1.9, 30], [1.62, 27]]) { const T = B.sub(14, -30, a + S.sway * 0.03); T.poly([[-4, 0], [-4.6, -L * 0.7], [0, -L], [4.6, -L * 0.7], [4, 0]], SLD); T.crease([[0, -2], [0, -L * 0.9]], 0.6, 0.24, [cv.cur]); }
  const id = B.poly([[-13, -47], [-6, -60], [8, -61], [20, -51], [24, -36], [17, -22], [3, -17], [-9, -23], [-15, -35]], SL, { sph: [2, -40, 21, 23] }, 5); B.poly([[-20, -54], [-6, -54], [2, -40], [2, -24], [-4, -14], [-20, -20]], FLUF, { ol: 'none', clip: id, cast: false }); for (const y of [-44, -37, -30]) B.crease([[-13, y], [-8, y + 2.4], [-3, y], [0, y + 2]], 0.7, -0.2, [id]);
  // ほうき（木の 枝と 草）: つばさで もつ
  const sx = -21 + sw, up = S.wind * -9 + S.hit * -2; K.tube([[-7 + sw * 0.1, -58 + by], [sx, -21 + up]], [1.8, 1.6], WOOD, { root: true });
  { const Q = K.sub(sx, -21 + up, 0.3 - sw * 0.02); for (const [a, L, m] of [[-9, 17, SNB], [9, 17, SNB], [-5, 19, SNA], [5, 19, SNA], [0, 20, SNB]]) Q.poly([[-2.2, 0], [2.2, 0], [a + 2.6, L], [a, L + 1.6], [a - 2.6, L]], m, { cast: false }, 0); Q.tube([[-4, 1.4], [4, 1.4]], 1.6, PETAL, { cast: false }); }
  // つばさ
  const w = S.hit ? 1 : S.wind ? -0.6 : S.flap * 0.12; for (let i = 0; i < 5; i++) { const T = B.sub(17 - i * 1.4, -48 + i * 5, 1.9 + i * 0.16 + w * 0.3 - dn * 0.1); T.poly([[-3.6, 0], [-4.6, -18 + i], [0, -27 + i * 2.6], [4.6, -18 + i], [3.6, 0]], i % 2 ? SLD : SL); T.crease([[0, -4], [0, -23 + i * 2]], 0.6, 0.24, [cv.cur]); }
  { const hx = -11 + sw * 0.4, hy = -40 + up * 0.5; B.poly([[-3, -56], [9, -57], [15, -48], [8, -38], [hx + 5, hy + 6], [hx - 4, hy + 5], [hx - 5, hy - 2], [-4, -46]], SL, { sph: [4, -48, 15, 12] }, 4); const a = cv.cur; for (const [x, y] of [[8, -50], [3, -46], [-2, -42]]) B.crease([[x - 4, y - 2], [x, y + 1.6], [x + 5, y - 1]], 0.7, -0.24, [a]); for (const k of [0, 1, 2]) B.ball(hx - 4 + k * 1.4, hy - 1 + k * 3, 2.7, 1.9, SLD, { cast: false, rot: -0.3 }); }
  // くび・えりまきの 羽毛・頭
  const H = B.sub(-16 - S.hit * 6 + S.wind * 4, -79 + S.hit * 7 - S.wind + dn * 13, S.sway * 0.03 + dn * 0.12 - S.hit * 0.08); B.tube([[0, -58], [-1, -70 + dn * 5], [-7 - S.hit * 3, -76 + S.hit * 4 + dn * 10], [-13 - S.hit * 6 + S.wind * 4, -76 + S.hit * 7 + dn * 13]], [6, 5, 4.8, 5], SK, { root: true });
  for (const [x, y, r] of [[-11, -57, 5.4], [11, -58, 5.6], [-7, -54, 5.4], [6, -54, 5.8], [-1, -53, 6]]) B.ball(x, y - S.breath * 0.4, r, r * 0.86, FLUF, { cast: false });
  { const T = B.sub(-3, -50, 0.1); T.poly([[0, 0], [-7, -4], [-8, 3]], PETAL, { cast: false }, 3); T.poly([[0, 0], [7, -4], [8, 3]], PETAL, { cast: false }, 3); T.ball(0, 0, 2.2, 2, PETAL, { cast: false }); }
  const op = S.open * 5; H.poly([[-8, 2], [-20, 4 + op * 0.4], [-14, 6.4 + op], [-4, 7 + op * 0.7]], BK); H.poly([[-9, 5], [-10, -3], [-5, -9], [3, -10], [9, -5], [10, 2], [5, 7], [-3, 8]], SK, { sph: [-1, -2, 11, 10] }, 5); H.poly([[-6, 4.6], [-7, -3], [-15, -5], [-24, -2], [-27, 5], [-25, 10], [-22, 4.6], [-15, 4]], BK, { sph: [-15, -1, 12, 7] }, 5); H.dot(-11, -1.6, 1, 0.6, LINE);
  for (const [a, b] of [[4, 12], [7, 9]]) H.lock([a, -8], [a + 1 + S.ear * 1.4, -b - 2], [a + 5 + S.ear * 2, -b - 5], 1.7, FLUF);
  E(H, S, -1, -1, 8, 7.6, 1, { iris: ['#3a2a10', '#b88a2c', '#fff0b0'], lid: 0.36, tilt: 0.06 }); H.poly([[-7, -4.6], [-3, -7.4], [3, -7.4], [6, -5], [2, -4.8], [-4, -4.2]], FLUF, { cast: false }, 3); H.glow(3, 4, 2.4, 1.4, '#ff6a6a', 0.5);
}
const sweepFx = (g, S) => { const n = S.hit ? 9 : 4; for (let i = 0; i < n && !S.down; i++) { const q = ((S.idle ? S.t : 0.45) + i / n) % 1; g.ell(-36 - q * (S.hit ? 14 : 7) - (i % 3) * 2, -3 - q * (S.hit ? 20 : 8) - (i % 2) * 3, 1.6 + q * 3, 1.3 + q * 2.2, '#f0e0b8', 0.8 * (1 - q)); } };

// ═════ スナケムリン ═════
const DU = so(['#946838', '#b8864c', '#dcae6e', '#f2d096', '#ffeabe', '#fffaf0'], '#583a22'), DUD = so(['#7c5630', '#9c7040', '#c0925a', '#dab47c', '#f0d4a4', '#fff2d8'], '#48301c');
const RNOSE = so(['#a83a2c', '#d05038', '#f47a50', '#ffa880', '#ffd8bc', '#ffffff'], '#64201c');
function dusty(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 6, rot: 0.4 }), k = 1 + S.breath * 0.025 + S.wind * -0.07 + S.hit * 0.13, by = -S.breath * 1.2 - S.wind * 3 + S.hit * 2 + dn * 4, B = K.sub(0, by, S.sway * 0.02, 1), f = dn ? 0.74 : 1, t = S.t * TAU;
  const puff = (x, y, r, m, p = 0, o = {}) => B.ball(x * k, y * k * f, (r + (S.idle ? Math.sin(t + p) * 0.6 : 0)) * k, (r * 0.92 + (S.idle ? Math.cos(t + p) * 0.5 : 0)) * k * (dn ? 0.86 : 1), m, o);
  for (const [x, y, r, p] of [[-26, -9, 9, 0], [27, -9, 9.4, 1], [-28, -26, 10, 2], [29, -27, 10.6, 3], [-17, -47, 11, 4], [16, -50, 12, 5], [0, -57, 10, 6], [30, -44, 6, 2]]) puff(x, y, r, DUD, p, { bias: -0.06 });
  B.tube([[20 * k, -58 * f], [30 * k, -66 * f - S.sway * 2], [25, -73 * f - S.sway * 2], [18, -68 * f - S.sway]], [6, 4.4, 2.8, 1.4], DU); // うずの まきげ
  const id = B.poly([[0, -58], [13, -57], [24, -46], [30, -30], [28, -13], [17, -5], [0, -3], [-17, -5], [-28, -13], [-30, -30], [-24, -46], [-13, -57]].map(([x, y]) => [x * k, y * k * f]), DU, { sph: [-5, -32 * f, 32, 29] }, 5);
  for (const [x, y, r, p] of [[-23, -8, 8.4, 1], [-9, -5, 8.6, 2], [7, -5, 9, 3], [22, -8, 8.4, 4]]) puff(x, y, r, DU, p, { cast: false });
  for (const [x, y, r, p] of [[-26, -36, 7, 2], [27, -38, 7.4, 5], [-15, -53, 7.4, 3], [2, -57, 8, 0], [17, -53, 7, 4]]) puff(x, y, r, DU, p, { cast: false, ol: 'soft' });
  spots(B, id, [[-21, -22, 1.2], [-17, -17, 0.9], [22, -34, 1.1], [9, -13, 1], [-10, -13, 1.2], [20, -40, 0.9], [-22, -43, 1], [4, -50, 1.1], [-6, -49, 0.8]].map(([x, y, r]) => [x * k, y * k * f, r]), DUD);
  { const R = []; for (let i = 0; i <= 15; i++) { const a = i / 15 * 9 + 0.6, r = 1 + i * 0.52; R.push([17 * k + Math.cos(a) * r, -22 * f + Math.sin(a) * r * 0.9]); } B.crease(R, 0.9, -0.3, [id]); }
  // こまかい 石
  for (const [x, y, r, p] of [[-37, -40, 2.6, 0], [38, -52, 2.2, 2], [39, -20, 2.8, 4], [-34, -56, 1.8, 5]]) if (!dn) B.ball(x * k + Math.cos(t + p) * 2, y * k + Math.sin(t + p) * 2, r, r * 0.8, BONED, { cast: false });
  // 顔: 大きな 鼻が むずむず
  const H = B.sub(-5 - S.hit * 3, -33 * f + S.wind * -3, S.wind * 0.1 - S.hit * 0.08), n = S.wind ? 1.24 : S.hit ? 0.94 : 1 + (S.idle ? Math.max(0, Math.sin(t * 2)) * 0.07 : 0);
  if (S.wind || S.hit) for (const d of [-1, 1]) { const x = d * 10; H.ink([[x + d * 4, -9], [x - d * 3, -6], [x + d * 4, -3]], 5, LINE, 0); H.ink([[x - 4.4, -12 + (d < 0 ? -1 : 1.4)], [x + 4.4, -12 + (d < 0 ? 1.4 : -1)]], 4, LINE, 0); } else for (const d of [-1, 1]) E(H, S, d * 10, -6, 9, 10, d, { iris: ['#4a2a18', '#a8683c', '#ffe0a8'], lid: 0.2, tilt: -0.12, look: [-0.05, 0.2] });
  if (S.hit) { H.ball(-1, 10, 9, 8, MAW); H.ball(-1, 14, 5, 3, TON, { ol: 'none', clip: cv.cur, cast: false }); } else if (S.wind) H.poly([[-5, 9], [0, 7.4], [6, 9], [4, 14], [-3, 14]], MAW); else H.ink([[-6, 11], [-3, 9], [0, 11], [3, 9], [6, 11]], 4, LINE);
  H.ball(-1, 2, 5.6 * n, 4.8 * n, RNOSE, { cast: false }); for (const d of [-1, 1]) { H.glow(d * 16, 4, 3.4, 2, '#ff8a6a', 0.55); }
  // 手（葉の ハンカチ）
  { const u = S.wind ? [-17, -31] : S.hit ? [-39, -26] : [-33, -17 + S.flap * 1.4]; leafAt(B, u[0] - 3, u[1] + 9, S.hit ? -1 : -0.15 + S.sway * 0.06, 17, 6); B.ball(u[0], u[1], 5.4, 5, DU); const r = S.hit ? [38, -34] : S.wind ? [24, -36] : [33, -17 - S.flap * 1.4]; B.ball(r[0], r[1], 5.4, 5, DU); }
}
const sneeze = (g, S) => { if (S.hit) for (let i = 0; i < 16; i++) { const a = Math.PI + (i / 15 - 0.5) * 1.2, r = 24 + (i * 7 % 5) * 6; g.ell(-6 + Math.cos(a) * r, -24 + Math.sin(a) * r, 2.6 + (i % 3) * 1.3, 2 + (i % 3), '#fff0cc', 0.75); } else if (S.idle) for (let i = 0; i < 6; i++) { const q = (S.t + i / 6) % 1; g.ell(-38 + i * 15 + q * 5, -4 - q * 20, 1.2 + q * 2, 1 + q * 1.6, '#f8e4b8', 0.75 * (1 - q)); } };

// ═════ ホネミガキ ═════
const SH = so(['#1c3a8a', '#2a5cc0', '#3c90e0', '#6cd0ee', '#c0fae8', '#ffffff'], '#14225a'), SHP = so(['#4a2a94', '#6c40bc', '#9864dc', '#c898f4', '#ecd4ff', '#ffffff'], '#2a1660'), LEG6 = so(['#3a2a60', '#523e82', '#7058a8', '#987ecc', '#c8b4ec', '#f4ecff'], '#201540'), CLO = so(['#b8642c', '#dc8838', '#fab454', '#ffd88c', '#fff2c8', '#ffffff'], '#64331a');
function polisher(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 5 }), by = -S.breath * 0.8 + S.wind * 2 + dn * 6, B = K.sub(0, by, S.hit * -0.04 + S.wind * 0.04), rub = S.idle ? Math.sin(S.t * TAU * 2) * 5 : S.wind ? 9 : S.hit ? -8 : 0;
  const leg = (x, u, m, b) => { K.tube([[x, -16 + by], [x + (u - x) * 0.55, -22 + by * 0.5]], [3, 2.6], m, { root: true, bias: b }); K.tube([[x + (u - x) * 0.55, -22 + by * 0.5], [u, -1.6]], [2.4, 1.6], m, { root: true, ol: 'soft', bias: b }); K.ball(u - 1.4, -1, 3, 1.4, m, { cast: false, bias: b }); };
  for (const [x, u] of [[4, 0], [18, 21], [28, 40]]) leg(x, u, LEG6, -0.14);
  // せなか: 2まいの つやつやの 羽（うつりこむ ひかり）
  const id = B.poly([[-15, -18], [-15, -33], [-6, -45], [10, -52], [27, -48], [40, -35], [43, -20], [36, -12], [10, -9], [-8, -11]], SH, { sph: [10, -28, 32, 24] }, 5); B.poly([[-20, -10], [-10, -18], [12, -17], [46, -18], [44, -4], [-18, -4]], SHP, { ol: 'none', clip: id, cast: false }); B.poly([[24, -54], [34, -42], [38, -28], [38, -14], [54, -14], [54, -54]], SHP, { ol: 'none', clip: id, cast: false });
  B.crease([[-12, -36], [6, -40], [26, -36], [42, -22]], 1.4, -0.42, [id]); for (const [l, w] of [[[[-6, -39], [4, -46], [14, -48]], 2.2], [[[19, -47.6], [23, -46]], 1.8]]) B.tube(l, w, BONE, { ol: 'none', clip: id, cast: false, bias: 0.4 }); for (const [x, y, a] of [[4, -30, 5], [20, -28, 6], [32, -24, 4]]) B.ball(x, y, a, a * 0.36, SH, { ol: 'none', clip: id, cast: false, bias: 0.34, rot: 0.1 });
  for (const [x, u] of [[-3, -8], [12, 11], [26, 32]]) leg(x, u, LEG6, 0);
  // 頭と 角（ぶんかれた 角の 先は まるい）
  const H = B.sub(-21 - S.hit * 3, -30 + S.wind * -2, S.sway * 0.03 - S.hit * 0.12 + S.wind * 0.12);
  H.tube([[-4, -8], [-9, -20], [-18, -27 - S.ear], [-22, -24 - S.ear]], [3.4, 3, 2.4, 1.8], SHP, { root: true }); H.tube([[-12, -23], [-11, -31 - S.ear]], [2.2, 1.6], SHP, { root: true }); for (const [a, b, c] of [[2, 14, 6], [6, 17, 11]]) { H.tube([[a, -9], [a + 3, -b], [a + c, -b - 5 + S.sway]], [0.9, 0.7], LEG6); H.ball(a + c, -b - 5.4 + S.sway, 1.9, 1.7, CLO, { cast: false }); }
  const hd = H.poly([[-14, 2], [-13, -6], [-5, -11], [5, -10], [10, -3], [9, 6], [2, 11], [-8, 10]], SH, { sph: [-3, -2, 14, 12] }, 5); H.tube([[-8, -7.6], [-3, -9.4], [1, -9]], 1.2, BONE, { ol: 'none', clip: hd, cast: false, bias: 0.4 });
  E(H, S, -4, -0.6, 9, 9.6, 1, { iris: ['#6a2a10', '#f0902c', '#fff0a0'], lid: 0.22, tilt: -0.04 }); H.glow(1, 5.6, 2.6, 1.6, '#ff7ab0', 0.6); if (S.open > 0.2) H.poly([[-13, 5], [-8, 6], [-3, 6], [-6, 11 + S.open], [-11, 10 + S.open]], MAW); else H.ink([[-12, 4.6], [-9, 7.4], [-4, 7.2]], 4, LINE);
  // みがく 骨（りょう手で だいて、布で こする）
  const qx = -30 - S.hit * 9 + S.wind * 4, qy = -13 + by * 0.4 - S.hit * 4 + dn * 6, qa = -1.02 - S.hit * 0.4 + S.wind * 0.3 - dn * 0.4, q = K.sub(qx, qy, qa); q.tube([[0, 13], [0, -13]], [3.6, 3.2], BONE); for (const y of [15, -15]) for (const d of [-1, 1]) q.ball(d * 3.4, y, 4.2, 4, BONE, { cast: false }); q.tube([[-1.4, 8], [-1.2, -8]], 0.8, BONE, { ol: 'none', cast: false, bias: 0.3 });
  { const R = q.sub(0, rub * 0.8, 0.1); R.poly([[-5.6, -5], [0, -6.4], [5.4, -5], [6.4, 3], [8, 9], [2, 6.4], [-3, 9.4], [-5, 4]], CLO, { cast: false }, 3); R.crease([[-3, -3], [0, 1], [-1, 6]], 0.7, -0.24, [cv.cur]); }
  const g = (a, b) => [qx + a * Math.cos(qa) - b * Math.sin(qa), qy + a * Math.sin(qa) + b * Math.cos(qa)], h1 = g(3, rub * 0.8), h2 = g(2, 9); K.tube([[-13, -21 + by], [-17, -14 + by], h1], [3, 2.8, 2.6], LEG6, { root: true }); K.ball(h1[0], h1[1], 3, 2.7, LEG6, { cast: false }); K.tube([[-9, -17 + by], [-12, -9 + by * 0.5], h2], [3, 2.6, 2.4], LEG6, { root: true }); K.ball(h2[0], h2[1], 2.7, 2.5, LEG6, { cast: false });
}
const shine = (g, S) => { if (S.down) return; for (const [x, y, p, r] of [[14, -52, 0, 6], [36, -36, 0.5, 4.4], [-44, -24, 0.25, 5]]) { const k = S.hit ? 1.3 : Math.max(0, Math.sin((S.t + p) * TAU)); if (k > 0.05) g.star(x, y, r * k, '#ffffff'); } };

// ═════ カゲバシリ（中ボス カゲバシリの長も この 絵を つかう）═════
const NI = so(['#161c48', '#222c66', '#34448a', '#5268b4', '#86a0de', '#d4e4ff'], '#0c1030'), NID = so(['#12173c', '#1b2354', '#2a3672', '#425494', '#6c82bc', '#b8caf0'], '#0a0d28'), MO = so(['#3a88b8', '#5cb4d8', '#92e0f0', '#c8f8fc', '#f4ffff', '#ffffff'], '#22567c'), LAV = so(['#8a84b4', '#b0aad4', '#d8d4f0', '#f2f0ff', '#ffffff', '#ffffff'], '#4a4674');
const CRE = so(['#8e2434', '#bc3a3c', '#ea6248', '#ff9a6c', '#ffcea0', '#fff4e0'], '#4c1020'), CRED = so(['#741e30', '#9a3036', '#c44e40', '#e47c5c', '#f8b088', '#ffe2cc'], '#3e0e1a');
// o: call（ほえる）・bow（頭を 下げる）・boss（長: 赤い たてがみ・骨の かざり）
export function shadeRunner(K, cv, S, o = {}) {
  const dn = S.down, bow = o.bow || dn, tr = S.idle && !o.boss ? Math.sin(S.t * TAU * 4) * 0.7 : 0, hy = -36 + (bow ? 12 : 0) - S.breath * 0.9 + S.wind * 6 + S.hit * 2 + (dn && !o.bow ? 8 : 0), tilt = o.call ? 0.26 : bow ? -0.24 : S.hit ? -0.2 : S.wind ? 0.16 : 0.02, B = K.sub(6, hy, tilt), w = S.sway * 2, scared = !o.boss && !S.hit && !S.wind;
  const M = o.boss ? CRE : MO;
  // しっぽ: こわがりは 足の 間に まく ように 下がる
  B.tube(scared && !dn ? [[10, 0], [24, 3], [35, 11 + w * 0.4], [40, 21 + w], [34, 27 + w]] : [[10, 0], [26, -3], [40, -9 + w], [51, -18 + w * 1.6]], [9, 6.4, 4.4, 2.8, 1.4], NI, { root: true }); { const t = cv.cur; for (const [x, y] of scared && !dn ? [[22, 0], [33, 7], [39, 17]] : [[24, -5], [35, -9], [44, -14]]) B.ball(x, y, 2.6, 3.4, M, { ol: 'none', clip: t, cast: false }); }
  const run = S.hit * 9, legs = (x, u, m, b, k) => { legOf(K, [x + 6, hy + 4], [u, -8], [13, 13], [8.4, 5, 3.2], 1, m, { bias: b }); K.tube([[u, -8], [u - 1 + tr * k, -3]], [3, 2.8], m, { ol: 'soft', bias: b, root: true }); toes(K, u - 1 + tr * k, 0, 6, m, BONE, b); K.lock([u + 1, -5], [u - 5, -10], [u - 9, -6], 1.8, BONE); };
  legs(8, 20 + run, NID, -0.12, 1);
  B.tube([[-15, 0], [-21, 5], [-27 - S.hit * 5, 4 + (S.wind ? -8 : 0)]], [3.2, 2.6, 2], NID, { root: true });
  const id = B.poly([[-20, -7], [-12, -14], [2, -14], [14, -9], [18, 0], [11, 9], [-3, 11], [-16, 7]], NI, { sph: [-1, -3, 20, 14] }, 5); B.poly([[-24, 0], [-12, 1], [0, 5], [14, 6], [8, 16], [-20, 14]], LAV, { ol: 'none', clip: id, cast: false }); for (const [x, y] of [[-6, -10], [2, -10], [10, -6]]) B.poly([[x - 2, y - 5], [x + 2, y - 5], [x + 1, y + 3], [x - 0.6, y + 6]], M, { ol: 'none', clip: id, cast: false }, 3); spots(B, id, [[-1, -3, 1], [6, 0, 1.2], [-9, -3, 0.9]], BONE);
  legs(-5, -3 - run, NI, 0, -1);
  // うでの 羽
  { const u = S.hit ? [-34, 2] : S.wind ? [-24, -11] : scared ? [-25, 0 + tr] : [-28, 6]; for (const [k, L] of [[0.2, 11], [0.5, 13], [0.82, 12]]) { const x = -14 + (u[0] + 14) * k, y = 1 + (u[1] - 1) * k; B.lock([x, y], [x + 3, y + L * 0.6], [x + 9 + w, y + L], 2.4, k > 0.4 ? M : NID); } B.tube([[-14, 1], [-19, 7], u], [3.6, 3, 2.4], NI, { root: true }); for (const q of [-0.6, 0, 0.6]) { const a = Math.PI - 0.1 + q; B.lock([u[0], u[1]], [u[0] + Math.cos(a) * 3, u[1] + Math.sin(a) * 3 + 0.6], [u[0] + Math.cos(a) * 6, u[1] + Math.sin(a) * 6 + 2], 1.1, BONE); } }
  // くび → 頭
  const n = o.call ? [-26, -33] : bow ? [-37, 2] : S.hit ? [-38, -12] : S.wind ? [-22, -31] : [-28, -25 + S.breath * 0.6]; B.tube([[-12, -5], [-20, n[1] * 0.42 - 3], [n[0] + 5, n[1] + 3]], [9.4, 7, 6.4], NI, { root: true }); B.tube([[-16, 1], [-24, n[1] * 0.4 + 1], [n[0] + 1, n[1] + 6]], [3, 3, 2.4], LAV, { ol: 'none', cast: false });
  if (o.boss) for (let i = 0; i < 6; i++) { const u = i / 5, x = -9 + (n[0] + 12) * u, y = -11 + (n[1] + 3) * u; B.lock([x, y], [x + 7, y - 7 + w * 0.3], [x + 15 + w, y - 6 + w * 0.6], 3.4, i % 2 ? CRED : CRE); }
  const H = B.sub(n[0], n[1], (o.call ? 0.42 : bow ? 0.1 : S.hit ? 0.1 : 0) - tilt + S.sway * 0.02, 1.04), op = (o.call ? 0.9 : S.open) * 8;
  for (const [a, L, m] of [[0.5, 15, NID], [0.95, 17, M], [1.4, 14, NID]]) { const T = H.sub(7, -7, a + S.ear * 0.14 + (scared ? 0.35 : 0)); T.poly([[-2.4, 0], [-3, -L * 0.6], [0, -L], [3, -L * 0.6], [2.4, 0]], m); }
  H.poly([[-19, 2], [-8, 3], [5, 1], [3, 7 + op * 0.5], [-9, 8 + op]], MAW); H.ball(-7, 6.4 + op * 0.7, 5, 1.8, TON, { ol: 'none', clip: cv.cur, cast: false }); H.poly([[-19, 4 + op], [-10, 6.6 + op], [1, 6 + op * 0.5], [8, 1], [7, 7], [-2, 10 + op * 0.6], [-13, 9.6 + op]], LAV);
  const hd = H.poly([[-23, 1.6], [-23.4, -3.4], [-17, -7], [-9, -11.6], [1, -12.4], [10, -7], [11, 1], [4, 5], [-8, 4.6], [-17, 4]], NI, { sph: [-6, -4, 18, 10] }, 5); H.poly([[-26, 0], [-14, 0.4], [-2, 2], [8, 3], [4, 9], [-24, 8]], LAV, { ol: 'none', clip: hd, cast: false }); H.poly([[-3, -14], [2, -13], [9, -8], [12, -2], [6, -5], [0, -8.6]], M, { ol: 'none', clip: hd, cast: false }); H.dot(-20, -3, 0.9, 0.7, LINE); for (const x of [-17, -12, -7]) H.poly([[x - 1.4, 3.4], [x + 1.4, 3.6], [x, 6.4]], BONE, { cast: false }, 0);
  if (!op) H.ink(o.boss ? [[-21, 3.4], [-10, 6], [2, 5], [6, 1]] : [[-21, 3.4], [-16, 5], [-11, 3.6], [-6, 5.4], [0, 4], [5, 2.4]], 4, LINE);
  E(H, { ...S, shut: S.shut || o.bow }, -5, -4.6, 9.4, 9, 1, { iris: o.boss ? ['#6a1a1a', '#e8502c', '#ffe09a'] : ['#7a4a08', '#f8c020', '#fffac0'], lid: 0.3, tilt: 0.24, pr: scared ? 0.34 : 0.5 }); H.glow(1, 1.4, 2.6, 1.5, '#ff7ab8', 0.5);
  if (scared && !dn && !S.hurt) H.dot(8, -11 + (S.t * 4) % 3, 1.4, 2, '#9ae4ff'); // ひやあせ
  if (o.boss) for (const [x, y, r] of [[-10, -3, 2.6], [-17, 1.6, 3], [-24, 1, 2.6]]) B.ball(x, y + (bow ? 5 : 0), r, r, BONE, { cast: false });
}
const shadow = (cv, S) => shadeRunner(stand(cv, S, { go: 11 }), cv, S);

export const C15D = {
  c15d_skull: { size: [56, 42], u: 2, pad: [6, 3], kind: 'swing', paint: helmet },
  c15d_club: { size: [62, 44], u: 2, pad: [6, 3], kind: 'dash', paint: rattler, over: rattleFx },
  c15d_vulture: { size: [56, 48], u: 2, pad: [6, 3], kind: 'swing', paint: sweeper, over: sweepFx },
  c15d_dust: { size: [54, 40], u: 2, pad: [6, 4], kind: 'cast', paint: dusty, over: sneeze },
  c15d_beetle: { size: [54, 34], u: 2, pad: [6, 4], kind: 'swing', paint: polisher, over: shine },
  c15d_raptor: { size: [60, 44], u: 2, pad: [6, 3], kind: 'bite', paint: shadow },
};
