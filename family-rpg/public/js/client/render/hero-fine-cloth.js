// こまかい 服（勇者の 職業の 服・マント・サークレット。男女）。色は 今の 服と おなじ 元の 色から つくる
//   C: { main, cloak, fem }（main: 服の 色  cloak: マントの 色。どちらも '#…'）
import { bez, lerp, arc, fold, stitch, trim, tone, cloth6, gem6 } from './hero-fine-canvas.js';
import { mixC } from './hero-raster.js';

const gold = () => tone('gold'), leather = () => tone('leather'), tan = () => tone('tan'), pants = () => tone('pants');
export function clothKit(main, cloak, fem) {
  return { fem, main, m: cloth6(main), red: cloth6(cloak), redIn: cloth6(mixC(cloak, '#200a24', 0.42)), gem: gem6('#e83848'), hi: mixC(main, '#ffffff', 0.5) };
}

// ───────────── あし・ブーツ ─────────────
export function leg(cv, G, L, P, C) {
  const f = C.fem, a0 = f ? 1.85 : 2.05, a1 = f ? 1.5 : 1.7, a2 = f ? 1.25 : 1.4, z = f ? 0.89 : 1;
  G('leg');
  cv.part();
  const id = cv.cur;
  cv.cap(L.hip[0], L.hip[1], a0, L.knee[0], L.knee[1], a1, pants());
  cv.cap(L.knee[0], L.knee[1], a1, L.ankle[0], L.ankle[1], a2, pants());
  const d = P.side ? P.facing : L.s || 1;
  fold(cv, [[L.knee[0] - 1.4, L.knee[1] - 1.5], [L.knee[0] + 0.7 * d, L.knee[1] - 1.0]], id, 0.36);
  fold(cv, [[L.hip[0] + 0.9 * d, L.hip[1] + 1.2], [L.knee[0] + 0.1 * d, L.knee[1] - 1.9]], id, 0.26);
  // つつ
  const top = lerp(L.ankle, L.knee, 0.86);
  cv.part({ ol: 'line' });
  const sh = cv.cur;
  cv.cap(top[0], top[1], 1.72 * z, L.ankle[0], L.ankle[1], 1.45 * z, leather(), { cap0: false });
  const mid = lerp(L.ankle, L.knee, 0.42);
  fold(cv, [[mid[0] - 1.6, mid[1] + 0.2], [mid[0] + 1.3, mid[1] - 0.25]], sh, 0.34);
  fold(cv, [[mid[0] - 1.2, mid[1] + 1.1], [mid[0] + 1.6, mid[1] + 0.75]], sh, 0.26);
  cv.glaze(mid[0] - 0.75 * z, mid[1] - 0.6, 0.32, 1.0, '#f0c890', 0.4, { parts: [sh] });
  // おりかえし
  cv.part({ ol: 'line' });
  const cf = cv.cur;
  cv.cap(top[0], top[1] - 0.25, 1.95 * z, top[0], top[1] + 0.85, 1.85 * z, tan(), { cap: false });
  trim(cv, [[top[0] - 2.1 * z, top[1] + 0.72], [top[0] + 2.1 * z, top[1] + 0.72]], cf, leather(), 0.14);
  stitch(cv, [[top[0] - 1.5 * z, top[1] + 0.32], [top[0] + 1.5 * z, top[1] + 0.32]], cf, '#f0d8a8', 0.75);
  // くつ
  G('foot', L);
  const [fx, fy] = L.foot;
  cv.part({ ol: 'line' });
  const ft = cv.cur;
  if (P.side) {
    const q = P.facing;
    cv.poly([[fx - q * 1.75, fy - 1.75], [fx + q * 0.45, fy - 1.85], ...bez([fx + q * 0.9, fy - 1.5], [fx + q * 2.25, fy - 1.15], [fx + q * 2.35, fy + 0.1], 5), [fx + q * 2.3, fy + 0.35], [fx - q * 1.85, fy + 0.35]], leather(), { n: 'sphere', cx: 0.7, cy: 0.75 });
    cv.glaze(fx + q * 1.1, fy - 0.85, 0.75, 0.32, '#f4d29c', 0.5, { parts: [ft], rot: q * 0.45 });
    cv.crease([[fx + q * 0.55, fy - 1.7], [fx + q * 0.95, fy - 0.6], [fx + q * 0.9, fy + 0.3]], 0.14, -0.34, { parts: [ft] });
    cv.part({ ol: 'line' });
    cv.poly([[fx - q * 1.95, fy + 0.2], [fx + q * 2.4, fy + 0.2], [fx + q * 2.35, fy + 0.7], [fx - q * 0.2, fy + 0.7], [fx - q * 0.45, fy + 0.5], [fx - q * 0.6, fy + 0.72], [fx - q * 1.95, fy + 0.72]], leather(), { n: [0.1, 0.45] });
    cv.part({ ol: 'soft', clip: ft });
    cv.stroke([[fx - q * 1.7, fy - 0.8], [fx + q * 0.3, fy - 1.25]], 0.34, tan(), { n: [0, -0.1] });
    cv.part({ ol: 'soft' });
    cv.ell(fx + q * 0.05, fy - 1.15, 0.36, 0.42, gold(), { bulge: 0.9 });
  } else {
    cv.ell(fx, fy - 0.22, 1.9 * z, 1.22, leather(), { bulge: 0.92 });
    if (!P.back) {
      cv.glaze(fx - 0.6, fy - 0.45, 0.6, 0.34, '#f4d29c', 0.55, { parts: [ft] });
      cv.crease(bez([fx - 1.75 * z, fy - 0.2], [fx, fy - 1.05], [fx + 1.75 * z, fy - 0.2], 6), 0.14, -0.34, { parts: [ft] });
    }
    cv.part({ ol: 'none', clip: ft });
    cv.stroke(bez([fx - 1.95 * z, fy + 0.25], [fx, fy + 1.35], [fx + 1.95 * z, fy + 0.25], 6), 0.26, leather(), { n: [0.25, 0.75] });
    cv.part({ ol: 'soft' });
    const y = P.back ? fy - 1.0 : fy - 1.12;
    cv.stroke([[fx - 1.45 * z, y + 0.12], [fx, y + 0.3], [fx + 1.45 * z, y + 0.12]], 0.3, tan(), { n: [0, -0.2] });
    if (!P.back) { cv.part({ ol: 'soft' }); cv.ell(fx + L.s * 0.7, y + 0.22, 0.34, 0.42, gold(), { bulge: 0.9 }); }
  }
  G('torso');
}

