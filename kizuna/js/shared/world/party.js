






import { offList } from '../cmd-off.js?v=bcf5f347c9f8';
import { expGain } from '../data/exp-slow.js?v=bcf5f347c9f8';
import { newCharacter, computeStats, fullHeal, gainExp, gainJobBattles, migrateJobs, expForLevel, addItem, newMonsterCompanion, learnedAbilities, masteredJobs } from '../stats.js?v=bcf5f347c9f8';
import { jobBattlesForLevel, JOBS } from '../data/jobs.js?v=bcf5f347c9f8';
import { NPC_SUPPORTS, GUESTS } from '../data/shops.js?v=bcf5f347c9f8';
import { MONSTERS } from '../data/monsters.js?v=bcf5f347c9f8';
import { MONSTER_FRIENDS, ROSTER_MAX, COMPANION_SLOTS } from '../data/companions.js?v=bcf5f347c9f8';
import { SLOTS, ITEMS } from '../data/items.js?v=bcf5f347c9f8';
import { cleanWagon, hasWagon, WAGON_SLOTS } from '../data/wagon.js?v=bcf5f347c9f8';
import { wagonState, wagonTavernInfo } from './wagon.js?v=bcf5f347c9f8';
import { difficultyOf } from '../data/difficulty.js?v=bcf5f347c9f8';


export const PARTY_MAX = 5;

export const BATTLE_FILL = 4;

export const GATE_FLAGS = ['bridge_fixed', 'c1_door', 'c2_light', 'c2_boss'];

let partySeq = 1;

export function newParty(world, leaderSid) {
const p = { id: 'p' + (partySeq++), leader: leaderSid, members: [leaderSid], supports: [], guests: [], bond: 0 };
world.parties.set(p.id, p);
return p;
}

export function partyOf(world, s) {
return world.parties.get(s.partyId);
}

export function partySize(p) {
return p.members.length + p.supports.length;
}


export function ensureCompanions(c) {
if (!Array.isArray(c.companions)) c.companions = [];
c.companions = c.companions.filter((e) => e && e.key && e.char);
for (const e of c.companions) migrateJobs(e.char);
if (!Array.isArray(c.partyKeys)) c.partyKeys = [];
c.partyKeys = c.partyKeys.filter((k, i, arr) => typeof k === 'string' && arr.indexOf(k) === i
&& (k.startsWith('fam:') || c.companions.some((e) => e.key === k))).slice(0, COMPANION_SLOTS);
if (!Array.isArray(c.guests)) {

c.guests = c.flags?.p_start && !c.flags?.p_attack ? ['luca'] : [];
}
c.monsterSeq = c.monsterSeq || 1;

cleanWagon(c);
return c;
}

export function companionOf(c, key) {
return (c.companions || []).find((e) => e.key === key) || null;
}





export const STORAGE_MAX = 200;
export function ensureStorage(c) {
if (!Array.isArray(c.storage)) c.storage = [];
c.storage = c.storage.filter((e) => e && e.key && e.char && e.kind === 'monster');

for (const e of c.storage) {
const n = /^m(\d+)$/.exec(e.key);
if (n && Number(n[1]) >= (c.monsterSeq || 1)) c.monsterSeq = Number(n[1]) + 1;
}
return c;
}
export function storedOf(c, key) {
return ensureStorage(c).storage.find((e) => e.key === key) || null;
}

export function breedEntry(c, key) {
return companionOf(c, key) || storedOf(c, key);
}




function famSnapshot(other) {
const snap = {
id: other.id, name: other.name, look: other.look, job: other.job, jobs: JSON.parse(JSON.stringify(other.jobs || {})),
level: other.level, exp: other.exp, equip: { ...other.equip }, seeds: { ...(other.seeds || {}) },

...(other.lookEquip ? { lookEquip: { ...other.lookEquip } } : {}),
items: [], flags: {}, status: {}, tactics: other.tactics || 'balanced', ownerId: other.id,
};
fullHeal(snap);
return snap;
}


export function famCopy(world, p, lc, key) {
const other = String(key || '').startsWith('fam:') ? world.data.characters[key.slice(4)] : null;
if (!other || !lc || other.id === lc.id) return null;
const memo = p ? (p.famCopies || (p.famCopies = new Map())) : null;
const id = `${lc.id}|${key}`;
let snap = memo?.get(id);
if (!snap) {
snap = famSnapshot(other);
memo?.set(id, snap);
}
return snap;
}


