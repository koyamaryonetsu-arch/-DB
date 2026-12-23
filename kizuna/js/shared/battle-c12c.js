






















import { MONSTERS } from './data/monsters.js?v=920969a41edb';
import { ABILITIES } from './data/abilities.js?v=920969a41edb';
import {
C12C_BUBBLEBOY, C12C_BALL, C12C_WAIDAM, BUBBLE_NAME, BALL_NAME, WAIDAM_NAME, MACHINE_NAME, WAIDAM_COLORS, WAIDAM_ACTIONS,
} from './data/monsters-c12c.js?v=920969a41edb';
import { TRAP, FLOAT } from './data/abilities-c12c.js?v=920969a41edb';
import { pickPeople } from './battle-c9a.js?v=920969a41edb';
import { peopleOf10 } from './battle-c10a.js?v=920969a41edb';
import { canUse } from './ai.js?v=920969a41edb';

import { pub } from './battle.js?v=920969a41edb';

export { TRAP, FLOAT };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const ELEMENTS = ['fire', 'ice', 'water', 'wind', 'blast', 'bolt', 'light', 'dark'];


export function c12cConf(species, b = null) {
const c = MONSTERS[species]?.c12c || {};
const pick = pickPeople(c, b, peopleOf10);
const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
return {
kind: c.kind, role: c.role,
hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
trap: { first: 2, every: 3, ...(c.trap || {}) }, hold: c.hold ?? 3, ballHp: c.ballHp ?? 900,
at: c.at || [2 / 3, 1 / 3],
};
}
export const c12cState = (b) => b?.c12c || null;
export const bubbleOf = (b) => (b?.c12c?.kind === 'bubble' ? b.get(b.c12c.body) : null);
export const ballOf = (b) => (b?.c12c?.kind === 'bubble' && b.c12c.ball ? b.get(b.c12c.ball) : null);
export const waidamOf = (b) => (b?.c12c?.kind === 'waidam' ? b.get(b.c12c.body) : null);

export function heldOf(b) {
const p = ballOf(b);
if (!p?.alive) return null;
const who = b.get(p.holds);
return who?.alive && who.status?.prison?.bubble ? who : null;
}

export const ballWanted = (b) => {
const st = b?.c12c;
return !!(st && st.kind === 'bubble' && !st.won && heldOf(b));
};

export const colorOf = (b) => (b?.c12c?.kind === 'waidam' ? WAIDAM_COLORS[b.c12c.color] : null);

function scale(e, cf) {
if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
if (cf.atk !== 1) e.dmgRate = cf.atk;
}



export function setupC12c(b, lines) {
const bub = b.enemies.find((e) => MONSTERS[e.species]?.c12c?.kind === 'bubble');
const wd = b.enemies.find((e) => MONSTERS[e.species]?.c12c?.kind === 'waidam');
if (!bub && !wd) return false;
b.c9songOn = true;
b.mechBoss = true;

b.tellAll = true;
if (bub) setupBubble(b, bub, lines);
else setupWaidam(b, wd, lines);
b.tell = c12cTell(b);
return true;
}

function setupBubble(b, body, lines) {
const cf = c12cConf(body.species, b);
scale(body, cf);
hide(body, '_b12c', b);
b.c12c = {
kind: 'bubble', won: false, body: body.id, ball: null, acts: 0, next: cf.trap.first, warn: false,
warns: 0, traps: 0, fails: 0, pops: 0, selfPops: 0, ballHits: 0, heldTurns: 0, autoBall: 0,
};
lines.push(
`${BUBBLE_NAME}「ピピピ…シンニュウシャ、ハッケン！バブバブ～！」`,
`${BUBBLE_NAME}「ワイダムさまのダムは、ボクが守るのだ！」`,
`（大きく息を吸い込んだら、あわに気をつけろ！）`,
);
}

function setupWaidam(b, body, lines) {
const cf = c12cConf(body.species, b);
scale(body, cf);
hide(body, '_b12c', b);
b.c12c = { kind: 'waidam', won: false, body: body.id, color: 0, changes: 0, weakHits: 0, hits: 0, weakDmg: 0, dmg: 0 };
lines.push(
`${WAIDAM_NAME}「よく来たな！わしこそ、天才科学者、ドクター・ワイダムじゃ！」`,
`${WAIDAM_NAME}「わしのダムは、水を1てきものがさん！ゆけっ、${MACHINE_NAME}！」`,
);
setColor(b, body, 0);
lines.push(...colorLines(0));
}

