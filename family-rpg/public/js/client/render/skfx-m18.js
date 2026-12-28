// 第6部 第1章 第3幕「帆の下の町」: 魔物の 自分だけの 技（m18_）・灯食い（m18h_）・ほころび（m18r_）の えんしゅつ ※ ネタバレ注意
// （絵だけ。しくみは skfx-m17.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない・ちかちか させない（窓の 灯は 1つずつ ゆっくり ともる）
// ・ボスの 技では 体を もう 1つ かかない（羽・窓・布・針と 糸だけ）
import {
  PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, line, glow, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m18-props.js';
import { withStar } from './skfx-m1.js';
import { fin, imp, heal, pop, from, BR, Q, targets, footY, dim, gust, idle0, bits } from './skfx-m15-kit.js';

const HO = 'm18ho', KU = 'm18kura';
const THREAD = '#fff6e0', TLINE = '#6c5840';
const slash = (x, t, a0, x0, y0, x1, y1, col = '#e8f4fc', w = 4) => { const u = easeOut(seg(t, a0, a0 + 150)), v = seg(t, a0 + 170, a0 + 420); if (u > 0 && v < 1) { const d = `M${x0} ${y0}L${lerp(x0, x1, u)} ${lerp(y0, y1, u)}`; line(x, d, '#182438', w + 3, (1 - v) * 0.5); line(x, d, col, w, 1 - v); line(x, d, '#ffffff', w * 0.35, 1 - v); } };
const thread = (x, d, a, w = 2) => { line(x, d, TLINE, w + 2, a * 0.7); line(x, d, THREAD, w, a); };
const foeBody = (x, t, c, prop) => { bg(x, t, c); idle0(x, t, c, prop); };
const allyBody = (x, t, c, prop, k = 0.16) => { bg(x, t, c); dim(x, t, c, k); if (!c.foe) BR(x, c, prop, 128, 50 + sin(t / 260) * 3, 80 * pop(t, 0), { t, a: fin(t, c) }); };
const body = (x, t, c, prop, px, py, s, o) => (c.foe ? P(x, prop, px, py, s * 0.78, o) : Q(x, c, prop, px, py, s, { t, ...o }));
const plain = (k) => ({ u(x, t, c) { bg(x, t, c); dim(x, t, c, k); } });
// 体ごと 飛びかかる（行き先で 消える）
const lunge = (x, t, c, prop, a0, o = {}) => { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, a0, c.hit)), v = seg(t, c.hit + 420, c.hit + 660), px = lerp(A[0], p.x - 22, u), py = lerp(A[1], p.y - 10, u) - sin(u * PI) * (o.up ?? 20); if (v < 1) body(x, t, c, prop, px, py, 74, { a: 1 - v, r: (o.r ?? 0) * u }); };
// 風の すじ（布の 下から）
const breeze = (x, t, c, y0, y1, a0, n, col = '#e4eef8') => { for (let i = 0; i < n; i++) { const u = seg(t, a0 + i * 46, a0 + 620 + i * 46); if (u <= 0 || u >= 1) continue; const y = lerp(y0, y1, hash(i * 7)), px = lerp(-30, 286, u); line(x, `M${px - 46} ${y + sin(i) * 5}Q${px - 20} ${y - 7} ${px} ${y}`, col, 1.4 + hash(i) * 1.4, sin(u * PI) * 0.7); } };
// 窓の 灯（1つずつ ともる）
const windows = (x, t, c, cx, cy, a0, gap, n, R, s = 20) => { for (let i = 0; i < n; i++) { const u = seg(t, a0 + i * gap, a0 + i * gap + 260), b = i / n * PI * 2 - PI / 2, k = R * (0.62 + 0.38 * ((i * 5) % 3) / 2); if (u > 0) { glow(x, cx + cos(b) * k, cy + sin(b) * k * 0.56, s * 0.9 * u, '#ffc870', 0.4 * fin(t, c)); P(x, 'm18mado', cx + cos(b) * k, cy + sin(b) * k * 0.56, s, { a: u * fin(t, c) }); } } };

