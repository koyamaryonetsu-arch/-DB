














import { PART4_C12A_OPEN, C12A_ACT0, C12A_LINE, C12A_GAMON, PART4_TITLE, C12_CHAPTER_TITLE, C12A_ACT_TITLE } from '../maps/c12a-flags.js?v=fa5bfdad8296';
import { C11D_OBJ } from './story-c11d.js?v=fa5bfdad8296';

import { applyCh12a, CH12A_PROGRESS, CH12A_OBJECTIVE_TARGETS, CH12A_OBJECTIVE_TALK, C12A_OBJ } from './story-c12a.js?v=fa5bfdad8296';

import { PART4_C12B_OPEN, C12B_LINE } from '../maps/c12b-flags.js?v=fa5bfdad8296';
import { applyCh12b, c12bTitleSteps, CH12B_PROGRESS, CH12B_OBJECTIVE_TARGETS, CH12B_OBJECTIVE_TALK, C12B_OBJ } from './story-c12b.js?v=fa5bfdad8296';

import { PART4_C12C_OPEN, C12C_LINE } from '../maps/c12c-flags.js?v=fa5bfdad8296';
import { applyCh12c, c12cTitleSteps, CH12C_PROGRESS, CH12C_OBJECTIVE_TARGETS, CH12C_OBJECTIVE_TALK, C12C_OBJ } from './story-c12c.js?v=fa5bfdad8296';

import { PART4_C12D_OPEN, C12D_LINE } from '../maps/c12d-flags.js?v=fa5bfdad8296';
import { applyCh12d, c12dTitleSteps, CH12D_PROGRESS, CH12D_OBJECTIVE_TARGETS, CH12D_OBJECTIVE_TALK, C12D_OBJ } from './story-c12d.js?v=fa5bfdad8296';

import { anyKingdomOpen, kingdomsObjective } from './c13-kingdoms.js?v=fa5bfdad8296';
import { C13_KINGDOMS } from '../maps/c13-flags.js?v=fa5bfdad8296';



export const CH12_STEPS = [...C12A_LINE, ...C12B_LINE, ...C12C_LINE, ...C12D_LINE];


export const C12_TITLE = {
part: `第4部　${PART4_TITLE}`,
chapter: `第1章　${C12_CHAPTER_TITLE}`,
act: `第1幕　${C12A_ACT_TITLE}`,
};

export const c12aTitleSteps = () => [
['chapter', C12_TITLE.part, C12_TITLE.chapter],
['chapter', C12_TITLE.chapter, C12_TITLE.act],
];



export const PART3_END_OBJ = C11D_OBJ.act4;

export const C12_OBJ = {
start: 'カモメ港へ行こう（流れついた手紙が届いた）',
};
export const part3ClearObjective = (open = PART4_C12A_OPEN) => (open ? C12_OBJ.start : PART3_END_OBJ);

export const isPart3EndOld = (t, open = PART4_C12A_OPEN) => !!open && t === PART3_END_OBJ;

export const C12_START_TALK = {
self: '海の向こうから、手紙が流れついたらしい。カモメ港の港長ガモンさんに、会いに行こう。',
bold: '流れついた手紙だって？カモメ港へ行こうぜ！',
kind: 'カモメ港の港長さんが、手紙を預かっているそうですよ。',
kid: 'おてがみだって！カモメ港へ、いこう！',
};
export const C12_START_TARGETS = [{ npc: C12A_GAMON }];







export const c12aAct1Objective = (open12b = PART4_C12B_OPEN) => (open12b ? C12B_OBJ.go : C12A_OBJ.act1);


export const c12bAct2Objective = (open12c = PART4_C12C_OPEN) => (open12c ? C12C_OBJ.go : C12B_OBJ.act2);


export const c12cAct3Objective = (open12d = PART4_C12D_OPEN) => (open12d ? C12D_OBJ.go : C12C_OBJ.act3);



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




export function applyCh12(SCRIPTS, STORY_SCRIPTS) {

applyCh12a(SCRIPTS, STORY_SCRIPTS, { title: c12aTitleSteps, open: PART4_C12A_OPEN, act1Obj: c12aAct1Objective() });

applyCh12b(SCRIPTS, STORY_SCRIPTS, { title: c12bTitleSteps, open: PART4_C12B_OPEN, act2Obj: c12bAct2Objective() });

applyCh12c(SCRIPTS, STORY_SCRIPTS, { title: c12cTitleSteps, open: PART4_C12C_OPEN, act3Obj: c12cAct3Objective() });

applyCh12d(SCRIPTS, STORY_SCRIPTS, { title: c12dTitleSteps, open: PART4_C12D_OPEN, act4Obj: c12dAct4Objective() });
}
