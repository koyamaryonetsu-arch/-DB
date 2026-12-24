// 第5部 第3章 第4幕「名前をよぶ」: フダヒラリ（m17d_）・ゼロバン（m17z_）の 技の えんしゅつ ※ ネタバレ注意（まとめるのは skfx-m15.js）
import {
  PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, glow, rays, ring, P, bg, impact,
} from './skfx-k1-kit.js';
import './skfx-m15d-props.js';
import { fin, imp, heal, pop, from, BR, Q, stars, targets, footY, dim, gust, idle0, bits, waves } from './skfx-m15-kit.js';

const SK = 'm15dkanpan', SS = 'm15dshizu';
// ひらひら 落ちて くる 札（x の ならび・落ちはじめ）
const fall = (x, t, a0, px, py, i, s, a, prop = 'm15dfuda') => { const u = seg(t, a0, a0 + 420), k = easeIn(u); if (u > 0) P(x, prop, px + sin(u * 7 + i) * 16 * (1 - u), lerp(py - 96, py, k), s, { a: a * Math.min(1, u * 5), r: sin(u * 6 + i) * 0.5 * (1 - u) + (hash(i) - 0.5) * 0.2, sy: u >= 1 && t < a0 + 500 ? 0.86 : 1 }); };
export const M15D = {
  // ───── フダヒラリ: ぺたぺた ─────
  m17d_fd_flap: ['fudaflap', 'white', { bg: SK, h: 620, len: 1440, r: 28, bits: 'star', bc: '#e8ecff' }, {
    u(x, t, c) { bg(x, t, c); idle0(x, t, c, 'm15dhira'); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), u = easeInOut(seg(t, 160, c.hit)), v = seg(t, c.hit + 420, c.hit + 660), px = lerp(A[0], p.x, u) + sin(u * PI * 3) * 22 * (1 - u), py = lerp(A[1], p.y - 24, u) - sin(u * PI) * 30; if (t > 160 && v < 1) (c.foe ? P(x, 'm15dhira', px, py, 54, { a: 1 - v, r: sin(t / 90) * 0.24 }) : Q(x, c, 'm15dhira', px, py, 72, { t, a: 1 - v, r: sin(t / 90) * 0.16 })); impact(x, t, c, imp(c)); stars(x, t, c.hit, p.x, p.y - 34, 3, 24); },
  }],
  m17d_fd_star: ['starmark', 'gold', { bg: SK, h: 640, len: 1540, i: 'star', ic: '#fff0b0', rise: 'star', rc: '#ffe89a' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.1); if (!c.foe) BR(x, c, 'm15dhira', 128, 50 + sin(t / 180) * 4, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 5; i++) { const px = 26 + i * 51; glow(x, px, Y - 16, 24, '#fff0b0', 0.4 * f * seg(t, 520 + i * 70, 800 + i * 70)); fall(x, t, 140 + i * 90, px, Y - 16, i, 34, f, 'm15dura'); } heal(x, t, c); },
  }],

  // ═════════════ ゼロバン ═════════════
  // 大きな 鼻先で こつん
  m17z_nose: ['ironnose', 'cyan', { bg: SK, h: 520, len: 1360, r: 34, bits: 'm15dkoke', bc: '#a8e0c0', dust: '#d8d0c0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.06); },
    f(x, t, c) { const p = c.C, f = fin(t, c), u = back(seg(t, 160, c.hit)), v = easeInOut(seg(t, c.hit + 160, c.hit + 520)); P(x, 'm15dhead', p.x + lerp(118, 30, u) + v * 70, p.y - lerp(74, 26, u) - v * 34, 118, { a: f * (1 - v * 0.8), r: lerp(0.3, -0.12, u) }); impact(x, t, c, imp(c)); stars(x, t, c.hit, p.x - 6, p.y - 34, 4, 28); },
  }],
  // 鉄の 羽ばたき（こけが 舞う）
  m17z_wing: ['ironwing', 'green', { bg: SK, h: 700, len: 1520, r: 28, bits: 'm15dkoke' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.06); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, w = sin(seg(t, 80, 980) * PI * 2.4), s = 96 * pop(t, 40); P(x, 'm15dhane', 62, 52 + w * 10, s, { a: f, r: -0.2 + w * 0.36, sx: -1 }); P(x, 'm15dhane', 194, 52 + w * 10, s, { a: f, r: 0.2 - w * 0.36 }); gust(x, t, c, [128, 40], 200, 24, ['#ffffff', '#d8f8e8', '#a8e0d0'], { gap: 16, r: 18 }); for (let i = 0; i < 10; i++) { const v = seg(t, 280 + i * 60, 960 + i * 60); if (v > 0 && v < 1) P(x, 'm15dkoke', 128 + (hash(i) - 0.5) * 250 * v, lerp(40, Y, v) + sin(v * 8 + i) * 12, 20 + (i % 3) * 5, { a: sin(v * PI), r: v * 6 }); } impact(x, t, c, imp(c)); },
  }],
  // 胸の 明かり（やわらかく 広がる）
  m17z_lamp: ['chestlamp', 'gold', { bg: SK, h: 720, len: 1540, r: 28, bits: 'star', bc: '#fff0c0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.14); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 54), u = easeOut(seg(t, 100, 760)); glow(x, cx, cy, 40 + 130 * u, '#ffe8b0', 0.5 * f); P(x, 'm15dzero', cx, cy, 60 * pop(t, 40), { a: f }); waves(x, t, 300, cx, cy, 4, '#ffe49a', { r: 170, sy: 0.7 }); impact(x, t, c, imp(c)); },
  }],
  // ぺたん（番号札）
  m17z_tag: ['numbertag', 'white', { bg: SK, h: 560, len: 1420 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 62); for (let i = 0; i < 6; i++) { const v = seg(t, 60 + i * 60, 560 + i * 60), b = i / 6 * 6.283; if (v > 0 && v < 1) P(x, 'm15dfuda', cx + cos(b) * 70 * (1 - v), cy + sin(b) * 34 * (1 - v), 26, { a: sin(v * PI) * 0.8, r: b + v * 3 }); } const u = easeIn(seg(t, 420, 760)); if (u > 0) P(x, 'm15dfuda', cx, cy, lerp(120, 70, u), { a: f * u, sy: t > 760 && t < 850 ? 0.9 : 1 }); waves(x, t, 760, cx, cy + 20, 2, '#d8e0f4', { r: 80 }); },
  }],
  // なぜ、呼ぶのですか
  m17z_why: ['whycall', 'white', { bg: SK, h: 620, len: 1600 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.16); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); P(x, 'm15dhead', cx + 22, cy + 6, 110 * pop(t, 40), { a: f, r: -0.18 * easeInOut(seg(t, 360, 800)) }); P(x, 'quest', cx - 46, cy - 22 - sin(t / 260) * 3, 40 * pop(t, 420), { a: f, c: '#fff0b0' }); for (let i = 0; i < 6; i++) { const v = seg(t, 760 + i * 70, 1360 + i * 70); if (v > 0 && v < 1) P(x, i % 2 ? 'star' : 'heart', i % 2 ? 24 + i * 6 : 232 - i * 6, 130 - v * 70, 20, { a: sin(v * PI), c: i % 2 ? '#ffe04a' : '#ff9ab0' }); } },
  }],
  // 全員に 番号
  m17z_all: ['numberall', 'white', { bg: SS, h: 900, len: 1900 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.18 + 0.12 * seg(t, 300, 1200)); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), xs = targets(c); for (let i = 0; i < 10; i++) { const v = seg(t, 80 + i * 90, 900 + i * 90); if (v > 0 && v < 1) P(x, 'm15dfuda', (i * 53 + 20) % 256 + sin(v * 7 + i) * 14, lerp(-20, 120, v), 22, { a: sin(v * PI) * 0.55, r: sin(v * 5 + i) }); } xs.forEach((px, i) => fall(x, t, 300 + i * 220, px, Y - 14, i, 46, f)); },
  }],
  // 「…きゅ！」（とても 小さな 声 → 札が ぱりん）
  m17z_kyu: ['smallvoice', 'gold', { bg: SS, h: 760, len: 1720 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.26 * (1 - seg(t, 760, 1300))); },
    f(x, t, c) {
      const f = fin(t, c), [cx, cy] = from(c, 128, 66), v = easeInOut(seg(t, 420, 760)), k = seg(t, 760, 1240), up = easeOut(k);
      glow(x, 128, 102, 54 + 30 * v, '#ffdca0', 0.34 * f); P(x, 'm15dyuri', 128, 108 + sin(t / 300), 66, { a: f, r: sin(t / 300) * 0.03 }); P(x, 'm15dkyu', 96, 78 - 3 * sin(t / 240), 40 * pop(t, 260), { a: f * (1 - seg(t, 900, 1100)) });
      for (let i = 0; i < 3; i++) { const w = seg(t, 300 + i * 130, 860 + i * 130); if (w > 0 && w < 1) ring(x, 128, 92, 10 + w * 70, '#ffe8b0', (1 - w) * 0.8 * f, { sy: 0.7 }); }
      if (k <= 0) P(x, 'm15dfuda', cx, cy - 24, 62 * pop(t, 60), { a: f, r: v > 0.5 ? sin(t / 24) * 0.04 : 0 });
      else if (k < 1) { P(x, 'm15dfudaL', cx - 34 * up, cy - 24 + 50 * k * k, 62, { a: (1 - k) * f, r: -0.9 * up }); P(x, 'm15dfudaR', cx + 34 * up, cy - 24 + 50 * k * k, 62, { a: (1 - k) * f, r: 0.9 * up }); }
      if (t > 760) { rays(x, cx, cy - 24, 84 * up, '#fff0b8', 0.3 * f * (1 - seg(t, 1200, 1640)), { r: t / 4000, n: 12 }); bits(x, t, 'star', 760, cx, cy - 24, 10, { r: 70, s: 15 }); }
    },
  }],
  m17z_still: ['surprised', 'cyan', { bg: SK, h: 480, len: 1320 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.12); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); P(x, 'm15dhead', cx + 14 + sin(t / 60) * 1.6, cy, 114 * pop(t, 40), { a: f }); P(x, 'bang', cx - 46, cy - 24, 34 * pop(t, 200), { a: f, c: '#ffd84a' }); stars(x, t, 420, cx, cy - 40, 4, 34); },
  }],
};
const FD = 'c17d_fuda', ZB = 'c17d_zeroban';
export const STAR_D = {
  m17d_fd_flap: [FD, '全身（ひらひら）'], m17d_fd_star: [FD, '全身と、星のしおり'],
  m17z_nose: [ZB, '頭（大きな鼻先）'], m17z_wing: [ZB, '鉄の羽と、こけ'], m17z_lamp: [ZB, '胸の「0」の明かり'], m17z_tag: [ZB, '番号札'], m17z_why: [ZB, '頭と、はてな'], m17z_all: [ZB, '降ってくる番号札'], m17z_kyu: [ZB, 'ゆりかごと、割れる札'], m17z_still: [ZB, '頭（びっくり）'],
};
