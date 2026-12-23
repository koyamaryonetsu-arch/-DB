











import { RANK_MAX } from './items.js?v=fa5bfdad8296';
import { RECIPE_OPEN } from './forge.js?v=fa5bfdad8296';
import { C12A_SHOP_OPEN, C12A_SHOP_RANK } from '../maps/c12a-flags.js?v=fa5bfdad8296';


export const SHOP_RANK_TOP = C12A_SHOP_RANK;



export const STORY_SHOP_RANK_OPEN = { 14: 'c9_festival', 15: 'c10_start', 16: 'c11a_start', [C12A_SHOP_RANK]: C12A_SHOP_OPEN };




export const SHOP_RANK_K = {
16: { lo: 2.32, mid: 2.33, hi: 2.34 },
[C12A_SHOP_RANK]: { lo: 2.48, mid: 2.49, hi: 2.5 },
};


export function equipRankOfShop(r) {
const n = Math.floor(Number(r) || 0);
return Math.max(1, Math.min(RANK_MAX, n));
}


export function storyShopRank(c) {
const has = (f) => !!c?.flags?.[f];
let best = 2;
for (const [r, f] of Object.entries(RECIPE_OPEN)) if ((!f || has(f)) && Number(r) > best) best = Number(r);
for (const [r, f] of Object.entries(STORY_SHOP_RANK_OPEN)) if (f && has(f) && Number(r) > best) best = Number(r);
return Math.min(SHOP_RANK_TOP, best);
}
