

















import { MONSTERS } from './data/monsters.js?v=920969a41edb';
import { ABILITIES } from './data/abilities.js?v=920969a41edb';
import { SAND_CLOCK, GEARDON } from './data/monsters-past.js?v=920969a41edb';
import { BUFF_ACTS } from './buff-acts.js?v=920969a41edb';

import { atbRate } from './battle.js?v=920969a41edb';
import { canUse } from './ai.js?v=920969a41edb';

import { setupRoad, roadTurnStart, roadEffect, roadDamage, roadKnow, roadPub, ROAD_BIG } from './battle-road.js?v=920969a41edb';

import { tokeiKnow, bellBefore } from './battle-tokei.js?v=920969a41edb';

import { setupTokei6, tokei6TurnStart, tokei6TurnEnd, tokei6Effect, tokei6Know, tokei6Pub, collapseBefore } from './battle-tokei6.js?v=920969a41edb';

import { setupC7, c7TurnStart, c7Effect, c7Plan, c7Pub, c7Damage } from './battle-c7.js?v=920969a41edb';

export { SAND_CLOCK, GEARDON };
export const FALL = 'm6_sc_fall';
export const FALL_CHARGE = 'm6_sc_fall_charge';
export const RECORD = 'm6_gd_record';
export const REWIND = 'm6_gd_rewind';
export const PRESS = 'm6_gd_press';

export const AUTO_GUARD = { hp: 0.8, chance: 0.6 };
const BIG = new Set([FALL, PRESS, ...ROAD_BIG]);
const FOES = new Set(['enemy', 'group', 'enemies']);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});


const confOf = (m) => m?.c6 || MONSTERS[m?.species]?.ch6 || null;
const sandConf = (m) => confOf(m)?.sand || null;
const gearConf = (m) => confOf(m)?.gear || null;


const INTRO = {
sand: ['サンドクロックの体の中で、砂がさらさらと落ち始めた…！', '（砂が落ちきると、何かが起こりそうだ…！）'],
gear: ['ギアドンの胸の大歯車が、ギリギリと回っている…！', '（あの歯車、雷に弱そうだ…）'],
};
export function setupCh6(b) {
const kinds = new Set();
for (const e of b.enemies) {
const sc = sandConf(e), gc = gearConf(e);
if (sc) e.sand = { lv: sc.max ?? 6, max: sc.max ?? 6, fast: false };
if (gc) e.gear = { count: 0, rec: null, left: 0, hits: 0, fast: false };
if (sc || gc) kinds.add(confOf(e).kind);
}
for (const k of kinds) if (INTRO[k]) b.emit({ t: 'msg', lines: INTRO[k].slice(), dur: 1300 });
setupRoad(b);
setupTokei6(b);
setupC7(b);
}



export function ch6Cond(b, m, cond) {
if (cond === 'scEmpty') return !!m.sand && m.sand.lv <= 0 && !m.telegraph;
if (cond === 'gdIdle') return !m.gear?.rec && !m.telegraph;
return null;
}



export function ch6TurnStart(b, c, ev, cmd = null) {
if (c.side !== 'enemy' || !c.alive) return;
const stuck = cmd?.type === 'incapacitated';

tokei6TurnStart(b, c, ev, stuck);

c7TurnStart(b, c, ev, stuck);
if (c.sand && !c.telegraph) {
const sc = sandConf(c) || {};

if (!c.sand.fast && sc.fast && c.hp / c.maxHp < (sc.fastAt ?? 0.5)) {
c.sand.fast = true;
c.sand.max = sc.fast;
c.sand.lv = Math.min(c.sand.lv, c.sand.max);
ev.lines.push(`${c.name}のガラスの首が、広がった…！`, '（砂の落ちるのが、はやくなった！）');
}
if (c.sand.lv > 0) {
c.sand.lv--;
const { lv, max } = c.sand;
ev.lines.push(lv > 0 ? `${c.name}の砂が、さらさらと落ちていく…（砂${lv}/${max}）` : `${c.name}の砂が、落ちきった…！（砂0/${max}）`);
if (lv === 1) ev.lines.push('（あと1つで、砂が落ちきる…！氷で凍らせれば、もどせるかも…！）');
ev.scSand = { id: c.id, lv, max };
}

if (c.sand.lv <= 0 && !stuck) c.telegraph = FALL_CHARGE;
ev.upd.push(c);
}
if (c.gear && !c.telegraph) {
const gc = gearConf(c) || {};
if (!c.gear.fast && gc.fastEvery && c.hp / c.maxHp < (gc.fastAt ?? 0.4)) c.gear.fast = true;
if (c.gear.rec !== null) {
c.gear.left--;
if (c.gear.left <= 0) {
if (!stuck) c.telegraph = REWIND;
} else ev.lines.push(`${c.name}のぜんまいが、ギリギリとまかれていく…（まきもどしまで、あと${c.gear.left}）`);
ev.gdWind = { id: c.id, left: Math.max(0, c.gear.left) };
} else {
c.gear.count++;
const every = c.gear.fast ? gc.fastEvery : (gc.every ?? 4);
if (c.gear.count >= every && !stuck) c.telegraph = RECORD;
}
ev.upd.push(c);
}
roadTurnStart(b, c, ev, cmd);
tokei6TurnEnd(b, c);
}


