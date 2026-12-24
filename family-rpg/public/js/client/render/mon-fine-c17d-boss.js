// 第5部 第3章 第4幕の ボス（第159回）: 船を 守る 機械の 竜「ゼロバン」。わるものでは ない（ずっと 1人で 卵の 船を 守って きた、まじめで やさしい 番人）
//   長い 首・丸い 鉄の 体・こけと 小さな 白い 花・むねに「0」の 札。目は やわらかい 白い 明かり（赤く しない・つりあげない）
//   ふだん ／ ~oh … びっくり（首が のびて、目が まん丸。大チャンス）／ ~calm … すわって、首を 下げて、にっこり。わくは おなじ
import { C15M, stand, legOf } from './c15d-kit.js';

const { MAW, TON, so } = C15M, LINE = '#1e2c3c', TAU = Math.PI * 2;
const IRON = so(['#4c6878', '#6c8c98', '#94b2b6', '#bcd4d0', '#e2f0ea', '#ffffff'], '#22323f'), FAR = so(['#3c5666', '#547484', '#7698a0', '#9cbabc', '#c4d8d4', '#e8f4f0'], '#1e2c3a'), BELLY = so(['#8a9c94', '#aebcae', '#d2dac6', '#ecefdc', '#fafaf0', '#ffffff'], '#3a4844');
const MOSS = so(['#3c7444', '#549850', '#78bc5c', '#a4da78', '#d2f2a4', '#f4ffdc'], '#234a34'), DISC = so(['#c49c54', '#e2c07c', '#f8e2ac', '#fff4d4', '#fffcf0', '#ffffff'], '#5c4028'), RIM = so(['#3a5060', '#506c7a', '#6c8c96', '#90acb0', '#bcd0d0', '#e4f0ee'], '#1a2632'), PET = so(['#c8d0e0', '#e4e8f0', '#ffffff', '#ffffff', '#ffffff', '#ffffff'], '#5c7484');
const JOINT = so(['#5a4a48', '#7a6660', '#9c8a7c', '#c0b09c', '#e0d4c0', '#f8f0e0'], '#2c2428');

