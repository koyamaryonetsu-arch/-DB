
import { Battle, normBattleSettings, waitOn } from '../battle.js?v=d0c8a3112ff6';
import { scaleExp, difficultyOf, rewardExp, rewardGold } from '../data/difficulty.js?v=d0c8a3112ff6';
import { POWDER, powderLeft } from '../data/friend-powder.js?v=d0c8a3112ff6';
import { MONSTERS } from '../data/monsters.js?v=d0c8a3112ff6';
import { ITEMS } from '../data/items.js?v=d0c8a3112ff6';
import { pkExpMult, pkGoldMult, ballBefriendMult } from '../gear-r88-pokemon.js?v=d0c8a3112ff6'; // 第88回 G16班: がくしゅうそうち・おまもりこばん・ボール
import { abilityLabel } from '../ability-label.js?v=d0c8a3112ff6';
import { JOBS } from '../data/jobs.js?v=d0c8a3112ff6';
import { FIXED_ENCOUNTERS, ZONE_BG } from '../data/encounters.js?v=d0c8a3112ff6';
import { expGain, battleCatchLv } from '../data/exp-slow.js?v=d0c8a3112ff6';
import { gainExp, gainJobBattles, jobTrainMult, itemCount, removeItem, addItem, ownsItem, computeStats, fullHeal, hasKeyItem } from '../stats.js?v=d0c8a3112ff6';

import { applyPrep, scaleByPeople, tierRepeatExp, peopleCount } from '../data/quests-v2.js?v=d0c8a3112ff6';

import { jqBattleMod, jqRoadMod, jqPartyLv } from '../data/jq-monsters.js?v=d0c8a3112ff6';

import { jobLevelCap } from '../data/job-trials.js?v=d0c8a3112ff6';
import { befriendShare } from './recruit-share.js?v=d0c8a3112ff6';
import { GUESTS } from '../data/shops.js?v=d0c8a3112ff6';
import { guestForBattle, scaleGuestActor, guestAfterBattle } from '../guest-rule.js?v=d0c8a3112ff6';
import { partyOf, creditSupportOwner, growCompanion, rollBefriend, befriendChance, befriendLevel, noteSeen, noteTried, noteDrop, selfPosOf, PARTY_MAX } from './party.js?v=d0c8a3112ff6';
import { rollDrops, stealPick } from '../data/loot.js?v=d0c8a3112ff6';
import { MAPS } from '../maps/index.js?v=d0c8a3112ff6';
import { scaleEnemy, scaledRewardBonus } from '../data/treasure.js?v=d0c8a3112ff6';
import { treasureAfterBattle } from './treasure.js?v=d0c8a3112ff6';
import { wipeGoldLoss, bankGold } from './bank.js?v=d0c8a3112ff6';
import { lureOn, lureGroup } from './field27.js?v=d0c8a3112ff6';
import { wagonShare, wagonBattleSwap } from './wagon.js?v=d0c8a3112ff6';
import { growthSummary } from './growth.js?v=d0c8a3112ff6';
import { topLevel, battleTeamChars, expHatMult, wipeGuard } from './perks.js?v=d0c8a3112ff6';
import { wipeShare } from '../data/items-r81.js?v=d0c8a3112ff6';
import { battleTactics, battleAutoOff } from './tactics.js?v=d0c8a3112ff6';

import { isNightFor } from './clock.js?v=d0c8a3112ff6';

import { MONSTER_FRIENDS } from '../data/companions.js?v=d0c8a3112ff6';

import { boardHirameki, boardDual } from './family-board.js?v=d0c8a3112ff6';

import { addFeats, phantomAfterBattle } from './phantom.js?v=d0c8a3112ff6';

import { tokiPhantomAfter } from './tokei-phantom.js?v=d0c8a3112ff6';

import { missionBattle, missionFriend } from './missions.js?v=d0c8a3112ff6';

import { bossHintAfter } from './boss-hints.js?v=d0c8a3112ff6';

import { JOIN_NEAR, JOIN_LAG } from '../join-rule.js?v=d0c8a3112ff6';
import { c9aMossWin } from './c9a-steps.js?v=d0c8a3112ff6';

import { addWkHits } from '../skill-identity.js?v=d0c8a3112ff6';

import { spicaHelpHidden9d } from './c9d-steps.js?v=d0c8a3112ff6';

import { takePower10d } from './c10d-steps.js?v=d0c8a3112ff6';

import { favLearned } from '../favorites.js?v=d0c8a3112ff6';

