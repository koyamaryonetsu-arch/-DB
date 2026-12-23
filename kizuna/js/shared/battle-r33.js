





import { JOBS, SCHOOL_JOBS } from './data/jobs.js?v=9cac4326539a';

export const CLASSMATES_MAX = 3;


export function classmatesOf(b, c) {
if (c?.side !== 'ally') return 0;
return (b?.allies || []).filter((x) => x !== c && x.alive && !x.fled && SCHOOL_JOBS.includes(x.job)).length;
}


export function classmateMult(b, c) {
const per = c?.side === 'ally' ? JOBS[c.job]?.passive?.classmates : 0;
if (!per) return 1;
return 1 + per * Math.min(CLASSMATES_MAX, classmatesOf(b, c));
}
