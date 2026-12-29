// 第6部 第1章 第4幕の 空気（物語の 係）: 森 … 高い 木の 間から さす うすい 光と、ゆっくり 落ちる 羽／幹 … 木の 息に 乗って 上がる 木くず（止まる 間は、宙で 止まる）／うろ … 灰色の 光の 帯。c18-air.js から よぶ ※ ネタバレ注意
//   1コマに 小さな 絵 十数まいまで。息の 時こくは shared/c18d-rules.js（サーバーと おなじ）
import { hash2 } from '../../shared/rng.js';
import { makeCanvas } from './pixel.js';
import { IKI18D } from '../../shared/c18d-rules.js';
const H = (i, j, s) => hash2(i, j, 1840 + s); let beam = null;
const beamArt = () => { if (beam) return beam; const c = (beam = makeCanvas(64, 160)), g = c.getContext('2d'); g.filter = 'none'; for (let i = 0; i < 16; i++) { const q = g.createLinearGradient(0, 0, 0, 160); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.3, 'rgba(255,255,255,0.03)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(34 + i, 0); g.lineTo(62 - i * 0.9, 0); g.lineTo(38 - i * 1.1, 160); g.lineTo(2 + i, 160); g.fill(); } return c; };
function beams(f, ctx, P, t, n, a, rgb) {
  const A = beamArt(), op = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const L = 30, bx = Math.floor(f.me.x / L) * L, x = bx + ((i * L) / n + H(i, bx, 1) * 5) - 6, p = P(x + (f.me.x - x > L / 2 ? L : 0), f.me.y - 5 + H(i, 2, 1) * 8), w = (4 + H(i, 3, 1) * 3) * p.k, h = w * 2.4; ctx.globalAlpha = op * a * (0.7 + 0.3 * Math.sin(t * (0.23 + i * 0.05) + i * 2)); ctx.drawImage(A, p.x - w / 2, p.y - h * 0.5, w, h); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = op; void rgb;
}
function feather(ctx, x, y, k, r, a, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 0.2 * k, 0.065 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(120,124,118,0.6)'; ctx.lineWidth = Math.max(0.6, 0.018 * k); ctx.beginPath(); ctx.moveTo(-0.27 * k, 0); ctx.lineTo(0.16 * k, 0); ctx.stroke(); ctx.restore(); }
export function drawNest18d(f, ctx, P, t) {
  beams(f, ctx, P, t, 4, 0.8);
  for (let i = 0; i < 6; i++) { const life = 15 + H(i, 0, 5) * 9, q = t / life + H(i, 1, 5), n = Math.floor(q), u = q - n, x = Math.floor(f.me.x / 5) * 5 + (H(i, n, 6) - 0.5) * 24 + Math.sin(t * 0.7 + i * 2) * 0.9, y = Math.floor(f.me.y / 5) * 5 + (H(i, n, 7) - 0.5) * 18, p = P(x, y); feather(ctx, p.x, p.y - (1 - u) * 5.4 * p.k, p.k, Math.sin(t * 0.7 + i * 2) * 0.55, Math.min(1, u * 6, (1 - u) * 5) * 0.85, i % 3 ? '#eef0ea' : '#c4cac2'); }
}
// 息: 上がる 8秒は のぼり、止まる 8秒は その 場で 止まる
export function drawTrunk18d(f, ctx, P) {
  const now = f.game?.sky?.now?.() ?? Date.now(), C = IKI18D.up + IKI18D.still, k = Math.floor(now / C), m = now - k * C, s = (k * IKI18D.up + Math.min(m, IKI18D.up)) / 1000, up = m < IKI18D.up;
  for (let i = 0; i < 14; i++) { const life = 5 + H(i, 0, 9) * 4, q = s / life + H(i, 1, 9), n = Math.floor(q), u = q - n, x = Math.floor(f.me.x / 5) * 5 + (H(i, n, 10) - 0.5) * 24, y = Math.floor(f.me.y / 5) * 5 + (H(i, n, 11) - 0.5) * 16, p = P(x, y), a = Math.min(1, u * 5, (1 - u) * 5) * (up ? 0.8 : 0.55), Y = p.y - u * 7 * p.k; if (i % 4 === 0) feather(ctx, p.x, Y, p.k * 0.8, 0.9 + i, a, '#e6dfcf'); else { const op = ctx.globalAlpha; ctx.globalAlpha = op * a; ctx.fillStyle = i % 2 ? '#e0b878' : '#b98a58'; const z = (0.05 + H(i, 2, 9) * 0.05) * p.k; ctx.fillRect(p.x - z, Y - z * 0.6, z * 2, z * 1.2 + (up ? 0.12 * p.k : 0)); ctx.globalAlpha = op; } }
}
export function drawUro18d(f, ctx, P, t) { beams(f, ctx, P, t, 3, 0.6); }
