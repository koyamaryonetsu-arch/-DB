



















import { MONSTERS } from './data/monsters.js?v=a8f9a6908581';
import { ABILITIES } from './data/abilities.js?v=a8f9a6908581';
import {
C12D_ROBO, C12D_TRIO, C12D_GABRYU, ROBO_NAME, MUSA_NAME, KOJI_NAME, NYANJI_NAME, POCKET_NAME, GABRYU_NAME,
} from './data/monsters-c12d.js?v=a8f9a6908581';
import { LEAN, DRINK, COUGH } from './data/abilities-c12d.js?v=a8f9a6908581';
import { pickPeople } from './battle-c9a.js?v=a8f9a6908581';
import { peopleOf10 } from './battle-c10a.js?v=a8f9a6908581';

import { pub } from './battle.js?v=a8f9a6908581';

export { LEAN, DRINK, COUGH };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const NAME_OF = { musa: MUSA_NAME, koji: KOJI_NAME, nyanji: NYANJI_NAME };


export function c12dConf(species, b = null) {
const c = MONSTERS[species]?.c12d || {};
const pick = pickPeople(c, b, peopleOf10);
const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
return {
kind: c.kind, role: c.role,
hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
drink: { first: 2, every: 3, wait: 30, stop: 0.07, heal: 0.12, atkUp: 0.12, max: 3, ...(c.drink || {}) },
};
}
export const c12dState = (b) => b?.c12d || null;
export const roboOf = (b) => (b?.c12d?.kind === 'pocket' ? b.get(b.c12d.robo) : null);
export const trioOf = (b) => (b?.c12d?.kind === 'pocket' ? b.enemies.filter((e) => e.c12dp) : []);
export const trioUp = (b) => trioOf(b).filter((e) => e.alive && !e.c12dp.out);
export const gabryuOf = (b) => (b?.c12d?.kind === 'gabryu' ? b.get(b.c12d.body) : null);

export const drinkWarn = (b) => !!(b?.c12d?.kind === 'gabryu' && !b.c12d.won && b.c12d.warn && gabryuOf(b)?.alive);

export function stopGauge(b) {
const st = b?.c12d;
const body = gabryuOf(b);
if (!st || st.kind !== 'gabryu' || !body || !st.warn) return 0;
return Math.min(1, st.warnDmg / stopNeed(b, body));
}
const stopNeed = (b, body) => Math.max(1, Math.round(body.maxHp * c12dConf(body.species, b).drink.stop));

function scale(e, cf) {
if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
if (cf.atk !== 1) e.dmgRate = cf.atk;
hide(e, '_atk12d', e.dmgRate > 0 ? e.dmgRate : 1);
}



export function setupC12d(b, lines) {
const robo = b.enemies.find((e) => e.species === C12D_ROBO);
const gab = b.enemies.find((e) => MONSTERS[e.species]?.c12d?.kind === 'gabryu');
if (!robo && !gab) return false;
b.c9songOn = true;
b.mechBoss = true;

b.tellAll = true;
if (robo) setupPocket(b, robo, lines);
else setupGabryu(b, gab, lines);
b.tell = c12dTell(b);
return true;
}

function setupPocket(b, robo, lines) {
scale(robo, c12dConf(robo.species, b));
hide(robo, '_b12d', b);
b.c12d = { kind: 'pocket', won: false, robo: robo.id, broke: false, outs: [], roboHits: 0, trioHits: 0, brokeAt: 0 };
lines.push(
`${MUSA_NAME}「ちょっと、ちょっと！また、あんたたちなの！？」`,
`${KOJI_NAME}「みなもとの王冠は、おれたちが先に、いただくのさ！」`,
`${NYANJI_NAME}「今日は、ロボで来たニャ！ワイダムのおっさんから、借りたニャ！」`,
`（${ROBO_NAME}の中の3人には、攻撃が届かない！まずは、ロボをこわそう！）`,
);
}

