// 第4部 第3章 第4幕「わけあう日」の とくべつな え の A役の 分（render/c9a-npc-art.js が まぜる。第148回 A役）
// ※ ネタバレ注意（docs/plan-part4.md の 19）。魔物・ボス・タイルは C班（c14d-art.js・mon-fine-c14d*.js・tiles-c14d.js）
// 招待状の 遊びの 物（world/qv-scenes-c14d.js）・仕込みの 大なべと 材料・水筒・荷車の 荷物・朝の 足もとの 長い 形（longShade）
import { Painter } from './pixel.js';

const steam = (p, xs, y, f) => xs.forEach((x, i) => { for (let k = 0; k < 6; k++) p.set(x + Math.round(Math.sin((k + f * 2 + i) * 0.9) * 1.4), y - k * 1.5 - ((f + i) % 2), k < 3 ? '#ffffff' : '#e4ecf6'); });
const base = (p, w, y = p.h - 2) => p.ellipse(p.w / 2, y, w, 2, '#2a2028');

// お皿並べメカ（キラジョの お土産。背中に 赤い スイッチ）
function mecha(f) {
  const p = new Painter(26, 30), b = f % 2;
  base(p, 9);
  for (const x of [8, 16]) { p.rect(x, 24 - (x === 8 ? b : 1 - b), 3, 4, '#5a6078'); p.rect(x - 1, 27, 5, 2, '#3a3f56'); }
  p.rect(5, 12, 16, 13, '#6a7290'); p.rect(6, 13, 14, 11, '#a4aecb'); p.rect(6, 13, 14, 3, '#d4dcf0'); p.rect(9, 17, 8, 5, '#e8785a'); p.hline(9, 16, 17, '#ffb08a'); p.set(12, 19, '#fff2c0'); p.set(13, 19, '#fff2c0');
  p.ellipse(13, 8, 6.4, 5, '#6a7290'); p.ellipse(13, 7.6, 5.4, 4.2, '#c4cce4'); p.ellipse(10.6, 8, 1.5, 1.7, '#2a3050'); p.ellipse(15.4, 8, 1.5, 1.7, '#2a3050'); p.set(10, 7, '#ffffff'); p.set(15, 7, '#ffffff');
  p.vline(13, 0, 3, '#5a6078'); p.ellipse(13, 1, 1.7, 1.7, '#f0607c');
  for (const s of [-1, 1]) { const x = 13 + s * 10; p.rect(s < 0 ? 2 : 21, 14 - b, 3, 5, '#5a6078'); p.ellipse(x, 12 - b, 4, 1.8, '#8494b8'); p.ellipse(x, 11.4 - b, 4, 1.7, '#ffffff'); p.ellipse(x, 11.4 - b, 2.4, 0.9, '#8ab4e8'); }
  return { p, oc: '#22263c' };
}
// くむ 所（湯気の 立つ 岩の 泉・海の 水）
function spring(f) {
  const p = new Painter(30, 26);
  p.ellipse(15, 18, 13.4, 6.4, '#5a5560'); p.ellipse(15, 17, 12.6, 5.6, '#8c8894'); p.ellipse(15, 17, 9.6, 4, '#2f7ab8'); p.ellipse(15, 16.6, 9, 3.4, '#6ac0ee'); p.ellipse(12, 15.8, 3.4, 1.2, '#d8f4ff');
  for (const [x, y] of [[4, 15], [25, 16], [9, 21], [20, 21], [15, 22]]) { p.ellipse(x, y, 2.8, 2.2, '#6e6a78'); p.ellipse(x - 0.4, y - 0.6, 2, 1.3, '#b4b0be'); }
  steam(p, [10, 15, 20], 12, f);
  return { p, oc: '#2c2a36' };
}
function tub() {
  const p = new Painter(30, 24);
  base(p, 12);
  for (let y = 6; y < 22; y++) { const w = 13.4 - (y - 6) * 0.16; for (let x = -w; x <= w; x++) p.set(15 + x, y, Math.floor((x + 20) / 3) % 2 ? '#b8864e' : '#9a6c3a'); }
  p.ellipse(15, 6.6, 13.6, 4.2, '#7a5228'); p.ellipse(15, 6.4, 12, 3.2, '#3a8ac8'); p.ellipse(15, 6, 11.2, 2.6, '#7accf2'); p.ellipse(11, 5.4, 4, 0.9, '#e4f8ff');
  for (const y of [11, 18]) for (let x = 2; x < 28; x++) { p.set(x, y, '#5a6078'); p.set(x, y + 1, x % 5 === 1 ? '#c4cce0' : '#8a92aa'); }
  return { p, oc: '#3a2412' };
}
function oke(hot, f) {
  const p = new Painter(16, hot ? 20 : 16), o = p.h - 13;
  for (let y = 0; y < 11; y++) { const w = 6.4 - y * 0.12; for (let x = -w; x <= w; x++) p.set(8 + x, y + o + 2, Math.floor((x + 9) / 3) % 2 ? '#d8a868' : '#b8864e'); }
  p.ellipse(8, o + 2.6, 6.4, 2.2, '#8a5e30'); p.ellipse(8, o + 2.4, 5.2, 1.6, hot ? '#8ad0e4' : '#4aa0e0'); p.set(6, o + 2, '#ffffff'); p.set(7, o + 2, '#ffffff'); p.hline(2, 13, o + 8, '#6a4526');
  if (hot) steam(p, [5, 10], o, f);
  return { p, oc: '#4a2e14' };
}
const melon = (p, x, y, r) => { p.ellipse(x, y, r, r * 0.92, '#1c5a2c'); p.ellipse(x - 0.4, y - 0.5, r - 0.8, r * 0.92 - 0.8, '#3a9a48'); for (const d of [-0.62, -0.1, 0.45]) for (let k = -r + 1.4; k < r - 1.4; k++) p.set(x + d * Math.sqrt(Math.max(0, r * r - k * k)) + Math.sin(k * 2) * 0.5, y + k * 0.9, '#185028'); p.ellipse(x - r * 0.4, y - r * 0.45, 1.5, 1, '#a8e098'); p.set(x, y - r * 0.95, '#7a5a30'); };
function suika() { const p = new Painter(16, 16); melon(p, 8, 8, 6.6); return { p, oc: '#0e2a18' }; }
function suika3() { const p = new Painter(30, 25); base(p, 12); melon(p, 8.4, 16, 6.8); melon(p, 21.4, 16, 6.8); melon(p, 15, 8, 6.6); return { p, oc: '#0e2a18' }; }
function basket() {
  const p = new Painter(30, 20);
  base(p, 11);
  for (let y = 5; y < 18; y++) { const w = 13 - (y - 5) * 0.3; for (let x = -w; x <= w; x++) p.set(15 + x, y, (Math.floor((x + 20) / 2) + (y >> 1)) % 2 ? '#dcb070' : '#b08444'); }
  p.ellipse(15, 5.4, 13.2, 3.6, '#c89a5a'); p.ellipse(15, 5.6, 11, 2.6, '#5a3a1e'); p.ellipse(15, 6.4, 9, 1.6, '#7a5228');
  return { p, oc: '#4a2e14' };
}
function wata() { const p = new Painter(20, 17); for (const [x, y, r] of [[6, 10, 4.6], [13.6, 10, 4.8], [10, 6.4, 5]]) p.ellipse(x, y, r, r * 0.86, '#b8c8ec'); for (const [x, y, r] of [[5.6, 9.2, 3.8], [13.2, 9.2, 4], [9.6, 5.8, 4.2]]) p.ellipse(x, y, r, r * 0.8, '#ffffff'); p.set(8, 4, '#ffd8ec'); p.set(13, 8, '#ffd8ec'); p.set(5, 9, '#d8ecff'); return { p, oc: '#8a9ac8' }; }
function starBit(f) {
  const p = new Painter(17, 17), k = f % 2 ? 1 : 0.86;
  for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) { const dx = x - 8, dy = y - 8, a = Math.atan2(dy, dx) + Math.PI / 2, d = Math.hypot(dx, dy), r = (4.6 + 3 * Math.cos(a * 5)) * k; if (d <= r) p.set(x, y, d < r * 0.45 ? '#fffbe0' : d < r * 0.8 ? '#ffe070' : '#f0b030'); }
  return { p, oc: '#8a5a10' };
}
function anvil() {
  const p = new Painter(26, 20);
  base(p, 9);
  p.rect(8, 12, 10, 6, '#7a5228'); p.rect(8, 12, 10, 2, '#a87c44'); p.hline(8, 17, 15, '#4a3018');
  p.rect(5, 4, 16, 5, '#4a5068'); p.hline(5, 20, 4, '#c4ccdc'); p.hline(5, 20, 5, '#8a92a8'); p.rect(9, 9, 8, 3, '#3a4058'); for (let i = 0; i < 5; i++) p.vline(4 - i, 5, 7 - Math.floor(i / 2), i ? '#5a6078' : '#8a92a8'); p.rect(21, 5, 3, 3, '#5a6078');
  return { p, oc: '#1c2032' };
}
function moon(on) {
  const p = new Painter(22, 17);
  p.ellipse(11, 10, 9.6, 5.8, on ? '#a8842a' : '#4a5078'); p.ellipse(11, 9, 9, 5, on ? '#ffe078' : '#8a92bc'); p.ellipse(10, 8, 6.4, 3, on ? '#fff8d0' : '#aab2d6');
  for (let i = -4; i <= 4; i++) { const w = Math.sqrt(20 - i * i) * 0.62; p.set(11 - w * 0.8, 9 + i * 0.6, on ? '#d89a28' : '#6a72a0'); p.set(12 - w * 0.6, 9 + i * 0.6, on ? '#d89a28' : '#6a72a0'); }
  if (on) for (const [x, y] of [[2, 2], [19, 3], [11, 0], [5, 0], [16, 0]]) { p.set(x, y, '#fff8d0'); p.set(x, y + 1, '#ffe078'); }
  return { p, oc: on ? '#7a5a10' : '#2a2e50' };
}
function maki() { const p = new Painter(22, 15); for (const [x, y] of [[3, 9], [11, 9], [7, 4]]) { p.rect(x, y - 2, 11, 5, '#7a5228'); p.hline(x, x + 10, y - 2, '#b8864e'); p.hline(x, x + 10, y + 2, '#5a3a1a'); p.ellipse(x + 1, y, 2.2, 2.6, '#e8c088'); p.set(x + 1, y, '#a87c44'); } p.vline(12, 1, 12, '#e8d8a8'); p.vline(13, 1, 12, '#b8a878'); return { p, oc: '#3a2412' }; }
function yasai() {
  const p = new Painter(24, 19);
  for (let y = 9; y < 18; y++) { const w = 10.4 - (y - 9) * 0.3; for (let x = -w; x <= w; x++) p.set(12 + x, y, (Math.floor((x + 20) / 2) + y) % 2 ? '#c89a5a' : '#9a6c34'); }
  p.ellipse(7, 7, 4, 3.6, '#4a9a40'); p.ellipse(6.4, 6, 2.8, 2.2, '#8ad070'); p.ellipse(17, 8, 3, 2.8, '#d83a2a'); p.set(16, 7, '#ffb0a0'); p.set(17, 5, '#3a8a30');
  for (let i = 0; i < 8; i++) p.rect(11 + i * 0.35, 1 + i, 3 - i * 0.12, 1, i < 2 ? '#58b040' : '#f08a30'); p.hline(2, 22, 9, '#e8c488');
  return { p, oc: '#3a2810' };
}
// さがし物の きらめき
function glint(f) { const p = new Painter(17, 17), r = f % 2 ? 7 : 5; for (let i = -r; i <= r; i++) { const w = Math.round((r - Math.abs(i)) / 3.2); for (let k = -w; k <= w; k++) { p.set(8 + i, 8 + k, '#ffe88a'); p.set(8 + k, 8 + i, '#ffe88a'); } } p.ellipse(8, 8, 2, 2, '#ffffff'); p.set(3, 3, '#fff8d0'); p.set(13, 12, '#fff8d0'); return { p, oc: null }; }
// 谷の いちばん 下の 水筒（あったかい）
function flask(f) {
  const p = new Painter(18, 26);
  base(p, 6);
  p.rect(5, 9, 9, 14, '#c84a3a'); p.rect(5, 9, 3, 14, '#f08a6a'); p.vline(13, 9, 22, '#8a2a24'); p.rect(5, 14, 9, 4, '#fff2d8'); p.ellipse(9, 15.6, 1.5, 1.2, '#e8604a'); p.rect(4, 22, 11, 2, '#8a92a8'); p.rect(6, 5, 7, 4, '#e8ecf6'); p.hline(6, 12, 5, '#ffffff'); p.rect(7, 3, 5, 2, '#8a92a8');
  steam(p, [8, 11], 3, f);
  return { p, oc: '#3a1a18' };
}
// 仕込みの 大なべ（三人は 入れそう。まきの 火・湯気・ぐつぐつ）
function pot(f) {
  const p = new Painter(58, 54), cx = 29;
  p.ellipse(cx, 50, 24, 3.4, '#2a2028');
  for (const [x, y, w] of [[12, 47, 15], [30, 48, 16], [20, 45, 18]]) { p.rect(x, y, w, 4, '#6a4526'); p.hline(x, x + w - 1, y, '#a87c44'); p.ellipse(x + 1, y + 2, 2, 2.2, '#e8c088'); }
  for (let i = 0; i < 9; i++) { const x = 9 + i * 5, h = 5 + ((i * 3 + f * 2) % 5); for (let k = 0; k < h; k++) { const w = (1 - k / h) * 2.6; p.rect(x - w, 46 - k, w * 2 + 1, 1, k < h * 0.4 ? '#ffe078' : k < h * 0.7 ? '#ff9a3a' : '#e8582a'); } }
  p.ellipse(cx, 30, 25.4, 15.6, '#24222e'); p.ellipse(cx - 1, 29, 24, 14.4, '#46424e'); p.ellipse(cx - 9, 25, 9, 9, '#5e5a68'); p.ellipse(cx - 14, 22, 3, 5, '#8c8896');
  p.ellipse(cx, 17, 25, 7.4, '#5e5a68'); p.ellipse(cx, 16.4, 24, 6.6, '#8c8896'); p.ellipse(cx, 16.6, 21.6, 5.4, '#2a2028'); p.ellipse(cx, 17, 20.8, 4.8, '#c8622a'); p.ellipse(cx, 16.6, 20, 4, '#f0a040');
  for (const [x, y, c] of [[17, 16, '#f07a30'], [24, 18, '#5ab048'], [31, 15, '#fff2d0'], [38, 17, '#e84a3a'], [43, 16, '#5ab048'], [21, 14, '#ffd870'], [35, 19, '#f07a30'], [28, 17, '#ffd870']]) { p.ellipse(x, y, 2.4, 1.2, c); p.set(x - 1, y - 1, '#fff8e0'); }
  for (let i = 0; i < 4; i++) { const x = 16 + ((i * 9 + f * 5) % 26); p.ellipse(x, 15.4 + (i % 2) * 2, 1.4, 1, '#ffd890'); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; p.set(cx + s * (25 + Math.sin(a) * 4), 20 + i * 1.3, '#8c8896'); p.set(cx + s * (25 + Math.sin(a) * 4) + 1, 20 + i * 1.3, '#46424e'); }
  steam(p, [18, 27, 37], 10, f);
  return { p, oc: '#17141e' };
}
// 荷車の 山もりの 荷物（四つの 国。荷車の 上に のせる）
function load(f) {
  const p = new Painter(44, 35); // 下の 8だんは 空き（荷台の 高さに のる）
  p.ellipse(22, 23, 14, 3.4, '#8a5e30');
  for (const [x, y, c, h] of [[13, 19, '#e0b478', '#fff0c4'], [31, 19, '#c8a068', '#f0dcb0'], [21, 19, '#b88858', '#e8c898']]) { p.ellipse(x, y, 6, 5, c); p.ellipse(x - 1.4, y - 1.8, 3.4, 2.2, h); p.hline(x - 2, x + 2, y - 5, '#7a5228'); }
  for (const [x, y, c, h] of [[15, 11, '#e84a3a', '#ffb0a0'], [22, 10, '#f0a030', '#ffe0a0'], [29, 11, '#6ab848', '#c8f0a0'], [18.5, 6, '#f0d040', '#fff8c0'], [25.6, 6, '#e8607c', '#ffc0d0'], [22, 2.8, '#a860c8', '#e8c0f8']]) { p.ellipse(x, y, 3.8, 3.5, c); p.ellipse(x - 1.2, y - 1.3, 1.3, 1, h); p.set(x, y - 3.4, '#4a7a30'); }
  p.ellipse(8, 11, 5, 2.6, '#6aa8dc'); p.ellipse(7.6, 10.4, 4, 1.6, '#c4e4f8'); p.set(4, 10, '#22304a'); for (let i = 0; i < 3; i++) p.vline(13 + i, 9 + i % 2, 13 - i % 2, '#4a88bc');
  p.rect(32, 6, 6, 8, '#5a4030'); p.rect(33, 7, 4, 6, f % 2 ? '#fff0a0' : '#ffd860'); p.hline(32, 37, 5, '#a87c44');
  return { p, oc: '#3a2414' };
}
// 地面に 光る 輪（落ちて くる 所・光った 所。ねかせて かく … qv-scene-view.js の lay）
function ring(f) { const p = new Painter(38, 38), r = 15 + (f % 2) * 1.4; for (let y = 0; y < 38; y++) for (let x = 0; x < 38; x++) { const d = Math.hypot(x - 18.5, y - 18.5); if (Math.abs(d - r) < 1.7) p.set(x, y, '#ffe88a'); else if (Math.abs(d - r + 2.6) < 0.8) p.set(x, y, '#fffbe0'); } return { p, oc: null }; }

