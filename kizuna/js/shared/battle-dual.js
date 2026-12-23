











import { takeKeep } from './battle-pace.js?v=bcf5f347c9f8';
import { tierMods, DUAL_TIER, SUPPORT_TYPES } from './skill-tier.js?v=bcf5f347c9f8';

import { masterOrig } from './data/master-r114.js?v=bcf5f347c9f8';
import { ABILITIES, ELEMENT_NAMES } from './data/abilities.js?v=bcf5f347c9f8';
import { DUAL_TECHS, dualOptions, partnerNow, dualOnceReason } from './data/dual.js?v=bcf5f347c9f8';
import { weaponOk, comboAllowed, jobPower } from './stats.js?v=bcf5f347c9f8';

import { deduceElement } from './data/abilities-jobs6.js?v=bcf5f347c9f8';
import { MONSTERS } from './data/monsters.js?v=bcf5f347c9f8';

import { dualFor } from './ability-label.js?v=bcf5f347c9f8';

import { reiNeed, reiDualMult } from './battle-r84a.js?v=bcf5f347c9f8';

import { bigDualMult } from './battle-r85a.js?v=bcf5f347c9f8';

import { powScaleDual } from './pow-scale.js?v=bcf5f347c9f8';



export const DUAL_POWER = { 2: 2.4, 3: 3.0, 4: 4.0 };


export const DUAL_BOSS_CAP = { 2: 0.25, 3: 0.3, 4: 0.35 }; // 第55回: 前は 0.2・0.25・0.3

export const DUAL_ASK_MS = 7000;

const OUT = ['sleep', 'paralyze', 'confuse', 'prison', 'rift'];
const cantJoin = (p) => !p || !p.alive || p.fled || OUT.some((s) => p.status?.[s]);

export const partnersOf = (cmd) => (cmd?.partners?.length ? cmd.partners : cmd?.partner ? [cmd.partner] : []);
const sameTeam = (o, ids) => o.partners.length === ids.length && ids.every((id) => o.partners.includes(id));

const needsAsk = (c, p) => !!p.controller && !p.auto && p.controller !== c.controller;
const nowOf = (p) => partnerNow({ queued: p.queued, hold: p.dualHold, ready: p.ready, atb: p.atb });





export const onceDual = (id) => !!DUAL_TECHS[id]?.oncePerBattle;
export const onceUsed = (b, id) => onceDual(id) && !!b.dualUsed?.has(id);
export const onceReason = dualOnceReason;

export function onceWorth(b, id, tg) {
if (!onceDual(id)) return true;
if (!tg || onceUsed(b, id)) return false;
if (tg.boss) return true;
return !!b.boss && b.aliveEnemies().every((e) => e === tg || e.maxHp <= tg.maxHp);
}



export function optionsFor(b, c, others = null, exec = false, anyGauge = false, scripted = false) {

if (!scripted && b.dualUsed?.size) return optionsFor(b, c, others, exec, anyGauge, true).filter((o) => !onceUsed(b, o.id));

if (!c || c.side !== 'ally') return [];
const list = (others || b.allies.filter((x) => x !== c)).filter((x) => x && x.side === 'ally');
const info = (x) => ({
id: x.id, name: x.name, job: x.job, mon: x.mon, alive: x.alive, abilities: x.abilities || [], mp: x.mp, atb: x.atb, ready: x.ready, hold: !!x.dualHold,
queued: exec && x.dualWith === c.id ? false : !!x.queued,

busy: !!x.dualWith && x.dualWith !== c.id,
inviting: !exec && x !== c && !!(x.inviting || x.invited),

waiting: x !== c && (!!x.waitDual || (!!x.dualTarget && x.dualTarget !== c.id)),

statuses: [...Object.keys(x.status || {}), ...(x.status?.prison || x.status?.rift ? ['paralyze'] : []), ...(b.noSpells ? ['silence'] : [])], weaponCat: x.weaponCat,
usable: (id) => {
const a = ABILITIES[id];
return !!a && (a.kind !== 'combo' || comboAllowed(x.penChar, id)) && weaponOk(a, x.weaponCat);
},
});
return dualOptions(info(c), list.map(info), weaponOk, { anyGauge });
}


export function findOpt(b, c, id, ids, exec = false, anyGauge = false, scripted = false) {
const ps = ids.map((x) => b.get(x));
if (ps.some((p) => !p)) return null;
return optionsFor(b, c, ps, exec, anyGauge, scripted).find((o) => o.id === id && sameTeam(o, ids)) || null;
}


