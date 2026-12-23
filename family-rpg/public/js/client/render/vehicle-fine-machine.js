// 機械・道具の 乗り物の こまかい 絵の どうぐ（車輪・車体・ガラス・ライト・プレート・けむり など）
//   ざひょう・光・色は 生き物の 乗り物（vehicle-fine-kit.js）と おなじ。1マス = 4ドット、じめんは わくの 下から 2マス 上
import { cloth6, clothRamp, fineMat, tone, gem6, arc, mix, TAU, INK, starPts, crest, wave, clamp } from './vehicle-fine-kit.js';
import { mixC, hex } from './hero-raster.js';

// ───────────── ざいりょう ─────────────
const TH = [-0.3, 0.02, 0.36, 0.68, 0.9];
const DK = '#140c26';
// ぴかぴかの 車体（いちばん あかるい 所は 白に ちかい）
export const gloss = (c, dark = 1, hi = 0.55) => { const r = clothRamp(c, dark); return fineMat({ r: [...r.slice(0, 5), mixC(r[5], '#ffffff', hi)], th: TH, ln: mixC(r[0], DK, 0.5) }); };
export const rubber = fineMat({ r: ['#0f0d16', '#1a1822', '#272530', '#3a3844', '#54525f', '#85838f'], th: TH, ln: '#0a0812' });
export const black = fineMat({ r: ['#0c0c16', '#161824', '#232636', '#393e54', '#646c88', '#dfe6f6'], th: [-0.28, 0.06, 0.42, 0.72, 0.9], ln: '#08080f' });
export const white = fineMat({ r: ['#5c6480', '#949cb6', '#c4cade', '#e8ecf6', '#ffffff', '#ffffff'], th: [-0.42, -0.1, 0.22, 0.5, 0.85], ln: '#3a4060' });
export const cream = fineMat({ r: ['#7c6a62', '#b8a48c', '#dccbac', '#f4e8cc', '#fffaea', '#ffffff'], ln: '#56443c' });
export const chrome = fineMat({ r: ['#28304a', '#56627e', '#8c98b2', '#c2cce0', '#eef3fc', '#ffffff'], th: [-0.24, 0.08, 0.4, 0.64, 0.84], ln: '#1a2036' });
export const gold = tone('gold'), steel = tone('steel'), iron = tone('iron'), wood = tone('wood'), board = tone('board'), leather = tone('leather'), bronze = tone('bronze'), silver = tone('silver');
export const glass = fineMat({ r: ['#0e1c3c', '#173058', '#24508a', '#3f7cb6', '#7cbce4', '#d8f4ff'], th: TH, ln: '#0c1428' });
export const glassDk = fineMat({ r: ['#080a18', '#0e1428', '#182440', '#2a3e66', '#4c70a0', '#a8d0f0'], th: TH, ln: '#06070f' });
export const inside = fineMat({ r: ['#120e20', '#1a162c', '#241e3a', '#302a4a', '#3e385c', '#544e76'], th: TH, ln: '#0c0a18' });
export const seatR = cloth6('#8a2c3a'), red = gloss('#d8323c'), lampOn = fineMat({ r: ['#c88a24', '#f0c050', '#ffe48c', '#fff6cc', '#ffffff', '#ffffff'], th: [-0.7, -0.4, -0.1, 0.3, 0.7], ln: '#6a4a20' }), lampRed = gem6('#ff3a44'), lampOr = gem6('#ff9a2a'), lampBl = gem6('#4aa8ff');
export { mixC, INK, crest, starPts, cloth6, gem6, tone, fineMat, wave, mix, TAU, arc, clamp };

export const pitch = fineMat('#1c1a2a'), snow = fineMat('#ffffff');

