














import { MONSTERS } from './data/monsters.js?v=9507974a6014';
import { ABILITIES } from './data/abilities.js?v=9507974a6014';
import { TERU } from './data/abilities-c9b.js?v=9507974a6014';
import { C9B_DEDEDON, C9B_DISH_IDS, DISH_NAME } from './data/monsters-c9b.js?v=9507974a6014';
import { C9B_ACT1, C9B_BOXES } from './maps/c9b-flags.js?v=9507974a6014';
import { canUse } from './ai.js?v=9507974a6014';

import { pickPeople } from './battle-c9a.js?v=9507974a6014';

import { setupC9c, c9cTurnStart, c9cEffect, c9cDamage, c9cKill, c9cPlan, c9cPub, c9cBusy, c9cTell } from './battle-c9c.js?v=9507974a6014';

import { c9dTele, setupC9d, addSong, songPub, c9dGlow, c9dTurnStart, c9dEffect, c9dDamage, c9dKill, c9dPlan, c9dPub, c9dBusy } from './battle-c9d.js?v=9507974a6014';

import { setupC10a, c10TeruMax, c10aTurnStart, c10aEffect, c10aDamage, c10aPlan, c10aPub, c10aBusy, c10aTell, someoneChooses } from './battle-c10a.js?v=9507974a6014';

import { setupC10b, c10TeruFull, c10bTurnStart, c10bEffect, c10bDamage, c10bKill, c10bPlan, c10bPub, c10bBusy, c10bTell } from './battle-c10b.js?v=9507974a6014';

import { setupC10c, c10TeruLit, c10cTurnStart, c10cEffect, c10cDamage, c10cPlan, c10cPub, c10cBusy, c10cTell } from './battle-c10c.js?v=9507974a6014';

import { setupC10d, c10dTurnStart, c10dEffect, c10dDamage, c10dPlan, c10dPub, c10dBusy, c10dTell } from './battle-c10d.js?v=9507974a6014';

import { setupC11a, setStarDamage, c11aTurnStart, c11aEffect, c11aDamage, c11aPlan, c11aPub, c11aBusy, c11aTell } from './battle-c11a.js?v=9507974a6014';

import { setupC11b, c11bTurnStart, c11bEffect, c11bDamage, c11bPlan, c11bPub, c11bBusy, c11bTell } from './battle-c11b.js?v=9507974a6014';

import { setupC11c, c11cTurnStart, c11cEffect, c11cDamage, c11cPlan, c11cPub, c11cBusy, c11cTell } from './battle-c11c.js?v=9507974a6014';

import { setupC11d, c11dTurnStart, c11dEffect, c11dDamage, c11dPlan, c11dPub, c11dBusy, c11dTell } from './battle-c11d.js?v=9507974a6014';

import { setupC12a, c12aTurnStart, c12aEffect, c12aDamage, c12aPlan, c12aPub, c12aBusy, c12aTell } from './battle-c12a.js?v=9507974a6014';

import { setupC12b, c12bTurnStart, c12bEffect, c12bDamage, c12bPlan, c12bPub, c12bBusy, c12bTell } from './battle-c12b.js?v=9507974a6014';

import { setupC12c, c12cTurnStart, c12cEffect, c12cDamage, c12cPlan, c12cPub, c12cBusy, c12cTell } from './battle-c12c.js?v=9507974a6014';

import { setupC12d, c12dTurnStart, c12dEffect, c12dDamage, c12dPlan, c12dPub, c12dBusy, c12dTell } from './battle-c12d.js?v=9507974a6014';

import { setupC13a, c13aTurnStart, c13aEffect, c13aDamage, c13aPlan, c13aPub, c13aBusy, c13aTell } from './battle-c13a.js?v=9507974a6014';

import { setupC13b, c13bTurnStart, c13bEffect, c13bDamage, c13bPlan, c13bPub, c13bBusy, c13bTell } from './battle-c13b.js?v=9507974a6014';