export function validateDual(b, c, cmd) {
const ids = partnersOf(cmd);
if (!ids.length || new Set(ids).size !== ids.length || cmd.scripted) return { ok: false, reason: '合体技は出せない' };

if (onceUsed(b, cmd.id)) return { ok: false, reason: onceReason(cmd.id) };
return findOpt(b, c, cmd.id, ids, false, true) ? { ok: true } : { ok: false, reason: '合体技は出せない' };
}


function hold(b, c, p) {
p.dualTarget = c.id;
if (p.dualHold) return;
p.dualHold = true;
p.atb = 100;
p.ready = false;
b.emit({ t: 'dualHold', id: p.id, by: c.id });
}


function unhold(b, p) {
if (!p.dualHold) return;
p.dualHold = false;
if (p.alive && !p.fled && !p.queued) {
p.atb = 100;
b.onReady(p);
}
}



export function startDual(b, c, cmd) {
const ids = partnersOf(cmd);
const ps = ids.map((id) => b.get(id));
if (!ps.length || ps.some((p) => !p)) return { ok: false, reason: 'no' };
if (!ps.every(nowOf)) return waitForPartners(b, c, cmd);
const ask = ps.filter((p) => needsAsk(c, p));
if (!ask.length) {
reserveDual(b, c, ps, cmd);
return { ok: true };
}

for (const p of ps) if (!ask.includes(p)) hold(b, c, p);
const inv = {
id: 'd' + (++b.inviteSeq), from: c.id, to: ask[0].id, asks: ask.map((p) => p.id), pending: new Set(ask.map((p) => p.id)),
partners: ids, tech: cmd.id, target: cmd.target, remaining: DUAL_ASK_MS,
};
b.invites.set(inv.id, inv);
c.inviting = inv.id;
const names = [c.name, ...ps.map((p) => p.name)];
for (const p of ask) {
p.invited = inv.id;
b.emit({ t: 'dualInvite', invite: inv.id, from: c.id, to: p.id, tech: cmd.id, fromName: c.name, toName: p.name, partners: ids, names, ms: DUAL_ASK_MS });
}
return { ok: true, pending: true };
}


function waitForPartners(b, c, cmd) {
const ids = partnersOf(cmd);
const ps = ids.map((id) => b.get(id));
c.ready = false;
c.waitDual = { id: cmd.id, partner: ids[0], partners: ids, target: cmd.target };
for (const p of ps) p.dualTarget = c.id;

for (const p of ps) if (p.ready && !p.queued && !needsAsk(c, p)) hold(b, c, p);
const t = dualFor(cmd.id, [c, ...ps]);
b.emit({ t: 'dualWait', id: c.id, partner: ids[0], partners: ids, tech: cmd.id, lines: [`${c.name}は${ps.map((p) => p.name).join('・')}と「${t?.name || '合体技'}」を出すため、力をためている！`] });
return { ok: true, waiting: true };
}


export function checkWaits(b) {
for (const c of b.allies) {
const w = c.waitDual;
if (!w) continue;
const ps = w.partners.map((id) => b.get(id));
if (!waitStillOk(b, c, ps)) continue;

for (const p of ps) if (p.ready && !p.queued && !p.dualHold && !needsAsk(c, p)) hold(b, c, p);

if (!w.slow && ps.every((p) => p.dualHold || (p.ready && !p.queued))) fire(b, c);
}
}


export function waitStillOk(b, c, ps) {
if (!c.alive) {
endWait(b, c, null, false);
return false;
}
const bad = ps.find(cantJoin);
if (bad !== undefined) {
endWait(b, c, `${bad?.name || '仲間'}は合体技に参加できなくなった…`);
return false;
}
if (onceUsed(b, c.waitDual.id)) {
endWait(b, c, `${onceReason(c.waitDual.id)}…`);
return false;
}
if (!findOpt(b, c, c.waitDual.id, c.waitDual.partners, true, true)) {
endWait(b, c, '合体技は出せなくなった…');
return false;
}
return true;
}


function fire(b, c) {
const w = c.waitDual;
c.waitDual = null;
for (const id of w.partners) {
const p = b.get(id);
if (p && p.dualTarget === c.id && !p.dualHold) p.dualTarget = null;
}
c.ready = true;
return startDual(b, c, { type: 'dual', id: w.id, partner: w.partner, partners: w.partners, target: w.target });
}


