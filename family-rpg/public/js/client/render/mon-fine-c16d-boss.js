// 第5部 第2章 第4幕「燃える氷」の ボス（第158回）: 熱いのに 冷たい、青い 炎の 竜「ヒエモエ」。山の 夢の ような 物。わるものでは ない（じぶんが いちばん おどろいて いる ＝ 目が まん丸）
//   体は 氷の ように すけて、むねの 中で 赤い 火が もえて いる。たてがみ・羽・しっぽの 先は おなじ「ふさ」で、姿に よって 物が かわる（tuft）
//   ふだん … 青い 炎 / ~red … 赤い 炎（中の 火が 外へ。体も あたたかい 色）/ ~blue … 氷の とげ（中の 火は 小さい）/ ~steam … 湯気（ねむそう・大チャンス）/ ~calm … 小さく 丸く なって ねむる。わくは おなじ
//   色だけで なく 形で 分かる: 炎 = ゆれる しずく・氷 = かどばった とげ・湯気 = まるい くも
import { C15M, stand, E } from './c15d-kit.js';
import { flush } from './mon-fine-c16a.js';
import { M6 } from './mon-fine-kit.js';

const { MAW, TON, so } = C15M, tn = (r, l) => M6(r, l, [-0.4, -0.02, 0.36, 0.7, 0.95]), LINE = '#1c2450', TAU = Math.PI * 2;
const ICE = tn(['#3c78c8', '#5ca4e6', '#8cd0f8', '#c0ecff', '#effcff', '#ffffff'], '#1c3878'), DEEP = tn(['#2c549c', '#4680c8', '#70b0ec', '#a8dcfc', '#e0f8ff', '#ffffff'], '#182c68'), WARM = tn(['#a04c88', '#c874a4', '#eca4bc', '#ffd0cc', '#fff0e2', '#ffffff'], '#581c4c'), MIST = tn(['#8c98cc', '#b0bce4', '#d4def4', '#eef4fe', '#ffffff', '#ffffff'], '#56609c');
const BLU = tn(['#2c40c8', '#3868ec', '#489cfc', '#78ccff', '#bcf0ff', '#ffffff'], '#1a2478'), BLUI = tn(['#58b8ff', '#88dcff', '#b8f2ff', '#e4fdff', '#ffffff', '#ffffff'], '#2c60c0'), RED = tn(['#b0203c', '#dc3434', '#f8583c', '#ff8c4c', '#ffc078', '#fff4d0'], '#5c1030'), REDI = tn(['#ffa840', '#ffc858', '#ffe484', '#fff6bc', '#ffffff', '#ffffff'], '#b84c18');
const SHD = tn(['#2c5cc0', '#4488e4', '#6cbcf8', '#a8e4ff', '#e4faff', '#ffffff'], '#18306c'), STM = tn(['#a4b0dc', '#c4d0ee', '#e4ecfa', '#fafcff', '#ffffff', '#ffffff'], '#6c78b4'), HORN = so(['#5c6cc0', '#8094dc', '#aec0f4', '#dce8ff', '#ffffff', '#ffffff'], '#2c3680'), PAW = so(['#7c94cc', '#a8bee8', '#d0e0f8', '#f0f8ff', '#ffffff', '#ffffff'], '#3c4c8c');
const jag = (i, s = 1) => { const q = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return q - Math.floor(q); };
const flame = (K, x, y, h, w, a, b, m, mi) => { // しずくの 形の 炎。b … 先の たわみ
  const T = K.sub(x, y, a), id = T.poly([[0, h * 0.1], [-w * 0.9, 0], [-w, -h * 0.26], [-w * 0.54 + b * 0.2, -h * 0.56], [-w * 0.44 + b * 0.7, -h * 0.8], [b * 1.3, -h], [w * 0.3 + b * 0.6, -h * 0.7], [w * 0.9 + b * 0.2, -h * 0.44], [w, -h * 0.14]], m, { cast: false }, 4);
  T.poly([[0, h * 0.06], [-w * 0.5, -h * 0.04], [-w * 0.5, -h * 0.24], [-w * 0.14 + b * 0.4, -h * 0.6], [w * 0.4 + b * 0.2, -h * 0.34], [w * 0.52, -h * 0.08]], mi, { ol: 'none', clip: id, cast: false }, 4);
};
const shard = (K, x, y, h, w, a, m = SHD) => { const T = K.sub(x, y, a), id = T.poly([[-w * 0.8, h * 0.06], [-w, -h * 0.5], [w * 0.1, -h], [w * 0.9, -h * 0.46], [w * 0.7, h * 0.06]], m, { cast: false }, 0); T.poly([[-w, h * 0.1], [-w * 1.1, -h * 0.5], [w * 0.1, -h * 1.02], [-w * 0.2, -h * 0.44], [-w * 0.3, h * 0.1]], m, { ol: 'none', clip: id, cast: false, bias: 0.32 }, 0); T.ink([[-w * 0.6, -h * 0.46], [-w * 0.3, -h * 0.7]], 3, '#ffffff', 0); };
const puffs = (K, x, y, h, w, a, b) => { const T = K.sub(x, y, a); K.part({ cast: false }); for (const [u, r] of [[0, 0.9], [0.4, 1], [0.76, 0.74]]) { const [X, Y] = T.F([b * u * u * 0.8, -h * u]); K.cv.ell(X, Y, w * r * T.s, w * r * 0.86 * T.s, STM, { bulge: 0.8 }); } };
const STY = { '': (K, x, y, h, w, a, b) => flame(K, x, y, h, w, a, b, BLU, BLUI), red: (K, x, y, h, w, a, b) => flame(K, x, y, h * 1.12, w * 1.06, a, b * 1.3, RED, REDI), blue: (K, x, y, h, w, a) => shard(K, x, y, h * 1.04, w * 0.78, a), steam: (K, x, y, h, w, a, b) => puffs(K, x, y, h * 0.62, w * 0.96, a, b * 0.7) };
// むねの 中の 火（すけて 見える）。clip … からだ
const inner = (K, clip, x, y, h, f, red) => { const o = { ol: 'none', clip, cast: false }, T = K.sub(x, y, 0), g = (k, b) => [[0, h * 0.42 * k], [-h * 0.34 * k, h * 0.2 * k], [-h * 0.36 * k, -h * 0.12 * k], [-h * 0.16 * k, -h * 0.34 * k], [-h * 0.14 * k + b, -h * 0.62 * k], [h * 0.06 * k + b, -h * 0.36 * k], [h * 0.22 * k, -h * 0.44 * k], [h * 0.36 * k, -h * 0.08 * k], [h * 0.32 * k, h * 0.22 * k]]; K.glow(x, y, h * 0.8, h * 0.86, '#ff5a6c', red ? 0.7 : 0.5); T.poly(g(1, f * h * 0.05), RED, { ...o, bias: -0.04 }); T.poly(g(0.62, -f * h * 0.05).map(([a, b]) => [a, b + h * 0.1]), REDI, o); };
const roundEye = (H, S, x, y, d, z = 1) => { E(H, S, x, y, 20 * z, 21 * z, d, { iris: ['#3c1c6c', '#8c5cf0', '#ffc4f0'], lid: 0, tilt: 0, look: [0, 0.02], pr: 0.34, ir: 0.66 }); };
const lidded = (H, x, y, w) => { H.ink([[x - w, y], [x - w * 0.4, y + w * 0.36], [x + w * 0.4, y + w * 0.36], [x + w, y]], 5, LINE); };

