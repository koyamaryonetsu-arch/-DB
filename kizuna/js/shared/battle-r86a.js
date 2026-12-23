





























import { JOBS } from './data/jobs.js?v=9cac4326539a';
import { ABILITIES, ELEMENT_NAMES } from './data/abilities.js?v=9cac4326539a';
import { TAMA_BY_JOB, tamaOf, tamaScore } from './battle-r82b.js?v=9cac4326539a';
import { oniPct, protectRate, SELF_SAFE, WEAK_AT } from './battle-r83b.js?v=9cac4326539a';
import { CUT_FLOOR } from './battle-r83a.js?v=9cac4326539a';
import { weatherMult } from './battle-weather.js?v=9cac4326539a';
import { BUFF_ACTS } from './buff-acts.js?v=9cac4326539a';
import { mpCost } from './stats.js?v=9cac4326539a';
import { ryuSetOf, ryuMp } from './battle-r85b.js?v=9cac4326539a';
import { calcPhysCharge } from './battle-state-r134.js?v=9cac4326539a'; // 第135回 F2: 反撃などで ためた 力を 使った 文と 知らせ

export const R86A_JOBS = ['yokai_bridge', 'ryujin_kenshi'];

export const TAME_RATE = 0.5;
export const TAME_CAP = 0.6;
export const HIT_CAP = 2.5;

export const KENSHI_TAMA = ['bolt', 'water', 'ice', 'wind', 'light'];
TAMA_BY_JOB.ryujin_kenshi = KENSHI_TAMA;

const guardRate = (c) => (c?.side === 'ally' ? JOBS[c.job]?.passive?.r86aGuard || 0 : 0);
const canTame = (c) => guardRate(c) > 0;
const weak = (t) => t?.side === 'ally' && t.alive && t.maxHp > 0 && t.hp <= t.maxHp * WEAK_AT;
const busy = (x) => x.status?.sleep || x.status?.paralyze || x.status?.confuse || x.status?.rift;
const lineOnce = (ev, key, line) => {
if (ev[key]) return;
ev[key] = true;
ev.lines.push(line);
};



function bridgeFor(b, t, dmg, needRate = true) {
return b.allies.find((x) => x !== t && x.alive && !x.fled && (!needRate || guardRate(x) > 0) && !busy(x)
&& x.hp > x.maxHp * SELF_SAFE && !(dmg >= x.hp)) || null;
}

function teacherReady(b, t, dmg) {
return b.allies.some((x) => x !== t && x.alive && !x.fled && protectRate(x) > 0 && !busy(x) && x.hp > x.maxHp * SELF_SAFE && !(dmg >= x.hp));
}
function noteCover(b, x) {
const ev = b.cur;
if (!ev || !canTame(x)) return;
ev.r86aCov = ev.r86aCov || [];
if (!ev.r86aCov.includes(x.id)) ev.r86aCov.push(x.id);
}

export function r86aCover(b, c, t0, t) {
if (c?.side !== 'enemy' || !t || t.side !== 'ally') return t;

if (t !== t0) {
noteCover(b, t);
return t;
}
if (!weak(t)) return t;
if (teacherReady(b, t)) return t;
const x = b.allies.find((y) => y !== t && y.alive && !y.fled && guardRate(y) > 0 && !busy(y) && y.hp > y.maxHp * SELF_SAFE);
if (!x || !b.rng.chance(guardRate(x))) return t;
if (b.cur) {
b.cur.coverMsg = `${x.name}が、${t.name}をかばった！`;
b.cur.r86aCover = { by: x.id, to: t.id };
}
noteCover(b, x);
return x;
}


