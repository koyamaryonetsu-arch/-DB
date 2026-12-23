// こまかい 魔物（人の 形・よろい・ゴーレム・からくり）その1: ゴーレムと からくり
//   前の 絵の 形・色・持ちものを そのまま、ざいしつ（石・真ちゅう・鉄）と つくりを こまかく。どうぐは mon-fine-d2-kit.js
import { gem6, mirror, arc, crest, lock, eye } from './mon-fine-kit.js';
import { human, eyeOf } from './mon-fine-rig2.js';
import { D2B } from './mon-fine-d2b.js';
import { D2C } from './mon-fine-d2c.js';
import { D2D } from './mon-fine-d2d.js';
import { D2E } from './mon-fine-d2e.js';
import { D2F } from './mon-fine-d2f.js';
import { D2G } from './mon-fine-d2g.js';
import { D2H } from './mon-fine-d2h.js';
import { D2I } from './mon-fine-d2i.js';
import { D2J } from './mon-fine-d2j.js';
import { D2K } from './mon-fine-d2k.js';
import { D2L } from './mon-fine-d2l.js';
import { D2M } from './mon-fine-d2m.js';
import { gear } from './mon-fine-mech.js';
import { M6, shape, curve, at, ink, dot, starPts, mix, TAU, gold, silver, bronze, iron, DARK, body, scaled, scaledFx, box, slab, lump, ball, limb, rivet, crack, pits, grain, moss, sheen, WHITE, lamps, fist, folds, blade, all, sparks, ghostMotes } from './mon-fine-d2-kit.js';

