// 第5部 第1章 第1幕の 中ボスと ボス（第150回。はじめから こまかい 絵）。どちらも たおれず、座りこむ 形
//   大ガニの チョキ（c15a_twin。赤・右の はさみが 大きい）と パチ（c15a_twin2。青・左右反対） … ふつう・「~up」はさみを ふり上げる・「~dizzy」目を 回す
//   大ヤドカリのヤドロック（c15a_hermit） … ふつう＝石の貝・「~mirror」かがみの貝・「~naked」はだか（はずかしい）・「~tight」きゅうくつな 貝
//   ざひょうは 1ドット = 2マス。ヤドロックは 大きく かいて SC に ちぢめる（わくは 姿で かわらない）
import { at, mix, starPts } from './mon-fine-kit.js';
import { kit } from './c15-buddy-art.js';
import { C15M, E } from './mon-fine-c15a.js';

const { IV, MAW, DARK, so } = C15M, TAU = Math.PI * 2, LINE = '#2a1a30', SC = 0.72;
const RED = so(['#a83628', '#cc4c36', '#f07450', '#ff9c78', '#ffc8a8', '#fff2e4'], '#5c1c18'), BLU = so(['#2c5cac', '#3c78cc', '#5a9cee', '#8cc0fc', '#c2e0ff', '#ffffff'], '#1a3468'), YE = so(['#a87420', '#d49c30', '#f8cc58', '#ffe490', '#fff4c4', '#ffffff'], '#5c3c10'), PKS = so(['#a84468', '#d0648a', '#f490ac', '#ffb8c8', '#ffdce4', '#ffffff'], '#5e2440'), WEED = so(['#1f7044', '#2f9054', '#4cb868', '#80dc88', '#bcf4b0', '#f0ffe8'], '#134428');
const APR = so(['#a8602c', '#cc7c3c', '#f0a45c', '#ffc488', '#ffe0b8', '#fff8ea'], '#5c3018'), APRD = so(['#8c5026', '#ac6a34', '#d08c50', '#e8ac78', '#f8cca4', '#ffeed8'], '#4c2814'), SOFT = so(['#c08078', '#dca094', '#f6c8b8', '#ffe0d4', '#fff2ea', '#ffffff'], '#6c3c3c');
const STONE = so(['#5c6078', '#787c94', '#9a9eb2', '#bcc0ce', '#dfe2ea', '#ffffff'], '#30334a'), GLASS = so(['#4a70b0', '#6c98d4', '#98c4f0', '#c8e6ff', '#f0faff', '#ffffff'], '#28406c'), MOSS = so(['#3a7c34', '#549c40', '#78c050', '#a4dc6c', '#d4f6a0', '#fafff0'], '#234c22'), WOOD = so(['#6a4430', '#8c5c3e', '#b07c54', '#d0a076', '#ecc8a0', '#fff0dc'], '#3a241a');
const dots = (K, id, l, m = IV) => l.forEach(([x, y, r]) => K.ball(x, y, r, r, m, { ol: 'none', clip: id, cast: false }));

