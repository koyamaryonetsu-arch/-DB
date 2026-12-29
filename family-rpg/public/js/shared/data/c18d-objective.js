// 第6部 第1章 第4幕「からの巣」の 目標の 文（物語の 係）※ ネタバレ注意。c18c-objective.js から つなぐ（第3幕の 題の あと）
import { C18D } from '../maps/c18d-flags.js';
import { PART6_C19A_OPEN } from '../maps/c19a-flags.js';
import { objective19a } from './c19a-objective.js'; // 題の あとは 第2章
import { C18D_MARK as K } from '../maps/c18d-names.js';

export const C18D_OBJ = {
  go: '町で待とう', // 二日の 間
  start: '三軒の戸口に、灯をつけよう',
  doors: '朝の広場へ、行こう',
  told: 'フウラに、ついて行こう',
  mori: '森の奥へ、進もう',
  nest: '幹を、登ろう',
  iki: 'うろの手前へ、急ごう',
  uro: 'うろの様子を、見よう', // 息づまりの 後〜題まで（場面 10〜13。台本に 無い 文。コーディネーターの 決め）
  act4: '根の先の島へ（続きはアップデートで！）',
};
export const C18D_OBJ_ALL = Object.values(C18D_OBJ);
const LINE = [['act4', C18D.act4], ['uro', C18D.iki], ['iki', K.twig], ['nest', C18D.nest], ['mori', K.mori], ['told', C18D.told], ['doors', C18D.doors], ['start', C18D.start]]; // 新しい 方から
export const objective18d = (has) => PART6_C19A_OPEN && has(C18D.act4) ? objective19a(has) : C18D_OBJ[LINE.find(([, f]) => has(f))?.[0] || 'go'];
