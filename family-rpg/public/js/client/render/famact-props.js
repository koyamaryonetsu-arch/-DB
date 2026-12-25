// 横から見る 冒険（client/famact.js）の しかけの 絵: 動く 床・くずれる 板・はねる きのこ・大きな 岩・たき火・ばくだん・目が 回る 星・ゴールの 旗・「自分」の しるし
import { star, fire } from './famact-art.js';

const TAU = Math.PI * 2, LINE = '#241a2e';
export const PCOL = ['#ffd23f', '#6fd0ff', '#ff9ac4', '#9ce86a', '#c9a2ff']; // 1人ずつの 色（名前・しるし）
const box = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect?.(X, Y, w, h, r); x.fill(); };

// 動く 床。道すじの レールも かく
export function moverDraw(x, m, q, t, theme) {
  const mid = m.w / 2, c = theme === 'castle' ? ['#6f6a90', '#b3add0', '#ffcf5a'] : theme === 'cave' ? ['#5c4f86', '#9c8bd6', '#8ff0ff'] : ['#a4683a', '#e2ab6a', '#ffe08a'];
  x.strokeStyle = 'rgba(30,20,40,0.45)'; x.lineWidth = 0.09; x.setLineDash([0.22, 0.2]); x.beginPath(); x.moveTo(m.x0 + mid, m.y0 + 0.2); x.lineTo(m.x1 + mid, m.y1 + 0.2); x.stroke(); x.setLineDash([]);
  for (const [X, Y] of [[m.x0, m.y0], [m.x1, m.y1]]) { x.fillStyle = 'rgba(30,20,40,0.5)'; x.beginPath(); x.arc(X + mid, Y + 0.2, 0.15, 0, TAU); x.fill(); }
  x.fillStyle = LINE; box(x, q.x - 0.04, q.y - 0.06, m.w + 0.08, 0.6, 0.2); x.fillStyle = c[0]; box(x, q.x + 0.04, q.y + 0.02, m.w - 0.08, 0.44, 0.15); x.fillStyle = c[1]; x.fillRect(q.x + 0.12, q.y + 0.02, m.w - 0.24, 0.14);
  x.fillStyle = LINE; x.beginPath(); x.arc(q.x + mid, q.y + 0.28, 0.27, 0, TAU); x.fill(); x.fillStyle = c[2]; const a = t / 260; x.save(); x.translate(q.x + mid, q.y + 0.28); x.rotate(a); star(x, 0, 0, 0.2, 0, c[2], 4, 0.45); x.restore();
}
export function crumDraw(x, c, a, t, theme) {
  if (a.st === 2 && a.u > 0.9) return;
  const w = c.x1 - c.x0, sh = a.st === 1 ? Math.sin(t / 14) * 0.06 : 0, dy = a.st === 2 ? 9 * a.u * a.u : 0, g = a.back ?? 1;
  x.save(); x.translate(c.x0 + w / 2 + sh, c.y + dy); x.globalAlpha = a.st === 2 ? Math.max(0, 1 - a.u * 1.1) : Math.min(1, 0.2 + g);
  for (const s of [-1, 1]) {
    x.save(); x.translate(s * w / 4, 0); if (a.st === 2) x.rotate(s * a.u * 1.4); else if (a.st === 1) x.rotate(s * Math.sin(t / 22) * 0.06);
    x.fillStyle = LINE; box(x, -w / 4 + 0.01, -0.06, w / 2 - 0.02, 0.46, 0.1); x.fillStyle = theme === 'castle' ? '#a59a8c' : '#c89a62'; x.fillRect(-w / 4 + 0.07, 0, w / 2 - 0.14, 0.32); x.fillStyle = theme === 'castle' ? '#d5cbb9' : '#ecc88c'; x.fillRect(-w / 4 + 0.07, 0, w / 2 - 0.14, 0.1);
    x.strokeStyle = LINE; x.lineWidth = 0.05; x.beginPath(); x.moveTo(-0.12, 0); x.lineTo(0.05, 0.13); x.lineTo(-0.06, 0.22); x.lineTo(0.1, 0.34); x.stroke(); x.restore(); // ひび
  }
  x.restore();
}
// はねる きのこ。u … ふんで から（秒）
export function springDraw(x, q, u, t) {
  const X = (q.x0 + q.x1) / 2, Y = q.base, e = u < 0.7 ? Math.sin(u * 26) * Math.exp(-u * 6) * 0.45 : Math.sin(t / 420 + X) * 0.03, w = 1.12 * (1 + e * 0.5), h = 0.62 * (1 - e);
  x.fillStyle = LINE; box(x, X - 0.4, Y - 0.6, 0.8, 0.62, 0.15); x.fillStyle = '#fff1d6'; box(x, X - 0.32, Y - 0.55, 0.64, 0.52, 0.12); x.fillStyle = LINE; for (const s of [-0.13, 0.13]) { x.beginPath(); x.ellipse(X + s, Y - 0.24, 0.045, 0.075, 0, 0, TAU); x.fill(); }
  const cy = Y - 0.42; x.fillStyle = LINE; x.beginPath(); x.ellipse(X, cy, w + 0.08, h + 0.08, 0, Math.PI, 0); x.lineTo(X + w, cy + 0.12); x.lineTo(X - w, cy + 0.12); x.fill(); x.fillStyle = '#ff7a4d'; x.beginPath(); x.ellipse(X, cy, w, h, 0, Math.PI, 0); x.fill(); x.fillStyle = '#ffb07a'; x.fillRect(X - w * 0.94, cy, w * 1.88, 0.07);
  x.fillStyle = '#fff6da'; for (const [a, b, r] of [[-0.55, -0.24, 0.14], [0, -0.42, 0.17], [0.55, -0.22, 0.13]]) { x.beginPath(); x.ellipse(X + a * w, cy + b * (h / 0.62), r, r * 0.75, 0, 0, TAU); x.fill(); }
  const k = (t / 700) % 1; x.globalAlpha = (1 - k) * 0.9; x.fillStyle = '#ffe14d'; for (const d of [0, 0.32]) { const y = Y - 1.35 - k * 0.5 - d; x.beginPath(); x.moveTo(X - 0.24, y); x.lineTo(X, y - 0.24); x.lineTo(X + 0.24, y); x.lineTo(X, y - 0.1); x.fill(); } x.globalAlpha = 1;
}
// 大きな 岩。n … おして いる 人・at … rockAt
export function rockDraw(x, r, X, at, n, t, W, H) {
  const cx = X + W / 2, R = W / 2 + 0.02, cy = at.y - R + 0.02, a = (X - r.x) / R;
  x.fillStyle = 'rgba(10,6,20,0.35)'; if (!at.in) { x.beginPath(); x.ellipse(cx, at.y, R * 0.95, 0.2, 0, 0, TAU); x.fill(); }
  x.save(); if (at.in >= 1) { x.beginPath(); x.rect(X - 0.1, r.y, W + 0.2, H + 2); x.clip(); } x.translate(cx, cy + (at.in >= 1 ? 0 : 0)); x.rotate(a + (n && !at.in ? Math.sin(t / 30) * 0.008 : 0));
  const blob = (k, dx = 0, dy = 0) => { x.beginPath(); for (let i = 0; i < 11; i++) { const q = (i / 11) * TAU, z = R * k * [1, 0.95, 1, 0.97, 0.94, 1, 0.96, 1, 0.95, 1, 0.97][i]; x.lineTo(dx + Math.cos(q) * z, dy + Math.sin(q) * z); } x.closePath(); x.fill(); };
  x.fillStyle = LINE; blob(1); x.fillStyle = '#776a94'; blob(0.93); x.fillStyle = '#9486b4'; blob(0.72, -0.16, -0.2); x.fillStyle = '#b5a9d2'; blob(0.34, -0.4, -0.48);
  x.strokeStyle = 'rgba(36,26,46,0.6)'; x.lineWidth = 0.08; x.beginPath(); x.moveTo(0.3, -1.1); x.lineTo(0.55, -0.5); x.lineTo(0.3, -0.1); x.moveTo(-0.9, 0.5); x.lineTo(-0.4, 0.62); x.lineTo(-0.2, 1); x.stroke();
  for (const [q, d] of [[0.8, 0.9], [2.6, 1], [4.4, 0.85]]) { x.fillStyle = '#8ff0ff'; star(x, Math.cos(q) * d, Math.sin(q) * d, 0.2, q, '#8ff0ff', 4, 0.4); }
  x.restore();
  if (at.in >= 1) { x.fillStyle = LINE; x.fillRect(X - 0.05, r.y - 0.12, W + 0.1, 0.16); x.fillStyle = '#b5a9d2'; x.fillRect(X, r.y - 0.06, W, 0.12); }
  if (!at.in) bubble(x, X - 1.6, r.y - 3.6 + Math.sin(t / 260) * 0.1, n, t);
}
// ふきだし: みんなで おす →
function bubble(x, X, Y, n, t) {
  x.globalAlpha = 0.94; x.fillStyle = LINE; box(x, X - 1.36, Y - 0.62, 2.72, 1.24, 0.35); x.fillStyle = '#fffdf2'; box(x, X - 1.27, Y - 0.53, 2.54, 1.06, 0.28); x.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { const a = X - 0.95 + i * 0.42; x.fillStyle = i < n ? '#ff8a3c' : '#7d86a3'; x.beginPath(); x.arc(a, Y - 0.22, 0.14, 0, TAU); x.fill(); box(x, a - 0.15, Y - 0.06, 0.3, 0.42, 0.1); }
  const q = X + 0.55 + Math.sin(t / 160) * 0.1; x.fillStyle = '#35a853'; x.beginPath(); x.moveTo(q - 0.3, Y - 0.11); x.lineTo(q + 0.12, Y - 0.11); x.lineTo(q + 0.12, Y - 0.32); x.lineTo(q + 0.5, Y); x.lineTo(q + 0.12, Y + 0.32); x.lineTo(q + 0.12, Y + 0.11); x.lineTo(q - 0.3, Y + 0.11); x.fill();
}
// たき火と 丸太の いす（ボスの 前の ひと休み）
export function fireDraw(x, X, Y, t) {
  const g = x.createRadialGradient(X, Y - 0.6, 0.1, X, Y - 0.6, 4); g.addColorStop(0, 'rgba(255,200,100,0.5)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(X - 4, Y - 4.6, 8, 4.6);
  for (const d of [-2.3, 2.3]) { x.fillStyle = LINE; box(x, X + d - 0.85, Y - 0.62, 1.7, 0.64, 0.3); x.fillStyle = '#a06a3e'; box(x, X + d - 0.77, Y - 0.55, 1.54, 0.5, 0.24); x.fillStyle = '#c98f56'; x.fillRect(X + d - 0.6, Y - 0.52, 1.2, 0.13); x.fillStyle = '#e9c58e'; x.beginPath(); x.ellipse(X + d + 0.62, Y - 0.3, 0.13, 0.22, 0, 0, TAU); x.fill(); }
  x.strokeStyle = LINE; x.lineWidth = 0.32; x.lineCap = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X - s * 0.6, Y - 0.12); x.lineTo(X + s * 0.45, Y - 0.38); x.stroke(); } x.strokeStyle = '#8a5a34'; x.lineWidth = 0.2; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X - s * 0.6, Y - 0.12); x.lineTo(X + s * 0.45, Y - 0.38); x.stroke(); }
  fire(x, [[X, Y - 0.62, 0.42], [X - 0.2 + Math.sin(t / 130) * 0.06, Y - 0.95, 0.28, 50], [X + 0.14 + Math.sin(t / 110) * 0.07, Y - 1.2, 0.2, 90]], t);
}
// ばくだんの 落ちる 所（体の 下に かく）
export function bombMark(x, o, r, t) {
  if (o.st === 'burst') return;
  const k = o.st === 'fuse' ? 1 : o.k, on = o.st === 'fuse' ? 0.5 + 0.5 * Math.sin(t / 45) : 0;
  x.globalAlpha = 0.28 + 0.3 * k + on * 0.2; x.fillStyle = '#ff3b30'; x.beginPath(); x.ellipse(o.x1, o.y1 - 0.05, r, 0.25, 0, 0, TAU); x.fill(); x.globalAlpha = 0.95; x.strokeStyle = '#ffd34d'; x.lineWidth = 0.09; x.beginPath(); x.ellipse(o.x1, o.y1 - 0.05, r * (1.7 - 0.7 * k), 0.34, 0, 0, TAU); x.stroke(); x.globalAlpha = 1;
}
export function bombDraw(x, o, X, Y, t) {
  if (o.st === 'burst') { x.globalAlpha = 1 - o.b * 0.8; const r = 0.5 + o.b * 0.5; fire(x, [[o.x1, o.y1 - 0.55, r], [o.x1 - 0.6, o.y1 - 0.4, r * 0.7, 40], [o.x1 + 0.6, o.y1 - 0.4, r * 0.7, 80], [o.x1, o.y1 - 1.1, r * 0.6, 20]], t); x.globalAlpha = 1; return; }
  const big = o.st === 'fuse' ? 1 + 0.12 * Math.sin(o.b * o.b * 40) : 1, red = o.st === 'fuse' && Math.sin(o.b * o.b * 40) > 0;
  x.save(); x.translate(X, Y); x.rotate(o.st === 'air' ? o.f * 8 : 0); x.scale(big, big);
  x.fillStyle = LINE; x.beginPath(); x.arc(0, 0, 0.4, 0, TAU); x.fill(); x.fillStyle = red ? '#ff5340' : '#4a4766'; x.beginPath(); x.arc(0, 0, 0.32, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.arc(-0.12, -0.13, 0.08, 0, TAU); x.fill();
  x.fillStyle = LINE; x.fillRect(-0.1, -0.52, 0.2, 0.18); x.strokeStyle = '#e8c890'; x.lineWidth = 0.07; x.beginPath(); x.moveTo(0, -0.5); x.quadraticCurveTo(0.05, -0.72, 0.24, -0.7); x.stroke(); star(x, 0.26, -0.7, 0.2 + 0.07 * Math.sin(t / 35), t / 80, '#ffd23f', 5, 0.4); x.restore();
}
export function dizzy(x, X, Y, t) { for (let i = 0; i < 3; i++) { const a = t / 260 + (i * TAU) / 3; star(x, X + Math.cos(a) * 0.6, Y + Math.sin(a) * 0.18, 0.2, a, '#ffe45c', 5, 0.45); } }
// たてに はじかれた 光・たての のこり
export function guardArc(x, X, Y, d, u) { if (u >= 1) return; x.globalAlpha = 1 - u; x.strokeStyle = '#a9ecff'; x.lineWidth = 0.16 * (1 - u) + 0.04; x.beginPath(); x.arc(X + d * 0.1, Y, 0.85 + u * 0.35, d > 0 ? -0.9 : Math.PI - 0.9, d > 0 ? 0.9 : Math.PI + 0.9); x.stroke(); x.globalAlpha = 1; }

// ゴールの 旗: up … のびて くる 0〜1、k … つかまった 人の わりあい（旗が 上へ）
export function poleDraw(x, X, Y, tall, up, k, t, col = '#ff5d6c') {
  const H = tall * up;
  x.lineCap = 'round'; x.strokeStyle = LINE; x.lineWidth = 0.34; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - H); x.stroke(); x.strokeStyle = '#ffe9b0'; x.lineWidth = 0.2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - H); x.stroke();
  x.fillStyle = LINE; box(x, X - 0.75, Y - 0.32, 1.5, 0.34, 0.1); x.fillStyle = '#c9a24a'; box(x, X - 0.67, Y - 0.26, 1.34, 0.22, 0.07);
  x.fillStyle = LINE; x.beginPath(); x.arc(X, Y - H, 0.33, 0, TAU); x.fill(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(X, Y - H, 0.24, 0, TAU); x.fill(); star(x, X, Y - H, 0.18, t / 500, '#fff', 5, 0.45);
  if (up < 0.95) return;
  const w = 2.5, h = 1.6, y = Y - 1.9 - (tall - 3.9) * k, wv = (i) => Math.sin(t / 170 + i * 1.3) * 0.13 * i;
  x.beginPath(); x.moveTo(X + 0.12, y); for (let i = 1; i <= 5; i++) x.lineTo(X + 0.12 + (w * i) / 5, y + wv(i / 2)); for (let i = 5; i >= 0; i--) x.lineTo(X + 0.12 + (w * i) / 5, y + h + wv(i / 2)); x.closePath(); x.strokeStyle = LINE; x.lineWidth = 0.16; x.stroke(); x.fillStyle = col; x.fill(); star(x, X + 1.32, y + h / 2 + wv(1.2), 0.56, -Math.PI / 2 + Math.sin(t / 400) * 0.1, '#ffe37a', 5, 0.45);
}
// 「自分」の しるし（頭の 上の 三角）
export function youMark(x, X, Y, t, c) {
  const y = Y + Math.sin(t / 200) * 0.09;
  for (const [k, col] of [[1.38, LINE], [1, c]]) { x.fillStyle = col; x.beginPath(); x.moveTo(X - 0.3 * k, y - 0.2 * k); x.lineTo(X + 0.3 * k, y - 0.2 * k); x.lineTo(X, y + 0.26 * k); x.closePath(); x.fill(); }
}
