// 第147回: 料理の 絵の 道具（色・つや・ソース・お皿・味の しるし）。ますめは 160×160
import { cv, rr, lin, rad, star, suitPath, outlined } from './room-casino-art.js';

export { cv, rr, lin, rad, star, suitPath, outlined };
export const INK = '#3a1a10'; // ふちどり（こげ茶）
export const TAU = Math.PI * 2;

// 味の 色 [明るい・まん中・こい]
export const TASTE = {
  shio: ['#ffffff', '#fdf4e0', '#dccaa8'], shoyu: ['#c07a34', '#8e4a1a', '#5a2a0c'], ume: ['#ffb4c6', '#f0688c', '#b83058'], egg: ['#fff0a0', '#ffd044', '#e09a1a'], spice: ['#f8b84a', '#d8801c', '#96480c'],
  ketchup: ['#ff7a5a', '#e63c26', '#a01a10'], miso: ['#dca860', '#b87430', '#7a4414'], sauce: ['#8a4a28', '#5a2814', '#341206'], hot: ['#ff7a3a', '#e2381a', '#9a160a'], cheese: ['#ffe88a', '#ffc636', '#dc8e14'],
  lemon: ['#fffab0', '#ffe646', '#d8ac18'], butter: ['#fff6bc', '#ffe07a', '#dca838'], dressing: ['#c8ec7a', '#8cc83e', '#52861e'], goma: ['#efe0ba', '#cfb886', '#92784a'], mayo: ['#fffdf0', '#fdf0bc', '#dcc07a'], tomato: ['#ff8468', '#ec4630', '#a81e12'],
  berry: ['#ffa2b4', '#f4567a', '#b8244c'], choco: ['#9a6038', '#6a3a1e', '#3e1c0c'], curry: ['#f4b444', '#d48a1c', '#8e520c'], matcha: ['#c4dc84', '#8ab448', '#567c22'], vanilla: ['#fffdf2', '#fff0c8', '#e4c484'], orange: ['#ffcc6e', '#ff9a2a', '#cc6208'],
  grape: ['#c49cf0', '#9060d4', '#58309a'], soda: ['#c4f2ff', '#74d4f4', '#2e94c4'], cream: ['#ffffff', '#fff4dc', '#e2ca9c'],
};
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = hx(a), B = hx(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
export const mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
export const rng = (s) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

export const E = (x, cx, cy, rx, ry, f, rot = 0) => { x.fillStyle = f; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); x.fill(); };
export const R = (x, a, b, w, h, r, f) => { x.fillStyle = f; rr(x, a, b, w, h, r); x.fill(); };
export const P = (x, pts, f) => { x.fillStyle = f; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
export const L = (x, pts, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
export const path = (x, d, f, w = 0, s = null) => { const p = new Path2D(d); if (f) { x.fillStyle = f; x.fill(p); } if (w) { x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = s; x.stroke(p); } return p; };
// つやの ある 玉（C: [明・中・こい]）
export function ball(x, cx, cy, rx, ry, C, rot = 0, gloss = 0.55) {
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(rx, ry);
  const g = x.createRadialGradient(-0.32, -0.42, 0.05, 0, 0, 1.02); g.addColorStop(0, C[0]); g.addColorStop(0.55, C[1]); g.addColorStop(1, C[2]);
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.fill();
  if (gloss) { x.fillStyle = `rgba(255, 255, 255, ${gloss})`; x.beginPath(); x.ellipse(-0.38, -0.5, 0.28, 0.15, -0.5, 0, TAU); x.fill(); }
  x.restore();
}
export const clip = (x, d, f) => { x.save(); x.clip(typeof d === 'string' ? new Path2D(d) : d); f(); x.restore(); };
export const ell = (cx, cy, rx, ry) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, 0, 0, TAU); return p; };
// つぶ（だ円の 中に ちらす。いつも 同じ ところ）
export function bits(x, cx, cy, rx, ry, n, seed, f) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const a = r() * TAU, k = Math.sqrt(r()); f(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, r, i); }
}
// 上から たれる ソース（だ円の 屋根 + しずく）
export function drip(x, cx, cy, rx, ry, C, len = 16, seed = 3) {
  const r = rng(seed), n = 7, g = lin(x, 0, cy - ry, 0, cy + ry + len, C[0], C[1], C[1], C[2]);
  x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, Math.PI, TAU);
  for (let i = n; i > 0; i--) {
    const a = cx - rx + (rx * 2 * i) / n, b = cx - rx + (rx * 2 * (i - 1)) / n, m = (a + b) / 2, base = (u) => cy + ry * 0.92 * Math.sqrt(Math.max(0, 1 - ((u - cx) / rx) ** 2)), l = (i % 2 ? 0.5 + r() * 0.5 : 0.05) * len;
    x.lineTo(a, base(a)); x.bezierCurveTo(a - 1, base(m) + l, b + 1, base(m) + l, b, base(b));
  }
  x.closePath(); x.fill();
  x.fillStyle = 'rgba(255, 255, 255, 0.45)'; x.beginPath(); x.ellipse(cx - rx * 0.38, cy - ry * 0.32, rx * 0.3, ry * 0.2, -0.15, 0, TAU); x.fill();
}
// ぐねぐねの 線（ケチャップ・マヨネーズ）
export function zig(x, cx, cy, w, h, n, C, lw = 5) {
  const pts = []; for (let i = 0; i <= n; i++) pts.push([cx - w / 2 + (w * i) / n, cy + (i % 2 ? h / 2 : -h / 2)]);
  const go = (col, wd, dy) => { x.strokeStyle = col; x.lineWidth = wd; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(pts[0][0], pts[0][1] + dy); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i]; x.bezierCurveTo((a + c) / 2, b + dy, (a + c) / 2, d + dy, c, d + dy); } x.stroke(); };
  go(C[2], lw + 1.6, 1); go(C[1], lw, 0); go(C[0], lw * 0.34, -lw * 0.22);
}

