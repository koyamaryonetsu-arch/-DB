// 第6部 第2章 第1幕の 大写しの どうぐ ※ ネタバレ注意。約束は c18a-cut-art.js と おなじ（短い 辺が 100たんい・まん中が 原点・大事な 物は まん中の 90たんい）
export * from './c18d-cut-kit.js';
export { folds, joint, bandage, piece, fray } from './c18a-cut-art.js';
export { TSK, TNL, sleeveT, sailNeedle, handShade, shade, strokes } from './c18c-cut-art.js';
export { M19, lf19, flower19, R19 } from './c19a-parts.js';
import { strokes } from './c18c-cut-art.js';
import { scene as scene18 } from './c18d-cut-kit.js';
export const scene = (W, H, b) => scene18(W, H, (f) => ({ paint() {}, ...b(f) })); // paint … 動かない 絵（無くて よい）
// この 幕の 手書きの 字（10×10）
Object.assign(strokes.zi, { ち: '1.6,2.6 8,2.2|4.6,.6 3.2,5.4 5.8,4 8,5.4 7.4,8 3.6,9.4', が: '1,3.4 6,2.8 6.4,4.2 5.6,8.6 4.4,8|3.6,.8 2.8,5 1,9|7.2,3 8.8,5.6|7.4,.6 8.2,1.8|8.9,.2 9.7,1.4', う: '3.6,.8 6.4,1.4|2.2,4.2 5.4,3 7.6,4.4 7,7.4 4,9.6', し: '3,1 2.8,6.8 4.4,9 7.8,7.2', り: '3,1 2.8,5.6 3.8,4.6|6.8,.8 7,5.4 4.6,9.6', ど: '3.2,.8 4.2,4.6|7.4,2.8 3.2,5.4 3,8.2 7.8,8.8|8.2,.4 9,1.6|9.5,0 10.3,1.2', あ: '1.6,2.6 8,2.2|4.6,.6 4.4,8.6|6.8,4 5,8 2.4,8.8 1.8,6.6 5,4.6 8.2,5.8 8.2,8 6.4,9.4', や: '1.2,4.8 5.6,3 8.4,3.8 7.8,5.8 6,6|5.4,.6 6.2,2.2|3,2.4 5.4,9.6', 抜: '.6,3 3.8,2.6|2.2,.6 2.2,9! 1.2,8.4|.6,6.4 3.8,5.2|4.6,2.6 9.6,2.4|6.6,.6 6.4,4 4,9.2|5.4,5.2 9,5 6.4,8.2|6,6.4 9.6,9.4', 残: '.6,1.4 4.4,1.2|2.4,1.4 .8,5|2,3.4 4.2,3.4 1,9|2,5 3,6.2|5,3 9.2,2.6|5,5 9.4,4.6|6.4,.6 7.4,6 9.4,9.2 9.8,7.6|9,6 5.2,9.2|8.2,.8 9,1.6' });
export const { sin, cos, PI, min, max, floor, abs, hypot } = Math;
export const line = (g, P, w, c, sm0 = 1) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P[0]); if (!sm0 || P.length < 3) P.slice(1).forEach((p) => g.lineTo(...p)); else { for (let i = 1; i < P.length - 1; i++) { const e = i === P.length - 2, a = P[i], b = P[i + 1]; g.quadraticCurveTo(a[0], a[1], e ? b[0] : (a[0] + b[0]) / 2, e ? b[1] : (a[1] + b[1]) / 2); } } g.stroke(); };
export const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, max(0.01, a), max(0.01, b), r, 0, PI * 2); g.fill(); };
// 字: x,y は 1字目の 左上・z は 大きさ・o.n は かけた 画の 数（少しずつ 書く）
export const zi = (g, txt, x, y, z, c, o = {}) => { let left = o.n ?? 1e9; const A = [...txt].flatMap((ch, i) => strokes(ch).map((P) => [i, P])); A.forEach(([i, P], q) => { if (left <= 0) return; const u = min(1, left); left -= 1; const m = max(2, Math.ceil(P.length * u)), X = o.tate ? x : x + i * z * 1.1, Y = o.tate ? y + i * z * 1.12 : y, w = z * (o.w || 0.1); void q; line(g, P.slice(0, m).map(([a, b]) => [X + a * z / 10, Y + b * z / 10]), w, c, 0); }); return A.length; };
export const ctxOf = (c) => { const g = c.getContext('2d'); g.setTransform(4, 0, 0, 4, c.width / 2, c.height / 2); return g; };
// 手を のせる 影
export const under = (g, x, y, a = 0.5) => { g.save(); g.globalCompositeOperation = 'multiply'; const q = g.createRadialGradient(x, y, 0, x, y, 24); q.addColorStop(0, `rgba(70,60,80,${a})`); q.addColorStop(1, 'rgba(70,60,80,0)'); g.fillStyle = q; g.fillRect(x - 24, y - 24, 48, 48); g.restore(); };
