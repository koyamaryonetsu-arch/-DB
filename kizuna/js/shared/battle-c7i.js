





















import { MONSTERS } from './data/monsters.js?v=fa5bfdad8296';
import { ABILITIES } from './data/abilities.js?v=fa5bfdad8296';
import { C7_WITCH, C7_THORN, C7_SHADOW, DRAGON_ACTIONS } from './data/monsters-c7i.js?v=fa5bfdad8296';
import { BUFF_ACTS } from './buff-acts.js?v=fa5bfdad8296';

import { atbRate } from './battle.js?v=fa5bfdad8296';
import { canUse } from './ai.js?v=fa5bfdad8296';
import { AUTO_GUARD } from './battle-ch6.js?v=fa5bfdad8296';

import { setupC8a, c8aTurnStart, c8aEffect, c8aPlan, c8aPub, c8aDamage, c8aKill } from './battle-c8a.js?v=fa5bfdad8296';

export { C7_WITCH, C7_THORN, C7_SHADOW };
export const CURSE = 'm7m_curse';
export const TRANSFORM = 'm7m_transform';
export const BREATH = 'm7d_breath';
export const THROW = 'm7h_throw';
export const DAZE = 'm7h_daze';
export const DRAGON_NAME = '黒竜マレフィナ';
const FOES = new Set(['enemy', 'group', 'enemies']);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});

const confOf = (m) => MONSTERS[m?.species]?.c7i || null;
export function witchConf(m) {
const c = confOf(m) || {};
return {
thorn: { cut: 0.35, regrow: 3, ...(c.thorn || {}) },
curse: { every: 4, turns: [2, 3], ...(c.curse || {}) },
p2At: c.p2At ?? 0.5,
dragon: { every: 3, p3At: 0.25, p3Every: 2, breath: {}, atk: 1.1, speed: 1, ...(c.dragon || {}) },
};
}
export const shadeConf = (m) => ({ every: 3, lead: 1, p2At: 0.5, p2Every: 2, hit: {}, back: {}, reflect: 0.05, stagger: 0.8, daze: true, ...(confOf(m)?.shade || {}) });
export const isThorn = (m) => !!MONSTERS[m?.species]?.c7thorn;
export const isDragon = (m) => !!m?.c7mal?.dragon;
export const thornOf = (b) => b.enemies.find((e) => isThorn(e) && !e.fled) || null;
const witchOf = (b) => b.enemies.find((e) => e.c7mal && e.alive) || null;
const shadeOf = (b) => b.enemies.find((e) => e.c7shade && e.alive) || null;
const breathEvery = (c) => {
const d = witchConf(c).dragon;
return c.hp / c.maxHp < d.p3At ? d.p3Every : d.every;
};
const shadeP2 = (c) => c.hp / c.maxHp < shadeConf(c).p2At;
const aimEvery = (c) => (shadeP2(c) ? shadeConf(c).p2Every : shadeConf(c).every);

export const thornUp = (b) => !!thornOf(b)?.alive;

export function aimed(b, s = shadeOf(b)) {
if (!s?.c7shade) return [];
return s.c7shade.aims.map((id) => b.get(id)).filter((x) => x?.alive);
}


export function setupC7i(b) {
const lines = [];
for (const e of b.enemies) {
const conf = confOf(e);
if (!conf) continue;
if (conf.kind === 'witch') {
e.c7mal = { dragon: false, left: witchConf(e).curse.every, down: 0, curses: 0, breaths: 0, breaks: 0, burnt: false };

for (const s of b.enemies) if (isThorn(s)) s.c7m = e.c7mal;
lines.push(`${e.name}の前に、黒いいばらのかべが、ぐんぐんのびていく…！`, '（茨のかべがある間は、魔女にダメージが届きにくい。炎でよくもえそうだ…！）');
}
if (conf.kind === 'shade') {
e.c7shade = { left: aimEvery(e), aims: [], lead: 0, daze: false, marks: 0, throws: 0, reflects: 0, hits: 0 };
lines.push(`${e.name}が、黒いブーメランを、くるくる回している…`, '（ねらわれた人は、身を守ると、ブーメランを跳ね返せそうだ…！）');
}
}
if (lines.length) b.emit({ t: 'msg', lines, dur: 1300 });

setupC8a(b);
}



export function c7iTurnStart(b, c, ev, stuck) {

c8aTurnStart(b, c, ev, stuck);
if (c.c7mal) witchTurn(b, c, ev, stuck);
else if (c.c7shade) shadeTurn(b, c, ev, stuck);
}

