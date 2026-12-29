// 第6部 第2章 第1幕の 空気: 船着き場 … 向こうの 白い 明かりの 帯／根の 海 … 水に うつる 空の 光・舟の 後ろの、消えない 2本の 線／種の 島 … ただよう 綿毛（舞った 後は、もっと 多く、上へ）／雨の 島 … 前は 段から 落ちる しずくの けむり、後は 湯気と 光。c18-air.js から よぶ ※ ネタバレ注意
//   1コマに 小さな 絵 十数まいまで。点めつ しない（どれも 2秒 いじょうで ゆっくり）
import { hash2 } from '../../shared/rng.js';
import { makeCanvas } from './pixel.js';
import { C19A_MARK as K } from '../../shared/maps/c19a-names.js';
const H = (i, j, s) => hash2(i, j, 1930 + s), { sin, cos, floor, min, max, PI, hypot } = Math, memo = new Map(), art = (k, w, h, fn) => { let c = memo.get(k); if (!c) { memo.set(k, (c = makeCanvas(w, h))); fn(c.getContext('2d'), w, h); } return c; };
const soft = (rgb) => art(`s${rgb}`, 64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${rgb},0.5)`); q.addColorStop(0.5, `rgba(${rgb},0.2)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
const fluff = () => art('fluff', 32, 32, (g) => { g.translate(16, 13); g.strokeStyle = 'rgba(96,84,60,0.9)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 13); g.stroke(); g.fillStyle = '#7a5a3a'; g.beginPath(); g.ellipse(0, 14, 1.5, 3, 0, 0, 7); g.fill(); for (let i = 0; i < 13; i++) { const a = -PI + i / 12 * PI; g.strokeStyle = 'rgba(255,255,250,0.95)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a) * 11, sin(a) * 11 + 2); g.stroke(); } });
const beam = () => art('beam', 64, 128, (g) => { for (let i = 0; i < 14; i++) { const q = g.createLinearGradient(0, 128, 0, 0); q.addColorStop(0, 'rgba(236,250,248,0)'); q.addColorStop(0.12, 'rgba(236,250,248,0.018)'); q.addColorStop(0.36, 'rgba(236,250,248,0.056)'); q.addColorStop(1, 'rgba(236,250,248,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(6 + i, 0); g.lineTo(58 - i, 0); g.lineTo(46 - i * 0.8, 128); g.lineTo(18 + i * 0.8, 128); g.fill(); } });
const seen = (f, p, m) => p.x > -m && p.x < f.vw + m && p.y > -m && p.y < f.vh + m;
// ふわふわ 落ちる 物: n こ。up … 1 なら 上へ
const drift = (f, ctx, P, t, n, size, a, up, img, spd = 1) => { for (let i = 0; i < n; i++) { const life = (11 + H(i, 0, 1) * 8) / spd, q = t / life + H(i, 1, 1), k = floor(q), u = q - k, x = floor(f.me.x / 5) * 5 + (H(i, k, 2) - 0.5) * 24 + sin(t * 0.5 + i * 2) * 1.1 + u * 2.4, y = floor(f.me.y / 5) * 5 + (H(i, k, 3) - 0.5) * 18, p = P(x, y), s = size * (0.7 + H(i, 2, 4) * 0.6) * p.k, h = (up ? u * 6 : 0.6 + (1 - u) * 3.4) * p.k; if (!seen(f, p, 60)) continue; ctx.save(); ctx.globalAlpha *= a * min(1, u * 5, (1 - u) * 5); ctx.translate(p.x, p.y - h); ctx.rotate(sin(t * 0.8 + i * 1.7) * 0.4); ctx.drawImage(img, -s / 2, -s / 2, s, s); ctx.restore(); } };
const glows = (f, ctx, P, t, n, L, w, h, a, rgb, sp) => { const A = soft(rgb), op = ctx.globalAlpha; for (let i = 0; i < n; i++) { const bx = floor(f.me.x / L) * L, by = floor(f.me.y / L) * L, x = bx + H(i, bx, 5) * L * 1.8 - L * 0.4 + sin(t * sp + i) * 1.4, y = by + H(i, by, 6) * L * 1.4 - L * 0.2, p = P(x, y), W = w * (0.7 + H(i, 3, 7) * 0.7) * p.k; if (!seen(f, p, W)) continue; ctx.globalAlpha = op * a * (0.6 + 0.4 * sin(t * (0.5 + H(i, 4, 7) * 0.4) + i * 2)); ctx.drawImage(A, p.x - W / 2, p.y - W * h / 2, W, W * h); } ctx.globalAlpha = op; };
let wake = []; // 舟の 通った 所（この 画面だけ。90こまで）
function trail(f, ctx, P) {
  const o = f.sc19?.o, b = f.boats19?.[0]; if (!o && !b) { wake = []; return; } const at = b || o, L = wake[wake.length - 1]; if (wake.at19 !== f.mapId || (L && hypot(L[0] - at.x, L[1] - at.y) > 6)) { wake = []; wake.at19 = f.mapId; } if (!L || hypot(L[0] - at.x, L[1] - at.y) > 0.6) { wake.push([at.x, at.y]); if (wake.length > 90) { const m = wake.at19; wake = wake.slice(-90); wake.at19 = m; } }
  const N = wake.length; if (N < 4) return;
  // 通った 道を ならして から 左右に 分ける。急に まがった 所は 2本を よせる（かどばり・交わりを なくす）
  const C = Array.from(wake, (_, i) => { const r = min(4, i, N - 1 - i); let x = 0, y = 0; for (let k = -r; k <= r; k++) { x += wake[i + k][0]; y += wake[i + k][1]; } return [x / (2 * r + 1), y / (2 * r + 1)]; });
  const Q = C.map(([x, y], i) => { const a = C[max(0, i - 3)], b = C[min(N - 1, i + 3)], ux = x - a[0], uy = y - a[1], vx = b[0] - x, vy = b[1] - y, lu = hypot(ux, uy), lv = hypot(vx, vy), d = lu > 0.01 && lv > 0.01 ? (ux * vx + uy * vy) / lu / lv : 1, tx = b[0] - a[0], ty = b[1] - a[1], l = hypot(tx, ty) || 1, w = max(0, (d - 0.35) / 0.65); return [x, y, -ty / l * w * 0.62, tx / l * w * 0.42]; });
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; ctx.lineWidth = max(1.2, P(at.x, at.y).k * 0.07); const op = ctx.globalAlpha;
  for (const d of [-1, 1]) for (let s = 0; s < 6; s++) { const a = floor(s * (N - 1) / 6), b = floor((s + 1) * (N - 1) / 6); if (b <= a) continue; ctx.beginPath(); for (let i = a; i <= b; i++) { const [x, y, nx, ny] = Q[i], p = P(x + nx * d, y + 0.4 + ny * d); if (i === a) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); } ctx.strokeStyle = `rgba(250,255,253,${0.1 + s * 0.1})`; ctx.stroke(); }
  ctx.globalAlpha = op; ctx.restore();
}
export function drawAir19(f, ctx, P, t, o) {
  if (o.c19dock) { const p = P(13, 16), w = 9 * p.k; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(beam(), p.x - w / 2, p.y - 8.6 * p.k, w, 9 * p.k); ctx.globalCompositeOperation = 'source-over'; glows(f, ctx, P, t, 3, 12, 5, 0.4, 0.34, '220,240,238', 0.2); }
  if (o.c19sea) { glows(f, ctx, P, t, 5, 16, 8, 0.34, 0.5, '255,255,250', 0.12); trail(f, ctx, P); }
  if (o.c19tane) { const on = !!f.hasFlag(K.tmai); drift(f, ctx, P, t, on ? 12 : 5, 0.62, on ? 0.95 : 0.7, on, fluff(), on ? 1.3 : 0.8); }
  if (o.c19ame) { const on = !!f.hasFlag(K.amai); if (on) { glows(f, ctx, P, t, 5, 14, 6, 0.8, 0.42, '255,250,236', 0.16); drift(f, ctx, P, t, 7, 3.2, 0.6, true, soft('255,255,255'), 1.5); } else glows(f, ctx, P, t, 5, 14, 8, 0.4, 0.5, '222,234,242', 0.3); }
}
