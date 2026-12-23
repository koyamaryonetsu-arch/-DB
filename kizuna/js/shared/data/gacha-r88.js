











import { ITEMS } from './items.js?v=fa5bfdad8296';
import { REBIRTH } from './items-alchemy.js?v=fa5bfdad8296';
import { WORKS } from './works.js?v=fa5bfdad8296';
import { RIVALS } from './rivals-r88.js?v=fa5bfdad8296';
import { GEAR_SETS } from './gear-sets.js?v=fa5bfdad8296'; // G15班
import { ownedIds } from '../gear-r88.js?v=fa5bfdad8296';

import { addCopyItems } from './gacha-copy.js?v=fa5bfdad8296';



export const GACHA_PRICE = 20000;

export const GACHA_MEI_RATE = 0.2;

export const GACHA_PITY = 10;






export const R88_RIVAL_GIFTS = new Set();
export const rivalGiftIds = () => new Set([...RIVALS.flatMap((r) => r?.reward || []), ...R88_RIVAL_GIFTS]);
export function addRivalGifts(ids) {
for (const id of ids || []) if (typeof id === 'string') R88_RIVAL_GIFTS.add(id);
clearGachaCache();
}

export const R88_SET_GIFTS = new Set(['r88_ryujin_orb']);



export const ORB_PLACES = [
{ id: 'fire', item: 'r88_orb_fire', map: 'volcano2', x: 34, y: 33, hint: 'ある旅人が言うには、火をふく山の中の、あつい広間で、\n赤くもえる玉を見たそうだよ。' },
{ id: 'water', item: 'r88_orb_water', map: 'overworld', x: 90, y: 81, hint: '鏡みたいに静かな湖があるだろう？\nその水の中の道の先で、青い玉が光っていたって話さ。' },
{ id: 'ice', item: 'r88_orb_ice', map: 'ice_cave2', x: 12, y: 30, hint: '北の雪の国の、何もかも凍りついたほらあな。\nその奥で、冷たい玉がねむっているらしい。' },
{ id: 'dark', item: 'r88_orb_dark', map: 'sea_cave', x: 12, y: 21, hint: '波の音がひびく、暗い暗いほらあながあるそうだ。\nそこには、光を吸い込む黒い玉があるとか…。' },
{ id: 'gold', item: 'r88_orb_gold', map: 'overworld', x: 116, y: 17, hint: 'たぬきが化けてすむという、木のしげった森。\nその森の東の奥に、金色の玉が転がっていたそうな。' },
{ id: 'big', item: 'r88_orb_big', map: 'lab_b5', x: 20, y: 14, hint: '砂の国の、地下ふかくの大きな石の像。\nその足元に、とても大きな玉があるといううわさだよ。' },
{ id: 'tou', item: 'r88_orb_tou', map: 'casino', x: 26, y: 4, hint: '「大当たり！」の声がひびく、にぎやかな所で、\nしゃべる玉を見たって人がいたよ。' },
];
export const orbChestId = (p) => `r88orb_${p.id}`;
export const SEVEN_ORBS = ORB_PLACES.map((p) => p.item);
export const RYUJIN_ORB = 'r88_ryujin_orb';

export const HOKORA = { map: 'peak_top', x: 21, y: 3 };



export const SD_R88_FROM = 20;
export const sdR88Rate = (f) => (f >= 40 ? 0.08 : f >= SD_R88_FROM ? 0.05 : 0);



export const TM_R88_LV = 26;
export const tmR88Rate = (lv, kind = 'normal') => ((lv || 0) < TM_R88_LV ? 0 : kind === 'normal' ? 0.6 : kind === 'bossB' ? 0.08 : 0);



export const TM_R88_DEN_LV = 46;
export const TM_R88_DEN_RATE = 0.04;

export const TM_R88_DEN = ['r88_kokai', 'r88_galvaira', 'r88_ragud', 'r88_zanyo'];

TM_R88_DEN.push('r88_iy_sounga', 'r88_yh_jigento');

TM_R88_DEN.push('r88_nr_shakujo');

