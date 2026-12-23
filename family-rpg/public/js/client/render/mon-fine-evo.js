// 第139回 進化した 仲間の 絵 その1: ぷるりんの 家族・うさぎの 家族（つづきは mon-fine-evo2.js・-evo3.js）
//   もとの 魔物の 顔・色・しるしを のこして、1段目は 少し 大きく、2段目は 形と かざりが りっぱに なる
//   持ち物の 形と 色は 技の 絵（skfx-m1-props.js）と おなじ
import { M6, shape, at, curve, mirror, lock, eye, ink, arc, ouch, blush, mix, wing, tufted } from './mon-fine-kit.js';
import { blob, SKINS } from './mon-fine-pururin.js';
import { gold, soft, crisp, glow, star, twinkle, scaled, scaledFx } from './mon-fine-d3.js';
import { stand, furs, mouth, wool, PINK } from './mon-fine-d1-kit.js';

// ───────────── 羽・雲・光の輪 ─────────────
const FEA = M6(['#8e9cd2', '#b6c2e8', '#dbe3f8', '#f6f9ff', '#ffffff', '#ffffff'], '#4e5c98', [-0.5, -0.2, 0.12, 0.5, 0.9]), FEA2 = M6(['#a9b6e2', '#cbd6f3', '#e9effc', '#ffffff', '#ffffff', '#ffffff'], '#5c6aa6', [-0.5, -0.2, 0.12, 0.5, 0.9]), FTIP = M6(['#6fb4ea', '#94cef8', '#bde6ff', '#dcf4ff', '#f4fcff', '#ffffff'], '#4e5c98', [-0.5, -0.2, 0.12, 0.5, 0.9]);
const CLOUD = soft(['#8ea6da', '#b2c4ec', '#d6e2f8', '#f4f8ff', '#ffffff', '#ffffff'], '#5a6ca6');
// 小さな ふっくらした 羽（ひなの 羽）: 大きい はね 5まい・小さい はね 4まい・つけ根の わた毛
function chick(cv, p, a, L, d, k = 1) {
  const V = (r, t) => [p[0] + Math.cos(t) * r * d, p[1] + Math.sin(t) * r];
  for (let i = 4; i >= 0; i--) { const t = a + i * 0.36 * k, l = L * [1, 1.02, 0.94, 0.8, 0.62][i], id = cv.part({ ol: 'line', cast: i % 2 === 0 }); cv.stroke([V(2, t), V(l * 0.4, t - 0.05), V(l * 0.76, t), V(l, t + 0.08)], [L * 0.09, L * 0.145, L * 0.13, L * 0.05], FEA); cv.crease([V(l * 0.3, t), V(l * 0.86, t + 0.03)], 0.3, -0.2, { parts: [id] }); }
  for (let i = 3; i >= 0; i--) { const t = a + 0.12 + i * 0.4 * k, l = L * [0.6, 0.6, 0.54, 0.44][i]; cv.part({ ol: 'soft', cast: true }); cv.stroke([V(1, t), V(l * 0.6, t), V(l, t + 0.06)], [L * 0.09, L * 0.12, L * 0.05], FEA2); }
  for (const [r, t, q] of [[L * 0.3, a, 0.11], [L * 0.17, a + 0.55, 0.12], [L * 0.05, a + 0.2, 0.12]]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...V(r, t), L * q, L * q, FEA2, { bulge: 0.8 }); }
}
// 光の輪（うしろ半分・まえ半分）
const HALO = M6(['#c87a0a', '#eaa21c', '#ffc93a', '#ffe06a', '#fff4b4', '#ffffff'], '#8a4e0a');
function halo(cv, p, rx, ry, r, back, rot = 0) {
  const T = at(p[0], p[1], rot), Q = Array.from({ length: 17 }, (_, i) => { const a = (back ? Math.PI : 0) + i / 16 * Math.PI; return T([Math.cos(a) * rx, Math.sin(a) * ry]); }), id = cv.part({ ol: 'line', cast: false });
  cv.stroke(Q, r, HALO, { bias: back ? -0.12 : 0.12 }); cv.crease(Q.map(([x, y]) => [x, y - r * 0.3]), r * 0.24, 0.5, { parts: [id] });
}

