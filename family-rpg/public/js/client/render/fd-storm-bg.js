// おいかけっこの森 ★5「あらしの森」の 主 2ひきとの 戦いの 背景（battlefx.js の BG・battleBackground から。形は fd-night-bg.js と 同じ）
import { NIGHT } from './fd-props-night.js';
import { STORM } from './fd-props-storm.js';
import { pen } from './fd-props.js';
const BW = 256, BH = 144, TAU = Math.PI * 2;
export const FD_STORM_BG = { fd_storm: { hi: 3, sky: ['#10141f', '#1c2434', '#2e3a4c', '#4a5a68'], far: '#131a24', near: '#1a232c', ground: ['#2c3a34', '#18211f'], deco: 'fd_storm' } };
export function drawFdStormBg(x, hor) {
  // 重い 雲
  for (const [a, b, r, c] of [[30, 6, 34, '#0c1018'], [92, 2, 40, '#0e131c'], [160, 6, 38, '#0b0f17'], [224, 4, 36, '#0d121b'], [60, 20, 26, 'rgba(20,27,38,0.8)'], [130, 23, 30, 'rgba(24,32,44,0.75)'], [200, 21, 28, 'rgba(20,27,38,0.8)']]) { x.fillStyle = c; for (const [d, e, k] of [[0, 0, 1], [-0.7, 0.16, 0.7], [0.75, 0.12, 0.74]]) { x.beginPath(); x.ellipse(a + r * d, b + r * e, r * k, r * 0.36 * k, 0, 0, TAU); x.fill(); } }
  // 稲妻（とおく）
  const bolt = (l, w) => { for (const [k, c] of [[4.4, 'rgba(150,180,255,0.18)'], [2, 'rgba(200,220,255,0.5)'], [0.8, '#ffffff']]) { x.strokeStyle = c; x.lineWidth = w * k; x.lineJoin = 'miter'; x.beginPath(); l.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); } };
  { const g = x.createRadialGradient(186, 20, 4, 186, 20, 62); g.addColorStop(0, 'rgba(180,205,255,0.5)'); g.addColorStop(1, 'rgba(140,170,240,0)'); x.fillStyle = g; x.fillRect(120, 0, 136, hor); }
  bolt([[182, 12], [176, 24], [183, 27], [173, 41], [180, 44], [170, hor - 5]], 1); bolt([[180, 32], [190, 38], [188, 42], [197, 50]], 0.6); bolt([[54, 16], [59, 26], [54, 29], [61, 40]], 0.5);
  // 森の かげ（風で かたむく）
  x.fillStyle = '#0a0f15'; x.beginPath(); x.moveTo(0, hor); for (let i = 0; i <= 52; i++) x.lineTo(i * 5 + (i % 2 ? 3 : 0), hor - (i % 2 ? 6 : 15 + Math.abs(Math.sin(i * 0.9)) * 11)); x.lineTo(BW, hor); x.fill();
  const put = (S, n, a, b, k, r = 0) => { x.save(); x.translate(a, b); x.rotate(r); x.scale(k, k); S[n][3](pen(x), 0); x.restore(); };
  const veil = (a) => { x.fillStyle = `rgba(20,28,40,${a})`; x.fillRect(0, 0, BW, hor + 1); };
  put(NIGHT, 'n_tree', 96, hor + 1, 0.62, 0.06); put(NIGHT, 'n_tree', 160, hor + 1, 0.56, 0.06); veil(0.45);
  put(STORM, 's_oak', 36, hor + 4, 0.56); put(NIGHT, 'n_tree', 222, hor + 3, 0.86, 0.05); put(STORM, 's_stump', 190, hor + 4, 0.56); put(STORM, 's_totem', 128, hor + 3, 0.5); veil(0.1);
}
export function drawFdStormFloor(x, hor) {
  const g = x.createLinearGradient(0, hor, 0, BH); g.addColorStop(0, '#33443c'); g.addColorStop(0.4, '#26332e'); g.addColorStop(1, '#141b1a'); x.fillStyle = g; x.fillRect(0, hor, BW, BH - hor);
  // 水たまり（空の 光）と 草
  for (const [a, b, w] of [[70, 98, 30], [178, 92, 24], [214, 122, 34], [112, 126, 40], [24, 118, 24]]) { x.fillStyle = 'rgba(10,16,24,0.7)'; x.beginPath(); x.ellipse(a, b, w, w * 0.16, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(150,180,215,0.24)'; x.beginPath(); x.ellipse(a - w * 0.1, b - 0.6, w * 0.8, w * 0.09, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(200,220,245,0.4)'; x.lineWidth = 0.5; x.beginPath(); x.ellipse(a + w * 0.3, b, 5, 1, 0, 0, TAU); x.stroke(); }
  x.strokeStyle = '#4c6456'; x.lineWidth = 0.8; for (let i = 0; i < 54; i++) { const a = (i * 53.7) % BW, b = hor + 3 + ((i * 29.3) % (BH - hor)), k = 1 + (b - hor) / 40; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 3 * k, b - 3 * k); x.stroke(); }
  // 雨
  x.strokeStyle = 'rgba(180,204,235,0.3)'; x.lineWidth = 0.5; x.beginPath(); for (let i = 0; i < 90; i++) { const a = (i * 37.9) % (BW + 20), b = (i * 61.7) % BH; x.moveTo(a, b); x.lineTo(a - 3, b + 9); } x.stroke();
}