export function ch6Effect(b, c, a, eff, ev, targets = []) {
switch (eff.type) {
case 'scFall': sandFall(b, c, eff, ev); return true;
case 'gdRecord': record(b, c, ev); return true;
case 'gdRewind': rewind(b, c, ev); return true;
default: return roadEffect(b, c, a, eff, ev, targets) || tokei6Effect(b, c, a, eff, ev) || c7Effect(b, c, a, eff, ev);
}
}


function sandFall(b, c, eff, ev) {
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'a6_fall', actor: c.id, targets: targets.map((t) => t.id), side: 'enemy' };
for (const t of targets) {
b.physHit(c, t, { mult: eff.mult ?? 1.5, ignoreDef: eff.ignoreDef ?? 0.4, acc: 1.2 }, ev, 'phys');
if (eff.debuff && t.alive) b.applyDebuff(c, t, eff.debuff, ev);
}
if (c.sand) {
c.sand.lv = c.sand.max;
(ev.postLines = ev.postLines || []).push(`${c.name}は、くるりとひっくり返った！`, `（砂がまた、いっぱいになった…　砂${c.sand.lv}/${c.sand.max}）`);
}
ev.scFall = c.id;
ev.warn = true;
ev.upd.push(c);
}


function record(b, c, ev) {
const gc = gearConf(c) || {};
if (!c.gear) return;
Object.assign(c.gear, { rec: c.hp, left: gc.wind ?? 3, hits: 0, count: 0 });
const need = gc.need ?? 2;
ev.lines.push(`（${c.name}は、今の体を時の中に覚えた…！）`, `（雷の攻撃を${need}回当てれば、歯車を止められそうだ…！）`);
ev.fx = { type: 'ability', anim: 'a6_record', actor: c.id, targets: [c.id], side: 'enemy' };
ev.gdRecord = { id: c.id, need };
ev.warn = true;
ev.upd.push(c);
}


function rewind(b, c, ev) {
if (!c.gear) return;
const rec = c.gear.rec;
Object.assign(c.gear, { rec: null, left: 0, hits: 0, count: 0 });
ev.fx = { type: 'ability', anim: 'a6_rewind_big', actor: c.id, targets: [c.id], side: 'enemy' };
if (rec === null) {
ev.lines.push('しかし、何も起こらなかった。');
return;
}
const heal = Math.max(0, Math.min(c.maxHp, rec) - c.hp);
c.hp += heal;
c.debuffs = {};
ev.lines.push(heal > 0 ? `時がまきもどって、${c.name}のキズが${heal}もとにもどった！` : `時がまきもどった！…しかし、${c.name}のキズは、増えていなかった。`);
(ev.results = ev.results || []).push({ id: c.id, heal });
ev.gdRewind = { id: c.id, heal };
ev.warn = true;
ev.upd.push(c);
}



