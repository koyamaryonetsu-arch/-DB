






















import { MONSTERS } from './data/monsters.js?v=920969a41edb';
import { ABILITIES } from './data/abilities.js?v=920969a41edb';
import { C8_KAMEK, C8_BOWSER, C8_AXE, KAMEK_KIDS, GIGA_ACTIONS, BOWSER_ACTIONS, GIGA_KID_ACTION, GIGA_NAME } from './data/monsters-c8c.js?v=920969a41edb';

import { atbRate, pub } from './battle.js?v=920969a41edb';
import { canUse } from './ai.js?v=920969a41edb';
import { AUTO_GUARD } from './battle-ch6.js?v=920969a41edb';

import { setupC8r, c8rTurnStart, c8rEffect, c8rPlan, c8rPub, c8rDamage, c8rKill } from './battle-c8r.js?v=920969a41edb';

export { C8_KAMEK, C8_BOWSER, C8_AXE };
export const GROW = 'm8k_grow';
export const SUMMON = 'm8k_summon';
export const BROOM = 'm8k_broom';
export const FIZZLE = 'm8k_fizzle';
export const BROOM_HIT = 'm8k_broomhit';
export const POUND = 'm8b_pound';
export const GIGA = 'm8b_giga';
export const GIGAFIRE = 'm8b_gigafire';
export const FALLEN = 'm8b_fallen';
const FOES = new Set(['enemy', 'group', 'enemies']);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const post = (ev) => (ev.postLines = ev.postLines || []);

const confOf = (m) => MONSTERS[m?.species]?.c8c || null;
export function kamekConf(m) {
const c = confOf(m) || {};
return {
grow: { every: 4, broomEvery: 3, aimAt: 2, hp: 21000, atk: 1700, def: 1.2, soft: 2, ...(c.grow || {}) },
summon: { kids: KAMEK_KIDS, cd: 2, below: 2, hp: 1.15, ...(c.summon || {}) },
tiny: { turns: 2, k: 2, ...(c.tiny || {}) },
broomAt: c.broomAt ?? 0.5,
};
}
export function bowserConf(m) {
const c = confOf(m) || {};
return {
pound: { every: 3, mult: 1.0, ignoreDef: 0.3, ...(c.pound || {}) },
gigaAt: c.gigaAt ?? 0.5,
giga: { atk: 1.12, cut: 0.7, every: 3, base: [560, 600], regrow: 5, fall: 0.05, axeHits: 3, ...(c.giga || {}) },
};
}
const kamekOf = (b) => b.enemies.find((e) => e.c8km && e.alive) || null;
const bowserOf = (b) => b.enemies.find((e) => e.c8bw && e.alive) || null;
export const kidsAlive = (b) => b.enemies.filter((e) => e.c8kid && e.alive);
export const aimedKid = (b) => b.enemies.find((e) => e.c8kid && e.alive && e.c8aimed) || null;
export const axeOf = (b) => b.enemies.find((e) => e.c8ax && e.alive) || null;
export const growEvery = (c) => {
const g = kamekConf(c).grow;
return c.c8km?.broom ? g.broomEvery : g.every;
};
export const formOfB = (m) => m?.c8bw?.form || 0;


function kidUp(km, m) {
m.c8kid = true;
m.maxHp = m.hp = Math.round(m.maxHp * kamekConf(km).summon.hp);
}


export function setupC8c(b) {
const lines = [];
for (const e of b.enemies) {
const conf = confOf(e);
if (!conf) continue;
if (conf.kind === 'kamek') {
e.c8km = { left: kamekConf(e).grow.every, aim: null, broom: false, summonCd: 0, tiny: 0, grows: 0, fizzles: 0, summons: 0 };
for (const k of b.enemies) if (KAMEK_KIDS.includes(k.species)) kidUp(e, k);
lines.push(`${e.name}「ヒッヒッヒ…大魔王様の邪魔は、させませんぞ！」`, '（マジカメックが、子分に魔法をかけようとしたら、先にその子分を倒そう…！）');
}
if (conf.kind === 'bowser') {
e.c8bw = { form: 1, left: bowserConf(e).pound.every, flicker: false, fallen: false, everGiga: false, regrow: 0, axe: null, atk0: e.atk, gigas: 0, falls: 0, pounds: 0, fires: 0 };
lines.push(`${e.name}「ガッハッハ！ワガハイこそ、空の大魔王クッパードさまだ！」`, '（周りは、要塞の大橋…はしっこに、大きなオノがある…）');
}
}
if (lines.length) b.emit({ t: 'msg', lines, dur: 1300 });

setupC8r(b);
}



