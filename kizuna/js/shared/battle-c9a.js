





















import { MONSTERS } from './data/monsters.js?v=a8f9a6908581';
import { ABILITIES } from './data/abilities.js?v=a8f9a6908581';
import { SHARE } from './data/abilities-c9a.js?v=a8f9a6908581';
import { C9A_NOZZLE } from './data/monsters-c9a.js?v=a8f9a6908581';
import { C9A } from './maps/c9a-flags.js?v=a8f9a6908581';

import { pub, atbRate } from './battle.js?v=a8f9a6908581';
import { canUse } from './ai.js?v=a8f9a6908581';

import { setupC9b, addTeru, teruPub, c9bGlow, c9bTurnStart, c9bEffect, c9bDamage, c9bKill, c9bPlan, c9bPub, c9bTell } from './battle-c9b.js?v=a8f9a6908581';

import { c10aAfter, c10GlowHeal, c10aAllyPub, someoneChooses } from './battle-c10a.js?v=a8f9a6908581';

import { c10bAfter } from './battle-c10b.js?v=a8f9a6908581';

import { c10cAfter, c10cAllyPub } from './battle-c10c.js?v=a8f9a6908581';

import { c10dAfter, c10dAllyPub, c10GlowStart } from './battle-c10d.js?v=a8f9a6908581';

import { c11aAfter, c11aAllyPub, c11GlowStar } from './battle-c11a.js?v=a8f9a6908581';

import { c11bAfter, c11bAllyPub, c11bGlowCall } from './battle-c11b.js?v=a8f9a6908581';

import { c11cAfter, c11cAllyPub, c11cGlowTwin } from './battle-c11c.js?v=a8f9a6908581';

import { c11dAfter, c11dAllyPub, c11dGlowRing, c11dGlowEight } from './battle-c11d.js?v=a8f9a6908581';

import { c12aAfter } from './battle-c12a.js?v=a8f9a6908581';

import { c12bAfter } from './battle-c12b.js?v=a8f9a6908581';

import { c12cAfter } from './battle-c12c.js?v=a8f9a6908581';

import { c12dAfter } from './battle-c12d.js?v=a8f9a6908581';

import { c13aAfter } from './battle-c13a.js?v=a8f9a6908581';

import { c13bAfter } from './battle-c13b.js?v=a8f9a6908581';

import { c13cAfter } from './battle-c13c.js?v=a8f9a6908581';

import { c13dAfter } from './battle-c13d.js?v=a8f9a6908581';

export { SHARE };
export const AIM = 'm9t_aim';
export const SUCK = 'm9t_suck';
export const REST = 'm9t_rest';
export const BREATH = 'm9h_breath';
export const DAWN = 'm9h_dawn';
export const SPICA_HEAL = 0.06;
export const SPICA_LIGHT = 3;
export const SPICA_SAY = 'スピカ';

const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const post = (ev) => (ev.postLines = ev.postLines || []);
const confOf = (m) => MONSTERS[m?.species]?.c9a || null;
const stars = (n, max) => '★'.repeat(Math.max(0, n)) + '☆'.repeat(Math.max(0, max - n));




export function peopleOf(b) {
if (b?.c9people) return b.c9people;
const n = (b?.allies || []).filter((a) => a.kind === 'player').length;
return Math.max(1, Math.min(5, n || 4));
}




export function bareOf(b) {
const al = (b?.allies || []).filter((a) => a.kind !== 'guest');
if (al.length < 2 || al.length > 3) return 0;
return al.every((a) => a.kind === 'player') ? al.length : 0;
}


export function pickPeople(c, b, people = peopleOf) {
if (!b) return (k, d) => d;
const f = c.few || {};
const alone = b.allies.length === 1 ? c.solo || {} : {};
const n = bareOf(b);
const bare = n ? c.bare || {} : {};
const at = (arr, i) => (Array.isArray(arr) ? arr[i] : undefined);
return (k, d) => alone[k] ?? at(bare[k], n - 2) ?? at(f[k], people(b) - 1) ?? d;
}


const pick9 = (c, b) => pickPeople(c, b, peopleOf);

