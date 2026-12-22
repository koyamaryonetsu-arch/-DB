
















import { JOBS, JOB_TOP_LEVEL, JOB_MAX_LEVEL, TIER_NAMES, jobAncestry } from './data/jobs.js?v=d0c8a3112ff6';
import { jobTopCap, trialsCleared } from './data/job-trials.js?v=d0c8a3112ff6';
import { ABILITIES } from './data/abilities.js?v=d0c8a3112ff6';


export const STAT_STEP = 0.01;
export const GROW_STATS = ['hp', 'mp', 'str', 'def', 'agi', 'mag', 'heal'];

export const STAT_CAP = 0.3;
export const STAT_LABEL = { hp: '最大HP', mp: '最大MP', str: '力', def: '身の守り', agi: '素早さ', mag: '攻撃魔力', heal: '回復魔力' };



export const HIDDEN = {
crit: { name: '会心の出やすさ', step: 0.005, cap: 0.15 },
spellCrit: { name: '呪文の会心（魔力の暴走）', step: 0.005, cap: 0.15 },
inflict: { name: '状態異常をかける率', step: 0.01, cap: 0.3 },
ward: { name: '状態異常にかからない率', step: 0.01, cap: 0.4 },
spellHeal: { name: '呪文の回復量', step: 0.01, cap: 0.3 },
skillHeal: { name: '特技の回復量', step: 0.01, cap: 0.3 },
spellMp: { name: '呪文の消費MPへり', step: 0.01, cap: 0.25 },
skillMp: { name: '特技の消費MPへり', step: 0.01, cap: 0.25 },
evade: { name: '攻撃をかわす率', step: 0.005, cap: 0.1 },
guard: { name: '受けるダメージへり', step: 0.005, cap: 0.1 },
speed: { name: '行動ゲージのはやさ', step: 0.005, cap: 0.1 },
mpRegen: { name: '行動ごとのMP回復（最大MPの）', step: 0.002, cap: 0.03 },
revive: { name: '生き返らせた時のHP', step: 0.02, cap: 0.5 },
weak: { name: '弱点をついた時のダメージ', step: 0.01, cap: 0.2 },
};
export const HIDDEN_KEYS = Object.keys(HIDDEN);

export const SPELL_CRIT_MULT = 1.5;




export const TIER_RATE = [0.3, 0.5, 0.7, 0.85, 1];

export const TIER_CAP = [0.2, 0.35, 0.6, 0.8, 1];

export const TRIAL_RATE_UP = 0.1;
export const TRIAL_POWER_UP = 0.1;
export const TIER_COUNT = TIER_RATE.length;


export function tierOf(id) {
return Math.max(0, Math.min(TIER_COUNT - 1, Math.floor(JOBS[id]?.tier || 0)));
}

export function breakCount(id, info) {
return trialsCleared(id, info);
}

export function masterRate(id, tr = 0) {
return round6(Math.min(1, TIER_RATE[tierOf(id)] + TRIAL_RATE_UP * Math.max(0, tr || 0)));
}




const superWay = new Map();
function wantsSupers(cur) {
if (!superWay.has(cur)) superWay.set(cur, [...jobAncestry(cur)].some((j) => JOBS[j]?.reqSuper));
return superWay.get(cur);
}
export function rateIn(id, cur, tr = 0) {
if (id === cur || (JOBS[cur] && jobAncestry(cur).has(id))) return 1;
if (JOBS[cur] && tierOf(id) === 2 && wantsSupers(cur)) return 1;
return masterRate(id, tr);
}

const nextCache = new Map();
export function hasNextJob(id) {
if (!nextCache.has(id)) nextCache.set(id, Object.keys(JOBS).some((j) => j !== id && jobAncestry(j).has(id)));
return nextCache.get(id);
}

export function tierCapOf(k, tier) {
return round6(capOf(k) * TIER_CAP[Math.max(0, Math.min(TIER_COUNT - 1, tier))]);
}

