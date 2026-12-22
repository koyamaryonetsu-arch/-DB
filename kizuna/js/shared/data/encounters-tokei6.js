





import { TOKI_PHANTOM_BASES, tokiPhantomId, ZENMAI, RION_SPARS } from './monsters-tokei6.js?v=d0c8a3112ff6';

export const ENCOUNTERS_TOKEI6 = {
t6_tower_high: [
{ w: 5, group: [['tokei_ghost', 1, 2], ['zenmai_fern', 0, 1]] },
{ w: 4, group: [['zenmai_fern', 1, 2], ['wind_devil', 0, 1]] },
{ w: 4, group: [['clock_bones', 1, 2], ['second_sprite', 0, 1]] },
{ w: 4, group: [['wind_devil', 1, 2], ['second_sprite', 1, 1]] },
{ w: 3, group: [['bell_sprite', 1, 1], ['clock_bones', 1, 1]] },
{ w: 3, group: [['second_sprite', 1, 2], ['zenmai_fern', 0, 1]] },
{ w: 2, group: [['bell_sprite', 1, 1], ['cog_roller', 1, 1], ['killer', 0, 1]] },
{ w: 2, group: [['killer', 1, 1], ['clock_bones', 1, 1]] },
{ w: 1, group: [['clock_golem', 1, 1], ['bell_sprite', 0, 1]] },
],
};






const SPAR = (sp) => ({ group: [[sp, 1, 1]], bg: 'past_field', bgm: 'boss', canFlee: false, loseOk: true, boss: true, solo: true, spar: true });
export const FIXED_TOKEI6 = {
[ZENMAI]: { group: [[ZENMAI, 1, 1]], bg: 'tokei', bgm: 'boss6', canFlee: false, boss: true },
rion_spar1: SPAR(RION_SPARS[0]),
rion_spar2: SPAR(RION_SPARS[1]),
rion_spar3: SPAR(RION_SPARS[2]),
toki_phantom: {
group: [[tokiPhantomId(ZENMAI), 1, 1]], bg: 'tokei', bgm: 'boss6', canFlee: false, boss: true, loseOk: true,
pick: (now) => [[tokiPhantomId(tokiPhantomBase(now)), 1, 1]],
},
};


export const JST = 9 * 60 * 60 * 1000;
export const dayIndexOf = (now) => Math.floor((Number(now) + JST) / 86400000);
export const dayKeyOf = (now) => new Date(dayIndexOf(now) * 86400000).toISOString().slice(0, 10);
export function tokiPhantomBase(now) {
const n = TOKI_PHANTOM_BASES.length;
return TOKI_PHANTOM_BASES[((dayIndexOf(now) % n) + n) % n];
}


export const ZONE_BG_TOKEI6 = { t6_tower_high: 'tokei' };
