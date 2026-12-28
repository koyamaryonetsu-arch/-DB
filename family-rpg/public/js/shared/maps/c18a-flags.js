// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第1幕（鳥のいない朝） の 名前の 約束（第173回 物語の 係）
// ※ ネタバレ注意（docs/plan-part6.md）。家族に 届ける 版で 開ける。名前は 設計の 4の とおり。ほかの 係は ここから 読む
export const PART6_C18A_OPEN = false;
export function hideC18a(table, add, open = PART6_C18A_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C18A_NEED = 'c17d_morning'; // 第5部 第3章の 朝の あと

// ───── 物語の すすみぐあい（幕の 中の 線。セーブは この 印が ふえるだけ）─────
export const C18A = {
  start: 'c18a_start', // 0 鳥の いない 朝
  bird: 'c18a_bird', // 1・2 明かりに 来た 鳥・ぬい目
  port: 'c18a_port', // 3 カモメの いない 港
  wall: 'c18a_wall', // 4 竜と 大鳥
  off: 'c18a_off', // 5 行ってらっしゃい
  through: 'c18a_through', // 6 嵐の かべを 飛び終えた
  wreck: 'c18a_wreck', // 8 中ボス（船の 山 3階）
  eater: 'c18a_eater', // 9 ボス（頂上）
  act1: 'c18_act1', // 10 題の あと（第1幕 クリア。第2幕が はじまる 条件）
};
export const C18A_LINE = Object.values(C18A);

export const PART6_TITLE = '行ってらっしゃい';
export const C18_CHAPTER_TITLE = '帰らずの嵐';
export const C18A_ACT_TITLE = '鳥のいない朝';

// ───── 地図 ─────
export const C18A_MAP = { drift: 'c18a_drift', w1: 'c18a_wreck_1', w2: 'c18a_wreck_2', w3: 'c18a_wreck_3', w4: 'c18a_wreck_4', top: 'c18a_top' };
export const C18A_MAP_IDS = Object.values(C18A_MAP);
export const C18A_TILES = { land: [2011, 2070], story: [2071, 2090] }; // タイルの 番号（土地の 係・物語の 係）

// ───── 魔物・戦い（戦いの 係）─────
export const C18A_REGION = 9; // 第6部の 新しい 地方（嵐の 内側）。8 から 上は「その 章に 入ってから」配合に 出る（data/companions.js）
export const C18A_MON_PREFIX = 'c18a_';
export const C18A_BATTLE = { ikari: 'c18a_ikari', funanomi: 'c18a_funanomi' }; // 中ボス 錨鳴らし・ボス 船呑み
export const C18A_TABLE = { drift: 't18a_drift', wreck: 't18a_wreck' };
export const C18A_LV = { drift: 180, wreck: 180, ikari: 180, funanomi: 180 }; // レベルの 上限の 相談が すむまで Lv180 で 遊べる 強さ
export const C18A_SHOP_RANK = 26;
export const C18A_SHOP_OPEN = C18A.start;
export const C18A_BG = { drift: 'c18a_drift', wreck: 'c18a_wreck', top: 'c18a_top' };
export const C18A_TRACKS = { title: 'c18_title', quiet: 'c18_quiet', wall: 'c18_wall', drift: 'c18_drift', wreck: 'c18_wreck', mid: 'c18_mid', boss: 'c18_boss', battle: 'battle6', birds: 'c18_birds' };
export const C18A_FLY = { id: 'c18a' }; // 台本の 一行 ['fuuraFly', C18A_FLY]（world/fuura-fly.js）
