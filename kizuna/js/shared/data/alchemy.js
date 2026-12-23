













import { ITEMS, baseItemId } from './items.js?v=bcf5f347c9f8';
import { UPGRADE_TYPES, CAP_UP_MAX, LB_MAX, lbId, upgradeLimit } from './items-forge.js?v=bcf5f347c9f8';
import { ALCHEMY_POT, ALCHEMY_MEMO, REBIRTH_START, REBIRTH } from './items-alchemy.js?v=bcf5f347c9f8';
import { isShopGear } from './items-rare.js?v=bcf5f347c9f8';

import { KUMOI_RECIPES } from './items-kumoi.js?v=bcf5f347c9f8';
import { HOSHIYOMI_RECIPES } from './items-hoshiyomi.js?v=bcf5f347c9f8';
import { EARTH_RECIPES } from './items-earth.js?v=bcf5f347c9f8';
import { CASTLE_RECIPES } from './items-castle.js?v=bcf5f347c9f8';
import { PAST_RECIPES } from './items-past.js?v=bcf5f347c9f8';
import { TOKEI6_RECIPES } from './items-tokei6.js?v=bcf5f347c9f8';

import { ALCH_R65_RECIPES, ALCH_R65_TIER_FLAG, ALCH_R65_KEEPER } from './items-craft-r65.js?v=bcf5f347c9f8';

export { ALCHEMY_POT, ALCHEMY_MEMO, CAP_UP_MAX, LB_MAX };


export const POT_FLAG = 'c2_port_seen';

export const TIER_FLAG = { 1: null, 2: null, 3: 'c3_start', 4: 'c4_start', 5: 'c4_clear', ...ALCH_R65_TIER_FLAG };

export const MERGE_RECIPE = 'r_merge';



export const POT_FAST_JOBS = ['alchemist', 'state_alchemist', 'fullmetal'];

POT_FAST_JOBS.push('truth_gate');
export const POT_FAST_RATE = 2;


export function potSteps(out, merge = false) {
if (merge) return 40;
const it = ITEMS[out];
if (!it || it.type === 'use' || it.type === 'mat') return 30;
const r = it.rarity || 0;
return r >= 4 ? 60 : r === 3 ? 50 : 40;
}


