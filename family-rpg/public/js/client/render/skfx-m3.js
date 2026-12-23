// 第139回 M1（3回目）: 幻の主（data/monsters-nushi.js）の 自分だけの 技の えんしゅつ（絵だけ。しくみは skfx-m1.js・skfx-m2.js・skfx-k1.js と おなじ）
// ・主ごとに 1つの 景色（銀河・月夜・島の 海・桜の 山・鏡の 間・虹の 空・星の 海・乗り物の 基地・流れ星の 夜・白夜と 極夜）。Lv120 の 技は 景色 ぜんたいが うごく
// ・敵が 使う 時（c.foe）も 出る: 的（c.T）は 味方の いる 下の はし、出どころ（from()）は 戦って いる 主の 体。主役の 絵は 出さない（本人が もう 画面に いる ので。B が かかない）
//   敵の 時だけの 技（mnu_〜。fxAs）は 同じ 絵を 使う
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない。明るさの 上がり下がりは 1つの 技で 1回ずつ
import {
  TAU, PI, sin, cos, seg, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, mixHex, scatter, P, bg, tw, mist, allies, impact, over, COL,
} from './skfx-k1-kit.js';
import { fire, shape } from './axfx-o12-kit.js';
import { slashAt } from './skfx-k1-foe.js';
import './skfx-k2-moves.js';
import './skfx-m3-props.js';
import { B, hasBody } from './skfx-m1-body.js';
import { withStar } from './skfx-m1.js';
import { NUSHI_ABILITIES } from '../../shared/data/monsters-nushi.js';

