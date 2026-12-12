// 第4部「まだ見ぬ大陸 ― 四つの王国」第1章「海の向こうへ」の まとめ（第120回 Z班 … 下じき。docs/plan-part4.md の 6）
// ※ ネタバレ注意。幕が 開くまで（maps/c12a-flags.js の PART4_C12A_OPEN が false の 間）は、遊ぶ 人から 見て 何も かわらない
//
// ここに ある もの:
//   ・CH12_STEPS … 第4部 第1章の 一本の 線（STORY_STEPS の さいご。c11_act4 の うしろ。フラグが ない 間は 何も かわらない）
//   ・題の 画面（C12_TITLE・c12aTitleSteps）
//   ・第3部 クリア（c11_act4）の 目標の 文の 入れかえ（part3ClearObjective。PART4_C12A_OPEN で 入れかわる）
//   ・CH12_PROGRESS・CH12_OBJECTIVE_TARGETS・CH12_OBJECTIVE_TALK … 目標の 文の 表（progress.js・quest-targets.js・party-talk.js に つないで ある）
//   ・applyCh12 … だいほんを まぜる 入口（story.js が よぶ。今は から。A班が 第1幕の だいほん〈data/story-c12a.js の applyCh12a〉を ここで よぶ）
//
// 幕を つなぐ 時（A班が 第1幕を 作り終えた 時）に かえる 所は 1か所: maps/c12a-flags.js の PART4_C12A_OPEN を true に する
//   → 第3部 クリアの 目標が「カモメ港へ行こう（流れついた手紙が届いた）」に かわる（第3部の さいごの 場面 E4 も この 文を 出す）
//   → 前の 文「第3部　クリア！　おめでとう！…」は story-c11.js が 表から ぬく（progress.js の repairObjective が すすみぐあいから なおす）
//   → 仲間の ひとこと（C12_START_TALK）・行き先（C12_START_TARGETS … 港長ガモン）も 新しい 文の 物に なる
// story-c11.js から 読まれるので、story.js・story-c9*.js・story-c10*.js・story-c11.js を import しない こと（maps の フラグと story-c11d.js の 文だけ）
import { PART4_C12A_OPEN, C12A_ACT0, C12A_LINE, C12A_GAMON, PART4_TITLE, C12_CHAPTER_TITLE, C12A_ACT_TITLE } from '../maps/c12a-flags.js?v=9d84e321cc0a';
import { C11D_OBJ } from './story-c11d.js?v=9d84e321cc0a';
// 第120回 A班: 第1幕「流れついた手紙」（story-c12a.js）
import { applyCh12a, CH12A_PROGRESS, CH12A_OBJECTIVE_TARGETS, CH12A_OBJECTIVE_TALK, C12A_OBJ } from './story-c12a.js?v=9d84e321cc0a';
// 第121回 A班: 第2幕「大うずの帯」（story-c12b.js。maps/c12b-flags.js の PART4_C12B_OPEN が false の 間は 何も かわらない）
import { PART4_C12B_OPEN, C12B_LINE } from '../maps/c12b-flags.js?v=9d84e321cc0a';
import { applyCh12b, c12bTitleSteps, CH12B_PROGRESS, CH12B_OBJECTIVE_TARGETS, CH12B_OBJECTIVE_TALK, C12B_OBJ } from './story-c12b.js?v=9d84e321cc0a';
// 第122回 A班: 第3幕「水をためる国」（story-c12c.js。maps/c12c-flags.js の PART4_C12C_OPEN が false の 間は 何も かわらない）
import { PART4_C12C_OPEN, C12C_LINE } from '../maps/c12c-flags.js?v=9d84e321cc0a';
import { applyCh12c, c12cTitleSteps, CH12C_PROGRESS, CH12C_OBJECTIVE_TARGETS, CH12C_OBJECTIVE_TALK, C12C_OBJ } from './story-c12c.js?v=9d84e321cc0a';
// 第123回 A班: 第4幕「みなもとの約束」（story-c12d.js。maps/c12d-flags.js の PART4_C12D_OPEN が false の 間は 何も かわらない）
import { PART4_C12D_OPEN, C12D_LINE } from '../maps/c12d-flags.js?v=9d84e321cc0a';
import { applyCh12d, c12dTitleSteps, CH12D_PROGRESS, CH12D_OBJECTIVE_TARGETS, CH12D_OBJECTIVE_TALK, C12D_OBJ } from './story-c12d.js?v=9d84e321cc0a';
// 第124回 A班: 第2章「四つの王国」の 国の 幕（data/c13-kingdoms.js。maps/c13-flags.js の 国の 表で どれかが 開いて いると、第1章 クリアの 文が かわる）
import { anyKingdomOpen, kingdomsObjective } from './c13-kingdoms.js?v=9d84e321cc0a';
import { C13_KINGDOMS } from '../maps/c13-flags.js?v=9d84e321cc0a';

