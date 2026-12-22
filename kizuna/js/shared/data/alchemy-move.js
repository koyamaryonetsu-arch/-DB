






import { ITEMS, sellPrice } from './items.js?v=a8f9a6908581';
import { RECIPES as ALCH_RECIPES, TIER_FLAG, POT_FLAG, MERGE_RECIPE } from './alchemy.js?v=a8f9a6908581';


export const SHOP_ITEMS = { jou_herb: 40, toku_herb: 90, panacea: 150 };
const EARLY = ['port_item', 'kanatoko_item', 'yunoha_item', 'safara_item', 'duna_item', 'hanono_item', 'hoshiyomi_item', 'hanono9_item', 'past_item'];
export const SHOP_ADD = Object.fromEntries(EARLY.map((sid) => [sid, ['jou_herb', ...(sid === 'port_item' ? [] : ['toku_herb']), 'panacea']]));


export const CUT = {

r_moonherb: 'shop', r_holy_water: 'shop', r_magic_water: 'drop', r_return_wing: 'shop', r_smoke_ball: 'shop',
r_elf_drink: 'drop', r_life_seed: 'drop', r_wise_seed: 'drop',

r_fang_spear: 'dup', r_feather_hat: 'dup', r_shell_mail: 'dup', r_wind_brooch: 'dup', r_flame_axe: 'dup', r_frost_robe: 'dup',
r_root_seed: 'dup', r_past_sand_seed: 'dup',

r_earth_light_sword: 'noMat', r_earth_moon_mail: 'noMat', r_castle_dawn_sword: 'noMat', r_castle_ember_mail: 'noMat',
r_castle_pearl_crown: 'noMat', r_past_sand_sword: 'noMat', r_past_gear_mail: 'noMat',
};
export const CUT_WHY = { shop: '店で買える', drop: '魔物・宝箱で手に入る', dup: '同じ物のレシピがある', noMat: '材料がもう手に入らない' };


export const moveOpen = (tier) => (tier <= 2 ? POT_FLAG : TIER_FLAG[tier] || POT_FLAG);

export const moveGold = (out) => Math.max(10, Math.ceil(sellPrice(out) / 10) * 10);


export function moveOf(recipe) {
if (!recipe || recipe.id === MERGE_RECIPE) return 'cut';
if (CUT[recipe.id]) return 'cut';
if (SHOP_ITEMS[recipe.out] !== undefined) return 'shop';
return 'forge';
}


export function movedForgeRecipes(skip = new Set()) {
const out = [];
const seen = new Set(skip);
for (const r of ALCH_RECIPES) {
if (moveOf(r) !== 'forge' || seen.has(r.out) || !ITEMS[r.out]) continue;
seen.add(r.out);
const mats = new Map();
for (const id of r.ins) mats.set(id, (mats.get(id) || 0) + 1);
out.push({ id: r.out, gold: moveGold(r.out), mats: [...mats], open: moveOpen(r.tier), from: r.id });
}
return out;
}


export function addMovedShops(shops) {
for (const [sid, list] of Object.entries(SHOP_ADD)) {
const sh = shops?.[sid];

if (!sh || (sh.more || []).some((m) => m.r117)) continue;
sh.more = [...(sh.more || []), { show: {}, items: list.filter((id) => ITEMS[id]), r117: true }];
}
}
