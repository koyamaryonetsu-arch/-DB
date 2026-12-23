// こまかい 魔物 その3 の 2回目（1）: つむじ風・星・時の ゆうれい・ミノムシ・雲・こだま・砂・きのこ（どうぐは mon-fine-d3.js）
import { M6, tone, gem6, shape, at, curve, mirror, lock, ink, dot, starPts, arc, ouch, blush, mix } from './mon-fine-kit.js';
import { eyeOf } from './mon-fine-rig2.js';
import { gold, soft, crisp, pose, glow, smile, maw, eyes, star, twinkle, rise, fadeOut, petal, scaled, scaledFx } from './mon-fine-d3.js';

const silver = tone('silver'), wood = tone('wood');
// 黒い まるい 目（つやの ある 点の 目）。r … 大きさ、col … ふち・まんなか・下の ひかり
export function beads(cv, S, H, x, y, r, col = ['#1a1230', '#5a5490'], o = {}) {
  for (const d of [-1, 1]) {
    const p = H([d * x, y]), k = H.s;
    if (S.shut || o.nap) ink(cv, curve(H.all([[d * x - r * 0.95, y - 0.2], [d * x, y + r * 0.6], [d * x + r * 0.95, y - 0.2]]), 5), col[0], 4);
    else if (S.hurt) ouch(cv, p[0], p[1], r * 0.86 * k, d, col[0], 4);
    else { const h = r * (o.tall || 1.18) * k; dot(cv, p[0], p[1], r * k, h, col[0]); dot(cv, p[0], p[1] + h * 0.44, r * 0.66 * k, h * 0.4, col[1]); dot(cv, p[0] - r * 0.3 * k, p[1] - h * 0.36, r * 0.4 * k, r * 0.42 * k, '#ffffff'); dot(cv, p[0] + r * 0.34 * k, p[1] + h * 0.42, r * 0.2 * k, r * 0.2 * k, '#ffffff'); }
  }
}
// ───── つむじ風: かさなる 風の 輪の まんなかに 顔。塔のつむじ風は すずしげ、暴れつむじは あらあらしく 石や 葉を まきあげる
const whirl = (o) => (cv, S) => {
  const U = pose(S, { h: o.h, fly: 0.8, sq: 0.8, go: o.h * 0.12, fall: 0 }), t = S.t, w = (y) => Math.sin(t * 6.283 + y * 0.06) * (o.h * 0.02) * (-y / o.h + 0.2);
  const R = o.rings.map(([y, rx], i) => { const k = 1 + S.hit * 0.07 - S.wind * 0.16 + 0.035 * Math.sin(t * 6.283 + i * 1.3), c = U(w(y), y); return { i, c: [c[0], Math.min(c[1], -o.r * 1.2 - 1)], rx: rx * k, ry: rx * k * 0.13 + o.r * 0.9, d: i % 2 ? 1 : -1, tl: (i % 2 ? -0.05 : 0.05) + (o.wild ? 0.07 * Math.sin(i * 2.4) : 0) }; });
  // うすい 風の さら: はしが ひるがえって とがる。うえは くぼむ
  const disc = (g) => {
    const { rx, ry, d } = g, X = (x, y) => [g.c[0] + x * d, g.c[1] + y + x * d * g.tl], lash = 1 + 0.1 * Math.sin(t * 6.283 + g.i * 2);
    const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[...X(-rx * 1.02, -ry * 0.5), 1], X(-rx * 0.7, -ry * 0.86), X(-rx * 0.2, -ry * 1.04), X(rx * 0.4, -ry * 0.98), X(rx * 0.86, -ry * 0.7), [...X(rx * 1.1 * lash, -ry * 1.1), 1], X(rx * 0.98, -ry * 0.05), X(rx * 0.7, ry * 0.56), X(rx * 0.2, ry * 0.96), X(-rx * 0.3, ry * 0.9), X(-rx * 0.74, ry * 0.46)], 5), o.m, { n: 'sphere', cx: 0.7, cy: 0.9 });
    const q = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape([X(-rx * 0.86, -ry * 0.5), X(-rx * 0.3, -ry * 0.84), X(rx * 0.4, -ry * 0.8), X(rx * 0.84, -ry * 0.46), X(rx * 0.4, -ry * 0.18), X(-rx * 0.3, -ry * 0.16)], 4), o.m2, { n: [0.1, 0.3] });
    cv.part({ ol: 'none', clip: q, cast: false }); { const P = arc(0, 0, rx * 0.5, ry * 0.2, 200 + t * 120, 420 + t * 120, 12).map(([x, y]) => X(x + rx * 0.04, y - ry * 0.5)); cv.stroke(P, P.map((_, i) => 0.3 + 0.9 * Math.sin(Math.PI * i / 12)), o.m); }
    for (const [y, a, b, r] of [[0.1, -0.76, 0.86, 1], [0.46, -0.56, 0.5, 0.8], [0.3, 0.3, 0.92, 0.6]]) { const P = curve([X(rx * a, ry * (y - 0.12)), X(rx * (a + b) / 2, ry * (y + 0.2)), X(rx * b, ry * (y - 0.24))], 7), n = P.length - 1; cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P, P.map((_, i) => 0.2 + r * Math.sin(Math.PI * i / n)), o.m3); }
  };
  for (const g of R.slice().reverse()) disc(g);
  // 顔の 風の たま（かみは ふきあがる）
  const H = at(...U(w(-o.fy), -o.fy), S.hurt * 0.14 + S.sway * 0.04 - S.hit * 0.08, o.fr / 12);
  for (const [x, tx, ty, r] of o.hair) lock(cv, H([x, -8]), H([x * 1.5, -15]), H([tx + S.sway * 1.6, ty - S.ear * 1.2]), r, o.m3, { ol: 'line', tip: 0.14, root: false });
  const h = cv.part({ ol: 'line', cast: true }), hc = H([-1.6, -1.6]); cv.poly(shape(H.all(mirror([[0, -12], [8, -10], [12.4, -2], [11.4, 6], [6, 11], [0, 12.4]])), 4), o.m3, { n: 'sphere', sph: [hc[0], hc[1], 15 * H.s, 15 * H.s] });
  glow(cv, h)(H([-4.6, -6.6]), 3.6 * H.s, 2.2 * H.s, '#ffffff', 0.8, -0.5); o.face(cv, S, H, h);
  if (o.deb) for (const [a, y, r, k] of o.deb) { const q = (t + a) * 6.283, p = U(Math.cos(q) * r, y + Math.sin(q) * r * 0.16); if (Math.sin(q) > -0.55) o.bit(cv, p, k, q); }
};
const TW = soft(['#1c6a58', '#2c8c72', '#46b08e', '#74d4b0', '#b4f4d6', '#ffffff'], '#0e4438'), TW2 = soft(['#145044', '#1e6c5a', '#308a72', '#4ca88c', '#80d0b4', '#d8fff0'], '#0a3830'), TW3 = soft(['#5cbc9c', '#80d8b8', '#a8f0d2', '#cafce4', '#ecfff6', '#ffffff'], '#1e7460');
const towerWind = whirl({
  h: 72, r: 4, fy: 45, fr: 11.4, m: TW, m2: TW2, m3: TW3, rings: [[-65, 36], [-52.6, 31], [-40, 25], [-27.4, 19], [-15.6, 13], [-6, 8.4]], hair: [[-6, -20, -23, 3], [6, 21, -22, 3], [0, 1.6, -26, 3.4]],
  face(cv, S, H) { eyes(cv, S, H, 5, 0, 5.8, 7.4, { iris: ['#0e5a4a', '#2ca080', '#b0ffe0'], lid: 0.12, rim: '#0c3c34', tilt: 0.06 }); for (const d of [-1, 1]) blush(cv, ...H([d * 8.6, 4.6]), 2, 1.3, '#ff9ab0', 0.55); if (S.open > 0.25) maw(cv, H, 0, 5, 2.4, 3.6); else { cv.part({ ol: 'none', cast: false }); cv.ell(...H([0, 6.6]), 1.5, 1.3, M6(['#0c3c34', '#145044', '#1e6c5a', '#308a72', '#4ca88c', '#80d0b4'])); } },
});
const OW = soft(['#4c5c38', '#667a4c', '#869a68', '#a8ba8c', '#d0dcba', '#ffffff'], '#2c3820'), OW2 = soft(['#36442a', '#48583a', '#5e7048', '#788c60', '#a0b288', '#e0e8cc'], '#1e2818'), OW3 = soft(['#8c9c78', '#a8b694', '#c4d0b0', '#dce4cc', '#f4f8ea', '#ffffff'], '#485838'), STONE = M6(['#4a463e', '#686256', '#888070', '#a89f8c', '#c8c0ae', '#f0ead8'], '#2c2822'), DLEAF = M6(['#5c4420', '#80602c', '#a8843e', '#ccaa58', '#e8cc84', '#fff0c0'], '#382810');
const wildWhirl = whirl({
  h: 108, r: 5.8, fy: 66, fr: 16.4, wild: true, m: OW, m2: OW2, m3: OW3, rings: [[-98, 54], [-80, 47], [-61, 38], [-42, 29], [-25, 20], [-10, 13.6]], hair: [[-7, -22, -19, 3.2], [7, 23, -20, 3.2], [-3, -8, -26, 3.4], [3, 9, -27, 3.2]],
  face(cv, S, H, h) { cv.crease(curve(H.all([[-10, 5], [-6, 9], [0, 10.6]]), 4), 0.6, -0.2, { parts: [h] }); eyes(cv, S, H, 5.2, -0.4, 6.6, 6.6, { iris: ['#3a4a1c', '#7c942c', '#e4f49c'], lid: 0.26, tilt: 0.3, rim: '#1e2818' }); for (const d of [-1, 1]) { cv.part({ ol: 'none', cast: false }); cv.poly(crisp(H.all([[d * 1.4, -2.6], [d * 5, -5.6], [d * 11.4, -8.4, 1], [d * 9, -4.6], [d * 5, -3.6]]), 3), OW2, { n: 'sphere' }); } maw(cv, H, 0, 4.4, 4.4, 3.4 + S.open * 3, { fang: 2 }); },
  deb: [[0, -86, 46, 0], [0.3, -58, 38, 1], [0.55, -92, 50, 1], [0.7, -34, 32, 0], [0.12, -30, 30, 1], [0.85, -70, 42, 0]],
  bit(cv, p, k, a) { const T = at(p[0], p[1], a); if (k) { const id = cv.part({ ol: 'line', cast: false }); cv.poly(crisp(T.all([[-5, 0, 1], [-1.6, -2.6], [2, -2], [5, 0, 1], [1.4, 2.4], [-2, 2]]), 3), DLEAF, { n: 'sphere' }); cv.crease(T.all([[-4, 0], [4, 0]]), 0.4, -0.34, { parts: [id] }); } else { cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-3.4, -1], [-1, -3.4], [2.6, -2.6], [3.6, 1], [0.6, 3.4], [-2.6, 2.4]]), STONE, { n: 'bevel', bw: 1.6 }); } },
});
const blade = (list, c) => (g, S) => { for (const [x, y, r, p] of list) { const q = Math.sin(((S.t + p) % 1) * 3.14); g.line(curve([[x - r, y + r * 0.6], [x, y - r * 0.5], [x + r, y + r * 0.6]], 6), c, 0.9 * q, 3); } if (S.hit) for (let i = 0; i < 3; i++) { const X = -30 - i * 5, Y = -58 + i * 17; g.line(curve([[X + 8, Y - 9], [X - 5, Y], [X + 8, Y + 9]], 8), '#ffffff', 0.9, 4); g.line(curve([[X + 11, Y - 8], [X, Y], [X + 11, Y + 8]], 8), c, 0.7, 3); } };

