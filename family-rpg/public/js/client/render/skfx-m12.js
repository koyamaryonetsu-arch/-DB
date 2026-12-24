// 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」: 魔物 6しゅの 自分だけの 技（m16_pb・ic・hf・bd・st・td）・中ボス ノボセ（m16n_）の えんしゅつ
// （絵だけ。しくみは skfx-m10.js・skfx-m11.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない・ちかちか させない
// ・★ 熱い ＝ ほのおの 形（m12hono）、冷たい ＝ 雪の 結晶の 形（m12yuki）。色だけで 見分けさせない
// ・m16n_okehot … 「湯おけ」で 湯を かける 時（shared/battle-c16a.js が ev.fxAs で わたす）
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, P, bg, mist, impact,
} from './skfx-k1-kit.js';
import './skfx-m12-props.js';
import { withStar } from './skfx-m1.js';
import { KIT } from './skfx-m5.js';
import { ART } from './skfx-m10.js';

const { fin, imp, mark, heal, pop, from, BR, Q, arc, speed, stars } = KIT;
// ・ノボセが 使う 技では 体を もう 1つ かかない（画面に 同時に 2ひき 出ない ように）
const targets = (c) => (c.all && c.T.length > 1 ? c.T.map((p) => p.x) : c.all ? [70, 128, 186] : [c.C.x]);
const footY = (c) => (c.foe ? c.C.y : c.A?.[0]?.y ?? 124); // 味方の 足もと
const people = (c) => (c.A?.length > 1 ? c.A : [44, 100, 156, 212].map((x) => ({ x, y: footY(c) })));
const HOTC = ['#ffc8a0', '#ffe4cc', '#ff9a78'], COLDC = ['#c4e8ff', '#eefaff', '#90c8f8'], STEAM = ['#ffffff', '#f4eefc', '#e4dcf4'];
// 白い 湯気の 技は、うしろを 少し 暗く して まぶしく しない（画面 いっぱいの 白い 光に しない）
const dim = (x, t, c, a) => fill(x, 'M-40 -40L296 -40L296 184L-40 184Z', '#2a2444', a * fin(t, c) * seg(t, 0, 240));
// 湯気が 上へ のぼる
const steam = (x, t, cx, cy, n, a, o = {}) => { const { w = 60, h = 70, r = 9, c = STEAM } = o; for (let i = 0; i < n; i++) { const v = (t / 1100 + hash(i)) % 1; mist(x, cx + (hash(i * 3) - 0.5) * w * 2 + sin(v * 5 + i) * 7, cy - v * h, r * (0.6 + v), c[i % c.length], sin(v * PI) * a, i); } };
// 出どころ → 的へ ながれる 湯気
const gust = (x, t, c, A, a0, n, cols, o = {}) => { const xs = targets(c), Y = c.C.y; for (let i = 0; i < n; i++) { const s0 = a0 + i * (o.gap || 20), v = seg(t, s0, s0 + 560), tx = xs[i % xs.length] + (hash(i * 3) - 0.5) * 66; if (v > 0 && v < 1) mist(x, lerp(A[0], tx, easeOut(v)), lerp(A[1], Y + 4, v) - sin(v * PI) * (o.up || 0), 5 + v * (o.r || 22), cols[i % cols.length], sin(v * PI) * 0.75, i); } };
// 形で わかる 熱い・冷たい（kind 'hot'・'cold'）を まわりに 立てる
const signs = (x, t, kind, cx, cy, R, a, n = 6, t0 = 120) => { for (let i = 0; i < n; i++) { const b = i / n * TAU + t / 2600, k = pop(t, t0 + i * 60), px = cx + cos(b) * R, py = cy + sin(b) * R * 0.42; if (kind === 'hot') P(x, 'm12hono', px, py - Math.abs(sin(t / 210 + i)) * 4, 30 * k, { a, sy: 1 + sin(t / 130 + i * 2) * 0.08 }); else P(x, 'm12yuki', px, py + sin(t / 300 + i) * 3, 27 * k, { a, r: t / 1500 + i }); } };
const fall = (x, t, kind, a0, n, y0, y1, a = 1) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + hash(i) * 360, a0 + 640 + hash(i) * 360); if (v > 0 && v < 1) { const px = hash(i * 7) * 250 + sin(v * 6 + i) * 7; if (kind === 'hot') P(x, 'm12hono', px, lerp(y1, y0, v), 15 + hash(i * 3) * 9, { a: sin(v * PI) * a }); else P(x, 'm12yuki', px, lerp(y0, y1, v), 14 + hash(i * 3) * 9, { a: sin(v * PI) * a, r: v * 3 + i }); } } };
const splash = (x, t, a0, cx, cy, k, cols) => { const v = seg(t, a0, a0 + 600); if (v <= 0 || v >= 1) return; for (const r of [0, 12]) ring(x, cx, cy + 10, 12 + v * 88 * k + r, r ? '#ffffff' : cols[0], (1 - v) * 0.9, { sy: 0.3 }); for (let i = 0; i < 26; i++) { const b = -PI * hash(i), R = (30 + hash(i * 3) * 56) * k, px = cx + cos(b) * R * v, py = cy + sin(b) * R * v + v * v * 44; fill(x, `E${px} ${py} ${2.4 + hash(i * 5) * 3} ${3 + hash(i * 7) * 3.4}`, cols[i % cols.length], 1 - v); } };
const RYU = (x, c, pose, cx, cy, s, o = {}) => ART(x, c, `c16a_nobose${pose}`, 'm12ryu', cx, cy, s, o);

