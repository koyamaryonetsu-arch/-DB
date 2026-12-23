
import { gearFxStats } from './data/gear-fx.js?v=9cac4326539a';
import { JOBS, ALL_JOBS, JOB_MAX_LEVEL, JOB_EASY_RATE, jobBattlesForLevel, jobBases, jobAncestry, jobReqSets, jobBodyOk, superMasteredCount } from './data/jobs.js?v=9cac4326539a';
import { ITEMS, SLOTS, baseItemId } from './data/items.js?v=9cac4326539a';
import { ABILITIES, isAttackSpell, isSwordSkill } from './data/abilities.js?v=9cac4326539a';
import { MONSTERS } from './data/monsters.js?v=9cac4326539a';
import { MONSTER_FRIENDS, monsterNatural, gearOf, monsterLevelCap } from './data/companions.js?v=9cac4326539a';
import { ougiLearn } from './data/abilities-ougi.js?v=9cac4326539a';

import { rankIdx } from './data/companions.js?v=9cac4326539a';

import { levelEvolveTo } from './data/companions.js?v=9cac4326539a';

import { VARIANT_KINDS, kindOk, colorResist } from './data/variants.js?v=9cac4326539a';
import { COLOR_STAT_RATE } from './data/breed-mix.js?v=9cac4326539a';
import { HIRAMEKI, hiraRatio } from './data/hirameki.js?v=9cac4326539a';
import { cleanLook } from './data/looks.js?v=9cac4326539a';
import { SKILL_UPS } from './data/skill-ups.js?v=9cac4326539a';
import { jobLabel } from './job-label.js?v=9cac4326539a';

import { autoQuick } from './data/quick-item.js?v=9cac4326539a';

import { tierMp } from './skill-tier.js?v=9cac4326539a';

import { jobLevelCap } from './data/job-trials.js?v=9cac4326539a';

import { jobBonus, hiddenBonus, GROW_STATS, trialPower, breakCount } from './job-bonus.js?v=9cac4326539a';

import { phantomCondsMet } from './data/phantom.js?v=9cac4326539a';

import { expGain } from './data/exp-slow.js?v=9cac4326539a';

import { favSwitchJob, favLearned, favRecommend, favStatMod } from './favorites.js?v=9cac4326539a';
import { skillStdPower } from './skill-sort.js?v=9cac4326539a';



export const MAX_LEVEL = 180;
export const STAT_KEYS = ['hp', 'mp', 'str', 'def', 'agi', 'mag', 'heal'];
export const STAT_NAMES = {
hp: '最大HP', mp: '最大MP', str: '力', def: '身の守り', agi: '素早さ',
mag: '攻撃魔力', heal: '回復魔力', atk: '攻撃力', dfn: '守備力',
};


export const EXP_RATE = 2.25;

export const HIGH_LEVEL = 99;
export const HIGH_EXP_MULT = 2.5;
const baseExp = (lv) => (lv <= 1 ? 0 : Math.round((6 * Math.pow(lv - 1, 2.5) + 6 * (lv - 1)) * EXP_RATE));
export function expForLevel(lv) {
if (lv <= HIGH_LEVEL) return baseExp(lv);
const b = baseExp(HIGH_LEVEL);
return b + Math.round((baseExp(lv) - b) * HIGH_EXP_MULT);
}



export function baseStats(level) {
const L = level - 1;
return {
hp: 26 + 3.6 * L + 0.015 * L * L,
mp: 12 + 1.5 * L,
str: 13 + 1.0 * L,
def: 8 + 0.7 * L,
agi: 13 + 0.9 * L,
mag: 13 + 1.0 * L,
heal: 13 + 1.0 * L,
};
}



export const LEVEL_AFFINITY = 0.015;
export const LEVEL_AFFINITY_MAX = 0.3;




export const JOB_POWER = 0.04;




