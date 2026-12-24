// 第5部 第3章 第2幕「ねむる卵の船」: 魔物の 自分だけの 技（m17b_）・カゾエール（m17k_）の えんしゅつ ※ ネタバレ注意（まとめるのは skfx-m15.js）
// ・目に 安全に:「0の光」も 画面を 白く しない（やわらかい 光が 1回 ひろがるだけ）
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, glow, rays, ring, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m15b-props.js';
import { fin, imp, heal, pop, from, BR, Q, stars, targets, footY, dim, gust, idle0, waves, shine } from './skfx-m15-kit.js';

const KG = 'm15bkago', NW = 'm15bniwa';
export const M15B = {
  // ───── ミマワリン: 見回りの 明かり ─────
  m17b_lp_glow: ['watchlight', 'gold', { bg: KG, h: 620, len: 1460, r: 34, bits: 'star', bc: '#ffe8a0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); BR(x, c, 'm15bakari', 58, 48 + sin(t / 180) * 3, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 58, 50), u = easeInOut(seg(t, 160, c.hit - 40)); const cx = lerp(A[0] + 60, p.x, u) + sin(u * PI * 2) * 30 * (1 - u), cy = lerp(A[1] + 30, p.y - 10, u); glow(x, cx, cy, 46, '#fff0a0', 0.6 * f * pop(t, 120)); ring(x, cx, cy, 30, '#ffe08c', 0.8 * f * seg(t, 120, 260), { sy: 0.8 }); if (u >= 1) P(x, 'bang', p.x + 24, p.y - 36, 22 * pop(t, c.hit), { a: f, c: '#ffd84a' }); impact(x, t, c, imp(c)); },
  }],
  m17b_lp_night: ['nightlamp', 'orange', { bg: KG, h: 640, len: 1520, i: 'shield', ic: '#ffe0a8', rise: 'star', rc: '#ffd890' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.34); if (!c.foe) BR(x, c, 'm15bakari', 128, 50, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 4; i++) { const px = 36 + i * 61, u = pop(t, 160 + i * 110); glow(x, px, Y - 44, 40 * u, '#ffc070', 0.4 * f); P(x, 'm15bakari', px, Y - 46 + sin(t / 300 + i) * 3, 34 * u, { a: f }); } heal(x, t, c); },
  }],
  // ───── ホコリン: もふっ → はくしゅん ─────
  m17b_ds_achoo: ['dusthug', 'purple', { bg: KG, h: 700, len: 1500, r: 34, bits: 'm15bhokori', dust: '#d8d0e8' }, {
    u(x, t, c) { bg(x, t, c); idle0(x, t, c, 'm15bhokori'); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 46, 64), u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit + 420, c.hit + 640), sq = t > c.hit ? 1 + sin((t - c.hit) / 70) * 0.09 : 1; const px = lerp(A[0], p.x, u), py = lerp(A[1], p.y - 10, u) - sin(u * PI) * 40; if (t > 160 && v < 1) (c.foe ? P(x, 'm15bhokori', px, py, 62, { a: 1 - v, r: u * 6.28, sy: sq }) : Q(x, c, 'm15bhokori', px, py, 80, { t, a: 1 - v, sy: sq })); for (let i = 0; i < 7; i++) { const w = seg(t, c.hit + 260 + i * 30, c.hit + 760 + i * 30), b = i / 7 * TAU; if (w > 0 && w < 1) P(x, 'feather', p.x + cos(b) * 48 * w, p.y - 14 + sin(b) * 26 * w - w * 10, 13, { a: 1 - w, r: w * 5, c: '#e4dcf4' }); } impact(x, t, c, imp(c)); if (t > c.hit + 420) P(x, 'sweat', p.x + 20, p.y - 30, 18 * pop(t, c.hit + 420), { a: f }); },
  }],
  m17b_ds_fluff: ['fluffblanket', 'purple', { bg: KG, h: 640, len: 1500, i: 'shield', ic: '#e8dcff', rise: 'heart', rc: '#e0d0ff' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); if (!c.foe) BR(x, c, 'm15bhokori', 128, 50, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 4; i++) { const u = easeOut(seg(t, 160 + i * 90, 720 + i * 90)), px = 34 + i * 63; if (u > 0) P(x, 'm15bmoufu', px + sin(u * PI * 2) * 9 * (1 - u), lerp(Y - 92, Y - 8, u), 54, { a: f * Math.min(1, u * 4), r: sin(u * PI * 3) * 0.16 * (1 - u) }); } heal(x, t, c); },
  }],
  // ───── カリコット: ちょきちょき ─────
  m17b_sn_snip: ['snipsnip', 'green', { bg: NW, h: 560, len: 1440, r: 30, bits: 'leaf', bc: '#8cd86c' }, {
    u(x, t, c) { bg(x, t, c); idle0(x, t, c, 'm15bkari'); },
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeOut(seg(t, 160, c.hit - 80)), cut = t > c.hit - 80 && t < c.hit + 460 ? Math.abs(sin((t - c.hit) / 85)) : 0; P(x, 'm15bhasami', lerp(p.x + 70, p.x + 14, u) - cut * 12, lerp(p.y - 80, p.y - 24, u), 66 * pop(t, 120), { a: f * (1 - seg(t, c.hit + 480, c.hit + 660)), r: -0.7, sx: 1 - cut * 0.4 }); for (let i = 0; i < 9; i++) { const v = seg(t, c.hit + i * 40, c.hit + 620 + i * 40), b = -PI * (0.1 + 0.8 * hash(i)); if (v > 0 && v < 1) P(x, 'leaf', p.x + cos(b) * 50 * v, p.y - 14 + sin(b) * 40 * v + v * v * 46, 11, { a: 1 - v * v, r: v * 6 + i, c: '#8cd86c' }); } impact(x, t, c, imp(c)); },
  }],
  m17b_sn_shape: ['roundtrim', 'green', { bg: NW, h: 640, len: 1520, i: 'sword', ic: '#e8ffc0', rise: 'leaf', rc: '#c8f0a0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); if (!c.foe) BR(x, c, 'm15bkari', 128, 50, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 4; i++) { const px = 36 + i * 61, a0 = 200 + i * 120; P(x, 'm15bki', px, Y - 34, 50 * pop(t, a0, 260), { a: f }); if (t > a0 && t < a0 + 420) P(x, 'm15bhasami', px + 20, Y - 60, 26, { a: f, r: -0.8 + sin(t / 60) * 0.1 }); } heal(x, t, c); },
  }],
  // ───── ハナハコビ: 花びら ─────
  m17b_pt_storm: ['petalstorm', 'pink', { bg: NW, h: 740, len: 1540, r: 28, bits: 'petal', bc: '#ffa8c8' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.1); BR(x, c, 'm15bhana', 128, 50 + sin(t / 130) * 5, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const A = from(c, 128, 60), xs = targets(c), Y = c.C.y; gust(x, t, c, A, 240, 22, ['#ffe0ec', '#ffc0d8', '#fff8f0'], { gap: 18, r: 18 }); for (let i = 0; i < 24; i++) { const v = seg(t, 220 + i * 24, 860 + i * 24); if (v > 0 && v < 1) P(x, i % 3 ? 'petal' : 'flower0', lerp(A[0], xs[i % xs.length] + (hash(i) - 0.5) * 66, v) + sin(v * 7 + i) * 12, lerp(A[1], Y, v) - sin(v * PI) * 26, 12 + v * 6, { a: sin(v * PI), r: v * 7 + i, c: i % 2 ? '#ff9ac0' : '#ffd0e0' }); } impact(x, t, c, imp(c)); },
  }],
  m17b_pt_honey: ['honeyspoon', 'gold', { bg: NW, h: 640, len: 1500, i: 'heart', ic: '#ffe0a0', rise: 'flower0', rc: '#ffc0d8' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); if (!c.foe) BR(x, c, 'm15bhana', 128, 50, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 4; i++) { const px = 36 + i * 61, a0 = 160 + i * 110; P(x, 'm15bmitsu', px, Y - 60, 40 * pop(t, a0), { a: f, r: -0.6 * seg(t, a0 + 200, a0 + 420) }); const v = seg(t, a0 + 320, a0 + 760); if (v > 0 && v < 1) P(x, 'heart', px - 14, lerp(Y - 50, Y - 8, v), 14, { a: f, c: '#ffc04c' }); } heal(x, t, c); },
  }],

  // ═════════════ カゾエール ═════════════
  m17k_stamp: ['bigstamp', 'orange', { bg: NW, h: 480, len: 1340, r: 34, bits: 'star', bc: '#ffb08a' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.1); },
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeIn(seg(t, 140, c.hit)), v = easeOut(seg(t, c.hit + 120, c.hit + 420)); P(x, 'm15bstamp', p.x, lerp(p.y - 104, p.y - 22, u) - v * 70, 66 * pop(t, 60), { a: f * (1 - v * 0.9), sy: t > c.hit && v <= 0 ? 0.86 : 1 }); if (t > c.hit + 120) P(x, 'm15bmaru', p.x, p.y - 14, 46 * pop(t, c.hit + 120), { a: f, r: -0.2 }); impact(x, t, c, imp(c)); },
  }],
  m17k_memo: ['memostorm', 'white', { bg: NW, h: 700, len: 1520, r: 28, bits: 'm15bmemo' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.14); },
    f(x, t, c) { const A = from(c, 128, 40), xs = targets(c), Y = c.C.y; for (let i = 0; i < 30; i++) { const v = seg(t, 160 + i * 24, 900 + i * 24); if (v > 0 && v < 1) P(x, 'm15bmemo', lerp(A[0], xs[i % xs.length] + (hash(i) - 0.5) * 70, v) + sin(v * 9 + i) * 16, lerp(A[1], Y, v) - sin(v * PI) * 40, 17 + v * 8, { a: Math.min(1, sin(v * PI) * 2), r: sin(v * 9 + i), sx: 0.4 + Math.abs(cos(v * 8 + i)) * 0.6 }); } impact(x, t, c, imp(c)); },
  }],
  m17k_beads: ['beadroll', 'red', { bg: NW, h: 660, len: 1520, r: 28, bits: 'm15btama' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y; for (let i = 0; i < 16; i++) { const v = seg(t, 180 + i * 46, 1040 + i * 46), row = i % 3; if (v > 0 && v < 1) P(x, 'm15btama', lerp(-20, 276, i % 2 ? v : 1 - v), Y - 4 + row * 8 - Math.abs(sin(v * PI * 5 + i)) * 16 * (1 - v * 0.5), 24, { a: f, r: v * 14 * (i % 2 ? 1 : -1) }); } impact(x, t, c, imp(c)); },
  }],
  m17k_start: ['countstart', 'purple', { bg: NW, h: 600, len: 1440 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.24); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); glow(x, cx, cy - 10, 70 * seg(t, 60, 400), '#ffe8a8', 0.4 * f); ['m15bn10', 'm15bn7', 'm15bn4', 'm15bn1', 'm15bn0'].forEach((n, i) => { const d = i - 2; P(x, n, cx + d * 42, cy + 6 + Math.abs(d) * 9 + sin(t / 260 + i) * 2, (i ? 28 : 44) * pop(t, 120 + i * 120), { a: f * (i ? 0.75 : 1) }); }); },
  }],
  m17k_tick: ['counttick', 'purple', { bg: NW, h: 420, len: 1080 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); for (let i = 0; i < 3; i++) { const a0 = 100 + i * 210, u = back(seg(t, a0, a0 + 180)); if (u > 0) { ring(x, cx + (i - 1) * 50, cy, 12 + seg(t, a0, a0 + 420) * 22, '#ffe08c', (1 - seg(t, a0, a0 + 420)) * f, { sy: 0.9 }); P(x, 'm15bmaru', cx + (i - 1) * 50, cy, 34 * u, { a: f }); } } },
  }],
  // やわらかい 光が 1回 ひろがる
  m17k_light: ['zerolight', 'gold', { bg: NW, h: 700, len: 1500, r: 26, bits: 'star', bc: '#fff0a8' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 56), u = easeOut(seg(t, 240, c.hit + 300)); P(x, 'm15bn0', cx, cy, 50 * pop(t, 60), { a: f * (1 - seg(t, c.hit, c.hit + 300)) }); glow(x, cx, cy, 40 + 130 * u, '#ffe8a0', 0.55 * f * (1 - seg(t, c.hit + 300, c.hit + 700))); rays(x, cx, cy, 150 * u, '#fff0b0', 0.24 * f, { r: t / 4000, n: 14 }); waves(x, t, c.hit - 200, cx, cy + 20, 3, '#ffe08c', { r: 190, sy: 0.5 }); impact(x, t, c, imp(c)); },
  }],
  m17k_dizzy: ['countlost', 'purple', { bg: NW, h: 480, len: 1320 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.18); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); P(x, 'spiral', cx, cy, 62 * pop(t, 40), { a: 0.8 * f, r: t / 500, c: '#c8a8ff' }); ['m15bn7', 'm15bnq', 'm15bn4', 'm15bn35', 'm15bnq', 'm15bn1'].forEach((n, i) => { const b = i / 6 * TAU + t / 800; P(x, n, cx + cos(b) * 66, cy + sin(b) * 24, 25 * pop(t, 80 + i * 50), { a: f, r: sin(t / 240 + i) * 0.3 }); }); stars(x, t, 640, cx, cy - 26, 4, 28); },
  }],
  // 命令: ちがう数を 言う
  m17k_say: ['wrongnumber', 'cyan', { bg: NW, h: 540, len: 1360 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.14); },
    f(x, t, c) { const f = fin(t, c), A = c.F || { x: 40, y: 120 }, p = c.C, B0 = [p.x, Math.min(p.y, 70)], u = easeInOut(seg(t, 220, 820)); for (let i = 0; i < 3; i++) { const v = seg(t, 100 + i * 110, 640 + i * 110); if (v > 0 && v < 1) ring(x, A.x, A.y - 18, 10 + v * 44, '#a8ecff', (1 - v) * f, { sy: 0.9 }); } P(x, 'm15bnq', lerp(A.x, B0[0], u), lerp(A.y - 20, B0[1], u) - sin(u * PI) * 26, 46 * pop(t, 80), { a: f * (1 - seg(t, 900, 1040)), r: sin(t / 90) * 0.12 }); for (let i = 0; i < 4; i++) P(x, i % 2 ? 'm15bn7' : 'm15bnq', B0[0] + (i - 1.5) * 30, B0[1] - 20 - (i % 2) * 8, 25 * pop(t, 840 + i * 70), { a: f, r: (i - 1.5) * 0.24 }); shine(x, t, 840, B0[0], B0[1], 34); },
  }],
};
const KZ = 'c17b_kazoeru';
export const STAR_B = {
  m17b_lp_glow: ['c17b_lamp', '全身と、丸い明かり'], m17b_lp_night: ['c17b_lamp', '全身と、小さな明かり'], m17b_ds_achoo: ['c17b_dust', '全身（もふっと包む）'], m17b_ds_fluff: ['c17b_dust', '全身と、毛布'],
  m17b_sn_snip: ['c17b_snip', '全身と、庭ばさみ'], m17b_sn_shape: ['c17b_snip', '全身と、丸い木'], m17b_pt_storm: ['c17b_petal', '全身と、花びら'], m17b_pt_honey: ['c17b_petal', '全身と、花のみつ'],
  m17k_stamp: [KZ, 'スタンプ'], m17k_memo: [KZ, '舞うメモ'], m17k_beads: [KZ, '転がる数え玉'], m17k_start: [KZ, '数の札'], m17k_tick: [KZ, '点検の丸'], m17k_light: [KZ, '0の札と光'], m17k_dizzy: [KZ, '回る数の札'], m17k_say: [KZ, '飛んでいくちがう数'],
};