const R = (id, tier, out, ...ins) => ({ id, tier, out, ins });
export const RECIPES = [

R('r_jou_herb', 1, 'jou_herb', 'herb', 'herb'),
R('r_panacea', 1, 'panacea', 'herb', 'antidote', 'moonherb'),
R('r_moonherb', 1, 'moonherb', 'antidote', 'antidote'),
R('r_holy_water', 1, 'holy_water', 'herb', 'magic_powder'),
R('r_magic_water', 1, 'magic_water', 'holy_water', 'magic_powder', 'magic_powder'),
R('r_return_wing', 1, 'return_wing', 'wind_feather', 'wind_feather'),
R('r_smoke_ball', 1, 'smoke_ball', 'jelly', 'magic_powder'),
R('r_revive', 1, 'revive_flower', 'moonherb', 'magic_water', 'seed_hp'),
R('r_silver', 1, 'silver_shard', 'iron_shard', 'iron_shard', 'iron_shard'),
R('r_fang_spear', 1, 'fang_spear', 'bronze_spear', 'beast_fang', 'beast_fang'),
R('r_feather_hat', 1, 'feather_hat', 'pointy_hat', 'wind_feather', 'wind_feather'),
R('r_forest_sage', 1, 'forest_sage_staff', 'treant_staff', 'magic_powder', 'wind_feather'),
R('r_rock_king', 1, 'rock_king_fist', 'goldoon_fist', 'iron_shard', 'iron_shard'),
R('r_goldsilver', 1, 'goldsilver_axe', 'gold_axe', 'iron_axe', 'silver_shard'),

R('r_toku_herb', 2, 'toku_herb', 'jou_herb', 'jou_herb'),
R('r_elf_drink', 2, 'elf_drink', 'magic_water', 'magic_water', 'seed_mag'),
R('r_dragon_scale', 2, 'dragon_scale', 'silver_shard', 'silver_shard', 'pretty_shell'),
R('r_shell_mail', 2, 'shell_mail', 'leather_armor', 'pretty_shell', 'pretty_shell'),
R('r_wind_brooch', 2, 'wind_brooch', 'fang_charm', 'wind_feather', 'silver_shard'),
R('r_ocean_whip', 2, 'ocean_whip', 'kraken_whip', 'dragon_scale'),
R('r_fujin', 2, 'fujin_helm', 'storm_general_helm', 'wind_feather', 'silver_shard'),
R('r_otohime', 2, 'otohime_shield', 'mermaid_shield', 'pretty_shell', 'pretty_shell'),

R('r_ice_crystal', 3, 'ice_crystal', 'white_snowball', 'white_snowball', 'white_snowball'),
R('r_star_iron', 3, 'star_iron', 'dragon_scale', 'dragon_scale', 'star_shard'),
R('r_flame_axe', 3, 'flame_axe', 'steel_axe', 'flame_stone', 'flame_stone'),
R('r_frost_robe', 3, 'frost_robe', 'snow_robe', 'ice_crystal', 'ice_crystal'),
R('r_winter_goddess', 3, 'winter_goddess_robe', 'mammoth_fur', 'ice_crystal', 'ice_crystal'),
R('r_hephaestus', 3, 'hephaestus_hammer', 'magma_hammer', 'flame_stone', 'flame_stone'),
R('r_walpurgis', 3, 'walpurgis_broom', 'witch_broom', 'witch_hat'),
R('r_gae_bolg', 3, 'gae_bolg', 'guardian_halberd', 'star_iron'),

R('r_ifrit', 4, 'ifrit_sword', 'majin_scimitar', 'dragon_scale', 'flame_stone'),
R('r_pharaoh', 4, 'pharaoh_staff', 'ankh_staff', 'revive_flower'),
R('r_mermaid', 4, 'mermaid_dress', 'seawitch_dress', 'pretty_shell', 'pretty_shell'),

R('r_dragon_slayer', 5, 'dragon_slayer', 'old_fang_sword', 'dragon_scale', 'star_iron'),
R('r_senrigan', 5, 'senrigan_helm', 'hundred_eye_helm', 'star_shard', 'star_shard'),
...KUMOI_RECIPES,
...HOSHIYOMI_RECIPES,

...EARTH_RECIPES,

...CASTLE_RECIPES,

...PAST_RECIPES,

...TOKEI6_RECIPES,

...ALCH_R65_RECIPES,

...REBIRTH_START.map((x) => ({ ...R(x.id, 2, x.to, x.from, x.mat, 'star_shard'), reborn: true })),
];
export const RECIPE_BY_ID = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

export const STARTER_RECIPES = ['r_jou_herb', 'r_panacea', 'r_silver'];

export const KEEPER_RECIPES = {

town: ['r_reborn_sword', 'r_reborn_bat', 'r_fang_spear', 'r_feather_hat', 'r_rock_king', 'r_goldsilver'],
port: ['r_reborn_boomerang', 'r_reborn_staff', 'r_shell_mail', 'r_wind_brooch', 'r_otohime', 'r_dragon_scale'],
kanatoko: ['r_reborn_bokuto', 'r_flame_axe', 'r_frost_robe', 'r_hephaestus', 'r_star_iron'],
};

KEEPER_RECIPES.town.push(...ALCH_R65_KEEPER);


const key = (ids) => ids.map((id) => baseItemId(id)).sort().join('|');
const BY_KEY = new Map(RECIPES.map((r) => [key(r.ins), r]));


export function alchemyOf(c) {
const a = c?.alchemy;
return a && typeof a === 'object' ? a : {};
}
export const hasPot = (c) => Array.isArray(c?.keyItems) && c.keyItems.includes(ALCHEMY_POT);
export function knownRecipes(c) {
const k = alchemyOf(c).known;
return Array.isArray(k) ? k.filter((id) => RECIPE_BY_ID[id]) : [];
}
export const knowsRecipe = (c, id) => id === MERGE_RECIPE || knownRecipes(c).includes(id);


export function capUp(c, id) {
const n = alchemyOf(c).cap?.[baseItemId(id)];
return Number.isInteger(n) ? Math.max(0, Math.min(CAP_UP_MAX, n)) : 0;
}


export function isMergePair(ids) {
if (!Array.isArray(ids) || ids.length !== 2) return false;
const [a, b] = ids.map((id) => ITEMS[id]);
return !!a && !!b && UPGRADE_TYPES.includes(a.type) && baseItemId(ids[0]) === baseItemId(ids[1]) && !isShopGear(ITEMS[baseItemId(ids[0])]);
}

