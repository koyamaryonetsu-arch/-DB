// 第139回 D1 のこりの 魔物 その1: 闇ウルフ・ひとだまランプ・影の兵・岩のかけら・プチデビ・ランタンゴースト
//   どれも これまでの 絵の 形・色・持ちもの・表情の まま、ざいしつと うごきを こまかく した もの
import { M6, tone, shape, at, curve, mirror, lock, ink, dot, ouch, fang, blush, tufted, batWing, mix, clamp, mouthIn, tongue } from './mon-fine-kit.js';
import { beastHead, stripe, tube } from './mon-fine-rig.js';
import { side, hover, furs, sprinkle, twinkle, embers, flame } from './mon-fine-d1-kit.js';
import { body, lump, limb, slab, ball, facet, crack, pits, grain, folds, goggle, sheen, DARK, WHITE, swing3, moss } from './mon-fine-d2-kit.js';
import { norm, reach } from './mon-fine-d1boss-kit.js';
import { soft, crisp, pose, glow, rise, maw } from './mon-fine-d3.js';
import { lampOf } from './mon-fine-d3b.js';

const gold = tone('gold'), silver = tone('silver'), iron = tone('iron');
const VIO = M6(['#3a2064', '#54328e', '#7446b0', '#9464ce', '#ba92ea', '#ead6ff'], '#221040');

// ───── 闇ウルフ: 月の ない 夜の 黒い オオカミ。こい あい色の 毛、せなかの むらさきの すじ、金の 目
const DW = M6(['#191932', '#282846', '#38385c', '#4c4c76', '#6c6c9c', '#a6a6d2'], '#0d0d1e'), DWF = M6(['#121226', '#1e1e36', '#2a2a48', '#3a3a5e', '#54547e', '#8888b4'], '#0a0a18'), DWL = M6(['#3a3a64', '#4e4e7e', '#66669a', '#8080b4', '#a4a4d2', '#dadaf4'], '#1e1e3a'), DWC = M6(['#4a4660', '#6e6a88', '#9a96b4', '#c8c4dc', '#f0eefa', '#ffffff'], '#28243c');
const darkWolf = side({
  c: [9, -31], leg: 'paw', m: DW, far: DWF, claw: DWC, sink: 11, fwd: 7, amp: (x, y, nx, ny) => (ny > 0.3 ? 2.2 : 1), gap: 4,
  body: [[-18, -38], [-16, -26], [-9, -18.6], [4, -18.4], [18, -21], [29, -21.6], [35, -28], [33, -37], [23, -41.4], [8, -41], [-6, -43.6], [-15, -43]],
  belly: [[[-13, -27], [0, -25], [14, -26], [26, -26], [24, -15], [-10, -13]], DWL],
  bulge: [[25, -30.4, 9.2, 10.4, 0.1], [-8, -32, 8.6, 11, 0.15]],
  legs: [{ h: [-1, -25], f: 1, F: true, r: [6, 4, 3.4], pw: 4.8 }, { h: [28, -26], f: 33, r: [7.2, 4, 3.4], pw: 4.8 }, { h: [-9, -25], f: -11, F: true, near: true, r: [6.6, 4.3, 3.6], pw: 5.4 }, { h: [25, -27], f: 21, near: true, r: [8.4, 4.4, 3.6], pw: 5.4 }],
  tail(cv, B, S) { const w = S.sway * 2.2, t = tube(cv, [[31, -34], [38, -36], [42 + w * 0.5, -43], [42 + w, -54 + S.down * 14]].map(B), [2.6, 5.4, 5.6, 0.8], DW, { amp: 1.6, gap: 3.2 }); furs(cv, [t.id], B, [[37, -37, 0.6], [41, -44, 0.9]], { a: 0.5, l: 3 }); },
  skin(cv, B, S, all) {
    furs(cv, all, B, sprinkle(-12, -37, 30, -24, 8, 5, 3), { a: 0.5, l: 3.2, d: -0.24 });
    // せなかの むらさきの すじ
    for (const [pts, r] of [[[[-8, -37.4], [2, -34.6], [12, -36], [22, -35.4], [31, -32.6]], 1.7], [[[-1, -31], [8, -31.4], [17, -31.4]], 0.9]]) stripe(cv, all, pts.map(B), r, VIO);
  },
  mid(cv, B, S) { for (const [x, y, a, b] of [[15, -39, 21, -42.4], [8, -39.4, 14.6, -44], [1, -40, 8, -45.6], [-5, -41, 2, -47]]) lock(cv, B([x - 2, y + 1.4]), B([mix(x, a, 0.5) - 1, mix(y, b, 0.7)]), B([a + S.sway * 0.6, b - S.wind * 2.4 - S.hit * 1.6]), 3.6, DW, { ol: 'line', tip: 0.16, cast: false }); },
  neck: { from: [-7, -31], mid: [-13, -39], to: [6, 4], r: [11.4, 11.4, 10], m: DW, amp: 2.8, gap: 4.4 },
  head: {
    x: -22, y: -44, s: 1.06, rot: -0.04,
    paint(cv, T, S) {
      beastHead(cv, T, S, { m: DW, far: DWF, muz: DWL, jaw: DWL, snout: 10, cheek: 3.6, ruff: DW, ruffAmp: 3.2, ear: { h: 14.4, w: 5.4, in: M6(['#2e1c4a', '#422a66', '#5c3e86', '#7a58a8', '#a486cc', '#dccaf2']) }, iris: ['#c8801a', '#ffc840', '#fff0a8'], pupil: 'round', pr: 0.42, lid: 0.26, tilt: 0.22, ew: 8.2, eh: 8, brow: DWF, line: '#0d0d1e', white: '#fff4d0', marks(c, t, id) { stripe(c, id, t.all([[-7.4, -5], [-4, -10], [-1, -12.4]]), 1.1, VIO); furs(c, [id], t, [[6, 1], [8, 4], [5, 6], [8, -3]], { a: 0.5, l: 3 }); } });
      if (S.open < 0.1) for (const x of [-12, -7.6]) fang(cv, ...T([x, 4]), 1, x < -10 ? 3.2 : 2.2);
    },
    post(cv, T, S) { for (const [x, y, a, b] of [[1.4, -11, 1, -14.6], [4.6, -10.4, 6, -14]]) lock(cv, T([x, y]), T([mix(x, a, 0.5) + 0.6, mix(y, b, 0.6)]), T([a + S.sway * 0.4, b]), 2, DW, { ol: 'line', tip: 0.2, cast: false }); },
  },
});
const darkFx = (g, S) => { for (const [x, y, p] of [[-10, -4, 0], [16, -4, 0.35], [36, -6, 0.7], [-26, -6, 0.55]]) { const k = (S.t + p) % 1; g.ell(x + k * 5, y - k * 9, 3 + k * 2.4, 2.2 + k * 1.6, '#5a34a0', 0.5 * Math.sin(k * Math.PI), true); } };