export function trialPower(tr = 0) {
return 1 + TRIAL_POWER_UP * Math.max(0, tr || 0);
}
const pct = (v) => Math.round(v * 1000) / 10;

export function breakText(id, tr) {
if (!(tr > 0)) return '';
return `突破${tr}：技の強さ+${pct(trialPower(tr) - 1)}%・いつも効く率${pct(masterRate(id, tr))}%`;
}

export function rateNote(id, tr = 0, name = null) {
const r = masterRate(id, tr);
const next = name && r < 1 && hasNextJob(id) ? `。${name}の先の職業の時は100%` : '';
return `${TIER_NAMES[tierOf(id)]}は${pct(r)}%${next}`;
}


export function bonusName(k) {
return STAT_LABEL[k] || HIDDEN[k]?.name || k;
}
export function stepOf(k) {
return HIDDEN[k]?.step ?? STAT_STEP;
}
export function capOf(k) {
return HIDDEN[k]?.cap ?? STAT_CAP;
}

export function fmtBonus(k, v) {
const p = Math.round(v * 1000) / 10;
return `+${p}%`;
}

export function fmtBonusList(o, sep = '・') {
return [...GROW_STATS, ...HIDDEN_KEYS].filter((k) => (o?.[k] || 0) > 1e-9).map((k) => `${bonusName(k)}${fmtBonus(k, o[k])}`).join(sep);
}



export const GROWTH_HAND = {

warrior: ['str', 'crit', 'def', 'guard'],
monk: ['agi', 'crit', 'str', 'speed'],
priest: ['heal', 'spellHeal', 'mp', 'revive'],
mage: ['mag', 'spellCrit', 'mp', 'spellMp'],
performer: ['agi', 'skillHeal', 'mp', 'evade'],
jester: ['agi', 'inflict', 'evade'],

battlemaster: ['str', 'crit', 'hp', 'skillMp'],
paladin: ['def', 'ward', 'hp', 'guard'],
magic_knight: ['str', 'weak', 'mag', 'skillMp'],
pirate: ['str', 'crit', 'hp', 'inflict'],
holyfist: ['str', 'skillHeal', 'heal', 'crit'],
ninja: ['agi', 'evade', 'str', 'speed'],
tamer: ['str', 'inflict', 'hp', 'crit'],
sage: ['mag', 'spellMp', 'heal', 'mpRegen'],
superstar: ['agi', 'skillHeal', 'heal', 'evade'],
fortune: ['mag', 'inflict', 'mp', 'weak'],
samurai: ['str', 'crit', 'agi', 'speed'],

hero: ['str', 'crit', 'hp', 'ward'],
high_priest: ['heal', 'spellHeal', 'mp', 'mpRegen'],
daikenja: ['mag', 'spellMp', 'heal', 'weak'],
god_hand: ['str', 'crit', 'agi', 'skillMp'],
archmage: ['mag', 'spellCrit', 'mp', 'weak'],
dragon_knight: ['str', 'crit', 'hp', 'guard'],
guardian: ['def', 'guard', 'hp', 'ward'],
summoner: ['mag', 'weak', 'heal', 'mpRegen'],
magic_swordsman: ['str', 'weak', 'agi', 'crit'],
monster_master: ['str', 'inflict', 'hp', 'ward'],
star_diva: ['heal', 'skillHeal', 'agi', 'evade'],
sword_master: ['str', 'crit', 'agi', 'evade'],
shogun: ['str', 'crit', 'def', 'guard'],
};


const TYPE_HIDDEN = {
str: ['crit', 'skillMp'],
def: ['guard', 'ward'],
agi: ['evade', 'speed'],
mag: ['spellCrit', 'weak'],
heal: ['spellHeal', 'mpRegen'],
hp: ['guard', 'crit'],
mp: ['spellMp', 'mpRegen'],
};
const TYPE_KEYS = ['str', 'def', 'agi', 'mag', 'heal'];


