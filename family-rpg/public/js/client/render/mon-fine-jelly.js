// こまかい ぷるりんの なかま。このゲームの ぷるりん … ひくい おもちの 形・大きさの ちがう あわの 耳・すきとおった 体の 中に 星の しん
import { M6, tone, gem6, shape, curve, mirror, eye, dot, ink, lock, starPts, crest, brow, ouch, blush, mouthIn, tongue, mix, INK, at, arc } from './mon-fine-kit.js';

const gold = tone('gold'), steel = tone('silver');
const MINT = { m: M6(['#235a78', '#2b8a9c', '#45b8b4', '#78dcca', '#b4f2e0', '#f2fffa'], '#173a52', [-0.5, -0.16, 0.24, 0.66, 0.95]), deep: '#1f7f96', glow: '#c4ffe6', core: '#ffe27a', eye: '#17324a' };
const APRI = { m: M6(['#9a3a3a', '#cf5a42', '#f58450', '#ffac70', '#ffd4a0', '#fff8ea'], '#6a2430', [-0.5, -0.16, 0.24, 0.66, 0.95]), deep: '#d8484a', glow: '#ffeaa0', core: '#fff3b0', eye: '#4a1a2a' };
const PEARL = { m: M6(['#6a6a9c', '#949cc8', '#bccbe8', '#deeaf8', '#f6fbff', '#ffffff'], '#444470', [-0.5, -0.14, 0.26, 0.64, 0.93]), deep: '#8a7ac8', glow: '#ffe0f6', core: '#ffffff', eye: '#2c2a58' };
const ROSE = { m: M6(['#7a2a6a', '#ac3f88', '#dc62a4', '#f68cbc', '#ffbcd6', '#fff0f8'], '#52184a', [-0.5, -0.16, 0.24, 0.66, 0.95]), deep: '#9a3aa8', glow: '#ffd8f0', core: '#ffe27a', eye: '#3c1440' };

// ゆがみ: 息・ためる（つぶれる）・とびだす（のびる）・たおれる（ひらたく）
function squash(S, k = 1) {
  const y = 1 + (0.035 * S.breath - 0.16 * S.wind + 0.1 * S.hit - 0.12 * S.hurt - 0.52 * S.down) * k;
  return [1 + (1 - y) * (S.down ? 0.24 : 0.6), y];
}
const warpOf = (S, k) => { const [a, b] = squash(S, k); const lean = -S.lean * 1.2; return (x, y) => [x * a + lean * (y / 30), y * b]; };

