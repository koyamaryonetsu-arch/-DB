// 仮の 絵（第147回）。本物は 絵の 係の 同じ 名前の ファイルに 入れかえる: dishCanvas(dish, size)・dishURL(dish, size)・platterCanvas(だん, はば)
import { normDish, dishKey, DISH_KINDS } from '../../shared/data/dishes.js';

const COL = { rice: '#f6f2e4', meat: '#a8603a', fish: '#e08a4a', veg: '#6ab04a', bread: '#e0a860', sweet: '#f6b8cc', soup: '#e8b860' };
const cache = new Map();
export function dishCanvas(v, size = 96) {
  const d = normDish(v), k = `${dishKey(d)}|${size}`;
  let c = cache.get(k);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = c.height = Math.round(size * 2);
  const x = c.getContext('2d'), s = c.width / 100, K = DISH_KINDS.find((q) => q.id === d.k), fi = K.forms.findIndex((q) => q.id === d.f), ti = K.tastes.findIndex((q) => q.id === d.t);
  x.scale(s, s);
  const E = (cx, cy, rx, ry, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
  E(50, 78, 44, 15, '#cfd6e6'); E(50, 75, 42, 14, '#ffffff'); E(50, 74, 32, 10, '#e4e9f4');
  x.fillStyle = COL[d.k]; x.strokeStyle = '#4a2a1a'; x.lineWidth = 2; x.beginPath();
  if (fi % 3 === 0) { x.moveTo(50, 28); x.lineTo(80, 74); x.lineTo(20, 74); x.closePath(); } else if (fi % 3 === 1) x.ellipse(50, 56, 30, 20, 0, 0, 7); else x.rect(24, 38, 52, 36);
  x.fill(); x.stroke();
  E(50, 58, 9, 6, `hsl(${ti * 55}, 75%, 55%)`);
  d.d.forEach((id, i) => { E(28 + i * 22, 30 - (i % 2) * 6, 7, 7, `hsl(${(id.length * 67) % 360}, 85%, 60%)`); });
  cache.set(k, c);
  return c;
}
const urls = new Map();
export function dishURL(v, size = 96) {
  const k = `${dishKey(v)}|${size}`;
  if (!urls.has(k)) urls.set(k, dishCanvas(v, size).toDataURL());
  return urls.get(k);
}
export function platterCanvas(step = 0, w = 120) {
  const c = document.createElement('canvas');
  c.width = w * 2; c.height = w;
  return c;
}
