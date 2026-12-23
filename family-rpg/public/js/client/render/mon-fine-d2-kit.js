// 石・からくり・よろいの 魔物の どうぐ（mon-fine-d2*.js が つかう）
//   ざひょう … 今の 絵の 1ドット = 2マス（どの 大きさの 魔物も おなじ）。大きい 魔物は scaled() で まるごと 縮めて 重さを おさえる
import { M6, tone, shape, curve, at, ink, dot, starPts, tufted, mix, clamp, INK, TAU, ouch, blush } from './mon-fine-kit.js';

export const gold = tone('gold'), steel = tone('steel'), silver = tone('silver'), bronze = tone('bronze'), iron = tone('iron'), wood = tone('wood'), leather = tone('leather');
export const DARK = M6(['#06060e', '#0c0c18', '#141424', '#1e2034', '#2c3048', '#464c6a']);
export const MOSS = M6(['#24401e', '#386028', '#548436', '#78a84a', '#a4cc6c', '#dcf0a4'], '#1a3018');

// 立つ・ためる・うつ・当てられた・倒れる で うごく 体の ざひょう。y0 より 下（足）は うごかない。dn … 倒れた 時に しずむ 量
export function body(S, o = {}) {
  const dn = o.dn ?? 16, by = -S.breath * (o.br ?? 0.8) + S.wind * (o.wd ?? 3) + S.hurt * 1.8 + S.down * dn, lx = S.hurt * 3 - S.hit * (o.fw ?? 1.6), y0 = o.y0 ?? 6, y1 = o.y1 ?? 34;
  const U = (x, y) => [x + lx * clamp(-y / 60), y + by * clamp((-y - y0) / (y1 - y0))];
  U.all = (l) => l.map(([x, y]) => U(x, y));
  U.by = by; U.lx = lx;
  return U;
}
// k ばいに して かく（大きい 魔物）。光の 層も おなじ
export const scaled = (fn, k) => (cv, S) => { cv.T = { ax: 0, ay: 0, sx: k, sy: k, r: k, top: null }; fn(cv, S); cv.T = null; };
export const scaledFx = (fn, k) => (g, S) => fn({ star: (x, y, r, ...a) => g.star(x * k, y * k, r * k, ...a), ell: (x, y, a, b, ...c) => g.ell(x * k, y * k, a * k, b * k, ...c), line: (p, ...a) => g.line(p.map(([x, y]) => [x * k, y * k]), ...a), bolt: (p, ...a) => g.bolt(p.map(([x, y]) => [x * k, y * k]), ...a) }, S);

