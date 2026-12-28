// 第6部 第1章 第2幕: リーダーが 見ない まま 進まない ように する 表（物語の 係）※ ネタバレ注意。family-call-c16.js（CALLS16）と owner-sees.js から まぜる。幕が 閉じて いる 間は 空
//   need … リーダーが その場に いないと 始まらない（4 呼ぶ・8 ボス・9〜10 たな・11 灯。見のがす ことが ない）・all … 町に いる 家族も 呼ぶ
import { C18B as B, C18B_MAP as W, PART6_C18B_OPEN } from '../maps/c18b-flags.js';
import { C18B_MARK as K } from '../maps/c18b-names.js';
import { questNow18b } from './story-c18b-side.js';

const open = (o) => (PART6_C18B_OPEN ? o : {});
export const CALLS18B = open({
  c18b_start_event: { place: '船の山の頂', hold: 0 },
  c18b_tsuna_event: { place: '船団の一番下', at: [10, 26, 'up'] },
  c18b_house_event: { place: '札の家', at: (s) => (s.map === W.r3 ? [17, 8, 'up'] : null) },
  c18b_call_event: { place: 'カモメ港の桟橋', hold: 0, need: true, all: true }, // この 幕の 顔
  c18b_kite_event: { place: 'カモメ港の桟橋', hold: 0 },
  c18b_window_event: { place: '札の家' }, c18b_moon_event: { place: 'びんの山の入口' },
  c18b_top_event: { place: 'びんの山の上', at: [22, 24, 'up'], need: true }, c18b_shelf_event: { place: '上のたな', need: true },
  c18b_home_event: { place: '札の家の前', at: (s) => (s.map === W.shelf ? [5, 14, 'left'] : s.map === W.r3 ? [17, 8, 'up'] : [14, 8, 'up']), need: true, all: true }, // 幕の 最後
});
// 小さい 場面は、同じ 地図に いる 時だけ 待つ。前からの 人の より道は、その 場面が 始まる 時だけ（scene。ふだんの 用事は 今までどおり）
const side = (id, place) => [id, { place, hold: 0, scene: true, free: (x) => !questNow18b(id)(x) }];
export const SEES18B = open({
  c18b_r1_event: {}, c18b_r2_event: {},
  ...Object.fromEntries([side('fq_galley_v1', 'オルカの工房の桟橋'), side('c8rd_last_host', 'ホシフル村'), side('elder', 'ホシフル村'), side('c17d_x_uki', '海岸'), side('c17d_x_cap', '海岸'), side('wxq_rui', 'ルミナの町'), side('fq_ball_kid2', 'カモメ港の砂浜')]),
});
// 見ないで 終わった 時に、後で 見られる 場面 → 終わりに 立つ しるし（need の 場面は 見のがさない ので 不要）
export const LATER18B = open({ c18b_start_event: B.start, c18b_r1_event: K.ship, c18b_r2_event: K.wash, c18b_tsuna_event: B.rope, c18b_house_event: B.kuga, c18b_kite_event: K.flown, c18b_window_event: B.kite, c18b_moon_event: K.moon });
