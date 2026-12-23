








import { makeRng } from './rng.js?v=bcf5f347c9f8';

import { colorMon } from './data/variants.js?v=bcf5f347c9f8';
import { ABILITIES, ELEMENT_ORDER, ELEMENT_NAMES } from './data/abilities.js?v=bcf5f347c9f8';

import { favCap } from './favorites.js?v=bcf5f347c9f8';

import { deduceElement } from './data/abilities-jobs6.js?v=bcf5f347c9f8';
import { HIRAMEKI, hiraChance, hiraRatio } from './data/hirameki.js?v=bcf5f347c9f8';
import { hiraSoonOf } from './hira-soon.js?v=bcf5f347c9f8';

import { actLock, flowOk, flowSteps, liveFight, keepGauge, startTurn, takeKeep, queueAt, foeRest, foeTurn, foeActs } from './battle-pace.js?v=bcf5f347c9f8';
import { optionsFor, validateDual, startDual, checkWaits, waitStillOk, fireWait, endWait, releasePartners, answerDual, endInvite, performDual, partnersOf, dualHurt, dualRecharged } from './battle-dual.js?v=bcf5f347c9f8';
import { MONSTERS } from './data/monsters.js?v=bcf5f347c9f8';

import { eraOn, eraScale } from './data/era-r110.js?v=bcf5f347c9f8';
import { ITEMS } from './data/items.js?v=bcf5f347c9f8';
import { JOBS } from './data/jobs.js?v=bcf5f347c9f8';
import { computeStats, learnedAbilities, jobPower, mpCost, weaponOk, comboAllowed, hiraAllowed, battleAbilityOk } from './stats.js?v=bcf5f347c9f8';

import { SPELL_CRIT_MULT } from './job-bonus.js?v=bcf5f347c9f8';
import { decideMonster, decideAlly, normTactic } from './ai.js?v=bcf5f347c9f8';
import { ENEMY_RATES, strengthenEnemy } from './data/difficulty.js?v=bcf5f347c9f8';

import { setupMirage, mirageHit, mirageVanish, mirageDown, mirageSync, mirageRemake, ch4ItemCheck, ch4UseItem, mirrorSnap } from './battle-ch4.js?v=bcf5f347c9f8';
import { gearFxActor, gearAfterAttack, gearRegen, gearCounterNote, gearUseCheck, gearUse, attackMods, atkWkOf } from './battle-gearfx.js?v=bcf5f347c9f8';

import { reachFor, falloffCat, multiAttackLine, applyPartySets } from './battle-r88.js?v=bcf5f347c9f8';

import { r88Endure, r88BattleStart, r88ActEnd, r88StatusBlock } from './battle-r88.js?v=bcf5f347c9f8';

import { burrowStart, burrowWarn, burrowBlock, hiddenFrom } from './battle-ch4.js?v=bcf5f347c9f8';
import { shownEquipKey } from './look-equip.js?v=bcf5f347c9f8';

import { setupTemple, templeTurnStart, prisonTurn, reflectSpell, templeEffect, templeEst, templeDamage, templeKill, templePub, templeSnap } from './battle-temple.js?v=bcf5f347c9f8';

import { towerTurnStart, foreseeCheck, towerEffect, towerKill, towerPub } from './battle-ch5.js?v=bcf5f347c9f8';

import { setupGaia, gaiaDamage } from './battle-gaia.js?v=bcf5f347c9f8';

import { setupNocto, noctoDamage } from './battle-nocto.js?v=bcf5f347c9f8';

import { setupEarth, earthDamage, earthStop, riftTurn, reachOk, reach } from './battle-earth.js?v=bcf5f347c9f8';

import { setupFinal, finalDamage, finalPhase, finalCmdOk, finalCmd, aloneBlock } from './battle-final.js?v=bcf5f347c9f8';

import { setupPhantom, phantomDamage, phantomEst } from './battle-phantom.js?v=bcf5f347c9f8';

import { setupCh6, ch6Damage } from './battle-ch6.js?v=bcf5f347c9f8';

import { tokei6Phase } from './battle-tokei6.js?v=bcf5f347c9f8';

import { classmateMult } from './battle-r33.js?v=bcf5f347c9f8';

import { phantomCEffect, phantomCDamage } from './battle-phantom-c.js?v=bcf5f347c9f8';
import { weatherMult, weatherTick, weatherSnap, skillWeather } from './battle-weather.js?v=bcf5f347c9f8';

import { goldGuard, r66cTurnStart } from './battle-r66c.js?v=bcf5f347c9f8';

import { setupArena, arenaDamage } from './battle-arena.js?v=bcf5f347c9f8';

import { abilityFor, isMasc, dualMasc } from './ability-label.js?v=bcf5f347c9f8';

import { axMarkEvent } from './ax-time.js?v=bcf5f347c9f8';
import { DUAL_TECHS } from './data/dual.js?v=bcf5f347c9f8';

import { BUFF_ACTS, renewLeft, leftOf, REGEN_SKILL, REGEN_BASE } from './buff-acts.js?v=bcf5f347c9f8';
export { BUFF_ACTS } from './buff-acts.js?v=bcf5f347c9f8';
import { bossDmgRate } from './data/boss-r38.js?v=bcf5f347c9f8';

import { skillMods, evMods } from './skill-tier.js?v=bcf5f347c9f8';

import { abilityTags, newFeat, BIG_HIT } from './data/phantom.js?v=bcf5f347c9f8';

import { phantomAPhys } from './battle-phantom-a.js?v=bcf5f347c9f8';

import { kiAbility, kiPub } from './battle-ki.js?v=bcf5f347c9f8';

import { r51bEffect, r51bPerform, r51bAfterCast, barrierDamage, kenkiCrit, kenkiMult, kenkiGain, r51bPub } from './battle-r51b.js?v=bcf5f347c9f8';

import { r66aMonPal } from './battle-r66a.js?v=bcf5f347c9f8';

import { genkiAct } from './battle-genki.js?v=bcf5f347c9f8';

import { r66e2Effect, cardPtMult } from './battle-r66e2.js?v=bcf5f347c9f8';

import { r82bPhys, r82bEffect, r82bTurnStart, r82bElement, r82bDamage, r82bPub, tamaBlock } from './battle-r82b.js?v=bcf5f347c9f8';
import { sameNameOff, offList } from './cmd-off.js?v=bcf5f347c9f8';

import { r82aTurnStart, r82aEffect, r82aPhysMult, r82aDamage, r82aResolve, r82aPub } from './battle-r82a.js?v=bcf5f347c9f8';

import { r83bTurnStart, r83bCover, r83bEffect, r83bPhysMult, r83bMagicMult, r83bDamage, r83bShieldCut, r83bPub } from './battle-r83b.js?v=bcf5f347c9f8';

import { r83aEffect, r83aTurnStart, r83aDamage, r83aBuffBlock, r83aSpeed, r83aPub } from './battle-r83a.js?v=bcf5f347c9f8';

import { r84bTurnStart, r84bPhys, r84bEffect, r84bPhysMult, r84bEva, r84bSpeed, r84bDamage, r84bResolve, r84bPub, r84bTaunt } from './battle-r84b.js?v=bcf5f347c9f8';

import { r84aPhys, r84aPhysMult, r84aEffect, r84aTurnStart, r84aRise, r84aPub, reiOk, reiReason } from './battle-r84a.js?v=bcf5f347c9f8';

import { r85bTurnStart, r85bEffect, r85bEva, r85bDamage, r85bCut, r85bFloor, r85bPub } from './battle-r85b.js?v=bcf5f347c9f8';

import { r85aLocked, r85aMagic, r85aEffect, r85aTurnStart, r85aAfter, r85aDamage, r85aPub, LOCK_REASON as R85A_LOCK } from './battle-r85a.js?v=bcf5f347c9f8';

import { c9aAfter, c9aPub, c9aSnap, c9aHealMul } from './battle-c9a.js?v=bcf5f347c9f8';

import { c9bEva } from './battle-c9b.js?v=bcf5f347c9f8';

import { c9dTaken, c9dIncap } from './battle-c9d.js?v=bcf5f347c9f8';

import { c10Stuck, c10aIncap, c10aTaken, c10aHealTo } from './battle-c10a.js?v=bcf5f347c9f8';

import { tellHold } from './battle-tell.js?v=bcf5f347c9f8';
import { isTalkEvent, talkBegin, talkAfter, talkHold, talkRead, talkJoin } from './battle-talk.js?v=bcf5f347c9f8';

import { r86bEffect, r86bMagic, r86bResolve, r86bPub } from './battle-r86b.js?v=bcf5f347c9f8';

import { r86aTurnStart, r86aCover, r86aEffect, r86aPhys, r86aElement, r86aPhysMult, r86aDamage, r86aMark, r86aCut, r86aStore, r86aResolve, r86aPub } from './battle-r86a.js?v=bcf5f347c9f8';

import { rivalSigEffect } from './battle-rival-fx-r88.js?v=bcf5f347c9f8';

import { r88mTurnStart, r88mEffect, r88mMark, r88mCut, r88mNote, r88mResolve, r88mPub } from './battle-r88m.js?v=bcf5f347c9f8';

import { r88dqEffect, r88MirrorSpell, r88dqAcc, r88dqAfterAttack } from './battle-r88-dq.js?v=bcf5f347c9f8';

import { r88frEffect, applyPairSets } from './battle-r88-fr.js?v=bcf5f347c9f8';

import { r88pkActEnd } from './battle-r88-pokemon.js?v=bcf5f347c9f8';

import { r88DodgeTake } from './battle-r88-g19.js?v=bcf5f347c9f8';

import { powScaleFor } from './pow-scale.js?v=bcf5f347c9f8';

import { typeMult, sceneMult, capScene, skillMark, wkToken, ATK_KEY, LUCK_CHANCE } from './skill-identity.js?v=bcf5f347c9f8';

import { hitMark, takeHitLead, mergeHits, shiftHits } from './battle-hits.js?v=bcf5f347c9f8';

import { stateR134Pub, chargeLine, chargeUsedLine, calcPhysCharge, chantIsSpell, chantWord, isBunshinName } from './battle-state-r134.js?v=bcf5f347c9f8';



export const DUAL_MIX = 0.5;

export { DUAL_POWER, DUAL_ASK_MS } from './battle-dual.js?v=bcf5f347c9f8';
const COMBO_WINDOW = 6000;
const LETTERS = 'ABCDEFGH';




export const BUFF_STACK = 2;


export function stackMult(base, lv) {
if (lv <= 1) return base;
return base >= 1 ? Math.min(1 + (base - 1) * lv, base + 0.5) : Math.max(0.25, 1 - (1 - base) * lv, base - 0.25);
}



export function stackBuff(map, st, base, left = BUFF_ACTS, n = 1) {
const cur = map[st];

const b0 = cur?.base ?? cur?.mult;
const keep = b0 !== undefined && (base >= 1 ? b0 >= base : b0 <= base);
const b = keep ? b0 : base;
const was = cur ? (cur.lv || 1) : 0;
const lv = Math.min(BUFF_STACK, was + n);

const rest = Number.isFinite(cur?.left) ? cur.left : 0;
map[st] = { mult: stackMult(b, lv), base: b, lv, left: Math.max(renewLeft(cur, left), rest) };
return { lv, max: was >= BUFF_STACK };
}



export function dualProxy(c, p) {
const proxy = Object.create(c);
const mix = (x, y) => Math.round(Math.max(x || 0, y || 0) + Math.min(x || 0, y || 0) * DUAL_MIX);

proxy.atk = mix(effAtk(c), effAtk(p));
proxy.mag = mix(c.mag, p.mag);
proxy.healPow = mix(c.healPow, p.healPow);
proxy.buffs = { ...c.buffs, atk: undefined };
proxy.debuffs = { ...c.debuffs, atk: undefined };
proxy.charge = 1;
return proxy;
}


export const BATTLE_SPEEDS = [0.6, 0.75, 0.85, 1, 1.25];
export const TEXT_SPEEDS = [0.55, 0.7, 0.8, 1, 1.25];
export const DEFAULT_BATTLE_SPEED = 0.85;
export const DEFAULT_TEXT_SPEED = 0.8;



export const waitOn = (bs) => (bs && bs.waitSet ? !!bs.wait : true);




export const familyFight = (list) => {
let n = 0;
for (const a of list || []) if (a.side === 'ally' && a.kind === 'player' && a.controller && !a.fled) n++;
return n >= 2;
};

export function normBattleSettings(bs = {}) {
const near = (list, v, d) => (Number.isFinite(v) ? list.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)) : d);
const v2 = bs.sv === 2;
return {
speed: v2 ? near(BATTLE_SPEEDS, bs.speed, DEFAULT_BATTLE_SPEED) : (bs.speed && bs.speed < 1 ? 0.75 : bs.speed > 1 ? 1.25 : DEFAULT_BATTLE_SPEED),
textSpeed: near(TEXT_SPEEDS, bs.textSpeed, DEFAULT_TEXT_SPEED),
};
}


export function enemyFixedScale(c) {
if (c?.side !== 'enemy' || !c.species) return 1;
return clamp(1 - 0.016 * ((c.lv || 1) - 4), 0.7, 1);
}



export function jbHealMul(c, ev) {
const a = c?.jb && ev?.ability && ev.id === c.id ? ABILITIES[ev.ability] : null;
if (!a) return 1;
return 1 + ((a.kind === 'spell' || a.spellLike ? c.jb.spellHeal : c.jb.skillHeal) || 0);
}

export function jbWeak(c, t, element) {
const w = c?.jb?.weak || 0;
if (!w || !element || element === 'phys' || c.side === t?.side || (t?.resist?.[element] ?? 1) < 1.2) return 1;
return 1 + w;
}

export function jbMpRegen(c) {
const r = c?.jb?.mpRegen || 0;
if (!r || !c.alive || c.side !== 'ally' || c.mp >= c.maxMp) return;
c.jbMp = (c.jbMp || 0) + c.maxMp * r;
const n = Math.floor(c.jbMp);
if (n <= 0) return;
c.jbMp -= n;
c.mp = Math.min(c.maxMp, c.mp + n);
}








export const ATB = { base: 3300, ref: 30, power: 0.17, buff: 0.72, head: 20, headMax: 12, boss: 0.7 };

export function agiFactor(agi) {
return Math.pow(Math.max(1, agi || 0) / ATB.ref, ATB.power);
}


export function speedMult(c) {
let m = c?.speed || 1;
if (c?.buffs?.agi) m *= 1 + (c.buffs.agi.mult - 1) * ATB.buff;
if (c?.debuffs?.agi) m *= 1 - (1 - c.debuffs.agi.mult) * ATB.buff;

m *= c?.tmul ?? 1;

m *= r83aSpeed(c);

m *= r84bSpeed(c);

m *= 1 + (c?.jb?.speed || 0);
return m;
}


export function fillTime(agi, mult = 1) {
return ATB.base / (agiFactor(agi) * mult);
}


export function atbRate(c) {
return 100 / fillTime(c.agi, speedMult(c));
}


export function turnSeconds(agi, battleSpeed = DEFAULT_BATTLE_SPEED) {
return fillTime(agi) / 1000 / (battleSpeed || 1);
}




export const WEAPON_REACH = { whip: 'group', boomerang: 'enemies' };
export const REACH_FALLOFF = {
whip: [1, 0.85, 0.7, 0.55, 0.45],
boomerang: [1, 0.8, 0.65, 0.5, 0.4],
};
export function attackReach(weaponCat) {
return WEAPON_REACH[weaponCat] || 'enemy';
}

export function reachFalloff(weaponCat, i) {
const f = REACH_FALLOFF[weaponCat];
return f ? f[Math.min(i, f.length - 1)] : 1;
}

const STATUS_NAMES = {
sleep: 'ねむり', paralyze: 'マヒ', confuse: '混乱', blind: 'マヌーサ', silence: 'マホトーン', poison: '毒', okashi: 'おかし', nobose: 'のぼせ', kinoko: 'きのこ',
};

