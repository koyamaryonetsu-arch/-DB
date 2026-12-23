






























import { MONSTERS } from './data/monsters.js?v=bcf5f347c9f8';
import { ABILITIES, ELEMENT_NAMES } from './data/abilities.js?v=bcf5f347c9f8';

import { atbRate } from './battle.js?v=bcf5f347c9f8';


export const ARENA_BIG = new Set(['m_ar1_bomb', 'm_ar2_combo', 'm_ar5_finish', 'm_ar7_rainbow', 'm_ar8_combo', 'm_ar9_fire_blast', 'm_ar9_ice_blast', 'm_ar10_combo', 'm_ar11_blizzard', 'm_ar12_maelstrom', 'm_ar13_storm']);
const confOf = (m) => MONSTERS[m?.species]?.arena || null;
const teamOf = (m) => confOf(m)?.team || null;
const armorConf = (m) => confOf(m)?.armor || null;
const frostConf = (m) => confOf(m)?.frost || null;

export const bubbleConf = (m) => confOf(m)?.bubble || null;

export const rewindConf = (m) => confOf(m)?.rewind || null;
export const warped = (m) => !!rewindConf(m) && m.arWarpAt != null && actsOf(m) - m.arWarpAt < (rewindConf(m).open ?? 3);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || a.effect : a?.effect || {});
const actsOf = (m) => Object.values(m.used || {}).reduce((s, n) => s + n, 0);

export function teamMembers(b, m) {
const team = teamOf(m);
return team ? b.enemies.filter((e) => teamOf(e) === team) : [];
}
export const teamAlive = (b, m) => teamMembers(b, m).filter((e) => e.alive);



export function setupArena(b) {
for (const e of b.enemies) {
if (armorConf(e) && !e.arArmor) wearArmor(b, e, null);
if (frostConf(e) && e.arFrozen === undefined) freeze(b, e, null);
if (bubbleConf(e) && e.arBubble === undefined) wearBubbles(b, e, null);
}
}


export function arenaCond(b, m, cond) {
if (cond === 'arTeam2') return teamAlive(b, m).length >= 2;
if (cond === 'arNoArmor') {
const conf = armorConf(m);
return !!conf && !m.arArmor && actsOf(m) - (m.arBreakAt ?? -99) >= (conf.wait ?? 2);
}
if (cond === 'arArmored') return !!m.arArmor;

if (cond === 'arFrozen') return !!frostConf(m) && !!m.arFrozen;
if (cond === 'arThawWait') {
const conf = frostConf(m);
return !!conf && !m.arFrozen && actsOf(m) - (m.arThawAt ?? -99) >= (conf.wait ?? 3);
}
if (cond === 'arKingThawed') return !!thawedKing(b, m);

if (cond === 'arBubbled') return !!bubbleConf(m) && m.arBubble > 0;
if (cond === 'arBubbleWait') {
const conf = bubbleConf(m);
return !!conf && !(m.arBubble > 0) && actsOf(m) - (m.arPopAt ?? -99) >= (conf.wait ?? 3);
}

if (cond === 'arCanFlip') return !!rewindConf(m) && m.arMark == null && !warped(m);
if (cond === 'arNoFlip') return !!rewindConf(m) && m.arMark == null;
if (cond === 'arRewindReady') return !!rewindConf(m) && m.arMark != null && actsOf(m) - (m.arMarkAt ?? 0) >= (rewindConf(m).ripe ?? 2);
return null;
}


