
















import { MONSTERS } from './data/monsters.js?v=fa5bfdad8296';
import { ITEMS } from './data/items.js?v=fa5bfdad8296';
import { ABILITIES } from './data/abilities.js?v=fa5bfdad8296';
import { DUAL_TECHS } from './data/dual.js?v=fa5bfdad8296';

import { atbRate } from './battle.js?v=fa5bfdad8296';

import { c13bItemCheck, c13bUseItem } from './battle-c13b.js?v=fa5bfdad8296';

import { c13cItemCheck, c13cUseItem } from './battle-c13c.js?v=fa5bfdad8296';

export const MIRROR_ID = 'moon_mirror';
const LETTERS = 'ABCDEFGH';



export function setupMirage(b) {
const groups = new Map();
for (const e of b.enemies) {
if (!MONSTERS[e.species]?.mirage) continue;
if (!groups.has(e.species)) groups.set(e.species, []);
groups.get(e.species).push(e);
}
const list = [...groups.values()].find((g) => g.length >= 2);
if (!list) return;
const conf = MONSTERS[list[0].species].mirage;
const real = b.rng.pick(list);
real.shade = true;
for (const e of list) {
if (e === real) continue;
e.clone = true;
e.atk = Math.round(e.atk * (conf.cloneAtk ?? 0.5));
e.actions = (conf.cloneActions || [{ w: 1, id: 'attack' }]).map((a) => ({ ...a }));
}
b.mirage = {
species: list[0].species, real: real.id, clones: list.filter((e) => e !== real).map((e) => e.id),

cycle: conf.cycle ?? 3, count: 0, mirror: conf.mirror ?? 3, cd: 0, laugh: conf.laugh || [10, 16],
};
if (conf.intro) b.emit({ t: 'msg', lines: conf.intro.slice(), dur: 1500 });
}

const cloneList = (b) => (b.mirage ? b.mirage.clones.map((id) => b.get(id)).filter(Boolean) : []);


function vanish(b, t) {
Object.assign(t, {
alive: false, hp: 0, ready: false, queued: false, defending: false, cover: null,
status: {}, buffs: {}, debuffs: {}, telegraph: null, stance: null, chant: null,
});
b.queue = b.queue.filter((q) => q.id !== t.id);
}



export function mirageHit(b, c, t, ev) {

if (t?.c10oFake && b.c10oHit) return b.c10oHit(c, t, ev);
if (!t?.clone || !t.alive || !b.mirage || !c || c.side === t.side) return false;
vanish(b, t);
ev.lines.push(`まぼろしだった！${t.name}は、すうっと消えた…！`);
(ev.results = ev.results || []).push({ id: t.id, vanish: true });
ev.upd.push(t);
laugh(b, c, ev);
return true;
}


function laugh(b, c, ev) {
const real = b.get(b.mirage.real);

const conf = MONSTERS[b.mirage.species].mirage;
if (conf.heal) return mirageHeal(b, real, conf, ev);

const who = b.get(c.id) || c;
if (!real?.alive || who.side !== 'ally') return;
const [mn, mx] = b.mirage.laugh;
const d = Math.min(who.mp, b.rng.int(mn, mx));
who.mp -= d;
ev.upd.push(who);
const L = ev.laugh || (ev.laugh = {});
L[who.id] = (L[who.id] || 0) + d;
const text = (id, n) => {
const w = b.get(id);
return n > 0 ? `まぼろしの笑い！${w.name}のMPが${n}へった！` : `まぼろしの笑い！…しかし${w.name}のMPは、もうない。`;
};
ev.postLines = ev.postLines || [];
if (!ev.laughAt) {
ev.postLines.push(`どこからか、${MONSTERS[b.mirage.species].laughBy || '笑い声'}がひびく…「フハハハ…！」`);
ev.laughAt = {};
}
if (ev.laughAt[who.id] === undefined) {
ev.laughAt[who.id] = ev.postLines.length;
ev.postLines.push(text(who.id, L[who.id]));
} else ev.postLines[ev.laughAt[who.id]] = text(who.id, L[who.id]);
}



function mirageHeal(b, real, conf, ev) {
if (!real?.alive) return;
const h = Math.min(real.maxHp - real.hp, Math.round(real.maxHp * conf.heal));
real.hp += h;
mirageSync(b, real);
ev.upd.push(real);
ev.mirageHeal = (ev.mirageHeal || 0) + h;
ev.postLines = ev.postLines || [];
const name = MONSTERS[b.mirage.species].name;
const text = ev.mirageHeal > 0 ? `${name}のキズが、${ev.mirageHeal}回復した…！` : `${name}は、キズ一つない…。`;
if (ev.healAt === undefined) {
ev.postLines.push(`どこからか、${conf.laughBy || '笑い声'}がひびく…「ふふふ…」`);
ev.healAt = ev.postLines.length;
ev.postLines.push(text);
} else ev.postLines[ev.healAt] = text;
}