function scale9(b, m, conf) {
const pick = pick9(conf, b);

const mons = (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
const hp = pick('hp', 1) * (1 + (conf.monK?.hp || 0) * mons), atk = pick('atk', 1) * (1 + (conf.monK?.atk || 0) * mons);
if (hp !== 1) m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * hp));
if (atk !== 1) m.atk = Math.max(1, Math.round(m.atk * atk));
}
export function trioConf(m, b = null) {
const c = confOf(m) || {};
const f = c.few || {};
void f;
const pick = pick9(c, b);
return {
aim: pick('aim', c.aim ?? 3), suck: { mult: 2.1, ...(c.suck || {}) }, lost: { heal: 0.06, up: 1.12, ...(c.lost || {}) }, fix: c.fix ?? 3, light: c.light ?? SPICA_LIGHT,
guard: pick('guard', 1), nozzle: pick('nozzle', 1), wait: pick('wait', 0),
};
}
export function trialConf(m, b = null) {
const c = confOf(m) || {};
const pick = pick9(c, b);
const every = c.every ?? 3;
const dawn = c.dawn ?? 16;
return {
dawn: pick('dawn', dawn), every: pick('every', every),
big: c.big ?? 9000, half: c.half ?? 0.5, lose: c.lose ?? true,

darkEvery: c.darkEvery ?? 0, spicaEvery: c.spicaEvery ?? 3, two: pick('two', c.two ?? 0.5), breath: c.breath || [300, 330],

bwait: pick('bwait', c.bwait ?? 0),
};
}
export const mechaOf = (b) => (b.c9trio ? b.get(b.c9trio.mecha) : null);
export const nozzleOf = (b) => (b.c9trio ? b.get(b.c9trio.nozzle) : null);
export const hoshimoriOf = (b) => (b.c9trial ? b.get(b.c9trial.hm) : null);
export const spicaOf = (b) => b.c9sp || null;

export const litAllies = (b, but = null) => b.aliveAllies().filter((x) => x !== but && x.c9torch);
export const unlitAllies = (b) => b.aliveAllies().filter((x) => !x.c9torch);


export function setupC9a(b) {
const lines = [];
let on = false;
b.c9people = peopleOf(b);
try {
on = !!b.hooks?.leaderFlag?.(C9A.child);
} catch { /* */ }
for (const e of b.enemies) {
const conf = confOf(e);
if (!conf) continue;
if (conf.kind === 'trio') {
setupTrio(b, e, lines);
on = true;
} else if (conf.kind === 'trial') {
setupTrial(b, e, lines);
on = true;
}
}

if (setupC9b(b, lines)) {
addSpica(b);
addTeru(b);
}
if (on) addSpica(b);



if (b.c9trio || b.c9trial || b.c9king || b.c9nazo || b.c9sand || b.c9mu) {
b.c9wait = true;
b.tellAll = true;
b.tell = c9Tell(b);
}

if (b.c9sp && c10GlowStart(b)) glowNow(b, lines);
if (lines.length) b.emit({ t: 'msg', lines, dur: 1500, c9Spica: spicaPub(b) });
}


export function addSpica(b, light = null) {
if (b.c9sp) return b.c9sp;
const max = light ?? (mechaOf(b) ? trioConf(mechaOf(b)).light : SPICA_LIGHT);
b.c9sp = { light: max, max, acted: [], glows: 0, heals: 0, relit: 0 };
return b.c9sp;
}
export function spicaPub(b) {
const s = b.c9sp;
return s ? { light: s.light, max: s.max, glows: s.glows, ...(s.teru ? { teru: teruPub(b) } : {}) } : null;
}

function setupTrio(b, m, lines) {
const tc = trioConf(m, b);
scale9(b, m, confOf(m));
const nz = b.enemies.find((e) => e.species === C9A_NOZZLE);

if (nz && tc.nozzle !== 1) nz.maxHp = nz.hp = Math.max(1, Math.round(nz.maxHp * tc.nozzle));
m.c9t = { acts: 0, aimLeft: tc.aim, aim: false, wait: 0, broken: !nz, rest: 0, fix: 0, power: 1, atk0: m.atk, sucks: 0, guards: 0, lost: 0, breaks: 0, fixes: 0 };
b.c9trio = { mecha: m.id, nozzle: nz?.id || null };
lines.push(
'キラジョ「オーッホッホ！その子の光は、わたしたちホシドロ一味がいただくわ！」',
'ボヤッチ「吸い込みメカ、スイトール1号でございマス！」',
'ズラッカ「ぜーんぶ、すいこむだっぺ！」',
tc.aim > 0 ? '（吸い込み口が星の子をむいたら「防御」で前に立とう！吸い込み口をこわすと、止まるかも…！）' : '（吸い込み口をこわすと、メカが止まるかも…！）',
);
}

