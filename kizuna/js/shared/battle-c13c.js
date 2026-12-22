






























import { MONSTERS } from './data/monsters.js?v=d0c8a3112ff6';
import { ABILITIES } from './data/abilities.js?v=d0c8a3112ff6';
import { MONKEY_NAME, MONKEYS_NAME, WITCH_NAME, C13C_CARRY_KIND } from './data/monsters-c13c.js?v=d0c8a3112ff6';
import { GRAB, CARRY, SPIN, TORNADO, STOP } from './data/abilities-c13c.js?v=d0c8a3112ff6';
import { BOOTS, BOOTS_NAME } from './data/items-c13c.js?v=d0c8a3112ff6';
import { ITEMS } from './data/items.js?v=d0c8a3112ff6';

import { QV_PREP, prepReady, prepUse } from './data/quests-v2.js?v=d0c8a3112ff6';
import { canUse } from './ai.js?v=d0c8a3112ff6';
import { pickPeople } from './battle-c9a.js?v=d0c8a3112ff6';
import { peopleOf10 } from './battle-c10a.js?v=d0c8a3112ff6';

import { TRAP_KINDS, NO_REACH } from './battle-earth.js?v=d0c8a3112ff6';

export { GRAB, CARRY, SPIN, TORNADO, STOP, BOOTS };
export const CARRY_KIND = C13C_CARRY_KIND;

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);


export function c13cConf(species, b = null) {
const c = MONSTERS[species]?.c13c || {};
const pick = pickPeople(c, b, peopleOf10);
const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
return {
kind: c.kind, role: c.role,
hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
grab: { first: 3, every: 3, wait: 150, away: 3, drop: 0.3, ...(c.grab || {}) },
spin: { first: 2, every: 4, wait: 320, mult: 0.7, weakMult: 0.45, rest: 1, stop: 3, stopDef: 0.6, stopLeft: 4, ...(c.spin || {}) },
};
}
export const c13cState = (b) => b?.c13c || null;
export const monkeysOf = (b) => (b?.c13c?.kind === 'monkeys' ? b.enemies.filter((e) => e.c13m) : []);
export const monkeysUp = (b) => monkeysOf(b).filter((e) => e.alive);

export const grabberOf = (b) => {
const st = b?.c13c;
if (st?.kind !== 'monkeys' || st.won || !st.grab) return null;
const e = b.get(st.grab);
return e?.alive ? e : null;
};
export const grabWarn = (b) => !!grabberOf(b);

export const carriedAllies = (b) => (b?.allies || []).filter((a) => a.alive && a.status?.rift?.kind === CARRY_KIND);
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
export const witchOf = (b) => (b?.c13c?.kind === 'witch' ? b.get(b.c13c.body) : null);

export const spinWarn = (b) => !!(b?.c13c?.kind === 'witch' && !b.c13c.won && b.c13c.warn && witchOf(b)?.alive);

export const bootsReady = (b) => spinWarn(b) && !b.c13c.bootsUsed && prepReady(b, BOOTS_PREP);

function scale(e, cf) {
if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
if (cf.atk !== 1) e.dmgRate = cf.atk;
}


export const CARRY_TEXT = {
name: '運ばれ',
turn(b, c, ev) {
const s = c.status.rift;
ev.name = '運ばれ';
ev.fx = { type: 'n1RiftTurn', actor: c.id, kind: CARRY_KIND };
s.turns--;
if (s.turns > 0) {
ev.lines.push(`${c.name}は、遠くの空の上で、じたばたしている…！（もどるまで、あと${s.turns}回）`);
ev.upd.push(c);
return;
}
backHome(b, c, ev);
ev.lines.push(`${c.name}が、走って、もどってきた！`);
ev.atbAfter = 60;
},
reach(t) {
return [`${t.name}には、手が届かない…！`];
},
free(x) { return `${x.name}は、ふわりと、地面に下ろされた！`; },
};
function backHome(b, c, ev) {
if (c.status?.rift?.kind === CARRY_KIND) delete c.status.rift;
if (b.c13c) b.c13c.returns = (b.c13c.returns || 0) + 1;
if (ev) {
ev.c13cBack = { id: c.id };
ev.upd.push(c);
}
}