// ───── はねぷるりん: いつもの 顔の ぷるりんに、小さな 白い 羽が はえた。ふわりと うく
const hanePaint = (cv, S) => {
  const lift = -6 - S.breath * 1.6 + S.wind * 3.4 - S.hit * 4 + S.hurt * 1 + S.down * 5.6, x = S.hurt * 3 - S.hit * 5 + S.wind * 2, s = 1.06, sy = 1 - S.down * 0.42 - S.wind * 0.1;
  const f = S.flap * 0.34 - S.wind * 0.24 + S.down * 0.55 + S.hurt * 0.2;
  for (const d of [-1, 1]) chick(cv, [x + d * 17, lift - 33 * sy], -0.9 + f, 27 + S.hit * 2, d, 1 - f * 0.2);
  const B = blob(cv, S, { C: SKINS.sky, s, x, y: lift });
  // むねの わた毛の えりと、とがりに さした 白い はね
  const p = B.P(5 + S.sway * 0.8, -40.6), r = 0.3 + S.sway * 0.1; for (const [a, l, w] of [[r + 0.72, 8.4, 1.9], [r, 11.4, 2.3]]) { const e = [p[0] + Math.cos(a - 0.7) * l, p[1] + Math.sin(a - 0.7) * l], id = cv.part({ ol: 'line', cast: true }); cv.stroke([p, [mix(p[0], e[0], 0.5), mix(p[1], e[1], 0.5) - 1], e], [w * 0.7, w, w * 0.3], FEA2); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([[mix(p[0], e[0], 0.72), mix(p[1], e[1], 0.72)], e], [w, w * 0.6], FTIP, { bias: -0.2 }); cv.crease([p, e], 0.24, -0.3, { parts: [id] }); }
  cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 1.9, 1.9, gold); cv.glaze(p[0] - 0.6, p[1] - 0.7, 0.7, 0.6, '#ffffff', 0.9, { parts: [cv.cur] });
};
// まいおちる はね
const plume = (g, x, y, a, k, al = 0.9) => { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k]; for (let i = -4; i <= 4; i++) { const w = 1.5 * (1 - (i / 4.6) ** 2) ** 0.6, p = q(i * 0.9, 0); g.ell(p[0], p[1], w * k, w * k * 0.72, i < 0 ? '#dfe8ff' : '#ffffff', al); } g.line([q(-5.4, 0.5), q(3, 0)], '#a8b6e4', al, 1); };
const hoverShade = (C, s, x = 0) => (g) => { const w = 27 * s; g.ell(x, 0.2, w * 0.82, 2.4, '#1a2a5a', 0.24, true); g.ell(x + 2, 0.4, w * 0.5, 1.6, C.glow, 0.4, true); };
const haneFx = (g, S) => {
  twinkle([[-33, -52, 2.6, 0.1, '#ffffff'], [34, -54, 3, 0.55, '#dff4ff'], [27, -8, 2, 0.8, '#ffffff']])(g, S);
  for (const [x, y, p, a] of [[-31, -28, 0.1, 0.5], [32, -30, 0.6, -0.4]]) { const q = (S.t + p) % 1; plume(g, x + Math.sin(q * 6.28) * 2.4, y + q * 18, a + Math.sin(q * 6.28) * 0.5, 0.72, Math.sin(q * 3.14)); }
  if (S.hit) for (let i = 0; i < 5; i++) { const y = -10 - i * 9; g.line(curve([[36 - (i % 2) * 5, y], [44, y + 1], [54 - (i % 2) * 5, y - 1]], 4), '#ffffff', 0.7, 2); }
};

// ───── ぷるりん天使: 大きな 羽 2まいと 小さな 羽 2まい、星の ついた 光の輪。雲の 上に うく
const ANGEL = { ...SKINS.sky, m: soft(['#3f74cc', '#5a9eea', '#78c2fb', '#9fdcff', '#cdf2ff', '#ffffff'], '#1e3f86', [-0.62, -0.28, 0.1, 0.6, 0.94]), line: '#1e3f86', deep: '#4a8ae0', glow: '#fff2b4', rim: '#fffce0', iris: ['#1e58c0', '#48a0f4', '#a8ecff'], clear: 1.2 };
// すわる 雲: もこもこの りんかく 1つ ＋ うずまきの すじ
const cloudSeat = (cv, c, dn, w = 1) => { const I = (p) => p; wool(cv, I, [[-27 * w + c, -5.6, 5], [27 * w + c, -5.8, 5.2], [-18 * w + c * 0.7, -7.6 + dn, 6.4], [18.6 * w + c * 0.7, -7.8 + dn, 6.6], [-8 * w, -8 + dn, 6.6], [8.4 * w, -7.4 + dn, 6.8], [0, -6 + dn * 0.5, 6], [-14 * w, -4.4, 4.4], [14 * w, -4.4, 4.4], [-33 * w + c, -3.6, 2.9], [33.6 * w + c, -3.8, 3.1]], CLOUD, { globe: [-6, -14, 44, 20], curls: [[-18 * w + c * 0.7, -6.4 + dn, 4.2, 2.6, 1], [18 * w + c * 0.7, -6.6 + dn, 4.4, 0.4, -1], [-1, -4.6 + dn * 0.5, 4, 2.8, 1], [28 * w + c, -4.4, 2.8, 0.4, -1], [-27.6 * w + c, -4.4, 2.8, 2.6, 1]] }); };
const tenshiPaint = (cv, S) => {
  const lift = -13 - S.breath * 1.8 + S.wind * 3.6 - S.hit * 5 + S.hurt * 1.4 + S.down * 4.6, x = S.hurt * 3.4 - S.hit * 3 + S.wind * 1.6, s = 1.16, sy = 1 - S.down * 0.42 - S.wind * 0.1;
  const f = S.flap * 0.17 - S.wind * 0.16 - S.raise * 0.16 + S.down * 0.45 + S.hurt * 0.2, W = { m: FEA, m2: FEA2, m3: FEA2, tip: FTIP, n: 8, sweep: 1.7 };
  // 羽: うしろの 小さな 羽 → 大きな 羽
  for (const d of [-1, 1]) wing(cv, [x + d * 20, lift - 20 * sy], 0.02 + f * 0.9 - S.down * 0.8, 26, d, { ...W, n: 5, sweep: 1.2, bias: -0.08 });
  for (const d of [-1, 1]) wing(cv, [x + d * 17, lift - 37 * sy], -0.8 + f, 40 - S.down * 4 - S.hurt * 3, d, W);
  halo(cv, [x + 4 - S.lean * 2, lift - 68 * (1 - S.down * 0.42) - S.raise * 3 - S.breath * 0.8], 15.6, 4.8, 1.9, true, -0.08);
  const B = blob(cv, S, { C: ANGEL, s, x, y: lift });
  // とがりの 金の わ（しずくの 宝石）
  { const a = B.P(-7.4, -38.2), b = B.P(0, -35.4), c = B.P(7.4, -38.6); cv.part({ ol: 'line', cast: true }); cv.stroke(curve([a, b, c], 6), 1.5, HALO); for (const [u, v] of [[-4.4, -36.5], [4.4, -36.7]]) { const q = B.P(u, v); star(cv, [q[0], q[1] - 0.6], 1.9, gold, { ol: 'soft', q: 0.5 }); } const p = B.P(0, -34.2); cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[p[0], p[1] - 5.4, 1], [p[0] + 3, p[1] - 0.4], [p[0], p[1] + 3], [p[0] - 3, p[1] - 0.4]], 5), M6(['#1a5aa0', '#2a9ae8', '#5accfa', '#8af0ff', '#d8fcff', '#ffffff'], '#123a78'), { n: 'sphere' }); cv.glaze(p[0] - 0.9, p[1] - 0.6, 0.7, 1.1, '#ffffff', 0.95, { parts: [cv.cur] }); }
  halo(cv, [x + 4 - S.lean * 2, lift - 68 * (1 - S.down * 0.42) - S.raise * 3 - S.breath * 0.8], 15.6, 4.8, 1.9, false, -0.08);
  { const T = at(x + 4 - S.lean * 2, lift - 68 * (1 - S.down * 0.42) - S.raise * 3 - S.breath * 0.8, -0.08); for (const [a, r] of [[1.57, 3.4], [2.5, 2.4], [0.64, 2.4]]) star(cv, T([Math.cos(a) * 15.6, Math.sin(a) * 4.8]), r + S.raise * 0.6, M6(['#f0b83a', '#ffd860', '#fff0a8', '#ffffff', '#ffffff', '#ffffff'], '#a8660e'), { q: 0.44, ol: 'line' }); }
  // 足もとの 雲
  cloudSeat(cv, S.sway * 0.8, S.down * 0.8);
};
const tenshiFx = (g, S) => {
  const y = -82 - S.breath * 2.6 - S.raise * 3 + S.down * 36; g.ell(4, y, 24, 11, '#fff0a0', 0.2 + S.raise * 0.18, true);
  twinkle([[-44, -76, 3, 0.05, '#fff2b0'], [45, -72, 3.4, 0.5, '#ffffff'], [-38, -14, 2.4, 0.3, '#ffffff'], [40, -12, 2.8, 0.75, '#fff2b0'], [22, -84, 2, 0.9, '#ffffff']])(g, S);
  for (const [px, py, p, a] of [[-40, -34, 0, 0.5], [42, -40, 0.45, -0.4], [30, -22, 0.8, 0.2]]) { const q = (S.t + p) % 1; plume(g, px + Math.sin(q * 6.28) * 3, py + q * 24, a + Math.sin(q * 6.28) * 0.5, 0.86, Math.sin(q * 3.14)); }
  if (S.raise > 0.5) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 20 + (i % 2) * 6; g.line([[4 + Math.cos(a) * r, y + Math.sin(a) * r * 0.56], [4 + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9) * 0.56]], '#fff6c0', 0.75 * S.raise, 2); } for (let i = 0; i < 8; i++) g.star(-40 + i * 11.6, -52 + ((i * 37) % 50), 2.6 * S.raise, i % 2 ? '#8af0ff' : '#fff2b0'); }
};
const tenshiUnder = (g, S) => { g.ell(0, -46, 44, 38, '#fff6c8', 0.14, true); g.ell(0, -44, 34, 30, '#ffffff', 0.12 + S.raise * 0.1, true); g.ell(0, 0.2, 34, 2.4, '#1a2a5a', 0.22, true); };