export function arenaEffect(b, c, a, eff, ev, targets = []) {
switch (eff.type) {
case 'arCombo': combo(b, c, a, eff, ev, targets); return true;
case 'arArmor': {
wearArmor(b, c, ev);
return true;
}
case 'arFreeze': {

const k = frostConf(c) ? c : thawedKing(b, c);
if (k && !k.arFrozen) freeze(b, k, ev, k === c ? null : c);
else ev.lines.push('しかし、何も起こらなかった。');
return true;
}
case 'arBubble': {

if (bubbleConf(c) && c.arBubble < bubbleConf(c).max) wearBubbles(b, c, ev);
else ev.lines.push('しかし、何も起こらなかった。');
return true;
}
case 'arFlip': {

if (!rewindConf(c) || c.arMark != null) {
ev.lines.push('しかし、何も起こらなかった。');
return true;
}
c.arMark = c.hp;
c.arMarkAt = actsOf(c);
ev.lines.push('（砂時計がもどるまでに受けたダメージは、まきもどされてしまう！）');
ev.fx = { type: 'ability', anim: 'buff', actor: c.id, targets: [c.id], side: c.side };
ev.arFlip = c.id;
ev.upd.push(c);
return true;
}
case 'arRewind': {
rewind(b, c, ev);
return true;
}
case 'arSpell': {
const conf = armorConf(c);
const el = c.arArmor || (conf ? b.rng.pick(conf.els) : 'fire');
ev.lines.push(`${ELEMENT_NAMES[el]}の力が、うずをまいた！`);
b.applyAbility(c, { ...a, anim: a.anim, effect: { type: 'magic', element: el, base: eff.base, thr: eff.thr ?? 99 } }, {}, ev, 1, targets);
return true;
}
default: return false;
}
}

function combo(b, c, a, eff, ev, targets) {
const all = teamMembers(b, c);
const alive = all.filter((e) => e.alive);
if (alive.length < 2 || !all.length) {
ev.lines.push('しかし、仲間がいない…。\n合体技の構えが、くずれてしまった！');
ev.arBroken = true;
ev.fx = { type: 'ability', anim: 'none', actor: c.id, targets: [], side: c.side };
return;
}
const k = alive.length / all.length;
if (alive.length < all.length) ev.lines.push(`（${alive.length}人だけの合体技だ！勢いが弱い…！）`);
ev.arCombo = alive.length;
b.applyAbility(c, { ...a, effect: { type: 'phys', mult: (eff.mult ?? 1.5) * k, ignoreDef: eff.ignoreDef || 0 } }, {}, ev, 1, targets);
}


function wearArmor(b, c, ev) {
const conf = armorConf(c);
if (!conf) return;
const pool = conf.els.filter((e) => e !== c.arLast);
const el = b.rng.pick(pool.length ? pool : conf.els);
c.arArmor = el;
c.arLast = el;
const weak = conf.weak?.[el];

c.arBase = c.arBase || { ...c.resist };
c.resist = { ...c.arBase, [el]: Math.min(c.arBase[el] ?? 1, 1) };
if (weak) c.resist[weak] = Math.max(c.arBase[weak] ?? 1, 1);
if (!ev) return;
ev.lines.push(`${c.name}は、${ELEMENT_NAMES[el]}のよろいをまとった！`, `（${ELEMENT_NAMES[el]}の攻撃は、吸い込まれてしまう！${weak ? `${ELEMENT_NAMES[weak]}が弱点だ！` : ''}）`);
ev.fx = { type: 'ability', anim: 'buff', actor: c.id, targets: [c.id], side: c.side, element: el };
ev.arArmor = el;
ev.upd.push(c);
}



function thawedKing(b, m) {
if (!confOf(m)?.frostHelp) return null;
return b.enemies.find((e) => e.alive && e.side === m.side && frostConf(e) && !e.arFrozen) || null;
}

function freeze(b, c, ev, by = null) {
const conf = frostConf(c);
if (!conf) return;
c.arFrozen = true;
c.arMelt = 0;

c.frBase = c.frBase || { ...c.resist };
c.resist = { ...c.frBase, fire: Math.max(c.frBase.fire ?? 1, conf.fireRes ?? 1.5) };
if (!ev) return;
if (by) ev.lines.push(`${by.name}は、${c.name}に、つめたいいきをふきかけた！`);
ev.lines.push(`${c.name}の体が、かちかちに凍りついた！`, '（凍った体には、炎いがいは、ほとんど効かない！炎でとかそう！）');
ev.fx = { type: 'ability', anim: 'guard', actor: (by || c).id, targets: [c.id], side: c.side, element: 'ice' };
ev.arFreeze = c.id;
ev.upd.push(c);
}
function thaw(b, t, ev) {
t.arFrozen = false;
t.arMelt = 0;
t.arThawAt = actsOf(t);
if (t.frBase) t.resist = { ...t.frBase };
ev.postLines = ev.postLines || [];
ev.postLines.push(`${t.name}の氷が、とけた！今が大チャンスだ！`);
if (t.telegraph && ARENA_BIG.has(t.telegraph)) {
t.telegraph = null;
ev.postLines.push('大吹雪の前触れが、止まった！');
}
ev.arThaw = t.id;
ev.upd.push(t);
}

