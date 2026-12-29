// 第6部 第2章 第2幕: 魔物の 自分だけの 技（m21_）・鳴りやまず（m21n_）・くすぶり（m21k_）の えんしゅつ ※ ネタバレ注意
// （絵だけ。しくみは skfx-m20.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない・ちかちか させない（はぜ火は 1回 ふくらんで、ゆっくり 消える）
// ・ボスの 技では 体を もう 1つ かかない（耳の 結晶・音の 輪・炎・けむり・灰だけ）
import {
  PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, line, glow, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m21-props.js';
import './skfx-m21-mons.js';
import { withStar } from './skfx-m1.js';
import { fin, imp, heal, pop, from, footY, bits, waves } from './skfx-m15-kit.js';
import { KIT20 } from './skfx-m20.js';

const { foeBody, allyBody, topBody, body, plain, lunge, burst } = KIT20;
const SI = 'm21shio', KU = 'm21kubo', MA = 'm21machi', NE = 'm21ne';
// 音の 輪: まん中から 広がる（一つ ずつ・gap おくれ）
const tones = (x, t, a0, cx, cy, n, col, o = {}) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + i * (o.gap || 130), a0 + (o.len || 620) + i * (o.gap || 130)); if (v > 0 && v < 1) for (const [w, c] of [[5.4, '#2c2434'], [3, i % 2 ? '#ffffff' : col]]) line(x, `E${cx} ${cy} ${10 + v * (o.r || 120)} ${(10 + v * (o.r || 120)) * (o.sy || 0.6)}`, c, w * (1 - v * 0.5), (1 - v) * 0.85); } };
// けむりの 帯（下を 流れる）
const drift = (x, t, a0, Y, n, f) => { for (let i = 0; i < n; i++) { const u = seg(t, a0 + (i % 4) * 60, a0 + 420 + (i % 4) * 60); if (u > 0) P(x, 'm21yuge', 14 + i * (228 / Math.max(1, n - 1)) + sin(t / 260 + i) * 5, Y - 8 - u * 14 + (i % 2) * 8, 62 * easeOut(u), { a: f * 0.8 }); } };