// ───────────── うさぎの 家族 ─────────────
// きね（T字）: T の 原点 = にぎり、上（-y）に 頭。両はしは 白い 布、まん中と 柄に 赤い 帯
const KW = M6(['#7a4c1e', '#a87032', '#d0964e', '#e6b674', '#f6d8a4', '#fff2d4'], '#4a2c12'), KH = M6(['#84501e', '#b27634', '#d89c54', '#ecbc7c', '#fadcac', '#fff6dc'], '#4e2e12'), CLOTH = M6(['#a4a2c0', '#cfcbdc', '#eeeaf0', '#fffaf2', '#ffffff', '#ffffff'], '#5c5478', [-0.5, -0.2, 0.1, 0.5, 0.9]), KRED = M6(['#76142c', '#a81e36', '#d43042', '#ee4c54', '#ff8480', '#ffd0c8'], '#460c1e');
function kine(cv, T, o = {}) {
  const L = o.L || 24, w = o.w || 11, h = o.h || 4.6, cap = w * 0.3, s = T.s;
  const hd = cv.part({ ol: 'line' }); cv.stroke(T.all([[0, o.tail || 9], [0, -L]]), 1.7 * s, KW, { lw: 0.9 }); for (const y of [3.4, 5.2]) cv.crease(T.all([[-1.5, y + 0.7], [1.5, y - 0.4]]), 0.5, -0.5, { parts: [hd] });
  cv.part({ ol: 'soft', cast: false }); cv.poly(T.all([[-1.9, 6.6], [1.9, 6], [1.9, 8.6], [-1.9, 9.2]]), KRED, { n: 'sphere' });
  const y = -L - h * 0.4, B = (x0, x1, k = 1, b = 1) => shape(T.all([[x0, y - h * k], [(x0 + x1) / 2, y - h * k * b], [x1, y - h * k], [x1 + (x1 > 0 ? 0.7 : 0), y], [x1, y + h * k], [(x0 + x1) / 2, y + h * k * b], [x0, y + h * k], [x0 - (x0 < 0 ? 0.7 : 0), y]]), 3);
  const id = cv.part({ ol: 'line', cast: true }); cv.poly(B(-w, w, 1, 0.92), KH, { n: 'sphere', cx: 0.55 });
  for (const q of [-0.4, 0.3]) cv.crease(T.all([[-w * 0.62, y + h * q], [-w * 0.24, y + h * (q + 0.08)]]), 0.3, -0.26, { parts: [id] }); for (const q of [-0.2, 0.46]) cv.crease(T.all([[w * 0.26, y + h * q], [w * 0.62, y + h * (q - 0.06)]]), 0.3, -0.26, { parts: [id] });
  for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: true }); cv.poly(d < 0 ? B(-w - 0.4, -w + cap, 1.08) : B(w - cap, w + 0.4, 1.08), CLOTH, { n: 'sphere', cx: 0.6 }); cv.part({ ol: 'soft', cast: false }); cv.stroke(T.all([[d * (w - cap), y - h * 1.04], [d * (w - cap - 0.3), y], [d * (w - cap), y + h * 1.04]]), 0.6 * s, KRED); }
  cv.part({ ol: 'line', cast: true }); cv.poly(T.all([[-2.3, y - h * 1.1], [2.3, y - h * 1.1], [2.3, y + h * 1.1], [-2.3, y + h * 1.1]]), KRED, { n: 'sphere', cx: 0.5 });
  if (o.star) star(cv, T([0, y]), 3 * s, gold, { ol: 'soft' });
  return T([0, y]);
}
const TU = M6(['#80644a', '#ac8e6e', '#d0ba9c', '#e8d8c0', '#f8efe0', '#ffffff'], '#523c30', [-0.42, -0.08, 0.28, 0.72, 0.96]), TUB = M6(['#b8a48c', '#dccbb4', '#f2e8d8', '#fdf8f0', '#ffffff', '#ffffff'], '#6a5648'), TEAR = M6(['#c04c6c', '#e47490', '#ff9cb0', '#ffbcc8', '#ffdce2', '#ffffff'], '#7a2c46');
const AG = M6(['#66719c', '#929dc4', '#bcc6e2', '#dde4f4', '#f6f9ff', '#ffffff'], '#3c456e', [-0.44, -0.1, 0.26, 0.7, 0.95]), AGB = M6(['#a4aed2', '#ccd5ec', '#eaf0fb', '#ffffff', '#ffffff', '#ffffff'], '#5a648e');
const NAVY = M6(['#141a4a', '#1e286c', '#2c3a92', '#4254b4', '#7086d8', '#b8c8ff'], '#0c0f30'), INDI = M6(['#24407e', '#3158a4', '#4474c6', '#6494e0', '#9cc0f6', '#e0f0ff'], '#162850'), MOONM = M6(['#c8841c', '#e8aa2e', '#ffd04c', '#ffe282', '#fff4bc', '#ffffff'], '#7a4a10');
const MOCHI = soft(['#a8acd4', '#ced0ea', '#eeeef8', '#ffffff', '#ffffff', '#ffffff'], '#5a5a8a');
// うさぎ: o … { m, mb（はら）, h（せの たかさ 0 = もとの まま）, ear（耳の ながさ）, horn(cv, T, S), wear(cv, U, S, 部品), hands(S) → [左手, 右手, きねの むき], tool }
//   ざひょうは もとの ツノうさぎ（mon-fine-d1-front.js）と おなじ
function bun(cv, S, o) {
  const h = o.h || 0, U0 = stand(S, 50 + h, { fwd: 6, b: 1.1, low: 4.4 }), k = S.down, m = o.m, mb = o.mb, U = (x, y) => U0(x, y - h * Math.max(0, Math.min(1, (-y - 8) / 22)));
  const T = at(...(() => { const p = U(0, -34); return [p[0], p[1] + S.hit * 2]; })(), S.hurt * 0.1 + S.sway * 0.016 - S.hit * 0.06, 1);
  const [lh, rh, ang] = o.hands(S, U), tool = () => o.tool(cv, at(rh[0], rh[1], ang, 1), S), front = S.hit > 0.2;
  o.behind?.(cv, U, S);
  if (!front) tool();
  // 耳
  const L = o.ear || 17;
  for (const d of [-1, 1]) {
    const R = at(...T([d * 8, -9]), T.rot + d * (0.1 + (o.earA || 0) + S.hurt * 0.5 + k * 0.9 - S.wind * 0.16 + S.hit * 0.4) + (d < 0 ? S.ear : S.ear2) * 0.1 * d), id = cv.part({ ol: 'line' }), b = (o.bend || 0) * d;
    cv.poly(shape(R.all([[-3.6, 3], [-4.9, -L * 0.42], [-3.7 + b * 0.5, -L * 0.84], [b, -L], [3.5 + b * 0.5, -L * 0.84], [4.9, -L * 0.42], [3.6, 3]]), 4), m, { n: 'sphere' });
    cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(R.all([[-2, 0], [-2.9, -L * 0.42], [-1.8 + b * 0.4, -L * 0.8], [b * 0.8, -L * 0.88], [1.8 + b * 0.4, -L * 0.8], [2.9, -L * 0.42], [2, 0]]), 4), TEAR, { n: [0.1, 0.1] });
    o.earRing?.(cv, R, d, L);
  }
  // 足
  for (const d of [-1, 1]) { const x = d * (10.4 + k * 4), id = cv.part({ ol: 'line' }); cv.poly(shape([[x - 6.6, -1.6], [x - 5.2, -6.2], [x, -7.8], [x + 5.2, -6.2], [x + 6.6, -1.6], [x + 4.4, 0], [x - 4.4, 0]], 4), m, { n: 'sphere' }); for (const q of [-1.8, 1.8]) cv.crease([[x + q, -3.8], [x + q * 1.2, -0.4]], 0.36, -0.42, { parts: [id] }); }
  // 体
  const id = cv.part({ ol: 'line' }), c = U(-2, -20), W = o.slim || 1; cv.poly(tufted(shape(mirror([[0, -36], [11, -34], [15, -27], [18.6, -18], [17.4, -9], [11, -4], [0, -3.4]]).map(([x, y]) => U(x * W, y)), 5), (x, y, nx) => (Math.abs(nx) > 0.6 ? 1 : 0.2), 3.4), m, { n: 'sphere', sph: [c[0], c[1], 20 * W, 18 + h * 0.6] });
  const b = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(mirror([[0, -25], [7, -24], [11, -16], [9.4, -8], [0, -4.6]]).map(([x, y]) => U(x * W, y)), 4), 0.9, 3), mb, { n: 'sphere' }); furs(cv, [id, b], (p) => U(...p), [[-15, -14], [15, -13], [-4, -12], [0, -14], [4, -12], [-2, -8], [2, -8]], { a: 1.57, l: 2.4 });
  o.wear?.(cv, U, S, [id, b]);
  if (front) tool();
  // うで（そで → 手）
  const arm = (d, p) => { const a = U(d * 10 * W, -24), e = [mix(a[0], p[0], 0.5) + d * 2.4, mix(a[1], p[1], 0.5) + 1.4]; if (o.sleeve) o.sleeve(cv, a, e, p, d, S); else { cv.part({ ol: 'line' }); cv.stroke([a, e, p], [4, 3.8, 3.2], m); } const i = cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 3.6, 3.3, m); for (const q of [-1, 1]) cv.crease([[p[0] + q, p[1] + 0.8], [p[0] + q * 1.1, p[1] + 2.8]], 0.3, -0.4, { parts: [i] }); };
  arm(-1, lh); if (front) arm(1, rh);
  // 頭
  const hd = cv.part({ ol: 'line' }), hc = T([-1, -1]); cv.poly(tufted(shape(T.all(mirror([[0, -11.6], [8, -10.8], [13.6, -5], [14.6, 1.6], [11, 7.6], [5, 10.4], [0, 10.8]])), 5), (x, y) => (y > hc[1] + 1 && Math.abs(x - hc[0]) > 7 ? 1.5 : 0.1), 3), m, { n: 'sphere', sph: [hc[0], hc[1], 17, 13.6] });
  furs(cv, [hd], T, [[-11, 2], [-9.6, 5], [11, 2], [9.6, 5], [-4, -8], [4, -8]], { a: 1.57, l: 2 });
  cv.part({ ol: 'none', clip: hd, cast: false }); cv.poly(shape(T.all(mirror([[0, 2.4], [4, 3], [6, 6.4], [3.4, 9.6], [0, 10]])), 4), mb, { n: 'sphere' });
  for (const d of [-1, 1]) {
    const p = T([d * 6.6, 0.6]), fire = S.wind || S.hit; if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, d); else eye(cv, p[0], p[1], 6.8, 8.4, { side: d, iris: ['#8a2230', '#dc5058', '#ffa8a4'], pr: 0.42, lid: (o.lid ?? 0.04) + (fire ? 0.16 : 0), tilt: fire ? 0.24 : o.tilt || 0, ir: 0.88, look: [-d * 0.1, 0.05], shut: S.shut, bold: true, rim: '#3a1c24' });
    blush(cv, ...T([d * 10.4, 5]), 2.4, 1.4, '#ff90a4', 0.55); for (const q of [0, 1]) ink(cv, curve([T([d * 5, 6 + q]), T([d * 10, 6 + q * 1.8]), T([d * 15, 5 + q * 3])], 4), '#fffdf8', 1);
    if (fire || o.brow) { cv.part({ ol: 'none', cast: false }); const q = fire ? 1 : 0; cv.stroke(T.all([[d * 3.4, -5.8 + q * 1.8], [d * 9.6, -5.2 - q * 1.2]]), [1, 0.5], o.brow || M6(['#6a5040', '#8a6e54', '#8a6e54', '#a88c70', '#a88c70', '#a88c70']), { n: [0, 0] }); }
  }
  mouth(cv, S, T([0, 7]), 1.9, { cat: true, col: '#6a4048' }); cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[-1.9, 4], [1.9, 4], [1.2, 5.6], [0, 6.4], [-1.2, 5.6]]), 2), PINK, { n: 'sphere' });
  o.horn(cv, T, S);
  for (const [x, r] of [[-3.4, -0.5], [3.4, 0.5], [0, 0.06]]) lock(cv, T([x * 0.6, -9.4]), T([x, -7]), T([x * 1.3 + r, -4.6 - Math.abs(r)]), 2, mb, { ol: 'soft', tip: 0.3 });
  if (!front) arm(1, rh);
  o.front?.(cv, U, S, T);
}
// 金の ツノ: すじ入り。len … たかさ、cv … 三日月に そる
const moonHorn = (len, w, bow) => (cv, T, S) => { const L = len + S.wind * 0.6, P = [[-w, -7], [-w * 0.86 - bow * 0.5, -7 - L * 0.42], [-bow * 0.5, -7 - L * 0.8], [bow, -7 - L, 1], [bow * 0.1 + w * 0.5, -7 - L * 0.62], [w * 0.86 - bow * 0.3, -7 - L * 0.34], [w, -7]], i = cv.part({ ol: 'line' }); cv.poly(crisp(T.all(P).map((p, j) => (j === 3 ? [...p, 1] : j === 0 || j === 6 ? [...p, 1] : p)), 4), gold, { n: 'sphere' }); for (const [u, q] of [[0.2, 0.92], [0.4, 0.76], [0.58, 0.56]]) { const x = -bow * 0.62 * Math.sin(u * 2.4), y = -7 - L * u; cv.crease(curve(T.all([[x - w * q, y + 1.3], [x, y + 0.9], [x + w * q * 0.9, y - 0.9]]), 4), 0.4, -0.36, { parts: [i] }); } cv.glaze(...T([-w * 0.3 - bow * 0.3, -7 - L * 0.4]), 0.8, L * 0.18, '#ffffff', 0.7, { parts: [i] }); };
// うす と つきたての もち
function usu(cv, p, k, S) {
  const T = at(p[0], p[1], 0, k), id = cv.part({ ol: 'line' }); cv.poly(crisp(T.all([[-9, -13, 1], [9, -13, 1], [7.4, -7.4], [5, -5], [7, 0, 1], [-7, 0, 1], [-5, -5], [-7.4, -7.4]]).map((q, i) => ([0, 1, 4, 5].includes(i) ? [...q, 1] : q)), 3), KH, { n: 'sphere', cy: 0.5 }); for (const x of [-5, 0, 5]) cv.crease(T.all([[x, -10.6], [x * 0.7, -6]]), 0.36, -0.28, { parts: [id] }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve(T.all([[-5.4, -6.4], [0, -5.4], [5.4, -6.4]]), 4), 0.8 * k, KRED);
  cv.part({ ol: 'line' }); cv.ell(...T([0, -13]), 9.2 * k, 2.9 * k, KW, { bias: -0.2 }); const j = S.breath * 0.4; cv.part({ ol: 'line', cast: true }); cv.poly(shape(T.all([[-7.6, -13], [-6.6, -16 - j], [-2.6, -18.4 - j], [2.4, -18 - j], [6.6, -15.6 - j], [7.6, -13], [4, -11.4], [-1, -10.6], [-5, -11.6]]), 4), MOCHI, { n: 'sphere' }); cv.glaze(...T([-3, -15.8 - j]), 2 * k, 1.1 * k, '#ffffff', 0.9, { parts: [cv.cur] });
}

