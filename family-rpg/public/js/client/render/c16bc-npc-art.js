// 第5部 第2章 第2幕・第3幕（第157回）: 火の山・氷の山に 住む 者（人物の 絵と おなじ 置き方。2コマ・戦わない）
//   c16b_lamper（火を ともす 竜・大。火が 小さく なって 寒がる）・c16b_lamper_kid（子。口の 火が マッチほど）・c16b_lamper_bath（大が 湯に つかって ほっと する。章の おわりの 絵に）・c16b_lamper_warm・c16b_lamper_kid_warm（元気に なった あと）
//   c16b_turtle（よう岩ガメ。平らな こうらに 人を のせる。左むき、右は うらがえし）
//   c16c_wool・c16c_wool_kid（毛の 竜。湯の 外で 暑がって 舌を 出す。形は c16a_bather と おなじ）
import { M6 } from './mon-fine-kit.js';
import { kit, renderNpc } from './c15-buddy-art.js';
import { bather } from './c16a-npc-art.js';

const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), LINE = '#3a2030', TAU = Math.PI * 2;
const RED = so(['#8c2c34', '#b8443c', '#e06a4a', '#f89868', '#ffc898', '#fff0d8'], '#4c1828'), REDK = so(['#b04a40', '#d86c50', '#f49468', '#ffbc8c', '#ffdcb8', '#fff8ea'], '#642a30'), BEL = so(['#c89068', '#e8b888', '#fcdcac', '#fff2d0', '#fffdf0', '#ffffff'], '#704430'), HOR = so(['#5a3c4c', '#7e5a66', '#a88084', '#d0aca4', '#f0d8c8', '#ffffff'], '#34202c');
const FIRE = so(['#e0481c', '#f87428', '#ffa03c', '#ffc864', '#ffeca4', '#ffffff'], '#8a2818'), CORE = so(['#f8b040', '#ffd060', '#ffe890', '#fff8c8', '#ffffff', '#ffffff'], '#c86820'), WNG = so(['#a83c50', '#d05c5c', '#f48c70', '#ffb894', '#ffdfc4', '#fff8ee'], '#5c1c34'), SCF = so(['#2c6c8c', '#3c90ac', '#5cb8c8', '#94dce0', '#ccf4f0', '#ffffff'], '#1c4058');
const BATH = so(['#3a94a8', '#58b8c0', '#88dcd4', '#bcf4e4', '#ecfff6', '#ffffff'], '#246074'), SLAG = so(['#2c2438', '#40344c', '#584a64', '#766684', '#9c8ca8', '#d4c8dc'], '#181020'), EYE = so(['#e0d4d8', '#f0e8ea', '#ffffff', '#ffffff', '#ffffff', '#ffffff'], '#2a1a30'), IRI = so(['#6a2414', '#a44420', '#dc7430', '#f8a448', '#ffdc88', '#ffffff'], '#3c1410'), MAW = so(['#6a2434', '#8a3444', '#b04c5a', '#d87078', '#f4a09c', '#ffd8d0'], '#4a1824');
const red = (K, x, y, a, b) => { K.glow(x, y, a, b, '#ff5a52', 0.42); K.glow(x, y, a * 0.64, b * 0.64, '#ff5a52', 0.42); };
const fire = (K, x, y, h, a = 0, w = 0) => { const Q = K.sub(x, y, a), z = h * 0.36; Q.poly([[0, h * 0.14], [-z, 0], [-z, -h * 0.3], [-z * 0.4, -h * 0.56], [-z * 0.4 + w, -h * 0.8], [z * 0.3 + w, -h * 1.02], [z * 0.3, -h * 0.66], [z * 0.9, -h * 0.44], [z, -h * 0.1]], FIRE, { cast: false }); const c = K.cv.cur; Q.poly([[0, h * 0.1], [-z * 0.5, -h * 0.04], [-z * 0.36, -h * 0.26], [w * 0.3, -h * 0.54], [z * 0.46, -h * 0.2], [z * 0.42, 0]], CORE, { ol: 'none', clip: c, cast: false }); };
const eyeAt = (H, x, y, r, sad, look = 0) => { H.ball(x, y, r, r * 1.14, EYE, { cast: false }); H.ball(x + look, y + r * 0.12, r * 0.72, r * 0.86, IRI, { ol: 'none', cast: false }); H.dot(x + look, y + r * 0.2, r * 0.4, r * 0.5, '#241018'); H.dot(x + look - r * 0.3, y - r * 0.24, r * 0.26, r * 0.28, '#ffffff'); H.dot(x + look + r * 0.3, y + r * 0.5, r * 0.14, r * 0.14, '#ffffff'); if (sad) H.ink([[x - r * 1.1, y - r * 1.5 - sad * 1.2], [x, y - r * 1.8], [x + r * 1.1, y - r * 1.5 + sad * 1.2]], 4, '#7a2830'); };

