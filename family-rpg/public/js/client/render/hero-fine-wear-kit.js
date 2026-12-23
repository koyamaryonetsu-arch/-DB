// こまかい 服（道着・はかま・背広・コート・制服・作業服…）の 色と 線の どうぐ。服の 部品は hero-fine-wear*.js
//   くろい 服は 青むらさきの 照り返しの ある 色（dark6）に する（くろい かたまりに 見えない）
import { fineMat, cloth6, tone, metal6, gem6, bez, lerp, arc, fold, stitch, trim, T6 } from './hero-fine-canvas.js';
import { mat, matInfo, mixC, toHex, hex, ramp } from './hero-raster.js';
import { metalRamp } from './hero-outfit.js';

export { bez, lerp, arc, fold, stitch, trim, tone, gem6, cloth6, mixC };
const memo = new Map();
const once = (key, make) => {
  let v = memo.get(key);
  if (v === undefined) { v = make(); memo.set(key, v); }
  return v;
};
export const lumOf = (c) => { const n = hex(c); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };
export const gold = () => tone('gold'), silver = () => tone('silver'), leather = () => tone('leather');
// くらい ぬの: かげは こい まま、ひかりと 照り返しは 青むらさきへ
export const dark6 = (c, sheen = '#8fa2ee') => once('d' + c + sheen, () => fineMat({
  r: [mixC(c, '#04020a', 0.62), mixC(c, '#04020a', 0.3), c, mixC(c, sheen, 0.2), mixC(c, sheen, 0.42), mixC(c, mixC(sheen, '#ffffff', 0.35), 0.68)], th: [-0.4, -0.06, 0.34, 0.66, 0.88], ln: mixC(c, '#04020a', 0.7),
}));
// サテン・エナメル（つやの つよい くろ）
export const satin6 = (c) => once('s' + c, () => fineMat({
  r: [mixC(c, '#04020a', 0.5), mixC(c, '#04020a', 0.2), c, mixC(c, '#9aacff', 0.16), mixC(c, '#b4c4ff', 0.36), mixC(c, '#e8eeff', 0.8)], th: [-0.3, 0.08, 0.46, 0.7, 0.9], ln: mixC(c, '#04020a', 0.7),
}));
// 白い ぬの: かげは うすい 青むらさき（まっ白で とばない）
export const white6 = (c = '#f6f5fb', sh = '#8c8ab4') => once('w' + c + sh, () => fineMat({
  r: [mixC(sh, '#1c1436', 0.42), mixC(sh, c, 0.12), mixC(sh, c, 0.48), mixC(sh, c, 0.8), c, '#ffffff'], th: [-0.44, -0.1, 0.24, 0.54, 0.86], ln: mixC(sh, '#1c1436', 0.62),
}));
// ひかる 色（ネオン・反射材）
export const glow6 = (c) => once('g' + c, () => mat({ r: [c, mixC(c, '#ffffff', 0.22), mixC(c, '#ffffff', 0.7)], th: [0.45, 0.96], emit: true, ln: mixC(c, '#0a0818', 0.55) }));
export const flat = (c) => once('f' + c, () => fineMat({ r: [c, c, c], th: [-5, 5], ln: mixC(c, '#140c26', 0.55) }));
export const metal = (k) => metal6(k, metalRamp(k));
// 色 → ふさわしい ぬの
export function fab(c) {
  const l = lumOf(c);
  if (l < 62) return dark6(c);
  if (l > 216) return white6(mixC(c, '#ffffff', 0.35), mixC(c, '#5a54a0', 0.55));
  return cloth6(c);
}
// 今の 部品の ざいしつ → こまかい ざいしつ（色は おなじ）
export function up(id) {
  if (id === null || id === undefined) return null;
  return once('u' + id, () => {
    const M = matInfo(id);
    if (M.emit || M.cols.length < 4) return id;
    if (M.spec && M.cols.length === 5) { const r = [...M.cols].map(toHex); return fineMat({ r: [mixC(r[0], '#140c26', 0.3), mixC(r[0], r[1], 0.5), mixC(r[1], r[2], 0.35), mixC(r[2], r[3], 0.25), r[3], mixC(r[4], '#ffffff', 0.6)], th: [-0.36, -0.02, 0.34, 0.66, 0.9], ln: mixC(r[0], '#140c26', 0.5) }); }
    return fab(toHex(M.cols[2]));
  });
}
export const colOf = (id) => toHex(matInfo(id).cols[Math.min(2, matInfo(id).cols.length - 1)]);
void ramp; void T6;

// ───────────── 形の どうぐ ─────────────
export const at16 = (pts) => pts.map(([u, v]) => [16 + u, v]);
// みぎ はんぶん（うえ → した）から 左右 おなじ 形
export const sym = (r) => [...r.map(([u, v]) => [16 + u, v]), ...r.map(([u, v]) => [16 - u, v]).reverse()];
export const sx = 1 / 1.2; // からだの よこ 1.2ばいを うちけす（まるい もの）
export const ball = (cv, x, y, r, m, o = {}) => cv.ell(x, y, r * sx, r, m, { bulge: 0.95, ...o });
// 星（5つの さき）
export function starPts(x, y, r, q = 0.45, n = 5, a0 = -90) {
  const o = [];
  for (let i = 0; i < n * 2; i++) { const a = ((a0 + (i * 180) / n) * Math.PI) / 180, k = i % 2 ? r * q : r; o.push([x + Math.cos(a) * k * sx, y + Math.sin(a) * k]); }
  return o;
}
// 白い きらめき（十字）
export function glint(cv, x, y, s = 1, c = '#ffffff') {
  cv.part({ ol: 'none', cast: false });
  const X = cv.X(x), Y = cv.Y(y);
  cv.px(X, Y, '#ffffff');
  for (let i = 1; i <= s; i++) for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) cv.px(X + a, Y + b, c);
}
// ボタン（金・銀。上に ひかり）
export function button(cv, x, y, m = gold(), r = 0.42) {
  cv.part({ ol: 'soft' });
  ball(cv, x, y, r, m);
}

