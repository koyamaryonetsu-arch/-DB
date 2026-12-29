// 第6部 第1章 第3幕「帆の下の町」の 目標の 文（物語の 係）※ ネタバレ注意。c18b-objective.js から つなぐ（第2幕の 題の あと）
import { C18C } from '../maps/c18c-flags.js';
import { C18C_MARK as K } from '../maps/c18c-names.js';
import { PART6_C18D_OPEN } from '../maps/c18d-flags.js';
import { objective18d } from './c18d-objective.js'; // 題の あとは 第4幕

export const C18C_OBJ = {
  go: 'おかみに、会いに行こう',
  start: '客間へ、行ってみよう',
  room: '呼ぶ声の事を、話そう',
  talk: '出る前の用を、手伝おう',
  guest: '夜を、待とう',
  went: 'カモメ港の桟橋へ、行こう',
  home: '帆の下の町へ、もどろう',
  foot: 'ハルカの後を、追おう', // 第2幕に「ハルカに、ついて行こう」が ある ので、文を かえて ある（行き先の 表は 文で 引く）
  window: 'ハルカを、さがそう',
  up: '帆の上を、登ろう',
  moth: '一番高い所へ、急ごう',
  act3: '町で待とう（続きはアップデートで！）',
};
export const C18C_OBJ_ALL = Object.values(C18C_OBJ);
const LINE = [['act3', C18C.act3], ['moth', C18C.moth], ['up', K.up], ['window', C18C.window], ['foot', K.foot], ['home', C18C.home], ['went', K.went], ['guest', C18C.guest], ['talk', K.talk], ['room', K.room], ['start', C18C.start]]; // 新しい 方から
export const objective18c = (has) => PART6_C18D_OPEN && has(C18C.act3) ? objective18d(has) : C18C_OBJ[LINE.find(([, f]) => has(f))?.[0] || 'go'];
