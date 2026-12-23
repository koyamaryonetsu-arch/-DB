
import { ABILITIES, isAttackSpell, isSwordSkill } from './data/abilities.js?v=920969a41edb';

import { deduceElement } from './data/abilities-jobs6.js?v=920969a41edb';
import { mpCost, jobPower, weaponOk, comboAllowed } from './stats.js?v=920969a41edb';
import { skillMods } from './skill-tier.js?v=920969a41edb';

import { powScaleFor } from './pow-scale.js?v=920969a41edb';

import { mirageAction, mirrorPlan } from './battle-ch4.js?v=920969a41edb';

import { burrowSurface, burrowPlan } from './battle-ch4.js?v=920969a41edb';

import { templeAction, templeCond, templePlan, templeAdjust, veilBolt, waveIgnored } from './battle-temple.js?v=920969a41edb';
import { labPlan, labIgnored } from './battle-lab.js?v=920969a41edb';

import { towerCond, towerPlan } from './battle-ch5.js?v=920969a41edb';

import { noctoAction } from './battle-nocto.js?v=920969a41edb';

import { earthAction, reachPlan } from './battle-earth.js?v=920969a41edb';

import { finalAction } from './battle-final.js?v=920969a41edb';

import { arenaPlan, arenaAdjust } from './battle-arena.js?v=920969a41edb';

import { tokeiQuiet } from './battle-tokei.js?v=920969a41edb';

import { r82aPlan } from './battle-r82a.js?v=920969a41edb';

import { r82bPlan, tamaBlock } from './battle-r82b.js?v=920969a41edb';

import { r83bPlan, r83bSeal } from './battle-r83b.js?v=920969a41edb';

import { r83aPlan } from './battle-r83a.js?v=920969a41edb';

import { r84bPlan } from './battle-r84b.js?v=920969a41edb';

import { r84aPlan, r84aAdjust, reiOk } from './battle-r84a.js?v=920969a41edb';

import { r85bPlan } from './battle-r85b.js?v=920969a41edb';

import { r85aPlan, r85aLocked } from './battle-r85a.js?v=920969a41edb';

import { r86bPlan } from './battle-r86b.js?v=920969a41edb';

import { r86aPlan } from './battle-r86a.js?v=920969a41edb';

import { kizunaPlan } from './battle-kizuna.js?v=920969a41edb';

import { r88mPlan } from './battle-r88m.js?v=920969a41edb';

import { BOSS_HINTS } from './data/boss-hints.js?v=920969a41edb';
import { FIXED_ENCOUNTERS } from './data/encounters.js?v=920969a41edb';


















export const TACTICS = {
balanced: { name: 'バッチリがんばれ', desc: 'よく効く技で戦う。HP5わり以下で回復。強くする技などはボス戦で大事な物が切れた時だけ', mode: 'balanced', healAt: 0.5, mpWeight: 0.04, costK: 3, hardMp: true, support: 'few' },
aggressive: { name: 'ガンガンいこうぜ', desc: '回復も強くする技も使わない。一番大きなダメージの攻撃だけ（弱点もねらう）', mode: 'aggressive', healAt: 0, mpWeight: 0, support: 'none' },
heal: { name: 'いのちだいじに', desc: 'HPが9わり以下の仲間がいたら回復を先にする。ほかはバッチリがんばれと同じ', mode: 'heal', healAt: 0.9, mpWeight: 0.04, costK: 3, hardMp: true, support: 'few', healFirst: true },

variety: { name: 'いろいろやろうぜ', desc: '強くする技・弱くする技・ねむらせる技などもまぜて戦う。HP5わり以下で回復', mode: 'balanced', healAt: 0.5, mpWeight: 0.04, costK: 3, hardMp: true, support: 'many', buffs: true, debuffs: true },

savemp: { name: 'MPせつやく', desc: '十分に効く技の中で、MPが少ない技を使う。回復の分のMPは残す。ほかはバッチリと同じ', mode: 'savemp', healAt: 0.5, mpWeight: 0.04, support: 'few' },


manual: { name: 'めいれいさせろ', desc: '自分でコマンドを選ぶ（仲間だけ。オートの時はバッチリがんばれ）', mode: 'balanced', healAt: 0.5, mpWeight: 0.04, costK: 3, hardMp: true, support: 'few', manual: true },
};

export const LEGACY_TACTICS = {
balanced: { mode: 'legacy', healAt: 0.5, mpWeight: 0.04, buffs: true },
aggressive: { mode: 'legacy', healAt: 0.33, mpWeight: 0.015, buffs: false },
heal: { mode: 'legacy', healAt: 0.68, mpWeight: 0.05, buffs: true },
nomp: { mode: 'legacy', healAt: 0.4, mpWeight: 0.5, buffs: false },
};











export const SAVEMP = { reserveRate: 0.25, reserveCap: 0.5, pace: 0.7, enough: 0.8, easyEnough: 0.5 };

const escHtml = (t) => String(t ?? '').replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
export function tacticsItemHtml(x) {
return `${escHtml(x.name)}<span class="tac-desc" style="display:block;font-size:0.72em;line-height:1.35;opacity:0.82;white-space:normal">${escHtml(x.desc)}</span>`;
}

export const isTactic = (k) => typeof k === 'string' && Object.hasOwn(TACTICS, k);

export const TACTIC_ALIAS = Object.freeze({ nomp: 'savemp' });

export const normTactic = (k) => (typeof k === 'string' && Object.hasOwn(TACTIC_ALIAS, k) ? TACTIC_ALIAS[k] : k);

