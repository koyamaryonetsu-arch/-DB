// 第5部 第3章 第3幕「名前が消える朝」: 魔物の 自分だけの 技（m17c_）・ツマミーア（m17t_）の えんしゅつ ※ ネタバレ注意（まとめるのは skfx-m15.js）
import {
  PI, sin, seg, back, lerp, easeOut, easeIn, easeInOut, hash, line, glow, ring, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m15c-props.js';
import { fin, imp, heal, pop, from, BR, Q, stars, targets, footY, dim, gust, idle0, bits, waves, shine } from './skfx-m15-kit.js';

const SR = 'm15cshiro', SO = 'm15csora', HAKO = ['m15chako', 'm15chako2', 'm15chako3'];
export const M15C = {
  // ───── コヅツミ: ころころ ごつん ─────
  m17c_pk_bump: ['parcelroll', 'orange', { bg: SR, h: 680, len: 1480, r: 34, bits: 'heart', bc: '#ff9aa4', dust: '#d8d0c0' }, {
    u(x, t, c) { bg(x, t, c); idle0(x, t, c, 'm15ctsutsu'); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit + 380, c.hit + 620), px = lerp(A[0], p.x - 16, u), py = lerp(A[1], p.y - 8, u) - Math.abs(sin(u * PI * 4)) * 12 * (1 - u * 0.5), r = u < 1 ? u * 6.283 * 2 : 0; if (t > 160 && v < 1) (c.foe ? P(x, 'm15ctsutsu', px, py, 58, { a: 1 - v, r }) : Q(x, c, 'm15ctsutsu', px, py, 76, { t, a: 1 - v, r })); impact(x, t, c, imp(c)); stars(x, t, c.hit, p.x, p.y - 30, 3, 22); },
  }],
  m17c_pk_open: ['sharebox', 'pink', { bg: SR, h: 640, len: 1500, i: 'sword', ic: '#ffe0d0', rise: 'heart', rc: '#ffb0b8' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); if (!c.foe) BR(x, c, 'm15ctsutsu', 128, 50, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 4; i++) { const px = 36 + i * 61, u = easeOut(seg(t, 160 + i * 90, 620 + i * 90)); if (u > 0) P(x, HAKO[i % 3], px, lerp(Y - 90, Y - 10, u), 36, { a: f * Math.min(1, u * 4) }); const v = seg(t, 640 + i * 90, 1240 + i * 90); if (v > 0 && v < 1) P(x, i % 2 ? 'star' : 'heart', px, Y - 26 - v * 30, 20, { a: sin(v * PI), c: i % 2 ? '#ffd84a' : '#ff8a9a' }); } heal(x, t, c); },
  }],

  // ═════════════ ツマミーア ═════════════
  m17t_poke: ['hankostamp', 'red', { bg: SO, h: 480, len: 1340, r: 34, bits: 'star', bc: '#ff9a8a' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.08); },
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeIn(seg(t, 140, c.hit)), v = easeOut(seg(t, c.hit + 120, c.hit + 420)); P(x, 'm15chanko', p.x, lerp(p.y - 104, p.y - 22, u) - v * 70, 66 * pop(t, 60), { a: f * (1 - v * 0.9), sy: t > c.hit && v <= 0 ? 0.86 : 1 }); if (t > c.hit + 120) P(x, 'm15cin', p.x, p.y - 14, 46 * pop(t, c.hit + 120), { a: f, r: -0.2 }); impact(x, t, c, imp(c)); },
  }],
  m17t_pile: ['parcelpile', 'orange', { bg: SO, h: 700, len: 1520, r: 30, bits: 'star', bc: '#ffd890', dust: '#e8dcc0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.08); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, xs = targets(c); for (let i = 0; i < 14; i++) { const v = seg(t, 160 + i * 52, 560 + i * 52), k = easeIn(v), b = seg(t, 560 + i * 52, 820 + i * 52); if (v > 0) P(x, HAKO[i % 3], xs[i % xs.length] + (hash(i) - 0.5) * 62, lerp(-24, Y - 6 - (i % 3) * 10, k) - sin(b * PI) * 12, 30 + (i % 3) * 5, { a: f, r: (hash(i * 3) - 0.5) * 0.7 + (1 - k) * 2 }); } impact(x, t, c, imp(c)); },
  }],
  m17t_wind: ['expressgust', 'cyan', { bg: SO, h: 720, len: 1500, r: 28, bits: 'm15cfuda' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.08); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, A = [-10, 40]; gust(x, t, c, A, 220, 26, ['#ffffff', '#d0f4ff', '#a8e0ff'], { gap: 16, r: 20 }); for (let i = 0; i < 9; i++) { const v = seg(t, 200 + i * 60, 760 + i * 60); if (v > 0 && v < 1) line(x, `M${lerp(-80, 260, v)} ${26 + i * 11}L${lerp(-10, 330, v)} ${28 + i * 11}`, '#ffffff', 2.6, 0.7 * f * sin(v * PI)); } for (let i = 0; i < 8; i++) { const v = seg(t, 260 + i * 70, 900 + i * 70); if (v > 0 && v < 1) P(x, i % 2 ? 'm15cfuda' : HAKO[i % 3], lerp(-20, 276, v), lerp(40, Y, v) + sin(v * 9 + i) * 14, 26, { a: sin(v * PI), r: v * 6 + i }); } impact(x, t, c, imp(c)); },
  }],
  // ひょいっ: つめが 下りて、荷札を つまんで 上がる
  m17t_pinch: ['clawpinch', 'orange', { bg: SO, h: 620, len: 1480 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 66), d = easeInOut(seg(t, 100, 520)), up = easeInOut(seg(t, 640, 1080)), y = lerp(cy - 90, cy + 4, d) - up * 34, sw = sin(t / 170) * 5 * up; line(x, `M${cx} -10L${cx + sw} ${y - 30}`, '#6c7c94', 4, f); if (d >= 1 || up > 0) P(x, 'm15cfuda', cx + sw, y + 22, 50 * pop(t, 520), { a: f, r: sw * 0.03 }); P(x, 'm15ctsume', cx + sw, y, 74, { a: f, sx: t > 520 ? 0.82 : 1 + 0.12 * sin(t / 90) }); if (up > 0) P(x, 'bang', cx + 40, cy - 26, 26 * pop(t, 700), { a: f, c: '#ff8a3a' }); waves(x, t, 520, cx, cy + 34, 2, '#ffe0a8', { r: 80 }); },
  }],
  m17t_drop: ['clawdrop', 'orange', { bg: SO, h: 560, len: 1340, r: 34, bits: 'star', bc: '#ffd890', dust: '#e8dcc0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.08); },
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeIn(seg(t, 260, c.hit)); P(x, 'm15ctsume', p.x, p.y - 96 - 20 * seg(t, 320, 700), 66 * pop(t, 40), { a: f * (1 - seg(t, 560, 800)), sx: 1.1 }); P(x, 'm15cfuda', p.x, lerp(p.y - 76, p.y - 12, u), 42 * pop(t, 80), { a: f, r: u * 0.5 }); impact(x, t, c, imp(c)); },
  }],
  // 荷物の 下で じたばた
  m17t_heavy: ['underparcels', 'gold', { bg: SO, h: 480, len: 1320 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); [[0, 0, 0], [-26, 6, 1], [27, 5, 2], [-12, -22, 2], [14, -23, 1]].forEach(([dx, dy, k], i) => P(x, HAKO[k], cx + dx + sin(t / 130 + i) * 2, lerp(cy - 90, cy + dy, easeIn(seg(t, 40 + i * 70, 300 + i * 70))), 38, { a: f * seg(t, 40 + i * 70, 120 + i * 70), r: sin(t / 170 + i * 2) * 0.08 })); stars(x, t, 460, cx, cy - 40, 4, 30); },
  }],
  // 命令: 名前を よぶ（声が とどいて、荷札が ひらり）
  m17t_call: ['callname', 'gold', { bg: SO, h: 560, len: 1400 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.1); },
    f(x, t, c) { const f = fin(t, c), A = c.F || { x: 40, y: 120 }, p = c.C, B0 = [p.x, Math.min(p.y, 74)], u = easeInOut(seg(t, 260, 820)), k = back(seg(t, 80, 300)); for (let i = 0; i < 4; i++) { const v = seg(t, 80 + i * 130, 760 + i * 130); if (v > 0 && v < 1) ring(x, A.x, A.y - 18, 10 + v * 52, i % 2 ? '#fff0b0' : '#ffb04c', (1 - v) * f, { sy: 0.9 }); } glow(x, lerp(A.x, B0[0], u), lerp(A.y - 24, B0[1], u), 40, '#ffe8a0', 0.4 * f * k); P(x, 'm15ckoe', lerp(A.x, B0[0], u), lerp(A.y - 26, B0[1], u) - sin(u * PI) * 24, 58 * k, { a: f * (1 - seg(t, 960, 1120)) }); shine(x, t, 840, B0[0], B0[1], 44); bits(x, t, 'star', 860, B0[0], B0[1], 7, { r: 54, s: 13 }); },
  }],
};
const TM = 'c17c_tsumamia', PK = 'c17c_parcel';
export const STAR_C = {
  m17c_pk_bump: [PK, '全身（ころがる）'], m17c_pk_open: [PK, '全身と、おすそわけの箱'],
  m17t_poke: [TM, '判子'], m17t_pile: [TM, '落ちてくる荷物'], m17t_wind: [TM, '風と荷札'], m17t_pinch: [TM, 'つめと荷札'], m17t_drop: [TM, 'つめと荷札'], m17t_heavy: [TM, '荷物の山'], m17t_call: [TM, '名前をよぶ声'],
};
