// 第4部 第3章 第1幕「霧の向こう」の とくべつな え の A班の 分（render/c9a-npc-art.js が まぜる。第140回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 16）。谷の子・笛ふきは C班（c14a-npc-art.js）
// いすの 上の エプロン c14ax_apron・台の 上の 霧 c14ax_mist・幻灯会の 白い 布 c14ax_screen／_screen0
// ねむった まま 歩く ネズミ c14ax_mz_<頭の 上の 物>・ころがる かぼちゃと いも c14ax_pumpkin_roll・c14ax_potato_roll（'_roll' は 進んだ 分だけ まわる … client/field.js の actorFrame）
import { Painter } from './pixel.js';

function paintApron() {
  const p = new Painter(14, 12);
  p.rect(2, 6, 10, 5, '#a07048'); p.vline(2, 6, 11, '#6a4526'); p.vline(11, 6, 11, '#6a4526'); // いすの 座面
  p.rect(3, 3, 8, 4, '#f6efe0'); p.hline(3, 10, 6, '#d4c6a8'); p.hline(3, 10, 4, '#e6dcc4'); p.rect(6, 3, 2, 2, '#e8b860');
  return { p, oc: '#3a2a1e' };
}
// 大きな 台の 上で うずを まく 霧（4コマ）
function paintMist(f) {
  const p = new Painter(56, 34);
  for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 26; i++) {
    const t = i / 26, a = arm * 2.094 + t * 4.6 + (f % 4) * 0.52, r = 4 + t * 21, x = 28 + Math.cos(a) * r, y = 20 + Math.sin(a) * r * 0.44 - (1 - t) * 9;
    p.ellipse(x, y, 4.4 - t * 2, 2.6 - t * 1.2, t < 0.35 ? '#ffffff' : t < 0.7 ? '#e6eefa' : '#c4d2ea');
  }
  return { p, oc: null };
}
// 幻灯会の 白い 布（on … 長い 食卓の 絵が うつって いる・off … 白い 紙）
function paintScreen(on) {
  const p = new Painter(66, 48);
  for (const x of [2, 62]) { p.rect(x, 4, 2, 43, '#6a4526'); p.vline(x, 4, 46, '#8a5e38'); }
  p.rect(1, 3, 64, 2, '#8a5e38'); p.rect(4, 5, 58, 35, on ? '#f6e2b4' : '#fbf8ee'); p.hline(4, 61, 39, '#d8ceb4');
  if (!on) { p.rect(6, 7, 54, 31, '#ffffff'); return { p, oc: '#2c1e12' }; }
  p.rect(6, 7, 54, 15, '#f9d99a'); p.rect(6, 22, 54, 16, '#e2b878'); // 夕やけと 地面
  p.ellipse(51, 13, 4, 4, '#fff2c8'); p.poly?.([[6, 22], [18, 13], [30, 22]], '#d8a86a');
  for (let i = 0; i < 9; i++) p.set(9 + i * 6, 9 + (i % 2), ['#d85a4a', '#4a8ac8', '#e8b83a', '#5aa86a'][i % 4]), p.set(10 + i * 6, 10 + (i % 2), '#fff6dc'); // 旗
  const C = ['#4a8ac8', '#d8903a', '#8a6ac0', '#5aa88a'], H = ['#5a3a20', '#e8e0d0', '#2c2420', '#a8683a'];
  const man = (x, y, i) => { p.rect(x, y + 4, 4, 5, C[i % 4]); p.rect(x, y, 4, 4, '#f0c8a0'); p.rect(x, y, 4, 1, H[(i * 3) % 4]); p.set(x + 1, y + 3, '#a83a2a'); p.set(x + 2, y + 3, '#a83a2a'); if (i % 3 === 0) { p.set(x - 1, y + 3, C[i % 4]); p.set(x - 1, y + 2, '#f0c8a0'); } };
  for (let i = 0; i < 8; i++) man(9 + i * 6, 16 - (i % 2), i);
  p.rect(7, 25, 52, 5, '#fffaf0'); p.hline(7, 58, 30, '#c8b890'); // 食卓
  for (let i = 0; i < 9; i++) p.ellipse(10.5 + i * 5.6, 27, 1.6, 1, i % 3 === 1 ? '#d8803a' : '#8ab8e0');
  p.ellipse(33, 25, 4, 2.4, '#8a5a3a'); p.set(32, 21, '#ffffff'); p.set(34, 20, '#ffffff'); // 大なべと 湯気
  for (let i = 0; i < 7; i++) { p.rect(12 + i * 7, 31, 4, 3, H[(i * 5 + 1) % 4]); p.rect(12 + i * 7, 34, 4, 3, C[(i + 2) % 4]); } // 手前の 人の 背中
  return { p, oc: '#2c1e12' };
}
// ねむった まま 歩く ネズミ（頭に 食べ物。場面 4 の 行列。右向きが もと）
function paintMouse(item, dir, f) {
  const p = new Painter(24, 28), k = f % 2, y = 15 - k, small = item === 'cheese';
  const D = '#6e6470', B = '#a49aa8', L = '#d8d0dc', P = '#f0a8b0', left = dir === 'left', front = dir === 'down' || dir === 'up';
  const X = (x) => (left ? 23 - x : x), dot = (x, yy, c) => p.set(X(x), yy, c), oval = (x, yy, w, h, c) => p.ellipse(left ? 23 - x : x, yy, w, h, c);
  if (!front) for (let i = 0; i < 6; i++) dot(4 - i * 0.6, 21 + Math.sin(i + k) * 1.2, P); // しっぽ
  oval(front ? 12 : 10.5, y + 6, small ? 5 : 6, small ? 4 : 5, D); oval(front ? 12 : 10.5, y + 5.6, small ? 4.4 : 5.2, small ? 3.4 : 4.2, B); oval(front ? 12 : 11, y + 7, 3, 2.6, L);
  // 頭
  const hx = front ? 12 : 14.5;
  oval(hx - 4, y - 3.4, 2.7, 2.7, D); oval(hx + 3.4, y - 3.4, 2.7, 2.7, D); oval(hx - 4, y - 3.4, 1.6, 1.6, P); oval(hx + 3.4, y - 3.4, 1.6, 1.6, P);
  oval(hx, y + 0.6, 5.4, 4.4, D); oval(hx, y + 0.3, 4.8, 3.9, B);
  if (dir !== 'up') { // とじた 目・はな
    const e = front ? [[hx - 3, 2], [hx + 2, 2]] : [[hx + 0.5, 2]];
    for (const [ex] of e) { dot(ex, y, '#2a2030'); dot(ex + 1, y + 1, '#2a2030'); dot(ex + 2, y, '#2a2030'); }
    if (front) { dot(hx, y + 2, P); dot(hx - 1, y + 2, P); } else { oval(hx + 4.6, y + 1.6, 1.4, 1.2, L); dot(hx + 6, y + 1, P); }
  }
  // 足
  p.rect(X(8 + k * 2) - (left ? 2 : 0), 24, 3, 2, P); p.rect(X(13 - k * 2) - (left ? 2 : 0), 24, 3, 2, P);
  // 頭の 上の 食べ物（両手で ささえる）
  const ix = left ? 23 - hx : hx, iy = y - 7;
  oval(hx - 3, y - 4.6, 1, 1.6, L); oval(hx + 3, y - 4.6, 1, 1.6, L);
  if (item === 'apple') { p.ellipse(ix, iy, 3.8, 3.4, '#a82a2a'); p.ellipse(ix - 0.4, iy - 0.4, 3, 2.7, '#e04a3e'); p.set(ix - 2, iy - 2, '#ffb0a0'); p.vline(Math.round(ix), Math.round(iy) - 5, Math.round(iy) - 3, '#5a3a1e'); p.set(ix + 1, iy - 5, '#5aa84a'); }
  if (item === 'carrot') { for (let i = 0; i < 9; i++) p.rect(ix - 5 + i, iy - (i > 5 ? 1 : 0) - 1, 1, i > 5 ? 4 : i > 2 ? 3 : 2, i % 3 ? '#f08a3a' : '#d86e22'); for (const [a, b] of [[4, -3], [5, -2], [6, -3], [5, 0]]) p.set(ix + a, iy + b, '#4aa04a'); }
  if (item === 'bread') { p.ellipse(ix, iy, 6.2, 2.6, '#8a5426'); p.ellipse(ix, iy - 0.4, 5.6, 2, '#d8984a'); for (const a of [-3, 0, 3]) { p.set(ix + a, iy - 2, '#f6d090'); p.set(ix + a + 1, iy - 1, '#f6d090'); } }
  if (item === 'fish') { p.ellipse(ix, iy, 5, 2.4, '#3a6a98'); p.ellipse(ix, iy + 0.4, 4.4, 1.5, '#a8d0e8'); const t = left ? 1 : -1; p.rect(ix + t * 6 - 1, iy - 2, 2, 4, '#3a6a98'); p.set(ix - t * 3, iy - 1, '#10202e'); }
  if (item === 'cheese') { for (let i = 0; i < 7; i++) p.rect(ix - 6, iy - 5 + i, 3 + i * 1.7, 1, i % 6 ? '#f6c84a' : '#ffe48a'); p.rect(ix - 6, iy + 2, 14, 1, '#c8922a'); p.ellipse(ix - 2, iy - 0.5, 1.1, 1, '#d8a030'); p.ellipse(ix + 2, iy + 0.6, 1, 0.8, '#d8a030'); }
  return { p, oc: '#2a2028' };
}
// ころがる かぼちゃ・いも（4コマ。まわって 見える ように、すじ・へた・芽の いちが かわる）
function paintRoll(kind, f) {
  const big = kind === 'pumpkin', p = new Painter(big ? 22 : 14, big ? 21 : 12), a = (f % 4) * Math.PI / 2, cx = big ? 11 : 7, cy = big ? 11 : 6;
  if (big) {
    p.ellipse(cx, cy, 8.4, 7.4, '#a8501a'); p.ellipse(cx - 0.4, cy - 0.6, 7.6, 6.6, '#e88a30');
    for (const d of [-0.9, -0.3, 0.3, 0.9]) for (let i = -6; i <= 6; i++) { const u = i / 6, w = Math.sin(d) * 7 * Math.sqrt(1 - u * u * 0.8), v = u * 6; p.set(cx + w * Math.cos(a) - v * Math.sin(a), cy + w * Math.sin(a) * 0.9 + v * Math.cos(a) * 0.95, '#c46a20'); }
    p.set(cx - 4, cy - 4, '#ffc880'); p.set(cx - 3, cy - 5, '#ffc880'); p.set(cx - 5, cy - 3, '#ffc880');
    const sx = cx + Math.sin(a) * 7.4, sy = cy - Math.cos(a) * 7; p.rect(sx - 1, sy - 1.6, 3, 3, '#4a7a32'); p.set(sx, sy - 2, '#7ab050');
    return { p, oc: '#3a1c0c' };
  }
  p.ellipse(cx, cy, f % 2 ? 4 : 5.2, f % 2 ? 4.8 : 3.8, '#8a6236'); p.ellipse(cx - 0.4, cy - 0.5, f % 2 ? 3.3 : 4.5, f % 2 ? 4 : 3, '#c89a5a');
  for (const [d, r] of [[0.4, 2.4], [2.6, 2], [4.4, 2.6]]) p.set(cx + Math.cos(a + d) * r, cy + Math.sin(a + d) * r * 0.8, '#7a5228');
  p.set(cx - 2, cy - 2, '#ecca90');
  return { p, oc: '#3a2412' };
}
const MZ = 'c14ax_mz_';
export function paintC14axSpecial(kind, dir, f) {
  if (kind.startsWith(MZ)) return paintMouse(kind.slice(MZ.length), dir, f);
  switch (kind) {
    case 'c14ax_pumpkin_roll': return paintRoll('pumpkin', f);
    case 'c14ax_potato_roll': return paintRoll('potato', f);
    case 'c14ax_screen': return paintScreen(true);
    case 'c14ax_screen0': return paintScreen(false);
    case 'c14ax_mist': return paintMist(f);
    case 'c14ax_apron': return paintApron();
    default: return null;
  }
}
export const C14AX_SPECIALS = ['c14ax_apron', 'c14ax_mist', 'c14ax_screen', 'c14ax_screen0', 'c14ax_pumpkin_roll', 'c14ax_potato_roll', ...['apple', 'carrot', 'bread', 'fish', 'cheese'].map((k) => MZ + k)];