export function migrateTacticsAll(c) {
let n = 0;
const fix = (x) => {
if (!x || typeof x !== 'object') return;
const t = normTactic(x.tactics);
if (t !== x.tactics) {
x.tactics = t;
n++;
}
};
fix(c);
for (const e of [...(Array.isArray(c?.companions) ? c.companions : []), ...(Array.isArray(c?.storage) ? c.storage : [])]) fix(e?.char);
return n;
}


export function tacticsOf(c, b = null) {
if (c?.mirrorOf || c?.mimic) return (typeof c.tactics === 'string' && Object.hasOwn(LEGACY_TACTICS, c.tactics)) ? LEGACY_TACTICS[c.tactics] : LEGACY_TACTICS.balanced;
const k = normTactic(c?.tactics);
return isTactic(k) ? TACTICS[k] : TACTICS.balanced;
}






export const MECH_BOSS_KEYS = ['c9trio', 'c9trial', 'c9king', 'c9nazo', 'c9sand', 'c9mu', 'c10', 'c10b', 'c10c'];
let hintBossSp = null;
const hintBossSpecies = () => {
if (!hintBossSp) {
hintBossSp = new Set();
for (const id of Object.keys(BOSS_HINTS)) {
hintBossSp.add(id);
const sp = FIXED_ENCOUNTERS[id]?.group?.[0]?.[0];
if (sp) hintBossSp.add(sp);
}
}
return hintBossSp;
};
export function mechBoss(b) {
if (!b?.boss) return false;
if (b.mechBoss || b.tellAll || MECH_BOSS_KEYS.some((k) => !!b[k])) return true;
const sp = hintBossSpecies();
return b.enemies.some((e) => e.boss !== false && sp.has(e.species));
}


export function decideMonster(b, m) {

burrowSurface(b, m);

const forced = mirageAction(b, m);
if (forced) return forced;

const rh = m.decideHook?.(b, m);
if (rh) return rh;

const tf = templeAction(b, m);
if (tf) return tf;

const nf = noctoAction(b, m);
if (nf) return nf;

const ef = earthAction(b, m);
if (ef) return ef;

const ff = finalAction(b, m);
if (ff) return ff;
const foes = b.aliveAllies();
if (m.telegraph) {
const id = m.telegraph;
m.telegraph = null;
m.chant = null;

return { type: 'ability', id, target: pickFoe(b, foes)?.id, big: true };
}
const friends = b.aliveEnemies();
const cands = m.actions.filter((a) => {
if (a.limit && (m.used[a.id] || 0) >= a.limit) return false;
if (a.id !== 'attack') {
const ab = ABILITIES[a.id];
if (!ab) return false;
if (ab.kind !== 'monster' && (ab.mp || 0) > m.mp) return false;
if ((ab.kind === 'spell') && (m.status.silence || b.noSpells)) return false;
}
if (!a.cond) return true;

return (Array.isArray(a.cond) ? a.cond : [a.cond]).every((cond) => condOk(b, m, friends, cond));
});
const choice = cands.length ? b.rng.weighted(cands) : { id: 'attack' };
m.used[choice.id] = (m.used[choice.id] || 0) + 1;
m.recent.push(choice.id);
if (m.recent.length > 3) m.recent.shift();
if (choice.id === 'attack') return { type: 'attack', target: pickFoe(b, foes)?.id };
const ab = ABILITIES[choice.id];
let target;
if (ab.target === 'ally') {
target = friends.slice().sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]?.id;
} else if (ab.target === 'enemy' || ab.target === 'group') {
target = pickFoe(b, foes)?.id;
}
return { type: 'ability', id: choice.id, target };
}


function condOk(b, m, friends, cond) {
if (cond.startsWith('hpBelow:')) return m.hp / m.maxHp < parseFloat(cond.split(':')[1]);
if (cond === 'allyHurt') return friends.some((f) => f.hp / f.maxHp < 0.7);
if (cond === 'callHelp') return friends.length < 4 && (m.helpCalls || 0) < 2;
if (cond.startsWith('notRecent:')) return !m.recent.includes(cond.split(':')[1]);

if (cond.startsWith('t:')) return templeCond(b, m, cond.slice(2));

if (cond.startsWith('c5:')) return towerCond(b, m, cond.slice(3));

if (cond.startsWith('deadFriend:')) {
const sp = cond.split(':')[1];
return b.enemies.some((e) => e !== m && !e.alive && !e.fled && e.species === sp);
}
return true;
}


const FRONT_WEIGHT = [1.45, 1.15, 0.95, 0.8];
function pickFoe(b, foes) {
if (!foes.length) return null;
if (foes.length === 1 || foes[0].side !== 'ally') return b.rng.pick(foes);
const row = foes.slice().sort((x, y) => (x.slot ?? 0) - (y.slot ?? 0));
const ws = row.map((_, i) => FRONT_WEIGHT[Math.min(i, FRONT_WEIGHT.length - 1)]);
let r = b.rng.next() * ws.reduce((a, x) => a + x, 0);
for (let i = 0; i < row.length; i++) {
r -= ws[i];
if (r < 0) return row[i];
}
return row[row.length - 1];
}





export function decideAlly(b, c) {
const cmd = decideAllyCore(b, c);
const tac = tacticsOf(c, b);
if (tac.mode !== 'aggressive' || !isSupportCmd(cmd)) return cmd;
const foes = b.aliveEnemies().filter((f) => !(b.knowsMirage && f.clone) && !f.burrow);
return foes.length ? chooseAttack(b, c, tac, foes) : { type: 'defend' };
}

