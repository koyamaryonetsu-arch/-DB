















import { MONSTERS } from './data/monsters.js?v=9507974a6014';
import { ABILITIES, ELEMENT_NAMES } from './data/abilities.js?v=9507974a6014';

import { SONG_FLAGS } from './maps/ch4.js?v=9507974a6014';
import { decideAlly } from './ai.js?v=9507974a6014';

import { atbRate, pub } from './battle.js?v=9507974a6014';
import { mirageSync } from './battle-ch4.js?v=9507974a6014';

export const UTSUSHIMI = 'utsushimi';
export const PRISON = 'water_prison';
export const WAVE = 'm_big_wave';

export const MIRROR_RATE = { hp: 1.05, atk: 0.85, dfn: 0.9, mag: 0.85, heal: 0.75, agi: 0.95 };

export const REFLECT_MULT = 0.5;
export const REFLECT_CAP = 0.3;

export const SONG = { waves: 1, cut: 0.5 };

const MIRROR_SKIP = new Set(['escape', 'banish', 'destroy', 'revive', 'reviveAll', 'goldThrow', 'steal', 'scan', 'allMp', 'random', 'callHelp', 'stance', 'hurt', 'overtime', 'mahouken', 'flee']);

MIRROR_SKIP.add('r88mTenchi');

const isSpell = (a) => !!a && (a.kind === 'spell' || !!a.spellLike);
const foeKinds = new Set(['enemy', 'group', 'enemies']);

function endTurn(b, c, ev) {
b.queue = b.queue.filter((q) => q.id !== c.id);
ev.forceLast = true;
ev.atbAfter = 0;
}


export function setupTemple(b, opts = {}) {
if (b.enemies.some((e) => e.species === UTSUSHIMI && !e.mirrorOf)) setupUtsushimi(b);

for (const e of b.enemies) {
if (!MONSTERS[e.species]?.veil) continue;
e.veil = true;
e.veilGone = 0;
}

if (b.enemies.some((e) => e.species === 'morgana_true')) {
const song = opts.song !== undefined ? !!opts.song : heardSongs(opts.allies);
if (song) {
b.song = { left: SONG.waves, cut: SONG.cut, now: false };
b.emit({ t: 'msg', lines: ['水の守りの歌が、みんなを包んでいる…', '（大波の勢いが、和らぎそうだ）'], fx: { type: 'song' }, dur: 1800 });
}
}
}


export function heardSongs(allies = []) {
return allies.some((a) => {
const f = a?.char?.flags;
return a.kind !== 'guest' && !a.char?.species && f && SONG_FLAGS.every((k) => f[k]);
});
}



export function setupUtsushimi(b) {
const marks = b.combatants.filter((x) => x.side === 'enemy' && x.species === UTSUSHIMI && !x.mirrorOf);
b.combatants = b.combatants.filter((x) => !marks.includes(x));
for (const a of b.allies) {
const e = mirrorCopy(a);
e.id = 'e' + (b.nextId++);
e.slot = b.combatants.filter((x) => x.side === 'enemy').length;
b.combatants.push(e);
}
}


export function mirrorSkillOk(id) {
const a = ABILITIES[id];
if (!a || a.hidden) return false;
const effs = a.effect?.type === 'multi' ? a.effect.parts || [] : [a.effect || {}];
return effs.every((e) => !MIRROR_SKIP.has(e.type));
}

const R = (v, k) => Math.max(1, Math.round((v || 0) * k));


