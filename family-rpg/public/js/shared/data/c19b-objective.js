// 第6部 第2章 第2幕「残った音」の 目標の 文（物語の 係）※ ネタバレ注意。c19a-objective.js から つなぐ（第1幕の 題の あと）
//   音の 島と 夕けむりの 島は どちらが 先でも よい。両方に 手を 付けて いる 時は、進んで いる 方
import { C19B } from '../maps/c19b-flags.js';
import { C19B_MARK as K } from '../maps/c19b-names.js';

export const C19B_OBJ = {
  go: '食堂のトワに、会おう',
  asa: 'もやの海へ、こぎ出そう',
  moya: '二本のしわの、来る方へ',
  oto: '音のする、しわの方へ', oto1: '塩の原の奥へ、行こう', oto2: '原の、一番低い所へ',
  kemuri: '夕飯の匂いの方へ', kemuri1: '明かりのついた、一けんへ', kemuri2: '一番古い、えんとつの下へ',
  both: '根の海へ、もどろう',
  act2: '下がり始めた、帆を見に（続きはアップデートで！）',
};
export const C19B_OBJ_ALL = Object.values(C19B_OBJ);
export function objective19b(has) {
  const O = C19B_OBJ; if (has(C19B.act2)) return O.act2;
  if (!has(C19B.start)) return has(K.asa) ? O.asa : O.go;
  const od = has(C19B.oto), kd = has(C19B.kemuri); if (od && kd) return O.both;
  const o = has(K.o4) ? 2 : has(K.o1) ? 1 : 0, k = has(K.k4) ? 2 : has(K.k1) ? 1 : 0; // それぞれの 島で どこまで
  if (od || (!kd && k > o)) return [O.kemuri, O.kemuri1, O.kemuri2][k];
  if (kd || o > k) return [O.oto, O.oto1, O.oto2][o];
  return has(K.moya) ? O.moya : O.asa;
}
