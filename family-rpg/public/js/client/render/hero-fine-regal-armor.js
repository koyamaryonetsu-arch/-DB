// 上の 職業の よろい（res 8）: すね当て・ひざ・こて・胸当て・草ずり・かた当て（6つの 形）
//   C: hero-fine-regal.js の kit（plate: 板  p2: ちがう 板  trim: ふち  under: 下の 服  gem  emb: しるし  scale: うろこ  fem）
import { fold } from './hero-fine-canvas.js';
import { edge, emblem, jewel, bez, lerp } from './hero-fine-regal-kit.js';

const SHEEN = '#ffffff';
// 光の 筋（みがいた 板）
const shine = (cv, x, y, rx, ry, id, a = 0.6, rot = 0) => cv.glaze(x, y, rx, ry, SHEEN, a, { parts: [id], rot });
// 腕や 足の じくに 直角の 線
function ringOf(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  return (t, w) => { const p = lerp(a, b, t); return [[p[0] - uy * w, p[1] + ux * w], [p[0] + uy * w, p[1] - ux * w]]; };
}
// うろこ（りゅうの よろい）
function scales(cv, x0, x1, y0, y1, id, d = 0.34) {
  let q = 0;
  for (let y = y0; y < y1; y += 0.95, q++) for (let x = x0 + (q % 2) * 0.62; x < x1; x += 1.24) cv.crease(bez([x - 0.62, y], [x, y + 0.95], [x + 0.62, y], 4), 0.12, -d, { parts: [id] });
}

// 板の もよう（うろこ、または 品ごとの もよう C.surf: hero-fine-gear-armor.js）
const surface = (cv, C, x0, x1, y0, y1, id, k) => { if (C.scale) scales(cv, x0, x1, y0, y1, id); else C.surf(cv, x0, x1, y0, y1, id, k); };

// ───────────── あし ─────────────
export function plateLeg(cv, G, L, P, C) {
  const f = C.fem, z = f ? 0.88 : 1, d = P.side ? P.facing : L.s || 1;
  G('leg');
  cv.part();
  cv.cap(L.hip[0], L.hip[1], 2.05 * z, L.knee[0], L.knee[1], 1.7 * z, C.under);
  // ももの 板
  const h0 = lerp(L.hip, L.knee, 0.3), h1 = lerp(L.hip, L.knee, 0.86);
  cv.part({ ol: 'line' });
  cv.cap(h0[0], h0[1], 2.05 * z, h1[0], h1[1], 1.8 * z, C.plate, { cap: false });
  // すね当て
  const k = L.knee, a = L.ankle;
  cv.part({ ol: 'line' });
  const g = cv.cur;
  cv.cap(k[0], k[1] + 0.2, 1.95 * z, a[0], a[1], 1.5 * z, C.plate, { cap0: false });
  const ring = ringOf(k, a);
  // まんなかの みね
  const m0 = lerp(k, a, 0.3), m1 = lerp(k, a, 1.05), mx = P.side ? d * 0.75 : 0.25 * d;
  if (!P.back) { cv.crease([[m0[0] + mx + 0.22, m0[1]], [m1[0] + mx + 0.22, m1[1]]], 0.16, -0.42, { parts: [g] }); cv.crease([[m0[0] + mx - 0.2, m0[1]], [m1[0] + mx - 0.2, m1[1]]], 0.16, 0.5, { parts: [g] }); }
  edge(cv, ring(0.97, 1.9), g, C.trim, 0.26);
  // ひざ
  cv.part({ ol: 'line' });
  cv.ell(k[0] + (P.side ? d * 0.35 : 0), k[1] - 0.1, 1.95 * z, 1.45, C.trim, { bulge: 0.9 });
  cv.part({ ol: 'soft' });
  const kn = cv.cur;
  cv.ell(k[0] + (P.side ? d * 0.4 : 0), k[1] - 0.15, 1.42 * z, 1.0, C.p2, { bulge: 1 });
  if (!P.back) shine(cv, k[0] - 0.4, k[1] - 0.5, 0.55, 0.32, kn, 0.7);
  // 鉄の くつ
  const [fx, fy] = L.foot;
  G('foot', L);
  cv.part({ ol: 'line' });
  const ft = cv.cur;
  if (P.side) {
    const q = P.facing;
    cv.poly([[fx - q * 1.75, fy - 1.75], [fx + q * 0.4, fy - 1.95], ...bez([fx + q * 0.9, fy - 1.5], [fx + q * 2.2, fy - 1.0], [fx + q * 2.75, fy + 0.5], 5), [fx + q * 2.7, fy + 0.7], [fx - q * 1.9, fy + 0.7]], C.plate, { n: 'sphere', cx: 0.7, cy: 0.8 });
    for (const u of [0.35, 1.15, 1.9]) cv.crease(bez([fx + q * (u - 0.35), fy - 1.7 + u * 0.4], [fx + q * (u + 0.25), fy - 0.8], [fx + q * u, fy + 0.4], 4), 0.14, -0.5, { parts: [ft] });
    edge(cv, [[fx - q * 1.9, fy + 0.5], [fx + q * 2.8, fy + 0.5]], ft, C.trim, 0.24);
  } else {
    cv.ell(fx, fy - 0.2, 1.95 * z, 1.28, C.plate, { bulge: 0.95 });
    if (!P.back) {
      for (const v of [-0.55, 0.05]) cv.crease(bez([fx - 1.9 * z, fy + v + 0.35], [fx, fy + v - 0.35], [fx + 1.9 * z, fy + v + 0.35], 5), 0.14, -0.5, { parts: [ft] });
      shine(cv, fx - 0.55, fy - 0.6, 0.6, 0.3, ft, 0.6);
    }
    edge(cv, bez([fx - 1.95 * z, fy + 0.35], [fx, fy + 1.4], [fx + 1.95 * z, fy + 0.35], 5), ft, C.trim, 0.26);
  }
  G('torso');
}