// ───── ひとだまランプ: ランプの精と おなじ ランプ。青白い 火と、くすんだ 銀の ランプ
const WF = soft(['#1034a0', '#184cc4', '#2464e4', '#3e80fc', '#6aa4ff', '#c8e4ff'], '#0c2468'), WF2 = soft(['#74aee8', '#94c6f6', '#b0daff', '#c4e6ff', '#dcf2ff', '#ffffff'], '#3c78c4'), WB = soft(['#3a3a50', '#54546a', '#74748c', '#9696ac', '#c0c0d4', '#ffffff'], '#22222f', [-0.4, -0.06, 0.3, 0.66, 0.9]), WB2 = M6(['#4e4e66', '#6c6c86', '#9090aa', '#b4b4ca', '#dcdcea', '#ffffff'], '#2a2a3a');
const wispLamp = lampOf({ f: WF, f2: WF2, b: WB, b2: WB2, star: M6(['#1c54c8', '#3a7cf0', '#6aa8ff', '#9ccaff', '#d0e8ff', '#ffffff']), iris: ['#1c3c98', '#3a6ad8', '#9ccaff'], rim: '#142a6c', cheek: '#6aa8ff', mouth: M6(['#122a78', '#1c3c98', '#2a52b8', '#3f6ed0', '#6a96e8', '#a8c8ff'], '#0e1e58') });
const wispFx = (g, S) => { g.ell(0, -42, 26, 32, '#6ab0ff', 0.12 + 0.04 * S.breath, true); rise(g, S, [[-12, -56, 0], [11, -58, 0.5], [3, -66, 0.25]], ['#bfe0ff', '#5a9cff'], 13, 1.2); if (S.hit) for (const [r, c, a] of [[7, '#2a6cf0', 0.5], [4.8, '#7ab8ff', 0.8], [2.8, '#f0faff', 0.95]]) g.ell(-28, -46, r, r, c, a, true); };