const SUPPORT_TYPES = new Set(['heal', 'revive', 'reviveAll', 'cure', 'mpHeal', 'regen', 'buff', 'debuff', 'status', 'dispel', 'charge', 'cover', 'veil', 'veilCharge', 'reflect', 'stance', 'overtime', 'atbSet']);
export function isSupportCmd(cmd) {
if (!cmd || cmd.type !== 'ability' || isAttackCmd(cmd)) return false;
const a = ABILITIES[cmd.id];
if (!a) return false;
const parts = a.effect?.type === 'multi' ? a.effect.parts || [] : [a.effect || {}];
return parts.some((p) => SUPPORT_TYPES.has(p?.type));
}

function decideAllyCore(b, c) {
const tac = tacticsOf(c, b);
const allies = b.aliveAllies();
const dead = b.allies.filter((x) => !x.alive && !x.fled);


const foes = b.aliveEnemies().filter((f) => !(b.knowsMirage && f.clone) && !f.burrow);

const bp = burrowPlan(b, c, foes);
if (bp) return bp;

const tp = templePlan(b, c, foes);
if (tp) return tp;

const lp = labPlan(b, c);
if (lp) return lp;

const arp = arenaPlan(b, c);
if (arp) return arp;

const fp = towerPlan(b, c, decideAlly);
if (fp) return fp;
if (!foes.length) return { type: 'defend' };

const paced = tac.mode === 'savemp';

c._r96floor = paced ? saveFloor(b, c) : null;
const mine = paced ? usable(b, c).filter((x) => saveOk(b, c, x.id)) : usable(b, c);




const atkOnly = tac.mode === 'aggressive';
const only = (cmd) => (atkOnly && cmd && !isAttackCmd(cmd) ? null : cmd);


const vb = veilBolt(b, c, foes, mine);
if (vb) return vb;


if (dead.length && !atkOnly) {
const revs = mine.filter(({ a }) => a.effect.type === 'revive');
const all = revs.find(({ a }) => a.target === 'deadAllies');
if (all && dead.length >= 2) return { type: 'ability', id: all.id };
const one = revs.filter(({ a }) => a.target === 'deadAlly').sort((x, y) => (y.a.effect.hpRatio || 0) - (x.a.effect.hpRatio || 0))[0];
if (one) return { type: 'ability', id: one.id, target: dead[0].id };
}


const oniSeal = only(r83bSeal(b, c, mine));
if (oniSeal) return oniSeal;


const healable = allies.filter((x) => !x.status?.rift);
const healCmd = atkOnly ? null : chooseHeal(b, c, tac, healable, mine, tac.healFirst ? Math.min(tac.healAt, HEAL_SOON) : tac.healAt);
if (healCmd) return healCmd;

const rp = only(reachPlan(b, c));
if (rp) return rp;


const cures = mine.filter(({ a }) => a.effect.type === 'cure');
const needs = (a, st) => a.effect.statuses.includes(st);
const stuck = allies.filter((a) => a !== c && (a.status.sleep || a.status.paralyze || a.status.confuse));
if (stuck.length && !atkOnly) {
const st = (x) => (x.status.sleep ? 'sleep' : x.status.paralyze ? 'paralyze' : 'confuse');
const allCure = cures.find(({ a }) => a.target === 'allies' && stuck.every((x) => needs(a, st(x))));
if (allCure && stuck.length >= 2) return { type: 'ability', id: allCure.id };
const one = cures.find(({ a }) => a.target === 'ally' && needs(a, st(stuck[0])));
if (one) return { type: 'ability', id: one.id, target: stuck[0].id };
if (allCure) return { type: 'ability', id: allCure.id };
}
const poisoned = atkOnly ? null : allies.find((a) => a.status.poison && a.hp / a.maxHp < 0.8);
if (poisoned && b.rng.chance(0.5)) {
const cure = cures.find(({ a }) => a.target === 'ally' && needs(a, 'poison'));
if (cure) return { type: 'ability', id: cure.id, target: poisoned.id };
}


if (b.knowsMirage) {
const mc = mirrorPlan(b);
if (mc) return mc;
}


const kz = only(kizunaPlan(b, c, foes, mine, allies, fightWeight(b)));
if (kz) return kz;


const r86a = only(r86aPlan(b, c, foes, mine, allies, fightWeight(b)));
if (r86a) return r86a;

const r88m = only(r88mPlan(b, c, foes, mine));
if (r88m) return r88m;

const r82 = only(r82aPlan(b, c, foes, mine, allies));
if (r82) return r82;

const r86b = only(r86bPlan(b, c, foes, mine, allies, fightWeight(b)));
if (r86b) return r86b;

const r83b = only(r83bPlan(b, c, foes, mine, allies, fightWeight(b).hard));
if (r83b) return r83b;

const r83 = only(r83aPlan(b, c, foes, mine, allies, fightWeight(b)));
if (r83) return r83;

const r84b = only(r84bPlan(b, c, foes, mine, allies, fightWeight(b)));
if (r84b) return r84b;

const r84 = only(r84aPlan(b, c, foes, mine, allies, fightWeight(b)));
if (r84) return r84;

const r85b = only(r85bPlan(b, c, foes, mine, allies, fightWeight(b)));
if (r85b) return r85b;

const r85a = only(r85aPlan(b, c, foes, mine, allies, fightWeight(b)));
if (r85a) return r85a;



const telegraphing = b.aliveEnemies().some((f) => f.telegraph && !(b.ignoreBurrow && f.burrow) && !waveIgnored(b, f) && !labIgnored(b, f));
if (telegraphing && !atkOnly && c.hp / c.maxHp < 0.6 && b.rng.chance(0.75)) return { type: 'defend' };


const quiet = tokeiQuiet(b);
const few = tac.support === 'few' && !!b.boss;
if (telegraphing && (tac.buffs || few) && !quiet) {
const guard = mine.find(({ a }) => a.target === 'allies' && prim(a).type === 'buff' && (prim(a).stats || [prim(a).stat]).includes('def'));
const need = allies.filter((x) => !x.buffs.def || (Number.isFinite(x.buffs.def.left) && x.buffs.def.left <= 1));
if (guard && need.length >= Math.ceil(allies.length / 2) && b.rng.chance(GUARD_BUFF_CHANCE)) return { type: 'ability', id: guard.id };
}


if (c.maxMp && c.mp / c.maxMp < 0.25 && !atkOnly) {
const mpUp = mine.find(({ a }) => a.effect.type === 'mpHeal' && a.target === 'self');
if (mpUp && b.rng.chance(0.6)) return { type: 'ability', id: mpUp.id };
}


const pumped = foes.filter((f) => Object.keys(f.buffs || {}).some((k) => k !== 'eva') || f.charge > 1);
if (pumped.length && !atkOnly && b.rng.chance(0.6)) {
const dis = mine.find(({ a }) => (a.effect.type === 'dispel' || a.effect.dispel) && ['enemy', 'group', 'enemies'].includes(a.target));
if (dis) return { type: 'ability', id: dis.id, target: pumped.sort((x, y) => (y.boss - x.boss))[0].id };
}

if (!atkOnly && allies.some((x) => Object.keys(x.debuffs || {}).length) && b.rng.chance(0.4)) {
const fix = mine.find(({ a }) => a.effect.type === 'dispel' && ['ally', 'allies'].includes(a.target));
if (fix) return { type: 'ability', id: fix.id, target: allies.find((x) => Object.keys(x.debuffs || {}).length)?.id };
}


const ybp = only(r82bPlan(b, c, foes, mine, fightWeight(b).hard));
if (ybp) return ybp;


const fw = fightWeight(b);
if (tac.buffs && fw.hard) {
const buff = chooseBuff(b, c, allies, mine, quiet);
if (buff) return buff;



const deb = tac.debuffs && !quiet && !b.boss && !b.noAutoDebuff ? chooseDebuff(b, c, foes, mine) : null;
if (deb) return deb;
}


if (few && !quiet) {
const key = chooseKeySupport(b, c, allies, foes, mine);
if (key) return key;
}

if (tac.buffs && !b.boss && foes.length >= 3 && fw.hard && fw.rounds >= FIGHT_STATUS_ROUNDS && b.rng.chance(0.2)) {
const st = mine.filter(({ a }) => a.effect.type === 'status' && ['enemies', 'group', 'enemy'].includes(a.target) && a.effect.status !== 'poison');

const st2 = tac.mode === 'legacy' ? st : st.filter(({ a }) => foes.some((f) => (f.resist?.[a.effect.status] ?? 1) > 0));
const t = foes.find((f) => !f.status.sleep && !f.status.confuse && !f.status.blind && !f.status.paralyze);
if (st2.length && t) {
const pick = st2.sort((x, y) => (y.a.target === 'enemies') - (x.a.target === 'enemies'))[0];
return { type: 'ability', id: pick.id, target: t.id };
}
}



if (tac.healFirst && tac.healAt > HEAL_SOON && lightHealer(b) === c) {
const late = chooseHeal(b, c, tac, healable, mine);
if (late) return late;
}


return chooseAttack(b, c, tac, foes);
}

