// 第5部 第2章 第2幕「火の山」の 魔物 4ひき（第157回）。ボスは mon-fine-c16b-boss.js
//   スミッコ（すみの子。すみっこが 好き・はずかしがり）・アカリトカゲ（背中に 赤い 水晶）・ポンガン（ぽんっと はねる 丸い 岩。はじけると おどろく）・ヒノコガ（羽の ふちが 赤く 光る ガ）
import { C15M, stand, E } from './c15d-kit.js';
import { flush, flame, HOT } from './mon-fine-c16a.js';

const { MAW, TON, so } = C15M, LINE = '#2a1a30', TAU = Math.PI * 2, mirr = (l) => [...l, ...l.slice().reverse().filter(([x]) => x).map(([x, y]) => [-x, y])];
const COAL = so(['#1e1a2c', '#2e283e', '#423a54', '#5c5270', '#82789a', '#c0b8d4'], '#100c1a'), EMB = so(['#d8401c', '#f46a28', '#ff9a40', '#ffc664', '#ffeca4', '#ffffff'], '#7a2018'), CHIP = so(['#3a2c3c', '#544054', '#74586c', '#987c8c', '#c4acb8', '#f0e4ea'], '#1e1424');

// ═════ スミッコ ═════ 岩の すみに くっついて、はんぶん かくれる すみの 子。頭の てっぺんに 小さな 火
function coal(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 5, rot: 0.6 }), hide = S.idle ? 1.4 + S.sway * 1.6 : S.wind ? 5 : S.hit ? -4 : 0, y = -23 - S.breath * 0.8 + S.wind * 2 + dn * 1, B = K.sub(-4 + hide, y, S.idle ? 0.05 : dn * 0.16);
  // かくれる 岩（うしろ）
  K.poly([[8, -1.4], [6, -30], [12, -52], [22, -60], [33, -54], [37, -30], [36, -1.4]], CHIP, {}, 0); const rk = cv.cur; for (const l of [[[12, -50], [18, -34], [8, -22]], [[22, -58], [26, -40], [36, -32]], [[18, -34], [26, -40]], [[24, -22], [30, -14], [28, -4]]]) K.crease(l, 1.1, -0.26, [rk]);
  // 足
  for (const d of [-1, 1]) K.ball(-4 + hide * 0.5 + d * 8, -3.6, 6, 3, COAL);
  // 頭の 火
  if (!dn) { flame(B, -1, -20, 17 + S.breath * 2 + S.hit * 5, S.sway * 0.12, HOT, EMB, S.sway * 2); } else for (const [x, yy, r] of [[0, -24, 2.6], [3, -30, 2]]) B.ball(x, yy, r, r * 0.8, CHIP, { cast: false });
  // かくばった 体
  const id = B.poly([[-20, 6], [-21, -8], [-14, -18], [-2, -22], [12, -19], [20, -9], [21, 7], [14, 18], [0, 21], [-14, 18]], COAL, { sph: [-4, -3, 25, 24] }, 2);
  for (const l of [[[-14, -18], [-9, -11], [-21, -6]], [[12, -19], [13, -10], [20, -8]], [[14, 18], [12, 11], [21, 6]]]) B.crease(l, 1, 0.22, [id]);
  for (const l of [[[-17, 14], [-11, 11], [-9, 16], [-4, 14]], [[9, -17], [6, -13], [10, -11]], [[17, 0], [13, 3], [16, 7]]]) B.tube(l, [1.2, 1.6, 1], EMB, { ol: 'soft', cast: false, clip: id });
  // 顔: うわめづかい・まっかな ほっぺ
  for (const d of [-1, 1]) { flush(B, d * 13.4, 6, 5.4, 3.8, 1, '#ff5a4a'); for (const q of [-1.8, 0.6, 3]) B.ink([[d * 13.4 + q, 4.6], [d * 13.4 + q - 1.2, 7.4]], 2, '#ffa090', 0); E(B, S, d * 7, -2, 10.4, 12, d, { iris: ['#7a2414', '#f48434', '#fff0a0'], lid: 0.08, tilt: -0.22, look: [S.idle ? -0.3 : -0.1, -0.12] }); }
  if (S.open > 0.2) { B.poly([[-4.4, 6.6], [0, 7.6], [4.4, 6.6], [3, 11.4 + S.open], [-3, 11.4 + S.open]], MAW); B.ball(0, 11 + S.open * 0.5, 2.2, 1.2, TON, { ol: 'none', clip: cv.cur, cast: false }); } else B.ink([[-2.6, 8.4], [-1, 7.4], [0.8, 8.6], [2.6, 7.6]], 3, '#120c1a');
  // 手: もじもじ（ふだんは 口もとで ゆびを 合わせる）・右手は 岩を つかむ
  const a = S.hit ? [-25, 0] : S.wind ? [-13, 8] : [-4.4 + S.sway * 0.6, 14]; B.ball(a[0], a[1], 5, 4.6, COAL); B.ball(S.hit ? 20 : S.idle ? 4.4 - S.sway * 0.6 : 22, S.hit ? 6 : S.idle ? 14 : 2, 5, 4.6, COAL);
}
const sparks = (l) => (g, S) => { for (const [x, y, p] of l) { const q = ((S.idle ? S.t : 0.35) + p) % 1; g.ell(x + Math.sin(q * 7) * 2.4, y - q * 30, 1.3, 1.3, q < 0.5 ? '#ffe070' : '#ff9040', 0.95 * (1 - q)); } };

