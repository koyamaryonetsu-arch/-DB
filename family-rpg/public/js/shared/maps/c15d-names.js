// 第5部 第1章 第4幕「大あごの王」の 小さな しるし・名前（第154回 物語の 係）※ ネタバレ注意。フラグ・id は セーブに のこるので かえない
import { C15D } from './c15d-flags.js';
import { LAND, PLACE_KEYS } from '../land-names.js';
export { C15D };
// この 幕で 名前を つける 所（1つ）: 相棒の 背中で 着いた 丘
if (!LAND.hill1) { LAND.hill1 = { kind: '丘', before: '名もない丘', ideas: ['朝日の丘', '一番星の丘', '風の丘', '走った丘', 'おにぎりの丘', '背中の丘', 'ただいまの丘', '全部見える丘'] }; PLACE_KEYS.push('hill1'); }
export const C15D_CHEST_IDS = ['c15d_b1', 'c15d_b2', 'c15d_b3', 'c15d_b4', 'c15d_b5', 'c15d_b6', 'c15d_d1', 'c15d_d2'];
export const C15D_MARK = {
  gate: 'c15d_m1', // 骨の 門を くぐった
  road: 'c15d_m2', // 足音の 道に 来た（はじめて 足音を 聞いた）
  ship: 'c15d_m3', // 船団に 会った（箱の 中を 見る 前）
  pack: 'c15d_m4', // カゲバシリの 長に 勝った
  roar: 'c15d_m5', // 相棒が ほえた（戦いの あと。とちゅうで 切れても ここから）
  kneel: 'c15d_m6', // 王が 頭を 下げた
  up: 'c15d_m7', // 相棒の 背中に 乗った（朝）
  goal: 'c15d_m8', // 丘に 着いた
};
// 丘から 章の おわりまでの 話を、リーダーが 見のがした（quests.c15dMiss に どこから。story-c15d.js の note）
export const C15D_MISSED = 'c15d_missed';
// 相棒の くら（1人 1つ。quests.c15dSad に 番号）
export const SADDLES = [null, { id: 'c15_buddy_ride', name: '赤いくら', art: 'c15dx_sad_1' }, { id: 'c15_buddy_ride_ao', name: '青いくら', art: 'c15dx_sad_2' }, { id: 'c15_buddy_ride_mi', name: '緑のくら', art: 'c15dx_sad_3' }];
export const saddleOf = (c) => SADDLES[Number(c?.quests?.c15dSad) || 0]?.id || null;
export const C15D_BONE_NAME = '骨の谷', C15D_ROAD_NAME = '足音の道', C15D_DEEP_NAME = '谷の奥', C15D_RUN_NAME = '朝の草の海';
