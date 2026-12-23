





import { ITEMS } from './items.js?v=fa5bfdad8296';
import { SHOPS } from './shops.js?v=fa5bfdad8296';
import { rareIds } from './rare-loot.js?v=fa5bfdad8296';
import { SD_POTIONS } from './items-secret.js?v=fa5bfdad8296';
import { makeRng } from '../rng.js?v=fa5bfdad8296';
import { sdFloorSeed } from './secret.js?v=fa5bfdad8296';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const SD_SHOP_KEEPER = '不思議な商人';
export const SD_SHOP_GEAR = 3;


export const sdShopRank = (f) => clamp(2 + Math.floor(f / 8), 2, 8);
export function sdShopRarityWeights(f) {
if (f < 15) return [{ k: 2, w: 4 }, { k: 3, w: 1 }];
if (f < 35) return [{ k: 2, w: 1 }, { k: 3, w: 1 }];
return [{ k: 2, w: 1 }, { k: 3, w: 4 }];
}

export const sdShopPrice = (id) => Math.max(200, Math.round(((ITEMS[id]?.sell || 50) * 4) / 10) * 10);

let gearCache = null;
const shopGear = () => (gearCache ||= [...rareIds('tm'), ...rareIds('boss'), ...rareIds('region')].filter((id) => ITEMS[id] && ITEMS[id].rarity >= 1 && ITEMS[id].rarity <= 3));


export function sdShopStock(f, seed) {
const r = makeRng((sdFloorSeed(f, seed) ^ 0x5409) >>> 0);
const R = sdShopRank(f);
const all = shopGear();
const gear = [];
for (let i = 0; i < SD_SHOP_GEAR * 3 && gear.length < SD_SHOP_GEAR; i++) {
const rar = r.weighted(sdShopRarityWeights(f)).k;
let list = all.filter((id) => !gear.includes(id) && ITEMS[id].rarity === rar && ITEMS[id].rank <= R && ITEMS[id].rank >= R - 2);
if (!list.length) list = all.filter((id) => !gear.includes(id) && ITEMS[id].rank <= R && ITEMS[id].rank >= R - 3);
if (list.length) gear.push(r.pick(list));
}
const potions = r.shuffle(Object.keys(SD_POTIONS)).slice(0, r.chance(0.35) ? 3 : 2);
return { gear, potions };
}

export const sdShopId = (f, seed) => `sdshop_${f}_${(seed >>> 0).toString(36)}`;

const made = [];
export function ensureSdShop(f, seed) {
const id = sdShopId(f, seed);
if (SHOPS[id]) return id;
const { gear, potions } = sdShopStock(f, seed);
const items = [...potions, ...gear];
const prices = Object.fromEntries(gear.map((x) => [x, sdShopPrice(x)]));

Object.defineProperty(SHOPS, id, {
value: {
name: `地下${f}階の不思議な店`, kind: 'general', keeper: SD_SHOP_KEEPER, items, prices,
hello: 'ひっひっひ…よく来たね。\nここでしか買えない品が、そろっているよ。',
},
enumerable: false, configurable: true, writable: true,
});
made.push(id);
if (made.length > 40) delete SHOPS[made.shift()];
return id;
}