// ═════ アカリトカゲ ═════ 左むき。せなかに 赤い 水晶の 林。しっぽの 先にも ひとつ
const LIZ = so(['#6a3a52', '#8e5264', '#b87478', '#dc9c8c', '#f8c8ac', '#fff0dc'], '#381c30'), LIZB = so(['#c49484', '#e0b49c', '#f6d6b8', '#ffeed8', '#fffaf0', '#ffffff'], '#6c4440'), CRY = so(['#701030', '#a01a38', '#cc2c40', '#ee4a48', '#ff8468', '#ffe0c8'], '#440a24');
const crystal = (K, x, y, a, h, w, S) => { const Q = K.sub(x, y, a), id = Q.poly([[-w, 4], [-w * 1.05, -h * 0.62], [-w * 0.1, -h], [w, -h * 0.66], [w * 0.9, 4]], CRY, { cast: false }, 0); Q.poly([[-w * 1.1, 6], [-w * 1.1, -h * 0.62], [-w * 0.1, -h * 1.02], [-w * 0.2, -h * 0.58], [-w * 0.3, 6]], CRY, { ol: 'none', clip: id, cast: false, bias: 0.2 }, 0); Q.poly([[w * 0.4, 6], [w * 0.36, -h * 0.6], [-w * 0.1, -h * 1.02], [w * 1.2, -h * 0.66], [w * 1.1, 6]], CRY, { ol: 'none', clip: id, cast: false, bias: -0.24 }, 0); void S; };
function lizard(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 12, rot: 0.6 }), lo = S.wind * 3 + dn * 8, y = -21 - S.breath * 0.7 + lo, B = K.sub(0, y, 0), w = S.sway;
  // しっぽ
  B.tube([[16, 1], [30, 6 - lo * 0.4], [42, 2], [47, -10 + w * 2], [41, -19 + w * 3]], [9.4, 7.4, 5.4, 4, 2.6], LIZ, { root: true }); crystal(K, 40, y - 18 + w * 3, -0.5 + w * 0.08, 13, 3.6, S);
  // おくの 足
  const leg = (x, d, far) => { const f = d < 0 && S.hit && !far ? -10 : 0; K.tube([[x, y + 5], [x + d * 6 + f * 0.5, -11 + f * 0.5], [x + d * 3 + f, -5 + f * 0.4]], [6, 5, 4.4], LIZ, { bias: far ? -0.2 : 0, ol: 'soft' }); for (const q of [-1, 0, 1]) K.ball(x + d * 3 + f - 2 + q * 3.4, -3.4 + f * 0.4 + Math.abs(q) * 0.3, 2.7, 2.2, LIZ, { bias: far ? -0.2 : 0 }); };
  leg(-10, -1, true); leg(19, 1, true);
  // せなかの 水晶（うしろ）
  for (const [x, yy, a, h, z] of [[-3, -11, -0.32, 19, 5], [10, -13, 0.12, 25, 6], [21, -8, 0.56, 17, 5]]) crystal(B, x, yy, a, h + S.breath, z, S);
  // 体
  const id = B.poly([[-19, 2], [-17, -9], [-6, -14], [10, -14], [22, -8], [26, 2], [19, 10], [2, 12], [-13, 10]], LIZ, { sph: [0, -5, 28, 18] }, 5); B.poly([[-22, 6], [-8, 5], [10, 6], [28, 4], [20, 16], [-16, 16]], LIZB, { ol: 'none', clip: id, cast: false }); for (const [x, yy, r] of [[-8, -5, 2.4], [2, -8, 1.9], [17, -3, 2.4], [9, -1, 1.6]]) B.ball(x, yy, r, r * 0.8, CRY, { ol: 'soft', cast: false });
  for (const [x, yy, a, h, z] of [[3, -11, -0.16, 14, 4.4], [16, -9, 0.4, 12, 4]]) crystal(B, x, yy, a, h, z, S);
  leg(-13, -1, false); leg(15, 1, false);
  // 頭（大きい）
  const H = K.sub(-25 - S.hit * 3, y - 11 + S.wind * 2 + dn * 7, w * 0.04 - S.hit * 0.1), op = S.open;
  if (op > 0.2) { H.poly([[-16, 5], [-4, 8], [8, 6], [4, 12 + op * 3], [-8, 14 + op * 3], [-14, 10 + op * 3]], MAW); H.ball(-6, 12 + op * 2, 5, 2.2, TON, { ol: 'none', clip: cv.cur, cast: false }); }
  crystal(H, 9, -12, 0.5, 11, 3.4, S); crystal(H, 2, -15, 0.06, 12, 3.6, S);
  const hd = H.poly([[-20, 5], [-21.4, -1], [-17, -7], [-10, -14], [1, -17], [12, -13], [17, -3], [14, 7], [3, 12], [-11, 11.6]], LIZ, { sph: [-4, -5, 23, 18] }, 5); H.poly([[-28, 4], [-14, 4], [-2, 6], [18, 4], [14, 18], [-22, 18]], LIZB, { ol: 'none', clip: hd, cast: false });
  H.poly([[-6, -13.6], [-3, -10], [-6, -6.4], [-9, -10]], CRY, { cast: false }, 0);
  for (const [x, yy] of [[-19, 0], [-15.4, -1.6]]) H.dot(x, yy, 0.8, 0.7, '#5a2438'); flush(H, 7.4, 4.4, 5, 3.2, 0.95, '#ff5a60'); flush(H, -15, 4, 3, 2.2, 0.8, '#ff5a60');
  E(H, S, -11.4, -3.6, 7, 9.6, -1, { iris: ['#6a1430', '#e84c5c', '#ffd4b0'], lid: 0.06, tilt: -0.08 }); E(H, S, 1.4, -3.4, 10, 11.4, 1, { iris: ['#6a1430', '#e84c5c', '#ffd4b0'], lid: 0.06, tilt: -0.08 });
  if (op <= 0.2) H.ink([[-17.4, 5], [-12, 8], [-4, 8], [2, 5]], 4, LINE);
}
const glint = (g, S) => { const T = S.idle ? S.t : 0.2; for (const [x, y, p] of [[8, -62, 0], [-22, -56, 0.4], [40, -52, 0.7]]) g.star(x, y, 1.4 + 2.6 * Math.abs(Math.sin((T + p) * Math.PI)), '#ffd0c0', 0.95); if (S.hit) for (const y of [-18, -26, -34]) g.line([[-60, y], [-53, y + 1]], '#ffffff', 0.9, 3); };

