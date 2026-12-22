





































export const TYPE_MIN = 0.8;
export const TYPE_MAX = 1.4;
export const SCENE_MAX = 1.5;
export const RACE_MAX = 2.0;
export const RACE_BOSS_MAX = 1.5;
export const ID_MAX = 2.0;
export const RECOIL_MULT = 1.3;

export const WEAKEL_MULT = 1.3;
export const DUEL_MULT = 1.3;
export const CHARGE_MULT = 1.25;
export const LUCK_CHANCE = 1 / 3;

export const GROUND_RACES = ['material', 'plant'];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const buffAt = (c, st) => {
let v = 1;
if (c?.buffs?.[st]) v *= c.buffs[st].mult;
if (c?.debuffs?.[st]) v *= c.debuffs[st].mult;
return v;
};
const atkOf = (c) => (c.atk || 0) * buffAt(c, 'atk');
const agiOf = (c) => (c.agi || 0) * buffAt(c, 'agi');
const magOf = (c) => (c.mag || 0) * buffAt(c, 'mag');
const dfnOf = (c) => (c.dfn || 0) * buffAt(c, 'def');
const healOf = (c) => c.healPow || 0;


export function typeRaw(c, type, kind = 'phys') {
const p = kind === 'magic' ? magOf(c) : atkOf(c);
if (!(p > 0)) return null;
switch (type) {
case 'spd': return 0.6 + 0.8 * agiOf(c) / p;
case 'magspd': return 0.7 + 0.6 * agiOf(c) / p;
case 'guard': return 1 + dfnOf(c) / p;
case 'body': return 0.7 + 0.1 * (c.maxHp || 0) / p;
case 'ki': return 0.7 + 0.1 * Math.max(0, c.hp || 0) / p;
case 'magsword': return kind === 'magic' ? 0.7 + 0.6 * atkOf(c) / p : 0.6 + 0.8 * magOf(c) / p;
case 'holyfist': return 0.6 + 0.8 * healOf(c) / p;
case 'holy': return 0.3 + 0.7 * healOf(c) / p;
case 'sage': return 0.8 + 0.4 * healOf(c) / p;
case 'mp': return 0.6 + 0.8 * Math.max(0, c.mp || 0) / p;

case 'shield': return dfnOf(c) / p;
case 'magmax': return magOf(c) / 100;
default: return null;
}
}


export function typeMult(c, idn, kind = 'phys', grit = 1, s = {}) {
if (!idn || c?.side !== 'ally') return 1;
switch (idn.type) {
case 'grit': {
const lost = c.maxHp > 0 ? clamp((1 - c.hp / c.maxHp) / 0.7, 0, 1) : 0;
const m = 1 + (TYPE_MAX - 1) * lost;

return grit > 1 ? Math.max(1, Math.min(m, 1.8 / grit)) : m;
}
case 'crew': {
const n = s.allyN ?? 4;
return clamp(1 + 0.15 * (n - 4), TYPE_MIN, TYPE_MAX);
}
default: {
const raw = typeRaw(c, idn.type, kind);
if (raw == null || !(idn.ref > 0)) return 1;
return clamp(raw / idn.ref, TYPE_MIN, TYPE_MAX);
}
}
}


export function raceHit(idn, t) {
if (!idn?.races || !t) return false;
for (const r of idn.races) {
if (r === 'ground') { if (!t.flying && GROUND_RACES.includes(t.race)) return true; continue; }
if (r === 'fireFoe') { if ((t.resist?.fire ?? 1) < 1) return true; continue; }

if (r === 'sky') { if (t.flying) return true; continue; }
if (t.race === r) return true;
}
return false;
}

export function raceMult(idn, t) {
if (!raceHit(idn, t)) return 1;
return t.boss ? Math.min(RACE_BOSS_MAX, idn.raceMult || RACE_MAX) : (idn.raceMult || RACE_MAX);
}

const countBuffs = (map) => Object.values(map || {}).filter(Boolean).reduce((s, b) => s + (b.lv || 1), 0);