let battleSeq = 1;


export const JOIN_RADIUS = 10;


export const RESULT_MAX_MS = 120000;
export const AFTER_RESULT_MS = 2500;


export const LATE_JOIN_RADIUS = JOIN_NEAR;


export function battleSessions(world, s) {
const p = partyOf(world, s);
const out = [s];
for (const sid of p?.members || []) {
if (sid === s.id) continue;
const m = world.sessions.get(sid);

if (!m || !m.inWorld || m.busy || m.away || m.flying || m.map !== s.map || readingResult(m)) continue;
if (Math.hypot(m.x - s.x, m.y - s.y) > JOIN_RADIUS) continue;
out.push(m);
}
return out;
}



export function remoteJoinable(ctx) {
const o = ctx?.opts || {};
if (!o.fixed || o.solo || o.monarena || ctx.mineFor) return false;
const enc = FIXED_ENCOUNTERS[o.fixed];
if (enc?.arena || enc?.sugoroku || enc?.solo) return false;
return !MAPS[ctx.map]?.sd;
}


function busyReason(s) {
if (s.busy === 'script') return '今は入れない（会話の途中）';
if (s.busy === 'battle') return '今は入れない（戦いの途中）';
return '今は入れない（ほかのことをしている）';
}






export function joinBattle(world, s, targetSid, { remote = false } = {}) {
if (!s.inWorld || s.away) return { ok: false };
const t = world.sessions.get(targetSid);
if (!t || t === s || !s.partyId || t.partyId !== s.partyId) return { ok: false, reason: 'その戦いには入れない' };
const ctx = t.busy === 'battle' ? world.battles.get(t.battleId) : null;
if (!ctx || ctx.battle.over) return { ok: false, reason: '戦いは、もう終わった' };
if (ctx.sids.includes(s.id)) return { ok: false };

if (ctx.opts.solo) return { ok: false, reason: 'これは1人で戦うけいこだ…' };
if (ctx.battle.pendingEnd) return { ok: false, reason: 'もうすぐ戦いが終わる…' };

const sameRun = s.busy === 'script' && !!s.runId && s.runId === ctx.runId;
if (s.busy && !sameRun) return { ok: false, reason: busyReason(s) };
if (s.flying) return { ok: false, reason: '空を飛んでいる間は入れない。\n地面に降りてから入ろう' };
if (remote) {
if (!remoteJoinable(ctx)) return { ok: false, reason: 'この戦いには、そばへ行くと入れる' };
} else {

const near = ctx.sids.some((sid) => {
const m = world.sessions.get(sid);
return m && m.map === s.map && Math.hypot(m.x - s.x, m.y - s.y) <= LATE_JOIN_RADIUS + JOIN_LAG;
});
if (!near) return { ok: false, reason: remoteJoinable(ctx) ? 'もう少し近づこう\n（「戦いに入る」ボタンでも入れる）' : 'もう少し近づこう' };
}

if (ctx.battle.allies.filter((a) => a.kind !== 'guest').length >= PARTY_MAX) return { ok: false, reason: '戦いの場所がいっぱいだ…' };
const a = ctx.battle.joinAlly({ char: s.char, kind: 'player', controller: s.id, auto: !!s.char.battleSettings?.auto });
ctx.actorMap[a.id] = { type: 'human', sid: s.id, char: s.char };
noteSeen(s.char, [...new Set(ctx.battle.combatants.filter((x) => x.side === 'enemy').map((x) => x.species))]);
ctx.sids.push(s.id);
s.busy = 'battle';
s.battleId = ctx.id;
s.moving = false;

for (const ally of ctx.battle.allies) {
const who = ctx.actorMap[ally.id];
if (who?.type === 'support' && who.owner === s.charId && who.manual && !ally.controller) {
ally.controller = s.id;
ctx.battle.setAuto(ally.id, !!s.char.battleSettings?.auto);
}
}
world.send(s, { t: 'battleStart', snap: ctx.battle.snapshot(), mine: mineOf(ctx, s.id), boss: !!ctx.opts.boss, story: !!ctx.opts.fixed, joined: true });
world.broadcastPositions = true;

const p = world.parties.get(ctx.partyId);
if (p && p.members.length > 1) world.sendParty(p);
return { ok: true };
}




function busyAfter(world, m, ctx) {
const inRun = !!ctx.resolve && !!ctx.runId && m.runId === ctx.runId && !!world.runs?.get(ctx.runId);
m.busy = inRun ? 'script' : null;
}


