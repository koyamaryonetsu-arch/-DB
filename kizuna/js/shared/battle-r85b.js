






















import { ABILITIES } from './data/abilities.js?v=d0c8a3112ff6';
import { RYU, RYU_SET, R85B_FIRE } from './data/abilities-r85b.js?v=d0c8a3112ff6';
import { mpCost } from './stats.js?v=d0c8a3112ff6';
import { BUFF_ACTS } from './buff-acts.js?v=d0c8a3112ff6';
import { weatherMult, WEATHER_UP } from './battle-weather.js?v=d0c8a3112ff6';
import { CUT_FLOOR } from './battle-r83a.js?v=d0c8a3112ff6';
import { r84bEva } from './battle-r84b.js?v=d0c8a3112ff6';

export const R85B_LINE = ['enjutsushi', 'rekka'];

export const EVA_TOTAL = 0.6;


export function ryuSetOf(id) {
const e = ABILITIES[id]?.effect;
return e?.type === 'r85bRyu' ? RYU_SET[e.set] || [] : [];
}

export function ryuMp(char, id, k) {
const a = ABILITIES[id];
const base = mpCost(char, id);
if (!a || !RYU[k] || a.effect?.twin || !(a.mp > 0)) return base;
return Math.max(base, Math.ceil((RYU[k].mp * base) / a.mp));
}

export const ryuNeedsTarget = (k) => ['enemy', 'group', 'deadAlly'].includes(RYU[k]?.target);

const deadOf = (b, c) => b.sideOf(c, true).filter((x) => !x.alive && !x.fled);
const aliveFoes = (b, c) => b.sideOf(c, false).filter((x) => x.alive && !x.burrow);

export function bigFoe(b, c) {
return aliveFoes(b, c).sort((x, y) => (y.boss ? 1 : 0) - (x.boss ? 1 : 0) || y.hp - x.hp)[0] || null;
}


export function autoRyu(b, c, set) {
if (set.includes('resshin') && deadOf(b, c).length) return 'resshin';
if (aliveFoes(b, c).length >= 3 && set.includes('nadare')) return 'nadare';
if (set.includes('kokuu')) return 'kokuu';
return set.includes('saiha') ? 'saiha' : set[0];
}


function summon(b, c, a, k, cmd, ev, powMult, scale) {
const r = RYU[k];
let effect = r.effect, target = r.target;
const up = (p) => (p.type === 'phys' ? { ...p, mult: p.mult * scale } : p);
effect = effect.type === 'multi' ? { ...effect, parts: effect.parts.map(up) } : up(effect);

let wanted = cmd?.target;
if (effect.type === 'r85bResshin') {
const dead = deadOf(b, c);
if (dead.length) {
if (!dead.some((x) => x.id === wanted)) wanted = dead[0].id;
effect = { type: 'revive', hpRatio: r.effect.hpRatio };
} else {
target = 'allies';
effect = { type: 'heal', base: r.effect.heal, thr: r.effect.thr };
}
} else if (target === 'enemy' || target === 'group') {
const t = b.get(wanted);
if (!t || !t.alive || t.side === c.side) wanted = bigFoe(b, c)?.id;
}
const ab = { ...a, name: `${a.name}（${r.name}）`, anim: r.anim, target, effect, cast: r.line };
const tc = { ...cmd, target: wanted };
ev.lines.push(r.line);
b.applyAbility(c, ab, tc, ev, powMult);
if (ev.fx) ev.fx.ryu = k;
return ev.fx;
}


