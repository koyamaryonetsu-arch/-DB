















import { MONSTERS } from './data/monsters.js?v=920969a41edb';
import { ABILITIES } from './data/abilities.js?v=920969a41edb';
import { PHANTOM_STORM, PHANTOM_IGNIA, PHANTOM_MORGANA, PHANTOM_SOLDIER, PHANTOM_FLAME } from './data/monsters-phantom.js?v=920969a41edb';

import { atbRate, pub } from './battle.js?v=920969a41edb';
import { templeEffect } from './battle-temple.js?v=920969a41edb';
import { mirrorPlan } from './battle-ch4.js?v=920969a41edb';
import { bestHit } from './battle-earth.js?v=920969a41edb';
import { actKind, dodgeCmd } from './battle-ch5.js?v=920969a41edb';

export { PHANTOM_STORM, PHANTOM_IGNIA, PHANTOM_MORGANA, PHANTOM_SOLDIER, PHANTOM_FLAME };
export const WALL = 'm_ps_wall';
export const TORNADO = 'm_ps_tornado';
export const TORNADO_CHARGE = 'm_ps_tornado_charge';
export const CALL = 'm_pi_call';
export const INFERNO = 'm_pi_inferno';
export const INFERNO_CHARGE = 'm_pi_inferno_charge';
export const WAVE_CHARGE = 'm_pm_wave_charge';
export const WAVE = 'm_pm_wave';

export const AUTO_GUARD = { hp: 0.8, chance: 0.6, mirror: 0.5 };

const BIG = new Set([TORNADO, INFERNO, WAVE]);

const confOf = (m) => MONSTERS[m?.species]?.castle || null;
const kindOf = (m) => confOf(m)?.kind || null;
const bossOf = (b, kind) => b.enemies.find((e) => e.alive && kindOf(e) === kind && !e.clone) || null;
export const flamesOf = (b) => b.enemies.filter((e) => e.alive && e.species === PHANTOM_FLAME);
const morganas = (b) => b.enemies.filter((e) => kindOf(e) === 'morgana');



const INTRO = {
storm: ['ストルムのまぼろしが、すがたをあらわした…！', '（影の城が写した、前よりも強いまぼろしだ…！）'],
ignia: ['イグニアのまぼろしが、すがたをあらわした…！', '（影の城が写した、前よりも強いまぼろしだ…！）'],
morgana: ['（影の城が写した、前よりも強いまぼろしだ…！）'],
};
export function setupPhantom(b) {
const boss = b.enemies.find((e) => confOf(e));
if (!boss) return;
const conf = confOf(boss);
if (conf.tide) {
b.pmTide = { lv: 0, max: conf.tide.max ?? 6, down: conf.tide.down ?? 2 };
syncTide(b);
}
if (INTRO[conf.kind]) b.emit({ t: 'msg', lines: INTRO[conf.kind].slice(), dur: 1300 });
}


function syncTide(b, ev = null) {
if (!b.pmTide) return;
for (const x of morganas(b)) {
x.tide = b.pmTide.lv;
x.tideMax = b.pmTide.max;
if (ev) ev.upd.push(x);
}
}




export function phantomCond(b, m, cond) {
if (cond === 'psWall') return !m.windWall && !m.telegraph;
if (cond === 'psCalm') return !m.windWall;
if (cond === 'piCall') return flamesOf(b).length < (confOf(m)?.max ?? 3) && b.aliveEnemies().length < 7;
if (cond === 'piFuel') return flamesOf(b).length > 0;
if (cond === 'pmTide') return !!b.pmTide && !m.clone && b.pmTide.lv >= b.pmTide.max && !m.telegraph && !m.waveStage;
return null;
}


export function phantomEffect(b, c, a, eff, ev, targets = []) {
switch (eff.type) {
case 'psWall': wallOn(b, c, ev); return true;
case 'piCall': callFlames(b, c, ev); return true;
case 'piInferno': inferno(b, c, eff, ev); return true;
case 'pmWave': {

templeEffect(b, c, a, { ...eff, type: 'wave' }, ev, targets);
if (b.pmTide) {
b.pmTide.lv = 0;
syncTide(b, ev);
}
ev.pmTide = { lv: 0, full: true };
return true;
}
default: return false;
}
}