// ───── 大時計の番人: むねが 大きな 文字ばん、かたは 歯車。鉄の うでを ふりあげる からくりの 大男
const CLK = M6(['#4a2c12', '#7a4e1c', '#b07c30', '#cf9c46', '#ecc478', '#fff0c4'], '#2a180c'), CLKD = M6(['#38200e', '#5c3a16', '#80561f', '#a0702c', '#c09248', '#e8c488'], '#22130a'), GUN = M6(['#1e2028', '#363a46', '#565a68', '#787c8c', '#a4a8ba', '#e6e9f4'], '#121218'), FACE = M6(['#9a8468', '#c8b48e', '#e6d8b6', '#f6eed6', '#fffcf0', '#ffffff'], '#4c3820'), SKYG = ['#2f7fc4', '#7fd4ff', '#ffffff'], HAND = M6(['#6a1218', '#98201f', '#cc3430', '#e8584a', '#ff927c', '#ffd8cc'], '#3c0a10'), INKM = M6(['#0c0a12', '#14121c', '#201c28', '#322c3c', '#4c4458', '#7a7088']);
function clockGolem(cv, S) {
  const U = body(S, { dn: 15, y1: 30 }), tick = S.idle || S.shut ? S.t : 0.5, sw = S.swing;
  // 足
  for (const d of [-1, 1]) { const x = d * 18.4; const l = slab(cv, [[x - 9.6, -34 + U.by], [x + 9.6, -34 + U.by], [x + 9.6, -11], [x - 9.6, -11]], GUN, { bw: 4.4 }); sheen(cv, l, [[x - 4.6, -30], [x - 4.6, -14]], WHITE, 0.8); for (const y of [-24, -19]) crack(cv, l, [[x - 9.6, y], [x + 9.6, y]], 0.4);
    const b = slab(cv, [[x - 15, 0], [x - 14.4, -11], [x + 14.4, -11], [x + 15, 0]], INKM, { r: 3, bw: 3 }); crack(cv, b, [[x - 15, -3.4], [x + 15, -3.4]], 0.4); for (const k of [-9, 0, 9]) rivet(cv, [x + k, -7.2], 1.2, GUN); }
  // うで: 大きな 歯車の かた → くだの うで → 鉄の こぶし
  const arm = (d, e, h, r) => {
    const s = U(d * 38, -96);
    limb(cv, [s, e], [7, 6.4], GUN); for (const u of [0.42, 0.6, 0.78]) { const p = [mix(s[0], e[0], u), mix(s[1], e[1], u)], L = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, nx = -(e[1] - s[1]) / L * 7, ny = (e[0] - s[0]) / L * 7; crack(cv, cv.cur, [[p[0] - nx, p[1] - ny], [p[0] + nx, p[1] + ny]], 0.45, 0.45); }
    limb(cv, [e, h], [6.4, 5.4], GUN); ball(cv, e, 6.2, 6.2, bronze); rivet(cv, e, 2.4, iron);
    const a = Math.atan2(h[1] - e[1], h[0] - e[0]), c = [h[0] + Math.cos(a) * r * 0.86, h[1] + Math.sin(a) * r * 0.86], n = [-Math.sin(a), Math.cos(a)];
    limb(cv, [[h[0] - n[0] * 6, h[1] - n[1] * 6], [h[0] + n[0] * 6, h[1] + n[1] * 6]], 2.4, CLK);
    const f = ball(cv, c, r, r, GUN); ball(cv, c, r * 0.68, r * 0.68, INKM, { ol: 'soft', cast: false, bulge: 0.7 }); ball(cv, c, r * 0.44, r * 0.44, GUN, { ol: 'soft', cast: false }); cv.crease(arc(c[0], c[1], r * 0.84, r * 0.84, 185, 285, 10), 0.8, 0.4, { parts: [f] }); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + 0.5; rivet(cv, [c[0] + Math.cos(q) * r * 0.84, c[1] + Math.sin(q) * r * 0.84], r * 0.08 + 0.3, CLK); }
  };
  const shoulderGear = (d) => { const s = U(d * 38, -98); gear(cv, s[0], s[1], 13, 11, tick * TAU * d / 11 * 2 + 0.1, GUN, { hubM: INKM, in: iron, cast: true }); };
  arm(-1, U(-53 + sw * 1.4, -62), U(-49 + sw * 3, -45), 8.6);
  // 右うで: うえに ふりあげて いる。うつ 時に まえへ ふりおろす
  const up = () => { const w = Math.max(0, -sw), q = Math.max(0, sw), n = S.down, e = U(mix(54, 50, q) + w * 1, mix(-97, -76, q) - w * 8 + n * 26), h = U(mix(53, 31, q) + w * 1.6 - n * 3, mix(-111, -57, q) - w * 10 - S.breath * 0.6 + n * 58); arm(1, e, h, 12 + q * 2.4); shoulderGear(1); };
  if (sw <= 0) up();
  // 頭: ねじまきの つまみ・はこの 顔
  { const c = slab(cv, U.all([[-8, -139], [8, -139], [8, -128], [-8, -128]]), GUN, { r: 3, bw: 3 }); for (const x of [-4.4, 0, 4.4]) crack(cv, c, U.all([[x, -138], [x, -129]]), 0.5);
    slab(cv, U.all(box(-11, -132, 11, -128)), CLKD, { r: 1, bw: 1.4 });
    slab(cv, U.all(box(-18.4, -130, 18.4, -98)), CLK, { r: 2.4, bw: 3.4 });
    const f = slab(cv, U.all(box(-14.6, -126.4, 14.6, -103)), CLKD, { r: 1.6, bw: 1.8, cast: false, ol: 'soft', bs: -0.7 }); void f;
    for (const [x, y] of [[-16.4, -128], [16.4, -128], [-16.4, -101], [16.4, -101]]) rivet(cv, U(x, y), 1.1);
    slab(cv, U.all([[-14, -125.6], [14, -125.6], [13, -121], [-13, -121]]), CLK, { r: 0.8, bw: 1.6 });
    for (const d of [-1, 1]) slab(cv, U.all(box(d * 7.4 - 5.4, -120.6, d * 7.4 + 5.4, -113)), INKM, { r: 1, bw: 1, cast: false });
    lamps(cv, S, [[...U(-7.4, -116.8), -1], [...U(7.4, -116.8), 1]], { rx: 4.3, ry: 2.8, rect: true, cols: SKYG });
    const o = S.open * 1.6, g = slab(cv, U.all(box(-9.4, -110.4 - o * 0.3, 9.4, -106 + o)), INKM, { r: 1, bw: 1, cast: false }); for (const x of [-5.6, -1.9, 1.9, 5.6]) cv.crease(U.all([[x, -110], [x, -106.4 + o]]), 0.5, 0.7, { parts: [g] }); }
  // どう: 真ちゅうの はこ・ふち・ねじ
  const b = slab(cv, U.all(box(-38, -100, 38, -28)), CLK, { r: 2.6, bw: 4.6 });
  { const f = U.all(box(-33.4, -95.6, 33.4, -32.4)); cv.crease([...f, f[0]], 0.5, -0.45, { parts: [b] }); cv.crease([...f, f[0]].map(([x, y]) => [x + 0.8, y + 0.9]), 0.4, 0.3, { parts: [b] }); }
  sheen(cv, b, U.all([[-29.6, -93], [-29.8, -62], [-29.6, -36]]), M6(['#e0b060', '#e8bc70', '#f2cc88', '#f8dca4', '#fff0cc', '#fff']), 2.6); sheen(cv, b, U.all([[-24.6, -40], [-24.6, -34]]), WHITE, 0.6);
  for (const [x, y] of [[-35.4, -97], [35.4, -97], [-35.4, -31], [35.4, -31], [35.4, -64], [-35.4, -64]]) rivet(cv, U(x, y), 1.4);
  for (const d of [-1, 1]) { crack(cv, b, U.all([[d * 32, -88], [d * 27, -93]]), 0.5); cv.part({ ol: 'soft', cast: false }); cv.poly(starPts(...U(d * (d < 0 ? 19.6 : 27.6), -38.4), 3.4, 0.46), CLKD, { n: [0.2, 0.3] }); }
  // 文字ばん
  { const q = U(0, -68), r = 24.4; ball(cv, q, r, r, CLKD); cv.part({ ol: 'soft', cast: false }); cv.ell(q[0], q[1], r - 1.5, r - 1.5, gold, { bulge: 0.9 }); const f = ball(cv, q, 20.4, 20.4, FACE, { bulge: 0.34, cast: false }); cv.crease(arc(q[0], q[1], 14.4, 14.4, 0, 360, 40), 0.24, -0.3, { parts: [f] });
    for (let i = 0; i < 60; i++) { if (i % 5 === 0) continue; const a = i / 60 * TAU; dot(cv, q[0] + Math.cos(a) * 18.6, q[1] + Math.sin(a) * 18.6, 0.3, 0.3, '#a08458'); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = i % 3 === 0; cv.part({ ol: 'none', cast: false }); const T = at(q[0] + Math.cos(a) * 17.2, q[1] + Math.sin(a) * 17.2, a); cv.poly(T.all(k ? [[-2, -0.9], [2, -0.9], [2, 0.9], [-2, 0.9]] : [[-1.2, -0.5], [1.2, -0.5], [1.2, 0.5], [-1.2, 0.5]]), k ? INKM : CLKD, { n: [-0.2, -0.2] }); }
    gear(cv, q[0] + 6, q[1] + 7.4, 3.6, 9, tick * TAU / 9, bronze); gear(cv, q[0] - 1.6, q[1] + 9.8, 2.6, 8, -tick * TAU / 8 + 0.2, CLK);
    const hnd = (a, L, w, m) => { const T = at(q[0], q[1], a); cv.part({ ol: 'line' }); cv.poly(T.all([[-w, 2.6], [-w, -L * 0.62], [-w * 1.9, -L * 0.7], [0, -L], [w * 1.9, -L * 0.7], [w, -L * 0.62], [w, 2.6]]), m, { n: 'bevel', bw: 1 }); };
    hnd(0.02 + (S.f % 2 && S.idle ? 0.1 : 0), 15.6, 1.1, INKM); hnd(-1.05, 12.8, 1.2, HAND); rivet(cv, q, 2.4, gold);
    sheen(cv, f, arc(q[0], q[1], 17.6, 17.6, 200, 262, 9), WHITE, 1.1); }
  // したの とびら・ひょうさつ
  { const p = U(0, -35.4); slab(cv, [[p[0] - 13, p[1] - 4.4], [p[0] + 13, p[1] - 4.4], [p[0] + 13, p[1] + 4], [p[0] - 13, p[1] + 4]], gold, { r: 1.6, bw: 1.6 }); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(p[0], p[1] - 0.2, 3.2, 0.46), CLKD, { n: [0.2, 0.3] }); for (const d of [-1, 1]) { rivet(cv, [p[0] + d * 10.6, p[1]], 0.9, CLKD); ink(cv, [[p[0] + d * 4.6, p[1] - 0.2], [p[0] + d * 8.6, p[1] - 0.2]], '#7a4a14', 2); } }
  shoulderGear(-1); if (sw > 0) up();
}