export function jobPower(char, abilityId, depth = 0) {
const a = ABILITIES[abilityId];

const own = !a?.job || !JOBS[a.job] || !char?.jobs ? 1
: (1 + JOB_POWER * (Math.min(JOB_MAX_LEVEL, jobLevel(char, a.job)) - 1)) * trialPower(breakCount(a.job, char.jobs[a.job]));
const base = SKILL_UPS[abilityId];
return base && depth < 8 ? Math.max(own, jobPower(char, base, depth + 1)) : own;
}

export function jobLevel(char, jobId = char.job) {
return char.jobs?.[jobId]?.lv || 1;
}


function equipBonus(char) {
const out = { atk: 0, dfn: 0, hp: 0, mp: 0, str: 0, def: 0, agi: 0, mag: 0, heal: 0 };
const resist = {};
let weaponCat = 'none';
let onHit = null;
let crit = 0, mpRegen = 0;
for (const slot of SLOTS) {
const id = char.equip?.[slot];
if (!id) continue;
const it = ITEMS[id];
if (!it) continue;
if (slot === 'weapon') {
out.atk += it.atk || 0;
weaponCat = it.cat;
onHit = it.onHit || null;
} else {
out.dfn += it.def || 0;
}
if (it.bonus) for (const [k, v] of Object.entries(it.bonus)) out[k] = (out[k] || 0) + v;
if (it.resist) for (const [k, v] of Object.entries(it.resist)) resist[k] = (resist[k] ?? 1) * v;

if (it.crit) crit += it.crit;
if (it.mpRegen) mpRegen += it.mpRegen;
}

const gx = gearFxStats(char);
for (const [k, v] of Object.entries(gx.add)) if (v) out[k] = (out[k] || 0) + v;
for (const [k, v] of Object.entries(gx.resist)) resist[k] = (resist[k] ?? 1) * v;
crit += gx.crit;
return { out, resist, weaponCat, onHit, crit, mpRegen };
}


export function computeStats(char) {
if (char.species) return monsterCompanionStats(char);
const job = JOBS[char.job];
const b = baseStats(char.level);

const aff = Math.min(LEVEL_AFFINITY_MAX, LEVEL_AFFINITY * (char.level - 1));

const jb = jobBonus(char).total;
const s = {};
for (const k of STAT_KEYS) {
const m = job.mods[k];
s[k] = b[k] * m * (1 + (m >= 1 ? aff : 0) + (jb[k] || 0));
}

for (const [k, v] of Object.entries(char.seeds || {})) s[k] = (s[k] || 0) + v;
const eq = equipBonus(char);
for (const k of STAT_KEYS) s[k] += eq.out[k] || 0;
const r = {};
for (const k of STAT_KEYS) r[k] = Math.max(k === 'hp' || k === 'agi' ? 1 : 0, Math.round(s[k]));
r.maxHp = r.hp;
r.maxMp = r.mp;
r.atk = r.str + eq.out.atk;
r.dfn = r.def + eq.out.dfn;
r.weaponCat = eq.weaponCat;
r.resist = eq.resist;

for (const [k, v] of Object.entries(JOBS[char.job]?.passive?.resist || {})) r.resist[k] = (r.resist[k] ?? 1) * v;
r.onHit = eq.onHit;
r.crit = eq.crit;
r.mpRegen = eq.mpRegen;


r.jb = hiddenBonus(char);
return r;
}



export const MON_GROW = 0.012;
export const MON_GROW_MAX = 0.6;

export const RANK_MULT = [1.00, 1.02, 1.04, 1.06, 1.08, 1.10, 1.12, 1.15, 1.15];

export function monsterGrowMult(char) {
const L = Math.max(1, char.level || 1);
const r = RANK_MULT[rankIdx(char.species, MONSTERS)] ?? 1;
return (1 + Math.min(MON_GROW_MAX, MON_GROW * (L - 1))) * r;
}


