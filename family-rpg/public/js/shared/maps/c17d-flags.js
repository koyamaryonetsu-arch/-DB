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
