// 第5部 第1章 第2幕「草の海」: 魔物 6しゅの 自分だけの 技（m15_os・lz・fl・ml・wt・tn）・オオツバサ（m15w_）・ドスン（m15d_）の えんしゅつ
// （絵だけ。しくみは skfx-m7.js・skfx-m8.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, P, bg, mist, impact,
} from './skfx-k1-kit.js';
import './skfx-m9-props.js';
import { withStar } from './skfx-m1.js';
import { KIT } from './skfx-m5.js';

const { fin, imp, mark, heal, pop, from, BR, arc, speed, stars } = KIT;
const targets = (c) => (c.all && c.T.length > 1 ? c.T.map((p) => p.x) : c.all ? [70, 128, 186] : [c.C.x]);
const dust = (x, px, py, t, n, a, c = '#e8dcb0') => { for (let i = 0; i < n; i++) { const v = (t / 420 + i / n) % 1; mist(x, px - v * 26, py - v * 8 + sin(i) * 3, 5 + v * 9, c, (1 - v) * a, i); } };
const leaves = (x, t, a0, n, a, y0 = 20, y1 = 140) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + hash(i) * 260, a0 + 620 + hash(i) * 300); if (v > 0 && v < 1) P(x, 'leaf', lerp(-20, 280, v) + sin(v * 9 + i) * 10, lerp(y0, y1, hash(i * 7)) - sin(v * PI) * 18, 9 + hash(i * 3) * 6, { a: sin(v * PI) * a, r: v * 7 + i, c: i % 2 ? '#8ad058' : '#d8e07a' }); } };
// 空の かげ（地面）
const shadow = (x, px, py, s, a) => P(x, 'm9kage', px, py, s, { a, sy: 0.34 });

