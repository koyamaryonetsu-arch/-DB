// こまかい 羽織・マント・たかい えり・こしの 刀（道着・はかま・背広・作業服の 職業）。hero-fine-wear.js から
//   かたに はおった コートの ように、まえが ひらいて うら地が 見える。うしろは 大きく ひろがって、せなかに 紋
import { bez, fold, trim, tone, gem6, cloth6, gold, silver, dark6, white6, glow6, sx, ball, glint, starPts } from './hero-fine-wear-kit.js';
import { pleat } from './hero-fine-wear-body.js';

// ───────────── すその もよう ─────────────
// hem: すその 点（ひだり → みぎ）  id: ぬる パーツ  h: たかさ
const FL = [cloth6('#c8241c'), cloth6('#f0701c'), cloth6('#ffc83a')], FH = [cloth6('#f0701c'), cloth6('#ffb42a'), white6('#fff6c8', '#e8a030')];
const IC = [cloth6('#2a6ad8'), cloth6('#5ab4f4'), white6('#eafaff', '#6aa8e0')];
function hemPattern(cv, hem, id, kind, h, C) {
  const x0 = Math.min(hem[0][0], hem[hem.length - 1][0]), x1 = Math.max(hem[0][0], hem[hem.length - 1][0]);
  const sorted = [...hem].sort((a, b) => a[0] - b[0]);
  const yAt = (x) => { for (let i = 0; i + 1 < sorted.length; i++) if (x <= sorted[i + 1][0]) { const a = sorted[i], b = sorted[i + 1]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); } return sorted[sorted.length - 1][1]; };
  if (kind === 'flame' || kind === 'icefire') {
    // ほのおの した（3だん）。icefire: ひだり半分は ほのお、みぎ半分は こおりの とがり
    const n = Math.max(5, Math.round((x1 - x0) / 1.55)), w = (x1 - x0) / n, mid = (x0 + x1) / 2;
    for (let t = 0; t < 3; t++) {
      const k = [1, 0.68, 0.36][t];
      for (const half of kind === 'icefire' ? [0, 1] : [0]) {
        const pts = [];
        for (let i = 0; i <= n; i++) {
          const x = x0 + i * w, cold = kind === 'icefire' && x + w * 0.4 > mid;
          if (kind === 'icefire' && (cold ? 1 : 0) !== half) continue;
          const pk = h * k * (0.62 + 0.38 * (((i * 37) % 5) / 4)), y = yAt(x);
          if (cold) pts.push([x, y - pk * 0.2], [x + w * 0.42, y - pk], [x + w * 0.6, y - pk * 0.34], [x + w * 0.78, y - pk * 0.72]);
          else pts.push([x, y - pk * 0.22], [x + w * 0.16, y - pk * 0.5], [x + w * 0.62, y - pk], [x + w * 0.5, y - pk * 0.56], [x + w * 0.8, y - pk * 0.3]);
        }
        if (pts.length < 3) continue;
        const a = pts[0], b = pts[pts.length - 1];
        cv.part({ ol: t ? 'none' : 'soft', clip: id, cast: false });
        cv.poly([[a[0] - (half ? 0 : 0.8), yAt(a[0]) + 1.2], ...pts, [b[0] + 0.8, yAt(b[0]) + 1.2]], (half || C.cold ? IC : C.hot ? FH : FL)[t], { cx: 0.4, cy: 0.3 });
      }
    }
    return;
  }
  if (kind === 'wave') {
    // なみ（白い ふちの うねり 2だん）
    for (const [dy, r, m] of [[1.9, 0.3, C.hemM || white6()], [1.05, 0.2, C.trim || silver()]]) {
      const p = [];
      const n = Math.max(2, Math.round((x1 - x0) / 3.2)), N = n * 6;
      for (let i = 0; i <= N; i++) { const x = x0 + ((x1 - x0) * i) / N; p.push([x, yAt(x) - dy - Math.abs(Math.sin((i / 6) * Math.PI)) * 0.95]); }
      cv.part({ ol: 'none', clip: id, cast: false });
      cv.stroke(p, r, m, { n: [-0.1, -0.3] });
    }
    return;
  }
  if (kind === 'stars') {
    for (let i = 0; i < 6; i++) { const x = x0 + ((x1 - x0) * (i + 0.6)) / 6.2, y = yAt(x) - 2.0 - (i % 2) * 1.5; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(starPts(x, y, i % 2 ? 0.62 : 0.86), C.hemM || gold(), { n: [-0.3, -0.4] }); }
  }
  if (kind === 'circuit') {
    // ひかる 回路（ホログラムの マント）
    const g = C.hemM;
    for (let i = 0; i < 5; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / 5, y = yAt(x), t = 3.6 + ((i * 7) % 4) * 1.5, d = i % 2 ? 0.9 : -0.9;
      cv.part({ ol: 'none', clip: id, cast: false });
      cv.stroke([[x, y], [x, y - t * 0.5], [x + d, y - t * 0.7], [x + d, y - t]], 0.14, g, { n: [0, 0] });
      ball(cv, x + d, y - t, 0.36, g);
    }
  }
  if (kind === 'band') {
    cv.part({ ol: 'none', clip: id, cast: false });
    cv.stroke(sorted.map(([x, y]) => [x, y - 1.7]), 0.44, C.hemM, { n: [-0.05, -0.2] });
    trim(cv, sorted.map(([x, y]) => [x, y - 2.45]), id, C.trim || gold(), 0.15);
  }
}
const edgeTrim = (cv, hem, id, C, r = 0.26) => { if (C.trim) trim(cv, hem.map(([x, y]) => [x, y - 0.4]), id, C.trim, r); };