export class Battle {
constructor(opts = {}) {
this.id = opts.id || 'b' + Math.floor(Math.random() * 1e9);
this.rng = opts.rng || makeRng();
this.hooks = opts.hooks || {};
this.time = 0; // たたかいの 時間（えんしゅつ中は すすまない）
this.lock = 0;
this.queue = [];
this.events = [];
this.combatants = [];

this.tried = new Set();
this.over = false;
this.result = null;
this.pendingEnd = null;
this.speed = opts.speed || 1;
this.textSpeed = opts.textSpeed || 1;
this.wait = !!opts.wait;

this.talkWait = !!opts.talkWait;
this.talk = null;
this.talkSeq = 0;
this.canFlee = opts.canFlee !== false;
this.boss = !!opts.boss;

this.noSpells = !!opts.noSpells;

this.dualUsed = new Set();
this.bg = opts.bg || 'grass';
this.bgm = opts.bgm || 'battle';
this.combo = { count: 0, actor: null, element: null, time: -99999 };
this.fleeBonus = 0;

this.invites = new Map();
this.inviteSeq = 0;
this.gaugeTimer = 0;
this.poisonTimer = 0;
this.killed = [];
this.fledEnemies = [];
this.nextId = 1;
this.turnCount = 0;

this.allyActs = 0;
this.preemptive = opts.preemptive || null;
for (const a of opts.allies || []) this.addAlly(a);
applyPartySets(this); // 第88回: そろい（パーティーで つけた 数）
applyPairSets(this); // 第88回 G17班: そろい rule 'pair'（つけた 2人だけ。battle-r88-fr.js）
r88BattleStart(this); // 第88回 G13班: 百味ビーンズ
this.enemyMod = opts.enemyMod || null; // 敵の 強さを かえる（宝の洞窟）

this.enemyRate = ENEMY_RATES.includes(opts.enemyRate) ? opts.enemyRate : 1;

this.eraOn = eraOn(this.allies, opts.enemies, MONSTERS, !!opts.boss);
this.addEnemies(opts.enemies || []);

this.bossDmg = bossDmgRate(opts.enemies);

setupTemple(this, opts);
setupGaia(this);
setupNocto(this);
setupEarth(this);
setupFinal(this);
setupArena(this);

setupMirage(this);

setupPhantom(this);

setupCh6(this);
this.initAtb();
}


addAlly(init) {
const c = allyFromCharacter(init.char, init);
c.id = 'a' + this.combatants.filter((x) => x.side === 'ally').length;
c.slot = this.combatants.filter((x) => x.side === 'ally').length;
this.combatants.push(c);
return c;
}


joinAlly(init) {
const c = this.addAlly(init);
c.atb = this.rng.float(0, 40);
talkJoin(this, c.controller); // 第105回: とちゅうから 来た 人は 今の 会話を 見て いない（待たない）
this.emit({ t: 'msg', lines: [`${c.name}がかけつけた！`], joined: [pub(c)], dur: 900 });
return c;
}



swapAlly(outId, init) {
const t = this.get(outId);
if (!t || t.side !== 'ally' || t.fled) return null;
this.queue = this.queue.filter((q) => q.id !== t.id);
Object.assign(t, { fled: true, out: true, ready: false, queued: false, defending: false, cover: null });
const c = this.addAlly(init);
c.slot = t.slot;
c.atb = this.rng.float(0, 40);
return c;
}

addEnemies(list) {

const counts = {};
for (const sp of list) counts[sp] = (counts[sp] || 0) + 1;
const used = {};
for (const e of this.combatants) if (e.side === 'enemy') used[e.species] = (used[e.species] || 0) + 1;
const added = [];
for (const sp of list) {
const m = enemyFromSpecies(sp);
if (this.enemyMod) this.enemyMod(m);
if (this.eraOn) eraScale(m);

if (m.dmgK && typeof m.dmgK === 'object') m.dmgK = dmgKFor(m.dmgK, this.allies);

if (m.spdK && typeof m.spdK === 'object') m.speed = (m.speed || 1) * dmgKFor(m.spdK, this.allies);

if (this.enemyRate > 1) strengthenEnemy(m, this.enemyRate);
const total = (counts[sp] || 0) + (used[sp] || 0);
const idx = used[sp] || 0;
used[sp] = idx + 1;
if (total > 1) {
m.letter = LETTERS[idx % LETTERS.length];
m.name = m.baseName + m.letter;
}
m.id = 'e' + (this.nextId++);
m.slot = this.combatants.filter((x) => x.side === 'enemy').length;
this.combatants.push(m);
added.push(m);
}

for (const sp of Object.keys(used)) {
const same = this.combatants.filter((x) => x.side === 'enemy' && x.species === sp);
if (same.length > 1) {
same.forEach((m, i) => {
if (!m.letter) {
m.letter = LETTERS[i % LETTERS.length];
m.name = m.baseName + m.letter;
}
});
}
}
return added;
}

initAtb() {
for (const c of this.combatants) {

c.atb = this.rng.float(0, 35) + clamp(ATB.head * (agiFactor(effAgi(c)) - 0.8), 0, ATB.headMax);
if (this.preemptive === 'ally' && c.side === 'ally') c.atb = 100;
if (this.preemptive === 'enemy' && c.side === 'enemy') c.atb = 100;
if (c.atb >= 100) c.atb = 99.9;
}
}


get allies() { return this.combatants.filter((c) => c.side === 'ally' && !c.fled); }
get enemies() { return this.combatants.filter((c) => c.side === 'enemy' && !c.fled); }
aliveAllies() { return this.allies.filter((c) => c.alive); }
aliveEnemies() { return this.enemies.filter((c) => c.alive); }
get(id) { return this.combatants.find((c) => c.id === id); }
humans() { return this.allies.filter((c) => c.controller && !c.auto); }


family() { return familyFight(this.allies); }

waitNow() { return this.wait && !this.family(); }


axMark(c, ev) {
if (!ev.fx) return null;
const masc = ev.dual ? dualMasc(DUAL_TECHS[ev.dual.id], (ev.dual.m || [ev.dual.a, ev.dual.b]).map((id) => this.get(id))) : isMasc(c);
return axMarkEvent(ev, c, { masc, used: this.axUsed || (this.axUsed = new Set()), speed: this.speed });
}


emit(ev) {


if (ev.hitMarks || ev.hitLead !== undefined) mergeHits(ev);
if (ev.t === 'act' || ev.t === 'msg') {
if (isTalkEvent(ev, this)) talkBegin(this, ev);
else {
if (ev.talk === false) delete ev.talk;
talkAfter(this);
}
}
this.events.push(ev);
}

talkRead(who, seq) { talkRead(this, who, seq); }
flush() {
const e = this.events;
this.events = [];
return e;
}


tick(dtReal) {
if (this.over) return this.flush();

if (this.talk && talkHold(this)) return this.flush();
const dt = dtReal * this.speed;

if (this.invites.size) {
for (const inv of [...this.invites.values()]) {
inv.remaining -= dtReal;
if (inv.remaining <= 0) this.endInvite(inv, '時間切れ');
}
}
if (this.lock > 0) {
this.lock -= dtReal;
if (this.lock > 0) return this.flush();
this.lock = 0;
}
if (this.pendingEnd) {
this.endBattle(this.pendingEnd);
return this.flush();
}
if (this.queue.length) {
this.executeNext();
return this.flush();
}


const fam = this.family();
const choosing = this.wait && !fam && this.humans().some((h) => h.alive && h.ready);




const hold = tellHold(this, dtReal, choosing, fam);
if (!choosing && !hold) {
this.advance(dt, false, dtReal);

for (let n = flowSteps(this); n > 0 && flowOk(this); n--) this.advance(dt);
}
else if (hold && fam && !this.tellAll) this.advance(dt, true);
this.gaugeTimer += dtReal;
if (this.gaugeTimer >= 200) {
this.gaugeTimer = 0;
this.emitGauges();
}
return this.flush();
}


pace(fxMs, lineMs, lines, min = 0) {
return Math.round(Math.max(min / this.speed, fxMs / this.speed + (lineMs * lines) / this.textSpeed));
}

emitGauges() {
const g = {};
for (const c of this.combatants) if (c.alive && !c.fled) g[c.id] = Math.round(c.atb * 10) / 10;

let k = null;
for (const c of this.combatants) if (c.keep > 0 && c.alive && !c.fled) (k || (k = {}))[c.id] = Math.round(c.keep);
this.emit(k ? { t: 'g', g, k } : { t: 'g', g });
}

advance(dt, hold = false, ms = 0) {
this.time += dt;


this.poisonTimer += dt;
if (this.poisonTimer >= 4000) {
this.poisonTimer = 0;
const lines = [];
const upd = [];
for (const c of this.combatants) {
if (!c.alive || !c.status.poison) continue;
const d = Math.max(1, Math.min(c.side === 'ally' ? 12 : 20, Math.floor(c.maxHp / 12)));
c.hp = Math.max(0, c.hp - d);
lines.push(c.side === 'ally' ? `${c.name}は毒で${d}のダメージを受けた！` : `${c.name}は毒で${d}のダメージ！`);
if (c.hp <= 0) lines.push(...this.kill(c));
upd.push(pub(c));
}
if (lines.length) {
this.emit({ t: 'msg', lines, upd, fx: { type: 'poison' } });
this.lock = this.pace(500, 300, lines.length);
this.checkEnd();
}
}


const live = ms > 0 && liveFight(this);
for (const c of this.combatants) {
if (live && c.ready && c.alive && !c.fled && !c.queued) keepGauge(this, c, dt, ms, atbRate(c));

if (!c.alive || c.fled || c.ready || c.queued || (c.waitDual && !c.waitDual.slow) || c.dualHold) continue;

if (hold && c.side === 'enemy') continue;
c.atb += atbRate(c) * dt;
if (c.atb >= 100) {
c.atb = 100;

if (foeRest(this, c)) continue;
startTurn(this, c);
if (dualRecharged(this, c)) continue;

if (c.dualTarget && this.fireWait(this.get(c.dualTarget), c)) continue;
this.onReady(c);
}
}

burrowWarn(this, pub);

this.checkWaits();
}

onReady(c) {
const acts = foeActs(this, c); // この 番に 動く 回数（職業クエストの ボスは、さいしょの 味方の 番までは 1回。battle-pace.js）
foeTurn(this, c);

if (c.status.sleep || c.status.paralyze || c.status.prison || c.status.rift || c.status.okashi || c10Stuck(c)) {
this.enqueue(c, { type: 'incapacitated' });
return;
}
if (c.side === 'enemy') {
for (let i = 0; i < acts; i++) this.enqueue(c, { type: 'ai' }, i === acts - 1);
return;
}
if (c.controller && !c.auto && !c.status.confuse) {
c.ready = true;
this.emit({ t: 'ready', id: c.id });
return;
}
this.enqueue(c, { type: 'ai' });
this.emit({ t: 'queued', id: c.id });
}

enqueue(c, cmd, last = true) {
const i = c.ready && c.controller && !c.auto ? queueAt(this, c) : this.queue.length;
c.queued = true;
c.ready = false;
this.queue.splice(i, 0, { id: c.id, cmd, last, at: this.time });
}


command(actorId, cmd, controller) {
const c = this.get(actorId);
if (!c || !c.alive || this.over) return { ok: false, reason: 'no' };
if (controller !== undefined && c.controller !== controller) return { ok: false, reason: 'notyours' };

if (cmd?.type === 'bondJoin') return { ok: false, reason: 'no' };
if (cmd?.type === 'dualAnswer') return this.answerDual(actorId, cmd);

if (cmd?.type === 'dualCancel') {
if (!c.waitDual) return { ok: false, reason: 'no' };
this.endWait(c, null);
return { ok: true };
}
if (!c.ready) return { ok: false, reason: 'notready' };
const v = this.validate(c, cmd);
if (!v.ok) return v;

if (c.inviting) {
const inv = this.invites.get(c.inviting);
if (inv) this.endInvite(inv, 'やめた');
}
if (cmd.type === 'dual') return this.startDual(c, cmd);

if (cmd.type === 'defend' && !c.foresee) {
c.ready = false;
c.atb = takeKeep(c);
c.defending = true;

const ev = { t: 'act', id: c.id, name: '防御', lines: [], upd: [], fx: { type: 'defend', actor: c.id } };
const held = this.heldEffects(c);
this.actStart(c, ev);

r83bTurnStart(this, c, ev);

r83aTurnStart(this, c, ev);

r84bTurnStart(this, c, ev);

r84aTurnStart(this, c, ev);

r85bTurnStart(this, c, ev);

r85aTurnStart(this, c, ev);

r86aTurnStart(this, c, ev);

r88mTurnStart(this, c, ev);
ev.lines.push(`${c.name}は身を守っている。`);
r85aAfter(this, c, ev);
this.lastCmd = cmd; // 第3部 第2章 第1幕: あつさ（battle-c10a.js）
c9aAfter(this, c, ev); // 第3部 第1章 第1幕: 星の子の ほのかな光
if (ev.postLines) ev.lines.push(...ev.postLines);
delete ev.postLines;
this.actEnd(c, held, ev);
ev.upd = [...new Set([c, ...ev.upd])].map((x) => (x.id ? pub(x) : x));
this.emit(ev);
return { ok: true };
}
this.enqueue(c, cmd);
this.emit({ t: 'queued', id: c.id });
return { ok: true };
}

setAuto(actorId, on) {
const c = this.get(actorId);
if (!c) return;
c.auto = !!on;
if (c.auto && c.inviting) {
const inv = this.invites.get(c.inviting);
if (inv) this.endInvite(inv, 'やめた');
}

if (c.auto && c.invited) this.answerDual(c.id, { invite: c.invited, ok: true });
if (c.auto && c.ready) {
c.ready = false;
this.onReady(c);
}
this.emit({ t: 'auto', id: c.id, auto: c.auto });
}


validate(c, cmd) {
if (!cmd || !cmd.type) return { ok: false, reason: 'bad' };
switch (cmd.type) {
case 'attack': case 'defend': return { ok: true };
case 'flee':
if (!this.canFlee) return { ok: false, reason: '逃げられない！' };
return { ok: true };
case 'ability': {
const a = ABILITIES[cmd.id];
if (!a || !c.abilities.includes(cmd.id)) return { ok: false, reason: 'まだ覚えていない' };
if (a.effect.type === 'mahouken') return { ok: false, reason: 'bad' };
if (a.kind === 'combo' && !comboAllowed(c.penChar, cmd.id)) return { ok: false, reason: '今の職業では使えない' };
if (!weaponOk(a, c.weaponCat)) return { ok: false, reason: '武器が合わない' };

if (!battleAbilityOk(c.penChar, cmd.id, c.weaponCat)) return { ok: false, reason: '戦いでは使えない' };
if (this.noSpells && spellSealed(a)) return { ok: false, reason: SEALED_REASON };

if (r85aLocked(c, a)) return { ok: false, reason: R85A_LOCK };
if (mpCost(c.penChar, cmd.id) > c.mp) return { ok: false, reason: 'MPが足りない' };

if (!reiOk(c, a)) return { ok: false, reason: reiReason(c, a) };

if (tamaBlock(c, a)) return { ok: false, reason: tamaBlock(c, a) };
return { ok: true };
}
case 'mahouken': {
if (!c.abilities.includes('mahouken')) return { ok: false, reason: 'まだ覚えていない' };
if (this.noSpells) return { ok: false, reason: SEALED_REASON };
if (!comboAllowed(c.penChar, 'mahouken')) return { ok: false, reason: '今の職業では使えない' };
const sp = ABILITIES[cmd.spell], sk = ABILITIES[cmd.skill];
if (!sp?.attackSpell || !sk?.sword || !c.abilities.includes(cmd.spell) || !c.abilities.includes(cmd.skill)) return { ok: false, reason: 'bad' };
if (!weaponOk({ weapon: 'blade' }, c.weaponCat)) return { ok: false, reason: '剣が必要' };
if (mpCost(c.penChar, cmd.spell) + mpCost(c.penChar, cmd.skill) > c.mp) return { ok: false, reason: 'MPが足りない' };
return { ok: true };
}
case 'item': {

const special = ch4ItemCheck(this, c, cmd.id) || gearUseCheck(this, c, cmd.id); // 第64回 ⑥c: 装備の「使う」効果
if (special) return special;
const it = ITEMS[cmd.id];
if (!it || it.type !== 'use' || !it.battle) return { ok: false, reason: '使えない' };
if (this.hooks.hasItem && !this.hooks.hasItem(c, cmd.id)) return { ok: false, reason: '持っていない' };
return { ok: true };
}
case 'dual': return validateDual(this, c, cmd);

case 'reach': return reachOk(this, c, cmd);

case 'call': case 'bond': return finalCmdOk(this, c, cmd);
default: return { ok: false, reason: 'bad' };
}
}


executeNext() {
const q = this.queue.shift();
const c = this.get(q.id);
if (!c || !c.alive || c.fled) {
if (c) c.queued = false;
if (q.cmd?.type === 'dual') this.releasePartners(q.cmd);
return;
}
if (q.last) {
c.queued = false;
c.defending = false;
}
let cmd = q.cmd;

if (cmd.type === 'incapacitated' && !c.status.sleep && !c.status.paralyze && !c.status.prison && !c.status.rift && !c.status.okashi && !c10Stuck(c)) {
if (c.controller && !c.auto) {
c.queued = false;
c.ready = true;
this.emit({ t: 'ready', id: c.id });
return;
}
cmd = { type: 'ai' };
}
const ev = { t: 'act', id: c.id, lines: [], upd: [], fx: null };
this.cur = ev;
this.turnCount++;


const actors = [c, ...(q.cmd?.type === 'dual' ? partnersOf(q.cmd).map((id) => this.get(id)).filter((x) => x && x !== c) : [])];
const held = actors.map((x) => this.heldEffects(x));
this.actStart(c, ev);

r82aTurnStart(this, c, ev);

r84bTurnStart(this, c, ev);

r85bTurnStart(this, c, ev);

r86aTurnStart(this, c, ev);

r88mTurnStart(this, c, ev);

if (c.stance) {
c.stance = null;
ev.lines.push(`${c.name}は、反撃の構えをといた。`);
ev.upd.push(c);
}

templeTurnStart(this, c, ev);
towerTurnStart(this, c, ev, cmd);

weatherTick(this, c, ev);

r66cTurnStart(this, c, ev);

r82bTurnStart(this, c, ev);

r83bTurnStart(this, c, ev);

r83aTurnStart(this, c, ev);

r84aTurnStart(this, c, ev);

r85aTurnStart(this, c, ev);
if (cmd.type === 'incapacitated') {
this.doIncapacitated(c, ev);
} else {
if (c.side === 'ally') this.allyActs++;

let confused = false;
if (c.status.confuse) {
const s = c.status.confuse;
s.turns--;
if (s.turns <= 0) {
delete c.status.confuse;
ev.lines.push(`${c.name}は正気にもどった！`);
} else {
confused = true;
ev.lines.push(`${c.name}は混乱している！`);
const pool = this.combatants.filter((x) => x.alive && x !== c && !x.fled && !hiddenFrom(c, x));
cmd = { type: 'attack', target: this.rng.pick(pool)?.id, confused: true };
}
}
if (!confused && cmd.type === 'ai') {
cmd = c.side === 'enemy' ? decideMonster(this, c) : decideAlly(this, c);

if (c.side === 'enemy') cmd = r84bTaunt(this, c, cmd);
}

const goof = !confused && c.side === 'ally' && cmd.type !== 'flee' && cmd.type !== 'dual' ? (JOBS[c.job]?.passive?.goof || 0) : 0;
if (goof && ABILITIES.js_asobu && this.rng.chance(goof)) {
ev.name = '遊ぶ';
ev.goof = true;
ev.lines.push(`${c.name}は遊んでいる！`);
this.applyAbility(c, ABILITIES.js_asobu, {}, ev, 1);
} else {
this.actCmd = cmd; // 第3部 第2章 第2幕: ねらった 相手（まぼろしの シロフクロウ。battle-c10b.js）
this.perform(c, cmd, ev);
}
this.resolveCounters(ev);

r88mResolve(this, ev);

r82aResolve(this, ev);

r86bResolve(this, ev);

r84bResolve(this, ev);

r86aResolve(this, ev);
this.tickStatus(c, 'blind', ev);
this.tickStatus(c, 'silence', ev);
}

r85aAfter(this, c, ev);
this.lastCmd = cmd; // 第3部 第2章 第1幕: あつさ（battle-c10a.js）
c9aAfter(this, c, ev); // 第3部 第1章 第1幕: 星の子の ほのかな光（battle-c9a.js）
if (ev.postLines) ev.lines.push(...ev.postLines);
delete ev.postLines;

actors.forEach((x, i) => { if (i === 0 || ev.dual?.m?.includes(x.id)) this.actEnd(x, held[i], ev); });

if (q.cmd?.type === 'dual' && !ev.dual) this.releasePartners(q.cmd);

if (c.side === 'enemy') this.combo = { count: 0, actor: null, element: null, time: -99999 };
if (q.last || ev.forceLast) {
c.queued = false;
c.atb = takeKeep(c, ev.atbAfter ?? 0);
}
if (c.mpRegen && c.alive && c.side === 'ally') c.mp = Math.min(c.maxMp, c.mp + c.mpRegen); // レア装備: 行動ごとの MP回復
jbMpRegen(c); // 第110回 P班: 職業レベルの ボーナスの 行動ごとの MP回復（最大MPの わりあい。job-bonus.js）
gearRegen(this, c, ev); // 第64回 ⑥c: れん金の いやし
r88ActEnd(this, c, ev); // 第88回 G13班: スーパースターの のこり
r88pkActEnd(this, c, ev); // 第88回 G16班: オボンのみ・いのちのたま（battle-r88-pokemon.js）
if (!ev.upd.includes(c)) ev.upd.push(c);
ev.upd = [...new Set(ev.upd)].map((x) => (x.id ? pub(x) : x));

this.axMark(c, ev);
const full = this.pace(450, 380, ev.lines.length, 900) + (ev.extraLock || 0) / this.speed;

this.lock = actLock(this, c, ev, full);
ev.dur = this.lock;
delete ev.extraLock;
delete ev.atbAfter;
delete ev.tier;
this.emit(ev);
this.cur = null;
this.checkEnd();

if (this.pendingEnd && this.lock < full) this.lock = ev.dur = full;
}

doIncapacitated(c, ev) {

if (c.status.prison) return prisonTurn(this, c, ev);

if (c.status.rift) return riftTurn(this, c, ev);

if (c.status.okashi && c9dIncap(this, c, ev)) return;

if (c10Stuck(c) && c10aIncap(this, c, ev)) return;
if (c.status.sleep) {
const s = c.status.sleep;
s.turns--;
if (s.turns <= 0) {
delete c.status.sleep;
ev.lines.push(`${c.name}は目を覚ました！`);
ev.atbAfter = 60;
} else ev.lines.push(`${c.name}はねむっている。`);
ev.name = 'ねむり';
ev.fx = { type: 'sleep', actor: c.id };
} else if (c.status.paralyze) {
const s = c.status.paralyze;
s.turns--;
if (s.turns <= 0) {
delete c.status.paralyze;
ev.lines.push(`${c.name}の体のしびれが取れた！`);
ev.atbAfter = 60;
} else ev.lines.push(`${c.name}は体がしびれて動けない！`);
ev.name = 'マヒ';
ev.fx = { type: 'paralyze', actor: c.id };
}
}

tickStatus(c, st, ev) {
const s = c.status[st];
if (!s || !c.alive) return;
s.turns--;
if (s.turns <= 0) {
delete c.status[st];
const msg = {
blind: `${c.name}のまぼろしが消えた！`,
silence: `${c.name}の呪文の封印が解けた！`,
}[st];
if (msg) ev.lines.push(msg);
}
}

perform(c, cmd, ev) {

if (foreseeCheck(this, c, cmd, ev)) return;

if (r51bPerform(this, c, cmd, ev)) return;

if (burrowBlock(this, c, cmd, ev)) return;

if (cmd.big && c.side === 'enemy') ev.big = true;
const cast = (tmpl, t) => tmpl.replaceAll('{a}', c.name).replaceAll('{t}', t ? t.name : '');
switch (cmd.type) {
case 'attack': {

if (c.side === 'ally' && !cmd.confused) {
this.countUse(c, '@atk');
const hid = this.rollHirameki(c, '@atk', cmd);
if (hid) {
this.doHirameki(c, hid, cmd, ev);
break;
}
}
ev.name = cmd.confused ? '混乱' : '攻撃';

if (c.side === 'ally' && !cmd.confused) ev.wk = ATK_KEY;

const reach = cmd.confused || c.side !== 'ally' ? 'enemy' : reachFor(c) || attackReach(c.weaponCat);
if (reach !== 'enemy') {
this.multiAttack(c, cmd, ev, reach);
break;
}
ev.lines.push(`${c.name}の攻撃！`);
const t = this.resolveTarget(c, 'enemy', cmd.target);
this.pushCoverMsg(ev);
if (!t) break;
ev.fx = { type: 'attack', actor: c.id, targets: [t.id], weapon: c.weaponCat, weaponId: c.weaponId || undefined, side: c.side };

const gm = attackMods(c, t);
const dmg = this.physHit(c, t, { mult: gm.mult, acc: r88dqAcc(c) }, ev, gm.element); // G15班: まじんのかなづちは 外れやすい
if (c.onHit && t.alive) this.tryStatus(c, t, { status: c.onHit.status, chance: c.onHit.chance, turns: [2, 3] }, ev, 1);
gearAfterAttack(this, c, t, dmg, ev, true); // 第64回 ⑥c: れん金の 効果（追撃・HP吸収・MP吸収）
r88dqAfterAttack(this, c, ev); // 第88回 G15班: 光魔のつえは 攻撃の たびに MPが へる
this.afterDamage(c, ev, 'phys');
break;
}
case 'defend': {
c.defending = true;
ev.lines.push(`${c.name}は身を守っている。`);
ev.fx = { type: 'defend', actor: c.id };
break;
}
case 'flee': {
if (!this.canFlee) {
ev.lines.push('しかし逃げられない！');
break;
}
const pa = avg(this.aliveAllies().map(effAgi));
const ea = avg(this.aliveEnemies().map(effAgi));
const chance = clamp(0.55 + (pa - ea) / 100 + this.fleeBonus, 0.25, 0.95);
ev.lines.push(`${c.name}たちは逃げ出した！`);
if (this.rng.chance(chance)) {
ev.fx = { type: 'flee' };
this.pendingEnd = { outcome: 'flee' };
} else {
this.fleeBonus += 0.12;
ev.lines.push('しかし回り込まれてしまった！');
}
break;
}
case 'item': this.useItem(c, cmd, ev); break;
case 'mahouken': this.doMahouken(c, cmd, ev); break;
case 'dual': this.performDual(c, cmd, ev); break;
case 'reach': reach(this, c, cmd, ev); break;
case 'call': case 'bond': finalCmd(this, c, cmd, ev); break;
case 'ability': {

const a = abilityFor(cmd.id, c);
if (!a) break;
ev.name = a.name;
ev.ability = cmd.id;
const isSpell = a.kind === 'spell' || a.spellLike;

const cost = c.side === 'ally' ? mpCost(c.penChar, cmd.id) : (a.kind === 'monster' ? 0 : (a.mp || 0));
const targets = this.targetsFor(c, a, cmd);
const firstTarget = ['enemy', 'group', 'ally', 'deadAlly'].includes(a.target) ? targets[0] : null;

if (c.side === 'ally' && !(isSpell && (c.status.silence || this.noSpells)) && cost <= c.mp) {
this.countUse(c, cmd.id);
const hid = this.rollHirameki(c, cmd.id, cmd);
if (hid) {
this.doHirameki(c, hid, cmd, ev);
break;
}
}

if (c.side === 'ally') ev.wk = cmd.id;
ev.lines.push(cast(a.cast || `{a}は${a.name}を使った！`, firstTarget));
this.pushCoverMsg(ev);
if (isSpell && this.noSpells) {
ev.lines.push('しかし呪文の力が、吸い込まれてしまった！');
ev.fx = { type: 'fizzle', actor: c.id };
break;
}
if (isSpell && c.status.silence) {
ev.lines.push('しかし呪文はふうじこめられている！');
ev.fx = { type: 'fizzle', actor: c.id };
break;
}
if (cost > c.mp) {
ev.lines.push('しかしMPが足りない！');
break;
}
c.mp -= cost;

if (c.side === 'ally') ev.tier = { by: c.id, ...skillMods(c.penChar, cmd.id) };
if (a.weapon && c.side === 'ally' && !weaponOk(a, c.weaponCat)) {
ev.lines.push('しかし武器が合わずうまくいかなかった！');
break;
}

const pen = { powMult: c.side === 'ally' ? jobPower(c.penChar, cmd.id) : 1 };

if (reflectSpell(this, c, a, cmd, ev, pen.powMult, targets)) break;

if (r88MirrorSpell(this, c, a, cmd, ev, pen.powMult, targets)) break;
const pow = pen.powMult * classmateMult(this, c);
this.applyAbility(c, a, cmd, ev, pow, targets);

this.idnRecoil(c, a, ev);

skillWeather(this, c, a, ev);

r51bAfterCast(this, c, a, ev, pow, (p) => this.applyAbility(c, a, cmd, ev, p, this.targetsFor(c, a, cmd)));
break;
}
default:
ev.lines.push(`${c.name}は様子を見ている。`);
}

if (c.side === 'ally') this.idnAfterAct(c, cmd.type === 'ability' ? cmd.id : `@${cmd.type}`);
}



idnOf(c, eff) {
return c?.side === 'ally' && eff?.idn && this.idnOff !== true ? eff.idn : null;
}

idnState(c) {
return { allyN: this.sideOf(c, true).filter((x) => x.alive && !x.fled).length };
}

idnScene(c, t, idn, opts = {}) {
if (this.idnOff === 'scene') return 1;
const mates = this.sideOf(c, true).filter((x) => x !== c && !x.fled);
const allyLow = mates.length ? Math.min(...mates.map((x) => (x.alive && x.maxHp > 0 ? x.hp / x.maxHp : 0))) : 1;
const k = this.combo;
const chainOn = !!(k?.actor && k.actor !== c.id && this.time - k.time <= COMBO_WINDOW);
const foes = this.sideOf(c, false).filter((x) => x.alive && !x.fled);
const s = { enemies: foes.length, allyLow };

if (idn.scene === 'omen') s.omen = foes.some((x) => x.telegraph);
if (idn.scene === 'alone') s.allyN = this.idnState(c).allyN;
if (idn.scene === 'party') s.families = new Set(this.sideOf(c, true).filter((x) => x.alive && !x.fled).map((x) => (x.monster || !JOBS[x.job] ? 'monster' : JOBS[x.job].family))).size;
const lucky = idn.scene === 'luck' && !opts.estimate && this.rng.chance(LUCK_CHANCE);
return sceneMult(s, c, t, idn, {
lucky,
...opts,
uses: c.idnUse?.[idn.key] || 0,
chain: c.idnLast === idn.key ? c.idnChain || 0 : 0,
first: !c.idnActed,
chainOn,
weatherUp: weatherMult(this, c.side, opts.element) > 1,
});
}

idnAfterAct(c, key) {
c.idnActed = true;
if (key && !key.startsWith('@')) {
c.idnUse = c.idnUse || {};
c.idnUse[key] = (c.idnUse[key] || 0) + 1;
}
c.idnChain = c.idnLast === key ? (c.idnChain || 0) + 1 : 1;
c.idnLast = key;
}

idnRecoil(c, a, ev) {
const parts = a.effect?.type === 'multi' ? a.effect.parts || [] : [a.effect];
const rc = parts.find((p) => p?.idn?.recoil)?.idn?.recoil;
if (!rc || c.side !== 'ally' || !c.alive || !(ev.dealt > 0)) return;
if (rc === 'slow') {
ev.atbAfter = Math.min(ev.atbAfter ?? 0, -40);
ev.lines.push(`${c.name}の体が、小さくなってしまった…（次の番がおそくなる）`);
} else if (rc === 'hurt') {
const d = Math.min(c.hp - 1, Math.max(1, Math.round(c.maxHp * 0.1)));
if (d <= 0) return;
c.hp -= d;
(ev.results = ev.results || []).push({ id: c.id, dmg: d });
ev.lines.push(`${c.name}の腕が痛む…${d}のダメージを受けた！`);
ev.upd.push(c);
}
}


noteWk(c, t, ev) {
if (!ev?.wk || c?.side !== 'ally' || c.id !== ev.id || t?.side !== 'enemy' || !t.species || t.clone) return 0;
const m = MONSTERS[t.species];
if (!m) return 0;
if (ev.wk !== ATK_KEY) {
const a = ABILITIES[ev.wk];
if (!a || !skillMark(a.effect, { resist: m.resist || {}, race: m.race, flying: !!m.flying, boss: !!t.boss })) return 0;
}
const tok = wkToken(t.species, ev.wk);
c.wkHit = c.wkHit || new Set();
if (c.wkHit.has(tok)) return 0;
c.wkHit.add(tok);
return 1;
}


multiAttack(c, cmd, ev, reach) {
ev.lines.push(multiAttackLine(c, reach));
const plan = this.attackPlan(c, cmd.target);
if (!plan.length) return;
ev.fx = { type: 'attack', actor: c.id, targets: plan.map((p) => p.t.id), weapon: c.weaponCat, weaponId: c.weaponId || undefined, side: c.side, reach };

const charge = c.charge || 1;
let used = false;
let dealt = 0;
for (const { t, mult } of plan) {
if (!t.alive) continue;
c.charge = charge;
const gm = attackMods(c, t);
dealt += this.physHit(c, t, { mult: mult * gm.mult }, ev, gm.element) || 0;
if (charge > 1 && c.charge === 1) used = true;
if (c.onHit && t.alive) this.tryStatus(c, t, { status: c.onHit.status, chance: c.onHit.chance, turns: [2, 3], quiet: true }, ev, 1);
}
c.charge = used ? 1 : charge;
gearAfterAttack(this, c, null, dealt, ev, false); // 第64回 ⑥c: HP吸収・MP吸収（追撃は 1体の 時だけ）
this.afterDamage(c, ev, 'phys');
}


attackPlan(c, wanted) {
const reach = c.side === 'ally' ? reachFor(c) || attackReach(c.weaponCat) : 'enemy';
const foes = this.sideOf(c, false).filter((x) => x.alive);
let list;
if (reach === 'enemies') list = foes;
else {
const t = this.peekTarget(c, 'enemy', wanted);
list = !t ? [] : reach === 'group' ? this.groupOf(c, t) : [t];
}
return list.map((t, i) => ({ t, mult: reach === 'enemy' ? 1 : reachFalloff(falloffCat(c, reach), i) }));
}


groupOf(c, t) {
const same = this.sideOf(c, false).filter((x) => x.alive && x !== t && x.species && x.species === t.species);
return [t, ...same];
}


peekTarget(c, kind, wanted) {
const t = this.get(wanted);
if (kind === 'deadAlly') {
const pool = this.sideOf(c, true).filter((x) => !x.alive && !x.fled);
return (t && pool.includes(t)) ? t : pool[0] || null;
}
const foes = kind === 'ally' ? this.sideOf(c, true).filter((x) => x.alive) : this.sideOf(c, false).filter((x) => x.alive);
if (t && foes.includes(t)) return t;
return foes.length ? this.rng.pick(foes) : null;
}

resolveTarget(c, kind, wanted) {
let t = this.peekTarget(c, kind, wanted);

const t0 = t;

if (t && (kind === 'enemy' || kind === 'group') && t.side === 'ally' && c.side === 'enemy') t = this.coverRedirect(t);

if (t && (kind === 'enemy' || kind === 'group') && t.side === 'ally' && c.side === 'enemy') t = r83bCover(this, c, t);

if (t && (kind === 'enemy' || kind === 'group') && t.side === 'ally' && c.side === 'enemy') t = r86aCover(this, c, t0, t);
return t;
}

coverRedirect(t) {
const cover = this.allies.find((x) => x.alive && x !== t && x.cover && (x.cover.target === 'all' || x.cover.target === t.id)
&& !x.status.sleep && !x.status.paralyze && !x.status.rift && !x.status.okashi && !c10Stuck(x));
if (cover) {
if (this.cur) this.cur.coverMsg = `${cover.name}が${t.name}をかばった！`;
return cover;
}
return t;
}

pushCoverMsg(ev) {
if (ev.coverMsg) {
ev.lines.push(ev.coverMsg);
delete ev.coverMsg;
}
}


sideOf(c, same) {
const side = same ? c.side : (c.side === 'ally' ? 'enemy' : 'ally');

return this.combatants.filter((x) => x.side === side && !x.fled && !hiddenFrom(c, x));
}

targetsFor(c, a, cmd) {
const kind = a.target;
if (kind === 'self') return [c];
if (kind === 'allies') return this.sideOf(c, true).filter((x) => x.alive);
if (kind === 'deadAllies') return this.sideOf(c, true).filter((x) => !x.alive && !x.fled);
if (kind === 'enemies') return this.sideOf(c, false).filter((x) => x.alive);
if (kind === 'ally' || kind === 'deadAlly') {
const t = this.peekTarget(c, kind, cmd.target);
return t ? [t] : [];
}
if (kind === 'group') {

if (c.side === 'enemy') return this.sideOf(c, false).filter((x) => x.alive);
const t = this.peekTarget(c, 'enemy', cmd.target);
if (!t) return [];
return this.groupOf(c, t);
}
const t = this.resolveTarget(c, 'enemy', cmd.target);
return t ? [t] : [];
}

applyAbility(c, a, cmd, ev, powMult, givenTargets) {

if (c.ki > 0) a = kiAbility(this, c, a, ev);
const eff = a.effect;

this.curCmd = cmd;
const targets = givenTargets || this.targetsFor(c, a, cmd);
this.pushCoverMsg(ev);
ev.fx = { type: 'ability', anim: a.anim, actor: c.id, targets: targets.map((t) => t.id), side: c.side, element: eff.element };
if (!targets.length && !['callHelp', 'flee', 'nothing', 'telegraph', 'stance', 'charge', 'escape', 'goldThrow', 'reviveAll', 'multi', 'mirage', 'burrow'].includes(eff.type)) {
ev.lines.push('しかし効果がなかった！');
return;
}
switch (eff.type) {
case 'phys': {
if (eff.monPal) { r66aMonPal(this, c, a, cmd, ev, powMult, targets); break; }

if (eff.yb) { r82bPhys(this, c, a, cmd, ev, powMult, targets); break; }

if (eff.r84b) { r84bPhys(this, c, a, cmd, ev, powMult, targets); break; }

if (eff.rei) { r84aPhys(this, c, a, cmd, ev, powMult, targets); break; }

if (eff.r86a) { r86aPhys(this, c, a, cmd, ev, powMult, targets); break; }
if (eff.crew || eff.ki || eff.dance || eff.will) { phantomAPhys(this, c, a, cmd, ev, powMult, targets); break; }
const hits = eff.hits || 1;
if (eff.random) {
for (let i = 0; i < hits; i++) {
const pool = this.sideOf(c, false).filter((x) => x.alive);
if (!pool.length) break;
this.physHit(c, this.rng.pick(pool), eff, ev, eff.element || 'phys', powMult);
}
} else {
for (const t of targets) {
for (let i = 0; i < hits; i++) {
if (!t.alive) break;
this.physHit(c, t, eff, ev, eff.element || 'phys', powMult);
}
if (eff.debuff && t.alive) this.applyDebuff(c, t, eff.debuff, ev, powMult);
if (eff.status && t.alive) this.tryStatus(c, t, eff.status, ev, powMult);
if (eff.dispel && t.alive) this.dispel(t, ev);
}
}
if (eff.atbAfter) ev.atbAfter = eff.atbAfter;

if (eff.steal && targets[0]) this.trySteal(c, targets[0], ev, eff.steal);

if (eff.points) this.givePoints(c, targets, eff, ev);

if (eff.recoil && ev.dealt > 0 && c.alive) {
const r = Math.max(1, Math.round(ev.dealt * eff.recoil));
c.hp = Math.max(0, c.hp - r);
ev.lines.push(`${c.name}も${r}のダメージを受けた！`);
ev.results = ev.results || [];
ev.results.push({ id: c.id, dmg: r });
if (c.hp <= 0) ev.lines.push(...this.kill(c));
ev.upd.push(c);
}
this.afterDamage(c, ev, eff.element || 'phys');
break;
}
case 'magic': {

if (eff.r83aHoshin) { r83aEffect(this, c, a, { ...eff, type: 'r83aHoshin' }, ev, targets, cmd, powMult); break; }

if (r86bMagic(this, c, a, cmd, ev, powMult, targets)) break;

if (r85aMagic(this, c, a, cmd, ev, powMult, targets)) break;
for (const t of targets) {
this.magicHit(c, t, eff, ev, powMult);
if (eff.status && t.alive) this.tryStatus(c, t, eff.status, ev, powMult);
if (eff.debuff && t.alive) this.applyDebuff(c, t, eff.debuff, ev, powMult);
if (eff.dispel && t.alive) this.dispel(t, ev);
}
this.afterDamage(c, ev, eff.element);
break;
}
case 'mpHeal': {
for (const t of targets) {
if (!t.alive) continue;
const d = Math.min(t.maxMp - t.mp, this.rng.int(eff.base[0], eff.base[1]));
t.mp += d;
ev.lines.push(d > 0 ? `${t.name}のMPが${d}回復した！` : `${t.name}のMPは満タンだ。`);
ev.upd.push(t);
}
break;
}
case 'random': {

const pick = this.rng.pick(eff.options || []);
const sub = ABILITIES[pick];
if (!sub) break;
ev.sub = sub.name;
ev.lines.push(sub.cast.replaceAll('{a}', c.name));
this.applyAbility(c, sub, { ...cmd, target: undefined }, ev, powMult);
break;
}
case 'heal': {
for (const t of targets) this.heal(c, t, eff, ev, powMult);
break;
}
case 'revive': {
for (const t of targets) {
if (t.alive) {
ev.lines.push(`しかし${t.name}は死んでいない！`);
continue;
}
t.alive = true;

t.hp = Math.max(1, Math.min(t.maxHp, Math.round(t.maxHp * (eff.hpRatio || 0.25) * (0.5 + powMult / 2) * evMods(c, ev).healMul * (1 + (c.jb?.revive || 0)))));
t.atb = 0;
t.status = {};
ev.lines.push(`なんと${t.name}が生き返った！`);
ev.upd.push(t);
}
break;
}
case 'buff': {
for (const t of targets) this.applyBuff(c, t, eff, ev, powMult);
break;
}
case 'debuff': {
for (const t of targets) this.applyDebuff(c, t, eff, ev, powMult);
break;
}
case 'status': {

for (const t of targets) {
this.tryStatus(c, t, eff, ev, powMult);
if (eff.also && t.alive) this.tryStatus(c, t, eff.also, ev, powMult);
}
break;
}
case 'cure': {
for (const t of targets) {
let any = false;
for (const st of eff.statuses) {
if (t.status[st]) {
delete t.status[st];
any = true;
ev.lines.push(`${t.name}の${STATUS_NAMES[st]}が治った！`);
}
}

if (!any && targets.length === 1 && !ev.inMulti) ev.lines.push('しかし何も起こらなかった！');
ev.upd.push(t);
}
break;
}
case 'charge': {

if (r83aBuffBlock(this, c, c, ev)) break;
const chgWas = c.charge || 1;
c.charge = Math.max(c.charge || 1, eff.mult);

chargeLine(c, chgWas, ev, eff.mult);

if (eff.hpCost && c.hp > 1) {
const d = Math.min(c.hp - 1, Math.max(1, Math.round(c.maxHp * eff.hpCost)));
c.hp -= d;
ev.lines.push(`${c.name}は${d}のダメージを受けた…`);
ev.upd.push(c);
}
break;
}
case 'atbSet': {


for (const t of targets) {
if (!t.alive || t.fled) continue;

if (mirageHit(this, c, t, ev)) continue;
const foe = t.side !== c.side;
if (foe && eff.chance !== undefined) {
const ch = eff.chance * (t.resist?.atb ?? 1) * (t.boss ? 0.5 : 1) * (0.6 + 0.4 * Math.min(1, powMult));
if (!this.rng.chance(ch)) {
ev.lines.push(fmtLine(eff.failMsg || 'しかし{t}には効かなかった！', c, t));
continue;
}
}
let next;
if (eff.sub !== undefined) next = Math.max(0, (t.atb || 0) - eff.sub * (foe && t.boss ? 0.5 : 1));
else if (eff.value !== undefined) next = foe && t.boss && eff.value === 0 ? Math.max(0, (t.atb || 0) - 50) : eff.value;
else next = Math.min(100, (t.atb || 0) + (eff.add || 0));
if (t === c) ev.atbAfter = next;
else if (t.side === 'enemy') {
this.queue = this.queue.filter((q) => q.id !== t.id);
t.queued = false;
t.atb = next;
} else if (!t.ready && !t.queued) t.atb = next;
ev.lines.push(fmtLine(eff.msg || (t.side === 'enemy' ? '{t}の動きが止まった！' : '{t}はすぐに動けそうだ！'), c, t));
ev.upd.push(t);
}

if (c.rest) this.foeRun = (this.foeRun || 0) - (c.turns || 1);
break;
}
case 'overtime': {


const d = Math.min(c.hp - 1, Math.max(1, Math.round(c.maxHp * (eff.hpCost ?? 0.1))));
if (d > 0) {
c.hp -= d;
(ev.results = ev.results || []).push({ id: c.id, dmg: d });
ev.lines.push(`${c.name}は${d}のダメージを受けた…`);
ev.lines.push(fmtLine(eff.msg || '{a}は、すぐに次の仕事に取りかかった！', c, c));
ev.atbAfter = eff.atb ?? 100;
} else ev.lines.push(`${c.name}は、もうへとへとだ…。少し休まないと動けない。`);
ev.upd.push(c);
break;
}
case 'destroy': {


for (const t of targets) {
if (!t.alive || t.fled) continue;
if (mirageHit(this, c, t, ev)) continue;
if (t.boss || t.metal) {
ev.lines.push(fmtLine(eff.bossMsg || '{t}は、破壊の力にたえた！', c, t));
this.physHit(c, t, { mult: eff.bossMult || 2 }, ev, 'phys', powMult);
continue;
}
const chance = (eff.chance ?? 0.7) * (t.resist?.destroy ?? 1) * Math.min(1, 0.6 + 0.4 * powMult);
if (!this.rng.chance(chance)) {
ev.lines.push(fmtLine(eff.failMsg || 'しかし{t}は、破壊の力を跳ね返した！', c, t));
continue;
}
const d = t.hp;
t.hp = 0;
ev.lines.push(fmtLine(eff.msg || '{t}は、ちりとなって消えた！', c, t));
(ev.results = ev.results || []).push({ id: t.id, dmg: d });
ev.lines.push(...this.kill(t, null, ev));
ev.upd.push(t);
}
this.afterDamage(c, ev, 'phys');
break;
}
case 'scan': {


const told = new Set();
for (const t of targets) {
if (!t.alive || !t.species) continue;
if (mirageHit(this, c, t, ev)) continue;
ev.results = ev.results || [];
for (const el of ELEMENT_ORDER) ev.results.push({ id: t.id, element: el, aff: this.noteTried(t, el), scan: true });
if (told.has(t.species)) continue;
told.add(t.species);
const name = MONSTERS[t.species]?.name || t.name;
const list = (kind) => ELEMENT_ORDER.filter((el) => affinityOf(t.resist?.[el] ?? 1) === kind).map((el) => ELEMENT_NAMES[el]);
const weak = list('weak'), none = list('null');
ev.lines.push(weak.length ? `${name}の弱点は、${weak.join('・')}！` : `${name}には、弱点がない…。`);
if (none.length) ev.lines.push(`${name}には、${none.join('・')}が効かない！`);
}
break;
}
case 'deduce': {


const told = new Set();
let last = null;
for (const t of targets) {
if (!t.alive) continue;
const el = deduceElement(t);
if (t.species && !t.clone && !told.has(t.species)) {
told.add(t.species);
const name = MONSTERS[t.species]?.name || t.name;
ev.lines.push(el ? `${name}の弱点は…${ELEMENT_NAMES[el]}だ！` : `${name}には、弱点がない…！`);
}
this.magicHit(c, t, { ...eff, type: 'magic', element: el || undefined }, ev, powMult);
last = el || last;
}
this.afterDamage(c, ev, last);
break;
}
case 'banish': {

for (const t of targets) {
if (!t.alive || t.fled) continue;
if (mirageHit(this, c, t, ev)) continue;
if (t.boss || !this.rng.chance((eff.chance ?? 0.5) * (t.resist?.banish ?? 1))) {
ev.lines.push(fmtLine(eff.failMsg || 'しかし{t}には効かなかった！', c, t));
continue;
}
t.fled = true;
t.alive = false;
t.queued = false;
t.ready = false;
this.queue = this.queue.filter((q) => q.id !== t.id);
this.fledEnemies.push(t.species);
ev.lines.push(fmtLine(eff.msg || '{t}はどこかへ行ってしまった！', c, t));
if (eff.gold && this.hooks.gainGold) {
const g = this.hooks.gainGold(c, t.species, eff.gold);
if (g > 0) ev.lines.push(`${g}ゴールドを手に入れた！`);
}
ev.upd.push(t);
}
break;
}
case 'goldThrow': {

const want = Math.round((eff.base || 50) + (c.lv || 1) * (eff.perLv || 10));
const paid = this.hooks.spendGold ? this.hooks.spendGold(c, want) : 0;
if (!paid) {
ev.lines.push('しかしお金が足りない！');
break;
}
ev.lines.push(`${paid}ゴールドを投げつけた！`);
const each = Math.max(1, Math.round(paid * (eff.mult || 1) * (0.5 + powMult / 2)));
for (const t of targets) if (t.alive) this.damage(c, t, t.metal ? this.rng.int(0, 1) : each, ev, {});
this.afterDamage(c, ev, 'phys');
break;
}

case 'goldGuard': goldGuard(this, c, a, eff, ev, targets, powMult); break;
case 'steal': {
if (targets[0]) this.trySteal(c, targets[0], ev, eff.chance ?? 0.6);
break;
}
case 'escape': {

if (!this.canFlee) {
ev.lines.push('しかし逃げられない！');
break;
}
ev.lines.push(`${c.name}たちは逃げ出した！`);
ev.fx = { type: 'flee' };
this.pendingEnd = { outcome: 'flee' };
break;
}
case 'cover': {
if (eff.all) {
c.cover = { target: 'all', left: BUFF_ACTS };
if (eff.defMult) c.buffs.def = { mult: eff.defMult, left: BUFF_ACTS };
ev.lines.push(`${c.name}は仲間全員を守る構えだ！`);
} else {
const t = targets[0];
if (t === c) {
ev.lines.push('しかし自分をかばうことはできない！');
break;
}
c.cover = { target: t.id, left: BUFF_ACTS };
}
ev.upd.push(c);
break;
}
case 'regen': {


const times = this.regenTimesOf(c, ev);
for (const t of targets) {
if (!t.alive) continue;
const amt = this.healAmountOf(c, eff, powMult * evMods(c, ev).healMul);
t.regen = { amt: Math.max(amt, t.regen?.amt || 0), left: Math.max(times, t.regen?.left || 0) };
ev.lines.push(`${t.name}は、少しずつ回復する力に包まれた！`);
ev.upd.push(t);
}
break;
}
case 'hurt': {

const hurt = [];
for (const t of targets) {
if (!t.alive) continue;
const d = Math.min(t.hp - 1, this.rng.int(eff.base[0], eff.base[1]));
if (d <= 0) continue;
t.hp -= d;
hurt.push(t.name);
(ev.results = ev.results || []).push({ id: t.id, dmg: d });
ev.upd.push(t);
}

if (hurt.length) ev.lines.push((eff.msg || '{t}も少しダメージを受けた…').replaceAll('{a}', c.name).replaceAll('{t}', hurt.join('と')));
break;
}
case 'dispel': {

for (const t of targets) {
if (!t.alive) continue;
if (t.side !== c.side) {

if (!mirageHit(this, c, t, ev)) this.dispel(t, ev, !eff.quiet);
} else if (Object.keys(t.debuffs || {}).length) {
t.debuffs = {};
ev.lines.push(`${t.name}の弱くなっていた力が元にもどった！`);
ev.upd.push(t);
} else if (targets.length === 1) ev.lines.push('しかし何も起こらなかった！');
}
break;
}
case 'multi': {

const hit = new Set(targets.map((t) => t.id));
const outer = ev.inMulti;
ev.inMulti = true;
for (const part of eff.parts || []) {
const ab = { ...a, effect: part, target: part.target || a.target };
const ts = part.target && part.target !== a.target ? this.targetsFor(c, ab, cmd) : targets.filter((t) => t.alive || ['revive', 'reviveAll'].includes(part.type));
if (!ts.length && !['charge', 'goldThrow'].includes(part.type)) continue;
this.applyAbility(c, ab, cmd, ev, powMult, ts);
for (const t of ts) hit.add(t.id);
}
if (outer) ev.inMulti = outer;
else delete ev.inMulti;
ev.fx = { type: 'ability', anim: a.anim, actor: c.id, targets: [...hit], side: c.side, element: eff.parts?.[0]?.element };
break;
}
case 'allMp': {


const used = c.mp + (eff.paid || 0);
c.mp = 0;
ev.upd.push(c);
if (used < (eff.min || 1)) {
ev.lines.push('しかしMPが足りず、何も起こらなかった…');
break;
}
ev.lines.push(`${c.name}は、残りのMPを全て解き放った！`);
for (const t of targets) {
if (!t.alive) continue;
const d = Math.max(1, Math.round(used * (eff.mult || 3) * Math.min(1.2, powMult) * this.rng.float(0.95, 1.05) * (t.metal ? 0 : 1)));
this.damage(c, t, t.metal ? this.rng.int(0, 1) : d, ev, { element: eff.element });
}
this.afterDamage(c, ev, eff.element);
break;
}
case 'genki': genkiAct(this, c, eff, ev, powMult, targets, mirageHit); break;
case 'gather': {

let count = 0;
for (const x of this.sideOf(c, true)) {
if (!x.alive || x === c || x.mp < (eff.take || 10)) continue;
x.mp -= eff.take || 10;
count++;
ev.upd.push(x);
}
if (count) ev.lines.push(`仲間${count}人の力が集まった！`);
const more = (eff.per || 0) * count;
const boosted = { ...eff, type: 'magic', base: [eff.base[0] + more, eff.base[1] + more] };
for (const t of targets) this.magicHit(c, t, boosted, ev, powMult);
this.afterDamage(c, ev, eff.element);
break;
}
case 'drainHp': {
const t = targets[0];
const before = t.hp;
this.physHit(c, t, { mult: eff.mult || 1, ...(eff.idn ? { idn: eff.idn } : {}) }, ev, 'phys', powMult);
const got = before - t.hp;
if (got > 0) {
const h = Math.min(c.maxHp - c.hp, Math.ceil(got / 2));
if (h > 0) {
c.hp += h;
ev.lines.push(`${c.name}のHPが${h}回復した！`);
}
}
break;
}
case 'drainMp': {
const t = targets[0];
if (mirageHit(this, c, t, ev)) break;
const d = Math.min(t.mp, this.rng.int(eff.amount[0], eff.amount[1]));
t.mp -= d;
ev.lines.push(d > 0 ? `${t.name}のMPが${d}減った！` : `しかし${t.name}には効かなかった！`);
ev.upd.push(t);
break;
}
case 'callHelp': {
this.callHelp(c, eff, ev);
break;
}
case 'stance': {

c.stance = { kind: eff.stance || 'counter', mult: eff.mult ?? 1.3, ignoreDef: eff.ignoreDef || 0 };
ev.fx = { type: 'stance', actor: c.id, stance: c.stance.kind };
ev.warn = true;
ev.lines.push('（今なぐりかかると、反撃されそうだ…！）');

this.queue = this.queue.filter((q) => q.id !== c.id);
ev.forceLast = true;
ev.atbAfter = 0;
ev.upd.push(c);
break;
}
case 'reviveAll': {

const back = this.sideOf(c, true).filter((x) => !x.alive && !x.fled && x !== c && (!eff.species || x.species === eff.species));
if (!back.length) {
ev.lines.push('しかし、何も起こらなかった…。');
break;
}
for (const t of back) {
Object.assign(t, { alive: true, hp: Math.max(1, Math.round(t.maxHp * (eff.hpRatio ?? 1))), status: {}, buffs: {}, debuffs: {}, ready: false, queued: false, telegraph: null, stance: null, chant: null });
t.atb = this.rng.float(0, 30);

const k = this.killed.lastIndexOf(t.species);
if (k >= 0) this.killed.splice(k, 1);
ev.upd.push(t);
}
ev.fx = { type: 'ability', anim: 'revive', actor: c.id, targets: back.map((t) => t.id), side: c.side, revive: true };
ev.lines.push(`${back.map((t) => t.name).join('と')}が生き返った！`);
break;
}
case 'mirage': {

mirageRemake(this, c, ev);
break;
}

case 'burrow': burrowStart(this, c, eff, ev); break;
case 'telegraph': {
c.telegraph = eff.next;
ev.fx = { type: 'telegraph', actor: c.id };
ev.warn = true;

if (eff.chant) {
c.chant = { need: Math.max(1, Math.round(c.maxHp * eff.chant)), dmg: 0, spell: chantIsSpell(ABILITIES[eff.next]) };
ev.fx.chant = true;
ev.fx.chantSpell = c.chant.spell; // 第135回 F2: 呪文では ない 技（投球 など）は「技」
ev.lines.push(`（${c.name}に大きなダメージを与えれば、${chantWord(c.chant.spell)}を止められそうだ…！）`);
ev.upd.push(c);
}


this.queue = this.queue.filter((q) => q.id !== c.id);
ev.forceLast = true;
ev.atbAfter = -(eff.windup || 0);
break;
}
case 'flee': {
c.fled = true;
c.alive = false;
this.fledEnemies.push(c.species);
ev.fx = { type: 'enemyFlee', actor: c.id };
ev.upd.push(c);
break;
}
case 'nothing': break;

case 'yomi': case 'barrier': case 'twinCast': case 'kenki': r51bEffect(this, c, a, eff, ev, targets); break;

case 'savePoint': case 'loadPoint': case 'cardPoint': r66e2Effect(this, c, a, eff, ev); break;

case 'osuwari': case 'youkaiCalm': case 'daiyoukai': case 'bakuryu': r82aEffect(this, c, a, eff, ev, targets, powMult); break;

case 'tamagae': case 'kyodai': case 'raiGuard': r82bEffect(this, c, a, eff, ev, cmd); break;

case 'oniHand': case 'oniAwake': case 'oniSeal': case 'teShield': case 'teKoe': r83bEffect(this, c, a, eff, ev, targets); break;

case 'r83aSakusen': case 'r83aSeal': case 'r83aTaikyoku': case 'r83aHata': case 'r83aGorei': case 'r83aSaki': case 'r83aHoshin': case 'r83aKeikaku': case 'r83aTreasure': r83aEffect(this, c, a, eff, ev, targets, cmd, powMult); break;

case 'r84bForm': case 'r84bHiryu': case 'r84bKakehiki': case 'r84bToubou': case 'r84bKokoro': r84bEffect(this, c, a, eff, ev, targets, cmd, powMult); break;

case 'r84aCharge': case 'r84aNakama': r84aEffect(this, c, a, eff, ev); break;

case 'r85bRyu': case 'r85bHime': case 'r85bMadoka': case 'r85bRui': r85bEffect(this, c, a, eff, ev, targets, cmd, powMult); break;

case 'r85aChant': r85aEffect(this, c, a, eff, ev); break;

case 'r86bReiHiryu': case 'r86bChantAll': r86bEffect(this, c, a, eff, ev, targets, cmd, powMult); break;

case 'r86aKabau': case 'r86aKizuna': case 'r86aSig': r86aEffect(this, c, a, eff, ev, targets, powMult); break;

case 'r88Rival': rivalSigEffect(this, c, a, eff, ev, targets); break;

case 'r88mTenchi': r88mEffect(this, c, a, eff, ev); break;

case 'r88dq': r88dqEffect(this, c, a, eff, ev, targets, powMult); break;

case 'r88fr': r88frEffect(this, c, a, eff, ev, targets); break;

default: if (!templeEffect(this, c, a, eff, ev, targets) && !phantomCEffect(this, c, a, eff, ev, targets, powMult)) towerEffect(this, c, a, eff, ev, targets); break;
}
}


trySteal(c, t, ev, chance = 0.6) {
if (!t?.alive || t.side !== 'enemy') return;
if (mirageHit(this, c, t, ev)) return;
if (t.stolen) {
ev.lines.push(`${t.name}はもう何も持っていない。`);
return;
}
const got = this.rng.chance(chance) && this.hooks.steal ? this.hooks.steal(c, t.species) : null;
if (got) {
t.stolen = true;
ev.lines.push(`${c.name}は${got}をぬすんだ！`);
} else ev.lines.push('しかし何もぬすめなかった！');
}


physHit(c, t, eff, ev, element, powMult = 1) {

const from = takeHitLead(ev);
if (!t.alive) return 0;

if (mirageHit(this, c, t, ev)) return 0;
this.noteCounter(c, t, ev);
const chg0 = c.charge > 1;
const res = this.calcPhys(c, t, eff, powMult, element);
ev.fx = ev.fx || { type: 'attack', actor: c.id, targets: [t.id], side: c.side };

if (chg0 && !res.miss && !(c.charge > 1)) chargeUsedLine(c, ev);
if (res.miss) {

const bs = t.buffs?.eva?.bunshin ? '分身だった！' : '';
ev.lines.push(t.side === 'enemy' ? `ミス！${bs}${t.name}は素早く身をかわした！` : `${bs}${t.name}はひらりと身をかわした！`);
ev.results = ev.results || [];
ev.results.push({ id: t.id, miss: true });
hitMark(ev, { from: Math.min(from, ev.lines.length - 1), main: ev.lines.length - 1, to: ev.lines.length, id: t.id, name: t.name, side: t.side, miss: true });
return 0;
}
if (res.crit) ev.lines.push(c.side === 'ally' ? '会心の一撃！' : 'つうこんの一撃！');

if (res.crit) kenkiGain(c, ev);

this.damage(c, t, res.dmg, ev, { crit: res.crit, element, nonLethal: eff.nonLethal, phys: true, hitFrom: from });
if (eff.forceCrit !== undefined || res.crit) { /* noop */ }
return res.dmg;
}


noteCounter(c, t, ev) {

if (t.stance?.kind !== 'counter') {
gearCounterNote(this, c, t, ev);
return;
}
if (t.side === c.side) return;
ev.counters = ev.counters || [];
if (!ev.counters.some((k) => k.by === t.id && k.on === c.id)) ev.counters.push({ by: t.id, on: c.id });
}


resolveCounters(ev) {
const list = ev.counters;
delete ev.counters;
for (const { by, on, gear } of list || []) {
const t = this.get(by), a = this.get(on);
if (!t?.alive || (!gear && t.stance?.kind !== 'counter') || !a?.alive || t.status.sleep || t.status.paralyze || t.status.okashi || c10Stuck(t)) continue;
ev.lines.push(`${t.name}の反撃！`);
ev.counter = (ev.counter || []).concat({ actor: t.id, target: a.id });

const res = calcPhysCharge(this, t, a, gear ? { mult: gear } : { mult: t.stance.mult, ignoreDef: t.stance.ignoreDef }, ev);
if (!ev.upd.includes(t)) ev.upd.push(t);
if (res.miss) {
ev.lines.push(`${a.buffs?.eva?.bunshin ? '分身だった！' : ''}${a.name}はひらりと身をかわした！`); // 第134回 B1
ev.results = ev.results || [];
ev.results.push({ id: a.id, miss: true });
continue;
}
if (res.crit) ev.lines.push('つうこんの一撃！');
this.damage(t, a, res.dmg, ev, { crit: res.crit, element: 'phys' });
}
}

calcPhys(c, t, eff, powMult = 1, element = 'phys', estimate = false) {

element = r82bElement(c, eff, element);

element = r86aElement(this, c, t, eff, element);
const acc = (eff.acc ?? 1) * (c.status.blind ? 0.4 : 1);


const eva = (t.buffs.eva?.add || 0) + (t.gearEva || 0) + (t.flying ? 0.04 : 0) + clamp((effAgi(t) - effAgi(c)) / 500, 0, 0.1) + r84bEva(this, c, t) + r85bEva(this, c, t) + c9bEva(this, c, t) + (t.jb?.evade || 0);
const hit = clamp(0.97 * acc - eva, 0.05, 0.99);
if (r88DodgeTake(c, t, estimate)) return { miss: true, dmg: 0 }; // 第88回 G19班: 変装のマスク（次の 1回は かならず かわす。battle-r88-g19.js）
if (!estimate && !this.rng.chance(hit)) return { miss: true, dmg: 0 };
let critChance = (c.side === 'enemy' ? 1 / 64 : (c.job === 'monk' ? 1 / 14 : 1 / 28)) + (eff.critBonus || 0) + (c.crit || 0) + (c.jb?.crit || 0) + kenkiCrit(c);
const crit = !estimate && (eff.forceCrit || this.rng.chance(critChance));

const base0 = eff.atkFrom === 'def' ? (effAtk(c) + effDfn(c)) / 2 : effAtk(c);


const idn = this.idnOf(c, eff);
const grit = gritMult(c);
const tm = idn ? typeMult(c, idn, 'phys', grit, this.idnState(c)) : 1;
const charged = !!(c.charge && c.charge > 1);
const atk = base0 * tm * (charged ? c.charge : 1) * grit;
if (!estimate && c.charge > 1) c.charge = 1;
let dmg;
if (crit) {
dmg = atk * (estimate ? 1 : this.rng.float(0.95, 1.05));
} else {
const dfn = effDfn(t) * (t.metal ? 1 : (1 - (eff.ignoreDef || 0)));
const base = atk / 2 - dfn / 4;
if (base < 1) dmg = estimate ? 0.5 : this.rng.int(0, 1);
else dmg = base * (estimate ? 1 : this.rng.float(0.875, 1.125));
}
dmg *= (eff.mult ?? 1) * powMult * kenkiMult(c, eff);

dmg *= cardPtMult(c, eff);

dmg *= r82aPhysMult(c, t, eff);

dmg *= r83bPhysMult(c);

dmg *= r84bPhysMult(c, t, eff);

dmg *= r84aPhysMult(this, c, t, eff, estimate);

dmg *= r86aPhysMult(c);

if (idn) dmg *= capScene(tm, this.idnScene(c, t, idn, { crit, kind: 'phys', element, estimate, charged }));
if (eff.vsRace?.[t.race]) dmg *= eff.vsRace[t.race];
if (eff.vsElement) for (const [el, m] of Object.entries(eff.vsElement)) if ((t.resist[el] ?? 1) < 1) dmg *= m;
if (element && element !== 'phys') dmg *= (t.resist[element] ?? 1) * jbWeak(c, t, element);
if (t.defending) dmg *= 0.5;
if (t.metal && !crit) dmg = estimate ? 0.5 : this.rng.int(0, 1);
if (!estimate) dmg *= this.comboMult(c);

else dmg *= templeEst(this, c, t, element) * phantomEst(c, t);
const final = Math.max(0, Math.round(dmg));
return { dmg: final, crit, hit };
}

calcMagic(c, t, eff, powMult = 1, estimate = false) {
const [mn, mx] = eff.base;
const base = estimate ? (mn + mx) / 2 : this.rng.int(mn, mx);


const pow = eff.stat === 'heal' ? (c.healPow || 0) : effMag(c);
const scale = powScaleFor(c, pow, eff);
const grit = gritMult(c);
let dmg = base * scale * powMult * enemyFixedScale(c) * grit;

const idn = this.idnOf(c, eff);
if (idn) {
const tm = typeMult(c, idn, 'magic', grit, this.idnState(c));
dmg *= tm * capScene(tm, this.idnScene(c, t, idn, { kind: 'magic', element: eff.element, estimate }));
}

dmg *= r83bMagicMult(c, t, eff);
let r = eff.element ? (t.resist[eff.element] ?? 1) : 1;

if (idn?.scene === 'pierce' && r < 1 && this.idnOff !== 'scene') r += (1 - r) / 2;
dmg *= r * jbWeak(c, t, eff.element);
if (t.defending) dmg *= 0.75;
if (eff.breath && t.buffs.breath) dmg *= 0.5;
if (!estimate) dmg *= this.comboMult(c);
else dmg *= templeEst(this, c, t, eff.element);
return { dmg: Math.max(0, Math.round(dmg)), resisted: r === 0 };
}

magicHit(c, t, eff, ev, powMult) {
const from = takeHitLead(ev); // 第134回 B1（battle-hits.js）
if (!t.alive) return 0;
if (mirageHit(this, c, t, ev)) return 0;
const res = this.calcMagic(c, t, eff, powMult);
if (res.resisted || res.dmg === 0) {
ev.lines.push(t.side === 'enemy' ? `しかし${t.name}には効かなかった！` : `${t.name}はダメージを受けない！`);
ev.results = ev.results || [];
ev.results.push({ id: t.id, miss: true, element: eff.element, aff: this.noteTried(t, eff.element) || undefined, wk: this.noteWk(c, t, ev) || undefined });
hitMark(ev, { from: Math.min(from, ev.lines.length - 1), main: ev.lines.length - 1, to: ev.lines.length, id: t.id, name: t.name, side: t.side, dmg: 0 });
return 0;
}

let dmg = res.dmg;
if (c.jb?.spellCrit > 0 && this.rng.chance(c.jb.spellCrit)) {
dmg = Math.round(dmg * SPELL_CRIT_MULT);
ev.lines.push('魔力が暴走した！');
}
this.damage(c, t, dmg, ev, { element: eff.element, spellCrit: dmg !== res.dmg || undefined, hitFrom: from });
return dmg;
}


damage(c, t, dmg, ev, info = {}) {
const from = Number.isInteger(info.hitFrom) ? info.hitFrom : takeHitLead(ev);
delete info.hitMain;
delete info.hitDmg;
this.damageCore(c, t, dmg, ev, info);
if (Number.isInteger(info.hitMain) && t && ev) hitMark(ev, { from: Math.min(from, info.hitMain), main: info.hitMain, to: ev.lines.length, id: t.id, name: t.name, side: t.side, dmg: info.hitDmg || 0 });
}

damageCore(c, t, dmg, ev, info = {}) {
ev.results = ev.results || [];
if (mirageHit(this, c, t, ev)) return;

const nd = r83bDamage(this, c, t, dmg, info, ev);
if (nd === null) return;
dmg = nd;

const kd = r86aDamage(this, c, t, dmg, info, ev);
if (kd === null) return;
dmg = kd;

const td = templeDamage(this, c, t, dmg, info, ev);
if (td === null) return;
dmg = td;

dmg = gaiaDamage(this, c, t, dmg, info, ev);

dmg = noctoDamage(this, c, t, dmg, info, ev);

const ed = earthDamage(this, c, t, dmg, info, ev);
if (ed === null) return;
dmg = ed;

dmg = finalDamage(this, c, t, dmg, info, ev);

dmg = phantomDamage(this, c, t, dmg, info, ev);

dmg = ch6Damage(this, c, t, dmg, info, ev);

const ad = arenaDamage(this, c, t, dmg, info, ev);
if (ad === null) return;
dmg = ad;

const yd = r82bDamage(this, c, t, dmg, info, ev);
if (yd === null) return;
dmg = yd;

dmg = phantomCDamage(this, c, t, dmg, info, ev);

dmg = r85bDamage(this, c, t, dmg, info, ev);

dmg = c9dTaken(this, c, t, dmg, ev);

dmg = c10aTaken(this, c, t, dmg, info, ev);

if (c?.dmgRate > 0 && c.side !== t.side && dmg > 0) dmg = Math.max(1, Math.round(dmg * c.dmgRate));

if (c?.dmgK > 0 && c.side === 'enemy' && t.side === 'ally' && dmg > 0) dmg = Math.max(1, Math.round(dmg * c.dmgK));

if (t.jb?.guard > 0 && c?.side !== t.side && dmg > 0) dmg = Math.max(1, Math.round(dmg * (1 - t.jb.guard)));

if (ev.big && c.side === 'enemy' && t.side === 'ally' && dmg > 0) dmg = this.foreseeCut(dmg, ev);

if (this.bossDmg < 1 && c.side === 'enemy' && t.side === 'ally' && dmg > 0) dmg = Math.max(1, Math.round(dmg * this.bossDmg));

const bd = barrierDamage(this, c, t, dmg, ev);
if (bd === null) return;
dmg = bd;



r86aMark(t, dmg, info);

r88mMark(c, t, dmg, info);
dmg = r85bCut(this, c, t, dmg, info, ev);
dmg = r83aDamage(this, c, t, dmg, info, ev);

dmg = r83bShieldCut(t, dmg, info);

dmg = r85bFloor(t, dmg, info);

dmg = r86aCut(t, dmg, info);

dmg = r88mCut(t, dmg, info, ev);

dmg = r84bDamage(this, c, t, dmg, info, ev);

dmg = r85aDamage(this, c, t, dmg, info, ev);

dmg = r82aDamage(this, c, t, dmg, info, ev);

if (info.r86bCap > 0 && dmg > info.r86bCap) dmg = info.r86bCap;

r86aStore(this, c, t, dmg, info, ev);

r88mNote(this, c, t, dmg, info, ev);

if (c?.side === 'enemy' && t.side === 'ally' && dmg > 0 && (c.soft || c.tellK)) dmg = softHit(c, t, dmg, ev);

if (info.nonLethal && dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
if (dmg <= 0) {
info.hitMain = ev.lines.length;
info.hitDmg = 0;
ev.lines.push(`${c.name}は手加減した。`);
ev.results.push({ id: t.id, dmg: 0 });
return;
}
}
if (dmg <= 0) {
info.hitMain = ev.lines.length;
info.hitDmg = 0;
ev.lines.push(t.side === 'enemy' ? `ミス！${t.name}にダメージを与えられない！` : `ミス！${t.name}はダメージを受けない！`);
ev.results.push({ id: t.id, dmg: 0 });
return;
}
if (t.side === 'ally') t.r88WasFull = t.hp >= t.maxHp; // 第88回 G16班: きあいのタスキ（HPが 満タンの 時だけ ふんばる。battle-r88.js の r88Endure）
t.hp = Math.max(0, t.hp - dmg);

if (t.side === 'ally') t.idnHurt = true;
if (t.shade) mirageSync(this, t);
if (t.side === 'enemy' && c?.side === 'ally') this.featDmg(c, dmg, info, ev);
info.hitMain = ev.lines.length;
info.hitDmg = dmg;
ev.lines.push(t.side === 'enemy' ? `${t.name}に${dmg}のダメージ！` : `${t.name}は${dmg}のダメージを受けた！`);

const aff = this.noteTried(t, info.element);
if (aff === 'weak') ev.lines.push('弱点をついた！');
else if (aff === 'resist') ev.lines.push(`${t.name}には、あまり効いていない…`);
ev.results.push({ id: t.id, dmg, crit: !!info.crit, element: info.element, aff: aff || undefined, wk: this.noteWk(c, t, ev) || undefined });
ev.upd.push(t);
ev.dealt = (ev.dealt || 0) + dmg;
ev.lastTarget = t;

if (t.side === 'ally') dualHurt(this, t, ev);

if (t.chant && t.hp > 0) {
t.chant.dmg += dmg;
if (t.chant.dmg >= t.chant.need) {
const spell = t.chant.spell;
t.chant = null;
t.telegraph = null;
ev.lines.push(spell ? `${t.name}の呪文がとぎれた！` : `${t.name}の技が止まった！`);
ev.chantSpell = spell;
ev.chantBreak = t.id;
}
}

if (t.status.sleep && t.hp > 0 && this.rng.chance(0.5)) {
delete t.status.sleep;
ev.lines.push(`${t.name}は目を覚ました！`);
}

if (t.hp <= 0) r84aRise(this, t, ev);
if (t.hp <= 0) r88Endure(this, t, ev); // 第88回 G13班: ふんばる（1つの 戦いで 1回 HP1 で のこる。battle-r88.js）
if (t.hp <= 0) ev.lines.push(...this.kill(t, info.element, ev));
else if (t.boss) this.checkPhase(t, ev);
}


givePoints(c, targets, eff, ev) {
if (c.side !== 'ally' || !this.hooks.gainGold) return 0;
let g = 0;
for (const t of targets) if (t.side === 'enemy' && t.species && !t.clone && !t.fled) g += this.hooks.gainGold(c, t.species, eff.points) || 0;
if (g > 0) ev.lines.push(`ポイントバック！${g}ゴールドを手に入れた！`);
return g;
}


foreseeCut(dmg, ev) {
const g = this.allies.find((x) => x.alive && JOBS[x.job]?.passive?.foresee);
if (!g) return dmg;
if (!ev.foreseen) {
ev.foreseen = true;
ev.lines.push(`${g.name}は、大技の予兆を見抜いていた！`);
}
return Math.max(1, Math.round(dmg * JOBS[g.job].passive.foresee));
}


noteTried(t, element) {
if (t.side !== 'enemy' || !element || element === 'phys' || !t.species) return null;
this.tried.add(`${t.species}|${element}`);
return affinityOf(t.resist?.[element] ?? 1);
}



kill(t, element = null, ev = null) {

const vanished = mirageVanish(this, t, ev);
if (vanished) return vanished;

const tk = templeKill(this, t, ev);
if (tk) return tk;
towerKill(this, t, ev);

const rv = t.side === 'enemy' && !t.revived ? MONSTERS[t.species]?.revive : null;
if (rv && !(rv.not || []).includes(element)) {
t.revived = true;
t.hp = Math.max(1, Math.round(t.maxHp * (rv.hp ?? 0.5)));
t.status = {};
return [`${t.name}を倒した…と思ったら、包帯をまき直して起き上がった！`];
}
const blocked = rv && (rv.not || []).includes(element) ? [`${t.name}の包帯が、${element === 'fire' ? 'もえつきた' : 'くずれさった'}！`] : [];
t.alive = false;
t.hp = 0;
t.ready = false;
t.queued = false;
t.status = {};
t.buffs = {};
t.debuffs = {};
t.cover = null;
t.telegraph = null;
t.stance = null;
t.chant = null;
t.regen = null;
for (const q of this.queue) if (q.id === t.id && q.cmd?.type === 'dual') this.releasePartners(q.cmd);
this.queue = this.queue.filter((q) => q.id !== t.id);
for (const inv of [...this.invites.values()]) if (inv.from === t.id || inv.to === t.id || inv.partners?.includes(t.id)) this.endInvite(inv, '倒れた');
if (t.side === 'enemy') {
this.killed.push(t.species);
const out = [...blocked, `${t.name}を倒した！`];

const fall = MONSTERS[t.species]?.minionsFall;
const minions = fall ? this.enemies.filter((m) => m.alive && m !== t && fall.includes(m.species)) : [];
for (const m of minions) {
this.kill(m);
if (ev) ev.upd.push(m);
}
if (minions.length) out.push(MONSTERS[t.species].fallMsg || '手下の魔物たちも、くずれおちた！');

out.push(...mirageDown(this, t, ev));
return out;
}
return [`${t.name}は死んでしまった！`];
}

heal(c, t, eff, ev, powMult) {
if (!t.alive) return;

if (t.status.rift) {
ev.lines.push(`${t.name}には、回復が届かない！`);
return;
}
const [mn, mx] = eff.base;
let amt = this.rng.int(mn, mx);
if (!eff.fixed) amt *= powScaleFor(c, c.healPow, eff);

amt = Math.round(amt * powMult * evMods(c, ev).healMul * enemyFixedScale(c) * weatherMult(this, c.side, 'heal') * c9aHealMul(this, c) * c10aHealTo(this, t) * jbHealMul(c, ev));
const real = Math.min(t.maxHp - t.hp, amt);
t.hp += real;

if (real > 0 && ev.ability && ev.id === c.id) {
const f = this.featOf(c);
if (f) f.heal += real;
}
ev.results = ev.results || [];
ev.results.push({ id: t.id, heal: real });
ev.upd.push(t);
if (t.hp >= t.maxHp) ev.lines.push(`${t.name}のキズがすっかり回復した！`);
else ev.lines.push(`${t.name}のHPが${real}回復した！`);
}



applyBuff(c, t, eff, ev, powMult = 1) {
if (!t.alive) return;

if (aloneBlock(c, t, ev)) return;

if (r83aBuffBlock(this, c, t, ev)) return;
const k = Math.min(1, powMult);


const tm = evMods(c, ev);
const stats = eff.stats || [eff.stat];
const mult = eff.mult >= 1 ? 1 + (eff.mult - 1) * k : eff.mult;

let top = 0, up = 0, maxed = true, evaWas = 0;
for (const st of stats) {
if (st === 'eva') {
const was = t.buffs.eva?.lv || 0;
evaWas = was;
const lv = Math.min(BUFF_STACK, was + tm.stages);
if (!(was >= BUFF_STACK)) maxed = false;

const bunshin = !!t.buffs.eva?.bunshin || (c === t && isBunshinName(ev?.name));
t.buffs.eva = { add: Math.min(0.6, (eff.add || 0) * k * lv), lv, left: Math.max(renewLeft(t.buffs.eva, tm.acts), Number.isFinite(t.buffs.eva?.left) ? t.buffs.eva.left : 0), ...(bunshin ? { bunshin: true } : {}) };
top = Math.max(top, lv);
up = Math.max(up, lv - was);
} else {
const was = t.buffs[st] ? t.buffs[st].lv || 1 : 0;
const r = stackBuff(t.buffs, st, mult, tm.acts, tm.stages);
if (!r.max) maxed = false;
top = Math.max(top, r.lv);
up = Math.max(up, r.lv - was);
}
}
const names = stats.map(statLabel).join('と');

if (stats.length === 1 && stats[0] === 'eva' && t.buffs.eva?.bunshin && !maxed) {
ev.lines.push(evaWas > 0 ? `${t.name}の分身が、さらに増えた！` : `${t.name}は分身で、攻撃をかわしやすくなった！`);
ev.upd.push(t);
return;
}
ev.lines.push(maxed ? `${t.name}の${names}は、もうこれ以上上がらない！` : up >= 2 ? `${t.name}の${names}がぐーんと上がった！` : top >= 2 ? `${t.name}の${names}がさらに上がった！` : `${t.name}の${names}が上がった！`);
ev.upd.push(t);
}


dispel(t, ev, loud = false) {
const had = Object.keys(t.buffs || {}).length > 0 || t.charge > 1;
if (!had) {
if (loud) ev.lines.push(`しかし${t.name}には、消す力がなかった！`);
return false;
}
t.buffs = {};
t.charge = 1;
ev.lines.push(`${t.name}の強くなっていた力が消えた！`);
ev.upd.push(t);
return true;
}


healAmountOf(c, eff, powMult = 1) {
const [mn, mx] = eff.base || [5, 8];
let amt = this.rng.int(mn, mx);
if (!eff.fixed) amt *= powScaleFor(c, c.healPow, eff);
return Math.max(1, Math.round(amt * powMult * enemyFixedScale(c)));
}

applyDebuff(c, t, d, ev, powMult = 1) {
if (!t.alive) return;
if (mirageHit(this, c, t, ev)) return;
const r = t.resist.debuff ?? 1;
const chance = (d.chance ?? 0.9) * r * (0.6 + 0.4 * powMult) * (t.boss ? 0.7 : 1);
if (!this.rng.chance(chance)) {
ev.lines.push(`しかし${t.name}には効かなかった！`);
return;
}

const tm = evMods(c, ev);
const was = t.debuffs[d.stat] ? t.debuffs[d.stat].lv || 1 : 0;
const sb = stackBuff(t.debuffs, d.stat, d.mult, tm.acts, tm.stages);
ev.lines.push(sb.max ? `${t.name}の${statLabel(d.stat)}は、もうこれ以上下がらない！` : sb.lv - was >= 2 ? `${t.name}の${statLabel(d.stat)}ががくんと下がった！` : sb.lv >= 2 ? `${t.name}の${statLabel(d.stat)}がさらに下がった！` : `${t.name}の${statLabel(d.stat)}が下がった！`);
ev.upd.push(t);
}

tryStatus(c, t, eff, ev, powMult = 1) {
if (!t.alive) return false;
if (mirageHit(this, c, t, ev)) return false;
if (r88StatusBlock(this, c, t, eff, ev)) return false; // 第88回 G13班: スーパースターの 間・ボスに きかない 技（battle-r88.js）
const st = eff.status;
const r = t.resist[st] ?? 1;

const add = c?.side !== t.side ? c?.jb?.inflict || 0 : 0;
const chance = ((eff.chance ?? 0.5) + add) * r * (0.6 + 0.4 * powMult) * (1 - (c?.side !== t.side ? t.jb?.ward || 0 : 0));
if (t.status[st] || !this.rng.chance(chance)) {
if (!eff.quiet && ev.lines.length < 12) ev.lines.push(`しかし${t.name}には効かなかった！`);
return false;
}
const turns = eff.turns ? this.rng.int(eff.turns[0], eff.turns[1]) : 3;
t.status[st] = { turns };
const msg = {
sleep: `${t.name}はねむってしまった！`,
paralyze: `${t.name}は体がしびれて動けなくなった！`,
confuse: `${t.name}は混乱した！`,
blind: `${t.name}はまぼろしに包まれた！`,
silence: `${t.name}の呪文がふうじこめられた！`,
poison: `${t.name}は毒におかされた！`,
}[st];
ev.lines.push(msg);
ev.upd.push(t);
if (t.ready && (st === 'sleep' || st === 'paralyze')) {
t.ready = false;
t.atb = 0;
}
return true;
}


comboMult(c) {
if (c.side !== 'ally' || !this.cur) return 1;
if (this.cur.comboCount === undefined) {
const k = this.combo;
const chain = k.actor && k.actor !== c.id && this.time - k.time <= COMBO_WINDOW;
this.cur.comboCount = chain ? k.count + 1 : 1;
}
const n = this.cur.comboCount;

return n >= 2 ? Math.min(1.25, 1.05 + 0.05 * (n - 1)) : 1;
}

afterDamage(c, ev, element) {
if (c.side === 'enemy') {
this.combo = { count: 0, actor: null, element: null, time: -99999 };
return;
}
if (!ev.dealt) return;
const n = ev.comboCount || 1;
if (n >= 2) {
ev.combo = n;
ev.lines.splice(1, 0, `れんけい${n}！`);
shiftHits(ev, 1, 1); // 第134回 B1: 何回も 当たった 文の しるしも ずらす（battle-hits.js）
}
this.combo = { count: n, actor: c.id, element: element || 'phys', time: this.time };
}




heldEffects(c) {
return new Set([...Object.values(c.buffs || {}), ...Object.values(c.debuffs || {}), c.cover].filter(Boolean));
}


actStart(c, ev) {
const r = c.regen;
if (!r || !c.alive) return;
r.left = leftOf(r) - 1;
if (r.left <= 0) c.regen = null;
ev.upd.push(c);
if (c.status.rift) return;
const h = Math.min(c.maxHp - c.hp, r.amt);
if (h <= 0) return;
c.hp += h;
ev.lines.push(`${c.name}のHPが${h}回復した！`);

(ev.regenHeal = ev.regenHeal || []).push({ id: c.id, heal: h });
}


actEnd(c, held, ev) {
if (!c.alive) return;
const back = [];
let bunshinGone = false;
for (const kind of ['buffs', 'debuffs']) {
for (const [st, b] of Object.entries(c[kind] || {})) {
if (!b || !held.has(b) || !Number.isFinite(b.left)) continue;
b.left--;
if (b.left > 0) continue;
delete c[kind][st];

if (st === 'eva' && b.bunshin) bunshinGone = true;

else if (c.side === 'ally' || st !== 'eva') back.push(statLabel(st));
}
}
if (back.length) ev.lines.push(`${c.name}の${[...new Set(back)].join('と')}が元にもどった。`);
if (bunshinGone) ev.lines.push(`${c.name}の分身が消えた！`);
if (c.cover && held.has(c.cover) && Number.isFinite(c.cover.left)) {
c.cover.left--;
if (c.cover.left <= 0) c.cover = null;
}
ev.upd.push(c);
}


regenTimesOf(c, ev) {
if (c.side !== 'ally' || !ev?.ability || ev.dual) return REGEN_BASE;
return REGEN_SKILL;
}



countUse(c, key) {
if (c.side !== 'ally' || !c.use || !key) return;
c.use[key] = (c.use[key] || 0) + 1;
c.useN = (c.useN || 0) + 1; // 第119回 R7: もうすぐ ひらめく 技の 数えなおし（hira-soon.js の hiraSoonOf）
this.featUse(c, key);
}



featOf(c) {
if (!c || c.side !== 'ally' || !['player', 'support'].includes(c.kind) || c.mon) return null;
return c.feat || (c.feat = newFeat());
}

featDual(members, t) {
if (!t) return;
const tags = new Set();
const parts = Array.isArray(t.parts) ? t.parts : [];
const power = parts.filter((p) => p.type === 'power');
const foe = (p) => ['enemy', 'enemies', 'group'].includes(p.target || t.target);
if (t.spell && power.length) tags.add('attackSpell');
if (t.spell && (t.element === 'bolt' || power.some((p) => p.element === 'bolt'))) tags.add('thunderSpell');
if (!t.spell && power.length && /剣|斬|刀|つるぎ/.test(t.name || '')) tags.add('sword');
if (parts.some((p) => p.type === 'heal' || p.type === 'revive')) tags.add(t.spell ? 'healSpell' : 'support');
for (const p of parts) if (!['power', 'heal', 'revive'].includes(p.type)) tags.add(foe(p) ? 'debuff' : 'support');
for (const m of members) {
const f = this.featOf(m);
if (f) for (const tg of tags) f.use[tg] = (f.use[tg] || 0) + 1;
}
}

featUse(c, id) {
const tags = abilityTags(id);
const f = tags.length ? this.featOf(c) : null;
if (f) for (const t of tags) f.use[t] = (f.use[t] || 0) + 1;
}

featDmg(c, dmg, info, ev) {
const f = this.featOf(c);
if (!f) return;
f.dmg += dmg;
if (info.element === 'fire') f.dmgFire += dmg;
const a = ev?.id === c.id && ev.ability ? ABILITIES[ev.ability] : null;
if (a && (a.kind === 'spell' || a.spellLike)) f.dmgSpell += dmg;
if (info.crit) f.crit++;
if (dmg >= BIG_HIT) f.big5000++;
}


rollHirameki(c, key, cmd) {
if (c.side !== 'ally' || !c.use || c.mon || !c.penChar?.job) return null;
for (const [id, h] of Object.entries(HIRAMEKI)) {
if (!(key in h.from) || c.abilities.includes(id)) continue;
const a = ABILITIES[id];
if (!a || !hiraAllowed(c.penChar, id)) continue;
if (a.weapon && !weaponOk(a, c.weaponCat)) continue;
if ((a.kind === 'spell' || a.spellLike) && (c.status.silence || this.noSpells)) continue;
if (a.effect.type === 'mahouken' && this.noSpells) continue;
if (a.effect.type !== 'mahouken' && !this.hiraTargets(c, a, cmd)) continue;
const chance = hiraChance(hiraRatio(c.use, h.from));
if (chance > 0 && this.rng.chance(chance)) return id;
}
return null;
}


hiraTargets(c, a, cmd) {
const t0 = cmd?.target ? this.get(cmd.target) : null;
switch (a.target) {
case 'enemy': case 'group': {
const t = t0 && t0.side !== c.side && t0.alive && !t0.fled ? t0 : this.rng.pick(this.sideOf(c, false).filter((x) => x.alive));
return t ? { target: t.id } : null;
}
case 'ally': {
const t = t0 && t0.side === c.side && t0.alive ? t0 : this.sideOf(c, true).filter((x) => x.alive).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
return t ? { target: t.id } : null;
}
case 'deadAlly': {
const t = this.sideOf(c, true).find((x) => !x.alive);
return t ? { target: t.id } : null;
}
default: return {};
}
}


doHirameki(c, id, cmd, ev) {
const a = abilityFor(id, c);
c.abilities = [...c.abilities, id];
c.hiraNew = [...(c.hiraNew || []), id];
ev.hirameki = { id, name: a.name, actor: c.id };
ev.name = a.name;
ev.ability = id;
ev.tier = { by: c.id, ...skillMods(c.penChar, id) };
this.featUse(c, id);
ev.lines.push(`${c.name}はひらめいた！`);
ev.extraLock = 900;
if (a.effect.type === 'mahouken') {
const spell = ['merazoma', 'merami', 'mera', 'hyadaruko', 'hyado', 'gira', 'io', 'bagi'].find((x) => c.abilities.includes(x)) || 'mera';
const skill = ['daichi', 'kaiha', 'kuuretsu', 'kabutowari'].find((x) => c.abilities.includes(x)) || 'daichi';
const tc = this.hiraTargets(c, { target: 'enemy' }, cmd) || {};
this.doMahouken(c, { spell, skill, target: tc.target }, ev, true);
return;
}
const tc = this.hiraTargets(c, a, cmd) || {};
const targets = this.targetsFor(c, a, tc);
ev.lines.push(fmtLine(a.cast || `{a}の${a.name}！`, c, targets[0]));
this.applyAbility(c, a, tc, ev, 1, targets);
}



dualOptionsFor(c, others = null, exec = false, anyGauge = false) { return optionsFor(this, c, others, exec, anyGauge); }
startDual(c, cmd) { return startDual(this, c, cmd); }
checkWaits() { checkWaits(this); }
waitStillOk(c, p) { return waitStillOk(this, c, Array.isArray(p) ? p : (c.waitDual?.partners || [p?.id]).map((id) => this.get(id))); }
fireWait(c, p) { return fireWait(this, c, p); }
endWait(c, msg, back = true) { endWait(this, c, msg, back); }
releasePartners(cmdOrId) { releasePartners(this, cmdOrId); }
releasePartner(pid) { releasePartners(this, pid); }
answerDual(pid, cmd) { return answerDual(this, pid, cmd); }
endInvite(inv, reason, by) { endInvite(this, inv, reason, by); }
performDual(c, cmd, ev) { performDual(this, c, cmd, ev); }
dualPartners(cmd) { return partnersOf(cmd); }




doMahouken(c, cmd, ev, free = false) {
const sp = ABILITIES[cmd.spell], sk = ABILITIES[cmd.skill];
const name = sp.name + sk.name;
ev.name = name;
ev.lines.push(`${c.name}は剣に${sp.name}を宿らせた！`);
ev.lines.push(`${name}！`);
if (this.noSpells) {
ev.lines.push('しかし呪文の力が、吸い込まれてしまった！');
return;
}
if (c.status.silence) {
ev.lines.push('しかし呪文はふうじこめられている！');
return;
}
const cost = free ? 0 : mpCost(c.penChar, cmd.spell) + mpCost(c.penChar, cmd.skill);
if (cost > c.mp) {
ev.lines.push('しかしMPが足りない！');
return;
}
c.mp -= cost;
this.countUse(c, cmd.spell);
this.countUse(c, cmd.skill);
const t = this.resolveTarget(c, 'enemy', cmd.target);
if (!t) return;
this.noteCounter(c, t, ev);
const spPen = jobPower(c.penChar, cmd.spell);
const skPen = jobPower(c.penChar, cmd.skill);
ev.fx = { type: 'ability', anim: 'mahouken', actor: c.id, targets: [t.id], side: 'ally', element: sp.effect.element };
const skEff = { ...sk.effect, element: sp.effect.element };
const res = calcPhysCharge(this, c, t, skEff, ev, skPen, sp.effect.element);
if (res.miss) {
ev.lines.push(`ミス！${t.name}は素早く身をかわした！`);
} else {
const magic = this.calcMagic(c, t, sp.effect, spPen);
const total = Math.round(res.dmg + magic.dmg * 0.6);
if (res.crit) ev.lines.push('会心の一撃！');
this.damage(c, t, t.metal && !res.crit ? this.rng.int(0, 1) : total, ev, { crit: res.crit, element: sp.effect.element });
}
if (skEff.atbAfter) ev.atbAfter = skEff.atbAfter;
this.afterDamage(c, ev, sp.effect.element);
}


useItem(c, cmd, ev) {

if (ch4UseItem(this, c, cmd, ev)) return;
if (gearUse(this, c, cmd, ev)) return; // 第64回 ⑥c: 装備の「使う」効果
const it = ITEMS[cmd.id];
ev.name = it.name;
ev.lines.push(`${c.name}は${it.name}を使った！`);
if (this.hooks.consumeItem && !this.hooks.consumeItem(c, cmd.id)) {
ev.lines.push('しかし道具が見つからなかった！');
return;
}
const eff = it.effect;
const pseudo = { target: it.target };
const targets = this.targetsFor(c, pseudo, cmd);
ev.fx = { type: 'item', actor: c.id, targets: targets.map((t) => t.id), side: 'ally', anim: eff.type === 'heal' ? 'heal1' : 'item' };
switch (eff.type) {
case 'heal': for (const t of targets) this.heal(c, t, eff, ev, 1); break;
case 'cure': this.applyAbility(c, { effect: eff, target: it.target, anim: 'heal1' }, cmd, ev, 1); break;
case 'revive': this.applyAbility(c, { effect: eff, target: 'deadAlly', anim: 'revive' }, cmd, ev, 1); break;
case 'mpHeal': {
for (const t of targets) {
const d = Math.min(t.maxMp - t.mp, this.rng.int(eff.base[0], eff.base[1]));
t.mp += d;
ev.lines.push(`${t.name}のMPが${d}回復した！`);
ev.upd.push(t);
}
break;
}

case 'multi': for (const t of targets) for (const p of eff.parts || []) {
if (p.type === 'heal') this.heal(c, t, p, ev, 1);
else if (p.type === 'mpHeal' && t.alive) { const d = Math.min(t.maxMp - t.mp, this.rng.int(p.base[0], p.base[1])); t.mp += d; ev.lines.push(`${t.name}のMPが${d}回復した！`); ev.upd.push(t); }
} break;
case 'escape': {
if (!this.canFlee) {
ev.lines.push('しかし逃げられない！');
break;
}
ev.lines.push('辺りがけむりに包まれた！', 'うまく逃げ切れた！');
ev.fx = { type: 'flee' };
this.pendingEnd = { outcome: 'flee' };
break;
}
default: ev.lines.push('しかし何も起こらなかった！');
}
}


callHelp(c, eff, ev) {
const count = eff.count || 1;
const room = 7 - this.aliveEnemies().length;
const sp = eff.species || c.species;
if (room <= 0 || (!eff.count && !this.rng.chance(0.55))) {
ev.lines.push('しかし何も来なかった！');
return;
}
const n = Math.min(room, count);
const added = this.addEnemies(Array(n).fill(sp));
for (const m of added) m.atb = this.rng.float(0, 30);
ev.lines.push(n > 1 ? `${MONSTERS[sp].name}が${n}ひき現れた！` : `${added[0].name}が現れた！`);
ev.joined = added.map(pub);
c.helpCalls = (c.helpCalls || 0) + 1;
}


checkPhase(t, ev) {
const phases = MONSTERS[t.species]?.phases || [];
for (let i = 0; i < phases.length; i++) {
const p = phases[i];
if (t.phaseDone?.[i]) continue;
if (t.hp / t.maxHp < p.hpBelow) {
t.phaseDone = t.phaseDone || {};
t.phaseDone[i] = true;
ev.phaseLines = (ev.phaseLines || []).concat(p.msg || []);

if (p.buff?.atk) t.buffs.atk = { mult: p.buff.atk, left: Infinity };
if (p.debuff?.def) t.debuffs.def = { mult: p.debuff.def, left: Infinity };
if (p.turns) t.turns = p.turns;

if (p.speed) t.speed = (t.speed || 1) * p.speed;
if (p.addActions) t.actions = t.actions.concat(p.addActions);
if (p.summon) {
const room = 7 - this.aliveEnemies().length;
const list = p.summon.slice(0, Math.max(0, room));
if (list.length) {
const added = this.addEnemies(list);
for (const m of added) m.atb = this.rng.float(0, 40);
ev.joined = (ev.joined || []).concat(added.map(pub));
ev.phaseLines.push(`${MONSTERS[list[0]].name}が${list.length}ひき現れた！`);
}
}
ev.phase = true;
}
}

earthStop(this, t, ev);

finalPhase(this, t, ev);

tokei6Phase(this, t, ev);
if (ev.phaseLines && !ev.phaseQueued) {
ev.phaseQueued = true;

const lines = ev.phaseLines;
ev.postLines = (ev.postLines || []).concat(lines);
}
}


checkEnd() {
if (this.pendingEnd || this.over) return;
if (!this.aliveEnemies().length) {
this.pendingEnd = { outcome: 'win' };
} else if (!this.aliveAllies().length) {
this.pendingEnd = { outcome: 'lose' };
}
if (this.pendingEnd) this.queue = [];
}

endBattle(res) {
this.over = true;
this.pendingEnd = null;
this.result = {
outcome: res.outcome,
killed: this.killed.slice(),
fled: this.fledEnemies.slice(),
allies: this.allies.map((a) => ({ id: a.id, charId: a.charId, hp: a.hp, mp: a.mp, alive: a.alive, poison: !!a.status.poison })),
};
this.emit({ t: 'end', outcome: res.outcome });
}


snapshot() {
return {
id: this.id,
bg: this.bg,
bgm: this.bgm,
boss: this.boss,
canFlee: this.canFlee,
noSpells: this.noSpells,

dualUsed: [...this.dualUsed],

mirror: mirrorSnap(this),

temple: templeSnap(this),

weather: weatherSnap(this),

spica: c9aSnap(this),

enemyRate: this.enemyRate,
speed: this.speed,
textSpeed: this.textSpeed,

wait: this.wait,

talkWait: this.talkWait,
talkSeq: this.talk?.seq || 0,
combatants: this.combatants.filter((c) => !c.fled).map(pub),
};
}
}





