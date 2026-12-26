// 横から見る 冒険 ★4「嵐の夜の 海橋」の 絵: 雲と 海・雨・ふき流し・突風・落雷・宝箱・海竜 ネブラス
//   色は famact-bg.js の THEMES.bridge4、動きは shared/famact-high.js。雷の 光は、落ちた 所の まわりだけ（画面 ぜんぶは 光らせない）
import { star, words, bossSign, edgeSign, floorMark, shadow, save } from './famact-art.js';
import { dizzy } from './famact-props.js';
import { rnd } from './famact-bg.js';
import { NEB, BOLT } from '../../shared/data/famact-high.js';

const TAU = Math.PI * 2, LINE = '#241a2e', cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const RED = ['#ff3b30', '#ffd34d'], BLUE = ['#2f8cff', '#bfe6ff'];
const lg = (x, y0, y1, l) => { const g = x.createLinearGradient(0, y0, 0, y1); l.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
const cloud = (x, X, Y, r, c) => { for (const [k, dy] of [[1, 0.18], [0, 0]]) { x.fillStyle = c[k]; for (let i = -3; i <= 3; i++) { x.beginPath(); x.ellipse(X + i * r * 0.7, Y + dy * r - (i % 2 ? 0.16 : 0.32) * r, r * (0.74 - Math.abs(i) * 0.1), r * (0.5 - Math.abs(i) * 0.07), 0, 0, 7); x.fill(); } } };

// ───── 遠くの 景色（famact-bg.js の paintLayers から。いちど かいて、毎コマは はるだけ）─────
export function stormLayers(layer, wrap) {
  layer(34, 24, 0.05, 6, 0.4, (x, P, H0) => { const H = H0 - 4; x.translate(0, 4); // 雲の 切れ間の 光・水平線（上は 4マス あける … 雲が まっすぐ 切れない）
    const g = x.createRadialGradient(20, 5, 0.5, 20, 5, 9); g.addColorStop(0, 'rgba(150,190,255,0.55)'); g.addColorStop(0.4, 'rgba(100,130,220,0.22)'); g.addColorStop(1, 'rgba(60,80,160,0)'); x.fillStyle = g; x.fillRect(11, -4, 18, 19);
    wrap(x, P, () => { for (let i = 0; i < 16; i++) cloud(x, rnd(i, 1) * P, 1 + rnd(i, 2) * 4.4, 1.7 + rnd(i, 3) * 1.6, i % 3 ? ['#1c2342', '#0e1230'] : ['#33406a', '#1a2146']); });
    x.fillStyle = lg(x, 12.4, H, [[0, '#38507a'], [0.2, '#22345a'], [1, '#101b36']]); x.fillRect(0, 12.4, P, H);
    x.strokeStyle = 'rgba(150,190,225,0.28)'; x.lineWidth = 0.05; for (let i = 0; i < 40; i++) { const X = rnd(i, 7) * P, Y = 12.6 + rnd(i, 8) * 2.4, w = 0.5 + rnd(i, 9) * 1.4; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + w, Y); x.stroke(); }
  });
  layer(30, 17, 0.13, 3, 0.45, (x, P) => wrap(x, P, () => { x.translate(0, 3); for (let i = 0; i < 9; i++) cloud(x, rnd(i, 61) * P, 1 + rnd(i, 62) * 4.6, 1.2 + rnd(i, 63) * 1.3, ['#2a3560', '#131a3c']); }), 0.5);
  layer(30, 17, 0.27, 6.4, 0.7, (x, P, H) => wrap(x, P, () => { // くずれた 石の 橋（アーチ）
    const c = ['#2b365c', '#1c2545', '#3c4a76'], top = 8.6;
    for (let i = 0; i < 4; i++) {
      const X = i * 7.5 + 1, h = i === 2 ? 2.4 : 0; // 1本は 途中で おれて いる
      x.fillStyle = c[1]; x.fillRect(X - 0.12, top + h, 1.9, H); x.fillStyle = c[0]; x.fillRect(X, top + h, 1.6, H); x.fillStyle = c[2]; x.fillRect(X + 0.12, top + h, 0.25, H);
      if (i !== 2) { x.fillStyle = c[0]; x.beginPath(); x.moveTo(X - 2.6 - (i === 3 ? -1.4 : 0), top); x.lineTo(X + (i === 1 ? 3.4 : 7.5), top); x.lineTo(X + (i === 1 ? 3 : 7.5), top + 0.9); x.quadraticCurveTo(X + 3, top + 0.9, X + 1.6, top + 4); x.lineTo(X, top + 4); x.quadraticCurveTo(X - 0.6, top + 1.4, X - 2.4, top + 1); x.fill(); x.fillStyle = c[2]; x.fillRect(X - 1.2, top, i === 1 ? 4.4 : 8.7, 0.16); for (let k = 0; k < (i === 1 ? 3 : 6); k++) { x.fillStyle = c[0]; x.fillRect(X - 0.8 + k * 1.3, top - 0.7, 0.75, 0.72); } } else for (let k = 0; k < 4; k++) { x.fillStyle = c[0]; x.fillRect(X + k * 0.4, top + h - 0.3 - rnd(k, 4) * 0.7, 0.42, 1); }
      x.fillStyle = 'rgba(190,220,245,0.4)'; x.beginPath(); x.ellipse(X + 0.8, H - 3.6, 1.7, 0.2, 0, 0, 7); x.fill();
    }
  }));
  layer(24, 8, 0.5, 8.2, 0.55, (x, P, H) => { // 手前の 大波
    const Y = (X) => 2 - 0.75 * Math.abs(Math.sin((X / P) * TAU * 2.5)) - 0.35 * Math.sin((X / P) * TAU * 6);
    x.fillStyle = lg(x, 1, H, [[0, '#2a4068'], [0.3, '#182747'], [1, '#0c152c']]); x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 120; i++) x.lineTo((i / 120) * P, Y((i / 120) * P)); x.lineTo(P, H); x.fill();
    x.strokeStyle = '#7f9fc4'; x.lineWidth = 0.08; x.beginPath(); for (let i = 0; i <= 120; i++) x.lineTo((i / 120) * P, Y((i / 120) * P)); x.stroke();
  }, 0.9);
}