function monsterCompanionStats(char) {
const f = MONSTER_FRIENDS[char.species] || {};
const g = f.growth || {};
const b = baseStats(char.level);
const s = {};

const plus = 1 + Math.min(99, char.plus || 0) * 0.01;

const grow = monsterGrowMult(char);

const vk = kindOk(char.color) ? VARIANT_KINDS[char.color].k : {};
const ck = (k) => 1 + ((vk[k] ?? 1) - 1) * COLOR_STAT_RATE;
for (const k of STAT_KEYS) s[k] = b[k] * (g[k] ?? 1) * plus * grow * ck(k) + (char.bonus?.[k] || 0);
for (const [k, v] of Object.entries(char.seeds || {})) s[k] = (s[k] || 0) + v;
const eq = equipBonus(char);
for (const k of STAT_KEYS) s[k] += eq.out[k] || 0;
const r = {};
for (const k of STAT_KEYS) r[k] = Math.max(k === 'hp' || k === 'agi' ? 1 : 0, Math.round(s[k]));

const nat = monsterNatural(char.level, grow);
r.mag += Math.round(nat.mag * (g.mag ?? 1));
r.heal += Math.round(nat.heal * (g.heal ?? 1));
r.maxHp = r.hp;
r.maxMp = r.mp;

r.atk = Math.round(r.str + nat.atk + eq.out.atk);
r.dfn = Math.round(r.def + nat.dfn + eq.out.dfn);

r.weaponCat = eq.weaponCat;


const base = colorResist(f.resist || MONSTERS[char.species]?.resist, char.color);
const res = {};
for (const [k, v] of Object.entries(base)) res[k] = ['fire', 'ice', 'water', 'wind', 'blast', 'bolt', 'light', 'dark', 'void'].includes(k) ? Math.max(0.3, v) : v;
for (const [k, v] of Object.entries(eq.resist)) res[k] = (res[k] ?? 1) * v;
r.resist = res;

r.onHit = eq.onHit;

r.crit = eq.crit + (f.crit || 0);
r.mpRegen = eq.mpRegen;
return r;
}


export function monsterAbilities(char) {
const f = MONSTER_FRIENDS[char.species];
const out = f ? f.learn.filter(([l, id]) => l <= char.level && ABILITIES[id]).map(([, id]) => id) : [];

for (const id of char.inherit || []) if (ABILITIES[id] && !out.includes(id)) out.push(id);

for (const [l, id] of ougiLearn(MONSTERS[char.species]?.race)) if (l <= char.level && ABILITIES[id] && !out.includes(id)) out.push(id);
return out;
}


export function jobAbilities(char, jobId) {
const lv = jobLevel(char, jobId);
return JOBS[jobId].learn.filter(([l]) => l <= lv).map(([, id]) => id);
}


export function learnedAbilities(char) {
if (char.species) return monsterAbilities(char);
const set = new Set();
for (const jid of ALL_JOBS) {
if (!char.jobs?.[jid]) continue;
for (const id of jobAbilities(char, jid)) set.add(id);
}
for (const id of Array.isArray(char.hirameki) ? char.hirameki : []) if (ABILITIES[id]) set.add(id);
return [...set];
}



export function comboUnlocked(char, id, learnedSet) {
const a = ABILITIES[id];
if (!a || a.kind !== 'combo') return false;
const known = learnedSet || new Set(learnedAbilities(char));
if (!a.requires.every((r) => known.has(r))) return false;
if (a.reqJobLv) {
for (const [jid, lv] of Object.entries(a.reqJobLv)) if (jobLevel(char, jid) < lv) return false;
}
return true;
}

export function oldComboUnlocks(char) {
if (!char || char.species) return [];
const set = new Set(learnedAbilities(char));
return Object.keys(ABILITIES).filter((id) => ABILITIES[id].kind === 'combo' && comboUnlocked(char, id, set));
}




export function hiraAllowed(char, id) {
const a = ABILITIES[id];
if (!a || !HIRAMEKI[id] || !char?.job || !JOBS[char.job]) return false;
if (a.kind === 'combo') {
if (!comboAllowed(char, id)) return false;
for (const [jid, lv] of Object.entries(a.reqJobLv || {})) if (jobLevel(char, jid) < lv) return false;
return true;
}
return a.job ? jobAncestry(char.job).has(a.job) : true;
}