// ───────────── 星の 魔物 ─────────────
// まるい かどの 星（T の まんなかに、半径 R）
export function starBody(cv, T, R, m, { q = 0.56, puff = 0, facet = true } = {}) {
  const P = []; for (let i = 0; i < 5; i++) { const a = -1.5708 + i * 1.2566, b = a + 0.6283, r = R * (1 + puff); P.push([Math.cos(a - 0.085) * r * 0.95, Math.sin(a - 0.085) * r * 0.95], [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + 0.085) * r * 0.95, Math.sin(a + 0.085) * r * 0.95], [Math.cos(b) * R * q, Math.sin(b) * R * q]); }
  const id = cv.part({ ol: 'line', cast: true }), c = T([-R * 0.06, -R * 0.06]); cv.poly(shape(T.all(P), 4), m, { n: 'sphere', sph: [c[0], c[1], R * 1.02 * T.s, R * 1.02 * T.s] });
  if (facet) for (let i = 0; i < 5; i++) { const a = -1.5708 + i * 1.2566, l = [[Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5], [Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9]]; cv.crease(T.all(l), 0.7, 0.16, { parts: [id] }); cv.crease(T.all(l.map(([x, y]) => [x - Math.sin(a) * 1.4, y + Math.cos(a) * 1.4])), 0.7, -0.14, { parts: [id] }); }
  return id;
}
const YS = soft(['#a4701c', '#cc9428', '#ecb83c', '#ffdc5c', '#fff09c', '#fffff0'], '#6a4410'), YSP = soft(['#c49a44', '#dfb85c', '#f4d47c', '#fff0a4', '#fffacc', '#ffffff'], '#7c5a20'), YSK = soft(['#a86410', '#d08a18', '#f0ae24', '#ffd038', '#ffe87c', '#fffbe0'], '#6c3c0a');
// ───── ほしつなぎ: 光の 糸と 金の 針で 星を つなぐ、まじめな 小さな 星
const THR = M6(['#6c94b8', '#94bcd8', '#bce0f4', '#dcf4ff', '#ffffff', '#ffffff'], '#3c6488');
function starLinker(cv, S) {
  const U = pose(S, { h: 88, fly: 1.3, go: 8, fall: 0 }), f = S.sway, g = S.sway2, T = at(...U(-4, -45), f * 0.04 + S.wind * 0.12 - S.hit * 0.12 + S.hurt * 0.14 + S.down * 0.2, 1);
  // 糸: 針 → ぐるりと まわって 小さな 星へ
  const n0 = U(28 + S.raise * 6, -31 - S.raise * 26 + g), P = curve([[n0[0] + 5, n0[1] + 6], U(38 + g, -24), U(37 + f, -11), U(25 + g, -6), U(10 + f, -7)], 7), n = P.length - 1;
  cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.7 - (i / n) * 0.5), THR); for (const [i, r, a] of [[Math.round(n * 0.42), 4, 0.2], [n, 5, -0.2]]) star(cv, P[i], r, YSP, { rot: a + f * 0.1, q: 0.5 });
  const id = starBody(cv, T, 37, YS, { puff: S.breath * 0.012 }), G = glow(cv, id); G(T([-9, -13]), 6.6, 3.6, '#ffffff', 0.8, -0.5); G(T([2, 17]), 13, 5, '#fff6b8', 0.4);
  eyes(cv, S, T, 7.4, -1, 7.4, 9, { iris: ['#8a5a10', '#d8981c', '#ffe890'], lid: 0.08, rim: '#5a3408' }); for (const d of [-1, 1]) { ink(cv, curve(T.all([[d * 4.6, -7.6], [d * 8, -8.6], [d * 11, -7.4]]), 4), '#b07a18', 3); blush(cv, ...T([d * 14.6, 6.6]), 3.6, 2.2, '#ff7a9a', 0.7); }
  if (S.open > 0.25) maw(cv, T, 0, 7, 3.6, 4.6); else smile(cv, T([0, 8]), 3.2, '#8a5210', 4);
  // 金の 針
  { const a = -0.62 + S.raise * 1, N = at(n0[0], n0[1], a), q = cv.part({ ol: 'line', cast: true }); cv.poly(crisp(N.all([[0, -20, 1], [1.7, -10], [2.4, 0], [2.4, 7], [0, 10], [-2.4, 7], [-2.4, 0], [-1.7, -10]]), 3), gold, { n: 'row', cx: 0.9 }); void q; cv.part({ ol: 'soft', cast: false }); cv.ell(...N([0, 5]), 0.9, 2.6, M6(['#4a2a0a', '#5e3810', '#744818', '#8c5c24', '#a87838', '#c89c58']), { rot: a }); }
}
const linkFx = (g, S) => { twinkle([[-32, -78, 3, 0], [34, -76, 3.6, 0.4], [-38, -20, 2.4, 0.7]], '#fff6c0')(g, S); if (S.raise > 0.4) { const P = [[-34, -80], [-12, -90], [14, -84], [36, -70], [40, -46]]; g.line(P, '#dcf4ff', 0.9 * S.raise, 2); for (const [x, y] of P) g.star(x, y, 4 * S.raise, '#fff2a0'); } };
// ───── きらぼし: 流れ星の かけらの 元気な 星。にじいろの しっぽを ひいて ななめに とぶ
function kiraStar(cv, S) {
  const U = pose(S, { h: 60, fly: 1.2, go: 8, fall: -5 }), f = S.sway, g = S.sway2, T = at(...U(5, -32), 0.06 + f * 0.05 - S.hit * 0.3 + S.wind * 0.2 + S.hurt * 0.16 + S.down * 0.24, 1);
  // にじの しっぽ（3すじ）
  for (const [k, c, w] of [[-1, M6(['#c85c8c', '#e480ac', '#fca8cc', '#ffcce0', '#ffeaf2', '#ffffff'], '#7c2c54'), 5.4], [1, M6(['#4c94c8', '#6cb4e4', '#98d4f8', '#c4ecff', '#e8faff', '#ffffff'], '#245c88'), 5.4], [0, M6(['#d8a03c', '#f0c054', '#ffdc7c', '#fff0ac', '#fffbdc', '#ffffff'], '#7c5418'), 5]]) { const a = T([-10 + k * 3.4, 12 + k * 4.6]), e = U(-37 + k * 2 + g * 0.6, -3.4 + k * 1.4 - S.ear * 0.6), P = curve([a, [mix(a[0], e[0], 0.5) - 2 + k * 2 + f, mix(a[1], e[1], 0.5) + 2 + k * 3], [e[0], Math.min(e[1], -2)]], 6), n = P.length - 1, id = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => w * (1 - i / n) ** 0.8 + 0.5), c); cv.crease(P.slice(1, -1).map(([x, y]) => [x - 0.6, y - 1]), 0.5, 0.2, { parts: [id] }); }
  const id = starBody(cv, T, 30.6, YSK, { puff: S.breath * 0.014, q: 0.54 }), G = glow(cv, id); G(T([-6, -13]), 5.6, 3, '#ffffff', 0.85, -0.5); G(T([1, 14]), 10, 4, '#fff29c', 0.45);
  eyes(cv, S, T, 6.4, -2, 8, 10, { iris: ['#2c5a9c', '#4c9ce4', '#c0f0ff'], lid: 0.02, rim: '#5a3006', pr: 0.46 }); for (const d of [-1, 1]) blush(cv, ...T([d * 12.4, 5]), 3, 2, '#ff6a7a', 0.75); if (S.hurt) smile(cv, T([0, 7]), 2.4, '#7a4008', 4, -1); else maw(cv, T, 0, 4.4, 3.8, 3.8 + S.open * 2.4);
}
const kiraFx = (g, S) => { twinkle([[27, -54, 4.4, 0], [-31, -46, 3.4, 0.4, '#fff2a0'], [32, -14, 2.4, 0.7], [-20, -58, 2, 0.2]])(g, S); for (let i = 0; i < 5; i++) { const q = (S.t + i / 5) % 1; g.star(-14 - q * 26, -16 + q * 14 + (i % 2 ? 5 : -5), 2.4 * (1 - q) + 0.3, ['#ffc4e0', '#c4ecff', '#fff2a0'][i % 3]); } if (S.hit) for (let i = 0; i < 8; i++) g.star(-24 - (i % 3) * 7, -50 + i * 5, 3, i % 2 ? '#ffffff' : '#fff2a0'); };
// ───── ほしのかけら: まいおちる ほうき星の かけら。うすい 金の 星に、水いろの 光の すじが 3本
function starShard(cv, S) {
  const U = pose(S, { h: 72, fly: 1, go: 8, fall: 2 }), f = S.sway, g = S.sway2, T = at(...U(0, -43), f * 0.05 + S.wind * 0.1 - S.hit * 0.14 + S.hurt * 0.14, 1), s = S.t;
  const BM = [M6(['#4c94cc', '#6cb4e8', '#90d0fc', '#b4e4ff', '#dcf6ff', '#ffffff'], '#28608c'), M6(['#5ca4d8', '#7cc0f0', '#a0d8ff', '#c4ecff', '#e8faff', '#ffffff'], '#28608c'), M6(['#8cb8cc', '#acd4e4', '#ccecf6', '#e6faff', '#ffffff', '#ffffff'], '#4c7890')];
  [[-8, -25], [8, 26], [0, 0]].forEach(([x, e], i) => { const a = T([x, 12]), b = [e + U(0, -10)[0] + (i === 2 ? g : f) * 1.4 + S.hit * 3, -3], w0 = 3.6, w1 = 7.6, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, X = (u, k) => { const w = mix(w0, w1, u) * k; return [mix(a[0], b[0], u) + nx * w, mix(a[1], b[1], u) + ny * w]; }, y = (p) => [p[0], Math.min(p[1], -1), p[2]]; const id = cv.part({ ol: 'line' }); cv.poly(crisp([X(0, -1), X(0.5, -1), [...X(0.94, -1), 1], X(0.84, -0.5), [...X(1.06, 0), 1], X(0.84, 0.5), [...X(0.94, 1), 1], X(0.5, 1), X(0, 1)].map(y), 3), BM[i], { n: 'sphere', cx: 0.7 }); for (const k of [-0.4, 0.3]) cv.crease([X(0.1, k), X(0.76, k)], 0.6, k < 0 ? 0.2 : -0.16, { parts: [id] }); const q = (s + i * 0.33) % 1; star(cv, X(0.35 + q * 0.4, 0), 2.6 * Math.sin(q * 3.14) + 0.6, M6(['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff']), { ol: 'none', flat: true, clip: id, q: 0.36 }); });
  const id = starBody(cv, T, 28, YSP, { puff: S.breath * 0.014, q: 0.58, facet: false }), G = glow(cv, id);
  // かけらの 面（すいしょうの ように）
  for (const [a, b, d] of [[[0, -28], [-3, -9], 0.2], [[-3, -9], [-15, -6], -0.12], [[27, -9], [12, -5], -0.18], [[-16, 22], [-9, 9], 0.18], [[16, 22], [9, 8], -0.2], [[12, -5], [3, -12], 0.14], [[-9, 9], [0, 14], -0.14], [[9, 8], [0, 14], 0.12]]) cv.crease(T.all([a, b]), 0.7, d, { parts: [id] }); G(T([-6, -12]), 4.6, 2.6, '#ffffff', 0.95, -0.4); G(T([14, -8]), 4, 1.4, '#ffffff', 0.6, -0.2);
  beads(cv, S, T, 6.4, -1, 2.9, ['#3a2410', '#a8742c']); for (const d of [-1, 1]) blush(cv, ...T([d * 11, 5]), 2.8, 1.7, '#ff8ab0', 0.8); if (S.open > 0.25) maw(cv, T, 0, 4.4, 2.6, 3.8); else smile(cv, T([0, 5]), 2, '#6a4210', 3);
}
const shardFx = (g, S) => { twinkle([[28, -66, 3, 0], [-29, -60, 2.4, 0.5]], '#fffbd0')(g, S); for (let i = 0; i < 7; i++) { const q = (S.t + i * 0.29) % 1, x = -29 + i * 9.7; g.star(x, -30 + q * 28, 1.6 * Math.sin(q * 3.14) + 0.2, i % 2 ? '#c4ecff' : '#fff2a8'); } if (S.raise > 0.4) for (let i = 0; i < 9; i++) g.line([[-30 + i * 7.5, -70 + (i % 3) * 12], [-33 + i * 7.5, -60 + (i % 3) * 12]], i % 2 ? '#dcf6ff' : '#fff2a8', 0.9 * S.raise, 3); };

