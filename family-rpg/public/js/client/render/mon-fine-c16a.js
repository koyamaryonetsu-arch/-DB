// 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」の 魔物 6ぴき（第156回。はじめから こまかい 絵 res 8）。中ボスは mon-fine-c16a-boss.js
//   ユゲマル（丸い 湯気。ほっぺが 赤い）・ハンブンコ（左が 夏毛・右が 冬毛の きつね）・ノボセガエル（頭に 手ぬぐい）
//   ヤケイシ（赤く 焼けた 石の 親子）・ツララン（さかさに ぶら下がる つららの 子）・ユザメドリ（湯気に 乗る 白い 鳥）
//   色の きまり: 熱い がわ（画面の 左）＝ だいだい・赤、冷たい がわ（右）＝ 青・白。谷の むきと おなじ
//   書き方は 第1章（mon-fine-c15a.js）と おなじ。ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）
import { C15M, stand, E } from './c15d-kit.js';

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
  const dn = S.down, K = stand(cv, S, { go: 8, rot: 0.7 }), y = -29 - S.breath * 2 - S.wind * 4 + S.hit * 1.4 + dn * 6, sq = 1 + S.wind * 0.08 - S.hit * 0.05 + dn * 0.06 + S.breath * 0.014, B = K.sub(0, y, S.sway * 0.03 + dn * 0.08), w = S.sway * 2.4;
  // 頭の 上の 3本の 湯気（おんせんの 湯気）
  for (const [x, h, d] of [[-15, 17, -1], [15, 16, 1], [-1, 25, 1]]) wisp(B, x, -19, h * (1 - dn * 0.4), d, 4.4, STM, w, { root: true });
  // しっぽの ように うすれる 下の 湯気
  if (!dn) for (const [x, yy, r, q] of [[16, 21, 5, 0], [23, 25, 3.4, 1], [-14, 22, 4.6, 0], [-20, 26.4, 2.8, 1]]) B.ball(x + w * (q ? 0.6 : 0.2), yy, r, r * 0.8, STM);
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
  const dn = S.down, K = stand(cv, S, { go: 6, rot: 0.5 }), by = -S.breath * 0.7 + S.wind * 0.8 + dn * 0.8, B = K.sub(0, by, 0), half = (K, id, l, m) => K.poly(l, m, { ol: 'none', clip: id, cast: false }, 0);
  // しっぽ: 左は ほそい 夏の しっぽ、右は 大きな 冬の しっぽ（2本では なく、1本が まよって 右へ。先は 夏の 色）
  { const w = S.sway * 2.4, T = [[12, -11], [28, -14.6], [41, -23 + w * 0.3], [43, -39 + w], [35, -53 + w * 1.4]]; const id = K.tube(T, [7, 11, 14, 12.4, 4], WIN, { root: true }); for (const [x, y, a, r] of [[45, -11, 1.1, 5.4], [51, -17, 0.7, 5.6], [54, -28, 0.3, 5.6], [52, -39, 0, 5.2], [31, -30, -0.5, 4.4]]) { const Q = K.sub(x, y + w * 0.7, a); Q.lock([-3, 5], [0.4, 0], [1, -6], r, WIN); } K.poly([[20, -46 + w], [27, -40 + w], [32, -44 + w], [37, -38 + w], [42, -43 + w], [47, -38 + w], [58, -46 + w], [48, -68], [22, -66]], SUM, { ol: 'none', clip: id, cast: false }, 0); K.lock([37, -51 + w * 1.3], [33, -59 + w * 1.5], [26, -62 + w * 1.6], 4, SUM); }
  // 体（すわる）
  const id = B.poly(mirr([[0, -40], [9, -38], [15, -30], [19, -17], [20, -7], [14, -1.8], [0, -1.4]]), SUM, { sph: [-3, -20, 21, 24] }, 5), ZB = [[0, -46], [2.4, -38], [-1.6, -34], [2, -29], [-1.8, -24], [2, -18], [-1.6, -12], [2, -6], [0, 4]]; half(B, id, [...ZB, [40, 4], [40, -46]], WIN);
  for (const [x, y, a] of [[18.6, -20, 0.5], [20.4, -11, 0.7]]) { const Q = B.sub(x, y, a); Q.lock([-3, 3], [0, 0], [3.4, -2], 2.8, WIN); } // 冬毛の ふさ
  // むねの 毛
  { const c = B.poly([[-10, -37], [-9, -29], [-5, -27], [-4, -21.4], [0, -24], [4.4, -19.4], [7, -25], [12, -25.6], [13, -34], [8, -40], [-6, -40]], IV, { cast: false }, 0); half(B, c, [[0, -50], [1.4, -34], [-1, -28], [1, -14], [30, -14], [30, -50]], WIN); }
  // 前足
  for (const d of [-1, 1]) { const u = d < 0 ? S.hit * 12 + S.wind * 7 : 0, m = d < 0 ? SUM : WIN, s = d < 0 ? SOCK : WSOCK, x = d * 7.6, r = d < 0 ? 4.6 : 5.6; B.tube([[x, -20], [x - (d < 0 ? S.hit * 6 : 0) + d * dn * 5, -9 - u * 0.6], [x - (d < 0 ? S.hit * 14 : 0) + d * dn * 9, -4 - by - u]], [r, r * 0.92, r * 0.9], m, { root: true, ol: 'soft' }); const p = [x - (d < 0 ? S.hit * 15 : 0) + d * dn * 9, -4.8 - by - u]; B.ball(p[0], p[1], r * 1.24, r * 0.84, s); for (const q of [-1.8, 1.8]) B.ink([[p[0] + q, p[1] + 0.6], [p[0] + q, p[1] + 2.8]], 2, LINE, 0); }
  // 頭
  const H = B.sub(S.idle ? S.sway * 1.6 : 0, -51 + S.wind * 4 + dn * 17, S.idle ? S.sway * 0.05 : dn * 0.14);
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