export function fireWait(b, c, p) {
const w = c?.waitDual;
if (!w || !w.partners.includes(p.id)) return false;
const ps = w.partners.map((id) => b.get(id));
if (!waitStillOk(b, c, ps)) return false;
const others = ps.filter((x) => x !== p);
if (!w.slow && others.every((x) => x.dualHold || (x.ready && !x.queued))) {
const r = fire(b, c);

return !!r?.ok && ((!r.pending && !r.waiting) || !!p.dualHold);
}

if (!needsAsk(c, p)) {
hold(b, c, p);
return true;
}
return false;
}


export function endWait(b, c, msg, back = true) {
const w = c.waitDual;
c.waitDual = null;
for (const id of w?.partners || []) {
const p = b.get(id);
if (!p || p.dualTarget !== c.id) continue;
p.dualTarget = null;
unhold(b, p);
}
b.emit({ t: 'dualWaitEnd', id: c.id, partners: w?.partners || [], lines: msg ? [msg] : [] });
if (back && c.alive) b.onReady(c);
}


function reserveDual(b, c, ps, cmd) {
for (const p of ps) {
p.ready = false;
p.queued = true;
p.dualWith = c.id;
p.dualHold = false;
if (p.dualTarget === c.id) p.dualTarget = null;
b.emit({ t: 'queued', id: p.id });
}
c.inviting = null;
const ids = ps.map((p) => p.id);
b.enqueue(c, { type: 'dual', id: cmd.id, partner: ids[0], partners: ids, target: cmd.target });
b.emit({ t: 'queued', id: c.id, dual: cmd.id, partner: ids[0], partners: ids });
}


export function releasePartners(b, cmdOrId) {
const ids = typeof cmdOrId === 'string' ? [cmdOrId] : partnersOf(cmdOrId);
for (const id of ids) {
const p = b.get(id);
if (!p || !p.dualWith) continue;
p.dualWith = null;
p.queued = false;
}
}


export function answerDual(b, pid, cmd) {
const inv = b.invites.get(cmd.invite);
if (!inv || !inv.pending.has(pid)) return { ok: false, reason: 'もう終わっている' };
if (!cmd.ok) {
endInvite(b, inv, 'ことわった', pid);
return { ok: true };
}
inv.pending.delete(pid);
const p = b.get(pid);
const c = b.get(inv.from);
if (p) p.invited = null;

if (inv.pending.size) {
if (p && c) hold(b, c, p);
b.emit({ t: 'dualAnswer', invite: inv.id, ok: true, partial: true, from: inv.from, to: pid });
return { ok: true };
}
b.invites.delete(inv.id);
const ps = inv.partners.map((id) => b.get(id));
const ok = c && c.alive && c.ready && !ps.some(cantJoin) && findOpt(b, c, inv.tech, inv.partners);
if (!ok) {
if (c) c.inviting = null;
for (const x of ps) if (x && c && x.dualTarget === c.id) { x.dualTarget = null; unhold(b, x); }
b.emit({ t: 'dualAnswer', invite: inv.id, ok: false, from: inv.from, to: pid, reason: '出せなくなった' });
return { ok: true };
}
b.emit({ t: 'dualAnswer', invite: inv.id, ok: true, from: c.id, to: pid });
reserveDual(b, c, ps, { id: inv.tech, target: inv.target });
return { ok: true };
}


export function endInvite(b, inv, reason, by = null) {
b.invites.delete(inv.id);
const c = b.get(inv.from);
if (c && c.inviting === inv.id) c.inviting = null;
for (const id of inv.asks || [inv.to]) {
const p = b.get(id);
if (p && p.invited === inv.id) p.invited = null;
}

for (const id of inv.partners || []) {
const p = b.get(id);
if (p && c && p.dualTarget === c.id) {
p.dualTarget = null;
unhold(b, p);
}
}
const who = by || (reason === '時間切れ' ? [...(inv.pending || [])][0] : null) || inv.to;
b.emit({ t: 'dualAnswer', invite: inv.id, ok: false, from: inv.from, to: who, reason });

if (c && c.alive && c.ready && (!c.controller || c.auto)) {
c.ready = false;
b.onReady(c);
} else if (c && c.alive && c.ready) b.emit({ t: 'ready', id: c.id });
}




export function skillEstimate(b, m, id, tg, ignoreDef = 0) {
const a = ABILITIES[id];
const e = masterOrig(id) || a?.effect;
if (!e) return 0;
const pen = m.penChar ? jobPower(m.penChar, id) : 1;
let best = 0;
for (const p of e.type === 'multi' ? e.parts || [] : [e]) {
if (p.type === 'phys') {
const eff = { ...p, element: undefined, ignoreDef: Math.max(p.ignoreDef || 0, ignoreDef) };

best = Math.max(best, b.calcPhys(m, tg, eff, pen, 'phys', true).dmg * (p.random ? Math.max(1, (p.hits || 1) * 0.75) : p.hits || 1));
} else if (p.type === 'magic' && Array.isArray(p.base)) {

best = Math.max(best, b.calcMagic(m, tg, { ...p, element: undefined, dualEst: true }, pen, true).dmg);
}
}
return best;
}


