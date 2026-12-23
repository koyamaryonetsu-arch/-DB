// 第139回 M1（3回目）: 幻の主（data/monsters-nushi.js）の 自分だけの 技の えんしゅつ（絵だけ。しくみは skfx-m1.js・skfx-m2.js・skfx-k1.js と おなじ）
// ・主ごとに 1つの 景色（銀河・月夜・島の 海・桜の 山・鏡の 間）。Lv120 の 技は 景色 ぜんたいが うごく
// ・敵が 使う 時（c.foe）も 出る: 的（c.T）は 味方の いる 下の はし、出どころ（from()）は 戦って いる 主の 体。主役の 絵は 出さない（本人が もう 画面に いる ので。B が かかない）
//   敵の 時だけの 技（mnu_〜。fxAs）は 同じ 絵を 使う
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない。明るさの 上がり下がりは 1つの 技で 1回ずつ
import {
  TAU, PI, sin, cos, seg, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, scatter, P, bg, tw, mist, allies, impact, over, COL,
} from './skfx-k1-kit.js';
import { fire, shape } from './axfx-o12-kit.js';
import { slashAt } from './skfx-k1-foe.js';
import './skfx-k2-moves.js';
import './skfx-m3-props.js';
import { B } from './skfx-m1-body.js';
import { withStar } from './skfx-m1.js';
import { NUSHI_ABILITIES } from '../../shared/data/monsters-nushi.js';

const fin = (t, c, d = 260) => 1 - seg(t, c.len - d, c.len - 20);
const end = (c) => c.hit + (c.pops - 1) * 200;
const imp = (c, o = {}) => ({ r: c.row.r, bits: c.row.bits, bc: c.row.bc, dust: c.row.dust, ...o });
const mark = (x, t, c) => { if (c.row.o) over(x, t, c, c.row.o, { at: end(c) + 60, c: c.row.oc, spin: c.row.ospin, up: 24 }); };
const heal = (x, t, c, o = {}) => allies(x, t, c, { icon: c.row.i, ic: c.row.ic, rise: c.row.rise, rc: c.row.rc, ...o });
const pop = (t, a, d = 200) => Math.max(0.001, back(seg(t, a, a + d)));
const from = (c, x, y) => (c.foe ? [c.F.x, c.F.y] : [x, y]); // 出どころ: 味方の 時は 主役の 絵の 所・敵の 時は その 魔物
const NEB = ['#ff6ac8', '#6a9aff', '#5ae8d8', '#b07aff', '#ffd86a'];
const petals = (x, t, n, a, o = {}) => { for (let i = 0; i < n; i++) { const v = (t / (o.ms || 1500) + hash(i * 3)) % 1, px = ((hash(i * 7) * 300 + v * (o.wind ?? 70)) % 290) - 16 + sin(v * 9 + i) * 8, py = lerp(-10, 150, v); P(x, 'm3hana', px, py, 6 + hash(i) * 6, { a: a * sin(v * PI) ** 0.5, r: v * 9 + i, sx: 0.35 + Math.abs(cos(t / 160 + i)) * 0.65 }); } };
// 月を かじる 口（上と 下の あご）。k 0 あく → 1 とじる
const jaws = (x, cx, cy, S, k, a) => { P(x, 'm3agoU', cx, cy - S * lerp(0.86, 0.2, k), S, { a }); P(x, 'm3agoD', cx, cy + S * lerp(0.86, 0.2, k), S, { a }); };
// 鏡を 1まいずつ ドンと ならべて、光が すべる
const mirrors = (x, t, c, cx, y, n, S, gap) => {
  const f = fin(t, c); for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2, o = 90 + Math.abs(k) * 80, u = seg(t, o, o + 170); if (u <= 0) continue; const px = cx + k * gap, py = lerp(y - 110, y, easeIn(u)), v = seg(t, o + 170, o + 420); P(x, 'm3kagamidai', px, py, S, { a: f, sy: u >= 1 && v < 0.5 ? 1 - sin(v * TAU) * 0.08 : 1 }); if (u >= 1 && v < 1) mist(x, px, y + S * 0.4, 8 + v * 9, '#d8d0ff', 1 - v, i); }
  const g = seg(t, c.hit, c.hit + 420); if (g > 0 && g < 1) { const px = cx + lerp(-1, 1, g) * gap * n * 0.6; line(x, `M${px + 12} ${y - S * 0.6}L${px - 12} ${y + S * 0.4}`, '#ffffff', 9, sin(g * PI) * 0.7); tw(x, px, y - S * 0.2, 20 * sin(g * PI), '#ffffff', sin(g * PI), t / 300); }
};

