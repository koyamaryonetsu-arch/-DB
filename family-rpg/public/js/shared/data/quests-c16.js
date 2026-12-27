// 第5部 第2章「燃える氷」の 攻めの クエスト 2つの 表（第158回。形は quests-c15b.js と 同じ）
//   a27 溶岩すべり大会（火の 山の 主の あと）/ a28 氷の中の昔話（氷の 山の 主の あと）
// ・遊びの 中みは world/qv-scenes-c16side.js・話は quests-c16-scripts.js
import { C16B, C16B_MAP } from '../maps/c16b-flags.js';
import { C16C, C16C_MAP } from '../maps/c16c-flags.js';
import { QV_ITEM } from './qv-items.js';

export const QV_MEET_C16B = [
  {
    id: 'a27', part: 5, place: C16B_MAP.river, map: C16B_MAP.river, town: '火の山の川', calm: true, rect: [12, 60, 20, 10], // 南の 入口の まわり（物語の 行き先〈川の 岸・主の 広間〉は 入れない）
    name: '溶岩すべり大会', need: C16B.act2, wait: C16B.act2,
    who: '溶岩ガメのツルリ', npc: 'qv_a27_host', sprite: 'c16b_turtle', spot: [17, 62],
    cond: '火の山の主が元気になったあと、火の山の川に入る（第5部第2章第2幕）',
    reward: { vehicle: 'sr_lava_board', items: [[QV_ITEM.jobSeed, 2]], gold: 11000, title: '溶岩すべりの名人' },
    text: () => '溶岩ガメのツルリと、川をすべろう',
    find: () => null,
  },
];
export const QV_MEET_C16C = [
  {
    id: 'a28', part: 5, place: C16C_MAP.cave, map: C16C_MAP.cave, town: '息の文字の洞窟', calm: true, rect: [34, 38, 14, 9], // 昔の 生き物の かべの 部屋
    name: '氷の中の昔話', need: C16C.act3, wait: C16C.act3,
    who: 'チズ', npc: 'qv_a28_host', sprite: 'c15_chizu', spot: [37, 43],
    cond: '氷の山の主とあいさつしたあと、洞窟の東の部屋に入る（第5部第2章第3幕）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 11000, title: '氷の昔話の聞き手' },
    text: (p, b) => `氷の中のかげが何の生き物か、当てよう ${[1, 2, 4, 8, 16].filter((k) => b & k).length}/5`,
    find: () => null,
  },
];
