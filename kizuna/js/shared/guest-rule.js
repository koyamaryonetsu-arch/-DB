





















import { computeStats, baseStats } from './stats.js?v=d0c8a3112ff6';
import { makeNpcSupportChar } from './world/party.js?v=d0c8a3112ff6';

export const GUEST_RATIO = 0.94;
export const GUEST_BAND = [0.90, 0.97];
export const GUEST_K = [0.85, 1.15];

export const GUEST_LV_SPAN = 8;











export const GUEST_MAX_LEVEL = 143;


export function fightPower(st) {
if (!st) return 0;
const heal = st.heal ?? st.healPow ?? 0;
return (st.maxHp || 0) / 3 + Math.max(st.atk || 0, st.mag || 0, heal) + (st.dfn || 0) / 2 + (st.agi || 0) / 2;
}
export const charPower = (char) => fightPower(computeStats(char));


export function levelPower(level) {
const b = baseStats(Math.max(1, level || 1));
return fightPower({ maxHp: b.hp, atk: b.str, mag: b.mag, heal: b.heal, dfn: b.def, agi: b.agi });
}

export function barePower(char) {
return charPower({ ...char, equip: { weapon: null, armor: null, shield: null, head: null, acc: null }, seeds: {} });
}

export function growPower(char) {
const bare = barePower(char);
return bare > 0 ? (charPower(char) * levelPower(char.level)) / bare : 0;
}

export function guestLevelCap(def) {
const min = def.minLevel || 1;
return Math.max(min, Math.min(GUEST_MAX_LEVEL, def.maxLevel || min + GUEST_LV_SPAN));
}


export function guestBaseChar(def, level) {
const min = def.minLevel || 1;
const c = makeNpcSupportChar({ ...def }, level);
if (level !== min) {
c.equip = { ...makeNpcSupportChar({ ...def }, min).equip };
const st = computeStats(c);
c.hp = st.maxHp;
c.mp = st.maxMp;
}
return c;
}


export const humanChars = (chars) => (chars || []).filter((c) => c && !c.species);






export function guestPlan(def, family) {
const min = def.minLevel || 1;
const fam = humanChars(family);

const famTop = Math.max(0, ...fam.map((c) => c.level || 1));
const maxLv = Math.max(min, Math.min(guestLevelCap(def), famTop));
const memo = new Map();
const at = (L) => {
if (!memo.has(L)) {
const c = guestBaseChar(def, L);
memo.set(L, { grow: growPower(c), raw: charPower(c) });
}
return memo.get(L);
};
const pw = (L) => at(L).grow;
const floor0 = at(min);
if (!fam.length) return { level: min, k: 1, power: floor0.grow, avg: 0, max: 0, ratio: 0, raw: floor0.raw, rawMax: 0, floor: true, cap: false };
const gs = fam.map(growPower);
const avg = gs.reduce((s, v) => s + v, 0) / gs.length;
const max = Math.max(...gs);
const rawMax = Math.max(...fam.map(charPower));
const avgLv = Math.round(fam.reduce((s, c) => s + (c.level || 1), 0) / fam.length);
const target = Math.min(avg * GUEST_RATIO, max);

let level = Math.max(min, Math.min(maxLv, avgLv));
let k = target / pw(level);

if (k < GUEST_K[0] || k > GUEST_K[1]) {
let best = null;
for (let L = min; L <= maxLv; L++) {
const kk = target / pw(L);
if (kk < GUEST_K[0] || kk > GUEST_K[1]) continue;
if (best == null || Math.abs(L - avgLv) < Math.abs(best - avgLv)) best = L;
}
if (best != null) level = best;
else level = target > pw(maxLv) * GUEST_K[1] ? maxLv : min;
k = target / pw(level);
}
let cap = k > GUEST_K[1];
k = Math.max(GUEST_K[0], Math.min(GUEST_K[1], k));

const room = (L) => Math.min(max / at(L).grow, rawMax / at(L).raw);
if (k > room(level)) {
cap = true;

while (level > min && room(level) < GUEST_K[0]) level--;
k = Math.max(GUEST_K[0], Math.min(GUEST_K[1], k, room(level)));
}

let floor = false;
if (pw(level) * k < floor0.grow - 1e-9 || at(level).raw * k < floor0.raw - 1e-9) {
k = Math.max(floor0.grow / pw(level), floor0.raw / at(level).raw);
floor = true;
}
k = Math.round(k * 1000) / 1000;
const power = pw(level) * k;
return { level, k, power, avg, max, ratio: power / avg, raw: at(level).raw * k, rawMax, floor, cap };
}


export function guestForBattle(def, family, base = null) {
const plan = guestPlan(def, family);
const c = guestBaseChar(def, plan.level);
if (base) {
const bs = computeStats(base);
const st = computeStats(c);
const hr = bs.maxHp > 0 ? Math.max(0, Math.min(1, (base.hp ?? bs.maxHp) / bs.maxHp)) : 1;
const mr = bs.maxMp > 0 ? Math.max(0, Math.min(1, (base.mp ?? bs.maxMp) / bs.maxMp)) : 1;
c.hp = (base.hp ?? 1) > 0 ? Math.max(1, Math.round(st.maxHp * hr)) : 0;
c.mp = Math.round(st.maxMp * mr);
if (base.status?.poison) c.status = { poison: true };
if (base.tactics) c.tactics = base.tactics;
}
return { char: c, plan };
}


const SCALE_KEYS = ['maxHp', 'atk', 'dfn', 'mag', 'healPow', 'agi'];
export function scaleGuestActor(a, k) {
if (!a || !(k > 0) || k === 1) return a;
const hr = a.maxHp > 0 ? a.hp / a.maxHp : 0;
for (const key of SCALE_KEYS) if (typeof a[key] === 'number') a[key] = Math.max(key === 'maxHp' || key === 'agi' ? 1 : 0, Math.round(a[key] * k));
a.hp = a.alive ? Math.max(1, Math.min(a.maxHp, Math.round(a.maxHp * hr))) : 0;
a.guestK = k;
return a;
}


export function guestAfterBattle(base, a) {
const st = computeStats(base);
base.hp = a.alive && a.hp > 0 ? Math.max(1, Math.min(st.maxHp, Math.round(st.maxHp * (a.hp / Math.max(1, a.maxHp))))) : 0;
base.mp = Math.max(0, Math.min(st.maxMp, Math.round(st.maxMp * (a.mp / Math.max(1, a.maxMp)))));
}
