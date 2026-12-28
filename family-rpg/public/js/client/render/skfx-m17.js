// 第6部 第1章 第2幕「びんの山」: 魔物の 自分だけの 技（m18_）・綱切り（m18t_）・声集め（m18k_）の えんしゅつ ※ ネタバレ注意
// （絵だけ。しくみは skfx-m16.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない・ちかちか させない
// ・ボスの 技では 体を もう 1つ かかない（刃・綱・荷・びん・声の 輪だけ）
import {
  PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, line, glow, ring, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m17-props.js';
import { withStar } from './skfx-m1.js';
import { fin, imp, heal, pop, from, BR, Q, targets, footY, dim, gust, idle0, bits, waves } from './skfx-m15-kit.js';

const SF = 'm17sendan', BY = 'm17binyama';
const slash = (x, t, a0, x0, y0, x1, y1, col = '#e8f4fc', w = 4) => { const u = easeOut(seg(t, a0, a0 + 150)), v = seg(t, a0 + 170, a0 + 420); if (u > 0 && v < 1) { const d = `M${x0} ${y0}L${lerp(x0, x1, u)} ${lerp(y0, y1, u)}`; line(x, d, '#182438', w + 3, (1 - v) * 0.6); line(x, d, col, w * (1 - v * 0.6), 1 - v); } };
const rope = (x, x0, y0, x1, y1, a, w = 3) => { line(x, `M${x0} ${y0}L${x1} ${y1}`, '#4c3c28', w + 2.4, a * 0.8); line(x, `M${x0} ${y0}L${x1} ${y1}`, '#d0bc94', w, a); };
const foeBody = (x, t, c, prop) => { bg(x, t, c); idle0(x, t, c, prop); };
const allyBody = (x, t, c, prop, k = 0.16) => { bg(x, t, c); dim(x, t, c, k); if (!c.foe) BR(x, c, prop, 128, 50 + sin(t / 260) * 3, 80 * pop(t, 0), { t, a: fin(t, c) }); };
const plain = (k) => ({ u(x, t, c) { bg(x, t, c); dim(x, t, c, k); } });
// 体ごと 飛びかかる（行き先で 消える）
const lunge = (x, t, c, prop, a0, o = {}) => { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, a0, c.hit)), v = seg(t, c.hit + 420, c.hit + 660), px = lerp(A[0], p.x - 22, u), py = lerp(A[1], p.y - 10, u) - sin(u * PI) * (o.up ?? 20), q = { a: 1 - v, r: (o.r ?? 0.3) * u }; if (t > a0 && v < 1) (c.foe ? P(x, prop, px, py, 58, q) : Q(x, c, prop, px, py, 78, { t, ...q })); };
// 声の 輪（色と 形: 攻め とがった・いやし 丸い・守り 二重）
const voice = (x, cx, cy, r, k, a) => { const c = ['#f08070', '#7cd89c', '#7cb4f0'][k]; if (k === 0) { let d = ''; for (let i = 0; i <= 16; i++) { const b = i / 16 * PI * 2, R = r * (i % 2 ? 0.86 : 1.08); d += `${i ? 'L' : 'M'}${(cx + cos(b) * R).toFixed(1)} ${(cy + sin(b) * R * 0.5).toFixed(1)}`; } line(x, d, c, 2.6, a); } else { ring(x, cx, cy, r, c, a, { sy: 0.5 }); if (k === 2) ring(x, cx, cy, r * 0.82, c, a * 0.8, { sy: 0.5 }); } };
const VIAL = ['m17vialA', 'm17vialH', 'm17vialD'];

