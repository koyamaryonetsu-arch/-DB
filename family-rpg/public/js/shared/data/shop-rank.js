// 第120回 Z班: 店の ランク（物語の ころの 物さし。docs/plan-part3.md の 8-5・docs/plan-part4.md の 6-0）
//
//   ・装備の ランク（data/items.js の EQUIP_RANKS・ITEMS[id].rank）は 10 まで。それより 先の 店の ランク（11〜）は
//     「ランク10・★1 の 品に 強さの かけ算 k」で 作って いる（例: 第3部 第3章 ＝ 店の ランク16 ＝ k 2.32〜2.46）
//   ・店の ランク 17 ＝ 第4部 第1章（新しく 1段）。品ぞろえ そのものは B班（items-c12a.js。ランク10・★1・下の SHOP_RANK_K[17]）。18 ＝ 第4部 第3章（items-c14a.js）
//   ・装備の ランクが いる 所（ガチャの 写し・鍛冶屋・強さの めやす）は equipRankOfShop で 10 に まるめる
//
// B班（ランク17 の 店の 品）の 書き方:
//   ・品は rank: 10・rarity 0（★1）・強さは CLOTH[10] × 種類 × SHOP_RANK_K[17] の lo〜hi（items-c11b.js の 店の 品と 同じ 形）
//   ・物語の 店に 出す 時は shop.more に { show: { all: [C12A_SHOP_OPEN] }, items: [...] }（maps/c12a-flags.js）
//   ・前の 章の「店の いちばん よい 品」に まざらない ように、items.js の PART3_LATE_ITEMS に 入れる（第4部の 品も この 1つの 入れ物）
//   ・鍛冶屋の レシピを 作る 時は open: C12A_SHOP_OPEN（ランクで 開く 表 RECIPE_OPEN は 10 まで）
import { RANK_MAX } from './items.js';
import { RECIPE_OPEN } from './forge.js';
import { C12A_SHOP_OPEN, C12A_SHOP_RANK } from '../maps/c12a-flags.js';
import { C14A_SHOP_OPEN, C14A_SHOP_RANK } from '../maps/c14a-flags.js';
import { C15A_SHOP_OPEN, C15A_SHOP_RANK, PART5_C15A_OPEN } from '../maps/c15a-flags.js';
import { C15D_SHOP_OPEN, PART5_C15D_OPEN } from '../maps/c15d-flags.js';
import { C16A_SHOP_OPEN, PART5_C16A_OPEN } from '../maps/c16a-flags.js';
import { C16D_SHOP_OPEN, PART5_C16D_OPEN } from '../maps/c16d-flags.js';
import { C17A_SHOP_OPEN, PART5_C17A_OPEN } from '../maps/c17a-flags.js';
import { C17C_SHOP_OPEN, PART5_C17C_OPEN } from '../maps/c17c-flags.js';
import { C18A_SHOP_OPEN, C18A_SHOP_RANK, PART6_C18A_OPEN } from '../maps/c18a-flags.js'; // 26 … 第6部 第1章 第1幕
import { C18B_SHOP_OPEN, C18B_SHOP_RANK, PART6_C18B_OPEN } from '../maps/c18b-flags.js'; // 27 … 第2幕（札の 家の 行商）
import { C18C_SHOP_OPEN, C18C_SHOP_RANK, PART6_C18C_OPEN } from '../maps/c18c-flags.js'; // 28 … 第3幕（町の 市）
import { C18D_SHOP_OPEN, C18D_SHOP_RANK, PART6_C18D_OPEN } from '../maps/c18d-flags.js'; // 29 … 第4幕（幹 2階の ツギ）
import { C19A_SHOP_OPEN, C19A_SHOP_RANK, PART6_C19A_OPEN } from '../maps/c19a-flags.js'; // 30 … 第2章 第1幕（種の 島の オクミ）
import { PART6_C19B_OPEN } from '../maps/c19b-flags.js';

