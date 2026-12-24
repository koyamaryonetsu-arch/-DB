// 第5部 第2章 第2幕「火の山」の ボス（第157回）: よう岩ガメの 主「ドロドン」
//   ふだん … 黒く 固まった こうらが 重くて、おなかが 地面に つく。くるしそう
//   ~crack1（左半分に 赤い ひび。少し 立てた）・~crack2（ほとんど 赤い。すっくと 立って うれしそう）・~calm（つやつやの 新しい こうら）。わくは おなじ
import { curve } from './mon-fine-kit.js';
import { C15M, stand, E } from './c15d-kit.js';
import { flush, flame, HOT } from './mon-fine-c16a.js';

const { MAW, TON, so } = C15M, LINE = '#2a1a30', TAU = Math.PI * 2;
export const SKN = so(['#7c3a34', '#a85644', '#d47c58', '#f4a878', '#ffd0a4', '#fff0d8'], '#421a24'), SKNB = so(['#c08a6c', '#deb08c', '#f6d4ac', '#ffecd0', '#fffaec', '#ffffff'], '#6c4034');
export const SLAG = so(['#241c30', '#352a42', '#4a3c56', '#645470', '#8a7a94', '#c4b8cc'], '#140e1e'), LAVA = so(['#c83420', '#ec5a24', '#ff8a34', '#ffb850', '#ffe48c', '#fffbdc'], '#6a1a1c'), RED = so(['#84181f', '#ae2622', '#d83e28', '#f45c30', '#ff8a4a', '#ffd09a'], '#4a1018'), DEEP = so(['#160e1c', '#1e1426', '#281c32', '#34263e', '#48384f', '#6a586e'], '#0e0814');
export const GLOS = so(['#8a2c3c', '#b84444', '#e4684c', '#ff9a64', '#ffc890', '#fffdf4'], '#4c1626'), SEAM = so(['#b8782c', '#dca03c', '#fcc858', '#ffe48c', '#fff8d0', '#ffffff'], '#6c4018'), CLAW = so(['#6c5058', '#947478', '#c4a49c', '#ecd4c4', '#fff6ec', '#ffffff'], '#3a2830');
// こうらの 板（x, y, はば, たかさ, ゆがみの たね）。うしろの だんから 前へ
const PLATES = [[-22, -86, 17, 13, 1], [10, -93, 18, 12, 2], [42, -83, 17, 13, 3], [-46, -64, 16, 14, 4], [-14, -65, 18, 14, 5], [19, -68, 18, 14, 6], [51, -60, 17, 14, 7], [-61, -40, 13, 12, 8], [-33, -41, 17, 13, 9], [2, -42, 19, 13, 10], [36, -41, 17, 13, 11], [66, -37, 13, 12, 12]];
const plate = ([x, y, a, b, q], k) => Array.from({ length: 6 }, (_, i) => { const t = (i + 0.5) * TAU / 6 + Math.sin(q * 5 + i * 2.3) * 0.12, r = (1 + Math.sin(q * 3.7 + i * 4.1) * 0.08) * 1.12 * k; return [x + Math.cos(t) * a * r, y + Math.sin(t) * b * r]; });
const SC = 1.14; // 主の 大きさ（ほかの ボスと おなじ くらいの 高さ）
const dorodon = (v = '') => (cv, S) => {
  const lv = v === 'crack1' ? 1 : v === 'crack2' ? 2 : v === 'calm' ? 3 : 0, dn = S.down, K = stand(cv, S, { go: lv > 1 ? 4 : 5, rot: 0.3, fall: 0, k: SC }), br = S.breath, w = S.sway;
  const lift = (dn && lv < 3 ? 0 : [0, 7, 19, 12][lv]) + (lv === 2 && S.idle ? Math.abs(w) * 3 : 0) + S.wind * -2 + (lv ? 0 : br * 0.8), B = K.sub(0, -lift, (lv > 1 ? w * 0.012 : 0) + S.wind * 0.03 - S.hit * 0.03);
  const heavy = lv === 0;
  // しっぽ・うしろ足（おくの 2本）
  B.tube([[68, -18], [84, -14], [97, -18 + w * 2 - lv * 3]], [10, 7, 2.6], SKN); if (lv >= 2) flame(B, 98, -21 + w * 2 - lv * 3, 15, 0.3 + w * 0.1, HOT, LAVA, w);
  const leg = (x, far, d) => { const h = 20 + lift, sx = heavy || dn && lv < 3 ? d * 12 : 0, yy = -h + 2; K.tube([[x, yy], [x + sx * 0.7, Math.min(-14, yy * 0.5)], [x + sx, -13]], [13, 12.4, 11.4], SKN, { bias: far ? -0.18 : 0 }); K.ball(x + sx - 2, -6.4, 14, 6, SKN, { bias: far ? -0.18 : 0 }); for (const q of [-1, 0, 1]) K.ball(x + sx - 5 + q * 7, -3.6, 3.6, 2.9, CLAW, { cast: false, bias: far ? -0.14 : 0 }); if (!far) for (const [p, q] of [[-3, -13], [4, -17], [2, -10]]) K.ball(x + sx * 0.8 + p, q, 2.2, 1.5, SLAG, { ol: 'soft', cast: false }); };
  leg(-26, true, -0.4); leg(36, true, 0.4);
  // 体（こうらの 下）
  const bd = B.poly([[-66, -30], [-56, -14], [-20, -5], [30, -5], [66, -14], [76, -30], [40, -40], [-40, -40]], SKNB, { sph: [-6, -30, 76, 28] }, 4); for (const x of [-34, -8, 18, 44]) B.crease([[x, -26], [x + 1, -14], [x - 2, -5]], 1, -0.18, [bd]);
  leg(-48, false, -1); leg(56, false, 1);
  // くび・頭の いち
  const hx = [-89, -91, -92, -89][lv] - S.hit * 5 + S.wind * 9, hy = (dn && lv < 3 ? -28 : [-29, -46, -72, -58][lv]) + (heavy ? br * 0.6 : br * 1.4) + S.wind * -4 + S.hit * (heavy ? -9 : 5) - (lv === 2 && S.idle ? Math.abs(w) * 3 : 0);
  B.tube([[-44, -30], [-62, -32], [hx + 14, hy + 4 + lift]], [21, 19.4, 18], SKN); const nk = cv.cur; for (const q of [0.3, 0.6]) { const x = -56 + (hx + 12 + 56) * q, y = -31 + (hy + lift + 37) * q; B.crease([[x + 3, y - 13], [x, y], [x + 3, y + 12]], 1.2, -0.2, [nk]); }
  // こうら
  const dome = [[-70, -31], [-72, -46], [-60, -72], [-36, -94], [6, -106], [44, -97], [70, -70], [80, -44], [78, -30], [40, -25], [0, -24], [-40, -25]], sh = B.poly(dome, lv === 3 ? SEAM : lv === 0 ? DEEP : LAVA, { sph: [-14, -62, 92, 60], cast: true, bias: lv === 1 || lv === 2 ? -0.3 : 0 }, 5);
  PLATES.forEach((p, i) => {
    const hot = lv === 2 ? ![1, 6, 11].includes(i) : lv === 1 ? [0, 3, 4, 7, 8].includes(i) : false; // 赤く なった 板
    const m = lv === 3 ? GLOS : hot ? RED : SLAG, k = lv === 3 ? 0.95 : hot ? 0.9 : lv ? 0.93 : 1.02;
    const id = B.poly(plate(p, k), m, { ol: lv === 3 ? 'soft' : 'line', clip: sh, cast: false, sph: lv === 3 ? [p[0] - 2, p[1] - 2, p[2] * 1.2, p[3] * 1.2] : [-14, -62, 96, 64], bias: lv === 3 ? -0.04 : 0 }, lv === 3 ? 2 : 0);
    if (lv === 3) { B.poly(plate([p[0], p[1], p[2] * 0.52, p[3] * 0.5, p[4]], 1), GLOS, { ol: 'none', clip: id, cast: false, bias: 0.16 }, 3); B.ball(p[0] - p[2] * 0.42, p[1] - p[3] * 0.46, p[2] * 0.26, p[3] * 0.18, SEAM, { ol: 'none', clip: id, cast: false, bias: 0.9, rot: -0.4 }); } // つやつや
    else if (!hot) { const [x, y, a, b, q] = p; B.crease([[x - a * 0.5, y - b * 0.3], [x - a * 0.1, y + Math.sin(q) * 3], [x + a * 0.4, y + b * 0.2]], 0.9, -0.24, [id]); if (q % 2) B.crease([[x - a * 0.1, y + Math.sin(q) * 3], [x + a * 0.1, y + b * 0.6]], 0.8, -0.22, [id]); }
    else { const [x, y, a, b, q] = p; B.poly(plate([x, y, a * 0.5, b * 0.46, q], 1), RED, { ol: 'none', clip: id, cast: false, bias: 0.4 }, 0); B.crease([[x - a * 0.7, y + b * 0.3], [x - a * 0.2, y + b * 0.1], [x + a * 0.1, y + b * 0.6]], 0.9, 0.5, [id]); for (const [e, s] of [[0.5, -0.56], [-0.62, 0.44]]) B.poly([[x + a * e, y + b * s], [x + a * e + 4, y + b * s - 2.4], [x + a * e + 5.4, y + b * s + 1.6], [x + a * e + 1, y + b * s + 3]], SLAG, { ol: 'none', clip: id, cast: false }, 0); void q; }
  });
  if (lv === 1 || lv === 2) for (const l of lv === 1 ? [[[-4, -104], [2, -92], [-2, -80], [6, -70], [2, -56], [8, -44], [4, -26]], [[2, -80], [20, -78], [28, -72]]] : [[[24, -100], [30, -88], [26, -76]], [[60, -72], [50, -62], [56, -50]]]) B.tube(l, [2.2, 2.8, 2.4, 1.4], LAVA, { ol: 'soft', cast: false, clip: sh, bias: 0.4 }); // ひび
  // こうらの 上の 重い 岩（ふだん … たくさん、~crack1 … 右に のこる、~crack2 … 小さな かけら）
  for (const [x, y, r, q] of lv === 0 ? [[-52, -84, 13, 1], [-28, -102, 15, 2], [6, -112, 18, 3], [38, -104, 15, 4], [64, -82, 13, 5], [78, -56, 10, 6], [-68, -60, 9, 7]] : lv === 1 ? [[28, -108, 14, 4], [54, -93, 13, 5], [77, -62, 10, 6]] : []) { const L = Array.from({ length: 7 }, (_, i) => { const t = i * TAU / 7 + q, e = r * (1 + Math.sin(q * 7 + i * 3) * 0.16); return [x + Math.cos(t) * e * 1.1, y + Math.sin(t) * e * 0.9]; }); const id = B.poly(L, SLAG, { cast: true }, 0); B.crease([[x - r * 0.6, y - r * 0.2], [x, y + r * 0.1], [x + r * 0.2, y + r * 0.7]], 1, -0.26, [id]); B.crease([[x, y + r * 0.1], [x + r * 0.7, y - r * 0.3]], 1, -0.22, [id]); }
  // こうらの ふち
  { const R = [[-73, -33], [-50, -26], [-10, -22.6], [30, -22.6], [62, -25.6], [82, -33]]; B.tube(R, [5, 6.4, 7, 7, 6.4, 5], lv === 3 ? SEAM : lv === 2 ? RED : SLAG); const id = cv.cur; for (const x of [-56, -36, -14, 8, 30, 52, 70]) B.crease([[x, -36], [x + 1.4, -16]], 1.2, -0.3, [id]); if (lv === 1) B.tube([[-73, -33], [-50, -26], [-10, -22.6], [2, -22.6]], [1.4, 2, 2, 1], LAVA, { ol: 'soft', cast: false, clip: id, bias: 0.4 }); }
  // ───── 頭 ─────
  const H = K.sub(hx, hy, (heavy ? 0.1 : lv === 2 ? w * 0.06 : 0) + S.wind * 0.14 - S.hit * 0.06, 1.24), op = S.open;
  if (op > 0.2) { H.poly([[-20, 6], [-6, 9], [8, 7], [6, 14 + op * 4], [-6, 18 + op * 4], [-17, 13 + op * 4]], MAW); H.ball(-7, 15 + op * 3, 7, 3, TON, { ol: 'none', clip: cv.cur, cast: false }); H.poly([[-22, 12 + op * 4], [-6, 15.4 + op * 5], [14, 10 + op * 3], [17, 15 + op * 3], [-2, 23 + op * 5], [-21, 18 + op * 5]], SKNB, { cast: false }); }
  const hd = H.poly([[-25, 6], [-26, -2], [-21, -9], [-14, -17], [0, -22], [14, -18], [21, -6], [22, 7], [16, op > 0.2 ? 12 : 16.4], [0, op > 0.2 ? 12 : 19.4], [-16, op > 0.2 ? 12 : 18.4], [-24, 13]], SKN, { sph: [-6, -6, 28, 23] }, 5);
  H.poly([[-34, 3], [-20, 3], [-6, 6], [8, 5], [24, 4], [20, 24], [-28, 24]], SKNB, { ol: 'none', clip: hd, cast: false }, 4);
  for (const [x, y, r] of [[13, -12, 2.6], [17, -5, 2], [7, -17, 2]]) H.ball(x, y, r, r * 0.8, heavy || lv === 1 ? SLAG : GLOS, { ol: 'soft', cast: false });
  // ひたいの 岩の かんむり（主の しるし）。~calm では つやつやの つの
  for (const [x, y, h, a] of [[-8, -18, 11, -0.24], [2, -20.6, 14, 0.06], [11, -17, 10, 0.4]]) { const T = H.sub(x, y, a); T.poly([[-5, 3], [-4, -h * 0.5], [0.6, -h], [4, -h * 0.44], [5, 3]], lv === 3 ? GLOS : lv === 2 ? RED : SLAG, { cast: false }, lv === 3 ? 3 : 0); if (lv === 3) T.ball(-1.4, -h * 0.4, 1, 2, SEAM, { ol: 'none', cast: false, bias: 0.9 }); }
  for (const [x, y] of [[-23, -1], [-18.6, -3]]) H.dot(x, y, 1, 0.8, '#6a2430');
  flush(H, 8, 4, 6.4, 4.2, heavy ? 0.6 : 0.95, '#ff5a48'); flush(H, -18, 4.4, 4, 3, heavy ? 0.5 : 0.8, '#ff5a48');
  // 目: ふだん … つかれて 半分 とじる・まゆが 八の字／~crack2 … きらきら／~calm … ほっと 細める
  const o = { iris: ['#5a1c14', '#e8702c', '#ffe88c'], lid: [0.42, 0.24, 0, 0.1][lv], tilt: lv < 2 ? -0.4 : -0.1, look: [-0.2, heavy ? 0.24 : 0] };
  if (lv === 3 && !S.hurt && (S.f === 6 || dn)) for (const [x, a] of [[-14.6, 4], [0, 5.4]]) H.ink([[x - a, -4.4], [x, -1.6], [x + a, -4.4]], 5, LINE);
  else if (lv === 2 && S.shut && !S.hurt) for (const [x, a] of [[-14.6, 4], [0, 5.4]]) H.ink([[x - a, -4], [x, -8], [x + a, -4]], 5, LINE);
  else { E(H, S, -14.6, -6, 8.4, 11, -1, o); E(H, S, 0.4, -6, 11, 12.6, 1, o); if (lv >= 2 && !S.shut && !S.hurt) for (const [x, k] of [[-13, 1], [2.6, 1.2]]) H.dot(x, -3, k, k, '#ffffff'); }
  if (lv < 2) for (const l of [[[-19, -12.4], [-15, -15], [-11.4, -15.4]], [[-4, -16], [1, -16], [6, -13.4]]]) H.ink(l, 5, '#5c2830');
  if (op <= 0.2) H.ink(lv === 0 ? [[-20, 9.4], [-14, 7.4], [-8, 8.8], [-2, 7.4], [4, 10]] : lv === 1 ? [[-21, 8], [-13, 9.6], [-4, 8.6], [3, 9]] : [[-22, 5.6], [-15, 10.4], [-5, 11], [4, 6]], 5, LINE);
  if (heavy && !dn) for (const [x, y] of [[15, -20], [22, -13]]) H.poly([[x, y - 4], [x + 2.4, y], [x, y + 2.6], [x - 2.4, y]], so(['#58a0d0', '#7cc4ec', '#a8e4fc', '#d4f6ff', '#ffffff', '#ffffff'], '#2c5c84'), { cast: false }, 3); // あせ
  // 足もと: ふだんは 石ころ、~crack は おちた かけら
  for (const [x, r] of lv === 0 ? [[-98, 4], [92, 5], [80, 3.4], [-30, 3.6], [10, 4.4], [26, 3]] : lv === 3 ? [[92, 4.4], [84, 3], [-20, 3.4], [8, 4]] : [[-96, 5], [-70, 3.4], [92, 5.4], [78, 4], [-14, 5], [4, 3.6], [18, 5.4]]) K.poly([[x - r, -1], [x - r * 0.8, -r * 0.9], [x, -r * 1.4], [x + r, -r * 0.7], [x + r * 1.1, -1]], SLAG, { cast: false }, 0);
};
const fire = (n, c1, c2) => (g, S) => { const T = S.idle ? S.t : 0.4; for (let i = 0; i < n; i++) { const q = (T + i * 0.41) % 1, x = -62 + i * (140 / Math.max(1, n - 1)); g.ell(x + Math.sin(q * 6 + i) * 4, -84 - q * 34, 1.8, 1.8, q < 0.5 ? c1 : c2, 0.95 * (1 - q)); } if (S.hit) for (const y of [-34, -46, -58]) g.line([[-118, y], [-104, y + 1]], '#ffffff', 0.9, 4); };
const shine = (g, S) => { const T = S.idle ? S.t : 0.2; for (const [x, y, p] of [[-40, -84, 0], [26, -92, 0.35], [62, -60, 0.7]]) g.star(x, y - 12, 2 + 3 * Math.abs(Math.sin((T + p) * Math.PI)), '#fff4b0', 0.95); };
const sigh = (g, S) => { if (S.down) return; const q = S.idle ? S.t : 0.3; g.ell(-112 - q * 3, -14 - q * 8, 3 + q * 2, 2.4 + q * 1.6, '#e8e0f0', 0.7 * (1 - q)); void curve; };
const big = (fn) => (g, S) => fn({ ell: (x, y, a, b, ...r) => g.ell(x * SC, y * SC, a * SC, b * SC, ...r), line: (l, ...r) => g.line(l.map(([x, y]) => [x * SC, y * SC]), ...r), star: (x, y, r0, ...r) => g.star(x * SC, y * SC, r0, ...r) }, S);
const box = { size: [136, 80], u: 2, pad: [8, 4], kind: 'dash' };
export const C16B_BOSS = { c16b_dorodon: { ...box, paint: dorodon(), over: big(sigh) }, 'c16b_dorodon~crack1': { ...box, paint: dorodon('crack1'), over: big(fire(4, '#ffd860', '#ff8038')) }, 'c16b_dorodon~crack2': { ...box, paint: dorodon('crack2'), over: big(fire(9, '#ffe880', '#ff8a40')) }, 'c16b_dorodon~calm': { ...box, paint: dorodon('calm'), over: big(shine) } };
