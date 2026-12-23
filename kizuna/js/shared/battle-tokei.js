











import { MONSTERS } from './data/monsters.js?v=920969a41edb';
import { ABILITIES } from './data/abilities.js?v=920969a41edb';
import { CARILLON } from './data/monsters-tokei.js?v=920969a41edb';

import { atbRate } from './battle.js?v=920969a41edb';
import { canUse } from './ai.js?v=920969a41edb';

export { CARILLON };
export const BELL = 'm6t_cr_bell';

export const QUIET_AT = 2;


const bellConf = (m) => (m?.c6 || MONSTERS[m?.species]?.ch6)?.bell || null;
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const FOES = new Set(['enemy', 'group', 'enemies']);


export function setupTokei(b, e, lines) {
const bc = bellConf(e);
if (!bc) return;
const max = bc.every ?? 4;
e.bell = { left: max, max, rings: 0 };
lines.push('カリヨンの大きなかねが、カチ…カチ…と、時を刻んでいる…！', `（かねのしるしが${max}つ。全部なくなると、時のかねが鳴るようだ…！）`);
}



export function tokeiTurnStart(b, c, ev, stuck) {
if (!c.bell || c.telegraph) return;
if (c.bell.left <= 1) {
if (!stuck) c.telegraph = BELL;
} else {
c.bell.left--;
const { left, max } = c.bell;
ev.lines.push(left > 1 ? `${c.name}のかねのしるしが、1つへった…（残り${left}/${max}）` : `${c.name}の大きなかねが、ゆらゆらとゆれ始めた…！（残り1/${max}）`);
if (left === 1) ev.lines.push('（次にカリヨンが動くと、時のかねが鳴る…！身を守れ！）');
ev.tkBell = { id: c.id, left, max };
}
ev.upd.push(c);
}


export function tokeiEffect(b, c, a, eff, ev) {
if (eff.type !== 'crBell') return false;
ring(b, c, ev);
return true;
}


function clearTimed(o) {
let n = 0;
for (const [k, v] of Object.entries(o || {})) {
if (v && Number.isFinite(v.left)) {
delete o[k];
n++;
}
}
return n;
}


function ring(b, c, ev) {
const bc = bellConf(c) || {};
let lost = 0;
for (const a of b.allies) {
if (a.fled) continue;
const n = clearTimed(a.buffs);
if (n) {
lost += n;
ev.upd.push(a);
}
}
const fixed = clearTimed(c.debuffs);
ev.lines.push('時のかねの音が、塔じゅうにひびきわたった…！');
if (lost) ev.lines.push('みんなの強くなっていた力が、消えてしまった…！');
if (fixed) ev.lines.push(`${c.name}の弱くなっていた力も、もとにもどった…！`);
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'a6t_bell', actor: c.id, targets: targets.map((t) => t.id), side: 'enemy' };
for (const t of targets) b.physHit(c, t, { mult: bc.mult ?? 1.5, ignoreDef: bc.ignoreDef ?? 0.3, acc: 1.2 }, ev, 'phys');
if (c.bell) {
c.bell.left = c.bell.max;
c.bell.rings++;
(ev.postLines = ev.postLines || []).push(`（かねのしるしが、また${c.bell.max}つになった…）`);
}
ev.tkRing = { id: c.id, lost, fixed };
ev.warn = true;
ev.upd.push(c);
}



export function tokeiQuiet(b) {
return b.enemies.some((e) => e.alive && e.bell && e.bell.left <= QUIET_AT);
}


export function bellBefore(b, c, boss) {
if (!boss?.bell || !boss.alive) return false;
const rb = atbRate(boss);
if (!(rb > 0)) return false;
const mine = 100 / atbRate(c);
const t0 = boss.ready || boss.queued ? 0 : (100 - boss.atb) / rb;
if (t0 > mine) return false;
const acts = 1 + Math.floor((mine - t0) / (100 / rb));
return acts >= boss.bell.left;
}




export function tokeiKnow(b, c, boss, base) {
if (!b.c6NoGuard && bellBefore(b, c, boss)) return { type: 'defend' };
if (!b.c6NoBuff && boss.bell.left >= boss.bell.max - 1) {
const p = buffPlan(b, c, boss);
if (p) return p;
}
return base;
}




export function buffPlan(b, c, boss) {
const allies = b.aliveAllies();
const stats = (e) => e.stats || [e.stat];
let debuff = null;
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || c.autoOff?.includes(id) || a.noAuto || !canUse(b, c, id)) continue;
const e = prim(a);
if (e.type === 'buff' && a.target === 'allies' && stats(e).includes('atk')) {
const lack = allies.filter((x) => !x.buffs.atk);
if (lack.length >= Math.ceil(allies.length / 2)) return { type: 'ability', id };
} else if (e.type === 'debuff' && FOES.has(a.target) && e.stat === 'def' && !debuff) {
if (!boss.debuffs.def) debuff = { type: 'ability', id, target: boss.id };
}
}
return debuff;
}



export function tokeiPub(c, o) {
if (!c.bell) return;
o.bell = c.bell.left;
o.bellMax = c.bell.max;
}