function setupTrial(b, h, lines) {
const hc = trialConf(h, b);
scale9(b, h, confOf(h));
h.c9h = { acts: 0, dawn: 0, max: hc.dawn, every: hc.every, left: hc.every, aim: [], dmg: 0, bigs: 0, breaths: 0, shares: 0, kept: 0, outs: 0, relit: 0, won: false, dark: false };
b.c9trial = { hm: h.id };
for (const a of b.allies) {
a.c9torch = true;
if (!a.abilities.includes(SHARE)) a.abilities = [SHARE, ...a.abilities];
}
lines.push(
'ホシモリ「…千年、待っていた。星の子をつれた者たちよ。」',
'ホシモリ「その明かり、夜明けまで、消さずにいられるか。」',
hc.lose ? '（みんなの「ともしび」を、夜明けまで守ろう！火が消えた仲間には「明かりを分ける」！）' : '（夜明けまで、たえよう！ともしびが消えた仲間には「明かりを分ける」と、力がもどる！）',
);
}




export function c9Life(b) {
const L = (b.c9life ??= { down: new Set(), died: new Set(), revives: 0 });
for (const a of b.allies) {
if (a.kind === 'guest' || a.fled) continue;
if (!a.alive) {
L.down.add(a.id);
L.died.add(a.id);
} else if (L.down.has(a.id)) {
L.down.delete(a.id);
L.revives++;
}
}
return L;
}
export function c9aAfter(b, c, ev) {
if (b.c9trio || b.c9trial || b.c9king || b.c9nazo || b.c9sand || b.c9mu || b.c10 || b.c10b || b.c10c || b.c10d || b.c11a || b.c11b || b.c11c || b.c11d || b.c12a || b.c12b || b.c12c || b.c12d || b.c13a || b.c13b || b.c13c || b.c13d) c9Life(b);


if (b.c10) c10aAfter(b, c, ev);
if (b.c10b) c10bAfter(b, c, ev);
if (b.c10c) c10cAfter(b, c, ev);
if (b.c10d) c10dAfter(b, c, ev);
if (b.c11a) c11aAfter(b, c, ev);
if (b.c11b) c11bAfter(b, c, ev);
if (b.c11c) c11cAfter(b, c, ev);
if (b.c11d) c11dAfter(b, c, ev);

if (b.c12a) c12aAfter(b, c, ev);

if (b.c12b) c12bAfter(b, c, ev);

if (b.c12c) c12cAfter(b, c, ev);

if (b.c12d) c12dAfter(b, c, ev);

if (b.c13a) c13aAfter(b, c, ev);

if (b.c13b) c13bAfter(b, c, ev);

if (b.c13c) c13cAfter(b, c, ev);

if (b.c13d) c13dAfter(b, c, ev);
if (b.c9trio || b.c9trial || b.c9king || b.c9nazo || b.c9sand || b.c9mu || b.c10 || b.c10b || b.c10c || b.c10d || b.c11a || b.c11b || b.c11c || b.c11d || b.c12a || b.c12b || b.c12c || b.c12d || b.c13a || b.c13b || b.c13c || b.c13d) b.tell = c9Tell(b);
const s = b.c9sp;
if (!s || b.pendingEnd || b.over || c?.side !== 'ally') return;
for (const id of [c.id, ...(ev?.dual?.m || [])]) if (!s.acted.includes(id)) s.acted.push(id);
const alive = b.aliveAllies();
if (!alive.length || alive.some((x) => !s.acted.includes(x.id))) return;
s.acted = [];
glow(b, ev);
}


export function c9Tell(b) {
if (b.over || b.pendingEnd) return null;
const m = mechaOf(b);
if (m?.alive && m.c9t?.aim) return 'suck';
const h = hoshimoriOf(b);
if (h?.alive && h.c9h && !h.c9h.won && h.c9h.aim.length) return 'breath';

return c9bTell(b) || (b.c9wait && !h?.c9h?.won && !b.c9mu?.won && b.enemies.some((e) => e.boss && e.alive) ? 'wait' : null);
}