function effParts(e) {
if (!e) return [];
return [e, ...(e.parts || []).flatMap(effParts)];
}

function skillShape(j) {
const out = { n: 0, status: 0, skillHeal: 0, revive: 0, spells: 0, atkSpells: 0 };
for (const [, id] of j.learn || []) {
const a = ABILITIES[id];
if (!a) continue;
out.n++;
const spell = a.kind === 'spell' || a.spellLike;
if (spell) out.spells++;
for (const e of effParts(a.effect)) {
if (e.type === 'status' || e.status) out.status++;
if ((e.type === 'heal' || e.type === 'regen') && !spell) out.skillHeal++;
if (e.type === 'revive') out.revive++;
if (e.type === 'magic' && spell) out.atkSpells++;
}
}
return out;
}


function favStats(j) {
const per = Object.entries(j.perLv || {}).filter(([k, v]) => GROW_STATS.includes(k) && v > 0).sort((a, b) => b[1] - a[1] || GROW_STATS.indexOf(a[0]) - GROW_STATS.indexOf(b[0]));
if (per.length) {
const out = [per[0][0]];
if (per[1] && per[1][1] >= per[0][1] * 0.5) out.push(per[1][0]);
return out;
}
const m = j.mods || {};
const s = [...GROW_STATS].sort((a, b) => (m[b] || 0) - (m[a] || 0) || GROW_STATS.indexOf(a) - GROW_STATS.indexOf(b));
return (m[s[1]] || 0) >= 1.15 ? s.slice(0, 2) : s.slice(0, 1);
}


export function autoGrowth(id) {
const j = JOBS[id];
if (!j) return [];
const m = j.mods || {};
const fav = favStats(j);
const types = [...TYPE_KEYS].sort((a, b) => (m[b] || 0) - (m[a] || 0) || TYPE_KEYS.indexOf(a) - TYPE_KEYS.indexOf(b));
const top = types[0], second = types[1];
const h1 = TYPE_HIDDEN[top][0];

let h2 = (m[second] || 0) >= (m[top] || 0) - 0.1 && (m[second] || 0) >= 1.1 ? TYPE_HIDDEN[second][0] : TYPE_HIDDEN[top][1];

const sh = skillShape(j);
if (sh.revive && top === 'heal') h2 = 'revive';
else if (sh.status >= 3 || (sh.n && sh.status / sh.n >= 0.3)) h2 = 'inflict';
else if (sh.skillHeal >= 3 || (sh.skillHeal >= 2 && top !== 'agi' && top !== 'str')) h2 = 'skillHeal';
else if (top === 'mag' && sh.n && sh.spells / sh.n >= 0.6 && (m.mp || 0) >= 1.2) h2 = 'spellMp';
if (h2 === h1) h2 = TYPE_HIDDEN[top][1] === h1 ? TYPE_HIDDEN[top][0] : TYPE_HIDDEN[top][1];
const out = [fav[0], h1];
if (fav[1]) out.push(fav[1]);
out.push(h2);
return [...new Set(out)];
}

const growCache = new Map();

export function growthOf(id) {
if (growCache.has(id)) return growCache.get(id);
const g = (GROWTH_HAND[id] || autoGrowth(id)).filter((k) => GROW_STATS.includes(k) || HIDDEN[k]);
growCache.set(id, g);
return g;
}


const grantCache = new Map();

export function jobGrants(id) {
if (grantCache.has(id)) return grantCache.get(id);
const j = JOBS[id];
const out = [];
if (j) {
const learnLv = new Set((j.learn || []).map(([l]) => l));
const g = growthOf(id);

for (let lv = 2; lv <= jobTopCap(id); lv++) {
if (learnLv.has(lv) || !g.length) continue;
out.push({ lv, keys: g });
}
}
grantCache.set(id, out);
return out;
}

export function grantAt(id, lv) {
return jobGrants(id).find((g) => g.lv === lv) || null;
}

