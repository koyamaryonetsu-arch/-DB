// 第5部 第1章 第2幕（第151回 物語の 係）の 人の 絵: 見えない 人（首長に 話しかける 所）・葉っぱの ぼうしの 子（はじめて 会う 人。絵の 係の 絵が できたら かえる）
import { Painter } from './pixel.js';

function doko(dir, f) {
  const p = new Painter(16, 22), k = f % 2;
  p.rect(5, 18 - k, 2, 3, '#a8683c'); p.rect(9, 18 - (1 - k), 2, 3, '#a8683c');
  p.rect(4, 12, 8, 7, '#e08a3c'); p.hline(4, 11, 15, '#f4c860'); p.rect(2, 12 + k, 2, 4, '#a8683c'); p.rect(12, 13 - k, 2, 4, '#a8683c');
  p.ellipse(8, 9, 4.6, 4, '#b8784a');
  if (dir !== 'up') { p.rect(5, 8, 2, 2, '#fff'); p.rect(9, 8, 2, 2, '#fff'); p.set(6, 9, '#20180c'); p.set(9, 9, '#20180c'); p.hline(7, 9, 11, '#7a3c28'); }
  p.ellipse(8, 4, 7.6, 3.4, '#3e8a3c'); p.ellipse(7, 3.4, 6, 2.4, '#66b84e'); p.hline(2, 13, 4, '#a8dc80'); p.vline(8, 1, 6, '#2c6a30');
  return { p, oc: '#20180c' };
}
export function paintC15bxSpecial(kind, dir, f) {
  if (kind === 'c15bx_none') return { p: new Painter(4, 4), oc: null };
  if (kind === 'c15bx_ring' || kind === 'c15bx_goal') { // 地面の 輪（水が 飛んで くる 所・かけっこの 目じるし）
    const p = new Painter(62, 44), [a, b, c] = kind === 'c15bx_ring' ? ['#2f86d8', '#7ad0ff', '#e4f8ff'] : ['#d8862a', '#ffd24a', '#fff6cc'], w = f % 2;
    for (let i = 0; i < 260; i++) { const t = i / 260 * Math.PI * 2, x = Math.cos(t), y = Math.sin(t); p.set(31 + x * 30, 22 + y * 21, a); p.set(31 + x * 29, 22 + y * 20, b); p.set(31 + x * 28, 22 + y * 19.2, (i + w * 6) % 20 < 11 ? c : b); p.set(31 + x * 27, 22 + y * 18.4, a); if ((i + w * 4) % 8 < 2) p.set(31 + x * 25, 22 + y * 17, b); }
    return { p, oc: null };
  }
  if (kind === 'c15bx_puddle') { // 雨水の たまった 足跡
    const p = new Painter(96, 46), w = f % 2;
    p.ellipse(48, 24, 47, 21, '#8a6a40'); p.ellipse(48, 23, 45, 19.6, '#b8a468'); p.ellipse(48, 23.4, 43, 18, '#2f8ab4'); p.ellipse(48, 24, 40, 15.6, '#46aed0'); p.ellipse(42 + w, 26, 28, 9, '#6accE0'.toLowerCase());
    for (const [x, y, n] of [[20, 18, 9], [60, 14, 12], [70, 28, 10], [34, 33, 14], [48, 21, 8]]) p.hline(x + w * 2, x + n + w * 2, y, '#dff8fa');
    return { p, oc: null };
  }
  if (kind === 'c15bx_doko') return doko(dir, f);
  return null;
}
export const C15BX_HIDDEN = ['c15bx_none']; // わざと 見えない 役者（下の 一覧とは 別。c9a-npc-art.js の HIDDEN_SPECIALS）
export const C15BX_SPECIALS = ['c15bx_doko', 'c15bx_ring', 'c15bx_goal', 'c15bx_puddle'];
