// 第5部 第3章「落ちてきた星」: 魔物の 自分だけの 技（m17a_）・ピカピカン（m17p_）の えんしゅつ ※ ネタバレ注意
// （絵だけ。しくみは skfx-m10.js〜m14.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない・ちかちか させない
// ・ボスの 技では 体を もう 1つ かかない（画面に 同時に 2ひき 出ない ように）
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, line,
  glow, rays, ring, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m12-props.js';
import './skfx-m15-props.js';
import { withStar } from './skfx-m1.js';
import { KIT } from './skfx-m5.js';
import { KIT12 } from './skfx-m12.js';

const { fin, imp, heal, pop, from, BR, Q, stars } = KIT;
const { targets, footY, dim, gust } = KIT12;
const idle0 = (x, t, c, prop, size = 78) => { if (t < 160 || t > c.hit + 640) BR(x, c, prop, 46, 64, size * pop(t, t < 160 ? 0 : c.hit + 640), { t, a: fin(t, c) }); };
const bits = (x, t, name, a0, cx, cy, n, o = {}) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + (o.gap || 0) * i, a0 + 700 + (o.gap || 0) * i), b = -PI * (0.06 + 0.88 * hash(i * 3)), R = (o.r || 60) * (0.6 + hash(i) * 0.7); if (v > 0 && v < 1) P(x, name, cx + cos(b) * R * v, cy + sin(b) * R * v + v * v * (o.g ?? 56), (o.s || 18) * (0.7 + hash(i * 7) * 0.6), { a: 1 - v ** 2, r: o.flat ? 0 : v * 5 + i }); } };
const waves = (x, t, a0, cx, cy, n, col, o = {}) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + i * 90, a0 + 620 + i * 90); if (v > 0 && v < 1) ring(x, cx, cy, 14 + v * (o.r || 130), i % 2 ? '#ffffff' : col, (1 - v) * 0.9, { sy: o.sy || 0.3 }); } };
// 下から のぼる 泡（しゃぼん玉）
const bubbles = (x, t, a0, n, cx, cy, w, h, a = 1, s = 16) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + hash(i) * 420, a0 + 900 + hash(i) * 420); if (v > 0 && v < 1) P(x, 'm15awa', cx + (hash(i * 3) - 0.5) * w * 2 + sin(v * 6 + i) * 6, cy - v * h, s * (0.6 + hash(i * 7) * 0.8) * Math.min(1, v * 5), { a: Math.min(1, (1 - v) * 3) * a }); } };
// ぴかーん（1回だけ 大きく なって 消える）
const shine = (x, t, a0, cx, cy, s, a = 1) => { const u = back(seg(t, a0, a0 + 220)), v = seg(t, a0 + 320, a0 + 700); if (u > 0 && v < 1) P(x, 'm15pika', cx, cy, s * u, { a: (1 - v) * a, r: v * 0.5 }); };

