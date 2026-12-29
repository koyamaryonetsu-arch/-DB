// 絵かきの ルイ（雨の日の たのまれごと・第6部 第2幕）。同じ 所・同じ 話を、べつの id・べつの 時に 出す。地図に 足す 順番に よらない ように、ここから 作る
// weather-npcs.js と 分けて ある わけ: あちらは 天気の 話（world/weather.js）まで 読むので、章の 地図から 読むと 輪に なる
import { npc } from './npc.js';
import { WXQ_FOLKS } from '../data/weather-quest.js';
export const ruiNpc = (id, show) => npc(id, WXQ_FOLKS[2].name, [50, 56], 'bard', 'wxq_rui', { show });
