// 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」の 魔物 6ぴき（第156回。はじめから こまかい 絵 res 8）。中ボスは mon-fine-c16a-boss.js
//   ユゲマル（丸い 湯気。ほっぺが 赤い）・ハンブンコ（左が 夏毛・右が 冬毛の きつね）・ノボセガエル（頭に 手ぬぐい）
//   ヤケイシ（赤く 焼けた 石の 親子）・ツララン（さかさに ぶら下がる つららの 子）・ユザメドリ（湯気に 乗る 白い 鳥）
//   色の きまり: 熱い がわ（画面の 左）＝ だいだい・赤、冷たい がわ（右）＝ 青・白。谷の むきと おなじ
//   書き方は 第1章（mon-fine-c15a.js）と おなじ。ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）
import { curve } from './mon-fine-kit.js';
import { C15M, stand, E, spots } from './c15d-kit.js';

const { IV, MAW, TON, so } = C15M, LINE = '#2a1a30', TAU = Math.PI * 2, mirr = (l) => [...l, ...l.slice().reverse().filter(([x]) => x).map(([x, y]) => [-x, y])];
// 湯気の 白（かげは うすむらさき）・ほんのり 赤い 湯気・冷たい 湯気
export const STM = so(['#9a90c4', '#b9b2dc', '#d8d4ee', '#ecebf8', '#faf9ff', '#ffffff'], '#6a5c8c'), STW = so(['#d08a92', '#eaaea8', '#fad2c4', '#ffeadc', '#fffaf2', '#ffffff'], '#8a4c5c'), STC = so(['#7a9cd0', '#9cc0e8', '#c4e0f8', '#e4f4ff', '#ffffff', '#ffffff'], '#46649c');
export const HOT = so(['#a83a24', '#d45a2c', '#f48440', '#ffb060', '#ffd894', '#fff6dc'], '#5c1e1c'), COLD = so(['#2e62ac', '#4488d0', '#68b0ec', '#a0d6fc', '#d8f2ff', '#ffffff'], '#1e386c');
const NAVY = so(['#2a2040', '#3c3058', '#544474', '#786898', '#a898c0', '#e0d8f0'], '#1a1228');
// 湯気の くるん（根もと x,y から 上へ。d … まく むき）
export const wisp = (K, x, y, h, d, r, m, sw = 0, o = {}) => K.tube([[x, y], [x + d * h * 0.26 + sw * 0.4, y - h * 0.3], [x - d * h * 0.14 + sw * 0.8, y - h * 0.66], [x + d * h * 0.16 + sw * 1.3, y - h * 0.98], [x + d * h * 0.42 + sw * 1.4, y - h * 0.9], [x + d * h * 0.36 + sw * 1.2, y - h * 0.72]], [r * 1.1, r * 0.96, r * 0.74, r * 0.52, r * 0.34, r * 0.16], m, o);
// ほのおの 形の 湯気・雪の けっしょうの 形の 湯気（色だけで なく 形でも 熱い／冷たいが わかる）
export const flame = (K, x, y, h, a, m, in2, sw = 0) => { const Q = K.sub(x, y, a), w = h * 0.36; Q.poly([[0, h * 0.2], [-w, h * 0.06], [-w * 1.06, -h * 0.22], [-w * 0.5, -h * 0.44], [-w * 0.62 + sw * 0.3, -h * 0.76], [w * 0.1 + sw * 0.7, -h * 1.02], [w * 0.16 + sw * 0.3, -h * 0.66], [w * 0.66, -h * 0.56], [w * 1.04, -h * 0.2], [w * 0.9, h * 0.08]], m); if (in2) Q.poly([[0, h * 0.14], [-w * 0.52, 0], [-w * 0.44, -h * 0.2], [0 + sw * 0.2, -h * 0.52], [w * 0.46, -h * 0.16], [w * 0.46, h * 0.02]], in2, { ol: 'none', cast: false, clip: K.cv.cur }); };
export const snow = (K, x, y, r, a, m) => { const Q = K.sub(x, y, a); for (let i = 0; i < 6; i++) { const u = i * TAU / 6, c = Math.cos(u), s = Math.sin(u), at = (l, t) => [c * l - s * t, s * l + c * t]; for (const d of [-1, 1]) Q.tube([at(r * 0.5, 0), at(r * 0.8, d * r * 0.32)], r * 0.1, m, { cast: false }); Q.tube([[0, 0], at(r, 0)], [r * 0.15, r * 0.11], m, { cast: false }); } Q.ball(0, 0, r * 0.26, r * 0.26, m, { cast: false }); };
export const flush = (K, x, y, w, h, k = 0.75, c = '#ff6a62') => { K.glow(x, y, w, h, c, k * 0.6); K.glow(x, y, w * 0.66, h * 0.66, c, k * 0.55); };