export const R86A_TYPES = ['r86aKabau', 'r86aKizuna', 'r86aSig'];
export function r86aEffect(b, c, a, eff, ev, targets, powMult = 1) {
switch (eff.type) {
case 'r86aKabau': {
const t = targets[0];
if (t && t !== c && t.alive) {
c.cover = { target: t.id, left: BUFF_ACTS };
ev.lines.push(`${c.name}は、${t.name}をかばっている！`);
}
b.applyBuff(c, c, { stat: 'def', mult: eff.def ?? 1.4 }, ev, powMult);
ev.r86aKabau = { by: c.id, to: t?.id };
ev.upd.push(c);
return true;
}
case 'r86aKizuna': {
if (c.side !== 'ally') return true;
c.r86aKizuna = { mult: eff.mult || 1.5, left: eff.acts || 4 };
const over = r86aOther(c) >= c.r86aKizuna.mult;
ev.lines.push(`妖怪の力と、鬼の手の力が、きずなで一つになった！（${c.r86aKizuna.left}回の行動の間、物理の攻撃がとても強くなる）`);
if (over) ev.lines.push('（今の力の方が強いので、強い方がそのまま出る）');
ev.r86aKizuna = c.id;
ev.upd.push(c);
return true;
}
case 'r86aSig': {
if (c.side !== 'ally') return true;

c.cover = { target: 'all', left: BUFF_ACTS };
c.r86aGuard = { take: eff.take ?? 0.55, swing: eff.swing ?? 1.7, spread: eff.spread ?? 0.75, cap: eff.cap ?? 4, cover: c.cover, pow: Math.min(1, powMult || 1), name: a.name };
ev.fx = { type: 'ability', anim: a.anim, actor: c.id, targets: [c.id], side: c.side };
ev.lines.push(`${c.name}は、仲間全員のまえに立ちはだかった！（次の番まで、みんなへの攻撃を代わりに受ける）`);
ev.r86aSigSet = c.id;
ev.upd.push(c);
return true;
}
default: return false;
}
}


export function r86aTurnStart(b, c, ev) {
if (c?.side !== 'ally') return;

if (c.r86aGuard) {
const g = c.r86aGuard;
if (c.cover === g.cover) c.cover = null;
delete c.r86aGuard;
ev.upd.push(c);
if (c.alive && !busy(c)) burst(b, c, g, ev);
}
if (c.r86aKizuna) {
c.r86aKizuna.left--;
if (c.r86aKizuna.left <= 0) {
delete c.r86aKizuna;
if (c.alive) ev.lines.push(`${c.name}のきずなの力が、静かにおさまった。`);
}
ev.upd.push(c);
}
}


function burst(b, c, g, ev) {
const foes = b.sideOf(c, false).filter((x) => x.alive);
if (!foes.length) return;
const tame = c.r86aTame || 0;
ev.lines.push(tame > 0 ? `${c.name}の${g.name}！受け止めた力を、大きな風にして返した！` : `${c.name}の${g.name}！きずなの風が、敵を包み込む！`);
ev.r86aBurst = { by: c.id, targets: foes.map((f) => f.id), tame };
for (const f of foes) {
const res = calcPhysCharge(b, c, f, { mult: g.swing }, ev, g.pow, 'wind');
if (res.miss) {
ev.results = ev.results || [];
ev.results.push({ id: f.id, miss: true });
continue;
}
const cap = b.calcPhys(c, f, { mult: g.cap }, 1, 'wind', true).dmg;
const d = Math.max(1, Math.round(Math.min(res.dmg + tame * g.spread * (f.resist?.wind ?? 1), Math.max(res.dmg, cap))));
b.damage(c, f, d, ev, { element: 'wind', crit: res.crit, r86aNoTame: true });
}
if (tame > 0) {
c.r86aTame = 0;
ev.upd.push(c);
}
}



function score(b, c, t, el) {
if (t.arArmor === el) return -1;
return (t.resist?.[el] ?? 1) * weatherMult(b, c.side, el);
}
export function bestEl(b, c, t, list) {
let best = list[0], top = score(b, c, t, best);
for (const el of list.slice(1)) {
const s = score(b, c, t, el);
if (s > top + 1e-9) {
top = s;
best = el;
}
}
return best;
}
const tamaEl = (c) => tamaOf(c) || 'bolt';

export function r86aElement(b, c, t, eff, element) {
if (!eff?.r86a || (element && element !== 'phys') || !t) return element;
return bestEl(b, c, t, [tamaEl(c), 'fire']);
}