export function sceneMult(s, c, t, idn, opts = {}) {
if (!idn || c?.side !== 'ally' || !t) return 1;
let m = 1;
switch (idn.scene) {
case 'race': m = raceMult(idn, t); break;
case 'weak': m = Object.keys(t.status || {}).length || Object.values(t.debuffs || {}).some(Boolean) ? SCENE_MAX : 1; break;
case 'finish': m = t.maxHp > 0 && t.hp <= t.maxHp * 0.3 ? SCENE_MAX : 1; break;
case 'big': m = t.maxHp > 0 ? 1 + 0.5 * clamp((t.hp / t.maxHp - 0.5) / 0.4, 0, 1) : 1; break;
case 'swarm': m = 1 + 0.15 * Math.max(0, (s.enemies ?? 1) - 1); break;
case 'long': m = 1 + 0.15 * (opts.uses || 0); break;
case 'combo': m = 1 + 0.15 * (opts.chain || 0); break;
case 'dispel': m = 1 + 0.25 * countBuffs(t.buffs); break;
case 'buffs': m = 1 + 0.15 * countBuffs(c.buffs); break;
case 'pierce': {

if (opts.kind === 'magic') break;
const a = atkOf(c);
const h = a > 0 ? dfnOf(t) / a : 0;
m = 1 + 0.5 * clamp((h - 0.75) / 0.5, 0, 1);
break;
}
case 'chain': m = opts.chainOn ? SCENE_MAX : 1; break;
case 'protect': {
const low = s.allyLow ?? 1;
m = 1 + 0.5 * clamp((0.7 - low) / 0.5, 0, 1);
break;
}
case 'first': {
if (opts.first) { m = SCENE_MAX; break; }
const ta = agiOf(t);
m = ta > 0 ? 1 + clamp(agiOf(c) / ta - 1, 0, 0.5) : 1;
break;
}
case 'weather': m = opts.weatherUp ? SCENE_MAX : 1; break;
case 'recoil': m = RECOIL_MULT; break;

case 'weakel': m = opts.kind !== 'deduce' && opts.element && opts.element !== 'phys' && (t.resist?.[opts.element] ?? 1) > 1 ? WEAKEL_MULT : 1; break;
case 'duel': m = (s.enemies ?? 1) <= 1 ? DUEL_MULT : 1; break;
case 'omen': m = s.omen ? SCENE_MAX : 1; break;
case 'alone': m = 1 + 0.5 * clamp((4 - (s.allyN ?? 4)) / 3, 0, 1); break;
case 'unhurt': m = c.idnHurt ? 1 : SCENE_MAX; break;
case 'luck': m = opts.lucky ? SCENE_MAX : 1; break;
case 'party': m = (s.families ?? 1) >= 3 ? SCENE_MAX : (s.families ?? 1) >= 2 ? 1.25 : 1; break;
case 'charge': m = (opts.charged ?? (c.charge || 1) > 1) ? CHARGE_MULT : 1; break;
default: m = 1;
}
const cap = idn.scene === 'race' ? RACE_MAX : SCENE_MAX;
m = clamp(m, 1, cap);
if (opts.crit) m = Math.min(m, SCENE_MAX);
return m;
}


export function capScene(tm, sm) {
if (tm * sm <= ID_MAX) return sm;
return Math.max(1, ID_MAX / Math.max(tm, 1e-9));
}


export const MARK_NAMES = { superWeak: '超弱点', weak: '弱点', resist: '耐性', superResist: '超耐性', immune: '無効' };
export function markOf(m) {
if (!Number.isFinite(m)) return null;
if (m <= 0) return 'immune';
if (m >= 2) return 'superWeak';
if (m >= 1.25) return 'weak';
if (m <= 0.35) return 'superResist';
if (m <= 0.75) return 'resist';
return null;
}
const ELS = ['fire', 'ice', 'water', 'wind', 'blast', 'bolt', 'light', 'dark'];

