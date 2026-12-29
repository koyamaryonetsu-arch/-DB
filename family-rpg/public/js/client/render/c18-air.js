// 第6部 第1章 第1幕（第173回 土地の 係）の 空気: 雲の かげと、風に 流れる 紙・羽。ぜんぶ 同じ 方（左下 → 右上）へ ゆく。field.js の drawWeather から、2D と 2.5D で 同じ 物を 上に かさねる ※ ネタバレ注意
//   ・地図の air18: { cloud: 1, paper: 1 } が ある 時だけ。かげは 地図に ついて いる（歩いても ついて こない）。1コマに 小さな 絵 7まい ＋ 紙 9まいまで
import { hash2 } from '../../shared/rng.js';
import { makeCanvas } from './pixel.js';
import { drawValley18b, drawGlass18b } from './c18b-air.js'; // 第2幕
import { drawTown18c, drawSail18c } from './c18c-air.js'; // 第3幕
import { drawNest18d, drawTrunk18d, drawUro18d } from './c18d-air.js'; // 第4幕
import { drawAir19 } from './c19a-air.js'; // 第2章 第1幕
import { drawAir19b } from './c19b-air.js'; // 第2幕
import { drawSleep18 } from '../c18b-play.js';
import { drawYane18 } from '../c18c-play.js'; // 第3幕: 夜の 屋根番の ぬい目
import { windAt } from '../../shared/c18a-wind.js';
const H = (i, j, s) => hash2(i, j, 1730 + s), mod = (a, n) => ((a % n) + n) % n; let shade = null;
function cloudArt() { // 風に ひかれて、細長く のびた 雲の かげ
  if (shade) return shade; const c = makeCanvas(192, 96), g = c.getContext('2d');
  for (let i = 0; i < 26; i++) { const u = H(i, 1, 1), v = H(i, 2, 1), x = 34 + u * 124, y = 66 - u * 32 + (v - 0.5) * 34, r = 9 + H(i, 3, 1) * 13; g.save(); g.translate(x, y); g.rotate(-0.24); g.scale(2.3, 0.8); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, 'rgba(74,84,98,0.085)'); q.addColorStop(1, 'rgba(74,84,98,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
  return (shade = c);
}
export function drawAir18(f, ctx, P) {
  const o = f.map?.air18; if (!o) return; const t = f.time / 1000, vw = f.vw, vh = f.vh, op = ctx.globalAlpha, was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  if (o.cloud) { const A = cloudArt(), CX = 22, CY = 15, dx = t * 0.55, dy = -t * 0.16, a = Math.floor((f.me.x - dx) / CX), b = Math.floor((f.me.y - dy) / CY); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const x = (a + i + 0.2 + H(a + i, b + j, 2) * 0.6) * CX + dx, y = (b + j + 0.2 + H(a + i, b + j, 3) * 0.6) * CY + dy, p = P(x, y), w = 19 * p.k, h = 9 * p.k; if (p.x + w / 2 < 0 || p.x - w / 2 > vw || p.y + h / 2 < 0 || p.y - h / 2 > vh) continue; ctx.drawImage(A, p.x - w / 2, p.y - h / 2, w, h); } }
  if (o.paper) for (let i = 0; i < 9; i++) { // 紙と 羽。砂の 上を すべり、ときどき うく
    const L = 26, life = 9 + H(i, 0, 5) * 7, q = t / life + H(i, 1, 5), n = Math.floor(q), u = q - n; if (H(i, n, 6) < 0.35) continue; const x = Math.floor(f.me.x / 4) * 4 - L / 2 + u * L, y = Math.floor(f.me.y / 4) * 4 + (H(i, n, 7) - 0.5) * 22 - u * 6, p = P(x, y), up = (0.35 + 0.35 * Math.sin(t * 1.3 + i * 2)) * p.k, s = p.k * 0.13; if (p.x < -20 || p.x > vw + 20 || p.y < -20 || p.y > vh + 20) continue;
    const fl = Math.cos(t * 3.1 + i * 1.7); ctx.globalAlpha = Math.min(1, u * 8, (1 - u) * 8) * 0.95; ctx.fillStyle = 'rgba(70,72,80,0.24)'; ctx.fillRect(p.x - s, p.y, s * 2, s * 0.5); ctx.save(); ctx.translate(p.x, p.y - up); ctx.rotate(-0.24 + Math.sin(t * 1.9 + i) * 0.5); ctx.scale(1, 0.35 + 0.65 * Math.abs(fl)); ctx.fillStyle = fl > 0 ? '#fbf9f2' : '#cfcac0'; if (i % 4 === 3) { ctx.beginPath(); ctx.ellipse(0, 0, s * 1.7, s * 0.55, 0.2, 0, 7); ctx.fill(); } else ctx.fillRect(-s * 1.2, -s * 0.85, s * 2.4, s * 1.7); ctx.restore(); }
  if (o.valley) drawValley18b(f, ctx, P, t); if (o.glass) { drawGlass18b(f, ctx, P, t); drawSleep18(f, ctx, P, t); } if (o.town) drawTown18c(f, ctx, P, t); if (o.sail) drawSail18c(f, ctx, P, t);
  if (o.wind) { const now = f.game?.sky?.now?.() ?? Date.now(), has = (k) => f.hasFlag(k); for (const l of f.map.wind18 || []) lane18(f, ctx, P, l, windAt(l, now, has), t); }
  if (o.nest) drawNest18d(f, ctx, P, t); if (o.trunk) drawTrunk18d(f, ctx, P); if (o.uro) drawUro18d(f, ctx, P, t);
  if (o.c19dock || o.c19sea || o.c19tane || o.c19ame) drawAir19(f, ctx, P, t, o);
  if (o.c19boto || o.c19bkemuri || o.c19byado) drawAir19b(f, ctx, P, t, o);
  if (f.yane18) drawYane18(f, ctx, P, t);
  ctx.globalAlpha = op; ctx.imageSmoothingEnabled = was;
}
// 突風の 道: さおの 布（静かな 時は 下がる・先に 動く 1秒・突風で 真横）と、突風の 白い 筋
function lane18(f, ctx, P, l, st, t) {
  const d = l.dir === 'left' ? -1 : 1, q = P(l.flag.x + 0.5, l.flag.y + 0.9), k = q.k / 16;
  if (q.x > -60 && q.x < f.vw + 60 && q.y > -20 && q.y < f.vh + 90) {
    const N = 7, L = 25 * k, a = st === 2 ? 0.05 : st === 1 ? 0.62 : 1.45, w = st === 2 ? 0.2 : st === 1 ? 0.34 : 0.03, v = st === 2 ? 26 : st === 1 ? 17 : 1.4, A = [], B = []; let x = q.x + d * 1.4 * k, y = q.y - 42 * k;
    for (let i = 0; i <= N; i++) { const h = (13 - i * 0.7) * k, u = Math.cos(a), n = Math.sin(a); A.push([x, y]); B.push([x - d * n * h * 0.55, y + (0.28 + 0.72 * u) * h]); const b = a + Math.sin(t * v - i * 0.95) * w * (0.3 + i / N); x += d * Math.cos(b) * L / N; y += Math.sin(b) * L / N; }
    ctx.beginPath(); A.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); for (const p of [...B].reverse()) ctx.lineTo(...p); ctx.closePath(); ctx.fillStyle = '#a03e30'; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, k * 0.9); ctx.strokeStyle = '#3c1614'; ctx.stroke();
    ctx.lineWidth = Math.max(1, k * 0.8); for (const i of [2, 4]) { ctx.strokeStyle = i === 2 ? '#d48870' : '#7e2e26'; ctx.beginPath(); ctx.moveTo(A[i][0], A[i][1] + k); ctx.lineTo(B[i][0], B[i][1] - k); ctx.stroke(); }
  }
  if (st !== 2) return;
  for (let i = 0; i < 18; i++) { // 筋と、飛ぶ 木くず
    const u = (t * (1.5 + H(i, 1, 11) * 0.5) + H(i, 2, 11)) % 1, X = d > 0 ? l.x + u * l.w : l.x + (1 - u) * l.w, Y = l.y + 0.15 + H(i, 3, 11) * (l.h - 0.3), a = P(X, Y), b = P(X - d * (1.4 + H(i, 4, 11) * 1.8), Y + 0.05), up = (0.2 + H(i, 5, 11) * 1.1) * a.k; if (a.x < -80 || a.x > f.vw + 80 || a.y < -20 || a.y > f.vh + 60) continue;
    ctx.globalAlpha = Math.min(1, u * 6, (1 - u) * 6) * 0.8; ctx.strokeStyle = i % 4 ? 'rgba(236,242,242,0.9)' : 'rgba(150,132,110,0.95)'; ctx.lineWidth = i % 4 ? Math.max(1, a.k * 0.085) : a.k * 0.12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b.x, b.y - up); ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - up - a.k * 0.14, a.x, a.y - up); if (i % 4 === 0) { ctx.beginPath(); ctx.moveTo(a.x - d * a.k * 0.18, a.y - up); ctx.lineTo(a.x, a.y - up); } ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