const flower = (K, x, y, r = 3) => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; K.ball(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.74, r * 0.74, PET, { cast: false, ol: 'soft' }); } K.dot(x, y, r * 0.6, r * 0.6, '#ffc83c'); };
const bolts = (K, l, r = 1.7) => { for (const [x, y] of l) { K.dot(x, y, r, r, '#3c5464'); K.dot(x - r * 0.3, y - r * 0.4, r * 0.45, r * 0.45, '#e8f6f4'); } };
const mossy = (K, l, id) => { for (const [x, y, a, b] of l) K.ball(x, y, a, b, MOSS, { cast: false, ...(id ? { clip: id } : {}) }); };
// 目の 明かり（まるい レンズ）。lid 0 … ぱっちり 〜 1 … とじる
const lamp = (H, S, x, y, r, { lid = 0.16, look = -0.14, wide = 0 } = {}) => {
  H.ball(x, y, r * 1.24, r * 1.28, RIM, { cast: false });
  if (S.shut || lid >= 1) { H.ball(x, y, r, r * 1.02, IRON, { ol: 'none', cast: false }); H.ink([[x - r * 0.84, y - r * 0.06], [x, y + r * 0.42], [x + r * 0.84, y - r * 0.06]], 5, LINE); return; }
  H.dot(x, y, r, r * 1.04, '#fff3cf'); H.dot(x - r * 0.04, y - r * 0.04, r * 0.86, r * 0.9, '#fffdf4');
  const p = r * (wide ? 0.34 : 0.5); H.dot(x + look * r, y + r * 0.08, p, p * 1.16, '#5c7c9c'); H.dot(x + look * r, y + r * 0.02, p * 0.66, p * 0.82, '#2c4460'); H.dot(x + look * r - p * 0.36, y - p * 0.36, p * 0.36, p * 0.4, '#ffffff');
  if (lid > 0.05) H.poly([[x - r * 1.2, y - r * 1.3], [x + r * 1.2, y - r * 1.3], [x + r * 1.12, y - r * (0.94 - lid * 1.3)], [x, y - r * (1.06 - lid * 1.5)], [x - r * 1.12, y - r * (0.94 - lid * 1.3)]], IRON, { cast: false, ol: 'soft' }, 3);
};
// 首: 根もと → 頭。わの ような 節が ならぶ
const neckOf = (K, P, R) => { const id = K.tube(P, R, IRON, { root: true }), n = P.length - 1; void id; for (let i = 0; i < n * 3 - 1; i++) { const u = (i + 1) / 3, k = Math.min(n - 1, Math.floor(u)), v = u - k, x = P[k][0] + (P[k + 1][0] - P[k][0]) * v, y = P[k][1] + (P[k + 1][1] - P[k][1]) * v, r = (R[Math.min(R.length - 1, k)] + (R[Math.min(R.length - 1, k + 1)] - R[Math.min(R.length - 1, k)]) * v) * 0.94, a = Math.atan2(P[k + 1][1] - P[k][1], P[k + 1][0] - P[k][0]) + 1.57, c = Math.cos(a) * r, s = Math.sin(a) * r; K.crease([[x - c, y - s], [x + Math.cos(a - 1.57) * -2.4, y + Math.sin(a - 1.57) * -2.4], [x + c, y + s]], 1.5, -0.34, [id]); } return id; };
const wing = (K, x, y, a, k, m, up) => { const W = K.sub(x, y, a, k); W.poly([[0, 6], [-6, -8], [6, -26 - up * 14], [30, -38 - up * 26], [62, -34 - up * 30], [56, -22 - up * 18], [64, -10 - up * 12], [50, -6], [50, 8], [32, 4], [22, 12]], m, { cast: false }, 3); for (const l of [[[2, -2], [24, -24 - up * 16], [56, -32 - up * 27]], [[6, 1], [30, -12 - up * 9], [58, -12 - up * 12]], [[10, 5], [30, -2], [46, 4]]]) W.ink(l, 3, '#4c6a78'); W.ball(0, 0, 8, 8, JOINT, { cast: false }); bolts(W, [[0, 0]], 2.2); return W; };
const badge = (K, x, y, r) => { K.ball(x, y, r * 1.14, r * 1.14, RIM, { cast: false }); K.ball(x, y, r, r, DISC, { cast: false, ol: 'soft' }); K.dot(x, y, r * 0.46, r * 0.64, '#6a4c34'); K.dot(x, y, r * 0.2, r * 0.38, '#f6dca4'); };
const headOf = (K, S, x, y, rot, { oh = 0, soft = 0 } = {}) => {
  const H = K.sub(x, y, rot, 1.06), op = Math.max(S.open, oh * 0.8);
  // 耳の ような 板・後ろ頭の こけ
  for (const [ex, ey, a, m] of [[17, -14, 0.9, FAR], [24, -6, 1.24, IRON]]) { const e = H.sub(ex, ey, a + S.ear * 0.08 + (soft ? 0.3 : 0) - oh * 0.4); e.poly([[-6, 4], [-7, -12], [0, -26], [7, -12], [6, 4]], m, {}, 3); e.ink([[0, -2], [0, -18]], 3, '#4c6a78'); }
  if (op > 0.15) { H.poly([[-34, 7], [-20, 8], [2, 10], [4, 16 + op * 5], [-14, 20 + op * 9], [-30, 15 + op * 8]], MAW); H.ball(-15, 16 + op * 6, 9, 3.6, TON, { ol: 'none', clip: H.cv.cur, cast: false }); H.poly([[-33, 13 + op * 8], [-14, 17 + op * 9], [6, 14 + op * 4], [8, 18 + op * 5], [-12, 25 + op * 9], [-30, 20 + op * 8]], BELLY, { cast: false }, 4); }
  const hd = H.poly([[-42, 4], [-43, -5], [-36, -12], [-22, -14], [-12, -24], [4, -28], [20, -22], [27, -8], [25, 8], [12, 15], [-10, 13], [-32, 12]], IRON, { sph: [-8, -8, 40, 28] }, 5);
  H.poly([[-46, 6], [-30, 6], [-8, 8], [16, 7], [28, 0], [30, 24], [-46, 24]], BELLY, { ol: 'none', clip: hd, cast: false }, 3);
  if (op <= 0.15) H.ink(soft ? [[-37, 5], [-26, 10], [-12, 9], [-4, 4]] : [[-38, 6], [-26, 8.4], [-12, 7.6], [-5, 4.6]], 5, LINE); else H.ink([[-38, 8], [-20, 11], [0, 11]], 4, LINE);
  for (const [a, b] of [[-37, -5], [-31, -7.4]]) H.dot(a, b, 1.8, 1.3, LINE);
  H.crease([[-20, -14], [-17, -4], [-20, 7]], 1.5, -0.32, [hd]); H.crease([[16, -23], [12, -8], [15, 8]], 1.5, -0.32, [hd]); H.ink([[-10, -20], [2, -24.6]], 6, '#ffffff', 0); bolts(H, [[19, -10], [20, -1], [-25, -9]]);
  H.glow(-14, 4, 8, 5, '#ff9a90', soft ? 0.8 : 0.5); H.glow(11, 6, 8, 5, '#ff9a90', soft ? 0.8 : 0.5);
  lamp(H, S, 0, -7, oh ? 10.8 : 9.6, { lid: soft ? 1 : S.hurt || oh ? 0 : 0.07, wide: oh || S.hurt ? 1 : 0 }); lamp(H, S, -20, -8.6, oh ? 7.8 : 6.8, { lid: soft ? 1 : S.hurt || oh ? 0 : 0.07, wide: oh || S.hurt ? 1 : 0 });
  mossy(H, [[-2, -28, 9, 4.6], [9, -26, 8, 5.4], [18, -20, 6, 4.6]]); flower(H, 5, -32, 3); if (soft) flower(H, 15, -26, 2.4);
  return H;
};