export function canUse(b, c, id) {
const a = ABILITIES[id];
if (!a || !c.abilities.includes(id)) return false;
if (a.hidden) return false;
if ((a.kind === 'spell' || a.spellLike) && c.status.silence) return false;

if ((a.kind === 'spell' || a.spellLike || a.effect?.type === 'mahouken') && b?.noSpells) return false;
if (a.kind === 'combo' && c.side === 'ally' && c.penChar && !comboAllowed(c.penChar, id)) return false;
if (!weaponOk(a, c.weaponCat)) return false;

if (!reiOk(c, a)) return false;

if (tamaBlock(c, a)) return false;

if (r85aLocked(c, a)) return false;
return mpCost(c.penChar, id) <= c.mp;
}



const autoOk = (c, id) => !c.autoOff?.includes(id) && !ABILITIES[id]?.noAuto;


export const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || a.effect : a?.effect || {});



const ATTACK_TYPES = new Set(['phys', 'magic', 'drainHp', 'destroy', 'deduce']);
export function isAttackCmd(cmd) {
if (!cmd) return false;
if (cmd.type === 'attack' || cmd.type === 'mahouken') return true;
if (cmd.type !== 'ability') return false;
const a = ABILITIES[cmd.id];
if (!a) return false;
const t = prim(a).type;
return ATTACK_TYPES.has(t) || (t === 'random' && !!a.autoRandom);
}


function usable(b, c) {
const out = [];
for (const id of c.abilities || []) if (autoOk(c, id) && canUse(b, c, id)) out.push({ id, a: ABILITIES[id] });
return out;
}



function healAmount(c, x) {
const e = prim(x.a);
const [mn, mx] = e.base;
const base = ((mn + mx) / 2) * skillMods(c.penChar, x.id).healMul;
if (e.fixed) return base;
return base * powScaleFor(c, c.healPow, e);
}






