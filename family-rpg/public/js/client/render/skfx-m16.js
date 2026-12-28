// 第6部 第1章 第1幕「鳥のいない朝」: 魔物の 自分だけの 技（m18_）・錨鳴らし（m18i_）・船呑み（m18n_）の えんしゅつ ※ ネタバレ注意
// （絵だけ。しくみは skfx-m15.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない・ちかちか させない
// ・ボスの 技では 体を もう 1つ かかない（いかり・鎖・あご・風・鐘だけ）。船呑みは「吸う」だけ（はく 風は かかない）
import {
  PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, line, glow, ring, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m16-props.js';
import { withStar } from './skfx-m1.js';
import { fin, imp, heal, pop, from, BR, Q, targets, footY, dim, gust, idle0, bits, waves } from './skfx-m15-kit.js';

const SH = 'm16hama', SY = 'm16yama', ST = 'm16itadaki';
// 弧を かく 斬りの 線
const slash = (x, t, a0, x0, y0, x1, y1, col = '#e8f4fc', w = 4) => { const u = easeOut(seg(t, a0, a0 + 150)), v = seg(t, a0 + 170, a0 + 420); if (u > 0 && v < 1) { const d = `M${x0} ${y0}L${lerp(x0, x1, u)} ${lerp(y0, y1, u)}`; line(x, d, '#182438', w + 3, (1 - v) * 0.6); line(x, d, col, w * (1 - v * 0.6), 1 - v); } };
// 口へ 集まる 風（まわりから 1点へ）
const suck = (x, t, a0, a1, cx, cy, n, a = 1) => { for (let i = 0; i < n; i++) { const q = a0 + hash(i) * (a1 - a0 - 520), v = seg(t, q, q + 520), b = hash(i * 3) * PI * 2, R = 150 * (0.7 + hash(i * 7) * 0.5); if (v <= 0 || v >= 1) continue; const at = (k) => { const r = R * (1 - k) ** 1.4, s = b + k * 1.1; return `${(cx + cos(s) * r).toFixed(1)} ${(cy + sin(s) * r * 0.72).toFixed(1)}`; }; line(x, `M${at(v)}L${at(Math.min(1, v + 0.12))}`, i % 3 ? '#cfe4ec' : '#f4fbff', 2 + v, sin(v * PI) * 0.8 * a); } };
// 鎖（2点の 間に 輪を ならべる）
const chain = (x, x0, y0, x1, y1, a, sag = 0, s = 24) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 17)); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, px = lerp(x0, x1, u), py = lerp(y0, y1, u) + sin(u * PI) * sag; P(x, 'm16kusari', px, py, s, { a, r: Math.atan2(y1 - y0 + cos(u * PI) * sag * PI, x1 - x0) }); } };
const foeBody = (x, t, c, prop) => { bg(x, t, c); idle0(x, t, c, prop); };
const allyBody = (x, t, c, prop, k = 0.16) => { bg(x, t, c); dim(x, t, c, k); if (!c.foe) BR(x, c, prop, 128, 50 + sin(t / 260) * 3, 80 * pop(t, 0), { t, a: fin(t, c) }); };

