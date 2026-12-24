// 第5部 第2章 第4幕「燃える氷」: 魔物 4しゅの 自分だけの 技（m16d_）・ヒエモエ（m16h_）の えんしゅつ
// （絵だけ。しくみは skfx-m10.js〜m13.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない・ちかちか させない・赤と 青は ゆっくり 1回だけ 出る（いれかわりで 点めつ しない）
// ・ボスの 技では 体を もう 1つ かかない（画面に 同時に 2ひき 出ない ように）
// ・★ 赤 ＝ 炎の 形・青 ＝ とげの 形・湯気 ＝ まるい くも。色だけで 見分けさせない
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, P, bg, mist, impact,
} from './skfx-k1-kit.js';
import './skfx-m12-props.js';
import './skfx-m13-props.js';
import './skfx-m14-props.js';
import { withStar } from './skfx-m1.js';
import { KIT } from './skfx-m5.js';
import { KIT12 } from './skfx-m12.js';

const { fin, imp, heal, pop, from, BR, Q, arc, speed, stars } = KIT;
const { targets, footY, HOTC, COLDC, STEAM, dim, steam, gust } = KIT12;
const idle0 = (x, t, c, prop, size = 78) => { if (t < 160 || t > c.hit + 640) BR(x, c, prop, 46, 64, size * pop(t, t < 160 ? 0 : c.hit + 640), { t, a: fin(t, c) }); };
const bits = (x, t, name, a0, cx, cy, n, o = {}) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + (o.gap || 0) * i, a0 + 700 + (o.gap || 0) * i), b = -PI * (0.06 + 0.88 * hash(i * 3)), R = (o.r || 60) * (0.6 + hash(i) * 0.7); if (v > 0 && v < 1) P(x, name, cx + cos(b) * R * v, cy + sin(b) * R * v + v * v * (o.g ?? 56), (o.s || 18) * (0.7 + hash(i * 7) * 0.6), { a: 1 - v ** 2, r: o.flat ? 0 : v * 5 + i }); } };
const waves = (x, t, a0, cx, cy, n, col, o = {}) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + i * 90, a0 + 620 + i * 90); if (v > 0 && v < 1) ring(x, cx, cy, 14 + v * (o.r || 130), i % 2 ? '#ffffff' : col, (1 - v) * 0.9, { sy: o.sy || 0.3 }); } };
// 足もとから 上へ 出る 物（炎・とげ）。ゆっくり 1回だけ 大きく なる
const sprout = (x, t, name, a0, n, cx, cy, w, s, a) => { for (let i = 0; i < n; i++) { const u = back(seg(t, a0 + Math.abs(i - (n - 1) / 2) * 70, a0 + 420 + Math.abs(i - (n - 1) / 2) * 70)), px = cx + (i - (n - 1) / 2) * (w / n), k = 1 - Math.abs(i - (n - 1) / 2) / n; if (u > 0) P(x, name, px, cy - s * 0.3 * u, s * (0.6 + k * 0.6) * u, { a, r: (i - (n - 1) / 2) * 0.09, sy: name === 'm12hono' ? 1 + sin(t / 170 + i) * 0.06 : 1 }); } };
// 投げる 物（下の 味方から 上の ボスへ・大きな 弧）
const toss = (x, t, c, name, size, cols) => {
  const f = fin(t, c), u = seg(t, 180, c.hit), e = arc([44, 150], [128, 66], u, 66);
  if (u < 1) { for (let i = 1; i < 6; i++) { const q = arc([44, 150], [128, 66], Math.max(0, u - i * 0.05), 66); mist(x, q[0], q[1], 9 - i, cols[i % cols.length], 0.5 * (u > 0 ? 1 : 0), i); } P(x, name, e[0], e[1], size * pop(t, 60), { a: f, r: name === 'm14ishi' ? sin(u * PI) * 0.5 : u * 5 }); }
  bits(x, t, name === 'm14ishi' ? 'm12hono' : 'm12yuki', c.hit, 128, 66, 10, { r: 62, s: 17, flat: name === 'm14ishi' });
  waves(x, t, c.hit, 128, 72, 3, cols[0], { r: 84, sy: 0.6 });
  impact(x, t, c, imp(c));
};

