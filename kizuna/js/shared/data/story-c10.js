









import { C10A_LINE } from '../maps/c10a-flags.js?v=fa5bfdad8296';
import { applyCh10a, CH10A_PROGRESS, CH10A_OBJECTIVE_TARGETS, CH10A_OBJECTIVE_TALK, C10A_OBJ } from './story-c10a.js?v=fa5bfdad8296';

import { C10B_LINE } from '../maps/c10b-flags.js?v=fa5bfdad8296';
import { applyCh10b, CH10B_PROGRESS, CH10B_OBJECTIVE_TARGETS, CH10B_OBJECTIVE_TALK, C10B_OBJ } from './story-c10b.js?v=fa5bfdad8296';

import { C10C_LINE } from '../maps/c10c-flags.js?v=fa5bfdad8296';
import { applyCh10c, CH10C_PROGRESS, CH10C_OBJECTIVE_TARGETS, CH10C_OBJECTIVE_TALK, C10C_OBJ } from './story-c10c.js?v=fa5bfdad8296';

import { C10D_LINE } from '../maps/c10d-flags.js?v=fa5bfdad8296';
import { applyCh10d, CH10D_PROGRESS, CH10D_OBJECTIVE_TARGETS, CH10D_OBJECTIVE_TALK, C10D_OBJ } from './story-c10d.js?v=fa5bfdad8296';

import { PART3_C11A_OPEN, C11A_START_OBJ } from './story-c11.js?v=fa5bfdad8296';




export const PART3_C10A_OPEN = true;




export const PART3_C10B_OPEN = true;




export const PART3_C10C_OPEN = true;




export const PART3_C10D_OPEN = true;






export const CH10_STEPS = [...C10A_LINE, ...C10B_LINE, ...C10C_LINE, ...C10D_LINE];


export const C10_TITLE = {
chapter: '第2章　七つの星の音',
act: '第1幕　赤と緑',
};
export const c10TitleSteps = () => [['chapter', C10_TITLE.chapter, C10_TITLE.act]];

export const C10B_TITLE = { chapter: C10_TITLE.chapter, act: '第2幕　青と白' };
export const c10bTitleSteps = () => [['chapter', C10B_TITLE.chapter, C10B_TITLE.act]];

export const C10C_TITLE = { chapter: C10_TITLE.chapter, act: '第3幕　むらさきと、うばわれた音' };
export const c10cTitleSteps = () => [['chapter', C10C_TITLE.chapter, C10C_TITLE.act]];

export const C10D_TITLE = { chapter: C10_TITLE.chapter, act: '第4幕　金の音と、星の橋' };
export const c10dTitleSteps = () => [['chapter', C10D_TITLE.chapter, C10D_TITLE.act]];


export const C10A_START_OBJ = C10A_OBJ.start;




export const act1ClearObjective = (open = PART3_C10B_OPEN) => (open ? C10B_OBJ.start : C10A_OBJ.act1);
const dropOld = (open) => (t) => !(open && t === C10A_OBJ.act1);


export const act2ClearObjective = (open = PART3_C10C_OPEN) => (open ? C10C_OBJ.start : C10B_OBJ.act2);
const dropOld2 = (open) => (t) => !(open && t === C10B_OBJ.act2);


export const act3ClearObjective = (open = PART3_C10D_OPEN) => (open ? C10D_OBJ.start : C10C_OBJ.act3);
const dropOld3 = (open) => (t) => !(open && t === C10C_OBJ.act3);


export const act4ClearObjective = (open = PART3_C11A_OPEN) => (open ? C11A_START_OBJ : C10D_OBJ.act4);
const dropOld4 = (open) => (t) => !(open && t === C10D_OBJ.act4);
const OPEN_A = PART3_C10A_OPEN, OPEN_B = OPEN_A && PART3_C10B_OPEN, OPEN_C = OPEN_B && PART3_C10C_OPEN, OPEN_D = OPEN_C && PART3_C10D_OPEN;
const pick = (obj, keep) => Object.fromEntries(Object.entries(obj).filter(([k]) => keep(k)));
export const CH10_PROGRESS = [
...(OPEN_A ? CH10A_PROGRESS.filter(([, t]) => dropOld(PART3_C10B_OPEN)(t)) : []),
...(OPEN_B ? CH10B_PROGRESS.filter(([, t]) => dropOld2(OPEN_C)(t)) : []),
...(OPEN_C ? CH10C_PROGRESS.filter(([, t]) => dropOld3(OPEN_D)(t)) : []),
...(OPEN_D ? CH10D_PROGRESS.filter(([, t]) => dropOld4(OPEN_D && PART3_C11A_OPEN)(t)) : []),
];
export const CH10_OBJECTIVE_TARGETS = {
...(OPEN_A ? pick(CH10A_OBJECTIVE_TARGETS, dropOld(PART3_C10B_OPEN)) : {}),
...(OPEN_B ? pick(CH10B_OBJECTIVE_TARGETS, dropOld2(OPEN_C)) : {}),
...(OPEN_C ? pick(CH10C_OBJECTIVE_TARGETS, dropOld3(OPEN_D)) : {}),
...(OPEN_D ? pick(CH10D_OBJECTIVE_TARGETS, dropOld4(OPEN_D && PART3_C11A_OPEN)) : {}),
};
export const CH10_OBJECTIVE_TALK = {
...(OPEN_A ? pick(CH10A_OBJECTIVE_TALK, dropOld(PART3_C10B_OPEN)) : {}),
...(OPEN_B ? pick(CH10B_OBJECTIVE_TALK, dropOld2(OPEN_C)) : {}),
...(OPEN_C ? pick(CH10C_OBJECTIVE_TALK, dropOld3(OPEN_D)) : {}),
...(OPEN_D ? pick(CH10D_OBJECTIVE_TALK, dropOld4(OPEN_D && PART3_C11A_OPEN)) : {}),
};


export function applyCh10(SCRIPTS, STORY_SCRIPTS) {
applyCh10a(SCRIPTS, STORY_SCRIPTS, { title: c10TitleSteps, open: PART3_C10A_OPEN, act1Obj: act1ClearObjective() });
applyCh10b(SCRIPTS, STORY_SCRIPTS, { title: c10bTitleSteps, open: OPEN_B, act2Obj: act2ClearObjective() });
applyCh10c(SCRIPTS, STORY_SCRIPTS, { title: c10cTitleSteps, open: OPEN_C, act3Obj: act3ClearObjective() });
applyCh10d(SCRIPTS, STORY_SCRIPTS, { title: c10dTitleSteps, open: OPEN_D, act4Obj: act4ClearObjective() });
}