export function c8cTurnStart(b, c, ev, stuck) {

c8rTurnStart(b, c, ev, stuck);
if (c.c8km) kamekTurn(b, c, ev, stuck);
else if (c.c8bw) bowserTurn(b, c, ev, stuck);
}

function kamekTurn(b, c, ev, stuck) {
const k = c.c8km;
const kc = kamekConf(c);
if (c.telegraph) return;

if (!k.broom && c.hp / c.maxHp < kc.broomAt) {
if (!stuck) c.telegraph = BROOM;
ev.upd.push(c);
return;
}
if (k.summonCd > 0) k.summonCd--;

if (k.tiny > 0) {
k.tiny--;
if (k.tiny === 0) post(ev).push(`${c.name}は、ポン！ともとの大きさにもどった。`);
}

if (k.aim) {
const t = b.get(k.aim);
if (!t?.alive || t.c8giga) {
if (!stuck) c.telegraph = FIZZLE;
ev.upd.push(c);
return;
}

if (k.left <= 1) {
if (!stuck) c.telegraph = GROW;
ev.upd.push(c);
return;
}
}

if (!k.aim && kidsAlive(b).length < kc.summon.below && k.summonCd <= 0) {
if (!stuck) c.telegraph = SUMMON;
ev.upd.push(c);
return;
}
k.left = Math.min(k.left, growEvery(c));
if (k.left > 1) k.left--;
if (k.aim && k.left === 1) {
const t = b.get(k.aim);
ev.lines.push(`${t.name}の足元の魔法陣が、強く光り出した…！`, `（次にマジカメックが動くと、${t.name}が大きくなってしまう…！）`);
}
if (!k.aim && k.left <= kc.grow.aimAt) {
const pool = kidsAlive(b).filter((e) => !e.c8giga);
if (pool.length) {
const t = pool[b.rng.int(0, pool.length - 1)];
k.aim = t.id;
t.c8aimed = true;
ev.lines.push(`${c.name}がつえをふると、${t.name}の足元に、魔法陣が浮かび上がった…！`, `（もうすぐ、${t.name}が大きくされてしまう…！先に倒せ！）`);
ev.c8cAim = { id: c.id, who: t.id };
ev.upd.push(t);
} else k.left = kc.grow.aimAt + 1;
}
ev.c8cGrowLeft = { id: c.id, left: k.left, every: growEvery(c) };
ev.upd.push(c);
}

function bowserTurn(b, c, ev, stuck) {
const w = c.c8bw;
const bc = bowserConf(c);
if (c.telegraph) return;

if (w.fallen) {
w.fallen = false;
if (!stuck) c.telegraph = FALLEN;
ev.upd.push(c);
return;
}
if (w.form === 1) {

if ((!w.everGiga && c.hp / c.maxHp < bc.gigaAt) || (w.regrow > 0 && w.regrow <= 1)) {
if (!stuck) c.telegraph = GIGA;
ev.upd.push(c);
return;
}
if (w.regrow > 1) {
w.regrow--;
if (w.regrow === 1) ev.lines.push(`${c.name}の胸で、黒い星のかけらが、また光り出した…！`, '（次にクッパードが動くと、また、ギガクッパードになる…！）');
ev.c8cRegrow = { id: c.id, left: w.regrow };
}
if (w.left <= 1) {
if (!stuck) c.telegraph = POUND;
} else {
w.left--;
if (w.left === 1) ev.lines.push(`${c.name}が、ひざをまげて、ぐっとしゃがみこんだ…！`, '（次にクッパードが動くと、ドッスンヒップドロップ…！身を守れ！）');
ev.c8cPoundLeft = { id: c.id, left: w.left, every: bc.pound.every };
}
ev.upd.push(c);
return;
}

if (w.left <= 1) {
if (!stuck) c.telegraph = GIGAFIRE;
} else {
w.left--;
if (w.left === 1) ev.lines.push(`${c.name}の口の中が、真っ赤にかがやき始めた…！`, '（次にギガクッパードが動くと、ギガ炎…！身を守るか、橋のオノを、ぶきでたたけ！）');
ev.c8cFireLeft = { id: c.id, left: w.left, every: bc.giga.every };
}
ev.upd.push(c);
}