TM_R88_DEN.push('r88_db_zsword', 'r88_db_potara');
export const tmR88DenRate = (lv, kind = 'normal') => (kind === 'bossB' && (lv || 0) >= TM_R88_DEN_LV ? TM_R88_DEN_RATE : 0);




export const R88_SHOP_DEFAULT = 'village';
export const R88_SHOP_OF = {};


const GRADE_TIER = { mei: 'mei', fu3: 'fu', fu2: 'fu' };
let cache = null;
export function clearGachaCache() {
cache = null;
rebirthFrom = null;
shapeOf = null;
}
function build() {
const rebirthTo = new Set(Object.values(REBIRTH).map((r) => r?.to).filter(Boolean));
const trial = new Set();
for (const w of Object.values(WORKS)) for (const id of Object.values(w?.trialGift || {})) trial.add(id);
const orbs = new Set(SEVEN_ORBS);

const needSet = new Set(RIVALS.flatMap((r) => (r?.needSet ? GEAR_SETS[r.needSet.set]?.items || [] : [])));
return { rebirthTo, trial, orbs, needSet, rivals: rivalGiftIds(), pools: new Map() };
}
const C = () => (cache ||= build());


export function gachaBlock(id) {
const it = ITEMS[id];
if (!it || !it.work || it.base) return 'notWork';
if (!WORKS[it.work]) return 'noWork';
if (it.gacha === false) return 'off';
if (it.grade === 'den') return 'legend';
if (it.grade === 'shop') return 'shop';
if (!GRADE_TIER[it.grade]) return 'grade';
const c = C();
if (c.rebirthTo.has(id)) return 'rebirth';
if (it.rival || c.rivals.has(id)) return 'rival';
if (R88_SET_GIFTS.has(id)) return 'set';
if (c.orbs.has(id)) return 'orb';
if (c.trial.has(id) && !c.needSet.has(id)) return 'trial'; // G15班: ライバルの じょうけん（needSet）の そろいの 品は、試練の ごほうびでも 出る
return null;
}
export const gachaTier = (id) => GRADE_TIER[ITEMS[id]?.grade] || null;


export function gachaPool(work) {
const c = C();
if (c.pools.has(work)) return c.pools.get(work);
const fu = [], mei = [];
if (WORKS[work]) {
for (const [id, it] of Object.entries(ITEMS)) {
if (it?.work !== work || gachaBlock(id)) continue;
(gachaTier(id) === 'mei' ? mei : fu).push(id);
}
}
const pool = { fu, mei, all: [...fu, ...mei] };
c.pools.set(work, pool);
return pool;
}

export const gachaWorks = () => Object.keys(WORKS).filter((w) => gachaPool(w).all.length > 0);

export const r88MeiAll = () => gachaWorks().flatMap((w) => gachaPool(w).mei);


export function gachaLeft(work, own) {
const p = gachaPool(work);
const fu = p.fu.filter((id) => !own.has(id));
const mei = p.mei.filter((id) => !own.has(id));
return { fu, mei, all: [...fu, ...mei] };
}




export function rollGacha(rng, work, pity = 0, own = new Set()) {
const p = gachaLeft(work, own);
if (!p.all.length) return null;
let tier;
if (!p.mei.length) tier = 'fu';
else if (!p.fu.length) tier = 'mei';
else if (pity >= GACHA_PITY) tier = 'mei';
else tier = rng.chance(GACHA_MEI_RATE) ? 'mei' : 'fu';
return { id: rng.pick(p[tier]), tier };
}


