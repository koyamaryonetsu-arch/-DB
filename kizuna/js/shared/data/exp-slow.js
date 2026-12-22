
















import { MONSTERS } from './monsters.js?v=9507974a6014';

export const GROW_SLOW_FROM = 100;

export const GROW_MULT = [
[99, 1],
[100, 0.85],
[105, 0.66],
[110, 0.5],
[115, 0.37],
[120, 0.28],
[125, 0.235],
[130, 0.195],
[135, 0.16],
[140, 0.13],
[145, 0.105],
[150, 0.085],
[155, 0.072],
[160, 0.06],
[165, 0.048],
[170, 0.038],
[175, 0.03],
];


export function levelExpMult(level) {
const L = Math.floor(Number(level) || 1);
if (L < GROW_SLOW_FROM) return 1;
const last = GROW_MULT[GROW_MULT.length - 1];
if (L >= last[0]) return last[1];
for (let i = 1; i < GROW_MULT.length; i++) {
const [l1, m1] = GROW_MULT[i];
if (L > l1) continue;
const [l0, m0] = GROW_MULT[i - 1];
return m0 * Math.pow(m1 / m0, (L - l0) / (l1 - l0));
}
return last[1];
}


let topCache = 0;
export function storyTopLv() {
if (!topCache) {
for (const [id, m] of Object.entries(MONSTERS)) {
if (!m || m.boss || id.startsWith('tm_')) continue;
if (Number.isFinite(m.lv) && m.lv > topCache) topCache = m.lv;
}
}
return topCache || 1;
}


export const STORY_MARGIN = 3;





export const CATCH_FADE = 5;
export const CATCH_CURVE = 2;


const catchGap = (lv, catchLv) => Math.min(Number(catchLv) || 0, storyTopLv() + STORY_MARGIN) - lv;


export function catchUpMult(level, catchLv = 0, fade = CATCH_FADE) {
const lv = level || 1;
if (lv < GROW_SLOW_FROM) return 1;
const gap = catchGap(lv, catchLv);
if (gap <= 0) return levelExpMult(lv);
return gap >= fade ? 1 : Math.pow(levelExpMult(lv), (1 - gap / fade) ** CATCH_CURVE);
}


export function expCatchingUp(char, catchLv) {
return catchGap(char?.level || 1, catchLv) >= CATCH_FADE;
}




export function expGain(char, exp, catchLv = 0) {
if (!(exp > 0)) return 0;
const m = catchUpMult(char?.level, catchLv);
return m >= 1 ? exp : Math.max(1, Math.round(exp * m));
}


export function enemyCatchLv(c) {
const lv = Number(c?.lv);
if (!Number.isFinite(lv) || lv <= 0) return 0;
const base = MONSTERS[c.species]?.lv;

const story = Number.isFinite(base) && Math.abs(lv - base) < 0.01 && !c.rewardK && !c.rewardExpK && !String(c.species).startsWith('tm_');
return story ? lv + STORY_MARGIN : Math.min(lv, storyTopLv());
}


export function battleCatchLv(battle) {
let top = 0;
for (const c of battle?.combatants || []) if (c?.side === 'enemy') top = Math.max(top, enemyCatchLv(c));
return top;
}
