// 第5部 第3章 第4幕「名前をよぶ」の 目標の 文（第159回 物語の 係）※ ネタバレ注意。c17c-objective.js から つなぐ（第3幕の あと）
import { C17D } from '../maps/c17d-flags.js';
import { PART6_C18A_OPEN } from '../maps/c18a-flags.js';
import { objective18a } from './c18a-objective.js'; // 朝の あとは 第6部

export const C17D_OBJ = {
  wake: '星の甲板で、{buddy}を起こそう', // はじめと、名前の 一覧の あと（起きる まで）
  zero: 'ゼロバンに、名前を聞かせよう',
  names: 'みんなの名前を、見せよう',
  land: 'この大地に、名前を付けよう',
  back: '{n:camp}へ、帰ろう',
  walk: '{n:land}を、好きに歩こう', // 物語の ひと区切り。「続きは…」は 付けない
};
export const C17D_OBJ_ALL = Object.values(C17D_OBJ);
export const objective17d = (has) => (has(C17D.morning) ? (PART6_C18A_OPEN ? objective18a(has) : C17D_OBJ.walk) : has(C17D.land) ? C17D_OBJ.back : has(C17D.home) ? C17D_OBJ.land : has(C17D.names) ? C17D_OBJ.wake : has(C17D.calm) ? C17D_OBJ.names : has(C17D.start) ? C17D_OBJ.zero : C17D_OBJ.wake);