// ───── 影の兵: 影から できた 兵。まるい 頭に 赤い 目だけ。長い やり
const SH = soft(['#0c0714', '#170d24', '#241634', '#332046', '#4c3264', '#7c5c9c'], '#07040e', [-0.4, -0.02, 0.4, 0.76, 0.95]), SHD = soft(['#08040e', '#10081a', '#190f26', '#241634', '#38244e', '#5e4480'], '#050209', [-0.4, -0.02, 0.4, 0.76, 0.95]), POLE = M6(['#241a3c', '#362a56', '#4a3a6e', '#62508a', '#8674ac', '#bcaede'], '#140e24');
function shadowSoldier(cv, S) {
  const U = body(S, { dn: 14, y0: 4, y1: 30 }), P = norm(34, 44, U), w = S.sway;
  // やり
  const spear = () => {
    const [hx, hy, r] = swing3(S, [20.4, -44, 0], [24, -50, 0.16], [8, -46, -1.16]), h = U(hx, hy + S.down * 6), T = at(h[0], h[1], r + S.down * 0.24), L = reach(T, 41);
    limb(cv, T.all([[0, -34], [0, L]]), 1.7, POLE); for (const y of [-26, 14]) crack(cv, cv.cur, T.all([[-1.6, y], [1.6, y + 0.8]]), 0.4, 0.4);
    lump(cv, T.all([[-3, -33], [0, -35.6], [3, -33], [2, -30], [-2, -30]]), POLE, { k: 2 });
    slab(cv, T.all([[-2.2, -34], [-3.4, -37.6], [0, -45], [3.4, -37.6], [2.2, -34]]), silver, { r: 0.4, bw: 2.2, bs: 0.95 }); cv.crease(T.all([[0, -35], [0, -43]]), 0.36, -0.3, { parts: [cv.cur] });
    const s = P(0.63, 0.41), e = [mix(s[0], h[0], 0.5) + 1, mix(s[1], h[1], 0.5) + 3]; limb(cv, [s, e, h], [4, 3.6, 3], SH); ball(cv, h, 3.4, 3.4, SH); for (const k of [-1, 0.8]) crack(cv, cv.cur, [[h[0] - 2.8, h[1] + k], [h[0] + 2.8, h[1] + k]], 0.32, 0.34);
  };
  if (S.swing <= 0) spear();
  // 足（下は 影に とけて ゆらゆら）
  for (const d of [-1, 1]) { const x = -2.7 + d * 7.4 + (d < 0 ? -S.hit * 4 : S.hit * 2), a = P(0.46 + d * 0.1, 0.72); lump(cv, [[a[0] - 4.2, a[1]], [a[0] + 4.2, a[1]], [x + 4 + S.down * 3, -8], [x + 4.6, -1.4], [x + 1, -0.6], [x - 5.8, -0.6], [x - 6, -2.8], [x - 4 - S.down * 3, -8]], SHD, { k: 3 }); crack(cv, cv.cur, [[x - 4, -5.4], [x + 3.6, -5.6]], 0.4, 0.3); }
  // ひだりの うで
  { const s = P(0.28, 0.4), h = U(-21 - S.hit * 2, -33 + S.breath * 0.6), e = [mix(s[0], h[0], 0.5) - 1.6, mix(s[1], h[1], 0.5) + 0.6]; limb(cv, [s, e, h], [4.2, 3.6, 3], SH); ball(cv, [h[0], h[1] + 1], 3.2, 3.4, SH); for (const k of [-1.4, 0.4, 2]) lock(cv, [h[0] + k, h[1] + 2.4], [h[0] + k * 1.3, h[1] + 5], [h[0] + k * 1.6 + w * 0.6, h[1] + 7.4], 1.1, SH, { ol: 'line', tip: 0.2, cast: false }); }
  // どう: すそが ぎざぎざの 影
  const id = lump(cv, crisp([...P.a([[0.3, 0.36], [0.46, 0.33], [0.63, 0.36], [0.655, 0.52], [0.685, 0.72]]), [...P(0.68, 0.8), 1], P(0.6, 0.745), [...P(0.56, 0.815), 1], P(0.5, 0.75), [...P(0.44, 0.82), 1], P(0.37, 0.75), [...P(0.3, 0.805), 1], P(0.24, 0.735), P(0.27, 0.52)].map(([x, y, c]) => [x + (y > -26 ? w * 0.8 : 0), y, c]), 4), SH, { raw: true, sph: [...P(0.42, 0.5), 15, 24] });
  folds(cv, id, [P.a([[0.37, 0.46], [0.35, 0.6], [0.34, 0.72]]), P.a([[0.55, 0.48], [0.57, 0.6], [0.58, 0.72]])], 0.6);
  { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve(P.a([[0.25, 0.6], [0.46, 0.63], [0.7, 0.6]]), 4), 1.2, POLE); } for (const d of [-1, 1]) lump(cv, P.a([[0.46 + d * 0.1, 0.345], [0.46 + d * 0.19, 0.36], [0.46 + d * 0.21, 0.43], [0.46 + d * 0.12, 0.42]]), SHD, { k: 3 });
  // 頭（てっぺんから 影が ゆらり）
  const H = at(...P(0.46, 0.22), S.hurt * 0.14 + S.wind * 0.06 - S.hit * 0.1, 1); for (const [x, y, a, b] of [[-3, -10.4, -5.4, -15], [1, -11, 1.4, -17.4], [5, -9.4, 8, -13.4]]) lock(cv, H([x, y]), H([mix(x, a, 0.4) - 1, mix(y, b, 0.6)]), H([a + w * 1.2, b]), 2.4, SH, { ol: 'line', tip: 0.16 });
  const c = H([-2, -2]), h = lump(cv, H.all(mirror([[0, -12.4], [7, -10.4], [10.2, -4], [9.8, 3], [6.4, 9.6], [0, 11.6]])), SH, { sph: [c[0], c[1], 13, 15] }); glow(cv, h)(H([-5, -7]), 3, 1.8, '#8a68b4', 0.5, -0.6);
  for (const d of [-1, 1]) { const p = H([-0.5 + d * 3.9, 0]); if (S.shut) ink(cv, [[p[0] - 2.2, p[1]], [p[0] + 2.2, p[1]]], '#c83a44', 2); else if (S.hurt) ouch(cv, p[0], p[1], 2, d, '#ff5a5a', 3); else { const k = S.wind || S.hit ? 0.3 : 0.1; cv.glaze(p[0], p[1], 4.4, 3.8, '#ff2a3a', 0.4, { parts: [h] }); dot(cv, p[0], p[1], 2.5, 2, '#d02234', d * k); dot(cv, p[0], p[1], 1.7, 1.3, '#ff5058', d * k); dot(cv, p[0] - 0.3, p[1] - 0.3, 0.8, 0.6, '#ffd0c8'); } }
  if (S.swing > 0) spear();
}
const shadeFx = (g, S) => { for (const [x, y, p] of [[-16, -3, 0], [2, -2, 0.4], [16, -4, 0.75], [-20, -34, 0.55], [12, -62, 0.2]]) { const k = (S.t + p) % 1; g.ell(x + Math.sin(k * 6.28) * 1.6, y - k * 10, 2.6 + k * 1.6, 2 + k * 1.4, '#4a2a80', 0.6 * Math.sin(k * Math.PI), true); } };