// ───── 橋の 下の 海（毎コマ。ボスの 手前と うしろ）─────
function sea(x, cx, vw, y, a, sp, now, c, top, bottom) {
  const n = save.q > 1 ? 16 : 30, Y = (X) => y - a * Math.abs(Math.sin(X * 0.62 + (now / 900) * sp)) - a * 0.45 * Math.sin(X * 1.7 + (now / 620) * sp);
  x.fillStyle = c; x.beginPath(); x.moveTo(cx - 1, bottom); for (let i = 0; i <= n; i++) { const X = cx - 1 + ((vw + 2) * i) / n; x.lineTo(X, Y(X)); } x.lineTo(cx + vw + 1, bottom); x.fill();
  x.strokeStyle = top; x.lineWidth = 0.07; x.beginPath(); for (let i = 0; i <= n; i++) { const X = cx - 1 + ((vw + 2) * i) / n; x.lineTo(X, Y(X)); } x.stroke();
}
export const seaBack = (x, cx, vw, now, bottom) => sea(x, cx, vw, 12.7, 0.34, 1, now, '#1b2a4c', '#5f7ea6', bottom);
export const seaFront = (x, cx, vw, now, bottom) => sea(x, cx, vw, 13.35, 0.4, -1.3, now, '#101c36', '#7fa4c8', bottom);

