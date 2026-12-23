




import { ryuMp, ryuSetOf } from './battle-r85b.js?v=bcf5f347c9f8';

const badStatus = (x) => ['poison', 'sleep', 'paralyze', 'confuse', 'blind', 'silence'].some((s) => x.status?.[s]);


export const KUUCHOU_AI = { cure: 0.85, many: 0.12, boss: 0.5, kiba: 0.85, guard: 0.35, kokuu: 0.6 };


export function kuuchouPlan(b, c, foes, mine, allies, fw) {
const my = mine.filter(({ a }) => a.job === 'kuuchou_master');
if (!my.length || !foes.length) return null;
const sig = my.find(({ id }) => id === 'kuuchou_master_sig');
const find = (id) => my.find((x) => x.id === id);
const boss = foes.find((f) => f.boss);
const tele = foes.some((f) => f.telegraph);

const sick = allies.filter(badStatus);
if (sick.length >= 2 && b.rng.chance(KUUCHOU_AI.cure)) {
if (sig) return { type: 'ability', id: sig.id };
const kanki = find('km_kanki');
if (kanki) return { type: 'ability', id: kanki.id };
}

if (tele) return null;

const yochou = find('km_yochou');
if (boss && yochou && allies.filter((x) => !x.buffs?.def).length > allies.length / 2 && b.rng.chance(KUUCHOU_AI.guard)) return { type: 'ability', id: yochou.id };

if (boss) {
if (c.hp < c.maxHp * 0.35) return null;
if (sig && foes.length >= 2 && b.rng.chance(KUUCHOU_AI.boss)) return { type: 'ability', id: sig.id };

const ryu = find('km_ryu');
if (ryu && ryuSetOf(ryu.id).includes('kokuu') && c.mp >= ryuMp(c.penChar || c, ryu.id, 'kokuu') && b.rng.chance(KUUCHOU_AI.kokuu)) return { type: 'ability', id: ryu.id, ryu: 'kokuu', target: boss.id };
const kiba = find('km_kiba');
if (kiba && b.rng.chance(KUUCHOU_AI.kiba)) return { type: 'ability', id: kiba.id, target: boss.id };
return null;
}

if (foes.length >= 3 && b.rng.chance(KUUCHOU_AI.many)) {
if (sig && fw?.hard) return { type: 'ability', id: sig.id };
const rei = find('km_reibou') || find('km_netpuu');
if (rei) return { type: 'ability', id: rei.id };
}
return null;
}