// ───── 岩のかけら: ゴルドーンから はがれた 六角の 岩。だいだいの 目と、おこった まゆ
const RK = M6(['#40372c', '#5e5244', '#7e7160', '#9a8c78', '#b9ab92', '#e6dabe'], '#241d18'), RKD = M6(['#2a231c', '#40372d', '#584d40', '#6e6252', '#8c7e6a', '#b8aa92'], '#1a1410');
function rockShard(cv, S) {
  const k = -Math.max(0, S.breath) * 1.4 + S.wind * 2.4 - S.hit * 6 + S.hurt, r = S.wind * -0.1 + S.hit * -0.26 + S.hurt * 0.14 + S.down * 0.34, sq = 1 - S.down * 0.06, T = at(S.hurt * 3 - S.hit * 6 + S.wind * 3, -25 + k + S.down * 0.5, r, sq), Q = (x, y) => T([(x - 0.51) * 56, (y - 0.5) * 52]), A = (l) => l.map(([x, y]) => Q(x, y));
  // こぼれた 小石
  for (const [x, y, q] of [[-24, -2.6, 2.6], [22, -2.2, 2.2], [26.4, -1.6, 1.4]]) lump(cv, [[x - q * 1.3, y + q * 0.7], [x - q, y - q * 0.4], [x, y - q], [x + q * 1.2, y - q * 0.2], [x + q * 1.3, y + q * 0.7]], RKD, { k: 2 });
  const out = A([[0.2, 0.3], [0.5, 0.06], [0.84, 0.27], [0.91, 0.7], [0.5, 0.94], [0.11, 0.72]]), id = slab(cv, out, RKD, { r: 2, bw: 4, bs: 0.7 });
  // 面: 上・左・右・下 と、まんなかの かお
  const I = A([[0.27, 0.35], [0.5, 0.2], [0.75, 0.33], [0.79, 0.64], [0.5, 0.82], [0.2, 0.66]]), ids = [id];
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6, n = [[-0.5, -0.62], [0.2, -0.74], [0.62, -0.05], [0.4, 0.56], [-0.34, 0.5], [-0.66, -0.12]][i]; cv.part({ ol: 'none', clip: ids.slice(), cast: false }); ids.push(cv.cur); cv.poly([out[i], out[j], I[j], I[i]].map(([x, y], q) => (q < 2 ? [mix(x, T([0, 0])[0], 0.03), mix(y, T([0, 0])[1], 0.03)] : [x, y])), RK, { n: n.map((v) => v * 0.8), tex: grain(3 + i, 0.05, 6) }); }
  cv.part({ ol: 'none', clip: ids.slice(), cast: false }); ids.push(cv.cur); cv.poly(I, RK, { n: [-0.12, -0.2], tex: grain(9, 0.05, 6) }); for (let i = 0; i < 6; i++) { cv.crease([I[i], I[(i + 1) % 6]], 0.4, i < 3 ? 0.3 : -0.3, { parts: ids }); cv.crease([out[i], I[i]], 0.4, i % 2 ? -0.26 : 0.24, { parts: ids }); }
  { const q = A([[0.32, 0.31], [0.5, 0.2], [0.6, 0.31], [0.52, 0.36], [0.4, 0.35]]); cv.part({ ol: 'none', clip: ids.slice(), cast: false }); ids.push(cv.cur); cv.poly(q, RK, { n: [-0.4, -0.62] }); }
  pits(cv, ids, ...Q(0.24, 0.24), ...Q(0.8, 0.84), 16, 5, 1.2);
  for (const l of [[[0.78, 0.36], [0.69, 0.4], [0.72, 0.45], [0.64, 0.44]], [[0.5, 0.94], [0.53, 0.84], [0.47, 0.78], [0.5, 0.72]], [[0.14, 0.62], [0.22, 0.6], [0.24, 0.66]], [[0.86, 0.64], [0.78, 0.68], [0.76, 0.76]]]) crack(cv, ids, A(l), 0.7, 0.6);
  // 目と まゆ
  for (const d of [-1, 1]) {
    const e = (l) => A(l.map(([x, y]) => [0.5 + d * x, y])), rot = S.wind || S.hit ? 0.02 : 0;
    slab(cv, e([[0.05, 0.455], [0.215, 0.44 - rot], [0.215, 0.575], [0.065, 0.575]]), RKD, { r: 1, bw: 1.2, ol: 'soft', cast: false });
    if (S.shut) ink(cv, e([[0.07, 0.53], [0.2, 0.525]]), '#e0701c', 2); else if (S.hurt) { const p = Q(0.5 + d * 0.13, 0.52); ouch(cv, p[0], p[1], 3, d, '#ffa03a', 3); } else {
      cv.part({ ol: 'none', cast: false }); cv.poly(e([[0.065, 0.485 + rot], [0.2, 0.47 - rot], [0.2, 0.56], [0.075, 0.56]]), M6(['#c84c10', '#e8681c', '#ff8a2a', '#ffa648', '#ffc878', '#ffe8b8']), { n: 'bevel', bw: 1.6, tilt: [-0.1, -0.1] }); cv.part({ ol: 'none', cast: false }); cv.poly(e([[0.1, 0.505], [0.16, 0.5], [0.16, 0.54], [0.105, 0.54]]), M6(['#ffb83c', '#ffcc58', '#ffe07c', '#fff0ac', '#ffffff', '#ffffff']), { n: [-0.2, -0.3] });
    }
    slab(cv, e([[0.035, 0.44 + rot * 1.5], [0.05, 0.395 + rot], [0.21, 0.35 - rot], [0.27, 0.38 - rot], [0.235, 0.425 - rot], [0.06, 0.475 + rot]]), RKD, { r: 1, bw: 1.6, tex: grain(4, 0.1, 5) });
  }
  // 口の すじ・こけ
  if (S.open > 0.5) { cv.part({ ol: 'none', cast: false }); cv.poly(A([[0.4, 0.67], [0.48, 0.65], [0.55, 0.67], [0.61, 0.65], [0.6, 0.73], [0.5, 0.76], [0.41, 0.74]]), mouthIn, { n: [0.1, 0.1] }); } else crack(cv, ids, A([[0.4, 0.69], [0.46, 0.67], [0.52, 0.69], [0.58, 0.67], [0.62, 0.68]]), 0.7, 0.7);
  moss(cv, ids, ...Q(0.7, 0.2), 6, 2.6, 4);
}