// 雨（1本の 線の あつまり。1回で ぬる）。g … 今の 風（±1〜）
export function rain(x, cx, cy, vw, vh, now, g = 0) {
  const n = [70, 44, 26, 0][save.q]; if (!n) return;
  const sl = 0.26 - g * 1.1, sp = 21;
  x.strokeStyle = 'rgba(190,215,245,0.34)'; x.lineWidth = 0.028; x.beginPath();
  for (let i = 0; i < n; i++) { const L = 0.55 + rnd(i, 41) * 0.4, Y = ((rnd(i, 42) * (vh + 2) + (now / 1000) * sp * (0.8 + rnd(i, 43) * 0.4)) % (vh + 2)) - 1, X = (((rnd(i, 44) * (vw + 4) - Y * sl - cx * 0.5) % (vw + 4)) + vw + 4) % (vw + 4) - 2; x.moveTo(cx + X, cy + Y); x.lineTo(cx + X - sl * L, cy + Y + L * (1 - Math.min(0.55, Math.abs(g) * 0.5))); }
  x.stroke();
}

// ───── ふき流しと 突風 ─────
export function sockDraw(x, X, Y, w, g, now) {
  const H = 3.7, top = Y - H, d = w.d;
  x.strokeStyle = LINE; x.lineCap = 'butt'; x.lineWidth = 0.26; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, top - 0.1); x.stroke(); x.strokeStyle = '#8d93ac'; x.lineWidth = 0.13; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, top - 0.05); x.stroke();
  x.fillStyle = LINE; x.beginPath(); x.arc(X, top - 0.1, 0.2, 0, TAU); x.fill(); x.fillStyle = '#ffd95a'; x.beginPath(); x.arc(X, top - 0.1, 0.13, 0, TAU); x.fill();
  // 下がって いる（しずか）→ 真横（風が 来る）
  const on = g.on ? 1 : 0, a = 1.42 * (1 - g.up) + Math.sin(now / (on ? 45 : 260)) * (on ? 0.09 : 0.05), n = 5, L = 0.44; let px = X, py = top + 0.35;
  for (let i = 0; i < n; i++) {
    const b = a + Math.sin(now / (on ? 50 : 210) - i) * (0.05 + i * (on ? 0.045 : 0.02)), qx = px + d * Math.cos(b) * L, qy = py + Math.sin(b) * L, r0 = 0.36 - i * 0.045, r1 = 0.36 - (i + 1) * 0.045, nx = -Math.sin(b), ny = Math.cos(b);
    const P = [[px + d * nx * r0, py + ny * r0], [qx + d * nx * r1, qy + ny * r1], [qx - d * nx * r1, qy - ny * r1], [px - d * nx * r0, py - ny * r0]];
    x.beginPath(); P.forEach(([A, B]) => x.lineTo(A, B)); x.closePath(); x.strokeStyle = LINE; x.lineWidth = 0.13; x.lineJoin = 'round'; x.stroke(); x.fillStyle = i % 2 ? '#f4e6d0' : '#e0453c'; x.fill(); px = qx; py = qy;
  }
  if (g.warn && Math.floor(now / 120) % 3) words(x, '！', X, top - 0.85, 0.9, '#ffe45c');
}
// 風の すじ（ふいて いる 間と、その 前の 1秒）
export function gustDraw(x, w, g, cx, cy, vw, vh, now) {
  const k = g.on ? Math.min(1, g.on * 7, (1 - g.on) * 5) : g.warn * 0.3; if (k <= 0) return;
  const n = [30, 18, 12, 8][save.q], x0 = Math.max(cx - 2, w.x0 - 1), x1 = Math.min(cx + vw + 2, w.x1 + 1), W = Math.max(1, x1 - x0); if (x1 <= x0) return;
  x.lineCap = 'round';
  for (const [c, lw, a] of [['#cfe6ff', 0.05, 0.6], ['#ffffff', 0.1, 0.5]]) { x.strokeStyle = c; x.lineWidth = lw; x.globalAlpha = a * k; x.beginPath(); for (let i = lw > 0.07 ? 0 : 1; i < n; i += 2) { const Y = 3 + rnd(i, 31) * 8.6, s = 24 + rnd(i, 33) * 16, L = 1.6 + rnd(i, 34) * 2.8, q = (((rnd(i, 32) * W + w.d * (now / 1000) * s) % W) + W) % W, X = x0 + q; x.moveTo(X, Y); x.quadraticCurveTo(X - w.d * L * 0.5, Y - 0.16, X - w.d * L, Y + 0.1); } x.stroke(); }
  x.globalAlpha = 1;
}
// 自分の 頭の 上: 風が 来るまで（たて の しるしと、へって いく 輪）
export function braceSign(x, X, Y, g, held, now) {
  if (!g.warn && !(g.on && !held)) return;
  bossSign(x, X, Y, true, 1, now); x.strokeStyle = '#fff'; x.lineWidth = 0.12; x.beginPath(); x.arc(X, Y, 0.9, -Math.PI / 2, -Math.PI / 2 + TAU * (g.on ? 1 : 1 - g.warn)); x.stroke();
  words(x, held ? 'そのまま！' : 'ふんばれ！', X, Y - 1.25, 0.56, held ? '#c8f7ff' : '#9fe8ff');
}

