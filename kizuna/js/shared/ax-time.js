













import { AX_TIME_G1, AX_SKILLS_G1, AX_FAMILIES_G1 } from './data/ax-time-g1.js?v=9507974a6014';
import { AX_TIME_G2, AX_SKILLS_G2, AX_FAMILIES_G2 } from './data/ax-time-g2.js?v=9507974a6014';
import { AX_TIME_G3, AX_SKILLS_G3, AX_FAMILIES_G3 } from './data/ax-time-g3.js?v=9507974a6014';
import { AX_TIME_G4, AX_SKILLS_G4, AX_FAMILIES_G4 } from './data/ax-time-g4.js?v=9507974a6014';
import { AX_TIME_G5, AX_SKILLS_G5, AX_FAMILIES_G5 } from './data/ax-time-g5.js?v=9507974a6014';
import { AX_TIME_G6, AX_SKILLS_G6, AX_FAMILIES_G6 } from './data/ax-time-g6.js?v=9507974a6014';
import { AX_TIME_O1, AX_SKILLS_O1, AX_FAMILIES_O1 } from './data/ax-time-o1.js?v=9507974a6014';
import { AX_TIME_O2, AX_SKILLS_O2, AX_FAMILIES_O2 } from './data/ax-time-o2.js?v=9507974a6014';
import { AX_TIME_O3, AX_SKILLS_O3, AX_FAMILIES_O3 } from './data/ax-time-o3.js?v=9507974a6014';
import { AX_TIME_O4, AX_SKILLS_O4, AX_FAMILIES_O4 } from './data/ax-time-o4.js?v=9507974a6014';
import { AX_TIME_O5, AX_SKILLS_O5, AX_FAMILIES_O5 } from './data/ax-time-o5.js?v=9507974a6014';
import { AX_TIME_O6, AX_SKILLS_O6, AX_FAMILIES_O6 } from './data/ax-time-o6.js?v=9507974a6014';

import { AX_TIME_O10, AX_SKILLS_O10, AX_FAMILIES_O10 } from './data/ax-time-o10.js?v=9507974a6014';

import { AX_TIME_O9, AX_SKILLS_O9, AX_FAMILIES_O9 } from './data/ax-time-o9.js?v=9507974a6014';

import { AX_TIME_O7, AX_SKILLS_O7, AX_FAMILIES_O7 } from './data/ax-time-o7.js?v=9507974a6014';

import { AX_TIME_O8, AX_SKILLS_O8, AX_FAMILIES_O8 } from './data/ax-time-o8.js?v=9507974a6014';


export const AX_TIERS = ['basic', 'advanced', 'super', 'legend'];


export const AX_TIER_CHARGE_MS = { basic: 200, advanced: 300, super: 300, legend: 300 };

export const AX_KI_CHARGE_MS = { basic: 300, advanced: 450, super: 650, legend: 900 };

export const AX_CHARGE_KINDS = ['ki', 'chakra', 'gomu', 'breath', 'sword', 'dragon', 'holy', 'magic', 'alchemy', 'idol', 'tech', 'ice', 'star', 'generic'];



const budget = (len, charge, chargeKi, parts) => ({
len, charge, chargeKi, parts,
total: [len[0] + charge[0], len[1] + charge[1]], totalKi: [len[0] + chargeKi[0], len[1] + chargeKi[1]],
});
export const AX_BUDGET = {
basic: budget([450, 800], [0, 200], [0, 300], [52, 140]),
advanced: budget([700, 1000], [100, 300], [300, 450], [90, 200]),
super: budget([900, 1400], [150, 300], [500, 650], [140, 280]),
legend: budget([1200, 1800], [150, 300], [800, 900], [200, 360]),
};
export const AX_DUAL_TOTAL = [1500, 2200];


const budgetOrig = (total, charge, parts) => ({
len: [total[0] - charge[1], total[1] - charge[0]], charge, chargeKi: [0, 0], parts, total, totalKi: total,
});
export const AX_BUDGET_ORIG = {
basic: budgetOrig([600, 900], [0, 200], [40, 120]),
advanced: budgetOrig([900, 1300], [0, 300], [60, 170]),
super: budgetOrig([1200, 1800], [0, 300], [90, 230]),
legend: budgetOrig([1600, 2400], [0, 300], [120, 300]),
};


