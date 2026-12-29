// 第6部 第1章 第4幕の 大写し: 家族の 後ろ姿（うろの すそで 止まる 所）※ ネタバレ注意
//   本人の 見た目・職業・装備の 絵（地図の 人と おなじ paintFrame）を 大きく ならべる。逆光: 全体を 暗く すずしく、ふちに 細い 光。人数は 何人でも よい（多い 時は 2列）
//   folk … [{ look, job, eq }]（ui/pic18.js の env.folk。1人目が 本人）。無い 時は 見本の 5人
import { makeCanvas } from './pixel.js';
import { equipKey } from './chars.js';
import { paintFrame } from './hero-frame.js';
import { fine } from './c18d-cut-kit.js';
import { C as TOWA } from './c18c-towa-art.js';
import { stand } from './c18b-npc-art.js';

const L = (body, style, hcol, tone, color) => ({ body, style, hcol, tone, face: 'calm', color });
const SAMPLE = [{ look: L(0, 'spiky', 'brown', 'tan', 1), job: 'hero' }, { look: L(1, 'long', 'black', 'light', 3), job: 'priest' }, { look: L(0, 'side', 'black', 'tan', 4), job: 'paladin' }, { look: L(1, 'bun', 'brown', 'fair', 2), job: 'mage' }, { look: L(0, 'buzz', 'black', 'light', 5), job: 'thief' }];
const canvasOf = (w, h, rgba) => { const c = makeCanvas(w, h); c.getContext('2d').putImageData(new ImageData(rgba, w, h), 0, 0); return c; };
// 逆光に する: 上の ふちに 光・中は 暗く
function back(src, px) { // px … 光の ふちの 太さ（画素）
  const w = src.width, h = src.height, o = makeCanvas(w + px * 4, h + px * 4), g = o.getContext('2d'), sil = (col) => { const c = makeCanvas(w, h), q = c.getContext('2d'); q.drawImage(src, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, w, h); return c; }, at = px * 2;
  const hi = sil('rgba(255,252,232,1)'); g.globalAlpha = 0.34; for (const [x, y] of [[-2, -1], [2, -1], [0, -2], [-1.4, -1.6], [1.4, -1.6]]) g.drawImage(hi, at + x * px, at + y * px); g.globalAlpha = 1; for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [-0.7, -0.7], [0.7, -0.7]]) g.drawImage(hi, at + x * px, at + y * px);
  const b = makeCanvas(w, h), q = b.getContext('2d'); q.drawImage(src, 0, 0); q.globalCompositeOperation = 'source-atop'; const l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(40,44,66,0.34)'); l.addColorStop(0.5, 'rgba(36,40,62,0.52)'); l.addColorStop(1, 'rgba(30,32,52,0.66)'); q.fillStyle = l; q.fillRect(0, 0, w, h); g.drawImage(b, at, at); return o;
}
const shot = (m, dir) => { try { return paintFrame({ act: 'idle', look: m.look || SAMPLE[0].look, job: m.job || 'hero', ek: equipKey(m.eq || undefined, m.job || 'hero'), dir, i: 0, res: 8 }); } catch { const s = SAMPLE[0]; return paintFrame({ act: 'idle', look: s.look, job: s.job, ek: equipKey(undefined, s.job), dir, i: 0, res: 8 }); } };
function hero(m) { const f = shot(m, 'up'), p = 2; return { c: back(canvasOf(f.w, f.h, f.rgba), p), ax: f.ax * 8 + p * 2, ay: f.ay * 8 + p * 2, r: 8 }; }
// 1列に ならべる。x … まん中 0 の たんい・foot … 足もと。w0 … 使える はば。→ [{ c, x, y, k（1たんい = 何画素ぶんの 逆）}]
export function folkRow(folk, { w0 = 180, z = 1, two = false, towa = 1 } = {}) {
  const F = (folk?.length ? folk : SAMPLE).slice(0, 12), n = F.length, L0 = F.map(hero), out = []; let T = null; if (towa) { const src = fine(44, 66, (K) => stand(K.sub(0, 26, 0, 0.98), TOWA, 'towa', 'up', 0, {})); T = { c: back(src, 2), ax: 92, ay: 240, r: 6.48, tw: 1 }; }
  const mid = Math.ceil(n / 2), row = [...L0.slice(0, mid), ...(T ? [T] : []), ...L0.slice(mid)], N = row.length, rows = two && N > 4 ? [row.filter((_, i) => i % 2), row.filter((_, i) => !(i % 2))] : [row];
  rows.forEach((R, r) => { const gap = Math.min(29 * z, w0 / Math.max(1, R.length)); R.forEach((p, i) => out.push({ p, x: (i - (R.length - 1) / 2) * gap, y: rows.length > 1 ? (r ? 9 : -15) * z : ((i * 7) % 3) * 1.1, z: z * (rows.length > 1 && !r ? 0.9 : 1), i: out.length })); }); return out;
}
// 1人を かく。sag … かたが 下がる（0〜1）。1ドット = 1.62 × z たんい
export function putFolk(g, q, x, y, sag = 0) { const { p, z } = q, k = (p.tw ? 1.5 : 1.86) / p.r * z, h = p.c.height * k; g.save(); g.translate(x, y); g.scale(1 + sag * 0.012, 1 - sag * 0.03); g.drawImage(p.c, -p.ax * k, -p.ay * k, p.c.width * k, h); g.restore(); }
// 逆光に しない 1人（向きを えらべる）: { c, ax, ay } … 1ドット = 8画素。舟が 回る 大写し（c19b-cut-umi.js）
export const folkOf = (folk) => (folk?.length ? folk : SAMPLE).slice(0, 12);
export const folkDir = (m, dir) => { const f = shot(m, dir); return { c: canvasOf(f.w, f.h, f.rgba), ax: f.ax * 8, ay: f.ay * 8 }; };