// すきとおった 体: 外の 形 → 中の 星 → 底の ひかり → つや
function gel(cv, C, pts, W, box, o = {}) {
  const id = cv.part({ ol: o.ol || 'line', root: o.root, cast: o.cast });
  const P = shape(pts.map(([x, y]) => W(x, y)), 6);
  cv.poly(P, C.m, { n: 'sphere', cx: 0.92, cy: 0.9 });
  const [cx, cy, rx, ry] = box, c = W(cx, cy), g = (x, y, a, b, col, q, r) => { const p = W(cx + x * rx, cy + y * ry); cv.glaze(p[0], p[1], a * rx, b * ry, col, q, { parts: [id], rot: r || 0 }); };
  g(0.1, 0.42, 0.72, 0.4, C.deep, 0.28);
  g(0.34, 0.6, 0.5, 0.26, C.glow, 0.5, -0.24);
  g(0.52, 0.5, 0.26, 0.2, '#ffffff', 0.32, -0.5);
  return { id, c };
}
function core(cv, W, C, x, y, r, rot, id) {
  const p = W(x, y);
  cv.glaze(p[0], p[1], r * 2.1, r * 2, C.core, 0.42, { parts: [id] });
  cv.glaze(p[0], p[1], r * 1.4, r * 1.35, '#ffffff', 0.3, { parts: [id] });
  const q = starPts(p[0], p[1], r, 0.52, rot);
  cv.part({ ol: 'none', clip: id, cast: false });
  cv.poly(q, M6(['#d89a3a', '#f0bc50', '#ffd76a', '#ffe894', '#fff6c8', '#ffffff'], '#c08a3a'), { n: 'bevel', bw: r * 0.5, bs: 0.6 });
}
// つぶらな 目（白目は ない。上に 大きな ひかり、下に 体の 色の うつりこみ）
function beads(cv, W, C, S, d, x, y, w, h, o = {}) {
  const p = W(x * d, y);
  if (S.hurt && !S.shut) return ouch(cv, p[0], p[1], w * 0.95, d, C.eye);
  if (S.shut || o.shut) { ink(cv, curve([[p[0] - w, p[1] - (o.smile ? -0.6 : 0.6)], [p[0], p[1] + (o.smile ? -1.6 : 1.4)], [p[0] + w, p[1] - (o.smile ? -0.6 : 0.6)]], 5), C.eye, 3); return; }
  dot(cv, p[0], p[1], w, h, C.eye);
  dot(cv, p[0], p[1] + h * 0.52, w * 0.66, h * 0.36, o.low || C.deep);
  dot(cv, p[0] - w * 0.26, p[1] - h * 0.42, w * 0.44, h * 0.32, '#ffffff');
  dot(cv, p[0] + w * 0.36, p[1] + h * 0.34, w * 0.2, h * 0.14, '#ffffff');
  if (o.lash) for (const k of [0, 1]) ink(cv, [[p[0] + d * w * 0.8, p[1] - h * (0.62 - k * 0.42)], [p[0] + d * (w + 1.5), p[1] - h * (0.95 - k * 0.45)]], C.eye, 2);
}
// 口: 小さい くち（なみ形）→ あける
function mouth(cv, W, C, S, x, y, w, o = {}) {
  const p = W(x, y), k = S.open;
  if (k > 0.25 || o.open) {
    const h = Math.max(o.open || 0, k) * w * 1.15;
    const id = cv.part({ ol: 'line', cast: false });
    cv.poly(shape([[p[0] - w, p[1] - 0.4], [p[0], p[1] + 0.3], [p[0] + w, p[1] - 0.4], [p[0] + w * 0.72, p[1] + h * 0.75], [p[0], p[1] + h], [p[0] - w * 0.72, p[1] + h * 0.75]], 4), mouthIn, { n: [0, 0] });
    cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0] + (o.tx || 0), p[1] + h * 0.92, w * 0.62, h * 0.42, tongue);
  } else ink(cv, curve([[p[0] - w, p[1] - 0.5], [p[0] - w * 0.55, p[1] + 1.1], [p[0], p[1] - 0.1], [p[0] + w * 0.55, p[1] + 1.1], [p[0] + w, p[1] - 0.5]], 5), C.eye, 3);
}
const MOCHI = [[-20, -0.8], [-26.4, -4.8], [-28, -13], [-24.4, -24.4], [-14, -33.6], [0, -37.4], [14, -33.6], [24.4, -24.4], [28, -13], [26.4, -4.8], [20, -0.8], [9, 0], [-9, 0]];
// あわの 耳（左が 大きい）
function ears(cv, C, W, S, o = {}) {
  const e = S.ear * 1.1, j = S.sway * 0.8 - S.lean * 1.5;
  for (const [x, y, r, q] of o.ears || [[-15.4, -38.6, 7.8, e], [15, -37, 5.6, -S.ear2]]) {
    const p = W(x + j * 0.6, y + q);
    const id = cv.part({ ol: 'line', cast: false });
    cv.ell(p[0], p[1], r, r * 0.98, C.m);
    cv.glaze(p[0] + r * 0.3, p[1] + r * 0.35, r * 0.5, r * 0.4, C.glow, 0.5, { parts: [id] });
    cv.glaze(p[0] - r * 0.34, p[1] - r * 0.4, r * 0.3, r * 0.22, '#ffffff', 0.92, { parts: [id], rot: -0.6 });
  }
}
function gloss(cv, W, id) {
  for (const [x, y, rx, ry, r] of [[-15.4, -25.4, 5.4, 2.7, -0.66], [-21.4, -17, 1.7, 2.5, 0.2]]) { const p = W(x, y); cv.glaze(p[0], p[1], rx, ry, '#ffffff', 0.92, { parts: [id], rot: r }); }
}

