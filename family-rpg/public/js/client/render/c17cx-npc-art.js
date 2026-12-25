// 第5部 第3章 第3幕（第159回 物語の 係）: 浮いた 物・波・川・首長の 頭の【仮の 形】。本物の 絵は 絵の 係が 同じ 名前で かく（一覧は docs/part5-c17c.md）
import { Painter } from './pixel.js';
import { paintC17cFine } from './c17c-npc-art.js';
const Q = 4, L = '#2a3440';
const mk = (w, h) => { const p = new Painter(w * Q, h * Q); p.res = Q; return p; };
const el = (p, x, y, a, b, c) => p.ellipse(x * Q, y * Q, a * Q, b * Q, c), box = (p, x, y, w, h, c) => p.rect(Math.round(x * Q), Math.round(y * Q), Math.round(w * Q), Math.round(h * Q), c);
const line = (p, x0, y0, x1, y1, r, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * Q); for (let i = 0; i <= n; i++) { const u = i / n; el(p, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r, r, c); } };
const curve = (p, f, r, c, n = 90) => { for (let i = 0; i <= n; i++) { const [x, y] = f(i / n); el(p, x, y, r, r, c); } };
const ART = {
  pot: () => { const p = mk(22, 20); el(p, 11, 12, 8.6, 7, L); el(p, 11, 12, 7.8, 6.2, '#6c7480'); el(p, 9, 13, 4, 4, '#8a94a0'); el(p, 11, 7, 8.4, 2.6, L); el(p, 11, 7, 7.4, 1.9, '#e8b468'); el(p, 9, 6.8, 1.6, 0.6, '#f8dc9c'); return p; },
  stone: () => { const p = mk(18, 15); el(p, 9, 8, 7.8, 6, L); el(p, 9, 7.8, 7, 5.2, '#a8a89c'); el(p, 7, 6, 3.6, 2.2, '#c8c8bc'); return p; },
  baby: (f) => { const p = mk(20, 14), g = f ? 0.3 : 0; el(p, 10, 9 - g / 2, 8.4, 4.8 + g, L); el(p, 10, 9 - g / 2, 7.6, 4.1 + g, '#7cc08c'); el(p, 4.6, 8, 4, 3.4, L); el(p, 4.6, 8, 3.3, 2.7, '#8cd09c'); box(p, 3, 8, 2, 0.5, L); el(p, 12, 7.4, 3, 1.2, '#a8e0b0'); line(p, 16, 10, 19, 11.6, 0.9, '#7cc08c'); return p; },
  wave: (f) => { const p = mk(64, 60), g = f ? 0.4 : 0; for (const [r, c] of [[13, L], [12.2, '#7cb8c8'], [8, '#a4d4dc'], [3.4, '#d4eef0']]) curve(p, (u) => [8 + u * 38, 52 - Math.sin(u * 2.5) * (36 + g)], r * (1 - 0), c, 70); el(p, 52, 26, 7, 6, '#f4fcfc'); el(p, 46, 18, 7, 5, '#ffffff'); el(p, 57, 32, 5, 5, '#ffffff'); return p; },
  wave2: (f) => { const p = mk(110, 40); for (let i = 0; i < 9; i++) { el(p, 10 + i * 11.4, 30 + (i % 2 ? 2 : 0) + (f ? 1 : 0), 10, 7, '#7cb8c8'); el(p, 10 + i * 11.4, 25 - (i % 3) * 2, 8, 5, '#d4eef0'); el(p, 14 + i * 11, 20 - ((i * 5) % 9), 2.4, 2.4, '#ffffff'); } return p; },
  ribbon: (f) => { const p = mk(92, 70), k = f ? 0.4 : 0; for (const [r, c] of [[6.4, L], [5.6, '#6cb4cc'], [2.6, '#b4e0ea']]) curve(p, (u) => [8 + u * 76, 60 - u * 46 + Math.sin(u * 7 + k) * 7], r, c, 130); for (const [u, c] of [[0.25, '#f0a45c'], [0.5, '#e87c6c'], [0.74, '#f0c45c']]) { const x = 8 + u * 76, y = 60 - u * 46 + Math.sin(u * 7 + k) * 7; el(p, x, y, 3, 1.6, c); el(p, x - 3.4, y, 1.2, 1.4, c); } return p; },
  drop: () => { const p = mk(10, 12); el(p, 5, 7, 4.2, 4.4, L); el(p, 5, 7, 3.5, 3.7, '#7cc4dc'); el(p, 5, 3.4, 1.6, 2.6, '#7cc4dc'); el(p, 3.8, 6, 1, 1.2, '#e8fafc'); return p; },
  neckkid: (f) => { const p = mk(44, 52), g = f ? 0.8 : 0; for (const [e, c] of [[0.8, L], [0, '#8fa6b8']]) { el(p, 28, 38, 12 + e, 7.6 + e, c); for (const x of [20, 25, 31, 36]) line(p, x, 42, x, 49, 1.9 + e, c); curve(p, (u) => [20 - u * 8 - Math.sin(u * 3) * 3, 34 - u * 26 + g], 3 + e, c, 60); el(p, 9, 8 + g, 5 + e, 3.6 + e, c); line(p, 38, 38, 43, 42, 1.6 + e, c); } el(p, 28, 41, 8, 3.4, '#b4c8d4'); el(p, 8, 7 + g, 0.9, 1.1, L); return p; },
  // 首長の 頭（砂浜に 下ろして 待って いる。右の おくへ 首が のびる）
  neckhead: (f) => { const p = mk(120, 88), g = f ? 0.5 : 0; for (const [e, c] of [[1.2, L], [0, '#8fa6b8']]) { curve(p, (u) => [44 + u * 66, 66 - u * u * 58], 12 + e, c, 160); el(p, 34, 68, 24 + e, 13 + e, c); el(p, 16, 73, 12 + e, 8 + e, c); } curve(p, (u) => [48 + u * 62, 60 - u * u * 56], 4, '#a8bccb', 120); el(p, 30, 62, 15, 5, '#a8bccb'); el(p, 26, 65, 2.2, 2.6 - g, L); el(p, 25.4, 64, 0.8, 0.9, '#ffffff'); el(p, 9, 70, 1.1, 0.9, L); line(p, 8, 77, 28, 78, 0.6, '#566c80'); return p; },
  claw: () => { const p = mk(40, 52); line(p, 20, 0, 20, 22, 1.4, L); el(p, 20, 24, 9, 8, L); el(p, 20, 24, 8, 7, '#e8a04c'); el(p, 17, 23, 1.4, 1.8, L); el(p, 23, 23, 1.4, 1.8, L); for (const d of [-1, 1]) curve(p, (u) => [20 + d * (6 + Math.sin(u * 2.8) * 8), 29 + u * 18], 2.2, '#8c9ca4', 50); return p; },
};
export const C17CX_SPECIALS = Object.keys(ART).map((k) => `c17cx_${k}`);
const memo = new Map();
export function paintC17cxSpecial(kind, dir, f) {
  if (!kind.startsWith('c17cx_')) return null; const k = kind.slice(6); if (!ART[k]) return null; const fine = paintC17cFine(k, f || 0); if (fine) return fine;
  const id = `${k}${f % 2}`; if (!memo.has(id)) memo.set(id, ART[k](f % 2)); return { done: memo.get(id) };
}