export const LB_STEPS = 60;

export function limitMerge(ids, c = null) {
const base = baseItemId(ids[0]);
const it = ITEMS[base];
if (REBIRTH[base] || Object.values(REBIRTH).some((r) => r.to === base)) return { why: 'rebirth' };
const top = upgradeLimit(it) + capUp(c, base);
const xs = ids.map((id) => ITEMS[id]);
if (xs.some((x) => (x.plus || 0) < top)) return { why: 'capMax' };
const k = Math.max(...xs.map((x) => x.lb || 0)) + 1;
if (k > LB_MAX) return { why: 'lbMax' };
const n = Math.max(...xs.map((x) => x.plus || 0));
const out = lbId(base, n, k);
return ITEMS[out] ? { out, k } : { why: 'lbMax' };
}

function isShopPair(ids) {
if (!Array.isArray(ids) || ids.length !== 2 || baseItemId(ids[0]) !== baseItemId(ids[1])) return false;
const it = ITEMS[baseItemId(ids[0])];
return !!it && UPGRADE_TYPES.includes(it.type) && isShopGear(it);
}



export function matchPot(ids, c = null) {
if (!Array.isArray(ids) || ids.length < 2 || ids.length > 3 || ids.some((id) => !ITEMS[id] || ITEMS[id].type === 'key')) return { ok: false, why: 'bad' };
if (isMergePair(ids)) {
const base = baseItemId(ids[0]);

const [a, b] = ids.map((id) => ITEMS[id]);
const better = (a.plus || 0) > (b.plus || 0) || ((a.plus || 0) === (b.plus || 0) && (a.lb || 0) >= (b.lb || 0)) ? ids[0] : ids[1];
if (capUp(c, base) < CAP_UP_MAX) return { ok: true, recipe: MERGE_RECIPE, out: better, merge: base, steps: potSteps(better, true) };

const lb = limitMerge(ids, c);
if (lb.why) return { ok: false, why: lb.why };
return { ok: true, recipe: MERGE_RECIPE, out: lb.out, merge: base, lb: lb.k, steps: LB_STEPS };
}
const r = BY_KEY.get(key(ids));
if (!r || !ITEMS[r.out]) return { ok: false, why: isShopPair(ids) ? 'shop' : 'none' };
return { ok: true, recipe: r.id, out: r.out, steps: potSteps(r.out) };
}


export function tierOpen(tier, hasFlag = () => false) {
const f = TIER_FLAG[tier];
return f === undefined ? false : !f || hasFlag(f);
}

export function learnableRecipes(c, hasFlag = () => false, pool = null) {
const known = new Set(knownRecipes(c));
return RECIPES.filter((r) => (!pool || pool.includes(r.id)) && !known.has(r.id) && tierOpen(r.tier, hasFlag) && ITEMS[r.out])
.sort((a, b) => a.tier - b.tier);
}


export function insText(ins) {
return ins.map((id) => ITEMS[id]?.name || id).join('＋');
}

export function recipeText(id) {
const r = RECIPE_BY_ID[id];
if (!r) return id === MERGE_RECIPE ? '同じ武具＋同じ武具 → 鍛えられる回数が1増える' : '';
return `${insText(r.ins)} → ${ITEMS[r.out]?.name || r.out}`;
}


export function pickIngredients(c, recipeId) {
const r = RECIPE_BY_ID[recipeId];
if (!r) return null;
const bag = new Map((c?.items || []).map((e) => [e.id, e.n]));
const out = [];
for (const want of r.ins) {

const cands = [...bag.entries()].filter(([id, n]) => n > 0 && baseItemId(id) === want).sort((a, b) => (ITEMS[a[0]].plus || 0) - (ITEMS[b[0]].plus || 0));
if (!cands.length) return null;
const id = cands[0][0];
bag.set(id, bag.get(id) - 1);
out.push(id);
}
return out;
}


export function recipeLack(c, recipeId) {
const r = RECIPE_BY_ID[recipeId];
if (!r) return [];
const need = new Map();
for (const id of r.ins) need.set(id, (need.get(id) || 0) + 1);
const have = (id) => (c?.items || []).filter((e) => baseItemId(e.id) === id).reduce((a, e) => a + (e.n || 0), 0);
return [...need].filter(([id, n]) => have(id) < n).map(([id, n]) => ({ id, need: n, have: have(id) }));
}
