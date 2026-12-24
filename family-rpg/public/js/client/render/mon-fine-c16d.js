// 第5部 第2章 第4幕「光る森」の 魔物 4ひき（第158回）。ボスは mon-fine-c16d-boss.js
//   アトツケ（足あとの うしろを ぬき足で ついて くる 光る ねずみ。しっぽの 先が 足あとの 形）・ボワット（さわると ぼわっと 明るく なる 大きな きのこ。顔は かさに ある）
//   モグホタル（土から 顔を 出す もぐら。鼻の 先が 光る 玉）・ユラリン（空気の 中を およぐ 光る くらげ）
import { C15M, stand, E } from './c15d-kit.js';
import { flush } from './mon-fine-c16a.js';

const { MAW, TON, so } = C15M, LINE = '#241a38', TAU = Math.PI * 2, mirr = (l) => [...l, ...l.slice().reverse().filter(([x]) => x).map(([x, y]) => [-x, y])];
const phase = (S, i = 0) => Math.sin((S.idle ? S.t : 0.1) * TAU + i);
const GLO = so(['#28a898', '#48d0b0', '#84f0c4', '#c0ffdc', '#f0fff4', '#ffffff'], '#14605c'), CREAM = so(['#b8a4b8', '#d8c8d4', '#f4e8ec', '#fffaf8', '#ffffff', '#ffffff'], '#5c4c68'), CLAW = so(['#c89c88', '#e4bca0', '#fcdcbc', '#fff0dc', '#ffffff', '#ffffff'], '#6c4450');