import { setupC13c, c13cTurnStart, c13cEffect, c13cDamage, c13cPlan, c13cPub, c13cBusy, c13cTell } from './battle-c13c.js?v=9507974a6014';

import { setupC13d, c13dTurnStart, c13dEffect, c13dDamage, c13dPlan, c13dPub, c13dBusy, c13dTell } from './battle-c13d.js?v=9507974a6014';

export { TERU };
export const WATCH = 'm9k_watch';
export const EAT = 'm9k_eat';
export const SULK = 'm9k_sulk';
export const LIGHT = 'm9k_light';
export const JUMPUP = 'm9k_jumpup';
export const JUMP = 'm9k_jump';
export const SOUP = 'm9k_soup';
export const TERU_MAX = 4;
export const TERU_LIT = 3;
export const AUTO_DISH_EVERY = 3;

const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const post = (ev) => (ev.postLines = ev.postLines || []);
const confOf = (m) => MONSTERS[m?.species]?.c9b || null;



export function kingPeople(b) {
if (b?.c9kPeople) return b.c9kPeople;
const al = b?.allies || [];
const p = al.filter((a) => a.kind === 'player').length;
const n = p ? Math.floor(p + al.filter((a) => a.kind === 'monster').length * 0.5) : 0;
return Math.max(1, Math.min(5, n || 4));
}


export function kingConf(m, b = null) {
const c = confOf(m) || {};
const pick = pickPeople(c, b, kingPeople);

const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
return {
watch: pick('watch', c.watch ?? 3), back: c.back ?? 3, late: c.late ?? 6, jump: pick('jump', c.jump ?? 5),
jumpMult: c.jumpMult ?? 1.7, guardCut: c.guardCut ?? 0.6, meat: { up: 1.2, max: 3, ...(c.meat || {}) }, cake: c.cake ?? 0.1,
dark: c.dark ?? true, lit: c.lit ?? TERU_LIT, dish: pick('dish', 1), wait: pick('wait', 0), hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
};
}
export const kingOf = (b) => (b.c9king ? b.get(b.c9king.id) : null);
export const dishesOf = (b) => b.enemies.filter((e) => e.c9d);
export const aliveDishes = (b) => dishesOf(b).filter((e) => e.alive);
export const teruOf = (b) => b.c9sp?.teru || null;
export const litNow = (b) => (teruOf(b)?.lit || 0) > 0;
export const teruReady = (b) => { const t = teruOf(b); return !!t && t.charge >= t.max; };

export function kingVisible(b) {
const k = kingOf(b)?.c9k;
return !!k && (!k.dark || litNow(b));
}

export function c9bEva(b, c, t) {
if (c?.side !== 'ally' || t?.side !== 'enemy') return 0;
const h = MONSTERS[t.species]?.c9b?.hide || 0;
return h && !litNow(b) ? h : 0;
}



export function setupC9b(b, lines) {
let teru = false;
try {
teru = !!b.hooks?.leaderFlag?.(C9B_ACT1);
} catch { /* */ }
for (const e of b.enemies) {

if (confOf(e)) Object.defineProperty(e, '_b9', { value: b, enumerable: false, configurable: true, writable: true });
if (confOf(e)?.kind === 'king') {
setupKing(b, e, lines);
teru = true;
}
}

if (setupC9c(b, lines)) teru = true;

if (setupC9d(b, lines)) teru = true;

if (setupC10a(b, lines)) teru = true;

if (setupC10b(b, lines)) teru = true;

if (setupC10c(b, lines)) teru = true;

if (setupC10d(b, lines)) teru = true;

if (setupC11a(b, lines)) teru = true;

if (setupC11b(b, lines)) teru = true;

if (setupC11c(b, lines)) teru = true;

if (setupC11d(b, lines)) teru = true;

if (setupC12a(b, lines)) teru = true;

if (setupC12b(b, lines)) teru = true;

if (setupC12c(b, lines)) teru = true;

if (setupC12d(b, lines)) teru = true;

if (setupC13a(b, lines)) teru = true;

if (setupC13b(b, lines)) teru = true;

if (setupC13c(b, lines)) teru = true;

if (setupC13d(b, lines)) teru = true;
b.c9teruOn = teru;
return teru;
}

