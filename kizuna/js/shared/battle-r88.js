





import { GEAR_SETS } from './data/gear-sets.js?v=d0c8a3112ff6';
import { fxPower, GEAR_FX } from './data/gear-fx.js?v=d0c8a3112ff6';
import { reachOf, orbOf, wornSetIds, powerTier, addTier } from './gear-r88.js?v=d0c8a3112ff6';
import { ITEMS, baseItemId } from './data/items.js?v=d0c8a3112ff6';

import { BEANS } from './data/items-r88-harrypotter.js?v=d0c8a3112ff6';


export function r88Actor(char) {
const out = {};
const reach = reachOf(char);
if (reach) out.gearReach = reach;
const orb = orbOf(char);
if (orb) out.gearOrb = { el: orb.el, v: orb.v, ...fxPower(`el_${orb.el}`, orb.v) };

const sets = {};
for (const [sid, set] of Object.entries(GEAR_SETS)) {
if (!set.tiers.some((t) => (t.rule || set.rule) === 'party')) continue;
const ids = wornSetIds(char, sid);
if (ids.length) sets[sid] = ids;
}
if (Object.keys(sets).length) out.r88Sets = sets;
if (ITEMS[baseItemId(char?.equip?.acc)]?.beans) out.r88Beans = true; // G13班: 百味ビーンズ（r88BattleStart）
return out;
}


export const reachFor = (c) => (c?.side === 'ally' && c.gearReach) || null;

export const falloffCat = (c, reach) => (reachFor(c) ? (reach === 'group' ? 'whip' : 'boomerang') : c.weaponCat);

export function multiAttackLine(c, reach) {
if (reachFor(c)) return reach === 'enemies' ? `${c.name}の攻撃が、敵全体に届いた！` : `${c.name}の攻撃が、遠くまで届いた！`;
return reach === 'enemies' ? `${c.name}はブーメランを投げた！` : `${c.name}はムチをふるった！`;
}


export function orbMods(c) {
const o = c?.side === 'ally' ? c.gearOrb : null;
return o ? { element: o.el, mult: o.mult || 1 } : null;
}


export function applyPartySets(b) {
const allies = b.combatants.filter((x) => x.side === 'ally' && x.r88Sets);
if (!allies.length) return;
const count = {};
for (const a of allies) for (const [sid, ids] of Object.entries(a.r88Sets)) count[sid] = (count[sid] || 0) + ids.length;
const pw = { add: {}, resist: {}, fx: [] };
for (const [sid, n] of Object.entries(count)) addTier(pw, powerTier(sid, 'party', n));
if (!Object.keys(pw.add).length && !Object.keys(pw.resist).length && !pw.fx.length) return;
for (const c of b.combatants) {
if (c.side !== 'ally' || c.species) continue;
const a = pw.add;
if (a.str) c.atk += a.str;
if (a.def) c.dfn += a.def;
if (a.agi) c.agi += a.agi;
if (a.mag) c.mag += a.mag;
if (a.heal) c.healPow += a.heal;
if (a.hp) { c.maxHp += a.hp; if (c.alive) c.hp += a.hp; }
if (a.mp) { c.maxMp += a.mp; c.mp += a.mp; }
for (const [k, v] of Object.entries(pw.resist)) c.resist[k] = (c.resist[k] ?? 1) * v;
for (const x of pw.fx) {
if (!GEAR_FX[x.k]) continue;
const list = Array.isArray(c.gearFx) ? c.gearFx : (c.gearFx = []);
const now = list.find((e) => e.kind === x.k);
const v = (now?.v || 0) + x.v;
const e = { kind: x.k, v, ...fxPower(x.k, v) };
if (now) Object.assign(now, e);
else list.push(e);
}
c.partySet = true;
}
}


export function onceBlock(u) {
return u?.once && u.used ? 'この戦いでは、もう使った' : null;
}


export function useHpCost(c, u, ev) {
const k = ITEMS[baseItemId(u?.id)]?.use?.hpCost;
if (!k || !c?.alive || c.hp <= 1) return 0;
const d = Math.min(c.hp - 1, Math.max(1, Math.round(c.maxHp * k)));
c.hp -= d;
ev.lines.push(`${ITEMS[u.id]?.name || '装備'}が、${c.name}の力を少し使った…（HP-${d}）`);
if (!ev.upd.includes(c)) ev.upd.push(c);
return d;
}




export function useAbilityOf(b, c, u) {
const w = u?.weather;
const kind = b?.weather?.kind;
return (w && kind && w[kind]) || u?.ability;
}



export function useWet(b, c, u, ev) {
if (!ITEMS[baseItemId(u?.id)]?.use?.wet || b?.weather?.kind !== 'rain') return false;
ev.lines.push('しかし、雨で手袋がしめっていて、火が出ない！');
ev.fx = { type: 'fizzle', actor: c.id };
return true;
}




export function r88Endure(b, t, ev) {
if (!t || t.side !== 'ally' || !t.alive || t.hp > 0 || t.r88Endured || t.fled) return false;
const fx = Array.isArray(t.gearFx) && t.gearFx.some((x) => x.kind === 'endure' && x.v > 0);

const sash = !fx && ITEMS[baseItemId(t.acc)]?.pkSash && t.r88WasFull;
if (!fx && !sash) return false;
t.r88Endured = true;
t.hp = 1;
ev.lines.push(`${t.name}は、倒れそうになった…`, sash ? `${t.name}は、きあいのタスキでもちこたえた！` : `${t.name}は、ふんばった！`);
(ev.results = ev.results || []).push({ id: t.id, heal: 0, endure: true });
if (!ev.upd.includes(t)) ev.upd.push(t);
ev.r88Endure = t.id;
return true;
}



export function r88BattleStart(b) {
const lines = [];
for (const c of b.combatants) {
if (c.side !== 'ally' || !c.r88Beans) continue;
const bean = b.rng.pick(BEANS);
const list = Array.isArray(c.gearFx) ? c.gearFx : (c.gearFx = []);
const now = list.find((e) => e.kind === bean.k);
const v = (now?.v || 0) + bean.v;
const e = { kind: bean.k, v, ...fxPower(bean.k, v) };
if (now) Object.assign(now, e);
else list.push(e);
if (bean.k === 'evade') c.gearEva = e.eva;
c.r88Bean = bean.name;
lines.push(`${c.name}は、百味ビーンズを1つぶ食べた…${bean.name}だ！`, `${c.name}に、${bean.power}がついた！`);
}
if (lines.length) b.emit({ t: 'msg', lines, dur: 1100 });
}


export function r88AfterUse(b, c, a, ev) {
if (!a?.r88Star || !c?.alive) return;
c.r88Star = { left: a.r88Star, fresh: true };
ev.lines.push(`${c.name}は、ぴかぴか光りだした！（${a.r88Star}回の行動の間、状態異常にならない）`);
}

export function r88ActEnd(b, c, ev) {
const s = c?.r88Star;
if (!s) return;
if (s.fresh) { s.fresh = false; return; }
s.left--;
if (s.left > 0 && c.alive) return;
delete c.r88Star;
if (c.alive) ev.lines.push(`${c.name}の光が、きえた。`);
}

export function r88StatusBlock(b, c, t, eff, ev) {
if (t?.r88Star) {
if (!eff?.quiet) ev.lines.push(`${t.name}は、スターの光で跳ね返した！`);
return true;
}
if (eff?.noBoss && t?.boss) {
ev.lines.push(`しかし${t.name}には、乗り移れなかった！`);
return true;
}
return false;
}
