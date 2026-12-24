// 第5部「名もない大地」第1章「初めての足跡」第3幕「ドンドコ村」の フラグ・名前の 約束（第153回 物語の 係 … まとめ役）
// ※ ネタバレ注意（docs/plan-part5.md の 6）。第3幕 ＝ c15c。c15b-flags.js の ほかは 読まない（名前は scratchpad/r153/common.md の「約束の名前」と 同じ）
import { C15B } from './c15b-flags.js';

// false … 第2幕を クリアしても 続きは 始まらない・一覧にも 出ない / true … 第2幕を クリアした 人の 目標が C15C_GO_OBJ に なる
export const PART5_C15C_OPEN = false;
export function hideC15c(table, add, open = PART5_C15C_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C15C_NEED = C15B.act2;

// ───── 物語の すすみぐあい（幕の 中の 線）─────
export const C15C = {
  start: 'c15c_start', // 村に 着いた（題。場面 0）
  words: 'c15c_words', // 太鼓の 合図を 5つ おぼえた
  feast: 'c15c_feast', // 食べっこの お祝い（場面 1）
  jungle: 'c15c_jungle', // 密林と 滝を ぬけて、おりを 見つけた（場面 2）
  sneak: 'c15c_sneak', // おりを 5つ 開けた（場面 3）
  mid: 'c15c_mid', // 中ボス（場面 4）
  boss: 'c15c_boss', // ボス
  act3: 'c15_act3', // 太鼓の 夜（場面 5・第3幕 クリア）
};
export const C15C_LINE = [C15C.start, C15C.words, C15C.feast, C15C.jungle, C15C.sneak, C15C.mid, C15C.boss, C15C.act3];

export const C15C_MAP = {
  village: 'c15c_village', // 太鼓の 村（南 … 木の 下の 広場 / 北 … 木の 上の つり橋）
  jungle: 'c15c_jungle', // 密林
  fall: 'c15c_fall', // 滝と、滝の うら
  cove: 'c15c_cove', // 船団の 入江（夜）
};
export const C15C_MAP_IDS = Object.values(C15C_MAP);
export const C15C_ACT_TITLE = 'ドンドコ村';
export const C15C_GO_OBJ = '草の北の、太鼓の村へ行こう';
export const C15C_END_OBJ = '遠くの音の、正体は…（続きはアップデートで！）';

// ───── 魔物・戦い（戦いの 係。名前は common.md）─────
export const C15C_REGION = 8;
export const C15C_MON_PREFIX = 'c15c_';
export const C15C_BATTLE = { cage: 'c15c_cage', captain: 'c15c_captain' };
export const C15C_TABLE = { jungle: 't15c_jungle', fall: 't15c_fall', cove: 't15c_cove' };
export const C15C_LV = { jungle: 159, fall: 160, cove: 160, cage: 160, captain: 161 };
export const C15C_BG = { village: 'c15c_village', jungle: 'c15c_jungle', fall: 'c15c_fall', cove: 'c15c_cove_night' }; // 入江は いつも 夜（maps/c15c.js の night15）
// 入江と 船団の 戦いは 同じ 曲（入江では 自動で しのび足の 形・チクタクの 間は チクタクの 形になる。曲の 係・第153回）
export const C15C_TRACKS = { village: 'c15c_village', jungle: 'c15c_jungle', cove: 'c15c_boss', boss: 'c15c_boss', feast: 'c15c_feast', title: 'c15_title' };
export const C15C_SHOP_OPEN = C15C.start; // 店の ランク 20 の 終わりの 品を 足す 時の しるし
