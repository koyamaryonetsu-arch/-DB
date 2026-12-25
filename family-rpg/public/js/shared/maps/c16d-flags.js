// 第5部「名もない大地」第2章「燃える氷」第4幕「燃える氷」の フラグ・名前の 約束（第158回。土台は 曲の 係・進みの 印は 物語の 係）
// ※ ネタバレ注意（docs/plan-part5-ch2.md の 第4幕）。第4幕 ＝ c16d。名前は scratchpad/r158/common.md と 同じ。始まる 条件は 第2幕 c16_act2 と 第3幕 c16_act3 の 両方。ほかの ファイルは 読まない
export const PART5_C16D_OPEN = false;
export function hideC16d(table, add, open = PART5_C16D_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C16D_NEED = ['c16_act2', 'c16_act3'];

// ───── 物語の すすみぐあい（幕の 中の 線）─────
export const C16D = {
  start: 'c16d_start', // 根の 道に 下りた（題）
  meet: 'c16d_meet', // 2つの 道が いっしょに なる 所
  forest: 'c16d_forest', // 光る 森
  dark: 'c16d_dark', // 暗い 沢を わたった
  heart: 'c16d_heart', // 山の 心ぞうに 着いた（太鼓が はじまる）
  beat: 'c16d_beat', // 太鼓が そろった
  side: 'c16d_side', // 相棒が となりに 立った（ここで 育つ ＝ buddyStage 5。この 戦いから いっしょに 戦う）
  boss: 'c16d_boss', // ヒエモエが 落ち着いて、2つの 光が そろった
  name: 'c16d_name', // 2つの 山に 名前
  act4: 'c16_act4', // とびら（第4幕・第2章 クリア）
};
export const C16D_LINE = Object.values(C16D);

export const C16D_MAP = {
  root: 'c16d_1', // 根の 道
  forest: 'c16d_2', // 光る 森
  heart: 'c16d_3', // 山の 心ぞう
  door: 'c16d_4', // 光の 下・とびら
};
export const C16D_MAP_IDS = Object.values(C16D_MAP);
export const C16D_ACT_TITLE = '燃える氷';

// ───── 魔物・戦い（戦いの 係。名前は common.md）─────
export const C16D_REGION = 8;
export const C16D_MON_PREFIX = 'c16d_';
export const C16D_BATTLE = { hiemoe: 'c16d_hiemoe' };
export const C16D_TABLE = { root: 't16d_root', forest: 't16d_forest' }; // 根の 道・光る 森
export const C16D_LV = { root: 167, forest: 168, hiemoe: 169 };
export const C16D_SHOP_OPEN = C16D.start; // 店の ランク 23
export const C16D_BG = { root: 'c16d_root', forest: 'c16d_forest', heart: 'c16d_heart' };
export const C16D_TRACKS = { root: 'c16d_forest', forest: 'c16d_forest', heart: 'c16d_forest', door: 'c16d_forest', boss: 'c16d_hiemoe' };