export function r86aPhys(b, c, a, cmd, ev, powMult, targets) {
const { r86a, hits = 1, ...one } = a.effect;
const els = [];
for (const t of targets) {
for (let i = 0; i < hits; i++) {
if (!t.alive) break;
let el;
if (r86a === 'sig') el = i % 2 === 0 ? bestEl(b, c, t, [tamaEl(c), 'fire']) : bestEl(b, c, t, ['fire', tamaEl(c)]);
else el = bestEl(b, c, t, [tamaEl(c), 'fire']);
if (!els.length && ev.fx) ev.fx.element = el;
els.push(el);
b.physHit(c, t, one, ev, el, powMult);
}
}
if (ev.fx) ev.fx.r86aEls = els;
const uniq = [...new Set(els)];
if (uniq.length) ev.lines.push(uniq.length > 1 ? `刀が、${uniq.map((el) => ELEMENT_NAMES[el]).join('と')}の力で切りつけた！` : `刀の${ELEMENT_NAMES[uniq[0]]}の力が、敵をとらえた！`);
ev.r86aDual = { by: c.id, els };
b.afterDamage(c, ev, els[0] || 'phys');
}



export function r86aOther(c) {
const yk = c?.yk0?.atk > 0 ? c.atk / c.yk0.atk : 1;
return yk * (1 + oniPct(c));
}

export function r86aPhysMult(c) {
const k = c?.r86aKizuna;
if (!k || c.side !== 'ally') return 1;
return Math.max(1, k.mult / r86aOther(c));
}


export function r86aDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || !c || !t) return dmg;

if (c.side === 'ally' && t.side === 'enemy' && c.r86aTame > 0 && ev?.id === c.id && !info.r86aNoTame) {
const spread = ABILITIES[ev.ability]?.effect?.tameAll || 0;
ev.r86aTameHit = ev.r86aTameHit || [];
if (spread ? !ev.r86aTameHit.includes(t.id) : !ev.r86aTameHit.length) {
const cap = b.calcPhys(c, t, { mult: HIT_CAP }, 1, 'phys', true).dmg;
const add = Math.max(0, Math.round(Math.min(c.r86aTame * (spread || 1), Math.max(cap, 1))));
ev.r86aTameHit.push(t.id);
if (add > 0) {
ev.r86aTameUsed = c.id;
lineOnce(ev, 'r86aTameMsg', `${c.name}は、ためた力を乗せた！`);
return dmg + add;
}
}
return dmg;
}

if (c.side !== 'enemy' || t.side !== 'ally' || info.r86aCovered || info.r83bCovered || (ev?.fx?.targets?.length || 0) < 2) return dmg;

const g = b.allies.find((x) => x !== t && x.alive && !x.fled && x.r86aGuard && !busy(x));
if (g && Math.round(dmg * g.r86aGuard.take) < g.hp) {
lineOnce(ev, 'r86aAllMsg', `${g.name}が、仲間のぶんの攻撃も受け止めた！`);
(ev.r86aCovers = ev.r86aCovers || []).push({ by: g.id, to: t.id });
b.damage(c, g, dmg, ev, { ...info, r86aCovered: true });
return null;
}

if (!ev.r83bAll && weak(t) && !teacherReady(b, t, dmg)) {
const x = bridgeFor(b, t, dmg);
if (x && b.rng.chance(guardRate(x))) {
ev.r83bAll = true;
ev.lines.push(`${x.name}が、${t.name}をかばった！`);
(ev.r86aCovers = ev.r86aCovers || []).push({ by: x.id, to: t.id });
b.damage(c, x, dmg, ev, { ...info, r86aCovered: true });
return null;
}
}
return dmg;
}

export function r86aMark(t, dmg, info) {
if (t?.r86aGuard && dmg > 0 && !(info.r86aRaw > 0)) info.r86aRaw = dmg;
}

export function r86aCut(t, dmg, info = {}) {
if (!t?.r86aGuard || !(dmg > 0) || !(info.r86aRaw > 0)) return dmg;
const floor = Math.round(info.r86aRaw * (t.defending ? CUT_FLOOR.defending : CUT_FLOOR.normal));
return Math.max(1, Math.min(dmg, Math.max(Math.round(dmg * t.r86aGuard.take), floor)));
}

