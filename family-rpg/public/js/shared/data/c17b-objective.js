// 第5部 第3章 第2幕「ねむる卵の船」の 目標の 文（第159回 物語の 係）※ ネタバレ注意。c17a-objective.js から つなぐ（第1幕の あと）
import { C17B } from '../maps/c17b-flags.js';
import { PART5_C17C_OPEN } from '../maps/c17c-flags.js';
import { objective17c } from './c17c-objective.js'; // 第2幕の あとは 第3幕

export const C17B_OBJ = {
  go: '{n:keeper}と、奥の戸へ行こう',
  found: 'ゆりかごのご先祖を、当ててみよう',
  guess: '一番奥の、暗いゆりかごへ行こう',
  last: '{n:keeper}の後を、追いかけよう',
  yard: '庭の奥の、低い月にさわろう',
  voice: '数え係に、ゆっくり寝てもらおう',
  calm: '鉄の森まで、走ろう！',
  act2: '白い空の下へ…（続きはアップデートで！）',
};
export const C17B_OBJ_ALL = Object.values(C17B_OBJ);
const ORDER = ['act2', 'calm', 'voice', 'yard', 'last', 'guess', 'found'];
export const objective17b = (has) => (PART5_C17C_OPEN && has(C17B.act2) ? objective17c(has) : own17b(has));
export const own17b = (has) => C17B_OBJ[ORDER.find((k) => has(C17B[k])) || 'go'];
