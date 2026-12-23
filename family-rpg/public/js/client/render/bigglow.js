// 第138回 W: 大きな ぼんやり 光を 軽く はる
// 64ドットの 光の 絵を 画面 いっぱいに のばすと、なめらかに する 計算が 重い（1まい 約1.7ms）。大きい 時は 256ドットの 絵を、なめらかに しないで はる（約0.7ms）。
// 光は もともと なめらかな 絵なので、1ドットの 差は 目に 見えない（1だん いか）。小さい 光は 今までの 絵の まま
import { makeCanvas, hexToRgb } from './pixel.js';

export const BIG_FROM = 14; // この 半径（戦いの 画面の ドット）から
const SIZE = 256, KEEP = 24; // おぼえて おく 色の 数（1色 0.26MB）
export const GLOW_STOPS = { soft: [[0, 1], [0.22, 0.75], [0.55, 0.22], [1, 0]], dense: [[0, 1], [0.45, 0.85], [0.8, 0.3], [1, 0]] };
const store = new Map();

function big(color, dense) {
  const key = dense ? `${color}|d` : color;
  let c = store.get(key);
  if (c) { store.delete(key); store.set(key, c); return c; }
  c = makeCanvas(SIZE, SIZE);
  const g = c.getContext('2d'), h = SIZE / 2, [r, gg, b] = hexToRgb(color), gr = g.createRadialGradient(h, h, 0, h, h, h);
  for (const [o, a] of GLOW_STOPS[dense ? 'dense' : 'soft']) gr.addColorStop(o, `rgba(${r},${gg},${b},${a})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, SIZE, SIZE);
  store.set(key, c);
  if (store.size > KEEP) store.delete(store.keys().next().value);
  return c;
}

// small … 小さい 光の 絵（64ドット）。こさ（globalAlpha）・かさねかたは よぶ がわ
export function putGlow(x, small, color, dense, cx, cy, r) {
  const wide = r >= BIG_FROM && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color) ? big(color, dense) : null;
  if (!wide) { x.drawImage(small, cx - r, cy - r, r * 2, r * 2); return; }
  const was = x.imageSmoothingEnabled;
  x.imageSmoothingEnabled = false;
  x.drawImage(wide, cx - r, cy - r, r * 2, r * 2);
  x.imageSmoothingEnabled = was;
}