export function partyJobSet(chars) {
const set = new Set();
for (const c of chars || []) {
if (!c || c.species || !JOBS[c.job]) continue;
for (const j of jobAncestry(c.job)) set.add(j);
for (const j of Object.keys(c.jobs || {})) if (JOBS[j] && jobLevel(c, j) >= JOB_MAX_LEVEL) set.add(j);
for (const j of c.mjobs || []) if (JOBS[j]) set.add(j);
}
return set;
}


export function masteredJobs(char) {
return Object.keys(char?.jobs || {}).filter((j) => JOBS[j] && jobLevel(char, j) >= JOB_MAX_LEVEL);
}

export function hiraRelated(id, jobSet) {
const a = ABILITIES[id], h = HIRAMEKI[id];
if (!a || !h) return false;
if (a.job && jobSet.has(a.job)) return true;
return Object.keys(h.from).some((k) => jobSet.has(ABILITIES[k]?.job));
}


export function hiraVisible(char, jobSet) {
const known = new Set(learnedAbilities(char));
return Object.keys(HIRAMEKI).filter((id) => ABILITIES[id] && (known.has(id) || hiraRelated(id, jobSet)));
}




export function hiraOfJob(char) {
if (!char || char.species || !JOBS[char.job]) return [];
return Object.keys(HIRAMEKI).filter((id) => {
const a = ABILITIES[id];
if (!a) return false;
return a.kind === 'combo' ? comboAllowed(char, id) : a.job === char.job;
});
}


export function hiraProgress(char, id) {
const h = HIRAMEKI[id];
return h ? Math.min(1, hiraRatio(char?.skillUse, h.from)) : 0;
}


export function comboJobs(id) {
const a = ABILITIES[id];
if (!a?.requires) return [];
return [...new Set(a.requires.map((r) => ABILITIES[r]?.job).filter(Boolean))];
}


export function comboBaseJobs(id) {
const out = [];
for (const j of comboJobs(id)) for (const b of jobBases(j)) if (!out.includes(b)) out.push(b);
return out;
}



export function comboAllowed(char, id) {
const a = ABILITIES[id];
if (!a || a.kind !== 'combo') return true;
const j = JOBS[char.job];
if (!j || !j.tier) return false;
const have = jobBases(char.job);
return comboBaseJobs(id).every((b) => have.includes(b));
}



export function comboJobNames(id, who = null) {
const need = comboBaseJobs(id);
return ALL_JOBS.filter((j) => JOBS[j].tier === 1 && need.every((b) => jobBases(j).includes(b))).map((j) => jobLabel(j, who));
}


export function weaponOk(ability, weaponCat) {
if (!ability.weapon) return true;
if (ability.weapon === 'blade') return ['sword', 'dagger', 'axe'].includes(weaponCat);
if (ability.weapon === 'fist') return weaponCat === 'claw' || weaponCat === 'none';
return ability.weapon === weaponCat;
}




export function battleAbilityOk(char, id, weaponCat) {
const a = ABILITIES[id];
if (!a || a.fieldOnly || a.hidden || a.kind === 'bond') return false;
if (a.kind === 'combo' && !comboAllowed(char || {}, id)) return false;
return weaponOk(a, weaponCat);
}




export function mpCost(char, abilityId) {
const a = ABILITIES[abilityId];
if (!a) return 0;

const cut = char?.jobs && JOBS[char.job] ? jobBonus(char).total[a.kind === 'spell' || a.spellLike ? 'spellMp' : 'skillMp'] || 0 : 0;
return Math.max(0, Math.ceil(tierMp(char, abilityId) * (1 - cut) - 1e-9));
}


export function mahoukenOptions(char, learned = learnedAbilities(char)) {
if (!learned.includes('mahouken')) return [];

const spells = learned.filter((id) => isAttackSpell(id) && ABILITIES[id].target === 'enemy');
const skills = learned.filter((id) => isSwordSkill(id) && ABILITIES[id].job === 'warrior' && ABILITIES[id].target === 'enemy');
const out = [];
for (const sp of spells) {
for (const sk of skills) {
out.push({
spell: sp, skill: sk,
name: ABILITIES[sp].name + ABILITIES[sk].name,
mp: mpCost(char, sp) + mpCost(char, sk),
});
}
}
return out;
}


