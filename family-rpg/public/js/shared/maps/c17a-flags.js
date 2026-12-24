// 第5部「名もない大地」第3章「落ちてきた星」第1幕（とびらの中） の 名前の 約束（第159回。土台だけ 曲の 係が おいた。地図・進みの 印・目標は 物語の 係が 足す）
// ※ ネタバレ注意（docs/plan-part5-ch3.md）。旗は さいごの まとめで 開けるまで false の まま
export const PART5_C17A_OPEN = false;
export function hideC17a(table, add, open = PART5_C17A_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C17A_MAP = { iron: 'c17a_iron' };
export const C17A_TRACKS = { iron: 'c17a', mid: 'c17_mid' }; // c17_mid は 第1〜3幕の 中ボスで おなじ 曲（戦いの pub を 見て 形が かわる。audio-scene.js の count17Phase）
