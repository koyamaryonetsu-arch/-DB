// 第139回 M1: 配合だけの 8しゅ（data/monsters-breed8.js）の 自分だけの 技 24の えんしゅつ（絵だけ。しくみは skfx-m1.js・skfx-k1.js と おなじ）
// ・1つの 技に 1つの 動きと 1つの 景色。主役は 使う 魔物の 体と 持ち物（下の M2_STAR）。姿の 絵（MON_FINE）が あれば B() が それを 使う
// ・Lv1 の 技（mini: true）は 小さく・短く
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない。光は 背景と いっしょに 1回 立ち上がって 1回 消える だけ
import {
  TAU, PI, sin, cos, seg, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, fill, line, starD,
  glow, rays, ring, ribbon, scatter, P, bg, tw, circle, curtain, mist, allies, impact, over, COL,
} from './skfx-k1-kit.js';
import { fire, shape } from './axfx-o12-kit.js';
import { boltAt } from './skfx-k1-foe.js';
import './skfx-k2-moves.js';
import './skfx-m2-props.js';
import { B, hasBody } from './skfx-m1-body.js';
import { withStar } from './skfx-m1.js';

const fin = (t, c, d = 260) => 1 - seg(t, c.len - d, c.len - 20);
const end = (c) => c.hit + (c.pops - 1) * 200;
const imp = (c, o = {}) => ({ r: c.row.r, bits: c.row.bits, bc: c.row.bc, dust: c.row.dust, ...o });
const mark = (x, t, c) => { if (c.row.o) over(x, t, c, c.row.o, { at: end(c) + 60, c: c.row.oc, spin: c.row.ospin, up: 24 }); };
const heal = (x, t, c, o = {}) => allies(x, t, c, { icon: c.row.i, ic: c.row.ic, rise: c.row.rise, rc: c.row.rc, ...o });
const PC = ['#6ac0f8', '#ff8a7a', '#ffd84a', '#8ae08a', '#c89af8', '#ffaad0'];
const pop = (t, a, d = 200) => Math.max(0.001, back(seg(t, a, a + d)));
// はずむ 道: a から b へ（たかさ h）
const hop = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sin(clamp01(u) * PI) * h];
const confetti = (x, t, n, a, t0 = 0) => { for (let i = 0; i < n; i++) { const u = (t - t0 - hash(i * 3) * 500) / 900; if (u <= 0 || u >= 1) continue; x.save(); x.translate(hash(i * 7.7) * 270 - 7 + sin(u * 9 + i) * 8, lerp(-8, 136, u)); x.rotate(u * 9 + i); x.scale(1, Math.abs(cos(t / 70 + i)) * 0.8 + 0.2); fill(x, 'R-2.6 -1.6 5.2 3.2 0.4', ['#ff6a7a', '#ffd84a', '#6ac8ff', '#8ae08a', '#ffffff'][i % 5], a); x.restore(); } };
// 五線の 波にのる 音符: y0 の 高さ・ずれ q
const staff = (x, t, a, y0, amp, q = 0, col = '#fff6c0', n = 7) => { for (let l = 0; l < 5; l++) { const p = []; for (let i = 0; i <= 16; i++) p.push(`${i ? 'L' : 'M'}${i * 17 - 8} ${y0 + l * 5 + sin(i * 0.55 + t / 260 + q) * amp}`); line(x, p.join(''), col, 1, a * 0.75); } for (let i = 0; i < n; i++) { const u = ((t / 1300 + i / n + q) % 1), px = u * 276 - 10; P(x, 'note', px, y0 + 6 + sin(px / 17 * 0.55 + t / 260 + q) * amp - (i % 3) * 5, 17, { a: a * sin(u * PI) ** 0.4, c: PC[i % 6], r: sin(t / 130 + i) * 0.25 }); } };

