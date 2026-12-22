














import { MONSTERS } from './data/monsters.js?v=9507974a6014';
import { ABILITIES } from './data/abilities.js?v=9507974a6014';
import { abilityFor } from './ability-label.js?v=9507974a6014';
import { ITEMS } from './data/items.js?v=9507974a6014';
import { mpCost, jobPower } from './stats.js?v=9507974a6014';

import { atbRate } from './battle.js?v=9507974a6014';
import { canUse } from './ai.js?v=9507974a6014';

import { gaiaEffect, gaiaCond, gaiaKill, gaiaPlan, gaiaPub } from './battle-gaia.js?v=9507974a6014';

import { noctoCond, noctoEffect, noctoCheck, noctoKill, noctoPlan, noctoPub } from './battle-nocto.js?v=9507974a6014';

import { earthCond, earthEffect, earthKill, earthPlan, earthPub, earthTurnStart } from './battle-earth.js?v=9507974a6014';

import { finalCond, finalEffect, finalCheck, finalKill, finalPlan, finalPub, finalTurnStart } from './battle-final.js?v=9507974a6014';

import { phantomCond, phantomEffect, phantomPlan, phantomPub, phantomTurnStart } from './battle-phantom.js?v=9507974a6014';

import { ch6Cond, ch6Effect, ch6Plan, ch6Pub, ch6TurnStart } from './battle-ch6.js?v=9507974a6014';

import { tokei6Kill } from './battle-tokei6.js?v=9507974a6014';

import { c7Kill } from './battle-c7.js?v=9507974a6014';

import { arenaCond, arenaEffect } from './battle-arena.js?v=9507974a6014';

import { phantomAEffect, phantomATurnStart } from './battle-phantom-a.js?v=9507974a6014';
import { calcPhysCharge } from './battle-state-r134.js?v=9507974a6014'; // 第135回 F2: 反撃などで ためた 力を 使った 文と 知らせ

export const ARGOS = 'argos';
export const JUDGE = 'm_argos_judge';
export const KINDS = ['phys', 'spell', 'heal', 'guard'];
export const KIND_NAMES = { phys: '攻撃', spell: '呪文', heal: '回復', guard: '防御' };

const HEAL_TYPES = new Set(['heal', 'revive', 'reviveAll', 'cure', 'mpHeal', 'regen']);
const FOES = new Set(['enemy', 'group', 'enemies']);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || a.effect : a?.effect || {});
const isSpell = (a) => !!a && (a.kind === 'spell' || !!a.spellLike);
const confOf = (m) => MONSTERS[m?.species]?.foresee || null;

const shortName = (m) => (m.species === ARGOS ? 'アルゴス' : m.name);



export function actKind(cmd) {
if (!cmd) return null;
switch (cmd.type) {
case 'attack': case 'mahouken': return 'phys';
case 'defend': return 'guard';
case 'item': return 'heal';
case 'ability': {
const a = ABILITIES[cmd.id];
if (!a) return null;
if (HEAL_TYPES.has(prim(a).type)) return 'heal';
return isSpell(a) ? 'spell' : 'phys';
}
default: return null;
}
}


export function predictKind(c) {
if (c.lastKind) return c.lastKind;
const abs = (c.abilities || []).map((id) => ABILITIES[id]).filter(Boolean);
const attackSpell = abs.some((a) => isSpell(a) && prim(a).type === 'magic' && FOES.has(a.target));
const healSpell = abs.some((a) => HEAL_TYPES.has(prim(a).type) && prim(a).type === 'heal');
if (attackSpell && (c.mag || 0) >= (c.atk || 0) * 0.9) return 'spell';
if (healSpell && (c.healPow || 0) >= (c.atk || 0)) return 'heal';
return 'phys';
}


function gazeTargets(b) {
return b.aliveAllies().filter((x) => !x.foresee && !x.queued && !x.status?.prison);
}