// ───── プチデビ: まるい 赤い 体の ちいさな 悪魔。つの・こうもりの はね・やじるしの しっぽ・金の フォーク
const PD = M6(['#80102a', '#a41c3a', '#c8304c', '#e2445e', '#fa7486', '#ffccd0'], '#4c0a1c', [-0.5, -0.12, 0.3, 0.72, 0.94]), PDD = M6(['#5a0c20', '#7c142e', '#a01e3a', '#c0324c', '#e05a6e', '#ff9ca6'], '#36060f'), PWB = M6(['#1a1028', '#2a1a3e', '#3c2856', '#523a72', '#745a98', '#a88ecc'], '#0e0818'), PWW = M6(['#2e1c4a', '#44306a', '#5a4286', '#7658a4', '#9c80c8', '#d0bcee'], '#1c1030'), PHN = M6(['#8a6c3e', '#c2a064', '#e8cf98', '#fdeec4', '#fffbe8', '#ffffff'], '#4e3a20');
function petitDevil(cv, S) {
  const U = hover(S, { b: 1.2, drop: 1.4, dive: 1, fwd: 5 }), P = norm(28, 28, (x, y) => { const p = U(x, y); return [p[0], Math.min(-0.8, p[1])]; }), f = S.flap * 4 + S.hit * 5 - S.wind * 5 - S.down * 9, K = [P(0.46, 0.61)[0], P(0.46, 0.61)[1]];
  // はね
  for (const d of [-1, 1]) { const X = (x, y) => { const p = P(0.46 + d * x, y); return [p[0], p[1] - f * clamp((x - 0.14) * 3.4)]; }; batWing(cv, X(0.16, 0.5), X(0.27, 0.33), X(0.4, 0.2), [X(0.53, 0.3), X(0.5, 0.47), X(0.38, 0.56)], { web: PWW, bone: PWB, claw: PHN, end: X(0.2, 0.58), cs: d, dip: 0.2, bias: d > 0 ? -0.05 : 0 }); }
  // しっぽ
  { const w = S.sway * 1.8, Q = curve([P(0.62, 0.8), P(0.78, 0.89), [P(0.93, 0.83)[0] + w * 0.4, P(0.93, 0.83)[1]], [P(0.88, 0.68)[0] + w, P(0.88, 0.68)[1]]], 7), n = Q.length - 1; limb(cv, Q, Q.map((_, i) => 2.5 - 1 * i / n), PDD); for (const i of [6, 11, 16]) if (Q[i + 1]) { const a = Q[i], b = Q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; crack(cv, cv.cur, [[a[0] - (b[1] - a[1]) / L * 2, a[1] + (b[0] - a[0]) / L * 2], [a[0] + (b[1] - a[1]) / L * 2, a[1] - (b[0] - a[0]) / L * 2]], 0.36, 0.3); } const e = Q[n], T = at(e[0], e[1], 0.16 + S.sway * 0.12, 1); slab(cv, T.all([[-4.8, 2.2], [-1.2, 0.6], [0, 2], [1.2, 0.6], [4.8, 2.2], [0.4, -7.4]]), PDD, { r: 0.5, bw: 2, bs: 0.8 }); }
  // 足
  for (const d of [-1, 1]) { const x = P(0.46 + d * 0.15, 1)[0]; lump(cv, [[x - 5.4, -1], [x - 4.8, -5], [x, -7], [x + 4.8, -5], [x + 5.4, -1], [x, -0.8]], PDD, { k: 3 }); for (const k of [-2, 1.6]) crack(cv, cv.cur, [[x + k, -4], [x + k * 1.2, -1.2]], 0.36, 0.4); }
  // つの（体の うしろから）
  for (const d of [-1, 1]) { const H = [P(0.46 + d * 0.13, 0.4), P(0.46 + d * 0.21, 0.31), P(0.46 + d * 0.215, 0.215)], Q = curve(H, 6), n = Q.length - 1; limb(cv, Q, Q.map((_, i) => 4.4 * (1 - i / n) ** 0.8 + 0.3), PHN); for (const i of [3, 6, 9]) crack(cv, cv.cur, [[Q[i][0] - 3.6, Q[i][1] - d * 0.8], [Q[i][0] + 3.6, Q[i][1] + d * 0.8]], 0.36, 0.34); }
  // 体
  const s = 1 + S.breath * 0.014, id = lump(cv, shape([[0, -15.2], [8.6, -13], [14.4, -6.6], [15.6, 1], [12.8, 8.8], [7, 13.6], [0, 15]].concat([[-7, 13.6], [-12.8, 8.8], [-15.6, 1], [-14.4, -6.6], [-8.6, -13]]).map(([x, y]) => [K[0] + x * (2 - s), K[1] + y * s]), 4), PD, { raw: true, sph: [K[0] - 2.4, K[1] - 2.6, 18.6, 18.6] }), G = glow(cv, id);
  G([K[0] - 6.6, K[1] - 10], 3.6, 2, '#ffe0e0', 0.75, -0.5); G([K[0], K[1] + 9.4], 7.6, 4, '#ff9aa0', 0.3);
  // おでこの 毛
  for (const [x, a, b] of [[-1.6, -3.6, -4], [1.6, 2.2, -5]]) lock(cv, [K[0] + x, K[1] - 14], [K[0] + mix(x, a, 0.6) + 0.8, K[1] - 14 + b * 0.6], [K[0] + a + S.sway * 0.4, K[1] - 14 + b], 1.7, PDD, { ol: 'line', tip: 0.2, cast: false });
  for (const d of [-1, 1]) { goggle(cv, S, [K[0] + d * 5.1, K[1] - 2.6], d, { rx: 4.2, ry: 5, iris: '#3a1a4a', low: '#8a5aa8', pr: 0.62, look: [0.12, 0.1], tilt: 0.22, lid: S.wind || S.hit ? 0.2 : 0, skin: PD, rim: '#2a0a1c' }); blush(cv, K[0] + d * 10.2, K[1] + 3.2, 2.5, 1.7, '#ffb0b4', 0.75); ink(cv, curve([[K[0] + d * 2.2, K[1] - 8.4 + (S.wind || S.hit)], [K[0] + d * 5, K[1] - 10], [K[0] + d * 8.4, K[1] - 9.6]], 4), '#5a0c20', 3); }
  const M = at(K[0] + 0.4, K[1] + 4.6, S.hurt * 0.1);
  if (S.open > 0.4 || S.hurt) maw(cv, M, 0, -0.4, 4, 5, { fang: 1 }); else { ink(cv, curve(M.all([[-4.6, -1], [-2, 1.4], [1, 1.6], [4.8, -1.6]]), 5), '#3a0814', 3); fang(cv, ...M([-2.2, 1.2]), 1.1, 2.8, 1, WHITE); }
  // フォークと 手
  { const [hx, hy, r] = swing3(S, [0.19, 0.66, 0], [0.25, 0.6, 0.22], [0.09, 0.64, -0.5]), h = P(hx, hy), T = at(h[0], h[1], r - S.down * 0.3), L = reach(T, 15, -2), q = P(0.32, 0.68);
    limb(cv, [q, [mix(q[0], h[0], 0.5), mix(q[1], h[1], 0.5) + 1.4], h], [2.8, 2.5, 2.3], PD); limb(cv, T.all([[0, -17], [0, L]]), 1.5, gold); ball(cv, T([0, L]), 1.9, 1.7, gold);
    limb(cv, curve(T.all([[-5, -22], [-4.8, -17.6], [0, -16.4], [4.8, -17.6], [5, -22]]), 5), 1.4, gold); for (const [x, y] of [[-5, -21.6], [0, -21.6], [5, -21.6]]) slab(cv, T.all([[x - 1.9, y + 1], [x, y - (x ? 5.4 : 7)], [x + 1.9, y + 1]]), gold, { r: 0.2, bw: 1.4, bs: 0.9 }); limb(cv, T.all([[0, -15], [0, -21]]), 1.3, gold, { cast: false }); ball(cv, T([0, -16]), 1.7, 1.6, M6(['#8a1430', '#b42644', '#dc3e58', '#f25c70', '#ff8c9a', '#ffd4d6']));
    ball(cv, h, 3.5, 3.3, PD); for (const k of [-1, 0.9]) crack(cv, cv.cur, [[h[0] - 2.8, h[1] + k], [h[0] + 2.4, h[1] + k]], 0.32, 0.4); }
  { const h = P(0.74, 0.7 - S.raise * 0.1); void h; }
}
const devilFx = (g, S) => { if (S.hit) for (const [x, y, r] of [[-30, -34, 4], [-25, -44, 2.6], [-33, -22, 2.4]]) g.star(x, y, r, '#fff0b0'); embers([[20, -44, 1.4, 0.1], [-22, -10, 1.3, 0.6]], '#ff7a8a')(g, S); };

