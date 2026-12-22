







export const R38_BOSS_DMG = {

gaia_eater: 0.82, gaia_body: 0.82, gaia_tail: 0.82,

nocto_shadow: 0.92,

nocto_1: 0.85,

phantom_morgana: 0.87,

nocto_2: 0.9, solitus: 0.97,

old_dragon: 0.93,

morgana: 0.85, morgana_true: 0.85,

ar_king: 0.92, ar_sharkking: 0.65, ar_prism: 0.72, ar_legend: 0.55, ar_disciple1: 0.55, ar_disciple2: 0.55,

tm_golem: 0.94, tm_king: 0.94, tm_dragon: 0.94, tm_knight: 0.94, tm_serpent: 0.94, tm_panther: 0.94,
};


export function bossDmgRate(speciesList) {
let r = 1;
for (const sp of speciesList || []) if (R38_BOSS_DMG[sp] !== undefined) r = Math.min(r, R38_BOSS_DMG[sp]);
return r;
}
