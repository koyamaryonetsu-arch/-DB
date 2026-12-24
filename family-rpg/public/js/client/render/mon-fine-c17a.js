// 第5部 第3章 第1幕「鉄の森」の 魔物 3びき（第159回）。ボスは mon-fine-c17a-boss.js
//   コケボット（頭に こけの ふとんを のせた 四角い ロボット。ねむりながら 歩く。小さな 花と 枕つき）
//   サビマル（さびを 食べる まるい 虫。せなかの 半分は もう ぴかぴか）・チリンバサ（鉄の 葉に とまる 小さな 鳥竜。羽が 葉の 形で、先に 鈴）
import { C15M, stand, E } from './c15d-kit.js';
import { flush } from './mon-fine-c16a.js';

const { MAW, TON, so } = C15M, LINE = '#24303a', TAU = Math.PI * 2;
const phase = (S, i = 0) => Math.sin((S.idle ? S.t : 0.1) * TAU + i);
export const IRON = so(['#5c7478', '#7c969a', '#a4bcb8', '#c8dcd2', '#ecf6ea', '#ffffff'], '#2c4048'), IROND = so(['#485c64', '#607880', '#849ca0', '#a8beba', '#d0e0d8', '#ffffff'], '#24343e');
const MOS = so(['#4a8a48', '#66a850', '#8cc862', '#b8e484', '#e0f8b0', '#ffffff'], '#28503a'), MOSD = so(['#3a7444', '#509050', '#70ac58', '#9ccc74', '#c8ec9c', '#ffffff'], '#224634'), CREAM = so(['#c0ac90', '#dccab0', '#f4e8d0', '#fffaec', '#ffffff', '#ffffff'], '#6c5648');
const RUST = so(['#8a4028', '#b05c30', '#d47c3c', '#ec9c54', '#ffc484', '#ffeccc'], '#4c2420'), COPPER = so(['#6c342c', '#8c4a38', '#b0684a', '#d08e68', '#f0b890', '#ffe4cc'], '#40201f'), SHINE = so(['#4c7ca4', '#6ca0c4', '#94c4dc', '#c4e4f0', '#f0fcff', '#ffffff'], '#28485f'), GOLD = so(['#b8802c', '#dca43c', '#f8cc58', '#ffe88c', '#fff8c8', '#ffffff'], '#6c4418');
export const PINK = so(['#c86484', '#e888a0', '#ffb0bc', '#ffd4d8', '#fff2f0', '#ffffff'], '#743048');
export const bolt = (K, x, y, r = 1.7, id) => K.ball(x, y, r, r, IROND, { ol: 'soft', cast: false, ...(id === undefined ? {} : { clip: id }) });
export const bloom = (K, x, y, r, m, c = '#f8cc58') => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; K.ball(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, r * 0.62, r * 0.62, m, { ol: 'soft', cast: false }); } K.dot(x, y, r * 0.46, r * 0.46, c); };

