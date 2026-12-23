// 第137回 K1: ふつうの 技の えんしゅつの 道具（背景・味方に 渡る 光・当たり・しるし）。時間 t は 0 → c.len（ms）
import {
  W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, rgba, mixHex,
  spr, put, shape, fill, line, starD, glow, rays, flare, ring, smoke, ribbon, backdrop, skyFill, stars, ground, scatter,
} from './axfx-o12-kit.js';
import { P } from './skfx-k1-props.js';

// 色の 組 [外, 中, しん, 背景の 色]
export const COL = {
  pink: ['#ff5aa8', '#ffa0d0', '#fff0f8'], gold: ['#ffb01a', '#ffe06a', '#fffbe0'], green: ['#3ad86a', '#a0f8a8', '#f0fff0'], blue: ['#2a7aff', '#7ac8ff', '#f0faff'],
  cyan: ['#1ac8e8', '#8af0ff', '#f0ffff'], purple: ['#9a3af0', '#d08aff', '#fbf0ff'], red: ['#f0281a', '#ff8a5a', '#fff0d8'], fire: ['#ff4a0a', '#ffb02a', '#fff8c8'],
  white: ['#a8c8ff', '#e8f4ff', '#ffffff'], dark: ['#3a1070', '#8a3ad8', '#f0d0ff'], black: ['#1a1030', '#6a4a9a', '#ffd86a'], wind: ['#2ac88a', '#a0ffd8', '#f4fffa'], orange: ['#ff7a1a', '#ffc06a', '#fff6e0'], blueflame: ['#1a4aff', '#5ab8ff', '#e8ffff'],
};

