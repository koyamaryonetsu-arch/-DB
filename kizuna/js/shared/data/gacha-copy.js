










import { ITEMS, EQUIP_RANKS } from './items.js?v=9507974a6014';
import { storyShopRank, equipRankOfShop } from './shop-rank.js?v=9507974a6014';


export const COPY_RANKS = [2, 4, 6, 8, 10];
export const COPY_TAG = '_k';
export const copyId = (orig, r) => `${orig}${COPY_TAG}${r}`;
export const isCopy = (id) => !!ITEMS[id]?.orig;
export const origOf = (id) => ITEMS[id]?.orig || ITEMS[id]?.base || id;

const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, spear: 0.92, claw: 0.9, whip: 0.85, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];

const sword = (r) => EQUIP_RANKS[equipRankOfShop(r) - 1]?.sword || 0;
const cloth = (r) => EQUIP_RANKS[equipRankOfShop(r) - 1]?.cloth || 0;


const KEEP_KEYS = ['name', 'type', 'cat', 'armorType', 'helm', 'look', 'grade'];



export function shopRankNow(c) {
return storyShopRank(c);
}

export function copyRankFor(c, orig) {
const top = Math.min(equipRankOfShop(shopRankNow(c)), ITEMS[orig]?.rank || 10);
let r = COPY_RANKS[0];
for (const x of COPY_RANKS) if (x <= top) r = x;
return r;
}


export function makeCopyItem(orig, r0) {
const o = ITEMS[orig];
const r = equipRankOfShop(r0); // 第120回 Z班: 店の ランク 11〜 を わたされても 装備の ランク（〜10）
const it = { src: 'r88', orig, noForge: true, gacha: false, rank: r, rarity: o.rarity, price: 0 };
for (const k of KEEP_KEYS) if (o[k] !== undefined) it[k] = o[k];
if (o.work) it.copyWork = o.work;
const k = Math.min(1, sword(r) / Math.max(1, sword(o.rank || 10)));
if (o.type === 'weapon') it.atk = Math.min(o.atk || 0, Math.round(sword(r) * (CAT_K[o.cat] ?? 1)));
else if (o.type === 'armor') it.def = Math.min(o.def || 0, Math.round(cloth(r) * (ARMOR_K[o.armorType] ?? 1)));
else if (o.type === 'shield') it.def = Math.min(o.def || 0, Math.round(cloth(r)));
else if (o.type === 'head') it.def = Math.min(o.def || 0, Math.round(cloth(r) * (o.helm ? 0.6 : 0.4)));
if (o.bonus) {
const b = {};
for (const [key, v] of Object.entries(o.bonus)) {
const nv = v > 0 ? Math.max(1, Math.round(v * k)) : v;
if (nv) b[key] = nv;
}
if (Object.keys(b).length) it.bonus = b;
}
it.sell = Math.round(SELL[r] * 0.5 / 10) * 10;
it.desc = `${o.desc || ''}\n（見た目と名前の品。強さは店の品くらいで、特別な効果はない）`;
return it;
}


export function addCopyItems(ids) {
let n = 0;
for (const orig of ids) {
const o = ITEMS[orig];
if (!o || o.base || o.orig) continue;
for (const r of COPY_RANKS) {
if (r > (o.rank || 10)) continue;
const id = copyId(orig, r);
if (ITEMS[id]) continue;
ITEMS[id] = makeCopyItem(orig, r);
n++;
}
}
return n;
}


export function copyIdFor(c, orig) {
const id = copyId(orig, copyRankFor(c, orig));
return ITEMS[id] ? id : orig;
}