export function memberPower(b, m, list, tg, ignoreDef = 0) {
let best = b.calcPhys(m, tg, { mult: 1, ignoreDef }, 1, 'phys', true).dmg;
const set = new Set(list);
for (const id of m.abilities || []) {
if (!set.has(id) || !weaponOk(ABILITIES[id], m.weaponCat)) continue;

if (reiNeed(ABILITIES[id])) { best = Math.max(best, skillEstimate(b, m, id, tg, ignoreDef) * reiDualMult(m, ABILITIES[id])); continue; }

if (bigDualMult(ABILITIES[id]) < 1) { best = Math.max(best, skillEstimate(b, m, id, tg, ignoreDef) * bigDualMult(ABILITIES[id])); continue; }
best = Math.max(best, skillEstimate(b, m, id, tg, ignoreDef));
}
return best;
}


export function memberHeal(m, list) {
let best = 0;
const set = new Set(list);
for (const id of m.abilities || []) {
if (!set.has(id)) continue;
const e = ABILITIES[id]?.effect;
for (const p of e?.type === 'multi' ? e.parts || [] : [e]) {
if (p?.type !== 'heal' || !Array.isArray(p.base)) continue;
const scale = p.fixed ? 1 : powScaleDual(m.healPow, p);
best = Math.max(best, ((p.base[0] + p.base[1]) / 2) * scale);
}
}
return best;
}



export function dualPower(b, members, tg, part, n) {
let sum = 0;
for (const m of members) sum += memberPower(b, m, m.abilities || [], tg, part.ignoreDef || 0);
return sum * DUAL_POWER[n] * (part.k ?? 1);
}


export function performDual(b, c, cmd, ev) {
const ids = partnersOf(cmd);
const ps = ids.map((id) => b.get(id));
const t = dualFor(cmd.id, [c, ...ps]);
ev.name = t?.name || '合体技';
const bad = ps.find(cantJoin);
if (!t || !ps.length || bad !== undefined) {
ev.lines.push(`しかし${bad?.name || '仲間'}は合体技に参加できなかった！`);
releasePartners(b, cmd);
return;
}

const scripted = !!cmd.scripted;
if (!scripted && onceUsed(b, cmd.id)) {
ev.lines.push(`しかし${onceReason(cmd.id)}！`);
releasePartners(b, cmd);
return;
}
const opt = findOpt(b, c, cmd.id, ids, true, false, scripted);
if (!opt) {
ev.lines.push('しかし合体技は出背中った！');
releasePartners(b, cmd);
return;
}
const team = opt.partners.map((id) => b.get(id));
const members = [c, ...team];
c.mp -= opt.mp[0];
team.forEach((p, i) => { p.mp -= opt.mp[i + 1]; });
const n = members.length;
ev.dual = { id: cmd.id, name: t.name, a: c.id, b: team[0].id, m: members.map((x) => x.id), n };

if (!scripted && onceDual(cmd.id)) {
(b.dualUsed = b.dualUsed || new Set()).add(cmd.id);
ev.dual.once = true;
}
ev.lines.push(`${members.map((x) => x.name).join('と')}の合体技！`, `${t.name}！`);

b.featDual?.(members, t);

const byGroup = opt.who.map((id) => b.get(id));
const groups = byGroup.map((m) => t.need[opt.who.indexOf(m.id)]);
const hit = new Set();
for (const part of t.parts) {
if (part.say) ev.lines.push(part.say);
const scope = part.target || t.target;
if (part.type === 'power') {
const element = part.elementFrom !== undefined ? opt.element || undefined : part.element;
powerHit(b, c, byGroup, part, scope, element, cmd, ev, hit, n);
} else if (part.type === 'heal') {
const sum = byGroup.reduce((s, m, i) => s + memberHeal(m, groups[i]), 0);
for (const x of b.targetsFor(c, { target: scope === 'enemies' || scope === 'enemy' ? 'allies' : scope }, cmd)) {
const amt = Math.max(1, Math.round(x.maxHp * (part.pct || 0) + sum * DUAL_POWER[n] * (part.k ?? 0)));
b.heal(c, x, { base: [amt, Math.round(amt * 1.06)], fixed: true }, ev, 1);
hit.add(x.id);
}
} else if (part.type === 'revive') {
const dead = b.targetsFor(c, { target: 'deadAllies' }, cmd);
if (dead.length) b.applyAbility(c, { name: t.name, effect: { type: 'revive', hpRatio: part.pct || 0.3 }, target: 'deadAllies', anim: t.anim }, cmd, ev, 1, dead);
for (const x of dead) hit.add(x.id);
} else {
const eff = { ...part };
delete eff.say;
delete eff.target;
const ab = { name: t.name, effect: eff, target: scope, anim: t.anim };
const targets = b.targetsFor(c, ab, cmd);
ev.inMulti = true;

if (SUPPORT_TYPES.has(eff.type)) ev.tier = { by: c.id, ...tierMods(DUAL_TIER), healMul: 1 };
b.applyAbility(c, ab, cmd, ev, 1, targets);
delete ev.tier;
delete ev.inMulti;
for (const x of targets) hit.add(x.id);
}
}
ev.fx = { type: 'dual', anim: t.anim, actor: c.id, partner: team[0].id, members: ev.dual.m, targets: [...hit], side: 'ally', element: opt.element || t.element, size: n };
ev.extraLock = (ev.extraLock || 0) + 700 + 300 * (n - 2);
for (const p of team) {
p.atb = takeKeep(p); // 選んで いる 間に たまった 分から（battle-pace.js）
p.ready = false;
}
releasePartners(b, cmd);
ev.upd.push(c, ...team);
}