// ───── ランタンゴースト: しっぽの くるんと した おばけ。古い ランタンの 中に 青みどりの おに火
const LG = soft(['#7c74b0', '#a49cd2', '#c8c2ea', '#e4e0f8', '#f8f6ff', '#ffffff'], '#443c74', [-0.5, -0.14, 0.24, 0.62, 0.92]), LI = M6(['#14141c', '#22222e', '#36364a', '#525268', '#7c7c94', '#b8b8cc'], '#0b0b12', [-0.36, 0, 0.34, 0.66, 0.92]), LGL = M6(['#0c3838', '#124848', '#1a5a5a', '#247070', '#389090', '#80d0c8'], '#0a2828'), OF = [soft(['#0a7a68', '#129c84', '#20c4a4', '#3ae8c4', '#80ffe0', '#dcfff6'], '#085448'), soft(['#5ae8cc', '#84f6de', '#acffec', '#ccfff4', '#ecfffb', '#ffffff'], '#1aa890'), soft(['#c8fff0', '#dcfff6', '#ecfffa', '#ffffff', '#ffffff', '#ffffff'], '#7ae8d0')];
const oni = (cv, x, y, L, w, k) => flame(cv, [x, y], -Math.PI / 2, L, w, k, OF);
function lanternGhost(cv, S) {
  const U = hover(S, { b: 1.4, drop: 1.4, dive: 2, fwd: 6 }), P = norm(36, 42, (x, y) => { const p = U(x, y); return [p[0], Math.min(-2.4, p[1])]; }), w = S.sway * 1.6, G0 = P(0.42, 0.42);
  // しっぽ → 体（1つの りんかく）
  const T = at(G0[0], G0[1], S.hurt * 0.1 - S.hit * 0.06, 1), id = lump(cv, crisp([...T.all([[0, -20.4], [10, -18.4], [17, -10.6], [18.6, 0], [16.4, 12]]), ...P.a([[0.62, 0.68]]), [P(0.52, 0.84)[0] + w * 0.4, P(0.52, 0.84)[1]], [P(0.36, 0.955)[0] + w * 0.8, P(0.36, 0.955)[1]], [P(0.18, 0.95)[0] + w, P(0.18, 0.95)[1]], [P(0.075, 0.84)[0] + w * 1.2, P(0.075, 0.84)[1], 1], [P(0.2, 0.865)[0] + w, P(0.2, 0.865)[1]], [P(0.27, 0.8)[0] + w * 0.6, P(0.27, 0.8)[1]], P(0.25, 0.7), ...T.all([[-15, 13], [-18.6, 1], [-17, -10.6], [-10, -18.4]])].map((p) => p), 5), LG, { raw: true, sph: [G0[0] - 3, G0[1] - 2, 23, 27] }), G = glow(cv, id);
  G(T([-8.4, -12.4]), 5, 2.6, '#ffffff', 0.9, -0.5); G(T([-13.4, -5]), 1.4, 3, '#ffffff', 0.7, 0.2); G([G0[0] + 13, G0[1] + 9], 6, 10, '#3ae8c4', 0.26, 0.3);
  for (const l of [[[0.5, 0.7], [0.45, 0.82], [0.35, 0.9]], [[0.36, 0.72], [0.36, 0.8], [0.3, 0.87]]]) { cv.crease(curve(P.a(l), 5), 0.7, -0.18, { parts: [id] }); }
  // かお
  for (const d of [-1, 1]) {
    const p = T([d * 6.4, -0.6]);
    if (S.shut) ink(cv, curve([[p[0] - 3.4, p[1]], [p[0], p[1] + 1.8], [p[0] + 3.4, p[1]]], 5), '#1a1026', 3); else if (S.hurt) ouch(cv, p[0], p[1], 3, d, '#1a1026', 3); else { dot(cv, p[0], p[1], 4.1, 6.4, '#1a1026'); dot(cv, p[0], p[1] + 2.8, 2.6, 2.6, '#3c4a86'); dot(cv, p[0], p[1] + 3.8, 1.7, 1.2, '#7adcff'); dot(cv, p[0] - 1.2, p[1] - 2.6, 1.7, 2, '#ffffff'); dot(cv, p[0] + 1.6, p[1] + 1.6, 0.7, 0.7, '#ffffff'); }
    blush(cv, ...T([d * 12, 6.4]), 2.6, 1.7, '#ff9ac0', 0.6);
  }
  maw(cv, T, 0, 7, 3.2 + S.open, 4.6 + S.open * 3.4, { m: M6(['#30183c', '#4a2a5a', '#5e3870', '#764a88', '#9a6aae', '#c8a0d8'], '#24102e'), t: M6(['#c8506c', '#e8708a', '#ff8aa0', '#ffa4b4', '#ffc8d0', '#ffffff']) });
  // ひだりの 手
  { const h = P(0.165 - S.raise * 0.03, 0.5 - S.raise * 0.14 - S.ear * 0.02); lump(cv, [[h[0] + 6.4, h[1] - 2], [h[0] + 0.6, h[1] - 4.4], [h[0] - 4, h[1] - 3], [h[0] - 5, h[1] + 0.6], [h[0] - 1.4, h[1] + 3.4], [h[0] + 6, h[1] + 3.4]], LG, { k: 4 }); }
  // ランタン（手に さがって ゆれる）
  const hp = P(0.67 + S.raise * 0.04, 0.5 - S.raise * 0.2), A = at(hp[0] + 1.4, hp[1] + 0.6, -S.sway * 0.12 + S.hurt * 0.3 + S.hit * -0.2, 1), X = 6.4;
  limb(cv, A.all([[0, 0], [X * 0.4, 3], [X, 5.6]]), 0.9, LI); { const c = A([X, 5.6]); limb(cv, curve([[c[0] - 3.2, c[1] + 3.4], [c[0] - 2.8, c[1] - 1], [c[0], c[1] - 2.4], [c[0] + 2.8, c[1] - 1], [c[0] + 3.2, c[1] + 3.4]], 5), 0.9, LI); }
  const L = (l) => A.all(l.map(([x, y]) => [X + x, y])).map(([x, y]) => [x, Math.min(-1.6, y)]);
  { const g = slab(cv, L([[-7.4, 14], [7.4, 14], [7.8, 33], [-7.8, 33]]), LGL, { r: 1, bw: 1.6 }); cv.glaze(...A([X, 27]), 8, 9, '#3affc8', 0.5, { parts: [g] }); const q = A([X, 32]); oni(cv, q[0], q[1], 14 + S.breath * 1.4 + S.hit * 3, 9.4, S.sway2); cv.glaze(...A([X - 4.6, 20]), 1.2, 5, '#dcfff6', 0.6, { parts: [g], rot: 0.1 }); }
  for (const x of [-7.6, 0, 7.6]) limb(cv, L([[x, 13.4], [x * 1.03, 33]]), x ? 1.1 : 0.8, LI, { cast: false });
  slab(cv, L([[-3, 6], [3, 6], [10, 12.6], [10, 14.8], [-10, 14.8], [-10, 12.6]]), LI, { r: 1.4, bw: 2 }); sheen(cv, cv.cur, L([[-3, 7.4], [-7.6, 12]]), M6(['#6a6a80', '#7c7c94', '#9c9cb2', '#b8b8cc', '#dcdcea', '#ffffff']), 0.8); ball(cv, A([X, 5.6]), 2, 1.6, LI);
  slab(cv, L([[-10, 32.4], [10, 32.4], [10.4, 35.4], [8, 38], [-8, 38], [-10.4, 35.4]]), LI, { r: 1.2, bw: 1.6 }); crack(cv, cv.cur, L([[-9.6, 35.2], [9.6, 35.2]]), 0.4, 0.4); for (const x of [-7, 0, 7]) ball(cv, A([X + x, 33.9]), 0.8, 0.8, iron, { ol: 'none', cast: false });
  lump(cv, [[hp[0] - 7, hp[1] - 2.4], [hp[0] - 1, hp[1] - 4], [hp[0] + 3.6, hp[1] - 2.2], [hp[0] + 3.8, hp[1] + 1.6], [hp[0] - 0.4, hp[1] + 3.6], [hp[0] - 7, hp[1] + 3]], LG, { k: 4 });
  // まわりの おに火
  for (const [x, y, p, k] of [[0.93, 0.36, 0, 1], [0.08, 0.2, 0.4, 0.9], [0.955, 0.9, 0.7, 0.8]]) { const q = P(x, y), f = Math.sin((S.t + p) * 6.283); oni(cv, q[0], Math.min(-2, q[1] + 3 + f * 1.6), 9 * k, 6 * k, f); }
}
const lantFx = (g, S) => { g.ell(20, -30 - S.raise * 16, 17, 20, '#3affc8', 0.13 + 0.05 * S.breath, true); twinkle([[-24, -56, 2.4, 0.2], [28, -62, 2.2, 0.6]], '#c8fff0')(g, S); };

export const D1CN = {
  dark_wolf: { size: [44, 34], u: 2, pad: [5, 4], kind: 'bite', paint: darkWolf, over: darkFx },
  wisp_lamp: { size: [30, 36], u: 2, pad: [6, 6], kind: 'cast', paint: wispLamp, over: wispFx },
  shadow_soldier: { size: [34, 44], u: 2, pad: [8, 5], kind: 'swing', paint: shadowSoldier, over: shadeFx },
  rock_shard: { size: [28, 26], u: 2, pad: [6, 5], kind: 'dash', paint: rockShard },
  petit_devil: { size: [28, 28], u: 2, pad: [9, 6], kind: 'swing', paint: petitDevil, over: devilFx },
  lantern_ghost: { size: [36, 42], u: 2, pad: [6, 5], kind: 'cast', paint: lanternGhost, over: lantFx },
};
void facet; void DARK; void tufted; void tongue;
