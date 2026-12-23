// 第4部 第3章 第1幕 B班: 谷の 魔物 6しゅの 自分だけの 技（m14_〜）・ガブロク（m14g_〜）・フエフキン（m14p_〜）の えんしゅつ
// （絵だけ。しくみは skfx-m3.js と おなじ … どの 技も 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・景色は 3つ: 霧の 谷（m4tani）・大倉（m4kura）・屋根うら（m4yane）
// ・フエフキンの「曲を吹き始める」は 曲ごとに ちがう 絵（m14p_song_march・_lull・_dance。shared/battle-c14a.js が ev.fxAs で わたす）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, mixHex, fill, line,
  glow, rays, ring, ribbon, scatter, P, bg, tw, mist, allies, impact, over, COL,
} from './skfx-k1-kit.js';
import { slashAt } from './skfx-k1-foe.js';
import './skfx-m4-props.js';
import { B, hasBody } from './skfx-m1-body.js';
import { withStar } from './skfx-m1.js';

const fin = (t, c, d = 260) => 1 - seg(t, c.len - d, c.len - 20);
const imp = (c, o = {}) => ({ r: c.row.r, bits: c.row.bits, bc: c.row.bc, dust: c.row.dust, ...o });
const mark = (x, t, c) => { if (c.row.o) over(x, t, c, c.row.o, { at: c.hit + (c.pops - 1) * 200 + 60, c: c.row.oc, spin: c.row.ospin, up: 24 }); };
const heal = (x, t, c, o = {}) => allies(x, t, c, { icon: c.row.i, ic: c.row.ic, rise: c.row.rise, rc: c.row.rc, ...o });
const pop = (t, a, d = 200) => Math.max(0.001, back(seg(t, a, a + d)));
const from = (c, x, y) => (c.foe ? [c.F.x, c.F.y] : [x, y]);
// 右むきに 出す（小物は 右むき・細かい 絵は 左むき なので、うらがえす）
const BR = (x, c, name, cx, cy, size, o = {}) => B(x, c, name, cx, cy, size, hasBody(c) ? { ...o, sx: -(o.sx ?? 1), sy: o.sy ?? 1 } : o);
// 飛んで いく・転がって いく 体: 敵が 使う 時も その 魔物の 細かい 絵で（まだ 無い 時は 小物）。絵は 左むき なので、右むきの 時は sx を うらがえす
const Q = (x, c, name, cx, cy, size, o = {}) => { const k = c.fly || (c.fly = { ...c, foe: false, body: undefined }); k.sp = c.sp; B(x, k, name, cx, cy, size, hasBody(k) ? { ...o, sx: -(o.sx ?? 1), sy: o.sy ?? 1 } : o); };
const NOTE = ['#ff6ab0', '#ffb03a', '#ffe04a', '#5ad88a', '#4ab8ff', '#b07aff'];
// 楽譜の 帯（5本の 線が うねる）と 音符
const stave = (x, t, pts, a, o = {}) => { for (let k = -2; k < 3; k++) { let d = ''; pts.forEach(([px, py], i) => { d += `${i ? 'L' : 'M'}${px} ${py + k * (o.g ?? 3.4)}`; }); line(x, d, o.c || '#fff0c8', 1, a * 0.85); } for (let i = 0; i < (o.n ?? 5); i++) { const u = (t / (o.ms || 1100) + i / (o.n ?? 5)) % 1, j = Math.min(pts.length - 1, Math.floor(u * pts.length)); P(x, 'm4onpu', pts[j][0], pts[j][1] - 3 + sin(t / 120 + i) * 2, o.s || 15, { a: a * sin(u * PI) ** 0.6, c: NOTE[i % 6] }); } };
const wave = (x0, y0, x1, y1, t, n = 22, h = 9) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [lerp(x0, x1, u), lerp(y0, y1, u) + sin(u * 7 - t / 170) * h * sin(u * PI)]; });
// うず巻きの 目
const daze = (x, cx, cy, t, a, s = 12) => { for (const k of [-1, 1]) P(x, 'spiral', cx + k * s * 0.8, cy, s, { a, r: k * t / 160, c: '#f0c8ff' }); };