export function ch6Damage(b, c, t, dmg, info, ev) {
if (!c || dmg <= 0 || t.side !== 'enemy' || c.side !== 'ally' || !t.alive) return dmg;
if (t.sand && info.element === 'ice' && !ev.scIce) {
const sc = sandConf(t) || {};
const post = (ev.postLines = ev.postLines || []);
ev.scIce = true;
if (t.telegraph === FALL) {
t.telegraph = null;
t.sand.lv = Math.max(t.sand.lv, Math.min(t.sand.max, sc.stopTo ?? 2));
post.push('凍った砂が、ガラスの首につまった！', `大砂流は、止まった！（砂${t.sand.lv}/${t.sand.max}）`);
ev.scStop = t.id;
} else if (t.sand.lv < t.sand.max && (sc.ice ?? 1) > 0) {

t.sand.lv = Math.min(t.sand.max, t.sand.lv + (sc.ice ?? 1));
post.push(`氷で砂が凍って、上にもどった！（砂${t.sand.lv}/${t.sand.max}）`);
ev.scBack = { id: t.id, lv: t.sand.lv };
}
ev.upd.push(t);
}
if (t.gear?.rec !== null && t.gear?.rec !== undefined && info.element === 'bolt' && !ev.gdBolt) {
const gc = gearConf(t) || {};
const post = (ev.postLines = ev.postLines || []);
ev.gdBolt = true;
t.gear.hits++;
const need = gc.need ?? 2;
if (t.gear.hits >= need) {
Object.assign(t.gear, { rec: null, left: 0, hits: 0, count: 0 });

if (t.queued) {
b.queue = b.queue.filter((q) => q.id !== t.id);
t.queued = false;
}
t.ready = false;
t.atb = 0;
t.debuffs.def = { mult: gc.cut ?? 0.75, lv: 1, left: BUFF_ACTS };
post.push('雷で、胸の大歯車がショートした！', '大歯車がくだけて、まきもどしは止まった！', `${t.name}は、ぐらりとよろめいた！（守りが下がった）`);
ev.gdBreak = t.id;
} else {
post.push(`雷で、大歯車に火花がちった！（あと${need - t.gear.hits}回）`);
ev.gdSpark = { id: t.id, left: need - t.gear.hits };
}
ev.upd.push(t);
}

return c7Damage(b, c, t, roadDamage(b, c, t, dmg, info, ev), info, ev);
}





export function ch6Plan(b, c, decide) {
if (c.side !== 'ally' || b.c6Inner) return null;

const c7p = c7Plan(b, c, decide);
if (c7p) return c7p;
const boss = b.aliveEnemies().find((e) => confOf(e));
if (!boss) return null;
const mine = 100 / atbRate(c);


if (!b.knowsCh6) {


const soon = boss.zen?.phase === 2 ? collapseBefore(b, c, boss) : boss.bell ? bellBefore(b, c, boss) : BIG.has(boss.telegraph) && (100 - boss.atb) / atbRate(boss) <= mine;
if (b.c6Naive || !soon) return null;
return c.hp / c.maxHp < AUTO_GUARD.hp && b.rng.chance(AUTO_GUARD.chance) ? { type: 'defend' } : null;
}
let base;
b.c6Inner = true;
try {
base = decide(b, c);
} finally {
b.c6Inner = false;
}
const a = base?.type === 'ability' ? ABILITIES[base.id] : null;
const saving = a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type) && b.allies.some((x) => !x.fled && (!x.alive || x.hp / x.maxHp < 0.35));
if (saving) return base;

if (boss.zen?.phase === 2) return tokei6Know(b, c, boss, base);
if (boss.stars || boss.pend) return roadKnow(b, c, boss, base, { elemHit });
if (boss.bell) return tokeiKnow(b, c, boss, base);
if (boss.sand) {
if (boss.telegraph === FALL) {
const ice = b.c6NoIce ? null : elemHit(b, c, boss, 'ice');
if (ice) return ice;
if (!b.c6NoGuard) return { type: 'defend' };
}
if (!b.c6NoIce && boss.sand.lv <= 1 && (sandConf(boss)?.ice ?? 1) > 0) {
const ice = elemHit(b, c, boss, 'ice');
if (ice) return ice;
}
}
if (boss.gear) {
if (boss.telegraph === PRESS && !b.c6NoGuard && (100 - boss.atb) / atbRate(boss) <= mine) return { type: 'defend' };
if (boss.gear.rec !== null && !b.c6NoBolt) {
const bolt = elemHit(b, c, boss, 'bolt');
if (bolt) return bolt;
}
}
return base;
}


export function elemHit(b, c, t, el) {
let best = null;
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || !FOES.has(a.target) || c.autoOff?.includes(id) || a.noAuto || !canUse(b, c, id)) continue;
const e = prim(a);
if (e.element !== el) continue;
let dmg = 0;
if (e.type === 'phys') {
const r = b.calcPhys(c, t, e, 1, el, true);
dmg = r.dmg * r.hit * (e.random ? 1 : e.hits || 1);
} else if (e.type === 'magic') dmg = b.calcMagic(c, t, e, 1, true).dmg;
else continue;
if (!best || dmg > best.dmg) best = { cmd: { type: 'ability', id, target: t.id }, dmg };
}
return best?.cmd || null;
}



export function ch6Pub(c) {
if (c.side !== 'enemy') return {};
const o = roadPub(c);
tokei6Pub(c, o);
c7Pub(c, o);
if (c.sand) {
o.sand = c.sand.lv;
o.sandMax = c.sand.max;
}
if (c.gear) {
o.gearRec = c.gear.rec !== null ? 1 : 0;
o.gearLeft = c.gear.left;
o.gearHits = c.gear.hits;
o.gearNeed = gearConf(c)?.need ?? 2;
}
return o;
}