// ═════ アトツケ ═════ 左へ ぬき足 さし足
const FUR = so(['#4c4c94', '#6868b8', '#8c90dc', '#b4bcf4', '#dce4ff', '#ffffff'], '#28265c'), FURD = so(['#3c3c7c', '#54549c', '#7478c0', '#9ca4e0', '#c8d0f8', '#ffffff'], '#201e50'), PINK = so(['#c05c84', '#e080a0', '#f8a8bc', '#ffd0d8', '#fff0f0', '#ffffff'], '#6c2c4c');
const foot = (K, x, y, r, a = 0) => { const T = K.sub(x, y, a), o = { ol: 'soft', cast: false }; T.ball(0, r * 0.4, r * 0.8, r * 0.62, GLO, o); for (const [p, q] of [[-0.9, -0.5], [0, -0.92], [0.9, -0.5]]) T.ball(p * r, q * r, r * 0.34, r * 0.42, GLO, o); };
function mouse(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 12, rot: 0.6 }), w = S.sway, y = -S.breath * 1.2 + S.wind * 3 + dn * 4, B = K.sub(0, 0, dn ? 0 : S.hit * -0.12);
  B.tube([[14, -10], [27, -8], [35, -15 + w], [32, -27 + w * 1.6], [37, -36 + w * 2]], [3, 2.4, 2, 1.8, 1.5], PINK, { root: true }); K.glow(38, -43 + w * 2, 11, 11, '#6cffd0', 0.3); foot(B, 38, -43 + w * 2, 6.6, 0.24 + w * 0.06);
  // うしろ足（1本は 上げて いる）・からだ
  const lift = dn ? 0 : S.idle ? 2 + Math.max(0, phase(S)) * 3 : 5; B.poly([[2, 0], [3, -5], [12, -6], [18, -3], [17, 0]], PINK, {}, 4); B.poly([[-17, -lift], [-16, -4 - lift], [-7, -6 - lift], [-1, -4 - lift], [-2, -lift]], PINK, {}, 4);
  const id = B.poly([[-13, -5], [-16, -18 + y], [-9, -31 + y], [3, -34 + y], [15, -26 + y], [20, -13], [15, -4], [0, -2.4]], FUR, { sph: [-2, -18, 22, 20] }, 5); B.poly([[-18, -4], [-19, -20 + y], [-10, -28 + y], [-3, -18], [-3, -4], [-8, 0]], CREAM, { ol: 'none', clip: id, cast: false }, 5); for (const [x, q, r] of [[8, -27, 2.4], [14, -20, 2], [15.6, -12, 1.6]]) B.ball(x, q + y * 0.7, r, r, GLO, { ol: 'soft', clip: id, cast: false });
  // 頭: つきだした 鼻・大きな 耳
  const H = B.sub(-9, -36 + y + dn * 5, S.idle ? w * 0.04 : -S.hit * 0.1), ear = (x, q, r, m, a) => { const T = H.sub(x, q, a + S.ear * 0.08 + dn * 0.4); T.ball(0, -r * 0.8, r, r * 1.06, m); T.ball(-0.6, -r * 0.7, r * 0.66, r * 0.74, GLO, { ol: 'none', clip: cv.cur, cast: false }); };
  ear(-5, -10, 10, FURD, -0.36); const h = H.poly([[14, -3], [10, -13], [0, -16.6], [-9, -13], [-17, -4], [-24.6, 3], [-22, 8], [-12, 11], [2, 11.6], [12, 6]], FUR, { sph: [-3, -3, 21, 17] }, 5); H.poly([[-27, 2], [-14, 2.4], [-5, 6], [2, 14], [-24, 14]], CREAM, { ol: 'none', clip: h, cast: false }, 4); ear(10, -9, 12, FUR, 0.42);
  H.ball(-24, 2.4, 3.4, 3, PINK, { cast: false }); H.dot(-25, 1.4, 0.9, 0.7, '#ffffff'); flush(H, 1, 5, 4.4, 3, 0.95, '#ff7aa8'); for (const [x, a, b, d] of [[-12.6, 6.6, 9, -1], [-2, 9, 11, 1]]) E(H, S, x, -4, a, b, d, { iris: ['#1c2c5c', '#38c4b0', '#d8fff0'], lid: 0.04, tilt: -0.1, look: [-0.24, 0.1] });
  if (S.open > 0.2) H.poly([[-18, 7.4], [-12, 8], [-13, 11 + S.open * 2], [-16, 11 + S.open * 2]], MAW, { cast: false }); else H.ink([[-20, 7.4], [-16.6, 9], [-13, 7]], 3, LINE); for (const [p, q, r, t] of [[-15, 4, -8, 2.4], [-15, 6, -7.4, 6.4]]) H.ink([[p, q], [r, t]], 2, '#6868b8', 0);
  // 前足（むねの 前で ちょこん）
  for (const [x, q] of S.hit ? [[-30, -20], [-26, -13]] : S.wind ? [[-24, -38], [-10, -40]] : [[-20, -17 + S.flap], [-12, -15 - S.flap]]) { B.tube([[-9, -22 + y], [(x - 9) / 2 - 1, (q - 20) / 2], [x, q]], [3.4, 3, 2.8], FUR, { cast: false }); B.ball(x - 1, q + 0.6, 2.9, 2.5, PINK, { cast: false }); }
}
const steps = (g, S) => { const T = S.idle ? S.t : 0.4; for (let i = 0; i < 3; i++) { const x = 27 + i * 10.4, y = -1.6 - (i % 2) * 3, a = 0.8 - i * 0.2 + 0.1 * Math.sin((T + i * 0.3) * TAU); g.ell(x, y, 2.6, 1.5, '#7cffd4', a); for (const [p, q] of [[-3, -1.8], [-0.4, -3.2], [2.4, -2.2]]) g.ell(x + p, y + q, 0.9, 0.7, '#c8ffec', a); } };