// ───── 第4部 第1章の 一本の 線（STORY_STEPS の c11_act4 の うしろ）─────
// 材料 3つ（すきな じゅん）と 中ボスは 線に 入れない。第2幕からは うしろに 足す（CH12_STEPS.push(...)）
export const CH12_STEPS = [...C12A_LINE, ...C12B_LINE, ...C12C_LINE, ...C12D_LINE];

// ───── 題の 画面（6-1 の 場面 0）─────
export const C12_TITLE = {
  part: `第4部　${PART4_TITLE}`,
  chapter: `第1章　${C12_CHAPTER_TITLE}`,
  act: `第1幕　${C12A_ACT_TITLE}`,
};
// 台本に そのまま 入れる 形（['chapter', 上の 行, 下の 行] を 2まい）
export const c12aTitleSteps = () => [
  ['chapter', C12_TITLE.part, C12_TITLE.chapter],
  ['chapter', C12_TITLE.chapter, C12_TITLE.act],
];

// ───── 第3部 クリア（c11_act4）の 目標の 文（6-0）─────
// 今の 文（幕が 開いた あとは 前の 文。表から ぬいて、セーブに のこって いれば repairObjective が なおす）
export const PART3_END_OBJ = C11D_OBJ.act4;
// 第4部の 目標の 文（A班が 幕の 中の 文を 足す … data/story-c12a.js）
export const C12_OBJ = {
  start: 'カモメ港へ行こう（流れついた手紙が届いた）',
};
export const part3ClearObjective = (open = PART4_C12A_OPEN) => (open ? C12_OBJ.start : PART3_END_OBJ);
// 幕が 開いた あとに 表から ぬく 前の 文か（story-c11.js が 使う）
export const isPart3EndOld = (t, open = PART4_C12A_OPEN) => !!open && t === PART3_END_OBJ;
// 入れかえた あとの 仲間の ひとこと（party-talk.js の 形）と 行き先（quest-targets.js の 形。港長ガモン）
export const C12_START_TALK = {
  self: '海の向こうから、手紙が流れついたらしい。カモメ港の港長ガモンさんに、会いに行こう。',
  bold: '流れついた手紙だって？カモメ港へ行こうぜ！',
  kind: 'カモメ港の港長さんが、手紙を預かっているそうですよ。',
  kid: 'おてがみだって！カモメ港へ、いこう！',
};
export const C12_START_TARGETS = [{ npc: C12A_GAMON }];

// ───── 目標の 文の 表（幕が 開いて いる 時だけ まぜる）─────
// すすみぐあい（progress.js の PROGRESS の さいご）: [フラグ か (c) => 真偽, 目標の 文]。うしろの 方が かつ ので、c11_act4 の 文を 上がき する
// A班: 第1幕の 文は data/story-c12a.js の CH12A_PROGRESS などに 書いて、下の 3つに まぜる（story-c11.js の 形と おなじ）
// open を わたすと、開いた 時の 表を ためせる（test/part4-base.test.js）
// open12b … 第2幕が 開いて いるか（maps/c12b-flags.js の PART4_C12B_OPEN）。開くと 第1幕の さいごの 文
//   「船で、大うずの帯へ向かおう（続きはアップデートで！）」を 表から ぬき（repairObjective が なおす）、第2幕の 文を 足す
export const c12aAct1Objective = (open12b = PART4_C12B_OPEN) => (open12b ? C12B_OBJ.go : C12A_OBJ.act1);
// open12c … 第3幕が 開いて いるか（maps/c12c-flags.js の PART4_C12C_OPEN）。開くと 第2幕の さいごの 文
//   「水の国の都へ行こう（続きはアップデートで！）」を 表から ぬき（repairObjective が なおす）、第3幕の 文を 足す
export const c12bAct2Objective = (open12c = PART4_C12C_OPEN) => (open12c ? C12C_OBJ.go : C12B_OBJ.act2);
// open12d … 第4幕が 開いて いるか（maps/c12d-flags.js の PART4_C12D_OPEN）。開くと 第3幕の さいごの 文
//   「水の国の王に会いに行こう（続きはアップデートで！）」を 表から ぬき（repairObjective が なおす）、第4幕の 文を 足す
export const c12cAct3Objective = (open12d = PART4_C12D_OPEN) => (open12d ? C12D_OBJ.go : C12C_OBJ.act3);
// open13 … 第2章の 国の 幕が どれか 開いて いるか（第124回 A班。maps/c13-flags.js の C13_KINGDOMS）。開くと 第4幕の さいごの 文
//   「四つの王国をめぐろう（続きはアップデートで！）」を 表から ぬき（repairObjective が なおす）、第2章の 文（data/story-c13.js）に まかせる
//   （ためしに open13 を true に した 時は、まだ 閉じて いる 国も 開いた 形で 見る）
export const c12dAct4Objective = (open13 = anyKingdomOpen()) => (open13
  ? kingdomsObjective(() => false, anyKingdomOpen() ? C13_KINGDOMS : C13_KINGDOMS.map((k) => ({ ...k, open: true })))
  : C12D_OBJ.act4);
