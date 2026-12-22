











import { JOBS } from './data/jobs.js?v=d0c8a3112ff6';
import { abilityRole } from './data/abilities.js?v=d0c8a3112ff6';
import { evMods } from './skill-tier.js?v=d0c8a3112ff6';
import { calcPhysCharge } from './battle-state-r134.js?v=d0c8a3112ff6'; // 第135回 F2: 反撃などで ためた 力を 使った 文と 知らせ


export const critStackOf = (c) => (c?.side === 'ally' ? JOBS[c.job]?.passive?.critStack || null : null);
const kenkiOf = (c) => Math.max(0, c?.kenki || 0);


export function kenkiCrit(c) {
const cs = critStackOf(c);
return cs ? kenkiOf(c) * (cs.rate || 0) : 0;
}

export function kenkiMult(c, eff = {}) {
const cs = critStackOf(c);
const n = kenkiOf(c);
if (!cs || !n) return 1;
return (1 + n * (cs.per || 0)) * (1 + n * (eff.critScale || 0));
}

export function kenkiGain(c, ev, add = 1) {
const cs = critStackOf(c);
if (!cs || !c.alive) return 0;
const was = kenkiOf(c);
const now = Math.min(cs.cap || 10, was + add);
if (now === was) return was;
c.kenki = now;
ev.lines.push(now >= (cs.cap || 10) ? `${c.name}の剣気が、天まで届いた！（${now}だん）` : `${c.name}の剣気が高まった！（${now}だん）`);
ev.kenki = { id: c.id, lv: now };
ev.upd.push(c);
return now;
}


export function barrierDamage(b, c, t, dmg, ev) {
if (!(t.barrier > 0) || !(dmg > 0) || !c || c.side === t.side) return dmg;
const take = Math.min(t.barrier, dmg);
t.barrier -= take;
if (t.barrier <= 0) delete t.barrier;
ev.upd.push(t);
if (take >= dmg) {
ev.lines.push(`${t.name}のバリアが、ダメージを吸い取った！`);
ev.results = ev.results || [];
ev.results.push({ id: t.id, dmg: 0, barrier: take });
if (!t.barrier) ev.lines.push(`${t.name}のバリアがわれた！`);
return null;
}
ev.lines.push(`${t.name}のバリアがわれた！`);
return dmg - take;
}


export function r51bEffect(b, c, a, eff, ev, targets) {
switch (eff.type) {
case 'yomi': {
for (const t of targets) {
if (!t.alive || t.fled || t.side === c.side) continue;
t.yomi = { by: c.id, mult: eff.mult ?? 2, chance: eff.chance ?? 1 };
ev.lines.push(`${c.name}は、${t.name}の次の行動を読んだ！`);
ev.upd.push(t);
}
return true;
}
case 'barrier': {
const pow = evMods(c, ev).healMul;
for (const t of targets) {
if (!t.alive) continue;
const amt = b.healAmountOf(c, eff, pow);
t.barrier = Math.max(t.barrier || 0, amt);
ev.lines.push(`${t.name}は、星くずのバリアに包まれた！`);
ev.upd.push(t);
}
return true;
}
case 'twinCast': {
c.twinCast = { left: Math.max(1, eff.n || 1), mult: eff.mult ?? 0.6 };
ev.lines.push(`${c.name}は、2つの呪文を同時に唱える構えだ！`);
ev.upd.push(c);
return true;
}
case 'kenki': {
if (!critStackOf(c)) {
if (!ev.inMulti) ev.lines.push('しかし何も起こらなかった！');
return true;
}
kenkiGain(c, ev, eff.add || 1);
return true;
}
default: return false;
}
}


export function r51bPerform(b, c, cmd, ev) {
const y = c.yomi;
if (!y) return false;
delete c.yomi;
const by = b.get(y.by);
if (!by?.alive || by.fled || by.status?.sleep || by.status?.paralyze) return false;

if (!cmd || cmd.type === 'flee' || cmd.type === 'defend') return false;
const stop = b.rng.chance(Math.min(1, (y.chance ?? 1) * (c.boss ? 0.5 : 1)));
ev.lines.push(`${by.name}「読みどおりだ！」`);
ev.yomiHit = { by: by.id, who: c.id, stop };
const res = calcPhysCharge(b, by, c, { mult: y.mult ?? 2 }, ev, 1, 'phys');
ev.fx = { type: 'ability', anim: 'ox_tk_yomi_hit', actor: by.id, targets: [c.id], side: by.side };
if (res.miss) {
ev.lines.push(`${c.name}はひらりと身をかわした！`);
(ev.results = ev.results || []).push({ id: c.id, miss: true });
} else {
if (res.crit) ev.lines.push('会心の一撃！');
b.damage(by, c, res.dmg, ev, { crit: res.crit, element: 'phys' });
}
if (!stop || !c.alive) {
if (c.alive) ev.lines.push(`しかし${c.name}は、構わず動いた！`);
return !c.alive;
}
ev.lines.push(`${c.name}は、動きをつぶされた！`);
return true;
}


export function r51bAfterCast(b, c, a, ev, pow, apply) {
const tw = c.twinCast;
if (!tw || !(tw.left > 0) || !c.alive) return false;
if (!(a.kind === 'spell' || a.spellLike) || abilityRole(a) !== 'dmg') return false;
if (!b.combatants.some((x) => x.alive && !x.fled && x.side !== c.side)) return false;
tw.left--;
if (tw.left <= 0) delete c.twinCast;
ev.lines.push(`二重呪文！${a.name}が、もう1度！`);
ev.twin = true;
apply(pow * (tw.mult ?? 0.6));
return true;
}


export function r51bPub(c) {
const out = {};
if (c.barrier > 0) out.barrier = Math.round(c.barrier);
if (c.yomi) out.yomi = true;
if (c.kenki > 0) out.kenki = c.kenki;
if (c.twinCast?.left > 0) out.twin = c.twinCast.left;
return out;
}
