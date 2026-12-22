














import { C9A_LINE } from '../maps/c9a-flags.js?v=9507974a6014';

import { applyCh9a, CH9A_PROGRESS, CH9A_OBJECTIVE_TARGETS, CH9A_OBJECTIVE_TALK, C9A_OBJ } from './story-c9a.js?v=9507974a6014';

import { C9B_LINE } from '../maps/c9b-flags.js?v=9507974a6014';
import { applyCh9b, CH9B_PROGRESS, CH9B_OBJECTIVE_TARGETS, CH9B_OBJECTIVE_TALK, C9B_OBJ } from './story-c9b.js?v=9507974a6014';

import { C9C_LINE } from '../maps/c9c-flags.js?v=9507974a6014';
import { applyCh9c, CH9C_PROGRESS, CH9C_OBJECTIVE_TARGETS, CH9C_OBJECTIVE_TALK, C9C_OBJ } from './story-c9c.js?v=9507974a6014';

import { C9D_LINE } from '../maps/c9d-flags.js?v=9507974a6014';
import { applyCh9d, CH9D_PROGRESS, CH9D_OBJECTIVE_TARGETS, CH9D_OBJECTIVE_TALK, C9D_OBJ } from './story-c9d.js?v=9507974a6014';

import { PART3_C10A_OPEN, C10A_START_OBJ } from './story-c10.js?v=9507974a6014';




export const CH9_STEPS = [...C9A_LINE, ...C9B_LINE, ...C9C_LINE, ...C9D_LINE];



export const C9_TITLE = {
part: '第3部　ほしのね',
chapter: '第1章　落ちてきた星の子',
act: '第1幕　星ふるえの夜',
};

export function c9TitleSteps() {
return [
['chapter', C9_TITLE.part, C9_TITLE.chapter],
['chapter', C9_TITLE.chapter, C9_TITLE.act],
];
}

export const C9B_TITLE = { chapter: C9_TITLE.chapter, act: '第2幕　鉱山の底の先' };
export const c9bTitleSteps = () => [['chapter', C9B_TITLE.chapter, C9B_TITLE.act]];

export const C9C_TITLE = { chapter: C9_TITLE.chapter, act: '第3幕　さかさのピラミッド' };
export const c9cTitleSteps = () => [['chapter', C9C_TITLE.chapter, C9C_TITLE.act]];

export const C9D_TITLE = { chapter: C9_TITLE.chapter, act: '第4幕　星の墓場' };
export const c9dTitleSteps = () => [['chapter', C9D_TITLE.chapter, C9D_TITLE.act]];



export const PART3_OPEN = true;

export const PART2_END_OBJ = '第2部　完！第3部へ（続きはアップデートで！）';

export const C9_OBJ = {
start: 'ホシフル村の星祭りに行こう（ホシミばあちゃんが呼んでいる）',
};

export const part2ClearObjective = (open = PART3_OPEN) => (open ? C9_OBJ.start : PART2_END_OBJ);

export const C9_START_TALK = {
self: '今日は、1年に一度の星祭りだ。ホシミばあちゃんが呼んでいる。ホシフル村へ行こう。',
bold: '星祭りか！あれから、もう1年だな。ホシフル村へ行こうぜ！',
kind: 'ホシフル村の星祭りですね。ホシミばあちゃんが、待っていますよ。',
kid: 'ほしまつりだ！ホシフル村へ、いこう！',
};
export const C9_START_TARGETS = [{ npc: 'elder' }];




export const PART3_ACT2_OPEN = true;

export const act1ClearObjective = (open = PART3_ACT2_OPEN) => (open ? C9B_OBJ.start : C9A_OBJ.act1);

export const ACT1_END_OLD = C9A_OBJ.act1;
const ACT1_END = act1ClearObjective();
const swapAct1 = (k) => (k === C9A_OBJ.act1 ? ACT1_END : k);




export const PART3_ACT3_OPEN = true;

export const act2ClearObjective = (open = PART3_ACT3_OPEN) => (open ? C9C_OBJ.start : C9B_OBJ.act2);
export const ACT2_END_OLD = C9B_OBJ.act2;
const ACT2_END = act2ClearObjective();
const swapAct2 = (k) => (k === C9B_OBJ.act2 ? ACT2_END : k);




export const PART3_ACT4_OPEN = true;

export const act3ClearObjective = (open = PART3_ACT4_OPEN) => (open ? C9D_OBJ.start : C9C_OBJ.act3);
export const ACT3_END_OLD = C9C_OBJ.act3;
const ACT3_END = act3ClearObjective();
const swapAct3 = (k) => (k === C9C_OBJ.act3 ? ACT3_END : k);



export const act4ClearObjective = (open = PART3_C10A_OPEN) => (open ? C10A_START_OBJ : C9D_OBJ.act4);
export const ACT4_END_OLD = C9D_OBJ.act4;
const ACT4_END = act4ClearObjective();
const swapAct4 = (k) => (k === C9D_OBJ.act4 ? ACT4_END : k);





const swapKeys = (o, sw = swapAct1) => Object.fromEntries(Object.entries(o).map(([k, v]) => [sw(k), v]));
const CH9B_PROGRESS2 = CH9B_PROGRESS.map(([f, t]) => [f, swapAct2(t)]);
export const CH9_PROGRESS = [...CH9A_PROGRESS.map(([f, t]) => [f, swapAct1(t)]), ...(PART3_ACT2_OPEN ? CH9B_PROGRESS2 : []), ...(PART3_ACT3_OPEN ? CH9C_PROGRESS.map(([f, t]) => [f, swapAct3(t)]) : []), ...(PART3_ACT4_OPEN ? CH9D_PROGRESS.map(([f, t]) => [f, swapAct4(t)]) : [])];

export const CH9_OBJECTIVE_TARGETS = {
...swapKeys(CH9A_OBJECTIVE_TARGETS), ...(PART3_ACT2_OPEN ? swapKeys(CH9B_OBJECTIVE_TARGETS, swapAct2) : {}), ...(PART3_ACT3_OPEN ? swapKeys(CH9C_OBJECTIVE_TARGETS, swapAct3) : {}), ...(PART3_ACT4_OPEN ? swapKeys(CH9D_OBJECTIVE_TARGETS, swapAct4) : {}),
};

export const CH9_OBJECTIVE_TALK = {
...swapKeys(CH9A_OBJECTIVE_TALK), ...(PART3_ACT2_OPEN ? swapKeys(CH9B_OBJECTIVE_TALK, swapAct2) : {}), ...(PART3_ACT3_OPEN ? swapKeys(CH9C_OBJECTIVE_TALK, swapAct3) : {}), ...(PART3_ACT4_OPEN ? swapKeys(CH9D_OBJECTIVE_TALK, swapAct4) : {}),
};



export function applyCh9(SCRIPTS, STORY_SCRIPTS) {
applyCh9a(SCRIPTS, STORY_SCRIPTS, { title: c9TitleSteps, act1End: ACT1_END });

applyCh9b(SCRIPTS, STORY_SCRIPTS, { title: c9bTitleSteps, open: PART3_ACT2_OPEN, act2End: ACT2_END });

applyCh9c(SCRIPTS, STORY_SCRIPTS, { title: c9cTitleSteps, open: PART3_ACT3_OPEN, act3End: ACT3_END });

applyCh9d(SCRIPTS, STORY_SCRIPTS, { title: c9dTitleSteps, open: PART3_ACT4_OPEN, act4End: ACT4_END });
}