const purulin = (C, o = {}) => (cv, S) => {
  const W = warpOf(S);
  o.behind?.(cv, S, W, C);
  if (o.earsF) o.earsF(cv, C, W, S); else ears(cv, C, W, S, o);
  const { id } = gel(cv, C, MOCHI, W, [0, -17, 27, 17], { ol: 'soft', root: true });
  core(cv, W, C, 12.6, -24 + S.breath * 0.7, 4.3, 0.22 + S.sway * 0.1, id);
  gloss(cv, W, id);
  // 中の あわ
  for (const [x, y, r] of [[19.4, -15.6, 1.25], [21.4, -20, 0.8], [-20, -8.4, 1]]) { const p = W(x, y - S.breath * 0.5); cv.glaze(p[0], p[1], r, r, '#ffffff', 0.6, { parts: [id] }); }
  o.skin?.(cv, S, W, id, C);
  for (const d of [-1, 1]) { const p = W(d * 17.4, -9.4); blush(cv, p[0], p[1], 3.8, 2.1, o.cheek || '#ff8fa8', 0.6); }
  o.face(cv, S, W, C, id);
  o.front?.(cv, S, W, C, id);
};
const sparkle = (list) => (g, S) => { for (const [x, y, r, p, c] of list) { const k = Math.sin(((S.t + p) % 1) * Math.PI); g.star(x, y, r * (0.35 + 0.75 * k), c || '#fff2b0', 0.95); } };

// ぷるりんベス: 頭の 横に 花。かた目を つぶって、したを 出す いたずらっ子
function flower(cv, x, y, r, col, rot = 0) {
  for (let i = 0; i < 5; i++) { const a = rot + (i * Math.PI * 2) / 5 - 1.57; cv.part({ ol: 'soft', cast: i === 0 }); if (i === 0) cv.parts[cv.cur].ol = 'line'; cv.ell(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.56, r * 0.46, col, { rot: a }); }
  cv.part({ ol: 'soft', cast: false }); cv.ell(x, y, r * 0.34, r * 0.34, gold);
}
// 水しょうの とげ
function shard(cv, W, p, q, w, m) {
  const a = W(...p), b = W(...q), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy * w, ny = ux * w, s = [mix(a[0], b[0], 0.66), mix(a[1], b[1], 0.66)];
  const e = nx < 0 ? 1 : -1;
  cv.part({ ol: 'line', cast: false });
  cv.poly([[a[0] + nx * 0.8 * e, a[1] + ny * 0.8 * e], [s[0] + nx * e, s[1] + ny * e], b, s, a], m, { n: [-0.5, -0.45] });
  cv.part({ ol: 'none', cast: false });
  cv.poly([a, s, b, [s[0] - nx * e, s[1] - ny * e], [a[0] - nx * 0.8 * e, a[1] - ny * 0.8 * e]], m, { n: [0.62, 0.1] });
}
const ICEM = M6(['#7a78c0', '#9ab0e4', '#b8dcf8', '#dcf4ff', '#ffffff', '#ffffff'], '#4a4a86');