// ───────────── かたち ─────────────
// たての 明るさ（マスの y ごとの 明るさ [[y, 明るさ], …]）。車体の 映りこみに
export const bandY = (cv, st) => { const oy = 0; const f = (y) => { if (y <= st[0][0]) return st[0][1]; for (let i = 1; i < st.length; i++) if (y <= st[i][0]) { const [a, p] = st[i - 1], [b, q] = st[i]; return p + ((q - p) * (y - a)) / (b - a || 1); } return st[st.length - 1][1]; }; return (ix, iy) => f((iy + 0.5) / 4 - oy); };
export const bandX = (cv, st) => { const ox = 0; const f = (y) => { if (y <= st[0][0]) return st[0][1]; for (let i = 1; i < st.length; i++) if (y <= st[i][0]) { const [a, p] = st[i - 1], [b, q] = st[i]; return p + ((q - p) * (y - a)) / (b - a || 1); } return st[st.length - 1][1]; }; return (ix) => f((ix + 0.5) / 4 - ox); };
// かどの まるい しかく
export function rr(x, y, w, h, r = 1.2) {
  const R = Array.isArray(r) ? r : [r, r, r, r], out = [];
  const c = [[x + R[0], y + R[0], R[0], 180], [x + w - R[1], y + R[1], R[1], 270], [x + w - R[2], y + h - R[2], R[2], 0], [x + R[3], y + h - R[3], R[3], 90]];
  for (const [a, b, q, d] of c) if (q <= 0.05) out.push([a, b]); else out.push(...arc(a, b, q, q, d, d + 90, 4));
  return out;
}
export const plate = (cv, pts, m, o = {}) => { const id = cv.part({ ol: o.ol || 'line', cast: o.cast, clip: o.clip, lc: o.lc }); cv.poly(pts, m, { n: o.n || 'bevel', bw: o.bw ?? 1, bs: o.bs, tex: o.tex, bias: o.bias, cx: o.cx, cy: o.cy, tilt: o.tilt }); return id; };
export const box = (cv, x, y, w, h, m, o = {}) => plate(cv, rr(x, y, w, h, o.r ?? 0.8), m, o);
export const rod = (cv, pts, r, m, o = {}) => { const id = cv.part({ ol: o.ol || 'line', cast: o.cast ?? false, clip: o.clip, root: o.root, lc: o.lc }); cv.stroke(pts, r, m, { n: o.n, bias: o.bias, lw: o.lw }); return id; };
export const ball = (cv, x, y, rx, ry, m, o = {}) => { const id = cv.part({ ol: o.ol || 'line', cast: o.cast ?? false, clip: o.clip }); cv.ell(x, y, rx, ry, m, { bulge: o.bulge, bias: o.bias, n: o.n, rot: o.rot }); return id; };
// 部品の うえの 帯・線（はみ出さない）
export const stripe = (cv, id, pts, r, m, o = {}) => { const q = cv.part({ ol: o.ol || 'none', clip: id, cast: false }); cv.stroke(pts, r, m, { n: o.n || [-0.1, -0.25], bias: o.bias, cap0: false, cap1: false }); return q; };
export const patch = (cv, id, pts, m, o = {}) => { const q = cv.part({ ol: o.ol || 'none', clip: id, cast: false }); cv.poly(pts, m, { n: o.n || [-0.1, -0.2], tex: o.tex, bias: o.bias, bw: o.bw }); return q; };
export const seam = (cv, id, pts, d = 0.5, r = 0.14) => { cv.crease(pts, r, -d, { parts: [].concat(id) }); cv.crease(pts.map(([x, y]) => [x + 0.28, y + 0.24]), r, d * 0.5, { parts: [].concat(id) }); };
export const star = (cv, x, y, r, m = gold, o = {}) => { const id = cv.part({ ol: o.ol || 'soft', cast: false }); cv.poly(starPts(x, y, r, o.q, o.rot), m, { n: o.n || 'bevel', bw: r * 0.35 }); return id; };
// くりぬき（窓。中の 人が 見える）。かいた 後の いちばん 前の 絵に あなを あける
export function cut(cv, pts) {
  const id = cv.part({ ol: 'none', cast: false });
  cv.poly(pts, inside, { n: [0, 0] });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const X0 = Math.max(0, cv.X(x0) - 1), X1 = Math.min(cv.w - 1, cv.X(x1) + 1), Y0 = Math.max(0, cv.Y(y0) - 1), Y1 = Math.min(cv.h - 1, cv.Y(y1) + 1);
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const i = y * cv.w + x; if (cv.pt[i] === id) { cv.m[i] = -1; cv.pt[i] = 0; cv.fix[i] = -1; } }
}
// 窓わく: くりぬき ＋ まわりの ふち
export function windowHole(cv, pts, m = chrome, r = 0.42) { cv.part({ ol: 'line', cast: false }); cv.stroke([...pts, pts[0], pts[1]], r * 2, m, { n: [-0.2, -0.35] }); cut(cv, pts); }
// 人の 乗らない 窓（空の 映りこみと ななめの 光）
export function pane(cv, pts, o = {}) {
  let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
  for (const [x, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  if (o.rim) { cv.part({ ol: 'line', cast: false }); cv.stroke([...pts, pts[0], pts[1]], o.rw || 0.6, o.rim, { n: [-0.2, -0.35] }); }
  const id = cv.part({ ol: o.rim ? 'soft' : 'line', cast: false });
  cv.poly(pts, o.m || glass, { n: [0, 0], tex: bandY(cv, [[y0, 0.1], [mix(y0, y1, 0.45), -0.28], [mix(y0, y1, 0.55), -0.5], [y1, -0.32]]) });
  const w = x1 - x0, h = y1 - y0;
  if (o.shine !== false) for (const [a, b] of w > 7 ? [[0.16, 0.1], [0.34, 0.05]] : [[0.25, 0.14]]) { const X = x0 + w * a, q = Math.max(0.5, w * b), s = h * 0.45; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([[X + s, y0 - 1], [X + s + q * 2, y0 - 1], [X + q * 2 - s * 0.2, y1 + 1], [X - s * 0.2, y1 + 1]], o.m || glass, { n: [-0.1, -0.2], bias: 0.04 }); }
  return id;
}
// 窓の 中の 人の かげ（満員電車・ファンなど）
export function sil(cv, id, x, y, s, m, m2 = m) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(rr(x - 2.6 * s, y + 1.6 * s, 5.2 * s, 6 * s, 1.6 * s), m2, { n: 'row' }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(x, y, 1.9 * s, 2.1 * s, m); }

// ───────────── 車輪 ─────────────
// 左へ すすむ: はんとけいまわり。n本の スポークは 1まわりの コマで k本ぶん すすむ（つなぎめが 合う）
export const spin = (S, n, k = 1) => -(S.t * TAU * k) / n;
// よこの 車輪。o.k: 'alloy'（5本の ふとい スポーク）'disc'（あなの ならぶ 円ばん）'wire'（ほそい はりがね。むこうが すける）'wood'（木）'star'
export function wheel(cv, x, y, r, S, o = {}) {
  const k = o.k || 'alloy', m = o.m || chrome, tire = o.tire || rubber, n = o.n || (k === 'wire' ? 10 : k === 'wood' ? 8 : k === 'star' ? 5 : k === 'disc' ? 6 : 5), a0 = spin(S, n, o.sp ?? (k === 'wire' ? 3 : 2)) + (o.ph || 0);
  const dir = (a, q) => [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q];
  if (k === 'wire') {
    const tw = o.tw || 0.95;
    // スポーク（1ドットの 線）
    cv.part({ ol: 'none', cast: false });
    for (let i = 0; i < n; i++) { const a = a0 + (i * TAU) / n, p = dir(a, 0.9), q = dir(a + 0.5, 0.12); cv.line(cv.tx(p[0]) * 4, cv.ty(p[1]) * 4, cv.tx(q[0]) * 4, cv.ty(q[1]) * 4, i % 2 ? o.sc || '#aab4c8' : o.sc2 || '#e4eaf4'); }
    cv.part({ ol: 'line', cast: false });
    cv.stroke(arc(x, y, r - tw / 2, r - tw / 2, 0, 360, 26), tw / 2, tire);
    cv.part({ ol: 'soft', cast: false });
    cv.stroke(arc(x, y, r - tw - 0.24, r - tw - 0.24, 0, 360, 24), 0.3, m);
    cv.part({ ol: 'line', cast: false });
    cv.ell(x, y, r * 0.17, r * 0.17, o.hub || m);
    { const p = dir(-S.t * TAU + 0.6, 0.62); cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1], 0.5, 0.5, o.rf || lampOr); } // はんしゃばん
    return;
  }
  const rim = o.rim || (k === 'wood' ? 0.8 : 0.66);
  cv.part({ ol: 'line', cast: false });
  cv.ell(x, y, r, r, tire, { bulge: 0.75 });
  const T = cv.cur;
  if (k !== 'wood') { // みぞ
    for (let i = 0; i < 12; i++) { const a = -S.t * TAU / 6 * 1 + (i * TAU) / 12; cv.crease([dir(a, 0.9), dir(a + 0.06, 1)], 0.16, -0.3, { parts: [T] }); }
    cv.crease(arc(x, y, r * 0.84, r * 0.84, 180, 300, 10), 0.13, 0.22, { parts: [T] });
    if (o.wall) { cv.part({ ol: 'none', cast: false }); cv.stroke(arc(x, y, r * 0.8, r * 0.8, 0, 360, 22), r * 0.05, o.wall, { n: [-0.1, -0.3] }); }
  }
  cv.part({ ol: 'soft', cast: false });
  cv.ell(x, y, r * rim, r * rim, m, { bulge: 0.9 });
  if (k === 'disc') {
    for (let i = 0; i < n; i++) { const p = dir(a0 + (i * TAU) / n, rim * 0.62); cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1], r * 0.09, r * 0.09, rubber, { bias: -0.2 }); }
    ball(cv, x, y, r * 0.2, r * 0.2, o.hub || m, { ol: 'soft' });
    return;
  }
  const inn = rim * 0.84;
  cv.part({ ol: 'none', cast: false });
  cv.ell(x, y, r * inn, r * inn, o.gap || rubber, { bulge: -0.5, bias: -0.18 });
  const D = cv.cur;
  if (k === 'star') { cv.part({ ol: 'soft', cast: false, clip: D }); cv.poly(starPts(x, y, r * inn * 1.02, 0.42, a0), o.sm || m, { n: 'bevel', bw: r * 0.14 }); } else {
    for (let i = 0; i < n; i++) { const a = a0 + (i * TAU) / n; cv.part({ ol: 'soft', cast: false, clip: D }); cv.stroke([dir(a, 0.05), dir(a, inn)], k === 'wood' ? r * 0.075 : [r * 0.13, r * 0.085], o.sm || m, { lw: 0.8 }); if (k === 'alloy' && r > 5) cv.crease([dir(a, 0.2), dir(a, inn)], 0.12, -0.4, { parts: [cv.cur] }); }
  }
  ball(cv, x, y, r * (k === 'wood' ? 0.2 : 0.17), r * (k === 'wood' ? 0.2 : 0.17), o.hub || m, { ol: 'line' });
  if (o.cap) { cv.part({ ol: 'none', cast: false }); cv.ell(x, y, r * 0.08, r * 0.08, o.cap); }
}
// 前・うしろから 見た 車輪。x … まんなか、g … じめん、w … はば、h … 高さ
export function wheelF(cv, x, g, w, h, S, o = {}) {
  const id = cv.part({ ol: 'line', cast: false });
  cv.poly(rr(x - w / 2, g - h, w, h, Math.min(w, h) * 0.42), o.m || rubber, { n: 'row', cx: 0.9 });
  const p = o.pitch || 1.8;
  for (let y = g - h - p + (S.t % 0.334) * 3 * p * (o.up ? -1 : 1); y < g; y += p) cv.crease([[x - w / 2, y], [x, y + 0.5], [x + w / 2, y]], 0.16, -0.34, { parts: [id] });
  if (o.groove !== false) cv.crease([[x, g - h], [x, g]], 0.14, -0.4, { parts: [id] });
  return id;
}

