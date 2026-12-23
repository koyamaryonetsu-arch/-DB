// 上の 職業の マント・つばさ（res 8）。後ろ姿と 横が いちばん 長く 見えるので、背の 大きな しるし・すその ぬいとり・えりで 見せる
//   C.cape: { m おもて, in うら, len 長さ, w はば, hem すその 形, band すその もよう, emb 背の しるし, emR その 大きさ, m2 みぎ半分の 色, fur 毛皮, collar 'high'|'roll', stars 星 }
import { edge, emblem, hemBand, jewel, bez } from './hero-fine-regal-kit.js';

// すその 点（ひだりの はし → みぎの はし）。w: はんぶんの はば
function hemPts(kind, w, y) {
  const out = [];
  if (kind === 'jag') { for (let i = 0; i <= 12; i++) { const u = -w + (i * 2 * w) / 12; out.push([u, y + (i % 2 ? (i % 4 === 1 ? 0.9 : 0.5) : -0.9)]); } return out; }
  if (kind === 'wing') { // 竜の つばさの まく: とがった 骨の あいだが えぐれる
    const tips = [-1, -0.52, 0, 0.52, 1];
    for (let i = 0; i < 4; i++) { const a = tips[i] * w, b = tips[i + 1] * w, ya = y + (i === 2 ? 1.1 : i % 2 ? 0.4 : i ? 1.1 : -0.8), yb = y + (i === 1 ? 1.1 : i === 3 ? -0.8 : 0.4); const p = bez([a, ya], [(a + b) / 2, y - 3.0], [b, yb], 5); out.push(...(i ? p.slice(1) : p)); }
    return out;
  }
  if (kind === 'split') { for (const [u, v] of [[-1, 0.5], [-0.72, 0.9], [-0.4, 0.2], [-0.14, -1.6], [0, -5.0], [0.14, -1.6], [0.4, 0.2], [0.72, 0.9], [1, 0.5]]) out.push([u * w, y + v]); return out; }
  if (kind === 'wave') { for (let i = 0; i <= 16; i++) { const u = -w + (i * w) / 8; out.push([u, y + Math.sin((i / 16) * Math.PI * 5 + 0.6) * 0.95 - (i % 16 ? 0 : 0.4)]); } return out; } // なみうつ すそ
  if (kind === 'fringe') { for (let i = 0; i <= 24; i++) { const u = -w + (i * w) / 12; out.push([u, y + (i % 2 ? 0.85 : -0.35)]); } return out; } // ふさ
  if (kind === 'scallop') { for (let i = 0; i < 6; i++) { const a = -w + (i * w) / 3, p = bez([a, y - 0.5], [a + w / 6, y + 1.5], [a + w / 3, y - 0.5], 4); out.push(...(i ? p.slice(1) : p)); } return out; }
  for (let i = 0; i <= 8; i++) { const u = -w + (i * w) / 4; out.push([u, y + (i % 2 ? 0.5 : 0) - (Math.abs(i - 4) === 4 ? 0.3 : 0)]); }
  return out;
}
const FOLD = [-0.82, -0.52, -0.2, 0.14, 0.46, 0.8];
// run: 走る とき（よこ）は なびく ぶん、もとの はばを ひかえる（えの はしで 切れない）
export function cape(cv, P, C, where, run = false) {
  const K = C.cape;
  if (where === 'side') return side(cv, P, C, K, run);
  const w = ((K.w || 7.6) + (C.tier > 3 ? 1.1 : C.tier > 2 ? 0.7 : 0.3)) * (C.fem ? 0.94 : 1), len = K.len || 38.8;
  const y1 = Math.min(28, len - 8), y2 = len - 5.3; // はばの ひろがる 高さ
  const hem = hemPts(K.hem, w, len).map(([u, v]) => [16 + u, v]);
  if (where !== 'back') {
    // まえから 見える うら地
    if (K.collar === 'high') highCollar(cv, C, K, false);
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[10.2, 20.8], [21.8, 20.8], [16 + w * 0.79, y1], [16 + w * 0.93, y2], [16 + w, len - 2], ...hem.slice().reverse(), [16 - w, len - 2], [16 - w * 0.93, y2], [16 - w * 0.79, y1]], K.in, { cx: 0.5, cy: 0.1, bias: -0.1 });
    for (const q of [-0.9, -0.68, -0.3, 0.3, 0.68, 0.9]) { const p = [[16 + q * w * 0.76, 25], [16 + q * w, len + 0.6]]; cv.crease(p, 0.28, -0.42, { parts: [id] }); cv.crease(p.map(([x, y]) => [x - 0.5, y]), 0.2, 0.26, { parts: [id] }); }
    for (const s of [-1, 1]) { cv.part({ ol: 'none', clip: id }); cv.stroke([[16 + s * (w * 0.68), 23], [16 + s * (w * 0.79 - 0.1), y1], [16 + s * (w * 0.93 - 0.2), y2], [16 + s * (w - 0.3), len]], 0.55, s > 0 && K.m2 ? K.m2 : K.m, { n: [s * 0.3, -0.1] }); }
    edge(cv, hem.map(([x, y]) => [x, y - 0.3]), id, C.trim, 0.26);
    return;
  }
  cv.part({ ol: 'line' });
  const id = cv.cur, top = [[10.0, 20.7], [22.0, 20.7], [22.9, 23.4], [16 + w * 0.8, y1], [16 + w * 0.93, y2], [16 + w, len - 2]], left = [[16 - w, len - 2], [16 - w * 0.93, y2], [16 - w * 0.8, y1], [9.1, 23.4]];
  cv.poly([...top, ...hem.slice().reverse(), ...left], K.m, { cx: 0.74, cy: 0.25 });
  const all = [id];
  if (K.m2) { cv.part({ ol: 'soft', clip: id, cast: false }); all.push(cv.cur); cv.poly([[16, 20], [23.4, 20], [16 + w + 0.6, 28], [16 + w + 0.6, len + 2], [16.4, len + 2], [15.7, 32], [16.3, 26]], K.m2, { n: [0.08, -0.06] }); }
  // ひだ: ふかい 谷・あかるい 山・そのわきの うすい かげ
  FOLD.forEach((q, i) => {
    const p = bez([16 + q * 4.6, 23.0], [16 + q * w * 0.78, y1 + 1], [16 + q * w, len + 0.8], 6), d = [0.46, 0.56, 0.44, 0.58, 0.46, 0.52][i];
    cv.crease(p, 0.36, -d, { parts: all });
    cv.crease(p.map(([a, b]) => [a - 0.74, b]), 0.32, d * 0.52, { parts: all });
    cv.crease(p.slice(2).map(([a, b]) => [a + 0.5, b]), 0.26, -d * 0.36, { parts: all });
  });
  if (K.hem === 'wing') for (const q of [-0.99, -0.52, 0, 0.52, 0.99]) { cv.part({ ol: 'soft', clip: id }); cv.stroke(bez([16 + q * 2.6, 22.6], [16 + q * w * 0.86, 28], [16 + q * w, len + 0.6], 6), [0.5, 0.46, 0.42, 0.38, 0.34, 0.28, 0.2], C.trim, { lw: 0.8 }); }
  if (K.stars) stars(cv, id, [[-5.6, 27.0, 1], [-3.7, 31.2, 0], [-6.2, 34.0, 1], [4.6, 26.2, 0], [5.9, 30.0, 1], [3.8, 34.6, 1], [-2.2, 25.0, 0], [1.6, 36.0, 0], [6.6, 35.4, 0], [-4.4, 36.2, 0]]);
  if (K.band !== null) hemBand(cv, hem, all, C.trim, K.up || 2.1, { n: K.n || 7, motif: K.band || 'dia', g: C.gem, r: 0.24, bg: K.bg });
  else edge(cv, hem.map(([x, y]) => [x, y - 0.32]), all, C.trim, 0.34);
  if (K.glow) { cv.glaze(16, len + 1.5, w * 1.05, 6.4, K.glow, 0.42, { parts: all }); if (K.emb) cv.glaze(16, K.emY || 29.8, 4.6, 5.4, K.glow, 0.3, { parts: all }); }
  if (K.emb) emblem(cv, K.emb, 16, K.emY || 29.8, K.emR || 3.0, C.trim, C.gem, { clip: null, flat: true });
  collar(cv, C, K);
}
function stars(cv, id, L) {
  for (const [u, y, big] of L) {
    cv.part({ ol: 'none', clip: id, cast: false });
    const x = cv.X(16 + u), Y = cv.Y(y);
    cv.px(x, Y, '#ffffff');
    if (big) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { cv.px(x + a, Y + b, '#e6dcff'); cv.px(x + a * 2, Y + b * 2, '#9c86e8'); }
    else cv.px(x + 1, Y, '#c4b4ff');
  }
}
// えりもと（後ろ）
function collar(cv, C, K) {
  if (K.fur) return furRow(cv, K.fur, [[9.6, 22.4], [11.4, 23.3], [13.6, 23.8], [16, 23.9], [18.4, 23.8], [20.6, 23.3], [22.4, 22.4]], 1.5);
  if (K.collar === 'high') return highCollar(cv, C, K, true);
  cv.part({ ol: 'line' });
  const c = cv.cur;
  cv.poly([[10.8, 20.2], [21.2, 20.2], [22.2, 22.2], [19.4, 23.2], [16, 23.6], [12.6, 23.2], [9.8, 22.2]], K.m, { cx: 0.7, cy: 0.6, bias: 0.08 });
  edge(cv, [[9.9, 22.05], [12.6, 23.0], [16, 23.4], [19.4, 23.0], [22.1, 22.05]], c, C.trim, 0.28);
}
// 立った えり: ほおの よこから 見える
function highCollar(cv, C, K, back) {
  for (const s of back ? [0] : [-1, 1]) {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    const pts = back ? [[8.6, 18.0], [11.6, 19.6], [16, 20.3], [20.4, 19.6], [23.4, 18.0], [22.4, 22.4], [19.4, 23.4], [16, 23.7], [12.6, 23.4], [9.6, 22.4]]
      : [[16 + s * 2.4, 21.4], [16 + s * 4.6, 19.8], [16 + s * 8.3, 16.8], [16 + s * 7.6, 20.2], [16 + s * 6.4, 23.4], [16 + s * 3.4, 24.0]];
    cv.poly(pts, back ? K.m : K.in, { cx: 0.7, cy: 0.5 });
    edge(cv, back ? pts.slice(0, 5) : pts.slice(1, 5), id, C.trim, 0.36);
    if (back) edge(cv, [[9.6, 22.3], [12.6, 23.25], [16, 23.55], [19.4, 23.25], [22.4, 22.3]], id, C.trim, 0.24);
  }
}
// 毛皮の えり（まるい 房を ならべる）
export function furRow(cv, m, pts, r) {
  pts.forEach(([x, y], i) => {
    cv.part({ ol: 'soft' });
    const id = cv.cur;
    cv.ell(x, y, r * 1.05, r * (i % 2 ? 0.94 : 1.04), m, { bulge: 0.9 });
    for (const [a, b] of [[-0.5, 0.2], [0.1, 0.5], [0.6, 0.1]]) cv.crease([[x + a * r, y + b * r - 0.3], [x + a * r * 1.3, y + b * r + 0.5]], 0.12, -0.42, { parts: [id] });
  });
}
function side(cv, P, C, K, run) {
  const X = P.X, len = K.len || 38.8, w = (K.w || 7.6) - 7.6 + (run ? 0.5 : C.tier > 3 ? 2.0 : C.tier > 2 ? 1.5 : 0.8);
  if (K.collar === 'high') {
    cv.part({ ol: 'line' });
    const id = cv.cur, p = [[X(-0.6), 20.6], [X(-2.6), 19.4], [X(-6.0), 17.0], [X(-5.6), 20.0], [X(-4.2), 23.4], [X(-1.4), 23.6]];
    cv.poly(p, K.m, { cx: 0.7, cy: 0.5 });
    edge(cv, p.slice(1, 5), id, C.trim, 0.34);
  }
  // うら地（まえの はし）
  cv.part({ ol: 'line' });
  const inn = cv.cur;
  cv.poly([[X(0.8), 21], [X(-2.6), 21.2], [X(-4.4), len - 3], [X(-4.0), len - 0.4], [X(-0.6), len - 1.4]], K.in, { cx: 0.7, bias: -0.08 });
  edge(cv, [[X(-0.4), 25], [X(-0.6), len - 1.4], [X(-4.0), len - 0.5]], inn, C.trim, 0.24);
  cv.part({ ol: 'line' });
  const id = cv.cur, b = -8.4 - w;
  const HEM = { jag: [[b, -0.6], [b + 1.0, -1.4], [b + 1.7, 0.6], [b + 2.6, -0.9], [b + 3.4, 0.8], [b + 4.3, -0.7], [b + 5.2, 0.5], [b + 6.0, -0.9]], wing: [[b - 0.3, -0.2], [b + 1.0, -2.0], [b + 2.6, 0.9], [b + 4.0, -1.4], [b + 5.6, 0.5], [b + 6.2, -1.2]] }[K.hem] || [[b, -0.8], [b + 1.2, 0.2], [b + 2.6, -0.2], [b + 4.0, 0.3], [b + 5.2, -0.1], [b + 6.2, -0.8]];
  const hem = HEM.map(([u, v]) => [X(u), len + v]);
  cv.poly([[X(1.0), 20.7], [X(-2.8), 20.9], [X(-4.7), 24.2], [X(b + 1.8), len - 4.4], ...hem], K.m, { cx: 0.82, cy: 0.25 });
  for (const [a, e, d] of [[-2.0, b + 5.2, 0.46], [-2.8, b + 3.6, 0.54], [-3.5, b + 1.9, 0.5]]) {
    const p = bez([X(a), 23], [X((a + e) / 2 - 0.3), 29], [X(e), len + 0.6], 6);
    cv.crease(p, 0.32, -d, { parts: [id] });
    cv.crease(p.map(([x, y]) => [x - 0.62, y]), 0.27, d * 0.5, { parts: [id] });
  }
  if (K.hem === 'wing') for (const q of [0, 2, 4]) { cv.part({ ol: 'soft', clip: id }); cv.stroke(bez([X(-1.6), 22.4], [X(-4.2 + q * 0.4), 28], [hem[q][0], hem[q][1]], 6), [0.48, 0.44, 0.4, 0.36, 0.3, 0.24, 0.18], C.trim, { lw: 0.8 }); }
  if (K.glow) cv.glaze(X(b + 3), len + 1, 5.6, 6.0, K.glow, 0.42, { parts: [id] });
  if (K.stars) stars(cv, id, [[X(-4.2) - 16, 27, 1], [X(-5.4) - 16, 32, 0], [X(-3.6) - 16, 34.6, 1], [X(-6.6) - 16, 35.4, 1]]);
  const o = hem[0][0] < hem[hem.length - 1][0] ? hem : hem.slice().reverse();
  if (K.band !== null) hemBand(cv, o, id, C.trim, K.up || 2.1, { n: 4, motif: K.band || 'dia', g: C.gem, r: 0.24, bg: K.bg });
  else edge(cv, o.map(([x, y]) => [x, y - 0.32]), id, C.trim, 0.3);
}
// 肩の 留め具（まえ）と 毛皮・えりの 前がわ
export function capeFront(cv, P, C) {
  const K = C.cape;
  if (P.side) {
    const X = P.X;
    if (K.fur) furRow(cv, K.fur, [[X(-3.2), 22.6], [X(-1.4), 23.2], [X(0.6), 23.2], [X(2.2), 22.4]], 1.35);
    else { cv.part({ ol: 'line' }); cv.ell(X(2.2), 22.0, 0.95, 1.05, C.trim, { bulge: 0.95 }); jewel(cv, X(2.35), 22.0, 0.46, 0.55, C.gem); }
    return;
  }
  if (K.fur) return furRow(cv, K.fur, [[9.9, 22.2], [11.7, 22.9], [20.3, 22.9], [22.1, 22.2], [13.5, 23.3], [18.5, 23.3]], 1.4);
  for (const s of [-1, 1]) {
    cv.part({ ol: 'line' });
    cv.ell(16 + s * 4.1, 21.9, 0.95, 1.0, C.trim, { bulge: 0.95 });
    jewel(cv, 16 + s * 4.1, 21.9, 0.46, 0.52, C.gem);
  }
  cv.part({ ol: 'soft' });
  cv.stroke(bez([12.6, 22.4], [16, 24.2], [19.4, 22.4], 7), 0.22, C.trim, { lw: 0.8 });
}

