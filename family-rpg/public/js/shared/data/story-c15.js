// 第5部「名もない大地」第1章の まとめ（第150回 物語の 係 … 第5部の 下じき。docs/plan-part5.md）
// ※ ネタバレ注意。幕が 開くまで（maps/c15a-flags.js の PART5_C15A_OPEN が false の 間）は、遊ぶ 人から 見て 何も かわらない
//
// ここに ある もの（第4部 第3章の story-c14.js と 同じ 形）:
//   ・CH15_PROGRESS・CH15_OBJECTIVE_TARGETS・CH15_OBJECTIVE_TALK … 目標の 文の 表（progress.js・quest-targets.js・party-talk.js に つないで ある）
//   ・applyCh15 … だいほんを まぜる 入口（story.js が よぶ）
// 幕を 開ける 時に かえる 所: maps/c15a-flags.js の PART5_C15A_OPEN（と、第4部の さいごの フラグに 合わせる C14_CLEAR）
//   → 第4部の さいごの 目標の 文は、開いて いれば C15A_GO_OBJ に する
// ★ 第2幕からの 足し方: maps/c15b-flags.js・data/story-c15b.js を 作り、下の 表に 1つ・applyCh15 に 1行
// story.js・story-c12*.js〜c14*.js を import しない こと
import { PART5_C15A_OPEN, C15_CHAPTER_TITLE, C15A } from '../maps/c15a-flags.js';
import { applyCh15a, c15aTitleSteps, CH15A_PROGRESS, CH15A_OBJECTIVE_TARGETS, CH15A_OBJECTIVE_TALK } from './story-c15a.js';
// 第151回: 第2幕「草の海」
import { PART5_C15B_OPEN } from '../maps/c15b-flags.js';
import { PART5_C15C_OPEN } from '../maps/c15c-flags.js';
import { PART5_C15D_OPEN } from '../maps/c15d-flags.js';
import { applyCh15d, CH15D_PROGRESS, CH15D_OBJECTIVE_TARGETS, CH15D_OBJECTIVE_TALK } from './story-c15d.js'; // 第4幕（第154回）
import { PART5_C16A_OPEN } from '../maps/c16a-flags.js';
import { applyCh16a, CH16A_PROGRESS, CH16A_OBJECTIVE_TARGETS, CH16A_OBJECTIVE_TALK } from './story-c16a.js'; // 第2章 第1幕（第156回）
import { applyCh15c, CH15C_PROGRESS, CH15C_OBJECTIVE_TARGETS, CH15C_OBJECTIVE_TALK } from './story-c15c.js'; // 第3幕（第153回）
import { applyCh15b, CH15B_PROGRESS, CH15B_OBJECTIVE_TARGETS, CH15B_OBJECTIVE_TALK } from './story-c15b.js';

export const C15_CHAPTER = 15; // 中の 番号（しおりの 表示は「第5部 第1章」）
export const C15_TITLE_TEXT = C15_CHAPTER_TITLE;

export function ch15Tables(open = PART5_C15A_OPEN, open2 = PART5_C15B_OPEN, open3 = PART5_C15C_OPEN, open4 = PART5_C15D_OPEN, open5 = PART5_C16A_OPEN) {
  if (!open) return { progress: [], targets: {}, talk: {} };
  const progress = CH15A_PROGRESS.map(([k, t]) => [typeof k === 'function' ? k : (c) => !!c.flags?.[k], t]);
  if (!open2) return { progress, targets: { ...CH15A_OBJECTIVE_TARGETS }, talk: { ...CH15A_OBJECTIVE_TALK } };
  progress.push(...CH15B_PROGRESS.map(([k, t]) => [(c) => !!c.flags?.[k], t]));
  if (!open3) return { progress, targets: { ...CH15A_OBJECTIVE_TARGETS, ...CH15B_OBJECTIVE_TARGETS }, talk: { ...CH15A_OBJECTIVE_TALK, ...CH15B_OBJECTIVE_TALK } };
  progress.push(...CH15C_PROGRESS.map(([k, t]) => [(c) => !!c.flags?.[k], t]));
  if (open4) progress.push(...CH15D_PROGRESS.map(([k, t]) => [typeof k === 'function' ? k : (c) => !!c.flags?.[k], t]));
  if (open4 && open5) {
    const [go, ...rest] = CH16A_PROGRESS.map(([k, t]) => [(c) => !!c.flags?.[k], t]);
    progress.splice(-1, 0, go); // 丘の 話を 見のがした 人の 案内（第4幕の さいごの 行）は、第2章を 始めるまでは こちらが 先
    progress.push(...rest);
  }
  if (open4) return { progress, targets: { ...CH15A_OBJECTIVE_TARGETS, ...CH15B_OBJECTIVE_TARGETS, ...CH15C_OBJECTIVE_TARGETS, ...CH15D_OBJECTIVE_TARGETS, ...(open5 ? CH16A_OBJECTIVE_TARGETS : {}) }, talk: { ...CH15A_OBJECTIVE_TALK, ...CH15B_OBJECTIVE_TALK, ...CH15C_OBJECTIVE_TALK, ...CH15D_OBJECTIVE_TALK, ...(open5 ? CH16A_OBJECTIVE_TALK : {}) } };
  return { progress, targets: { ...CH15A_OBJECTIVE_TARGETS, ...CH15B_OBJECTIVE_TARGETS, ...CH15C_OBJECTIVE_TARGETS }, talk: { ...CH15A_OBJECTIVE_TALK, ...CH15B_OBJECTIVE_TALK, ...CH15C_OBJECTIVE_TALK } };
}
const TABLES = ch15Tables();
export const CH15_PROGRESS = TABLES.progress;
export const CH15_OBJECTIVE_TARGETS = TABLES.targets;
// 場面の とちゅうで 切れて、しるしだけ 進んだ 人の 古い 目標（入り直した 時に progress.js の repairObjective が なおす。第1章の 目標は 全部 しるしだけで 決まる）
export const c15StaleObjective = (c) => !!c?.flags?.[C15A.start] && CH15_PROGRESS.some(([, t]) => t === c.objective) && c.objective !== CH15_PROGRESS.filter(([k]) => k(c)).pop()?.[1];
export const CH15_OBJECTIVE_TALK = TABLES.talk;

export function applyCh15(SCRIPTS, STORY_SCRIPTS) {
  applyCh15a(SCRIPTS, STORY_SCRIPTS, { title: c15aTitleSteps, open: PART5_C15A_OPEN });
  applyCh15b(SCRIPTS, STORY_SCRIPTS, { open: PART5_C15B_OPEN });
  applyCh15c(SCRIPTS, STORY_SCRIPTS, { open: PART5_C15C_OPEN });
  applyCh15d(SCRIPTS, STORY_SCRIPTS, { open: PART5_C15D_OPEN });
  applyCh16a(SCRIPTS, STORY_SCRIPTS, { open: PART5_C16A_OPEN });
}
