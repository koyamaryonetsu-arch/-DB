


import { MONSTERS } from './data/monsters.js?v=bcf5f347c9f8';
import { RACE_NAMES, rankIdx } from './data/companions.js?v=bcf5f347c9f8';

export const STORAGE_PAGE = 20;
export const STORAGE_SORTS = [
['got', '預けた順'],
['race', '種族順'],
['rank', 'ランク順'],
['level', 'レベル順'],
];
const SORT_KEYS = STORAGE_SORTS.map(([k]) => k);
export const storageSortOk = (mode) => SORT_KEYS.includes(mode);
export const storageSortName = (mode) => (STORAGE_SORTS.find(([k]) => k === mode) || STORAGE_SORTS[0])[1];
export const nextStorageSort = (mode) => SORT_KEYS[(SORT_KEYS.indexOf(mode) + 1) % SORT_KEYS.length];


const RACE_ORDER = Object.keys(RACE_NAMES);
const raceIndex = (sp) => {
const i = RACE_ORDER.indexOf(MONSTERS[sp]?.race);
return i < 0 ? RACE_ORDER.length : i;
};
let dexOrder = null;
function dexIndex(sp) {
if (!dexOrder) dexOrder = new Map(Object.keys(MONSTERS).map((k, i) => [k, i]));
return dexOrder.has(sp) ? dexOrder.get(sp) : 1e6;
}
const rankCache = new Map();
export function rankOfSp(sp) {
if (!MONSTERS[sp]) return -1;
if (!rankCache.has(sp)) rankCache.set(sp, rankIdx(sp, MONSTERS));
return rankCache.get(sp);
}





export function sortStored(list, mode = 'got') {
const rows = (list || []).map((e, i) => ({ e, i }));
const lv = (e) => Number(e.level) || 0;
if (mode === 'race') rows.sort((a, b) => raceIndex(a.e.species) - raceIndex(b.e.species) || dexIndex(a.e.species) - dexIndex(b.e.species) || lv(b.e) - lv(a.e) || a.i - b.i);
else if (mode === 'rank') rows.sort((a, b) => rankOfSp(b.e.species) - rankOfSp(a.e.species) || lv(b.e) - lv(a.e) || a.i - b.i);
else if (mode === 'level') rows.sort((a, b) => lv(b.e) - lv(a.e) || a.i - b.i);
return rows.map((r) => r.e);
}


const norm = (t) => String(t || '').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60)).replace(/\s+/g, '');
export function findStored(list, word) {
const w = norm(word);
if (!w) return (list || []).slice();
return (list || []).filter((e) => norm(e.name).includes(w) || norm(MONSTERS[e.species]?.name).includes(w));
}


export function pageOf(list, page = 0, size = STORAGE_PAGE) {
const n = (list || []).length;
const pages = Math.max(1, Math.ceil(n / size));
const p = Math.max(0, Math.min(pages - 1, Math.floor(Number(page) || 0)));
return { rows: (list || []).slice(p * size, p * size + size), page: p, pages, total: n };
}


export function storageView(list, { sort = 'got', word = '', page = 0, size = STORAGE_PAGE } = {}) {
return pageOf(sortStored(findStored(list, word), storageSortOk(sort) ? sort : 'got'), page, size);
}