export function ch12Tables(open = PART4_C12A_OPEN, open12b = PART4_C12B_OPEN, open12c = PART4_C12C_OPEN, open12d = PART4_C12D_OPEN, open13 = anyKingdomOpen()) {
  if (!open) return { progress: [], targets: {}, talk: {} };
  const c = open12b && open12c;
  const d = c && open12d;
  const olds = [open12b ? C12A_OBJ.act1 : null, c ? C12B_OBJ.act2 : null, d ? C12C_OBJ.act3 : null, d && open13 ? C12D_OBJ.act4 : null].filter(Boolean);
  const drop = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !olds.includes(k)));
  const keep = (list) => list.filter((p) => !olds.includes(p[1]));
  return {
    progress: [[C12A_ACT0, C12_OBJ.start], ...keep(CH12A_PROGRESS), ...(open12b ? keep(CH12B_PROGRESS) : []), ...(c ? keep(CH12C_PROGRESS) : []), ...(d ? keep(CH12D_PROGRESS) : [])],
    targets: { [C12_OBJ.start]: C12_START_TARGETS, ...drop(CH12A_OBJECTIVE_TARGETS), ...(open12b ? drop(CH12B_OBJECTIVE_TARGETS) : {}), ...(c ? drop(CH12C_OBJECTIVE_TARGETS) : {}), ...(d ? drop(CH12D_OBJECTIVE_TARGETS) : {}) },
    talk: { [C12_OBJ.start]: C12_START_TALK, ...drop(CH12A_OBJECTIVE_TALK), ...(open12b ? drop(CH12B_OBJECTIVE_TALK) : {}), ...(c ? drop(CH12C_OBJECTIVE_TALK) : {}), ...(d ? drop(CH12D_OBJECTIVE_TALK) : {}) },
  };
}
const TABLES = ch12Tables();
export const CH12_PROGRESS = TABLES.progress;
export const CH12_OBJECTIVE_TARGETS = TABLES.targets;
export const CH12_OBJECTIVE_TALK = TABLES.talk;

// ───── story.js から: だいほんを まぜる（今は から）─────
// A班: applyCh12a(SCRIPTS, STORY_SCRIPTS, { title: c12aTitleSteps, open: PART4_C12A_OPEN }) を ここで よぶ。
//   幕が 開いて いない 間は、星見の丘・星の橋へ 行っても 場面 0 が 始まらない ように する
export function applyCh12(SCRIPTS, STORY_SCRIPTS) {
  // 第120回 A班: 第1幕（PART4_C12A_OPEN が false の 間は、星見の丘・港へ 行っても 始まらない）
  applyCh12a(SCRIPTS, STORY_SCRIPTS, { title: c12aTitleSteps, open: PART4_C12A_OPEN, act1Obj: c12aAct1Objective() });
  // 第121回 A班: 第2幕（PART4_C12B_OPEN が false の 間は、港の 船に 話しても 今の まま）
  applyCh12b(SCRIPTS, STORY_SCRIPTS, { title: c12bTitleSteps, open: PART4_C12B_OPEN, act2Obj: c12bAct2Objective() });
  // 第122回 A班: 第3幕（PART4_C12C_OPEN が false の 間は、港の 東の さくも 今の まま）
  applyCh12c(SCRIPTS, STORY_SCRIPTS, { title: c12cTitleSteps, open: PART4_C12C_OPEN, act3Obj: c12cAct3Objective() });
  // 第123回 A班: 第4幕（PART4_C12D_OPEN が false の 間は、都の 王も 今の まま）
  applyCh12d(SCRIPTS, STORY_SCRIPTS, { title: c12dTitleSteps, open: PART4_C12D_OPEN, act4Obj: c12dAct4Objective() });
}