// ───────────── うで（upper: うしろむきで まえに かまえた うで） ─────────────
export function plateArm(cv, A, P, C, upper) {
  const f = C.fem, z = f ? 0.88 : 1;
  cv.part();
  const s = cv.cur;
  cv.cap(A.sh[0], A.sh[1], 1.72 * z, A.el[0], A.el[1], 1.5 * z, C.under);
  if (!upper) cv.cap(A.el[0], A.el[1], 1.5 * z, A.wr[0], A.wr[1], 1.3 * z, C.under);
  fold(cv, [[A.el[0] - 1.2, A.el[1] - 0.5], [A.el[0] + 1.2, A.el[1] - 0.7]], s, 0.36);
  // 二の腕の 板
  const u0 = lerp(A.sh, A.el, 0.34), u1 = lerp(A.sh, A.el, 0.8);
  cv.part({ ol: 'line' });
  const ua = cv.cur;
  cv.cap(u0[0], u0[1], 1.82 * z, u1[0], u1[1], 1.68 * z, C.plate, { cap: false });
  edge(cv, ringOf(A.sh, A.el)(0.78, 2.0), ua, C.trim, 0.2);
  if (upper) return;
  // こて: ひじの がわが ひろい
  const a = lerp(A.el, A.wr, 0.12), b = lerp(A.el, A.wr, 1.04), ring = ringOf(a, b);
  cv.part({ ol: 'line' });
  const g = cv.cur;
  cv.cap(a[0], a[1], 1.88 * z, b[0], b[1], 1.45 * z, C.plate, { cap: false });
  const c = lerp(a, b, 0.55);
  shine(cv, c[0] - 0.6 * z, c[1], 0.32, 1.1, g, 0.6);
  edge(cv, ring(0.1, 2.2), g, C.trim, 0.32);
  edge(cv, ring(0.95, 1.9), g, C.trim, 0.26);
  // ひじの 板
  cv.part({ ol: 'line' });
  cv.ell(A.el[0] + (P.side ? 0 : A.s * 0.3), A.el[1] - 0.1, 1.3 * z, 1.15, C.p2, { bulge: 1 });
}

