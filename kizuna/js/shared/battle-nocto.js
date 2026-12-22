













import { MONSTERS } from './data/monsters.js?v=9507974a6014';
import { ABILITIES } from './data/abilities.js?v=9507974a6014';
import { NOCTO } from './data/monsters-hoshiyomi.js?v=9507974a6014';

import { atbRate } from './battle.js?v=9507974a6014';
import { mirrorSkillOk, mirrorDecide } from './battle-temple.js?v=9507974a6014';
import { canUse } from './ai.js?v=9507974a6014';

export { NOCTO };
export const MIMIC = 'm_ns_mimic';
export const BOND_WATCH = 'm_ns_bond_watch';
export const BOND_BREAK = 'm_ns_bond_break';

const NO_MIMIC = new Set(['heal', 'revive', 'reviveAll', 'cure', 'mpHeal', 'regen', 'cover']);
const FOES = new Set(['enemy', 'group', 'enemies']);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || a.effect : a?.effect || {});
const confOf = (m) => MONSTERS[m?.species]?.nocto || null;
const shadowOf = (b) => b.enemies.find((e) => e.alive && confOf(e)) || null;


export function setupNocto(b) {
const m = b.enemies.find((e) => confOf(e));
if (!m) return;
m.nsActs = 0;
const lines = [];
mimic(b, m, lines);
if (lines.length) b.emit({ t: 'msg', lines, fx: { type: 'nsMimic', actor: m.id, targets: m.mimic ? [m.mimic.of] : [] }, dur: 1800 });
}


function pickTarget(b, m) {
const alive = b.aliveAllies().filter((x) => !x.fled);
const now = m.mimic?.of;
const people = alive.filter((x) => !x.mon);
for (const pool of [people.filter((x) => x.id !== now), alive.filter((x) => x.id !== now), alive]) if (pool.length) return b.rng.pick(pool);
return null;
}


function mimic(b, m, lines) {
const t = pickTarget(b, m);
for (const x of b.allies) if (x.nsMimicked) x.nsMimicked = false;
m.nsActs = 0;
if (!t) {
m.mimic = null;
m.abilities = [];
return null;
}
m.mimic = { of: t.id, name: t.name, job: t.job, look: t.look, eq: t.eq, mon: t.mon };
m.abilities = (t.abilities || []).filter((id) => mirrorSkillOk(id) && !NO_MIMIC.has(prim(ABILITIES[id]).type) && !['ally', 'allies', 'deadAlly', 'deadAllies'].includes(ABILITIES[id]?.target));
m.penChar = t.penChar;
m.weaponCat = t.weaponCat;
m.tactics = 'aggressive';
m.autoOff = [];
t.nsMimicked = true;
lines.push(`${m.name}は、${t.name}の姿と職業をまねた！`, `（${t.name}の攻撃は、見切られてしまいそうだ…！）`);
return t;
}



export function noctoAction(b, m) {
const conf = confOf(m);
if (!conf || m.telegraph) return null;
m.nsActs = (m.nsActs || 0) + 1;

if (m.nsDualSeen) {
m.nsDualSeen = false;
if (!m.recent.includes(BOND_WATCH) && !m.recent.includes(BOND_BREAK)) return forced(m, BOND_WATCH);
}
if (m.nsActs > (conf.mimicEvery ?? 4)) return forced(m, MIMIC);
if (!m.mimic || !m.abilities?.length || !b.rng.chance(conf.mimicRate ?? 0.45)) return null;
const cmd = mirrorDecide(b, m);
return cmd.type === 'ability' ? { ...cmd, nsMimic: true } : null;
}


function forced(m, id) {
m.used[id] = (m.used[id] || 0) + 1;
m.recent.push(id);
if (m.recent.length > 3) m.recent.shift();
return { type: 'ability', id };
}


export function bondTeams(b) {
const teams = [];
for (const c of b.allies) {
if (!c.alive || !c.waitDual) continue;
teams.push({ kind: 'wait', lead: c, members: [c, ...c.waitDual.partners.map((id) => b.get(id)).filter(Boolean)] });
}
for (const q of b.queue) {
if (q.cmd?.type !== 'dual') continue;
const c = b.get(q.id);
if (!c?.alive || c.side !== 'ally') continue;
const ids = q.cmd.partners?.length ? q.cmd.partners : [q.cmd.partner];
teams.push({ kind: 'queue', lead: c, q, members: [c, ...ids.map((id) => b.get(id)).filter(Boolean)] });
}
return teams;
}



export function noctoCond(b, m, cond) {
if (cond === 'nsBond') return bondTeams(b).length > 0;
return null;
}


export function noctoEffect(b, c, a, eff, ev) {
if (eff.type === 'nsMimic') {
const t = mimic(b, c, ev.lines);
if (!t) ev.lines.push('しかし、まねる相手がいなかった。');
ev.fx = { type: 'nsMimic', anim: a.anim, actor: c.id, targets: t ? [t.id] : [], side: 'enemy' };
ev.nsMimic = t ? { by: c.id, who: t.id } : null;
ev.upd.push(c, ...b.allies);
return true;
}
if (eff.type === 'nsBondBreak') {
bondBreak(b, c, ev);
return true;
}
return false;
}


function bondBreak(b, c, ev) {
const conf = confOf(c)?.bond || {};
const { broke } = crushBonds(b, ev);
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'ns_bond_break', actor: c.id, targets: targets.map((t) => t.id), side: 'enemy' };
for (const t of targets) b.physHit(c, t, { mult: conf.mult ?? 1.25, ignoreDef: conf.ignoreDef ?? 0.3 }, ev, 'phys');
if (broke && c.alive) {
ev.lines.push(`${c.name}は、くだいたきずなの力を吸い取った！`);
b.applyBuff(c, c, { stat: 'atk', mult: conf.buff ?? 1.2 }, ev);
}
ev.warn = true;
}




