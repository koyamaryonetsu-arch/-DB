// 第5部 第3章 第2幕の ボス（第159回）: 庭の 木に 見える 数え係「カゾエール」。葉っぱに 見えたのは、全部 うで。数が 合わないと ねむれない、まじめな 記録係
//   目の 下が 黒い（ねぶそく）。左の 手に 数の 帳面、右の 手に えんぴつ
//   ~count（指を 立てて 数える。目が きりっと）・~dizzy（数が わからなく なって 目が 回る＝大チャンス）・~calm（やっと ねむる）
import { C15M, stand } from './c15d-kit.js';

const { MAW, so } = C15M, LINE = '#2c2430', TAU = Math.PI * 2;
const TRUNK = so(['#7c5a4c', '#a07a60', '#c4a07c', '#e2c8a0', '#f8e8c8', '#ffffff'], '#3c2830'), FACE = so(['#b89c80', '#d8c0a0', '#f0dfc0', '#fff4dc', '#fffcf0', '#ffffff'], '#5a4034');
const G1 = so(['#3c8450', '#58a45c', '#7cc870', '#a8e48c', '#d8f8b4', '#f8ffe4'], '#1e4c3c'), G2 = so(['#2e6c4c', '#448c58', '#62ac68', '#8ccc80', '#bce8a4', '#ecfcd4'], '#183c34'), G3 = so(['#7c9c3c', '#a0c04c', '#c4dc68', '#e0f090', '#f4fcc0', '#ffffff'], '#3c4c20');
const PAPER = so(['#c8b898', '#e4d8bc', '#f8f0dc', '#fffcf0', '#ffffff', '#ffffff'], '#5a4a40'), COVER = so(['#a85048', '#c86c5c', '#e8907c', '#fcb8a4', '#ffdcd0', '#ffffff'], '#582830'), GOLD = so(['#c08830', '#e0ac44', '#f8d064', '#ffe898', '#fff8d0', '#ffffff'], '#603c18');
// 葉っぱの 手（4本の 指）。a … 指の むき。mode 0 ひらく・1 一本 立てる・2 だらり・3 にぎる
const hand = (K, x, y, a, m, k = 1, mode = 0, b = 0) => { const Q = K.sub(x, y, a, k), F = mode === 1 ? [[0, 1, 1.3]] : mode === 3 ? [] : [[-0.62, 0.92, 1], [-0.2, 1.12, 1.06], [0.22, 1.08, 1.06], [0.66, 0.86, 1]]; for (const [u, l, r] of F) { const s = Math.sin(u), c = Math.cos(u), L = 17 * l, W = 5.4 * r; Q.poly([[s * 2 - c * 2.6, -c * 2 - s * 2.6], [s * L * 0.55 - c * W, -c * L * 0.55 - s * W], [s * L * 1.16, -c * L * 1.16], [s * L * 0.55 + c * W, -c * L * 0.55 + s * W], [s * 2 + c * 2.6, -c * 2 + s * 2.6]], m, { cast: false, bias: b }); Q.ink([[s * 4, -c * 4], [s * L * 0.92, -c * L * 0.92]], 3, '#2e6c4c'); } if (mode === 1 || mode === 3) for (const u of [-5, 0, 5]) Q.ball(u, -5 + Math.abs(u) * 0.2, 3.6, 4.4, m, { cast: false, bias: b }); Q.poly([[-7, -1], [-13, -6], [-13.4, -11], [-8, -9], [-3, -5]], m, { cast: false, bias: b }); Q.ball(0, 0, 5.4, 5.6, m, { cast: false, bias: b }); };
const limb = (K, P, r, m, a, k, mode, b = 0) => { K.tube(P, r, TRUNK, { cast: false, bias: b }); const e = P[P.length - 1]; hand(K, e[0], e[1], a, m, k, mode, b); };
const swirl = (K, x, y, r) => { const P = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU * 2.1, q = r * (0.08 + i / 26 * 0.86); P.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } K.ink(P, 4, '#4c5c8c', 0); };

