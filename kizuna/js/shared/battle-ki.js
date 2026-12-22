







import { ABILITIES } from './data/abilities.js?v=9507974a6014';
import { KI_MAX, KI_RATE, kiBoosted, kiMult } from './data/ki-r119.js?v=9507974a6014';

const partsOf = (e) => (e?.type === 'multi' ? e.parts || [] : [e || {}]);
let chargeIds = null;

export function knowsKiCharge(c) {
if (!chargeIds) chargeIds = new Set(Object.keys(ABILITIES).filter((id) => partsOf(ABILITIES[id]?.effect).some((p) => p.type === 'kiCharge')));
return (c?.abilities || []).some((id) => chargeIds.has(id));
}


export function kiAbility(b, c, a, ev) {
if (!(c?.ki > 0) || !kiBoosted(a)) return a;
const eff = a.effect;
if (eff?.type === 'phys' && !eff.ki) return { ...a, effect: { ...eff, ki: KI_RATE } };
if (eff?.type === 'genki') {
const lv = Math.max(0, Math.min(KI_MAX, c.ki));
c.ki = 0;
ev.ki = lv;
ev.upd.push(c);
ev.lines.push(`ためた気を、${lv}だんかいぶん全て解き放つ！`);
return { ...a, effect: { ...eff, mult: (eff.mult ?? 1) * kiMult(lv) } };
}
return a;
}


export function kiPub(c) {
if (c?.side !== 'ally') return {};

return {
ki: c.ki > 0 || knowsKiCharge(c) ? Math.max(0, Math.min(KI_MAX, c.ki || 0)) : null,
chargeX: c.charge > 1 ? Math.round(c.charge * 10) / 10 : 0,
};
}
