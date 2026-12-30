// 第6部 第2章 第2幕: リーダーが 見ない まま 進まない ように する 表（物語の 係。形は c19a-sees.js と 同じ）※ ネタバレ注意。幕が 閉じて いる 間は 空
//   need … リーダーが その場に いないと 始まらない（0・1-1・3-1〜3-3・4・6・7・9）・all … 町に いる 家族も 呼ぶ。ほかは 近くの 人だけで 始まる
import { PART6_C19B_OPEN, C19B as C, C19B_MAP as W } from '../maps/c19b-flags.js';
import { C19B_MARK as K } from '../maps/c19b-names.js';
import { C19B_POS as P } from '../maps/c19b-rows.js';

const open = (o) => (PART6_C19B_OPEN ? o : {}), O2 = P[W.o2], O3 = P[W.o3], K2 = P[W.k2], K3 = P[W.k3], big = { need: true, all: true };
export const CALLS19B = open({
  c19b_start0_event: { place: '帆の下の町の食堂', hold: 0, ...big },
  c19b_start_event: { place: '町の下の船着き場', hold: 0, ...big },
  c19b_ishi_event: { place: '塩の原の、大きな結晶の前', at: [O2.arrive.x, O2.yuka.y + 4, 'up'], ...big },
  c19b_nari_event: { place: '塩の原の、一番低い所', at: [O3.bossStart.x, O3.bossTrig.y + 3, 'up'], ...big },
  c19b_yado_event: { place: '明かりのついた宿', at: [K2.out.x, K2.out.y + 2, 'up'], ...big },
  c19b_kusu_event: { place: '一番古いえんとつの下', at: [K3.bossTrig.x + 3, K3.start.y, 'left'], ...big },
  c19b_iki_event: { place: '船着き場への帰り道', hold: 0, ...big }, // 幕の 最後
});
export const SEES19B = open({
  c19b_t_touji: { place: '明かりのついた宿', hold: 0, talk: true, ownerOnly: false, ...big }, // 話して 始まる より道2 の 間だけ（storyIf。四晩を リーダーが 見のがさない）
  ...Object.fromEntries(['moya', 'oto', 'te', 'ashi', 'kem', 'fuigo'].map((k) => [`c19b_${k}_event`, {}]).concat(['hadashi', 'shio', 'kago'].map((k) => [`c19b_t_${k}`, {}]))) }); // 小さい 場面: 同じ 地図に いる 時だけ 待つ
export const LATER19B = open({ c19b_moya_event: K.moya, c19b_oto_event: K.o1, c19b_te_event: K.o2, c19b_ashi_event: K.o3, c19b_kem_event: K.k1, c19b_fuigo_event: K.k2 });
