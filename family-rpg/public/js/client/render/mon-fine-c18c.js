// 第6部 第1章 第3幕の 魔物 6ぴき ※ ネタバレ注意。中ボスと ボスは mon-fine-c18c-boss.js
//   c18c_tsugi つぎはぎ・c18c_itokiri 糸切り虫・c18c_yonabe 夜なべ針・c18c_sakasa 逆さてるてる（帆の 上。夜の 青い 布と だいだいの 灯の 前）／ c18c_nezu 綱ねずみ・c18c_nuke 灯のぬけがら（町の 床下の 綱倉）
//   1たんい = 半ドット。原点は 足もと。左を 向く
import { stand } from './c15d-kit.js';
import { M6, curve, mix } from './mon-fine-kit.js';
import { C18M, L, gp, rope, grain } from './mon-fine-c18a.js';

const TAU = Math.PI * 2, { sin, cos, max, min, atan2 } = Math, so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]);
const { ROPE, IRON, RUST, VOID, GOLD, BAMB, RED, INDI } = C18M;
const CREAM = so(['#6a6058', '#8c8070', '#b0a48c', '#cec2a6', '#e6dcc4', '#faf4e2'], '#322a28'), BLUE = so(['#24344e', '#32496a', '#466486', '#6484a2', '#8eaabe', '#c6dae2'], '#141e32'), BRICK = so(['#562624', '#76362e', '#964c3c', '#b26850', '#cc8e70', '#ecc4a4'], '#301416'), MUST = so(['#5a421c', '#7a5c28', '#9c7a38', '#ba9850', '#d6ba78', '#f2e0b2'], '#30220e'), MOSS = so(['#2c3a2a', '#3e5038', '#546a4a', '#708660', '#96a884', '#c8d2b2'], '#182018'), PALEW = so(['#5e4430', '#805e42', '#a48058', '#c4a278', '#e0c6a0', '#fbecd0'], '#30201a');
const STEEL = so(['#46525e', '#667480', '#8a98a4', '#aebac2', '#d2dce0', '#ffffff'], '#222a34'), SHD = so(['#2c2648', '#43396a', '#5e5090', '#7e6eb0', '#a99ad0', '#ded4f2'], '#151028'), HUSK = so(['#54301a', '#784a22', '#a06c30', '#c4924c', '#e2bc80', '#fbeac0'], '#2c180c');
const ring = (a, b, x = 0, y = 0, n = 20) => Array.from({ length: n + 1 }, (_, i) => [x + cos(i / n * TAU) * a, y + sin(i / n * TAU) * b]);
// ぬい目（なみぬい）: 線に そって、点を 等しい 間で
const sew = (K, P, step, c = '#f6eedc', w = 3) => { const Q = curve(P, 8); let d = 0, on = [Q[0]]; for (let i = 1, k = 0; i < Q.length; i++) { d += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); on.push(Q[i]); if (d >= step) { if (k++ % 2 === 0 && on.length > 1) K.ink([on[0], on[on.length - 1]], w, c, 0); d = 0; on = [Q[i]]; } } };
// 2つの 布を またぐ 太い かがり目
const cross = (K, P, step, l = 4, c = '#f2e8d0') => { const Q = curve(P, 8); K.ink(Q, 4, '#3a2c30', 0); let d = step * 0.4; for (let i = 1; i < Q.length; i++) { const dx = Q[i][0] - Q[i - 1][0], dy = Q[i][1] - Q[i - 1][1], m = Math.hypot(dx, dy) || 1; d += m; if (d < step) continue; d = 0; if (i > Q.length - 4) break; K.ink([[Q[i][0] - dy / m * l - dx / m * l * 0.4, Q[i][1] + dx / m * l - dy / m * l * 0.4], [Q[i][0] + dy / m * l + dx / m * l * 0.4, Q[i][1] - dx / m * l + dy / m * l * 0.4]], 5, c, 0); } };
const button = (K, x, y, r, m, c = '#c84a3c') => { K.ball(x, y, r, r, m, { cast: true }); K.tube(ring(r * 0.72, r * 0.72, x, y, 16), r * 0.12, m, { cast: false, ol: 'none', bias: -0.3 }); for (const d of [-1, 1]) { K.dot(x + d * r * 0.27, y - r * 0.27, r * 0.15, r * 0.15, '#2a1a18'); K.dot(x + d * r * 0.27, y + r * 0.27, r * 0.15, r * 0.15, '#2a1a18'); } K.ink([[x - r * 0.27, y - r * 0.27], [x + r * 0.27, y + r * 0.27]], 3, c, 0); K.ink([[x + r * 0.27, y - r * 0.27], [x - r * 0.27, y + r * 0.27]], 3, c, 0); };

