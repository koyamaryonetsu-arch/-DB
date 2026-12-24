// 第5部「名もない大地」第3章「落ちてきた星」第2幕（ねむる卵の船） の 名前の 約束（第159回。土台だけ 曲の 係が おいた。地図・進みの 印・目標は 物語の 係が 足す）
// ※ ネタバレ注意（docs/plan-part5-ch3.md）。旗は さいごの まとめで 開けるまで false の まま
export const PART5_C17B_OPEN = false;
export function hideC17b(table, add, open = PART5_C17B_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C17B_MAP = { cradle: 'c17b_cradle', garden: 'c17b_garden' };
export const C17B_TRACKS = { cradle: 'c17b', garden: 'c17b' };