export function mirrorCopy(a) {
const K = MIRROR_RATE;
const maxHp = R(a.maxHp, K.hp);
const name = `${a.name}のうつし身`;
return {
side: 'enemy', kind: 'monster', species: UTSUSHIMI, mirrorOf: a.id,
name, baseName: name, letter: '',
lv: a.lv, maxHp, hp: maxHp, maxMp: a.maxMp || 0, mp: a.maxMp || 0,
atk: R(a.atk, K.atk), dfn: R(a.dfn, K.dfn), agi: R(a.agi, K.agi), mag: R(a.mag, K.mag), healPow: R(a.healPow, K.heal),
resist: { ...(a.resist || {}) }, race: a.race || 'human', metal: false, flying: false, boss: false,
turns: 1, size: 'm', speed: 1,
actions: [{ w: 1, id: 'attack' }], used: {}, recent: [],
abilities: (a.abilities || []).filter(mirrorSkillOk),
tactics: a.tactics && a.tactics !== 'manual' ? a.tactics : 'balanced',
autoOff: (a.autoOff || []).slice(),
penChar: a.penChar, weaponCat: a.weaponCat, onHit: a.onHit,
look: a.look, job: a.job, eq: a.eq, mon: a.mon,
atb: 0, ready: false, queued: false, buffs: {}, debuffs: {}, status: {},
alive: true, charge: 1, telegraph: null, cover: null,
};
}


function mirrorView(b) {
const v = Object.create(b);
v.aliveAllies = () => b.aliveEnemies();
v.aliveEnemies = () => b.aliveAllies();
Object.defineProperty(v, 'allies', { get: () => b.enemies });
Object.defineProperty(v, 'enemies', { get: () => b.allies });
v.humans = () => [];
for (const k of ['knowsMirage', 'knowsBurrow', 'ignoreBurrow', 'ignoreStance', 'ignoreChant', 'focusBoss', 'knowsTemple', 'templeNaive']) v[k] = false;
return v;
}


export function mirrorDecide(b, m) {
let cmd = null;
try {
cmd = decideAlly(mirrorView(b), m);
} catch {
cmd = null;
}
if (!cmd || !['attack', 'ability', 'defend'].includes(cmd.type)) cmd = { type: 'attack' };
if (cmd.type === 'ability' && !m.abilities.includes(cmd.id)) cmd = { type: 'attack' };
if (cmd.type === 'attack' && !b.get(cmd.target)?.alive) cmd.target = undefined;
return cmd;
}


export function templeAction(b, m) {

if (m.mirrorOf) return mirrorDecide(b, m);

if (m.veilCharge && !m.clone) {
const id = m.veilCharge;
m.veilCharge = null;
syncVeil(b, m);
return { type: 'ability', id };
}

if (m.waveStage && m.telegraph && ABILITIES[m.telegraph]?.effect?.type !== 'wave') {
m.waveStage = 0;
if (b.song?.left > 0) {
b.song.left--;
b.song.now = true;
}
}
return null;
}


export function templeTurnStart(b, c, ev) {
if (b.song) b.song.now = false;
if (c.reflect) {
c.reflect = null;
ev.lines.push(`${c.name}の光が、おさまった。`);
ev.upd.push(c);
}
if (c.side === 'enemy' && !c.clone && MONSTERS[c.species]?.veil && !c.veil) c.veilGone = (c.veilGone || 0) + 1;

if (c.shade) mirageSync(b, c);
}


export function templeCond(b, m, cond) {
if (cond === 'noReflect') return !m.reflect;
if (cond === 'noVeil') {
const conf = MONSTERS[m.species]?.veil;
return !!conf && !m.veil && !m.veilCharge && (m.veilGone || 0) >= (conf.wait ?? 2);
}
if (cond === 'noWave') return !m.telegraph && !m.waveStage;

if (cond === 'noPrison') {
if (b.enemies.some((e) => e.alive && e.species === PRISON)) return false;
return b.aliveAllies().filter((x) => !x.status.prison).length >= 2;
}
return true;
}