export function autoOffFor(char, abilities) {
return sameNameOff(offList(char), abilities);
}
export function cmdOffFor(char, abilities) {
return sameNameOff(offList(char), abilities);
}
export function allyFromCharacter(char, init = {}) {
const st = computeStats(char);
const abilities = init.abilities || learnedAbilities(char);
return {
side: 'ally',
kind: init.kind || 'player',
name: char.name,
charId: char.id,
controller: init.controller || null,
auto: !!init.auto,

tactics: normTactic(init.tactics || char.tactics) || 'balanced',

tacBy: init.tacBy !== undefined ? init.tacBy : (init.kind || 'player') === 'player' ? char.id : null,
manualTac: !!init.manual,
look: char.look,
job: char.job,

eq: char.equip ? shownEquipKey(char) : '',
mon: colorMon(char.species, char.color),
lv: char.level,
maxHp: st.maxHp,
hp: Math.max(0, Math.min(st.maxHp, char.hp ?? st.maxHp)),
maxMp: st.maxMp,
mp: Math.max(0, Math.min(st.maxMp, char.mp ?? st.maxMp)),
atk: st.atk, dfn: st.dfn, agi: st.agi, mag: st.mag, healPow: st.heal,
weaponCat: st.weaponCat,
weaponId: char.equip?.weapon || null, // エフェクト用（ぶきごとに みためを かえる）

acc: char.equip?.acc || null,
onHit: st.onHit,
crit: st.crit || 0, mpRegen: st.mpRegen || 0, // レア装備: 会心の 出やすさ・行動ごとの MP回復（第31回）

jb: st.jb ? { ...st.jb } : null,

...(char.species ? {} : gearFxActor(char)),
resist: { ...st.resist },
race: char.species ? (MONSTERS[char.species]?.race || 'beast') : 'human',
abilities,

autoOff: autoOffFor(char, abilities),

cmdOff: cmdOffFor(char, abilities),
penChar: { job: char.job, jobs: char.jobs },


favs: char.species ? [] : (Array.isArray(char.favorites) ? favCap(char.favorites) : []),

use: char.species ? null : { ...(char.skillUse || {}) },
hiraNew: [],
atb: 0, ready: false, queued: false,
buffs: {}, debuffs: {}, status: char.status?.poison ? { poison: { turns: 99 } } : {},
alive: (char.hp ?? 1) > 0,
charge: 1,
cover: null,
};
}



