






import { JOBS } from './data/jobs.js?v=920969a41edb';


export function goldGuard(b, c, a, eff, ev, targets, powMult) {
const want = Math.max(1, Math.round((eff.base || 40) + (c.lv || 1) * (eff.perLv || 0)));
let paid = want;
if (c.side === 'ally' && b.hooks?.spendGold) paid = b.hooks.spendGold(c, want) || 0;
if (!paid) {
ev.lines.push('しかしお金が足りない！');
return;
}
if (c.side === 'ally' && b.hooks?.spendGold) ev.lines.push(`${paid}ゴールドをはらった！`);
const then = eff.then;
if (!then) return;

const k = Math.min(1, paid / want);
const part = then.mult > 1 && k < 1 ? { ...then, mult: 1 + (then.mult - 1) * k } : then;
b.applyAbility(c, { ...a, effect: part }, null, ev, powMult, targets);
}


export function r66cTurnStart(b, c, ev) {
const rate = c?.side === 'ally' ? JOBS[c.job]?.passive?.teiji : 0;
if (!rate || !c.alive || c.status?.rift || c.hp >= c.maxHp) return;
const h = Math.min(c.maxHp - c.hp, Math.max(1, Math.round(c.maxHp * rate)));
c.hp += h;
ev.lines.push(`${c.name}は、定時でしっかり休んだ。HPが${h}回復した！`);

(ev.regenHeal = ev.regenHeal || []).push({ id: c.id, heal: h });
ev.upd.push(c);
}
