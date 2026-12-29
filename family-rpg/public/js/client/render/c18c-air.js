// 第6部 第1章 第3幕の 空気（土地の 係）: 町 … 帆を すけて 来る 一めんの やわらかい 光・家を つる 綱・吹きぬけで 上下する 家／帆の 上 … 下の 灯の 息・布の 上を わたる 風の つや。c18-air.js の drawAir18 から よぶ（2D と 2.5D で 同じ 絵）※ ネタバレ注意
//   1コマに 小さな 絵 十数まいまで。家の 絵は、置き物と 同じ 物を 1回だけ 作って 使い回す
import { makeCanvas } from './pixel.js';
import { paintDinoPart } from './c15-dino-parts.js';
const TAU = Math.PI * 2, houses = new Map(); let lamp = null, sheen = null;
const house = (k) => { if (!houses.has(k)) { const m = paintDinoPart({ kind: 'scene', part: k }), c = makeCanvas(m.w, m.h), g = c.getContext('2d'), d = g.createImageData(m.w, m.h); d.data.set(m.rgba); g.putImageData(d, 0, 0); houses.set(k, c); } return houses.get(k); };
// 夜の 場面: 町と 同じ 色を かけた 家（この 層は 夜の 色より 上に かくので、自分で 暗く する。第4幕の 夜の 戸口から）
const NIGHT = '12,18,60', darkOf = new Map();
const houseN = (k, a) => { const id = `${k}@${a.toFixed(2)}`; if (!darkOf.has(id)) { const s = house(k), c = makeCanvas(s.width, s.height), g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(${NIGHT},${a})`; g.fillRect(0, 0, s.width, s.height); darkOf.set(id, c); } return darkOf.get(id); };
const lampArt = () => { if (lamp) return lamp; const c = (lamp = makeCanvas(64, 64)), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,196,116,0.9)'); q.addColorStop(0.4, 'rgba(255,170,90,0.36)'); q.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return c; };
const sheenArt = () => { if (sheen) return sheen; const c = (sheen = makeCanvas(160, 48)), g = c.getContext('2d'); g.translate(80, 24); g.scale(1, 0.3); const q = g.createRadialGradient(0, 0, 0, 0, 0, 80); q.addColorStop(0, 'rgba(226,234,255,0.34)'); q.addColorStop(1, 'rgba(226,234,255,0)'); g.fillStyle = q; g.fillRect(-80, -80, 160, 160); return c; };
// まっすぐ 上へ、布の 空に きえる 綱（x, y0 → y0 − L）
function line(ctx, x, y0, L, k, na = 0) { for (const [w, c] of na ? [[0.15, '66,54,56'], [0.085, '132,122,116']] : [[0.15, '122,88,52'], [0.085, '240,216,164']]) { const q = ctx.createLinearGradient(0, y0, 0, y0 - L); q.addColorStop(0, `rgba(${c},1)`); q.addColorStop(0.45, `rgba(${c},0.8)`); q.addColorStop(1, `rgba(${c},0)`); ctx.strokeStyle = q; ctx.lineWidth = Math.max(1, k * w); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 - L); ctx.stroke(); } }
export function drawTown18c(f, ctx, P, t) {
  const vw = f.vw, vh = f.vh, op = ctx.globalAlpha, na = f.nightAlpha?.() || 0; ctx.lineCap = 'butt';
  for (const l of f.map.hung18 || []) { if (l.k === 'hbow' && f.actors?.has?.('h1')) continue; /* 鍋の 場面の 家と 重なる 間は 出さない（story-c18c-guest.js） */ const A = na ? houseN(l.k, na) : house(l.k), y = l.y - (0.5 + 0.5 * Math.sin(t * l.s + l.x)) * l.a * 2, p = P(l.x + 0.5, y), k = p.k * l.z / 16, w = A.width / 4 * k, h = A.height / 4 * k; if (p.x + w / 2 < 0 || p.x - w / 2 > vw || p.y < 0 || p.y - h - 5 * p.k > vh) continue; const sw = Math.sin(t * 0.7 + l.x) * 0.02 * p.k; for (const d of l.r) line(ctx, p.x + sw + d * k, p.y - h * 0.86, 6 * p.k, p.k, na); ctx.drawImage(A, p.x + sw - w / 2, p.y - h, w, h); }
  for (const [x, y] of f.map.lines18 || []) { const p = P(x, y), y0 = p.y - 5.3 * p.k; if (p.x < -4 || p.x > vw + 4 || y0 < -10 || y0 - 5 * p.k > vh) continue; line(ctx, p.x, y0, 5 * p.k, p.k, na); }
  if (na) { ctx.globalAlpha = op; return; } // 布を とおった 光は、昼だけ
  const q = ctx.createLinearGradient(0, 0, 0, vh); q.addColorStop(0, 'rgba(255,246,222,0.26)'); q.addColorStop(0.5, 'rgba(255,232,190,0.1)'); q.addColorStop(1, 'rgba(255,214,160,0.08)'); ctx.fillStyle = q; ctx.fillRect(0, 0, vw, vh); ctx.globalAlpha = op;
}
export function drawSail18c(f, ctx, P, t) {
  const vw = f.vw, vh = f.vh, op = ctx.globalAlpha, A = lampArt(), S = sheenArt(); ctx.globalCompositeOperation = 'lighter';
  (f.map.prints || []).find((p) => p.lamps)?.lamps.forEach(([x, y, r], i) => { const p = P(x, y), w = r * 1.5 * p.k; if (p.x + w < 0 || p.x - w > vw || p.y + w < 0 || p.y - w > vh) return; ctx.globalAlpha = 0.1 + 0.07 * Math.sin(t * (0.7 + i * 0.07) + i * 2); ctx.drawImage(A, p.x - w, p.y - w * 0.8, w * 2, w * 1.6); });
  for (let i = 0; i < 5; i++) { const L = 34, u = (t * 0.045 * (1 + i * 0.12) + i * 0.2) % 1, x = Math.floor(f.me.x / 6) * 6 - L / 2 + u * L, y = Math.floor(f.me.y / 6) * 6 + (i - 2) * 5 + Math.sin(i * 3) * 2 - u * 3, p = P(x, y), w = 7 * p.k; ctx.globalAlpha = 0.7 * Math.sin(u * Math.PI); ctx.drawImage(S, p.x - w / 2, p.y - w * 0.15, w, w * 0.3); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = op;
}
