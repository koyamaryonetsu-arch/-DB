






import { repairGearFx } from '../data/gear-fx.js?v=bcf5f347c9f8';
import { ITEMS, SLOTS } from '../data/items.js?v=bcf5f347c9f8';
import { JOBS } from '../data/jobs.js?v=bcf5f347c9f8';
import { MONSTERS } from '../data/monsters.js?v=bcf5f347c9f8';
import { migrateJobs, oldComboUnlocks, addItem, fixBodyJob } from '../stats.js?v=bcf5f347c9f8';
import { repairTreasureMaps } from '../data/treasure.js?v=bcf5f347c9f8';

import { repairEggs } from '../data/eggs.js?v=bcf5f347c9f8';
import { ensureTmClears } from '../data/casino-tier.js?v=bcf5f347c9f8';
import { repairSecret } from '../data/secret.js?v=bcf5f347c9f8';
import { repairAlchemy } from './alchemy.js?v=bcf5f347c9f8';
import { normBank } from './bank.js?v=bcf5f347c9f8';
import { cleanWagon } from '../data/wagon.js?v=bcf5f347c9f8';
import { cleanLookEquip } from '../look-equip.js?v=bcf5f347c9f8';
import { cleanVehicles } from '../data/vehicles.js?v=bcf5f347c9f8';
import { repairTrialInfo } from '../data/job-trials.js?v=bcf5f347c9f8';
import { cleanQuick } from '../data/quick-item.js?v=bcf5f347c9f8';
import { repairSubAsk } from '../data/subquest-hints.js?v=bcf5f347c9f8';
import { cleanStamps } from '../data/stamps.js?v=bcf5f347c9f8';
import { cleanFamilyBoard, cleanBoardSeen } from './family-board.js?v=bcf5f347c9f8';
import { repairFeats } from './phantom.js?v=bcf5f347c9f8';

import { wkSet, wkJoin } from '../skill-identity.js?v=bcf5f347c9f8';

import { repairMonArena } from '../data/monarena.js?v=bcf5f347c9f8';

import { repairRivals } from '../data/rivals-r88.js?v=bcf5f347c9f8';

import { favRepair } from '../favorites.js?v=bcf5f347c9f8';

export const SAVE_VERSION = 4;

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);

