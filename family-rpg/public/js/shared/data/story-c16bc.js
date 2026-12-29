// 第5部 第2章「燃える氷」第2幕・第3幕の まとめ（第157回 物語の 係）※ ネタバレ注意。幕が 開くまでは、遊ぶ 人から 見て 何も かわらない
//   目標の 表（progress.js・quest-targets.js・party-talk.js）と 台本（story.js）に つなぐ。第1幕は べつの 係の ファイル（まとめる 時に ならべて つなぐだけ。ここは さわらなくて よい）
import { PART5_C16B_OPEN } from '../maps/c16b-flags.js';
import { PART5_C16C_OPEN } from '../maps/c16c-flags.js';
import { CH16BC_PROGRESS as ALL, C16BC_GO, C16B_OBJ, C16C_OBJ } from './c16bc-objective.js';
import { C16A_MAP } from '../maps/c16a-flags.js';
import { C16B_MAP } from '../maps/c16b-flags.js';
import { C16C_MAP } from '../maps/c16c-flags.js';
import { FOOT_POS16B as FB } from '../maps/c16b-rows.js';
import { FOOT_POS16C as FC } from '../maps/c16c-rows.js';
import { C16A_NEXT } from './story-c16a.js'; // 第1幕の あとの 目標
import { PART5_C16D_OPEN } from '../maps/c16d-flags.js';
import { applyCh16b, CH16B_OBJECTIVE_TARGETS, CH16B_OBJECTIVE_TALK } from './story-c16b.js';
import { applyCh16c, CH16C_OBJECTIVE_TARGETS, CH16C_OBJECTIVE_TALK } from './story-c16c.js';
import { applyCh16d, CH16D_OBJECTIVE_TARGETS, CH16D_OBJECTIVE_TALK } from './story-c16d.js'; // 第158回 第4幕
import { applyCh17a, CH17A_OBJECTIVE_TARGETS, CH17A_OBJECTIVE_TALK } from './story-c17a.js'; // 第159回 第3章 第1幕
import { PART5_C17A_OPEN } from '../maps/c17a-flags.js';
import { applyCh17b, C17B_NEXT, CH17B_OBJECTIVE_TARGETS, CH17B_OBJECTIVE_TALK } from './story-c17b.js'; // 第159回 第3章 第2幕
import { PART5_C17B_OPEN } from '../maps/c17b-flags.js';
import { applyCh17c, CH17C_OBJECTIVE_TARGETS, CH17C_OBJECTIVE_TALK } from './story-c17c.js'; // 第159回 第3章 第3幕
import { PART5_C17C_OPEN } from '../maps/c17c-flags.js';
import { C17C_NEXT } from './story-c17c.js';
import { applyCh17d, CH17D_OBJECTIVE_TARGETS, CH17D_OBJECTIVE_TALK } from './story-c17d.js'; // 第3章 第4幕
import { PART5_C17D_OPEN } from '../maps/c17d-flags.js';
import { applyCh18a, CH18A_OBJECTIVE_TARGETS, CH18A_OBJECTIVE_TALK } from './story-c18a.js'; // 第6部 第1章 第1幕
import { PART6_C18A_OPEN } from '../maps/c18a-flags.js';
import { applyCh18b, CH18B_OBJECTIVE_TARGETS, CH18B_OBJECTIVE_TALK } from './story-c18b.js'; // 第2幕
import { PART6_C18B_OPEN } from '../maps/c18b-flags.js';
import { applyCh18c, CH18C_OBJECTIVE_TARGETS, CH18C_OBJECTIVE_TALK } from './story-c18c.js'; // 第3幕
import { PART6_C18C_OPEN } from '../maps/c18c-flags.js';
import { applyCh18d, CH18D_OBJECTIVE_TARGETS, CH18D_OBJECTIVE_TALK } from './story-c18d.js'; // 第4幕
import { PART6_C18D_OPEN } from '../maps/c18d-flags.js';
import { applyCh19a, CH19A_OBJECTIVE_TARGETS, CH19A_OBJECTIVE_TALK } from './story-c19a.js'; // 第2章 第1幕
import { PART6_C19A_OPEN } from '../maps/c19a-flags.js';
import { applyCh19b, CH19B_OBJECTIVE_TARGETS, CH19B_OBJECTIVE_TALK } from './story-c19b.js'; // 第2幕
import { PART6_C19B_OPEN } from '../maps/c19b-flags.js';

import { applyOwnerSees } from './owner-sees.js'; // リーダーが 見ない まま 進まない ように
import { applyCalls16 } from './family-call-c16.js'; // 見せ場の 前に、まだ 来ていない 家族を 呼ぶ
import { applyFinds16 } from './story-c16-finds.js'; // 第158回: 発見帳のつづき

