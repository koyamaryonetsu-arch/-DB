


import { MONSTERS } from '../data/monsters.js?v=9507974a6014';
import { ABILITIES } from '../data/abilities.js?v=9507974a6014';
import { ITEMS, SLOTS } from '../data/items.js?v=9507974a6014';
import { MONSTER_FRIENDS, BREED_MIN_LEVEL, BREED_INHERIT_MAX, BREED_INHERIT_TOTAL, breedOutcome, bestiaryKnow, RANKS } from '../data/companions.js?v=9507974a6014';
import { ougiLearn } from '../data/abilities-ougi.js?v=9507974a6014';
import { computeStats, learnedAbilities, newMonsterCompanion, addItem, removeItem, itemCount } from '../stats.js?v=9507974a6014';

import { catchUpLevel } from '../stats.js?v=9507974a6014';

import { hasKeyItem } from '../stats.js?v=9507974a6014';
import { inheritBonus, breedForecast, makeLineage } from '../breed-calc.js?v=9507974a6014';
import { ensureCompanions, companionOf, putInParty, afterRosterChange } from './party.js?v=9507974a6014';

import { breedEntry, storedOf } from './party.js?v=9507974a6014';

import { VARIANT_KINDS, colorKinds } from '../data/variants.js?v=9507974a6014';
import { COLOR_STONE } from '../data/breed-mix.js?v=9507974a6014';

import { MATERIAL_RECIPES } from '../data/companions.js?v=9507974a6014';
import { breedParents, breedMatrix, breedMatrixJob, kidList, kidSummary, kidPairs } from '../breed-finder.js?v=9507974a6014';




export function inheritableSkills(A, B, child = null) {
const own = ownSkills(child);
const seen = new Set();
const list = (p) => {
const out = [];
for (const id of learnedAbilities(p.char)) {
const ab = ABILITIES[id];
if (!ab || ab.hidden || ab.ougi || own.has(id) || seen.has(id)) continue;
seen.add(id);
out.push(id);
}
return out;
};
const a = list(A);
return { a, b: list(B) };
}


function ownSkills(child) {
const own = new Set((MONSTER_FRIENDS[child]?.learn || []).map(([, id]) => id));
for (const [, id] of ougiLearn(MONSTERS[child]?.race)) own.add(id);
return own;
}


const strongest = (ids, n = BREED_INHERIT_MAX) => [...ids].sort((x, y) => (ABILITIES[y].mp || 0) - (ABILITIES[x].mp || 0)).slice(0, n);


export function autoInherit(A, B, child) {
const sk = inheritableSkills(A, B, child);
return { a: strongest(sk.a), b: strongest(sk.b) };
}



export function pickInherit(sk, inherit, auto) {
let a, b;
if (Array.isArray(inherit)) {
a = inherit.filter((id) => sk.a.includes(id));
b = inherit.filter((id) => sk.b.includes(id));
} else if (inherit && typeof inherit === 'object' && (Array.isArray(inherit.a) || Array.isArray(inherit.b))) {
a = (Array.isArray(inherit.a) ? inherit.a : []).filter((id) => sk.a.includes(id));
b = (Array.isArray(inherit.b) ? inherit.b : []).filter((id) => sk.b.includes(id));
} else return { a: [...auto.a], b: [...auto.b] };
const uniq = (l) => [...new Set(l)].slice(0, BREED_INHERIT_MAX);
return { a: uniq(a), b: uniq(b) };
}


const parentOf = (e) => ({ ...e.char, species: e.species });



