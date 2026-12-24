// 第4部 第3章「わけあう日」第3幕「四つのほしがり」の フラグ・名前の 約束（第147回）
// ※ ネタバレ注意（docs/plan-part4.md の 18）。第3幕 ＝ c14c。名前は scratchpad/r147/common.md の「約束の名前」と 同じ
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// ★ この ファイルは B班が 戦いの 分だけ 先に 作った。物語の 文・目標・マップなどは A役が 足す（合わせる 時は 下の export を のこす）

// ───── 幕を 開ける 切りかえ ─────
export const PART4_C14C_OPEN = false;
// 幕が 開くまで、この 幕の 物を 一覧に 出さない（table[id] では 引ける）
export function hideC14c(table, add, open = PART4_C14C_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}

// ───── 物語の すすみぐあい ─────
//   water・bread・lamp・wind … その 国の ほしがりが 光に なった
export const C14C = { start: 'c14c_start', water: 'c14c_h_water', bread: 'c14c_h_bread', lamp: 'c14c_h_lamp', wind: 'c14c_h_wind', table: 'c14c_table', act3: 'c14_act3' };
export const C14C_LANDS = ['water', 'bread', 'lamp', 'wind'];

// ───── 魔物・戦い（18-2。B班）─────
export const C14C_MON_PREFIX = 'c14c_';
// 決まった 戦いの id（台本は ['battle', id]。魔物の id も 同じ）。弱った すがたの 絵は `${id}~weak`
export const C14C_BATTLE = { water: 'c14c_hw', bread: 'c14c_hb', lamp: 'c14c_hl', wind: 'c14c_hf' };
export const C14C_SHOWMON = { ...C14C_BATTLE };
// 出現表と Lv
export const C14C_TABLE = { water: 't14c_water', bread: 't14c_bread', lamp: 't14c_lamp', wind: 't14c_wind' };
export const C14C_LV = { water: 151, bread: 151, lamp: 152, wind: 152 };
export const C14C_BOSS_LV = { water: 152, bread: 152, lamp: 153, wind: 153 };
// 戦いの 背景（C班）・曲（F班）
export const C14C_BG = { water: 'c14c_water', bread: 'c14c_bread', lamp: 'c14c_lamp', wind: 'c14c_wind' };
export const C14C_TRACKS = { road: 'c14c_road', hoshi: 'c14c_hoshi', table: 'c14c_table' };
