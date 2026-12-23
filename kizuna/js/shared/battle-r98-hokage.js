



import { fallenAllies } from './battle-phantom-a.js?v=9cac4326539a';


export const HOKAGE_AI = { bunshin: 0.5, sig: 0.4, rendan: 0.6, rasen: 0.4, many: 0.4, will: 0.8 };

export function hokagePlan(b, c, foes, mine, allies, fw) {
const my = mine.filter(({ a }) => a.job === 'hachiryu_hokage');
if (!my.length || !foes.length) return null;
const find = (id) => my.find((x) => x.id === id);
const sig = find('hachiryu_hokage_sig');
const boss = foes.find((f) => f.boss);
const tele = foes.some((f) => f.telegraph);
const clones = c.clones?.n || 0;

if (tele) return null;

if (fallenAllies(b, c) > 0) {
const ryu = my.find(({ a }) => a.effect?.type === 'r85bRyu');
if (ryu && c.mp >= 20) return null;
if (sig && b.rng.chance(HOKAGE_AI.will)) return { type: 'ability', id: sig.id };
}

if (boss) {
if (c.hp < c.maxHp * 0.35) return null;
const t = boss;
const bunshin = find('hh_bunshin');
if (!clones && bunshin && b.rng.chance(HOKAGE_AI.bunshin)) return { type: 'ability', id: bunshin.id };
const rendan = find('hh_rendan');
if (clones && rendan && b.rng.chance(HOKAGE_AI.rendan)) return { type: 'ability', id: rendan.id, target: t.id };
if (sig && b.rng.chance(HOKAGE_AI.sig)) return { type: 'ability', id: sig.id };
const rasen = find('hh_rasen');
if (rasen && b.rng.chance(HOKAGE_AI.rasen)) return { type: 'ability', id: rasen.id, target: t.id };
return null;
}

if (foes.length >= 3 && b.rng.chance(HOKAGE_AI.many)) {
if (sig) return { type: 'ability', id: sig.id };
const hanabi = find('hh_hanabi');
if (hanabi) return { type: 'ability', id: hanabi.id };
}
return null;
}
