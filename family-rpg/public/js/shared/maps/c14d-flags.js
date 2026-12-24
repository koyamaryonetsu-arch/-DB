// 第4部「まだ見ぬ大陸 ― 四つの王国」第3章「わけあう日」第4幕「わけあう日」の フラグ・名前の 約束（第148回 A役 … まとめ役。第4部の 終わり）
// ※ ネタバレ注意（docs/plan-part4.md の 15・19）。第4幕 ＝ c14d
// c14c-flags.js の ほかは 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・C（絵）・F（曲）の 係は、ここの 名前を 使う（scratchpad/r148/common.md の「約束の名前」と 同じ）
import { C14C } from './c14c-flags.js';

// ───── 幕を 開ける 切りかえ ─────
// ★ A役が さいごに（B・C・F を 取りこんで つなぐ 時に）true に する。
//   false … 第3幕を クリアした 人の 目標は「谷の一番下へ、下りる支度をしよう（続きはアップデートで！）」の まま
//   true  … その 目標が「村のポケット団と、招待状を書こう」に かわる（data/story-c14c.js の C14C_OBJ.act3）
export const PART4_C14D_OPEN = false;

// 幕が 開くまで、この 幕の 物を 一覧に 出さない（hideC14c と 同じ 形）
export function hideC14d(table, add, open = PART4_C14D_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}

// ───── 始まる 条件: 第3幕 クリア ─────
export const C14D_NEED = C14C.act3;

// ───── 物語の すすみぐあい（幕の 中の 線。STORY_STEPS には 入れない … data/story-c14.js）─────
export const C14D = {
  start: 'c14d_start', // 朝の 村で 招待状を 書いた（題の 画面。場面 0）
  invite: 'c14d_invite', // 5人に とどいて、村で 仕込みが 始まった（場面 1 の はじめ。大なべの 遊び）
  prep: 'c14d_prep', // スープが できて、歌の 練習を した（場面 1）
  dish: 'c14d_dish', // わが家の一品（world/dish.js の DISH_FLAG と 同じ。谷の おくの 階段が 開く）
  deep: 'c14d_deep', // さいごの 帳面を 読んだ（おくの 門が 開く。場面 2）
  big: 'c14d_big', // ボスの あとの 話が 終わった（場面 3）
  party: 'c14d_party', // わけあう日（場面 4 の、歌の さいごまで。ここから 村は ずっと 祭り）
  act4: 'c14d_act4', // 第4幕 クリア（場面 4 の おわり）
  clear: 'c14_clear', // 第3章・第4部 クリア（第5部が これを 待つ）
};
export const C14D_LINE = [C14D.start, C14D.invite, C14D.prep, C14D.dish, C14D.deep, C14D.big, C14D.party, C14D.act4, C14D.clear];

// ───── 招待状 12人（すきな じゅん。家族で 分かれて 同時に。5人で 先へ。あとからも よべる。フラグは リーダーの もの）─────
//   granny ホシフル村・donga カナトコ・obaba ユノハ・ami オアシスの村・barga ドゥナ・pipi ハネノ・astel 星竜山の 上・queen 月の都 おもて・trio 月の都 うら・orca 風の海の 工房・mermaid 人魚の 岩場・sui かれ川の村
export const C14D_GUEST_KEYS = ['granny', 'donga', 'obaba', 'ami', 'barga', 'pipi', 'astel', 'queen', 'trio', 'orca', 'mermaid', 'sui'];
export const C14D_GUEST = Object.fromEntries(C14D_GUEST_KEYS.map((k) => [k, `c14d_g_${k}`])); // 来る ことに なった
export const C14D_GUEST_ON = Object.fromEntries(C14D_GUEST_KEYS.map((k) => [k, `c14d_o_${k}`])); // お願いの とちゅう（来る ことに なると 消える）
export const C14D_GUEST_MIN = 5;
export const guestCount14d = (has) => C14D_GUEST_KEYS.filter((k) => has(C14D_GUEST[k])).length;

// ───── 題・目標 ─────
export const C14D_ACT_TITLE = 'わけあう日';
export const C14D_GO_OBJ = '村のポケット団と、招待状を書こう';
export const C14D_END_OBJ = '好きな所へ、行こう';

// ───── 魔物・戦い（B班）─────
export const C14D_REGION = 7;
export const C14D_MON_PREFIX = 'c14d_';
export const C14D_MON = { plate: 'c14d_m_plate', page: 'c14d_m_page', chair: 'c14d_m_chair', mist: 'c14d_m_mist' }; // よろよろタワー・ひらりページ・まちぼうけイス・もやもやっ子
export const C14D_BATTLE = { big: 'c14d_big' }; // 決まった 戦い（魔物の id も 同じ。台本は ['battle', id]）
export const C14D_SHOWMON = C14D_BATTLE;
export const C14D_TABLE = { deep: 't14d_deep' };
export const C14D_LV = { deep: 154, big: 155 };
export const C14D_BIG_NAME = '大きなほしがり';
export const C14D_BIG_SHORT = 'ほしがり';
export const C14D_BG = { deep: 'c14d_deep', big: 'c14d_big', dawn: 'c14d_dawn' };

// ───── 店の ランク（第3幕から 19。品と 強さの かけ算は B班）─────
export const C14D_SHOP_RANK = 19;
export const C14D_SHOP_OPEN = C14D.start; // 町の 店に 足す 時の しるし

// ───── 曲（F班。client/audio-c14d.js）─────
export const C14D_TRACKS = {
  title: 'c14_title',
  letter: 'c14d_letter', // 招待状を 配る 道（{ level: 0.4・0.6・0.8・1 }）
  deep: 'c14d_deep', // 谷の いちばん 下（だん 1 ＝ 2階。明るく なる）
  big: 'c14d_big', // ボス
  party: 'c14d_party', // わけあう日の 食卓（だん 1 ＝ さいごの 1行）
  roll: 'c14d_roll', // スタッフロール
};
export const C14D_TRACK_IDS = [...new Set(Object.values(C14D_TRACKS))];
export const letterLevel = (n) => (n >= 9 ? 1 : n >= 5 ? 0.8 : n >= 3 ? 0.6 : 0.4);

// ───── ごほうび（称号・乗り物・家族 ひとりずつの 大事な 装備）─────
export const C14D_TITLE_NAME = 'わけあう人';
export const C14D_VEHICLE = 'c14d_plate_ship'; // 大皿のふね（B班。shared/data/vehicles-c14d.js）
// 大事な 装備「わけあう日の…」（★5・1人 1つ・鍛えられる）: 武器の 種類 → 名前。素手の 人は エプロン。品は B班（id は c14d_t_<種類>。えらぶのは shared/wakeau-gear.js）
export const C14D_TREASURE = {
  sword: 'わけあう日の剣', axe: 'わけあう日の大おの', dagger: 'わけあう日の短剣', staff: 'わけあう日のつえ', spear: 'わけあう日のやり',
  claw: 'わけあう日のつめ', whip: 'わけあう日のムチ', fan: 'わけあう日のおうぎ', bat: 'わけあう日のバット', boomerang: 'わけあう日のブーメラン', apron: 'わけあう日のエプロン',
};
export const C14D_TREASURE_ID = (kind) => `c14d_t_${C14D_TREASURE[kind] ? kind : 'apron'}`;
