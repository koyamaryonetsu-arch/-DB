// こまかい けもの: こおりオオカミ・いかずちタイガー・星形パンサー・ペガサス
import { M6, tone, gem6, shape, at, curve, lock, eye, ink, dot, wing, fur, tufted, starPts, spike, ouch, wave, mix, INK } from './mon-fine-kit.js';
import { quad, tube, stripe, hoof, softWhite } from './mon-fine-rig.js';

const gold = tone('gold');
// ───── こおりオオカミ: 気高い 一ぴきおおかみ。せなかと ひたいに 氷の とげ、目じりに 青い もよう
const FR = M6(['#4a5a94', '#7a92c8', '#aac4e8', '#d6e6f8', '#f4faff', '#ffffff'], '#2e3868'), FRF = M6(['#3a4680', '#5e74ac', '#86a0cc', '#acc4e4', '#d0e2f4', '#f0f8ff'], '#28305c');
const ICE = M6(['#2c74b8', '#4aa4dc', '#7accf4', '#b0e8ff', '#e4faff', '#ffffff'], '#1e4a88'), BLUE = M6(['#24447e', '#3260a4', '#4a84c8', '#74ace4', '#a8d4f8', '#e8f8ff'], '#1a2c5a');
export function crystal(cv, p, a, L, w, m = ICE) {
  const T = at(p[0], p[1], a + Math.PI / 2);
  cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-w * 0.8, 1], [-w, -L * 0.62], [0, -L], [0, -L * 0.62], [0, 1]]), m, { n: [-0.5, -0.5] });
  cv.part({ ol: 'none', cast: false }); cv.poly(T.all([[0, 1], [0, -L * 0.62], [0, -L], [w, -L * 0.6], [w * 0.8, 1]]), m, { n: [0.62, 0.15] });
}
const wolf = quad({
  s: 1.06, x: 3, m: FR, far: FRF, belly: softWhite, paw: softWhite, pawFar: FRF, claw: ICE, amp: (x, y, nx, ny) => (ny > 0.4 ? 2.2 : 0.7),
  tail(cv, K, S) { const w = S.sway * 2.2, t = tube(cv, [[27, -6], [35, -11], [41 + w * 0.5, -21], [43 + w, -32]].map((p) => K(p)), [4, 7, 8, 2], FR, { amp: 2, gap: 5 }); cv.part({ ol: 'none', clip: t.id, cast: false }); const p = K([43 + w, -31]); cv.ell(p[0], p[1], 9, 9, ICE); },
  back(cv, K, S) { for (const [x, y, a, L, w] of [[22, -10, -0.9, 13, 2.6], [13, -11, -1.05, 17, 3], [3, -11, -1.12, 20, 3.4], [-7, -13, -1.2, 23, 3.6]]) crystal(cv, K([x, y]), a + S.breath * 0.01, L, w); },
  body(cv, K, S, all) { fur(cv, all, [], 0.3); for (const [x, y] of [[-2, -8], [3, -5], [12, -8], [16, -3], [0, 0], [24, -6], [-12, 4], [-18, -2], [26, 2]]) { const p = K([x, y]); cv.crease([p, [p[0] + 3, p[1] + 1.4], [p[0] + 4.6, p[1] + 3.6]], 0.3, -0.24, { parts: all }); } },
  neck: { m: softWhite, amp: 2.6, gap: 5, r: [14, 13, 9] },
  head: {
    x: -31, y: -50, s: 0.98,
    pre(cv, T, S) { for (const [x, y, a, L, w] of [[10, -4, -0.5, 15, 3], [7, -9, -0.85, 18, 3.2]]) crystal(cv, T([x, y]), a + T.rot, L * T.s, w); void S; },
    h: {
      m: FR, far: FRF, muz: softWhite, snout: 9.5, cheek: 3, ruff: softWhite, ruffAmp: 2.6, ear: { h: 12, w: 5, in: BLUE, tip: ICE }, iris: ['#0e6ab8', '#22b4f0', '#a0f4ff'], lid: 0.34, tilt: 0.24, ew: 6.4, eh: 6, brow: BLUE,
      marks(cv, T, id) { for (const [a, b, c] of [[[0, 1.4], [4, 3], [8, 2.4]], [[-1, 4], [3.4, 6], [7, 6]]]) stripe(cv, id, T.all([a, b, c]), 0.9 * T.s, BLUE); stripe(cv, id, T.all([[-9.4, -4.6], [-5, -8.4], [-1, -12]]), 1.2 * T.s, BLUE); },
    },
    post(cv, T) { crystal(cv, T([-3.4, -11]), -1.9 + T.rot, 10 * T.s, 2); },
  },
});
const frostFx = (g, S) => { for (let i = 0; i < 4; i++) { const p = (S.t + i * 0.25) % 1; g.star(-44 + i * 3 - p * 5, -36 + p * 11 + i * 4, 1.5 * Math.sin(p * Math.PI) + 0.3, '#d8f6ff', 0.9); } if (S.hit) for (let i = 0; i < 7; i++) g.ell(-48 - i * 0.6, -40 + (i - 3) * 2.6, 3.4, 2.2, '#dff8ff', 0.4, true); };

