// 第6部「行ってらっしゃい」第2章「ぬい閉じた空」第1幕（根の海） の 名前の 約束（物語の 係の 下じき。地図・戦い・曲の 係は ここから 読む）
// ※ ネタバレ注意（docs/part6/plan-c19.md・serifu-c19a.txt）。家族に 届ける 版で 開ける
//   ★ 開く 時は、第1章の 旗（c18a〜c18d-flags.js）も かならず true。勝った 印（*_boss）は 戦いの 直後・場面を 見終えた 印は べつ
import { C18D } from './c18d-flags.js';

export const PART6_C19A_OPEN = false;
export function hideC19a(table, add, open = PART6_C19A_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C19A_NEED = C18D.act4; // 第1章の 題の あと

// ───── 物語の すすみぐあい（セーブは この 印が ふえるだけ）─────  種と 雨は どちらが 先でも よい
export const C19A = {
  start: 'c19a_start', // 0・1 船出
  taneBoss: 'c19a_tane_boss', // 3-5 ねこそぎに 勝った（戦いの 直後）
  tane: 'c19a_tane', // 3-6〜3-10 を 見終えた
  ameBoss: 'c19a_ame_boss', // 4-6 ながあめに 勝った（戦いの 直後）
  ame: 'c19a_ame', // 4-7〜4-11 を 見終えた
  act1: 'c19_act1', // 6 題の あと（第1幕 クリア）
};
export const C19A_ACT_TITLE = '根の海', C19_CHAPTER_TITLE = 'ぬい閉じた空';

// ───── 地図 ─────  dock 船着き場・sea 根の 海（舟）・tane 種の 島・ame 雨の 島（2 は さかさの 船・3 は 一番 上の 段）
export const C19A_MAP = {
  dock: 'c19a_dock', sea: 'c19a_sea',
  t1: 'c19a_tane_1', t2: 'c19a_tane_2', t3: 'c19a_tane_3',
  a1: 'c19a_ame_1', a2: 'c19a_ame_2', a3: 'c19a_ame_3',
};
export const C19A_MAP_IDS = Object.values(C19A_MAP);
export const C19A_TILES = { land: [2401, 2480], story: [2481, 2500] }; // タイルの 番号（絵の 係 C19A_・物語の 係 C19AX_）。使う 時に test/ch9-base.test.js の わくも 足す

// ───── 魔物・戦い ─────
export const C19A_MON_PREFIX = 'c19a_';
export const C19A_BATTLE = { nekosogi: 'c19a_nekosogi', nagaame: 'c19a_nagaame' };
export const C19A_TABLE = { tane: 't19a_tane', ame: 't19a_ame' }; // 4ひきずつ。根の 海と 船着き場は 出ない
export const C19A_LV = { tane: 180, ame: 180, nekosogi: 180, nagaame: 180 }; // ★ 強さは ここ 1つ
export const C19A_SHOP_RANK = 30;
export const C19A_SHOP_OPEN = 'c19a_m_t1'; // 店が 開く 印（C19A_MARK.t1。ここは 名前の ファイルを 読まない）
export const C19A_SHOP = 'c19a_shop'; // 行商の オクミ（種の 島の 浜。c19a_m_t1 の 後）
export const C19A_BG = { tane: 'c19a_tane', ana: 'c19a_ana', ame: 'c19a_ame', ue: 'c19a_ue' }; // 種の 森・根の 穴（ねこそぎ）・段の 水路・一番 上の 段（ながあめ）
export const C19A_TRACKS = { sea: 'c19_sea', tane: 'c19_tane', ame: 'c19_ame', boss: 'c19_boss', tooru: 'c19_tooru' }; // 雨の 音は 曲と べつの 線（やんだ 後、雨だけを ぬく）
