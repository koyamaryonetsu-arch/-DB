// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第3幕（帆の下の町） の 名前の 約束（物語の 係。もとは 土地の 係の 下じき）
// ※ ネタバレ注意（docs/plan-part6.md・docs/part6/plan-c18c.md）。家族に 届ける 版で 開ける。ほかの 係は ここから 読む
//   ★ 開く 時は、第1・2幕の 旗（c18a-flags.js・c18b-flags.js）も かならず true（test/c18c-base.test.js が 見て いる）
import { C18B } from './c18b-flags.js';

export const PART6_C18C_OPEN = false;
export function hideC18c(table, add, open = PART6_C18C_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C18C_NEED = C18B.act2; // 第2幕の 題の あと

// ───── 物語の すすみぐあい（幕の 中の 線。セーブは この 印が ふえるだけ）─────
export const C18C = {
  start: 'c18c_start', // 0・1 帆の 下・おかみ
  guest: 'c18c_guest', // 2・3 客間・3人の 用・しおり場
  home: 'c18c_home', // 4・5 返事・桟橋
  window: 'c18c_window', // 6・7・8 見て いた 人たち・窓の 家・うちには
  moth: 'c18c_moth', // 9 帆の 上（中ボス）
  tear: 'c18c_tear', // 10 ほころび（ボス）
  act3: 'c18_act3', // 11・12 題の あと（第3幕 クリア。第4幕が はじまる 条件）
};
export const C18C_LINE = Object.values(C18C);
export const C18C_ACT_TITLE = '帆の下の町';

// ───── 地図 ─────
//   in… 家の 中（おかみの 家・客間・食堂・窓の 家）・hold 町の 床下の 綱倉（魔物が 出る）
export const C18C_MAP = {
  town: 'c18c_town', edge: 'c18c_edge', s1: 'c18c_sail_1', s2: 'c18c_sail_2', s3: 'c18c_sail_3', top: 'c18c_top',
  intowa: 'c18c_in_towa', inguest: 'c18c_in_guest', inhall: 'c18c_in_hall', inwin: 'c18c_in_window', hold: 'c18c_hold',
};
export const C18C_MAP_IDS = Object.values(C18C_MAP);
export const C18C_TILES = { land: [2201, 2270], story: [2271, 2300] }; // タイルの 番号（土地の 係 C18C_・物語の 係 C18CX_）。わくは test/ch9-base.test.js

// ───── 魔物・戦い（戦いの 係）─────
export const C18C_MON_PREFIX = 'c18c_'; // 地方（region）は 第1幕と 同じ 9（C18A_REGION）
export const C18C_BATTLE = { hikui: 'c18c_hikui', hokorobi: 'c18c_hokorobi' }; // 中ボス 灯食い・ボス ほころび
export const C18C_TABLE = { sail: 't18c_sail', hold: 't18c_hold' }; // 帆の 上（4）・綱倉（2）
export const C18C_LV = { sail: 180, hold: 180, hikui: 180, hokorobi: 180 }; // ★ 強さは ここ 1つ。上限が 上がったら 183〜185 に
export const C18C_SHOP_RANK = 28;
export const C18C_SHOP_OPEN = C18C.start; // 町の 市
export const C18C_SHOP = 'c18c_shop'; // 台本からは ['shop', C18C_SHOP]
export const C18C_SHOP_TSUGI = 'c18c_shop_tsugi'; // 帆の 上 2階の ツギ（27・28）
export const C18C_BG = { town: 'c18c_town', hold: 'c18c_hold', sail: 'c18c_sail', top: 'c18c_top' };
export const C18C_TRACKS = { town: 'c18c_town', towa: 'c18c_towa', home: 'c18c_home', window: 'c18c_window', sail: 'c18c_sail', boss: 'c18c_boss' }; // ふつうの 戦いは 第1幕の battle6・中ボスは c18_mid