// ═════ ユゲマル ═════
function steamy(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 8, rot: 0.7 }), y = -29 - S.breath * 2 - S.wind * 4 + S.hit * 4 + dn * 9, sq = 1 + S.wind * 0.08 - S.hit * 0.05 + dn * 0.06 + S.breath * 0.014, B = K.sub(0, y, S.sway * 0.03 + dn * 0.08), w = S.sway * 2.4;
  // 頭の 上の 3本の 湯気（おんせんの 湯気）
  for (const [x, h, d] of [[-15, 17, -1], [15, 16, 1], [-1, 25, 1]]) wisp(B, x, -19, h * (1 - dn * 0.4), d, 4.4, STM, w, { root: true });
  // しっぽの ように うすれる 下の 湯気
  for (const [x, yy, r, q] of [[16, 21, 5, 0], [23, 25, 3.4, 1], [-14, 22, 4.6, 0], [-20, 26.4, 2.8, 1]]) B.ball(x + w * (q ? 0.6 : 0.2), yy, r, r * 0.8, STM);
  // もこもこの 丸い 体
  for (const [a, k] of [[-2.7, 9], [-2.1, 10], [-1.05, 10], [-0.45, 9.4], [0.1, 9], [0.62, 8.4], [2.5, 8.4], [3.05, 9]]) B.ball(Math.cos(a) * 20.4 * sq, Math.sin(a) * 17.4 / sq, k + S.breath * 0.4, k * 0.94, STM);
  const P = []; const N = 11; for (let i = 0; i < N * 6; i++) { const a = i / (N * 6) * TAU - 1.57, k = 1 + 0.03 * Math.abs(Math.sin(a * N / 2 + 0.4)) * 1.5; P.push([Math.cos(a) * 24 * sq * k, Math.sin(a) * 21.4 * k / sq]); }
  const id = B.poly(P, STM, { sph: [-4, -4, 31, 28] }, 2);
  B.poly([[-32, 9], [-12, 14], [12, 14], [32, 9], [30, 34], [-30, 34]], STW, { ol: 'none', clip: id, cast: false, bias: 0.06 }); // 下は 湯の 色が うつる
  for (const l of [[[-21, -9], [-17, -15], [-10, -16]], [[13, -17], [19, -12], [20, -6]], [[14, 17], [20, 12], [23, 6]]]) B.crease(l, 1, -0.13, [id]);
  // 手（ちいさな もこ）
  for (const d of [-1, 1]) { const a = S.wind ? [d * 24, -14] : S.hit ? (d < 0 ? [-34, 1] : [25, 9]) : dn ? [d * 27, 13] : [d * 25, 6 + S.flap * d * 1.6]; B.ball(a[0], a[1], 6, 5.4, STM); }
  // 顔: うるんだ 大きな 目・まっかな ほっぺ
  for (const d of [-1, 1]) { flush(B, d * 15.4, 5.4, 7.4, 5, 1); for (const q of [-2, 0.4, 2.8]) B.ink([[d * 15.4 + q, 3.6], [d * 15.4 + q - 1.4, 7]], 2, '#e8505a', 0); E(B, S, d * 8.2, -2, 10, 12, d, { iris: ['#5a1e3a', '#d8506a', '#ffc0b4'], lid: 0.12, tilt: -0.1, look: [S.hit ? -0.2 : 0, 0.02] }); }
  if (S.open > 0.2) { B.poly([[-5, 6], [0, 7], [5, 6], [3.4, 11 + S.open * 2], [-3.4, 11 + S.open * 2]], MAW); B.ball(0, 11 + S.open, 2.8, 1.6, TON, { ol: 'none', clip: cv.cur, cast: false }); } else B.ink([[-4, 6.6], [-2, 8.6], [0, 7.2], [2, 8.6], [4, 6.6]], 3, LINE);
}
const steamFx = (g, S) => { if (S.idle) for (const [x, p, r] of [[-26, 0, 2.6], [28, 0.45, 2.2], [20, 0.8, 1.8]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6) * 2, -34 - q * 30, r + q * 2, (r + q * 2) * 0.8, '#ffffff', 0.7 * (1 - q)); } if (S.hit) for (const [x, y, r] of [[-38, -24, 5], [-46, -30, 3.6], [-44, -18, 3]]) g.ell(x, y, r, r * 0.8, '#fff0ea', 0.85); };

