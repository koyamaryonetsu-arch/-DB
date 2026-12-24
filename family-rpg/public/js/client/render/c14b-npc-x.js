// 第4部 第3章 第2幕「五つめの国」の とくべつな え の A班の 分（render/c9a-npc-art.js が まぜる。第146回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 17）。谷の子・祭りの 人・大男は C班（c14b-npc-art.js）
// 役者: 空の 荷車 c14bx_cart_<国>・豆の木 c14bx_trunk_new／_old（C班の タイルの 絵を 大きい まま 使う）・四つの 声 c14bx_voice_0〜4・小さな くつ c14bx_shoe
// 祭りの 遊び（world/qv-scenes-c14b.js）: 水がめ c14bx_jar_0〜2・パン・かご・種火・火・風車の 風・大なべ
import { Painter } from './pixel.js';
import { T } from '../../shared/tiles.js';
import { C14B_PROPS } from './tiles-c14b.js';
import { vanes } from './tiles-c14bx.js';

const prop = (id, oc = '#2a1c14') => { const [w, h, fn] = C14B_PROPS[id]; const p = new Painter(w, h); fn(p); return { p, oc }; };
const CART = { water: 'C14B_CART_W', bread: 'C14B_CART_B', lamp: 'C14B_CART_L', wind: 'C14B_CART_I' };
function shoe() {
  const p = new Painter(12, 9);
  p.ellipse(6, 6, 4.6, 2.4, '#a83a3a'); p.ellipse(6, 5.4, 4, 2, '#e06a5a'); p.ellipse(4, 4, 2.4, 1.8, '#5a2a20'); p.set(8, 5, '#ffe08a'); p.set(7, 4, '#ffffff'); p.set(9, 4, '#ffffff'); p.hline(2, 10, 8, '#6a2a24');
  return { p, oc: '#3a1a18' };
}
// 声: 0 … 大皿の 上の うず / 1〜4 … 四つに 分かれた 声（水・実り・明かり・風の 色が 少し）
const VOICE = ['#5a4a72', '#4a7ab8', '#b8843a', '#b8a850', '#4a9a86'];
function voice(i, f) {
  const big = !i, p = new Painter(big ? 52 : 22, big ? 36 : 22), cx = big ? 26 : 11, cy = big ? 20 : 11, R = big ? 20 : 8;
  for (let arm = 0; arm < 3; arm++) for (let k = 0; k < 22; k++) {
    const t = k / 22, a = arm * 2.094 + t * 4.4 + (f % 4) * 0.52, r = 1.5 + t * R, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * (big ? 0.5 : 0.85) - (1 - t) * (big ? 8 : 2);
    p.ellipse(x, y, (big ? 4 : 2.6) * (1 - t * 0.6), (big ? 2.8 : 2.2) * (1 - t * 0.6), t < 0.3 ? '#2a2038' : t < 0.7 ? VOICE[i] : '#b8aac8');
  }
  p.ellipse(cx, cy - (big ? 6 : 1), big ? 3 : 1.6, big ? 2.4 : 1.4, '#120c1c');
  return { p, oc: null };
}
function jar(n) {
  const p = new Painter(20, 20);
  p.ellipse(10, 12, 8, 7, '#7a4a2a'); p.ellipse(9.6, 11.6, 7.2, 6.3, '#c8804a'); p.ellipse(7, 9, 2.4, 3, '#f0b888'); p.rect(5, 2, 10, 4, '#a8643a'); p.hline(5, 14, 2, '#e8a878'); p.ellipse(10, 3.4, 4.2, 1.4, n ? '#6ac0ff' : '#4a2a18');
  if (n) p.set(8, 3, '#ffffff'); if (n === 2) { p.set(12, 1, '#a8e0ff'); p.set(6, 1, '#a8e0ff'); p.vline(15, 4, 7, '#8ad0ff'); }
  for (let x = 4; x < 17; x++) p.set(x, 13 + Math.round(Math.sin(x * 1.1)), '#4a8ad0');
  return { p, oc: '#3a1e10' };
}
function breadOne() { const p = new Painter(16, 12); p.ellipse(8, 7, 7, 4.4, '#8a5426'); p.ellipse(8, 6.4, 6.2, 3.6, '#d8984a'); for (const x of [4, 8, 12]) { p.set(x, 4, '#fbe0a8'); p.set(x - 1, 5, '#fbe0a8'); p.set(x, 6, '#a86a30'); } p.set(6, 1, '#ffffff'); p.set(10, 0, '#ffffff'); return { p, oc: '#4a2a12' }; }
function basket() {
  const p = new Painter(26, 22);
  p.ellipse(13, 9, 10, 5, '#5a3a1e'); for (const [x, y] of [[7, 7], [13, 5], [19, 7], [10, 9], [16, 9]]) { p.ellipse(x, y, 4, 2.8, '#a8642a'); p.ellipse(x, y - 0.5, 3.4, 2.2, '#e8a858'); p.set(x - 1, y - 2, '#fff0c0'); }
  for (let y = 10; y < 21; y++) { const w = 11 - (y - 10) * 0.3; for (let x = -w; x <= w; x++) p.set(13 + x, y, (Math.floor((x + 20) / 2) + y) % 2 ? '#c89a5a' : '#9a6c34'); } p.hline(2, 24, 10, '#e8c488');
  return { p, oc: '#4a2e14' };
}
function flame(p, x, y, s, f) { const k = f % 2; p.ellipse(x, y, 3 * s, 3.6 * s, '#ff7a2a'); p.ellipse(x + (k ? 0.5 : -0.5), y - 2 * s, 2 * s, 3 * s, '#ff9a3a'); p.ellipse(x, y + 0.6 * s, 1.9 * s, 2.4 * s, '#ffd860'); p.ellipse(x, y + 1.2 * s, 1 * s, 1.4 * s, '#fff8d8'); p.set(Math.round(x + (k ? 1 : -1)), Math.round(y - 5 * s), '#ffb050'); }
function fire(f) { const p = new Painter(14, 16); flame(p, 7, 9, 1.2, f); return { p, oc: null }; }
function torch(f) { const p = new Painter(20, 28); for (let i = 0; i < 3; i++) for (let y = 14; y < 27; y++) p.rect(Math.round(10 + (i - 1) * (y - 12) * 0.5) - 1, y, 2, 1, i % 2 ? '#96683a' : '#6a4526'); p.ellipse(10, 14, 6, 2.4, '#4a4450'); p.ellipse(10, 13.4, 5, 1.8, '#7a7484'); flame(p, 10, 9, 1.7, f); return { p, oc: '#2a1a14' }; }
function whirl(f, slow) { const p = new Painter(34, 32); vanes(p, 17, 15, 13, 0.6 + (f % 4) * (slow ? 0.12 : 0.39)); if (!slow) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + f * 0.6; if (i % 5) p.set(Math.round(17 + Math.cos(a) * 15), Math.round(15 + Math.sin(a) * 14), '#ffffff'); } return { p, oc: slow ? '#4a3a2a' : null }; }
function pot(hot, f) {
  const { p } = prop(T.C14B_POT);
  if (hot) for (let i = 0; i < 7; i++) { const x = 6 + i * 3; p.ellipse(x, 8 - ((i + f) % 3) * 2, 2, 1.8, '#ffffff'); p.set(x, 6 - ((i + f) % 3) * 2, '#ffd0c0'); }
  return { p, oc: '#1c1620' };
}
export function paintC14bxSpecial(kind, dir, f) {
  if (!kind.startsWith('c14bx_')) return null;
  const k = kind.slice(6);
  if (k.startsWith('cart_')) return CART[k.slice(5)] ? prop(T[CART[k.slice(5)]]) : null;
  if (k.startsWith('voice_')) return voice(Number(k.slice(6)) || 0, f);
  if (k.startsWith('jar_')) return jar(Number(k.slice(4)));
  switch (k) {
    case 'trunk_new': return prop(T.C14B_STALK_NEW, '#1e4018');
    case 'trunk_old': return prop(T.C14B_STALK_OLD, '#243418');
    case 'shoe': return shoe();
    case 'bread': return breadOne();
    case 'basket': return basket();
    case 'fire': return fire(f);
    case 'torch': return torch(f);
    case 'whirl': return whirl(f, false);
    case 'whirl_slow': return whirl(f, true);
    case 'pot': return pot(false, f);
    case 'pot_hot': return pot(true, f);
    default: return null;
  }
}
export const C14BX_SPECIALS = [...Object.keys(CART).map((k) => `c14bx_cart_${k}`), ...[0, 1, 2, 3, 4].map((i) => `c14bx_voice_${i}`), ...[0, 1, 2].map((i) => `c14bx_jar_${i}`),
  ...['trunk_new', 'trunk_old', 'shoe', 'bread', 'basket', 'fire', 'torch', 'whirl', 'whirl_slow', 'pot', 'pot_hot'].map((k) => `c14bx_${k}`)];