export function breedPreview(c, keyA, keyB, pick = null) {
ensureCompanions(c);
const A = breedEntry(c, keyA), B = breedEntry(c, keyB);
if (!A || !B || A === B) return { ok: false, reason: '魔物を2ひき選んでね' };
if (A.kind !== 'monster' || B.kind !== 'monster') return { ok: false, reason: '配合できるのはモンスターの仲間だけ' };
if (A.char.level < BREED_MIN_LEVEL || B.char.level < BREED_MIN_LEVEL) return { ok: false, reason: `レベル${BREED_MIN_LEVEL}以上の魔物同士でないと配合できない` };
const pa = parentOf(A), pb = parentOf(B);
const o = breedOutcome(pa, pb, MONSTERS, c, pick);
if (!o.ok) return { ok: false, reason: 'その魔物は生まれない' };
const know = bestiaryKnow(c);
const choices = o.items.map((it) => {
const plus = breedOutcome(pa, pb, MONSTERS, c, it.sp).plus;
return { sp: it.sp, kind: it.kind, rank: RANKS[it.rank], item: it.item || null, unseen: know(it.sp) === 0, low: o.items[0] && it.rank < RANKS.indexOf(o.hi), plus, trend: breedForecast(pa, pb, it.sp, plus).trend };
});
const fc = breedForecast(pa, pb, o.child, o.plus);
return {
ok: true, child: o.child, childName: MONSTERS[o.child].name, plus: o.plus, rank: o.rank, special: o.special, kind: o.kind, item: o.item,
itemName: o.item ? ITEMS[o.item]?.name || '' : '', unseen: o.unseen, firstFriend: o.firstFriend, count: o.count, unseenCount: o.unseenCount,
choices, trend: fc.trend, cap: fc.cap,

skills: inheritableSkills(A, B, o.child), auto: autoInherit(A, B, o.child), max: BREED_INHERIT_MAX, total: BREED_INHERIT_TOTAL,
names: { a: A.char.name, b: B.char.name },

stone: itemCount(c, COLOR_STONE), colors: colorKinds(o.child).map((kind) => ({ kind, name: `${VARIANT_KINDS[kind].prefix}${MONSTERS[o.child].name}` })),
};
}