export const AX_DUAL_TOTAL_ORIG = { 2: 1600, 3: 1900, 4: 2100 };
export const AX_DUAL_PARTS_ORIG = { 2: [90, 230], 3: [90, 230], 4: [90, 300] };

export const axIsOrigGroup = (group) => typeof group === 'string' && /^o\d+$/.test(group);

export const axBudgetTable = (group) => (axIsOrigGroup(group) ? AX_BUDGET_ORIG : AX_BUDGET);

export function axBudget(tier, kind, group = null) {
const orig = axIsOrigGroup(group);
const table = axBudgetTable(group);
const B = table[tier] || table.advanced;
const ki = kind === 'ki' && !orig;
return { len: B.len, charge: ki ? B.chargeKi : B.charge, total: ki ? B.totalKi : B.total, parts: B.parts };
}

export const AX_BUDGET_TOL = 150;

export const AX_SLOW = 0.85;

export const AX_SPREAD_MAX = 300;

export const AX_LOCK_BASE = 1000;

export const AX_DUAL_CUT_MS = { 2: 1000, 3: 1300, 4: 1600 };
export const AX_HIRA_PRE_MS = 700;
export const AX_GROUP_IDS = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7', 'o8', 'o9', 'o10'];

export const AX_ANIM_RE = /^(ax|ox)_[a-z0-9_]+$/;
export const axIsAxName = (anim) => typeof anim === 'string' && /^(ax|ox)_/.test(anim);


export const AX_TIME = {};
export const AX_SKILLS = {};
export const AX_FAMILIES = {};
export const AX_GROUPS = {};
const OWNER = {};

const TIME_KEYS = new Set(['tier', 'charge', 'hit', 'len', 'stagger', 'party', 'vars']);
const SKILL_KEYS = new Set(['anim', 'tier', 'charge', 'vars', 'element']);
const isMs = (v) => typeof v === 'function' || (Number.isFinite(v) && v >= 0);

function checkCharge(where, ch) {
if (ch === undefined || ch === false || ch === null) return;
if (typeof ch !== 'object') throw new Error(`${where}: charge は { kind, ms } か false`);
if (ch.kind !== undefined && !AX_CHARGE_KINDS.includes(ch.kind)) throw new Error(`${where}: charge.kind '${ch.kind}' は ない（${AX_CHARGE_KINDS.join('・')}）`);
if (ch.ms !== undefined && !(Number.isFinite(ch.ms) && ch.ms >= 0)) throw new Error(`${where}: charge.ms が 数で ない`);
}