// ───── 石の子ども: 石を ほった 小さな フクロウ。むねに 星、あたまに こけ。はねは うすい 石の いた
const STO = M6(['#45444f', '#686672', '#8c8a98', '#a9a7b6', '#ccccd8', '#f6f6fb'], '#26242e'), STOD = M6(['#36343f', '#53515e', '#73717f', '#918f9e', '#b2b1c0', '#dedeea'], '#1e1c26'), STOL = M6(['#73718a', '#9a98a9', '#bebdcb', '#d6d5e0', '#ecebf3', '#ffffff'], '#3c3a48'), AMB = M6(['#8a5410', '#b87c1c', '#e4a838', '#ffcf5e', '#ffe898', '#fffbe0'], '#4c2c0c');
function ishinoko(cv, S) {
  const U0 = body(S, { dn: 0, y0: 0, y1: 1, br: 1.6, wd: 3 }), U = Object.assign((x, y) => { const p = U0(x, y); return [p[0], p[1] - 2.6 + S.down * 2.4 + (y < -40 ? S.down * 5 : 0) - S.hit * 2]; }, {}); U.all = (l) => l.map(([x, y]) => U(x, y));
  const gr = grain(5, 0.12, 6, U0), f = -S.flap * 0.3 - S.wind * 0.35 + S.hit * 0.4 + S.down * 0.95;
  // はね
  for (const d of [-1, 1]) { const T = at(...U(d * 15.6, -36), 0, 1, d), R = at(0, 0, f), W = (l) => l.map((p) => T(R(p))); const w = slab(cv, W([[-1, -4.6], [16, -11.4], [15.4, 3], [6.4, 9.6], [-1.6, 5]]), STOD, { r: 1.4, bw: 2.4, tex: gr }); for (const [a, b] of [[[3, -2], [14.4, -6.6]], [[3, 1.6], [14.4, -1.4]], [[3, 5], [11.4, 3.6]]]) crack(cv, w, W([a, b]), 0.42, 0.5); for (const [a, b] of [[[10.4, -8.6], [10, -4.8]], [[8.6, -4], [8.4, -0.2]]]) crack(cv, w, W([a, b]), 0.36, 0.4); if (d > 0) moss(cv, w, ...W([[1.6, 5.4]])[0], 3, 1.7, 5); }
  // 足
  for (const d of [-1, 1]) for (const k of [-2.6, 0, 2.6]) { cv.part({ ol: 'line', cast: false }); cv.ell(...U(d * 6 + k, -4.4 + Math.abs(k) * -0.24), 1.9, 2.7, AMB); }
  // どう
  const c = U(-1, -28), b = lump(cv, U.all(mirror([[0, -46], [11, -44], [17, -34], [17.6, -22], [13, -11.4], [5, -6.4], [0, -5.8]])), STO, { sph: [c[0], c[1], 19, 22], tex: gr });
  const by = lump(cv, U.all(mirror([[0, -36], [7.4, -34], [10.4, -25], [8, -14], [0, -9.6]])), STOL, { clip: b, ol: 'soft', cast: false, tex: gr });
  for (const d of [-1, 1]) for (const [x, y] of [[13.6, -34], [14.6, -27], [13.4, -20], [11, -14]]) crack(cv, b, curve(U.all([[d * (x - 2.2), y - 1.4], [d * x, y + 1.2], [d * (x + 2.4), y - 1]]), 4), 0.34, 0.45);
  for (const [x, y] of [[-4.6, -31], [0, -32], [4.6, -31], [-5.4, -14.4], [0, -13], [5.4, -14.4]]) crack(cv, by, curve(U.all([[x - 1.8, y - 0.8], [x, y + 1], [x + 1.8, y - 0.8]]), 4), 0.3, 0.34);
  cv.part({ ol: 'line', cast: false }); cv.poly(starPts(...U(0, -22.4), 5.6, 0.5), M6(['#c89a34', '#e8c050', '#ffe07a', '#fff0ae', '#fffbe0', '#ffffff'], '#7a5a20'), { n: 'bevel', bw: 1.8 });
  moss(cv, b, ...U(-10, -11.6), 5.4, 2.8, 8); moss(cv, b, ...U(8, -7.6), 4, 1.8, 4); crack(cv, b, U.all([[12, -40], [14, -36.4], [12.4, -33.6], [14.6, -30.6]]), 0.4);
  // 頭
  const H = at(...U(0, -57), S.sway * 0.035 + S.hurt * 0.12 + S.down * 0.16 + S.wind * -0.06, 1), hc = H([-1, -1]);
  for (const d of [-1, 1]) { const e = slab(cv, H.all([[d * 4.6, -11], [d * 9.4, -15.4], [d * (12.4 + S.ear * 0.4), -21], [d * 15.6, -13], [d * 16, -5]]), STOD, { r: [1, 1, 0.5, 1.4, 1], bw: 2.2, tex: gr }); crack(cv, e, H.all([[d * 11.4, -17], [d * 12, -11]]), 0.44, 0.44); }
  const h = lump(cv, H.all(mirror([[0, -15.6], [9.4, -14.4], [15.4, -8], [16.6, 1], [13.6, 9.6], [6.4, 14.6], [0, 15.6]])), STO, { sph: [hc[0], hc[1], 18.4, 17.4], tex: gr });
  cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(shape(H.all(mirror([[0, -6], [4, -10.4], [10, -10], [14.4, -4], [13.4, 4], [7.4, 8.4], [2.6, 8], [0, 11]])), 4), STOL, { n: 'sphere', tex: gr });
  for (const x of [-4.4, 0, 4.4]) crack(cv, h, H.all([[x, -14], [x * 0.7, -10.4]]), 0.36, 0.4);
  for (const d of [-1, 1]) { const p = H([d * 7.2, -0.6]); ball(cv, p, 6.2, 6.4, AMB, { cast: false, bulge: 0.6 }); if (S.hurt || S.shut) eyeOf(cv, S, p, 7, 7, d, { rim: '#3a240c' }); else { dot(cv, p[0] - d * 0.4, p[1] + 0.3, 3.5, 3.9, '#221626'); dot(cv, p[0] - d * 0.4, p[1] + 2.2, 2.2, 1.3, '#6a4410'); dot(cv, p[0] - 1.7, p[1] - 1.5, 1.4, 1.5, '#ffffff'); dot(cv, p[0] + 1, p[1] + 1.8, 0.6, 0.6, '#fff0c0'); } }
  if (S.open > 0.3) lump(cv, H.all([[-2.2, 6.6], [2.2, 6.6], [0, 10.4 + S.open * 2]]), AMB, { bias: -0.3, k: 2 });
  slab(cv, H.all([[-2.8, 4.2], [0, 3], [2.8, 4.2], [0, 9.6]]), AMB, { r: 0.7, bw: 1.6 });
  moss(cv, h, ...H([13, 9.4]), 4, 3.4, 6); moss(cv, h, ...H([-4, -15.4]), 6.4, 2.2, 9); crack(cv, h, H.all([[8.4, -14], [9.6, -11], [7.8, -9.6]]), 0.36);
  { const w = S.sway * 0.2; for (const [a, L] of [[-0.7 + w, 5.4], [0.5 + w, 6.6]]) { const T = at(...H([-3.4, -15.6]), a); lump(cv, T.all([[0, 0.6], [-1.9, -L * 0.45], [0, -L], [1.9, -L * 0.45]]), M6(['#2a5a28', '#3f8036', '#64ac4a', '#94d468', '#caf49c', '#f6ffe0'], '#183818'), { k: 3 }); } }
}