// ───────────── からだ ─────────────
export function plateFront(cv, P, C) {
  const f = C.fem, back = P.back, X = (u) => 16 + u, q = f ? 0.9 : 1;
  // こしの 下の 服
  cv.part({ ol: 'line' });
  cv.poly([[X(-4.8 * q), 28], [X(4.8 * q), 28], [X(5.3 * q), 32.2], [X(-5.3 * q), 32.2]], C.under, { cx: 0.8 });
  // 草ずり: うしろの 段 → まえの 段
  for (const s of [-1, 1]) {
    cv.part({ ol: 'line' });
    const t2 = cv.cur;
    cv.poly([[X(s * 1.6), 29.0], [X(s * 5.3 * q), 28.7], [X(s * 6.9 * q), 32.6], [X(s * 5.0 * q), 34.6], [X(s * 2.5), 33.3]], C.plate, { n: 'row', cx: 0.8, cy: 0.4 });
    edge(cv, [[X(s * 6.9 * q), 32.5], [X(s * 5.0 * q), 34.45], [X(s * 2.4), 33.1]], t2, C.trim, 0.34);
    if (C.scale || C.surf) surface(cv, C, X(s * 4.2) - 2.6, X(s * 4.2) + 2.6, 30.2, 33.6, t2, 'fauld');
    else cv.crease([[X(s * 3.4), 29.4], [X(s * 4.7), 34.0]], 0.18, 0.4, { parts: [t2] });
    if (C.lite) continue;
    cv.part({ ol: 'line' });
    const t1 = cv.cur;
    cv.poly([[X(s * 1.4), 28.6], [X(s * 5.1 * q), 28.4], [X(s * 6.3 * q), 30.7], [X(s * 4.6 * q), 31.9], [X(s * 2.2), 31.2]], C.p2, { n: 'row', cx: 0.8, cy: 0.5 });
    edge(cv, [[X(s * 6.3 * q), 30.6], [X(s * 4.6 * q), 31.75], [X(s * 2.1), 31.0]], t1, C.trim, 0.28);
    shine(cv, X(s * 3.8 * q - 0.6), 29.7, 0.9, 0.45, t1, 0.5);
  }
  // まえだれ（ぬいとり）
  cv.part({ ol: 'line' });
  const tb = cv.cur;
  cv.poly([[X(-1.75), 28.8], [X(1.75), 28.8], [X(2.15), 34.2], [X(0), 36.0], [X(-2.15), 34.2]], C.tab, { cx: 0.7, cy: 0.2 });
  fold(cv, [[X(-0.9), 30.2], [X(-1.1), 34.2]], tb, 0.3);
  fold(cv, [[X(1.0), 30.2], [X(1.2), 34.2]], tb, 0.3);
  edge(cv, [[X(-1.85), 28.8], [X(-2.15), 34.1], [X(0), 35.85], [X(2.15), 34.1], [X(1.85), 28.8]], tb, C.trim, 0.3);
  if (!back && !C.lite) emblem(cv, C.tabE || 'spark', 16, 32.6, 0.95, C.trim, C.gem, { clip: tb, flat: true });
  // 胸当て
  cv.part({ ol: 'line' });
  const id = cv.cur;
  const R = f ? [[4.6, 20.9], [5.7, 22.3], [5.35, 24.7], [4.1, 27.0], [4.35, 28.9]] : [[5.0, 20.9], [6.3, 22.3], [5.95, 24.9], [4.75, 27.3], [4.9, 28.9]];
  cv.poly([...R.map(([u, v]) => [X(u), v]), ...R.map(([u, v]) => [X(-u), v]).reverse()], C.plate, { n: 'sphere', sph: [15.6, 24.0, 6.6, 6.6], cx: 0.86, cy: 0.8 });
  if (C.scale || C.surf) surface(cv, C, 10, 22, C.scale ? 25.4 : 21.6, 28.4, id, back ? 'back' : 'chest');
  if (!back) {
    // 胸の 2つの ふくらみの 下の 線・腹の 板
    for (const s of [-1, 1]) {
      const p = bez([X(s * 5.6 * q), 24.6], [X(s * 3.0), 27.2], [X(0), 26.3], 7);
      cv.crease(p, 0.2, -0.6, { parts: [id] });
      cv.crease(p.map(([x, y]) => [x, y - 0.4]), 0.16, 0.4, { parts: [id] });
    }
    cv.crease([[X(0.12), 21.6], [X(0.12), 28.6]], 0.14, -0.36, { parts: [id] });
    shine(cv, X(-2.9 * q), 23.7, 0.62, 1.7, id, 0.72, 0.5);
    shine(cv, X(3.6 * q), 24.1, 0.36, 1.0, id, 0.42, 0.5);
    // 金の えりぐり → V
    edge(cv, bez([X(-5.5 * q), 21.6], [X(-3.2), 24.6], [X(0), 25.2], 7), id, C.trim, 0.34);
    edge(cv, bez([X(5.5 * q), 21.6], [X(3.2), 24.6], [X(0), 25.2], 7), id, C.trim, 0.34);
    if (C.emb) emblem(cv, C.emb, 16, 24.7, C.tier > 3 ? 2.05 : C.tier > 1 ? 1.8 : 1.45, C.trim, C.gem);
  } else {
    cv.crease([[16, 21.4], [16, 28.6]], 0.22, -0.5, { parts: [id] });
    for (const s of [-1, 1]) cv.crease(bez([X(s * 5), 23.0], [X(s * 2.6), 25.4], [X(s * 0.6), 25.0], 5), 0.18, -0.4, { parts: [id] });
  }
  // こしの おび
  cv.part({ ol: 'line' });
  cv.poly([[X(-4.95 * q), 28.2], [X(4.95 * q), 28.2], [X(5.1 * q), 29.5], [X(-5.1 * q), 29.5]], C.trim, { n: 'bevel', bw: 0.4, bs: 0.9 });
  if (!back) { cv.part({ ol: 'line' }); cv.poly([[X(0), 27.6], [X(1.7), 28.8], [X(0), 30.4], [X(-1.7), 28.8]], C.trim, { n: 'bevel', bw: 0.5, bs: 0.95 }); jewel(cv, 16, 28.9, 0.62, 0.7, C.gem); }
  // のど当て
  if (!back) {
    cv.part({ ol: 'line' });
    const c = cv.cur;
    cv.poly([[X(-3.5), 20.0], [X(3.5), 20.0], [X(4.1), 21.5], [X(1.6), 22.5], [X(0), 22.9], [X(-1.6), 22.5], [X(-4.1), 21.5]], C.p2, { n: 'sphere', cx: 0.8, cy: 0.7 });
    edge(cv, [[X(-4.1), 21.4], [X(-1.6), 22.35], [X(0), 22.75], [X(1.6), 22.35], [X(4.1), 21.4]], c, C.trim, 0.26);
  }
}
export function plateSide(cv, P, C) {
  const X = P.X, f = C.fem, w = f ? -0.25 : 0;
  cv.part({ ol: 'line' });
  cv.poly([[X(-3.0), 28], [X(2.8), 28], [X(3.0), 32], [X(-3.3), 32]], C.under, { cx: 0.8 });
  // 草ずり
  for (const [v, m, h] of C.lite ? [[0, C.plate, 33.8]] : [[0, C.plate, 34.2], [1, C.p2, 31.8]]) {
    cv.part({ ol: 'line' });
    const t = cv.cur, o = v ? -0.35 : 0;
    cv.poly([[X(-3.1), 28.7], [X(2.9), 28.7], [X(3.9 + o), h - 1.6], [X(2.2), h - 0.4], [X(-0.2), h], [X(-2.7), h - 0.4], [X(-4.3 - o), h - 1.6]], m, { cx: 0.82, cy: 0.4 });
    edge(cv, [[X(3.9 + o), h - 1.7], [X(2.2), h - 0.55], [X(-0.2), h - 0.15], [X(-2.7), h - 0.55], [X(-4.3 - o), h - 1.7]], t, C.trim, 0.32);
    if (!v && (C.scale || C.surf)) surface(cv, C, 11.6, 20.4, 30.6, h - 0.8, t, 'fauld');
    for (const u of [-1.4, 1.2]) cv.crease([[X(u * 0.9), 29.4], [X(u * 1.2), h - 0.5]], 0.17, -0.5, { parts: [t] });
  }
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly([[X(1.4), 20.8], [X(-2.4), 20.8], [X(-3.4 - w), 22.4], [X(-3.3 - w), 25.4], [X(-2.9 - w), 28.8], [X(2.7 + w), 28.8], [X(3.0 + w), 26.8], [X(3.75), 24.8], [X(3.4), 22.6], [X(2.4), 21.4]], C.plate, { n: 'sphere', sph: [X(0.2) - 0.8, 24, 4.4, 6.4], cx: 0.85, cy: 0.8 });
  if (C.scale || C.surf) surface(cv, C, 12, 20, C.scale ? 25.8 : 21.8, 28.4, id, 'chest');
  cv.crease(bez([X(3.6), 25.6], [X(1.4), 27.0], [X(-0.4), 25.6], 6), 0.2, -0.55, { parts: [id] });
  cv.crease([[X(2.9), 27.8], [X(-2.8), 28.0]], 0.16, -0.5, { parts: [id] });
  shine(cv, X(1.9) - 0.3, 23.6, 0.45, 1.3, id, 0.7);
  edge(cv, bez([X(1.0), 21.0], [X(1.6), 24.4], [X(3.7), 25.0], 6), id, C.trim, 0.32);
  if (C.emb) emblem(cv, C.emb, X(2.8), 24.3, 1.5, C.trim, C.gem, { clip: id, sx: 0.55 });
  cv.part({ ol: 'line' });
  cv.poly([[X(-3.1 - w), 28.2], [X(2.95 + w), 28.2], [X(3.05 + w), 29.5], [X(-3.2 - w), 29.5]], C.trim, { n: 'bevel', bw: 0.4, bs: 0.9 });
  jewel(cv, X(2.35), 28.85, 0.42, 0.56, C.gem);
}
export function gorgetSide(cv, P, C) {
  const X = P.X;
  cv.part({ ol: 'line' });
  const c = cv.cur;
  cv.poly([[X(1.9), 19.9], [X(-2.5), 19.8], [X(-3.0), 21.6], [X(0.4), 22.4], [X(2.6), 22.2]], C.p2, { cx: 0.8, cy: 0.6 });
  edge(cv, [[X(-3.0), 21.5], [X(0.4), 22.25], [X(2.6), 22.05]], c, C.trim, 0.26);
}

