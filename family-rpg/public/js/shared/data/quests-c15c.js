// 第5部 第1章 第3幕「ドンドコ村」の クエスト 3つの 表（第153回 物語の 係。形は quests-c15b.js と 同じ）
//   a24 太鼓のセッション（食べっこの あと）/ a25 木の上のかくれんぼ（食べっこの あと）/ a26 ほかほか出前（会社員の 系統の 人）
// ・遊びの 中みは world/qv-scenes-c15c4.js・話は quests-c15c-scripts.js
import { C15C, C15C_MAP } from '../maps/c15c-flags.js';
import { QV_ITEM } from './qv-items.js';

const PLACE = { part: 5, place: C15C_MAP.village, map: C15C_MAP.village, town: '太鼓の村', calm: true, rect: [38, 30, 9, 14] }; // rect … 歩いて 入ると 出会いが 始まる わく（密林からの 東の 道。物語の 行き先〈大太鼓・東の 出口〉は 入れない ＝ calm で 止まらない ように。ルーラの 行き先には しない）
export const QV_MEET_C15C = [
  {
    id: 'a24', ...PLACE, name: '太鼓のセッション', need: C15C.feast, wait: C15C.feast,
    who: 'トトドン', npc: 'qv_a24_host', sprite: 'c15c_masterb', spot: [20, 35],
    cond: '食べっこのお祝いのあと、太鼓の村に入る（第5部第1章第3幕）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 10000, title: '村一番の太鼓たたき' },
    text: () => '広場のトトドンと、太鼓のセッションをしよう',
    find: () => null,
  },
  {
    id: 'a25', ...PLACE, name: '木の上のかくれんぼ', need: C15C.feast, wait: C15C.feast,
    who: 'ユメドコ', npc: 'qv_a25_host', sprite: 'c15c_nurseb', spot: [14, 41],
    cond: '食べっこのお祝いのあと、太鼓の村に入る（第5部第1章第3幕）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 10000, title: 'かくれんぼ名人' },
    text: () => '村にかくれた子どもたちを、六人見つけよう',
    find: () => null,
  },
  {
    id: 'a26', ...PLACE, name: 'ナベドンの、ほかほか出前', need: C15C.feast, wait: C15C.feast, roots: ['salaryman'], job: '会社員',
    who: 'ナベドン', npc: 'qv_a26_host', sprite: 'c15c_cookb', spot: [29, 47],
    cond: '会社員の系統の人がパーティーにいて、太鼓の村に入る（第5部第1章第3幕で、食べっこのお祝いのあと）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 8000, title: '段取りの達人' },
    text: () => '冷めないうちに、料理を六人へ届けよう',
    find: () => null,
  },
];