export function c8cEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c8cGrow': grow(b, c, ev); return true;
case 'c8cFizzle': fizzle(b, c, ev); return true;
case 'c8cSummon': summon(b, c, ev); return true;
case 'c8cBroom': broom(b, c, ev); return true;
case 'c8cPound': pound(b, c, ev); return true;
case 'c8cGiga': giga(b, c, ev); return true;
case 'c8cGigaFire': gigaFire(b, c, ev); return true;
case 'c8cFallen': ev.c8cFallenAct = { id: c.id }; return true;

default: return c8rEffect(b, c, a, eff, ev);
}
}


function grow(b, c, ev) {
const k = c.c8km;
const t = k?.aim ? b.get(k.aim) : null;
if (k) {
k.aim = null;
k.left = growEvery(c);
}
if (!t?.alive || t.c8giga) return fizzle(b, c, ev);
t.c8aimed = false;
const g = kamekConf(c).grow;
t.c8giga = true;
t.name = `デカ${t.name}`;
t.maxHp = Math.max(t.maxHp, g.hp);
t.hp = t.maxHp;
t.atk = Math.max(t.atk, g.atk);
t.dfn = Math.round(t.dfn * g.def);
t.actions = [{ ...GIGA_KID_ACTION }, ...t.actions];
if (k) k.grows++;
ev.fx = { type: 'ability', anim: 'c8k_grow', actor: c.id, targets: [t.id], side: 'enemy' };
ev.lines.push('魔法陣が、ピカーッと光った！', `${t.name.slice(2)}が、むくむくむく…と、大きくなった！`);
post(ev).push(`（${t.name}のHPと攻撃力が、とても上がった…！）`);
ev.c8cGrow = { id: c.id, who: t.id };
ev.warn = true;
ev.upd.push(c, t);
}


function fizzle(b, c, ev) {
const k = c.c8km;
const tc = kamekConf(c).tiny;
if (k) {
k.aim = null;
k.left = growEvery(c);
k.fizzles++;
k.tiny = tc.turns + 1;
}
for (const e of b.enemies) e.c8aimed = false;
ev.fx = { type: 'ability', anim: 'c8k_fizzle', actor: c.id, targets: [c.id], side: 'enemy' };
ev.lines.push('しかし、魔法をかける子分が、もういない！', '魔法が跳ね返って、マジカメックが、ちっちゃくなった！');
post(ev).push(`（ちびカメックは、ダメージが${tc.k}倍！今のうちに攻撃だ！）`);
ev.c8cFizzle = { id: c.id, k: tc.k };
ev.upd.push(c);
}


function summon(b, c, ev) {
const k = c.c8km;
const kc = kamekConf(c);
if (k) {
k.summonCd = kc.summon.cd;
k.summons++;
}
const alive = kidsAlive(b);
const room = Math.min(2 - alive.length, 7 - b.aliveEnemies().length);
ev.fx = { type: 'ability', anim: 'c8k_summon', actor: c.id, targets: [c.id], side: 'enemy' };
if (room <= 0) {
ev.lines.push('しかし、だれも来なかった！');
return;
}
const want = kc.summon.kids.filter((sp) => !alive.some((e) => e.species === sp));
const list = [...want, ...kc.summon.kids].slice(0, room);
const added = b.addEnemies(list);
for (const m of added) {
kidUp(c, m);
m.atb = b.rng.float(0, 30);
}
ev.lines.push(added.length > 1 ? `${added.map((m) => m.name).join('と')}が、飛び込んできた！` : `${added[0].name}が、飛び込んできた！`);
ev.joined = (ev.joined || []).concat(added.map(pub));
ev.c8cSummon = { id: c.id, who: added.map((m) => m.id) };
ev.upd.push(c);
}


