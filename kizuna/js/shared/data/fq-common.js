


import { JOBS, jobAncestry, JOB_MAX_LEVEL } from './jobs.js?v=fa5bfdad8296';
import { FAMILY_VEHICLES } from './vehicles-family.js?v=fa5bfdad8296';

import { TOKEI_VEHICLES } from './vehicles-tokei.js?v=fa5bfdad8296';

export const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
export const N = (...lines) => lines.map((l) => ['say', null, l]);



const lineCache = new Map();
export function jobLine(roots) {
const key = roots.join(',');
if (lineCache.has(key)) return lineCache.get(key);
const set = new Set();
for (const id of Object.keys(JOBS)) if (roots.some((r) => jobAncestry(id).has(r))) set.add(id);
lineCache.set(key, set);
return set;
}

export function jobLineNames(roots) {
return [...jobLine(roots)].sort((a, b) => (JOBS[a].tier || 0) - (JOBS[b].tier || 0)).map((id) => JOBS[id].name);
}

export function inLine(c, roots) {
if (!c || c.species) return false;
const line = jobLine(roots);
if (line.has(c.job)) return true;
return Object.keys(c.jobs || {}).some((j) => line.has(j) && (c.jobs[j]?.lv || 0) >= JOB_MAX_LEVEL);
}


export function lineMember(chars, roots) {
const list = (chars || []).filter(Boolean);
const line = jobLine(roots);
return list.find((c) => !c.species && line.has(c.job)) || list.find((c) => inLine(c, roots)) || null;
}
export function partyHasLine(chars, roots) {
return !!lineMember(chars, roots);
}
const partyOfCtx = (x) => (x.partyChars ? x.partyChars() : [x.c].filter(Boolean));
export const proOf = (x, q) => lineMember(partyOfCtx(x), q.roots);


export function needText(q) {
const names = jobLineNames(q.roots);
const list = names.slice(0, 4).join('・') + (names.length > 4 ? ' など' : '');
return [`${q.job}の人が、パーティーにいてくれたら…。`, `（${list}の人か、マスターした人と、一緒に来よう。\n酒場の仲間や、家族の仲間でもいいよ）`];
}
export const need = (q) => N(...needText(q));


export function vehicleSteps(id) {
const v = FAMILY_VEHICLES[id] || TOKEI_VEHICLES[id];
return [
['call', (run) => {
for (const m of run.everyone) {
const c = m.char;
if (!Array.isArray(c.vehicles)) c.vehicles = [];
if (!c.vehicles.includes(id)) c.vehicles.push(id);
}
run.world.markDirty();
run.say(`${run.who()}は${v.name}をもらった！\n（メニューの「乗り物」で、走る時に乗れる）`);
}],
['sfx', 'key'],
];
}


export const cnt = (f, list) => list.filter((k) => f(k)).length;
export const firstMissing = (f, list) => list.findIndex((k) => !f(k));