function witchTurn(b, c, ev, stuck) {
const w = c.c7mal;
const wc = witchConf(c);

const th = thornOf(b);
if (!w.dragon && th && !th.alive && !w.burnt) {
w.down--;
if (w.down <= 0) {
Object.assign(th, { alive: true, hp: th.maxHp, status: {}, buffs: {}, debuffs: {}, ready: false, queued: false, telegraph: null });
th.atb = 0;
const k = b.killed.lastIndexOf(th.species);
if (k >= 0) b.killed.splice(k, 1);
ev.lines.push(`${c.name}の前に、また、茨のかべが伸びてきた…！`);
ev.c7iRegrow = { id: c.id, thorn: th.id };
ev.upd.push(th);
} else ev.lines.push(`（茨が、また、伸びようとしている…あと${w.down}回）`);
}
if (c.telegraph) return;
if (!w.dragon) {

if (c.hp / c.maxHp < wc.p2At) {
if (!stuck) c.telegraph = TRANSFORM;
ev.upd.push(c);
return;
}
if (w.left <= 1) {
if (!stuck) c.telegraph = CURSE;
} else {
w.left--;
if (w.left === 1) ev.lines.push(`${c.name}の糸車が、からからと回り出した…！`, '（次にマレフィナが動くと、百年ねむりの呪い…！身を守れ！）');
ev.c7iCurse = { id: c.id, left: w.left, every: wc.curse.every };
}
ev.upd.push(c);
return;
}

w.left = Math.min(w.left, breathEvery(c));
if (w.left <= 1) {
if (!stuck) c.telegraph = BREATH;
} else {
w.left--;
if (w.left === 1) ev.lines.push(`${c.name}の胸が、黒く光り出した…！`, '（次に竜が動くと、黒いほのおのいき…！身を守れ！）');
ev.c7iBreath = { id: c.id, left: w.left, every: breathEvery(c) };
}
ev.upd.push(c);
}

function shadeTurn(b, c, ev, stuck) {
const s = c.c7shade;
if (c.telegraph) return;

if (s.daze) {
s.daze = false;
if (!stuck) c.telegraph = DAZE;
ev.upd.push(c);
return;
}

s.aims = aimed(b, c).map((x) => x.id);
if (s.aims.length) {
if (s.lead <= 1) {
if (!stuck) c.telegraph = THROW;
} else {
s.lead--;
const names = s.aims.map((id) => b.get(id).name).join('と');
ev.lines.push(`${c.name}は、${names}を、じっとねらっている…`);
if (s.lead === 1) ev.lines.push(`（次に影が動くと、かげブーメラン…！${names}は身を守れ！）`);
ev.c7iAimLeft = { id: c.id, who: s.aims.slice(), lead: s.lead };
}
ev.upd.push(c);
return;
}

s.left = Math.min(s.left, aimEvery(c));
if (s.left <= 1) {

const n = shadeP2(c) ? 2 : 1;
const pool = b.aliveAllies().slice();
const picks = [];
while (picks.length < n && pool.length) picks.push(pool.splice(b.rng.int(0, pool.length - 1), 1)[0]);
if (!picks.length) return;
const sc = shadeConf(c);
s.aims = picks.map((x) => x.id);
s.lead = Math.max(1, sc.lead);
s.left = aimEvery(c);
s.marks++;
const names = picks.map((x) => x.name).join('と');
ev.lines.push(`${c.name}の黒いひとみが、${names}をとらえた…！`, `（${names}がねらわれた！ブーメランが来る前に身を守ると、跳ね返せる！）`);
ev.c7iMark = { id: c.id, who: s.aims.slice(), lead: s.lead };
ev.warn = true;
ev.upd.push(c, ...picks);
return;
}
s.left--;
ev.c7iShade = { id: c.id, left: s.left, every: aimEvery(c) };
ev.upd.push(c);
}


export function c7iEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c7iCurse': curse(b, c, ev); return true;
case 'c7iTransform': transform(b, c, ev); return true;
case 'c7iBreath': breath(b, c, ev); return true;
case 'c7iThrow': throwAt(b, c, ev); return true;
case 'c7iDaze': daze(b, c, ev); return true;

default: return c8aEffect(b, c, a, eff, ev);
}
}


function curse(b, c, ev) {
const w = c.c7mal;
const wc = witchConf(c);
if (w) w.left = wc.curse.every;
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'a7m_curse', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
const slept = [], safe = [];
for (const t of targets) {
if (t.defending) {
safe.push(t);
continue;
}
if (b.tryStatus(c, t, { status: 'sleep', chance: 1, turns: wc.curse.turns, quiet: true }, ev)) slept.push(t);
}
if (safe.length) ev.lines.push(`${safe.map((x) => x.name).join('と')}は、身を守って、呪いを跳ね返した！`);
if (w) w.curses++;
ev.c7iSleep = { id: c.id, slept: slept.map((x) => x.id), safe: safe.map((x) => x.id) };
ev.warn = true;
ev.upd.push(c);
}