export function canEquip(jobId, itemId) {

const it = ITEMS[baseItemId(itemId)];
const job = JOBS[jobId];
if (!it || !job) return false;
switch (it.type) {

case 'weapon': return job.weapons.includes(it.cat) || (!!it.phantomOk && (job.tier || 0) >= 4);
case 'armor': return job.armor.includes(it.armorType);
case 'shield': return !!job.shield;
case 'head': return !it.helm || !!job.helm;

case 'acc': return !it.monsterOnly;
default: return false;
}
}



export function monsterGear(species) {
return gearOf(species, MONSTERS[species]?.race);
}


export function canEquipMonster(species, itemId) {

const it = ITEMS[baseItemId(itemId)];
if (!it) return false;
if (it.type === 'acc') return true;
const g = monsterGear(species);
switch (it.type) {
case 'weapon': return g.weapons.includes(it.cat);
case 'armor': return g.armor.includes(it.armorType);
case 'shield': return !!g.shield;

case 'head': return g.head === 'helm' || (g.head === 'hat' && !it.helm);
default: return false;
}
}


export function monsterSlots(species) {
const g = monsterGear(species);
const ok = { weapon: g.weapons.length > 0, armor: g.armor.length > 0, shield: !!g.shield, head: !!g.head, acc: true };
return SLOTS.filter((s) => ok[s]);
}


export function canEquipChar(char, itemId) {
if (char.species) return canEquipMonster(char.species, itemId);
return canEquip(char.job, itemId);
}


export const STARTER_EQUIP = {
warrior: { weapon: 'wood_sword', armor: 'cloth', shield: null, head: null, acc: null },
monk: { weapon: null, armor: 'cloth', shield: null, head: null, acc: null },
priest: { weapon: 'oak_staff', armor: 'cloth', shield: null, head: null, acc: null },
mage: { weapon: 'oak_staff', armor: 'cloth', shield: null, head: null, acc: null },
performer: { weapon: 'feather_fan', armor: 'cloth', shield: null, head: null, acc: null },
jester: { weapon: 'harisen', armor: 'cloth', shield: null, head: null, acc: null },
salaryman: { weapon: 'ballpen', armor: 'cloth', shield: 'briefcase', head: null, acc: null },
idol: { weapon: 'feather_fan', armor: 'cloth', shield: null, head: null, acc: null },
railman: { weapon: 'signal_flag', armor: 'cloth', shield: null, head: null, acc: null },
ballplayer: { weapon: 'wood_bat', armor: 'cloth', shield: null, head: null, acc: null },
schoolkid: { weapon: 'wood_sword', armor: 'cloth', shield: null, head: null, acc: null },
civil_local: { weapon: 'ballpen', armor: 'cloth', shield: null, head: null, acc: null },
cook: { weapon: 'kitchen_knife', armor: 'cloth', shield: null, head: null, acc: null },
parttimer: { weapon: 'mop', armor: 'cloth', shield: null, head: null, acc: null },
neet: { weapon: 'pillow', armor: 'cloth', shield: null, head: null, acc: null },
saiyan: { weapon: null, armor: 'battle_suit', shield: null, head: null, acc: null },
youtuber: { weapon: 'selfie_stick', armor: 'cloth', shield: null, head: null, acc: null },
gamer: { weapon: 'game_controller', armor: 'cloth', shield: null, head: null, acc: null },
okan: { weapon: 'ladle', armor: 'cloth', shield: null, head: null, acc: null },

spy: { weapon: 'bronze_knife', armor: 'cloth', shield: null, head: 'spy_glasses', acc: null },
shonen_tantei: { weapon: 'mushimegane', armor: 'cloth', shield: null, head: null, acc: null },
neko_robot: { weapon: null, armor: 'cloth', shield: null, head: null, acc: 'neko_suzu' },
kappa: { weapon: null, armor: 'cloth', shield: null, head: 'kappa_sara', acc: null },

rurouni: { weapon: 'sakabatou', armor: 'cloth', shield: null, head: null, acc: null },

magician: { weapon: 'magic_wand', armor: 'cloth', shield: null, head: null, acc: null },
alchemist: { weapon: 'chalk', armor: 'cloth', shield: null, head: null, acc: null },

plumber: { weapon: null, armor: 'cloth', shield: null, head: null, acc: null },

kishou: { weapon: 'oak_staff', armor: 'cloth', shield: null, head: null, acc: null },

hanyo_boy: { weapon: null, armor: 'cloth', shield: null, head: null, acc: null },

samurai_kid: { weapon: 'wood_sword', armor: 'cloth', shield: null, head: null, acc: null },

fishing_doshi: { weapon: null, armor: 'cloth', shield: null, head: null, acc: null },

furyo: { weapon: null, armor: 'cloth', shield: null, head: null, acc: null },
};


