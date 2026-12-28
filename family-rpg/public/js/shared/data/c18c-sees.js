// 第6部 第1章 第3幕: リーダーが 見ない まま 進まない ように する 表（物語の 係）※ ネタバレ注意。family-call-c16.js（CALLS16）と owner-sees.js から まぜる。幕が 閉じて いる 間は 空
//   need … リーダーが その場に いないと 始まらない（1・4・7・8・10〜12）・all … 町に いる 家族も 呼ぶ。形は c18b-sees.js と 同じ
import { C18C as C, PART6_C18C_OPEN } from '../maps/c18c-flags.js';
import { C18C_MARK as K } from '../maps/c18c-names.js';
import { TN, ED, SL, TT } from '../maps/c18c-spots.js';

const open = (o) => (PART6_C18C_OPEN ? o : {}), up = (p, d = 'up') => [p.x, p.y, d];
export const CALLS18C = open({
  c18c_start_event: { place: '船団の上の道', hold: 0, need: true, all: true },
  c18c_edge_event: { place: 'しおり場', hold: 0 },
  c18c_reply_event: { place: 'しおり場', at: up(ED.watch, 'down'), need: true, all: true }, // この 幕の まん中
  c18c_pier_event: { place: 'カモメ港の桟橋', hold: 0, all: true },
  c18c_foot_event: { place: '客間' },
  c18c_window_event: { place: '窓の家の前', at: up(TN.winSide), need: true, all: true }, c18c_up_event: { place: 'おかみの家の前', at: up(TN.towa), need: true },
  c18c_moth_event: { place: '帆の上の、上の方', at: up({ x: SL[2].bossStart.x, y: SL[2].bossTrig.y + 3 }) },
  c18c_tear_event: { place: '一番高い所', at: up({ x: TT.start.x, y: TT.line.y + 3 }), need: true, all: true }, // 幕の 最後
});
// 小さい 場面は、同じ 地図に いる 時だけ 待つ
export const SEES18C = open(Object.fromEntries(['room', 'talk', 'blue', 'shelf', 'floor', 'pot', 'knot', 'say', 'hill', 'answer'].map((k) => [`c18c_${k}_event`, {}])));
// 見ないで 終わった 時に、後で 見られる 場面 → 終わりに 立つ しるし（need の 場面は 見のがさない ので 不要）
export const LATER18C = open({
  c18c_room_event: K.room, c18c_blue_event: K.blue, c18c_shelf_event: K.shelf, c18c_floor_event: K.floor, c18c_talk_event: K.talk, c18c_pot_event: K.pot, c18c_knot_event: K.knot, c18c_say_event: K.say, c18c_edge_event: C.guest, c18c_pier_event: C.home, c18c_foot_event: K.foot, c18c_hill_event: K.hill, c18c_moth_event: C.moth, c18c_answer_event: K.yend,
});