export function templeEffect(b, c, a, eff, ev, targets) {
switch (eff.type) {
case 'reflect': {
c.reflect = { kind: eff.kind || 'glow' };
ev.fx = { type: 'reflect', actor: c.id, kind: c.reflect.kind };
ev.warn = true;
ev.lines.push('（今、呪文を唱えると、跳ね返されそうだ…！）');
endTurn(b, c, ev);
ev.upd.push(c);
return true;
}
case 'veilCharge': {
c.veilCharge = eff.next;
syncVeil(b, c, ev);
ev.fx = { type: 'veilCharge', actor: c.id };
ev.warn = true;
ev.lines.push('（次の番に、また水の衣をまとうつもりだ…！）');
endTurn(b, c, ev);
return true;
}
case 'veil': {
c.veil = true;
c.veilGone = 0;
syncVeil(b, c, ev);
ev.fx = { type: 'veil', actor: c.id, on: true, targets: [c.id, ...cloneIds(b, c).filter((id) => b.get(id)?.alive)] };
ev.lines.push('（受けるダメージが半分になり、炎が効かなくなった…！）');
return true;
}
case 'dazzle': {

endTurn(b, c, ev);
return true;
}
case 'wave': {
c.telegraph = eff.next;
c.waveStage = eff.stage || 1;
ev.fx = { type: 'wave', actor: c.id, stage: c.waveStage };
ev.warn = true;
ev.lines.push(c.waveStage >= 2 ? '（次の番に、大波が来る！身を守れ！）' : '（もうすぐ、大きな波が来そうだ…！身を守るじゅんびを！）');
endTurn(b, c, ev);
ev.upd.push(c);
return true;
}
case 'prison': prisonStart(b, c, eff, ev, targets); return true;
default: return false;
}
}


const cloneIds = (b, c) => (b.mirage && b.mirage.real === c.id ? b.mirage.clones.slice() : []);


function syncVeil(b, c, ev = b.cur) {
c.veilShow = c.veilCharge ? 1 : 0;
if (ev) ev.upd.push(c);
for (const id of cloneIds(b, c)) {
const x = b.get(id);
if (!x) continue;
x.veil = c.veil;
x.veilShow = c.veilShow;
if (ev) ev.upd.push(x);
}
}



export function templeDamage(b, c, t, dmg, info, ev) {
if (!c || dmg <= 0) return dmg;

if (b.song?.now && c.side === 'enemy' && t.side === 'ally' && ev.ability === WAVE) {
if (!ev.songLine) {
ev.songLine = true;
ev.lines.push('水の守りの歌が、大波の勢いを和らげた！');
ev.song = true;
if (b.song.left <= 0) (ev.postLines = ev.postLines || []).push('（水の守りの歌は、静かに消えていった…）');
}
return Math.max(1, Math.round(dmg * b.song.cut));
}
if (!t.veil || c.side === t.side) return dmg;
const conf = MONSTERS[t.species]?.veil;
if (!conf) return dmg;
const el = info?.element;
if (el && el === conf.breakBy) {

t.veil = false;
t.veilGone = 0;
syncVeil(b, t, ev);
ev.veilBreak = t.id;
ev.postLines = ev.postLines || [];
if (!ev.postLines.includes('水の衣が、はじけとんだ！')) ev.postLines.push('水の衣が、はじけとんだ！');
return dmg;
}
if (el && (conf.block || []).includes(el)) {
ev.lines.push(`水の衣が、${ELEMENT_NAMES[el] || el}をかき消した！`);
(ev.results = ev.results || []).push({ id: t.id, dmg: 0, miss: true, veil: true });
return null;
}
return Math.max(1, Math.round(dmg * (conf.cut ?? 0.5)));
}


export function templeEst(b, c, t, element) {
if (!t?.veil || !c || c.side === t.side) return 1;
const conf = MONSTERS[t.species]?.veil;
if (!conf) return 1;

if (element && element === conf.breakBy) return b.knowsTemple ? 1.5 : MONSTERS[t.species]?.phantom ? 1.3 : 1;
if (element && (conf.block || []).includes(element)) return 0;
return conf.cut ?? 0.5;
}



