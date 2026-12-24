// 第4部 第3章 第3幕 B班: 四つの 国の 魔物 4しゅの 自分だけの 技（m14_bk・pn・ln・kt）・ほしがり 4たい（m14h_w・b・l・f）の えんしゅつ
// （絵だけ。しくみは skfx-m5.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・景色: 水門の 底（m6suimon）・蔵（m6kura）・消えた 通り（m6toori）・風の 谷（m6tani）
// ・うまく 返せた 時の「しずまる」は 国ごとに ちがう 絵（m14h_calm_look など。shared/battle-c14c.js が ev.fxAs で わたす）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, P, bg, tw, mist, impact, COL,
} from './skfx-k1-kit.js';
import './skfx-m6-props.js';
import { B } from './skfx-m1-body.js';
import { withStar } from './skfx-m1.js';
import { KIT } from './skfx-m5.js';

const { fin, imp, mark, heal, pop, from, BR, Q, arc, speed, stars } = KIT;
const SCREEN = 'M-20 -20L280 -20L280 180L-20 180Z';
const WATER = ['#1a5ab0', '#4ab4f0', '#e8fbff'];
// 水の 玉が 当たって はじける
const splash = (x, p, v, n = 8, c = '#8ad8ff') => { if (v > 0 && v < 1) for (let i = 0; i < n; i++) { const b = -PI + (i + 0.5) / n * PI, r = easeOut(v) * (26 + hash(i) * 22); P(x, 'm6shizuku', p.x + cos(b) * r, p.y + sin(b) * r + v * v * 34, 10 * (1 - v * 0.5), { a: 1 - v, r: b + PI / 2, c }); } };
const wave = (x, t, y, a, amp = 8, c = WATER) => ribbon(x, Array.from({ length: 18 }, (_, i) => [-10 + i * 16.5, y + sin(i * 0.9 + t / 130) * amp]), 22, c, a, { over: true, prof: () => 1 });

