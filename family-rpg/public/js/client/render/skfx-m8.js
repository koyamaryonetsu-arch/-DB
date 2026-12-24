// 第5部 第1章 第1幕「大きな足跡」: 魔物 8しゅの 自分だけの 技（m15_rn・sb・gs・dm・ar・bg・sn・jl）・大ガニの きょうだい（m15t_）・ヤドロック（m15h_）の えんしゅつ
// （絵だけ。しくみは skfx-m5.js・skfx-m6.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・貝の 着がえ・貝ごと 大回転は 貝ごとに ちがう 絵（m15h_on_stone・m15h_on_mirror・m15h_spin_mirror。shared/battle-c15a.js が ev.fxAs で わたす）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, P, bg, tw, mist, impact,
} from './skfx-k1-kit.js';
import './skfx-m8-props.js';
import { B } from './skfx-m1-body.js';
import { withStar } from './skfx-m1.js';
import { KIT } from './skfx-m5.js';

const { fin, imp, mark, heal, pop, from, BR, Q, arc, speed, stars } = KIT;
const targets = (c) => (c.all && c.T.length > 1 ? c.T.map((p) => p.x) : c.all ? [70, 128, 186] : [c.C.x]);
const WATER = ['#2a7ac0', '#6ac8f4', '#f0fcff'];
const shadow = (x, px, py, w, a) => fill(x, `E${px} ${py} ${w} ${w * 0.16}`, '#2a1030', a);
// 貝の 落ちて くる 絵・貝ごとの 回る 絵（石・鏡）
const SHELL = { stone: ['m8ishigai', '#d8ccb0', 'rock', '#c8b898'], mirror: ['m8kagamigai', '#8ac0ff', 'star', '#dff0ff'] };
const drop = (kind) => {
  const [prop, col, bits, bc] = SHELL[kind];
  return ['shelldrop', kind === 'mirror' ? 'cyan' : 'orange', { bg: 'm8kai', h: 700, len: 1540, r: 56, bits, bc, dust: '#fff0f4', o: ['downarrow'], oc: '#ffd0d8' }, {
    u(x, t, c) { bg(x, t, c); const u = seg(t, 240, c.hit); shadow(x, 128, 130, lerp(110, 84, u), 0.6 * u * (1 - seg(t, c.hit + 460, c.hit + 700))); },
    f(x, t, c) {
      const f = fin(t, c), up = seg(t, 80, 330), dn = easeIn(seg(t, c.hit - 190, c.hit)), z = seg(t, c.hit, c.hit + 160), o = 1 - seg(t, c.hit + 480, c.hit + 720);
      if (up < 1) { const y = lerp(60, -80, easeIn(up)); P(x, prop, 128, y, 112 * pop(t, 0), { r: up * 0.12 }); for (let i = 0; i < 5; i++) line(x, `M${106 + i * 11} ${y + 54}L${106 + i * 11} ${y + 84}`, '#ffffff', 2, 0.7); }
      if (dn > 0 && o > 0) { const y = lerp(-150, 62, dn), k = sin(z * PI) * 0.12; if (dn < 1) for (let i = 0; i < 7; i++) line(x, `M${50 + i * 26} ${y - 130}L${50 + i * 26} ${y - 90}`, col, 3, 0.7); P(x, prop, 128, y + k * 30, 218, { a: o, sx: 1 + k, sy: 1 - k }); if (kind === 'mirror') for (let i = 0; i < 5; i++) tw(x, 74 + i * 27, 40 + (i % 3) * 26, 22 * Math.abs(sin(t / 160 + i)), '#ffffff', o * z, i); }
      const w = seg(t, c.hit, c.hit + 620); if (w > 0 && w < 1) { for (let i = 0; i < 3; i++) ring(x, 128, 128, 40 + w * (110 + i * 34), i % 2 ? '#ffffff' : col, (1 - w) * 0.8, { sy: 0.24 }); for (let i = 0; i < 12; i++) { const b = -PI + (i + 0.5) / 12 * PI, r = easeOut(w) * (70 + hash(i) * 70); P(x, bits, 128 + cos(b) * r, 126 + sin(b) * r * 0.7 + w * w * 40, 13, { a: 1 - w, r: w * 6 + i, c: bc }); } }
      impact(x, t, c, imp(c)); mark(x, t, c); void f;
    },
  }];
};
const roll = (kind) => {
  const [prop, col, bits, bc] = SHELL[kind];
  return ['shellspin', kind === 'mirror' ? 'pink' : 'orange', { bg: 'm8kai', h: 600, len: 1400, r: 32, bits, bc, dust: '#f8e0e8' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) {
      const f = fin(t, c), H = c.C.y, u = seg(t, 60, 300), v = seg(t, 300, 1060), px = v < 0.5 ? lerp(128, 32, easeInOut(v * 2)) : lerp(32, 232, easeInOut(v * 2 - 1)), py = H - 22, sq = Math.abs(cos(t / 46)), a = f * (1 - seg(t, 1100, 1260));
      shadow(x, px, H + 18, 34, 0.4 * a); P(x, prop, px, py, 78 * pop(t, 0), { a, sx: (0.45 + sq * 0.6) * (cos(t / 46) < 0 ? -1 : 1), r: sin(t / 90) * 0.1 });
      for (let k = 0; k < 4; k++) { const g = u * a; ribbon(x, Array.from({ length: 14 }, (_, i) => { const b = t / 60 + k * 1.6 - i * 0.18; return [px + cos(b) * (42 + k * 4), py - 16 + k * 12 + sin(b) * 8]; }), 3.4, ['#c890b0', '#ffffff', '#ffffff'], 0.8 * g, { prof: (q) => 1 - q }); }
      if (kind === 'mirror') for (let i = 0; i < 6; i++) { const b = t / 240 + i / 6 * TAU, g = seg(t, 320, 520) * a; line(x, `M${px} ${py}L${px + cos(b) * 150} ${py + sin(b) * 90}`, ['#ffb0e0', '#b0e0ff', '#fff4b0'][i % 3], 4, 0.45 * g); } else for (let i = 0; i < 6; i++) { const w = ((t + i * 80) % 480) / 480; if (v > 0) mist(x, px - (v < 0.5 ? -1 : 1) * (24 + w * 40), H + 14 - w * 14, 7 + w * 13, '#e8d0c8', (1 - w) * 0.6 * a, i); }
      impact(x, t, c, imp(c)); void col;
    },
  }];
};