export function setupC13c(b, lines) {
const monkeys = b.enemies.filter((e) => MONSTERS[e.species]?.c13c?.kind === 'monkeys');
const witch = b.enemies.find((e) => MONSTERS[e.species]?.c13c?.kind === 'witch');
if (!monkeys.length && !witch) return false;
b.c9songOn = true;
b.mechBoss = true;

b.tellAll = true;
if (monkeys.length) setupMonkeys(b, monkeys, lines);
else setupWitch(b, witch, lines);
b.tell = c13cTell(b);
return true;
}

function setupMonkeys(b, monkeys, lines) {
const cf0 = c13cConf(monkeys[0].species, b);

TRAP_KINDS[CARRY_KIND] = CARRY_TEXT;
NO_REACH.add(CARRY_KIND);
b.c13c = { kind: 'monkeys', won: false, acts: 0, next: cf0.grab.first, grab: null, who: null, dealt: 0, grabs: 0, carries: 0, stops: 0, returns: 0, autoAim: 0 };
for (const e of monkeys) {
scale(e, c13cConf(e.species, b));
hide(e, '_b13c', b);
e.c13m = true;
}
lines.push(
`${MONKEY_NAME}たちが、キーキーと、塔の周りを飛び回っている！`,
`${MONKEYS_NAME}「魔女さまの塔に、入るな！キーッ！」`,
'（猿が仲間をつかんで飛び上がったら、すぐにその猿をねらおう！）',
);
}

function setupWitch(b, body, lines) {
const cf = c13cConf(body.species, b);
scale(body, cf);
hide(body, '_b13c', b);
b.c13c = {
kind: 'witch', won: false, body: body.id, acts: 0, next: cf.spin.first, warn: false, weak: false, stop: 0,
spins: 0, tornados: 0, weaks: 0, rests: 0, boots: 0, bootsUsed: false, autoWind: 0,
};
lines.push(
`${WITCH_NAME}「ひっひっひ！よく来たね。ここは、風の一番集まる、塔のてっぺんさ！」`,
`${WITCH_NAME}「風は、全部、わたしのもの！だれにも、渡さないよ！」`,
`（${WITCH_NAME}がほうきを回し始めたら、風の技を当ててみよう！）`,
);
}



export function c13cTell(b) {
const st = b?.c13c;
if (!st || st.won) return null;
if (st.kind === 'monkeys') {
if (!monkeysUp(b).length) return null;
return grabberOf(b) ? 'grab' : 'monkeys';
}
if (!witchOf(b)?.alive) return null;
return st.warn ? 'spin' : 'witch';
}


export function c13cAfter(b, c, ev) {
const st = b.c13c;
if (!st || st.won || !c) return;
if (st.kind !== 'monkeys') return;

if (st.grab && !grabberOf(b)) dropGrab(b, null, ev, 'down');

const away = carriedAllies(b);
if (away.length && !freeAllies(b).length) {
for (const x of away) {
backHome(b, x, ev);
if (ev) post(ev).push(`${x.name}が、空から、ふわりと、もどってきた！`);
}
}

if (!monkeysUp(b).length) {
st.won = true;
st.grab = null;
for (const x of carriedAllies(b)) backHome(b, x, ev);
if (ev) {
post(ev).push(`${MONKEYS_NAME}は、「キーッ！」と鳴いて、塔の上へ、にげていった…！`);
ev.c13cDown = { kind: 'monkeys' };
}
}
}


function dropGrab(b, t, ev, how) {
const st = b.c13c;
const who = b.get(st.who);
const name = t?.name || MONKEY_NAME;
if (t?.telegraph === CARRY) t.telegraph = null;
st.grab = null;
st.who = null;
st.dealt = 0;
st.stops++;
if (!ev) return;
if (how !== 'down') post(ev).push(`${name}は、たまらず、手を離した！`);
post(ev).push(who?.alive ? `${who.name}は、ストンと、ゆかに降りた！（運ばれずに、すんだ！）` : '（運ばれずに、すんだ！）');
ev.c13cDrop = { id: t?.id || null, who: who?.id || null, how };
ev.warn = true;
if (t) ev.upd.push(t);
if (who) ev.upd.push(who);
}