export function axAddTimes(group, time = {}, skills = {}, families = {}) {
const g = AX_GROUPS[group] || (AX_GROUPS[group] = { time: {}, skills: {}, families: {} });
for (const [anim, e] of Object.entries(time)) {
const where = `ax-time ${group} ${anim}`;
if (!AX_ANIM_RE.test(anim)) throw new Error(`${where}: なまえは ax_〜 か ox_〜（小文字・数字・_）`);
if (axIsOrigGroup(group) && !anim.startsWith('ox_')) throw new Error(`${where}: もとからの 技の グループの なまえは ox_〜`);
if (AX_TIME[anim]) throw new Error(`${where}: もう ${OWNER[anim]} に ある`);
for (const k of Object.keys(e)) if (!TIME_KEYS.has(k)) throw new Error(`${where}: しらない キー ${k}（${[...TIME_KEYS].join('・')}）`);
if (!AX_TIERS.includes(e.tier)) throw new Error(`${where}: tier '${e.tier}' は ない（${AX_TIERS.join('・')}）`);
checkCharge(where, e.charge);
if (!isMs(e.hit) || !isMs(e.len)) throw new Error(`${where}: hit・len（ms）が いる`);
if (e.stagger !== undefined && !isMs(e.stagger)) throw new Error(`${where}: stagger が 数で ない`);
AX_TIME[anim] = e;
OWNER[anim] = group;
g.time[anim] = e;
}
for (const [key, v] of Object.entries(skills)) {
const where = `ax-skills ${group} ${key}`;
if (AX_SKILLS[key]) throw new Error(`${where}: もう ${AX_SKILLS[key].group} に ある`);
const s = typeof v === 'string' ? { anim: v } : { ...(v || {}) };
for (const k of Object.keys(s)) if (!SKILL_KEYS.has(k)) throw new Error(`${where}: しらない キー ${k}（${[...SKILL_KEYS].join('・')}）`);
if (!axIsAxName(s.anim)) throw new Error(`${where}: anim（ax_〜 か ox_〜）が いる`);
if (axIsOrigGroup(group) && !s.anim.startsWith('ox_')) throw new Error(`${where}: もとからの 技の グループの anim は ox_〜`);
if (s.tier !== undefined && !AX_TIERS.includes(s.tier)) throw new Error(`${where}: tier '${s.tier}' は ない`);
checkCharge(where, s.charge);
const { anim, ...over } = s;
AX_SKILLS[key] = { key, anim, over, group };
g.skills[key] = AX_SKILLS[key];
}
for (const [name, list] of Object.entries(families || {})) {
if (AX_FAMILIES[name]) throw new Error(`ax-families ${group} ${name}: もう ある`);
AX_FAMILIES[name] = list;
g.families[name] = list;
}
return g;
}

axAddTimes('g1', AX_TIME_G1, AX_SKILLS_G1, AX_FAMILIES_G1);
axAddTimes('g2', AX_TIME_G2, AX_SKILLS_G2, AX_FAMILIES_G2);
axAddTimes('g3', AX_TIME_G3, AX_SKILLS_G3, AX_FAMILIES_G3);
axAddTimes('g4', AX_TIME_G4, AX_SKILLS_G4, AX_FAMILIES_G4);
axAddTimes('g5', AX_TIME_G5, AX_SKILLS_G5, AX_FAMILIES_G5);
axAddTimes('g6', AX_TIME_G6, AX_SKILLS_G6, AX_FAMILIES_G6);
axAddTimes('o1', AX_TIME_O1, AX_SKILLS_O1, AX_FAMILIES_O1);
axAddTimes('o2', AX_TIME_O2, AX_SKILLS_O2, AX_FAMILIES_O2);
axAddTimes('o3', AX_TIME_O3, AX_SKILLS_O3, AX_FAMILIES_O3);
axAddTimes('o4', AX_TIME_O4, AX_SKILLS_O4, AX_FAMILIES_O4);
axAddTimes('o5', AX_TIME_O5, AX_SKILLS_O5, AX_FAMILIES_O5);
axAddTimes('o6', AX_TIME_O6, AX_SKILLS_O6, AX_FAMILIES_O6);
axAddTimes('o10', AX_TIME_O10, AX_SKILLS_O10, AX_FAMILIES_O10);
axAddTimes('o9', AX_TIME_O9, AX_SKILLS_O9, AX_FAMILIES_O9);
axAddTimes('o7', AX_TIME_O7, AX_SKILLS_O7, AX_FAMILIES_O7);
axAddTimes('o8', AX_TIME_O8, AX_SKILLS_O8, AX_FAMILIES_O8);

export const axTimeOf = (anim) => (typeof anim === 'string' && AX_TIME[anim]) || null;
export const axGroupOf = (anim) => OWNER[anim] || null;

export function axSkill(id, o = {}) {
if (typeof id !== 'string' || !id) return null;
return (o.masc && AX_SKILLS[`${id}@masc`]) || AX_SKILLS[id] || null;
}
export const axTierOf = (t) => (AX_TIERS.includes(t) ? t : 'advanced');
export const axKindOf = (k) => (AX_CHARGE_KINDS.includes(k) ? k : 'generic');

export const axChargeCap = (kind, tier) => (kind === 'ki' ? AX_KI_CHARGE_MS : AX_TIER_CHARGE_MS)[axTierOf(tier)];