export const M18 = {
  // ───── つぎはぎ ─────
  m18_ts_patch: ['patchpress', 'white', { bg: HO, h: 680, len: 1460, r: 34, bits: 'm18nuno', bc: '#ece4d4', dust: '#c4bca8' }, {
    u(x, t, c) { foeBody(x, t, c, 'm18tsugi'); },
    f(x, t, c) { lunge(x, t, c, 'm18tsugi', 180, { up: 40, r: 0.1 }); const p = c.C, u = easeIn(seg(t, c.hit - 120, c.hit)), v = seg(t, c.hit + 420, c.hit + 700); if (u > 0 && v < 1) P(x, 'm18nuno', p.x, p.y - 6 - (1 - u) * 30, 58 * u, { a: 1 - v, r: 0.12 }); impact(x, t, c, imp(c)); bits(x, t, 'm18nuno', c.hit, p.x, p.y, 5, { r: 46, s: 16 }); },
  }],
  m18_ts_roll: ['clothroll', 'orange', { bg: HO, h: 740, len: 1540, r: 30, bits: 'm18nuno', bc: '#ece4d4', dust: '#c4bca8' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.1); },
    f(x, t, c) { const Y = c.C.y, f = fin(t, c), u = seg(t, 160, 1040), px = lerp(-34, 290, easeInOut(u)), py = Y - 16 - Math.abs(sin(u * PI * 3)) * 16; line(x, `M-20 ${Y + 14}L${px} ${Y + 14}`, '#a4acbc', 3, f * 0.6); if (u < 1) body(x, t, c, 'm18tsugi', px, py, 78, { a: f, r: u * PI * 4 }); impact(x, t, c, imp(c)); },
  }],
  // ───── 糸切り虫 ─────
  m18_ik_snap: ['threadsnap', 'white', { bg: HO, h: 580, len: 1440, r: 30, bits: 'm18nuno', bc: '#fff6e0' }, {
    u(x, t, c) { foeBody(x, t, c, 'm18ito'); },
    f(x, t, c) { lunge(x, t, c, 'm18ito', 160, { up: 12 }); const p = c.C, f = fin(t, c), k = seg(t, c.hit, c.hit + 60), g = easeOut(seg(t, c.hit, c.hit + 420)) * 16; thread(x, `M${p.x - 70} ${p.y - 30}Q${p.x - 34} ${p.y - 26 + g} ${p.x - 3 - k * 5} ${p.y - 24 + g}`, f * seg(t, 80, 260)); thread(x, `M${p.x + 70} ${p.y - 30}Q${p.x + 34} ${p.y - 26 + g} ${p.x + 3 + k * 5} ${p.y - 24 + g}`, f * seg(t, 80, 260)); impact(x, t, c, imp(c)); slash(x, t, c.hit, p.x - 26, p.y - 28, p.x + 20, p.y + 16); slash(x, t, c.hit + 180, p.x + 26, p.y - 28, p.x - 20, p.y + 16); },
  }],
  m18_ik_ball: ['threadball', 'gold', { bg: HO, h: 700, len: 1520, i: 'sword', ic: '#ffe4b0', rise: 'm16kaze', rc: '#fff0d0' }, {
    u(x, t, c) { allyBody(x, t, c, 'm18ito'); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); [44, 100, 156, 212].forEach((q, i) => { const u = easeOut(seg(t, 180 + i * 90, 820 + i * 90)), px = lerp(128, q, u), py = lerp(Y - 60, Y - 8, u) - sin(u * PI) * 18; if (u <= 0) return; thread(x, `M128 ${Y - 58}Q${(128 + px) / 2} ${py + 12} ${px} ${py}`, f * 0.75, 1.3); line(x, `E${px} ${py} 9 9`, TLINE, 11, f); line(x, `E${px} ${py} 5 5`, THREAD, 9, f); for (let k = 0; k < 3; k++) line(x, `M${px - 8 + k * 2} ${py - 6 + k * 5}Q${px} ${py - 10 + k * 6} ${px + 8 - k * 2} ${py - 3 + k * 4}`, '#c4b494', 1, f); }); heal(x, t, c); },
  }],
  // ───── 夜なべ針 ─────
  m18_yn_run: ['backstitch', 'cyan', { bg: HO, h: 600, len: 1460, r: 30, bits: 'star', bc: '#fff6e0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 40, 60), u = easeInOut(seg(t, 160, c.hit)), k = easeInOut(seg(t, c.hit + 40, c.hit + 240)), px = lerp(lerp(A[0], p.x + 48, u), p.x + 4, k), py = lerp(A[1], p.y - 14, u), v = seg(t, c.hit + 420, c.hit + 660); for (let i = 0; i < 6; i++) { const q = i / 6; if (u > q) line(x, `M${lerp(A[0], p.x + 48, q)} ${lerp(A[1], p.y, q) + 14}L${lerp(A[0], p.x + 48, q + 0.09)} ${lerp(A[1], p.y, q + 0.09) + 14}`, THREAD, 2.2, f); } if (v < 1) body(x, t, c, 'm18yonabe', px, py, 74, { a: 1 - v, r: (1 - k) * 0.24 * u, sx: k > 0.05 ? -1 : 1 }); impact(x, t, c, imp(c)); slash(x, t, c.hit, p.x + 34, p.y - 20, p.x - 20, p.y - 6, '#fff6e0', 3); },
  }],
  m18_yn_hem: ['hemming', 'gold', { bg: HO, h: 720, len: 1560, i: 'heart', ic: '#ffe4d0', rise: 'heart', rc: '#fff0dc' }, {
    u(x, t, c) { allyBody(x, t, c, 'm18yonabe', 0.2); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c) + 4, u = seg(t, 160, 1000), px = lerp(14, 242, u); let d = ''; for (let i = 0; i <= 24; i++) { const q = i / 24; if (q > u) break; d += `${i ? 'L' : 'M'}${lerp(14, 242, q)} ${Y + (i % 2 ? -5 : 5)}`; } if (d.includes('L')) thread(x, d, f, 2); if (u < 1) P(x, 'm18hari', px, Y - 16, 40, { a: f, r: PI / 2 + sin(t / 60) * 0.3 }); heal(x, t, c); },
  }],
  // ───── 逆さてるてる ─────
  m18_te_pour: ['askedrain', 'cyan', { bg: HO, h: 760, len: 1580, r: 26, bits: 'star', bc: '#bcdcf4' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.24); BR(x, c, 'm18teru', 128, 44, 78 * pop(t, 0), { t, a: fin(t, c), r: sin(seg(t, 100, 700) * PI * 2) * 0.5 }); },
    f(x, t, c) { const Y = c.C.y, f = fin(t, c); for (let i = 0; i < 44; i++) { const u = seg(t, 260 + (i % 11) * 62, 640 + (i % 11) * 62), px = hash(i * 3) * 270 - 6; if (u > 0 && u < 1) { const y = lerp(-20, Y + 14, u); line(x, `M${px + 3} ${y - 16}L${px} ${y}`, '#a8d4f4', 1.8, 0.85); } else if (u >= 1) { const v = seg(t, 640 + (i % 11) * 62, 860 + (i % 11) * 62); if (v < 1) line(x, `E${px} ${Y + 14} ${2 + v * 9} ${1 + v * 3}`, '#d4ecff', 1.1, (1 - v) * f); } } impact(x, t, c, imp(c)); },
  }],
  m18_te_drip: ['heavydrop', 'purple', { bg: HO, h: 760, len: 1500, r: 40, bits: 'star', bc: '#a8a0dc' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.26); BR(x, c, 'm18teru', c.foe ? 128 : c.C.x, 26, 66 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, s = easeOut(seg(t, 160, 560)), u = easeIn(seg(t, 560, c.hit)), y = lerp(44, p.y - 6, u), v = seg(t, c.hit, c.hit + 520); if (v <= 0) { const r = 15 * s; line(x, `M${p.x} ${y - r * 2}Q${p.x + r * 1.2} ${y} ${p.x} ${y + r * 0.6}Q${p.x - r * 1.2} ${y} ${p.x} ${y - r * 2}`, '#181430', 6, s); glow(x, p.x, y - 4, r * 1.5, '#5c4c9c', 0.9 * s); glow(x, p.x - 3, y - 6, r * 0.6, '#c4b8f4', 0.7 * s); } else if (v < 1) for (let k = 0; k < 3; k++) line(x, `E${p.x} ${p.y + 12} ${(14 + k * 14) * easeOut(v)} ${(5 + k * 4) * easeOut(v)}`, ['#c4b8f4', '#7c6cc0', '#40347c'][k], 3 - k * 0.6, 1 - v); impact(x, t, c, imp(c)); },
  }],
  // ───── 綱ねずみ ─────
  m18_nz_spin: ['tailwrap', 'white', { bg: KU, h: 660, len: 1460, r: 32, bits: 'm16nuno', bc: '#c8b48c', dust: '#8c7c68' }, {
    u(x, t, c) { foeBody(x, t, c, 'm18nezumi'); },
    f(x, t, c) { lunge(x, t, c, 'm18nezumi', 170, { up: 14 }); const p = c.C, u = seg(t, c.hit - 200, c.hit + 60), v = seg(t, c.hit + 200, c.hit + 520); if (u > 0 && v < 1) { let d = ''; for (let i = 0; i <= 30; i++) { const q = i / 30; if (q > u) break; const b = q * PI * 3.4, R = 34 + v * 30; d += `${i ? 'L' : 'M'}${p.x + cos(b) * R} ${p.y - 30 + q * 44 + sin(b) * 8}`; } if (d.includes('L')) { line(x, d, '#4c3c28', 7, 1 - v); line(x, d, '#d0bc94', 4.4, 1 - v); } } impact(x, t, c, imp(c)); },
  }],
  m18_nz_knot: ['lifeline', 'gold', { bg: KU, h: 720, len: 1540, i: 'shield', ic: '#ecd8a8', rise: 'heart', rc: '#f4e4bc' }, {
    u(x, t, c) { allyBody(x, t, c, 'm18nezumi'); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c) - 14, u = easeInOut(seg(t, 140, 900)), d = (() => { let q = ''; for (let i = 0; i <= 32; i++) { const k = i / 32; if (k > u) break; q += `${i ? 'L' : 'M'}${lerp(8, 248, k)} ${Y + sin(k * PI * 8) * 5}`; } return q; })(); if (d.includes('L')) { line(x, d, '#4c3c28', 6.4, f); line(x, d, '#d8c49c', 4, f); } [44, 100, 156, 212].forEach((px, i) => { const k = pop(t, 380 + i * 120); if (k > 0) for (const s of [-1, 1]) { line(x, `E${px + s * 6 * k} ${Y - 3} ${6 * k} ${4.4 * k}`, '#4c3c28', 4.6, f); line(x, `E${px + s * 6 * k} ${Y - 3} ${6 * k} ${4.4 * k}`, '#ecd8a8', 2.8, f); } }); heal(x, t, c); },
  }],
  // ───── 灯のぬけがら ─────
  m18_nk_ember: ['afterlight', 'gold', { bg: KU, h: 760, len: 1560, r: 28, bits: 'star', bc: '#ffe4b0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.28); BR(x, c, 'm18nukegara', 128, 52, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 50), Y = c.C.y, f = fin(t, c), u = easeOut(seg(t, 200, 900)); glow(x, cx, cy, 30 + 60 * u, '#ffdc9c', 0.42 * f); for (let i = 0; i < 5; i++) { const px = lerp(cx, 22 + i * 53, u); line(x, `M${cx} ${cy}L${px} ${lerp(cy, Y + 8, u)}`, '#ffe8b8', 9, 0.16 * f); line(x, `M${cx} ${cy}L${px} ${lerp(cy, Y + 8, u)}`, '#fff4d8', 1.8, 0.55 * f); } for (const px of targets(c)) glow(x, px, Y, 26 * seg(t, c.hit - 80, c.hit + 200), '#ffe0a0', 0.5 * f); impact(x, t, c, imp(c)); },
  }],
  m18_nk_shade: ['pretendlight', 'purple', { bg: KU, h: 700, len: 1540, i: 'staff', ic: '#dce4ff', rise: 'star', rc: '#dce4ff' }, {
    u(x, t, c) { allyBody(x, t, c, 'm18nukegara', 0.24); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); [44, 100, 156, 212].forEach((px, i) => { const u = easeOut(seg(t, 180 + i * 110, 620 + i * 110)); if (u <= 0) return; line(x, `E${px} ${Y + 4} ${26 * u} ${8 * u}`, '#c4d0f4', 1.6, f * 0.9); line(x, `M${px - 7} ${Y - 54}L${px - 26 * u} ${Y + 4}M${px + 7} ${Y - 54}L${px + 26 * u} ${Y + 4}`, '#c4d0f4', 1.1, f * 0.6 * u); }); heal(x, t, c); },
  }],

  // ═════════════ 灯食い ═════════════
  m18h_edge: ['wingedge', 'purple', { bg: HO, h: 640, len: 1420, r: 34, bits: 'm18mado', bc: '#ffc870' }, {
    ...plain(0.16),
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeInOut(seg(t, 180, c.hit + 140)), b = lerp(-1.7, 1.3, u), v = seg(t, c.hit + 280, c.hit + 560); if (v < 1) P(x, 'm18hane', p.x + sin(b) * 52, p.y - 34 - cos(b) * 20, 112, { a: f * (1 - v) * seg(t, 60, 220), r: b + 0.3 }); impact(x, t, c, imp(c)); slash(x, t, c.hit - 40, p.x - 44, p.y - 26, p.x + 40, p.y + 14, '#dccce8', 5); },
  }],
  m18h_window: ['windowflock', 'gold', { bg: HO, h: 800, len: 1600, r: 28, bits: 'm18mado', bc: '#ffc870' }, {
    ...plain(0.3),
    f(x, t, c) { const [cx, cy] = from(c, 128, 46), f = fin(t, c), Y = c.C.y, u = easeOut(seg(t, 60, 380)); for (const s of [-1, 1]) P(x, 'm18hane', cx + s * 38 * u, cy, 104 * Math.max(0.01, u), { a: f, sx: s, r: s * (0.1 + sin(t / 400) * 0.05) }); windows(x, t, c, cx, cy, 240, 56, 11, 92, 17); const v = easeIn(seg(t, c.hit - 200, c.hit + 60)); if (v > 0) for (const px of targets(c)) { line(x, `M${cx} ${cy}L${lerp(cx, px, v)} ${lerp(cy, Y, v)}`, '#ffd890', 12, 0.2 * f); glow(x, px, Y, 24 * v, '#ffd490', 0.5 * f); } impact(x, t, c, imp(c)); },
  }],
  m18h_draft: ['roofdraft', 'cyan', { bg: HO, h: 760, len: 1540, r: 28, bits: 'm18nuno', bc: '#ece4d4' }, {
    ...plain(0.14),
    f(x, t, c) { const [cx, cy] = from(c, 128, 40), Y = c.C.y, f = fin(t, c), k = sin(t / 150) * 0.34; for (const s of [-1, 1]) P(x, 'm18hane', cx + s * 38, cy, 96 * pop(t, 40), { a: f, sx: s, r: s * k }); for (let j = 0; j < 3; j++) { const u = seg(t, 260 + j * 150, 1060 + j * 150); if (u <= 0 || u >= 1) continue; const y = lerp(cy + 30, Y + 16, u); let d = ''; for (let i = 0; i <= 20; i++) d += `${i ? 'L' : 'M'}${i * 14 - 12} ${y + sin(i * 0.9 + t / 120) * 7}`; line(x, d, '#5c6880', 7, sin(u * PI) * 0.4); line(x, d, '#f0f4f8', 3.4, sin(u * PI) * 0.9); } gust(x, t, c, [cx, cy], 300, 12, ['#ffffff', '#c4d4e4', '#8ca4bc'], { gap: 26, r: 18 }); impact(x, t, c, imp(c)); },
  }],
  m18h_lost: ['twolamps', 'gold', { bg: HO, h: 560, len: 1400 }, {
    ...plain(0.2),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60), k = sin(t / 330); for (const s of [-1, 1]) { glow(x, cx + s * 82, cy + 24, 26, '#ffc870', 0.5 * f); P(x, 'm18akari', cx + s * 82, cy + 24, 40 * pop(t, 40), { a: f }); } for (const s of [-1, 1]) P(x, 'm18hane', cx + k * 30 + s * 30, cy - 16, 84 * pop(t, 60), { a: f, sx: s, r: s * 0.12 + k * 0.18 }); line(x, `M${cx - 40} ${cy + 34}Q${cx} ${cy + 46 + k * 6} ${cx + 40} ${cy + 34}`, '#fff0c8', 1.6, f * 0.6); },
  }],
  m18h_raise: ['lampraise', 'gold', { bg: HO, h: 620, len: 1360 }, {
    ...plain(0.22),
    f(x, t, c) { const f = fin(t, c), p = c.F || c.C, u = easeOut(seg(t, 140, 620)), y = lerp(p.y - 10, p.y - 64, u); glow(x, p.x, y, 24 + 50 * u, '#ffcc78', 0.55 * f); for (let i = 0; i < 8; i++) { const b = i / 8 * PI * 2 + t / 1600; line(x, `M${p.x + cos(b) * 30} ${y + sin(b) * 30}L${p.x + cos(b) * (36 + 20 * u)} ${y + sin(b) * (36 + 20 * u)}`, '#ffe8b4', 2, f * u * 0.75); } P(x, 'm18akari', p.x, y, 54 * pop(t, 20), { a: f, r: sin(t / 300) * 0.06 }); },
  }],

  // ═════════════ ほころび ═════════════
  m18r_draft: ['clothbreath', 'cyan', { bg: HO, h: 660, len: 1440, r: 36, bits: 'm16kaze', bc: '#e4eef8' }, {
    ...plain(0.18),
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 128, 40), u = easeIn(seg(t, 300, c.hit)), v = seg(t, c.hit + 160, c.hit + 520); P(x, 'm18saki', A[0], A[1], 88 * pop(t, 20), { a: f }); if (u > 0 && v < 1) for (let i = -2; i < 3; i++) { const q = `M${A[0] + i * 3} ${A[1]}Q${(A[0] + p.x) / 2 + i * 9 + sin(t / 90 + i) * 4} ${(A[1] + p.y) / 2} ${lerp(A[0], p.x, u) + i * 5} ${lerp(A[1], p.y - 4, u)}`; line(x, q, '#5c7490', 5, (1 - v) * 0.4); line(x, q, i ? '#c4dcec' : '#ffffff', i ? 2 : 3.2, 1 - v); } impact(x, t, c, imp(c)); },
  }],
  m18r_flap: ['sailflap', 'white', { bg: HO, h: 700, len: 1500, r: 28, bits: 'm18nuno', bc: '#ece4d4' }, {
    ...plain(0.14),
    f(x, t, c) { const Y = c.C.y, f = fin(t, c), u = easeInOut(seg(t, 160, c.hit + 80)), v = seg(t, c.hit + 200, c.hit + 560); if (u > 0 && v < 1) { const y = lerp(-30, Y - 2, u), w = (k) => sin(t / 90 + k * 1.1) * 8; let d = `M-30 ${y - 44}`; for (let i = 0; i <= 10; i++) d += `L${i * 31 - 27} ${y - 44 + w(i) * 0.4}`; let e = ''; for (let i = 10; i >= 0; i--) e += `L${i * 31 - 27} ${y + w(i)}`; line(x, `${d}${e}Z`, '#8c98ac', 5, (1 - v) * 0.6); for (let k = 0; k < 9; k++) { let q = ''; for (let i = 0; i <= 10; i++) q += `${i ? 'L' : 'M'}${i * 31 - 27} ${y - 44 + k * 5.4 + w(i) * (0.4 + k * 0.07)}`; line(x, q, k % 3 ? '#ece4d4' : '#d0c8b8', 6.4, (1 - v) * 0.92); } } impact(x, t, c, imp(c)); breeze(x, t, c, Y - 70, Y + 16, 200, 10); },
  }],
  m18r_gasp: ['ripgasp', 'purple', { bg: HO, h: 760, len: 1480 }, {
    ...plain(0.24),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58), u = easeInOut(seg(t, 140, 1000)); P(x, 'm18saki', cx, cy, lerp(74, 116, u) * pop(t, 20), { a: f }); for (let i = 0; i < 16; i++) { const k = (seg(t, 0, 1480) * 2.2 + hash(i)) % 1, b = hash(i * 3) * PI * 2, R = lerp(130, 10, k); line(x, `M${cx + cos(b) * R} ${cy + sin(b) * R * 0.6}L${cx + cos(b) * (R + 16)} ${cy + sin(b) * (R + 16) * 0.6}`, '#dce8f4', 1.8, sin(k * PI) * 0.8 * f); } },
  }],
  m18r_rip: ['sailrip', 'white', { bg: HO, h: 700, len: 1560 }, {
    ...plain(0.2),
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, u = easeIn(seg(t, 200, 680)), g = 4 + 12 * easeOut(seg(t, 640, 1000)); let a = '', b = ''; for (let i = 0; i <= 14; i++) { const k = i / 14; if (k > u) break; const px = lerp(262, -8, k), y = lerp(28, Y - 6, k) + (i % 2 ? 6 : -6), w = g * sin(Math.min(1, k + 0.1) * PI); a += `${i ? 'L' : 'M'}${px} ${y - w}`; b += `${i ? 'L' : 'M'}${px} ${y + w}`; } if (a.includes('L')) { line(x, a, '#141c30', 10, f); line(x, b, '#141c30', 10, f); line(x, a, '#f4ecdc', 3, f); line(x, b, '#f4ecdc', 3, f); } breeze(x, t, c, Y - 80, Y + 18, 420, 14); bits(x, t, 'm18nuno', 660, 128, Y - 40, 7, { r: 90, s: 18 }); },
  }],
  m18r_tear: ['newtear', 'purple', { bg: HO, h: 560, len: 1360 }, {
    ...plain(0.16),
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58), v = seg(t, 160, 520); for (let i = 0; i < 6; i++) { const px = cx - 40 + i * 16, q = seg(t, 160 + i * 50, 560 + i * 50); if (q < 1) { line(x, `M${px - 5} ${cy - 5 + q * 40}L${px + 5} ${cy + 5 + q * 40}M${px + 5} ${cy - 5 + q * 40}L${px - 5} ${cy + 5 + q * 40}`, THREAD, 2.2, (1 - q) * f); } } P(x, 'm18saki', cx, cy, 104 * Math.max(0.01, back(v)), { a: f * v }); },
  }],
  m18r_hold: ['holdhem', 'gold', { bg: HO, h: 620, len: 1380 }, {
    ...plain(0.16),
    f(x, t, c) { const f = fin(t, c), p = c.F || c.C, u = easeOut(seg(t, 120, 460)), k = sin(t / 110) * 1.2 * u; P(x, 'm18fuchi', p.x + k, p.y - 34 + (1 - u) * 24, 92 * pop(t, 20), { a: f }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(x, `M${p.x + s * (52 + i * 5)} ${p.y - 48 + i * 11}L${p.x + s * (60 + i * 5 + 6 * u)} ${p.y - 51 + i * 11}`, '#fff0c8', 2, f * u * 0.8); breeze(x, t, c, p.y - 74, p.y - 4, 240, 7); },
  }],
  m18r_letgo: ['letgo', 'cyan', { bg: HO, h: 560, len: 1240 }, {
    ...plain(0.12),
    f(x, t, c) { const f = fin(t, c), p = c.F || c.C, u = easeInOut(seg(t, 160, 800)); P(x, 'm18nuno', p.x + u * 20, p.y - 30 - u * 34, 62 * pop(t, 20), { a: f * (1 - u * 0.5), r: u * 0.5 }); breeze(x, t, c, p.y - 70, p.y - 10, 160, 6); },
  }],
};

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
const HI = 'c18c_hikui', KO = 'c18c_hokorobi';
export const M18_STAR = {
  m18_ts_patch: ['c18c_tsugi', '全身（かぶさる）と当て布'], m18_ts_roll: ['c18c_tsugi', '全身（転がる）'], m18_ik_snap: ['c18c_itokiri', '全身と切れる糸'], m18_ik_ball: ['c18c_itokiri', '全身と糸玉'],
  m18_yn_run: ['c18c_yonabe', '全身（走ってもどる）とぬい目'], m18_yn_hem: ['c18c_yonabe', '全身と針の通った跡'], m18_te_pour: ['c18c_sakasa', '全身（回る）と雨'], m18_te_drip: ['c18c_sakasa', '全身と重いしずく'],
  m18_nz_spin: ['c18c_nezu', '全身と長いしっぽ'], m18_nz_knot: ['c18c_nezu', '全身と結んだ綱'], m18_nk_ember: ['c18c_nuke', '全身と名残の明かり'], m18_nk_shade: ['c18c_nuke', '全身と足元の輪'],
  m18h_edge: [HI, '片方の羽'], m18h_window: [HI, '羽と窓の灯'], m18h_draft: [HI, '羽と波打つ帆'], m18h_lost: [HI, '二つの灯の間の羽'], m18h_raise: [HI, 'かかげた灯'],
  m18r_draft: [KO, '裂け目と細い風'], m18r_flap: [KO, 'ひるがえる布'], m18r_gasp: [KO, '開く裂け目'], m18r_rip: [KO, '走る裂け目'], m18r_tear: [KO, 'ほどける糸と裂け目'], m18r_hold: [KO, 'つかんだふち'], m18r_letgo: [KO, 'はなれる布'],
};
const HEAVY = { m18_ts_patch: 'smash', m18_ik_snap: 'smash', m18_yn_run: 'smash', m18_nz_spin: 'smash', m18h_edge: 'smash', m18r_flap: 'smash', m18r_rip: 'smash' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M18)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M18_STAR[id][0]) });
export const m18Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m18Ids = () => [...DEF.keys()];