export function sanitizeLook(look = {}) {
return cleanLook(look);
}

export function newCharacter({ id, name, look, job }) {
const jobId = JOBS[job] && !JOBS[job].tier ? job : 'warrior';
const c = {
id,
name: String(name || '勇者').slice(0, 8),
look: sanitizeLook(look),
level: 1, exp: 0, gold: 50,
job: jobId,
jobs: { [jobId]: { lv: 1, b: 0 } },
jobSys: 2,
skillUse: {},
hirameki: [],
equip: { ...STARTER_EQUIP[jobId] },
items: [{ id: 'herb', n: 3 }],
keyItems: [],
flags: {},
chests: {},
sparkles: {},
seeds: {},
quests: {},
kills: {},
visited: { village: true },
tactics: 'balanced',
battleSettings: { auto: false },
pos: null,
spawn: null,
explored: {},
objective: '',
supportLog: [],
createdAt: Date.now(),
lastPlayed: Date.now(),
};
const st = computeStats(c);
c.hp = st.maxHp;
c.mp = st.maxMp;
return c;
}


export function newMonsterCompanion({ id, name, species, level }) {
const lv = Math.max(1, Math.min(MAX_LEVEL, level || 1));
const c = {
id, name: String(name || MONSTERS[species]?.name || '魔物').slice(0, 8), species,
look: null, job: null, jobs: {},
level: lv, exp: expForLevel(lv),
equip: { weapon: null, armor: null, shield: null, head: null, acc: null },
items: [], seeds: {}, status: {}, flags: {},
tactics: 'balanced',
joinedAt: Date.now(),

ranked: 1,
};
fullHeal(c);
return c;
}


export const CATCH_UP_RATE = 0.75;
export const CATCH_UP_MULT = 3;
export function catchUpLevel(a, b) {
return Math.floor(CATCH_UP_RATE * Math.max(a?.level || 1, b?.level || 1));
}

export function catchUpExp(char, exp) {
return char?.species && char.catchUp > (char.level || 1) ? exp * CATCH_UP_MULT : exp;
}




export function gainExp(char, exp, opt = {}) {
const ups = [];
if (!(exp > 0)) return ups;
if (!opt.raw) exp = expGain(char, exp, opt.catchLv);

exp = catchUpExp(char, exp);
char.exp += exp;

while (char.level < (char.species ? monsterLevelCap(char, MONSTERS, MAX_LEVEL) : MAX_LEVEL) && char.exp >= expForLevel(char.level + 1)) {
const before = computeStats(char);
const learnedBefore = new Set(learnedAbilities(char));
char.level++;
const after = computeStats(char);
const gains = {};
for (const k of ['maxHp', 'maxMp', 'str', 'def', 'agi', 'mag', 'heal']) {
const d = after[k] - before[k];
if (d > 0) gains[k] = d;
}
char.hp = Math.min(after.maxHp, char.hp + (gains.maxHp || 0));
char.mp = Math.min(after.maxMp, char.mp + (gains.maxMp || 0));
const learned = learnedAbilities(char).filter((a) => !learnedBefore.has(a));
ups.push({ level: char.level, gains, learned });
}
if (char.catchUp !== undefined && (!(char.catchUp > char.level) || char.level >= monsterLevelCap(char, MONSTERS, MAX_LEVEL))) delete char.catchUp;


if (ups.length && char.species) {
const to = levelEvolveTo(char);
if (to) char.evolveTo = to;
}
return ups;
}