// ───── いかずちタイガー: 王者の 白トラ。いなずまの しま、長い きば、電気の しっぽ
const TW = M6(['#5a5c8c', '#9698c0', '#cacce4', '#eeeefa', '#ffffff', '#ffffff'], '#38365e'), TWF = M6(['#484a78', '#7478a4', '#a0a4c8', '#c8cce4', '#e6e8f6', '#ffffff'], '#302e56');
const NAVY = M6(['#10184a', '#1a2668', '#28388a', '#3c54b0', '#6484d8', '#a8c4ff'], '#0c1238'), VOLT = M6(['#b87a14', '#e8a820', '#ffd23a', '#ffe870', '#fff8b8', '#ffffff'], '#7a4a10'), SKY = M6(['#1c5cb0', '#2c88dc', '#54b8f8', '#94dcff', '#d4f4ff', '#ffffff'], '#143c7c');
const zig = (K, x, y, s, r = 0) => { const T = at(...K([x, y]), r, s); return T.all([[1.6, -8], [-3.4, 0.6], [-0.4, 0.6], [-2.6, 8], [4, -1.6], [0.8, -1.6], [4.4, -8]]); };
const tiger = quad({
  s: 1.27, x: 5, m: TW, far: TWF, belly: softWhite, paw: TW, pawFar: TWF, claw: undefined, legF: { l: [12.4, 11.4], r: [7.8, 5.2, 4.5], pw: 6.4 }, legB: { l: [14, 13], r: [9.6, 5.2, 4.2], pw: 6.2 },
  outline: [[-27, -36], [-27, -26], [-20, -17], [-8, -16.4], [6, -18.6], [16, -20], [27, -21], [31, -31], [28, -40], [18, -42], [4, -40], [-8, -43], [-18, -47.6], [-26, -44]],
  tail(cv, K, S) {
    const w = S.sway * 2, pts = [[27, -5], [36, -5], [33 + w * 0.3, -14], [40 + w * 0.6, -17], [37 + w, -29]].map((p) => K(p));
    cv.part({ ol: 'line' }); cv.stroke(pts, [4.6, 4.6, 4.2, 3.8, 3], TW, { lw: 0.95 }); const id = cv.cur;
    for (const k of [1, 2, 3]) { cv.part({ ol: 'none', clip: id, cast: false }); const p = [mix(pts[k][0], pts[k + 1][0], 0.5), mix(pts[k][1], pts[k + 1][1], 0.5)]; cv.stroke([[p[0] - 5, p[1]], [p[0] + 5, p[1] + 1]], 1.5, NAVY); }
    const q = K([37 + w, -28]); cv.part({ ol: 'line' }); cv.poly(at(q[0], q[1], 0.12, 1.45).all([[-1.4, 2], [-4.6, -3], [-1.2, -3.4], [-3.4, -10], [4.6, -2.6], [1.4, -2.2], [3.4, 2]]), SKY, { n: 'bevel', bw: 2 });
  },
  body(cv, K, S, all) { for (const [x, y, s, r] of [[-6, -4, 1.45, 0.1], [4.6, -3, 1.5, 0], [14, -3.4, 1.5, -0.05], [23.4, -2, 1.35, -0.15]]) { cv.part({ ol: 'none', clip: all, cast: false }); cv.poly(zig(K, x, y, s * 1.3, r), NAVY, { n: 'sphere' }); } },
  legs(cv, K, S, a, b) { for (const [l, d] of [[a, 1], [b, 1]]) for (const k of [0.25, 0.62]) { const p = [mix(l.kn[0], l.ank[0], k), mix(l.kn[1], l.ank[1], k)]; stripe(cv, l.id, [[p[0] - 6, p[1] - 1], [p[0], p[1] + 1.2], [p[0] + 6 * d, p[1] - 1.4]], 1.5, NAVY); } },
  neck: { m: softWhite, amp: 3, r: [15, 14, 9], gap: 6 },
  head: {
    x: -29, y: -45, s: 1.12,
    h: {
      m: TW, far: TWF, muz: softWhite, jaw: softWhite, snout: 4.6, cheek: 3.2, ruff: softWhite, ruffAmp: 3.2, saber: 12, ear: { h: 8.6, w: 5.6, in: M6(['#8a4a6a', '#b8708c', '#dc98ac', '#f4bcc8', '#ffdce2', '#fff4f4'], '#4a2440'), tip: NAVY }, iris: ['#0a5ac8', '#28b0ff', '#b4f6ff'], pupil: 'round', pr: 0.36, lid: 0.32, tilt: 0.26, ew: 6.8, eh: 6.6, brow: NAVY, open: 0.3,
      nose: M6(['#8a3a5a', '#c05a78', '#e88498', '#ffb0ba', '#ffd8dc', '#ffffff'], '#5a2038'), whisker: '#ffffff',
      marks(cv, T, id) { for (const l of [[[0, -12.6], [0.6, -9.6], [-0.6, -7]], [[4, -12], [4.4, -9], [3, -6.6]], [[12, -2], [8, -1.6], [5, -2.6]], [[12, 2], [8, 2.2], [4.6, 1.4]], [[10, 6.6], [7, 5.8], [4, 5]]]) stripe(cv, id, T.all(l), 1.25 * T.s, NAVY); },
    },
  },
});
const boltFx = (g, S) => { const k = S.f % 3, L = [[[-16, -84], [-20, -76], [-15, -75], [-19, -67]], [[12, -78], [8, -71], [13, -70], [10, -62]], [[34, -70], [30, -64], [35, -63], [32, -56]]]; g.bolt(L[k], '#7ad8ff', 0.95); if (S.hit) g.bolt([[-58, -60], [-52, -50], [-60, -46], [-52, -34]], '#ffe95a', 1); g.star(-56, -70 + S.sway * 2, 1.6 + S.breath * 0.6, '#ffe95a'); g.star(58, -30, 1.4 - S.breath * 0.6, '#ffe95a'); };

