



























import { JOBS } from './data/jobs.js?v=a8f9a6908581';
import { ABILITIES } from './data/abilities.js?v=a8f9a6908581';
import { mpCost, weaponOk } from './stats.js?v=a8f9a6908581';

export const R85A_LINE = ['tabi_madoshi', 'lina', 'doramata'];

export const CHANT_LEFT = 3;
export const CHANT_BOOST = 1.5;
export const HAYAKUCHI_ATB = 100;

export const GIGA_PER = 4;
export const GIGA_CAP = 4000;
export const GIGA_BOSS = 0.3;

export const ENEMY_BIG = 0.5;
export const LOCK_REASON = '先に「唱える」を使おう';

export const isBig = (a) => !!a?.effect?.r85aBig;
const st = (c) => c?.status || {};

export function chanting(c) {
if (!c?.r85aChant || c.alive === false) return false;
const s = st(c);
return !s.sleep && !s.paralyze && !s.silence && !s.prison && !s.rift;
}



export const R85A_DUAL = { mult: 1 };
export const bigDualMult = (a) => (isBig(a) ? R85A_DUAL.mult : 1);

export function r85aLocked(c, a) {
return isBig(a) && c?.side !== 'enemy' && !chanting(c);
}


export function r85aMagic(b, c, a, cmd, ev, powMult, targets) {
const eff = a.effect || {};
const special = eff.r85aBig || eff.r85aGiga || eff.r85aHits || eff.r85aGold || eff.r85aPierce;
const ch = c.r85aChant;
if (!special && !ch) return false;
const { r85aBig, r85aGiga, r85aHits, r85aGold, r85aPierce, ...rest } = eff;
let pow = powMult;
if (r85aBig && !ch) {
if (c.side !== 'enemy') {
ev.lines.push('しかし、唱えていないので、呪文が形にならなかった…');
return true;
}
pow *= ENEMY_BIG;
}
if (ch) {
delete c.r85aChant;
ev.r85aChantEnd = c.id;
ev.upd.push(c);
if (!r85aBig) {
pow *= CHANT_BOOST;
ev.lines.push('唱えておいた力がのって、呪文が強くなった！');
}
}
const ab = { ...a, effect: rest };
if (r85aGiga) giga(b, c, ab, ev, pow, targets);
else if (r85aHits) {
for (let i = 0; i < r85aHits; i++) {
const pool = b.sideOf(c, false).filter((x) => x.alive);
if (!pool.length) break;
b.magicHit(c, b.rng.pick(pool), rest, ev, pow);
}
b.afterDamage(c, ev, rest.element);
} else if (r85aPierce) {
for (const t of targets) pierceHit(b, c, t, rest, ev, pow);
b.afterDamage(c, ev, rest.element);
} else b.applyAbility(c, ab, cmd, ev, pow, targets);
if (r85aGold) takeGold(b, c, targets, r85aGold, ev);
if (r85aBig) ev.r85aBig = { by: c.id, anim: a.anim };
return true;
}


function pierceHit(b, c, t, eff, ev, pow) {
if (!t?.alive) return 0;
const el = eff.element;
const r = el ? t.resist?.[el] ?? 1 : 1;
const view = Object.assign(Object.create(Object.getPrototypeOf(t)), t, { resist: { ...(t.resist || {}), ...(el && r > 0 && r < 1 ? { [el]: 1 } : {}) }, defending: false });
const res = b.calcMagic(c, view, eff, pow);
if (res.resisted || res.dmg === 0) {
ev.lines.push(t.side === 'enemy' ? `しかし${t.name}には効かなかった！` : `${t.name}はダメージを受けない！`);
(ev.results = ev.results || []).push({ id: t.id, miss: true, element: el });
return 0;
}
if (r > 0 && r < 1) ev.lines.push(`闇のやいばが、${t.name}の守りを切りさいた！`);
b.damage(c, t, res.dmg, ev, { element: el });
return res.dmg;
}


