// 第5部「名もない大地」第3章「落ちてきた星」第4幕（名前をよぶ） の 名前の 約束（第159回。土台だけ 曲の 係が おいた。地図・進みの 印・目標は 物語の 係が 足す）
// ※ ネタバレ注意（docs/plan-part5-ch3.md）。旗は さいごの まとめで 開けるまで false の まま
export const PART5_C17D_OPEN = false;
export function hideC17d(table, add, open = PART5_C17D_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C17D_MAP = { deck: 'c17d_deck' };
export const C17D_TRACKS = { boss: 'c17_boss', end: 'c17_end' };

// ───── 魔物・戦い（戦いの 係。形は c17a-flags.js と 同じ）─────
export const C17D_REGION = 8;
export const C17D_MON_PREFIX = 'c17d_';
export const C17D_BATTLE = { zero: 'c17d_zeroban' }; // 船の 番 ゼロバン
export const C17D_TABLE = { deck: 't17d_deck' }; // 星の 甲板（物語が 終わって からの 散歩）
export const C17D_LV = { deck: 179, zero: 180 };
export const C17D_BG = { deck: 'c17d_deck' };

// ───── 物語の すすみぐあい（第159回 物語の 係）─────
export const C17D_NEED = 'c17_act3'; // 第3幕（星の 甲板の 下まで 来た）の あと
export const C17D = {
  start: 'c17d_start', // 甲板の 話と 題
  calm: 'c17d_calm', // ゼロバンが すわった（番号が つかない）
  names: 'c17d_names', // 名前の 一覧を 見せた
  moss: 'c17d_moss', // こけの 下の 字が 出た
  home: 'c17d_home', // 相棒が 起きて、足もとに すわった（c17c-flags.js の C17C_HOME と 同じ 印。相棒・白い 空・曲が もどる）
  land: 'c17d_land', // 大地に 名前が ついて、色が ぜんぶ もどった
  clear: 'c17_clear', // 題の 札の あと（第3章 クリア）
  morning: 'c17d_morning', // 野営地の 朝（物語の ひと区切り）
};
export const C17D_LINE = Object.values(C17D);
export const C17D_ACT_TITLE = '名前をよぶ';
C17D_MAP.ship = 'c17d_ship'; // 丘に すわった 船の 甲板（物語の あと。散歩・灯台の 星見・星の 地図）