function witchDown(b, body, ev) {
const st = b.c13c;
st.won = true;
st.warn = false;
st.stop = 0;
body.telegraph = null;
b.killed.push(body.species);
if (ev) {
post(ev).push(
'ポキッ！ウエスティアのほうきが、まっぷたつに、おれてしまった！',
`${WITCH_NAME}「あ、ああっ…！わたしの、ほうきが…！」`,
`${WITCH_NAME}は、ひゅるる〜っと、ゆかに落ちてきた…。`,
);
ev.c13cDown = { kind: 'witch', id: body.id };
ev.upd.push(body);
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}


export function c13cTurnStart(b, c, ev, stuck) {
const st = b.c13c;
if (!st || c.side === 'ally' || st.won || c.telegraph) return;
if (st.kind === 'monkeys') {
if (!c.c13m) return;

if (st.grab === c.id) {
c.telegraph = CARRY;
return;
}
if (stuck) return;

if (!st.grab && st.acts >= st.next && !carriedAllies(b).length && freeAllies(b).length >= 2) {
st.acts = 0;
st.next = c13cConf(c.species, b).grab.every;
c.telegraph = GRAB;
return;
}
st.acts++;
return;
}
if (c.id !== st.body) return;

if (st.stop > 0) {
st.stop--;
c.telegraph = STOP;
return;
}

if (st.warn) {
c.telegraph = TORNADO;
return;
}
if (stuck) return;
if (st.acts >= st.next) {
st.acts = 0;
st.next = c13cConf(c.species, b).spin.every;
c.telegraph = SPIN;
return;
}
st.acts++;
}


export function c13cEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c13cGrab': grab(b, c, ev); return true;
case 'c13cCarry': carry(b, c, ev); return true;
case 'c13cSpin': spin(b, c, ev); return true;
case 'c13cTornado': tornado(b, c, ev); return true;
case 'c13cStop': stopTurn(b, c, ev); return true;
default: return false;
}
}
function grab(b, c, ev) {
const st = b.c13c;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13m_grab', actor: c.id, targets: [c.id], side: 'enemy' };
const free = st?.kind === 'monkeys' ? freeAllies(b) : [];
if (st?.kind !== 'monkeys' || st.won || !c.c13m || st.grab || carriedAllies(b).length || free.length < 2) {
ev.lines.push(`${c.name}は、キョロキョロと、周りを見ている。`);
return;
}

const t = b.rng.pick(free);
st.grab = c.id;
st.who = t.id;
st.dealt = 0;
st.grabs++;
ev.fx.targets = [c.id, t.id];
ev.lines.push(`${c.name}が、${t.name}を、つかんで飛び上がった！`, `（運ばれてしまう！${c.name}を倒すか、たくさんへらして、止めよう！）`);
ev.c13cGrab = { id: c.id, who: t.id };
ev.warn = true;

ev.atbAfter = -c13cConf(c.species, b).grab.wait;
ev.upd.push(c, t);
}
function carry(b, c, ev) {
const st = b.c13c;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13m_carry', actor: c.id, targets: [c.id], side: 'enemy' };
const t = st?.kind === 'monkeys' && st.grab === c.id ? b.get(st.who) : null;
if (!t?.alive || t.status?.rift) {
if (st?.grab === c.id) Object.assign(st, { grab: null, who: null, dealt: 0 });
ev.lines.push(`${c.name}は、空の上を、ぐるぐる飛びまわった。`);
return;
}
const cf = c13cConf(c.species, b);
st.grab = null;
st.who = null;
st.dealt = 0;
st.carries++;


t.status.rift = { turns: cf.grab.away, by: c.id, kind: CARRY_KIND, away: true, noReach: true };
for (const q of b.queue) if (q.id === t.id && q.cmd?.type === 'dual') b.releasePartners(q.cmd);
b.queue = b.queue.filter((q) => q.id !== t.id);
if (t.waitDual) b.endWait(t, null, false);
for (const inv of [...b.invites.values()]) if (inv.from === t.id || inv.to === t.id || inv.partners?.includes(t.id)) b.endInvite(inv, '動けない');
Object.assign(t, { ready: false, queued: false, defending: false, cover: null, atb: 0 });
ev.fx.targets = [c.id, t.id];
ev.lines.push(`${c.name}は、${t.name}を、遠くへ運んでいった！`);
post(ev).push(`（${t.name}は、${cf.grab.away}回の番の間、戦いの外…！そのあと、もどってくる）`, `${c.name}は、すぐに、塔へもどってきた！`);
ev.c13cCarry = { id: c.id, who: t.id, turns: cf.grab.away };
ev.warn = true;
ev.upd.push(c, t);
}
function spin(b, c, ev) {
const st = b.c13c;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13w_spin', actor: c.id, targets: [c.id], side: 'enemy' };
if (st?.kind !== 'witch' || st.won) {
ev.lines.push(`${c.name}は、ほうきを、ながめている。`);
return;
}
st.warn = true;
st.weak = false;
st.spins++;
ev.lines.push(`${WITCH_NAME}は、ほうきを、くるくる回し始めた…！`, '（大きなたつまきが来るぞ！風の技を当てれば、弱まるかも…！）');
ev.c13cSpin = { id: c.id };
ev.warn = true;

ev.atbAfter = -c13cConf(c.species, b).spin.wait;
ev.upd.push(c);
}
function tornado(b, c, ev) {
const st = b.c13c;
ev.lines.length = 0;
const targets = freeAllies(b);
ev.fx = { type: 'ability', anim: 'c13w_tornado', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
if (st?.kind !== 'witch' || !st.warn) {
ev.lines.push(`${c.name}は、ほうきを、ぶんぶんふりまわした。`);
return;
}
const cf = c13cConf(c.species, b);
const weak = st.weak;
st.warn = false;
st.weak = false;
st.tornados++;
ev.lines.push(weak ? `${WITCH_NAME}のたつまきは、風にぶつかって、小さくなっていた！` : `${WITCH_NAME}のほうきから、ごうごうと、大きなたつまきが起きた！`);
for (const t of targets) b.physHit(c, t, { mult: cf.spin.mult * (weak ? cf.spin.weakMult : 1), acc: 9 }, ev, 'phys');

const rest = [];
if (!weak) {
const live = targets.filter((x) => x.alive);
for (let i = 0; i < cf.spin.rest && live.length; i++) {
const t = live.splice(b.rng.int(0, live.length - 1), 1)[0];
spinOut(b, t);
rest.push(t.id);
post(ev).push(`${t.name}は、たつまきに巻き上げられて、目を回した！（1回休み）`);
}
st.rests += rest.length;
} else post(ev).push('（風の技で、たつまきが弱まった！だれも、目を回さなかった！）');
ev.c13cTornado = { id: c.id, weak, rest, n: targets.length };
ev.warn = true;
ev.upd.push(c, ...targets);
}

function spinOut(b, t) {
for (const q of b.queue) if (q.id === t.id && q.cmd?.type === 'dual') b.releasePartners(q.cmd);
b.queue = b.queue.filter((q) => q.id !== t.id);
if (t.waitDual) b.endWait(t, null, false);
for (const inv of [...b.invites.values()]) if (inv.from === t.id || inv.to === t.id || inv.partners?.includes(t.id)) b.endInvite(inv, '目を回した');
const atb = Math.min(100, t.atb || 0);
Object.assign(t, { ready: false, queued: false, defending: false, atb: atb - 100 });
}
function stopTurn(b, c, ev) {
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13w_stop', actor: c.id, targets: [c.id], side: 'enemy' };
ev.lines.push(`${c.name}のほうきは、ぴたりと止まったまま、動かない！`, `${WITCH_NAME}「ど、どうして…！？風が、言うことを聞かない！」`);
ev.c13cStop = { id: c.id };
ev.upd.push(c);
}





export const BOOTS_PREP = QV_PREP.find((p) => p.item === BOOTS)?.id || 'c2';
export const hasBoots = (b) => prepReady(b, BOOTS_PREP);
const bootsName = () => ITEMS[BOOTS]?.name || BOOTS_NAME;
export function c13cItemCheck(b, c, id) {
if (id !== BOOTS) return null;
if (!b.c13c?.bootsUsed && !hasBoots(b)) return { ok: false, reason: '持っていない' };
if (!bootsReady(b)) return { ok: false, reason: b.c13c?.bootsUsed ? 'この戦いでは、もう使った' : '今は使えない' };
return { ok: true };
}
export function c13cUseItem(b, c, cmd, ev) {
if (cmd.id !== BOOTS) return false;
ev.name = bootsName();
ev.lines.push(`${c.name}は、${bootsName()}で、ゆかを、トン、トン、トンと、3回ふみならした！`);
ev.fx = { type: 'ability', anim: 'c13w_boots', actor: c.id, targets: [b.c13c?.body].filter(Boolean), side: 'ally' };
if (!bootsReady(b)) {
ev.lines.push('しかし、何も起こらなかった！');
return true;
}
const st = b.c13c;
st.bootsUsed = true;
st.boots++;

const note = prepUse(b, BOOTS_PREP, QV_PREP.map((p) => (p.id === BOOTS_PREP && !p.weak ? { ...p, weak: 'たつまき' } : p)));
ev.lines.push('くつが、金色に光った！ほうきの風が、ぴたりと止まった！');
if (note) ev.lines.push(note);
st.warn = false;
st.weak = false;
const body = witchOf(b);
st.stop = body ? c13cConf(body.species, b).spin.stop : 1;
if (body?.telegraph === TORNADO) body.telegraph = STOP;

if (body) {
const sp = c13cConf(body.species, b).spin;
body.debuffs.def = { mult: sp.stopDef, left: sp.stopLeft };
}
post(ev).push('（たつまきは、消えてしまった！）', `（${WITCH_NAME}は、ふらついて、守りが下がった！今がチャンス！）`);
ev.c13cBoots = { id: c.id };
ev.warn = true;
if (body) ev.upd.push(body);
return true;
}


export function c13cDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
const st = b.c13c;
if (!st || st.won) return dmg;
if (st.kind === 'monkeys') {

if (st.grab === t.id && t.c13m) {
st.dealt += Math.min(dmg, t.hp);
if (dmg >= t.hp) dropGrab(b, t, ev, 'down');
else if (st.dealt >= t.maxHp * c13cConf(t.species, b).grab.drop) dropGrab(b, t, ev, 'hit');
}
return dmg;
}
if (t.id !== st.body) return dmg;

if (st.warn && !st.weak && info?.element === 'wind') weaken(b, t, ev);

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
witchDown(b, t, ev);
}
return dmg;
}
function weaken(b, t, ev) {
const st = b.c13c;
st.weak = true;
st.weaks++;
if (!ev) return;
post(ev).push('ビュウウッ！風と風が、ぶつかった！', `${WITCH_NAME}のほうきが、ぐらりと、ゆれた！（たつまきが、弱まった！）`);
ev.c13cWeak = { id: t.id };
ev.warn = true;
ev.upd.push(t);
}