export const M6 = {
  // ───────────── そこぬけバケツ ─────────────
  m14_bk_splash: ['bucketdump', 'cyan', { bg: 'm6suimon', h: 500, len: 1320, r: 38, bits: 'm6shizuku', bc: '#8ad8ff' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 180, 380), r = easeInOut(q) * 1.5 - seg(t, 820, 1050) * 1.5; BR(x, c, 'm6oke', 52, 58, 76 * pop(t, 0), { t, a: fin(t, c), r }); },
    f(x, t, c) { const p = c.C, A = from(c, 76, 44), u = seg(t, 270, c.hit), v = seg(t, c.hit, c.hit + 440); if (u > 0 && t < c.hit + 260) { const k = 1 - seg(t, c.hit + 40, c.hit + 260); ribbon(x, Array.from({ length: 12 }, (_, i) => { const q = i / 11 * easeIn(u); return arc(A, [p.x, p.y], q, 46); }), 24, WATER, 0.95 * k, { over: true, prof: (q) => 0.35 + q * 0.75 }); for (let i = 0; i < 5; i++) { const w = seg(t, 300 + i * 50, 640 + i * 50); if (w > 0 && w < 1) P(x, 'm6shizuku', A[0] - 20 + i * 5, lerp(A[1] + 14, 140, easeIn(w)), 9, { a: 1 - w }); } } splash(x, p, v, 10); impact(x, t, c, imp(c)); },
  }],
  m14_bk_spin: ['bucketspin', 'cyan', { bg: 'm6suimon', h: 540, len: 1380, r: 30, bits: 'm6shizuku', bc: '#8ad8ff', o: ['downarrow'], oc: '#a8e0ff' }, {
    u(x, t, c) { bg(x, t, c); const g = seg(t, 120, 420), s = cos(t / lerp(120, 44, g)); B(x, c, 'm6oke', 128, 58, 80 * pop(t, 0), { t, a: fin(t, c), sx: g > 0 ? s * 0.9 + (s < 0 ? -0.1 : 0.1) : 1, r: sin(t / 60) * 0.12 * g }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 56); for (let k = 0; k < 3; k++) { const g = seg(t, 240 + k * 60, 460); if (g > 0) ribbon(x, Array.from({ length: 16 }, (_, i) => { const b = t / 90 + k * 2.1 - i * 0.16; return [A[0] + cos(b) * (46 + k * 8), A[1] - 6 + k * 9 + sin(b) * 14]; }), 7, WATER, 0.85 * f * g, { prof: (q) => 1 - q }); } for (let i = 0; i < 34; i++) { const s0 = 320 + hash(i * 3) * 360, u = seg(t, s0, s0 + 480), tx = c.all ? hash(i * 7) * 270 - 7 : c.C.x + (hash(i * 7) - 0.5) * 110; if (u > 0 && u < 1) { const [px, py] = arc(A, [tx, c.C.y + (hash(i) - 0.4) * 30], u, 26 + hash(i * 5) * 24); P(x, 'm6shizuku', px, py, 9 + hash(i) * 9, { a: (1 - u ** 4) * f, r: u * 2 * (tx > A[0] ? 1 : -1) + PI * u }); } } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── カチコチパン ─────────────
  m14_pn_roll: ['breadroll', 'orange', { bg: 'm6kura', h: 560, len: 1360, r: 44, bits: 'rock', bc: '#d89a50', dust: '#fff4e0' }, {
    u(x, t, c) { bg(x, t, c); if (t < 230) BR(x, c, 'm6katapan', 40, 74, 72 * pop(t, 0), { t, a: 1 - seg(t, 190, 230) }); if (t > c.hit + 420) BR(x, c, 'm6katapan', 40, 74, 72 * pop(t, c.hit + 420), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, [ax, ay] = from(c, 40, 78), u = seg(t, 200, c.hit), v = seg(t, c.hit, c.hit + 400), k = u < 0.24 ? -u * 0.5 : easeIn((u - 0.24) / 0.76); if (t > 200 && v < 1) { const px = v ? p.x - v * 40 : lerp(ax, p.x - 14, k), py = v ? p.y - sin(v * PI) * 34 : lerp(ay, p.y, Math.max(0, k)) - Math.abs(sin(u * PI * 3)) * 9; fill(x, `E${px} ${p.y + 20} 24 5`, '#2a1408', 0.4 * (1 - v)); Q(x, c, 'm6katapan', px, py, 62, { r: v ? -v * 5 : u * u * 22, a: 1 - v ** 3 }); if (!v) { speed(x, px - 14, py, 1, 0, 5, 0.8 * u); for (let i = 0; i < 5; i++) { const w = ((t + i * 70) % 350) / 350; mist(x, px - 20 - w * 34, p.y + 14 - w * 10, 6 + w * 10, '#fff4e0', (1 - w) * 0.6, i); } } } impact(x, t, c, imp(c)); stars(x, t, c.hit + 50, p.x, p.y - 20); },
  }],
  m14_pn_flour: ['flourcloud', 'white', { bg: 'm6kura', h: 520, len: 1380, r: 28, bits: 'star', bc: '#ffffff', dust: '#ffffff', o: ['quest'], oc: '#d8d0e8' }, {
    u(x, t, c) { bg(x, t, c); const q = Math.abs(sin(seg(t, 80, 380) * PI * 2)); B(x, c, 'm6katapan', 128, 62, 82 * pop(t, 0), { t, a: fin(t, c), sx: 1 + q * 0.12, sy: 1 - q * 0.16 }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 52); for (const s0 of [160, 330]) { const g = seg(t, s0, s0 + 260); if (g > 0 && g < 1) ring(x, A[0], A[1], 14 + g * 48, '#ffffff', (1 - g) * 0.8, { sy: 0.7 }); } for (let i = 0; i < 16; i++) { const s0 = 220 + hash(i * 3) * 280, u = seg(t, s0, s0 + 760), tx = c.all ? hash(i * 7) * 270 - 7 : c.C.x + (hash(i * 7) - 0.5) * 110; if (u > 0 && u < 1) mist(x, lerp(A[0], tx, easeOut(u)), lerp(A[1] - 10, c.C.y + (hash(i) - 0.5) * 30, u) - sin(u * PI) * 22, 14 + u * 24, i % 3 ? '#ffffff' : '#fff0d8', (1 - u) * 0.85 * f, i); } for (let i = 0; i < 24; i++) { const u = seg(t, 260 + i * 14, 1000 + i * 14); if (u > 0 && u < 1) fill(x, `E${hash(i * 3) * 256} ${20 + u * 116 + sin(u * 8 + i) * 5} 1.8 1.6`, '#ffffff', (1 - u) * f); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── ねぼけランタン ─────────────
  m14_ln_spark: ['sleepspark', 'fire', { bg: 'm6toori', h: 520, len: 1320, r: 38, bits: 'star', bc: '#ffe08a' }, {
    u(x, t, c) { bg(x, t, c); const n = seg(t, 60, 300); if (t > 280) glow(x, 52, 60, 54, '#ffb84a', 0.7 * fin(t, c)); BR(x, c, 'm6lantan', 52, 60 + sin(n * PI) * 5, 78 * pop(t, 0), { t, a: fin(t, c), r: sin(n * PI) * 0.26 }); },
    f(x, t, c) { const p = c.C, A = from(c, 72, 58); for (let i = 0; i < 2; i++) { const v = seg(t, 80 + i * 110, 480 + i * 110); if (v > 0 && v < 1 && !c.foe) P(x, 'zzz', A[0] + 14 + v * 12, A[1] - 34 - v * 22, 12 + v * 5, { a: sin(v * PI), c: '#d8e0ff' }); } for (let i = 0; i < 9; i++) { const s0 = 280 + i * 18, u = seg(t, s0, s0 + 240); if (u > 0 && u < 1) { const [px, py] = arc(A, [p.x + (hash(i) - 0.5) * 26, p.y + (hash(i * 3) - 0.5) * 22], u, 24 * (i % 2 ? 1 : -0.6)); glow(x, px, py, 9, i % 2 ? '#ffd84a' : '#ff8a2a', 0.9); tw(x, px, py, 13 + hash(i) * 8, i % 2 ? '#fff4b0' : '#ffb04a', 1, t / 80 + i); } } impact(x, t, c, imp(c)); const v = seg(t, c.hit, c.hit + 420); if (v > 0 && v < 1) for (let i = 0; i < 10; i++) { const b = i / 10 * TAU; tw(x, p.x + cos(b) * easeOut(v) * 50, p.y + sin(b) * easeOut(v) * 38, 12 * (1 - v), i % 2 ? '#ffe04a' : '#ff8a3a', 1 - v, i); } },
  }],
  m14_ln_glow: ['softglow', 'gold', { bg: 'm6toori', h: 620, len: 1400, i: 'heart', ic: '#ffd08a', rise: 'star', rc: '#ffe89a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 58), k = easeOut(seg(t, 260, 640)); if (k > 0) { rays(x, cx, cy, 116 * k, '#ffe8a0', 0.45 * f, { r: t / 2600, n: 14 }); for (const [r, a] of [[100, 0.35], [62, 0.55], [34, 0.8]]) glow(x, cx, cy, r * k, '#ffc85a', a * f); } B(x, c, 'm6lantan', cx, cy, 80 * pop(t, 0), { t, a: f, r: sin(t / 260) * 0.05 }); for (const [px, i] of [[34, 0], [222, 1]]) { const g = seg(t, 420 + i * 120, 640 + i * 120); if (g > 0) glow(x, px, 26, 22 * g, '#ffd87a', 0.9 * f); } },
    f(x, t, c) { heal(x, t, c); const f = fin(t, c); for (let i = 0; i < 14; i++) { const v = (t / 1100 + hash(i)) % 1; if (t > 400) glow(x, hash(i * 3) * 256, 130 - v * 100, 4 + hash(i) * 3, '#ffe89a', sin(v * PI) * 0.8 * f); } },
  }],
  // ───────────── いとぎれダコ ─────────────
  m14_kt_dive: ['kitedive', 'red', { bg: 'm6tani', h: 520, len: 1300, r: 38, bits: 'star', bc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 220) BR(x, c, 'm6tako', 44, lerp(60, -20, easeIn(seg(t, 70, 220))), 74 * pop(t, 0), { t }); if (t > c.hit + 380) BR(x, c, 'm6tako', 44, 60 + sin(t / 160) * 4, 74 * pop(t, c.hit + 380), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, c.hit - 240, c.hit)), v = seg(t, c.hit, c.hit + 360), A = [p.x + 74, -40]; if (u > 0 && v < 1) { const px = v ? p.x - v * 60 : lerp(A[0], p.x, u), py = v ? p.y - v * 90 : lerp(A[1], p.y, u); ribbon(x, [0, 0.5, 1].map((q) => [lerp(px + 60, px, q) + sin(t / 40 + q * 5) * 4, lerp(py - 92, py, q)]), 10, COL.red, 0.7 * (1 - v), { prof: (q) => q }); Q(x, c, 'm6tako', px, py, 60, { r: v ? 0.6 : 3.7, a: 1 - v ** 3 }); if (!v) speed(x, px + 10, py - 20, -0.56, 0.83, 5, 0.9); } impact(x, t, c, imp(c)); },
  }],
  m14_kt_whirl: ['tailwhirl', 'wind', { bg: 'm6tani', h: 560, len: 1400, r: 30, bits: 'leaf', bc: '#c8f48a' }, {
    u(x, t, c) { bg(x, t, c); const g = seg(t, 100, 460); B(x, c, 'm6tako', 128 + sin(t / 110) * 14 * g, 52 + cos(t / 110) * 7 * g, 78 * pop(t, 0), { t, a: fin(t, c), r: sin(t / 90) * 0.4 * g }); },
    f(x, t, c) { const f = fin(t, c), xs = c.all ? [56, 128, 200] : [c.C.x]; xs.forEach((px, k) => { const g = seg(t, 300 + k * 60, 560 + k * 60) * f; if (g > 0) for (let j = 0; j < 7; j++) { const y = c.C.y + 20 - j * 13 * g, r = (7 + j * 4.6) * g; ribbon(x, Array.from({ length: 11 }, (_, i) => { const b = t / 70 + j * 0.8 + i * 0.36; return [px + sin(t / 170 + j * 0.4) * 5 + cos(b) * r, y + sin(b) * r * 0.24]; }), 5.5, j % 2 ? COL.wind : ['#c82a48', '#ff8a9a', '#ffe0e4'], 0.85 * g, { prof: (q) => sin(q * PI) }); } }); for (let i = 0; i < 12; i++) { const b = t / 160 + i, R = 30 + hash(i) * 90; P(x, 'leaf', 128 + cos(b) * R, 84 + sin(b) * R * 0.4, 11, { a: 0.9 * f * seg(t, 260, 480), r: b * 2, c: '#a8d868' }); } impact(x, t, c, imp(c)); },
  }],

  // ───────────── 水がめのほしがり ─────────────
  m14h_w_throw: ['jarball', 'cyan', { bg: 'm6suimon', h: 520, len: 1200, r: 38, bits: 'm6shizuku', bc: '#8ad8ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, A = from(c, 128, 46), g = seg(t, 60, 260), u = easeIn(seg(t, 280, c.hit)), v = seg(t, c.hit, c.hit + 460); if (v === 0) { const [px, py] = arc([A[0], A[1] - 34], [p.x, p.y], u, 22), r = 23 * g * (1 + sin(t / 50) * 0.05); glow(x, px, py, r * 1.6, '#4ab4f0', 0.5 * g); fill(x, `E${px} ${py} ${r} ${r * 0.95}`, '#1a6ab8', 0.9); fill(x, `E${px - 1} ${py - 2} ${r * 0.86} ${r * 0.8}`, '#5ac0f8', 0.95); fill(x, `E${px - r * 0.34} ${py - r * 0.4} ${r * 0.24} ${r * 0.17}`, '#ffffff'); if (u > 0) for (let i = 1; i < 4; i++) { const [qx, qy] = arc([A[0], A[1] - 34], [p.x, p.y], Math.max(0, u - i * 0.12), 22); P(x, 'm6shizuku', qx, qy, 12 - i * 2, { a: 1 - i * 0.2 }); } } splash(x, p, v, 12); impact(x, t, c, imp(c)); },
  }],
  m14h_w_wave: ['overflow', 'cyan', { bg: 'm6suimon', h: 560, len: 1360, r: 32, bits: 'm6shizuku', bc: '#8ad8ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 60), g = easeOut(seg(t, 100, 420)); for (let k = 0; k < 3; k++) if (g > 0) ribbon(x, Array.from({ length: 10 }, (_, i) => { const q = i / 9 * g, s = k - 1; return [A[0] + s * (10 + q * 66) + sin(t / 80 + i + k) * 3, lerp(A[1] - 6, c.C.y + 6, q)]; }), 20, WATER, 0.85 * f, { over: true, prof: (q) => 0.5 + q * 0.5 }); const w = seg(t, 380, 620); if (w > 0) for (let j = 0; j < 2; j++) wave(x, t + j * 400, lerp(160, c.C.y + 8 + j * 15, easeOut(w)), 0.85 * f, 7); for (let i = 0; i < 10; i++) { const v = (t / 700 + hash(i)) % 1; if (t > 420) P(x, 'm6shizuku', hash(i * 3) * 256, c.C.y + 10 - sin(v * PI) * 34, 10, { a: sin(v * PI) * f }); } impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: 水がめを 高く 上げて「見て！」。まわりに 目の しるし
  m14h_w_look: ['lookatme', 'cyan', { bg: 'm6suimon', h: 520, len: 1500 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = seg(t, 260, 520); rays(x, 128, 60, 118, '#bfeaff', 0.5 * k * f, { r: t / 2200, n: 14 }); glow(x, 128, 60, 60, '#8ad8ff', 0.6 * k * f); },
    f(x, t, c) { const f = fin(t, c), u = back(seg(t, 140, 460)), j = t > 460 ? Math.abs(sin(t / 130)) * 5 : 0; P(x, 'm6mizugame', 128, lerp(150, 64, Math.max(0, u)) - j, 98, { a: f, r: sin(t / 130) * 0.07 }); for (const s of [-1, 1]) { P(x, 'bang', 128 + s * 62, 44 - j, 32 * pop(t, 480), { a: f, c: '#5ac8ff', r: s * 0.24 }); P(x, 'm6me', 128 + s * 88, 96, 50 * pop(t, 620 + (s > 0 ? 120 : 0)), { a: f, sy: t % 900 > 800 ? 0.2 : 1 }); } for (let i = 0; i < 6; i++) tw(x, 128 + cos(i * 1.05 + 0.3) * 58, 62 + sin(i * 1.05 + 0.3) * 38, 13 * Math.abs(sin(t / 200 + i)), '#ffffff', f * seg(t, 460, 600), i); },
  }],
  m14h_w_flood: ['tearflood', 'cyan', { bg: 'm6suimon', h: 640, len: 1480, r: 36, bits: 'm6shizuku', bc: '#8ad8ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 40); for (const s of [-1, 1]) { const g = seg(t, 60, 300) * (1 - seg(t, 620, 800)); if (g > 0) ribbon(x, Array.from({ length: 9 }, (_, i) => { const q = i / 8 * seg(t, 60, 380); return [A[0] + s * (9 + q * 70), A[1] - 6 - sin(q * PI) * 30 + q * q * 74]; }), 11, WATER, g, { over: true, prof: () => 1 }); } const w = seg(t, 300, c.hit), d = seg(t, c.hit + 260, c.hit + 700); if (w > 0) { const top = lerp(170, 44, easeIn(w)) + d * 130; fill(x, `M-10 ${top + 6}L270 ${top + 6}L270 300L-10 300Z`, '#2a7ac8', 0.72 * f); for (let j = 0; j < 3; j++) wave(x, t * (j % 2 ? -1 : 1) + j * 300, top + 8 + j * 22, 0.95 * f, 10); for (let i = 0; i < 9; i++) mist(x, i * 32, top + sin(t / 100 + i) * 6, 11, '#ffffff', 0.8 * f, i); } impact(x, t, c, imp(c)); },
  }],

  // ───────────── 荷車のほしがり ─────────────
  m14h_b_cart: ['cartrush', 'orange', { bg: 'm6kura', h: 540, len: 1240, r: 42, bits: 'rock', bc: '#c8924e', dust: '#f0d8b0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 90, c.hit)), v = seg(t, c.hit, c.hit + 460), px = v ? p.x - easeOut(v) * 36 : lerp(-70, p.x - 14, u), py = p.y - 8 - (v ? sin(v * PI) * 14 : Math.abs(sin(t / 45)) * 4); if (v < 1) { fill(x, `E${px} ${p.y + 18} 42 6`, '#1c0e06', 0.4 * (1 - v)); P(x, 'm6guruma', px, py, 92, { r: v ? -0.2 * (1 - v) : sin(t / 45) * 0.08, a: 1 - v ** 3 }); P(x, 'm6kage', px, py - 34, 44, { a: 1 - v ** 3 }); P(x, 'm6guruma', px, py, 92, { r: v ? -0.2 * (1 - v) : sin(t / 45) * 0.08, a: 1 - v ** 3 }); if (!v) { speed(x, px - 34, py, 1, 0, 6, 0.9); for (let i = 0; i < 5; i++) { const w = ((t + i * 60) % 300) / 300; mist(x, px - 44 - w * 40, p.y + 14, 7 + w * 12, '#f0d8b0', (1 - w) * 0.7, i); } } } impact(x, t, c, imp(c)); stars(x, t, c.hit + 60, p.x, p.y - 20); },
  }],
  m14h_b_straw: ['strawstorm', 'gold', { bg: 'm6kura', h: 540, len: 1340, r: 30, bits: 'm6wara', bc: '#ffd86a', dust: '#f8e8b0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 74); for (let i = 0; i < 46; i++) { const s0 = 140 + hash(i * 3) * 460, u = seg(t, s0, s0 + 640), tx = hash(i * 7) * 280 - 12, ty = c.C.y + (hash(i * 5) - 0.5) * 50; if (u > 0 && u < 1) P(x, 'm6wara', lerp(A[0], tx, easeOut(u)) + sin(u * 9 + i) * 8, lerp(A[1], ty, u) - sin(u * PI) * 46, 15 + hash(i) * 10, { r: u * 9 * (i % 2 ? 1 : -1) + i, a: (1 - u ** 3) * f }); } for (let i = 0; i < 9; i++) { const u = seg(t, 240 + i * 40, 900 + i * 40); if (u > 0 && u < 1) mist(x, 20 + i * 28, c.C.y - u * 12, 12 + u * 14, '#f0dca0', (1 - u) * 0.6 * f, i); } impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: 荷車に ひょいっと かくれて、目だけ 見える
  m14h_b_hide: ['cartpeek', 'orange', { bg: 'm6kura', h: 520, len: 1500 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); glow(x, 128, 90, 64, '#ffd08a', 0.45 * f); const d = easeIn(seg(t, 300, 480)), pk = Math.max(sin(seg(t, 800, 1300) * PI), 0) * 0.5; P(x, 'm6kage', 128 + sin(t / 26) * 2 * seg(t, 120, 300) * (1 - d), lerp(48, 100, d - pk), 66 * pop(t, 0), { a: f }); },
    f(x, t, c) { const f = fin(t, c), k = t > 480 ? sin(t / 34) * 1.6 : 0; P(x, 'm6guruma', 128 + k, 106, 122, { a: f }); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) if (t > 500) line(x, `M${128 + s * (68 + i * 9)} ${92 - i * 4}Q${128 + s * (75 + i * 9)} 106 ${128 + s * (68 + i * 9)} ${120 + i * 4}`, '#ffe8b8', 2.4 - i * 0.6, f * (0.45 + 0.5 * sin(t / 50 + i))); P(x, 'quest', 190, 40 - Math.abs(sin(t / 160)) * 5, 30 * pop(t, 640), { a: f, c: '#ffd84a' }); for (let i = 0; i < 5; i++) { const u = seg(t, 460, 860); if (u > 0 && u < 1) P(x, 'm6wara', 128 + (i - 2) * 34 * u, 74 - sin(u * PI) * 28, 17, { r: u * 6 + i, a: 1 - u }); } },
  }],
  m14h_b_boo: ['boojump', 'orange', { bg: 'm6kura', h: 480, len: 1360, r: 38, bits: 'm6wara', bc: '#ffd86a', dust: '#f0d8b0' }, {
    u(x, t, c) { bg(x, t, c); const u = back(seg(t, 260, 440)); if (t > 250) { rays(x, 128, 60, 130, '#ffc86a', 0.5 * fin(t, c), { r: t / 1600, n: 16 }); P(x, 'm6kage', 128, lerp(110, 50, u), 112 * Math.max(0.3, u), { a: fin(t, c), r: sin(t / 40) * 0.05 }); } },
    f(x, t, c) { const f = fin(t, c), q = seg(t, 40, 250), j = seg(t, 260, 440); P(x, 'm6guruma', 128 + sin(t / 14) * 3 * q * (1 - j), 116 + sin(j * PI) * -6, 116, { a: f, sy: 1 - q * 0.1 * (1 - j) }); for (const s of [-1, 1]) P(x, 'm6te', 128 + s * lerp(20, 66, easeOut(j)), lerp(100, 58, j), 58 * Math.max(0.01, j), { sx: s, r: -s * 0.6, a: f }); for (const [i, s] of [[0, -1], [1, 1]]) P(x, 'bang', 128 + s * 96, 34, 42 * pop(t, 300 + i * 70, 140), { a: f, c: '#ff8a3a', r: s * 0.26 }); for (let i = 0; i < 16; i++) { const u = seg(t, 270, 760 + hash(i) * 200); if (u > 0 && u < 1) P(x, 'm6wara', 128 + (hash(i * 3) - 0.5) * 250 * easeOut(u), 90 - sin(u * PI) * 70 * hash(i * 5) + u * u * 50, 17, { r: u * 8 + i, a: 1 - u }); } impact(x, t, c, imp(c)); },
  }],

  // ───────────── ランプのほしがり ─────────────
  m14h_l_hand: ['darkclaw', 'purple', { bg: 'm6toori', h: 500, len: 1200, r: 38, bits: 'star', bc: '#c8a8ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 100, c.hit)), v = seg(t, c.hit + 100, c.hit + 380), px = lerp(-60, p.x - 6, u); if (v < 1) { line(x, `M-20 ${p.y - 34}Q${px * 0.4} ${p.y - 40} ${px - 26} ${p.y - 6}`, '#2e1a50', 17, 1 - v); line(x, `M-20 ${p.y - 37}Q${px * 0.4} ${p.y - 43} ${px - 26} ${p.y - 9}`, '#8a6ac0', 2, 0.8 * (1 - v)); P(x, 'm6te', px, p.y - 2, 78, { a: 1 - v }); } const z = seg(t, c.hit, c.hit + 420); if (z > 0 && z < 1) for (let i = 0; i < 3; i++) line(x, `M${p.x - 24 + i * 15} ${p.y - 28}Q${p.x - 6 + i * 13} ${p.y} ${p.x - 20 + i * 15} ${p.y + 26}`, i === 1 ? '#ffffff' : '#c8a0ff', 4 * (1 - z), 1 - z); impact(x, t, c, imp(c)); },
  }],
  m14h_l_smoke: ['blacksmoke', 'dark', { bg: 'm6toori', h: 580, len: 1380, r: 30, bits: 'star', bc: '#a880e0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 110, 60); P(x, 'm6lampkie', A[0], A[1], 62 * pop(t, 0), { a: f, r: sin(t / 120) * 0.14 }); for (let i = 0; i < 22; i++) { const s0 = 160 + hash(i * 3) * 420, u = seg(t, s0, s0 + 700), tx = hash(i * 7) * 270 - 7; if (u > 0 && u < 1) mist(x, lerp(A[0], tx, easeOut(u)) + sin(u * 6 + i) * 8, lerp(A[1] - 8, c.C.y + (hash(i) - 0.5) * 34, u) - sin(u * PI) * 24, 10 + u * 22, i % 3 ? '#241440' : '#5a3a90', (1 - u) * 0.85 * f, i); } impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: ふっと 消えて、金の 目だけが のこる
  m14h_l_dark: ['lightsout', 'dark', { bg: 'm6toori', h: 560, len: 1560 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = seg(t, 320, 700); glow(x, 128, 62, 70, '#ffc85a', 0.7 * (1 - seg(t, 300, 420)) * f); P(x, 'm6lampkie', 128, 62, 92 * pop(t, 0), { a: f, r: sin(t / 200) * 0.05 }); fill(x, SCREEN, '#06041a', 0.86 * k * f); },
    f(x, t, c) { const f = fin(t, c), k = seg(t, 640, 860), bl = t % 900 > 820 ? 0.15 : 1; for (const s of [-1, 1]) if (k > 0) { glow(x, 128 + s * 17, 66, 16, '#ffc83a', 0.6 * k * f); fill(x, `E${128 + s * 17} 66 10 ${12.4 * bl}`, '#ffc83a', k * f); fill(x, `E${128 + s * 16} 67 4 ${7.4 * bl}`, '#1a0a24', k * f); fill(x, `E${128 + s * 17 - 3} 62 2.4 ${2.8 * bl}`, '#ffffff', k * f); } for (let i = 0; i < 3; i++) { const u = seg(t, 320 + i * 60, 760 + i * 60); if (u > 0 && u < 1) mist(x, 128 + sin(u * 6 + i) * 8, 50 - u * 34, 5 + u * 9, '#c8c0e0', (1 - u) * 0.8, i); } P(x, 'm6hikari', 208, 34, 34 * pop(t, 980), { a: f * (0.7 + sin(t / 110) * 0.3) }); },
  }],
  m14h_l_night: ['manyhands', 'dark', { bg: 'm6toori', h: 600, len: 1460, r: 34, bits: 'star', bc: '#a880e0' }, {
    u(x, t, c) { bg(x, t, c); fill(x, SCREEN, '#06041a', 0.82 * (1 - seg(t, c.hit + 360, c.hit + 700))); },
    f(x, t, c) { const f = 1 - seg(t, c.hit + 300, c.hit + 560); for (let i = 0; i < 8; i++) { const s = i % 2 ? -1 : 1, y = 44 + i * 11, u = easeOut(seg(t, 120 + i * 40, c.hit)), px = s > 0 ? lerp(-70, 70 + hash(i) * 40, u) : lerp(326, 186 - hash(i) * 40, u); if (u > 0 && f > 0) { line(x, `M${s > 0 ? -10 : 266} ${y + 4}L${px - s * 24} ${y}`, '#4a2e80', 9, f); P(x, 'm6te', px, y, 56, { sx: s, a: f, r: sin(t / 70 + i) * 0.1 }); } } for (const [ex, ey] of [[60, 28], [128, 20], [196, 30]]) for (const s of [-1, 1]) fill(x, `E${ex + s * 6} ${ey} 3 4`, '#ffc83a', f * seg(t, 60, 200)); impact(x, t, c, imp(c)); const g = seg(t, c.hit + 460, c.hit + 800); if (g > 0) glow(x, 128, 60, 90 * g, '#ffe8b0', 0.35 * fin(t, c)); },
  }],

  // ───────────── 風車のほしがり ─────────────
  m14h_f_blade: ['bladethrow', 'wind', { bg: 'm6tani', h: 520, len: 1220, r: 38, bits: 'star', bc: '#f4fffa' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, A = from(c, 128, 44), u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit, c.hit + 400), [px, py] = v ? [p.x + v * 56, p.y - sin(v * PI) * 30] : arc(A, [p.x, p.y - 4], u, 46); if (v < 1) { if (u > 0 && !v) ribbon(x, [0, 0.33, 0.66, 1].map((q) => arc(A, [p.x, p.y - 4], Math.max(0, u - 0.34 * (1 - q)), 46)), 20, COL.wind, 0.6, { prof: (q) => q }); P(x, 'm6hane', px, py, 70 * pop(t, 40), { r: (u * u + v * 0.6) * 15, a: 1 - v ** 2 }); } impact(x, t, c, imp(c)); },
  }],
  m14h_f_gust: ['coldgust', 'wind', { bg: 'm6tani', h: 560, len: 1360, r: 30, bits: 'leaf', bc: '#c8d8b0' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [ax, ay] = from(c, 128, 50); P(x, 'm6fusha', ax + (c.foe ? 34 : 0), ay - 6, 78 * pop(t, 0), { a: f, r: (t / 1000) ** 2 * 7 }); },
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 26; i++) { const v = ((t - 80) / 520 + hash(i)) % 1, a = seg(t, 120, 380) * f, y = 24 + hash(i * 3) * 116; line(x, `M${v * 330 - 60} ${y}Q${v * 330 - 30} ${y - 7} ${v * 330 + 8} ${y + 2}Q${v * 330 + 20} ${y + 6} ${v * 330 + 12} ${y - 5}`, i % 3 ? '#f4fffa' : '#9ad8c8', 2.4, sin(v * PI) * a); } for (let i = 0; i < 12; i++) { const v = (t / 760 + hash(i * 5)) % 1; P(x, 'leaf', v * 300 - 20, 30 + hash(i) * 100 + sin(v * 9 + i) * 9, 12, { a: sin(v * PI) * f * seg(t, 120, 300), r: v * 12, c: '#b8c890' }); } impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: 大きな 手が びしっと 指さす
  m14h_f_blame: ['blamepoint', 'wind', { bg: 'm6tani', h: 520, len: 1500 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); fill(x, SCREEN, '#2a3a5a', 0.4 * seg(t, 100, 400) * f); P(x, 'm6kage', 76, 64, 92 * pop(t, 0), { a: f, r: sin(t / 60) * 0.03 * seg(t, 400, 500) }); },
    f(x, t, c) { const f = fin(t, c), u = back(seg(t, 340, 540)), k = seg(t, 520, 700); P(x, 'm6yubisashi', lerp(60, 160, Math.max(0, u)), 88, 100 * Math.max(0.01, seg(t, 320, 420)), { a: f, r: 0.12 + sin(t / 50) * 0.02 * k }); for (let i = 0; i < 5; i++) { const b = (i - 2) * 0.32 + 0.12; line(x, `M${214 + cos(b) * 8} ${92 + sin(b) * 8}L${214 + cos(b) * (22 + sin(t / 60 + i) * 5)} ${92 + sin(b) * 26}`, '#ffffff', 3.4, k * f); } P(x, 'bang', 206, 42, 40 * pop(t, 560, 140), { a: f, c: '#ff8a5a', r: 0.18 }); for (let i = 0; i < 5; i++) { const v = (t / 900 + i / 5) % 1; line(x, `M${20 + i * 48} ${120 - v * 90}Q${32 + i * 48} ${112 - v * 90} ${44 + i * 48} ${120 - v * 90}`, '#e8fff6', 2, sin(v * PI) * 0.7 * f); } },
  }],
  m14h_f_storm: ['blamestorm', 'wind', { bg: 'm6tani', h: 640, len: 1480, r: 40, bits: 'leaf', bc: '#c8d8b0', dust: '#e8f4ee' }, {
    u(x, t, c) { bg(x, t, c); fill(x, SCREEN, '#2a3a5a', 0.5 * fin(t, c)); },
    f(x, t, c) { const f = fin(t, c), p = c.C, g = easeOut(seg(t, 160, c.hit)); for (let j = 0; j < 11; j++) { const y = 134 - j * 13 * g, r = (10 + j * 6.4) * g; if (g > 0) ribbon(x, Array.from({ length: 14 }, (_, i) => { const b = t / 60 + j * 0.7 + i * 0.32; return [p.x + sin(t / 160 + j * 0.35) * 8 + cos(b) * r, y + sin(b) * r * 0.24]; }), 8, j % 3 ? COL.wind : ['#3a4a78', '#8a9ac8', '#e8f0ff'], 0.9 * f, { prof: (q) => sin(q * PI) }); } for (let i = 0; i < 12; i++) { const b = t / 110 + i * 0.9, R = 26 + hash(i) * 60; P(x, i % 3 ? 'leaf' : 'm6hane', p.x + cos(b) * R, 96 - hash(i * 3) * 76 + sin(b) * R * 0.26, i % 3 ? 12 : 28, { a: g * f, r: b * 2, c: '#b8c890' }); } for (let i = 0; i < 3; i++) P(x, 'bang', p.x + (i - 1) * 60, 26 + (i % 2) * 16, 24 * pop(t, 200 + i * 90, 140), { a: f, c: '#ff8a5a', r: (i - 1) * 0.3 }); impact(x, t, c, imp(c)); },
  }],

  // ───────────── しずまる（うまく 返せた）─────────────
  ...Object.fromEntries([['look', 'm6suimon', 'm6mizugame', '#8ad8ff'], ['hide', 'm6kura', 'm6guruma', '#ffd08a'], ['dark', 'm6toori', 'm6lampkie', '#ffe08a'], ['blame', 'm6tani', 'm6fusha', '#a8f0d8']].map(([k, b, art, col]) => [`m14h_calm_${k}`, [`calm${k}`, 'gold', { bg: b, h: 520, len: 1380 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), g = seg(t, 120, 520); rays(x, 128, 66, 112, '#fff4d0', 0.35 * g * f, { r: t / 3000, n: 12 }); glow(x, 128, 66, 78, col, 0.65 * g * f); },
    f(x, t, c) { const f = fin(t, c), d = sin(t / 260) * 0.04; P(x, art, 128, 82, 76 * pop(t, 60), { a: f, r: d }); P(x, 'm6kage', 128, 44 + easeOut(seg(t, 300, 700)) * 6, 60 * pop(t, 0), { a: f, r: d }); P(x, art, 128, 92, 76 * pop(t, 60), { a: f, r: d }); for (let i = 0; i < 7; i++) { const v = (t / 1300 + i / 7) % 1; P(x, i % 2 ? 'heart' : 'star', 128 + (i - 3) * 27, 118 - v * 74, 13, { a: sin(v * PI) * f * seg(t, 260, 480), c: i % 2 ? '#ffb0c4' : '#ffe89a', r: sin(v * 6) * 0.3 }); } },
  }]])),
};