// ───── 砂岩ゴーレム: 積んだ 砂岩の 大きな 体、赤い 太陽と 目の しるし。腕を ふりかぶって 大ぶり
const SND = M6(['#5e3818', '#935e30', '#c18a50', '#d49c60', '#ecc088', '#ffeac6'], '#38200e', [-0.42, -0.1, 0.32, 0.8, 0.97]), SNDD = M6(['#4a2a12', '#744720', '#9c6b38', '#bb884e', '#d6a872', '#f4d4a8'], '#2c180a'), TERRA = M6(['#5a1a10', '#7e2a18', '#a43e22', '#c45a34', '#e08254', '#ffbc94'], '#380e08'), TEAL = ['#128a86', '#46ecdc', '#ffffff'];
function sandstone(cv, S) {
  const U = body(S, { dn: 15, y1: 30 }), gr = grain(3, 0.13, 7, U, 0.8), t = { tex: gr };
  const legs = () => { for (const d of [-1, 1]) { const x = d * 15; const l = slab(cv, [[x - 10.6, -34 + U.by], [x + 10.6, -34 + U.by], [x + 11, -8], [x - 11, -8]], SND, { ...t, bw: 3.4 }); crack(cv, l, [[x - 11, -21 + U.by * 0.5], [x + 11, -21 + U.by * 0.5]], 0.6); crack(cv, l, [[x - d * 2, -20 + U.by * 0.5], [x - d * 2, -9]], 0.5); pits(cv, l, x - 9, -31, x + 9, -11, 6, d + 4); const f = slab(cv, [[x - 13, 0], [x - 12.6, -9], [x + 12.6, -9], [x + 13, 0]], SNDD, { ...t, r: 2.4, bw: 3 }); for (const k of [-4.4, 4.4]) crack(cv, f, [[x + k, -5.4], [x + k, 0]], 0.5); } };
  legs();
  const hip = slab(cv, U.all([[-23, -42], [23, -42], [25, -29], [9, -26], [-9, -26], [-25, -29]]), SNDD, t); crack(cv, hip, U.all([[-24, -35], [24, -35]]), 0.5); for (const x of [-15, 0, 15]) crack(cv, hip, U.all([[x, -34.6], [x, -27]]), 0.5);
  { const p = U(0, -33); slab(cv, [[p[0] - 6.4, p[1] - 6], [p[0] + 6.4, p[1] - 6], [p[0] + 5, p[1] + 7], [p[0], p[1] + 10], [p[0] - 5, p[1] + 7]], TERRA, { r: 1, bw: 1.6 }); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(p[0], p[1] + 0.6, 3.6, 0.46), SND, { n: [-0.2, -0.4] }); }
  // うで
  const arm = (d) => {
    const sw = d > 0 ? S.swing : S.swing * 0.2, w = Math.max(0, -sw), q = Math.max(0, sw), s = U(d * 38, -80), e = U(d * (46 - q * 4 + w * 2), -58 - w * 30 - q * 4), h = U(d * (46 - q * 17 + w * 1), -37 - w * 74 + q * 5);
    const seg = (a, b, r, m, sd) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / L, y = (b[1] - a[1]) / L, P = (u, v) => [a[0] + x * u - y * v, a[1] + y * u + x * v]; const i = slab(cv, [P(0, -r), P(L, -r * 1.02), P(L, r * 1.02), P(0, r)], m, { ...t, r: 2, bw: 3.6 }); pits(cv, i, a[0] - r, Math.min(a[1], b[1]), a[0] + r, Math.max(a[1], b[1]), 3, sd); return [i, P, L]; };
    seg(s, e, 8.6, SND, 11 + d); const [i, P, L] = seg(e, h, 9.4, SND, 21 + d); cv.part({ ol: 'soft', clip: i, cast: false }); cv.stroke([P(L * 0.36, -10), P(L * 0.36, 10)], 2, TERRA, { n: [-0.1, -0.2] }); for (const k of [-6, -2, 2, 6]) { cv.part({ ol: 'none', clip: i, cast: false }); cv.poly([P(L * 0.36 - 1.2, k), P(L * 0.36, k + 1.1), P(L * 0.36 + 1.2, k), P(L * 0.36, k - 1.1)], SND, { n: [-0.2, -0.3] }); }
    fist(cv, h, 12, SND, { ...t, d });
  };
  arm(-1); if (S.swing <= 0) arm(1);
  // どう: 石積み
  const b = slab(cv, U.all([[-33, -84], [33, -84], [36, -78], [35, -50], [28, -40], [-28, -40], [-35, -50], [-36, -78]]), SND, { ...t, r: 3, bw: 4.4 });
  crack(cv, b, U.all([[-36, -64], [36, -64]]), 0.8, 0.6); crack(cv, b, U.all([[-1.4, -84], [-1.4, -65]]), 0.7, 0.55); crack(cv, b, U.all([[-16.4, -63], [-16.4, -41]]), 0.7, 0.55); crack(cv, b, U.all([[12.6, -63], [12.6, -41]]), 0.7, 0.55); crack(cv, b, U.all([[-35, -52], [-17, -52]]), 0.6); crack(cv, b, U.all([[13, -51], [35, -51]]), 0.6);
  crack(cv, b, U.all([[-27, -61], [-23.6, -57.4], [-25.6, -54]]), 0.5); crack(cv, b, U.all([[20, -83], [17.4, -79.6], [19.4, -77]]), 0.5); crack(cv, b, U.all([[2, -41], [4.4, -46], [2.4, -49], [5, -53]]), 0.5); pits(cv, b, -32, -81, 32, -43, 16, 7);
  // しるし: 太陽と 目、したに 歩く 星
  { const p = U(-16, -74); cv.part({ ol: 'soft', cast: false }); cv.stroke(arc(p[0], p[1], 4, 4, 0, 360, 20), 1, TERRA, { n: [0.1, 0.2] }); dot(cv, p[0], p[1], 1.3, 1.3, '#8c3420'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ink(cv, [[p[0] + Math.cos(a) * 6, p[1] + Math.sin(a) * 6], [p[0] + Math.cos(a) * 7.6, p[1] + Math.sin(a) * 7.6]], '#a43e22', 3); }
    const q = U(13, -74); cv.part({ ol: 'soft', cast: false }); cv.poly(shape([[q[0] - 7, q[1]], [q[0], q[1] - 3.2], [q[0] + 7, q[1]], [q[0], q[1] + 3.2]], 4), TERRA, { n: [0.1, 0.2] }); dot(cv, q[0], q[1], 4.6, 1.8, '#f0c890'); dot(cv, q[0], q[1], 1.6, 1.7, '#3a140c'); ink(cv, curve([[q[0] - 1, q[1] + 3], [q[0] - 1.6, q[1] + 6], [q[0] - 4.4, q[1] + 6.4]], 4), '#a43e22', 3);
    for (const [x, y, k] of [[-7, -57, 0], [-1.6, -57, 1], [3.8, -57, 2], [9, -57, 0]]) { const g = U(x, y); if (k === 1) ink(cv, [[g[0] - 1.6, g[1] - 2], [g[0], g[1] + 0.6], [g[0] + 1.6, g[1] - 2]], '#a86034', 3); else if (k === 2) ink(cv, [[g[0] - 1.6, g[1]], [g[0] + 1.6, g[1]]], '#a86034', 3); else { cv.part({ ol: 'none', cast: false }); cv.poly(starPts(g[0], g[1] - 0.6, 2, 0.5), TERRA, { n: [0.1, 0.2] }); } } }
  if (S.swing > 0) arm(1);
  for (const d of [-1, 1]) { const p = U(d * 38, -83), i = ball(cv, p, 15.4, 13.6, SND, { ...t, rot: d * 0.24 }); crack(cv, i, arc(p[0], p[1] + 1, 11.6, 9.8, d > 0 ? 200 : 210, d > 0 ? 330 : 340, 10), 0.6, 0.45); crack(cv, i, d > 0 ? [[p[0] + 4, p[1] - 3], [p[0] + 7, p[1] + 1], [p[0] + 6, p[1] + 4], [p[0] + 9, p[1] + 7]] : [[p[0] - 8, p[1] + 2], [p[0] - 5, p[1] + 5]], 0.5); pits(cv, i, p[0] - 10, p[1] - 6, p[0] + 10, p[1] + 9, 7, 31 + d); }
  // 頭
  const H = at(...U(0, -84 + S.hit * 1.4 + S.down * 5), S.hurt * 0.07, 1), h = slab(cv, H.all([[-13.6, -23], [13.6, -23], [14.6, 0], [9, 3], [-9, 3], [-14.6, 0]]), SND, { ...t, r: 2.8, bw: 3.6 });
  const v = slab(cv, H.all([[-11.6, -15], [11.6, -15], [11, -6.6], [-11, -6.6]]), DARK, { r: 1.2, bw: 1, cast: false }); void v;
  const br = slab(cv, H.all([[-14, -19.4], [14, -19.4], [13, -14], [2.4, -12.6], [-2.4, -12.6], [-13, -14]]), SNDD, { ...t, r: 1, bw: 1.8 }); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(...H([0, -16.6]), 2.4, 0.5), TERRA, { n: [0, 0.1] }); void br;
  lamps(cv, S, [[...H([-5.6, -10.4]), -1], [...H([5.6, -10.4]), 1]], { rx: 3.9, ry: 2.8, cols: TEAL });
  if (S.open > 0.5) slab(cv, H.all(box(-6.4, -3.6, 6.4, 0)), DARK, { r: 0.8, bw: 0.8, cast: false }); else crack(cv, h, H.all([[-7, -2.4], [7, -2.4]]), 0.7, 0.7);
  crack(cv, h, H.all([[8, -23], [6.4, -20.6]]), 0.5); pits(cv, h, H([-12, -5])[0], H([0, -5])[1], H([12, 0])[0], H([0, 1])[1], 5, 13);
}

