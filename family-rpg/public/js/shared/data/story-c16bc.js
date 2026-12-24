// 第5部 第2章「燃える氷」第2幕・第3幕の まとめ（第157回 物語の 係）※ ネタバレ注意。幕が 開くまでは、遊ぶ 人から 見て 何も かわらない
//   目標の 表（progress.js・quest-targets.js・party-talk.js）と 台本（story.js）に つなぐ。第1幕は べつの 係の ファイル（まとめる 時に ならべて つなぐだけ。ここは さわらなくて よい）
import { PART5_C16B_OPEN } from '../maps/c16b-flags.js';
import { PART5_C16C_OPEN } from '../maps/c16c-flags.js';
import { PART5_C16D_OPEN } from '../maps/c16d-flags.js';
import { CH16BC_PROGRESS as ALL } from './c16bc-objective.js';
import { applyCh16b, CH16B_OBJECTIVE_TARGETS, CH16B_OBJECTIVE_TALK } from './story-c16b.js';
import { applyCh16c, CH16C_OBJECTIVE_TARGETS, CH16C_OBJECTIVE_TALK } from './story-c16c.js';
import { applyCh16d, CH16D_OBJECTIVE_TARGETS, CH16D_OBJECTIVE_TALK } from './story-c16d.js'; // 第158回 第4幕

export function ch16bcTables(openB = PART5_C16B_OPEN, openC = PART5_C16C_OPEN, openD = PART5_C16D_OPEN) {
  if (!openB && !openC) return { progress: [], targets: {}, talk: {} };
  return { progress: ALL, targets: { ...(openB ? CH16B_OBJECTIVE_TARGETS : {}), ...(openC ? CH16C_OBJECTIVE_TARGETS : {}), ...(openD ? CH16D_OBJECTIVE_TARGETS : {}) }, talk: { ...(openB ? CH16B_OBJECTIVE_TALK : {}), ...(openC ? CH16C_OBJECTIVE_TALK : {}), ...(openD ? CH16D_OBJECTIVE_TALK : {}) } };
}
const T = ch16bcTables();
export const CH16BC_PROGRESS = T.progress;
export const CH16BC_OBJECTIVE_TARGETS = T.targets;
export const CH16BC_OBJECTIVE_TALK = T.talk;
export function applyCh16bc(SCRIPTS, STORY_SCRIPTS) {
  applyCh16b(SCRIPTS, STORY_SCRIPTS, { open: PART5_C16B_OPEN });
  applyCh16c(SCRIPTS, STORY_SCRIPTS, { open: PART5_C16C_OPEN });
  applyCh16d(SCRIPTS, STORY_SCRIPTS, { open: PART5_C16D_OPEN });
}