// ───────────── うで ─────────────
// upper: うしろむきで まえに かまえた うで（ひじから さきは からだの むこう）
export function arm(cv, A, P, C, upper = false) {
  const f = C.fem, r0 = f ? 1.52 : 1.72, r1 = f ? 1.34 : 1.52, r2 = f ? 1.15 : 1.3, z = f ? 0.89 : 1;
  cv.part();
  const id = cv.cur;
  cv.cap(A.sh[0], A.sh[1], r0 * (f ? 1.08 : 1), A.el[0], A.el[1], r1, C.m);
  if (!upper) cv.cap(A.el[0], A.el[1], r1, A.wr[0], A.wr[1], r2, C.m);
  const n = P.side ? P.facing : -(A.s || 1);
  fold(cv, [[A.el[0] + 1.3 * n * z, A.el[1] - 0.6], [A.el[0] - 0.7 * n * z, A.el[1] - 0.05]], id, 0.42);
  fold(cv, [[A.el[0] + 1.3 * n * z, A.el[1] + 0.35], [A.el[0] - 0.3 * n * z, A.el[1] + 0.55]], id, 0.32);
  fold(cv, [lerp(A.sh, A.el, 0.25), lerp(A.sh, A.el, 0.72)].map(([x, y]) => [x + 0.6 * n * z, y]), id, 0.24);
  if (upper) return;
  // こて（革）
  const a = lerp(A.el, A.wr, 0.38), b = lerp(A.el, A.wr, 1.02);
  cv.part({ ol: 'line' });
  const br = cv.cur;
  cv.cap(a[0], a[1], 1.62 * z, b[0], b[1], 1.46 * z, leather(), { cap: false });
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const ring = (t, w = 1.75) => { const p = lerp(a, b, t); return [[p[0] - uy * w, p[1] + ux * w], [p[0] + uy * w, p[1] - ux * w]]; };
  trim(cv, ring(0.06), br, tan(), 0.3);
  trim(cv, ring(0.95), br, tan(), 0.26);
  cv.crease(ring(0.52), 0.14, -0.34, { parts: [br] });
  const c = lerp(a, b, 0.5);
  cv.part({ ol: 'soft', clip: br });
  cv.ell(c[0] - 0.25, c[1], 0.34, 0.36, gold(), { bulge: 0.9 });
}