export function jobMastered(char, jobId) {
return (char.jobs?.[jobId]?.lv || 0) >= JOB_MAX_LEVEL;
}

export function jobUnlocked(char, jobId) {
const j = JOBS[jobId];
if (!j) return false;

if (!jobBodyOk(jobId, char?.look)) return false;
if (!j.req) return true;

if (j.reqSuper && superMasteredCount(char.jobs, jobId) < j.reqSuper) return false;

if (j.tier === 4 && !char.jobs?.[jobId] && !phantomCondsMet(char, jobId)) return false;
return jobReqSets(jobId).some((set) => set.every((r) => jobMastered(char, r)));
}



export function jobKnown(char, jobId) {
const j = JOBS[jobId];
if (!j || !jobBodyOk(jobId, char?.look)) return false;
if ((j.tier || 0) < 2 || char.jobs?.[jobId]) return true;
return jobReqSets(jobId).some((set) => set.some((r) => jobMastered(char, r)));
}


export function jobTrainRate(jobId) {
return JOBS[jobId]?.passive?.train || 1;
}



export function jobProgress(char, jobId = char.job) {
const j = JOBS[jobId];
const info = char.jobs?.[jobId] || { lv: 1, b: 0 };
if (!j) return { lv: 1, next: 0, done: false, cap: JOB_MAX_LEVEL, master: false };
const cap = jobLevelCap(char, jobId);
const master = info.lv >= JOB_MAX_LEVEL;
if (info.lv >= cap) return { lv: info.lv, next: 0, done: true, cap, master };
const rest = jobBattlesForLevel(info.lv + 1, j.tier || 0) - (info.b || 0);
return { lv: info.lv, next: Math.max(1, Math.ceil(rest / jobTrainRate(jobId) - 1e-9)), done: false, cap, master };
}




export function jobTrainMult(oneBlow) {
return oneBlow ? JOB_EASY_RATE : 1;
}


export function gainJobBattles(char, n = 1) {
const ups = [];
const j = JOBS[char.job];
if (n <= 0 || char.species || !j) return ups;
const info = char.jobs[char.job] || (char.jobs[char.job] = { lv: 1, b: 0 });

const cap = jobLevelCap(char, char.job);
if (info.lv >= cap) return ups;

info.b = (info.b || 0) + n * jobTrainRate(char.job);
while (info.lv < cap && info.b >= jobBattlesForLevel(info.lv + 1, j.tier || 0)) {
const learnedBefore = new Set(learnedAbilities(char));

const lockedBefore = ALL_JOBS.filter((id) => JOBS[id].tier !== 4 && !jobUnlocked(char, id));
const hiddenBefore = ALL_JOBS.filter((id) => JOBS[id].tier !== 4 && !jobKnown(char, id));
const before = computeStats(char);
info.lv++;
const after = computeStats(char);
char.hp = Math.min(after.maxHp, char.hp + Math.max(0, after.maxHp - before.maxHp));
char.mp = Math.min(after.maxMp, char.mp + Math.max(0, after.maxMp - before.maxMp));
const learned = learnedAbilities(char).filter((a) => !learnedBefore.has(a));

if (learned.length) favLearned(char, learned);
const unlocked = lockedBefore.filter((id) => jobUnlocked(char, id));

const hinted = hiddenBefore.filter((id) => jobKnown(char, id) && !jobUnlocked(char, id));

const gains = {};
for (const k of ['maxHp', 'maxMp', 'str', 'def', 'agi', 'mag', 'heal']) if (after[k] > before[k]) gains[k] = after[k] - before[k];
ups.push({ job: char.job, lv: info.lv, learned, unlocked, hinted, gains });
}
return ups;
}


