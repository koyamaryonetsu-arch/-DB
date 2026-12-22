









export const WATER_VALUES = { weak: 1.5, weakSoft: 1.25, none: 1, resistSoft: 0.75, resist: 0.5, metal: 0 };



export const WATER_BOSS_WEAK_MAX = 1.25;


export const WATER_OVERRIDE = {

charmander: 1.5, charmeleon: 1.5, charizard: 1.5, flareon: 1.5,
squirtle: 0.5, wartortle: 0.5, blastoise: 0.5, vaporeon: 0.5,
bulbasaur: 0.5, ivysaur: 0.5, venusaur: 0.5,
pikachu: 1, raichu: 1, eevee: 1, jolteon: 1, umbreon: 1, snorlax: 1, gengar: 1, mew: 1,

sand_clock: 1, geardon: 1, carillon: 1,

dry_frog: 1,

c8_hades: 1,

c8_bowser: 1,

c12c_bubbleboy: 0.5,

c12d_gabryu: 0.5,
};


export const WATER_SEA = [
'marine_slime', 'hedoron', 'frog', 'armor_crab', 'shell_knight', 'sea_serpent', 'coral_golem', 'glow_jelly',
'tobiuo', 'uzumaki_gai', 'hoseki_game', 'kiba_walrus', 'penguin_knight', 'sand_crab', 'crab_star',
'water_spirit', 'water_dragon', 'prison_guard', 'water_prison', 'mirror_jelly', 'shade_serpent', 'foam_siren', 'star_jelly',
'ss_kraken', 'giant_squid', 'tm_king', 'tm_serpent', 'morgana', 'morgana_true', 'phantom_morgana',

'uzu_eel', 'gesso', 'water_youma', 'c7_gate', 'c7_gate_b', 'c7_temple', 'c7_shell',

'pukupuku', 'fish_pirate',

'ar_leviathan', 'ar_bubble_crab', 'ar_glow_jelly',

'bone_fish', 'biri_jelly', 'hydran',

'tm_deep_dragon', 'tm_crab_king', 'tm_sea_queen',

'c12d_slime', 'c12d_crab', 'c12d_fish',

'c13d_jelly', 'c13d_serpent',
];



export const WATER_FIRE = ['lantern_ghost', 'ryuou_grandson'];


export const WATER_SAND = [
'sand_slime', 'sand_golem', 'sand_sprite', 'sandstorm_spirit', 'sandstone_golem', 'haniwa_soldier',
'sand_worm', 'sand_shark', 'ar_shark', 'ar_sharkking', 'sand_whale',

'c10b_sand',

'c12c_frog', 'c12c_vulture', 'c12c_bonefish',
];


export const WATER_ROCK = [
'rockman', 'rock_shard', 'golem', 'goldoon', 'tm_golem', 'ss_goldoon', 'stone_keeper', 'dragon_statue', 'trial_guardian',
'gargoyle', 'stone_gargoyle', 'ruin_sentinel',

'dosshiin',

'c12d_golem',

'c13d_gargoyle',
];


export const WATER_MACHINE = [
'clockwork_knight', 'buriki', 'clockwork_guard', 'sky_guard', 'gear_beetle', 'chrono_knight', 'cog_roller',
'killer', 'killer_karakuri', 'castle_armor', 'ss_sky_giant',

'buriki_koopa', 'dodeka_killer',

'c12c_guard', 'c12c_beetle', 'c12c_spider',
];

const ELEMS7 = ['fire', 'ice', 'wind', 'blast', 'bolt', 'light', 'dark'];
const SEA = new Set(WATER_SEA), FIRE = new Set(WATER_FIRE), SAND = new Set(WATER_SAND), ROCK = new Set(WATER_ROCK), MACHINE = new Set(WATER_MACHINE);


export const isMetalResist = (r) => !!r && ELEMS7.every((k) => r[k] === 0);

export const isFireBody = (id, m) => FIRE.has(id) || ((m.resist?.fire ?? 1) <= 0.5 && (m.resist?.ice ?? 1) >= 1.2);


export function waterRuleOf(id, m) {
const r = m?.resist || {};
if (Object.prototype.hasOwnProperty.call(r, 'water') && !AUTO.has(r)) return { value: r.water, rule: 'data' };
let out;
if (Object.prototype.hasOwnProperty.call(WATER_OVERRIDE, id)) out = { value: WATER_OVERRIDE[id], rule: 'override' };
else if (m.metal || isMetalResist(r)) out = { value: WATER_VALUES.metal, rule: 'metal' };
else if (SEA.has(id)) out = { value: WATER_VALUES.resist, rule: 'sea' };
else if (isFireBody(id, m)) out = { value: m.race === 'dragon' ? WATER_VALUES.weakSoft : WATER_VALUES.weak, rule: 'fire' };
else if (SAND.has(id)) out = { value: WATER_VALUES.weak, rule: 'sand' };
else if (ROCK.has(id)) out = { value: WATER_VALUES.weakSoft, rule: 'rock' };
else if (MACHINE.has(id)) out = { value: WATER_VALUES.weakSoft, rule: 'machine' };
else if ((r.ice ?? 1) <= 0.5) out = { value: WATER_VALUES.resistSoft, rule: 'ice' };
else if (m.race === 'plant') out = { value: WATER_VALUES.resistSoft, rule: 'plant' };
else out = { value: WATER_VALUES.none, rule: 'none' };


if (m.boss && out.rule !== 'override' && out.value > 1) {
const cap = Math.min(WATER_BOSS_WEAK_MAX, Math.max(1, ...ELEMS7.map((k) => r[k] ?? 1)));
if (out.value > cap) out = { value: cap, rule: `${out.rule}+boss` };
}
return out;
}


const AUTO = new WeakSet();

export const WATER_RULE = {};



export function applyWater(table) {
for (const id of Object.getOwnPropertyNames(table)) {
const m = table[id];
if (!m || typeof m !== 'object') continue;
const { value, rule } = waterRuleOf(id, m);
m.resist = { ...(m.resist || {}), water: value };
AUTO.add(m.resist);
WATER_RULE[id] = rule;
}
return table;
}