// ═════ ボワット ═════ 顔は かさの まえ。ふくらんで 光る
const CAP = so(['#a83c8c', '#cc58a4', '#f080bc', '#ffb0d0', '#ffdce4', '#ffffff'], '#5c1c58'), GIL = so(['#e08848', '#f8b060', '#ffd484', '#ffecb4', '#fffbe4', '#ffffff'], '#8c4434'), STEM = so(['#a890b4', '#ccb8d0', '#ecdcea', '#fff6fa', '#ffffff', '#ffffff'], '#54406c');
function puffcap(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 7, rot: 0.5 }), lit = S.hit ? 1 : S.wind ? 0.85 : 0.5 + phase(S) * 0.16, z = 1 + S.breath * 0.02 + S.hit * 0.08 - S.wind * 0.05 - dn * 0.05, y = -S.breath * 1.2 + S.wind * 3 + dn * 4, w = S.sway;
  for (const [x, q] of [[-13, 0], [13, 0], [-6, 0.4], [6, 0.4]]) K.tube([[x * 0.5, -8], [x, -3], [x * 1.4, -1.4 + q]], [4, 3.2, 2], STEM); const st = K.poly(mirr([[0, -28], [8, -28], [8.6, -16], [12, -4], [6, -1.4], [0, -1]]), STEM, { sph: [-2, -14, 14, 16] }, 5); for (const x of [-4, 3]) K.crease([[x, -20], [x * 1.3, -7]], 0.9, -0.2, [st]);
  for (const [x, h, r] of [[-22, 10, 5.4], [23, 13, 6.4], [30, 7, 4]]) { K.tube([[x, -0.8], [x * 1.02, -h + 2]], [2, 1.6], STEM, { cast: false }); K.poly([[x - r, -h + 1], [x - r * 0.7, -h - r * 0.7], [x, -h - r], [x + r * 0.7, -h - r * 0.7], [x + r, -h + 1], [x, -h + 2]], CAP, { cast: false }, 4); K.dot(x - r * 0.3, -h - r * 0.36, 1, 0.8, '#fff0b8'); }
  const C = K.sub(0, -26 + y, w * 0.05 - S.hit * 0.1 + dn * 0.1, z);
  // ひだ（下から 光が もれる）
  C.ball(0, 2, 29, 7.6, GIL); for (let i = -4; i < 5; i++) C.crease([[i * 3.4, -2], [i * 6.4, 8 - Math.abs(i) * 0.7]], 0.9, -0.24, [cv.cur]); C.glow(0, 4, 32, 10, '#ffe08c', lit * 0.6);
  const id = C.poly(mirr([[0, -39], [15, -37], [30, -25], [36, -9], [33, 0], [22, 2.6], [11, 0], [0, 2.4]]), CAP, { sph: [-9, -18, 42, 32] }, 5); for (const [x, q, r] of [[-24, -21, 4.4], [25, -19, 4.8], [-12, -33, 3.4], [10, -34, 4], [31, -7, 2.8], [-31, -7, 3]]) { C.ball(x, q, r, r * 0.84, GIL, { ol: 'soft', clip: id, cast: false }); C.glow(x, q, r * 2, r * 1.8, '#fff0a8', lit * 0.5); }
  C.glow(0, -10, 25, 17, '#ffe6a0', lit * 0.5); C.glow(0, -8, 15, 11, '#fff6cc', lit * 0.42);
  for (const d of [-1, 1]) { flush(C, d * 17, -5.6, 5, 3.4, 0.95, '#ff5a8c'); E(C, S, d * 9, -12, 11, 12.6, d, { iris: ['#4c1c54', '#c04cc0', '#ffd4f4'], lid: 0.05, tilt: -0.12 }); }
  if (S.open > 0.2) { C.poly([[-5, -4.6], [0, -4], [5, -4.6], [3.4, 0.4 + S.open], [-3.4, 0.4 + S.open]], MAW, { cast: false }); C.ball(0, 0.2, 2.2, 1.2, TON, { ol: 'none', clip: cv.cur, cast: false }); } else C.ink([[-4, -4.6], [-2, -2.6], [0, -4], [2, -2.6], [4, -4.6]], 3, LINE);
}
const spores = (g, S) => { const T = S.idle ? S.t : 0.35, k = S.hit || S.wind ? 14 : 7; for (let i = 0; i < k; i++) { const q = (T + i * 0.39) % 1, x = -34 + ((i * 29) % 68); g.ell(x + Math.sin(q * 6 + i) * 3, -20 - q * 48, 1.2 + (i % 3) * 0.4, 1.2 + (i % 3) * 0.4, i % 2 ? '#fff0a8' : '#ffc0e0', 0.95 * Math.min(1, (1 - q) * 3, q * 6)); } };