const known = (table, id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(table, id);


const UPGRADES = {

1: (d) => {
for (const c of Object.values(d.characters)) migrateJobs(c);
},


2: (d) => {
const keep = (c) => {
if (!c || typeof c !== 'object' || c.species) return;
const had = oldComboUnlocks(c);
const list = Array.isArray(c.hirameki) ? c.hirameki : [];
c.hirameki = [...new Set([...list, ...had])];
};
for (const c of Object.values(d.characters)) {
keep(c);
for (const e of Array.isArray(c?.companions) ? c.companions : []) keep(e?.char);
for (const g of Array.isArray(c?.guests) ? c.guests : []) keep(g?.char);
}
},


3: (d) => {
const BOSS = [['c1_treant', 'dark_treant', 'forest_necklace'], ['c1_boss', 'goldoon', 'rock_bangle'],
['c2_kraken', 'giant_squid', 'deep_ring'], ['c2_boss', 'storm_general', 'storm_bangle']];
for (const c of Object.values(d.characters)) {
if (!c || typeof c !== 'object' || !c.flags || typeof c.flags !== 'object') continue;
const have = (id) => (Array.isArray(c.items) && c.items.some((e) => e?.id === id))
|| Object.values(obj(c.equip)).includes(id)
|| (Array.isArray(c.companions) && c.companions.some((e) => Object.values(obj(e?.char?.equip)).includes(id)));
for (const [flag, boss, id] of BOSS) {
if (!c.flags[flag] || have(id)) continue;
if (!Array.isArray(c.items)) c.items = [];
addItem(c, id, 1);
c.bestiary = obj(c.bestiary);
c.bestiary[boss] = { ...obj(c.bestiary[boss]), [`drop_${id}`]: 1 };
}
}
},
};


function stashOf(c) {
c.stash = obj(c.stash);
c.stash.items = Array.isArray(c.stash.items) ? c.stash.items : [];
c.stash.keyItems = Array.isArray(c.stash.keyItems) ? c.stash.keyItems : [];
c.stash.companions = Array.isArray(c.stash.companions) ? c.stash.companions : [];
return c.stash;
}

function cleanStash(c) {
const st = c.stash;
if (st && !st.items.length && !st.keyItems.length && !st.companions.length && !st.job && !st.storage?.length) delete c.stash;
}


export function repairChar(c, id) {
if (!c || typeof c !== 'object') return null;
if (!c.id && id) c.id = id;
c.name = typeof c.name === 'string' && c.name ? c.name : '勇者';
repairGearFx(c); // 第64回 ⑥c: れん金で つけた 装備の 効果
c.level = Math.max(1, Math.floor(num(c.level, 1)));
c.exp = Math.max(0, num(c.exp, 0));
c.gold = Math.max(0, Math.floor(num(c.gold, 0)));
c.hp = num(c.hp, 1);
c.mp = num(c.mp, 0);
for (const k of ['flags', 'chests', 'kills', 'quests', 'seeds', 'status', 'visited']) c[k] = obj(c[k]);

c.skillUse = Object.fromEntries(Object.entries(obj(c.skillUse)).filter(([, v]) => Number.isFinite(v) && v > 0));
c.hirameki = Array.isArray(c.hirameki) ? [...new Set(c.hirameki.filter((x) => typeof x === 'string'))] : [];

if (c.wkHit !== undefined) {
const wk = wkJoin(wkSet(typeof c.wkHit === 'string' ? c.wkHit : ''));
if (wk) c.wkHit = wk;
else delete c.wkHit;
}

repairFeats(c);
if (!c.species && !Object.keys(c.visited).length) c.visited.village = true;

if (c.wake !== undefined && (typeof c.wake !== 'string' || c.wake.length > 24)) delete c.wake;
const st = stashOf(c);


const bag = new Map();
const put = (e) => {
if (!e || typeof e.id !== 'string') return;
const n = Math.max(0, Math.floor(num(e.n, 1)));
if (!n) return;
if (known(ITEMS, e.id)) bag.set(e.id, (bag.get(e.id) || 0) + n);
else st.items.push({ id: e.id, n });
};
for (const e of Array.isArray(c.items) ? c.items : []) put(e);
const unknown = st.items.splice(0);
for (const e of unknown) put(e);
c.items = [...bag].map(([iid, n]) => ({ id: iid, n }));


const keys = [...(Array.isArray(c.keyItems) ? c.keyItems : []), ...st.keyItems.splice(0)];
c.keyItems = [];
for (const k of keys) {
if (typeof k !== 'string' || c.keyItems.includes(k) || st.keyItems.includes(k)) continue;
(known(ITEMS, k) ? c.keyItems : st.keyItems).push(k);
}


if (c.bank !== undefined) c.bank = normBank(c.bank);


c.equip = obj(c.equip);
for (const slot of SLOTS) {
const eid = c.equip[slot];
if (eid && !known(ITEMS, eid)) {
st.items.push({ id: eid, n: 1 });
c.equip[slot] = null;
} else if (!eid) c.equip[slot] = null;
}

cleanLookEquip(c);

if (!c.species) cleanVehicles(c);

cleanQuick(c);

cleanStamps(c);

cleanBoardSeen(c);


if (!c.species) {
if (!known(JOBS, c.job)) {
if (c.job && !st.job) st.job = c.job;
c.job = 'warrior';
} else if (st.job && known(JOBS, st.job)) {
c.job = st.job;
delete st.job;
}
c.jobs = obj(c.jobs);
if (!c.jobs[c.job]) c.jobs[c.job] = { lv: 1, b: 0 };


if (c.jobSys === 2) for (const [jid, info] of Object.entries(c.jobs)) if (known(JOBS, jid) && info && typeof info === 'object') repairTrialInfo(jid, info);


favRepair(c);
}


if (Array.isArray(c.companions) || st.companions.length) {
const all = [...(Array.isArray(c.companions) ? c.companions : []), ...st.companions.splice(0)];
c.companions = [];
for (const e of all) {
if (!e || !e.key || !e.char) continue;
if (e.kind === 'monster' && !known(MONSTERS, e.species || e.char.species)) st.companions.push(e);
else {
repairChar(e.char);
c.companions.push(e);
}
}
}

if (Array.isArray(c.storage) || st.storage?.length) {
const all = [...(Array.isArray(c.storage) ? c.storage : []), ...(Array.isArray(st.storage) ? st.storage.splice(0) : [])];
c.storage = [];
for (const e of all) {
if (!e || !e.key || !e.char) continue;
if (!known(MONSTERS, e.species || e.char.species)) (st.storage = Array.isArray(st.storage) ? st.storage : []).push(e);
else {
repairChar(e.char);
c.storage.push(e);
}
}
if (Array.isArray(st.storage) && !st.storage.length) delete st.storage;
}
repairTreasureMaps(c); // 宝の地図（なくても よい）
repairEggs(c); // 第117回: 魔物の 卵（なくても よい）

if (id && !c.species) ensureTmClears(c);
repairSecret(c); // ひみつのダンジョンの 記録（なくても よい。新しい 項目なので 版は 上げない）
repairAlchemy(c); // れん金がま（第32回。なくても よい）・もう たおした ボスの 品
repairMonArena(c); // 第67回 B: モンスター闘技場の 記録（なくても よい。data/monarena.js）
repairRivals(c); // 第88回 G3班: まぼろしの回廊の 勝った 記録（なくても よい。data/rivals-r88.js）
repairSubAsk(c); // 第50回 N4: 困っている人を 知らせた・見た 印（なくても よい。新しい 項目なので 版は 上げない）

cleanWagon(c);
cleanStash(c);
return c;
}


export function upgradeSave(raw) {
const src = raw && typeof raw === 'object' ? raw : {};
const hasChars = src.characters && typeof src.characters === 'object';
const from = Number.isFinite(src.version) ? src.version : hasChars ? 1 : SAVE_VERSION;
const d = { ...src };
d.characters = hasChars ? { ...src.characters } : {};
d.board = Array.isArray(src.board) ? src.board : [];

d.familyBoard = cleanFamilyBoard(src.familyBoard);
d.createdAt = src.createdAt || Date.now();
for (let v = from; v < SAVE_VERSION; v++) UPGRADES[v]?.(d);
for (const [id, c] of Object.entries(d.characters)) {
if (!repairChar(c, id)) delete d.characters[id];
else {
migrateJobs(c);

fixBodyJob(c);
for (const e of Array.isArray(c.companions) ? c.companions : []) fixBodyJob(e?.char);
}
}

d.version = Math.max(from, SAVE_VERSION);
return { data: d, from };
}