export const M3 = {
  // ───────────── 銀河ぷるりん ─────────────
  // 小さな 星が 体から ころん。はずんで ころがって コツン
  nu_ginga_1: ['starroll', 'gold', { bg: 'm3ginga', mini: true, h: 460, r: 26, bits: 'star' }, {
    u(x, t, c) { bg(x, t, c); B(x, c, 'm3ginga', 46, 62, 74 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) {
      const p = c.C, [ax, ay] = from(c, 58, 60), u = seg(t, 120, c.hit), v = seg(t, c.hit, c.hit + 420), n = 3; if (u > 0 && v < 1) { const at = (q) => [lerp(ax, p.x, q), lerp(ay, p.y, q) - Math.abs(sin(q * PI * n)) * 24 * (1 - q * 0.5)]; const tr = []; for (let k = 7; k >= 0; k--) tr.push(at(Math.max(0, u - k * 0.03))); if (u < 1) ribbon(x, tr, 11, COL.gold, 0.7, { prof: (q) => q }); const [px, py] = u < 1 ? at(u) : [p.x + v * 40, p.y - sin(v * PI) * 30 + v * 12]; glow(x, px, py, 20, '#ffe06a', (1 - v) * 0.7); P(x, 'm3hoshi', px, py, 27, { r: (u + v) * 12, a: 1 - v ** 3 }); for (let k = 1; k < n; k++) { const h = 120 + (c.hit - 120) * (k / n), q = seg(t, h, h + 240); if (q > 0 && q < 1) ring(x, lerp(ax, p.x, k / n), lerp(ay, p.y, k / n) + 10, 4 + q * 17, '#fff0a0', 1 - q, { sy: 0.34 }); } }
      impact(x, t, c, imp(c));
    },
  }],
  // 銀河が ゆりかごに なって、ゆらり ゆらり。つるした 星が ゆれる
  nu_ginga_2: ['cradle', 'purple', { bg: 'm3ginga', h: 560, len: 1360, i: 'heart', ic: '#ff9ad8', rise: 'star', rc: '#ffe9a0' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), sw = sin(t / 250) * 0.2, e = pop(t, 0, 300); for (let i = 0; i < 5; i++) { const px = 40 + i * 44 + sin(t / 250) * (6 + i % 2 * 4), py = 20 + (i % 2) * 16; line(x, `M${40 + i * 44} -8Q${40 + i * 44} ${py * 0.5} ${px} ${py - 8}`, '#c8b8ff', 1, f * 0.8); P(x, i % 2 ? 'm3wakusei' : 'm3hoshi', px, py, 19 * e, { a: f, c: i % 2 ? NEB[i] : '#ffe06a', r: sw }); }
      const [cx, cy] = from(c, 128, 66); glow(x, cx, cy, 74, '#8a6aff', f * 0.6); x.save(); x.translate(cx, cy + 12); x.rotate(sw); x.scale(1, 0.36); P(x, 'm3uzu', 0, 0, 176 * e, { a: f, r: -t / 900 }); x.restore(); B(x, c, 'm3ginga', cx + sin(t / 250) * 8, cy - 6, 70 * e, { t, a: f, r: sw * 0.8 });
    },
    f(x, t, c) { const f = fin(t, c); heal(x, t, c); c.A.forEach((p, i) => { const q = seg(t, c.hit - 160 + i * 60, c.hit + 140 + i * 60) * f; for (let k = 0; k < 7; k++) { const b = k / 7 * TAU + t / 380, z = sin(b); tw(x, p.x + cos(b) * 26, p.y + z * 8, 4 + z * 1.6, NEB[k % 5], q, t / 300 + k); } }); },
  }],
  // 色とりどりの 星雲が わいて、星の シャワーが ななめに 降る
  nu_ginga_3: ['nebula', 'pink', { bg: 'm3ginga', h: 540, len: 1360, r: 32, bits: 'star', bc: '#ffb0f0', o: ['downarrow'] }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), g = easeOut(seg(t, 40, 420)); for (let i = 0; i < 24; i++) { const b = hash(i * 3) * TAU, q = g * (30 + hash(i) * 74); mist(x, 128 + cos(b) * q * 1.25, 34 + sin(b) * q * 0.28 + sin(t / 260 + i) * 2, 15 + hash(i * 7) * 12, NEB[i % 5], f * 0.62 * g, i); } B(x, c, 'm3ginga', 128, 60, 66 * pop(t, 0), { t, a: f }); },
    f(x, t, c) {
      const f = fin(t, c), n = 46; for (let i = 0; i < n; i++) { const s = (t - 230 - hash(i * 3) * 700) / 330; if (s <= 0 || s >= 1) continue; const p = c.T[i % c.T.length], ex = p.x + (hash(i * 5) - 0.5) * 60, ey = p.y + 20, px = lerp(ex - 34, ex, s), py = lerp(26, ey, s); line(x, `M${px - 8} ${py - 20}L${px} ${py}`, NEB[i % 5], 2.6, f * (1 - s * 0.3)); line(x, `M${px - 4} ${py - 10}L${px} ${py}`, '#ffffff', 1.1, f); if (i % 4 === 0) P(x, 'm3hoshi', px, py, 12, { a: f, c: NEB[i % 5], r: s * 9 }); if (s > 0.86) ring(x, ex, ey, (s - 0.86) * 90, NEB[i % 5], (1 - s) * 6, { sy: 0.34 }); }
      impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],
  // 本物の 銀河が 空いっぱいに。ぐるんと 大回転 → まん中へ すいこんで、はじける
  nu_ginga_4: ['galaxy', 'purple', { bg: 'm3ginga', ba: 0.95, h: 640, len: 1400, r: 32, bits: 'star', bc: '#c8b0ff' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), g = easeInOut(seg(t, 60, 560)), sp = t / 900 + easeIn(seg(t, 200, c.hit)) * 4.2 + seg(t, c.hit, c.len) * 1.4, S = lerp(70, 330, g) * (1 + seg(t, c.hit, c.len) * 0.3), [cx, cy] = from(c, 128, 60), px = lerp(cx, 128, g), py = lerp(cy, 64, g); glow(x, px, py, S * 0.3, '#6a3ae0', f * 0.5); x.save(); x.translate(px, py); x.rotate(-0.2); x.scale(1, 0.52); P(x, 'm3uzu', 0, 0, S * 1.12, { a: f * 0.36, r: -sp * 0.8 }); P(x, 'm3uzu', 0, 0, S, { a: f * 0.72, r: -sp }); x.restore();
      for (let i = 0; i < 30; i++) { const b = hash(i * 3) * TAU - sp * (1.1 - hash(i) * 0.4), d = (30 + hash(i * 7) * 120) * g; tw(x, px + cos(b) * d, py + sin(b) * d * 0.5, 3 + hash(i) * 4, NEB[i % 5], f * 0.9, t / 200 + i); } B(x, c, 'm3ginga', px, py - 2, lerp(76, 58, g) * pop(t, 0), { t, a: f, r: -sp * 0.06 });
    },
    f(x, t, c) {
      const f = fin(t, c), sp = t / 120; for (let i = 0; i < 5; i++) { const v = seg(t, 260 + i * 56, c.hit + 20); if (v <= 0 || v >= 1) continue; const b0 = i / 5 * TAU + sp * 0.5, tr = []; for (let k = 9; k >= 0; k--) { const b = b0 - k * 0.16, d = lerp(150, 16, easeIn(v)) + k * 3; tr.push([c.C.x + cos(b) * d, c.C.y + sin(b) * d * 0.42]); } ribbon(x, tr, 13, [NEB[i], '#e8c8ff', null], f * 0.36, { prof: (q) => q }); } [['m3wakusei', '#ff9a7a', 0], ['m3wakusei', '#7ac8ff', 2.1], ['m3hoshi', '#ffe06a', 4.2]].forEach(([k, col, q]) => { const b = q + t / 190, v = seg(t, 200, 420); P(x, k, c.C.x + cos(b) * 88 * v, c.C.y + sin(b) * 22 * v, 24 + sin(b) * 5, { a: f * v, c: col, r: b }); });
      impact(x, t, c, imp(c)); const s = seg(t, c.hit, c.hit + 560); if (s > 0 && s < 1) for (let k = 0; k < 3; k++) ring(x, c.C.x, c.C.y + 8, 14 + easeOut(clamp01(s * 1.2 - k * 0.12)) * 130, NEB[k], (1 - s) * 0.95, { sy: 0.36 });
    },
  }],

  // ───────────── 月食いの大狼 ─────────────
  // 地面の 影が するすると 走って、すれちがいざまに ザッ
  nu_okami_1: ['shadowrun', 'black', { bg: 'm3tsuki', mini: true, h: 420, r: 26, bits: 'shard', bc: '#c8d0ff' }, {
    u(x, t, c) { bg(x, t, c); B(x, c, 'm3hoe', 40, 66, 66 * pop(t, 0), { t, a: fin(t, c) * (1 - seg(t, 150, 230)) }); },
    f(x, t, c) {
      const p = c.C, [ax, ay] = from(c, 44, 84), u = easeIn(seg(t, 150, c.hit)), v = seg(t, c.hit, c.hit + 260), a = 1 - v; if (t > 150 && a > 0) { const at = (q) => [lerp(ax, p.x + 6, q), lerp(ay, p.y + 14, q) + sin(q * 8) * 3], tr = []; for (let k = 9; k >= 0; k--) tr.push(at(Math.max(0, u - k * 0.05))); ribbon(x, tr, 30, ['#0a0a2a', '#1a1a44', null], a * 0.85, { prof: (q) => q }); const [px, py] = v > 0 ? [p.x + 6 + v * 60, p.y + 14] : at(u); fill(x, `E${px} ${py} 19 7`, '#080820', a * 0.9); for (const s of [-1, 1]) fill(x, `E${px + 6 + s * 3.6} ${py - 2} 2.4 1.3`, '#ffe06a', a); }
      slashAt(x, p.x, p.y, 92, -0.5, t - c.hit + 20, ['#4a5aa8', '#c8d8ff', '#ffffff']); slashAt(x, p.x + 4, p.y + 5, 70, -0.32, t - c.hit - 40, ['#4a5aa8', '#ffe9a0', '#ffffff']); impact(x, t, c, imp(c));
    },
  }],
  // 三日月が 3つ、つぎつぎに キバに なって かみつく
  nu_okami_2: ['crescents', 'gold', { bg: 'm3tsuki', h: 460, len: 1240, r: 30, bits: 'shard', bc: '#ffe9a0' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); B(x, c, 'm3ookami', 128, 56, 82 * pop(t, 0), { t, a: f }); if (!c.foe) for (let i = 0; i < 3; i++) { const a = f * seg(t, 60 + i * 60, 180 + i * 60) * (1 - seg(t, c.hit - 160 + i * 200, c.hit - 60 + i * 200)); P(x, 'crescent', 64 + i * 64, 28 + (i % 2 ? -8 : 0), 30, { a, r: -0.4 + i * 0.4 }); } },
    f(x, t, c) {
      const p = c.C, n = Math.max(3, c.pops), gap = c.pops > 1 ? 200 : 110; for (let k = 0; k < n; k++) { const h = c.hit + k * gap, u = easeIn(seg(t, h - 170, h)), a = 1 - seg(t, h + 60, h + 230), R = [-0.6, 0.7, -1.5][k % 3]; if (u <= 0 || a <= 0) continue; for (const s of [-1, 1]) { x.save(); x.translate(p.x, p.y); x.rotate(R); x.translate(s * lerp(66, 15, u), 0); x.scale(s, 1); glow(x, 0, 0, 24, '#ffe06a', a * 0.7); fill(x, 'M4 -34Q-20 -14 -18 4Q-16 22 4 36Q-6 16 -5 2Q-5 -14 4 -34Z', '#fff2b0', a); fill(x, 'M2 -28Q-14 -10 -13 4Q-12 18 2 30Q-8 14 -7 2Q-7 -12 2 -28Z', '#ffffff', a); x.restore(); } }
      impact(x, t, c, imp(c));
    },
  }],
  // 岩の 上で ワオオーン。声の 輪が 月まで とどいて、月の 光が 体に 降りる
  nu_okami_3: ['moonhowl', 'gold', { bg: 'm3tsuki', h: 560, len: 1320, i: 'crescent', rise: 'bigstar', rc: '#ffe9a0' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 74, 62), k = seg(t, 180, 520); rays(x, 128, 44, 120, '#fff0b0', f * 0.4 * k, { r: t / 2600, n: 18 }); if (!c.foe) shape(x, 'M20 140L34 96L58 84L92 86L118 104L128 140Z', '#2a3768', { hi: '#6a80c0', lo: '#0e1638' }); B(x, c, 'm3hoe', cx, cy, 74 * pop(t, 0), { t, a: f, r: -0.12 * easeOut(k) }); for (let i = 0; i < 5; i++) { const u = seg(t, 200 + i * 130, 760 + i * 130); if (u <= 0 || u >= 1) continue; x.save(); x.translate(lerp(cx + 14, 128, u), lerp(cy - 26, 44, u)); x.rotate(-0.7); ring(x, 0, 0, 7 + u * 27, '#ffffff', sin(u * PI) * 0.9 * f, { sy: 0.5 }); x.restore(); }
    },
    f(x, t, c) { const f = fin(t, c); c.A.forEach((p, i) => { const q = seg(t, c.hit - 180, c.hit + 160) * f; for (let k = -1; k < 2; k++) line(x, `M${lerp(128, p.x, 0.2) + k * 7} 58L${p.x + k * 13} ${p.y + 12}`, '#fff2b0', 6 - Math.abs(k) * 2, q * 0.24); fire(x, p.x, p.y + 17, 40, 42 * q, t, q * 0.8, { seed: i, cols: ['#2a3a9a', '#7a9aff', '#fff0b0', '#ffffff'] }); }); heal(x, t, c); },
  }],
  // 月を ぱくり → 真っ暗。2つの 目だけが 光り、大きな キバが とじる
  nu_okami_4: ['mooneater', 'dark', { bg: 'm3tsuki', ba: 0.95, h: 650, len: 1400, r: 48, bits: 'shard', bc: '#ffe9a0' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c, 360), b = easeIn(seg(t, 60, 250)), dark = seg(t, 230, 330) * f; P(x, t < 250 ? 'm3tsuki' : 'm3kajiri', 128, 44, 76, { a: f * (1 - seg(t, 250, 330)) }); if (t < 340) jaws(x, 128, 44, 96, b, seg(t, 40, 120) * (1 - seg(t, 270, 340))); fill(x, 'R-10 -10 276 170 0', '#03030e', dark * 0.86);
      B(x, c, 'm3ookami', 128, 60, 104 * easeOut(seg(t, 360, 600)), { t, a: dark * 0.5 }); const [ex, ey] = from(c, 128, 54), q = seg(t, 330, 400) * f * (1 - seg(t, c.hit + 60, c.hit + 200)); for (const s of [-1, 1]) { glow(x, ex + s * 15, ey, 17, '#ffd23a', q); fill(x, `M${ex + s * 6} ${ey + 2}Q${ex + s * 16} ${ey - 9} ${ex + s * 25} ${ey - 5}Q${ex + s * 17} ${ey + 6} ${ex + s * 6} ${ey + 2}Z`, '#ffe06a', q); fill(x, `E${ex + s * 15.6} ${ey - 1} 1.5 3.2`, '#1a0a1a', q); }
    },
    f(x, t, c) {
      const p = c.C, k = easeIn(seg(t, 430, c.hit)), a = seg(t, 430, 500) * (1 - seg(t, c.hit + 150, c.hit + 360)), S = c.foe ? 128 : 104; if (a > 0) { glow(x, p.x, p.y, S * 0.7, '#5a3ac8', a * 0.5); jaws(x, p.x, p.y, S, k, a); } const s = t - c.hit; if (s > 0) for (const q of [-0.9, 0.9]) slashAt(x, p.x, p.y, 128, q, s, ['#7a5a1a', '#ffe06a', '#ffffff']); impact(x, t, c, imp(c)); scatter(t, c.hit, 640, 13, p.x, p.y, { v: 210, up: 130, g: 340, seed: 6 }, (px, py, v, i, r) => P(x, 'm3kajiri', px, py, 11 + hash(i) * 9, { a: 1 - v ** 2, r }));
    },
  }],

  // ───────────── 島ガメ ─────────────
  // 前足で ぐいーっ。波が ざぶん ざぶん
  nu_kame_1: ['push', 'blue', { bg: 'm3shima', mini: true, h: 500, r: 22, bits: 'sweat' }, {
    u(x, t, c) { bg(x, t, c); B(x, c, 'm3kame', 46 + easeOut(seg(t, 80, 240)) * 7, 64, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), [ax, ay] = from(c, 60, 84); for (let k = 0; k < 3; k++) { const u = seg(t, 150 + k * 100, c.hit + 260 + k * 100); if (u <= 0 || u >= 1) continue; if (c.foe) { const S = 40 + easeIn(u) * 110; for (let i = -2; i < 3; i++) P(x, 'm3nami', ax + i * S * 0.5, lerp(ay, 128, easeIn(u)), S * 0.6, { a: sin(u * PI) ** 0.5 * f, sx: i < 0 ? -1 : 1 }); } else P(x, 'm3nami', lerp(ax, 262, u), ay + 6 + k * 9 - sin(u * PI) * 9, 34 + sin(u * PI) * 26, { a: Math.min(1, u * 6, (1 - u) * 5) * f }); } impact(x, t, c, imp(c)); },
  }],
  // こうらの 森の 木陰。はっぱの 間から 光。みんなで ひとやすみ
  nu_kame_2: ['shade', 'green', { bg: 'm3shima', h: 560, len: 1360, i: 'leaf', ic: '#8af07a', rise: 'heart', rc: '#ffb0c8' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 68); B(x, c, 'm3kame', cx, cy + sin(t / 260) * 2, 104 * pop(t, 0), { t, a: f }); for (let i = 0; i < 5; i++) { const v = (t / 1700 + i / 5) % 1; P(x, 'feather', lerp(-10, 270, v), 20 + (i % 3) * 13 + sin(t / 170 + i) * 4, 13, { a: f * 0.8 * sin(v * PI), c: '#ffffff' }); } },
    f(x, t, c) {
      const f = fin(t, c); [[8, 96], [70, 76], [186, 76], [248, 96]].forEach(([px, S], i) => { const e = pop(t, 120 + i * 60, 320); P(x, 'm3kage', px, 146 - S * 0.5 * e, S * e, { a: f * 0.96, r: sin(t / 380 + i) * 0.03 }); }); for (let i = 0; i < 7; i++) { const a = f * seg(t, 300, 520) * (0.16 + sin(t / 300 + i) * 0.06), px = 30 + i * 32; fill(x, `M${px} 60L${px + 9} 60L${px - 4} 146L${px - 24} 146Z`, '#fff6a8', a); }
      for (let i = 0; i < 14; i++) { const v = (t / 1300 + hash(i)) % 1; P(x, 'leaf', hash(i * 3) * 256 + sin(v * 7 + i) * 12, lerp(50, 146, v), 10, { a: f * sin(v * PI), r: v * 7 + i, c: i % 3 ? '#8ae06a' : '#d8f07a' }); } heal(x, t, c);
    },
  }],
  // カメが 島ごと とび上がって 見えなく なる → 大きな 影 → ド、シーン。水ばしらが 立つ
  nu_kame_3: ['islandslam', 'blue', { bg: 'm3shima', h: 640, len: 1400, r: 40, bits: 'rock', bc: '#c8a878', dust: '#e8ffff', o: ['downarrow'], oc: '#8ad8ff' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 84), up = easeOut(seg(t, 130, 330)), s = t - c.hit, sq = seg(t, 0, 90) * (1 - seg(t, 90, 150)) * 0.25; if (t < 340) B(x, c, 'm3kame', cx, lerp(cy, -70, up) + sq * 14, 96, { t, a: f, sy: 1 - sq, sx: 1 + sq * 0.6 }); if (t > 130 && t < 420) for (let i = 0; i < 9; i++) { const u = seg(t, 140, 420), b = PI + (i + 0.5) / 9 * PI; P(x, 'sweat', cx + cos(b) * u * 60, cy + 20 + sin(b) * u * 34 + u * u * 34, 11, { a: 1 - u }); }
      if (s > 0) for (let i = 0; i < 9; i++) { const u = seg(s, Math.abs(i - 4) * 34, 520 + Math.abs(i - 4) * 34); if (u <= 0 || u >= 1) continue; const px = c.C.x + (i - 4) * 31, h = sin(u * PI) * (78 - Math.abs(i - 4) * 9); fill(x, `M${px - 11} 112Q${px - 7} ${112 - h * 0.6} ${px} ${108 - h}Q${px + 7} ${112 - h * 0.6} ${px + 11} 112Z`, i % 2 ? '#8ae4ff' : '#c8f8ff', f * 0.85); fill(x, `E${px} ${108 - h} 6 4`, '#ffffff', f * 0.85); }
    },
    f(x, t, c) {
      const p = c.C, sh = seg(t, 320, c.hit), dn = easeIn(seg(t, 520, c.hit)), s = t - c.hit; if (t > 320 && s < 0) fill(x, `E${p.x} ${p.y + 24} ${20 + sh * 74} ${5 + sh * 17}`, '#04263e', 0.24 + sh * 0.38); if (t > 520 && s < 420) { const sq = s > 0 ? (1 - seg(s, 0, 180)) * 0.2 : 0, a = 1 - seg(s, 240, 420); if (c.foe) P(x, 'm3shima', p.x, lerp(-90, p.y - 26, dn) + sq * 26, 128, { a, sy: 1 - sq, sx: 1 + sq * 0.5 }); else B(x, c, 'm3kame', p.x, lerp(-80, p.y - 12, dn) + sq * 26, 128, { t, a, sy: 1 - sq, sx: 1 + sq * 0.5 }); }
      if (s > 0) { const q = seg(s, 0, 460); for (let k = 0; k < 3; k++) ring(x, p.x, p.y + 24, 20 + easeOut(clamp01(q * 1.2 - k * 0.14)) * 130, k % 2 ? '#ffffff' : '#6ad8ff', (1 - q) * 0.95, { sy: 0.3 }); } impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],
  // 海が もり上がって、滝の ある 島が まるごと あらわれ、みんなを のせる
  nu_kame_4: ['island', 'green', { bg: 'm3shima', ba: 0.95, h: 620, len: 1400, i: 'shield', ic: '#8af0a0', rise: 'leaf', rc: '#a8f07a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 50), g = easeOut(seg(t, 160, 640)), q = sin(t / 26) * (1 - g) * 2 * seg(t, 100, 200); P(x, 'm3shima', cx + q, lerp(170, c.foe ? cy + 6 : 62, g), c.foe ? 150 : 172, { a: f }); B(x, c, 'm3kame', 128, 84 + (1 - g) * 40, 60 * pop(t, 0), { t, a: f * (1 - seg(t, 160, 360)) }); for (let i = 0; i < 6; i++) { const v = (t / 1500 + i / 6) % 1; P(x, 'feather', lerp(270, -14, v), 16 + (i % 3) * 12 + sin(t / 150 + i) * 4, 12, { a: f * sin(v * PI) * g }); } for (let i = 0; i < 16; i++) { const u = seg(t, 160 + i * 18, 660 + i * 18); if (u <= 0 || u >= 1) continue; mist(x, cx - 90 + i * 12, 104 - sin(u * PI) * 22, 12, '#f0ffff', (1 - u) * f * 0.8, i); } },
    f(x, t, c) {
      const f = fin(t, c), g = easeOut(seg(t, 330, 680)); if (!c.foe && g > 0) { const y = lerp(160, 118, g); shape(x, `M-10 160L-10 ${y + 9}Q24 ${y - 3} 64 ${y + 2}Q128 ${y - 10} 192 ${y + 2}Q232 ${y - 3} 268 ${y + 9}L268 160Z`, '#6ac060', { hi: '#d8ffa0', lo: '#2a7a4a', lw: 1 }); for (let i = 0; i < 26; i++) { const px = i * 10.4 - 2; line(x, `M${px} ${y + 10}Q${px + 1} ${y + 4} ${px + 3} ${y + 1}`, i % 2 ? '#b8f08a' : '#3a9a50', 1.5, f); } for (const [px, S] of [[10, 36], [36, 26], [222, 28], [248, 38]]) P(x, 'm3kage', px, y - S * 0.28, S * g, { a: f }); }
      heal(x, t, c); const q = seg(t, c.hit, c.hit + 420); if (q > 0) for (let i = 0; i < 2; i++) line(x, `M-8 ${112 - i * 5}Q128 ${lerp(120, 40, easeOut(q)) - i * 6} 264 ${112 - i * 5}`, i ? '#ffffff' : '#8af0b0', i ? 1.6 : 4, f * (0.75 - i * 0.2));
    },
  }],

  // ───────────── 千年桜の主 ─────────────
  // 花びらの ばんそうこうが ひらひら 落ちて、ぺたり
  nu_sakura_1: ['bandage', 'pink', { bg: 'm3sakura', mini: true, h: 560, i: 'heart', ic: '#ff8ab8' }, {
    u(x, t, c) { bg(x, t, c); petals(x, t, 12, fin(t, c)); B(x, c, 'm3sakura', 128, 58, 82 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), [ax, ay] = from(c, 128, 40); c.A.forEach((p, i) => { const u = seg(t, 120 + i * 40, c.hit + i * 40), s = t - c.hit - i * 40; if (u <= 0) return; const px = lerp(ax, p.x, u) + sin(u * 11) * 20 * (1 - u), py = lerp(ay, p.y - 4, easeInOut(u)), k = s > 0 ? 1 + sin(clamp01(s / 160) * PI) * 0.3 : 1; glow(x, px, py, 18, '#ffc0dc', f * 0.7); P(x, 'm3bansou', px, py, 26 * k, { a: f, r: u < 1 ? sin(u * 11) * 0.7 : -0.12, sx: u < 1 ? 0.5 + Math.abs(cos(u * 9)) * 0.5 : 1 }); }); heal(x, t, c); },
  }],
  // 枝を ひとふり → 花びらの たつまきが よこぎる
  nu_sakura_2: ['petalstorm', 'pink', { bg: 'm3sakura', h: 560, len: 1340, r: 28, bits: 'm3hana', o: ['zzz'], oc: '#8ac8ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); B(x, c, 'm3sakura', 128, 56, 94 * pop(t, 0), { t, a: f, r: sin(seg(t, 80, 380) * TAU) * 0.13 }); petals(x, t, 26, f, { wind: 260, ms: 760 }); },
    f(x, t, c) {
      const f = fin(t, c), [ax, ay] = from(c, 30, 110), w = easeOut(seg(t, 160, c.hit)), u = seg(t, 160, 1060), cx = c.foe ? lerp(ax, 128, w) : lerp(-10, 262, u), base = c.foe ? lerp(ay + 20, 146, w) : 128, gy = c.foe ? 13 : 15, gr = c.foe ? 9.5 : 6.4, a = Math.min(1, u * 8, (1 - u) * 5) * f; if (a > 0) { for (let L = 0; L < 7; L++) { const y = base - L * gy, r = 9 + L * gr, b0 = t / 90 + L * 0.9, tr = []; for (let k = 12; k >= 0; k--) { const b = b0 - k * 0.36; tr.push([cx + sin(L * 0.8 + t / 150) * 5 + cos(b) * r, y + sin(b) * r * 0.26]); } ribbon(x, tr, 8, ['#ff7ab8', '#ffd0e6', '#ffffff'], a * 0.7, { prof: (q) => q }); } for (let i = 0; i < 46; i++) { const v = (t / 620 + hash(i)) % 1, L = v * 7, r = 9 + L * gr + hash(i * 3) * 6, b = t / 90 + i * 2.4; P(x, 'm3hana', cx + cos(b) * r, base - L * gy + sin(b) * r * 0.26, 8 + hash(i * 5) * 5, { a: a * (sin(b) > -0.3 ? 1 : 0.5), r: b, sx: 0.4 + Math.abs(sin(b)) * 0.6 }); } } impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],
  // 朝の 光が さしこんで、つぼみが ひらく。「春じゃよ、起きなさい」
  nu_sakura_3: ['wakeup', 'gold', { bg: 'm3sakura', h: 640, len: 1400, i: 'sun', rise: 'm3hana' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = seg(t, 160, 620), y = lerp(70, 24, easeOut(k)); B(x, c, 'm3sakura', 60, 58, 84 * pop(t, 0), { t, a: f, r: easeInOut(seg(t, 200, 520)) * 0.12 }); P(x, 'sun', 206, y, 46, { a: f * seg(t, 60, 260) }); glow(x, 206, y, 52, '#ffe9a0', f * 0.8 * k); petals(x, t, 10, f); },
    f(x, t, c) {
      const f = fin(t, c); c.A.forEach((p, i) => { const k = seg(t, 260 + i * 40, 560 + i * 40), o = easeOut(seg(t, c.hit - 60 + i * 40, c.hit + 300 + i * 40)), bell = t > 300 && t < c.hit ? sin(t / 22) * 0.24 : 0; fill(x, `M204 26L214 32L${p.x + 26} ${p.y + 20}L${p.x - 26} ${p.y + 20}Z`, '#fff6b8', f * 0.42 * k); if (o < 1) P(x, 'm3tsubomi', p.x, p.y - 6, 44 * k * (1 + o * 0.2), { a: f * (1 - o), r: bell }); for (let q = 0; q < 6; q++) { const b = PI + (q + 0.5) / 6 * PI; P(x, 'm3hana', p.x + cos(b) * o * 24, p.y + 8 + sin(b) * o * 15, 27 * o, { a: f * o, r: b + PI / 2 }); } for (let q = 0; q < 2; q++) { const v = seg(t, c.hit + q * 130, c.hit + 520 + q * 130); if (v > 0 && v < 1) ring(x, p.x, p.y + 8, 10 + easeOut(v) * 56, q ? '#ffffff' : '#ffc0dc', 1 - v, { sy: 0.4 }); } }); heal(x, t, c);
    },
  }],
  // 冬の 大木 → まん中から 花が さいて いって、満開。光る 花びらの 輪が みんなを つつむ
  nu_sakura_4: ['fullbloom', 'pink', { bg: 'm3sakura', ba: 0.95, h: 640, len: 1400, i: 'heart', ic: '#ff8ab8', rise: 'm3hana' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 64), g = pop(t, 0, 280), S = c.foe ? 150 : 170, w = seg(t, 0, 120) * (1 - seg(t, 360, 620)); fill(x, 'R-10 -10 276 170 0', '#6a7ab8', w * 0.42 * f); P(x, 'm3ki', cx, lerp(150, cy, easeOut(seg(t, 0, 260))), S * g, { a: f }); B(x, c, 'm3sakura', 128, 78, 62 * g, { t, a: f * (1 - seg(t, 260, 400)) }); glow(x, cx, cy - S * 0.2, S * 0.6, '#ffc8e4', f * seg(t, 420, 700) * 0.75);
      const n = 44; for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) { const b = i * 2.4, d = Math.sqrt((i + 0.5) / n), px = cx + cos(b) * d * S * 0.5, py = cy - S * 0.18 + sin(b) * d * S * 0.27; if (!q) { const e = pop(t, 380 + d * 260 + hash(i) * 40, 200); if (e > 0.02) mist(x, px, py, S * 0.085 * e, i % 3 ? '#ffb4d6' : '#ff94c4', f * 0.95, i); } else if (i % 2) { const e = pop(t, 420 + d * 260, 220); if (e > 0.02) P(x, 'm3hana', px, py + 2, 14 * e, { a: f, r: i }); } }
    },
    f(x, t, c) {
      const f = fin(t, c), g = seg(t, 520, 760); petals(x, t, 44, f * g, { ms: 1200, wind: 110 }); heal(x, t, c); c.A.forEach((p, i) => { const q = seg(t, c.hit - 100 + i * 60, c.hit + 200 + i * 60) * f; for (let k = 0; k < 8; k++) { const b = k / 8 * TAU + t / 300, z = sin(b); P(x, 'm3hana', p.x + cos(b) * 28, p.y + 2 + z * 10, 11 + z * 3, { a: q * (z > -0.2 ? 1 : 0.6), r: b + 1.5 }); } });
    },
  }],

  // ───────────── 鏡の魔王 ─────────────
  // よろいの かけらが 3まい、ひかりながら とんで、ささる
  nu_kagami_1: ['shardshot', 'cyan', { bg: 'm3kagami', mini: true, h: 400, r: 24, bits: 'shard' }, {
    u(x, t, c) { bg(x, t, c); B(x, c, 'm3kagami', 46, 62, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, [ax, ay] = from(c, 58, 52); for (let i = 0; i < 3; i++) { const u = easeIn(seg(t, 130 + i * 40, c.hit + i * 40)), a = 1 - seg(t, c.hit + 130 + i * 40, c.hit + 380); if (u <= 0 || a <= 0) continue; const tx = p.x + (i - 1) * 13, ty = p.y + (i % 2 ? -9 : 5), sx = ax + (i - 1) * 9, sy = ay - 18 + i * 12, px = lerp(sx, tx, u), py = lerp(sy, ty, u), b = Math.atan2(ty - sy, tx - sx); ribbon(x, [[lerp(sx, px, 0.5), lerp(sy, py, 0.5)], [lerp(sx, px, 0.8), lerp(sy, py, 0.8)], [px, py]], 8, COL.cyan, u < 1 ? 0.8 : 0); P(x, 'm3kakera', px, py, 28, { a, r: u < 1 ? t / 45 + i : b + PI / 2 }); } impact(x, t, c, imp(c)); },
  }],
  // 大きな 鏡が 1まいずつ ドン、ドン。光が 左から 右へ すべって キラン
  nu_kagami_2: ['mirrorwall', 'cyan', { bg: 'm3kagami', h: 560, len: 1280, i: 'shield', ic: '#a8e8ff' }, {
    u(x, t, c) { bg(x, t, c); B(x, c, 'm3kagami', 128, 56, 88 * pop(t, 0), { t, a: fin(t, c) }); if (c.foe) mirrors(x, t, c, c.F.x, c.F.y + 4, 5, 70, 36); },
    f(x, t, c) { if (!c.foe) mirrors(x, t, c, 128, 104, 7, 60, 36); heal(x, t, c); },
  }],
  // 鏡が つぎつぎに うかんで、ちがう 顔が 口ぐちに しゃべる
  nu_kagami_3: ['thousandfaces', 'purple', { bg: 'm3kagami', h: 600, len: 1380, r: 24, o: ['spiral', 'crack', 'downarrow'], oc: '#ffb0f0' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c); B(x, c, 'm3kagami', 128, 56, 64 * pop(t, 0), { t, a: f }); const pts = [[26, 28], [66, 24], [190, 24], [230, 28], [20, 74], [64, 66], [192, 66], [236, 74], [42, 112], [214, 112]]; pts.forEach(([px, py], i) => { const e = pop(t, 60 + i * 44, 230), k = (i + Math.floor((t + i * 90) / 420)) % 5, fl = Math.abs(cos(((t + i * 90) % 420) / 420 * PI)); P(x, `m3kao${k}`, px + sin(t / 240 + i) * 3, py + cos(t / 260 + i * 2) * 3, (30 + (i % 3) * 5) * e, { a: f, sx: Math.max(0.12, fl ** 0.35) }); if (t > 260 && (Math.floor(t / 180) + i) % 3 === 0) P(x, 'comment', px + (px < 128 ? 18 : -18), py - 13, 13, { a: f * 0.9, c: ['#ffffff', '#ffe0f4', '#e0f0ff'][i % 3] }); });
    },
    f(x, t, c) { const f = fin(t, c); c.T.forEach((p, i) => { for (let k = 0; k < 3; k++) { const b = k / 3 * TAU + t / 260 + i, q = seg(t, c.hit - 140, c.hit + 60) * f; P(x, `m3kao${(k + i) % 5}`, p.x + cos(b) * 27, p.y - 4 + sin(b) * 9, 18 + sin(b) * 4, { a: q * (sin(b) > -0.2 ? 1 : 0.55) }); } }); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // 前も 後ろも 鏡。光の すじが 鏡から 鏡へ はね返って ふえて いき、さいごに 部屋ごと われる
  nu_kagami_4: ['mirrormaze', 'purple', { bg: 'm3kagami', ba: 0.96, h: 650, len: 1400, r: 30, bits: 'm3kakera', o: ['downarrow'], oc: '#c0a8ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), z = easeIn(seg(t, 0, 520)); for (let i = 0; i < 8; i++) { const v = (i / 8 + t / 1700) % 1, q = v ** 2, s = i % 2 ? 1 : -1; P(x, 'm3kagamidai', 128 + s * (16 + q * 128), 70 + q * 16, 14 + q * 128, { a: f * Math.min(1, v * 5) * (1 - seg(v, 0.86, 1)), sx: 0.62 }); } for (let k = 0; k < 4; k++) B(x, c, 'm3kagami', 128 + (k < 2 ? -1 : 1) * (44 + (k % 2) * 34), 64 + (k % 2) * 6, 40, { t, a: f * 0.38 * z, sx: k % 2 ? -1 : 1 }); B(x, c, 'm3kagami', 128, 60, 56 + z * 24, { t, a: f }); },
    f(x, t, c) {
      const f = fin(t, c), n = 11, p = c.C, R = []; for (let i = 0; i <= n; i++) R.push(i === n ? [p.x, p.y] : [i % 2 ? 244 - (i * 7) % 26 : 12 + (i * 11) % 26, 24 + hash(i * 5) * (c.foe ? 92 : 76)]); const u = seg(t, 160, c.hit) * n, a = 1 - seg(t, c.hit + 60, c.hit + 260); if (u > 0 && a > 0) for (let i = 0; i < n; i++) { const q = clamp01(u - i); if (q <= 0) break; const [x0, y0] = R[i], [x1, y1] = R[i + 1], ex = lerp(x0, x1, q), ey = lerp(y0, y1, q); line(x, `M${x0} ${y0}L${ex} ${ey}`, '#c08aff', 5, a * 0.4); line(x, `M${x0} ${y0}L${ex} ${ey}`, '#ffffff', 1.8, a); if (q >= 1 && i < n - 1) tw(x, x1, y1, 11, i % 2 ? '#ffb0f0' : '#a8e8ff', a * 0.9, t / 200 + i); else if (q < 1) glow(x, ex, ey, 14, '#ffffff', a * 0.8); }
      impact(x, t, c, imp(c)); const s = t - c.hit; if (s > 0 && s < 560) { const v = seg(s, 0, 560); for (let i = 0; i < 26; i++) { const b = hash(i * 3) * TAU, d = 20 + easeOut(v) * (60 + hash(i * 7) * 120); P(x, 'm3kakera', p.x + cos(b) * d, lerp(p.y, 70, 0.4) + sin(b) * d * 0.62 + v * v * 50, 12 + hash(i) * 19, { a: (1 - v) * f, r: b * 3 + v * 6, c: ['#c0ecff', '#e0c8ff', '#ffd0f0'][i % 3] }); } for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + 0.3, L = easeOut(seg(s, 0, 130)) * (60 + hash(i) * 70); line(x, `M${p.x} ${p.y}L${p.x + cos(b + 0.12) * L * 0.5} ${p.y + sin(b + 0.12) * L * 0.36}L${p.x + cos(b) * L} ${p.y + sin(b) * L * 0.7}`, '#ffffff', 1.5, (1 - v) * 0.9); } } mark(x, t, c);
    },
  }],
};