const kazo = (v = '') => (cv, S) => {
  const cnt = v === 'count', dz = v === 'dizzy', calm = v === 'calm', dn = S.down || 0, low = calm || dn ? 1 : 0, K = stand(cv, S, { go: 9, rot: 0.3, fall: 0 }), br = S.breath, w = S.sway, T = S.idle ? S.t * TAU : 0.4, y = br * 1.2 + S.wind * 3 + low * 14, tilt = w * 0.014 - S.hit * 0.1 + S.wind * 0.07 + (dz ? Math.sin(T) * 0.05 : 0) + dn * -0.05, B = K.sub(0, 0, tilt);
  const droop = dz ? 0.7 : low ? 1 : 0, sw = (i, q = 1) => Math.sin(T + i * 1.7) * 2.6 * q;
  // 上の うで（こずえに 見える）: うしろ 6本 → 手前 5本。[肩x,肩y, 先x,先y, 色, 大きさ]
  const top = -118 + y;
  const A = [[14, 22, 76, -8, G2, 1.2], [-14, 22, -76, -6, G2, 1.2], [12, 10, 62, -36, G2, 1.26], [-12, 10, -60, -36, G2, 1.26], [6, 4, 28, -56, G2, 1.3], [-6, 4, -26, -56, G2, 1.3], [0, 4, 1, -62, G1, 1.3], [10, 10, 46, -46, G1, 1.16], [-10, 10, -44, -46, G1, 1.16], [15, 24, 66, 12, G3, 1.04], [-15, 24, -64, 14, G3, 1.04]];
  A.forEach(([sx, sy, ex, ey, m, k], i) => { const out = Math.abs(ex) / 76, d = Math.sign(ex) || 1, x = ex * (1 + droop * 0.12) + sw(i), yy = top + ey + 4 + sw(i + 2, 0.7) + droop * (34 + out * 26) * (i === 6 ? 0.5 : 1) - S.wind * 5 - (cnt ? 3 : 0) + S.hit * 8, a = Math.atan2(ex, 62 - ey * 0.4) * 1.05 + droop * d * 1.1 + sw(i, 0.02), md = cnt && (i % 3 === 0 || i === 7) ? 1 : 0; limb(B, [[sx, top + sy], [(sx + x) / 2 + d * 5, (top + sy + yy) / 2 - 3 - droop * 14], [x, yy]], [6.4, 5, 4.2], m, a, k * 1.2, md, i < 6 ? -0.08 : 0); });
  // 根もと ＝ 5本の 足（木の 根に 見える）
  for (const [x, ex, b] of [[14, 48, -0.1], [-14, -48, -0.1], [2, 6, -0.06], [10, 30, 0], [-10, -29, 0]]) { K.tube([[x, -38 + y * 0.4], [(x + ex) / 2 + Math.sign(ex) * 3, -19], [ex, -5]], [10, 7.6, 6], TRUNK, { root: true, bias: b }); K.poly([[ex - 11, 0], [ex - 9, -6.4], [ex, -9.4], [ex + 9, -6.4], [ex + 11, 0]], TRUNK, { cast: false, bias: b }, 3); }
  // みき ＝ 体
  const bd = B.poly([[-21, -26 + y * 0.4], [-19, -54 + y], [-24, -84 + y], [-22, -108 + y], [-10, -118 + y], [10, -118 + y], [22, -108 + y], [25, -84 + y], [20, -54 + y], [22, -26 + y * 0.4], [0, -21 + y * 0.4]], TRUNK, { sph: [-4, -76 + y, 34, 64] }, 5);
  for (const l of [[[13, -114], [16, -88], [12, -58], [15, -32]], [[-13, -56], [-12, -42], [-15, -30]], [[2, -54], [4, -42], [1, -28]]]) B.crease(l.map(([a, b]) => [a, b + y * (b < -50 ? 1 : 0.6)]), 1.4, -0.3, [bd]);
  // 顔の いた（まるい まど）
  const fy = -87 + y, fx = -4, fc = B.ball(fx, fy, 23, 21.6, FACE, { ol: 'soft', cast: false });
  for (const d of [-1, 1]) { const x = fx + d * 10.2, e = 7.6; B.dot(x, fy + 4.4, 7.8, 5.4, '#b89cb4'); B.dot(x, fy + 4.8, 6.6, 4.4, '#86708e'); // 目の 下の くま
    B.ball(x, fy - 2, e + 1, e + 1, PAPER, { cast: false, ol: 'soft' });
    if (dz) swirl(B, x, fy - 2, e); else if (S.shut || low) { B.ball(x, fy - 2, e + 0.6, e + 0.6, FACE, { cast: false, ol: 'soft', bias: -0.04 }); B.ink([[x - e * 0.9, fy - 1.6], [x, fy + 2.6], [x + e * 0.9, fy - 1.6]], 6, LINE); }
    else { const lk = cnt ? -2 : -1; B.dot(x + lk, fy - 1.4, 4.4, 4.8, '#4a7c5c'); B.dot(x + lk, fy - 1.2, 2.8, 3.2, LINE); B.dot(x + lk - 1.6, fy - 3.4, 1.5, 1.6, '#ffffff'); const h = cnt || S.hurt ? 0.1 : 0.42; if (!S.hurt) B.poly([[x - e * 1.24, fy - 2 - e * 1.3], [x + e * 1.24, fy - 2 - e * 1.3], [x + e * 1.2, fy - 2 - e * (0.9 - h * 1.2)], [x, fy - 2 - e * (1 - h * 1.5)], [x - e * 1.2, fy - 2 - e * (0.9 - h * 1.2)]], FACE, { cast: false, ol: 'soft', bias: -0.08 }, 2); }
    B.ink(dz || low ? [[x - d * 5, fy - 14.6], [x + d * 5, fy - 12.4]] : cnt ? [[x - d * 5, fy - 12], [x + d * 5, fy - 14.4]] : [[x - d * 5, fy - 14], [x, fy - 14.6], [x + d * 5, fy - 13]], 5, '#6c4c44'); B.glow(x + d * 4, fy + 10, 5, 3.4, '#ff9488', calm ? 0.8 : 0.4); }
  void fc; const op = Math.max(S.open, cnt ? 0.5 : 0); if (dz) B.ink([[fx - 6, fy + 12], [fx - 3, fy + 10], [fx, fy + 12.4], [fx + 3, fy + 10], [fx + 6, fy + 12]], 4, LINE); else if (S.hurt || op > 0.2) B.ball(fx, fy + 12, 3.6, 2.4 + op * 2.4, MAW, { cast: false }); else B.ink(low ? [[fx - 5, fy + 10.4], [fx, fy + 13.4], [fx + 5, fy + 10.4]] : [[fx - 4, fy + 12], [fx, fy + 12.8], [fx + 4, fy + 11.6]], 5, LINE);
  // 小さな 芽（頭の てっぺん）・むねの 札
  for (const d of [-1, 1]) B.poly([[0, -116 + y], [d * 5, -127 + y], [d * 13, -128 + y], [d * 8, -119 + y]], G3, { cast: false });
  // 右の 手に えんぴつ・左の 手に 帳面
  const pn = calm ? [30, -40] : dz ? [44, -30] : [42 + sw(3, 0.6), -58 + sw(4, 0.6) - (cnt ? 10 : 0)]; { const Q = B.sub(pn[0], pn[1] + y, dz ? 2.3 : calm ? 1.9 : -0.5); Q.poly([[-3.4, 14], [-3.4, -14], [0, -22], [3.4, -14], [3.4, 14]], GOLD, { cast: false }, 0); Q.poly([[-3.4, 14], [3.4, 14], [3.4, 19], [-3.4, 19]], COVER, { cast: false }, 1); Q.dot(0, -20, 1.3, 2, LINE); } limb(B, [[17, -62 + y], [32, -46 + y], [pn[0], pn[1] + y]], [5.6, 4.8, 4.2], G1, calm ? 1.7 : dz ? 2.4 : 0.9, 0.8, 3);
  const nb = calm ? [-20, -38] : [-44 - S.hit * 8, -52 + sw(5, 0.5) + (dz ? 12 : 0)], N = B.sub(nb[0], nb[1] + y, calm ? 0.1 : dz ? -0.6 : -0.16); N.poly([[-19, -15], [19, -15], [19, 15], [-19, 15]], COVER, {}, 0); N.poly([[-16.4, -12.6], [0, -11.4], [16.4, -12.6], [16.4, 12], [0, 13], [-16.4, 12]], PAPER, { cast: false, ol: 'soft' }, 0); N.ink([[0, -11.4], [0, 13]], 3, '#a89478'); for (const [a, b] of [[-14, -3], [3, 14]]) for (const q of [-7.6, -3, 1.6, 6.2]) N.ink([[a, q], [b, q]], 3, '#8c9cc0', 0);
  limb(B, [[-17, -62 + y], [-30, -40 + y], [nb[0] + 6, nb[1] + 15 + y]], [5.6, 4.8, 4.2], G1, -0.3, 0.8, 3);
};
// 数の しるし（ふわっと のぼる。文字は つかわない: たての 線 5本で 1まとまり）
const tally = (n) => (g, S) => { const T = S.idle ? S.t : 0.3; for (let i = 0; i < n; i++) { const q = (T + i / n) % 1, x = [-88, 88, -64, 70][i % 4] + Math.sin(q * 5 + i) * 3, y = -92 - q * 46, a = Math.min(1, q * 5, (1 - q) * 4); for (let j = 0; j <= i % 4; j++) g.line([[x - 6 + j * 4, y - 6], [x - 6 + j * 4, y + 6]], '#fff6d0', a, 4); if (i % 4 === 3) g.line([[x - 9, y + 4], [x + 9, y - 4]], '#fff6d0', a, 4); } };
const zzz = (g, S) => { const T = S.idle ? S.t : 0.3; for (let i = 0; i < 3; i++) { const q = (T + i / 3) % 1, x = -32 - q * 22, y = -112 - q * 48, r = 4 + q * 5, a = Math.min(1, q * 5, (1 - q) * 4); g.line([[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]], '#ffffff', a, 5); } };
const stars = (g, S) => { const T = S.idle ? S.t * TAU : 0.4; for (let i = 0; i < 5; i++) { const a = T + i * TAU / 5, x = Math.cos(a) * 34, y = -122 + Math.sin(a) * 9; g.line([[x - 4, y], [x + 4, y]], '#ffe070', 1, 5); g.line([[x, y - 4], [x, y + 4]], '#ffe070', 1, 5); } };
const box = { size: [108, 100], u: 2, pad: [8, 6], kind: 'swing' };
export const C17B_BOSS = { c17b_kazoeru: { ...box, paint: kazo() }, 'c17b_kazoeru~count': { ...box, paint: kazo('count'), over: tally(4) }, 'c17b_kazoeru~dizzy': { ...box, paint: kazo('dizzy'), over: stars }, 'c17b_kazoeru~calm': { ...box, paint: kazo('calm'), over: zzz } };
