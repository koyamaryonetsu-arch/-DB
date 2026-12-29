// 第6部 第2章 第1幕: リーダーが 見ない まま 進まない ように する 表（物語の 係。形は c18d-sees.js と 同じ）※ ネタバレ注意。幕が 閉じて いる 間は 空
//   need … リーダーが その場に いないと 始まらない（0・1・3-4・3-5〜3-10・4-3〜4-5・4-6〜4-11・6）・all … 町に いる 家族も 呼ぶ。ほかは 近くの 人だけで 始まる
import { PART6_C19A_OPEN, C19A as C, C19A_MAP as W } from '../maps/c19a-flags.js';
import { C19A_MARK as K } from '../maps/c19a-names.js';
import { C19A_POS as P } from '../maps/c19a-rows.js';

const open = (o) => (PART6_C19A_OPEN ? o : {}), T2 = P[W.t2], T3 = P[W.t3], A2 = P[W.a2], A3 = P[W.a3];
export const CALLS19A = open({
  c19a_start0_event: { place: 'うろ', hold: 0, need: true, all: true },
  c19a_start_event: { place: '町の下の船着き場', hold: 0, need: true, all: true },
  c19a_kadan_event: { place: '花壇のある、森の中', at: [T2.south[0].x, T2.arrive.y, 'up'], need: true, all: true }, c19a_kyou_event: { place: '花壇のある、森の中', at: [T2.south[0].x, T2.arrive.y, 'up'], need: true, all: true },
  c19a_neko_event: { place: '森の一番奥', at: [T3.bossStart.x, T3.bossTrig.y + 3, 'up'], need: true, all: true },
  c19a_hara_event: { place: '雨の段の、大きな船', at: [A2.arrive.x, A2.arrive.y, 'up'], need: true, all: true }, c19a_hi_event: { place: '雨の段の、大きな船', at: [A2.arrive.x, A2.arrive.y, 'up'], need: true, all: true },
  c19a_naga_event: { place: '一番上の段', at: [A3.bossTrig.x + 3, A3.bossTrig.y + 1, 'up'], need: true, all: true }, // 幕の まん中
  c19a_kaeri_event: { place: '船着き場への帰り道', hold: 0, need: true, all: true }, // 幕の 最後
});
export const SEES19A = open(Object.fromEntries(['umi', 'hama', 'tsuchi', 'fuusen', 'ame', 'ha'].map((k) => [`c19a_${k}_event`, {}]))); // 小さい 場面: 同じ 地図に いる 時だけ 待つ
export const LATER19A = open({ c19a_umi_event: K.umi, c19a_hama_event: K.t1, c19a_tsuchi_event: K.t2, c19a_fuusen_event: K.t3, c19a_ame_event: K.a1, c19a_ha_event: K.a2 });
void C;