export function addTeru(b) {
const s = b.c9sp;

if (s && b.c9songOn) addSong(b);
if (!s || s.teru) return s?.teru || null;


const max = c10TeruMax(b, TERU_MAX);
s.teru = { charge: c10TeruFull(b) ? max : 0, max, lit: 0, uses: 0 };
for (const a of b.allies) if (!a.abilities.includes(TERU)) a.abilities = [TERU, ...a.abilities];
return s.teru;
}
export function teruPub(b) {
const t = teruOf(b);
const song = songPub(b);
return t ? { charge: t.charge, max: t.max, lit: t.lit, ...(song ? { song } : {}) } : null;
}

function setupKing(b, m, lines) {
const kc = kingConf(m, b);

if (kc.hp !== 1) m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * kc.hp));
if (kc.atk !== 1) m.atk = Math.max(1, Math.round(m.atk * kc.atk));
m.c9k = {
acts: 0, watchLeft: kc.watch, watch: null, wait: 0, rest: 0, jumpLeft: kc.jump, jumpReady: false, dark: false, down: false,
power: 1, atk0: m.atk, meats: 0, eats: 0, cakes: 0, soups: 0, breaks: 0, stops: 0, sulks: 0, jumps: 0, guards: 0, backs: 0,
};
b.c9king = { id: m.id };
let boxes = 0;
for (const f of C9B_BOXES) {
try {
if (b.hooks?.leaderFlag?.(f)) boxes++;
} catch { /* */ }
}
m.c9k.boxes = boxes;

const ds = b.enemies.filter((e) => C9B_DISH_IDS.includes(e.species));
ds.forEach((d, i) => {
d.c9d = { kind: MONSTERS[d.species].c9b.dish, back: 0 };
if (kc.dish !== 1) d.maxHp = d.hp = Math.max(1, Math.round(d.maxHp * kc.dish));
if (i >= ds.length - boxes) {
Object.assign(d, { alive: false, hp: 0 });
d.c9d.back = kc.late;
}
});
lines.push(
'デデドン大王「わっはっは！明かりもごちそうも、ぜーんぶわしのものだ！」',
'デデドン大王「わしのごちそうに、手を出すでないぞ！」',
);
if (boxes) lines.push(`（食料庫で、ごちそうのはこを${boxes}つ取り返している。テーブルの皿が、少ない！）`);
lines.push('（大王が皿をじっと見たら、食べられる前に、その皿をこわそう！）');
}


export function c9bGlow(b, out, lines) {
const t = teruOf(b);
if (!t) return;
if (t.lit > 0) {
t.lit--;
if (!t.lit) {
lines.push('スピカの光が、すうっと小さくなった…。');
out.dim = true;
}
}
if (t.charge < t.max) {
t.charge++;
if (t.charge >= t.max) {
lines.push('スピカ「光が、たまったよ！照らせるよ！」');
out.teruReady = true;
}
}

c9dGlow(b, out, lines);
out.teru = teruPub(b);
}