function setupGabryu(b, body, lines) {
const cf = c12dConf(body.species, b);
scale(body, cf);
hide(body, '_b12d', b);
b.c12d = {
kind: 'gabryu', won: false, body: body.id, acts: 0, next: cf.drink.first, warn: false, warnDmg: 0, cough: false,
warns: 0, drinks: 0, stops: 0, healed: 0, autoFocus: 0, warnHits: 0,
};
lines.push(
`${GABRYU_NAME}「のどが…かわいた…。水…水が、ほしい…！」`,
`${GABRYU_NAME}は、大きな目で、こちらをじろりとにらんだ！`,
`（${GABRYU_NAME}が湖に口を近づけたら、その間に、みんなで攻撃を集めよう！）`,
);
}



export function c12dTell(b) {
const st = b?.c12d;
if (!st || st.won) return null;
if (st.kind === 'pocket') {
if (roboOf(b)?.alive) return 'robo';
return trioUp(b).length ? 'pocket' : null;
}
if (!gabryuOf(b)?.alive) return null;
return st.warn ? 'drink' : 'gabryu';
}


export function c12dAfter(b, c, ev) {
const st = b.c12d;
if (!st || st.won || !c || b.pendingEnd || b.over) return;
if (st.kind !== 'pocket') return;
const robo = roboOf(b);
if (robo?.alive && robo.c12dBreak) breakRobo(b, robo, ev);
for (const e of trioOf(b)) if (e.alive && e.c12dp.out) retreat(b, e, ev);
}