export function crushBonds(b, ev, broken = 'の合体技の予約が、くだかれた！') {
const names = (ms) => ms.map((x) => x.name).join('と');
let broke = 0;
const guarded = [];
for (const tm of bondTeams(b)) {
const g = tm.members.find((x) => x.alive && x.defending);
if (g) {
guarded.push(g.id);
ev.lines.push(`${g.name}が身を守り、${names(tm.members)}のきずなを守り抜いた！`);
continue;
}
breakTeam(b, tm, ev);
broke++;
ev.lines.push(`${names(tm.members)}${broken}`);
}
ev.nsBond = { broke, guarded };
return { broke, guarded };
}


export function breakTeam(b, tm, ev) {
const reset = (x) => {
if (!x) return;
x.ready = false;
x.queued = false;
x.dualHold = false;
x.dualWith = null;
x.atb = 0;
ev.upd.push(x);
};
if (tm.kind === 'wait') {
const w = tm.lead.waitDual;
tm.lead.waitDual = null;
for (const id of w?.partners || []) {
const p = b.get(id);
if (p && p.dualTarget === tm.lead.id) {
p.dualTarget = null;
if (p.dualHold) reset(p);
}
}
reset(tm.lead);
b.emit({ t: 'dualWaitEnd', id: tm.lead.id, partners: w?.partners || [], lines: [] });
} else {
b.queue = b.queue.filter((q) => q !== tm.q);
b.releasePartners(tm.q.cmd);
for (const x of tm.members) reset(x);
}
}



export function harmful(cmd) {
if (!cmd || cmd.confused) return false;
if (cmd.type === 'attack' || cmd.type === 'mahouken') return true;
if (cmd.type !== 'ability') return false;
const a = ABILITIES[cmd.id];
return !!a && FOES.has(a.target);
}
export function noctoCheck(b, c, cmd) {
if (c.side !== 'ally' || cmd.type !== 'dual') return false;
const m = shadowOf(b);
if (m) m.nsDualSeen = true;
return false;
}



export const NOTE_MAX = 3;
export function noctoDamage(b, c, t, dmg, info, ev) {
if (!c || dmg <= 0 || c.side !== 'ally' || t.side !== 'enemy' || ev.dual) return dmg;
const conf = confOf(t);
if (!conf || !c.nsMimicked || t.mimic?.of !== c.id) return dmg;
if (!ev.nsSeen) {
ev.nsSeen = { by: t.id, who: c.id };
b.nsSaid = (b.nsSaid || 0) + 1;
if (b.nsSaid <= NOTE_MAX) ev.lines.push(`（${t.name}は、${c.name}の動きを知っている…！）`);
}
return Math.max(1, Math.round(dmg * (conf.half ?? 0.5)));
}


export function noctoKill(b, t, ev) {
if (t.side === 'ally' && t.nsMimicked) {

t.nsMimicked = false;
return;
}
if (t.side !== 'enemy' || !confOf(t)) return;
t.mimic = null;
for (const x of b.allies) {
if (!x.nsMimicked) continue;
x.nsMimicked = false;
if (ev) ev.upd.push(x);
}
}





export function noctoPlan(b, c, decide) {
if (c.side !== 'ally' || !b.knowsNocto || b.nsInner) return null;
const m = shadowOf(b);
if (!m) return null;
if (!b.nsNoGuard && m.telegraph === BOND_BREAK) {
const inTeam = bondTeams(b).some((tm) => tm.members.includes(c));
const mine = 100 / atbRate(c);
if (inTeam || (100 - m.atb) / atbRate(m) <= mine) return { type: 'defend' };
}
if (b.nsNoMimic || m.mimic?.of !== c.id) return null;
let cmd;
b.nsInner = true;
try {
cmd = decide(b, c);
} finally {
b.nsInner = false;
}
return harmful(cmd) ? supportCmd(b, c) : cmd;
}


export function supportCmd(b, c) {
const allies = b.aliveAllies();
const hurt = allies.filter((x) => x.hp / x.maxHp < 0.7).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp);
const mine = (c.abilities || []).filter((id) => canUse(b, c, id) && !c.autoOff?.includes(id) && !ABILITIES[id]?.noAuto);
if (hurt.length) {
const heals = mine.filter((id) => prim(ABILITIES[id]).type === 'heal');
const all = heals.find((id) => ABILITIES[id].target === 'allies');
if (all && hurt.length >= 2) return { type: 'ability', id: all };
const one = heals.filter((id) => ABILITIES[id].target === 'ally').sort((x, y) => (ABILITIES[y].effect.base?.[1] || 0) - (ABILITIES[x].effect.base?.[1] || 0))[0];
if (one) return { type: 'ability', id: one, target: hurt[0].id };
}
for (const id of mine) {
const a = ABILITIES[id];
const e = prim(a);
if (e.type !== 'buff' || !['allies', 'ally'].includes(a.target)) continue;
const st = e.stats || [e.stat];
const t = a.target === 'ally' ? allies.find((x) => !st.some((s) => x.buffs?.[s])) : allies[0];
if (!t || st.every((s) => t.buffs?.[s])) continue;
return { type: 'ability', id, target: t.id };
}
return { type: 'defend' };
}



export function noctoPub(c) {
if (c.side === 'ally') return c.nsMimicked ? { nsMimicked: true } : {};
if (!c.mimic) return {};
const { name, job, look, eq, mon } = c.mimic;
return { mimic: { name, job, look, eq, mon } };
}
