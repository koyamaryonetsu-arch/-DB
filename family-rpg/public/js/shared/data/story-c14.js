// 第4部「まだ見ぬ大陸 ― 四つの王国」第3章「わけあう日」の まとめ（第140回 A班 … 第3章の 下じき。docs/plan-part4.md の 15）
// ※ ネタバレ注意。幕が 開くまで（maps/c14a-flags.js の PART4_C14A_OPEN が false の 間）は、遊ぶ 人から 見て 何も かわらない
//
// ここに ある もの（第2章の story-c13.js と 同じ 形）:
//   ・CH14_STEPS … 第3章の 一本の 線（STORY_STEPS の さいご）。から の まま（始まる 条件 c13_act4 が 線に ない フラグ なので、線に 入れると 前の フラグを 足す しくみと 合わない）
//   ・CH14_PROGRESS・CH14_OBJECTIVE_TARGETS・CH14_OBJECTIVE_TALK … 目標の 文の 表（progress.js・quest-targets.js・party-talk.js に つないで ある）
//   ・applyCh14 … だいほんを まぜる 入口（story.js が よぶ）
//
// 幕を つなぐ 時（A班が 第1幕を 作り終えた 時）に かえる 所は 1か所: maps/c14a-flags.js の PART4_C14A_OPEN を true に する
//   → 第2章 クリアの 目標が「まんなかの湖の、南の岸へ行こう（霧が動いた）」に かわる（第2章の さいごの 場面も この 文を 出す）
//   → 前の 文「空っぽの谷へ（続きはアップデートで！）」は story-c13.js が 表から ぬく（progress.js の repairObjective が なおす）
// ★ 第2幕からの 足し方: maps/c14b-flags.js・data/story-c14b.js を 作り、下の TABLES に 1つ・applyCh14 に 1行。
//   第1幕の さいごの 文（C14A_END_OBJ）は「開いて いれば 次の 幕の はじまりの 文」に する（第2章 → 第3章の story-c13.js の 形）
// story.js・story-c12*.js を import しない こと
import { PART4_C14A_OPEN, C14_CHAPTER_TITLE } from '../maps/c14a-flags.js';
import { applyCh14a, c14aTitleSteps, CH14A_PROGRESS, CH14A_OBJECTIVE_TARGETS, CH14A_OBJECTIVE_TALK } from './story-c14a.js';
// 第146回 A班: 第2幕「五つめの国」（開いて いると、第1幕 クリアの あとの 文が 第2幕の はじまりに かわる … story-c14a.js の C14A_OBJ.act1）
import { PART4_C14B_OPEN } from '../maps/c14b-flags.js';
import { applyCh14b, CH14B_PROGRESS, CH14B_OBJECTIVE_TARGETS, CH14B_OBJECTIVE_TALK } from './story-c14b.js';
// 第147回 A役: 第3幕「四つのほしがり」
import { PART4_C14C_OPEN } from '../maps/c14c-flags.js';
import { applyCh14c, CH14C_PROGRESS, CH14C_OBJECTIVE_TARGETS, CH14C_OBJECTIVE_TALK } from './story-c14c.js';
// 第148回 A役: 第4幕「わけあう日」（第4部の 終わり）
import { PART4_C14D_OPEN } from '../maps/c14d-flags.js';
import { applyCh14d, c14dStaleObjective, CH14D_PROGRESS, CH14D_OBJECTIVE_TARGETS, CH14D_OBJECTIVE_TALK } from './story-c14d.js';

export const C14_CHAPTER = 14; // 中の 番号（しおりの 表示は「第4部 第3章」）
export const C14_TITLE_TEXT = C14_CHAPTER_TITLE;
export const CH14_STEPS = [];

// ───── 目標の 文の 表（幕が 開いて いる 時だけ まぜる）─────
export function ch14Tables(open = PART4_C14A_OPEN, open2 = PART4_C14B_OPEN, open3 = open2 && PART4_C14C_OPEN, open4 = open3 && PART4_C14D_OPEN) {
  if (!open) return { progress: [], targets: {}, talk: {} };
  const progress = [...CH14A_PROGRESS, ...(open2 ? CH14B_PROGRESS : []), ...(open3 ? CH14C_PROGRESS : []), ...(open4 ? CH14D_PROGRESS : [])].map(([k, t]) => [typeof k === 'function' ? k : (c) => !!c.flags?.[k], t]);
  return { progress, targets: { ...CH14A_OBJECTIVE_TARGETS, ...(open2 ? CH14B_OBJECTIVE_TARGETS : {}), ...(open3 ? CH14C_OBJECTIVE_TARGETS : {}), ...(open4 ? CH14D_OBJECTIVE_TARGETS : {}) }, talk: { ...CH14A_OBJECTIVE_TALK, ...(open2 ? CH14B_OBJECTIVE_TALK : {}), ...(open3 ? CH14C_OBJECTIVE_TALK : {}), ...(open4 ? CH14D_OBJECTIVE_TALK : {}) } };
}
const TABLES = ch14Tables();
export { c14dStaleObjective };
export const CH14_PROGRESS = TABLES.progress;
export const CH14_OBJECTIVE_TARGETS = TABLES.targets;
export const CH14_OBJECTIVE_TALK = TABLES.talk;

// ───── story.js から: だいほんを まぜる（story-c13.js の あと）─────
export function applyCh14(SCRIPTS, STORY_SCRIPTS) {
  // 第140回 A班: 第1幕「霧の向こう」（PART4_C14A_OPEN が false の 間は、湖の 南の 岸へ 行っても 始まらない）
  applyCh14a(SCRIPTS, STORY_SCRIPTS, { title: c14aTitleSteps, open: PART4_C14A_OPEN });
  // 第146回 A班: 第2幕「五つめの国」（PART4_C14B_OPEN が false の 間は、空の 台を しらべても 始まらない）
  applyCh14b(SCRIPTS, STORY_SCRIPTS, { open: PART4_C14B_OPEN });
  // 第147回 A役: 第3幕「四つのほしがり」（PART4_C14C_OPEN が false の 間は、荷車を しらべても 始まらない）
  applyCh14c(SCRIPTS, STORY_SCRIPTS, { open: PART4_C14C_OPEN });
  // 第148回 A役: 第4幕「わけあう日」（PART4_C14D_OPEN が false の 間は、ムーサに 話しても 始まらない）
  applyCh14d(SCRIPTS, STORY_SCRIPTS, { open: PART4_C14D_OPEN });
}
