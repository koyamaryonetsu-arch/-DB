












import { ITEMS_R117_JOB5, JOB5_THEMES, JOB5_BY_JOB } from './data/items-r117-job5.js?v=a8f9a6908581';

export { JOB5_THEMES, JOB5_BY_JOB };

export const JOB5_TIER_LV = [30, 33, 36, 41, 46];

export const JOB5_GOLD_LV = 5;

export const JOB5_THEME_ALIAS = {
lava: 'fire', flame: 'fire', 炎: 'fire', 火: 'fire',
snow: 'ice', 氷: 'ice', 雪: 'ice',
rock: 'earth', ground: 'earth', 大地: 'earth', 土: 'earth', 岩: 'earth',
bolt: 'thunder', lightning: 'thunder', 雷: 'thunder',
sea: 'water', ocean: 'water', 水: 'water', 海: 'water',
sky: 'wind', 風: 'wind', 空: 'wind',
shadow: 'dark', 闇: 'dark',
wood: 'forest', jungle: 'forest', poison: 'forest', 森: 'forest',
holy: 'light', 光: 'light',
mech: 'machine', gear: 'machine', 機械: 'machine',
};
export const JOB5_MYSTERY = new Set(['mystery', 'nazo', 'random', '謎', '']);

const ALL = Object.keys(ITEMS_R117_JOB5);
export const job5Ids = () => ALL.slice();
export const isJob5 = (id) => !!ITEMS_R117_JOB5[id];

export const job5Of = (job) => JOB5_BY_JOB[job] || null;


export function job5Theme(theme) {
if (theme == null) return null;
const t = String(theme);
if (JOB5_THEMES.includes(t)) return t;
if (JOB5_THEME_ALIAS[t]) return JOB5_THEME_ALIAS[t];
return null;
}

export function job5ByTheme(theme) {
const t = job5Theme(theme);
return t ? ALL.filter((id) => ITEMS_R117_JOB5[id].theme === t) : ALL.slice();
}

export function job5MaxTier(mapLv, gold = false) {
const lv = (Number(mapLv) || 0) + (gold ? JOB5_GOLD_LV : 0);
let top = -1;
JOB5_TIER_LV.forEach((need, t) => { if (lv >= need) top = t; });
return top;
}

const rnd = (rng) => (rng && typeof rng.next === 'function' ? rng.next() : typeof rng === 'function' ? rng() : Math.random());
const pickOne = (rng, list) => list[Math.min(list.length - 1, Math.floor(rnd(rng) * list.length))];
function ownedFn(owned) {
if (!owned) return () => false;
if (typeof owned === 'function') return owned;
const set = owned instanceof Set ? owned : new Set(owned);
return (id) => set.has(id);
}




export function jobStar5For(theme, mapLv, rng, { gold = false, jobs = null, owned = null } = {}) {
const top = job5MaxTier(mapLv, gold);
if (top < 0) return null;
const has = ownedFn(owned);
let list = job5ByTheme(theme).filter((id) => ITEMS_R117_JOB5[id].jobTier <= top);

if (!list.length) {
const all = job5ByTheme(theme);
const low = Math.min(...all.map((id) => ITEMS_R117_JOB5[id].jobTier));
list = all.filter((id) => ITEMS_R117_JOB5[id].jobTier === low);
}
if (!list.length) return null;

const fresh = list.filter((id) => !has(id));
if (fresh.length) list = fresh;

const mine = Array.isArray(jobs) ? list.filter((id) => jobs.includes(ITEMS_R117_JOB5[id].job)) : [];
if (mine.length && rnd(rng) < 0.5) return pickOne(rng, mine);

const w = (id) => (gold ? 1 + ITEMS_R117_JOB5[id].jobTier : 1);
const total = list.reduce((s, id) => s + w(id), 0);
let r = rnd(rng) * total;
for (const id of list) {
r -= w(id);
if (r < 0) return id;
}
return list[list.length - 1];
}







export function job5OwnedBy(c) {
const out = new Set();
const add = (id) => { const b = String(id || '').replace(/\+.*$/, ''); if (ITEMS_R117_JOB5[b]) out.add(b); };
for (const e of Array.isArray(c?.items) ? c.items : []) if (e && e.n > 0) add(e.id);
for (const e of Array.isArray(c?.bank?.items) ? c.bank.items : []) if (e && e.n > 0) add(e.id);
for (const id of Object.values(c?.equip || {})) add(id);
return out;
}
export function job5ChestItem(c, chest, rng) {
const info = chest?.job5;
if (!info) return chest?.item || null;
const owned = job5OwnedBy(c);
const mine = job5Of(c?.job);
if (mine && !owned.has(mine)) return mine;
return jobStar5For(info.theme, info.lv, rng, { gold: !!info.gold, owned }) || chest.item || null;
}
