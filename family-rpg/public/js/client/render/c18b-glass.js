// 第6部 第1章 第2幕（土地の 係）: びんの 絵の もと。形 6 × 色 5 を 1回だけ かいて、一枚絵・地面・背景で 使い回す ※ ネタバレ注意
//   bottle(形, 色, 光) … たて長の canvas（根もとが 下、口が 上。中に 巻いた 紙）。光 0 … 月の かげ・1 … 光が 通る・2 … 中の 手紙が はっきり 見える
import { makeCanvas } from './pixel.js';
export const GLASS18 = [ // [ふち, こい, 中, 明るい, 光]
  ['#0e2c48', '#1d5580', '#3a86b4', '#7cc4e0', '#d8f4ff'], ['#0c3a34', '#1c6a58', '#3c9c80', '#84d0b0', '#dcffee'], ['#3c2410', '#744a1e', '#ac7834', '#dcb068', '#fff0c8'], ['#1c3c40', '#4a7c80', '#8cb4b4', '#c4dcd8', '#f8ffff'], ['#142a50', '#2a4c88', '#5078b8', '#92b4e4', '#e4efff'],
];
// 形: はば・肩の 高さ・首の はば・首の 長さ・肩の 丸み
const SHAPE = [[15, 0.6, 5, 0.26, 0.12], [13, 0.52, 4.4, 0.36, 0.1], [19, 0.62, 6, 0.2, 0.16], [22, 0.5, 5.4, 0.26, 0.22], [12, 0.7, 6, 0.16, 0.06], [17, 0.56, 4.6, 0.3, 0.18]];
export const B18 = { w: 56, h: 116, n: SHAPE.length, c: GLASS18.length };
const mem = new Map();
export function bottle18(shape, color, lit = 1) {
  const key = `${shape}.${color}.${lit}`; if (mem.has(key)) return mem.get(key);
  const c = makeCanvas(B18.w, B18.h), g = c.getContext('2d'), C = GLASS18[color], [w, sh, nw, nl, r] = SHAPE[shape], X = B18.w / 2, Y1 = B18.h - 4, H = 104, yS = Y1 - H * sh, yN = yS - H * r, yT = Y1 - H * (sh + r + nl) + 4;
  const body = (d) => { g.beginPath(); g.moveTo(X - w + d + 3, Y1 - d); g.quadraticCurveTo(X - w + d, Y1 - d, X - w + d, Y1 - d - 5); g.lineTo(X - w + d, yS); g.bezierCurveTo(X - w + d, yS - (yS - yN) * 0.7, X - nw + d * 0.6, yN + 3, X - nw + d * 0.6, yN - 2); g.lineTo(X - nw + d * 0.6, yT + d); g.lineTo(X + nw - d * 0.6, yT + d); g.lineTo(X + nw - d * 0.6, yN - 2); g.bezierCurveTo(X + nw - d * 0.6, yN + 3, X + w - d, yS - (yS - yN) * 0.7, X + w - d, yS); g.lineTo(X + w - d, Y1 - d - 5); g.quadraticCurveTo(X + w - d, Y1 - d, X + w - d - 3, Y1 - d); g.closePath(); };
  body(0); g.globalAlpha = 0.94; g.fillStyle = C[0]; g.fill(); g.globalAlpha = 1;
  body(1.8); const q = g.createLinearGradient(X - w, 0, X + w, 0); q.addColorStop(0, C[1]); q.addColorStop(0.24, C[lit ? 2 : 1]); q.addColorStop(0.62, C[lit ? 3 : 2]); q.addColorStop(0.86, C[lit ? 2 : 1]); q.addColorStop(1, C[lit ? 3 : 1]); g.fillStyle = q; g.fill();
  g.save(); body(2); g.clip(); const b = g.createLinearGradient(0, Y1, 0, yS - 20); b.addColorStop(0, C[lit ? 4 : 2]); b.addColorStop(0.24, 'rgba(255,255,255,0)'); g.globalAlpha = lit ? 0.75 : 0.35; g.fillStyle = b; g.fillRect(0, yT, B18.w, H); g.globalAlpha = 1;
  // 中の 手紙（巻いて ある）
  const py = Y1 - 9, pw = Math.min(w * (lit > 1 ? 0.7 : 0.52), lit > 1 ? 10 : 7), ph = H * sh * 0.66; g.save(); g.translate(X + w * 0.08, py); g.rotate(0.1); g.globalAlpha = lit > 1 ? 1 : lit ? 0.86 : 0.42; g.fillStyle = lit ? '#f4ead0' : '#a8a48c'; g.fillRect(-pw, -ph, pw * 2, ph); g.fillStyle = lit ? '#cbb88e' : '#77735f'; g.fillRect(-pw, -ph, 2.4, ph); g.fillRect(pw - 3, -ph, 3, ph); g.fillStyle = 'rgba(150,64,52,0.9)'; g.fillRect(-pw, -ph * 0.52, pw * 2, 2.6); g.restore();
  g.globalAlpha = lit > 1 ? 0.12 : lit ? 0.3 : 0.4; g.fillStyle = C[lit ? 2 : 0]; g.fillRect(0, yT, B18.w, H); g.globalAlpha = 1;
  g.fillStyle = `rgba(255,255,255,${lit ? 0.78 : 0.24})`; g.beginPath(); g.ellipse(X - w * 0.62, yS + (Y1 - yS) * 0.42, 1.5, (Y1 - yS) * 0.34, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(X - nw * 0.4, (yN + yT) / 2, 0.9, (yN - yT) * 0.32, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = C[0]; g.fillRect(X - nw - 1.8, yT, nw * 2 + 3.6, 5); g.fillStyle = C[lit ? 3 : 2]; g.fillRect(X - nw - 0.8, yT + 1, nw * 2 + 1.6, 2.4); g.fillStyle = '#4c3828'; g.fillRect(X - nw + 0.4, yT - 7, nw * 2 - 0.8, 8); g.fillStyle = lit ? '#b8946a' : '#7c6650'; g.fillRect(X - nw + 1.4, yT - 6, nw * 2 - 2.8, 6);
  mem.set(key, c); return c;
}
// 根もと x, y・大きさ（高さの ドット）・かたむき
export const stamp18 = (g, x, y, size, rot, shape, color, lit) => { const c = bottle18(shape, color, lit), k = size / B18.h; g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(c, -B18.w / 2 * k, -B18.h * k, B18.w * k, size); g.restore(); };