export function readingResult(s) {
return !!s.reading && s.invuln > 0;
}


export function resultDone(world, s) {

const fol = s.resultFollowers;
s.resultFollowers = null;
for (const sid of fol || []) {
const m = world.sessions.get(sid);
if (m?.reading) world.send(m, { t: 'resultClose', id: s.resultFollowId });
}
if (!s.reading) return;
s.reading = false;
s.invuln = Math.min(s.invuln, AFTER_RESULT_MS);
}


export function enemyRateFor(world, party, sessions) {
const leader = (party && world.sessions.get(party.leader)) || sessions?.[0];
return difficultyOf(leader?.char).enemy;
}


export function mineOf(ctx, sid) {

if (ctx.mineFor) return ctx.mineFor(sid);
const out = ctx.battle.allies.filter((a) => a.controller === sid);
out.sort((x, y) => (x.kind === 'player' ? 0 : 1) - (y.kind === 'player' ? 0 : 1));
return out.map((a) => a.id);
}

function makeBattle(world, sessions, party, enemies, opts) {
const leader = world.sessions.get(party.leader) || sessions[0];
const settings = leader.char.battleSettings || {};
const allies = [];
const actorMap = {};
const entries = []; // ならびの じゅん（先頭ほど 敵に ねらわれやすい）


const sups = (opts.solo ? [] : party.supports).map((sup) => {
const tac = sup.char.tactics || 'balanced';
const owner = tac === 'manual' ? sessions.find((m) => m.charId === sup.owner) : null;
return {
map: { type: 'support', key: sup.key, owner: sup.owner, kind: sup.kind, char: sup.char, manual: tac === 'manual' },
ally: {
char: sup.char, kind: sup.kind === 'monster' ? 'monster' : 'support',
controller: owner ? owner.id : null, auto: owner ? !!owner.char.battleSettings?.auto : true,
tactics: tac === 'manual' ? 'balanced' : tac, tacBy: sup.owner, manual: tac === 'manual',
},
};
});
const humans = sessions.map((m) => ({
map: { type: 'human', sid: m.id, char: m.char },
ally: { char: m.char, kind: 'player', controller: m.id, auto: !!m.char.battleSettings?.auto },
}));
const pos = Math.max(0, Math.min(sups.length, selfPosOf(world, party)));
entries.push(...sups.slice(0, pos), ...humans, ...sups.slice(pos));
for (const e of entries) allies.push(e.ally);

const guests = opts.solo ? [] : party.guests.slice(0, Math.max(0, PARTY_MAX - allies.length));


const famChars = entries.filter((e) => e.map.type === 'human' || e.map.kind === 'family').map((e) => e.ally.char);
const ruled = guests.map((g) => (GUESTS[g.id] ? guestForBattle(GUESTS[g.id], famChars.length ? famChars : entries.map((e) => e.ally.char), g.char) : null));
guests.forEach((g, j) => allies.push({ char: ruled[j]?.char || g.char, kind: 'guest', auto: true, tactics: g.char.tactics }));
const b = new Battle({
id: 'b' + (battleSeq++),
rng: world.rng,
allies,
enemies,
...normBattleSettings(settings),
wait: waitOn(settings), // 第118回 R2（M5）: ウェイトは はじめから ON（リーダーの 設定。battle.js の waitOn）

talkWait: !!world.talkWait,
canFlee: opts.canFlee !== false,
boss: !!opts.boss,

noSpells: !!MAPS[sessions[0]?.map]?.noSpells,
bg: opts.bg,
bgm: opts.bgm,
preemptive: opts.preemptive || null,



enemyMod: opts.enemyMod || (opts.enemyLv ? (m) => scaleEnemy(m, opts.enemyLv, opts.enemyPow, { curve: !!opts.enemyCurve }) : null),

enemyRate: enemyRateFor(world, party, sessions),
hooks: {


leaderFlag: (id) => !spicaHelpHidden9d(world, sessions, id) && !!leader?.char?.flags?.[id],

c10dPower: () => takePower10d(world, sessions),

markFlag: (id) => {
for (const m of sessions) if (m.char) m.char.flags = { ...(m.char.flags || {}), [id]: true };
},

night: () => isNightFor(world, leader),
hasItem: (actor, id) => {
const m = actor.controller && world.sessions.get(actor.controller);
return m ? itemCount(m.char, id) > 0 : false;
},
consumeItem: (actor, id) => {
const m = actor.controller && world.sessions.get(actor.controller);
if (!m) return false;
const ok = removeItem(m.char, id, 1);
if (ok) world.sendSelf(m);
return ok;
},

spendGold: (actor, want) => {
const m = actor.controller && world.sessions.get(actor.controller);
if (!m || !(m.char.gold > 0)) return 0;
const paid = Math.min(m.char.gold, Math.max(1, Math.round(want)));
m.char.gold -= paid;
world.sendSelf(m);
return paid;
},

gainGold: (actor, species, mult = 1) => {
const m = (actor.controller && world.sessions.get(actor.controller)) || sessions[0];
const g = rewardGold(Math.round((MONSTERS[species]?.gold || 0) * mult));
if (!m || g <= 0) return 0;
m.char.gold = Math.min(9999999, m.char.gold + g);
world.sendSelf(m);
return g;
},

steal: (actor, species) => {
const m = (actor.controller && world.sessions.get(actor.controller)) || sessions[0];
const id = m ? stealPick(species, world.rng) : null;
if (!id) return null;
addItem(m.char, id, 1);
noteDrop(m.char, species, id);
world.sendSelf(m);
return ITEMS[id].name;
},
},
});

if (opts.setup) opts.setup(b);

let i = 0;
for (const e of entries) actorMap[b.allies[i++].id] = e.map;
guests.forEach((g, j) => {
const a = b.allies[i++];
actorMap[a.id] = { type: 'guest', id: g.id, char: g.char, ruled: !!ruled[j] };
if (ruled[j]) scaleGuestActor(a, ruled[j].plan.k);
});

const boost = Math.max(1, ...sessions.map((m) => JOBS[m.char.job]?.passive?.monsterBoost || 1));
if (boost > 1) {
for (const a of b.allies) if (a.mon) { a.atk = Math.round(a.atk * boost); a.dfn = Math.round(a.dfn * boost); }
}

const seen = [...new Set(enemies)];
for (const m of sessions) noteSeen(m.char, seen);
const ctx = { id: b.id, battle: b, sids: sessions.map((m) => m.id), partyId: party.id, map: sessions[0].map, actorMap, opts };
world.battles.set(ctx.id, ctx);
for (const m of sessions) {
m.busy = 'battle';
m.battleId = ctx.id;
world.send(m, { t: 'battleStart', snap: b.snapshot(), mine: mineOf(ctx, m.id), boss: !!opts.boss, story: !!opts.fixed, preemptive: opts.preemptive || null });
}
world.broadcastPositions = true;
return ctx;
}