// ───────────── マント・はおった コート ─────────────
export function cape(cv, P, C, where) {
  const L = C.len, w = C.w * (P.fem ? 0.95 : 1), m = C.m, X = P.X;
  if (where === 'behind') {
    // うら地（あしの 左右に 見える）
    const hem = [-w, -w * 0.78, -w * 0.5, -w * 0.24, 0, w * 0.24, w * 0.5, w * 0.78, w].map((u, i) => [16 + u, L + (i % 2 ? 0.2 : -0.2) - (Math.abs(u) > w * 0.95 ? 0.8 : 0)]);
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[10.6, 21], [21.4, 21], [16 + w * 0.86, 30], ...hem.slice().reverse(), [16 - w * 0.86, 30]], C.inner, { cx: 0.5, cy: 0.1, bias: -0.08 });
    for (const u of [-0.82, -0.6, -0.34, 0.34, 0.6, 0.82]) pleat(cv, id, [[16 + u * w * 0.66, 26], [16 + u * w * 0.9, 33], [16 + u * w, L]], 0.36);
    if (C.hem === 'flame' || C.hem === 'icefire') hemPattern(cv, hem, id, C.hem, 3.6, C);
    for (const s of [-1, 1]) { cv.part({ ol: 'none', clip: id }); cv.stroke([[16 + s * w * 0.7, 25], [16 + s * w * 0.93, 32], [16 + s * w * 1.02, L]], 0.5, m, { n: [s * 0.25, -0.15] }); }
    edgeTrim(cv, hem, id, C, 0.22);
    return;
  }
  if (where === 'back') {
    const hem = [-w, -w * 0.76, -w * 0.5, -w * 0.25, 0, w * 0.25, w * 0.5, w * 0.76, w].map((u, i) => [16 + u, L + (i % 2 ? 0.3 : -0.2) - (Math.abs(u) > w * 0.95 ? 0.9 : 0)]);
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[10.5, 20.6], [21.5, 20.6], [22.7, 22.2], [16 + 6.7, 25], [16 + w * 0.86, 31], [16 + w * 1.02, L - 2.4], ...hem.slice().reverse(), [16 - w * 1.02, L - 2.4], [16 - w * 0.86, 31], [16 - 6.7, 25], [9.3, 22.2]], m, { cx: 0.78, cy: 0.22 });
    const flatC = C.mon ? 0.7 : 1;
    for (const [u, d] of [[-0.74, 0.42], [-0.42, 0.5], [0.42, 0.52], [0.76, 0.44]]) pleat(cv, id, bez([16 + u * 5.4, 23.4], [16 + u * w * 0.92, 29], [16 + u * w * 1.05, L + 0.2]), d);
    pleat(cv, id, bez([16.2, C.mon ? 29.5 : 23.6], [16.1, 32], [16.3, L + 0.2]), 0.44 * flatC);
    for (const s of [-1, 1]) fold(cv, bez([16 + s * 4.6, 21.8], [16 + s * 2.8, 22.9], [16 + s * 0.8, 23.2]), id, 0.26);
    hemPattern(cv, hem, id, C.hem, 4.6, C);
    edgeTrim(cv, hem, id, C, 0.28);
    if (C.mon) C.mon(cv, 16, 26.0, C.monR || 3.2, id);
    if (C.pads) for (const s of [-1, 1]) pad(cv, 16 + s * 5.5, 21.5, s, C);
    collarBack(cv, C);
    return;
  }
  // よこ: うしろへ なびく。まえの はしに うら地
  const hem = [[-2.0 - w * 0.86, L - 1.0], [-2.0 - w * 0.66, L + 0.1], [-2.0 - w * 0.46, L - 0.3], [-2.0 - w * 0.26, L + 0.15], [-2.0 - w * 0.04, L - 0.7]].map(([u, v]) => [X(u), v]);
  cv.part({ ol: 'line' });
  cv.poly([[X(0.9), 21], [X(-2.4), 21.2], [X(-4.4), L - 3], [X(-3.4), L - 0.6], [X(-0.8), L - 1.4]], C.inner, { cx: 0.6 });
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly([[X(1.0), 20.6], [X(-2.8), 20.8], [X(-4.3), 24.2], [X(-2.2 - w * 0.56), L - 5], ...hem.slice(), [X(-1.6), 30]], m, { cx: 0.82, cy: 0.24 });
  for (const [a, b, d] of [[-1.8, -2.0 - w * 0.2, 0.42], [-2.6, -2.0 - w * 0.42, 0.48], [-3.2, -2.0 - w * 0.64, 0.42]]) pleat(cv, id, bez([X(a), 23], [X((a + b) / 2 - 0.2), 29], [X(b), L]), d);
  hemPattern(cv, hem, id, C.hem, 3.8, C);
  edgeTrim(cv, hem, id, C, 0.26);
}
// かたかざり（2まいの いた。ふちどり・びょう）
function pad(cv, x, y, s, C) {
  const m = C.pads;
  if (C.padSoft) { cv.part({ ol: 'line' }); const p = cv.cur; cv.ell(x, y + 0.2, 2.1, 1.35, m, { bulge: 0.85 }); trim(cv, bez([x - 2.2, y + 0.5], [x, y + 1.7], [x + 2.2, y + 0.5]), p, C.trim || gold(), 0.2); return; }
  const Q = (l) => l.map(([u, v]) => [x + u * (s || 1), y + v]);
  cv.part({ ol: 'line' });
  cv.poly(Q([[-1.5, 0.2], [1.6, 0.1], [2.55, 1.5], [2.3, 2.7], [0.9, 2.1], [-1.2, 1.7]]), m, { n: 'bevel', bw: 0.6, bs: 0.8 });
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly(Q([[-2.0, 0.2], [-1.4, -0.9], [0.2, -1.4], [1.7, -0.8], [2.5, 0.6], [2.2, 1.4], [0.6, 0.9], [-1.7, 0.9]]), m, { n: 'sphere', cx: 0.85, cy: 0.8 });
  trim(cv, Q([[2.3, 1.2], [0.6, 0.65], [-1.7, 0.65]]), id, C.padLine || C.trim || gold(), 0.19);
  if (C.padGem) { cv.part({ ol: 'line' }); ball(cv, x + 0.3 * (s || 1), y - 0.3, 0.55, C.padGem); }
}
// まえ: かたに はおった ところ（うでの 上。手は あとで かく）
export function drape(cv, P, C) {
  const m = C.m, X = P.X, b = P.bob || 0;
  if (P.back) return;
  if (P.side) {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[X(1.2), 20.7], [X(-2.4), 20.7], [X(-3.8), 23.6], [X(-4.8), 28.4], [X(-3.4), 29.2], [X(-1.4), 28.4], [X(0.2), 26.6], [X(1.7), 24.8], [X(2.0), 22.4]].map(([x, y]) => [x, y + b]), m, { cx: 0.8, cy: 0.35 });
    pleat(cv, id, bez([X(-1.0), 22.8], [X(-2.0), 25.6], [X(-3.0), 28.8]), 0.4);
    fold(cv, bez([X(1.2), 22.6], [X(0.4), 24.6], [X(-1.0), 26.4]), id, 0.32);
    trim(cv, [[X(1.75), 24.6], [X(0.2), 26.35], [X(-1.4), 28.15], [X(-3.4), 28.95]], id, C.trim || C.inner, 0.24);
    if (C.pads) pad(cv, X(-0.6), 21.6 + b, P.facing, C);
    return;
  }
  const f = P.fem ? 0.93 : 1, yB = C.drapeLen || 34.4;
  for (const s of [-1, 1]) {
    const Q = (l) => l.map(([u, v]) => [16 + s * u * f, v]);
    // ひるがえった うら地
    cv.part({ ol: 'line' });
    cv.poly(Q([[3.7, 21.2], [5.4, 21.6], [6.6, 28], [7.4, yB], [5.7, yB - 0.6], [5.0, 28]]), C.inner, { cx: 0.4, bias: -0.04 });
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(Q([[3.4, 20.4], [5.7, 20.5], [7.3, 22.4], [7.7, 26], [8.3, 30], [9.0, yB - 0.6], [8.2, yB + 0.2], [6.9, yB - 0.1], [6.2, 28.5], [5.4, 24.4], [4.1, 22.2]]), m, { cx: 0.7, cy: 0.25 });
    pleat(cv, id, bez(Q([[5.8, 23.4]])[0], Q([[6.8, 28]])[0], Q([[7.7, yB]])[0]), 0.38);
    trim(cv, Q([[4.0, 22.1], [5.35, 24.4], [6.15, 28.5], [6.85, yB]]), id, C.trim || C.inner, 0.24);
    if (C.pads) pad(cv, 16 + s * 6.0 * f, 21.5, s, C);
  }
  // むなもとの くさり
  if (C.chain) { cv.part({ ol: 'none' }); cv.stroke(bez([16 - 4.0 * f, 22.5], [16, 24.4], [16 + 4.0 * f, 22.5]), 0.2, C.chain, { n: [-0.1, -0.4] }); for (const s of [-1, 1]) { cv.part({ ol: 'line' }); ball(cv, 16 + s * 3.9 * f, 22.4, 0.62, C.chain); } }
}
// たかく たった えり（あたまの 下で、あごの 左右に 見える）
export function collarFront(cv, P, C) {
  const H = C.collar, inn = C.collarIn || C.inner, X = P.X;
  if (!H) return;
  if (P.side) {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[X(1.5), 22.4], [X(-2.6), 22.2], [X(-4.6), 18.6], [X(-2.6), 18.2], [X(0.4), 20.0], [X(1.9), 20.6]], H, { cx: 0.6, cy: 0.4 });
    trim(cv, [[X(-4.5), 18.8], [X(-2.6), 18.45], [X(0.4), 20.25], [X(1.8), 20.8]], id, C.trim || inn, 0.24);
    return;
  }
  const f = P.fem ? 0.93 : 1;
  for (const s of [-1, 1]) {
    const Q = (l) => l.map(([u, v]) => [16 + s * u * f, v]);
    cv.part({ ol: 'line' });
    cv.poly(Q([[1.3, 22.9], [4.6, 21.9], [7.2, 17.6], [5.4, 18.2], [3.0, 19.6], [1.9, 20.8]]), inn, { n: [s * 0.35, -0.05] });
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(Q([[1.3, 22.9], [2.1, 22.2], [4.4, 21.0], [6.4, 18.4], [7.4, 17.4], [7.2, 19.6], [5.5, 22.4], [2.6, 23.6]]), H, { n: [s * 0.3, 0.05] });
    trim(cv, Q([[2.1, 22.3], [4.4, 21.1], [6.4, 18.5], [7.3, 17.5]]), id, C.trim || inn, 0.24);
  }
}
function collarBack(cv, C) {
  const H = C.collar;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (H) { cv.poly([[11.2, 22.4], [10.0, 18.2], [12.4, 18.7], [16, 19.1], [19.6, 18.7], [22.0, 18.2], [20.8, 22.4], [16, 23.1]], H, { cx: 0.8, cy: 0.4 }); trim(cv, [[10.1, 18.5], [12.4, 19.0], [16, 19.4], [19.6, 19.0], [21.9, 18.5]], id, C.trim || C.inner, 0.26); return; }
  cv.poly([[11.4, 20.2], [20.6, 20.2], [21.4, 21.6], [18.8, 22.3], [16, 22.6], [13.2, 22.3], [10.6, 21.6]], C.m, { cx: 0.7, cy: 0.5, bias: 0.05 });
  if (C.trim) trim(cv, [[10.7, 21.45], [13.2, 22.1], [16, 22.4], [18.8, 22.1], [21.3, 21.45]], id, C.trim, 0.18);
}