// ───── はさみ: T の 原点が つけね、上むき。d … 1 そとがわが 右。o … 開き（0〜1）─────
function claw(T, d, m, o, n = 5) {
  const X = (l) => l.map(([x, y]) => [x * d, y]), I = T.sub(-9 * d, -20, -(0.04 + o * 0.42) * d);
  const inner = I.poly(X([[-6, 4], [-8, -6], [-6, -17], [1, -27], [3, -16], [6, -8], [7, 2]]), m, {}, 4); I.poly(X([[-6, -16], [1, -29], [4, -18]]), IV, { ol: 'none', clip: inner, cast: false });
  const id = T.poly(X([[-7, 1], [-15, -8], [-16, -19], [-10, -26], [-1, -25], [6, -29], [8, -38], [4, -52], [13, -46], [19, -31], [18, -13], [9, -1]]), m, { sph: [-3 * d, -20, 22, 30] }, 5); T.poly(X([[2, -54], [12, -50], [15, -42], [7, -41]]), IV, { ol: 'none', clip: id, cast: false });
  for (let i = 0; i < n; i++) { const u = i / (n - 1); T.ball((-2 + u * 9.6 + Math.sin(u * 3) * 1.6) * d, -26 - u * 15, 1.9, 1.8, IV, { ol: 'soft', cast: false }); I.ball((4.4 - u * 2) * d, -4 - u * 13, 1.8, 1.7, IV, { ol: 'soft', cast: false }); }
  dots(T, id, [[-8 * d, -14, 2], [2 * d, -11, 1.7], [9 * d, -17, 2.2], [12 * d, -27, 1.6], [-3 * d, -20, 1.3]]);
}
const leg4 = (K, x0, y0, l, m, bias = 0) => l.forEach(([kx, ky, fx, fy]) => { K.tube([[x0, y0], [kx, ky]], [5.4, 4], m, { root: true, bias }); K.tube([[kx, ky], [mix(kx, fx, 0.5) + (fx > kx ? 1 : -1), mix(ky, fy, 0.45)], [fx, fy - 3]], [4, 3.4, 2.2], m, { bias }); K.poly([[fx - 2.4, fy - 6], [fx + 2.4, fy - 6], [fx + (fx > kx ? 1 : -1), fy + 1]], IV, { cast: false }, 0); });
const whirl = (K, x, y, r, S, d) => K.ink(Array.from({ length: 14 }, (_, i) => { const a = i * 0.86 * d + S.t * TAU, q = r * (1 - i / 14); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), 4, LINE);

// ═════ 大ガニの きょうだい ═════
const crab = (d, m, star, st = '') => (cv, S) => { // d … 1 右の はさみが 大きい
  const dn = S.down, up = st === 'up' ? 1 : 0, dz = st === 'dizzy' ? 1 : 0, K = kit(cv, at(S.wind * 4 - S.hit * 6 + S.hurt * 5, 0, 0, 1)), w = S.sway, by = -S.breath * 1.2 + S.wind * 3 + dn * 11 + dz * 6 + S.hurt * 2 - up * 4, B = K.sub(dz * w * 3, by, w * 0.012 + dz * w * 0.05), X = (l) => l.map(([x, y, ...q]) => [x * d, y, ...q]);
  // 足（4本ずつ）
  for (const e of [-1, 1]) { const f = (i) => (S.idle ? Math.max(0, Math.sin(S.t * TAU + i * 1.6 + e)) * 1.4 : 0); leg4(K, e * 40, -28 + by, [[e * 60, -34 + by * 0.6, e * 72, -f(0)], [e * 57, -28 + by * 0.6, e * 63, -f(1)], [e * 52, -23 + by * 0.6, e * 54, 0 - f(2)]], m, -0.06); }
  // うで → はさみ
  const arm = (e, big) => { const r = up * (big ? 1 : 0.7), h = [e * ((big ? 64 + r * 2 : 60 + r * 2) - (dz * 9 + dn * 5) * (big ? 1.4 : 0.4)) - S.hit * (big ? 10 : 5), -36 - r * (big ? 15 : 12) + by + dz * 12 + dn * 9 - S.wind * 10 + S.hit * 7 + (S.idle ? w * e * 1.4 : 0)]; K.tube([[e * 38, -26 + by], [e * 54, -25 + by + dz * 4], [h[0] - e * 2, h[1] + 3]], [7.4, 6.6, 5.4], m, { root: true }); const T = K.sub(h[0], h[1], e * (0.1 + r * 0.16 + dz * 0.16 + dn * 0.12 - S.hit * 0.5 * (e * d > 0 ? 1 : 0.4)), big ? 1.16 : 0.72); claw(T, e, m, up ? 1 : S.wind ? 0.9 : S.hit === 1 ? 0 : dz || dn ? 0.2 : 0.45 + S.ear * 0.3, big ? 6 : 5); };
  arm(-d, false);
  // こうら
  const id = B.poly(X([[-54, -30], [-46, -42], [-28, -53], [0, -57], [28, -53], [46, -42], [54, -30], [46, -15], [26, -6], [0, -4], [-26, -6], [-46, -15]]), m, { sph: [-10, -40, 58, 34] }, 5); B.poly([[-60, -18], [-30, -13], [0, -11], [30, -13], [60, -18], [40, 4], [-40, 4]], IV, { ol: 'none', clip: id, cast: false }); B.crease([[-50, -20], [-28, -14.6], [0, -12.6], [28, -14.6], [50, -20]], 0.8, -0.3, [id]);
  for (const [x, y, r] of [[-37, -34, 2.6], [-30, -40, 2], [-42, -27, 1.8], [36, -36, 2.4], [30, -42, 1.9], [43, -28, 2]]) B.ball(x, y, r, r * 0.9, m, { ol: 'none', clip: id, cast: false, bias: -0.24 }); for (const l of [X([[10, -46], [17, -42], [25, -45]]), X([[18, -36], [26, -33], [33, -36]])]) B.crease(l, 1, -0.24, [id]);
  arm(d, true); for (const e of [-1, 1]) B.tube([[e * 36, -24], [e * 27, -20]], [7, 5.6], m, { root: true, cast: false });
  // 顔
  for (const e of [-1, 1]) B.glow(e * 21, -24, 4.4, 2.6, '#ff8a9a', 0.6); if (dz) B.ball(0, -22, 4, 3.4 + S.breath, MAW, { cast: false }); else if (S.open > 0.5) B.ball(0, -22, 6, 4.4, MAW, { cast: false }); else if (up) B.ink([[-9, -21], [-3, -24], [3, -24], [9, -21]], 6, LINE); else B.ink([[-9, -24], [-4.4, -20.4], [0, -23.4], [4.4, -20.4], [9, -24]], 6, LINE);
  // 目
  const cx = -4 * d; for (const e of [-1, 1]) { const x = cx + e * 12 + w * 0.6 + dz * w * e * 2, y = -68 - S.breath * 0.6 + S.hurt * 4 + dn * 7 + dz * 3 + (e > 0 ? S.ear * 1.2 : 0); B.tube([[cx + e * 8, -52], [cx + e * 11, -59], [x, y + 4]], [4.6, 4, 3.6], m); B.ball(x, y, 9, 9, m); if (dz) { B.ball(x, y, 6.8, 6.8, IV, { ol: 'soft', cast: false }); whirl(B, x, y, 5.6, S, e); } else E(B, S, x, y, 13, 13, e, { iris: d > 0 ? ['#4a1c14', '#a85030', '#f0b088'] : ['#142c5c', '#3c68b8', '#b0d4ff'], look: [-0.06, 0.02], tilt: up ? 0.3 : -0.04, lid: up ? 0.2 : 0.06 }); }
  // かざり: 海そうの リボンと 真珠・ひとで
  for (const e of [-1, 1]) B.lock([cx, -55], [cx + e * 4, -60], [cx + e * 7 + w * 0.6, -68], 2.4, WEED); B.ball(cx, -55.4, 3, 3, d > 0 ? YE : PKS, { cast: false }); { const T = B.sub(21 * d, -51, 0.2 * d); T.poly(starPts(0, 0, 8.4, 0.52), star, {}, 2); T.dot(-1.4, -1.8, 0.9, 0.8, '#ffffff'); }
};
const crabFx = (up, dz) => (g, S) => {
  if (dz) for (let i = 0; i < 5; i++) { const a = S.t * TAU + i / 5 * TAU; g.star(Math.cos(a) * 30, -90 + Math.sin(a) * 6, 3.4 + Math.sin(a) * 0.8, i % 2 ? '#ffe070' : '#ffffff'); }
  if (up) for (const [x, y, X, Y] of [[-86, -88, -80, -80], [86, -96, 79, -88], [-60, -104, -58, -95], [40, -112, 44, -102]]) g.line([[x, y], [X, Y]], '#fff0b0', 0.9, 4);
  if (S.idle && !dz && !up) for (const [x, p] of [[-16, 0], [10, 0.5]]) { const q = (S.t + p) % 1; g.ell(x, -22 - q * 12, 1.4 + q, 1.4 + q, '#e4faff', 0.7 * (1 - q)); }
};

// ═════ 大ヤドカリの ヤドロック ═════
function shellOf(B, st, S) { // まき貝（口は 左むき）
  const mir = st === 'mirror', m = mir ? GLASS : STONE, tier = (l, s) => B.poly(l, m, { sph: s }, 5);
  const c = tier([[70, -92], [78, -104], [90, -124], [84, -100], [80, -80], [70, -76]], [76, -96, 14, 30]), b = tier([[46, -114], [62, -108], [76, -92], [80, -74], [74, -52], [60, -36], [46, -40]], [56, -86, 30, 44]), a = tier([[-10, -40], [-14, -70], [-6, -96], [12, -116], [34, -120], [52, -108], [61, -84], [58, -54], [44, -28], [20, -18], [0, -22]], [14, -84, 46, 56]);
  if (mir) { for (const [id, l] of [[a, [[[4, -112], [20, -118], [10, -70], [-4, -60]], [[34, -118], [44, -114], [36, -30], [26, -24]]]], [b, [[[60, -106], [66, -102], [66, -44], [60, -40]]]]]) for (const q of l) B.poly(q, so(['#d8f0ff', '#e8f8ff', '#f4fcff', '#ffffff', '#ffffff', '#ffffff'], '#8ab4dc'), { ol: 'none', clip: id, cast: false, n: [0, 0] }, 0); for (const [id, x, y, r, col] of [[a, 18, -62, 18, '#ffc8f0'], [a, 40, -88, 12, '#c8fff0'], [b, 64, -66, 10, '#fff0b0']]) B.cv.glaze(...B.F([x, y]), r * B.s, r * 0.8 * B.s, col, 0.4, { parts: [id] }); }
  else for (const [id, l] of [[a, [[2, -100, 16], [24, -108, 15], [34, -92, 18], [6, -78, 13], [28, -70, 20], [38, -50, 14], [14, -52, 17], [30, -34, 13], [48, -76, 9]]], [b, [[56, -96, 11], [62, -78, 13], [58, -58, 12]]]]) for (const [x, y, w] of l) { B.crease([[x - w * 0.6, y + 2], [x, y], [x + w * 0.5, y - 3], [x + w * 0.7, y + 5]], 1, -0.3, [id]); }
  for (const l of [[[52, -108], [60, -82], [57, -52], [43, -27]], [[68, -102], [73, -80], [68, -48]]]) B.crease(l, 1.6, -0.36, [a, b]); void c;
  // 口の ふち
  B.ball(-8, -56, 19, 36, IV); B.ball(-7, -54, 14.4, 30.6, DARK, { ol: 'soft', cast: false });
  if (!mir) { // こけの 原っぱと、小さな 木
    for (const [x, y, r] of [[-4, -106, 8], [10, -115, 9], [26, -120, 9], [42, -116, 8], [54, -108, 7], [68, -104, 7]]) B.ball(x, y, r, r * 0.52, MOSS); for (const [x, y] of [[-6, -100], [6, -106], [20, -110], [36, -109], [50, -102]]) B.ball(x, y, 2.8, 3.8, MOSS, { cast: false });
    B.tube([[22, -120], [23, -130], [22 + S.sway * 0.6, -138]], [2.6, 2, 1.8], WOOD); for (const [x, y, r] of [[-7, 0, 6], [7, 1, 6], [0, -6, 6.6]]) B.ball(22 + x + S.sway, -142 + y, r, r * 0.86, WEED); for (const [x, y, k] of [[4, -120, PKS], [42, -122, YE], [62, -110, IV]]) { for (let i = 0; i < 5; i++) { const q = i / 5 * TAU; B.ball(x + Math.cos(q) * 2.6, y + Math.sin(q) * 2.4, 2, 1.8, k, { ol: 'soft', cast: false }); } B.dot(x, y, 1.3, 1.2, '#e88a30'); }
  }
  if (st === 'tight') for (const l of [[[-2, -92], [4, -82], [-1, -74], [6, -66]], [[36, -114], [32, -104], [40, -96]], [[52, -44], [44, -50], [46, -60]]]) { B.ink(l, 6, '#3a3448', 0); }
}
const hermit = (st = '') => (cv, S) => {
  const dn = S.down, nk = st === 'naked', tg = st === 'tight', K = kit(cv, at(S.wind * 4 - S.hit * 3 + S.hurt * 4 + (nk ? 10 : 0), 0, 0, SC)), w = S.sway, sq = tg ? S.sway * 3 : 0, by = -S.breath * 1.2 + S.wind * 3 + S.hurt * 2 + dn * 10, B = K.sub(sq, by, w * 0.006 + (tg ? w * 0.03 : 0) - S.hit * 0.03 + S.wind * 0.02);
  if (nk) { // やわらかい おしり（くるんと 右へ）
    const id = B.poly([[8, -20], [18, -44], [40, -50], [62, -42], [74, -22], [70, -4], [54, 2], [46, -4], [52, -12], [46, -18], [30, -12]], SOFT, { sph: [36, -30, 40, 28] }, 5); for (const l of [[[34, -48], [36, -30], [32, -14]], [[50, -46], [54, -30], [48, -18]], [[64, -38], [64, -24], [54, -14]]]) B.crease(l, 1, -0.24, [id]); B.glow(48, -38, 8, 5, '#ff9ab0', 0.4);
  } else shellOf(B.sub(tg ? 6 : 0, tg ? 5 + S.breath * 1.4 : 0, tg ? 0.05 : 0, tg ? 0.93 : 1), st, S);
  const m = APR, body = nk ? 0 : -14, up = S.wind * 10 - S.hit * 8;
  leg4(K, 24 + body, -20 + by, [[44 + body, -36 + by * 0.6, 58 + body, 0], [38 + body, -30 + by * 0.6, 44 + body, 0]], m); leg4(K, -14 + body, -20 + by, [[-32 + body, -32 + by * 0.6, -46 + body, 0], [-28 + body, -26 + by * 0.6, -36 + body, 0]], APRD, -0.04);
  // 体・むね
  const T = B.sub(body, 0), id = T.poly([[-24, -14], [-22, -32], [-14, -44], [0, -48], [14, -44], [22, -32], [24, -14], [12, -2], [-12, -2]], m, { sph: [-6, -28, 28, 26] }, 5); T.poly([[-30, -13], [0, -15], [30, -13], [20, 4], [-20, 4]], IV, { ol: 'none', clip: id, cast: false }); if (tg) for (const e of [-1, 1]) { T.ball(e * 15, -26, 7.4, 6.6, m, { cast: false }); T.glow(e * 15, -25, 5, 4, '#ff6a6a', 0.6); }
  // 目（長い 柄・白い まゆ）
  for (const e of [-1, 1]) { const x = e * 13 + w * 0.5, y = -72 - S.breath + S.hurt * 5 + dn * 9 + (tg ? S.ear * 2 : 0) - (nk ? 2 : 0); T.tube([[e * 8, -40], [e * 10, -52], [x, y + 6]], [5, 4.6, 4.4], m); T.ball(x, y, 11, 11, m); E(T, S, x, y, 16, 16, e, { iris: ['#123c44', '#2c8c8c', '#a8f0dc'], look: nk ? [e * -0.04, 0.16] : [-0.05, 0.03], tilt: nk || tg ? -0.24 : 0.04, lid: nk ? 0.16 : 0.08 }); const b = nk || tg ? 5 : S.wind || S.hit ? -5 : 1; T.tube([[x - 8.6, y - 12 + (e < 0 ? b * 0.6 : -b * 0.5) + (e > 0 ? 0 : 0)], [x, y - 14.6], [x + 8.6, y - 12 + (e > 0 ? b * 0.6 : -b * 0.5)]], [1.8, 2.7, 1.8], IV, { cast: false }); }
  // 口・ひげ
  if (S.open > 0.5) T.ball(0, -24, 6, 5, MAW, { cast: false }); else if (tg) T.ink([[-6, -23], [-3, -25.4], [0, -23], [3, -25.4], [6, -23]], 6, LINE); else if (!nk) T.ink([[-6, -26], [-2, -23.4], [0, -25.6], [2, -23.4], [6, -26]], 6, LINE); for (const e of [-1, 1]) { T.tube([[e * 5, -31], [e * 14, -33 + w], [e * 24, -28 - w * 1.4], [e * 33, -33 + w * 1.6]], [2, 1.7, 1.4, 0.8], IV, { cast: false }); T.glow(e * 13, -32, 4, 2.6, '#ff8a7a', 0.5 + (nk ? 0.3 : 0)); }
  // はさみ: 左（大）と 右（小）。はだかの 時は 口もとを かくす
  if (nk) { for (const e of [-1, 1]) { T.tube([[e * 20, -18], [e * 27, -8], [e * 22, -11]], [6.4, 6, 5.4], m, { root: true }); const Q = T.sub(e * 25 + e * w * 0.4, -10 - S.hit * 6, e * -1.2, 0.66); claw(Q, e, m, 0.06 + S.breath * 0.05, 5); } } else {
    const a = [-66 - S.hit * 4, -42 - up + (S.idle ? w * 1.4 : 0) + dn * 12 + by]; K.tube([[-18 + body, -16 + by], [-50, -14 + by * 0.5], [a[0] + 4, a[1] + 8], [a[0], a[1]]], [8, 8.4, 7.4, 6.6], m, { root: true }); claw(K.sub(a[0], a[1], -0.06 - S.hit * 0.4 + dn * -0.3 + S.wind * 0.2, 1.08), -1, m, S.wind ? 1 : S.hit === 1 ? 0 : 0.42 + S.ear * 0.3, 6);
    K.tube([[14 + body, -15 + by], [32, -12 + by * 0.5], [38, -22 + by]], [7, 6.6, 5], m, { root: true }); claw(K.sub(38, -22 + by, 0.12 + w * 0.03, 0.62), 1, m, 0.5, 5);
  }
};
const at2 = (g) => ({ ell: (x, y, a, b, ...c) => g.ell(x * SC, y * SC, a * SC, b * SC, ...c), star: (x, y, r, ...c) => g.star(x * SC, y * SC, r * SC, ...c), line: (l, ...c) => g.line(l.map(([x, y]) => [x * SC, y * SC]), ...c) });
const notes = (g0, S) => { const g = at2(g0); if (S.idle) for (const [x, y, p] of [[-44, -100, 0], [-30, -118, 0.5]]) { const q = (S.t + p) % 1, Y = y - q * 10; g.ell(x, Y, 2.8, 2.2, '#fff0b0', 1 - q); g.line([[x + 2.4, Y], [x + 2.4, Y - 9], [x + 7, Y - 7]], '#fff0b0', 0.8 * (1 - q), 3); } };
const gleam = (g0, S) => { const g = at2(g0); for (const [x, y, p, r] of [[10, -96, 0, 9], [44, -62, 0.35, 7], [66, -88, 0.7, 6], [24, -44, 0.55, 6]]) g.star(x, y, r * Math.max(0, Math.sin(((S.t + p) % 1) * Math.PI)), '#ffffff', 0.95); };
const sweat = (g0, S) => { const g = at2(g0); for (const [x, y, p] of [[-46, -88, 0], [-34, -104, 0.4], [44, -92, 0.7]]) { const q = ((S.idle ? S.t : 0.3) + p) % 1; g.ell(x - q * 3 * Math.sign(-x), y + q * 14, 2.4, 3.4, '#9ae4ff', 0.95 * (1 - q)); } };
const wiggle = (g0, S) => { sweat(g0, S); const g = at2(g0); for (const [x, y, d] of [[96, -80, 1], [88, -46, 1], [-36, -120, -1]]) for (const k of [0, 6]) g.line([[x + k * d, y - 6], [x + (k + 2.4 + S.sway) * d, y], [x + k * d, y + 6]], '#fff0c0', 0.8, 4); };

const CR = { size: [92, 50], u: 2, pad: [5, 14], kind: 'swing' }, HE = { size: [104, 76], u: SC * 2, pad: [6, 6], kind: 'swing' };
export const C15A_BOSS = {
  c15a_twin: { ...CR, paint: crab(1, RED, YE), over: crabFx() }, 'c15a_twin~up': { ...CR, paint: crab(1, RED, YE, 'up'), over: crabFx(1) }, 'c15a_twin~dizzy': { ...CR, paint: crab(1, RED, YE, 'dizzy'), over: crabFx(0, 1) },
  c15a_twin2: { ...CR, paint: crab(-1, BLU, PKS), over: crabFx() }, 'c15a_twin2~up': { ...CR, paint: crab(-1, BLU, PKS, 'up'), over: crabFx(1) }, 'c15a_twin2~dizzy': { ...CR, paint: crab(-1, BLU, PKS, 'dizzy'), over: crabFx(0, 1) },
  c15a_hermit: { ...HE, paint: hermit(), over: notes }, 'c15a_hermit~mirror': { ...HE, paint: hermit('mirror'), over: gleam }, 'c15a_hermit~naked': { ...HE, paint: hermit('naked'), over: sweat }, 'c15a_hermit~tight': { ...HE, paint: hermit('tight'), over: wiggle },
};