export function humanCharIds(world, p) {
return new Set((p?.members || []).map((sid) => world.sessions.get(sid)?.charId).filter(Boolean));
}


export function dropMissingFam(world, c) {
const ok = (k) => !String(k).startsWith('fam:') || !!world.data.characters[String(k).slice(4)];
if (Array.isArray(c?.partyKeys) && !c.partyKeys.every(ok)) c.partyKeys = c.partyKeys.filter(ok);
if (Array.isArray(c?.wagonKeys) && !c.wagonKeys.every(ok)) c.wagonKeys = c.wagonKeys.filter(ok);
}


export function syncParty(world, p) {
if (!p) return;
const leader = world.sessions.get(p.leader);
const lc = leader?.char;
const room = Math.max(0, BATTLE_FILL - p.members.length);
const want = [];
if (lc) {
ensureCompanions(lc);
dropMissingFam(world, lc);
const onlineChars = humanCharIds(world, p);
for (const key of lc.partyKeys) {
if (want.length >= room) break;
if (key.startsWith('fam:')) {
const other = world.data.characters[key.slice(4)];
if (!other || other.id === lc.id || onlineChars.has(other.id)) continue;
want.push({ key, fam: other });
} else {
const e = companionOf(lc, key);
if (e) want.push({ key, entry: e });
}
}
}
const old = new Map(p.supports.map((x) => [`${x.owner}|${x.key}`, x]));
p.supports = want.map((w) => {
const prev = old.get(`${lc.id}|${w.key}`);
if (prev) return prev;
if (w.fam) return { key: w.key, owner: lc.id, kind: 'family', char: famCopy(world, p, lc, w.key) };
return { key: w.key, owner: lc.id, kind: w.entry.kind, char: w.entry.char };
});

if (p.famCopies) {
const keep = new Set(lc ? [...lc.partyKeys, ...(lc.wagonKeys || [])].map((k) => `${lc.id}|${k}`) : []);
for (const id of [...p.famCopies.keys()]) if (!keep.has(id)) p.famCopies.delete(id);
}

const gids = [];
for (const g of lc?.guests || []) if (!gids.includes(g) && GUESTS[g]) gids.push(g);
const oldG = new Map(p.guests.map((g) => [g.id, g]));
p.guests = gids.map((id) => oldG.get(id) || { id, char: guestChar(world, id, lc?.level || 1) }).filter((g) => g.char);
}



export const TAVERN_JOIN_LEVEL = 1;

export function npcStartLevel(c, story = false) {
return story ? Math.max(1, c.level - 1) : TAVERN_JOIN_LEVEL;
}

export function companionInfo(e, activeKeys, partyKeys) {
const ch = e.char;
const st = computeStats(ch);
const def = e.kind === 'npc' ? NPC_SUPPORTS.find((n) => n.id === e.key) : null;
return {
key: e.key, kind: e.kind, species: e.species || null, name: ch.name, job: ch.job, level: ch.level, look: ch.look, equip: ch.equip, lookEquip: ch.lookEquip,
hp: ch.hp, maxHp: st.maxHp, mp: ch.mp, maxMp: st.maxMp, tactics: ch.tactics,

st: { str: st.str, def: st.def, agi: st.agi, mag: st.mag, heal: st.heal, atk: st.atk, dfn: st.dfn },
inParty: partyKeys.includes(e.key), active: activeKeys.has(e.key),
desc: def?.desc || MONSTER_FRIENDS[e.species]?.note || '',
plus: ch.plus || 0, abilities: e.kind === 'monster' ? learnedAbilities(ch) : undefined, parents: ch.parents || null,

...(e.kind === 'monster' ? { bonus: ch.bonus || null, seeds: ch.seeds || null, lineage: ch.lineage || null, ranked: ch.ranked || 0 } : {}),

...(e.kind === 'monster' && ch.catchUp > ch.level ? { catchUp: ch.catchUp } : {}),

...(ch.color ? { color: ch.color } : {}),
};
}