export const HEAL_SOON = 0.8;

function lightHealer(b) {
const key = `${b.allyActs || 0}:${b.combatants.length}`;
if (b._r106heal?.key === key) return b._r106heal.who;
let who = null, pow = -1;
for (const a of b.aliveAllies()) {
if (!tacticsOf(a, b).healFirst || a.status?.silence) continue;
if (!(a.abilities || []).some((id) => ABILITIES[id] && prim(ABILITIES[id]).type === 'heal' && ['ally', 'allies'].includes(ABILITIES[id].target) && autoOk(a, id))) continue;
const p = a.healPow || 0;
if (p > pow) { pow = p; who = a; }
}
b._r106heal = { key, who };
return who;
}

function chooseHeal(b, c, tac, allies, mine, at = tac.healAt) {

const hurt = allies.filter((a) => (tac.mode === 'legacy' ? a.hp / a.maxHp < at : a.hp / a.maxHp <= at));
if (!hurt.length) return null;
const heals = mine.filter(({ a }) => prim(a).type === 'heal');
if (!heals.length) return null;
const mpw = (x) => 1 + mpCost(c.penChar, x.id) * tac.mpWeight;
const partyHeals = heals.filter(({ a }) => a.target === 'allies');
const group = tac.healFirst ? hurt.filter((a) => a.hp / a.maxHp <= HEAL_SOON) : hurt;
if (group.length >= 2 && partyHeals.length) {
const deficit = group.reduce((s, a) => s + (a.maxHp - a.hp), 0) / group.length;

const best = partyHeals.slice().sort((x, y) => Math.abs(healAmount(c, x) - deficit) * mpw(x) - Math.abs(healAmount(c, y) - deficit) * mpw(y))[0];
return { type: 'ability', id: best.id };
}
hurt.sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp);
const t = hurt[0];
const deficit = t.maxHp - t.hp;
const singles = heals.filter(({ a }) => a.target === 'ally' || (a.target === 'self' && t === c));
if (singles.length) {
const enough = singles.filter((x) => healAmount(c, x) >= deficit * 0.6);
const pool = enough.length ? enough : singles;
const pick = pool.slice().sort((x, y) => (enough.length ? mpCost(c.penChar, x.id) - mpCost(c.penChar, y.id) : healAmount(c, y) - healAmount(c, x)))[0];
return { type: 'ability', id: pick.id, target: t.id };
}


if (partyHeals.length && tac.healFirst) {
const enough = partyHeals.filter((x) => healAmount(c, x) >= deficit * 0.6);
const pick = enough.length ? enough.sort((x, y) => mpCost(c.penChar, x.id) - mpCost(c.penChar, y.id))[0] : partyHeals.slice().sort((x, y) => healAmount(c, y) - healAmount(c, x))[0];
return { type: 'ability', id: pick.id };
}
if (partyHeals.length && t.hp / t.maxHp < 0.35) return { type: 'ability', id: partyHeals[0].id };
return null;
}



export function mpReserve(c) {
if (!c?.maxMp) return 0;
const key = `${c.maxMp}:${(c.abilities || []).length}:${(c.autoOff || []).length}`;
if (c._r96res?.key === key) return c._r96res.v;
let rev = 0, heal = 0, healAmt = -1;
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || a.hidden || !autoOk(c, id)) continue;
const cost = mpCost(c.penChar, id);
if (a.effect?.type === 'revive' && a.target === 'deadAlly') rev = Math.max(rev, cost);
else if (prim(a).type === 'heal' && ['ally', 'allies'].includes(a.target)) {
const amt = healAmount(c, { id, a });
if (amt > healAmt) { healAmt = amt; heal = cost; }
}
}
const v = Math.min(c.maxMp * SAVEMP.reserveCap, Math.max(rev, heal, c.maxMp * SAVEMP.reserveRate));
c._r96res = { key, v };
return v;
}

function foeLeft(b) {
const foes = b.aliveEnemies();
const bosses = foes.filter((f) => f.boss);
const pool = bosses.length ? bosses : foes;
const max = pool.reduce((s, f) => s + (f.maxHp || 0), 0);
return max > 0 ? pool.reduce((s, f) => s + Math.max(0, f.hp), 0) / max : 0;
}

export function saveFloor(b, c) {
const R = mpReserve(c);
if (!c.maxMp || !fightWeight(b).hard) return R;
return R + Math.max(0, c.maxMp - R) * SAVEMP.pace * foeLeft(b);
}

const SAVE_FREE = new Set(['heal', 'revive', 'reviveAll', 'cure', 'mpHeal']);
function saveOk(b, c, id, extra = 0) {
const a = ABILITIES[id];
if (!a) return false;
if (SAVE_FREE.has(prim(a).type) || SAVE_FREE.has(a.effect?.type)) return true;
const cost = mpCost(c.penChar, id) + extra;
if (!cost) return true;
return c.mp - cost >= (c._r96floor ?? saveFloor(b, c)) - 1e-9;
}





export function savempPick(opts, nFoes, enough = SAVEMP.enough) {
if (!opts.length) return null;
const best = opts.reduce((m, o) => Math.max(m, o.final), 0);
if (!(best > 0)) return opts[0];
const cheap = (x, y) => x.mp - y.mp || y.final - x.final;
const pick = opts.filter((o) => o.final >= best * enough).sort(cheap)[0] || opts[0];
if ((pick.kill || 0) >= nFoes) return pick;

const fin = opts.filter((o) => !o.risky && (o.kill || 0) >= nFoes && o.final >= pick.final * 0.9).sort(cheap)[0];
return fin || pick;
}