// ───────────── 背景（敵の うしろ）。空の 色・地面の 色・もよう ─────────────
const bokeh = (g, cols, n = 26, y1 = 100) => { for (let i = 0; i < n; i++) { g.globalAlpha = 0.12 + hash(i * 3) * 0.2; g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(hash(i * 7.1) * W, hash(i * 2.3) * y1, 3 + hash(i * 5) * 11, 0, TAU); g.fill(); } g.globalAlpha = 1; };
const beams = (g, col, cx, cy, n = 16, a = 0.2) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const b = i / n * TAU, w = PI / n * 0.5; g.globalAlpha = a; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + cos(b - w) * 300, cy + sin(b - w) * 300); g.lineTo(cx + cos(b + w) * 300, cy + sin(b + w) * 300); g.closePath(); g.fill(); } g.globalAlpha = 1; };
const hills = (g, col, y = 98, h = 12, seed = 1) => { g.fillStyle = col; for (let i = -1; i < 9; i++) { g.beginPath(); g.ellipse(i * 34 + hash(i + seed) * 14, y + 3, 28, h + hash(i * 3 + seed) * h, 0, PI, TAU); g.fill(); } };
const clouds = (g, col, n = 8, y0 = 10, y1 = 50, a = 0.5) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const cx = hash(i * 9.1) * W, cy = lerp(y0, y1, hash(i * 4.7)); g.globalAlpha = a; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(cx + (k - 2) * 9, cy + Math.abs(k - 2) * 1.6, 9, 5.4 - Math.abs(k - 2), 0, 0, TAU); g.fill(); } } g.globalAlpha = 1; };
export const BG = {
  night: (g) => { skyFill(g, [[0, '#070a2e'], [0.45, '#1c2a78'], [0.68, '#5a6ad0']]); stars(g, 120, 5, 92); hills(g, '#141c4e'); ground(g, 98, '#2a4a7a', '#0e1838'); },
  space: (g) => { skyFill(g, [[0, '#0a0628'], [0.5, '#2a1868'], [1, '#0a1440']]); for (let i = 0; i < 9; i++) { g.save(); g.globalAlpha = 0.16; g.translate(hash(i * 3) * W, 20 + hash(i * 5) * 60); g.scale(1.8, 0.7); glow(g, 0, 0, 26, i % 2 ? '#c05aff' : '#3a8aff', 1); g.restore(); } stars(g, 200, 3, 150); ground(g, 104, 'rgba(60,70,190,0.5)', 'rgba(20,16,80,0.9)'); },
  gold: (g) => { skyFill(g, [[0, '#5a2a08'], [0.4, '#c87a1a'], [0.68, '#ffe08a']]); beams(g, '#fff2b0', 128, 70, 18, 0.22); bokeh(g, ['#fff2b0', '#ffffff', '#ffb03a']); ground(g, 98, '#e0a040', '#6a3408'); },
  pink: (g) => { skyFill(g, [[0, '#7a2a9a'], [0.45, '#f06ab8'], [0.68, '#ffd8ec']]); beams(g, '#ffffff', 128, 66, 16, 0.14); bokeh(g, ['#ffffff', '#ffb0e0', '#c8a0ff']); ground(g, 98, '#f8a0d0', '#8a2a7a'); },
  stage: (g) => { skyFill(g, [[0, '#140a34'], [0.5, '#4a1a8a'], [0.68, '#c04ac0']]); bokeh(g, ['#ff7ac8', '#7ac8ff', '#ffe06a', '#a8ff9a'], 40, 92); ground(g, 98, '#8a4ae0', '#1c0c40', { lines: '#ff9ae8', la: 0.35 }); },
  green: (g) => { skyFill(g, [[0, '#1a6a5a'], [0.45, '#5ac890'], [0.68, '#f0ffd0']]); beams(g, '#ffffff', 128, 30, 16, 0.14); hills(g, '#3aa86a'); bokeh(g, ['#ffffff', '#d8ffb0'], 20); ground(g, 98, '#8ae08a', '#1c6a4a'); },
  warm: (g) => { skyFill(g, [[0, '#8a3a2a'], [0.45, '#f0904a'], [0.68, '#fff0c0']]); bokeh(g, ['#ffffff', '#ffe0a0', '#ff9a6a'], 34); ground(g, 98, '#c8783a', '#4a1e14', { lines: '#ffd8a0', la: 0.25 }); },
  fire: (g) => { skyFill(g, [[0, '#2a0610'], [0.45, '#9a1e14'], [0.68, '#ff8a2a']]); hills(g, '#4a0e14', 98, 14, 4); bokeh(g, ['#ffb03a', '#ff5a1a'], 26); ground(g, 98, '#b03a14', '#240608'); },
  dark: (g) => { skyFill(g, [[0, '#06030f'], [0.5, '#24104a'], [0.68, '#5a2a8a']]); clouds(g, '#160a2e', 12, 4, 70, 0.7); hills(g, '#0e0620'); ground(g, 98, '#3a1a5a', '#080412'); },
  psy: (g) => { skyFill(g, [[0, '#1c0a4a'], [0.5, '#6a2ac0'], [0.7, '#e08aff']]); g.strokeStyle = '#ffb0ff'; for (let i = 1; i < 14; i++) { g.globalAlpha = 0.22; g.lineWidth = 1.2; g.beginPath(); g.ellipse(128, 74, i * 13, i * 9, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; ground(g, 104, 'rgba(120,50,200,0.7)', '#1c0a4a'); },
  storm: (g) => { skyFill(g, [[0, '#0c1428'], [0.5, '#2c4468'], [0.68, '#7a9ab8']]); clouds(g, '#1a2844', 14, 2, 52, 0.75); clouds(g, '#4a6488', 8, 8, 60, 0.4); hills(g, '#22384a'); ground(g, 98, '#3a6a5a', '#10202c'); },
  wind: (g) => { skyFill(g, [[0, '#0e5a7a'], [0.45, '#3ab8c0'], [0.68, '#e0fff0']]); g.strokeStyle = '#ffffff'; for (let i = 0; i < 22; i++) { const y = 6 + i * 4.4; g.globalAlpha = 0.1 + hash(i) * 0.22; g.lineWidth = 0.6 + hash(i * 3) * 1.6; g.beginPath(); g.moveTo(hash(i * 5) * 80 - 20, y); g.quadraticCurveTo(128, y - 12 + hash(i * 7) * 20, W - hash(i * 2) * 70, y); g.stroke(); } g.globalAlpha = 1; hills(g, '#2a9a7a'); ground(g, 98, '#6ad89a', '#0e5a4a'); },
  water: (g) => { skyFill(g, [[0, '#062a6a'], [0.45, '#1a7ad8'], [0.68, '#a8f0ff']]); beams(g, '#ffffff', 128, -20, 22, 0.1); bokeh(g, ['#ffffff', '#8af0ff'], 26); ground(g, 98, '#3ac0e8', '#062a5a'); },
  tech: (g) => { skyFill(g, [[0, '#04142e'], [0.5, '#0a3a6a'], [0.7, '#1a8ab0']]); g.fillStyle = '#5af0ff'; for (let i = 0; i < 90; i++) { g.globalAlpha = 0.1 + hash(i) * 0.4; g.fillRect(Math.floor(hash(i * 3) * 64) * 4, Math.floor(hash(i * 5) * 24) * 4, 3, 3); } g.globalAlpha = 1; ground(g, 98, '#0e5a8a', '#02101e', { lines: '#5af0ff', la: 0.6 }); },
  holy: (g) => { skyFill(g, [[0, '#4a7ad0'], [0.4, '#b0d8ff'], [0.68, '#fffbe8']]); beams(g, '#ffffff', 128, 0, 20, 0.3); clouds(g, '#ffffff', 10, 40, 92, 0.6); ground(g, 98, '#e8f0ff', '#6a8ac8'); },
  sakura: (g) => { skyFill(g, [[0, '#6a9ae0'], [0.4, '#ffc8e0'], [0.68, '#fff4f0']]); for (let i = 0; i < 40; i++) { g.globalAlpha = 0.6; g.fillStyle = i % 3 ? '#ffa8c8' : '#ffd0e4'; const s = i % 2; g.beginPath(); g.arc(s ? hash(i) * 70 - 6 : W - hash(i) * 70 + 6, hash(i * 3) * 34 - 4, 6 + hash(i * 5) * 10, 0, TAU); g.fill(); } g.globalAlpha = 1; hills(g, '#f0b0c8'); ground(g, 98, '#a0d890', '#3a7a4a'); },
  office: (g) => { skyFill(g, [[0, '#1a2a5a'], [0.45, '#5a7ac0'], [0.68, '#ffe0b0']]); for (let i = 0; i < 13; i++) { const h = 24 + hash(i * 3) * 46, x0 = i * 21 - 8; g.fillStyle = i % 2 ? '#24346a' : '#30447e'; g.fillRect(x0, 98 - h, 19, h); g.fillStyle = '#ffe9a0'; for (let k = 0; k < h / 6 - 1; k++) for (let m = 0; m < 3; m++) if (hash(i * 31 + k * 7 + m) > 0.45) g.fillRect(x0 + 3 + m * 5, 101 - h + k * 6, 3, 3); } ground(g, 98, '#8a90b0', '#2a2c4a', { lines: '#ffffff', la: 0.2 }); },
};
export function bg(x, t, c, a = 1) {
  const k = c.row.bg;
  if (!k) return;
  const e = env(t, 0, 160, c.len - 300, c.len - 20) * (c.row.ba ?? (c.lg ? 0.84 : 0.68)) * a;
  backdrop(x, `k1${k}`, e, BG[k]);
}

// 4つの とがりの きらめき
export function tw(x, cx, cy, r, col, a, rot = 0) {
  const s = spr(`k1tw|${col}`, 40, 40, (g) => { for (const [k, cc] of [[1, col], [0.62, '#ffffff']]) { g.fillStyle = cc; g.beginPath(); for (let i = 0; i < 8; i++) { const b = i / 8 * TAU, q = (i % 2 ? 2.6 : 19) * k; g.lineTo(cos(b) * q, sin(b) * q); } g.closePath(); g.fill(); } }, 2.6);
  put(x, s, cx, cy, { s: r / 19, a, r: rot });
}
// 地面の 光の 輪・まほうじん（たてに つぶす）。kind … 'magic' | 'alch' | 'seal' | 'tech'
export function circle(x, cx, cy, r, col, a, rotA = 0, kind = 'magic', sy = 0.3) {
  if (!(a > 0.01) || !(r > 1)) return;
  const s = spr(`k1cir|${kind}|${col}`, 104, 104, (g) => {
    const L = mixHex(col, '#ffffff', 0.55);
    for (const [cc, w] of [[rgba(col, 0.35), 3], [rgba(L, 0.85), 0.9]]) {
      g.strokeStyle = cc; g.lineWidth = w;
      for (const q of [49, 43, 26]) { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); }
      const n = { alch: 3, seal: 4, tech: 8 }[kind] || 5, st = kind === 'magic' ? 2 : 1;
      for (let m = 0; m < (kind === 'magic' ? 1 : 2); m++) { g.beginPath(); for (let i = 0; i <= n; i++) { const b = -PI / 2 + ((i * st) % n) / n * TAU + m * PI / n; g[i ? 'lineTo' : 'moveTo'](cos(b) * 43, sin(b) * 43); } g.stroke(); }
    }
    g.fillStyle = L;
    for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * TAU); g.fillRect(-1.2, -47.6, 1 + hash(i) * 2, 3.4); g.restore(); }
    g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill();
  }, 3.4);
  x.save(); x.translate(cx, cy); x.scale(1, sy); x.rotate(rotA); x.globalAlpha = Math.min(1, a); x.globalCompositeOperation = 'lighter'; x.drawImage(s, -r, -r, r * 2, r * 2); x.restore();
}
// 下から 立つ 光の 幕（はば w・高さ h）
export function curtain(x, cx, base, w, h, col, a) {
  if (!(a > 0.01)) return;
  const s = spr(`k1cur|${col}`, 60, 60, (g) => {
    for (let i = 0; i < 13; i++) { const cx0 = -22 + i * 3.7, q = 26 + hash(i * 3) * 32, w0 = 2 + hash(i * 7) * 4, gr = g.createLinearGradient(0, 30, 0, 30 - q); gr.addColorStop(0, rgba(col, 0.62)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(cx0 - w0, 30); g.quadraticCurveTo(cx0 - w0 * 0.7, 30 - q * 0.6, cx0, 30 - q); g.quadraticCurveTo(cx0 + w0 * 0.7, 30 - q * 0.6, cx0 + w0, 30); g.closePath(); g.fill(); }
    g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(-30, 0, 30, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.3, '#000'); m.addColorStop(0.7, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(-30, -30, 60, 60);
    const v = g.createLinearGradient(0, 14, 0, 30); v.addColorStop(0, '#000'); v.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = v; g.fillRect(-30, -30, 60, 60);
  }, 3);
  put(x, s, cx, base - h / 2, { w: w * 1.25, h, a, add: true });
}
// やわらかい けむり・きり（石に 見えない ように ふちを ぼかす）
export function mist(x, cx, cy, r, col, a, seed = 0) {
  const v = Math.floor(Math.abs(seed)) % 3, s = spr(`k1mist|${col}|${v}`, 60, 60, (g) => { const hi = mixHex(col, '#ffffff', 0.2); for (let i = 0; i < 11; i++) { const b = i * 2.4 + v, d = i ? 6 + hash(i + v * 7) * 11 : 0, q = 9 + hash(i * 3 + v) * 7, gr = g.createRadialGradient(cos(b) * d, sin(b) * d, 0, cos(b) * d, sin(b) * d, q); gr.addColorStop(0, rgba(i % 3 ? col : hi, 0.72)); gr.addColorStop(0.55, rgba(i % 3 ? col : hi, 0.42)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(-30, -30, 60, 60); } }, 1.2);
  put(x, s, cx, cy, { w: r * 2.6, h: r * 2.6, a, r: seed * 1.7 });
}
// 味方に 渡る 光（左の 人から 順に）。icon … 頭の 上に 出る 小物、cols … 色の 組
export function allies(x, t, c, o = {}) {
  const [c1, c2] = c.col, t0 = o.at ?? c.hit, one = c.A.length === 1;
  c.A.forEach((p, i) => {
    const s = t - t0 - i * 70; if (s < 0) return;
    const f = 1 - seg(t, c.len - 260, c.len - 10); if (f <= 0) return;
    const u = clamp01(s / 420), R = (one ? 30 : 25) * (c.lg ? 1.1 : 0.95);
    curtain(x, p.x, p.y + 14, R * 1.9, (one ? 60 : 44) * (c.lg ? 1.15 : 0.9) * easeOut(u), c2, f * 0.8);
    glow(x, p.x, p.y + 6, R * 1.25, c1, f * 0.42 * easeOut(u));
    ring(x, p.x, p.y + 12, R * (0.4 + easeOut(u) * 0.75), c2, (1 - u) * 0.95, { sy: 0.34 });
    ring(x, p.x, p.y + 12, R * (0.3 + easeOut(clamp01((s - 160) / 460)) * 0.75), c2, (1 - clamp01((s - 160) / 460)) * (s > 160 ? 0.7 : 0), { sy: 0.34 });
    const n = c.lg ? 7 : 5;
    for (let k = 0; k < n; k++) { const v = (s / 620 + hash(k * 3 + i)) % 1, px = p.x + (hash(k * 7.3 + i * 3) - 0.5) * R * 1.8, py = p.y + 14 - v * (one ? 52 : 40), al = sin(v * PI) * f; if (o.rise && k % 2) P(x, o.rise, px, py, 9, { a: al, c: o.rc, r: sin(s / 160 + k) * 0.4 }); else tw(x, px, py, 3 + hash(k) * 2.6, c2, al, s / 400); }
    if (o.icon) { const b = back(clamp01(s / 260)); P(x, o.icon, p.x, p.y - 6 - b * 9 + sin(s / 170) * 1.4, (one ? 26 : 21) * b, { a: f, c: o.ic, r: sin(s / 240 + i) * 0.08 }); }
  });
}
// 敵に 当たる: 何回も 当たる 技は 200ms おき（数と いっしょ）。o: { r, col, core, n, dust, ms }
export function impact(x, t, c, o = {}) {
  const [c1, c2, c3] = o.col || c.col, N = c.pops, r0 = (o.r || 30) * c.sz;
  for (let k = 0; k < N; k++) c.T.forEach((p, i) => {
    const s = t - c.hit - k * 200 - (c.all ? i * 36 : 0); if (s < 0 || s > 460) return;
    const last = k === N - 1, r = r0 * (last ? 1.12 : 0.78), u = clamp01(s / 240), v = clamp01(s / 440);
    const px = p.x + (last ? 0 : (hash(k * 5 + i) - 0.5) * 18), py = p.y + (last ? 0 : (hash(k * 3 + i) - 0.5) * 14);
    glow(x, px, py, r * 1.5, c1, (1 - u) * 0.85);
    flare(x, px, py, r * (0.5 + easeOut(u) * 0.7), c2, c3, (1 - u) ** 1.3, { n: o.n || 11, seed: 2 + (k + i) % 3, r: i + k + u * 0.3 });
    ring(x, px, py, r * (0.5 + easeOut(v) * 1.35), c2, (1 - v) * 0.95);
    if (c.lg && last) ring(x, p.x, p.y + 16, r * (0.6 + easeOut(v) * 2), c1, (1 - v) * 0.7, { sy: 0.3 });
  });
  const cx = c.C.x, cy = c.C.y;
  c.T.forEach((p, i) => scatter(t, c.hit + (N - 1) * 200 + i * 30, 480, c.all ? 9 : c.lg ? 24 : 16, p.x, p.y, { v: 210 * c.sz, up: 50, g: 260, seed: 3 + i }, (px, py, k, j, sp) => { if (o.bits) P(x, o.bits, px, py, 9 + hash(j) * 5, { r: sp, a: 1 - k ** 2, c: o.bc }); else tw(x, px, py, 2.4 + hash(j) * 3, j % 2 ? c2 : c1, 1 - k, sp); }));
  if (o.dust) for (let i = 0; i < 10; i++) { const u = seg(t, c.hit, c.hit + 520); if (u <= 0 || u >= 1) break; const b = i / 10 * TAU, q = 14 + easeOut(u) * 44; mist(x, cx + cos(b) * q * 1.3, cy + 22 + sin(b) * q * 0.32 - u * 5, 9 + u * 11, o.dust, (1 - u) ** 0.8, i); }
}
// 敵の 頭の 上に しるし（しばる・眠い・混乱・守りが さがる など）。icons … 小物の ならび
export function over(x, t, c, icons, o = {}) {
  c.T.forEach((p, i) => {
    const s = t - (o.at ?? c.hit) - i * 60; if (s < 0) return;
    const f = 1 - seg(t, c.len - 220, c.len), b = back(clamp01(s / 240)), L = [].concat(icons);
    L.forEach((k, j) => P(x, k, p.x + (j - (L.length - 1) / 2) * 17 + (o.dx || 0), p.y - (o.up ?? 26) - b * 4 + sin(s / 150 + j * 2) * 2, (o.s || 18) * b, { a: f, c: o.c, r: o.spin ? s / 260 : sin(s / 180 + j) * 0.14 }));
  });
}
// 主役の 小物が 空に 出る（敵の うしろ）。へんじ: 大きさの わりあい
export function hero(x, t, c, name, o = {}) {
  const e = back(seg(t, o.t0 || 0, (o.t0 || 0) + 220)), f = 1 - seg(t, (o.t1 || c.len) - 260, (o.t1 || c.len) - 20);
  if (e <= 0.02 || f <= 0) return 0;
  const cx = o.x ?? c.hx, cy = (o.y ?? c.hy) + sin(t / 260) * 1.6, s = (o.s || (c.lg ? 60 : 48)) * e;
  if (o.light !== false) { glow(x, cx, cy, s * 1.05, c.col[1], f * 0.75); if (c.lg) rays(x, cx, cy, s * 1.5, c.col[2], f * 0.5 * e, { r: t / 1600, n: 18 }); }
  P(x, name, cx, cy, s, { a: f, c: o.c, r: (o.r || 0) + (1 - e) * 0.6 });
  return e * f;
}
// 小さい 物が 大きい 物から 味方へ 弧を かいて とどく（c.hit に つく）
export function deliver(x, t, c, name, o = {}) {
  c.A.forEach((p, i) => {
    const m = o.m || 1;
    for (let k = 0; k < m; k++) {
      const u = seg(t, c.hit - 280 + i * 55 + k * 70, c.hit + i * 70 + k * 70); if (u <= 0 || u >= 1) continue;
      const e = easeInOut(u), x0 = o.x ?? c.hx, y0 = o.y ?? c.hy, px = lerp(x0, p.x, e), py = lerp(y0, p.y - 12, e) - sin(u * PI) * 24;
      glow(x, px, py, 13, c.col[1], 0.6); tw(x, lerp(x0, p.x, easeInOut(clamp01(u - 0.09))), lerp(y0, p.y - 12, easeInOut(clamp01(u - 0.09))) - sin(clamp01(u - 0.09) * PI) * 24, 5, c.col[1], 0.8);
      P(x, name, px, py, o.s || 18, { c: o.c, r: o.spin ? t / 90 : sin(t / 90 + i) * 0.2 });
    }
  });
}
export { W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, rgba, mixHex, spr, put, shape, fill, line, starD, glow, rays, flare, ring, smoke, ribbon, scatter, P };