export function tavernInfo(world, s) {
const c = ensureCompanions(s.char);
const p = partyOf(world, s);
const activeKeys = new Set((p?.leader === s.id ? p.supports : []).map((x) => x.key));
const roster = c.companions.map((e) => companionInfo(e, activeKeys, c.partyKeys));
const recruits = [];
for (const n of NPC_SUPPORTS) {
if (n.unlock && !c.flags[n.unlock]) continue;
if (companionOf(c, n.id)) continue;
recruits.push({ key: n.id, name: n.name, job: n.job, level: npcStartLevel(c), look: n.look, desc: n.desc });
}
const family = [];
const onlineInParty = humanCharIds(world, p);
const wagonKeys = c.wagonKeys || [];
for (const other of Object.values(world.data.characters)) {
if (other.id === c.id) continue;
const key = 'fam:' + other.id;
const inParty = c.partyKeys.includes(key), inWagon = wagonKeys.includes(key);

const here = onlineInParty.has(other.id);
if (here && !inParty && !inWagon) continue;
const copy = p?.famCopies?.get(`${c.id}|${key}`);
const st = computeStats(copy || other);
family.push({
key, name: other.name, job: other.job, level: other.level, look: other.look, equip: other.equip, lookEquip: other.lookEquip, family: true,
hp: copy ? copy.hp : st.maxHp, maxHp: st.maxHp, mp: copy ? copy.mp : st.maxMp, maxMp: st.maxMp, here,
desc: `家族のキャラクター（${other.name}）。連れていくと${other.name}にも経験値のおすそわけが届くよ（馬車に乗っているときは少しだけ）。`,
inParty, active: activeKeys.has(key),
});
}
return wagonTavernInfo(c, {
roster, recruits, family, slots: COMPANION_SLOTS, used: c.partyKeys.length,
isLeader: !p || p.leader === s.id, rosterMax: ROSTER_MAX, humans: p?.members.length || 1,

stored: ensureStorage(c).storage.map((e) => ({ ...companionInfo(e, activeKeys, []), stored: true })), storageMax: STORAGE_MAX,
});
}


const TIER_GEAR = [
[1, { warrior: ['wood_sword', 'cloth'], monk: [null, 'cloth'], priest: ['oak_staff', 'cloth'], mage: ['oak_staff', 'cloth'], performer: ['feather_fan', 'cloth'] }],
[4, { warrior: ['bronze_sword', 'travel_clothes', 'leather_shield', 'leather_hat'], monk: ['bronze_knuckle', 'martial_gi', null, 'leather_hat'], priest: ['bronze_spear', 'travel_clothes', 'leather_shield', 'leather_hat'], mage: ['oak_staff', 'wizard_robe', null, 'leather_hat'], performer: ['feather_fan', 'travel_clothes', 'leather_shield', 'leather_hat'] }],
[8, { warrior: ['bronze_sword', 'chain_mail', 'scale_shield', 'leather_hat'], monk: ['bronze_knuckle', 'martial_gi', null, 'bandana'], priest: ['bronze_spear', 'leather_armor', 'scale_shield', 'leather_hat'], mage: ['oak_staff', 'wizard_robe', null, 'pointy_hat'], performer: ['feather_fan', 'leather_armor', 'scale_shield', 'bandana'] }],
[12, { warrior: ['iron_sword', 'iron_armor', 'iron_shield', 'iron_helm'], monk: ['iron_claw', 'dragon_gi', null, 'bandana'], priest: ['healing_staff', 'holy_robe', 'scale_shield', 'leather_hat'], mage: ['wizard_staff', 'wizard_robe', null, 'pointy_hat'], performer: ['dancer_fan', 'leather_armor', 'scale_shield', 'bandana'] }],
];

export function makeNpcSupportChar(def, level) {
const c = newCharacter({ id: def.id, name: def.name, look: def.look, job: def.job });

if (JOBS[def.job] && c.job !== def.job) {
delete c.jobs[c.job];
c.job = def.job;
}
c.level = level;
c.exp = expForLevel(level);
const jl = Math.max(1, Math.min(7, Math.floor(level * 0.4)));
c.jobs[def.job] = { lv: jl, b: jobBattlesForLevel(jl) };
let gear = TIER_GEAR[0][1];
for (const [lv, g] of TIER_GEAR) if (level >= lv) gear = g;
const [w, a, s, h] = gear[def.job] || [];
c.equip = { weapon: w || null, armor: a || null, shield: s || null, head: h || null, acc: null };

if (def.gear) Object.assign(c.equip, def.gear);

if (Array.isArray(def.skills)) c.hirameki = [...def.skills];
c.items = [];
c.tactics = def.tactics || 'balanced';
delete c.explored;
delete c.visited;
fullHeal(c);
return c;
}


