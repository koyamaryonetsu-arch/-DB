// 第6部 第1章 第1幕「鳥のいない朝」の 目標の 文（第173回 物語の 係）※ ネタバレ注意。c17d-objective.js から つなぐ（第5部の 朝の あと）
//   ここは 下じき。文は 台本（docs/part6/serifu-c18a.txt）が 決まってから 入れ直す
import { C18A } from '../maps/c18a-flags.js';

export const C18A_OBJ = {
  go: '野営地の様子を、見に行こう',
  start: '夜、丘のただいま号へ行こう',
  bird: 'カモメ港へ、行ってみよう',
  port: '東の海へ、行ってみよう',
  wall: '丘へ、もどろう',
  off: '嵐のかべへ、飛ぼう',
  through: '船の山へ、向かおう',
  wreck: '船の山を、上まで登ろう',
  eater: '頂から、外を見よう',
  act1: 'ハルカに、ついて行こう（続きはアップデートで！）',
};
export const C18A_OBJ_ALL = Object.values(C18A_OBJ);
export const objective18a = (has) => { for (const k of ['act1', 'eater', 'wreck', 'through', 'off', 'wall', 'port', 'bird', 'start']) if (has(C18A[k])) return C18A_OBJ[k]; return C18A_OBJ.go; };
