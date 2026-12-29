// 第6部 第2章 第1幕「根の海」の 目標の 文（物語の 係）※ ネタバレ注意。c18d-objective.js から つなぐ（第1章の 題の あと）
//   種の 島と 雨の 島は どちらが 先でも よい。両方に 手を 付けて いる 時は、進んで いる 方
import { C19A } from '../maps/c19a-flags.js';
import { C19A_MARK as K } from '../maps/c19a-names.js';
import { PART6_C19B_OPEN } from '../maps/c19b-flags.js';
import { objective19b } from './c19b-objective.js'; // 題の あとは 第2幕

export const C19A_OBJ = {
  go: 'うろのハルカに、会おう',
  neta: '町の下の、船着き場へ',
  start: '根の先の島へ、こいで行こう',
  umi: '見えている、二つの島へ',
  tane: 'いろんな色の島へ', tane1: '島の奥へ、行こう', tane2: '根の穴を、見に行こう',
  ame: '雨の降る島へ', ame1: 'さかさの船へ、行こう', ame2: '一番上の段へ、上がろう',
  both: '町へ、もどろう',
  act1: 'もやの向こうの島へ（続きはアップデートで！）',
};
export const C19A_OBJ_ALL = Object.values(C19A_OBJ);
export function objective19a(has) {
  const O = C19A_OBJ; if (has(C19A.act1)) return PART6_C19B_OPEN ? objective19b(has) : O.act1;
  if (!has(C19A.start)) return has(K.neta) ? O.neta : O.go;
  const td = has(C19A.tane), ad = has(C19A.ame); if (td && ad) return O.both;
  const t = has(K.t5) ? 2 : has(K.t1) ? 1 : 0, a = has(K.a3) ? 2 : has(K.a1) ? 1 : 0; // それぞれの 島で どこまで
  if (td || (!ad && a > t)) return [O.ame, O.ame1, O.ame2][a];
  if (ad || t > a) return [O.tane, O.tane1, O.tane2][t];
  return has(K.umi) ? O.umi : O.start;
}