// ───── まきもどしのゆうれい: おなかの 時計を だいた ゆうれい。よこで 金の 矢が ぎゃくに まわる
const RG = soft(['#6074a8', '#8092c4', '#a4b6de', '#c8d6f2', '#ecf2ff', '#ffffff'], '#38487c'), CLF = M6(['#b0a078', '#d0c298', '#ece2bc', '#fbf6dc', '#ffffff', '#ffffff'], '#5c4c2c', [-0.6, -0.34, 0, 0.5, 0.9]), IND = M6(['#1c1a50', '#28286c', '#383a88', '#4c50a4', '#6c72c4', '#a4acec'], '#141238');
function rewindGhost(cv, S) {
  const U = pose(S, { h: 108, fly: 1.3, go: 9, fall: 2 }), f = S.sway, g = S.sway2, V = (l) => l.map(([x, y, c]) => { const p = U(x - 9, y), k = Math.max(0, (y + 50) / 50) ** 1.3; return [p[0] + g * 5 * k, Math.min(-0.8, p[1]), c]; });
  const id = cv.part({ ol: 'line' }), c = U(-11, -72), G = glow(cv, id); cv.poly(crisp(V([[0, -107], [11, -105], [20, -97], [24.6, -84], [24.4, -66], [23, -48], [20, -34], [14, -22], [6, -11], [1, -1, 1], [-1, -12], [-3, -19], [-8, -12], [-11, -7, 1], [-14, -20], [-19, -36], [-23, -50], [-24.4, -66], [-24.6, -84], [-20, -97], [-11, -105]]), 5), RG, { n: 'sphere', sph: [c[0], c[1], 29, 46] });
  for (const [a, y0, y1] of [[-12, -34, -20], [0, -30, -12], [11, -34, -20]]) cv.crease(curve(V([[a, y0], [a * 0.8, (y0 + y1) / 2], [a * 0.5, y1]]), 5), 0.8, -0.16, { parts: [id] }); G(U(-19, -96), 6.4, 4, '#ffffff', 0.9, -0.5); G(U(-29.6, -74), 1.8, 8, '#ffffff', 0.7, 0.04); G(U(12, -70), 1.8, 14, '#eef4ff', 0.6);
  const H = at(...U(-9, -81), f * 0.03 + S.hurt * 0.12, 1); if (S.shut || S.hurt) beads(cv, S, H, 9, 0, 4, ['#28286c', '#6c72c4']); else for (const d of [-1, 1]) { const p = H([d * 9, 0]); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 4.6, 7.4, IND, { n: [0.2, 0.1] }); dot(cv, p[0], p[1] + 3, 2.8, 2.6, '#6c72c4'); dot(cv, p[0] - 1.4, p[1] - 3, 1.5, 1.8, '#ffffff'); dot(cv, p[0] + 1.4, p[1] + 3.6, 0.8, 0.8, '#e4ecff'); }
  for (const d of [-1, 1]) blush(cv, ...H([d * 15.6, 7]), 3, 1.8, '#d8a0f0', 0.6); { const o = S.open * 1.8; cv.part({ ol: 'line', cast: false }); cv.ell(...H([0, 12 + o * 0.5]), 3.8, 3.2 + o, IND, { n: [0.1, 0.3] }); }
  // おなかの 時計（ぎゃくまわり）と だく 手
  const p = U(-9 + f * 0.4, -45), q = cv.part({ ol: 'line', cast: true }); cv.ell(p[0], p[1], 15, 15, gold); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; cv.crease([[p[0] + Math.cos(a) * 13, p[1] + Math.sin(a) * 13], [p[0] + Math.cos(a) * 15, p[1] + Math.sin(a) * 15]], 0.36, -0.24, { parts: [q] }); } const fc = cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 11.8, 11.8, CLF); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; dot(cv, p[0] + Math.cos(a) * 9.6, p[1] + Math.sin(a) * 9.6, i % 3 ? 0.55 : 1, i % 3 ? 0.55 : 1, '#28286c'); }
  const sp = -(S.idle ? S.t : S.raise * 0.7 + S.wind * 0.2) * 6.283; for (const [a, L, w] of [[-1.5 + sp / 12, 6, 1.3], [0.36 + sp, 8.8, 1]]) { const T = at(p[0], p[1], a); cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-w * 0.6, 1.6], [-w, -L * 0.6], [0, -L], [w, -L * 0.6], [w * 0.6, 1.6]]), IND, { n: [-0.2, -0.2] }); } dot(cv, p[0], p[1], 1.4, 1.4, '#e8b040'); cv.glaze(p[0] - 5, p[1] - 5.6, 4, 1.8, '#ffffff', 0.8, { parts: [fc], rot: -0.7 });
  for (const d of [-1, 1]) { const s = U(-9 + d * 22, -60), h = [p[0] + d * 13, p[1] + 3 - S.raise * 3]; cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[s[0] - d * 2, s[1] - 5], [s[0] + d * 3, s[1] + 3], [s[0] + d * 1, h[1] + 4], [h[0] + d * 3, h[1] + 6], [h[0] - d * 2.6, h[1] + 3], [h[0] - d * 2, h[1] - 3], [s[0] - d * 4, s[1] + 5]], 4), RG, { n: 'sphere' }); for (const k of [-1, 1]) cv.crease([[h[0] - d * 2, h[1] + k * 1.2], [h[0] + d * 1.4, h[1] + k * 1.4]], 0.4, -0.3, { parts: [cv.cur] }); }
  // 金の まきもどしの 矢
  { const o = U(29, -76 - S.breath), a0 = -60 - (S.idle ? S.t : S.raise) * 360, R = 9.4, P = arc(o[0], o[1], R, R, a0, a0 - 250, 16), n = P.length - 1, e = P[n], a = (a0 - 250) / 57.3 - 1.571, T = at(e[0], e[1], a); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.4 + (i / n) * 0.8), gold); cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[7, 0], [-1.4, -5.4], [0.4, 0], [-1.4, 5.4]]), gold, { n: 'bevel', bw: 1.6 }); }
}
const rewindFx = (g, S) => { fadeOut(g, -34, -1, 0.42); if (S.raise > 0.3) for (const r of [26, 34, 42]) g.line(arc(-9, -45, r, r, 40 - S.f * 50, -200 - S.f * 50, 30), '#ffe69a', 0.55 * S.raise, 3); twinkle([[-40, -98, 2.6, 0], [18, -100, 2.2, 0.5, '#ffe69a'], [24, -26, 2.2, 0.75, '#ffe69a']])(g, S); };