export function glowNow(b, lines = []) {
const ev = { lines: [], upd: [], results: [] };
glow(b, ev);
lines.push(...(ev.postLines || []));
b.c10dGlow0 = ev.c9Spica || true;
return ev;
}
function glow(b, ev) {
const s = b.c9sp;
s.glows++;
const alive = b.aliveAllies();
const t = alive.slice().sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
const lines = post(ev);
const out = { glow: true, light: s.light, max: s.max, glows: s.glows };
if (t) {

const real = Math.min(t.maxHp - t.hp, Math.max(1, Math.round(t.maxHp * c10GlowHeal(b, SPICA_HEAL))));
if (real > 0) {
t.hp += real;
s.heals += real;
ev.results = ev.results || [];
ev.results.push({ id: t.id, heal: real });
lines.push(`${SPICA_SAY}のほのかな光！${t.name}のHPが${real}回復した！`);
out.to = t.id;
out.heal = real;
} else lines.push(`${SPICA_SAY}のほのかな光が、みんなを照らした。`);
ev.upd.push(t);
}

const h = hoshimoriOf(b);
if (h?.c9h && s.glows % trialConf(h).spicaEvery === 0) {
const u = unlitAllies(b)[0];
if (u) {
u.c9torch = true;
s.relit++;
h.c9h.relit++;
lines.push(`${SPICA_SAY}の光で、${u.name}のともしびが、ふたたびともった！`);
out.relit = u.id;
ev.upd.push(u);
}
}

c9bGlow(b, out, lines);

const star = c11GlowStar(b, ev);
if (star) out.star = star;

const named = c11bGlowCall(b, ev);
if (named) out.named = named;

const twin = c11cGlowTwin(b, ev);
if (twin) out.twin = twin;

const ring = c11dGlowRing(b, ev);
if (ring) out.ring = ring;
const song8 = c11dGlowEight(b, ev);
if (song8) out.song8 = song8;
ev.c9Spica = out;
}


export function c9aTurnStart(b, c, ev, stuck) {
if (c.side === 'ally') return;
if (c.c9t) trioTurn(b, c, ev, stuck);
else if (c.c9h) trialTurn(b, c, ev, stuck);

else c9bTurnStart(b, c, ev, stuck);
}

function trioTurn(b, c, ev, stuck) {
const t = c.c9t;
const tc = trioConf(c, b);
if (c.telegraph) return;
t.acts++;

if (t.broken) {
t.fix++;
if (t.rest > 0) {
t.rest--;
if (!stuck) c.telegraph = REST;
}
if (t.fix >= tc.fix && fixNozzle(b, c, ev)) {
t.broken = false;
t.aimLeft = tc.aim;
} else ev.c9tFixLeft = { id: c.id, left: Math.max(0, tc.fix - t.fix) };
ev.upd.push(c);
return;
}

if (t.aim) {
if (t.wait > 0) {
t.wait--;
ev.c9tWait = { id: c.id, left: t.wait };
ev.upd.push(c);
return;
}
if (!stuck) c.telegraph = SUCK;
ev.upd.push(c);
return;
}

if (!(tc.aim > 0)) {
ev.upd.push(c);
return;
}
t.aimLeft--;
if (t.aimLeft <= 0 && !stuck) c.telegraph = AIM;
ev.c9tAimLeft = { id: c.id, left: Math.max(0, t.aimLeft), every: tc.aim };
ev.upd.push(c);
}

function fixNozzle(b, c, ev) {
const n = nozzleOf(b);
if (!n) return false;
if (!n.alive) {
Object.assign(n, { alive: true, hp: n.maxHp, status: {}, buffs: {}, debuffs: {}, atb: 0, ready: false, queued: false });
ev.upd.push(n);
}
c.c9t.fixes++;
ev.lines.push('ボヤッチ「吸い込み口、なおったでございマス！」', 'キラジョ「さあ、もう一度、ねらうのよ！」');
ev.c9tFix = { id: c.id, nozzle: n.id };
return true;
}