export function r88TmLoot(rng, lv, kind, loot) {
const rate = tmR88Rate(lv, kind);
if (!rate || !loot) return loot;

const den = tmR88DenRate(lv, kind) ? TM_R88_DEN.filter((id) => ITEMS[id]) : [];
if (den.length && !(loot.item && ITEMS[loot.item] && ['weapon', 'armor', 'shield', 'head', 'acc'].includes(ITEMS[loot.item].type)) && rng.chance(TM_R88_DEN_RATE)) return { item: rng.pick(den) };
const it = loot.item ? ITEMS[loot.item] : null;
const shopGear = !!it && ['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type) && !(it.rarity > 0) && loot.item !== 'koufuku_kutsu';

if (kind === 'normal' ? !shopGear : (it && (['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type) || loot.item === 'limit_stone'))) return loot;
const list = r88MeiAll();
if (!list.length || !rng.chance(rate)) return loot;
return { item: rng.pick(list) };
}

export function r88SdExtra(f, rng) {
const rate = sdR88Rate(f);
const list = rate ? r88MeiAll() : [];
if (!list.length || !rng.chance(rate)) return [];
return [{ item: rng.pick(list), n: 1 }];
}


export function r88ShopItems() {
const out = {};
for (const [id, it] of Object.entries(ITEMS)) {
if (!it?.work || it.base || it.grade !== 'shop' || !(it.price > 0)) continue;
const shop = R88_SHOP_OF[it.work] || R88_SHOP_DEFAULT;
(out[shop] ||= []).push(id);
}
return out;
}
export function addR88Shops(shops) {
for (const [sid, list] of Object.entries(r88ShopItems())) {
const shop = shops?.[sid];
if (!shop || (shop.more || []).some((m) => m.r88)) continue;
shop.more = [...(shop.more || []), { show: {}, items: [...list], r88: true }];
}
}



export function gachaPity(c, work) {
const v = c?.gacha?.[work];
return Number.isFinite(v) ? Math.max(0, Math.min(GACHA_PITY, Math.floor(v))) : 0;
}



let rebirthFrom = null;
let shapeOf = null;
function links() {
if (rebirthFrom) return;
rebirthFrom = new Map();
for (const [from, r] of Object.entries(REBIRTH)) {

if (!r?.to || !ITEMS[r.to]?.work || ITEMS[r.to].work !== ITEMS[from]?.work) continue;
if (!rebirthFrom.has(r.to)) rebirthFrom.set(r.to, []);
rebirthFrom.get(r.to).push(from);
}
shapeOf = new Map();
for (const [id, it] of Object.entries(ITEMS)) {
if (!it?.shape || it.base) continue;
if (!shapeOf.has(it.shape)) shapeOf.set(it.shape, []);
shapeOf.get(it.shape).push(id);
}
}
export function gachaOwned(c) {
links();
const out = ownedIds(c);
for (const e of Array.isArray(c?.companions) ? c.companions : []) {
for (const x of Object.values(e?.char?.equip || {})) if (x && ITEMS[x]) out.add(ITEMS[x].base || x);
}
const todo = [...out];
const add = (id) => {
if (out.has(id)) return;
out.add(id);
todo.push(id);
};
while (todo.length) {
const id = todo.pop();
for (const f of rebirthFrom.get(id) || []) add(f);
const sh = ITEMS[id]?.shape;
for (const f of (sh && shapeOf.get(sh)) || []) add(f);
}
return out;
}
export const ownsR88 = (c, id) => gachaOwned(c).has(id);

export function gachaGot(c, work, own = gachaOwned(c)) {
return gachaPool(work).all.filter((id) => own.has(id)).length;
}

export const gachaDone = (c, work, own = gachaOwned(c)) => gachaPool(work).all.every((id) => own.has(id));


export function trialGiftOf(job) {
for (const w of Object.values(WORKS)) {
const id = w?.trialGift?.[job];
if (id && ITEMS[id]) return id;
}
return null;
}
export const trialGiftFlag = (job) => `r88tg_${job}`;


export const orbsFound = (c) => ORB_PLACES.filter((p) => c?.chests?.[orbChestId(p)]).length;




TM_R88_DEN.push('r88_da_seiou', 'r88_da_namida');
TM_R88_DEN.push('r88_dq_tekkyu', 'r88_dq_gringham', 'r88_dq_mk_sword', 'r88_dq_tenku_helm', 'r88_dq_rubiss');

TM_R88_DEN.push('r88_mr_star');


TM_R88_DEN.push('r88_pk_megaring', 'r88_pk_hai');



TM_R88_DEN.push('r88_fr_yusha');



addCopyItems([...Object.keys(ITEMS).filter((id) => ITEMS[id]?.work && WORKS[ITEMS[id].work] && !gachaBlock(id)), ...RIVALS.flatMap((r) => r?.reward || [])]);
clearGachaCache();