// いちばん 上の 店の ランク
//   第5部 第1章（20）は、幕が 開いて いる 時だけ（第150回。19 は 第4部の おわりの ために 空けて ある）
//   第1章 第4幕（21）も おなじ（第154回）
export const C15D_SHOP_RANK = 21;
export const C16A_SHOP_RANK = 22;
export const C16D_SHOP_RANK = 23; // 第2章 第4幕（第158回）
export const C17A_SHOP_RANK = 24; // 第3章 第1幕（第159回）
export const C17C_SHOP_RANK = 25; // 第3章 第3幕
export const C19B_SHOP_RANK = 31, C19B_SHOP_FLAG = 'c19b_m_o1'; // 第6部 第2章 第2幕（音の 島の 舟着きの オクミ）
export const SHOP_RANK_TOP = PART6_C19B_OPEN ? C19B_SHOP_RANK : PART6_C19A_OPEN ? C19A_SHOP_RANK : PART6_C18D_OPEN ? C18D_SHOP_RANK : PART6_C18C_OPEN ? C18C_SHOP_RANK : PART6_C18B_OPEN ? C18B_SHOP_RANK : PART6_C18A_OPEN ? C18A_SHOP_RANK : PART5_C17C_OPEN ? C17C_SHOP_RANK : PART5_C17A_OPEN ? C17A_SHOP_RANK : PART5_C16D_OPEN ? C16D_SHOP_RANK : PART5_C16A_OPEN ? C16A_SHOP_RANK : PART5_C15D_OPEN ? C15D_SHOP_RANK : PART5_C15A_OPEN ? C15A_SHOP_RANK : C14A_SHOP_RANK;

// 店の ランク 11〜 が 始まる 物語の しるし（第3部から。11〜13 は 第2部の ころ … 店の 品は ランク10 の まま なので ここでは 見ない）
//   14 第3部 第1章・15 第2章・16 第3章・17 第4部 第1章・18 第4部 第3章
export const STORY_SHOP_RANK_OPEN = { 14: 'c9_festival', 15: 'c10_start', 16: 'c11a_start', [C12A_SHOP_RANK]: C12A_SHOP_OPEN, [C14A_SHOP_RANK]: C14A_SHOP_OPEN, ...(PART5_C15A_OPEN ? { [C15A_SHOP_RANK]: C15A_SHOP_OPEN } : {}), ...(PART5_C15D_OPEN ? { [C15D_SHOP_RANK]: C15D_SHOP_OPEN } : {}), ...(PART5_C16A_OPEN ? { [C16A_SHOP_RANK]: C16A_SHOP_OPEN } : {}), ...(PART5_C16D_OPEN ? { [C16D_SHOP_RANK]: C16D_SHOP_OPEN } : {}), ...(PART5_C17A_OPEN ? { [C17A_SHOP_RANK]: C17A_SHOP_OPEN } : {}), ...(PART5_C17C_OPEN ? { [C17C_SHOP_RANK]: C17C_SHOP_OPEN } : {}), ...(PART6_C18A_OPEN ? { [C18A_SHOP_RANK]: C18A_SHOP_OPEN } : {}), ...(PART6_C18B_OPEN ? { [C18B_SHOP_RANK]: C18B_SHOP_OPEN } : {}), ...(PART6_C18C_OPEN ? { [C18C_SHOP_RANK]: C18C_SHOP_OPEN } : {}), ...(PART6_C18D_OPEN ? { [C18D_SHOP_RANK]: C18D_SHOP_OPEN } : {}), ...(PART6_C19A_OPEN ? { [C19A_SHOP_RANK]: C19A_SHOP_OPEN } : {}), ...(PART6_C19B_OPEN ? { [C19B_SHOP_RANK]: C19B_SHOP_FLAG } : {}) };

