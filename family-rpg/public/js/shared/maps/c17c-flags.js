// 第5部「名もない大地」第3章「落ちてきた星」第3幕（名前が消える朝） の 名前の 約束（第159回。土台だけ 曲の 係が おいた。地図・進みの 印・目標は 物語の 係が 足す）
// ※ ネタバレ注意（docs/plan-part5-ch3.md）。旗は さいごの まとめで 開けるまで false の まま
export const PART5_C17C_OPEN = false;
export function hideC17c(table, add, open = PART5_C17C_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
// 名前を よぶ 7つの 所の 印（台本 serifu-c17cd.txt。よぶ 順は 自由。どの 印が あるかで 曲 c17c の 楽器が もどる。audio-scene.js の name17Tags）。
//   キーは 名前の 置き場所（land-names.js）と 同じ。2つの 山は、両方 よんだ 時に 印を 1つ。チズが まとめて よぶ 時も、のこりの 印を 立てる
export const C17C_CALLS = { camp: 'c17c_call_camp', beach: 'c17c_call_beach', river: 'c17c_call_river', hill1: 'c17c_call_hill1', cave: 'c17c_call_cave', valley1: 'c17c_call_valley1', mt: 'c17c_call_mt' };
export const C17C_FLOAT = 'c17c_float'; // 相棒が ねむって 浮いた あと（曲は 七つ そろった 元気な 形）
export const C17C_TRACKS = { land: 'c17c' };
