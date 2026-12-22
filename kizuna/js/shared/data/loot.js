

















import { ITEMS } from './items.js?v=a8f9a6908581';
import { MONSTERS } from './monsters.js?v=a8f9a6908581';
import { RARE_MAT_DROPS } from './monsters-rare.js?v=a8f9a6908581';
import { CH3_MAT_DROPS } from './monsters-ch3.js?v=a8f9a6908581';
import { CH4_MAT_DROPS } from './monsters-ch4.js?v=a8f9a6908581';
import { R23_MAT_DROPS } from './monsters-r23.js?v=a8f9a6908581';
import { TEMPLE_MAT_DROPS } from './monsters-temple.js?v=a8f9a6908581';
import { CH5_MAT_DROPS } from './monsters-ch5.js?v=a8f9a6908581';
import { KUMOI_MAT_DROPS } from './monsters-kumoi.js?v=a8f9a6908581';
import { HOSHIYOMI_MAT_DROPS } from './monsters-hoshiyomi.js?v=a8f9a6908581';
import { EARTH_MAT_DROPS } from './monsters-earth.js?v=a8f9a6908581';
import { PHANTOM_MAT_DROPS } from './monsters-phantom.js?v=a8f9a6908581';
import { PAST_MAT_DROPS } from './monsters-past.js?v=a8f9a6908581';
import { ROAD_MAT_DROPS } from './monsters-road.js?v=a8f9a6908581';
import { TOKEI_MAT_DROPS } from './monsters-tokei.js?v=a8f9a6908581';
import { TOKEI6_MAT_DROPS } from './monsters-tokei6.js?v=a8f9a6908581';
import { C7_MAT_DROPS } from './monsters-c7.js?v=a8f9a6908581';
import { C7S_MAT_DROPS } from './monsters-c7s.js?v=a8f9a6908581';
import { C7I_MAT_DROPS } from './monsters-c7i.js?v=a8f9a6908581';
import { C8A_MAT_DROPS } from './monsters-c8a.js?v=a8f9a6908581';
import { C8B_MAT_DROPS } from './monsters-c8b.js?v=a8f9a6908581';
import { C8C_MAT_DROPS } from './monsters-c8c.js?v=a8f9a6908581';
import { C8R_MAT_DROPS } from './monsters-c8r.js?v=a8f9a6908581';
import { C9A_MAT_DROPS } from './monsters-c9a.js?v=a8f9a6908581';
import { C9B_MAT_DROPS } from './monsters-c9b.js?v=a8f9a6908581';
import { C9C_MAT_DROPS } from './monsters-c9c.js?v=a8f9a6908581';
import { C9D_MAT_DROPS } from './monsters-c9d.js?v=a8f9a6908581';
import { C10A_MAT_DROPS } from './monsters-c10a.js?v=a8f9a6908581';

import { C10B_MAT_DROPS } from './monsters-c10b.js?v=a8f9a6908581';

import { C10C_MAT_DROPS } from './monsters-c10c.js?v=a8f9a6908581';

import { C11A_MAT_DROPS } from './monsters-c11a.js?v=a8f9a6908581';

import { C11B_MAT_DROPS } from './monsters-c11b.js?v=a8f9a6908581';

import { C11C_MAT_DROPS } from './monsters-c11c.js?v=a8f9a6908581';

import { C11D_MAT_DROPS } from './monsters-c11d.js?v=a8f9a6908581';

import { C12A_MAT_DROPS } from './monsters-c12a.js?v=a8f9a6908581';

import { C12B_MAT_DROPS } from './monsters-c12b.js?v=a8f9a6908581';

import { C12C_MAT_DROPS } from './monsters-c12c.js?v=a8f9a6908581';

import { C12D_MAT_DROPS } from './monsters-c12d.js?v=a8f9a6908581';

import { C13A_MAT_DROPS } from './monsters-c13a.js?v=a8f9a6908581';

import { C13B_MAT_DROPS } from './monsters-c13b.js?v=a8f9a6908581';

import { C13C_MAT_DROPS } from './monsters-c13c.js?v=a8f9a6908581';

import { C13D_MAT_DROPS } from './monsters-c13d.js?v=a8f9a6908581';

import { QV_MAT_DROPS } from './qv-monsters.js?v=a8f9a6908581';
import { bossRareOf, BOSS_RARE_N, regionRareList, REGION_RARE_N, pickSdGear, SD_DROP_N, SD_GUARD_DROP_N } from './rare-loot.js?v=a8f9a6908581';
import { sdFloorOf } from './secret.js?v=a8f9a6908581';

export const DROP_N = { common: 8, rare: 64, mat: 8 };








export const RARE_DROP_DIV = 2;
const GEAR_TYPES = ['weapon', 'armor', 'shield', 'head', 'acc'];
export function isRareDrop(e) {
if (!e) return false;
if (e.kind === 'rare') return true;
return e.kind === 'common' && (GEAR_TYPES.includes(ITEMS[e.item]?.type) || isStatSeed(e.item));
}