const DMG_PARTS = new Set(['phys', 'magic', 'deduce', 'allMp', 'bakuryu', 'r84bHiryu', 'drainHp', 'genki', 'gather', 'mahouken', 'telegraph', 'destroy']);
export function damageParts(eff) {
if (!eff) return [];
if (eff.type === 'multi') return (eff.parts || []).filter((p) => DMG_PARTS.has(p.type));
return DMG_PARTS.has(eff.type) ? [eff] : [];
}

function partMult(p, mon) {
const res = mon.resist || {};
let el = p.element;
if (p.type === 'deduce') {

let best = 1;
for (const e of ELS) best = Math.max(best, res[e] ?? 1);
return best;
}
let r = 1;
if (Array.isArray(p.balls) && p.balls.length) {

r = p.balls.reduce((s, b) => s + (res[b] ?? 1) * ((res[b] ?? 1) > 1 ? p.weakBonus || 1 : 1), 0) / p.balls.length;
el = null;
} else if (el && el !== 'phys') r = res[el] ?? 1;
if (p.idn?.scene === 'pierce' && p.type === 'magic' && r < 1) r += (1 - r) / 2;
let m = r;
if (p.vsRace?.[mon.race]) m *= p.vsRace[mon.race];
if (p.vsElement) for (const [e, k] of Object.entries(p.vsElement)) if ((res[e] ?? 1) < 1) m *= k;
if (p.idn?.scene === 'race') m *= raceMult(p.idn, mon);

if (p.idn?.scene === 'weakel' && p.type !== 'deduce' && el && el !== 'phys' && (res[el] ?? 1) > 1) m *= WEAKEL_MULT;
return m;
}

export function skillMult(eff, mon) {
const parts = damageParts(eff);
if (!parts.length || !mon) return null;
return parts.reduce((s, p) => s + partMult(p, mon), 0) / parts.length;
}
export function skillMark(eff, mon) {
const m = skillMult(eff, mon);
return m == null ? null : markOf(m);
}




export const ATK_KEY = '@atk';
export function attackMult(atk, mon) {
if (!mon) return null;
const el = atk?.el;
let m = el && el !== 'phys' ? (mon.resist || {})[el] ?? 1 : 1;
const k = atk?.slay?.[mon.race];
if (k) m *= k;
return m;
}
export function attackMark(atk, mon) {
const m = attackMult(atk, mon);
return m == null ? null : markOf(m);
}


export const WK_LEN = 5;
export const WK_MAX = 4000;
export function wkToken(species, skill) {
let h = 0x811c9dc5;
const s = `${species}|${skill}`;
for (let i = 0; i < s.length; i++) {
h ^= s.charCodeAt(i);
h = Math.imul(h, 0x01000193);
}
return ((h >>> 0) % 60466176).toString(36).padStart(WK_LEN, '0');
}

export function wkSet(str) {
const out = new Set();
if (typeof str !== 'string') return out;
for (let i = 0; i + WK_LEN <= str.length; i += WK_LEN) out.add(str.slice(i, i + WK_LEN));
return out;
}

export function wkJoin(set) {
const arr = [...set].filter((x) => typeof x === 'string' && /^[0-9a-z]{5}$/.test(x));
return arr.slice(Math.max(0, arr.length - WK_MAX)).join('');
}

export function addWkHits(char, tokens) {
if (!char || !tokens) return;
const set = wkSet(char.wkHit);
const before = set.size;
for (const t of tokens) set.add(t);
if (set.size !== before) char.wkHit = wkJoin(set);
}

export function mergeWk(a, b) {
const set = wkSet(a);
for (const t of wkSet(b)) set.add(t);
return set.size ? wkJoin(set) : undefined;
}

export function wkKnown(kills, hits, species, skill, killedNow = false) {
if (!species || !skill) return false;
if (!(killedNow || (kills?.[species] || 0) > 0)) return false;
return !!hits?.has(wkToken(species, skill));
}