// ═════ コケボット ═════ うとうと 歩く。ふとんは 両がわに たれる
function moss(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 9, rot: 0.5 }), ph = phase(S), y = -S.breath * 1 + S.wind * 3 + dn * 5, w = S.sway, L = S.idle ? Math.max(0, ph) * 3.4 : S.hit * 4, R = S.idle ? Math.max(0, -ph) * 3.4 : S.wind * 3;
  // 足
  for (const [x, l, b] of [[12, R, -0.12], [-9, L, 0]]) { K.tube([[x, -16 + y], [x - 0.4, -6 - l]], [4.6, 4.2], IROND, { bias: b }); K.poly([[x - 9, 0 - l], [x - 9, -5 - l], [x - 4, -8 - l], [x + 4, -8 - l], [x + 7, -4 - l], [x + 7, 0 - l]], IRON, { bias: b }, 3); }
  const B = K.sub(0, -12 + y, w * 0.035 - S.hit * 0.12 + dn * 0.16);
  // うしろの うで
  const arm = (p, q, m) => { B.tube([p, [(p[0] + q[0]) / 2 + 1, (p[1] + q[1]) / 2 + 3], q], [3.6, 3.4, 3.2], IROND, { cast: false, bias: m }); B.ball(q[0], q[1], 5.6, 5.2, IRON, { bias: m }); B.crease([[q[0] - 4, q[1] + 0.4], [q[0] - 0.6, q[1] + 1]], 1, -0.24, [cv.cur]); };
  arm([22, -18], S.wind ? [33, -30] : S.hit ? [30, -6] : [29, -4 + S.flap], -0.12);
  // 体: 正面と 右の 横
  const side = B.poly([[14, 0], [15, -38], [25, -35], [28, -31], [28, -5], [24, -0.4]], IROND, {}, 2), id = B.poly([[-24, -3], [-25, -20], [-24, -36], [-20, -39.4], [0, -40], [15, -39.4], [18.4, -36], [19, -18], [18.4, -3], [15, 0.4], [-2, 1], [-20, 0.4]], IRON, { sph: [-6, -22, 34, 30] }, 4);
  for (const [a, b] of [[-20.6, -3.6], [14.8, -3.6]]) bolt(B, a, b, 1.7, id); bolt(B, 24, -6, 1.5, side); B.crease([[-23, -9.4], [0, -8.6], [18, -9.4]], 1, -0.2, [id]);
  B.poly([[-24, -14], [-21, -9], [-14, -8.6], [-13, -4], [-18, -1], [-26, 0]], MOSD, { ol: 'none', clip: id, cast: false }, 5); B.ball(24.6, -14, 4, 5.4, MOSD, { ol: 'none', clip: side, cast: false }); // すみの こけ
  // おなかの ふた（丸い 窓に 小さな 明かり）
  B.ball(9.6, -4.6, 2.5, 2.4, GOLD, { ol: 'soft', clip: id, cast: false }); B.glow(9.6, -4.6, 6, 5, '#fff0a0', 0.4 + ph * 0.14);
  // 顔の いた
  const fc = B.poly([[-20.6, -13], [-21, -28], [-17, -31.6], [-2, -32], [11, -31.6], [14.6, -28], [14.6, -13.4], [11, -10.8], [-3, -10.4], [-17, -10.8]], CREAM, { cast: false, ol: 'soft' }, 4);
  for (const d of [-1, 1]) { const x = -3.4 + d * 8.6; flush(B, x + d * 3, -14.4, 4.4, 2.8, 0.95, '#ff7a86'); E(B, S, x, -21.6, 8.6, 10.4, d, { iris: ['#1c4450', '#3c9ca0', '#c0f4e0'], lid: S.wind || S.hit ? 0.02 : 0.44, tilt: -0.1, look: [-0.12, 0.2] }); }
  if (S.open > 0.2) B.ball(-3.6, -13.4, 2.6, 1.6 + S.open, MAW, { cast: false }); else B.ink([[-6, -14], [-3.6, -12.8], [-1.2, -14]], 3, LINE); void fc;
  // こけの ふとん（ふちは もこもこ）と 枕・花
  B.ball(9, -49, 10.4, 5.4, CREAM, { rot: 0.14 }); B.ink([[2, -47.4], [6, -46.6]], 2, '#c0ac90', 0);
  const q = B.poly([[-29, -25 + w], [-31, -34], [-25, -44], [-12, -49], [2, -48.6], [16, -46.6], [27, -42], [31.4, -33], [29.6, -22 - w], [25, -20.4 - w], [21.6, -24], [19.4, -30], [14, -33], [8, -31], [1, -33.4], [-6, -31.4], [-13, -33.6], [-20, -31.6], [-22.4, -25], [-25.4, -22.4 + w]], MOS, { sph: [-6, -34, 34, 20] }, 5);
  for (const [x, u, r] of [[-23, -36, 3.6], [-14, -43, 4.2], [-3, -39.6, 4], [7, -43, 3.8], [17, -38.6, 4.2], [25.6, -33, 3.4], [-26.4, -28, 2.6], [26, -25.6, 2.6]]) B.ball(x, u, r, r * 0.8, MOS, { ol: 'none', clip: q, cast: false, bias: 0.12, bulge: 0.8 });
  for (const [x, u] of [[-19, -39], [1, -44.6], [12, -36], [21, -42]]) B.dot(x, u, 1, 0.8, '#f4ffd0');
  B.tube([[-17, -46], [-18, -52], [-16 + w, -57]], [1.4, 1.2, 1], MOSD, { cast: false }); bloom(B, -16 + w, -59.4, 4, PINK); bloom(B, 20, -45, 2.8, CREAM);
  arm([-21, -17], S.wind ? [-26, -34] : S.hit ? [-39, -20] : [-28, -5 - S.flap], 0);
}
const doze = (g, S) => { const T = S.idle ? S.t : 0.3; if (S.hit) { for (const y of [-26, -36, -46]) g.line([[-52, y], [-45, y + 1]], '#e8f4d8', 0.9, 3); return; } if (S.hurt || S.wind) return; for (let i = 0; i < 2; i++) { const q = (T + i * 0.5) % 1, x = -33 - q * 8 + Math.sin(q * 6) * 2, y = -40 - q * 24, r = 1.6 + q * 1.8, a = 0.95 * Math.min(1, (1 - q) * 3, q * 5); g.line([[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]], '#ffffff', a, 3); } };