function colorLines(i) {
const col = WAIDAM_COLORS[i];
return [`${MACHINE_NAME}のボディが、${col.glow}光った！（${col.hint}）`];
}

function setColor(b, body, i) {
const col = WAIDAM_COLORS[i];
const base = MONSTERS[body.species]?.resist || {};
const r = { ...(body.resist || {}) };
for (const el of ELEMENTS) r[el] = base[el] ?? 1;
Object.assign(r, col.res);
body.resist = r;
body.actions = WAIDAM_ACTIONS[col.key].map((a) => ({ ...a }));
body.recent = [];
b.c12c.color = i;
}



export function c12cTell(b) {
const st = b?.c12c;
if (!st || st.won) return null;
if (st.kind === 'waidam') return waidamOf(b)?.alive ? 'waidam' : null;
if (!bubbleOf(b)?.alive) return null;
if (st.warn) return 'trap';
return heldOf(b) ? 'held' : 'bubble';
}


export function c12cAfter(b, c, ev) {
const st = b.c12c;
if (!st || st.won || !c || b.pendingEnd || b.over) return;
if (st.kind === 'bubble') return bubbleAfter(b, c, ev);
return waidamAfter(b, c, ev);
}


function bubbleAfter(b, c, ev) {
const st = b.c12c;
const p = ballOf(b);

if (c.side === 'ally' && c.status?.prison?.bubble) st.heldTurns++;
if (!p || p.alive || p.c12cDone) return;
p.c12cDone = true;

const i = b.killed.lastIndexOf(p.species);
if (i >= 0) b.killed.splice(i, 1);
const who = b.get(p.holds);
const byHit = !!who?.status?.prison?.bubble;
if (who?.status?.bubble) {
delete who.status.bubble;
ev.upd.push(who);
}
if (byHit) {
delete who.status.prison;
st.pops++;

const k = ev.lines.lastIndexOf(`${p.name}を倒した！`);
if (k >= 0) ev.lines[k] = `${BALL_NAME}が、パチーンとわれた！`;
if (who.alive) post(ev).push(`${who.name}は、${BALL_NAME}から出られた！`);
ev.upd.push(who);
} else if (c.id === p.holds) st.selfPops++;
st.acts = 0;
st.next = c12cConf(C12C_BUBBLEBOY, b).trap.every;
ev.c12cPop = { id: p.id, who: who?.id || null, byHit };
ev.upd.push(p);
}


function waidamAfter(b, c, ev) {
const st = b.c12c;
const body = waidamOf(b);
if (!body?.alive) return;
const cf = c12cConf(body.species, b);
const r = body.hp / body.maxHp;
const want = r <= cf.at[1] ? 2 : r <= cf.at[0] ? 1 : 0;
if (want <= st.color) return;
setColor(b, body, want);
st.changes++;
post(ev).push(
want === 1 ? `${WAIDAM_NAME}「むむっ…やるのう！ならば、モードチェンジじゃ！」` : `${WAIDAM_NAME}「ぐぬぬ…！最後のモードじゃ！これで、どうじゃ！」`,
`${MACHINE_NAME}が、ガシャン、ガシャンと形を変えた！`,
...colorLines(want),
);
ev.c12cColor = { id: body.id, color: want, key: WAIDAM_COLORS[want].key };
ev.warn = true;
ev.upd.push(body);
}

