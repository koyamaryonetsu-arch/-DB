



import { TAMA_BY_JOB, TAMA_ORDER, bestTama, tamaOf, tamaScore } from './battle-r82b.js?v=bcf5f347c9f8';


TAMA_BY_JOB.tenka_kengou = TAMA_ORDER;


export const KENGOU_AI = { mantle: 0.4, sig: 0.4, boss: 0.8, many: 0.05, duel: 0.65 };
const pw = (a) => (a.effect.mult || 1) * (a.effect.hits || 1);

export function kengouPlan(b, c, foes, mine, allies, fw) {
const my = mine.filter(({ a }) => a.job === 'tenka_kengou');
if (!my.length || !foes.length) return null;
const find = (id) => my.find((x) => x.id === id);
const boss = foes.find((f) => f.boss);

if (foes.some((f) => f.telegraph)) return null;

const swap = find('kg_tamagae');
if (swap) {
const el = bestTama(b, c, foes);
if (el) return { type: 'ability', id: swap.id, tama: el };
}

if (boss) {
if (c.hp < c.maxHp * 0.35) return null;
const mantle = find('kg_mantle');
if (mantle && !c.buffs?.atk && b.rng.chance(KENGOU_AI.mantle)) return { type: 'ability', id: mantle.id };
const sig = find('tenka_kengou_sig');
if (sig && b.rng.chance(KENGOU_AI.sig)) return { type: 'ability', id: sig.id, target: boss.id };
if (b.rng.chance(KENGOU_AI.boss)) {
const one = my.filter(({ id, a }) => a.target === 'enemy' && a.effect?.type === 'phys' && id !== 'tenka_kengou_sig').sort((x, y) => pw(y.a) - pw(x.a))[0];
if (one) return { type: 'ability', id: one.id, target: boss.id };
}
return null;
}

if (foes.length >= 3 && b.rng.chance(KENGOU_AI.many)) {
const all = find('kg_ikari') || find('kg_tatsumaki');
if (all) return { type: 'ability', id: all.id };
}

const ft = find('kg_futatachi');
if (ft && b.rng.chance(KENGOU_AI.duel)) {
const el = tamaOf(c);
const t = foes.slice().sort((x, y) => tamaScore(b, c, el, [y]) - tamaScore(b, c, el, [x]) || x.hp - y.hp)[0];
return { type: 'ability', id: ft.id, target: t.id };
}
return null;
}