// ───── つきみうさぎ: ツノが 三日月に のびた。あいぞめの えりまきに 月の かざり。小さな きねで もちを つく
const tsukimiPaint = scaled(1.14, (cv, S) => bun(cv, S, {
  m: TU, mb: TUB, h: 3, ear: 19, slim: 0.94, horn: moonHorn(15, 3.2, 3.2),
  hands: (S, U) => { const q = S.swing; return [q > 0 ? U(mix(-12, -9, q), mix(-16, -26, q)) : U(-11 + -q * 3, -15 - -q * 2), q < 0 ? U(19, mix(-19, -36, -q)) : U(mix(18.4, -3, q), mix(-18, -25, q)), q < 0 ? mix(0.26, 0.62, -q) : mix(0.26, -1.86, q) + S.sway * 0.02 * (1 - q)]; },
  tool: (cv, T) => kine(cv, T, { L: 21, w: 9.6, h: 4.1 }),
  wear: (cv, U, S) => {
    // えりまき（あい色に 白い 波）・月の かざり
    const w = S.sway * 1.2; for (const [x, y] of [[-15 - w, -18], [-18 - w * 1.3, -23]]) lock(cv, U(-8, -29), U(-12, -27), U(x, y), 2.6, INDI, { ol: 'line', tip: 0.7, root: false });
    const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[...U(-13.4, -29.6), 1], U(0, -27), [...U(13.4, -29.6), 1], U(9, -22), [...U(0, -14.4), 1], U(-9, -22)], 4), INDI, { n: 'sphere', cy: 0.6 }); for (const y of [-23.6, -20]) cv.crease(curve([U(-9 + (y + 24) * -0.9, y - 1.6), U(-3, y + 1.4), U(3, y + 1.4), U(9 - (y + 24) * -0.9, y - 1.6)], 4), 0.5, 0.5, { parts: [id] });
    const p = U(0, -19.6); cv.part({ ol: 'line', cast: true }); cv.ell(p[0], p[1], 3.7, 3.7, MOONM); cv.part({ ol: 'none', cast: false }); cv.ell(p[0] + 1.5, p[1] - 1.1, 2.4, 2.4, NAVY, { bias: 0.1 });
  },
  front: (cv, U, S) => usu(cv, [-19, -0.4], 0.78, S),
}));
const tsukimiFx = (g, S) => {
  twinkle([[33, -62, 3, 0.1, '#fff2b0'], [-34, -58, 2.4, 0.5, '#ffffff'], [-30, -76, 2, 0.8, '#fff2b0']])(g, S); g.star(4, -62 - S.breath + S.down * 16 + S.wind * 4, 2 + S.breath * 0.9, '#fff6c8');
  if (S.hit) { for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.32; g.ell(-26 + Math.cos(a) * (12 + (i % 3) * 4), -14 + Math.sin(a) * (11 + (i % 2) * 6), 1.7, 1.5, '#ffffff', 0.95); } g.star(-29, -22, 6.4, '#fff2b0'); }
};