export function dmgKFor(d, allies) {
const al = (allies || []).filter((a) => a.kind !== 'guest');
const players = al.filter((a) => a.kind === 'player').length;
let r = 1;
if (al.length === 1 && d.solo != null) r = d.solo;
else if (al.length >= 2 && al.length <= 3 && al.every((a) => a.kind === 'player') && Array.isArray(d.bare)) r = d.bare[al.length - 2] ?? 1;
else if (Array.isArray(d.few)) r = d.few[Math.max(1, Math.min(5, players || 4)) - 1] ?? 1;
return (d.k ?? 1) * r;
}





const softSum = new WeakMap(); // その 行動で もう 受けた ぶん（画面には 送らない）
export function softHit(c, t, dmg, ev) {
if (ev?.big) {
if (c.tellK > 0) dmg = Math.max(1, Math.round(dmg * c.tellK));
if (!t.defending) return dmg;
}
if (!c.soft || ev?.id !== c.id) return dmg;
const { from, k, top } = c.soft;
const f = (x) => (x <= from ? x : Math.min(top, from + (x - from) * k));
if (!softSum.has(ev)) softSum.set(ev, {});
const raw = softSum.get(ev);
const r0 = raw[t.id] || 0, r1 = (raw[t.id] = r0 + dmg / t.maxHp);
return Math.max(1, Math.round((f(r1) - f(r0)) * t.maxHp));
}