export function stowGear(c, key) {
const e = companionOf(c, key);
if (!e?.char?.equip) return [];
const out = [];
for (const slot of SLOTS) {
const id = e.char.equip[slot];
if (!id) continue;
addItem(c, id, 1);
e.char.equip[slot] = null;
out.push(ITEMS[id]?.name || id);
}
if (out.length) {
const st = computeStats(e.char);
e.char.hp = Math.min(e.char.hp, st.maxHp);
e.char.mp = Math.min(e.char.mp, st.maxMp);
}
return out;
}


export function putInParty(c, key, swapKey) {
if (c.partyKeys.includes(key)) return { ok: true };
if (c.partyKeys.length < COMPANION_SLOTS) {
c.partyKeys.push(key);
return { ok: true };
}
const i = swapKey ? c.partyKeys.indexOf(swapKey) : -1;
if (i < 0) return { ok: false, full: true, reason: 'パーティーがいっぱいです。だれかに酒場で待っていてもらおう' };
c.partyKeys[i] = key;
return { ok: true, benched: swapKey, stowed: stowGear(c, swapKey) };
}



export function placeMember(c, key, swapKey) {
ensureCompanions(c);
const wagon = hasWagon(c) ? c.wagonKeys : null;
if (c.partyKeys.includes(key)) return { ok: true, where: 'party' };
if (wagon?.includes(key)) return { ok: true, where: 'wagon' };
if (c.partyKeys.length < COMPANION_SLOTS) {
c.partyKeys.push(key);
return { ok: true, where: 'party' };
}
if (wagon && wagon.length < WAGON_SLOTS) {
wagon.push(key);
return { ok: true, where: 'wagon' };
}
const pi = swapKey ? c.partyKeys.indexOf(swapKey) : -1;
const wi = swapKey && wagon ? wagon.indexOf(swapKey) : -1;
if (pi < 0 && wi < 0) {
return { ok: false, full: true, reason: wagon ? 'パーティーも馬車もいっぱいです。だれかに酒場で待っていてもらおう' : 'パーティーがいっぱいです。だれかに酒場で待っていてもらおう' };
}
if (pi >= 0) c.partyKeys[pi] = key;
else wagon[wi] = key;
return { ok: true, where: pi >= 0 ? 'party' : 'wagon', benched: swapKey, stowed: stowGear(c, swapKey) };
}


export function rosterFull(c) {
ensureCompanions(c);
return c.partyKeys.length >= COMPANION_SLOTS && (!hasWagon(c) || c.wagonKeys.length >= WAGON_SLOTS);
}

export function nameOfKey(world, c, key) {
if (!key) return '';
if (key.startsWith('fam:')) return world.data.characters[key.slice(4)]?.name || '';
return companionOf(c, key)?.char.name || '';
}

export function afterRosterChange(world, s) {
const p = partyOf(world, s);
if (p) {
syncParty(world, p);
world.sendParty(p);
}
world.markDirty();
}


export function recruitNpc(world, s, npcId, opts = {}) {
const c = ensureCompanions(s.char);
const def = NPC_SUPPORTS.find((n) => n.id === npcId);
if (!def) return { ok: false, reason: '見つかりません' };
if (def.unlock && !c.flags[def.unlock] && !opts.force) return { ok: false, reason: 'まだ仲間にできません' };
if (companionOf(c, npcId)) return { ok: false, reason: 'もう仲間です' };
if (c.companions.length >= ROSTER_MAX) return { ok: false, reason: `仲間は${ROSTER_MAX}人までです` };

const ch = makeNpcSupportChar(def, npcStartLevel(c, !!opts.force));
ch.id = `${c.id}:${def.id}`;
c.companions.push({ key: def.id, kind: 'npc', char: ch });
let joined = false, where = null, benchedName = '', stowed = [];
if (opts.join !== false) {

const r = placeMember(c, def.id, opts.swap);
joined = r.ok;
where = r.ok ? r.where : null;
if (r.benched) benchedName = nameOfKey(world, c, r.benched);
stowed = r.stowed || [];
}
afterRosterChange(world, s);
return { ok: true, name: ch.name, joined, where, benchedName, stowed };
}