export function reflectSpell(b, c, a, cmd, ev, powMult, targets) {
if (c.side !== 'ally' || !isSpell(a) || !foeKinds.has(a.target)) return false;
const back = [];
for (const t of targets) {
if (!t?.alive || t.side === c.side) continue;
if (t.reflect) back.push({ t, why: t.reflect.kind });
else if (MONSTERS[t.species]?.mirrorCopy && !t.clone) {

if (cmd.id && t.lastSpell === cmd.id) back.push({ t, why: 'copy' });
t.lastSpell = cmd.id;
}
}
if (!back.length) return false;
const keep = targets.filter((t) => !back.some((x) => x.t === t));
if (keep.length) b.applyAbility(c, a, cmd, ev, powMult, keep);
const { t: t0, why } = back[0];
ev.lines.push(why === 'copy' ? '鏡写し！呪文は跳ね返された！' : `${t0.name}の${why === 'scale' ? 'うろこ' : '体'}が光り、呪文を跳ね返した！`);
ev.reflected = back.map((x) => x.t.id);
const hit = new Set([...(ev.fx?.targets || []), ...back.map((x) => x.t.id), c.id]);
bounce(b, c, a, ev, powMult);
ev.fx = { ...(ev.fx || {}), type: 'ability', anim: a.anim, actor: c.id, targets: [...hit], side: 'ally', element: a.effect?.element, reflect: t0.id, copy: why === 'copy' };
return true;
}


function bounce(b, c, a, ev, powMult) {
const e = a.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a.effect || {};
if ((e.type === 'magic' || e.type === 'gather') && Array.isArray(e.base)) {
const res = b.calcMagic(c, c, { ...e, type: 'magic', base: e.base.map((v) => Math.max(1, Math.round(v * REFLECT_MULT))) }, powMult);
const dmg = Math.min(res.dmg, Math.max(1, Math.round(c.maxHp * REFLECT_CAP)));
if (res.resisted || dmg <= 0) ev.lines.push(`${c.name}はダメージを受けない！`);
else b.damage(c, c, dmg, ev, { element: e.element });
} else if (e.type === 'status') b.tryStatus(c, c, e, ev, powMult);
else if (e.type === 'debuff') b.applyDebuff(c, c, e, ev, powMult);
else ev.lines.push('しかし、何も起こらなかった。');
ev.upd.push(c);
}


function prisonStart(b, c, eff, ev, targets) {
const free = b.aliveAllies().filter((x) => !x.status.prison);
let t = targets[0];
if (!t || !t.alive || t.side === c.side || t.status.prison) t = free.length ? b.rng.pick(free) : null;
if (!t || free.length < 2) {
ev.lines.push('しかし、水のたまは、はじけて消えた！');
return;
}
const [p] = b.addEnemies([PRISON]);
p.atb = 0;
p.holds = t.id;

p.inside = { name: t.name, look: t.look, job: t.job, eq: t.eq, mon: t.mon };
t.status.prison = { turns: eff.turns || 2, by: p.id };

b.queue = b.queue.filter((q) => q.id !== t.id || q.cmd?.type === 'dual');
if (t.ready || t.queued) {
t.ready = false;
t.queued = false;
t.atb = 0;
}
ev.joined = (ev.joined || []).concat(pub(p));
ev.lines.push(`${t.name}は、水のろうに閉じ込められた！`, '（ろうを攻撃してこわせば、早く助け出せそうだ…！）');
ev.fx = { type: 'prison', actor: c.id, targets: [t.id], prison: p.id };
ev.warn = true;
ev.upd.push(t, p);
}


function vanishPrison(b, p, ev) {
Object.assign(p, { alive: false, hp: 0, ready: false, queued: false, status: {}, buffs: {}, debuffs: {}, telegraph: null });
b.queue = b.queue.filter((q) => q.id !== p.id);
if (ev) {
(ev.results = ev.results || []).push({ id: p.id, pop: true });
ev.upd.push(p);
}
}



export function prisonTurn(b, c, ev) {
const s = c.status.prison;
const bub = !!s.bubble;
ev.name = bub ? 'あわ' : '水のろう';
ev.fx = { type: 'prisonTurn', actor: c.id };
s.turns--;
if (s.turns > 0) {
ev.lines.push(bub ? `${c.name}は、あわの中で、じたばたしている…！` : `${c.name}は、水のろうの中で、もがいている…！`);
return;
}
delete c.status.prison;
const p = b.get(s.by);
if (p?.alive) vanishPrison(b, p, ev);
ev.lines.push(bub ? `あわがはじけて、${c.name}は外に出られた！` : `水のろうがはじけて、${c.name}は外に出られた！`);
ev.atbAfter = 60;
ev.upd.push(c);
}