// ───── はっぱミノムシ: 大きな 葉を まいて 根から ぶらさがる。ちいさな 顔だけ のぞく。ゆらゆら ゆれて ぶつかる
const BG = M6(['#1c5024', '#2c7030', '#42923e', '#5cae50', '#8cd078', '#e0fcc0'], '#123418'), BG2 = M6(['#2c6c2c', '#40903a', '#5cb04c', '#80cc66', '#b0e890', '#f4ffdc'], '#1a4420'), BGD = M6(['#5c5424', '#7c7234', '#a09448', '#c0b464', '#dcd48c', '#fbf6c8'], '#383214'), BSK = M6(['#c08468', '#e0ac88', '#f8d4ac', '#ffe6c8', '#fff6e6', '#ffffff'], '#6c4030', [-0.6, -0.3, 0, 0.5, 0.9]);
function leafBag(cv, S) {
  const f = S.sway, sw = f * 0.05 + S.wind * 0.2 - S.hit * 0.3 + S.hurt * 0.18, T0 = at(0, -99, sw, 1), dn = S.down, T = (x, y) => { const p = T0([x, y + 99]); return [p[0], p[1] + dn * 2 * (y > -90 ? 1 : 0)]; }, A = (l) => l.map(([x, y, k]) => [...T(x, y), k]);
  // えだ（根）
  { const id = cv.part({ ol: 'line' }); cv.poly(shape([[-44, -102.6], [-30, -104.6], [-8, -103.4], [12, -105], [32, -103.4], [44, -101], [43, -95], [28, -96.4], [8, -95], [-12, -96.6], [-30, -95.4], [-44, -96.4]], 4), wood, { n: 'sphere', cx: 0.4, cy: 0.9 }); for (const [a, b, y] of [[-38, -14, -100], [-6, 20, -101], [16, 38, -98.6]]) cv.crease(curve([[a, y], [(a + b) / 2, y - 1], [b, y]], 4), 0.5, -0.3, { parts: [id] }); for (const [x, L, d] of [[-34, 9, -1], [30, 11, 1]]) { cv.part({ ol: 'line', root: true }); cv.stroke(curve([[x, -96], [x + d * 1.6, -96 + L * 0.5], [x + d * 0.6 + f * 0.4, -96 + L]], 4), [2, 1.8, 1.6, 1.4, 1.2, 1, 0.8, 0.7, 0.6], wood); } petal(cv, at(-26, -103, -0.5 + f * 0.03), 3.6, 0.1 + 0, BG); }
  { const P = curve([[0, -97], T(1.6, -92), T(-0.6, -86)], 5); cv.part({ ol: 'line' }); cv.stroke(P, 2.2, wood); cv.part({ ol: 'line' }); cv.stroke(arc(0, -98, 3.4, 5, 20, 160, 6), 1.4, wood); }
  // うしろの 葉さき
  for (const [x, y, a, L, w] of [[-17, -58, -0.62, 24, 7], [17, -56, 0.6, 24, 7], [0, -70, 0.02, 20, 9]]) petal(cv, at(...T(x, y), a + sw + S.sway2 * 0.03), w, L, BG, { sharp: true });
  // みの: まいた 葉を 下から かさねる
  const leaf = (pts, m, vein) => { const id = cv.part({ ol: 'line', cast: true }), c = T(-4, -46); cv.poly(crisp(A(pts), 5), m, { n: 'sphere', sph: [c[0], c[1], 29, 46] }); for (const v of vein) { cv.crease(curve(A(v), 5), 0.6, -0.22, { parts: [id] }); cv.crease(curve(A(v.map(([x, y]) => [x + 0.4, y + 1.5])), 5), 0.5, 0.18, { parts: [id] }); } return id; };
  leaf([[-19, -40], [19, -40], [21, -26], [14, -12], [2 + f, -3, 1], [-12, -11], [-20, -24]], BG, [[[-14, -34], [0, -18], [3, -6]], [[14, -34], [6, -20], [3, -6]], [[-18, -26], [-8, -18], [0, -12]], [[18, -26], [10, -18], [4, -12]]]);
  leaf([[-22, -62], [18, -64], [24.6, -52], [24, -38], [14, -26], [0, -22], [-14, -26], [-25.6 - f * 0.4, -37, 1], [-25, -50]], BG2, [[[20, -56], [0, -42], [-24, -38]], [[22, -46], [6, -36], [-10, -34]], [[8, -62], [-6, -50], [-20, -44]]]);
  const id = leaf([[-15, -82], [0, -85], [15, -81], [22.4, -70], [25, -56], [26 + f * 0.4, -44, 1], [12, -46], [-4, -51], [-18, -58], [-23.6, -66], [-21, -76]], BG, [[[-18, -72], [2, -60], [25, -46]], [[-10, -80], [8, -68], [22, -56]], [[-20, -64], [-4, -56], [12, -50]]]);
  glow(cv, id)(T(-13, -72), 4, 6, '#e0fcc0', 0.45, 0.5); { const p = T(17, -34); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 3, 2.2, BGD); cv.part({ ol: 'soft', cast: false }); cv.ell(...T(-15, -20), 2, 1.6, BGD); }
  // 糸と ボタンの どんぐり
  for (const [x, y] of [[4, -54], [2, -36]]) star(cv, T(x, y), 3, gold, { q: 0.52 });
  // 顔
  const H = at(...T(-1, -78), sw * 0.6 + S.hurt * 0.1, 1); cv.part({ ol: 'line', cast: true }); { const P = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, r = i % 2 ? 13.4 : 11.6; P.push(H([Math.cos(a) * r, Math.sin(a) * r * 0.96])); } cv.poly(shape(P, 2), BG2, { n: 'sphere' }); }
  cv.part({ ol: 'line', cast: false }); cv.ell(...H([0, 0]), 10, 9.6, BSK); beads(cv, S, H, 4.2, -0.4, 2.1, ['#2a1810', '#8a5a34']); for (const d of [-1, 1]) blush(cv, ...H([d * 6.6, 3.8]), 2, 1.3, '#ff6a8a', 0.8); if (S.open > 0.25) maw(cv, H, 0, 3, 1.9, 3); else smile(cv, H([0, 3.6]), 1.5, '#8a4a34', 3);
}
const bagFx = (g, S) => { for (const [x, y, p] of [[-34, -60, 0], [32, -70, 0.5]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6.28) * 5, y + q * 50, 2, 1.3, '#8cd078', 0.95 * Math.sin(q * 3.14)); } if (S.hit) for (const r of [32, 38]) g.line(arc(0, -99, r + 40, r + 40, 100, 124, 8), '#f0ffd8', 0.7, 3); };