// ═════ つぎはぎ ═════ 帆の 切れはしが 集まった、肩の 高い 牛のような 獣。まだ ぬわれて いない はしが、風に ひらひら する
function tsugi(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 14, rot: 0.6, fall: 0.02 }).sub(0, -S.hit * 2.4 - S.hurt * 2.4 - dn * 2), w = S.sway, y = dn * 20 - S.breath * 1.2 + S.wind * 4, f = (i) => sin((S.idle ? S.t : S.hit * 0.3) * TAU + i * 1.7) * 3 + S.hit * 6 - S.wind * 3;
  // 足: 布の 筒。先は 綱で くくった 木の ひづめ
  const leg = (x, m, far, a = 0) => { const T = K.sub(x, 0, 0), b = far ? -0.26 : 0, h = dn ? -30 : -46; T.tube([[dn ? 6 : 2, h], [a * 0.5 + (dn ? 10 : 0), -24], [a, -9]], [15, 12.4, 10.4], m, { cast: !far, bias: b }); T.poly([[a - 11.4, -9], [a + 9.4, -9], [a + 11, 0], [a - 14, 0]], PALEW, { bias: b - 0.1, cast: false }, 2); T.crease([[a - 3, -7], [a - 4, -0.6]], 1.2, -0.34); rope(T, [[a - 11, -10.4], [a, -8.6], [a + 10.4, -10.4]], 2.1, ROPE, { bias: b }); if (!far) sew(T, [[a - 7.6, -34], [a - 6.4, -14]], 4); };
  const st = S.hit * 12, bk = S.wind * 8; leg(-22 - st, MOSS, 1, -8 * S.hit); leg(62, BRICK, 1, 6 * S.hit);
  // 尾: ほどけた 綱
  { const P = [[84, -74 + y], [100, -70 + y + w * 2], [104 + w * 3, -48 + y * 0.6], [98 + S.sway2 * 5 - S.hit * 6, -28 + y * 0.2]], e = P[3]; rope(K, P, [3.4, 2.6], ROPE, { cast: true }); for (const d of [-8, -3, 2, 7]) K.tube([e, [e[0] + d * 0.7, e[1] + 9], [e[0] + d * 1.2 + w * 2, e[1] + 17]], [1.7, 1.3, 0.4], ROPE, { cast: false, bias: d * 0.02 }); }
  // せなかから 立つ、まだ ぬわれて いない はし（おくの 列）
  const flap = (x, y0, a, l, h, m, b, i) => { const T = K.sub(x, y0 + y, a + f(i) * 0.03); T.poly([[-h, 6, 1], [-h * 0.9, -l * 0.86, 1], [-h * 0.36, -l * 0.74, 1], [-h * 0.1 + f(i) * 0.5, -l * 1.06, 1], [h * 0.4, -l * 0.8, 1], [h * 1.3 + f(i) * 0.5, -l * 0.9, 1], [h * 1.1, -l * 0.3], [h, 6, 1]], m, { cast: true, bias: b, n: [-0.1, -0.2] }, 2); T.crease([[-h * 0.2, 0], [f(i) * 0.4, -l * 0.8]], 1.4, -0.24); sew(T, [[-h * 0.7, -l * 0.5], [h * 0.2, -l * 0.52], [h * 0.9, -l * 0.6]], 4, '#f2e8d0', 4); };
  flap(66, -86, 1.16, 24, 9, MOSS, -0.16, 5); flap(46, -98, 0.98, 30, 12, CREAM, -0.2, 4); flap(20, -112, 0.8, 26, 10, BRICK, -0.12, 2); flap(-6, -120, 0.62, 33, 13, BLUE, -0.12, 1); flap(-34, -112, 0.36, 24, 11, MUST, -0.14, 3);
  // からだ
  const sy = (l) => l.map(([a, b, c]) => (c ? [a, b + y, 1] : [a, b + y])), bd = K.poly(sy([[-62, -50], [-62, -84], [-44, -112], [-14, -126], [18, -118], [46, -98], [76, -88], [90, -66], [84, -42], [56, -32], [4, -28], [-40, -30]]), CREAM, { cast: true, sph: [-6, -84 + y, 90, 58] }, 5);
  const P = [[[[-70, -20], [-66, -92], [-38, -88], [-26, -56], [-34, -20]], BRICK, 0], [[[-42, -130], [-38, -88], [-2, -84], [8, -130]], MUST, 0.04], [[[8, -134], [-2, -84], [28, -76], [50, -104], [40, -130]], BLUE, 0], [[[28, -76], [50, -106], [100, -96], [96, -64], [62, -62]], CREAM, -0.04], [[[62, -62], [100, -66], [96, -20], [54, -20], [50, -42]], BRICK, -0.12], [[[-26, -56], [-2, -84], [28, -76], [30, -44], [2, -40]], MOSS, 0], [[[-34, -20], [-26, -56], [2, -40], [30, -44], [50, -42], [54, -20]], BLUE, -0.14]];
  for (const [l, m, b] of P) K.poly(sy(l), m, L(K, bd, { ol: 'soft', bias: b, n: 'sphere', sph: [-6, -84 + y, 90, 58] }), 0);
  for (const l of [[[-56, -91], [-38, -88], [-26, -56], [-32, -36]], [[-40, -108], [-38, -88]], [[-38, -88], [-2, -84]], [[-2, -84], [6, -116]], [[-2, -84], [28, -76]], [[28, -76], [46, -99]], [[28, -76], [62, -62]], [[62, -62], [84, -65]], [[62, -62], [50, -42], [52, -36]], [[-26, -56], [-2, -84]], [[-26, -56], [2, -40], [30, -44], [28, -76]], [[30, -44], [50, -42]]]) cross(K, sy(l), 9);
  for (const [l, d] of [[[[-20, -120], [-24, -104], [-16, -92]], -0.24], [[[24, -112], [18, -98], [22, -84]], -0.24], [[[72, -84], [68, -76], [74, -68]], -0.24], [[[-54, -78], [-46, -66], [-48, -44]], -0.26], [[[8, -68], [14, -58], [10, -48]], -0.22]]) K.crease(sy(l), 2, d, gp(cv, bd));
  K.ball(76, -52 + y, 3.4, 3.4, GOLD, { cast: false }); K.dot(76, -52 + y, 1.6, 1.6, '#2a1c1a'); K.ball(-10, -108 + y, 3.4, 3.4, GOLD, { cast: false }); K.dot(-10, -108 + y, 1.6, 1.6, '#2a1c1a'); // 帆の はとめ
  leg(48, BLUE, 0, bk); leg(-42 - st, CREAM, 0, -10 * S.hit + bk);
  // 頭: 低く かまえる
  const hx = -70 - S.hit * 6 + S.wind * 8, hy = -62 + y + S.hit * 14 + S.wind * 12 + dn * 10 + S.breath, H = K.sub(hx, hy, S.hit * -0.12 + S.wind * -0.34 + w * 0.02), op = max(0, S.open);
  const horn = (x, y0, far) => { const G = H.sub(x, y0, far ? 0.24 : 0), b = far ? -0.22 : 0; G.tube([[6, 0], [-6, -13], [-24, -17], [-36, -34]], [6.6, 5.8, 4.2, 0.8], BAMB, { cast: !far, bias: b }); if (!far) for (const [a, c, r] of [[-2, -8, 6.4], [-6, -12.6, 6]]) G.tube([[a - r * 0.5, c + r * 0.7], [a + r * 0.5, c - r * 0.8]], 1.3, RED, { cast: false }); };
  horn(10, -24, 1);
  if (op > 0) H.poly([[-22, 8], [6, 12], [8, 20 + op * 12], [-14, 22 + op * 14], [-24, 16 + op * 6]], VOID, { cast: false }, 3);
  H.poly([[-24, 12 + op * 12], [-4, 14 + op * 6], [16, 8], [14, 22 + op * 6], [-8, 27 + op * 14], [-24, 22 + op * 13]], BLUE, { cast: true, bias: -0.14 }, 3);
  const hd = H.poly([[20, -26], [4, -31], [-14, -25], [-29, -10], [-38, 3], [-37, 14], [-26, 18], [-6, 17], [18, 18], [28, 0]], CREAM, { cast: true, sph: [-6, -8, 36, 30] }, 4);
  H.poly([[-50, -8], [-25, -8], [-20, 24], [-50, 24]], BRICK, L(H, hd, { ol: 'soft', n: 'sphere', sph: [-6, -8, 36, 30] }), 0); H.poly([[-12, -40], [-6, -12], [34, -10], [34, -40]], MUST, L(H, hd, { ol: 'soft', n: 'sphere', sph: [-6, -8, 36, 30] }), 0); cross(H, [[-25, -11], [-23, 2], [-21, 15]], 8, 3.4); cross(H, [[-11, -25], [-6, -12], [10, -11.4], [22, -11]], 8, 3.4);
  for (let i = 0; i < 5; i++) H.ink([[-22 + i * 7, 15], [-21 + i * 7, 20 + op * 11]], 4, '#e8dcc4', 0); // 口の ほどけかけた 糸
  H.ink([[-35, 5], [-31.4, 7.4]], 5, '#4a2220'); H.tube(ring(4.4, 5, -36, 15, 14), 1.2, GOLD, { cast: false });
  const ear = H.poly([[16, -20], [34, -29 + w * 2, 1], [40, -14 + w * 2, 1], [22, -7]], MOSS, { cast: true, bias: 0.04 }, 2); H.crease([[20, -14], [34, -20 + w * 2]], 1.4, -0.3, [ear]); horn(-2, -26, 0);
  if (S.shut || S.hurt) H.ink([[-15, -5], [-9, -2.4], [-3, -5]], 6, '#3a2222'); else button(H, -9, -4, 7, S.wind || S.hit ? RED : PALEW, S.wind || S.hit ? '#f6eedc' : '#b8402e');
}
const tsugiFx = (g, S) => { if (S.hit) for (const [x, y, a] of [[-104, -88, 0.6], [-112, -62, 0.7], [-106, -34, 0.5]]) g.line([[x, y], [x + 30, y + 2]], '#f4ecd8', a, 5); };

