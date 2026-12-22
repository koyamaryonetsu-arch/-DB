




import { registerVariant } from './variants.js?v=9507974a6014';


export const TOKEI_VARIANTS = [
registerVariant('chrono_knight', 'clock'), registerVariant('clock_spider', 'clock'), registerVariant('pendulum_bat', 'clock'),
registerVariant('gear_beetle', 'clock'), registerVariant('cog_roller', 'gold'),
];
const [W_KNIGHT, W_SPIDER, W_BAT, W_BEETLE, GOLD_COG] = TOKEI_VARIANTS;

export const ENCOUNTERS_TOKEI = {
t6_tower_low: [
{ w: 4, group: [['cog_roller', 1, 2], ['spring_box', 0, 1]] },
{ w: 3, group: [['killer', 1, 2], ['spring_box', 0, 1]] },
{ w: 3, group: [['spring_box', 1, 2], [W_SPIDER, 0, 1]] },
{ w: 3, group: [[W_KNIGHT, 1, 1], ['cog_roller', 0, 1]] },
{ w: 2, group: [[W_BEETLE, 1, 1], ['killer', 0, 1], ['cog_roller', 0, 1]] },
{ w: 2, group: [[W_BAT, 1, 2], [W_SPIDER, 0, 1]] },
{ w: 1, group: [[GOLD_COG, 1, 1], ['cog_roller', 0, 1]] },
],
};



export const FIXED_TOKEI = {
carillon: { group: [['carillon', 1, 1]], bg: 'tokei', bgm: 'boss6', canFlee: false, boss: true },
};


export const ZONE_BG_TOKEI = { t6_tower_low: 'tokei' };