// ───────────── ぷるりん騎士: 自分が 騎士の ぷるりん（かぶと・マント・星の やり・紋章の たて） ─────────────
const plate = steel, navy = M6(['#141c4a', '#22306e', '#324a98', '#4a6cc0', '#7a9ee0', '#c8dcff'], '#0e1236'), red = M6(['#5a1226', '#8c1f34', '#c0343f', '#e25a50', '#f88a72', '#ffd0b8'], '#3e0c1e');
function knight(cv, S) {
  const C = MINT, W0 = warpOf(S, 0.7), W = (x, y) => W0(x * 1.32, y * 1.16);
  const sw = S.swing, dn = S.down;
  // マント
  const f = S.sway * 1.6;
  const cid = cv.part({ ol: 'line' });
  const cp = [[-16, -45], [0, -48], [16, -45], [31, -26], [39 + f, -7], [35 + f, -2.4], [28 + f, -4.6], [22 + f, -1.4], [0, -3], [-22 + f, -1.4], [-28 + f, -4.6], [-35 + f, -2.4], [-39 + f, -7], [-31, -26]].map(([x, y]) => W0(x, y));
  cv.poly(shape(cp, 4), red, { n: 'sphere', cx: 0.8, cy: 0.5 });
  for (const d of [-1, 1]) { cv.crease(curve([W0(d * 18, -40), W0(d * 27, -22), W0(d * 31 + f, -5)], 5), 0.5, -0.3, { parts: [cid] }); cv.crease(curve([W0(d * 23, -38), W0(d * 32, -22), W0(d * 36 + f, -6)], 5), 0.4, 0.25, { parts: [cid] }); }
  // やり（右手がわ）: ふりかぶる → つく
  const g = W0(31, -21), A = -1.45 + sw * 0.3 - dn * 0.1, T = at(g[0], g[1] - Math.max(0, sw) * 3 + dn * 2, A + Math.PI / 2);
  cv.part({ ol: 'line' }); cv.stroke(T.all([[0, 19], [0, -42]]), 1.15, tone('wood'), { lw: 0.9 });
  cv.part({ ol: 'line' }); cv.stroke(T.all([[0, 16], [0, 19.5]]), 1.6, gold);
  cv.part({ ol: 'line' }); cv.poly(T.all([[-3.4, -40], [0, -57], [3.4, -40], [0, -36.6]]), plate, { n: 'bevel', bw: 2.6, bs: 0.9 });
  cv.part({ ol: 'line' }); cv.poly(starPts(...T([0, -38.6]), 4.2, 0.5, A + 1.57), gold, { n: 'bevel', bw: 1.6 });
  { const q = S.sway * 1.4; cv.part({ ol: 'line', cast: false }); cv.poly(shape(T.all([[1.4, -34], [8, -34.6 + q], [14, -32 - q], [10.6, -30], [14, -27 - q], [7, -27.4 + q], [1.4, -28]]), 2), red, { cy: 0.6 }); }
  // 体
  const { id } = gel(cv, C, MOCHI, W, [0, -17, 27, 17], { ol: 'line' });
  core(cv, W, C, -15, -7 + S.breath * 0.6, 3.6, -0.2, id);
  for (const [x, y, r] of [[18, -6, 1.2], [21, -10, 0.8]]) { const p = W(x, y); cv.glaze(p[0], p[1], r, r, '#ffffff', 0.6, { parts: [id] }); }
  for (const d of [-1, 1]) { const p = W(d * 14.6, -11.6); blush(cv, p[0], p[1], 3.6, 1.9, '#ff8fa8', 0.6); beads(cv, W, C, S, d, 8.8, -17, 3.7, 5.2); }
  mouth(cv, W, C, S, 0, -9.4, 3.4);
  // えりの 金の とめぐ・かたあて
  // かぶと（まえを あげた かたち）
  const H = (x, y) => { const p = W(0, -27); return [p[0] + x * 1.02 - S.lean * 0.8, p[1] + y + S.hurt * 1.5]; };
  const hid = cv.part({ ol: 'line' });
  cv.poly(shape([[-27, 1], [-25.4, -9], [-18, -17.4], [-7, -21.6], [7, -21.6], [18, -17.4], [25.4, -9], [27, 1], [18.6, -1.6], [9, -4.6], [0, -5.6], [-9, -4.6], [-18.6, -1.6]].map((p) => H(...p)), 4), plate, { n: 'sphere', sph: [...H(-1, -4), 28, 20] });
  cv.crease(curve([H(-23, -8), H(0, -15.4), H(23, -8)], 6), 0.4, -0.4, { parts: [hid] });
  cv.part({ ol: 'line', cast: true });
  { const e = curve([H(-27.4, 1.6), H(-18.6, -1.4), H(-9, -4.4), H(0, -5.4), H(9, -4.4), H(18.6, -1.4), H(27.4, 1.6)], 5); cv.stroke(e, 1.5, gold); }
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(...H(d * 25.4, -4.4), 3.6, 3.8, gold); cv.part({ ol: 'soft', cast: false }); cv.ell(...H(d * 25.4, -4.4), 1.7, 1.8, gem6('#3ac0d8')); }
  crest(cv, ...H(0, -12.4), 2.4, navy);
  // ふさ（ぷるぷるの ジェル）
  const pl = [H(0, -20), H(-3 + S.sway * 1, -33), H(8 + S.sway * 3, -40), H(17 + S.sway * 4, -34)];
  cv.part({ ol: 'line' }); { const P = curve(pl, 6), n = P.length - 1; cv.stroke(P, P.map((_, i) => 2 + 3.6 * Math.sin(Math.PI * Math.min(1, i / n * 0.86 + 0.1))), red, { lw: 0.95 }); }
  cv.part({ ol: 'soft', cast: false }); { const P = curve(pl.map(([x, y]) => [x - 0.6, y - 0.6]), 6).slice(4, -4); cv.stroke(P, 0.5, M6(['#e25a50', '#f07060', '#f88a72', '#ffa890', '#ffc4a8', '#fff'], '#c0343f')); }
  // 手（ジェル）
  const hand = (p, r) => { const i = cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r, r * 0.92, C.m); cv.glaze(p[0] - r * 0.3, p[1] - r * 0.4, r * 0.32, r * 0.24, '#ffffff', 0.9, { parts: [i] }); };
  hand(T([0, 0]), 4.4);
  // たて
  const s = W0(-33 - sw * 1.4, -17 + dn * 8), q = at(s[0], s[1], -0.08 - S.wind * 0.12);
  const sh = (k) => q.all([[-10.6, -13], [0, -15.6], [10.6, -13], [10.8, 0], [6.4, 9.4], [0, 14.2], [-6.4, 9.4], [-10.8, 0]].map(([a, b]) => [a * k, b * k]));
  cv.part({ ol: 'line' }); cv.poly(sh(1), gold, { n: 'bevel', bw: 2.6 });
  const si = cv.part({ ol: 'soft', cast: false }); cv.poly(sh(0.78), navy, { n: 'sphere', cx: 0.6 });
  cv.part({ ol: 'soft', clip: si, cast: false }); cv.poly(q.all([[-1.8, -14], [1.8, -14], [1.8, 13], [-1.8, 13]]), plate, { n: [-0.2, -0.3] });
  cv.part({ ol: 'line' }); cv.poly(starPts(...q([0, -1]), 7.4, 0.48, -0.08), gold, { n: 'bevel', bw: 2.4, bs: 0.9 });
}