export const DUAL_BREAK_ATB = 50;
export function dualHurt(b, t, ev) {
if (t.side !== 'ally' || !t.alive || t.hp <= 0) return;
if (t.waitDual && !t.waitDual.slow) t.waitDual.slow = true;
else if (t.dualHold && b.get(t.dualTarget)?.waitDual) t.dualHold = false;
else return;
t.atb = DUAL_BREAK_ATB;
t.ready = false;
ev.lines.push(`${t.name}の力あわせが乱れた！`);
ev.dualBreak = [...(ev.dualBreak || []), t.id];
ev.upd.push(t);
}


export function dualRecharged(b, c) {
if (!c.waitDual?.slow) return false;
c.waitDual.slow = false;
return true;
}


function powerHit(b, c, byGroup, part, scope, element, cmd, ev, hit, n) {
const targets = b.targetsFor(c, { target: scope }, cmd);
if (!targets.length) {
ev.lines.push('しかし効果がなかった！');
return;
}

const told = new Set();
let last = element;
for (const tg of targets) {
if (!tg.alive) continue;
hit.add(tg.id);
if (part.kind === 'phys') b.noteCounter(c, tg, ev);
let el = element;
if (element === 'deduce') {
el = deduceElement(tg) || undefined;
last = el || last;
if (tg.species && !tg.clone && !told.has(tg.species)) {
told.add(tg.species);
const nm = MONSTERS[tg.species]?.name || tg.name;
ev.lines.push(el ? `${nm}の弱点は…${ELEMENT_NAMES[el]}だ！` : `${nm}には、弱点がない…！`);
}
}
const r = el && el !== 'phys' ? tg.resist?.[el] ?? 1 : 1;
if (r === 0) {
ev.lines.push(`しかし${tg.name}には効かなかった！`);
(ev.results = ev.results || []).push({ id: tg.id, miss: true, element: el, aff: b.noteTried(tg, el) || undefined });
continue;
}
let d = dualPower(b, byGroup, tg, part, n) * r * b.rng.float(0.92, 1.08);
if (tg.boss) d = Math.min(d, tg.maxHp * (DUAL_TECHS[cmd.id]?.bossCap ?? DUAL_BOSS_CAP[n] ?? 0.3));
if (tg.metal) d = b.rng.int(1, n + 1);
const hits = Math.max(1, part.hits || 1);
const each = Math.max(1, Math.round(d / hits));
for (let h = 0; h < hits && tg.alive; h++) b.damage(c, tg, tg.metal && h > 0 ? 0 : each, ev, { element: el || 'phys' });
if (part.dispel && tg.alive) b.dispel(tg, ev);
if (part.status && tg.alive) b.tryStatus(c, tg, part.status, ev, 1);
if (part.debuff && tg.alive) b.applyDebuff(c, tg, part.debuff, ev, 1);
}

if (part.points) b.givePoints(c, targets, part, ev);
b.afterDamage(c, ev, (element === 'deduce' ? last : element) || 'phys');
}