export function c9bTurnStart(b, c, ev, stuck) {
if (c.side === 'ally') return;

if (!c.c9k) {

c10aTurnStart(b, c, ev, stuck);

c10bTurnStart(b, c, ev, stuck);

c10cTurnStart(b, c, ev, stuck);

c10dTurnStart(b, c, ev, stuck);

c11aTurnStart(b, c, ev, stuck);

c11bTurnStart(b, c, ev, stuck);

c11cTurnStart(b, c, ev, stuck);

c11dTurnStart(b, c, ev, stuck);

c12aTurnStart(b, c, ev, stuck);

c12bTurnStart(b, c, ev, stuck);

c12cTurnStart(b, c, ev, stuck);

c12dTurnStart(b, c, ev, stuck);

c13aTurnStart(b, c, ev, stuck);

c13bTurnStart(b, c, ev, stuck);

c13cTurnStart(b, c, ev, stuck);

c13dTurnStart(b, c, ev, stuck);

c9dTurnStart(b, c, ev, stuck);
return c9cTurnStart(b, c, ev, stuck);
}
const k = c.c9k;
const kc = kingConf(c, b);
if (c.telegraph || k.down) return;
k.acts++;

for (const d of dishesOf(b)) {
if (d.alive || !(d.c9d.back > 0)) continue;
d.c9d.back--;
if (d.c9d.back > 0) continue;
Object.assign(d, { alive: true, hp: d.maxHp, status: {}, buffs: {}, debuffs: {}, atb: 0, ready: false, queued: false, telegraph: null });
k.backs++;
ev.lines.push(`もぐら兵が、新しい${DISH_NAME[d.c9d.kind]}の皿を、テーブルに運んできた！`, 'もぐら兵「大王様、おまちどおさまです！」');
ev.c9kBack = { id: c.id, dish: d.id };
ev.upd.push(d);
}
ev.upd.push(c);
if (stuck) return;


if (kc.dark && !k.dark && c.hp <= c.maxHp * 0.5) {
c.telegraph = LIGHT;
return;
}
if (k.rest > 0) {
k.rest--;
c.telegraph = SULK;
return;
}
if (k.jumpReady) {
c.telegraph = JUMP;
return;
}
if (k.watch) {
const d = b.get(k.watch);
if (d?.alive) {
if (k.wait > 0) {
k.wait--;
ev.c9kWait = { id: c.id, left: k.wait };
return;
}
c.telegraph = EAT;
return;
}
k.watch = null;
}
k.watchLeft--;
if (k.watchLeft <= 0) {
if (aliveDishes(b).length) {
c.telegraph = WATCH;
return;
}
k.watchLeft = 0;
}
k.jumpLeft--;
if (k.jumpLeft <= 0) {
c.telegraph = JUMPUP;
return;
}
ev.c9kLeft = { id: c.id, left: Math.max(0, k.watchLeft), every: kc.watch };
}


export function c9bEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c9kWatch': watch(b, c, ev); return true;
case 'c9kEat': eat(b, c, ev); return true;
case 'c9kSulk': sulk(b, c, ev); return true;
case 'c9kLight': eatLight(b, c, ev); return true;
case 'c9kJumpUp': jumpUp(b, c, ev); return true;
case 'c9kJump': jump(b, c, ev); return true;
case 'c9bTeru': teru(b, c, ev); return true;


















default: return c13dEffect(b, c, a, eff, ev) || c13cEffect(b, c, a, eff, ev) || c13bEffect(b, c, a, eff, ev) || c13aEffect(b, c, a, eff, ev) || c12dEffect(b, c, a, eff, ev) || c12cEffect(b, c, a, eff, ev) || c12bEffect(b, c, a, eff, ev) || c12aEffect(b, c, a, eff, ev) || c11dEffect(b, c, a, eff, ev) || c11cEffect(b, c, a, eff, ev) || c11bEffect(b, c, a, eff, ev) || c11aEffect(b, c, a, eff, ev) || c10dEffect(b, c, a, eff, ev) || c10cEffect(b, c, a, eff, ev) || c10bEffect(b, c, a, eff, ev) || c10aEffect(b, c, a, eff, ev) || c9dEffect(b, c, a, eff, ev) || c9cEffect(b, c, a, eff, ev);
}
}

