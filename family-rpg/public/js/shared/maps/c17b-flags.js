// 第5部「名もない大地」第3章「落ちてきた星」第2幕（ねむる卵の船） の 名前の 約束（第159回。土台だけ 曲の 係が おいた。地図・進みの 印・目標は 物語の 係が 足す）
// ※ ネタバレ注意（docs/plan-part5-ch3.md）。旗は さいごの まとめで 開けるまで false の まま
export const PART5_C17B_OPEN = false;
export function hideC17b(table, add, open = PART5_C17B_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
// ───── 物語の すすみぐあい（幕の 中の 線）─────
export const C17B_NEED = 'c17_act1'; // 第1幕（みんなで 毛布を かけた）の あと
export const C17B = {
  start: 'c17b_start', // 卵番が 起きた（奥の 戸が 開く）
  found: 'c17b_found', // ゆりかごの 間に 入った（題）
  guess: 'c17b_guess', // ご先祖当てが おわった（遊びは world/qv-scenes-c17b.js）
  last: 'c17b_last', // 一番 奥の ゆりかご（次の 戸が 開く）
  yard: 'c17b_yard', // 船の 庭（二度目の「こつん」）
  voice: 'c17b_voice', // 船の 声
  calm: 'c17b_calm', // カゾエールが 寝た
  wake: 'c17b_wake', // 船が 起きた（走りはじめる。遊びは world/qv-scenes-c17b.js）
  act2: 'c17_act2', // 第2幕 クリア（空が 白い。第3幕が はじまる 条件）
};
export const C17B_LINE = Object.values(C17B);

export const C17B_MAP = { cradle: 'c17b_cradle', garden: 'c17b_garden' };
export const C17B_PAST = 'c17b_past'; // 昔の 夜の 海岸（場面だけ。歩ける 所では ない。中で 切れても 1歩で 庭へ もどる）
export const C17B_MAP_IDS = [...Object.values(C17B_MAP), C17B_PAST];
export const C17B_ACT_TITLE = 'ねむる卵の船';
export const C17B_TRACKS = { cradle: 'c17b', garden: 'c17b' };

// ───── 魔物・戦い（戦いの 係。形は c17a-flags.js と 同じ）─────
export const C17B_REGION = 8;
export const C17B_MON_PREFIX = 'c17b_';
export const C17B_BATTLE = { kazo: 'c17b_kazoeru' }; // 数え係の カゾエール
export const C17B_TABLE = { cradle: 't17b_cradle', garden: 't17b_garden' }; // ゆりかごの 間・船の 庭
export const C17B_LV = { cradle: 173, garden: 174, kazo: 175 };
export const C17B_BG = { cradle: 'c17b_cradle', garden: 'c17b_garden' };
