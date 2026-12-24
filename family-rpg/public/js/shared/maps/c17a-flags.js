// 第5部「名もない大地」第3章「落ちてきた星」第1幕（とびらの中） の 名前の 約束（第159回。土台は 曲の 係・進みの 印は 物語の 係）
// ※ ネタバレ注意（docs/plan-part5-ch3.md）。旗は さいごの まとめで 開けるまで false の まま
export const PART5_C17A_OPEN = false;
export function hideC17a(table, add, open = PART5_C17A_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C17A_NEED = 'c16_act4'; // 第2章 第4幕（とびらの 中から「こつん」）の あと

// ───── 物語の すすみぐあい（幕の 中の 線）─────
export const C17A = {
  start: 'c17a_start', // とびらが 開いた（題）
  forest: 'c17a_forest', // 森じゅうの 葉が 鳴った
  robot: 'c17a_robot', // はじめの ねむる ロボット
  keeper: 'c17a_keeper', // 卵番に 会って、名前を つけた
  round: 'c17a_round', // 毛布くばりが はじまった（遊びは world/qv-scenes-c17a.js）
  blanket: 'c17a_blanket', // 毛布くばりが おわった
  pika: 'c17a_pika', // ピカピカンが きれいに なって、寝た
  act1: 'c17_act1', // 第1幕 クリア（第2幕が はじまる 条件）
};
export const C17A_LINE = Object.values(C17A);

export const C17A_MAP = { iron: 'c17a_iron', room: 'c17a_room' }; // 鉄の森・卵番の 部屋
export const C17A_MAP_IDS = Object.values(C17A_MAP);
export const C17A_ACT_TITLE = 'とびらの中';

// ───── 魔物・戦い（戦いの 係。中みは docs/part5-c17a.md）─────
export const C17A_REGION = 8;
export const C17A_MON_PREFIX = 'c17a_';
export const C17A_BATTLE = { pika: 'c17a_pikapikan' };
export const C17A_TABLE = { iron: 't17a_iron' }; // 鉄の森
export const C17A_LV = { iron: 171, pika: 173 };
export const C17A_SHOP_OPEN = C17A.start; // 店の ランク 24
export const C17A_BG = { iron: 'c17a_iron' };
export const C17A_TRACKS = { iron: 'c17a', room: 'c17a', mid: 'c17_mid' }; // c17_mid は 第1〜3幕の 中ボスで おなじ 曲（戦いの pub を 見て 形が かわる。audio-scene.js の count17Phase）
