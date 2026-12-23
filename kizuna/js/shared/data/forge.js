















import { ITEMS, sellPrice } from './items.js?v=920969a41edb';
import { UPGRADE_TYPES, upgradeId, upgradeLimit, addUpgradeItems, CAP_UP_MAX, LB_MAX, lbId } from './items-forge.js?v=920969a41edb';
import { isShopGear } from './items-rare.js?v=920969a41edb';
import { CH3_RECIPES } from './items-ch3.js?v=920969a41edb';
import { REBIRTH } from './items-alchemy.js?v=920969a41edb';
import { capUp } from './alchemy.js?v=920969a41edb';

import { FORGE_R65_OPEN, FORGE_R65_RECIPES } from './items-craft-r65.js?v=920969a41edb';

import { movedForgeRecipes } from './alchemy-move.js?v=920969a41edb';


addUpgradeItems(ITEMS);



export const RECIPE_OPEN = { 2: null, 3: 'c1_treant', 4: 'c2_port', 5: 'c2_clear', ...FORGE_R65_OPEN };


export const RECIPES = [

{ id: 'fang_spear', gold: 180, mats: [['beast_fang', 4], ['iron_shard', 1]] },
{ id: 'wolf_claw', gold: 150, mats: [['beast_fang', 5]] },
{ id: 'jelly_robe', gold: 150, mats: [['jelly', 6], ['magic_powder', 2]] },
{ id: 'fang_charm', gold: 250, mats: [['beast_fang', 6], ['magic_powder', 1]] },

{ id: 'flame_sword', gold: 650, mats: [['iron_shard', 5], ['magic_powder', 3]] },
{ id: 'feather_hat', gold: 320, mats: [['wind_feather', 4], ['beast_fang', 2]] },
{ id: 'shell_mail', gold: 520, mats: [['pretty_shell', 5], ['iron_shard', 2]] },
{ id: 'wind_brooch', gold: 450, mats: [['wind_feather', 4], ['magic_powder', 2]] },

{ id: 'thunder_staff', gold: 1000, mats: [['magic_powder', 6], ['silver_shard', 2]] },
{ id: 'dragon_shield', gold: 1100, mats: [['dragon_scale', 3], ['silver_shard', 2]] },
{ id: 'shell_necklace', gold: 800, mats: [['pretty_shell', 8], ['silver_shard', 1]] },

{ id: 'storm_sword', gold: 3200, mats: [['silver_shard', 5], ['iron_shard', 8], ['wind_feather', 5]] },
{ id: 'dragon_mail', gold: 3600, mats: [['dragon_scale', 5], ['silver_shard', 4]] },

...CH3_RECIPES,

...FORGE_R65_RECIPES,
];

RECIPES.push(...movedForgeRecipes(new Set(RECIPES.map((r) => r.id))));

export function recipeOf(id) {
return RECIPES.find((r) => r.id === id) || null;
}


export function recipeOpen(recipe, hasFlag = () => false) {

if (recipe?.open) return hasFlag(recipe.open);
const flag = RECIPE_OPEN[ITEMS[recipe?.id]?.rank];
if (flag === undefined) return false;
return !flag || hasFlag(flag);
}

export function openRecipes(hasFlag = () => false) {
return RECIPES.filter((r) => ITEMS[r.id] && recipeOpen(r, hasFlag));
}



const UP_GOLD = [0.25, 0.5, 0.8, 1.1, 1.5, 2.0, 2.6, 3.3];


let viewer = null;
export function setForgeViewer(fn) {
viewer = typeof fn === 'function' ? fn : null;
}
const viewerChar = () => (viewer ? viewer() : null);


export function upgradeMat(it) {
if (it.upMat) return it.upMat;
switch (it.type) {
case 'weapon': return { staff: 'magic_powder', whip: 'beast_fang', fan: 'wind_feather' }[it.cat] || 'iron_shard';
case 'armor': return { heavy: 'iron_shard', robe: 'magic_powder' }[it.armorType] || 'beast_fang';
case 'head': return it.helm ? 'iron_shard' : it.bonus?.mag > 0 ? 'magic_powder' : 'beast_fang';
default: return 'iron_shard';
}
}


function worth(id) {
const it = ITEMS[id];
return Math.max(20 * (it.rank || 1), it.price > 0 ? it.price : Math.round(sellPrice(id) * 4 / 3));
}



export function maxPlus(id, c = viewerChar()) {
const it = ITEMS[id];
if (!it || !UPGRADE_TYPES.includes(it.type)) return 0;
const lim = upgradeLimit(ITEMS[it.base || id] || it);

return lim ? lim + capUp(c, it.base || id) : 0;
}

