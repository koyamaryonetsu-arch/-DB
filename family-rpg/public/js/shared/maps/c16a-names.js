// 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」の 小さな しるし・名前（第156回 物語の 係）※ ネタバレ注意。フラグ・id は セーブに のこるので かえない
import { C16A } from './c16a-flags.js';
import { LAND, PLACE_KEYS } from '../land-names.js';
export { C16A };
// この 幕で 名前を つける 所（1つ）: 左が 夏・右が 冬の 谷
if (!LAND.valley1) { LAND.valley1 = { kind: '谷', before: '名もない谷', ideas: ['はんぶんこの谷', '夏と冬の谷', 'おとなりの谷', 'ぽかひやの谷', 'くしゃみの谷', '左右の谷', 'まんなかの谷', 'いい湯の谷'] }; PLACE_KEYS.push('valley1'); }
export const C16A_CHEST_IDS = ['c16a_r1', 'c16a_r2', 'c16a_v1', 'c16a_v2', 'c16a_v3', 'c16a_v4', 'c16a_k1', 'c16a_k2', 'c16a_k3', 'c16a_n1', 'c16a_n2'];
export const C16A_MARK = {
  hot: 'c16a_m1', // 左の 風で くしゃみ
  cold: 'c16a_m2', // 右の 風で くしゃみ
  dig: 'c16a_m3', // 湯の 出る 所を ほり当てた
  red: 'c16a_m4', // 赤い 川の せきを 開けた
  blue: 'c16a_m5', // 青い 川の せきを 開けた
  won: 'c16a_m6', // ノボセが すっきりした（とちゅうで 切れても ここから）
  night: 'c16a_m7', // 湯の 夜の 場面が おわった（とちゅうで 切れたら、夜の はじめから）
};
export const C16A_SHOP = 'c16a_stall'; // 谷の 野営地の 店（ドコの 店番）
export const C16A_ROAD_NAME = '北への道', C16A_CAVE_NAME = '湯気の洞窟';