function wallOn(b, c, ev) {
const conf = confOf(c)?.wall || {};
c.windWall = { left: conf.acts ?? 2 };
ev.lines.push('（物理の攻撃は、風のかべに跳ね返されそうだ…！呪文なら、届くはず…！）');
ev.fx = { type: 'psWall', anim: 'ps_wall', actor: c.id, targets: [c.id], side: 'enemy' };
ev.psWall = c.id;
ev.warn = true;
ev.upd.push(c);
}


function callFlames(b, c, ev) {
const conf = confOf(c) || {};
const n = Math.min(conf.call ?? 2, (conf.max ?? 3) - flamesOf(b).length, 7 - b.aliveEnemies().length);
if (n <= 0) {
ev.lines.push('しかし、かげ火は来なかった。');
return;
}
const added = b.addEnemies(Array(n).fill(PHANTOM_FLAME));
for (const m of added) m.atb = b.rng.float(10, 40);
ev.joined = (ev.joined || []).concat(added.map(pub));
ev.lines.push(`${MONSTERS[PHANTOM_FLAME].name}が${n}体、現れた！（大炎のときに、吸い込まれてしまう…！）`);
ev.fx = { type: 'piCall', anim: 'pi_call', actor: c.id, targets: added.map((m) => m.id), side: 'enemy' };
ev.piCall = added.map((m) => m.id);
}


function inferno(b, c, eff, ev) {
const conf = confOf(c)?.fuel || {};
const fl = flamesOf(b);
for (const x of fl) vanish(b, x, ev);
const fuel = fl.length;
if (fuel) ev.lines.push(fuel > 1 ? `かげ火のまぼろし${fuel}体が、炎の翼に吸い込まれた！` : 'かげ火のまぼろしが、炎の翼に吸い込まれた！', '大炎の勢いが、ますます強くなった！');
else ev.lines.push('（かげ火がいないので、大炎の勢いは弱い…！）');
const mult = (eff.mult ?? 1.25) * (1 + (conf.per ?? 0.45) * fuel);
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'pi_inferno', actor: c.id, targets: targets.map((t) => t.id), side: 'enemy', element: 'fire' };
for (const t of targets) b.physHit(c, t, { mult, ignoreDef: eff.ignoreDef ?? 0.3, acc: 1.2 }, ev, 'fire');
ev.piInferno = { fuel };
ev.warn = true;
}


function vanish(b, x, ev) {
Object.assign(x, { alive: false, hp: 0, ready: false, queued: false, status: {}, buffs: {}, debuffs: {}, telegraph: null });
b.queue = b.queue.filter((q) => q.id !== x.id);
if (ev) {
(ev.results = ev.results || []).push({ id: x.id, pop: true });
ev.upd.push(x);
}
}



export function phantomTurnStart(b, c, ev, cmd = null) {
if (c.side !== 'enemy') return;
if (c.windWall) {
c.windWall.left--;
if (c.windWall.left <= 0) {
c.windWall = null;
ev.lines.push(`${c.name}の周りの風のかべが、消えた！`);
ev.psWallEnd = c.id;
ev.upd.push(c);
}
}
if (b.pmTide && kindOf(c) === 'morgana' && !c.clone && b.pmTide.lv < b.pmTide.max && !c.telegraph) {
b.pmTide.lv++;
syncTide(b, ev);
const { lv, max } = b.pmTide;
ev.lines.push(lv >= max ? `広間の水かさが、いっぱいになった！（水かさ ${lv}/${max}）` : `広間の水かさが、また上がった…（水かさ ${lv}/${max}）`);
ev.pmTide = { lv, full: lv >= max };
}

if (b.pmTide && kindOf(c) === 'morgana' && !c.clone && b.pmTide.lv >= b.pmTide.max && !c.telegraph && !c.waveStage && cmd?.type !== 'incapacitated') c.telegraph = WAVE_CHARGE;
}