export const DEBUFF_CHANCE = 0.06;
function chooseDebuff(b, c, foes, mine) {
const ok = (f, st) => !f.debuffs?.[st] && (f.resist?.debuff ?? 1) > 0 && f.hp / f.maxHp > 0.25;
for (const { id, a } of mine) {
if (prim(a).type !== 'debuff' || !['enemy', 'group', 'enemies'].includes(a.target)) continue;
const st = prim(a).stat;
const pool = foes.filter((f) => ok(f, st));
if (!pool.length) continue;
if (a.target === 'enemies' && pool.length < Math.ceil(foes.length / 2)) continue;
const t = pool.slice().sort((x, y) => (y.boss - x.boss) || (y.hp - x.hp))[0];
return b.rng.chance(DEBUFF_CHANCE) ? { type: 'ability', id, target: t.id } : null;
}
return null;
}







export const KEY_SUPPORT_CHANCE = 0.4;
const KEY_DEBUFF_ORDER = ['def', 'atk', 'mag', 'agi'];
function chooseKeySupport(b, c, allies, foes, mine) {
const rng = b.rng;
const stat = (a) => prim(a).stats || [prim(a).stat];
const buff = (a) => prim(a).type === 'buff';

const strong = (x, y) => (prim(y.a).mult || 1) - (prim(x.a).mult || 1);
const guard = mine.filter(({ a }) => buff(a) && a.target === 'allies' && stat(a).includes('def')).sort(strong)[0];
if (guard && allies.filter((x) => !x.buffs?.def).length >= Math.ceil(allies.length / 2) && rng.chance(KEY_SUPPORT_CHANCE)) return { type: 'ability', id: guard.id };
const guard1 = !guard && mine.filter(({ a }) => buff(a) && a.target === 'ally' && stat(a).includes('def')).sort(strong)[0];
if (guard1) {
const t = allies.filter((x) => !x.buffs?.def).sort((x, y) => x.dfn - y.dfn)[0];
if (t && rng.chance(KEY_SUPPORT_CHANCE)) return { type: 'ability', id: guard1.id, target: t.id };
}

const pumpAll = mine.find(({ a }) => buff(a) && a.target === 'allies' && stat(a).includes('atk'));
if (pumpAll && allies.filter((x) => !x.buffs?.atk).length >= Math.ceil(allies.length / 2) && rng.chance(KEY_SUPPORT_CHANCE)) return { type: 'ability', id: pumpAll.id };
const pump = mine.find(({ a }) => buff(a) && a.target === 'ally' && stat(a).includes('atk'));
if (pump) {
const t = allies.slice().sort((x, y) => y.atk - x.atk)[0];
if (t && !t.buffs?.atk && t.atk > 25 && rng.chance(KEY_SUPPORT_CHANCE)) return { type: 'ability', id: pump.id, target: t.id };
}

const pumpSelf = !pumpAll && !pump && mine.find(({ a }) => buff(a) && a.target === 'self' && stat(a).includes('atk'));
if (pumpSelf && !c.buffs?.atk && c.atk > 25 && rng.chance(KEY_SUPPORT_CHANCE)) return { type: 'ability', id: pumpSelf.id };

if (b.noAutoDebuff) return null;

const boss = strongestFoe(foes);
if (!boss || boss.hp / boss.maxHp <= 0.25 || (boss.resist?.debuff ?? 1) <= 0 || Object.keys(boss.debuffs || {}).length) return null;
for (const st of KEY_DEBUFF_ORDER) {
const d = mine.find(({ a }) => prim(a).type === 'debuff' && prim(a).stat === st && ['enemy', 'group', 'enemies'].includes(a.target));
if (d) return rng.chance(KEY_SUPPORT_CHANCE) ? { type: 'ability', id: d.id, target: boss.id } : null;
}
return null;
}




export const BUFF_CHANCE = { allies: 0.2, ally: 0.15, self: 0.12 };

export const GUARD_BUFF_CHANCE = 0.6;








export const FIGHT_HARD = { rounds: 30, threat: 0.165 };
export const FIGHT_STATUS_ROUNDS = 6;
export function fightWeight(b) {
const key = `${b.allyActs || 0}:${b.combatants.length}`;
if (b._fightW?.key === key) return b._fightW;
const allies = b.aliveAllies();
const foes = b.aliveEnemies().filter((f) => !f.burrow);
let dmg = 0, foeHp = 0, threat = 0, allyHp = 0;
for (const c of allies) {
allyHp += c.hp;
if (!foes.length) continue;
let sum = 0;
for (const f of foes) {
const r = b.calcPhys(c, f, { mult: 1 }, 1, 'phys', true);
sum += Math.max(r.dmg * r.hit, c.mag ? c.mag * 0.25 : 0);
}
dmg += sum / foes.length;
}
for (const f of foes) {
foeHp += f.hp;
if (!allies.length) continue;
let sum = 0;
for (const a of allies) {
const r = b.calcPhys(f, a, { mult: 1 }, 1, 'phys', true);

sum += Math.max(r.dmg * r.hit, (f.mag || 0) * 0.5);
}
threat += (sum / allies.length) * (f.turns || 1) * (f.dmgRate || 1);
}
const rounds = dmg > 0 ? foeHp / dmg : 99;
const t = allyHp > 0 ? threat / allyHp : 1;
const hard = !!b.boss || rounds >= FIGHT_HARD.rounds || t >= FIGHT_HARD.threat;
b._fightW = { key, rounds, threat: t, hard };
return b._fightW;
}