function bubbleDown(b, body, ev) {
const st = b.c12c;
st.won = true;
st.warn = false;
body.telegraph = null;
b.killed.push(body.species);
const p = ballOf(b);
const who = heldOf(b);
if (p?.alive) {
Object.assign(p, { alive: false, hp: 0, ready: false, queued: false, telegraph: null });
p.c12cDone = true;
b.queue = b.queue.filter((q) => q.id !== p.id);
if (ev) ev.upd.push(p);
}
if (who) {
delete who.status.prison;
delete who.status.bubble;
if (ev) ev.upd.push(who);
}
if (ev) {
post(ev).push(
`${BUBBLE_NAME}「バ、バブ…バブ……。」`,
`${BUBBLE_NAME}は、頭からプシューッとあわをふいて、動かなくなった…！`,
);
if (who) post(ev).push(`${BALL_NAME}がわれて、${who.name}も出られた！`);
ev.c12cDown = { kind: 'bubble', id: body.id };
ev.upd.push(body);
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}
function waidamDown(b, body, ev) {
const st = b.c12c;
st.won = true;
body.telegraph = null;
b.killed.push(body.species);
if (ev) {
post(ev).push(
`${MACHINE_NAME}から、黒いけむりがもくもくと上がった…！`,
`ドッカーン！${MACHINE_NAME}は、ばらばらにこわれた！`,
`${WAIDAM_NAME}「お、おのれ～！こうなったら、にげるが勝ちじゃ！覚えておれよ～！」`,
`${WAIDAM_NAME}は、小さなカプセルに乗って、空のかなたへ飛んでいった…！`,
);
ev.c12cDown = { kind: 'waidam', id: body.id };
ev.upd.push(body);
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}


export function c12cTurnStart(b, c, ev, stuck) {
const st = b.c12c;
if (!st || c.side === 'ally' || st.won || c.telegraph) return;
if (st.kind !== 'bubble' || c.id !== st.body || stuck) return;

if (st.warn) {
st.warn = false;
c.telegraph = TRAP;
return;
}
st.acts++;

if (st.acts < st.next || heldOf(b) || !trapPick(b)) return;
st.warn = true;
st.warns++;
ev.lines.push(`${BUBBLE_NAME}が、ほっぺをぷうっとふくらませて、大きく息を吸い込んだ…！`, '（大きなあわが来る！包まれたら、ほかの仲間が、あわをこわそう！）');
ev.c12cWarn = { id: c.id };
ev.warn = true;
ev.upd.push(c);
}

const CARE = new Set(['heal', 'revive', 'reviveAll']);
export function trapPick(b) {
const free = b.allies.filter((a) => a.alive && !a.status?.prison && !a.status?.rift);
if (free.length < 2) return null;
const list = free.filter((a) => a.kind !== 'guest');
if (!list.length) return null;
const cares = (a) => (a.abilities || []).filter((id) => CARE.has(prim(ABILITIES[id]).type)).length;
const top = Math.max(...list.map(cares));
const pool = list.filter((a) => cares(a) === top);
return pool[b.rng ? b.rng.int(0, pool.length - 1) : 0];
}


export function c12cEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c12cTrap': trap(b, c, ev); return true;
case 'c12cFloat': float(b, c, ev); return true;
default: return false;
}
}
function trap(b, c, ev) {
const st = b.c12c;
ev.lines.length = 0;
const t = st?.kind === 'bubble' && !heldOf(b) ? trapPick(b) : null;
if (!t) {
if (st) st.fails++;
ev.lines.push(`${BUBBLE_NAME}は、大きなあわを吹き出した！…でも、あわは、ぱちんとはじけて消えた。`);
return;
}
const cf = c12cConf(C12C_BUBBLEBOY, b);
let p = ballOf(b);
const fresh = !p;
if (fresh) {
[p] = b.addEnemies([C12C_BALL]);
hide(p, '_b12c', b);
st.ball = p.id;
}
const hp = Math.max(1, Math.round(cf.ballHp * cf.hp));
Object.assign(p, { alive: true, hp, maxHp: hp, status: {}, buffs: {}, debuffs: {}, atb: 0, ready: false, queued: false, telegraph: null });
p.c12cDone = false;
p.holds = t.id;

p.inside = { name: t.name, look: t.look, job: t.job, eq: t.eq, mon: t.mon };
t.status.prison = { turns: cf.hold, by: p.id, bubble: true };

t.status.bubble = { turns: 9999 };

b.queue = b.queue.filter((q) => q.id !== t.id || q.cmd?.type === 'dual');
if (t.ready || t.queued) {
t.ready = false;
t.queued = false;
t.atb = 0;
}
st.traps++;
if (fresh) ev.joined = (ev.joined || []).concat(pub(p));
ev.fx = { type: 'ability', anim: 'c12q_trap', actor: c.id, targets: [t.id], side: 'enemy' };
ev.lines.push(
`${BUBBLE_NAME}「バブバブ～！つかまえたっ！」`,
`大きなあわが、${t.name}を、すっぽりと包み込んだ！`,
`（${t.name}は動けない！ほかの仲間が、${BALL_NAME}を攻撃すれば、出られる！）`,
);
ev.c12cTrap = { id: t.id, ball: p.id };
ev.warn = true;
ev.upd.push(t, p);
}
function float(b, c, ev) {
ev.lines.length = 0;
const who = heldOf(b);
ev.fx = { type: 'ability', anim: 'c12q_float', actor: c.id, targets: [c.id], side: 'enemy' };
ev.lines.push(who ? `${BALL_NAME}の中で、${who.name}が、じたばたしている…。` : `${BALL_NAME}が、ふわふわういている…。`);
}


