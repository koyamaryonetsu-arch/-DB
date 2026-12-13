// 第4部 第2章 第3幕「風の国」の とくべつな え（render/c9a-npc-art.js が まぜる。第126回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 13）
// 人: ゼフィル王（空色の ローブ・王かん・白い ひげ）… C13C_NPC_LOOKS（今の 人の 絵の しくみ）
// とくべつな え: 空とぶ 猿の 兵たち（2階の とびらの 前。つばさの ある 猿 3びき）・西の 魔女（塔の 上・クリアの あとの 王の 間。とんがり ぼうしと ほうき）
import { Painter } from './pixel.js?v=78fe3160515b';

export const C13C_NPC_LOOKS = {
  c13c_king: { hair: '#e8e8f0', hairStyle: 'short', skin: 0, outfit: 'robe', robeMain: '#4a8ac8', robeTrim: '#f4f0e0', beard: true, hat: 'crown' },
};

// 猿 1ぴき（x, y … 頭の まん中。k … はばたき）
function monkey(p, x, y, k, cap) {
  const F = { d: '#2a4a8a', b: '#4a6ac0', face: '#e8c8a0' }; // 青い 毛（B班の 戦いの え と 同じ）
  // つばさ（白っぽい 羽）
  const wy = k ? -2 : 1;
  p.ellipse(x - 6, y + 4 + wy, 4, 2.2, '#e8e8f0'); p.ellipse(x + 6, y + 4 + wy, 4, 2.2, '#e8e8f0');
  p.hline(x - 9, x - 4, y + 4 + wy, '#b8b8c8'); p.hline(x + 4, x + 9, y + 4 + wy, '#b8b8c8');
  // 体（小さな 兵の 上着）
  p.ellipse(x, y + 7, 3.5, 4, F.b); p.rect(x - 2, y + 5, 4, 4, '#c83a3a'); p.hline(x - 2, x + 1, y + 7, '#f2c14e'); // 赤い チョッキ
  p.rect(x - 3, y + 10, 2, 3, F.d); p.rect(x + 1, y + 10, 2, 3, F.d);
  // しっぽ
  p.set(x + 4, y + 9, F.d); p.set(x + 5, y + 8, F.d); p.set(x + 6, y + 7, F.d);
  // 頭（耳・顔）
  p.ellipse(x, y, 3.5, 3.2, F.b);
  p.set(x - 4, y, F.face); p.set(x + 4, y, F.face);
  p.ellipse(x, y + 1, 2.2, 1.8, F.face);
  p.set(x - 1, y, '#1a1a1a'); p.set(x + 1, y, '#1a1a1a'); p.set(x, y + 2, '#8a4a3a');
  if (cap) { p.rect(x - 2, y - 4, 4, 2, '#c83a3a'); p.set(x, y - 5, '#f2c14e'); } // 兵の ぼうし
}
// 空とぶ 猿の 兵たち（36×44。3びき）
function paintMonkeys(f) {
  const p = new Painter(36, 44);
  const k = f % 2;
  p.ellipse(18, 42, 13, 1.6, '#08060a');
  monkey(p, 9, 22 + k, k, true);
  monkey(p, 27, 22 + (1 - k), 1 - k, true);
  monkey(p, 18, 8 + k, k, true);
  return { p, oc: '#0a0a10' };
}
// 西の 魔女（36×44。黒い 服・みどりの はだ・むらさきの リボン・とんがり ぼうし・ほうき・風の うず … B班の 戦いの え と 同じ 色）
function paintWitch(dir, f) {
  const p = new Painter(36, 44);
  const k = f % 2;
  const SK = '#8ac878';
  p.ellipse(18, 42, 12, 1.6, '#08060a');
  // ほうき（ななめ）
  for (let i = 0; i < 22; i++) p.set(5 + i, 34 - Math.round(i * 0.45), '#8a5a2a');
  p.ellipse(28, 23, 4, 2.5, '#d8b050'); p.hline(25, 31, 23, '#b8902a');
  // 風の うず（足もと）
  if (k) { p.hline(4, 9, 39, '#e8f4ff'); p.hline(26, 31, 38, '#e8f4ff'); } else { p.hline(6, 11, 38, '#e8f4ff'); p.hline(24, 29, 39, '#e8f4ff'); }
  // ローブ（すそが 風で ゆれる）
  p.rect(10, 18, 16, 21, '#1a1a24'); p.rect(12, 18, 12, 21, '#2a2a36');
  p.set(9 - k, 38, '#1a1a24'); p.set(26 + k, 38, '#1a1a24'); p.rect(8 - k, 34, 2, 4, '#1a1a24'); p.rect(26 + k, 34, 2, 4, '#1a1a24');
  p.rect(12, 26, 12, 2, '#2a1a3a'); p.ellipse(18, 27, 1.4, 1.4, '#8ac0e8'); // ベルトと 空色の 石
  // うで
  p.rect(7, 20, 4, 10, '#1a1a24'); p.rect(25, 20, 4, 10, '#1a1a24'); p.rect(7, 29, 4, 3, SK); p.rect(25, 29, 4, 3, SK);
  // 頭（とんがり ぼうし・かみ・顔）
  p.ellipse(18, 13, 5.5, 5.5, SK);
  p.rect(12, 11, 2, 9, '#2a1a3a'); p.rect(22, 11, 2, 9, '#2a1a3a'); // かみ
  p.hline(8, 28, 9, '#2a1a3a'); p.hline(9, 27, 10, '#2a1a3a'); // ぼうしの つば
  for (let i = 0; i < 9; i++) p.hline(13 + Math.floor(i / 2), 23 - Math.floor(i / 2) - (i > 6 ? 1 : 0), 8 - i, '#2a1a3a');
  p.set(23 + k, 0, '#2a1a3a'); p.hline(13, 23, 8, '#8a3ac8'); // ぼうしの おび
  if (dir === 'up') {
    p.rect(13, 11, 10, 7, '#2a1a3a');
  } else {
    p.set(16, 13, '#e8d040'); p.set(20, 13, '#e8d040'); // 黄色い 目 p.set(15, 12, '#2a1a3a'); p.set(21, 12, '#2a1a3a'); // つりあがった まゆ
    p.hline(16, 20, 16, '#a84a5a'); p.set(18, 15, '#6aa858'); // 口・とがった 鼻
  }
  return { p, oc: '#06040a' };
}

export function paintC13cSpecial(kind, dir, f) {
  switch (kind) {
    case 'c13c_monkey': return paintMonkeys(f);
    case 'c13c_witch': return paintWitch(dir, f);
    default: return null;
  }
}
export const C13C_SPECIALS = ['c13c_monkey', 'c13c_witch'];