// 技 → [しゅぞくID, 主役の 体の 部分]（docs/plan-r139-new-monsters.md の 8 と 同じ）
export const M3_STAR = {
  nu_ginga_1: ['nushi_ginga', '体から転がり出る小さな星'], nu_ginga_2: ['nushi_ginga', '体の中の銀河（ゆりかごになる）'], nu_ginga_3: ['nushi_ginga', '頭の上に広がる七色の星雲'], nu_ginga_4: ['nushi_ginga', '体の銀河が空いっぱいに広がる'],
  nu_okami_1: ['nushi_okami', '体の影と、光る目'], nu_okami_2: ['nushi_okami', '三日月の形のキバ'], nu_okami_3: ['nushi_okami', '岩の上でほえる横の姿'], nu_okami_4: ['nushi_okami', '月をかじる大きな口と、闇に光る目'],
  nu_kame_1: ['nushi_kame', '前足'], nu_kame_2: ['nushi_kame', 'こうらの森'], nu_kame_3: ['nushi_kame', '全身（島ごと飛び上がる）'], nu_kame_4: ['nushi_kame', 'こうらの島（滝・森）'],
  nu_sakura_1: ['nushi_sakura', '衣の花びら1枚'], nu_sakura_2: ['nushi_sakura', '枝のうで'], nu_sakura_3: ['nushi_sakura', '顔（優しく起こす）とつぼみ'], nu_sakura_4: ['nushi_sakura', '頭の枝と花（冬の木から満開へ）'],
  nu_kagami_1: ['nushi_kagami', 'よろいの鏡のかけら'], nu_kagami_2: ['nushi_kagami', '呼び出す大きな鏡'], nu_kagami_3: ['nushi_kagami', '鏡に映るいくつもの顔'], nu_kagami_4: ['nushi_kagami', '全身と、映った分身'],
};
const HEAVY = { nu_ginga_4: 'blast', nu_okami_4: 'drive', nu_kame_3: 'drop', nu_kagami_4: 'blast' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M3)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: row.mini ? 1080 : 1340, ...row }, lg: !row.mini, legend: !row.mini, M: withStar(M, M3_STAR[id][0]) });
export const m3Def = (id) => (typeof id === 'string' && (DEF.get(id) || DEF.get(NUSHI_ABILITIES[id]?.fxAs))) || null;
export const m3Ids = () => [...DEF.keys()];