// 山へ 行く 目標の 行き先: 谷の 西の 出口・東の 出口。もう 1つの 山からは、谷を 通って
const at = (map, p) => ({ map, x: p.x, y: p.y }), W = at(C16A_MAP.valley, { x: 0, y: 36 }), E = at(C16A_MAP.valley, { x: 71, y: 36 }), outB = at(C16B_MAP.foot, { x: 27, y: 59 }), outC = at(C16C_MAP.foot, { x: 0, y: 14 }), inB = at(C16B_MAP.foot, { x: FB.arrive.x, y: FB.startScene.y }), inC = at(C16C_MAP.foot, { x: FC.startScene.x, y: FC.arrive.y }); // in … 着いて すぐの 場面
const GO = { [C16BC_GO]: [W, E, inB, inC], [C16B_OBJ.go]: [outC, W, inB], [C16C_OBJ.go]: [outB, E, inC] };
const GO_TALK = { [C16BC_GO]: { self: '谷の西が赤い山、東が青い山。', bold: 'どっちからでも、いいぜ！', kind: '好きな方から、行きましょう。', kid: 'あかと、あお！　どっちにする？' } };
export function ch16bcTables(openB = PART5_C16B_OPEN, openC = PART5_C16C_OPEN, openD = PART5_C16D_OPEN, openE = PART5_C17A_OPEN, openF = PART5_C17B_OPEN, openG = PART5_C17C_OPEN, openH = PART5_C17D_OPEN, openI = PART6_C18A_OPEN, openJ = PART6_C18B_OPEN, openK = PART6_C18C_OPEN, openL = PART6_C18D_OPEN, openM = PART6_C19A_OPEN, openN = PART6_C19B_OPEN) {
  if (!openB && !openC) return { progress: [], targets: {}, talk: {} };
  return { progress: ALL, targets: { ...GO, ...(openB ? CH16B_OBJECTIVE_TARGETS : {}), ...(openC ? CH16C_OBJECTIVE_TARGETS : {}), ...(openD ? CH16D_OBJECTIVE_TARGETS : {}), ...(openE ? CH17A_OBJECTIVE_TARGETS : {}), ...(openF ? CH17B_OBJECTIVE_TARGETS : {}), ...(openG ? CH17C_OBJECTIVE_TARGETS : {}), ...(openH ? CH17D_OBJECTIVE_TARGETS : {}), ...(openI ? CH18A_OBJECTIVE_TARGETS : {}), ...(openJ ? CH18B_OBJECTIVE_TARGETS : {}), ...(openK ? CH18C_OBJECTIVE_TARGETS : {}), ...(openL ? CH18D_OBJECTIVE_TARGETS : {}), ...(openM ? CH19A_OBJECTIVE_TARGETS : {}), ...(openN ? CH19B_OBJECTIVE_TARGETS : {}) }, talk: { ...GO_TALK, ...(openB ? CH16B_OBJECTIVE_TALK : {}), ...(openC ? CH16C_OBJECTIVE_TALK : {}), ...(openD ? CH16D_OBJECTIVE_TALK : {}), ...(openE ? CH17A_OBJECTIVE_TALK : {}), ...(openF ? CH17B_OBJECTIVE_TALK : {}), ...(openG ? CH17C_OBJECTIVE_TALK : {}), ...(openH ? CH17D_OBJECTIVE_TALK : {}), ...(openI ? CH18A_OBJECTIVE_TALK : {}), ...(openJ ? CH18B_OBJECTIVE_TALK : {}), ...(openK ? CH18C_OBJECTIVE_TALK : {}), ...(openL ? CH18D_OBJECTIVE_TALK : {}), ...(openM ? CH19A_OBJECTIVE_TALK : {}), ...(openN ? CH19B_OBJECTIVE_TALK : {}) } };
}
const T = ch16bcTables();
export const CH16BC_PROGRESS = T.progress;
export const CH16BC_OBJECTIVE_TARGETS = T.targets;
export const CH16BC_OBJECTIVE_TALK = T.talk;
export function applyCh16bc(SCRIPTS, STORY_SCRIPTS) {
  if (PART5_C16B_OPEN || PART5_C16C_OPEN) C16A_NEXT.obj = C16BC_GO;
  applyCh16b(SCRIPTS, STORY_SCRIPTS, { open: PART5_C16B_OPEN });
  applyCh16c(SCRIPTS, STORY_SCRIPTS, { open: PART5_C16C_OPEN });
  applyCh16d(SCRIPTS, STORY_SCRIPTS, { open: PART5_C16D_OPEN });
  applyFinds16(SCRIPTS);
  applyCh17a(SCRIPTS, STORY_SCRIPTS, { open: PART5_C17A_OPEN });
  applyCh17b(SCRIPTS, STORY_SCRIPTS, { open: PART5_C17B_OPEN });
  applyCh17c(SCRIPTS, STORY_SCRIPTS, { open: PART5_C17C_OPEN, next: C17B_NEXT }); // 第3幕
  applyCh17d(SCRIPTS, STORY_SCRIPTS, { open: PART5_C17D_OPEN, next: C17C_NEXT }); // 第4幕
  applyCh18a(SCRIPTS, STORY_SCRIPTS, { open: PART6_C18A_OPEN }); // 第6部
  applyCh18b(SCRIPTS, STORY_SCRIPTS, { open: PART6_C18B_OPEN }); // 第2幕（第1幕の あと）
  applyCh18c(SCRIPTS, STORY_SCRIPTS, { open: PART6_C18C_OPEN }); // 第3幕
  applyCh18d(SCRIPTS, STORY_SCRIPTS, { open: PART6_C18D_OPEN }); // 第4幕
  applyCh19a(SCRIPTS, STORY_SCRIPTS, { open: PART6_C19A_OPEN }); // 第2章 第1幕
  applyCh19b(SCRIPTS, STORY_SCRIPTS, { open: PART6_C19B_OPEN }); // 第2幕
  applyCalls16(SCRIPTS); // さいごに
  applyOwnerSees(SCRIPTS);
}