export function mirageVanish(b, t, ev) {
if (!t.clone) return null;
vanish(b, t);
if (ev) ev.upd.push(t);
return [`まぼろしだった！${t.name}は、すうっと消えた…！`];
}


export function mirageDown(b, t, ev) {
if (!b.mirage || t.id !== b.mirage.real) return [];
const gone = cloneList(b).filter((x) => x.alive);
for (const x of gone) {
vanish(b, x);
if (ev) ev.upd.push(x);
}
return gone.length ? [MONSTERS[b.mirage.species].mirage.downMsg || 'まぼろしの分身も、砂になって消えていった…！'] : [];
}


export function mirageSync(b, t) {
if (!t.shade || !b.mirage) return;
for (const x of cloneList(b)) if (x.alive) x.hp = t.hp;
}


export function mirageAction(b, m) {
const M = b.mirage;
if (!M || m.id !== M.real) return null;
const cur = b.cur;
if (M.cd > 0) M.cd--;
if (cur) cur.mirror = M.cd;
const missing = cloneList(b).some((x) => !x.alive);
if (missing) M.count++;

const hint = () => {
if (missing && M.count + 1 >= M.cycle && cur) cur.postLines = (cur.postLines || []).concat(`（${m.name}の周りの空気が、ゆらゆらとゆれ始めた…）`);
};

if (m.dazzled) {
m.dazzled = false;
hint();
return { type: 'ability', id: MONSTERS[m.species].mirage.dazzled || 'm_mirage_dazzled' };
}
if (missing && M.count >= M.cycle) {
M.count = 0;
return { type: 'ability', id: MONSTERS[m.species].mirage.remake };
}
hint();
return null;
}


export function mirageRemake(b, c, ev) {
const M = b.mirage;
if (!M || c.id !== M.real) {
ev.lines.push('しかし、何も起こらなかった…。');
return;
}
const clones = cloneList(b);
for (const x of clones) {
if (x.alive) continue;
Object.assign(x, { alive: true, hp: c.hp, maxHp: c.maxHp, ready: false, queued: false, status: {}, buffs: {}, debuffs: {}, telegraph: null, stance: null, chant: null });
x.atb = b.rng.float(0, 30);
}

const group = [c, ...clones];
const slots = group.map((x) => x.slot).sort((p, q) => p - q);
b.rng.shuffle(group).forEach((x, i) => {
x.slot = slots[i];
x.letter = LETTERS[i];
x.name = x.baseName + x.letter;
});
ev.lines.push(`${MONSTERS[M.species].name}は、まぼろしを作り出した！`, `${group.length}人の${MONSTERS[M.species].name}が、素早く入れ替わった…！`);
ev.fx = { type: 'ability', anim: 'mirage', actor: c.id, targets: group.map((x) => x.id), side: c.side, mirage: true };
ev.warn = true;
for (const x of group) ev.upd.push(x);
}



export function mirrorCheck(b) {
const M = b.mirage;
if (!M) return { ok: false, reason: '今は使えない' };
if (M.cd > 0) return { ok: false, reason: `月の鏡の光が、まだもどっていない…（あと${M.cd}）` };
return { ok: true };
}

export function useMirror(b, c, ev) {
ev.name = ITEMS[MIRROR_ID]?.name || '月の鏡';
ev.lines.push(`${c.name}は、月の鏡を高くかかげた！`);
const M = b.mirage;
if (!M || M.cd > 0) {
ev.lines.push('しかし、鏡の光は、まだ弱い…。');
return;
}
ev.lines.push('月の光が、辺りを照らした…！');
M.cd = M.mirror;
ev.mirror = M.cd;
const gone = cloneList(b).filter((x) => x.alive);
ev.results = ev.results || [];
for (const x of gone) {
vanish(b, x);
ev.upd.push(x);
ev.results.push({ id: x.id, vanish: true });
}
if (gone.length) ev.lines.push(gone.length > 1 ? 'まぼろしの分身が、全て消えた！' : 'まぼろしの分身が消えた！');
else ev.lines.push('…まぼろしは、どこにもいない。');
const real = b.get(M.real);
if (real?.alive) {

real.dazzled = true;
b.queue = b.queue.filter((q) => q.id !== real.id);
real.queued = false;
ev.lines.push(`${real.name}は、まぶしそうに目をおおった！`);
ev.upd.push(real);
}
ev.fx = { type: 'mirror', actor: c.id, targets: [...gone.map((x) => x.id), ...(real?.alive ? [real.id] : [])], side: 'ally' };
}


export function mirrorPlan(b) {
const M = b.mirage;
if (!M || M.cd > 0) return null;
const real = b.get(M.real);
if (!real?.alive || real.dazzled) return null;
return { type: 'item', id: MIRROR_ID };
}


export function equipUseCheck(c, id) {
if (c.acc !== id) return { ok: false, reason: '装備していない' };
if ((c.equipUsed || []).includes(id)) return { ok: false, reason: 'この戦いでは、もう使った' };
return { ok: true };
}