// ═════ 糸切り虫 ═════ 糸巻きの 腹に、握りばさみの 大あご。鳴くように 刃を 鳴らして、ぬい目を 切る
function itokiri(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 14, rot: 0.8, fall: 0.02 }).sub(0, -S.hit * 1.4 - dn * 1.6), w = S.sway, y = dn * 9 - S.breath * 1 - S.wind * 4, op = S.hit > 0.7 ? 0 : S.wind ? 0.34 : 0.17 + S.breath * 0.035 - dn * 0.1;
  const leg = (x, kx, fx, far) => { const b = far ? -0.3 : 0.06, h = -28 + y, k = [kx, dn ? -26 : -44 + y * 0.6 - far * 4], e = [fx + (dn ? (fx > 10 ? 12 : -12) : 0), 0]; K.tube([[x, h], k], [2.8, 2], IRON, { cast: false, bias: b }); K.tube([k, [mix(k[0], e[0], 0.6), mix(k[1], e[1], 0.55)], e], [2, 1.5, 0.7], IRON, { cast: false, bias: b + 0.06 }); K.ball(k[0], k[1], 2.8, 2.8, RUST, { cast: false, bias: b }); };
  leg(4, -8, -20 - S.hit * 6, 1); leg(12, 24, 22, 1); leg(22, 48, 62, 1);
  // 腹: 糸巻き
  const B = K.sub(38, -35 + y, -0.24 + w * 0.02 + S.hit * 0.1), coil = (x, r, b) => { B.ball(x, 0, 6.4, r, PALEW, { cast: true, bias: b }); };
  coil(33, 24, -0.2); B.ball(36, 0, 3.4, 13, PALEW, { cast: false, bias: -0.34 }); const id = B.poly([[-20, -17], [-4, -21], [14, -21], [30, -18], [31, 18], [14, 21], [-4, 21], [-20, 17]], BLUE, { cast: true, sph: [2, -5, 34, 24] }, 4); for (let i = 0; i < 10; i++) { const x = -17 + i * 5.1; B.crease([[x + 2, -21], [x + 5 + (i % 3), 0], [x + 1, 21]], 1.2, i % 3 ? -0.26 : 0.26, gp(cv, id)); } B.crease([[-18, 8], [2, -6], [28, -12]], 1.4, 0.3, gp(cv, id)); B.crease([[-16, -10], [6, 6], [28, 9]], 1.4, -0.3, gp(cv, id)); coil(-21, 23, 0.06); { const F = B.ball(-25, 0, 5, 20, PALEW, { cast: false, bias: 0.14 }); grain(B, F, [[[-27, -14], [-28, 0], [-26, 13]], [[-24, -16], [-25, 0], [-24, 16]]]); }
  { const P = [[30, -12], [44, -22 + w * 2], [52, -10], [60 + w * 3, -20], [68 + S.sway2 * 4, -10]]; B.tube(P, 2.6, SHD, { cast: false, bias: -0.3, ol: 'none' }); B.tube(P, 1.7, BLUE, { cast: false, bias: 0.2, ol: 'none' }); } // ほどけた 糸の はし
  leg(0, -18, -36 - S.hit * 12, 0); leg(10, 16, 8, 0); leg(22, 40, 46, 0);
  // むね・頭: 針さしの まるみ
  K.ball(2, -36 + y, 15, 15, BRICK, { cast: true }); for (const a of [-0.9, 0, 0.9]) K.crease([[2 + a * 4, -50 + y], [2 + a * 12, -36 + y], [2 + a * 4, -22 + y]], 1.2, -0.3); for (const [a, l, c] of [[-1.9, 13, '#f0c040'], [-1.35, 15, '#7ac0e8'], [-0.8, 12, '#f4f0e4']]) { const p = [2 + cos(a) * 14, -36 + y + sin(a) * 14], q = [2 + cos(a) * (14 + l), -36 + y + sin(a) * (14 + l)]; K.ink([p, q], 3, '#dfe8ee', 0); K.ball(q[0], q[1], 3, 3, M6([c, c, c, c, '#ffffff', '#ffffff'], '#2a2030'), { cast: false }); }
  const H = K.sub(-16 - S.hit * 4, -40 + y + S.wind * -3, (S.hit ? -0.08 : S.wind ? 0.28 : 0.04) + w * 0.02 - dn * 0.24);
  for (const [a, l, m] of [[-2.1, 40, BLUE], [-1.7, 34, RED]]) H.tube([[0, -9], [cos(a) * l * 0.6 + 4, -9 + sin(a) * l * 0.7], [cos(a) * l - 8 + w * 3, -6 + sin(a) * l * 0.92 + S.hit * 8]], [1.6, 1.3, 0.9], m, { cast: false, bias: 0.16 }); // ひげは 切れた 糸
  // 握りばさみ: 1本の 鉄の 板を 曲げた 形
  const arm = (d, far) => { const T = H.sub(4, 0, d * op * -1), b = far ? -0.16 : 0.06, q = (l) => l.map(([a, c]) => [a, c * d]); T.tube(q([[8, 1], [2, 13], [-12, 18], [-28, 15], [-40, 9]]), [3.6, 4, 4.4, 4, 3.6], IRON, { cast: true, bias: b }); for (let i = 0; i < 4; i++) T.crease(q([[-6 - i * 5, 12.6], [-9 - i * 5, 22]]), 1.4, i % 2 ? 0.24 : -0.3); const id2 = T.poly(q([[-36, 14.6], [-41, 0.4], [-60, -1], [-97, -2, 1], [-74, 12], [-52, 17]]), STEEL, { cast: true, bias: b * 0.5 - (d < 0 ? 0.12 : 0), n: [-0.14, d > 0 ? 0.1 : -0.16] }, 2); T.crease(q([[-40, 6], [-62, 4.6], [-88, 0.6]]), 1.6, 0.5, gp(cv, id2)); T.crease(q([[-42, 13], [-58, 12], [-76, 7]]), 1.6, -0.24, gp(cv, id2)); };
  arm(1, 1); H.ball(0, 0, 12, 11, IRON, { cast: true }); arm(-1, 0); H.ball(7, 0, 5.4, 5.4, RUST, { cast: false });
  if (S.shut || S.hurt) H.ink([[-9, -4], [-5, -2], [-1, -4]], 5, '#f0b850'); else { H.ball(-5.4, -3.4, 4.4, 4.4, GOLD, { cast: false, bias: 0.24 }); H.dot(-6.4, -3.2, 1.8, 2.2, '#2a1620'); H.dot(-4.6, -5.4, 1.1, 1.1, '#fffdf0'); }
}
const itokiriFx = (g, S) => { if (S.hit) { for (const [a, b] of [[-0.5, 26], [0, 32], [0.5, 26]]) g.line([[-116 - cos(a) * 4 + 6, -44 + sin(a) * 10], [-116 + cos(a) * 14 - b * 0.4, -44 + sin(a) * b]], '#f4f8ff', 0.8, 4); } };

