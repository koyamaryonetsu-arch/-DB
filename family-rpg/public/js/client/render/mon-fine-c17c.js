// 第5部 第3章 第3幕・第4幕の 魔物（第159回）。ボスは mon-fine-c17c-boss.js・mon-fine-c17d-boss.js
//   コヅツミ（赤い リボンの、顔の ある 小包。短い 足）・フダヒラリ（ひらひら 飛ぶ 白い 番号札。小さな 羽。何か 書いて ほしそう。番号の 所は 文字に しない）
import { C15M, stand, E } from './c15d-kit.js';
import { flush } from './mon-fine-c16a.js';

const { MAW, TON, so } = C15M, LINE = '#3a2a30', TAU = Math.PI * 2;
const phase = (S, i = 0) => Math.sin((S.idle ? S.t : 0.1) * TAU + i);
const BOX = so(['#b07444', '#cc9058', '#e8b478', '#fcd8a0', '#fff4d4', '#ffffff'], '#5c3828'), BOXD = so(['#8c5838', '#ac7448', '#cc9460', '#ecb884', '#fcdcb0', '#fff8e4'], '#4c2c24'), RED = so(['#b43048', '#d84c5c', '#f47478', '#ffa09c', '#ffd0c8', '#ffffff'], '#64182c'), PAPER = so(['#a8a8b8', '#ccccd8', '#ececf4', '#ffffff', '#ffffff', '#ffffff'], '#50506c'), SHOE = so(['#5c6c9c', '#7888b8', '#9cacd4', '#c8d4f0', '#f0f8ff', '#ffffff'], '#2c3860');
const mouth = (K, S, x, y, r = 3) => { if (S.open > 0.2) { K.poly([[x - r * 1.3, y - 0.6], [x, y], [x + r * 1.3, y - 0.6], [x + r * 0.8, y + 2.4 + S.open * 2], [x - r * 0.8, y + 2.4 + S.open * 2]], MAW, { cast: false }); K.ball(x, y + 2.6 + S.open, r * 0.7, 1.2, TON, { ol: 'none', clip: K.cv.cur, cast: false }); } else K.ink([[x - r, y], [x, y + 2], [x + r, y]], 3, LINE); };