// ───────────── からだ ─────────────
// むねの 紋章（金の 盾と 赤い 宝石）
export function crest(cv, x, y, sx = 1, gem = gem6('#e83848'), z = 1) {
  cv.part({ ol: 'line' });
  const S = (k) => [[-1.5, -1.6], [0, -1.35], [1.5, -1.6], [1.45, 0.4], [0.85, 1.3], [0, 2.0], [-0.85, 1.3], [-1.45, 0.4]].map(([u, v]) => [x + u * sx * k, y + v * k * z]);
  cv.poly(S(1), gold(), { n: 'bevel', bw: 0.42, bs: 0.9 });
  cv.part({ ol: 'soft', cast: false });
  cv.poly(S(0.72), gold(), { n: [0.18, 0.5] });
  cv.part({ ol: 'none', cast: false });
  cv.poly(S(0.56), gold(), { n: 'sphere', cx: 0.6, cy: 0.6 });
  cv.part({ ol: 'soft' });
  cv.ell(x, y + 0.05 * z, 0.72 * sx, 0.82 * z, gem, { bulge: 0.95 });
  cv.part({ ol: 'none', cast: false });
  const px = cv.X(x - 0.28 * sx), py = cv.Y(y - 0.3 * z);
  cv.px(px, py, '#ffffff'); cv.px(px + 1, py, '#ffffff');
}
export function torsoFront(cv, P, C) {
  const f = C.fem, back = P.back;
  const w = f ? 4.2 : 4.8;
  // こし
  cv.part({ ol: 'line' });
  cv.poly([[16.1 - w, 28.2], [15.9 + w, 28.2], [21.2 - (f ? 0.2 : 0), 31.8], [10.8 + (f ? 0.2 : 0), 31.8]], pants(), { cx: 0.8 });
  cv.part({ ol: 'line' });
  const id = cv.cur;
  const right = f
    ? [[4.7, 21.0], [5.7, 22.4], [5.05, 24.6], [4.2, 28.0], [4.6, 29.4], [5.3, 30.6]]
    : [[5.2, 21.0], [6.3, 22.4], [5.6, 24.6], [4.8, 28.4], [5.55, 30.4], [5.9, 31.9]];
  cv.poly([...right.map(([u, v]) => [16 + u, v]), ...right.map(([u, v]) => [16 - u, v]).reverse()], C.m, { cx: 0.8, cy: 0.3 });
  if (!back) {
    const s = f ? 0.9 : 1, X = (x) => 16 + (x - 16) * s;
    // むねの しわ（わき → まんなか、ベルトへ あつまる）
    fold(cv, bez([X(11.4), 25.0], [X(12.6), 26.4], [X(14.4), 27.6]), id, 0.32);
    fold(cv, bez([X(20.7), 25.0], [X(19.6), 26.4], [X(17.9), 27.7]), id, 0.32);
    fold(cv, [[X(12.4), 27.0], [X(13.1), 28.3]], id, 0.26);
    fold(cv, [[X(18.9), 26.9], [X(18.5), 28.3]], id, 0.26);
    cv.glaze(X(13.3), 24.2, 1.5, 1.2, C.hi, 0.2, { parts: [id] });
  }
  if (f) skirt();
  else {
    if (!back) for (const [a, b] of [[12.5, 12.0], [14.5, 14.3], [17.6, 17.9], [19.6, 20.2]]) fold(cv, [[a, 29.7], [b, 31.7]], id, 0.42);
    trim(cv, [[9.9, 31.45], [22.1, 31.45]], id, gold(), 0.24);
  }
  if (!back) {
    // えり（シャツ）
    cv.part({ ol: 'line' });
    cv.poly([[14.0, 20.8], [18.0, 20.8], [16.0, 24.2]], tone('cream'), { n: [0, -0.1] });
    cv.part({ ol: 'soft' });
    cv.poly([[14.75, 20.8], [17.25, 20.8], [16.0, 22.75]], C.skin, { n: [0.1, 0.35] });
    crest(cv, 16, 25.7, f ? 0.92 : 1);
  }
  belt(cv, P, C, w + 0.2);
  if (!back) mantleFront(cv, C);

  // 女の子の ひだスカート（すそに 金の ふち）
  function skirt() {
    cv.part({ ol: 'line' });
    const s = cv.cur, y0 = 29.0, y1 = 33.5;
    const hem = [-6.9, -5.1, -3.3, -1.1, 1.1, 3.3, 5.1, 6.9].map((u, i) => [16 + u, y1 - (i % 2 ? 0 : 0.28) + (Math.abs(u) > 6 ? -0.35 : 0)]);
    cv.poly([[16 - 4.5, y0], [16 + 4.5, y0], [16 + 5.6, 31.0], ...hem.slice().reverse(), [16 - 5.6, 31.0]], C.m, { cx: 0.82, cy: 0.2 });
    for (const u of [-5.1, -3.3, -1.1, 1.1, 3.3, 5.1]) {
      const p = [[16 + u * 0.68, y0 + 0.8], [16 + u, y1]];
      cv.crease(p, 0.2, -0.44, { parts: [s] });
      cv.crease(p.map(([x, y]) => [x - 0.42, y]), 0.2, 0.24, { parts: [s] });
    }
    trim(cv, hem.map(([x, y]) => [x, y - 0.42]), s, gold(), 0.24);
  }
}
function belt(cv, P, C, w) {
  const y = 28.35, h = 1.35;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly([[16 - w - 0.05, y], [16 + w + 0.05, y], [16 + w + 0.2, y + h], [16 - w - 0.2, y + h]], leather(), { cx: 0.8, cy: 0.5 });
  cv.crease([[16 - w - 0.2, y + 0.14], [16 + w + 0.2, y + 0.14]], 0.12, 0.42, { parts: [id] });
  stitch(cv, [[16 - w + 0.4, y + h - 0.36], [16 + w - 0.2, y + h - 0.36]], id, '#d6aa72', 0.7);
  if (P.back) return;
  // 金具（わくと つめ）
  cv.part({ ol: 'line' });
  cv.poly([[14.95, y - 0.22], [17.05, y - 0.22], [17.05, y + h + 0.22], [14.95, y + h + 0.22]], gold(), { n: 'bevel', bw: 0.36, bs: 0.9 });
  cv.part({ ol: 'soft' });
  cv.poly([[15.45, y + 0.26], [16.55, y + 0.26], [16.55, y + h - 0.26], [15.45, y + h - 0.26]], leather(), { n: [0.2, 0.4] });
  cv.part({ ol: 'none' });
  cv.stroke([[15.4, y + h / 2], [16.7, y + h / 2]], 0.15, gold(), { n: [-0.2, -0.45] });
  // 小袋（ふた・ボタン）
  const x = C.fem ? -0.7 : 0;
  cv.part({ ol: 'line' });
  const p = cv.cur;
  cv.poly([[18.25 + x, y + h - 0.4], [20.35 + x, y + h - 0.4], [20.55 + x, y + h + 1.5], [20.1 + x, y + h + 2.0], [18.5 + x, y + h + 2.0], [18.05 + x, y + h + 1.5]], tan(), { n: 'sphere', cx: 0.75, cy: 0.6 });
  cv.part({ ol: 'line', clip: p });
  cv.poly([[17.9 + x, y + h - 0.5], [20.7 + x, y + h - 0.5], [20.5 + x, y + h + 0.6], [19.3 + x, y + h + 1.05], [18.1 + x, y + h + 0.6]], leather(), { cx: 0.6, cy: 0.4 });
  cv.part({ ol: 'soft' });
  cv.ell(19.3 + x, y + h + 0.72, 0.27, 0.32, gold(), { bulge: 0.9 });
}
// かたの マント（あつみの ある ふち・ひだ）
function mantleFront(cv, C) {
  const q = C.fem ? 0.9 : 1;
  for (const s of [-q, q]) {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[16 + s * 1.15, 20.5], [16 + s * 4.9, 20.7], [16 + s * 6.9, 22.3], [16 + s * 7.1, 25.4], [16 + s * 5.0, 25.0], [16 + s * 2.9, 24.2], [16 + s * 1.35, 22.5]], C.red, { cx: 0.75, cy: 0.45 });
    fold(cv, bez([16 + s * 1.9, 21.5], [16 + s * 3.6, 22.2], [16 + s * 5.4, 24.6]), id, 0.44);
    fold(cv, bez([16 + s * 2.8, 21.0], [16 + s * 5.0, 21.6], [16 + s * 6.4, 23.8]), id, 0.36);
    trim(cv, [[16 + s * 7.1, 25.3], [16 + s * 5.0, 24.9], [16 + s * 2.9, 24.1], [16 + s * 1.4, 22.5]], id, gold(), 0.2);
  }
  cv.part({ ol: 'line' });
  cv.ell(16, 22.15, 0.92, 0.98, gold(), { bulge: 0.95 });
  cv.part({ ol: 'soft' });
  cv.ell(16, 22.15, 0.42, 0.48, C.gem, { bulge: 0.9 });
}

