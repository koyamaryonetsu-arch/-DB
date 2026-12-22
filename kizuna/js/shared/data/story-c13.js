
















import { C13_KINGDOMS, C13_ACT0 } from '../maps/c13-flags.js?v=9507974a6014';
import { PART4_C13A_OPEN, C13A } from '../maps/c13a-flags.js?v=9507974a6014';
import { C13_WAIT_OBJ, C13_ALL_OBJ, kingdomsObjective, kingdomsProgress, openKingdoms, kingdomSubsets, kingdomsLeftText, allKingdomsOpen } from './c13-kingdoms.js?v=9507974a6014';
import { applyCh13a, c13aTitleSteps, CH13A_PROGRESS, CH13A_OBJECTIVE_TARGETS, CH13A_OBJECTIVE_TALK, CH13A_GO_TARGETS } from './story-c13a.js?v=9507974a6014';

import { PART4_C13B_OPEN } from '../maps/c13b-flags.js?v=9507974a6014';
import { applyCh13b, c13bTitleSteps, CH13B_PROGRESS, CH13B_OBJECTIVE_TARGETS, CH13B_OBJECTIVE_TALK, CH13B_GO_TARGETS } from './story-c13b.js?v=9507974a6014';

import { PART4_C13C_OPEN } from '../maps/c13c-flags.js?v=9507974a6014';
import { applyCh13c, c13cTitleSteps, CH13C_PROGRESS, CH13C_OBJECTIVE_TARGETS, CH13C_OBJECTIVE_TALK, CH13C_GO_TARGETS } from './story-c13c.js?v=9507974a6014';

import { PART4_C13D_OPEN } from '../maps/c13d-flags.js?v=9507974a6014';
import { applyCh13d, c13dTitleSteps, CH13D_PROGRESS, CH13D_OBJECTIVE_TARGETS, CH13D_OBJECTIVE_TALK, CH13D_GO_TARGETS, C13D_OBJ } from './story-c13d.js?v=9507974a6014';



export const CH13_STEPS = [];


const KINGDOM_TABLES = {
c13a: { progress: CH13A_PROGRESS, targets: CH13A_OBJECTIVE_TARGETS, talk: CH13A_OBJECTIVE_TALK, go: CH13A_GO_TARGETS },
c13b: { progress: CH13B_PROGRESS, targets: CH13B_OBJECTIVE_TARGETS, talk: CH13B_OBJECTIVE_TALK, go: CH13B_GO_TARGETS },
c13c: { progress: CH13C_PROGRESS, targets: CH13C_OBJECTIVE_TARGETS, talk: CH13C_OBJECTIVE_TALK, go: CH13C_GO_TARGETS },
};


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



export function ch13Tables(list = C13_KINGDOMS, dOpen = PART4_C13D_OPEN) {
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

for (const k of ks) {
const T = KINGDOM_TABLES[k.key];
if (!T) continue;
for (const [f, text] of T.progress) progress.push([(c) => !!c.flags?.[f] && !c.flags?.[k.clear], text]);
Object.assign(targets, T.targets);
Object.assign(talk, T.talk);
}

if (d) {
for (const [f, text] of CH13D_PROGRESS) progress.push([(c) => !!c.flags?.[f], text]);
Object.assign(targets, CH13D_OBJECTIVE_TARGETS);
Object.assign(talk, CH13D_OBJECTIVE_TALK);
}
return { progress, targets, talk };
}
const TABLES = ch13Tables();
export const CH13_PROGRESS = TABLES.progress;
export const CH13_OBJECTIVE_TARGETS = TABLES.targets;
export const CH13_OBJECTIVE_TALK = TABLES.talk;


export function applyCh13(SCRIPTS, STORY_SCRIPTS) {

applyCh13a(SCRIPTS, STORY_SCRIPTS, { title: c13aTitleSteps, open: PART4_C13A_OPEN, act1Obj: (has) => kingdomsObjective(has) });

applyCh13b(SCRIPTS, STORY_SCRIPTS, { title: c13bTitleSteps, open: PART4_C13B_OPEN, act2Obj: (has) => kingdomsObjective(has) });

applyCh13c(SCRIPTS, STORY_SCRIPTS, { title: c13cTitleSteps, open: PART4_C13C_OPEN, act3Obj: (has) => kingdomsObjective(has) });

applyCh13d(SCRIPTS, STORY_SCRIPTS, { title: c13dTitleSteps, open: PART4_C13D_OPEN });
}

export { C13_WAIT_OBJ, C13_ALL_OBJ, C13_ACT0, C13A };