// ───────── うつわ ─────────
// 丸い 皿（C: ふちの 色）
export function plate(x, C = '#6ab0e0', cy = 122, rx = 70, ry = 25) {
  E(x, 80, cy + 5, rx - 8, ry - 2, '#a89c90'); E(x, 80, cy, rx, ry, '#ffffff'); E(x, 80, cy, rx - 3, ry - 1.6, C); E(x, 80, cy, rx - 7, ry - 3.6, '#ffffff');
  E(x, 80, cy + 0.6, rx - 14, ry - 7, lin(x, 0, cy - ry, 0, cy + ry, '#e4dcd2', '#fffdf8')); x.fillStyle = 'rgba(255, 255, 255, 0.9)'; x.beginPath(); x.ellipse(40, cy - 9, 10, 2.4, -0.42, 0, TAU); x.fill();
}
export function board(x, a = 14, b = 104, w = 132, h = 30) {
  R(x, a, b + 6, w, h, 9, '#6a3a18'); R(x, a, b, w, h, 9, lin(x, 0, b, 0, b + h, '#dcaa6a', '#c08848'));
  for (let i = 0; i < 5; i++) L(x, [[a + 10 + i * 5, b + 5 + i * 5], [a + w - 14 - i * 4, b + 4.5 + i * 5]], 1, 'rgba(110, 60, 20, 0.35)');
}
export function slab(x, C = ['#5a86b0', '#38608a', '#223e60'], a = 12, b = 106, w = 136, h = 28) { R(x, a, b + 5, w, h, 6, C[2]); R(x, a, b, w, h, 6, C[1]); R(x, a + 4, b + 3, w - 8, h - 7, 4, lin(x, 0, b, 0, b + h, C[0], C[1])); }
export function iron(x, cy = 120) { R(x, 20, cy + 14, 120, 11, 5, '#a0622c'); E(x, 80, cy + 5, 64, 24, '#1c1a20'); E(x, 80, cy, 64, 24, '#4a4650'); E(x, 80, cy, 58, 20, lin(x, 0, cy - 20, 0, cy + 20, '#1e1c22', '#38343e')); for (const s of [-1, 1]) R(x, 80 + s * 66 - 8, cy - 5, 16, 11, 4, '#38343e'); }
// おわん（C: 外の 色・rim: ふちの 色）。中の 面は だ円 (80, cy, rx-6, ry-3)
export function bowl(x, C, rim, cy = 84, rx = 62, ry = 19, bot = 137) {
  path(x, `M${80 - rx} ${cy}C${80 - rx + 2} ${cy + 34} ${80 - 30} ${bot - 6} ${80 - 24} ${bot - 6}L${80 - 22} ${bot}H${80 + 22}L${80 + 24} ${bot - 6}C${80 + 30} ${bot - 6} ${80 + rx - 2} ${cy + 34} ${80 + rx} ${cy}Z`, lin(x, 80 - rx, 0, 80 + rx, 0, C[1], C[0], C[1], C[2]));
  E(x, 80, cy, rx, ry, rim); E(x, 80, cy, rx - 4, ry - 2.6, C[2]);
  x.fillStyle = 'rgba(255, 255, 255, 0.4)'; x.beginPath(); x.ellipse(80 - rx * 0.62, cy + 26, 4, 11, 0.4, 0, TAU); x.fill();
}
export const liquid = (x, C, cy = 86, rx = 56, ry = 15.4) => { E(x, 80, cy, rx, ry, lin(x, 0, cy - ry, 0, cy + ry, C[2], C[1], C[0])); x.strokeStyle = 'rgba(255, 255, 255, 0.35)'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(80, cy, rx - 5, ry - 3, 0, 2.4, 4.0); x.stroke(); };