const hiemoe = (v = '') => (cv, S) => {
  const red = v === 'red', blue = v === 'blue', steam = v === 'steam', dn = S.down, K = stand(cv, S, { go: 9, rot: 0.3, fall: 0 }).sub(0, 0, 0, 0.93), br = S.breath, w = S.sway, y = br * 1.6 + S.wind * 4 - S.hit * 2 + (dn ? 12 : 0) + (steam ? 5 : 0), tuft = STY[v], M = red ? WARM : blue ? DEEP : steam ? MIST : ICE, sp = S.wind * 0.12 + S.hit * 0.16 - (dn ? 0.2 : 0), ph = (i) => Math.sin((S.idle ? S.t : 0) * TAU + i * 1.7) * 3.2 + w * 2;
  // ── 羽（大きな ふさ 4本ずつ）──
  for (const d of [-1, 1]) { const W = K.sub(d * 26, -74 + y, d * (sp + w * 0.02 + (steam ? 0.16 : 0))); for (const [i, [a, h, r]] of [[1.94, 44, 12], [1.5, 62, 14], [1.06, 74, 15], [0.62, 66, 14]].entries()) tuft(W, d * (8 + i * 1.5), 8 - i * 7, h, r, d * a, -d * (9 + ph(i + (d > 0 ? 3 : 0)))); W.tube([[0, 8], [d * 12, -2], [d * 20, -16]], [7, 5.4, 3.4], M); }
  // ── しっぽ（右から まえへ まわる）──
  K.tube([[26, -14], [60, -10], [84, -20], [90, -44 + w * 2]], [13, 10.6, 8, 4.6], M, { root: true }); for (const [i, [x, yy, a, h]] of [[58, -18, 0.3, 17], [75, -25, 0.5, 18]].entries()) tuft(K, x, yy, h, 5.6, a, ph(i + 5) * 0.4); for (const [a, h, r] of [[-0.62, 28, 8], [0.66, 28, 8], [0.02, 44, 11]]) tuft(K, 90, -42 + w * 2, h, r, a + w * 0.03, ph(a * 5) * 0.8);
  // ── うしろ足・からだ ──
  for (const d of [-1, 1]) { K.ball(d * 36, -20 + y * 0.2, 18, 18, M); K.poly([[d * 28, -9], [d * 46, -11], [d * 55, -4], [d * 52, 0], [d * 29, 0]], M, { cast: false }, 4); for (const q of [0, 1, 2]) K.ball(d * (37 + q * 6.6), -2.4, 3.4, 3, PAW, { cast: false }); }
  const bd = K.poly([[-27, -8], [-31, -30 + y * 0.4], [-25, -58 + y], [-17, -84 + y], [0, -94 + y], [17, -84 + y], [25, -58 + y], [31, -30 + y * 0.4], [27, -8], [0, -4]], M, { sph: [-8, -52, 38, 56] }, 5);
  inner(K, bd, 0, (blue || steam ? -34 : -39) + y * 0.7, steam ? 28 : red ? 62 : blue ? 24 : 48, Math.sin((S.idle ? S.t : 0) * TAU) + w * 0.4, red);
  // すけて 見える 氷の 面と 光
  for (const l of [[[-23, -56 + y], [-9, -64 + y], [4, -58 + y], [22, -66 + y]], [[-28, -28 + y * 0.4], [-14, -18], [-4, -8]], [[28, -30 + y * 0.4], [17, -18], [8, -8]]]) K.ink(l, 2, steam ? '#ffffff' : '#e8fbff', 0); K.ink([[-21, -50 + y], [-24, -34 + y * 0.5]], 6, '#ffffff', 0); K.ink([[-23, -28 + y * 0.4], [-22, -23]], 5, '#ffffff', 0);
  // ── 前足 ──
  for (const d of [-1, 1]) { const up = d < 0 && (S.wind || S.hit), p = up ? (S.hit ? [-62, -40] : [-46, -78]) : [d * 24, -5]; K.tube([[d * 21, -54 + y], up ? [(-19 + p[0]) / 2 - 6, (-50 + p[1]) / 2] : [d * 25.4, -30 + y * 0.4], [p[0], p[1] - 2]], [9, 7.6, 7], M, { root: true }); K.ball(p[0], p[1], 9.6, 6, M, { cast: false }); for (const q of [-1, 0, 1]) K.ball(p[0] + q * 5.6, p[1] + 3 - Math.abs(q) * 0.4, 2.9, 2.4, PAW, { cast: false }); K.ink([[p[0] - 5, p[1] - 16], [p[0] - 5, p[1] - 9]], 4, '#ffffff', 0); }
  // ── くびの ふさ（むなもと）──
  const hy = -106 + y + (dn ? 16 : 0) + S.wind * 4, N = (l, k = 0) => { for (const [i, [x, yy, h, r, a]] of l.entries()) for (const d of x ? [-1, 1] : [1]) tuft(K, d * x, yy, h, r, d * a, d * ph(i + k) * 0.7); };
  N([[25, -86 + y, 30, 8.4, 2.1], [16, -84 + y, 24, 7.6, 2.6], [0, -84 + y, 20, 7, 3.14]]);
  // ── 頭 ──
  const H = K.sub(-S.hit * 6, hy, w * 0.02 + (steam ? 0.05 : 0)), op = S.open, T = (l, k) => { for (const [i, [x, yy, h, r, a]] of l.entries()) for (const d of x ? [-1, 1] : [1]) tuft(H, d * x, yy, h, r, d * a, -d * ph(i + k + (d > 0 ? 2 : 0))); };
  T([[33, 8, 34, 9.4, 1.9], [36, -6, 40, 10.6, 1.42], [31, -20, 44, 11.6, 0.94], [19, -30, 44, 12, 0.46], [0, -34, 48, 13, 0]], 2);
  for (const d of [-1, 1]) { H.tube([[d * 21, -24], [d * 28, -38], [d * 40, -46], [d * 47, -60]], [6.8, 5.8, 4.2, 1.2], HORN); for (const [a, b, c, e] of [[20.6, -34, 30, -31], [27, -42.6, 35, -37.6]]) H.ink([[d * a, b], [d * (a + c) / 2, (b + e) / 2 + 1.4], [d * c, e]], 3, '#5c6cc0'); const e = H.sub(d * 32, -6, d * (1.18 + S.ear * 0.08 + (steam || dn ? 0.4 : 0))); e.poly([[-6, 6], [-8, -8], [0, -24], [8, -8], [6, 6]], M, {}, 4); e.poly([[-3, 4], [-4, -7], [0, -17], [4, -7], [3, 4]], red ? REDI : BLUI, { ol: 'none', clip: cv.cur, cast: false }); }
  const hd = H.poly([[-34, -2], [-31, -19], [-18, -31], [0, -34], [18, -31], [31, -19], [34, -2], [26, 15], [12, 24], [0, 26], [-12, 24], [-26, 15]], M, { sph: [-8, -9, 42, 36] }, 5); H.ink([[-20, -22], [-12, -27]], 6, '#ffffff', 0);
  H.poly([[0, -31], [-6, -22], [0, -13], [6, -22]], red ? REDI : blue ? SHD : steam ? STM : BLUI, { cast: false }, 0); // ひたいの しるし
  const mz = H.poly([[-13, 6], [0, 2], [13, 6], [19, 14], [13, 23], [0, 26], [-13, 23], [-19, 14]], PAW, { sph: [-4, 11, 22, 15] }, 5); void mz; for (const d of [-1, 1]) { H.dot(d * 4.4, 8.4, 1.5, 1.1, LINE); flush(H, d * 25, 8, 7, 4.6, red ? 1 : 0.75, '#ff7a9c'); }
  if (S.hurt) for (const d of [-1, 1]) E(H, S, d * 16, -5, 16, 17, d, { iris: ['#3c1c6c', '#8c5cf0', '#ffc4f0'], lid: 0 }); else if (steam && !S.shut) { for (const d of [-1, 1]) E(H, S, d * 16, -4, 16, 15, d, { iris: ['#3c1c6c', '#8c5cf0', '#ffc4f0'], lid: 0.46, tilt: -0.3, look: [0, 0.16], pr: 0.56 }); } else if (S.shut) for (const d of [-1, 1]) lidded(H, d * 16, -4, 7.6); else for (const d of [-1, 1]) { roundEye(H, S, d * 16, -5, d); H.ink([[d * 11, -21], [d * 16, -23.6], [d * 22.4, -21]], 5, red ? '#c04c74' : '#3c68c0'); }
  if (op > 0.2) { H.poly([[-9, 14], [0, 13], [9, 14], [8, 20 + op * 5], [0, 23 + op * 6], [-8, 20 + op * 5]], MAW); H.ball(0, 21 + op * 4, 4.6, 2.6, TON, { ol: 'none', clip: cv.cur, cast: false }); } else if (steam) H.ink([[-7, 16], [-3, 18.6], [0, 17], [3, 18.6], [7, 16]], 4, LINE); else { H.ball(0, 17.6, red ? 4.6 : 3.4, red ? 4.4 : 3.8, MAW, { cast: false }); if (red) H.ball(0, 19.6, 2.6, 1.6, TON, { ol: 'none', cast: false }); }
  // 前がみの ふさ
  T([[8, -30, 17, 6, 0.6], [0, -31, 20, 6.6, 0.06]], 7);
  if (blue) for (const d of [-1, 1]) { shard(K, d * 60, 0, 17, 5, d * 0.3); shard(K, d * 68, 0, 11, 4, d * 0.6); }
  if (steam) for (const [x, r] of [[-60, 13], [-44, 16], [-22, 12], [0, 13], [22, 12], [44, 16], [62, 13]]) K.ball(x + w * 2, -r * 0.5, r, r * 0.62, STM, { cast: false });
};
// 小さく 丸く なって ねむる
const calm = (cv, S) => {
  const K = stand(cv, S, { go: 6, rot: 0.2, fall: 0 }).sub(0, 0, 0, 1.12), y = -S.breath * 1.4, w = S.sway, ph = (i) => Math.sin((S.idle ? S.t : 0) * TAU + i * 1.7) * 1.8 + w, tuft = STY[''];
  for (const [i, [x, yy, h, a]] of [[-4, -44, 17, -0.3], [9, -48, 20, 0], [23, -45, 18, 0.3], [35, -37, 15, 0.6]].entries()) tuft(K, x, yy + y, h, 5.6, a, ph(i));
  const id = K.poly([[-34, -6], [-34, -24 + y], [-18, -43 + y], [10, -50 + y], [36, -42 + y], [50, -22 + y], [48, -6], [30, 0], [-20, 0]], ICE, { sph: [2, -28, 52, 32] }, 5); inner(K, id, 14, -23 + y, 25, Math.sin((S.idle ? S.t : 0) * TAU) * 0.6);
  K.ink([[-4, -43 + y], [8, -46 + y]], 6, '#ffffff', 0); for (const l of [[[36, -38 + y], [30, -24], [40, -10]], [[-8, -40 + y], [-4, -26], [-14, -12]]]) K.ink(l, 2, '#e8fbff', 0);
  K.tube([[44, -8], [34, 0], [6, -1], [-22, -4]], [9, 8.4, 7, 4.4], ICE, { cast: false }); for (const [a, h, r] of [[-1.9, 13, 5], [-0.9, 14, 5], [-1.4, 23, 7]]) tuft(K, -23, -5, h, r, a, ph(a * 3));
  const H = K.sub(-30, -25 + y * 0.6, -0.1, 0.92); for (const [i, [x, yy, h, r, a]] of [[27, 0, 20, 7, 1.5], [26, -13, 23, 7.6, 1], [15, -24, 24, 8, 0.5], [0, -27, 27, 8.6, 0]].entries()) for (const d of x ? [-1, 1] : [1]) tuft(H, d * x, yy, h, r, d * a, -d * ph(i));
  for (const d of [-1, 1]) { H.tube([[d * 17, -20], [d * 23, -30], [d * 32, -35], [d * 37, -44]], [5.4, 4.6, 3.4, 1], HORN); H.sub(d * 27, -3, d * 1.6).poly([[-5, 5], [-6, -6], [0, -19], [6, -6], [5, 5]], ICE, {}, 4); }
  H.poly([[-29, -1], [-26, -16], [-15, -26], [0, -28], [15, -26], [26, -16], [29, -1], [22, 13], [10, 20], [0, 21], [-10, 20], [-22, 13]], ICE, { sph: [-7, -7, 36, 30] }, 5); H.ink([[-17, -18], [-10, -23]], 5, '#ffffff', 0); H.poly([[0, -26], [-5, -18], [0, -10], [5, -18]], BLUI, { cast: false }, 0);
  H.poly([[-11, 5], [0, 2], [11, 5], [16, 11], [11, 18], [0, 21], [-11, 18], [-16, 11]], PAW, { sph: [-3, 9, 18, 13] }, 5); for (const d of [-1, 1]) { H.dot(d * 3.8, 7, 1.3, 0.9, LINE); flush(H, d * 21, 7, 6, 4, 0.9, '#ff7a9c'); lidded(H, d * 13.4, -3, 6.4); } H.ink([[-6, 13], [-3, 15.4], [0, 14], [3, 15.4], [6, 13]], 4, LINE); tuft(H, 0, -25, 13, 4.6, 0.1, ph(2));
  for (const x of [-46, -14]) { K.ball(x, -3, 7.4, 4.4, ICE, { cast: false }); for (const q of [-1, 0, 1]) K.ball(x + q * 4, -1.4, 2.2, 1.8, PAW, { cast: false }); }
};
const sparks = (c1, c2) => (g, S) => { const T = S.idle ? S.t : 0.3; for (let i = 0; i < 12; i++) { const q = (T + jag(i)) % 1, x = -92 + i * 16.6; g.ell(x + Math.sin(q * 5 + i) * 5, -18 - q * 124, 1.5 + jag(i, 2) * 1.3, 1.8 + jag(i, 2) * 1.6, i & 1 ? c1 : c2, 0.95 * Math.min(1, (1 - q) * 3, q * 6)); } };
const cold = (g, S) => { const T = S.idle ? S.t : 0.2; for (const [x, y, p] of [[-88, -126, 0], [86, -120, 0.4], [-96, -70, 0.7], [100, -78, 0.2]]) g.star(x, y, 2 + 2.4 * Math.abs(Math.sin((T + p) * Math.PI)), '#e4fbff', 0.95); };
const vapor = (g, S) => { const T = S.idle ? S.t : 0.3; for (let i = 0; i < 9; i++) { const q = (T + i * 0.37) % 1, x = -80 + i * 20; g.ell(x + Math.sin(q * 5 + i) * 6, -90 - q * 66, 5 + q * 8, 3.6 + q * 5, '#ffffff', 0.62 * Math.min(1, (1 - q) * 2, q * 4)); } };
const zzz = (g, S) => { const T = S.idle ? S.t : 0.4; for (let i = 0; i < 2; i++) { const q = (T + i * 0.5) % 1, x = -64 - q * 12, y = -66 - q * 36, k = 3 + q * 4; g.line([[x - k, y - k], [x + k, y - k], [x - k, y + k], [x + k, y + k]], '#8c9cf0', 0.95 * Math.min(1, (1 - q) * 3), 4); } };
const box = { size: [112, 84], u: 2, pad: [8, 6], kind: 'swing' };
export const C16D_BOSS = { c16d_hiemoe: { ...box, paint: hiemoe(), over: sparks('#ff8ca0', '#a8ecff') }, 'c16d_hiemoe~red': { ...box, pad: [8, 10], paint: hiemoe('red'), over: sparks('#ffc45c', '#ff8a4c') }, 'c16d_hiemoe~blue': { ...box, paint: hiemoe('blue'), over: cold }, 'c16d_hiemoe~steam': { ...box, paint: hiemoe('steam'), over: vapor }, 'c16d_hiemoe~calm': { ...box, paint: calm, over: zzz } };
