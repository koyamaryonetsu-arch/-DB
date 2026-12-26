// 横から見る 冒険 ★5「空飛ぶ 巨竜の 背中」の 絵: 夜明けの 雲と つばさ・うろこの 地面・鉄球・かたむきと 急降下の しるし・黒翼の将 ガルザード
//   色は famact-bg.js の THEMES.dragon5、動きは shared/famact-high.js。かたむきは、遠くの 景色だけを 回す（地面と 人は そのまま ＝ 遊びやすさは かわらない）
import { words, bossSign, shadow, putMon, star, save } from './famact-art.js';
import { dizzy } from './famact-props.js';
import { rnd } from './famact-bg.js';
import { GAR, SKY } from '../../shared/data/famact-high.js';

const TAU = Math.PI * 2, LINE = '#1c0d20', cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const RED = ['#ff3b30', '#ffd34d'], BLUE = ['#2f8cff', '#bfe6ff'];
const lg = (x, y0, y1, l) => { const g = x.createLinearGradient(0, y0, 0, y1); l.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
const cloud = (x, X, Y, r, c) => { for (const [k, dy] of [[1, 0.18], [0, 0]]) { x.fillStyle = c[k]; for (let i = -3; i <= 3; i++) { x.beginPath(); x.ellipse(X + i * r * 0.7, Y + dy * r - (i % 2 ? 0.16 : 0.32) * r, r * (0.74 - Math.abs(i) * 0.1), r * (0.5 - Math.abs(i) * 0.07), 0, 0, 7); x.fill(); } } };

// ───── 遠くの 景色（famact-bg.js の paintLayers から）─────
export function skyLayers(layer, wrap) {
  layer(36, 24, 0.03, 9, 0.4, (x, P, H) => { // 朝日・星・雲の 海
    const L = 11.4; for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,230,220,${rnd(i, 1) * 0.7})`; x.beginPath(); x.arc(rnd(i, 2) * P, rnd(i, 3) * 6, 0.03 + rnd(i, 4) * 0.04, 0, 7); x.fill(); }
    const g = x.createRadialGradient(13, L - 1.4, 0.4, 13, L - 1.4, 10); g.addColorStop(0, 'rgba(255,240,190,1)'); g.addColorStop(0.2, 'rgba(255,200,120,0.7)'); g.addColorStop(1, 'rgba(255,120,60,0)'); x.fillStyle = g; x.fillRect(3, 0, 20, H); x.fillStyle = '#fff0c0'; x.beginPath(); x.arc(13, L - 1.4, 1.35, 0, 7); x.fill();
    wrap(x, P, () => { for (let i = 0; i < 9; i++) cloud(x, rnd(i, 11) * P, 3 + rnd(i, 12) * 5, 0.8 + rnd(i, 13) * 0.9, ['#b04a5c', '#742848']); });
    x.fillStyle = lg(x, L, H, [[0, '#f08a66'], [0.25, '#c0506a'], [1, '#5a2350']]); x.fillRect(0, L, P, H);
    wrap(x, P, () => { for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) cloud(x, (i + rnd(i, r + 70) * 0.8) * (P / 9), L + 0.2 + r * 1.5, 1.2 + r * 0.45, [['#ffc48a', '#e0705e'], ['#f29a72', '#b84c60'], ['#d06a68', '#8e365a'], ['#a04462', '#682850']][r]); });
  });
  layer(32, 14, 0.12, 5.5, 0.45, (x, P) => wrap(x, P, () => { for (let i = 0; i < 8; i++) cloud(x, rnd(i, 21) * P, 7.6 + rnd(i, 22) * 3.4, 1.3 + rnd(i, 23) * 1.1, i % 2 ? ['#ffb47a', '#c85a56'] : ['#f08a66', '#a8405a']); }), 0.6);
  layer(44, 15, 0.72, 4, 0.55, (x, P) => wrap(x, P, () => { // 竜の つばさ
    wing(x, 14, 12.4, -1, 1.25); wing(x, 17.5, 12, 1, 1.05);
  }), 0, true);
}
function wing(x, X, Y, d, k) {
  const T = (a, q) => [X + a * k * d, Y + q * k], tp = [[9.6, -3.9], [10, -1.4], [8, 0.7], [5, 1.6]], b = '#1c0d20';
  x.fillStyle = lg(x, Y - 6 * k, Y + 2 * k, [[0, '#3a1838'], [1, '#8a3246']]); x.strokeStyle = b; x.lineWidth = 0.12; x.beginPath(); x.moveTo(...T(0, 0)); x.lineTo(...T(2.6, -3.6)); x.lineTo(...T(5.2, -5)); let q = [5.2, -5];
  tp.forEach((p, i) => { if (i) x.quadraticCurveTo(...T(((q[0] + p[0]) / 2) * 0.86 + 5.2 * 0.14, ((q[1] + p[1]) / 2) * 0.8 - 1), ...T(...p)); else x.lineTo(...T(...p)); q = p; });
  x.quadraticCurveTo(...T(2.8, 0.6), ...T(0, 0.8)); x.closePath(); x.fill(); x.stroke();
  for (const p of tp) { x.lineWidth = 0.14 * k; x.beginPath(); x.moveTo(...T(5.2, -5)); x.quadraticCurveTo(...T((5.2 + p[0]) / 2 + 0.3, (-5 + p[1]) / 2 - 0.3), ...T(...p)); x.stroke(); }
  x.lineWidth = 0.42 * k; x.beginPath(); x.moveTo(...T(0, 0.3)); x.lineTo(...T(2.6, -3.6)); x.lineTo(...T(5.2, -5)); x.stroke(); x.strokeStyle = '#7a3a52'; x.lineWidth = 0.16 * k; x.beginPath(); x.moveTo(...T(0, 0.2)); x.lineTo(...T(2.6, -3.66)); x.lineTo(...T(5.1, -4.98)); x.stroke();
}

// ───── 地面（うろこ・背びれ・くろがねの 帯・つばさの 骨の 板）。famact-bg.js の paintChunk から ─────
const SCALE = ['#a04a4e', '#8a3d48', '#743345', '#602b41', '#4e233b', '#401c34', '#34182c'];
export function scaleCell(x, T, X, y, solid) {
  let d = 0; while (d < 4 && solid(X, y - 1 - d)) d++;
  x.save(); x.beginPath(); x.rect(X - 0.01, y - 0.01, 1.02, 1.02); x.clip(); x.fillStyle = '#34182c'; x.fillRect(X - 0.01, y - 0.01, 1.02, 1.02);
  for (let r = -1; r < 3; r++) for (let c = -1; c < 3; c++) { const q = Math.min(6, Math.max(0, d * 3 + r) >> 1), A = X + c * 0.5 + ((y * 3 + r) % 2 ? 0.25 : 0), B = y + r / 3; x.fillStyle = LINE; x.beginPath(); x.arc(A, B, 0.33, 0, Math.PI); x.fill(); x.fillStyle = SCALE[q]; x.beginPath(); x.arc(A, B - 0.02, 0.285, 0, Math.PI); x.fill(); if (d < 2) { x.fillStyle = `rgba(255,190,130,${0.3 - (d * 3 + r) * 0.05})`; x.beginPath(); x.arc(A - 0.06, B, 0.17, 0.2, Math.PI * 0.8); x.fill(); } }
  x.restore(); x.strokeStyle = LINE; x.lineWidth = 0.08;
  for (const [n, E, s] of [[solid(X - 1, y), X, 1], [solid(X + 1, y), X + 1, -1]]) if (!n) { x.fillStyle = 'rgba(20,6,20,0.35)'; x.fillRect(s > 0 ? X : X + 0.8, y, 0.2, 1); x.beginPath(); x.moveTo(E, y); x.lineTo(E, y + 1); x.stroke(); }
}
export function scaleTop(x, T, X, y) { x.fillStyle = LINE; x.fillRect(X - 0.05, y - 0.13, 1.1, 0.2); x.fillStyle = '#c86a58'; x.fillRect(X - 0.02, y - 0.09, 1.04, 0.12); x.fillStyle = '#ffd098'; x.fillRect(X - 0.02, y - 0.09, 1.04, 0.045); }
// うしろの 背びれと くさりの 帯（広い 所だけ）
export function finDraw(x, X, y, solid) {
  const flat = [-1, 0, 1].every((q) => solid(X + q, y) && !solid(X + q, y - 1) && !solid(X + q, y - 2)); if (!flat) return;
  if (X % 3 === 0) { const h = 1 + 0.4 * (X % 2), A = X + 0.5, Y = y + 0.02; for (const [c, w, k] of [[LINE, 0.72, 1], ['#5b2a3c', 0.6, 0.92], ['#94485a', 0.26, 0.74]]) { x.fillStyle = c; x.beginPath(); x.moveTo(A - w * 0.9, Y); x.quadraticCurveTo(A - 0.15, Y - h * 0.68 * k, A - 0.66, Y - h * k); x.quadraticCurveTo(A + 0.4 * k, Y - h * 0.8 * k, A + w, Y); x.fill(); } }
}
export function bandDraw(x, X, y, solid) { if (X % 11 !== 4 || !solid(X - 1, y) || !solid(X + 1, y) || solid(X, y - 1)) return; const A = X + 0.5; let h = 0; while (h < 3 && solid(X, y + h)) h++; x.fillStyle = LINE; x.fillRect(A - 0.36, y - 0.16, 0.72, h + 0.1); x.fillStyle = '#4b465c'; x.fillRect(A - 0.28, y - 0.09, 0.56, h); x.fillStyle = '#8a8498'; x.fillRect(A - 0.28, y - 0.09, 0.12, h); x.fillStyle = '#d69a48'; for (let d = 0.26; d < h; d += 0.6) { x.beginPath(); x.arc(A, y + d, 0.1, 0, 7); x.fill(); } }
export function boneBoard(x, X, y, l, r) {
  x.fillStyle = LINE; x.fillRect(X - (l ? 0.01 : 0.06), y - 0.08, 1.02 + (l ? 0 : 0.05) + (r ? 0 : 0.05), 0.48); x.fillStyle = '#b9a58e'; x.fillRect(X, y - 0.01, 1.01, 0.32); x.fillStyle = '#efe2c4'; x.fillRect(X, y - 0.01, 1.01, 0.12); x.fillStyle = '#7e6a62'; x.fillRect(X, y + 0.24, 1.01, 0.08);
  x.strokeStyle = '#7e6a62'; x.lineWidth = 0.05; for (let i = 0; i < 2; i++) { const A = X + 0.2 + i * 0.5 + rnd(X, i + 5) * 0.12; x.beginPath(); x.moveTo(A, y + 0.12); x.lineTo(A + 0.1, y + 0.24); x.stroke(); }
  for (const [n, s] of [[l, 0], [r, 1]]) if (!n) { x.fillStyle = LINE; x.fillRect(X + (s ? 0.7 : -0.1), y - 0.14, 0.4, 0.6); x.fillStyle = '#5a546e'; x.fillRect(X + (s ? 0.76 : -0.04), y - 0.08, 0.28, 0.48); x.fillStyle = '#9a94aa'; x.fillRect(X + (s ? 0.76 : -0.04), y - 0.08, 0.28, 0.1); }
}

// ───── 鉄球 ─────
let ball = null;
function ballPic() {
  if (ball) return ball; const N = 96, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), r = SKY.tilt.r; x.scale(N / 1.8, N / 1.8); x.translate(0.9, 0.9);
  for (const [f, k] of [[LINE, 0.09], ['#8f889c', 0]]) for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; x.fillStyle = f; x.beginPath(); x.moveTo(Math.cos(a - 0.26 - k) * r * 0.9, Math.sin(a - 0.26 - k) * r * 0.9); x.lineTo(Math.cos(a) * (r + 0.24 + k), Math.sin(a) * (r + 0.24 + k)); x.lineTo(Math.cos(a + 0.26 + k) * r * 0.9, Math.sin(a + 0.26 + k) * r * 0.9); x.fill(); }
  x.fillStyle = LINE; x.beginPath(); x.arc(0, 0, r + 0.05, 0, 7); x.fill(); const g = x.createRadialGradient(-0.18, -0.2, 0.05, 0, 0, r * 1.5); g.addColorStop(0, '#a7a2b6'); g.addColorStop(0.5, '#57526a'); g.addColorStop(1, '#221f2e'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r - 0.02, 0, 7); x.fill();
  x.strokeStyle = '#ff6a3a'; x.lineWidth = 0.07; x.beginPath(); x.arc(0, 0, r * 0.55, 0, 7); x.stroke(); x.fillStyle = '#ffd06a'; x.beginPath(); x.arc(0, 0, 0.1, 0, 7); x.fill(); return (ball = c);
}
export function ballDraw(x, o, d) {
  const r = SKY.tilt.r, Y = o.y - r - 0.02; shadow(x, o.x, o.y - 0.02, 0.5); x.strokeStyle = 'rgba(255,220,190,0.5)'; x.lineWidth = 0.06; x.beginPath(); for (let i = 0; i < 3; i++) { x.moveTo(o.x - d * (0.95 + i * 0.1), Y - 0.3 + i * 0.28); x.lineTo(o.x - d * (1.8 + i * 0.2), Y - 0.34 + i * 0.28); } x.stroke();
  x.save(); x.translate(o.x, Y); x.rotate(o.a); x.drawImage(ballPic(), -0.9, -0.9, 1.8, 1.8); x.restore();
}
// 画面の 外から 来る 鉄球: はしに「！」と 矢印
export function ballEdge(x, l, d, cx, vw, now) {
  const x0 = cx + 0.8, x1 = cx + vw - 0.8, q = l.filter((o) => (d > 0 ? o.x < cx - 0.4 && o.x > cx - 13 : o.x > cx + vw + 0.4 && o.x < cx + vw + 13)).sort((a, b) => (b.x - a.x) * d)[0]; if (!q) return;
  const X = d > 0 ? x0 : x1, Y = q.y - 0.8, near = 1 - Math.abs(q.x - X) / 13; if (near < 0.4 || Math.floor(now / 110) % 4) { bossSign(x, X, Y, false, 1, now); words(x, d > 0 ? '→' : '←', X + d * 1.05, Y, 0.8, RED[1]); }
}

// ───── かたむき・急降下の しるし ─────
export function skySign(x, X, Y, h, now) {
  const tilt = h.k === 'tilt'; if (!h.warn && !(h.on && (!tilt || h.on < 0.3))) return;
  const c = tilt ? RED[1] : '#9fe8ff', k = h.warn ? cl(h.warn * 6) : 1; x.globalAlpha = k;
  x.fillStyle = 'rgba(28,12,34,0.72)'; x.beginPath(); x.roundRect?.(X - 2.3, Y - 0.5, 4.6, 1, 0.5); x.fill();
  words(x, tilt ? (h.d < 0 ? '左へかたむく' : '右へかたむく') : h.warn ? '急降下が来る' : '今なら高くとべる', X, Y, tilt ? 0.5 : 0.46, c);
  const s = (now / 420) % 1; for (let i = 0; i < 2; i++) { const u = (s + i * 0.5) % 1; x.globalAlpha = k * Math.sin(u * Math.PI); x.fillStyle = c; x.strokeStyle = LINE; x.lineWidth = 0.09; x.beginPath(); if (tilt) { const A = X + h.d * (2.55 + u * 0.8); x.moveTo(A, Y - 0.38); x.lineTo(A + h.d * 0.46, Y); x.lineTo(A, Y + 0.38); } else { const B = Y - 0.62 - u * 0.8; x.moveTo(X - 0.42, B); x.lineTo(X, B - 0.46); x.lineTo(X + 0.42, B); } x.closePath(); x.stroke(); x.fill(); }
  x.globalAlpha = 1;
}
// 急降下: 下から 上へ ながれる すじと 雲
export function diveDraw(x, h, cx, cy, vw, vh, now) {
  const k = h.on ? Math.min(1, h.on * 8, (1 - h.on) * 6) : h.warn * 0.25; if (k <= 0 || h.k !== 'dive') return; const n = [34, 20, 12, 8][save.q];
  x.lineCap = 'round'; for (const [c, w, a] of [['#ffe0c8', 0.05, 0.5], ['#ffffff', 0.09, 0.4]]) { x.strokeStyle = c; x.lineWidth = w; x.globalAlpha = a * k; x.beginPath(); for (let i = w > 0.07 ? 0 : 1; i < n; i += 2) { const L = 1.2 + rnd(i, 34) * 2.6, s = 20 + rnd(i, 33) * 14, H = vh + 4, Y = cy + H - (((rnd(i, 32) * H + (now / 1000) * s) % H) + H) % H - 1, X = cx + ((((rnd(i, 31) * (vw + 2) - cx * 0.6) % (vw + 2)) + vw + 2) % (vw + 2)) - 1; x.moveTo(X, Y); x.lineTo(X, Y + L); } x.stroke(); }
  if (save.q < 2) for (let i = 0; i < 3; i++) { const H = vh + 6, Y = cy + H - (((rnd(i, 52) * H + (now / 1000) * 13) % H) + H) % H - 3; x.globalAlpha = 0.24 * k; x.fillStyle = '#fff0e4'; for (let j = -2; j <= 2; j++) { x.beginPath(); x.ellipse(cx + rnd(i, 51) * vw + j * 0.8, Y + Math.abs(j) * 0.18, 0.9, 0.5, 0, 0, 7); x.fill(); } }
  x.globalAlpha = 1;
}
// 向かい風の すじ（いつも 少し。飛んで いる 感じ）
export function flyLines(x, cx, cy, vw, vh, now) {
  const n = [14, 8, 0, 0][save.q]; if (!n) return; x.strokeStyle = 'rgba(255,230,210,0.22)'; x.lineWidth = 0.035; x.beginPath(); for (let i = 0; i < n; i++) { const W = vw + 6, s = 10 + rnd(i, 63) * 12, X = cx + W - ((((rnd(i, 61) * W + (now / 1000) * s + cx * 0.4) % W) + W) % W) - 3, Y = cy + rnd(i, 62) * vh; x.moveTo(X, Y); x.lineTo(X + 1 + rnd(i, 64) * 2.2, Y + 0.02); } x.stroke();
}

// ───── 黒翼の将 ガルザード ─────
export const garWarm = (art) => { for (let i = 0; i < 5; i++) art.mon('side_shou', i, GAR.tall, false); };
function spear(x, X, Y, a, k = 1, back = false) {
  x.save(); x.translate(X, Y); x.rotate(a); x.globalAlpha *= 0.4 * k; x.fillStyle = back ? '#9fe8ff' : '#6aa8ff'; x.beginPath(); x.moveTo(-3.4, 0); x.lineTo(0, -0.26); x.lineTo(0, 0.26); x.fill(); x.globalAlpha /= 0.4 * k || 1;
  x.fillStyle = LINE; x.fillRect(-1.35, -0.12, 1.7, 0.24); x.fillStyle = '#5a7ab0'; x.fillRect(-1.28, -0.06, 1.6, 0.12); x.fillStyle = LINE; x.beginPath(); x.moveTo(0.1, -0.34); x.lineTo(1.16, 0); x.lineTo(0.1, 0.34); x.fill(); x.fillStyle = '#cfe6ff'; x.beginPath(); x.moveTo(0.18, -0.22); x.lineTo(0.98, 0); x.lineTo(0.18, 0.22); x.fill(); x.restore();
}
export const spearBack = (x, X, Y, a) => spear(x, X, Y, a, 1.6, true);
export function garDraw(x, art, B, o, y, now, { cx, cy, vw, boss, flash, winAt }) {
  const s = B.seg, hu = (now - flash) / 200, fly = o.pose === 'fly' || (o.air > 0.4 && o.pose === 'wind');
  // しるし（足もと）
  if (boss) for (const q of o.spears) if (q.st === 'mark' && q.k > 0) { // 槍の ねらい: 青い 輪と 点線
    x.globalAlpha = 0.35 + 0.65 * q.k; x.strokeStyle = BLUE[1]; x.lineWidth = 0.07; x.setLineDash?.([0.34, 0.3]); x.lineDashOffset = -now / 160; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.to, y - 0.4); x.stroke(); x.setLineDash?.([]);
    const z = 1.8 - 0.8 * q.k; x.fillStyle = 'rgba(47,140,255,0.35)'; x.beginPath(); x.ellipse(q.to, y - 0.04, 0.8, 0.2, 0, 0, TAU); x.fill(); x.strokeStyle = BLUE[1]; x.lineWidth = 0.09; x.beginPath(); x.ellipse(q.to, y - 0.04, 0.8 * z, 0.2 * z, 0, 0, TAU); x.stroke(); x.globalAlpha = 1;
  }
  if (boss && o.mark) { const M = o.mark, z = 1.7 - 0.7 * M.k; x.fillStyle = lg(x, y - 5, y, [[0, 'rgba(255,60,40,0)'], [1, `rgba(255,60,40,${0.14 + 0.3 * M.k})`]]); x.fillRect(M.x - M.r, y - 5, M.r * 2, 5); x.fillStyle = `rgba(255,59,48,${0.35 + 0.35 * M.k})`; x.beginPath(); x.ellipse(M.x, y - 0.05, M.r, 0.3, 0, 0, TAU); x.fill(); x.strokeStyle = RED[1]; x.lineWidth = 0.1; x.stroke(); x.strokeStyle = '#fff'; x.beginPath(); x.ellipse(M.x, y - 0.05, M.r * z, 0.3 * z, 0, 0, TAU); x.stroke(); }
  if (boss && o.swing) { const w = o.swing, X = w.d > 0 ? o.x : o.x - w.len; x.globalAlpha = w.on ? 0.42 : 0.14 + 0.2 * o.k; x.fillStyle = BLUE[0]; x.fillRect(X, y - w.h, w.len, w.h); x.globalAlpha = 0.95; x.strokeStyle = BLUE[1]; x.lineWidth = 0.1; x.beginPath(); for (let i = 0; i < 3; i++) { const A = X + ((((i / 3 + (w.d * now) / 900) % 1) + 1) % 1) * w.len; x.moveTo(A - w.d * 0.3, y - w.h * 0.85); x.lineTo(A, y - w.h * 0.5); x.lineTo(A - w.d * 0.3, y - w.h * 0.15); } x.stroke(); x.globalAlpha = 1; }
  // 体
  const P = o.pose, f = P === 'raise' || P === 'wind' || P === 'aim' || P === 'mowup' ? 1 : P === 'chop' || P === 'mow' || P === 'throw' ? 2 : P === 'lay' || P === 'down' || P === 'fall' ? 3 : fly || P === 'roar' ? (Math.floor(now / 190) % 2 ? 4 : 0) : 0, c = art.mon('side_shou', f, GAR.tall, f === 0);
  shadow(x, o.x, y - 0.02, 2 - 0.9 * cl((y - o.y) / GAR.up));
  let X = o.x, rot = 0, a = 1, sx = 1, sy = 1;
  if (P === 'raise' || P === 'mowup' || P === 'roar') X += Math.sin(now / 22) * 0.06 * o.k; if (P === 'raise') rot = -0.1 * o.k * o.d; if (P === 'chop') { rot = 0.12 * o.d; if (o.k < 1) { const e = Math.sin(o.k * Math.PI) * 0.12; sx = 1 + e; sy = 1 - e; } } if (P === 'mow') rot = 0.14 * o.d; if (P === 'fall') rot = -0.5 * o.k * o.d; if (P === 'lay') rot = 0.05 * Math.sin(now / 260); if (hu < 1) X += (B.push || 1) * 0.1 * (1 - hu);
  if (P === 'down') { const u = now - (winAt || now); X += Math.sin(now / 25) * 0.1; rot = -0.22 * o.k * o.d; a = u > 3400 ? Math.max(0, 1 - (u - 3400) / 900) : 1; }
  if (o.air > 0.5) { const g = x.createRadialGradient(X, o.y - 2.6, 0.5, X, o.y - 2.6, 4.2); g.addColorStop(0, 'rgba(255,190,120,0.34)'); g.addColorStop(1, 'rgba(255,150,90,0)'); x.fillStyle = g; x.fillRect(X - 4.2, o.y - 6.8, 8.4, 8.4); }
  if (c) putMon(x, c, X, o.y, o.d, { rot, sx, sy, a, white: hu < 0.5 ? art.white(c) : null, wa: 0.32 }); else { x.fillStyle = '#1b1828'; x.beginPath(); x.ellipse(X, o.y - 2.2, 1.3, 2.2, 0, 0, TAU); x.fill(); }
  // 斧の あと・なぎはらいの あと
  if (P === 'chop' && o.k < 1 && o.mark) { x.globalAlpha = 1 - o.k; x.strokeStyle = '#ffd9a0'; x.lineWidth = 0.5 * (1 - o.k) + 0.08; x.beginPath(); x.arc(o.x, y - 2.4, 3.2, o.d > 0 ? -1.5 : Math.PI + 1.5, o.d > 0 ? 0.8 : Math.PI - 0.8, o.d < 0); x.stroke(); for (let i = 0; i < 6; i++) star(x, o.mark.x + (i - 2.5) * 0.7, y - 0.3 - o.k * (1 + (i % 3) * 0.6), 0.3, now / 80 + i, i % 2 ? '#ff8a4a' : '#ffe0a0', 4, 0.2); x.globalAlpha = 1; }
  if (P === 'mow') { const w = o.swing; x.globalAlpha = 1 - o.k * 0.7; x.fillStyle = 'rgba(190,226,255,0.85)'; x.beginPath(); x.ellipse(o.x + w.d * w.len * 0.5, y - 0.85, w.len * 0.55, 0.42, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(o.x + w.d * w.len * 0.56, y - 0.85, w.len * 0.44, 0.17, 0, 0, TAU); x.fill(); x.globalAlpha = 1; }
  // 槍
  for (const q of o.spears) if (q.st === 'mark') { const k = 0.4 + 0.6 * Math.max(0, q.k); x.globalAlpha = k; spear(x, q.x - q.n * 0.42 * o.d + Math.sin(now / 30 + q.n) * 0.03, q.y - 0.5 * (q.n % 3), q.a, 0.3); x.globalAlpha = 1; } else { x.globalAlpha = q.st === 'stuck' ? 1 - q.k ** 3 : 1; spear(x, q.x, q.y + (q.st === 'stuck' ? 0.1 : 0), q.a, q.st === 'air' ? 1 : 0.01); x.globalAlpha = 1; }
  if (!boss) return;
  const top = Math.max(o.y - GAR.tall - 0.4, cy + 2.7), sx0 = cl(X, cx + 1, cx + vw - 1);
  if (P === 'raise') bossSign(x, sx0, top, false, o.k, now); else if (P === 'wind' || P === 'aim') bossSign(x, sx0, top, true, o.k, now); else if (P === 'mowup') { bossSign(x, sx0, top, true, 1, now); words(x, `${o.swing.i + 1}／${o.swing.n}`, sx0, top - 1.15, 0.5, '#bfe6ff'); }
  if (o.lay || P === 'idle') { if (o.lay || s.z) dizzy(x, X - o.d * 0.3, o.y - GAR.tall * 0.88, now); const u = o.lay ? o.lay.left / s.lay : 1 - o.k; words(x, o.lay ? '今だ、攻めろ！' : '', X, top - 0.3, 0.56 + Math.sin(now / 110) * 0.03, '#ffe45c'); if (o.lay) { x.fillStyle = LINE; x.fillRect(X - 1.36, top + 0.14, 2.72, 0.26); x.fillStyle = '#ffe45c'; x.fillRect(X - 1.3, top + 0.2, 2.6 * cl(u), 0.14); } }
}
// 音と ゆれ [時こく, 音, ゆれ]
export function garCues(s) {
  const G = GAR;
  if (s.m === 'roar') return [[1100, 'boom', 14]];
  if (s.m === 'spear') return [[G.spear.wind - 420, 'warn', 0], ...s.pts.flatMap((_, i) => [[G.spear.wind + i * G.spear.gap, 'shot', 2], [G.spear.wind + i * G.spear.gap + G.spear.fly, 'clang', 2]])].sort((a, b) => a[0] - b[0]);
  if (s.m === 'fall') return [[G.fall, 'boom', 12]];
  if (s.m === 'axe') { const w = s.n ? G.axe.next : G.axe.wind; return [[w * 0.55, 'swing', 2], [w + 20, 'boom', 11]]; }
  if (s.m === 'mow') return Array.from({ length: G.mow.n }, (_, i) => [G.mow.wind + i * G.mow.gap, 'swing', 5]);
  if (s.m === 'rise') return [[60, 'gust', 2]];
  return [];
}
