// 第5部 第1章 第2幕（第151回）: 地面に しく 大きな 1まいの 絵 … map.prints の { art: 'look' ｜ 'rock' ｜ 'nest', x, y（まん中）, w, h（マス） }
// ★ 仮の 絵（作り直し）。絵の 係の 版が できたら この ファイルごと 入れかえる（出す 名前は groundArt だけ。かえす 物は 紙の ならび。c.pr … 1マスの ドット）
import { hash2, fbm } from '../../shared/rng.js';
import { makeCanvas } from './pixel.js';

const PR = 16, cl = (v) => Math.max(0, Math.min(255, v));
const paint = (w, h, fn) => {
  const c = makeCanvas(w * PR, h * PR), g = c.getContext('2d'), im = g.createImageData(c.width, c.height), q = im.data;
  for (let y = 0, i = 0; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) { const r = fn((x + 0.5) / PR, (y + 0.5) / PR, x, y); if (!r) continue; q[i] = cl(r[0]); q[i + 1] = cl(r[1]); q[i + 2] = cl(r[2]); q[i + 3] = r[3] ?? 255; }
  g.putImageData(im, 0, 0); c.pr = PR;
  return c;
};
// 岩の 上の 面: 大きな ひび（いちばん 近い 点と 2番目の 差）
function slab(x, y) {
  const k = 2.6, X = Math.floor(x / k), Y = Math.floor(y / k);
  let a = 9, b = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = X + i, v = Y + j, d = Math.hypot((u + 0.15 + hash2(u, v, 5) * 0.7) * k - x, ((v + 0.15 + hash2(u, v, 6) * 0.7) * k - y) * 1.25); if (d < a) { b = a; a = d; id = hash2(u, v, 7); } else if (d < b) b = d; }
  const e = b - a, n = fbm(x * 1.7, y * 1.7, 9, 2), l = 222 + id * 14 + (n - 0.5) * 34;
  if (e < 0.09) return [148, 116, 82];
  if (e < 0.2) return [l + 14, l - 4, l - 44];
  return n > 0.66 ? [186, 198, 120] : [l, l - 20, l - 62];
}
const side = (x, y, t) => { const n = Math.sin((y + fbm(x, y, 3, 2) * 0.6) * 9) * 10, k = 1 - t * 0.3; return [(168 + n) * k, (122 + n) * k, (82 + n) * k]; };
function look(p) {
  const d = (x, y) => (Math.hypot((x - p.w / 2) / (p.w / 2 - 0.5), (y - p.h / 2 + 0.5) / (p.h / 2 - 1)) - 1) * 3 + (fbm(x, y, 21, 2) - 0.5) * 0.7;
  return paint(p.w, p.h, (x, y) => { const v = d(x, y); if (v < -0.12) return slab(x, y); if (v < 0) return [112, 150, 74]; const u = d(x, y - 0.8); return u < 0 && y > p.h / 2 ? side(x, y, (v + 0.2) / 1.6) : null; });
}
function rock(p) {
  const on = new Set(p.cells.map(([x, y]) => y * 64 + x)), at = (x, y) => on.has(Math.floor(y) * 64 + Math.floor(x));
  const ox = p.x + 0.5 - p.w / 2, oy = p.y + 0.5 - p.h / 2;
  return paint(p.w, p.h, (x, y) => {
    const j = (fbm(x * 1.3, y * 1.3, 4, 2) - 0.5) * 0.7, X = x + ox + j, Y = y + oy + j;
    if (at(X, Y)) return at(X - 0.16, Y) && at(X + 0.16, Y) && at(X, Y - 0.16) && at(X, Y + 0.16) ? slab(x, y) : [112, 150, 74];
    for (let k = 1; k <= 3; k++) if (at(X, Y - k)) { const by = Math.floor(Y - k); return p.drop?.(Math.floor(X), by) || k === 1 ? side(x, y, k / 3) : null; }
    return null;
  });
}
function nest(p) {
  return paint(p.w, p.h, (x, y) => {
    const u = (x - p.w / 2) / (p.w / 2), v = (y - p.h / 2) / (p.h / 2), r = Math.hypot(u, v) + (fbm(x, y, 8, 2) - 0.5) * 0.05;
    if (r > 0.99) return null;
    const a = Math.atan2(v, u) + r * 0.5, s = Math.floor(r * 58), q = hash2(Math.floor((a + 4) * (10 + s * 0.8) + hash2(s, 1, 3) * 9), s, 12), f = 1 - Math.max(0, r - 0.9) * 6;
    const c = r < 0.27 ? [176, 146, 92] : r < 0.33 ? [150, 132, 74] : [176, 180, 88];
    const k = (q - 0.5) * 44; return [c[0] + k, c[1] + k, c[2] + k * 0.7, 255 * Math.max(0, Math.min(1, f))];
  });
}
export const groundArt = (p) => [(p.art === 'nest' ? nest : p.art === 'rock' ? rock : look)(p)];