function breakRobo(b, robo, ev) {
const st = b.c12d;
Object.assign(robo, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
b.queue = b.queue.filter((q) => q.id !== robo.id);

b.killed.push(robo.species);
st.broke = true;
st.brokeAt = b.time || 0;
const trio = b.addEnemies([...C12D_TRIO]);
for (const e of trio) {
const cf = c12dConf(e.species, b);
scale(e, cf);
hide(e, '_b12d', b);
e.c12dp = { role: cf.role, out: false };

e.atb = 0;
}
ev.joined = (ev.joined || []).concat(trio.map((e) => pub(e)));
post(ev).push(
`${ROBO_NAME}から、黒いけむりが、もくもくと上がった…！`,
`ボカーン！${ROBO_NAME}は、ばらばらにこわれた！`,
`${MUSA_NAME}「きゃーっ！ロボが、こわれちゃった〜っ！」`,
`${KOJI_NAME}「こうなったら、自分たちの力で、勝負だ！」`,
`${NYANJI_NAME}「ニャ、ニャンと〜！出番だニャ！」`,
`（ロボの中から、${POCKET_NAME}の3人が、飛び出してきた！今なら、攻撃が届く！）`,
);
ev.c12dBreak = { id: robo.id, trio: trio.map((e) => e.id) };
ev.warn = true;
ev.upd.push(robo, ...trio);
}

function retreat(b, t, ev) {
const st = b.c12d;
const role = t.c12dp.role;
Object.assign(t, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
b.queue = b.queue.filter((q) => q.id !== t.id);
b.killed.push(t.species);
st.outs.push(role);
ev.upd.push(t);
const left = trioUp(b);
if (!left.length) return pocketDown(b, ev);
const say = {
musa: [`${MUSA_NAME}「きゃーっ！目が、回る〜…！」`, `${MUSA_NAME}は、目を回して、岩のかげに下がった！`],
koji: [`${KOJI_NAME}「ぐはっ…！今日も、美しく、ない…！」`, `${KOJI_NAME}は、目を回して、岩のかげに下がった！`],
nyanji: [`${NYANJI_NAME}「ニャ、ニャンと〜…！」`, `${NYANJI_NAME}は、目を回して、岩のかげに下がった！`],
}[role] || [`${t.name}は、目を回して、下がった！`];
post(ev).push(...say);
ev.c12dOut = { id: t.id, role, left: left.length };
ev.warn = true;
}
function pocketDown(b, ev) {
const st = b.c12d;
st.won = true;
post(ev).push(
`${MUSA_NAME}「く、くやしい〜っ！王冠は、また今度にしてあげるわ！」`,
`${KOJI_NAME}「ロボの、借りたお金が〜っ！覚えてろよ〜っ！」`,
`${NYANJI_NAME}「やっぱり、にげるが勝ちだニャ〜！」`,
`${POCKET_NAME}は、山の坂道を、ころころと転がって、にげていった…。`,
);
ev.c12dDown = { kind: 'pocket' };
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}


function gabryuDown(b, body, ev) {
const st = b.c12d;
st.won = true;
st.warn = false;
st.cough = false;
body.telegraph = null;
b.killed.push(body.species);
if (ev) {
post(ev).push(
`${GABRYU_NAME}「ふう…。たくさん動いたら…なんだか、のどのかわきが、おさまった…」`,
`${GABRYU_NAME}は、ふあぁ〜っと、大きなあくびをした。`,
`${GABRYU_NAME}は、湖のほとりで、丸くなって…すやすやと、ねむってしまった…！`,
);
ev.c12dDown = { kind: 'gabryu', id: body.id };
ev.upd.push(body);
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}


export function c12dTurnStart(b, c, ev, stuck) {
const st = b.c12d;
if (!st || c.side === 'ally' || st.won || c.telegraph) return;
if (st.kind !== 'gabryu' || c.id !== st.body) return;

if (st.cough) {
st.cough = false;
c.telegraph = COUGH;
return;
}

if (st.warn) {
c.telegraph = DRINK;
return;
}
if (stuck) return;

if (st.acts >= st.next) {
st.acts = 0;
st.next = c12dConf(c.species, b).drink.every;
c.telegraph = LEAN;
return;
}
st.acts++;
}


export function c12dEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c12dLean': lean(b, c, ev); return true;
case 'c12dDrink': drink(b, c, ev); return true;
case 'c12dCough': {
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c12g_cough', actor: c.id, targets: [c.id], side: 'enemy' };
ev.lines.push(`${c.name}は、ゲホッ、ゲホッと、せきこんでいる…。`);
return true;
}
default: return false;
}
}
function lean(b, c, ev) {
const st = b.c12d;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c12g_lean', actor: c.id, targets: [c.id], side: 'enemy' };
if (!st || st.kind !== 'gabryu' || st.won) {
ev.lines.push(`${c.name}は、湖をじっと見ている。`);
return;
}
st.warn = true;
st.warnDmg = 0;
st.warns++;
ev.lines.push(`${GABRYU_NAME}は、湖の水に、口を近づけた…！`, '（水を飲むつもりだ！その前に、みんなで攻撃を集めて、止めよう！）');
ev.c12dWarn = { id: c.id };
ev.warn = true;

ev.atbAfter = -c12dConf(c.species, b).drink.wait;
ev.upd.push(c);
}
function drink(b, c, ev) {
const st = b.c12d;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c12g_drink', actor: c.id, targets: [c.id], side: 'enemy' };
if (!st || st.kind !== 'gabryu' || !st.warn) {
ev.lines.push(`${c.name}は、のどを、ごろごろと鳴らした。`);
return;
}
const cf = c12dConf(c.species, b);
st.warn = false;
st.warnDmg = 0;
st.drinks++;
const heal = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * cf.drink.heal));
c.hp += Math.max(0, heal);
st.healed += Math.max(0, heal);
const n = Math.min(st.drinks, cf.drink.max);
c.dmgRate = (c._atk12d || 1) * (1 + cf.drink.atkUp * n);
ev.lines.push(
`${c.name}は、湖の水を、ごくごくと飲んだ！`,
heal > 0 ? `${c.name}のHPが、${heal}回復した！` : `${c.name}は、元気いっぱいだ！`,
st.drinks <= cf.drink.max ? `${c.name}の攻撃が、強くなった！` : `${c.name}は、もう、おなかがたぷたぷだ…（攻撃は、これ以上強くならない）`,
);
ev.c12dDrink = { id: c.id, heal, n };
ev.warn = true;
ev.upd.push(c);
}


export function c12dDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
const st = b.c12d;
if (!st || st.won) return dmg;
if (st.kind === 'pocket') {
if (t.id === st.robo) {
st.roboHits++;

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
t.c12dBreak = true;
}
return dmg;
}
if (!t.c12dp) return dmg;
if (t.c12dp.out) return 0;
st.trioHits++;

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
t.c12dp.out = true;
}
return dmg;
}
if (t.id !== st.body) return dmg;