// ───────────── ぷるりんクイーン: 三だんの ジェルの ドレス・まき髪・星の かんむり ─────────────
function queen(cv, S) {
  const C = ROSE, W = warpOf(S, 0.6), hidC = M6(['#8a3488', '#bc4ea4', '#e676ba', '#fba2d0', '#ffd0e6', '#ffffff'], '#5c1c5c');
  // えり（王さまの マント）
  const collar = M6(['#2e1458', '#4a2488', '#6c3cb4', '#9060d4', '#b890f0', '#ecdcff'], '#200c40');
  cv.part({ ol: 'line' });
  cv.poly(shape([[-20, -26], [-31, -46 + S.sway], [-24, -58 + S.sway], [-12, -50], [0, -46], [12, -50], [24, -58 - S.sway], [31, -46 - S.sway], [20, -26]].map((p) => W(...p)), 4), collar, { n: 'sphere', cx: 0.7 });
  cv.part({ ol: 'soft', cast: false }); for (const d of [-1, 1]) cv.stroke(curve([W(d * 20, -27), W(d * 30.4, -46 + -d * S.sway), W(d * 24, -57.4 - d * S.sway), W(d * 13, -50.6)], 6), 1, gold);
  // ドレス（下から）
  const tier = (y, w, h, n, ph) => {
    const pts = [], b = S.sway2 * 0.5;
    pts.push([-w * 0.66, y - h], [0, y - h - 2.4], [w * 0.66, y - h]);
    for (let i = 0; i <= n * 2; i++) { const u = 1 - i / n, e = i % 2; pts.push([w * u * (1 - 0.02 * e) + b * Math.sin(i + ph), y - (e ? 3.6 : 0) - Math.abs(u) * Math.abs(u) * 1.8]); }
    const i = gel(cv, C, pts, W, [0, y - h / 2, w, h * 0.62]).id;
    for (let k = 1; k < n; k++) { const u = 1 - (k * 2) / n; cv.crease(curve([W(w * u * 0.62, y - h + 1), W(w * u * 0.86, y - h * 0.5), W(w * u, y - 4)], 4), 0.5, -0.16, { parts: [i] }); }
    const g = W(-w * 0.56, y - h * 0.62); cv.glaze(g[0], g[1], 3, 1.5, '#ffffff', 0.85, { parts: [i], rot: -0.7 });
    return i;
  };
  tier(0, 35, 13, 7, 0);
  tier(-8.6, 28.4, 13, 6, 1);
  cv.part({ ol: 'line', cast: true }); { const e = curve([W(-19.6, -19.4), W(0, -16.6), W(19.6, -19.4)], 6); cv.stroke(e, 1.35, gold); }
  // まき髪（うしろ）
  for (const d of [-1, 1]) for (const [x, y, r, k] of [[25.6, -36, 5.6, 0], [27, -27, 5, 1], [25.4, -19.4, 4.1, 2]]) {
    const p = W(d * (x + S.sway * 0.3 * k * d), y); const i = cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r * 1.12, r, hidC, { rot: d * 0.3 });
    cv.crease(arc(p[0] + d * 0.6, p[1] + 0.4, r * 0.62, r * 0.5, 20, 250, 9), 0.32, -0.42, { parts: [i] }); cv.glaze(p[0] - r * 0.4, p[1] - r * 0.4, r * 0.3, r * 0.2, '#ffffff', 0.8, { parts: [i] });
  }
  // 頭
  const half = [[0, -56], [11, -54.6], [20, -48.6], [24.4, -38], [22.6, -26.6], [14, -20.4], [0, -19]];
  const { id } = gel(cv, C, mirror(half), W, [0, -37, 24, 18]);
  // まえ髪（ジェルの しずく）
  const bid = cv.part({ ol: 'soft', cast: false });
  cv.poly(shape([[-24, -36], [-22.6, -47], [-13, -55.4], [0, -57], [13, -55.4], [22.6, -47], [24, -36], [20, -43], [14, -40.6], [10, -46.4], [3, -43], [0, -47.6], [-4, -43], [-10, -46.4], [-14, -40.6], [-20, -43]].map((p) => W(...p)), 3), hidC, { n: 'sphere', sph: [...W(0, -38), 25, 20] });
  for (const [x, y, rx, ry, r] of [[-13.4, -49.6, 4.6, 1.8, -0.5], [-19.6, -43, 1.2, 1.8, 0.3]]) { const p = W(x, y); cv.glaze(p[0], p[1], rx, ry, '#ffffff', 0.9, { parts: [bid], rot: r }); }
  for (const d of [-1, 1]) { const p = W(d * 14.8, -27.4); blush(cv, p[0], p[1], 3.6, 2, '#ff5a8a', 0.55); beads(cv, W, C, S, d, 9, -33, 3.1, 4.6, { lash: true, low: '#c060d8' }); }
  if (!S.hurt && !S.shut) for (const d of [-1, 1]) ink(cv, curve([W(d * 6, -39.6), W(d * 9.4, -40.6 - S.hit), W(d * 12.6, -39.2 - S.hit * 1.4)], 4), C.eye, 2);
  mouth(cv, W, C, S, 0, -25.6, 2.4, { open: 0.0 });
  // かんむり
  const K = (x, y) => { const p = W(0, -53); return [p[0] + x, p[1] + y + S.breath * 0.3]; };
  cv.part({ ol: 'line' });
  cv.poly([[-14, 2.6], [-17, -8], [-9.6, -2.6], [-7, -11.6], [-2.6, -4], [0, -16], [2.6, -4], [7, -11.6], [9.6, -2.6], [17, -8], [14, 2.6], [7, 4], [0, 4.4], [-7, 4]].map((p) => K(...p)), gold, { n: 'sphere', cx: 0.7, cy: 0.6 });
  for (const [x, y, r] of [[-17, -8.6, 1.5], [17, -8.6, 1.5], [-7, -12.4, 1.6], [7, -12.4, 1.6]]) { cv.part({ ol: 'line', cast: false }); cv.ell(...K(x, y), r, r, M6(['#8890b8', '#b8c0dc', '#dce4f4', '#f4f8ff', '#ffffff', '#ffffff'], '#50507a')); }
  cv.part({ ol: 'line', cast: false }); cv.poly(starPts(...K(0, -16.4), 4.6, 0.5), M6(['#d89a3a', '#f0bc50', '#ffd76a', '#ffe894', '#fff6c8', '#ffffff'], '#8a5a1e'), { n: 'bevel', bw: 1.8 });
  cv.part({ ol: 'line', cast: false }); cv.ell(...K(0, -0.6), 2.4, 2.8, gem6('#35c4e8'));
  for (const d of [-1, 1]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...K(d * 8.4, -0.2), 1.4, 1.5, gem6('#ff5a8a')); }
  // むねの 星（紋章）
  const b = W(0, -17.4); cv.part({ ol: 'line', cast: true }); cv.poly(starPts(b[0], b[1], 4.8, 0.5), gold, { n: 'bevel', bw: 1.8, bs: 0.9 }); cv.part({ ol: 'none', cast: false }); cv.ell(b[0], b[1], 1.3, 1.3, gem6('#8a5af0'));
}