export const M4 = {
  // ───────────── おさらくん ─────────────
  // くるくる 回って ぶつかる → カチャーン
  m14_pl_spin: ['platespin', 'blue', { bg: 'm4tani', mini: true, h: 460, r: 30, bits: 'star', bc: '#d8e8ff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 200) B(x, c, 'm4sara', 48, 58, 74 * pop(t, 0), { t, a: 1 - seg(t, 150, 200) }); if (t > c.hit + 120) B(x, c, 'm4sara', 48, 58, 74 * pop(t, c.hit + 120), { t, a: fin(t, c) }); },
    f(x, t, c) {
      const p = c.C, [ax, ay] = from(c, 48, 58), u = easeIn(seg(t, 170, c.hit)), v = seg(t, c.hit, c.hit + 330); if (t > 150 && v < 1) { const px = v ? p.x - v * 60 : lerp(ax, p.x, u), py = v ? p.y - sin(v * PI) * 46 : lerp(ay, p.y, u) - sin(u * PI) * 30, sq = Math.abs(cos(t / 42)); ribbon(x, [0, 0.33, 0.66, 1].map((q) => [lerp(lerp(ax, p.x, Math.max(0, u - 0.4)), px, q), lerp(lerp(ay, p.y, Math.max(0, u - 0.4)), py, q)]), 24, COL.blue, 0.55 * (1 - v), { prof: (q) => q }); Q(x, c, 'm4sara', px, py, 44, { sx: 0.22 + sq * 0.78, r: t / 260, a: 1 - v ** 2 }); for (let i = 0; i < 2; i++) ring(x, px, py, 20 + i * 5, '#ffffff', 0.5 * (1 - v), { sy: 0.4 }); }
      impact(x, t, c, imp(c));
    },
  }],
  // ふきんで きゅっきゅ → お皿が ぴかーん
  m14_pl_shine: ['polish', 'cyan', { bg: 'm4tani', h: 560, len: 1320, i: 'shield', rise: 'star', rc: '#ffffff' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 63), e = pop(t, 0); if (t > c.hit - 80) rays(x, cx, cy, 104, '#e8fbff', 0.5 * f * seg(t, c.hit - 80, c.hit + 80), { r: t / 1900, n: 18 }); B(x, c, 'm4sara', cx, cy, 76 * e, { t, a: f }); if (t < c.hit) P(x, 'm4fukin', cx + sin(t / 52) * 25, cy - 4 + cos(t / 104) * 14, 42, { r: sin(t / 52) * 0.2, a: seg(t, 60, 140) }); for (let i = 0; i < 5; i++) { const s = seg(t, 120 + i * 80, 460 + i * 80); if (s > 0 && s < 1) fill(x, `E${cx + (hash(i) - 0.5) * 60} ${cy + 8 - s * 34} ${3 + hash(i * 3) * 4} ${3 + hash(i * 3) * 4}`, '#ffffff', (1 - s) * 0.75); } const g = seg(t, c.hit - 40, c.hit + 300); if (g > 0 && g < 1) tw(x, cx + 20, cy - 24, 34 * sin(g * PI), '#ffffff', 1, g * 1.6);
    },
    f(x, t, c) { heal(x, t, c); },
  }],

  // ───────────── きりわらべ ─────────────
  // 霧の 手が するする のびて、おでこに ぴとっ
  m14_ms_touch: ['coldpat', 'cyan', { bg: 'm4tani', mini: true, h: 500, r: 28, bits: 'star', bc: '#d8f4ff' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm4kiri', 46, 58 + sin(t / 210) * 2, 76 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) {
      const p = c.C, [ax, ay] = from(c, 64, 62), u = easeInOut(seg(t, 130, c.hit - 20)), v = seg(t, c.hit + 260, c.hit + 480), a = 1 - v; if (u > 0 && a > 0) { const px = lerp(ax, p.x, u), py = lerp(ay, p.y - 26, u) - sin(u * PI) * 26 + (t > c.hit - 90 ? sin(seg(t, c.hit - 90, c.hit + 60) * PI) * 13 : 0); for (let i = 0; i < 9; i++) { const q = i / 9; mist(x, lerp(ax, px, q), lerp(ay, py, q) - sin(q * PI) * 13, 9 + q * 3, '#dff0ff', 0.55 * a, i); } glow(x, px, py, 22, '#a8e4ff', 0.6 * a); P(x, 'm4te', px, py, 36, { a, r: c.foe ? PI * 0.9 : 2.5 + sin(t / 90) * 0.12 }); }
      const w = seg(t, c.hit, c.hit + 420); if (w > 0 && w < 1) for (let i = 0; i < 6; i++) { const b = i / 6 * TAU; line(x, `M${p.x} ${p.y}L${p.x + cos(b) * 34 * easeOut(w)} ${p.y + sin(b) * 28 * easeOut(w)}`, '#e8faff', 2.4, 1 - w); } impact(x, t, c, imp(c));
    },
  }],
  // 「もういいかい」霧の 中から 目が のぞく → ばあっ
  m14_ms_hide: ['peekmist', 'white', { bg: 'm4tani', h: 620, len: 1380, r: 34, bits: 'm4kona', o: ['spiral'], oc: '#d8ecff', ospin: true }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); B(x, c, 'm4kiri', 128, 64, 70 * pop(t, 0), { t, a: (1 - seg(t, 150, 300)) + seg(t, c.hit - 40, c.hit + 60) * f }); },
    f(x, t, c) {
      const f = fin(t, c, 360), k = seg(t, 90, 380) * (1 - seg(t, c.hit + 60, c.hit + 460)); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, px = 128 + s * lerp(180, hash(i * 3) * 116, easeOut(seg(t, 60 + hash(i) * 160, 460))) + sin(t / 400 + i) * 6, py = 26 + hash(i * 7) * 112; mist(x, px, py, 32 + hash(i) * 12, i % 3 ? '#f4faff' : '#c8dcf4', k * 0.8, i); }
      [[74, 60, 330], [180, 48, 410], [124, 92, 490]].forEach(([ex, ey, s0]) => { const q = seg(t, s0, s0 + 60) * (1 - seg(t, s0 + 130, s0 + 190)); if (q > 0) for (const s of [-1, 1]) { fill(x, `E${ex + s * 6} ${ey} 3.4 ${4.2 * q}`, '#3a4a7a', q); fill(x, `E${ex + s * 6 - 1} ${ey - 1.4} 1 1.2`, '#ffffff', q); } });
      for (let i = 0; i < 3; i++) { const v = seg(t, c.hit - 40 + i * 70, c.hit + 440 + i * 70); if (v > 0 && v < 1) ring(x, c.C.x, c.C.y, 10 + easeOut(v) * 110, '#d8f0ff', (1 - v) * 0.9, { sy: 0.5 }); } impact(x, t, c, imp(c)); mark(x, t, c); void f;
    },
  }],

  // ───────────── からぶくろ ─────────────
  // 大きな 口へ、元気の 光が ごごごーっと 吸いこまれる
  m14_sk_suck: ['bigsuck', 'purple', { bg: 'm4kura', mini: true, h: 420, r: 26, bits: 'star', bc: '#e8c8ff' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 120, 300) * (1 - seg(t, 760, 900)); BR(x, c, 'm4fukuro', 48, 64, 66 * pop(t, 0), { t, a: fin(t, c), sx: 1 + q * 0.12 + sin(t / 34) * 0.02 * q, sy: 1 + q * 0.06 }); },
    f(x, t, c) {
      const p = c.C, f = fin(t, c), [ax, ay] = from(c, 50, 68), k = seg(t, 150, 300) * (1 - seg(t, 800, 950)); if (k > 0) { for (const [w, col, a] of [[24, '#b070ff', 0.2], [13, '#e0b0ff', 0.26]]) fill(x, `M${ax} ${ay - 3}L${p.x} ${p.y - w}Q${p.x + 14} ${p.y} ${p.x} ${p.y + w}L${ax} ${ay + 3}Z`, col, a * k); for (let i = 0; i < 34; i++) { const v = (t / 420 + hash(i)) % 1, e = easeIn(v), off = (1 - e) * (hash(i * 3) - 0.5) * 52; tw(x, lerp(p.x, ax, e), lerp(p.y, ay, e) + off, 5 + hash(i) * 6, i % 3 ? '#ffe0ff' : '#a8f0b0', k * sin(v * PI), v * 4); } for (let i = 0; i < 3; i++) { const v = (t / 500 + i / 3) % 1; ring(x, lerp(p.x, ax, easeIn(v)), lerp(p.y, ay, easeIn(v)), (1 - v) * 24 + 3, '#d8a8ff', k * 0.7, { sy: 1.2 }); } } impact(x, t, c, imp(c)); void f;
    },
  }],
  // ぎゅっと しぼんで、ぼふーーっ。粉の 吹雪
  m14_sk_puff: ['flourstorm', 'gold', { bg: 'm4kura', h: 560, len: 1360, r: 32, bits: 'm4kona', dust: '#ffffff', o: ['downarrow'], oc: '#ffb0a0' }, {
    u(x, t, c) { bg(x, t, c); const q = easeIn(seg(t, 160, 380)), r = back(seg(t, 380, 520)); B(x, c, 'm4fukuro', 128, 60, 80 * pop(t, 0), { t, a: fin(t, c), sx: 1 + (q - r) * 0.26, sy: 1 - (q - r) * 0.34 }); },
    f(x, t, c) {
      const f = fin(t, c), [ax, ay] = from(c, 128, 62); for (let i = 0; i < 40; i++) { const s0 = 380 + hash(i * 3) * 330, u = seg(t, s0, s0 + 620), tx = c.all ? hash(i * 7) * 270 - 7 : c.C.x + (hash(i * 7) - 0.5) * 120, ty = c.C.y + (hash(i * 5) - 0.5) * 50; if (u > 0 && u < 1) P(x, 'm4kona', lerp(ax, tx, easeOut(u)) + sin(u * 9 + i) * 8, lerp(ay, ty, easeOut(u)), 16 + u * 32, { a: (1 - u) * 0.85 * f, r: u * 3 + i }); } for (let i = 0; i < 26; i++) { const v = (t / 640 + hash(i)) % 1; line(x, `M${hash(i * 9) * 290 - v * 60} ${v * 150 - 5}L${hash(i * 9) * 290 - v * 60 - 7} ${v * 150 + 4}`, '#fffaf0', 1.5, 0.75 * seg(t, 420, 560) * f); } impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],

  // ───────────── つられネズミ ─────────────
  // 笛の 音に つられて、列に なって トコトコ → がぶ・がぶ・がぶ
  m14_mo_parade: ['micemarch', 'orange', { bg: 'm4kura', h: 440, len: 1240, r: 26, bits: 'star', bc: '#ffe0a8' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); stave(x, t, wave(-10, 30, 266, 24, t), 0.8 * f * seg(t, 0, 160), { n: 6 }); BR(x, c, 'm4nezu', 44, 66 - Math.abs(sin(t / 80)) * 4, 70 * pop(t, 0), { t, a: f }); },
    f(x, t, c) {
      const p = c.C, [ax, ay] = from(c, 40, 88), n = Math.max(3, c.pops) + 2, fl = p.x < ax ? -1 : 1; for (let i = 0; i < n; i++) { const h = c.hit + i * 200, u = seg(t, h - 420, h), v = seg(t, h, h + 300); if (u <= 0 || v >= 1) continue; const px = v ? p.x + fl * v * 62 : lerp(ax, p.x, u), py = (v ? p.y + v * 18 : lerp(ay, p.y + 4, u)) - Math.abs(sin((u + v) * 13)) * 8; if (v < 0.4) mist(x, px - fl * 14, py + 10, 6, '#f0d8b0', 0.5, i); Q(x, c, 'm4nezu', px, py, 30, { sx: fl, a: 1 - v ** 2, r: sin(u * 26) * 0.1 }); } impact(x, t, c, imp(c));
    },
  }],
  // みんなの 足が 勝手に ステップ
  m14_mo_dance: ['stepstep', 'pink', { bg: 'm4kura', h: 540, len: 1340, i: 'm4kutsu', ic: '#ff6ab0', rise: 'note', rc: '#ffe06a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 66), b = sin(t / 105); stave(x, t, wave(-10, 26, 266, 32, t, 24, 12), 0.85 * f, { n: 7, s: 17 }); B(x, c, 'm4nezu', cx + b * 16, cy - Math.abs(b) * 9, 68 * pop(t, 0), { t, a: f, r: b * 0.16, sx: b > 0 ? 1 : -1 }); if (!c.foe) for (const s of [-1, 1]) Q(x, c, 'm4nezu', cx + s * 82 - b * 12, cy + 14 - Math.abs(cos(t / 105)) * 8, 44 * pop(t, 90), { a: f, r: -b * 0.16, sx: -s });
      for (let i = 0; i < 4; i++) { const col = NOTE[i], w = 24 + i * 22; fill(x, `M${36 + i * 62} -8L${36 + i * 62 + b * 26 - w * 0.5} 150L${36 + i * 62 + b * 26 + w * 0.5} 150Z`, col, 0.1 * f); }
    },
    f(x, t, c) { heal(x, t, c); },
  }],

  // ───────────── おさじ兵 ─────────────
  // 大きな おさじが 下から ひょいっ。くるりん ぽーい
  m14_sp_scoop: ['bigscoop', 'gold', { bg: 'm4kura', mini: true, h: 500, r: 30, bits: 'star', bc: '#ffe8a8', o: ['crack'], oc: '#ffd0a0' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm4saji', 46, 58, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) {
      const p = c.C, u = easeInOut(seg(t, 160, c.hit - 60)), v = easeOut(seg(t, c.hit - 60, c.hit + 120)), a = seg(t, 160, 230) * (1 - seg(t, c.hit + 260, c.hit + 440)); if (a > 0) { P(x, 'm4ohsaji', p.x + lerp(-74, -12, u) - v * 8, p.y + lerp(26, 20, u) - v * 46, 76, { a, r: lerp(0.3, -0.5, v) - 0.7 }); for (let i = 0; i < 3; i++) { const q = 26 + i * 9; line(x, `M${p.x - q} ${p.y + 18}Q${p.x - q * 0.5} ${p.y - 30 - i * 6} ${p.x + 18} ${p.y - 40 - i * 7}`, '#fff2c8', 2, v * a * 0.8); } } impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],
  // 大なべが かたむいて、あつあつ スープが ざっぱーん
  m14_sp_soup: ['soupsplash', 'orange', { bg: 'm4kura', h: 600, len: 1380, r: 34, bits: 'leaf', bc: '#8ae06a', dust: '#fff0d8' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); BR(x, c, 'm4saji', 40, 62, 76 * pop(t, 0), { t, a: f }); },
    f(x, t, c) {
      const f = fin(t, c), [ax, ay] = from(c, 150, 24), k = easeInOut(seg(t, 240, 440)), px = c.foe ? ax : 150, py = c.foe ? Math.max(24, ay - 20) : 26; for (let i = 0; i < 9; i++) { const v = (t / 700 + hash(i)) % 1; mist(x, px + (hash(i * 3) - 0.5) * 50, py - 12 - v * 26, 7 + v * 9, '#ffffff', 0.4 * (1 - v) * f, i); }
      const s = easeIn(seg(t, 380, c.hit)), v = seg(t, c.hit, c.hit + 560), W2 = c.all ? 104 : 46, by = c.C.y + 20; if (s > 0 && v < 1) { const y1 = lerp(py, by, s); fill(x, `M${px - 16} ${py}L${px + 10} ${py}Q${px + 6} ${(py + y1) / 2} ${c.C.x + W2 * 0.5} ${y1}L${c.C.x - W2 * 0.5} ${y1}Q${px - 18} ${(py + y1) / 2} ${px - 16} ${py}Z`, '#ff8a2a', 0.9 * (1 - v)); fill(x, `M${px - 9} ${py}L${px + 1} ${py}Q${px} ${(py + y1) / 2} ${c.C.x + W2 * 0.22} ${y1}L${c.C.x - W2 * 0.26} ${y1}Q${px - 10} ${(py + y1) / 2} ${px - 9} ${py}Z`, '#ffd06a', 0.85 * (1 - v)); } if (v > 0 && v < 1) { fill(x, `E${c.C.x} ${by} ${W2 * (0.4 + easeOut(v) * 0.9)} ${9 + v * 9}`, '#ff9a3a', (1 - v) * 0.8); for (let i = 0; i < 11; i++) { const b = -PI + i / 10 * PI, q = easeOut(v) * (30 + hash(i) * 34); fill(x, `E${c.C.x + cos(b) * q * W2 / 46} ${by + sin(b) * q + v * v * 40} ${5 * (1 - v)} ${7 * (1 - v)}`, i % 2 ? '#ffb04a' : '#ff7a2a', 1 - v); } }
      P(x, 'm4nabe', px, py, 54 * pop(t, 90), { r: -k * 0.95, a: f }); impact(x, t, c, imp(c)); for (let i = 0; i < 8; i++) { const w = seg(t, c.hit + 80 + i * 40, c.hit + 620 + i * 40); if (w > 0 && w < 1) mist(x, c.C.x + (hash(i) - 0.5) * W2 * 1.4, by - w * 50, 8 + w * 12, '#ffffff', (1 - w) * 0.6, i); }
    },
  }],

  // ───────────── ころがりダル ─────────────
  // ゴロゴロゴロ… 端から 端まで ひいて いく
  m14_br_roll: ['barrelroll', 'orange', { bg: 'm4kura', h: 520, len: 1320, r: 34, bits: 'rock', bc: '#c89058', dust: '#f0d8b0' }, {
    u(x, t, c) { bg(x, t, c); if (t < 190) B(x, c, 'm4taru', 34, 60, 74 * pop(t, 0), { t, a: 1 - seg(t, 140, 190), r: seg(t, 60, 190) * 0.5 }); if (t > 960) B(x, c, 'm4taru', 214, 60, 74 * pop(t, 960), { t, a: fin(t, c), r: -0.2 * (1 - seg(t, 960, 1140)) }); },
    f(x, t, c) {
      const [ax, ay] = from(c, 30, 74), u = seg(t, 150, 900), by = c.C.y; if (u > 0 && u < 1) { const e = easeInOut(u), px = c.foe ? lerp(-34, 292, e) : lerp(ax, 296, e), py = (c.foe ? by - 4 : lerp(ay, by, Math.min(1, u * 2.4))) - Math.abs(sin(u * 15)) * 7; for (let i = 0; i < 7; i++) mist(x, px - 26 - i * 9, py + 16 - hash(i) * 8, 10 - i * 0.6, '#f0d8b0', 0.7 * (1 - i / 8), i + t / 90); for (let i = 0; i < 4; i++) line(x, `M${px - 32 - i * 6} ${py - 18 + i * 11}L${px - 62 - i * 9} ${py - 18 + i * 11}`, '#ffffff', 1.7, 0.7); Q(x, c, 'm4taru', px, py, 58, { r: e * 17 }); } impact(x, t, c, imp(c));
    },
  }],
  // ガタガタ… すっぽーーん！ ふたが とぶ
  m14_br_pop: ['lidpop', 'fire', { bg: 'm4kura', mini: true, h: 480, r: 32, bits: 'star', bc: '#ffe0a0', dust: '#fff0d8' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 90, 280) * (1 - seg(t, 280, 300)), r = seg(t, 290, 480); BR(x, c, 'm4taru', 46 + sin(t / 13) * 2.4 * q, 64, 78 * pop(t, 0), { t, a: fin(t, c), sx: 1 + q * 0.1 - sin(r * PI) * 0.12, sy: 1 - q * 0.14 + sin(r * PI) * 0.18 }); },
    f(x, t, c) {
      const p = c.C, [ax, ay] = from(c, 50, 40), u = seg(t, 280, c.hit), v = seg(t, c.hit, c.hit + 380), g = seg(t, 270, 470); if (g > 0 && g < 1) { ring(x, ax, ay, 6 + g * 30, '#fff2c8', 1 - g); for (let i = 0; i < 6; i++) { const b = -PI / 2 + (i - 2.5) * 0.36; mist(x, ax + cos(b) * g * 36, ay + sin(b) * g * 36, 8 + g * 7, '#fff6e4', (1 - g) * 0.8, i); } } if (u > 0 && v < 1) { const px = v ? p.x + v * 34 : lerp(ax, p.x, u), py = v ? p.y - sin(v * PI) * 38 + v * 30 : lerp(ay, p.y, u) - sin(u * PI) * 36; if (!v) ribbon(x, [0, 0.33, 0.66, 1].map((q) => { const w = Math.max(0, u - 0.36 * (1 - q)); return [lerp(ax, p.x, w), lerp(ay, p.y, w) - sin(w * PI) * 36]; }), 18, COL.gold, 0.7, { prof: (q) => q }); P(x, 'm4futa', px, py, 36, { r: (u + v) * 13, a: 1 - v ** 2 }); } impact(x, t, c, imp(c));
    },
  }],

  // ───────────── ガブロク ─────────────
  m14g_bite: ['bigteeth', 'gold', { bg: 'm4kura', h: 440, len: 1120, r: 40, bits: 'star', bc: '#fff6d0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, k = easeIn(seg(t, 200, c.hit)), a = seg(t, 180, 260) * (1 - seg(t, c.hit + 170, c.hit + 380)), S = 84; if (a > 0) { const y = p.y - S * lerp(0.95, 0.12, k) + sin(seg(t, c.hit, c.hit + 160) * PI * 3) * 3; glow(x, p.x, p.y, S * 0.6, '#b080d0', a * 0.45); P(x, 'm4ha', p.x, y, S, { a }); for (let i = 0; i < 3; i++) line(x, `M${p.x - 28 + i * 28} ${y - 40}L${p.x - 28 + i * 28} ${y - 62}`, '#ffffff', 2, a * (1 - k) * 0.8); } impact(x, t, c, imp(c)); const v = seg(t, c.hit, c.hit + 420); if (v > 0 && v < 1) for (const s of [-1, 1]) line(x, `M${p.x + s * 7} ${p.y - 20}L${p.x + s * 7} ${p.y + 20}`, '#ffffff', 4 * (1 - v), 1 - v); },
  }],
  m14g_tail: ['tailspin', 'pink', { bg: 'm4kura', h: 460, len: 1140, r: 36, bits: 'star', bc: '#ffd0d8' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, [ax, ay] = from(c, 128, 50), u = easeInOut(seg(t, 150, c.hit + 110)), a = 1 - seg(t, c.hit + 130, c.hit + 340); if (u > 0 && a > 0) { const pts = []; for (let i = 0; i <= 20; i++) { const q = i / 20, w = Math.max(0, u - (1 - q) * 0.34), b = lerp(PI * 1.1, -0.14 * PI, w), R = lerp(20, 1, 0) + q * Math.hypot(p.x - ax, p.y - ay) * 1.12; pts.push([ax + cos(b) * R * 1.1, ay + 10 + Math.abs(sin(b)) * R]); } ribbon(x, pts, 21, ['#d8788a', '#f0a8b0', '#ffe0e4'], a * 0.95, { over: true, prof: (q) => 1.1 - q * 0.75 }); } const s = t - c.hit; if (s > 0) slashAt(x, p.x, p.y, 110, 0.2, s, ['#8a3a4a', '#ff9ab0', '#ffffff']); impact(x, t, c, imp(c)); },
  }],
  m14g_burp: ['cheeseburp', 'green', { bg: 'm4kura', h: 600, len: 1360, r: 32, bits: 'm4chiizu', o: ['downarrow'], oc: '#d8f08a' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), [ax, ay] = from(c, 128, 58), q = seg(t, 60, 300) * (1 - seg(t, 300, 340)); ring(x, ax, ay + 6, 14 + q * 20 + sin(t / 26) * 2, '#d8f07a', q * 0.8); for (let i = 0; i < 34; i++) { const s0 = 300 + hash(i * 3) * 300, u = seg(t, s0, s0 + 640), tx = c.all ? hash(i * 7) * 270 - 7 : c.C.x + (hash(i * 7) - 0.5) * 100; if (u > 0 && u < 1) mist(x, lerp(ax, tx, easeOut(u)) + sin(u * 8 + i) * 7, lerp(ay, c.C.y + (hash(i) - 0.5) * 36, easeOut(u)), 12 + u * 22, i % 3 ? '#c8d84a' : '#f0e07a', (1 - u) * 0.62 * f, i); } for (let i = 0; i < 6; i++) { const u = seg(t, 330 + i * 50, 900 + i * 50); if (u > 0 && u < 1) P(x, 'm4chiizu', lerp(ax, (i + 0.5) / 6 * 256, u), lerp(ay, c.C.y, u) - sin(u * PI) * 26, 16, { r: u * 8 + i, a: 1 - u ** 3 }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m14g_crate: ['cratefall', 'orange', { bg: 'm4kura', h: 560, len: 1360, r: 36, bits: 'rock', bc: '#c89050', dust: '#f0dcb8' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const n = 9; for (let i = 0; i < n; i++) { const h = c.hit - 60 + (i % 5) * 70, u = easeIn(seg(t, h - 330, h)), v = seg(t, h, h + 430), T = c.T[i % c.T.length], px = i < c.T.length ? T.x : (i + 0.5) / n * 256, by = T.y + (i % 3) * 4, S = 32 + hash(i) * 10; if (u <= 0 || v >= 1) continue; P(x, 'm4kibako', px + v * (hash(i * 3) - 0.5) * 44, v ? by - sin(v * PI) * 22 : lerp(-34, by, u), S, { r: (hash(i) - 0.5) * 1.4 + u * 0.6 + v * 2.2, a: 1 - v ** 2 }); if (v > 0 && v < 0.5) ring(x, px, by + 12, 6 + v * 60, '#fff0c8', 1 - v * 2, { sy: 0.32 }); } impact(x, t, c, imp(c)); },
  }],
  m14g_nibble: ['nibble', 'orange', { bg: 'm4kura', mini: true, h: 420, r: 20, bits: 'star', bc: '#ffe8b8' }, {
    u(x, t, c) { bg(x, t, c, 0.6); },
    f(x, t, c) { const p = c.C, [ax, ay] = from(c, 200, 60), u = easeInOut(seg(t, 60, 340)), v = seg(t, 860, 1020), px = lerp(ax, p.x + 17, u), py = lerp(ay, p.y + 8, u) - Math.abs(sin(u * 12)) * 6, b = t > 340 && v < 0.1 ? sin(t / 24) * 2.6 : 0; Q(x, c, 'm4nezu', px + b, py, 32, { sx: -1, a: 1 - v }); for (let i = 0; i < 5; i++) { const q = seg(t, 380 + i * 90, 640 + i * 90); if (q > 0 && q < 1) P(x, 'star', p.x + 4 - q * 16, p.y + 6 - q * 24, 7, { a: 1 - q, c: '#fff0c8', r: q * 5 }); } impact(x, t, c, imp(c)); },
  }],
  // 笛の 音が 耳へ。目が ぐるぐる
  m14g_listen: ['listening', 'purple', { bg: 'm4kura', h: 560, len: 1360 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); stave(x, t, wave(262, 10, cx + 26, cy - 18, t, 22, 10), f * seg(t, 60, 260), { n: 6, s: 17, ms: 760 }); for (const s of [-1, 1]) P(x, 'm4mimi', cx + s * 33, cy - 30 - sin(seg(t, 80, 300) * PI * 2) * 3, 34 * pop(t, 60), { a: f, sx: s, r: s * (0.24 + sin(t / 90) * 0.1) }); daze(x, cx, cy - 8, t, f * seg(t, 380, 520), 17); for (let i = 0; i < 4; i++) { const v = (t / 700 + i / 4) % 1; ring(x, cx + 24, cy - 26, 34 * (1 - v) + 4, '#e0b0ff', sin(v * PI) * 0.7 * f); } },
  }],
  // ネズミたちが わらわら 出て くる
  m14g_call: ['ratcall', 'orange', { bg: 'm4kura', h: 520, len: 1360 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 60); for (let i = 0; i < 4; i++) { const v = seg(t, 60 + i * 110, 660 + i * 110); if (v > 0 && v < 1) ring(x, cx, cy - 10, 12 + easeOut(v) * 110, NOTE[i], (1 - v) * 0.9 * f); } },
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, u = seg(t, 180 + i * 55, 980 + i * 55); if (u <= 0) continue; const px = 128 + s * lerp(158, 30 + (i >> 1) * 17, easeOut(u)), py = 112 + (i % 4) * 8 - Math.abs(sin(u * 17)) * 7; P(x, 'm4nezu', px, py, 27, { sx: -s, a: f }); } },
  }],
  m14g_daze: ['lostnote', 'white', { bg: 'm4kura', mini: true, h: 460 }, {
    u(x, t, c) { bg(x, t, c, 0.6); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 60); [-1, 0, 1].forEach((k) => P(x, 'quest', cx + k * 24, cy - 40 - Math.abs(k) * -6 - sin(t / 150 + k) * 3, 24 * pop(t, 90 + (k + 1) * 110), { a: f, c: '#ffe9a0', r: k * 0.2 })); for (let i = 0; i < 3; i++) { const v = seg(t, 100 + i * 120, 700 + i * 120); if (v > 0 && v < 1) P(x, 'm4onpu', cx + 40 + v * 60, cy - 20 - v * 30 + i * 12, 15, { a: 1 - v, c: '#c8c8d8', r: v }); } },
  }],

  // ───────────── フエフキン ─────────────
  m14p_poke: ['flutepoke', 'gold', { bg: 'm4yane', h: 420, len: 1100, r: 34, bits: 'm4onpu', bc: '#ffb03a' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, [ax, ay] = from(c, 128, 50), sp = seg(t, 60, 260), u = easeIn(seg(t, 280, c.hit)), v = seg(t, c.hit + 60, c.hit + 300), b = Math.atan2(p.y - ay, p.x - ax || 1); if (v < 1) { const k = u - v * 0.6; P(x, 'm4fue', lerp(ax, p.x, k * 0.86) , lerp(ay, p.y, k * 0.86), 58, { r: u > 0 ? b + 0.5 : sp * TAU * 1.5, a: seg(t, 40, 120) * (1 - v) }); if (u > 0 && u < 1) for (let i = -1; i < 2; i++) line(x, `M${lerp(ax, p.x, Math.max(0, u - 0.3)) + i * 7} ${lerp(ay, p.y, Math.max(0, u - 0.3))}L${lerp(ax, p.x, u) + i * 4} ${lerp(ay, p.y, u)}`, '#fff2c8', 2, 0.8); } impact(x, t, c, imp(c)); },
  }],
  m14p_note: ['bouncenote', 'pink', { bg: 'm4yane', h: 560, len: 1240, r: 34, bits: 'star', bc: '#ffd0f0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, [ax, ay] = from(c, 128, 48); for (let i = 0; i < 3; i++) { const u = seg(t, 90 + i * 70, c.hit + i * 60), v = seg(t, c.hit + i * 60, c.hit + 300 + i * 60); if (u <= 0 || v >= 1) continue; const s = i - 1, px = lerp(ax, p.x, u) + s * 46 * sin(u * PI), py = lerp(ay, p.y, u) - Math.abs(sin(u * PI * 3)) * 28 * (1 - u * 0.4), sq = Math.abs(sin(u * PI * 3)); glow(x, px, py, 21, NOTE[i * 2], 0.6 * (1 - v)); P(x, 'm4onpu', px, py, 32 * (1 + v * 0.4), { c: NOTE[i * 2], a: 1 - v, sx: 1.16 - sq * 0.2, sy: 0.8 + sq * 0.24, r: sin(u * 9) * 0.2 }); } impact(x, t, c, imp(c)); },
  }],
  m14p_gust: ['songwind', 'wind', { bg: 'm4yane', h: 580, len: 1340, r: 34, bits: 'm4onpu', bc: '#5ad88a' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), [ax, ay] = from(c, 128, 50), k = seg(t, 120, 480), p = c.C, cx = lerp(ax, p.x, easeInOut(k)), by = lerp(ay + 24, p.y + 24, easeInOut(k)); for (let i = 0; i < 9; i++) { const q = i / 8, r = (8 + q * (c.all ? 78 : 40)) * k, y = by - q * 84 * k, b = t / 110 - i * 0.7; line(x, `M${cx + cos(b) * r} ${y + sin(b) * r * 0.26}Q${cx + cos(b + 0.8) * r * 1.2} ${y + sin(b + 0.8) * r * 0.32} ${cx + cos(b + 1.6) * r} ${y + sin(b + 1.6) * r * 0.26}`, i % 2 ? '#c8ffe8' : '#ffffff', 3.4 - q * 1.4, f * 0.85); ring(x, cx, y, Math.max(1, r), i % 2 ? '#6ae0b0' : '#d8fff0', f * 0.4, { sy: 0.26 }); } for (let i = 0; i < 9; i++) { const b = t / 150 + i * 0.7, q = hash(i), r = (12 + q * (c.all ? 78 : 42)) * k; P(x, 'm4onpu', cx + cos(b) * r, by - q * 80 * k + sin(b) * r * 0.26, 15, { c: NOTE[i % 6], a: f * k, r: b }); } impact(x, t, c, imp(c)); },
  }],
  m14p_off: ['offkey', 'dark', { bg: 'm4yane', h: 520, len: 1300, r: 32, bits: 'crack', bc: '#d0a0ff', o: ['downarrow'], oc: '#d8b0ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), [ax, ay] = from(c, 128, 50); for (let i = 0; i < 5; i++) { const u = seg(t, 180 + i * 90, 760 + i * 90); if (u <= 0 || u >= 1) continue; const R = 16 + easeOut(u) * 150; let d = ''; for (let j = 0; j <= 18; j++) { const b = PI * (0.08 + 0.84 * j / 18), q = R + (j % 2 ? 7 : -7); d += `${j ? 'L' : 'M'}${ax + cos(b) * q} ${ay + sin(b) * q * 0.72}`; } line(x, d, i % 2 ? '#b060ff' : '#ff6a9a', 3.6 * (1 - u) + 1, (1 - u) * f); } for (let i = 0; i < 5; i++) { const u = seg(t, 200 + i * 60, 900 + i * 60); if (u > 0 && u < 1) P(x, 'm4onpu', ax + (i - 2) * 46 * easeOut(u), ay + easeIn(u) * (c.C.y - ay), 21, { c: '#9a7ab0', a: 1 - u ** 2, r: u * 5 * (i % 2 ? 1 : -1), sx: 1 + sin(t / 20) * 0.2 }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // 前ぶれ: 笛から 楽譜が 流れて、何の 曲か わかる 物が 出る（兵隊・ねぼけた 月と ひつじ・踊る くつ）
  ...Object.fromEntries([['march', 'red'], ['lull', 'blue'], ['dance', 'pink']].map(([k, col]) => [`m14p_song_${k}`, [`song${k}`, col, { bg: 'm4yane', h: 560, len: 1400 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 54); glow(x, cx, cy, 78, c.col[1], 0.45 * f); if (k === 'lull') { fill(x, 'R-10 -10 276 170 0', '#0c1440', 0.45 * f * seg(t, 60, 300)); P(x, 'crescent', 214, 36 + sin(t / 400) * 3, 46 * pop(t, 100), { a: f, r: -0.3 }); } if (k === 'dance') for (let i = 0; i < 5; i++) fill(x, `M${24 + i * 52} -8L${24 + i * 52 + sin(t / 300 + i) * 30 - 24} 150L${24 + i * 52 + sin(t / 300 + i) * 30 + 24} 150Z`, NOTE[i], 0.15 * f * seg(t, 80, 260)); },
    f(x, t, c) {
      const f = fin(t, c), [cx, cy] = from(c, 128, 54); stave(x, t, wave(cx, cy - 16, -14, 34, t, 20, 12), f * seg(t, 40, 240), { n: 4, s: 18, ms: k === 'lull' ? 1700 : 900, c: mixHex(c.col[1], '#ffffff', 0.5) }); stave(x, t + 300, wave(cx, cy - 16, 270, 40, t, 20, 12), f * seg(t, 40, 240), { n: 4, s: 18, ms: k === 'lull' ? 1700 : 900, c: mixHex(c.col[1], '#ffffff', 0.5) });
      if (k === 'march') for (let i = 0; i < 9; i++) { const u = seg(t, 160 + i * 40, 420 + i * 40); if (u > 0) P(x, 'm4heitai', 16 + i * 28, 122 - Math.abs(sin(t / 110 + i * PI)) * 6 + (1 - easeOut(u)) * 40, 34, { a: f, r: sin(t / 110 + i * PI) * 0.07 }); }
      else if (k === 'lull') { for (let i = 0; i < 3; i++) { const v = (t / 1500 + i / 3) % 1; P(x, 'm4hitsuji', lerp(-16, 272, v), 124 - Math.max(0, sin((v * 3 % 1) * PI)) * 26, 32, { a: f * sin(v * PI) ** 0.4 }); } for (let i = 0; i < 5; i++) { const v = (t / 1300 + hash(i)) % 1; P(x, 'zzz', 40 + i * 44, 104 - v * 40, 15, { a: sin(v * PI) * f, c: '#c8d8ff' }); } }
      else for (let i = 0; i < 7; i++) { const b = sin(t / 105 + i * PI); P(x, 'm4kutsu', 20 + i * 36, 122 - Math.max(0, b) * 17, 28 * pop(t, 120 + i * 40), { a: f, c: NOTE[i % 6], r: b * 0.3, sx: i % 2 ? -1 : 1 }); }
    },
  }]])),
  // おもちゃの 兵隊の 大行進が 通りぬける
  m14p_march: ['toymarch', 'red', { bg: 'm4yane', h: 640, len: 1500, r: 36, bits: 'star', bc: '#ffe06a', dust: '#f0d8c0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), by = c.C.y; for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const u = seg(t, 100 + i * 60 + r * 90, 1120 + i * 60 + r * 90); if (u <= 0 || u >= 1) continue; const px = lerp(-30, 290, u), st = sin(t / 80 + i * PI), py = by - 24 + r * 15 - Math.abs(st) * 6; if (r === 2 && i % 2) mist(x, px - 10, py + 20, 7, '#f0d8c0', 0.6, i); P(x, 'm4heitai', px, py, 40 + r * 5, { r: st * 0.08 }); } for (let i = 0; i < 6; i++) { const v = seg(t, 300 + i * 130, 560 + i * 130); if (v > 0 && v < 1) ring(x, 128, by + 24, 20 + v * 120, '#ffe0a0', (1 - v) * 0.6 * f, { sy: 0.2 }); } impact(x, t, c, imp(c)); },
  }],
  // ひつじが ぴょん。みんなの 上に ねむりの 光
  m14p_lull: ['lullaby', 'blue', { bg: 'm4yane', h: 640, len: 1500 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); fill(x, 'R-10 -10 276 170 0', '#0a1038', 0.55 * f * seg(t, 60, 340)); glow(x, 128, 34, 52, '#ffeaa8', 0.6 * f); P(x, 'crescent', 128, 34 + sin(t / 420) * 3, 64 * pop(t, 60), { a: f, r: -0.35 }); for (let i = 0; i < 18; i++) tw(x, hash(i * 3) * 256, hash(i * 7) * 78, 4 + hash(i) * 5, '#fff6d0', f * (0.5 + sin(t / 260 + i) * 0.5), i); },
    f(x, t, c) { const f = fin(t, c); line(x, 'M96 126L96 104M160 126L160 104M90 110L166 110M90 118L166 118', '#e8c89a', 3, f * seg(t, 100, 240)); for (let i = 0; i < 4; i++) { const v = seg(t, 160 + i * 230, 1000 + i * 230); if (v > 0 && v < 1) P(x, 'm4hitsuji', lerp(-20, 276, v), 116 - sin(seg(v, 0.28, 0.72) * PI) * 40, 38, { r: -cos(seg(v, 0.28, 0.72) * PI) * 0.24 * (v > 0.28 && v < 0.72 ? 1 : 0) }); } c.T.forEach((p, i) => { const q = seg(t, c.hit + i * 60, c.hit + 260 + i * 60) * f; glow(x, p.x, p.y, 28, '#8ab0ff', q * 0.5); for (let k = 0; k < 3; k++) { const v = ((t - c.hit) / 900 + k / 3) % 1; if (t > c.hit) P(x, 'zzz', p.x + 6 + v * 12, p.y - 8 - v * 30, 10 + v * 9, { a: sin(v * PI) * q, c: '#d8e4ff' }); } }); },
  }],
  // 足が 勝手に 踊って、ごっつんこ
  m14p_dance: ['fooldance', 'pink', { bg: 'm4yane', h: 600, len: 1400, r: 36, bits: 'star', bc: '#ffe06a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); for (let i = 0; i < 6; i++) fill(x, `M${10 + i * 47} -8L${c.C.x + (i - 2.5) * 30 + sin(t / 180 + i) * 40 - 20} 150L${c.C.x + (i - 2.5) * 30 + sin(t / 180 + i) * 40 + 20} 150Z`, NOTE[i], 0.17 * f); },
    f(x, t, c) { const p = c.C, f = fin(t, c), u = seg(t, 80, c.hit), q = easeInOut(u); for (let i = 0; i < 9; i++) { const w = i / 9, s0 = 80 + w * (c.hit - 160), a = seg(t, s0, s0 + 60) * (1 - seg(t, s0 + 320, s0 + 520)), b = lerp(PI * 1.2, 0, w); if (a > 0) P(x, 'm4kutsu', p.x + cos(b) * (92 - w * 74), p.y + 8 - Math.abs(sin(b)) * 26, 24, { a, c: NOTE[i % 6], r: (i % 2 ? 0.4 : -0.4), sx: i % 2 ? -1 : 1 }); } void q; for (let i = 0; i < 6; i++) { const v = (t / 800 + i / 6) % 1; P(x, 'm4onpu', p.x + sin(v * 7 + i) * 60, p.y + 10 - v * 70, 14, { a: sin(v * PI) * f, c: NOTE[i], r: sin(v * 9) * 0.4 }); } impact(x, t, c, imp(c)); const v = seg(t, c.hit, c.hit + 480); if (v > 0 && v < 1) for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + v * 3; P(x, 'bigstar', p.x + cos(b) * 28, p.y - 14 + sin(b) * 10, 13, { a: 1 - v, c: '#ffe06a', r: v * 5 }); } },
  }],
};