// ═════ 夜なべ針 ═════ 長い 針の 足で、布の 上を 音も なく 走る 細い 影。ひたいに、手もとを てらす 小さな 灯を 下げる
function yonabe(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 12, rot: 0.5, fall: 0.02 }), w = S.sway, T = S.idle ? S.t * TAU : 0.6, by = -92 + dn * 52 - S.breath * 2 + S.wind * 12 - S.hit * 4, bx = 6;
  const eyes = [];
  const leg = (hx, kx, ky, fx, far, i) => { const b = far ? -0.3 : 0.04, up = S.idle ? max(0, sin(T + i * 2.1)) * 4 : 0, k = [kx, ky + by + 92 - dn * 20 + up * -0.6], f = [fx + (dn ? (fx > 0 ? 14 : -14) : 0), -up]; if (S.hit && i === 0) { k[0] = -40; k[1] = -118; f[0] = -108; f[1] = -46; } if (S.wind && i === 0) { k[0] = -40; k[1] = -146; f[0] = -62; f[1] = -78; }
    K.tube([[hx + bx, by - 2], [mix(hx + bx, k[0], 0.5), mix(by, k[1], 0.62)], k], [4.4, 3.2, 2.4], SHD, { cast: false, bias: b - 0.04 }); const a = atan2(f[1] - k[1], f[0] - k[0]), l = Math.hypot(f[0] - k[0], f[1] - k[1]), N = K.sub(k[0], k[1], a); N.poly([[-13, 0], [-10, -3], [-2, -3.6], [6, -2.8], [l * 0.6, -2], [l, 0, 1], [l * 0.6, 2], [6, 2.8], [-2, 3.6], [-10, 3]], STEEL, { cast: false, bias: b, n: [-0.1, -0.2] }, 0); N.ink([[-9, 0], [-1, 0]], 5, '#1c1a30', 0); N.crease([[8, -0.8], [l * 0.8, -0.4]], 0.9, far ? 0.1 : 0.5); eyes.push([k[0] - cos(a) * 5, k[1] - sin(a) * 5]); };
  leg(-6, -36, -142, -52, 1, 1); leg(4, 18, -146, 22, 1, 3); leg(14, 54, -138, 78, 1, 5);
  // からだ: 糸巻きのように 細く くびれた 影
  const bd = K.poly([[-20, -7], [-6, -14], [12, -12], [30, -4], [50, 8 + w * 2], [66, 24 + w * 3, 1], [44, 18 + w], [22, 13], [4, 12], [-14, 9]].map((p) => [p[0] + bx, p[1] + by, ...(p[2] ? [1] : [])]), SHD, { cast: true, sph: [0, by - 5, 46, 20] }, 4); for (const [x, d] of [[12, -11], [22, -7.4], [32, -2.6]]) K.crease([[x + bx, d + by], [x + bx - 4, by + 5], [x + bx - 1, by + 13]], 1.4, 0.36, gp(cv, bd));
  sew(K, [[bx - 8, by - 6], [bx + 14, by - 4], [bx + 36, by + 5], [bx + 56, by + 18 + w * 2]], 4.6, '#f0d8a0');
  leg(-8, -58, -132, -84, 0, 0); leg(0, -14, -150, -20, 0, 2); leg(10, 40, -146, 52, 0, 4);
  // 頭: 指ぬきを かぶる
  const H = K.sub(bx - 24 - S.hit * 8 + S.wind * 5, by - 8 + S.hit * 4, -0.12 + w * 0.03 + S.wind * 0.16 - dn * 0.2);
  H.poly([[10, -8], [-4, -13], [-16, -6], [-20, 6], [-13, 16], [0, 15], [11, 7]], SHD, { cast: true, sph: [-6, -2, 19, 17] }, 4); { const id = H.poly([[-19, -7], [-16, -24], [-8, -30], [4, -29], [10, -22], [12, -5], [-3, -2]], GOLD, { cast: true, sph: [-5, -18, 18, 18] }, 3); H.tube([[-20, -6.6], [-4, -1.8], [13, -5]], 2, GOLD, { cast: false, bias: 0.2 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) H.dot(-13 + i * 5 + (r % 2) * 2.2, -11 - r * 5.4 + Math.abs(i - 2) * -0.5, 0.9, 0.9, '#7a5820'); void id; }
  if (S.shut || S.hurt) for (const x of [-13, -3]) H.ink([[x - 3, 5], [x, 6.6], [x + 3, 5]], 4, '#ffdc90'); else for (const [x, l] of [[-13, 3.6], [-2.6, 4]]) { H.ink([[x - l, 4.2 + (S.wind || S.hit ? -1.4 : 0)], [x, 5.6], [x + l, 4.6]], 7, '#ffb84c'); H.ink([[x - l * 0.4, 5], [x + l * 0.5, 5.4]], 4, '#fff4c8', 0); }
  // ひたいの 灯（針金の うでに つるす）
  { const lx = -38 + w * 2 - S.hit * 6, ly = 0 + S.sway2 * 1.5; H.tube([[-8, -27], [-24, -36], [lx, -20 + ly]], [1.4, 1.2, 1], IRON, { cast: false, bias: 0.2 }); const G = H.sub(lx, ly - 14, w * 0.08); G.poly([[-5, -3], [0, -8], [5, -3]], IRON, { cast: false, bias: 0.1 }, 0); G.poly([[-5.4, -3], [5.4, -3], [6, 10], [-6, 10]], M6(['#e88a34', '#f4a848', '#fcc466', '#ffdc90', '#fff0c0', '#fffdee'], '#5a2c14'), { cast: false, bias: 0.24 }, 0); G.ball(0, 4, 2.4, 4, M6(['#fff0c0', '#fff6d8', '#fffdf0', '#ffffff', '#ffffff', '#ffffff'], '#f8c060'), { cast: false, ol: 'none' }); G.ink([[-2.8, -2], [-3, 9]], 2, '#6a3c20', 0); G.ink([[2.8, -2], [3, 9]], 2, '#6a3c20', 0); G.poly([[-7, 9.4], [7, 9.4], [6, 13], [-6, 13]], IRON, { cast: false }, 0); }
  // 針の 穴を つなぐ 1本の 糸
  const E = [eyes[3], eyes[4], eyes[5]].filter(Boolean); if (!dn) for (let i = 0; i < E.length - 1; i++) { const [a, b] = [E[i], E[i + 1]], P = [a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) + 15 + w * 2 - (S.hit && !i ? 10 : 0)], b]; K.tube(P, 0.9, BRICK, { cast: false, bias: 0.3 }); }
}
const yonabeFx = (g, S) => { const by = -92 + S.down * 52 + S.wind * 12, x = S.hit ? -76 : -60 + S.wind * 5; g.ell(x, by - 14, 34, 32, '#ffb050', 0.24, true); g.ell(x, by - 13, 15, 14, '#ffe0a0', 0.34, true); if (S.hit) g.line(curve([[-60, -140], [-96, -110], [-112, -50]], 8), '#eef6ff', 0.6, 5); };

