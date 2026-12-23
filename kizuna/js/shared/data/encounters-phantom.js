





import { registerVariant } from './variants.js?v=9cac4326539a';


export const PHANTOM_VARIANTS = [registerVariant('mill_keeper', 'dark'), registerVariant('blackflame_knight', 'shadow'), registerVariant('shade_serpent', 'dark')];
const [DARK_MILL, SHADOW_KNIGHT, DARK_SERPENT] = PHANTOM_VARIANTS;

export const ENCOUNTERS_PHANTOM = {
t5_castle_wind: [
{ w: 4, group: [['gale_crow', 1, 2], ['wind_weasel', 0, 1]] },
{ w: 3, group: [['mill_keeper', 1, 1], ['gale_crow', 0, 1]] },
{ w: 3, group: [['wind_weasel', 2, 3]] },
{ w: 2, group: [['mill_keeper', 1, 1], ['wind_weasel', 1, 1]] },
{ w: 1, group: [['faceless_shade', 1, 1], ['gale_crow', 0, 1]] },
{ w: 1, group: [[DARK_MILL, 1, 1], ['wind_weasel', 0, 1]] },
],
t5_castle_fire: [
{ w: 4, group: [['ember_wolf', 1, 2], ['candle_ghost', 0, 1]] },
{ w: 3, group: [['blackflame_knight', 1, 1], ['candle_ghost', 0, 1]] },
{ w: 3, group: [['candle_ghost', 2, 3]] },
{ w: 2, group: [['blackflame_knight', 1, 1], ['ember_wolf', 1, 1]] },
{ w: 1, group: [['faceless_shade', 1, 1], ['ember_wolf', 0, 1]] },
{ w: 1, group: [[SHADOW_KNIGHT, 1, 1], ['candle_ghost', 0, 1]] },
],
t5_castle_water: [
{ w: 4, group: [['mirror_jelly', 1, 2], ['foam_siren', 0, 1]] },
{ w: 3, group: [['shade_serpent', 1, 1], ['mirror_jelly', 0, 1]] },
{ w: 3, group: [['foam_siren', 1, 1], ['shade_serpent', 1, 1]] },
{ w: 2, group: [['mirror_jelly', 2, 3]] },
{ w: 1, group: [['faceless_shade', 1, 1], ['foam_siren', 0, 1]] },
{ w: 1, group: [[DARK_SERPENT, 1, 1], ['mirror_jelly', 0, 1]] },
],
};





export const FIXED_PHANTOM = {
phantom_storm: { group: [['phantom_storm', 1, 1]], bg: 'castle_wind', bgm: 'phantom', canFlee: false, boss: true },
phantom_ignia: { group: [['phantom_ignia', 1, 1]], bg: 'castle_fire', bgm: 'phantom', canFlee: false, boss: true },
phantom_morgana: { group: [['phantom_morgana', 3, 3]], bg: 'castle_water', bgm: 'phantom', canFlee: false, boss: true },
};


export const ZONE_BG_PHANTOM = { t5_castle_wind: 'castle_wind', t5_castle_fire: 'castle_fire', t5_castle_water: 'castle_water' };