// 火を ともす 竜。頭の 2本の つのが ろうそくの ように ともる。寒いので じぶんを だいて ふるえる（bath … 湯で ほっと する。火が 大きく もどる）
//   warm … 元気に なった あと: ふるえない・羽を ひろげる・つのと しっぽの 火が 大きい・むねが 明るい・にこにこ
export function lamper(K0, f, kid, bath, warm) {
  const ok = bath || warm, cold = !ok, sh = cold ? (f ? 0.7 : -0.7) : 0, y = ok ? (f ? 0.8 : 0) : f ? 0.5 : 0, K = K0.sub(sh, 0, 0), m = kid ? REDK : RED;
  if (bath) K0.poly([[-43, -8], [-32, -15], [0, -18], [32, -15], [43, -8], [32, -1.6], [0, 0], [-32, -1.6]], BATH, { cast: false }, 5);
  // 羽（寒いと ちぢこまる）・しっぽ（先に 小さな 火）
  for (const d of [-1, 1]) { const W = K.sub(d * 17, -34 + y, d * (warm ? 0.1 : bath ? 0.3 : 0.62)), F = (l) => l.map(([p, q]) => [p * d, q]); W.poly(F([[-4, 8], [0, -8], [6, -24], [14, -17], [22, -16], [21, -7], [27, 0], [18, 3], [13, 10], [6, 8], [0, 14]]), WNG, { cast: false }, 3); const c = K.cv.cur; for (const l of [[[1, -4], [11, -10], [21, -15]], [[1, 1], [13, -1], [25, 0]]]) W.crease(F(l), 1, -0.24, [c]); W.tube(F([[0, 8], [1, -8], [6, -25]]), [2.8, 2.4, 1.2], m, { bias: -0.1 }); }
  K.tube([[20, -9], [33, -8], [40, -13], [39, -21 + y]], [7, 5.6, 4.4, 2.8], m); fire(K, 39, -23 + y, ok ? 14 : 8, 0.1, f ? 1 : -1);
  // 足・体・おなか
  if (!bath) for (const d of [-1, 1]) { K.ball(d * 15, -7, 11, 6, m); for (const q of [-1, 0, 1]) K.ball(d * 18 + q * 4.4, -3.4 + Math.abs(q) * 0.3, 2.6, 2.4, HOR, { cast: false }); }
  const bd = K.poly([[-22, -8], [-24, -22 + y], [-17, -38 + y], [0, -44 + y], [17, -38 + y], [24, -22 + y], [22, -8], [12, -2.6], [-12, -2.6]], m, { sph: [-6, -22, 29, 26] }, 5); K.poly([[-13, 0], [-15, -18 + y], [-9, -32 + y], [0, -36 + y], [9, -32 + y], [15, -18 + y], [13, 0]], BEL, { ol: 'none', clip: bd, cast: false }, 5); const bl = K.cv.cur; for (const q of [-9, -15, -21]) K.crease([[-15, q], [0, q + 2], [15, q]], 0.8, -0.16, [bl]);
  if (ok) { K.glow(0, -22 + y, 13, 12, '#ffb840', 0.5); K.glow(0, -22 + y, 7, 7, '#fff0a0', 0.5); }
  // うで: じぶんを だく／湯の ふち
  if (bath) for (const d of [-1, 1]) K.ball(d * 17, -8 + y * 0.4, 6, 4.4, m); else if (warm) for (const d of [-1, 1]) { K.tube([[d * 18, -30 + y], [d * 25, -24 + y], [d * 22, -15 + y]], [5, 4.8, 4.2], m); for (const q of [-1, 0, 1]) K.ball(d * 21 + q * 2.6, -12.6 + y, 1.6, 1.9, HOR, { cast: false }); } else for (const d of [1, -1]) { K.tube([[d * 18, -29 + y], [d * 20, -19 + y], [-d * 1, -17 + y + d]], [5, 4.8, 4.2], m); for (const q of [-1, 0, 1]) K.ball(-d * 4, -17 + y + d + q * 2.8, 1.9, 1.6, HOR, { cast: false }); }
  // 頭
  const H = K.sub(0, -52 + y, ok ? (f ? 0.03 : -0.02) : 0);
  for (const d of [-1, 1]) { const e = H.sub(d * 17, -4, d * (ok ? 1.2 : 1.7)); e.poly([[-6, 5], [-9, -5], [-10, -14], [-4, -10], [0, -18], [4, -10], [10, -14], [9, -5], [6, 5]], WNG, { cast: false }, 0); for (const q of [-9, 0, 9]) e.crease([[q * 0.3, 2], [q * 0.8, q ? -11 : -14]], 0.8, -0.26, [K.cv.cur]); H.tube([[d * 9, -13], [d * 13, -20], [d * 12, -28]], kid ? [3, 2.6, 2.2] : [4, 3.4, 2.8], HOR); if (!kid || warm) fire(H, d * 12, -29, warm ? (kid ? 12 : 16) : bath ? 14 : 7.6, 0, f ? 0.8 : -0.8); else H.ball(d * 12, -29, 1.8, 1.4, FIRE, { cast: false }); }
  for (const [x, q, r, a] of [[-5.4, -17, 6, -0.3], [5.4, -17, 6, 0.3], [0, -18, 9, 0]]) H.sub(x, q, a).poly([[-3.4, 3], [0, -r], [3.4, 3]], WNG, { cast: false }, 0);
  H.poly([[-20, 0], [-18, -11], [-9, -18], [0, -19.6], [9, -18], [18, -11], [20, 0], [14, 11], [0, 14.6], [-14, 11]], m, { sph: [-5, -5, 24, 21] }, 5); for (const [x, q] of [[0, -14], [-5, -11.6], [5, -11.6]]) H.poly([[x - 2, q], [x, q - 2.6], [x + 2, q], [x, q + 2.6]], HOR, { cast: false }, 0);
  H.poly([[-9, 1], [0, -1.6], [9, 1], [13, 7], [8.6, 12.6], [0, 14.4], [-8.6, 12.6], [-13, 7]], BEL, { sph: [-3, 4, 15, 11] }, 5); for (const d of [-1, 1]) { H.dot(d * 3.4, 2.4, 1, 0.8, '#8a3a34'); red(H, d * 14.4, 4, 4.4, 3); }
  if (warm && kid) { for (const d of [-1, 1]) eyeAt(H, d * 8.8, -3.4, 4.8, 0); H.poly([[-6, 6], [0, 7.6], [6, 6], [3.6, 11], [0, 12.4], [-3.6, 11]], MAW, { cast: false }, 3); }
  else if (ok) { for (const d of [-1, 1]) H.ink([[d * 8.6 - 4.4, -3.6], [d * 8.6 - 1.8, -1], [d * 8.6 + 1.8, -1], [d * 8.6 + 4.4, -3.6]], 4, LINE); H.ink([[-6, 6], [-3, 8.6], [0, 7.4], [3, 8.6], [6, 6]], 3, LINE); }
  else { for (const d of [-1, 1]) eyeAt(H, d * 8.8, -3.4, kid ? 4.8 : 4.4, d); if (kid) { H.ball(0, 8, 2.6, 2.2, MAW, { cast: false }); } else H.ink([[-5.4, 8.4], [-2.7, 6.8], [0, 8.6], [2.7, 6.8], [5.4, 8.4]], 3, LINE); }
  if (kid && cold) { K.tube([[-16, -39 + y], [-6, -35.6 + y], [6, -35.6 + y], [16, -39 + y]], [3.4, 4.2, 4.2, 3.4], SCF); K.tube([[11, -36 + y], [15, -28 + y], [14, -20 + y]], [3, 3.8, 3.4], SCF); fire(H, -3, 21, 12 + (f ? 1.6 : 0), 0, f ? 0.8 : -0.8); }
  if (cold) for (const d of [-1, 1]) for (const q of [-78, -70]) K0.ink([[d * (q < -74 ? 27 : 33), q], [d * (q < -74 ? 30 : 36), q + 2], [d * (q < -74 ? 27 : 33), q + 4], [d * (q < -74 ? 30 : 36), q + 6]], 3, '#ffffff', 0); // ぶるぶる
  if (bath) { K0.poly([[-42, -6], [-28, -6.6 - y], [-10, -5 + y], [10, -6.4 - y], [28, -5 + y], [42, -6], [32, -1.8], [0, -0.6], [-32, -1.8]], BATH, { cast: false, bias: 0.06 }, 5); for (const [a, b] of [[-30, -16], [-5, 9], [19, 31]]) K0.ink([[a + y, -3.4], [(a + b) / 2 + y, -4.4], [b + y, -3.4]], 2, '#ffffff'); }
}
// よう岩ガメ: ドロドンの なかま。小さくて、こうらの 上が 平ら（しきもの つき。ここに 人が のる）
function turtle(K, f) {
  const b = f ? 0.8 : 0, B = K.sub(0, -b, 0);
  B.tube([[34, -9], [43, -7], [49, -9 - b]], [5, 3.4, 1.4], REDK);
  for (const [x, far] of [[-15, 1], [24, 1], [-25, 0], [33, 0]]) { const s = (f ? 1 : -1) * (far ? 1 : -1); K.tube([[x, -15], [x + s, -7]], [6.4, 5.6], REDK, { bias: far ? -0.2 : 0 }); for (const q of [-1, 0, 1]) K.ball(x - 1.6 + q * 3.4 + s, -2.6, 1.9, 1.7, HOR, { cast: false, bias: far ? -0.2 : 0 }); }
  B.poly([[-34, -15], [-28, -8], [0, -5], [30, -8], [38, -15], [0, -20]], BEL, {}, 4);
  // くび・頭（左）
  B.tube([[-26, -16], [-36, -20], [-41, -26]], [8, 7, 6.4], REDK); const H = B.sub(-44, -30, f ? -0.04 : 0.02); const hd = H.poly([[-13, 3], [-13.6, -2], [-10, -7], [-3, -11], [5, -10], [10, -3], [9, 5], [2, 8.6], [-8, 8]], REDK, { sph: [-3, -3, 14, 12] }, 5); H.poly([[-18, 2.4], [-8, 2.4], [0, 4], [12, 3], [8, 12], [-14, 12]], BEL, { ol: 'none', clip: hd, cast: false }); for (const [x, y, h, a] of [[-2, -10, 6, -0.1], [3.4, -8.6, 5, 0.4]]) H.sub(x, y, a).poly([[-2.4, 1.6], [0, -h], [2.4, 1.6]], SLAG, { cast: false }, 0);
  eyeAt(H, -8, -1.8, 2.5, 0, -0.3); eyeAt(H, 0, -2, 3.2, 0, -0.4); red(H, 4.6, 2.4, 2.8, 1.9); H.dot(-12.2, 0.4, 0.5, 0.4, '#6a2430'); H.ink([[-11, 3.6], [-7, 5.8], [-2, 5.4], [1, 3.4]], 3, LINE);
  // 平らな こうら: 六角の 板と 赤い すじ
  const sh = B.poly([[-35, -17], [-35, -25], [-27, -36], [-18, -40], [20, -40], [30, -36], [39, -25], [39, -17], [20, -13], [-18, -13]], FIRE, { sph: [-6, -26, 46, 22], bias: -0.24 }, 3), hex = (x, y, a, h) => Array.from({ length: 6 }, (_, i) => { const t = (i + 0.5) * TAU / 6; return [x + Math.cos(t) * a, y + Math.sin(t) * h]; });
  for (const [x, y, a, h] of [[-19, -34, 8, 6.4], [-3, -35, 8.4, 6.4], [13, -35, 8.4, 6.4], [28, -33, 7.6, 6.4], [-28, -22, 8, 7], [-11, -23, 8.6, 7], [6, -23, 8.6, 7], [22, -23, 8.4, 7], [36, -21, 7, 7]]) { B.poly(hex(x, y, a, h), SLAG, { clip: sh, cast: false, sph: [-6, -28, 48, 24] }, 0); B.crease([[x - a * 0.4, y - h * 0.2], [x, y + h * 0.2], [x + a * 0.4, y]], 0.7, -0.22, [K.cv.cur]); }
  B.tube([[-37, -17], [-20, -12.6], [2, -11.4], [24, -12.6], [41, -17]], [2.8, 3.4, 3.6, 3.4, 2.8], SLAG);
  // しきもの
  B.poly([[-17, -41.6], [19, -41.6], [22, -37.4], [15, -34], [1, -33], [-13, -34], [-20, -37.4]], SCF, {}, 3); const s = K.cv.cur; B.poly([[-22, -38.4], [24, -38.4], [24, -36.6], [-22, -36.6]], CORE, { ol: 'none', clip: s, cast: false }, 0); for (const x of [-14, -7, 0, 7, 14]) B.poly([[x - 1.4, -34.4], [x + 1.4, -34.4], [x, -30.8]], SCF, { cast: false, bias: -0.3 }, 0);
}
const PAINT = {
  c16b_lamper: [[90, 94], (K, f) => lamper(K, f, false, false)], c16b_lamper_kid: [[56, 58], (K, f) => lamper(K.sub(0, 0, 0, 0.6), f, true, false)], c16b_lamper_bath: [[96, 100], (K, f) => lamper(K, f, false, true)],
  c16b_lamper_warm: [[104, 102], (K, f) => lamper(K, f, false, false, true)], c16b_lamper_kid_warm: [[66, 66], (K, f) => lamper(K.sub(0, 0, 0, 0.6), f, true, false, true)],
  c16b_turtle: [[128, 54], (K, f) => turtle(K.sub(3, 0, 0, 1.1), f)],
  c16c_wool: [[108, 86], (K, f) => bather(K, f, false, true)], c16c_wool_kid: [[62, 52], (K, f) => bather(K.sub(0, 0, 0, 0.56), f, true, true)],
};
export function paintC16bcSpecial(kind, dir, f) {
  const P = Object.hasOwn(PAINT, kind) && PAINT[kind]; if (!P) return null;
  const p = renderNpc(P[0], 2, (cv, F) => P[1](kit(cv, F).sub(0, -0.6, 0, 2), f % 2)); return { done: dir === 'right' ? p.flipX() : p };
}
export const C16BC_SPECIALS = Object.keys(PAINT);