// ───── 落雷 ─────
export function boltMark(x, o, now, sky) { // 赤い 輪・上から さす すじ・「！」
  const r = BOLT.r; x.fillStyle = lg(x, Math.max(sky, o.y - 5), o.y, [[0, 'rgba(255,70,50,0)'], [1, `rgba(255,70,50,${0.16 + 0.3 * o.k})`]]); x.fillRect(o.x - r, Math.max(sky, o.y - 5), r * 2, Math.min(5, o.y - sky));
  floorMark(x, o.x, o.y, r, 0.22, o.k, now, false);
  words(x, '！', o.x, o.y - 1.15 - Math.abs(Math.sin(now / 130)) * 0.12, 0.62 + 0.3 * o.k, '#ff8a6a');
}
export function boltDraw(x, o, sky) {
  const u = o.on, a = Math.min(1, (1 - u) * 1.8), l = [[o.x + (rnd(o.n, 1) - 0.5) * 3, sky]], y0 = sky, n = 7;
  for (let i = 1; i < n; i++) l.push([o.x + (rnd(o.n * 9 + i, Math.floor(o.x)) - 0.5) * 1.5 * (1 - i / n), y0 + ((o.y - y0) * i) / n]); l.push([o.x, o.y]);
  const g = x.createRadialGradient(o.x, o.y - 0.4, 0.1, o.x, o.y - 0.4, 2.6); g.addColorStop(0, `rgba(220,240,255,${0.75 * a})`); g.addColorStop(1, 'rgba(110,170,255,0)'); x.fillStyle = g; x.fillRect(o.x - 2.6, o.y - 3, 5.2, 3.2);
  x.lineJoin = 'miter'; x.lineCap = 'round'; for (const [w, c] of [[0.62, `rgba(120,190,255,${0.3 * a})`], [0.3, `rgba(170,225,255,${0.7 * a})`], [0.12, `rgba(255,255,255,${a})`]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); l.forEach(([A, B], i) => (i ? x.lineTo(A, B) : x.moveTo(A, B))); x.stroke(); } x.lineJoin = 'round';
}

