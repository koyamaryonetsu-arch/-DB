// グスタフ（c1_v）: 声の 大きな、山荘の 主人。はげ頭・白い ひげ・太い 指。いつも 右の 横顔を 向ける（t = 0.9 … 画面の 右へ 向き、右の 耳が 見える）
//   もとは 顔の まん中（mystery-face-kit.js と 同じ）
import { M, LINE, alpha, mixC, K3, redHat, cos, sin, TAU, rnd } from './mystery-story-kit.js';
import { SK, lock, mass } from './mystery-face-kit.js';
const SKG = ['#ffdcc0', '#eeb48c', '#bc7c5c'], WH = ['#ffffff', '#ebe9ee', '#a9a7b8'], KNIT = K3('#c89038'), VEST = K3('#5c3a28');
export const GUS = { skin: SKG, hair: WH, small: { m: KNIT, k: 'coat', p: '#4c3a34', wide: 1 } };
// 体: 太い 毛糸の セーターと 皮の チョッキ
export function gusBody(g, o = {}) {
  const w = 33; g.S([[-9, 24], [-16, 27], [-w + 3, 32], [-w - 2, 42], [-w - 5, 68], [w + 5, 68], [w + 2, 42], [w - 3, 32], [16, 27], [9, 24], [0, 30]], KNIT, { lw: 1.2 });
  if (g.big) g.clip((c) => { c.rect(-12, 30, 24, 40); }, () => { for (let y = 0; y < 7; y++) for (const x of [-6.6, 0, 6.6]) { g.S([[x - 2.6, 34 + y * 5.4], [x, 32 + y * 5.4], [x + 2.6, 34 + y * 5.4], [x, 38 + y * 5.4]], null, { line: alpha(KNIT[2], 0.55), lw: 0.8 }); } });
  for (const d of [-1, 1]) { g.S([[d * 13, 27], [d * 25, 30], [d * 27, 44], [d * 26, 68], [d * 8, 68], [d * 9, 48]], VEST, { lw: 1.1 }); g.L([[d * 11.6, 32], [d * 11, 48], [d * 10.4, 67]], alpha('#e8c090', 0.5), 0.7, { s: 1 }); for (const y of [44, 55]) g.E(d * 13.4, y, 1.5, 1.5, M.wood, { lw: 0.7 }); g.L([[d * 30, 44], [d * 31, 56], [d * 33, 67]], alpha(KNIT[2], 0.7), 1, { s: 1 }); }
  g.S([[-12, 22], [12, 22], [14, 30], [0, 36], [-14, 30]], KNIT, { lw: 1.1 }); for (let i = -4; i <= 4; i++) g.L([[i * 2.7, 25 - Math.abs(i) * 0.3], [i * 3, 33 - Math.abs(i) * 0.8]], alpha(KNIT[2], 0.6), 0.7); void o;
}
// 顔。o: t 向き・hat 赤い帽子・blink・talk 口を 開く・wound 左の耳の 上の あざ
export function gusHead(g, mood = 'norm', o = {}) {
  const c = g.c, t = o.t ?? 0.9, x0 = t * 5.4, s = SKG, sm = o.sm, cx = -t * 1.6, L = alpha(mixC(s[2], '#40181c', 0.4), 0.85), fine = (l, k = 0.55) => { if (!sm) g.L(l, L, k, { s: 1 }); };
  g.S([[-9, 10], [9, 10], [10, 26], [0, 32], [-10, 26]], s, { lw: 1 }); g.S([[-12, 14], [12, 14], [9, 25], [0, 29], [-9, 25]], alpha(s[2], 0.5), { lw: 0 });
  const ear = (d) => { const x = d * 18.6 + t * 6.4; g.S([[x - 3.8, -4.4], [x, -7], [x + 3.8, -4.4], [x + 3.4, 2.6], [x + 0.6, 7.6], [x - 2.6, 5]], s, { lw: 1 }); g.L([[x + d * 1.8, -4], [x + d * 2.2, 0.4], [x - d * 0.4, 3.6]], L, 0.7, { s: 1 }); g.L([[x - d * 0.4, -3], [x + d * 0.6, 0.4]], L, 0.5); }, tuft = (d) => { const x = d * 18 + t * 5; for (const [a, b, e, f, w] of [[0, -9, d * 7, -5, 5.4], [0.4, -4, d * 8.4, 2, 5.4], [0, 1.4, d * 7, 8, 5]]) lock(g, WH, x + a, b, x + e * 0.7, b + 0.4, x + e, f, w); };
  for (const d of [-1, 1]) if (d * t >= -0.2 && Math.abs(d * 18.6 + t * 6.4) < 23) { tuft(d); ear(d); }
  // 頭と 顔
  const head = [[cx + x0 * 0.3, 21], [cx + 10, 20], [cx + 15.6, 12], [cx + 18, 2], [cx + 18.4, -10], [cx + 15.6, -21], [cx + 7, -27.6], [cx - 7, -27.6], [cx - 15.6, -21], [cx - 18.4, -10], [cx - 18, 2], [cx - 15.6, 12], [cx - 10, 20]];
  g.S(head, [s[0], s[1], mixC(s[1], s[2], 0.55)], { lw: 1.15 }); const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = head.length;
  g.clip((q) => { q.moveTo(...mid(head[n - 1], head[0])); for (let i = 0; i < n; i++) q.quadraticCurveTo(...head[i], ...mid(head[i], head[(i + 1) % n])); }, () => {
    g.S([[20, -24], [16, -8], [15, 6], [8, 22], [24, 24], [26, -10]], alpha(s[2], 0.3), { lw: 0 }); if (!o.hat && !sm) { g.glow(cx - 6, -20, 9, '#ffffff', 0.55, 5); g.glow(cx - 8, -21, 3.4, '#ffffff', 0.8, 1.8); } for (const d of [-1, 1]) g.glow(x0 + d * 9.4, 7, 6, '#f0705c', mood === 'smile' ? 0.42 : 0.26, 3.6);
  });
  for (const d of [-1, 1]) if (d * t < -0.2) { tuft(d); ear(d); }
  if (!o.hat) for (const [a, b, e] of [[-3, -29.6, -7], [1, -30, 3]]) if (!sm) g.L([[cx + a, -27], [cx + (a + e) / 2, b - 1.6], [cx + e, b]], WH[1], 0.8, { s: 1 }); if (!o.hat) { fine([[x0 - 9, -15.6], [x0, -16.6], [x0 + 8, -15.4]]); fine([[x0 - 7, -13], [x0, -13.8], [x0 + 6.6, -12.8]], 0.5); }
  if (o.wound) { const x = t < 0 ? 12.4 : -12.4; g.glow(x - 1, -15.6, 9, '#ffe0cc', 0.8, 8); g.L([[x - 7.4, -10], [x - 8, -17], [x - 3, -22.6]], alpha(s[2], 0.5), 0.9, { s: 1 }); bruise(g, x, -14.6, 5.2, { lw: 1.3 }); } // 大きな こぶと、六角形の あざ
  // 目
  const ey = 0.6 + (sm ? 0.8 : 0), W = sm ? 5 : 4.1, lash = '#2a1a20'; for (const d of [-1, 1]) { const far = d * t > 0.3, k = far ? 0.82 : 1, x = x0 + d * (far ? 6.8 : 7.6); if (mood === 'sleep' || o.blink) { g.L([[x - W * k, ey - 0.2], [x, ey + 1.9], [x + W * k, ey - 0.2]], lash, sm ? 2 : 1.3, { s: 1 }); fine([[x - 2.6, ey + 3.6], [x + 0.4, ey + 4.4], [x + 3, ey + 3.6]], 0.5); } else if (mood === 'smile') { g.L([[x - W * k, ey + 1.4], [x - 1, ey - 2.6], [x + 1, ey - 2.6], [x + W * k, ey + 1.4]], lash, sm ? 2 : 1.4, { s: 1 }); } else {
      const sh = (q) => { q.moveTo(x - W * k, ey + 0.8); q.quadraticCurveTo(x - W * 0.3 * k, ey - 3.6, x + W * 0.5 * k, ey - 3); q.quadraticCurveTo(x + W * k, ey - 2, x + W * k, ey + 0.4); q.quadraticCurveTo(x, ey + 3.8, x - W * k, ey + 0.8); }; c.beginPath(); sh(c); c.fillStyle = '#fffdfa'; c.fill();
      g.clip(sh, () => { const lx = x + t * 1 + (o.look?.[0] || 0), ly = ey - 0.2 + (o.look?.[1] || 0); g.E(lx, ly, 2.4, 2.7, ['#9cc4dc', '#4c7c9c', '#1c3448'], { lw: 0.8 }); g.E(lx, ly, 1.1, 1.3, '#101420', { lw: 0 }); g.E(lx - 0.9, ly - 1, 0.7, 0.8, '#ffffff', { lw: 0 }); c.fillStyle = 'rgba(50,30,40,0.22)'; c.fillRect(x - 6, ey - 5, 12, 3); });
      g.L([[x - W * k, ey + 0.8], [x - W * 0.3 * k, ey - 2.9], [x + W * 0.5 * k, ey - 2.6], [x + W * k, ey + 0.2]], lash, sm ? 2 : 1.25, { s: 1 }); fine([[x - 2.6, ey + 3.8], [x + 0.4, ey + 4.6], [x + 3, ey + 3.6]], 0.5); }
    const out = d * t < 0 ? 1 : 0.6; if (d * t <= 0.3) for (const [a, b] of [[-1, -2.4], [0.8, 0.4], [2.4, 2.6]]) fine([[x + d * (W + 1.6), ey + a], [x + d * (W + 4 * out + 1), ey + b]], 0.45);
    // まゆ: ふさふさ
    const up = mood === 'smile' ? -1.8 : mood === 'sleep' ? 0.4 : o.soft ? -1.6 : 0, tl = o.soft ? 1.4 : 0; g.S([[x - d * 5 * k, -5.4 + up - tl], [x - d * 3.6 * k, -8.8 + up - tl], [x + d * 1.6 * k, -10.4 + up], [x + d * 6.4 * k, -7.8 + up + tl], [x + d * 7 * k, -4.8 + up + tl], [x + d * 2 * k, -6.6 + up]], WH, { lw: 0.9 }); if (!sm) for (const q of [-3, -0.6, 1.8, 4]) g.L([[x + d * q * k, -6 + up - tl * 0.4], [x + d * (q + 1.4) * k, -9 + up]], alpha(WH[2], 0.8), 0.5); }
  // ひげ（ほおから あごの 下まで）
  const y1 = 40; mass(g, WH, [[-16.6 + cx + t * 1.2, 0], [-18.6 + cx * 0.6, 13], [-17.4, 28], [-10 + x0 * 0.4, y1], [x0 * 0.5, y1 + 3], [11 + x0 * 0.4, y1 - 2], [18 + cx, 27], [18 + cx, 13], [16.6 + cx, 1], [13.6 + cx + t, 8], [x0 + 8, 10.6], [x0, 9], [x0 - 9, 10.6], [-13 + cx + t * 2, 8]], { from: [x0, 8], ring: 0 });
  // 口
  const my = 15.4; if (mood === 'smile') { g.S([[x0 - 7, my - 1.6], [x0, my - 0.4], [x0 + 7, my - 1.6], [x0 + 5.4, my + 5.4], [x0, my + 8.4], [x0 - 5.4, my + 5.4]], '#7c2430', { lw: 1 }); g.S([[x0 - 5.4, my - 0.8], [x0, my + 0.2], [x0 + 5.4, my - 0.8], [x0 + 4.4, my + 1.6], [x0 - 4.4, my + 1.6]], '#ffffff', { lw: 0 }); g.S([[x0 - 3, my + 5.4], [x0, my + 4], [x0 + 3, my + 5.4], [x0, my + 7.6]], '#e07878', { lw: 0 }); } else if (o.talk) g.S([[x0 - 4, my], [x0, my - 0.4], [x0 + 4, my], [x0, my + 4.6]], '#7c2430', { lw: 0.9 }); else g.L(o.soft ? [[x0 - 4.4, my - 0.2], [x0, my + 1.8], [x0 + 4.4, my - 0.4]] : [[x0 - 3.4, my + 0.8], [x0, my + 0.4], [x0 + 3.4, my + 0.8]], '#8c4038', sm ? 1.6 : 1.1, { s: 1 });
  for (const d of [-1, 1]) lock(g, WH, x0 + d * 0.6, 10.6, x0 + d * 6, 8.6, x0 + d * 11.6 * (d * t > 0.3 ? 0.84 : 1), 14.6, 6.4); // 口ひげ
  // 大きな 鼻
  g.S([[x0 - 3.8 + t, 8.6], [x0 - 3 + t, 4.6], [x0 - 1.4 + t, -2], [x0 + 1.4 + t, -2], [x0 + 3.4 + t * 1.8, 4.6], [x0 + 4.4 + t * 1.8, 8.4], [x0 + 0.4 + t, 11]], [s[0], '#f0a884', s[2]], { lw: 0 }); g.L([[x0 + 1.6 + t, -1], [x0 + 3.4 + t * 1.8, 4.4], [x0 + 4.8 + t * 1.8, 7.8], [x0 + 2 + t, 10.2], [x0 - 1.4 + t, 9.8], [x0 - 4 + t, 8.4], [x0 - 3.4 + t, 6]], L, sm ? 1.4 : 0.95, { s: 1 }); if (!sm) g.E(x0 + 0.4 + t * 1.4, 5, 1.3, 1, 'rgba(255,255,255,0.6)', { lw: 0 });
  o.extra?.();
  if (o.hat) redHat(g, { t: t * 0.6 });
}
// 六角形の あざ（血は かかない）
export function bruise(g, x, y, r, o = {}) { const hx = (q) => Array.from({ length: 6 }, (_, i) => [x + cos(i / 6 * TAU + 0.26) * q, y + sin(i / 6 * TAU + 0.26) * q * (o.q || 1)]); g.glow(x, y, r * 2, '#9c4a78', 0.5); g.P(hx(r), alpha('#8c4c84', 0.42), { lw: 0 }); g.P(hx(r), null, { line: alpha('#5c2458', 0.9), lw: 1.5 * (o.lw || 1) }); g.P(hx(r * 0.8), null, { line: alpha('#b878a8', 0.6), lw: 0.7 * (o.lw || 1) }); }
export function gus(g, mood = 'norm', o = {}) { gusBody(g, o); if (o.tilt) g.at(0, 26, o.tilt, 1, () => g.at(0, -26, 0, 1, () => gusHead(g, mood, o))); else gusHead(g, mood, o); }
export { SKG, WH, KNIT, VEST }; void LINE; void SK; void rnd;