// ═════ コヅツミ ═════ とことこ。ふたの 上に 大きな リボン。荷札が ゆれる
function parcel(cv, S) {
  const dn = S.down, ph = phase(S), K = stand(cv, S, { go: 11, rot: 0.6 }), w = S.sway, y = -S.breath * 1 + S.wind * 4 - S.hit * 4 + dn * 2, sq = 1 + S.wind * 0.04 + dn * 0.03, L = S.idle ? Math.max(0, ph) * 3 : S.hit * 5, R = S.idle ? Math.max(0, -ph) * 3 : S.hit * 2;
  for (const [x, l, b] of [[13, R, -0.12], [-10, L, 0]]) { K.tube([[x, -13 + y], [x - 0.4, -4 - l]], [3.2, 3], BOXD, { bias: b }); K.poly([[x - 9, -l], [x - 9.4, -4 - l], [x - 5, -7.4 - l], [x + 3, -7 - l], [x + 6, -3.4 - l], [x + 6, -l]], SHOE, { bias: b }, 4); K.ink([[x - 8, -1.8 - l], [x + 5, -1.8 - l]], 3, '#f0f8ff', 0); }
  const B = K.sub(0, -9 + y, w * 0.035 - S.hit * 0.14 + dn * 0.05);
  // うしろの 手
  const hand = (p, q) => { B.tube([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 3], q], [2.8, 2.6, 2.4], BOXD, { cast: false }); B.ball(q[0], q[1], 4.6, 4.2, BOX, { cast: false }); }; hand([25, -15], S.wind ? [36, -28] : [34, -5 + S.flap]);
  // 横・正面・ふた
  const sd = B.poly([[15, 1], [16, -34], [27, -37], [30, -34], [30, -5], [26, -2]], BOXD, {}, 2), id = B.poly([[-26, -1], [-27.4 * sq, -18], [-26, -35], [0, -36], [18, -35], [19.4, -18], [18, 0], [15, 1.6], [-3, 2.4], [-23, 1.6]], BOX, { sph: [-8, -20, 36, 30] }, 4);
  B.poly([[-29, -33], [-28.6, -40], [-18, -44.6], [22, -45.6], [32, -42], [31.6, -35], [20, -32], [-2, -31]], BOX, { bias: 0.1 }, 3); const lid = cv.cur; B.crease([[-28, -38], [-2, -36.8], [20, -38], [31, -41]], 1, 0.22, [lid]);
  // かどの 当て紙・段ボールの しま
  for (const [x, u, d] of [[-26, 1, 1], [18, 1, -1]]) B.poly([[x - d * 3, u + 3], [x - d * 3, u - 9], [x + d * 7.4, u + 3]], BOXD, { ol: 'none', clip: id, cast: false }, 0);
  // たての リボン
  B.poly([[7, -38], [13.6, -38], [13.4, 4], [7, 4]], RED, { clip: id, cast: false, ol: 'soft' }, 0); B.poly([[6.6, -32], [5.8, -47], [12.8, -47], [14.2, -32]], RED, { clip: lid, cast: false, ol: 'soft' }, 0); B.poly([[14, -20.6], [33, -23.4], [33, -17.4], [14, -14.6]], RED, { clip: sd, cast: false, ol: 'soft' }, 0); B.poly([[13, -20.4], [20, -20.6], [20, -14.4], [13, -14.4]], RED, { clip: id, cast: false, ol: 'soft' }, 0);
  // 顔
  for (const d of [-1, 1]) { flush(B, -10 + d * 13, -9.6, 4.8, 3.2, 0.95, '#ff6464'); E(B, S, -10 + d * 8, -17.6, 9.2, 11, d, { iris: ['#4c2820', '#a85c38', '#ffd49c'], lid: 0.04, tilt: -0.22, look: [-0.14, S.wind ? -0.1 : -0.02] }); } mouth(B, S, -10, -9.4, 3);
  // ふたの 上の リボン
  const T = B.sub(9, -45, w * 0.05 + S.hit * 0.1); for (const d of [-1, 1]) { T.poly([[0, 0], [d * 9, 3 + w * d], [d * 15, 9 + w * 1.6], [d * 9, 9], [d * 5, 6]], RED, { cast: false, bias: -0.1 }, 3); const l = T.poly([[0, 0], [d * 6, -9], [d * 14, -11 - S.ear], [d * 18, -5], [d * 14, 1.6], [d * 6, 2]], RED, { cast: false }, 5); T.poly([[d * 5, -2], [d * 11, -7], [d * 14, -4.6], [d * 11, -1]], BOXD, { ol: 'none', clip: l, cast: false, bias: -0.3 }, 4); T.crease([[d * 2, -2], [d * 8, -6]], 0.9, -0.24, [l]); } T.ball(0, -1, 4.4, 4.2, RED, { cast: false }); T.dot(-1.4, -2.6, 1, 0.8, '#ffe8e0');
  // 荷札（あて名は かすれて 読めない）
  const G = B.sub(27, -33, -0.1 + w * 0.16); G.ink([[0, 0], [2, 6]], 2, '#8c5838', 0); G.poly([[-2, 6], [3, 4], [8, 7], [9, 19], [-1, 20]], PAPER, { cast: false }, 0); G.dot(3, 7.6, 1, 1, '#8c5838'); for (const [q, x] of [[11, 6], [14, 5]]) G.ink([[0.6, q], [x, q - 0.4]], 2, '#c4c4d4', 0);
  hand([-25, -14], S.hit ? [-39, -21] : S.wind ? [-30, -31] : [-33, -7 - S.flap]);
}
const hearts = (g, S) => { const T = S.idle ? S.t : 0.4; if (S.hit) { for (const y of [-16, -26, -36]) g.line([[-54, y], [-47, y + 1]], '#fff0d8', 0.9, 3); return; } for (const [x, p] of [[-38, 0], [-31, 0.5]]) { const q = (T + p) % 1, a = 0.9 * Math.min(1, (1 - q) * 3, q * 5), u = -46 - q * 16, r = 1.5 + q * 0.8; g.ell(x - r * 0.7, u, r, r, '#ff98a4', a); g.ell(x + r * 0.7, u, r, r, '#ff98a4', a); g.ell(x, u + r * 0.9, r * 0.95, r, '#ff98a4', a); } };