// ───────────── 羽織 ─────────────
// C: { m, tex, edge（えり）, trim, inner, hem, len, mon }
export function haori(cv, P, C) {
  const L = C.len || 36.6, X = P.X, f = P.fem ? 0.94 : 1, tex = C.tex ? C.tex(cv.k) : null;
  if (P.side) {
    const hem = [[-7.0, L - 0.9], [-5.4, L + 0.1], [-3.4, L - 0.2], [-1.4, L + 0.2], [1.0, L - 0.2]].map(([u, v]) => [X(u), v]);
    cv.part({ ol: 'line' });
    cv.poly([[X(1.2), 24], [X(1.7), 28.4], [X(2.7), L - 0.6], [X(0.4), L - 0.2], [X(0.6), 26]], C.inner, { cx: 0.4 });
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[X(0.8), 20.5], [X(-2.4), 20.5], [X(-3.6), 22.6], [X(-3.7), 28], [X(-5.3), 32.4], ...hem, [X(1.2), 28.4], [X(1.4), 23.4]], C.m, { cx: 0.82, cy: 0.2, tex });
    for (const [a, b] of [[-0.8, -2.0], [-2.0, -4.6]]) pleat(cv, id, bez([X(a), 23.4], [X((a + b) / 2), 29], [X(b), L]), tex ? 0.26 : 0.4);
    hemPattern(cv, hem, id, C.hem, 3.6, C);
    edgeTrim(cv, hem, id, C);
    lapel(cv, bez([X(0.8), 20.5], [X(1.6), 24.5], [X(1.1), L - 0.1]), C, id);
    if (C.crest) C.crest(cv, X(-1.4), 23.6, 0.95, id);
    return;
  }
  if (P.back) {
    const w = 7.9 * f, hem = [-w, -w * 0.74, -w * 0.48, -w * 0.22, 0, w * 0.22, w * 0.48, w * 0.74, w].map((u, i) => [16 + u, L + (i % 2 ? 0.25 : -0.2) - (Math.abs(u) > w * 0.95 ? 0.8 : 0)]);
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[16 - 5.4 * f, 20.4], [16 + 5.4 * f, 20.4], [16 + 6.5 * f, 22.4], [16 + 5.9 * f, 25], [16 + 6.0 * f, 29], ...hem.slice().reverse(), [16 - 6.0 * f, 29], [16 - 5.9 * f, 25], [16 - 6.5 * f, 22.4]], C.m, { cx: 0.82, cy: 0.2, tex });
    for (const u of [-0.66, 0.66]) pleat(cv, id, bez([16 + u * 5.4, 24], [16 + u * 6.6, 30], [16 + u * w, L]), tex ? 0.26 : 0.42);
    cv.crease([[16, 28.6], [16, L]], 0.18, -0.44, { parts: [id] });
    hemPattern(cv, hem, id, C.hem, 4.4, C);
    edgeTrim(cv, hem, id, C);
    if (C.mon) C.mon(cv, 16, 25.0, C.monR || 2.9, id);
    cv.part({ ol: 'line' });
    const c = cv.cur;
    cv.poly([[12.0, 20.0], [20.0, 20.0], [19.4, 21.6], [16, 22.1], [12.6, 21.6]], C.edge, { cx: 0.7, cy: 0.4 });
    if (C.lapLine) trim(cv, [[12.5, 21.4], [16, 21.9], [19.5, 21.4]], c, C.lapLine, 0.15);
    return;
  }
  for (const s of [-1, 1]) {
    const Q = (l) => l.map(([u, v]) => [16 + s * u * f, v]);
    cv.part({ ol: 'line' });
    cv.poly(Q([[2.3, 27], [4.4, 29], [5.2, L - 0.1], [2.2, L - 0.4]]), C.inner, { cx: 0.4 });
    const hem = Q([[3.4, L + 0.2], [4.9, L - 0.2], [6.5, L + 0.15], [8.0, L - 0.7]]);
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([...Q([[1.6, 20.5], [5.3, 20.7], [6.4, 22.5], [5.9, 25], [6.0, 29]]), ...hem.slice().reverse(), ...Q([[2.7, 29], [2.4, 24]])], C.m, { cx: 0.72, cy: 0.2, tex });
    pleat(cv, id, bez(Q([[4.2, 24]])[0], Q([[4.7, 30]])[0], Q([[6.0, L]])[0]), tex ? 0.26 : 0.4);
    hemPattern(cv, hem, id, C.hem, 3.8, C);
    edgeTrim(cv, hem, id, C);
    lapel(cv, bez(Q([[1.6, 20.4]])[0], Q([[2.6, 25.6]])[0], Q([[3.4, L + 0.2]])[0]), C, id);
    if (C.crest) C.crest(cv, 16 + s * 4.3 * f, 23.0, 0.95, id);
  }
  // 羽織ひも（むなもと）
  if (C.cord) { cv.part({ ol: 'none' }); cv.stroke(bez([16 - 2.3 * f, 25.4], [16, 26.8], [16 + 2.3 * f, 25.4]), 0.24, C.cord, { n: [-0.1, -0.3] }); cv.part({ ol: 'line' }); ball(cv, 16, 26.2, 0.62, C.cord); }
}
function lapel(cv, q, C, clip) {
  cv.part({ ol: 'line' });
  const l = cv.cur;
  cv.poly([...q.map(([x, y]) => [x - 0.58, y]), ...q.map(([x, y]) => [x + 0.58, y]).reverse()], C.edge, { cx: 0.6, cy: 0.1 });
  if (C.lapLine) { trim(cv, q.map(([x, y]) => [x - 0.42, y]), l, C.lapLine, 0.13); trim(cv, q.map(([x, y]) => [x + 0.42, y]), l, C.lapLine, 0.13); }
  void clip;
}