// 店の 品の 強さの かけ算 k の めやす（lo … よろい・mid … ローブ・道着・たて・hi … かぶと。前の 幕の 店から 1幕で ＋0.04）
//   16 … 第3部 第3章（とまり木の島 2.32〜2.34・月の都 2.36〜2.38・クリアの あとの 月の都 2.44〜2.46）
//   17 … 第4部 第1章（前の 段の さいご 2.46 の つぎ）
export const SHOP_RANK_K = {
  16: { lo: 2.32, mid: 2.33, hi: 2.34 },
  [C12A_SHOP_RANK]: { lo: 2.48, mid: 2.49, hi: 2.5 },
  // 18 … 第4部 第3章（朝霧の品。items-c14a.js の C14A_SHOP_K と 同じ）
  [C14A_SHOP_RANK]: { lo: 2.52, mid: 2.53, hi: 2.54 },
  // 20 … 第5部 第1章（海岸と 恐竜の 品。items-c15a.js の C15A_SHOP_K と 同じ）
  [C15A_SHOP_RANK]: { lo: 2.6, mid: 2.61, hi: 2.62 },
  // 21 … 第5部 第1章 第4幕（骨と 化石の 品。items-c15d.js の C15D_SHOP_K と 同じ）
  [C15D_SHOP_RANK]: { lo: 2.64, mid: 2.65, hi: 2.66 },
  // 22 … 第5部 第2章 第1幕（夏と 冬の 対の 品。items-c16a.js の C16A_SHOP_K と 同じ）
  [C16A_SHOP_RANK]: { lo: 2.68, mid: 2.69, hi: 2.7 },
  // 23 … 第5部 第2章 第4幕（光る 森の 品。items-c16d.js の C16D_SHOP_K と 同じ）
  [C16D_SHOP_RANK]: { lo: 2.72, mid: 2.73, hi: 2.74 },
  // 24 … 第5部 第3章 第1幕（鉄の葉の 品。items-c17a.js の C17A_SHOP_K と 同じ）
  [C17A_SHOP_RANK]: { lo: 2.76, mid: 2.77, hi: 2.78 },
  // 25 … 第5部 第3章 第3幕（色が もどった 葉の 品。items-c17c.js の C17C_SHOP_K と 同じ）
  [C17C_SHOP_RANK]: { lo: 2.8, mid: 2.81, hi: 2.82 },
  // 26 … 第6部 第1章 第1幕（帆布と 船の 鉄の 品。items-c18a.js の C18A_SHOP_K と 同じ）
  [C18A_SHOP_RANK]: { lo: 2.84, mid: 2.85, hi: 2.86 },
  // 27 … 第6部 第1章 第2幕（品は 戦いと 品の 係が 作る。空き枠）
  [C18B_SHOP_RANK]: { lo: 2.88, mid: 2.89, hi: 2.9 },
  [C18C_SHOP_RANK]: { lo: 2.9, mid: 2.91, hi: 2.92 },
  [C18D_SHOP_RANK]: { lo: 2.92, mid: 2.93, hi: 2.94 },
  [C19A_SHOP_RANK]: { lo: 2.94, mid: 2.95, hi: 2.96 },
  [C19B_SHOP_RANK]: { lo: 2.96, mid: 2.97, hi: 2.98 }, // items-c19b.js の C19B_SHOP_K と 同じ
};

// 店の ランク → 装備の ランク（1〜10。11 より 上は 10）
export function equipRankOfShop(r) {
  const n = Math.floor(Number(r) || 0);
  return Math.max(1, Math.min(RANK_MAX, n));
}

// その 人の 今の 店の ランク（2〜18。鍛冶屋の レシピの しるし RECIPE_OPEN〈〜10〉と 上の 物語の しるし）
export function storyShopRank(c) {
  const has = (f) => !!c?.flags?.[f];
  let best = 2;
  for (const [r, f] of Object.entries(RECIPE_OPEN)) if ((!f || has(f)) && Number(r) > best) best = Number(r);
  for (const [r, f] of Object.entries(STORY_SHOP_RANK_OPEN)) if (f && has(f) && Number(r) > best) best = Number(r);
  return Math.min(SHOP_RANK_TOP, best);
}