// ═════ フダヒラリ ═════ 上に ひもの 穴。白い 札が 風に しなる
const WING = so(['#8c9cd0', '#b0bce8', '#d4dcfc', '#f0f4ff', '#ffffff', '#ffffff'], '#48548c'), CARD = so(['#a4acc8', '#c8d0e4', '#e8ecf8', '#fcfdff', '#ffffff', '#ffffff'], '#48506c'), TAPE = so(['#c08c3c', '#e0b050', '#fcd47c', '#ffeeac', '#fffbe0', '#ffffff'], '#6c4820'), STARP = so(['#5c58b8', '#7c7cd8', '#a4a8f4', '#ccd4ff', '#f0f4ff', '#ffffff'], '#2c2c6c');
function fuda(cv, S) {
  const dn = S.down, ph = phase(S), K = stand(cv, S, { go: 11, rot: 0.6 }), w = S.sway, y = -37 - S.breath * 2.6 - S.wind * 4 + dn * 1, B = K.sub(1, y, w * 0.08 - S.hit * 0.24 + S.wind * 0.12 + dn * 0.16), b = (S.idle ? ph * 2.4 : S.hit ? 4 : S.wind ? -4 : 0), fl = S.idle ? Math.sin(S.t * TAU * 2) * 0.18 : S.wind ? -0.4 : S.hit ? 0.3 : dn ? 0.7 : 0;
  // 羽（左右 3まいずつ）
  for (const d of [1, -1]) { const W = B.sub(d * 17, -8, d * (0.9 + fl)); for (const [r, L, t] of [[0.62, 15, 4.4], [0.3, 19, 5], [-0.04, 21, 5.2]]) { const Q = W.sub(0, 0, d * r), f = Q.poly([[0, 2], [t * 0.8, -L * 0.3], [t, -L * 0.66], [0, -L], [-t, -L * 0.66], [-t * 0.8, -L * 0.3]], WING, { cast: false, bias: d > 0 ? -0.1 : 0 }, 5); Q.crease([[0, 0], [0, -L * 0.78]], 0.8, -0.14, [f]); } W.ball(0, 0, 4.4, 4.2, WING, { cast: false }); }
  // 小さな 足（ぶらぶら）
  for (const d of [-1, 1]) { B.tube([[d * 6 + b * 0.5, 23], [d * 6.4 + b, 27 + (d > 0 ? S.flap : -S.flap)]], [2, 1.8], STARP, { cast: false }); B.ball(d * 6.4 + b - 1, 29 + (d > 0 ? S.flap : -S.flap), 3.8, 2.8, STARP, { cast: false }); }
  // 札: 右の 下の かどが めくれて、うらが 見える
  const id = B.poly([[-17, -29], [-13, -32.6], [13, -32.6], [17, -29], [18.6 + b * 0.3, -4], [19 + b, 12], [10 + b, 25], [-14 + b, 26], [-18.4 + b, 23], [-18.6 + b * 0.3, -2]], CARD, { sph: [-4, -6, 32, 36] }, 3);
  B.poly([[19 + b, 12], [10 + b, 25], [8.4 + b, 14.4]], STARP, { cast: false }, 0); B.dot(11.8 + b, 17, 0.9, 0.9, '#ffffff');
  // ふちの 線・上の 帯・穴と ひも
  B.poly([[-18, -34], [18, -34], [18, -23.6], [-18, -23.6]], STARP, { ol: 'none', clip: id, cast: false }, 0); for (const x of [-11, 11]) B.dot(x, -27.6, 1.2, 1.2, '#fff4b8'); B.ink([[-14, -20], [-14.6 + b * 0.4, 6], [-14 + b, 21.4]], 2, '#a4a8f4', 0); B.dot(0, -28.4, 3, 2.8, '#2c2c6c'); B.tube([[0, -29], [-3, -38], [4 + w * 2, -43], [7 + w * 3, -38], [1, -29.4]], [1.3, 1.2, 1.2, 1.2, 1.3], TAPE, { cast: false });
  // 番号の 所は 点線の わくだけ（文字は 書かない）
  for (const [x, u] of [[-8, 13], [-3.4, 13], [1.2, 13], [5.6, 13], [-8, 20], [-3.4, 20], [1.2, 20], [5.6, 20]]) B.ink([[x + b * 0.7, u], [x + 2.4 + b * 0.7, u]], 2, '#a8b4dc', 0);
  for (const d of [-1, 1]) { flush(B, -3 + d * 12, 1.6, 4.6, 3, 0.95, '#ff7898'); E(B, S, -3 + d * 7.4, -6.6, 9, 11, d, { iris: ['#24286c', '#5c68d4', '#ccdcff'], lid: 0.05, tilt: -0.24, look: [-0.12, 0.1] }); } mouth(B, S, -3, 2, 2.6);
  // 手（ほおに そえる・のばす）
  for (const [d, q] of [[-1, S.hit ? [-32, -4] : S.wind ? [-24, -16] : [-23, 9 - S.flap]], [1, S.wind ? [26, -14] : [23, 11 + S.flap]]]) { B.tube([[d * 17, 5], [(d * 17 + q[0]) / 2, (5 + q[1]) / 2 + 2], q], [2, 1.9, 1.9], STARP, { cast: false }); B.ball(q[0], q[1], 3.6, 3.4, CARD, { cast: false }); }
}
const wind = (g, S) => { const T = S.idle ? S.t : 0.4; for (const [x, y, p] of [[-40, -20, 0], [38, -54, 0.45], [-34, -62, 0.7]]) { const q = (T + p) % 1, a = 0.8 * Math.min(1, (1 - q) * 3, q * 5); for (let i = 0; i < 9; i++) g.ell(x + (q - 0.5) * 16 + i * 1.5, y + Math.sin(i * 0.7 + q * 5) * 2, 0.9, 0.7, '#dce6ff', a * (i / 9)); } for (const [x, y, p] of [[40, -24, 0.2], [-42, -44, 0.6]]) g.star(x, y, 1.4 + 1.6 * Math.max(0, Math.sin((T + p) * TAU)), '#fff4c0', 0.95); if (S.hit) for (const y of [-26, -36, -46]) g.line([[-55, y], [-48, y + 1]], '#e8ecff', 0.9, 3); };

export const C17C = { c17c_parcel: { size: [46, 42], u: 2, pad: [8, 4], kind: 'swing', paint: parcel, over: hearts } };
export const C17D = { c17d_fuda: { size: [42, 46], u: 2, pad: [9, 4], kind: 'dash', paint: fuda, over: wind } };