function chooseBuff(b, c, allies, mine, quiet = false) {
const rng = b.rng;
const buffs = quiet ? [] : mine.filter(({ a }) => prim(a).type === 'buff');
const stat = (a) => prim(a).stats || [prim(a).stat];

const regen = mine.filter(({ a }) => prim(a).type === 'regen');
for (const { id, a } of regen) {
const pool = allies.filter((x) => !x.regen && x.hp / x.maxHp < 0.85);
if (!pool.length || !rng.chance(0.35)) continue;
if (a.target === 'allies' && pool.length >= 2) return { type: 'ability', id };
if (a.target === 'ally') return { type: 'ability', id, target: pool.sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0].id };
if (a.target === 'self' && pool.includes(c)) return { type: 'ability', id };
}
const lacking = (x, a) => stat(a).some((st) => !x.buffs[st]);
for (const { id, a } of buffs.sort(() => rng.float(-1, 1))) {
if (a.target === 'allies') {
if (allies.filter((x) => lacking(x, a)).length >= Math.ceil(allies.length / 2) && rng.chance(BUFF_CHANCE.allies)) return { type: 'ability', id };
} else if (a.target === 'ally') {
const st = stat(a);
const pool = allies.filter((x) => lacking(x, a));
const t = st.includes('atk') ? pool.sort((x, y) => y.atk - x.atk)[0] : pool.sort((x, y) => x.dfn - y.dfn)[0];
if (t && rng.chance(BUFF_CHANCE.ally) && (!st.includes('atk') || t.atk > 25)) return { type: 'ability', id, target: t.id };
} else if (a.target === 'self') {
if (lacking(c, a) && rng.chance(BUFF_CHANCE.self)) return { type: 'ability', id };
}
}

const hurry = mine.find(({ a }) => a.target === 'allies' && (a.effect.type === 'multi' ? a.effect.parts || [] : [a.effect]).some((p) => p.type === 'atbSet' && p.add));

if (hurry && b.boss && !(quiet && prim(hurry.a).type === 'buff') && rng.chance(0.2)) return { type: 'ability', id: hurry.id };
const charge = mine.find(({ a }) => a.effect.type === 'charge');
if (charge && b.boss && c.charge <= 1 && rng.chance(0.25)) return { type: 'ability', id: charge.id };
return null;
}

function strongestFoe(foes) {
return foes.slice().sort((x, y) => (y.boss - x.boss) || (y.hp - x.hp))[0];
}



const countering = (t, b) => !b?.ignoreStance && t?.stance?.kind === 'counter';



const chanting = (t, b) => !b?.ignoreChant && !!t?.chant;




