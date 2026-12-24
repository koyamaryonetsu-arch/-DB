// 第5部 第1章 第1幕の 攻めの クエストの 人と しらべる 所（第150回 物語の 係。maps/quests-v2.js の QV_NPCS に まぜる。幕が 開いて いる 間だけ）
import { C15A, C15A_MAP } from './c15a-flags.js';
import { qvFlag } from '../data/quests-v2.js';
import { a11Seen } from '../data/quests-c15a.js';

const B = C15A_MAP.beach, G = C15A_MAP.grass;
const on = (id, more = {}) => ({ all: [qvFlag.on(id), ...(more.all || [])], ...(more.not ? { not: more.not } : {}) });
const track = (k) => on('a11', k > 1 ? { all: [a11Seen(k - 1)] } : {});
const GLINT = 'mon:c9ad_glint', soft = { solid: false };
export const C15A_QV_NPCS = [
  // a11 小さな 足跡（野営地の 東 → 草の 方 → 巣）
  [B, 'qv_a11_t1', '小さな足跡', 'c15ax_track', 'qv_a11_t1', 56, 37, { show: track(1), ...soft }],
  [B, 'qv_a11_t2', '小さな足跡', 'c15ax_track', 'qv_a11_t2', 62, 33, { show: track(2), ...soft }],
  [B, 'qv_a11_t3', '小さな足跡', 'c15ax_track', 'qv_a11_t3', 68, 29, { show: track(3), ...soft }],
  [B, 'qv_a11_nest', '草の中の声', 'mon:c15a_runner', 'qv_a11_nest', 74, 32, { show: track(4) }],
  // a12 草の 海の 大足跡（西の 足跡の かかと → つま先 / → 東の 足跡の かかと）
  [G, 'qv_a12_heel', '大足跡のかかと', GLINT, 'qv_a12_heel', 28, 29, { show: on('a12'), ...soft }],
  [G, 'qv_a12_toe', '大足跡のつま先', GLINT, 'qv_a12_toe', 21, 28, { show: on('a12'), ...soft }],
  [G, 'qv_a12_next', '次の足跡のかかと', GLINT, 'qv_a12_next', 60, 34, { show: on('a12'), ...soft }],
  // a13 当番表の 材料・兄弟の かたほう
  [B, 'qv_a13_leaf', '大きな葉っぱ', GLINT, 'qv_a13_leaf', 66, 24, { show: on('a13'), ...soft }],
  [B, 'qv_a13_coal', 'たき火の炭', GLINT, 'qv_a13_coal', 33, 40, { show: on('a13'), ...soft }],
  [B, 'qv_a13_vine', '草のつる', GLINT, 'qv_a13_vine', 57, 45, { show: on('a13'), ...soft }],
  [B, 'qv_a13_pachi', 'カニのパチ', 'mon:c15a_twin2', 'qv_a13_pachi', 36, 45, { show: { all: [C15A.mid] } }],
];