// ═════ 逆さてるてる ═════ 帆の すそに、逆さに つられた てるてる坊主。雨で にじんだ 顔。しずくが 上へ 落ちる
function sakasa(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 8, rot: 0.4, fall: 0 }), w = S.sway, yy = dn * 14 - S.breath * 2 - S.wind * 6;
  const top = [2, -168], tl = w * 0.035 + S.hit * 0.24 - S.wind * 0.2 + S.hurt * -0.16, B = K.sub(top[0], top[1], tl), Y = (v) => v + 168 + yy, q = (l) => l.map(([a, b, c]) => (c ? [a, Y(b), 1] : [a, Y(b)]));
  // 帆の すそ（ちぎれた はし）と、つり糸
  if (!dn) { const id = K.poly([[-58, -182, 1], [-52, -170], [-60, -163, 1], [-40, -165], [-10, -163], [24, -165], [52, -162], [64, -166, 1], [57, -174], [62, -183, 1], [30, -180], [-20, -182]], CREAM, { cast: true, bias: -0.16 }, 2); sew(K, [[-50, -168], [0, -167], [54, -167]], 4, '#5c7694', 4); for (const x of [-36, 2, 40]) { K.ball(x, -173, 3.6, 3.6, GOLD, { cast: false }); K.dot(x, -173, 1.6, 1.6, '#2a1c1a'); } void id; }
  if (!dn) for (const [x, b] of [[-37, -137], [1, -128], [40, -134]]) { const X = x - 1, Z = -5, a = -tl; B.tube([[X * cos(a) - Z * sin(a), X * sin(a) + Z * cos(a)], [x, Y(b)]], 1.1, ROPE, { cast: false }); }
  // うらがわ（おくの すそ）
  B.poly(q([[-40, -138, 1], [-18, -146], [4, -142], [24, -147], [42, -135, 1], [22, -104], [-20, -104]]), INDI, { cast: false, bias: -0.3, n: 'flat' }, 3);
  // すそ → 首（下へ すぼむ）
  const f = (i) => sin((S.idle ? S.t : 0.2) * TAU + i * 1.6) * 2.4, sk = B.poly(q([[-40, -138, 1], [-28, -124 + f(0)], [-14, -118 + f(1)], [1, -128 + f(2), 1], [14, -117 + f(3)], [28, -121 + f(4)], [42, -135, 1], [36, -108], [22, -84], [9, -64], [-9, -64], [-21, -84], [-35, -110]]), CREAM, { cast: true, n: [-0.14, 0.06], sph: [-6, Y(-96), 46, 44] }, 3);
  for (const [l, d, r] of [[[[-28, -122], [-18, -92], [-5, -66]], -0.32, 2.2], [[[-14, -116], [-9, -90], [-2, -66]], 0.24, 1.6], [[[2, -124], [3, -94], [1, -66]], -0.32, 2.2], [[[17, -115], [12, -90], [4, -66]], -0.24, 1.8], [[[31, -118], [20, -90], [7, -66]], -0.34, 2.2], [[[24, -116], [16, -90], [6, -67]], 0.24, 1.4]]) B.crease(q(l), r, d, gp(cv, sk));
  B.poly(q([[12, -108], [27, -106], [23, -91], [11, -93]]), BLUE, L(B, sk, { ol: 'soft' }), 0); sew(B, q([[13, -107], [26, -105], [22, -92], [12, -94], [13, -107]]), 3.4, '#f6eedc', 2); sew(B, q([[-34, -128], [-14, -113], [1, -121], [15, -112], [36, -126]]), 4, '#6c86a4', 3);
  // そで（布の かど）。うつ 時に のびる
  const arm = (d, far) => { const r = S.hit && !far ? 1 : 0, u = S.wind && !far ? 1 : 0, id = B.poly(q([[d * 19, -98], [d * (35 + r * 26), -90 + f(d) - u * 22 - r * 4], [d * (43 + r * 45), -62 + f(d + 1) - u * 54 - r * 10, 1], [d * (39 + r * 26), -68 + f(d + 1) - u * 40 - r * 6], [d * (29 + r * 24), -80 + f(d) - u * 14 + r * 6], [d * 16, -84]]), CREAM, { cast: true, bias: far ? -0.24 : 0.02 }, 3); B.crease(q([[d * 20, -91], [d * (33 + r * 26), -85 + f(d) - u * 20], [d * (40 + r * 40), -70 - u * 44]]), 1.6, -0.3, gp(cv, id)); }; arm(1, 1); arm(-1, 0);
  // 頭
  const H = B.sub(0, Y(-40), w * 0.05 + S.hit * 0.1), hd = H.ball(0, 0, 25, 24, CREAM, { cast: true }); for (const [l, d] of [[[[-9, -23], [-15, -10], [-16, 2]], -0.2], [[[8, -23], [15, -12], [18, 0]], -0.26], [[[2, -24], [3, -17], [1, -12]], -0.2]]) H.crease(l, 1.6, d, gp(cv, hd));
  // 逆さの 顔: 口が 上、目が 下。すみが にじんで 頭の てっぺん（下）へ 流れる
  for (const [x, l, r] of [[-13, 11, 1.5], [-9.4, 15, 1.2], [5, 14, 1.5], [9, 9, 1.2]]) H.poly([[x - r, 5], [x + r, 5], [x + r * 0.7, 5 + l * 0.7], [x, 6 + l], [x - r * 0.7, 5 + l * 0.7]], SHD, L(H, hd, { bias: 0.34, n: 'flat' }), 3);
  H.glow(-11, 6, 6, 4, '#4a4a78', 0.28); H.glow(7, 6, 6, 4, '#4a4a78', 0.28); H.glow(-18, -1, 4, 3, '#e87a68', 0.4); H.glow(14, -1, 4, 3, '#e87a68', 0.4);
  if (S.shut || S.hurt) for (const x of [-11, 7]) H.ink([[x - 5, 4], [x, 1.6], [x + 5, 4]], 6, '#24223e'); else for (const x of [-11, 7]) { H.ball(x, 4, 4.4, 5.2, VOID, { cast: false, ol: 'none' }); H.dot(x - 1.2, 5.8, 1.4, 1.4, '#fffaf0'); }
  const o = S.hit ? 1 : S.wind ? 0.5 : 0; if (o) H.poly([[-10, -9], [-2, -11 - o * 4], [6, -9], [4, -5 + o * 2], [-7, -5 + o * 2]], VOID, { cast: false, ol: 'soft' }, 3); else H.ink([[-10, -10], [-7, -7], [-2, -5.8], [3, -7], [6, -10]], 6, '#24223e'); // 立って いれば 笑った 口
  // 首の ひも
  B.tube(q([[-10, -63], [0, -60.6], [10, -63]]), 3, RED, { cast: true, bias: 0.12 }); for (const d of [-1, 1]) { B.tube(q([[2, -62], [2 + d * 9, -69], [2 + d * 13, -62], [2 + d * 3, -61]]), 1.7, RED, { cast: false, bias: 0.12 }); B.tube(q([[2, -61], [2 + d * 10, -57 + f(d) * 0.3], [2 + d * 15 + w, -51 + f(d + 2) * 0.5]]), [1.7, 1.5, 1.2], RED, { cast: false, bias: 0.12 }); } B.ball(2, Y(-62), 3, 3, RED, { cast: false, bias: 0.16 });
}
const sakasaFx = (g, S) => { const T = S.idle ? S.t : 0.3; for (const [x, y, p] of [[-46, -30, 0], [40, -40, 0.35], [-60, -90, 0.6], [56, -96, 0.85], [18, -6, 0.5]]) { const q = (T + p) % 1, a = min(1, q * 4, (1 - q) * 4) * 0.85, Y = y - q * 34; g.line([[x, Y - 1], [x, Y + 8]], '#a8dcf8', a * 0.6, 3); g.ell(x, Y - 2, 2.2, 2.8, '#dff4ff', a); } if (S.hit) g.line(curve([[-40, -120], [-92, -96], [-104, -60]], 8), '#f8f4e8', 0.5, 5); };

