




import { rewardGold } from './difficulty.js?v=d0c8a3112ff6';


export const FIELD_CHEST_COUNT = { overworld: 7, sea: 5, north: 6, south: 6 };

export const FIELD_CHEST_RESPAWN_MS = 90 * 1000;
export const FIELD_CHEST_LIFE_MS = 20 * 60 * 1000;

const LOOT = {
outskirts: [
{ w: 6, gold: [15, 40] }, { w: 6, item: 'herb', n: [1, 2] }, { w: 3, item: 'antidote' }, { w: 1, item: 'magic_water' },
{ w: 1.2, item: 'iron_shard' }, { w: 1, item: 'beast_fang' }, { w: 0.6, item: 'magic_powder' },
],
plains: [
{ w: 6, gold: [30, 70] }, { w: 5, item: 'herb', n: [1, 3] }, { w: 2, item: 'antidote' }, { w: 1.5, item: 'magic_water' },
{ w: 1.5, item: 'iron_shard' }, { w: 1.2, item: 'beast_fang' }, { w: 1, item: 'return_wing' }, { w: 0.6, item: 'wind_feather' },
],
forest: [
{ w: 5, gold: [40, 90] }, { w: 4, item: 'herb', n: [2, 3] }, { w: 3, item: 'moonherb' }, { w: 1.5, item: 'magic_water' },
{ w: 2, item: 'magic_powder' }, { w: 1.5, item: 'beast_fang', n: [1, 2] }, { w: 0.6, item: 'iron_shard' },
],
swamp: [
{ w: 5, gold: [40, 100] }, { w: 4, item: 'antidote', n: [2, 3] }, { w: 3, item: 'moonherb' }, { w: 1.5, item: 'holy_water' },
{ w: 2, item: 'magic_powder', n: [1, 2] }, { w: 0.6, item: 'beast_fang', n: [1, 2] },
],
east: [
{ w: 5, gold: [70, 160] }, { w: 3, item: 'herb', n: [2, 3] }, { w: 2, item: 'magic_water' }, { w: 1.5, item: 'holy_water' },
{ w: 2, item: 'iron_shard', n: [1, 2] }, { w: 1.5, item: 'wind_feather' }, { w: 0.6, item: 'silver_shard' }, { w: 0.5, item: 'pretty_shell', n: [1, 2] },
],
isle: [
{ w: 5, gold: [120, 280] }, { w: 3, item: 'moonherb', n: [1, 2] }, { w: 2.5, item: 'magic_water', n: [1, 2] },
{ w: 2, item: 'pretty_shell', n: [1, 2] }, { w: 1.5, item: 'silver_shard' }, { w: 1, item: 'return_wing' },
{ w: 0.6, item: 'star_shard' }, { w: 0.5, item: 'dragon_scale' },
],
storm: [
{ w: 5, gold: [180, 380] }, { w: 2.5, item: 'magic_water', n: [1, 2] }, { w: 2, item: 'silver_shard', n: [1, 2] },
{ w: 2, item: 'wind_feather', n: [1, 2] }, { w: 0.8, item: 'star_shard' }, { w: 0.6, item: 'dragon_scale' },
],

n_snow: [
{ w: 5, gold: [150, 320] }, { w: 3, item: 'herb', n: [2, 3] }, { w: 2.5, item: 'moonherb', n: [1, 2] }, { w: 2, item: 'ice_crystal', n: [1, 2] },
{ w: 1.5, item: 'magic_water' }, { w: 0.6, item: 'silver_shard' },
],
n_forest: [
{ w: 5, gold: [150, 320] }, { w: 3, item: 'moonherb', n: [1, 2] }, { w: 2, item: 'magic_water' }, { w: 2, item: 'ice_crystal', n: [1, 2] },
{ w: 1.5, item: 'beast_fang', n: [1, 2] }, { w: 0.6, item: 'silver_shard' },
],
n_lake: [
{ w: 5, gold: [180, 360] }, { w: 3, item: 'ice_crystal', n: [1, 3] }, { w: 2, item: 'magic_water' },
],
n_mine: [
{ w: 5, gold: [200, 400] }, { w: 3, item: 'iron_shard', n: [1, 3] }, { w: 2, item: 'silver_shard' }, { w: 2, item: 'magic_water' },
{ w: 0.6, item: 'star_shard' },
],
n_peak: [
{ w: 5, gold: [200, 400] }, { w: 3, item: 'moonherb', n: [1, 2] }, { w: 2, item: 'magic_water', n: [1, 2] }, { w: 2, item: 'star_shard', n: [1, 2] },
{ w: 0.6, item: 'silver_shard', n: [1, 2] },
],
n_volcano: [
{ w: 5, gold: [220, 450] }, { w: 3, item: 'flame_stone', n: [1, 2] }, { w: 2, item: 'herb', n: [2, 3] }, { w: 2, item: 'magic_water' },
{ w: 0.6, item: 'star_shard' },
],

s_coast: [
{ w: 5, gold: [220, 420] }, { w: 3, item: 'herb', n: [2, 3] }, { w: 2.5, item: 'moonherb', n: [1, 2] }, { w: 2, item: 'pretty_shell', n: [1, 2] },
{ w: 1.5, item: 'magic_water' },
],
s_dune: [
{ w: 5, gold: [260, 500] }, { w: 3, item: 'antidote', n: [2, 3] }, { w: 2, item: 'magic_water', n: [1, 2] }, { w: 2, item: 'magic_powder', n: [1, 2] },
{ w: 1.5, item: 'beast_fang', n: [1, 2] }, { w: 0.6, item: 'star_shard' },
],
s_oasis: [
{ w: 5, gold: [240, 460] }, { w: 3, item: 'moonherb', n: [1, 2] }, { w: 2, item: 'magic_water', n: [1, 2] }, { w: 2, item: 'star_shard', n: [1, 2] },
],

s_pdesert: [
{ w: 5, gold: [300, 560] }, { w: 3, item: 'herb', n: [2, 3] }, { w: 2, item: 'magic_water', n: [1, 2] }, { w: 2, item: 'silver_shard', n: [1, 2] },
{ w: 1.5, item: 'antidote', n: [2, 3] },
],

s_sdesert: [
{ w: 5, gold: [320, 600] }, { w: 3, item: 'moonherb', n: [1, 2] }, { w: 2, item: 'magic_water', n: [1, 2] }, { w: 2, item: 'antidote', n: [2, 3] },
{ w: 1.5, item: 'wind_feather', n: [1, 2] },
],
};


export function fieldChestLoot(zone, rng) {
const e = rng.weighted(LOOT[zone] || LOOT.plains);
const roll = (r) => (Array.isArray(r) ? rng.int(r[0], r[1]) : r || 1);
return e.gold ? { gold: rewardGold(roll(e.gold)) } : { item: e.item, n: roll(e.n) };
}
export const FIELD_CHEST_ZONES = Object.keys(LOOT);
export const fieldChestLootTable = (zone) => LOOT[zone] || null;


export function chestVanishes(map) {
return map?.kind === 'field';
}
