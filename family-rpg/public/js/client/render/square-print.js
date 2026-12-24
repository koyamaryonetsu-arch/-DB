// 第159回: 四角い 足跡（第5部 第1〜3章で おなじ 絵）。角の 少し 丸い ただの 四角が、地面に まっすぐ へこむ。つめも 指も ない（第1章の 文と おなじ）
//   squareSheet … 地面に しく 絵（map.prints の art: 'iron'。わくの まん中に 1つ。地面の 色が すける）・squarePainter … 役者の 絵（c15ax_iron）
import { Painter } from './pixel.js';
const HW = 0.52, HH = 0.46, R = 0.13; // 半分の はば・たて・角の 丸み（マス）
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const dist = (x, y) => { const u = Math.abs(x) - HW + R, v = Math.abs(y) - HH + R; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - R; };
// まん中からの 場所（マス）→ [赤, 緑, 青, こさ]。光は 左上: 上と 左の ふちの 内がわが くらく、下と 右の ふちが 明るい
export function squareAt(x, y) {
  const d = dist(x, y); if (d > 0.13) return null; const lit = Math.abs(x) / HW > Math.abs(y) / HH ? x > 0 : y > 0;
  if (d > 0) return lit ? [255, 248, 226, 0.72 * (1 - sm(0.03, 0.13, d))] : [60, 36, 52, 0.34 * (1 - sm(0.02, 0.13, d))];
  if (d > -0.1) return lit ? [255, 240, 214, 0.3] : [36, 20, 38, 0.76];
  return [48, 28, 46, d > -0.2 && !lit ? 0.6 : 0.5];
}
export function squareSheet(p, makeCanvas) {
  const w = p.w || 2, h = p.h || 3, PR = 32, cv = makeCanvas(w * PR, h * PR), g = cv.getContext('2d'), im = g.createImageData(w * PR, h * PR);
  for (let y = 0, i = 0; y < h * PR; y++) for (let x = 0; x < w * PR; x++, i += 4) { const c = squareAt((x + 0.5) / PR - w / 2, (y + 0.5) / PR - h / 2); if (c) { im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255 * c[3]; } }
  g.putImageData(im, 0, 0); cv.pr = PR; return cv;
}
// 役者の 絵は すけないので、貝の 床の 色（c15ax_iron の いままでの 色）に まぜて ぬる
export function squarePainter() {
  const q = 4, W = 22, H = 20, p = new Painter(W * q, H * q), base = [154, 138, 142]; p.res = q;
  for (let y = 0; y < H * q; y++) for (let x = 0; x < W * q; x++) { const c = squareAt(((x + 0.5) / q - W / 2) / 16, ((y + 0.5) / q - H / 2) / 16); if (c && c[3] > 0.2) p.set(x, y, `#${[0, 1, 2].map((i) => Math.round(base[i] + (c[i] - base[i]) * c[3]).toString(16).padStart(2, '0')).join('')}`); }
  return p;
}
