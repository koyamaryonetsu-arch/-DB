




import { reiLeft, reiMax } from './battle-r84a.js?v=fa5bfdad8296';


export const KEIJI_AI = { last: 0.85, stop: 0.6, reigan: 0.5, siren: 0.5, kikikomi: 0.25, low: 2 };

export function keijiPlan(b, c, foes, mine, allies, fw) {
const my = mine.filter(({ a }) => a.job === 'motoyan_keiji');
if (!my.length || !foes.length) return null;
const find = (id) => my.find((x) => x.id === id);
const sig = find('motoyan_keiji_sig');
const boss = foes.find((f) => f.boss);
const hard = !!(boss || fw?.hard);
if (!hard) return null;
const t = boss || foes.slice().sort((x, y) => y.hp - x.hp)[0];
const left = reiLeft(c), max = reiMax(c);

const tele = foes.find((f) => f.telegraph);
if (tele && sig && left >= 1 && b.rng.chance(KEIJI_AI.stop)) return { type: 'ability', id: sig.id, target: tele.id };
if (tele) return null;

const kiki = find('ky_kikikomi');
if (boss && kiki && !boss.debuffs?.def && b.rng.chance(KEIJI_AI.kikikomi)) return { type: 'ability', id: kiki.id };

if (sig && left >= 1 && left <= KEIJI_AI.low && b.rng.chance(KEIJI_AI.last)) return { type: 'ability', id: sig.id, target: t.id };

if (left > KEIJI_AI.low && max) {
const siren = find('ky_siren');
if (siren && foes.length >= 3 && left >= 2 && b.rng.chance(KEIJI_AI.siren)) return { type: 'ability', id: siren.id };
const reigan = find('ky_reigan');
if (reigan && b.rng.chance(KEIJI_AI.reigan)) return { type: 'ability', id: reigan.id, target: t.id };
}
return null;
}