function watch(b, c, ev) {
const k = c.c9k;
if (!k) return;
const kc = kingConf(c, b);
const pool = aliveDishes(b);
k.watchLeft = kc.watch;
if (!pool.length) {
ev.lines.push(`${c.name}「…ごちそうが、ないではないか！」`);
return;
}
const d = pool[b.rng.int(0, pool.length - 1)];
k.watch = d.id;
k.wait = kc.wait;
const vis = kingVisible(b);
if (vis) ev.lines.push(`${c.name}が、${DISH_NAME[d.c9d.kind]}を、じーっと見ている！`, '（次に、食べられてしまう…！その皿を先にこわそう！）');
else ev.lines.push(`${c.name}が、何かを、じーっと見ている…`, '（暗くて、どの皿か分からない…！スピカに照らしてもらおう！）');
ev.c9kWatch = { id: c.id, dish: vis ? d.id : null, kind: vis ? d.c9d.kind : null };
ev.warn = true;
ev.upd.push(c, d);
}

function eat(b, c, ev) {
const k = c.c9k;
const d = k?.watch ? b.get(k.watch) : null;
if (!k) return;
k.watch = null;
if (!d?.alive) {
sulk(b, c, ev);
return;
}
const kc = kingConf(c, b);
const kind = d.c9d.kind;
b.c9kEating = true;
try {
b.kill(d, null, ev);
} finally {
b.c9kEating = false;
}
d.c9d.back = kc.back;
k.eats++;
ev.fx = { type: 'ability', anim: 'c9k_eat', actor: c.id, targets: [d.id], side: 'enemy' };
ev.lines.push(`${c.name}は、${DISH_NAME[kind]}を、ぺろりと平らげた！`);
ev.results = ev.results || [];
if (kind === 'meat') {
k.meats++;
if (k.meats <= kc.meat.max) {
k.power *= kc.meat.up;
c.atk = Math.round(k.atk0 * k.power);
}
ev.lines.push(`${c.name}「むふー、力がわいてきたぞ！」（大王の攻撃力が上がった）`);
} else if (kind === 'cake') {
k.cakes++;
const heal = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * kc.cake));
c.hp += heal;
if (heal > 0) ev.results.push({ id: c.id, heal });
ev.lines.push(`${c.name}「あまーい！」`, `${c.name}のHPが${heal}回復した！`);
} else {
k.soups++;
c.telegraph = SOUP;
ev.lines.push(`${c.name}「…か、か、か…」（顔が真っ赤だ！次に、炎が来る…！）`);
}
ev.c9kEat = { id: c.id, dish: d.id, kind };
ev.warn = true;
ev.upd.push(c, d);
}

function sulk(b, c, ev) {
const k = c.c9k;
if (k) k.sulks++;
ev.lines.push(`${c.name}「…わしの、ごちそう…。」`);
ev.c9kSulk = { id: c.id };
ev.upd.push(c);
}

function eatLight(b, c, ev) {
const k = c.c9k;
if (!k) return;
k.dark = true;
ev.lines.push(`${c.name}は、広間の明かりを、ぱくっと食べてしまった！`, '辺りが、真っ暗になった…！', '（どの皿を見ているか、分からない…！スピカに照らしてもらおう！）');
ev.fx = { type: 'ability', anim: 'c9k_light', actor: c.id, targets: [c.id], side: 'enemy' };
ev.c9kDark = { id: c.id };
ev.warn = true;
ev.upd.push(c, ...dishesOf(b));
}

function jumpUp(b, c, ev) {
const k = c.c9k;
if (!k) return;
k.jumpReady = true;
ev.lines.push('（次に、みんなの上に落ちてくる…！「防御」で身を守ろう！）');
ev.c9kJumpUp = { id: c.id };
ev.warn = true;
ev.upd.push(c);
}

