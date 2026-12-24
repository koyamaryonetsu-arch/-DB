// 第5部「名もない大地」第2章「燃える氷」第2幕「火の山」の フラグ・名前の 約束（第157回 物語の 係）
// ※ ネタバレ注意（docs/plan-part5-ch2.md）。第2幕 ＝ c16b。名前は scratchpad/r157/common.md と 同じ。2つの 山は 好きな 順・家族で 分かれても よい（始まる 条件は どちらも 第1幕の おわり）
// 第1幕の ファイル（c16a-flags.js）は 読まない（べつの 係が 作って いる。約束は この 印 1つ だけ）
export const PART5_C16B_OPEN = false;
export function hideC16b(table, add, open = PART5_C16B_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C16B_NEED = 'c16_act1';

// ───── 物語の すすみぐあい（幕の 中の 線）─────
export const C16B = {
  start: 'c16b_start', // 火の 山に 来た（題）
  lamp: 'c16b_lamp', // 火を ともす 竜の 家族に 会った
  ice: 'c16b_ice', // とけない 氷を 川の 台に おいた
  cross: 'c16b_cross', // よう岩の 川を わたった
  boss: 'c16b_boss', // ドロドン
  act2: 'c16_act2', // 火の 根が 開いた（第2幕 クリア）
};
export const C16B_LINE = Object.values(C16B);

export const C16B_MAP = {
  foot: 'c16b_1', // ふもと・赤い 水晶の 林（渡し台）
  river: 'c16b_2', // よう岩の 川
  hall: 'c16b_3', // 主の 広間
};
export const C16B_MAP_IDS = Object.values(C16B_MAP);
export const C16B_ACT_TITLE = '火の山';
export const C16B_GO_OBJ = '谷の西の、赤い山へ行ってみよう';
export const C16B_END_OBJ = '赤い山と青い山の根が、つながる所へ…（続きはアップデートで！）';

// ───── 魔物・戦い（戦いの 係。名前は common.md）─────
export const C16B_REGION = 8;
export const C16B_MON_PREFIX = 'c16b_';
export const C16B_BATTLE = { dorodon: 'c16b_dorodon' };
export const C16B_TABLE = { foot: 't16b_foot', river: 't16b_river' };
export const C16B_LV = { foot: 165, river: 166, dorodon: 167 };
export const C16B_BG = { foot: 'c16b_foot', river: 'c16b_river', hall: 'c16b_hall' };
export const C16B_TRACKS = { foot: 'c16b_foot', river: 'c16b_foot', boss: 'c16b_dorodon' };
