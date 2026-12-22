
























import { MONSTERS } from './data/monsters.js?v=9507974a6014';
import { ABILITIES } from './data/abilities.js?v=9507974a6014';
import { PACK_NAME, MOG_NAME, PERO_NAME, SNACK_NAME, GRINCHO_NAME } from './data/monsters-c13a.js?v=9507974a6014';
import { REACH, EAT, LIFT, THROW } from './data/abilities-c13a.js?v=9507974a6014';
import { canUse } from './ai.js?v=9507974a6014';
import { pickPeople } from './battle-c9a.js?v=9507974a6014';
import { peopleOf10 } from './battle-c10a.js?v=9507974a6014';

export { REACH, EAT, LIFT, THROW };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const NAME_OF = { pack: PACK_NAME, mog: MOG_NAME, pero: PERO_NAME };


export function c13aConf(species, b = null) {
const c = MONSTERS[species]?.c13a || {};
const pick = pickPeople(c, b, peopleOf10);
const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
return {
kind: c.kind, role: c.role,
hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
eat: { first: 3, every: 3, wait: 140, heal: 0.4, hurt: 0.9, ...(c.eat || {}) },
feast: { first: 2, every: 4, wait: 450, mult: 1.35, guardCut: 0.35, ...(c.feast || {}) },
};
}
export const c13aState = (b) => b?.c13a || null;
export const snacksOf = (b) => (b?.c13a?.kind === 'snack' ? b.enemies.filter((e) => e.c13s) : []);
export const snacksUp = (b) => snacksOf(b).filter((e) => e.alive && !e.c13s.out);

export const reacherOf = (b) => {
const st = b?.c13a;
if (st?.kind !== 'snack' || st.won || !st.reach) return null;
const e = b.get(st.reach);
return e?.alive && !e.c13s?.out ? e : null;
};
export const reachWarn = (b) => !!reacherOf(b);
export const grinchoOf = (b) => (b?.c13a?.kind === 'grincho' ? b.get(b.c13a.body) : null);

export const feastWarn = (b) => !!(b?.c13a?.kind === 'grincho' && !b.c13a.won && b.c13a.warn && grinchoOf(b)?.alive);

export const guardedNow = (b, a) => !!(b?.c13a?.guard?.includes(a?.id) || a?.defending);

function scale(e, cf) {
if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
if (cf.atk !== 1) e.dmgRate = cf.atk;
}



export function setupC13a(b, lines) {
const snacks = b.enemies.filter((e) => MONSTERS[e.species]?.c13a?.kind === 'snack');
const gr = b.enemies.find((e) => MONSTERS[e.species]?.c13a?.kind === 'grincho');
if (!snacks.length && !gr) return false;
b.c9songOn = true;
b.mechBoss = true;

b.tellAll = true;
if (snacks.length) setupSnack(b, snacks, lines);
else setupGrincho(b, gr, lines);
b.tell = c13aTell(b);
return true;
}

function setupSnack(b, snacks, lines) {
const cf0 = c13aConf(snacks[0].species, b);
b.c13a = { kind: 'snack', won: false, acts: 0, next: cf0.eat.first, reach: null, reaches: 0, eats: 0, stops: 0, healed: 0, outs: [], autoAim: 0 };
for (const e of snacks) {
const cf = c13aConf(e.species, b);
scale(e, cf);
hide(e, '_b13a', b);
e.c13s = { role: cf.role, out: false };
}
lines.push(
`${PACK_NAME}「だれだ、だれだ！ここは、おれたちの食料庫だぞ！」`,
`${MOG_NAME}「もぐもぐ…。パンは、絶対、渡さないぞ〜」`,
`${PERO_NAME}「グリンチョのおやぶんに、言いつけてやる〜！」`,
`（${SNACK_NAME}は、パンの山に手を伸ばして、食べると元気になる！手を伸ばした子をねらおう！）`,
);
}