// ───── わすれぐも: ぼんやり ねむたい 白い 雲。よこに「はてな」が うかび、しずくが ぽつり
const FC = soft(['#8490b8', '#a4aed0', '#c4cce6', '#dfe4f6', '#f8faff', '#ffffff'], '#4c5880'), FQ = M6(['#5c6488', '#7c84a8', '#a0a8c8', '#c4cae2', '#e8ecfa', '#ffffff'], '#343a58');
function forgetCloud(cv, S) {
  const U = pose(S, { h: 80, fly: 1.2, go: 8, fall: 6 }), f = S.sway, g = S.sway2, b = S.breath * 0.5;
  for (const [x, y, k] of [[-25, -10, 0], [-2, -5, 0.35], [21, -10.6, 0.7]]) { const q = S.idle ? (S.t + k) % 1 : 0.4, p = U(x, y + q * 5 - 2), T = at(p[0], Math.min(p[1], -5), 0, 1 - q * 0.24); cv.part({ ol: 'line', cast: false }); cv.poly(crisp(T.all([[0, 4], [-3.2, 1.6], [-2.6, -2], [0, -6.4, 1], [2.6, -2], [3.2, 1.6]]), 4), M6(['#4c70b8', '#6c90d8', '#94b4f0', '#bcd4fc', '#e8f4ff', '#ffffff'], '#2c4680'), { n: 'sphere' }); }
  const l = [[-32, -34, 13], [32, -35, 13.4], [-20, -44, 13], [21, -44, 13], [0, -50, 18], [-15, -29, 12], [15, -29, 12], [0, -28, 13], [0, -40, 20]].map(([x, y, r], i) => [...U(x, y), r + b * (i % 2 ? 1 : -1)]), id = cv.part({ ol: 'line', cast: true }), ids = [id]; for (const [x, y, r] of l) cv.ell(x, y, r, r * 0.92, FC); const c = U(-3, -42); ids.push(cv.part({ ol: 'none', clip: id, cast: false })); cv.ell(c[0], c[1], 54, 32, FC);
  const G = glow(cv, ids); for (const [i, a0, a1] of [[4, 175, 250], [4, -60, 10], [2, 110, 250], [3, -60, 90], [0, 20, 120], [1, 60, 180]]) { const [x, y, r] = l[i]; cv.crease(arc(x, y, r * 0.92, r * 0.84, a0, a1, 10), 0.9, -0.13, { parts: ids }); } G(U(-9, -58), 9, 4.4, '#ffffff', 0.9, -0.2); G(U(-31, -40), 4, 2.6, '#ffffff', 0.8, -0.5); G(U(0, -21), 26, 4, '#b8c4ea', 0.5);
  // うずまき（ぼんやり）
  { const Q = [], p = U(27, -34); for (let i = 0; i <= 18; i++) { const a = i / 18 * 8, r = 6 * (1 - i / 20); Q.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]); } cv.crease(Q, 0.5, -0.14, { parts: ids }); }
  const H = at(...U(0, -39), f * 0.03 + S.hurt * 0.12, 1);
  if (S.hurt || S.shut) beads(cv, S, H, 11, -1, 4.6, ['#3a3e60', '#8890b8']); else if (S.wind || S.hit) eyes(cv, S, H, 11, -1, 8, 8, { iris: ['#3a4478', '#7080c0', '#d0dcff'], lid: 0.36, tilt: -0.12, rim: '#343a58' }); else for (const d of [-1, 1]) { const p = H([d * 11, -1]); eyeOf(cv, S, p, 9.4, 7, d, { iris: ['#3a4478', '#7080c0', '#d0dcff'], lid: 0.62, tilt: -0.1, rim: '#343a58', look: [d * 0.3, 0.4] }); }
  for (const d of [-1, 1]) { ink(cv, curve(H.all([[d * 6, -8.4], [d * 11, -9.4], [d * 16, -7.4]]), 4), '#8490b8', 3); blush(cv, ...H([d * 17, 5.6]), 4.4, 2.2, '#ff9ab8', 0.65); } if (S.open > 0.25) maw(cv, H, 0, 5.4, 3.4, 5); else { cv.part({ ol: 'line', cast: false }); cv.ell(...H([0, 8]), 2.6, 2, M6(['#343a58', '#484e70', '#5c6488', '#7c84a8', '#a0a8c8', '#c4cae2']), { n: [0, 0.3] }); }
  // はてな
  { const T = at(...U(40 + f * 0.6, -63 - g * 1.2), 0.16 + f * 0.07 + S.raise * 0.3, 1 + S.raise * 0.24), P = curve(T.all([[-6, -4], [-4.6, -9.4], [1, -11], [6, -7.4], [4.4, -2], [0.4, 1], [0, 4.4]]), 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 2.5 - (i / n) * 0.7), FQ); cv.part({ ol: 'line' }); cv.ell(...T([-0.2, 9.4]), 2.3 * T.s, 2.2 * T.s, FQ); }
}
const forgetFx = (g, S) => { for (const [x, y, p] of [[-44, -58, 0], [-30, -68, 0.5]]) { const q = (S.t + p) % 1; g.ell(x, y - q * 5, 1.6 + q * 2, 1.6 + q * 2, '#e8ecfa', 0.5 * (1 - q), true); } if (S.raise > 0.4) for (let i = 0; i < 6; i++) { const Q = []; for (let k = 0; k <= 12; k++) { const a = k / 12 * 7, r = 5 * (1 - k / 14); Q.push([-42 + i * 6 + Math.cos(a) * r, -16 - (i % 2) * 36 + Math.sin(a) * r]); } g.line(Q, '#ffffff', 0.7 * S.raise, 2); } };