export const JELLIES = {
  pururin: { size: [30, 28], u: 2, pad: [2, 1], kind: 'dash', paint: purulin(MINT, { face(cv, S, W, C) { for (const d of [-1, 1]) beads(cv, W, C, S, d, 9.8, -15.4, 3.7, 5.4); mouth(cv, W, C, S, 0, -9, 3.6); } }) },
  pururin_beth: {
    size: [30, 28], u: 2, pad: [2, 3], kind: 'dash',
    paint: purulin(APRI, {
      cheek: '#ff5a6a',
      face(cv, S, W, C) {
        beads(cv, W, C, S, -1, 9.8, -15.4, 3.7, 5.4); beads(cv, W, C, S, 1, 9.8, -15, 3.9, 5, { shut: true, smile: true });
        const b = W(-10.4, -23.4); if (!S.hurt) ink(cv, curve([[b[0] - 2.6, b[1] + 0.8], [b[0], b[1] - 0.8], [b[0] + 2.4, b[1] - 0.4]], 4), C.eye, 2);
        mouth(cv, W, C, S, 0.6, -9, 3.8, { open: 0.75, tx: 1 });
      },
      front(cv, S, W) { const p = W(15.4, -31.4 + S.breath * 0.4); for (const [dx, dy, a] of [[-6.2, 3, 2.6], [6, 4, 0.5]]) { cv.part({ ol: 'line', cast: false }); const q = at(p[0] + dx * 0.6, p[1] + dy * 0.6, a); cv.poly(shape(q.all([[0, -2], [4.4, -2.4], [7.6, 0], [4.4, 2.2], [0, 2]]), 3), M6(['#1e5a3a', '#2e8048', '#4aa858', '#78cc70', '#b0ec98', '#f0ffe0'], '#143c2a')); } flower(cv, p[0], p[1], 6.4, M6(['#b83a7a', '#e05a98', '#ff8ab8', '#ffb4d0', '#ffdcea', '#ffffff'], '#7a1e50'), S.sway * 0.12); },
    }),
  },
  kirakira: {
    size: [30, 28], u: 2, pad: [2, 3], kind: 'dash',
    paint: purulin(PEARL, {
      cheek: '#ff9ad0',
      earsF(cv, C, W, S) { const j = S.sway * 0.5; for (const [p, q, w] of [[[-19, -24], [-25 + j, -40], 3], [[19, -24], [25 + j, -38], 2.7], [[-10, -30], [-13 + j, -50], 4], [[10, -30], [12 + j, -47], 3.6], [[0, -31], [0 + j, -55], 4.8]]) shard(cv, W, p, q, w, ICEM); },
      skin(cv, S, W, id) { for (const [x, y, rx, ry, c, r] of [[-17, -11, 8, 5, '#8af0ff', 0.4], [2, -27, 11, 4, '#ffb4f0', 0], [18, -10, 7, 6, '#ffe88a', -0.5], [21, -19, 4, 6, '#ff9ae0', 0.2]]) { const p = W(x, y); cv.glaze(p[0], p[1], rx, ry, c, 0.36, { parts: [id], rot: r }); } },
      face(cv, S, W, C) { for (const d of [-1, 1]) { beads(cv, W, C, S, d, 9.8, -15.4, 3.8, 5.6, { low: '#b078f0' }); if (!S.hurt) ink(cv, curve([W(d * 6.8, -24.8), W(d * 9.8, -24), W(d * 12.8, -22.2)], 4), C.eye, 2); } const p = W(0, -8.4); if (S.open > 0.25) mouth(cv, W, C, S, 0, -9, 2.4); else ink(cv, curve([[p[0] - 1.9, p[1] + 0.6], [p[0], p[1] - 0.7], [p[0] + 1.9, p[1] + 0.6]], 4), C.eye, 2); },
    }),
    over: sparkle([[-26, -30, 3.2, 0], [25, -46, 3.8, 0.45], [-8, -47, 2, 0.7, '#ffffff'], [27, -20, 2.2, 0.8, '#c8f4ff']]),
  },
  pururin_knight: { size: [46, 50], u: 2, pad: [4, 2], kind: 'swing', paint: knight },
  queen_pururin: { size: [40, 40], u: 2, kind: 'cast', paint: queen, over: sparkle([[-34, -62, 3.4, 0.1], [35, -34, 2.8, 0.6, '#ffd0f0'], [30, -66, 2.2, 0.8, '#ffffff']]) },
};