function transform(b, c, ev) {
const w = c.c7mal;
const wc = witchConf(c);
if (!w || w.dragon) return;
w.dragon = true;
w.burnt = true;
w.left = breathEvery(c);
c.name = DRAGON_NAME;
c.actions = DRAGON_ACTIONS.map((x) => ({ ...x }));
c.atk = Math.round(c.atk * (wc.dragon.atk ?? 1));
c.speed = (c.speed || 1) * (wc.dragon.speed ?? 1);
ev.fx = { type: 'ability', anim: 'a7m_transform', actor: c.id, targets: [c.id], side: 'enemy' };
ev.lines.push('マレフィナの体を、緑の炎が包み込んだ…！', 'マレフィナは、大きな黒い竜に姿を変えた！');
const th = thornOf(b);
if (th?.alive) {
th.alive = false;
th.hp = 0;
th.telegraph = null;
if (th.queued) {
b.queue = b.queue.filter((q) => q.id !== th.id);
th.queued = false;
}
ev.lines.push('いばらのかべは、ほのおにまかれて、もえつきた！');
ev.upd.push(th);
}
(ev.postLines = ev.postLines || []).push('（黒い竜は、時々黒いほのおのいきをはく…！胸が光ったら、身を守れ！）');
ev.c7iDragon = { id: c.id, thorn: th?.id || null };
ev.warn = true;
ev.upd.push(c);
}


function breath(b, c, ev) {
const w = c.c7mal;
if (w) {
w.left = breathEvery(c);
w.breaths++;
}
const bc = witchConf(c).dragon.breath || {};
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'a7d_breath', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
for (const t of targets) b.physHit(c, t, { mult: bc.mult ?? 1.3, ignoreDef: bc.ignoreDef ?? 0.3, acc: 1.2 }, ev, 'fire');
ev.c7iFire = { id: c.id };
ev.warn = true;
ev.upd.push(c);
}


function throwAt(b, c, ev) {
const s = c.c7shade;
const sc = shadeConf(c);
const list = s ? aimed(b, c) : [];
if (s) {
s.aims = [];
s.lead = 0;
s.left = aimEvery(c);
s.throws++;
}
if (!list.length) {
ev.lines.push('しかし、ねらった相手が、もういない！');
return;
}
ev.fx = { type: 'ability', anim: 'a7h_throw', actor: c.id, targets: list.map((x) => x.id), side: 'enemy' };
const back = [], hit = [];
let reflected = 0;
for (const t of list) {
if (!c.alive) break;
if (t.defending) {
back.push(t);
ev.lines.push(`${t.name}は、身を守って、かげブーメランを跳ね返した！`);
const dmg = Math.max(1, Math.round(c.maxHp * (sc.reflect ?? 0.05)));
b.damage(t, c, dmg, ev, { element: 'phys' });
reflected++;
} else {
hit.push(t);
b.physHit(c, t, { mult: sc.hit.mult ?? 2.0, ignoreDef: sc.hit.ignoreDef ?? 0.3, acc: 1.3 }, ev, 'phys');
}
}

if (hit.length && c.alive) {
const others = b.aliveAllies().filter((x) => !list.includes(x));
if (others.length) ev.lines.push('もどってくるブーメランが、みんなをおそった！');
for (const x of others) for (let i = 0; i < hit.length; i++) b.physHit(c, x, { mult: sc.back.mult ?? 0.55, ignoreDef: sc.back.ignoreDef ?? 0.2, acc: 1.1 }, ev, 'phys');
}
if (s) {
s.reflects += reflected;
s.hits += hit.length;
}
if (reflected && c.alive) {

if (s && sc.daze) s.daze = true;
c.debuffs.def = { mult: sc.stagger ?? 0.8, lv: 1, left: BUFF_ACTS };
(ev.postLines = ev.postLines || []).push(`${c.name}は、跳ね返されたブーメランに当たって、ふらついた！（守りが下がった）`);
}
ev.c7iThrow = { id: c.id, back: back.map((x) => x.id), hit: hit.map((x) => x.id) };
ev.warn = !!hit.length;
ev.upd.push(c, ...list);
}

function daze(b, c, ev) {
ev.c7iDaze = { id: c.id };
}