// ───────────── こしの 刀（さや・つば・つか・さげ緒） ─────────────
export function sheath(cv, P, S, o = {}) {
  const sat = S.m, dy = o.dy || 0, X = P.X, g = S.tsuba || gold();
  const draw = (a, b, c) => {
    // a: さやの さき  b: つばの ところ  c: つかの さき
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.cap(b[0], b[1], 0.6, a[0], a[1], 0.5, sat);
    const dx = a[0] - b[0], ddy = a[1] - b[1], at = (t, q) => [b[0] + dx * t, b[1] + ddy * t + q];
    cv.crease([at(0.1, -0.22), at(0.92, -0.2)], 0.14, 0.6, { parts: [id] });
    for (const t of [0.24, 0.94]) { cv.part({ ol: 'none', clip: id }); cv.stroke([at(t, -0.9), at(t, 0.9)], 0.24, g, { n: [-0.1, -0.3] }); }
    if (S.cord) { cv.part({ ol: 'soft' }); cv.stroke(bez(at(0.24, 0.3), at(0.4, 2.0), at(0.52, 0.5)), 0.2, S.cord, { n: [-0.1, -0.2] }); }
    if (!c) return;
    cv.part({ ol: 'line' });
    const h = cv.cur;
    cv.cap(b[0], b[1], 0.48, c[0], c[1], 0.46, S.grip || dark6('#2a2238'));
    for (let t = 0.22; t < 1; t += 0.24) { const p = [b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t]; cv.part({ ol: 'none', clip: h }); cv.poly([[p[0] - 0.26, p[1]], [p[0], p[1] - 0.3], [p[0] + 0.26, p[1]], [p[0], p[1] + 0.3]], white6(), { n: [0, -0.2] }); }
    cv.part({ ol: 'line' });
    cv.ell(b[0], b[1], P.side ? 0.4 : 0.8, P.side ? 1.05 : 0.78, g, { bulge: 0.8 });
  };
  if (P.side) { draw([X(-7.4), 31.6 + dy], [X(1.0), 28.4 + dy], [X(3.7), 27.2 + dy]); return; }
  const s = P.back ? -1 : 1;
  draw([16 + s * 9.2, 33.0 + dy], [16 + s * 4.2, 28.7 + dy], P.back ? null : [16 + s * 2.1, 26.9 + dy]);
}

