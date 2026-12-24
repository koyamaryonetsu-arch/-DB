// 第5部「名もない大地」第1章「初めての足跡」第2幕「草の海」の フラグ・名前の 約束（第151回 物語の 係 … まとめ役）
// ※ ネタバレ注意（docs/plan-part5.md の 5）。第2幕 ＝ c15b
// c15a-flags.js の ほかは 読まない。物語・戦い・絵・曲の 係は、ここの 名前を 使う（scratchpad/r151/common.md の「約束の名前」と 同じ）
import { C15A } from './c15a-flags.js';

// ───── 幕を 開ける 切りかえ ─────
//   false … 第1幕を クリアしても 続きは 始まらない・図鑑などの 一覧にも 出ない / true … 第1幕を クリアした 人の 目標が C15B_GO_OBJ に なる
export const PART5_C15B_OPEN = false;
// 幕が 開くまで、この 幕の 物を 一覧に 出さない（c15a-flags.js の hideC15a と 同じ 形）
export function hideC15b(table, add, open = PART5_C15B_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C15B_NEED = C15A.act1;

// ───── 物語の すすみぐあい（幕の 中の 線。STORY_STEPS には 入れない）─────
export const C15B = {
  start: 'c15b_start', // 草の 海に 入った（太鼓の 道しるべ・題。場面 0）
  view: 'c15b_view', // 1つめの 見晴らし岩に 名前を つけた・群れを 見つけた（場面 1）
  herd: 'c15b_herd', // 子どもの 首長を 引っぱり上げた（場面 2）
  back: 'c15b_back', // 背中の 上の 1日が すぎた（場面 3）
  mid: 'c15b_mid', // 渡り鳥の岩の 中ボス（場面 4）
  boss: 'c15b_boss', // 草が たおれた 丸い 所の ボス（場面 5）
  act2: 'c15_act2', // たき火の 煙・足ぶみの あいさつ（場面 6・第2幕 クリア）
};
export const C15B_LINE = [C15B.start, C15B.view, C15B.herd, C15B.back, C15B.mid, C15B.boss, C15B.act2];

export const C15B_MAP = {
  sea: 'c15b_sea', // 草の 海（96×96。かき分けた 道が のこる）
  back: 'c15b_back', // 首長の 背中の 上（1日 はこばれる）
  rock: 'c15b_rock', // 渡り鳥の 岩（中ボス）
  nest: 'c15b_nest', // 草が たおれた 丸い 所（ボス）
};
export const C15B_MAP_IDS = Object.values(C15B_MAP);
export const C15B_ACT_TITLE = '草の海';
export const C15B_GO_OBJ = '草の海の入口の北へ、太鼓の鳴る方へ行こう';
export const C15B_END_OBJ = '煙の立つ、太鼓の村へ（続きはアップデートで！）';

// ───── 魔物・戦い（戦いの 係。名前は scratchpad/r151/common.md）─────
export const C15B_REGION = 8;
export const C15B_MON_PREFIX = 'c15b_';
export const C15B_MON_NAMES = {
  c15b_ostrich: 'スタコラドリ', c15b_lizard: 'カクレンボウ', c15b_flower: 'ハナセオイ', c15b_mole: 'モグモグラン', c15b_seed: 'ワタゲマル', c15b_kite: 'スケルトンボ',
  c15b_wing: '風切りのオオツバサ', c15b_dosun: '草山のドスン',
};
// 決まった 戦いの id（台本は ['battle', id]。魔物の id も 同じ）。どちらも たおさない（wing … 飛んで 帰る / dosun … また ねむる）
export const C15B_BATTLE = { wing: 'c15b_wing', dosun: 'c15b_dosun' };
export const C15B_SHOWMON = { wing: 'c15b_wing', dosun: 'c15b_dosun' };
export const C15B_TABLE = { sea: 't15b_sea', back: 't15b_back', rock: 't15b_rock' }; // 草の 海・背中の 虫（すきに）・渡り鳥の 岩
export const C15B_LV = { sea: 157, back: 157, rock: 158, wing: 158, dosun: 159 };
export const C15B_BG = { sea: 'c15b_sea', rock: 'c15b_rock', nest: 'c15b_nest', back: 'c15b_back' };
export const C15B_SHOP_OPEN = C15B.start;
export const C15B_TRACKS = { sea: 'c15b_sea', back: 'c15b_back', boss: 'c15b_boss', wing: 'c13_nibble', title: 'c15_title', buddy: 'c15_buddy' };