export const M16 = {
  // ───── はぐれ凧 ─────
  m18_tk_dive: ['kitedive', 'white', { bg: SH, h: 720, len: 1480, r: 32, bits: 'm16nuno', bc: '#cfc8b4' }, {
    u(x, t, c) { foeBody(x, t, c, 'm16tako'); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), u = easeInOut(seg(t, 160, 420)), k = easeIn(seg(t, 470, c.hit)), v = seg(t, c.hit + 400, c.hit + 640), hx = lerp(A[0], p.x - 30, u), hy = lerp(A[1], -6, u), px = lerp(hx, p.x, k), py = lerp(hy, p.y - 12, k), o = { a: 1 - v, r: k > 0 ? 0.7 * k : -0.24 * u }; if (t > 160 && v < 1) (c.foe ? P(x, 'm16tako', px, py, 58, o) : Q(x, c, 'm16tako', px, py, 78, { t, ...o })); if (k > 0) for (let i = 0; i < 3; i++) line(x, `M${px - 10 + i * 10} ${py - 58}L${px - 6 + i * 6} ${py - 22}`, '#e8f4fc', 2, 0.6 * (1 - v) * k); impact(x, t, c, imp(c)); slash(x, t, c.hit, p.x - 34, p.y - 40, p.x + 30, p.y + 18); },
  }],
  m18_tk_read: ['kiteread', 'cyan', { bg: SH, h: 680, len: 1520, i: 'sword', ic: '#d8f0f8', rise: 'm16kaze', rc: '#d8f0f8' }, {
    u(x, t, c) { allyBody(x, t, c, 'm16tako'); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), A = from(c, 128, 40); line(x, `M${A[0]} ${A[1]}Q${128 + sin(t / 240) * 24} ${(A[1] + Y) / 2} 128 ${Y}`, '#e8e0c8', 1.4, 0.8 * f * seg(t, 100, 300)); for (let i = 0; i < 4; i++) { const v = seg(t, 200 + i * 150, 900 + i * 150); if (v > 0 && v < 1) P(x, 'm16kaze', lerp(-10, 266, v), Y - 18 - i * 15 + sin(v * 7) * 5, 30, { a: sin(v * PI) * 0.8 }); } heal(x, t, c); },
  }],
  // ───── 文くらげ ─────
  m18_fm_ink: ['inkspread', 'blue', { bg: SH, h: 760, len: 1540, r: 30, bits: 'm16sumi', bc: '#24344c' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); BR(x, c, 'm16fumi', 128, 52 + sin(t / 300) * 4, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const A = from(c, 128, 60), xs = targets(c), Y = c.C.y; for (let i = 0; i < 15; i++) { const v = seg(t, 220 + i * 24, 800 + i * 24), tx = xs[i % xs.length] + (hash(i) - 0.5) * 60; if (v > 0 && v < 1) P(x, 'm16sumi', lerp(A[0], tx, easeOut(v)), lerp(A[1], Y, v * v), 14 + v * 26, { a: sin(v * PI) * 0.9, r: i }); } for (const px of xs) { const u = easeOut(seg(t, c.hit - 60, c.hit + 400)), w = 1 - seg(t, c.hit + 420, c.hit + 740); if (u > 0) P(x, 'm16sumi', px, Y + 4, 74 * u, { a: 0.6 * w, sy: 0.3 }); } impact(x, t, c, imp(c)); },
  }],
  m18_fm_light: ['letterlight', 'gold', { bg: SH, h: 680, len: 1560, i: 'heart', ic: '#ffe8c0', rise: 'heart', rc: '#ffe0b0' }, {
    u(x, t, c) { allyBody(x, t, c, 'm16fumi', 0.22); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), xs = [38, 98, 158, 218]; xs.forEach((px, i) => { const u = easeOut(seg(t, 140 + i * 90, 760 + i * 90)), py = Math.max(24, lerp(Y - 104, Y - 44, u)); if (u <= 0) return; glow(x, px, py, 30, '#ffe4b0', 0.4 * f * u); P(x, 'm16tegami', px + sin(t / 340 + i) * 3, py, 36, { a: f * Math.min(1, u * 3), r: sin(t / 420 + i) * 0.12 }); }); heal(x, t, c); },
  }],
  // ───── 帆まとい ─────
  m18_ho_rend: ['sailrend', 'white', { bg: SH, h: 560, len: 1440, r: 28, bits: 'm16nuno', bc: '#cfc8b4' }, {
    u(x, t, c) { foeBody(x, t, c, 'm16ho'); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), u = easeInOut(seg(t, 160, c.hit - 20)), v = seg(t, c.hit + 460, c.hit + 680), px = lerp(A[0], p.x - 6, u), py = lerp(A[1], p.y - 14, u) - sin(u * PI) * 22, o = { a: 1 - v, r: -0.2 + u * 0.3 }; if (t > 160 && v < 1) (c.foe ? P(x, 'm16ho', px, py, 58, o) : Q(x, c, 'm16ho', px, py, 78, { t, ...o })); impact(x, t, c, imp(c)); for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) slash(x, t, c.hit + k * 200 + i * 24, p.x + (k ? 32 : -32) + i * 6, p.y - 38 + i * 9, p.x + (k ? -26 : 26) + i * 6, p.y + 8 + i * 9, '#e8f4fc', 3); },
  }],
  m18_ho_run: ['windpack', 'cyan', { bg: SH, h: 740, len: 1540, r: 30, bits: 'm16nuno', bc: '#d4ecf0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.1); BR(x, c, 'm16ho', lerp(40, 128, easeOut(seg(t, 0, 400))), 54, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const A = from(c, 128, 58), Y = c.C.y; for (let i = 0; i < 6; i++) { const v = seg(t, 240 + i * 70, 900 + i * 70), s = i % 2 ? -1 : 1; if (v > 0 && v < 1) P(x, 'm16kemono', lerp(A[0] - s * 40, 128 + s * 150, v), lerp(A[1], Y - 4, Math.min(1, v * 1.5)) - Math.abs(sin(v * PI * 4)) * 9, 52, { a: sin(v * PI) * 0.95, sx: s }); } gust(x, t, c, A, 300, 16, ['#ffffff', '#cfe4ec', '#a4c4d0'], { gap: 20, r: 18 }); impact(x, t, c, imp(c)); },
  }],
  // ───── 竜骨食い ─────
  m18_kl_bore: ['keelbite', 'orange', { bg: SY, h: 660, len: 1460, r: 36, bits: 'm16ita', bc: '#7c5c44', dust: '#8c7c68' }, {
    u(x, t, c) { foeBody(x, t, c, 'm16keel'); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, 180, c.hit)), v = seg(t, c.hit + 440, c.hit + 660), px = lerp(A[0], p.x - 26, u), py = lerp(A[1], p.y - 6, u) + sin(u * 14) * 5 * (1 - u), o = { a: 1 - v, r: sin(u * 14) * 0.12 }; if (t > 180 && v < 1) (c.foe ? P(x, 'm16keel', px, py, 60, o) : Q(x, c, 'm16keel', px, py, 80, { t, ...o })); impact(x, t, c, imp(c)); bits(x, t, 'm16ita', c.hit, p.x, p.y, 7, { r: 56, s: 24 }); },
  }],
  m18_kl_coil: ['armorcoil', 'gold', { bg: SY, h: 700, len: 1520, i: 'shield', ic: '#e0cca0', rise: 'shield', rc: '#e0cca0' }, {
    u(x, t, c) { allyBody(x, t, c, 'm16keel'); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), u = easeInOut(seg(t, 160, 900)); for (let i = 0; i < 18; i++) { const k = i / 18; if (k > u) break; const b = -PI * 0.95 + k * PI * 1.9 + PI; line(x, `E${128 + cos(b) * 112} ${Y + 2 + sin(b) * 15} 9 7`, '#161c28', 6, 0.8 * f); line(x, `E${128 + cos(b) * 112} ${Y + 2 + sin(b) * 15} 9 7`, i % 2 ? '#8c7460' : '#b8a484', 3.4, f); } heal(x, t, c); },
  }],
  // ───── さまよう船首像 ─────
  m18_zo_song: ['shipcall', 'gold', { bg: SY, h: 780, len: 1580, r: 28, bits: 'note', bc: '#f0e4c0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); BR(x, c, 'm16zou', 128, 52, 82 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 46), Y = c.C.y; for (let i = 0; i < 6; i++) { const v = seg(t, 160 + i * 110, 1000 + i * 110); if (v > 0 && v < 1) ring(x, cx, lerp(cy, Y, v), 14 + v * 130, i % 2 ? '#fff4d0' : '#c8b480', sin(v * PI) * 0.7, { sy: 0.34 }); } impact(x, t, c, imp(c)); },
  }],
  m18_zo_calm: ['harborsong', 'gold', { bg: SY, h: 700, len: 1580, i: 'heart', ic: '#ffe8c0', rise: 'note', rc: '#ffe0b0' }, {
    u(x, t, c) { allyBody(x, t, c, 'm16zou', 0.24); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); [44, 100, 156, 212].forEach((px, i) => { const u = seg(t, 160 + i * 130, 460 + i * 130), y = Math.max(24, Y - 56); glow(x, px, y - 2, 22 * u, '#ffcf88', 0.55 * f); line(x, `M${px} ${y + 4}L${px} ${y - 4}`, '#fff0c8', 2.4, u * f); line(x, `M${px - 12} ${Y + 8}L${px + 12} ${Y + 8}`, '#ffcf88', 1.6, 0.5 * u * f); }); heal(x, t, c); },
  }],
  // ───── 姿なき船長 ─────
  m18_sn_blade: ['wakethrust', 'white', { bg: SY, h: 540, len: 1460, r: 26, bits: 'star', bc: '#d0dce4' }, {
    u(x, t, c) { foeBody(x, t, c, 'm16sencho'); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 46, 60), u = easeOut(seg(t, 160, c.hit - 40)); if (u > 0 && t < c.hit + 640) P(x, 'm16ken', lerp(A[0], p.x - 44, u), lerp(A[1], p.y - 26, u), 82, { a: f * (1 - seg(t, c.hit + 440, c.hit + 640)), r: PI * 0.62 }); for (let i = 0; i < 3; i++) slash(x, t, c.hit + i * 180, p.x - 48, p.y - 26 + i * 14, p.x + 46, p.y - 30 + i * 18, '#e4f0f8', 3); impact(x, t, c, imp(c)); },
  }],
  m18_sn_chart: ['chartcourse', 'gold', { bg: SY, h: 700, len: 1560, i: 'sword', ic: '#f0dca0', rise: 'staff', rc: '#f0dca0' }, {
    u(x, t, c) { allyBody(x, t, c, 'm16sencho'); },
    f(x, t, c) { const f = fin(t, c), u = back(seg(t, 120, 460)), k = seg(t, 480, 1000), Y = Math.max(74, footY(c)); P(x, 'm16chizu', 128, Y - 40, 92 * Math.max(0.01, u), { a: f }); if (k > 0) { const pt = [[92, -34], [112, -52], [134, -38], [160, -54]], n = k * 3; for (let i = 0; i < 3; i++) { const q = Math.max(0, Math.min(1, n - i)); if (q > 0) line(x, `M${pt[i][0]} ${Y + pt[i][1]}L${lerp(pt[i][0], pt[i + 1][0], q)} ${Y + lerp(pt[i][1], pt[i + 1][1], q)}`, '#c8483c', 2.6, f); } } heal(x, t, c); },
  }],

  // ═════════════ 錨鳴らし ═════════════
  m18i_claw: ['anchorhook', 'white', { bg: SY, h: 560, len: 1400, r: 34, bits: 'm16ita', bc: '#7c5c44', dust: '#8c7c68' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 128, 40), u = easeIn(seg(t, 140, c.hit)), v = easeInOut(seg(t, c.hit + 220, c.hit + 560)), px = lerp(lerp(A[0], p.x + 8, u), A[0], v), py = lerp(lerp(A[1], p.y - 16, u), A[1], v); chain(x, A[0], A[1] - 8, px, py - 22, 0.95 * f, 10 * (1 - u)); P(x, 'm16ikari', px, py, 66, { a: f * (1 - v * 0.6), r: lerp(1.4, 0.3, u) - v * 0.6 }); impact(x, t, c, imp(c)); },
  }],
  m18i_chain: ['chainsweep', 'white', { bg: SY, h: 700, len: 1500, r: 28, bits: 'm16ita', bc: '#7c5c44', dust: '#8c7c68' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 44), Y = c.C.y, u = easeInOut(seg(t, 200, 980)), b = lerp(PI * 1.04, -PI * 0.04, u), ex = cx + cos(b) * 150, ey = cy + sin(b) * (Y - cy); if (t > 140) chain(x, cx, cy, ex, ey, f * seg(t, 140, 260) * (1 - seg(t, 1040, 1200)), 12); for (let i = 0; i < 8; i++) { const a0 = 300 + i * 74, v = seg(t, a0, a0 + 460), px = 12 + i * 33; if (v > 0 && v < 1) P(x, 'm16ita', px, Y + 6 - sin(v * PI) * 34, 28, { a: 1 - v * v, r: v * 4 + i }); } impact(x, t, c, imp(c)); },
  }],
  m18i_toll: ['anchortoll', 'dark', { bg: SY, h: 800, len: 1600, r: 28, bits: 'm16kaze', bc: '#a4b0b8' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 52), k = sin(t / 90) * 0.05 * (1 - seg(t, 300, 1100)); P(x, 'm16ikari', cx, cy, 84 * pop(t, 40), { a: f, r: k }); waves(x, t, 240, cx, cy + 14, 3, '#a4b0b8', { r: 170, sy: 0.5 }); waves(x, t, 640, 128, c.C.y + 8, 4, '#6c7c94', { r: 170, sy: 0.24 }); impact(x, t, c, imp(c)); },
  }],
  // 下ろす: どん（床が 沈む）
  m18i_drop: ['anchordrop', 'white', { bg: SY, h: 520, len: 1420 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.14); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 70), u = easeIn(seg(t, 160, 520)), Y = cy + 34, py = lerp(cy - 70, Y - 26, u); chain(x, cx, cy - 96, cx, py - 26, f * 0.95); P(x, 'm16ikari', cx, py, 78, { a: f }); if (t > 520) { waves(x, t, 520, cx, Y, 3, '#c8bca4', { r: 130, sy: 0.24 }); bits(x, t, 'm16ita', 520, cx, Y - 4, 8, { r: 74, s: 26 }); } },
  }],
  // 下ろした まま、鎖だけが 走る
  m18i_drag: ['chainlash', 'white', { bg: SY, h: 640, len: 1420, r: 26, bits: 'm16ita', bc: '#7c5c44', dust: '#8c7c68' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60), Y = c.C.y; for (const s of [-1, 1]) { const u = easeOut(seg(t, 200 + (s > 0 ? 120 : 0), 640 + (s > 0 ? 120 : 0))), v = seg(t, 860, 1100); if (u > 0) chain(x, cx + s * 14, cy + 16, cx + s * (14 + 124 * u), lerp(cy + 16, Y + 2, u) + sin(t / 50) * 2 * (1 - v), f * (1 - v), sin(t / 60) * 5); } impact(x, t, c, imp(c)); },
  }],
  // 引き上げる: 鎖が 張って、胸元が 開く
  m18i_lift: ['anchorlift', 'gold', { bg: SY, h: 760, len: 1560 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.18); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 66), u = easeInOut(seg(t, 240, 1060)), st = u + sin(u * PI * 6) * 0.03, py = lerp(cy + 26, cy - 56, st); for (const s of [-1, 1]) chain(x, cx + s * 58, cy - 72, cx + s * 4, py - 24, f * 0.95); P(x, 'm16ikari', cx, py, 78, { a: f, r: sin(t / 200) * 0.05 }); bits(x, t, 'm16ita', 320, cx, cy + 36, 5, { r: 40, s: 18, gap: 60 }); glow(x, cx, cy + 6, 46 * seg(t, 700, 1150), '#ffcf70', 0.6 * f); if (t > 900) P(x, 'bang', cx + 46, cy - 8, 30 * pop(t, 900), { a: f, c: '#ffd84a' }); },
  }],
  // 振り下ろす: 全部の 重さ
  m18i_swing: ['anchorfall', 'orange', { bg: SY, h: 620, len: 1560, r: 42, bits: 'm16ita', bc: '#7c5c44', dust: '#a89880' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, A = from(c, 128, 20), u = easeIn(seg(t, 260, c.hit)), px = lerp(A[0], 128, u), py = lerp(A[1] - 40, Y - 26, u); if (u > 0) for (const s of [-1, 0, 1]) line(x, `M${px + s * 26} ${py - 100 * u}L${px + s * 22} ${py - 34}`, '#ffe0b0', 3, 0.5 * u * (1 - seg(t, c.hit, c.hit + 200))); P(x, 'm16ikari', px, py, 112, { a: f * seg(t, 60, 260), r: (1 - u) * -0.5 }); impact(x, t, c, imp(c)); if (t > c.hit) { waves(x, t, c.hit, 128, Y + 8, 4, '#ffd8a0', { r: 180, sy: 0.24 }); bits(x, t, 'm16ita', c.hit, 128, Y, 14, { r: 120, s: 28 }); } },
  }],

  // ═════════════ 船呑み ═════════════
  m18n_bite: ['jawclose', 'white', { bg: ST, h: 560, len: 1420, r: 38, bits: 'm16ita', bc: '#7c5c44' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); },
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit + 360, c.hit + 640), a = f * (1 - v) * seg(t, 60, 220), d = lerp(56, 13, u) + v * 24; P(x, 'm16ago', p.x, p.y - 12 - d, 140, { a }); P(x, 'm16ago', p.x, p.y - 4 + d * 0.8, 140, { a, sy: -0.8 }); impact(x, t, c, imp(c)); },
  }],
  m18n_mast: ['mastfall', 'orange', { bg: ST, h: 740, len: 1540, r: 30, bits: 'm16ita', bc: '#7c5c44', dust: '#8c7c68' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y; for (let i = 0; i < 6; i++) { const a0 = 180 + i * 90, u = easeIn(seg(t, a0, a0 + 460)), w = seg(t, a0 + 460, a0 + 800), px = 18 + ((i * 97) % 220); if (u > 0 && w < 1) P(x, 'm16hashira', px + u * 14, lerp(-40, Y - 14, u) - sin(w * PI) * 16, 98, { a: f * (1 - w), r: i + u * 1.6 + w * 0.5 }); } impact(x, t, c, imp(c)); },
  }],
  m18n_growl: ['bellybell', 'dark', { bg: ST, h: 800, len: 1620, r: 28, bits: 'm16kaze', bc: '#a4b0b8' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.34); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58); [-1, 0, 1].forEach((k, i) => P(x, 'm16kane', cx + k * 46, cy + Math.abs(k) * 8, (k ? 40 : 58) * pop(t, 60 + i * 70), { a: f * 0.9, r: sin(t / 170 + i * 1.4) * 0.3 * (1 - seg(t, 900, 1500)) })); waves(x, t, 260, cx, cy + 16, 5, '#a89868', { r: 180, sy: 0.4 }); impact(x, t, c, imp(c)); },
  }],
  // 吸い始める（前ぶれ）: 風が ゆっくり 口へ 向きを 変える
  m18n_air: ['airturn', 'cyan', { bg: ST, h: 800, len: 1640 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.18); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58), k = easeInOut(seg(t, 200, 1200)); x.save(); x.globalAlpha *= f * 0.8 * k; x.fillStyle = '#060a14'; x.beginPath(); x.ellipse(cx, cy, 46 * k, 26 * k, 0, 0, 7); x.fill(); x.restore(); suck(x, t, 80, 1500, cx, cy, 26, f); for (let i = 0; i < 4; i++) { const v = seg(t, 200 + i * 180, 1000 + i * 180); if (v > 0 && v < 1) P(x, 'm16nuno', lerp(i % 2 ? 250 : 6, cx, easeIn(v)), lerp(120 - i * 26, cy, v), 26 * (1 - v * 0.6), { a: sin(v * PI), r: v * 5 }); } },
  }],
  // 引き寄せ: 床の 物ごと 口へ
  m18n_breath: ['swallowwind', 'cyan', { bg: ST, h: 700, len: 1700 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.24); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 56), k = easeOut(seg(t, 60, 420)); x.save(); x.globalAlpha *= f * 0.92; x.fillStyle = '#04070f'; x.beginPath(); x.ellipse(cx, cy, 62 * k, 38 * k, 0, 0, 7); x.fill(); x.restore(); suck(x, t, 40, 1500, cx, cy, 48, f); for (let i = 0; i < 12; i++) { const a0 = 160 + i * 74, v = seg(t, a0, a0 + 620), b = hash(i * 5) * PI * 2; if (v > 0 && v < 1) P(x, ['m16ita', 'm16nuno', 'm16hashira', 'm16tegami'][i % 4], cx + cos(b + v) * 160 * (1 - v) ** 1.3, cy + sin(b + v) * 100 * (1 - v) ** 1.3, 34 * (1 - v * 0.7), { a: sin(Math.min(1, v * 1.6) * PI * 0.5) * (1 - seg(v, 0.9, 1)), r: v * 6 + i }); } },
  }],
  m18n_hold: ['jawhold', 'dark', { bg: ST, h: 560, len: 1300 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.26); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 62), d = 13 + sin(t / 300) * 1.4; P(x, 'm16ago', cx, cy - d, 146 * pop(t, 20), { a: f }); P(x, 'm16ago', cx, cy + d * 0.8, 146 * pop(t, 20), { a: f, sy: -0.8 }); P(x, 'm16kane', cx, cy + 52, 34 * pop(t, 300), { a: f * 0.6, r: sin(t / 170) * 0.24 }); },
  }],
  // せきこむ（はく 風は 出さない。つかえた 帆柱だけ）
  m18n_cough: ['mastchoke', 'gold', { bg: ST, h: 560, len: 1360 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.14); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 62), k = sin(t / 60) * 3 * (1 - seg(t, 700, 1000)); P(x, 'm16ago', cx + k, cy - 26, 136 * pop(t, 20), { a: f }); P(x, 'm16hashira', cx + k, cy + 4, 84 * pop(t, 140), { a: f, r: 0.5 }); P(x, 'm16ago', cx + k, cy + 28, 136 * pop(t, 20), { a: f, sy: -0.8 }); if (t > 500) P(x, 'bang', cx + 60, cy - 30, 30 * pop(t, 500), { a: f, c: '#ffd84a' }); },
  }],
  // 命令: ふんばる（足もとの 板が 鳴り、風に さからって 一歩 もどる）
  m18n_brace: ['bracestep', 'cyan', { bg: ST, h: 620, len: 1380 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.14); },
    f(x, t, c) { const f = fin(t, c), p = c.F || c.C, Y = Math.min(p.y + 10, 128); for (let i = 0; i < 14; i++) { const a0 = 40 + i * 58, v = seg(t, a0, a0 + 420), px = p.x + (hash(i) - 0.5) * 120; if (v > 0 && v < 1) line(x, `M${lerp(px, lerp(px, 128, 0.4), v)} ${lerp(Y + 14, Y - 84, v)}L${lerp(px, lerp(px, 128, 0.4), v) + (128 - px) * 0.08} ${lerp(Y + 14, Y - 84, v) - 14}`, '#d8ecf4', 2, sin(v * PI) * 0.7 * f); } const u = easeOut(seg(t, 380, 820)); for (const s of [-1, 1]) { line(x, `M${p.x + s * 7} ${Y - 14}L${p.x + s * (7 + 6 * u)} ${Y - 14 + 20 * u}`, '#181c24', 7, 0.6 * u * f); line(x, `M${p.x + s * 7} ${Y - 14}L${p.x + s * (7 + 6 * u)} ${Y - 14 + 20 * u}`, '#b89c74', 3, u * f); } bits(x, t, 'm16ita', 560, p.x, Y, 5, { r: 34, s: 16 }); waves(x, t, 520, p.x, Y + 4, 3, '#d8ecf4', { r: 62, sy: 0.26 }); glow(x, p.x, Y - 22, 34 * u, '#c8e4f0', 0.4 * f); },
  }],
};

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
const IK = 'c18a_ikari', NO = 'c18a_funanomi';
export const M16_STAR = {
  m18_tk_dive: ['c18a_tako', '全身（落ちて来る）'], m18_tk_read: ['c18a_tako', '全身と糸・風'], m18_fm_ink: ['c18a_fumi', '全身と墨'], m18_fm_light: ['c18a_fumi', '全身と、光る手紙'],
  m18_ho_rend: ['c18a_ho', '全身（飛びかかる）と爪あと'], m18_ho_run: ['c18a_ho', '全身と、風の獣'], m18_kl_bore: ['c18a_keel', '全身（かみつく）'], m18_kl_coil: ['c18a_keel', '全身と、巻いた体'],
  m18_zo_song: ['c18a_zou', '全身と歌の輪'], m18_zo_calm: ['c18a_zou', '全身と港の明かり'], m18_sn_blade: ['c18a_sencho', '全身と細剣'], m18_sn_chart: ['c18a_sencho', '全身と海図'],
  m18i_claw: [IK, '鎖といかり'], m18i_chain: [IK, '振り回す鎖'], m18i_toll: [IK, '鳴るいかり'], m18i_drop: [IK, '落ちるいかり'], m18i_drag: [IK, '張った鎖'], m18i_lift: [IK, '上がるいかり'], m18i_swing: [IK, '大きないかり'],
  m18n_bite: [NO, '上下のあご'], m18n_mast: [NO, '折れた帆柱'], m18n_growl: [NO, '船の鐘'], m18n_air: [NO, '開く口と風'], m18n_breath: [NO, '口へ飛ぶ物'], m18n_hold: [NO, '閉じたあご'], m18n_cough: [NO, 'つかえた帆柱'], m18n_brace: [NO, '風と足もと'],
};
const HEAVY = { m18_tk_dive: 'smash', m18_kl_bore: 'smash', m18i_claw: 'smash', m18i_drop: 'smash', m18i_swing: 'smash', m18n_bite: 'smash', m18n_mast: 'smash' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M16)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M16_STAR[id][0]) });
export const m16Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m16Ids = () => [...DEF.keys()];
