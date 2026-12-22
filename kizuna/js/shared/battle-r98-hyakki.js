




export const HYAKKI_AI = { tele: 0.85, yobu: 0.35, daiyou: 0.2, sig: 0.2, boss: 0.3, many: 0.12 };

export function hyakkiPlan(b, c, foes, mine, allies, fw) {
const my = mine.filter(({ a }) => a.job === 'hyakki_taishou');
if (!my.length || !foes.length) return null;
const find = (id) => my.find((x) => x.id === id);
const sig = find('hyakki_taishou_sig');
const boss = foes.find((f) => f.boss);
const tele = foes.some((f) => f.telegraph);

if (tele) {
if (c.stance?.kind === 'bakuryu' || !b.rng.chance(HYAKKI_AI.tele)) return null;
const bk = sig || find('hyk_bakuryu');
return bk ? { type: 'ability', id: bk.id } : null;
}

if (boss) {
if (c.hp < c.maxHp * 0.35) return null;
const yobu = find('hyk_yobu');
const weak = allies.filter((x) => x.alive && !x.buffs?.atk).length;
if (yobu && weak * 2 >= allies.length && b.rng.chance(HYAKKI_AI.yobu)) return { type: 'ability', id: yobu.id };
const dy = find('hyk_daiyou');
if (dy && !c.youkaiCtl && !c.youkai && b.rng.chance(HYAKKI_AI.daiyou)) return { type: 'ability', id: dy.id };
if (sig && b.rng.chance(HYAKKI_AI.sig)) return { type: 'ability', id: sig.id };
if (b.rng.chance(HYAKKI_AI.boss)) {
const one = c.mp < c.maxMp * 0.3 ? find('hyk_ryurin') || find('hyk_harite') : find('hyk_harite') || find('hyk_ryurin');
if (one) return { type: 'ability', id: one.id, target: boss.id };
}
return null;
}

if (foes.length >= 3 && b.rng.chance(HYAKKI_AI.many)) {
if (sig && fw?.hard) return { type: 'ability', id: sig.id };
const all = find('hyk_kaze') || find('hyk_osara');
if (all) return { type: 'ability', id: all.id };
}
return null;
}
