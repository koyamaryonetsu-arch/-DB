// 第5部「名もない大地」第3章「落ちてきた星」第3幕（名前が消える朝） の 名前の 約束（第159回。土台だけ 曲の 係が おいた。地図・進みの 印・目標は 物語の 係が 足す）
// ※ ネタバレ注意（docs/plan-part5-ch3.md）。旗は さいごの まとめで 開けるまで false の まま
export const PART5_C17C_OPEN = false;
export function hideC17c(table, add, open = PART5_C17C_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
// 名前を よぶ 8つの 所の 印（よぶ 順は 自由。1つ よぶたびに 曲 c17c の 楽器が 1つ もどる。audio-scene.js の name17Intensity）
export const C17C_CALLS = ['c17c_call_coast', 'c17c_call_river', 'c17c_call_hill', 'c17c_call_shell', 'c17c_call_camp', 'c17c_call_bath', 'c17c_call_fire', 'c17c_call_ice'];
export const C17C_TRACKS = { land: 'c17c' };