function giga(b, c, a, ev, pow, targets) {
const paid = c.side === 'ally' && c.penChar && ev.ability ? mpCost(c.penChar, ev.ability) : a.mp || 0;
const used = Math.max(0, (c.mp || 0) + paid);
c.mp = 0;
ev.upd.push(c);
ev.lines.push(`${c.name}は、残りのMPを全部解き放った！（MP${used}）`);
const base = used * GIGA_PER;
for (const t of targets) {
if (!t.alive) continue;
const res = b.calcMagic(c, t, { ...a.effect, base: [base, base] }, pow);
const d = Math.min(gigaCap(t, pow), res.dmg);
if (d <= 0) {
ev.lines.push(`しかし${t.name}には効かなかった！`);
(ev.results = ev.results || []).push({ id: t.id, miss: true });
continue;
}
b.damage(c, t, d, ev, {});
}
b.afterDamage(c, ev, null);
ev.r85aGiga = { by: c.id, used };
}


export function gigaCap(t, pow = 1) {
const cap = Math.round(GIGA_CAP * Math.min(1, pow));
return t?.boss ? Math.min(cap, Math.max(1, Math.round((t.maxHp || 0) * GIGA_BOSS))) : cap;
}


function takeGold(b, c, targets, mult, ev) {
if (c.side !== 'ally' || !b.hooks?.gainGold) return 0;
let g = 0;
for (const t of targets) if (t.side === 'enemy' && t.species && !t.clone && !t.fled) g += b.hooks.gainGold(c, t.species, mult) || 0;
if (g > 0) ev.lines.push(`敵の持っていたお金を、${g}ゴールドいただいた！`);
return g;
}


export const R85A_TYPES = ['r85aChant'];
export function r85aEffect(b, c, a, eff, ev) {
if (eff.type !== 'r85aChant') return false;
const again = !!c.r85aChant;
c.r85aChant = { left: CHANT_LEFT };
ev.r85aChant = c.id;
ev.upd.push(c);
if (again) ev.lines.push(`${c.name}は、もう一度唱えなおした。`);
ev.lines.push('（唱えている：一番強い呪文がうてる。普通の呪文なら強くなる）');

const hk = JOBS[c.job]?.passive?.hayakuchi;
if (hk && b.rng.chance(hk)) {
ev.atbAfter = HAYAKUCHI_ATB;
ev.r85aHaya = c.id;
ev.lines.push('早口で、あっという間に唱え終わった！すぐに動ける！');
}
return true;
}


export function r85aTurnStart(b, c, ev) {
const ch = c.r85aChant;
if (!ch) return;
const s = st(c);
if (!c.alive || c.hp <= 0 || s.sleep || s.paralyze || s.confuse || s.silence || s.prison || s.rift) {
delete c.r85aChant;
ev.r85aChantEnd = c.id;
ev.upd.push(c);
if (c.alive) ev.lines.push(`${c.name}の唱えていた呪文が、消えてしまった…`);
return;
}
ch.left--;
ev.upd.push(c);
}

export function r85aAfter(b, c, ev) {
const ch = c.r85aChant;
if (!ch || ch.left > 0) return;
delete c.r85aChant;
ev.r85aChantEnd = c.id;
ev.upd.push(c);
if (c.alive) ev.lines.push(`${c.name}の唱えた力が、消えてしまった…`);
}


export function r85aDamage(b, c, t, dmg, info, ev) {
if (t?.r85aChant && dmg > 0 && dmg >= t.hp) {
delete t.r85aChant;
ev.r85aChantEnd = t.id;
ev.upd.push(t);
}
return dmg;
}


export function r85aPub(c) {
if (c.side !== 'ally') return {};
return { r85aChant: c.r85aChant ? Math.max(1, c.r85aChant.left) : 0 };
}






export const R85A_AI = { chant: 0.85, meal: 0.6, gigaMp: 0.8, threat: 0.13, lowMp: 0.3, lowHp: 0.3, mealCap: 30 };
const partsOf = (e) => (e?.type === 'multi' ? e.parts || [] : [e || {}]);
const isMeal = (a) => {
const ps = partsOf(a?.effect);
return ps.some((p) => p.type === 'heal') && ps.some((p) => p.type === 'mpHeal');
};