// ───────────── マント ─────────────
const LEN = 35.6;
export function cape(cv, P, C, where) {
  if (where === 'side') return capeSide(cv, P, C);
  const back = where === 'back';
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (!back) {
    cv.poly([[10.6, 21.0], [21.4, 21.0], [23.5, LEN - 3], [23.1, LEN], [20.6, LEN + 0.35], [18.2, LEN - 0.1], [16, LEN + 0.3], [13.6, LEN - 0.1], [11.2, LEN + 0.35], [8.9, LEN], [8.5, LEN - 3]], C.redIn, { cx: 0.5, cy: 0.1 });
    for (const x of [-6.0, -4.4, -1.2, 1.4, 4.6, 6.1]) fold(cv, [[16 + x * 0.8, 25.0], [16 + x * 1.02, LEN - 0.2]], id, 0.42, 0.26);
    // あつみ: おもての 色が ふちに 見える
    for (const s of [-1, 1]) { cv.part({ ol: 'none', clip: id }); cv.stroke([[16 + s * 6.2, 22.5], [16 + s * 7.35, LEN - 3], [16 + s * 7.0, LEN]], 0.42, C.red, { n: [s * 0.3, -0.1] }); }
    trim(cv, [[8.9, LEN - 0.3], [11.2, LEN + 0.05], [13.6, LEN - 0.4], [16, LEN], [18.2, LEN - 0.4], [20.6, LEN + 0.05], [23.1, LEN - 0.3]], id, gold(), 0.2);
    return;
  }
  cv.poly([[10.3, 20.8], [21.7, 20.8], [22.6, 23.4], [23.2, LEN - 3], [22.9, LEN], [20.6, LEN + 0.5], [18.3, LEN + 0.05], [16, LEN + 0.55], [13.7, LEN + 0.05], [11.4, LEN + 0.5], [9.1, LEN], [8.8, LEN - 3], [9.4, 23.4]], C.red, { cx: 0.72, cy: 0.25 });
  // ひだ（谷は くらく、山は あかるく）
  for (const [x, d, w] of [[-5.1, 0.42, 0.3], [-2.5, 0.52, 0.34], [0.2, 0.42, 0.26], [2.7, 0.55, 0.36], [5.1, 0.45, 0.3]]) {
    const p = bez([16 + x * 0.55, 23.4], [16 + x * 0.8, 28.5], [16 + x, LEN + 0.3], 6);
    cv.crease(p, w, -d, { parts: [id] });
    cv.crease(p.map(([a, b]) => [a - 0.62, b]), w * 0.9, d * 0.5, { parts: [id] });
    cv.crease(p.slice(3).map(([a, b]) => [a + 0.42, b]), w * 0.7, -d * 0.4, { parts: [id] });
  }
  for (const [a, b] of [[-3.8, -1.2], [3.9, 1.0]]) fold(cv, bez([16 + a, 21.8], [16 + (a + b) / 2, 23.2], [16 + b, 23.6]), id, 0.32);
  trim(cv, [[9.1, LEN - 0.35], [11.4, LEN + 0.12], [13.7, LEN - 0.3], [16, LEN + 0.18], [18.3, LEN - 0.3], [20.6, LEN + 0.12], [22.9, LEN - 0.35]], id, gold(), 0.24);
  // えりの おりかえし
  cv.part({ ol: 'line' });
  const c = cv.cur;
  cv.poly([[11.2, 20.3], [20.8, 20.3], [21.6, 21.9], [19.2, 22.5], [16, 22.75], [12.8, 22.5], [10.4, 21.9]], C.red, { cx: 0.7, cy: 0.5, bias: 0.06 });
  trim(cv, [[10.5, 21.75], [12.8, 22.3], [16, 22.55], [19.2, 22.3], [21.5, 21.75]], c, gold(), 0.18);
}
function capeSide(cv, P, C) {
  const X = P.X;
  // うらじ（まえの はし）
  cv.part({ ol: 'line' });
  cv.poly([[X(0.8), 21.0], [X(-2.6), 21.2], [X(-4.2), LEN - 3], [X(-3.8), LEN - 0.4], [X(-1.2), LEN - 1.6]], C.redIn, { cx: 0.7 });
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly([[X(1.0), 20.8], [X(-2.8), 21.0], [X(-4.4), 24.4], [X(-6.2), LEN - 4], [X(-7.6), LEN - 0.6], [X(-6.2), LEN + 0.15], [X(-4.6), LEN - 0.3], [X(-3.2), LEN + 0.1], [X(-2.0), LEN - 0.8]], C.red, { cx: 0.8, cy: 0.25 });
  for (const [a, b, d] of [[-2.2, -3.5, 0.44], [-3.2, -5.4, 0.5]]) {
    const p = bez([X(a), 23.0], [X((a + b) / 2 - 0.2), 28.5], [X(b), LEN - 0.2], 6);
    cv.crease(p, 0.26, -d, { parts: [id] });
    cv.crease(p.map(([x, y]) => [x - 0.5, y]), 0.22, d * 0.5, { parts: [id] });
  }
  trim(cv, [[X(-7.5), LEN - 0.85], [X(-6.2), LEN - 0.2], [X(-4.6), LEN - 0.65], [X(-3.2), LEN - 0.25], [X(-2.0), LEN - 1.1]], id, gold(), 0.22);
}