export const M8 = {
  // ───────────── タタタリュウ ─────────────
  m15_rn_kick: ['runkick', 'orange', { bg: 'm8hama', h: 420, len: 1420, r: 28, bits: 'star', bc: '#fff0b0' }, {
    u(x, t, c) { bg(x, t, c); if (t > c.hit + 620) BR(x, c, 'm8tata', 46, 60, 74 * pop(t, c.hit + 620), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, out = seg(t, c.hit + 480, c.hit + 620), u = seg(t, 40, c.hit - 40); if (out < 1) { const b = PI + (t < c.hit ? 0 : (t - c.hit) / 200 * TAU * 0.5), px = u < 1 ? lerp(-34, p.x - 40, easeOut(u)) : p.x + cos(b) * 42, py = p.y - 10 + (u < 1 ? 0 : sin(b) * 12), d = u < 1 || sin(b) < 0 ? 1 : -1; Q(x, c, 'm8tata', px, py - Math.abs(sin(t / 42)) * 6, c.foe ? 58 : 72, { t, a: 1 - out, sx: d, r: d * 0.16 }); for (let i = 0; i < 5; i++) { const w = ((t + i * 60) % 300) / 300; mist(x, px - d * (14 + w * 30), py + 26 - w * 8, 5 + w * 9, '#f8e8c0', (1 - w) * 0.7 * (1 - out), i); } } impact(x, t, c, imp(c)); },
  }],
  m15_rn_dash: ['sanddash', 'gold', { bg: 'm8hama', h: 600, len: 1420, r: 30, bits: 'rock', bc: '#e8d0a0', dust: '#fff4d8', o: ['quest'], oc: '#e8dcb0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y, v = seg(t, 80, 640); if (v > 0 && v < 1) { const px = lerp(-50, 310, v); for (let i = 0; i < 12; i++) mist(x, px - 14 - i * 15, H + 18 - i * 2.4, 8 + i * 3, i % 2 ? '#f0dcb0' : '#fff8e0', 0.75 * (1 - i / 13), i); Q(x, c, 'm8tata', px, H - 10 - Math.abs(sin(t / 38)) * 6, 72, { t, r: 0.2 }); speed(x, px - 20, H - 14, 1, 0, 5, 0.7); } for (let i = 0; i < 18; i++) { const w = seg(t, 300 + i * 16, 1080 + i * 16); if (w > 0 && w < 1) mist(x, hash(i * 3) * 256, H + 20 - w * 66, 14 + w * 22, '#f4e4bc', sin(w * PI) * 0.55 * f, i); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── カイガメリュウ ─────────────
  m15_sb_roll: ['shellroll', 'pink', { bg: 'm8hama', h: 620, len: 1420, r: 44, bits: 'rock', bc: '#f0c8c8', dust: '#fff0e0' }, {
    u(x, t, c) { bg(x, t, c); if (t < 240) BR(x, c, 'm8kame', 44, 70, 76 * pop(t, 0), { t, a: 1 - seg(t, 190, 240) }); if (t > c.hit + 440) BR(x, c, 'm8kame', 44, 70, 76 * pop(t, c.hit + 440), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 44, 78), u = seg(t, 220, c.hit), v = seg(t, c.hit, c.hit + 420); if (t > 220 && v < 1) { const k = easeIn(u), px = v ? p.x - v * 46 : lerp(A[0], p.x - 12, k), py = v ? p.y - sin(v * PI) * 36 : lerp(A[1], p.y, k) - Math.abs(sin(u * PI * 3)) * 10; shadow(x, px, p.y + 22, 24, 0.35 * (1 - v)); P(x, 'm8nimai', px, py, 66, { r: v ? -v * 4 : u * u * 20, a: 1 - v ** 3 }); if (!v) speed(x, px - 14, py, 1, 0, 5, 0.8 * u); } impact(x, t, c, imp(c)); stars(x, t, c.hit + 40, p.x, p.y - 20); },
  }],
  m15_sb_shut: ['shellroof', 'cyan', { bg: 'm8hama', h: 620, len: 1440, i: 'shield', ic: '#ffd0dc', rise: 'star', rc: '#fff0f4' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 66); if (!c.foe) BR(x, c, 'm8kame', cx, cy + 8, 80 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), k = back(seg(t, 200, 520)), H = c.foe ? c.F.y : c.C.y; P(x, 'm8nimai', 128, lerp(-60, H - 52, Math.min(1.06, k)), 168, { a: 0.92 * f, sy: 0.72 }); if (k > 0) rays(x, 128, H - 40, 120 * Math.min(1, k), '#ffe0ea', 0.35 * f, { r: t / 2400, n: 14 }); heal(x, t, c); },
  }],
  // ───────────── ヨコドリュウ ─────────────
  m15_gs_snatch: ['snatchdive', 'orange', { bg: 'm8hama', h: 500, len: 1340, r: 34, bits: 'feather', bc: '#ffd0b8', o: ['bang'], oc: '#ffd84a' }, {
    u(x, t, c) { bg(x, t, c); if (t < 200) BR(x, c, 'm8yoko', 50, 46, 76 * pop(t, 0), { t }); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 180, c.hit)), v = easeOut(seg(t, c.hit, c.hit + 460)), a = 1 - seg(t, c.hit + 380, c.hit + 520), px = v ? lerp(p.x, 262, v) : lerp(40, p.x - 6, u), py = v ? lerp(p.y - 14, 16, v) : lerp(12, p.y - 14, u); if (t > 180 && a > 0) { speed(x, px - 8, py, v ? 0.8 : 0.7, v ? -0.6 : 0.7, 5, 0.7 * a); Q(x, c, 'm8yoko', px, py, 72, { t, a, r: v ? -0.4 : 0.6 }); if (v) P(x, 'm8bento', px + 8, py + 26, 26, { a, r: sin(t / 60) * 0.2 }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_gs_flock: ['gullstorm', 'wind', { bg: 'm8hama', h: 600, len: 1440, r: 30, bits: 'feather', bc: '#ffe0d0' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm8yoko', 128, 40 + sin(t / 110) * 4, 74 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y; for (let i = 0; i < 9; i++) { const v = seg(t, 240 + i * 60, 880 + i * 60); if (v > 0 && v < 1) P(x, 'm8yoko', lerp(-30, 290, v), H - 34 + sin(v * 8 + i * 2) * 20 + (i % 3) * 14, 34, { a: sin(v * PI) ** 0.5 * f, sy: 0.8 + Math.abs(sin(t / 60 + i)) * 0.4 }); } for (let i = 0; i < 22; i++) { const v = ((t - 200) / 480 + hash(i)) % 1, y = H - 50 + hash(i * 3) * 80, a = seg(t, 260, 420) * f; line(x, `M${v * 330 - 60} ${y}q30 -8 60 0`, i % 2 ? '#ffffff' : '#c8f0ff', 2, a * sin(Math.max(0, v) * PI) * 0.8); } impact(x, t, c, imp(c)); },
  }],
  // ───────────── ゴッツンリュウ ─────────────
  m15_dm_bump: ['headbump', 'orange', { bg: 'm8kusa', h: 560, len: 1360, r: 46, bits: 'rock', bc: '#e8e4ec', dust: '#e0f0c0', o: ['quest'], oc: '#ffe08a' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, A = from(c, 40, 72), q = seg(t, 80, 280), u = easeIn(seg(t, 300, c.hit)), v = seg(t, c.hit + 60, c.hit + 420), px = v ? lerp(p.x - 30, p.x - 74, easeOut(v)) : lerp(A[0] - q * 10, p.x - 26, u), py = lerp(A[1], p.y - 6, Math.max(u, v ? 1 : 0)) - sin(v * PI) * 16; Q(x, c, 'm8ishi', px, py, 78 * pop(t, 0), { t, r: v ? -0.2 * (1 - v) : 0.1 + u * 0.36, a: fin(t, c) }); if (q > 0 && u === 0) for (let i = 0; i < 4; i++) mist(x, px - 20 - i * 9, py + 26, 6 + i * 2, '#d8f0a8', 0.6 * q, i); if (u > 0 && u < 1) speed(x, px - 16, py, 1, 0.1, 5, 0.8); impact(x, t, c, imp(c)); stars(x, t, c.hit + 40, p.x, p.y - 22, 6, 28); mark(x, t, c); },
  }],
  m15_dm_quake: ['stampede', 'gold', { bg: 'm8kusa', h: 620, len: 1440, r: 32, bits: 'rock', bc: '#c8b07a', dust: '#e8f0c0', o: ['downarrow'], oc: '#c8e0ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y; for (let k = 0; k < 4; k++) { const v = seg(t, 60 + k * 120, 820 + k * 120), px = lerp(-50, 310, v), py = H - 14 + (k % 2) * 14 - Math.abs(sin(t / 60 + k)) * 9; if (v > 0 && v < 1) { for (let i = 0; i < 5; i++) mist(x, px - 20 - i * 12, py + 28 - i * 2, 7 + i * 2.4, '#e4ecb8', 0.6 * (1 - i / 6), i); if (k === 1) Q(x, c, 'm8ishi', px, py, 74, { t, r: 0.14 }); else P(x, 'm8ishi', px, py, 60, { r: 0.14 }); } } for (let i = 0; i < 4; i++) { const w = seg(t, 240 + i * 150, 640 + i * 150); if (w > 0 && w < 1) ring(x, 50 + i * 52, H + 20, 10 + w * 60, '#fff4c0', (1 - w) * 0.8 * f, { sy: 0.24 }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── コブンブン ─────────────
  m15_ar_club: ['tailhammer', 'orange', { bg: 'm8kusa', h: 600, len: 1380, r: 48, bits: 'rock', bc: '#f0c890', dust: '#f4f0c8', o: ['downarrow'], oc: '#ffb0a0' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm8kobu', 46, 66, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 220, c.hit)), v = seg(t, c.hit, c.hit + 420), a = 1 - seg(t, c.hit + 260, c.hit + 420), y = lerp(-46, p.y - 18, u) - sin(v * PI) * 18; if (t > 220 && a > 0) { ribbon(x, [0, 0.33, 0.66, 1].map((q) => [lerp(p.x - 70, p.x, q), lerp(y - 60, y - 14, q) - sin(q * PI) * 26]), 13, ['#3e5494', '#8aa4e0', '#dce8ff'], a, { over: true, prof: () => 1 }); for (const [dx, dy] of [[-13, 4], [13, 4], [0, -10]]) { fill(x, `E${p.x + dx} ${y + dy} 16 15`, '#5a3414', a); fill(x, `E${p.x + dx} ${y + dy} 14.4 13.4`, '#f0b870', a); fill(x, `E${p.x + dx - 4} ${y + dy - 4} 5 4`, '#fff0d0', a); } } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_ar_swing: ['clubspin', 'gold', { bg: 'm8kusa', h: 580, len: 1420, r: 34, bits: 'rock', bc: '#f0c890' }, {
    u(x, t, c) { bg(x, t, c); const g = seg(t, 100, 360); B(x, c, 'm8kobu', 128, 58, 82 * pop(t, 0), { t, a: fin(t, c), sx: g > 0 ? (cos(t / 80) < 0 ? -1 : 1) * (0.5 + Math.abs(cos(t / 80)) * 0.5) : 1 }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 56), g = seg(t, 200, 440) * f, H = c.C.y; if (g > 0) { const b = t / 76, R = 96 * easeOut(g), px = A[0] + cos(b) * R, py = lerp(A[1], H, 0.7) + sin(b) * R * 0.34; ribbon(x, Array.from({ length: 14 }, (_, i) => { const q = b - i * 0.13; return [A[0] + cos(q) * R, lerp(A[1], H, 0.7) + sin(q) * R * 0.34]; }), 20, ['#d89a20', '#ffe08a', '#ffffff'], 0.7 * g, { prof: (q) => 1 - q }); for (const [dx, dy] of [[-7, 2], [7, 2], [0, -6]]) { fill(x, `E${px + dx} ${py + dy} 9.4 8.8`, '#5a3414', g); fill(x, `E${px + dx} ${py + dy} 8.2 7.6`, '#f0b870', g); } } for (let i = 0; i < 12; i++) { const b = t / 200 + i, R = 40 + hash(i) * 90; P(x, 'leaf', 128 + cos(b) * R, H - 24 + sin(b) * R * 0.3, 11, { a: 0.9 * g, r: b * 2, c: '#a8e068' }); } impact(x, t, c, imp(c)); },
  }],
  // ───────────── ウマバッタ ─────────────
  m15_bg_hop: ['skyhop', 'green', { bg: 'm8kusa', h: 680, len: 1400, r: 42, bits: 'leaf', bc: '#a8e068', dust: '#e8f8c0' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 60, 220); if (t < 240) BR(x, c, 'm8batta', 48, 74 + q * 6, 78 * pop(t, 0), { t, sy: 1 - q * 0.24, sx: 1 + q * 0.1 }); if (t > c.hit + 460) BR(x, c, 'm8batta', 48, 70, 78 * pop(t, c.hit + 460), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, up = seg(t, 230, 420), dn = easeIn(seg(t, c.hit - 200, c.hit)), v = seg(t, c.hit, c.hit + 420), A = from(c, 48, 70); if (up > 0 && up < 1) { const y = lerp(A[1], -60, easeOut(up)); Q(x, c, 'm8batta', A[0] + up * 26, y, 72, { r: -0.5 }); for (let i = 0; i < 4; i++) line(x, `M${A[0] - 12 + i * 10} ${y + 40}l0 26`, '#ffffff', 2, 0.8); } if (up >= 1 && dn < 1) shadow(x, p.x, p.y + 22, lerp(12, 34, dn), 0.5); if (dn > 0 && v < 1) Q(x, c, 'm8batta', p.x + v * 50, v ? p.y - 20 - sin(v * PI) * 56 : lerp(-70, p.y - 20, dn), 74, { r: v ? 0.3 : 0.4, a: 1 - v ** 3 }); impact(x, t, c, imp(c)); },
  }],
  m15_bg_chirp: ['wingchirp', 'green', { bg: 'm8kusa', h: 600, len: 1420, i: 'feather', ic: '#b8f08a', rise: 'leaf', rc: '#c8f48a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 60); if (!c.foe) BR(x, c, 'm8batta', cx + sin(t / 14) * 0.8, cy, 88 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); for (let i = 0; i < 6; i++) { const v = seg(t, 160 + i * 120, 760 + i * 120); if (v > 0 && v < 1) { ring(x, cx, cy, 20 + v * 100, i % 2 ? '#e4ffb0' : '#ffffff', (1 - v) * 0.8 * f, { sy: 0.6 }); for (const s of [-1, 1]) line(x, `M${cx + s * (30 + v * 60)} ${cy - 20}l${s * 7} -7l${s * 5} 9l${s * 7} -8`, '#8ad04a', 2.4, (1 - v) * f); } } heal(x, t, c); },
  }],
  // ───────────── マキマイマイ ─────────────
  m15_sn_spin: ['shelltop', 'gold', { bg: 'm8kai', h: 520, len: 1380, r: 40, bits: 'star', bc: '#ffe8a0' }, {
    u(x, t, c) { bg(x, t, c); if (t < 220) BR(x, c, 'm8maki', 44, 66, 78 * pop(t, 0), { t, a: 1 - seg(t, 170, 220) }); if (t > c.hit + 440) BR(x, c, 'm8maki', 44, 66, 78 * pop(t, c.hit + 440), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 44, 76), u = seg(t, 200, c.hit), v = seg(t, c.hit, c.hit + 420); if (t > 200 && v < 1) { const k = easeInOut(u), px = v ? p.x + v * 40 : lerp(A[0], p.x - 8, k) + sin(u * PI * 4) * 14 * (1 - u), py = v ? p.y - v * 30 : lerp(A[1], p.y - 4, k), sq = 0.5 + Math.abs(cos(t / 36)) * 0.5; Q(x, c, 'm8maki', px, py, 66, { r: t / 60, sx: sq, a: 1 - v ** 3 }); for (let i = 0; i < 3; i++) ring(x, px, py + 18 - i * 14, 26 + i * 4, i % 2 ? '#7ac8e8' : '#ffffff', 0.7 * (1 - v), { sy: 0.24 }); } impact(x, t, c, imp(c)); },
  }],
  m15_sn_uzu: ['sleepspiral', 'cyan', { bg: 'm8kai', h: 640, len: 1480, r: 30, bits: 'star', bc: '#c8ecff', o: ['zzz'], oc: '#d8e0ff' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm8maki', 128, 52, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 122, 52), H = c.C.y, g = easeOut(seg(t, 160, 620)); if (g > 0) for (let k = 0; k < 3; k++) ribbon(x, Array.from({ length: 30 }, (_, i) => { const q = i / 29, b = q * TAU * 1.5 + k * TAU / 3 - t / 420, r = q * 128 * g; return [lerp(A[0], 128, g * 0.6) + cos(b) * r, lerp(A[1], H - 8, g * 0.8) + sin(b) * r * 0.42]; }), 12, WATER, 0.62 * f * g, { over: true, prof: (q) => 0.25 + q * 0.75 }); for (let i = 0; i < 9; i++) { const v = (t / 1300 + hash(i)) % 1; if (t > 300) P(x, 'm8awa', hash(i * 3) * 256, H + 20 - v * 96, 8 + hash(i) * 8, { a: sin(v * PI) * f }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── フワランプ ─────────────
  m15_jl_zap: ['jellyzap', 'gold', { bg: 'm8kai', h: 540, len: 1360, r: 36, bits: 'star', bc: '#fff0a0', o: ['star'], oc: '#ffe04a' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm8lamp', 70, 44 + sin(t / 150) * 4, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 72, 66), u = easeInOut(seg(t, 180, c.hit - 40)), o = 1 - seg(t, c.hit + 260, c.hit + 460); if (u > 0 && o > 0) for (let k = 0; k < 3; k++) ribbon(x, Array.from({ length: 12 }, (_, i) => { const q = i / 11 * u; return [lerp(A[0] + (k - 1) * 6, p.x + (k - 1) * 9, q), lerp(A[1], p.y - 8, q) + sin(q * 9 + t / 90 + k) * 7]; }), 4.4, k % 2 ? ['#c85a8a', '#ffb0d0', '#ffffff'] : ['#4a68b0', '#8ab0f0', '#ffffff'], o, { over: true, prof: () => 1 }); const z = seg(t, c.hit - 20, c.hit + 420); if (z > 0 && z < 1) for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + Math.floor(t / 70), r = 18 + hash(i + Math.floor(t / 70)) * 26; line(x, `M${p.x + cos(b) * 8} ${p.y + sin(b) * 8}l${cos(b + 0.5) * r * 0.5} ${sin(b + 0.5) * r * 0.5}l${cos(b - 0.5) * r * 0.5} ${sin(b - 0.5) * r * 0.5}`, i % 2 ? '#fff4a0' : '#8ad0ff', 2.6, 1 - z); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_jl_glow: ['jellyglow', 'gold', { bg: 'm8kai', h: 640, len: 1460, i: 'heart', ic: '#ffc0d8', rise: 'star', rc: '#fff0b0' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 52), k = easeOut(seg(t, 200, 620)); for (const [r, a] of [[104, 0.3], [64, 0.5], [36, 0.7]]) glow(x, cx, cy, r * k, '#ffe8a0', a * f); if (!c.foe) BR(x, c, 'm8lamp', cx, cy + sin(t / 220) * 5, 88 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { heal(x, t, c); const f = fin(t, c); for (let i = 0; i < 14; i++) { const v = (t / 1200 + hash(i)) % 1; if (t > 300) glow(x, hash(i * 3) * 256 + sin(v * 6 + i) * 8, 134 - v * 104, 5 + hash(i) * 4, i % 2 ? '#fff0a8' : '#b8d8ff', sin(v * PI) * 0.8 * f); } },
  }],

  // ───────────── 大ガニの チョキと パチ ─────────────
  m15t_choki: ['bigsnip', 'red', { bg: 'm8kai', h: 500, len: 1220, r: 42, bits: 'star', bc: '#ffd0c0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 120, c.hit)), a = 1 - seg(t, c.hit + 240, c.hit + 420), px = lerp(p.x + 70, p.x + 8, u), py = lerp(p.y - 80, p.y - 10, u); P(x, 'm8hasami', px, py, 116 * pop(t, 0), { a, r: -2.4 - u * 0.3 }); if (u > 0 && u < 1) speed(x, px, py, -0.6, 0.8, 5, 0.7); const g = seg(t, c.hit - 30, c.hit + 90), o = 1 - seg(t, c.hit + 120, c.hit + 340); if (g > 0 && o > 0) for (const d of [-1, 1]) ribbon(x, Array.from({ length: 10 }, (_, i) => { const q = i / 9 * g; return [p.x + d * lerp(-44, 44, q), p.y - 34 + q * 60]; }), 8 * o, ['#c82a1a', '#ffb0a0', '#ffffff'], o); impact(x, t, c, imp(c)); },
  }],
  m15t_pachi: ['clapclap', 'cyan', { bg: 'm8kai', h: 440, len: 1260, r: 34, bits: 'star', bc: '#c8e4ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, a = 1 - seg(t, c.hit + 420, c.hit + 580), k = t < c.hit ? 1 - easeIn(seg(t, 160, c.hit)) : Math.abs(sin((t - c.hit) / 200 * PI)) * 0.8 * (1 - seg(t, c.hit + 200, c.hit + 300)); for (const s of [-1, 1]) P(x, 'm8hasamiao', p.x + s * (18 + k * 40), p.y - 12, 84 * pop(t, 0), { a, sx: -s, r: s * (0.2 + k * 0.4) }); impact(x, t, c, imp(c)); for (let i = 0; i < 2; i++) { const v = seg(t, c.hit + i * 200, c.hit + 300 + i * 200); if (v > 0 && v < 1) ring(x, p.x, p.y - 10, 10 + v * 50, '#ffffff', 1 - v); } },
  }],
  m15t_foam: ['crabfoam', 'cyan', { bg: 'm8kai', h: 620, len: 1440, r: 30, bits: 'star', bc: '#e8f8ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 50), H = c.C.y; for (let i = 0; i < 44; i++) { const s0 = 120 + hash(i * 3) * 460, u = seg(t, s0, s0 + 720), tx = hash(i * 7) * 290 - 16, r = 10 + hash(i * 5) * 20; if (u > 0 && u < 1) P(x, 'm8awa', lerp(A[0], tx, easeOut(u)) + sin(u * 7 + i) * 5, lerp(A[1], H + (hash(i) - 0.4) * 44, u) - sin(u * PI) * 26, r * (0.4 + u * 0.6), { a: u > 0.86 ? (1 - u) / 0.14 : f }); } impact(x, t, c, imp(c)); },
  }],
  m15t_sand: ['sidestepsand', 'gold', { bg: 'm8kai', h: 600, len: 1420, r: 30, bits: 'rock', bc: '#f0d8b8', dust: '#fff0dc' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y; for (let k = 0; k < 3; k++) { const v = seg(t, 40 + k * 220, 500 + k * 220), d = k % 2 ? -1 : 1; if (v > 0 && v < 1) { const px = d > 0 ? lerp(-40, 296, v) : lerp(296, -40, v); for (let i = 0; i < 9; i++) mist(x, px - d * i * 15, H + 16 - i * 2, 8 + i * 2.8, i % 2 ? '#e8ccb0' : '#fff0e0', 0.7 * (1 - i / 10), i); P(x, 'm8kaniao', px, H - 14 - Math.abs(sin(t / 36)) * 4, 62, { r: sin(t / 50) * 0.08 }); } } for (let i = 0; i < 26; i++) { const v = seg(t, 260 + i * 18, 900 + i * 18); if (v > 0 && v < 1) fill(x, `E${hash(i * 3) * 256} ${H + 20 - sin(v * PI) * (30 + hash(i) * 50)} 2.6 2.2`, '#fff0d0', (1 - v) * f); } impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: 赤と 青の 大きな はさみが 両側から 上がる
  m15t_raise: ['clawraise', 'red', { bg: 'm8kai', h: 560, len: 1540 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = seg(t, 420, 700); glow(x, 46, 60, 60 * k, '#ff7a6a', 0.55 * f); glow(x, 210, 60, 60 * k, '#6aa8ff', 0.55 * f); },
    f(x, t, c) { const f = fin(t, c), u = back(seg(t, 100, 440)), sh = t > 440 ? sin(t / 34) * 1.6 : 0, y = lerp(170, 70, Math.max(0, u)); P(x, 'm8hasami', 48 + sh, y, 106, { a: f, r: 0.3 + sin(t / 220) * 0.05 }); P(x, 'm8hasamiao', 208 - sh, y, 106, { a: f, sx: -1, r: -0.3 - sin(t / 220) * 0.05 }); if (t > 440 && t < 700) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(x, `M${128 + s * (80 + i * 8)} 112l${s * 3} 14`, '#ffffff', 2, 1 - seg(t, 560, 700)); const g = seg(t, 620, 780); if (g > 0) { glow(x, 128, 76, 22, '#ffc85a', 0.8 * g * f); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const w = (t / 420 + i / 3) % 1, px = 128 + s * lerp(52, 12, w); line(x, `M${px + s * 7} 66L${px} 76L${px + s * 7} 86`, '#ffd02a', 3.6, sin(w * PI) * g * f); } } },
  }],
  // はさみうち: 両側から ガッチーン
  m15t_snap: ['pincersnap', 'red', { bg: 'm8kai', h: 620, len: 1380, r: 52, bits: 'star', bc: '#ffe0d0', dust: '#fff0f0', o: ['bang'], oc: '#ffc82a' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 160, c.hit)), v = easeOut(seg(t, c.hit + 160, c.hit + 460)), a = 1 - seg(t, c.hit + 260, c.hit + 460), d = lerp(132, 24, u) + v * 40, q = seg(t, 0, 160); for (const [n, s] of [['m8hasami', -1], ['m8hasamiao', 1]]) P(x, n, p.x + s * d, p.y - 2, 112, { a: a * q, sx: s, r: s * -1.05 }); if (u > 0 && u < 1) for (const s of [-1, 1]) speed(x, p.x + s * d, p.y, -s, 0, 4, 0.6); impact(x, t, c, imp(c)); const w = seg(t, c.hit, c.hit + 420); if (w > 0 && w < 1) for (const [r, col] of [[60, '#ff8a6a'], [92, '#8ab8ff']]) ring(x, p.x, p.y - 6, 14 + w * r, col, 1 - w); mark(x, t, c); },
  }],
  // 目を 回す: 頭の 上を 星が まわる
  m15t_dizzy: ['crabdizzy', 'gold', { bg: 'm8kai', h: 460, len: 1180 }, {
    u(x, t, c) { bg(x, t, c); fill(x, 'M-20 -20L280 -20L280 180L-20 180Z', '#1a3a48', 0.22 * fin(t, c)); },
    f(x, t, c) { const f = fin(t, c); P(x, 'm8kani', 128 + sin(t / 170) * 5, 74, 104 * pop(t, 0), { a: f, r: sin(t / 170) * 0.09 }); for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + t / 260; P(x, 'bigstar', 128 + cos(b) * 34, 30 + sin(b) * 9, 14, { a: f, c: i % 2 ? '#ffd84a' : '#ffffff', r: t / 200 }); } },
  }],

  // ───────────── 大ヤドカリの ヤドロック ─────────────
  m15h_punch: ['fistclaw', 'orange', { bg: 'm8kai', h: 500, len: 1220, r: 46, bits: 'rock', bc: '#f0b890', dust: '#fff0e8' }, {
    u(x, t, c) { bg(x, t, c); const u = seg(t, 120, c.hit); shadow(x, c.C.x, c.C.y + 24, lerp(20, 42, u), 0.5 * u * (1 - seg(t, c.hit + 200, c.hit + 400))); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit + 140, c.hit + 420), a = 1 - seg(t, c.hit + 280, c.hit + 420), y = lerp(-70, p.y - 26, u) - easeIn(v) * 90, k = sin(seg(t, c.hit, c.hit + 140) * PI) * 0.14; if (u > 0 && u < 1) for (let i = 0; i < 5; i++) line(x, `M${p.x - 26 + i * 13} ${y - 66}l0 30`, '#ffffff', 2.4, 0.7); P(x, 'm8gen', p.x, y, 104, { a, sx: 1 + k, sy: 1 - k }); impact(x, t, c, imp(c)); stars(x, t, c.hit + 40, p.x, p.y - 22, 6, 32); },
  }],
  m15h_spin: roll('stone'),
  m15h_spin_mirror: roll('mirror'),
  // 前ぶれ: 貝が みしみし・中で もぞもぞ
  m15h_tight: ['tightshell', 'gold', { bg: 'm8kai', h: 520, len: 1500 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), j = t > 260 ? sin(t / 22) * 1.8 * (0.5 + 0.5 * sin(t / 180)) : 0, k = t > 260 ? Math.abs(sin(t / 170)) * 0.05 : 0; P(x, 'm8ishigai', 128 + j, 60, 122 * pop(t, 0), { a: f, sx: 1 + k, sy: 1 - k }); P(x, 'm8yado', 136 + j * 1.6, lerp(108, 98, seg(t, 160, 420)), 56 * pop(t, 160), { a: f, r: sin(t / 90) * 0.08 }); if (t > 300) for (let i = 0; i < 7; i++) { const b = -PI + (i + 0.5) / 7 * PI, w = (t / 380 + i / 7) % 1; line(x, `M${128 + cos(b) * (66 + w * 12)} ${60 + sin(b) * (56 + w * 10)}L${128 + cos(b) * (76 + w * 14)} ${60 + sin(b) * (66 + w * 12)}`, '#fff4d0', 3, sin(w * PI) * f); } for (let i = 0; i < 4; i++) { const v = (t / 900 + i / 4) % 1; if (t > 300) P(x, 'm8awa', 100 + i * 24, 92 - v * 34, 9, { a: sin(v * PI) * f }); } },
  }],
  // 貝を ぬぐ: すぽーん。はだかで 大あわて
  m15h_off: ['shelloff', 'pink', { bg: 'm8kai', h: 560, len: 1520 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = seg(t, 330, 560); rays(x, 128, 96, 150 * k, '#fff0e0', 0.6 * k * f, { r: t / 3000, n: 14 }); },
    f(x, t, c) { const f = fin(t, c), q = seg(t, 80, 320), u = easeOut(seg(t, 320, 900)), px = 128 + u * 96, py = lerp(62, -76, u) + u * u * 40; if (t > 320) { P(x, 'm8yado', 128 + sin(t / 38) * 3, 84 - Math.abs(sin(t / 110)) * 6, 96 * pop(t, 320), { a: f, sx: t % 520 > 260 ? -1 : 1 }); for (const s of [-1, 1]) { const v = (t / 560 + (s > 0 ? 0.5 : 0)) % 1; P(x, 'heart', 128 + s * (26 + v * 12), 46 - v * 16, 13, { a: sin(v * PI) * f * seg(t, 520, 640), c: '#ff9ac0' }); } } if (u < 1) P(x, 'm8ishigai', px, py, 112, { a: 1 - seg(t, 760, 900), r: u * 2.4 + (t < 320 ? sin(t / 18) * 0.05 * q : 0), sy: t < 320 ? 1 + q * 0.1 : 1 }); const w = seg(t, 320, 640); if (w > 0 && w < 1) { ring(x, 128, 76, 20 + w * 60, '#ffe89a', 1 - w); for (let i = 0; i < 8; i++) tw(x, 128 + cos(i / 8 * TAU) * (30 + w * 36), 76 + sin(i / 8 * TAU) * (24 + w * 30), 14 * (1 - w), '#ffe04a', 1 - w, i); } },
  }],
  m15h_on: drop('stone'),
  m15h_on_stone: drop('stone'),
  m15h_on_mirror: drop('mirror'),
};