// ═════ ノボセガエル ═════ 正面むき。湯に つかりすぎて ほてった 大ガエル。頭に たたんだ 手ぬぐい
const TOAD = so(['#a03c3a', '#c85a44', '#ec8258', '#ffaa78', '#ffd0a4', '#fff0dc'], '#54202a'), TOADB = so(['#d09a78', '#e8bc94', '#fadcb8', '#fff0d8', '#fffaf0', '#ffffff'], '#7a4c40'), WART = so(['#8a3040', '#a84448', '#cc6450', '#ec8a68', '#ffb898', '#ffe4d4'], '#4a1a2a'), TOWEL = so(['#9aa8d0', '#bccae6', '#dce6f6', '#f2f8ff', '#ffffff', '#ffffff'], '#4a5484'), BLUE = so(['#2c5aa4', '#4078c4', '#5c9ae0', '#8cc0f4', '#c4e4ff', '#ffffff'], '#1c3468');
function toad(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 7, rot: 0.4 }), br = S.breath, sq = S.wind * 5 + dn * 6, B = K, puff = Math.max(br, S.wind) * 1.6;
  // うしろ足（ふとい もも）
  for (const d of [-1, 1]) { B.ball(d * 27, -14 + dn, 13, 13, TOAD, { rot: d * 0.3 }); for (const [x, y, r] of [[30, -19, 2.4], [35, -13, 1.9]]) B.ball(d * x, y, r, r * 0.8, WART, { ol: 'soft', cast: false }); for (const q of [-1, 0, 1]) B.ball(d * (31 + q * 5.4), -3.4 + Math.abs(q) * 0.4, 4, 2.8, TOAD); }
  // 体
  const y0 = -30 + sq * 0.7, id = B.poly(mirr([[0, y0 - 14], [16, y0 - 12], [28, y0 - 2], [32 + puff, y0 + 13], [28, y0 + 25 - sq * 0.5], [15, -1.8], [0, -1.4]]), TOAD, { sph: [-6, y0 + 4, 36, 32] }, 5);
  B.poly(mirr([[0, y0 + 1], [13, y0 + 2], [21 + puff, y0 + 12], [20, y0 + 23 - sq * 0.4], [11, 0], [0, 1]]), TOADB, { ol: 'none', clip: id, cast: false, sph: [-4, y0 + 10, 25, 22] }, 5);
  for (const y of [y0 + 12, y0 + 18]) B.crease([[-15, y], [0, y + 2.4], [15, y]], 0.8, -0.12, [cv.cur]);
  // 頭（よこに 大きい）
  const H = B.sub(0, -52 + sq - br * 1.2, S.idle ? S.sway * 0.03 : dn * 0.06);
  for (const d of [-1, 1]) H.ball(d * 17, -13, 11.6, 11.4, TOAD); // 目の こぶ
  const hd = H.poly(mirr([[0, -19], [12, -17], [28, -8], [35, 3], [31, 13], [17, 19], [0, 20.4]]), TOAD, { sph: [-7, -4, 38, 26] }, 5);
  H.poly(mirr([[0, 7.4], [16, 7], [38, 4], [36, 26], [0, 28]]), TOADB, { ol: 'none', clip: hd, cast: false, sph: [-7, 2, 38, 26] }, 5);
  for (const [x, y, r] of [[-30, -2, 2], [30, -2, 2], [-5, -9, 1.6], [6, -10, 1.9], [27, -6, 1.4], [-26, -7, 1.6]]) H.ball(x, y, r, r * 0.8, WART, { ol: 'soft', cast: false });
  // のぼせた ほっぺ・目（とろん）・口
  flush(H, 0, -1, 21, 7, 0.55, '#ff4a4a'); for (const d of [-1, 1]) { flush(H, d * 25, 5, 8, 5.4, 1, '#ff4a50'); for (const q of [-2.6, 0.2, 3]) H.ink([[d * 25 + q, 3], [d * 25 + q - 1.6, 7]], 3, '#d83844', 0); E(H, S, d * 16.6, -13, 13.4, 13.4, d, { iris: ['#4a2a10', '#c88a24', '#fff09a'], lid: S.wind || S.hit ? 0.14 : 0.3, tilt: S.wind || S.hit ? -0.1 : -0.42, look: [S.idle ? Math.sin(S.t * TAU) * 0.3 : -0.2, 0.1] }); }
  for (const d of [-1, 1]) H.dot(d * 2.6, -1.4, 0.9, 0.7, '#7a2a34');
  if (S.open > 0.2) { H.poly([[-21, 5], [0, 8], [21, 5], [15, 13 + S.open * 4], [0, 17 + S.open * 4], [-15, 13 + S.open * 4]], MAW); H.ball(0, 15 + S.open * 3, 10, 4, TON, { ol: 'none', clip: cv.cur, cast: false }); } else H.ink([[-23, 4], [-19, 7.4], [-8, 9.4], [0, 8.4], [8, 9.4], [19, 7.4], [23, 4]], 5, LINE);
  // 手ぬぐい（たたんで のせる。はしが すこし たれる）
  { const T = H.sub(0, -21.6 - br * 0.4, S.sway * 0.03 + S.hit * -0.16), o = T.poly([[-19, 1], [-18, -6.4], [-9, -9], [0, -9.6], [9, -9], [18, -6.4], [19, 1], [10, 3], [0, 3.6], [-10, 3]], TOWEL, {}, 3); for (const x of [-13.4, -9.6, 11]) T.poly([[x, -12], [x + (x < -10 ? 2.6 : 1.4), -12], [x + (x < -10 ? 2.6 : 1.4), 6], [x - 0.4, 6]], BLUE, { ol: 'none', clip: o, cast: false }, 0); T.crease([[-20, -2.6], [0, -3.4], [20, -2.6]], 0.9, -0.3, [o]); T.crease([[-20, 0.4], [0, 0.2], [20, 0.4]], 0.7, -0.16, [o]); }
  // 前足
  for (const d of [-1, 1]) { const p = d < 0 && S.hit ? [-36, -26] : S.wind && d < 0 ? [-26, -34] : [d * 15, -4.4]; B.tube([[d * 21, y0 + 11], [(d * 25 + p[0]) / 2 + d * 3, (y0 + 12 + p[1]) / 2], p], [6, 5.4, 4.8], TOAD, { root: true, ol: 'soft' }); for (const q of [-1, 0, 1]) B.ball(p[0] + q * 4.4, p[1] + 0.8 + Math.abs(q) * 0.4, 3.2, 2.6, TOAD); }
}
const toadFx = (g, S) => { for (const [x, p] of [[-16, 0], [4, 0.36], [22, 0.7]]) { const q = ((S.idle ? S.t : 0.3) + p) % 1; g.ell(x + Math.sin(q * 6) * 2, -82 - q * 12, 2 + q * 2, 1.7 + q * 1.8, '#ffffff', 0.75 * (1 - q)); } if (S.hit) for (const y of [-40, -34, -28]) g.line([[-50, y], [-40, y + 1]], '#ffffff', 0.9, 4); };

