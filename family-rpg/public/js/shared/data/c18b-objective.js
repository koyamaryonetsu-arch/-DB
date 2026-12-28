// 第6部 第1章 第2幕「びんの山」の 目標の 文（物語の 係）※ ネタバレ注意。c18a-objective.js から つなぐ（第1幕の 題の あと）
//   ここは 下じき。文は 台本（docs/part6/serifu-c18b.txt）が 決まってから 入れ直す
import { C18B } from '../maps/c18b-flags.js';
import { C18B_MARK as K } from '../maps/c18b-names.js';
import { PART6_C18C_OPEN } from '../maps/c18c-flags.js';
import { objective18c } from './c18c-objective.js'; // 題の あとは 第3幕

export const C18B_OBJ = {
  go: 'ハルカに、ついて行こう',
  start: '宙づりの船を、渡ろう',
  rope: '谷の先の、小さな家へ行こう',
  kuga: 'カモメ港へ、知らせに行こう',
  call: '桟橋の家族と、話そう',
  flown: '札の家へ、もどろう',
  kite: 'びんの山を、登ろう',
  eater: '山の上の、たなを見よう',
  shelf: '札の家へ、帰ろう',
  act2: 'おかみに、会いに行こう（続きはアップデートで！）',
};
export const C18B_OBJ_ALL = Object.values(C18B_OBJ);
const LINE = [['act2', C18B.act2], ['shelf', K.shelf], ['eater', C18B.eater], ['kite', C18B.kite], ['flown', K.flown], ['call', C18B.call], ['kuga', C18B.kuga], ['rope', C18B.rope], ['start', C18B.start]]; // 新しい 方から
export const objective18b = (has) => PART6_C18C_OPEN && has(C18B.act2) ? objective18c(has) : C18B_OBJ[LINE.find(([, f]) => has(f))?.[0] || 'go'];