// ───────────── ライト・プレート・字 ─────────────
export function headlamp(cv, x, y, rx, ry, o = {}) {
  cv.part({ ol: 'line', cast: false }); cv.ell(x, y, rx + 0.55, ry + 0.55, o.rim || chrome);
  cv.part({ ol: 'soft', cast: false }); cv.ell(x, y, rx, ry, o.m || lampOn, { bulge: 0.7 });
  cv.part({ ol: 'none', cast: false }); cv.ell(x - rx * 0.3, y - ry * 0.35, rx * 0.28, ry * 0.28, white, { bias: 0.5 });
}
export const lamp = (cv, x, y, w, h, m, r = 0.5) => { cv.part({ ol: 'line', cast: false }); cv.poly(rr(x, y, w, h, r), m, { n: 'bevel', bw: Math.min(w, h) * 0.4 }); cv.part({ ol: 'none', cast: false }); cv.ell(x + w * 0.3, y + h * 0.3, Math.min(0.4, w * 0.18), Math.min(0.4, h * 0.2), white, { bias: 0.5 }); };
const G35 = { 0: '757', 1: '262', K: '', };
const GLYPH = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11153', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '71747', 3: '71317', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717', '-': '00700', '.': '00002', '*': '05250', ' ': '00000' };
void G35;
// 3×5 ドットの 字（z … 何ドットで 1つぶ）
export function text(cv, x, y, s, col, z = 1, vert = false) {
  cv.part({ ol: 'none', cast: false });
  let X = cv.X(x), Y = cv.Y(y);
  // みぎむき（はんてん）でも 字が よめる ように、字の 場所を おぼえて おく（vehicle-fine-cache.js が もどす）
  if (cv.texts) cv.texts.push([X - 1, Y - 1, (vert ? 3 : s.length * 4 - 1) * z + 2, (vert ? s.length * 6 - 1 : 5) * z + 2]);
  for (const ch of s) { const g = GLYPH[ch]; if (g) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if ((+g[j] >> (2 - i)) & 1) for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) cv.px(X + i * z + a, Y + j * z + b, col); if (vert) Y += 6 * z; else X += 4 * z; }
}
// ナンバープレート（字は 架空: 星と 数字）
export function numberPlate(cv, x, y, s = '7-77', o = {}) { const w = s.length + 1.2; plate(cv, rr(x - w / 2, y, w, 2.1, 0.3), o.m || white, { n: [-0.1, -0.2] }); text(cv, x - w / 2 + 0.75, y + 0.45, s, o.col || '#2a7a4a'); }
export const rivets = (cv, list, m = '#ffffff') => { cv.part({ ol: 'none', cast: false }); for (const [x, y] of list) { const X = cv.X(x), Y = cv.Y(y); cv.px(X, Y, m); cv.px(X + 1, Y + 1, '#2a2438'); } };

