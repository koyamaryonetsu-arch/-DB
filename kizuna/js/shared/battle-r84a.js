































import { JOBS } from './data/jobs.js?v=d0c8a3112ff6';
import { ABILITIES } from './data/abilities.js?v=d0c8a3112ff6';
import { mpCost } from './stats.js?v=d0c8a3112ff6';

export const R84A_LINE = ['furyo', 'reikai_tantei', 'yusuke', 'makai_prince'];

export const REI_BY_TIER = [0, 2, 4, 6];
export const OTHER_REI = 2;

const partsOf = (e) => (e?.type === 'multi' ? e.parts || [] : [e || {}]);

export const reiOf = (a) => partsOf(a?.effect).find((p) => p.rei)?.rei || null;
const REI_IDS = () => Object.keys(ABILITIES).filter((id) => reiOf(ABILITIES[id]));
let reiIds = null;
const knowsRei = (c) => {
reiIds = reiIds || new Set(REI_IDS());
return (c?.abilities || []).some((id) => reiIds.has(id));
};


export const reiLine = (c) => !!(JOBS[c?.job]?.reiMax || R84A_LINE.includes(c?.job));

export function reiMax(c) {
if (!c || c.mon) return 0;
const other = knowsRei(c) ? OTHER_REI : 0;

if (JOBS[c.job]?.reiMax) return Math.max(JOBS[c.job].reiMax, other);
if (R84A_LINE.includes(c.job)) return Math.max(REI_BY_TIER[JOBS[c.job]?.tier ?? 0] || 0, other);
return other;
}

export function reiLeft(c) {
const max = reiMax(c);
if (!max) return 0;
const n = c.r84aRei;
return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : max;
}

export function reiNeed(a) {
const r = reiOf(a);
if (!r) return 0;
return r.all ? Math.max(1, r.min || 1) : Math.max(1, r.use || 1);
}

export function reiOk(c, a) {
const need = reiNeed(a);
return !need || reiLeft(c) >= need;
}

export function reiReason(c, a) {
if (reiOk(c, a)) return null;
const left = reiLeft(c);
if (!reiMax(c)) return '霊丸をうてない';
return left <= 0 ? '霊丸がもうない' : `霊丸が${reiNeed(a)}発いる（残り${left}発）`;
}


export function r84aPhys(b, c, a, cmd, ev, powMult, targets) {
const { rei, ...rest } = a.effect;
const have = reiLeft(c);
const need = reiNeed(a);
if (have < need) {

ev.lines.push('しかし、霊丸がもうない！');
if (c.side === 'ally' && ev.ability) c.mp = Math.min(c.maxMp, c.mp + mpCost(c.penChar, ev.ability));
ev.upd.push(c);
return;
}
const shots = rei.all ? Math.min(have, rei.upTo || have) : need;
c.r84aRei = have - shots;
if (rei.all) {
if (rei.hitsPer) rest.hits = shots * rei.hitsPer;
if (rei.per) rest.mult = (rei.base || 0) + rei.per * shots;
}

if (rei.low) rest.mult = (rest.mult ?? 1) * reiLowMult(c, rei, have);
b.applyAbility(c, { ...a, effect: rest }, cmd, ev, powMult, targets);
if (ev.fx) ev.fx.rei = shots;
ev.lines.push(`（霊丸を${shots}発うった。残り${c.r84aRei}発）`);
ev.upd.push(c);
}


export function reiLowMult(c, rei, have = reiLeft(c)) {
const max = reiMax(c);
if (!rei?.low || max <= 1) return 1;
return 1 + rei.low * Math.max(0, Math.min(1, (max - have) / (max - 1)));
}


const deadMates = (b, c) => (b?.combatants || []).filter((x) => x.side === c.side && x !== c && !x.alive && !x.fled).length;

const own = (c, k) => (c && Object.prototype.hasOwnProperty.call(c, k) ? c[k] : undefined);
export function nakamaMult(b, c) {
const N = own(c, 'r84aNakama');
if (!N || !(N.left > 0)) return 1;
return Math.min(N.cap || 1.7, (N.base || 1.1) + (N.per || 0.2) * deadMates(b, c));
}
export function r84aPhysMult(b, c, t, eff, estimate = false) {
let m = nakamaMult(b, c);
const R = own(c, 'r84aRise');
if (R?.left > 0) m *= R.pow || 1;
const r = eff?.rei;
if (estimate && r?.low) m *= reiLowMult(c, r);
if (estimate && r?.all) {
const n = Math.min(reiLeft(c), r.upTo || Infinity);
if (n < (r.min || 1)) return 0;
if (r.hitsPer) m *= n * r.hitsPer;
if (r.per) m *= ((r.base || 0) + r.per * n) / (eff.mult || 1);
}
return m;
}