// ───── こだまのふたご: 手を つないだ 2人の こだまの 精。金の 星の かみかざり、おなじ 顔で まねっこ
const EC = soft(['#4c84bc', '#6ca4d8', '#94c4f0', '#bce2fe', '#e4f6ff', '#ffffff'], '#2a5080'), EC2 = soft(['#5c74b8', '#7c94d4', '#a0b4ec', '#c4d4fc', '#e8f0ff', '#ffffff'], '#344880');
function echo(cv, S, X, k, m, d, held) { // d … そとがわの 手の むき、held … つなぐ 手の 場所
  const U0 = pose(S, { h: 66, fly: 1.1, go: 6, fall: 2 }), f = d > 0 ? S.sway2 : S.sway, U = (x, y) => { const p = U0(x * k, y * k); return [p[0] + X + f * 1.6 * k * Math.max(0, (y + 26) / 26), Math.min(p[1] - (d > 0 ? S.ear2 : S.ear) * 0.7, -0.8)]; }, A = (l) => l.map(([x, y, c]) => [...U(x, y), c]);
  { const u = S.raise * 12 + S.wind * 5, h = U(d * 34, -36 - u + f), s = U(d * 15, -34); for (const [q, r0, r1] of [[h, 5.4, 4], [held, 5.4, 4]]) { cv.part({ ol: 'line' }); const e = q === h ? s : U(-d * 15, -34), P = curve([e, [mix(e[0], q[0], 0.5), mix(e[1], q[1], 0.5) + 1.6], q], 5), n = P.length - 1; cv.stroke(P, P.map((_, i) => (r0 + (r1 - r0) * i / n) * k), m); } cv.part({ ol: 'line' }); cv.ell(h[0], h[1], 5.2 * k, 5 * k, m); for (const a of [-0.8, 0, 0.8]) cv.crease([[h[0] + d * 2 * k, h[1] + a * 2.4 * k], [h[0] + d * 4.6 * k, h[1] + a * 3 * k]], 0.4, -0.26, { parts: [cv.cur] }); }
  const id = cv.part({ ol: 'line', cast: true }), c = U(-2, -36), G = glow(cv, id); cv.poly(crisp(A([[0, -59], [11, -56.4], [19, -48], [21, -36], [18, -26], [17, -14], [14.6, -4, 1], [9, -9], [5, -13], [0, -1.4, 1], [-5, -13], [-9, -9], [-14.6, -4, 1], [-17, -14], [-18, -26], [-21, -36], [-19, -48], [-11, -56.4]]), 5), m, { n: 'sphere', sph: [c[0], c[1], 25 * k, 30 * k] }); G(U(-9, -48), 5.4 * k, 3.6 * k, '#ffffff', 0.9, -0.5); G(U(0, -18), 12 * k, 4 * k, '#e8faff', 0.4); for (const x of [-8, 8]) cv.crease(curve([U(x, -20), U(x * 0.9, -12)], 3), 0.7, -0.14, { parts: [id] });
  const H = at(...U(0, -36), f * 0.04 + S.hurt * 0.14 * d, k); beads(cv, S, H, 7, -2, 3.2, ['#1c1c48', '#5c64b0'], { tall: 1.3 }); for (const q of [-1, 1]) blush(cv, ...H([q * 12.4, 4.6]), 3.4 * k, 1.9 * k, '#ff8ab4', 0.8);
  { const o = S.open * 1.6 + (d > 0 ? S.breath : -S.breath) * 0.5; cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-3, 4.4], [0, 3.6], [3, 4.4], [3.2, 9 + o], [0, 10.4 + o], [-3.2, 9 + o]]), 4), M6(['#342a68', '#463a80', '#5c4e98', '#786ab4', '#9c90d0', '#c8c0ec'], '#241c50'), { n: [0, 0.2] }); }
  { const p = U(0, -61); star(cv, p, 5.2 * k, gold, { rot: f * 0.12 }); }
}
function echoTwins(cv, S) {
  const y = -26 - S.raise * 8 + S.sway * 1.4, h = [6 - S.hit * 5 + S.hurt * 3, y];
  echo(cv, S, 22, 0.8, EC2, 1, h); echo(cv, S, -12, 1, EC, -1, h);
  cv.part({ ol: 'line', cast: true }); cv.ell(h[0] + 2, h[1], 4, 3.8, EC2); cv.part({ ol: 'line' }); cv.ell(h[0] - 1, h[1] + 0.6, 4.4, 4.2, EC); for (const k of [-1.2, 0.6]) cv.crease([[h[0] - 1, h[1] + k], [h[0] + 2.4, h[1] + k + 0.3]], 0.4, -0.28, { parts: [cv.cur] });
}
const echoFx = (g, S) => { twinkle([[-34, -66, 2.8, 0, '#fff2b0'], [36, -62, 2.4, 0.5, '#fff2b0']])(g, S); const w = S.raise > 0.3 || S.hit; for (const [x, y, d] of [[-34, -34, 180], [42, -30, 0]]) for (const r of w ? [6, 11, 16] : [6]) g.line(arc(x + (d ? 6 : -6), y, r, r, d - 30, d + 30, 8), '#ffffff', w ? 0.85 : 0.4 + 0.3 * S.breath, 2); };

