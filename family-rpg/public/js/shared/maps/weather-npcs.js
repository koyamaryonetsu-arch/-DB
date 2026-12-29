// 第143回: 天気の 人（天気を 当てる 人 4人・雨の日の たのまれごとの 人）。せりふは data/weather-talk.js・data/weather-quest.js
import { npc } from './npc.js';
import { C9A } from './c9a-flags.js';
import { TELLERS } from '../data/weather-talk.js';
import { WXQ, WXQ_FOLKS } from '../data/weather-quest.js';

const RUI = ['wxq_rui', WXQ_FOLKS[2].name, [50, 56], 'bard', 'wxq_rui'];
// 絵かきの ルイ（同じ 所・同じ 話）を、べつの id・べつの 時に 出す（第6部 第2幕）。地図に 足す 順番に よらない ように、もとの 表から 作る
export const ruiNpc = (id, show) => npc(id, ...RUI.slice(1), { show });
export const WEATHER_NPCS = {
  overworld: [
    npc('wx_teller1', TELLERS.wx_teller1, [49, 39], 'onsen_granny', 'wx_teller1'),
    npc('wx_teller3', TELLERS.wx_teller3, [20, 102], 'c8b_gullgirl', 'wx_teller3', { show: { all: [C9A.starfall] } }),
    // 雨の日だけ 出て くる（'@rain'）。受けた あとは 天気が かわっても いる
    npc('wxq_chiko', WXQ.who, [52, 41], 'c7s_girl', 'wxq_chiko', { show: { all: ['c1_clear', '@rain'], not: [WXQ.on, WXQ.done] } }),
    npc('wxq_chiko2', WXQ.who, [52, 41], 'c7s_girl', 'wxq_chiko', { show: { all: [WXQ.on] } }),
    npc('wxq_yone', WXQ_FOLKS[0].name, [38, 40], 'oldman', 'wxq_yone', { show: { all: [WXQ.on] } }),
    npc('wxq_nana', WXQ_FOLKS[1].name, [70, 49], 'c7_girl', 'wxq_nana', { show: { all: [WXQ.on] } }),
    npc(...RUI, { show: { all: [WXQ.on] } }),
  ],
  c7_field: [npc('wx_teller2', TELLERS.wx_teller2, [45, 94], 'woman', 'wx_teller2')],
  c12c_capital: [npc('wx_teller4', TELLERS.wx_teller4, [12, 17], 'onsen_granny', 'wx_teller4')],
};
export function attachWeather(maps) {
  for (const [id, list] of Object.entries(WEATHER_NPCS)) maps[id]?.npcs.push(...list);
}