// ───── 古城のよろい: 空っぽの 古い よろい。さびた 鉄、金の ふち、すり切れた 赤い マント。青緑の 目だけが うかぶ
const PLT = M6(['#2c2b36', '#4e4d5a', '#737280', '#93929f', '#babac6', '#f2f2f8'], '#1c1a24', [-0.36, -0.02, 0.34, 0.66, 0.9]), PLTD = M6(['#1e1d27', '#383743', '#545361', '#706f7d', '#9392a0', '#ccccd8'], '#14121a', [-0.36, -0.02, 0.34, 0.66, 0.9]), CRIM = M6(['#3a0c14', '#5e1620', '#84222a', '#a83438', '#cc5450', '#f09c8c'], '#22060c'), OLDG = M6(['#4a3010', '#7a541a', '#a87c2a', '#cfa444', '#ecca74', '#fff2c0'], '#2a1a0a', [-0.36, -0.02, 0.34, 0.66, 0.9]), RUST = M6(['#5a2c14', '#7e4220', '#a05c30', '#bc7844', '#d69a62', '#eec090']);
const rust = (cv, id, p, r, k = 1) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([[p[0] - r, p[1]], [p[0] - r * 0.3, p[1] - r * 0.7], [p[0] + r * 0.8, p[1] - r * 0.4], [p[0] + r * 0.9, p[1] + r * 0.5], [p[0] + r * 0.2, p[1] + r * (0.9 * k)], [p[0] - r * 0.4, p[1] + r * 0.5]], 3), RUST, { n: [0.1, 0.1] }); };
const castleArmor = human({
  s: 1.16, handR: [23.4, -46], handL: [22, -49], rotR: 0.02, arm: { m: PLTD, m2: PLT, hand: PLTD, hr: 4 }, shield: true,
  cape(cv, U, S) { const w = S.sway * 1.6, id = lump(cv, [U(-15, -68), U(15, -68), U(22 + w, -30), U(20.6 + w, -14), U(17 + w, -17.4), U(14 + w, -9), U(9 + w, -14), U(4 + w, -7.4), U(-1 + w, -13), U(-5 + w, -7), U(-10 + w, -14), U(-14 + w, -9.4), U(-17 + w, -17), U(-21.4 + w, -13), U(-22 + w, -30)], CRIM, { k: 2, cx: 0.9 }); folds(cv, id, [[U(-12, -60), U(-17, -34), U(-16 + w, -18)], [U(12, -60), U(16, -34), U(16 + w, -18)], [U(-1, -40), U(0, -24), U(-1 + w, -14)]]); for (const [x, y] of [[-17, -26], [18, -30], [1, -20]]) { cv.part({ ol: 'none', clip: id, cast: false }); const p = U(x + w, y); cv.poly([[p[0] - 1, p[1] - 1.6], [p[0] + 1.2, p[1] - 0.6], [p[0] + 0.4, p[1] + 1.8]], DARK, { n: [0, 0] }); } },
  legs(cv, U, S) {
    const by = U(0, -34)[1] + 39.4;
    for (const d of [-1, 1]) { const h = U(d * 7.2, -36), k = [d * (9.4 + S.down * 8), -22 + by * 0.5], f = [d * 9.8 + (d < 0 ? -S.hit * 5 : S.hit * 2), -6];
      limb(cv, [h, k], [6.6, 5.6], PLT); sheen(cv, cv.cur, [[h[0] - 2.6, h[1] + 4], [k[0] - 2.4, k[1] - 3]], WHITE, 0.7); limb(cv, [k, f], [5.4, 5], PLT); sheen(cv, cv.cur, [[k[0] - 2.2, k[1] + 4], [f[0] - 2, f[1] - 2]], WHITE, 0.6); rust(cv, cv.cur, [f[0] + 2, f[1] - 3], 2);
      ball(cv, k, 5.6, 5, PLTD); cv.part({ ol: 'line' }); cv.poly([[k[0], k[1] - 4], [k[0] + 3, k[1]], [k[0], k[1] + 4], [k[0] - 3, k[1]]], OLDG, { n: 'bevel', bw: 1.2 });
      const b = lump(cv, [[f[0] - 9 - (d < 0 ? 5 : 0), 0], [f[0] - 8 - (d < 0 ? 4 : 0), -3.4], [f[0] - 3, -8], [f[0] + 4, -8], [f[0] + 8 + (d > 0 ? 4 : 0), -3.4], [f[0] + 9 + (d > 0 ? 5 : 0), 0]], PLTD, { k: 3 }); for (const q of [-4.6, 0, 4.6]) crack(cv, b, [[f[0] + q - 1.4, -6.4 + Math.abs(q) * 0.3], [f[0] + q * 1.4, -0.6]], 0.36, 0.4); } },
  torso(cv, U, S) {
    // こしの いた 3だん
    for (const [y, w] of [[-32, 17], [-36.4, 16], [-40.6, 14.6]]) { const i = slab(cv, all(U, [[-w, y - 4], [w, y - 4], [w + 1.4, y + 3.4], [0, y + 5.4], [-w - 1.4, y + 3.4]]), PLT, { r: 1.2, bw: 1.8 }); if (y > -33) { rust(cv, i, U(-9, y + 1), 2.2, 1.6); rust(cv, i, U(8.6, y - 0.4), 1.6); } }
    const c = U(-1, -55), id = lump(cv, mirror([[0, -70], [10.6, -69], [16, -63], [16, -51], [13.4, -43], [6, -39.6], [0, -39]]).map((p) => U(...p)), PLT, { sph: [c[0], c[1], 19, 23] });
    crack(cv, id, [U(0, -66), U(0, -40)], 0.9, 0.6); for (const d of [-1, 1]) { crack(cv, id, curve([U(d * 13.6, -58), U(d * 8, -53.6), U(d * 1, -52.6)], 4), 0.6, 0.42); crack(cv, id, curve([U(d * 11.6, -47), U(d * 6, -45), U(d * 1, -44.6)], 4), 0.5, 0.36); for (const y of [-64, -44]) rivet(cv, U(d * (y < -50 ? 13 : 11.4), y), 0.9, OLDG); }
    sheen(cv, id, [U(-10.4, -65), U(-9, -56), U(-6.6, -47)], WHITE, 1.3); rust(cv, id, U(7.6, -49), 2.8, 1.9); rust(cv, id, U(11.6, -61), 1.6); crack(cv, id, [U(3.4, -62), U(6.4, -59), U(5, -57), U(8.4, -54.6)], 0.4, 0.6);
    cv.part({ ol: 'line' }); cv.stroke(curve([U(-11.6, -69), U(0, -65.6), U(11.6, -69)], 5), 1.5, OLDG); cv.part({ ol: 'line' }); cv.stroke(curve([U(-14, -41.6), U(0, -39.4), U(14, -41.6)], 5), 1.7, OLDG); crest(cv, ...U(0, -39.6), 1.7, CRIM, OLDG, OLDG); void S;
  },
  right(cv, T, S) { blade(cv, T, { L: 47, w: 3, m: PLT, guard: OLDG, gw: 6.6, grip: CRIM }); const id = cv.cur; void id; for (const [y, d] of [[-22, 1], [-33, -1]]) { cv.part({ ol: 'none', cast: false }); const p = T([d * 2.8, y]); cv.poly([[p[0], p[1] - 1.2], [p[0] - d * 1.4, p[1]], [p[0], p[1] + 1.2]], PLTD, { n: [0.3, 0.3] }); } void S; },
  left(cv, T) {
    const p = T([-1.6, 1]), r = 13.4; ball(cv, p, r, r, OLDG); ball(cv, p, r - 2.4, r - 2.4, PLTD, { ol: 'soft', cast: false }); const i = ball(cv, p, r - 4, r - 4, OLDG, { ol: 'soft', cast: false, bulge: 0.7 }); for (let q = 0; q < 8; q++) { const a = q * 0.7854 + 0.39; rivet(cv, [p[0] + Math.cos(a) * (r - 1.2), p[1] + Math.sin(a) * (r - 1.2)], 0.8, PLT); }
    cv.part({ ol: 'line' }); cv.poly(starPts(p[0], p[1], 6, 0.48), OLDG, { n: 'bevel', bw: 1.8 }); ball(cv, p, 2, 2, PLT, { cast: false }); crack(cv, i, [[p[0] + 5, p[1] - 8], [p[0] + 4, p[1] - 5], [p[0] + 7, p[1] - 3]], 0.4, 0.6); rust(cv, i, [p[0] - 5, p[1] + 6], 2.2);
  },
  shoulder(cv, U) { for (const d of [-1, 1]) { const p = U(d * 17.6, -67), i = ball(cv, p, 8.2, 7.8, PLT); sheen(cv, i, arc(p[0], p[1], 5.6, 5.4, 205, 285, 8), WHITE, 0.9); for (const y of [2.6, 5]) crack(cv, i, curve([[p[0] - 8, p[1] + y - 1], [p[0], p[1] + y + 1], [p[0] + 8, p[1] + y - 1]], 4), 0.4, 0.4); rivet(cv, [p[0] - d * 2, p[1] - 5], 0.9, OLDG); if (d > 0) rust(cv, i, [p[0] + 3, p[1] - 2], 1.8); } },
  head(cv, H, S) {
    { const w = S.sway * 0.8; for (const [x, h, k] of [[-2.6, -20.4, -1], [3.6, -20.6, 1], [0.4, -23, 0]]) lock(cv, H([x * 0.6, -13]), H([x, -18]), H([x * 1.5 + w + k, h]), 2.4, CRIM, { ol: 'line', tip: 0.3 }); }
    const c = H([-1, -1]), id = lump(cv, H.all(mirror([[0, -15], [8.4, -14], [10.8, -8], [11.6, 2], [9.4, 10.6], [4, 14], [0, 14.4]])), PLT, { sph: [c[0], c[1], 15, 18] });
    slab(cv, H.all([[-10.8, -4], [10.8, -4], [10.4, 2.4], [-10.4, 2.4]]), DARK, { r: 1, bw: 0.8, cast: false });
    lamps(cv, S, [[...H([-4.4, -0.7]), -1], [...H([4.4, -0.7]), 1]], { rx: 2.5, ry: 1.9, cols: ['#148c84', '#5cf0dc', '#ffffff'], tilt: 0.1 });
    cv.part({ ol: 'line' }); cv.poly(H.all([[-1.3, -5], [1.3, -5], [1.5, 11], [0, 14], [-1.5, 11]]), PLT, { n: 'bevel', bw: 0.9 });
    for (const d of [-1, 1]) for (const y of [5.4, 8]) for (const x of [3.8, 6.6]) dot(cv, ...H([d * x, y]), 0.6, 0.7, '#24232d'); sheen(cv, id, H.all([[-7.4, -12], [-8.4, -5]]), WHITE, 1); sheen(cv, id, H.all([[-8.2, 4], [-7, 9]]), WHITE, 0.8); rust(cv, id, H([7.6, -8.6]), 2);
    cv.part({ ol: 'line' }); cv.stroke(curve(H.all([[-9.6, -12.6], [0, -11.2], [9.6, -12.6]]), 5), 1.3, OLDG);
  },
});

