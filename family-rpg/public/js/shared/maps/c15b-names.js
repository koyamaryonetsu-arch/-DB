// 第5部 第1章 第2幕「草の海」の 物語の 係の 名前（第151回）。小さな しるし・人・宝箱・名前を つける 岩
// ※ ネタバレ注意（docs/plan-part5.md の 5）。フラグ・id は 幕が 開いた あと セーブに のこるので かえない
import { C15B } from './c15b-flags.js';
import { LAND, PLACE_KEYS } from '../land-names.js';

export { C15B };
// 線に 入れない しるし（リーダーの フラグ）
export const C15B_MARK = {
  first: 'c15b_s1', // 太鼓が 聞こえた
  far: 'c15b_s2', // 岩の 上から 群れを 見た（岩の 名前の 前に 切れても つづく）
  near: 'c15b_h1', // 子どもの 首長に 気づいた（近づく 遊びが 始まる）
  calm: 'c15b_h2', // 群れが 道を あけた（引っぱる 遊びが 始まる）
  climb: 'c15b_h3', // 首を 登った（背中へ）
  rock2: 'c15b_r2', rock3: 'c15b_r3', // のこりの 見晴らし岩に 登った
  top: 'c15b_b1', // 首の 先で、遠くを 見た
  land: 'c15b_b9', // 渡り鳥の岩に 下りた
  won: 'c15b_b2', // 大きな 鳥に 勝った（ひなに ごはんを あげる 前）
  wake: 'c15b_n1', // 相棒が 起こして しまった
  smoke: 'c15b_n2', // 煙が 見えた
};
// 見晴らし岩（名前を つける 所）: 必ず つけるのは 1つめ だけ
export const C15B_LOOK = ['look1', 'look2', 'look3'];
const LOOK_LAND = {
  look1: { kind: '岩', before: '名もない岩', ideas: ['見晴らし岩', '背のび岩', 'おーい岩', '雲さわり岩', '一休み岩', '太鼓岩', 'ぐるり岩', 'ごはん岩'] },
  look2: { kind: '岩', before: '名もない岩', ideas: ['ひるね岩', 'かめの岩', '朝日岩', 'おむすび岩', '風の岩', '滑り台岩', 'まんまる岩', 'たんこぶ岩'] },
  look3: { kind: '岩', before: '名もない岩', ideas: ['夕やけ岩', '一番星岩', 'かくれが岩', 'ぽつん岩', 'つんつん岩', '見つけた岩', '花の岩', 'おやつ岩'] },
};
for (const k of C15B_LOOK) if (!LAND[k]) { LAND[k] = LOOK_LAND[k]; PLACE_KEYS.push(k); }

export const C15B_SEA_NAME = '草の海';
export const C15B_BACK_NAME = '首長の背中の上';
export const C15B_ROCK_NAME = '渡り鳥の岩';
export const C15B_NEST_NAME = '草が倒れた丸い所';
export const C15B_CHEST_IDS = ['c15b_t1', 'c15b_t2', 'c15b_t3', 'c15b_t4', 'c15b_t5', 'c15b_t6', 'c15b_r1c', 'c15b_n1c'];
// 相棒が 鼻で 見つける、草に 埋まった 品（12。1人ずつ。拾った しるしは キャラの quests の 1つの 数 c15bDig の ビット）
export const C15B_DIG = 'c15bDig';
