// 上の 職業の 服の どうぐ（res 8）: 色・しるし（この ゲームの 紋章）・ふちの かざり。hero-fine-regal*.js が つかう
import { fineMat, tone, cloth6, gem6, metal6, bez, arc, lerp, DEG } from './hero-fine-canvas.js';
import { mixC } from './hero-raster.js';
import { metalRamp } from './hero-outfit.js';

const memo = new Map();
const once = (k, f) => { let v = memo.get(k); if (v === undefined) { v = f(); memo.set(k, v); } return v; };
const INK = '#140c26';
// 1色から 6だんかいの みがいた 板（かげは こく、いちばん 明るい 所は ほとんど 白）
export const plate6 = (c, shine = 0.8) => once(`p${c}${shine}`, () => fineMat({
  r: [mixC(c, INK, 0.78), mixC(c, INK, 0.5), mixC(c, INK, 0.2), mixC(c, '#ffffff', 0.1), mixC(c, '#ffffff', 0.46), mixC(c, '#ffffff', shine)],
  th: [-0.36, -0.02, 0.34, 0.68, 0.9], ln: mixC(c, INK, 0.86),
}));
// 金ぞくの 名まえ（tone・hero-outfit.js の METALS）か 色（#…）
export const metalOf = (k) => (k[0] === '#' ? plate6(k) : metal6(k, metalRamp(k)));
// つやの ある ぬの（絹・ビロード）
export const silk6 = (c) => once(`s${c}`, () => fineMat({
  r: [mixC(c, INK, 0.72), mixC(c, INK, 0.44), mixC(c, INK, 0.16), c, mixC(c, '#ffffff', 0.24), mixC(c, '#ffffff', 0.55)],
  th: [-0.4, -0.04, 0.32, 0.7, 0.95], ln: mixC(c, INK, 0.82),
}));
// 毛皮
export const fur6 = (c) => once(`f${c}`, () => fineMat({
  r: [mixC(c, INK, 0.6), mixC(c, INK, 0.36), mixC(c, INK, 0.14), c, mixC(c, '#ffffff', 0.4), mixC(c, '#ffffff', 0.75)],
  th: [-0.4, -0.04, 0.26, 0.56, 0.88], ln: mixC(c, INK, 0.66),
}));
export { cloth6, gem6, tone, bez, arc, lerp, DEG };