export function axChargeMs(charge, tier) {
if (!charge) return 0;
const cap = axChargeCap(axKindOf(charge.kind), tier);
return Math.max(0, Math.min(cap, Math.round(charge.ms ?? cap)));
}

export const axTs = (speed) => (Number.isFinite(speed) && speed > 0 && speed < AX_SLOW ? AX_SLOW / speed : 1);


export function axResolveCharge(base, over = {}, o = {}) {
let ch = base === false || base === null ? null : { kind: 'generic', ...(base || {}) };
if (over.charge === false) ch = null;
else if (over.charge) ch = { kind: 'generic', ...(ch || {}), ...over.charge };
if (o.chargeKind && AX_CHARGE_KINDS.includes(o.chargeKind)) ch = { ...(ch || {}), kind: o.chargeKind, color: undefined, color2: undefined };
return ch;
}

const num = (v, info, d) => (typeof v === 'function' ? v(info) : v ?? d);



export function axTimes(entry, over = {}, o = {}) {
if (!entry) return null;
const tier = axTierOf(o.tier || over.tier || entry.tier);
const chargeDef = axResolveCharge(entry.charge, over, o);
const n = Math.max(1, Math.round(o.n || 1));
const vars = { ...(entry.vars || {}), ...(over.vars || {}) };
const info = { tier, n, all: n > 1, crit: !!o.crit, vars };
let charge = o.dual ? 0 : axChargeMs(chargeDef, tier);
if (o.repeat && charge) charge = Math.round(charge * 0.5);
const release = Math.max(0, Math.round(num(entry.hit, info, 300)));
const len = Math.max(release + 120, Math.round(num(entry.len, info, release + 500)));
const stagger = Math.max(0, Math.round(num(entry.stagger, info, 60)));
const spread = n > 1 ? Math.min(AX_SPREAD_MAX, stagger * (n - 1)) : 0;
const total = charge + len;
return {
tier, kind: chargeDef ? axKindOf(chargeDef.kind) : null, chargeDef, charge, release, hit: charge + release, len, total, stagger, spread, end: total + spread,

repeat: !!o.repeat, dual: !!o.dual, cutin: false, vars,
};
}



export function axPlan(anim, o = {}) {
const e = axTimeOf(anim);
if (!e) return null;
const s = axSkill(o.key || o.ability, { masc: o.masc });
const over = s && s.anim === anim ? s.over : {};
const T = axTimes(e, over, o);
const ts = axTs(o.speed);
const realMs = Math.ceil((o.pre || 0) + T.end / ts);
return { ...T, anim, key: s && s.anim === anim ? s.key : null, ts, realMs, lockMs: Math.max(0, realMs - AX_LOCK_BASE) };
}



export function axMarkEvent(ev, c, { masc = false, used = null, speed = 1 } = {}) {
const fx = ev && ev.fx;
if (!fx || !c || fx.type === 'attack' || fx.type === 'item') return null;
const id = ev.dual?.id || ev.ability;
const s = axSkill(id, { masc });
const anim = s ? s.anim : axTimeOf(fx.anim) ? fx.anim : null;
if (!anim) return null;
const key = s ? s.key : id || anim;
const tag = `${c.id}|${key}`;
const repeat = !!(used && used.has(tag)) && !ev.hirameki;
if (used) used.add(tag);
const n = Math.max(1, (fx.targets || []).length);
const crit = (ev.results || []).some((r) => r.crit);
const pre = ev.dual ? AX_DUAL_CUT_MS[ev.dual.n] || AX_DUAL_CUT_MS[2] : ev.hirameki ? AX_HIRA_PRE_MS : 0;
const P = axPlan(anim, { key, n, crit, repeat, dual: !!ev.dual, speed, pre });
fx.ax = anim;
if (s && s.key !== ev.ability) fx.axKey = s.key;
if (repeat) fx.axRepeat = 1;
ev.extraLock = Math.max(ev.extraLock || 0, P.lockMs);
return P;
}
