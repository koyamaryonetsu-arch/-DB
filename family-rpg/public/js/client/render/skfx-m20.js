// 第6部 第2章 第1幕: 魔物の 自分だけの 技（m20_）・ねこそぎ（m20n_）・ながあめ（m20a_）の えんしゅつ ※ ネタバレ注意
// （絵だけ。しくみは skfx-m19.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない・ちかちか させない（雷は 1回 おりて、ゆっくり 消える）
// ・ボスの 技では 体を もう 1つ かかない（ひげ・土・実・雲・しずくだけ）
import {
  PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, line, glow, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m20-props.js';
import './skfx-m20-mons.js';
import { withStar } from './skfx-m1.js';
import { fin, imp, heal, pop, from, BR, Q, targets, footY, dim, idle0, bits, waves } from './skfx-m15-kit.js';

const TA = 'm20tane', AN = 'm20ana', AM = 'm20ame';
const foeBody = (x, t, c, prop) => { bg(x, t, c); idle0(x, t, c, prop); };
const allyBody = (x, t, c, prop, k = 0.14) => { bg(x, t, c); dim(x, t, c, k); if (!c.foe) BR(x, c, prop, 128, 50 + sin(t / 260) * 3, 80 * pop(t, 0), { t, a: fin(t, c) }); };
const topBody = (x, t, c, prop, k = 0.2, o = {}) => { bg(x, t, c); dim(x, t, c, k); BR(x, c, prop, 128, 50, 80 * pop(t, 0), { t, a: fin(t, c), ...o }); };
const body = (x, t, c, prop, px, py, s, o) => (c.foe ? P(x, prop, px, py, s * 0.78, o) : Q(x, c, prop, px, py, s, { t, ...o }));
const plain = (k) => ({ u(x, t, c) { bg(x, t, c); dim(x, t, c, k); } });
const lunge = (x, t, c, prop, a0, o = {}) => { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, a0, c.hit)), v = seg(t, c.hit + 420, c.hit + 660), px = lerp(A[0], p.x - 22, u), py = lerp(A[1], p.y - 10, u) - sin(u * PI) * (o.up ?? 20); if (v < 1) body(x, t, c, prop, px, py, 74, { a: 1 - v, r: (o.r ?? 0) * u }); };
// まん中から まわりへ 飛ぶ 物
const burst = (x, t, c, prop, a0, cx, cy, n, s, o = {}) => { for (let i = 0; i < n; i++) { const u = seg(t, a0 + (i % 5) * 26, a0 + (o.len || 640) + (i % 5) * 26); if (u <= 0 || u >= 1) continue; const b = PI * ((o.b0 ?? 0.04) + (o.b1 ?? 0.92) * (i + 0.5) / n), R = (o.R || 150) * easeOut(u); P(x, prop, cx + cos(b) * R, cy + sin(b) * R * 0.7 + u * u * (o.g ?? 26), s * (0.7 + hash(i * 7) * 0.6), { r: b + u * 5, a: Math.min(1, (1 - u) * 4) }); } };
// たてに 降る 雨（len 線の 長さ・w 太さ）
const rain = (x, t, a0, a1, n, len, w, a, col = '#d4ecf8', y1 = 150) => { const f = Math.min(seg(t, a0, a0 + 220), 1 - seg(t, a1 - 260, a1)); if (f <= 0) return; for (let i = 0; i < n; i++) { const u = (t / (620 - w * 60) + hash(i * 3)) % 1, px = hash(i * 7) * 276 - 10, y = lerp(-len, y1, u); line(x, `M${px} ${y}L${px - len * 0.06} ${y + len}`, col, w * (0.7 + hash(i) * 0.6), a * f); } };
// 水が よこへ 広がる（帯）
const flood = (x, t, a0, a1, Y, h, f) => { const u = easeOut(seg(t, a0, a1)); if (u <= 0) return; for (const [k, col, w] of [[0, '#3c7090', h], [-h * 0.34, '#8cc4dc', h * 0.5], [-h * 0.52, '#f0faff', 2.4]]) { let d = ''; for (let i = 0; i <= 16; i++) { const px = -20 + i * 18.5, y = Y + 14 + k - sin(i * 0.9 + t / 170) * 4 - sin(u * PI) * 6; d += `${i ? 'L' : 'M'}${px} ${lerp(160, y, u)}`; } line(x, d, col, w, f * 0.85); } };
const bolt = (x, X, y0, y1, seed, a, k = 1) => { let d = `M${X + (hash(seed) - 0.5) * 24} ${y0}`; const n = 7; for (let i = 1; i <= n; i++) d += `L${X + (i === n ? 0 : (hash(seed + i * 3) - 0.5) * 34)} ${lerp(y0, y1, i / n)}`; for (const [w, col] of [[9, '#2c2c5c'], [5.4, '#b8b4f4'], [2.2, '#fffbe8']]) line(x, d, col, w * k, a); };

