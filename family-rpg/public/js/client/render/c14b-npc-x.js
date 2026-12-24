// 第4部 第3章 第2幕「五つめの国」の とくべつな え の A班の 分（render/c9a-npc-art.js が まぜる。第146回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 17）。谷の子・祭りの 人・大男は C班（c14b-npc-art.js）
// 役者: 空の 荷車 c14bx_cart_<国>（C班の タイルの 絵を 大きい まま 使う）・屋敷の 大きな 物 c14bx_big_<物>・四つの 声 c14bx_voice_0〜4・小さな くつ c14bx_shoe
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
// ───── 屋敷の 大きな 物（人より ずっと 大きい。コマ f で ねこの しっぽが ゆれる）─────
const W = { dd: '#4a2e1a', d: '#6a4526', b: '#96683a', l: '#c08c54', hl: '#e8c088' };
const base = (p, w) => p.ellipse(p.w / 2, p.h - 3, w, 2.4, '#2a2028');
const wood = (p, x, y, w, h) => { p.rect(x, y, w, h, W.b); p.vline(x, y, y + h - 1, W.hl); p.vline(x + w - 1, y, y + h - 1, W.d); for (let k = y + 3; k < y + h - 2; k += 6) { p.hline(x + 1, x + w - 3, k, k % 4 ? W.l : W.d); } };
const BIG = {
  chair() {
    const p = new Painter(58, 88); base(p, 24);
    for (const x of [6, 44]) wood(p, x, 2, 8, 60); p.rect(14, 10, 30, 7, W.b); p.hline(14, 43, 10, W.hl); p.rect(14, 26, 30, 7, W.b); p.hline(14, 43, 26, W.hl); for (const x of [18, 27, 36]) p.rect(x, 17, 4, 9, W.l);
    for (const x of [6, 44]) { p.ellipse(x + 4, 3, 5, 4, W.d); p.ellipse(x + 3.4, 2.6, 3.6, 2.8, W.hl); }
    for (const x of [4, 45]) wood(p, x, 60, 9, 26);
    p.rect(2, 54, 54, 8, W.b); p.hline(2, 55, 54, W.hl); p.hline(2, 55, 61, W.dd); p.ellipse(29, 50, 25, 7, '#7a2438'); p.ellipse(29, 48.6, 24, 6, '#b8405a'); p.ellipse(24, 46.6, 14, 3, '#e0788c'); for (const x of [10, 22, 36, 48]) p.set(x, 49, '#f0c868');
    return { p, oc: '#2c1a10' };
  },
  table() {
    const p = new Painter(104, 66); base(p, 48);
    for (const x of [6, 88]) wood(p, x, 34, 10, 30);
    p.rect(2, 22, 100, 14, '#e8dcc4'); for (let x = 2; x < 102; x += 10) { p.rect(x, 22, 5, 14, '#c85a5a'); p.ellipse(x + 5, 36, 5, 3, (x / 10 | 0) % 2 ? '#e8dcc4' : '#d8ccb4'); } p.rect(2, 18, 100, 5, '#fff6e4'); p.hline(2, 101, 18, '#ffffff');
    p.ellipse(28, 16, 17, 4.6, '#8a9ac0'); p.ellipse(28, 14.8, 16, 4, '#f6f8ff'); p.ellipse(28, 14.4, 10, 2.6, '#dfe6f4'); // お皿
    p.rect(62, 3, 18, 15, '#d8e4f4'); p.rect(64, 3, 5, 15, '#ffffff'); p.ellipse(71, 3, 9, 2.4, '#8a5a34'); for (let i = 0; i < 12; i++) { const a = -1.4 + i / 11 * 2.8; p.ellipse(81 + Math.cos(a) * 4, 10 + Math.sin(a) * 5, 1, 1, '#b8c8e0'); } // カップ
    p.ellipse(50, 15, 8, 4, '#a8642a'); p.ellipse(49, 13.6, 7, 3.2, '#e0a454'); p.set(46, 12, '#fff0c0'); p.set(50, 11, '#fff0c0'); // パン
    return { p, oc: '#2c1a10' };
  },
  cat(f) {
    const p = new Painter(92, 52), k = f % 2, F = ['#5a4638', '#8a6a50', '#b89068', '#e8cca0']; base(p, 40);
    p.ellipse(46, 34, 40, 15, F[0]); p.ellipse(46, 32.6, 39, 14, F[1]); p.ellipse(44, 28 - k * 0.6, 32, 10, F[2]); for (const x of [30, 42, 54, 66]) for (let i = 0; i < 9; i++) p.rect(x + i * 0.4, 20 + i, 3, 1, F[0]); // しま
    for (let i = 0; i < 30; i++) { const t = i / 29, x = 80 - t * 46, y = 44 + Math.sin(t * 3 + k * 0.9) * 3 - t * 2; p.ellipse(x, y, 4.4, 3.6, F[0]); p.ellipse(x, y - 0.8, 3.6, 2.8, i % 6 < 2 ? F[0] : F[2]); } // しっぽ
    p.ellipse(18, 30, 16, 12, F[0]); p.ellipse(18, 29, 15, 11, F[2]); for (const [x, d] of [[8, -1], [28, 1]]) for (let i = 0; i < 9; i++) p.rect(x - i * 0.5 + (d > 0 ? -1 : 0), 14 + i, 2 + i, 1, i > 3 ? '#e8a8a0' : F[1]);
    p.ellipse(18, 34, 8, 5, F[3]); for (const x of [10, 21]) { p.hline(x, x + 5, 29, '#2a1c14'); p.set(x - 1, 28, '#2a1c14'); p.set(x + 6, 28, '#2a1c14'); } p.rect(17, 32, 3, 2, '#e07a7a'); p.hline(15, 21, 36, '#6a4a38'); for (const y of [33, 36]) { p.hline(0, 7, y, '#fff6e4'); p.hline(29, 36, y, '#fff6e4'); }
    return { p, oc: '#2a1c14' };
  },
  book() {
    const p = new Painter(64, 44); base(p, 28);
    p.rect(2, 20, 60, 20, '#6a2a34'); p.rect(4, 16, 27, 20, '#fff8e6'); p.rect(33, 16, 27, 20, '#fffcf2'); p.vline(31, 14, 38, '#c8b48c'); p.vline(32, 14, 38, '#a88f64'); p.hline(4, 30, 16, '#ffffff'); p.hline(4, 60, 37, '#c8b48c'); p.hline(4, 60, 38, '#e8d8b0');
    for (const [x, y, w] of [[7, 20, 20], [7, 25, 16], [7, 30, 21], [36, 20, 21], [36, 25, 14]]) for (let i = 0; i < w; i += 5) { p.rect(x + i, y, 4, 3, '#3a2a4a'); p.set(x + i + 1, y + 1, '#fff8e6'); }
    p.ellipse(50, 9, 3, 7, '#f4f4fc'); p.ellipse(51, 7, 1.4, 5, '#c8d4e8'); p.vline(50, 14, 30, '#5a4a3a'); // 羽の ペン
    return { p, oc: '#2a1620' };
  },
  boot() {
    const p = new Painter(48, 56); base(p, 20);
    p.rect(8, 4, 22, 36, '#7a4a28'); p.vline(9, 6, 38, '#b87c48'); p.vline(10, 6, 38, '#a06a3a'); p.vline(28, 6, 40, '#4e2e18'); p.ellipse(28, 42, 17, 9, '#7a4a28'); p.ellipse(27, 39.6, 13, 5, '#a06a3a'); p.rect(6, 48, 40, 5, '#3a2418'); p.hline(7, 44, 48, '#5e3e28');
    p.ellipse(19, 5, 11.6, 3.6, '#c89a68'); p.ellipse(19, 5, 9.4, 2.4, '#2a180e'); for (const y of [14, 21, 28]) { p.hline(18, 27, y, '#f0d8a0'); p.set(17, y - 1, '#f0c040'); p.set(28, y + 1, '#f0c040'); } p.rect(8, 32, 22, 3, '#4e2e18'); p.rect(16, 31, 6, 5, '#e0b040');
    return { p, oc: '#22140c' };
  },
  cheese() {
    const p = new Painter(60, 42); base(p, 26);
    for (let i = 0; i < 14; i++) p.rect(4 + (13 - i) * 2, 6 + i, 28 + i * 1.8, 1, i < 2 ? '#fff2b0' : '#ffe07a'); p.rect(4, 20, 52, 18, '#f0b838'); p.hline(4, 55, 20, '#fff2b0'); p.rect(4, 36, 52, 2, '#c8862a');
    for (const [x, y, r] of [[14, 28, 4], [28, 32, 3], [40, 27, 5], [50, 33, 2.6], [30, 13, 3.4], [44, 15, 2.6]]) { p.ellipse(x, y, r, r * 0.86, '#c8862a'); p.ellipse(x + 0.6, y + 0.8, r * 0.7, r * 0.5, '#e8a830'); }
    for (const [x, y] of [[55, 22], [57, 26], [55, 30]]) p.ellipse(x, y, 3, 2.6, '#a87848'); // かじった あと
    return { p, oc: '#5a3410' };
  },
  bread() {
    const p = new Painter(78, 44); base(p, 34);
    p.ellipse(39, 26, 36, 14, '#7a4420'); p.ellipse(39, 24, 35, 13, '#c07c38'); p.ellipse(36, 19, 27, 7.4, '#e8b064'); for (const x of [18, 32, 46, 60]) for (let i = 0; i < 12; i++) p.rect(x + i * 0.5, 13 + i, 4, 1, i < 3 ? '#fff0c4' : '#f6d89a');
    for (const [x, y, k] of [[26, 8, 0], [42, 6, 1], [56, 9, 0]]) for (let i = 0; i < 7; i++) p.set(x + Math.round(Math.sin(i + k) * 1.6), y - i, '#ffffff');
    return { p, oc: '#3a1e0c' };
  },
};
export function paintC14bxSpecial(kind, dir, f) {
  if (!kind.startsWith('c14bx_')) return null;
  const k = kind.slice(6);
  if (k.startsWith('cart_')) return CART[k.slice(5)] ? prop(T[CART[k.slice(5)]]) : null;
  if (k.startsWith('voice_')) return voice(Number(k.slice(6)) || 0, f);
  if (k.startsWith('jar_')) return jar(Number(k.slice(4)));
  if (k.startsWith('big_')) return BIG[k.slice(4)]?.(f) || null;
  switch (k) {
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
  ...Object.keys(BIG).map((k) => `c14bx_big_${k}`),
  ...['shoe', 'bread', 'basket', 'fire', 'torch', 'whirl', 'whirl_slow', 'pot', 'pot_hot'].map((k) => `c14bx_${k}`)];