export const M17 = {
  // ───── つりかぎ ─────
  m18_kg_hook: ['hookscoop', 'white', { bg: SF, h: 700, len: 1460, r: 32, bits: 'm16ita', bc: '#7c5c44', dust: '#8c7c68' }, {
    u(x, t, c) { foeBody(x, t, c, 'm17kagi'); },
    f(x, t, c) { const p = c.C, u = easeOut(seg(t, 160, 560)), k = easeInOut(seg(t, c.hit - 60, c.hit + 220)), v = seg(t, c.hit + 460, c.hit + 660), px = p.x - 4, py = lerp(-60, p.y + 6, u) - k * 54, a = (1 - v) * Math.min(1, u * 3); if (a > 0) { rope(x, px, -40, px, py - 30, a); c.foe ? P(x, 'm17kagi', px, py, 60, { a, r: k * 0.25 }) : Q(x, c, 'm17kagi', px, py, 78, { t, a, r: k * 0.25 }); } impact(x, t, c, imp(c)); slash(x, t, c.hit, p.x - 26, p.y + 22, p.x + 16, p.y - 44); },
  }],
  m18_kg_swing: ['hookarc', 'cyan', { bg: SF, h: 720, len: 1520, r: 28, bits: 'm16ita', bc: '#7c5c44', dust: '#8c7c68' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.1); },
    f(x, t, c) { const Y = c.C.y, f = fin(t, c), b = lerp(-1.15, 1.15, easeInOut(seg(t, 240, 1000))), R = Y + 34, px = 128 + sin(b) * 128, py = -34 + cos(b) * R; rope(x, 128, -44, px, py - 26, f, 3.4); for (let i = 1; i < 5; i++) { const q = b - i * 0.1; if (t > 300 && t < 1000) line(x, `M${128 + sin(q) * 128} ${-34 + cos(q) * R - 8}L${128 + sin(q - 0.08) * 128} ${-34 + cos(q - 0.08) * R - 8}`, '#e4f0f4', 6 - i, 0.5 - i * 0.09); } c.foe ? P(x, 'm17kagi', px, py, 62, { a: f, r: -b * 0.7 }) : Q(x, c, 'm17kagi', px, py, 80, { t, a: f, r: -b * 0.7 }); impact(x, t, c, imp(c)); },
  }],
  // ───── からっぽの上着 ─────
  m18_uw_sleeve: ['sleevehug', 'purple', { bg: SF, h: 700, len: 1480, r: 30, bits: 'm16nuno', bc: '#54606c' }, {
    u(x, t, c) { foeBody(x, t, c, 'm17uwagi'); },
    f(x, t, c) { lunge(x, t, c, 'm17uwagi', 180, { r: 0.12, up: 10 }); const p = c.C, u = easeInOut(seg(t, c.hit - 160, c.hit + 60)), v = seg(t, c.hit + 420, c.hit + 660); for (const s of [-1, 1]) if (u > 0 && v < 1) { const d = `M${p.x + s * 58} ${p.y - 30}Q${p.x + s * lerp(70, 44, u)} ${p.y + 16} ${p.x + s * lerp(60, -10, u)} ${p.y + lerp(20, 4, u)}`; line(x, d, '#141a26', 15, (1 - v) * u); line(x, d, '#5c6874', 10.5, (1 - v) * u); line(x, d, '#8c9ca8', 2, (1 - v) * u * 0.7); } impact(x, t, c, imp(c)); },
  }],
  m18_uw_lining: ['warmlining', 'gold', { bg: SF, h: 700, len: 1560, i: 'heart', ic: '#ffd8b0', rise: 'heart', rc: '#ffd0a0' }, {
    u(x, t, c) { allyBody(x, t, c, 'm17uwagi', 0.22); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), u = easeOut(seg(t, 160, 760)); glow(x, 128, Y - 34, 96 * u, '#ffc080', 0.45 * f); for (const s of [-1, 1]) { const d = `M128 ${Y - 78}Q${128 + s * 96 * u} ${Y - 80} ${128 + s * 112 * u} ${Y + 6}`; line(x, d, '#20283a', 9, f * u * 0.8); line(x, d, '#7c8894', 5.6, f * u); line(x, d, '#ffc890', 1.6, f * u); } heal(x, t, c); },
  }],
  // ───── 板ばしり ─────
  m18_it_dash: ['plankdash', 'orange', { bg: SF, h: 600, len: 1460, r: 30, bits: 'm16ita', bc: '#7c5c44', dust: '#a89880' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 46, 64), k = seg(t, c.hit, c.hit + 200), u = easeInOut(seg(t, 180, c.hit)), px = k > 0 ? lerp(p.x + 58, p.x - 60, easeInOut(k)) : lerp(A[0], p.x + 58, u), py = (k > 0 ? p.y - 14 : lerp(A[1], p.y - 14, u)) - Math.abs(sin(t / 46)) * 6, s = k > 0 ? -1 : 1, v = seg(t, c.hit + 380, c.hit + 600); line(x, `M${p.x - 84} ${p.y + 12}L${p.x + 84} ${p.y + 8}`, '#30241f', 8, f * seg(t, 60, 200)); line(x, `M${p.x - 84} ${p.y + 12}L${p.x + 84} ${p.y + 8}`, '#a07c5c', 5, f * seg(t, 60, 200)); if (v < 1) (c.foe ? P(x, 'm17ita', px, py, 54, { a: 1 - v, sx: s }) : Q(x, c, 'm17ita', px, py, 72, { t, a: 1 - v, sx: s })); impact(x, t, c, imp(c)); bits(x, t, 'm16ita', c.hit, p.x, p.y + 6, 5, { r: 50, s: 20 }); },
  }],
  m18_it_bridge: ['plankbridge', 'gold', { bg: SF, h: 680, len: 1520, i: 'shield', ic: '#e8d0a0', rise: 'm16kaze', rc: '#e8d0a0' }, {
    u(x, t, c) { allyBody(x, t, c, 'm17ita'); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c) + 6; for (let i = 0; i < 7; i++) { const u = back(seg(t, 160 + i * 80, 400 + i * 80)); if (u > 0) P(x, 'm16ita', 20 + i * 36, Y - (1 - Math.min(1, u)) * 70, 44, { a: f * Math.min(1, u), r: (1 - Math.min(1, u)) * 0.9 }); } heal(x, t, c); },
  }],
  // ───── びん詰めの嵐 ─────
  m18_bn_uncork: ['bottlegale', 'cyan', { bg: BY, h: 740, len: 1540, r: 30, bits: 'm16kaze', bc: '#d4ecf0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.14); BR(x, c, 'm17bin', 128, 54 + sin(t / 70) * 2 * (1 - seg(t, 240, 300)), 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const A = from(c, 128, 40), v = seg(t, 240, 760); if (v > 0 && v < 1) P(x, 'm17sen', A[0] + v * 70, A[1] - sin(v * PI) * 46 + v * 20, 24, { a: 1 - v, r: v * 9 }); gust(x, t, c, A, 280, 18, ['#ffffff', '#b4d4e4', '#7ca4c0'], { gap: 20, r: 20 }); for (let i = 0; i < 4; i++) { const q = seg(t, 320 + i * 90, 1000 + i * 90); if (q > 0 && q < 1) P(x, 'm16kaze', lerp(A[0], targets(c)[i % targets(c).length], q), lerp(A[1], c.C.y - 8, q), 34 + q * 26, { a: sin(q * PI) * 0.9, r: q * 5 }); } impact(x, t, c, imp(c)); },
  }],
  m18_bn_bolt: ['bottlebolt', 'gold', { bg: BY, h: 720, len: 1480, r: 38, bits: 'star', bc: '#ffe070' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.24); BR(x, c, 'm17bin', c.foe ? 128 : 46, 58, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const A = from(c, 46, 50), p = c.C; glow(x, A[0], A[1], 34 * seg(t, 200, 600), '#ffe890', 0.6 * (1 - seg(t, c.hit, c.hit + 300))); const u = seg(t, c.hit - 90, c.hit), v = seg(t, c.hit + 140, c.hit + 480); if (u > 0 && v < 1) { let d = `M${A[0]} ${A[1]}`; for (let i = 1; i <= 7; i++) { const k = Math.min(u, i / 7); d += `L${lerp(A[0], p.x, k) + (i < 7 ? (hash(i * 5) - 0.5) * 26 : 0)} ${lerp(A[1], p.y - 4, k) + (i < 7 ? (hash(i * 9) - 0.5) * 16 : 0)}`; } line(x, d, '#6c4c10', 8, (1 - v) * 0.5); line(x, d, '#ffe070', 4.6, 1 - v); line(x, d, '#fffbe0', 1.8, 1 - v); } impact(x, t, c, imp(c)); },
  }],
  // ───── ガラスのやどかり ─────
  m18_yd_pinch: ['glasspinch', 'white', { bg: BY, h: 680, len: 1460, r: 34, bits: 'm17hen', bc: '#8cc8c4' }, {
    u(x, t, c) { foeBody(x, t, c, 'm17yado'); },
    f(x, t, c) { lunge(x, t, c, 'm17yado', 180, { r: 0, up: 8 }); const p = c.C, u = easeIn(seg(t, c.hit - 180, c.hit)), v = seg(t, c.hit + 220, c.hit + 460); if (u > 0 && v < 1) for (const s of [-1, 1]) { const d = `M${p.x - 40} ${p.y + s * 4}Q${p.x - 6} ${p.y + s * lerp(44, 16, u)} ${p.x + 30} ${p.y + s * lerp(30, 3, u)}`; line(x, d, '#3c1c18', 12, 1 - v); line(x, d, '#d87c58', 8, 1 - v); line(x, d, '#ffd8c0', 1.8, 1 - v); } impact(x, t, c, imp(c)); bits(x, t, 'm17hen', c.hit, p.x, p.y, 6, { r: 52, s: 16 }); },
  }],
  m18_yd_glint: ['glassinn', 'cyan', { bg: BY, h: 700, len: 1540, i: 'shield', ic: '#b0ece0', rise: 'm17hen', rc: '#b0ece0' }, {
    u(x, t, c) { allyBody(x, t, c, 'm17yado', 0.2); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), u = easeOut(seg(t, 180, 800)); [['#8ce0d0', -1], ['#8cb4e8', 0], ['#e0d088', 1]].forEach(([k, i]) => { const px = 128 + i * 66; line(x, `M128 ${Y - 96}L${lerp(128, px - 24, u)} ${lerp(Y - 96, Y + 8, u)}L${lerp(128, px + 24, u)} ${lerp(Y - 96, Y + 8, u)}Z`, k, 2.4, f * 0.7 * u); glow(x, px, Y - 4, 40 * u, k, 0.5 * f); }); heal(x, t, c); },
  }],
  // ───── 宛名なし ─────
  m18_tg_paper: ['letterstorm', 'white', { bg: BY, h: 760, len: 1580, r: 28, bits: 'm16tegami', bc: '#ece4cc' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.18); BR(x, c, 'm17tegami', 128, 52, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const A = from(c, 128, 50), xs = targets(c), Y = c.C.y; for (let i = 0; i < 20; i++) { const v = seg(t, 200 + i * 26, 860 + i * 26), px = xs[i % xs.length] + (hash(i * 3) - 0.5) * 60; if (v > 0 && v < 1) P(x, 'm16tegami', lerp(A[0], px, v) + sin(v * 7 + i) * 16, lerp(A[1], Y, v * v) - sin(v * PI) * 26, 20, { a: sin(v * PI), r: v * 7 + i }); } impact(x, t, c, imp(c)); },
  }],
  m18_tg_stamp: ['postmark', 'gold', { bg: BY, h: 700, len: 1540, i: 'sword', ic: '#ffd0c0', rise: 'staff', rc: '#e8d0c0' }, {
    u(x, t, c) { allyBody(x, t, c, 'm17tegami'); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); [44, 100, 156, 212].forEach((px, i) => { const a0 = 200 + i * 130, u = easeIn(seg(t, a0, a0 + 160)), y = Y - 34; if (u <= 0) return; const r = lerp(30, 13, u), a = f * u; line(x, `E${px} ${y} ${r} ${r}`, '#a84030', 2.6, a); line(x, `E${px} ${y} ${r * 0.62} ${r * 0.62}`, '#a84030', 1.4, a); for (const k of [-3, 0, 3]) line(x, `M${px + 4} ${y + k}Q${px + 15} ${y + k - 3} ${px + 26} ${y + k}`, '#a84030', 1.2, a * 0.8); }); heal(x, t, c); },
  }],

  // ═════════════ 綱切り ═════════════
  m18t_snip: ['bladesweep', 'white', { bg: SF, h: 580, len: 1400, r: 34, bits: 'm16ita', bc: '#7c5c44' }, {
    ...plain(0.12),
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeInOut(seg(t, 180, c.hit + 120)), b = lerp(-1.9, 1.5, u), v = seg(t, c.hit + 260, c.hit + 560); P(x, 'm17ha', p.x + sin(b) * 44, p.y - 26 - cos(b) * 18, 104, { a: f * (1 - v) * seg(t, 60, 200), r: b + 0.4 }); impact(x, t, c, imp(c)); slash(x, t, c.hit - 40, p.x - 56, p.y - 18, p.x + 56, p.y - 2, '#f0f6fc', 5); },
  }],
  m18t_sweep: ['hangingcrash', 'orange', { bg: SF, h: 720, len: 1500, r: 28, bits: 'm16ita', bc: '#7c5c44', dust: '#8c7c68' }, {
    ...plain(0.14),
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, u = seg(t, 160, c.hit), k = sin(u * PI * 3) * 14 * (1 - seg(t, c.hit, c.hit + 300)); for (const [i, px] of [40, 104, 156, 218].entries()) { const y = -6 + i % 2 * 14, dx = k * (i % 2 ? 1 : -1); rope(x, px, -44, px + dx, y + 8, f); P(x, 'm16ita', px + dx, y + 16, 62, { a: f, r: k * 0.012 }); } for (let i = 0; i < 11; i++) { const v = easeIn(seg(t, 380 + i * 34, 800 + i * 34)), px = 16 + hash(i * 3) * 226; if (v > 0 && v < 1) P(x, 'm16ita', px, lerp(-10, Y + 6, v), 30, { a: Math.min(1, (1 - v) * 6), r: v * 6 + i }); } impact(x, t, c, imp(c)); if (t > c.hit) waves(x, t, c.hit, 128, Y + 8, 3, '#e0ccac', { r: 170, sy: 0.24 }); },
  }],
  m18t_whir: ['bladewhir', 'cyan', { bg: SF, h: 740, len: 1520, r: 28, bits: 'm16kaze', bc: '#d4ecf0' }, {
    ...plain(0.16),
    f(x, t, c) { const [cx, cy] = from(c, 128, 46), f = fin(t, c), u = seg(t, 80, 300); for (const s of [0, PI]) P(x, 'm17ha', cx + cos(t / 150 + s) * 24, cy + sin(t / 150 + s) * 24, 74 * Math.max(0.01, u), { a: f * u, r: t / 150 + s + PI / 2 }); ring(x, cx, cy, 48 * u, '#dceef4', 0.45 * f); gust(x, t, c, [cx, cy], 300, 20, ['#ffffff', '#cfe4ec', '#9cbccc'], { gap: 18, r: 20 }); impact(x, t, c, imp(c)); },
  }],
  m18t_blade: ['bladeraise', 'gold', { bg: SF, h: 760, len: 1480 }, {
    ...plain(0.2),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 62), u = easeOut(seg(t, 160, 900)); for (const s of [-1, 1]) { P(x, 'm17ha', cx + s * lerp(4, 40, u), cy - 20 - u * 14, 108, { a: f * seg(t, 40, 220), r: s * lerp(0.05, 0.7, u), sx: s }); rope(x, cx + s * 96, -44, cx + s * 96, cy + 30 + sin(t / 60) * 1.4 * u, f * 0.9, 3 - u * 0.6); } if (t > 860) P(x, 'bang', cx, cy - 62, 30 * pop(t, 860), { a: f, c: '#ffd84a' }); },
  }],
  m18t_fall: ['cargodrop', 'orange', { bg: SF, h: 640, len: 1560 }, {
    ...plain(0.2),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 56), u = easeIn(seg(t, 160, 360)); for (const s of [-1, 1]) P(x, 'm17ha', cx + s * lerp(38, 4, u), cy - 26, 100, { a: f * (1 - seg(t, 620, 860)), r: s * lerp(0.7, 0.02, u), sx: s }); for (const [i, px] of [22, 76, 182, 236].entries()) { const cut = seg(t, 360, 700); rope(x, px, -44, px + sin(t / 90 + i) * 6 * cut, lerp(26, -20, cut), f); const v = easeIn(seg(t, 380 + i * 40, 760 + i * 40)); if (v < 1) P(x, ['m17taru', 'm16ikari', 'm17ishi', 'm17taru'][i], px, lerp(34, 170, v), 46, { a: f, r: v * (i % 2 ? 0.5 : -0.5) }); } if (t > 760) waves(x, t, 760, 128, 128, 3, '#e8d0a8', { r: 170, sy: 0.22 }); },
  }],
  m18t_dizzy: ['bladedizzy', 'gold', { bg: SF, h: 560, len: 1360 }, {
    ...plain(0.12),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58), k = sin(t / 190); P(x, 'm17hasami', cx + k * 7, cy, 104 * pop(t, 20), { a: f, r: k * 0.2 }); for (let i = 0; i < 4; i++) { const b = t / 420 + i * PI / 2; P(x, 'star', cx + cos(b) * 44, cy - 52 + sin(b) * 10, 20, { a: f, c: '#ffe07a' }); } if (t > 460) P(x, 'bang', cx + 62, cy - 26, 30 * pop(t, 460), { a: f, c: '#ffd84a' }); },
  }],
  m18t_pull: ['ropepull', 'cyan', { bg: SF, h: 620, len: 1380 }, {
    ...plain(0.12),
    f(x, t, c) { const f = fin(t, c), p = c.F || c.C, u = easeInOut(seg(t, 240, 900)), tug = sin(seg(t, 160, 420) * PI) * 10, y = 24 + tug; line(x, `E128 ${-4} 9 9`, '#30241f', 5, f); line(x, `E128 ${-4} 9 9`, '#a8b4bc', 2.6, f); rope(x, p.x, Math.min(p.y - 6, 116) + tug, 128, 2, f); rope(x, 128, 2, lerp(p.x, 128, u), y, f); P(x, 'm17taru', lerp(p.x, 128, u), y + 20 - sin(u * PI) * 10, 48, { a: f * seg(t, 60, 200), r: sin(t / 130) * 0.12 }); if (t > 900) ring(x, 128, y + 22, 22 + seg(t, 900, 1200) * 26, '#ffe0a0', 1 - seg(t, 900, 1200)); },
  }],

  // ═════════════ 声集め ═════════════
  m18k_ring: ['bottlewhistle', 'cyan', { bg: BY, h: 640, len: 1420, r: 32, bits: 'note', bc: '#bce0e8' }, {
    ...plain(0.16),
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 128, 34), u = easeIn(seg(t, 260, c.hit)); P(x, 'm17vial', A[0], A[1] + 4, 54 * pop(t, 20), { a: f, r: 0.4 }); for (let i = 0; i < 6; i++) { const v = Math.max(0, u - i * 0.09); if (v > 0 && t < c.hit + 200) ring(x, lerp(A[0], p.x, v), lerp(A[1], p.y - 6, v), 5 + v * 15, i % 2 ? '#ffffff' : '#a4d4e0', (1 - i / 7) * 0.9 * (1 - seg(t, c.hit, c.hit + 200)), { sy: 0.7 }); } impact(x, t, c, imp(c)); },
  }],
  m18k_shard: ['glasswave', 'cyan', { bg: BY, h: 740, len: 1520, r: 28, bits: 'm17hen', bc: '#8cc8c4' }, {
    ...plain(0.14),
    f(x, t, c) { const Y = c.C.y, f = fin(t, c), A = from(c, 128, 60); for (let k = 0; k < 3; k++) { const u = seg(t, 180 + k * 130, 900 + k * 130); if (u <= 0 || u >= 1) continue; const y = lerp(A[1], Y + 6, u); for (let i = 0; i < 9; i++) P(x, i % 3 ? 'm17hen' : 'm17vial', -6 + i * 33 + (k % 2) * 14, y + sin(i * 1.3 + t / 120) * 7, 22 + u * 12, { a: sin(u * PI) * f, r: i + t / 300 }); } impact(x, t, c, imp(c)); },
  }],
  m18k_call: ['uncork', 'gold', { bg: BY, h: 760, len: 1460 }, {
    ...plain(0.22),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 66), v = seg(t, 420, 900); P(x, 'm17vial', cx, cy, 92 * pop(t, 40), { a: f }); if (v < 1) P(x, 'm17sen', cx + v * 52, cy - 40 - sin(v * PI) * 34, 34, { a: f * (1 - v * v), r: v * 6 }); for (let i = 0; i < 9; i++) { const q = seg(t, 520 + i * 70, 1100 + i * 70), s = i % 2 ? 1 : -1; if (q > 0 && q < 1) P(x, 'note', lerp(cx + s * (70 + hash(i) * 50), cx, q), lerp(cy + 20 - hash(i * 3) * 80, cy - 34, q), 20 * (1 - q * 0.5), { a: sin(q * PI) * f, c: '#d8ecf4' }); } if (t > 900) P(x, 'bang', cx + 54, cy - 30, 30 * pop(t, 900), { a: f, c: '#ffd84a' }); },
  }],
  m18k_sing: ['layeredvoice', 'purple', { bg: BY, h: 760, len: 1580, r: 28, bits: 'note', bc: '#d8dcf0' }, {
    ...plain(0.26),
    f(x, t, c) { const [cx, cy] = from(c, 128, 40), Y = c.C.y; for (let i = 0; i < 9; i++) { const v = seg(t, 160 + i * 84, 960 + i * 84); if (v > 0 && v < 1) voice(x, cx + (hash(i * 5) - 0.5) * 26, lerp(cy, Y, v), 12 + v * 128, i % 3, sin(v * PI) * 0.75); } impact(x, t, c, imp(c)); },
  }],
  m18k_open: ['vialsopen', 'orange', { bg: BY, h: 720, len: 1560 }, {
    ...plain(0.2),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 56); for (const i of [-1, 0, 1]) { const px = cx + i * 48, y = cy + Math.abs(i) * 6, v = seg(t, 440 + i * 60, 900 + i * 60); P(x, 'm17vial', px, y, 62 * pop(t, 40 + (i + 1) * 80), { a: f }); if (v > 0 && v < 1) P(x, 'm17sen', px + v * 24 * (i || 0.5), y - 28 - sin(v * PI) * 30, 24, { a: 1 - v, r: v * 6 }); const q = seg(t, 560 + (i + 1) * 80, 1260 + (i + 1) * 80); if (q > 0 && q < 1) { ring(x, px, y - 26 + q * 80, 12 + q * 86, '#e8f0f4', sin(q * PI) * 0.8, { sy: 0.4 }); P(x, 'note', px + sin(q * 8) * 12, y - 30 - q * 30, 20, { a: sin(q * PI), c: '#f4ecd0' }); } } },
  }],
  m18k_crack: ['chordlisten', 'gold', { bg: BY, h: 560, len: 1400 }, {
    ...plain(0.18),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58), u = pop(t, 60); glow(x, cx, cy, 62 * u, '#ffe8b0', 0.45 * f); P(x, 'm17wa', cx, cy, 96 * u, { a: f, r: sin(t / 500) * 0.12 }); for (let i = 0; i < 3; i++) P(x, VIAL[i], cx + (i - 1) * 60, cy + 34 + Math.abs(i - 1) * -4 + sin(t / 260 + i * 2) * 3, 38 * pop(t, 160 + i * 90), { a: f }); if (t > 560) P(x, 'bang', cx + 66, cy - 36, 30 * pop(t, 560), { a: f, c: '#ffd84a' }); },
  }],
};

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
const TS = 'c18b_tsuna', KO = 'c18b_koe';
export const M17_STAR = {
  m18_kg_hook: ['c18b_kagi', '全身（下りて来る）と綱'], m18_kg_swing: ['c18b_kagi', '全身（振れる）と綱'], m18_uw_sleeve: ['c18b_uwagi', '全身と長いそで'], m18_uw_lining: ['c18b_uwagi', '全身と裏地の明かり'],
  m18_it_dash: ['c18b_ita', '全身（行きと帰り）と板'], m18_it_bridge: ['c18b_ita', '全身と渡し板'], m18_bn_uncork: ['c18b_bin', '全身と飛ぶ栓'], m18_bn_bolt: ['c18b_bin', '全身と稲光'],
  m18_yd_pinch: ['c18b_yado', '全身とはさみ'], m18_yd_glint: ['c18b_yado', '全身と色の影'], m18_tg_paper: ['c18b_tegami', '全身と飛ぶ手紙'], m18_tg_stamp: ['c18b_tegami', '全身と消印'],
  m18t_snip: [TS, '片方の刃'], m18t_sweep: [TS, '揺れる綱と板'], m18t_whir: [TS, '回る刃'], m18t_blade: [TS, '開く刃'], m18t_fall: [TS, '閉じる刃と落ちる荷'], m18t_dizzy: [TS, 'ふらつく刃'], m18t_pull: [TS, '綱と荷'],
  m18k_ring: [KO, '鳴るびん'], m18k_shard: [KO, 'ガラスの波'], m18k_call: [KO, '栓の抜けたびん'], m18k_sing: [KO, '重なる声の輪'], m18k_open: [KO, '三本のびん'], m18k_crack: [KO, '三色の輪とびん'],
};
const HEAVY = { m18_kg_hook: 'smash', m18_it_dash: 'smash', m18_yd_pinch: 'smash', m18t_snip: 'smash', m18t_sweep: 'smash', m18t_fall: 'smash', m18k_shard: 'smash' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M17)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M17_STAR[id][0]) });
export const m17Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m17Ids = () => [...DEF.keys()];
