











import { ITEMS, SLOTS, baseItemId } from './items.js?v=fa5bfdad8296';
import { WORKS } from './works.js?v=fa5bfdad8296';
import { gachaWorks, gachaPool } from './gacha-r88.js?v=fa5bfdad8296';
import { DRAGON_BALLS } from './items-r88-dragonball.js?v=fa5bfdad8296';

export { DRAGON_BALLS };
export const DRAGON_RADAR = 'r88_db_radar';

export const WISH_WAIT_DAYS = 7;
export const WISH_WAIT_MS = WISH_WAIT_DAYS * 24 * 60 * 60 * 1000;
export const WISH_AT_FLAG = 'r88_wish_at';
export const WISH_N_FLAG = 'r88_wish_n';


export const DB_PLACES = [
{ id: '1', item: DRAGON_BALLS[0], map: 'star_tower_4f', x: 20, y: 13, area: 'ミドリナ地方', where: '星の塔' },
{ id: '2', item: DRAGON_BALLS[1], map: 'tower_3f', x: 1, y: 1, area: '風の海', where: '嵐の塔' },
{ id: '3', item: DRAGON_BALLS[2], map: 'mine2', x: 22, y: 2, area: 'シロガネ地方', where: 'カナトコ鉱山' },
{ id: '4', item: DRAGON_BALLS[3], map: 'pyramid3', x: 15, y: 1, area: 'コガネ地方', where: '王家のピラミッド' },
{ id: '5', item: DRAGON_BALLS[4], map: 'earth_3f', x: 18, y: 12, area: 'クモイ地方', where: '大地の神殿' },
{ id: '6', item: DRAGON_BALLS[5], map: 'peak3', x: 23, y: 9, area: 'シロガネ地方', where: '星竜山' },
{ id: '7', item: DRAGON_BALLS[6], map: 'sand_castle2', x: 24, y: 15, area: 'コガネ地方', where: '砂の古城' },
];
export const dbChestId = (p) => `r88db_${p.id}`;
export const dbChestScript = (p) => `r88_dball_${p.id}`;

export const SHENRON = { map: 'overworld', x: 64, y: 79 };


export function ballHave(c, id) {
return (c?.items || []).some((e) => e?.id && baseItemId(e.id) === id && e.n > 0) || Object.values(c?.equip || {}).some((x) => x && baseItemId(x) === id);
}
export const ballsHeld = (c) => DRAGON_BALLS.filter((id) => ballHave(c, id)).length;
export const ballsAll = (c) => ballsHeld(c) === DRAGON_BALLS.length;

export const ballsFound = (c) => DB_PLACES.filter((p) => c?.chests?.[dbChestId(p)]).length;
export const hasRadar = (c) => ballHave(c, DRAGON_RADAR) || (c?.bank?.items || []).some((e) => e?.id && baseItemId(e.id) === DRAGON_RADAR && e.n > 0);

export function radarAreas(c) {
return [...new Set(DB_PLACES.filter((p) => !c?.chests?.[dbChestId(p)]).map((p) => p.area))];
}


export function wishWaitLeft(c, now) {
const at = Number(c?.flags?.[WISH_AT_FLAG]);
if (!Number.isFinite(at) || at <= 0) return 0;
return Math.max(0, at + WISH_WAIT_MS - now);
}
export const wishWaitDays = (ms) => Math.max(1, Math.ceil(ms / (24 * 60 * 60 * 1000)));


export function wishWorks() {
return gachaWorks().filter((w) => gachaPool(w).mei.length > 0);
}
export function wishItems(work) {
return WORKS[work] ? [...gachaPool(work).mei] : [];
}
export const canWishItem = (id) => !!ITEMS[id]?.work && wishItems(ITEMS[id].work).includes(id);


function takeBall(c, id, removeItem) {
const e = (c.items || []).find((x) => x?.id && baseItemId(x.id) === id && x.n > 0);
if (e && removeItem(c, e.id, 1)) return true;
for (const sl of SLOTS) {
if (c.equip?.[sl] && baseItemId(c.equip[sl]) === id) {
c.equip[sl] = null;
return true;
}
}
return false;
}


export function grantWish(c, id, now, dep) {
if (!c || !ballsAll(c) || !canWishItem(id)) return false;
for (const b of DRAGON_BALLS) takeBall(c, b, dep.removeItem);
dep.addItem(c, id, 1);
c.chests = c.chests && typeof c.chests === 'object' ? c.chests : {};
for (const p of DB_PLACES) delete c.chests[dbChestId(p)];
c.flags = c.flags || {};
c.flags[WISH_AT_FLAG] = Math.floor(now);
c.flags[WISH_N_FLAG] = (Number(c.flags[WISH_N_FLAG]) || 0) + 1;
return true;
}