export function companionJoin(world, s, key, swapKey) {
const c = ensureCompanions(s.char);
if (key.startsWith('fam:')) {
const other = world.data.characters[key.slice(4)];
if (!other || other.id === c.id) return { ok: false, reason: '見つかりません' };
} else if (!companionOf(c, key)) return { ok: false, reason: '見つかりません' };
if (c.partyKeys.includes(key) || (c.wagonKeys || []).includes(key)) return { ok: false, reason: 'もういっしょにいる' };
const r = placeMember(c, key, swapKey);
if (!r.ok) return r;

const e = companionOf(c, key);
if (e) fullHeal(e.char);
afterRosterChange(world, s);
return { ok: true, name: nameOfKey(world, c, key), where: r.where, benchedName: nameOfKey(world, c, r.benched), stowed: r.stowed || [] };
}


export function companionWait(world, s, key) {
const c = ensureCompanions(s.char);
const i = c.partyKeys.indexOf(key);
if (i < 0) return { ok: false, reason: 'パーティーにいません' };
c.partyKeys.splice(i, 1);
const stowed = stowGear(c, key);
afterRosterChange(world, s);
return { ok: true, name: nameOfKey(world, c, key), stowed };
}


export function companionRelease(world, s, key) {
const c = ensureCompanions(s.char);
const e = companionOf(c, key);
if (!e) return { ok: false, reason: '見つかりません' };
if (e.kind !== 'monster' && e.kind !== 'npc') return { ok: false, reason: 'この仲間は酒場でずっと待っていてくれるよ' };
for (const slot of SLOTS) if (e.char.equip?.[slot]) addItem(c, e.char.equip[slot], 1);
c.companions = c.companions.filter((x) => x !== e);
c.partyKeys = c.partyKeys.filter((k) => k !== key);
if (Array.isArray(c.wagonKeys)) c.wagonKeys = c.wagonKeys.filter((k) => k !== key);
afterRosterChange(world, s);
return { ok: true, name: e.char.name, human: e.kind === 'npc' };
}

