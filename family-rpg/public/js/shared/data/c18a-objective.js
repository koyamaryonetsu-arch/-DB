// 第6部 第1章 第1幕「鳥のいない朝」の 目標の 文（第173回 物語の 係）※ ネタバレ注意。c17d-objective.js から つなぐ（第5部の 朝の あと）
import { C18A } from '../maps/c18a-flags.js';
import { C18A_MARK as K } from '../maps/c18a-names.js';
import { PART6_C18B_OPEN } from '../maps/c18b-flags.js';
import { objective18b } from './c18b-objective.js'; // 題の あとは 第2幕

export const C18A_OBJ = {
  go: '野営地の様子を、見に行こう',
  start: '夜、丘のただいま号へ行こう',
  bird: 'カモメ港へ、行ってみよう',
  pier: '風の守り星の話を、聞こう',
  port: '東の海へ、行ってみよう',
  wall: '丘へ、もどろう',
  off: '嵐のかべへ、飛ぼう',
  through: '船の山へ、向かおう',
  climb: '船の山を、登ろう',
  wreck: '船の山を、上まで登ろう',
  eater: '頂から、外を見よう',
  act1: 'ハルカに、ついて行こう（続きはアップデートで！）',
};
export const C18A_OBJ_ALL = Object.values(C18A_OBJ);
// 新しい 方から。pier … 港の 人に 聞いた・climb … 船の 山に 入った・cloth … 丘で 見送りを 待って いる
const LINE = [['act1', C18A.act1], ['eater', C18A.eater], ['wreck', C18A.wreck], ['climb', K.gust], ['through', C18A.through], ['off', C18A.off], ['off', K.cloth], ['wall', C18A.wall], ['port', C18A.port], ['pier', K.pier], ['bird', C18A.bird], ['start', C18A.start]];
export const objective18a = (has) => PART6_C18B_OPEN && has(C18A.act1) ? objective18b(has) : C18A_OBJ[LINE.find(([, f]) => has(f))?.[0] || 'go'];