// ───────────── ひかり・けむり（Glow の 層） ─────────────
export function gpoly(g, pts, col, a) {
  const c = hex(col), P = pts.map(([x, y]) => [(x + g.X) * 4, (y + g.Y) * 4]);
  let y0 = 1e9, y1 = -1e9; for (const [, y] of P) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let y = Math.floor(y0); y <= y1; y++) { const xs = [], yc = y + 0.5; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length]; if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax)); } xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) g.put(x, y, (c >> 16) & 255, (c >> 8) & 255, c & 255, typeof a === 'function' ? a(x / 4 - g.X, y / 4 - g.Y) : a); }
}
// 人の いる 窓の ガラス（うすい 青 と ななめの 光）
export function gglass(g, pts, o = {}) {
  let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const [x, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  const w = x1 - x0, h = y1 - y0;
  // 光の すじは 左上の かど と 右下の かど だけ（顔に かからない）
  gpoly(g, pts, o.col || '#a8dcff', (x, y) => { const u = (x - x0) / w + ((y - y0) / h) * 0.8; if ((u > 0.2 && u < 0.33) || (u > 0.38 && u < 0.42) || (u > 1.4 && u < 1.52)) return 0.46; return y < y0 + h * 0.1 ? 0.3 : o.a ?? 0.08; });
}
// けむりの もこもこ
export function puff(g, x, y, r, a = 0.8, c = ['#ffffff', '#d4dae8', '#a4acc4']) { g.ell(x, y, r + 0.3, r + 0.3, c[2], a * 0.8); g.ell(x, y, r, r, c[1], a); g.ell(x - r * 0.18, y - r * 0.22, r * 0.76, r * 0.74, c[0], a); }
// 後ろへ ながれる けむり
export function exhaust(g, S, x, y, o = {}) { const n = o.n || 4; for (let i = 0; i < n; i++) { const p = (S.t + i / n) % 1; puff(g, x + p * (o.dx ?? 9), y - p * (o.dy ?? 3) - Math.sin(i * 2.4) * 0.6, (o.r || 0.8) + p * (o.gr ?? 1.3), (o.a || 0.75) * (1 - p) ** 0.8, o.c); } }
// ライトの 光の すじ（左へ）
export function beam(g, x, y, len, w, col = '#fff2b0', a = 0.34) { gpoly(g, [[x, y - 0.7], [x - len, y - w], [x - len, y + w * 1.1], [x, y + 0.9]], col, (px) => a * Math.max(0, 1 - (x - px) / len) ** 1.2); }
export const glowDot = (g, x, y, r, col, a = 0.7) => { g.ell(x, y, r, r, col, a * 0.5, true); g.ell(x, y, r * 0.5, r * 0.5, col, a * 0.8, true); };
export function speedLines(g, S, list, col = '#ffffff', a = 0.7) { for (const [x, y, l, k] of list) { const p = (S.t + k) % 1; g.line([[x + p * 6, y], [x + p * 6 + l, y]], col, a * Math.sin(p * Math.PI), 1); } }
export function sparkles(g, S, list, cols = ['#fff6c8'], a = 0.95) { list.forEach(([x, y, r, k = 0], i) => { const p = Math.sin(((S.t + k + i * 0.29) % 1) * Math.PI); if (p > 0.25) g.star(x, y, r * p, cols[i % cols.length], a); }); }
// 走る 車体の ゆれ（すこしだけ）
export const JIG = [0, -0.25, -0.5, -0.25, 0, -0.25];
export const jig = (S) => JIG[S.f % 6];

// ───────────── よく つかう 部品 ─────────────
// はしご: 2本の ぼう と よこの ぼう
export function ladder(cv, a, b, w, n, m, o = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * w, ny = (dx / L) * w;
  for (let i = 0; i <= n; i++) { const t = (i + 0.5) / (n + 1), x = a[0] + dx * t, y = a[1] + dy * t; rod(cv, [[x, y], [x + nx, y + ny]], o.rr || 0.42, o.rm || m, { ol: 'soft' }); }
  for (const k of [1, 0]) rod(cv, [[a[0] + nx * k, a[1] + ny * k], [b[0] + nx * k, b[1] + ny * k]], o.r || 0.7, m);
}
// ひさし（しましま。すそが 波うつ）
export function awning(cv, x0, x1, y, h, ms, S, o = {}) {
  const n = o.n || Math.round((x1 - x0) / 3.4), w = (x1 - x0) / n, id = cv.part({ ol: 'line' }), sl = o.slant ?? 1.4;
  const low = []; for (let i = n; i > 0; i--) { const a = x0 - sl + ((x1 - x0 + sl * 2) * i) / n, q = (x1 - x0 + sl * 2) / n, f = wave(S.t, i * 0.13) * 0.3; low.push([a, y + h - 0.6], [a - q * 0.2, y + h + 0.8 + f], [a - q * 0.5, y + h + 1.3 + f], [a - q * 0.8, y + h + 0.8 + f]); }
  low.push([x0 - sl, y + h - 0.6]);
  cv.poly([[x0, y], [x1, y], ...low], ms[0], { n: [-0.1, -0.2], tex: bandY(cv, [[y, 0.1], [y + h * 0.6, -0.1], [y + h, -0.35], [y + h + 1.4, -0.1]]) });
  for (let i = 1; i < n; i += 2) { const a = (k) => x0 + w * k, b = (k) => x0 - sl + ((x1 - x0 + sl * 2) * k) / n; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([[a(i), y], [a(i + 1), y], [b(i + 1), y + h - 0.4], [b(i + 1), y + h + 2], [b(i), y + h + 2], [b(i), y + h - 0.4]], ms[1], { n: [-0.1, -0.2], tex: bandY(cv, [[y, 0.1], [y + h * 0.6, -0.1], [y + h, -0.35], [y + h + 1.4, -0.1]]) }); }
  rod(cv, [[x0 - 0.3, y], [x1 + 0.3, y]], 0.55, o.bar || white);
  return id;
}
// 旗（ねもと p から うしろへ なびく）
export function flag(cv, x, y, w, h, m, S, o = {}) {
  const d = o.d || 1, N = 6, up = [], lo = []; for (let i = 0; i <= N; i++) { const u = i / N, q = wave(S.t, -u * 0.7 + (o.ph || 0)) * u * (o.amp ?? 1); up.push([x + d * w * u, y + q]); lo.unshift([x + d * w * u, y + h * (1 - (o.taper || 0) * u) + q]); }
  const id = cv.part({ ol: 'line', cast: false }); cv.poly([...up, ...lo], m, { n: [-0.1, -0.2], tex: bandX(cv, d > 0 ? [[x, 0.05], [x + w * 0.35, -0.3], [x + w * 0.6, 0.1], [x + w, -0.2]] : [[x - w, -0.2], [x - w * 0.6, 0.1], [x - w * 0.35, -0.3], [x, 0.05]]) }); return id;
}
// 羽根（室外機・プロペラを 正面から）
export function fan(cv, x, y, r, S, m = steel, o = {}) { ball(cv, x, y, r, r, o.bg || rubber, { ol: 'line', bulge: -0.6 }); const D = cv.cur, n = o.n || 4; for (let i = 0; i < n; i++) { const a = -S.t * TAU / n + (i * TAU) / n; cv.part({ ol: 'soft', clip: D, cast: false }); cv.stroke([[x, y], [x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55], [x + Math.cos(a + 0.3) * r * 0.86, y + Math.sin(a + 0.3) * r * 0.86]], [r * 0.12, r * 0.26, r * 0.24], m); } if (o.cage !== false) { for (const k of [0.45, 0.75]) cv.crease(arc(x, y, r * k, r * k, 0, 360, 18), 0.13, 0.5); } ball(cv, x, y, r * 0.2, r * 0.2, m, { ol: 'soft' }); }