function trialTurn(b, c, ev, stuck) {
const h = c.c9h;
const hc = trialConf(c, b);
if (c.telegraph || h.won) return;

if ((c.turns || 1) > 1 && !c.queued) return;
h.acts++;

let lit = litAllies(b).length ? 1 : 0;
if (!lit && hc.darkEvery > 0) {
h.darkN = (h.darkN || 0) + 1;
if (h.darkN % hc.darkEvery === 0) lit = 1;
}
const gain = lit + (h.dmg >= hc.big ? 1 : 0);
if (h.dmg >= hc.big) {
h.bigs++;
ev.lines.push('（大きな一撃で、夜明けが、ぐっと近づいた！）');
}
h.dmg = 0;
h.dawn = Math.min(h.max, h.dawn + gain);
ev.c9hDawn = { id: c.id, dawn: h.dawn, max: h.max, gain };
if (h.dawn >= h.max) {
c.telegraph = DAWN;
ev.upd.push(c);
return;
}
if (h.aim.length) {
if (h.wait > 0) {
h.wait--;
ev.c9hWait = { id: c.id, left: h.wait };
ev.upd.push(c);
return;
}
if (!stuck) c.telegraph = BREATH;
ev.upd.push(c);
return;
}
h.left--;
if (h.left <= 0) {
const n = h.dawn > h.max * hc.two ? 2 : 1;
const pool = litAllies(b);
const aim = [];
while (aim.length < n && pool.length) aim.push(pool.splice(b.rng.int(0, pool.length - 1), 1)[0]);
if (aim.length) {
h.aim = aim.map((x) => x.id);
h.wait = hc.bwait;
ev.lines.push(`${c.name}が、大きく息を吸い込んだ…！`, `（ねらいは${aim.map((x) => x.name).join('と')}のともしび…！身を守るか、消えたら「明かりを分ける」！）`);
ev.c9hWarn = { id: c.id, ids: h.aim.slice() };
ev.warn = true;
} else h.left = hc.every;
}
ev.c9hBreathLeft = { id: c.id, left: Math.max(0, h.left), every: hc.every };
ev.upd.push(c);
}


export function c9aEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c9tAim': aim(b, c, ev); return true;
case 'c9tSuck': suck(b, c, ev); return true;
case 'c9tRest': {
ev.lines.push('ボヤッチ「直しているあいだは、動けないでございマス〜！」');
ev.c9tRest = { id: c.id };
return true;
}
case 'c9hBreath': breath(b, c, ev); return true;
case 'c9hDawn': dawn(b, c, ev); return true;
case 'c9aShare': share(b, c, ev); return true;

default: return c9bEffect(b, c, a, eff, ev);
}
}

function aim(b, c, ev) {
const t = c.c9t;
if (!t) return;
t.aim = true;
t.wait = trioConf(c, b).wait;
ev.lines.push('吸い込み口が、星の子の方を向いた！', t.wait > 0
? '（もうすこしで、吸い込まれる…！だれかが「防御」で、星の子の前に立とう！）'
: '（次にメカが動くと、吸い込まれる…！だれかが「防御」で、星の子の前に立とう！）');
ev.c9tAim = { id: c.id };
ev.warn = true;
ev.upd.push(c);
}

export function guardOf(b) {
const g = b.aliveAllies().filter((x) => x.defending || (x.cover && (x.cover.target === 'all' || x.cover.left > 0)));
return g.sort((x, y) => (y.defending ? 1 : 0) - (x.defending ? 1 : 0) || y.hp - x.hp)[0] || null;
}
function suck(b, c, ev) {
const t = c.c9t;
const tc = trioConf(c, b);
const s = b.c9sp || addSpica(b);
t.aim = false;
t.aimLeft = tc.aim;
t.sucks++;
const g = guardOf(b);
if (g) {
t.guards++;
ev.lines.push(`${g.name}が、星の子の前に立って、吸い込みを受け止めた！`);
ev.fx = { type: 'ability', anim: 'c9t_suck', actor: c.id, targets: [g.id], side: 'enemy' };

b.physHit(c, g, { mult: tc.suck.mult * (g.kind === 'player' ? tc.guard : 1), acc: 9 }, ev, 'phys');
ev.c9tSuck = { id: c.id, guard: g.id, light: s.light };
ev.upd.push(c);
return;
}

s.light = Math.max(0, s.light - 1);
t.lost++;
const heal = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * tc.lost.heal));
c.hp += heal;
t.power *= tc.lost.up;
c.atk = Math.round(t.atk0 * t.power);
ev.fx = { type: 'ability', anim: 'c9t_suck', actor: c.id, targets: [c.id], side: 'enemy' };
ev.results = ev.results || [];
if (heal > 0) ev.results.push({ id: c.id, heal });
ev.lines.push('スピカ「きゃっ…！」', `星の子の光が、1つすいこまれてしまった…！（${stars(s.light, s.max)}）`);
if (heal > 0) ev.lines.push(`${c.name}のHPが${heal}回復した！`);
ev.lines.push('ズラッカ「光をすったら、力がわいてきたっぺ！」（メカの攻撃力が上がった）');
ev.c9tSuck = { id: c.id, guard: null, light: s.light };
ev.c9Spica = { light: s.light, max: s.max, lost: true };
ev.warn = true;
ev.upd.push(c);
if (s.light <= 0) {
post(ev).push('星の子の光が、全部吸い込まれてしまった…。');
b.pendingEnd = { outcome: 'lose' };
b.queue = [];
}
}