// ═════ サビマル ═════ 左へ もぐもぐ。背中の 前は さび、後ろは みがき上がった 銀
function rust(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 11, rot: 0.5, fall: 0 }), ph = phase(S), y = -S.breath * 1.3 + S.wind * 2 + dn * 2, w = S.sway;
  for (const [x, i] of [[19, 0], [8, 2], [-4, 4]]) { const l = S.idle ? Math.max(0, phase(S, i)) * 2 : 0; K.tube([[x, -10], [x + 4, -5 - l], [x + 3, -0.8 - l]], [3.2, 2.6, 2], COPPER, { bias: -0.12 }); }
  const B = K.sub(4, -7 + y, S.hit * -0.16 + S.wind * 0.1 + dn * 0.05 + w * 0.02);
  // からの 本体
  const id = B.poly([[-24, 0], [-27, -14], [-22, -31], [-9, -42], [7, -43], [22, -34], [29, -18], [27, -4], [18, 2], [0, 3], [-17, 2.6]], RUST, { sph: [-3, -22, 34, 30] }, 5);
  // みがいた 所（銀に 空が うつる）
  const sh = B.poly([[4, -48], [9, -36], [3, -28], [10, -17], [6, -6], [10, 6], [34, 6], [36, -30], [20, -48]], SHINE, { ol: 'none', clip: id, cast: false, sph: [10, -26, 26, 28] }, 5); B.ink([[4, -44], [8, -36], [3, -28], [9.6, -17], [6, -6], [9, 3]], 2, '#8c5840');
  B.poly([[14, -33], [20, -29], [24, -20], [21, -18], [17, -25], [12, -29]], SHINE, { ol: 'none', clip: id, cast: false, bias: 0.5 }, 4); B.dot(23.4, -12.6, 1.7, 2.6, '#ffffff'); void sh;
  for (const l of [[[-11, -42], [-14, -28], [-12, -12], [-9, 3]], [[18, -38], [22, -24], [21, -8], [17, 2]]]) B.crease(l, 1.1, -0.26, [id]);
  for (const [x, u, r] of [[-19, -24, 3], [-6, -33, 3.6], [-3, -14, 4], [-18, -8, 2.6], [-7, -22, 1.8]]) { B.ball(x, u, r, r * 0.84, COPPER, { ol: 'none', clip: id, cast: false }); B.dot(x - r * 0.3, u - r * 0.34, r * 0.3, r * 0.24, '#ffd0a0'); }
  // 前の 小さな 足
  for (const [x, i] of [[15, 1], [3, 3]]) { const l = S.idle ? Math.max(0, phase(S, i)) * 2 : 0; K.tube([[x, -7], [x - 1, -4 - l], [x - 3, -0.6 - l]], [3.6, 3, 2.4], COPPER); }
  // 頭
  const H = B.sub(-24, -15 + dn * 2, S.idle ? w * 0.05 : -S.hit * 0.08);
  for (const [x, a, d] of [[7, -0.1, -1], [-2, 0.5, 1]]) { H.tube([[x, -12], [x - 4 + a * 2, -21], [x - 10 + w * 1.4, -25 + d]], [1.7, 1.5, 1.3], COPPER, { cast: false }); H.ball(x - 11 + w * 1.4, -25.6 + d, 3, 2.8, GOLD, { cast: false }); }
  const h = H.ball(0, 0, 16, 14.4, COPPER, { bulge: 1 }); H.poly([[-19, 2], [-8, 1], [2, 4], [8, 16], [-18, 16]], CREAM, { ol: 'none', clip: h, cast: false }, 4);
  for (const [x, a, b, d] of [[-9.6, 7.4, 9.4, -1], [2.4, 9.4, 11.2, 1]]) { flush(H, x + d * 3.4, 5.4, 4.2, 2.8, 0.95, '#ff6a70'); E(H, S, x, -2.6, a, b, d, { iris: ['#40201c', '#a8583c', '#ffd8a0'], lid: 0.05, tilt: -0.14, look: [-0.2, 0.12] }); }
  if (S.open > 0.2) { H.poly([[-11, 5.4], [-5, 6.4], [0, 5], [-2, 9 + S.open * 2], [-8, 10 + S.open * 2]], MAW, { cast: false }); H.ball(-5, 9.6 + S.open, 2.2, 1.2, TON, { ol: 'none', clip: cv.cur, cast: false }); } else H.ink([[-8.6, 4.2], [-5.4, 6.2], [-2.2, 4.4]], 3, LINE);
  // 手に 持った さびた 板（かじった あと）
  const p = S.hit ? [-17, 7] : S.wind ? [-9, 12] : [-13, 13 + ph * 0.8], P = H.sub(p[0], p[1], -0.3 + S.hit * 0.3); P.poly([[-9, 4], [-9.4, -4], [-5, -5], [-3.4, -2.6], [-0.6, -5.4], [1.8, -2.4], [5.4, -5], [8, -3.4], [8, 4.4]], RUST, { cast: false }, 0); P.dot(-5, 0.6, 1.2, 1, '#6c3028'); P.dot(3.6, 1.4, 1.4, 1.1, '#6c3028');
  for (const d of [-1, 1]) H.ball(p[0] + d * 7.4, p[1] + 1.6, 2.9, 2.7, COPPER, { cast: false });
}
const munch = (g, S) => { const T = S.idle ? S.t : 0.35; for (let i = 0; i < 4; i++) { const q = (T + i * 0.25) % 1; if (!S.down) g.ell(-34 - (i % 2) * 5 - q * 4, -10 + q * 9, 1.2, 1, '#d08850', 0.95 * (1 - q)); } g.star(33, -36, 2.6 + 1.6 * Math.max(0, Math.sin(T * TAU)), '#ffffff', 0.95); g.star(25, -47, 1.6 + 1.2 * Math.max(0, Math.sin(T * TAU + 2)), '#ffffff', 0.85); if (S.hit) for (const y of [-14, -24]) g.line([[-56, y], [-49, y + 1]], '#ffe8d0', 0.9, 3); };