export function templeKill(b, t, ev) {
if (t.side === 'enemy' && t.species === PRISON) {
const who = b.get(t.holds);
vanishPrison(b, t, ev);
const out = ['水のろうが、こわれた！'];
if (who?.status?.prison) {
delete who.status.prison;
out.push(`${who.name}は、水のろうから助け出された！`);
if (ev) ev.upd.push(who);
}
return out;
}
if (t.side === 'ally' && t.status?.prison) {
const p = b.get(t.status.prison.by);
if (p?.alive) vanishPrison(b, p, ev);
}
return null;
}



export function templePlan(b, c, foes) {
if (c.side !== 'ally' || !b.knowsTemple) return null;
const mine = 100 / atbRate(c);

const wave = b.aliveEnemies().find((e) => e.telegraph === WAVE);
if (wave && (100 - wave.atb) / atbRate(wave) <= mine) return { type: 'defend' };
return null;
}



const hasBolt = (e) => !!e && (e.element === 'bolt' && (e.type === 'phys' || e.type === 'magic' || e.type === 'gather')) || (e?.type === 'multi' && (e.parts || []).some(hasBolt));

export const PHANTOM_BOLT = 0.5;
export function veilBolt(b, c, foes, mine) {
if (c.side !== 'ally') return null;
const v = foes.find((f) => f.veil && !f.clone);
if (!v) return null;
if (!b.knowsTemple && !(MONSTERS[v.species]?.phantom && !b.templeNaive && !b.phNaive && b.rng.chance(PHANTOM_BOLT))) return null;
const bolt = mine.filter(({ a }) => hasBolt(a.effect) && a.effect.type !== 'gather').sort((x, y) => (y.a.mp || 0) - (x.a.mp || 0))[0];
if (!bolt) return null;
return ['enemies', 'allies', 'self'].includes(bolt.a.target) ? { type: 'ability', id: bolt.id } : { type: 'ability', id: bolt.id, target: v.id };
}


export function waveIgnored(b, f) {
return !!b.templeNaive && !!f.waveStage;
}


function spellTargets(b, c, a, target) {
const foes = b.sideOf(c, false).filter((x) => x.alive);
if (a.target === 'enemies') return foes;
const t = b.get(target);
if (!t) return [];
if (a.target === 'group') return foes.filter((x) => x.species === t.species);
return [t];
}



export function templeAdjust(b, c, opts) {
if (c.side !== 'ally' || b.templeNaive) return;
for (const o of opts) {
const cmd = o.cmd;
const t = b.get(cmd.target);
if (b.knowsTemple && t?.species === PRISON && cmd.type !== 'ability') o.final *= 4;
if (cmd.type !== 'ability') continue;
const a = ABILITIES[cmd.id];
if (b.knowsTemple && t?.species === PRISON && a?.target === 'enemy') o.final *= 4;
if (!isSpell(a) || !foeKinds.has(a.target)) continue;
const ts = spellTargets(b, c, a, cmd.target);

if (ts.some((x) => x.reflect)) {
o.final *= 0.05;
o.risky = true;
}

else if (ts.some((x) => MONSTERS[x.species]?.mirrorCopy && !x.clone && x.lastSpell === cmd.id && (b.knowsTemple || MONSTERS[x.species]?.phantom))) o.final *= 0.05;
}
}




export function templePub(c) {
if (c.side !== 'enemy') return {};
const out = { reflect: c.reflect?.kind || null, wave: c.waveStage || 0, veilCharge: !!(c.veilShow || c.veilCharge) };
if (c.veil !== undefined) out.veil = c.veil ? 1 : 0;
if (c.mirrorOf) out.mirror = true;
if (c.inside) out.inside = c.inside;
return out;
}


export function templeSnap(b) {
return b.song ? { song: b.song.left } : null;
}
