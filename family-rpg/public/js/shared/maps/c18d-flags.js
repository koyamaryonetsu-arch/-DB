// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第4幕（からの巣） の 名前の 約束（戦いの 係が 下じきを 書いた。地図・物語の 係は ここへ 足す）
// ※ ネタバレ注意（docs/plan-part6.md・docs/part6/plan-c18d.md・serifu-c18d.txt）。家族に 届ける 版で 開ける。ほかの 係は ここから 読む
//   ★ 開く 時は、第1〜3幕の 旗（c18a-flags.js・c18b-flags.js・c18c-flags.js）も かならず true
import { C18C } from './c18c-flags.js';

export const PART6_C18D_OPEN = false;
export function hideC18d(table, add, open = PART6_C18D_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C18D_NEED = C18C.act3; // 第3幕の 題の あと

// ───── 物語の すすみぐあい（幕の 中の 線。セーブは この 印が ふえるだけ）─────
export const C18D = {
  start: 'c18d_start', // 0・1 かご
  doors: 'c18d_doors', // 2・3 三軒の 戸
  told: 'c18d_told', // 4・5 トワの 話
  kari: 'c18d_kari', // 6 からの 巣の 森（中ボス）
  nest: 'c18d_nest', // 7 大きな 巣
  iki: 'c18d_iki', // 8・9 幹（ボス）
  act4: 'c18_act4', // 10〜13 題の あと（第4幕 クリア）
};
export const C18D_LINE = Object.values(C18D);
export const C18D_ACT_TITLE = 'からの巣';

// ───── 地図 ─────  n… からの 巣の 森・t… 幹の 中・top うろ（宝箱は ない）
export const C18D_MAP = { n1: 'c18d_nest_1', n2: 'c18d_nest_2', n3: 'c18d_nest_3', t1: 'c18d_trunk_1', t2: 'c18d_trunk_2', top: 'c18d_top' };
export const C18D_MAP_IDS = Object.values(C18D_MAP);
export const C18D_TILES = { land: [2301, 2370], story: [2371, 2400] }; // タイルの 番号（土地の 係 C18D_・物語の 係 C18DX_）。わくは test/ch9-base.test.js

// ───── 魔物・戦い（戦いの 係）─────
export const C18D_MON_PREFIX = 'c18d_'; // 地方（region）は 第1幕と 同じ 9（C18A_REGION）
export const C18D_BATTLE = { karisu: 'c18d_karisu', ikizumari: 'c18d_ikizumari', ooiki: 'c18d_ooiki' }; // 中ボス 借り巣・ボス 息づまり・寄り道 大息づまり（何度でも）
export const C18D_TABLE = { nest: 't18d_nest', trunk: 't18d_trunk' }; // 森（4）・幹（2）
export const C18D_LV = { nest: 180, trunk: 180, karisu: 180, ikizumari: 180, ooiki: 180 }; // ★ 強さは ここ 1つ
export const C18D_SHOP_RANK = 29;
export const C18D_SHOP_OPEN = C18D.nest; // ツギの 店（幹 2階の 入口。森を ぬけた 後）
export const C18D_SHOP = 'c18d_shop'; // 台本からは ['shop', C18D_SHOP]（28と 29）
export const C18D_BG = { nest: 'c18d_nest', trunk: 'c18d_trunk', uro: 'c18d_uro', ne: 'c18d_ne' }; // 森（借り巣も）・幹の 中・うろの 手前（息づまり）・根の 底（大息づまり）
export const C18D_TRACKS = { doors: 'c18d_doors', nest: 'c18d_nest', trunk: 'c18d_trunk', boss: 'c18d_boss', top: 'c18d_top', end: 'c18d_end' }; // ふつうの 戦いは 第1幕の battle6・中ボスは c18_mid・大息づまりは c18d_boss