export function c12cDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
const st = b.c12c;
if (!st || st.won) return dmg;
if (st.kind === 'bubble') {
if (t.id === st.ball) {
st.ballHits++;
return dmg;
}
if (t.id !== st.body) return dmg;

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
bubbleDown(b, t, ev);
}
return dmg;
}
if (t.id !== st.body) return dmg;
st.hits++;
const col = WAIDAM_COLORS[st.color];
if (info?.element && info.element === col.weak) {
st.weakHits++;
st.weakDmg += dmg;
}
st.dmg += dmg;

if (st.color === 0) {
const floor = Math.ceil(t.maxHp * c12cConf(t.species, b).at[1]) + 1;
if (t.hp - dmg < floor) dmg = Math.max(0, t.hp - floor);
return dmg;
}

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
waidamDown(b, t, ev);
}
return dmg;
}





export function c12cPlan(b, c, decide, bestHit) {
const st = b.c12c;
if (!st) return undefined;
if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
const know = (c.knows9 ?? b.knowsCh9) === 'know';
if (st.kind !== 'bubble') return know ? weakPlan(b, c, base(b, c, decide)) : null;
if (ballWanted(b)) {
st.autoBall++;
return aimAt(b, c, base(b, c, decide), ballOf(b), bestHit);
}
if (!know) return null;
return aimAt(b, c, base(b, c, decide), bubbleOf(b), bestHit);
}

const FOES = new Set(['enemy', 'group', 'enemies']);
const hurt = (cmd) => cmd?.type === 'attack' || (cmd?.type === 'ability' && FOES.has(ABILITIES[cmd.id]?.target) && ['phys', 'magic'].includes(prim(ABILITIES[cmd.id]).type));
function weakPlan(b, c, cmd) {
const body = waidamOf(b);
if (!body?.alive || !hurt(cmd)) return cmd;
const st = b.c12c;
const hit = weakHit(b, c, body, WAIDAM_COLORS[st.color].weak);
if (!hit) return cmd;
st.autoWeak = (st.autoWeak || 0) + 1;
return hit;
}

export function weakHit(b, c, t, el) {
let best = null, top = 0;
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || !FOES.has(a.target) || c.autoOff?.includes(id) || a.noAuto || !canUse(b, c, id)) continue;
const e = prim(a);
if (e.element !== el) continue;
let dmg = 0;
if (e.type === 'phys') {
const r = b.calcPhys(c, t, e, 1, e.element, true);
dmg = r.dmg * r.hit * (e.random ? 1 : e.hits || 1);
} else if (e.type === 'magic') dmg = b.calcMagic(c, t, e, 1, true).dmg;
if (dmg > top) {
top = dmg;
best = { type: 'ability', id, target: t.id };
}
}
return best;
}

export function knowTarget(b) {
const st = b.c12c;
if (!st || st.won) return null;
if (st.kind === 'waidam') return waidamOf(b)?.alive ? waidamOf(b) : null;
if (ballWanted(b)) return ballOf(b);
return bubbleOf(b)?.alive ? bubbleOf(b) : null;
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

export function c12cBusy(b) {
void b;
return false;
}






export function c12cPub(c, b = c?._b12c) {
const o = {};
const st = b?.c12c;
if (!st) return o;
if (st.kind === 'bubble') {
if (c.id === st.body) {
o.c12cKind = 'bubble';
o.trap12c = st.warn && !st.won ? 1 : 0;
o.held12c = heldOf(b) ? 1 : 0;
o.bDown12c = st.won ? 1 : 0;
} else if (c.id === st.ball) {
o.c12cKind = 'ball';
o.heldName12c = heldOf(b)?.name || '';
}
return o;
}
if (c.id !== st.body) return o;
const col = WAIDAM_COLORS[st.color];
o.c12cKind = 'waidam';
o.color12c = st.color;
o.colorKey12c = col.key;
o.weak12c = col.weak;
o.wDown12c = st.won ? 1 : 0;
o.waidamForm = st.color + 1;
return o;
}
void C12C_WAIDAM;