function breath(b, c, ev) {
const h = c.c9h;
const hc = trialConf(c, b);
const ids = h.aim.slice();
h.aim = [];
h.left = hc.every;
h.breaths++;
const targets = ids.map((id) => b.get(id)).filter((x) => x?.alive);
ev.fx = { type: 'ability', anim: 'c9h_breath', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy', element: 'dark' };
const out = [];
const kept = [];
for (const t of targets) {
const r = b.calcMagic(c, t, { base: hc.breath, thr: 99, element: 'dark' }, 1);
if (r.dmg > 0 && !r.resisted) b.damage(c, t, Math.round(r.dmg), ev, { element: 'dark' });
if (!t.alive || !t.c9torch) continue;
if (t.defending) {
kept.push(t.id);
h.kept++;
ev.lines.push(`${t.name}は、ともしびを手でかこって守った！`);
} else {
t.c9torch = false;
out.push(t.id);
h.outs++;
ev.lines.push(`${t.name}のともしびが、ふっと消えた…！`);
}
ev.upd.push(t);
}
ev.c9hBreath = { id: c.id, out, kept };
ev.warn = true;
darkCheck(b, ev);
}

function darkCheck(b, ev, but = null) {
const h = hoshimoriOf(b);
if (!h?.c9h || h.c9h.won || b.pendingEnd || b.over) return;
const alive = b.aliveAllies().filter((x) => x !== but);
if (!alive.length || litAllies(b, but).length) {
h.c9h.darkSaid = false;
return;
}

if (!trialConf(h, b).lose) {
if (ev && !h.c9h.darkSaid) {
h.c9h.darkSaid = true;
post(ev).push('辺りが、真っ暗になってしまった…。（ともしびがつくまで、夜明けは近づかない。スピカの光を待とう）');
}
return;
}
h.c9h.dark = true;
if (ev) {
post(ev).push('あたりが、まっくらになってしまった…。', 'ホシモリ「…明かりは、つながらなかったか。」');
ev.c9hDark = { id: h.id };
}
b.pendingEnd = { outcome: 'lose' };
b.queue = [];
}

function dawn(b, c, ev) {
const h = c.c9h;
h.won = true;
ev.lines.push('星の石の根に、夜明けの光が、届いた…！', `${c.name}は、静かに、うなずいた。`, `${c.name}「…よくぞ、明かりをつないだ。」`);
ev.fx = { type: 'ability', anim: 'c9h_dawn', actor: c.id, targets: [c.id], side: 'enemy' };
ev.c9hWin = { id: c.id };
b.killed.push(c.species);
c.telegraph = null;
b.pendingEnd = { outcome: 'win' };
b.queue = [];
ev.upd.push(c);
}

function share(b, c, ev) {
const h = hoshimoriOf(b);
const t = (ev.fx?.targets || []).map((id) => b.get(id))[0] || null;
if (!h?.c9h) {
ev.lines.push('しかし、何も起こらなかった。');
return;
}
if (!c.c9torch) {
ev.lines.push('しかし、自分のともしびが消えている！');
return;
}
if (!t?.alive) {
ev.lines.push('しかし、分ける相手がいない！');
return;
}
if (t.c9torch) {
ev.lines.push(`${t.name}のともしびは、もうついている。`);
return;
}
t.c9torch = true;
h.c9h.shares++;
ev.lines.push(`${t.name}のともしびが、ふたたびともった！`);
ev.c9hShare = { by: c.id, to: t.id };
ev.upd.push(t, c);
}



export function c9aDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || c?.side !== 'ally') return dmg;
if (b.c9trial && !c.c9torch) {
dmg = Math.max(1, Math.round(dmg * trialConf(hoshimoriOf(b)).half));
if (!ev.c9hHalf) {
ev.c9hHalf = true;
post(ev).push(`（${c.name}のともしびが消えているので、力が半分…）`);
}
}
if (t.c9h) {
dmg = Math.max(0, Math.min(dmg, t.hp - 1));
t.c9h.dmg += dmg;
}