export const M12 = {
  // ───────────── ヤケイシ ─────────────
  // ころころ… 転がって どん。小さい 石も あとから
  m16_pb_roll: ['hotroll', 'fire', { bg: 'm12tani', h: 580, len: 1440, r: 40, bits: 'm12hono', dust: '#f0d8b0' }, {
    u(x, t, c) { bg(x, t, c); if (t < 170 || t > c.hit + 640) BR(x, c, 'm12ishi', 46, 64, 76 * pop(t, t < 170 ? 0 : c.hit + 640), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, 170, c.hit)), v = seg(t, c.hit + 420, c.hit + 640), hop = t > c.hit ? Math.abs(sin((t - c.hit) / 80)) * 14 * (1 - v) : Math.abs(sin(u * PI * 3)) * 12, px = lerp(A[0], p.x - 20, u) - v * 44, py = lerp(A[1], p.y - 10, u) - hop; if (t > 170 && v < 1) { for (let i = 1; i < 7; i++) { const q = u - i * 0.08; if (q > 0 && u < 1) mist(x, lerp(A[0], p.x - 20, q), lerp(A[1], p.y - 4, q), 8 + i, HOTC[i % 3], 0.5 - i * 0.06, i); } for (const k of [2, 1]) { const q = Math.max(0, u - k * 0.13), e = [lerp(A[0], p.x - 20 - k * 22, q) - v * 44, lerp(A[1], p.y - 2, q) - Math.abs(sin(q * PI * 4 + k)) * 14]; P(x, 'm12koishi', e[0], e[1], 26 - k * 4, { a: 1 - v, r: q * 12 }); } if (!c.foe) Q(x, c, 'm12ishi', px, py, 74, { t, a: 1 - v, r: u * 11 }); else P(x, 'm12koishi', px, py, 50, { a: 1 - v, r: u * 13 }); } impact(x, t, c, imp(c)); if (t > c.hit) for (let i = 0; i < 3; i++) { const s = seg(t, c.hit + i * 70, c.hit + 520 + i * 70); if (s > 0 && s < 1) P(x, 'm12hono', p.x + (i - 1) * 26, p.y - 20 - s * 20, 24 * back(Math.min(1, s * 3)), { a: 1 - s }); } },
  }],
  // 親子で まわりに ならんで ぽかぽか
  m16_pb_warm: ['stonewarm', 'orange', { bg: 'm12tani', h: 640, len: 1480, i: 'shield', ic: '#ffd8a0', rise: 'heart', rc: '#ffb0a0' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 128, 58, 110 * seg(t, 100, 420), '#ffe0b0', 0.36 * f, { r: t / 2600, n: 12 }); if (!c.foe) BR(x, c, 'm12ishi', 128, 54, 82 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); heal(x, t, c); for (let i = 0; i < 5; i++) { const px = 22 + i * 53, u = back(seg(t, 160 + i * 80, 460 + i * 80)); if (u > 0) { glow(x, px, Y + 12, 24, '#ffa860', 0.5 * f * Math.min(1, u)); P(x, 'm12koishi', px, Y + 14 - Math.abs(sin(t / 170 + i)) * 4, 27 * u, { a: f }); } } steam(x, t, 128, Y + 4, 18, 0.5 * f * seg(t, 300, 600), { w: 118, h: 62, c: HOTC, r: 7 }); },
  }],
  // ───────────── ツララン ─────────────
  // さかさまのまま ひゅーん… すとん・すとん
  m16_ic_drop: ['icicledrop', 'cyan', { bg: 'm12tani', h: 520, len: 1420, r: 34, bits: 'shard', bc: '#d8f4ff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 150 || t > c.hit + 640) BR(x, c, 'm12tsura', 46, 62, 78 * pop(t, t < 150 ? 0 : c.hit + 640), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C; for (let i = 0; i < 2; i++) { const at = c.hit + i * 200, u = easeIn(seg(t, at - 260, at)), o = 1 - seg(t, at + 150, at + 380), px = p.x + (i ? 15 : -15); if (u > 0 && o > 0) { if (u < 1) speed(x, px, lerp(-50, p.y - 20, u), 0, 1, 3, 0.8, '#d8f4ff'); if (!c.foe && !i) Q(x, c, 'm12tsura', px, lerp(-50, p.y - 26, u), 74, { t, a: o }); else P(x, 'm12rara', px, lerp(-50, p.y - 22, u), 62, { a: o }); } const v = seg(t, at, at + 560); if (v > 0 && v < 1) { ring(x, px, p.y + 14, 10 + v * 60, '#c4ecff', 1 - v, { sy: 0.3 }); for (let k = 0; k < 3; k++) P(x, 'm12yuki', px + (k - 1) * 40 * v, p.y - 6 - sin(v * PI) * 30, 17, { a: 1 - v, r: v * 3 + k }); } } impact(x, t, c, imp(c)); },
  }],
  // ぴちょん… 首すじに 1てきずつ
  m16_ic_drip: ['icedrip', 'cyan', { bg: 'm12tani', h: 660, len: 1500, r: 26, bits: 'sweat', o: ['downarrow'], oc: '#a8e0ff' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm12tsura', 128, 44, 80 * pop(t, 0), { t, a: fin(t, c), sy: 1 + sin(t / 120) * 0.04 }); },
    f(x, t, c) { const xs = targets(c), Y = c.C.y, A = from(c, 128, 60); xs.forEach((px, i) => { const at = c.hit - 60 + i * 60, g = seg(t, 160 + i * 60, at - 220), u = easeIn(seg(t, at - 220, at)); if (u < 1 && g > 0) P(x, 'm12shizuku', lerp(A[0] + (i - (xs.length - 1) / 2) * 20, px, easeInOut(g)), u ? lerp(Y - 66, Y - 22, u) : lerp(A[1], Y - 66, g), 26 * Math.min(1, g * 2), { sy: 1 + u * 0.25 }); const v = seg(t, at, at + 560); if (v > 0 && v < 1) { ring(x, px, Y - 8, 8 + v * 42, '#d8f6ff', 1 - v, { sy: 0.4 }); for (let k = 0; k < 6; k++) { const b = -PI * (0.1 + k * 0.16); fill(x, `E${px + cos(b) * v * 34} ${Y - 16 + sin(b) * v * 28 + v * v * 26} 2.4 3`, '#bce8ff', 1 - v); } P(x, 'bang', px + 16, Y - 40, 22 * back(Math.min(1, v * 4)), { a: 1 - v, c: '#6ac4ff' }); } }); fall(x, t, 'cold', 200, 10, 0, Y - 20, 0.7); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── ハンブンコ ─────────────
  // 左から 夏毛（ほのお）・右から 冬毛（雪）
  m16_hf_tail: ['halftail', 'orange', { bg: 'm12tani', h: 500, len: 1420, r: 32, bits: 'star', bc: '#fff0d0' }, {
    u(x, t, c) { bg(x, t, c); if (t < 150 || t > c.hit + 660) BR(x, c, 'm12han', 46, 64, 78 * pop(t, t < 150 ? 0 : c.hit + 660), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), v = seg(t, c.hit + 480, c.hit + 660); if (!c.foe && t > 150 && v < 1) { const u = easeIn(seg(t, 150, c.hit - 40)); BR(x, c, 'm12han', lerp(A[0], p.x - 40, u) - v * 40, lerp(A[1], p.y - 10, u) - Math.abs(sin(u * PI * 2)) * 14, 76, { t, a: 1 - v }); } for (let i = 0; i < 2; i++) { const at = c.hit + i * 200, d = i ? -1 : 1, g = seg(t, at - 110, at + 60), o = 1 - seg(t, at + 110, at + 340); if (g > 0 && o > 0) { const pts = Array.from({ length: 12 }, (_, j) => { const q = j / 11 * g, b = PI * (1.15 - q * 1.2); return [p.x + d * cos(b) * 52, p.y - 6 - sin(b) * 34]; }); ribbon(x, pts, 17 * o, i ? ['#5a8ce0', '#c4e4ff', '#ffffff'] : ['#d4542c', '#ffb060', '#fff6dc'], o * 0.9); const e = pts.at(-1); P(x, 'm12o', e[0], e[1], 50, { a: o, r: d * (g * 1.6 - 0.8), sx: d }); } const s = seg(t, at, at + 560); if (s > 0 && s < 1) for (let k = 0; k < 4; k++) { const b = k / 4 * TAU + 0.4; P(x, i ? 'm12yuki' : 'm12hono', p.x + cos(b) * (14 + s * 40), p.y - 8 + sin(b) * (10 + s * 28), 20, { a: 1 - s, r: i ? s * 3 : 0 }); } } impact(x, t, c, imp(c)); },
  }],
  // 夏がわ… 冬がわ… 行ったり 来たり
  m16_hf_which: ['whichside', 'gold', { bg: 'm12tani', h: 700, len: 1520, i: 'feather', ic: '#ffe8b0', rise: 'star', rc: '#c8e8ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); P(x, 'm12hono', 34, 40 - Math.abs(sin(t / 240)) * 3, 40 * pop(t, 80), { a: f }); P(x, 'm12yuki', 222, 40, 40 * pop(t, 140), { a: f, r: t / 1600 }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); heal(x, t, c); const w = seg(t, 120, 1180), px = 128 - cos(w * PI * 3) * 66 * (w < 1 ? 1 : 0), dir = sin(w * PI * 3) >= 0 ? 1 : -1, py = (c.foe ? Y - 22 : 60) - Math.abs(sin(w * PI * 12)) * 7; if (!c.foe) BR(x, c, 'm12han', px, py, 76 * pop(t, 0), { t, a: f, sx: w < 1 ? dir : 1 }); else P(x, 'm12o', px, Y - 26 - Math.abs(sin(w * PI * 12)) * 7, 46, { a: f, sx: dir }); if (w > 0.04 && w < 1) P(x, 'quest', px + 4, py - (c.foe ? 34 : 48), 22, { a: f, c: '#ffd84a', r: sin(t / 90) * 0.2 }); if (w >= 1) P(x, 'zzz', 158, c.foe ? Y - 52 : 26, 30 * pop(t, 1180), { a: f, c: '#a8c8ff' }); },
  }],
  // ───────────── ユザメドリ ─────────────
  m16_bd_sneeze: ['birdsneeze', 'wind', { bg: 'm12tani', h: 700, len: 1520, r: 32, bits: 'feather', bc: '#ffffff', o: ['downarrow'], oc: '#ffb0a0' }, {
    u(x, t, c) { bg(x, t, c); const u = seg(t, 140, 540), v = seg(t, 560, 660), k = v > 0 ? 1.18 - 0.18 * v : 1 + u * 0.18; BR(x, c, 'm12tori', 62, 56 - u * 8 * (1 - v), 82 * pop(t, 0), { t, a: fin(t, c), sx: k, sy: 2 - k, r: (v > 0 ? 0.24 * (1 - seg(t, 660, 900)) : -0.24 * u) }); },
    f(x, t, c) { const A = from(c, 92, 50); if (t > 160 && t < 560) for (let i = 0; i < 6; i++) { const v = (t / 260 + hash(i)) % 1, b = -0.9 + hash(i * 3) * 1.8; line(x, `M${A[0] + cos(b) * (64 - v * 46)} ${A[1] + sin(b) * (64 - v * 46)}l8 0`, '#ffffff', 2.2, sin(v * PI) * 0.7); } gust(x, t, c, A, 560, 36, ['#ffffff', '#d8f8f0', '#c0ecff'], { gap: 9, r: 24 }); for (let i = 0; i < 12; i++) { const v = seg(t, 570 + i * 16, 1160 + i * 16), xs = targets(c); if (v > 0 && v < 1) P(x, 'feather', lerp(A[0], xs[i % xs.length] + (hash(i) - 0.5) * 70, v), lerp(A[1], c.C.y, v) + sin(v * 7 + i) * 12, 18, { a: 1 - v * 0.7, c: '#ffffff', r: v * 6 + i }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m16_bd_wing: ['steamwing', 'pink', { bg: 'm12tani', h: 640, len: 1500, i: 'heart', ic: '#ff9ab8', rise: 'feather', rc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 128, 52, 112 * seg(t, 100, 420), '#ffffff', 0.36 * f, { r: t / 2600, n: 12 }); if (!c.foe) BR(x, c, 'm12tori', 128, 48 - sin(t / 260) * 3, 86 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), u = easeOut(seg(t, 180, 620)); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const b = lerp(0.2, 1.5, i / 6) * u, L = 62 + i * 9, px = 128 + s * (18 + cos(b) * L), py = 52 + sin(b) * L * 0.72; line(x, `M${128 + s * 14} 54Q${lerp(128 + s * 14, px, 0.6)} ${py - 24} ${px} ${py}`, '#ffffff', 15 - i, 0.42 * f * u); P(x, 'feather', px, py, 24, { a: f * u * 0.9, c: i % 2 ? '#ffffff' : '#ffe0ec', r: s * (0.6 + b) }); } heal(x, t, c); steam(x, t, 128, Y + 6, 22, 0.55 * f * seg(t, 260, 560), { w: 120, h: 70 }); },
  }],
  // ───────────── ユゲマル ─────────────
  m16_st_fog: ['bigsteam', 'white', { bg: 'm12ana', h: 700, len: 1520, r: 28, bits: 'm12hono', o: ['spiral'], oc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.34); const k = 1 + easeInOut(seg(t, 160, 700)) * 0.7; BR(x, c, 'm12yuge', 128, 54, 78 * pop(t, 0) * k, { t, a: fin(t, c) * (1 - seg(t, 500, 760) * 0.6) }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 56), Y = c.C.y; for (let i = 0; i < 44; i++) { const v = easeOut(seg(t, 220 + hash(i) * 420, 980 + hash(i) * 420)), b = hash(i * 3) * TAU, R = 30 + hash(i * 5) * 118; if (v > 0) mist(x, A[0] + cos(b) * R * v, lerp(A[1], Y - 6, v * 0.75) + sin(b) * R * 0.42 * v, 8 + v * 20, i % 4 ? STEAM[i % 3] : '#ffd8c4', sin(Math.min(1, v * 1.1) * PI * 0.62) * 0.62 * f, i); } targets(c).forEach((px, i) => P(x, 'm12hono', px, Y - 34 - Math.abs(sin(t / 220 + i)) * 4, 25 * pop(t, c.hit + i * 50), { a: f })); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m16_st_cheek: ['warmcheek', 'pink', { bg: 'm12ana', h: 660, len: 1500, i: 'm12hono', rise: 'heart', rc: '#ff9ab0' }, {
    u(x, t, c) { bg(x, t, c); if (!c.foe && t < 200) BR(x, c, 'm12yuge', 128, 52, 80 * pop(t, 0), { t, a: 1 - seg(t, 160, 200) * 0.4 }); if (!c.foe && t > 1080) BR(x, c, 'm12yuge', 128, 52, 80 * pop(t, 1080), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), L = people(c), A = from(c, 128, 52), n = L.length, u = seg(t, 200, 1080) * n, k = Math.min(n - 1, Math.floor(u)), q = u - k; if (t > 200 && t < 1080) { const a = k ? [L[k - 1].x, L[k - 1].y - 34] : A, b = [L[k].x, L[k].y - 34], e = arc(a, b, easeInOut(Math.min(1, q * 1.35)), 26), sq = q > 0.74 ? 0.86 : 1; if (c.foe) P(x, 'm12yuge', e[0], e[1], 42, { sx: 2 - sq, sy: sq }); else Q(x, c, 'm12yuge', e[0], e[1], 50, { t, sx: 2 - sq, sy: sq }); } heal(x, t, c); L.forEach((p, i) => { const s = t - 200 - (i + 0.74) * 880 / n; if (s > 0) for (const d of [-1, 1]) glow(x, p.x + d * 9, p.y - 14, 9, '#ff7a8a', 0.85 * f * Math.min(1, s / 200)); }); },
  }],
  // ───────────── ノボセガエル ─────────────
  m16_td_towel: ['towelslap', 'red', { bg: 'm12ana', h: 460, len: 1380, r: 34, bits: 'sweat' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm12kaeru', 54, 66, 82 * pop(t, 0), { t, a: fin(t, c), r: t > c.hit - 120 && t < c.hit + 320 ? sin((t - c.hit) / 64) * 0.12 : 0 }); },
    f(x, t, c) { const p = c.C; for (let i = 0; i < 2; i++) { const at = c.hit + i * 200, d = i ? -1 : 1, g = easeIn(seg(t, at - 150, at + 10)), o = 1 - seg(t, at + 110, at + 330); if (g > 0 && o > 0) { const b = lerp(-1.5, 0.35, g); ribbon(x, Array.from({ length: 10 }, (_, j) => { const q = lerp(-1.5, b, j / 9); return [p.x - d * 60 + d * cos(q) * 62, p.y - 6 + sin(q) * 56]; }), 12 * o, ['#5a94e0', '#d8e8ff', '#ffffff'], 0.7 * o); P(x, 'm12tenugui', p.x - d * 60 + d * cos(b) * 60, p.y - 6 + sin(b) * 56, 62, { a: o, r: d * (b + 0.5), sx: d }); } const v = seg(t, at, at + 480); if (v > 0 && v < 1) for (let k = 0; k < 7; k++) { const b = -PI * (0.08 + k * 0.14); P(x, 'sweat', p.x + cos(b) * (12 + v * 46), p.y - 10 + sin(b) * (10 + v * 34) + v * v * 20, 12, { a: 1 - v }); } } impact(x, t, c, imp(c)); },
  }],
  m16_td_croak: ['dizzycroak', 'orange', { bg: 'm12ana', h: 660, len: 1500, r: 28, bits: 'star', bc: '#ffd8a0' }, {
    u(x, t, c) { bg(x, t, c); const k = Math.max(0, sin(t / 150)) * 0.09; BR(x, c, 'm12kaeru', 128, 58, 84 * pop(t, 0), { t, a: fin(t, c), sx: 1 + k, sy: 1 - k * 0.6, r: sin(t / 380) * 0.08 }); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58), Y = c.C.y; for (let i = 0; i < 6; i++) { const v = seg(t, 180 + i * 130, 860 + i * 130); if (v > 0 && v < 1) for (const r of [0, 7]) ring(x, lerp(cx, 128, v), lerp(cy, Y, v), 14 + v * 122 + r, i % 2 ? '#ffb48a' : '#fff0d8', (1 - v) * (r ? 0.4 : 0.9), { sy: 0.46 + sin(t / 200 + i) * 0.05 }); } targets(c).forEach((px, i) => { const s = t - c.hit - i * 60; if (s > 0) { P(x, 'spiral', px, Y - 34, 25 * back(Math.min(1, s / 240)), { a: f, c: '#ffc070', r: s / 260 }); for (const d of [-1, 1]) glow(x, px + d * 9, Y - 14, 8, '#ff7a6a', 0.7 * f); } }); impact(x, t, c, imp(c)); },
  }],

  // ───────────── ノボセ ─────────────
  m16n_tail: ['dizzytail', 'white', { bg: 'm12ana', h: 580, len: 1340, r: 38, bits: 'star', bc: '#ffe8f0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); },
    f(x, t, c) { const p = c.C, g = easeInOut(seg(t, 160, c.hit)), o = 1 - seg(t, c.hit + 200, c.hit + 440), w = sin(g * PI * 3) * 26 * (1 - g); if (g > 0 && o > 0) { const pts = Array.from({ length: 16 }, (_, j) => { const q = j / 15; return [lerp(p.x + 150, p.x, q * g) + sin(q * 6 + t / 130) * 6 * (1 - q), lerp(20, p.y - 10, q * g) + w * q + sin(q * 7 + t / 160) * 7 * (1 - q)]; }); for (const [r, col] of [[1, ['#8a78c0', '#e4dcf4', '#ffffff']], [0.6, ['#e4dcf4', '#ffffff', '#ffffff']]]) ribbon(x, pts, 30 * r, col, o * 0.9); const e = pts.at(-1); for (let i = 0; i < 9; i++) mist(x, e[0] + cos(i * 0.7) * 13, e[1] + sin(i * 0.7) * 11, 12, STEAM[i % 3], 0.75 * o, i); P(x, 'spiral', e[0], e[1] - 2, 24, { a: o, c: '#ff9ab0', r: t / 240 }); } impact(x, t, c, imp(c)); stars(x, t, c.hit, p.x, p.y - 34, 5, 24); },
  }],
  m16n_breath: ['steambreath', 'white', { bg: 'm12ana', h: 700, len: 1500, r: 28, bits: 'star', bc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.4); },
    f(x, t, c) { const A = from(c, 128, 48), f = fin(t, c), Y = c.C.y; gust(x, t, c, A, 180, 46, STEAM, { gap: 14, r: 30 }); for (let i = 0; i < 16; i++) { const v = seg(t, c.hit - 80 + hash(i) * 200, c.hit + 620 + hash(i) * 200); if (v > 0 && v < 1) mist(x, hash(i * 7) * 256, Y + 6 - v * 46, 12 + v * 18, STEAM[i % 3], sin(v * PI) * 0.6 * f, i); } impact(x, t, c, imp(c)); },
  }],
  m16n_spin: ['dizzyspin', 'purple', { bg: 'm12ana', h: 700, len: 1520, r: 32, bits: 'star', bc: '#ffe8f0', dust: '#e4dcf4' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.35); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, u = seg(t, 140, 1180), a = u * TAU * 2 - PI / 2, k = Math.min(1, u * 8) * (1 - seg(t, 1100, 1240)); for (let i = 26; i > 0; i--) { const q = a - i * 0.09, px = 128 + cos(q) * 100, py = Y - 40 + sin(q) * 40; if (u > i * 0.007) mist(x, px, py, 15 - i * 0.3, STEAM[i % 3], k * (0.7 - i * 0.022), i); } const px = 128 + cos(a) * 100, py = Y - 40 + sin(a) * 40; if (k > 0) { for (let i = 0; i < 10; i++) mist(x, px + cos(i * 0.63) * 17, py + sin(i * 0.63) * 13, 14, STEAM[i % 3], 0.8 * k, i); P(x, 'spiral', px, py, 34, { a: k, c: '#ff9ab0', r: t / 160 }); } for (let i = 0; i < 3; i++) P(x, 'bigstar', 128 + cos(t / 260 + i * 2.1) * 30, 22 + sin(t / 260 + i * 2.1) * 8, 15 * pop(t, 220 + i * 60), { a: f, c: '#ffe06a', r: t / 400 }); impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: 熱い 湯気（ほのおの 形）
  m16n_hot: ['heathot', 'fire', { bg: 'm12ana', h: 520, len: 1540 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); const f = fin(t, c), [cx, cy] = from(c, 128, 58); glow(x, cx, cy, 100 * seg(t, 100, 600), '#ff6a3a', 0.55 * f); signs(x, t, 'hot', cx, cy - 14, 84, f, 8); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58); steam(x, t, cx, cy + 40, 26, 0.6 * f * seg(t, 80, 400), { w: 60, h: 96, c: ['#ff9a78', '#ffc8a0', '#ff7a5a'], r: 11 }); for (let i = 0; i < 5; i++) { const px = cx + (i - 2) * 38; P(x, 'm12hono', px, cy + 48 + Math.abs(i - 2) * -5 - Math.abs(sin(t / 190 + i)) * 5, 40 * pop(t, 240 + i * 70), { a: f, sy: 1 + sin(t / 120 + i * 2) * 0.09 }); } P(x, 'm12hono', 128, 126, 38 * pop(t, 620), { a: f }); },
  }],
  // 前ぶれ: 冷たい 湯気（雪の 結晶の 形）
  m16n_cold: ['heatcold', 'cyan', { bg: 'm12ana', h: 520, len: 1540 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); const f = fin(t, c), [cx, cy] = from(c, 128, 58); glow(x, cx, cy, 100 * seg(t, 100, 600), '#4aa8ff', 0.55 * f); signs(x, t, 'cold', cx, cy - 14, 84, f, 8); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58); steam(x, t, cx, cy + 40, 26, 0.6 * f * seg(t, 80, 400), { w: 60, h: 96, c: ['#90c8f8', '#c4e8ff', '#70b0f0'], r: 11 }); for (let i = 0; i < 5; i++) { const px = cx + (i - 2) * 38; P(x, 'm12yuki', px, cy + 48 + Math.abs(i - 2) * -5 + sin(t / 300 + i) * 3, 38 * pop(t, 240 + i * 70), { a: f, r: t / 1400 + i }); } fall(x, t, 'cold', 300, 12, -6, 130, 0.9); },
  }],
  // 湯気ぶわっ
  m16n_burst: ['steamburst', 'white', { bg: 'm12ana', h: 600, len: 1480, r: 40, bits: 'star', bc: '#ffffff', dust: '#f4eefc' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.5); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 56), Y = c.C.y, s = seg(t, 100, 420); if (s > 0 && t < 460) for (let i = 0; i < 14; i++) { const b = i / 14 * TAU, r = 62 - s * 34 + sin(t / 26 + i) * 2; mist(x, cx + cos(b) * r, cy + sin(b) * r * 0.7, 15, STEAM[i % 3], 0.75 * s, i); } for (let i = 0; i < 54; i++) { const s0 = 440 + hash(i) * 120, v = easeOut(seg(t, s0, s0 + 720)), b = hash(i * 3) * TAU, R = 60 + hash(i * 5) * 130; if (v > 0 && v < 1) mist(x, cx + cos(b) * R * v, lerp(cy, Y, v * 0.8) + sin(b) * R * 0.45 * v, 10 + v * 26, ['#e4dcf4', '#cfc6ea', '#f8d0d0'][i % 3], sin(v * PI) * 0.46, i); } for (let i = 0; i < 3; i++) { const v = seg(t, 450 + i * 90, 1080 + i * 90); if (v > 0 && v < 1) ring(x, lerp(cx, 128, v), lerp(cy, Y - 10, v), 20 + v * 150, i % 2 ? '#ffffff' : '#ffc8d0', (1 - v) * 0.9, { sy: 0.5 }); } impact(x, t, c, imp(c)); },
  }],
  // いい湯かげん（休み）
  m16n_calm: ['justright', 'pink', { bg: 'm12ana', h: 480, len: 1300 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.34); const f = fin(t, c), [cx, cy] = from(c, 128, 58); glow(x, cx, cy, 96, '#ff9ab0', 0.34 * f); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58); if (!c.foe) RYU(x, c, '~calm', cx, cy + sin(t / 300) * 3, 104, { a: f, sx: 1 }); steam(x, t, cx, cy + 34, 16, 0.5 * f, { w: 80, h: 84 }); for (const [s, k] of [[-1, 0], [1, 1]]) P(x, 'm12yukage', cx + s * 84, cy - 14 + sin(t / 320 + k * 2) * 3, 38 * pop(t, 80 + k * 90), { a: f }); for (let i = 0; i < 5; i++) { const v = (t / 1300 + i / 5) % 1; P(x, 'heart', cx + (hash(i * 3) - 0.5) * 130, cy + 20 - v * 74, 14, { a: sin(v * PI) * f, c: '#ff9ab8', r: sin(v * 6 + i) * 0.3 }); } },
  }],
  // 命令: 湯おけ（水 … 熱い 時）
  m16n_oke: ['okecold', 'cyan', { bg: 'm12ana', h: 560, len: 1420 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.34); },
    f(x, t, c) { pour(x, t, c, 'm12mizu', ['#8ad4ff', '#ffffff', '#4aa8f0'], 'cold'); },
  }],
  // 湯 … 冷たい 時
  m16n_okehot: ['okehot', 'orange', { bg: 'm12ana', h: 560, len: 1420 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.34); },
    f(x, t, c) { pour(x, t, c, 'm12yu', ['#ffb878', '#fff0d0', '#ff8a5a'], 'hot'); },
  }],
};
// 湯おけを かたむけて ざぶーん → 相手（まん中の 上）に かかる
function pour(x, t, c, water, cols, kind) {
  const f = fin(t, c), u = easeInOut(seg(t, 200, 460)), px = 70, py = lerp(118, 100, u), r = u * 1.15, at = c.hit, B = [128, 62], n = 26;
  const g0 = seg(t, 640, 900), g1 = seg(t, 340, at), M = [px + 24, py - 20], N = [B[0] + 4, B[1] + 4]; // 1本の 水の おび（しっぽが あとから ついて くる）
  if (g1 > g0) { const pts = Array.from({ length: 16 }, (_, j) => arc(M, N, lerp(g0, g1, j / 15), 44)); ribbon(x, pts, 34, [cols[2], cols[0], '#ffffff'], 0.95); const e = pts.at(-1); for (let i = 0; i < 6; i++) fill(x, `E${e[0] + cos(i) * 13} ${e[1] + sin(i) * 11} ${6 + (i % 3)} ${6 + (i % 2) * 2}`, cols[i % 2], 0.9); }
  for (let i = 0; i < n; i++) { const s0 = 340 + i * 12, v = seg(t, s0, s0 + 260); if (v > 0 && v < 1) { const e = arc(M, [N[0] + (hash(i) - 0.5) * 60, N[1] + (hash(i * 3) - 0.5) * 34], v, 40 + hash(i * 7) * 26); fill(x, `E${e[0]} ${e[1]} ${2 + hash(i * 5) * 2.4} ${2.4 + hash(i * 7) * 3}`, cols[i % 3], 0.92); } }
  x.save(); x.translate(px, py); x.rotate(r); const s = 74 * pop(t, 0); P(x, 'm12oke', 0, 0, s, { a: f }); if (u < 0.7) P(x, water, 0, 0, s, { a: f }); x.restore();
  splash(x, t, at, B[0], B[1], 1.15, cols);
  steam(x, Math.max(0, t - at), B[0], B[1] + 20, 20, 0.7 * f * seg(t, at, at + 160), { w: 58, h: 78, c: STEAM, r: 11 });
  for (let i = 0; i < 6; i++) { const v = seg(t, at + 40 + i * 40, at + 660 + i * 40), b = i / 6 * TAU + 0.3; if (v > 0 && v < 1) P(x, kind === 'cold' ? 'm12yuki' : 'm12hono', B[0] + cos(b) * (26 + v * 52), B[1] + sin(b) * (14 + v * 30) - v * 10, 25 * back(Math.min(1, v * 4)), { a: 1 - v, r: kind === 'cold' ? v * 3 : 0 }); }
}

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
export const M12_STAR = {
  m16_pb_roll: ['c16a_pebble', '全身（転がる）と、小さい石'], m16_pb_warm: ['c16a_pebble', '全身と、ならぶ石の子'], m16_ic_drop: ['c16a_icicle', '全身（さかさま）'], m16_ic_drip: ['c16a_icicle', '全身と、しずく'],
  m16_hf_tail: ['c16a_half', '半分ずつのしっぽ'], m16_hf_which: ['c16a_half', '全身（行ったり来たり）'], m16_bd_sneeze: ['c16a_bird', '全身と、羽'], m16_bd_wing: ['c16a_bird', '湯気のつばさ'],
  m16_st_fog: ['c16a_steam', '全身（広がる）'], m16_st_cheek: ['c16a_steam', '全身と、赤いほっぺ'], m16_td_towel: ['c16a_toad', '全身と、手ぬぐい'], m16_td_croak: ['c16a_toad', '全身と、声の輪'],
  m16n_tail: ['c16a_nobose', '湯気のしっぽ'], m16n_breath: ['c16a_nobose', '湯煙'], m16n_spin: ['c16a_nobose', '回る湯気'], m16n_hot: ['c16a_nobose', 'ほのおの形の湯気'], m16n_cold: ['c16a_nobose', '雪の形の湯気'],
  m16n_burst: ['c16a_nobose', 'あふれる湯気'], m16n_calm: ['c16a_nobose', '湯のしるし'], m16n_oke: ['c16a_nobose', '湯おけと、水'], m16n_okehot: ['c16a_nobose', '湯おけと、湯'],
};
const HEAVY = { m16_pb_roll: 'drive', m16_ic_drop: 'drop', m16n_burst: 'drop' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M12)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M12_STAR[id][0]) });
export const m12Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m12Ids = () => [...DEF.keys()];
export const KIT12 = { targets, footY, people, HOTC, COLDC, STEAM, dim, steam, gust, signs, fall, splash }; // 第157回: skfx-m13.js も 使う
