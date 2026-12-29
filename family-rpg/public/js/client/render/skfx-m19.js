// 第6部 第1章 第4幕「からの巣」: 魔物の 自分だけの 技（m19_）・借り巣（m19k_）・息づまり（m19i_）・大息づまり（m19o_）の えんしゅつ ※ ネタバレ注意
// （絵だけ。しくみは skfx-m18.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない・ちかちか させない（羽と 葉は ゆっくり 落ちる）
// ・ボスの 技では 体を もう 1つ かかない（くちばし・枝・羽・こぶ・息・根だけ）
import {
  PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, line, glow, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m19-props.js';
import { withStar } from './skfx-m1.js';
import { fin, imp, heal, pop, from, BR, Q, targets, footY, dim, gust, idle0, bits } from './skfx-m15-kit.js';

const MO = 'm19mori', MI = 'm19miki';
const slash = (x, t, a0, x0, y0, x1, y1, col = '#e8f4dc', w = 4) => { const u = easeOut(seg(t, a0, a0 + 150)), v = seg(t, a0 + 170, a0 + 420); if (u > 0 && v < 1) { const d = `M${x0} ${y0}L${lerp(x0, x1, u)} ${lerp(y0, y1, u)}`; line(x, d, '#182018', w + 3, (1 - v) * 0.5); line(x, d, col, w, 1 - v); line(x, d, '#ffffff', w * 0.3, 1 - v); } };
const foeBody = (x, t, c, prop) => { bg(x, t, c); idle0(x, t, c, prop); };
const allyBody = (x, t, c, prop, k = 0.14) => { bg(x, t, c); dim(x, t, c, k); if (!c.foe) BR(x, c, prop, 128, 50 + sin(t / 260) * 3, 80 * pop(t, 0), { t, a: fin(t, c) }); };
const topBody = (x, t, c, prop, k = 0.2, o = {}) => { bg(x, t, c); dim(x, t, c, k); BR(x, c, prop, 128, 50, 80 * pop(t, 0), { t, a: fin(t, c), ...o }); };
const body = (x, t, c, prop, px, py, s, o) => (c.foe ? P(x, prop, px, py, s * 0.78, o) : Q(x, c, prop, px, py, s, { t, ...o }));
const plain = (k) => ({ u(x, t, c) { bg(x, t, c); dim(x, t, c, k); } });
const lunge = (x, t, c, prop, a0, o = {}) => { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, a0, c.hit)), v = seg(t, c.hit + 420, c.hit + 660), px = lerp(A[0], p.x - 22, u), py = lerp(A[1], p.y - 10, u) - sin(u * PI) * (o.up ?? 20); if (v < 1) body(x, t, c, prop, px, py, 74, { a: 1 - v, r: (o.r ?? 0) * u }); };
// 上から ひらひら 落ちる 物
const fall = (x, t, c, prop, a0, n, y1, s = 20, len = 900) => { for (let i = 0; i < n; i++) { const u = seg(t, a0 + (i % 9) * 60, a0 + len + (i % 9) * 60); if (u <= 0 || u >= 1) continue; P(x, prop, hash(i * 3) * 268 - 6 + sin(u * 6 + i) * 12, lerp(-24, y1, u), s * (0.7 + hash(i * 7) * 0.6), { r: sin(u * 5 + i) * 1.1 + i, a: Math.min(1, u * 6, (1 - u) * 5) }); } };
// 息の うず（中心へ〈k < 0〉・外へ）
const breath = (x, t, a0, a1, cx, cy, R, n, k, a = 1) => { for (let i = 0; i < n; i++) { const u = seg(t, a0 + hash(i) * 260, a1 + hash(i) * 200); if (u <= 0 || u >= 1) continue; const b = hash(i * 3) * PI * 2 + u * 1.6, r = R * (k < 0 ? 1 - u : u), q = r + (k < 0 ? 16 : -16) * Math.min(1, u * 4); line(x, `M${cx + cos(b) * r} ${cy + sin(b) * r * 0.62}L${cx + cos(b + 0.14) * q} ${cy + sin(b + 0.14) * q * 0.62}`, i % 3 ? '#e4f4f8' : '#94b8c8', 2.2, sin(u * PI) * 0.9 * a); } };