// ───── 砂つぶの精: さらさらの 砂の 精。とがった 頭、水いろの なみだの もよう、うずまく 砂の すそ
const SS = soft(['#8a6430', '#ac8242', '#cca25a', '#e6c47c', '#f8e2ac', '#fffbe8'], '#523a18'), SSD = soft(['#6c4c22', '#8a6630', '#aa8444', '#c8a45e', '#e4c888', '#fff2cc'], '#40290e');
function sandSprite(cv, S) {
  const U = pose(S, { h: 88, fly: 0.6, sq: 1, go: 9, fall: 0 }), f = S.sway, g = S.sway2, t = S.t * 6.283;
  // うずの すそ: 下から 5だん
  for (const [y, x, rx, ry, m] of [[-4.6, 2, 9, 4.2, SSD], [-12, -2, 12.4, 4.8, SS], [-20, 3, 16, 5.4, SSD], [-28, -3, 18.6, 6, SS]]) { const p = U(x + Math.sin(t + y * 0.2) * 2, y), id = cv.part({ ol: 'line' }); cv.poly(crisp([[p[0] - rx, p[1] - 1], [p[0] - rx * 0.4, p[1] - ry], [p[0] + rx * 0.6, p[1] - ry * 0.9], [p[0] + rx * 1.24, p[1] - ry * 0.8 + (m === SS ? 0 : 1), 1], [p[0] + rx * 0.8, p[1] + ry * 0.4], [p[0] + rx * 0.1, Math.min(p[1] + ry, -0.8)], [p[0] - rx * 0.7, Math.min(p[1] + ry * 0.7, -0.8)]], 4), m, { n: 'sphere' }); cv.crease(curve([[p[0] - rx * 0.8, p[1]], [p[0], p[1] + ry * 0.4], [p[0] + rx * 0.9, p[1] - ry * 0.4]], 5), 0.7, 0.2, { parts: [id] }); }
  for (const d of [-1, 1]) { const u = S.wind * 6 + S.raise * 4 - (d < 0 ? S.hit * 14 : 0), h = U(d * (31 + (d < 0 ? S.hit * 3 : 0)), -60 - u + f * d * 0.7), s = U(d * 15, -47), P = curve([s, [mix(s[0], h[0], 0.5), mix(s[1], h[1], 0.4) + 2], h], 5), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 4.6 - (i / n) * 1.6), SSD); for (const k of [-0.8, 0, 0.8]) lock(cv, h, [h[0] + d * 2, h[1] - 2 + k * 2], [h[0] + d * (4 - Math.abs(k)), h[1] - 4 + k * 4], 1.6, SSD, { ol: 'soft', tip: 0.4 }); }
  const id = cv.part({ ol: 'line', cast: true }), c = U(-2, -53), G = glow(cv, id), V = (x, y) => { const p = U(x, y); return [p[0] + f * 2.4 * Math.max(0, (-y - 68) / 20), p[1]]; };
  cv.poly(crisp([V(0, -32), V(-10, -34), V(-18.6, -42), V(-21.6, -53), V(-18.4, -64), V(-10, -71.6), V(-4, -78), [...V(1, -88), 1], V(4.4, -78), V(10, -71.6), V(18.4, -64), V(21.6, -53), V(18.6, -42), V(10, -34)], 5), SS, { n: 'sphere', sph: [c[0], c[1], 25, 24] });
  cv.crease(curve([V(-3, -76), V(-6, -70), V(-15, -62)], 5), 0.8, 0.2, { parts: [id] }); cv.crease(curve([V(5, -76), V(9, -68), V(17, -60)], 5), 0.8, -0.18, { parts: [id] }); G(V(-9, -64), 5.4, 3.4, '#fffbe8', 0.8, -0.5); for (const [x, y, r] of [[13, -62, 1], [-15, -46, 0.9], [16, -46, 1.1], [3, -69, 0.9], [-3, -37, 1], [9, -38, 0.8], [-17, -56, 0.7], [7, -74, 0.7]]) G(V(x, y), r, r, '#8a6430', 0.6);
  const H = at(...U(0, -51), S.hurt * 0.14 + f * 0.03, 1); beads(cv, S, H, 8, 0, 3.6, ['#3a240e', '#a4783c']); for (const d of [-1, 1]) { const T = at(...H([d * 13, 7.4]), 0, 1); cv.part({ ol: 'soft', cast: false }); cv.poly(crisp(T.all([[0, 3.4], [-2.8, 1.4], [-2.2, -1.4], [0, -4.4, 1], [2.2, -1.4], [2.8, 1.4]]), 3), M6(['#2c90b0', '#48b4d0', '#70d4ea', '#a4ecfa', '#d8faff', '#ffffff'], '#1c5c74'), { n: 'sphere' }); }
  if (S.open > 0.25) maw(cv, H, 0, 6.6, 3, 4.4); else { cv.part({ ol: 'soft', cast: false }); cv.ell(...H([0, 8.6]), 3, 1.5, M6(['#5a3a14', '#74501e', '#8e662c', '#a87e40', '#c49c5c', '#dcbc84']), { n: [0, 0.3] }); } void g;
}
const sspFx = (g, S) => { const c = ['#f8e2ac', '#e6c47c', '#fffbe8']; for (let i = 0; i < 10; i++) { const a = (S.t + i / 10) * 6.283, r = 25 + (i % 3) * 4; g.ell(Math.cos(a) * r, -14 - (i % 5) * 14 + Math.sin(a) * 4, 1.2, 1.2, c[i % 3], 0.95); } if (S.hit) for (let i = 0; i < 12; i++) g.ell(-30 - (i % 4) * 3, -66 + i * 4.4, 1.7, 1.7, c[i % 3], 0.95); };

