













import { ABILITIES } from './data/abilities.js?v=d0c8a3112ff6';
import { DUAL_TECHS, groupJobs } from './data/dual.js?v=d0c8a3112ff6';
import { isMasc } from './job-label.js?v=d0c8a3112ff6';




export { isMasc };

const cache = new WeakMap();
const merged = (base, over) => {
let m = cache.get(base);

if (!m || m.effect !== base.effect || m.desc !== (over.desc ?? base.desc)) {
m = { ...base, ...over };
delete m.masc;
cache.set(base, m);
}
return m;
};



const byCache = new WeakMap();
function byFor(a, sp) {
let m = byCache.get(a);
if (!m) byCache.set(a, (m = {}));
if (!m[sp]) {
m[sp] = { ...a, ...a.by[sp] };
delete m[sp].by;
delete m[sp].masc;
}
return m[sp];
}

export function abilityFor(ab, who) {
const a = typeof ab === 'string' ? ABILITIES[ab] : ab;
const sp = a?.by && (who?.base || who?.species);
if (sp && a.by[sp]) return byFor(a, sp);
if (!a || !a.masc || !isMasc(who)) return a;
return merged(a, a.masc);
}

export function abilityLabel(ab, who) {
return abilityFor(ab, who)?.name || '';
}



export function dualMasc(t, members) {
if (!t?.masc) return false;
const jobs = groupJobs(t.need[t.masc.group || 0] || []);
return (members || []).some((m) => m && jobs.has(m.job) && isMasc(m));
}

export function dualFor(t0, members) {
const t = typeof t0 === 'string' ? DUAL_TECHS[t0] : t0;
if (!t || !dualMasc(t, members)) return t;
let m = cache.get(t);
if (!m) {
const { says, group, ...over } = t.masc;
m = { ...t, ...over, parts: says ? t.parts.map((p, i) => (says[i] && p.say ? { ...p, say: says[i] } : p)) : t.parts };
delete m.masc;
cache.set(t, m);
}
return m;
}

export function dualLabel(t, members) {
return dualFor(t, members)?.name || '';
}


export function dualForView(t0, viewer, party = []) {
const t = typeof t0 === 'string' ? DUAL_TECHS[t0] : t0;
if (!t?.masc) return t;
const jobs = groupJobs(t.need[t.masc.group || 0] || []);
return dualFor(t, viewer && jobs.has(viewer.job) ? [viewer] : [viewer, ...party]);
}