function gazeCount(m) {
const conf = confOf(m);
return conf && m.hp / m.maxHp < (conf.two ?? 0) ? 2 : 1;
}
const readBy = (b, m) => b.allies.filter((x) => x.alive && x.foresee?.by === m.id);


export function towerCond(b, m, cond) {
const g = gaiaCond(b, m, cond);
if (g !== null) return g;
const n = noctoCond(b, m, cond);
if (n !== null) return n;
const e = earthCond(b, m, cond);
if (e !== null) return e;
const fc = finalCond(b, m, cond);
if (fc !== null) return fc;
const ph = phantomCond(b, m, cond);
if (ph !== null) return ph;
const c6 = ch6Cond(b, m, cond);
if (c6 !== null) return c6;
const ar = arenaCond(b, m, cond);
if (ar !== null) return ar;
if (cond === 'gaze') return !!confOf(m) && readBy(b, m).length < gazeCount(m) && gazeTargets(b).length > 0;
return true;
}


export function towerEffect(b, c, a, eff, ev, targets = []) {
if (gaiaEffect(b, c, a, eff, ev)) return true;
if (noctoEffect(b, c, a, eff, ev)) return true;
if (earthEffect(b, c, a, eff, ev, targets)) return true;
if (finalEffect(b, c, a, eff, ev, targets)) return true;
if (phantomEffect(b, c, a, eff, ev, targets)) return true;
if (ch6Effect(b, c, a, eff, ev, targets)) return true;
if (arenaEffect(b, c, a, eff, ev, targets)) return true;
if (phantomAEffect(b, c, a, eff, ev)) return true;
if (eff.type !== 'foresee') return false;
foreseeStart(b, c, ev);
return true;
}

function foreseeStart(b, c, ev) {
const pool = gazeTargets(b);
const want = Math.max(0, gazeCount(c) - readBy(b, c).length);
const picks = [];
while (picks.length < want && pool.length) {
const t = b.rng.pick(pool);
pool.splice(pool.indexOf(t), 1);
picks.push(t);
}
if (!picks.length) {
ev.lines.push('しかし、だれのことも見通背中った。');
return;
}
const A = shortName(c);
for (const t of picks) {
const kind = predictKind(t);
t.foresee = { by: c.id, kind };
ev.lines.push(`${A}の3つの目が、${t.name}をじっと見ている…`, `（${t.name}の次の「${KIND_NAMES[kind]}」が、読まれている…！）`);
ev.upd.push(t);
}
ev.lines.push('（読まれた種類とはちがう行動をすれば、外れるはずだ…！）');
ev.fx = { type: 'foresee', anim: 'foresee', actor: c.id, targets: picks.map((t) => t.id), kinds: picks.map((t) => t.foresee.kind), side: 'enemy' };
ev.warn = true;
}



export function towerTurnStart(b, c, ev, cmd) {
earthTurnStart(b, c, ev);
finalTurnStart(b, c, ev, cmd);
phantomTurnStart(b, c, ev, cmd);
ch6TurnStart(b, c, ev, cmd);
phantomATurnStart(b, c, ev, cmd);
if (c.side !== 'ally' || !c.foresee) return;
const by = b.get(c.foresee.by);
if (!by?.alive || cmd?.type === 'incapacitated') {
delete c.foresee;
if (by?.alive) ev.lines.push(`${shortName(by)}の目が、${c.name}からはなれた。`);
ev.upd.push(c);
}
}



export function foreseeCheck(b, c, cmd, ev) {
if (c.side !== 'ally') return false;

if (noctoCheck(b, c, cmd)) return true;

finalCheck(b, c, cmd);
const kind = cmd.confused ? null : actKind(cmd);
const f = c.foresee;
if (kind) c.lastKind = kind;
if (!f) return false;
delete c.foresee;
ev.upd.push(c);
const by = b.get(f.by);
if (!by?.alive || !kind) return false;
if (kind !== f.kind) {
foreseeMiss(b, c, by, ev);
return false;
}
return foreseeHit(b, c, cmd, ev, by, kind);
}