// ───── 星形パンサー: 夜空の 毛なみ。星を つなぐ 星座の 線、ひたいに 星、夢みる 金の 目
const NT = M6(['#120e3a', '#1c1a5c', '#2a2c80', '#3e46a6', '#6470d0', '#a4b4f8'], '#0c0a2a'), NTF = M6(['#0e0a2c', '#161444', '#202062', '#2e3282', '#464ea4', '#7a86d0'], '#0a0822'), STAR = M6(['#d89a3a', '#f0bc50', '#ffd76a', '#ffe894', '#fff6c8', '#ffffff'], '#6a4a2a'), LILAC = M6(['#3c3488', '#5450ac', '#7274cc', '#949ae6', '#bcc4fa', '#eef0ff'], '#241e5e');
const panther = quad({
  s: 0.98, x: 3, m: NT, far: NTF, belly: LILAC, paw: LILAC, pawFar: NTF, legF: { l: [12.6, 11.8], r: [6, 3.7, 3.1], pw: 4.9 }, legB: { l: [14.4, 13.4], r: [8.2, 4, 3.2], pw: 5 },
  outline: [[-24, -34], [-24, -27], [-19, -20], [-8, -19], [6, -22], [16, -23.6], [26, -23], [30, -31], [27, -39], [18, -41], [4, -38.6], [-8, -40], [-18, -43], [-23, -41]],
  tail(cv, K, S) { const w = S.sway * 2.4; const t = tube(cv, [[26, -5], [36, -6], [41 + w * 0.4, -15], [36 + w, -25], [40 + w * 1.3, -33]].map((p) => K(p)), [3.4, 3.2, 3, 2.8, 2.6], NT); void t; const p = K([40.6 + w * 1.3, -35]); cv.part({ ol: 'line' }); cv.poly(starPts(p[0], p[1], 6.4, 0.5, 0.2 + S.sway * 0.12), STAR, { n: 'bevel', bw: 2.4 }); },
  legs(cv, K) {
    const P = [[-15, -4], [-6, 3], [2, -4.6], [10, 1.6], [18.6, -4], [24, 4.4]].map((p) => K(p));
    ink(cv, P, '#8a9cf0', 1);
    P.forEach((p, i) => { cv.part({ ol: 'none', cast: false }); cv.poly(starPts(p[0], p[1], [2.4, 3.2, 3.6, 2.8, 3.4, 2.2][i], 0.42), STAR, { n: [-0.3, -0.5] }); });
    for (const [x, y] of [[-3, -8], [6, 6], [15, -8], [-14, 9], [27, -2], [17, 7]]) { const p = K([x, y]); dot(cv, p[0], p[1], 0.4, 0.4, '#c8d4ff'); }
  },
  neck: { m: NT, r: [10, 8.6, 7.4] },
  head: {
    x: -29, y: -49, s: 0.96,
    h: {
      m: NT, far: NTF, muz: LILAC, snout: 3.6, ear: { h: 10, w: 5.8, in: LILAC }, iris: ['#c8781a', '#ffc23a', '#fff09a'], pupil: 'round', pr: 0.56, lid: 0.04, tilt: 0.06, ew: 8.4, eh: 9.6, smirk: 0.6, nose: M6(['#8a3a6a', '#c05a8c', '#f088b0', '#ffb0cc', '#ffd8e6', '#ffffff'], '#4a1c48'), whisker: '#a4b0f0', line: '#0a0826', white: '#fff6e0',
      marks(cv, T, id) { cv.part({ ol: 'none', clip: id, cast: false }); const p = T([-6.6, -9.6]); cv.poly(starPts(p[0], p[1], 3 * T.s, 0.46, -0.2), STAR, { n: [-0.3, -0.5] }); },
    },
  },
});
const dream = (g, S) => { for (const [x, y, r, p] of [[-38, -52, 2, 0], [10, -56, 2.4, 0.4], [44, -20, 1.8, 0.75]]) g.star(x, y, r * (0.3 + 0.8 * Math.sin(((S.t + p) % 1) * Math.PI)), '#fff0b0'); };

