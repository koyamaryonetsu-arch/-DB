





import { ITEMS, SLOTS, baseItemId } from './data/items.js?v=920969a41edb';
import { JOBS } from './data/jobs.js?v=920969a41edb';

const worn = (char) => SLOTS.map((sl) => ITEMS[baseItemId(char?.equip?.[sl])]).filter(Boolean);

export const PK_EVO_TIERS = new Set([0, 1]);
export const pkEvoOk = (char) => !char?.species && PK_EVO_TIERS.has(JOBS[char?.job]?.tier);


export function pkWearAdd(char) {
if (!pkEvoOk(char)) return {};
const out = {};
for (const it of worn(char)) for (const [k, v] of Object.entries(it.pkEvo || {})) out[k] = (out[k] || 0) + v;
return out;
}


const topOf = (char, key) => Math.max(1, ...worn(char).map((it) => Number(it[key]) || 1));
export const pkExpMult = (char) => (char?.species ? 1 : topOf(char, 'pkExp'));
export const pkGoldMult = (char) => (char?.species ? 1 : topOf(char, 'pkGold'));


export function ballBefriendMult(allies) {
return Math.max(1, ...(allies || []).map((a) => Number(ITEMS[baseItemId(a?.weaponId)]?.befriend) || 1));
}