export const M20 = {
  // ───── ひっつきジシ ─────
  m20_js_rush: ['burrrush', 'orange', { bg: TA, h: 660, len: 1460, r: 40, bits: 'm20toge', bc: '#e4cc94', dust: '#a49878' }, {
    u(x, t, c) { foeBody(x, t, c, 'm20jishi'); },
    f(x, t, c) { lunge(x, t, c, 'm20jishi', 120, { up: 8 }); const p = c.C; bits(x, t, 'm20toge', c.hit, p.x, p.y - 16, 7, { r: 62, s: 16 }); impact(x, t, c, imp(c)); },
  }],
  m20_js_shake: ['burrshake', 'gold', { bg: TA, h: 760, len: 1560, r: 26, bits: 'star', bc: '#e4cc94' }, {
    u(x, t, c) { topBody(x, t, c, 'm20jishi', 0.18, { r: sin(t / 60) * 0.12 * (1 - seg(t, 500, 900)) }); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 48); burst(x, t, c, 'm20toge', 240, cx, cy, 26, 22, { R: 156, len: 760 }); burst(x, t, c, 'm20tane', 420, cx, cy, 14, 15, { R: 130, len: 760 }); impact(x, t, c, imp(c)); },
  }],
  // ───── 葉まき虫 ─────
  m20_hm_wrap: ['leafwrap', 'green', { bg: TA, h: 720, len: 1560, i: 'shield', ic: '#d8ecb4', rise: 'm20ha', rc: '#d8ecb4' }, {
    u(x, t, c) { allyBody(x, t, c, 'm20hamaki'); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); [44, 100, 156, 212].forEach((px, i) => { const u = easeInOut(seg(t, 160 + i * 90, 760 + i * 90)); if (u <= 0) return; const r = 24; for (let k = 0; k < 4; k++) { const q = Math.max(0, Math.min(1, u * 4 - k)); if (q > 0) for (const [w, col, a] of [[11, '#34543a', 0.8], [8, k % 2 ? '#8cb45c' : '#6f9a4a', 0.95], [1.6, '#cfe0a0', 0.9]]) line(x, `M${px - r} ${Y - k * 13}Q${px - r + r * q} ${Y - 7 - k * 13} ${px - r + r * 2 * q} ${Y - 5 - k * 13}`, col, w, f * a); } }); heal(x, t, c); },
  }],
  m20_hm_thread: ['tubethread', 'green', { bg: TA, h: 640, len: 1440, r: 30, bits: 'star', bc: '#e8f0d4' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 58), f = fin(t, c), u = easeOut(seg(t, 200, c.hit)); body(x, t, c, 'm20hamaki', A[0], A[1], 78 * pop(t, 0), { a: f }); if (u > 0) { const ex = lerp(A[0] + 26, p.x, u), ey = lerp(A[1] - 4, p.y + 6, u), d = `M${A[0] + 26} ${A[1] - 4}Q${(A[0] + ex) / 2} ${Math.min(A[1], ey) - 26} ${ex} ${ey}`; line(x, d, '#4c5c44', 3.4, f * 0.6); line(x, d, '#fbf8ec', 1.6, f); } const k = easeOut(seg(t, c.hit - 60, c.hit + 300)); for (let i = 0; i < 4; i++) if (k * 4 > i) line(x, `E${p.x} ${p.y + 10 - i * 7} ${22 - i * 2} ${6 - i * 0.6}`, '#fbf8ec', 1.9, f); impact(x, t, c, imp(c)); },
  }],
  // ───── ころがり草 ─────
  m20_kg_roll: ['tumble', 'gold', { bg: TA, h: 640, len: 1440, r: 36, bits: 'm20kare', bc: '#e4cc94', dust: '#a49878' }, {
    u(x, t, c) { foeBody(x, t, c, 'm20kusa'); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, 120, c.hit)), v = seg(t, c.hit + 60, c.hit + 560), px = lerp(lerp(A[0], p.x, u), p.x + 120, v), py = lerp(A[1], p.y - 8, u) - Math.abs(sin(u * PI * 2)) * 16 - sin(v * PI) * 22; if (t > 120 && v < 1) body(x, t, c, 'm20kusa', px, py, 74, { a: 1 - v, r: (u + v) * PI * 3 }); impact(x, t, c, imp(c)); },
  }],
  m20_kg_twig: ['twigrain', 'orange', { bg: TA, h: 760, len: 1560, r: 26, bits: 'star', bc: '#e4cc94', dust: '#a49878' }, {
    u(x, t, c) { topBody(x, t, c, 'm20kusa', 0.18, { r: t / 300 }); },
    f(x, t, c) { const Y = c.C.y; for (let i = 0; i < 24; i++) { const u = easeIn(seg(t, 180 + (i % 8) * 60, 700 + (i % 8) * 60)), v = seg(t, 1000, 1350); if (u > 0 && v < 1) P(x, 'm20kare', hash(i * 3) * 262 - 3, lerp(-26, Y + 8 - hash(i) * 14, u), 30, { r: i + u * 3, a: 1 - v }); } impact(x, t, c, imp(c)); },
  }],
  // ───── たまりざや ─────
  m20_tm_burst: ['podburst', 'gold', { bg: TA, h: 700, len: 1520, r: 30, bits: 'star', bc: '#f0e4a4' }, {
    u(x, t, c) { topBody(x, t, c, 'm20saya', 0.2, { r: sin(t / 45) * 0.05 * seg(t, 0, 420) }); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 48); burst(x, t, c, 'm20tane', 440, cx, cy, 30, 24, { R: 168, len: 620 }); const k = seg(t, 430, 800); if (k > 0 && k < 1) for (let i = 0; i < 10; i++) { const b = i * PI / 5; line(x, `M${cx + cos(b) * (26 + k * 24)} ${cy + sin(b) * (20 + k * 18)}L${cx + cos(b) * (38 + k * 48)} ${cy + sin(b) * (28 + k * 38)}`, '#fff0b4', 3, 1 - k); } impact(x, t, c, imp(c)); },
  }],
  m20_tm_hold: ['podhold', 'orange', { bg: TA, h: 660, len: 1460, i: 'sword', ic: '#ffe4a4', rise: 'm20tane', rc: '#f0e4a4' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); },
    f(x, t, c) { const f = fin(t, c), p = c.foe ? { x: 128, y: 54 } : { x: 128, y: 56 }, k = 1 + 0.12 * easeOut(seg(t, 120, 900)); body(x, t, c, 'm20saya', p.x + sin(t / 34) * 2.2 * (1 - seg(t, 900, 1100)), p.y, 84 * k, { a: f }); for (let i = 0; i < 12; i++) { const u = seg(t, 100 + i * 50, 620 + i * 50), b = i * 2.4, R = lerp(92, 34, easeIn(u)); if (u > 0 && u < 1) line(x, `M${p.x + cos(b) * R} ${p.y + sin(b) * R * 0.8}L${p.x + cos(b) * (R + 12)} ${p.y + sin(b) * (R + 12) * 0.8}`, '#ffe4a4', 2.6, u); } },
  }],
  // ───── かさ忘れ ─────
  m20_ks_rain: ['siderain', 'cyan', { bg: AM, h: 760, len: 1560, r: 26, bits: 'm20shizuku', bc: '#d4ecf8' }, {
    u(x, t, c) { topBody(x, t, c, 'm20wkasa', 0.24, { r: -0.5 * easeOut(seg(t, 80, 420)) }); },
    f(x, t, c) { const Y = c.C.y, f = fin(t, c) * seg(t, 260, 480); for (let i = 0; i < 60; i++) { const u = (t / 430 + hash(i * 3)) % 1, y0 = hash(i * 7) * 76 + 20, px = lerp(-30, 290, u), y = lerp(y0 - 22, Math.min(Y + 14, y0 + 44), u); line(x, `M${px} ${y}L${px + 20} ${y + 7}`, i % 3 ? '#d4ecf8' : '#8cc4dc', 2.2, f * 0.9); } impact(x, t, c, imp(c)); },
  }],
  m20_ks_shut: ['umbrellathrust', 'white', { bg: AM, h: 620, len: 1420, r: 34, bits: 'm20shizuku', bc: '#d4ecf8' }, {
    u(x, t, c) { bg(x, t, c); if (t < 300) BR(x, c, 'm20wkasa', 46, 64, 78 * pop(t, 0), { t, a: 1 - seg(t, 200, 300) }); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 62), u = easeIn(seg(t, 340, c.hit)), v = seg(t, c.hit + 420, c.hit + 660), k = easeOut(seg(t, 200, 320)), b = Math.atan2(p.y - A[1], p.x - A[0]) + PI / 2; if (k > 0 && v < 1) P(x, 'm20kasatoji', lerp(A[0], p.x - cos(b - PI / 2) * 26, u), lerp(A[1], p.y - sin(b - PI / 2) * 26, u), 84, { a: k * (1 - v), r: b }); impact(x, t, c, imp(c)); },
  }],
  // ───── 水長ぐつ ─────
  m20_ng_step: ['bootstomp', 'cyan', { bg: AM, h: 620, len: 1440, r: 34, bits: 'm20shizuku', bc: '#d4ecf8', dust: '#8cb4c4' }, {
    u(x, t, c) { foeBody(x, t, c, 'm20gutu'); },
    f(x, t, c) { const p = c.C, v = seg(t, c.hit + 460, c.hit + 700); for (const [a0, dx] of [[c.hit - 240, -14], [c.hit - 60, 14]]) { const u = easeIn(seg(t, a0, a0 + 240)); if (u > 0 && v < 1) body(x, t, c, 'm20gutu', p.x + dx, lerp(-40, p.y - 24, u), 66, { a: (1 - v) * (dx < 0 ? 1 - seg(t, c.hit - 20, c.hit + 60) : 1), sx: dx < 0 ? -1 : 1 }); waves(x, t, a0 + 230, p.x + dx, p.y + 12, 2, '#c4e0ec', { r: 60 }); } impact(x, t, c, imp(c)); },
  }],
  m20_ng_spill: ['bootspill', 'cyan', { bg: AM, h: 760, len: 1560, r: 26, bits: 'm20shizuku', bc: '#d4ecf8' }, {
    u(x, t, c) { topBody(x, t, c, 'm20gutu', 0.2, { r: 0.85 * easeInOut(seg(t, 120, 520)) }); },
    f(x, t, c) { const Y = c.C.y, f = fin(t, c), [cx, cy] = from(c, 128, 50), u = easeIn(seg(t, 360, 760)); if (u > 0) for (const [w, col, a] of [[22, '#3c7090', 0.7], [15, '#8cc4dc', 0.9], [4, '#f0faff', 0.9]]) line(x, `M${cx + 28} ${cy - 6}Q${cx + 62} ${cy + 4} ${cx + 56} ${lerp(cy, Y + 6, u)}`, col, w, f * a * (1 - seg(t, 1000, 1300))); flood(x, t, 700, 1080, Y, 22, f); impact(x, t, c, imp(c)); },
  }],
  // ───── かげ水鳥 ─────
  m20_kt_splash: ['shadowwing', 'purple', { bg: AM, h: 680, len: 1460, r: 34, bits: 'm20shizuku', bc: '#a4b4d4' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); },
    f(x, t, c) { const p = c.C, A = from(c, 40, 70), u = easeInOut(seg(t, 160, c.hit)), v = seg(t, c.hit + 200, c.hit + 620), px = lerp(A[0], p.x, u) + v * 60, py = lerp(A[1], p.y + 4, u); for (let i = 0; i < 5; i++) { const q = u - i * 0.13; if (q > 0 && v < 1) line(x, `E${lerp(A[0], p.x, q)} ${lerp(A[1], p.y + 8, q) + 8} ${10 + i * 7} ${3 + i * 1.8}`, '#c4e0ec', 1.6, (1 - v) * (0.9 - i * 0.15)); } if (v < 1) body(x, t, c, 'm20tori', px, py, 78 * pop(t, 0), { a: (1 - v) * 0.92 }); impact(x, t, c, imp(c)); },
  }],
  m20_kt_dive: ['shadowdive', 'purple', { bg: AM, h: 640, len: 1440, i: 'shield', ic: '#c4d4ec', rise: 'm20shizuku', rc: '#a4b4d4' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.26); },
    f(x, t, c) { const f = fin(t, c), u = easeInOut(seg(t, 260, 940)); waves(x, t, 260, 128, 82, 4, '#c4e0ec', { r: 118 }); body(x, t, c, 'm20tori', 128, lerp(52, 92, u), 92 * pop(t, 0) * (1 - u * 0.5), { a: f * (1 - u * 0.78) }); },
  }],
  // ───── せきとめ ─────
  m20_sk_store: ['damstore', 'cyan', { bg: AM, h: 700, len: 1520, i: 'sword', ic: '#c4e8f8', rise: 'm20shizuku', rc: '#d4ecf8' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); },
    f(x, t, c) { const f = fin(t, c), u = easeOut(seg(t, 140, 1050)), y = lerp(96, 34, u); for (const [k, col, w] of [[0, '#3c7090', 8], [-6, '#8cc4dc', 5], [-9, '#f0faff', 2]]) for (let q = y; q < 96; q += 9) line(x, `M54 ${q + k}Q128 ${q + k - 5 + sin(t / 180 + q) * 2} 202 ${q + k}`, col, w, f * 0.8); body(x, t, c, 'm20seki', 128, 96, 112 * pop(t, 0), { a: f }); },
  }],
  m20_sk_away: ['damopen', 'cyan', { bg: AM, h: 760, len: 1560, r: 30, bits: 'm20shizuku', bc: '#d4ecf8' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.18); },
    f(x, t, c) { const Y = c.C.y, f = fin(t, c), [cx, cy] = from(c, 128, 52), u = easeInOut(seg(t, 160, 560)), v = easeIn(seg(t, 400, 800)); body(x, t, c, 'm20seki', cx + u * 74, cy, 92 * pop(t, 0), { a: f }); if (v > 0) for (const [w, col, a] of [[46, '#3c7090', 0.7], [34, '#8cc4dc', 0.85], [8, '#f0faff', 0.8]]) line(x, `M${cx} ${cy - 20}L${cx + sin(t / 120) * 3} ${lerp(cy, Y + 6, v)}`, col, w, f * a * (1 - seg(t, 1100, 1400))); flood(x, t, 760, 1080, Y, 28, f); impact(x, t, c, imp(c)); },
  }],

  // ═════════════ ねこそぎ ═════════════
  m20n_swipe: ['rootswipe', 'gold', { bg: AN, h: 640, len: 1440, r: 40, bits: 'star', bc: '#e4d4b4', dust: '#8c6c4c' }, {
    ...plain(0.16),
    f(x, t, c) { const p = c.C, A = from(c, 128, 10), f = fin(t, c), u = easeInOut(seg(t, 220, c.hit + 200)), b = lerp(-1.1, 1.1, u), L = Math.max(60, p.y - A[1]), ex = p.x + sin(b) * 92, ey = A[1] + L * (0.72 + 0.3 * cos(b)); for (const [w, col] of [[18, '#1c1a1c'], [14, '#c4b498'], [4, '#f0e6d0']]) line(x, `M${A[0]} ${A[1] - 30}Q${lerp(A[0], ex, 0.3) - sin(b) * 40} ${A[1] + L * 0.5} ${ex} ${ey}`, col, w, f); P(x, 'm20hige', ex, ey, 46, { a: f, r: b }); impact(x, t, c, imp(c)); },
  }],
  m20n_soil: ['soillift', 'orange', { bg: AN, h: 780, len: 1580, r: 30, bits: 'star', bc: '#c8a47c', dust: '#8c6c4c' }, {
    ...plain(0.2),
    f(x, t, c) { const Y = c.C.y, f = fin(t, c), u = easeOut(seg(t, 160, 620)), v = easeIn(seg(t, 700, c.hit + 60)); for (let i = 0; i < 5; i++) { const px = 16 + i * 56, y = Y + 24 - u * (52 + hash(i) * 22) + v * (52 + hash(i) * 22); P(x, 'm20hige', px, y + 26, 54, { a: f, r: PI / 2 + (hash(i * 3) - 0.5) }); P(x, 'm20tsuchi', px, y - 16, 84, { a: f, r: (hash(i * 5) - 0.5) * 0.5 * u }); } impact(x, t, c, imp(c)); },
  }],
  m20n_pull: ['roottug', 'gold', { bg: AN, h: 700, len: 1520, r: 32, bits: 'star', bc: '#e4d4b4' }, {
    ...plain(0.18),
    f(x, t, c) { const p = c.C, A = from(c, 128, 6), f = fin(t, c), u = easeOut(seg(t, 160, 420)), g = sin(seg(t, 460, 1240) * PI * 4) * 5; for (const [w, col] of [[13, '#1c1a1c'], [9.4, '#c4b498'], [2.6, '#f0e6d0']]) line(x, `M${A[0]} ${A[1] - 20}Q${(A[0] + p.x) / 2 + g} ${(A[1] + p.y) / 2 - 12 + g} ${lerp(A[0], p.x, u)} ${lerp(A[1], p.y - 4, u) + g}`, col, w, f); if (u >= 1) for (let i = 0; i < 3; i++) for (const [w, col] of [[6, '#1c1a1c'], [3.8, '#c4b498']]) line(x, `E${p.x} ${p.y + 6 - i * 9 + g} ${24 - i * 3} ${7 - i}`, col, w, f); impact(x, t, c, imp(c)); },
  }],
  m20n_eat: ['rooteat', 'orange', { bg: AN, h: 700, len: 1560 }, {
    ...plain(0.28),
    f(x, t, c) { const f = fin(t, c), u = easeInOut(seg(t, 260, 760)), v = seg(t, 800, 1060); for (const s of [-1, 1]) P(x, 'm20hige', 128 + s * lerp(84, 48, u), lerp(96, 60, u), 70, { a: f, sx: s, r: s * lerp(0.4, -0.5, u) }); if (v < 1) P(x, 'm20mi', 128, lerp(92, 48, u), 66 * (1 - v * 0.7), { a: f * (1 - v) }); for (let i = 0; i < 3; i++) { const q = seg(t, 900 + i * 110, 1420 + i * 110); if (q > 0 && q < 1) line(x, `E128 56 ${30 + q * 74} ${22 + q * 48}`, '#ffd49c', 4 * (1 - q) + 1, 1 - q); } },
  }],
  ...Object.fromEntries([0, 1, 2].map((i) => [`m20n_pick${i}`, ['pickfruit', 'green', { bg: AN, h: 560, len: 1300 }, {
    ...plain(0.12),
    f(x, t, c) { const f = fin(t, c), u = back(seg(t, 260, 620)), px = 128 + (i - 1) * 64, r = sin(t / 60) * 0.1 * (1 - seg(t, 200, 300)); for (let k = 0; k < 3; k++) if (k !== i) P(x, 'm20me', 128 + (k - 1) * 64, 92, 46 * (1 + 0.24 * easeOut(seg(t, 620, 980))), { a: f }); P(x, 'm20tsuchi', px, 92, 50, { a: f }); P(x, 'm20tsubomi', px, 88 - u * 44, 60, { a: f, r }); bits(x, t, 'm20tsuchi', 280, px, 92, 6, { r: 36, s: 12 }); },
  }]])),

  // ═════════════ ながあめ ═════════════
  m20a_drop: ['heavydrop', 'cyan', { bg: AM, h: 660, len: 1440, r: 42, bits: 'm20shizuku', bc: '#d4ecf8' }, {
    ...plain(0.2),
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeIn(seg(t, 300, c.hit)), v = seg(t, c.hit, c.hit + 420); P(x, 'm20kumo', p.x, 6, 112 * pop(t, 20), { a: f }); if (v <= 0) P(x, 'm20shizuku', p.x, lerp(26, p.y - 14, u), 62 * easeOut(seg(t, 60, 320)), { a: f }); else { for (let i = 0; i < 9; i++) { const b = -PI * (0.06 + 0.11 * i), R = 70 * easeOut(v); if (v < 1) P(x, 'm20shizuku', p.x + cos(b) * R, p.y + sin(b) * R + v * v * 40, 20, { a: 1 - v, r: b + PI / 2 }); } waves(x, t, c.hit, p.x, p.y + 10, 3, '#c4e0ec', { r: 86 }); } impact(x, t, c, imp(c)); },
  }],
  m20a_flow: ['terraceflow', 'cyan', { bg: AM, h: 780, len: 1580, r: 28, bits: 'm20shizuku', bc: '#d4ecf8' }, {
    ...plain(0.22),
    f(x, t, c) { const Y = c.C.y, f = fin(t, c); for (let i = 0; i < 6; i++) { const v = easeIn(seg(t, 160 + i * 70, 640 + i * 70)), px = 22 + i * 43; if (v > 0) for (const [w, col, a] of [[24, '#3c7090', 0.65], [16, '#8cc4dc', 0.85], [4, '#f0faff', 0.8]]) line(x, `M${px} 40L${px + sin(t / 130 + i) * 2} ${lerp(40, Y + 6, v)}`, col, w, f * a * (1 - seg(t, 1050, 1350))); } flood(x, t, 640, 1020, Y, 30, f); impact(x, t, c, imp(c)); },
  }],
  m20a_ko: ['skydrizzle', 'white', { bg: AM, h: 560, len: 1340 }, {
    ...plain(0.1),
    f(x, t, c) { const f = fin(t, c); P(x, 'm20ko', 128, 38, 92 * pop(t, 20), { a: f }); for (let i = 0; i < 34; i++) { const u = (t / 900 + hash(i * 3)) % 1; P(x, 'm20shizuku', hash(i * 7) * 270 - 7, lerp(-10, 146, u), 9, { a: f * 0.8 }); } },
  }],
  m20a_zaa: ['skydownpour', 'cyan', { bg: AM, h: 700, len: 1580, r: 30, bits: 'm20shizuku', bc: '#d4ecf8' }, {
    ...plain(0.34),
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (const s of [-1, 0, 1]) P(x, 'm20kumo', 128 + s * 92, 10 + Math.abs(s) * 6, 128 * pop(t, 20 + s * 40), { a: f, sx: s || 1 }); rain(x, t, 260, 1540, 90, 40, 3, 0.8); rain(x, t, 260, 1540, 40, 58, 5, 0.5, '#8cc4dc'); for (let i = 0; i < 16; i++) { const v = (t / 460 + hash(i * 5)) % 1; line(x, `E${hash(i * 9) * 256} ${Y + 6 + hash(i) * 10} ${3 + v * 14} ${1 + v * 4}`, '#e4f4fc', 1.4, f * (1 - v) * seg(t, 360, 560)); } },
  }],
  m20a_kami: ['skybolt', 'purple', { bg: AM, h: 720, len: 1580, r: 40, bits: 'star', bc: '#d0ccff' }, {
    ...plain(0.42),
    f(x, t, c) { const f = fin(t, c), p = c.C, k = seg(t, c.hit - 40, c.hit + 60), v = seg(t, c.hit + 260, c.hit + 760); for (const s of [-1, 0, 1]) P(x, 'm20kumo', p.x + s * 78, 6 + Math.abs(s) * 8, 118 * pop(t, 20), { a: f, sx: s || 1 }); glow(x, p.x, 16, 40 * seg(t, 160, c.hit), '#b8b4f4', 0.6 * f * (1 - v)); if (k > 0 && v < 1) { bolt(x, p.x, 16, p.y - 4, 7, (1 - v) * k); bolt(x, p.x + 26, 30, p.y - 40, 19, (1 - v) * k * 0.7, 0.5); glow(x, p.x, p.y, 46, '#d0ccff', 0.55 * (1 - v)); } impact(x, t, c, imp(c)); },
  }],
  m20a_hare: ['skyclear', 'gold', { bg: AM, h: 640, len: 1460 }, {
    ...plain(0.06),
    f(x, t, c) { const f = fin(t, c), u = easeInOut(seg(t, 160, 900)); x.save(); for (const [s, w] of [[-1, 34], [0, 40], [1, 34]]) { x.globalAlpha = 0.34 * u * f; x.fillStyle = '#fff2bc'; x.beginPath(); x.moveTo(128 + s * 6 - 6, 4); x.lineTo(128 + s * 6 + 6, 4); x.lineTo(128 + s * 74 + w * 0.6, 150); x.lineTo(128 + s * 74 - w * 0.6, 150); x.fill(); } x.restore(); for (const s of [-1, 1]) P(x, 'm20kumo', 128 + s * lerp(30, 128, u), 14, 104 * pop(t, 0), { a: f * (1 - u * 0.4), sx: s }); },
  }],
  m20a_kasa: ['umbrellaopen', 'cyan', { bg: AM, h: 560, len: 1320 }, {
    ...plain(0.12),
    f(x, t, c) { const f = fin(t, c), p = c.F || c.C, u = back(seg(t, 260, 560)), y = p.y - 34; if (u <= 0) P(x, 'm20kasatoji', p.x, y, 84 * pop(t, 20), { a: f }); else P(x, 'm20kasa', p.x, y, 116 * Math.max(0.3, u), { a: f }); bits(x, t, 'm20shizuku', 300, p.x, y - 14, 10, { r: 78, s: 13 }); },
  }],
};

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
const NE = 'c19a_nekosogi', NA = 'c19a_nagaame';
export const M20_STAR = {
  m20_js_rush: ['c19a_jishi', '全身（ぶつかる）'], m20_js_shake: ['c19a_jishi', '全身と飛ぶ実'], m20_hm_wrap: ['c19a_hamaki', '全身と巻く葉'], m20_hm_thread: ['c19a_hamaki', '全身と糸'],
  m20_kg_roll: ['c19a_korogari', '全身（ころがる）'], m20_kg_twig: ['c19a_korogari', '全身と枝'], m20_tm_burst: ['c19a_tamari', '全身と種'], m20_tm_hold: ['c19a_tamari', '全身（ふくらむ）'],
  m20_ks_rain: ['c19a_kasa', '全身と横の雨'], m20_ks_shut: ['c19a_kasa', '全身（すぼむ）'], m20_ng_step: ['c19a_nagagutu', '全身（ふむ）'], m20_ng_spill: ['c19a_nagagutu', '全身とこぼれる水'],
  m20_kt_splash: ['c19a_kagetori', '全身と輪'], m20_kt_dive: ['c19a_kagetori', '全身（もぐる）'], m20_sk_store: ['c19a_sekitome', '全身とたまる水'], m20_sk_away: ['c19a_sekitome', '全身と流れる水'],
  m20n_swipe: [NE, 'ひげ'], m20n_soil: [NE, '土とひげ'], m20n_pull: [NE, '引くひげ'], m20n_eat: [NE, 'ひげと実'], m20n_pick0: [NE, 'つんだ所と残り'], m20n_pick1: [NE, 'つんだ所と残り'], m20n_pick2: [NE, 'つんだ所と残り'],
  m20a_drop: [NA, '雲と一つぶ'], m20a_flow: [NA, '段の水'], m20a_ko: [NA, '小雨の雲'], m20a_zaa: [NA, '重い雲と雨'], m20a_kami: [NA, '雲と雷'], m20a_hare: [NA, '分かれる雲と光'], m20a_kasa: [NA, '開くかさ'],
};
const HEAVY = { m20_js_rush: 'smash', m20_kg_roll: 'smash', m20_ks_shut: 'smash', m20_ng_step: 'smash', m20n_swipe: 'smash', m20n_soil: 'smash', m20a_drop: 'smash' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M20)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M20_STAR[id][0]) });
export const m20Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m20Ids = () => [...DEF.keys()];
// 第2幕（skfx-m21.js）でも つかう 小さな 道具
export const KIT20 = { foeBody, allyBody, topBody, body, plain, lunge, burst };