export const M14 = {
  // ───── アトツケ: そろり そろり… ちょん、ちょん ─────
  m16d_ms_step: ['tiptoe', 'cyan', { bg: 'm14ne', h: 660, len: 1480, r: 28, bits: 'm14ashi' }, {
    u(x, t, c) { bg(x, t, c); idle0(x, t, c, 'm14nezu'); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 46, 64), u = seg(t, 160, c.hit), v = seg(t, c.hit + 380, c.hit + 620); for (let i = 0; i < 6; i++) { const at = 180 + i * (c.hit - 200) / 6, k = pop(t, at), q = (i + 0.5) / 6; if (t > at) P(x, 'm14ashi', lerp(A[0], p.x - 30, q), lerp(A[1] + 24, p.y + 14, q) + (i % 2) * 9, 18 * k, { a: f, r: 1.2 }); } const px = lerp(A[0], p.x - 26, Math.floor(u * 6) / 6 + easeOut((u * 6) % 1) / 6 - (u >= 1 ? 1 / 6 : 0)), py = lerp(A[1], p.y - 10, u), two = t > c.hit ? Math.abs(sin((t - c.hit) / 120)) * 14 * (t < c.hit + 380 ? 1 : 0) : 0; if (t > 160 && v < 1) (c.foe ? P(x, 'm14nezu', px + two, py, 54, { a: 1 - v }) : Q(x, c, 'm14nezu', px + two, py, 74, { t, a: 1 - v })); for (const h of [0, 190]) bits(x, t, 'm14ashi', c.hit + h, p.x, p.y - 6, 4, { r: 46, s: 14 }); impact(x, t, c, imp(c)); },
  }],
  // 足あとが 道に なる
  m16d_ms_trail: ['glowtrail', 'green', { bg: 'm14ne', h: 640, len: 1500, i: 'feather', ic: '#a8ffdc', rise: 'star', rc: '#a8ffdc' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.34); if (!c.foe) BR(x, c, 'm14nezu', lerp(40, 200, easeInOut(seg(t, 120, 1000))), 58 - Math.abs(sin(t / 130)) * 4, 70 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 8; i++) { const at = 160 + i * 90, px = 22 + i * 30, py = Y + 4 + (i % 2) * 11; if (t > at) { glow(x, px, py, 24 * Math.min(1, pop(t, at)), '#6cffd0', 0.45 * f); P(x, 'm14ashi', px, py, 23 * pop(t, at), { a: f, r: 1.3 }); } } heal(x, t, c); },
  }],
  // ───── ボワット: むずむず… ぼわっ ─────
  m16d_sh_spore: ['sporepuff', 'pink', { bg: 'm14mori', h: 720, len: 1540, r: 28, bits: 'm14houshi' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); const q = seg(t, 160, 520) * (1 - seg(t, 560, 640)); BR(x, c, 'm14kinoko', 128 + sin(t / 30) * 1.6 * q, 58, 82 * pop(t, 0), { t, a: fin(t, c), sx: 1 + q * 0.12, sy: 1 - q * 0.12 }); },
    f(x, t, c) { const A = from(c, 128, 44), xs = targets(c), Y = c.C.y; glow(x, A[0], A[1], 74 * easeInOut(seg(t, 480, 760)), '#ffe08c', 0.6 * fin(t, c)); for (let i = 0; i < 30; i++) { const v = seg(t, 540 + hash(i) * 160, 1120 + hash(i) * 200), tx = xs[i % xs.length] + (hash(i * 3) - 0.5) * 76; if (v > 0 && v < 1) P(x, 'm14houshi', lerp(A[0], tx, easeOut(v)) + sin(v * 7 + i) * 5, lerp(A[1], Y + 2, v) - sin(v * PI) * 30, 10 + hash(i * 5) * 9, { a: sin(v * PI) }); } impact(x, t, c, imp(c)); },
  }],
  m16d_sh_lamp: ['mushroomlamp', 'gold', { bg: 'm14mori', h: 660, len: 1520, i: 'heart', ic: '#ffd8e8', rise: 'heart', rc: '#ffd890' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.36); if (!c.foe) BR(x, c, 'm14kinoko', 128, 52, 82 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), u = easeInOut(seg(t, 160, 800)); glow(x, 128, c.foe ? Y - 20 : 46, 40 + 90 * u, '#ffe08c', 0.5 * u * f); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) P(x, 'm14kinoko', 128 + s * (70 + i * 38), Y + 6 + i * 4, (30 - i * 7) * pop(t, 240 + i * 120), { a: f }); heal(x, t, c); },
  }],
  // ───── モグホタル: もこもこ… ぽこっ ─────
  m16d_ml_pop: ['molepop', 'orange', { bg: 'm14mori', h: 700, len: 1460, r: 36, bits: 'm14tsuchi', dust: '#a88488' }, {
    u(x, t, c) { bg(x, t, c); idle0(x, t, c, 'm14mogu'); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 46, 64), u = seg(t, 180, c.hit - 60); for (let i = 0; i < 7; i++) { const q = i / 6; if (u > q * 0.96) P(x, 'm14tsuchi', lerp(A[0], p.x, q), lerp(A[1] + 26, p.y + 18, q), 24 * pop(t, 180 + q * (c.hit - 240)), { a: f * 0.95, r: i }); } const v = back(seg(t, c.hit - 40, c.hit + 160)), w = seg(t, c.hit + 420, c.hit + 620); if (v > 0 && w < 1) { x.save(); if (c.foe) P(x, 'm14mogu', p.x, p.y + 20 - v * 32 + w * 30, 58, { a: 1 - w }); else Q(x, c, 'm14mogu', p.x, p.y + 24 - v * 34 + w * 30, 78, { t, a: 1 - w }); x.restore(); } bits(x, t, 'm14tsuchi', c.hit, p.x, p.y + 10, 9, { r: 72, s: 17 }); impact(x, t, c, imp(c)); stars(x, t, c.hit + 80, p.x, p.y - 38, 5, 24); },
  }],
  m16d_ml_glow: ['noselight', 'green', { bg: 'm14mori', h: 660, len: 1500, i: 'shield', ic: '#f0ffb0', rise: 'star', rc: '#e8ff7c' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.4); if (!c.foe) BR(x, c, 'm14mogu', 128, 56, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), u = easeInOut(seg(t, 200, 760)), A = from(c, 128, 60); glow(x, A[0], A[1], 26 + 70 * u, '#e8ff7c', 0.5 * f * u); if (c.foe) P(x, 'm14hana', A[0], A[1], 30 * pop(t, 160), { a: f }); for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + t / 1800, px = 128 + cos(b) * 104, py = Y - 20 + sin(b) * 26 + sin(t / 300 + i) * 4; P(x, 'm14hana', px, py, 13 * pop(t, 300 + i * 50), { a: f * 0.95 }); } heal(x, t, c); },
  }],
  // ───── ユラリン: ゆらーり… ぴりりっ ─────
  m16d_jl_zap: ['jellyzap', 'gold', { bg: 'm14mori', h: 760, len: 1560, r: 28, bits: 'm14biri' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.26); BR(x, c, 'm14kurage', 128 + sin(t / 300) * 12, 52 + sin(t / 220) * 4, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const A = from(c, 128, 74), Y = c.C.y, f = fin(t, c); targets(c).forEach((tx, i) => { const u = easeInOut(seg(t, 240 + i * 50, c.hit - 40 + i * 40)), z = 1 - seg(t, c.hit + 260, c.hit + 460); if (u <= 0 || z <= 0) return; let d = `M${A[0] + (i - 1) * 6} ${A[1]}`; for (let k = 1; k <= 12; k++) { const q = k / 12 * u; d += `L${lerp(A[0] + (i - 1) * 6, tx, q) + sin(q * 9 + t / 160 + i) * 9 * (1 - q * 0.4)} ${lerp(A[1], Y - 6, q)}`; } line(x, d, '#38308c', 6.4, z * f); line(x, d, '#c8c0ff', 4, z * f); line(x, d, '#ffffff', 1.4, z * f * 0.9); }); targets(c).forEach((tx, i) => { for (const s of [-1, 1]) P(x, 'm14biri', tx + s * 18, Y - 26, 24 * pop(t, c.hit + 40 + i * 40), { a: f * (1 - seg(t, c.hit + 360, c.hit + 560)), r: s * 0.2 }); }); impact(x, t, c, imp(c)); },
  }],
  m16d_jl_sway: ['airsea', 'cyan', { bg: 'm14mori', h: 660, len: 1540, i: 'staff', ic: '#d8d0ff', rise: 'star', rc: '#c8f8ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); fill(x, 'M-40 -40L296 -40L296 184L-40 184Z', '#3c78c8', 0.26 * f * seg(t, 0, 300)); if (!c.foe) BR(x, c, 'm14kurage', 128 + sin(t / 340) * 18, 50 + sin(t / 260) * 5, 78 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let r = 0; r < 3; r++) { let d = 'M-20 0'; d = `M-20 ${Y - 30 + r * 20}`; for (let i = 1; i <= 15; i++) d += `L${-20 + i * 20} ${Y - 30 + r * 20 + sin(i * 0.9 + t / 320 + r) * 5}`; line(x, d, r % 2 ? '#ffffff' : '#a8ecff', 3, 0.55 * f * seg(t, 120 + r * 90, 420 + r * 90)); } for (let i = 0; i < 16; i++) { const v = (t / 1500 + hash(i)) % 1, px = hash(i * 7) * 250 + sin(v * 6 + i) * 6; ring(x, px, Y + 14 - v * 90, 3 + hash(i * 3) * 4, '#e0ffff', sin(v * PI) * 0.9 * f); } heal(x, t, c); },
  }],

  // ═════════════ ヒエモエ ═════════════
  m16h_tail: ['startail', 'blue', { bg: 'm14shin', h: 560, len: 1340, r: 38, bits: 'm14toge' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit + 200, c.hit + 480); if (t < c.hit) P(x, 'bang', 128, 34, 34 * pop(t, 40), { a: 1 - seg(t, c.hit - 80, c.hit), c: '#ffe06a' }); if (u > 0 && v < 1) { P(x, 'm14shippo', lerp(p.x + 92, p.x + 6, u) - v * 70, lerp(p.y - 62, p.y - 12, u) - v * 22, 104, { a: 1 - v, r: lerp(0.9, -0.3, u) - v * 0.7 }); speed(x, p.x + 20, p.y - 26, -1, 0.5, 5, 0.7, '#bcf0ff'); } bits(x, t, 'm12hono', c.hit, p.x, p.y, 4, { r: 58, s: 15, flat: 1 }); bits(x, t, 'm12yuki', c.hit + 40, p.x, p.y, 5, { r: 66, s: 14 }); impact(x, t, c, imp(c)); },
  }],
  m16h_wing: ['flapwing', 'cyan', { bg: 'm14shin', h: 700, len: 1500, r: 32, bits: 'm12yuki' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.18); },
    f(x, t, c) { const A = from(c, 128, 56), f = fin(t, c), fl = sin(t / 105); for (const s of [-1, 1]) { x.save(); x.translate(A[0] + s * 62, A[1] - 4 + fl * 9); x.scale(-s, 1); P(x, 'm14hane', 0, 0, 72 * pop(t, 60), { a: f * (1 - seg(t, 1100, 1300)), r: fl * 0.32 }); x.restore(); } gust(x, t, c, A, 260, 34, ['#e8fbff', '#a8dcfc', '#ffe0d0'], { gap: 16, r: 24 }); for (let i = 0; i < 3; i++) P(x, 'sweat', A[0] - 26 + i * 26, A[1] - 44 + (i % 2) * 6, 15 * pop(t, 360 + i * 80), { a: f }); impact(x, t, c, imp(c)); },
  }],
  // 熱い！…いや、冷たい！（左が 炎・右が 雪）
  m16h_breath: ['hotcold', 'purple', { bg: 'm14shin', h: 760, len: 1580, r: 28, bits: 'star', bc: '#e8d8ff' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.32); },
    f(x, t, c) { const A = from(c, 128, 54), xs = targets(c), Y = c.C.y, f = fin(t, c); gust(x, t, c, [A[0], A[1] + 8], 200, 40, [...COLDC, ...HOTC], { gap: 14, r: 26 }); for (let i = 0; i < 22; i++) { const v = seg(t, 280 + i * 28, 880 + i * 28), hot = i % 2; if (v > 0 && v < 1) P(x, hot ? 'm12hono' : 'm12yuki', lerp(A[0], xs[i % xs.length] + (hash(i) - 0.5) * 70, v), lerp(A[1] + 8, Y, v) + sin(v * 6 + i) * 8, 13 + v * 9, { a: sin(v * PI), r: hot ? 0 : v * 4 + i }); } P(x, 'quest', A[0], A[1] - 38, 32 * pop(t, c.hit + 120), { a: f, c: '#ffe06a', r: sin(t / 260) * 0.16 }); impact(x, t, c, imp(c)); },
  }],
  // 色が 出る（ゆっくり 1回だけ）。赤 … 炎が ならぶ／ 青 … とげが ならぶ
  m16h_red: ['redhue', 'red', { bg: 'm14shin', h: 620, len: 1520 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.34); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 62), u = easeInOut(seg(t, 80, 760)); glow(x, cx, cy, 40 + 74 * u, '#ff5a3c', 0.55 * u * f); sprout(x, t, 'm12hono', 160, 9, cx, cy + 40, 210, 50, f); for (const s of [-1, 1]) P(x, 'bang', cx + s * 92, cy - 32, 30 * pop(t, 480), { a: f, c: '#ffd84a' }); },
  }],
  m16h_blue: ['bluehue', 'blue', { bg: 'm14shin', h: 620, len: 1520 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.34); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 62), u = easeInOut(seg(t, 80, 760)); glow(x, cx, cy, 40 + 74 * u, '#4a9cff', 0.55 * u * f); sprout(x, t, 'm14toge', 160, 9, cx, cy + 40, 210, 48, f); for (const s of [-1, 1]) P(x, 'bang', cx + s * 92, cy - 32, 30 * pop(t, 480), { a: f, c: '#ffd84a' }); },
  }],
  // 色が あふれる（炎と とげが まるく 広がる）
  m16h_burst: ['huespill', 'purple', { bg: 'm14shin', h: 720, len: 1560, r: 34, bits: 'star', bc: '#ffe0f0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.22); },
    f(x, t, c) { const A = from(c, 128, 58), Y = c.C.y; for (let i = 0; i < 30; i++) { const v = seg(t, 240 + hash(i) * 220, 940 + hash(i) * 240), b = i / 30 * TAU, R = 150 * easeOut(v); if (v > 0 && v < 1) P(x, i % 2 ? 'm14toge' : 'm12hono', A[0] + cos(b) * R, lerp(A[1] + sin(b) * R * 0.34, Y + sin(b) * 22, v), 18 + v * 16, { a: sin(v * PI), r: i % 2 ? b + PI / 2 : 0 }); } waves(x, t, 300, A[0], A[1] + 14, 4, '#e0b8ff', { r: 150 }); impact(x, t, c, imp(c)); },
  }],
  m16h_steam: ['nappysteam', 'white', { bg: 'm14shin', h: 480, len: 1320 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.22); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); rays(x, cx, cy, 96 * seg(t, 60, 420), '#fff0c0', 0.26 * f, { r: t / 3000, n: 12 }); steam(x, t, cx, cy + 34, 16, 0.6 * f, { w: 72, h: 84, r: 13, c: STEAM }); for (const [i, d] of [[0, -84], [1, 84]]) P(x, 'm14yuge', cx + d, cy + 6 + sin(t / 380 + i * 2) * 5, 46 * pop(t, 140 + i * 90), { a: f }); for (let i = 0; i < 3; i++) { const v = (t / 1500 + i / 3) % 1; P(x, 'zzz', cx + 26 + v * 26, cy - 24 - v * 34, 18 + v * 8, { a: sin(v * PI) * f, c: '#d8d0ff' }); } },
  }],
  // 命令: 雪玉を投げる・焼き石を投げる
  m16h_snow: ['snowtoss', 'cyan', { bg: 'm14shin', h: 620, len: 1420, r: 32, bits: 'm12yuki' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); },
    f(x, t, c) { toss(x, t, c, 'm13yukidama', 46, COLDC); },
  }],
  m16h_stone: ['stonetoss', 'orange', { bg: 'm14shin', h: 620, len: 1420, r: 32, bits: 'm12hono' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); },
    f(x, t, c) { toss(x, t, c, 'm14ishi', 48, HOTC); },
  }],
};

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
const H = 'c16d_hiemoe';
export const M14_STAR = {
  m16d_ms_step: ['c16d_mouse', '全身（ぬき足）と、光る足あと'], m16d_ms_trail: ['c16d_mouse', '全身と、光る足あとの道'], m16d_sh_spore: ['c16d_shroom', '全身（ふくらむ）と、光る胞子'], m16d_sh_lamp: ['c16d_shroom', '全身と、小さなきのこ'],
  m16d_ml_pop: ['c16d_moleling', '全身（飛び出す）と、土'], m16d_ml_glow: ['c16d_moleling', '全身と、鼻の光'], m16d_jl_zap: ['c16d_jelly', '全身と、光る長い足'], m16d_jl_sway: ['c16d_jelly', '全身と、空気のあわ'],
  m16h_tail: [H, 'しっぽ'], m16h_wing: [H, '羽'], m16h_breath: [H, '炎と雪の息'], m16h_red: [H, 'ならんだ炎'], m16h_blue: [H, 'ならんだ氷のとげ'], m16h_burst: [H, '炎ととげ'], m16h_steam: [H, 'まるい湯気'], m16h_snow: [H, '雪玉'], m16h_stone: [H, '焼き石'],
};
const HEAVY = { m16d_ml_pop: 'drop' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M14)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M14_STAR[id][0]) });
export const m14Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m14Ids = () => [...DEF.keys()];