export const M2 = {
  // ───────────── ぷるりん大行進 ─────────────
  // 3びきが 順番に ぽーんと はねて ぶつかり、ころんと 落ちる
  bd_poyopoyo: ['poyo', 'pink', { bg: 'm2oka', mini: true, h: 380, r: 22, bits: 'star' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); B(x, c, 'm2yama', 44, 62, 62 * pop(t, 0), { t, a: f }); },
    f(x, t, c) {
      const f = fin(t, c), p = c.C; for (let k = 0; k < Math.max(3, c.pops); k++) { const h = c.hit + (c.pops > 1 ? k * 200 : k * 90), u = seg(t, h - 330, h), v = seg(t, h, h + 420); if (u <= 0) continue; const [px, py] = u < 1 ? hop([-8, 122], [p.x, p.y], u, 62) : hop([p.x, p.y], [p.x + (k % 2 ? 78 : -74), 128], v, 44); const sq = u < 1 ? 0 : 1 - seg(t, h, h + 110); P(x, 'm2puru', px, py, 36, { a: f * (1 - seg(v, 0.8, 1)), c: PC[k % 6], r: u < 1 ? u * 5 - 5 : v * (k % 2 ? 6 : -6), sx: 1 + sq * 0.4, sy: 1 - sq * 0.35 }); }
      impact(x, t, c, imp(c));
    },
  }],
  // 高い 山が ぐらぐら → くずれて ぽよんぽよんと 降りそそぐ
  bd_yamakuzure: ['landslide', 'cyan', { bg: 'm2oka', h: 560, r: 24, bits: 'star', dust: '#e8ffd8' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), g = seg(t, 160, 470), w = sin(t / 62) * g * 0.16, fall = easeIn(seg(t, 440, 700)); x.save(); x.translate(128, 104); x.rotate(w + fall * 1.2); B(x, c, 'm2yama', 0, -44, 120 * pop(t, 0, 260), { a: f * (1 - seg(t, 560, 720)) }); x.restore(); if (g > 0 && t < 470) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(x, `M${128 + s * (58 + i * 7)} ${30 + i * 20}Q${128 + s * (64 + i * 7)} ${36 + i * 20} ${128 + s * (58 + i * 7)} ${42 + i * 20}`, '#ffffff', 2, g * 0.9); },
    f(x, t, c) {
      const f = fin(t, c), n = 26; for (let i = 0; i < n; i++) { const p = c.T[i % c.T.length], h = c.hit - 120 + (i / n) * (Math.max(1, c.pops - 1) * 200 + 260), u = seg(t, h - 260, h), v = seg(t, h, h + 380); if (u <= 0 || v >= 1) continue; const a0 = [128 + (hash(i) - 0.5) * 60, 4 + hash(i * 3) * 34], b0 = [p.x + (hash(i * 5) - 0.5) * 36, p.y + (hash(i * 7) - 0.5) * 16], [px, py] = u < 1 ? hop(a0, b0, u, 14) : hop(b0, [b0[0] + (hash(i) - 0.5) * 110, 138], v, 30); P(x, i % 7 === 3 ? 'm2hatapuru' : 'm2puru', px, py, 25 + hash(i) * 9, { a: f * (1 - v ** 3), c: PC[i % 6], r: (u + v) * (i % 2 ? 7 : -7), sy: u >= 1 ? 0.7 + v * 0.3 : 1 }); }
      impact(x, t, c, imp(c));
    },
  }],
  // お祭りの 町を パレード: 3れつの 行進・大きな ぷるりんの 風船・ラッパ・紙ふぶき
  bd_daikoushin: ['parade', 'gold', { bg: 'm2machi', h: 560, len: 1400, r: 24, bits: 'star' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), px = lerp(300, 60, seg(t, 0, 1500)), y = 36 + sin(t / 260) * 4; for (const s of [-10, 10]) line(x, `M${px + s} ${y + 22}L${px + s * 0.5} 94`, '#8a7a6a', 0.9, f); glow(x, px, y, 40, '#ffffff', f * 0.4); B(x, c, 'm2yama', 128, 50, 92 * pop(t, 0, 260), { t, a: f }); P(x, 'm2puru', px, y, 66, { a: f, c: '#ffaad0', sy: 0.95 + sin(t / 150) * 0.05 });
      for (let i = 0; i < 11; i++) { const q = (t / 7 + i * 28) % 308 - 26, b = t / 64 + i; P(x, ['m2puru', 'm2hatapuru', 'm2rappapuru'][i % 3], q, 92 - Math.abs(sin(b)) * 7, 22, { a: f, c: PC[i % 6], r: sin(b) * 0.12 }); }
    },
    f(x, t, c) {
      const f = fin(t, c); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const q = ((r ? -1 : 1) * (t - 160) / (r ? 3.8 : 3.2) + i * 34 + 3400) % 306 - 24, b = t / 56 + i + r * 2; if (t < 160) continue; P(x, ['m2hatapuru', 'm2puru', 'm2rappapuru', 'm2puru'][(i + r) % 4], q, 108 + r * 22 - Math.abs(sin(b)) * 13, 33 + r * 5, { a: f * seg(t, 160, 300), c: PC[(i * 2 + r) % 6], r: sin(b) * 0.16, sx: r ? -1 : 1 }); }
      for (let i = 0; i < 8; i++) { const v = (t / 520 + i / 8) % 1; P(x, 'note', 30 + i * 28 + sin(v * 6) * 6, 74 - v * 40, 13, { a: sin(v * PI) * f, c: PC[i % 6] }); } confetti(x, t, 44, f); impact(x, t, c, imp(c));
    },
  }],

  // ───────────── こがねぎつね ─────────────
  // 尾から ふわり。ゆれながら とぶ 火の 玉
  bd_kitsunebi: ['wisp', 'fire', { bg: 'night', mini: true, h: 460, r: 26, bits: 'star', bc: '#ffb03a' }, {
    u(x, t, c) { bg(x, t, c); B(x, c, 'm2kitsune', 46, 64, 68 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) {
      const p = c.C, f = fin(t, c); for (let i = 0; i < 3; i++) { const u = easeInOut(seg(t, 90 + i * 50, c.hit + i * 30)), v = seg(t, c.hit + i * 30, c.hit + 240 + i * 30); if (u <= 0 || v >= 1) continue; const Q = (q) => [lerp(62, p.x, q), lerp(48 - i * 8, p.y, q) + sin(q * 9 + i * 2) * 13 * (1 - q)], tr = []; for (let k = 6; k >= 0; k--) tr.push(Q(Math.max(0, u - k * 0.035))); ribbon(x, tr, 11, COL.fire, (1 - v) * 0.8, { prof: (q) => q }); const [px, py] = Q(u); glow(x, px, py, 20, '#ffb03a', (1 - v) * 0.8); P(x, 'm2onibi', px, py, 27 - i * 5, { a: 1 - v, r: sin(t / 80 + i) * 0.2 }); }
      const s = t - c.hit, q = seg(s, 0, 80) * (1 - seg(s, 220, 460)); fire(x, p.x, p.y + 22, 40, 42 * q, t, q * f, { seed: 3 }); impact(x, t, c, imp(c));
    },
  }],
  // 夕ぐれの いなほの 田。九本の 尾が 開き、九つの 火が 輪に なって 広がる
  bd_kokonotsu: ['ninefire', 'orange', { bg: 'm2inaho', h: 560, r: 30, bits: 'star', bc: '#ffb03a', o: ['spiral'], oc: '#ffd86a', ospin: 1 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); glow(x, 128, 50, 70, '#ffd86a', f * 0.6); B(x, c, 'm2kitsune', 128, 60, 100 * pop(t, 0, 240), { t, a: f }); M2.bd_kokonotsu[3].go(x, t, c, false); },
    go(x, t, c, front) {
      const f = fin(t, c), g = easeOut(seg(t, 160, 420)), o = easeOut(seg(t, c.hit - 140, c.hit + 260)), sp = t / 210 + seg(t, 300, 900) * 3; for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + sp, s = sin(b); if ((s > 0) !== front || g <= 0) continue; const R = 34 * g + o * 74, px = 128 + cos(b) * R, py = lerp(50, c.C.y, o * 0.9) + s * (16 * g + o * 17), pb = []; for (let k = 5; k >= 0; k--) { const q = b - k * 0.13; pb.push([128 + cos(q) * R, lerp(50, c.C.y, o * 0.9) + sin(q) * (16 * g + o * 17)]); } ribbon(x, pb, 10, COL.fire, f * 0.8, { prof: (q) => q }); glow(x, px, py, 20, '#ff9a2a', f * 0.8); P(x, 'm2onibi', px, py, 24 + s * 5, { a: f }); }
    },
    f(x, t, c) { M2.bd_kokonotsu[3].go(x, t, c, true); c.T.forEach((p, i) => { const s = t - c.hit - i * 36, q = seg(s, 0, 90) * (1 - seg(s, 260, 520)); fire(x, p.x, p.y + 24, 50, 54 * q, t, q, { seed: i }); }); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // 赤い 鳥居が どこまでも 手前へ せまって くる トンネル。きつねの 影が いくつも
  bd_maboroshi: ['torii', 'red', { bg: 'm2oku', ba: 0.95, h: 620, len: 1400, r: 34, bits: 'petal', bc: '#ffd86a', o: ['quest', 'spiral'], oc: '#ffd86a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c); const n = 7, L = []; for (let i = 0; i < n; i++) L.push((t / 1500 + i / n) % 1); L.sort((a, b) => a - b); for (const v of L) { const s = 16 + v ** 2.2 * 330; P(x, 'm2torii', 128, 74 + v * v * 16, s, { a: f * Math.min(1, v * 7) * (1 - seg(v, 0.8, 1)) }); } glow(x, 128, 62, 46, '#ffe9a0', f * 0.85); B(x, c, 'm2kitsune', 128, 62, 40 + 38 * easeOut(seg(t, 60, 640)), { t, a: f });
      for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, v = (t / 1100 + hash(i)) % 1, d = 14 + v * v * 150; glow(x, 128 + s * d, 78 + v * v * 40, 5 + v * 16, '#ffb03a', f * sin(v * PI) * 0.9); }
    },
    f(x, t, c) {
      const f = fin(t, c); for (let i = 0; i < 6; i++) { const u = seg(t, 240 + i * 40, 900), s = i % 2 ? 1 : -1, px = 128 + s * (120 - u * 60 + sin(t / 200 + i) * 8), py = 64 + (i >> 1) * 26, a = sin(u * PI) * f * 0.5; P(x, 'm2onibi', px, py, 22, { a: a * 1.6, sx: s }); } for (let i = 0; i < 26; i++) { const v = (t / 900 + hash(i)) % 1, b = hash(i * 3) * TAU, d = v * 150; tw(x, 128 + cos(b) * d, 72 + sin(b) * d * 0.6, 3 + v * 5, i % 2 ? '#ffd86a' : '#fff6c0', sin(v * PI) * f * 0.9, t / 300 + i); }
      c.T.forEach((p, i) => { const s = t - c.hit - i * 36, q = seg(s, -40, 80) * (1 - seg(s, 320, 600)); fire(x, p.x, p.y + 26, 54, 66 * q, t, q, { seed: i, cols: ['#c83a0a', '#ffa01a', '#ffe06a', '#fffbe0'] }); }); impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],

  // ───────────── ひまわり砲台 ─────────────
  // ポンッ！ 種が くるくる とぶ。けむりの 輪
  bd_tane: ['seed', 'green', { bg: 'm2hatake', mini: true, h: 400, r: 28, bits: 'petal', bc: '#ffd23a' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) {
      const f = fin(t, c), p = c.C, kick = seg(t, 190, 230) * (1 - seg(t, 230, 420)); B(x, c, 'm2himawari', 44 - kick * 9, p.y + 8, 72 * pop(t, 0), { t, a: f, sx: 1 - kick * 0.1 }); for (let k = 0; k < 2; k++) { const u = seg(t, 200 + k * 60, 520 + k * 60); if (u > 0 && u < 1) ring(x, 64 + u * 22, p.y - 2, 7 + u * 17, '#fff6dc', 1 - u); }
      const u = seg(t, 205, c.hit); if (u > 0 && u < 1) { const px = lerp(60, p.x, u), py = p.y - 4 - sin(u * PI) * 7; ribbon(x, [[lerp(60, px, 0.3), py + 1], [lerp(60, px, 0.7), py], [px, py]], 9, COL.gold, 0.8); P(x, 'm2tane', px, py, 27, { r: t / 38 }); } const s = seg(t, c.hit, c.hit + 420); if (s > 0 && s < 1) P(x, 'm2tane', p.x + s * 46, p.y - 8 - sin(s * PI) * 34 + s * 26, 22, { r: s * 11, a: 1 - s ** 4 }); impact(x, t, c, imp(c));
    },
  }],
  // お日様が のぼり、ひまわりが 顔を 上げる。光が 花に すいこまれて かがやく
  bd_nikkou: ['sunbath', 'gold', { bg: 'm2hatake', len: 1300, i: 'm2ohisama' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), r = easeOut(seg(t, 0, 520)), sy = lerp(96, 28, r), g = seg(t, 360, 900); glow(x, 196, sy, 64, '#ffe06a', f * 0.8); rays(x, 196, sy, 90, '#fff2a0', f * 0.5 * r, { r: t / 2200, n: 18 }); P(x, 'm2ohisama', 196, sy, 60, { a: f, r: sin(t / 500) * 0.1 });
      for (let i = 0; i < 10; i++) { const u = (t / 620 + i / 10) % 1; if (t < 300) break; const px = lerp(186, 92, u), py = lerp(sy + 8, 62, u) - sin(u * PI) * (10 + (i % 3) * 7); ribbon(x, [[px + 16, py - 5], [px + 8, py - 2.6], [px, py]], 6, COL.gold, f * sin(u * PI)); }
      glow(x, 84, 60, 30 + g * 34, '#ffd23a', f * (0.3 + g * 0.5)); B(x, c, 'm2himawari', 84, 66, (74 + g * 16) * pop(t, 0), { t, a: f, r: lerp(-0.34, 0.12, easeInOut(seg(t, 160, 560))) });
    },
    f(x, t, c) { heal(x, t, c); const p = c.F, s = t - c.hit; if (s > 0) for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + t / 600, d = 26 + sin(t / 120 + i) * 3; fill(x, `M${p.x + cos(b) * d} ${p.y - 4 + sin(b) * d * 0.7}L${p.x + cos(b - 0.12) * (d + 11)} ${p.y - 4 + sin(b - 0.12) * (d + 11) * 0.7}L${p.x + cos(b + 0.12) * (d + 11)} ${p.y - 4 + sin(b + 0.12) * (d + 11) * 0.7}Z`, '#ffd23a', fin(t, c) * 0.85 * seg(s, 0, 200)); } },
  }],
  // 真夏の 空。大きな 砲口に 光が あつまり、お日様の 玉が ドーン → 花の 爆発
  bd_taihou: ['suncannon', 'gold', { bg: 'm2natsu', h: 640, len: 1400, r: 50, bits: 'petal', bc: '#ffb81a', dust: '#fff6dc' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); for (let i = 0; i < 9; i++) { const u = (t / 700 + i / 9) % 1; if (t > 470) break; line(x, `M${lerp(20 + i * 30, 52, u)} ${lerp(-6, 80, u)}L${lerp(20 + i * 30, 52, u + 0.08)} ${lerp(-6, 80, u + 0.08)}`, '#fff6a0', 2.4, sin(u * PI) * f); } const s = t - c.hit; if (s > 0) { const p = c.C, u = seg(s, 0, 620), R = 20 + easeOut(u) * 92; for (let i = 0; i < 18; i++) { const b = i / 18 * TAU + u * 0.4; x.save(); x.translate(p.x + cos(b) * R * 0.62, p.y + sin(b) * R * 0.5); x.rotate(b); fill(x, `M${-R * 0.26} 0Q0 ${-R * 0.16} ${R * 0.34} 0Q0 ${R * 0.16} ${-R * 0.26} 0Z`, i % 2 ? '#ffd84a' : '#ffa81a', (1 - u) ** 0.7 * 0.95); x.restore(); } } },
    f(x, t, c) {
      const f = fin(t, c), p = c.C, ch = seg(t, 80, 470), k = seg(t, 480, 520) * (1 - seg(t, 520, 800)), sh = t < 480 ? sin(t / 16) * ch * 1.6 : 0; B(x, c, 'm2himawari', 50 - k * 16 + sh, 92, 108 * pop(t, 0, 240), { t, a: f, sx: 1 - k * 0.12, r: -0.06 - k * 0.08 }); if (t < 500) { glow(x, 54, 82, 16 + ch * 34, '#ffb01a', ch * 0.9); P(x, 'm2ohisama', 54 + sh, 82, 10 + ch * 30, { a: ch, r: t / 90 }); ring(x, 54, 82, 58 * (1 - (t / 260) % 1) + 6, '#fff2a0', ch * 0.7); }
      const u = easeIn(seg(t, 490, c.hit)), a = 1 - seg(t, c.hit, c.hit + 100); if (u > 0 && a > 0) { const px = lerp(70, p.x, u), py = lerp(80, p.y, u), S = 44 + u * 34; for (let i = -1; i < 2; i++) ribbon(x, [[lerp(70, px, 0.1), py + i * 9], [lerp(70, px, 0.6), py + i * 7], [px, py + i * 5]], 24, COL.fire, a * 0.85); glow(x, px, py, S, '#ffc83a', a * 0.8); P(x, 'm2ohisama', px, py, S, { a, r: t / 40 }); }
      impact(x, t, c, imp(c)); const s = seg(t, c.hit, c.hit + 520); if (s > 0 && s < 1) for (let q = 0; q < 3; q++) ring(x, p.x, p.y + 14, 20 + easeOut(clamp01(s * 1.2 - q * 0.13)) * 116, q % 2 ? '#ffffff' : '#ffc83a', 1 - s, { sy: 0.34 }); scatter(t, c.hit, 640, 20, p.x, p.y, { v: 230, up: 130, g: 330, seed: 7 }, (px, py, v, i, sp) => P(x, 'm2tane', px, py, 13, { a: 1 - v ** 2, r: sp * 2 }));
    },
  }],

  // ───────────── おばけ団長 ─────────────
  // 輪の 中に スポットライト。むちが しなって 星が はじける
  bd_muchi: ['whipstar', 'purple', { bg: 'm2ring', mini: true, h: 420, r: 28, bits: 'star', o: ['downarrow'] }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), p = c.C; fill(x, `M${p.x - 6} -8L${p.x + 6} -8L${p.x + 36} ${p.y + 26}L${p.x - 36} ${p.y + 26}Z`, '#fff6d0', f * 0.24 * seg(t, 60, 200)); B(x, c, 'm2danchou', 46, 62, 76 * pop(t, 0), { t, a: f }); },
    f(x, t, c) {
      const p = c.C, u = easeInOut(seg(t, 120, c.hit)), a = 1 - seg(t, c.hit + 120, c.hit + 300); if (u > 0 && a > 0) { const pts = []; for (let i = 0; i <= 20; i++) { const v = i / 20, q = clamp01(u * 1.5 - (1 - v) * 0.1), b = lerp(-2.7, 0, clamp01(u * 1.7 - v * 0.7)); const d = v * Math.hypot(p.x - 66, p.y - 48); const base = Math.atan2(p.y - 48, p.x - 66); pts.push([66 + cos(base + b) * d, 48 + sin(base + b) * d - sin(v * PI) * 12 * (1 - q)]); } line(x, pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px} ${py}`).join(''), '#3a1408', 3.6, a); line(x, pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px} ${py}`).join(''), '#e8a86a', 1.8, a); }
      impact(x, t, c, imp(c)); const s = seg(t, c.hit, c.hit + 260); if (s > 0 && s < 1) fill(x, starD(p.x, p.y, 16 + s * 30, 8, 0.42, s), '#ffe06a', (1 - s) * 0.85); mark(x, t, c);
    },
  }],
  // 敵の 前に 箱が 1つずつ → ふたが 開いて ビヨヨーン。おばけ・星・ZZZ・？が とび出す
  bd_bikkuri: ['jackbox', 'purple', { bg: 'night', h: 560, len: 1360, o: ['sweat', 'spiral', 'quest'], oc: undefined }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); P(x, 'crescent', 214, 24, 34, { a: f }); B(x, c, 'm2danchou', 128, 54, 74 * pop(t, 0), { t, a: f }); for (let i = 0; i < 5; i++) { const v = (t / 1400 + i / 5) % 1; P(x, 'm2obake', 20 + i * 54 + sin(t / 300 + i) * 8, 34 + (i % 2) * 14 + sin(t / 210 + i * 2) * 5, 20, { a: f * 0.55, c: ['#f4f0ff', '#ffd8f0', '#d0f0ff'][i % 3], sx: v < 0.5 ? 1 : -1 }); } },
    f(x, t, c) {
      const f = fin(t, c), IC = [['zzz', '#8ac8ff'], ['spiral', '#ff9ad0'], ['quest', '#ffe06a'], ['star', '#a8ff8a']]; c.T.forEach((p, i) => {
        const d = pop(t, 80 + i * 60, 180), o = seg(t, c.hit - 40 + i * 60, c.hit + 120 + i * 60), S = c.all ? 38 : 50, y = p.y + 14, sp = back(o); if (d <= 0.02) return; const shake = o > 0 ? 0 : sin(t / 22 + i) * 1.6 * seg(t, 300, 500);
        if (o <= 0) { shape(x, `R${p.x - S * 0.34 + shake} ${y - S * 0.1} ${S * 0.68 * d} ${S * 0.46 * d} 1.4`, '#8a4ad8', { hi: '#d0a0ff', lo: '#3a1a7a', h: true }); shape(x, `R${p.x - S * 0.38 + shake} ${y - S * 0.18} ${S * 0.76 * d} ${S * 0.12 * d} 1`, '#ffd23a', {}); P(x, 'quest', p.x + shake, y + S * 0.12, 12 * d, { c: '#ffe06a' }); return; }
        P(x, 'm2hako', p.x, y - 2, S * (0.7 + sp * 0.36), { a: f, sy: 0.7 + sp * 0.3 + sin(t / 60) * 0.05 * (1 - seg(t, c.hit + 300, c.hit + 600)) }); IC.forEach(([k, col], q) => { const u = seg(t, c.hit + 20 + i * 60 + q * 40, c.hit + 640 + i * 60 + q * 40); if (u <= 0 || u >= 1) return; const b = -PI * (0.2 + q * 0.2), dd = easeOut(u) * 44; P(x, k, p.x + cos(b) * dd, y - 24 + sin(b) * dd + u * u * 26, 17, { a: 1 - u ** 3, c: col, r: sin(u * 9) * 0.5 }); }); ring(x, p.x, y - 12, 8 + o * 26, '#e0b0ff', 1 - o);
      });
      confetti(x, t, 16, f, c.hit); mark(x, t, c);
    },
  }],
  // 大きな テントの 中。ブランコの おばけ・かがやく 輪・まん中に 団長
  bd_circus: ['bigtop', 'dark', { bg: 'm2naka', ba: 0.95, h: 620, len: 1400, r: 34, bits: 'star', bc: '#c08aff', o: ['crack', 'downarrow'] }, {
    u(x, t, c) {
      const T0 = seg(t, 0, 260), f = fin(t, c); if (T0 < 1) P(x, 'm2tent', 128, 70 + T0 * 30, 70 + T0 * 330, { a: Math.min(1, t / 60) * (1 - seg(T0, 0.55, 1)) }); bg(x, Math.max(0, t - 80), c); if (t < 120) return;
      for (const s of [-1, 1]) { const b = sin(t / 330 + (s > 0 ? 1.5 : 0)) * 0.75, px = 128 + s * 62 + sin(b) * 60, py = -8 + cos(b) * 60; for (const q of [-6, 6]) line(x, `M${128 + s * 62 + q} -8L${px + q} ${py}`, '#e8d8ff', 0.8, f); line(x, `M${px - 8} ${py}L${px + 8} ${py}`, '#ffd23a', 2, f); P(x, 'm2obake', px, py + 13, 28, { a: f, r: -b * 0.8, c: s > 0 ? '#ffd8f0' : '#d8f0ff' }); } const cols = ['#ff7ac8', '#7ac8ff', '#ffe06a']; cols.forEach((k, i) => { const b = sin(t / 260 + i * 2) * 0.5, px = 128 + sin(b) * 90; fill(x, `M${60 + i * 68 - 3} -8L${60 + i * 68 + 3} -8L${px + 24} 128L${px - 24} 128Z`, k, f * 0.13); }); B(x, c, 'm2danchou', 128, 62, 84 * pop(t, 180), { t, a: f });
    },
    f(x, t, c) {
      const f = fin(t, c); for (let i = 0; i < 8; i++) { const b = i / 8 * TAU + t / 420, s = sin(b), px = 128 + cos(b) * 112, py = 112 + s * 16; if (t > 160) P(x, i % 2 ? 'm2obake' : 'm2ball', px, py - Math.abs(sin(t / 90 + i)) * 12, 21 + s * 4, { a: f * seg(t, 160, 320) * (s > -0.2 ? 1 : 0.6), c: i % 2 ? '#e8e0ff' : PC[i % 6] }); }
      c.T.forEach((p, i) => { const s = t - c.hit - i * 36, q = seg(s, -60, 60) * (1 - seg(s, 320, 620)); if (q > 0) { fire(x, p.x, p.y + 26, 52, 66 * q, t, q, { seed: i, cols: ['#2a0a5a', '#8a3ad8', '#d08aff', '#fbf0ff'] }); } }); confetti(x, t, 30, f, 200); impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],

  // ───────────── 楽団の精 ─────────────
  // 笛の 音が 風の 五線に なって 流れる
  bd_shirabe: ['fluteline', 'wind', { bg: 'green', mini: true, i: 'note', ic: '#fff2a0' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); staff(x, t, f * seg(t, 60, 260), 40, 13, 0); P(x, 'm2fue', 186, 44 + sin(t / 170) * 4, 50 * pop(t, 60), { a: f, r: sin(t / 200) * 0.1 }); B(x, c, 'm2shiki', 78, 58, 66 * pop(t, 0), { t, a: f, r: sin(t / 180) * 0.06 }); },
    f(x, t, c) { heal(x, t, c); c.A.forEach((p, i) => { const s = seg(t, c.hit + i * 60, c.hit + 380 + i * 60); if (s > 0 && s < 1) for (let k = 0; k < 2; k++) ribbon(x, [[p.x - 26 + s * 20, p.y + 10 - k * 14], [p.x - 6 + s * 20, p.y + 5 - k * 14], [p.x + 16 + s * 20, p.y + 9 - k * 14]], 4, COL.wind, sin(s * PI)); }); },
  }],
  // 太鼓・ラッパ・旗の 列が 足なみを そろえて 進む。音の 輪が ドン
  bd_march: ['band', 'red', { bg: 'holy', h: 520, len: 1320, i: 'shield', ic: '#ffd23a', rise: 'note', rc: '#ff8a7a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), st = Math.abs(sin(t / 95)); for (let i = 0; i < 9; i++) P(x, 'flag', 12 + i * 29, 30 - Math.abs(sin(t / 95 + i % 2 * 1.57)) * 5, 30 * pop(t, i * 20), { a: f, c: ['#e8303a', '#3a7ae0', '#ffb01a'][i % 3] }); B(x, c, 'm2shiki', 128, 57 - st * 3, 76 * pop(t, 40), { t, a: f });
      const K = ['m2taiko', 'm2horn', 'm2taiko', 'm2horn', 'm2taiko', 'm2horn']; K.forEach((k, i) => { const px = [22, 58, 92, 164, 198, 234][i], b = i % 2 ? st : 1 - st; P(x, k, px, 80 - b * 8, 40 * pop(t, 80 + i * 30), { a: f, r: (i % 2 ? 1 : -1) * b * 0.1, sx: i > 2 ? -1 : 1 }); if (i % 2) for (let q = 0; q < 3; q++) { const u = (t / 420 + q / 3) % 1; line(x, `M${px + (i > 2 ? -1 : 1) * (16 + u * 14)} ${64 - b * 8 - u * 9}L${px + (i > 2 ? -1 : 1) * (20 + u * 16)} ${61 - b * 8 - u * 11}`, '#ffd23a', 2, sin(u * PI) * f); } });
      for (const h of [190, 380, 520, 760]) { const u = seg(t, h, h + 460); if (u > 0 && u < 1) for (const px of [22, 92, 198]) ring(x, px, 74, 12 + easeOut(u) * 40, '#ffb06a', (1 - u) * 0.8); }
    },
    f(x, t, c) { heal(x, t, c); },
  }],
  // 音楽堂に 朝が 来る: 楽器が まわりを 回り、光の 五線が みんなを つつむ
  bd_koukyou: ['symphony', 'gold', { bg: 'm2hall', h: 600, len: 1400, i: 'note', ic: '#ffe06a', rise: 'star' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), d = easeInOut(seg(t, 160, 900)), y = lerp(112, 44, d); glow(x, 128, y, 100, '#ff9a5a', f * d * 0.55); glow(x, 128, y, 54, '#ffe9a0', f * d * 0.8); rays(x, 128, y, 130, '#ffe9b0', f * d * 0.42, { r: t / 4000, n: 22 }); for (let i = 0; i < 7; i++) curtain(x, 32 + i * 32, 100, 26, 90, '#ffe08a', f * seg(t, 420 + Math.abs(i - 3) * 50, 700 + Math.abs(i - 3) * 50) * 0.5);
      M2.bd_koukyou[3].go(x, t, c, false); B(x, c, 'm2shiki', 128, 62, 86 * pop(t, 0, 240), { t, a: f, r: sin(t / 170) * 0.08 }); M2.bd_koukyou[3].go(x, t, c, true);
    },
    go(x, t, c, front) { const f = fin(t, c), K = ['m2violin', 'm2horn', 'm2fue', 'm2taiko', 'm2violin', 'm2horn', 'm2fue', 'm2taiko'], g = easeOut(seg(t, 60, 420)); K.forEach((k, i) => { const b = i / 8 * TAU + t / 640, s = sin(b); if ((s > 0) !== front) return; const px = 128 + cos(b) * 88 * g, py = 60 + s * 22 * g + sin(t / 140 + i) * 3; glow(x, px, py, 18, PC[i % 6], f * 0.5); P(x, k, px, py, (33 + s * 7) * g, { a: f * (0.8 + s * 0.2), r: sin(t / 150 + i) * 0.16 }); }); },
    f(x, t, c) { const f = fin(t, c); staff(x, t, f * seg(t, 300, 560) * 0.9, 96, 8, 0.4, '#ffe9a0', 9); heal(x, t, c); c.A.forEach((p, i) => { ['#ff8a6a', '#8ac8ff', '#ffe06a', '#8af0b0'].forEach((k, q) => { const b = t / 240 + q / 4 * TAU, a = f * seg(t, c.hit + i * 60, c.hit + 260 + i * 60); glow(x, p.x + cos(b) * 22, p.y - 4 + sin(b) * 9, 9, k, a); tw(x, p.x + cos(b) * 22, p.y - 4 + sin(b) * 9, 6, k, a, t / 200); }); }); },
  }],

  // ───────────── 幽霊列車 ─────────────
  // きりの 中から 前の 顔が 近づいて、蒸気を プシュー
  bd_kiteki: ['whistle', 'blueflame', { bg: 'm2kiri', mini: true, h: 440, r: 24, dust: '#e8f4ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), e = easeOut(seg(t, 0, 380)); for (const s of [-1, 1]) glow(x, 128 + s * (6 + e * 12), 56 + e * 2, 18 + e * 16, '#6ad8ff', f * 0.7); B(x, c, 'm2mae', 128, 56, 24 + e * 62, { t, a: f * Math.min(1, t / 200) }); },
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, u = seg(t, 260 + (i >> 1) * 26, 820 + (i >> 1) * 26); if (u <= 0 || u >= 1) continue; mist(x, 128 + s * (26 + easeOut(u) * 96), 84 - u * 14 + (hash(i) - 0.5) * 24, 8 + u * 17, '#f0f8ff', (1 - u) * f * 0.85, i); } for (let i = 0; i < 3; i++) { const u = seg(t, 230 + i * 90, 680 + i * 90); if (u > 0 && u < 1) ring(x, 128, 26, 8 + easeOut(u) * 66, '#c8ecff', (1 - u) * 0.8, { sy: 0.5 }); } impact(x, t, c, imp(c)); },
  }],
  // 月夜の 鉄橋を、客車を つないだ 列車が 走り抜ける
  bd_tokkyuu: ['express', 'blueflame', { bg: 'm2tekkyo', h: 520, len: 1240, r: 28, bits: 'shard', bc: '#9ae8ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); for (let i = 0; i < 16; i++) { const v = (t / 240 + hash(i)) % 1; line(x, `M${276 - v * 330} ${8 + i * 6}L${276 - v * 330 + 46} ${8 + i * 6}`, '#c8dcff', 1.2, 0.35 * f); } },
    f(x, t, c) {
      const f = fin(t, c), u = seg(t, 90, 900), hx = lerp(-46, 470, u * u * 0.35 + u * 0.65), y = 84 + sin(t / 34) * 0.8, own = hasBody(c); x.save(); if (own) { x.translate(256, 0); x.scale(-1, 1); } /* 姿の 絵は 左むき: 右から 左へ 走る */ for (let i = 3; i > 0; i--) { const q = hx - i * 74; if (q > -50 && q < 300) P(x, 'm2kyaku', q + 4, y + 3, 78, { a: f, r: sin(t / 40 + i) * 0.012 }); } if (hx < 320) { ribbon(x, [[hx - 20, y - 6], [hx + 60, y - 8], [hx + 110, y - 6]], 30, [COL.blueflame[0], COL.blueflame[1], null], f * 0.35, { prof: (v) => 0.2 + v * 0.8 }); B(x, c, 'm2kikan', hx, y, 86, { a: f, f: 0, sx: own ? -1 : 1 }); fire(x, hx - 30, y + 27, 34, 20, t, f, { seed: 2, cols: ['#0a3ad8', '#3a9aff', '#a8ecff', '#ffffff'] }); }
      for (let i = 0; i < 14; i++) { const t0 = 120 + i * 50, v = seg(t, t0, t0 + 620); if (v <= 0 || v >= 1) continue; const u0 = seg(t0, 90, 900), px = lerp(-46, 470, u0 * u0 * 0.35 + u0 * 0.65) + 8; mist(x, px - v * 26, y - 36 - v * 22, 8 + v * 16, '#dfeeff', (1 - v) * f * 0.8, i); } x.restore();
      impact(x, t, c, imp(c)); c.T.forEach((p, i) => { const s = t - c.hit - i * 36; for (let k = 0; k < 3; k++) { const v = seg(s, k * 30, 260 + k * 30); if (v > 0 && v < 1) line(x, `M${p.x - 20 + v * 40} ${p.y - 12 + k * 11}L${p.x + 14 + v * 60} ${p.y - 12 + k * 11}`, '#dff6ff', 2.2, 1 - v); } });
    },
  }],
  // だれも いない 駅。線路が 輪に なって どこまでも。列車が ぐるぐる 回り、さいごに 正面から
  bd_shuuten: ['endless', 'dark', { bg: 'm2eki', h: 640, len: 1400, r: 36, bits: 'shard', bc: '#9ae8ff', o: ['hourglass'] }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c); P(x, 'm2kanban', 128, 34, 50 * pop(t, 40), { a: f }); for (const [q, w] of [[1, 2.4], [0.9, 1.2]]) line(x, `E128 98 ${116 * q} ${30 * q}`, q === 1 ? '#c8d8f0' : '#8a9ac8', w, f * seg(t, 60, 260)); for (let i = 0; i < 40; i++) { const b = i / 40 * TAU; line(x, `M${128 + cos(b) * 100} ${98 + sin(b) * 25.6}L${128 + cos(b) * 122} ${98 + sin(b) * 31.6}`, '#5a4034', 2, f * 0.8 * seg(t, 60 + i * 5, 200 + i * 5)); } M2.bd_shuuten[3].go(x, t, c, false);
    },
    go(x, t, c, front) { const f = fin(t, c) * (1 - seg(t, c.hit - 120, c.hit)), b0 = PI + (t - 60) / 118; if (f <= 0 || t < 60) return; for (let i = 5; i >= 0; i--) { const b = b0 - i * 0.44, s = sin(b); if ((s > 0) !== front) continue; const px = 128 + cos(b) * 111, py = 90 + s * 28.6, S = 34 + s * 9, dir = s > 0 ? -1 : 1; if (!i) glow(x, px, py, 26, '#6ad8ff', f * 0.7); P(x, i ? 'm2kyaku' : 'm2kikan', px, py, S * (i ? 0.92 : 1.05), { a: f, sx: dir * Math.max(0.35, Math.abs(s) ** 0.4), r: cos(b) * 0.24 * dir }); } },
    f(x, t, c) {
      M2.bd_shuuten[3].go(x, t, c, true); const f = fin(t, c), u = seg(t, c.hit - 200, c.hit + 120), v = seg(t, c.hit + 120, c.hit + 460); for (let i = 0; i < 12; i++) mist(x, (hash(i * 3) * 300 + t / 16) % 300 - 20, 108 + hash(i) * 30, 20 + hash(i * 7) * 12, '#b8c8f0', f * 0.45, i); if (u > 0 && v < 1) { const S = 30 + easeIn(u) * 116; for (const s of [-1, 1]) glow(x, 128 + s * S * 0.14, 74 - S * 0.06, S * 0.34, '#6ae0ff', (1 - v) * 0.7); B(x, c, 'm2mae', 128, 74, S * (1 + v * 0.5), { a: (1 - v) * Math.min(1, u * 3) }); }
      impact(x, t, c, imp(c)); for (let i = 0; i < 22; i++) { const q = seg(t, c.hit - 60, c.hit + 420); if (q <= 0 || q >= 1) break; const b = i / 22 * TAU + hash(i), d0 = 26 + q * 90, d1 = d0 + 26; line(x, `M${128 + cos(b) * d0 * 1.2} ${78 + sin(b) * d0 * 0.7}L${128 + cos(b) * d1 * 1.2} ${78 + sin(b) * d1 * 0.7}`, i % 2 ? '#8af0ff' : '#c08aff', 2.2, (1 - q) * 0.9); } mark(x, t, c);
    },
  }],

  // ───────────── お菓子の城 ─────────────
  // ビスケットが 下から トントンと 積み上がる
  bd_biscuit: ['cookiewall', 'orange', { bg: 'm2okashi', mini: true, h: 460, i: 'shield', ic: '#ffb86a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); B(x, c, 'm2shiro', 128, 57 - Math.abs(sin(t / 150)) * 3, 84 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), M = 128, N = 7; for (let r = 0; r < 2; r++) for (let i = 0; i < N; i++) { const k = r * N + i, u = seg(t, 90 + k * 24, 240 + k * 24); if (u <= 0) continue; const px = M + (i - (N - 1) / 2 + (r % 2) * 0.5) * 37, py = lerp(-20, 134 - r * 21, easeIn(u)), sq = u >= 1 ? 1 - seg(t, 240 + k * 24, 330 + k * 24) : 0; P(x, 'm2cookie', px, py + sq * 2, 36, { a: f, sx: 1 + sq * 0.12, sy: 1 - sq * 0.2 }); if (sq > 0) mist(x, px, py + 12, 7, '#fff0d0', sq * 0.6, k); } heal(x, t, c); },
  }],
  // 三時の お茶会: かねが 鳴り、三段の お皿と 紅茶。おやつが みんなの 所へ
  bd_oyatsu: ['teatime', 'pink', { bg: 'warm', h: 540, len: 1320, i: 'heart', ic: '#ff8ab0', rise: 'star' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c); B(x, c, 'm2shiro', 128, 54, 72 * pop(t, 0), { t, a: f }); x.save(); shape(x, 'E128 104 118 15', '#fff6f8', { hi: '#ffffff', lo: '#f0b8d0', lw: 0.8 }); x.restore(); for (let i = 0; i < 12; i++) fill(x, `E${128 + cos(i / 12 * TAU) * 110} ${104 + sin(i / 12 * TAU) * 12.6} 4 1.8`, '#ff9ac8', f * 0.7); P(x, 'm2sando', 60, 74, 68 * pop(t, 100), { a: f }); P(x, 'm2kocha', 196, 86, 44 * pop(t, 160), { a: f }); P(x, 'm2kocha', 162, 94, 30 * pop(t, 210), { a: f }); P(x, 'cake', 98, 90, 32 * pop(t, 180), { a: f });
      const r = sin(t / 60) * (1 - seg(t, 200, 620)) * 0.4; P(x, 'bell', 214, 32, 34 * pop(t, 40), { a: f, r }); for (let i = 0; i < 2; i++) { const u = seg(t, 120 + i * 200, 480 + i * 200); if (u > 0 && u < 1) ring(x, 214, 34, 12 + u * 34, '#ffe06a', 1 - u); }
    },
    f(x, t, c) {
      const f = fin(t, c), K = ['cake', 'm2kocha', 'parfait', 'm2cookie']; c.A.forEach((p, i) => { const u = seg(t, 260 + i * 70, c.hit + i * 70), v = seg(t, c.hit + i * 70, c.hit + 420 + i * 70); if (u > 0 && v < 1) { const [px, py] = hop([70 + i * 34, 82], [p.x, p.y - 12], easeInOut(u), 26); glow(x, px, py, 15, '#ffd0e4', (1 - v) * 0.7); P(x, K[i % 4], px, py, 25 * (1 - v), { a: 1 - v ** 3, r: sin(u * 6) * 0.2 }); } for (let k = 0; k < 4; k++) { const w = (t / 700 + k / 4 + i * 0.2) % 1; if (t > c.hit + 200) P(x, 'heart', p.x + (k - 1.5) * 12 + sin(w * 6) * 3, p.y + 8 - w * 34, 9, { a: sin(w * PI) * f, c: k % 2 ? '#ff8ab0' : '#8af0b0' }); } }); heal(x, t, c);
    },
  }],
  // お城が もくもく 大きく なる。クリームが うずを まき、みんなを 中に つつむ
  bd_toride: ['creamfort', 'pink', { bg: 'm2okashi', h: 600, len: 1400, i: 'shield', ic: '#ff9ac8', rise: 'heart', rc: '#ff9ac8' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), g = back(seg(t, 140, 620)), S = 62 + g * 54; glow(x, 128, 60, 90, '#fff2f8', f * 0.6 * g); for (let i = 0; i < 9; i++) { const b = i / 8 * PI; mist(x, 128 + cos(b) * S * 0.62, 104 - sin(b) * 14, 15, '#ffffff', f * 0.8 * seg(t, 120, 300), i); } B(x, c, 'm2shiro', 128, 104 - S * 0.27, S, { t, a: f, sy: 1 + sin(t / 80) * 0.03 * (1 - seg(t, 500, 700)) });
      for (let i = 0; i < 10; i++) { const u = seg(t, 560 + i * 26, 900 + i * 26); if (u > 0 && u < 1) tw(x, 40 + i * 20, 20 + hash(i) * 50, 7 * sin(u * PI), PC[i % 6], sin(u * PI)); }
    },
    f(x, t, c) {
      const f = fin(t, c), g = easeOut(seg(t, 380, 760)); if (g > 0) { const Y = (px) => 112 - sin(px / 256 * PI) * 12; const w = 150 * g; fill(x, `M${128 - w} 150L${128 - w} ${Y(128 - w) + 4}Q128 ${Y(128) - 6} ${128 + w} ${Y(128 + w) + 4}L${128 + w} 150Z`, '#fff0f6', f); for (let i = 0; i < 3; i++) line(x, `M${128 - w} ${126 + i * 9}Q128 ${112 + i * 9} ${128 + w} ${126 + i * 9}`, '#ffc4dc', 2.2, f * 0.8);
        for (let i = 0; i < 11; i++) { const px = i * 25.6, k = back(seg(g, Math.abs(i - 5) / 5 * 0.6, Math.abs(i - 5) / 5 * 0.6 + 0.4)); if (k <= 0.02) continue; const y = Y(px); [[14.5, 7, 3], [10.6, 6, -4], [6.4, 5, -10]].forEach(([rx, ry, dy], q) => { shape(x, `E${px} ${y + dy * k} ${rx * k} ${ry * k}`, i % 2 ? '#fff8fb' : '#ffe4f0', { hi: '#ffffff', lo: '#ffb0d0', lw: 0.7, line: '#c87a9a', in: 0.05 }); line(x, `M${px - rx * 0.7 * k} ${y + (dy + 1) * k}Q${px} ${y + (dy + ry * 0.9) * k} ${px + rx * 0.7 * k} ${y + (dy - 1.4) * k}`, '#ffb8d4', 1, f * 0.9); }); } for (let i = 0; i < 9; i++) { const px = (i + 1) * 25.6, v = px / 256, k = Math.max(0.01, back(seg(t, 620 + i * 24, 780 + i * 24))); fill(x, `E${px} ${97 - sin(v * PI) * 12} ${4.4 * k} ${4.4 * k}`, '#ff3a5a', f); fill(x, `E${px - 1.4} ${95.4 - sin(v * PI) * 12} ${1.3 * k} ${1.3 * k}`, '#ffffff', f); } }
      heal(x, t, c); c.A.forEach((p, i) => { const k = back(seg(t, c.hit + i * 60, c.hit + 240 + i * 60)); if (k > 0.02) P(x, 'm2cookie', p.x, p.y + 12, 30 * k, { a: f * 0.95 }); });
    },
  }],

  // ───────────── 本の竜 ─────────────
  // しおりが 矢に なって とぶ
  bd_shiori: ['bookmark', 'gold', { bg: 'm2tosho', mini: true, h: 400, r: 26, bits: 'paper' }, {
    u(x, t, c) { bg(x, t, c); B(x, c, 'm2ryu', 46, 62, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C; for (let i = 0; i < 3; i++) { const u = easeIn(seg(t, 150 + i * 40, c.hit + i * 40)), a = 1 - seg(t, c.hit + 60 + i * 40, c.hit + 260 + i * 40); if (u <= 0 || a <= 0) continue; const q = [66, 44 + (i - 1) * 16], [px, py] = hop(q, [p.x, p.y + (i - 1) * 7], u, 12 * (1 - i)), b = Math.atan2(p.y - q[1], p.x - q[0]) + (i - 1) * 0.08; ribbon(x, [[lerp(q[0], px, 0.4), lerp(q[1], py, 0.4)], [lerp(q[0], px, 0.75), lerp(q[1], py, 0.75)], [px, py]], 9, COL.gold, a * 0.9); P(x, 'm2shiori', px, py, 36, { a, r: b, c: ['#ff5a7a', '#4aa8ff', '#6ad87a'][i] }); } impact(x, t, c, imp(c)); },
  }],
  // 大きな 本が 開いて、とび出す 絵本: 火の山 → 氷の国 → 雷の塔
  bd_mitsu: ['popup', 'purple', { bg: 'm2tosho', h: 460, len: 1400, r: 30, bits: 'paper' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c); P(x, 'm2hon', 128, 74, 150 * pop(t, 0, 240), { a: f }); B(x, c, 'm2ryu', 26, 62, 58 * pop(t, 60), { t, a: f }); const gap = c.pops > 2 ? 200 : 130; for (let k = 0; k < 3; k++) { const h = c.hit - 190 + k * gap, u = back(seg(t, h, h + 170)); if (u <= 0.02) continue; const px = 78 + k * 50, y = 84; glow(x, px, y - 24, 26, ['#ff6a2a', '#7ae0ff', '#ffe06a'][k], f * 0.7);
        if (k === 0) { shape(x, `M${px - 21} ${y}L${px - 5} ${y - 40 * u}L${px + 5} ${y - 40 * u}L${px + 21} ${y}Z`, '#7a3a2a', { hi: '#c87a5a', lo: '#3a1410' }); fire(x, px, y - 38 * u, 16, 26 * u, t, f, { seed: 1 }); line(x, `M${px - 2} ${y - 38 * u}L${px - 7} ${y - 22 * u}L${px - 3} ${y - 8 * u}`, '#ff8a2a', 2.4, f); } else if (k === 1) { for (const [d, q] of [[-13, 0.7], [0, 1], [12, 0.8]]) shape(x, `M${px + d - 9} ${y}L${px + d} ${y - 46 * u * q}L${px + d + 9} ${y}Z`, '#a8ecff', { hi: '#ffffff', lo: '#3a8ae0' }); P(x, 'snow', px, y - 52 * u, 15, { r: t / 300, a: f }); } else { shape(x, `R${px - 8} ${y - 42 * u} 16 ${42 * u} 1`, '#5a4a8a', { hi: '#b0a0e0', lo: '#2a1a4a' }); shape(x, `M${px - 12} ${y - 41 * u}L${px} ${y - 56 * u}L${px + 12} ${y - 41 * u}Z`, '#8a3a5a', {}); boltAt(x, px + 12, 8, px, y - 54 * u, 2, COL.gold, f * u, Math.floor(t / 70)); fill(x, `R${px - 2.4} ${y - 32 * u} 4.8 7 1`, '#ffe06a', f); } }
      for (let i = 0; i < 8; i++) { const v = (t / 800 + i / 8) % 1; P(x, 'm2page', 128 + sin(i * 2.4 + v * 3) * (30 + v * 90), 70 - v * 70, 13, { a: sin(v * PI) * f * 0.8, r: v * 5 + i }); }
    },
    f(x, t, c) {
      const gap = c.pops > 2 ? 200 : 130; c.T.forEach((p, i) => { for (let k = 0; k < 3; k++) { const s = t - c.hit - k * gap - i * 24, q = seg(s, 0, 70) * (1 - seg(s, 150, 330)); if (q <= 0) continue; if (k === 0) fire(x, p.x, p.y + 24, 48, 54 * q, t, q, { seed: i }); else if (k === 1) { for (let m = -2; m < 3; m++) { const h = (44 - Math.abs(m) * 9) * easeOut(seg(s, 0, 110)); x.save(); x.globalAlpha = q; shape(x, `M${p.x + m * 9 - 5} ${p.y + 24}L${p.x + m * 11} ${p.y + 24 - h}L${p.x + m * 9 + 5} ${p.y + 24}Z`, '#a8ecff', { hi: '#ffffff', lo: '#3a8ae0', lw: 0.6 }); x.restore(); } } else boltAt(x, p.x + 14, -8, p.x, p.y + 16, 3.4, COL.gold, q, Math.floor(s / 60) + i * 5); } }); impact(x, t, c, imp(c));
    },
  }],
  // 世界が 紙に なり、左右の 表紙が ゆっくり とじて パタン。「おしまい」
  bd_oshimai: ['theend', 'orange', { bg: 'm2kami', ba: 0.96, h: 640, len: 1400, r: 28, bits: 'paper', o: ['comment'], oc: '#fff2dc' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c); B(x, c, 'm2ryu', 128, 62, 96 * pop(t, 60, 260), { t, a: f * 0.95 }); circle(x, 128, 118, 116 * easeOut(seg(t, 60, 460)), '#a8501a', f * 0.4, t / 1500, 'alch', 0.22); for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + t / 700, u = easeIn(seg(t, 260, c.hit)), d = lerp(118, 30, u); P(x, 'm2page', 128 + cos(b) * d, 66 + sin(b) * d * 0.52, 19, { a: f * 0.9, r: b + t / 260 }); }
    },
    f(x, t, c) {
      const u = easeIn(seg(t, 330, c.hit)), k = u, f = fin(t, c, 420); for (const s of [-1, 1]) { const e = 128 + s * lerp(150, 34, k), o = 128 + s * lerp(260, 172, k), y0 = lerp(-6, 8, k), y1 = lerp(150, 138, k); if (k < 0.02) continue; x.save(); x.globalAlpha = Math.min(1, k * 5) * f; shape(x, `M${e} ${y0 + 6}L${o} ${y0}L${o} ${y1}L${e} ${y1 - 6}Z`, '#b8505a', { hi: '#e8a090', lo: '#7a2434', lw: 1.2, line: '#2a0610' }); line(x, `M${lerp(e, o, 0.1)} ${y0 + 12}L${lerp(e, o, 0.9)} ${y0 + 8}L${lerp(e, o, 0.9)} ${y1 - 8}L${lerp(e, o, 0.1)} ${y1 - 12}Z`, '#ffd23a', 1.8); shape(x, starD(lerp(e, o, 0.5), 72, 15, 5, 0.46), '#ffd23a', { hi: '#fffbd0', lo: '#b8700a', lw: 0.8 }); x.restore(); for (let i = 0; i < 5; i++) line(x, `M${e - s * (2 + i * 2)} ${y0 + 9}L${e - s * (2 + i * 2)} ${y1 - 9}`, i % 2 ? '#e0c898' : '#fff8e4', 1.8, f * Math.min(1, k * 4)); }
      impact(x, t, c, imp(c)); const s = t - c.hit; if (s > 0) { const q = seg(s, 0, 420); if (q < 1) for (let i = 0; i < 16; i++) { const b = i / 16 * TAU; mist(x, 128 + cos(b) * (20 + q * 70), 76 + sin(b) * (20 + q * 40), 8 + q * 10, '#c09468', (1 - q) * 0.6, i); } P(x, 'm2oshimai', 128, 50, 74 * back(seg(s, 90, 320)), { a: f, r: -0.05 }); } mark(x, t, c);
    },
  }],
};

