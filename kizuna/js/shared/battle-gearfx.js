








import { hitLead } from './battle-hits.js?v=fa5bfdad8296';
import { ABILITIES } from './data/abilities.js?v=fa5bfdad8296';
import { ITEMS } from './data/items.js?v=fa5bfdad8296';
import { gearFxTotals, gearUses, fxPower } from './data/gear-fx.js?v=fa5bfdad8296';

import { r88Actor, orbMods, onceBlock, useHpCost, useAbilityOf, useWet } from './battle-r88.js?v=fa5bfdad8296';
import { r88dqAtkMult } from './battle-r88-dq.js?v=fa5bfdad8296'; // 第88回 G15班

import { r88AfterUse } from './battle-r88.js?v=fa5bfdad8296';

import { r88g19AfterUse } from './battle-r88-g19.js?v=fa5bfdad8296';

export const GEAR_USE_PREFIX = 'gear:';


export function gearFxActor(char) {
const t = gearFxTotals(char);
const fx = Object.entries(t).map(([k, v]) => ({ kind: k, v, ...fxPower(k, v) }));
const ev = fx.find((x) => x.kind === 'evade');
return { gearFx: fx.length ? fx : null, gearUses: gearUses(char), ...(ev ? { gearEva: ev.eva } : {}), ...r88Actor(char) };
}
const fxOf = (c, kind) => (c?.side === 'ally' && Array.isArray(c.gearFx) ? c.gearFx.find((x) => x.kind === kind) : null);
const fxAll = (c, pred) => (c?.side === 'ally' && Array.isArray(c.gearFx) ? c.gearFx.filter(pred) : []);


export function attackMods(c, t) {
let element = 'phys', mult = 1;
const el = fxAll(c, (x) => x.el && x.kind.startsWith('el_')).sort((a, b) => b.v - a.v)[0];
if (el) { element = el.el; mult *= el.mult; }
else {

const o = orbMods(c);
if (o) { element = o.element; mult *= o.mult; }
}
for (const s of fxAll(c, (x) => x.race && x.kind.startsWith('slay_'))) if (t?.race === s.race) mult *= s.mult;
mult *= r88dqAtkMult(c); // 第88回 G15班: 光魔のつえ（MP）・ブラックロッド（攻撃魔力）
return { element, mult };
}



export function atkWkOf(c) {
const el = fxAll(c, (x) => x.el && x.kind.startsWith('el_')).sort((a, b) => b.v - a.v)[0]?.el || orbMods(c)?.element || null;
let slay = null;
for (const s of fxAll(c, (x) => x.race && x.kind.startsWith('slay_'))) (slay = slay || {})[s.race] = (slay[s.race] || 1) * s.mult;
if (!el && !slay) return undefined;
return { ...(el ? { el } : {}), ...(slay ? { slay } : {}) };
}


export function gearAfterAttack(b, c, t, dmg, ev, single = true) {
if (!c?.gearFx || !c.alive) return;
let total = dmg || 0;
const ch = fxOf(c, 'chase');
if (single && ch && t?.alive && b.rng.chance(ch.chance)) {
hitLead(ev); // 第134回 B1: 追撃！の 行も その 1回の 文（同じ 敵への 2回を まとめる。battle-hits.js）
ev.lines.push(`${c.name}の追撃！`);
const m = attackMods(c, t);
total += b.physHit(c, t, { mult: ch.mult * m.mult }, ev, m.element) || 0;
}

if (t?.alive && total > 0) {
for (const st of ['poison', 'sleep', 'paralyze']) {
const f = fxOf(c, st);
if (f) b.tryStatus(c, t, { status: st, chance: f.chance, turns: [2, 3] }, ev, 1);
}
}
const dr = fxOf(c, 'drain');
if (dr && total > 0 && c.hp < c.maxHp) {
const n = Math.min(c.maxHp - c.hp, Math.max(1, Math.round(total * dr.rate)));
c.hp += n;
ev.lines.push(`${c.name}のHPが${n}回復した！`);
if (!ev.upd.includes(c)) ev.upd.push(c);
}
const mp = fxOf(c, 'mana');
if (mp && total > 0 && c.mp < c.maxMp) {
const n = Math.min(c.maxMp - c.mp, mp.mp);
c.mp += n;
ev.lines.push(`${c.name}のMPが${n}回復した！`);
if (!ev.upd.includes(c)) ev.upd.push(c);
}
}