return c9bDamage(b, c, t, dmg, info, ev);
}

export function c9aHealMul(b, c) {
if (!b?.c9trial || c?.side !== 'ally' || c.c9torch) return 1;
return trialConf(hoshimoriOf(b)).half;
}


export function c9aKill(b, t, ev) {
if (!t) return;

c9bKill(b, t, ev);

if (t.side === 'ally' && b.c9trial) {
if (t.c9torch && ev) post(ev).push(`${t.name}のともしびも、消えてしまった…。`);
t.c9torch = false;
darkCheck(b, ev, t);
return;
}
if (t.side !== 'enemy' || !b.c9trio) return;
const m = mechaOf(b);

if (t.species === C9A_NOZZLE && m?.alive && m.c9t) {
const k = m.c9t;
const wasAim = k.aim;
Object.assign(k, { broken: true, rest: 1, fix: 0, aim: false, aimLeft: trioConf(m).aim });
k.breaks++;
if (m.telegraph === SUCK || m.telegraph === AIM) m.telegraph = null;
if (ev) {
post(ev).push('吸い込み口が、ボカーンとこわれた！', 'ボヤッチ「あわわ、吸い込み口がーっ！」', wasAim ? '（吸い込みが止まった！メカは、しばらく動けない…！）' : '（メカは、しばらく動けない…！）');
ev.c9tBreak = { id: m.id, nozzle: t.id, stop: wasAim };
ev.upd.push(m);
}
return;
}

if (t === m) {
const n = nozzleOf(b);
if (n?.alive) {
b.kill(n, null, ev);
if (ev) ev.upd.push(n);
}
if (ev) {
post(ev).push(
'スイトール1号が、プスプスとけむりを上げ始めた…！',
'キラジョ「ちょっとボヤッチ！なんとかしなさいよ！」',
'ボヤッチ「もう、むりでございマ〜ス！」',
'ドッカーン！！',
'ホシドロ一味は、空のかなたへ、ふっとんでいった…',
'ズラッカ「おぼえてろだっぺ〜！」',
);
ev.c9tDown = { id: m.id };
}
}
}



const hurtCmd = (a) => a && ['enemy', 'group', 'enemies'].includes(a.target) && ['phys', 'magic'].includes(prim(a).type);

export const AUTO_SHARE_EVERY = 3;
export function c9aPlan(b, c, decide) {
if (c.side !== 'ally' || b.c9Inner || c.status?.rift) return null;

const p9b = c9bPlan(b, c, decide, bestHit);
if (p9b !== undefined) return p9b;
const mode = c.knows9 ?? b.knowsCh9;
const m = mechaOf(b);
const h = hoshimoriOf(b);
if (!(m?.alive && m.c9t) && !(h?.alive && h.c9h)) return null;
if (mode !== 'know' && mode !== 'blind') return h?.c9h ? autoShare(b, c) : null;
if (m?.c9t) return trioPlan(b, c, m, mode, decide);
return trialPlan(b, c, h, mode, decide);
}
function base(b, c, decide) {
b.c9Inner = true;
try {
return decide(b, c);
} finally {
b.c9Inner = false;
}
}
function trioPlan(b, c, m, mode, decide) {
const t = m.c9t;
const n = nozzleOf(b);
const guarded = guardOf(b) || b.queue.some((q) => q.cmd?.type === 'defend');

if (t.aim && !guarded && (mode === 'know' || b.rng.chance(0.12))) return { type: 'defend' };
if (mode !== 'know') return null;
const cmd = base(b, c, decide);
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;

if (a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type) && b.allies.some((x) => !x.fled && (!x.alive || x.hp / x.maxHp < 0.4))) return cmd;

if (n?.alive && trioConf(m, b).aim > 0 && (t.aim || t.aimLeft <= 1)) {
if (hurtCmd(a) && a.target !== 'enemy') return cmd;
const hit = bestHit(b, c, n);
if (hit) return hit;
}