export const MAT_DROPS = {
tsunousagi: ['beast_fang', 8],
kobushi: ['magic_powder', 12],
koumorin: ['beast_fang', 10],
goblin: ['iron_shard', 8],
nemuri: ['magic_powder', 8],
wolf: ['beast_fang', 5],
lamp: ['magic_powder', 6],
armor_crab: ['pretty_shell', 5],
crow: ['wind_feather', 5],
skeleton: ['iron_shard', 6],
dark_bat: ['beast_fang', 6],
rockman: ['iron_shard', 3],
shadow_mage: ['magic_powder', 5],

marine_slime: ['pretty_shell', 6],
wild_gull: ['wind_feather', 4],
shell_knight: ['pretty_shell', 4],
sea_serpent: ['dragon_scale', 5],
wind_imp: ['wind_feather', 6],
ghost_pirate: ['silver_shard', 8],
thunder_imp: ['magic_powder', 5],
storm_bird: ['wind_feather', 4],
coral_golem: ['silver_shard', 5],
storm_soldier: ['silver_shard', 5],

...RARE_MAT_DROPS,

...CH3_MAT_DROPS,

...CH4_MAT_DROPS,

...R23_MAT_DROPS,

...TEMPLE_MAT_DROPS,

...CH5_MAT_DROPS,

...KUMOI_MAT_DROPS,

...HOSHIYOMI_MAT_DROPS,

...EARTH_MAT_DROPS,

...PHANTOM_MAT_DROPS,

...PAST_MAT_DROPS,

...ROAD_MAT_DROPS,

...TOKEI_MAT_DROPS,

kirakira: ['color_stone', 4],

...TOKEI6_MAT_DROPS,

...C7_MAT_DROPS,

...C7S_MAT_DROPS,

...C7I_MAT_DROPS,

...C8A_MAT_DROPS,

...C8B_MAT_DROPS,

...C8C_MAT_DROPS,

...C8R_MAT_DROPS,

...C9A_MAT_DROPS,

...C9B_MAT_DROPS,

...C9C_MAT_DROPS,

...C9D_MAT_DROPS,

...C10A_MAT_DROPS,

...C10B_MAT_DROPS,

...C10C_MAT_DROPS,

...C11A_MAT_DROPS,

...C11B_MAT_DROPS,

...C11C_MAT_DROPS,

...C11D_MAT_DROPS,

...C12A_MAT_DROPS,

...C12B_MAT_DROPS,

...C12C_MAT_DROPS,

...C12D_MAT_DROPS,

...C13A_MAT_DROPS,

...C13B_MAT_DROPS,

...C13C_MAT_DROPS,

...C13D_MAT_DROPS,
...QV_MAT_DROPS,
};

export const STEAL_RARE_MULT = 8;

const entry = (kind, v) => {
const [item, n] = Array.isArray(v) ? v : [v, DROP_N[kind]];
if (!ITEMS[item]) return null;
const N = Math.max(1, Number(n) || DROP_N[kind] || 1);
return { item, kind, n: N, rate: 1 / N };
};


export function monsterDrops(species) {
const d = MONSTERS[species]?.drops;
if (!d || typeof d !== 'object') return [];
const out = [];
for (const id of Array.isArray(d.boss) ? d.boss : d.boss ? [d.boss] : []) {
if (ITEMS[id]) out.push({ item: id, kind: 'boss', n: 1, rate: 1 });
}

for (const id of Array.isArray(d.bonus) ? d.bonus : []) {
if (ITEMS[id]) out.push({ item: id, kind: 'bonus', n: 1, rate: 1 });
}

const br = bossRareOf(species);
if (br) out.push({ item: br, kind: 'brare', n: BOSS_RARE_N, rate: 1 / BOSS_RARE_N });
if (d.rare) out.push(entry('rare', d.rare));
if (d.common) out.push(entry('common', d.common));
if (MAT_DROPS[species]) out.push(entry('mat', MAT_DROPS[species]));

if (!MONSTERS[species]?.boss) {
for (const e of out) {
if (!e || !isRareDrop(e)) continue;
e.baseRate = e.rate;
e.n *= RARE_DROP_DIV;
e.rate = 1 / e.n;
}
}
return out.filter(Boolean);
}



export function rollDrops(species, rng, where = null) {
const list = monsterDrops(species);
const out = list.filter((x) => x.kind === 'boss' || x.kind === 'bonus').map((x) => x.item);
const brare = list.find((x) => x.kind === 'brare');
if (brare && rng.chance(brare.rate)) out.push(brare.item);
const rare = list.find((x) => x.kind === 'rare');
const common = list.find((x) => x.kind === 'common');
const mat = list.find((x) => x.kind === 'mat');

const f = where?.map ? sdFloorOf(where.map) : 0;
const sdId = f ? pickSdGear(rng, f) : null;
const region = regionRareList(species);

const div = MONSTERS[species]?.boss ? 1 : RARE_DROP_DIV;
if (sdId && rng.chance(1 / (MONSTERS[species]?.boss ? SD_GUARD_DROP_N : SD_DROP_N * div))) out.push(sdId);
else if (region.length && rng.chance(1 / (REGION_RARE_N * div))) out.push(rng.pick(region));
else if (rare && rng.chance(rare.rate)) out.push(rare.item);
else if (common && rng.chance(common.rate)) out.push(common.item);
else if (mat && rng.chance(mat.rate)) out.push(mat.item);
return out;
}


export function isStatSeed(id) {
const e = ITEMS[id]?.effect;
return !!e && (e.type === 'seed' || (Array.isArray(e.parts) && e.parts.some((p) => p.type === 'seed')));
}

export const STEAL_SEED_MAX = 1 / 3;


export function stealPick(species, rng) {
const list = monsterDrops(species);
const rare = list.find((x) => x.kind === 'rare');
const common = list.find((x) => x.kind === 'common');
const p = (x, cap) => Math.min(isStatSeed(x.item) ? STEAL_SEED_MAX : cap, (x.baseRate ?? x.rate) * STEAL_RARE_MULT);
if (rare && rng.chance(p(rare, 0.5))) return rare.item;
if (common && isStatSeed(common.item)) return rng.chance(p(common, 1)) ? common.item : null;
if (common) return common.item;
return rare && !isStatSeed(rare.item) ? rare.item : null;
}
