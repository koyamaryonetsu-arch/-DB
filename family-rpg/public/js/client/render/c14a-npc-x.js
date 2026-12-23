// 第4部 第3章 第1幕「霧の向こう」の とくべつな え の A班の 分（render/c9a-npc-art.js が まぜる。第140回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 16）。谷の子・笛ふきは C班（c14a-npc-art.js）
// 大ネズミ c14ax_bigrat（かり。C班の 魔物の 絵 c14a_bigrat が 入ったら maps/c14a-names.js の C14A_ART.rat を 'mon:c14a_bigrat' に）・いすの 上の エプロン c14ax_apron・台の 上の 霧 c14ax_mist
import { Painter } from './pixel.js';

// 大ネズミ（34×30）
function paintRat(dir, f) {
  const p = new Painter(34, 30);
  const k = f % 2;
  const D = '#6a5a56', B = '#94827a', L = '#c8b6a8', P = '#f0a8a0';
  p.ellipse(17, 28, 12, 1.6, '#0c0a08');
  for (let i = 0; i < 9; i++) p.set(27 + Math.round(i * 0.7), 24 - Math.round(Math.sin(i / 2 + k) * 2), P); // しっぽ
  p.ellipse(17, 20 - k, 11, 8.5, D); p.ellipse(17, 19 - k, 10, 7.6, B); p.ellipse(17, 21 - k, 6.4, 5.6, L);
  p.ellipse(8, 5 - k, 4.6, 4.6, D); p.ellipse(26, 5 - k, 4.6, 4.6, D); p.ellipse(8, 5 - k, 3, 3, P); p.ellipse(26, 5 - k, 3, 3, P);
  p.ellipse(17, 9 - k, 8, 6.6, B); p.ellipse(17, 12 - k, 4.4, 3.2, L);
  p.rect(10, 3 - k, 14, 3, '#3a5aa8'); p.hline(10, 23, 5 - k, '#f4f0e4'); p.set(24, 4 - k, '#3a5aa8'); p.set(25, 5 - k, '#3a5aa8'); // ねじりはちまき
  if (dir !== 'up') {
    p.set(13, 8 - k, '#1a1414'); p.set(14, 8 - k, '#1a1414'); p.set(20, 8 - k, '#1a1414'); p.set(21, 8 - k, '#1a1414'); p.hline(12, 14, 7 - k, D); p.hline(20, 22, 7 - k, D);
    p.set(17, 11 - k, P); p.set(16, 11 - k, P); p.rect(16, 14 - k, 2, 2, '#ffffff'); p.hline(8, 12, 12 - k, L); p.hline(22, 26, 12 - k, L);
  }
  p.rect(9, 26, 5, 2, P); p.rect(20, 26, 5, 2, P); p.ellipse(8, 19 + k, 2, 3, B); p.ellipse(26, 19 - k, 2, 3, B);
  return { p, oc: '#241c18' };
}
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
export function paintC14axSpecial(kind, dir, f) {
  switch (kind) {
    case 'c14ax_bigrat': return paintRat(dir, f);
    case 'c14ax_mist': return paintMist(f);
    case 'c14ax_apron': return paintApron();
    default: return null;
  }
}
export const C14AX_SPECIALS = ['c14ax_bigrat', 'c14ax_apron', 'c14ax_mist'];
