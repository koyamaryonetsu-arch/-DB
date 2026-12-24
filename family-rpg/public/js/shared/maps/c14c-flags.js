// 第4部「まだ見ぬ大陸 ― 四つの王国」第3章「わけあう日」第3幕「四つのほしがり」の フラグ・名前の 約束（第147回 A役 … まとめ役）
// ※ ネタバレ注意（docs/plan-part4.md の 15・18）。第3幕 ＝ c14c
// c14b-flags.js の ほかは 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・C（絵）・F（曲）の 係は、ここの 名前を 使う（scratchpad/r147/common.md の「約束の名前」と 同じ）
import { C14B } from './c14b-flags.js';

// ───── 幕を 開ける 切りかえ ─────
// ★ A役が さいごに（B・C・F を 取りこんで つなぐ 時に）true に する。
//   false … 第2幕を クリアした 人の 目標は「四つに分かれた声を、追いかけよう（続きはアップデートで！）」の まま
//   true  … その 目標が「村のポケット団に、四台の荷車を見せてもらおう」に かわる（data/story-c14b.js の C14B_OBJ.act2）
export const PART4_C14C_OPEN = false;

// 幕が 開くまで、この 幕の 物を 一覧に 出さない（hideC14b と 同じ 形）
export function hideC14c(table, add, open = PART4_C14C_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}

// ───── 始まる 条件: 第2幕 クリア ─────
export const C14C_NEED = C14B.act2;

// ───── 四つの 国（すきな じゅん。家族で 分かれて 同時に。フラグは リーダーの もの）─────
export const C14C_KEYS = ['water', 'bread', 'lamp', 'wind'];
export const C14C_HOSHI = { water: 'c14c_h_water', bread: 'c14c_h_bread', lamp: 'c14c_h_lamp', wind: 'c14c_h_wind' };
export const C14C_HOSHIS = C14C_KEYS.map((k) => C14C_HOSHI[k]);

// ───── 物語の すすみぐあい（幕の 中の 線。四つの 国は じゅんが 決まって いない ので 線に 入れない）─────
export const C14C = {
  ...C14C_HOSHI, // water・bread・lamp・wind … その 国の ほしがりが 光に なった
  start: 'c14c_start', // 朝の 村で 荷車を 見た（題の 画面。場面 0）
  table: 'c14c_table', // 四人の 王が 食卓に すわった（場面 1 の 前半）
  act3: 'c14_act3', // 光が 谷の いちばん 下へ 落ちた（第3幕 クリア）
};
export const C14C_LINE = [C14C.start, C14C.table, C14C.act3];

// ───── 題・目標 ─────
export const C14C_ACT_TITLE = '四つのほしがり';
export const C14C_GO_OBJ = '村のポケット団に、四台の荷車を見せてもらおう';
export const C14C_END_OBJ = '谷の一番下へ、下りる支度をしよう（続きはアップデートで！）';

// ───── 魔物・戦い（B班）─────
export const C14C_REGION = 7;
export const C14C_MON_PREFIX = 'c14c_';
export const C14C_MON = { water: 'c14c_m_water', bread: 'c14c_m_bread', lamp: 'c14c_m_lamp', wind: 'c14c_m_wind' };
export const C14C_BATTLE = { water: 'c14c_hw', bread: 'c14c_hb', lamp: 'c14c_hl', wind: 'c14c_hf' }; // 決まった 戦い（魔物の id も 同じ。弱った 姿は ~weak）
export const C14C_SHOWMON = C14C_BATTLE;
export const C14C_TABLE = { water: 't14c_water', bread: 't14c_bread', lamp: 't14c_lamp', wind: 't14c_wind' };
export const C14C_LV = { water: 151, bread: 151, lamp: 152, wind: 152 };
export const C14C_LANDS = C14C_KEYS; // B班の 名前（同じ 物）
export const C14C_HOSHI_LV = { water: 152, bread: 152, lamp: 153, wind: 153 };
export const C14C_BOSS_LV = C14C_HOSHI_LV; // B班の 名前（同じ 物）
export const C14C_HOSHI_NAME = { water: '水がめのほしがり', bread: '荷車のほしがり', lamp: 'ランプのほしがり', wind: '風車のほしがり' };
export const C14C_HOSHI_SHORT = 'ほしがり';
export const C14C_BG = { water: 'c14c_water', bread: 'c14c_bread', lamp: 'c14c_lamp', wind: 'c14c_wind' };

// ───── 曲（F班。ない 間は 鳴らない だけ）─────
export const C14C_TRACKS = {
  title: 'c14_title',
  road: 'c14c_road', // 四つの 所（所ごとに 楽器が ちがう）
  hoshi: 'c14c_hoshi', // ほしがり戦（国の ふしが まざる）
  table: 'c14c_table', // 四人の 食卓
};
export const C14C_TRACK_IDS = [...new Set(Object.values(C14C_TRACKS))];
