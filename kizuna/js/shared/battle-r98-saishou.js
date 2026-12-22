




import { activePlan } from './battle-r83a.js?v=a8f9a6908581';


export const SAISHOU_AI = { sig: 0.55, kaigi: 0.35, ten: 0.85, many: 0.15, seme: 1 };

export function saishouPlan(b, c, foes, mine, allies, fw) {
const my = mine.filter(({ a }) => a.job === 'kuni_saishou');
if (!my.length || !foes.length) return null;
const find = (id) => my.find((x) => x.id === id);
const sig = find('kuni_saishou_sig');
const boss = foes.find((f) => f.boss);

if (foes.some((f) => f.telegraph)) return null;
const plan = activePlan(b, c.side);

if (boss) {
if (c.hp < c.maxHp * 0.35) return null;
const sak = my.find(({ a }) => a.effect?.type === 'r83aSakusen');
if (!plan && sak) return b.rng.chance(SAISHOU_AI.seme) ? { type: 'ability', id: sak.id, sakusen: 'seme' } : null;
if (sig && !(plan?.boost > 0) && c.mp >= c.maxMp * 0.3 && b.rng.chance(SAISHOU_AI.sig)) return { type: 'ability', id: sig.id };

const kaigi = find('msj_kaigi');
if (kaigi && (boss.atb || 0) >= 50 && b.rng.chance(SAISHOU_AI.kaigi)) return { type: 'ability', id: kaigi.id };
const ten = find('msj_ten');
if (ten && b.rng.chance(SAISHOU_AI.ten)) return { type: 'ability', id: ten.id, target: boss.id };
return null;
}

if (foes.length >= 3 && b.rng.chance(SAISHOU_AI.many)) {
const kaigi = find('msj_kaigi');
if (kaigi) return { type: 'ability', id: kaigi.id };
}
return null;
}
