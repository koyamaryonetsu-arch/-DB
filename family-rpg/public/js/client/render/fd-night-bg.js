// おいかけっこの森 ★4「夜の遊園地」の 主との 戦いの 背景（battlefx.js の BG・battleBackground から。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）
//   絵は 森の かざり（fd-props-night.js）を そのまま 使う。とおくは 暗く
import { NIGHT } from './fd-props-night.js';
import { pen } from './fd-props.js';
const BW = 256, BH = 144, TAU = Math.PI * 2;
export const FD_NIGHT_BG = { fd_night: { hi: 3, sky: ['#0a0818', '#120e26', '#1e1434', '#331a3a'], far: '#120c1c', near: '#1a1426', ground: ['#2e2a3a', '#1c1826'], deco: 'fd_night' } };
export function drawFdNightBg(x, hor) {
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,240,230,${0.25 + (i % 5) * 0.12})`; x.fillRect((i * 97.3) % BW, (i * 31.7) % 50, 0.7, 0.7); }
  // 赤い 月と 雲
  { const g = x.createRadialGradient(206, 24, 4, 206, 24, 42); g.addColorStop(0, 'rgba(255,110,70,0.5)'); g.addColorStop(1, 'rgba(255,60,40,0)'); x.fillStyle = g; x.fillRect(160, 0, 96, 70); x.fillStyle = '#e88a66'; x.beginPath(); x.arc(206, 24, 12, 0, TAU); x.fill(); x.fillStyle = '#d07050'; for (const [a, b, r] of [[202, 21, 2.6], [210, 28, 1.8], [208, 18, 1.3]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } }
  x.fillStyle = 'rgba(16,10,28,0.75)'; for (const [a, b, r] of [[190, 28, 9], [201, 31, 10], [214, 30, 8], [60, 14, 12], [76, 17, 14], [94, 15, 9]]) { x.beginPath(); x.ellipse(a, b, r * 1.8, r * 0.32, 0, 0, TAU); x.fill(); }
  // 森の かげ
  x.fillStyle = '#0c0814'; x.beginPath(); x.moveTo(0, hor); for (let i = 0; i <= 64; i++) x.lineTo(i * 4, hor - 11 - Math.abs(Math.sin(i * 1.7) * 5) - Math.abs(Math.sin(i * 0.31) * 9)); x.lineTo(BW, hor); x.fill();
  // かざり 名前, x, y, 大きさ。とおい 物ほど veil が 何回も かかって 暗い
  const put = (n, a, b, k) => { x.save(); x.translate(a, b); x.scale(k, k); NIGHT[n][3](pen(x), 0); x.restore(); };
  const veil = (a) => { const g = x.createLinearGradient(0, 0, 0, hor + 4); g.addColorStop(0, `rgba(18,12,32,${a})`); g.addColorStop(1, `rgba(30,16,40,${a * 0.75})`); x.fillStyle = g; x.fillRect(0, 0, BW, hor + 1); };
  put('n_wheel', 46, hor + 1, 0.5); veil(0.42);
  put('n_tent', 138, hor + 2, 0.5); put('n_tree', 238, hor + 2, 0.7); veil(0.2);
  put('n_carousel', 212, hor + 4, 0.52); put('n_stall', 84, hor + 4, 0.5); put('n_flags', 176, hor + 4, 0.6);
}
export function drawFdNightFloor(x, hor) {
  const g = x.createLinearGradient(0, hor, 0, BH); g.addColorStop(0, '#2a2234'); g.addColorStop(1, '#17121f'); x.fillStyle = g; x.fillRect(0, hor, BW, BH - hor);
  // 主の 床（赤い 星）と ちょうちんの 明かり
  for (let r = 0; r < 6; r++) { x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(0, hor + (BH - hor) * (r / 6) ** 1.5, BW, 0.8); }
  x.save(); x.translate(128, 112); x.scale(1, 0.26); x.lineWidth = 3; x.strokeStyle = '#6a1c28'; x.beginPath(); x.arc(0, 0, 92, 0, TAU); x.stroke(); x.fillStyle = 'rgba(122,26,38,0.6)'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 36 : 88; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.restore();
  for (const [a, b, r] of [[128, 104, 88], [22, 112, 44], [236, 112, 44]]) { const q = x.createRadialGradient(a, b, 2, a, b, r); q.addColorStop(0, 'rgba(255,150,70,0.26)'); q.addColorStop(1, 'rgba(255,100,40,0)'); x.fillStyle = q; x.fillRect(a - r, Math.max(hor, b - r), r * 2, r * 2); }
  for (const a of [18, 240]) { x.save(); x.translate(a, 122); x.scale(0.8, 0.8); NIGHT.n_light[3](pen(x), 0); x.restore(); }
}