export function grantSum(id, from, to) {
const out = {};
for (const g of jobGrants(id)) {
if (g.lv <= from || g.lv > to) continue;
for (const k of g.keys) out[k] = round6((out[k] || 0) + stepOf(k));
}
return out;
}

export function masterBonus(id, lv = JOB_MAX_LEVEL) {
return grantSum(id, 1, Math.min(JOB_TOP_LEVEL, Math.max(JOB_MAX_LEVEL, Math.floor(lv))));
}


export function masterShare(id, lv = JOB_MAX_LEVEL, tr = 0) {
const r = masterRate(id, tr);
return Object.fromEntries(Object.entries(masterBonus(id, lv)).map(([k, v]) => [k, round6(v * r)]));
}



export function bonusActive(src, srcLv, cur) {
if (!JOBS[src]) return false;
return (srcLv || 1) >= JOB_MAX_LEVEL || src === cur;
}

const zero = () => ({});




const bonusCache = new Map();
export function jobBonus(char, cur = char?.job) {
const jobs = char?.jobs || {};
const tiers = () => Array.from({ length: TIER_COUNT }, () => ({ sum: {}, cap: {}, used: {}, jobs: [] }));
if (!JOBS[cur]) return { total: zero(), raw: zero(), own: zero(), tiers: tiers() };
let sig = cur;
for (const [jid, info] of Object.entries(jobs)) if ((info?.lv || 1) > 1) sig += `|${jid}:${info.lv}:${info.tr || 0}`;
const hit = bonusCache.get(sig);
if (hit) return hit;
const own = {}, tb = tiers();
for (const [jid, info] of Object.entries(jobs)) {
const lv = Math.min(JOB_TOP_LEVEL, Math.floor(info?.lv || 1));
if (lv < 2 || !bonusActive(jid, lv, cur)) continue;

const mine = jid === cur || jobAncestry(cur).has(jid);
const rate = rateIn(jid, cur, breakCount(jid, info));
const dst = mine ? own : tb[tierOf(jid)].sum;
if (!mine) tb[tierOf(jid)].jobs.push(jid);
for (const g of jobGrants(jid)) {
if (g.lv > lv) break;
for (const k of g.keys) dst[k] = (dst[k] || 0) + stepOf(k) * rate;
}
}
const raw = {};
for (const k of Object.keys(own)) raw[k] = own[k] = round6(own[k]);
tb.forEach((t, tier) => {
for (const k of Object.keys(t.sum)) {
t.sum[k] = round6(t.sum[k]);
t.cap[k] = tierCapOf(k, tier);
t.used[k] = Math.min(t.sum[k], t.cap[k]);
raw[k] = round6((raw[k] || 0) + t.used[k]);
}
});
const total = {};
for (const k of Object.keys(raw)) total[k] = Math.min(capOf(k), raw[k]);
const out = { total, raw, own, tiers: tb };
if (bonusCache.size > 4000) bonusCache.clear();
bonusCache.set(sig, out);
return out;
}
const round6 = (v) => Math.round(v * 1e6) / 1e6;


export function hiddenBonus(char, cur = char?.job) {
const t = jobBonus(char, cur).total;
const out = {};
for (const k of HIDDEN_KEYS) out[k] = t[k] || 0;
return out;
}



export function nextGrant(char, id = char?.job, topLv = JOB_TOP_LEVEL) {
const lv = Math.max(1, Math.floor(char?.jobs?.[id]?.lv || 1));
const nl = lv + 1;
if (!JOBS[id] || nl > topLv) return null;
const master = nl === JOB_MAX_LEVEL;
const g = grantAt(id, nl);
if (!g) return { lv: nl, skill: true, master };
const t = jobBonus(char, id).raw;
return { ...g, steps: Object.fromEntries(g.keys.map((k) => [k, stepOf(k)])), capped: g.keys.filter((k) => (t[k] || 0) >= capOf(k) - 1e-9), master };
}