// ───────── そえる 物 ─────────
export function broccoli(x, cx, cy, s = 1) { path(x, `M${cx - 4 * s} ${cy}L${cx - 3 * s} ${cy + 12 * s}H${cx + 4 * s}L${cx + 5 * s} ${cy}Z`, '#a8d070'); for (const [a, b, r] of [[-7, 0, 7], [7, 0, 7], [0, -6, 8], [-4, 3, 6], [5, 3, 6]]) ball(x, cx + a * s, cy + b * s, r * s, r * s, ['#8ad05a', '#4a9a34', '#256a1e'], 0, 0); bits(x, cx, cy - 2 * s, 11 * s, 8 * s, 9, 5, (a, b) => E(x, a, b, 1.3 * s, 1.1 * s, '#a4e070')); }
export function carrot(x, cx, cy, r = 7) { E(x, cx, cy + 2, r, r * 0.7, '#c85a10'); E(x, cx, cy, r, r * 0.7, '#ff9a34'); star(x, cx, cy, r * 0.5, 0.5, 6); x.fillStyle = '#ffc878'; x.fill(); }
export function tomato(x, cx, cy, r = 9) { ball(x, cx, cy, r, r * 0.94, ['#ff9a80', '#ee3a2a', '#a81410']); star(x, cx, cy - r * 0.72, r * 0.62, 0.36, 5); x.fillStyle = '#4a9a34'; x.fill(); }
export function lettuce(x, cx, cy, w, h = 12) { x.fillStyle = lin(x, 0, cy - h, 0, cy + h, '#b4e46a', '#5cae38'); x.beginPath(); const n = Math.round(w / 9); x.moveTo(cx - w / 2, cy); for (let i = 0; i < n; i++) x.quadraticCurveTo(cx - w / 2 + (w * (i + 0.5)) / n, cy - h - (i % 2) * 4, cx - w / 2 + (w * (i + 1)) / n, cy - 2); for (let i = n; i > 0; i--) x.quadraticCurveTo(cx - w / 2 + (w * (i - 0.5)) / n, cy + h + (i % 2) * 3, cx - w / 2 + (w * (i - 1)) / n, cy + 2); x.fill(); }
export function cream(x, cx, cy, s = 1, C = ['#ffffff', '#fff6e6', '#e0ccae']) { for (const [b, r] of [[0, 9], [-6, 6.6], [-11, 4]]) ball(x, cx, cy + b * s, r * s, r * 0.66 * s, C, 0, 0); path(x, `M${cx - 3 * s} ${cy - 12 * s}Q${cx} ${cy - 22 * s} ${cx + 2 * s} ${cy - 20 * s}Q${cx + 4 * s} ${cy - 16 * s} ${cx + 3 * s} ${cy - 12 * s}Z`, C[1]); }
export function berry(x, cx, cy, s = 1) {
  path(x, `M${cx} ${cy + 12 * s}C${cx - 13 * s} ${cy + 4 * s} ${cx - 13 * s} ${cy - 9 * s} ${cx} ${cy - 8 * s}C${cx + 13 * s} ${cy - 9 * s} ${cx + 13 * s} ${cy + 4 * s} ${cx} ${cy + 12 * s}Z`, rad(x, cx, cy, 1, 14 * s, '#ff8a80', '#f0304a', '#b81030'));
  for (const [a, b] of [[-5, -2], [0, 1], [5, -2], [-3, 5], [3, 5], [0, -5]]) E(x, cx + a * s, cy + b * s, 0.9 * s, 1.4 * s, '#ffe68a');
  star(x, cx, cy - 8 * s, 8 * s, 0.4, 6); x.fillStyle = '#4eaa3c'; x.fill(); E(x, cx - 6 * s, cy - 3 * s, 1.6 * s, 2.6 * s, 'rgba(255, 255, 255, 0.7)', 0.3);
}