// ───────────── しるし（この ゲームの 物。むね・せなか・うで） ─────────────
// r: 大きさ（たて）  ring: まるい わ
const G = {
  star: (x, y, r) => [starPts(x, y, r, 0.46)],
  sun: (x, y, r) => [starPts(x, y, r, 0.66, 12)],
  flame: (x, y, r) => [[[0, -1], [0.28, -0.5], [0.62, -0.62], [0.56, -0.16], [0.86, 0.1], [0.72, 0.62], [0.32, 0.94], [-0.3, 0.94], [-0.72, 0.62], [-0.84, 0.1], [-0.5, -0.24], [-0.3, -0.62]].map(([u, v]) => [x + u * r * sx, y + v * r])],
  bolt: (x, y, r) => [[[0.3, -1], [-0.62, 0.14], [-0.06, 0.14], [-0.34, 1], [0.64, -0.24], [0.1, -0.24], [0.52, -1]].map(([u, v]) => [x + u * r * sx, y + v * r])],
  heart: (x, y, r) => [[[0, -0.42], [0.32, -0.86], [0.76, -0.86], [1, -0.42], [0.86, 0.08], [0, 0.96], [-0.86, 0.08], [-1, -0.42], [-0.76, -0.86], [-0.32, -0.86]].map(([u, v]) => [x + u * r * sx, y + v * r])],
  leaf: (x, y, r) => [0, 72, 144, 216, 288].map((d) => { const a = ((d - 90) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [[0.12, 0], [0.5, -0.36], [0.98, -0.12], [0.84, 0], [0.98, 0.12], [0.5, 0.36]].map(([u, v]) => [x + (u * c - v * s) * r * sx, y + (u * s + v * c) * r]); }),
  fan: (x, y, r) => [0, 90, 180, 270].map((d) => { const a = ((d - 60) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [[0.1, -0.05], [0.42, -0.5], [0.86, -0.42], [0.98, 0.02], [0.6, 0.16]].map(([u, v]) => [x + (u * c - v * s) * r * sx, y + (u * s + v * c) * r]); }),
  moon: (x, y, r) => [[...arcN(x, y, r, -50, 230), ...arcN(x + 0.1 * r, y - 0.36 * r, r * 0.76, 215, -35)]],
  wave: (x, y, r) => [[...arcN(x, y, r, 0, 180), [x - r * sx, y], [x - 0.5 * r * sx, y - 0.5 * r], [x + 0.06 * r * sx, y - 0.1 * r], [x + 0.1 * r * sx, y - 0.62 * r], [x + 0.62 * r * sx, y - 0.66 * r], [x + 0.84 * r * sx, y - 0.2 * r]]],
  play: (x, y, r) => [[[-0.7, -0.9], [0.95, 0], [-0.7, 0.9]].map(([u, v]) => [x + u * r * sx, y + v * r])],
  dia: (x, y, r) => [[[0, -1], [0.72, 0], [0, 1], [-0.72, 0]].map(([u, v]) => [x + u * r * sx, y + v * r])],
};
function arcN(x, y, r, a0, a1, n = 14) { const o = []; for (let i = 0; i <= n; i++) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; o.push([x + Math.cos(a) * r * sx, y + Math.sin(a) * r]); } return o; }
export function mark(cv, x, y, r, k, m = gold(), o = {}) {
  let i = 0;
  for (const p of G[k](x, y, r)) { cv.part({ ol: o.ol || 'line', clip: o.clip, cast: o.cast }); cv.poly(p, Array.isArray(m) ? m[i++ % m.length] : m, { n: 'bevel', bw: Math.min(0.5, r * 0.3), bs: 0.8 }); }
}
// せなかの 大きな 紋: わ（金・銀） ＋ なかの しるし。c: なかの 地の 色
export function backMon(cv, x, y, r, C) {
  const clip = null;
  const ring = C.ring || gold();
  if (C.disc) { cv.part({ ol: 'line', clip, cast: false }); ball(cv, x, y, r, C.disc, { bulge: 0.35 }); }
  const id = cv.cur;
  cv.part({ ol: 'line', clip, cast: false });
  cv.stroke(arcN(x, y, r * 0.93, 0, 360, 30), r * 0.1 + 0.1, ring, { lw: 0.7 });
  mark(cv, x, y, r * (C.k === 'star' || C.k === 'leaf' ? 0.74 : 0.66), C.k, C.m || ring, { clip, cast: false });
  if (C.m2) mark(cv, x, y + (C.k2 === 'flame' ? 0.12 : 0) * r, r * 0.34, C.k2 || C.k, C.m2, { clip, cast: false, ol: 'soft' });
  void id;
}
