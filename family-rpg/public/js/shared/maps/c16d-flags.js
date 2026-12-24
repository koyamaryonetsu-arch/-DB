// 第5部「名もない大地」第2章「燃える氷」第4幕「燃える氷」の 名前の 約束（第158回。土台だけ 曲の 係が おいた。進みの 印・目標は 物語の 係が 足す）
// ※ ネタバレ注意（docs/plan-part5-ch2.md の 第4幕）。第4幕 ＝ c16d。名前は scratchpad/r158/common.md と 同じ。始まる 条件は 第2幕 c16_act2 と 第3幕 c16_act3 の 両方
export const PART5_C16D_OPEN = false;
export function hideC16d(table, add, open = PART5_C16D_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C16D_MAP = {
  root: 'c16d_1', // 根の 道
  forest: 'c16d_2', // 光る 森
  heart: 'c16d_3', // 山の 心ぞう
  door: 'c16d_4', // 光の 下・とびら
};
export const C16D_BATTLE = { hiemoe: 'c16d_hiemoe' };
export const C16D_BG = { forest: 'c16d_forest', heart: 'c16d_heart' };
export const C16D_TRACKS = { root: 'c16d_forest', forest: 'c16d_forest', heart: 'c16d_forest', door: 'c16d_forest', boss: 'c16d_hiemoe' };