// ═════ ポンガン ═════ ぽんっと はねる 丸い 岩。ふたの ように 上が あいて、中の 赤い 火が 見える。はじけて じぶんが いちばん おどろく
const PUM = so(['#3c2a3a', '#5a3c48', '#7c5458', '#a47468', '#d0a08a', '#f4d8c0'], '#201220');
function popper(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 8, rot: 0.8 }), hop = S.idle ? Math.max(0, S.sway) * 9 : S.hit ? 16 : 0, sq = S.wind ? 0.86 : S.hit ? 1.08 : 1 + (S.idle ? S.sway * 0.035 : 0), pop = S.hit ? 1 : S.hurt ? 0.6 : S.idle && S.sway > 0.6 ? 0.34 : 0, y = -24 * sq - hop - 1.6 - dn * -1, B = K.sub(0, y, dn * 0.2 + (S.idle ? S.sway * 0.05 : 0)), X = (l) => l.map(([a, b]) => [a / sq, b * sq]);
  // とぶ 時は 足が のびる
  for (const d of [-1, 1]) { if (hop > 2) B.tube([[d * 9, 18 * sq], [d * 10, 23 * sq]], [3.4, 3], PUM); B.ball(d * 10, (hop > 2 ? 25 : 20) * sq, 6.4, 3.4, PUM); }
  // 中の 火
  if (pop) { B.poly([[-15, -15 * sq], [15, -15 * sq], [13, -26 - pop * 4], [0, -30 - pop * 6], [-13, -26 - pop * 4]], EMB, { cast: false }, 4); if (S.hit) for (const [x, h, a] of [[-9, 19, -0.4], [0, 26, 0], [9, 19, 0.4]]) flame(B, x, -23, h, a, HOT, EMB); }
  const id = B.poly(X([[-23, 4], [-22, -8], [-17, -15], [17, -15], [22, -8], [23, 4], [17, 17], [0, 22], [-17, 17]]), PUM, { sph: [-4, -4, 28, 26] }, 3);
  for (const l of [[[-23, 2], [-17, 5], [-18, 12], [-12, 17]], [[21, -8], [17, -3], [20, 4]], [[6, 21], [9, 15], [15, 14]]]) B.tube(X(l), [1.4, 1.8, 1.2], EMB, { ol: 'soft', cast: false, clip: id }); for (const l of [[[-20, -9], [-14, -6]], [[12, 10], [18, 8]]]) B.crease(X(l), 1, -0.22, [id]);
  // ふた（とび上がる）
  { const T = B.sub(pop * 3, (-14 - pop * 15) * (pop ? 1 : sq), pop * 0.3); if (!pop) B.tube(X([[-18, -14], [0, -11.6], [18, -14]]), [1.4, 2, 1.4], EMB, { ol: 'soft', cast: false }); T.poly([[-19, 0], [-15, -8], [-5, -12.6], [7, -12], [16, -7], [19, 0], [10, 2.6], [0, 1], [-10, 2.8]], PUM, { sph: [-4, 0, 23, 16] }, 2); T.crease([[-6, -11], [-3, -6], [-8, -2]], 1, -0.24, [cv.cur]); T.poly([[-3, -12], [0, -18], [4, -12]], PUM, { cast: false }, 3); }
  // 顔: まんまるの 目・まるい 口
  for (const d of [-1, 1]) { flush(B, d * 15.4, 7, 5, 3.4, 0.95, '#ff5038'); const e = S.hit || pop > 0.3 ? 13 : 10.8; if (S.hit) { B.ball(d * 8, -2, 6.4, 7, so(['#e0d4d8', '#f0e8ea', '#ffffff', '#ffffff', '#ffffff', '#ffffff'], '#2a1a30'), { cast: false }); B.dot(d * 8, -1.6, 2, 2.3, LINE); } else E(B, S, d * 8, -2, e, e * 1.1, d, { iris: ['#5c1a14', '#f07830', '#fff0a0'], lid: 0.04, tilt: -0.06, look: [-0.08, -0.04] }); }
  if (S.hit || S.hurt || pop > 0.3) { B.ball(0, 9.6, 3.6, 4.2, MAW); B.ball(0, 11.6, 2.2, 1.6, TON, { ol: 'none', clip: cv.cur, cast: false }); } else if (S.wind) { B.ink([[-4, 8], [-1.4, 6.6], [1.4, 8.6], [4, 7]], 4, LINE); } else B.ink([[-4, 7], [0, 9.8], [4, 7]], 4, LINE);
  // 手
  for (const d of [-1, 1]) { const a = S.hit ? [d * 28, -12] : hop > 4 ? [d * 27, -6] : S.wind ? [d * 20, 12] : [d * 25, 6]; B.ball(a[0], a[1], 5.2, 4.8, PUM); }
}
const pops = (g, S) => { sparks([[-24, -40, 0], [24, -44, 0.5]])(g, S); if (S.hit) for (let i = 0; i < 8; i++) { const a = -2.8 + i * 0.36; g.ell(Math.cos(a) * 32, -56 + Math.sin(a) * 26, 1.8, 1.8, i % 2 ? '#ffe070' : '#ff9040', 0.95); } };