export function startFieldBattle(world, s, sym) {
const party = partyOf(world, s);
const sessions = battleSessions(world, s);
sym.busy = true;
const zone = sym.zone;

let preemptive = null;
const r = world.rng.next();
if (sym.state !== 'chase' && r < 0.12) preemptive = 'ally';
else if (sym.state === 'chase' && r < 0.06) preemptive = 'enemy';

if (sessions.some((m) => lureOn(m, world.now()))) sym.group = lureGroup(world, sym);
const ctx = makeBattle(world, sessions, party, sym.group, {
bg: ZONE_BG[sym.table] || (MAPS[s.map].kind === 'dungeon' ? 'cave' : 'grass'),
bgm: sym.table === 'rare' ? 'battle' : 'battle',
canFlee: true,
preemptive,
symbolId: sym.id,
mapId: s.map,
enemyLv: MAPS[s.map].enemyLv,
enemyPow: MAPS[s.map].enemyPow,
enemyCurve: !!MAPS[s.map].enemyCurve,
});
return ctx;
}




export function startFixedBattle(world, initiator, participants, encId, extra = {}) {
const enc = FIXED_ENCOUNTERS[encId];
const party = partyOf(world, initiator);
const sessions = (enc.solo ? [initiator] : participants).filter((m) => m && m.inWorld);
const enemies = [];
const group = typeof enc.pick === 'function' ? enc.pick(world.now()) : enc.group;
for (const [sp, mn] of group) for (let i = 0; i < mn; i++) enemies.push(sp);


let lvMod = null;
const minLv = enc.partyLv || enc.roadLv;
if (minLv) {
const sups = enc.solo ? [] : party.supports;
const L = jqPartyLv([...sessions.map((m) => m.char), ...sups.map((x) => x.char)], minLv);

const n = peopleCount([...sessions.map(() => ({ kind: 'player' })), ...sups.map((x) => ({ kind: x.kind === 'monster' ? 'monster' : 'support' })), ...(enc.solo ? [] : party.guests.map(() => ({ kind: 'guest' })))].slice(0, 6));
lvMod = jqBattleMod(L, n);

if (enc.roadLv) { const mod = jqRoadMod(L, n, enc.roadHp); lvMod = (m) => mod(scaleEnemy(m, enc.enemyLv, enc.enemyPow)); }
}
return new Promise((resolve) => {
for (const m of sessions) m.busy = null; // だいほんの あいだは busy='script' だが たたかいに きりかえる
const ctx = makeBattle(world, sessions, party, enemies, { bg: enc.bg, bgm: enc.bgm, canFlee: enc.canFlee, boss: enc.boss, fixed: encId, enemyLv: enc.enemyLv, enemyPow: enc.enemyPow, enemyCurve: !!enc.enemyCurve, loseOk: !!enc.loseOk, solo: !!enc.solo, ...(lvMod ? { enemyMod: lvMod } : {}), ...extra,

setup: (b) => { scaleByPeople(b); tierRepeatExp(b, world.sessions.get(party.leader)?.char || initiator.char); extra.setup?.(b); } });

applyPrep(ctx.battle, encId, (id) => hasKeyItem(world.sessions.get(party.leader)?.char || initiator.char, id));
ctx.resolve = resolve;

ctx.runId = initiator.runId || null;

const p = world.parties.get(ctx.partyId);
if (p && p.members.length > 1) world.sendParty(p);
});
}

