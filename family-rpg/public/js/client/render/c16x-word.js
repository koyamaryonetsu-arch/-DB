// 第5部 第2章 第3幕（第157回）: 息を はいた 壁に 出る 文字（台本の 役者 'breath:<文字>'。白い くもりに、指で 書いた ような 少し 曲がった 字）
import { makeCanvas } from './pixel.js';

const cv = new Map(), R = 4;
// '|' … 行の 切れ目
export function breathWord(text) {
  let c = cv.get(text); if (c) return c;
  const L = text.split('|').slice(0, 2).map((t) => [...t].slice(0, 6)), n = Math.max(...L.map((l) => l.length)), W = 16 + n * 9, H = 11 + L.length * 10; c = makeCanvas(W * R, H * R); c.res = R; c.sw = 0;
  const g = c.getContext('2d'); g.scale(R, R);
  L.forEach((l, j) => { for (let i = 0; i <= n; i++) { const x = 9 + i * ((W - 18) / n), y = 10.5 + j * 10 + Math.sin(i * 2.1 + j) * 1.2, q = g.createRadialGradient(x, y, 1, x, y, 9.4); q.addColorStop(0, 'rgba(250,253,255,.96)'); q.addColorStop(0.62, 'rgba(236,247,255,.86)'); q.addColorStop(1, 'rgba(226,242,255,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); } });
  g.font = 'bold 8.6px "M PLUS Rounded 1c", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2c6cae';
  L.forEach((l, j) => l.forEach((t, i) => { g.save(); g.translate(8 + (n - l.length) * 4.5 + (i + 0.5) * 9, 10.5 + j * 10 + Math.sin(i * 1.9 + 0.6 + j) * 1.1); g.rotate(Math.sin(i * 2.7 + j) * 0.13); g.fillText(t, 0, 0); g.restore(); }));
  cv.set(text, c); return c;
}