export function r86aStore(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || c?.side !== 'enemy' || !canTame(t) || !t.alive) return;
const covered = info.r86aCovered || ev?.r86aCov?.includes(t.id);
if (!covered) return;
const cap = Math.round(t.maxHp * TAME_CAP);
const before = t.r86aTame || 0;
t.r86aTame = Math.min(cap, before + Math.round(dmg * TAME_RATE));
if (t.r86aTame > before) {
ev.r86aStored = ev.r86aStored || {};
ev.r86aStored[t.id] = t.r86aTame;
lineOnce(ev, `r86aStoreMsg${t.id}`, `${t.name}は、受け止めた力をためた！（ためた力${t.r86aTame}）`);
ev.upd.push(t);
}
}

export function r86aResolve(b, ev) {
const id = ev.r86aTameUsed;
if (!id) return;
delete ev.r86aTameUsed;
const c = b.get(id);
if (!c) return;
c.r86aTame = 0;
ev.upd.push(c);
}


export function r86aPub(c) {
if (c.side !== 'ally') return {};
const out = {};
if (canTame(c) || c.r86aTame) out.r86aTame = c.r86aTame || 0;
out.r86aKizuna = c.r86aKizuna ? Math.max(0, c.r86aKizuna.left) : 0;
out.r86aGuard = !!c.r86aGuard;
return out;
}



export const R86A_AI = { sig: 0.85, sigHurt: 0.35, sigBoss: 0.1, kabauWeak: 0.6, kabau: 0.25, kizuna: 0.45, tame: 0.9, many: 0.6, boss: 0.9, revive: 0.9, madoka: 0.6, tama: 1, kokoro: 0.5, ksig: 0.55, kboss: 0.9, kmany: 0.65 };
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || a.effect : a?.effect || {});
const OWN = new Set([...R86A_JOBS]);
const own = (a) => OWN.has(a.job);


function est(b, c, a, list) {
let s = 0;
const parts = a.effect?.type === 'multi' ? a.effect.parts : [a.effect];
for (const f of list) {
for (const p of parts) {
if (p.type !== 'phys') continue;
const el = p.element || 'phys';
s += b.calcPhys(c, f, p, 1, el, true).dmg * (p.hits || 1);
}
}
return s;
}