// ═════ ハンブンコ ═════ 正面むき。画面の 左 ＝ 夏毛（だいだい・みじかい）、右 ＝ 冬毛（青白・ふかふか）
const SUM = so(['#a8401e', '#cc5a26', '#ea7a32', '#fa9a48', '#ffc078', '#ffe8bc'], '#5c2820'), WIN = so(['#7088c6', '#94aee0', '#b8d0f2', '#d8e8fb', '#f2f9ff', '#ffffff'], '#48588e'), SOCK = so(['#4a2a34', '#6a3c42', '#8e5650', '#b47c6c', '#d8ac98', '#f8e4d8'], '#2e1822'), WSOCK = so(['#4a5c9c', '#647cbc', '#8aa4dc', '#b4ccf4', '#dcecff', '#ffffff'], '#2c386c');
function halffox(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 6, rot: 0.5 }), by = -S.breath * 0.7 + S.wind * 3 + dn * 5, B = K.sub(0, by, 0), hs = 'M', half = (K, id, l, m) => K.poly(l, m, { ol: 'none', clip: id, cast: false }, 0); void hs;
  // しっぽ: 左は ほそい 夏の しっぽ、右は 大きな 冬の しっぽ（2本では なく、1本が まよって 右へ。先は 夏の 色）
  { const w = S.sway * 2.4, T = [[12, -9], [28, -9], [41, -20 + w * 0.3], [43, -39 + w], [35, -53 + w * 1.4]]; const id = K.tube(T, [7, 11, 14, 12.4, 4], WIN, { root: true }); for (const [x, y, a, r] of [[45, -8, 1.1, 5.4], [51, -17, 0.7, 5.6], [54, -28, 0.3, 5.6], [52, -39, 0, 5.2], [31, -30, -0.5, 4.4]]) { const Q = K.sub(x, y + w * 0.7, a); Q.lock([-3, 5], [0.4, 0], [1, -6], r, WIN); } K.poly([[20, -46 + w], [27, -40 + w], [32, -44 + w], [37, -38 + w], [42, -43 + w], [47, -38 + w], [58, -46 + w], [48, -68], [22, -66]], SUM, { ol: 'none', clip: id, cast: false }, 0); K.lock([37, -51 + w * 1.3], [33, -59 + w * 1.5], [26, -62 + w * 1.6], 4, SUM); }
  // 体（すわる）
  const id = B.poly(mirr([[0, -40], [9, -38], [15, -30], [19, -17], [20, -6], [14, -0.6], [0, 0]]), SUM, { sph: [-3, -20, 21, 24] }, 5), ZB = [[0, -46], [2.4, -38], [-1.6, -34], [2, -29], [-1.8, -24], [2, -18], [-1.6, -12], [2, -6], [0, 4]]; half(B, id, [...ZB, [40, 4], [40, -46]], WIN);
  for (const [x, y, a] of [[18.6, -20, 0.5], [20.4, -11, 0.7]]) { const Q = B.sub(x, y, a); Q.lock([-3, 3], [0, 0], [3.4, -2], 2.8, WIN); } // 冬毛の ふさ
  // むねの 毛
  { const c = B.poly([[-10, -37], [-9, -29], [-5, -27], [-4, -21.4], [0, -24], [4.4, -19.4], [7, -25], [12, -25.6], [13, -34], [8, -40], [-6, -40]], IV, { cast: false }, 0); half(B, c, [[0, -50], [1.4, -34], [-1, -28], [1, -14], [30, -14], [30, -50]], WIN); }
  // 前足
  for (const d of [-1, 1]) { const u = d < 0 ? S.hit * 12 + S.wind * 7 : 0, m = d < 0 ? SUM : WIN, s = d < 0 ? SOCK : WSOCK, x = d * 7.6, r = d < 0 ? 4.6 : 5.6; B.tube([[x, -20], [x - (d < 0 ? S.hit * 6 : 0) + d * dn * 5, -9 - u * 0.6], [x - (d < 0 ? S.hit * 14 : 0) + d * dn * 9, -4 - by - u]], [r, r * 0.92, r * 0.9], m, { root: true, ol: 'soft' }); const p = [x - (d < 0 ? S.hit * 15 : 0) + d * dn * 9, -3.6 - by - u]; B.ball(p[0], p[1], r * 1.24, r * 0.84, s); for (const q of [-1.8, 1.8]) B.ink([[p[0] + q, p[1] + 0.6], [p[0] + q, p[1] + 2.8]], 2, LINE, 0); }
  // 頭
  const H = B.sub(S.idle ? S.sway * 1.6 : 0, -51 + S.wind * 1.6 + dn * 13, S.idle ? S.sway * 0.05 : dn * 0.14);
  // 耳
  for (const d of [-1, 1]) { const m = d < 0 ? SUM : WIN, e = H.sub(d * 13.6, -14, d * (0.34 + S.ear * 0.1 + S.hurt * 0.5 + dn * 0.5)), big = d < 0 ? 1.12 : 0.94; const o = e.poly([[-8.4, 6], [-6 * big, -9 * big], [d * 1.4, -20 * big], [7 * big, -8 * big], [8, 6]], m, { cast: false }, 3); void o; e.poly([[-4.4, 5], [-3.2, -6 * big], [d * 1, -14 * big], [3.8, -5 * big], [4.4, 5]], d < 0 ? so(['#8a3040', '#b04a50', '#d87068', '#f49a88', '#ffc4b0', '#fff0e6'], '#5a2030') : COLD, { ol: 'none', cast: false }, 3); if (d > 0) for (const q of [-2.4, 1, 4]) e.lock([q, 5], [q - 0.8, 0], [q - 2, -5], 1.8, WIN); else e.poly([[-3.4, -13.4], [d * 1.4, -20.6 * big], [4, -13]], SOCK, { ol: 'none', cast: false }, 0); }
  // ほっぺの 毛（右は ふかふか）
  for (const [x, y, a, L] of [[23, -1, 1.25, 11], [22, 5, 1.7, 12], [16, 10, 2.2, 10]]) { const Q = H.sub(x, y, a); Q.lock([0, 3], [0.4, -L * 0.4], [-1, -L * 0.8], 4, WIN); } for (const [x, y, a, L] of [[-21, 4, -1.7, 8], [-16, 9, -2.2, 7]]) { const Q = H.sub(x, y, a); Q.lock([0, 2], [0, -L * 0.4], [1, -L * 0.8], 2.8, SUM); }
  const hd = H.poly(mirr([[0, -19], [10, -18], [19, -11.4], [22.4, -0.6], [18.6, 8.6], [9, 13.6], [0, 14.6]]), SUM, { sph: [-3, -4, 25, 18] }, 5), ZH = [[0, -24], [1.8, -15], [-1.8, -11.4], [1.8, -7], [-0.8, -3], [0, 24]]; half(H, hd, [...ZH, [40, 24], [40, -24]], WIN);
  H.poly([[-27, 5], [-15, 3.4], [-8, 1.6], [-3.6, -1], [0, -2.4], [0, 20], [-26, 20]], IV, { ol: 'none', clip: hd, cast: false }, 4); H.poly([[27, 5], [15, 3.4], [8, 1.6], [3.6, -1], [0, -2.4], [0, 20], [26, 20]], so(['#a8b4d8', '#c8d4ee', '#e8f0fc', '#ffffff', '#ffffff', '#ffffff'], '#5c6894'), { ol: 'none', clip: hd, cast: false }, 4);
  H.poly([[-9.4, -13.6], [-6, -14.6], [-5.4, -11.6], [-8.4, -10.8]], IV, { ol: 'none', clip: hd, cast: false }, 3); H.poly([[9.4, -13.6], [6, -14.6], [5.4, -11.6], [8.4, -10.8]], COLD, { ol: 'none', clip: hd, cast: false }, 3); // まゆの てん
  // 目: 左は こはく、右は 空色。まよって ちらちら 見る
  const lk = S.idle ? Math.sin(S.t * TAU) * 0.5 : -0.2; E(H, S, -9.6, -1.6, 10, 11.4, -1, { iris: ['#6a2c10', '#e88a28', '#ffe48c'], look: [lk, 0.04], lid: 0.08, tilt: -0.06 }); E(H, S, 9.6, -1.6, 10, 11.4, 1, { iris: ['#1c3c7c', '#4498e4', '#c4f0ff'], look: [lk, 0.04], lid: 0.08, tilt: -0.06 });
  flush(H, -16, 6, 4.4, 2.8, 0.9, '#ff6a4a'); flush(H, 16, 6, 4.4, 2.8, 0.8, '#ff8ab8');
  H.poly([[-2.6, 3.2], [0, 2.2], [2.6, 3.2], [1.4, 5.4], [0, 6.2], [-1.4, 5.4]], NAVY, { cast: false }, 3);
  if (S.open > 0.2) { H.poly([[-4.4, 7.4], [0, 8.4], [4.4, 7.4], [2.8, 11.6 + S.open], [-2.8, 11.6 + S.open]], MAW); H.ball(0, 11.2 + S.open * 0.6, 2.2, 1.2, TON, { ol: 'none', clip: cv.cur, cast: false }); } else H.ink([[-4.6, 7.2], [-2.2, 9], [0, 6.6], [2.2, 9], [4.6, 7.2]], 3, LINE);
}
const foxFx = (g, S) => { if (S.down) return; const T = S.idle ? S.t : 0.4; for (const [x, p] of [[-36, 0], [-30, 0.5]]) { const q = (T + p) % 1; g.ell(x + Math.sin(q * 6) * 1.6, -20 - q * 34, 1.5, 1.5, '#ffb45a', 0.95 * (1 - q)); } for (const [x, p] of [[33, 0.2], [20, 0.55], [50, 0.85]]) { const q = (T + p) % 1; g.ell(x - q * 3, -78 + q * 40, 1.7, 1.7, '#ffffff', 0.95 * Math.min(1, (1 - q) * 2.4)); } };

export const C16A = {
  c16a_steam: { size: [36, 38], u: 2, pad: [6, 3], kind: 'swing', paint: steamy, over: steamFx },
  c16a_half: { size: [50, 44], u: 2, pad: [6, 3], kind: 'bite', paint: halffox, over: foxFx },
};
void curve; void spots;
