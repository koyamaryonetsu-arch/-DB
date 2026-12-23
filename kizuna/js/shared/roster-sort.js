




import { MONSTERS } from './data/monsters.js?v=920969a41edb';

export const ROSTER_SORTS = [
['got', '仲間になった順'],
['kind', '種類順'],
['level', 'レベル順'],
];
export const rosterSortName = (mode) => (ROSTER_SORTS.find(([k]) => k === mode) || ROSTER_SORTS[0])[1];
export const nextRosterSort = (mode) => {
const i = ROSTER_SORTS.findIndex(([k]) => k === mode);
return ROSTER_SORTS[(i + 1) % ROSTER_SORTS.length][0];
};


let dexOrder = null;
function dexIndex(sp) {
if (!dexOrder) dexOrder = new Map(Object.keys(MONSTERS).map((k, i) => [k, i]));
return dexOrder.has(sp) ? dexOrder.get(sp) : 1e6;
}


export function sortRoster(list, mode = 'got') {
const rows = list.map((e, i) => ({ e, i }));
const lv = (e) => Number(e.level) || 0;
if (mode === 'kind') {
rows.sort((a, b) => (a.e.species ? 1 : 0) - (b.e.species ? 1 : 0)
|| (a.e.species ? dexIndex(a.e.species) - dexIndex(b.e.species) : 0)
|| lv(b.e) - lv(a.e) || a.i - b.i);
} else if (mode === 'level') {
rows.sort((a, b) => lv(b.e) - lv(a.e) || a.i - b.i);
}
return rows.map((r) => r.e);
}