export function isShopForge(id) {
const it = ITEMS[id];
return !!it && UPGRADE_TYPES.includes(it.type) && isShopGear(ITEMS[it.base || id] || it);
}


export function rebirthOf(id) {
const base = ITEMS[id]?.base || id;
const rb = REBIRTH[base];

if (!rb || !ITEMS[base] || !ITEMS[rb.to] || (isShopGear(ITEMS[base]) && !rb.shop)) return null;
return { ...rb, at: Number.isInteger(rb.at) ? rb.at : upgradeLimit(ITEMS[base]) + CAP_UP_MAX };
}


export function forgeTop(id, c = viewerChar()) {
const rb = rebirthOf(id);
return Math.max(maxPlus(id, c), rb ? rb.at : 0);
}



export const LIMIT_STONE = 'limit_stone';
export const LIMIT_BREAK_OPEN = false;


const REBORN_TO = new Set(Object.values(REBIRTH).filter((r) => !r.lbOk).map((r) => r.to));
export const lbOf = (id) => ITEMS[id]?.lb || 0;

const nextId = (id, n) => lbId(ITEMS[id]?.base || id, n, lbOf(id));

export function canLimitBreak(id, c = viewerChar()) {
if (!LIMIT_BREAK_OPEN) return false;
const it = ITEMS[id];
if (!it || !UPGRADE_TYPES.includes(it.type) || rebirthOf(id) || REBORN_TO.has(it.base || id)) return false;
const top = maxPlus(id, c);
const plus = it.plus || 0;
return top > 0 && plus >= top && lbOf(id) < LB_MAX && !!ITEMS[lbId(it.base || id, plus, lbOf(id) + 1)];
}

export function canUpgrade(id, c = viewerChar()) {
const it = ITEMS[id];

if (it?.type === 'acc' && rebirthOf(id)) return (it.plus || 0) === rebirthOf(id).at;
if (!it || !UPGRADE_TYPES.includes(it.type)) return false;
const plus = it.plus || 0;
const rb = rebirthOf(id);
if (rb && plus === rb.at) return true;
if (plus < forgeTop(id, c) && ITEMS[nextId(id, plus + 1)]) return true;
return canLimitBreak(id, c);
}



export function upgradeCost(id, c = viewerChar()) {
if (!canUpgrade(id, c)) return null;
const it = ITEMS[id];
const base = it.base || id;
const b = ITEMS[base];
const n = (it.plus || 0) + 1;
const rb = rebirthOf(id);

if (rb && n === rb.at + 1) return { from: id, to: rb.keep && ITEMS[upgradeId(rb.to, rb.at)] ? upgradeId(rb.to, rb.at) : rb.to, base, n, gold: rb.gold, mats: rb.mats.map(([m, k]) => [m, k]), over: true, reborn: true, ...(rb.need ? { need: rb.need } : {}) };
const rank = b.rank || 1;

if (!(n - 1 < forgeTop(id, c) && ITEMS[nextId(id, n)])) {
const k = lbOf(id) + 1;
const p = n - 1;
const gold = Math.max(3000 * k, 10 * (p + k) * rank, Math.round((worth(base) * (UP_GOLD[Math.min(UP_GOLD.length, p) - 1] + 0.5 * k)) / 10) * 10);
return { from: id, to: lbId(base, n - 1, k), base, n: n - 1, lb: k, gold, mats: [[LIMIT_STONE, k], ['star_shard', 2 + k]], limit: true };
}
const gold = Math.max(10 * n * rank, Math.round((worth(base) * UP_GOLD[n - 1]) / 10) * 10);
const mats = [[upgradeMat(b), n + Math.floor((rank - 1) / 2)]];
if (rank >= 4) mats.push(['silver_shard', n]);

if (n >= 3) mats.push(['star_shard', n - 2 + (rank >= 4 ? 1 : 0)]);
const out = { from: id, to: nextId(id, n), base, n, gold, mats };
if (n > maxPlus(id, c)) out.over = true;
return out;
}


export function lackOf(c, cost) {
const have = (id) => (c?.items || []).find((e) => e.id === id)?.n || 0;
const mats = (cost?.mats || []).filter(([id, n]) => have(id) < n).map(([id, n]) => ({ id, need: n, have: have(id) }));
return { gold: Math.max(0, (cost?.gold || 0) - (c?.gold || 0)), mats, ok: !mats.length && (c?.gold || 0) >= (cost?.gold || 0) };
}