export function gearRegen(b, c, ev) {
if (!c?.alive) return;
const r = fxOf(c, 'regen');
const m = fxOf(c, 'mpregen');
if (r && c.hp < c.maxHp) c.hp = Math.min(c.maxHp, c.hp + Math.max(1, Math.round(c.maxHp * r.rate)));
if (m && c.mp < c.maxMp) c.mp = Math.min(c.maxMp, c.mp + m.mp);
if ((r || m) && !ev.upd.includes(c)) ev.upd.push(c);
}


export function gearCounterNote(b, c, t, ev) {
const k = fxOf(t, 'counter');
if (!k || c.side === t.side || !t.alive) return;
if ((ev.counters || []).some((x) => x.by === t.id && x.on === c.id)) return;
if (!b.rng.chance(k.chance)) return;
ev.counters = ev.counters || [];
ev.counters.push({ by: t.id, on: c.id, gear: k.mult });
}


export function gearUseOf(c, id) {
if (typeof id !== 'string' || !id.startsWith(GEAR_USE_PREFIX)) return null;
const slot = id.slice(GEAR_USE_PREFIX.length);
return (c?.gearUses || []).find((x) => x.slot === slot) || null;
}
export function gearUseCheck(b, c, id) {
if (typeof id !== 'string' || !id.startsWith(GEAR_USE_PREFIX)) return null;
const u = gearUseOf(c, id);
if (!u || !ABILITIES[useAbilityOf(b, c, u)]) return { ok: false, reason: '使えない' };
const once = onceBlock(u); // 第88回: 1つの 戦いで その 品 1回
if (once) return { ok: false, reason: once };
const a = ABILITIES[useAbilityOf(b, c, u)]; // G9班: 天候棒は 天気で かわる
if (b.noSpells && (a.kind === 'spell' || a.spellLike)) return { ok: false, reason: '呪文の力が吸い込まれる' };
return { ok: true };
}
export function gearUse(b, c, cmd, ev) {
const u = gearUseOf(c, cmd.id);
if (!u) return false;
const abId = useAbilityOf(b, c, u); // G9班: 天候棒は 天気で かわる（shared/battle-r88.js）
const a = ABILITIES[abId];
ev.name = a?.name || '';
ev.lines.push(`${c.name}は${ITEMS[u.id]?.name || '装備'}をかかげた！`);
if (!a || onceBlock(u)) {
ev.lines.push('しかし、何も起こらなかった！');
return true;
}
if (useWet(b, c, u, ev)) return true; // G14班: 発火布の手ぶくろは 雨だと しめって 火が 出ない（1回は へらない）

if (u.once) {
u.used = true;
if (u.group) for (const x of c.gearUses || []) if (x.group === u.group) x.used = true; // G12班: もしもボックス（えらんで 使う 品）
if (!ev.upd.includes(c)) ev.upd.push(c);
}
if (c.status?.silence && (a.kind === 'spell' || a.spellLike)) {
ev.lines.push('しかし呪文はふうじこめられている！');
ev.fx = { type: 'fizzle', actor: c.id };
return true;
}
ev.ability = abId;

const target = a.target === 'ally' ? (b.sideOf(c, true).filter((x) => x.alive && x !== c).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]?.id ?? c.id) : a.target === 'enemy' || a.target === 'group' ? b.aliveEnemies()[0]?.id : undefined;
const sub = { type: 'ability', id: abId, target };
const targets = b.targetsFor(c, a, sub);

ev.lines.push(...(a.useSay ? a.useSay.replace(/\{a\}/g, c.name).split('\n') : [`${a.name}の力が、放たれた！`]));
b.applyAbility(c, a, sub, ev, 1, targets);
useHpCost(c, u, ev); // 第88回 G2班: 使うと HPが 少し へる 品（雷神）
r88AfterUse(b, c, a, ev); // 第88回 G13班: スーパースター
r88g19AfterUse(b, c, a, ev); // 第88回 G19班: 変装のマスク（次に 受ける 1回の 攻撃を かわす）
return true;
}