// ═════ モグホタル ═════ 土の 山から 顔を 出す。鼻の 先が 光る
const MOL = so(['#5c3c50', '#7c5468', '#a07484', '#c49ca4', '#e8c8c4', '#fff0e8'], '#321e34'), SOIL = so(['#4c3448', '#684a58', '#886470', '#a88488', '#ccaca4', '#f0dccc'], '#2a1a2c'), BULB = so(['#a8c430', '#d0e84c', '#f0fc7c', '#fcffb8', '#ffffff', '#ffffff'], '#5c7418'), MOSS = so(['#2c7c7c', '#44a490', '#70ccac', '#a8f0cc', '#e0fff0', '#ffffff'], '#184850');
function mole(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 6, rot: 0.3, fall: 0 }), up = S.wind ? 6 : dn ? 10 : -S.breath * 1.6 - S.hit * 4, w = S.sway, lit = S.hit ? 0.95 : 0.6 + phase(S) * 0.12;
  K.poly([[-34, 0], [-30, -9], [-18, -15], [0, -17], [18, -15], [30, -9], [34, 0]], SOIL, { bias: -0.14 }, 4); // うしろの 土
  const B = K.sub(0, up, w * 0.03 - S.hit * 0.1), id = B.poly(mirr([[0, -46], [12, -44], [21, -33], [24, -18], [22, 2], [0, 4]]), MOL, { sph: [-6, -24, 28, 28] }, 5); for (const x of [-2, 0, 2.4]) B.lock([x, -45], [x * 1.6, -49.4], [x * 2.6 + w, -52], 1.6, MOL); for (const d of [-1, 1]) B.ball(d * 17.6, -38, 4, 3.6, MOL);
  B.ball(0, -17, 15, 12.6, CREAM, { ol: 'none', clip: id, cast: false });
  for (const d of [-1, 1]) { flush(B, d * 15, -21, 4.6, 3, 0.95, '#ff7a94'); E(B, S, d * 9.4, -30.4, 7.6, 8.6, d, { iris: ['#2c1c3c', '#7c58a8', '#e8d0ff'], lid: 0.12, tilt: -0.14, look: [-d * 0.16, 0.2] }); }
  if (S.open > 0.2) B.poly([[-5, -14], [0, -13.4], [5, -14], [3.4, -8 + S.open], [-3.4, -8 + S.open]], MAW, { cast: false }); else B.ink([[-4.6, -13.4], [0, -10.6], [4.6, -13.4]], 3, LINE); for (const d of [-1, 1]) B.poly([[d * 0.3, -12.4], [d * 2.6, -12.6], [d * 2.4, -9.4], [d * 0.4, -9.2]], CREAM, { cast: false, ol: 'soft' }, 0);
  // 鼻 → 光る 玉
  const nx = -1 + w * 0.4; B.tube([[0, -25], [-1, -22], [nx, -21]], [5.4, 4.8, 4], CLAW, { cast: false }); B.glow(nx, -21, 20, 18, '#e8ff7c', lit * 0.34); B.ball(nx, -21, 6.4, 6.2, BULB, { cast: false }); B.dot(nx - 2, -23.2, 1.6, 1.3, '#ffffff'); B.glow(nx, -21, 9, 9, '#fcffc0', lit * 0.5);
  // 前の 土と 大きな 手
  const s = K.poly([[-38, 0], [-35, -6], [-25, -10], [-14, -8.6], [-5, -11], [6, -9], [16, -11], [27, -8.6], [36, -5], [39, 0], [0, 2]], SOIL, {}, 5); for (const [x, q, r] of [[-25, -5, 2.6], [10, -4.6, 3], [28, -4, 2.2], [-6, -4, 2]]) K.ball(x, q, r, r * 0.8, SOIL, { ol: 'soft', clip: s, cast: false, bias: 0.24 }); for (const [x, q] of [[-33, -5.6], [33, -5.4]]) for (const d of [-1, 0, 1]) K.lock([x + d * 1.6, q + 1], [x + d * 2.4, q - 3], [x + d * 4, q - 5.6 + Math.abs(d)], 1.2, MOSS);
  for (const d of [-1, 1]) { const p = S.hit && d < 0 ? [-32, -26] : S.wind ? [d * 27, -34] : [d * 22, -11 + S.flap * 0.6]; if (S.hit || S.wind) K.tube([[d * 17, -18 + up], p], [5.6, 5.4], MOL); K.ball(p[0], p[1], 8.4, 6.4, CLAW); for (const q of [-1.5, -0.5, 0.5, 1.5]) K.poly([[p[0] + q * 4 - 1.8, p[1] + 2], [p[0] + q * 4 + 1.8, p[1] + 2], [p[0] + q * 4.4 + (S.hit ? -2 : 0), p[1] + 9 - Math.abs(q)]], CREAM, { cast: false }, 0); }
}
const glowfly = (g, S) => { const T = S.idle ? S.t : 0.3; for (const [x, y, p] of [[-34, -44, 0], [34, -50, 0.34], [-24, -58, 0.68]]) { const a = (T + p) * TAU; g.ell(x + Math.cos(a) * 4, y + Math.sin(a) * 3, 1.7, 1.6, '#f0ff8c', 0.6 + 0.35 * Math.sin(a)); } if (S.hit) for (const [x, y] of [[-44, -40], [-48, -28]]) g.star(x, y, 3, '#fcffb0', 0.95); };