export const D3D = {
  tower_wind: { size: [40, 36], u: 2, pad: [6, 6], kind: 'cast', paint: towerWind, over: blade([[34, -44, 5, 0], [-36, -30, 4, 0.4], [30, -12, 4.6, 0.7]], '#b4f4d6') },
  c13c_whirl: { size: [60, 54], u: 1.8, pad: [12, 9], kind: 'cast', paint: scaled(0.9, wildWhirl), over: scaledFx(0.9, blade([[50, -40, 7, 0], [-52, -40, 6, 0.4], [42, -18, 6, 0.7]], '#dce4cc')) },
  c11a_wisp: { size: [40, 44], u: 2, pad: [6, 4], kind: 'cast', paint: starLinker, over: linkFx },
  kiraboshi: { size: [32, 30], u: 2, pad: [8, 6], kind: 'dash', paint: kiraStar, over: kiraFx },
  c11d_shard: { size: [32, 36], u: 2, pad: [6, 5], kind: 'cast', paint: starShard, over: shardFx },
  rewind_ghost: { size: [44, 54], u: 2, pad: [5, 5], kind: 'cast', paint: rewindGhost, over: rewindFx },
  c10g_bag: { size: [44, 52], u: 2, pad: [5, 3], kind: 'swing', paint: leafBag, over: bagFx },
  c11b_cloud: { size: [48, 40], u: 2, pad: [7, 5], kind: 'cast', paint: forgetCloud, over: forgetFx },
  c9d_twins: { size: [40, 36], u: 2, pad: [9, 5], kind: 'cast', paint: echoTwins, over: echoFx },
  sand_sprite: { size: [36, 44], u: 2, pad: [6, 5], kind: 'cast', paint: sandSprite, over: sspFx },
};
void gem6; void starPts; void silver; void rise;