// ───────────── かた当て ─────────────
// kind: dome（かさねた まる） wing（はね） horn（つの） spike（とげ） flare（はねあげた 板） epaulet（房つき） crystal（結晶）
export { shine, scales, ringOf };
export function pauldron(cv, P, A, C) {
  if (P.side && !A.near) return;
  const K = C.pad, z = K.size || 1, side = P.side, s = side ? -P.facing : A.s; // s: そとがわ（よこむきは うしろ）
  const x0 = A.sh[0], y0 = A.sh[1];
  const cx = side ? x0 : x0 + s * 0.95 * z, cy = y0 - 0.95;
  const T = (l) => l.map(([u, v]) => [cx + u * s * z, cy + v * z]);
  const m = K.right && A.s * (P.back ? -1 : 1) > 0 && !side ? K.right : C.plate, tr = C.trim;
  if (K.kind === 'epaulet') {
    // 房 → 台
    cv.part({ ol: 'line' });
    const fr = cv.cur;
    cv.poly(T([[-2.0, 0.4], [2.6, 0.3], [2.9, 2.9], [1.6, 3.3], [0.2, 3.1], [-1.4, 2.7]]), tr, { cx: 0.7, cy: 0.3, bias: -0.12 });
    for (let i = 0; i < 6; i++) cv.crease(T([[-1.5 + i * 0.8, 0.9], [-1.3 + i * 0.84, 3.3]]), 0.13, -0.6, { parts: [fr] });
    cv.part({ ol: 'line' });
    cv.ell(cx + s * 0.25 * z, cy + 0.1, 2.75 * z, 1.35 * z, tr, { bulge: 0.95 });
    cv.part({ ol: 'soft' });
    cv.ell(cx + s * 0.25 * z, cy - 0.05, 1.9 * z, 0.8 * z, C.p2, { bulge: 0.9 });
    jewel(cv, cx + s * 0.3, cy, 0.5, 0.5, C.gem);
    return;
  }
  // うしろに 立つ かざり
  if (K.kind === 'wing') {
    const F = side ? [[-0.6, -1.0, 0.8, -5.2, 0.8], [0.6, -0.8, 2.6, -4.4, 0.85], [1.6, -0.2, 4.0, -2.9, 0.85], [2.0, 0.6, 4.8, -0.9, 0.8]]
      : [[0.2, -1.2, 2.0, -5.0, 0.85], [1.3, -0.9, 3.7, -4.0, 0.9], [2.0, -0.2, 4.9, -2.4, 0.9], [2.4, 0.7, 5.2, -0.5, 0.8]];
    for (const [a, b, c, d, r] of F) {
      cv.part({ ol: 'line' });
      const id = cv.cur;
      cv.lock([cx + a * s * z, cy + b * z], [cx + ((a + c) / 2 + 0.5) * s * z, cy + ((b + d) / 2 + 0.5) * z], [cx + c * s * z, cy + d * z], r * z, 0.16, C.p2);
      cv.crease(T([[a, b], [(a + c) / 2 + 0.35, (b + d) / 2 + 0.3], [c, d]]), 0.12, -0.4, { parts: [id] });
    }
  } else if (K.kind === 'horn') {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    const h = side ? [[-0.4, -1.0], [1.0, -3.6], [-0.4, -5.8]] : [[1.0, -0.8], [4.4, -2.0], [3.6, -5.8]];
    cv.lock([cx + h[0][0] * s * z, cy + h[0][1] * z], [cx + h[1][0] * s * z, cy + h[1][1] * z], [cx + h[2][0] * s * z, cy + h[2][1] * z], 1.15 * z, 0.16, C.horn);
    for (const t of [0.25, 0.45, 0.65]) { const p = bez(...h.map(([u, v]) => [cx + u * s * z, cy + v * z]), 10)[Math.round(t * 10)]; cv.crease([[p[0] - 1.1, p[1] + 0.25], [p[0] + 1.1, p[1] - 0.15]], 0.13, -0.5, { parts: [id] }); }
  } else if (K.kind === 'crystal') {
    for (const [a, b, c, d, w] of side ? [[0.9, -0.4, 2.8, -4.0, 0.8], [-0.6, -0.8, -0.2, -5.2, 0.95], [1.8, 0.4, 4.0, -1.8, 0.7]] : [[1.9, 0.2, 4.6, -1.6, 0.75], [0.2, -0.8, 1.4, -5.2, 0.95], [1.2, -0.5, 3.5, -4.0, 0.9]]) {
      cv.part({ ol: 'line' });
      const id = cv.cur, L = Math.hypot(c - a, d - b), nx = -(d - b) / L, ny = (c - a) / L, e = 0.7;
      cv.poly(T([[a - nx * w, b - ny * w], [a + (c - a) * e - nx * w * 0.8, b + (d - b) * e - ny * w * 0.8], [c, d], [a + (c - a) * e + nx * w * 0.8, b + (d - b) * e + ny * w * 0.8], [a + nx * w, b + ny * w]]), C.gem2 || C.gem, { n: 'bevel', bw: w * 0.8, bs: 0.8 });
      cv.crease(T([[a, b], [c, d]]), 0.1, 0.4, { parts: [id] });
    }
  }
  if (K.kind === 'flare') {
    // はねあげた 板（うちから そとへ 3まい）
    for (const [i, q] of [[0, 1], [1, 0.8], [2, 0.58]]) {
      cv.part({ ol: 'line' });
      const id = cv.cur, m2 = i === 1 ? C.p2 : m;
      const pts = side ? [[-2.4, -0.6], [-1.2, -1.9], [1.0, -2.6], [3.2 * q + 0.8, -3.4 * q - 0.2], [3.0 * q, 0.6], [1.4, 2.6 * q], [-1.2, 2.5 * q]]
        : [[-2.3, -1.2], [0, -1.9], [2.6 * q, -2.8 * q], [5.0 * q, -4.6 * q], [4.3 * q, -1.2], [3.0 * q, 1.8 * q], [0.4, 2.7 * q], [-1.9, 1.7 * q]];
      cv.poly(T(pts), m2, { n: 'sphere', cx: 0.85, cy: 0.85 });
      edge(cv, T(side ? [pts[3], pts[4], pts[5], pts[6]] : [pts[3], pts[4], pts[5], pts[6], pts[7]]), id, tr, 0.36);
    }
    jewel(cv, cx + s * 0.2, cy - 0.1, 0.62, 0.7, C.gem, null, tr);
    return;
  }
  // かさねた 板: 下から 上へ
  const n = K.lames ?? (C.lite ? 1 : 2);
  for (let i = n; i > 0; i--) {
    cv.part({ ol: 'line' });
    const id = cv.cur, ex = cx + (side ? 0 : s * 0.32 * i), ey = cy + 1.15 * i * z;
    cv.ell(ex, ey, (2.75 - i * 0.2) * z, 1.55 * z, i % 2 ? C.p2 : m, { bulge: 0.9 });
    edge(cv, bez([ex - 2.8 * z, ey + 0.5 * z], [ex, ey + 2.3 * z], [ex + 2.8 * z, ey + 0.5 * z], 7), id, tr, 0.26);
  }
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.ell(cx, cy, 2.95 * z, 2.35 * z, m, { bulge: 1 });
  if (C.scale || C.surf) surface(cv, C, cx - 3, cx + 3, cy - (C.scale ? 0.6 : 1.8), cy + 1.6, id, 'pad');
  shine(cv, cx - 1.1 * z, cy - 1.0 * z, 0.95 * z, 0.5 * z, id, 0.8, -0.4);
  edge(cv, bez([cx - 3.0 * z, cy + 0.35 * z], [cx, cy + 3.3 * z], [cx + 3.0 * z, cy + 0.35 * z], 9), id, tr, 0.42);
  if (K.kind === 'spike') {
    for (const [a, b, c, d] of side ? [[-1.4, -1.4, -1.6, -4.0], [0.4, -1.9, 1.0, -4.8], [2.0, -1.0, 3.6, -3.2]] : [[-0.6, -1.9, 0.0, -4.4], [1.2, -1.6, 2.8, -4.6], [2.4, -0.4, 5.0, -2.4]]) {
      cv.part({ ol: 'line' });
      cv.lock([cx + a * s * z, cy + b * z], [cx + (a * 0.45 + c * 0.55) * s * z, cy + ((b + d) / 2) * z], [cx + c * s * z, cy + d * z], 0.85 * z, 0.12, C.horn);
    }
  }
  if (!C.lite && (K.kind === 'dome' || K.kind === 'wing')) jewel(cv, cx + (side ? 0 : s * 0.3), cy + 0.25, 0.66, 0.7, C.gem, null, tr);
}
