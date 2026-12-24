// 第5部「名もない大地」第1章「初めての足跡」第4幕「大あごの王」の フラグ・名前の 約束（第154回。旗の 入れ物は 絵の 係・中みは 物語の 係）
// ※ ネタバレ注意（docs/plan-part5.md の 7）。第4幕 ＝ c15d。名前は scratchpad/r154/common.md の「約束の名前」と 同じ。乗り物（data/vehicles-c15d.js）も 読むので、c15c-flags.js の ほかは 読まない
import { C15C } from './c15c-flags.js';

// false … 第3幕を クリアしても 続きは 始まらない・一覧にも 出ない / true … 第3幕を クリアした 人の 目標が C15D_GO_OBJ に なる
export const PART5_C15D_OPEN = false;
export function hideC15d(table, add, open = PART5_C15D_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C15D_NEED = C15C.act3;

// ───── 物語の すすみぐあい（幕の 中の 線）─────
export const C15D = {
  start: 'c15d_start', // 村で 話を 聞いた（題。場面 0）
  hide: 'c15d_hide', // 足音の 道を ぬけた
  nest: 'c15d_nest', // 王の 巣を 見た（場面 1）
  egg: 'c15d_egg', // 船団の 荷物から 卵（場面 2）
  king: 'c15d_king', // 王との 戦い・卵を 返した（場面 3）
  ride: 'c15d_ride', // 相棒の 背中で 走った（場面 4）
  act4: 'c15_act4', // 空の 光（場面 5・第4幕 クリア）
  clear: 'c15_clear', // 第1章 クリア
};
export const C15D_LINE = [C15D.start, C15D.hide, C15D.nest, C15D.egg, C15D.king, C15D.ride, C15D.act4, C15D.clear];

export const C15D_MAP = {
  bone: 'c15d_bone', // 骨の 谷（南 … 骨の 門と あばら骨の 道 / 北 … 足音の 道）
  deep: 'c15d_deep', // 谷の 奥（王の 巣）
  run: 'c15d_run', // 朝の 草の 海（相棒の 背中で 走る）
};
export const C15D_MAP_IDS = Object.values(C15D_MAP);
export const C15D_ACT_TITLE = '大あごの王';
export const C15D_GO_OBJ = '太鼓の村で、オオドンの話を聞こう';
export const C15D_END_OBJ = '赤い山と青い山の間へ…（続きはアップデートで！）';

// ───── 魔物・戦い（戦いの 係。名前は common.md）─────
export const C15D_REGION = 8;
export const C15D_MON_PREFIX = 'c15d_';
export const C15D_BATTLE = { pack: 'c15d_pack', king: 'c15d_king' };
export const C15D_TABLE = { bone: 't15d_bone', deep: 't15d_deep' };
export const C15D_LV = { bone: 161, deep: 162, pack: 162, king: 163 };
export const C15D_SHOP_OPEN = C15D.start; // 店の ランク 21
export const C15D_SHOP = 'c15d_stall'; // 太鼓の 村の 店（太鼓名人が けずった 品。data/story-c15d.js の 話の あとで 開く）
export const C15D_BG = { bone: 'c15d_bone', deep: 'c15d_deep', run: 'c15d_run', last: 'c15d_last' };
export const C15D_TRACKS = { bone: 'c15d_bone', king: 'c15d_king', ride: 'c15d_run', last: 'c15d_run', title: 'c15_title' };
