







import { GEAR_SETS, tierRule } from './data/gear-sets.js?v=920969a41edb';
import { ITEMS, baseItemId } from './data/items.js?v=920969a41edb';


export function magNow(c) {
let v = c?.mag || 0;
if (c?.buffs?.mag) v *= c.buffs.mag.mult;
if (c?.debuffs?.mag) v *= c.debuffs.mag.mult;
return v;
}


export function r88frEffect(b, c, a, eff, ev, targets) {
if (eff.kind !== 'tenbin') return false;
for (const t of targets) {
if (!t?.alive || t.fled) continue;
if (t.boss) {
ev.lines.push(`しかし${t.name}は大きすぎて、天秤に乗せられない！`);
continue;
}
const mine = magNow(c), its = magNow(t);
ev.lines.push(`天秤に、${c.name}と${t.name}の魔力がのった…！`);
if (mine > its) {
if (t.side === 'enemy') {
b.queue = b.queue.filter((q) => q.id !== t.id);
t.queued = false;
}
t.atb = 0;
ev.lines.push(`天秤が${c.name}の方へかたむいた！\n${t.name}は、1回動けない！`);
if (!ev.upd.includes(t)) ev.upd.push(t);
} else {
ev.lines.push(`${t.name}の魔力の方が重い…。天秤は、ぴくりとも動かない。`);
}
}
return true;
}



const wornOf = (c, setId) => [c.acc, c.weaponId].filter((id) => id && ITEMS[id] && (ITEMS[baseItemId(id)] || ITEMS[id])?.set === setId).map((id) => baseItemId(id));
export function applyPairSets(b) {
for (const [sid, set] of Object.entries(GEAR_SETS)) {
const tiers = set.tiers.filter((t) => tierRule(set, t) === 'pair');
if (!tiers.length) continue;
const wear = b.combatants.filter((x) => x.side === 'ally' && !x.species && wornOf(x, sid).length);

const kinds = new Set(wear.flatMap((x) => wornOf(x, sid)));
if (wear.length < 2 || kinds.size < 2) continue;
let best = null;
for (const t of tiers) if (wear.length >= t.n && (!best || t.n >= best.n)) best = t;
if (!best) continue;
for (const c of wear) {
const a = best.bonus || {};
if (a.str) c.atk += a.str;
if (a.def) c.dfn += a.def;
if (a.agi) c.agi += a.agi;
if (a.mag) c.mag += a.mag;
if (a.heal) c.healPow += a.heal;
if (a.hp) { c.maxHp += a.hp; if (c.alive) c.hp += a.hp; }
if (a.mp) { c.maxMp += a.mp; c.mp += a.mp; }
c.pairSet = sid;
}
}
}
