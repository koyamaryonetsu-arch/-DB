// 第4部 第3章 第1幕「霧の向こう」の とくべつな え の A班の 分（render/c9a-npc-art.js が まぜる。第140回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 16）。谷の子・笛ふきは C班（c14a-npc-art.js）
// いすの 上の エプロン c14ax_apron・台の 上の 霧 c14ax_mist・幻灯会の 白い 布 c14ax_screen／_screen0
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
export function paintC14axSpecial(kind, dir, f) {
  switch (kind) {
    case 'c14ax_screen': return paintScreen(true);
    case 'c14ax_screen0': return paintScreen(false);
    case 'c14ax_mist': return paintMist(f);
    case 'c14ax_apron': return paintApron();
    default: return null;
  }
}
export const C14AX_SPECIALS = ['c14ax_apron', 'c14ax_mist', 'c14ax_screen', 'c14ax_screen0'];
