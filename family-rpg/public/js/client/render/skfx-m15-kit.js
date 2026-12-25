// 第5部 第3章の 技の えんしゅつで 同じに つかう 小さな 道具（skfx-m15.js・m15b.js・m15c.js から よむ）
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, line,
  glow, rays, ring, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m12-props.js';
import { KIT } from './skfx-m5.js';
import { KIT12 } from './skfx-m12.js';

export const { fin, imp, heal, pop, from, BR, Q, stars } = KIT;
export const { targets, footY, dim, gust } = KIT12;
export const idle0 = (x, t, c, prop, size = 78) => { if (t < 160 || t > c.hit + 640) BR(x, c, prop, 46, 64, size * pop(t, t < 160 ? 0 : c.hit + 640), { t, a: fin(t, c) }); };
export const bits = (x, t, name, a0, cx, cy, n, o = {}) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + (o.gap || 0) * i, a0 + 700 + (o.gap || 0) * i), b = -PI * (0.06 + 0.88 * hash(i * 3)), R = (o.r || 60) * (0.6 + hash(i) * 0.7); if (v > 0 && v < 1) P(x, name, cx + cos(b) * R * v, cy + sin(b) * R * v + v * v * (o.g ?? 56), (o.s || 18) * (0.7 + hash(i * 7) * 0.6), { a: 1 - v ** 2, r: o.flat ? 0 : v * 5 + i }); } };
export const waves = (x, t, a0, cx, cy, n, col, o = {}) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + i * 90, a0 + 620 + i * 90); if (v > 0 && v < 1) ring(x, cx, cy, 14 + v * (o.r || 130), i % 2 ? '#ffffff' : col, (1 - v) * 0.9, { sy: o.sy || 0.3 }); } };
// 下から のぼる 泡（しゃぼん玉）
export const bubbles = (x, t, a0, n, cx, cy, w, h, a = 1, s = 16) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + hash(i) * 420, a0 + 900 + hash(i) * 420); if (v > 0 && v < 1) P(x, 'm15awa', cx + (hash(i * 3) - 0.5) * w * 2 + sin(v * 6 + i) * 6, cy - v * h, s * (0.6 + hash(i * 7) * 0.8) * Math.min(1, v * 5), { a: Math.min(1, (1 - v) * 3) * a }); } };
// ぴかーん（1回だけ 大きく なって 消える）
export const shine = (x, t, a0, cx, cy, s, a = 1) => { const u = back(seg(t, a0, a0 + 220)), v = seg(t, a0 + 320, a0 + 700); if (u > 0 && v < 1) P(x, 'm15pika', cx, cy, s * u, { a: (1 - v) * a, r: v * 0.5 }); };

