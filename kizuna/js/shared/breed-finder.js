




import { BREED_MIN_LEVEL, RANKS, breedCandidates, breedCandMemo, breedPlus, bestiaryKnow, SPECIAL_KINDS } from './data/companions.js?v=d0c8a3112ff6';
import { breedTrend, breedTrendMemo } from './breed-calc.js?v=d0c8a3112ff6';
import { colorMon } from './data/variants.js?v=d0c8a3112ff6';


const KIND_ORDER = { four: 0, material: 1, special: 2, recipe: 3, same: 4, mix: 5, parent: 6, family: 7 };
const TREND_ORDER = { up: 0, same: 1, down: 2 };

const WHERE_ORDER = { storage: 0, tavern: 1, wagon: 2, party: 3 };



export function breedParents(c) {
const party = new Set(c?.partyKeys || []), wagon = new Set(c?.wagonKeys || []);
const out = [];
const add = (e, where) => {
if (!e || e.kind !== 'monster' || !e.species || !e.char) return;
if ((e.char.level || 0) < BREED_MIN_LEVEL) return;
out.push({ ...e.char, species: e.species, key: e.key, where });
};
for (const e of c?.companions || []) add(e, party.has(e.key) ? 'party' : wagon.has(e.key) ? 'wagon' : 'tavern');
for (const e of c?.storage || []) add(e, 'storage');
return out;
}


const busy = (P) => WHERE_ORDER[P.where] || 0;


function pairOrd(low, trend, plus, A, B, i, j, n) {
const x = busy(A), y = busy(B);
return ((((low ? 3 : 0) + TREND_ORDER[trend]) * 100 + (99 - plus)) * 32 + Math.max(x, y) * 8 + x + y) * n * n + i * n + j;
}






export function breedMatrix(parents, MONSTERS, c = null, opts = {}) {
const g = matrixSteps(parents, MONSTERS, c, opts);
let r = g.next();
while (!r.done) r = g.next();
return r.value;
}





export function breedMatrixJob(parents, MONSTERS, c = null, { slice = 8, rest = () => new Promise((ok) => setTimeout(ok, 0)), live = () => true, ...opts } = {}) {
const g = matrixSteps(parents, MONSTERS, c, opts);
const run = () => {
const until = performance.now() + slice;
let r;
do r = g.next(); while (!r.done && performance.now() < until);
return r.done ? r.value : null;
};
const m = run();
if (m) return { m, job: null };
const job = (async () => {
for (;;) {
await rest();
if (!live()) return null;
const v = run();
if (v) return v;
}
})();
return { m: null, job };
}


function* matrixSteps(parents, MONSTERS, c, { room = false } = {}) {
const know = bestiaryKnow(c);
const kids = new Map();
const memo = breedTrendMemo(), cmemo = breedCandMemo();
const n = parents.length;
let pairs = 0;
for (let i = 0; i < parents.length; i++) {
for (let j = i + 1; j < parents.length; j++) {
const A = parents[i], B = parents[j];
if (room && A.where === 'storage' && B.where === 'storage') continue;
pairs++;
if (pairs % 8 === 0) yield;
const cand = breedCandidates(A, B, MONSTERS, c, cmemo);
for (const it of cand.items) {
let k = kids.get(it.sp);
if (!k) kids.set(it.sp, (k = { sp: it.sp, rank: it.rank, know: know(it.sp), pairs: [], ord: [] }));
const plus = breedPlus(A, B, it.kind === 'same');
const low = it.rank < cand.hi;
const trend = breedTrend(A, B, it.sp, plus, memo, low);
k.ord.push(pairOrd(low, trend, plus, A, B, i, j, n));
k.pairs.push({ a: A.key, b: B.key, kind: it.kind, low, item: it.item || null, plus, trend });
}
}
}
for (const k of kids.values()) {
yield;
const at = k.ord.map((_, x) => x).sort((x, y) => k.ord[x] - k.ord[y]);
kids.set(k.sp, { sp: k.sp, rank: k.rank, know: k.know, pairs: at.map((x) => k.pairs[x]) });
}
return { kids, pairs };
}



export function kidSummary(k, MONSTERS, showLow = false) {
const up = k.pairs.filter((p) => !p.low);
const use = up.length && !showLow ? up : k.pairs;
let rare = use[0];
for (const p of use) if (KIND_ORDER[p.kind] < KIND_ORDER[rare.kind]) rare = p;
return {
sp: k.sp, name: MONSTERS[k.sp]?.name || k.sp, rank: RANKS[k.rank], ri: k.rank, know: k.know, unseen: k.know === 0,
kind: rare.kind, special: SPECIAL_KINDS.includes(rare.kind), item: rare.item || null,
count: use.length, lowCount: k.pairs.length - up.length, lowOnly: !up.length,
best: { plus: use[0].plus, trend: use[0].trend },
};
}


export function kidList(kids, MONSTERS, showLow = false) {
const out = [];
for (const k of kids.values()) {
const s = kidSummary(k, MONSTERS, showLow);
if (s.lowOnly && !showLow) continue;
out.push(s);
}
return out.sort((x, y) => (y.ri - x.ri) || ((x.know === 0 ? 0 : 1) - (y.know === 0 ? 0 : 1))
|| x.name.localeCompare(y.name, 'ja') || (x.sp < y.sp ? -1 : x.sp > y.sp ? 1 : 0));
}


export function kidPairs(k, showLow = false) {
if (!k) return [];
const up = k.pairs.filter((p) => !p.low);
return up.length && !showLow ? up : k.pairs;
}




export const kidArt = (k) => (k?.sp ? { mon: k.sp, hidden: !!k.unseen } : null);
export const parentArt = (p) => (p?.species ? { mon: colorMon(p.species, p.color), hidden: false } : null);
