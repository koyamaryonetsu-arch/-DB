// 第5部 第1章 第2幕「草の海」の 攻めの クエスト 3つの 表（第151回 物語の 係。形は quests-c15a.js と 同じ）
//   a21 首長の子と水遊び（母さん首長に 乗った あと）/ a22 スタコラドリとかけっこ（見晴らし岩の あと）/ a23 夜の草の灯り（群れを 助けた あと）
// ・遊びの 中みは world/qv-scenes-c15b2.js・話は quests-c15b-scripts.js
import { C15B, C15B_MAP } from '../maps/c15b-flags.js';
import { QV_ITEM } from './qv-items.js';

const PLACE = { part: 5, place: C15B_MAP.sea, map: C15B_MAP.sea, town: '草の海', calm: true, rect: [34, 68, 28, 28] }; // rect … 歩いて 入ると 出会いが 始まる わく（南の 入り口の まわり。物語の 行き先〈岩・群れの 広場〉は 入れない ＝ calm で 止まらない ように。ルーラの 行き先には しない）
export const QV_MEET_C15B = [
  {
    id: 'a21', ...PLACE, name: '首長の子と水遊び', need: C15B.back, wait: C15B.back,
    who: 'チズ', npc: 'qv_a21_host', sprite: 'c15_chizu', spot: [28, 32],
    cond: '首長の背中で一日を過ごしたあと、草の海に入る（第5部第1章第2幕）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 10000, title: '虹のかけっこ名人' },
    text: () => '首長の広場で、首長の子と水遊びをしよう',
    find: () => null,
  },
  {
    id: 'a22', ...PLACE, name: 'スタコラドリとかけっこ', need: C15B.view, wait: C15B.view,
    who: 'スタコラドリ', npc: 'qv_a22_host', sprite: 'mon:c15b_ostrich', spot: [47, 73],
    cond: '見晴らし岩に登ったあと、草の海に入る（第5部第1章第2幕）',
    reward: { vehicle: 'sr_dash_bird', items: [[QV_ITEM.jobSeed, 2]], gold: 10000, title: '草の海の風' },
    text: () => '南の空き地のスタコラドリと、かけっこをしよう',
    find: () => null,
  },
  {
    id: 'a23', ...PLACE, name: '夜の草の灯り', need: C15B.herd, wait: C15B.herd,
    who: '見習い船員モヤイ', npc: 'qv_a23_host', sprite: 'sailor', spot: [31, 69],
    cond: '子どもの首長を助けたあと、草の海に入る（第5部第1章第2幕）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 10000, title: '草の海の灯台守' },
    text: () => '見晴らし岩で夜を待って、光る虫を集めよう',
    find: () => null,
  },
];
