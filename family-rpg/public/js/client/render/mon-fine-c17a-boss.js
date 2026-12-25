// 第5部 第3章 第1幕の ボス（第159回）: 丸くて ぴかぴかの そうじ係「ピカピカン」。きれい好きで、まじめで、ていねい
//   まん丸の 体（空と 雲が うつる）・ブラシ 十本・鼻の 頭に よごれが 一つ（自分では 気づいて いない）
//   ~foam（泡だらけで ごしごし。はりきって いる）・~shine（自分の よごれに 気づいて、みがくのに 忙しい＝大チャンス）・~clean（よごれが とれて、ぺこりと おじぎ）
import { C15M, stand } from './c15d-kit.js';

const { MAW, TON, so } = C15M, LINE = '#22304a', TAU = Math.PI * 2;
const SIL = so(['#5a86ac', '#7eaccc', '#a8d0e4', '#d0ecf6', '#f0fcff', '#ffffff'], '#2a4464'), NAVY = so(['#2c4a80', '#3c66a4', '#5488c8', '#80b0e4', '#b8daf8', '#f0faff'], '#1c2c50'), GOLD = so(['#b8802c', '#dca43c', '#f8cc58', '#ffe88c', '#fff8c8', '#ffffff'], '#603c14');
const WOOD = so(['#a8683c', '#cc8c50', '#eab474', '#fcd8a0', '#fff0cc', '#ffffff'], '#5c3420'), HOSE = so(['#6c7c98', '#8c9cb4', '#b0c0d0', '#d4e0e8', '#f0f6fa', '#ffffff'], '#34405a'), GLOVE = so(['#c4ccdc', '#e0e6f0', '#f8faff', '#ffffff', '#ffffff', '#ffffff'], '#4a5878');
const BR = [so(['#d86a8c', '#f08cac', '#ffb4c8', '#ffd8e2', '#fff2f6', '#ffffff'], '#7c2c4c'), so(['#3ca48c', '#58c4a4', '#88e0c0', '#bcf4dc', '#e8fff4', '#ffffff'], '#1c5c50'), so(['#d8982c', '#f4bc48', '#ffdc78', '#fff0b0', '#fffce0', '#ffffff'], '#74481c')];
const MOSS = so(['#4c8c50', '#68ac5c', '#8ccc70', '#b4e48c', '#dcf8b8', '#ffffff'], '#28503c'), MOSS2 = so(['#5c9c54', '#80bc64', '#a8dc80', '#ccf0a0', '#ecfcc8', '#ffffff'], '#28503c');
const BUB = so(['#a8c4ec', '#c8dff8', '#e4f2ff', '#f8fdff', '#ffffff', '#ffffff'], '#6c8cc0');
const star = (K, x, y, r, c = '#ffffff') => K.poly([[x, y - r], [x + r * 0.2, y - r * 0.2], [x + r, y], [x + r * 0.2, y + r * 0.2], [x, y + r], [x - r * 0.2, y + r * 0.2], [x - r, y], [x - r * 0.2, y - r * 0.2]], GOLD, { cast: false, ol: 'soft', bias: c ? 0.5 : 0 }, 0);
const foam = (K, l) => { for (const [x, y, r] of l) { K.ball(x, y, r, r * 0.96, BUB, { cast: false }); K.dot(x - r * 0.34, y - r * 0.38, r * 0.24, r * 0.2, '#ffffff'); } };
// ブラシ: 柄 → 台 → 毛。a … 毛の むく 角度（0 = 上）
const brush = (K, x, y, a, c, k = 1, wet = 0) => { const Q = K.sub(x, y, a, k); Q.tube([[0, 13], [0, 0]], [3, 2.8], WOOD, { cast: false }); for (let i = -3; i <= 3; i++) Q.lock([i * 3.1, -3], [i * 3.5, -9], [i * 4, -14.6 + Math.abs(i) * 0.5], 2.5, BR[c], { cast: false, ol: 'soft' }); Q.poly([[-11.6, -0.4], [-11, -5.6], [11, -5.6], [11.6, -0.4], [8, 2.6], [-8, 2.6]], WOOD, { cast: false }, 3); if (wet) foam(Q, [[-7, -14, 4.4], [1, -16, 5.4], [8, -13.4, 4]]); Q.ball(0, 9, 5.2, 4.8, GLOVE, { cast: false }); };
const arm = (K, p, q, b, c, a, k, m = 0, wet = 0) => { K.tube([p, [(p[0] + q[0]) / 2 + b[0], (p[1] + q[1]) / 2 + b[1]], q], [4.4, 4, 3.6], HOSE, { cast: false, bias: m }); brush(K, q[0] + Math.sin(a) * 9, q[1] - Math.cos(a) * 9, a, c, k, wet); };