const DRAW = {
  mecha, spring, tub, oke: (f) => oke(false, f), oke_hot: (f) => oke(true, f), suika, suika3, basket, wata, hoshi: starBit, anvil, moon: () => moon(false), moon_on: () => moon(true), maki, yasai, kira: glint, flask, pot, load, ring,
};
export function paintC14dxSpecial(kind, dir, f) { return kind.startsWith('c14dx_') ? DRAW[kind.slice(6)]?.(f || 0) || null : null; }
export const C14DX_SPECIALS = Object.keys(DRAW).map((k) => `c14dx_${k}`);

// 朝の 足もとの 長い 形（'c14dx_shade'）。地面に ねかせた うすい 形 1つ（2.5D … field3d.js の layFlat・2D … field.js）。名前も ことばも 付けない
export const LONG_ALPHA = 0.3;
let longCv = null;
export function longShade() {
  if (longCv) return longCv;
  const W = 34, H = 12, c = document.createElement('canvas');
  c.width = W * 4; c.height = H * 4; c.res = 4;
  const x = c.getContext('2d');
  x.scale(4, 4); x.fillStyle = '#3a2a4a';
  // 右の はし ＝ 足もと。左へ ほそ長く（足 → エプロン → 頭）
  x.beginPath(); x.ellipse(25, 6, 7.4, 2.5, 0, 0, 7); x.fill();
  x.beginPath(); x.ellipse(16, 6, 8, 3.3, 0, 0, 7); x.fill();
  x.beginPath(); x.ellipse(6.4, 6, 5.4, 4, 0, 0, 7); x.fill();
  return (longCv = c);
}
export const LONG_3D = () => ({ lay: true, alpha: LONG_ALPHA, shadow: false });