function setupGrincho(b, body, lines) {
const cf = c13aConf(body.species, b);
scale(body, cf);
hide(body, '_b13a', b);
b.c13a = {
kind: 'grincho', won: false, body: body.id, acts: 0, next: cf.feast.first, warn: false, guard: [],
lifts: 0, throws: 0, hits: 0, guarded: 0, skillGuards: 0, autoGuard: 0,
};
lines.push(
`${GRINCHO_NAME}「ケッケッケ！ここのごちそうは、全部、オレさまのものだ！」`,
`${GRINCHO_NAME}「まつりだの、ごちそうだの…。にぎやかなのは、だいっきらいなんだよ！」`,
`（${GRINCHO_NAME}がごちそうの山を抱えあげたら、すぐに身を守ろう！）`,
);
}



export function c13aTell(b) {
const st = b?.c13a;
if (!st || st.won) return null;
if (st.kind === 'snack') {
if (!snacksUp(b).length) return null;
return reacherOf(b) ? 'reach' : 'snack';
}
if (!grinchoOf(b)?.alive) return null;
return st.warn ? 'feast' : 'grincho';
}


export function c13aAfter(b, c, ev, cmd = b.lastCmd) {
const st = b.c13a;
if (!st || st.won || !c || b.pendingEnd || b.over) return;
if (st.kind === 'snack') {
for (const e of snacksOf(b)) if (e.alive && e.c13s.out) runAway(b, e, ev);
return;
}

if (!st.warn || c.side !== 'ally') return;
const ts = guardTargets(b, c, cmd);
for (const t of ts) if (t?.alive && !st.guard.includes(t.id)) st.guard.push(t.id);
if (ts.length && cmd?.type === 'ability') st.skillGuards++;
}

export function guardTargets(b, c, cmd) {
if (cmd?.type === 'defend') return [c];
if (cmd?.type !== 'ability') return [];
const a = ABILITIES[cmd.id];
if (!isGuardSkill(a)) return [];
if (a.target === 'allies' || a.target === 'all') return b.aliveAllies();
if (a.target === 'ally') return [c, b.get(cmd.target)].filter(Boolean);
return [c];
}
export const isGuardSkill = (a) => {
const e = prim(a);
return !!a && ((e.type === 'buff' && e.stat === 'def') || e.type === 'cover' || e.type === 'teShield');
};