export const M15 = {
  // ───── コケボット: すう… すう… どすん ─────
  m17a_ms_nap: ['napbump', 'green', { bg: 'm15tetsu', h: 740, len: 1500, r: 38, bits: 'leaf', bc: '#a8e078', dust: '#c8d8a0' }, {
    u(x, t, c) { bg(x, t, c); idle0(x, t, c, 'm15koke'); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 46, 64), u = seg(t, 180, c.hit), st = Math.floor(u * 5) / 5 + easeInOut((u * 5) % 1) / 5 * (u < 1 ? 1 : 0), v = seg(t, c.hit + 380, c.hit + 620), px = lerp(A[0], p.x - 16, Math.min(1, st)), py = lerp(A[1], p.y - 8, Math.min(1, st)) - Math.abs(sin(u * PI * 5)) * 6; if (t > 160 && v < 1) (c.foe ? P(x, 'm15koke', px, py, 60, { a: 1 - v, r: sin(u * PI * 5) * 0.09 }) : Q(x, c, 'm15koke', px, py, 78, { t, a: 1 - v, r: sin(u * PI * 5) * 0.09 })); for (let i = 0; i < 3; i++) { const q = (t / 1100 + i / 3) % 1; if (t < c.hit) P(x, 'zzz', px + 16 + q * 14, py - 24 - q * 24, 13 + q * 8, { a: sin(q * PI) * f, c: '#d8f0ff' }); } impact(x, t, c, imp(c)); if (t > c.hit + 80) P(x, 'sweat', p.x + 22, p.y - 34, 18 * pop(t, c.hit + 80), { a: f }); },
  }],
  // こけの ふとんが ふわり
  m17a_ms_pillow: ['mossfuton', 'green', { bg: 'm15tetsu', h: 640, len: 1500, i: 'shield', ic: '#d0f49c', rise: 'heart', rc: '#c8f0a0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.18); if (!c.foe) BR(x, c, 'm15koke', 128, 50, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 4; i++) { const u = easeOut(seg(t, 160 + i * 90, 720 + i * 90)), px = 34 + i * 63; if (u > 0) P(x, 'm15futon', px + sin(u * PI * 2) * 9 * (1 - u), lerp(Y - 92, Y - 8, u), 54, { a: f * Math.min(1, u * 4), r: sin(u * PI * 3) * 0.16 * (1 - u) }); } heal(x, t, c); },
  }],
  // ───── サビマル: もぐ もぐ ─────
  m17a_rs_munch: ['rustmunch', 'orange', { bg: 'm15tetsu', h: 640, len: 1480, r: 28, bits: 'rock', bc: '#c87848' }, {
    u(x, t, c) { bg(x, t, c); idle0(x, t, c, 'm15sabi'); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, 160, c.hit - 60)), v = seg(t, c.hit + 420, c.hit + 640), chew = t > c.hit - 60 && t < c.hit + 420 ? Math.abs(sin((t - c.hit) / 95)) : 0, px = lerp(A[0], p.x - 26, u) + chew * 10, py = lerp(A[1], p.y - 6, u); if (t > 160 && v < 1) (c.foe ? P(x, 'm15sabi', px, py, 56, { a: 1 - v, r: u < 1 ? u * 6.28 : 0, sy: 1 - chew * 0.1 }) : Q(x, c, 'm15sabi', px, py, 76, { t, a: 1 - v, sy: 1 - chew * 0.1 })); bits(x, t, 'rock', c.hit, p.x + 4, p.y - 6, 5, { r: 44, s: 11 }); bits(x, t, 'rock', c.hit + 200, p.x + 4, p.y - 6, 5, { r: 48, s: 10 }); impact(x, t, c, imp(c)); shine(x, t, c.hit + 420, p.x + 6, p.y - 18, 34); },
  }],
  // ころころ… 通った 所が ぴかっ
  m17a_rs_polish: ['rollpolish', 'gold', { bg: 'm15tetsu', h: 660, len: 1500, i: 'sword', ic: '#fff0c0', rise: 'star', rc: '#ffe8a0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.18); if (!c.foe) BR(x, c, 'm15sabi', lerp(36, 210, easeInOut(seg(t, 120, 980))), 58, 72 * pop(t, 0), { t, a: fin(t, c), r: seg(t, 120, 980) * 12.56 }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), u = easeInOut(seg(t, 160, 900)); if (c.foe) P(x, 'm15sabi', lerp(20, 236, u), Y - 10, 42 * pop(t, 80), { a: f, r: u * 12.56 }); for (let i = 0; i < 5; i++) shine(x, t, 260 + i * 140, 34 + i * 47, Y - 24, 32, f); heal(x, t, c); },
  }],
  // ───── チリンバサ: ちりりーん（鳴る 風）─────
  m17a_ch_ring: ['chimegust', 'cyan', { bg: 'm15tetsu', h: 740, len: 1540, r: 28, bits: 'm15ha' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); BR(x, c, 'm15chirin', 128, 52 + sin(t / 170) * 4, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const A = from(c, 128, 60), xs = targets(c), Y = c.C.y; gust(x, t, c, A, 240, 26, ['#d8fff0', '#a8f0dc', '#f4fff8'], { gap: 18, r: 20 }); for (let i = 0; i < 16; i++) { const v = seg(t, 240 + i * 26, 860 + i * 26); if (v > 0 && v < 1) P(x, 'm15ha', lerp(A[0], xs[i % xs.length] + (hash(i) - 0.5) * 60, v) + sin(v * 7 + i) * 9, lerp(A[1], Y, v) - sin(v * PI) * 20, 13 + v * 8, { a: sin(v * PI), r: v * 7 + i }); } for (let i = 0; i < 5; i++) { const v = seg(t, 160 + i * 130, 800 + i * 130); if (v > 0 && v < 1) P(x, 'note', A[0] + (i - 2) * 26, A[1] - 24 - v * 26, 17, { a: sin(v * PI), c: '#ffe08c' }); } impact(x, t, c, imp(c)); },
  }],
  m17a_ch_lull: ['chimelull', 'cyan', { bg: 'm15tetsu', h: 660, len: 1540, i: 'staff', ic: '#c8fff0', rise: 'note', rc: '#ffe8a0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.26); if (!c.foe) BR(x, c, 'm15chirin', 128, 52, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 4; i++) { const px = 36 + i * 61; P(x, 'm15suzu', px, Y - 50 + (i % 2) * 6, 40 * pop(t, 120 + i * 110), { a: f, r: sin(t / 260 + i * 1.3) * 0.2 }); const v = seg(t, 300 + i * 150, 900 + i * 150); if (v > 0 && v < 1) ring(x, px, Y - 50, 10 + v * 32, '#c8fff0', (1 - v) * 0.8 * f, { sy: 0.8 }); } heal(x, t, c); },
  }],

  // ═════════════ ピカピカン ═════════════
  m17p_brush: ['brushscrub', 'blue', { bg: 'm15tetsu', h: 520, len: 1360, r: 32, bits: 'm15awa' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.1); },
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeOut(seg(t, 120, c.hit - 60)); for (let i = 0; i < 4; i++) { const d = i - 1.5, sw = t > c.hit - 60 && t < c.hit + 460 ? sin((t - c.hit) / 62 + i) * 13 : 0; if (u > 0) P(x, 'm15brush', p.x + d * 24 * (2 - u) + sw, lerp(p.y - 92, p.y - 24, u), 54, { a: f * Math.min(1, u * 3) * (1 - seg(t, c.hit + 480, c.hit + 660)), r: d * 0.16 }); } bubbles(x, t, c.hit - 60, 10, p.x, p.y + 6, 34, 50, f, 15); impact(x, t, c, imp(c)); shine(x, t, c.hit + 420, p.x + 16, p.y - 20, 34); },
  }],
  m17p_mop: ['mopspin', 'cyan', { bg: 'm15tetsu', h: 700, len: 1500, r: 30, bits: 'm15awa' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.1); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, u = easeInOut(seg(t, 160, 1080)); for (const s of [0, 1]) { const q = s ? 1 - u : u, px = lerp(-20, 276, q); P(x, 'm15mop', px, Y - 26 + s * 6, 66, { a: f, sx: Math.cos(t / 120 + s * 2) * 0.35 + 0.8, r: (s ? -1 : 1) * 0.16 }); line(x, `M${s ? px : -20} ${Y + 12 + s * 5}L${s ? 276 : px} ${Y + 12 + s * 5}`, '#e8faff', 5, 0.5 * f); } waves(x, t, c.hit - 120, 128, Y + 6, 3, '#a8e4ff', { r: 150 }); impact(x, t, c, imp(c)); for (let i = 0; i < 4; i++) shine(x, t, c.hit + 200 + i * 90, 40 + i * 58, Y + 2, 24, f); },
  }],
  m17p_shower: ['washshower', 'blue', { bg: 'm15tetsu', h: 760, len: 1580, r: 28, bits: 'sweat' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, xs = targets(c); for (let i = 0; i < 44; i++) { const v = ((t - 260) / 520 + hash(i)) % 1, on = seg(t, 260, 460) * (1 - seg(t, 1120, 1300)), px = xs[i % xs.length] + (hash(i * 3) - 0.5) * 62; if (t > 260) line(x, `M${px} ${lerp(-6, Y - 8, v)}L${px - 1} ${lerp(-6, Y - 8, v) + 13}`, i % 3 ? '#a8dcff' : '#ffffff', 2.4, 0.8 * on * f); } bubbles(x, t, 420, 16, 128, Y + 8, 110, 70, f, 15); waves(x, t, c.hit, 128, Y + 8, 3, '#a8e4ff', { r: 150 }); impact(x, t, c, imp(c)); },
  }],
  // お次の方、どうぞ（泡だらけの ブラシが ならぶ）
  m17p_foam: ['foamready', 'cyan', { bg: 'm15tetsu', h: 620, len: 1520 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 62); for (let i = 0; i < 6; i++) { const d = i - 2.5, u = pop(t, 140 + i * 70); P(x, 'm15brush', cx + d * 36, cy + 4 - Math.abs(d) * -4 + sin(t / 260 + i) * 3, 46 * u, { a: f, r: d * 0.13 }); P(x, 'm15awa', cx + d * 36, cy + 28 + Math.abs(d) * 4, 26 * pop(t, 320 + i * 70), { a: f }); } bubbles(x, t, 260, 18, cx, cy + 50, 100, 90, f, 17); },
  }],
  // 泡で 洗われる（つるん → ぴかーん）
  m17p_wash: ['foamwash', 'cyan', { bg: 'm15tetsu', h: 620, len: 1520 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); },
    f(x, t, c) { const f = fin(t, c), ps = c.all && c.T.length > 1 ? c.T : [c.C]; for (const p of ps) { for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + t / 900, k = pop(t, 180 + i * 40) * (1 - seg(t, 820, 1000)); if (k > 0.02) P(x, 'm15awa', p.x + cos(b) * 27, p.y - 12 + sin(b) * 17, 22 * k, { a: f }); } for (const s of [-1, 1]) P(x, 'm15brush', p.x + s * (30 + sin(t / 70) * 7), p.y - 38, 42 * pop(t, 120), { a: f * (1 - seg(t, 760, 900)), r: s * 0.5 }); bubbles(x, t, 300, 9, p.x, p.y + 6, 30, 60, f, 14); shine(x, t, 920, p.x, p.y - 16, 58); } },
  }],
  // 自分の 鼻を 磨く
  m17p_shine: ['selfshine', 'white', { bg: 'm15tetsu', h: 480, len: 1320 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); rays(x, cx, cy, 90 * seg(t, 60, 420), '#fff4c0', 0.24 * f, { r: t / 3000, n: 12 }); P(x, 'm15kagami', cx - 58, cy - 2, 54 * pop(t, 60), { a: f, r: -0.12 }); P(x, 'm15brush', cx + 20 + sin(t / 80) * 9, cy + 4, 40 * pop(t, 120), { a: f, r: 1.1 }); bubbles(x, t, 200, 6, cx + 6, cy + 14, 20, 40, f, 11); shine(x, t, 640, cx - 54, cy - 14, 26, f); stars(x, t, 700, cx, cy - 30, 4, 30); },
  }],
  // 命令: 手を上げる → 泡 → ぴかーん
  m17p_raise: ['handup', 'cyan', { bg: 'm15tetsu', h: 620, len: 1480 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); },
    f(x, t, c) { const f = fin(t, c), p = c.F || c.C, py = Math.min(p.y, 118), u = back(seg(t, 60, 320)); glow(x, p.x, py - 20, 40 * u, '#c8f4ff', 0.45 * f); P(x, 'hand', p.x, lerp(py + 4, py - 34, u), 38 * Math.max(0.01, u), { a: f * (1 - seg(t, 900, 1080)), r: sin(t / 130) * 0.16 }); if (t < 700) P(x, 'bang', p.x + 26, py - 48, 20 * pop(t, 240), { a: f * (1 - seg(t, 560, 700)), c: '#ffd84a' }); for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + t / 900, k = pop(t, 480 + i * 30) * (1 - seg(t, 900, 1060)); if (t > 480 && k > 0.02) P(x, 'm15awa', p.x + cos(b) * 28, py - 8 + sin(b) * 16, 22 * k, { a: f }); } bubbles(x, t, 520, 9, p.x, py + 8, 30, 66, f, 14); shine(x, t, 960, p.x, py - 14, 60); },
  }],
};

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
const PK = 'c17a_pikapikan';
export const M15_STAR = {
  m17a_ms_nap: ['c17a_moss', '全身（ねむりながら歩く）'], m17a_ms_pillow: ['c17a_moss', '全身と、こけのふとん'], m17a_rs_munch: ['c17a_rust', '全身（もぐもぐ）と、さび'], m17a_rs_polish: ['c17a_rust', '全身（転がる）と、光'],
  m17a_ch_ring: ['c17a_chime', '全身と、鳴る葉'], m17a_ch_lull: ['c17a_chime', '全身と、風鈴'],
  m17p_brush: [PK, '4本のブラシ'], m17p_mop: [PK, '回るモップ'], m17p_shower: [PK, 'シャワー'], m17p_foam: [PK, 'ならんだ泡のブラシ'], m17p_wash: [PK, '泡とブラシ'], m17p_shine: [PK, '鏡とブラシ'], m17p_raise: [PK, '上げた手と、泡'],
};
const HEAVY = { m17a_ms_nap: 'smash' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M15)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M15_STAR[id][0]) });
export const m15Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m15Ids = () => [...DEF.keys()];