function broom(b, c, ev) {
const k = c.c8km;
if (!k || k.broom) return;
k.broom = true;
k.left = Math.min(k.left, growEvery(c));
c.actions = [{ w: 3, id: BROOM_HIT, cond: `notRecent:${BROOM_HIT}` }, ...c.actions];
ev.fx = { type: 'ability', anim: 'c8k_broom', actor: c.id, targets: [c.id], side: 'enemy' };
ev.lines.push(`${c.name}は、ほうきにのって、空へ舞い上がった！`);
post(ev).push('（でっかくなあれの魔法が、速くなった…！魔法陣に気をつけろ！）');
ev.c8cBroom = { id: c.id };
ev.warn = true;
ev.upd.push(c);
}


function physAll(b, c, mult, ignoreDef, ev) {
const targets = b.aliveAllies();
for (const t of targets) b.physHit(c, t, { mult, ignoreDef, acc: 1.2 }, ev, 'phys');
return targets;
}


function pound(b, c, ev) {
const w = c.c8bw;
const pc = bowserConf(c).pound;
if (w) {
w.left = pc.every;
w.pounds++;
}
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'c8w_pound', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
ev.lines.push(`${c.name}が、ドッスーン！と、おしりからおちてきた！`, '橋が、ぐらぐらとゆれた！');
physAll(b, c, pc.mult, pc.ignoreDef, ev);
ev.c8cPound = { id: c.id };
ev.warn = true;
ev.upd.push(c);
}


function giga(b, c, ev) {
const w = c.c8bw;
const gc = bowserConf(c).giga;
if (!w || w.form === 2) return;
w.form = 2;
w.everGiga = true;
w.regrow = 0;
w.flicker = false;
w.left = gc.every;
w.gigas++;
c.name = GIGA_NAME;
c.actions = GIGA_ACTIONS.map((x) => ({ ...x }));
c.atk = Math.round(w.atk0 * gc.atk);
ev.fx = { type: 'ability', anim: 'c8w_giga', actor: c.id, targets: [c.id], side: 'enemy' };
ev.lines.push('黒い星のかけらが、ぎらりと光った…！', 'クッパードの体が、ぐんぐんぐんぐん大きくなった！', 'ギガクッパードがあらわれた！');

let axe = w.axe ? b.get(w.axe) : null;
if (axe) {
Object.assign(axe, { alive: true, hp: axe.maxHp, ready: false, queued: false, status: {}, buffs: {}, debuffs: {}, telegraph: null });
axe.atb = 0;
} else if (b.aliveEnemies().length < 7) {
[axe] = b.addEnemies([C8_AXE]);
axe.maxHp = axe.hp = gc.axeHits;
axe.c8ax = { by: c.id };
axe.atb = 0;
w.axe = axe.id;
ev.joined = (ev.joined || []).concat([pub(axe)]);
}
if (axe) {
post(ev).push(`（ギガクッパードは、かたくて、ダメージが通りにくい…！でも、橋のはしに、大きなオノがある…！ぶきで${gc.axeHits}回たたけば、橋が落ちるかも…！）`);
ev.upd.push(axe);
}
ev.c8cGiga = { id: c.id, axe: axe?.id || null };
ev.warn = true;
ev.upd.push(c);
}


function gigaFire(b, c, ev) {
const w = c.c8bw;
const gc = bowserConf(c).giga;
if (w) {
w.left = gc.every;
w.fires++;
}
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'c8w_gigafire', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy', element: 'fire' };
for (const t of targets) {
const r = b.calcMagic(c, t, { base: gc.base, thr: 99, element: 'fire' }, 1);
let dmg = r.dmg;
if (t.defending) dmg = Math.round(dmg * 0.67);
if (r.resisted || dmg <= 0) {
ev.lines.push(`${t.name}はダメージを受けない！`);
continue;
}
b.damage(c, t, dmg, ev, { element: 'fire' });
}
ev.c8cGigaFire = { id: c.id };
ev.warn = true;
ev.upd.push(c);
}