export const M21 = {
  // ───── 音ため貝 ─────
  m21_og_nomu: ['shellgulp', 'purple', { bg: SI, h: 680, len: 1480, i: 'sword', ic: '#f0dcff', rise: 'm21iya', rc: '#f0dcff' }, {
    ...plain(0.22),
    f(x, t, c) { const f = fin(t, c), p = { x: 128, y: 56 }; for (let i = 0; i < 4; i++) { const v = 1 - seg(t, 160 + i * 150, 760 + i * 150); if (v > 0 && v < 1) for (const [w, col] of [[5, '#2c2434'], [2.8, '#e4d4f4']]) line(x, `E${p.x} ${p.y} ${16 + v * 104} ${(16 + v * 104) * 0.6}`, col, w, (1 - v) * 0.9); } body(x, t, c, 'm21kai', p.x, p.y, 84 * (1 + 0.12 * easeOut(seg(t, 260, 980))) * pop(t, 0), { a: f }); heal(x, t, c); },
  }],
  m21_og_dasu: ['shellburst', 'purple', { bg: SI, h: 720, len: 1540, r: 32, bits: 'star', bc: '#f0dcff', dust: '#b4a4b4' }, {
    u(x, t, c) { topBody(x, t, c, 'm21kai', 0.2, { r: sin(t / 40) * 0.05 * seg(t, 0, 440) }); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 50); tones(x, t, 440, cx, cy, 5, '#e0ccf8', { r: 190, gap: 90 }); burst(x, t, c, 'm21kes', 480, cx, cy, 14, 22, { R: 150 }); impact(x, t, c, imp(c)); },
  }],
  // ───── 塩角ジカ ─────
  m21_st_furi: ['saltantler', 'white', { bg: SI, h: 660, len: 1460, r: 40, bits: 'm21kes', bc: '#f4e8f0', dust: '#d8c8d0' }, {
    u(x, t, c) { foeBody(x, t, c, 'm21shika'); },
    f(x, t, c) { lunge(x, t, c, 'm21shika', 140, { up: 10, r: 0.24 }); const p = c.C, u = easeOut(seg(t, c.hit - 60, c.hit + 160)), a = 1 - seg(t, c.hit + 160, c.hit + 460); if (u > 0 && a > 0) for (const [w, col] of [[13, '#8c7494'], [8, '#f4e8f4'], [3, '#ffffff']]) line(x, `M${p.x - 46} ${p.y - 34}Q${p.x + 40 * u} ${p.y - 40} ${p.x - 46 + 98 * u} ${p.y - 34 + 58 * u}`, col, w, a); impact(x, t, c, imp(c)); },
  }],
  m21_st_kemu: ['saltsmoke', 'white', { bg: SI, h: 760, len: 1560, r: 26, bits: 'm21kes', bc: '#f4e8f0' }, {
    u(x, t, c) { topBody(x, t, c, 'm21shika', 0.2, { r: sin(t / 80) * 0.1 * (1 - seg(t, 380, 700)) }); },
    f(x, t, c) { const [cx, cy] = from(c, 134, 32); burst(x, t, c, 'm21shiokona', 300, cx, cy, 18, 34, { R: 160, len: 820, g: 44 }); drift(x, t, 600, c.C.y, 7, fin(t, c)); impact(x, t, c, imp(c)); },
  }],
  // ───── おうむ石 ─────
  m21_om_kaesu: ['stoneecho', 'cyan', { bg: SI, h: 700, len: 1500, r: 38, bits: 'star', bc: '#e8dcc8' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 46, 58); body(x, t, c, 'm21ishi', A[0], A[1], 76 * pop(t, 0), { a: f, r: sin(t / 70) * 0.05 * (1 - seg(t, 380, 620)) }); for (let i = 0; i < 4; i++) { const v = easeIn(seg(t, 260 + i * 90, c.hit + i * 40)); if (v > 0 && v < 1) P(x, ['m21utsu', 'm21toku'][i % 2], lerp(A[0] + 14, p.x, v), lerp(A[1], p.y, v) - sin(v * PI) * 24, 20 + v * 14, { a: 0.95 }); } tones(x, t, c.hit - 30, p.x, p.y, 3, '#e8dcc8', { r: 62 }); impact(x, t, c, imp(c)); },
  }],
  m21_om_zure: ['stonegrind', 'orange', { bg: SI, h: 760, len: 1560, r: 26, bits: 'star', bc: '#e8dcc8', dust: '#a49888' }, {
    u(x, t, c) { topBody(x, t, c, 'm21ishi', 0.2, { r: sin(t / 28) * 0.07 * seg(t, 120, 300) * (1 - seg(t, 760, 900)) }); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y; for (let k = 0; k < 3; k++) { const u = seg(t, 260 + k * 120, 760 + k * 120), a = f * (1 - seg(t, 1000 + k * 60, 1360)); if (u <= 0) continue; let d = ''; for (let i = 0; i <= 26 * u; i++) d += `${i ? 'L' : 'M'}${-6 + i * 10.6} ${Y - 20 + k * 15 + (i % 2 ? -7 : 7)}`; if (d.includes('L')) for (const [w, col] of [[5, '#3c3434'], [2.6, k % 2 ? '#fff4dc' : '#d8b890']]) line(x, d, col, w, a); } impact(x, t, c, imp(c)); },
  }],
  // ───── 割れ鐘 ─────
  m21_wk_ware: ['crackbell', 'gold', { bg: SI, h: 660, len: 1560, r: 28, bits: 'star', bc: '#f4dc98' }, {
    u(x, t, c) { topBody(x, t, c, 'm21kane', 0.22, { r: sin(t / 120) * 0.26 * (1 - seg(t, 700, 1100)) }); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 58); for (const s of [-1, 1]) tones(x, t, 360 + (s + 1) * 60, cx + s * 34, cy, 4, '#f4dc98', { r: 130, gap: 120 }); impact(x, t, c, imp(c)); },
  }],
  m21_wk_fuse: ['belldown', 'gold', { bg: SI, h: 660, len: 1460, i: 'shield', ic: '#f8e4b0', rise: 'm21mamo', rc: '#f8e4b0' }, {
    ...plain(0.18),
    f(x, t, c) { const f = fin(t, c), u = easeIn(seg(t, 260, 520)), k = 1 - sin(seg(t, 520, 720) * PI) * 0.12; body(x, t, c, 'm21kane', 128, lerp(38, 62, u), 86 * pop(t, 0), { a: f, sy: k, sx: 2 - k }); waves(x, t, 520, 128, 90, 3, '#f4dc98', { r: 96 }); heal(x, t, c); },
  }],
  // ───── すすだるま ─────
  m21_sd_koro: ['sootroll', 'purple', { bg: MA, h: 760, len: 1560, r: 30, bits: 'm21hai', bc: '#8c848c', dust: '#5c545c' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const u = easeInOut(seg(t, 160, 1100)), v = seg(t, 1100, 1300), Y = c.C.y - 6, px = lerp(-30, 286, u); if (u > 0) for (const [w, col, a] of [[16, '#28242a', 0.5], [7, '#141216', 0.6]]) line(x, `M-30 ${Y + 20}Q${px / 2} ${Y + 24} ${px} ${Y + 18}`, col, w, a * fin(t, c)); if (v < 1) body(x, t, c, 'm21daruma', px, Y - 6 - Math.abs(sin(u * PI * 4)) * 8, 74, { r: u * 13 }); impact(x, t, c, imp(c)); },
  }],
  m21_sd_hata: ['sootpat', 'purple', { bg: MA, h: 660, len: 1480, r: 36, bits: 'm21hai', bc: '#8c848c', dust: '#5c545c' }, {
    u(x, t, c) { foeBody(x, t, c, 'm21daruma'); },
    f(x, t, c) { lunge(x, t, c, 'm21daruma', 160, { up: 34 }); const p = c.C; bits(x, t, 'm21hai', c.hit - 20, p.x, p.y - 10, 12, { r: 84, s: 40, g: 22 }); impact(x, t, c, imp(c)); },
  }],
  // ───── けむり猫 ─────
  m21_kn_tsume: ['smokeclaw', 'white', { bg: MA, h: 620, len: 1500, r: 32, bits: 'star', bc: '#e8e4f0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, A = from(c, 40, 66), u = easeInOut(seg(t, 140, 700)), px = lerp(A[0], p.x + 96, u), py = lerp(A[1], p.y - 10, Math.min(1, u * 1.3)); if (u < 1) for (let i = 3; i >= 0; i--) body(x, t, c, 'm21neko', px - i * 15, py + i * 2, 72, { a: (i ? 0.2 : 0.8) * (1 - seg(t, 600, 700)) }); const s = seg(t, c.hit, c.hit + 160), a = 1 - seg(t, c.hit + 260, c.hit + 620); if (s > 0 && a > 0) for (const dx of [-15, 0, 15]) for (const [w, col] of [[8, '#6c6878'], [4, '#ffffff']]) line(x, `M${p.x + dx + 20} ${p.y - 34}Q${p.x + dx + 4} ${p.y - 6} ${p.x + dx + 20 - 36 * s} ${p.y - 34 + 62 * s}`, col, w, a); impact(x, t, c, imp(c)); },
  }],
  m21_kn_usu: ['smokefade', 'white', { bg: MA, h: 660, len: 1460, i: 'shield', ic: '#f0ecf8', rise: 'm21yuge', rc: '#f0ecf8' }, {
    ...plain(0.2),
    f(x, t, c) { const f = fin(t, c), u = easeInOut(seg(t, 260, 900)); for (let i = 0; i < 3; i++) P(x, 'm21yuge', 128 + (i - 1) * 40 + sin(t / 300 + i) * 6, 64 - u * 12, 74 * u, { a: f * 0.8 }); body(x, t, c, 'm21neko', 128 + sin(t / 260) * 4, 56, 84 * pop(t, 0), { a: f * (1 - u * 0.62) }); heal(x, t, c); },
  }],
  // ───── ふたおどり ─────
  m21_fo_otosu: ['lidthrow', 'white', { bg: MA, h: 660, len: 1460, r: 36, bits: 'star', bc: '#e4e8ec' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 62), f = fin(t, c), u = seg(t, 240, c.hit), v = seg(t, c.hit, c.hit + 460); body(x, t, c, 'm21futa', A[0], A[1] + sin(t / 60) * 1.6, 78 * pop(t, 0), { a: f }); if (u > 0 && v < 1) P(x, 'm21enban', v > 0 ? p.x + v * 54 : lerp(A[0], p.x, u), v > 0 ? p.y - 14 - sin(v * PI) * 34 : lerp(A[1] - 26, p.y - 14, easeIn(u)) - sin(u * PI) * 40, 58, { r: t / 90, a: 1 - v }); impact(x, t, c, imp(c)); },
  }],
  m21_fo_koboshi: ['steamlids', 'orange', { bg: MA, h: 760, len: 1560, r: 28, bits: 'star', bc: '#ffe8d4' }, {
    u(x, t, c) { topBody(x, t, c, 'm21futa', 0.2, { r: sin(t / 36) * 0.08 * seg(t, 60, 400) }); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y; for (let i = 0; i < 6; i++) { const u = easeOut(seg(t, 380 + (i % 3) * 70, 980 + (i % 3) * 70)); if (u > 0) for (let k = 0; k < 3; k++) P(x, 'm21yuge', 20 + i * 43 + sin(t / 200 + i + k) * 5, Y + 20 - u * k * 27, 48 * u, { a: f * (0.9 - k * 0.2) }); } for (let i = 0; i < 5; i++) { const v = seg(t, 340 + i * 60, 1000 + i * 60); if (v > 0 && v < 1) P(x, 'm21enban', 40 + i * 44, 60 - sin(v * PI) * 52, 38, { r: v * 9 + i }); } impact(x, t, c, imp(c)); },
  }],
  // ───── 五徳ガニ ─────
  m21_gk_hasami: ['firepinch', 'orange', { bg: MA, h: 660, len: 1460, r: 38, bits: 'm21hinoko', bc: '#ffc070' }, {
    u(x, t, c) { foeBody(x, t, c, 'm21kani'); },
    f(x, t, c) { lunge(x, t, c, 'm21kani', 160, { up: 4 }); const p = c.C, u = easeIn(seg(t, c.hit - 220, c.hit)), a = 1 - seg(t, c.hit + 160, c.hit + 460); if (u > 0 && a > 0) for (const s of [-1, 1]) for (const [w, col] of [[13, '#642818'], [8.4, '#e86c3c'], [3, '#ffd8a0']]) line(x, `M${p.x + s * lerp(56, 30, u)} ${p.y - 30}Q${p.x + s * lerp(64, 34, u)} ${p.y} ${p.x + s * lerp(40, 3, u)} ${p.y + 18}`, col, w, a); impact(x, t, c, imp(c)); },
  }],
  m21_gk_hi: ['stovefire', 'orange', { bg: MA, h: 660, len: 1480, i: 'sword', ic: '#ffd890', rise: 'm21hinoko', rc: '#ffc070' }, {
    u(x, t, c) { allyBody(x, t, c, 'm21kani', 0.18); },
    f(x, t, c) { const f = fin(t, c), u = easeOut(seg(t, 260, 900)), p = c.foe ? { x: 128, y: 40 } : { x: 128, y: 26 }; glow(x, p.x, p.y, 46 * u, '#ff9040', 0.5 * f); P(x, 'm21hinoko', p.x, p.y - 6 * u, (26 + 34 * u) * (1 + sin(t / 130) * 0.05), { a: f }); heal(x, t, c); },
  }],

  // ═════════════ 鳴りやまず ═════════════
  m21n_mane: ['voicehit', 'purple', { bg: KU, h: 660, len: 1460, r: 40, bits: 'm21kes', bc: '#f0e4f4' }, {
    ...plain(0.18),
    f(x, t, c) { const p = c.C, A = from(c, 128, 12), f = fin(t, c); P(x, 'm21mimi', A[0], A[1] + 8, 56 * pop(t, 20), { a: f * 0.9 }); for (let i = 0; i < 5; i++) { const v = easeIn(seg(t, 200 + i * 70, c.hit - 60 + i * 60)); if (v > 0 && v < 1) { const px = lerp(A[0], p.x, v), py = lerp(A[1] + 14, p.y - 4, v), r = 12 + v * 26; for (const [w, col] of [[7, '#2c2434'], [4, i % 2 ? '#ffffff' : '#d8c0f0']]) line(x, `M${px - r} ${py - r * 0.3}Q${px} ${py + r * 0.62} ${px + r} ${py - r * 0.3}`, col, w, 0.9); } } impact(x, t, c, imp(c)); },
  }],
  m21n_hibiki: ['crackring', 'purple', { bg: KU, h: 760, len: 1580, r: 30, bits: 'm21kes', bc: '#f0e4f4', dust: '#b8a4b8' }, {
    ...plain(0.22),
    f(x, t, c) { const [cx, cy] = from(c, 128, 30), f = fin(t, c), Y = c.C.y; tones(x, t, 220, cx, cy, 5, '#d8c0f0', { r: 200, gap: 110, len: 760 }); for (let i = 0; i < 6; i++) { const u = easeOut(seg(t, 560 + (i % 3) * 50, 820 + (i % 3) * 50)); if (u > 0) P(x, 'm21kes', 20 + i * 43, Y + 34 - u * 40, 46 * u, { a: f, r: (hash(i * 3) - 0.5) * 0.7 }); } impact(x, t, c, imp(c)); },
  }],
  m21n_kasa: ['saltcap', 'white', { bg: KU, h: 680, len: 1480, r: 38, bits: 'm21shiokona', bc: '#ffffff', dust: '#d8c8d0' }, {
    ...plain(0.18),
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeIn(seg(t, 320, c.hit)), k = 1 - sin(seg(t, c.hit, c.hit + 220) * PI) * 0.22; P(x, 'm21kasa', p.x, lerp(8, p.y - 22, u), 116 * pop(t, 20), { a: f, sy: k, sx: 2 - k }); impact(x, t, c, imp(c)); },
  }],
  m21n_mimi: ['earturn', 'purple', { bg: KU, h: 700, len: 1560 }, {
    ...plain(0.28),
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 5; i++) { const u = back(seg(t, 160 + i * 90, 460 + i * 90)), s = i < 2 ? -1 : 1; P(x, 'm21mimi', 28 + i * 50, 64 - Math.abs(i - 2) * 9, 62 * u, { a: f, sx: s * (1 - 0.6 * (1 - seg(t, 560, 860))), r: s * 0.12 }); } for (let i = 0; i < 3; i++) { const v = 1 - seg(t, 800 + i * 140, 1300 + i * 140); if (v > 0 && v < 1) for (const [w, col] of [[4.6, '#2c2434'], [2.4, '#f0e4f8']]) line(x, `E128 126 ${20 + v * 120} ${8 + v * 28}`, col, w, (1 - v) * 0.9); } },
  }],
  m21n_kaeru: ['soundback', 'gold', { bg: KU, h: 720, len: 1560, r: 34, bits: 'star', bc: '#f8e8c0' }, {
    ...plain(0.28),
    f(x, t, c) { const A = from(c, 128, 26), Y = footY(c); const l = c.T.length ? c.T : [c.C]; l.forEach((p, i) => { const mark = ['m21utsu', 'm21toku', 'm21iya', 'm21mamo'][i % 4], u = easeOut(seg(t, 100, 380)), v = easeIn(seg(t, 440, c.hit)), w = seg(t, c.hit, c.hit + 360), q = Math.min(Y - 10, p.y); if (w < 1) P(x, mark, v > 0 ? lerp(A[0], p.x, v) : lerp(p.x, A[0], u), v > 0 ? lerp(A[1], q, v) : lerp(q, A[1], u), 30 + v * 26 + w * 22, { a: 1 - w }); }); tones(x, t, 360, A[0], A[1], 3, '#f8e8c0', { r: 70, gap: 90, len: 420 }); impact(x, t, c, imp(c)); },
  }],
  m21n_damaru: ['holdbreath', 'cyan', { bg: KU, h: 560, len: 1320 }, {
    ...plain(0.34),
    f(x, t, c) { const f = fin(t, c), p = c.F || c.C, y = p.y - 26; ['m21utsu', 'm21toku', 'm21iya'].forEach((m, i) => { const v = easeIn(seg(t, 120 + i * 110, 560 + i * 110)); if (v < 1) P(x, m, p.x + (i - 1) * 34 * (1 - v), y - 8 * (1 - v), 32 * (1 - v * 0.8), { a: (1 - v) * f }); }); for (let i = 0; i < 2; i++) { const v = 1 - easeInOut(seg(t, 200 + i * 190, 760 + i * 190)); if (v > 0.02 && v < 1) for (const [w, col] of [[5, '#28344c'], [2.6, '#d4ecf8']]) line(x, `E${p.x} ${y} ${12 + v * 84} ${(12 + v * 84) * 0.62}`, col, w, (1 - v) * 0.9); } const k = seg(t, 760, 940); if (k > 0) P(x, 'm21mamo', p.x, y, 50 * back(k), { a: f * 0.95 }); },
  }],

  // ═════════════ くすぶり ═════════════
  m21k_hai: ['ashfall', 'orange', { bg: NE, h: 760, len: 1560, r: 26, bits: 'm21hai', bc: '#b8b0b4', dust: '#6c6468' }, {
    ...plain(0.22),
    f(x, t, c) { const f = fin(t, c), Y = c.C.y; for (let i = 0; i < 20; i++) { const u = seg(t, 120 + (i % 6) * 70, 860 + (i % 6) * 70); if (u > 0) P(x, 'm21hai', hash(i * 7) * 268 - 6 + sin(t / 260 + i) * 6, lerp(-24, Y + 12 - hash(i) * 20, easeIn(u)), 44, { a: f, r: i + t / 900 }); } drift(x, t, 640, Y + 6, 6, f * 0.7); impact(x, t, c, imp(c)); },
  }],
  m21k_iki: ['hotbreath', 'orange', { bg: NE, h: 660, len: 1460, r: 40, bits: 'm21hinoko', bc: '#ffb060' }, {
    ...plain(0.2),
    f(x, t, c) { const p = c.C, A = from(c, 128, 14), f = 1 - seg(t, c.hit + 280, c.hit + 620); for (let i = 0; i < 16; i++) { const u = easeIn(seg(t, 160 + i * 26, c.hit + 40 + i * 18)); if (u > 0 && u < 1) P(x, 'm21hinoko', lerp(A[0], p.x, u) + (hash(i * 3) - 0.5) * 66 * u, lerp(A[1], p.y - 6, u) + (hash(i * 7) - 0.5) * 22 * u, 18 + u * 26, { a: Math.min(1, u * 5) * f, r: PI + (hash(i) - 0.5) }); } glow(x, p.x, p.y, 52 * seg(t, c.hit - 80, c.hit + 60), '#ff8040', 0.5 * f); impact(x, t, c, imp(c)); },
  }],
  m21k_nerau: ['redstare', 'orange', { bg: NE, h: 700, len: 1540 }, {
    ...plain(0.32),
    f(x, t, c) { const f = fin(t, c), u = easeOut(seg(t, 160, 760)); glow(x, 128, 60, 70 * u, '#e04020', 0.42 * f); P(x, 'm21aka', 128, 58, lerp(26, 92, u) * (1 + sin(t / 150) * 0.03), { a: f }); const v = easeInOut(seg(t, 700, 1100)); if (v > 0) for (const [w, col] of [[7, '#5c1c10'], [3.4, '#ffb080']]) for (let i = 0; i < 7; i++) if (i / 7 < v) line(x, `M128 ${92 + i * 8}L128 ${96 + i * 8}`, col, w, f); },
  }],
  m21k_haze: ['emberburst', 'orange', { bg: NE, h: 700, len: 1580, r: 48, bits: 'm21hinoko', bc: '#ffb060', dust: '#6c5450' }, {
    ...plain(0.32),
    f(x, t, c) { const p = c.C, A = from(c, 128, 20), u = easeIn(seg(t, 140, c.hit)), v = seg(t, c.hit, c.hit + 620); if (u < 1) P(x, 'm21aka', lerp(A[0], p.x, u), lerp(A[1], p.y - 10, u) - sin(u * PI) * 26, 46 + u * 22, { r: u * 0.6 }); else { glow(x, p.x, p.y, 40 + v * 50, '#ff9048', (1 - v) * 0.6); burst(x, t, c, 'm21hinoko', c.hit, p.x, p.y + 4, 22, 28, { R: 128, b0: 1.02, b1: 0.96, len: 620, g: 60 }); } impact(x, t, c, imp(c)); },
  }],
  m21k_suu: ['smokesuck', 'purple', { bg: NE, h: 680, len: 1500 }, {
    ...plain(0.28),
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 12; i++) { const u = easeIn(seg(t, 120 + i * 55, 760 + i * 55)), b = PI * 2 * hash(i * 3), R = 130 * (1 - u); if (u > 0 && u < 1) P(x, 'm21yuge', 128 + cos(b) * R, 60 + sin(b) * R * 0.6, 54 * (1 - u * 0.5), { a: 0.85 * Math.min(1, u * 4) }); } const k = easeOut(seg(t, 700, 1080)); if (k > 0) P(x, 'm21kemu', 128, 60, 118 * k, { a: f }); },
  }],
  ...Object.fromEntries([['m21k_aogu', 0], ['m21k_aogub', 1]].map(([id, boss]) => [id, ['fansmoke', 'cyan', { bg: NE, h: 600, len: 1340 }, {
    ...plain(0.16),
    f(x, t, c) { const f = fin(t, c), p = boss ? { x: 128, y: 48 } : c.C, s = boss ? 1 : -1, A = [boss ? 62 : 58, boss ? 104 : 60], sw = sin(seg(t, 160, 760) * PI * 3) * 0.5, u = easeInOut(seg(t, 260, 860)); P(x, 'm21kemu', lerp(A[0] + 40, p.x, u), lerp(A[1], p.y, u) - sin(u * PI) * 14 * s, 60 + u * (boss ? 46 : 26), { a: f }); P(x, 'm21uchiwa', A[0], A[1], 58 * pop(t, 0), { a: f, r: 0.3 + sw }); for (let i = 0; i < 3; i++) { const v = seg(t, 240 + i * 150, 640 + i * 150); if (v > 0 && v < 1) for (const [w, col] of [[4.6, '#4c5464'], [2.2, '#f4f8fc']]) line(x, `M${lerp(A[0] + 20, p.x - 14, v)} ${lerp(A[1] - 14, p.y - 14, v)}Q${lerp(A[0] + 32, p.x, v)} ${lerp(A[1], p.y, v)} ${lerp(A[0] + 20, p.x - 14, v)} ${lerp(A[1] + 14, p.y + 14, v)}`, col, w, (1 - v) * 0.9); } },
  }]])),
};

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
const NA = 'c19b_nariyamazu', KS = 'c19b_kusuburi';
export const M21_STAR = {
  m21_og_nomu: ['c19b_otogai', '全身（音をすう）'], m21_og_dasu: ['c19b_otogai', '全身と音の輪'], m21_st_furi: ['c19b_shiotsuno', '全身と角'], m21_st_kemu: ['c19b_shiotsuno', '全身と塩の粉'],
  m21_om_kaesu: ['c19b_oumu', '全身と飛ぶ音'], m21_om_zure: ['c19b_oumu', '全身とぎざぎざの音'], m21_wk_ware: ['c19b_warekane', '全身と二つの輪'], m21_wk_fuse: ['c19b_warekane', '全身（ふせる）'],
  m21_sd_koro: ['c19b_susu', '全身（ころがる）と黒い跡'], m21_sd_hata: ['c19b_susu', '全身と飛ぶすす'], m21_kn_tsume: ['c19b_kemuneko', '全身と爪あと'], m21_kn_usu: ['c19b_kemuneko', '全身（うすくなる）'],
  m21_fo_otosu: ['c19b_futa', '全身と飛ぶふた'], m21_fo_koboshi: ['c19b_futa', '全身と湯気'], m21_gk_hasami: ['c19b_gotoku', '全身とはさみ'], m21_gk_hi: ['c19b_gotoku', '全身と火'],
  m21n_mane: [NA, '耳の結晶と声'], m21n_hibiki: [NA, '音の輪と結晶'], m21n_kasa: [NA, '落ちるかさ'], m21n_mimi: [NA, 'こちらを向く耳'], m21n_kaeru: [NA, '返る音の印'], m21n_damaru: [NA, '消える音の印'],
  m21k_hai: [KS, '灰'], m21k_iki: [KS, '熱い息'], m21k_nerau: [KS, '赤い火と線'], m21k_haze: [KS, 'はぜる火'], m21k_suu: [KS, '集まるけむり'], m21k_aogu: [KS, 'あおぐ板とけむり'], m21k_aogub: [KS, 'あおぐ板とけむり'],
};
const HEAVY = { m21_st_furi: 'smash', m21_sd_koro: 'smash', m21_sd_hata: 'smash', m21_fo_otosu: 'smash', m21n_mane: 'smash', m21n_kasa: 'smash', m21k_haze: 'smash' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M21)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M21_STAR[id][0]) });
export const m21Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m21Ids = () => [...DEF.keys()];
