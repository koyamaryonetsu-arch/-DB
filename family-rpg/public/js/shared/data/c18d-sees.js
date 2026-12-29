// 第6部 第1章 第4幕: リーダーが 見ない まま 進まない ように する 表（物語の 係）※ ネタバレ注意。family-call-c16.js（CALLS16）と owner-sees.js から まぜる。幕が 閉じて いる 間は 空
//   need … リーダーが その場に いないと 始まらない（1・4・7・10〜13・題の 後・より道2の 夜）・all … 町に いる 家族も 呼ぶ。形は c18c-sees.js と 同じ
//   三軒の 戸（2-1〜2-3）は 手分けして 進む: 呼ばない・待たない。見なかった リーダーは 後で 見られる（LATER18D）
import { C18D as C, PART6_C18D_OPEN } from '../maps/c18d-flags.js';
import { C18D_MARK as K } from '../maps/c18d-names.js';
import { C18C_MAP } from '../maps/c18c-flags.js';
import { TN, ED, FN, TK, UR } from '../maps/c18d-spots.js';

const open = (o) => (PART6_C18D_OPEN ? o : {}), up = (p, d = 'up') => [p.x, p.y, d];
export const CALLS18D = open({
  c18d_start_event: { place: 'おかみの家の前', hold: 0, need: true, all: true },
  c18d_walk_event: { place: '帆の下の町', all: true },
  c18d_hiroba_event: { place: '町の広場', at: up({ x: TN.stage.x + 8, y: TN.stage.y - 2 }, 'down'), need: true, all: true }, // この 幕の まん中
  c18d_kari_event: { place: '森の三階', at: up({ x: FN[2].bossStart.x, y: FN[2].bossTrig.y + 3 }) },
  c18d_su_event: { place: '森の奥の、丸い空き地', at: up({ x: FN[2].nestStart.x, y: FN[2].trig.y + 2 }), need: true, all: true },
  c18d_iki_event: { place: '幹の、一番上', at: up({ x: TK[1].bossStart.x, y: TK[1].bossTrig.y + 1 }) },
  c18d_uro_event: { place: '幹の、一番上', at: up(UR.stop), need: true, all: true }, // 幕の 最後
  // 10 の 後で 止まった 時の つづき: トワ・ハルカに 話して 始まる（線は ない。その場で 待つ）
  c18d_hari_event: { place: 'うろ', hold: 0, need: true, all: true }, c18d_shima_event: { place: 'うろ', hold: 0, need: true, all: true }, c18d_robo_event: { place: 'うろ', hold: 0, need: true, all: true },
  c18d_oruka_event: { place: 'ただいま号の丘', hold: 0, need: true, all: true },
  c18d_tabi_event: { place: 'しおり場', at: up(ED.watch, 'down'), need: true, all: true },
});
// 小さい 場面は、同じ 地図に いる 時だけ 待つ
export const SEES18D = open({ ...Object.fromEntries(['deru', 'mori', 'seat', 'miki', 'leaf', 'words', 'twig'].map((k) => [`c18d_${k}_event`, {}])), c18d_tsugi: {} });
// 見ないで 終わった 時に、後で 見られる 場面 → 終わりに 立つ しるし（need の 場面は 見のがさない ので 不要）
export const LATER18D = open({
  c18d_da_event: K.ha, c18d_db_event: K.hb, c18d_dc_event: K.hc, c18d_walk_event: C.doors, c18d_deru_event: C.told, c18d_mori_event: K.mori, c18d_seat_event: K.seat, c18d_kari_event: C.kari,
  c18d_miki_event: K.eight, c18d_leaf_event: K.ha1, c18d_words_event: K.words, c18d_tsugi: K.tsugi, c18d_twig_event: K.twig, c18d_iki_event: C.iki,
});
// 手分けの 場面（待たない・呼ばない）を、後で 見られる 地図
export const LATER_AT18D = open(Object.fromEntries(['a', 'b', 'c'].map((k) => [`c18d_d${k}_event`, C18C_MAP.town])));