function frostDamage(b, c, t, dmg, info, ev) {
const conf = frostConf(t);
if (!t.arFrozen) return Math.round(dmg * (conf.thawMult ?? 1.3));
if (info?.element === 'fire') {
t.arMelt = (t.arMelt || 0) + dmg;
if (t.arMelt >= t.maxHp * (conf.melt ?? 0.05)) thaw(b, t, ev);
return dmg;
}
const line = `凍った体に、はばまれた…！`;
if (!ev.lines.includes(line)) ev.lines.push(line);
return Math.max(1, Math.round(dmg * (conf.cut ?? 0.35)));
}



function wearBubbles(b, c, ev) {
const conf = bubbleConf(c);
if (!conf) return;
c.arBubble = conf.max ?? 4;
if (!ev) return;
ev.lines.push(`${c.name}の体が、${c.arBubble}つの大きなあわに、包まれた！`, '（あわは、どんな攻撃でも、1回当たると1つはじける！）');
ev.fx = { type: 'ability', anim: 'guard', actor: c.id, targets: [c.id], side: c.side, element: 'water' };
ev.arBubble = c.id;
ev.upd.push(c);
}

function bubbleDamage(b, c, t, dmg, ev) {
const conf = bubbleConf(t);
if (!(t.arBubble > 0)) return Math.round(dmg * (conf.openMult ?? 1.3));
t.arBubble -= 1;
ev.lines.push(t.arBubble > 0 ? `あわが1つはじけて、攻撃を受け止めた！（残りのあわ ${t.arBubble}つ）` : '最後のあわがはじけて、攻撃を受け止めた！');
ev.results = ev.results || [];
ev.results.push({ id: t.id, dmg: 0, pop: true });
if (t.arBubble <= 0) {
t.arPopAt = actsOf(t);
ev.postLines = ev.postLines || [];
ev.postLines.push(`${t.name}のあわのよろいが、全部はじけた！今が大チャンスだ！`);
ev.arPop = t.id;
}
ev.upd.push(t);
return null;
}


function bubbleBig(c, dmg, ev) {
const conf = bubbleConf(c);
const n = Math.max(0, c.arBubble || 0);
if (!ev.arBigNote) {
ev.arBigNote = true;
ev.lines.push(n > 0 ? `（あわが${n}つのこっていて、うずがとても大きい！）` : '（あわが全部はじけていて、うずが小さい！）');
}
return Math.max(1, Math.round(dmg * ((conf.bigBase ?? 0.4) + (conf.bigPer ?? 0.2) * n)));
}



function rewind(b, c, ev) {
if (!rewindConf(c) || c.arMark == null) {
ev.lines.push('しかし、何も起こらなかった。');
return;
}
const back = Math.max(0, Math.min(c.maxHp, c.arMark) - c.hp);
c.arMark = null;
c.arMarkAt = null;
ev.results = ev.results || [];
if (back > 0) {
c.hp += back;
ev.lines.push('時が、まきもどった！', `${c.name}のHPが${back}もどった！`);
ev.results.push({ id: c.id, heal: back });
ev.fx = { type: 'ability', anim: 'heal1', actor: c.id, targets: [c.id], side: c.side };
} else {
c.arWarpAt = actsOf(c);
ev.lines.push('しかし、まきもどす時が、なかった！', `砂時計にひびが入って、時がゆがんだ！今が大チャンスだ！`);
ev.fx = { type: 'ability', anim: 'none', actor: c.id, targets: [], side: c.side };
ev.arWarp = c.id;
}
ev.upd.push(c);
}

function breakArmor(b, t, ev) {
const el = t.arArmor;
t.arArmor = null;
t.arBreakAt = actsOf(t);
if (t.arBase) t.resist = { ...t.arBase };
ev.postLines = ev.postLines || [];
const line = `弱点をついた！${ELEMENT_NAMES[el]}のよろいが、くだけちった！`;
if (!ev.postLines.includes(line)) ev.postLines.push(line);
ev.arBreak = t.id;
ev.upd.push(t);
}



