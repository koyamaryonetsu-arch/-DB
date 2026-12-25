// 第4部「まだ見ぬ大陸 ― 四つの王国」第2章「四つの王国」の まとめ（第124回 A班 … 第2章の 下じき。docs/plan-part4.md の 10）
// ※ ネタバレ注意。幕が 開くまで（maps/c13a-flags.js の PART4_C13A_OPEN が false の 間）は、遊ぶ 人から 見て 何も かわらない
//
// ここに ある もの:
//   ・CH13_STEPS … 第2章の 一本の 線（STORY_STEPS の さいご）。第1〜3幕は すきな じゅんの 国なので 入れない（今は から。第4幕から 入れる）
//   ・CH13_PROGRESS・CH13_OBJECTIVE_TARGETS・CH13_OBJECTIVE_TALK … 目標の 文の 表（progress.js・quest-targets.js・party-talk.js に つないで ある）
//     第1章 クリア（c12_act4）の あとは「四つの王国をめぐろう（残り：…）」（data/c13-kingdoms.js。開いて いて、クリアして いない 国だけ）
//     国の 幕の 中の 文は、その 国を クリアする までだけ 出る（ほかの 国の 幕と まざっても こまらない）
//   ・applyCh13 … だいほんを まぜる 入口（story.js が よぶ）
//
// 幕を つなぐ 時（A班が 第1幕を 作り終えた 時）に かえる 所は 1か所: maps/c13a-flags.js の PART4_C13A_OPEN を true に する
//   → 第1章 クリアの 目標が「四つの王国をめぐろう（残り：食べ物の国）」に かわる（第1章の さいごの 場面も この 文を 出す）
//   → 前の 文「四つの王国をめぐろう（続きはアップデートで！）」は story-c12.js が 表から ぬく（progress.js の repairObjective が なおす）
//   → 水の 都の 東の 門が 開く（maps/c13a.js）
// ★ 明かりの国・風の国の 幕を 足す 時: maps/c13-flags.js の C13_KINGDOMS に 1行・下の KINGDOM_TABLES に 1行・applyCh13 に 1行
//   （第126回 A班: 風の国で 3つ そろった。3つ とも クリアの 目標は data/c13-kingdoms.js の C13_ALL_OBJ）
// story-c12.js から 読まれないので、story.js・story-c12*.js を import しない こと
import { C13_KINGDOMS, C13_ACT0 } from '../maps/c13-flags.js';
import { PART4_C13A_OPEN, C13A } from '../maps/c13a-flags.js';
import { C13_WAIT_OBJ, C13_ALL_OBJ, kingdomsObjective, kingdomsProgress, openKingdoms, kingdomSubsets, kingdomsLeftText, allKingdomsOpen } from './c13-kingdoms.js';
import { applyCh13a, c13aTitleSteps, CH13A_PROGRESS, CH13A_OBJECTIVE_TARGETS, CH13A_OBJECTIVE_TALK, CH13A_GO_TARGETS } from './story-c13a.js';
// 第125回 A班: 第2幕「明かりの国」
import { PART4_C13B_OPEN } from '../maps/c13b-flags.js';
import { applyCh13b, c13bTitleSteps, CH13B_PROGRESS, CH13B_OBJECTIVE_TARGETS, CH13B_OBJECTIVE_TALK, CH13B_GO_TARGETS } from './story-c13b.js';
// 第126回 A班: 第3幕「風の国」
import { PART4_C13C_OPEN } from '../maps/c13c-flags.js';
import { applyCh13c, c13cTitleSteps, CH13C_PROGRESS, CH13C_OBJECTIVE_TARGETS, CH13C_OBJECTIVE_TALK, CH13C_GO_TARGETS } from './story-c13c.js';
// 第127回 A班: 第4幕「四つの王の約束」（3つの 国を ぜんぶ クリアした あと。第2章の さいごの 幕）
import { PART4_C13D_OPEN } from '../maps/c13d-flags.js';
import { applyCh13d, c13dTitleSteps, CH13D_PROGRESS, CH13D_OBJECTIVE_TARGETS, CH13D_OBJECTIVE_TALK, CH13D_GO_TARGETS, C13D_OBJ } from './story-c13d.js';
// 第140回 A班: 第3章 第1幕「霧の向こう」（開いて いると、第2章 クリアの あとの 文が 第3章の はじまりに かわる）
import { PART4_C14A_OPEN, C14A_GO_OBJ } from '../maps/c14a-flags.js';
export const c13dAct4Objective = (open14 = PART4_C14A_OPEN) => (open14 ? C14A_GO_OBJ : C13D_OBJ.act4);

// ───── 第2章の 一本の 線（STORY_STEPS の c12_act4 の うしろ）。すきな じゅんの 国は 入れない ─────
//   第127回 A班: 第4幕（c13d）も 入れない（始まる 条件が 3つの 国の クリア ＝ 線に ない フラグ なので、線に 入れると 前の フラグを 足す しくみと 合わない）
export const CH13_STEPS = [];

// ───── 国ごとの 表（C13_KINGDOMS と 同じ key）─────
const KINGDOM_TABLES = {
  c13a: { progress: CH13A_PROGRESS, targets: CH13A_OBJECTIVE_TARGETS, talk: CH13A_OBJECTIVE_TALK, go: CH13A_GO_TARGETS },
  c13b: { progress: CH13B_PROGRESS, targets: CH13B_OBJECTIVE_TARGETS, talk: CH13B_OBJECTIVE_TALK, go: CH13B_GO_TARGETS },
  c13c: { progress: CH13C_PROGRESS, targets: CH13C_OBJECTIVE_TARGETS, talk: CH13C_OBJECTIVE_TALK, go: CH13C_GO_TARGETS },
};