export const R85B_TYPES = ['r85bRyu', 'r85bHime', 'r85bMadoka', 'r85bRui'];
export function r85bEffect(b, c, a, eff, ev, targets, cmd, powMult = 1) {
switch (eff.type) {
case 'r85bRyu': {
const set = RYU_SET[eff.set] || RYU_SET.four;
let k = cmd?.ryu;
if (!set.includes(k)) k = autoRyu(b, c, set);

const id = cmd?.id;
if (c.side === 'ally' && c.penChar && id && !eff.twin) {
const base = mpCost(c.penChar, id), need = ryuMp(c.penChar, id, k);
if (c.mp < need - base) {
c.mp += base;
ev.lines.push(`しかしMPが足りず、${RYU[k].name}は来てくれなかった…`);
ev.upd.push(c);
return true;
}
c.mp -= need - base;
}
const scale = (eff.pow || 1) * (eff.twin || 1);
const fx1 = summon(b, c, a, k, cmd, ev, powMult, scale);
ev.r85bRyu = [k];
if (eff.twin) {
const pool = RYU_SET.four.filter((x) => x !== k);
const k2 = b.rng.pick(pool);
ev.lines.push(`もう1ぴき、${RYU[k2].name}もやってきた！`);
const fx2 = summon(b, c, a, k2, { ...cmd, target: undefined }, ev, powMult, scale);
ev.r85bRyu.push(k2);

if (fx2 && fx2 !== fx1) ev.r85bTwin = fx2;
if (fx1) ev.fx = fx1;
}
ev.upd.push(c);
return true;
}
case 'r85bMadoka': {
for (const t of targets) {
if (!t.alive) continue;
t.r85bMadoka = { cut: eff.cut ?? 0.25, left: eff.left ?? 3 };
ev.upd.push(t);
}
ev.lines.push('（仲間全員の受けるダメージが、しばらくへる）');
return true;
}
case 'r85bRui': {
for (const t of targets) {
if (!t.alive) continue;
t.r85bRui = { add: eff.add ?? 0.15, left: eff.left ?? 3 };
ev.upd.push(t);
}
ev.lines.push('（仲間全員が、しばらく攻撃をよけやすい）');
return true;
}
case 'r85bHime': {
const t = targets[0];
if (t && t !== c && t.alive) {
c.cover = { target: t.id, left: BUFF_ACTS };
ev.lines.push(`${c.name}は、${t.name}をかばっている！`);
}
b.applyBuff(c, c, { stat: 'def', mult: eff.def ?? 1.4 }, ev, powMult);
ev.r85bHime = { by: c.id, to: t?.id };
ev.upd.push(c);
return true;
}
default: return false;
}
}


export function r85bTurnStart(b, c, ev) {
for (const k of ['r85bMadoka', 'r85bRui']) {
const s = c[k];
if (!s) continue;
s.left--;
if (s.left <= 0) {
delete c[k];
if (c.alive) ev.lines.push(k === 'r85bMadoka' ? `${c.name}を包む炎の結界が、きえた。` : `${c.name}の周りのまぼろしが、きえた。`);
}
ev.upd.push(c);
}
}


export function r85bEva(b, c, t) {
if (!t?.r85bRui || !c || c.side === t.side || b?.cur?.big) return 0;
const now = (t.buffs?.eva?.add || 0) + r84bEva(b, c, t);
return Math.max(0, Math.min(t.r85bRui.add || 0, EVA_TOTAL - now));
}



export function r85bDamage(b, c, t, dmg, info, ev) {
if (!c || !t || c.side === t.side || !(dmg > 0) || info?.element !== 'fire') return dmg;
if (b?.weather?.kind !== 'sun' || !R85B_FIRE.has(ev?.ability)) return dmg;
const now = weatherMult(b, c.side, 'fire');
if (Math.abs(now - WEATHER_UP) < 1e-9) return dmg;
if (!ev.r85bSun) {
ev.r85bSun = true;
ev.lines.push('晴れの空の下で、炎がいっそう強くもえた！');
}
return Math.max(1, Math.round((dmg * WEATHER_UP) / now));
}

export function r85bCut(b, c, t, dmg, info, ev) {
if (!t?.r85bMadoka || !c || c.side === t.side || !(dmg > 0)) return dmg;
info.r85bRaw = dmg;
if (!ev.r85bCutMsg) {
ev.r85bCutMsg = true;
ev.r85bMadokaHit = true;
}
return Math.max(1, Math.round(dmg * (1 - (t.r85bMadoka.cut || 0))));
}

export function r85bFloor(t, dmg, info = {}) {
const raw = info.r85bRaw;
if (!(raw > 0) || !(dmg > 0)) return dmg;
const floor = Math.round(raw * (t?.defending ? CUT_FLOOR.defending : CUT_FLOOR.normal));
return Math.max(dmg, Math.min(raw, floor));
}


