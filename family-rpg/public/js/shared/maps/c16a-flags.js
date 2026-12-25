// 第5部「名もない大地」第2章「燃える氷」第1幕「熱いおとなり、寒いおとなり」の フラグ・名前の 約束（第156回。土台は 戦いの 係・中みは 物語の 係）
// ※ ネタバレ注意（docs/plan-part5-ch2.md の 第1幕）。第1幕 ＝ c16a。名前は scratchpad/r156/common.md の「約束の名前」と 同じ。乗り物も 読む ことが あるので、c15d-flags.js の ほかは 読まない
import { C15D } from './c15d-flags.js';

// false … 第1章を クリアしても 続きは 始まらない・一覧にも 出ない / true … 第1章を クリアした 人の 続きが 始まる
export const PART5_C16A_OPEN = false;
export function hideC16a(table, add, open = PART5_C16A_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C16A_NEED = C15D.clear; // 'c15_clear'
export const C16A_GO_OBJ = '太鼓の村で、オオドンと話そう'; // 幕の はじまりの 目標（開いて いる 時、第1章の おわりの 文の かわりに 出る。story-c15d.js）

// ───── 物語の すすみぐあい（幕の 中の 線）─────
export const C16A = {
  start: 'c16a_start', // 北へ（題。場面 0）
  valley: 'c16a_valley', // 谷に 着く（場面 1）
  name: 'c16a_name', // 谷に 名前
  bath: 'c16a_bath', // 湯が できた（場面 2）
  drum: 'c16a_drum', // ドコの 話（場面 3）
  cave: 'c16a_cave', // 湯気の 洞くつ・ノボセ（場面 4）
  act1: 'c16_act1', // 星の 落ちた 穴（場面 5・第1幕 クリア）
};
export const C16A_LINE = [C16A.start, C16A.valley, C16A.name, C16A.bath, C16A.drum, C16A.cave, C16A.act1];

export const C16A_MAP = {
  road: 'c16a_road', // 北への 道
  valley: 'c16a_valley', // 湯けむりの 谷（左が 夏・右が 冬）
  cave_1: 'c16a_cave_1', // 湯気の 洞くつ
  cave_2: 'c16a_cave_2',
};
export const C16A_MAP_IDS = Object.values(C16A_MAP);
export const C16A_ACT_TITLE = '熱いおとなり、寒いおとなり';

// ───── 魔物・戦い（戦いの 係。名前は common.md）─────
export const C16A_REGION = 8;
export const C16A_MON_PREFIX = 'c16a_';
export const C16A_BATTLE = { nobose: 'c16a_nobose' };
export const C16A_TABLE = { valley: 't16a_valley', cave: 't16a_cave' }; // 谷と 北への 道・洞くつ 1と 2
export const C16A_LV = { valley: 163, cave: 164, nobose: 165 };
export const C16A_SHOP_OPEN = C16A.start; // 店の ランク 22
export const C16A_BG = { valley: 'c16a_valley', cave: 'c16a_cave' };
export const C16A_TRACKS = { valley: 'c16a_valley', cave: 'c16a_cave', nobose: 'c16a_nobose' };