// 味の しるし（小さい そえ物。どの 味か 絵で 分かる）
export function mark(x, t, cx, cy, s = 1) {
  const C = TASTE[t];
  switch (t) {
    case 'shio': case 'vanilla': case 'cream': // 白い つぶ
      if (t === 'shio') { for (const [a, b, r] of [[-6, 2, 4], [2, 3, 5], [-1, -3, 4], [7, 0, 3.4]]) { x.save(); x.translate(cx + a * s, cy + b * s); x.rotate(a); R(x, -r * s / 1.3, -r * s / 1.3, r * 1.5 * s, r * 1.5 * s, 1, '#f2f6ff'); R(x, -r * s / 1.3, -r * s / 1.3, r * 0.8 * s, r * 0.7 * s, 1, '#ffffff'); x.restore(); } }
      else cream(x, cx, cy + 4 * s, s * 0.8);
      return;
    case 'ume': ball(x, cx, cy, 8 * s, 7.4 * s, ['#ff9aa0', '#e0304a', '#96102c']); L(x, [[cx - 3 * s, cy + 1 * s], [cx + 1 * s, cy + 3 * s]], 1.2 * s, '#96102c'); return;
    case 'egg': E(x, cx, cy + 1, 11 * s, 8.4 * s, '#ffffff'); ball(x, cx, cy, 5.6 * s, 5 * s, ['#ffe27a', '#ffb81c', '#e08a08']); return;
    case 'hot': case 'spice': path(x, `M${cx - 9 * s} ${cy + 5 * s}Q${cx - 2 * s} ${cy + 9 * s} ${cx + 7 * s} ${cy - 4 * s}L${cx + 3 * s} ${cy - 7 * s}Q${cx - 2 * s} ${cy + 1 * s} ${cx - 9 * s} ${cy + 5 * s}Z`, lin(x, cx - 9 * s, 0, cx + 7 * s, 0, '#ff6a3a', '#e02418')); L(x, [[cx + 5 * s, cy - 6 * s], [cx + 8 * s, cy - 10 * s]], 2.6 * s, '#4a9a34'); return;
    case 'ketchup': case 'tomato': tomato(x, cx, cy, 8 * s); return;
    case 'lemon': case 'orange': E(x, cx, cy, 10 * s, 9 * s, C[2]); E(x, cx, cy, 8.6 * s, 7.6 * s, '#fffbe4'); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; path(x, `M${cx + Math.cos(a) * 1.6 * s} ${cy + Math.sin(a) * 1.4 * s}L${cx + Math.cos(a - 0.3) * 7.4 * s} ${cy + Math.sin(a - 0.3) * 6.6 * s}L${cx + Math.cos(a + 0.3) * 7.4 * s} ${cy + Math.sin(a + 0.3) * 6.6 * s}Z`, C[1]); } return;
    case 'butter': case 'cheese': x.save(); x.translate(cx, cy); x.rotate(-0.12); R(x, -9 * s, -5 * s, 18 * s, 13 * s, 2 * s, C[2]); R(x, -9 * s, -7 * s, 18 * s, 10 * s, 2 * s, lin(x, 0, -7 * s, 0, 3 * s, C[0], C[1])); if (t === 'cheese') { E(x, -3 * s, 5 * s, 2 * s, 1.4 * s, '#a8640c'); E(x, 4 * s, -3 * s, 2.2 * s, 1.4 * s, C[2]); } x.restore(); return;
    case 'goma': bits(x, cx, cy, 11 * s, 8 * s, 14, 9, (a, b, r) => E(x, a, b, 1.9 * s, 1.1 * s, r() > 0.4 ? '#fff0cc' : '#4a3626', r() * 3)); return;
    case 'berry': berry(x, cx, cy, 0.8 * s); return;
    case 'choco': x.save(); x.translate(cx, cy); x.rotate(0.2); R(x, -8 * s, -9 * s, 16 * s, 19 * s, 2 * s, C[2]); for (const a of [-1, 0]) for (const b of [-1, 0]) R(x, a * 7 * s + 0.6 * s, b * 8.4 * s + 1 * s, 6 * s, 7 * s, 1 * s, lin(x, 0, b * 8 * s, 0, b * 8 * s + 8 * s, C[0], C[1])); x.restore(); return;
    case 'matcha': case 'dressing': for (const r of [-0.7, 0.5]) { x.save(); x.translate(cx, cy + 5 * s); x.rotate(r); path(x, `M0 0C${-7 * s} ${-5 * s} ${-5 * s} ${-13 * s} 0 ${-17 * s}C${5 * s} ${-13 * s} ${7 * s} ${-5 * s} 0 0Z`, lin(x, 0, -17 * s, 0, 0, '#a8dc5a', '#4a9a34')); L(x, [[0, -2 * s], [0, -13 * s]], 1.1 * s, '#2e7a28'); x.restore(); } return;
    case 'grape': for (const [a, b] of [[-5, -4], [1, -4], [6, -3], [-2, 1], [4, 1], [1, 6]]) ball(x, cx + a * s, cy + b * s, 4.2 * s, 4.2 * s, C); return;
    case 'soda': for (const [a, b, r] of [[-5, 2, 5], [4, -2, 6], [3, 7, 3], [-3, -6, 3]]) { E(x, cx + a * s, cy + b * s, r * s, r * s, C[1]); E(x, cx + (a - r * 0.3) * s, cy + (b - r * 0.3) * s, r * 0.4 * s, r * 0.35 * s, '#ffffff'); } return;
    default: // しょうゆ・みそ・ソース・カレー・マヨネーズ … 小皿
      E(x, cx, cy + 3 * s, 11 * s, 7 * s, '#c8bcb0'); E(x, cx, cy, 11.6 * s, 7.4 * s, '#ffffff'); E(x, cx, cy, 9 * s, 5.4 * s, C[1]); E(x, cx - 2.6 * s, cy - 1.6 * s, 3.4 * s, 1.2 * s, C[0]);
  }
}