function foreseeMiss(b, c, by, ev) {
const conf = confOf(by) || {};
const A = shortName(by);
(ev.postLines = ev.postLines || []).push(`${A}の読みが外れた！`, `${A}の3つの目が、くらくらしている…！`);
if (!by.queued && !by.ready) by.atb = Math.max(0, (by.atb || 0) - (conf.daze ?? 20));
ev.foreseeMiss = { by: by.id, who: c.id };
ev.upd.push(by);
}


function foreseeHit(b, c, cmd, ev, by, kind) {
const conf = confOf(by) || {};
const A = shortName(by);


const a = cmd.type === 'ability' ? abilityFor(cmd.id, c) : null;
if (a) {

const cost = mpCost(c.penChar, cmd.id);
if (cost > c.mp || (isSpell(a) && (c.status.silence || b.noSpells))) return false;
c.mp -= cost;
ev.name = a.name;
ev.ability = cmd.id;
const t = cmd.target ? b.get(cmd.target) : null;
ev.lines.push(String(a.cast || `{a}は${a.name}を使った！`).replaceAll('{a}', c.name).replaceAll('{t}', t ? t.name : ''));
} else if (cmd.type === 'attack' || cmd.type === 'mahouken') {
ev.name = '攻撃';
ev.lines.push(`${c.name}の攻撃！`);
} else if (cmd.type === 'item') {
const it = ITEMS[cmd.id];
ev.name = it?.name || '道具';
ev.lines.push(`${c.name}は${it?.name || '道具'}を使おうとした！`);
} else {
ev.name = '防御';
ev.lines.push(`${c.name}は身を守ろうとした！`);
}
ev.fx = { type: 'foreseeHit', anim: 'foresee_hit', actor: c.id, by: by.id, kind, targets: [c.id], side: 'enemy' };
ev.foreseeHit = { by: by.id, who: c.id, kind };
ev.warn = true;
if (kind === 'phys') {

ev.lines.push(`しかし${A}は、3つの目で動きを見切っていた！`, `${A}は、ひらりとかわして反撃してきた！`);
(ev.results = ev.results || []).push({ id: by.id, miss: true });
const res = calcPhysCharge(b, by, c, { mult: conf.counter ?? 1.3 }, ev);
if (res.miss) {
ev.lines.push(`${c.name}はひらりと身をかわした！`);
ev.results.push({ id: c.id, miss: true });
} else b.damage(by, c, res.dmg, ev, { element: 'phys' });
} else if (kind === 'spell') {
const e = a ? prim(a) : {};
if ((e.type === 'magic' || e.type === 'gather' || e.type === 'deduce') && Array.isArray(e.base) && FOES.has(a.target)) {

ev.lines.push(`しかし${A}の目が光り、呪文を跳ね返した！`);
const k = conf.bounce ?? 0.6;
const pow = jobPower(c.penChar, cmd.id);
const res = b.calcMagic(c, c, { ...e, type: 'magic', base: e.base.map((v) => Math.max(1, Math.round(v * k))) }, pow);
const dmg = Math.min(res.dmg, Math.max(1, Math.round(c.maxHp * (conf.cap ?? 0.32))));
if (res.resisted || dmg <= 0) ev.lines.push(`${c.name}はダメージを受けない！`);
else b.damage(c, c, dmg, ev, { element: e.element });
} else ev.lines.push(`しかし呪文の力は、${A}の目にかき消された！`);
} else if (kind === 'heal') {
ev.lines.push(`しかし${A}の目が光り、回復の光を吸い込んでしまった！`);
} else {

c.defending = false;
ev.lines.push(`しかし${A}は、守りのすきを見抜いていた！`);
b.applyDebuff(by, c, { stat: 'def', mult: 0.75, chance: 1 }, ev);
}
ev.upd.push(c, by);
return true;
}