export function companionRename(world, s, key, name) {
const c = ensureCompanions(s.char);

const e = companionOf(c, key) || (Array.isArray(c.storage) ? c.storage.find((x) => x?.key === key) : null) || null;
const nm = String(name || '').replace(/[<>&"'\s]/g, '').slice(0, 8);
if (!e || !nm) return { ok: false, reason: '名前を入れてね' };
const old = e.char.name;
e.char.name = nm;
afterRosterChange(world, s);
return { ok: true, name: nm, old };
}





export function rollBefriend(world, c, killed, mult = 1, info = null) {
if (!c?.flags?.monster_bond) return null;
ensureCompanions(c);

for (let i = killed.length - 1; i >= 0; i--) {
const f = MONSTER_FRIENDS[killed[i]];
if (!f || f.breedOnly || MONSTERS[killed[i]]?.boss) continue;
return world.rng.chance(befriendChance(c, killed[i], mult)) ? killed[i] : null;
}
return null;
}




export const BEFRIEND_CAP = 0.5;
export function befriendChance(c, species, mult = 1) {
const f = MONSTER_FRIENDS[species];
if (!f || f.breedOnly || !(f.rate > 0) || MONSTERS[species]?.boss) return 0;
const first = !(c?.companions || []).some((e) => e.kind === 'monster');
return Math.min(BEFRIEND_CAP, f.rate * (first ? 3 : 1) * mult);
}


export function noteSeen(c, species) {
if (!c) return;
c.bestiary = c.bestiary || {};
for (const sp of species) {
if (!MONSTERS[sp]) continue;
const b = c.bestiary[sp] || (c.bestiary[sp] = {});
b.seen = (b.seen || 0) + 1;
}
}


export function noteTried(c, tried) {
if (!c || !tried?.size) return;
c.bestiary = c.bestiary || {};
for (const key of tried) {
const [sp, el] = key.split('|');
if (!MONSTERS[sp] || !el) continue;
const b = c.bestiary[sp] || (c.bestiary[sp] = {});
if (!b[`el_${el}`]) b[`el_${el}`] = 1;
}
}


export function noteDrop(c, species, item) {
if (!c || !MONSTERS[species] || !item) return;
c.bestiary = c.bestiary || {};
const b = c.bestiary[species] || (c.bestiary[species] = {});
b[`drop_${item}`] = 1;
}


export const MONSTER_JOIN_LEVEL = 1;
export function befriendLevel() {
return MONSTER_JOIN_LEVEL;
}

function monsterName(c, species) {
const f = MONSTER_FRIENDS[species];

const used = new Set([...c.companions, ...(c.storage || [])].map((e) => e.char.name));
for (const n of f?.names || []) if (!used.has(n)) return n;
const base = MONSTERS[species]?.name || '魔物';
for (let i = 2; i < 99; i++) if (!used.has(`${base}${i}`.slice(0, 8))) return `${base}${i}`.slice(0, 8);
return base;
}




export function addMonsterEntry(c, species, level) {
ensureCompanions(c);
if (!MONSTER_FRIENDS[species]) return { ok: false, reason: 'この魔物は仲間にできない' };
if (c.companions.length >= ROSTER_MAX) return { ok: false, full: true, reason: `仲間は${ROSTER_MAX}ひきまでです。酒場でだれかと別れよう` };

while (c.companions.some((e) => e.key === `m${c.monsterSeq}`)) c.monsterSeq++;
const key = 'm' + (c.monsterSeq++);
const ch = newMonsterCompanion({ id: `${c.id}:${key}`, name: monsterName(c, species), species, level });
c.companions.push({ key, kind: 'monster', species, char: ch });
c.bestiary = c.bestiary || {};
const b = c.bestiary[species] || (c.bestiary[species] = {});
b.friend = (b.friend || 0) + 1;
return { ok: true, key, name: ch.name, char: ch };
}




export function addMonsterCompanion(world, s, species, level, bench) {
const c = ensureCompanions(s.char);
const add = addMonsterEntry(c, species, level);
if (!add.ok) return add;
const { key, char: ch } = add;
let joined = false, where = null, benchedName = '', stowed = [];
if (bench !== '__tavern') {
const r = placeMember(c, key, typeof bench === 'string' ? bench : null);
joined = r.ok;
where = r.ok ? r.where : null;
if (r.benched) benchedName = nameOfKey(world, c, r.benched);
stowed = r.stowed || [];
}
afterRosterChange(world, s);
return { ok: true, key, name: ch.name, joined, where, benchedName, stowed };
}


export function guestChar(world, id, heroLevel) {
const def = GUESTS[id];
if (!def) return null;
return makeNpcSupportChar({ ...def, id: def.id }, Math.max(def.minLevel || 1, heroLevel));
}






export function growCompanion(ch, exp, trainN = 0, catchLv = 0) {
const ups = gainExp(ch, exp, { catchLv });
const jups = !ch.species && trainN > 0 ? gainJobBattles(ch, trainN) : [];
return { ups, jups };
}



export function creditSupportOwner(world, ownerId, exp, gold, helperName, catchLv = 0) {
const c = world.data.characters[ownerId];
if (!c) return;
const half = Math.floor(exp / 2);
const e = expGain(c, half, catchLv);
const g = Math.floor(gold / 4);
const ups = gainExp(c, half, { catchLv });
c.gold = Math.min(9999999, c.gold + g);
c.supportLog = c.supportLog || [];
const last = c.supportLog[c.supportLog.length - 1];
if (last && last.helper === helperName) {
last.exp += e;
last.gold += g;
last.count++;
if (ups.length) last.level = c.level;
} else {
c.supportLog.push({ helper: helperName, exp: e, gold: g, count: 1, level: ups.length ? c.level : null });
if (c.supportLog.length > 10) c.supportLog.shift();
}
}


export function selfPosOf(world, p) {
const lc = world.sessions.get(p.leader)?.char;
const n = Number.isInteger(lc?.selfPos) ? lc.selfPos : 0;
return Math.max(0, Math.min(p.supports.length, n));
}


export function setPartyOrder(world, s, order) {
const c = ensureCompanions(s.char);
const p = partyOf(world, s);
if (p && p.leader !== s.id) return { ok: false, reason: '並びはリーダーが決めます' };
if (!Array.isArray(order) || !order.includes('self')) return { ok: false, reason: '' };
const keys = order.filter((k) => k !== 'self' && c.partyKeys.includes(k));
if (new Set(keys).size !== keys.length) return { ok: false, reason: '' };
const active = new Set((p?.supports || []).map((x) => x.key));
c.selfPos = order.filter((k) => k === 'self' || keys.includes(k)).indexOf('self');
c.partyKeys = [...keys, ...c.partyKeys.filter((k) => !keys.includes(k))];
if (p) {

p.supports.sort((a, b) => c.partyKeys.indexOf(a.key) - c.partyKeys.indexOf(b.key));
if (active.size !== p.supports.length) syncParty(world, p);
}
return { ok: true };
}


const statsOf = (st) => ({ str: st.str, def: st.def, agi: st.agi, mag: st.mag, heal: st.heal, atk: st.atk, dfn: st.dfn });


export function supportInfo(x) {
const st = computeStats(x.char);
return {
key: x.key, name: x.char.name, job: x.char.job, level: x.char.level, hp: x.char.hp, maxHp: st.maxHp, mp: x.char.mp, maxMp: st.maxMp, st: statsOf(st),
look: x.char.look, equip: x.char.equip, lookEquip: x.char.lookEquip, tactics: x.char.tactics || 'balanced', family: x.kind === 'family', kind: x.kind, species: x.char.species || null, owner: x.owner,
jobs: x.kind === 'npc' ? x.char.jobs : undefined, seeds: x.kind === 'family' ? undefined : x.char.seeds, exp: x.char.exp,
plus: x.char.plus || 0, bonus: x.char.bonus || undefined, inherit: x.char.inherit || undefined, color: x.char.color || undefined,
hirameki: x.kind === 'npc' ? x.char.hirameki || [] : undefined, skillUse: x.kind === 'npc' ? x.char.skillUse || {} : undefined,
favorites: x.kind === 'npc' ? x.char.favorites || [] : undefined,

feats: x.kind === 'npc' ? x.char.feats || undefined : undefined,

gearFx: x.kind !== 'family' && x.char.gearFx ? x.char.gearFx : undefined,

mjobs: x.kind === 'family' ? masteredJobs(x.char) : undefined,


autoOff: x.kind !== 'family' && offList(x.char).length ? offList(x.char) : undefined,
cmdOff: x.kind !== 'family' && offList(x.char).length ? offList(x.char) : undefined,
status: x.char.status?.poison ? ['poison'] : [],
};
}

export function partyState(world, p) {
if (!p) return null;

const lflags = world.sessions.get(p.leader)?.char?.flags || {};
const worldFlags = Object.keys(lflags).filter((f) => lflags[f]);

const lvisited = world.sessions.get(p.leader)?.char?.visited || {};
return {
id: p.id,
leader: p.leader,
worldFlags,
worldVisited: Object.keys(lvisited).filter((k) => lvisited[k]),

worldTreasure: (world.sessions.get(p.leader)?.char?.treasureMaps || []).filter((t) => t && !t.found).map((t) => ({ map: t.map, x: t.x, y: t.y })),

objective: world.sessions.get(p.leader)?.char?.objective || '',

clockShift: Number(world.sessions.get(p.leader)?.char?.timeShift) || 0,

enemyRate: difficultyOf(world.sessions.get(p.leader)?.char).enemy,

fights: world.partyFights ? world.partyFights(p) : [],
bond: p.bond,

selfPos: selfPosOf(world, p),
gateFlags: GATE_FLAGS.filter((f) => lflags[f]),
members: p.members.map((sid) => {
const m = world.sessions.get(sid);
if (!m) return null;
const st = computeStats(m.char);
return { sid, charId: m.charId, name: m.char.name, job: m.char.job, level: m.char.level, hp: m.char.hp, maxHp: st.maxHp, mp: m.char.mp, maxMp: st.maxMp, st: statsOf(st), look: m.char.look, equip: m.char.equip, lookEquip: m.char.lookEquip, map: m.map, follow: !!m.follow, away: !!m.away, mjobs: masteredJobs(m.char) };
}).filter(Boolean),
supports: p.supports.map(supportInfo),

wagon: wagonState(world, p),
guests: p.guests.map((g) => {
const st = computeStats(g.char);
return { id: g.id, name: g.char.name, job: g.char.job, level: g.char.level, look: g.char.look, equip: g.char.equip, hp: g.char.hp, maxHp: st.maxHp, mp: g.char.mp, maxMp: st.maxMp, st: statsOf(st) };
}),
};
}