export function reiDualMult(c, a) {
const r = reiOf(a);
if (!r) return 1;
const n = r.all ? Math.min(reiLeft(c), r.upTo || Infinity) : r.use || 1;
return 1 / Math.sqrt(Math.max(1, n));
}


export const R84A_TYPES = ['r84aCharge', 'r84aNakama'];
export function r84aEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'r84aCharge': {
const max = reiMax(c);
if (!max) {
ev.lines.push('しかし、霊丸はうてない…');
return true;
}
const before = reiLeft(c);
c.r84aRei = Math.min(max, before + (eff.add || 1));
const got = c.r84aRei - before;
ev.lines.push(got > 0 ? `霊丸が${got}発もどった！（残り${c.r84aRei}発）` : `霊丸は、もういっぱいだ！（${max}発）`);
ev.upd.push(c);
return true;
}
case 'r84aNakama': {
c.r84aNakama = { left: eff.left || 3, base: eff.base, per: eff.per, cap: eff.cap };
const n = deadMates(b, c);
ev.lines.push(n > 0 ? `倒れた仲間の思いが、${c.name}の力になる！` : `${c.name}の力が上がった！`);
ev.upd.push(c);
return true;
}
default: return false;
}
}


export function r84aTurnStart(b, c, ev) {
if (c.r84aNakama) {
c.r84aNakama.left--;
if (c.r84aNakama.left <= 0) delete c.r84aNakama;
ev.upd.push(c);
}
if (c.r84aRise) {
c.r84aRise.left--;
if (c.r84aRise.left <= 0) delete c.r84aRise;
ev.upd.push(c);
}
}


export const riseOf = (c) => (c?.side === 'ally' && !c.mon ? JOBS[c.job]?.passive?.rise || null : null);
export const RISE_WORDS = ['「まだ、終わってねえ！」', '「へっ…これくらいで、ねてられるかよ！」'];

export function r84aRise(b, t, ev) {
if (!t || !t.alive || t.hp > 0 || t.r84aRose || t.fled) return false;
const R = riseOf(t);
if (!R) return false;
t.r84aRose = true;
t.hp = Math.max(1, Math.round(t.maxHp * (R.hp || 0.3)));
if (R.pow && R.acts) t.r84aRise = { left: R.acts, pow: R.pow };
ev.lines.push(`${t.name}は、ひざをついた…`, `${t.name}${RISE_WORDS[R.pow ? 1 : 0]}`, `${t.name}は、もう一度立ち上がった！`);
if (R.pow) ev.lines.push(`${t.name}の力が、はね上がった！`);
ev.results = ev.results || [];
ev.results.push({ id: t.id, heal: t.hp, rise: true });
ev.r84aRise = t.id;
ev.upd.push(t);
return true;
}


export function r84aPub(c) {
const out = {};
const max = reiMax(c);

if (max) out.r84aRei = { n: reiLeft(c), max, ...(reiLine(c) ? {} : { other: true }) };
if (c.r84aNakama) out.r84aNakama = c.r84aNakama.left;
if (c.r84aRise) out.r84aRise = c.r84aRise.left;
if (riseOf(c)) out.r84aRose = !!c.r84aRose;
return out;
}



export const CHARGE_CHANCE = 0.4;

export function r84aPlan(b, c, foes, mine, allies, fw) {
if (!foes.length) return null;
const find = (type) => mine.filter(({ a }) => partsOf(a.effect).some((p) => p.type === type));
const charge = find('r84aCharge');
const nakama = find('r84aNakama')[0];
if (!charge.length && !nakama) return null;
const hard = !!fw?.hard;

const dead = deadMates(b, c);
if (nakama && hard && !c.r84aNakama && ((dead >= 1 && b.rng.chance(0.6)) || (b.boss && b.rng.chance(0.1)))) return { type: 'ability', id: nakama.id };

const max = reiMax(c);
if (charge.length && max && reiLeft(c) <= 0 && hard && b.rng.chance(CHARGE_CHANCE)) {
const heals = (x) => partsOf(x.a.effect).some((p) => p.type === 'heal');
const pick = c.hp / c.maxHp < 0.6 ? charge.find(heals) || charge[0] : charge.slice().sort((x, y) => (y.a.effect.add || 2) - (x.a.effect.add || 2))[0];
return { type: 'ability', id: pick.id };
}
return null;
}


export const ALL_FULL = 1.6;

export function r84aAdjust(b, c, opts, fw) {
const max = reiMax(c);
if (!max) return;
for (const o of opts) {
if (o.cmd?.type !== 'ability') continue;
const r = reiOf(ABILITIES[o.cmd.id]);
if (!r) continue;
if (!fw?.hard) o.final *= 0.02;
else if (r.all) o.final *= reiLeft(c) >= max ? ALL_FULL : 0.3;
}
}