// ═════ ユラリン ═════ 空気の 中を およぐ。かさは すけて、中に 花の 形の 光
const JEL = so(['#6c5cd0', '#8c84f0', '#b0b0ff', '#d4d8ff', '#f4f6ff', '#ffffff'], '#38308c'), JEP = so(['#c868c8', '#e48cdc', '#f8b8ec', '#ffdcf6', '#ffffff', '#ffffff'], '#702c80'), CORE = so(['#48c4e0', '#74e4f4', '#acf8ff', '#e0ffff', '#ffffff', '#ffffff'], '#2468a0');
function jelly(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 8, rot: 0.6 }), q = S.idle ? phase(S) : S.wind ? 1 : S.hit ? -1 : 0, y = -36 - S.breath * 2 - S.wind * 5 + dn * 14, w = S.sway, B = K.sub(0, y, w * 0.04 - S.hit * 0.14 + dn * 0.16), sx = 1 + q * 0.05, tail = (x, L, r, m, i) => { const a = phase(S, i * 1.3) * 3.4 + (S.hit ? 9 : 0); B.tube([[x * 0.9, 0], [x + a * 0.5, L * 0.3], [x * 1.1 - a, L * 0.66], [x * 1.2 + a * 0.8, L]], r, m); };
  const L = dn ? 0.56 : 1; for (const [x, l, i] of [[-19, 25, 0], [-11, 31, 1], [11, 32, 2], [19, 26, 3]]) tail(x, l * L, [2.4, 2, 1.7, 1], JEL, i); for (const [x, l, i] of [[-5.6, 28, 4], [5.6, 27, 5], [0, 24, 6]]) tail(x, l * L, [4.4, 5, 4, 1.6], JEP, i);
  B.ball(0, 0.6, 26 * sx, 5.6, JEP, { bias: -0.12 }); const id = B.poly(mirr([[0, -34 - q], [13, -32.6 - q], [25 * sx, -21], [29.6 * sx, -6], [27 * sx, 1], [21 * sx, 4], [15, 0.6], [8, 4.4], [0, 1]]), JEL, { sph: [-7, -16, 34, 27] }, 5);
  for (const a of [0, 1, 2, 3, 4]) { const t = a / 5 * TAU - Math.PI / 2; B.ball(Math.cos(t) * 5.6, -24.6 + Math.sin(t) * 3.8, 3.7, 2.7, CORE, { ol: 'soft', clip: id, cast: false, rot: t }); } B.dot(0, -24.6, 1.6, 1.4, '#fff0b8'); B.glow(0, -24, 13, 9, '#b8ffff', 0.3);
  B.ink([[-20, -17], [-15, -25], [-9, -29]], 5, '#ffffff'); for (const x of [-22, -11, 0, 11, 22]) B.dot(x * sx, 1.4 + (x % 22 ? 0.6 : -0.6), 1.3, 1.2, '#fff0b8');
  for (const d of [-1, 1]) { flush(B, d * 14.6, -5.4, 4.4, 2.8, 0.95, '#ff6ab8'); E(B, S, d * 8, -10.4, 9.4, 11, d, { iris: ['#28206c', '#7868e8', '#c8f4ff'], lid: 0.14, tilt: -0.24, look: [0, 0.06] }); } if (S.open > 0.2) B.ball(0, -3.4, 2.4, 2 + S.open * 0.8, MAW, { cast: false }); else B.ink([[-3, -4.6], [0, -2.4], [3, -4.6]], 3, LINE);
}
const bubbles = (g, S) => { const T = S.idle ? S.t : 0.3; for (const [x, y, r, p] of [[-36, -28, 2.2, 0], [36, -38, 1.8, 0.3], [-28, -60, 1.6, 0.6], [30, -14, 1.5, 0.8]]) { const q = (T + p) % 1; g.ell(x + Math.sin(q * 6) * 3, y - q * 14, r, r, '#c8f8ff', 0.85 * Math.min(1, (1 - q) * 3, q * 5)); } if (S.hit) for (const y of [-26, -36, -46]) g.line([[-46, y], [-40, y + 1]], '#e0ecff', 0.9, 3); };

export const C16D = {
  c16d_mouse: { size: [48, 40], u: 2, pad: [7, 3], kind: 'dash', paint: mouse, over: steps },
  c16d_shroom: { size: [46, 42], u: 2, pad: [7, 4], kind: 'swing', paint: puffcap, over: spores },
  c16d_moleling: { size: [46, 38], u: 2, pad: [7, 4], kind: 'swing', paint: mole, over: glowfly },
  c16d_jelly: { size: [42, 44], u: 2, pad: [7, 4], kind: 'cast', paint: jelly, over: bubbles },
};
