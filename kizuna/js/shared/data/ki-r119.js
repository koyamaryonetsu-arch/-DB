






export const KI_MAX = 3;
export const KI_RATE = 0.45;
export const KI_JOBS = ['saiyan', 'super_saiyan', 'ss2', 'ss3'];
const KI_JOB_SET = new Set(KI_JOBS);

const partsOf = (e) => (e?.type === 'multi' ? e.parts || [] : [e || {}]);
const DMG = new Set(['phys', 'genki']);

export const ownKi = (a) => partsOf(a?.effect).some((p) => p.ki);

export const kiBoosted = (a) => !!a && KI_JOB_SET.has(a.job) && !ownKi(a) && partsOf(a.effect).some((p) => DMG.has(p.type));

export const kiSkill = (a) => kiBoosted(a) || ownKi(a);

export const kiMult = (lv, rate = KI_RATE) => 1 + rate * Math.max(0, Math.min(KI_MAX, lv || 0));


export const KI_NOTE = `ためた気があると強くなる（${KI_MAX}だんかいで${kiMult(KI_MAX)}倍。使うと気は0にもどる）。`;
export const kiNote = (a) => (kiBoosted(a) ? KI_NOTE : '');


export function applyKiNotes(abilities) {
for (const a of Object.values(abilities)) {
if (!kiBoosted(a) || a.idLine || String(a.desc || '').includes(KI_NOTE)) continue;
a.desc = `${a.desc || ''}${KI_NOTE}`;
}
}