// ───────────── くびもとの えり ─────────────
export function stand(cv, P, m, tm, o = {}) {
  const X = P.X, h = o.h || 0;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (P.side) { cv.poly([[X(-2.4), 19.6 - h], [X(1.9), 19.8 - h], [X(2.4), 21.9], [X(-2.6), 21.8]], m, { cx: 0.6 }); if (tm) trim(cv, [[X(-2.6), 21.5], [X(2.4), 21.6]], id, tm, 0.2); return; }
  if (P.back) { cv.poly([[13.2, 19.6 - h], [18.8, 19.6 - h], [19.1, 21.8], [12.9, 21.8]], m, { cx: 0.6 }); if (tm) trim(cv, [[13, 21.4], [19, 21.4]], id, tm, 0.2); return; }
  if (o.open) {
    // ひらいた えり
    for (const s of [-1, 1]) { cv.part({ ol: 'line' }); const c = cv.cur; cv.poly([[16 + s * 0.7, 22.6], [16 + s * 1.5, 20.2], [16 + s * 3.3, 19.7], [16 + s * 3.9, 21.4], [16 + s * 2.2, 23.6]], m, { n: [s * 0.3, -0.2] }); if (tm) trim(cv, [[16 + s * 0.8, 22.7], [16 + s * 2.2, 23.45], [16 + s * 3.8, 21.5]], c, tm, 0.18); }
    return;
  }
  cv.poly([[13.2, 19.8 - h], [18.8, 19.8 - h], [19.1, 21.5], [16, 22.4], [12.9, 21.5]], m, { cx: 0.6 });
  cv.crease([[16, 20], [16, 22.4]], 0.16, -0.6, { parts: [id] });
  if (tm) { trim(cv, [[13.0, 21.2], [16, 22.05], [19.0, 21.2]], id, tm, 0.2); }
}
export function scarf(cv, P, m, tm) {
  // シェフの スカーフ（むすびめ）
  if (P.back) return;
  const X = P.X;
  if (P.side) { cv.part({ ol: 'line' }); cv.poly([[X(1.8), 22.2], [X(3.0), 22.6], [X(3.3), 24.9], [X(2.3), 24.7]], m, { cx: 0.5 }); cv.part({ ol: 'line' }); ball(cv, X(2.4), 22.6, 0.62, m); return; }
  for (const s of [-1, 1]) { cv.part({ ol: 'line' }); const c = cv.cur; cv.poly([[16 + s * 0.1, 22.6], [16 + s * 1.2, 22.7], [16 + s * 1.9, 24.9], [16 + s * 0.6, 25.4]], m, { cx: 0.6 }); if (tm) trim(cv, [[16 + s * 0.5, 25.1], [16 + s * 2, 24.6]], c, tm, 0.2); }
  cv.part({ ol: 'line' });
  cv.ell(16, 22.7, 0.8, 0.7, m, { bulge: 0.85 });
}
export function beads(cv, P, L) {
  // きばと たまの くびかざり
  if (P.back) return;
  for (const [x, y, k] of L) { cv.part({ ol: 'line' }); if (k) cv.poly([[x - 0.5, y - 0.5], [x + 0.5, y - 0.5], [x + 0.12, y + 1.5]], white6('#fff8ea', '#a08a70'), { n: 'bevel', bw: 0.3 }); else ball(cv, x, y, 0.66, gem6('#7a4ad8')); }
}
export { hemPattern, pad, sx, glint, tone, glow6, dark6 };