// ═════ 綱ねずみ ═════ 巻いた 綱に すみついた のでは なく、綱が ねずみに なった。しっぽの 先は、投げ綱の 重い 結び玉
function nezu(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 14, rot: 0.6, fall: 0.02 }).sub(0, -1 - S.hit * 1.2 - dn * 1), w = S.sway, y = dn * 1 - S.breath * 1.2 + S.wind * 1, cx = 22, cy = -40 + y;
  // しっぽと 結び玉
  const e = S.hit ? [-58, -122] : S.wind ? [96, -122] : dn ? [96, -16] : [70 + w * 4, -112 + S.sway2 * 3], P = S.hit ? [[56, -26 + y], [92, -60], [62, -118], [4, -132], e] : S.wind ? [[56, -26 + y], [88, -34], [100, -72], [84, -100], e] : dn ? [[56, -26 + y], [78, -14], [84, -8], e] : [[56, -24 + y], [90, -22], [100, -58], [76, -80], e]; rope(K, P, [6, 5, 4], ROPE, { cast: true, bias: -0.06 });
  { const T = K.sub(e[0], e[1], S.hit * -0.5 + w * 0.1); T.ball(0, 0, 14, 13, ROPE, { cast: true }); for (const [l, m] of [[[[-13, -4], [0, -9], [13, -4]], 0], [[[-14, 1], [0, -3], [14, 1]], 0], [[[-13, 6], [0, 3], [13, 6]], 0]]) { void m; rope(T, l, 2.8, ROPE); } for (const x of [-5, 0.4, 5.8]) rope(T, [[x - 1, -8], [x + 0.6, 0], [x, 9]], 2.6, ROPE, { bias: 0.12 }); }
  // うしろ足（おく）
  const foot = (x, l, far) => { const b = far ? -0.26 : 0; for (const [d, h] of [[-l, -1], [-l * 0.8, -4.4], [-l * 0.62, -7.4]]) K.tube([[x + 4, -6], [x + d * 0.5, -6 + h * 0.4], [x + d, h - 0.6]], [3.4, 2.6, 0.9], PALEW, { cast: false, bias: b }); rope(K, [[x + 5, -10], [x - 3, -7]], 4.6, ROPE, { bias: b - 0.05 }); };
  foot(38, 15, 1); foot(-22 - S.hit * 10, 13, 1);
  // からだ: きちんと 巻いた 綱
  const bd = K.ball(cx, cy, 46, 39, so(['#4a3a28', '#6a563a', '#8c744e', '#a88e64', '#c6ae84', '#e6d4ac'], '#281e14'), { cast: true }); void bd; const sp = []; for (let i = 0; i <= 62; i++) { const t = i / 62, a = -0.4 + t * TAU * 3.55, r = mix(1, 0.06, t); sp.push([cx + cos(a) * 43 * r - t * 5, cy + sin(a) * 36 * r - t * 1]); } { const seg = 9; for (let i = 0; i < sp.length - 1; i += seg) { const l = sp.slice(i, min(sp.length, i + seg + 1)); if (l.length < 3) continue; const a = i / 62 * TAU * 3.55 - 0.4 + 0.5; rope(K, l, 5.9 - i / 62 * 0.9, ROPE, { bias: -cos(a) * 0.1 - sin(a) * 0.12, ol: 'line' }); } }
  // 巻きを とめる 赤い 布
  { const b = K.tube([[cx + 13, cy - 37], [cx + 21, cy - 18], [cx + 19, cy + 2]], [5, 6, 5.4], BRICK, { cast: true }); K.crease([[cx + 12, cy - 34], [cx + 19, cy - 16], [cx + 17, cy]], 1, -0.3, [b]); } for (const d of [-1, 1]) K.poly([[cx + 19, cy + 1], [cx + 19 + d * 9, cy - 5], [cx + 19 + d * 11, cy + 4], [cx + 19, cy + 4]], BRICK, { cast: false, bias: d * -0.06 }, 2); K.poly([[cx + 17, cy + 3], [cx + 21, cy + 3], [cx + 25 + w, cy + 18, 1], [cx + 18 + w, cy + 16, 1]], BRICK, { cast: false, bias: -0.1 }, 0); K.ball(cx + 19, cy + 2, 3.6, 3.6, BRICK, { cast: false });
  foot(44, 18, 0);
  // 頭
  const H = K.sub(-32 - S.hit * 12 + S.wind * 8, -46 + y + S.hit * 4 + dn * 22, S.wind * 0.3 - S.hit * 0.16 + w * 0.025 - dn * 0.14), op = max(0, S.open);
  const ear = (x, y0, r, far) => { const b = far ? -0.24 : 0.02; H.ball(x, y0, r * 0.84, r, M6(['#5a2c2c', '#7c403a', '#a05a4c', '#bc7a64', '#d8a088', '#f4ccb4'], '#30161a'), { cast: !far, bias: b - 0.06 }); rope(H, ring(r * 0.86, r * 1.04, x, y0, 14), 3.3, ROPE, { bias: b }); }; ear(12, -27 - S.ear * 2, 14, 1);
  H.poly([[-36, 10], [-10, 12], [8, 8], [4, 19 + op * 5], [-14, 20 + op * 12], [-30, 15 + op * 10]], PALEW, { cast: false, bias: -0.2 }, 3); if (op > 0) H.poly([[-32, 9], [-8, 11], [-8, 16 + op * 6], [-26, 14 + op * 7]], VOID, { cast: false, ol: 'none' }, 2);
  const hd = H.poly([[-49, 4], [-44, -3], [-28, -14], [-8, -24], [12, -23], [23, -8], [20, 10], [0, 15], [-26, 13], [-45, 10]], ROPE, { cast: true, sph: [-6, -8, 40, 26] }, 4);
  for (let i = 0; i < 9; i++) { const x = -42 + i * 7; H.crease([[x + 5, -18 - i], [x - 1 - i * 0.3, -1], [x + 5, 16]], 1.5, -0.34, gp(cv, hd)); H.crease([[x + 7.4, -18 - i], [x + 1.4 - i * 0.3, -1], [x + 7.4, 16]], 1.2, 0.26, gp(cv, hd)); for (let j = 0; j < 4; j++) H.crease([[x + 2, -13 + j * 7], [x + 6, -9.6 + j * 7]], 0.7, -0.24, gp(cv, hd)); }
  for (const x of [-37, -31.6]) H.poly([[x - 2.8, 9], [x + 2.6, 9.6], [x + 2.2, 20], [x - 2, 19.4]], CREAM, { cast: false }, 0); // 前歯
  ear(2, -24 - S.ear2 * 2, 16, 0);
  H.ball(-49, 2, 4.6, 4.2, BRICK, { cast: false }); H.dot(-50.4, 0.6, 1.2, 1, '#fff0e0');
  for (const [a, l] of [[-0.5, 22], [-0.12, 26], [0.26, 23]]) H.tube([[-34, 4], [-34 + cos(a) * l * 0.6, 4 + sin(a) * l * 0.6 + w], [-34 + cos(a) * l, 4 + sin(a) * l + w * 2 + 3]], [1, 0.8, 0.4], CREAM, { cast: false }); // ひげ（ほつれ）
  if (S.shut || S.hurt) H.ink([[-23, -5], [-18, -2.6], [-13, -5]], 6, '#2a1a1c'); else { H.ball(-18, -5, 5.6, 5.8, VOID, { cast: false }); H.dot(-19.6, -7.2, 1.9, 1.9, '#ffffff'); H.dot(-16.6, -2.6, 1.3, 1.1, '#f0a850'); if (S.wind || S.hit) H.ink([[-27, -11], [-19, -11.4], [-12, -14]], 5, '#3a281e'); }
  // 前足: ほつれた 綱の 指
  { const ax = -30 - S.hit * 20 + S.wind * 4, ay = dn ? -5 : S.hit ? -16 : -10 - S.wind * 12; rope(K, [[-12, -24 + y], [-24 - S.hit * 6, -20 + y * 0.5], [ax, ay]], [6, 5], ROPE, { cast: true }); for (const [d, h] of [[-12, 8], [-14, 4], [-12, 0]]) K.tube([[ax + 1, ay + 1], [ax + d * 0.6, ay + h * 0.5], [ax + d, min(-0.6, ay + h)]], [2.8, 2.2, 0.8], PALEW, { cast: false }); }
}
const nezuFx = (g, S) => { if (S.hit) { g.line(curve([[100, -90], [60, -146], [-10, -154], [-62, -126]], 8), '#f4e8c8', 0.55, 6); } };