export function migrateJobs(char) {
if (!char || char.species || char.jobSys === 2) return char;
const jobs = {};
for (const [jid, info] of Object.entries(char.jobs || {})) {
const j = JOBS[jid];
if (!j) continue;
const lv = Math.max(1, Math.min(JOB_MAX_LEVEL, Math.ceil((info?.lv || 1) / 2)));
jobs[jid] = { lv, b: jobBattlesForLevel(lv, j.tier || 0) };
}
if (JOBS[char.job] && !jobs[char.job]) jobs[char.job] = { lv: 1, b: 0 };
char.jobs = jobs;
char.jobSys = 2;
return char;
}



export function fixBodyJob(char) {
if (!char || char.species || !JOBS[char.job] || jobBodyOk(char.job, char.look)) return false;
const back = (JOBS[char.job].req || []).find((r) => JOBS[r] && jobBodyOk(r, char.look)) || 'warrior';
char.job = back;
if (!char.jobs) char.jobs = {};
if (!char.jobs[back]) char.jobs[back] = { lv: 1, b: 0 };

for (const slot of SLOTS) {
const id = char.equip?.[slot];
if (id && !canEquip(back, id)) {
char.equip[slot] = null;
if (Array.isArray(char.items)) addItem(char, id, 1);
}
}
return true;
}


export function changeJob(char, jobId) {
if (!JOBS[jobId] || char.job === jobId) return { ok: false };

if (!jobBodyOk(jobId, char.look)) return { ok: false, locked: true, body: JOBS[jobId].body };
if (!jobUnlocked(char, jobId)) return { ok: false, locked: true };
const fromJob = char.job;
char.job = jobId;
if (!char.jobs[jobId]) char.jobs[jobId] = { lv: 1, b: 0 };

const removed = [];
for (const slot of SLOTS) {
const id = char.equip[slot];
if (id && !canEquip(jobId, id)) {
char.equip[slot] = null;
addItem(char, id, 1);
removed.push(id);
}
}
const st = computeStats(char);
char.hp = Math.min(char.hp, st.maxHp);
char.mp = Math.min(char.mp, st.maxMp);
if (char.hp <= 0) char.hp = 1;


const cats = st.weaponCat && st.weaponCat !== 'none' ? [st.weaponCat] : ['none', ...(JOBS[jobId].weapons || [])];
favSwitchJob(char, fromJob, jobId, () => favRecommend(jobId, learnedAbilities(char), {
usable: (id) => cats.some((w) => battleAbilityOk(char, id, w)),
score: (id) => skillStdPower(id) * favStatMod(jobId, id) * jobPower(char, id),
}));
return { ok: true, removed };
}


export function itemCount(char, id) {
return char.items.find((e) => e.id === id)?.n || 0;
}


export function ownsItem(char, id) {
if (itemCount(char, id) > 0) return true;
if (Object.values(char.equip || {}).includes(id)) return true;

if ((Array.isArray(char.bank?.items) ? char.bank.items : []).some((e) => e?.id === id && e.n > 0)) return true;
return (char.companions || []).some((e) => Object.values(e?.char?.equip || {}).includes(id));
}

export function addItem(char, id, n = 1) {
const it = ITEMS[id];
if (!it) return false;
if (it.type === 'key') {
if (!char.keyItems.includes(id)) {
char.keyItems.push(id);
autoQuick(char, id);
}
return true;
}
const e = char.items.find((x) => x.id === id);
if (e) e.n = Math.min(99, e.n + n);
else char.items.push({ id, n: Math.min(99, n) });
return true;
}

export function removeItem(char, id, n = 1) {
const e = char.items.find((x) => x.id === id);
if (!e || e.n < n) return false;
e.n -= n;
if (e.n <= 0) char.items = char.items.filter((x) => x !== e);
return true;
}

export function hasKeyItem(char, id) {
return char.keyItems.includes(id);
}

export function fullHeal(char) {
const st = computeStats(char);
char.hp = st.maxHp;
char.mp = st.maxMp;
char.status = {};
}
