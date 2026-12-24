// 第5部「名もない大地」第1章 第1幕「大きな足跡」（第150回）の 開ける 印
//   ★ 物語の 係の 版（印・マップの 名前・題 など）が 本物。これは 絵の 枝だけで 読める ための 小さな 形
export const PART5_C15A_OPEN = false;
// 幕が 開くまで、この 幕の 物を 一覧に 出さない（第4部 第3章の hideC14a と 同じ 形）
export function hideC15a(table, add, open = PART5_C15A_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
