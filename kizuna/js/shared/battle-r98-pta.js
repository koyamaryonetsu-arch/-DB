




import { oniPct } from './battle-r83b.js?v=bcf5f347c9f8';


export const PTA_AI = { tate: 0.6, shikaru: 0.5, bentou: 0.6, onite: 0.7, sig: 0.5, genkotsu: 0.95, many: 0.3 };

const hurt = (x) => x.alive && x.hp < x.maxHp * 0.55;

export function ptaPlan(b, c, foes, mine, allies, fw) {
const my = mine.filter(({ a }) => a.job === 'pta_kaichou');
if (!my.length || !foes.length) return null;
const find = (id) => my.find((x) => x.id === id);
const sig = find('pta_kaichou_sig');
const boss = foes.find((f) => f.boss);
const tele = foes.some((f) => f.telegraph);
const hp = c.maxHp > 0 ? c.hp / c.maxHp : 1;

const tate = find('ptk_tate');
if (tele) {
if (tate && !c.teShield && hp >= 0.5 && b.rng.chance(PTA_AI.tate)) return { type: 'ability', id: tate.id };
return null;
}

const bentou = find('ptk_bentou');
if (bentou && allies.filter(hurt).length >= 2 && b.rng.chance(PTA_AI.bentou)) return { type: 'ability', id: bentou.id };
if (boss || fw?.hard) {
const t = boss || foes[0];

const shikaru = find('ptk_shikaru');
if (shikaru && !t.debuffs?.atk && b.rng.chance(PTA_AI.shikaru)) return { type: 'ability', id: shikaru.id };

const onite = find('ptk_onite');
if (onite && !c.oni && hp >= 0.6 && b.rng.chance(PTA_AI.onite)) return { type: 'ability', id: onite.id };
if (hp < 0.35) return null;

if (sig && (foes.length >= 2 || oniPct(c) >= 0.6) && b.rng.chance(PTA_AI.sig)) return { type: 'ability', id: sig.id };
const gen = find('ptk_genkotsu');
if (gen && b.rng.chance(PTA_AI.genkotsu)) return { type: 'ability', id: gen.id, target: t.id };
return null;
}

if (foes.length >= 3 && b.rng.chance(PTA_AI.many)) {
const kami = find('ptk_kaminari');
if (kami) return { type: 'ability', id: kami.id };
}
return null;
}