// ═════ 灯のぬけがら ═════ 灯食いに 吸われた あと。消えた 角灯に、火の 形の 皮だけが しがみついて いる（せなかが 割れて、中は からっぽ）
function nuke(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 10, rot: 0.6, fall: 0.03 }).sub(0, -S.hurt * 1.6 - S.hit - dn * 1.4), w = S.sway, y = dn * 22 - S.breath * 1, tl = S.hit * -0.16 + S.wind * 0.14 + dn * 0.1;
  // 角灯: かたむいて 立つ。ガラスは われて、しんは 黒い
  const G = K.sub(8, 0, 0.05); G.poly([[-26, -8], [26, -8], [30, 0], [-30, 0]], IRON, { cast: true }, 0); G.poly([[-21, -46], [21, -46], [22, -8], [-22, -8]], VOID, { cast: false, bias: 0.3 }, 0); G.poly([[-5, -22], [5, -22], [6, -8], [-6, -8]], CREAM, { cast: false, bias: -0.24 }, 0); G.tube([[-3, -22], [-5, -18], [-5, -14]], 1.8, CREAM, { cast: false }); G.ink([[0, -22], [1, -28], [-1.4, -32]], 5, '#1a1418'); G.dot(-1.4, -32.6, 1.4, 1.4, '#ff7a30');
  for (const l of [[[-20, -45], [-8, -45], [-13, -34], [-9, -27], [-20, -16]], [[20, -44], [20, -22], [13, -28], [15, -36], [9, -44]], [[-20, -9], [-20, -13], [-12, -9]]]) { G.poly(l, C18M.GLASS, { cast: false, bias: 0.24 }, 0); } G.ink([[-17, -42], [-17, -30]], 3, '#eafff6', 0);
  for (const x of [-21.6, 21.6]) G.tube([[x, -46], [x, -8]], 2.6, IRON, { cast: false, bias: x > 0 ? -0.14 : 0.12 }); G.tube([[-22, -27], [22, -26]], 1.3, IRON, { cast: false }); G.poly([[-28, -46], [28, -46], [18, -58], [-18, -58]], IRON, { cast: true }, 0); for (const x of [-12, 0, 12]) G.ink([[x - 3, -51], [x + 3, -51]], 5, '#14161c', 0); G.ball(0, -59, 9, 3.4, IRON, { cast: false }); for (const [a, b] of [[-26, -3], [18, -52], [22, -30]]) G.ball(a, b, 2.4, 1.8, RUST, { cast: false, ol: 'none' });
  // 火の 皮: セミの ぬけがらの ように、すけた あめ色
  const B = K.sub(4, -62 + y * 0.7, tl + w * 0.03), f = (i) => sin((S.idle ? S.t : 0.2) * TAU + i * 1.5) * 2.2;
  B.poly([[8, -4], [30, -22], [30, -52], [16, -74], [2, -52], [0, -20]], VOID, { cast: false, bias: 0.2 }, 3); // 中の からっぽ（割れ目の おく）
  const bk = B.poly([[14, 2], [30, -8], [41, -30], [38, -56 + f(1)], [28, -78], [33 + f(2), -98, 1], [18, -82], [24, -60], [27, -38], [20, -16]], HUSK, { cast: true, bias: -0.24 }, 3); for (const y0 of [-22, -38, -54]) B.crease([[23, y0 + 4], [32, y0], [40, y0 + 2]], 1.6, -0.36, gp(cv, bk));
  const fr = B.poly([[14, 3], [-10, 4], [-28, -8], [-35, -30], [-30, -52], [-16, -72], [-12, -94 + f(0)], [-20 + f(3), -114 + f(0), 1], [2 + f(1) * 0.6, -100], [13, -80, 1], [8, -70, 1], [15, -58, 1], [8, -46, 1], [15, -32, 1], [9, -18, 1]], HUSK, { cast: true, sph: [-12, -40, 34, 56] }, 3);
  for (const [l, d, r] of [[[[-33, -24], [-16, -18], [10, -22]], -0.32, 1.7], [[[-34, -21], [-16, -15], [9, -19]], 0.34, 1.2], [[[-27, -8], [-10, -4], [11, -8]], -0.3, 1.6], [[[-13, -92], [-8, -80], [4, -76]], -0.26, 1.4], [[[-8, -106], [-4, -92], [6, -82]], 0.34, 1.4], [[[-26, -58], [-12, -66], [6, -62]], -0.26, 1.5]]) B.crease(l, r, d, gp(cv, fr)); B.glow(-4, -92, 10, 16, '#fff4d0', 0.34); B.glow(-20, -14, 12, 8, '#fff0c0', 0.26);
  B.tube([[14, 2], [9, -18], [15, -32], [8, -46], [15, -58], [8, -70], [13, -80]], 1.1, M6(['#f4d69a', '#fae4b4', '#fff0d0', '#fff8e4', '#ffffff', '#ffffff'], '#6e4420'), { cast: false }); // 割れた ふち
  // 頭: 目は 横へ はり出した まるい 皮だけ（中は からっぽ）。まん中に、口の すじ
  const on = S.wind || S.hit; for (const [x, r, b] of [[-31, 8.4, 0.06], [5, 7.6, -0.1]]) { const e = B.ball(x, -50, r, r * 0.94, HUSK, { cast: true, bias: b + 0.1 }); if (S.shut || S.hurt) B.crease([[x - r * 0.6, -50], [x, -47.6], [x + r * 0.6, -50]], 1.6, -0.5, [e]); else { B.ball(x, -49.4, r * (on ? 0.6 : 0.74), r * (on ? 0.62 : 0.72), on ? M6(['#c84c1c', '#e86c28', '#f89040', '#ffb860', '#ffdc98', '#fff4d0'], '#5a200c') : HUSK, { cast: false, ol: on ? 'soft' : 'none', bias: on ? 0.1 : -0.46 }); B.ink([[x - r * 0.5, -53.4], [x + r * 0.06, -55]], 4, '#fff0c8', 0); } }
  const m = B.poly([[-22, -48], [-13, -52], [-5, -48], [-7, -34], [-12, -25 + max(0, S.open) * 5, 1], [-18, -34]], HUSK, { cast: true, bias: 0.12 }, 3); for (let i = 0; i < 4; i++) B.crease([[-21 + i, -45 + i * 4], [-13, -43 + i * 4], [-6 - i * 0.7, -45 + i * 4]], 1.1, -0.44, gp(cv, m)); B.crease([[-13, -50], [-12.6, -30]], 0.9, 0.34, gp(cv, m));
  for (const [x, a] of [[-22, -0.5], [-4, 0.4]]) B.tube([[x, -56], [x + a * 14, -66], [x + a * 26, -70 + w * 2]], [1.5, 1, 0.5], HUSK, { cast: false, bias: 0.1 }); // みじかい ひげ
  // しがみつく 足。前の 1本は 土を ほる 鎌の 形
  const seg = (P, R, b, o = {}) => { for (let i = 0; i < P.length - 1; i++) { B.tube([P[i], [mix(P[i][0], P[i + 1][0], 0.5), mix(P[i][1], P[i + 1][1], 0.5)], P[i + 1]], [R[i], R[i] * 0.96, R[i + 1]], HUSK, { cast: i < 1 || !!o.cast, bias: b }); } };
  seg([[14, -8], [30, -4], [25, 13]], [4.4, 3.4, 0.6], -0.1); seg([[-8, -4], [-22, 0], [-13, 14]], [4.6, 3.6, 0.6], -0.02);
  { const h = S.hit, u = S.wind, a = [-24, -20], k = h ? [-50, -34] : u ? [-44, -40] : [-43, -20], e = h ? [-80, -16] : u ? [-52, -72] : [-37, 8], an = atan2(e[1] - k[1], e[0] - k[0]), ln = Math.hypot(e[0] - k[0], e[1] - k[1]); seg([a, k], [6, 6.4], 0.08); const T = B.sub(k[0], k[1], an), id = T.poly([[-5, -5], [6, -7.4], [ln * 0.6, -5], [ln + 3, 1, 1], [ln * 0.62, 3.4], [ln * 0.5, 7, 1], [ln * 0.36, 4.4], [ln * 0.24, 8.4, 1], [ln * 0.1, 5.4], [-4, 5]], HUSK, { cast: true, bias: 0.1 }, 2); T.crease([[0, -2], [ln * 0.8, -1]], 1.2, 0.4, gp(cv, id)); }
}
const nukeFx = (g, S) => { const T = S.idle ? S.t : 0.35; for (const [x, y, p, r] of [[-12, -168, 0, 7], [4, -164, 0.33, 6], [-20, -160, 0.66, 5]]) { const q = (T + p) % 1, a = min(1, q * 3, (1 - q) * 2) * 0.32; g.ell(x + sin(q * 5 + p * 6) * 6, y - q * 22 + S.down * 30, r + q * 5, r * 0.8 + q * 4, '#c8c4cc', a, true); } g.ell(6, -32, 14, 12, '#ff7a30', 0.12 + (S.wind || S.hit ? 0.2 : 0), true); if (S.hit) for (const [x, y, r] of [[-88, -76, 9], [-100, -60, 7], [-84, -56, 6]]) { g.ell(x, y, r, r, '#ff9040', 0.4, true); g.ell(x, y, r * 0.4, r * 0.4, '#ffe8a0', 0.8); } };

const M = (size, pad, kind, paint, over) => ({ size, u: 2, pad, kind, paint, over });
export const C18C = {
  c18c_tsugi: M([112, 74], [14, 6], 'bite', tsugi, tsugiFx), c18c_itokiri: M([100, 44], [22, 12], 'bite', itokiri, itokiriFx), c18c_yonabe: M([100, 82], [16, 8], 'swing', yonabe, yonabeFx),
  c18c_sakasa: M([80, 92], [22, 6], 'cast', sakasa, sakasaFx), c18c_nezu: M([108, 66], [14, 16], 'bite', nezu, nezuFx), c18c_nuke: M([72, 92], [24, 10], 'cast', nuke, nukeFx),
};
