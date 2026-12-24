// 第4部 第3章 第2幕 B班: 豆の木・屋敷の 魔物 6しゅの 自分だけの 技（m14_bn〜ck）・大ガチョウ（m14o_〜）・ガリガン（m14d_〜）の えんしゅつ
// （絵だけ。しくみは skfx-m4.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・景色: 雲まで のびる 豆の木（m5mameki）・大きな 台所（m5daidoko）・だんろの 広間（m5hiroma）
// ・大ガチョウは 雲の 上の 門の 前で 戦うので、景色は 豆の木（戦いの 背景と 同じ。技の たびに 台所に かわらない ように）
// ・ガリガンの「手に取る」は 物ごとに ちがう 絵（m14d_take_nabe・_saji・_mame。shared/battle-c14b.js が ev.fxAs で わたす）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, P, bg, tw, mist, allies, impact, over, COL,
} from './skfx-k1-kit.js';
import { slashAt } from './skfx-k1-foe.js';
import './skfx-m5-props.js';
import { B, hasBody } from './skfx-m1-body.js';
import { withStar } from './skfx-m1.js';

const fin = (t, c, d = 260) => 1 - seg(t, c.len - d, c.len - 20);
const imp = (c, o = {}) => ({ r: c.row.r, bits: c.row.bits, bc: c.row.bc, dust: c.row.dust, ...o });
const mark = (x, t, c) => { if (c.row.o) over(x, t, c, c.row.o, { at: c.hit + (c.pops - 1) * 200 + 60, c: c.row.oc, spin: c.row.ospin, up: 24 }); };
const heal = (x, t, c, o = {}) => allies(x, t, c, { icon: c.row.i, ic: c.row.ic, rise: c.row.rise, rc: c.row.rc, ...o });
const pop = (t, a, d = 200) => Math.max(0.001, back(seg(t, a, a + d)));
const from = (c, x, y) => (c.foe ? [c.F.x, c.F.y] : [x, y]);
const flip = (k, o) => (k ? { ...o, sx: -(o.sx ?? 1), sy: o.sy ?? 1 } : o);
const BR = (x, c, name, cx, cy, size, o = {}) => B(x, c, name, cx, cy, size, flip(hasBody(c), o)); // 右むき
const Q = (x, c, name, cx, cy, size, o = {}) => { const k = c.fly || (c.fly = { ...c, foe: false, body: undefined }); k.sp = c.sp; B(x, k, name, cx, cy, size, flip(hasBody(k), o)); }; // 飛ぶ 体（敵の 時も）
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sin(u * PI) * h];
const speed = (x, px, py, dx, dy, n, a, c = '#ffffff') => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 9; line(x, `M${px - dy * o - dx * 18} ${py + dx * o - dy * 18}L${px - dy * o - dx * (40 + (i % 2) * 14)} ${py + dx * o - dy * (40 + (i % 2) * 14)}`, c, 1.8, a); } };
const stars = (x, t, a0, cx, cy, n = 5, r = 24) => { const v = seg(t, a0, a0 + 520); if (v > 0 && v < 1) for (let i = 0; i < n; i++) { const b = i / n * TAU + v * 3; P(x, 'bigstar', cx + cos(b) * r, cy + sin(b) * r * 0.36, 11, { a: 1 - v, c: '#ffe06a', r: v * 5 }); } };

