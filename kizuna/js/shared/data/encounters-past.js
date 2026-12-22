






import { registerVariant } from './variants.js?v=d0c8a3112ff6';


export const PAST_VARIANTS = [registerVariant('toki_hare', 'gold'), registerVariant('gear_beetle', 'red'), registerVariant('chrono_knight', 'dark'), registerVariant('clock_spider', 'shadow')];
const [GOLD_HARE, RED_BEETLE, DARK_KNIGHT, SHADOW_SPIDER] = PAST_VARIANTS;

export const ENCOUNTERS_PAST = {
t6_past_field: [
{ w: 4, group: [['moss_deer', 1, 1], ['toki_hare', 0, 1]] },
{ w: 3, group: [['amber_moth', 1, 2], ['elder_sprout', 0, 1]] },
{ w: 3, group: [['toki_hare', 2, 3]] },
{ w: 3, group: [['elder_sprout', 1, 1], ['moss_deer', 0, 1]] },
{ w: 2, group: [['amber_moth', 1, 1], ['toki_hare', 1, 1]] },
{ w: 1, group: [['root_sprite', 1, 2], ['elder_sprout', 0, 1]] },
{ w: 1, group: [[GOLD_HARE, 1, 1], ['toki_hare', 0, 1]] },
],
t6_shrine: [
{ w: 4, group: [['sand_sprite', 1, 2], ['glass_scorpion', 0, 1]] },
{ w: 3, group: [['sand_golem', 1, 1], ['sand_sprite', 0, 1]] },
{ w: 3, group: [['glass_scorpion', 1, 2]] },
{ w: 2, group: [['sand_golem', 1, 1], ['glass_scorpion', 1, 1]] },
{ w: 2, group: [['sand_sprite', 2, 3]] },
{ w: 1, group: [['toki_hare', 1, 1], ['sand_sprite', 1, 1]] },
],
t6_ruin_up: [
{ w: 4, group: [['gear_beetle', 1, 2], ['pendulum_bat', 0, 1]] },
{ w: 3, group: [['ruin_sentinel', 1, 1], ['gear_beetle', 0, 1]] },
{ w: 3, group: [['pendulum_bat', 2, 3]] },
{ w: 2, group: [['ruin_sentinel', 1, 1], ['pendulum_bat', 1, 1]] },
{ w: 1, group: [['clockwork_guard', 1, 2], ['stone_gargoyle', 0, 1]] },
{ w: 1, group: [[RED_BEETLE, 1, 1], ['pendulum_bat', 0, 1]] },
],
t6_ruin_low: [
{ w: 4, group: [['chrono_knight', 1, 1], ['rewind_ghost', 0, 1]] },
{ w: 3, group: [['clock_spider', 1, 2], ['rewind_ghost', 0, 1]] },
{ w: 3, group: [['rewind_ghost', 1, 1], ['clock_spider', 1, 1]] },
{ w: 2, group: [['chrono_knight', 1, 1], ['gear_beetle', 1, 1]] },
{ w: 1, group: [['ruin_sentinel', 1, 1], ['clock_spider', 0, 1]] },
{ w: 1, group: [[DARK_KNIGHT, 1, 1], ['rewind_ghost', 0, 1]] },
{ w: 1, group: [[SHADOW_SPIDER, 1, 1], ['clock_spider', 0, 1]] },
],
};




export const FIXED_PAST = {
sand_clock: { group: [['sand_clock', 1, 1]], bg: 'toki_shrine', bgm: 'boss6', canFlee: false, boss: true },
geardon: { group: [['geardon', 1, 1]], bg: 'toki_ruin_boss', bgm: 'boss6', canFlee: false, boss: true },
};


export const ZONE_BG_PAST = { t6_past_field: 'past_field', t6_shrine: 'toki_shrine', t6_ruin_up: 'toki_ruin', t6_ruin_low: 'toki_ruin' };