// ───────────── よこの からだ（かたの マントは くびの あとに かく: mantleSide） ─────────────
export function torsoSide(cv, P, C) {
  const X = P.X, f = C.fem;
  cv.part({ ol: 'line' });
  cv.poly([[X(-3.0), 28.2], [X(2.7), 28.2], [X(2.6), 31.6], [X(-3.1), 31.6]], pants(), { cx: 0.8 });
  cv.part({ ol: 'line' });
  const id = cv.cur;
  const ch = f ? -0.2 : 0;
  cv.poly([[X(1.5), 21.0], [X(-2.3), 21.0], [X(-3.2 - ch), 22.6], [X(-3.0 - ch), 26.0], [X(-2.8 - ch), 28.4], [X(-3.45), f ? 30.6 : 31.9], [X(3.2), f ? 30.6 : 31.9], [X(2.6 + ch), 28.4], [X(2.85 + ch), 25.2], [X(3.0 + ch), 23.4], [X(2.4), 21.8]], C.m, { cx: 0.82, cy: 0.3 });
  fold(cv, bez([X(-1.6), 25.6], [X(0.2), 27.0], [X(2.2), 27.6]), id, 0.34);
  fold(cv, bez([X(-2.6), 26.6], [X(-1.2), 27.6], [X(0.2), 28.2]), id, 0.26);
  // むねの 紋章（よこからは はしだけ）
  cv.part({ ol: 'line', clip: id });
  cv.poly([[X(1.7 + ch), 24.2], [X(3.3 + ch), 24.3], [X(3.3 + ch), 27.3], [X(2.4 + ch), 26.9], [X(1.75 + ch), 25.9]], gold(), { n: 'bevel', bw: 0.35 });
  cv.part({ ol: 'soft', clip: id });
  cv.ell(X(2.75 + ch), 25.7, 0.4, 0.62, C.gem, { bulge: 0.9 });
  if (f) {
    cv.part({ ol: 'line' });
    const s = cv.cur;
    const hem = [[-4.6, 33.0], [-3.0, 33.5], [-1.0, 33.2], [1.0, 33.5], [2.8, 33.2], [4.2, 33.0]].map(([u, v]) => [X(u), v]);
    cv.poly([[X(-2.9), 29.0], [X(2.7), 29.0], [X(3.4), 31.0], ...hem.slice().reverse(), [X(-3.7), 31.0]], C.m, { cx: 0.82, cy: 0.2 });
    for (const u of [-3.0, -1.0, 1.0, 2.8]) { const p = [[X(u * 0.75), 29.8], [X(u), 33.5]]; cv.crease(p, 0.2, -0.44, { parts: [s] }); cv.crease(p.map(([x, y]) => [x - 0.42, y]), 0.2, 0.24, { parts: [s] }); }
    trim(cv, hem.map(([x, y]) => [x, y - 0.42]), s, gold(), 0.24);
  } else {
    for (const [a, b] of [[-1.8, -2.2], [0.2, 0.2], [1.8, 2.2]]) fold(cv, [[X(a), 29.8], [X(b), 31.7]], id, 0.4);
    trim(cv, [[X(-3.6), 31.45], [X(3.4), 31.45]], id, gold(), 0.24);
  }
  // ベルト
  const y = 28.35, h = 1.35;
  cv.part({ ol: 'line' });
  const b = cv.cur;
  cv.poly([[X(-3.1 - ch), y], [X(2.85 + ch), y], [X(2.9 + ch), y + h], [X(-3.15 - ch), y + h]], leather(), { cx: 0.8, cy: 0.5 });
  stitch(cv, [[X(-2.8), y + h - 0.36], [X(2.2), y + h - 0.36]], b, '#d6aa72', 0.7);
  cv.part({ ol: 'line' });
  cv.poly([[X(2.1), y - 0.18], [X(3.05), y - 0.18], [X(3.05), y + h + 0.18], [X(2.1), y + h + 0.18]], gold(), { n: 'bevel', bw: 0.32 });
}
export function mantleSide(cv, P, C) {
  const X = P.X;
  cv.part({ ol: 'line' });
  const m = cv.cur;
  cv.poly([[X(1.8), 20.5], [X(-2.6), 20.5], [X(-3.9), 23.6], [X(-3.5), 25.5], [X(-1.0), 25.6], [X(1.5), 25.0], [X(2.9), 23.2]], C.red, { cx: 0.75, cy: 0.45 });
  fold(cv, bez([X(1.9), 21.8], [X(-0.2), 23.0], [X(-2.6), 25.3]), m, 0.42);
  fold(cv, bez([X(1.2), 21.2], [X(-1.4), 21.8], [X(-3.4), 23.8]), m, 0.36);
  trim(cv, [[X(-3.5), 25.35], [X(-1.0), 25.45], [X(1.5), 24.85], [X(2.8), 23.2]], m, gold(), 0.2);
  cv.part({ ol: 'line' });
  cv.ell(X(2.3), 21.9, 0.8, 0.9, gold(), { bulge: 0.95 });
  cv.part({ ol: 'soft' });
  cv.ell(X(2.42), 21.9, 0.36, 0.44, C.gem, { bulge: 0.9 });
}