const fin = (t, c, d = 260) => 1 - seg(t, c.len - d, c.len - 20);
const end = (c) => c.hit + (c.pops - 1) * 200;
const imp = (c, o = {}) => ({ r: c.row.r, bits: c.row.bits, bc: c.row.bc, dust: c.row.dust, ...o });
const mark = (x, t, c) => { if (c.row.o) over(x, t, c, c.row.o, { at: end(c) + 60, c: c.row.oc, spin: c.row.ospin, up: 24 }); };
const heal = (x, t, c, o = {}) => allies(x, t, c, { icon: c.row.i, ic: c.row.ic, rise: c.row.rise, rc: c.row.rc, ...o });
const pop = (t, a, d = 200) => Math.max(0.001, back(seg(t, a, a + d)));
const from = (c, x, y) => (c.foe ? [c.F.x, c.F.y] : [x, y]); // 出どころ: 味方の 時は 主役の 絵の 所・敵の 時は その 魔物
const RAIN = ['#ff5a6a', '#ff9a3a', '#ffe04a', '#5ad86a', '#4ab8ff', '#5a6aff', '#b05aff'], VC = ['#f0342a', '#2ab8a0', '#5ab0ff', '#ffc81a', '#3a5ad0']; // 虹の 七色・5つの 乗り物の 色
const bodyOn = (c) => hasBody(c); // 細かい 絵が ある（ふたごの竜は 1まいの 絵なので、小物の 2ひきを 出さない）
// 右むきに 出す（小物は 右むき・細かい 絵は 左むき なので、うらがえす）
const BR = (x, c, name, cx, cy, size, o = {}) => B(x, c, name, cx, cy, size, hasBody(c) ? { ...o, sx: -(o.sx ?? 1), sy: o.sy ?? 1 } : o);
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
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm3hoe', 40, 66, 66 * pop(t, 0), { t, a: fin(t, c) * (1 - seg(t, 150, 230)) }); },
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
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 74, 62), k = seg(t, 180, 520); rays(x, 128, 44, 120, '#fff0b0', f * 0.4 * k, { r: t / 2600, n: 18 }); if (!c.foe) shape(x, 'M20 140L34 96L58 84L92 86L118 104L128 140Z', '#2a3768', { hi: '#6a80c0', lo: '#0e1638' }); BR(x, c, 'm3hoe', cx, cy, 74 * pop(t, 0), { t, a: f, r: -0.12 * easeOut(k) }); for (let i = 0; i < 5; i++) { const u = seg(t, 200 + i * 130, 760 + i * 130); if (u <= 0 || u >= 1) continue; x.save(); x.translate(lerp(cx + 14, 128, u), lerp(cy - 26, 44, u)); x.rotate(-0.7); ring(x, 0, 0, 7 + u * 27, '#ffffff', sin(u * PI) * 0.9 * f, { sy: 0.5 }); x.restore(); }
    },
    f(x, t, c) { const f = fin(t, c); c.A.forEach((p, i) => { const q = seg(t, c.hit - 180, c.hit + 160) * f; for (let k = -1; k < 2; k++) line(x, `M${lerp(128, p.x, 0.2) + k * 7} 58L${p.x + k * 13} ${p.y + 12}`, '#fff2b0', 6 - Math.abs(k) * 2, q * 0.24); fire(x, p.x, p.y + 17, 40, 42 * q, t, q * 0.8, { seed: i, cols: ['#2a3a9a', '#7a9aff', '#fff0b0', '#ffffff'] }); }); heal(x, t, c); },
  }],
  // 月を ぱくり → 真っ暗。2つの 目だけが 光り、大きな キバが とじる
  nu_okami_4: ['mooneater', 'dark', { bg: 'm3tsuki', ba: 0.95, h: 650, len: 1400, r: 48, bits: 'shard', bc: '#ffe9a0' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c, 360), b = easeIn(seg(t, 60, 250)), dark = seg(t, 230, 330) * f; P(x, t < 250 ? 'm3tsuki' : 'm3kajiri', 128, 44, 76, { a: f * (1 - seg(t, 250, 330)) }); if (t < 340) jaws(x, 128, 44, 96, b, seg(t, 40, 120) * (1 - seg(t, 270, 340))); fill(x, 'R-10 -10 276 170 0', '#03030e', dark * 0.86);
      if (!hasBody(c)) B(x, c, 'm3ookami', 128, 60, 104 * easeOut(seg(t, 360, 600)), { t, a: dark * 0.5 }); /* 暗やみの 中は 目だけ（細かい 絵は 横むき なので 出さない） */ const [ex, ey] = from(c, 128, 54), q = seg(t, 330, 400) * f * (1 - seg(t, c.hit + 60, c.hit + 200)); for (const s of [-1, 1]) { glow(x, ex + s * 15, ey, 17, '#ffd23a', q); fill(x, `M${ex + s * 6} ${ey + 2}Q${ex + s * 16} ${ey - 9} ${ex + s * 25} ${ey - 5}Q${ex + s * 17} ${ey + 6} ${ex + s * 6} ${ey + 2}Z`, '#ffe06a', q); fill(x, `E${ex + s * 15.6} ${ey - 1} 1.5 3.2`, '#1a0a1a', q); }
    },
    f(x, t, c) {
      const p = c.C, k = easeIn(seg(t, 430, c.hit)), a = seg(t, 430, 500) * (1 - seg(t, c.hit + 150, c.hit + 360)), S = c.foe ? 128 : 104; if (a > 0) { glow(x, p.x, p.y, S * 0.7, '#5a3ac8', a * 0.5); jaws(x, p.x, p.y, S, k, a); } const s = t - c.hit; if (s > 0) for (const q of [-0.9, 0.9]) slashAt(x, p.x, p.y, 128, q, s, ['#7a5a1a', '#ffe06a', '#ffffff']); impact(x, t, c, imp(c)); scatter(t, c.hit, 640, 13, p.x, p.y, { v: 210, up: 130, g: 340, seed: 6 }, (px, py, v, i, r) => P(x, 'm3kajiri', px, py, 11 + hash(i) * 9, { a: 1 - v ** 2, r }));
    },
  }],

  // ───────────── 島ガメ ─────────────
  // 前足で ぐいーっ。波が ざぶん ざぶん
  nu_kame_1: ['push', 'blue', { bg: 'm3shima', mini: true, h: 500, r: 22, bits: 'sweat' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm3kame', 46 + easeOut(seg(t, 80, 240)) * 7, 64, 80 * pop(t, 0), { t, a: fin(t, c) }); },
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
  // ───────────── 虹の大鳥 ─────────────
  // 羽が 1本、ひらひら 落ちて、頭に そっと ささる
  nu_tori_1: ['featherpin', 'pink', { bg: 'm3tori', mini: true, h: 520, i: 'bigstar', ic: '#ffe06a', rise: 'star', rc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); B(x, c, 'm3tori', 128, 56 + sin(t / 220) * 2, 84 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) {
      const f = fin(t, c), [ax, ay] = from(c, 150, 46); heal(x, t, c); c.A.forEach((p, i) => { const v = seg(t, 120 + i * 40, c.hit + i * 50), sw = (1 - v) * 26, px = lerp(ax, p.x + 9, v) + sin(v * 9 + i) * sw, py = lerp(ay, p.y - 20, easeInOut(v)); if (v <= 0) return; glow(x, px, py, 16, RAIN[Math.floor(t / 90 + i) % 7], 0.6 * f); P(x, 'm3hane', px, py, 27, { a: f, r: v < 1 ? cos(v * 9 + i) * 1.1 * (1 - v * 0.6) : 0.42 }); if (v >= 1) tw(x, px + 3, py - 10, 10 * (1 - seg(t, c.hit, c.hit + 380)), '#ffffff', f, t / 300); });
    },
  }],
  // 大きく ひと羽ばたき。七色の 風の 帯が、うねりながら 敵へ
  nu_tori_2: ['rainwind', 'cyan', { bg: 'm3tori', h: 520, len: 1300, r: 34, bits: 'm3hane', o: ['spiral'], oc: '#ffd0f0', ospin: true }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), w = seg(t, 100, 420); B(x, c, 'm3tori', 128, 52 - sin(w * PI) * 9, 98 * pop(t, 0), { t, a: f, sx: 1 - sin(w * TAU) * 0.24, sy: 1 + sin(w * TAU) * 0.1 }); },
    f(x, t, c) {
      const f = fin(t, c), [ax, ay] = from(c, 128, 44), w = c.all && !c.foe ? 78 : 40; RAIN.forEach((col, i) => { const k = i - 3, u = seg(t, 200 + i * 22, c.hit + 60 + i * 22), v = seg(t, c.hit + 90 + i * 22, c.len - 160); if (u <= 0 || v >= 1) return; const pts = []; for (let j = 0; j <= 18; j++) { const q = lerp(v, u, j / 18), z = sin(q * PI); pts.push([lerp(ax, c.C.x + k * w * 0.32, q) + k * 17 * z + sin(q * 8 + t / 110 + i) * 7 * z, lerp(ay, c.C.y + 26, q) + cos(q * 7 + t / 130 + i * 0.7) * 6 * z - z * 12]); } ribbon(x, pts, 13, [col, mixHex(col, '#ffffff', 0.4), '#ffffff'], f * 0.9, { over: true, prof: (q) => 0.35 + sin(q * PI) * 0.65 }); });
      scatter(t, 260, 760, 12, ax, ay, { v: 190, up: 0, g: 190, seed: 9 }, (px, py, v, i, r) => P(x, 'm3hane', px, py, 13, { a: (1 - v) * f, r })); impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],
  // 雨 → 雲が わかれて お日様 → しずくが ぜんぶ 光に かわる
  nu_tori_3: ['aftersong', 'gold', { bg: 'm3tori', h: 600, len: 1400, i: 'note', ic: '#ffd84a', rise: 'sweat', rc: '#bff0ff' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), o = easeInOut(seg(t, 240, 640)), [cx, cy] = from(c, 128, 62); fill(x, 'R-10 -10 276 170 0', '#3a4a7a', (1 - o) * 0.5 * seg(t, 0, 120)); glow(x, 128, 18, 60 + o * 34, '#fff0a0', o * f * 0.8); rays(x, 128, 14, 150 * o, '#fff6c8', o * f * 0.5, { r: t / 2600, n: 16 });
      for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, k = i >> 1, px = 128 + s * (12 + k * 26 + o * 120), py = 18 + (k % 3) * 11; mist(x, px, py, 26, '#8a94b8', (1 - o * 0.9) * seg(t, 0, 140), i); mist(x, px - 6, py - 5, 18, '#d8def0', (1 - o * 0.9) * seg(t, 0, 140), i + 1); }
      B(x, c, 'm3tori', cx, cy + sin(t / 200) * 2, 88 * pop(t, 60), { t, a: f }); for (let i = 0; i < 4; i++) { const u = (t / 900 + i / 4) % 1, a = sin(u * PI) * f; P(x, 'note', cx + (i % 2 ? 1 : -1) * (20 + u * 44), cy - 12 - u * 34 + sin(u * 9) * 5, 15, { a, c: RAIN[i * 2], r: sin(u * 8) * 0.3 }); }
    },
    f(x, t, c) {
      const f = fin(t, c), o = seg(t, 380, 680); for (let i = 0; i < 44; i++) { const v = (t / 420 + hash(i * 3)) % 1, px = hash(i * 7) * 270 - 6 - v * 12, py = lerp(-14, 150, v); if (o < 1) line(x, `M${px} ${py}L${px - 2.6} ${py + 10}`, i % 4 ? '#c8ecff' : '#ffffff', 1.1, 0.75 * (1 - o) * seg(t, 0, 90)); }
      for (let i = 0; i < 20; i++) { const u = seg(t, 440 + hash(i) * 260, 1050 + hash(i) * 260), px = 14 + hash(i * 3) * 228, py = lerp(126, 40 + hash(i * 5) * 50, easeOut(u)); if (u > 0 && u < 1) tw(x, px, py, 5 + hash(i) * 7, RAIN[i % 7], sin(u * PI) * f, u * 3); } heal(x, t, c);
    },
  }],
  // 空の はしから はしまで 飛ぶ。その うしろに 大きな 虹。七色の 光が みんなに 流れこむ
  nu_tori_4: ['bigrainbow', 'pink', { bg: 'm3tori', ba: 0.95, h: 640, len: 1400, i: 'crown', ic: '#ffe06a', rise: 'm3hane' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), u = easeInOut(seg(t, 60, 620)), a0 = PI * 1.02, a1 = lerp(a0, TAU - 0.02, u), R = 118, cy = 128, w = 6.6; if (u > 0) { glow(x, 128, 60, 110, '#fff0c0', 0.5 * f * u); RAIN.forEach((col, i) => { x.save(); x.globalAlpha = f * 0.96; x.strokeStyle = col; x.lineWidth = w + 0.6; x.beginPath(); x.arc(128, cy, R - i * w, a0, a1); x.stroke(); x.restore(); }); x.save(); x.globalAlpha = f * 0.45; x.strokeStyle = '#ffffff'; x.lineWidth = 1.6; x.beginPath(); x.arc(128, cy, R + 1.6, a0, a1); x.stroke(); x.beginPath(); x.arc(128, cy, R - w * 3.4, a0, a1); x.stroke(); x.restore(); }
      for (let i = 0; i < 16; i++) { const b = a0 + (a1 - a0) * hash(i * 3), q = R - hash(i * 7) * w * 6, z = sin(t / 160 + i * 2); if (z > 0) tw(x, 128 + cos(b) * q, cy + sin(b) * q, 7 * z, '#ffffff', f * u * z, t / 400 + i); }
      const b = a1, q = R - w * 3, k = seg(t, 640, 860); B(x, c, 'm3tori', lerp(128 + cos(b) * q, 128, easeInOut(k)), lerp(cy + sin(b) * q, 74, easeInOut(k)), lerp(58, 90, k) * pop(t, 0), { t, a: f, r: k < 1 ? (b - PI * 1.5) * 0.4 * (1 - k) : 0, sx: (1 + sin(t / 60) * 0.08 * (1 - k)) * (hasBody(c) && k < 0.5 ? -1 : 1), sy: 1 });
    },
    f(x, t, c) {
      const f = fin(t, c); c.A.forEach((p, i) => RAIN.forEach((col, j) => { const u = seg(t, 430 + i * 50 + j * 24, 760 + i * 50 + j * 24), v = seg(t, 760 + i * 50, 1160 + i * 50); if (u <= 0 || v >= 1) return; const b = PI + PI * (0.2 + 0.6 * (i + 0.5) / c.A.length), sx = 128 + cos(b) * (118 - j * 6.6), sy = 128 + sin(b) * (118 - j * 6.6), pts = []; for (let k = 0; k <= 8; k++) { const e = lerp(v, u, k / 8); pts.push([lerp(sx, p.x + (j - 3) * 4, e) + sin(e * PI) * (j - 3) * 3, lerp(sy, p.y + 12, e)]); } ribbon(x, pts, 6, [col, mixHex(col, '#ffffff', 0.35), null], f * 0.85, { over: true }); })); heal(x, t, c, { at: c.hit + 60 }); scatter(t, 640, 760, 14, 128, 40, { v: 170, up: 30, g: 120, seed: 4 }, (px, py, v, i, r) => P(x, 'm3hane', px, py, 15, { a: (1 - v) * f, r }));
    },
  }],

  // ───────────── 星の骨くじら ─────────────
  // 頭から ぷしゅーっ。星くずの しおが 弧を かいて ふって くる
  nu_kujira_1: ['starspout', 'blueflame', { bg: 'm3kujira', mini: true, h: 540, r: 22, bits: 'star', bc: '#c8e8ff' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 90, 200) - seg(t, 200, 330); BR(x, c, 'm3kujira', 48, 66 + sin(t / 230) * 2, 86 * pop(t, 0), { t, a: fin(t, c), sx: 1 + q * 0.12, sy: 1 - q * 0.14 }); },
    f(x, t, c) {
      const f = fin(t, c), [ax, ay] = from(c, 62, 46); for (let i = 0; i < 46; i++) { const h = 180 + hash(i * 3) * 260, u = seg(t, h, h + 420), g = c.T[i % c.T.length]; if (u <= 0 || u >= 1) continue; const e = u, ex = g.x + (hash(i * 7) - 0.5) * 36, px = lerp(ax, ex, e ** 1.3), py = lerp(ay, g.y + 8, e) - sin(e * PI) * (c.foe ? 46 : 56); tw(x, px, py, 4 + hash(i) * 7, i % 4 ? ['#8ad8ff', '#c8a8ff', '#ffffff'][i % 3] : '#ffe9a0', Math.min(1, (1 - u) * 4) * f, u * 5 + i); if (i % 6 === 0) P(x, 'star', px, py, 10, { r: u * 7, a: f, c: '#fff2b0' }); } const v = seg(t, 160, 560); if (v > 0 && v < 1) for (const k of [-1, 0, 1]) fill(x, `M${ax - 2.4} ${ay}Q${ax + k * 5} ${ay - 20} ${ax + k * 12} ${ay - 34 * sin(v * PI) - 6}Q${ax + k * 9} ${ay - 14} ${ax + 2.4} ${ay}Z`, '#d8ecff', sin(v * PI) * 0.75); impact(x, t, c, imp(c));
    },
  }],
  // 空の 水めんから 大きな 尾びれ → ばしゃん。空が 波うつ
  nu_kujira_2: ['tailslap', 'blueflame', { bg: 'm3kujira', h: 580, len: 1360, r: 34, bits: 'star', bc: '#d8e8ff', o: ['downarrow'], oc: '#8ad8ff' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx] = from(c, 128, 70), up = back(seg(t, 40, 280)), sl = easeIn(seg(t, 380, c.hit - 60)), gone = seg(t, c.hit + 40, c.hit + 300), base = c.foe ? 74 : 98; if (up > 0.02 && gone < 1) { x.save(); x.beginPath(); x.rect(-10, -20, 280, base + 20); x.clip(); P(x, 'm3shippo', cx, base - 40 * up + sl * 34, 92, { a: 1 - gone, sy: Math.max(0.12, 1 - sl * 0.72), sx: 1 + sl * 0.24 }); x.restore(); for (let i = 0; i < 6; i++) mist(x, cx + (i - 2.5) * 8, base + 2, 8, '#8a9aff', 0.7 * (1 - gone), i); }
      for (let i = 0; i < 5; i++) { const u = seg(t, c.hit - 60 + i * 90, c.hit + 620 + i * 90); if (u > 0 && u < 1) for (const [col, w] of [['#8ab8ff', 0], ['#ffffff', 3]]) ring(x, cx, base - 6, Math.max(1, 12 + easeOut(u) * 130 - w), col, (1 - u) * 0.8 * f, { sy: 0.42 }); }
    },
    f(x, t, c) {
      const f = fin(t, c), [cx] = from(c, 128, 70), n = c.foe ? 5 : 6; for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2, u = seg(t, c.hit - 100 + Math.abs(k) * 30, c.hit + 420 + Math.abs(k) * 40); if (u <= 0 || u >= 1) continue; P(x, 'm3nagoshi', cx + k * (26 + u * 34), lerp(104, 126, u) - sin(u * PI) * 20, 44 + sin(u * PI) * 34, { a: Math.min(1, u * 6, (1 - u) * 4) * f, sx: k < 0 ? -1 : 1 }); } scatter(t, c.hit - 60, 700, 26, cx, 92, { v: 230, up: 150, g: 330, seed: 8 }, (px, py, v, i, r) => (i % 4 ? tw(x, px, py, 9 * (1 - v), i % 3 ? '#b8d8ff' : '#ffe9a0', 1 - v, r) : P(x, 'star', px, py, 11, { a: 1 - v, r, c: '#fff2b0' }))); impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],
  // 口が どんどん 近づいて、ぱくん。中は 星空。くるくる 回って、ぺっ
  nu_kujira_3: ['gulp', 'dark', { bg: 'm3kujira', ba: 0.95, h: 650, len: 1400, r: 40, bits: 'star', bc: '#d8c8ff', o: ['spiral'], oc: '#d8b0ff', ospin: true }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); BR(x, c, 'm3kujira', lerp(20, 104, easeInOut(seg(t, 0, 240))), 60, 96 * pop(t, 0), { t, a: 1 - seg(t, 200, 270) }); B(x, c, 'm3kujira', 128, 58, 92 * pop(t, 760, 260), { a: seg(t, 760, 860) * f }); },
    f(x, t, c) {
      const f = fin(t, c), p = c.C, g = easeIn(seg(t, 200, 430)), o = seg(t, c.hit - 40, c.hit + 160), S = lerp(26, 330, g) * (1 - o * 0.9), [ax, ay] = from(c, 128, 56), cx = lerp(ax, 128, g), cy = lerp(ay, 74, g); if (t > 200 && o < 1) { P(x, 'm3kuchi', lerp(cx, p.x, o), lerp(cy, p.y, o), S, { a: seg(t, 200, 260) * (1 - o) }); if (g >= 1) { x.save(); x.beginPath(); x.ellipse(128, 76, 122, 104, 0, 0, TAU); x.clip(); fill(x, 'R-10 -10 276 170 0', '#0c0a34', (1 - o) * 0.6); x.save(); x.translate(128, 76); x.scale(1, 0.62); P(x, 'm3uzu', 0, 0, 210, { r: t / 160, a: 1 - o }); x.restore(); for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + t / 130, q = 26 + (i % 3) * 24; P(x, i % 3 ? 'star' : 'm3hoshi', 128 + cos(b) * q * 1.3, 76 + sin(b) * q * 0.7, 12, { a: 1 - o, r: b * 2, c: '#ffe9a0' }); } x.restore(); } }
      if (o > 0) for (let i = 0; i < 3; i++) ring(x, p.x, p.y, 8 + easeOut(seg(t, c.hit + i * 60, c.hit + 460 + i * 60)) * 84, i % 2 ? '#8ad8ff' : '#d0a8ff', (1 - seg(t, c.hit + i * 60, c.hit + 460 + i * 60)) * f, { sy: 0.6 }); impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],
  // 星の 海から 大ジャンプ。月を かすめて、銀河の しぶきと 落ちる
  nu_kujira_4: ['breach', 'blueflame', { bg: 'm3kujira', ba: 0.95, h: 650, len: 1400, r: 50, bits: 'm3hoshi', dust: '#a8b8ff', o: ['downarrow'], oc: '#ff9ab8' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c, 320); glow(x, 176, 40, 46, '#d8d0ff', 0.7 * f); P(x, 'm3tsuki', 176, 40, 56 * pop(t, 0), { a: f }); const u = seg(t, 100, c.hit), e = u, S = 128, x0 = c.foe ? c.F.x : 18, px = lerp(x0, c.C.x, e), py = lerp(c.foe ? c.F.y : 128, c.foe ? 128 : 92, e) - sin(e * PI) * (c.foe ? 60 : 78), tr = []; for (let k = 12; k >= 0; k--) { const q = Math.max(0, e - k * 0.035); tr.push([lerp(x0, c.C.x, q), lerp(c.foe ? c.F.y : 128, c.foe ? 128 : 92, q) - sin(q * PI) * (c.foe ? 60 : 78)]); } if (u > 0 && u < 1) { ribbon(x, tr, 58, ['#3a3ad8', '#8ab8ff', '#e8e0ff'], 0.45, { prof: (q) => q }); for (let i = 0; i < 16; i++) { const [a, b] = tr[Math.floor(hash(i) * 12)]; tw(x, a + (hash(i * 3) - 0.5) * 44, b + (hash(i * 7) - 0.5) * 40, 6 + hash(i) * 6, i % 3 ? '#c8e0ff' : '#ffe9a0', 0.9, t / 200 + i); } BR(x, c, 'm3kujira', px, py, S, { t, r: lerp(-0.75, 0.85, e) }); }
      const w = seg(t, 60, 420); if (w > 0 && w < 1 && !c.foe) for (let i = -2; i < 3; i++) P(x, 'm3nagoshi', 24 + i * 15, 116 - sin(w * PI) * 20, 40, { a: sin(w * PI), sx: i < 0 ? -1 : 1 });
    },
    f(x, t, c) {
      const p = c.C, f = fin(t, c, 320), v = seg(t, c.hit, c.hit + 620); if (v > 0) { const h = sin(Math.min(1, v * 1.02) * PI) ** 0.6; for (let i = 0; i < 9; i++) { const k = i - 4, H = (118 - Math.abs(k) * 17) * h, px = p.x + k * (13 + v * 11), by = 142; fill(x, `M${px - 9} ${by}Q${px - 6} ${by - H * 0.6} ${px + k * 3} ${by - H}Q${px + 7} ${by - H * 0.5} ${px + 9} ${by}Z`, ['#5a6aff', '#8ac8ff', '#c8b0ff'][i % 3], (1 - v) * 0.72); fill(x, `M${px - 4} ${by}Q${px - 2} ${by - H * 0.5} ${px + k * 2} ${by - H * 0.82}Q${px + 3} ${by - H * 0.4} ${px + 4} ${by}Z`, '#f0f4ff', (1 - v) * 0.7); } x.save(); x.translate(p.x, 126); x.scale(1, 0.3); P(x, 'm3uzu', 0, 0, 60 + easeOut(v) * 220, { a: (1 - v) * 0.95, r: -t / 260 }); x.restore(); for (let i = 0; i < 3; i++) ring(x, p.x, 126, 14 + easeOut(seg(v, i * 0.12, 0.8 + i * 0.1)) * 130, '#b8c8ff', (1 - seg(v, i * 0.12, 0.8 + i * 0.1)) * 0.9, { sy: 0.3 }); }
      impact(x, t, c, imp(c)); scatter(t, c.hit, 780, 34, p.x, 120, { v: 270, up: 210, g: 380, seed: 12 }, (px, py, q, i, r) => (i % 5 ? tw(x, px, py, 11 * (1 - q), i % 3 ? '#b8e0ff' : '#ffd8ff', 1 - q, r) : P(x, 'm3hoshi', px, py, 15, { a: 1 - q, r }))); mark(x, t, c); void f;
    },
  }],

  // ───────────── キズナオー ─────────────
  // うでの ばねが びよよーーん → ぽかん → びよんと もどる
  nu_robo_1: ['springpunch', 'orange', { bg: 'm3robo', mini: true, h: 420, r: 30, bits: 'gear', bc: '#d8e0f0' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 60, 220) - seg(t, 220, 320); B(x, c, 'm3robo', 44 - q * 6, 62, 84 * pop(t, 0), { t, a: fin(t, c), r: -q * 0.12 }); },
    f(x, t, c) {
      const p = c.C, f = fin(t, c), [ax, ay] = from(c, 60, 64), go = easeIn(seg(t, 230, c.hit)), bk0 = seg(t, c.hit + 90, c.hit + 420), k = go - easeInOut(bk0), w = sin(bk0 * PI * 5) * (1 - bk0) * 9; if (k > 0.01) { const ex = lerp(ax, p.x, k), ey = lerp(ay, p.y, k), n = 13, dx = ex - ax, dy = ey - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; let d = `M${ax} ${ay}`; for (let i = 1; i < n; i++) { const u = i / n, z = (i % 2 ? 1 : -1) * 7.6; d += `L${ax + dx * u + nx * (z + w * sin(u * PI))} ${ay + dy * u + ny * (z + w * sin(u * PI))}`; } d += `L${ex} ${ey}`; line(x, d, '#3a4468', 4.6, f); line(x, d, '#dce6fa', 2.6, f); P(x, 'm3guu', ex, ey, 40 * (1 + go * 0.2), { a: f, r: Math.atan2(dy, dx) }); if (go < 1) for (let i = 0; i < 4; i++) line(x, `M${ex - dx * 0.1 - i * 6} ${ey - 14 + i * 9}L${ex - dx * 0.24 - i * 6} ${ey - dy * 0.14 - 14 + i * 9}`, '#ffffff', 1.4, 0.7); }
      impact(x, t, c, imp(c)); const s = seg(t, c.hit, c.hit + 420); if (s > 0 && s < 1) P(x, 'bigstar', p.x + 22 + s * 12, p.y - 22 - s * 14, 20 * sin(s * PI), { c: '#ffe06a', r: s * 3 });
    },
  }],
  // ショベルが 上から・船が 下から、ガシャン。大きな 盾が できる
  nu_robo_2: ['bigshield', 'gold', { bg: 'm3robo', h: 520, len: 1300, i: 'shield', rise: 'gear', rc: '#ffe06a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 58); B(x, c, 'm3robo', cx, cy, 98 * pop(t, 0), { t, a: f }); if (t > c.hit - 60) rays(x, cx, cy + 16, 100, '#ffe9a0', 0.4 * f * seg(t, c.hit - 60, c.hit + 120), { r: t / 2200, n: 16 }); },
    f(x, t, c) {
      const f = fin(t, c), [cx, cy0] = from(c, 128, 58), cy = cy0 + (c.foe ? 6 : 34), h = c.hit - 60, k = easeIn(seg(t, 160, h)), z = seg(t, h, h + 260), S = c.foe ? 70 : 82; if (t < h) { P(x, 'm3shoberu', lerp(cx - 120, cx - 10, k), lerp(cy - 60, cy - 14, k), 50, { a: seg(t, 140, 200), r: lerp(-0.5, 0, k) }); P(x, 'm3fune', lerp(cx + 120, cx + 10, k), lerp(cy + 40, cy + 16, k), 50, { a: seg(t, 140, 200), r: lerp(0.4, 0, k), sx: -1 }); } else { P(x, 'm3tate', cx, cy, S * (1 + sin(z * PI) * 0.16), { a: f }); const v = seg(t, h + 240, h + 620); if (v > 0 && v < 1) line(x, `M${cx - S * 0.5 + v * S} ${cy - S * 0.44}L${cx - S * 0.72 + v * S} ${cy + S * 0.36}`, '#ffffff', 7, sin(v * PI) * 0.6); for (let i = 0; i < 2; i++) ring(x, cx, cy, S * 0.4 + easeOut(seg(t, h + i * 90, h + 480 + i * 90)) * 74, i ? '#8ac8ff' : '#ffe06a', (1 - seg(t, h + i * 90, h + 480 + i * 90)) * f, { sy: 0.7 }); }
      scatter(t, h, 460, 16, cx, cy, { v: 230, up: 40, g: 300, seed: 5 }, (px, py, v, i, r) => (i % 3 ? tw(x, px, py, 9 * (1 - v), '#ffe9a0', 1 - v, r) : P(x, 'gear', px, py, 10, { a: 1 - v, r, c: '#d8e0f0' }))); if (!c.foe) heal(x, t, c);
    },
  }],
  // 5つの エンジンが 1つずつ ブルン。さいごに ブオオーン
  nu_robo_3: ['fiveengines', 'orange', { bg: 'm3robo', h: 640, len: 1400, i: 'bigstar', ic: '#ffb03a', rise: 'bigstar', rc: '#ffd84a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 60), all = seg(t, 520, 660), sh = all > 0 && t < 1050 ? sin(t / 13) * 1.1 : 0; if (all > 0) { glow(x, cx, cy, 74, '#ffb03a', all * f * 0.6); rays(x, cx, cy, 112, '#ffe9a0', all * f * 0.5, { r: t / 1500, n: 20 }); } B(x, c, 'm3robo', cx + sh, cy, 96 * pop(t, 0), { t, a: f });
      VC.forEach((col, i) => { const b = -PI / 2 + (i - 2) * 0.72, s0 = 70 + i * 92, e = pop(t, s0, 160), on = t > s0 + 60, px = cx + cos(b) * (c.foe ? 50 : 82), py = cy + 20 + sin(b) * (c.foe ? 40 : 52), j = on ? sin(t / 16 + i * 2) * 1.4 : 0; if (t < s0) return; if (on) glow(x, px, py, 22, col, 0.7 * f); P(x, 'm3enjin', px, py + j, 32 * e, { a: f, c: col }); for (let k = 0; k < 2; k++) { const v = ((t - s0) / 380 + k / 2) % 1; if (on) mist(x, px + (k ? 9 : -9) * (1 + v), py - 15 - v * 15, 5 + v * 7, '#f0f0f8', (1 - v) * 0.8 * f, i + k); } if (on) line(x, `M${px} ${py}L${lerp(px, cx, seg(t, s0 + 60, s0 + 200))} ${lerp(py, cy, seg(t, s0 + 60, s0 + 200))}`, col, 3, 0.7 * f); });
    },
    f(x, t, c) { const f = fin(t, c); c.A.forEach((p, i) => { const q = seg(t, 540, 700) * f; fire(x, p.x, p.y + 17, 46, 50 * q, t, q * 0.75, { seed: i, cols: ['#e84a1a', '#ff9a2a', '#ffe06a', '#ffffff'] }); }); heal(x, t, c); },
  }],
  // 消防車・電車・飛行機・ショベルカー・船が つぎつぎに 走って くる → 合体 → キズナオー 参上 → 必殺の 一発（5台を ちゃんと 見せる ため、ほかの 技より 少し 長い）
  nu_robo_4: ['gattai', 'gold', { bg: 'm3robo', ba: 0.96, h: 980, len: 1820, r: 54, bits: 'gear', bc: '#ffe06a', dust: '#fff0d8' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c, 320), [cx, cy] = c.foe ? [c.F.x, c.F.y] : [128, 62], J = 610, z = seg(t, J - 40, J + 200);
      [['m3shoubou', -46, 112, 14, 116, 0, 44], ['m3densha', 300, 122, 236, 124, 70, 48], ['m3hikouki', -40, 14, 52, 34, 140, 50], ['m3shoberu', 304, 100, 214, 78, 210, 46], ['m3fune', 128, 176, 128, 128, 280, 50]].forEach(([n, x0, y0, x1, y1, s0, S], i) => { const gx = cx + [0, 0, 0, 34, -34][i], gy = cy + [-2, 34, -30, 0, 2][i]; const u = easeOut(seg(t, s0, s0 + 210)), v = easeIn(seg(t, 480, J)), fl = i === 1 || i === 3 ? -1 : 1; if (t < s0 || v >= 1) return; const mx = i === 0 ? 40 : x1, px = lerp(lerp(x0, mx, u), gx, v), py = lerp(lerp(y0, y1, u), gy, v) + (v ? 0 : Math.abs(sin(t / 45 + i)) * -1.6); glow(x, px, py, 24, VC[i], 0.55); if (u < 1 && i !== 2) for (let k = 0; k < 3; k++) mist(x, px - fl * (20 + k * 8), py + 14, 6 + k * 2, '#fff4e0', 0.7 * (1 - u), k); const pw = 1 - v * 0.5; if (v > 0) line(x, `M${lerp(lerp(x0, mx, u), gx, Math.max(0, v - 0.3))} ${lerp(y1, gy, Math.max(0, v - 0.3))}L${px} ${py}`, VC[i], 6, 0.6); P(x, n, px, py, S * pw * back(Math.min(1, seg(t, s0, s0 + 160) + 0.2)), { sx: fl, r: v * 0.5 * fl }); });
      if (t > J - 40) { glow(x, cx, cy, 86, '#ffe9a0', f * 0.55 * Math.min(1, z * 2)); VC.forEach((col, i) => { const b = -PI / 2 + i / 5 * TAU + t / 2400; fill(x, `M${cx} ${cy}L${cx + cos(b - 0.2) * 190} ${cy + sin(b - 0.2) * 190}L${cx + cos(b + 0.2) * 190} ${cy + sin(b + 0.2) * 190}Z`, col, 0.34 * f * z); }); const d = easeIn(seg(t, 840, c.hit)), r = easeInOut(seg(t, c.hit + 130, c.hit + 380)), k = d - r; B(x, c, 'm3robo', lerp(cx, c.C.x, k * 0.3), lerp(cy, c.C.y - 22, k * 0.6), (112 + k * 20) * pop(t, J - 30, 240), { t, a: f }); for (let i = 0; i < 5; i++) { const u = seg(t, J + i * 26, J + 330 + i * 26), b = i / 5 * TAU - 0.4; if (u > 0 && u < 1) P(x, 'gear', cx + cos(b) * (20 + u * 86), cy + sin(b) * (16 + u * 56), 15, { a: 1 - u, r: u * 8, c: VC[i] }); } }
    },
    f(x, t, c) {
      const p = c.C, f = fin(t, c, 320), [ax, ay] = c.foe ? [c.F.x, c.F.y] : [128, 62], g = seg(t, 700, 830); if (g > 0 && g < 1) { tw(x, ax - 5, ay - 34, 26 * sin(g * PI), '#aef6ff', 1, g * 1.4); tw(x, ax + 6, ay - 34, 20 * sin(g * PI), '#ffffff', 1, -g * 1.2); } const u = easeIn(seg(t, 840, c.hit)), v = seg(t, c.hit, c.hit + 480); if (u > 0 && v < 0.5) { const px = lerp(ax + 16, p.x, u), py = lerp(ay + 4, p.y, u); VC.forEach((col, i) => ribbon(x, [0, 0.33, 0.66, 1].map((q) => [lerp(ax + 16, px, q) + cos(i * 1.26) * 13 * sin(q * PI), lerp(ay + 4, py, q) + sin(i * 1.26 + t / 60) * 13 * sin(q * PI)]), 10, [col, mixHex(col, '#ffffff', 0.4), null], 0.9 * (1 - v * 2), { over: true, prof: (q) => q })); P(x, 'm3guu', px, py, 40 + u * 34, { r: Math.atan2(p.y - ay, p.x - ax || 1), a: 1 - v * 2 }); }
      if (v > 0 && v < 1) { VC.forEach((col, i) => { const b = -PI / 2 + i / 5 * TAU, q = easeOut(v) * 96; fill(x, `M${p.x + cos(b - 0.34) * q * 0.34} ${p.y + sin(b - 0.34) * q * 0.3}L${p.x + cos(b) * q} ${p.y + sin(b) * q * 0.86}L${p.x + cos(b + 0.34) * q * 0.34} ${p.y + sin(b + 0.34) * q * 0.3}Z`, col, (1 - v) * 0.85); if (i % 2 === 0) ring(x, p.x, p.y, Math.max(1, easeOut(v) * (108 - i * 12)), col, (1 - v) * 0.9, { sy: 0.8 }); }); } impact(x, t, c, imp(c)); scatter(t, c.hit, 760, 18, p.x, p.y, { v: 270, up: 130, g: 360, seed: 7 }, (px, py, q, i, r) => P(x, i % 3 ? 'star' : 'bigstar', px, py, 10 + hash(i) * 8, { a: 1 - q ** 2, r, c: VC[i % 5] })); void f;
    },
  }],

  // ───────────── 星渡りの竜 ─────────────
  // ひげを ぴん。先の 星が ひげを すべって 飛ぶ
  nu_ryu_1: ['whisker', 'gold', { bg: 'm3ryu', mini: true, h: 440, r: 28, bits: 'star' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 90, 210) - seg(t, 210, 300); BR(x, c, 'm3ryukao', 42, 62, 80 * pop(t, 0), { t, a: fin(t, c), r: -q * 0.22 }); },
    f(x, t, c) {
      const p = c.C, f = fin(t, c), [ax, ay] = from(c, 74, 56), u = easeIn(seg(t, 220, c.hit)), v = seg(t, c.hit, c.hit + 300), at = (q) => [lerp(ax, p.x, q), lerp(ay, p.y, q) - sin(q * PI) * 40]; if (t > 80 && t < 420) { const w = seg(t, 80, 200) - seg(t, 200, 300); line(x, `M${ax - 10} ${ay + 6}Q${ax + 14 - w * 16} ${ay + 10 - w * 24} ${ax + 26 - w * 36} ${ay - 8 - w * 18}`, '#d8e0ff', 2, f * (1 - seg(t, 320, 420))); } if (u > 0 && v < 1) { const tr = []; for (let k = 10; k >= 0; k--) tr.push(at(Math.max(0, u - k * 0.045))); if (u < 1) ribbon(x, tr, 15, COL.gold, 0.85, { prof: (q) => q }); const [px, py] = at(u); glow(x, px, py, 22, '#ffe06a', 0.8 * (1 - v)); P(x, 'm3hoshi', px, py, 25, { r: u * 11, a: 1 - v }); } impact(x, t, c, imp(c));
    },
  }],
  // 流れ星が ゆっくり よこぎる 間に、たんざくが 1・2・3まい。間に合った！
  nu_ryu_2: ['threewishes', 'purple', { bg: 'm3ryu', h: 640, len: 1400, i: 'crystal', ic: '#c8a8ff', rise: 'star', rc: '#ffe9a0' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 66), u = seg(t, 30, 660), px = lerp(-10, 262, u), py = lerp(6, 30, u) - sin(u * PI) * 6; if (u > 0 && u < 1) { ribbon(x, Array.from({ length: 9 }, (_, k) => [px - (8 - k) * 9, py - (8 - k) * 0.8]), 10, COL.gold, 0.85, { prof: (q) => q }); glow(x, px, py, 22, '#ffe9a0', 0.8); P(x, 'm3hoshi', px, py, 24, { r: t / 120 }); } B(x, c, 'm3ryu', cx, cy, 92 * pop(t, 0), { t, a: f });
      for (let i = 0; i < 3; i++) { const s0 = 130 + i * 150, e = pop(t, s0, 170), qx = cx + (i - 1) * (c.foe ? 46 : 62), qy = cy - (i === 1 ? (c.foe ? 44 : -34) : 6), g = easeIn(seg(t, c.hit - 10 + i * 20, c.hit + 200 + i * 20)), a = f * (1 - g), tx = c.A[0].x, ty = c.A[0].y; if (t < s0 || a <= 0) continue; glow(x, lerp(qx, tx, g), lerp(qy, ty, g), 25, ['#ff8ac8', '#7ad8ff', '#ffe06a'][i], a * 0.65); P(x, 'm3tanzaku', lerp(qx, tx, g), lerp(qy, ty, g), 46 * e * (1 - g * 0.5), { a, c: ['#ff8ac8', '#4ab8f0', '#f0b83a'][i], r: sin(t / 190 + i) * 0.13 + g * 3 }); const w = seg(t, s0, s0 + 280); if (w < 1) ring(x, qx, qy, 8 + w * 26, '#ffffff', 1 - w); }
    },
    f(x, t, c) { const f = fin(t, c); c.A.forEach((p) => { for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + t / 420, u = seg(t, c.hit, c.hit + 240) * f; tw(x, p.x + cos(b) * 34, p.y + 2 + sin(b) * 13, 8, i % 3 ? '#c8b0ff' : '#ffe9a0', u, t / 200 + i); } }); heal(x, t, c); },
  }],
  // 空から いん石 → 尾で キャッチ → ぐるんと 回して 投げる → ドカン
  nu_ryu_3: ['meteorthrow', 'fire', { bg: 'm3ryu', ba: 0.95, h: 650, len: 1400, r: 50, bits: 'rock', bc: '#c8785a', dust: '#ffb88a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), sw = easeInOut(seg(t, 300, 500)); BR(x, c, 'm3ryu', 48, 62, 90 * pop(t, 0), { t, a: f, r: sin(sw * PI) * -0.34 }); fill(x, 'R-10 -10 276 170 0', '#ff6a2a', 0.13 * seg(t, 60, 260) * (1 - seg(t, 700, 1000))); },
    f(x, t, c) {
      const p = c.C, f = fin(t, c), [bx, by] = from(c, 84, 84), S = 40, dn = easeIn(seg(t, 50, 280)), sp = easeInOut(seg(t, 290, 500)), go = easeIn(seg(t, 500, c.hit)); let ix, iy; if (go > 0) { ix = lerp(bx + 12, p.x, go); iy = lerp(by - 26, p.y, go) - sin(go * PI) * 12; } else if (sp > 0) { const b = 0.6 + sp * TAU; ix = bx + cos(b) * 27 - (cos(0.6) * 27 - 6) * (1 - sp); iy = by - 8 + sin(b) * 22; } else { ix = lerp(230, bx + 6, dn); iy = lerp(-34, by + 4, dn); } if (t < c.hit) { if (dn < 1 || go > 0) { const [ox, oy] = go > 0 ? [bx + 12, by - 26] : [230, -34], k = go > 0 ? go : dn; ribbon(x, [0, 0.33, 0.66, 1].map((q) => [lerp(lerp(ox, ix, Math.max(0, k - 0.4)), ix, q), lerp(lerp(oy, iy, Math.max(0, k - 0.4)), iy, q)]), 34, COL.fire, 0.8, { prof: (q) => q }); } glow(x, ix, iy, 38, '#ff7a2a', 0.75); if (dn >= 1 && go < 0.12) P(x, 'm3shippo2', bx, by - 6, 58, { r: sp * TAU, a: 1 - go * 8 }); P(x, 'm3inseki', ix, iy, S + go * 26, { r: t / 90 }); const w = seg(t, 280, 520); if (w > 0 && w < 1) ring(x, bx, by, 10 + w * 36, '#ffd8a0', 1 - w); }
      const v = seg(t, c.hit, c.hit + 620); if (v > 0) for (let i = 0; i < 13; i++) { const b = i / 13 * TAU, q = 10 + easeOut(v) * (40 + hash(i) * 26); mist(x, p.x + cos(b) * q * 1.2, p.y + sin(b) * q * 0.8 - v * 16, 13 + v * 13, i % 3 ? '#ff9a4a' : '#6a3a4a', (1 - v) * 0.85, i); } impact(x, t, c, imp(c)); scatter(t, c.hit, 720, 18, p.x, p.y, { v: 260, up: 150, g: 420, seed: 3 }, (px, py, q, i, r) => P(x, 'm3inseki', px, py, 10 + hash(i) * 11, { a: 1 - q ** 2, r })); void f;
    },
  }],
  // 竜が 空を ひと回り → その 輪の 中から、数えきれない 流れ星
  nu_ryu_4: ['meteorstorm', 'purple', { bg: 'm3ryu', ba: 0.96, h: 650, len: 1400, r: 46, bits: 'star', dust: '#c8c8ff' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c, 320), u = easeInOut(seg(t, 40, 460)), cx = 128, cy = 44, RX = 92, RY = 30, a0 = PI * 0.75, a1 = a0 + u * TAU, pts = []; for (let k = 0; k <= 26; k++) { const b = lerp(Math.max(a0, a1 - 5.4), a1, k / 26); pts.push([cx + cos(b) * RX, cy + sin(b) * RY]); } if (u > 0) { const o = seg(t, 380, 560) * f; x.save(); x.translate(cx, cy); x.scale(1, 0.33); glow(x, 0, 0, 96, '#8a7aff', o * 0.8); P(x, 'm3uzu', 0, 0, 170, { a: o * 0.8, r: t / 700 }); x.restore(); ribbon(x, pts, 21, ['#0c0c3a', '#2a2a9a', '#6a7aff'], f * (1 - seg(t, 900, 1200)), { prof: (q) => 0.24 + q * 0.76, over: true }); for (let i = 0; i < 24; i++) { const [a, b] = pts[Math.floor(hash(i * 3) * 26)]; tw(x, a + (hash(i) - 0.5) * 9, b + (hash(i * 7) - 0.5) * 8, 4 + hash(i) * 5, i % 4 ? '#ffffff' : '#ffe9a0', f * (1 - seg(t, 900, 1200)), t / 300 + i); } }
      const [hx, hy] = pts[26], k = easeInOut(seg(t, 470, 700)); B(x, c, 'm3ryukao', lerp(hx, 128, k), lerp(hy, 56, k), lerp(46, 84, k) * pop(t, 0), { t, a: f, sx: (k > 0.5 || sin(a1) < 0 ? 1 : -1) * (hasBody(c) && k <= 0.5 ? -1 : 1), sy: 1, r: k < 1 ? 0.12 * cos(a1) * (1 - k) : 0 });
    },
    f(x, t, c) {
      const f = fin(t, c, 260); for (let i = 0; i < 36; i++) { const s0 = 400 + hash(i * 3) * 640, u = seg(t, s0, s0 + 300), T = c.T[i % c.T.length], big = i % 7 === 0, ex = i % 3 ? T.x + (hash(i * 7) - 0.5) * 74 : hash(i * 11) * 256, ey = i % 3 ? T.y + 14 + hash(i * 5) * 16 : 96 + hash(i * 5) * 44, sx = 128 + (ex - 128) * 0.45 - 44, sy = 26 + hash(i) * 24; if (u <= 0) continue; if (u < 1) { const e = easeIn(u), px = lerp(sx, ex, e), py = lerp(sy, ey, e), q = Math.max(0, e - 0.34); const cc = ['#ffe9a0', '#a8d8ff', '#e0b8ff'][i % 3]; line(x, `M${lerp(sx, ex, q)} ${lerp(sy, ey, q)}L${px} ${py}`, cc, big ? 5 : 2.6, 0.55); line(x, `M${lerp(sx, ex, q + (e - q) * 0.4)} ${lerp(sy, ey, q + (e - q) * 0.4)}L${px} ${py}`, '#ffffff', big ? 2.4 : 1.2, 0.9); if (big || i % 2) P(x, 'star', px, py, (big ? 19 : 11) * (0.5 + e * 0.5), { c: cc, r: u * 6 }); } else { const v = seg(t, s0 + 300, s0 + 520); if (v < 1) { ring(x, ex, ey, 3 + v * (big ? 26 : 14), '#fff2b0', (1 - v) * f, { sy: 0.4 }); tw(x, ex, ey - 2, (big ? 15 : 9) * (1 - v), '#ffffff', (1 - v) * f, v); } } } impact(x, t, c, imp(c));
    },
  }],

  // ───────────── 白夜と極夜 ─────────────
  // 白が 左から ガブリ、黒が 右から ガブリ
  nu_futago_1: ['turnbite', 'purple', { bg: 'm3futago', mini: true, h: 380, r: 27, bits: 'star', bc: '#d8e0ff' }, {
    u(x, t, c) { bg(x, t, c); const e = pop(t, 0), f = fin(t, c), k = seg(t, 150, c.hit), k2 = seg(t, 330, c.hit + 200); B(x, c, null, 128, 56, 84 * e, { t, a: f }); if (!c.foe && !bodyOn(c)) { P(x, 'm3shiro', 46, 58, 66 * e, { a: f * (1 - k * 0.8 + seg(t, c.hit + 260, c.hit + 420) * 0.8) }); P(x, 'm3kuro', 210, 58, 66 * e, { a: f * (1 - k2 * 0.8 + seg(t, c.hit + 400, c.hit + 560) * 0.8), sx: -1 }); } },
    f(x, t, c) {
      const p = c.C, f = fin(t, c); for (const [n, s, h, col] of [['m3shiro', -1, c.hit, '#ffffff'], ['m3kuro', 1, c.hit + 200, '#8a6aff']]) { const u = easeIn(seg(t, h - 190, h)), v = seg(t, h + 40, h + 260); if (u <= 0 || v >= 1) continue; const [ax, ay] = from(c, 128 + s * 84, 56), px = lerp(ax, p.x + s * 12, u) + s * v * 34, py = lerp(ay, p.y - 6, u) - v * 12; ribbon(x, [0, 0.33, 0.66, 1].map((q) => [lerp(ax, px, q), lerp(ay, py, q) + sin(q * PI) * -9]), 22, [col, col, '#ffffff'], (1 - v) * 0.5, { prof: (q) => q }); P(x, n, px, py, 46 + u * 12, { sx: -s, a: 1 - v }); const w = seg(t, h - 20, h + 140); for (const q of [-1, 1]) for (let i = -1; i < 2; i++) fill(x, `M${p.x + i * 11 - 4} ${p.y + q * lerp(30, 5, w)}L${p.x + i * 11 + 4} ${p.y + q * lerp(30, 5, w)}L${p.x + i * 11} ${p.y + q * (lerp(30, 5, w) - 13)}Z`, s < 0 ? '#ffffff' : '#c8b0ff', (1 - v) * w); } impact(x, t, c, imp(c)); void f;
    },
  }],
  // 白い 息と 黒い 息が、ねじり合いながら 進む
  nu_futago_2: ['twinbreath', 'purple', { bg: 'm3futago', h: 520, len: 1300, r: 34, bits: 'shard', bc: '#d0d0ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), e = pop(t, 0), q = sin(seg(t, 60, 300) * PI); B(x, c, null, 128, 54, 96 * e, { t, a: f }); if (!c.foe && !bodyOn(c)) { P(x, 'm3shiro', 50 - q * 7, 50, 74 * e, { a: f, r: -q * 0.18 }); P(x, 'm3kuro', 206 + q * 7, 50, 74 * e, { a: f, sx: -1, r: q * 0.18 }); } },
    f(x, t, c) {
      const f = fin(t, c), p = c.C; for (const [s, col, h] of [[-1, ['#ffc84a', '#fff0c0', '#ffffff'], 0], [1, ['#2a1060', '#7a4ae0', '#d8c0ff'], 60]]) { const [ax, ay] = from(c, 128 + s * 54, 50), u = easeOut(seg(t, 260 + h, c.hit + h)), v = seg(t, c.hit + 260 + h, c.hit + 520 + h); if (u <= 0 || v >= 1) continue; const pts = []; for (let k = 0; k <= 22; k++) { const q = lerp(v, u, k / 22); pts.push([lerp(ax, p.x, q) + sin(q * 11 - t / 70) * 15 * s * sin(q * PI), lerp(ay, p.y + 8, q) + cos(q * 11 - t / 70) * 6 * s]); } ribbon(x, pts, 27, col, f * 0.9, { prof: (q) => 0.3 + q * 0.7, over: true }); for (let k = 0; k < 9; k++) { const [a, b] = pts[Math.floor(hash(k * 3 + s) * 22)]; tw(x, a + (hash(k) - 0.5) * 22, b + (hash(k * 5) - 0.5) * 22, 8, s < 0 ? '#fff2b0' : '#c8a8ff', f * 0.9, t / 160 + k); } } impact(x, t, c, imp(c)); if (c.all) c.T.forEach((q, i) => { const w = seg(t, c.hit + 40 + i * 30, c.hit + 460 + i * 30); if (w > 0 && w < 1) { ring(x, q.x - 5, q.y, 6 + w * 30, '#fff2b0', 1 - w); ring(x, q.x + 5, q.y, 6 + w * 30, '#9a6aff', 1 - w); } });
    },
  }],
  // 大きな 昼と夜の 盤が ぐるんと 半回転。白と 黒が 入れかわる
  nu_futago_3: ['dayturn', 'purple', { bg: 'm3futago', h: 580, len: 1360, i: 'bigstar', ic: '#ffffff', rise: 'star', rc: '#ffe06a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), e = pop(t, 0, 260), [cx, cy] = from(c, 128, 60), k = back(seg(t, 230, 640)), r = k * PI, R = (c.foe ? 46 : 52) * e; x.save(); x.translate(cx, cy); glow(x, 0, 0, R * 1.5, '#e8e0ff', 0.6 * f); x.rotate(r); x.globalAlpha = f * 0.95; const half = (a0, a1, col) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, Math.max(0.1, R), a0, a1); x.closePath(); x.fill(); }; half(PI / 2, PI * 1.5, '#aee0ff'); half(-PI / 2, PI / 2, '#1c1850'); x.globalAlpha = 1; for (let i = 0; i < 12; i++) { const b = i / 12 * TAU; line(x, `M${cos(b) * R * 0.88} ${sin(b) * R * 0.88}L${cos(b) * R} ${sin(b) * R}`, '#ffe9a0', i % 3 ? 1.2 : 2.6, f); } line(x, `E0 0 ${R} ${R}`, '#ffd86a', 2.6, f); for (let i = 0; i < 7; i++) tw(x, R * (0.24 + hash(i) * 0.5), (hash(i * 3) - 0.5) * R * 1.2, 5, '#ffffff', f, i); for (const [n, s] of [['m3taiyou', -1], ['m3tsuki', 1]]) { x.save(); x.translate(s * R * 0.52, 0); x.rotate(-r); P(x, n, 0, 0, R * 0.6, { a: f }); x.restore(); } x.restore();
      if (!c.foe) { const S = 62 * e; if (bodyOn(c)) B(x, c, null, 128, 60, 92 * pop(t, 480, 240), { t, a: f * seg(t, 480, 600) }); else for (const [n, a0] of [['m3shiro', PI], ['m3kuro', 0]]) { const b = a0 + r, px = cx + cos(b) * 86, py = cy + 6 + sin(b) * 26; P(x, n, px, py, S * (1 + sin(b) * 0.16), { a: f, sx: cos(b) < 0 ? 1 : -1 }); } }
    },
    f(x, t, c) { const f = fin(t, c); c.A.forEach((p) => { for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 14; k++) { const q = k / 14, b = q * 5 + t / 170 + (s > 0 ? PI : 0); pts.push([p.x + cos(b) * 19, p.y + 18 - q * 52 * seg(t, c.hit - 100, c.hit + 220)]); } ribbon(x, pts, 7, s < 0 ? ['#ffd86a', '#fff6d8', '#ffffff'] : ['#5a2ad0', '#a88aff', '#f0e0ff'], f * seg(t, c.hit - 100, c.hit + 60) * 0.85); } }); heal(x, t, c); },
  }],
  // 2ひきが 輪に なる → 輪の 中で 太陽と 月が かさなる → 白と 黒の 光の 柱
  nu_futago_4: ['eclipsering', 'purple', { bg: 'm3futago', ba: 0.96, h: 650, len: 1400, r: 50, bits: 'star', bc: '#e8d8ff', dust: '#d8d0f0' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c, 320), [cx, cy] = c.foe ? [c.F.x, c.F.y] : [128, 50], e = pop(t, 0, 260), m = easeInOut(seg(t, 160, 520)), ec = seg(t, 480, 600) * f; fill(x, 'R-10 -10 276 170 0', '#0c0828', ec * 0.6); if (ec > 0) { glow(x, cx, cy, 78, '#ffe0a0', ec * 0.75); rays(x, cx, cy, 128, '#fff0d0', ec * 0.6, { r: t / 1700, n: 22 }); } const d = lerp(74, 0, m); P(x, 'm3taiyou', cx - d, cy, 46 * e, { a: f, r: t / 900 }); P(x, 'm3tsuki', cx + d, cy, 37 * e, { a: f * (1 - ec * 0.96) }); if (ec > 0) { fill(x, `E${cx} ${cy} 15.4 15.4`, '#0a0620', ec); line(x, `E${cx} ${cy} 16 16`, '#fff2c0', 1.8, ec); }
      B(x, c, 'm3wa', cx, cy, 104 * e, { t, a: f, r: bodyOn(c) ? 0 : t / 420 }); if (c.foe) for (let i = 0; i < 2; i++) { const b = t / 300 + i * PI; ribbon(x, Array.from({ length: 9 }, (_, k) => [cx + cos(b - (8 - k) * 0.24) * 48, cy + sin(b - (8 - k) * 0.24) * 40]), 12, i ? ['#2a1060', '#6a4ad0', '#c8b0ff'] : ['#ffd86a', '#fff6d8', '#ffffff'], f * 0.85, { prof: (q) => q }); }
    },
    f(x, t, c) {
      const p = c.C, f = fin(t, c, 320), [cx, cy] = c.foe ? [c.F.x, c.F.y] : [128, 50], u = easeIn(seg(t, 540, c.hit)), v = seg(t, c.hit + 260, c.hit + 560), W2 = c.all && !c.foe ? 62 : 34, by = 150; if (u > 0 && v < 1) for (const [s, col, core] of [[-1, '#ffe9a0', '#ffffff'], [1, '#3a1a90', '#9a70ff']]) { const w = W2 * (0.3 + u * 0.7) * (1 - v), y1 = lerp(cy, by, u); fill(x, `M${cx} ${cy}L${cx + s * 7} ${cy}L${p.x + s * w} ${y1}L${p.x} ${y1}Z`, col, 0.72 * (1 - v)); fill(x, `M${cx + s} ${cy}L${cx + s * 4} ${cy}L${p.x + s * w * 0.6} ${y1}L${p.x + s * w * 0.14} ${y1}Z`, core, 0.62 * (1 - v)); } for (let i = 0; i < 4; i++) { const q = seg(t, c.hit + i * 70, c.hit + 520 + i * 70); if (q > 0 && q < 1) ring(x, p.x, p.y + 12, 10 + easeOut(q) * 104, i % 2 ? '#8a5aff' : '#fff0b0', (1 - q) * 0.95, { sy: 0.42 }); } impact(x, t, c, imp(c)); for (let i = 0; i < 18; i++) { const q = seg(t, c.hit + hash(i) * 200, c.hit + 520 + hash(i) * 200); if (q > 0 && q < 1) P(x, i % 2 ? 'star' : 'm3kajiri', p.x + (hash(i * 3) - 0.5) * W2 * 2.6, lerp(p.y + 22, p.y - 60, easeOut(q)), 12, { a: sin(q * PI) * f, r: q * 6, c: '#fff2b0' }); }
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
  nu_tori_1: ['nushi_tori', '虹色の羽1本'], nu_tori_2: ['nushi_tori', '大きなつばさ'], nu_tori_3: ['nushi_tori', '顔（歌う）と、頭の羽'], nu_tori_4: ['nushi_tori', '全身（飛ぶ姿）と、虹の尾'],
  nu_kujira_1: ['nushi_kujira', '頭の上の、しおをふく所'], nu_kujira_2: ['nushi_kujira', '骨の尾びれ'], nu_kujira_3: ['nushi_kujira', '正面の大きな口と、中の星空'], nu_kujira_4: ['nushi_kujira', '全身（飛び上がる）'],
  nu_robo_1: ['nushi_robo', 'ばねでのびるうで'], nu_robo_2: ['nushi_robo', 'ショベルと船のうでが合わさった大きな盾'], nu_robo_3: ['nushi_robo', '5色のエンジン'], nu_robo_4: ['nushi_robo', '5つの乗り物（胸＝消防車・足＝電車・背中とかぶと＝飛行機・右うで＝ショベルカー・左うで＝船）'],
  nu_ryu_1: ['nushi_ryu', 'ひげの先の流れ星'], nu_ryu_2: ['nushi_ryu', '全身と、3枚の短冊'], nu_ryu_3: ['nushi_ryu', '丸く巻いた尾'], nu_ryu_4: ['nushi_ryu', '全身（輪をえがく）と、顔'],
  nu_futago_1: ['nushi_futago', '白い竜と黒い竜の、口'], nu_futago_2: ['nushi_futago', '白い竜と黒い竜の、口（息）'], nu_futago_3: ['nushi_futago', '昼と夜の盤と、入れかわる2ひき'], nu_futago_4: ['nushi_futago', '輪になった全身と、真ん中の太陽と月'],
};
const HEAVY = { nu_ginga_4: 'blast', nu_okami_4: 'drive', nu_kame_3: 'drop', nu_kagami_4: 'blast', nu_kujira_4: 'drop', nu_robo_4: 'drive', nu_ryu_3: 'blast', nu_ryu_4: 'blast', nu_futago_4: 'blast' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M3)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: row.mini ? 1080 : 1340, ...row }, lg: !row.mini, legend: !row.mini, M: withStar(M, M3_STAR[id][0]) });
export const m3Def = (id) => (typeof id === 'string' && (DEF.get(id) || DEF.get(NUSHI_ABILITIES[id]?.fxAs))) || null;
export const m3Ids = () => [...DEF.keys()];
