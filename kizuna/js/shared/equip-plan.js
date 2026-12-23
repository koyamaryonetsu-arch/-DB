


import { ITEMS } from './data/items.js?v=920969a41edb';
import { JOBS } from './data/jobs.js?v=920969a41edb';
import { computeStats, canEquipChar, addItem, removeItem } from './stats.js?v=920969a41edb';

export const BEST_SLOTS = ['weapon', 'armor', 'shield', 'head'];



export function bestTeamOrder(self, sups, wagon, selfPos) {
const pos = Math.max(0, Math.min(sups.length, Number.isInteger(selfPos) ? selfPos : 0));
return [...sups.slice(0, pos), self, ...sups.slice(pos), ...(wagon || [])];
}


export function weaponWeights(ch) {
const m = !ch?.species && JOBS[ch?.job]?.mods;
if (!m || Math.max(m.mag, m.heal) < m.str + 0.3) return { atk: 1, mag: 0, heal: 0 };
const top = Math.max(m.mag, m.heal);
return { atk: 0.35, mag: m.mag / top, heal: m.heal / top };
}



export function gearScore(ch, slot, id, w = weaponWeights(ch)) {
const st = computeStats({ ...ch, equip: { ...(ch?.equip || {}), [slot]: id } });
const main = slot === 'weapon' ? st.atk * w.atk + st.mag * w.mag + st.heal * w.heal : slot === 'acc' ? 0 : st.dfn;
return Math.round(main * 100) * 10000 + st.str + st.def + st.agi + st.mag + st.heal + st.maxHp + st.maxMp;
}


function bestFor(ch, bag) {
const changes = [];
const w = weaponWeights(ch);
for (const slot of BEST_SLOTS) {
const score = (id) => gearScore(ch, slot, id, w);
const cur = ch.equip?.[slot] || null;

if (ITEMS[cur]?.perk) continue;
let best = cur;
let bestScore = score(cur);
for (const e of bag.items) {
if (e.n < 1 || ITEMS[e.id]?.type !== slot || !canEquipChar(ch, e.id)) continue;
const sc = score(e.id);
if (sc > bestScore) { best = e.id; bestScore = sc; }
}
if (!best || best === cur || !removeItem(bag, best, 1)) continue;

if (cur) addItem(bag, cur, 1);
ch.equip[slot] = best;
changes.push({ slot, from: cur, to: best });
}
return changes;
}




export function bestEquipPlan(team, bag) {
const pool = { items: (bag?.items || []).map((e) => ({ id: e.id, n: e.n })), keyItems: [] };
const out = [];
for (const m of team || []) {
if (!m?.char) continue;
const ch = { ...m.char, equip: { ...(m.char.equip || {}) } };
const before = computeStats(ch);
const changes = bestFor(ch, pool);
if (changes.length) out.push({ key: m.key, name: ch.name, changes, before, after: computeStats(ch) });
}
return out;
}



export const GEAR_SORTS = { got: '入手順', power: '強さ順' };




export function gearChoices(ch, slot, bag, others = []) {
const w = weaponWeights(ch);
const out = [];
const seen = new Set();
for (const e of bag?.items || []) {
if (!(e?.n > 0) || ITEMS[e.id]?.type !== slot || seen.has(e.id) || !canEquipChar(ch, e.id)) continue;
seen.add(e.id);
out.push({ id: e.id, n: e.n, from: null, score: gearScore(ch, slot, e.id, w) });
}
for (const m of others || []) {
const id = m?.char?.equip?.[slot];
if (!id || ITEMS[id]?.type !== slot || !canEquipChar(ch, id)) continue;
out.push({ id, n: 1, from: m.key, score: gearScore(ch, slot, id, w) });
}
return out;
}



export function sortGearChoices(list, mode) {
if (mode !== 'power') return list.slice();
const strong = (a, b) => b.score - a.score;
return [...list.filter((x) => !x.from).sort(strong), ...list.filter((x) => x.from).sort(strong)];
}
