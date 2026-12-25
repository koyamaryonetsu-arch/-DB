// 第5部 第3章 第2幕「ねむる卵の船」の 小さな しるし・名前（第159回 物語の 係）※ ネタバレ注意。フラグ・id は セーブに のこるので かえない
import { PART5_C17C_OPEN, C17C_HOME } from './c17c-flags.js';
import { C17A_MAP } from './c17a-flags.js';
export const C17B_MARK = {
  seen: 'c17b_m1', // カゾエールに 会った（もう 一度の 時は 短い 話）
  won: 'c17b_m2', // カゾエールの 戦いが おわった（とちゅうで 切れても ここから）
  out: 'c17b_m3', // みんなが 走りぬけた（白い 空の 場面の 前で 切れても ここから）
};
// ご先祖当て: ゆりかごの 番号 → 答え（影の 絵 c17bx_sh_…）。3つの 影は 左・真ん中・右
export const GUESS17B = [
  { n: 1, mark: 'c17b_a1', ans: 'neck', show: ['dorodon', 'neck', 'mofu'] },
  { n: 256, mark: 'c17b_a2', ans: 'dorodon', show: ['king', 'neck', 'dorodon'] },
  { n: 640, mark: 'c17b_a3', ans: 'king', show: ['king', 'mofu', 'neck'] },
  { n: 901, mark: 'c17b_a4', ans: 'mofu', show: ['dorodon', 'mofu', 'king'] },
];
export const C17B_CHEST_IDS = ['c17b_b1', 'c17b_b2', 'c17b_b3', 'c17b_b4', 'c17b_b5'];
export const C17B_CRADLE_NAME = 'ゆりかごの間', C17B_GARDEN_NAME = '船の庭', C17B_PAST_NAME = '昔の海岸';
export const KAZO17 = 'カゾエール', SHIP17 = '船の声';
// 白い 空: 第2幕の あとは 鉄の 森の 中だけ。ほかの 第5部の 土地は、第3幕の 旗が 開いて いる 時だけ（今の 土地の 空は かえない）
export const white17 = (map, has, openC = PART5_C17C_OPEN) => !!map && has('c17_act2') && !has(C17C_HOME) && (map.id === C17A_MAP.iron || (!!openC && !!map.c15 && !map.under16 && !map.indoor));