function fall(b, h, by, ev) {
const w = h.c8bw;
const bc = bowserConf(h);
w.form = 1;
w.fallen = true;
w.falls++;
w.regrow = bc.giga.regrow;
w.left = bc.pound.every;
h.name = MONSTERS[h.species].name;
h.actions = BOWSER_ACTIONS.map((x) => ({ ...x }));
h.atk = w.atk0;
if (h.telegraph) h.telegraph = null;
b.queue = b.queue.filter((q) => q.id !== h.id);
h.queued = false;
const d = Math.max(0, Math.min(h.hp - 1, Math.round(h.maxHp * bc.giga.fall)));
h.hp -= d;
if (!ev) return;
ev.results = ev.results || [];
if (d > 0) ev.results.push({ id: h.id, dmg: d });
post(ev).push('ガラガラガラ…！橋が、くずれおちた！', `${MONSTERS[h.species].short || h.name}「うおおおおっ！？」`, `${h.name}は、下へ落ちて、もとの大きさにもどった！${d > 0 ? `（${d}のダメージ！）` : ''}`, '（クッパードは、目を回している！今のうちに攻撃だ！）');
ev.c8cFall = { id: h.id, by: by?.id || null, dmg: d };
ev.upd.push(h);
}



export function c8cDamage(b, c, t, dmg, info, ev) {

dmg = c8rDamage(b, c, t, dmg, info, ev);
if (!(dmg > 0) || c?.side !== 'ally') return dmg;

if (t.c8kid && t.c8aimed) {
const km = kamekOf(b);
dmg = Math.round(dmg * (km ? kamekConf(km).grow.soft : 1.5));
if (!ev.c8cSoft) {
ev.c8cSoft = true;
post(ev).push(`（魔法陣の上の${t.name}は、ぐにゃぐにゃして、ダメージが大きい！）`);
}
return dmg;
}
if (t.c8ax) {
if (!info.phys) {
if (!ev.c8cAxeMagic) {
ev.c8cAxeMagic = true;
post(ev).push('（橋のオノは、呪文では動かない…！ぶきでたたこう！）');
}
return 0;
}
const left = t.hp - 1;
ev.c8cAxeHit = { id: t.id, left };
if (left > 0) post(ev).push(`橋のオノが、ぐらりとかたむいた！（あと${left}回！）`);
return 1;
}

if (t.c8km?.tiny > 0) return Math.round(dmg * kamekConf(t).tiny.k);
const w = t.c8bw;
if (!w) return dmg;
const bc = bowserConf(t);
if (w.form === 2) {
dmg = Math.max(1, Math.round(dmg * bc.giga.cut));
if (!ev.c8cCut) {
ev.c8cCut = true;
post(ev).push('ギガクッパードの体は、かたくて、ダメージが通りにくい…！');
}
return dmg;
}
if (!w.everGiga) {
const floor = Math.ceil(t.maxHp * bc.gigaAt - 1e-6) - 1;
if (t.hp - dmg < floor) dmg = Math.max(0, t.hp - floor);

if (!w.flicker && (t.hp - dmg) / t.maxHp < bc.gigaAt + 0.07) {
w.flicker = true;
post(ev).push(`${t.name}の胸で、黒い星のかけらが、あやしく光り始めた…！（もうすぐ、何かが起こりそうだ…！）`);
ev.c8cFlicker = { id: t.id };
ev.upd.push(t);
}
}
return dmg;
}



export function c8cKill(b, t, ev) {

c8rKill(b, t, ev);
if (t?.c8kid && t.c8aimed) {
t.c8aimed = false;
if (ev) {
post(ev).push('魔法陣が、すうっと消えた！（でっかくなあれの魔法は、空回りするはずだ！）');
ev.c8cAimGone = { id: t.id };
}
}
if (t?.c8ax) {
const h = bowserOf(b);
if (h?.c8bw?.form === 2) fall(b, h, null, ev);
}
}



