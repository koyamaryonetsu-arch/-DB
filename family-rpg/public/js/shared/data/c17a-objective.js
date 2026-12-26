// 第5部 第3章 第1幕「とびらの中」の 目標の 文（第159回 物語の 係）※ ネタバレ注意。c16d-objective.js から つなぐ（第2章 第4幕の あと）
import { C17A } from '../maps/c17a-flags.js';
import { C17A_MARK } from '../maps/c17a-names.js';
import { PART5_C17B_OPEN } from '../maps/c17b-flags.js';
import { objective17b } from './c17b-objective.js'; // 第1幕の あとは 第2幕

export const C17A_OBJ = {
  go: 'とびらを、もう一度たたいてみよう',
  start: '鉄の森を、奥へ進もう',
  round: 'ねむるロボットに、毛布をかけよう',
  blanket: 'きゅっ、きゅっ、という音の方へ行こう',
  pika: '{n:keeper}の部屋へ、行ってみよう',
  tuck: '{n:keeper}に、毛布をかけよう',
  act1: '奥の戸の向こうは…（続きはアップデートで！）',
};
export const C17A_OBJ_ALL = Object.values(C17A_OBJ);
const ORDER = [[C17A.act1, 'act1'], [C17A_MARK.told, 'tuck'], [C17A.pika, 'pika'], [C17A.blanket, 'blanket'], [C17A.round, 'round'], [C17A.start, 'start']];
export const objective17a = (has) => (PART5_C17B_OPEN && has(C17A.act1) ? objective17b(has) : own17a(has));
export const own17a = (has) => C17A_OBJ[ORDER.find(([f]) => has(f))?.[1] || 'go'];
