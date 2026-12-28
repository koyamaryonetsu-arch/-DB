// 名探偵「1本の物語」の 絵の どうぐ: どの絵でも おなじ 形・おなじ 色の 物（六角形のランプ・赤い帽子・つばめの印）と、人（ネタバレ注意）
//   ランプ … hexLamp（もとは 台の まん中・下の はし。はば 20・たかさ 40）／ 帽子 … redHat（かぶった 形。もとは 頭の まん中）／ 印 … swallow
//   人 … bust（むねから 上）・whole（立つ 姿）・グスタフは mystery-story-gus.js
import { brush, M, LINE, TAU, alpha, mixC, rnd } from './mystery-kit.js';
import { PEOPLE } from './mystery-people.js';
import { face, sweat } from './mystery-face-kit.js';
export { brush, M, LINE, TAU, alpha, mixC, rnd, PEOPLE };
export const { sin, cos, max, min, abs, PI, floor, round } = Math;
export const K3 = (a, k = 0.32, d = 0.45) => [mixC(a, '#ffffff', k), a, mixC(a, '#140818', d)];
export const mix = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => max(a, min(b, v)), sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lin = (c, x0, y0, x1, y1, ...s) => { const q = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([p, k]) => q.addColorStop(p, k)); return q; };
export const FONT = '"KizunaGothic","Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif', PEN = '"KizunaMincho","Yu Mincho","Hiragino Mincho ProN","Noto Serif JP","KizunaGothic",serif';
export const text = (g, s, x, y, size, col, o = {}) => { const c = g.c; c.save(); c.font = `${o.w || 700} ${size}px ${o.font || FONT}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if (o.edge) { c.lineJoin = 'round'; c.lineWidth = o.ew || size * 0.2; c.strokeStyle = o.edge; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
// 手書きの 字（1字ずつ、少しずつ ゆれる）
export const penned = (g, s, x, y, size, col, o = {}) => { const r = rnd(o.seed || s.length * 7 + 3), c = g.c; [...s].forEach((ch, i) => { c.save(); c.translate(x + (i + 0.5) * size * (o.sp || 1.04), y + (r() - 0.5) * size * 0.12); c.rotate((r() - 0.5) * 0.09); text(g, ch, 0, 0, size * (0.96 + r() * 0.1), col, { font: PEN, w: 700 }); c.restore(); }); };

// ───── つばめの印 ─────（(x, y) まん中・r 大きさ・a 向き）。col だけなら かげの 形、groove なら ほった 形
export function swallow(g, x, y, r, col, a = -0.6, groove = '') {
  const c = g.c, one = (s) => { c.beginPath(); c.moveTo(0, -0.86); c.quadraticCurveTo(0.17, -0.74, 0.17, -0.5); c.quadraticCurveTo(0.62, -0.62, 1.16, 0.12); c.quadraticCurveTo(0.6, -0.14, 0.18, 0.02); c.quadraticCurveTo(0.15, 0.3, 0.12, 0.42); c.quadraticCurveTo(0.24, 0.8, 0.5, 1.16); c.quadraticCurveTo(0.12, 0.94, 0, 0.62); c.quadraticCurveTo(-0.12, 0.94, -0.5, 1.16); c.quadraticCurveTo(-0.24, 0.8, -0.12, 0.42); c.quadraticCurveTo(-0.15, 0.3, -0.18, 0.02); c.quadraticCurveTo(-0.6, -0.14, -1.16, 0.12); c.quadraticCurveTo(-0.62, -0.62, -0.17, -0.5); c.quadraticCurveTo(-0.17, -0.74, 0, -0.86); c.closePath(); c.fillStyle = s; c.fill(); };
  if (groove) g.at(x + r * 0.05, y + r * 0.07, a, r, () => one(groove)); g.at(x, y, a, r, () => one(col));
}
// ───── 六角形のランプ ─────
export const LB = ['#fff2b8', '#e0ac44', '#8c5a1c'], LD = ['#d8b070', '#9c7034', '#583a18']; // みがいた しんちゅう／かげの 色
export const hexP = (r, y, q = 0.3) => [[-r, y], [-r / 2, y + r * 0.86 * q], [r / 2, y + r * 0.86 * q], [r, y], [r / 2, y - r * 0.86 * q], [-r / 2, y - r * 0.86 * q]];
const hexBand = (g, r0, y0, r1, y1, m, o = {}) => { const a = hexP(r0, y0), b = hexP(r1, y1), f = [0.18, -0.02, -0.3]; for (let i = 0; i < 3; i++) g.P([a[i], a[i + 1], b[i + 1], b[i]], m.map((k) => mixC(k, f[i] < 0 ? '#2a1408' : '#ffffff', abs(f[i]))), { lw: 0.8, ...o }); };
// o: lit 灯っている・broken 割れて いる・f ほのお 0〜1・dim くらい 所
export function hexLamp(g, o = {}) {
  const m = o.broken ? LD : LB, r = 8;
  g.P(hexP(10, -3), m, { lw: 0.8 }); hexBand(g, 10, -3, 10.4, 0, m); g.P(hexP(9, -3.4), m, { lw: 0.6 }); // 台
  // 中: 油つぼと しん
  const bk = hexP(r, -4), tp = hexP(r, -24); g.P([tp[0], tp[5], tp[4], tp[3], bk[3], bk[4], bk[5], bk[0]], o.lit ? ['#fff0b0', '#ffc860', '#e88c30'] : ['#6c7c90', '#3c4860', '#20283c'], { lw: 0.6 });
  g.E(0, -5.6, 4.4, 2, m, { lw: 0.7 }); g.R(-3.4, -8, 6.8, 2.8, m, { rad: 1, lw: 0.7 }); g.R(-1.2, -9.8, 2.4, 2.2, M.wax, { rad: 0.4, lw: 0.6 }); if (o.lit) { g.glow(0, -14, 9, '#fffbe0', 0.9); g.fire(0, -9.2, 1.25, o.f || 0); }
  // ガラス 3まい
  const a = hexP(r, -4), b = hexP(r, -24), pane = (i, gl) => { const q = [a[i], a[i + 1], b[i + 1], b[i]]; g.P(q, gl, { lw: 0.5 }); g.clip((c) => { q.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }, () => { g.L([[a[i][0] + 1, -22], [a[i][0] + 3.4, -7]], 'rgba(255,255,255,0.35)', 1.1); }); }, gl = o.lit ? ['rgba(255,250,215,0.42)', 'rgba(255,220,130,0.22)', 'rgba(255,170,70,0.28)'] : ['rgba(235,248,255,0.42)', 'rgba(170,205,230,0.2)', 'rgba(120,150,190,0.3)'];
  if (!o.broken) for (const i of [0, 1, 2]) pane(i, gl); else {
    pane(0, ['rgba(40,30,30,0.75)', 'rgba(60,50,50,0.5)', 'rgba(150,170,190,0.3)']); // すすけた 1まいだけ 残る
    for (const l of [[[-4, -2.2], [4, -2.2], [4, -6], [2.4, -4.6], [1, -8.4], [-0.6, -4.8], [-2.2, -10], [-4, -7]], [[-4, -22], [4, -22], [4, -17], [2.6, -20], [0.4, -18.2], [-1.4, -20.6], [-4, -15]], [[4, -2.2], [8, -4], [8, -9], [6.4, -5.6], [4, -8]], [[8, -24], [8, -19.4], [6, -22.2], [4, -21], [4, -22]]]) g.P(l, ['rgba(60,46,44,0.8)', 'rgba(120,130,145,0.5)', 'rgba(210,230,245,0.55)'], { lw: 0.6 });
  }
  for (const i of [0, 1, 2, 3]) g.rod([a[i], o.broken && i === 2 ? [b[i][0] + 0.8, b[i][1] + 0.6] : b[i]], m, 1); // 柱
  const T = () => { hexBand(g, 10, -24.6, 10, -23, m); hexBand(g, 3.6, -32, 10, -24.6, m); g.P(hexP(3.6, -32), m, { lw: 0.7 }); g.R(-2, -35.4, 4, 3.4, m, { rad: 0.8, lw: 0.8 }); g.E(0, -36, 2.4, 1.2, m, { lw: 0.7 }); g.E(0, -40, 4, 3.8, null, { lw: 3.2 }); g.E(0, -40, 4, 3.8, null, { lw: 1.6, line: m[1] }); g.L([[-7.6, -25.8], [-3, -31.4]], alpha('#ffffff', o.broken ? 0.25 : 0.7), 0.7); };
  if (o.broken) g.at(1.2, -1, 0.06, 1, T); else T(); if (o.broken) { g.L([[4.6, -28.4], [6, -26.6], [5.2, -25]], alpha('#2a1408', 0.8), 0.7); } else g.spark(-6, -29, 2, '#ffffff', 0.9);
}
export const lampGlow = (g, x, y, r, a = 1) => { const c = g.c; c.save(); c.globalCompositeOperation = 'lighter'; g.glow(x, y, r, '#ffb050', 0.42 * a); g.glow(x, y, r * 0.42, '#ffe0a0', 0.42 * a); c.restore(); };
// ランプの 底（うら）: 正しい 六角形と つばめの印
export function lampUnder(g, r, o = {}) {
  const hx = (q, a = 0) => Array.from({ length: 6 }, (_, i) => [cos(i / 6 * TAU + a) * q, sin(i / 6 * TAU + a) * q]);
  g.P(hx(r), LD, { lw: 1.6 }); g.P(hx(r * 0.93), LB, { lw: 0.8 }); g.P(hx(r * 0.8), ['#e8bc64', '#c48c38', '#9c6826'], { lw: 0.8 }); g.E(0, 0, r * 0.62, r * 0.62, ['#f4d080', '#d4a048', '#a87430'], { lw: 0.7 }); for (const [x, y] of hx(r * 0.865)) { g.E(x, y, r * 0.035, r * 0.035, LD, { lw: 0.6 }); }
  g.clip((c) => hx(r * 0.93).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), () => { const q = rnd(5); for (let i = 0; i < 26; i++) { const a = q() * TAU, d = q() * r, L = r * (0.04 + q() * 0.1); g.L([[cos(a) * d, sin(a) * d], [cos(a) * d + L, sin(a) * d + L * 0.3]], alpha(i % 2 ? '#fff4c8' : '#5c3a14', 0.4), r * 0.008); } });
  swallow(g, 0, -r * 0.01, r * (o.s || 0.42), '#5c3814', -0.6, '#fff0b8');
}
// ───── 赤い帽子 ─────（ヨナスが 編んだ、耳当ての ある 帽子。左の 耳当ては 2まい重ね）
export const HAT = ['#f47c6c', '#d0342c', '#7c1420'];
// あみ目（(x, y) は 毛糸の 目の 場所を 返す 関数）
export const knit = (g, f, nx, ny, s, col = HAT) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const [x, y] = f((i + 0.5) / nx, (j + 0.5) / ny), [x2, y2] = f((i + 0.5) / nx, (j + 0.5) / ny + 0.4 / ny); const w = s; g.L([[x - w * 0.5, y - w * 0.36], [x, y + w * 0.4]], alpha(col[0], 0.55), s * 0.2); g.L([[x + w * 0.5, y - w * 0.36], [x, y + w * 0.4]], alpha(col[2], 0.5), s * 0.2); void x2; void y2; } };
// かぶった 形（正面。頭の まん中が もと。t … 顔の 向き -1〜1）
export function redHat(g, o = {}) {
  const t = o.t || 0, dx = t * 2, big = g.big, flap = (d, two) => { const x = d * 17.4 + dx + t * 4; if (d * t < -0.2 && abs(x) < 9) return; if (two) g.S([[x - 6.6 + d, -9], [x + 6.8 + d, -9], [x + 6 + d, 6], [x + 2.4 + d, 13.6], [x - 1.4 + d, 13.6], [x - 5 + d, 6]], HAT, { lw: 1 }); g.S([[x - 6, -11], [x + 6, -11], [x + 5.4, 4], [x + 2, 12], [x - 2, 12], [x - 5.4, 4]], HAT, { lw: 1.1 }); if (big) knit(g, (u, v) => [x + (u - 0.5) * 9 * (1 - v * 0.5), -7 + v * 16], 4, 6, 2.1); const e = [x + d * 1.6, 22]; g.rod([[x, 12], [x + d * 0.6, 17], e], HAT, 1.5); g.E(e[0], e[1] + 1.6, 1.9, 2.3, HAT, { lw: 0.8 }); };
  if (!o.noFlap) { flap(-1, 0); flap(1, 1); }
  g.S([[-20.6 + dx, -7], [-21.6 + dx, -19], [-14 + dx, -31], [0, -35], [14 + dx, -31], [21.6 + dx, -19], [20.6 + dx, -7], [0 + dx, -11]], HAT, { lw: 1.2 });
  if (big) { g.clip((c) => { c.moveTo(-20 + dx, -8); c.quadraticCurveTo(-22 + dx, -30, 0, -33.6); c.quadraticCurveTo(22 + dx, -30, 20 + dx, -8); c.quadraticCurveTo(dx, -11.6, -20 + dx, -8); }, () => knit(g, (u, v) => { const a = (u - 0.5) * 2; return [a * (13 + v * 9) + dx, -33 + v * 24 - (1 - a * a) * 1.4]; }, 13, 9, 3)); }
  g.S([[-21 + dx, -5.6], [-21.4 + dx, -12.6], [dx, -16.4], [21.4 + dx, -12.6], [21 + dx, -5.6], [dx, -9.4]], [HAT[0], '#dc4034', HAT[2]], { lw: 1.1 }); if (big) for (let i = -8; i <= 8; i++) g.L([[i * 2.4 + dx, -14.6 + abs(i) * 0.34], [i * 2.4 + dx, -8.8 + abs(i) * 0.28]], alpha(HAT[2], 0.55), 0.6);
  g.E(dx * 0.4, -35.4, 5, 4.6, HAT, { lw: 1 }); if (big) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.L([[dx * 0.4 + cos(a) * 1.6, -35.4 + sin(a) * 1.4], [dx * 0.4 + cos(a + 0.3) * 4.2, -35.4 + sin(a + 0.3) * 3.8]], alpha(i % 2 ? HAT[0] : HAT[2], 0.6), 0.5); }
}
// ───── 人 ─────
// むねから 上（顔の もとの ざひょう。o: turn 目と 口の 向き -5〜5・under 体の 前に かく 物・noTop）
export function bust(g, id, mood = 'norm', o = {}) { const P = PEOPLE[id], m = P.hair, T = { ...P, turn: o.turn || 0 }; P.back?.(g, m); if (!o.noBody) P.body(g, P); const h = () => { face(g, T, mood, !!o.blink); P.hairF(g, m); if (!o.noTop) P.top?.(g, m); if (o.wet) wetCloth(g); if (mood === 'worry' && !o.dry) sweat(g); }; if (o.tilt) g.at(0, 24, o.tilt, 1, () => g.at(0, -24, 0, 1, h)); else h(); o.after?.(); }
// ロザリーの ほおの ぬれ布（あごの 下から 頭の 上で むすぶ）
export function wetCloth(g) {
  const W = ['#ffffff', '#e4eef6', '#a4b8cc'];
  for (const d of [-1, 1]) g.S([[d * 18.4, -20], [d * 21, -6], [d * 19.4, 8], [d * 13, 18], [d * 9, 15], [d * 14.6, 6], [d * 16.4, -6], [d * 15, -20]], W, { lw: 0.9 }); g.S([[-14.5, 14], [-8, 21], [0, 23.4], [8, 21], [14.5, 14], [11, 23], [0, 27.4], [-11, 23]], W, { lw: 0.9 });
  g.S([[7.4, 3], [14, 0.6], [19.6, 3], [19.4, 10], [13.6, 16], [8.4, 13]], ['#f4fbff', '#c8def0', '#8cacc8'], { lw: 1 }); g.L([[9.4, 6], [14, 4.4], [18, 5.6]], alpha('#7c9cbc', 0.7), 0.6, { s: 1 }); g.L([[10, 10], [14, 8.6], [18, 9]], alpha('#7c9cbc', 0.7), 0.6, { s: 1 }); // ほおの ぬれた 布
  for (const [x, y] of [[12, 19.4], [16.4, 14.6]]) g.S([[x, y - 1.6], [x + 1, y + 0.6], [x, y + 1.6], [x - 1, y + 0.6]], '#a8dcf8', { lw: 0.5 }); g.S([[-3, -29], [-10, -35], [-9, -28]], W, { lw: 0.8 }); g.S([[3, -29], [10, -35], [9, -28]], W, { lw: 0.8 }); g.E(0, -29, 2.6, 2.2, W, { lw: 0.8 });
}
// そで（かた → ひじ → 手首）と 手。手は 丸い こぶし（open … 指を 開く）
export function arm(g, l, m, s, o = {}) { const w = o.w || 9, [a, b, e] = l, c = g.c, path = () => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...e); }; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; path(); c.strokeStyle = LINE; c.lineWidth = w + g.lw0 * 2.2; c.stroke(); path(); c.strokeStyle = m[1]; c.lineWidth = w; c.stroke(); c.translate(-w * 0.16, -w * 0.16); path(); c.strokeStyle = alpha(m[0], 0.6); c.lineWidth = w * 0.36; c.stroke(); c.restore(); const q = Math.atan2(e[1] - b[1], e[0] - b[0]); g.at(e[0], e[1], q, 1, () => { g.R(-1.6, -w * 0.54, 3.4, w * 1.08, o.cuff || m, { rad: 1.2, lw: 0.9 }); }); if (!o.noHand) hand(g, e[0] + cos(q) * w * 0.62, e[1] + sin(q) * w * 0.62, s, q, (o.h || w * 0.1), o.open); }
export function hand(g, x, y, s, a = 0, k = 1, open = 0) { g.at(x, y, a, k, () => { if (open) { for (const [b, l] of [[-0.5, 6.4], [-0.16, 7.4], [0.16, 7.2], [0.5, 6]]) g.rod([[0, sin(b) * 4], [l * cos(b), sin(b) * l * 1.1]], s, 2.2); g.rod([[-1, -3.4], [2.4, -6.6]], s, 2.2); } g.E(0, 0, 4.4, 4, s, { lw: 0.9 }); if (!open) for (const y0 of [-1.8, 0, 1.8]) g.L([[1.6, y0], [4, y0 * 1.05]], alpha(s[2], 0.8), 0.5); }); }
// 立つ 姿。(0, 0) 足もと、せの たかさ 約 150（顔の もとの ざひょうで）
const LOW = { c1_1: { k: 'dress', m: '#5c8c54', apron: 1 }, c1_2: { k: 'pants', m: '#54402c', coat: '#3c6458', to: 104 }, c1_3: { k: 'pants', m: '#3c2430', coat: '#8c2440', to: 92 }, c1_4: { k: 'dress', m: '#34384c', coat: '#5c7c9c', to: 98 } };
export function whole(g, id, mood = 'norm', o = {}) {
  const L0 = LOW[id], m = K3(L0.m), P = PEOPLE[id], co = L0.coat ? K3(L0.coat) : m; g.at(0, -146, 0, 1, () => {
    for (const d of [-1, 1]) g.S([[d * 5, 138], [d * 14, 138], [d * 17, 146], [d * 3, 146.6]], K3('#4c3024'), { lw: 1 });
    if (L0.k === 'pants') for (const d of [1, -1]) g.S([[d * 0.6, 84], [d * 16, 84], [d * 14.6, 140], [d * 4, 140]], m, { lw: 1.1 }); else g.S([[-18, 62], [18, 62], [27, 100], [29, 137], [0, 141], [-29, 137], [-27, 100]], m, { lw: 1.2 });
    if (L0.coat) { g.S([[-24, 60], [24, 60], [25, 84], [27, L0.to], [2, L0.to + 2], [-27, L0.to], [-25, 84]], co, { lw: 1.2 }); g.L([[0, 62], [0, L0.to]], alpha(co[2], 0.8), 0.9); } else g.S([[-22, 56], [22, 56], [19, 70], [-19, 70]], m, { lw: 0 });
    if (L0.apron) { g.S([[-14, 62], [14, 62], [20, 100], [17, 124], [0, 128], [-17, 124], [-20, 100]], M.cloth, { lw: 1.1 }); g.P([[-20, 62], [20, 62], [20, 66], [-20, 66]], M.cloth, { lw: 0.9 }); }
    bust(g, id, mood, o); const A = o.arms || [0, 0]; for (const [d, q] of [[-1, A[0]], [1, A[1]]]) if (q !== null) arm(g, q || [[d * 25, 37], [d * 31, 58], [d * 26.4, 78]], co, P.skin, { w: 10 });
  });
}
// ───── 場面の 台 ─────  paint は 1回だけ（とっておく）・tick は 毎回。もとは まん中、短い ほう = 100
//   f … { w, h（たんい）, x0, x1, y0, y1, wide, sp 横の 広げ方 }
const store = new Map(); let used = 0;
//   pad … 下の 文の 窓が かぶる 高さ（ドット）。まん中と 100 は、かぶらない 所で はかる（f.y1 は 紙の 下の はし）
export function stage(ctx, key, w, h, def, ms, pad = 0) {
  const k = min(3, ctx.getTransform?.().a || 1), W = max(4, round(w * k)), H = max(4, round(h * k)), V = H - pad * k, u = min(W, V) / 100, id = `${key}|${W}x${H}`, f = { w: W / u, h: H / u, x0: -W / u / 2, x1: W / u / 2, y0: -V / u / 2, y1: H / u - V / u / 2, s1: V / u / 2, wide: W > V * 1.25, sp: cl(W / u / 100, 1, 1.9), px: u };
  let e = store.get(id); const set = (x, big = true) => { x.setTransform(u, 0, 0, u, W / 2, V / 2); const g = brush(x, big); g.lw0 = max(0.42, 0.62 / max(1, u / 3)); return g; };
  if (!e) { let area = W * H; for (const [q, v] of store) { if (used + area < 14e6) break; used -= v.area; v.c.width = 0; store.delete(q); } const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.lineJoin = 'round'; e = { c, area, s: def(f) || {} }; e.s.paint?.(set(x), f); store.set(id, e); used += area; } else { store.delete(id); store.set(id, e); }
  ctx.save(); ctx.drawImage(e.c, 0, 0, w, h); if (e.s.tick) { ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); ctx.translate(w / 2, (h - pad) / 2); const v = min(w, h - pad) / 100; ctx.scale(v, v); const g = brush(ctx, true); g.lw0 = 0.5; e.s.tick(g, ms / 1000, f); } ctx.restore(); return e;
}
// 小さく 焼いた 部品（動く 物）。(x, y) は まん中
export const part = (f, w, h, fn) => { const c = document.createElement('canvas'), u = f.px; c.width = max(2, round(w * u)); c.height = max(2, round(h * u)); const x = c.getContext('2d'); x.setTransform(u, 0, 0, u, c.width / 2, c.height / 2); const g = brush(x, true); g.lw0 = max(0.42, 0.62 / max(1, u / 3)); fn(g); return { c, w, h }; };
export const putPart = (g, p, x, y, a = 0, k = 1) => g.at(x, y, a, k, () => g.c.drawImage(p.c, -p.w / 2, -p.h / 2, p.w, p.h));
export const vig = (g, f, a = 0.6, col = '10,4,20') => { const c = g.c, q = c.createRadialGradient(0, 0, min(f.w, f.h) * 0.36, 0, 0, Math.hypot(f.w, f.h) * 0.56); q.addColorStop(0, `rgba(${col},0)`); q.addColorStop(1, `rgba(${col},${a})`); c.fillStyle = q; c.fillRect(f.x0, f.y0, f.w, f.h); };
export const tint = (g, f, col, op = 'multiply', a = 1) => { const c = g.c; c.save(); c.globalCompositeOperation = op; c.globalAlpha = a; c.fillStyle = col; c.fillRect(f.x0 - 1, f.y0 - 1, f.w + 2, f.h + 2); c.restore(); };
// 雪（音の ない ように ふる／吹雪）
export const snowfall = (g, f, s, n, o = {}) => { const r = rnd(o.seed || 11), c = g.c, B = o.box || [f.x0, f.y0, f.x1, f.y1], w = B[2] - B[0], h = B[3] - B[1]; c.fillStyle = o.col || '#ffffff'; for (let i = 0; i < n; i++) { const z = 0.4 + r() * 0.8, vx = (o.wind ?? 6) * z, vy = (o.fall ?? 12) * z, x = (((r() * w + vx * s) % w) + w) % w, y = (r() * h + vy * s) % h, q = (o.size || 0.7) * z; c.globalAlpha = (o.a || 0.8) * (0.4 + z * 0.5); c.beginPath(); if (o.streak) { c.ellipse(B[0] + x, B[1] + y, q * 2.6, q * 0.55, Math.atan2(vy, vx), 0, TAU); } else c.arc(B[0] + x + sin(s + i) * 0.8, B[1] + y, q, 0, TAU); c.fill(); } c.globalAlpha = 1; };
