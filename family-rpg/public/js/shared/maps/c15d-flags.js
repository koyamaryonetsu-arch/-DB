// 第5部「名もない大地」第1章「初めての足跡」第4幕「大あごの王」の 旗（第154回。絵の 係が 乗り物の ために 先に 作った 入れ物）
// ※ 幕の 印（c15d_start など。scratchpad/r154/common.md の「約束の名前」）は、物語の 係が ここに 足す
// false … 第3幕を クリアしても 続きは 始まらない・一覧にも 出ない
export const PART5_C15D_OPEN = false;
export function hideC15d(table, add, open = PART5_C15D_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}

// ───── 魔物・戦い（戦いの 係。名前は common.md）─────
export const C15D_BATTLE = { pack: 'c15d_pack', king: 'c15d_king' };
export const C15D_TABLE = { bone: 't15d_bone', deep: 't15d_deep' };
export const C15D_LV = { bone: 161, deep: 162, pack: 162, king: 163 };
export const C15D_BG = { bone: 'c15d_bone', deep: 'c15d_deep', run: 'c15d_run', last: 'c15d_last' };
export const C15D_TRACKS = { bone: 'c15d_bone', king: 'c15d_king' };
export const C15D_SHOP_OPEN = 'c15d_start';
