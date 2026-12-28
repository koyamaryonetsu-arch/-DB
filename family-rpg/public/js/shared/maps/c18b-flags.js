// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第2幕（びんの山） の 名前の 約束（物語の 係）
// ※ ネタバレ注意（docs/plan-part6.md・docs/part6/plan-c18b.md）。家族に 届ける 版で 開ける。ほかの 係は ここから 読む
//   ★ 開く 時は、第1幕の 旗（c18a-flags.js の PART6_C18A_OPEN）も かならず true（test/c18b-base.test.js が 見て いる）
import { C18A } from './c18a-flags.js';

export const PART6_C18B_OPEN = false;
export function hideC18b(table, add, open = PART6_C18B_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C18B_NEED = C18A.act1; // 第1幕の 題の あと

// ───── 物語の すすみぐあい（幕の 中の 線。セーブは この 印が ふえるだけ）─────
export const C18B = {
  start: 'c18b_start', // 0 口の 悪い 案内
  rope: 'c18b_rope', // 1 中ボス（宙づりの 船団）
  kuga: 'c18b_kuga', // 2・3 札の 家・旗の 子の 父
  call: 'c18b_call', // 4 呼ぶ
  kite: 'c18b_kite', // 5・6 着いた・札を 付けない 物（びんの 山への 戸が 開く）
  eater: 'c18b_eater', // 8 ボス（びんの 山の 上）
  act2: 'c18_act2', // 11 題の あと（第2幕 クリア。第3幕が はじまる 条件）
};
export const C18B_LINE = Object.values(C18B);
export const C18B_ACT_TITLE = 'びんの山';

// ───── 地図 ─────
export const C18B_MAP = { r1: 'c18b_rope_1', r2: 'c18b_rope_2', r3: 'c18b_rope_3', kuga: 'c18b_kuga', b1: 'c18b_bottle_1', b2: 'c18b_bottle_2', b3: 'c18b_bottle_3', shelf: 'c18b_shelf' };
export const C18B_MAP_IDS = Object.values(C18B_MAP);
export const C18B_TILES = { land: [2091, 2170], story: [2171, 2200] }; // タイルの 番号（土地の 係 C18B_・物語の 係 C18BX_）。わくは test/ch9-base.test.js

// ───── 魔物・戦い（戦いの 係）─────
export const C18B_MON_PREFIX = 'c18b_'; // 地方（region）は 第1幕と 同じ 9（C18A_REGION）
export const C18B_BATTLE = { tsuna: 'c18b_tsuna', koe: 'c18b_koe' }; // 中ボス 綱切り・ボス 声集め
export const C18B_TABLE = { rope: 't18b_rope', bottle: 't18b_bottle' };
export const C18B_LV = { rope: 180, bottle: 180, tsuna: 180, koe: 180 }; // ★ 強さは ここ 1つ。上限が 上がったら 182〜184 に
export const C18B_SHOP_RANK = 27;
export const C18B_SHOP_OPEN = C18B.rope; // 札の 家の 行商（家に 着いたら すぐ 買える）
export const C18B_BG = { rope: 'c18b_rope', kuga: 'c18b_kuga', bottle: 'c18b_bottle', shelf: 'c18b_shelf' };
export const C18B_TRACKS = { rope: 'c18b_rope', kuga: 'c18b_kuga', call: 'c18b_call', bottle: 'c18b_bottle', boss: 'c18b_boss', shelf: 'c18b_shelf' }; // ふつうの 戦いは 第1幕の battle6・中ボスは c18_mid
