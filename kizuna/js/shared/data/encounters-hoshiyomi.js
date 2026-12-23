





import { registerVariant } from './variants.js?v=920969a41edb';


export const HOSHIYOMI_VARIANTS = [registerVariant('kage_boushi', 'shadow'), registerVariant('lonely_doll', 'dark')];
const [SHADOW_KAGE, DARK_DOLL] = HOSHIYOMI_VARIANTS;

export const ENCOUNTERS_HOSHIYOMI = {
t5_village: [
{ w: 4, group: [['black_agent', 1, 2], ['star_owl', 0, 1]] },
{ w: 3, group: [['star_owl', 1, 2], ['stardust_slime', 1, 1]] },
{ w: 3, group: [['stardust_slime', 2, 3]] },
{ w: 2, group: [['black_agent', 1, 1], ['stardust_slime', 1, 2]] },
{ w: 1, group: [['sky_serpent', 1, 1], ['star_owl', 1, 1]] },
{ w: 1, group: [['thunder_puff', 1, 2], ['stardust_slime', 1, 1]] },
],
t5_memory: [
{ w: 4, group: [['lonely_ghost', 1, 2], ['lonely_doll', 0, 1]] },
{ w: 3, group: [['lonely_doll', 1, 2], ['kage_boushi', 1, 1]] },
{ w: 3, group: [['kage_boushi', 1, 2], ['lonely_ghost', 0, 1]] },
{ w: 2, group: [['lonely_doll', 2, 3]] },
{ w: 1, group: [['lonely_ghost', 1, 1], ['kage_boushi', 1, 1], ['lonely_doll', 1, 1]] },
],
t5_memory_deep: [
{ w: 4, group: [['soul_eater', 1, 2], ['lonely_ghost', 0, 1]] },
{ w: 3, group: [['homunculus_shade', 1, 2], ['kage_boushi', 0, 1]] },
{ w: 3, group: [['soul_eater', 1, 1], ['homunculus_shade', 1, 1]] },
{ w: 2, group: [[SHADOW_KAGE, 1, 1], ['lonely_ghost', 1, 1]] },
{ w: 2, group: [[DARK_DOLL, 1, 2], ['homunculus_shade', 0, 1]] },
],
};




export const FIXED_HOSHIYOMI = {
nocto_shadow: { group: [['nocto_shadow', 1, 1]], bg: 'memory_deep', bgm: 'nocto_shadow', canFlee: false, boss: true },
};


export const ZONE_BG_HOSHIYOMI = { t5_village: 'hoshiyomi', t5_memory: 'memory', t5_memory_deep: 'memory_deep' };
