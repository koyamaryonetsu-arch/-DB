





import { registerVariant } from './variants.js?v=fa5bfdad8296';


export const EARTH_VARIANTS = [registerVariant('sky_guard', 'dark'), registerVariant('earth_pillbug', 'red'), registerVariant('root_sprite', 'gold')];
const [DARK_GUARD, RED_PILLBUG, GOLD_SPRITE] = EARTH_VARIANTS;

export const ENCOUNTERS_EARTH = {
t5_root: [
{ w: 4, group: [['root_sprite', 1, 2], ['star_owl', 0, 1]] },
{ w: 3, group: [['root_sprite', 2, 3]] },
{ w: 3, group: [['sky_ray', 1, 1], ['root_sprite', 1, 1]] },
{ w: 2, group: [['stardust_slime', 1, 2], ['root_sprite', 1, 1]] },
{ w: 2, group: [['cloud_sheep', 1, 2], ['thunder_puff', 0, 1]] },
],
t5_earth_up: [
{ w: 4, group: [['sky_guard', 1, 1], ['root_sprite', 1, 2]] },
{ w: 3, group: [['sky_guard', 1, 2]] },
{ w: 3, group: [['root_sprite', 2, 3]] },
{ w: 2, group: [['stone_keeper', 1, 1], ['sky_guard', 1, 1]] },
{ w: 2, group: [['rock_mole', 1, 2], ['root_sprite', 1, 1]] },
],
t5_earth_low: [
{ w: 4, group: [['earth_pillbug', 1, 1], ['sky_guard', 0, 1]] },
{ w: 3, group: [['faceless_shade', 1, 1], ['root_sprite', 0, 1]] },
{ w: 3, group: [['earth_pillbug', 1, 1], ['faceless_shade', 1, 1]] },
{ w: 2, group: [['sky_guard', 1, 1], ['faceless_shade', 1, 1]] },
{ w: 2, group: [[DARK_GUARD, 1, 1], ['earth_pillbug', 0, 1]] },
{ w: 2, group: [[RED_PILLBUG, 1, 1], ['root_sprite', 0, 1]] },
{ w: 1, group: [[GOLD_SPRITE, 1, 1], ['root_sprite', 1, 2]] },
],
};




export const FIXED_EARTH = {
nocto_1: { group: [['nocto_1', 1, 1]], bg: 'earth_temple_deep', bgm: 'nocto_1', canFlee: false, boss: true },
};


export const ZONE_BG_EARTH = { t5_root: 'root_isle', t5_earth_up: 'earth_temple', t5_earth_low: 'earth_temple_deep' };