// サークレット（金の 厚み・ほり・宝石）
export function circlet(cv, H, view, G) {
  const S = (q) => q.map(([u, v]) => [H.X(u), H.y + v]);
  const m = tone(G.mk === 'silver' ? 'silver' : 'gold'), gem = gem6(G.gemc === '#e04040' || !G.gemc ? '#e83848' : G.gemc);
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (view === 'side') cv.poly(S([[7.05, -3.55], [6.9, -2.35], [-8.75, -1.75], [-8.75, -2.9]]), m, { n: 'bevel', bw: 0.42, bs: 0.95 });
  else cv.poly(S([[-8.35, -3.1], ...arc(0, -2.65, 8.3, 1.3, 188, 352, 14), [8.35, -3.1], [8.35, -1.95], ...arc(0, -1.4, 8.3, 1.3, 352, 188, 14), [-8.35, -1.95]]), m, { n: 'bevel', bw: 0.42, bs: 0.95 });
  // ほりこんだ すじと、ひかりの あたる 所
  const midL = view === 'side' ? S([[6.4, -2.95], [-8.6, -2.33]]) : S(arc(0, -2.05, 8.1, 1.3, 190, 350, 14));
  cv.crease(midL, 0.13, -0.5, { parts: [id] });
  if (view === 'side') cv.glaze(H.X(H.facing > 0 ? -3.0 : 3.6), H.y - 2.85, 1.5, 0.5, '#fffbe6', 0.7, { parts: [id] });
  else { cv.glaze(H.X(-4.6), H.y - 3.0, 1.5, 0.55, '#fffbe6', 0.75, { parts: [id], rot: -0.12 }); cv.glaze(H.X(4.9), H.y - 2.9, 0.7, 0.4, '#fff4c8', 0.5, { parts: [id] }); }
  if (view === 'back') return;
  const gx = view === 'side' ? 5.9 : 0, sx = view === 'side' ? 0.66 : 1, y = -3.45;
  cv.part({ ol: 'line' });
  cv.poly(S([[0, -2.15], [1.0, -0.75], [1.75, 0.15], [0.85, 0.95], [0, 1.65], [-0.85, 0.95], [-1.75, 0.15], [-1.0, -0.75]].map(([u, v]) => [gx + u * sx, y + v])), m, { n: 'bevel', bw: 0.5, bs: 0.95 });
  cv.part({ ol: 'line' });
  cv.ell(H.X(gx), H.y + y - 0.1, 0.82 * sx, 1.0, gem, { bulge: 1 });
  const g = cv.cur;
  cv.glaze(H.X(gx) + 0.22, H.y + y + 0.35, 0.4 * sx, 0.36, '#ffb0a0', 0.5, { parts: [g] });
  cv.part({ ol: 'none', cast: false });
  const hx = cv.X(H.X(gx) - 0.28 * sx), hy = cv.Y(H.y + y - 0.5);
  cv.px(hx, hy, '#ffffff'); cv.px(hx - 1, hy, '#ffffff'); cv.px(hx, hy - 1, '#ffffff'); cv.px(hx - 1, hy + 1, '#ffe8e4');
}