const zeroban = (v = '') => (cv, S) => {
  const oh = v === 'oh' ? 1 : 0, soft = v === 'calm' ? 1 : 0, dn = S.down || 0, K = stand(cv, S, { go: 8, rot: 0.25, fall: 0 }).sub(4, 0, 0, 0.96), br = S.breath, w = S.sway, low = soft || dn ? 1 : 0, y = br * 1.3 + (low ? 17 : 0) + S.wind * 3, up = S.wind * 0.9 + S.hit * 0.5 + oh * 0.7;
  // しっぽ（右から まるく。先に 小さな 明かり）
  K.tube([[44, -30 + y * 0.6], [68, -18], [90, -20], [98, -38 + w * 2], [90, -52 + w * 3]], [17, 12.6, 9.4, 6.6, 4], IRON, { root: true }); for (const [x, yy] of [[70, -18], [84, -18], [95, -30]]) K.ink([[x - 3, yy - 8], [x + 1, yy], [x + 1, yy + 7]], 3, '#4c6a78');
  K.glow(89, -56 + w * 3, 13, 13, '#fff0b8', 0.7); K.ball(89, -56 + w * 3, 6, 6, DISC, { cast: false }); mossy(K, [[66, -29, 9, 4.6], [80, -29, 6, 3.6]]);
  // 向こうの 羽・向こうの 足
  wing(K, 8, -86 + y, -0.32 - up * 0.3 + w * 0.02, 0.86, FAR, low ? -0.3 : 0.4 + up);
  if (!low) { legOf(K, [-22, -36], [-31 - S.hit * 4, -5], [20, 18], [12, 9.4, 9], 0.7, FAR); K.poly([[-46, 0], [-45, -9], [-33, -13], [-21, -9], [-20, 0]], FAR, { cast: false }, 3); legOf(K, [30, -34], [28, -5], [20, 18], [13, 10, 9], -0.7, FAR); K.poly([[14, 0], [15, -9], [27, -13], [39, -9], [40, 0]], FAR, { cast: false }, 3); }
  // 首の 根もと → 体
  const hx = (soft ? -56 : dn ? -58 : oh ? -34 : -50) - S.hit * 20 + S.wind * 14 + S.hurt * 6 + w * 2, hy = (soft ? -58 : dn ? -28 : oh ? -146 : -126) + br * 2 + S.hit * 34 + S.wind * -4 + S.hurt * 6;
  const bd = K.poly([[-42, -34 + y], [-38, -62 + y], [-18, -84 + y], [14, -90 + y], [42, -78 + y], [57, -52 + y], [54, -26 + y], [34, -13 + y * 0.6], [-4, -10 + y * 0.5], [-32, -17 + y]], IRON, { sph: [-4, -56 + y, 66, 58] }, 5);
  K.poly([[-46, -44 + y], [-30, -36 + y], [-4, -31 + y], [30, -30 + y], [58, -36 + y], [58, 6], [-46, 6]], BELLY, { ol: 'none', clip: bd, cast: false }, 4); for (const x of [-14, 8, 30]) K.crease([[x - 2, -32 + y], [x + 2, -22 + y], [x, -10 + y]], 1.5, -0.24, [bd]);
  K.crease([[-6, -90 + y], [-14, -64 + y], [-8, -34 + y]], 1.7, -0.32, [bd]); K.crease([[33, -86 + y], [40, -58 + y], [34, -30 + y]], 1.7, -0.32, [bd]); K.ink([[-22, -74 + y], [-6, -82 + y]], 7, '#ffffff', 0); bolts(K, [[1, -76 + y], [-1, -46 + y], [27, -74 + y], [30, -44 + y], [46, -60 + y]], 2);
  // こけ（せなか）
  mossy(K, [[2, -90 + y, 12, 5.4], [18, -91 + y, 13, 7], [34, -85 + y, 12, 6.4], [46, -74 + y, 9, 6]]); mossy(K, [[24, -80 + y, 7, 8], [39, -72 + y, 6, 8], [8, -84 + y, 6, 6]], bd); flower(K, 14, -97 + y, 3.6); flower(K, 36, -91 + y, 3);
  // 手前の 羽
  const W = wing(K, 21, -72 + y, 0.02 - up * 0.3 - w * 0.02, 0.92, IRON, low ? -0.34 : 0.2 + up); mossy(W, [[26, -30 - (low ? -7 : 0) - up * 20, 9, 4.4]]);
  // 手前の 足（丸い 板の ひざ）
  for (const [x, a] of low ? [[-24, 0], [38, 1]] : [[-12, 0], [44, 1]]) { const lift = !low && a === 0 ? S.wind * 10 : 0; if (low) { K.ball(x + (a ? 2 : 0), -14, 17, 14, IRON); K.poly([[x - 30, 0], [x - 28, -8], [x - 14, -11], [x + 2, -8], [x + 4, 0]], IRON, { cast: false }, 3); } else { legOf(K, [x, -38 + y], [x - 2 - lift * 0.4, -6 - lift], [19, 18], [14.6, 11, 10.4], a ? -0.7 : 0.7, IRON); K.ball(x + (a ? 5 : -5), -25 - lift * 0.5, 8.4, 8, RIM, { cast: false }); bolts(K, [[x + (a ? 5 : -5), -25 - lift * 0.5]], 2.2); K.poly([[x - 18, -lift], [x - 17, -9 - lift], [x - 3, -14 - lift], [x + 11, -9 - lift], [x + 12, -lift]], IRON, { cast: false }, 3); } for (const q of [-14, -6, 2]) K.ball(x + q - (low ? 12 : 0), -2.6 - lift, 3.6, 3, BELLY, { cast: false }); }
  mossy(K, low ? [[42, -26, 8, 4]] : [[46, -36 + y, 8, 4.4]]);
  // 首・頭
  const N = [[-24, -62 + y], low ? [-50, -74 + y] : [-40, -84 + y], low ? [-62, hy + 6 - 10] : [(hx - 22) * 0.62 + 2, (hy - 84) * 0.5], [hx + 12, hy + 6]];
  if (low) neckOf(K, [[-22, -58 + y], [-34, -76 + y], [-46, -70 + y], [hx + 14, hy + 4]], [19, 16, 14, 12.6]); else neckOf(K, [N[0], N[1], [hx + 8, hy + 34], [hx + 13, hy + 6]], [19, 15.4, 12.8, 12]);
  if (!low) mossy(K, [[-28, -84 + y, 7, 5]]);
  badge(K, -28, -47 + y, 13); K.glow(-28, -47 + y, 19, 19, '#fff0c0', 0.4);
  headOf(K, S, hx, hy, (soft ? 0.1 : dn ? 0.06 : oh ? 0.14 : 0) + S.hit * -0.16 + S.wind * 0.1 + w * 0.02, { oh, soft });
};
// ひらひらする 番号札（ふだん 2まい・びっくり 4まい・~calm は 花びら）
const cards = (n) => (g, S) => { const T = S.idle ? S.t : 0.3; for (let i = 0; i < n; i++) { const a = (T + i / n) * TAU, x = [-92, 74, -84, 60][i] + Math.sin(a) * 5, y = [-62, -128, -20, -146][i] + Math.cos(a) * 4, r = Math.sin(a) * 0.3, c = Math.cos(r), s = Math.sin(r), q = ([u, v]) => [x + u * c - v * s, y + u * s + v * c], L = [[-6, -8], [6, -8], [6, 8], [-6, 8], [-6, -8]].map(q); for (let k = -5; k <= 5; k += 1) g.line([q([k, -7]), q([k, 7])], '#fffaf0', 1, 6); g.line(L, '#5c6478', 1, 3); g.line([q([-3, -2]), q([3, -2])], '#5870a8', 1, 3); g.line([q([-3, 2]), q([3, 2])], '#5870a8', 1, 3); } };
const petals = (g, S) => { const T = S.idle ? S.t : 0.3; for (let i = 0; i < 8; i++) { const q = (T + i * 0.37) % 1, x = -90 + i * 26 + Math.sin(q * 6 + i) * 7; g.ell(x, -148 + q * 130, 2.6, 1.8, i % 2 ? '#ffffff' : '#ffe8b0', Math.min(1, q * 5, (1 - q) * 4)); } };
const box = { size: [112, 88], u: 2, pad: [8, 6], kind: 'swing' };
export const C17D_BOSS = { c17d_zeroban: { ...box, paint: zeroban(), over: cards(2) }, 'c17d_zeroban~oh': { ...box, paint: zeroban('oh'), over: cards(4) }, 'c17d_zeroban~calm': { ...box, paint: zeroban('calm'), over: petals } };