// ───────────── つばさ（せなかから 外へ ひらいて、長い 羽が マントの 両わきへ ながれる。はばたきは ごく 小さく） ─────────────
export function wings(cv, P, C, where, mo) {
  const K = C.wings, fl = mo ? Math.sin(mo.t * Math.PI * (mo.step ? 4 : 2)) * 0.45 : 0;
  // 羽: [ねもと u, v, さき u, v, 太さ]。うしろの 長い 羽 → 中の 羽 → 上の 骨
  const LONG = [[2.2, -0.6, 4.0, 9.6, 0.95], [3.4, -1.4, 6.0, 11.0, 1.0], [4.8, -2.2, 8.2, 11.2, 1.05], [6.2, -3.0, 10.0, 9.6, 1.05], [7.4, -3.8, 11.2, 6.8, 1.0], [8.2, -4.4, 11.8, 3.6, 0.95], [8.6, -5.0, 11.8, 0.4, 0.85]];
  const MID = [[2.0, -0.4, 3.0, 5.0, 0.85], [3.4, -1.2, 4.9, 5.6, 0.9], [4.8, -2.2, 6.7, 5.0, 0.9], [6.2, -3.2, 8.3, 3.4, 0.85], [7.4, -4.0, 9.4, 1.0, 0.8]];
  const one = (T) => {
    [LONG, MID].forEach((F, r) => F.forEach(([a, b, c, d, w], i) => {
      const up = fl * (0.4 + i * 0.16), q = [T(a, b - up), T((a + c) / 2 + 1.0, (b + d) / 2 - 0.6 - up), T(c, d - up * 1.6)];
      cv.part({ ol: 'line' });
      const id = cv.cur;
      cv.lock(...q, w * 1.35, 0.4, r ? K.m : K.m2);
      cv.crease(bez(...q, 5), 0.11, -0.32, { parts: [id] });
      if (!r && K.tip) cv.glaze(q[2][0], q[2][1] - 1.2, 1.1, 2.0, K.tip, 0.62, { parts: [id] });
    }));
    cv.part({ ol: 'line' });
    const id = cv.cur, q = (l) => l.map(([u, v]) => T(u, v - fl * u * 0.14));
    cv.poly(q([[0.4, 1.6], [1.0, -1.0], [3.2, -3.0], [5.8, -4.6], [8.2, -6.0], [9.4, -5.8], [9.2, -4.2], [7.4, -2.4], [5.0, -0.8], [2.6, 1.0]]), K.m, { n: 'sphere', cx: 0.75, cy: 0.8 });
    edge(cv, q([[1.0, -1.0], [3.2, -3.0], [5.8, -4.6], [8.2, -6.0], [9.4, -5.8]]), id, C.trim, 0.42);
    const j = T(3.0, -1.0); jewel(cv, j[0], j[1], 0.62, 0.7, C.gem, null, C.trim);
  };
  if (P.side) { const far = where === 'far'; one((u, v) => [P.X(-1.6 - u * (far ? 0.66 : 0.8)), 24.2 + v - (far ? 1.2 : 0)]); return; }
  const b = where === 'back' ? 0.9 : 1.6, z = K.small ? 0.84 : cv.mg.l ? 0.98 : 0.82; // 止まった 絵は よはくが ないので すこし たたむ
  for (const s of [-1, 1]) one((u, v) => [16 + s * (b + u * z), 24.4 + v]);
}