if (cmd?.type === 'attack' && cmd.target === n?.id) return { type: 'attack', target: m.id };
if (a?.target === 'enemy' && cmd.target === n?.id) return { ...cmd, target: m.id };
return cmd;
}
function trialPlan(b, c, h, mode, decide) {
const hh = h.c9h;

if (mode === 'know' && peopleOf(b) <= 2 && hh.aim.includes(c.id) && !c.defending) return { type: 'defend' };

if (c.c9torch && canUse(b, c, SHARE) && (mode === 'know' || b.rng.chance(0.18))) {
const t = unlitAllies(b).find((x) => !b.queue.some((q) => q.cmd?.id === SHARE && q.cmd.target === x.id));
if (t) return { type: 'ability', id: SHARE, target: t.id };
}
if (mode !== 'know') return null;

if (hh.aim.includes(c.id) && !c.defending) return { type: 'defend' };
return base(b, c, decide);
}




function autoShare(b, c) {


if (c.kind === 'player' || c.kind === 'monster' || !c.c9torch || !canUse(b, c, SHARE) || !someoneChooses(b)) return null;
const t = unlitAllies(b).find((x) => !b.queue.some((q) => q.cmd?.id === SHARE && q.cmd.target === x.id));
if (!t) return null;
b.c9autoShare = (b.c9autoShare || 0) + 1;
if (b.c9autoShare % AUTO_SHARE_EVERY) return null;
return { type: 'ability', id: SHARE, target: t.id };
}

export function bestHit(b, c, t) {
const r0 = b.calcPhys(c, t, { mult: 1 }, 1, 'phys', true);
let best = { cmd: { type: 'attack', target: t.id }, dmg: r0.dmg * r0.hit };
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || a.target !== 'enemy' || c.autoOff?.includes(id) || a.noAuto || !canUse(b, c, id)) continue;
const e = prim(a);
let dmg = 0;
if (e.type === 'phys') {
const r = b.calcPhys(c, t, e, 1, e.element || 'phys', true);
dmg = r.dmg * r.hit * (e.random ? 1 : e.hits || 1);
} else if (e.type === 'magic') dmg = b.calcMagic(c, t, e, 1, true).dmg;
else continue;
if (dmg > best.dmg) best = { cmd: { type: 'ability', id, target: t.id }, dmg };
}
return best.dmg > 0 ? best.cmd : null;
}


export function c9aSoon(b, c, e) {
if (!e?.alive) return false;
const re = atbRate(e);
if (!(re > 0)) return false;
const t0 = e.ready || e.queued ? 0 : (100 - e.atb) / re;
return t0 <= 100 / atbRate(c);
}





export function c9aPub(c) {
const o = {};
if (c.side === 'ally') {
if (c.c9torch !== undefined) o.torch9 = c.c9torch ? 1 : 0;



return Object.assign(o, c10aAllyPub(c), c10cAllyPub(c), c10dAllyPub(c), c11aAllyPub(c), c11bAllyPub(c), c11cAllyPub(c), c11dAllyPub(c));
}
if (c.c9t) {
const t = c.c9t;
const tc = trioConf(c);
o.c9Aim = t.aim ? 1 : 0;
o.c9AimLeft = t.broken ? 0 : t.aimLeft;
o.c9AimEvery = tc.aim;
o.c9Broken = t.broken ? 1 : 0;
o.c9FixLeft = t.broken ? Math.max(0, tc.fix - t.fix) : 0;
}
if (c.species === C9A_NOZZLE) o.c9Nozzle = 1;
if (c.c9h) {
const h = c.c9h;
o.hmDawn = h.dawn;
o.hmDawnMax = h.max;
o.hmBreathLeft = h.aim.length ? 0 : h.left;
o.hmBreathEvery = h.every ?? trialConf(c).every;
o.hmBreathAim = h.aim.slice();
o.hmWin = h.won ? 1 : 0;

o.dawnStage = dawnStage(h.dawn, h.max, h.won);
}

return Object.assign(o, c9bPub(c));
}


export function dawnStage(dawn, max, won = false) {
if (won || !(max > 0)) return 4;
const r = dawn / max;
return r >= 14 / 16 ? 4 : r >= 10 / 16 ? 3 : r >= 5 / 16 ? 2 : 1;
}

export function c9aSnap(b) {
return spicaPub(b);
}

export const c9aPubOf = (c) => ({ ...pub(c) });
