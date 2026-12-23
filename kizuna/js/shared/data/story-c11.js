












import { C11A_LINE } from '../maps/c11a-flags.js?v=fa5bfdad8296';
import { applyCh11a, CH11A_PROGRESS, CH11A_OBJECTIVE_TARGETS, CH11A_OBJECTIVE_TALK, C11A_OBJ } from './story-c11a.js?v=fa5bfdad8296';

import { C11B_LINE } from '../maps/c11b-flags.js?v=fa5bfdad8296';
import { applyCh11b, CH11B_PROGRESS, CH11B_OBJECTIVE_TARGETS, CH11B_OBJECTIVE_TALK, C11B_OBJ } from './story-c11b.js?v=fa5bfdad8296';

import { C11C_LINE } from '../maps/c11c-flags.js?v=fa5bfdad8296';
import { applyCh11c, CH11C_PROGRESS, CH11C_OBJECTIVE_TARGETS, CH11C_OBJECTIVE_TALK, C11C_OBJ } from './story-c11c.js?v=fa5bfdad8296';

import { C11D_LINE } from '../maps/c11d-flags.js?v=fa5bfdad8296';
import { applyCh11d, CH11D_PROGRESS, CH11D_OBJECTIVE_TARGETS, CH11D_OBJECTIVE_TALK, C11D_OBJ } from './story-c11d.js?v=fa5bfdad8296';


import { part3ClearObjective, isPart3EndOld } from './story-c12.js?v=fa5bfdad8296';





export const PART3_C11A_OPEN = true;





export const PART3_C11B_OPEN = true;





export const PART3_C11C_OPEN = true;





export const PART3_C11D_OPEN = true;






export const CH11_STEPS = [...C11A_LINE, ...C11B_LINE, ...C11C_LINE, ...C11D_LINE];


export const C11_TITLE = {
chapter: '第3章　星の海',
act: '第1幕　星の船と、星座の島',
};
export const c11aTitleSteps = () => [['chapter', C11_TITLE.chapter, C11_TITLE.act]];

export const C11B_TITLE = { chapter: C11_TITLE.chapter, act: '第2幕　月の都と、名前のランプ' };
export const c11bTitleSteps = () => [['chapter', C11B_TITLE.chapter, C11B_TITLE.act]];

export const C11C_TITLE = { chapter: C11_TITLE.chapter, act: '第3幕　はかりの回廊と、二つの光' };
export const c11cTitleSteps = () => [['chapter', C11C_TITLE.chapter, C11C_TITLE.act]];

export const C11D_TITLE = { chapter: C11_TITLE.chapter, act: '第4幕　かがやきの女王と、八つめの音' };
export const c11dTitleSteps = () => [['chapter', C11D_TITLE.chapter, C11D_TITLE.act]];


export const C11A_START_OBJ = C11A_OBJ.start;


export const act1ClearObjective = (open = PART3_C11B_OPEN) => (open ? C11B_OBJ.start : C11A_OBJ.act1);
const dropOld1 = (open) => (t) => !(open && t === C11A_OBJ.act1);


export const act2ClearObjective = (open = PART3_C11C_OPEN) => (open ? C11C_OBJ.start : C11B_OBJ.act2);
const dropOld2 = (open) => (t) => !(open && t === C11B_OBJ.act2);


export const act3ClearObjective = (open = PART3_C11D_OPEN) => (open ? C11D_OBJ.start : C11C_OBJ.act3);
const dropOld3 = (open) => (t) => !(open && t === C11C_OBJ.act3);
const pick = (obj, keep) => Object.fromEntries(Object.entries(obj).filter(([k]) => keep(k)));


const OPEN_A = PART3_C11A_OPEN, OPEN_B = OPEN_A && PART3_C11B_OPEN, OPEN_C = OPEN_B && PART3_C11C_OPEN, OPEN_D = OPEN_C && PART3_C11D_OPEN;
export const CH11_PROGRESS = [
...(OPEN_A ? CH11A_PROGRESS.filter(([, t]) => dropOld1(OPEN_B)(t)) : []),
...(OPEN_B ? CH11B_PROGRESS.filter(([, t]) => dropOld2(OPEN_C)(t)) : []),
...(OPEN_C ? CH11C_PROGRESS.filter(([, t]) => dropOld3(OPEN_D)(t)) : []),
...(OPEN_D ? CH11D_PROGRESS.filter(([, t]) => !isPart3EndOld(t)) : []),
];
export const CH11_OBJECTIVE_TARGETS = {
...(OPEN_A ? pick(CH11A_OBJECTIVE_TARGETS, dropOld1(OPEN_B)) : {}), ...(OPEN_B ? pick(CH11B_OBJECTIVE_TARGETS, dropOld2(OPEN_C)) : {}),
...(OPEN_C ? pick(CH11C_OBJECTIVE_TARGETS, dropOld3(OPEN_D)) : {}), ...(OPEN_D ? pick(CH11D_OBJECTIVE_TARGETS, (t) => !isPart3EndOld(t)) : {}),
};
export const CH11_OBJECTIVE_TALK = {
...(OPEN_A ? pick(CH11A_OBJECTIVE_TALK, dropOld1(OPEN_B)) : {}), ...(OPEN_B ? pick(CH11B_OBJECTIVE_TALK, dropOld2(OPEN_C)) : {}),
...(OPEN_C ? pick(CH11C_OBJECTIVE_TALK, dropOld3(OPEN_D)) : {}), ...(OPEN_D ? pick(CH11D_OBJECTIVE_TALK, (t) => !isPart3EndOld(t)) : {}),
};


export function applyCh11(SCRIPTS, STORY_SCRIPTS) {
applyCh11a(SCRIPTS, STORY_SCRIPTS, { title: c11aTitleSteps, open: PART3_C11A_OPEN, act1Obj: act1ClearObjective(), act2Open: OPEN_B });

applyCh11b(SCRIPTS, STORY_SCRIPTS, { title: c11bTitleSteps, open: OPEN_B, act2Obj: act2ClearObjective(OPEN_C) });

applyCh11c(SCRIPTS, STORY_SCRIPTS, { title: c11cTitleSteps, open: OPEN_C, act3Obj: act3ClearObjective(OPEN_D) });


applyCh11d(SCRIPTS, STORY_SCRIPTS, { title: c11dTitleSteps, open: OPEN_D, act4Obj: part3ClearObjective() });
}