// ───── 宝箱 ─────
export function chestDraw(x, X, Y, open, now) {
  const b = open ? 0 : Math.abs(Math.sin(now / 520)) ** 8 * 0.12; x.save(); x.translate(X, Y - b);
  if (!open) { const g = x.createRadialGradient(0, -0.6, 0.1, 0, -0.6, 2.2); g.addColorStop(0, 'rgba(255,220,110,0.55)'); g.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = g; x.fillRect(-2.2, -2.8, 4.4, 2.9); }
  x.fillStyle = LINE; x.fillRect(-0.88, -0.86, 1.76, 0.88); x.fillStyle = '#8a4a2c'; x.fillRect(-0.79, -0.78, 1.58, 0.72); x.fillStyle = '#b56a3a'; x.fillRect(-0.79, -0.78, 1.58, 0.22); x.fillStyle = '#ffcf5a'; for (const q of [-0.62, 0.42]) x.fillRect(q, -0.78, 0.2, 0.72);
  if (open) { x.fillStyle = LINE; x.beginPath(); x.roundRect?.(-0.88, -1.6, 1.76, 0.62, 0.2); x.fill(); x.fillStyle = '#6a3824'; x.fillRect(-0.78, -1.5, 1.56, 0.42); x.fillStyle = '#2c1720'; x.fillRect(-0.74, -0.98, 1.48, 0.16); } else { x.fillStyle = LINE; x.beginPath(); x.roundRect?.(-0.92, -1.42, 1.84, 0.66, [0.42, 0.42, 0, 0]); x.fill(); x.fillStyle = '#a35c34'; x.beginPath(); x.roundRect?.(-0.82, -1.32, 1.64, 0.52, [0.34, 0.34, 0, 0]); x.fill(); x.fillStyle = '#ffcf5a'; for (const q of [-0.62, 0.42]) x.fillRect(q, -1.3, 0.2, 0.5); x.fillStyle = LINE; x.fillRect(-0.21, -0.98, 0.42, 0.5); x.fillStyle = '#ffe9a0'; x.fillRect(-0.14, -0.91, 0.28, 0.36); for (let i = 0; i < 2; i++) star(x, [-1.1, 1][i], -1.3 - i * 0.4, 0.2 * Math.abs(Math.sin(now / 300 + i * 2)), 0, '#fffbe0'); }
  x.restore();
}