function runAway(b, t, ev) {
const st = b.c13a;
const role = t.c13s.role;
if (st.reach === t.id) st.reach = null;
Object.assign(t, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
b.queue = b.queue.filter((q) => q.id !== t.id);

b.killed.push(t.species);
st.outs.push(role);
ev.upd.push(t);
const left = snacksUp(b);
if (!left.length) return snackDown(b, ev);
const say = {
pack: [`${PACK_NAME}「お、覚えてろ〜っ！」`, `${PACK_NAME}は、おなかをかかえて、にげていった！`],
mog: [`${MOG_NAME}「もう、食べられないよ〜…」`, `${MOG_NAME}は、ころころと、にげていった！`],
pero: [`${PERO_NAME}「ひ〜ん！おやぶ〜ん！」`, `${PERO_NAME}は、ちょろちょろと、にげていった！`],
}[role] || [`${t.name}は、にげていった！`];
post(ev).push(...say);
ev.c13aOut = { id: t.id, role, left: left.length };
ev.warn = true;
}
function snackDown(b, ev) {
const st = b.c13a;
st.won = true;
st.reach = null;
post(ev).push(
`${SNACK_NAME}は、みんな、森のほうへ、にげていった…。`,
'（食料庫のパンは、ぶじだった！）',
);
ev.c13aDown = { kind: 'snack' };
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}


function grinchoDown(b, body, ev) {
const st = b.c13a;
st.won = true;
st.warn = false;
st.guard = [];
body.telegraph = null;
b.killed.push(body.species);
if (ev) {
post(ev).push(
`${GRINCHO_NAME}は、ぺたんと、その場に座りこんだ…。`,
`${GRINCHO_NAME}「う…うう…。うわあああん！」`,
`${GRINCHO_NAME}は、大つぶのなみだをこぼして、ないてしまった…！`,
);
ev.c13aDown = { kind: 'grincho', id: body.id };
ev.upd.push(body);
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}


export function c13aTurnStart(b, c, ev, stuck) {
const st = b.c13a;
if (!st || c.side === 'ally' || st.won || c.telegraph) return;
if (st.kind === 'snack') {
if (!c.c13s || c.c13s.out) return;

if (st.reach === c.id) {
c.telegraph = EAT;
return;
}
if (stuck) return;
const cf = c13aConf(c.species, b);

if (!st.reach && st.acts >= st.next && c.hp < c.maxHp * cf.eat.hurt) {
st.acts = 0;
st.next = cf.eat.every;
c.telegraph = REACH;
return;
}
st.acts++;
return;
}
if (c.id !== st.body) return;

if (st.warn) {
c.telegraph = THROW;
return;
}
if (stuck) return;
if (st.acts >= st.next) {
st.acts = 0;
st.next = c13aConf(c.species, b).feast.every;
c.telegraph = LIFT;
return;
}
st.acts++;
}


export function c13aEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c13aReach': reach(b, c, ev); return true;
case 'c13aEat': eat(b, c, ev); return true;
case 'c13aLift': lift(b, c, ev); return true;
case 'c13aThrow': throwFeast(b, c, ev); return true;
default: return false;
}
}
function reach(b, c, ev) {
const st = b.c13a;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13s_reach', actor: c.id, targets: [c.id], side: 'enemy' };
if (st?.kind !== 'snack' || st.won || !c.c13s) {
ev.lines.push(`${c.name}は、きょろきょろしている。`);
return;
}
st.reach = c.id;
st.reaches++;
ev.lines.push(`${c.name}は、パンの山に、手を伸ばした…！`, `（パンを食べるつもりだ！${c.name}をねらって、止めよう！）`);
ev.c13aReach = { id: c.id, role: c.c13s.role };
ev.warn = true;

ev.atbAfter = -c13aConf(c.species, b).eat.wait;
ev.upd.push(c);
}
function eat(b, c, ev) {
const st = b.c13a;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13s_eat', actor: c.id, targets: [c.id], side: 'enemy' };
if (st?.kind !== 'snack' || st.reach !== c.id) {
ev.lines.push(`${c.name}は、おなかを、ぐうっと鳴らした。`);
return;
}
const cf = c13aConf(c.species, b);
st.reach = null;
st.eats++;
const heal = Math.max(0, Math.min(c.maxHp - c.hp, Math.round(c.maxHp * cf.eat.heal)));
c.hp += heal;
st.healed += heal;
ev.lines.push(
`${c.name}は、パンを、むしゃむしゃと食べた！`,
heal > 0 ? `${c.name}のHPが、${heal}回復した！` : `${c.name}は、おなかいっぱいだ！`,
);
ev.c13aEat = { id: c.id, heal };
ev.warn = true;
ev.upd.push(c);
}
function lift(b, c, ev) {
const st = b.c13a;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13g_lift', actor: c.id, targets: [c.id], side: 'enemy' };
if (st?.kind !== 'grincho' || st.won) {
ev.lines.push(`${c.name}は、ごちそうの山を、見つめている。`);
return;
}
st.warn = true;
st.lifts++;

st.guard = b.aliveAllies().filter((a) => a.defending).map((a) => a.id);
ev.lines.push(`${GRINCHO_NAME}は、ごちそうの山を、全部抱えあげた！`, '（投げつけてくるぞ！すぐに、身を守ろう！）');
ev.c13aLift = { id: c.id };
ev.warn = true;

ev.atbAfter = -c13aConf(c.species, b).feast.wait;
ev.upd.push(c);
}
function throwFeast(b, c, ev) {
const st = b.c13a;
ev.lines.length = 0;
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'c13g_throw', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
if (st?.kind !== 'grincho' || !st.warn) {
ev.lines.push(`${c.name}は、袋を、ぶんぶんふりまわした。`);
return;
}
const cf = c13aConf(c.species, b);
st.warn = false;
st.throws++;
ev.lines.push(`${GRINCHO_NAME}は、ごちそうの山を、ドドーンと投げつけた！`);
const kept = [];
for (const t of targets) {
const g = guardedNow(b, t);
if (g) {
kept.push(t.id);
st.guarded++;
}
st.hits++;
b.physHit(c, t, { mult: cf.feast.mult * (g ? cf.feast.guardCut : 1), acc: 9 }, ev, 'phys');
}
if (kept.length) post(ev).push(`${kept.map((id) => b.get(id)?.name).join('と')}は、身を守って、ごちそうを受け止めた！`);
st.guard = [];
ev.c13aThrow = { id: c.id, kept, n: targets.length };
ev.warn = true;
ev.upd.push(c);
}