function jump(b, c, ev) {
const k = c.c9k;
if (!k) return;
const kc = kingConf(c, b);
k.jumpReady = false;
k.jumpLeft = kc.jump;
k.jumps++;
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'c9k_jump', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
let guarded = 0;
for (const t of targets) {
if (t.defending) guarded++;
b.physHit(c, t, { mult: kc.jumpMult * (t.defending ? kc.guardCut : 1), acc: 9 }, ev, 'phys');
}
k.guards += guarded;
if (guarded) ev.lines.push(guarded === targets.length ? 'みんな、身を守って、こらえた！' : '身を守った人は、こらえた！');
ev.c9kJump = { id: c.id, guarded };
ev.upd.push(c);
}


function teru(b, c, ev) {
const t = teruOf(b);
if (!t) {
ev.lines.push('しかし、何も起こらなかった。');
return;
}
if (t.charge < t.max) {
ev.lines.push('しかし、スピカの光が、まだたまっていない…。');
return;
}
t.charge = 0;
t.uses++;
const king = kingOf(b);

t.lit = king?.c9k ? kingConf(king, b).lit : c10TeruLit(b, TERU_LIT);
ev.lines.push('スピカの光が、ぱあっと広がった！', '辺りが、明るくなった！');
ev.fx = { type: 'ability', anim: 'c9b_teru', actor: c.id, targets: [c.id], side: 'ally' };
const k = king?.c9k;
if (k?.watch) {
const d = b.get(k.watch);
if (d?.alive) ev.lines.push(`${king.name}は、${DISH_NAME[d.c9d.kind]}を見ている！`);
}
const hid = b.enemies.filter((e) => e.alive && MONSTERS[e.species]?.c9b?.hide);
if (hid.length) ev.lines.push(`${hid[0].name}の姿が、よく見えるようになった！`);
ev.c9bTeru = { by: c.id, lit: t.lit, watch: k?.watch && b.get(k.watch)?.alive ? k.watch : null };
ev.c9Spica = { light: b.c9sp.light, max: b.c9sp.max, teru: teruPub(b), lit: true };
ev.upd.push(c, ...b.enemies.filter((e) => e.alive));
}



export function c9bDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0)) return dmg;


