export function r85bPub(c) {
if (c.side !== 'ally') return {};
return { r85bMadoka: c.r85bMadoka ? Math.max(0, c.r85bMadoka.left) : 0, r85bRui: c.r85bRui ? Math.max(0, c.r85bRui.left) : 0 };
}



export const R85B_AI = { revive: 0.9, madoka: 0.6, guard: 0.2, mezame: 0.5, rui: 0.3, boss: 0.7, many: 0.6, slow: 0.4, blind: 0.15, hime: 0.25, twin: 0.35 };

export function r85bPlan(b, c, foes, mine, allies, fw) {
if (!foes.length) return null;
const ryus = mine.filter(({ a }) => a.effect?.type === 'r85bRyu');
const hime = mine.find(({ a }) => a.effect?.type === 'r85bHime');
if (!ryus.length && !hime) return null;
const pc = c.penChar || c;

const call = (k, opts = {}) => {
const list = ryus.filter(({ id, a }) => !a.effect.twin && ryuSetOf(id).includes(k) && c.mp >= ryuMp(pc, id, k)).sort((x, y) => (y.a.effect.pow || 1) - (x.a.effect.pow || 1));
return list[0] ? { type: 'ability', id: list[0].id, ryu: k, ...opts } : null;
};
const dead = deadOf(b, c);
const tele = foes.some((f) => f.telegraph);
const boss = foes.find((f) => f.boss);

if (dead.length && b.rng.chance(R85B_AI.revive)) {
const cmd = call('resshin', { target: dead[0].id });
if (cmd) return cmd;
}

if (tele) {
const need = allies.filter((x) => !x.r85bMadoka).length >= Math.ceil(allies.length / 2);
if (need && b.rng.chance(R85B_AI.madoka)) {
const cmd = call('madoka');
if (cmd) return cmd;
}
if (!allies.some((x) => x.r85bRui) && b.rng.chance(R85B_AI.rui)) {
const cmd = call('rui');
if (cmd) return cmd;
}

return null;
}

if (boss && allies.filter((x) => !x.r85bMadoka).length > allies.length / 2 && b.rng.chance(R85B_AI.guard)) {
const cmd = call('madoka');
if (cmd) return cmd;
}

if (hime && boss && !c.cover && c.hp >= c.maxHp * 0.6) {
const weak = allies.filter((x) => x !== c && x.hp < x.maxHp * 0.45).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
if (weak && b.rng.chance(R85B_AI.hime)) return { type: 'ability', id: hime.id, target: weak.id };
}

if (boss) {

if (c.hp < c.maxHp * 0.4) return null;

const mezame = mine.find(({ a }) => a.job === 'rekka' && a.effect?.type === 'multi' && a.effect.parts.some((p) => p.type === 'buff' && p.stats?.includes('def')) && a.target === 'self');
if (mezame && !c.buffs?.def && b.rng.chance(R85B_AI.mezame)) return { type: 'ability', id: mezame.id };
if (b.rng.chance(R85B_AI.boss)) {
const cmd = call('kokuu', { target: boss.id });
if (cmd) return cmd;

const twin = ryus.find(({ a }) => a.effect.twin);
if (twin && b.rng.chance(R85B_AI.twin)) return { type: 'ability', id: twin.id, ryu: 'saiha', target: boss.id };
const cmd2 = call('saiha', { target: boss.id });
if (cmd2) return cmd2;
}
return null;
}

if (foes.length >= 3) {
if (fw?.hard && !foes.some((f) => f.status?.blind) && b.rng.chance(R85B_AI.blind)) {
const cmd = call('setsuna');
if (cmd) return cmd;
}
if (b.rng.chance(R85B_AI.many)) {
const cmd = call('nadare');
if (cmd) return cmd;
}
return null;
}

if (foes.length === 1 && fw?.hard && b.rng.chance(R85B_AI.slow)) {
const cmd = call('homura', { target: foes[0].id });
if (cmd) return cmd;
}
return null;
}