const STEM = M6(['#4e6a2a', '#6a8a38', '#8aa84a', '#a8c464', '#cce08c', '#f0fac8'], '#2c3e18'), SUSUKI = M6(['#b4945c', '#d6b880', '#eed8a4', '#faecc6', '#fffae8', '#ffffff'], '#6e5630');
// ───── 十五夜うさぎ: 満月を せおった 銀の うさぎ。星つきの 大きな きね・夜空の はおり・すすき と だんご
const jugoyaPaint = scaled(1.26, (cv, S) => {
  const lean = S.wind * 1 - S.hit * 1.6 + S.hurt * 2, my = -49 - S.breath * 0.8 + S.down * 12;
  // 満月
  { const id = cv.part({ ol: 'line', cast: false }), c = [1 + lean * 0.4, my]; cv.ell(c[0], c[1], 28.6, 28.6, soft(['#d89a34', '#f0ba4c', '#ffd86c', '#ffe898', '#fff6c8', '#ffffff'], '#8a5a18'), { bulge: 0.5 }); const G = glow(cv, id); for (const [x, y, r] of [[-17, -10, 5], [17, 6, 5.4], [-19, 9, 3.4], [15, -15, 3.8], [0, -21, 3.2], [22, -5, 2.2]]) { G([c[0] + x, c[1] + y], r, r * 0.86, '#e8ac48', 0.42); G([c[0] + x + 0.6, c[1] + y + 0.7], r * 0.7, r * 0.6, '#f8cc70', 0.5); } for (const [r, a] of [[26.4, 0.4]]) cv.crease(arc(c[0], c[1], r, r, 150, 290, 20), 0.5, a, { parts: [id] }); }
  // すすき
  for (const [x, a, h, v] of [[-22, -0.3, 42, -1], [-20, -0.1, 53, -1], [-18, 0.03, 46, 1]]) {
    const w = S.sway * 1.2, T = at(x, -1.4, a + S.sway * 0.03), P = curve(T.all([[0, 0], [0.8, -h * 0.45], [0, -h * 0.66]]), 5); cv.part({ ol: 'line', cast: false }); cv.stroke(P, 0.85, STEM);
    { const m = T([2, -h * 0.34]); lock(cv, T([0.6, -h * 0.16]), m, T([v * -9, -h * 0.5]), 1.1, STEM, { ol: 'line', tip: 0.2 }); }
    // 穂: ふんわり まがって たれる
    for (const [q, r, L, z] of [[-0.5, 1.6, 0.3, -0.08], [0.45, 1.6, 0.3, 0], [0, 2.5, 0.42, 0.06]]) { const Q = curve(T.all([[0, -h * 0.62], [q * 4 + v * 0.6, -h * (0.62 + L * 0.5)], [q * 7 + v * 3.6 + w, -h * (0.62 + L * 0.86)], [q * 9 + v * 8 + w * 1.6, -h * (0.62 + L * 0.8)]]), 5), n = Q.length - 1, id = cv.part({ ol: 'line', cast: false }); cv.stroke(Q, Q.map((_, i) => 0.5 + r * Math.sin(Math.PI * Math.min(1, (i / n) * 0.86 + 0.12))), SUSUKI, { bias: z }); for (let i = 2; i < n - 1; i++) for (const e of [-0.6, 0.7]) cv.crease([[Q[i][0], Q[i][1] + e], [Q[i + 1][0] + v * 1.4, Q[i + 1][1] + 1.7 + e]], 0.3, (i + (e > 0 ? 1 : 0)) % 2 ? -0.26 : 0.3, { parts: [id] }); for (const i of [6, 9, 12]) if (Q[i]) lock(cv, Q[i], [Q[i][0] + v * 1.6, Q[i][1] + 2.2], [Q[i][0] + v * 2, Q[i][1] + 5 + r], 0.8, SUSUKI, { ol: 'soft', tip: 0.2 }); }
  }
  bun(cv, S, {
    m: AG, mb: AGB, h: 11, ear: 25, slim: 0.9, earA: 0.04, bend: 3, lid: 0.12, tilt: 0.1, brow: M6(['#58648c', '#6c78a2', '#7e8ab4', '#8c98c0', '#a0acd0', '#b4c0e0']), horn: (cv, T, S) => { moonHorn(19, 3.5, 4.4)(cv, T, S); cv.part({ ol: 'line', cast: true }); cv.stroke(curve(T.all([[-8, -8.6], [0, -7], [8, -8.6]]), 5), 1.1, gold); cv.part({ ol: 'line', cast: true }); cv.ell(...T([0, -6.8]), 2.5, 2.5, KRED); cv.glaze(...T([-0.8, -7.6]), 0.8, 0.7, '#ffffff', 0.9); },
    earRing: (cv, R, d, L) => { if (d > 0) return; cv.part({ ol: 'line', cast: true }); cv.stroke(curve(R.all([[-4.9, -L * 0.3], [0, -L * 0.25], [4.9, -L * 0.3]]), 4), 1.1, gold); },
    hands: (S, U) => { const q = S.swing; return [q > 0 ? U(mix(-13, -9, q), mix(-17, -24, q)) : U(-13 - q * -2, -17 - q * -9), q < 0 ? U(19, mix(-20, -37, -q)) : U(mix(20, -2, q), mix(-19, -25, q)), q < 0 ? mix(0.2, 0.34, -q) : mix(0.2, -1.5, q) + S.sway * 0.015 * (1 - q)]; },
    tool: (cv, T) => kine(cv, T, { L: 34, w: 13.4, h: 6, tail: 13, star: true }),
    wear: (cv, U, S) => {
      // はおり（夜空の 色に 金の ふち・星）・赤い おび
      const w = S.sway * 1.3; for (const d of [-1, 1]) {
        const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[...U(d * 3.6, -33), 1], U(d * 11, -31), U(d * 16, -24), U(d * 18.4, -14), [...U(d * 20.4 + w, -5), 1], U(d * 13 + w, -3.6), [...U(d * 8.6 + w * 0.6, -5.4), 1], U(d * 7, -15), U(d * 5.4, -24)], 4), NAVY, { n: 'sphere', bias: d > 0 ? -0.05 : 0.03 });
        cv.crease(curve([U(d * 13.6, -26), U(d * 14.4, -14), U(d * 14.4 + w, -5)], 4), 0.5, -0.24, { parts: [id] }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([U(d * 3.6, -33), U(d * 5.4, -24), U(d * 7, -15), U(d * 8.6 + w * 0.6, -5.6)], 5), 1.05, gold); cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([U(d * 8.6 + w * 0.6, -6), U(d * 13 + w, -4.6), U(d * 20.4 + w, -5.8)], 4), 0.9, gold);
        for (const [x, y, r] of [[11.6, -20, 1.7], [16.6, -11, 1.4], [11.4, -10, 1.1]]) star(cv, U(d * x + w * 0.4, y), r, MOONM, { ol: 'none', q: 0.42, flat: true });
      }
      { const id = cv.part({ ol: 'line', cast: true }); cv.poly(shape([U(-6.6, -17), U(0, -16), U(6.6, -17), U(7.4, -12), U(0, -10.8), U(-7.4, -12)], 3), KRED, { n: 'sphere' }); cv.crease(curve([U(-6.6, -14.4), U(0, -13.2), U(6.6, -14.4)], 4), 0.36, -0.26, { parts: [id] }); for (const d of [-1, 1]) lock(cv, U(0, -12.6), U(d * 2.4, -9), U(d * 3.4 + w * 0.8, -3.6), 1.5, KRED, { ol: 'line', tip: 0.8 }); cv.part({ ol: 'line', cast: true }); cv.ell(...U(0, -13.8), 3, 3, MOONM); }
      // むねの ふわふわ
      for (const [x, y] of [[-3.4, -27], [3.4, -27], [0, -25]]) lock(cv, U(x * 0.8, y - 5), U(x, y - 1), U(x * 1.2, y + 3), 3, AGB, { ol: 'soft', tip: 0.3 });
    },
    sleeve: (cv, a, e, p, d) => { // ひろい そで: そで口は 下へ ひらく
      const id = cv.part({ ol: 'line', cast: true }), t = Math.atan2(p[1] - a[1], p[0] - a[0]), L = Math.hypot(p[0] - a[0], p[1] - a[1]), Z = at(a[0], a[1], t, 1), f = Math.cos(t) * d < 0 && Math.abs(Math.sin(t)) < 0.5 ? -1 : 1, k = d * f, C = [Z([L - 1.6, -4 * k]), Z([L - 0.4, 1 * k]), Z([L - 1.8, 5.4 * k])];
      cv.poly(crisp([[...Z([-1.6, -3.6 * k]), 1], Z([L * 0.5, -4.6 * k]), [...C[0], 1], C[1], [...C[2], 1], Z([L * 0.5, 5.6 * k]), [...Z([0, 4.2 * k]), 1]], 4), NAVY, { n: 'sphere' }); cv.crease(curve([Z([1, 0.6 * k]), Z([L * 0.5, 1.4 * k]), Z([L * 0.8, 3 * k])], 4), 0.45, -0.24, { parts: [id] });
      cv.part({ ol: 'soft', cast: false }); cv.stroke(curve(C, 4), 1.1, gold);
    },
  });
  // だんご（三方の 上）
  { const T = at(23.4, 0, 0, 0.78); cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-6.6, -6], [6.6, -6], [7.4, 0], [-7.4, 0]]), KH, { n: 'bevel', bw: 1 }); cv.part({ ol: 'none', cast: false }); cv.ell(...T([0, -2.8]), 1.7, 1.7, KW, { bias: -0.5 }); cv.part({ ol: 'line' }); cv.poly(T.all([[-10.4, -8.6], [10.4, -8.6], [8.4, -5.4], [-8.4, -5.4]]), KH, { n: 'bevel', bw: 0.8 }); for (const [x, y] of [[-6.2, -11.6], [0, -11.8], [6.2, -11.6], [-3.1, -16.4], [3.1, -16.4], [0, -21]]) { cv.part({ ol: 'line' }); cv.ell(...T([x, y]), 3.1, 3, MOCHI, { bulge: 0.9 }); } }
});
const jugoyaUnder = (g, S) => { const y = -62 - S.breath + S.down * 15; g.ell(1, y, 46, 46, '#fff0a0', 0.2 + S.wind * 0.08 + S.hit * 0.1, true); };
const jugoyaFx = (g, S) => {
  twinkle([[-44, -86, 3.2, 0.1, '#fff2b0'], [46, -40, 2.6, 0.45, '#ffffff'], [-46, -40, 2.4, 0.7, '#dfe8ff'], [30, -98, 2.4, 0.9, '#fff2b0']])(g, S);
  if (S.hit) { const P = []; for (let i = 0; i <= 14; i++) { const a = -0.7 - i / 14 * 2.5; P.push([4 + Math.cos(a) * 48, -36 + Math.sin(a) * 46]); } for (const [k, c, a, t] of [[0, '#fff2b0', 0.85, 3], [3, '#ffffff', 0.7, 2], [-3, '#ffd86c', 0.5, 2]]) g.line(P.slice(0, 13).map(([x, y]) => [x - k * 0.4, y + k]), c, a, t); g.star(-50, -30, 8, '#fff2b0'); for (let i = 0; i < 7; i++) g.star(-46 + i * 6, -14 - ((i * 23) % 30), 2, i % 2 ? '#ffffff' : '#ffe07a'); }
};

export const EVO1 = {
  hane_pururin: { size: [36, 34], u: 2, pad: [8, 5], kind: 'dash', paint: hanePaint, under: hoverShade(SKINS.sky, 1.06), over: haneFx },
  pururin_tenshi: { size: [48, 45], u: 1.8, pad: [7, 7], kind: 'cast', paint: scaled(0.9, tenshiPaint), under: scaledFx(0.9, tenshiUnder), over: scaledFx(0.9, tenshiFx) },
  tsukimi_usagi: { size: [38, 38], u: 2, pad: [6, 6], kind: 'swing', paint: tsukimiPaint, over: tsukimiFx },
  jugoya_usagi: { size: [51, 51], u: 2, pad: [7, 7], kind: 'swing', paint: jugoyaPaint, under: jugoyaUnder, over: jugoyaFx },
};