export function enemyFromSpecies(sp) {
const m = MONSTERS[sp];
if (!m) throw new Error('unknown monster ' + sp);
return {
side: 'enemy', kind: 'monster', species: sp,
name: m.name, baseName: m.name, letter: '',
lv: m.lv, maxHp: m.hp, hp: m.hp, maxMp: m.mp || 0, mp: m.mp || 0,
atk: m.str, dfn: m.def, agi: m.agi, mag: m.mag || 0, healPow: m.mag || 0,
dmgK: m.dmgK || 0, spdK: m.spdK || null, soft: m.soft || null,
resist: { ...(m.resist || {}) }, race: m.race, metal: !!m.metal, flying: !!m.flying, boss: !!m.boss,
turns: m.turns || 1, size: m.size,

speed: m.speed || (m.boss ? ATB.boss : 1),
actions: m.actions.slice(),
abilities: [],
atb: 0, ready: false, queued: false,
buffs: {}, debuffs: {}, status: {},
alive: true, charge: 1, telegraph: null, used: {}, recent: [],
};
}



function fmtLine(tmpl, c, t) {
return String(tmpl).replaceAll('{a}', c.name).replaceAll('{t}', t ? t.name : '');
}


export function affinityOf(r) {
if (r === 0) return 'null';
if (r >= 1.2) return 'weak';
if (r <= 0.8) return 'resist';
return 'normal';
}