// 技 → [しゅぞくID, 主役の 体の 部分・持ち物]（docs/plan-r139-new-monsters.md の 7 と 同じ）
export const M2_STAR = {
  bd_poyopoyo: ['pururin_parade', '山から飛び出す小さなぷるりん3びき'], bd_yamakuzure: ['pururin_parade', '全身（ぷるりんの山がたおれる）'], bd_daikoushin: ['pururin_parade', '旗とラッパ、色とりどりのぷるりんの列'],
  bd_kitsunebi: ['kogane_gitsune', '尾の先の火'], bd_kokonotsu: ['kogane_gitsune', '九本の尾と九つの火'], bd_maboroshi: ['kogane_gitsune', '全身と赤い鳥居'],
  bd_tane: ['himawari_cannon', '花のまん中の砲口と種'], bd_nikkou: ['himawari_cannon', '花（お日様の方を向く）'], bd_taihou: ['himawari_cannon', '砲口に集まるお日様の玉'],
  bd_muchi: ['obake_danchou', '右手のむち'], bd_bikkuri: ['obake_danchou', '星もようのびっくり箱'], bd_circus: ['obake_danchou', '高い帽子から出る大きなテント'],
  bd_shirabe: ['gakudan_sei', '指揮棒と銀の笛'], bd_march: ['gakudan_sei', '太鼓とラッパの列'], bd_koukyou: ['gakudan_sei', '周りを回る楽器ぜんぶ'],
  bd_kiteki: ['yurei_ressha', '前の顔（青い火の目）とえんとつの蒸気'], bd_tokkyuu: ['yurei_ressha', '横から見た車体と客車'], bd_shuuten: ['yurei_ressha', '客車をつないだ車体と、前の顔'],
  bd_biscuit: ['okashi_shiro', 'ビスケットのかべ'], bd_oyatsu: ['okashi_shiro', '窓から出てくるおやつ'], bd_toride: ['okashi_shiro', '大きくなった城とクリームの屋根'],
  bd_shiori: ['hon_ryu', '首の赤いしおり'], bd_mitsu: ['hon_ryu', '開いた本（体のページ）'], bd_oshimai: ['hon_ryu', '赤い表紙（つばさ）'],
};
const HEAVY = { bd_taihou: 'blast', bd_yamakuzure: 'drop', bd_daikoushin: 'drop', bd_tokkyuu: 'drive', bd_shuuten: 'drive', bd_oshimai: 'drop', bd_poyopoyo: 'punch' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M2)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: row.mini ? 1080 : 1340, ...row }, lg: !row.mini, legend: !row.mini, M: withStar(M, M2_STAR[id][0]) });
export const m2Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m2Ids = () => [...DEF.keys()];