function actsBefore(b, c, e) {
if (!e?.alive) return 0;
const re = atbRate(e);
if (!(re > 0)) return 0;
const mine = 100 / atbRate(c);
const t0 = e.ready || e.queued ? 0 : (100 - e.atb) / re;
if (t0 > mine) return 0;
return 1 + Math.floor((mine - t0) / (100 / re));
}

export function bowserBigBefore(b, c, h = bowserOf(b)) {
const w = h?.c8bw;
if (!w || w.fallen) return false;
if (h.telegraph === POUND || h.telegraph === GIGAFIRE) return true;
if (h.telegraph) return false;
if (w.form === 1 && ((!w.everGiga && h.hp / h.maxHp < bowserConf(h).gigaAt) || (w.regrow > 0 && w.regrow <= 1))) return false;
return actsBefore(b, c, h) >= w.left;
}


function bestHit(b, c, t) {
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
return best;
}



export function c8cPlan(b, c, decide) {

const rp = c8rPlan(b, c, decide);
if (rp) return rp;
if (c.side !== 'ally' || b.c8cInner || c.status?.rift) return null;
const km = kamekOf(b);
const h = bowserOf(b);
if (!km && !h) return null;
const soon = h ? bowserBigBefore(b, c, h) : false;

if (!b.knowsCh6) {
if (b.c6Naive || !soon) return null;
return c.hp / c.maxHp < AUTO_GUARD.hp && b.rng.chance(AUTO_GUARD.chance) ? { type: 'defend' } : null;
}
let base;
b.c8cInner = true;
try {
base = decide(b, c);
} finally {
b.c8cInner = false;
}
const a = base?.type === 'ability' ? ABILITIES[base.id] : null;
const saving = a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type) && b.allies.some((x) => !x.fled && (!x.alive || x.hp / x.maxHp < 0.35));
if (saving) return base;
if (km) {

const t = aimedKid(b);
if (t && !b.c8cNoAim) {
if (a && FOES.has(a.target) && a.target !== 'enemy' && ['phys', 'magic'].includes(prim(a).type)) return base;
const hit = bestHit(b, c, t);
if (hit.dmg > 0) return hit.cmd;
}
return base;
}

const axe = axeOf(b);
if (axe && !b.c8cNoAxe) {
const coming = b.queue.filter((q) => q.cmd?.type === 'attack' && q.cmd.target === axe.id).length;
if (coming < axe.hp) return { type: 'attack', target: axe.id };
}
if (soon && !b.c6NoGuard) return { type: 'defend' };
return base;
}




export function c8cPub(c, o) {

c8rPub(c, o);

if (c.c8km) {
const k = c.c8km;
o.kmForm = k.broom ? 2 : 1;
o.growLeft = k.aim ? 1 : k.left;
o.growEvery = growEvery(c);
o.tiny = k.tiny > 0 ? 1 : 0;
o.tinyK = kamekConf(c).tiny.k;
}
if (c.c8kid) {
o.aimed = c.c8aimed ? 1 : 0;
o.giga = c.c8giga ? 1 : 0;
}
if (c.c8bw) {
const w = c.c8bw;
const bc = bowserConf(c);
const g = w.form === 2;
o.bwForm = w.form;
o.poundLeft = g ? 0 : w.left;
o.poundEvery = g ? 0 : bc.pound.every;
o.fireLeft = g ? w.left : 0;
o.fireEvery = g ? bc.giga.every : 0;
o.flicker = !g && !w.everGiga && w.flicker ? 1 : 0;
o.regrowLeft = !g && w.regrow > 0 ? w.regrow : 0;
o.fallen = w.fallen ? 1 : 0;
}
if (c.c8ax) {
o.axeLeft = c.alive ? c.hp : 0;
o.axeMax = c.maxHp;
}
}
void C8_KAMEK; void C8_BOWSER;