const poly = (n, r0, r1, a0 = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = (a0 + (i * 180) / n) * DEG, r = i % 2 ? r1 : r0; return [Math.cos(a) * r, Math.sin(a) * r]; });
// ───────────── しるし（この ゲームの 紋章）。大きさ 1 の 形を かさねる。m: 金など  g: まんなかの 宝石 ─────────────
// F: 点の 形  R: わ [半けい, 太さ]  D: まる [x, y, r]（宝石）
export const SHAPES = {
  // きずなの 星: 5つの 光と、つなぐ わ
  star: { R: [[0.78, 0.13]], F: [poly(5, 1.12, 0.42)], D: [[0, 0.02, 0.3]] },
  // 夜明け: のぼる 日と 光の すじ
  dawn: { F: [[[-1.1, 0.42], [-0.62, 0.3], [0, 0.18], [0.62, 0.3], [1.1, 0.42], [0.6, 0.62], [-0.6, 0.62]], ...[-66, -33, 0, 33, 66].map((a) => { const s = Math.sin(a * DEG), c = -Math.cos(a * DEG), k = a ? 1 : 1.22; return [[s * 0.5 - c * 0.13, c * 0.5 + s * 0.13], [s * 1.12 * k, c * 1.12 * k], [s * 0.5 + c * 0.13, c * 0.5 - s * 0.13]]; })], D: [[0, 0.02, 0.34]] },
  // 夜の 角: 三日月を 下から ささえる 角と 剣
  night: { F: [[[-1.05, -1.0], [-0.72, -0.1], [0, 0.34], [0.72, -0.1], [1.05, -1.0], [1.0, 0.25], [0.42, 0.86], [0, 1.0], [-0.42, 0.86], [-1.0, 0.25]], [[0, -1.2], [0.2, -0.3], [0, 0.16], [-0.2, -0.3]]], D: [[0, 0.5, 0.24]] },
  // 日食: かけた 日と 火の こな
  eclipse: { R: [[0.82, 0.2]], F: [[[-0.2, -1.3], [0.12, -0.84], [-0.3, -0.84]], [[1.24, 0.5], [0.8, 0.42], [0.66, 0.72]], [[-1.16, 0.62], [-0.7, 0.62], [-0.86, 0.3]]], D: [[0.12, 0.06, 0.52]] },
  // 竜: ひろげた つばさと 首
  dragon: { F: [[[0, -1.15], [0.3, -0.62], [0.22, -0.2], [0.62, -0.5], [1.25, -0.86], [1.1, -0.3], [1.22, 0.1], [0.82, 0.08], [0.72, 0.5], [0.4, 0.34], [0.2, 0.7], [0, 1.2], [-0.2, 0.7], [-0.4, 0.34], [-0.72, 0.5], [-0.82, 0.08], [-1.22, 0.1], [-1.1, -0.3], [-1.25, -0.86], [-0.62, -0.5], [-0.22, -0.2], [-0.3, -0.62]]], D: [[0, 0.06, 0.24]] },
  // 大だて
  shield: { F: [[[-0.92, -0.9], [0, -1.12], [0.92, -0.9], [0.88, 0.2], [0.46, 0.84], [0, 1.18], [-0.46, 0.84], [-0.88, 0.2]]], D: [[0, -0.06, 0.38]] },
  // 明けと 宵: むきあう 2つの 月
  twin: { F: [[[-0.1, -1.1], [-0.75, -0.8], [-1.05, 0], [-0.75, 0.8], [-0.1, 1.1], [-0.52, 0.5], [-0.62, 0], [-0.52, -0.5]], [[0.1, -1.1], [0.75, -0.8], [1.05, 0], [0.75, 0.8], [0.1, 1.1], [0.52, 0.5], [0.62, 0], [0.52, -0.5]]], D: [[0, 0, 0.34]] },
  // 空: 日と しずく
  sky: { R: [[0.56, 0.14]], F: [...[0, 45, 90, 135, 180, 225, 315].map((a) => { const s = Math.sin(a * DEG), c = -Math.cos(a * DEG); return [[s * 0.76 - c * 0.12, c * 0.76 + s * 0.12], [s * 1.16, c * 1.16], [s * 0.76 + c * 0.12, c * 0.76 - s * 0.12]]; })], D: [[0, 0, 0.32]] },
  // 4つの とがった 光（魔法）
  spark: { R: [[0.7, 0.1]], F: [poly(4, 1.25, 0.28)], D: [[0, 0, 0.26]] },
  // うずの 陣（軍師）
  swirl: { R: [[1.06, 0.11]], F: [], S: [0, 180].map((a) => { const q = []; for (let i = 0; i <= 9; i++) { const t = (a + i * 24) * DEG, r = 0.16 + i * 0.068; q.push([Math.cos(t) * r, Math.sin(t) * r]); } return [q, [0.1, 0.13, 0.16, 0.18, 0.2, 0.2, 0.18, 0.15, 0.1, 0.05]]; }), D: [[0, 0, 0.24]] },
  // 魚（船長の しるし）
  fish: { F: [[[-1.3, 0], [-0.9, -0.46], [-0.3, -0.62], [0.3, -0.42], [0.66, -0.1], [1.24, -0.6], [1.08, 0], [1.24, 0.6], [0.66, 0.1], [0.3, 0.42], [-0.3, 0.62], [-0.9, 0.46]]], D: [[-0.8, -0.08, 0.16]] },
  // 天びん（国を まもる）
  scale: { F: [[[-0.12, -1.1], [0.12, -1.1], [0.14, 0.7], [0.5, 1.0], [-0.5, 1.0], [-0.14, 0.7]], [[-1.0, -0.72], [1.0, -0.72], [1.0, -0.5], [-1.0, -0.5]], [[-1.24, 0.1], [-0.56, 0.1], [-0.9, 0.46]], [[1.24, 0.1], [0.56, 0.1], [0.9, 0.46]]], D: [[0, -0.6, 0.24]] },
  // 円と 三つの 角（ものの つくりかえ）
  ring: { R: [[1.02, 0.12], [0.42, 0.1]], F: [[[0, -1.0], [0.16, -0.66], [-0.16, -0.66]], [[0.87, 0.5], [0.5, 0.5], [0.66, 0.2]], [[-0.87, 0.5], [-0.5, 0.5], [-0.66, 0.2]]], D: [[0, 0, 0.26]] },
  // 若葉
  leaf: { F: [[[0, -1.15], [0.36, -0.5], [0.3, 0.2], [0, 0.6], [-0.3, 0.2], [-0.36, -0.5]], [[-1.1, -0.3], [-0.5, -0.1], [-0.12, 0.6], [0, 1.1], [-0.62, 0.7]], [[1.1, -0.3], [0.5, -0.1], [0.12, 0.6], [0, 1.1], [0.62, 0.7]]], D: [[0, 0.02, 0.18]] },
  // 雪の 結晶
  flake: { F: [poly(6, 1.18, 0.3), ...[30, 90, 150, 210, 270, 330].map((a) => { const s = Math.sin(a * DEG), c = -Math.cos(a * DEG); return [[s * 0.66, c * 0.66], [s * 0.86 - c * 0.12, c * 0.86 + s * 0.12], [s * 1.04, c * 1.04], [s * 0.86 + c * 0.12, c * 0.86 - s * 0.12]]; })], D: [[0, 0, 0.26]] },
  // 銀河: ななめの わと 星
  orbit: { F: [poly(4, 0.95, 0.3), [[-1.25, 0.5], [-0.5, 0.42], [0.5, 0], [1.25, -0.62], [0.72, 0.1], [-0.3, 0.66]]], D: [[0, 0, 0.28]] },
  // 羅針
  compass: { R: [[0.8, 0.13]], F: [poly(4, 1.24, 0.24), poly(4, 0.72, 0.2, -45)], D: [[0, 0, 0.24]] },
  // 花
  heart: { F: [[[0, -0.45], [0.3, -0.86], [0.76, -0.86], [1.04, -0.4], [0.86, 0.16], [0, 1.0], [-0.86, 0.16], [-1.04, -0.4], [-0.76, -0.86], [-0.3, -0.86]]], D: [[0, 0, 0.32]] },
};
// clip: その パーツの 上だけ  flat: ぬのの ぬいとり（うすい）
export function emblem(cv, kind, x, y, r, m, g, { clip = null, flat = false, sx = 1, line = 'line' } = {}) {
  const S = SHAPES[kind] || SHAPES.star, q = r / 1.2; // xf の 横のばし（1.2）を もどす
  const T = (l) => l.map(([u, v]) => [x + u * q * sx, y + v * r]);
  for (const [rr, w] of S.R || []) {
    cv.part({ ol: flat ? 'soft' : line, clip, cast: !flat });
    cv.stroke(T(arc(0, 0, rr, rr, 0, 360, 18)), Math.max(0.15, w * r), m, flat ? { n: [-0.1, -0.2] } : { lw: 0.8 });
  }
  for (const [l, w] of S.S || []) { cv.part({ ol: flat ? 'soft' : line, clip, cast: !flat }); cv.stroke(T(l), w.map((v) => v * r * 1.1), m, flat ? { n: [-0.1, -0.2] } : { lw: 0.8 }); }
  for (const f of S.F) {
    cv.part({ ol: flat ? 'soft' : line, clip, cast: !flat });
    cv.poly(T(f), m, flat ? { n: 'sphere', cx: 0.35, cy: 0.5 } : { n: 'bevel', bw: r * 0.24, bs: 0.9 });
  }
  for (const [u, v, d] of S.D || []) jewel(cv, x + u * q * sx, y + v * r, d * q * sx, d * r, g, clip);
}
// きらめき（十字の 光。t で ひかったり 消えたり）
export function glint(cv, x, y, big, on, col = '#fff6d0') {
  cv.part({ ol: 'none', cast: false });
  const X = cv.X(x), Y = cv.Y(y), q = cv.warp ? cv.warp(X / cv.k - cv.mg.l, Y / cv.k - cv.mg.t) : [0, 0];
  if (!on.has(cv.m[(Y + Math.round(q[1] * cv.k)) * cv.w + X + Math.round(q[0] * cv.k)])) return; // 髪や 手の 上には 出さない
  cv.px(X, Y, '#ffffff');
  for (let i = 1; i <= big; i++) for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) cv.px(X + a, Y + b, i === big ? col : '#ffffff');
}
// 宝石（まるい・きらっと 光る）
export function jewel(cv, x, y, rx, ry, g, clip = null, frame = null) {
  if (frame) { cv.part({ ol: 'line', clip }); cv.ell(x, y, rx * 1.5, ry * 1.45, frame, { bulge: 0.95 }); }
  cv.part({ ol: 'soft', clip });
  cv.ell(x, y, rx, ry, g, { bulge: 1 });
  if (ry < 0.4) return;
  cv.part({ ol: 'none', cast: false, clip });
  const hx = cv.X(x - rx * 0.36), hy = cv.Y(y - ry * 0.4);
  cv.px(hx, hy, '#ffffff');
  if (ry > 0.6) { cv.px(hx + 1, hy, '#ffffff'); cv.px(hx, hy + 1, '#fff6ff'); }
}
// ふちどり（あつみの ある 金の 線）。かげの 線を 下に 1本
export function edge(cv, pts, id, m, r = 0.3) {
  cv.part({ ol: 'soft', clip: id, cast: false });
  cv.stroke(pts, r, m, { n: [-0.12, -0.3], lw: 0.6 });
}
// すその ぬいとり: 2本の 線の あいだに ならぶ 形。pts は ひだりから みぎへ、up: 線の 上がわへの はば
export function hemBand(cv, pts, id, m, up, { r = 0.2, n = 5, motif = 'dia', g = null, bg = null } = {}) {
  if (bg) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(pts.map(([x, y]) => [x, y - up * 0.5]), up * 0.5, bg, { n: [0.05, -0.05] }); id = [].concat(id, cv.cur); }
  edge(cv, pts.map(([x, y]) => [x, y - 0.3]), id, m, r + 0.04);
  cv.part({ ol: 'none', clip: id, cast: false });
  cv.stroke(pts.map(([x, y]) => [x, y - up]), r * 0.62, m, { n: [-0.1, -0.2] });
  let len = 0; const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = (d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; return lerp(pts[i - 1], pts[i], (d - L[i - 1]) / (L[i] - L[i - 1] || 1)); };
  const h = (up - 0.5) / 2;
  for (let i = 0; i < n; i++) {
    const [x, y0] = at(((i + 0.5) / n) * len), y = y0 - 0.42 - h, w = h * 0.86;
    cv.part({ ol: 'none', clip: id, cast: false });
    if (motif === 'dot') cv.ell(x, y, w * 0.6, h * 0.62, g || m, { bulge: 0.8 });
    else if (motif === 'wave') cv.stroke(bez([x - w * 1.5, y + h * 0.5], [x, y - h * 1.6], [x + w * 1.5, y + h * 0.5], 5), 0.14, m, { n: [0, -0.2] });
    else if (motif === 'leaf') { cv.stroke([[x - w * 1.2, y + h * 0.5], [x + w * 0.3, y - h * 0.55]], [0.1, 0.22], m, { n: [0, -0.2] }); cv.stroke([[x + w * 1.3, y + h * 0.5], [x + w * 0.4, y - h * 0.1]], [0.08, 0.18], m, { n: [0, -0.2] }); } else if (motif === 'fang') cv.poly([[x - w * 1.1, y + h], [x, y - h], [x + w * 1.1, y + h]], m, { n: [0, -0.15] });
    else cv.poly([[x, y - h], [x + w, y], [x, y + h], [x - w, y]], g && i % 2 ? g : m, { n: [0, -0.15] });
  }
}