export function phantomDamage(b, c, t, dmg, info, ev) {
if (!c || dmg <= 0 || t.side !== 'enemy' || c.side !== 'ally') return dmg;

if (t.windWall && info.phys && !ev.dual) {
const conf = confOf(t)?.wall || {};
dmg = Math.max(1, Math.round(dmg * (conf.cut ?? 0.15)));
if (!ev.psBounce) {
ev.psBounce = { by: t.id, on: c.id };
ev.lines.push('風のかべに、はばまれた！');
const who = b.get(c.id) || c;
if (who.alive) {
ev.lines.push(`風のかべが、${who.name}を跳ね返した！`);
b.damage(t, who, Math.max(1, Math.round(who.maxHp * (conf.back ?? 0.12))), ev, { element: 'wind' });
}
}
}

if (b.pmTide && ev.veilBreak === t.id && kindOf(t) === 'morgana' && !ev.pmTideDown) {
ev.pmTideDown = true;
const before = b.pmTide.lv;
b.pmTide.lv = Math.max(0, before - b.pmTide.down);
syncTide(b, ev);
if (before > b.pmTide.lv) {
(ev.postLines = ev.postLines || []).push(`水の衣がはじけて、広間の水かさが下がった！（水かさ ${b.pmTide.lv}/${b.pmTide.max}）`);
ev.pmTide = { lv: b.pmTide.lv, down: true };
}
}
return dmg;
}



export function phantomEst(c, t) {
if (!t?.windWall || !c || c.side === t.side) return 1;
return confOf(t)?.wall?.cut ?? 0.15;
}






export function phantomPlan(b, c, decide) {
if (c.side !== 'ally' || b.phInner) return null;
const foes = b.aliveEnemies();
const boss = foes.find((e) => confOf(e) && !e.clone) || foes.find((e) => confOf(e));
if (!boss) return null;
const mine = 100 / atbRate(c);
const big = foes.find((e) => BIG.has(e.telegraph) && (100 - e.atb) / atbRate(e) <= mine);


if (!b.knowsPhantom) {
if (b.phNaive) return null;
if (big && c.hp / c.maxHp < AUTO_GUARD.hp && b.rng.chance(AUTO_GUARD.chance)) return { type: 'defend' };
if (kindOf(boss) === 'morgana' && b.rng.chance(AUTO_GUARD.mirror)) return mirrorPlan(b);
return null;
}

const fl = flamesOf(b).sort((x, y) => x.hp - y.hp);
if (big && !b.phNoGuard) {
if (big.telegraph === INFERNO && fl.length === 1 && !b.phNoFlame) {
const hit = bestHit(b, c, fl[0]);
if (hit && hit.dmg >= fl[0].hp * 0.9) return hit.cmd;
}
return { type: 'defend' };
}
let cmd;
b.phInner = true;
try {
cmd = decide(b, c);
} finally {
b.phInner = false;
}
const kind = actKind(cmd);
const atFoe = cmd && (cmd.type === 'attack' || cmd.type === 'mahouken' || (cmd.type === 'ability' && (kind === 'phys' || kind === 'spell')));

if (boss.windWall && kind === 'phys' && atFoe && !b.phNoWall) {
const t = b.get(cmd.target);
const wide = cmd.type === 'ability' && ['enemies', 'group'].includes(ABILITIES[cmd.id]?.target);
if (!t || t.windWall || wide) {
const other = foes.filter((f) => !f.windWall && !f.clone).sort((x, y) => x.hp - y.hp)[0];
return other ? { type: 'attack', target: other.id } : dodgeCmd(b, c, 'phys');
}
}

if (fl.length && atFoe && !b.phNoFlame) {
const hit = bestHit(b, c, fl[0]);
if (hit) return hit.cmd;
}
return cmd;
}



export function phantomPub(c) {
if (c.side !== 'enemy') return {};
const o = {};
if (kindOf(c) === 'storm') o.windWall = c.windWall ? 1 : 0;
if (c.tide !== undefined) {
o.tide = c.tide;
o.tideMax = c.tideMax;
}
return o;
}
