





import { registerVariant } from './variants.js?v=bcf5f347c9f8';


export const ROAD_VARIANTS = [registerVariant('dust_mole', 'gold'), registerVariant('star_wolf', 'shadow'), registerVariant('dust_drake', 'dark')];
const [GOLD_MOLE, SHADOW_WOLF, DARK_DRAKE] = ROAD_VARIANTS;

export const ENCOUNTERS_ROAD = {
t6_road_up: [
{ w: 4, group: [['star_wolf', 1, 2], ['dust_mole', 0, 1]] },
{ w: 3, group: [['sun_ram', 1, 1], ['star_wolf', 0, 1]] },
{ w: 3, group: [['warp_wisp', 1, 2], ['dust_mole', 0, 1]] },
{ w: 3, group: [['dust_mole', 2, 3]] },
{ w: 2, group: [['sun_ram', 1, 1], ['warp_wisp', 1, 1]] },
{ w: 1, group: [['chrono_knight', 1, 1], ['warp_wisp', 0, 1]] },
{ w: 1, group: [[GOLD_MOLE, 1, 1], ['dust_mole', 0, 1]] },
],
t6_road_low: [
{ w: 4, group: [['crab_star', 1, 1], ['twin_star', 0, 1]] },
{ w: 3, group: [['toki_owl', 1, 2], ['twin_star', 0, 1]] },
{ w: 3, group: [['dust_drake', 1, 1], ['toki_owl', 0, 1]] },
{ w: 2, group: [['twin_star', 1, 2]] },
{ w: 2, group: [['star_wolf', 1, 1], ['sun_ram', 1, 1]] },
{ w: 1, group: [[SHADOW_WOLF, 1, 1], ['toki_owl', 0, 1]] },
{ w: 1, group: [[DARK_DRAKE, 1, 1], ['twin_star', 0, 1]] },
],
};



export const FIXED_ROAD = {
star_eater: { group: [['star_eater', 1, 1]], bg: 'hoshimichi', bgm: 'boss6', canFlee: false, boss: true },
pendula: { group: [['pendula', 1, 1]], bg: 'hoshimichi_deep', bgm: 'boss6', canFlee: false, boss: true },
};


export const ZONE_BG_ROAD = { t6_road_up: 'hoshimichi', t6_road_low: 'hoshimichi_deep' };