export function c7iDamage(b, c, t, dmg, info, ev) {

dmg = c8aDamage(b, c, t, dmg, info, ev);
if (!(dmg > 0) || !t.c7mal || t.c7mal.dragon) return dmg;
const wc = witchConf(t);
if (thornUp(b)) {
dmg = Math.max(1, Math.round(dmg * wc.thorn.cut));
if (!ev.c7iCut) {
ev.c7iCut = true;
(ev.postLines = ev.postLines || []).push('茨のかべにはばまれて、ダメージが小さくなった…！');
}
}
const floor = Math.ceil(t.maxHp * wc.p2At) - 1;
if (t.hp - dmg < floor) dmg = Math.max(0, t.hp - floor);
return dmg;
}



export function c7iKill(b, t, ev) {

c8aKill(b, t, ev);
if (!isThorn(t)) return;
const w = witchOf(b);
if (!w?.c7mal || w.c7mal.dragon) return;
w.c7mal.down = witchConf(w).thorn.regrow;
w.c7mal.breaks++;
if (!ev) return;
(ev.postLines = ev.postLines || []).push('いばらのかべが、くずれおちた！', `（今なら、${w.name}にダメージが届く！）`);
ev.c7iBreak = { id: w.id, thorn: t.id };
ev.upd.push(w);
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

export function witchBigBefore(b, c, w = witchOf(b)) {
if (!w?.c7mal) return false;
if (w.telegraph === CURSE || w.telegraph === BREATH) return true;
if (w.telegraph === TRANSFORM) return false;
if (!w.c7mal.dragon && w.hp / w.maxHp < witchConf(w).p2At) return false;
return actsBefore(b, c, w) >= w.c7mal.left;
}

export function throwBefore(b, c, s = shadeOf(b)) {
if (!s?.c7shade || !s.c7shade.aims.includes(c.id)) return false;
if (s.telegraph === THROW) return true;
return actsBefore(b, c, s) >= Math.max(1, s.c7shade.lead);
}


function bestHit(b, c, t) {
const r0 = b.calcPhys(c, t, { mult: 1 }, 1, 'phys', true);
let best = { cmd: { type: 'attack', target: t.id }, dmg: r0.dmg * r0.hit };
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || !FOES.has(a.target) || c.autoOff?.includes(id) || a.noAuto || !canUse(b, c, id)) continue;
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



export function c7iPlan(b, c, decide) {
if (c.side !== 'ally' || b.c7iInner || c.status?.rift) return null;

const ap = c8aPlan(b, c, decide);
if (ap) return ap;
const w = witchOf(b);
const s = shadeOf(b);
if (!w && !s) return null;
const soon = w ? witchBigBefore(b, c, w) : throwBefore(b, c, s);

if (!b.knowsCh6) {
if (b.c6Naive || !soon) return null;
return c.hp / c.maxHp < AUTO_GUARD.hp && b.rng.chance(AUTO_GUARD.chance) ? { type: 'defend' } : null;
}
let base;
b.c7iInner = true;
try {
base = decide(b, c);
} finally {
b.c7iInner = false;
}
const a = base?.type === 'ability' ? ABILITIES[base.id] : null;
const saving = a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type) && b.allies.some((x) => !x.fled && (!x.alive || x.hp / x.maxHp < 0.35));

if (s && soon && !b.c7iNoGuardAim) return { type: 'defend' };
if (saving) return base;
if (w) {
if (soon && !b.c6NoGuard) return { type: 'defend' };

const th = thornOf(b);
if (th?.alive && !w.c7mal.dragon && !b.c7iNoThorn) {
if (a?.target !== 'enemies') {
const h = bestHit(b, c, th);
if (h.dmg > 0) return h.cmd;
}
}
return base;
}
return base;
}





export function c7iPub(c, o) {

c8aPub(c, o);
if (c.c7mal) {
const wc = witchConf(c);
o.c7form = c.c7mal.dragon ? 2 : 1;
if (c.c7mal.dragon) {
o.breathLeft = c.c7mal.left;
o.breathEvery = breathEvery(c);
} else {
o.curseLeft = c.c7mal.left;
o.curseEvery = wc.curse.every;
if (c.c7mal.down > 0) o.thornDown = c.c7mal.down;
o.cut = wc.thorn.cut;
}
}
if (isThorn(c)) o.c7thorn = 1;
if (c.c7shade) {
o.aimLeft = c.c7shade.left;
o.aimEvery = aimEvery(c);
o.aims = c.c7shade.aims.slice();
o.aimLead = c.c7shade.lead;
if (c.c7shade.daze) o.daze = 1;
if (shadeP2(c)) o.p2 = 1;
}
}