if (!t?.c9k) return c13dDamage(b, c, t, c13cDamage(b, c, t, c13bDamage(b, c, t, c13aDamage(b, c, t, c12dDamage(b, c, t, c12cDamage(b, c, t, c12bDamage(b, c, t, c12aDamage(b, c, t, c11dDamage(b, c, t, c11cDamage(b, c, t, c11bDamage(b, c, t, c11aDamage(b, c, t, c10dDamage(b, c, t, c10cDamage(b, c, t, c10bDamage(b, c, t, c10aDamage(b, c, t, c9cDamage(b, c, t, c9dDamage(b, c, t, dmg, info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev), info, ev);
const k = t.c9k;
if (k.down) return 0;
if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
kingDown(b, t, ev);
}
return dmg;
}
function kingDown(b, c, ev) {
const k = c.c9k;
k.down = true;
k.watch = null;
k.jumpReady = false;
c.telegraph = null;
b.killed.push(c.species);
if (ev) {
post(ev).push(
'ぐううう〜〜〜っ…！',
`${c.name}の、おなかが鳴った…。`,
`${c.name}は、ぺたんと、座りこんでしまった。`,
`${c.name}「…もう、うごけん…。おなかが、すいた…。」`,
);
ev.c9kDown = { id: c.id };
ev.upd.push(c);
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}


export function c9bKill(b, t, ev) {

c9cKill(b, t, ev);

c9dKill(b, t, ev);

c10bKill(b, t, ev);
if (!t?.c9d || b.c9kEating) return;
const king = kingOf(b);
const k = king?.c9k;
if (!k || !king.alive || k.down) return;
const kc = kingConf(king, b);
t.c9d.back = kc.back;
k.breaks++;
const nm = DISH_NAME[t.c9d.kind];
if (k.watch === t.id) {
k.watch = null;
k.wait = 0;
k.rest = 1;
k.stops++;
k.watchLeft = kc.watch;
if (king.telegraph === EAT) king.telegraph = null;
if (ev) {
post(ev).push(`大王の目の前で、${nm}を取り上げた！`, `${king.name}「あっ…！わしの${nm}が…！」`);
ev.c9kBreak = { id: king.id, dish: t.id, stop: true };
ev.upd.push(king);
}
return;
}
if (ev) {
post(ev).push(`${nm}の皿を、取り上げた！`);
ev.c9kBreak = { id: king.id, dish: t.id, stop: false };
}
}



export function c9bPlan(b, c, decide, bestHit) {


















const p13d = c13dPlan(b, c, decide, bestHit);
if (p13d !== undefined) return p13d;
const p13c = c13cPlan(b, c, decide, bestHit);
if (p13c !== undefined) return p13c;
const p13b = c13bPlan(b, c, decide);
if (p13b !== undefined) return p13b;
const p13a = c13aPlan(b, c, decide, bestHit);
if (p13a !== undefined) return p13a;
const p12d = c12dPlan(b, c, decide, bestHit);
if (p12d !== undefined) return p12d;
const p12c = c12cPlan(b, c, decide, bestHit);
if (p12c !== undefined) return p12c;
const p12b = c12bPlan(b, c, decide, bestHit);
if (p12b !== undefined) return p12b;
const p12a = c12aPlan(b, c, decide, bestHit);
if (p12a !== undefined) return p12a;
const p11d = c11dPlan(b, c, decide, bestHit);
if (p11d !== undefined) return p11d;
const p11c = c11cPlan(b, c, decide, bestHit);
if (p11c !== undefined) return p11c;
const p11b = c11bPlan(b, c, decide, bestHit);
if (p11b !== undefined) return p11b;
const p11a = c11aPlan(b, c, decide, bestHit);
if (p11a !== undefined) return p11a;
const p10d = c10dPlan(b, c, decide, bestHit);
if (p10d !== undefined) return p10d;
const p10c = c10cPlan(b, c, decide, bestHit);
if (p10c !== undefined) return p10c;
const p10b = c10bPlan(b, c, decide, bestHit);
if (p10b !== undefined) return p10b;
const p10 = c10aPlan(b, c, decide, bestHit);
if (p10 !== undefined) return p10;
const p9d = c9dPlan(b, c, decide, bestHit);
if (p9d !== undefined) return p9d;
const p9c = c9cPlan(b, c, decide, bestHit);
if (p9c !== undefined) return p9c;
const king = kingOf(b);
if (!king?.c9k) return undefined;
if (c.side !== 'ally' || b.c9Inner || c.status?.rift || king.c9k.down || !king.alive) return null;
const k = king.c9k;
const mode = c.knows9 ?? b.knowsCh9;
const vis = kingVisible(b);
const watched = k.watch && vis ? b.get(k.watch) : null;
if (mode !== 'know' && mode !== 'blind') return autoDish(b, c, watched, bestHit);

if (k.jumpReady && !c.defending && (mode === 'know' || b.rng.chance(0.15))) return { type: 'defend' };
if (mode !== 'know') {
if (watched?.alive && b.rng.chance(0.12)) return bestHit(b, c, watched);
return null;
}
const cmd = base(b, c, decide);
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;

if (a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type) && b.allies.some((x) => !x.fled && (!x.alive || x.hp / x.maxHp < 0.4))) return cmd;

const alone = b.allies.length === 1;
if (k.dark && (k.watch || !alone) && !litNow(b) && teruReady(b) && canUse(b, c, TERU) && !b.queue.some((q) => q.cmd?.id === TERU)) return { type: 'ability', id: TERU };

if (watched?.alive) {
const hit = bestHit(b, c, watched);
if (hit) return hit;
}

const onDish = (id) => !!b.get(id)?.c9d;
if (cmd?.type === 'attack' && onDish(cmd.target)) return { type: 'attack', target: king.id };
if (a?.target === 'enemy' && onDish(cmd.target)) return { ...cmd, target: king.id };
return cmd;
}
function base(b, c, decide) {
b.c9Inner = true;
try {
return decide(b, c);
} finally {
b.c9Inner = false;
}
}

function autoDish(b, c, watched, bestHit) {

if (c.kind === 'player' || c.kind === 'monster' || !watched?.alive || !someoneChooses(b)) return null;
b.c9kAuto = (b.c9kAuto || 0) + 1;
if (b.c9kAuto % AUTO_DISH_EVERY) return null;
return bestHit(b, c, watched);
}

export function c9bBusy(b) {

if (c9cBusy(b) || c9dBusy(b) || c10aBusy(b) || c10bBusy(b) || c10cBusy(b) || c10dBusy(b) || c11aBusy(b) || c11bBusy(b) || c11cBusy(b) || c11dBusy(b) || c12aBusy(b) || c12bBusy(b) || c12cBusy(b) || c12dBusy(b) || c13aBusy(b) || c13bBusy(b) || c13cBusy(b) || c13dBusy(b)) return true;
const k = kingOf(b)?.c9k;
if (!k || k.down) return false;
if (k.jumpReady) return true;
if (k.watch && kingVisible(b) && b.get(k.watch)?.alive) return true;
if (k.dark && (k.watch || b.allies.length > 1) && !litNow(b) && teruReady(b)) return true;
return false;
}



export function c9bTell(b) {
const king = kingOf(b);
const k = king?.alive ? king.c9k : null;
if (k && !k.down) {
if (k.jumpReady) return 'jump';
if (k.watch && kingVisible(b) && b.get(k.watch)?.alive) return 'watch';
}

















return c13dTell(b) || c13cTell(b) || c13bTell(b) || c13aTell(b) || c12dTell(b) || c12cTell(b) || c12bTell(b) || c12aTell(b) || c11dTell(b) || c11cTell(b) || c11bTell(b) || c11aTell(b) || c10dTell(b) || c10cTell(b) || c10bTell(b) || c10aTell(b) || c9dTele(b) || c9cTell(b);
}






export function c9bPub(c, b = c?._b9) {
const o = {};
if (c.c9k && b) {
const k = c.c9k;
const kc = kingConf(c, b);
const vis = kingVisible(b);
o.kWatch = k.watch ? (vis ? k.watch : '?') : null;
o.kWatchLeft = Math.max(0, k.watchLeft);
o.kWatchEvery = kc.watch;
o.kJump = k.jumpReady ? 1 : 0;
o.kJumpLeft = Math.max(0, k.jumpLeft);
o.kDark = k.dark && !litNow(b) ? 1 : 0;
o.kLit = k.dark && litNow(b) ? 1 : 0;
o.kRest = k.rest > 0 || c.telegraph === SULK ? 1 : 0;
o.kMeat = Math.min(k.meats, kc.meat.max);
o.kDown = k.down ? 1 : 0;

o.kingStage = k.down ? 4 : c.hp <= c.maxHp * 0.2 ? 3 : k.dark ? 2 : 1;
}
if (c.c9d && b) {
const king = kingOf(b);
const k = king?.c9k;
o.dish9 = c.c9d.kind;
const vis = kingVisible(b);
o.dishWatched = k?.watch === c.id && vis ? 1 : 0;
o.dishDark = k?.dark && !vis ? 1 : 0;
}
if (b && MONSTERS[c.species]?.c9b?.hide) o.hide9 = litNow(b) ? 0 : 1;





return Object.assign(o, c9cPub(c, b), c9dPub(c, b), c10aPub(c), c10bPub(c), c10cPub(c), c10dPub(c), c11aPub(c), c11bPub(c), c11cPub(c), c11dPub(c), c12aPub(c), c12bPub(c), c12cPub(c), c12dPub(c), c13aPub(c), c13bPub(c), c13cPub(c), c13dPub(c));
}


setStarDamage(c9bDamage);