// 国の 目標の 文の ひとこと（どれも 9字 いじょう）。all … 3つの 国を ぜんぶ めぐった（第126回 A班）
const ALL_TALK = {
  self: '三つの約束のしるしが、そろった。次の旅は、もうすぐだ。',
  bold: 'しるしが、三つも、そろったぜ！',
  kind: 'どの国の人も、分け合うことを、覚えましたね。',
  kid: 'しるし、みっつ、そろったよ！',
};
const goTalk = (left, all = false) => (!left.length && all ? ALL_TALK : left.length ? {
  self: `残りの王国は、${left.join('と')}。好きな順で、いいんだ。`,
  bold: `次は、${left[0]}だ！　行こうぜ！`,
  kind: '四つの王国を、めぐる旅。どこから行っても、いいそうですよ。',
  kid: 'つぎの、おうこくへ、いこう！',
} : {
  self: '残りの王国は、まだ、道が、開けていない。',
  bold: '次の王国も、楽しみだぜ！',
  kind: 'ほかの国へは、まだ、行けないようですね。',
  kid: 'つぎは、どこへ、いくの？',
});

// ───── 目標の 文の 表（国の 幕が 開いて いる 時だけ まぜる）─────
// list … 国の 表（ためす 時は 開いた 形を わたせる）/ dOpen … 第4幕が 開いて いるか（第127回 A班）
// open14 … 第3章が 開いて いるか（第140回 A班）。開くと「空っぽの谷へ（続きはアップデートで！）」を 表から ぬく（repairObjective が なおす。新しい 文は story-c14.js）
export function ch13Tables(list = C13_KINGDOMS, dOpen = PART4_C13D_OPEN, open14 = PART4_C14A_OPEN) {
  const ks = openKingdoms(list);
  if (!ks.length) return { progress: [], targets: {}, talk: {} };
  const progress = [...kingdomsProgress(list, dOpen)];
  const d = dOpen && allKingdomsOpen(list);
  const targets = {};
  const talk = {};
  for (const done of kingdomSubsets(list)) {
    const left = ks.filter((k) => !done.includes(k));
    const text = kingdomsLeftText(left.map((k) => k.name), allKingdomsOpen(list), dOpen);
    targets[text] = !left.length && d ? CH13D_GO_TARGETS : left.flatMap((k) => KINGDOM_TABLES[k.key]?.go || []);
    talk[text] = !left.length && d ? CH13D_OBJECTIVE_TALK[C13D_OBJ.go] : goTalk(left.map((k) => k.name), allKingdomsOpen(list));
  }
  // 国の 幕の 中の 文（その 国を クリアする までだけ）
  for (const k of ks) {
    const T = KINGDOM_TABLES[k.key];
    if (!T) continue;
    for (const [f, text] of T.progress) progress.push([Object.assign((c) => !!c.flags?.[f] && !c.flags?.[k.clear], { road: k.key }), text]); // road … 同時に 進められる 国（progress.js の behindObjective）
    Object.assign(targets, T.targets);
    Object.assign(talk, T.talk);
  }
  // 第127回 A班: 第4幕の 文（3つの 国の 目標の あと。うしろの 方が 先に 当たる）
  if (d) {
    const old = (t) => open14 && t === C13D_OBJ.act4;
    const drop = (o) => Object.fromEntries(Object.entries(o).filter(([t]) => !old(t)));
    for (const [f, text] of CH13D_PROGRESS) if (!old(text)) progress.push([(c) => !!c.flags?.[f], text]);
    Object.assign(targets, drop(CH13D_OBJECTIVE_TARGETS));
    Object.assign(talk, drop(CH13D_OBJECTIVE_TALK));
  }
  return { progress, targets, talk };
}
const TABLES = ch13Tables();
export const CH13_PROGRESS = TABLES.progress;
export const CH13_OBJECTIVE_TARGETS = TABLES.targets;
export const CH13_OBJECTIVE_TALK = TABLES.talk;

// ───── story.js から: だいほんを まぜる ─────
export function applyCh13(SCRIPTS, STORY_SCRIPTS) {
  // 第124回 A班: 第1幕「食べ物の国」（PART4_C13A_OPEN が false の 間は、ハーベスタに 着いても 始まらない）
  applyCh13a(SCRIPTS, STORY_SCRIPTS, { title: c13aTitleSteps, open: PART4_C13A_OPEN, act1Obj: (has) => kingdomsObjective(has) });
  // 第125回 A班: 第2幕「明かりの国」（PART4_C13B_OPEN が false の 間は、ランプールに 着いても 始まらない）
  applyCh13b(SCRIPTS, STORY_SCRIPTS, { title: c13bTitleSteps, open: PART4_C13B_OPEN, act2Obj: (has) => kingdomsObjective(has) });
  // 第126回 A班: 第3幕「風の国」（PART4_C13C_OPEN が false の 間は、ウィンデルに 着いても 始まらない）
  applyCh13c(SCRIPTS, STORY_SCRIPTS, { title: c13cTitleSteps, open: PART4_C13C_OPEN, act3Obj: (has) => kingdomsObjective(has) });
  // 第127回 A班: 第4幕「四つの王の約束」（PART4_C13D_OPEN が false の 間は、3つの 国を クリアしても 始まらない）
  applyCh13d(SCRIPTS, STORY_SCRIPTS, { title: c13dTitleSteps, open: PART4_C13D_OPEN, act4Obj: c13dAct4Objective() });
}

export { C13_WAIT_OBJ, C13_ALL_OBJ, C13_ACT0, C13A };
