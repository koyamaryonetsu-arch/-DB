





















import { JOBS } from './data/jobs.js?v=fa5bfdad8296';

import { CUT_FLOOR } from './battle-r83a.js?v=fa5bfdad8296';

export const ONI_STEP = 0.15;
export const ONI_DRAIN = 0.06;
export const ONI_SAFE = 0.15;
export const WEAK_AT = 0.3;
export const SELF_SAFE = 0.2;

export const GHOST_RACES = ['spirit', 'undead', 'demon'];
const BAD = ['poison', 'sleep', 'paralyze', 'confuse', 'blind', 'silence'];

const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || a.effect : a?.effect || {});
const partsOf = (a) => (a?.effect?.type === 'multi' ? a.effect.parts || [] : [a?.effect || {}]);

export const R83B_LINE = ['elem_teacher', 'nube', 'jigoku_sensei'];
export const protectRate = (c) => (c?.side === 'ally' ? JOBS[c.job]?.passive?.protect || 0 : 0);



export const oniMaxOf = (c) => Math.max(JOBS[c?.job]?.passive?.oniMax || 0, c?.oni?.max || 0, ONI_STEP);
const maxSteps = (c) => Math.max(1, Math.round(oniMaxOf(c) / ONI_STEP));

export function oniPct(c) {
if (c?.side !== 'ally' || !c.oni) return 0;
if (c.oni.awake > 0) return oniMaxOf(c);
return Math.min(oniMaxOf(c), c.oni.lv * ONI_STEP);
}
const pctText = (c) => `${Math.round(oniPct(c) * 100)}%`;

function seal(c, ev, line) {
if (!c.oni) return false;
delete c.oni;
ev.lines.push(line || `${c.name}は、鬼の手を封印しなおした。`);
ev.oniOff = c.id;
ev.upd.push(c);
return true;
}


export function r83bTurnStart(b, c, ev) {
if (c?.side !== 'ally') return;

if (c.teShield) {
if (c.cover === c.teShield.cover) c.cover = null;
delete c.teShield;
ev.upd.push(c);
}
if (!c.oni || !c.alive) return;
if (c.oni.awake > 0) {
c.oni.awake--;
c.oni.lv = maxSteps(c);
ev.lines.push(c.oni.awake > 0 ? `${c.name}の鬼の手が、真っ赤に燃えている！（残り${c.oni.awake + 1}回）` : `${c.name}の鬼の手が、真っ赤に燃えている！（最後の1回）`);
ev.oniUp = c.id;
ev.upd.push(c);
return;
}

if (c.hp <= c.maxHp * ONI_SAFE) {
seal(c, ev, `${c.name}の鬼の手が、封印にもどった！（HPが危ない）`);
return;
}
c.oni.lv = Math.min(maxSteps(c), c.oni.lv + 1);
const d = Math.min(c.hp - 1, Math.max(1, Math.round(c.maxHp * ONI_DRAIN)));
ev.lines.push(`${c.name}の鬼の手の力が上がった！（物理の攻撃+${pctText(c)}）`);
if (d > 0) {
c.hp -= d;
ev.lines.push(`${c.name}は、鬼の手に力を座れて、HPが${d}へった。`);
(ev.results = ev.results || []).push({ id: c.id, dmg: d, oni: true });
}
ev.oniUp = c.id;
ev.upd.push(c);
}



export function r83bEffect(b, c, a, eff, ev, targets) {
switch (eff.type) {
case 'oniHand': {
if (c.side !== 'ally') return true;
if (c.oni) {
seal(c, ev);
return true;
}
c.oni = { lv: 1, awake: 0, max: eff.max || 0.6 };
ev.lines.push(`鬼の手の封印がとけた！（物理の攻撃+${pctText(c)}。番ごとに強くなるが、HPがへっていく）`);
ev.oniOn = c.id;
ev.upd.push(c);
return true;
}
case 'oniAwake': {
if (c.side !== 'ally') return true;
if (!c.oni) c.oni = { lv: 1, awake: 0, max: 0.6 };
c.oni.awake = eff.turns || 3;
c.oni.lv = maxSteps(c);
ev.lines.push(`鬼の手が目覚めた！（${c.oni.awake}回の番の間、物理の攻撃+${pctText(c)}で、HPがへらない）`);
ev.oniOn = c.id;
ev.upd.push(c);
return true;
}
case 'oniSeal': {
if (c.side === 'ally') seal(c, ev, `${c.name}の鬼の手は、力を出しきって、封印にもどった。`);
return true;
}
case 'teShield': {
c.cover = { target: 'all', left: 1 };
if (c.side === 'ally') c.teShield = { take: eff.take ?? 0.6, cover: c.cover };
ev.lines.push(`${c.name}は、仲間全員の前に立ちはだかった！（次の番まで、みんなをかばう）`);
ev.upd.push(c);
return true;
}
case 'teKoe': {
c.koeGrit = Math.max(c.koeGrit || 0, eff.grit || 0.6);
ev.lines.push(`${c.name}は、HPが少ないほど力がわいてくる！`);
ev.upd.push(c);
return true;
}
default: return false;
}
}



export function r83bPhysMult(c) {
if (c?.side !== 'ally') return 1;
let m = 1 + oniPct(c);
if (c.koeGrit && c.maxHp > 0) m *= 1 + c.koeGrit * Math.min(1, Math.max(0, 1 - c.hp / c.maxHp));
return m;
}