// ═════ チリンバサ ═════ 鉄の 葉に とまる 小さな 鳥竜。羽 1枚ずつが 葉の 形。しっぽの 先に 鈴
const MINT = so(['#2c8c94', '#48b0ac', '#74d0c0', '#a8ecd4', '#dcfce8', '#ffffff'], '#1c4c5c'), LEAFM = so(['#4c7c8c', '#6ca0a8', '#98c4c0', '#c8e4d4', '#f0fcf0', '#ffffff'], '#28485a'), BEAK = so(['#c87c30', '#e8a040', '#fcc860', '#ffe694', '#fff8d0', '#ffffff'], '#6c3c20');
// 葉: ねもと (0,0) から 上へ。長さ L・はば r
const leaf = (K, L, r, m, o = {}) => { const id = K.poly([[0, 1], [r * 0.7, -L * 0.22], [r, -L * 0.5], [r * 0.6, -L * 0.8], [0, -L], [-r * 0.6, -L * 0.8], [-r, -L * 0.5], [-r * 0.7, -L * 0.22]], m, { cast: false, ...o }, 4); K.crease([[0, 0], [0, -L * 0.88]], 0.9, -0.24, [id]); for (const q of [0.3, 0.52, 0.72]) for (const d of [-1, 1]) K.crease([[0, -L * q], [d * r * 0.72, -L * (q + 0.14)]], 0.6, -0.16, [id]); return id; };
const suzu = (K, x, y, r, a = 0) => { const T = K.sub(x, y, a), b = T.ball(0, 0, r, r * 0.96, GOLD, { cast: false }); T.crease([[-r, r * 0.2], [r, r * 0.2]], 0.8, -0.3, [b]); T.dot(0, r * 0.52, r * 0.2, r * 0.3, '#6c4418'); T.dot(-r * 0.34, -r * 0.4, r * 0.24, r * 0.2, '#ffffff'); };
function chime(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 8, rot: 0.5, fall: 0.03 }), ph = phase(S), w = S.sway, y = -S.breath * 1.3 - S.wind * 4 + dn * 8, up = S.wind ? 0.7 : S.hit ? -0.5 : dn ? -0.7 : ph * 0.08;
  // とまって いる 大きな 鉄の 葉
  K.tube([[40, -1], [30, -5], [16, -6]], [2.2, 2.4, 2.6], IROND); const lf = K.poly([[-40, -3], [-27, -10.6], [-8, -12.6], [12, -10.6], [24, -5], [12, -1], [-10, 0.4], [-28, -0.4]], IRON, {}, 5); K.crease([[-37, -3.4], [-8, -6], [22, -5]], 1, -0.26, [lf]); for (const x of [-24, -10, 4]) for (const d of [-1, 1]) K.crease([[x + 5, -5.6], [x - 3, -5.6 + d * 4]], 0.7, -0.18, [lf]); K.ball(13, -9.4, 5, 2.8, MOS, { cast: false }); K.ball(18, -7.6, 3.4, 2.2, MOS, { cast: false });
  const B = K.sub(2, -9 + y, w * 0.04 - S.hit * 0.16 + dn * 0.1);
  // しっぽ → 鈴
  B.tube([[11, -9], [23, -8], [32, -14 + w], [35, -24 + w * 1.6]], [5, 3.6, 2.6, 1.8], MINT, { root: true }); suzu(B, 36, -29 + w * 1.8, 5.4, w * 0.14);
  // うしろの つばさ
  const wing = (x, u, a, k, m, b) => { const W = B.sub(x, u, a, k); for (const [r, L, t] of [[1.5, 21, 6], [1.12, 25, 6.8], [0.74, 28, 7.4], [0.34, 27, 7.2]]) leaf(W.sub(0, 0, r), L, t, m, { bias: b }); W.ball(1, -2, 6.2, 5.6, MINT, { bias: b }); };
  wing(8, -21, 0.32 - up * 0.7, 0.88, LEAFM, -0.14);
  // あし
  for (const x of [-5, 6]) { B.tube([[x, -5], [x - 0.6, 1 - y * 0.6]], [2.8, 2.2], BEAK); for (const d of [-1, 0, 1]) B.lock([x - 0.6, 1 - y * 0.6], [x - 1 + d * 2.4, 1.4 - y * 0.6], [x - 1.6 + d * 4, 2.8 - y * 0.6], 1.5, BEAK); }
  const id = B.poly([[-12, -4], [-15, -14], [-12, -26], [-3, -31], [8, -27], [14, -17], [13, -7], [5, -1.4], [-5, -1]], MINT, { sph: [-4, -17, 19, 18] }, 5); B.poly([[-17, -3], [-17, -20], [-9, -24], [-2, -14], [-2, -3], [-8, 1]], CREAM, { ol: 'none', clip: id, cast: false }, 5); for (const q of [-17, -11.6, -6.4]) B.crease([[-14, q], [-8, q + 1.6], [-2.6, q]], 0.8, -0.16, [id]);
  // 頭（大きい）
  const H = B.sub(-7, -31 + dn * 7, S.idle ? w * 0.06 : S.hit * -0.12); for (const [r, L] of [[1.0, 15], [0.56, 18], [0.12, 17]]) leaf(H.sub(5, -14, r + S.ear * 0.06), L, 4.4, LEAFM); 
  const h = H.ball(0, -7, 17, 15.6, MINT, { bulge: 1 }); H.poly([[-20, -3], [-11, -5], [-2, -1], [7, 2], [4, 11], [-14, 11]], CREAM, { ol: 'none', clip: h, cast: false }, 5); H.ball(13.6, -4, 3.2, 3, GOLD, { cast: false }); H.dot(13, -4.8, 0.9, 0.7, '#ffffff');
  for (const [x, a, b, d] of [[-10, 8, 10, -1], [3, 9.6, 11.6, 1]]) { flush(H, x + d * 3.6, 0.4, 4.2, 2.6, 0.95, '#ff7a90'); E(H, S, x, -7.6, a, b, d, { iris: ['#143c5c', '#2c98b8', '#c4fcf0'], lid: 0.03, tilt: -0.16, look: [-0.18, 0.06] }); }
  if (S.open > 0.2) { H.poly([[-13, -0.6], [-7, 0], [-3.4, -0.8], [-6, 5 + S.open * 2], [-10, 4.6 + S.open * 2]], MAW, { cast: false }, 4); H.poly([[-14.6, -0.4], [-8.4, -4.8], [-2.6, -1], [-8, 0.8]], BEAK, { cast: false }, 3); H.poly([[-11.6, 4.4 + S.open], [-5, 3.6 + S.open], [-8, 7 + S.open * 1.6]], BEAK, { cast: false }, 3); } else { H.poly([[-14.6, -0.6], [-8.4, -5], [-2.4, -0.8], [-6, 2.4], [-10.6, 2.8]], BEAK, { cast: false }, 4); H.ink([[-13.6, -0.2], [-8.6, 0.8], [-3.6, -0.4]], 2, '#8c5428'); }
  // 前の つばさ（体の 前。ふだんは 半分 ひらく）
  wing(9, -20, 0.62 - up, 1.06, LEAFM, 0.04);
}
const ring = (g, S) => { const T = S.idle ? S.t : 0.4; for (const p of S.hit || S.wind ? [0, 0.33, 0.66] : [0]) { const q = (T + p) % 1, r = 5 + q * 9, a = 0.85 * (1 - q); for (let i = 0; i < 9; i++) { const u = -1.2 + i * 0.3; g.ell((S.hit ? -34 : 41) + Math.cos(S.hit ? Math.PI + u : u) * r, (S.hit ? -34 : -39) + Math.sin(u) * r, 0.9, 0.9, '#fff4b8', a); } } };

export const C17A = {
  c17a_moss: { size: [44, 42], u: 2, pad: [8, 3], kind: 'swing', paint: moss, over: doze },
  c17a_rust: { size: [46, 36], u: 2, pad: [8, 3], kind: 'bite', paint: rust, over: munch },
  c17a_chime: { size: [42, 42], u: 2, pad: [8, 4], kind: 'cast', paint: chime, over: ring },
};