export function battleTick(world, ctx, dt) {
const evs = ctx.battle.tick(dt);
if (evs.length) {
markDuals(world, ctx, evs);
for (const sid of ctx.sids) {
const m = world.sessions.get(sid);

if (m) world.send(m, { t: 'battleEv', id: ctx.id, evs: ctx.evsFor ? ctx.evsFor(sid, evs) : evs });
}
}

if (ctx.battle.over) (ctx.finish || finishBattle)(world, ctx);
}



export function abortBattle(world, ctx) {
try {
if (!ctx.battle.over) ctx.battle.endBattle({ outcome: 'flee' });
(ctx.finish || finishBattle)(world, ctx);
return;
} catch (e) {
console.error('battle abort error', e);
}

world.battles.delete(ctx.id);
for (const sid of ctx.sids) {
const m = world.sessions.get(sid);
if (!m || m.battleId !== ctx.id) continue;
busyAfter(world, m, ctx);
m.battleId = null;
m.reading = false;
m.invuln = 3000;
world.send(m, { t: 'battleEnd', id: ctx.id, outcome: 'flee', lines: [], levelUp: false, story: !!ctx.resolve });
world.sendSelf(m);
}
if (ctx.resolve) ctx.resolve('flee');
}


function markDuals(world, ctx, evs) {
for (const ev of evs) {
const d = ev.dual;
if (!d?.id) continue;
ctx.mDual = (ctx.mDual || 0) + 1; // 家族ミッション（world/missions.js）
const fresh = [];
for (const id of d.m || [d.a, d.b]) {
const who = ctx.actorMap[id];
const ch = who?.type === 'human' ? who.char : who?.type === 'support' ? world.data.characters[who.owner] : null;
if (ch && !ch.dualSeen?.[d.id]) {
ch.dualSeen = { ...(ch.dualSeen || {}), [d.id]: 1 };
if (!fresh.includes(ch)) fresh.push(ch);
}
}

if (fresh.length) boardDual(world, fresh, d.id);
}
}

export function battleCommand(world, s, msg) {
const ctx = world.battles.get(s.battleId);
if (!ctx) return;
const b = ctx.battle;

if (msg.talk !== undefined) return b.talkRead?.(s.id, Number(msg.talk));
if (msg.auto !== undefined) {
const a = b.get(msg.actor);
if (a && a.controller === s.id) {
b.setAuto(msg.actor, !!msg.auto);
if (a.kind === 'player') s.char.battleSettings = { ...(s.char.battleSettings || {}), auto: !!msg.auto };
}
return;
}

if (msg.cmd?.type === 'swap') return wagonBattleSwap(world, s, ctx, msg);


if (msg.tactics !== undefined) return (ctx.tactics || battleTactics)(world, s, ctx, msg);

if (msg.autoOff !== undefined) return battleAutoOff(world, s, ctx, msg);
const r = b.command(msg.actor, msg.cmd, s.id);
if (!r.ok) world.send(s, { t: 'battleRej', reason: r.reason || 'できません' });
}