// ═════ ヒノコガ ═════ 正面むき。4まいの 大きな 羽の ふちが 赤く 光る。ふわふわの えりまき、くしの ような しょっかく
const MOTH = so(['#5a3a5c', '#7c5478', '#a47a98', '#caa4b8', '#ecd0d8', '#fff4f4'], '#301c38'), WNG = so(['#4a2c4c', '#6a4060', '#8e5c78', '#b88494', '#e0b4b4', '#fce4dc'], '#281430'), RIM = so(['#e04020', '#fa6a2c', '#ff9844', '#ffc468', '#ffeaa4', '#ffffff'], '#7a1c1c'), FLUF = so(['#c89c94', '#e4c0b0', '#f8e0cc', '#fff4e6', '#ffffff', '#ffffff'], '#704c50');
function moth(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 8, rot: 0.6 }), fl = S.idle ? S.flap : S.wind ? 1 : S.hit ? -1 : 0, y = -41 - S.breath * 2 - (S.idle ? S.sway * 2 : 0) + S.wind * -4 + S.hit * 4 - dn * 1, B = K.sub(0, y, dn * 0.06 - S.hit * 0.06), kx = 1 - Math.abs(fl) * 0.12;
  // 羽: ふちの 光る 大きい 形 → 中の 羽 → もよう
  const wg = (d, pts, rot, spot) => { const W = B.sub(d * 7, spot ? -4 : 5, d * (rot + fl * 0.16)), F = (l, k = 1, ox = 0, oy = 0) => l.map(([p, q]) => [(p * k + ox) * d * kx, q * k + oy]); const o = W.poly(F(pts), RIM, {}, 5); const i = W.poly(F(pts, 0.84, 1, spot ? -1.4 : 1), WNG, { ol: 'none', clip: o, cast: false, sph: [d * 16, -12, 30, 30] }, 5); const v = spot ? [[4, -2], [18, -14], [32, -26]] : [[3, 4], [12, 12], [20, 22]]; W.crease(F(v), 0.9, 0.2, [i]); W.crease(F(spot ? [[6, 0], [20, -6], [36, -10]] : [[4, 2], [15, 7], [26, 12]]), 0.9, 0.2, [i]);
    if (spot) { W.ball(d * 24 * kx, -14, 6.4, 6.4, FLUF, { ol: 'soft', cast: false }); W.ball(d * 24 * kx, -14, 4.2, 4.2, RIM, { ol: 'none', cast: false }); W.ball(d * 23 * kx, -15, 1.7, 1.7, FLUF, { ol: 'none', cast: false, bias: 0.4 }); } else for (const [p, q, r] of [[14, 13, 3], [22, 18, 2]]) W.ball(d * p * kx, q, r, r, RIM, { ol: 'none', cast: false }); };
  for (const d of [-1, 1]) wg(d, [[0, -2], [12, 0], [25, 7], [30, 16], [25, 26], [15, 27], [6, 18], [0, 8]], dn ? 0.5 : 0, false);
  for (const d of [-1, 1]) wg(d, [[0, 4], [2, -8], [14, -24], [30, -33], [41, -31], [42, -20], [37, -8], [24, 3], [10, 8]], dn ? 0.6 : 0, true);
  // 体
  B.poly(mirr([[0, -2], [7, 2], [8.4, 12], [5.4, 23], [0, 28]]), MOTH, { sph: [-2, 10, 10, 18] }, 5); for (const yy of [11, 16.6, 21.6]) B.crease([[-8, yy], [0, yy + 1.8], [8, yy]], 1, -0.22, [cv.cur]);
  for (const d of [-1, 1]) B.ball(d * 5.4, 11, 2.6, 2.2, MOTH, { cast: false });
  // 頭
  const H = B.sub(0, -12, S.idle ? S.sway * 0.04 : 0);
  for (const d of [-1, 1]) { const T = H.sub(d * 5, -9, d * (0.72 + S.sway * 0.05)); T.poly([[-1, 2], [-5, -5], [-5.6, -14], [-1.6, -22], [d * 2, -25], [3.4, -19], [5.4, -12], [4.4, -4], [1, 2]], RIM, { cast: false }, 5); const c = cv.cur; for (const q of [-5, -9.4, -13.8, -18]) for (const z of [-1, 1]) T.crease([[0, q + 1.6], [z * 5, q - 2.4]], 0.7, -0.26, [c]); T.tube([[0, 3], [0.2, -10], [d * 1.4, -23]], [1.5, 1.3, 0.8], MOTH, { cast: false }); }
  H.poly(mirr([[0, -12], [8, -11], [13, -4], [12.4, 4], [7, 9], [0, 10]]), MOTH, { sph: [-3, -3, 15, 13] }, 5);
  for (const d of [-1, 1]) { flush(H, d * 9.6, 4, 3.6, 2.4, 0.95, '#ff5a60'); E(H, S, d * 5.8, -1.4, 9, 10.4, d, { iris: ['#5a1430', '#f0605c', '#ffe0a8'], lid: 0.14, tilt: -0.2, look: [0, 0.06] }); }
  if (S.open > 0.2) { H.poly([[-3, 4.6], [0, 5.4], [3, 4.6], [2, 8 + S.open], [-2, 8 + S.open]], MAW); } else H.ink([[-2.6, 5], [0, 6.8], [2.6, 5]], 3, LINE);
  // ふわふわの えりまき
  for (const [x, yy, r] of [[-11, 11, 5], [11, 11, 5], [-6, 13.4, 5.6], [6, 13.4, 5.6], [0, 14.6, 6]]) H.ball(x, yy, r, r * 0.86, FLUF, { cast: false });
}
const mothFx = (g, S) => { const T = S.idle ? S.t : 0.35; for (let i = 0; i < 6; i++) { const q = (T + i / 6) % 1, x = (i % 2 ? 1 : -1) * (20 + i * 5); g.ell(x + Math.sin(q * 6 + i) * 3, -38 + q * 34, 1.3, 1.3, q < 0.5 ? '#ffe890' : '#ff9a50', 0.95 * (1 - q)); } if (S.hit) for (const [x, y] of [[-40, -40], [-46, -30], [-40, -20]]) g.star(x, y, 2.6, '#ffe890', 0.95); };

export const C16B = {
  c16b_coal: { size: [40, 38], u: 2, pad: [6, 3], kind: 'swing', paint: coal, over: sparks([[-10, -56, 0], [4, -60, 0.4], [-20, -30, 0.7]]) },
  c16b_crystal: { size: [54, 42], u: 2, pad: [6, 3], kind: 'bite', paint: lizard, over: glint },
  c16b_popper: { size: [38, 44], u: 2, pad: [6, 4], kind: 'dash', paint: popper, over: pops },
  c16b_moth: { size: [54, 46], u: 2, pad: [6, 3], kind: 'cast', paint: moth, over: mothFx },
};
void TAU;