// ═════ ヤケイシ ═════ 親子の 焼け石。ひびの 中が あかく 光る。子は 親の 頭の 上
const ROCK = so(['#3e2438', '#5c3044', '#7e4048', '#a2544c', '#c87a5e', '#f0b890'], '#30141e'), GLOW = so(['#e85a24', '#ff8430', '#ffb048', '#ffd878', '#fff4b8', '#ffffff'], '#8a2c1c'), ROCK2 = so(['#6e2c36', '#92383a', '#b84a3e', '#dc6646', '#f48e60', '#ffc8a0'], '#481a20');
const stone = (K, cv, S, x, y, r, m, kid) => {
  const B = K.sub(x, y, kid ? S.sway * 0.07 : S.sway * 0.02, r / 22), sq = 1 + S.breath * 0.012, out = kid ? [[-19, 4], [-20, -6], [-13, -16], [0, -19], [13, -17], [20, -7], [20, 5], [14, 14], [0, 17], [-14, 14]] : [[-26, 5], [-25, -8], [-18, -18], [-6, -22], [9, -21], [20, -15], [26, -4], [25, 9], [17, 18], [0, 20], [-18, 17]];
  for (const d of [-1, 1]) B.ball(d * 11, kid ? 14.4 : 16, 6.4, 4, m, { bias: -0.1 }); // 足
  const id = B.poly(out.map(([a, b]) => [a * sq, b * sq * 0.94]), m, { sph: [-4, -3, 28, 24] }, 2);
  for (const l of kid ? [[[-13, -16], [-10, -10], [-20, -5]], [[13, -17], [11, -11], [20, -7]]] : [[[-18, -18], [-13, -11], [-25, -7]], [[9, -21], [11, -14], [25, -6]], [[25, 9], [18, 11], [17, 18]]]) B.crease(l, 0.9, -0.2, [id]); // 石らしい かど
  B.glow(0, 17, 22, 9, '#ff9a30', 0.5); B.glow(0, 18, 16, 6, '#ffd860', 0.45); // 下から あかく 焼ける
  for (const l of kid ? [[[5, -19], [3, -14], [7, -11]], [[17, 8], [12, 10], [11, 14]]] : [[[-3, -22], [-5, -16], [0, -12.4], [-1, -9]], [[25, 2], [20, 4], [21, 9], [16, 13]], [[-24, 8], [-19, 9.6], [-17, 15]], [[-24, -9], [-20, -8], [-19.4, -4]]]) B.tube(l, [1.7, 2, 1.2], GLOW, { ol: 'soft', cast: false, clip: id }); // ひび
  const ew = kid ? 11 : 9.6; for (const d of [-1, 1]) { flush(B, d * 14.6, 6, 5.4, 3.6, 0.95, '#ff5038'); E(B, S, d * 7.8 - 1, -1.6, ew, ew * 1.14, d, { iris: ['#6a1c18', '#f0702c', '#ffe888'], lid: 0.08, tilt: S.wind || S.hit ? 0.1 : -0.1, look: [-0.1, kid ? 0.1 : -0.06] }); }
  if (S.open > 0.2) { B.poly([[-5.4, 6], [-1, 7], [3.4, 6], [2, 11.4 + S.open], [-4, 11.4 + S.open]], MAW); B.ball(-1, 11 + S.open * 0.6, 2.6, 1.4, TON, { ol: 'none', clip: cv.cur, cast: false }); } else B.ink([[-4.6, 6.6], [-1, 9], [2.6, 6.6]], 4, LINE);
};
function pebble(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 9, rot: 0.6 }), y = -25.5 - S.breath * 0.6 + S.wind * 0.6, hop = S.idle ? Math.abs(S.sway) * 2.4 : 0;
  stone(K, cv, S, 0, y, 27, ROCK);
  for (const d of [-1, 1]) { const p = S.wind ? [d * 27, -13] : S.hit ? [d * 24 - 9, 2] : dn ? [d * 28, 13] : [d * 27, 4 + S.flap * d]; K.ball(p[0], y + p[1], 5.6, 5.2, ROCK); } // 手
  if (dn) stone(K, cv, S, 32, -14, 15, ROCK2, true); else stone(K, cv, S, 5 - S.hit * 11 + S.wind * 3, y - 35 - hop - S.wind * 3 - S.hit * 4, 15.4, ROCK2, true);
}
const emberFx = (g, S) => { for (const [x, p] of [[-28, 0], [30, 0.3], [-22, 0.6], [22, 0.85]]) { const q = ((S.idle ? S.t : 0.35) + p) % 1; g.ell(x + Math.sin(q * 7) * 2.4, -30 - q * 40, 1.3, 1.3, q < 0.5 ? '#ffe070' : '#ff9040', 0.95 * (1 - q)); } };