// ───── 海竜 ネブラス ─────
export const NEB_TALL = 8.25;
const HEAD = 2.95, JAW = [3.15, 3.62]; // 頭の まん中が 絵の まん中から どれだけ 前か・あごの 下が 絵の 下から どれだけ 上か（口を ひらく・とじる）
export const nebWarm = (art) => { for (let i = 0; i < 3; i++) art.mon('side_kairyu', i, NEB_TALL, false); };
const place = (o, y, f) => ({ X: o.x - o.d * HEAD, Y: y + JAW[f ? 1 : 0] - o.up });
function put(x, c, X, Y, d, { rot = 0, a = 1, white = null, cut = 0 } = {}) { // cut … この 高さより 上・頭の 分だけ（橋の 手前に かさねる）
  x.save(); if (cut) { x.beginPath(); x.rect(cut.x0, cut.y0, cut.x1 - cut.x0, cut.y1 - cut.y0); x.clip(); }
  x.translate(X, Y); x.scale(-d, 1); if (rot) { x.translate(-HEAD, -4); x.rotate(rot); x.translate(HEAD, 4); } x.globalAlpha *= a;
  for (const q of [c.cv, white]) if (q) { if (q === white) x.globalAlpha *= 0.32; x.drawImage(q, -c.w / 2, -c.h + c.foot, c.w, c.h); } x.restore();
}
const look = (o) => (o.pose === 'lay' ? 1 : o.pose === 'down' ? 2 : 0);
// 橋の うしろ（海の 中から のびる 首と 頭）。返す … 手前にも 頭を かさねるか
export function nebBack(x, art, B, o, y, now, flash) {
  if (o.up <= -4.9) return;
  const f = look(o), c = art.mon('side_kairyu', f, NEB_TALL, f === 0), P = place(o, y, f), hu = (now - flash) / 200;
  let X = P.X + (o.pose === 'roar' || (o.pose === 'wind' && o.band) ? Math.sin(now / 24) * 0.06 * o.k : 0) + (hu < 1 ? Math.sin(now / 11) * 0.08 : 0), rot = o.pose === 'wind' && o.mark ? -0.16 * cl((o.up + 1) / 3) : o.pose === 'hit' && o.mark ? 0.1 : o.pose === 'down' ? 0.2 * o.k : 0;
  if (o.pose === 'down') X += Math.sin(now / 25) * 0.1;
  o.pic = { X, Y: P.Y, rot };
  if (!c) { x.fillStyle = '#10203e'; x.beginPath(); x.ellipse(o.x, y - o.up - 1.2, 2.6, 1.2, 0, 0, TAU); x.fill(); x.fillRect(o.x - o.d * 2 - 0.8, y - o.up - 1, 1.6, 6); x.fillStyle = '#ffb428'; x.beginPath(); x.ellipse(o.x + o.d * 0.6, y - o.up - 1.5, 0.4, 0.2, 0, 0, TAU); x.fill(); return; } // 絵が まだ できて いない
  put(x, c, X, P.Y, o.d, { rot });
}
// 水しぶき（首の ねもと）
export function nebFoam(x, o, now) {
  if (o.up <= -4.9) return; const X = o.x - o.d * 5.4, big = o.pose === 'hit' || o.pose === 'back' ? 1.4 : 1;
  for (let i = 0; i < (save.q ? 8 : 18); i++) { const a = -Math.PI * ((i % 9) + 0.5) / 9, r = (1.7 + (i > 8 ? 0.9 : 0)) * big, q = (now / 700 + i * 0.37) % 1; x.globalAlpha = 1 - q; x.fillStyle = i % 2 ? '#dcf0ff' : '#82afd7'; x.beginPath(); x.ellipse(X + Math.cos(a) * r * (0.6 + q * 0.7), 13.1 + Math.sin(a) * r * 0.5 * Math.sin(q * Math.PI), 0.12 + rnd(i, 9) * 0.13, 0.1 + rnd(i, 8) * 0.1, 0, 0, TAU); x.fill(); }
  x.globalAlpha = 1;
}
// 橋の 手前: しるし・頭（橋に 乗って いる 時）・あたま上の しるし
export function nebFront(x, art, B, o, y, now, { cx, cy, vw, vis = [cx, cx + vw], boss, flash }) {
  const s = B.seg, f = look(o), hu = (now - flash) / 200;
  if (boss && o.shade) { // もぐって いる: 橋の 上にも 影・ひろがる 波・ふき上がる しぶき（よこ持ちは 海が 見えない）
    const k = o.shade.k, X = o.shade.x + Math.sin(now / 240) * 0.1; x.fillStyle = '#050a1c';
    for (const [Y, w, h, a] of [[y - 0.02, 2.2, 0.3, 0.72], [13.25, 2.9, 0.42, 0.6]]) { x.globalAlpha = a * k; x.beginPath(); x.ellipse(X, Y, w, h, 0, 0, TAU); x.fill(); }
    x.strokeStyle = '#d6ecff'; x.lineWidth = 0.09; for (const Y of [y - 0.02, 13.2]) for (let i = 0; i < 2; i++) { const u = (now / 900 + i * 0.5) % 1; x.globalAlpha = k * (1 - u) * 0.95; x.beginPath(); x.ellipse(X, Y, 1.4 + u * 2, 0.2 + u * 0.22, 0, 0, TAU); x.stroke(); }
    x.fillStyle = '#bfe0ff'; for (let i = 0; i < 8; i++) { const u = (now / 620 + i * 0.29) % 1; x.globalAlpha = k * (1 - u) * 0.9; x.beginPath(); x.arc(X + (rnd(i, 77) - 0.5) * 3.4, y - 0.1 - Math.sin(u * Math.PI * 0.8) * (0.7 + rnd(i, 78) * 0.9), 0.08 + rnd(i, 79) * 0.08, 0, 7); x.fill(); }
    x.globalAlpha = Math.min(1, k * 1.6); for (let i = 4; i >= 0; i--) { const h = [1.05, 1.5, 1.25, 0.85, 0.5][i], X0 = X - o.d * (i * 0.72 - 1.2), Y = y + 0.02 + Math.sin(now / 170 - i) * 0.08; for (const [c, z] of [[LINE, 1], ['#7a2a78', 0.8]]) { x.fillStyle = c; x.beginPath(); x.moveTo(X0 + o.d * 0.5 * z, Y); x.quadraticCurveTo(X0 + o.d * 0.1, Y - h * 0.8 * z, X0 - o.d * 0.5 * z, Y - h * z); x.quadraticCurveTo(X0 - o.d * 0.28, Y - h * 0.4 * z, X0 - o.d * 0.34 * z, Y); x.fill(); } } // 橋の むこうを 切って すすむ 背びれ
    x.globalAlpha = 1;
  }
  if (boss && o.mark) { const M = o.mark; x.fillStyle = lg(x, y - 5, y, [[0, 'rgba(255,60,40,0)'], [1, `rgba(255,60,40,${0.14 + 0.3 * M.k})`]]); x.fillRect(M.x - M.r, y - 5, M.r * 2, 5); floorMark(x, M.x, y, M.r, 0.28, M.k, now, false); if (o.pose === 'wind') { edgeSign(x, M.x, y - 4, false, Math.min(1, M.k * 3), now, vis); if (s.pts.length > 1) words(x, `${o.i + 1}／${s.pts.length}`, M.x, y - 5.2, 0.5, '#ffd34d'); } }
  if (boss && o.band) { // なぎはらい: 橋の 上に 青い 帯と 矢印
    const q = o.band, k = 0.4 + 0.6 * q.k; x.globalAlpha = 0.14 + 0.2 * k; x.fillStyle = BLUE[0]; x.fillRect(s.a, y - q.h, s.b - s.a, q.h); x.globalAlpha = 0.95; x.strokeStyle = BLUE[1]; x.lineWidth = 0.1; x.beginPath(); for (let i = 0; i < 9; i++) { const X = s.a + (((i / 9 + (q.d * now) / 1900) % 1) + 1) % 1 * (s.b - s.a); x.moveTo(X - q.d * 0.3, y - q.h * 0.85); x.lineTo(X, y - q.h * 0.5); x.lineTo(X - q.d * 0.3, y - q.h * 0.15); } x.stroke(); x.globalAlpha = 1;
    if (o.pose === 'wind') { const X = cl(o.x, vis[0] + 1.9, vis[1] - 1.9); bossSign(x, X, Math.max(cy + 2.6, y - 3.4), true, q.k, now); words(x, q.d > 0 ? '→' : '←', X + q.d * 1.25, Math.max(cy + 2.6, y - 3.4), 0.9, '#bfe6ff'); }
  }
  if (o.up > -1.2 && o.pic && (o.pose === 'lay' || o.pose === 'hit' || o.pose === 'down' || (o.pose === 'back' && o.up > -0.6))) { const c = art.mon('side_kairyu', f, NEB_TALL, f === 0); if (c) { shadow(x, o.x, y - 0.02, 2.2); const xs = [o.x - o.d * 2.1, o.x + o.d * 4]; put(x, c, o.pic.X, o.pic.Y, o.d, { rot: o.pic.rot, white: hu < 0.5 ? art.white(c) : null, cut: { x0: Math.min(...xs), x1: Math.max(...xs), y0: y - 8, y1: y + 0.12 } }); } }
  if (boss && o.lay) { // 今だ: 技が 2倍
    if (s.z) dizzy(x, o.x, y - 3.2, now); const u = o.lay.left / s.lay, Y = y - 4.35; words(x, '技が2倍！', o.x, Y, 0.6 + Math.sin(now / 110) * 0.04, '#ffe45c'); x.fillStyle = LINE; x.fillRect(o.x - 1.36, Y + 0.42, 2.72, 0.26); x.fillStyle = '#ffe45c'; x.fillRect(o.x - 1.3, Y + 0.48, 2.6 * u, 0.14);
  }
}
// 音と ゆれ [時こく, 音, ゆれ]
export function nebCues(s, at) {
  if (s.m === 'roar') return [[500, 'boom', 14]];
  if (s.m === 'bite') return s.pts.flatMap((_, i) => { const a = at(i) + (i ? NEB.bite.next : NEB.bite.wind); return [[Math.max(0, a - 480), 'rumble', 3], [a + 60, 'boom', 10]]; });
  if (s.m === 'sweep') return Array.from({ length: s.n }, (_, i) => [NEB.sweep.wind + i * (NEB.sweep.go + NEB.sweep.gap), 'swing', 7]);
  return [];
}
