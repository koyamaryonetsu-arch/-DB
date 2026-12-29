// 第6部 第1章 第4幕の 大写しの どうぐ（c18a-cut-art.js の もの ＋ 第3幕で つかった 小さな 物）
export { scene, fine, put, glow, vig, tone, weave, so, mix, sm, cl, rnd, rr, thumbHand, holdHand, THR, IRON, FELT, SAIL } from './c18a-cut-art.js';
export const TAU = Math.PI * 2;
export const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
export const box = (g, f, c) => { g.fillStyle = c; g.fillRect(f.x0, f.y0, f.w, f.h); };
export const full = (g, c) => g.drawImage(c, -c.width / 8, -c.height / 8, c.width / 4, c.height / 4);
export const pg = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); };
export const circ = (x, y, r, n = 18, b = r) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * b]);
export const across = (K, f, L, ids) => { for (const [ys, w = 1] of L) { const P = ys.map((y, i) => [f.x0 - 6 + (f.w + 21) * i / (ys.length - 1), y]); K.crease(P.map(([x, y]) => [x, y + 1.6]), 1.5 * w, -0.1, ids); K.crease(P, 0.8 * w, -0.24, ids); K.crease(P.map(([x, y]) => [x, y - 1.3]), 0.5 * w, 0.16, ids); } };