// ═════ ツララン ═════ 雪の えだに 足で ぶら下がる つららの 子。下が とがる
const ICE = so(['#3a74c0', '#5a9ae0', '#8cc6f6', '#bce6ff', '#e8faff', '#ffffff'], '#24447c'), ICEB = so(['#8cb0e4', '#b0d0f4', '#d2eaff', '#eefaff', '#ffffff', '#ffffff'], '#48649c'), ICED = so(['#2c5cac', '#4884d0', '#6cace8', '#94ccf8', '#c4e8ff', '#ffffff'], '#24447c'), BARK = so(['#4a3a5c', '#665078', '#846c98', '#a890b8', '#d0bcd8', '#f4e8f8'], '#2a1e38'), SCARF = so(['#a83048', '#d04c54', '#f07468', '#ffa08c', '#ffccb8', '#fff0e8'], '#5a1a30');
function icicle(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 5, rot: 0.2 }), top = -84;
  // えだと 雪
  { const y = top; K.tube([[-37, y + 3], [-14, y], [12, y + 1], [37, y - 4]], [3, 4, 4.4, 5.4], BARK); K.tube([[-24, y + 1], [-30, y - 7], [-29, y - 11]], [2.2, 1.7, 0.9], BARK); for (const [x, yy, r] of [[-20, y - 3.6, 7], [-8, y - 5, 8], [7, y - 4.4, 8.4], [22, y - 6, 8], [33, y - 7, 5]]) K.ball(x, yy, r, 4, ICEB); for (const [x, l] of [[-31, 8], [22, 11], [30, 7]]) K.poly([[x - 2.6, y + 2], [x + 2.6, y + 2], [x + 0.3, y + 3 + l]], ICE, {}, 2); }
  const sw = (S.idle ? S.sway * 0.09 : 0) + S.wind * -0.3 + S.hit * 0.34 + S.hurt * -0.24, B = K.sub(0, top + 4, sw), L = 1 + S.breath * 0.012 + S.hit * 0.03;
  // 足（くるっと えだを つかむ）
  for (const d of [-1, 1]) { B.tube([[d * 6, 13], [d * 7.4, 6], [d * 7, -3]], [4, 3.6, 3.6], ICE, { root: true }); B.ball(d * 7, -4.4, 5, 3.8, ICEB); }
  // 体: 上が 太く、下が とがる
  const id = B.poly(mirr([[0, 9], [11, 10], [17.4, 17], [19.6, 28], [19.4, 40], [15.6, 53 * L], [8.6, 64 * L], [2, 74 * L], [0, 77 * L]]), ICE, { sph: [-4, 30, 22, 42], gloss: true }, 5);
  B.poly([[-13, 12], [-15.4, 24], [-14.6, 40], [-10, 54], [-7.4, 54], [-11, 39], [-11, 24], [-9.6, 13]], ICEB, { ol: 'none', clip: id, cast: false, bias: 0.2 }, 4); B.poly([[12, 45], [8, 58], [3, 70], [1, 80], [20, 80], [24, 40]], ICED, { ol: 'none', clip: id, cast: false }, 4);
  for (const l of [[[-18, 20], [-10, 22.4], [-2, 20.4]], [[17, 50], [11, 52], [6, 50.6]], [[-9, 62], [-3, 64], [3, 62.4]]]) B.crease(l, 0.8, -0.14, [id]);
  // 手（だらんと 下へ）
  for (const d of [-1, 1]) { const a = S.hit ? [d * 16 - 8, 64] : S.wind ? [d * 29, 40] : dn ? [d * 21, 60] : [d * 27, 55 + S.flap * d * 2]; B.tube([[d * 18, 35], [d * 25, 43], a], [4, 3.6, 3.2], ICE, { root: true }); B.ball(a[0], a[1] + 1, 4.4, 4.2, SCARF); }
  // 顔
  for (const d of [-1, 1]) { flush(B, d * 12.6, 47, 5, 3.4, 0.95, '#ff7ab0'); E(B, S, d * 7.6, 38, 10.4, 12, d, { iris: ['#1c2c6c', '#5078e0', '#c0ecff'], lid: 0.04, tilt: -0.06, look: [0, 0.08] }); }
  if (S.open > 0.2) { B.poly([[-4.6, 47], [0, 48], [4.6, 47], [3, 52 + S.open], [-3, 52 + S.open]], MAW); B.ball(0, 51.6 + S.open * 0.5, 2.3, 1.2, TON, { ol: 'none', clip: cv.cur, cast: false }); } else B.ink([[-4, 47.4], [0, 50.4], [4, 47.4]], 4, LINE);
  // マフラー（はしは 重さで 下へ ゆれる）
  B.tube([[13, 23], [22, 30], [24 + S.sway * 2, 43], [21 + S.sway * 3, 50]], [3.4, 4.2, 4.6, 4], SCARF, { root: true }); { const c = cv.cur; B.tube([[14 + S.sway * 3, 46.4], [30 + S.sway * 3, 47.4]], 1.3, ICEB, { ol: 'none', cast: false, clip: c }); } B.tube([[-19, 19], [-9, 24.6], [6, 25.4], [18.6, 20]], [4, 4.6, 4.6, 4], SCARF); { const c = cv.cur; for (const x of [-13, -5, 3]) B.tube([[x, 16], [x + 1.4, 30]], 1.2, ICEB, { ol: 'none', cast: false, clip: c }); } B.ball(14, 23.6, 4.6, 4.4, SCARF);
}
const dripFx = (g, S) => { for (const [x, p] of [[-31, 0], [30, 0.5]]) { const q = ((S.idle ? S.t : 0.3) + p) % 1; g.ell(x, -72 + q * 56, 1.2, 1.9, '#c4ecff', 0.95 * Math.min(1, (1 - q) * 3)); } const k = S.idle ? S.t : 0.2; g.star(-17, -66, 1.6 + Math.abs(Math.sin(k * TAU)) * 1.6, '#ffffff', 0.95); if (S.hit) for (const [x, y] of [[-34, -26], [-38, -18], [-32, -12]]) g.star(x, y, 3, '#e4f8ff', 0.95); };