export function arenaDamage(b, c, t, dmg, info, ev) {
if (c && t && c.side !== t.side && bubbleConf(c) && ARENA_BIG.has(ev.ability) && dmg > 0) return bubbleBig(c, dmg, ev);
if (t && c && c.side !== t.side && bubbleConf(t) && t.alive !== false && dmg > 0) return bubbleDamage(b, c, t, dmg, ev);
if (t && c && c.side !== t.side && frostConf(t) && t.alive !== false && dmg > 0) return frostDamage(b, c, t, dmg, info, ev);

if (t && c && c.side !== t.side && warped(t) && dmg > 0) return Math.round(dmg * (rewindConf(t).openMult ?? 1.3));
if (!t?.arArmor || !c || c.side === t.side) return dmg;
const conf = armorConf(t);
const el = info?.element;
if (!conf || !el || el === 'phys') return dmg;
if (el === t.arArmor) {
const heal = Math.max(0, Math.min(t.maxHp - t.hp, Math.round(dmg * (conf.absorb ?? 0.5))));
t.hp += heal;
ev.lines.push(`${ELEMENT_NAMES[el]}のよろいが、${ELEMENT_NAMES[el]}の力を吸い込んだ！`, heal > 0 ? `${t.name}のHPが${heal}回復した！` : `${t.name}はダメージを受けない！`);
ev.results = ev.results || [];
ev.results.push({ id: t.id, heal, absorb: true, element: el });
ev.upd.push(t);
return null;
}
if (el === conf.weak?.[t.arArmor]) {
breakArmor(b, t, ev);
return Math.round(dmg * (conf.weakMult ?? 1.5));
}
return dmg;
}



export function arenaPlan(b, c) {
if (c.side !== 'ally' || !b.knowsArena) return null;

const foes0 = b.aliveEnemies();
if (foes0.length && foes0.every((e) => rewindConf(e) && e.arMark != null)) return { type: 'defend' };
const mine = 100 / atbRate(c);
for (const e of b.aliveEnemies()) {
if (!ARENA_BIG.has(e.telegraph)) continue;
if (teamOf(e) && teamAlive(b, e).length < 2) continue;
if ((100 - e.atb) / atbRate(e) <= mine) return { type: 'defend' };
}
return null;
}


const ARENA_POP_VALUE = 900;

export function arenaAdjust(b, c, opts) {
if (c.side !== 'ally' || !b.knowsArena) return;
const foes = b.aliveEnemies();
if (!foes.some((f) => confOf(f))) return;
for (const o of opts) {
const cmd = o.cmd;
const t = b.get(cmd.target);
const a = cmd.type === 'ability' ? ABILITIES[cmd.id] : null;
const all = a?.target === 'enemies';
const el = a ? prim(a).element : null;
const hit = all ? foes : t ? [t] : [];

for (const f of hit) {
if (!f.arArmor || !el) continue;
const conf = armorConf(f);
if (el === f.arArmor) o.final *= 0.02;
else if (el === conf?.weak?.[f.arArmor]) o.final *= 1.8;
}

for (const f of hit) {
if (!frostConf(f)) continue;
if (f.arFrozen) o.final *= el === 'fire' ? 2.5 : 0.25;
else o.final *= foes.some((x) => confOf(x)?.frostHelp) ? 1.3 : 1.8;
}


for (const f of hit) {
if (!bubbleConf(f)) continue;
if (f.arBubble > 0) {
if (all) o.final *= 1.3;
else o.final = (cmd.type === 'attack' ? 1 : o.mp > 0 ? 0.25 : 0.6) * ARENA_POP_VALUE * Math.min(f.arBubble, prim(a).hits || 1);
} else o.final *= 1.8;
}


for (const f of hit) {
if (!rewindConf(f)) continue;
if (f.arMark != null) o.final *= all ? 0.5 : 0.03;
else if (warped(f)) o.final *= 1.8;
}
if (!t || all) continue;
const tc = confOf(t);

if (tc?.frostHelp) {
const king = foes.find((f) => frostConf(f));
if (king?.arFrozen && el !== 'fire') o.final *= 2.4;
}

if (tc?.team && !tc.lead && teamAlive(b, t).length >= 2) o.final *= 2.4;

if (tc?.twin) {
const p = foes.find((f) => f.species === tc.twin);
if (p) {
const ratio = t.hp / t.maxHp, pr = p.hp / p.maxHp;
o.final *= ratio >= pr ? 1.6 : 0.6;
if (pr > 0.3 && o.score >= t.hp) o.final *= 0.3;
}
}
}
}