export const M9 = {
  // ───────────── スタコラドリ ─────────────
  m15_os_peck: ['quickpeck', 'orange', { bg: 'm9sougen', h: 440, len: 1420, r: 26, bits: 'star', bc: '#fff0b0' }, {
    u(x, t, c) { bg(x, t, c); if (t > c.hit + 620) BR(x, c, 'm9dori', 46, 60, 74 * pop(t, c.hit + 620), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, u = seg(t, 40, c.hit - 60), out = seg(t, c.hit + 520, c.hit + 620), k = t > c.hit - 60 && t < c.hit + 500 ? Math.abs(sin((t - c.hit + 50) / 200 * PI)) : 0; if (c.foe) { for (let i = 0; i < 3; i++) { const q = seg(t, c.hit - 130 + i * 200, c.hit + i * 200), z = seg(t, c.hit + i * 200, c.hit + 130 + i * 200); if (q > 0 && z < 1) P(x, 'feather', lerp(c.F.x, p.x, q) + (i - 1) * 12, lerp(c.F.y, p.y - 6, q), 24, { a: 1 - z, r: 2.4 }); } } else if (out < 1) { const px = lerp(-30, p.x - 40, easeOut(u)); if (u > 0 && u < 1) dust(x, px - 10, p.y + 22, t, 5, 0.6); BR(x, c, 'm9dori', px + k * 14, p.y - 14 - Math.abs(sin(t / 45)) * 4 * (1 - u) + k * 5, 78, { t, a: 1 - out, r: k * 0.42 }); } impact(x, t, c, imp(c)); },
  }],
  m15_os_dust: ['dustdash', 'gold', { bg: 'm9sougen', h: 620, len: 1440, r: 30, bits: 'rock', bc: '#e8c890', dust: '#f4e8c8', o: ['quest'], oc: '#e8dcb0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y; for (let k = 0; k < 3; k++) { const v = seg(t, 40 + k * 230, 480 + k * 230), d = k % 2 ? -1 : 1; if (v > 0 && v < 1) { const px = d > 0 ? lerp(-40, 296, v) : lerp(296, -40, v), y = H - 8 + k * 6; for (let i = 0; i < 9; i++) mist(x, px - d * i * 16, y + 16 - i * 1.6, 8 + i * 2.6, i % 2 ? '#d8b880' : '#f4e8c8', 0.7 * (1 - i / 10), i); if (!c.foe) BR(x, c, 'm9dori', px, y - 10 - Math.abs(sin(t / 40)) * 5, 66, { t, sx: d }); else P(x, 'feather', px, y - 10, 20, { r: t / 90 }); speed(x, px - d * 20, y - 12, d, 0, 4, 0.6); } } for (let i = 0; i < 16; i++) { const v = seg(t, 380 + i * 18, 1080 + i * 18); if (v > 0 && v < 1) mist(x, hash(i * 3) * 256, H + 18 - v * 60, 14 + v * 20, '#ecd8a8', sin(v * PI) * 0.5 * f, i); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── カクレンボウ ─────────────
  m15_lz_tongue: ['longtongue', 'pink', { bg: 'm9sougen', h: 560, len: 1360, r: 36, bits: 'star', bc: '#ffd0e0', o: ['bang'], oc: '#ffd84a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), pk = seg(t, 40, 300); BR(x, c, 'm9kakure', 44, 70 + (1 - pk) * 16, 74 * Math.max(0.2, pk), { t, a: f * (0.35 + 0.65 * seg(t, 200, 380)) }); for (let i = 0; i < 9; i++) line(x, `M${14 + i * 8} 104Q${15 + i * 8} 88 ${18 + i * 8 + sin(t / 90 + i) * 3} ${72 + hash(i) * 10}`, i % 2 ? '#4a9c3c' : '#8ad058', 3, f); },
    f(x, t, c) { const p = c.C, A = from(c, 66, 68), u = easeOut(seg(t, c.hit - 130, c.hit)), v = easeIn(seg(t, c.hit + 90, c.hit + 330)), k = u * (1 - v), E = [lerp(A[0], p.x, k), lerp(A[1], p.y - 4, k)]; if (k > 0.02) { const pts = Array.from({ length: 12 }, (_, i) => { const q = i / 11; return [lerp(A[0], E[0], q), lerp(A[1], E[1], q) - sin(q * PI) * 22 * k + sin(q * 14 - t / 30) * 3 * v]; }); ribbon(x, pts, 9, ['#a8284a', '#ff7a9a', '#ffd0dc'], 1, { over: true, prof: () => 1 }); fill(x, `E${E[0]} ${E[1]} 9 7`, '#a8284a'); fill(x, `E${E[0] - 1} ${E[1] - 1} 7.4 5.6`, '#ff8aa8'); fill(x, `E${E[0] - 3} ${E[1] - 3} 2.4 1.6`, '#ffffff', 0.8); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_lz_boo: ['peekaboo', 'green', { bg: 'm9sougen', h: 700, len: 1460, r: 32, bits: 'leaf', bc: '#8ad058', o: ['downarrow'], oc: '#ffb0a0' }, {
    u(x, t, c) { bg(x, t, c); const g1 = 1 - seg(t, 200, 480); if (!c.foe && t < 480) BR(x, c, 'm9kakure', 128, 66, 78, { t, a: g1 }); if (t > 480 && t < c.hit) for (const s of [-1, 1]) fill(x, `E${128 + s * 9} ${62 + sin(t / 80) * 2} 4 ${t % 420 > 380 ? 0.6 : 5}`, '#1c2a18', 0.85); },
    f(x, t, c) { const f = fin(t, c), g = back(seg(t, c.hit - 80, c.hit + 90)), [cx, cy] = from(c, 128, 60); if (t > c.hit - 80) { if (!c.foe) { rays(x, cx, cy, 116 * g, '#e8ffb0', 0.5 * f, { r: t / 1800, n: 14 }); BR(x, c, 'm9kakure', cx, cy + 4, 128 * Math.max(0.1, g), { t, a: f, r: sin(t / 38) * 0.07 * (1 - seg(t, c.hit, c.hit + 400)) }); } for (let i = 0; i < 16; i++) { const v = seg(t, c.hit - 60, c.hit + 620), a = i / 16 * TAU, r = easeOut(v) * (50 + hash(i) * 50); if (v < 1) P(x, 'leaf', cx + cos(a) * r, cy + sin(a) * r * 0.7 + v * v * 20, 13, { a: 1 - v, r: v * 6 + i, c: i % 2 ? '#8ad058' : '#4a9c3c' }); } } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── ハナセオイ ─────────────
  m15_fl_storm: ['flowersneeze', 'pink', { bg: 'm9sougen', h: 660, len: 1480, r: 30, bits: 'petal', bc: '#ffb0d0', o: ['zzz'], oc: '#e8e0ff' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 80, 420), z = seg(t, 440, 540); BR(x, c, 'm9hana', 62 - q * 8 + z * 14, 60, 82 * pop(t, 0), { t, a: fin(t, c), r: -q * 0.16 + z * 0.3 * (1 - seg(t, 560, 760)), sx: 1 + q * 0.1 }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 88, 54), H = c.C.y; for (let i = 0; i < 52; i++) { const s0 = 460 + hash(i * 3) * 340, u = seg(t, s0, s0 + 680), tx = hash(i * 7) * 290 - 14; if (u > 0 && u < 1) P(x, 'petal', lerp(A[0], tx, easeOut(u)) + sin(u * 9 + i) * 7, lerp(A[1], H + (hash(i * 5) - 0.4) * 46, u) - sin(u * PI) * 24, 10 + hash(i * 11) * 7, { a: Math.min(1, (1 - u) * 4) * f, r: u * 8 + i, c: ['#ff9ac0', '#ffd84a', '#ffffff', '#ff8a7a', '#c89aff'][i % 5] }); } for (let i = 0; i < 6; i++) { const v = seg(t, 440 + i * 30, 980 + i * 30); if (v > 0 && v < 1) mist(x, lerp(A[0], 128 + (i - 2.5) * 40, v), lerp(A[1], H, v), 10 + v * 24, '#fff4c0', sin(v * PI) * 0.5, i); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_fl_nap: ['flowerbed', 'green', { bg: 'm9sougen', h: 640, len: 1500, i: 'heart', ic: '#ff9ab8', rise: 'petal', rc: '#ffb8d0' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 58), k = easeOut(seg(t, 160, 560)); glow(x, cx, cy, 84 * k, '#fff0a8', 0.55 * f); if (!c.foe) BR(x, c, 'm9hana', cx, cy + 6 + sin(t / 260) * 2, 92 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y + 20; for (let i = 0; i < 22; i++) { const s0 = 200 + i * 24, k = pop(t, s0), px = 10 + i * 11.4, py = H + (i % 3) * 6; if (t > s0) { line(x, `M${px} ${py + 8}L${px} ${py - 6 * k}`, '#4aa04a', 2, f); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; fill(x, `E${px + cos(a) * 3.4 * k} ${py - 8 + sin(a) * 3.4 * k} ${2.6 * k} ${2.6 * k}`, ['#ff9ac0', '#ffffff', '#ffd84a', '#c89aff'][i % 4], f); } fill(x, `E${px} ${py - 8} ${1.8 * k} ${1.8 * k}`, '#ffb83a', f); } } heal(x, t, c); },
  }],
  // ───────────── モグモグラン ─────────────
  m15_ml_upper: ['moleupper', 'orange', { bg: 'm9sougen', h: 640, len: 1420, r: 44, bits: 'rock', bc: '#a87a4a', dust: '#e8d0a0', o: ['downarrow'], oc: '#ffb0a0' }, {
    u(x, t, c) { bg(x, t, c); const q = easeIn(seg(t, 120, 300)); if (t < 300 && !c.foe) BR(x, c, 'm9mogu', 44, 66 + q * 50, 74 * pop(t, 0), { t, a: 1 - q * 0.6 }); if (t > c.hit + 480) BR(x, c, 'm9mogu', 44, 66, 74 * pop(t, c.hit + 480), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 44, 104), u = seg(t, 300, c.hit - 40), G = p.y + 24; if (u > 0 && t < c.hit + 120) for (let i = 0; i < 9; i++) { const q = u - i * 0.07; if (q > 0) { const px = lerp(A[0], p.x, q), py = lerp(Math.min(A[1], G), G, q); fill(x, `E${px} ${py} ${9 - i * 0.5} ${6.4 - i * 0.4}`, '#7a5230', 1 - i / 10); fill(x, `E${px - 1} ${py - 2} ${6 - i * 0.4} ${3 - i * 0.2}`, '#c8945c', 1 - i / 10); } } const j = seg(t, c.hit - 40, c.hit + 340), y = G + 20 - sin(Math.min(1, j * 1.1) * PI) * 78; if (j > 0 && j < 1) { if (!c.foe) BR(x, c, 'm9mogu', p.x, y, 76, { t, r: j * 0.6 }); else P(x, 'm9mogu', p.x, y, 50, { r: j * 0.6 }); for (let i = 0; i < 9; i++) P(x, 'rock', p.x + (i - 4) * 11 * (1 + j), G - sin(j * PI) * (20 + hash(i) * 34), 8 + hash(i * 3) * 6, { a: 1 - j, r: j * 5 + i }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_ml_spit: ['cheekshot', 'gold', { bg: 'm9sougen', h: 560, len: 1420, r: 28, bits: 'star', bc: '#ffe0a0' }, {
    u(x, t, c) { bg(x, t, c); const ch = seg(t, 60, 260) * (1 - seg(t, 300, 900)), k = t > 280 && t < 900 ? Math.abs(sin(t / 32)) * 0.05 : 0; BR(x, c, 'm9mogu', 128, 60, 82 * pop(t, 0), { t, a: fin(t, c), sx: 1 + ch * 0.24 + k, sy: 1 - ch * 0.06 }); },
    f(x, t, c) { const A = from(c, 128, 58), xs = targets(c), H = c.C.y; for (let i = 0; i < 18; i++) { const s0 = 260 + i * 34, u = seg(t, s0, s0 + 330), z = seg(t, s0 + 330, s0 + 660), tx = xs[i % xs.length] + (hash(i * 3) - 0.5) * 30; if (u > 0 && z < 1) { const e = u < 1 ? arc(A, [tx, H], u, 26 + hash(i) * 16) : [tx + (hash(i * 7) - 0.5) * 50 * z, H + 14 - sin(z * PI) * 24]; P(x, 'm9kinomi', e[0], e[1], 15 + hash(i * 5) * 5, { a: 1 - z, r: t / 90 + i }); } } impact(x, t, c, imp(c)); },
  }],
  // ───────────── ワタゲマル ─────────────
  m15_wt_trip: ['fluffjourney', 'white', { bg: 'm9sougen', h: 700, len: 1500, r: 30, bits: 'star', bc: '#ffffff', o: ['downarrow'], oc: '#c8e0ff' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 100, 300); BR(x, c, 'm9wata', 60, 52 + sin(t / 170) * 5, 74 * pop(t, 0) * (1 + q * 0.12 - seg(t, 320, 460) * 0.26), { t, a: fin(t, c), r: sin(t / 200) * 0.14 }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 60, 52), xs = targets(c), H = c.C.y; for (let i = 0; i < 30; i++) { const s0 = 280 + hash(i * 3) * 380, u = seg(t, s0, s0 + 740); if (u <= 0 || u >= 1) continue; const tx = xs[i % xs.length] + (hash(i * 7) - 0.5) * 66, e = arc(A, [tx, H + (hash(i * 5) - 0.5) * 34], u, 34 + hash(i) * 34), sw = sin(u * 8 + i); glow(x, e[0], e[1], 7, '#fff8c8', 0.7 * f); P(x, 'm9watage', e[0] + sw * 6, e[1], 17 + hash(i * 11) * 6, { a: Math.min(1, (1 - u) * 4) * f, r: sw * 0.4 }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_wt_soft: ['softcushion', 'cyan', { bg: 'm9sougen', h: 620, len: 1440, i: 'shield', ic: '#c8ecff', rise: 'star', rc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 48); if (!c.foe) BR(x, c, 'm9wata', cx, cy - Math.abs(sin(t / 150)) * 9, 74 * pop(t, 0), { t, a: f, r: t / 900 }); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y + 20; for (let i = 0; i < 26; i++) { const s0 = 160 + hash(i) * 260, k = back(seg(t, s0, s0 + 300)), px = 4 + i * 10; if (k > 0) { fill(x, `E${px} ${H + 4 - (i % 2) * 7} ${13 * k} ${10 * k}`, '#b8cce8', 0.75 * f); fill(x, `E${px - 1} ${H + 2 - (i % 2) * 7} ${11.4 * k} ${8.4 * k}`, '#ffffff', 0.95 * f); } } for (let i = 0; i < 9; i++) { const v = (t / 1300 + i / 9) % 1; if (t > 300) P(x, 'm9watage', 14 + i * 28 + sin(v * 7 + i) * 6, H - v * 70, 14, { a: sin(v * PI) * f }); } heal(x, t, c); },
  }],
  // ───────────── スケルトンボ ─────────────
  m15_tn_cut: ['clearcut', 'cyan', { bg: 'm9iwa', h: 480, len: 1340, r: 30, bits: 'star', bc: '#d8f8ff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 150) BR(x, c, 'm9tonbo', 46, 50, 76 * pop(t, 0), { t }); if (t > c.hit + 440) BR(x, c, 'm9tonbo', 46, 50 + sin(t / 90) * 2, 76 * pop(t, c.hit + 440), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, a1 = seg(t, 150, 270), hold = t > 270 && t < c.hit - 90; if (!c.foe) { const go = seg(t, c.hit - 90, c.hit + 60), bk = seg(t, c.hit + 130, c.hit + 280), px = go >= 1 ? lerp(p.x + 96, p.x - 110, easeInOut(bk)) : lerp(lerp(46, p.x - 70, easeOut(a1)), p.x + 96, easeIn(go)), py = go >= 1 ? lerp(p.y - 34, p.y - 10, bk) : lerp(lerp(50, p.y - 26, a1), p.y - 34, go), al = t < c.hit + 420 ? 1 : 0; if (t > 150 && al && bk < 1) { if (go > 0 && go < 1 || bk > 0) speed(x, px, py, bk > 0 ? -1 : 1, 0, 5, 0.8, '#d8f8ff'); BR(x, c, 'm9tonbo', px, py + (hold ? sin(t / 14) * 0.8 : 0), 74, { t, sx: bk > 0 ? -1 : 1 }); } } for (let i = 0; i < 2; i++) { const at = c.hit + i * 200, g = seg(t, at - 40, at + 70), o = 1 - seg(t, at + 90, at + 300), d = i ? -1 : 1; if (g > 0 && o > 0) ribbon(x, Array.from({ length: 10 }, (_, j) => { const q = j / 9 * g; return [p.x + d * lerp(-56, 56, q), p.y - 4 + d * lerp(9, -9, q) - sin(q * PI) * 7]; }), 10 * o, ['#3a9ad0', '#c8f4ff', '#ffffff'], o); } impact(x, t, c, imp(c)); },
  }],
  m15_tn_prism: ['dewprism', 'cyan', { bg: 'm9iwa', h: 700, len: 1460, r: 40, bits: 'star', bc: '#ffffff', o: ['downarrow'], oc: '#d8c8ff' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm9tonbo', 54, 50 + sin(t / 60) * 1.4, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), p = c.C, A = from(c, 62, 42), g = seg(t, 100, 420), z = seg(t, 470, c.hit), o = 1 - seg(t, c.hit + 200, c.hit + 480); for (let i = 0; i < 6; i++) { const v = (t / 500 + i / 6) % 1; if (g < 1) line(x, `M${A[0] + 90 - v * 80 + i * 4} ${-20 + v * 40}L${A[0] + 80 - v * 80 + i * 4} ${-10 + v * 42}`, '#fff4c0', 2, sin(v * PI) * 0.8); } glow(x, A[0], A[1], 26 * g, '#fff8d0', 0.8 * f); if (z > 0 && o > 0) ['#ff6a6a', '#ffb04a', '#ffe85a', '#6ad86a', '#5ab8ff', '#8a7aff', '#e08aff'].forEach((col, i) => { const s = (i - 3) * 5.4, ex = lerp(A[0], p.x + s, z), ey = lerp(A[1], p.y + Math.abs(s) * 0.2, z); line(x, `M${A[0]} ${A[1]}L${ex} ${ey}`, col, 5, 0.8 * o); }); if (z > 0 && o > 0) line(x, `M${A[0]} ${A[1]}L${lerp(A[0], p.x, z)} ${lerp(A[1], p.y, z)}`, '#ffffff', 2, 0.9 * o); P(x, 'm9prism', A[0], A[1], 30 * pop(t, 260), { a: f, r: sin(t / 200) * 0.2 }); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],

  // ───────────── 風切りのオオツバサ ─────────────
  m15w_beak: ['bigbeak', 'orange', { bg: 'm9iwa', h: 460, len: 1200, r: 42, bits: 'rock', bc: '#d8a87c' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 120, c.hit)), v = seg(t, c.hit + 60, c.hit + 360), a = 1 - seg(t, c.hit + 200, c.hit + 360), px = lerp(p.x - 74, p.x - 22, u) - v * 46, py = lerp(p.y - 96, p.y - 26, u) - v * 50; P(x, 'm9kuchi', px, py, 108 * pop(t, 0), { a, r: 0.2 + u * 0.75 }); if (u > 0 && u < 1) speed(x, px, py, 0.6, 0.8, 5, 0.7); impact(x, t, c, imp(c)); },
  }],
  m15w_gust: ['wingstorm', 'wind', { bg: 'm9iwa', h: 640, len: 1460, r: 32, bits: 'feather', bc: '#ffd8b0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y; for (let i = 0; i < 30; i++) { const v = ((t - 80) / 520 + hash(i)) % 1, a = seg(t, 120, 380) * f, y = 24 + hash(i * 3) * 118; line(x, `M${v * 340 - 70} ${y}Q${v * 340 - 30} ${y - 8} ${v * 340 + 10} ${y + 2}Q${v * 340 + 24} ${y + 7} ${v * 340 + 14} ${y - 5}`, i % 3 ? '#ffffff' : '#c8f0ff', 2.2, a * sin(v * PI) * 0.9); } for (let i = 0; i < 9; i++) { const v = seg(t, 200 + i * 60, 900 + i * 60); if (v > 0 && v < 1) P(x, 'feather', lerp(-20, 280, v), H - 40 + sin(v * 8 + i) * 26 + (i % 3) * 18, 20, { a: sin(v * PI) * f, r: v * 6 + i, c: '#e89a70' }); } leaves(x, t, 180, 14, f); impact(x, t, c, imp(c)); },
  }],
  m15w_cry: ['rockcry', 'red', { bg: 'm9iwa', h: 560, len: 1380, r: 30, bits: 'rock', bc: '#c89070', o: ['downarrow'], oc: '#c8e0ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 44), sh = sin(t / 15) * 1.6 * (1 - seg(t, 800, 1000)); P(x, 'm9kuchi', A[0] - 6 + sh, A[1] + 4, 92 * pop(t, 60), { a: f, r: -0.24 }); for (let i = 0; i < 6; i++) { const v = seg(t, 180 + i * 100, 760 + i * 100); if (v > 0 && v < 1) ring(x, A[0], A[1], 16 + v * 150, i % 2 ? '#ffd8a0' : '#ffffff', (1 - v) * 0.9, { sy: 0.66 }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // 前ぶれ: 高く 舞い上がる → 地面に 大きな 影が のびて くる
  m15w_rise: ['skyrise', 'wind', { bg: 'm9iwa', h: 560, len: 1560 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = easeOut(seg(t, 480, 900)); fill(x, 'M-20 -20L280 -20L280 180L-20 180Z', '#0a2040', 0.28 * k * f); shadow(x, 128 + sin(t / 260) * 16, 124, 60 + k * 170, 0.7 * k * f); },
    f(x, t, c) { const f = fin(t, c), u = easeIn(seg(t, 120, 620)), y = lerp(66, -60, u), fl = 1 + sin(t / 55) * 0.18; if (u < 1) { P(x, 'm9yoku', 128, y, 120 * (1 - u * 0.4), { sx: fl, sy: 1 }); for (let i = 0; i < 7; i++) { const v = seg(t, 140 + i * 60, 560 + i * 60); if (v > 0 && v < 1) mist(x, 128 + (i - 3) * 24 * (1 + v), 118, 8 + v * 16, '#f4e4c8', (1 - v) * 0.8, i); } } P(x, 'bang', 128, 40, 38 * pop(t, 780), { a: f, c: '#ffd84a' }); for (let i = 0; i < 5; i++) { const v = (t / 900 + i / 5) % 1; if (t > 500) P(x, 'feather', 60 + i * 36 + sin(v * 7 + i) * 10, -10 + v * 130, 16, { a: sin(v * PI) * f, r: v * 5 + i, c: '#e89a70' }); } },
  }],
  // 急降下: 影が 小さく 濃く なって… どーん
  m15w_dive: ['skydive', 'red', { bg: 'm9iwa', h: 640, len: 1440, r: 50, bits: 'rock', bc: '#d8a87c', dust: '#f4e4c8' }, {
    u(x, t, c) { bg(x, t, c); const u = seg(t, 0, c.hit); shadow(x, c.C.x, c.C.y + 20, lerp(190, 74, u), lerp(0.3, 0.85, u) * (1 - seg(t, c.hit + 200, c.hit + 500))); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 260, c.hit)), v = seg(t, c.hit + 160, c.hit + 520), y = lerp(-90, p.y - 26, u) - easeIn(v) * 150; if (u > 0 && v < 1) { if (u < 1) for (let i = 0; i < 5; i++) line(x, `M${p.x + (i - 2) * 13} ${y - 60}L${p.x + (i - 2) * 13} ${y - 20}`, '#ffffff', 2.4, 0.7); P(x, 'm9yoku', p.x, y, 116, { sx: u < 1 ? 0.62 : 1, sy: u < 1 ? 1.16 : 0.92 }); } impact(x, t, c, imp(c)); stars(x, t, c.hit + 40, p.x, p.y - 20, 6, 34); },
  }],
  m15w_tired: ['outofbreath', 'gold', { bg: 'm9iwa', h: 480, len: 1160 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 5; i++) { const v = (t / 620 + i / 5) % 1; mist(x, 128 + (i % 2 ? 1 : -1) * (14 + v * 34), 56 - v * 16, 5 + v * 9, '#ffffff', sin(v * PI) * 0.8 * f, i); } for (const s of [-1, 1]) { const v = (t / 700 + (s > 0 ? 0.5 : 0)) % 1; P(x, 'sweat', 128 + s * 40, 30 + v * 26, 17, { a: sin(v * PI) * f }); } },
  }],
  // 声を 出す: 大きな 声の 波が 空へ のぼる
  m15w_shout: ['bigvoice', 'gold', { bg: 'm9iwa', h: 520, len: 1240, i: 'shield', ic: '#ffe08a', rise: 'star', rc: '#fff0b0' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 128, 128, 150 * seg(t, 80, 380), '#ffe8a0', 0.4 * f, { r: t / 2600, n: 14 }); },
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 6; i++) { const v = seg(t, 120 + i * 110, 720 + i * 110); if (v > 0 && v < 1) ring(x, 128, 124 - v * 96, 16 + v * 92, i % 2 ? '#ffd84a' : '#ffffff', (1 - v) * 0.95, { sy: 0.42 }); } P(x, 'm9goe', 128, 100, 56 * pop(t, 60) * (1 + sin(t / 30) * 0.05), { a: f, r: -PI / 2 }); for (const s of [-1, 1]) P(x, 'bang', 128 + s * 46, 60, 26 * pop(t, 240), { a: f, c: '#ffd84a', r: s * 0.24 }); shadow(x, 128 + sin(t / 34) * 5, 18, 92, 0.55 * f); },
  }],

  // ───────────── 草山のドスン ─────────────
  m15d_tail: ['grasstail', 'green', { bg: 'm9maru', h: 500, len: 1220, r: 42, bits: 'leaf', bc: '#8ad058', dust: '#e8e0a0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeInOut(seg(t, 160, c.hit + 60)), a = 1 - seg(t, c.hit + 220, c.hit + 400), b = lerp(-1.5, 0.5, u), R = 70; if (t > 100) { ribbon(x, Array.from({ length: 10 }, (_, i) => { const q = Math.max(-1.5, b - i * 0.11); return [p.x - 60 + cos(q) * R, p.y - 6 + sin(q) * R * 0.8]; }), 26, ['#5aa83c', '#b8e07a', '#f4ffc8'], 0.5 * a); P(x, 'm9shippo', p.x - 60 + cos(b) * R * 0.8, p.y - 6 + sin(b) * R * 0.64, 116 * pop(t, 60), { a, r: b }); } leaves(x, t, 240, 10, a, 60, 140); impact(x, t, c, imp(c)); },
  }],
  m15d_stomp: ['bigstomp', 'orange', { bg: 'm9maru', h: 540, len: 1420, r: 32, bits: 'rock', bc: '#c8b070', dust: '#f0e4b0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y; for (const [k, px] of [[0, 78], [1, 178]]) { const s0 = 120 + k * 270, u = easeIn(seg(t, s0, s0 + 240)), v = seg(t, s0 + 240, s0 + 700); const fy = lerp(-60, H - 14, u) + sin(Math.min(1, v * 5) * PI) * 3, fa = u > 0 ? 1 - seg(t, 980, 1180) : 0; fill(x, `M${px - 27} -30L${px + 27} -30L${px + 28} ${fy - 50}L${px - 28} ${fy - 50}Z`, '#2e2018', fa); fill(x, `M${px - 24} -30L${px + 24} -30L${px + 25} ${fy - 48}L${px - 25} ${fy - 48}Z`, '#c8a888', fa); fill(x, `M${px - 21} -30L${px - 11} -30L${px - 11} ${fy - 48}L${px - 22} ${fy - 48}Z`, '#f4e0c4', fa * 0.8); P(x, 'm9ashi', px, fy, 104, { a: fa }); if (v > 0 && v < 1) { for (let i = 0; i < 3; i++) ring(x, px, H + 14, 20 + v * (70 + i * 30), '#fff0b0', (1 - v) * 0.8, { sy: 0.24 }); for (let i = 0; i < 6; i++) P(x, 'rock', px + (i - 2.5) * 24 * (0.4 + v), H + 10 - sin(v * PI) * (26 + hash(i) * 20), 9, { a: 1 - v, r: v * 5 + i }); } } void f; impact(x, t, c, imp(c)); },
  }],
  m15d_sneeze: ['seedsneeze', 'green', { bg: 'm9maru', h: 640, len: 1480, r: 30, bits: 'leaf', bc: '#a8e068' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 40), H = c.C.y; for (let i = 0; i < 44; i++) { const s0 = 300 + hash(i * 3) * 320, u = seg(t, s0, s0 + 620), tx = hash(i * 7) * 290 - 16; if (u > 0 && u < 1) { const px = lerp(A[0], tx, easeOut(u)), py = lerp(A[1], H + (hash(i * 5) - 0.5) * 44, u) - sin(u * PI) * 20; P(x, i % 3 === 0 ? 'm9kinomi' : i % 3 === 1 ? 'leaf' : 'm9watage', px, py, 11 + hash(i * 11) * 6, { a: Math.min(1, (1 - u) * 4) * f, r: u * 7 + i, ...(i % 3 === 1 ? { c: '#7ac84a' } : {}) }); } } for (let i = 0; i < 7; i++) { const v = seg(t, 290 + i * 26, 860 + i * 26); if (v > 0 && v < 1) mist(x, lerp(A[0], 128 + (i - 3) * 40, v), lerp(A[1], H, v), 10 + v * 26, '#f8ffd8', sin(v * PI) * 0.5, i); } impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: ころんと 丸まる（「かたい」たて）
  m15d_ball: ['curlup', 'green', { bg: 'm9maru', h: 520, len: 1400 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), k = Math.max(0, back(seg(t, 160, 420))), j = Math.abs(sin(seg(t, 420, 900) * PI * 2)) * 10 * (1 - seg(t, 420, 900)); fill(x, `E128 112 ${50 * k} ${7 * k}`, '#2a3010', 0.4 * f); P(x, 'm9kusadama', 128, 72 - j, 116 * Math.max(0.05, k), { a: f, r: seg(t, 160, 520) * TAU }); if (t > 620) for (const s of [-1, 1]) P(x, 'shield', 128 + s * 66, 56, 28 * pop(t, 620), { a: f, c: '#c8d8f0' }); leaves(x, t, 260, 12, f); },
  }],
  // ぐらり…ぐらり…（左右の 矢じるし・横へ 飛べ）
  m15d_rock: ['rockball', 'orange', { bg: 'm9maru', h: 520, len: 1500 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), w = sin(t / 190), px = 128 + w * 26; fill(x, `E${px} 112 48 7`, '#2a3010', 0.4 * f); P(x, 'm9kusadama', px, 70, 116 * pop(t, 0), { a: f, r: w * 0.62 }); for (const s of [-1, 1]) { const v = (t / 520) % 1; P(x, 'downarrow', 128 + s * (78 + v * 22), 92, 26, { a: f * sin(v * PI), r: -s * PI / 2, c: '#ffd84a' }); mist(x, px + s * 36, 112, 8 + Math.abs(w) * 6, '#f0e4b0', 0.5 * f * Math.abs(w), s + 2); } P(x, 'bang', 128, 18, 30 * pop(t, 260), { a: f, c: '#ff8a3a' }); },
  }],
  // ごろごろ… 奥から 手前へ 転がって くる
  m15d_roll: ['bigroll', 'green', { bg: 'm9maru', h: 680, len: 1500, r: 40, bits: 'leaf', bc: '#8ad058', dust: '#f0e4b0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const H = c.C.y, u = easeIn(seg(t, 80, c.hit)), v = seg(t, c.hit, c.hit + 380), y = lerp(56, H - 14, u) + v * 96, s = lerp(60, 156, u) + v * 40; for (let i = 0; i < 9; i++) { const q = u - i * 0.05; if (q > 0 && v < 1) mist(x, 128 + sin(i * 2.3) * s * 0.42, lerp(76, H + 26, q), 6 + q * 18, '#e8dca0', 0.55 * (1 - i / 10) * (1 - v), i); } if (v < 1) { fill(x, `E128 ${y + s * 0.42} ${s * 0.44} ${s * 0.07}`, '#2a3010', 0.4); P(x, 'm9kusadama', 128 + sin(t / 60) * 3, y, s, { r: t / 90 }); } for (let i = 0; i < 18; i++) { const z = seg(t, c.hit - 200 + i * 20, c.hit + 420 + i * 20), a = hash(i) * TAU; if (z > 0 && z < 1) P(x, 'leaf', 128 + cos(a) * 110 * z + (hash(i * 3) - 0.5) * 80, H - 10 + sin(a) * 40 * z - sin(z * PI) * 40, 13, { a: 1 - z, r: z * 7 + i, c: i % 2 ? '#8ad058' : '#d8e07a' }); } impact(x, t, c, imp(c)); },
  }],
  m15d_dizzy: ['sodizzy', 'gold', { bg: 'm9maru', h: 480, len: 1180 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t / 330; P(x, i % 2 ? 'dove' : 'bigstar', 128 + cos(a) * 46, 30 + sin(a) * 11, i % 2 ? 20 : 17, { a: f, c: i % 2 ? undefined : '#ffe04a', r: i % 2 ? 0 : t / 260 }); } P(x, 'spiral', 128, 34, 26 * pop(t, 60), { a: f * 0.9, c: '#ffffff', r: t / 300 }); },
  }],
};

// 技 → [主役の しゅぞく, 主役の 部分]
export const M9_STAR = {
  m15_os_peck: ['c15b_ostrich', '全身（つつく）'], m15_os_dust: ['c15b_ostrich', '全身（走り回る）'], m15_lz_tongue: ['c15b_lizard', '長いベロ'], m15_lz_boo: ['c15b_lizard', '全身（飛び出す）'],
  m15_fl_storm: ['c15b_flower', '全身（くしゃみ）と、花びら'], m15_fl_nap: ['c15b_flower', '全身と、花畑'], m15_ml_upper: ['c15b_mole', '全身（真下から）'], m15_ml_spit: ['c15b_mole', 'ほっぺと、木の実'],
  m15_wt_trip: ['c15b_seed', '綿毛'], m15_wt_soft: ['c15b_seed', '全身と、綿毛'], m15_tn_cut: ['c15b_kite', '全身（すれちがう）'], m15_tn_prism: ['c15b_kite', '透き通った羽'],
  m15w_beak: ['c15b_wing', '頭と、くちばし'], m15w_gust: ['c15b_wing', '翼の風'], m15w_cry: ['c15b_wing', '頭（さけぶ）'], m15w_rise: ['c15b_wing', '全身と、影'], m15w_dive: ['c15b_wing', '全身（急降下）'], m15w_tired: ['c15b_wing', '息'], m15w_shout: ['c15b_wing', '声の波と、影'],
  m15d_tail: ['c15b_dosun', 'しっぽ'], m15d_stomp: ['c15b_dosun', '足'], m15d_sneeze: ['c15b_dosun', '背中のたね'], m15d_ball: ['c15b_dosun', '草の玉'], m15d_rock: ['c15b_dosun', '草の玉（ゆれる）'], m15d_roll: ['c15b_dosun', '草の玉（転がる）'], m15d_dizzy: ['c15b_dosun', '回る星と、鳥'],
};
const HEAVY = { m15_ml_upper: 'drop', m15_os_dust: 'drive', m15w_dive: 'drop', m15d_stomp: 'drop', m15d_roll: 'drive', m15d_tail: 'drive' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M9)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M9_STAR[id][0]) });
export const m9Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m9Ids = () => [...DEF.keys()];