function useEquip(b, c, cmd, ev) {
const it = ITEMS[cmd.id];
const u = it.equipUse;
ev.name = it.name;
ev.lines.push(`${c.name}は${it.name}を使った！`);
if (!equipUseCheck(c, cmd.id).ok) {
ev.lines.push('しかし、何も起こらなかった！');
return;
}
c.equipUsed = [...(c.equipUsed || []), cmd.id];
if (u.msg) ev.lines.push(u.msg);
const targets = b.sideOf(c, true).filter((x) => x.alive);
ev.fx = { type: 'item', actor: c.id, targets: targets.map((x) => x.id), side: 'ally', anim: 'heal1' };
for (const t of targets) {
const d = Math.min(t.maxMp - t.mp, b.rng.int(u.base[0], u.base[1]));
t.mp += d;
ev.lines.push(d > 0 ? `${t.name}のMPが${d}回復した！` : `${t.name}のMPは満タンだ。`);
ev.upd.push(t);
}
ev.upd.push(c);
}



export function ch4ItemCheck(b, c, id) {
if (id === MIRROR_ID) return mirrorCheck(b);
const dawn = c13bItemCheck(b, c, id);
if (dawn) return dawn;
const boots = c13cItemCheck(b, c, id);
if (boots) return boots;
if (ITEMS[id]?.equipUse) return equipUseCheck(c, id);
return null;
}


export function ch4UseItem(b, c, cmd, ev) {
if (c13bUseItem(b, c, cmd, ev)) return true;
if (c13cUseItem(b, c, cmd, ev)) return true;
if (cmd.id === MIRROR_ID) {
useMirror(b, c, ev);
return true;
}
if (ITEMS[cmd.id]?.equipUse) {
useEquip(b, c, cmd, ev);
return true;
}
return false;
}


export function mirrorSnap(b) {
return b.mirage ? { cd: b.mirage.cd, max: b.mirage.mirror } : null;
}



export const BURROW_WARN = 60;



export function hiddenFrom(c, t) {
return (!!t?.burrow || !!t?.status?.rift?.away) && !!c && t.side !== c.side;
}


export function burrowStart(b, c, eff, ev) {

c.burrow = { warnAt: eff.warnAt ?? BURROW_WARN, warned: false, lines: eff.warnLines || null };

c.telegraph = eff.next || null;
c.stance = null;
c.chant = null;

b.queue = b.queue.filter((q) => q.id !== c.id);
ev.forceLast = true;
ev.atbAfter = eff.atbAfter ?? 0;
ev.fx = { ...(ev.fx || {}), type: 'ability', actor: c.id, targets: [c.id], side: c.side, burrow: true };
ev.warn = true;
ev.lines.push(`（${c.name}には、攻撃が届かない…！）`);
ev.upd.push(c);
}


export function burrowWarn(b, pub) {
for (const c of b.combatants) {
if (!c.burrow || c.burrow.warned || !c.alive || c.fled || c.atb < c.burrow.warnAt) continue;
c.burrow.warned = true;
const lines = [...(c.burrow.lines || ['砂がもり上がった…！']), `${c.name}が、今にも飛び出してきそうだ…！`];
const dur = b.pace(500, 380, lines.length, 900);
b.emit({ t: 'msg', id: c.id, lines, upd: [pub(c)], fx: { type: 'burrowRise', actor: c.id }, warn: true, dur });
b.lock = Math.max(b.lock, dur);
}
}


export function burrowSurface(b, m) {
if (!m.burrow) return;
m.burrow = null;
if (b.cur) b.cur.upd.push(m);
}


function aimsAtFoes(cmd) {
if (['attack', 'mahouken'].includes(cmd.type)) return true;
if (cmd.type === 'ability') return ['enemy', 'group', 'enemies'].includes(ABILITIES[cmd.id]?.target);
if (cmd.type === 'dual') return ['enemy', 'group', 'enemies'].includes(DUAL_TECHS[cmd.id]?.target);
return false;
}



export function burrowBlock(b, c, cmd, ev) {
if (c.side !== 'ally' || !cmd || cmd.confused) return false;
const foes = b.enemies.filter((e) => e.alive);
if (!foes.length || !foes.every((e) => e.burrow) || !aimsAtFoes(cmd)) return false;
ev.lines.push(`しかし、${foes[0].name}は砂の中にもぐっている！`, `${c.name}は、ねらいをつけられない…！`);
ev.fx = { type: 'burrowMiss', actor: c.id, side: 'ally' };
return true;
}



export function burrowPlan(b, c, foes) {
const hidden = b.enemies.filter((e) => e.alive && e.burrow);
if (!hidden.length) return null;
if (b.knowsBurrow) {

const mine = 100 / atbRate(c);
if (hidden.some((e) => e.burrow.warned || (100 - e.atb) / atbRate(e) <= mine)) return { type: 'defend' };
}
if (b.ignoreBurrow && !foes.length) return { type: 'attack', target: hidden[0].id };
return null;
}