export function towerKill(b, t, ev) {
gaiaKill(b, t, ev);
noctoKill(b, t, ev);
earthKill(b, t, ev);
finalKill(b, t, ev);
tokei6Kill(b, t, ev);
c7Kill(b, t, ev);
if (t.side !== 'enemy' || !confOf(t)) return;
for (const x of b.allies) {
if (x.foresee?.by !== t.id) continue;
delete x.foresee;
if (ev) ev.upd.push(x);
}
}




export function towerPlan(b, c, decide) {
if (c.side !== 'ally') return null;

const gp = gaiaPlan(b, c, decide);
if (gp) return gp;

const np = noctoPlan(b, c, decide);
if (np) return np;

const ep = earthPlan(b, c);
if (ep) return ep;

const flp = finalPlan(b, c);
if (flp) return flp;

const pp = phantomPlan(b, c, decide);
if (pp) return pp;

const c6p = ch6Plan(b, c, decide);
if (c6p) return c6p;
if (b.knowsArgos && c.foresee?.kind !== 'guard') {
const mine = 100 / atbRate(c);
const j = b.aliveEnemies().find((e) => e.telegraph === JUDGE);
if (j && (100 - j.atb) / atbRate(j) <= mine) return { type: 'defend' };
}
if (!c.foresee || b.argosNaive || b.fsInner) return null;
let cmd;
b.fsInner = true;
try {
cmd = decide(b, c);
} finally {
b.fsInner = false;
}
if (actKind(cmd) !== c.foresee.kind) return cmd;
return dodgeCmd(b, c, c.foresee.kind);
}


export function dodgeCmd(b, c, kind) {
const foes = b.aliveEnemies();
const boss = foes.find((f) => f.boss) || foes.slice().sort((x, y) => y.hp - x.hp)[0];
if (!boss) return { type: 'defend' };
const opts = [];
if (kind !== 'phys') {
const r = b.calcPhys(c, boss, { mult: 1 }, 1, 'phys', true);
opts.push({ cmd: { type: 'attack', target: boss.id }, score: r.dmg * r.hit });
}
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || c.autoOff?.includes(id) || a.noAuto || !canUse(b, c, id)) continue;
const k = actKind({ type: 'ability', id });
if (k === kind) continue;
const e = prim(a);
const pow = jobPower(c.penChar, id);
if (k === 'spell' && e.type === 'magic' && FOES.has(a.target)) {
const n = a.target === 'enemies' ? foes.length : a.target === 'group' ? foes.filter((f) => f.species === boss.species).length : 1;
opts.push({ cmd: { type: 'ability', id, target: boss.id }, score: b.calcMagic(c, boss, e, pow, true).dmg * Math.min(n, 2) / (1 + mpCost(c.penChar, id) * 0.02) });
}
if (k === 'heal' && e.type === 'heal') {
const hurt = b.aliveAllies().filter((x) => x.hp / x.maxHp < 0.5).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp);
if (!hurt.length) continue;
if (a.target === 'ally') opts.push({ cmd: { type: 'ability', id, target: hurt[0].id }, score: 9999 - mpCost(c.penChar, id) });
else if (a.target === 'allies' && hurt.length >= 2) opts.push({ cmd: { type: 'ability', id }, score: 9998 });
}
}
opts.sort((x, y) => y.score - x.score);
if (opts[0] && opts[0].score > 0) return opts[0].cmd;
return kind === 'guard' ? { type: 'attack', target: boss.id } : { type: 'defend' };
}



export function towerPub(c) {
return c.side === 'ally' ? { foresee: c.foresee?.kind || null, ...noctoPub(c), ...earthPub(c), ...finalPub(c) } : { ...gaiaPub(c), ...noctoPub(c), ...earthPub(c), ...finalPub(c), ...phantomPub(c), ...ch6Pub(c) };
}
