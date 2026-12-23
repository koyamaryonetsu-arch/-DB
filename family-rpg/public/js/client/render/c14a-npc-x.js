// 第4部 第3章 第1幕「霧の向こう」の とくべつな え の A班の 分（render/c9a-npc-art.js が まぜる。第140回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 16）。谷の子・笛ふきは C班（c14a-npc-art.js）
// いすの 上の エプロン c14ax_apron・台の 上の 霧 c14ax_mist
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
export function paintC14axSpecial(kind, dir, f) {
  switch (kind) {
    case 'c14ax_mist': return paintMist(f);
    case 'c14ax_apron': return paintApron();
    default: return null;
  }
}
export const C14AX_SPECIALS = ['c14ax_apron', 'c14ax_mist'];
