




import { ITEMS, baseItemId } from './data/items.js?v=bcf5f347c9f8';

const accOf = (a) => (a?.side === 'ally' ? ITEMS[baseItemId(a.acc)] : null);
const touch = (ev, a) => { if (!ev.upd.includes(a)) ev.upd.push(a); };

export function r88pkActEnd(b, c, ev) {

const me = accOf(c);
if (me?.pkRecoil && c.alive && c.hp > 1) {
const enemies = new Set(b.combatants.filter((x) => x.side !== 'ally').map((x) => x.id));
if ((ev.results || []).some((r) => r.dmg > 0 && enemies.has(r.id))) {
const d = Math.min(c.hp - 1, Math.max(1, Math.round(c.maxHp * me.pkRecoil)));
c.hp -= d;
ev.lines.push(`${c.name}は、${me.name}の力で、少しHPをけずられた…（HP-${d}）`);
touch(ev, c);
}
}

for (const a of b.combatants) {
const it = accOf(a);
if (!it?.pkBerry || a.pkBerryUsed || !a.alive || a.hp <= 0 || a.hp * 2 >= a.maxHp) continue;
a.pkBerryUsed = true;
const n = Math.min(a.maxHp - a.hp, Math.max(1, Math.round(a.maxHp * it.pkBerry)));
a.hp += n;
ev.lines.push(`${a.name}は、${it.name}を食べた！`, `${a.name}のHPが${n}回復した！`);
touch(ev, a);
}
}