// ═════ ユザメドリ ═════ 湯気に 乗って とぶ 白い 鳥。首に 手ぬぐい、くちばしの 先が 赤い。すぐ くしゃみ
const BRD = so(['#8c9ccc', '#b0c0e4', '#d4e0f4', '#ecf4fd', '#fbfeff', '#ffffff'], '#4c5888'), TIP = so(['#3a68b4', '#5486cc', '#70a2e2', '#94c2f6', '#c0e2ff', '#ffffff'], '#28467c'), BEAK = so(['#b8641c', '#e08c2c', '#ffb444', '#ffd478', '#fff0b8', '#ffffff'], '#6a3414');
function coldbird(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 8, rot: 0.6 }), fl = S.idle ? S.flap : S.wind ? -1 : S.hit ? 1 : 0, y = -44 - S.breath * 1.6 + S.wind * -5 + S.hit * 4 + dn * 16, B = K.sub(0, y, S.wind * 0.16 - S.hit * 0.14 + dn * 0.1);
  // のっている 湯気
  if (!dn) wisp(K, 24, -8, 16, 1, 4.4, STM, S.sway * 2, { root: true }); for (const [x, yy, r] of [[-24, -8, 8], [24, -8, 9], [-10, -10, 10], [9, -10, 10.6], [-33, -5, 4.6], [35, -5, 5], [0, -8, 9]]) K.ball(x + S.sway * (x > 0 ? 1.4 : -1.4), yy, r, r * 0.74, STM);
  // つばさ・しっぽ
  const wing = (x, yy, a, k, bias) => { const W = B.sub(x, yy, a, k); for (const [ax, ay, bx, by, r] of [[17, -3, 36, 0, 4.8], [16, 0, 34, 7, 4.8], [13, 3, 29, 13, 4.6], [9, 5, 22, 17, 4.4]]) { W.tube([[ax * 0.5, ay * 0.5], [ax, ay], [bx, by]], [r, r * 1.1, r * 0.5], BRD, { bias }); W.tube([[ax + (bx - ax) * 0.56, ay + (by - ay) * 0.56], [bx, by]], [r * 0.8, r * 0.46], TIP, { ol: 'none', cast: false, clip: cv.cur }); } W.poly([[-6, 4], [-4, -6], [6, -9], [18, -7], [24, -3], [17, 3], [9, 8], [0, 9]], BRD, { bias }, 5); const c = cv.cur; for (const [q, z] of [[7, 0], [14, -2]]) W.crease([[q, z - 3], [q + 3, z], [q, z + 3]], 0.7, -0.18, [c]); };
  const wa = dn ? 0.3 : -0.62 - fl * 0.5; wing(12, -10, wa - 0.34, 0.9, -0.12);
  for (const [a, L] of [[0.1, 25], [-0.24, 24], [0.42, 22]]) { const T = B.sub(19, 9, a + S.sway * 0.05); T.tube([[0, 0], [L * 0.6, 0], [L, 0]], [5, 4.8, 2], BRD); T.tube([[L * 0.66, 0], [L, 0]], [4, 1.8], TIP, { ol: 'none', cast: false, clip: cv.cur }); }
  // 体（まんまる）
  const id = B.poly([[-23, 3], [-22, -10], [-15, -20], [-3, -23], [10, -19], [20, -8], [23, 4], [18, 16], [5, 21], [-10, 20], [-20, 13]], BRD, { sph: [-4, -4, 27, 26] }, 5);
  for (const [x, yy] of [[-6, 14.6], [1, 16.6], [8, 14.6], [-13, 16], [-1, 19]]) B.crease([[x - 2.6, yy - 1], [x, yy + 1.4], [x + 2.6, yy - 1]], 0.7, -0.14, [id]);
  if (!dn) for (const x of [-5, 5]) { B.tube([[x, 19], [x + 1, 25]], 1.3, BEAK); for (const q of [-1, 0, 1]) B.tube([[x + 1, 25], [x + 1 + q * 3.4, 27.6]], 1.1, BEAK, { cast: false }); }
  // かんむりの 羽
  for (const [a, L] of [[-0.3, 13], [0.16, 15], [0.62, 12]]) { const T = B.sub(-3, -20, a + S.sway * 0.08 + S.wind * 0.4); T.poly([[-1.4, 3], [-2.4, -L * 0.4], [0.4, -L * 0.8], [5, -L * 1.06], [4, -L * 0.6], [2.4, -L * 0.2], [1.6, 3]], TIP, { cast: false }); }
  // 顔（左むき。目は 2つ 見える）。wind … は、は…／hit … くしゅん
  const u = S.wind; flush(B, -19.4, 1.6, 3.6, 2.8, 0.9, '#ff6a80'); flush(B, 5.6, 1.6, 5.4, 3.6, 0.95, '#ff6a80');
  if (u || S.hit) { for (const [x, w] of [[-15.4, 6], [1, 8]]) B.ink([[x - w * 0.5, -5.4], [x, S.hit ? -3 : -7.8], [x + w * 0.5, -5.4]], 4, LINE); B.ink([[-20, -12], [-15, -13.6]], 4, LINE, 0); B.ink([[-2, -14.6], [5, -13]], 4, LINE, 0); }
  else { const o = { iris: ['#24305c', '#5c80cc', '#c8e8ff'], lid: 0.2, tilt: -0.16, look: [-0.2, 0] }; E(B, S, -15.6, -6.4, 7.6, 11, -1, o); E(B, S, 1, -6.4, 10.4, 12, 1, o); }
  const op = u ? 0.6 : S.open; if (op > 0.2) { B.poly([[-13, 1], [-6, 1.4], [-6.6, 6 + op * 3], [-11.6, 7.4 + op * 3]], MAW); B.poly([[-12.4, 4 + op * 3], [-6.4, 4 + op * 2.4], [-8, 7.4 + op * 3], [-12, 7.6 + op * 3]], BEAK, { cast: false }, 3); }
  B.poly([[-19.6, 2.4], [-14, -3], [-7, -2.4], [-4.6, 1.6], [-10, 3.8], [-16, 4]], BEAK, {}, 4); B.glow(-17, 1.2, 4, 3, '#ff4a50', 0.85);
  // くびの 手ぬぐい
  if (!dn) B.tube([[13, 10], [22, 15 + S.sway], [30, 13 + S.sway * 2]], [3, 3.6, 3], BLUE, { root: true }); B.tube([[-20, 8.6], [-10, 12.6], [3, 13], [15, 9.4], [20.6, 4]], [3, 3.6, 3.6, 3.4, 2.6], TOWEL); { const c = cv.cur; for (const x of [-14, -4, 6, 14]) B.tube([[x - 1.4, 6], [x + 1, 17]], 1.1, BLUE, { ol: 'none', cast: false, clip: c }); }
  wing(16, 3, wa, 0.9, 0);
}
const sneeze = (g, S) => { if (S.hit) { for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.125, r = 10 + (i % 3) * 6; g.ell(-26 - Math.cos(a) * r, -40 + Math.sin(a) * r, 1.8 + (i % 2), 1.4 + (i % 2), '#e4f6ff', 0.95); } for (const a of [-0.35, 0, 0.35]) g.line([[-27, -40 + a * 8], [-42, -40 + a * 30]], '#ffffff', 0.9, 4); } else if (S.idle) for (const [x, p] of [[-30, 0], [32, 0.5]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6) * 2, -16 - q * 24, 2 + q * 1.6, 1.6 + q * 1.4, '#ffffff', 0.7 * (1 - q)); } };

export const C16A = {
  c16a_steam: { size: [36, 38], u: 2, pad: [6, 3], kind: 'swing', paint: steamy, over: steamFx },
  c16a_half: { size: [50, 44], u: 2, pad: [6, 3], kind: 'bite', paint: halffox, over: foxFx },
  c16a_toad: { size: [52, 46], u: 2, pad: [6, 3], kind: 'swing', paint: toad, over: toadFx },
  c16a_pebble: { size: [40, 44], u: 2, pad: [6, 3], kind: 'dash', paint: pebble, over: emberFx },
  c16a_icicle: { size: [42, 50], u: 2, pad: [6, 3], kind: 'swing', paint: icicle, over: dripFx },
  c16a_bird: { size: [52, 44], u: 2, pad: [6, 3], kind: 'cast', paint: coldbird, over: sneeze },
};
