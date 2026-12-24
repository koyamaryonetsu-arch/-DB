// 第5部 第1章 第4幕（第154回）: 地面に しく 絵（map.prints の art つき。c15b-ground.js の groundArt から よぶ）
//   { art: 'kingnest', x, y, w: 9, h: 5 } … 王の 巣の 床（草と 枝を まるく あんだ くぼみ。ふちは 景色の nestback・nestfront）
//   { art: 'iron', x, y, w: 2, h: 3 } … 大きな 四角い 足あと（1つ。びょうの あと つき）。だれの 物かは 書かない
import { hash2, fbm } from '../../shared/rng.js';
export const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const STR = ['#6e4c2a', '#94703c', '#c49a50', '#e0bc6c', '#f6de98', '#a8bc5c'].map(hex);
export function sheet(W, H, PR, makeCanvas, fn) { const cv = makeCanvas(W * PR, H * PR), g = cv.getContext('2d'), im = g.createImageData(W * PR, H * PR); for (let y = 0, i = 0; y < H * PR; y++) for (let x = 0; x < W * PR; x++, i += 4) { const c = fn((x + 0.5) / PR, (y + 0.5) / PR, x, y); if (!c || c[3] <= 0) continue; im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255 * (c[3] ?? 1); } g.putImageData(im, 0, 0); cv.pr = PR; return cv; }
export function kingNestSheet(p, makeCanvas) {
  const w = p.w || 9, h = p.h || 5;
  return sheet(w, h, 24, makeCanvas, (x, y, X, Y) => {
    const dx = (x - w / 2) / (w / 2 - 0.3), dy = (y - h / 2) / (h / 2 - 0.3), r = Math.hypot(dx, dy) + (fbm(X / 14, Y / 14, 71, 2) - 0.5) * 0.12, a = Math.atan2(dy, dx); if (r > 1.06) return null;
    // うずに そって ならぶ 草: 輪ごとに ずれる
    const ring = Math.floor(r * 26 + Math.sin(a * 5 + r * 9) * 0.8), e = r * 26 + Math.sin(a * 5 + r * 9) * 0.8 - ring, seg = Math.floor((a / 6.283 + 0.5) * (10 + ring * 1.6) + hash2(ring, 1, 73) * 7), k = hash2(ring, seg, 75);
    let c = k > 0.94 ? STR[5] : k > 0.62 ? STR[3] : k > 0.28 ? STR[2] : STR[1]; if (e < 0.22) c = mixc(c, STR[4], 0.7); else if (e > 0.78) c = mixc(c, STR[0], 0.6);
    c = mixc(c, STR[0], 0.42 * sm(0.75, 0.2, r) + 0.2 * sm(0.3, 1, dy * -1)); // まん中は くぼんで くらい
    return [...c, 1 - sm(0.98, 1.06, r)];
  });
}
// 骨の 板の 丸い かげ（足音の 道。ふちが やわらかい）
export const shadeSheet = (p, makeCanvas) => sheet(p.w, p.h, 16, makeCanvas, (x, y) => { const r = Math.hypot((x - p.w / 2) / (p.w / 2), (y - p.h / 2) / (p.h / 2)); return r >= 1 ? null : [52, 34, 62, 0.5 * (1 - sm(0.45, 1, r))]; });
const boxD = (x, y, cx, cy, hw, hh, r) => { const u = Math.abs(x - cx) - hw + r, v = Math.abs(y - cy) - hh + r; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r; };
export function ironSheet(p, makeCanvas) {
  const w = p.w || 2, h = p.h || 3, N = (h - 0.5) / 2.5, cx = w / 2, cy = h / 2;
  // 四角い あしうら ＋ まえに ひらく 四角い ゆび 3本。地面の 色が すける（どの 地面でも なじむ）
  let D = (x, y) => { const X = (x - cx) / N, Y = (y - cy) / N - 0.36; let d = boxD(X, Y, 0, 0.2, 0.46 - Y * 0.08, 0.5, 0.12); for (const q of [-0.5, 0, 0.5]) { const c = Math.cos(q), n = Math.sin(q), u = X * c - (Y - 0.1) * -n, v = -X * n + (Y - 0.1) * c; d = Math.min(d, boxD(u, v, 0, -0.86 - (q ? 0 : 0.08), 0.2 + (v + 0.9) * 0.05, 0.42, 0.07)); } return d * N + (fbm(x * 6, y * 6, 81, 2) - 0.5) * 0.06; };
  const D0 = D, qc = Math.cos(p.rot || 0), qs = Math.sin(p.rot || 0), rx = (x, y) => cx + (x - cx) * qc + (y - cy) * qs, ry = (x, y) => cy - (x - cx) * qs + (y - cy) * qc; // rot … 向き（0 = 北へ、Math.PI = 南へ）
  if (p.rot) D = (x, y) => D0(rx(x, y), ry(x, y));
  return sheet(w, h, 32, makeCanvas, (x, y) => {
    const d = D(x, y); if (d > 0.2) return null; const gx = D(x + 0.05, y) - D(x - 0.05, y), gy = D(x, y + 0.05) - D(x, y - 0.05), li = -(gx * 0.6 + gy * 0.8) * 9;
    if (d > 0) return li > 0.1 ? [255, 248, 226, 0.6 * (1 - sm(0.03, 0.2, d))] : [60, 36, 52, 0.4 * (1 - sm(0.03, 0.2, d))];
    if (d > -0.09) return li > 0.1 ? [40, 22, 40, 0.74] : [255, 240, 214, 0.34];
    const X = ((p.rot ? rx(x, y) : x) - cx) / N, Y = ((p.rot ? ry(x, y) : y) - cy) / N; for (const [a, b] of [[-0.3, 0.22], [0.3, 0.22], [-0.27, 0.86], [0.27, 0.86], [0, -0.92], [-0.52, -0.72], [0.52, -0.72]]) { const q = Math.hypot(X - a, Y - b); if (q < 0.08) return X - a + Y - b < 0 ? [30, 16, 34, 0.8] : [255, 240, 214, 0.42]; } // びょうの あと
    const t = Math.abs(((Y * 4) % 1 + 1) % 1 - 0.5); return [48, 28, 46, Y > 0.34 && Y < 0.76 && Math.abs(X) < 0.32 && t < 0.13 ? 0.62 : 0.46];
  });
}