export function c13cPlan(b, c, decide, bestHit) {
const st = b.c13c;
if (!st) return undefined;
if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
const know = (c.knows9 ?? b.knowsCh9) === 'know';
if (st.kind === 'witch') {
if (!spinWarn(b) || st.weak) return null;
const cmd = base(b, c, decide);
if (careCmd(b, cmd)) return cmd;

if (know && b.queue.filter((q) => isWindCmd(b.get(q.id), q.cmd)).length >= 2) return null;
if (isWindCmd(c, cmd)) return cmd;
const hit = windHit(b, c, witchOf(b));
if (!hit) return null;
st.autoWind++;
return hit;
}
const g = grabberOf(b);
if (g) {
const cmd = base(b, c, decide);
const out = focusPlan(b, c, cmd, g, bestHit);
if (out !== cmd) st.autoAim++;
return out;
}
if (!know) return null;
const t = knowTarget(b);
if (!t) return null;
return aimAt(b, c, base(b, c, decide), t, bestHit);
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);

const hurts = (cmd) => cmd?.type === 'attack' || cmd?.type === 'dual' || (cmd?.type === 'ability' && FOES.has(ABILITIES[cmd.id]?.target) && ['phys', 'magic'].includes(prim(ABILITIES[cmd.id]).type));

const CARE_LOW = 0.25;
const needCare = (b) => b.allies.some((a) => !a.alive && !a.fled) || b.allies.some((a) => a.alive && !a.status?.rift && a.hp / a.maxHp <= CARE_LOW);
const careCmd = (b, cmd) => {
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && needCare(b);
};