function chooseAttack(b, c, tac, foes) {
const opts = [];
const value = (t, dmg) => {
const eff = Math.min(dmg, t.hp);
const stop = chanting(t, b) ? Math.min(dmg, Math.max(0, t.chant.need - t.chant.dmg)) * 3 + 40 : 0;

return eff + (dmg >= t.hp ? 8 + t.atk / 3 : 0) + (t.boss ? eff * (b.focusBoss ? 1.2 : 0.2) : 0) + stop;
};

for (const t of foes) {
const plan = b.attackPlan ? b.attackPlan(c, t.id) : [{ t, mult: 1 }];
let kill = 0;
const score = plan.reduce((s, p) => {
const r = b.calcPhys(c, p.t, { mult: p.mult }, 1, 'phys', true);
if (r.dmg * r.hit >= p.t.hp) kill++;
return s + value(p.t, r.dmg * r.hit);
}, 0);

opts.push({ cmd: { type: 'attack', target: t.id }, score, mp: 0, risky: plan.some((p) => countering(p.t, b)), plain: true, kills: kill > 0, kill });
}
const save = tac.mode === 'savemp';
for (const id of c.abilities) {
const a = ABILITIES[id];
if (!a || !autoOk(c, id) || !canUse(b, c, id)) continue;

if (save && !saveOk(b, c, id)) continue;
const eff = prim(a);
if (eff.type !== 'phys' && eff.type !== 'magic' && eff.type !== 'drainHp' && eff.type !== 'destroy' && eff.type !== 'deduce' && !(eff.type === 'random' && a.autoRandom)) continue;
if (eff.recoil && c.hp / c.maxHp < 0.5) continue; // もろばぎりは HPが すくない ときは つかわない
const mp = mpCost(c.penChar, id);
const pow = jobPower(c.penChar, id);

if (eff.type === 'destroy') {
if (a.target !== 'enemy') continue;
for (const t of foes) {
let score, kill = 0;
if (t.boss || t.metal) {
const r = b.calcPhys(c, t, { mult: eff.bossMult || 2 }, pow, 'phys', true);
score = value(t, r.dmg * r.hit);
kill = r.dmg * r.hit >= t.hp ? 1 : 0;
} else score = value(t, t.hp) * (eff.chance ?? 0.7);
opts.push({ cmd: { type: 'ability', id, target: t.id }, score, mp, risky: (t.boss || t.metal) && countering(t, b), kill });
}
continue;
}



if (eff.type === 'random') {
const scores = [];
for (const o of (eff.options || []).map((x) => ABILITIES[x]).filter(Boolean)) {
const oe = prim(o);
if ((oe.type !== 'phys' && oe.type !== 'magic') || !['enemy', 'group', 'enemies'].includes(o.target)) continue;
const one = (t) => {
if (oe.type === 'magic') return value(t, b.calcMagic(c, t, oe, pow, true).dmg);
const r = b.calcPhys(c, t, oe, pow, oe.element || 'phys', true);
return value(t, r.dmg * r.hit * (oe.hits || 1));
};
const sum = foes.reduce((s2, t) => s2 + one(t), 0);
scores.push(o.target === 'enemies' ? sum : sum / foes.length);
}
if (scores.length) opts.push({ cmd: { type: 'ability', id }, score: scores.reduce((x, y) => x + y, 0) / scores.length, mp, risky: false });
continue;
}
const est = (t) => {

if (eff.type === 'deduce') return b.calcMagic(c, t, { ...eff, element: deduceElement(t) || undefined }, pow, true).dmg;
if (eff.type === 'phys' || eff.type === 'drainHp') {
const r = b.calcPhys(c, t, eff, pow, eff.element || 'phys', true);
return r.dmg * r.hit * (eff.hits || 1);
}
return b.calcMagic(c, t, eff, pow, true).dmg;
};
const phys = eff.type === 'phys' || eff.type === 'drainHp';
if (a.target === 'enemies') {
let total = 0, kill = 0;
if (eff.random) {

const per = foes.reduce((s, t) => s + est(t) / (eff.hits || 1), 0) / foes.length;
total = per * (eff.hits || 1);
} else {
for (const t of foes) {
const d = est(t);
total += value(t, d);
if (d >= t.hp) kill++;
}
}
opts.push({ cmd: { type: 'ability', id, target: foes[0].id }, score: total, mp, risky: phys && foes.some((t) => countering(t, b)), kill });
} else if (a.target === 'group') {
for (const t of foes) {
const grp = foes.filter((x) => x.species === t.species);
let total = 0, kill = 0;
for (const g of grp) {
const d = est(g);
total += value(g, d);
if (d >= g.hp) kill++;
}
opts.push({ cmd: { type: 'ability', id, target: t.id }, score: total, mp, risky: phys && grp.some((g) => countering(g, b)), kill });
}
} else if (a.target === 'enemy') {
for (const t of foes) {
const d = est(t);
opts.push({ cmd: { type: 'ability', id, target: t.id }, score: value(t, d), mp, risky: phys && countering(t, b), kill: d >= t.hp ? 1 : 0 });
}
}
}

if (c.abilities.includes('mahouken') && autoOk(c, 'mahouken') && weaponOk({ weapon: 'blade' }, c.weaponCat) && !c.status.silence && !b.noSpells) {
for (const sp of c.abilities.filter((id) => isAttackSpell(id) && autoOk(c, id))) {
for (const sk of c.abilities.filter((id) => isSwordSkill(id) && autoOk(c, id))) {
const mp = mpCost(c.penChar, sp) + mpCost(c.penChar, sk);
if (mp > c.mp) continue;
if (save && !saveOk(b, c, sk, mpCost(c.penChar, sp))) continue;
const spA = ABILITIES[sp], skA = ABILITIES[sk];
const spPow = jobPower(c.penChar, sp), skPow = jobPower(c.penChar, sk);
for (const t of foes) {
const r = b.calcPhys(c, t, { ...skA.effect, element: spA.effect.element }, skPow, spA.effect.element, true);
const m = b.calcMagic(c, t, spA.effect, spPow, true);
const d = r.dmg * r.hit + m.dmg * 0.6;
opts.push({ cmd: { type: 'mahouken', spell: sp, skill: sk, target: t.id }, score: value(t, d), mp, risky: countering(t, b), kill: d >= t.hp ? 1 : 0 });
}
}
}
}
const mpRatio = c.maxMp ? c.mp / c.maxMp : 0;
const easy = save && !fightWeight(b).hard;

const easyKill = easy && opts.some((o) => o.plain && o.kills && !o.risky);

const oldWay = tac.mode === 'legacy' || (tac.hardMp && fightWeight(b).hard);
for (const o of opts) {
let w;
if (oldWay) {

w = tac.mpWeight * (mpRatio < 0.3 ? 3 : 1);
o.final = o.score / (1 + o.mp * w * 10) * b.rng.float(0.9, 1.1) * (o.risky ? 0.05 : 1);
continue;
}

const frac = c.maxMp ? o.mp / c.maxMp : 0;
if (tac.mode === 'aggressive' || save) w = 0; // ガンガン: いちばん 大きな ダメージ（MP は 見ない）／MPせつやく: MP は 下の savempPick で 見る
else w = (tac.costK ?? 3) * (mpRatio < 0.3 ? 3 : 1); // バッチリがんばれ・いのちだいじに: ダメージ ÷ MP も 少し 見る

const jit = tac.mode === 'aggressive' || save ? b.rng.float(0.98, 1.02) : b.rng.float(0.9, 1.1);
o.final = o.score / (1 + frac * w) * jit * (o.risky ? 0.05 : 1) * (easyKill && o.plain && o.kills ? 3 : 1);
}

templeAdjust(b, c, opts);
arenaAdjust(b, c, opts);

r84aAdjust(b, c, opts, fightWeight(b));
opts.sort((x, y) => y.final - x.final);

if (save) {
const p = savempPick(opts, foes.length, easy ? SAVEMP.easyEnough : SAVEMP.enough);
if (p && p !== opts[0]) opts.unshift(...opts.splice(opts.indexOf(p), 1));
}


if (opts[0]?.risky && tac.mode !== 'aggressive') return { type: 'defend' };
return opts[0]?.cmd || { type: 'attack', target: foes[0].id };
}