function bigOk(b, c, id) {
const a = ABILITIES[id];
if (!isBig(a) || c.autoOff?.includes(id) || a.noAuto) return false;
if (c.status?.silence || b?.noSpells) return false;
if (!weaponOk(a, c.weaponCat)) return false;
return mpCost(c.penChar, id) <= c.mp;
}

function gigaEst(b, c, t, id) {
const used = c.mp;
const res = b.calcMagic(c, t, { ...ABILITIES[id].effect, base: [used * GIGA_PER, used * GIGA_PER] }, 1, true);
return Math.min(gigaCap(t), res.dmg);
}

export function r85aPlan(b, c, foes, mine, allies, fw) {
if (!foes.length || c.side !== 'ally') return null;
const chantA = mine.find(({ a }) => a.effect?.type === 'r85aChant');
const bigIds = (c.abilities || []).filter((id) => isBig(ABILITIES[id]));

const meal = (c.abilities || []).filter((id) => isMeal(ABILITIES[id]) && !c.autoOff?.includes(id) && weaponOk(ABILITIES[id], c.weaponCat) && mpCost(c.penChar, id) <= c.mp).map((id) => ({ id, a: ABILITIES[id] }));
if (!chantA && !bigIds.length && !meal.length) return null;
const boss = foes.find((f) => f.boss);

const hard = !!(b.boss || boss || (fw?.hard && (fw.threat ?? 0) >= R85A_AI.threat));

if (chanting(c)) {
const ok = bigIds.filter((id) => bigOk(b, c, id));
if (!ok.length) return null;
const giga = ok.find((id) => ABILITIES[id].effect.r85aGiga);
const single = ok.find((id) => ABILITIES[id].target === 'enemy');
const wide = ok.find((id) => ABILITIES[id].target !== 'enemy' && !ABILITIES[id].effect.r85aGiga);
const t = boss || foes.slice().sort((x, y) => y.hp - x.hp)[0];

if (giga) {
const est = gigaEst(b, c, t, giga);
if ((boss && est >= boss.hp) || (foes.length >= 2 && c.maxMp > 0 && c.mp >= c.maxMp * R85A_AI.gigaMp)) return { type: 'ability', id: giga };
}
if (single && (foes.length === 1 || (boss && !wide))) return { type: 'ability', id: single, target: t.id };
if (wide) return { type: 'ability', id: wide, target: t.id };
if (single) return { type: 'ability', id: single, target: t.id };
return { type: 'ability', id: ok[0] };
}

const need = chantA && bigIds.length ? mpCost(c.penChar, chantA.id) + Math.min(...bigIds.map((id) => mpCost(c.penChar, id))) : Infinity;

const lowMp = c.maxMp > 0 && c.mp < need && c.mp / c.maxMp < R85A_AI.lowMp;
const lowHp = c.maxHp > 0 && c.hp / c.maxHp < R85A_AI.lowHp;
const self = meal.find(({ a }) => a.target === 'self');
const all = meal.find(({ a }) => a.target === 'allies');

if ((lowMp || (lowHp && self)) && meal.length && (c.r85aMeals || 0) < R85A_AI.mealCap && b.rng.chance(R85A_AI.meal)) {
const thirsty = allies.filter((x) => x.maxMp > 0 && x.mp / x.maxMp < R85A_AI.lowMp).length >= 2;
const pick = lowMp && all && (thirsty || !self) ? all : self || all;
if (pick) {
c.r85aMeals = (c.r85aMeals || 0) + 1;
return { type: 'ability', id: pick.id };
}
}

const tele = foes.some((f) => f.telegraph);
if (chantA && hard && !tele && bigIds.some((id) => mpCost(c.penChar, id) + mpCost(c.penChar, chantA.id) <= c.mp) && b.rng.chance(R85A_AI.chant)) return { type: 'ability', id: chantA.id };
return null;
}
