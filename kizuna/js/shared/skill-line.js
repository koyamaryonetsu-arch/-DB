















import { ABILITIES } from './data/abilities.js?v=bcf5f347c9f8';
import { JOBS, jobAncestry } from './data/jobs.js?v=bcf5f347c9f8';
import { skillStdPower } from './skill-sort.js?v=bcf5f347c9f8';


const SIZE_KEYS = new Set(['base', 'mult', 'acc', 'thr', 'critBonus', 'dur', 'chance', 'hpRatio', 'add', 'hits', 'turns']);


function featsOf(e, pre = '', out = new Set()) {
for (const [k, v] of Object.entries(e || {})) {

if (k === 'type' || k === 'element' || k === 'idn' || SIZE_KEYS.has(k)) continue;
if (v && typeof v === 'object' && !Array.isArray(v)) {
out.add(pre + k);
featsOf(v, `${pre}${k}.`, out);
} else if (typeof v === 'string') out.add(`${pre}${k}=${v}`);
else if (Array.isArray(v)) out.add(`${pre}${k}=${v.join('/')}`);
else if (v) out.add(pre + k);
}
return out;
}


function nameNear(l, h) {
if (!l || !h) return false;
if ((l.length >= 2 && h.includes(l)) || (h.length >= 2 && l.includes(h))) return true;
let i = 0;
while (i < l.length && l[i] === h[i]) i++;
return i >= 2;
}

let ROWS = null;
function build() {

const learners = {};
for (const j of Object.values(JOBS)) for (const [, id] of j.learn || []) (learners[id] || (learners[id] = new Set())).add(j.id);
const rows = new Map();
for (const [id, a] of Object.entries(ABILITIES)) {
if (!a?.effect || a.kind === 'monster' || a.kind === 'bond') continue;
const e = a.effect;
if (e.type === 'multi' || e.type === 'random') continue;
const pow = skillStdPower(id);
if (!(pow > 0)) continue;
const sec = a.kind === 'spell' || a.spellLike ? 'spell' : 'skill';
rows.set(id, {
key: [sec, a.target, e.type, e.element || '', e.stat || ''].join('|'),
pow,
feats: featsOf(e),
jobs: a.job ? [a.job] : [...(learners[id] || [])],
kana: a.kana || a.name || '',
});
}
return rows;
}
function rowOf(id) {
if (!ROWS) ROWS = build();
return ROWS.get(id) || null;
}


export function skillSupersedes(h, l) {
if (h === l) return false;
const H = rowOf(h), L = rowOf(l);
if (!H || !L || H.key !== L.key || !(H.pow > L.pow)) return false;
for (const f of L.feats) if (!H.feats.has(f)) return false;
if (!H.jobs.some((hj) => L.jobs.some((lj) => jobAncestry(hj).has(lj)))) return false;
return nameNear(L.kana, H.kana);
}


export function sameSkillLine(x, y) {
return skillSupersedes(x, y) || skillSupersedes(y, x);
}


export function lineTops(ids) {
const list = Array.isArray(ids) ? ids : [];
return list.filter((l) => !list.some((h) => skillSupersedes(h, l)));
}