if (st.warn) {
st.warnDmg += dmg;
st.warnHits++;
if (st.warnDmg >= stopNeed(b, t)) stopDrink(b, t, ev);
}

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
gabryuDown(b, t, ev);
}
return dmg;
}
function stopDrink(b, t, ev) {
const st = b.c12d;
st.warn = false;
st.warnDmg = 0;
st.cough = true;
st.stops++;
if (t.telegraph === DRINK) t.telegraph = null;
if (!ev) return;
if (!ev.c12dStop) {
post(ev).push(
`${GABRYU_NAME}は、びっくりして、水を飲み込みそこねた！`,
`${GABRYU_NAME}「ゲホッ、ゲホゲホッ！」（飲むのを止めた！）`,
);
}
ev.c12dStop = { id: t.id };
ev.warn = true;
ev.upd.push(t);
}





export function c12dPlan(b, c, decide, bestHit) {
const st = b.c12d;
if (!st) return undefined;
if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
const know = (c.knows9 ?? b.knowsCh9) === 'know';
if (st.kind === 'gabryu') {
if (!drinkWarn(b)) return null;
const body = gabryuOf(b);
const cmd = base(b, c, decide);
const out = focusPlan(b, c, cmd, body, bestHit);
if (out !== cmd) st.autoFocus++;
return out;
}
if (!know) return null;
const t = knowTarget(b);
if (!t) return null;
return aimAt(b, c, base(b, c, decide), t, bestHit);
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const FOES = new Set(['enemy', 'group', 'enemies']);

const hurts = (cmd) => cmd?.type === 'attack' || cmd?.type === 'dual' || (cmd?.type === 'ability' && FOES.has(ABILITIES[cmd.id]?.target) && ['phys', 'magic'].includes(prim(ABILITIES[cmd.id]).type));

const CARE_LOW = 0.25;
const needCare = (b) => b.allies.some((a) => !a.alive && !a.fled) || b.allies.some((a) => a.alive && a.hp / a.maxHp <= CARE_LOW);

function focusPlan(b, c, cmd, body, bestHit) {
if (!body?.alive || hurts(cmd)) return cmd;
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (a && CARE_NOW.has(prim(a).type) && needCare(b)) return cmd;
if (cmd?.type === 'item' && needCare(b)) return cmd;
return (bestHit && bestHit(b, c, body)) || { type: 'attack', target: body.id };
}

export function knowTarget(b) {
const st = b.c12d;
if (!st || st.won) return null;
if (st.kind === 'gabryu') return gabryuOf(b)?.alive ? gabryuOf(b) : null;
const robo = roboOf(b);
if (robo?.alive) return robo;
const up = trioUp(b);
return up.length ? up.slice().sort((x, y) => x.hp - y.hp)[0] : null;
}
function base(b, c, decide) {
b.c9Inner = true;
try {
return decide(b, c);
} finally {
b.c9Inner = false;
}
}
const isCare = (a) => a && ['heal', 'revive', 'reviveAll', 'buff', 'buffAll', 'cure'].includes(prim(a).type);

function aimAt(b, c, cmd, t, bestHit) {
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (!t || isCare(a) || cmd?.type === 'defend' || cmd?.type === 'item') return cmd;
if (cmd?.type === 'attack') return { type: 'attack', target: t.id };
if (a && a.target === 'enemy') return { ...cmd, target: t.id };
if (a && ['enemies', 'group'].includes(a.target)) return cmd;
return (bestHit && bestHit(b, c, t)) || cmd;
}

export function c12dBusy(b) {
void b;
return false;
}






export function c12dPub(c, b = c?._b12d) {
const o = {};
const st = b?.c12d;
if (!st) return o;
if (st.kind === 'pocket') {
if (c.id === st.robo) {
o.c12dKind = 'robo';
o.broke12d = st.broke ? 1 : 0;
} else if (c.c12dp) {
o.c12dKind = 'pocket';
o.role12d = c.c12dp.role;
o.out12d = c.c12dp.out || !c.alive ? 1 : 0;
}
return o;
}
if (c.id !== st.body) return o;
o.c12dKind = 'gabryu';
o.warn12d = st.warn && !st.won ? 1 : 0;
o.gauge12d = o.warn12d ? Math.round(stopGauge(b) * 100) / 100 : 0;
o.drinks12d = st.drinks;
o.cough12d = st.cough ? 1 : 0;
o.sleep12d = st.won ? 1 : 0;

o.drinkStage = Math.min(2, st.drinks);
return o;
}
void C12D_GABRYU;
void NAME_OF;