export function c13aDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
const st = b.c13a;
if (!st || st.won) return dmg;
if (st.kind === 'snack') {
if (!t.c13s) return dmg;
if (t.c13s.out) return 0;

if (st.reach === t.id) stopEat(b, t, ev);

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
t.c13s.out = true;
}
return dmg;
}
if (t.id !== st.body) return dmg;

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
grinchoDown(b, t, ev);
}
return dmg;
}
function stopEat(b, t, ev) {
const st = b.c13a;
st.reach = null;
st.stops++;
if (t.telegraph === EAT) t.telegraph = null;
if (!ev) return;
if (!ev.c13aStop) {
post(ev).push(
`${t.name}は、びっくりして、パンを落とした！`,
`${t.name}「あ〜っ！ぼくのパンが〜！」（食べるのを止めた！）`,
);
}
ev.c13aStop = { id: t.id };
ev.warn = true;
ev.upd.push(t);
}



export function c13aPlan(b, c, decide, bestHit) {
const st = b.c13a;
if (!st) return undefined;
if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
const know = (c.knows9 ?? b.knowsCh9) === 'know';
if (st.kind === 'grincho') {
if (!feastWarn(b)) return null;
const out = guardPlan(b, c, decide, know);
if (out) st.autoGuard++;
return out;
}
const r = reacherOf(b);
if (r) {
const cmd = base(b, c, decide);
const out = focusPlan(b, c, cmd, r, bestHit);
if (out !== cmd) st.autoAim++;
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
const careCmd = (b, cmd) => {
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && needCare(b);
};

function focusPlan(b, c, cmd, r, bestHit) {
if (careCmd(b, cmd)) return cmd;
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (hurts(cmd)) {
if (cmd.type === 'attack') return { type: 'attack', target: r.id };
if (cmd.type === 'ability' && a?.target === 'enemy') return { ...cmd, target: r.id };

if (cmd.type !== 'ability' || a?.target !== 'group' || b.get(cmd.target)?.species === r.species) return cmd;
}
return (bestHit && bestHit(b, c, r)) || { type: 'attack', target: r.id };
}

function guardPlan(b, c, decide, know) {
const st = b.c13a;
if (st.guard.includes(c.id)) return null;
const cmd = base(b, c, decide);
if (careCmd(b, cmd)) return cmd;
if (guardTargets(b, c, cmd).includes(c)) return cmd;

if (know) {
const open = b.aliveAllies().filter((x) => !guardedNow(b, x)).length;
if (open >= 2) {
const id = (c.abilities || []).find((x) => {
const a = ABILITIES[x];
return a && isGuardSkill(a) && (a.target === 'allies' || a.target === 'all') && !a.noAuto && !c.autoOff?.includes(x) && canUse(b, c, x) && b.validate(c, { type: 'ability', id: x }).ok;
});
if (id) return { type: 'ability', id };
}
}
return { type: 'defend' };
}

export function knowTarget(b) {
const st = b.c13a;
if (!st || st.won) return null;
if (st.kind === 'grincho') return grinchoOf(b)?.alive ? grinchoOf(b) : null;
const r = reacherOf(b);
if (r) return r;
const up = snacksUp(b);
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

export function c13aBusy(b) {
void b;
return false;
}





export function c13aPub(c, b = c?._b13a) {
const o = {};
const st = b?.c13a;
if (!st) return o;
if (st.kind === 'snack') {
if (!c.c13s) return o;
o.c13aKind = 'snack';
o.role13a = c.c13s.role;
o.reach13a = st.reach === c.id && c.alive && !st.won ? 1 : 0;
o.out13a = c.c13s.out || !c.alive ? 1 : 0;
return o;
}
if (c.id !== st.body) return o;
o.c13aKind = 'grincho';
o.lift13a = st.warn && !st.won ? 1 : 0;
o.sit13a = st.won ? 1 : 0;
return o;
}
void NAME_OF;