export function pub(c) {
const st = Object.keys(c.status || {});

const lvTag = (b) => (b?.lv >= 2 ? '2' : '');
const buffs = [...Object.entries(c.buffs || {}).filter(([, b]) => b).map(([k, b]) => '+' + k + lvTag(b)), ...Object.entries(c.debuffs || {}).filter(([, b]) => b).map(([k, b]) => '-' + k + lvTag(b))];

const buffLeft = {};
for (const [sign, map] of [['+', c.buffs], ['-', c.debuffs]]) {
for (const [k, b] of Object.entries(map || {})) if (b && Number.isFinite(b.left)) buffLeft[sign + k] = b.left;
}
return {
id: c.id, side: c.side, kind: c.kind, name: c.name, species: c.species, charId: c.charId,
controller: c.controller, auto: c.auto, look: c.look, job: c.job, eq: c.eq, mon: c.mon, lv: c.lv,
waitDual: c.waitDual ? { id: c.waitDual.id, partner: c.waitDual.partner, partners: c.waitDual.partners } : null, dualTarget: c.dualTarget || null, dualWith: c.dualWith || null, dualHold: !!c.dualHold,
hp: c.hp, maxHp: c.maxHp, mp: c.mp, maxMp: c.maxMp,
atb: Math.round(c.atb * 10) / 10, rate: atbRate(c),
ready: !!c.ready, queued: !!c.queued, alive: !!c.alive, fled: !!c.fled, status: st, buffs, buffLeft,
defending: !!c.defending, telegraph: !!c.telegraph, stance: c.stance?.kind || null, boss: !!c.boss, size: c.size, slot: c.slot,

regen: c.regen ? leftOf(c.regen) : undefined,

chant: c.chant ? Math.min(1, Math.round((c.chant.dmg / c.chant.need) * 100) / 100) : null,
chantSpell: !!c.chant?.spell,

shade: !!c.shade,

burrow: c.burrow ? (c.burrow.warned ? 2 : 1) : 0,

acc: c.side === 'ally' ? c.acc || null : undefined,
accUsed: c.side === 'ally' ? !!c.equipUsed?.length : undefined,

gearUses: c.side === 'ally' && c.gearUses?.length ? c.gearUses : undefined,
abilities: c.side === 'ally' ? c.abilities : undefined,
weaponCat: c.side === 'ally' ? c.weaponCat : undefined,

reach: c.side === 'ally' && c.gearReach ? c.gearReach : undefined,

atkWk: c.side === 'ally' ? atkWkOf(c) : undefined,
pc: c.side === 'ally' ? c.penChar : undefined,

hiraSoon: c.side === 'ally' ? hiraSoonOf(c) : undefined,


pow: c.side === 'ally' ? { mag: Math.round(effMag(c)), heal: Math.round(c.healPow || 0), ki: kiPub(c).ki } : undefined,
favs: c.side === 'ally' ? c.favs : undefined,

cmdOff: c.side === 'ally' && c.cmdOff?.length ? c.cmdOff : undefined,

autoOff: c.side === 'ally' && c.autoOff?.length ? c.autoOff : undefined,
tactics: c.side === 'ally' ? (c.manualTac ? 'manual' : c.tactics) : undefined,
tacBy: c.side === 'ally' ? c.tacBy || null : undefined,
covering: c.cover ? c.cover.target : null,
coverLeft: c.cover && Number.isFinite(c.cover.left) ? c.cover.left : undefined,

...templePub(c),

...towerPub(c),

...r51bPub(c),

...r82aPub(c),

...r82bPub(c),

...r83bPub(c),

...r83aPub(c),

...r84bPub(c),

...r84aPub(c),

...r85bPub(c),

...r85aPub(c),

...r86bPub(c),

...r86aPub(c),

...r88mPub(c),

...c9aPub(c),

...stateR134Pub(c),

...kiPub(c),
};
}


