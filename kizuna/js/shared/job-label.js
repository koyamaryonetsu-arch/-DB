













import { JOBS, JOB_HINTS } from './data/jobs.js?v=d0c8a3112ff6';




export function isMasc(who) {
if (!who || typeof who !== 'object' || who.mon) return false;
return !!who.look && typeof who.look === 'object' && who.look.body !== 1;
}

const cache = new WeakMap();
export function jobFor(jobId, who) {
const j = JOBS[jobId];
if (!j || !j.masc || !isMasc(who)) return j;
let m = cache.get(j);
if (!m) {
m = { ...j, ...j.masc };
delete m.masc;
delete m.hint;
cache.set(j, m);
}
return m;
}

export function jobLabel(jobId, who) {
return jobFor(jobId, who)?.name || '';
}

export function jobShort(jobId, who) {
const j = jobFor(jobId, who);
return j?.short || j?.name || '';
}

export function jobHint(jobId, who) {
return (isMasc(who) && JOBS[jobId]?.masc?.hint) || JOB_HINTS[jobId] || '';
}