// 次の 幕の 技（skfx-m6.js）も つかう 小さい 道具
export const KIT = { fin, imp, mark, heal, pop, from, BR, Q, arc, speed, stars };
export const M5 = {
  // ───────────── はじけマメ ─────────────
  // さやが ぱんっ。4つの 豆が 次々と ぴょーん
  m14_bn_pop: ['podpop', 'green', { bg: 'm5mameki', h: 420, len: 1300, r: 24, bits: 'leaf', bc: '#a8f06a' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 80, 250) * (1 - seg(t, 250, 280)), [cx, cy] = [46, 66]; BR(x, c, 'm5saya', cx + sin(t / 14) * 2 * q, cy, 76 * pop(t, 0), { t, a: fin(t, c), sx: 1 + q * 0.1, sy: 1 - q * 0.16 }); },
    f(x, t, c) {
      const p = c.C, A = from(c, 50, 54), n = Math.max(4, c.pops), g = seg(t, 250, 440); if (g > 0 && g < 1) { ring(x, A[0], A[1], 8 + g * 34, '#eaffa8', 1 - g); for (let i = 0; i < 6; i++) { const b = -PI / 2 + (i - 2.5) * 0.5; tw(x, A[0] + cos(b) * g * 40, A[1] + sin(b) * g * 40, 9 * (1 - g), '#ffffff', 1 - g, i); } }
      for (let i = 0; i < n; i++) { const h = c.hit + i * 200, u = seg(t, h - 270, h), v = seg(t, h, h + 320), T = [p.x + (i % 2 ? 7 : -7), p.y]; if (u <= 0 || v >= 1) continue; const [px, py] = v ? [T[0] + (i % 2 ? 1 : -1) * v * 46, T[1] - sin(v * PI * 0.8) * 44] : arc(A, T, u, 40 + (i % 3) * 16); if (!v) ribbon(x, [0, 0.33, 0.66, 1].map((q) => arc(A, T, Math.max(0, u - 0.3 * (1 - q)), 40 + (i % 3) * 16)), 12, COL.green, 0.6, { prof: (q) => q }); P(x, 'm5mame', px, py, 27, { r: (u + v) * 9 * (i % 2 ? 1 : -1), a: 1 - v ** 2, sy: 1 - 0.3 * Math.max(0, 1 - v * 8) * (v > 0 ? 1 : 0) }); } impact(x, t, c, imp(c));
    },
  }],
  // にょきにょき… 足元に 葉が 広がる
  m14_bn_sprout: ['sproutup', 'green', { bg: 'm5mameki', h: 600, len: 1360, i: 'heart', ic: '#8aff8a', rise: 'leaf', rc: '#c8f48a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 60); if (t > c.hit - 160) rays(x, cx, cy, 90, '#eaffa8', 0.4 * f * seg(t, c.hit - 160, c.hit), { r: t / 2200, n: 14 }); B(x, c, 'm5saya', cx, cy, 72 * pop(t, 0), { t, a: f, sy: 1 + sin(t / 90) * 0.05 });
      for (let i = 0; i < 9; i++) { const g = easeOut(seg(t, 160 + i * 45, 560 + i * 45)), bx = 14 + i * 29, H = (18 + (i % 3) * 9) * g; if (g <= 0) continue; line(x, `M${bx} 142Q${bx + sin(t / 260 + i) * 5} ${142 - H * 0.6} ${bx + sin(t / 200 + i) * 4} ${142 - H}`, '#3f9a34', 3, f); for (const s of [-1, 1]) P(x, 'm5ha', bx + s * 9 * g, 142 - H - 3, 20 * g, { a: f, sx: s, r: s * (0.5 - g * 0.5) }); }
    },
    f(x, t, c) { heal(x, t, c); },
  }],

  // ───────────── のびのびヅル ─────────────
  // しゅるしゅる のびて、ぐるぐる 巻き
  m14_vn_wrap: ['vinewrap', 'green', { bg: 'm5mameki', mini: true, h: 520, r: 30, bits: 'leaf', bc: '#a8f06a' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm5tsuru', 44, 62, 78 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) {
      const p = c.C, A = from(c, 56, 78), u = easeInOut(seg(t, 120, 360)), w = seg(t, 330, c.hit), a = 1 - seg(t, c.hit + 280, c.hit + 480), sq = 1 - sin(seg(t, c.hit - 40, c.hit + 160) * PI) * 0.18; if (u > 0 && a > 0) { ribbon(x, Array.from({ length: 13 }, (_, i) => { const q = i / 12 * u; return [lerp(A[0], p.x - 20, q), lerp(A[1], p.y + 14, q) + sin(q * 9 - t / 90) * 7 * (1 - q)]; }), 9, ['#1f6a2a', '#4cb040', '#b8f080'], a, { over: true, prof: () => 1 }); for (let k = 0; k < 4; k++) { const g = seg(w, k / 5, k / 5 + 0.3); if (g > 0) { const y = p.y + 15 - k * 10, R = 23 * sq; ribbon(x, Array.from({ length: 12 }, (_, i) => { const b = PI - i / 11 * PI * g; return [p.x + cos(b) * R, y + sin(b) * 6]; }), 8, ['#1f6a2a', '#4cb040', '#b8f080'], a, { over: true, prof: () => 1 }); } } P(x, 'm5ha', p.x + 22 * sq, p.y - 18, 16 * w, { a }); } impact(x, t, c, imp(c));
    },
  }],
  // ぐーーーん と 雲の 上へ。上から どすーん
  m14_vn_sky: ['skystretch', 'green', { bg: 'm5mameki', h: 640, len: 1480, r: 42, bits: 'leaf', bc: '#c8f48a', dust: '#ffffff', o: ['crack'], oc: '#d8f890' }, {
    u(x, t, c) { bg(x, t, c); const g = easeIn(seg(t, 160, 430)); if (t < 440) B(x, c, 'm5tsuru', 128, lerp(66, -30, g), 80 * pop(t, 0), { t, sx: 1 - g * 0.3, sy: 1 + g * 0.6 }); if (t > c.hit + 330) B(x, c, 'm5tsuru', 128, 60, 72 * pop(t, c.hit + 330), { t, a: fin(t, c), sy: 0.9 + sin(t / 130) * 0.05 }); },
    f(x, t, c) {
      const p = c.C, [ax] = from(c, 128, 60), g = easeIn(seg(t, 160, 430)), a0 = 1 - seg(t, 470, 560); if (g > 0 && a0 > 0) { ribbon(x, [[ax, 150], [ax + 6, 90], [ax - 5, 40], [ax, lerp(120, -20, g)]], 24, ['#1f6a2a', '#4cb040', '#b8f080'], a0, { over: true, prof: () => 1 }); speed(x, ax, 60, 0, -1, 5, a0 * 0.8); }
      const s = seg(t, 440, c.hit); if (s > 0 && s < 1) fill(x, `E${p.x} ${p.y + 20} ${10 + s * 34} ${3 + s * 7}`, '#0a2010', 0.4 * s); const d = easeIn(seg(t, c.hit - 130, c.hit)), v = seg(t, c.hit, c.hit + 330); if (d > 0 && v < 1) { const y = lerp(-60, p.y - 6, d) - sin(v * PI) * 12; ribbon(x, [[p.x + 4, -20], [p.x - 6, y * 0.4], [p.x, y]], 24, ['#1f6a2a', '#4cb040', '#b8f080'], 1 - v ** 3, { over: true, prof: () => 1 }); Q(x, c, 'm5tsuru', p.x, y, 66, { r: PI, a: 1 - v ** 3, sy: 1 - 0.3 * (1 - v) * (v > 0 ? 1 : 0) }); } impact(x, t, c, imp(c)); for (let i = 0; i < 3; i++) { const w = seg(t, c.hit + i * 60, c.hit + 520 + i * 60); if (w > 0 && w < 1) ring(x, p.x, p.y + 18, 14 + easeOut(w) * 96, '#eaffa8', 1 - w, { sy: 0.3 }); } mark(x, t, c);
    },
  }],

  // ───────────── 葉っぱかじり ─────────────
  // 角で すくって、ぽーん
  m14_bt_toss: ['horntoss', 'gold', { bg: 'm5mameki', mini: true, h: 480, r: 30, bits: 'star', bc: '#ffe8a8', o: ['downarrow'], oc: '#ffc0a0' }, {
    u(x, t, c) { bg(x, t, c); if (t < 170) BR(x, c, 'm5mushi', 40, 70, 70 * pop(t, 0), { t, a: 1 - seg(t, 120, 170) }); if (t > c.hit + 300) BR(x, c, 'm5mushi', 40, 70, 70 * pop(t, c.hit + 300), { t, a: fin(t, c) }); },
    f(x, t, c) {
      const p = c.C, [ax, ay] = from(c, 40, 74), u = easeIn(seg(t, 150, c.hit - 70)), l = seg(t, c.hit - 70, c.hit + 90), v = seg(t, c.hit + 180, c.hit + 330); if (t > 140 && v < 1) { const px = lerp(ax, p.x - 24, u), py = lerp(ay, p.y + 12, u); Q(x, c, 'm5mushi', px, py - sin(l * PI) * 8, 52, { r: -sin(l * PI * 0.8) * 0.8, a: 1 - v }); if (u < 1) speed(x, px - 8, py, 1, 0, 4, 0.7); } if (l > 0) for (let i = 0; i < 3; i++) line(x, `M${p.x - 24 + i * 7} ${p.y + 16}Q${p.x + 6 + i * 6} ${p.y + 2} ${p.x + 4 + i * 9} ${p.y - 34 - i * 8}`, '#fff2c8', 2.6 - i * 0.6, (1 - seg(t, c.hit + 80, c.hit + 320)) * l); stars(x, t, c.hit + 90, p.x, p.y - 26, 4, 18); impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],
  // 大きな 葉っぱの かさが、みんなの 上に ばさっ
  m14_bt_umbrella: ['leafumbrella', 'green', { bg: 'm5mameki', h: 580, len: 1360, i: 'shield', rise: 'leaf', rc: '#c8f48a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx] = from(c, 128, 60); B(x, c, 'm5mushi', cx, 74, 62 * pop(t, 0), { t, a: f }); const o = back(seg(t, 240, 520)); if (o > 0) P(x, 'm5kasa', cx, 52, 118, { a: f, sx: Math.max(0.12, o) * (c.foe ? 1 : 1.2), sy: 0.5 + o * 0.35, r: sin(t / 300) * 0.04 }); for (let i = 0; i < 16; i++) { const v = (t / 520 + hash(i * 3)) % 1, rx = 8 + hash(i) * 240, stop = Math.abs(rx - cx) < 66 && t > 420 ? 0.3 : 1; if (v < stop) line(x, `M${rx} ${v * 140 - 8}L${rx - 2} ${v * 140 + 3}`, '#d8f0ff', 1.6, 0.8 * f); } },
    f(x, t, c) { heal(x, t, c); const v = seg(t, 300, 640); if (v > 0 && v < 1) for (let i = 0; i < 9; i++) P(x, 'leaf', 128 + (i - 4) * 28 * v, 40 + v * v * 70 + sin(i * 2) * 10, 13, { a: 1 - v, c: '#8ade5a', r: v * 6 + i }); },
  }],

  // ───────────── ポットばあや ─────────────
  // 湯のみが ならんで、とぽとぽ お茶。ほっ
  m14_pt_tea: ['teatime', 'gold', { bg: 'm5daidoko', h: 640, len: 1420, i: 'heart', ic: '#ffb0c0', rise: 'heart', rc: '#ffd0a0' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 50), k = seg(t, 200, 360) * (1 - seg(t, 900, 1040)), sway = -1 + 2 * easeInOut(seg(t, 320, 900)); B(x, c, 'm5pot', cx + sway * 34 * k, cy - 4 * k, 72 * pop(t, 0), { t, a: f, r: 0.42 * k }); for (let i = 0; i < 4; i++) { const px = 40 + i * 58, e = pop(t, 80 + i * 60); P(x, 'm5yunomi', px, 122, 36 * e, { a: f }); const g = seg(t, 360 + i * 130, 480 + i * 130) * (1 - seg(t, 520 + i * 130, 600 + i * 130)); if (g > 0) { const sx = cx + sway * 34 + (hasBody(c) ? -30 : 34), sy = cy + 4; line(x, `M${sx} ${sy}Q${lerp(sx, px, 0.7)} ${sy + 6} ${px} 112`, '#d88a3a', 5 * g, f); line(x, `M${sx} ${sy}Q${lerp(sx, px, 0.7)} ${sy + 6} ${px} 112`, '#ffe0a0', 1.8 * g, f); } if (t > 480 + i * 130) for (let j = 0; j < 3; j++) { const v = ((t - i * 90) / 800 + j / 3) % 1; mist(x, px + sin(v * 6 + i) * 5, 104 - v * 32, 5 + v * 7, '#ffffff', sin(v * PI) * 0.6 * f, i + j); } }
    },
    f(x, t, c) { heal(x, t, c); },
  }],
  // かたかた… ピーーーッ！ 熱い 湯気
  m14_pt_boil: ['kettleblow', 'fire', { bg: 'm5daidoko', h: 560, len: 1340, r: 32, bits: 'star', bc: '#ffd0a0', dust: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); const q = seg(t, 60, 380), [cx, cy] = [128, 58]; glow(x, cx, cy, 60, '#ff5a1a', 0.7 * q * fin(t, c)); BR(x, c, 'm5pot', cx + sin(t / 13) * 3 * q, cy - Math.abs(sin(t / 32)) * 3 * q, 82 * pop(t, 0), { t, a: fin(t, c), sx: 1 + q * 0.08, sy: 1 - q * 0.05 + (t > 380 ? sin(t / 30) * 0.03 : 0) }); },
    f(x, t, c) {
      const f = fin(t, c), [cx, cy] = from(c, 128, 58), ox = cx + (c.foe ? 0 : 34), oy = cy - 22; for (let i = 0; i < 3; i++) { const v = seg(t, 330 + i * 110, 700 + i * 110); if (v > 0 && v < 1) ring(x, ox, oy, 8 + v * 80, '#ffe0a0', (1 - v) * 0.8, { sy: 0.7 }); } for (let i = 0; i < 40; i++) { const s0 = 380 + hash(i * 3) * 300, u = seg(t, s0, s0 + 600), tx = c.all ? hash(i * 7) * 270 - 7 : c.C.x + (hash(i * 7) - 0.5) * 90; if (u > 0 && u < 1) mist(x, lerp(ox, tx, easeOut(u)), lerp(oy, c.C.y + (hash(i) - 0.5) * 34, easeOut(u)) - sin(u * PI) * 18, 9 + u * 20, i % 4 ? '#fff4ec' : '#ffb070', (1 - u) * 0.8 * f, i); } impact(x, t, c, imp(c));
    },
  }],

  // ───────────── ふかふかザブ ─────────────
  // 上から ふわ〜り… ぼふん。すやぁ
  m14_cs_sleepy: ['cushiondrop', 'purple', { bg: 'm5daidoko', mini: true, h: 560, r: 34, bits: 'm5hane', bc: '#e0d8ff', dust: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 150) B(x, c, 'm5zabu', 46, 60, 66 * pop(t, 0), { t, a: 1 - seg(t, 110, 150) }); if (t > c.hit + 420) B(x, c, 'm5zabu', 46, 60, 66 * pop(t, c.hit + 420), { t, a: fin(t, c) }); },
    f(x, t, c) {
      const p = c.C, u = seg(t, 130, c.hit), v = seg(t, c.hit, c.hit + 400), a = seg(t, 130, 190) * (1 - v ** 4), px = p.x + sin(u * 8) * 26 * (1 - u), py = lerp(-10, p.y - 8, 0.55 * u + 0.45 * u ** 5); if (a > 0) { fill(x, `E${p.x} ${p.y + 20} ${12 + u * 26} ${3 + u * 5}`, '#180a30', 0.35 * a); const sq = sin(seg(t, c.hit, c.hit + 200) * PI); Q(x, c, 'm5zabu', px, py + sq * 7, 66, { a, r: sin(u * 8 + 1) * 0.2 * (1 - u), sx: 1 + sq * 0.24, sy: 1 - sq * 0.36 }); } impact(x, t, c, imp(c)); for (let i = 0; i < 4; i++) { const w = seg(t, c.hit + 100 + i * 90, c.hit + 620 + i * 90); if (w > 0 && w < 1) P(x, 'zzz', p.x + 10 + i * 6 + w * 10, p.y - 16 - w * 34, 12 + w * 6, { a: sin(w * PI), c: '#e0d8ff' }); }
    },
  }],
  // ばふんっ！ 羽の 大吹雪
  m14_cs_feather: ['featherstorm', 'white', { bg: 'm5daidoko', h: 540, len: 1380, r: 30, bits: 'm5hane', dust: '#ffffff', o: ['downarrow'], oc: '#c8d8ff' }, {
    u(x, t, c) { bg(x, t, c); const q = easeIn(seg(t, 100, 330)), r = back(seg(t, 330, 460)); B(x, c, 'm5zabu', 128, 58, 84 * pop(t, 0), { t, a: fin(t, c), sx: 1 + q * 0.2 - r * 0.2, sy: 1 + q * 0.26 - r * 0.32, r: sin(t / 60) * 0.06 * q }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 58), g = seg(t, 330, 560); if (g > 0 && g < 1) ring(x, A[0], A[1], 12 + g * 60, '#ffffff', 1 - g); for (let i = 0; i < 44; i++) { const s0 = 330 + hash(i * 3) * 380, u = seg(t, s0, s0 + 740), tx = c.all ? hash(i * 7) * 280 - 12 : c.C.x + (hash(i * 7) - 0.5) * 130, ty = c.C.y + (hash(i * 5) - 0.5) * 56; if (u > 0 && u < 1) P(x, 'm5hane', lerp(A[0], tx, easeOut(u)) + sin(u * 10 + i) * 10, lerp(A[1], ty, easeOut(u)) - sin(u * PI) * 16, 12 + hash(i) * 9, { a: sin(Math.min(1, u * 1.6) * PI * 0.5) * (1 - u ** 3) * f, r: u * 7 * (i % 2 ? 1 : -1) + i }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],

  // ───────────── ボンボンじいや ─────────────
  // コッチ、コッチ… ふりこが 大きく ゆれて ごつん
  m14_ck_pendulum: ['bigswing', 'gold', { bg: 'm5daidoko', mini: true, h: 560, r: 34, bits: 'star', bc: '#fff0a0' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm5tokei', 42, 62, 76 * pop(t, 0), { t, a: fin(t, c), r: sin(t / 90) * 0.05 }); },
    f(x, t, c) {
      const p = c.C, a = seg(t, 90, 160) * (1 - seg(t, c.hit + 240, c.hit + 420)), py = p.y - 78, u = seg(t, 90, c.hit), b = u < 1 ? -cos(u * PI * 3) * lerp(0.35, 1.15, u) : 0, w = seg(t, c.hit, c.hit + 420), ang = u < 1 ? b * (1 - seg(t, c.hit - 40, c.hit) * 0.9) : -sin(w * PI) * 0.5; if (a > 0) { x.save(); x.translate(p.x, py); x.rotate(-ang); line(x, 'M0 -60L0 58', '#a86a1a', 5, a); P(x, 'm5furiko', 0, 56, 74, { a }); x.restore(); for (let i = 1; i < 4; i++) { const g = -(u < 1 ? -cos(Math.max(0, u - i * 0.03) * PI * 3) * lerp(0.35, 1.15, u) : 0); if (u < 1) glow(x, p.x + sin(-g) * -78, py + cos(g) * 78, 13, '#ffd84a', a * 0.3 / i); } } [0, 1, 2].forEach((i) => { const q = seg(t, 120 + i * 145, 300 + i * 145); if (q > 0 && q < 1) P(x, 'note', 60 + i * 12, 30 - q * 14, 12, { a: 1 - q, c: '#ffe89a' }); }); impact(x, t, c, imp(c)); stars(x, t, c.hit + 40, p.x, p.y - 16);
    },
  }],
  // ボーン、ボーン。針が 十二時に そろって、しゃきーん
  m14_ck_bong: ['twelvebong', 'gold', { bg: 'm5daidoko', h: 620, len: 1420, i: 'sword', rise: 'star', rc: '#ffe89a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 58); if (t > c.hit - 60) rays(x, cx, cy, 108, '#fff0b0', 0.5 * f * seg(t, c.hit - 60, c.hit + 60), { r: t / 2400, n: 12 }); for (let i = 0; i < 4; i++) { const s0 = 160 + i * 190, v = seg(t, s0, s0 + 620); if (v > 0 && v < 1) for (const k of [1, 0.8]) ring(x, cx, cy, 16 + easeOut(v) * 128 * k, k === 1 ? '#ffd84a' : '#fff4c0', (1 - v) * 0.8 * f, { sy: 0.8 }); } const hitN = [0, 1, 2, 3].some((i) => t > 160 + i * 190 && t < 220 + i * 190); B(x, c, 'm5tokei', cx, cy, 82 * pop(t, 0) * (hitN ? 1.05 : 1), { t, a: f, r: sin(t / 60) * (hitN ? 0.05 : 0.01) });
      if (!c.foe) { const k = easeInOut(seg(t, 140, c.hit)), R = 52; line(x, `E${cx} ${cy} ${R} ${R}`, '#fff4c0', 2, 0.7 * f); for (let i = 0; i < 12; i++) { const b = i / 12 * TAU; line(x, `M${cx + sin(b) * (R - 5)} ${cy - cos(b) * (R - 5)}L${cx + sin(b) * R} ${cy - cos(b) * R}`, '#ffe89a', i % 3 ? 1.4 : 3, f); } for (const [L, turn, w] of [[44, 3, 2.6], [30, 1, 4]]) { const b = (k - 1) * TAU * turn; line(x, `M${cx + sin(b) * 34} ${cy - cos(b) * 34}L${cx + sin(b) * (L + 6)} ${cy - cos(b) * (L + 6)}`, '#ff8a3a', w, f * (1 - seg(t, c.hit + 260, c.hit + 480))); } }
    },
    f(x, t, c) { heal(x, t, c); },
  }],

  // ───────────── 大ガチョウ ─────────────
  m14o_peck: ['bigpeck', 'orange', { bg: 'm5mameki', h: 420, len: 1140, r: 34, bits: 'm5hane', bc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, [ax, ay] = from(c, 128, 40), b = Math.atan2(p.y - ay, p.x - ax || 1); for (let i = 0; i < 3; i++) { const h = c.hit - 200 + i * 100, u = easeIn(seg(t, h - 110, h)), v = seg(t, h, h + 90); if (u <= 0 || (v >= 1 && i < 2)) continue; const k = lerp(0.35, 0.9, u) - v * 0.3, a = i < 2 ? 1 - v : 1 - seg(t, c.hit + 120, c.hit + 300); P(x, 'm5kuchi', lerp(ax, p.x, k), lerp(ay, p.y - 4, k), 66, { r: b, a }); if (v > 0) tw(x, p.x + (i - 1) * 12, p.y - 6, 22 * (1 - v), '#fff4c0', 1 - v, i); } impact(x, t, c, imp(c)); for (let i = 0; i < 6; i++) { const w = seg(t, c.hit, c.hit + 620 + i * 30); if (w > 0 && w < 1) P(x, 'm5hane', p.x + (hash(i) - 0.5) * 90 * easeOut(w), p.y - 10 + w * 34 + sin(w * 8 + i) * 5, 13, { a: 1 - w, r: w * 5 + i }); } },
  }],
  m14o_sit: ['bigsit', 'white', { bg: 'm5mameki', h: 560, len: 1320, r: 42, bits: 'm5hane', bc: '#ffffff', dust: '#f0e0c8' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 230, c.hit)), v = seg(t, c.hit + 160, c.hit + 420), s = seg(t, 80, c.hit); fill(x, `E${p.x} ${p.y + 20} ${8 + s * 42} ${3 + s * 8}`, '#180a10', 0.45 * s * (1 - v)); if (u > 0 && v < 1) { const sq = sin(seg(t, c.hit, c.hit + 220) * PI); P(x, 'm5oshiri', p.x, lerp(-60, p.y - 14, u) + sq * 9 - v * 50, 104, { a: 1 - v ** 2, sx: 1 + sq * 0.2, sy: 1 - sq * 0.28, r: sin(t / 70) * 0.05 * (1 - u) }); if (u < 1) speed(x, p.x, lerp(-60, p.y - 14, u) - 30, 0, 1, 5, 0.8); } impact(x, t, c, imp(c)); for (let i = 0; i < 2; i++) { const w = seg(t, c.hit + i * 70, c.hit + 520 + i * 70); if (w > 0 && w < 1) ring(x, p.x, p.y + 20, 16 + easeOut(w) * 90, '#fff0d8', 1 - w, { sy: 0.3 }); } },
  }],
  m14o_flap: ['wildflap', 'wind', { bg: 'm5mameki', h: 560, len: 1360, r: 32, bits: 'm5hane', bc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 56); for (let i = 0; i < 22; i++) { const v = ((t - 100) / 460 + hash(i)) % 1, a = seg(t, 100, 260) * f; const y = 20 + hash(i * 3) * 118, s = i % 2 ? 1 : -1; line(x, `M${A[0] + s * (14 + v * 130)} ${lerp(A[1], y, v)}Q${A[0] + s * (34 + v * 140)} ${lerp(A[1], y, v) - 6} ${A[0] + s * (52 + v * 140)} ${lerp(A[1], y, v) + 2}`, i % 3 ? '#e8fff6' : '#8ae0c0', 2.2, sin(v * PI) * a); } for (let i = 0; i < 7; i++) { const u = seg(t, 200 + i * 50, c.hit + 80 + i * 45), v = seg(t, c.hit + 80 + i * 45, c.hit + 420 + i * 45), T = c.T[i % c.T.length], n = ['m5isu', 'm5yunomi', 'm4ohsaji'][i % 3]; if (u <= 0 || v >= 1) continue; const [px, py] = v ? [T.x + (i % 2 ? 1 : -1) * v * 40, T.y - sin(v * PI) * 26] : arc([A[0] + (i - 3) * 26, A[1] - 34], [T.x + (i - 3) * 6, T.y], u, 30); P(x, n, px, py, 34, { r: (u + v) * 8 * (i % 2 ? 1 : -1), a: 1 - v ** 2 }); } for (let i = 0; i < 12; i++) { const w = (t / 900 + hash(i * 5)) % 1; P(x, 'm5hane', hash(i) * 270 - 7 + sin(w * 7 + i) * 12, 20 + w * 120, 13, { a: sin(w * PI) * f, r: w * 6 + i }); } impact(x, t, c, imp(c)); },
  }],
  m14o_honk: ['loudhonk', 'gold', { bg: 'm5mameki', h: 520, len: 1320, r: 32, bits: 'star', bc: '#fff0a0', o: ['downarrow'], oc: '#ffe0a0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), [ax, ay] = from(c, 128, 40); for (const s0 of [120, 420]) for (let i = 0; i < 4; i++) { const u = seg(t, s0 + i * 60, s0 + 480 + i * 60); if (u <= 0 || u >= 1) continue; const R = 14 + easeOut(u) * 150; let d = ''; for (let j = 0; j <= 20; j++) { const b = PI * (0.02 + 0.96 * j / 20), q = R + (j % 2 ? 6 : -6); d += `${j ? 'L' : 'M'}${ax + cos(b) * q} ${ay + sin(b) * q * 0.75}`; } line(x, d, i % 2 ? '#ffd84a' : '#ff8a2a', 4 * (1 - u) + 1, (1 - u) * f); } for (const [i, s0] of [[0, 120], [1, 420]]) { const q = seg(t, s0, s0 + 420); if (q > 0 && q < 1) P(x, 'bang', ax + (i ? 52 : -52), ay - 8 - q * 10, 34 * pop(t, s0, 140), { a: 1 - q ** 3, c: '#ffe04a', r: i ? 0.3 : -0.3 }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // おしりを ふりふり（前ぶれ）
  m14o_shake: ['buttshake', 'gold', { bg: 'm5mameki', h: 560, len: 1400 }, {
    u(x, t, c) { bg(x, t, c); glow(x, 128, 116, 60, '#ffe08a', 0.5 * fin(t, c)); },
    f(x, t, c) { const f = fin(t, c), b = sin(t / 82), up = easeOut(seg(t, 60, 300)); P(x, 'm5oshiri', 128 + b * 16, lerp(170, 108, up), 92, { a: f, r: b * 0.16, sx: 1 + Math.abs(b) * 0.05 }); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) line(x, `M${128 + s * (58 + i * 9) + b * 6} ${92 - i * 4}Q${128 + s * (66 + i * 9) + b * 6} 108 ${128 + s * (58 + i * 9) + b * 6} ${122 + i * 4}`, '#ffffff', 2.4 - i * 0.6, f * up * (b * s > 0 ? 1 : 0.25)); const g = seg(t, 500, 1000); for (let i = 0; i < 6; i++) tw(x, 128 + cos(i * 1.05 + t / 400) * 58, 110 + sin(i * 1.05 + t / 400) * 26, 10 + sin(t / 90 + i) * 4, '#ffe04a', g * f, i); [0, 1, 2].forEach((i) => { const v = (t / 700 + i / 3) % 1; P(x, 'note', 60 + i * 68, 74 - v * 30, 13, { a: sin(v * PI) * f, c: '#ffc04a', r: sin(v * 9) * 0.3 }); }); },
  }],
  // ぽこんっ。金の卵
  m14o_lay: ['goldenegg', 'gold', { bg: 'm5mameki', h: 520, len: 1440 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = seg(t, 380, 620); if (k > 0) { rays(x, 128, 100, 110, '#fff0a0', 0.65 * k * f, { r: t / 1900, n: 16 }); glow(x, 128, 100, 56, '#ffd84a', 0.8 * k * f); } },
    f(x, t, c) { const f = fin(t, c), u = seg(t, 160, 420), v = seg(t, 420, 700), py = u < 1 ? lerp(40, 106, easeIn(u)) : 106 - Math.abs(sin(v * PI * 2)) * 20 * (1 - v); if (t < 420) P(x, 'm5oshiri', 128, lerp(20, 34, seg(t, 40, 160)) - seg(t, 260, 420) * 60, 84, { a: 1 - seg(t, 320, 420), sy: 1 - sin(seg(t, 80, 200) * PI) * 0.2 }); if (u > 0) { const sq = sin(seg(t, 420, 540) * PI); fill(x, 'E128 128 24 5', '#3a1c08', 0.4 * f); P(x, 'm5tamago', 128, py, 60, { a: f, sx: 1 + sq * 0.2, sy: 1 - sq * 0.2, r: v > 0 ? sin(t / 110) * 0.12 * (1 - seg(t, 700, 1100) * 0.4) : 0 }); } for (let i = 0; i < 8; i++) { const w = (t / 760 + i / 8) % 1; if (t > 520) tw(x, 128 + cos(i * 0.8) * (34 + w * 26), 98 + sin(i * 0.8) * (26 + w * 14), 13 * sin(w * PI), i % 2 ? '#ffffff' : '#ffe04a', f, i); } },
  }],
  m14o_piyo: ['chicknoise', 'gold', { bg: 'm5mameki', mini: true, h: 440, r: 20, bits: 'star', bc: '#fff0a0' }, {
    u(x, t, c) { bg(x, t, c, 0.7); },
    f(x, t, c) { const f = fin(t, c), [ax, ay] = from(c, 200, 80); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) line(x, `M${ax + s * (20 + i * 7)} ${ay - 14 - i * 3}Q${ax + s * (27 + i * 8)} ${ay} ${ax + s * (20 + i * 7)} ${ay + 14 + i * 3}`, '#fff0a0', 2.4, f * (0.4 + sin(t / 40 + i) * 0.5)); for (let i = 0; i < 12; i++) { const u = seg(t, 120 + i * 40, 600 + i * 40); if (u > 0 && u < 1) P(x, 'note', lerp(ax, 12 + i * 21, easeOut(u)), lerp(ay, c.C.y, u) - sin(u * PI) * 22, 14, { a: 1 - u ** 3, c: i % 2 ? '#ffe04a' : '#ff9a3a', r: sin(u * 12 + i) * 0.4 }); } impact(x, t, c, imp(c)); },
  }],

  // ───────────── ドン・ガリガン ─────────────
  m14d_flick: ['fingerflick', 'orange', { bg: 'm5hiroma', h: 540, len: 1240, r: 40, bits: 'star', bc: '#ffe8a8' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, [ax] = from(c, 128, 40), s = ax <= p.x ? 1 : -1, u = easeOut(seg(t, 80, 300)), q = seg(t, 300, c.hit - 60), h = seg(t, c.hit - 60, c.hit), v = seg(t, c.hit + 180, c.hit + 420), a = u * (1 - v), px = p.x - s * lerp(110, 58 - h * 18, u) - s * q * 6 + (q > 0 && h === 0 ? sin(t / 14) * 1.6 : 0); if (a > 0) P(x, 'm5yubi', px, p.y - 8, 92, { a, sx: s, r: s * (q * 0.16 - h * 0.34) }); if (q > 0 && h === 0) glow(x, px + s * 40, p.y - 12, 20 * q, '#ffd84a', 0.8 * q); const w = seg(t, c.hit, c.hit + 420); if (w > 0 && w < 1) for (let i = 0; i < 7; i++) { const b = (i - 3) * 0.3 + (s > 0 ? 0 : PI); line(x, `M${p.x + cos(b) * 14} ${p.y + sin(b) * 14}L${p.x + cos(b) * (24 + easeOut(w) * 60)} ${p.y + sin(b) * (24 + easeOut(w) * 40)}`, '#fff2c8', 3 * (1 - w), 1 - w); } impact(x, t, c, imp(c)); stars(x, t, c.hit + 60, p.x, p.y - 18); },
  }],
  m14d_snort: ['bigsnort', 'wind', { bg: 'm5hiroma', h: 560, len: 1340, r: 32, bits: 'star', bc: '#e8fff6', dust: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), [ax, ay] = from(c, 128, 34); for (const s of [-1, 1]) for (let i = 0; i < 22; i++) { const s0 = 200 + hash(i * 3 + s) * 420, u = seg(t, s0, s0 + 520), tx = 128 + s * (10 + hash(i * 7 + s) * 122); if (u > 0 && u < 1) mist(x, lerp(ax + s * 5, tx, easeOut(u)), lerp(ay, c.C.y + (hash(i) - 0.4) * 34, u), 6 + u * 21, i % 3 ? '#ffffff' : '#bfe8dc', (1 - u) * 0.72 * f, i); if (i < 9 && u > 0 && u < 1) line(x, `M${lerp(ax + s * 5, tx, Math.max(0, u - 0.24))} ${lerp(ay, c.C.y, Math.max(0, u - 0.24))}L${lerp(ax + s * 5, tx, u)} ${lerp(ay, c.C.y, u)}`, '#ffffff', 2, (1 - u) * 0.8); } impact(x, t, c, imp(c)); },
  }],
  m14d_stomp: ['bigstomp', 'orange', { bg: 'm5hiroma', h: 520, len: 1340, r: 34, bits: 'rock', bc: '#c89058', dust: '#f0d8b0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), by = c.C.y + 14; [[86, c.hit - 240, 1], [170, c.hit, -1]].forEach(([px, h, s]) => { const u = easeIn(seg(t, h - 230, h)), v = seg(t, h + 200, h + 420), a = seg(t, h - 230, h - 170) * (1 - v); if (a > 0) { fill(x, `E${px} ${by + 6} ${10 + u * 34} ${3 + u * 6}`, '#180a10', 0.4 * a); P(x, 'm5kutsu', px, lerp(-50, by - 26, u) - v * 36, 84, { a, sx: s, r: (1 - u) * -0.3 * s }); } const w = seg(t, h, h + 560); if (w > 0 && w < 1) { ring(x, px, by + 4, 12 + easeOut(w) * 130, '#ffe0a8', 1 - w, { sy: 0.24 }); for (let i = 0; i < 8; i++) mist(x, px + (i - 3.5) * 24 * easeOut(w), by - w * 16, 9 + w * 8, '#f0d8b0', (1 - w) * 0.6 * f, i); } }); impact(x, t, c, imp(c)); },
  }],
  m14d_crumb: ['breadcrumb', 'gold', { bg: 'm5hiroma', h: 540, len: 1260, r: 40, bits: 'rock', bc: '#e8b060', dust: '#f8e0b0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, A = from(c, 128, 34), u = seg(t, 140, c.hit), v = seg(t, c.hit, c.hit + 420), [px, py] = v ? [p.x + v * 50, p.y - 8 - sin(v * PI) * 24 + v * 24] : arc(A, [p.x, p.y - 8], u, 40); if (u > 0 && v < 1) { fill(x, `E${lerp(A[0], p.x, u)} ${p.y + 18} ${10 + u * 28} ${3 + u * 5}`, '#180a10', 0.4 * u * (1 - v)); P(x, 'm5pan', px, py, lerp(20, 78, easeIn(u)) * (1 - v * 0.3), { r: (u + v) * 6, a: 1 - v ** 2 }); } impact(x, t, c, imp(c)); stars(x, t, c.hit + 60, p.x, p.y - 22); },
  }],
  // 前ぶれ: 手に取った 物が 大きく 出る
  ...Object.fromEntries([['nabe', 'red', 'm4nabe'], ['saji', 'blue', 'm4ohsaji'], ['mame', 'green', 'm5bigmame']].map(([k, col, art]) => [`m14d_take_${k}`, [`take${k}`, col, { bg: 'm5hiroma', h: 520, len: 1400 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k0 = seg(t, 240, 480); rays(x, 128, 66, 120, c.col[1], 0.5 * k0 * f, { r: t / 2200, n: 14 }); glow(x, 128, 66, 62, c.col[1], 0.6 * k0 * f); },
    f(x, t, c) {
      const f = fin(t, c), u = back(seg(t, 160, 460)), sh = t > 460 ? sin(t / 60) * 0.05 : 0; if (k === 'mame') { for (let i = 0; i < 7; i++) { const b = i / 7 * TAU + t / 900, e = pop(t, 160 + i * 45); P(x, art, 128 + cos(b) * 42 * e, 74 + sin(b) * 20 * e - Math.abs(sin(t / 130 + i)) * 7, 34 * e, { a: f, r: sin(t / 200 + i) * 0.4 }); } P(x, art, 128, 72, 46 * pop(t, 420), { a: f, r: sh }); } else P(x, art, 128, lerp(150, 72, Math.max(0, u)), k === 'nabe' ? 104 : 112, { a: f, r: (k === 'saji' ? -0.5 : 0) + sh });
      for (let i = 0; i < 7; i++) tw(x, 128 + cos(i * 0.9 + 0.4) * 74, 70 + sin(i * 0.9 + 0.4) * 44, 13 * Math.abs(sin(t / 210 + i)), '#ffffff', f * seg(t, 420, 560), i);
    },
  }]])),
  // 家のような なべが ゴオーーン
  m14d_nabe: ['potslam', 'red', { bg: 'm5hiroma', h: 660, len: 1500, r: 38, bits: 'star', bc: '#ffe08a', dust: '#f0d8b0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const cx = 128, by = c.C.y, u = easeIn(seg(t, 300, c.hit)), s = seg(t, 80, c.hit), v = seg(t, c.hit + 300, c.hit + 560), sq = sin(seg(t, c.hit, c.hit + 180) * PI); fill(x, `E${cx} ${by + 12} ${30 + s * 104} ${8 + s * 14}`, '#180a10', 0.5 * s * (1 - v)); if (u > 0 && v < 1) P(x, 'm4nabe', cx, lerp(-110, by - 26, u) + sq * 6 - v * 70 + (t > c.hit ? sin(t / 16) * 2.4 * (1 - v) : 0), 210, { r: PI, a: 1 - v ** 2, sx: 1.12 + sq * 0.06, sy: 0.72 - sq * 0.08 }); for (let i = 0; i < 4; i++) { const w = seg(t, c.hit + i * 90, c.hit + 620 + i * 90); if (w > 0 && w < 1) ring(x, cx, by, 30 + easeOut(w) * 150, i % 2 ? '#ffd84a' : '#ffffff', (1 - w) * 0.9, { sy: 0.4 }); } impact(x, t, c, imp(c)); },
  }],
  // 長い さじが ブオン
  m14d_saji: ['spoonslam', 'blue', { bg: 'm5hiroma', h: 600, len: 1360, r: 46, bits: 'star', bc: '#d8e8ff', dust: '#f0d8b0', o: ['crack'], oc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeOut(seg(t, 80, 330)), w = seg(t, 330, c.hit - 110), s = easeIn(seg(t, c.hit - 110, c.hit)), v = seg(t, c.hit + 220, c.hit + 460), a = u * (1 - v), R = 92, ox = p.x + 74, oy = p.y - 4, b = lerp(1.35 + w * 0.18, 0.05, s); if (a > 0) { const hx = ox - cos(b) * R, hy = oy - sin(b) * R; line(x, `M${ox + cos(b) * 40} ${oy + sin(b) * 40}L${lerp(ox, hx, 0.8)} ${lerp(oy, hy, 0.8)}`, '#7a4a1c', 13, a); line(x, `M${ox + cos(b) * 40} ${oy + sin(b) * 40 - 2}L${lerp(ox, hx, 0.8)} ${lerp(oy, hy, 0.8) - 2}`, '#d8a060', 6, a); P(x, 'm4ohsaji', hx, hy, 78, { a, r: b + 2.6 }); if (s > 0 && s < 1) for (let i = 1; i < 5; i++) { const q = b + i * 0.12; P(x, 'm4ohsaji', ox - cos(q) * R, oy - sin(q) * R, 78, { a: a * 0.22 / i * 2, r: q + 2.6 }); } } const g = seg(t, 330, c.hit - 110); if (g > 0 && s === 0) { ring(x, p.x, p.y, 40 - g * 16, '#ff5a4a', 0.9, { sy: 0.5 }); ring(x, p.x, p.y, 30 - g * 12, '#ffd0c0', 0.8, { sy: 0.5 }); } const z = t - c.hit; if (z > 0) slashAt(x, p.x, p.y, 130, -PI / 2, z, ['#2a4a9a', '#8ac0ff', '#ffffff']); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ザラザラザラッ。まめの 雨
  m14d_mame: ['beanrain', 'green', { bg: 'm5hiroma', h: 520, len: 1560, r: 26, bits: 'rock', bc: '#b8743c', dust: '#f0d8b0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const n = 20; for (let i = 0; i < n; i++) { const h = c.hit - 90 + i * 44, u = easeIn(seg(t, h - 300, h)), v = seg(t, h, h + 380), T = c.T[i % c.T.length], px = i % 3 ? hash(i * 7) * 250 + 3 : T.x, by = T.y + (i % 4) * 3; if (u <= 0 || v >= 1) continue; const col = ['#b8743c', '#8ac048', '#d84a4a', '#f0d890'][i % 4]; P(x, 'm5bigmame', px + v * (hash(i * 3) - 0.5) * 70, v ? by - sin(v * PI) * 30 : lerp(-26, by, u), 24 + hash(i) * 14, { c: col, r: (u + v) * 7 * (i % 2 ? 1 : -1), a: 1 - v ** 3 }); if (v > 0 && v < 0.5) ring(x, px, by + 8, 5 + v * 44, '#fff0c8', 1 - v * 2, { sy: 0.32 }); } impact(x, t, c, imp(c)); },
  }],
  // 大皿を かばう（両手で かかえて、きらーん）
  m14d_cover: ['plateguard', 'blue', { bg: 'm5hiroma', h: 480, len: 1440 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); glow(x, 128, 88, 80, '#bfe0ff', 0.7 * f * seg(t, 100, 340)); rays(x, 128, 88, 104, '#e0f0ff', 0.4 * f * seg(t, 260, 460), { r: t / 2600, n: 12 }); },
    f(x, t, c) { const f = fin(t, c), u = back(seg(t, 60, 300)), h = easeOut(seg(t, 240, 460)); P(x, 'm5sara', 128, lerp(150, 88, Math.max(0, u)), 88, { a: f, r: sin(t / 300) * 0.04 }); P(x, 'm5kakae', 128, 92, 104, { a: f * h, sx: 1.7 - h * 0.6 }); const g = seg(t, 470, 820); if (g > 0 && g < 1) tw(x, 108, 70, 40 * sin(g * PI), '#ffffff', 1, g * 1.4); for (let i = 0; i < 2; i++) { const v = (t / 1100 + i / 2) % 1; ring(x, 128, 90, 50 + v * 50, '#d8ecff', sin(v * PI) * 0.6 * f, { sy: 0.8 }); } },
  }],
  // 大皿の 間に なぐろうと した: 大目玉（字は 文と 大きな 知らせに 出る。ここは 大声の 輪だけ）
  m14d_scold: ['bigscold', 'red', { bg: 'm5hiroma', h: 480, len: 1300, r: 34, bits: 'star', bc: '#ffd0a0' }, {
    u(x, t, c) { bg(x, t, c); P(x, 'm5sara', 128, 40, 62, { a: fin(t, c) }); P(x, 'm5kakae', 128, 43, 74, { a: fin(t, c), sx: 1.1 }); },
    f(x, t, c) { const f = fin(t, c), p = c.C; for (const s0 of [120, 330]) for (let i = 0; i < 3; i++) { const u = seg(t, s0 + i * 60, s0 + 420 + i * 60); if (u <= 0 || u >= 1) continue; const R = 20 + easeOut(u) * 130; let d = ''; for (let j = 0; j <= 18; j++) { const b = PI * (0.04 + 0.92 * j / 18), q = R + (j % 2 ? 7 : -7); d += `${j ? 'L' : 'M'}${128 + cos(b) * q} ${40 + sin(b) * q * 0.8}`; } line(x, d, i % 2 ? '#ffd84a' : '#ff5a3a', 5 * (1 - u) + 1, (1 - u) * f); } for (const s of [-1, 1]) P(x, 'bang', 128 + s * 62, 40 + sin(t / 26) * 2, 40 * pop(t, 100 + (s > 0 ? 120 : 0)), { a: f, c: '#ff6a3a', r: s * 0.25 }); impact(x, t, c, imp(c)); stars(x, t, c.hit + 60, p.x, p.y - 18); },
  }],
  // きゅっきゅ
  m14d_polish: ['platepolish', 'cyan', { bg: 'm5hiroma', h: 480, len: 1380 }, {
    u(x, t, c) { bg(x, t, c); glow(x, 128, 88, 70, '#c8f0ff', 0.55 * fin(t, c)); },
    f(x, t, c) { const f = fin(t, c); P(x, 'm5sara', 128, 88, 88 * pop(t, 0), { a: f }); P(x, 'm4fukin', 128 + sin(t / 78) * 26, 84 + cos(t / 156) * 14, 44, { a: f * seg(t, 100, 200), r: sin(t / 78) * 0.25 }); for (let i = 0; i < 8; i++) { const v = (t / 760 + i / 8) % 1; fill(x, `E${128 + (hash(i) - 0.5) * 92} ${112 - v * 52} ${2 + hash(i * 3) * 4} ${2 + hash(i * 3) * 4}`, '#ffffff', sin(v * PI) * 0.8 * f); } for (let i = 0; i < 3; i++) { const g = seg(t, 380 + i * 260, 700 + i * 260); if (g > 0 && g < 1) tw(x, 104 + i * 26, 72 + (i % 2) * 24, 26 * sin(g * PI), '#ffffff', 1, g + i); } },
  }],
  // そっと 置いて、ほっ
  m14d_put: ['plateput', 'gold', { bg: 'm5hiroma', h: 520, len: 1360 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), u = easeInOut(seg(t, 80, 460)); fill(x, 'E128 128 46 8', '#180a10', 0.35 * f * u); P(x, 'm5kakae', 128, lerp(66, 98, u), 104, { a: f * (1 - seg(t, 520, 700)), sx: 1.1 + seg(t, 480, 700) * 0.8 }); P(x, 'm5sara', 128, lerp(62, 104, u), 84, { a: f, sy: 1 - u * 0.5 }); for (let i = 0; i < 4; i++) { const v = seg(t, 520 + i * 110, 1080 + i * 110); if (v > 0 && v < 1) P(x, i % 2 ? 'heart' : 'note', 92 + i * 24, 84 - v * 36, 15, { a: sin(v * PI), c: i % 2 ? '#ffb0c0' : '#ffe89a' }); } for (let i = 0; i < 5; i++) { const v = seg(t, 480 + i * 50, 1000 + i * 50); if (v > 0 && v < 1) mist(x, 128 + (i - 2) * 26 * easeOut(v), 122 - v * 10, 9 + v * 9, '#ffffff', (1 - v) * 0.5, i); } },
  }],
};

