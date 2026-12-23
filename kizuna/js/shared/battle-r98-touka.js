




import { chanting } from './battle-r85a.js?v=bcf5f347c9f8';
import { mpCost } from './stats.js?v=bcf5f347c9f8';


export const TOUKA_AI = { touka: 0.35, hp: 0.6, many: 0.16, blade: 0.6 };

export function toukaPlan(b, c, foes, mine, allies, fw) {
const my = mine.filter(({ a }) => a.job === 'touka_madoushi');
if (!my.length || !foes.length || c.side !== 'ally') return null;
const boss = foes.find((f) => f.boss);


if (chanting(c)) {
const t = boss || foes.slice().sort((x, y) => y.hp - x.hp)[0];
const sig = my.find(({ id }) => id === 'touka_madoushi_sig');
const blade = my.find(({ id }) => id === 'tk_blade');
if (blade && (foes.length === 1 || (boss && foes.length <= 2 && b.rng.chance(TOUKA_AI.blade)))) return { type: 'ability', id: blade.id, target: t.id };
if (sig) return { type: 'ability', id: sig.id, target: t.id };
if (blade) return { type: 'ability', id: blade.id, target: t.id };
return null;
}
const touka = my.find(({ id }) => id === 'tk_touka');
if (!touka) return null;
const hard = !!(boss || fw?.hard);
if (!hard && foes.length < 3) return null;

if (foes.some((f) => f.telegraph)) return null;

if (c.hp < c.maxHp * TOUKA_AI.hp) return null;

const big = (c.abilities || []).filter((id) => ['tk_blade', 'touka_madoushi_sig'].includes(id));
if (!big.length) return null;
const need = mpCost(c.penChar, touka.id) + Math.min(...big.map((id) => mpCost(c.penChar, id)));
if (c.mp < need) return null;
if (b.rng.chance(boss ? TOUKA_AI.touka : TOUKA_AI.many)) return { type: 'ability', id: touka.id };
return null;
}