export function battleLeave(world, s) {
const ctx = world.battles.get(s.battleId);
if (!ctx) return;
for (const a of ctx.battle.allies) if (a.controller === s.id) ctx.battle.setAuto(a.id, true);
}

function finishBattle(world, ctx) {
world.battles.delete(ctx.id);
const b = ctx.battle;
const res = b.result;
const party = world.parties.get(ctx.partyId);
const sessions = ctx.sids.map((sid) => world.sessions.get(sid)).filter(Boolean);

missionBattle(world, ctx, sessions);

for (const a of b.allies) {
const who = ctx.actorMap[a.id];
const ch = who?.char;
if (!ch) continue;

if (who.ruled) guestAfterBattle(ch, a);
else {
ch.hp = a.alive ? a.hp : 0;
ch.mp = a.mp;
}
ch.status = a.status.poison && a.alive ? { poison: true } : {};
}

for (const a of b.allies) {
if (!a.wkHit?.size) continue;
const who = ctx.actorMap[a.id];
if (!who?.char || who.type === 'guest' || who.char.species) continue;
const real = who.kind === 'family' && String(who.key || '').startsWith('fam:') ? world.data.characters?.[who.key.slice(4)] : who.char;
if (real && !real.species) addWkHits(real, a.wkHit);
}

const hiraLines = [];


const featChars = [];
for (const a of b.allies) {
const who = ctx.actorMap[a.id];
if (!who?.char || !a.feat || who.type === 'guest' || who.char.species) continue;
const real = who.kind === 'family' && String(who.key || '').startsWith('fam:') ? world.data.characters?.[who.key.slice(4)] : who.char;
if (!real || real.species) continue;
addFeats(real, a.feat);
if (who.type === 'support') featChars.push({ char: real, owner: who.owner });
}
for (const a of b.allies) {
const who = ctx.actorMap[a.id];
const ch = who?.char;
if (!ch || !a.use || who.type === 'guest' || who.kind === 'family') continue;
ch.skillUse = { ...a.use };
if (a.hiraNew?.length) {
ch.hirameki = [...new Set([...(Array.isArray(ch.hirameki) ? ch.hirameki : []), ...a.hiraNew])];

favLearned(ch, a.hiraNew);
for (const id of a.hiraNew) hiraLines.push(`★ ${ch.name}は「${abilityLabel(id, ch)}」をひらめいた！（これからも使える）`);
boardHirameki(world, ch, a.hiraNew);
}
}

const outcome = res.outcome;
const perSession = {};
let befriend = null;
if (outcome === 'win') {
let exp = 0, gold = 0;
for (const sp of res.killed) {
const m = MONSTERS[sp];
exp += m.exp;
gold += m.gold;
}
const bonus = scaledRewardBonus(b); // 強くした 魔物の ぶん
exp += bonus.exp;
gold += bonus.gold;


const goldMult = Math.max(1, ...Object.values(ctx.actorMap).map((w) => JOBS[w?.char?.job]?.passive?.gold || MONSTER_FRIENDS[w?.char?.species]?.passive?.gold || 1));

exp = rewardExp(exp);
gold = rewardGold(Math.round(gold * goldMult));


const oneBlow = (b.allyActs || 0) <= 1;
const trainN = (b.boss ? 3 : 1) * jobTrainMult(oneBlow);
const leaderName = sessions[0]?.char.name || '';


const top = topLevel(battleTeamChars(world, ctx));
const hat = (ch) => expHatMult(ch, top);

const catchLv = battleCatchLv(b);

const own = {};
for (const m of sessions) {
const c = m.char;

const hm = hat(c);

const pkX = pkExpMult(c), pkG = pkGoldMult(c);
const myExp = pkX > 1 ? Math.round(scaleExp(c, exp) * hm * pkX) : scaleExp(c, exp) * hm;
const myGold = pkG > 1 ? Math.round(gold * pkG) : gold;
const lines = [];
lines.push(res.killed.length ? '魔物たちをやっつけた！' : '戦いに勝った！');

const gotExp = expGain(c, myExp, catchLv);
if (gotExp > 0) lines.push(`${c.name}は${gotExp}ポイントの経験値をかくとく！${hm > 1 ? '（しあわせのぼうしで2倍）' : ''}${pkX > 1 ? '（がくしゅうそうちでふえた）' : ''}`);
if (myGold > 0) lines.push(`${myGold}ゴールドを手に入れた！${pkG > 1 ? '（おまもりこばんでふえた）' : ''}`);
c.gold = Math.min(9999999, c.gold + myGold);
for (const sp of res.killed) c.kills[sp] = (c.kills[sp] || 0) + 1;

const drops = [];
for (const sp of res.killed) {
for (const id of rollDrops(sp, world.rng, { map: ctx.map })) {
if (ITEMS[id].unique && ownsItem(c, id)) continue; // ボスの 品は 1人 1つ
addItem(c, id, 1);
noteDrop(c, sp, id);
drops.push(id);

lines.push(`${MONSTERS[sp].name}は${ITEMS[id].name}を持っていた！`);
}

const medal = MONSTERS[sp]?.drops?.medal;
if (medal) {
c.medalSpots = c.medalSpots && typeof c.medalSpots === 'object' ? c.medalSpots : {};
if (!c.medalSpots[medal]) {
c.medalSpots[medal] = world.now();
lines.push(`${MONSTERS[sp].name}は小さなメダルを持っていた！`);
}
}
}
const ups = gainExp(c, myExp, { catchLv });
let jups = [];
if (JOBS[c.job] && (c.jobs[c.job]?.lv || 1) < jobLevelCap(c, c.job)) {
jups = gainJobBattles(c, trainN);
if (oneBlow) lines.push('（一撃で終わったので、職業の修行は半分）');
}
own[m.id] = growthSummary(c.name, ups, jups, c, { self: true });
perSession[m.id] = { lines, levelUp: ups.length > 0, jobUp: jups.length > 0, drops };
}

const compRows = [], compNotes = [], expLines = [];
const grow = (ch, x, trains) => {
const { ups, jups } = growCompanion(ch, x * hat(ch), trains, catchLv);
const g = growthSummary(ch.name, ups, jups, ch);
compRows.push(...g.lines);
compNotes.push(...g.notes);
};
for (const a of b.allies) {
const who = ctx.actorMap[a.id];
if (who?.type !== 'support' || !who.char) continue;
if (who.kind === 'family') {
if (who.char.ownerId) creditSupportOwner(world, who.char.ownerId, scaleExp(world.data.characters[who.char.ownerId], exp) * hat(who.char), gold, leaderName, catchLv);
continue;
}
const trains = !who.char.species ? trainN : 0;

grow(who.char, scaleExp(world.data.characters[who.owner], exp), trains);
}

wagonShare(world, ctx, { exp, trainN, grow, mult: hat, say: (l) => expLines.push(l) });

for (const m of sessions) {
const L = perSession[m.id].lines;
L.push(...expLines);
const rows = [...own[m.id].lines];
for (const o of sessions) if (o !== m) rows.push(...own[o.id].lines);
rows.push(...compRows);
L.push(...rows, ...own[m.id].notes, ...compNotes);
perSession[m.id].levelUp = rows.length > 0;
}

if (!ctx.resolve && !b.boss && res.killed.length && !MAPS[ctx.map]?.noBefriend) {
const target = sessions.find((m) => m.id === party?.leader) || sessions[0];

let mult = Math.max(1, ...b.allies.map((a) => JOBS[a.job]?.passive?.befriend || 1));
mult *= ballBefriendMult(b.allies); // 第88回 G16班: ボール（いちばん 大きい 1つ。gear-r88-pokemon.js）


const can = !!target?.char?.flags?.monster_bond && res.killed.some((x) => befriendChance(target.char, x) > 0);
const powdered = can ? sessions.filter((m) => powderLeft(m.char) > 0) : [];
if (powdered.length) mult *= POWDER.mult;
const info = {};
const sp = target && rollBefriend(world, target.char, res.killed, mult, info);
if (sp) befriend = { s: target, species: sp, level: befriendLevel(target.char, sp) };
for (const m of powdered) {
m.char.befriendBoost = powderLeft(m.char) - 1;
if (!m.char.befriendBoost) delete m.char.befriendBoost;
perSession[m.id]?.lines.push(m.char.befriendBoost ? `（仲間の粉の力：残り${m.char.befriendBoost}回）` : '（仲間の粉の力が消えた）');
}

if (info.full && perSession[target.id]) perSession[target.id].lines.push(`${MONSTERS[info.full].name}が仲間になりたそうにしていたが、仲間がいっぱいだ…`, '（酒場でだれかと別れると、また仲間になる）');
}

if (befriend) befriend.share = befriendShare(sessions, befriend.s);
if (befriend) missionFriend(world, sessions);
} else if (outcome === 'lose') {


for (const m of sessions) {
if (ctx.opts.loseOk) {
perSession[m.id] = { lines: [`${m.char.name}たちは力尽きた…`] };
continue;
}

if (MAPS[ctx.map]?.sd) {
perSession[m.id] = { lines: [`${m.char.name}たちは全滅してしまった…`, '秘密のダンジョンでは、お金はへらない。'] };
continue;
}
const lines = [`${m.char.name}たちは全滅してしまった…`];

const guard = wipeGuard(m.char);
const g = wipeGoldLoss(m.char, guard.div);
let note = '';
if (g.lost > 0 && guard.item) {
const thanks = `（${ITEMS[guard.item]?.wipeWord || ITEMS[guard.item]?.name}のおかげで、へったのは${wipeShare(guard.div)}ですんだ）`;
note = `所持金がへってしまった…\n${thanks}${bankGold(m.char) > 0 ? '\n（預かり所のお金は無事だ）' : ''}`;
lines.push(`所持金がへってしまった…（${g.before}G→${g.after}G）`, thanks);
} else if (g.lost > 0) {
note = `所持金が半分になってしまった…${bankGold(m.char) > 0 ? '\n（預かり所のお金は無事だ）' : ''}`;
lines.push(`所持金が半分になってしまった…（${g.before}G→${g.after}G）`);
}
perSession[m.id] = { lines, wipeNote: note };
}
} else if (outcome === 'flee') {
for (const m of sessions) perSession[m.id] = { lines: [] };
}

if (hiraLines.length) for (const m of sessions) (perSession[m.id] = perSession[m.id] || { lines: [] }).lines.push(...hiraLines);

treasureAfterBattle(world, ctx, sessions, perSession);

for (const m of sessions) {
const pn = phantomAfterBattle(world, m.char);
if (pn.length) (perSession[m.id] = perSession[m.id] || { lines: [] }).lines.push(...pn);
}

for (const { char, owner } of featChars) {
const pn = phantomAfterBattle(world, char);
const m = sessions.find((x) => x.charId === owner) || sessions[0];
if (pn.length && m) (perSession[m.id] = perSession[m.id] || { lines: [] }).lines.push(...pn);
}

tokiPhantomAfter(world, ctx, sessions, perSession, outcome);

bossHintAfter(world, ctx, sessions, outcome);


if (ctx.opts.symbolId) {
const ms = world.mapStates.get(ctx.opts.mapId);
const sym = ms?.symbols.get(ctx.opts.symbolId);
if (sym) {
if (outcome === 'win') {
ms.symbols.delete(sym.id);

c9aMossWin(world, sessions[0], ctx.opts.mapId, sym);
}
else {
sym.busy = false;
sym.stun = 3000;
}
}
}


const lead = party ? sessions.find((m) => m.id === party.leader) : null;
const leadReads = !!lead && (perSession[lead.id]?.lines || []).length > 0;
if (lead) { lead.resultFollowers = []; lead.resultFollowId = ctx.id; }
for (const m of sessions) {
busyAfter(world, m, ctx);
m.battleId = null;

m.evoCheck = true;
const r = perSession[m.id] || { lines: [] };

m.reading = r.lines.length > 0;
m.invuln = m.reading ? RESULT_MAX_MS : 3000;
const follow = leadReads && m !== lead && m.reading;
if (follow) lead.resultFollowers.push(m.id);
world.send(m, { t: 'battleEnd', id: ctx.id, outcome, lines: r.lines, levelUp: !!r.levelUp, story: !!ctx.resolve,
...(follow ? { followLeader: lead.char?.name || 'リーダー' } : {}) });
}
if (outcome === 'lose') {

if (ctx.opts.loseOk) for (const m of sessions) fullHeal(m.char);
else for (const m of sessions) world.respawn(m, perSession[m.id]?.wipeNote);
for (const a of b.allies) {
const who = ctx.actorMap[a.id];
if (who && who.type !== 'human' && who.char) fullHeal(who.char);
}
}

for (const m of sessions) noteTried(m.char, ctx.battle.tried);
for (const m of sessions) world.sendSelf(m);
if (party) world.sendParty(party);
world.markDirty();
if (ctx.resolve) ctx.resolve(outcome);
if (befriend && world.sessions.has(befriend.s.id) && !befriend.s.away) world.offerBefriend(befriend.s, befriend.species, befriend.level, befriend.share);
}