export function r86aPlan(b, c, foes, mine, allies, fw) {
if (!foes.length || c?.side !== 'ally') return null;
const my = mine.filter(({ a }) => own(a));
if (!my.length) return null;
const type = (t) => my.find(({ a }) => a.effect?.type === t);
const boss = foes.find((f) => f.boss);
const tele = foes.some((f) => f.telegraph);
const hp = c.maxHp > 0 ? c.hp / c.maxHp : 1;
const best = (list, targets) => list.map((x) => ({ ...x, d: est(b, c, x.a, x.a.target === 'enemies' ? foes : targets) })).sort((x, y) => y.d - x.d)[0];
if (c.job === 'yokai_bridge' || my.some(({ a }) => a.job === 'yokai_bridge')) {
const sig = type('r86aSig');
const others = allies.filter((x) => x !== c);
const hurt = others.length ? others.reduce((s, x) => s + x.hp / x.maxHp, 0) / others.length : 1;

if (sig && !c.r86aGuard && hp >= 0.5 && (tele || (boss && hurt < 0.6)) && b.rng.chance(tele ? R86A_AI.sig : R86A_AI.sigHurt)) return { type: 'ability', id: sig.id };

if (sig && boss && !c.r86aGuard && hp >= 0.6 && b.rng.chance(R86A_AI.sigBoss)) return { type: 'ability', id: sig.id };

const kabau = type('r86aKabau');
if (kabau && boss && !c.cover && !c.r86aGuard && hp >= 0.6) {
const w = others.slice().sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
if (w && b.rng.chance(w.hp < w.maxHp * 0.45 ? R86A_AI.kabauWeak : R86A_AI.kabau)) return { type: 'ability', id: kabau.id, target: w.id };
}

const kizuna = type('r86aKizuna');
if (kizuna && !c.r86aKizuna && (boss || fw?.hard) && hp >= 0.5 && r86aOther(c) < (kizuna.a.effect.mult || 1.5) && b.rng.chance(R86A_AI.kizuna)) return { type: 'ability', id: kizuna.id };
const atk = my.filter(({ a }) => prim(a).type === 'phys' && ['enemy', 'enemies'].includes(a.target));
if (!atk.length) return null;
const t = boss || foes.slice().sort((x, y) => y.hp - x.hp)[0];

if ((c.r86aTame || 0) >= c.maxHp * 0.15 && b.rng.chance(R86A_AI.tame)) {
const all = atk.find(({ a }) => a.effect?.tameAll);
if (all && foes.length >= 2) return { type: 'ability', id: all.id };
const one = best(atk.filter(({ a }) => a.target === 'enemy'), [t]);
if (one) return { type: 'ability', id: one.id, target: t.id };
}

if (foes.length >= 3 && b.rng.chance(R86A_AI.many)) {
const all = best(atk.filter(({ a }) => a.target === 'enemies'), foes);
if (all) return { type: 'ability', id: all.id };
}

if (boss && hp >= 0.35 && b.rng.chance(R86A_AI.boss)) {
const one = best(atk, [boss]);
if (one) return { type: 'ability', id: one.id, target: boss.id };
}
return null;
}

const pc = c.penChar || c;
const ryu = my.find(({ a }) => a.effect?.type === 'r85bRyu');
const call = (k, opts = {}) => (ryu && ryuSetOf(ryu.id).includes(k) && c.mp >= ryuMp(pc, ryu.id, k) ? { type: 'ability', id: ryu.id, ryu: k, ...opts } : null);
const dead = b.allies.filter((x) => !x.alive && !x.fled);

if (dead.length && b.rng.chance(R86A_AI.revive)) {
const cmd = call('resshin', { target: dead[0].id });
if (cmd) return cmd;
}

if (tele) {
if (allies.filter((x) => !x.r85bMadoka).length >= Math.ceil(allies.length / 2) && b.rng.chance(R86A_AI.madoka)) {
const cmd = call('madoka');
if (cmd) return cmd;
}
return null;
}

const swap = type('tamagae');
if (swap && b.rng.chance(R86A_AI.tama)) {
const both = (el) => Math.max(tamaScore(b, c, el, foes), tamaScore(b, c, 'fire', foes));
const cur = both(tamaEl(c));
let pick = null, top = cur * 1.15 + 0.01;
for (const el of KENSHI_TAMA) {
const s = both(el);
if (el !== tamaEl(c) && s > top) {
top = s;
pick = el;
}
}
if (pick) return { type: 'ability', id: swap.id, tama: pick };
}
const atk = my.filter(({ a }) => prim(a).type === 'phys' && ['enemy', 'enemies'].includes(a.target));

if (boss) {
if (hp < 0.4) return null;
const kokoro = my.find(({ a }) => a.target === 'self' && a.effect?.type === 'multi' && a.effect.parts.some((p) => p.type === 'buff' && p.stats?.includes('atk')));
if (kokoro && !c.buffs?.atk && b.rng.chance(R86A_AI.kokoro)) return { type: 'ability', id: kokoro.id };
const sig = my.find(({ a }) => a.effect?.r86a === 'sig');
if (sig && b.rng.chance(R86A_AI.ksig)) return { type: 'ability', id: sig.id, target: boss.id };
if (b.rng.chance(R86A_AI.kboss)) {
const one = best(atk.filter(({ a }) => a.effect?.r86a !== 'sig'), [boss]);
if (one) return { type: 'ability', id: one.id, target: boss.id };
}
return null;
}

if (foes.length >= 3 && b.rng.chance(R86A_AI.kmany)) {
const all = best(atk.filter(({ a }) => a.target === 'enemies'), foes);
if (all) return { type: 'ability', id: all.id };
const cmd = call('nadare');
if (cmd) return cmd;
}
return null;
}


export const r86aMp = (char, id) => mpCost(char, id);