// 技 → [主役の しゅぞく, 主役の 部分]
export const M8_STAR = {
  m15_rn_kick: ['c15a_runner', '全身（走りながらける）'], m15_rn_dash: ['c15a_runner', '全身と、砂けむり'], m15_sb_roll: ['c15a_shellback', '二枚貝（転がる）'], m15_sb_shut: ['c15a_shellback', '開いた貝'],
  m15_gs_snatch: ['c15a_gullsaur', '全身と、お弁当'], m15_gs_flock: ['c15a_gullsaur', 'たくさんの翼'], m15_dm_bump: ['c15a_dome', '全身（頭突き）'], m15_dm_quake: ['c15a_dome', '走る群れ'],
  m15_ar_club: ['c15a_armor', 'しっぽのこぶ'], m15_ar_swing: ['c15a_armor', 'しっぽのこぶ（回る）'], m15_bg_hop: ['c15a_bug', '全身（はねる）'], m15_bg_chirp: ['c15a_bug', '全身と、羽音の波'],
  m15_sn_spin: ['c15a_snail', '全身（回る）'], m15_sn_uzu: ['c15a_snail', '全身と、水のうず'], m15_jl_zap: ['c15a_jelly', '長い足'], m15_jl_glow: ['c15a_jelly', '全身の光'],
  m15t_choki: ['c15a_twin', '赤いはさみ'], m15t_pachi: ['c15a_twin2', '青いはさみ'], m15t_foam: ['c15a_twin', 'あわ'], m15t_sand: ['c15a_twin2', '全身（横歩き）'], m15t_raise: ['c15a_twin', '赤と青のはさみ'], m15t_snap: ['c15a_twin', '赤と青のはさみ'], m15t_dizzy: ['c15a_twin', '全身と、回る星'],
  m15h_punch: ['c15a_hermit', 'げんこつのはさみ'], m15h_spin: ['c15a_hermit', '石の貝'], m15h_spin_mirror: ['c15a_hermit', '鏡の貝'], m15h_tight: ['c15a_hermit', '石の貝と、体'], m15h_off: ['c15a_hermit', 'はだかの体と、貝'],
  m15h_on: ['c15a_hermit', '石の貝'], m15h_on_stone: ['c15a_hermit', '石の貝'], m15h_on_mirror: ['c15a_hermit', '鏡の貝'],
};
const HEAVY = { m15_sb_roll: 'drive', m15_dm_bump: 'drive', m15_ar_club: 'drop', m15_bg_hop: 'drop', m15t_snap: 'drive', m15h_punch: 'drop', m15h_on: 'drop', m15h_on_stone: 'drop', m15h_on_mirror: 'drop' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M8)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M8_STAR[id][0]) });
export const m8Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m8Ids = () => [...DEF.keys()];
