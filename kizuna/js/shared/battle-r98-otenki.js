




const myRain = (b, c) => b.weather?.kind === 'rain' && b.weather.side === c.side;




export const OTENKI_AI = { sig: 0.2, sigFoe: 0.15, niwaka: 0.5, amatsubu: 0.95, inazuma: 0.95, foe: 0.3, many: 0.2 };

export function otenkiPlan(b, c, foes, mine, allies, fw) {
const my = mine.filter(({ a }) => a.job === 'otenki_shihan');
if (!my.length || !foes.length) return null;
const find = (id) => my.find((x) => x.id === id);
const sig = find('otenki_shihan_sig');
const boss = foes.find((f) => f.boss);
const hard = !!(boss || fw?.hard);

if (foes.some((f) => f.telegraph)) return null;
const rain = myRain(b, c);

if (hard && !rain) {
if (sig && b.rng.chance(boss ? OTENKI_AI.sig : OTENKI_AI.sigFoe)) return { type: 'ability', id: sig.id };

const niwaka = find('ot_niwaka');
const hurt = allies.filter((x) => x.alive && x.hp < x.maxHp * 0.6).length >= 2;
if (niwaka && hurt && b.rng.chance(OTENKI_AI.niwaka)) return { type: 'ability', id: niwaka.id };
}

if (foes.length >= 3 && b.rng.chance(OTENKI_AI.many)) {
if (sig && boss) return { type: 'ability', id: sig.id };
const tai = find('ot_taifuu');
if (tai) return { type: 'ability', id: tai.id };
}

if (hard) {
const t = boss || foes.slice().sort((x, y) => y.hp - x.hp)[0];
const ama = find('ot_amatsubu');
if (rain && ama && b.rng.chance(boss ? OTENKI_AI.amatsubu : OTENKI_AI.foe)) return { type: 'ability', id: ama.id, target: t.id };
const ina = find('ot_inazuma');
if (ina && b.rng.chance(boss ? OTENKI_AI.inazuma : OTENKI_AI.foe)) return { type: 'ability', id: ina.id, target: t.id };
}
return null;
}