// ───── ペガサス: やさしい 天の 馬。金の たてがみが 風に ながれ、つばさは 先へ いくほど 空の 色
const PW = M6(['#6c76a8', '#a4b0d4', '#d4dcf0', '#f2f5fd', '#ffffff', '#ffffff'], '#444a7a'), PWF = M6(['#58628e', '#8490b8', '#aab6d6', '#ccd6ec', '#e4ecf8', '#ffffff'], '#3a406c');
const MANE = M6(['#8a4e1a', '#c07c24', '#eaac3a', '#ffd062', '#ffea9c', '#fffbe4'], '#5e3212'), FEA = M6(['#5a7cc0', '#8cb0e4', '#bcd6f8', '#e2f0ff', '#ffffff', '#ffffff'], '#3c5290'), TIPB = M6(['#2e68b8', '#4a94dc', '#78bcf4', '#a8dcff', '#d8f2ff', '#ffffff'], '#224884'), HOOF = tone('gold');
const wingP = (cv, K, S, far) => { const p = K([-3, -8]), a = -1.0 - S.flap * 0.16 - S.hit * 0.12 + S.down * 0.9 + (far ? 0.14 : 0); wing(cv, p, a - 0.06, far ? 46 : 52, 1, { m: FEA, m2: PW, m3: PW, tip: TIPB, n: 8, sweep: 1.35, bias: far ? -0.14 : 0 }); };
const pega = quad({
  s: 1.14, x: 6, m: PW, far: PWF, leg: (cv, h, f, o) => hoof(cv, h, f, { ...o, hoof: HOOF, hw: 3.4, lift: f[1] < -3 ? 1 : 0 }), legF: { l: [11.6, 10.4], r: [6.4, 3, 2.3], pw: 4 }, legB: { l: [13, 12.6], r: [8.6, 3.3, 2.4], pw: 4 },
  outline: [[-24, -37], [-24, -29], [-18, -22], [-6, -21], [6, -23], [16, -24.4], [26, -25], [30, -33], [27, -41], [18, -43], [4, -40.6], [-8, -41.6], [-17, -45], [-23, -43]],
  back(cv, K, S) { wingP(cv, K, S, true); },
  tail(cv, K, S) { const w = S.sway * 2.4; for (const [a, b, c, r] of [[[27, -7], [40, -9], [45 + w, 12], 3.6], [[27, -5], [37, -5], [39 + w * 0.7, 17], 3.4], [[27, -4], [33, 0], [33 + w * 0.4, 14], 3]]) lock(cv, K(a), K(b), K(c), r, MANE, { tip: 0.4, ease: 1.5, ol: 'line' }); },
  neck: { m: PW, r: [11, 8.4, 6.4], over(cv, K, S, T, id) { cv.crease(curve([K([-22, 0]), K([-23, -10]), T([1, 9])], 5), 0.8, -0.16, { parts: [id] }); } },
  head: {
    x: -31, y: -61, s: 1.05,
    paint(cv, T, S) {
      const E = (dx, m, k) => { cv.part({ ol: 'line' }); cv.poly(shape(T.all([[4 + dx, -7], [3.6 + dx - k + S.hurt * 3, -13], [6 + dx - k + S.hurt * 5, -17.4 + S.hurt * 3], [8.6 + dx, -12], [8.2 + dx, -6]]), 3), m, { n: 'sphere' }); };
      E(-3, PWF, S.ear2);
      const id = cv.part({ ol: 'line' }), c = T([0, 0]);
      cv.poly(shape(T.all([[-0.4, -8.4], [5.4, -9.8], [10.4, -7], [12.4, -0.6], [10.4, 6.4], [5, 9.8], [-1.6, 9.2], [-7, 10], [-10.6, 12.6], [-14.4, 12.4], [-16.6, 9.6], [-16, 5.6], [-12, 2.2], [-7.4, -2.6], [-3.8, -6.4]]), 4), PW, { n: 'sphere', sph: [c[0], c[1], 17 * T.s, 13 * T.s], cx: 0.95 });
      cv.crease(T.all([[-0.6, 8.6], [4, 9], [9, 6.4], [11, 1.6]]), 0.4 * T.s, -0.3, { parts: [id] });
      cv.part({ ol: 'none', clip: id, cast: false }); { const p = T([-14, 9]); cv.ell(p[0], p[1], 5 * T.s, 5.2 * T.s, M6(['#a8708c', '#d49cae', '#f0c2cc', '#fcdee2', '#fff2f2', '#ffffff'], '#6a4460'), { bulge: 0.9 }); }
      { const p = T([-14.4, 7]); dot(cv, p[0], p[1], 0.8 * T.s, 1.2 * T.s, '#8a4a6a', 0.8); }
      if (S.open > 0.5) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[-15.4, 10.6], [-9, 9.6], [-9.6, 12.6], [-13, 14.4]]), 3), M6(['#4a1226', '#701c34', '#94304a', '#b84a62', '#d86a80', '#f0a0b0']), { n: [0, 0] }); } else ink(cv, T.all(curve([[-15.8, 10.8], [-12.6, 11.2], [-9, 10]], 4)), '#6a3a5a', 2);
      cv.glaze(...T([2, 3.4]), 3.6 * T.s, 2 * T.s, '#ff9ab0', 0.4, { parts: [id] });
      const p = T([-1.2, -1.4]);
      if (S.hurt) ouch(cv, p[0], p[1], 2.6 * T.s, 1); else eye(cv, p[0], p[1], 6 * T.s, 7.6 * T.s, { side: 1, iris: ['#2a48a8', '#4a86e8', '#a4e0ff'], lid: 0.1, tilt: -0.06, pr: 0.5, ir: 0.86, lash: true, shut: S.shut, look: [-0.3, 0] });
      E(1.4, PW, S.ear);
      // ひたいの 星（紋章）
      cv.part({ ol: 'line', cast: false }); cv.poly(starPts(...T([-3.8, -6]), 3 * T.s, 0.48, -0.5), gold, { n: 'bevel', bw: 1.1 });
    },
    post(cv, T, S) {
      const w = S.sway * 1.8;
      for (const [a, b, c, r] of [[[12, 14], [22, 14], [25 + w, 25], 4.4], [[11, 8], [22, 6], [27 + w, 16], 4.6], [[10, 2], [21, -3], [28 + w, 6], 4.6], [[8, -4], [18, -11], [27 + w, -4], 4.4], [[5, -8], [12, -17], [22 + w, -14], 4]]) lock(cv, T(a), T(b), T(c), r * T.s, MANE, { tip: 0.4, ease: 1.5, ol: 'line' });
      lock(cv, T([5.6, -9.4]), T([-3, -12]), T([-6.6 + w * 0.3, -4.6]), 2.8 * T.s, MANE, { tip: 0.4, ol: 'line' });
    },
  },
  over(cv, K, S) { wingP(cv, K, S, false); },
});
const feather = (g, S) => { for (const [x, y, p] of [[-30, -30, 0], [40, -20, 0.5], [20, -8, 0.25]]) g.star(x, y + 6 * ((S.t + p) % 1), 1.8 * Math.sin(((S.t + p) % 1) * Math.PI) + 0.2, '#fff2b8'); };
export const BEASTS = {
  frost_wolf: { size: [50, 38], u: 2, pad: [4, 5], kind: 'bite', paint: wolf, over: frostFx },
  ikazuchi_tiger: { size: [66, 48], u: 2, pad: [1, 3], kind: 'bite', paint: tiger, over: boltFx },
  star_panther: { size: [46, 32], u: 2, pad: [3, 5], kind: 'dash', paint: panther, over: dream },
  pegasus: { size: [60, 50], u: 2, pad: [6, 9], kind: 'dash', paint: pega, over: feather },
};
void wave; void tufted; void gem6; void spike; void INK;