// 技 → [主役の しゅぞく, 主役の 部分]
export const M6_STAR = {
  m14_bk_splash: ['c14c_m_water', '全身（かたむけて、水をかける）'], m14_bk_spin: ['c14c_m_water', '回る体と、しぶき'], m14_pn_roll: ['c14c_m_bread', '全身（転がる）'], m14_pn_flour: ['c14c_m_bread', '全身と、粉'],
  m14_ln_spark: ['c14c_m_lamp', '火花'], m14_ln_glow: ['c14c_m_lamp', '中の小さな火'], m14_kt_dive: ['c14c_m_wind', '全身（落ちてくる）'], m14_kt_whirl: ['c14c_m_wind', 'しっぽと、つむじ風'],
  m14h_w_throw: ['c14c_hw', '水玉'], m14h_w_wave: ['c14c_hw', '水がめの水'], m14h_w_look: ['c14c_hw', '水がめと、目'], m14h_w_flood: ['c14c_hw', '大水'],
  m14h_b_cart: ['c14c_hb', '荷車'], m14h_b_straw: ['c14c_hb', 'わら'], m14h_b_hide: ['c14c_hb', '荷車にかくれた顔'], m14h_b_boo: ['c14c_hb', '飛び出す顔と手'],
  m14h_l_hand: ['c14c_hl', '長い手'], m14h_l_smoke: ['c14c_hl', '消えたランプと、けむり'], m14h_l_dark: ['c14c_hl', '消えるランプと、金の目'], m14h_l_night: ['c14c_hl', 'たくさんの手'],
  m14h_f_blade: ['c14c_hf', '折れた羽根'], m14h_f_gust: ['c14c_hf', '折れた風車'], m14h_f_blame: ['c14c_hf', '指さす手'], m14h_f_storm: ['c14c_hf', 'せめる嵐'],
  m14h_calm_look: ['c14c_hw', '水がめをかかえる'], m14h_calm_hide: ['c14c_hb', '荷車から顔を出す'], m14h_calm_dark: ['c14c_hl', 'ランプを見る'], m14h_calm_blame: ['c14c_hf', 'うつむく'],
};
const HEAVY = { m14_pn_roll: 'drive', m14_kt_dive: 'drop', m14h_b_cart: 'drive', m14h_b_boo: 'drop' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M6)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M6_STAR[id][0]) });
export const m6Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m6Ids = () => [...DEF.keys()];
