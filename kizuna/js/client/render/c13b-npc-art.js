// 第4部 第2章 第2幕「明かりの国」の とくべつな え（render/c9a-npc-art.js が まぜる。第125回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 12）
// 人: ルミエラ女王（明かりの 色の ドレス・ティアラ）… C13B_NPC_LOOKS（今の 人の 絵の しくみ）
// とくべつな え: 城の 門番（2階の とびらの 前。大きな 体・頭の ボルト）・夜の 伯爵（塔の 上・クリアの あとの 女王の 間。マント）
import { Painter } from './pixel.js?v=fe13f94bb44c';

export const C13B_NPC_LOOKS = {
  c13b_queen: { hair: '#f0d070', hairStyle: 'long', skin: 0, outfit: 'dress', cloth: '#f4e6a8', female: true, hat: 'tiara', hatGem: '#ffd040' },
};

// 城の 門番（36×44。大きな 体・つぎはぎの 服・頭の ボルト・こわくない 顔）
function paintGatekeeper(f) {
  const p = new Painter(36, 44);
  const k = f % 2;
  const SK = { d: '#5a7a6a', b: '#7aa08a', l: '#9ac0a8' };
  p.ellipse(18, 42, 13, 1.6, '#08060a');
  // 足（大きな くつ）
  p.rect(10, 33, 6, 7, '#3a3a4a'); p.rect(20, 33, 6, 7, '#3a3a4a'); p.rect(8, 39, 9, 3, '#1a1a22'); p.rect(19, 39, 9, 3, '#1a1a22');
  // 体（つぎはぎの 上着）
  p.rect(7, 17 - k, 22, 17, '#4a3a5a'); p.rect(9, 18 - k, 18, 15, '#5a4a6a');
  p.vline(18, 18 - k, 32 - k, '#3a2a4a');
  p.rect(10, 24 - k, 5, 4, '#6a5a3a'); p.hline(10, 14, 24 - k, '#8a7a5a'); // つぎはぎ
  // うで（太い）
  p.rect(2, 18 - k, 5, 14, '#4a3a5a'); p.rect(29, 18 - k, 5, 14, '#4a3a5a');
  p.rect(2, 31 - k, 5, 4, SK.b); p.rect(29, 31 - k, 5, 4, SK.b);
  // 頭（四角い 頭・ボルト・ぬい目）
  p.rect(10, 3 - k, 16, 14, SK.b); p.rect(11, 4 - k, 14, 12, SK.l);
  p.rect(10, 2 - k, 16, 3, '#2a2a30'); // かみ
  p.hline(12, 23, 6 - k, SK.d); for (const x of [13, 16, 19, 22]) p.set(x, 5 - k, SK.d); // ぬい目
  p.rect(6, 10 - k, 4, 3, '#9a9aa8'); p.rect(26, 10 - k, 4, 3, '#9a9aa8'); p.set(6, 10 - k, '#d8d8e0'); p.set(29, 10 - k, '#d8d8e0'); // ボルト
  if (k) { p.set(5, 8, '#ffe060'); p.set(30, 8, '#ffe060'); p.set(4, 7, '#fff8c0'); } // ばちばち
  p.ellipse(14, 10 - k, 1.6, 1.4, '#ffffff'); p.ellipse(22, 10 - k, 1.6, 1.4, '#ffffff');
  p.set(14, 10 - k, '#1a1a1a'); p.set(22, 10 - k, '#1a1a1a');
  p.hline(15, 21, 14 - k, SK.d); // とじた 口（ちょっと こまり顔）
  return { p, oc: '#0a0a10' };
}
// 夜の 伯爵（36×44。黒い マント〈うらは 赤〉・白い 顔・とがった 耳・星の ブローチ）
function paintCount(dir, f) {
  const p = new Painter(36, 44);
  const k = f % 2;
  const SK = '#e8e0f0';
  p.ellipse(18, 42, 12, 1.6, '#08060a');
  // マント（ひろがる）
  p.rect(5, 14, 26, 27, '#1a1424');
  p.rect(7 - k, 16, 4, 24, '#9a1a2a'); p.rect(25 + k, 16, 4, 24, '#9a1a2a'); // マントの うら
  for (const x of [5, 12, 18, 24, 30]) p.set(x, 40, '#08060a');
  // 体（黒い 服・白い むね）
  p.rect(12, 16, 12, 22, '#2a2238'); p.rect(15, 16, 6, 10, '#f4f0f8');
  p.ellipse(18, 18, 1.6, 1.6, '#ffe060'); // 星の ブローチ
  p.rect(13, 37, 4, 4, '#14101c'); p.rect(19, 37, 4, 4, '#14101c');
  // 高い えり
  p.rect(9, 9, 4, 8, '#9a1a2a'); p.rect(23, 9, 4, 8, '#9a1a2a');
  // 頭（白い 顔・オールバックの かみ・とがった 耳）
  p.ellipse(18, 9, 6, 6.5, SK);
  p.rect(12, 2, 12, 4, '#1a1424'); p.set(18, 6, '#1a1424'); // かみ（まん中が とがる）
  p.set(11, 8, SK); p.set(10, 7, SK); p.set(25, 8, SK); p.set(26, 7, SK); // 耳
  if (dir === 'up') {
    p.rect(12, 4, 12, 8, '#1a1424');
  } else {
    p.hline(14, 16, 8, '#4a3a5a'); p.hline(20, 22, 8, '#4a3a5a'); // ほそめた 目（まぶしい）
    p.set(15, 9, '#9a2a4a'); p.set(21, 9, '#9a2a4a');
    p.hline(16, 20, 13, '#8a4a6a'); p.set(17, 14, '#ffffff'); p.set(19, 14, '#ffffff'); // 小さな きば
  }
  return { p, oc: '#06040a' };
}

export function paintC13bSpecial(kind, dir, f) {
  switch (kind) {
    case 'c13b_franken': return paintGatekeeper(f);
    case 'c13b_dracul': return paintCount(dir, f);
    default: return null;
  }
}
export const C13B_SPECIALS = ['c13b_franken', 'c13b_dracul'];