export const D2 = {
  ...D2B, ...D2C, ...D2D, ...D2E, ...D2F, ...D2G, ...D2H, ...D2I, ...D2J, ...D2K, ...D2L, ...D2M,
  clock_golem: { size: [64, 72], u: 1.6, pad: [4, 8], kind: 'swing', paint: scaled(clockGolem, 0.8), over: scaledFx(sparks([[-30, -112, 3, 0, '#ffffff'], [24, -60, 2.6, 0.5, '#ffffff'], [58, -132, 3, 0.7, '#ffffff']]), 0.8) },
  c9a_ishinoko: { size: [34, 40], u: 2, pad: [3, 2], kind: 'dash', paint: ishinoko, over: sparks([[-22, -62, 2.4, 0.2], [22, -70, 3, 0.7], [8, -20, 2.4, 0.45]]) },
  castle_armor: { size: [44, 58], u: 2, pad: [9, 4], kind: 'swing', paint: castleArmor, over: ghostMotes([[-17, -92, 0], [18, -98, 0.5], [21, -30, 0.3], [-21, -34, 0.75]], '#5cf0dc') },
  sandstone_golem: { size: [62, 64], u: 1.6, pad: [4, 6], kind: 'swing', paint: scaled(sandstone, 0.8) },
};
void gem6; void crest; void lock; void eye; void silver; void bronze;