const pika = (v = '') => (cv, S) => {
  const foamy = v === 'foam', shine = v === 'shine', nap = v === 'sleep', clean = v === 'clean' || nap, dn = S.down || 0, bow = v === 'clean' ? 1 : 0, K = stand(cv, S, { go: 6, rot: 0.3, fall: 0, k: 0.95 }), br = S.breath, w = S.sway, T = S.idle ? S.t * TAU : 0.4;
  const cy = -60 - br * 1.2 + dn * 9 + bow * 6 + S.wind * 2, B = K.sub(-2, cy, (bow ? -0.22 : 0) + (shine ? 0.05 : 0) + w * 0.02 - S.hit * 0.14 + S.wind * 0.1 + dn * -0.12), R = 42;
  // 足（小さな 車りん 2つ）
  for (const [x, b] of [[17, -0.12], [-19, 0]]) { K.tube([[x * 0.9, -26], [x, -10]], [6, 5.4], HOSE, { bias: b }); K.ball(x, -8, 12.6, 8.2, NAVY, { bias: b }); K.ball(x, -8, 5, 4, GOLD, { cast: false, bias: b }); }
  // うしろの うで 5本（右）と、左の うしろ 2本
  const sw = (i) => Math.sin(T + i * 1.3) * (foamy ? 5 : 2.6), up = S.wind * 10 + S.hit * 4, lo = (dn || nap ? 26 : 0) + (bow ? 18 : 0);
  const back = [[[30, -28], [62, -62 + lo], [6, -4], 0, 0.62], [[38, -14], [78, -34 + lo], [2, -5], 1, 0.98], [[40, 2], [82, 0 + lo * 0.7], [0, -4], 2, 1.38], [[36, 16], [72, 28 + lo * 0.3], [2, -2], 0, 1.86], [[-22, -34], [-42, -72 + lo], [-7, -3], 2, -0.46]];
  back.forEach(([p, q, b, c, a], i) => arm(B, p, [q[0] + sw(i) * 0.5, q[1] + sw(i) - (i < 2 ? up : 0)], b, c, a + sw(i) * 0.02 + (bow || dn || nap ? 0.4 * Math.sign(a) : 0), 1, -0.06, foamy));
  // 頭の 上の ねじまわしの ような つまみ
  B.tube([[0, -40], [0, -50]], [4.6, 4], NAVY, { cast: false }); B.ball(0, -54, 7.6, 6.6, GOLD); 
  // 丸い 体
  const id = B.ball(0, 0, R + 1, R, SIL, { bulge: 1 });
  // うつりこみ: 空と 丘（ぴかぴかの しるし）
  B.poly([[-46, 17], [-26, 12], [-8, 19], [14, 12], [46, 18], [46, 48], [-46, 48]], NAVY, { ol: 'none', clip: id, cast: false, bias: 0.12 }, 4); B.ink([[-37, 15.4], [-25, 12.8], [-8, 19], [14, 12.6], [37, 16.6]], 5, '#ffffff', 0);
  B.ball(0, 28, 7, 7, GOLD, { cast: false }); B.poly([[0, 23], [3.4, 28.6], [0, 32], [-3.4, 28.6]], NAVY, { cast: false, ol: 'none', bias: 0.2 }, 3); // 水の しずくの ボタン
  B.poly([[-31, -14], [-28, -24], [-18, -33], [-12, -34], [-20, -25], [-25, -12]], GLOVE, { ol: 'none', clip: id, cast: false }, 5); B.dot(-28.6, -7, 2.4, 3, '#ffffff'); B.poly([[24, -28], [31, -20], [35, -8], [31, -12], [25, -22]], GLOVE, { ol: 'none', clip: id, cast: false }, 5);
  // 顔（左むき ぎみ）
  const fx = -8, eyeR = 8.4;
  for (const d of [-1, 1]) { const x = fx + d * 13.4, y = -8, q = eyeR * (d < 0 ? 0.92 : 1);
    if (S.shut || clean || dn) B.ink(bow && !S.shut ? [[x - q * 0.8, y + 2], [x, y - 3], [x + q * 0.8, y + 2]] : [[x - q * 0.8, y - 1], [x, y + 3.4], [x + q * 0.8, y - 1]], 6, LINE);
    else { B.dot(x, y, q, q * 1.16, LINE); B.dot(x + (shine ? 1.4 : -0.6), y + (shine ? 2.4 : 1), q * 0.78, q * 0.9, '#3a78c4'); B.dot(x + (shine ? 1.4 : -0.6), y + (shine ? 3.4 : 2.4), q * 0.6, q * 0.62, '#7cc4f8'); B.dot(x - q * 0.3, y - q * 0.46, q * 0.38, q * 0.42, '#ffffff'); B.dot(x + q * 0.34, y + q * 0.42, q * 0.18, q * 0.2, '#ffffff'); star(B, x + q * 0.1, y - q * 0.02, foamy ? q * 0.5 : 0.01); }
    B.ink(shine || S.hurt ? [[x - d * 5, y - 15.4], [x + d * 5, y - 12.4]] : [[x - d * 5, y - 13], [x + d * 1, y - 15], [x + d * 6, y - 13]], 5, '#4c78a4'); B.glow(x + d * 5, y + 13, 8, 5, '#ff8c98', 0.75); }
  const op = Math.max(S.open, foamy ? 0.6 : 0); if (shine || S.hurt) { B.ball(fx, 10, 3.6, 4.2, MAW, { cast: false }); } else if (op > 0.2) { B.poly([[fx - 9, 6], [fx, 7.4], [fx + 9, 6], [fx + 6, 12 + op * 4], [fx, 14 + op * 4], [fx - 6, 12 + op * 4]], MAW, { cast: false }); B.ball(fx, 12.6 + op * 3, 4, 2, TON, { ol: 'none', clip: cv.cur, cast: false }); } else B.ink([[fx - 7, 6.4], [fx, 11], [fx + 7, 6.4]], 5, LINE);
  B.ball(fx, 0.6, 3.8, 3, SIL, { cast: false }); if (!clean) { B.ball(fx + 1, -1, 3.4, 2.5, WOOD, { cast: false, ol: 'soft', bias: -0.3 }); B.dot(fx + 3.4, 1.6, 1.3, 1, '#7a5030'); } // 鼻の 頭の よごれ
  if (nap) { // 毛布（まるい 体に ふわり。こけの 緑に 小さな 花）
    const q = B.poly([[-45, 10], [-30, 15], [-8, 12], [14, 16], [34, 11], [46, 8], [48, 30], [44, 50], [22, 48], [0, 51], [-24, 48], [-46, 50], [-49, 30]], MOSS, {}, 5); B.poly([[-50, 6], [-30, 11], [-8, 8], [14, 12], [34, 7], [50, 4], [50, 13], [34, 18], [14, 22], [-8, 18], [-30, 21], [-50, 16]], MOSS2, { ol: 'none', clip: q, cast: false }, 5);
    for (const l of [[[-28, 24], [-32, 36], [-28, 47]], [[6, 24], [3, 36], [6, 48]], [[34, 21], [37, 33], [34, 46]]]) B.crease(l, 1.6, -0.22, [q]); for (const [x, y] of [[-14, 33], [20, 30], [-38, 27], [40, 37]]) { for (let i = 0; i < 5; i++) B.dot(x + Math.cos(i * TAU / 5) * 2.6, y + Math.sin(i * TAU / 5) * 2.6, 1.9, 1.9, '#ffffff'); B.dot(x, y, 1.6, 1.6, '#ffc83c'); }
  }
  // 手前の うで 5本（左 3・前 2）
  const front = shine ? [[[-36, 20], [-27, 17], [-20, 6], 0, 0.75], [[34, 24], [13, 16], [20, 8], 1, -0.75], [[-40, 2], [-74, -10], [0, -5], 2, -1.3], [[-38, -14], [-70, -44], [-3, -5], 1, -0.9], [[24, 32], [48, 40], [2, 3], 2, 2]]
    : nap ? [[[-38, 0], [-58, 26], [-9, -6], 1, -2], [[34, 12], [58, 30], [6, -4], 0, 2]]
    : bow || dn ? [[[-38, -14], [-66, 4], [-8, -8], 1, -2.2], [[-40, 2], [-66, 16], [-6, -4], 0, -2.1], [[-34, 20], [-52, 27], [-4, 2], 2, -1.9], [[30, 26], [48, 26], [2, 6], 1, 2], [[22, 32], [34, 36], [2, 4], 0, 2.2]]
      : [[[-36, -18], [-72, -48 - up], [-4, -6], 1, -0.86], [[-41, 0], [-82 - S.hit * 3, -10], [0, -6], 0, -1.36], [[-36, 18], [-72 - S.hit * 3, 24], [0, 4], 2, -1.8], [[30, 26], [54, 38], [4, 2], 1, 1.98], [[-20, 32], [-46, 40], [-2, 4], 0, -1.96]];
  front.forEach(([p, q, b, c, a], i) => { const g = shine && i < 2 ? Math.sin(T * 2 + i * 2) * 4 : sw(i + 5) * (bow ? 0.3 : 1); arm(B, p, [q[0] + g * 0.6, q[1] + g], b, c, a, 1, 0, foamy || (shine && i < 2)); });
  if (foamy) foam(B, [[-30, 34, 9], [-16, 39, 7.6], [2, 40, 9], [20, 37, 7.4], [33, 30, 8.4], [14, -38, 8], [24, -32, 6.4], [3, -41, 6.4], [-40, 24, 6]]);
  if (shine || bow) for (const [x, y, r, p] of [[-26, -30, 9, 0], [30, -34, 7, 2], [38, 14, 6, 4]]) star(B, x, y, r * (0.7 + 0.3 * Math.sin(T + p)));
};
const bubbles = (n) => (g, S) => { const T = S.idle ? S.t : 0.3; for (let i = 0; i < n; i++) { const q = (T + i * 0.31) % 1, x = -78 + ((i * 53) % 160) + Math.sin(q * 6 + i) * 6, y = -20 - ((i * 37) % 60) - q * 58, r = 3 + (i % 3) * 1.6, a = Math.min(1, q * 5, (1 - q) * 4) * 0.8; g.ell(x, y, r, r, '#e4f4ff', a * 0.5); g.ell(x - r * 0.3, y - r * 0.35, r * 0.34, r * 0.28, '#ffffff', a); } };
const zzz = (g, S) => { const T = S.idle ? S.t : 0.3; for (let i = 0; i < 3; i++) { const q = (T + i / 3) % 1, x = -28 - q * 20, y = -98 - q * 44, r = 4 + q * 4, a = Math.min(1, q * 5, (1 - q) * 4); g.line([[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]], '#ffffff', a, 5); } };
const box = { size: [104, 76], u: 2, pad: [8, 6], kind: 'swing' };
export const C17A_BOSS = { c17a_pikapikan: { ...box, paint: pika(), over: bubbles(4) }, 'c17a_pikapikan~foam': { ...box, paint: pika('foam'), over: bubbles(12) }, 'c17a_pikapikan~shine': { ...box, paint: pika('shine'), over: bubbles(3) }, 'c17a_pikapikan~clean': { ...box, paint: pika('clean') }, 'c17a_pikapikan~sleep': { ...box, paint: pika('sleep'), over: zzz } };