// 技 → [主役の しゅぞく, 主役の 部分]
export const M5_STAR = {
  m14_bn_pop: ['c14b_bean', '全身と、飛び出す豆'], m14_bn_sprout: ['c14b_bean', '全身と、足元の芽'], m14_vn_wrap: ['c14b_vine', 'のびるつる'], m14_vn_sky: ['c14b_vine', '全身（上へ伸びて落ちる）'],
  m14_bt_toss: ['c14b_beetle', '角'], m14_bt_umbrella: ['c14b_beetle', '葉っぱのかさ'], m14_pt_tea: ['c14b_teapot', '注ぎ口と湯のみ'], m14_pt_boil: ['c14b_teapot', '湯気の出る口'],
  m14_cs_sleepy: ['c14b_cushion', '全身（上から落ちる）'], m14_cs_feather: ['c14b_cushion', '中の羽'], m14_ck_pendulum: ['c14b_clock', 'ふりこ'], m14_ck_bong: ['c14b_clock', '文字盤と針'],
  m14o_peck: ['c14b_goose', 'くちばし'], m14o_sit: ['c14b_goose', 'おしり'], m14o_flap: ['c14b_goose', '羽と、飛んでくる家具'], m14o_honk: ['c14b_goose', '大声の輪'], m14o_shake: ['c14b_goose', 'ふりふりするおしり'], m14o_lay: ['c14b_goose', '金の卵'], m14o_piyo: ['c14b_gosling', '大きな声'],
  m14d_flick: ['c14b_giant', '大きな指'], m14d_snort: ['c14b_giant', '鼻息'], m14d_stomp: ['c14b_giant', '大きなくつ'], m14d_crumb: ['c14b_giant', '大きなパンくず'],
  m14d_take_nabe: ['c14b_giant', '大なべ'], m14d_take_saji: ['c14b_giant', '長いさじ'], m14d_take_mame: ['c14b_giant', '山盛りのまめ'], m14d_nabe: ['c14b_giant', '落ちてくる大なべ'], m14d_saji: ['c14b_giant', 'ふりおろすさじ'], m14d_mame: ['c14b_giant', 'まめの雨'],
  m14d_cover: ['c14b_giant', '大皿と両手'], m14d_polish: ['c14b_giant', '大皿とふきん'], m14d_scold: ['c14b_giant', '大皿と、大声の輪'], m14d_put: ['c14b_giant', '置かれた大皿'],
};
const HEAVY = { m14_vn_sky: 'drop', m14o_sit: 'drop', m14d_nabe: 'drop', m14d_saji: 'drive', m14d_stomp: 'drop' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M5)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: row.mini ? 1080 : 1340, ...row }, lg: !row.mini, legend: false, M: withStar(M, M5_STAR[id][0]) });
export const m5Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m5Ids = () => [...DEF.keys()];