export const M19 = {
  // ───── 空き巣グモ ─────
  m19_ak_drop: ['silentdrop', 'purple', { bg: MO, h: 640, len: 1460, r: 34, bits: 'star', bc: '#dcd4f0' }, {
    u(x, t, c) { foeBody(x, t, c, 'm19kumo'); },
    f(x, t, c) { const p = c.C, u = easeInOut(seg(t, 160, c.hit)), v = seg(t, c.hit + 420, c.hit + 680), y = lerp(-46, p.y - 26, u) - 30 * easeIn(v); if (u > 0 && v < 1) { line(x, `M${p.x} -50L${p.x} ${y - 14}`, '#5c5474', 2.6, 0.6 * (1 - v)); line(x, `M${p.x} -50L${p.x} ${y - 14}`, '#f4f0fc', 1.1, 1 - v); body(x, t, c, 'm19kumo', p.x, y, 78, { a: 1 - v }); } impact(x, t, c, imp(c)); },
  }],
  m19_ak_web: ['emptyweb', 'purple', { bg: MO, h: 760, len: 1560, r: 26, bits: 'star', bc: '#f0ecf8' }, {
    u(x, t, c) { topBody(x, t, c, 'm19kumo', 0.2); },
    f(x, t, c) { const Y = c.C.y - 6, f = fin(t, c), u = easeOut(seg(t, 160, c.hit)); for (let i = 0; i < 9; i++) { const b = PI * (i / 8), ex = 128 + cos(b) * 142 * u, ey = Y - 46 + sin(b) * 66 * u; line(x, `M128 ${Y - 46}L${ex} ${ey}`, '#4c4464', 2.6, f * 0.5); line(x, `M128 ${Y - 46}L${ex} ${ey}`, '#f4f0fc', 1.2, f); } for (let k = 1; k < 5; k++) { if (u < k / 5) continue; let d = ''; for (let i = 0; i < 9; i++) { const b = PI * (i / 8), q = k / 4.6; d += `${i ? 'L' : 'M'}${128 + cos(b) * 142 * q} ${Y - 46 + sin(b) * 66 * q}`; } line(x, d, '#f4f0fc', 1.1, f * 0.9); } impact(x, t, c, imp(c)); },
  }],
  // ───── 枝ひろい ─────
  m19_eh_swing: ['foundbranch', 'orange', { bg: MO, h: 640, len: 1440, r: 36, bits: 'm19ha', bc: '#c8dca0', dust: '#a49878' }, {
    u(x, t, c) { foeBody(x, t, c, 'm19eda'); },
    f(x, t, c) { lunge(x, t, c, 'm19eda', 140, { up: 14 }); const p = c.C, u = easeIn(seg(t, c.hit - 240, c.hit + 30)), v = seg(t, c.hit + 300, c.hit + 600); if (u > 0 && v < 1) P(x, 'm19koeda', p.x + lerp(-46, 4, u), p.y - 40 + u * 14, 74, { a: 1 - v, r: lerp(-1.5, 1.2, u) }); impact(x, t, c, imp(c)); },
  }],
  m19_eh_pile: ['twigpile', 'gold', { bg: MO, h: 720, len: 1540, i: 'shield', ic: '#e8d4a4', rise: 'm19ha', rc: '#d8ecb4' }, {
    u(x, t, c) { allyBody(x, t, c, 'm19eda'); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 22; i++) { const u = easeOut(seg(t, 120 + i * 34, 420 + i * 34)), row = Math.floor(i / 8); if (u > 0) P(x, 'm19koeda', 14 + (i % 8) * 32 + row * 9, lerp(-20, Y + 4 - row * 13, u), 40, { a: f, r: PI / 2 + (hash(i) - 0.5) * 0.9 }); } heal(x, t, c); },
  }],
  // ───── 羽ぬけ ─────
  m19_hn_heap: ['featherheap', 'white', { bg: MO, h: 780, len: 1580, r: 26, bits: 'm19bane', bc: '#ece8f4' }, {
    u(x, t, c) { topBody(x, t, c, 'm19hane', 0.18); },
    f(x, t, c) { const Y = c.C.y, f = fin(t, c), k = easeOut(seg(t, 380, c.hit + 200)); fall(x, t, c, 'm19bane', 100, 26, Y, 24); for (let i = 0; i < 26; i++) { const px = hash(i * 5) * 264 - 4; if (k > hash(i)) P(x, 'm19bane', px, Y + 12 - hash(i * 9) * 16 * k, 24, { a: f * 0.9, r: PI / 2 + (hash(i * 2) - 0.5) * 1.6 }); } impact(x, t, c, imp(c)); },
  }],
  m19_hn_wish: ['waitwind', 'cyan', { bg: MO, h: 720, len: 1540, i: 'staff', ic: '#e4f0f4', rise: 'm19bane', rc: '#f4f0fc' }, {
    u(x, t, c) { allyBody(x, t, c, 'm19hane'); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); [44, 100, 156, 212].forEach((px, i) => { const u = easeInOut(seg(t, 160 + i * 90, 760 + i * 90)); if (u > 0) for (const s of [-1, 1]) P(x, 'm19bane', px + s * 15 * u, Y - 26 - u * 20 + sin(t / 210 + i) * 3, 36 * u, { a: f, r: s * (0.5 + u * 0.7), sx: s }); }); heal(x, t, c); },
  }],
  // ───── 殻かぶり ─────
  m19_kk_bump: ['shellbump', 'gold', { bg: MO, h: 660, len: 1460, r: 38, bits: 'star', bc: '#f4e8c4', dust: '#a49878' }, {
    u(x, t, c) { foeBody(x, t, c, 'm19kara'); },
    f(x, t, c) { lunge(x, t, c, 'm19kara', 140, { up: 6, r: 0.5 }); const p = c.C, k = seg(t, c.hit, c.hit + 340); if (k > 0 && k < 1) for (const s of [-1, 1]) line(x, `M${p.x + s * 20} ${p.y - 30}L${p.x + s * (34 + k * 26)} ${p.y - 44 - k * 14}`, '#fff4d0', 3, 1 - k); impact(x, t, c, imp(c)); },
  }],
  m19_kk_hide: ['shellhide', 'gold', { bg: MO, h: 720, len: 1560, i: 'heart', ic: '#f8ecc8', rise: 'heart', rc: '#fff0d8' }, {
    u(x, t, c) { allyBody(x, t, c, 'm19kara'); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); [44, 100, 156, 212].forEach((px, i) => { const u = back(seg(t, 160 + i * 100, 520 + i * 100)); if (u <= 0) return; const r = 27 * u; line(x, `M${px - r} ${Y + 6}Q${px - r} ${Y - 58 * u} ${px} ${Y - 60 * u}Q${px + r} ${Y - 58 * u} ${px + r} ${Y + 6}`, '#8c7454', 5, f * 0.6); line(x, `M${px - r} ${Y + 6}Q${px - r} ${Y - 58 * u} ${px} ${Y - 60 * u}Q${px + r} ${Y - 58 * u} ${px + r} ${Y + 6}`, '#fff4d8', 2.4, f); }); heal(x, t, c); },
  }],
  // ───── 年輪うず ─────
  m19_nr_year: ['oneyear', 'gold', { bg: MI, h: 700, len: 1480, r: 32, bits: 'star', bc: '#ffe8b4' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 58), u = easeInOut(seg(t, 180, c.hit)), v = seg(t, c.hit + 380, c.hit + 660), f = fin(t, c); body(x, t, c, 'm19nenrin', A[0], A[1], 78, { a: f, r: seg(t, 60, c.hit) * PI * 2 }); if (u > 0 && v < 1) { const px = lerp(A[0], p.x, u), py = lerp(A[1], p.y - 8, u); for (const [r, w, col] of [[24, 6, '#7c5434'], [24, 3.4, '#ffe4a8'], [15, 2.4, '#ffd080']]) line(x, `E${px} ${py} ${r * (1 + v)} ${r * 0.86 * (1 + v)}`, col, w, 1 - v); } impact(x, t, c, imp(c)); },
  }],
  m19_nr_hundred: ['hundredyears', 'orange', { bg: MI, h: 780, len: 1580, r: 26, bits: 'star', bc: '#ecc890' }, {
    u(x, t, c) { topBody(x, t, c, 'm19nenrin', 0.2, { r: seg(t, 0, 1100) * PI * 6 }); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 50), Y = c.C.y, f = fin(t, c); for (let i = 0; i < 9; i++) { const u = easeOut(seg(t, 140 + i * 62, 800 + i * 62)), v = seg(t, 900 + i * 30, 1300 + i * 30); if (u > 0 && v < 1) { line(x, `E${cx} ${lerp(cy, Y - 8, u)} ${18 + u * (38 + i * 13)} ${9 + u * (12 + i * 3.4)}`, '#5c3c24', 4, f * (1 - v) * 0.6); line(x, `E${cx} ${lerp(cy, Y - 8, u)} ${18 + u * (38 + i * 13)} ${9 + u * (12 + i * 3.4)}`, i % 2 ? '#ffdca0' : '#e0a868', 2, f * (1 - v)); } } gust(x, t, c, [cx, cy], 280, 10, ['#fff4dc', '#ecc890', '#b48858'], { gap: 28, r: 16 }); impact(x, t, c, imp(c)); },
  }],
  // ───── 葉ずれ ─────
  m19_hz_edge: ['leafedge', 'green', { bg: MI, h: 620, len: 1440, r: 28, bits: 'm19ha', bc: '#c8e8a4' }, {
    u(x, t, c) { foeBody(x, t, c, 'm19hazure'); },
    f(x, t, c) { const p = c.C, v = seg(t, c.hit + 420, c.hit + 660), k = seg(t, 160, c.hit - 80); if (k > 0 && v < 1) body(x, t, c, 'm19hazure', p.x + 40, p.y - 24, 72, { a: k * (1 - v) * 0.95, sx: -1 }); slash(x, t, c.hit - 60, p.x + 42, p.y - 38, p.x - 34, p.y + 8, '#d0f0b0'); slash(x, t, c.hit + 130, p.x + 38, p.y + 8, p.x - 36, p.y - 32, '#d0f0b0'); impact(x, t, c, imp(c)); },
  }],
  m19_hz_rustle: ['rustle', 'green', { bg: MI, h: 760, len: 1560, r: 26, bits: 'm19ha', bc: '#a8c488' }, {
    u(x, t, c) { topBody(x, t, c, 'm19hazure', 0.32); },
    f(x, t, c) { const Y = c.C.y, f = fin(t, c), k = seg(t, 160, 520); for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, px = 128 + s * (60 + hash(i) * 76), py = hash(i * 3) * (Y + 6) - 4; P(x, 'm19ha', px, py, 26 * k, { a: f * 0.95, r: sin(t / 95 + i) * 0.34 + i }); } for (const px of targets(c)) glow(x, px, Y, 26 * seg(t, c.hit - 120, c.hit + 160), '#3c3460', 0.55 * f); impact(x, t, c, imp(c)); },
  }],

  // ═════════════ 借り巣 ═════════════
  m19k_peck: ['nestpeck', 'purple', { bg: MO, h: 620, len: 1400, r: 34, bits: 'm19bane', bc: '#b4a8bc' }, {
    ...plain(0.14),
    f(x, t, c) { const p = c.C, A = from(c, 60, 34), u = easeIn(seg(t, 200, c.hit)), v = easeOut(seg(t, c.hit + 140, c.hit + 560)), k = u - v, f = fin(t, c), px = lerp(A[0], p.x - 26, k), py = lerp(A[1], p.y - 22, k); line(x, `M${A[0] - 20} ${A[1] - 14}L${px - 18} ${py - 8}`, '#1c1820', 15, f * 0.8); P(x, 'm19kuchi', px, py, 82 * pop(t, 20), { a: f, r: 0.6 }); impact(x, t, c, imp(c)); },
  }],
  m19k_rain: ['featherrain', 'purple', { bg: MO, h: 780, len: 1580, r: 28, bits: 'm19bane', bc: '#b4a8bc' }, {
    ...plain(0.24),
    f(x, t, c) { const Y = c.C.y, f = fin(t, c), [cx, cy] = from(c, 128, 34); for (const s of [-1, 1]) P(x, 'm19suha', cx + s * 62, cy - 8, 58 * pop(t, 30), { a: f, r: s * 0.5 + sin(t / 120) * 0.14 }); fall(x, t, c, 'm19bane', 180, 34, Y + 8, 26, 760); gust(x, t, c, [cx, cy], 320, 8, ['#f4f0f8', '#b4a8bc', '#6c6478'], { gap: 30, r: 16 }); impact(x, t, c, imp(c)); },
  }],
  m19k_twig: ['twigsting', 'orange', { bg: MO, h: 640, len: 1420, i: 'sword', ic: '#ffd49c', rise: 'm19ha', rc: '#e4d0a4' }, {
    ...plain(0.16),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58); P(x, 'm19kuchi', cx, cy, 84 * pop(t, 20), { a: f }); for (let i = 0; i < 5; i++) { const u = easeIn(seg(t, 180 + i * 120, 440 + i * 120)), b = -PI * (0.1 + i * 0.2), R = lerp(96, 40, u); if (u > 0) P(x, 'm19koeda', cx + cos(b) * R, cy + sin(b) * R * 0.8, 44, { a: f * Math.min(1, u * 4), r: b + PI / 2 }); } },
  }],
  m19k_shift: ['nestshift', 'purple', { bg: MO, h: 620, len: 1360 }, {
    ...plain(0.14),
    f(x, t, c) { const f = fin(t, c), u = easeInOut(seg(t, 200, 900)); for (const [n, px] of [['m19sufutoi', 44], ['m19suha', 128], ['m19suhoso', 212]]) P(x, n, px, 74, 62 * pop(t, 0), { a: f, r: sin(t / 120 + px) * 0.05 }); const px = lerp(30, 226, u), py = 42 - Math.abs(sin(u * PI * 2)) * 26; for (let i = 1; i < 4; i++) P(x, 'm19bane', px - i * 22, py + i * 5, 24, { a: f * (0.8 - i * 0.2), r: 1.2 + i }); P(x, 'm19kuchi', px, py, 66, { a: f, r: sin(u * PI * 4) * 0.2 }); },
  }],
  m19k_climb: ['climbback', 'green', { bg: MO, h: 620, len: 1360 }, {
    ...plain(0.14),
    f(x, t, c) { const f = fin(t, c), u = easeInOut(seg(t, 200, 980)); P(x, 'm19koeda', 118, 78, 122, { a: f }); P(x, 'm19suha', 150, 16, 66 * pop(t, 40), { a: f }); P(x, 'm19kuchi', lerp(74, 134, u), lerp(112, 28, u) + sin(u * PI * 5) * 4, 64, { a: f, r: -0.7 }); },
  }],
  m19k_enter: ['nestenter', 'gold', { bg: MO, h: 560, len: 1300 }, {
    ...plain(0.12),
    f(x, t, c) { const f = fin(t, c), p = c.F || c.C, u = back(seg(t, 100, 460)), y = p.y - 34; P(x, 'm19suha', p.x, y + (1 - u) * 34, 100 * Math.max(0.01, u), { a: f, r: sin(seg(t, 420, 1100) * PI * 3) * 0.1 * (1 - seg(t, 420, 1100)) }); bits(x, t, 'm19ha', 430, p.x, y - 6, 8, { r: 70, s: 20 }); },
  }],

  // ═════════════ 息づまり ═════════════
  m19i_knob: ['knobhit', 'orange', { bg: MI, h: 640, len: 1420, r: 40, bits: 'm19ha', bc: '#c8dca0', dust: '#8c6c4c' }, {
    ...plain(0.16),
    f(x, t, c) { const p = c.C, A = from(c, 128, 20), u = easeIn(seg(t, 260, c.hit)), v = easeOut(seg(t, c.hit + 200, c.hit + 620)), k = u * (1 - v), f = fin(t, c), px = lerp(A[0] - 50, p.x, k), py = lerp(A[1], p.y - 20, k); line(x, `M${A[0]} ${A[1] - 30}Q${A[0] - 70} ${(A[1] + py) / 2} ${px} ${py}`, '#1c1a1c', 14, f); line(x, `M${A[0]} ${A[1] - 30}Q${A[0] - 70} ${(A[1] + py) / 2} ${px} ${py}`, '#7c6450', 10, f); P(x, 'm19kobu', px, py, 78 * pop(t, 20), { a: f, r: k * 0.8 }); impact(x, t, c, imp(c)); },
  }],
  m19i_whirl: ['chestwhirl', 'cyan', { bg: MI, h: 780, len: 1580, r: 28, bits: 'm19ha', bc: '#d8ecc8' }, {
    ...plain(0.22),
    f(x, t, c) { const [cx, cy] = from(c, 128, 48), Y = c.C.y, f = fin(t, c), g = easeOut(seg(t, 100, 700)); P(x, 'm19iki', cx, cy, 90 * pop(t, 20), { a: f, r: -t / 260 }); for (let i = 0; i < 22; i++) { const b = t / 330 + i * 0.7, R = (24 + (i % 5) * 20) * g; P(x, i % 3 ? 'm19ha' : 'm19bane', cx + cos(b) * R, lerp(cy, (cy + Y) / 2, g) + sin(b) * R * 0.5, 22, { a: f, r: b * 2 }); } breath(x, t, 420, 1160, cx, (cy + Y) / 2, 160, 18, 1); impact(x, t, c, imp(c)); },
  }],
  m19i_heavy: ['heavybreath', 'cyan', { bg: MI, h: 700, len: 1500 }, {
    ...plain(0.24),
    f(x, t, c) { const p = c.C, A = from(c, 128, 20), f = fin(t, c), u = easeInOut(seg(t, 260, 940)), v = seg(t, 980, 1340); P(x, 'm19kobu', A[0], A[1], 74 * pop(t, 20), { a: f, r: sin(t / 260) * 0.1 }); if (u > 0) for (let i = 0; i < 5; i++) { const q = Math.max(0, u - i * 0.07); if (v < 1) P(x, 'm19iki', lerp(A[0], p.x, q) + sin(q * 9 + i) * 6, lerp(A[1] + 14, p.y - 20, q), (56 - i * 8) * (1 - v * 0.8), { a: f * (1 - i * 0.16) * (1 - v), r: -t / 200 }); } breath(x, t, 860, 1360, p.x, p.y - 20, 60, 12, -1); },
  }],
  m19i_still: ['heldbreath', 'white', { bg: MI, h: 560, len: 1360 }, {
    ...plain(0.26),
    f(x, t, c) { const f = fin(t, c), u = easeOut(seg(t, 60, 620)); P(x, 'm19ho', 128, 26, 96 * pop(t, 20), { a: f }); for (let i = 0; i < 16; i++) P(x, i % 3 ? 'm19ha' : 'm19bane', 128 + cos(i * 2.4) * (30 + i * 5) + sin(u * 3 + i) * 5, 66 + sin(i * 2.4) * (12 + i * 2) - u * 8, 22, { a: f, r: i + u * 0.7 }); }, // うごきが だんだん 止まる
  }],
  m19i_blow: ['blowback', 'cyan', { bg: MI, h: 640, len: 1400 }, {
    ...plain(0.14),
    f(x, t, c) { const f = fin(t, c), g = c.C, p = c.F || { x: 128, y: 126 }, u = easeInOut(seg(t, 240, 820)); breath(x, t, 0, 300, p.x, p.y - 30, 64, 14, -1); P(x, 'm19iki', p.x, p.y - 30, 46 * pop(t, 60) * (1 - seg(t, 300, 520)), { a: f, r: t / 160 }); if (u > 0) for (let i = 0; i < 7; i++) { const q = Math.max(0, Math.min(1, u * 1.3 - i * 0.05)), a = f * (1 - seg(t, 820, 1200)); P(x, 'm19iki', lerp(p.x, g.x, q) + sin(q * 8 + i * 2) * 14, lerp(p.y - 30, g.y - 20, q), 30 + q * 34 - i * 2, { a: a * (1 - i * 0.1), r: t / 150 + i }); } bits(x, t, 'm19ha', 820, g.x, g.y - 20, 9, { r: 90, s: 22 }); },
  }],

  // ═════════════ 大息づまり ═════════════
  m19o_roll: ['rootroll', 'orange', { bg: MI, h: 760, len: 1540, r: 30, bits: 'm19ha', bc: '#c8dca0', dust: '#8c6c4c' }, {
    ...plain(0.22),
    f(x, t, c) { const Y = c.C.y, f = fin(t, c); for (let i = 0; i < 5; i++) { const u = easeOut(seg(t, 200 + i * 90, 620 + i * 90)), v = seg(t, 980, 1380); if (u > 0) P(x, 'm19ne', 14 + i * 57, Y + 40 - u * 40 + v * 40 - sin(seg(t, 400 + i * 90, 1000 + i * 90) * PI) * 12, 84, { a: f, sx: i % 2 ? -1 : 1 }); } impact(x, t, c, imp(c)); },
  }],
  m19o_snore: ['snorestop', 'purple', { bg: MI, h: 640, len: 1460 }, {
    ...plain(0.36),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 56), u = easeInOut(seg(t, 160, 1100)); breath(x, t, 60, 1000, cx, cy, 150, 26, -1); P(x, 'm19iki', cx, cy, lerp(40, 104, u), { a: f, r: -u * 5 }); for (let i = 0; i < 3; i++) P(x, 'm19ho', cx + (i - 1) * 78, 12 + (i % 2) * 8, 66 * pop(t, 20), { a: f, r: (i - 1) * 0.12 }); },
  }],
  m19o_roar: ['bigsnore', 'cyan', { bg: MI, h: 760, len: 1580, r: 30, bits: 'm19ha', bc: '#d8ecc8' }, {
    ...plain(0.26),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 44), Y = c.C.y; P(x, 'm19iki', cx, cy, 96 * pop(t, 20), { a: f * (1 - seg(t, 700, 1100)), r: t / 130 }); for (let i = 0; i < 5; i++) { const u = seg(t, 220 + i * 130, 900 + i * 130); if (u > 0 && u < 1) for (const [w, col, k] of [[9, '#2c4458', 0.5], [4.6, '#e4f4f8', 0.95]]) line(x, `E${cx} ${lerp(cy, Y - 4, u)} ${16 + u * 146} ${7 + u * 34}`, col, w, sin(u * PI) * k * f); } breath(x, t, 300, 1200, cx, (cy + Y) / 2, 170, 26, 1); fall(x, t, c, 'm19ha', 360, 16, Y + 6, 22, 700); impact(x, t, c, imp(c)); },
  }],
};

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
const KA = 'c18d_karisu', IK = 'c18d_ikizumari', OO = 'c18d_ooiki';
export const M19_STAR = {
  m19_ak_drop: ['c18d_kumo', '全身（糸で下りる）'], m19_ak_web: ['c18d_kumo', '全身と張った糸'], m19_eh_swing: ['c18d_eda', '全身とふる枝'], m19_eh_pile: ['c18d_eda', '全身と積んだ枝'],
  m19_hn_heap: ['c18d_hane', '全身と積もる羽'], m19_hn_wish: ['c18d_hane', '全身と広げた羽'], m19_kk_bump: ['c18d_kara', '全身（ぶつかる）'], m19_kk_hide: ['c18d_kara', '全身と殻の形'],
  m19_nr_year: ['c18d_nenrin', '全身（一回り）と輪'], m19_nr_hundred: ['c18d_nenrin', '全身（回り続ける）と輪'], m19_hz_edge: ['c18d_hazure', '全身（後ろに立つ）'], m19_hz_rustle: ['c18d_hazure', '全身と鳴る葉'],
  m19k_peck: [KA, 'くちばし'], m19k_rain: [KA, '二つの巣と羽'], m19k_twig: [KA, '頭とささる枝'], m19k_shift: [KA, '頭と三つの巣'], m19k_climb: [KA, '頭と枝'], m19k_enter: [KA, '先に入った巣'],
  m19i_knob: [IK, '木のこぶ'], m19i_whirl: [IK, '胸のうず'], m19i_heavy: [IK, 'こぶと重い風'], m19i_still: [IK, '帆と止まった葉'], m19i_blow: [IK, '吐き返す風'],
  m19o_roll: [OO, 'うねる根'], m19o_snore: [OO, '吸い込むうず'], m19o_roar: [OO, '広がるいびき'],
};
const HEAVY = { m19_ak_drop: 'smash', m19_eh_swing: 'smash', m19_kk_bump: 'smash', m19_hz_edge: 'smash', m19k_peck: 'smash', m19i_knob: 'smash', m19o_roll: 'smash' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M19)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M19_STAR[id][0]) });
export const m19Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m19Ids = () => [...DEF.keys()];