export function effAgi(c) {
let v = c.agi;
if (c.buffs?.agi) v *= c.buffs.agi.mult;
if (c.debuffs?.agi) v *= c.debuffs.agi.mult;
return v;
}
export function effAtk(c) {
let v = c.atk;
if (c.buffs?.atk) v *= c.buffs.atk.mult;
if (c.debuffs?.atk) v *= c.debuffs.atk.mult;
return v;
}
export function effMag(c) {
let v = c.mag || 0;
if (c.buffs?.mag) v *= c.buffs.mag.mult;
if (c.debuffs?.mag) v *= c.debuffs.mag.mult;
return v;
}
export function effDfn(c) {
let v = c.dfn;
if (c.buffs?.def) v *= c.buffs.def.mult;
if (c.debuffs?.def) v *= c.debuffs.def.mult;
return v;
}


export function gritMult(c) {
const g = c?.side === 'ally' ? JOBS[c.job]?.passive?.grit : 0;
if (!g || !(c.maxHp > 0)) return 1;
return 1 + g * clamp(1 - c.hp / c.maxHp, 0, 1);
}


export const SEALED_REASON = 'ここでは呪文がふうじられている！';
export function spellSealed(a) {
return !!a && (a.kind === 'spell' || !!a.spellLike || a.effect?.type === 'mahouken');
}


function statLabel(stat) {
return { atk: '攻撃力', def: '守備力', agi: '素早さ', mag: '魔力', eva: 'かいひりつ', breath: 'ブレスたいせい' }[stat] || stat;
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function avg(arr) { return arr.length ? arr.reduce((s, x) => s + x, 0) / arr.length : 0; }