export const hasWind = (e) => !!e && ((e.element === 'wind' && ['phys', 'magic'].includes(e.type)) || (e.type === 'multi' && (e.parts || []).some(hasWind)));
export const isWindCmd = (c, cmd) => cmd?.type === 'ability' && FOES.has(ABILITIES[cmd.id]?.target) && hasWind(ABILITIES[cmd.id]?.effect);
const ok = (b, c, id) => {
const a = ABILITIES[id];
return a && !a.noAuto && !c.autoOff?.includes(id) && canUse(b, c, id) && b.validate(c, { type: 'ability', id }).ok;
};

function est(b, c, t, e) {
if (e.type === 'phys') {
const r = b.calcPhys(c, t, e, 1, e.element || 'phys', true);
return r.dmg * r.hit * (e.random ? 1 : e.hits || 1);
}
if (e.type === 'magic') return b.calcMagic(c, t, e, 1, true).dmg;
return 0;
}

function windHit(b, c, t) {
if (!t?.alive) return null;
let best = null;
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || !FOES.has(a.target) || !hasWind(a.effect) || !ok(b, c, id)) continue;
const d = est(b, c, t, prim(a).element === 'wind' ? prim(a) : (a.effect.parts || []).find((p) => p.element === 'wind') || prim(a));
if (!best || d > best.d) best = { cmd: { type: 'ability', id, target: t.id }, d };
}
return best?.cmd || null;
}

