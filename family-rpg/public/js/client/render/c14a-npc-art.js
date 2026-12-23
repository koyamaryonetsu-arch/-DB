// 第4部 第3章 第1幕「霧の向こう」の とくべつな え（render/c9a-npc-art.js が まぜる。第140回 A班。かりの 絵 … C班の 絵が できたら さしかえる）
// ※ ネタバレ注意（docs/plan-part4.md の 16）
// 谷の子 オワン c14a_owan（おかっぱ・大きな エプロン・お皿を みがく 布）・大ネズミ c14a_bigrat・笛ふき c14a_piper_npc・
// おみやげ 4つ c14a_gift_*（霧の 前の 台の 上）・たたんだ エプロン c14a_apron（いすの 上）
import { Painter } from './pixel.js';

export const C14A_NPC_LOOKS = {};

// 谷の子（16×19。足もとの 影は かかない）
function paintOwan(dir, f) {
  const p = new Painter(16, 19);
  const k = f % 2;
  const H = '#3a2a24', HL = '#5e463a', SK = '#ffe2c4', SD = '#eab890', A = '#f6efe0', AD = '#d4c6a8', C = '#8a6a9a';
  // 体（大きすぎる エプロン）
  p.rect(5, 10, 6, 6, C); p.rect(4, 11, 8, 6, A); p.hline(4, 11, 16, AD); p.vline(11, 11, 16, AD); p.hline(3, 12, 17, A); p.hline(3, 12, 18, AD);
  if (dir === 'up') { p.hline(5, 10, 11, AD); p.rect(7, 11, 2, 2, C); }
  // うで（布）
  p.vline(3, 11, 13 + k, SK); p.vline(12, 11, 14 - k, SK);
  if (dir !== 'up') { p.rect(12, 13 - k, 3, 3, '#bfe0f4'); p.set(14, 15 - k, '#8ab8d8'); }
  // 頭（おかっぱ）
  p.ellipse(8, 6, 5, 5, H); p.rect(3, 6, 11, 4, H); p.hline(5, 10, 2, HL);
  if (dir !== 'up') {
    p.ellipse(8, 7, 3.4, 3, SK); p.rect(5, 4, 7, 2, H); p.hline(6, 9, 4, HL);
    if (dir === 'down') { p.set(6, 7, '#2a2430'); p.set(10, 7, '#2a2430'); p.set(6, 6, '#2a2430'); p.set(10, 6, '#2a2430'); p.set(8, 9, '#d87a6a'); p.set(5, 8, '#f8b8a0'); p.set(11, 8, '#f8b8a0'); }
    else { const x = dir === 'left' ? 6 : 10; p.set(x, 6, '#2a2430'); p.set(x, 7, '#2a2430'); p.set(dir === 'left' ? 5 : 11, 8, '#f8b8a0'); }
    p.set(8, 10, SD);
  }
  return { p, oc: '#2a1e1a' };
}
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
// 笛ふき（26×38。羽の ぼうし・二色の 服・長い 笛）
function paintPiper(dir, f) {
  const p = new Painter(26, 38);
  const k = f % 2;
  const A = '#b8433a', B = '#e0b23a', S = '#f0cfa8';
  p.ellipse(13, 36, 8, 1.4, '#0a0810');
  p.rect(9, 28, 3, 7, A); p.rect(14, 28, 3, 7, B); p.hline(7, 11, 35, '#3a2a1a'); p.hline(14, 18, 35, '#3a2a1a');
  for (let y = 15; y < 29; y++) { const w = 4 + Math.floor((y - 15) / 4); p.hline(13 - w, 12, y, A); p.hline(13, 13 + w, y, B); }
  for (const x of [6, 9, 12, 15, 18]) p.set(x, 29, x % 2 ? A : B);
  p.hline(8, 17, 22, '#4a2e1a');
  p.ellipse(13, 10, 4.6, 4.8, S);
  p.ellipse(13, 5.5, 7, 2, '#3a5a3a'); p.rect(9, 1, 8, 5, '#4a7a4a'); p.hline(9, 16, 5, B);
  for (let i = 0; i < 6; i++) p.set(17 + i, 4 - Math.round(i * 0.7) + k, '#f4f0e4'); // 羽
  if (dir !== 'up') {
    p.set(11, 9, '#2a2028'); p.set(15, 9, '#2a2028'); p.hline(10, 11, 8, '#6a4a2a'); p.hline(15, 16, 8, '#6a4a2a'); p.set(13, 11, '#d8a888');
    for (let i = 0; i < 12; i++) { p.set(13 + i, 13 + Math.round(i * 0.35) + k, '#d8c088'); p.set(13 + i, 14 + Math.round(i * 0.35) + k, '#a88a50'); }
    p.ellipse(18, 16 + k, 1.6, 1.4, S); p.ellipse(22, 17 + k, 1.6, 1.4, S);
  }
  p.set(8, 12, '#6a4a2a'); p.set(18, 11, '#6a4a2a'); p.vline(8, 10, 14, '#6a4a2a');
  return { p, oc: '#1e1418' };
}
// おみやげ（12×12）
function paintGift(kind, f) {
  const p = new Painter(12, 12);
  const k = f % 2;
  if (kind === 'water') { p.rect(3, 4, 6, 7, '#bfe4f8'); p.rect(4, 6, 4, 4, '#4aa0e8'); p.rect(4, 2, 4, 2, '#8a6038'); p.set(4, 5 + k, '#ffffff'); }
  else if (kind === 'bread') { p.ellipse(6, 8, 5, 3, '#b87432'); p.ellipse(6, 7, 4.4, 2.4, '#e0a050'); p.hline(4, 5, 6, '#f8d498'); p.hline(7, 8, 6, '#f8d498'); p.set(4, 2 + k, '#f4f4f4'); p.set(7, 1 + k, '#f4f4f4'); }
  else if (kind === 'lamp') { p.rect(3, 9, 6, 2, '#4a3a2a'); p.rect(4, 3, 4, 6, k ? '#fff0a0' : '#ffdc78'); p.hline(3, 8, 2, '#4a3a2a'); p.set(5, 5, '#ffffff'); }
  else { p.vline(6, 6, 11, '#8a6038'); const arms = k ? [[1, -1], [1, 1], [-1, 1], [-1, -1]] : [[0, -1], [1, 0], [0, 1], [-1, 0]]; ['#e85a5a', '#5a9ae0', '#f0c84a', '#6ab88a'].forEach((c, i) => { for (let n = 1; n <= 3; n++) p.set(6 + arms[i][0] * n, 5 + arms[i][1] * n, c); }); p.set(6, 5, '#ffffff'); }
  return { p, oc: '#2a2018' };
}
function paintApron() {
  const p = new Painter(14, 12);
  p.rect(2, 6, 10, 5, '#a07048'); p.vline(2, 6, 11, '#6a4526'); p.vline(11, 6, 11, '#6a4526'); // いすの 座面
  p.rect(3, 3, 8, 4, '#f6efe0'); p.hline(3, 10, 6, '#d4c6a8'); p.hline(3, 10, 4, '#e6dcc4'); p.rect(6, 3, 2, 2, '#e8b860');
  return { p, oc: '#3a2a1e' };
}
export function paintC14aSpecial(kind, dir, f) {
  switch (kind) {
    case 'c14a_owan': return paintOwan(dir, f);
    case 'c14a_bigrat': return paintRat(dir, f);
    case 'c14a_piper_npc': return paintPiper(dir, f);
    case 'c14a_apron': return paintApron();
    case 'c14a_gift_water': case 'c14a_gift_bread': case 'c14a_gift_lamp': case 'c14a_gift_wind': return paintGift(kind.slice(10), f);
    default: return null;
  }
}
export const C14A_SPECIALS = ['c14a_owan', 'c14a_bigrat', 'c14a_piper_npc', 'c14a_apron', 'c14a_gift_water', 'c14a_gift_bread', 'c14a_gift_lamp', 'c14a_gift_wind'];
