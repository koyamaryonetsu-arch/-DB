




export const ENCOUNTERS_CH5 = {
t5_tower_low: [
{ w: 4, group: [['stone_gargoyle', 1, 2], ['tower_wind', 0, 1]] },
{ w: 3, group: [['clockwork_guard', 1, 1], ['tower_wind', 0, 1]] },
{ w: 3, group: [['tower_wind', 1, 2], ['stone_gargoyle', 0, 1]] },
{ w: 2, group: [['clockwork_guard', 1, 1], ['castle_armor', 1, 1]] },
{ w: 2, group: [['stone_gargoyle', 1, 1], ['mirror_knight', 1, 1]] },
],
t5_tower_high: [
{ w: 4, group: [['star_jelly', 1, 1], ['comet_bird', 1, 1]] },
{ w: 3, group: [['comet_bird', 1, 2], ['gazer_eye', 0, 1]] },
{ w: 3, group: [['gazer_eye', 1, 2], ['star_jelly', 0, 1]] },
{ w: 2, group: [['star_jelly', 1, 1], ['trick_mirror', 1, 1], ['moon_ghost', 0, 1]] },
{ w: 2, group: [['clockwork_guard', 1, 1], ['gazer_eye', 1, 1]] },
],
};




export const FIXED_CH5 = {
argos: { group: [['argos', 1, 1]], bg: 'star_tower_top', bgm: 'argos', canFlee: false, boss: true },
};


export const ZONE_BG_CH5 = { t5_tower_low: 'star_tower', t5_tower_high: 'star_tower_top' };