function focusPlan(b, c, cmd, g, bestHit) {
if (careCmd(b, cmd)) return cmd;
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (hurts(cmd)) {
if (cmd.type === 'attack') return { type: 'attack', target: g.id };
if (cmd.type === 'ability' && a?.target === 'enemy') return { ...cmd, target: g.id };

if (cmd.type === 'ability' || cmd.type === 'dual') return cmd;
}
return (bestHit && bestHit(b, c, g)) || { type: 'attack', target: g.id };
}

export function knowTarget(b) {
const st = b.c13c;
if (!st || st.won) return null;
if (st.kind === 'witch') return witchOf(b)?.alive ? witchOf(b) : null;
const g = grabberOf(b);
if (g) return g;
const up = monkeysUp(b);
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

export function c13cBusy(b) {
void b;
return false;
}







export function c13cPub(c, b = c?._b13c) {
const o = {};
const st = b?.c13c;
if (!st) return o;
if (st.kind === 'monkeys') {
if (!c.c13m) return o;
o.c13cKind = 'monkey';
const g = st.grab === c.id && c.alive && !st.won;
o.grab13c = g ? 1 : 0;
o.grabWho13c = g ? b.get(st.who)?.name || '' : '';
return o;
}
if (c.id !== st.body) return o;
o.c13cKind = 'witch';
o.spin13c = st.warn && !st.won ? 1 : 0;
o.weak13c = st.warn && st.weak && !st.won ? 1 : 0;
o.stop13c = (st.stop > 0 || c.telegraph === STOP) && !st.won ? 1 : 0;
o.fall13c = st.won ? 1 : 0;
o.whirl = !!(st.warn && !st.won);

o.boots13c = st.bootsUsed ? 1 : prepReady(b, BOOTS_PREP) ? 2 : 0;
return o;
}