export function r83bMagicMult(c, t, eff = {}) {
return eff.vsRace?.[t?.race] || 1;
}


function protector(b, t, dmg) {
return b.allies.find((x) => x !== t && x.alive && !x.fled && protectRate(x) > 0
&& !x.status.sleep && !x.status.paralyze && !x.status.confuse && !x.status.rift
&& x.hp > x.maxHp * SELF_SAFE && !(dmg >= x.hp)) || null;
}
const weak = (t) => t?.side === 'ally' && t.alive && t.maxHp > 0 && t.hp <= t.maxHp * WEAK_AT;


export function r83bCover(b, c, t) {
if (c?.side !== 'enemy' || !weak(t)) return t;
const x = protector(b, t);
if (!x || !b.rng.chance(protectRate(x))) return t;
if (b.cur) {
b.cur.coverMsg = `${x.name}先生が、${t.name}をかばった！`;
b.cur.r83bCover = { by: x.id, to: t.id };
}
return x;
}


export function r83bDamage(b, c, t, dmg, info, ev) {
if (c?.side !== 'enemy' || t?.side !== 'ally' || !(dmg > 0)) return dmg;

if (!info.r83bCovered && !ev.r83bAll && (ev.fx?.targets?.length || 0) > 1 && weak(t)) {
const x = protector(b, t, dmg);
if (x && b.rng.chance(protectRate(x))) {
ev.r83bAll = true;
ev.lines.push(`${x.name}先生が、${t.name}をかばった！`);
ev.r83bCover = { by: x.id, to: t.id };
b.damage(c, x, dmg, ev, { ...info, r83bCovered: true });
return null;
}
}

if (t.teShield) info.r83bRaw = dmg;
return dmg;
}



export function r83bShieldCut(t, dmg, info = {}) {
if (!t?.teShield || !(dmg > 0) || !(info.r83bRaw > 0)) return dmg;
const floor = Math.round(info.r83bRaw * (t.defending ? CUT_FLOOR.defending : CUT_FLOOR.normal));
return Math.max(1, Math.min(dmg, Math.max(Math.round(dmg * (t.teShield.take ?? 0.6)), floor)));
}



export function r83bPub(c) {
if (c.side !== 'ally') return {};
return { oni: c.oni ? Math.round(oniPct(c) * 100) : 0, oniAwake: c.oni?.awake || 0, teShield: !!c.teShield };
}






export function r83bSeal(b, c, mine) {
if (c?.side !== 'ally' || !c.oni || c.oni.awake > 0 || !(c.maxHp > 0) || c.hp / c.maxHp >= 0.4) return null;
const hand = mine.find(({ a }) => a.effect?.type === 'oniHand');
return hand ? { type: 'ability', id: hand.id } : null;
}


export function r83bPlan(b, c, foes, mine, allies, hard = false) {
if (!foes.length || c?.side !== 'ally') return null;

mine = mine.filter(({ a }) => R83B_LINE.includes(a.job));
if (!mine.length) return null;
const has = (type) => mine.filter(({ a }) => partsOf(a).some((p) => p.type === type));
const hp = c.maxHp > 0 ? c.hp / c.maxHp : 1;
const hand = has('oniHand');

const sealCmd = r83bSeal(b, c, mine);
if (sealCmd) return sealCmd;

const kannon = mine.filter(({ a }) => a.target === 'allies' && a.effect?.type === 'cure');
if (kannon.length) {
const sick = allies.filter((x) => BAD.some((s) => x.status?.[s]));
if (sick.length && b.rng.chance(sick.length >= 2 ? 0.9 : 0.6)) return { type: 'ability', id: kannon[0].id };
}

if (hand.length && !c.oni && (b.boss || hard) && hp >= 0.6 && b.rng.chance(0.7)) return { type: 'ability', id: hand[0].id };

const awake = has('oniAwake');
if (awake.length && c.oni && !(c.oni.awake > 0) && (b.boss || hard) && hp < 0.7 && b.rng.chance(0.5)) return { type: 'ability', id: awake[0].id };

const maxOut = has('oniSeal');
if (maxOut.length && c.oni && (c.oni.awake === 1 || (!(c.oni.awake > 0) && oniPct(c) >= oniMaxOf(c) - 1e-9 && hp < 0.55)) && b.rng.chance(0.7)) {
return { type: 'ability', id: maxOut[0].id, target: foes[0].id };
}

const ghosts = foes.filter((f) => GHOST_RACES.includes(f.race));

const strong = ghosts.length ? mine.filter(({ a }) => ['enemy', 'enemies'].includes(a.target) && GHOST_RACES.some((r) => prim(a).vsRace?.[r] > 1 || (prim(a).idn?.scene === 'race' && prim(a).idn.races?.includes(r)))) : [];
if (strong.length && b.rng.chance(0.75)) {
const t = ghosts.slice().sort((x, y) => x.hp - y.hp)[0];
const est = ({ a }) => {
const e = prim(a);
const list = a.target === 'enemies' ? foes : [t];
let s = 0;
for (const f of list) {
s += e.type === 'magic' ? b.calcMagic(c, f, e, 1, true).dmg * r83bMagicMult(c, f, e) : b.calcPhys(c, f, e, 1, e.element || 'phys', true).dmg * (e.hits || 1);
}
return s;
};
const best = strong.map((x) => ({ ...x, d: est(x) })).sort((x, y) => y.d - x.d)[0];
if (best.d > 0) return { type: 'ability', id: best.id, target: t.id };
}
return null;
}