// 技 → [主役の しゅぞく, 主役の 部分（絵の C班への 一らん）]
export const M4_STAR = {
  m14_pl_spin: ['c14a_plate', '全身（くるくる回る丸い体）'], m14_pl_shine: ['c14a_plate', '全身と、磨くふきん'], m14_ms_touch: ['c14a_mist', '霧の手'], m14_ms_hide: ['c14a_mist', '霧の中からのぞく目'],
  m14_sk_suck: ['c14a_sack', '大きく開けた口'], m14_sk_puff: ['c14a_sack', '全身（ぎゅっとしぼんでふくらむ）'], m14_mo_parade: ['c14a_mouse', '全身（列になって走る）'], m14_mo_dance: ['c14a_mouse', '足（ステップ）'],
  m14_sp_scoop: ['c14a_spoon', '頭のおさじ（大きくなる）'], m14_sp_soup: ['c14a_spoon', '全身と、大なべ'], m14_br_roll: ['c14a_barrel', '全身（横に転がる）'], m14_br_pop: ['c14a_barrel', '頭のふた'],
  m14g_bite: ['c14a_bigrat', '大きな前歯'], m14g_tail: ['c14a_bigrat', '長いしっぽ'], m14g_burp: ['c14a_bigrat', '口'], m14g_crate: ['c14a_bigrat', '大倉の木箱'], m14g_nibble: ['c14a_pup', '全身（足元をかじる）'],
  m14g_listen: ['c14a_bigrat', '大きな耳と、うずまきの目'], m14g_call: ['c14a_bigrat', '子ネズミの群れ'], m14g_daze: ['c14a_bigrat', '頭の上のはてな'],
  m14p_poke: ['c14a_piper', '長い笛'], m14p_note: ['c14a_piper', '顔のある音符'], m14p_gust: ['c14a_piper', '笛の音のつむじ風'], m14p_off: ['c14a_piper', 'ぎざぎざの音'],
  m14p_song_march: ['c14a_piper', '笛から流れる楽譜と、並ぶおもちゃの兵隊'], m14p_song_lull: ['c14a_piper', '笛から流れる楽譜と、月とひつじ'], m14p_song_dance: ['c14a_piper', '笛から流れる楽譜と、踊るくつ'],
  m14p_march: ['c14a_piper', 'おもちゃの兵隊の行進'], m14p_lull: ['c14a_piper', '月と、さくを飛ぶひつじ'], m14p_dance: ['c14a_piper', '踊るくつ'],
};
const HEAVY = { m14_br_roll: 'drive', m14g_crate: 'drop', m14g_bite: 'drive', m14p_march: 'drive' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M4)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: row.mini ? 1080 : 1340, ...row }, lg: !row.mini, legend: false, M: withStar(M, M4_STAR[id][0]) });
export const m4Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m4Ids = () => [...DEF.keys()];
void scatter; void B;
