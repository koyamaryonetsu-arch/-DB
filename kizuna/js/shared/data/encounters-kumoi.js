






import { registerVariant } from './variants.js?v=920969a41edb';


export const KUMOI_VARIANTS = [registerVariant('cloud_sheep', 'dark'), registerVariant('gaia_larva', 'red')];
const [DARK_SHEEP, RED_LARVA] = KUMOI_VARIANTS;

export const ENCOUNTERS_KUMOI = {
t5_kumoi: [
{ w: 4, group: [['cloud_sheep', 1, 2], ['sky_ray', 0, 1]] },
{ w: 3, group: [['sky_ray', 1, 1], ['thunder_puff', 1, 2]] },
{ w: 3, group: [['sky_serpent', 1, 1], ['cloud_sheep', 0, 1]] },
{ w: 2, group: [['thunder_puff', 2, 3]] },
{ w: 2, group: [['comet_bird', 1, 1], ['sky_ray', 1, 1]] },
{ w: 1, group: [['star_jelly', 1, 1], ['sky_serpent', 1, 1]] },
],
t5_ruin_up: [
{ w: 4, group: [['stone_keeper', 1, 1], ['rock_mole', 1, 2]] },
{ w: 3, group: [['rock_mole', 2, 3]] },
{ w: 3, group: [['stone_keeper', 1, 2]] },
{ w: 2, group: [['haniwa_soldier', 1, 1], ['rock_mole', 1, 1]] },
{ w: 2, group: [['stone_gargoyle', 1, 1], ['stone_keeper', 1, 1]] },
],
t5_ruin_low: [
{ w: 4, group: [['gaia_larva', 1, 2], ['haniwa_soldier', 0, 1]] },
{ w: 3, group: [['haniwa_soldier', 1, 2], ['rock_mole', 0, 1]] },
{ w: 3, group: [['stone_keeper', 1, 1], ['gaia_larva', 1, 1]] },
{ w: 2, group: [['gaia_larva', 2, 3]] },
{ w: 1, group: [['haniwa_soldier', 1, 1], ['stone_keeper', 1, 1], ['rock_mole', 1, 1]] },
],
t5_ruin_cloud: [
{ w: 4, group: [['cloud_wraith', 1, 2], ['thunder_puff', 0, 1]] },
{ w: 3, group: [['cloud_wyvern', 1, 1], ['cloud_wraith', 0, 1]] },
{ w: 3, group: [[DARK_SHEEP, 1, 2], ['cloud_wraith', 1, 1]] },
{ w: 2, group: [['cloud_wyvern', 1, 1], [RED_LARVA, 1, 1]] },
{ w: 2, group: [[RED_LARVA, 1, 2], ['haniwa_soldier', 1, 1]] },
],
};





export const FIXED_KUMOI = {
gaia_eater: { group: [['gaia_tail', 1, 1], ['gaia_body', 1, 1], ['gaia_eater', 1, 1]], bg: 'sink_ruin_deep', bgm: 'gaia', canFlee: false, boss: true },
};


export const ZONE_BG_KUMOI = { t5_kumoi: 'kumoi', t5_ruin_up: 'sink_ruin', t5_ruin_low: 'sink_ruin_deep', t5_ruin_cloud: 'sink_ruin_deep' };
