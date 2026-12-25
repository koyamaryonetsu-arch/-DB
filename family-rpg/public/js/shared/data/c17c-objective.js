// 第5部 第3章 第3幕「名前が消える朝」の 目標の 文（第159回 物語の 係）※ ネタバレ注意。c17b-objective.js から つなぐ（第2幕の あと）
import { C17C } from '../maps/c17c-flags.js';
import { left17 } from '../maps/c17c-names.js';
import { PART5_C17D_OPEN } from '../maps/c17d-flags.js';
import { objective17d } from './c17d-objective.js'; // 第3幕の あとは 第4幕

const CALL = [1, 2, 3, 4, 5, 6].map((n) => `名前を呼んで、色をもどそう（あと${n}つ）`);
export const C17C_OBJ = {
  go: '{n:camp}へ、もどってみよう',
  call6: CALL[5], call5: CALL[4], call4: CALL[3], call3: CALL[2], call2: CALL[1], call1: CALL[0],
  all: 'みんなの名前が、そろった！', // 7つ よび終わって、つぎの 場面が はじまる まで（切れた 時だけ 見える）
  rest: '海岸の上の、しましまの船へ行こう',
  song: 'つめの運び手を、止めよう',
  float: '{buddy}を、起こしに行こう！',
  act3: '星の甲板へ…（続きはアップデートで！）',
};
export const C17C_OBJ_ALL = Object.values(C17C_OBJ);
export const objective17c = (has) => {
  if (PART5_C17D_OPEN && has(C17C.act3)) return objective17d(has);
  for (const k of ['act3', 'float']) if (has(C17C[k])) return C17C_OBJ[k];
  if (has(C17C.claw)) return C17C_OBJ.float;
  if (has(C17C.song)) return C17C_OBJ.song;
  if (has(C17C.rest)) return C17C_OBJ.rest;
  if (!has(C17C.start)) return C17C_OBJ.go;
  const n = left17(has).length; return n ? C17C_OBJ[`call${n}`] : C17C_OBJ.all;
};