// かどを まるめた 多角形
export function rr(pts, r = 2, n = 3) {
  const N = pts.length, out = [];
  for (let i = 0; i < N; i++) {
    const p = pts[i], a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], q = Array.isArray(r) ? r[i] : r;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, ka = Math.min(0.48, q / la), kb = Math.min(0.48, q / lb);
    if (q < 0.05) { out.push(p); continue; }
    const s = [mix(p[0], a[0], ka), mix(p[1], a[1], ka)], e = [mix(p[0], b[0], kb), mix(p[1], b[1], kb)];
    for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; out.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); }
  }
  return out;
}
export const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// いた・ブロック: 面とり（bw）つき。かえす … 部品の 番号
export function slab(cv, pts, m, o = {}) {
  const id = cv.part({ ol: o.ol || 'line', cast: o.cast ?? true, clip: o.clip });
  cv.poly(rr(pts, o.r ?? 2), m, { n: 'bevel', bw: o.bw ?? 3, bs: o.bs ?? 0.78, tilt: o.tilt || [-0.05, -0.12], bias: o.bias || 0, tex: o.tex });
  return id;
}
// まるみの ある 形
export function lump(cv, pts, m, o = {}) {
  const id = cv.part({ ol: o.ol || 'line', cast: o.cast ?? true, clip: o.clip, root: o.root });
  cv.poly(o.raw ? pts : shape(pts, o.k || 4), m, { n: 'sphere', sph: o.sph, bias: o.bias || 0, cx: o.cx, tex: o.tex });
  return id;
}
export function ball(cv, p, rx, ry, m, o = {}) { const id = cv.part({ ol: o.ol || 'line', cast: o.cast ?? true, clip: o.clip }); cv.ell(p[0], p[1], rx, ry ?? rx, m, { rot: o.rot || 0, bulge: o.bulge, bias: o.bias || 0, tex: o.tex }); return id; }
export function limb(cv, pts, rs, m, o = {}) { const id = cv.part({ ol: o.ol || 'line', root: o.root, cast: o.cast ?? true }); cv.stroke(pts, rs, m, { bias: o.bias || 0, lw: o.lw, tex: o.tex }); return id; }
export const rivet = (cv, p, r = 1.2, m = gold) => { cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], r, r, m); };
// ひび・ほりこみ: くらい すじ ＋ みぎしたに 明るい すじ
export function crack(cv, id, pts, r = 0.5, d = 0.55) { const parts = Array.isArray(id) ? id : [id]; cv.crease(pts, r, -d, { parts }); cv.crease(pts.map(([x, y]) => [x + r * 1.3, y + r * 1.5]), r * 0.6, d * 0.34, { parts }); }
// さだまった でたらめ（いつも おなじ 絵）
export const rnd = (s) => { let v = (s * 7919 + 17) >>> 0; return () => { v = (Math.imul(v ^ (v >>> 15), 2246822519) + 374761393) >>> 0; return ((v ^ (v >>> 13)) >>> 0) / 4294967296; }; };
// 石の 小さな あな・かけ
export function pits(cv, id, x0, y0, x1, y1, n, seed = 1, k = 1) {
  const R = rnd(seed), parts = Array.isArray(id) ? id : [id];
  for (let i = 0; i < n; i++) { const x = mix(x0, x1, R()), y = mix(y0, y1, R()), w = (0.35 + R() * 0.8) * k, a = R() * 0.8 - 0.4; crackDot(cv, parts, x, y, w, a); }
}
function crackDot(cv, parts, x, y, w, a) { cv.crease([[x - w, y - w * a], [x + w, y + w * a]], 0.32, -0.34, { parts }); cv.crease([[x - w * 0.6, y - w * a + 0.6], [x + w, y + w * a + 0.6]], 0.26, 0.24, { parts }); }
// ざらざら（すなや 石の つぶ）: poly などの tex に わたす。lum に すこし 足す
// U を わたすと 体と いっしょに うごく（k … scaled の ばい）
export const grain = (seed = 1, a = 0.1, c = 5, U = null, k = 1) => {
  const ox = U ? Math.round(U.lx * 4 * k) : 0, oy = U ? Math.round(U.by * 4 * k) : 0, h = (x, y) => { let v = Math.imul(x * 374761393 + y * 668265263 + seed * 1013, 1274126177); v ^= v >>> 13; return ((Math.imul(v, 1103515245) >>> 8) & 1023) / 1023; };
  const f = (x, y) => { const ix = x - ox + 64, iy = y - oy + 64, p = h(ix >> 1, iy >> 1), q = h((ix / c) | 0, (iy / c) | 0); return (p > 0.94 ? -a * 1.8 : p < 0.04 ? a * 1.4 : 0) + (q - 0.5) * a; };
  f.rigid = true;
  return f;
};
// こけ: 部品の 中だけ、もこもこ
export function moss(cv, id, x, y, rx, ry, seed = 3) {
  const R = rnd(seed), pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = 0.78 + R() * 0.4; pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
  const m = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(pts, 3), MOSS, { n: 'sphere' });
  for (let i = 0; i < Math.round(rx * ry * 0.35) + 2; i++) { const px = x + (R() - 0.5) * rx * 1.5, py = y + (R() - 0.5) * ry * 1.4; cv.crease([[px - 0.7, py], [px, py + 0.5], [px + 0.7, py]], 0.28, -0.34, { parts: [m] }); }
  return m;
}
// 金ぞくの 細い てり
export function sheen(cv, id, pts, m, r = 0.8) { cv.part({ ol: 'none', clip: id, cast: false }); const P = curve(pts, 5), n = P.length - 1; cv.stroke(P, P.map((_, i) => Math.max(0.25, r * Math.sin(Math.PI * clamp(i / n * 0.94 + 0.03)))), m, { n: [-0.3, -0.45] }); }
export const WHITE = M6(['#c8d4ea', '#dce6f6', '#eef4fc', '#ffffff', '#ffffff', '#ffffff']);
// 光る 目（ふたつ）。p … [[x, y, むき]]、o: rx, ry, cols [くらい, あかるい, 白], tilt, rect（四角）
export function lamps(cv, S, p, o) {
  const [c0, c1, c2 = '#ffffff'] = o.cols, rx = o.rx, ry = o.ry;
  for (const [x, y, d] of p) {
    cv.part({ ol: 'none', cast: false });
    if (S.shut) { ink(cv, curve([[x - rx, y], [x, y + ry * 0.45], [x + rx, y]], 4), c0, 2); continue; }
    if (S.hurt) { ouch(cv, x, y, rx * 0.95, d, c1, 3); continue; }
    const e = S.hit * 0.14 + S.wind * 0.06, X = rx * (1 + e), Y = ry * (1 + e);
    if (o.rect) { cv.poly([[x - X, y - Y], [x + X, y - Y], [x + X, y + Y], [x - X, y + Y]], M6([c0, c0, c1, c1, c2, c2]), { n: 'bevel', bw: 1.4 }); dot(cv, x - rx * 0.42, y - ry * 0.3, rx * 0.36, ry * 0.4, c2); continue; }
    const t = (o.tilt || 0) * d; dot(cv, x, y, X, Y, c0, t); dot(cv, x, y, X * 0.7, Y * 0.72, c1, t); dot(cv, x - X * 0.16, y - Y * 0.18, X * 0.34, Y * 0.38, c2, t);
  }
}
// りょうばの 剣（T … にぎり。上が さき）。o: L, w, m, core（みぞの 色）, guard, gw, grip, pom
export function blade(cv, T, o) {
  const L = o.L || 44, w = o.w || 2.8, b = o.b ?? -4;
  const id = slab(cv, T.all(o.pts || [[-w, b], [-w * 0.92, -L + 6], [0, -L - 1], [w * 0.92, -L + 6], [w, b]]), o.m || silver, { r: 0.4, bw: w * 0.95, bs: 0.95 });
  if (o.core) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(T.all([[0, b], [0, -L + 7]]), [w * 0.34, w * 0.16], o.core, { n: [0, 0] }); } else cv.crease(T.all([[0, b], [0, -L + 6]]), 0.45, -0.3, { parts: [id] });
  limb(cv, T.all([[0, -2], [0, 7]]), 1.5, o.grip || leather); for (const y of [1, 4]) cv.crease(T.all([[-1.6, y + 0.6], [1.6, y - 0.6]]), 0.36, -0.4, { parts: [cv.cur] });
  ball(cv, T([0, 8.4]), 2.2, 2.2, o.pom || o.guard || gold);
  if (o.guardPaint) o.guardPaint(cv, T); else { const g = o.gw || 7; limb(cv, curve(T.all([[-g, b + 1.4], [0, b - 0.6], [g, b + 1.4]]), 4), 1.7, o.guard || gold); }
  return id;
}
// ぬの（マント）の ひだ
export function folds(cv, id, list, r = 0.7) { for (const l of list) { cv.crease(curve(l, 5), r, -0.28, { parts: [id] }); cv.crease(curve(l.map(([x, y]) => [x + r * 2.4, y]), 5), r * 0.6, 0.2, { parts: [id] }); } }
// 指の ある 金ぞく・石の こぶし
export function fist(cv, p, r, m, o = {}) {
  const d = o.d || 1, id = lump(cv, [[-1, -0.35], [-0.72, -0.92], [0, -1.02], [0.76, -0.9], [1.02, -0.25], [0.96, 0.55], [0.5, 0.98], [-0.42, 1], [-0.94, 0.62]].map(([x, y]) => [p[0] + x * r * d, p[1] + y * r]), m, { cast: o.cast, tex: o.tex });
  for (const k of [-0.46, 0.02, 0.5]) crack(cv, id, [[p[0] + k * r, p[1] + r * 0.02], [p[0] + k * r * 1.04, p[1] + r * 0.94]], r * 0.055, 0.5);
  crack(cv, id, curve([[p[0] - r * 0.86, p[1] + r * 0.06], [p[0], p[1] - r * 0.1], [p[0] + r * 0.86, p[1] + r * 0.06]], 4), r * 0.055, 0.42);
  return id;
}
export const all = (U, l) => l.map(([x, y]) => U(x, y));
// ふり: a … 立つ、b … ふりかぶる、c … ふりぬく（数の ならび）
export const swing3 = (S, a, b, c) => { const q = S.swing, t = q < 0 ? b : c, k = Math.abs(q); return a.map((v, i) => mix(v, t[i], k)); };
// 切り子（黒曜石・氷・宝石）: まんなかの 点へ むかう 面ごとに 明るさを かえる。c … 点（なければ まんなか）
export function facet(cv, pts, m, o = {}) {
  const id = cv.part({ ol: o.ol || 'line', cast: o.cast ?? true, clip: o.clip }), n = pts.length, c = o.c || [pts.reduce((a, p) => a + p[0], 0) / n, pts.reduce((a, p) => a + p[1], 0) / n], k = o.k ?? 0.62;
  cv.poly(pts, m, { n: [-0.05, -0.1], bias: o.bias || 0 });
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], x = (a[0] + b[0]) / 2 - c[0], y = (a[1] + b[1]) / 2 - c[1], L = Math.hypot(x, y) || 1; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([a, b, c], m, { n: [x / L * k, y / L * k], bias: (o.bias || 0) + ((i * 37) % 5 - 2) * 0.045 }); }
  if (o.flat) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(pts.map((p) => [mix(c[0], p[0], o.flat), mix(c[1], p[1], o.flat)]), m, { n: [-0.05, -0.12], bias: o.bias || 0 }); }
  return id;
}
// 光る すじ（よろいの つなぎ目など）
export const seam = (cv, pts, r, m) => { cv.part({ ol: 'none', cast: false }); cv.stroke(pts, r * 1.9, m[0], { n: [0.3, 0.4] }); cv.part({ ol: 'none', cast: false }); cv.stroke(pts, r, m[1], { n: [-0.3, -0.5] }); };
// きらめき・たましいの 光
export const sparks = (l, col = '#fff6c0') => (g, S) => { for (const [x, y, r, p, c] of l) g.star(x, y, r * (0.2 + 0.85 * Math.sin(((S.t + p) % 1) * Math.PI)), c || col); };
export const ghostMotes = (l, c) => (g, S) => { for (const [x, y, p] of l) { const k = (S.t + p) % 1; g.ell(x + Math.sin(k * TAU) * 1.4, y - k * 7, 1.5, 1.5, c, 0.75 * Math.sin(k * Math.PI), true); g.ell(x + Math.sin(k * TAU) * 1.4, y - k * 7, 0.7, 0.7, '#ffffff', 0.9 * Math.sin(k * Math.PI)); } };
// うずまく 風: [x, y, ながさ, ずれ, 大きさ]
export const winds = (l, c = '#d8fff4') => (g, S) => { for (const [x, y, L, p, k = 1] of l) { const t = (S.t + p) % 1, a = 0.75 * Math.sin(t * Math.PI), X = x - t * 8 * k; g.line(curve([[X + L, y + 1], [X + L * 0.5, y], [X + 5 * k, y - 0.6 * k], [X, y - 4 * k], [X + 2.4 * k, y - 8 * k], [X + 6.6 * k, y - 7.4 * k], [X + 7 * k, y - 4 * k], [X + 4.4 * k, y - 3.4 * k]], 5), c, a, 2); } };
// まるい 白い 目（前の 絵の ぱっちり目）: o: rx, ry, iris（ひとみの 色）, low（したの 光）, look [x, y], pr（ひとみの 大きさ）, lid（上まぶた 0〜1）, skin（まぶたの ざいしつ）, rim
const EYEW = M6(['#a29cb4', '#cfcada', '#eeecf4', '#ffffff', '#ffffff', '#ffffff'], '#2a1c2c');
export function goggle(cv, S, p, d, o) {
  const rx = o.rx, ry = o.ry, rim = o.rim || '#241626';
  if (S.shut) { ink(cv, curve([[p[0] - rx * 0.8, p[1]], [p[0], p[1] + ry * (o.smile ? -0.4 : 0.34)], [p[0] + rx * 0.8, p[1]]], 5), rim, 3); return; }
  if (S.hurt) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], rx * 0.72, d, rim, 3); return; }
  const id = ball(cv, p, rx, ry, o.white || EYEW, { cast: false }), l = o.look || [0, 0], q = [p[0] + l[0] * rx * 0.34, p[1] + l[1] * ry * 0.34], k = o.pr ?? 0.56;
  const inside = (x, y, a, b, c) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x, y, a, b, M6([c, c, c, c, c, c]), { bulge: 0.01 }); };
  inside(q[0], q[1], rx * k, ry * k, o.iris || '#241626'); inside(q[0], q[1] + ry * k * 0.5, rx * k * 0.62, ry * k * 0.36, o.low || '#6a4a5c');
  if (o.lid || S.wind || S.hit) { const h = Math.max(o.lid || 0, S.wind || S.hit ? 0.2 : 0), t = (o.tilt ?? 0.2) * (S.wind || S.hit ? 1.5 : 1); if (o.skin) { cv.part({ ol: 'soft', clip: id, cast: false }); const y = p[1] - ry + ry * 2 * h; cv.poly([[p[0] - rx * 1.3, p[1] - ry * 1.4], [p[0] + rx * 1.3, p[1] - ry * 1.4], [p[0] + rx * 1.3, y - d * t * ry], [p[0] - rx * 1.3, y + d * t * ry]], o.skin, { n: [-0.1, -0.2] }); } }
  dot(cv, q[0] - rx * k * 0.36, q[1] - ry * k * 0.4, rx * k * 0.42, ry * k * 0.42, '#ffffff'); dot(cv, q[0] + rx * k * 0.4, q[1] + ry * k * 0.34, 0.5, 0.5, '#ffffff');
}
export const cheeks = (cv, P, x, y, r = 2.8, col = '#ff8a9a', a = 0.6) => { for (const d of [-1, 1]) blush(cv, ...P([d * x, y]), r, r * 0.68, col, a); };
export { M6, tone, shape, curve, at, ink, dot, starPts, tufted, mix, clamp, INK, TAU };