export function breedMonsters(world, s, { a, b, child, inherit, name, color } = {}) {
const c = ensureCompanions(s.char);
const pv = breedPreview(c, a, b, child || null);
if (!pv.ok) return pv;
if (color && !pv.colors.some((x) => x.kind === color)) return { ok: false, reason: 'その色違いは生まれない' };
if (color && pv.stone < 1) return { ok: false, reason: '色の石が袋にない' };
const colorName = color ? pv.colors.find((x) => x.kind === color).name : '';


const keyItem = !!pv.item && ITEMS[pv.item]?.type === 'key';
if (pv.item && (keyItem ? !hasKeyItem(c, pv.item) : itemCount(c, pv.item) < 1)) return { ok: false, reason: `${pv.itemName}が袋にない` };
const A = breedEntry(c, a), B = breedEntry(c, b);

const fromStore = !!(storedOf(c, a) || storedOf(c, b));
const chosen = pickInherit(pv.skills, inherit, pv.auto);

const pick = [...chosen.a, ...chosen.b].slice(0, BREED_INHERIT_TOTAL);
const nm = String(name || '').replace(/[<>&"'\s]/g, '').slice(0, 8) || (colorName.length <= 8 ? colorName : '') || MONSTERS[pv.child].name;
const wasInParty = c.partyKeys.includes(a) || c.partyKeys.includes(b);

const bonus = inheritBonus(parentOf(A), parentOf(B));
const lineage = makeLineage(parentOf(A), parentOf(B));
if (keyItem) c.keyItems = c.keyItems.filter((k) => k !== pv.item);
else if (pv.item) removeItem(c, pv.item, 1);
if (color) removeItem(c, COLOR_STONE, 1);

for (const p of [A, B]) for (const slot of SLOTS) if (p.char.equip?.[slot]) addItem(c, p.char.equip[slot], 1);
c.companions = c.companions.filter((e) => e !== A && e !== B);
if (fromStore) c.storage = c.storage.filter((e) => e !== A && e !== B);
c.partyKeys = c.partyKeys.filter((k) => k !== a && k !== b);
if (Array.isArray(c.wagonKeys)) c.wagonKeys = c.wagonKeys.filter((k) => k !== a && k !== b);
while (c.companions.some((e) => e.key === `m${c.monsterSeq}`)) c.monsterSeq++;
const key = 'm' + (c.monsterSeq++);
const ch = newMonsterCompanion({ id: `${c.id}:${key}`, name: nm, species: pv.child, level: 1 });
ch.plus = pv.plus;
ch.bonus = bonus;
ch.inherit = pick;
ch.parents = [A.char.name, B.char.name];
ch.lineage = lineage;
if (color) ch.color = color;

ch.catchUp = catchUpLevel(A.char, B.char);
const st = computeStats(ch);
ch.hp = st.maxHp;
ch.mp = st.maxMp;
(fromStore ? c.storage : c.companions).push({ key, kind: 'monster', species: pv.child, char: ch });
if (wasInParty && !fromStore) putInParty(c, key);
c.bestiary = c.bestiary || {};
const bs = c.bestiary[pv.child] || (c.bestiary[pv.child] = {});
bs.bred = (bs.bred || 0) + 1;
bs.friend = (bs.friend || 0) + 1;

if (color) bs[`color_${color}`] = (bs[`color_${color}`] || 0) + 1;
afterRosterChange(world, s);
return { ok: true, key, name: nm, species: pv.child, plus: pv.plus, rank: pv.rank, kind: pv.kind, itemName: pv.itemName, inherit: pick, joined: wasInParty && !fromStore, newEntry: pv.unseen, stored: fromStore, color: color || null, colorName };
}







export const PAIR_MAX = 60;
function finderSig(c, parents, room) {
const mats = MATERIAL_RECIPES.map((r) => r.item).filter((id, i, a) => a.indexOf(id) === i)
.filter((id) => (c.items || []).some((e) => e && e.id === id && e.n > 0) || (c.keyItems || []).includes(id));
const ps = parents.map((p) => [p.key, p.species, p.level, p.plus || 0, p.bonus || null, p.seeds || null, p.lineage?.p || null, p.where]);
return JSON.stringify([room ? 1 : 0, mats, ps]);
}
export function breedFinder(s, opts = {}) {
const q = finderAsk(s, opts.room);
if (q.memo?.sig !== q.sig || !q.memo.m) q.memo = s.breedFinderMemo = { sig: q.sig, m: breedMatrix(q.parents, MONSTERS, q.c, { room: !!opts.room }) };
return finderAnswer(q, opts);
}


export function breedFinderLater(world, s, opts, done) {
const q = finderAsk(s, opts.room);
let memo = q.memo;
if (memo?.sig !== q.sig || !memo.m) {
memo = { sig: q.sig, m: null };
s.breedFinderMemo = memo;
const r = breedMatrixJob(q.parents, MONSTERS, q.c, { room: !!opts.room, live: () => s.breedFinderMemo === memo && world.sessions.has(s.id) });
memo.m = r.m;
if (r.job) {
r.job.then((m) => {
if (!m || s.breedFinderMemo !== memo || !world.sessions.has(s.id)) return;
memo.m = m;
done(finderAnswer({ ...q, memo }, opts));
});
return;
}
}
done(finderAnswer({ ...q, memo }, opts));
}

export function stopBreedFinder(s) {
if (s.breedFinderMemo && !s.breedFinderMemo.m) s.breedFinderMemo = null;
}
function finderAsk(s, room) {
const c = ensureCompanions(s.char);
const parents = breedParents(c);
return { c, parents, sig: finderSig(c, parents, room), memo: s.breedFinderMemo || null };
}
function finderAnswer({ c, parents, memo }, { child = null, low = false }) {
const { m } = memo;

const know = bestiaryKnow(c);
for (const k of m.kids.values()) k.know = know(k.sp);
const info = {};
for (const p of parents) info[p.key] = { name: p.name, species: p.species, level: p.level, plus: p.plus || 0, where: p.where, ...(p.color ? { color: p.color } : {}) };
const out = { ok: true, parents: info, count: parents.length, pairCount: m.pairs, low: !!low };
if (child) {
const k = m.kids.get(child);
if (!k) return { ...out, ok: false, reason: 'その魔物は今の仲間からは生まれない' };
const all = kidPairs(k, low);
return { ...out, child: kidSummary(k, MONSTERS, low), pairs: all.slice(0, PAIR_MAX).map((p) => ({ ...p })), more: Math.max(0, all.length - PAIR_MAX) };
}
const kids = kidList(m.kids, MONSTERS, low);
const hidden = low ? 0 : kidList(m.kids, MONSTERS, true).length - kids.length;
return { ...out, kids, hidden };
}
